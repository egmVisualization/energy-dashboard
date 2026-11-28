import { useState } from 'react'
import { countries, YEAR_RANGE } from './energy'
import AreaChart from './AreaChart'
import EnergyTreemap from './EnergyTreemap'
import TopConsumers from './TopConsumers'
import './App.css'

export default function App() {
  const [country, setCountry] = useState('World')
  const [year, setYear] = useState(YEAR_RANGE[1])     // starts at the most recent year
  const [grouped, setGrouped] = useState(true)

  return (
    <main className="dashboard">
      <header className="dashboard-header">
        <h1>How the world uses energy</h1>
        <p className="intro">
          Primary energy consumption by source, 1965 to {YEAR_RANGE[1]}, measured in
          terawatt-hours (TWh).
        </p>
      </header>

      {/* ===== Controls: shared by every chart, pinned to the top while scrolling ===== */}
      <div className="controls">
        <label className="control">
          <span className="control-label">Country</span>
          <select value={country} onChange={e => setCountry(e.target.value)}>
            {countries.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>

        <label className="control control-year">
          <span className="control-label">Year: <strong>{year}</strong></span>
          <input
            type="range"
            min={YEAR_RANGE[0]}
            max={YEAR_RANGE[1]}
            step={1}
            value={year}
            onChange={e => setYear(Number(e.target.value))}
          />
        </label>

        <div className="control" role="group" aria-label="Energy sources">
          <span className="control-label">Sources</span>
          <div className="segmented">
            <button type="button" aria-pressed={grouped} onClick={() => setGrouped(true)}>Grouped</button>
            <button type="button" aria-pressed={!grouped} onClick={() => setGrouped(false)}>Detailed</button>
          </div>
        </div>
      </div>

      {/* ===== Charts ===== */}
      <AreaChart country={country} grouped={grouped} selectedYear={year} />

      <div className="chart-row">
        <EnergyTreemap country={country} year={year} grouped={grouped} />
        <TopConsumers year={year} selectedCountry={country} />
      </div>
    </main>
  )
}
