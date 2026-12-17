// SPDX-License-Identifier: GPL-3.0-only
import {mentions, listingCheck, csv, percent} from './media-core.mjs'
import {byBase, measure, checkRegistry} from './news-core.mjs'

const $ = id => document.getElementById(id)
const node = (tag, text, cls) => {
  const el = document.createElement(tag)
  if (text !== undefined) el.textContent = text
  if (cls) el.className = cls
  return el
}
const button = (text, fn, cls) => {
  const b = node('button', text, cls)
  b.type = 'button'
  b.onclick = fn
  return b
}
const link = (text, url) => {
  const a = node('a', text)
  a.href = url
  a.target = '_blank'
  a.rel = 'noopener noreferrer'
  return a
}
const svg = (tag, attrs) => {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag)
  for (const [k,v] of Object.entries(attrs)) el.setAttribute(k, v)
  return el
}
const pct = n => n == null ? 'No data' : n + '%'
const frac = m => m.n ? m.hits + ' / ' + m.n : '—'
const animate = el => {
  if (el.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches)
    el.animate([{opacity:.55,transform:'translateY(3px)'},{opacity:1,transform:'translateY(0)'}],{duration:280})
}
function save(name, value, type) {
  const a = node('a')
  a.href = URL.createObjectURL(new Blob([value],{type}))
  a.download = name
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
async function read(path) {
  const r = await fetch(path,{credentials:'omit'})
  if (!r.ok) throw Error(path)
  return r.json()
}
const views = ['map','list','pie']
const controls = ['subject','base','unit','scope']
const dates = new Intl.DateTimeFormat('en-GB',{day:'numeric', month:'short',year:'numeric',timeZone:'UTC'})
const shortMonth = new Intl.DateTimeFormat('en-GB',{month:'short',year:'2-digit',timeZone:'UTC'})
const state = () => Object.fromEntries(controls.map(k => [k,$(k).value]))
let data, news, world, places, registry, view, month, timer, visible, selected = []
const match = (row,q) => mentions(row,[q.subject],q.scope)
const pathNodes = new Map()
// Offset adjacent labels on this small pilot. The directory remains keyboard accessible.
const offsets = {US:[-102,74],GB:[-124,-41],FR:[-87,74],QA:[115,60]}
function selectBase(code) {
  stop()
  $('base').value = $('base').value===code ? '' : code
  render()
}
function mountMap() {
  for (const {code,name,path} of world) {
    if (!path) continue
    const p = svg('path',{d:path})
    const t = svg('title',{})
    t.textContent = name
    p.append(t)
    p.onclick = ()=>selectBase(code)
    pathNodes.set(code,p)
    $('land').append(p)
  }
}
function drawMap(bases, q) {
  $('pins').replaceChildren()
  $('tagsLayer').replaceChildren()
  const lookup = new Map(bases.map(b => [b.country, b[q.unit]]))
  for (const [code,p] of pathNodes) {
    const m = lookup.get(code)
    p.setAttribute('class', [m?.n ? m.hits ? 'hit' : 'miss' : '', code===q.base ? 'chosen' : ''].join(' '))
    p.firstChild.textContent = places.get(code).name+' · '+pct(m?.pct)
  }
  for (const [code,m] of lookup) {
    const {x,y,name} = places.get(code)
    const [dx,dy] = offsets[code] || [0,0]
    const tx = Math.min(865,Math.max(135,x+dx)), ty = Math.min(465,Math.max(38,y+dy))
    const active = q.base===code
    $('pins').append(svg('line',{x1:x,y1:y,x2:tx,y2:ty}),svg('circle',{cx:x,cy:y,r:6,class:active?'selected':''}))
    const pin = button('',()=>selectBase(code),'pin')
    pin.setAttribute('aria-pressed',active)
    pin.title = name+' · '+pct(m.pct)+' · '+frac(m)+' '+q.unit
    pin.setAttribute('aria-label',pin.title)
    pin.style.left = tx/10+'%'
    pin.style.top = ty/5+'%'
    pin.append(node('b',code),node('span',m.n ? pct(m.pct) : '—'))
    $('tagsLayer').append(pin)
  }
}
function drawPie(m,q) {
  const title = q.base ? places.get(q.base).name : 'All sampled bases'
  $('pieTitle').textContent = title
  $('slices').replaceChildren()
  $('wheel').style.background = m.n ? 'conic-gradient(#4a64ed '+m.pct+'%, #8bcaca 0)' : ''
  $('wheel').setAttribute('aria-label',m.n ? pct(m.pct)+' of '+q.unit+' with a mention of '+q.subject : 'No observations')
  if (!m.n) return $('slices').append(node('p','No observations in this selection.'))
  for (const [label,hits,cls] of [['With mentions',m.hits,'hit'],['No match',m.n-m.hits,'miss']]) {
    const row = node('div','','mini'), key = node('span')
    key.append(node('i','',cls),label)
    row.append(key,node('b',hits+' · '+pct(percent(hits,m.n))))
    $('slices').append(row)
  }
  animate($('wheel'))
}
function drawList(period,q) {
  const ranks = news.outlets.map(o => {
    const score = rows => measure(rows,news.outlets,q.subject,q.scope).listings
    const a = score(period.filter(r=>r.outlet===o.name))
    const b = score(period.filter(r=>r.outlet!==o.name))
    const diff = a.n && b.n ? Math.round((a.hits/a.n - b.hits/b.n)*1000)/10 : null
    return {o,a,b,diff}
  }).sort((l,r)=>(r.a.pct??-1)-(l.a.pct??-1))
  $('ranking').replaceChildren()
  for (const {o,a,b,diff} of ranks) {
    const row = button('',()=>selectBase(o.country),'rank')
    row.setAttribute('aria-pressed',q.base===o.country)
    const left = node('div'), right = node('div')
    left.append(node('b',o.name),node('br'),node('span',places.get(o.country).name+' · '+frac(a)))
    right.append(node('strong',pct(a.pct)),node('br'),node('span',diff===null?'No comparison':(diff>0?'+':'')+diff+' pp vs '+frac(b)))
    row.append(left,right)
    $('ranking').append(row)
  }
}
function sidebar(total, bases, q) {
  const m = total[q.unit], alt = q.unit==='listings'?'outlets':'listings', other=total[alt]
  const lead = node('h2',q.base ? places.get(q.base).name : 'All sampled bases')
  const s = $('summary')
  s.replaceChildren(lead,node('strong',pct(m.pct),m.n?'':'empty'))
  const describe = (v,unit) => v.hits+' of '+v.n+' '+(v.n===1?unit.slice(0,-1):unit)
  if (m.n) {
    s.append(node('p',describe(m,q.unit)+' with a mention of '+q.subject+'.'),
      node('p',describe(other,alt)+' matched ('+pct(other.pct)+').','small'))
  } else {
    s.append(node('p','No sampled listings for this base and period.'))
    s.append(link('Suggest an outlet','https://github.com/levyio/proportionate-journalism/issues/new?template=branch.md'))
  }
  $('bases').replaceChildren()
  for (const item of [...bases].sort((a,b)=>(b[q.unit].pct??-1)-(a[q.unit].pct??-1))) {
    const m = item[q.unit]
    const entry = button('',()=>selectBase(item.country),'baseRow')
    entry.setAttribute('aria-pressed',item.country===q.base)
    const bar = node('span','','rail'), fill=node('span'), name=node('span','','barname')
    fill.style.width = (m.pct||0)+'%'
    bar.append(fill)
    name.append(places.get(item.country).name,node('span',(m.n?frac(m)+' · ':'')+pct(m.pct)))
    entry.append(name,bar)
    $('bases').append(entry)
    animate(bar)
  }
}
function evidence() {
  const q = state(), rows = selected.filter(r=>!$('matches').checked || match(r,q))
  $('sourceCount').textContent = Math.min(visible,rows.length)+' shown · '+rows.length+' after filtering · '+selected.length+' eligible listings. Labels are short project descriptions. Follow each link to check the original.'
  $('ledger').replaceChildren()
  for (const r of rows.slice(0,visible)) {
    const item = node('div','','evidence')
    const fields = [r.title_places.includes(q.subject)?'Title':'',r.summary_places.includes(q.subject)?'Description':''].filter(Boolean)
    item.append(node('span',dates.format(new Date(r.date)),'sourceMeta'),node('b',r.outlet),link(r.label,r.source),
      node('span',match(r,q)?(q.scope==='both' ? fields.join(' + ') : q.scope==='title'?'Title':'Description'):'No match',match(r,q)?'found':'sourceMeta'),
      link('Review','journalism.html?outlet='+encodeURIComponent(r.outlet)+'&place='+encodeURIComponent(q.subject)+'#review'))
    $('ledger').append(item)
  }
  $('more').hidden = visible>=rows.length
}
function render() {
  const q = state()
  const period = data.rows.filter(r=>!month || r.date.startsWith(month))
  selected = period.filter(r=>!q.base || registry.get(r.outlet).country===q.base).sort((a,b)=>b.date.localeCompare(a.date))
  const total = measure(selected,news.outlets,q.subject,q.scope)
  const bases = byBase(period,news.outlets,q.subject,q.scope)
  const range = period.map(r=>r.date).sort()
  $('dateRange').textContent = range.length ? [range[0],range.at(-1)].map(d=>dates.format(new Date(d))).join(' – ') : 'No observations'
  for (const id of views) $(id).hidden = view!==id
  for (const b of document.querySelectorAll('[data-view]')) b.setAttribute('aria-pressed',b.dataset.view===view)
  for (const b of $('months').children) b.setAttribute('aria-pressed',b.dataset.month===month)
  if (view==='map') drawMap(bases,q)
  if (view==='pie') drawPie(total[q.unit],q)
  if (view==='list') drawList(period,q)
  sidebar(total,bases,q)
  visible = 5
  evidence()
  $('caution').textContent = data.rows.length+' English listings from '+news.outlets.length+' outlets in the full pilot. Monthly samples differ in size and mix. These figures measure mentions only. They cannot establish national opinion, airtime or bias.'
  const url = new URL(location.href)
  url.search = new URLSearchParams({...q,view,month})
  history.replaceState(null,'',url)
}
function stop() {
  clearInterval(timer)
  timer=null
  $('play').title = 'Play months'
  $('play').setAttribute('aria-label','Play months')
  $('play').firstChild.firstChild.setAttribute('d','M6 4l10 6-10 6Z')
}
function play() {
  if (timer) return stop()
  let at=0
  $('play').title = 'Pause months'
  $('play').setAttribute('aria-label','Pause months')
  $('play').firstChild.firstChild.setAttribute('d','M6 4h2v12H6zM12 4h2v12h-2z')
  const tick=()=>{
    month=news.months[at++].month
    render()
    if (at===news.months.length) stop()
  }
  timer=setInterval(tick,2500)
  tick()
}
function exportCSV() {
  const q=state()
  const rows = selected.map(r=>[data.snapshot, 'provisional', r.id,r.date,registry.get(r.outlet).country,r.outlet,r.programme,r.source,
    q.subject,q.scope,+r.title_places.includes(q.subject),+r.summary_places.includes(q.subject),+match(r,q)])
  save('news-listings.csv',csv([['edition','status','id','date','base','outlet','programme','source','subject','scope','title','description','match'],...rows]),'text/csv;charset=utf-8')
}
async function init() {
  [news,data,world] = await Promise.all(['api/v1/news.json','api/v1/episodes.json','news-world.json'].map(read))
  listingCheck(data)
  if (news.snapshot!==data.snapshot || news.version!==data.version) throw Error('Edition mismatch')
  checkRegistry(data.rows,news.outlets,world)
  places = new Map(world.map(x=>[x.code,x]))
  registry = new Map(news.outlets.map(x=>[x.name,x]))
  for (const name of Object.keys(data.dictionary).sort()) $('subject').add(new Option(name,name))
  const registered = new Set(news.outlets.map(o=>o.country))
  for (const hasBase of [true,false]) {
    const group = node('optgroup')
    group.label = hasBase?'Sampled bases':'No outlets sampled'
    for (const {code,name} of world) if (registered.has(code)===hasBase) group.append(new Option(name,code))
    $('base').append(group)
  }
  for (const o of news.outlets) {
    const p = node('p')
    p.append(link(o.name+' · '+places.get(o.country).name,o.source),' '+o.note)
    $('registry').append(p)
  }
  mountMap()
  const params = new URLSearchParams(location.search)
  $('subject').value = data.dictionary.Ukraine ? 'Ukraine' : $('subject').options[0].value
  for (const k of controls) {
    if ([...$(k).options].some(o=>o.value===params.get(k))) $(k).value=params.get(k)
    $(k).onchange=()=>{stop(); render()}
  }
  view = views.includes(params.get('view')) ? params.get('view') : 'map'
  month = news.months.some(v=>v.month===params.get('month')) ? params.get('month') : ''
  for (const b of document.querySelectorAll('[data-view]')) b.onclick=()=>{view=b.dataset.view;render();animate($(view))}
  for (const v of ['',...news.months.map(x=>x.month)]) {
    const b=button(v?shortMonth.format(new Date(v+'-01')):'All dates',()=>{stop();month=v;render()})
    b.dataset.month=v
    $('months').append(b)
  }
  $('play').onclick=play
  document.addEventListener('visibilitychange',()=>{if (document.hidden) stop()})
  $('reset').onclick=()=>selectBase('')
  $('more').onclick=()=>{visible+=10;evidence()}
  $('matches').onchange=()=>{visible=5;evidence()}
  $('download').onclick=exportCSV
  $('copy').onclick=async()=>{
    stop()
    const url=new URL(location.href)
    url.hash=''
    try {await navigator.clipboard.writeText(url.href);$('copy').lastChild.textContent='Copied'}
    catch {window.prompt('Copy the view URL',url.href)}
    setTimeout(()=>$('copy').lastChild.textContent='Copy view',1900)
  }
  render()
  $('explorer').hidden=false
  $('download').disabled=$('copy').disabled=false
  $('loading').hidden=true
  if (['sources','methods'].includes(location.hash.slice(1))) $(location.hash.slice(1)).scrollIntoView()
}

init().catch(()=>{
  $('loading').textContent='The catalogue could not be verified. Reload the page or open the API directly.'
})
