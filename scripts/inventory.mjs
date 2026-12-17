// SPDX-License-Identifier: GPL-3.0-only
import {canonicalDay, percent} from '../site/media-core.mjs'
const valid = t => typeof t==='string' && t.trim()===t && t.length>0 && !/[\r\n|]/.test(t)
function publicLink(s) {
  const u=new URL(s)
  if (u.protocol!=='https:' || u.username || u.password) throw Error('Expected public HTTPS evidence')
}
export function inventory(log, pilot, directory, rows) {
  const names=new Set(), ids=new Set(), countries=new Set(directory.map(d=>d.code))
  for (const o of log) {
    if (![o.name,o.id,o.medium,o.language].every(valid) || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(o.id)
      || ids.has(o.id) || names.has(o.name.toLowerCase()) || !countries.has(o.country))
      throw Error('Check outlet identity and country')
    ids.add(o.id); names.add(o.name.toLowerCase())
    Intl.getCanonicalLocales(o.language)
    publicLink(o.source)
    o.archives.forEach(publicLink)
    if (!canonicalDay(o.updated) || [o.checked,o.surveyed].some(d=>d!==null && (!canonicalDay(d)||d>o.updated)))
      throw Error('Check update, verification or survey dates')
    if (o.checked && !valid(o.check_note)) throw Error('Supply verification notes')
    if (o.surveyed && !valid(o.survey_note)) throw Error('Supply survey notes')
    const keys=new Set()
    for (const p of o.periods) {
      if (!canonicalDay(p.date) || p.date>o.updated || keys.has(p.date) || !valid(p.unit) ||
          !Number.isSafeInteger(p.observed) || p.observed<0 ||
          (p.expected!==null && (!Number.isSafeInteger(p.expected) || p.expected<p.observed)))
        throw Error('Check daily capture counts')
      publicLink(p.evidence)
      keys.add(p.date)
    }
  }
  for(const p of pilot) {
    const o=log.find(x=>x.id===p.id)
    if (!o || o.name!==p.name || o.country!==p.country) throw Error('Pilot and inventory disagree')
  }
  return log.map(o=>{
    const dates=rows.filter(r=>r.outlet===o.name).map(r=>r.date).sort()
    const periods=o.periods.map(p=>({...p,coverage_pct:percent(p.observed,p.expected)}))
      .sort((a,b)=>a.date.localeCompare(b.date))
    return {...o,periods,last_listing:dates.at(-1)??null,listings:dates.length}
  }).sort((a,b)=>a.country.localeCompare(b.country)||a.id.localeCompare(b.id))
}

// Every rollup starts from individual items. Keep unclassified items in the denominator.
export function rollup(rows, labels, outlets) {
  const ids=new Set(), groups=new Map()
  const lookup=new Map(outlets.map(o=>[o.name,o.id]))
  for(const row of rows) {
    const outlet=lookup.get(row.outlet)
    if (!outlet || !canonicalDay(row.date) || !valid(row.id) || ids.has(row.id)) throw Error('Check listing')
    ids.add(row.id)
    const topic=Object.hasOwn(labels,row.id)?labels[row.id]:null
    if (topic!==null && !valid(topic)) throw Error('Use a topic or null')
    for (const base of [null,outlet]) for(const len of [10,7,4]) {
      const period=row.date.slice(0,len), key=JSON.stringify([base,period])
      if(!groups.has(key)) groups.set(key,{outlet:base,period,days:new Set(),services:new Set(),topics:new Map(),n:0})
      const g=groups.get(key)
      g.days.add(row.date); g.services.add(outlet); g.n++
      if(!g.topics.has(topic)) g.topics.set(topic,[])
      g.topics.get(topic).push(row.id)
    }
  }
  if(Object.keys(labels).some(id=>!ids.has(id))) throw Error('Unmatched label')
  return [...groups.values()].map(g=>({
    outlet:g.outlet,period:g.period,observed_days:g.days.size,services:g.services.size,n:g.n,
    topics:[...g.topics].map(([topic,ids])=>({topic,count:ids.length,pct:percent(ids.length,g.n),ids:ids.sort()}))
      .sort((a,b)=>b.count-a.count || String(a.topic).localeCompare(String(b.topic),'en'))
  })).sort((a,b)=>String(a.outlet??'').localeCompare(String(b.outlet??''))||a.period.localeCompare(b.period))
}

export function tracker(outlets) {
  const entries=outlets.map(o=>{
    const last=o.periods.at(-1)
    return [o.country,o.name,o.language,o.medium,o.updated,o.checked,o.surveyed,o.last_listing,o.listings,
      last?.date,last?.coverage_pct==null?null:last.coverage_pct+'%'].map(v=>v??'—').join(' | ')
  })
  return ['# News outlet tracker','',
    '[Add one outlet](https://github.com/levyio/proportionate-journalism/issues/new?template=outlet.md) · [Starter task #6](https://github.com/levyio/proportionate-journalism/issues/6) · [Source log](data/outlet-log.json) · [Daily topics](PATTERNS.md)','',
    'A dash means unknown or pending. Listing counts describe the pilot. Capture needs an independent schedule or feed total for the same day.','',
    'Base | Service | Language | Sample medium | Record updated | Independently checked | Last survey | Latest listing | Listings | Capture day | Captured',
    '---|---|---|---|---|---|---|---|---:|---|---:',...entries,''].join('\n')
}
