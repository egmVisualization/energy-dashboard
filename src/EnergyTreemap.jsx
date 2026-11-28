import { useRef, useState } from 'react'
import * as d3 from 'd3'
import { useDimensions } from './useDimensions'
import { rowFor, categoriesFor, valueOf, hasBreakdown, twh, percent, textColorFor } from './energy'

const LABEL_MIN_WIDTH = 70    // smaller boxes show their details only below the chart
const LABEL_MIN_HEIGHT = 44

export default function EnergyTreemap({ country, year, grouped }) {
  const containerRef = useRef(null)
  const { width, height } = useDimensions(containerRef)
  const [activeKey, setActiveKey] = useState(null)

  const row = rowFor(country, year)
  const categories = categoriesFor(grouped)

  const items = row && hasBreakdown(row)
    ? categories
        .map(c => ({ ...c, value: valueOf(row, c.key, grouped) }))
        .filter(d => d.value > 0)
    : []
  const total = d3.sum(items, d => d.value)

  // ----- Treemap math (D3) -----
  const root = d3.hierarchy({ children: items })
    .sum(d => d.value ?? 0)
    .sort((a, b) => b.value - a.value)

  if (width > 0 && height > 0) {
    d3.treemap().size([width, height]).paddingInner(2).round(true)(root)
  }
  const boxes = width > 0 && items.length ? root.leaves() : []

  const active = items.find(d => d.key === activeKey)

  let message = null
  if (!row) message = `No data for ${country} in ${year}.`
  else if (!hasBreakdown(row)) message = `A breakdown by source isn’t available for ${country}. Total in ${year}: ${twh(row.primary_energy)}.`

  return (
    <section className="chart-card">
      <h2>Energy mix in {year}</h2>
      <p className="chart-sub">
        {country}{total ? `, ${twh(total)} in total` : ''}. Each box is sized by energy used.
      </p>

      <div className="chart-box treemap-box" ref={containerRef}>
        {message && <p className="no-data">{message}</p>}

        {boxes.map(leaf => {
          const d = leaf.data
          const w = leaf.x1 - leaf.x0
          const h = leaf.y1 - leaf.y0
          const showLabel = w >= LABEL_MIN_WIDTH && h >= LABEL_MIN_HEIGHT
          return (
            <button
              type="button"
              key={d.key}
              className={d.key === activeKey ? 'tm-box active' : 'tm-box'}
              style={{
                left: leaf.x0,
                top: leaf.y0,
                width: w,
                height: h,
                background: d.color,
                color: textColorFor(d.color),
              }}
              aria-label={`${d.label}: ${twh(d.value)}, ${percent(d.value / total)}`}
              onMouseEnter={() => setActiveKey(d.key)}
              onFocus={() => setActiveKey(d.key)}
              onClick={() => setActiveKey(d.key)}
            >
              {showLabel && (
                <>
                  <span className="tm-label">{d.label}</span>
                  <span className="tm-share">{percent(d.value / total)}</span>
                </>
              )}
            </button>
          )
        })}
      </div>

      {/* Details for the box being hovered or tapped */}
      <p className="tm-readout">
        {active
          ? <><span className="swatch" style={{ background: active.color }} /><strong>{active.label}</strong>: {twh(active.value)} ({percent(active.value / total)})</>
          : items.length > 0 && 'Hover over or tap a box for details.'}
      </p>
    </section>
  )
}
