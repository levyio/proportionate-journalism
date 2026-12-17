// SPDX-License-Identifier: GPL-3.0-only
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {daily,reviewQueue} from '../scripts/daily.mjs'
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8')
const log=JSON.parse(read('data/outlet-log.json'))
// Fictional fixtures only. No test performs network access.
function sample(date='2026-10-01',o=log[0]){
  return {file:o.id+'-'+date+'.json',report:{outlet:o.id,date,zone:'UTC',scope:'Test feed',
    method:'Fictional',expected:null,evidence:'https://example.org/archive',
    reviewed:'2026-12-01',submission:'https://github.com/levyio/proportionate-journalism/issues/999',
    revision:'v1',decision:'accepted',review:'https://github.com/levyio/proportionate-journalism/issues/999#issuecomment-1',
    items:[{url:'https://example.org/'+date,topic:'Weather'}]}}
}
test('daily, monthly and yearly results count raw items and keep partial data visible',()=>{
  const first=sample(), next=sample('2026-11-02'), other=sample('2026-10-01',log[1])
  next.report.items.push({url:'https://example.org/unknown',topic:null})
  const {outlets,result}=daily(log,[first,next,other])
  assert.equal(outlets[0].surveyed,'2026-12-01')
  assert.equal(result.days[0].expected,null)
  assert.equal(result.periods.find(p=>p.period==='2026' && !p.outlet).topics[0].pct,75)
  assert.equal(result.by_country.length,2)
  assert.equal(result.rows.length,4)
  assert.equal(result.periods.filter(p=>p.period.length===10&&!p.outlet).length,2)
  assert.equal(daily(log,[]).result.last_review,null)
  assert.deepEqual(daily(log,[]).result.periods,[])
})
test('invalid submissions and duplicates do not become evidence',()=>{
  for(const change of [{zone:'Bad/Zone'},{reviewed:'2026-09-01'},{review:''},{expected:0},{items:[]},{outlet:'unknown'},{items:[{url:'file:///tmp/x',topic:null}]}]){
    const f=sample()
    Object.assign(f.report,change)
    assert.throws(()=>daily(log,[f]))
  }
  assert.throws(()=>daily(log,[sample(),sample()]))
  const dup=sample('2026-11-01')
  dup.report.items=sample().report.items
  assert.throws(()=>daily(log,[sample(),dup]))
})
test('opt-in chooser and calendar preserve scope, daily recurrence and reminder-only mode',()=>{
  const code=read('DAILY-CHECK.html').split('<script>')[1].split('</script>')[0]
  const elements={}, boxes=[]
  const getElementById=id=>elements[id]??={value:'',append(){},add(){}}
  const createElement=t=>{const el={append(){}};if(t==='input')boxes.push(el);return el}
  const ctx={document:{getElementById,createElement,querySelectorAll:()=>boxes.filter(b=>b.checked)},Option:class {}}
  getElementById('role').value='update'
  runInNewContext(code,ctx)
  assert.ok(elements.copy.disabled)
  Object.assign(elements,{pick:{value:'country'},country:{value:'FR'},time:{value:'09:45'},mode:{value:'check'},minutes:{value:'10'}})
  ctx.update()
  assert.match(elements.request.value,/country FR/)
  assert.match(elements.request.value,/Do not draft/)
  elements.pick.value='outlets'
  boxes[0].checked=true
  elements.mode.value='draft'
  ctx.update()
  assert.ok(elements.request.value.includes(boxes[0].value))
  assert.match(elements.request.value,/one private report/)
  for(const [role,phrase] of [['review','Independently recount'],['audit','Recheck the original'],['source','broken links']]){
    elements.role.value=role
    ctx.update()
    assert.ok(elements.request.value.includes(phrase))
    assert.ok(!elements.request.value.includes('last completed local day'))
  }
  const ics=ctx.calendar(new Date(2026,11,31,13),'09:45','country FR','10')
  assert.match(ics,/DTSTART:20270101T094500/)
  assert.match(ics,/RRULE:FREQ=DAILY/)
  assert.ok(ics.split('\r\n').every(line=>line.length<=75))
})
test('a disputed audit removes the whole day from totals and leaves the decision visible',()=>{
  const f=sample(), r=f.report
  r.audit={decision:'disputed',date:r.reviewed,link:r.submission+'#issuecomment-2'}
  const {result,outlets}=daily(log,[f])
  assert.equal(result.decisions[0].included,false)
  assert.equal(result.days.length+result.rows.length+result.by_country.length+result.periods.length,0)
  assert.deepEqual(outlets,log)
  r.audit.decision='confirmed'
  assert.equal(daily(log,[f]).result.rows.length,1)
  r.decision='changes'
  assert.equal(daily(log,[f]).result.rows.length,0)
  r.audit.link=r.review
  assert.throws(()=>daily(log,[f]))
})
test('the project links its direction, tasks, checks and review instructions',()=>{
  const front=read('README.md')
  for(const name of ['VISION.md','PROGRESS.md','VOLUNTEER.md','AGENTS.md','PROJECT-TEMPLATE.md']){
    assert.ok(front.includes('('+name+')'))
    const body=read(name)
    for(const [,path] of body.matchAll(/\]\(([^):#?]+)(?:#[^)]*)?\)/g)) assert.ok(read(path).length)
  }
  for(const title of ['Next milestone','What changes the plan','Decision history'])
    assert.ok(read('VISION.md').includes('## '+title))
  assert.ok(read('PROGRESS.md').includes('VOLUNTEER.md#four-roles-one-evidence-trail'))
  assert.ok(read('VOLUNTEER.md').includes('## Four roles, one evidence trail'))
})

test('review queue separates live intake, independent audits and corrections',()=>{
  const queue=fixture=>reviewQueue(daily(log,[fixture]).result)
  const empty=reviewQueue(daily(log,[]).result)
  assert.match(empty,/live daily issues/)
  assert.match(empty,/No recorded decisions/)
  const f=sample()
  assert.match(queue(f),/Pending \| Yes \| Audit the review/)
  f.report.audit={date:'2026-12-02',link:f.report.submission+'#issuecomment-2',decision:'confirmed'}
  assert.equal(queue(f),empty)
  f.report.audit.decision='disputed'
  assert.match(queue(f),/issuecomment-2\) \| No \| Seek another independent review/)
  f.report.decision='changes'
  f.report.audit=null
  assert.match(queue(f),/Pending \| No \| Audit the review · Return to the author/)
})
