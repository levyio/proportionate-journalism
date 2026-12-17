// SPDX-License-Identifier: GPL-3.0-only
import {canonicalDay} from '../site/media-core.mjs'
import {rollup} from './inventory.mjs'

const text = s => typeof s==='string' && s.trim()===s && s.length>0 && s.length<=200 && !/[\r\n|]/.test(s)
function evidence(s) {
  const u=new URL(s)
  if (u.protocol!=='https:' || u.username || u.password) throw Error('Use public HTTPS links')
  u.hash=''
  return u.href
}
export function daily(log, reports) {
  const outlets=structuredClone(log)
  const rows=[], labels={}, seen=new Set(), links=new Set(), zones=new Map()
  const dates=[], decisions=[], accepted=[]
  for(const {file,report:r} of reports) {
    const o=outlets.find(x=>x.id===r.outlet)
    if (!o || !canonicalDay(r.date) || file!==r.outlet+'-'+r.date+'.json' || seen.has(file))
      throw Error('Use one registered outlet and one correctly named file per day')
    seen.add(file)
    if(!text(r.zone) || !text(r.scope) || !text(r.method)) throw Error('Missing zone, scope or method')
    new Intl.DateTimeFormat('en',{timeZone:r.zone})
    const verdicts=['accepted','changes','uncertain','disputed']
    const thread=/^https:\/\/github\.com\/levyio\/proportionate-journalism\/issues\/[1-9]\d*$/
    const comment=url=>typeof url==='string' && url.startsWith(r.submission+'#issuecomment-') &&
      /^[1-9]\d*$/.test(url.slice((r.submission+'#issuecomment-').length))
    if(!thread.test(r.submission) || !text(r.revision) || !comment(r.review) || !verdicts.includes(r.decision) ||
       !canonicalDay(r.reviewed) || r.reviewed<=r.date)
      throw Error('Require a dated decision on the original issue and revision')
    if(r.audit!=null && (!comment(r.audit.link) || r.audit.link===r.review ||
        !['confirmed','disputed','uncertain'].includes(r.audit.decision) ||
        !canonicalDay(r.audit.date) || r.audit.date<r.reviewed))
      throw Error('Check audit decision and independent comment')
    const include=r.decision==='accepted' && (r.audit==null || r.audit.decision==='confirmed')
    decisions.push({file,submission:r.submission,revision:r.revision,review:r.review,reviewed:r.reviewed,
      decision:r.decision,audit:r.audit?{link:r.audit.link,date:r.audit.date,decision:r.audit.decision}:null,included:include})
    if(!include) continue
    accepted.push({file,report:r})
    if(zones.has(o.id) && zones.get(o.id)!==r.zone) throw Error('Keep one reporting zone per service')
    zones.set(o.id,r.zone)
    evidence(r.evidence)
    if(!Array.isArray(r.items) || (r.expected!==null && (!Number.isSafeInteger(r.expected) || r.expected<r.items.length)))
      throw Error('Check expected and observed item counts')
    if(!r.items.length && r.expected!==0) throw Error('Keep inaccessible days out of measured results')
    for(const [i,item] of r.items.entries()){
      const link=o.id+' '+evidence(item.url)
      if(links.has(link) || (item.topic!==null && !text(item.topic))) throw Error('Duplicate link or invalid topic')
      links.add(link)
      const id=file.slice(0,-5)+'-'+(i+1)
      rows.push({date:r.date,outlet:o.name,id,source:item.url})
      labels[id]=item.topic
    }
    dates.push(r.reviewed)
    o.periods.push({date:r.date,unit:'listing',observed:r.items.length,expected:r.expected,evidence:r.evidence,zone:r.zone,scope:r.scope})
    o.updated=[o.updated,r.reviewed].sort().at(-1)
    if(!o.surveyed || o.surveyed<=r.reviewed) {
      o.surveyed=r.reviewed
      o.survey_note=r.review+' · '+r.date+' · '+r.scope
    }
  }
  const periods=rollup(rows,labels,outlets)
  const by_country=[]
  for(const code of new Set(outlets.map(o=>o.country))) {
    const group=outlets.filter(o=>o.country===code)
    const subset=rows.filter(r=>group.some(o=>o.name===r.outlet))
    if(!subset.length) continue
    const tags=Object.fromEntries(subset.map(r=>[r.id,labels[r.id]]))
    by_country.push({country:code,periods:rollup(subset,tags,group).filter(g=>g.outlet===null)})
  }
  return {outlets,result:{version:1,unit:'listing',last_review:dates.sort().at(-1)??null,
    method:'Reviewed submissions only. Partial samples, grouped by source-local date. Null topics are unresolved. Missing days are unknown. No national estimates.',
    decisions,days:accepted.map(({file,report:r})=>({file,outlet:r.outlet,date:r.date,zone:r.zone,scope:r.scope,method:r.method,
      evidence:r.evidence,review:r.review,reviewed:r.reviewed,observed:r.items.length,expected:r.expected})),
    rows,periods,by_country}}
}
