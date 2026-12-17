// SPDX-License-Identifier: GPL-3.0-only
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {percent,summarise,grouped,filterRows,mentions,listingCheck,reviewCodes,cleanReviews,aggregateReviews,csv} from '../site/media-core.mjs'
const read=path=>JSON.parse(readFileSync(new URL('../'+path,import.meta.url)))
const data=read('data/episodes.json'),{rows}=data,api=path=>read('site/api/v1/'+path)
test('every record has one ID and one source, a valid date, known tags and a corresponding programme',()=>{
  listingCheck(data)
  assert.equal(rows.length,40)
  assert.equal(data.archives.length,5)
  for(const a of data.archives)assert.equal(filterRows(rows,a).length,8)
  for(const row of [{...rows[0],source:'https://example.org/x'},{...rows[0],id:'dup'},{...rows[0],date:'2026-02-31'},{...rows[0],title_places:['unknown']}]){
    assert.throws(()=>listingCheck({...data,rows:[...rows,row]}))
  }
})
test('real pilot counts, union and empty denominator',()=>{
  const selected=filterRows(rows,{outlet:'Al Jazeera English'})
  assert.deepEqual(summarise(selected,['Israel']),{n:16,title:4,summary:6,both:6})
  assert.equal(percent(6,16),37.5)
  assert.equal(percent(0,0),null)
  assert.equal(percent(0,8),0)
  assert.equal(filterRows(rows,{programme:'Inside Story',outlet:'CNN'}).length,0)
  assert.equal(filterRows(rows,{from:'2026-12-14',to:'2026-12-14',programme:'Inside Story'}).length,1)
  assert.deepEqual(summarise([rows[0]],['Israel','The West']),{title:1,summary:1,both:1,n:1})
  const only=[{title_places:['Israel'],summary_places:[]},{title_places:[],summary_places:['Israel']}]
  assert.deepEqual(summarise(only,['Israel']),{title:1,summary:1,both:2,n:2})
  assert.equal(mentions(only[0],['Israel'],'summary'),false)
  assert.equal(mentions(only[1],['Israel'],'title'),false)
  for(const g of grouped(rows,['Israel'],'credit'))assert.equal(g.n,filterRows(rows,{credit:g.name}).length)
})
test('every GET document can be resolved and agrees with raw IDs and field counts',()=>{
  const index=api('index.json')
  assert.deepEqual(api(index.episodes),data)
  assert.deepEqual(api(index.review_codes).categories,reviewCodes)
  assert.equal(Object.keys(index.subjects).length,Object.keys(data.dictionary).length)
  for(const [place,path] of Object.entries(index.subjects)){
    const result=api(path)
    assert.equal(result.subject,place)
    assert.equal(result.snapshot,data.snapshot)
    assert.deepEqual(result.counts,summarise(rows,[place]))
    assert.deepEqual(result.ids,rows.filter(r=>mentions(r,[place])).map(r=>r.id))
    for(const field of ['outlet','programme'])assert.deepEqual(result[field+'s'],grouped(rows,[place],field))
  }
  for(const field of ['outlet','programme'])for(const [key,path] of Object.entries(index[field+'s'])){
    const result=api(path),sub=filterRows(rows,{[field]:key})
    assert.equal(result.n,sub.length)
    assert.deepEqual(result.ids,sub.map(r=>r.id))
    for(const {subject,...count} of result.subjects)assert.deepEqual(count,summarise(sub,[subject]))
  }
})
// All review fixtures below are fictional.
const record={source:'https://example.org/1',date:'2026-10-25',outlet:'A',programme:'B',home:'D',target:'C',evidence:'Fictional 0–10 s',seconds:10,target_seconds:10,
 ...Object.fromEntries(Object.entries(reviewCodes).map(([k,v])=>[k,v[0]]))}
test('time is weighted by duration, unknown is separate from zero, exports round-trip',()=>{
  const two={...record,source:'https://example.org/2',seconds:'90',target_seconds:'0'}
  const untimed={...record,source:'https://example.org/3',seconds:'',target_seconds:''}
  const clean=cleanReviews([record,two,untimed])
  assert.deepEqual(cleanReviews(JSON.parse(JSON.stringify(clean))),clean)
  const [g]=aggregateReviews(clean)
  assert.deepEqual([g.airtime_percent,g.n,g.timed],[10,3,2])
  assert.equal(aggregateReviews(cleanReviews([untimed]))[0].airtime_percent,null)
  assert.equal(aggregateReviews(cleanReviews([two]))[0].airtime_percent,0)
})
test('review validation rejects duplicate, malformed and unsafe input',()=>{
  assert.throws(()=>cleanReviews([record,{...record,source:record.source+'#stamp'}]))
  for(const bad of [{source:'javascript:alert(1)'},{source:'https://u:pw@example.org/'},{seconds:0},{seconds:1},{seconds:''},{seconds:90000},{target_seconds:-1},{tone:'None'},{date:'2026-02-31'},{evidence:''}])
    assert.throws(()=>cleanReviews([{...record,...bad}]))
  assert.throws(()=>cleanReviews({}))
  assert.throws(()=>cleanReviews(new Array(1001).fill(record)))
  assert.equal(csv([['=x','a"b',0]]),'"\'=x","a""b","0"\r\n')
})
