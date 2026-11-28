import { useRef, useState } from 'react'
import * as d3 from 'd3'
import { useDimensions } from './useDimensions'
import { rowsFor, categoriesFor, valueOf, hasBreakdown, twh, percent } from './energy'

const margin = { top: 12, right: 16, bottom: 30, left: 44 }

export default function AreaChart({ country, grouped, selectedYear }) {
  const containerRef = useRef(null)
  const { width, height } = useDimensions(containerRef)
  const [hoverYear, setHoverYear] = useState(null)

  // ----- The data: one entry per year, with a value for each category -----
  const categories = categoriesFor(grouped)
  const keys = categories.map(c => c.key)
  const colorOf = key => categories.find(c => c.key === key).color

  const table = rowsFor(country)
    .filter(hasBreakdown)
    .map(row => ({
      year: row.year,
      ...Object.fromEntries(keys.map(key => [key, valueOf(row, key, grouped)])),
    }))

  // ----- The math (D3) -----
  // stackOffsetExpand turns each year's values into shares that add up to 100%
  const series = d3.stack().keys(keys).offset(d3.stackOffsetExpand)(table)

  const x = d3.scaleLinear()
    .domain(d3.extent(table, d => d.year))
    .range([margin.left, width - margin.right])

  const y = d3.scaleLinear()
    .domain([0, 1])
    .range([height - margin.bottom, margin.top])

  const area = d3.area()
    .x(d => x(d.data.year))
    .y0(d => y(d[0]))
    .y1(d => y(d[1]))

  // Fewer year labels on narrow screens so they don't collide
  const narrow = width < 560
  const yearTicks = x.ticks(narrow ? 4 : 8).filter(Number.isInteger)
  const shareTicks = [0, 0.25, 0.5, 0.75, 1]

  // ----- Hover: find the year closest to the pointer -----
  function handlePointer(event) {
    const [pointerX] = d3.pointer(event)
    const [first, last] = x.domain()
    const year = Math.min(last, Math.max(first, Math.round(x.invert(pointerX))))
    setHoverYear(year)
  }

  function handleLeave(event) {
    // On a phone, keep the reading after the finger lifts
    if (event.pointerType === 'mouse') setHoverYear(null)
  }

  const hovered = table.find(d => d.year === hoverYear)
  const hoveredTotal = hovered ? d3.sum(keys, k => hovered[k]) : 0
  const showMarker = selectedYear >= x.domain()[0] && selectedYear <= x.domain()[1]

  // The tooltip lists categories top to bottom, matching the bands' order on screen
  const readout = hovered && (
    <>
      <div className="readout-header">
        <strong>{hovered.year}</strong>
        <span>{twh(hoveredTotal)}</span>
      </div>
      <ul className="readout-list">
        {[...categories].reverse().map(c => (
          <li key={c.key}>
            <span className="swatch" style={{ background: c.color }} />
            <span className="readout-label">{c.label}</span>
            <span className="readout-value">{twh(hovered[c.key])}</span>
            <span className="readout-share">{percent(hoveredTotal ? hovered[c.key] / hoveredTotal : 0)}</span>
          </li>
        ))}
      </ul>
    </>
  )

  return (
    <section className="chart-card">
      <h2>Energy mix over time</h2>
      <p className="chart-sub">
        Share of {country === 'World' ? 'the world’s' : `${country}’s`} primary energy by source.
        {narrow ? ' Tap or drag across the chart' : ' Hover over the chart'} to see each year.
      </p>

      <ul className="legend">
        {categories.map(c => (
          <li key={c.key}><span className="swatch" style={{ background: c.color }} />{c.label}</li>
        ))}
      </ul>

      <div className="chart-box area-box" ref={containerRef}>
        {table.length === 0 && (
          <p className="no-data">A breakdown by energy source isn’t available for {country}.</p>
        )}

        {table.length > 0 && width > 0 && (
          <svg
            width={width}
            height={height}
            onPointerMove={handlePointer}
            onPointerDown={handlePointer}
            onPointerLeave={handleLeave}
          >
            {series.map(s => (
              <path key={s.key} d={area(s)} fill={colorOf(s.key)} />
            ))}

            {/* Share labels on the left */}
            {shareTicks.map(t => (
              <text key={t} className="tick-label" x={margin.left - 8} y={y(t)} dy="0.35em" textAnchor="end">
                {percent(t)}
              </text>
            ))}

            {/* Year labels along the bottom */}
            {yearTicks.map(t => (
              <text key={t} className="tick-label" x={x(t)} y={height - margin.bottom + 18} textAnchor="middle">
                {t}
              </text>
            ))}

            {/* Light axis lines meeting at the corner */}
            <line className="axis-line" x1={margin.left} x2={width - margin.right}
              y1={height - margin.bottom} y2={height - margin.bottom} />
            <line className="axis-line" x1={margin.left} x2={margin.left}
              y1={margin.top} y2={height - margin.bottom} />

            {/* The year chosen on the slider */}
            {showMarker && (
              <line className="year-marker" x1={x(selectedYear)} x2={x(selectedYear)}
                y1={margin.top} y2={height - margin.bottom} />
            )}

            {/* The hover line */}
            {hovered && (
              <line className="hover-line" x1={x(hovered.year)} x2={x(hovered.year)}
                y1={margin.top} y2={height - margin.bottom} />
            )}
          </svg>
        )}

        {/* Wide screens: tooltip beside the hover line, flipped near the right edge */}
        {hovered && !narrow && (
          <div
            className="tooltip"
            style={{
              left: x(hovered.year) > width - 260 ? x(hovered.year) - 250 : x(hovered.year) + 12,
              top: margin.top,
            }}
          >
            {readout}
          </div>
        )}
      </div>

      {/* Narrow screens: the same information below the chart */}
      {hovered && narrow && <div className="readout-below">{readout}</div>}
    </section>
  )
}
