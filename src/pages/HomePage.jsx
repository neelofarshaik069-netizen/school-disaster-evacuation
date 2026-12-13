import { Link } from 'react-router-dom'
import { useEvacuation } from '../context/useEvacuation.js'
import { BUILDINGS, CLASSROOMS, EMERGENCY_SCENARIOS } from '../data/campusData.js'
import { formatDistance } from '../utils/evacuationRouting.js'

/**
 * Emergency Operations Dashboard displaying current status, 10 key readiness metrics,
 * 4-part situation brief, quick classroom route checker, and simulated activity timeline.
 */
function HomePage() {
  const {
    selectedRoomId,
    selectedRoom,
    activeScenario,
    activeRoute,
    recommendedAssembly,
    settings,
    metrics,
    timeline,
    selectClassroom,
    selectScenario,
    resetScenario,
  } = useEvacuation()

  const kpiCards = [
    {
      label: 'Emergency Status',
      value: activeScenario.isEmergency ? 'ACTIVE ALERT' : 'NORMAL / ALL CLEAR',
      sub: activeScenario.isEmergency ? 'Simulated emergency in progress' : 'All systems ready',
      tone: activeScenario.isEmergency ? 'danger' : 'safe',
    },
    {
      label: 'Active Scenario',
      value: activeScenario.shortLabel,
      sub: activeScenario.label,
      tone:
        activeScenario.severity === 'critical'
          ? 'danger'
          : activeScenario.severity === 'warning'
            ? 'warning'
            : 'safe',
    },
    {
      label: 'Demo Blocks',
      value: metrics.totalBuildings,
      sub: 'Blocks A, B, C & D',
      tone: 'neutral',
    },
    {
      label: 'Total Classrooms',
      value: metrics.totalClassrooms,
      sub: 'Rooms A-101 to D-103',
      tone: 'neutral',
    },
    {
      label: 'Total Emergency Exits',
      value: metrics.totalExits,
      sub: 'Exits E1 through E8',
      tone: 'neutral',
    },
    {
      label: 'Available Exits',
      value: `${metrics.openExits} / ${metrics.totalExits}`,
      sub: 'Verified open & safe',
      tone: metrics.openExits === metrics.totalExits ? 'safe' : 'warning',
    },
    {
      label: 'Blocked Exits',
      value: metrics.blockedExits,
      sub: `${metrics.unsafeExits} marked unsafe`,
      tone: metrics.blockedExits > 0 ? 'danger' : metrics.unsafeExits > 0 ? 'warning' : 'safe',
    },
    {
      label: 'Active Hazards',
      value: metrics.activeHazardsCount,
      sub: metrics.activeHazardsCount > 0 ? 'Automatically avoided' : 'No hazards active',
      tone: metrics.activeHazardsCount > 0 ? 'danger' : 'safe',
    },
    {
      label: 'Available Assembly Points',
      value: `${metrics.safeAssemblyPoints} / ${metrics.totalAssemblyPoints}`,
      sub: 'Verified hazard-free zones',
      tone: metrics.safeAssemblyPoints > 0 ? 'safe' : 'danger',
    },
    {
      label: 'Recommended Assembly',
      value: recommendedAssembly ? recommendedAssembly.code : 'None Safe',
      sub: recommendedAssembly
        ? `${recommendedAssembly.name} (${recommendedAssembly.available} open)`
        : 'Follow shelter protocol',
      tone: recommendedAssembly ? 'safe' : 'danger',
    },
  ]

  return (
    <section className="page-stack page-enter">
      <div className="page-header-row">
        <div>
          <h1>Emergency Operations Dashboard</h1>
          <p className="page__subtitle">
            Central command overview of simulated safety conditions, exit availability, and
            illustrative evacuation routes across{' '}
            {settings.campusName.trim() || 'Demonstration School Campus'}.
          </p>
        </div>
        <div className="page-header-actions">
          <Link to="/map" className="btn btn--primary">
            Open School Safety Map
          </Link>
          <Link to="/planner" className="btn btn--secondary">
            Evacuation Planner
          </Link>
        </div>
      </div>

      {/* Plain-English Situation Brief Banner */}
      {settings.notifyCriticalBanners && (
        <div
          className={`scenario-banner scenario-banner--${activeScenario.severity}`}
          role="region"
          aria-label="Current situation brief"
        >
          <div className="scenario-banner__content">
            <span className="scenario-banner__tag">
              {activeScenario.isEmergency
                ? 'ACTIVE EMERGENCY (SIMULATION)'
                : 'NORMAL / ALL CLEAR (SIMULATION)'}
            </span>
            <h2>{activeScenario.label}</h2>
            <div className="situation-grid">
              <div>
                <strong>What happened:</strong> {activeScenario.whatHappened || activeScenario.summary}
              </div>
              <div>
                <strong>Where:</strong> {activeScenario.where || 'Demonstration School Campus'}
              </div>
              <div>
                <strong>What is affected:</strong>{' '}
                {activeScenario.whatIsAffected || 'See active hazards'}
              </div>
              <div>
                <strong>Current recommendation:</strong>{' '}
                {activeScenario.recommendation || 'Follow highlighted safe routes on the map.'}
              </div>
            </div>
          </div>
          <div className="scenario-banner__actions">
            <Link to="/scenarios" className="btn btn--secondary">
              Switch Scenario
            </Link>
            {activeScenario.isEmergency && (
              <button type="button" className="btn btn--primary" onClick={resetScenario}>
                Reset Scenario
              </button>
            )}
          </div>
        </div>
      )}

      {/* 10 KPI Statistics Cards */}
      <div className="kpi-grid kpi-grid--5" aria-label="Emergency system statistics">
        {kpiCards.map((card) => (
          <article key={card.label} className={`kpi-card kpi-card--${card.tone}`}>
            <span className="kpi-card__label">{card.label}</span>
            <strong className="kpi-card__value">{card.value}</strong>
            <span className="kpi-card__sub">{card.sub}</span>
          </article>
        ))}
      </div>

      {/* Quick Route Lookup & Activity Timeline */}
      <div className="dashboard-two-col">
        <section className="surface-card">
          <div className="surface-card__header">
            <div>
              <h2>Quick Classroom Route Checker</h2>
              <p className="muted-text">
                Pick a classroom to verify its safe exit and assembly point immediately.
              </p>
            </div>
            <Link to="/map" className="text-link">
              View on Map &rarr;
            </Link>
          </div>

          <div className="form-row">
            <label htmlFor="dash-room-select" className="control-label">
              Current Classroom
            </label>
            <select
              id="dash-room-select"
              className="control-select"
              value={selectedRoomId}
              onChange={(e) => selectClassroom(e.target.value)}
            >
              {BUILDINGS.map((bldg) => (
                <optgroup key={bldg.id} label={`${bldg.code} – ${bldg.name}`}>
                  {CLASSROOMS.filter((r) => r.buildingId === bldg.id).map((room) => (
                    <option key={room.id} value={room.id}>
                      {room.code}: {room.name}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          {activeRoute.reachable ? (
            <div className="quick-route-box quick-route-box--safe">
              <div className="route-flow-bar" aria-label="Evacuation route flow">
                <span>{selectedRoom.code}</span>
                <span>&rarr;</span>
                <span>Exit {activeRoute.exit?.code}</span>
                <span>&rarr;</span>
                <span>Safe Path</span>
                <span>&rarr;</span>
                <span>{activeRoute.assemblyPoint?.code}</span>
              </div>

              <div className="quick-route-box__top">
                <div>
                  <span className="badge badge--safe">SAFE ROUTE VERIFIED</span>
                  <h3>
                    Exit {activeRoute.exit?.code} ({activeRoute.exit?.name}) &rarr;{' '}
                    {activeRoute.assemblyPoint?.code}
                  </h3>
                </div>
                <div className="quick-route-box__stats">
                  <strong>
                    {formatDistance(activeRoute.distanceMeters, settings.distanceUnit)}
                  </strong>
                  <span>~{activeRoute.estimatedSeconds} sec (simulated)</span>
                </div>
              </div>

              {activeRoute.avoidanceReason && (
                <p className="avoidance-pill">{activeRoute.avoidanceReason}</p>
              )}

              <ol className="plain-step-list">
                {activeRoute.steps.map((step, idx) => (
                  <li key={idx}>{step}</li>
                ))}
              </ol>

              <p className="sim-estimate-note">
                Simulated estimate calculated at {settings.walkingSpeedMps} m/s walking pace.
              </p>
            </div>
          ) : (
            <div className="quick-route-box quick-route-box--danger" role="alert">
              <span className="badge badge--danger">NO SAFE ROUTE AVAILABLE</span>
              <p>{activeRoute.reason}</p>
            </div>
          )}

          <div className="quick-scenario-strip">
            <span className="control-label">Quick Scenario Test:</span>
            <div className="pill-wrap">
              {EMERGENCY_SCENARIOS.slice(0, 4).map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  className={`mini-pill ${activeScenario.id === sc.id ? 'mini-pill--active' : ''}`}
                  onClick={() => selectScenario(sc.id)}
                >
                  {sc.shortLabel}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Emergency Activity Timeline */}
        <section className="surface-card">
          <div className="surface-card__header">
            <div>
              <h2>Recent Emergency Activity Timeline</h2>
              <p className="muted-text">
                Simulated event log &mdash; not connected to live physical sensors
              </p>
            </div>
            <Link to="/monitoring" className="text-link">
              Live Monitor &rarr;
            </Link>
          </div>

          <ul className="timeline-list">
            {timeline.slice(0, 7).map((evt) => (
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

export default HomePage
