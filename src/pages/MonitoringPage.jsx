import { useState } from 'react'
import { useEvacuation } from '../context/useEvacuation.js'
import { BUILDINGS, EMERGENCY_EXITS } from '../data/campusData.js'

/**
 * Live Emergency Monitoring view distinguishing simulated data from physical sensors,
 * displaying active hazards, exit availability, affected buildings, and route recalculation events.
 */
function MonitoringPage() {
  const {
    activeScenario,
    scenarioImpact,
    activeHazards,
    exitStatuses,
    exitOverrides,
    setExitManualStatus,
    hazards,
    toggleHazard,
    timeline,
    lastUpdatedAt,
    metrics,
    resetScenario,
  } = useEvacuation()

  const [eventFilter, setEventFilter] = useState('all')

  const buildingSensors = BUILDINGS.map((bldg) => {
    const bldgHazards = activeHazards.filter((h) =>
      h.affectedBuildingIds?.includes(bldg.id),
    )
    const hasCritical = bldgHazards.some((h) => h.severity === 'critical')
    const hasWarning = bldgHazards.some((h) => h.severity === 'warning')
    const isPowerScenario = activeScenario.id === 'power-failure'
    const isFire = bldgHazards.some((h) => /fire|heat/i.test(h.title))
    const isSmoke = bldgHazards.some((h) => /smoke|fire/i.test(h.title))
    const isChem = bldgHazards.some((h) => /chemical/i.test(h.title))

    return {
      bldg,
      overall: hasCritical ? 'CRITICAL' : hasWarning ? 'WARNING' : 'NORMAL',
      smoke: isSmoke ? '48 ppm (Simulated)' : '2 ppm (Simulated)',
      heat: isFire ? '68 °C (Simulated)' : isSmoke ? '34 °C (Simulated)' : '23 °C (Simulated)',
      airQuality: isChem
        ? 'AQI 190 – Toxic Fumes (Simulated)'
        : isSmoke
          ? 'AQI 142 – Smoke (Simulated)'
          : 'AQI 22 – Normal (Simulated)',
      power:
        isPowerScenario && (bldg.id === 'bldg-b' || bldg.id === 'bldg-c')
          ? 'Backup Battery (Simulated)'
          : 'Grid Normal (Simulated)',
      activeCount: bldgHazards.length,
    }
  })

  const routeEventsCount = timeline.filter((e) => e.type === 'Route recalculated').length

  const filteredTimeline = timeline.filter((evt) => {
    if (eventFilter === 'all') return true
    if (eventFilter === 'routes') return evt.type === 'Route recalculated'
    return evt.severity === eventFilter
  })

  return (
    <section className="page-stack page-enter">
      <div className="page-header-row">
        <div>
          <h1>Live Emergency Monitoring</h1>
          <p className="page__subtitle">
            Monitor simulated hazard conditions, exit availability (E1–E8), affected buildings,
            and route recalculation events. Last updated: {lastUpdatedAt.toLocaleTimeString()}.
          </p>
        </div>
        <div className="page-header-actions">
          <span className="sim-tag">Simulated Data &mdash; No Live Hardware</span>
          <button type="button" className="btn btn--secondary" onClick={resetScenario}>
            Reset Simulation
          </button>
        </div>
      </div>

      {/* Clear Distinction Between Simulation & Physical Sensors */}
      <div className="simulation-notice-card" role="note">
        <div>
          <strong>
            Simulated Monitoring Status:{' '}
            {activeScenario.isEmergency ? 'ACTIVE EMERGENCY (SIMULATION)' : 'NORMAL / ALL CLEAR'}
          </strong>
          <p>
            All readings below are generated from the selected emergency scenario and operator
            overrides for training and planning. This application is not connected to physical
            smoke detectors, fire alarm panels, or live emergency dispatch services.
          </p>
        </div>
        <div className="monitoring-summary-pills">
          <span className="badge badge--danger">Active Hazards: {metrics.activeHazardsCount}</span>
          <span className="badge badge--safe">
            Open Exits: {metrics.openExits}/{metrics.totalExits}
          </span>
          <span className="badge badge--warning">
            Affected Buildings: {scenarioImpact.affectedBuildings.length}
          </span>
          <span className="badge badge--neutral">Route Updates: {routeEventsCount}</span>
        </div>
      </div>

      {/* Building Status Cards */}
      <div className="sensor-grid">
        {buildingSensors.map((item) => (
          <article
            key={item.bldg.id}
            className={`surface-card sensor-card sensor-card--${item.overall.toLowerCase()}`}
          >
            <div className="surface-card__header">
              <div>
                <h3>{item.bldg.code}</h3>
                <p className="muted-text">{item.bldg.name}</p>
              </div>
              <span
                className={`badge badge--${
                  item.overall === 'CRITICAL'
                    ? 'danger'
                    : item.overall === 'WARNING'
                      ? 'warning'
                      : 'safe'
                }`}
              >
                {item.overall}
              </span>
            </div>

            <dl className="sensor-metrics">
              <div>
                <dt>Smoke Level</dt>
                <dd>{item.smoke}</dd>
              </div>
              <div>
                <dt>Ambient Heat</dt>
                <dd>{item.heat}</dd>
              </div>
              <div>
                <dt>Air Quality</dt>
                <dd>{item.airQuality}</dd>
              </div>
              <div>
                <dt>Power Supply</dt>
                <dd>{item.power}</dd>
              </div>
              <div>
                <dt>Active Hazards</dt>
                <dd>{item.activeCount}</dd>
              </div>
            </dl>
          </article>
        ))}
      </div>

      {/* Interactive Exit Availability Table */}
      <section className="surface-card">
        <div className="surface-card__header">
          <div>
            <h2>Emergency Exit Availability &amp; Manual Controls (E1–E8)</h2>
            <p className="muted-text">
              Changing an exit status immediately recalculates safe routes across all pages.
            </p>
          </div>
        </div>

        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Exit</th>
                <th>Location &amp; Building</th>
                <th>Status</th>
                <th>Plain-English Explanation</th>
                <th>Controls</th>
              </tr>
            </thead>
            <tbody>
              {EMERGENCY_EXITS.map((exit) => {
                const info = exitStatuses[exit.id] || { status: 'open', reason: '' }
                const override = exitOverrides[exit.id]
                const badgeTone =
                  info.status === 'blocked'
                    ? 'danger'
                    : info.status === 'unsafe'
                      ? 'warning'
                      : 'safe'
                return (
                  <tr key={exit.id}>
                    <td>
                      <strong>{exit.code}</strong>
                    </td>
                    <td>
                      <div>{exit.name}</div>
                      <small className="muted-text">{exit.buildingName}</small>
                    </td>
                    <td>
                      <span className={`badge badge--${badgeTone}`}>
                        {info.status.toUpperCase()}
                      </span>
                      {override && <small className="override-note"> (Manual)</small>}
                    </td>
                    <td>{info.reason}</td>
                    <td>
                      <div className="table-btn-group">
                        <button
                          type="button"
                          className={`mini-pill ${!override ? 'mini-pill--active' : ''}`}
                          onClick={() => setExitManualStatus(exit.id, 'auto')}
                        >
                          Auto
                        </button>
                        <button
                          type="button"
                          className={`mini-pill ${
                            override === 'unsafe' ? 'mini-pill--warn' : ''
                          }`}
                          onClick={() => setExitManualStatus(exit.id, 'unsafe')}
                        >
                          Unsafe
                        </button>
                        <button
                          type="button"
                          className={`mini-pill ${
                            override === 'blocked' ? 'mini-pill--danger' : ''
                          }`}
                          onClick={() => setExitManualStatus(exit.id, 'blocked')}
                        >
                          Block
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Hazard Controls & Filterable Timeline */}
      <div className="dashboard-two-col">
        <section className="surface-card">
          <div className="surface-card__header">
            <h2>Simulated Hazard Zones</h2>
          </div>
          <ul className="hazard-toggle-list">
            {hazards.map((h) => (
              <li key={h.id} className="hazard-toggle-row">
                <label>
                  <input
                    type="checkbox"
                    checked={h.active}
                    onChange={() => toggleHazard(h.id)}
                  />
                  <div>
                    <strong>{h.title}</strong>
                    <small>{h.location}</small>
                  </div>
                </label>
                <span
                  className={`badge badge--${
                    h.active ? (h.severity === 'warning' ? 'warning' : 'danger') : 'neutral'
                  }`}
                >
                  {h.active ? 'ACTIVE' : 'CLEAR'}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="surface-card">
          <div className="surface-card__header">
            <h2>Emergency Activity Timeline</h2>
            <div className="pill-wrap">
              {[
                { id: 'all', label: 'ALL' },
                { id: 'routes', label: 'ROUTES' },
                { id: 'critical', label: 'CRITICAL' },
                { id: 'safe', label: 'SAFE' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={`mini-pill ${eventFilter === f.id ? 'mini-pill--active' : ''}`}
                  onClick={() => setEventFilter(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <ul className="timeline-list">
            {filteredTimeline.map((evt) => (
              <li key={evt.id} className={`timeline-item timeline-item--${evt.severity}`}>
                <div className="timeline-item__dot" />
                <div className="timeline-item__body">
                  <div className="timeline-item__meta">
                    <strong>{evt.type}</strong>
                    <time>{evt.timestamp}</time>
                  </div>
                  <p>{evt.message}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </section>
  )
}

export default MonitoringPage
