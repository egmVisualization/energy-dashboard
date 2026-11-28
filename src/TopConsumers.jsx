import { useRef } from 'react'
import { useDimensions } from './useDimensions'
import { rowsForYear, shortTwh, twh } from './energy'

const ROW_HEIGHT = 34    // space for each country, in pixels
const TOP_N = 10

export default function TopConsumers({ year, selectedCountry }) {
  const containerRef = useRef(null)
  const { width } = useDimensions(containerRef)

  // The ten largest consumers this year, World left out
  const top = rowsForYear(year)
    .filter(d => d.country !== 'World' && d.primary_energy != null)
    .sort((a, b) => b.primary_energy - a.primary_energy)
    .slice(0, TOP_N)

  const max = top.length ? top[0].primary_energy : 1

  // Narrower name column and value column on small screens
  const narrow = width < 480
  const nameWidth = narrow ? 92 : 150
  const valueWidth = 52
  const barSpace = Math.max(0, width - nameWidth - valueWidth - 16)

  return (
    <section className="chart-card">
      <h2>Top {TOP_N} energy consumers in {year}</h2>
      <p className="chart-sub">Primary energy, in thousands of TWh (K = 1,000 TWh).</p>

      <div className="chart-box bars-box" ref={containerRef} style={{ height: TOP_N * ROW_HEIGHT }}>
        {width > 0 && top.map((d, rank) => {
          const barWidth = (d.primary_energy / max) * barSpace
          return (
            // Each row slides to its new rank when the year changes
            <div
              key={d.country}
              className={d.country === selectedCountry ? 'bar-row selected' : 'bar-row'}
              style={{ top: rank * ROW_HEIGHT, height: ROW_HEIGHT }}
              title={`${d.country}: ${twh(d.primary_energy)}`}
            >
              <span className="bar-name" style={{ width: nameWidth }}>{d.country}</span>
              <span className="bar-track">
                <span className="bar" style={{ width: barWidth }} />
                <span className="bar-value">{shortTwh(d.primary_energy)}</span>
              </span>
            </div>
          )
        })}
      </div>
    </section>
  )
}
