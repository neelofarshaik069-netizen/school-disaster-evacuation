import { Link } from 'react-router-dom'
import { useEvacuation } from '../context/useEvacuation.js'
import {
  ASSEMBLY_POINTS,
  BUILDINGS,
  CLASSROOMS,
  EMERGENCY_SCENARIOS,
} from '../data/campusData.js'
import { formatDistance } from '../utils/evacuationRouting.js'

/**
 * Evacuation Planner for previewing classroom routes, plain-English step instructions,
 * hazard avoidance explanations, and campus-wide classroom readiness.
 */
function PlannerPage() {
  const {
    selectedRoomId,
    selectedRoom,
    customOriginPos,
    targetAssemblyId,
    activeScenarioId,
    activeScenario,
    activeRoute,
    allClassroomRoutes,
    settings,
    selectClassroom,
    clearCustomOrigin,
    changeTargetAssembly,
    selectScenario,
  } = useEvacuation()

  const originTitle = customOriginPos
    ? `Pinned Campus Location ([${customOriginPos[0]}, ${customOriginPos[1]}])`
    : `${selectedRoom.code} – ${selectedRoom.name}`

  return (
    <section className="page-stack page-enter">
      <div className="page-header-row">
        <div>
          <h1>Evacuation Planner &amp; Instructions</h1>
          <p className="page__subtitle">
            Preview evacuation routes for any classroom and scenario, with plain-English steps and
            hazard avoidance explanations.
          </p>
        </div>
        <Link to="/map" className="btn btn--primary">
          View Route on Map
        </Link>
      </div>

      {/* Planner Selection Controls */}
      <div className="surface-card planner-controls">
        <div className="planner-controls__grid">
          <div className="control-group">
            <label htmlFor="planner-room" className="control-label">
              1. Classroom / Starting Location
            </label>
            <select
              id="planner-room"
              className="control-select"
              value={customOriginPos ? '__custom__' : selectedRoomId}
              onChange={(e) => {
                if (e.target.value !== '__custom__') {
                  clearCustomOrigin()
                  selectClassroom(e.target.value)
                }
              }}
            >
              {customOriginPos && (
                <option value="__custom__">
                  Pinned Map Location ([{customOriginPos[0]}, {customOriginPos[1]}])
                </option>
              )}
              {BUILDINGS.map((bldg) => (
                <optgroup key={bldg.id} label={`${bldg.code} – ${bldg.name}`}>
                  {CLASSROOMS.filter((r) => r.buildingId === bldg.id).map((room) => (
                    <option key={room.id} value={room.id}>
                      {room.code}: {room.name} ({room.floor})
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          <div className="control-group">
            <label htmlFor="planner-scenario" className="control-label">
              2. Emergency Scenario
            </label>
            <select
              id="planner-scenario"
              className="control-select"
              value={activeScenarioId}
              onChange={(e) => {
                if (e.target.value !== 'custom') selectScenario(e.target.value)
              }}
            >
              {activeScenarioId === 'custom' && (
                <option value="custom">Custom Emergency Configuration</option>
              )}
              {EMERGENCY_SCENARIOS.map((sc) => (
                <option key={sc.id} value={sc.id}>
                  {sc.label}
                </option>
              ))}
            </select>
          </div>

          <div className="control-group">
            <label htmlFor="planner-assembly" className="control-label">
              3. Assembly Point Selection
            </label>
            <select
              id="planner-assembly"
              className="control-select"
              value={targetAssemblyId}
              onChange={(e) => changeTargetAssembly(e.target.value)}
            >
              <option value="auto">Automatic — Nearest Safe Assembly Point</option>
              {ASSEMBLY_POINTS.map((ap) => (
                <option key={ap.id} value={ap.id}>
                  {ap.code}: {ap.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Dedicated Evacuation Instructions Panel */}
      <section className="surface-card instructions-panel" aria-label="Evacuation instructions">
        <div className="surface-card__header">
          <div>
            <h2>Evacuation Plan Details</h2>
            <p className="muted-text">
              Active Scenario: <strong>{activeScenario.label}</strong>
            </p>
          </div>
          <span
            className={`badge ${activeRoute.reachable ? 'badge--safe' : 'badge--danger'}`}
          >
            {activeRoute.reachable ? 'VERIFIED SAFE ROUTE' : 'NO SAFE ROUTE AVAILABLE'}
          </span>
        </div>

        {activeRoute.reachable ? (
          <>
            <div className="route-flow-bar" aria-label="Evacuation route sequence">
              <span>{customOriginPos ? 'Pinned Location' : selectedRoom.code}</span>
              <span>&rarr;</span>
              <span>
                {activeRoute.exit ? `Exit ${activeRoute.exit.code}` : 'Safe Exit'}
              </span>
              <span>&rarr;</span>
              <span>Safe Outdoor Path</span>
              <span>&rarr;</span>
              <span>{activeRoute.assemblyPoint?.code}</span>
            </div>

            <div className="instructions-summary-grid">
              <div className="summary-tile">
                <span>Starting Location</span>
                <strong>{originTitle}</strong>
                <small>{customOriginPos ? 'Custom map pin' : selectedRoom.buildingName}</small>
              </div>
              <div className="summary-tile summary-tile--safe">
                <span>Recommended Safe Exit</span>
                <strong>
                  {activeRoute.exit
                    ? `${activeRoute.exit.code} – ${activeRoute.exit.name}`
                    : 'Direct Path'}
                </strong>
                <small>Verified OPEN &amp; clear</small>
              </div>
              <div className="summary-tile summary-tile--safe">
                <span>Assembly Point</span>
                <strong>
                  {activeRoute.assemblyPoint?.code} &ndash; {activeRoute.assemblyPoint?.name}
                </strong>
                <small>{activeRoute.assemblyPoint?.locationDesc}</small>
              </div>
              <div className="summary-tile">
                <span>Simulated Distance &amp; Time</span>
                <strong>
                  {formatDistance(activeRoute.distanceMeters, settings.distanceUnit)} (~
                  {activeRoute.estimatedSeconds} sec)
                </strong>
                <small>Estimated at {settings.walkingSpeedMps} m/s walking speed</small>
              </div>
            </div>

            {activeRoute.avoidanceReason && (
              <div className="avoidance-banner">
                <strong>Route Explanation:</strong> {activeRoute.avoidanceReason}
              </div>
            )}

            <div className="instructions-columns">
              <div>
                <h3>Step-by-Step Evacuation Instructions</h3>
                <ol className="numbered-instructions">
                  {activeRoute.steps.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ol>
              </div>

              <div className="alt-route-card">
                <h3>Alternative Safe Route</h3>
                {activeRoute.alternativeRoute ? (
                  <>
                    <p>
                      If crowding occurs at <strong>{activeRoute.exit?.code}</strong>, use this
                      backup safe path:
                    </p>
                    <ul className="alt-route-details">
                      <li>
                        <strong>Backup Exit:</strong> {activeRoute.alternativeRoute.exit?.code}{' '}
                        ({activeRoute.alternativeRoute.exit?.name})
                      </li>
                      <li>
                        <strong>Assembly Point:</strong>{' '}
                        {activeRoute.alternativeRoute.assemblyPoint?.code} (
                        {activeRoute.alternativeRoute.assemblyPoint?.name})
                      </li>
                      <li>
                        <strong>Simulated Estimate:</strong>{' '}
                        {formatDistance(
                          activeRoute.alternativeRoute.distanceMeters,
                          settings.distanceUnit,
                        )}{' '}
                        (~{activeRoute.alternativeRoute.estimatedSeconds} sec)
                      </li>
                    </ul>
                    <ol className="plain-step-list">
                      {activeRoute.alternativeRoute.steps.map((s, idx) => (
                        <li key={idx}>{s}</li>
                      ))}
                    </ol>
                  </>
                ) : (
                  <p className="muted-text">
                    No secondary exit route is currently clear from this location. Follow the
                    primary route immediately.
                  </p>
                )}
              </div>
            </div>
          </>
        ) : (
          <div className="no-route-alert" role="alert">
            <h3>
              NO SAFE ROUTE AVAILABLE &mdash; FOLLOW APPROVED CAMPUS EMERGENCY PROCEDURES AND WAIT
              FOR AUTHORIZED RESPONDERS.
            </h3>
            <p>{activeRoute.avoidanceReason}</p>
            <ol className="numbered-instructions">
              <li>Stay inside {customOriginPos ? 'a safe room' : selectedRoom.code} and keep calm.</li>
              <li>Close doors and seal gaps if smoke or chemical fumes are reported nearby.</li>
              <li>Do not enter blocked exits or red hazard areas.</li>
              <li>Await trained campus safety staff or emergency responders.</li>
            </ol>
          </div>
        )}
      </section>

      {/* All Classrooms Readiness Preview */}
      <section className="surface-card">
        <div className="surface-card__header">
          <div>
            <h2>Campus-Wide Classroom Readiness ({CLASSROOMS.length} Classrooms)</h2>
            <p className="muted-text">
              Click any classroom row to preview its full step-by-step evacuation instructions.
            </p>
          </div>
        </div>

        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Classroom</th>
                <th>Building</th>
                <th>Safe Exit</th>
                <th>Assembly Point</th>
                <th>Distance / Time (Sim)</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {allClassroomRoutes.map(({ room, route }) => (
                <tr
                  key={room.id}
                  className={!customOriginPos && room.id === selectedRoomId ? 'table-row--selected' : ''}
                >
                  <td>
                    <strong>{room.code}</strong> &ndash; {room.name}
                  </td>
                  <td>{room.buildingName}</td>
                  <td>
                    {route.reachable && route.exit ? (
                      <strong>
                        {route.exit.code} ({route.exit.name})
                      </strong>
                    ) : (
                      <span className="text-danger">None</span>
                    )}
                  </td>
                  <td>
                    {route.reachable && route.assemblyPoint ? (
                      `${route.assemblyPoint.code} (${route.assemblyPoint.name})`
                    ) : (
                      <span className="text-danger">Shelter in Place</span>
                    )}
                  </td>
                  <td>
                    {route.reachable
                      ? `${formatDistance(route.distanceMeters, settings.distanceUnit)} / ~${
                          route.estimatedSeconds
                        }s`
                      : '—'}
                  </td>
                  <td>
                    <span className={`badge badge--${route.reachable ? 'safe' : 'danger'}`}>
                      {route.reachable ? 'SAFE' : 'NO SAFE ROUTE'}
                    </span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="mini-pill"
                      onClick={() => selectClassroom(room.id)}
                    >
                      Preview Plan
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </section>
  )
}

export default PlannerPage
