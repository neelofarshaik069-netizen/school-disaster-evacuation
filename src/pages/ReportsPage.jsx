import { useState } from 'react'
import { useEvacuation } from '../context/useEvacuation.js'
import { ASSEMBLY_POINTS, EMERGENCY_EXITS } from '../data/campusData.js'
import { formatDistance } from '../utils/evacuationRouting.js'

/**
 * Emergency Reports page generating structured printable and downloadable TXT/CSV/JSON simulation reports.
 */
function ReportsPage() {
  const {
    selectedRoom,
    activeScenario,
    scenarioImpact,
    activeHazards,
    exitStatuses,
    assemblyStatuses,
    assemblyOccupancies,
    recommendedAssembly,
    activeRoute,
    allClassroomRoutes,
    settings,
    timeline,
    lastUpdatedAt,
  } = useEvacuation()

  const [historySearch, setHistorySearch] = useState('')
  const [severityFilter, setSeverityFilter] = useState('all')

  const { affectedBuildings, blockedExits, unsafeExits } = scenarioImpact
  const blockedOrUnsafeExits = [...blockedExits, ...unsafeExits]

  const filteredIncidentHistory = timeline.filter((evt) => {
    const matchesSeverity = severityFilter === 'all' || evt.severity === severityFilter
    const query = historySearch.trim().toLowerCase()
    const matchesQuery =
      !query ||
      evt.type.toLowerCase().includes(query) ||
      evt.message.toLowerCase().includes(query)
    return matchesSeverity && matchesQuery
  })

  const avgEvacuationSeconds = (() => {
    const valid = allClassroomRoutes.filter((r) => r.route.reachable)
    if (valid.length === 0) return 0
    return Math.round(
      valid.reduce((sum, r) => sum + r.route.estimatedSeconds, 0) / valid.length,
    )
  })()

  const maxEvacuationSeconds = allClassroomRoutes
    .filter((r) => r.route.reachable)
    .reduce((max, r) => Math.max(max, r.route.estimatedSeconds), 0)

  const handlePrint = () => {
    window.print()
  }

  const handleDownloadText = () => {
    const lines = [
      'SMART SCHOOL SAFETY — EMERGENCY EVACUATION SIMULATION REPORT',
      '======================================================',
      `Snapshot Time: ${lastUpdatedAt.toLocaleString()}`,
      `Selected Scenario: ${activeScenario.label}`,
      `Status: ${activeScenario.isEmergency ? 'ACTIVE EMERGENCY (SIMULATION)' : 'NORMAL / ALL CLEAR'}`,
      '',
      '1. AFFECTED BUILDINGS & ACTIVE HAZARDS',
      `Affected Buildings: ${
        affectedBuildings.length > 0
          ? affectedBuildings.map((b) => `${b.code} (${b.name})`).join(', ')
          : 'None'
      }`,
      ...(activeHazards.length > 0
        ? activeHazards.map((h) => ` - [${h.severity.toUpperCase()}] ${h.title} @ ${h.location}`)
        : [' - No active hazard zones']),
      '',
      '2. BLOCKED / UNSAFE EXITS',
      ...(blockedOrUnsafeExits.length > 0
        ? blockedOrUnsafeExits.map(
            (e) =>
              ` - ${e.code} (${e.name}): ${exitStatuses[e.id].status.toUpperCase()} — ${
                exitStatuses[e.id].reason
              }`,
          )
        : [` - All ${EMERGENCY_EXITS.length} exits (E1-E8) are OPEN`]),
      '',
      '3. SELECTED CLASSROOM EVACUATION ROUTE',
      `Room: ${selectedRoom.code} (${selectedRoom.name})`,
      activeRoute.reachable
        ? `Recommended Route: Exit ${activeRoute.exit?.code} -> ${activeRoute.assemblyPoint?.code} (${formatDistance(
            activeRoute.distanceMeters,
            settings.distanceUnit,
          )}, ~${activeRoute.estimatedSeconds} sec simulated)`
        : `Route Status: NO SAFE ROUTE AVAILABLE — FOLLOW APPROVED SCHOOL EMERGENCY PROCEDURES AND WAIT FOR AUTHORIZED RESPONDERS.`,
      '',
      '4. ASSEMBLY POINT RECOMMENDATION & CAPACITY',
      `Recommended Assembly Point: ${
        recommendedAssembly ? `${recommendedAssembly.code} (${recommendedAssembly.name})` : 'None safe'
      }`,
      ...ASSEMBLY_POINTS.map((ap) => {
        const occ = assemblyOccupancies[ap.id] ?? ap.simulatedOccupancy
        const status = assemblyStatuses[ap.id]?.status?.toUpperCase() || 'SAFE'
        return ` - ${ap.code} (${ap.name}): ${status} | Simulated Occupancy ${occ}/${ap.capacity}`
      }),
      '',
      '5. ALL CLASSROOMS EVACUATION MATRIX',
      ...allClassroomRoutes.map(({ room, route }) =>
        route.reachable
          ? ` - ${room.code} (${room.name}): Exit ${route.exit?.code} -> ${route.assemblyPoint?.code} (${formatDistance(
              route.distanceMeters,
              settings.distanceUnit,
            )}, ~${route.estimatedSeconds}s)`
          : ` - ${room.code} (${room.name}): NO SAFE ROUTE AVAILABLE`,
      ),
      '',
      '6. INCIDENT & ROUTE RECALCULATION HISTORY',
      ...filteredIncidentHistory
        .slice(0, 15)
        .map((evt) => ` - [${evt.timestamp}] (${evt.severity.toUpperCase()}) ${evt.type}: ${evt.message}`),
      '',
      'DISCLAIMER: Illustrative simulation and planning report only. Real emergencies must follow approved school emergency procedures.',
    ]

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `evacuation-report-${activeScenario.id}.txt`
    link.click()
    URL.revokeObjectURL(url)
  }

  const handleDownloadCsv = () => {
    const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`
    const header = ['Timestamp', 'Event Type', 'Severity', 'Scenario', 'Description']
    const rows = filteredIncidentHistory.map((evt) => [
      evt.timestamp,
      evt.type,
      evt.severity.toUpperCase(),
      activeScenario.label,
      evt.message,
    ])
    const csvContent = [header, ...rows].map((row) => row.map(escapeCsv).join(',')).join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `incident-report-${activeScenario.id}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  const handleDownloadJson = () => {
    const payload = {
      snapshotTime: lastUpdatedAt.toISOString(),
      scenario: activeScenario,
      affectedBuildings: affectedBuildings.map((b) => `${b.code} – ${b.name}`),
      activeHazards,
      blockedOrUnsafeExits: blockedOrUnsafeExits.map((e) => ({
        code: e.code,
        name: e.name,
        ...exitStatuses[e.id],
      })),
      recommendedAssembly: recommendedAssembly
        ? { code: recommendedAssembly.code, name: recommendedAssembly.name }
        : null,
      estimatedCampusEvacuation: {
        averageSeconds: avgEvacuationSeconds,
        maxSeconds: maxEvacuationSeconds,
      },
      classroomRoutes: allClassroomRoutes.map(({ room, route }) => ({
        roomCode: room.code,
        roomName: room.name,
        reachable: route.reachable,
        exitCode: route.exit?.code || null,
        assemblyPointCode: route.assemblyPoint?.code || null,
        distanceMeters: route.distanceMeters,
        formattedDistance: route.reachable
          ? formatDistance(route.distanceMeters, settings.distanceUnit)
          : null,
        estimatedSeconds: route.estimatedSeconds,
      })),
      incidentHistory: filteredIncidentHistory.slice(0, 20),
    }

    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8',
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `evacuation-report-${activeScenario.id}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <section className="page-stack page-enter report-page">
      <div className="page-header-row no-print">
        <div>
          <h1>Emergency Simulation Reports</h1>
          <p className="page__subtitle">
            Review simulated evacuation outcomes, active hazards, route recalculation history, and
            export formatted reports.
          </p>
        </div>
        <div className="page-header-actions">
          <button type="button" className="btn btn--secondary" onClick={handleDownloadCsv}>
            Download CSV
          </button>
          <button type="button" className="btn btn--secondary" onClick={handleDownloadText}>
            Download TXT
          </button>
          <button type="button" className="btn btn--secondary" onClick={handleDownloadJson}>
            Download JSON
          </button>
          <button type="button" className="btn btn--primary" onClick={handlePrint}>
            Print Report
          </button>
        </div>
      </div>

      {/* Printable Report Sheet */}
      <article className="surface-card report-sheet">
        <header className="report-sheet__header">
          <div>
            <span className="report-sheet__kicker">
              SMART SCHOOL SAFETY &bull;{' '}
              {(settings.campusName.trim() || 'Demonstration School Campus').toUpperCase()}
            </span>
            <h2>Disaster Evacuation Simulation Report</h2>
            <p className="muted-text">Report Snapshot: {lastUpdatedAt.toLocaleString()}</p>
          </div>
          <span
            className={`badge badge--${
              activeScenario.severity === 'critical'
                ? 'danger'
                : activeScenario.severity === 'warning'
                  ? 'warning'
                  : 'safe'
            }`}
          >
            {activeScenario.label}
          </span>
        </header>

        <div className="report-meta-grid">
          <div className="summary-tile">
            <span>Selected Scenario</span>
            <strong>{activeScenario.label}</strong>
            <small>{activeScenario.isEmergency ? 'Active Emergency Sim' : 'Normal / All Clear'}</small>
          </div>
          <div className="summary-tile">
            <span>Affected Locations</span>
            <strong>
              {affectedBuildings.length > 0
                ? affectedBuildings.map((b) => b.code).join(', ')
                : 'None'}
            </strong>
            <small>{activeHazards.length} active hazard(s)</small>
          </div>
          <div className="summary-tile">
            <span>Blocked / Unsafe Exits</span>
            <strong>
              {blockedOrUnsafeExits.length > 0
                ? blockedOrUnsafeExits.map((e) => e.code).join(', ')
                : 'None (All 8 Open)'}
            </strong>
            <small>{8 - blockedOrUnsafeExits.length} of 8 exits open</small>
          </div>
          <div className="summary-tile">
            <span>Estimated Evacuation Time</span>
            <strong>
              Avg ~{avgEvacuationSeconds}s (Max ~{maxEvacuationSeconds}s)
            </strong>
            <small>
              Recommended AP: {recommendedAssembly ? recommendedAssembly.code : 'None Safe'}
            </small>
          </div>
        </div>

        {/* Active Hazards Section */}
        <section className="report-section">
          <h3>Active Hazards</h3>
          {activeHazards.length > 0 ? (
            <ul className="report-bullet-list">
              {activeHazards.map((h) => (
                <li key={h.id}>
                  <strong>{h.title}</strong> ({h.severity.toUpperCase()}) &mdash; {h.location}.{' '}
                  {h.description}
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted-text">No active hazard zones under current Normal / All Clear drill.</p>
          )}
        </section>

        {/* Assembly Point Selection */}
        <section className="report-section">
          <h3>Assembly Point Recommendation &amp; Capacity</h3>
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Assembly Point</th>
                  <th>Status</th>
                  <th>Simulated Occupancy</th>
                  <th>Available</th>
                </tr>
              </thead>
              <tbody>
                {ASSEMBLY_POINTS.map((ap) => {
                  const occ = assemblyOccupancies[ap.id] ?? ap.simulatedOccupancy
                  const isSafe = assemblyStatuses[ap.id]?.status === 'safe'
                  return (
                    <tr key={ap.id}>
                      <td>
                        <strong>{ap.code}</strong>
                      </td>
                      <td>{ap.name}</td>
                      <td>
                        <span className={`badge badge--${isSafe ? 'safe' : 'danger'}`}>
                          {isSafe ? 'SAFE' : 'UNSAFE'}
                        </span>
                      </td>
                      <td>
                        {occ} / {ap.capacity}
                      </td>
                      <td>{Math.max(0, ap.capacity - occ)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Classroom Routes */}
        <section className="report-section">
          <h3>Recommended Evacuation Routes by Classroom</h3>
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Classroom</th>
                  <th>Recommended Exit</th>
                  <th>Assembly Point</th>
                  <th>Distance</th>
                  <th>Est. Time (Sim)</th>
                </tr>
              </thead>
              <tbody>
                {allClassroomRoutes.map(({ room, route }) => (
                  <tr key={room.id}>
                    <td>
                      <strong>{room.code}</strong> &ndash; {room.name}
                    </td>
                    <td>
                      {route.reachable && route.exit
                        ? `${route.exit.code} (${route.exit.name})`
                        : 'NO SAFE ROUTE AVAILABLE'}
                    </td>
                    <td>
                      {route.reachable && route.assemblyPoint
                        ? `${route.assemblyPoint.code} (${route.assemblyPoint.name})`
                        : 'Shelter in Place'}
                    </td>
                    <td>
                      {route.reachable
                        ? formatDistance(route.distanceMeters, settings.distanceUnit)
                        : '—'}
                    </td>
                    <td>{route.reachable ? `~${route.estimatedSeconds} sec` : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Incident & Route Recalculation History with Search & Filters */}
        <section className="report-section">
          <div className="surface-card__header">
            <h3>Incident &amp; Route Recalculation History ({filteredIncidentHistory.length})</h3>
            <div className="report-filter-bar no-print">
              <input
                type="search"
                className="control-select report-search-input"
                placeholder="Search events..."
                value={historySearch}
                onChange={(e) => setHistorySearch(e.target.value)}
                aria-label="Search incident history"
              />
              <div className="pill-wrap">
                {['all', 'critical', 'warning', 'safe'].map((sev) => (
                  <button
                    key={sev}
                    type="button"
                    className={`mini-pill ${severityFilter === sev ? 'mini-pill--active' : ''}`}
                    onClick={() => setSeverityFilter(sev)}
                  >
                    {sev.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {filteredIncidentHistory.length > 0 ? (
            <ul className="timeline-list">
              {filteredIncidentHistory.slice(0, 12).map((evt) => (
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
          ) : (
            <p className="muted-text">No matching incident or route events found.</p>
          )}
        </section>

        <footer className="report-sheet__footer">
          Illustrative Simulation &amp; Planning Report &mdash; Not a certified life-safety system.
          Actual emergencies must follow approved school evacuation procedures and responder
          instructions.
        </footer>
      </article>
    </section>
  )
}

export default ReportsPage
