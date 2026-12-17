// SPDX-License-Identifier: GPL-3.0-only
import {daily,reviewQueue} from './daily.mjs'
import {readFile,mkdir,writeFile,readdir} from 'node:fs/promises'
import {unique,slug,mentions,summarise,grouped,listingCheck,reviewCodes} from '../site/media-core.mjs'
import {checkRegistry, measure, byBase} from '../site/news-core.mjs'
const source=new URL('../data/episodes.json',import.meta.url)
const folder=new URL('../site/api/v1/',import.meta.url)
const data=JSON.parse(await readFile(source,'utf8'))
listingCheck(data)
const outlets = JSON.parse(await readFile(new URL('news-outlets.json', source), 'utf8'))
const world = JSON.parse(await readFile(new URL('../site/news-world.json', import.meta.url), 'utf8'))
const directory = world.map(({code, name}) => ({code, name}))
checkRegistry(data.rows, outlets, directory)
const write=async(path,obj)=>{
  const f=new URL(path,folder)
  await mkdir(new URL('.',f),{recursive:true})
  await writeFile(f,JSON.stringify(obj)+'\n')
}
const {version,snapshot,unit,rows,dictionary}=data
const meta={version,snapshot,unit}
const subjects=Object.keys(dictionary).sort()
const index={...meta,method:'https://github.com/levyio/proportionate-journalism/blob/main/METHODS.md',episodes:'episodes.json',review_codes:'review-codes.json',
  counts:'n counts sampled listings. title and summary count listings with a match in each field. both counts their union once. A zero is a measured absence of indexed terms in the sample only.',
  daily:'daily.json',news:'news.json',inventory:'inventory.json',patterns:'patterns.json',subjects:{},outlets:{},programmes:{}}
const news = {
  ...meta, status:'provisional', sample:data.sample, language:data.language,
  limitations:data.limitations + ' This convenience sample of international services cannot represent a national media system or establish intent.',
  definitions:{
    country:'Documented service base or headquarters proxy. See each registry note and its source for context.',
    listings:'Sampled listings with a subject match divided by all sampled listings.',
    outlets:'Distinct sampled outlets with at least one match divided by distinct outlets with at least one listing.',
    pct:'100 × hits / n, rounded to two decimals. A null percentage means no observations.',
    fields:'title and summary count matches separately. both counts a listing once if either field matches.',
    audit:'Join episodes.rows[].outlet to outlets[].name. Match the dictionary key in title_places or summary_places. Join months[].ids to episodes.rows[].id for observed calendar months only.',
    by_base:'Includes registered bases only. A country missing from by_base has no registered outlets in this edition.'
  },
  episodes:index.episodes, outlets, directory, subjects:{},
  months:unique(rows.map(r => r.date.slice(0,7))).sort().map(month => ({
    month, ids:rows.filter(r => r.date.startsWith(month)).map(r => r.id)
  }))
}
await write('episodes.json',data)
await write('review-codes.json',{...meta,unit:'manual_review',categories:reviewCodes})
for(const subject of subjects){
  const path='subjects/'+slug(subject)+'.json'
  if(Object.values(index.subjects).includes(path))throw Error('Subject slug collision')
  index.subjects[subject]=path
  news.subjects[subject] = {}
  for (const scope of ['title','summary','both']) {
    news.subjects[subject][scope] = {
      ...measure(rows, outlets, subject, scope), by_base:byBase(rows, outlets, subject, scope)
    }
  }
  await write(path,{...meta,subject,counts:summarise(rows,[subject]),outlets:grouped(rows,[subject]),programmes:grouped(rows,[subject],'programme'),
    ids:rows.filter(r=>mentions(r,[subject])).map(r=>r.id)})
}
for(const field of ['outlet','programme']){
  for(const value of unique(rows.map(r=>r[field]))){
    const group=rows.filter(r=>r[field]===value),key=field+'s',path=key+'/'+slug(value)+'.json'
    if(Object.values(index[key]).includes(path))throw Error('Duplicate key')
    index[key][value]=path
    const dates=group.map(r=>r.date).sort()
    await write(path,{...meta,[field]:value,first:dates[0],last:dates.at(-1),n:group.length,ids:group.map(r=>r.id),
      subjects:subjects.map(subject=>({subject,...summarise(group,[subject])}))})
  }
}
await write(index.news,news)
await write('index.json',index)
console.log(rows.length+' source records, '+subjects.length+' subject endpoints and '+Object.keys(index.programmes).length+' programmes.')

import {inventory, rollup, tracker} from './inventory.mjs'
const loadData = async file => JSON.parse(await readFile(new URL(file,source),'utf8'))
const files=(await readdir(new URL('daily/',source))).filter(f=>f.endsWith('.json')).sort()
const reports=await Promise.all(files.map(async file=>({file,report:await loadData('daily/'+file)})))
const reviewed=daily(await loadData('outlet-log.json'),reports)
const log = inventory(reviewed.outlets, outlets, directory, rows)
await write(index.daily,reviewed.result)
await writeFile(new URL('../REVIEW.md',source),reviewQueue(reviewed.result))
const labels = await loadData('listing-topics.json')
const periods = rollup(rows, labels, outlets)
await write('inventory.json',{version,unit:'service',coverage:'Observed divided by expected in a documented day. Null means unknown.',outlets:log})
await write('patterns.json',{...meta,status:'provisional',edition:'2026-12-18',
  method:'AI-assisted primary subject from project listing labels only. Null topic means unresolved. Null outlet pools all sampled listings. Missing periods are unobserved.',
  periods})
await writeFile(new URL('../OUTLETS.md',source),tracker(log))
const report = ['# Topics by day, month and year','',
  'Provisional AI grouping of short project labels. Each listing gets one primary topic or remains unresolved. Only observed dates appear. A single item can account for an entire day.','',
  '[Method and limits](PATTERNS.md) · [Per-outlet JSON and IDs](site/api/v1/patterns.json) · [Source listings](data/episodes.json)','']
for (const [label,len] of [['Day',10],['Month',7],['Year',4]]) {
  report.push('## '+label,'','Period | Days observed | Services | Listings | Primary topics by count and share','---|---:|---:|---:|---')
  for(const p of periods.filter(p=>p.outlet===null && p.period.length===len).reverse()){
    const topics=p.topics.map(t=>(t.topic??'Unresolved')+' '+t.count+' ('+t.pct+'%)')
    report.push([p.period,p.observed_days,p.services,p.n,topics.join(' · ')].join(' | '))
  }
  report.push('')
}
await writeFile(new URL('../DAILY.md',source),report.join('\n'))

const choices=log.map(({country,id,name,language})=>({country,id,name,language}))
const template=await readFile(new URL('daily-template.html',import.meta.url),'utf8')
const config=JSON.stringify({directory,choices}).replaceAll('<','\\u003c')
await writeFile(new URL('../DAILY-CHECK.html',source),template.replace('/*CONFIG*/null',()=>config))
