// SPDX-License-Identifier: GPL-3.0-only
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {measure, byBase, checkRegistry} from '../site/news-core.mjs'

const read = path => JSON.parse(readFileSync(new URL('../' + path, import.meta.url)))
const api = path => read('site/api/v1/' + path)
const index = api('index.json'), news = api(index.news), data = api(news.episodes)
const registry = read('data/news-outlets.json')
const world = read('site/news-world.json')

// Fictional outlets, rows and places used only to exercise the denominators.
const outlets = [{name:'A', country:'AA'}, {name:'B', country:'AA'}, {name:'C', country:'BB'}]
const rows = [
  {id:'1', outlet:'A', title_places:['X'], summary_places:['X']},
  {id:'2', outlet:'A', title_places:[], summary_places:['X']},
  {id:'3', outlet:'B', title_places:[], summary_places:[]}
]
const empty = {hits:0, n:0, pct:null}

test('count a double match once and an outlet with two matching listings once', () => {
  const pooled = {listings:{hits:2, n:3, pct:66.67}, outlets:{hits:1, n:2, pct:50}}
  assert.deepEqual(measure(rows, outlets, 'X'), pooled)
  assert.deepEqual(measure(rows, outlets, 'X', 'title').listings, {hits:1, n:3, pct:33.33})
  assert.deepEqual(measure(rows, outlets, 'X', 'summary'), pooled)
  assert.deepEqual(byBase(rows, outlets, 'X'), [
    {country:'AA', ...pooled}, {country:'BB', listings:empty, outlets:empty}
  ])
})

test('no sampled rows differs from a sampled outlet with no matches', () => {
  assert.deepEqual(measure([], outlets, 'X'), {listings:empty, outlets:empty})
  const zero = {hits:0, n:1, pct:0}
  assert.deepEqual(measure(rows.slice(2), outlets, 'X'), {listings:zero, outlets:zero})
  assert.throws(() => measure(rows, outlets, '', 'both'))
  assert.throws(() => measure(rows, outlets, 'X', 'unknown'))
  assert.throws(() => measure([...rows, rows[0]], outlets, 'X'))
  assert.throws(() => byBase(rows, outlets.slice(1), 'X'))
  assert.throws(() => byBase(rows, [...outlets, outlets[0]], 'X'))
  assert.throws(() => byBase([...rows, {...rows[0], outlet:'C'}], outlets, 'X'))
})

test('validate registry keys, bases, evidence and joins before publishing', () => {
  const [first, ...others] = registry
  checkRegistry(data.rows, registry, world)
  assert.throws(() => checkRegistry(data.rows, others, world))
  assert.throws(() => checkRegistry(data.rows, [...registry, first], world))
  assert.throws(() => checkRegistry(data.rows, registry, [...world, world[0]]))
  for (const change of [
    {id:others[0].id}, {id:'invalid slug'}, {country:'ZZ'}, {note:' '},
    {source:'https://u:pw@example.org/'}, {source:'javascript:foo'}
  ]) {
    assert.throws(() => checkRegistry(data.rows, [{...first, ...change}, ...others], world))
  }
})

test('the edition exposes the registry, directory and calendar-month audit IDs', () => {
  assert.equal(news.snapshot, data.snapshot)
  assert.equal(news.status, 'provisional')
  assert.equal(news.episodes, index.episodes)
  assert.deepEqual(news.outlets, registry)
  assert.equal(news.directory.length, 249)
  assert.deepEqual(news.directory, world.map(({code, name}) => ({code, name})))
  assert.deepEqual(news.months.flatMap(m => m.ids).sort(), data.rows.map(r => r.id).sort())
  for (const {month, ids} of news.months)
    assert.deepEqual(ids, data.rows.filter(r => r.date.slice(0,7) === month).map(r => r.id))
})

test('audit every published count independently from raw tags and service bases', () => {
  const counts = (hits, n) => ({hits, n, pct:n ? Number((100 * hits / n).toFixed(2)) : null})
  const distinct = rows => new Set(rows.map(r => r.outlet)).size
  const bases = new Map(registry.map(o => [o.name, o.country]))
  assert.deepEqual(Object.keys(news.subjects).sort(), Object.keys(data.dictionary).sort())
  for (const [subject, result] of Object.entries(news.subjects)) {
    for (const field of ['title','summary','both']) {
      const current = result[field]
      assert.deepEqual(current.by_base.map(g => g.country).sort(), [...new Set(bases.values())].sort())
      for (const group of [current, ...current.by_base]) {
        const sample = data.rows.filter(r => !group.country || bases.get(r.outlet) === group.country)
        const matches = sample.filter(r => {
          const t = r.title_places.includes(subject), s = r.summary_places.includes(subject)
          return field === 'title' ? t : field === 'summary' ? s : t || s
        })
        assert.deepEqual(group.listings, counts(matches.length, sample.length))
        assert.deepEqual(group.outlets, counts(distinct(matches), distinct(sample)))
      }
    }
  }
})
