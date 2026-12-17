// SPDX-License-Identifier: GPL-3.0-only
// Both the interactive filters and the published edition use these denominators.
import {mentions, percent, slug} from './media-core.mjs'

const share = (hits, n) => ({hits, n, pct: percent(hits, n)})
const text = s => typeof s === 'string' && s.length > 0 && s === s.trim()

// Run after listingCheck. A registry entry is allowed to have no listings.
export function checkRegistry(rows, outlets, directory) {
  const codes = new Set(), ids = new Set(), names = new Set()
  for (const {code, name} of directory) {
    if (!text(code) || !/^[A-Z]{2}$/.test(code) || codes.has(code) || !text(name))
      throw Error('Check the country name and unique two-letter code')
    codes.add(code)
  }
  for (const {id, name, country, source, note} of outlets) {
    if (!text(name) || !text(id) || id !== slug(name) || ids.has(id) || names.has(name))
      throw Error('Invalid or duplicate outlet identifier')
    if (!codes.has(country)) throw Error('Unknown base for ' + name)
    const url = new URL(source)
    if (!text(source) || url.protocol !== 'https:' || url.username || url.password || !text(note))
      throw Error('Check base evidence for ' + name)
    ids.add(id)
    names.add(name)
  }
  for (const row of rows) {
    if (!names.has(row.outlet)) throw Error('Unregistered outlet: ' + row.outlet)
  }
}

export function measure(rows, outlets, subject, scope = 'both') {
  if (!text(subject) || !['title', 'summary', 'both'].includes(scope))
    throw Error('Choose a subject and an indexed field')
  const known = new Set(outlets.map(o => o.name))
  const ids = new Set(), sampled = new Set(), matching = new Set()
  let hits = 0
  for (const row of rows) {
    if (!known.has(row.outlet)) throw Error('Unregistered outlet: ' + row.outlet)
    if (!text(row.id) || ids.has(row.id)) throw Error('Missing or duplicate listing ID')
    ids.add(row.id)
    sampled.add(row.outlet)
    if (mentions(row, [subject], scope)) {
      hits++
      matching.add(row.outlet)
    }
  }
  return {listings: share(hits, rows.length), outlets: share(matching.size, sampled.size)}
}

export function byBase(rows, outlets, subject, scope = 'both') {
  const bases = new Map(), lookup = new Map(), ids = new Set()
  for (const outlet of outlets) {
    if (lookup.has(outlet.name)) throw Error('Duplicate outlet: ' + outlet.name)
    if (!bases.has(outlet.country)) bases.set(outlet.country, {outlets: [], rows: []})
    const base = bases.get(outlet.country)
    base.outlets.push(outlet)
    lookup.set(outlet.name, base)
  }
  for (const row of rows) {
    const base = lookup.get(row.outlet)
    if (!base) throw Error('Unregistered outlet: ' + row.outlet)
    if (ids.has(row.id)) throw Error('Duplicate listing ID')
    ids.add(row.id)
    base.rows.push(row)
  }
  return Array.from(bases, ([country, group]) => ({
    country, ...measure(group.rows, group.outlets, subject, scope)
  }))
}
