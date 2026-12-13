import {
  ASSEMBLY_POINTS,
  BUILDINGS,
  CLASSROOMS,
  EMERGENCY_SCENARIOS,
  FLOOR_LEVELS,
} from '../../data/campusData.js'
import { formatDistance } from '../../utils/evacuationRouting.js'

/**
 * Map side panel displaying evacuation instructions, scenario simulator controls, and map legend.
 */
function EvacuationSidebar({
  selectedRoomId,
  customOriginPos,
  onSelectClassroom,
  onClearCustomOrigin,
  targetAssemblyId,
  onChangeTargetAssembly,
  activeRoute,
  hazards,
  activeScenarioId,
  onSelectScenario,
  onToggleHazard,
  onRemoveCustomHazard,
  onResetScenario,
  interactionMode,
  onChangeInteractionMode,
  layers,
  onToggleLayer,
  gpsStatus,
  onSimulateGps,
  walkingSpeedMps = 1.35,
  distanceUnit = 'm',
  selectedFloor = 'All Floors',
  onChangeFloor,
}) {
  const selectedRoom = CLASSROOMS.find((r) => r.id === selectedRoomId) || CLASSROOMS[0]

  return (
    <aside className="map-sidebar" aria-label="Evacuation instructions and controls">
      {/* 1. Evacuation Instructions & Navigator */}
      <div className="panel-card">
        <div className="panel-card__header">
          <h2 className="panel-card__title">Evacuation Instructions</h2>
          <span
            className={`panel-badge ${
              activeRoute?.reachable ? 'panel-badge--safe' : 'panel-badge--danger'
            }`}
          >
            {activeRoute?.reachable ? 'Safe Route Ready' : 'No Safe Route'}
          </span>
        </div>

        <div className="control-group">
          <label htmlFor="map-floor-filter" className="control-label">
            Floor Plan Level Filter (Readiness)
          </label>
          <select
            id="map-floor-filter"
            className="control-select"
            value={selectedFloor}
            onChange={(e) => onChangeFloor?.(e.target.value)}
          >
            {FLOOR_LEVELS.map((level) => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </select>
        </div>

        <div className="control-group">
          <label htmlFor="origin-room-select" className="control-label">
            Starting Classroom / Location
          </label>
          <select
            id="origin-room-select"
            className="control-select"
            value={customOriginPos ? '__custom__' : selectedRoomId}
            onChange={(e) => {
              if (e.target.value !== '__custom__') {
                onClearCustomOrigin()
                onSelectClassroom(e.target.value)
              }
            }}
          >
            {customOriginPos && (
              <option value="__custom__">
                Pinned Map Location ([{customOriginPos[0]}, {customOriginPos[1]}])
              </option>
            )}
            {BUILDINGS.map((bldg) => {
              const rooms = CLASSROOMS.filter((r) => r.buildingId === bldg.id)
              return (
                <optgroup key={bldg.id} label={`${bldg.code} – ${bldg.name}`}>
                  {rooms.map((room) => (
                    <option key={room.id} value={room.id}>
                      {room.code}: {room.name}
                    </option>
                  ))}
                </optgroup>
              )
            })}
          </select>

          <div className="control-btn-row">
            <button
              type="button"
              className={`chip-btn ${interactionMode === 'pin-location' ? 'chip-btn--active' : ''}`}
              onClick={() =>
                onChangeInteractionMode(
                  interactionMode === 'pin-location' ? 'inspect' : 'pin-location',
                )
              }
            >
              {interactionMode === 'pin-location' ? 'Cancel Pinning' : 'Pin on Map'}
            </button>
            <button type="button" className="chip-btn" onClick={onSimulateGps}>
              Locate / GPS
            </button>
          </div>

          {gpsStatus && <p className="gps-status-note">{gpsStatus}</p>}
        </div>

        <div className="control-group">
          <label htmlFor="assembly-target-select" className="control-label">
            Target Assembly Point
          </label>
          <select
            id="assembly-target-select"
            className="control-select"
            value={targetAssemblyId}
            onChange={(e) => onChangeTargetAssembly(e.target.value)}
          >
            <option value="auto">Auto — Nearest Safe Assembly Point</option>
            {ASSEMBLY_POINTS.map((ap) => (
              <option key={ap.id} value={ap.id}>
                {ap.code}: {ap.name} (Cap {ap.capacity})
              </option>
            ))}
          </select>
        </div>

        {/* Dedicated Evacuation Summary */}
        {activeRoute?.reachable ? (
          <div className="route-summary route-summary--safe">
            <div className="route-flow-bar" aria-label="Evacuation route flow">
              <span>{customOriginPos ? 'Pin' : selectedRoom.code}</span>
              <span>&rarr;</span>
              <span>{activeRoute.exit ? `Exit ${activeRoute.exit.code}` : 'Path'}</span>
              <span>&rarr;</span>
              <span>Safe Outdoor Path</span>
              <span>&rarr;</span>
              <span>{activeRoute.assemblyPoint?.code}</span>
            </div>

            <div className="route-kv-list">
              <div>
                <span>Starting Classroom:</span>{' '}
                <strong>
                  {customOriginPos
                    ? 'Pinned Campus Location'
                    : `${selectedRoom.code} (${selectedRoom.name})`}
                </strong>
              </div>
              <div>
                <span>Safe Exit:</span>{' '}
                <strong>
                  {activeRoute.exit
                    ? `${activeRoute.exit.code} (${activeRoute.exit.name})`
                    : 'Direct Outdoor Path'}
                </strong>
              </div>
              <div>
                <span>Assembly Point:</span>{' '}
                <strong>
                  {activeRoute.assemblyPoint?.code} ({activeRoute.assemblyPoint?.name})
                </strong>
              </div>
            </div>

            <div className="route-metrics">
              <div className="route-metric">
                <span className="route-metric__label">Distance</span>
                <strong className="route-metric__value">
                  {formatDistance(activeRoute.distanceMeters, distanceUnit)}
                </strong>
              </div>
              <div className="route-metric">
                <span className="route-metric__label">Est. Time</span>
                <strong className="route-metric__value">~{activeRoute.estimatedSeconds} sec</strong>
              </div>
              <div className="route-metric">
                <span className="route-metric__label">Exit Status</span>
                <strong className="route-metric__value text-safe">OPEN</strong>
              </div>
            </div>

            <p className="sim-estimate-note">
              Simulated estimate based on {walkingSpeedMps} m/s walking pace.
            </p>

            {activeRoute.avoidanceReason && (
              <div className="route-avoided-note">{activeRoute.avoidanceReason}</div>
            )}

            <ol className="route-steps">
              {activeRoute.steps.map((step, index) => (
                <li key={index}>{step}</li>
              ))}
            </ol>

            {activeRoute.alternativeRoute && (
              <div className="route-alt-box">
                <strong>Alternative Safe Route:</strong> Exit via{' '}
                {activeRoute.alternativeRoute.exit?.code} (
                {activeRoute.alternativeRoute.exit?.name}) to{' '}
                {activeRoute.alternativeRoute.assemblyPoint?.code} (
                {formatDistance(activeRoute.alternativeRoute.distanceMeters, distanceUnit)}, ~
                {activeRoute.alternativeRoute.estimatedSeconds} sec).
              </div>
            )}
          </div>
        ) : (
          <div className="route-summary route-summary--blocked" role="alert">
            <strong>
              NO SAFE ROUTE AVAILABLE &mdash; FOLLOW APPROVED CAMPUS EMERGENCY PROCEDURES AND WAIT
              FOR AUTHORIZED RESPONDERS.
            </strong>
            <p>{activeRoute?.avoidanceReason || activeRoute?.reason}</p>
          </div>
        )}
      </div>

      {/* 2. Emergency Scenario Quick Simulator */}
      <div className="panel-card">
        <div className="panel-card__header">
          <h2 className="panel-card__title">Emergency Scenarios</h2>
          <span className="panel-badge panel-badge--danger">
            {hazards.filter((h) => h.active).length} Active
          </span>
        </div>

        <div className="control-group">
          <label htmlFor="map-scenario-select" className="control-label">
            Active Simulation Scenario
          </label>
          <select
            id="map-scenario-select"
            className="control-select"
            value={activeScenarioId}
            onChange={(e) => {
              if (e.target.value !== 'custom') {
                onSelectScenario(e.target.value)
              }
            }}
          >
            {activeScenarioId === 'custom' && (
              <option value="custom">Custom Hazard Configuration</option>
            )}
            {EMERGENCY_SCENARIOS.map((sc) => (
              <option key={sc.id} value={sc.id}>
                {sc.label}
              </option>
            ))}
          </select>
        </div>

        {hazards.some((h) => h.active || h.isCustom) && (
          <ul className="hazard-list">
            {hazards
              .filter((h) => h.active || h.isCustom)
              .map((hazard) => (
                <li key={hazard.id} className="hazard-item">
                  <label className="hazard-item__toggle">
                    <input
                      type="checkbox"
                      checked={hazard.active}
                      onChange={() => onToggleHazard(hazard.id)}
                    />
                    <span className="hazard-item__text">
                      <strong>{hazard.title}</strong>
                      <small>{hazard.location}</small>
                    </span>
                  </label>
                  {hazard.isCustom && (
                    <button
                      type="button"
                      className="hazard-item__remove"
                      onClick={() => onRemoveCustomHazard(hazard.id)}
                      aria-label={`Remove ${hazard.title}`}
                    >
                      &times;
                    </button>
                  )}
                </li>
              ))}
          </ul>
        )}

        <div className="control-btn-row">
          <button
            type="button"
            className={`chip-btn chip-btn--danger ${
              interactionMode === 'add-hazard' ? 'chip-btn--active-danger' : ''
            }`}
            onClick={() =>
              onChangeInteractionMode(interactionMode === 'add-hazard' ? 'inspect' : 'add-hazard')
            }
          >
            {interactionMode === 'add-hazard' ? 'Finish Placing' : '+ Mark Danger on Map'}
          </button>
          <button type="button" className="chip-btn" onClick={onResetScenario}>
            Reset Drill
          </button>
        </div>
      </div>

      {/* 3. Map Layers & Legend */}
      <div className="panel-card">
        <div className="panel-card__header">
          <h2 className="panel-card__title">Map Layers &amp; Legend</h2>
        </div>

        <div className="layer-toggles">
          <label className="layer-toggle">
            <input
              type="checkbox"
              checked={layers.classrooms}
              onChange={() => onToggleLayer('classrooms')}
            />
            <span>Classrooms</span>
          </label>
          <label className="layer-toggle">
            <input
              type="checkbox"
              checked={layers.baselineRoutes}
              onChange={() => onToggleLayer('baselineRoutes')}
            />
            <span>Safe Corridors</span>
          </label>
          <label className="layer-toggle">
            <input
              type="checkbox"
              checked={layers.alternativeRoute}
              onChange={() => onToggleLayer('alternativeRoute')}
            />
            <span>Alt Route</span>
          </label>
          <label className="layer-toggle">
            <input
              type="checkbox"
              checked={layers.hazards}
              onChange={() => onToggleLayer('hazards')}
            />
            <span>Danger Zones</span>
          </label>
          <label className="layer-toggle">
            <input
              type="checkbox"
              checked={layers.assemblyPoints}
              onChange={() => onToggleLayer('assemblyPoints')}
            />
            <span>Assembly Zones</span>
          </label>
          <label className="layer-toggle">
            <input
              type="checkbox"
              checked={layers.buildingLabels}
              onChange={() => onToggleLayer('buildingLabels')}
            />
            <span>Block Tags</span>
          </label>
        </div>

        <div className="legend-grid">
          <div className="legend-row">
            <span className="legend-swatch legend-swatch--origin" />
            <span>Your Selected Classroom / Pin</span>
          </div>
          <div className="legend-row">
            <span className="legend-swatch legend-swatch--building" />
            <span>Demo Blocks &amp; Classrooms</span>
          </div>
          <div className="legend-row">
            <span className="legend-swatch legend-swatch--exit-open" />
            <span>OPEN Emergency Exit</span>
          </div>
          <div className="legend-row">
            <span className="legend-swatch legend-swatch--exit-unsafe" />
            <span>UNSAFE Exit (Caution / Near Hazard)</span>
          </div>
          <div className="legend-row">
            <span className="legend-swatch legend-swatch--exit-blocked" />
            <span>BLOCKED Exit (Do Not Use)</span>
          </div>
          <div className="legend-row">
            <span className="legend-swatch legend-swatch--assembly" />
            <span>Safe Assembly Point (AP-A / B / C)</span>
          </div>
          <div className="legend-row">
            <span className="legend-swatch legend-swatch--route" />
            <span>Recommended Safe Route</span>
          </div>
          <div className="legend-row">
            <span className="legend-swatch legend-swatch--alt-route" />
            <span>Alternative Safe Route</span>
          </div>
          <div className="legend-row">
            <span className="legend-swatch legend-swatch--danger" />
            <span>Dangerous Area / Hazard Zone</span>
          </div>
        </div>
      </div>
    </aside>
  )
}

export default EvacuationSidebar
