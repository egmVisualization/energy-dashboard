import * as d3 from 'd3'
import { data } from './energyData'

// ===== Energy sources: names, families, and colors =====
// Colors come from the Impact Architects chart palette, in three families:
// fossil fuels in shades of Impact Emergency (red), nuclear in Gold,
// and renewables in shades of Chart Navy and IA Teal (blue).
export const SOURCES = ['coal', 'oil', 'gas', 'nuclear', 'hydro', 'wind', 'solar', 'biofuel', 'other_renewable']

export const SOURCE_INFO = {
  coal:            { label: 'Coal',             group: 'fossil',     color: '#9a2f20' },
  oil:             { label: 'Oil',              group: 'fossil',     color: '#bf5b4b' },
  gas:             { label: 'Gas',              group: 'fossil',     color: '#dc9b8f' },
  nuclear:         { label: 'Nuclear',          group: 'nuclear',    color: '#cb9700' },
  hydro:           { label: 'Hydro',            group: 'renewables', color: '#0b386d' },
  wind:            { label: 'Wind',             group: 'renewables', color: '#006a91' },
  solar:           { label: 'Solar',            group: 'renewables', color: '#3f8fb8' },
  biofuel:         { label: 'Biofuel',          group: 'renewables', color: '#7fb6d1' },
  other_renewable: { label: 'Other renewables', group: 'renewables', color: '#b9d6e4' },
}

export const GROUPS = ['fossil', 'nuclear', 'renewables']

export const GROUP_INFO = {
  fossil:     { label: 'Fossil fuels', color: '#9a2f20' },
  nuclear:    { label: 'Nuclear',      color: '#cb9700' },
  renewables: { label: 'Renewables',   color: '#006a91' },
}

// The categories to show: three groups, or all nine sources
export function categoriesFor(grouped) {
  return grouped
    ? GROUPS.map(key => ({ key, ...GROUP_INFO[key] }))
    : SOURCES.map(key => ({ key, ...SOURCE_INFO[key] }))
}

// How much energy one row has in one category (a source, or a whole group)
export function valueOf(row, key, grouped) {
  if (!grouped) return row[key] ?? 0
  const sourcesInGroup = SOURCES.filter(s => SOURCE_INFO[s].group === key)
  return d3.sum(sourcesInGroup, s => row[s] ?? 0)
}

// False for rows like Nigeria's, which have a total but no breakdown by source.
// (Nigeria lists nuclear and biofuel as 0 and the rest as blank, so the test is
// whether the sources add up to more than zero.)
export const hasBreakdown = row => d3.sum(SOURCES, s => row[s] ?? 0) > 0

// ===== Countries and years =====
// World first, then every country A to Z
export const countries = ['World', ...[...new Set(data.map(d => d.country))]
  .filter(c => c !== 'World')
  .sort()]

export const YEAR_RANGE = d3.extent(data, d => d.year)   // [1965, 2024]

export const rowFor = (country, year) =>
  data.find(d => d.country === country && d.year === year)

export const rowsFor = country =>
  data.filter(d => d.country === country).sort((a, b) => a.year - b.year)

export const rowsForYear = year =>
  data.filter(d => d.year === year)

// ===== Formatting =====
export const twh = value => `${d3.format(',.0f')(value)} TWh`   // 26528.6 → 26,529 TWh

export function shortTwh(value) {                                 // 26528.6 → 26.5K
  if (value >= 1000) return `${d3.format('.3~')(value / 1000)}K`
  return d3.format('.3~')(value)
}

export function percent(share) {                                  // 0.234 → 23%, 0.003 → <1%
  if (share > 0 && share < 0.01) return '<1%'
  return d3.format('.0%')(share)
}

// White or dark text, whichever is readable on a background color
export const textColorFor = fill => (d3.hsl(fill).l < 0.55 ? '#ffffff' : '#1d242b')
