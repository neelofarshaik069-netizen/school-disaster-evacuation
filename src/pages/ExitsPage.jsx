import { Link } from 'react-router-dom'
import { useEvacuation } from '../context/useEvacuation.js'
import { ASSEMBLY_POINTS } from '../data/campusData.js'
import { formatDistance } from '../utils/evacuationRouting.js'

/**
 * Assembly Point Management page displaying AP-A, AP-B, and AP-C with location,
 * availability, safety status, nearby hazards, and assigned classrooms/buildings.
 */
function ExitsPage() {
  const {
    assemblyStatuses,
    assemblyOccupancies,
    recommendedAssembly,
    allClassroomRoutes,
    targetAssemblyId,
    settings,
    changeTargetAssembly,
    adjustAssemblyOccupancy,
  } = useEvacuation()

  return (
    <section className="page-stack page-enter">
      <div className="page-header-row">
        <div>
          <h1>Assembly Point Management</h1>
          <p className="page__subtitle">
            Verify safety status, nearby hazards, available capacity, and assigned classrooms for
            outdoor assembly points AP-A, AP-B, and AP-C.
          </p>
        </div>
        <div className="page-header-actions">
          <button
            type="button"
            className={`btn ${targetAssemblyId === 'auto' ? 'btn--primary' : 'btn--secondary'}`}
            onClick={() => changeTargetAssembly('auto')}
          >
            Auto-Select Safest Zone
          </button>
          <Link to="/map" className="btn btn--secondary">
            View Zones on Map
          </Link>
        </div>
      </div>

      {/* Recommendation Banner */}
      {recommendedAssembly ? (
        <div className="scenario-banner scenario-banner--normal">
          <div className="scenario-banner__content">
            <span className="scenario-banner__tag">RECOMMENDED ASSEMBLY POINT</span>
            <h2>
              {recommendedAssembly.code}: {recommendedAssembly.name}
            </h2>
            <p>
              Verified safe (no nearby hazards) with {recommendedAssembly.available} available
              spaces out of {recommendedAssembly.capacity} simulated capacity.
            </p>
          </div>
        </div>
      ) : (
        <div className="scenario-banner scenario-banner--critical" role="alert">
          <div className="scenario-banner__content">
            <span className="scenario-banner__tag">NO SAFE ASSEMBLY POINT</span>
            <h2>
              NO SAFE ROUTE AVAILABLE &mdash; FOLLOW APPROVED CAMPUS EMERGENCY PROCEDURES AND WAIT
              FOR AUTHORIZED RESPONDERS.
            </h2>
            <p>All designated outdoor assembly zones are affected by active hazards.</p>
          </div>
        </div>
      )}

      {/* Assembly Point Cards AP-A, AP-B, AP-C */}
      <div className="assembly-grid">
        {ASSEMBLY_POINTS.map((ap) => {
          const statusInfo = assemblyStatuses[ap.id] || { status: 'safe', reason: '', hazard: null }
          const isSafe = statusInfo.status === 'safe'
          const occupied = assemblyOccupancies[ap.id] ?? ap.simulatedOccupancy
          const available = Math.max(0, ap.capacity - occupied)
          const pct = Math.min(100, Math.round((occupied / ap.capacity) * 100))
          const isRecommended = recommendedAssembly?.id === ap.id
          const isSelectedTarget = targetAssemblyId === ap.id

          const routedRooms = allClassroomRoutes.filter(
            ({ route }) => route.reachable && route.assemblyPoint?.id === ap.id,
          )
          const assignedBuildings = Array.from(
            new Set(routedRooms.map(({ room }) => room.buildingName.split(' – ')[0])),
          )

          return (
            <article
              key={ap.id}
              className={`surface-card assembly-card${
                !isSafe ? ' assembly-card--hazard' : isRecommended ? ' assembly-card--recommended' : ''
              }`}
            >
              <div className="surface-card__header">
                <div>
                  <div className="assembly-card__code-row">
                    <span className="assembly-code-pill">{ap.code}</span>
                    {isRecommended && isSafe && (
                      <span className="badge badge--safe">RECOMMENDED</span>
                    )}
                  </div>
                  <h3>{ap.name}</h3>
                  <p className="muted-text">{ap.locationDesc}</p>
                </div>
                <span className={`badge badge--${isSafe ? 'safe' : 'danger'}`}>
                  {isSafe ? 'SAFE' : 'UNSAFE'}
                </span>
              </div>

              <dl className="sensor-metrics">
                <div>
                  <dt>Availability</dt>
                  <dd>{isSafe ? `${available} spaces open` : 'Closed (Unsafe)'}</dd>
                </div>
                <div>
                  <dt>Nearby Hazards</dt>
                  <dd className={isSafe ? 'text-safe' : 'text-danger'}>
                    {statusInfo.hazard ? statusInfo.hazard.title : 'None detected'}
                  </dd>
                </div>
                <div>
                  <dt>Assigned Buildings</dt>
                  <dd>
                    {isSafe
                      ? assignedBuildings.length > 0
                        ? assignedBuildings.join(', ')
                        : `Backup (${ap.primaryFor})`
                      : 'Reassigned to safe zones'}
                  </dd>
                </div>
              </dl>

              <div className="capacity-block">
                <div className="capacity-block__row">
                  <span>Simulated Occupancy</span>
                  <strong>
                    {occupied} / {ap.capacity} ({pct}%)
                  </strong>
                </div>
                <div
                  className="capacity-bar"
                  role="progressbar"
                  aria-valuenow={pct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div
                    className={`capacity-bar__fill ${pct > 85 ? 'capacity-bar__fill--warn' : ''}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="capacity-block__sub">
                  <span>
                    Available: <strong>{available} people</strong>
                  </span>
                  <div className="table-btn-group">
                    <button
                      type="button"
                      className="mini-pill"
                      onClick={() => adjustAssemblyOccupancy(ap.id, -15)}
                      aria-label={`Decrease simulated occupancy at ${ap.code}`}
                    >
                      -15
                    </button>
                    <button
                      type="button"
                      className="mini-pill"
                      onClick={() => adjustAssemblyOccupancy(ap.id, 15)}
                      aria-label={`Increase simulated occupancy at ${ap.code}`}
                    >
                      +15
                    </button>
                  </div>
                </div>
              </div>

              <div className="assembly-routes-box">
                <strong>Assigned Classrooms ({routedRooms.length}):</strong>
                {!isSafe ? (
                  <p className="text-danger">
                    {statusInfo.reason} Never route occupants to an unsafe assembly point.
                  </p>
                ) : routedRooms.length > 0 ? (
                  <ul className="assembly-room-chips">
                    {routedRooms.map(({ room, route }) => (
                      <li key={room.id}>
                        {room.code} via {route.exit?.code} (
                        {formatDistance(route.distanceMeters, settings.distanceUnit)})
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="muted-text">
                    Available as backup safe zone ({ap.primaryFor}).
                  </p>
                )}
              </div>

              <div className="assembly-card__footer">
                <button
                  type="button"
                  className={`btn ${isSelectedTarget ? 'btn--primary' : 'btn--secondary'}`}
                  disabled={!isSafe}
                  onClick={() => changeTargetAssembly(isSelectedTarget ? 'auto' : ap.id)}
                >
                  {!isSafe
                    ? 'Unavailable (Unsafe)'
                    : isSelectedTarget
                      ? 'Targeted (Click for Auto)'
                      : `Set Priority to ${ap.code}`}
                </button>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}

export default ExitsPage
