// SPDX-License-Identifier: GPL-3.0-only
// Optional offline generator. Pass world-atlas@2.0.2/countries-50m.json, redirect stdout.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'

const input = readFileSync(process.argv[2])
assert.equal(createHash('sha256').update(input).digest('hex'),
  '04342cdc1e3016bcd7db1630de95684d67b79fe3c8c460321e87aef469502394')
const { objects, arcs, transform: { scale, translate } } = JSON.parse(input)

// Spherical Equal Earth, Šavrič, Patterson & Jenny, doi:10.1080/13658816.2018.1504949.
// The central meridian is Greenwich. Uniform scaling fits a 1000 by 500 viewBox.
function project(lon, lat) {
  const rad = Math.PI / 180, k = Math.sqrt(3) / 2
  const t = Math.asin(k * Math.sin(lat * rad)), q = t * t
  const [a, b, c, d] = [1.340264, -0.081106, 0.000893, 0.003796]
  const x = lon * rad * Math.cos(t) / (k * (a + 3*b*q + q**3 * (7*c + 9*d*q)))
  const y = t * (a + b*q + q**3 * (c + d*q))
  return [500 + x * 184, 250 - y * 184]
}

// Douglas-Peucker on shared arcs first, so adjacent polygons keep matching borders.
function simplify(line, tolerance) {
  const [x,y] = line[0], dx = line.at(-1)[0]-x, dy = line.at(-1)[1]-y
  const length2 = dx*dx + dy*dy || 1
  let split = 0, max = tolerance**2
  for (let i=1; i<line.length-1; i++) {
    const u = line[i][0]-x, v = line[i][1]-y
    const t = Math.max(0, Math.min(1, (u*dx + v*dy)/length2))
    const gap = (u - t*dx)**2 + (v - t*dy)**2
    if (gap > max) { split = i; max = gap }
  }
  if (!split) return [line[0], line.at(-1)]
  return simplify(line.slice(0,split+1),tolerance).slice(0,-1).concat(simplify(line.slice(split),tolerance))
}

const boundaries = arcs.map(arc => {
  let x=0, y=0
  const points = arc.map(([dx,dy]) => project((x+=dx)*scale[0]+translate[0], (y+=dy)*scale[1]+translate[1]))
  const extent = Math.max(...points.map(([u,v]) => Math.hypot(u-points[0][0], v-points[0][1])))
  return simplify(points, Math.min(0.45, extent * .08))
})
function ring(indices) {
  return indices.flatMap(i => (i < 0 ? boundaries[~i].slice().reverse() : boundaries[i]).slice(0,-1))
}
function area(points) {
  return Math.abs(points.reduce((sum,[x,y],i) =>
    sum + x*points.at(i-1)[1] - y*points.at(i-1)[0],0))/2
}

// This atlas joins both sides of the antimeridian in Russia and Fiji.
// The two crossings each touch +/-180°, whose opposite x is its mirror.
function splitSeam(outline) {
  const edges = outline.map(([x],i) => Math.abs(x-outline.at(i-1)[0])>500 ? i : -1).filter(i=>i>=0)
  if (!edges.length) return [outline]
  assert.equal(edges.length,2)
  const [a,b]=edges
  const west = outline.slice(a,b), east = outline.slice(b).concat(outline.slice(0,a))
  const mirror = ([x,y])=>[1000-x,y]
  if (west[0][0]>500) west.unshift(mirror(east.at(-1)))
  else east.push(mirror(west[0]))
  if (east[0][0]>500) east.unshift(mirror(west.at(-1)))
  else west.push(mirror(east[0]))
  return [west,east]
}

// Named assignments split bundled island groups in the pinned input. Territories
// without ISO 3166-1 codes cannot be selected independently in this directory.
const split = {
  France: {3:'YT',4:'RE',5:'MQ',6:'GP',7:'GP',8:'GP',9:'GF'},
  Netherlands: {9:'BQ',10:'BQ',11:'BQ'},
  'Indian Ocean Ter.': ['CX','CC','CC']
}
const additional = {'N. Cyprus':'CY', Somaliland:'SO'}
const groups = new Map()
for (const {id, properties:{name}, arcs: parts, type} of objects.countries.geometries) {
  if (name==='Kosovo' || name==='Siachen Glacier') continue
  const main = id ? new Intl.Locale('und-'+id).region : additional[name]
  const polygons = type === 'Polygon' ? [parts] : parts
  polygons.forEach((polygon,i) => {
    const code = split[name]?.[i] ?? (name==='Norway' && i>=22 ? 'SJ' : main)
    assert.match(code, /^[A-Z]{2}$/)
    if (!groups.has(code)) groups.set(code,[])
    const rings = polygon.map(ring)
    // Antarctica has a degenerate pole ring enclosing its coastline on the sphere.
    // Close the coastline down both edges of the projected map instead.
    if (code==='AQ' && rings.length===2) {
      const coast=rings[1]
      rings.splice(0,2,[...coast, [1000-coast[0][0],coast[0][1]], project(180,-90), project(-180,-90)])
    }
    const parts = code==='RU' || code==='FJ' ? splitSeam(rings[0]) : [rings[0]]
    if (parts.length>1) assert.equal(rings.length,1)
    for (const outline of parts) {
      groups.get(code).push({rings:[outline,...rings.slice(1)], size:area(outline)})
    }
  })
}

// Approximate anchors for islands and territories omitted at 1:50m. No invented borders.
const points = { BV:[3.4,-54.4], GI:[-5.35,36.14], TK:[-172.5,-8.56], TV:[179.19,-8.52], UM:[-177.37,28.21] }
for (const code of Object.keys(points)) groups.set(code,[])

// Pick a label point inside the largest island or mainland, taking holes into account.
function anchor(rings) {
  const ys = rings[0].map(p=>p[1]), low=Math.min(...ys), high=Math.max(...ys)
  let winner, best=-1
  for (let j=1; j<32; j++) {
    const y=low+(high-low)*j/32, xs=[]
    for (const outline of rings) outline.forEach(([x1,y1],i) => {
      const [x2,y2] = outline.at(i-1)
      if ((y1>y)!==(y2>y)) xs.push(x1+(y-y1)*(x2-x1)/(y2-y1))
    })
    xs.sort((a,b)=>a-b)
    for (let i=1; i<xs.length; i+=2) {
      const score = (xs[i]-xs[i-1]) * Math.sin(Math.PI*j/32)
      if (score>best) { winner = [(xs[i]+xs[i-1])/2,y]; best=score }
    }
  }
  return winner
}

const names = new Intl.DisplayNames(['en'],{type:'region'})
function pathOf(coords) {
  const precision = area(coords)<1 ? 3 : 1
  const round = n => Number(n.toFixed(precision))
  return 'M' + coords.map(([x,y])=>round(x)+' '+round(y)).join(' ') + 'Z'
}
const result = []
for (const [code,polygons] of groups) {
  polygons.sort((a,b)=>b.size-a.size)
  const polygonsKept = polygons.filter(({size},i)=>size>=0.35 || i===0)
  const path = polygonsKept.flatMap(({rings})=>rings).filter(r=>r.length>=3).map(pathOf).join('')
  const point = points[code] ? project(...points[code]) : anchor(polygons[0].rings)
  assert.ok(point, code)
  const [x,y] = point.map(n=>Number(n.toFixed(3)))
  result.push({code, name:names.of(code), path, x,y})
}
assert.equal(result.length,249)
result.sort((a,b)=>a.name.localeCompare(b.name,'en'))
console.log(JSON.stringify(result))
