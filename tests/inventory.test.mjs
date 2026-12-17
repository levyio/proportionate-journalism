// SPDX-License-Identifier: GPL-3.0-only
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {inventory,rollup} from '../scripts/inventory.mjs'
const read=f=>JSON.parse(readFileSync(new URL('../'+f,import.meta.url)))
const api=f=>read('site/api/v1/'+f)
const index=api('index.json'), rows=api(index.episodes).rows, outlets=read('data/outlet-log.json')
const {directory}=api(index.news)
test('unknown capture and measured zero stay distinct',()=>{
  const entry={...outlets[0],periods:[{date:'2026-12-01',unit:'items',observed:0,expected:5,evidence:'https://example.org/day'}]}
  const check=()=>inventory([entry],[],directory,[])[0].periods[0].coverage_pct
  assert.equal(check(),0)
  entry.periods[0].expected=null
  assert.equal(check(),null)
  entry.periods[0].expected=4
  entry.periods[0].observed=3
  assert.equal(check(),75)
  entry.periods[0].observed=5
  assert.throws(check)
  assert.throws(()=>inventory([...outlets,outlets[0]],[],directory,[]))
  assert.throws(()=>inventory([{...outlets[0],checked:'2026-12-10'}],[],directory,[]))
})
test('new topics, missing dates and uneven periods use raw denominators',()=>{
  const fixtures=['2026-01-01','2026-01-03','2026-01-03','2026-03-03'].map((date,i)=>({id:String(i),outlet:outlets[0].name,date}))
  const result=rollup(fixtures,{0:'Weather',1:'Sport',2:'Sport'},outlets)
  const get=period=>result.find(p=>p.period===period && p.outlet===null)
  assert.equal(get('2026-01-02'),undefined)
  assert.equal(get('2026-01').topics[0].pct,66.67)
  assert.equal(get('2026').topics.find(t=>t.topic==='Weather').pct,25)
  assert.equal(get('2026').topics.find(t=>t.topic===null).count,1)
  assert.throws(()=>rollup([...fixtures,fixtures[0]],{},outlets))
})
test('all published periods reconcile to the source records',()=>{
  const log=api(index.inventory).outlets, periods=api(index.patterns).periods
  assert.equal(log.reduce((n,r)=>n+r.listings,0),rows.length)
  for(const p of periods){
    const sample=rows.filter(r=>r.date.startsWith(p.period)&&(!p.outlet||r.outlet===log.find(o=>o.id===p.outlet).name))
    assert.equal(p.n,sample.length)
    assert.deepEqual(p.topics.flatMap(t=>t.ids).sort(),sample.map(r=>r.id).sort())
    assert.equal(p.observed_days,new Set(sample.map(r=>r.date)).size)
    assert.equal(p.topics.reduce((n,t)=>n+t.count,0),p.n)
  }
})
