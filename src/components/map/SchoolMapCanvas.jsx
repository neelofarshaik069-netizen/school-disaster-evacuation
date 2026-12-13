import L from 'leaflet'
import { useEffect, useMemo, useState } from 'react'
import {
  Circle,
  MapContainer,
  Marker,
  Polyline,
  Popup,
  Rectangle,
  Tooltip,
  useMap,
  useMapEvents,
} from 'react-leaflet'
import {
  ASSEMBLY_POINTS,
  BASELINE_SAFE_ROUTES,
  BUILDINGS,
  CAMPUS_BOUNDS,
  CAMPUS_GROUNDS,
  CAMPUS_WALKWAYS,
  CLASSROOMS,
  EMERGENCY_EXITS,
} from '../../data/campusData.js'
import { formatDistance } from '../../utils/evacuationRouting.js'
import {
  createAssemblyIcon,
  createBuildingLabelIcon,
  createClassroomLabelIcon,
  createExitIcon,
  createHazardIcon,
  createOriginIcon,
  createRouteArrowIcon,
} from './mapIcons.js'

const BOUNDS_PADDING = [28, 28]

function MapBehaviorController({
  interactionMode,
  onPlaceCustomOrigin,
  onPlaceCustomHazard,
  cameraCommand,
  activeRoutePoints,
  originPosition,
}) {
  const map = useMap()

  useEffect(() => {
    map.fitBounds(CAMPUS_BOUNDS, { padding: BOUNDS_PADDING })
  }, [map])

  useEffect(() => {
    if (!cameraCommand) return
    if (cameraCommand.type === 'fit') {
      map.fitBounds(CAMPUS_BOUNDS, { padding: BOUNDS_PADDING, animate: true })
    } else if (cameraCommand.type === 'zoom-in') {
      map.zoomIn(0.5)
    } else if (cameraCommand.type === 'zoom-out') {
      map.zoomOut(0.5)
    } else if (cameraCommand.type === 'center-route' && activeRoutePoints.length >= 2) {
      const routeBounds = L.latLngBounds(activeRoutePoints)
      map.fitBounds(routeBounds, { padding: [60, 60], maxZoom: 1.25, animate: true })
    } else if (cameraCommand.type === 'center-origin' && originPosition) {
      map.setView(originPosition, 0.75, { animate: true })
    }
  }, [cameraCommand, map, activeRoutePoints, originPosition])

  useMapEvents({
    click(event) {
      const { lat, lng } = event.latlng
      const clampedPoint = [
        Math.round(Math.max(15, Math.min(685, lat))),
        Math.round(Math.max(25, Math.min(975, lng))),
      ]

      if (interactionMode === 'pin-location') {
        onPlaceCustomOrigin(clampedPoint)
      } else if (interactionMode === 'add-hazard') {
        onPlaceCustomHazard(clampedPoint)
      }
    },
  })

  return null
}

/**
 * Computes directional arrow markers along segments of the active evacuation route.
 */
function buildRouteArrows(points) {
  if (!points || points.length < 2) return []
  const arrows = []
  for (let i = 0; i < points.length - 1; i++) {
    const [y1, x1] = points[i]
    const [y2, x2] = points[i + 1]
    const dy = y2 - y1
    const dx = x2 - x1
    const segLen = Math.hypot(dy, dx)
    if (segLen < 28) continue

    const mid = [(y1 + y2) / 2, (x1 + x2) / 2]
    // In CRS.Simple: y increases upward (North = 0 deg), x increases right (East = 90 deg)
    const angleDeg = Math.round((Math.atan2(dx, dy) * 180) / Math.PI)
    arrows.push({ key: `arrow-${i}`, pos: mid, angleDeg })
  }
  return arrows
}

/**
 * Interactive Leaflet CRS.Simple campus map displaying buildings, classrooms,
 * E1-E8 exits (OPEN/BLOCKED/UNSAFE), AP-A/B/C assembly points, hazard zones, and safe routes with arrows.
 */
function SchoolMapCanvas({
  selectedRoomId,
  customOriginPos,
  onSelectClassroom,
  onPlaceCustomOrigin,
  hazards,
  onToggleHazard,
  onRemoveCustomHazard,
  onPlaceCustomHazard,
  onSetExitStatus,
  exitOverrides,
  exitStatuses,
  assemblyStatuses,
  targetAssemblyId = 'auto',
  onChangeTargetAssembly,
  activeRoute,
  layers,
  selectedFloor = 'All Floors',
  distanceUnit = 'm',
  interactionMode,
  onChangeInteractionMode,
}) {
  const [cameraCommand, setCameraCommand] = useState(null)
  const [showCompactLegend, setShowCompactLegend] = useState(
    () => typeof window === 'undefined' || window.innerWidth > 640,
  )

  const selectedRoom = CLASSROOMS.find((room) => room.id === selectedRoomId) || null
  const originPosition = customOriginPos || selectedRoom?.center || null
  const originLabel = customOriginPos ? 'PIN' : selectedRoom?.code || 'YOU'

  const routeArrows = useMemo(
    () => (activeRoute?.reachable ? buildRouteArrows(activeRoute.points) : []),
    [activeRoute],
  )

  const triggerCamera = (type) => {
    setCameraCommand({ type, timestamp: Date.now() })
  }

  return (
    <div
      className={`map-viewport ${
        interactionMode !== 'inspect' ? `map-viewport--${interactionMode}` : ''
      }`}
    >
      <div className="map-illustrative-badge" role="note">
        <strong>ILLUSTRATIVE SCHOOL MAP &ndash; NOT TO SCALE</strong>
        <span>Demonstration data only (no real school GIS coordinates)</span>
      </div>

      {interactionMode !== 'inspect' && (
        <div className="map-mode-banner" role="status">
          <span>
            {interactionMode === 'pin-location'
              ? 'Click anywhere on the campus map to set your starting location.'
              : 'Click anywhere on the campus map to place a red danger zone.'}
          </span>
          <button
            type="button"
            className="map-mode-banner__cancel"
            onClick={() => onChangeInteractionMode('inspect')}
          >
            Done
          </button>
        </div>
      )}

      <MapContainer
        crs={L.CRS.Simple}
        bounds={CAMPUS_BOUNDS}
        maxBounds={[
          [-80, -100],
          [780, 1100],
        ]}
        minZoom={-1}
        maxZoom={2}
        zoomSnap={0.25}
        zoomDelta={0.25}
        zoomControl={false}
        attributionControl={false}
        className="school-leaflet-map"
      >
        <MapBehaviorController
          interactionMode={interactionMode}
          onPlaceCustomOrigin={onPlaceCustomOrigin}
          onPlaceCustomHazard={onPlaceCustomHazard}
          cameraCommand={cameraCommand}
          activeRoutePoints={activeRoute?.points || []}
          originPosition={originPosition}
        />

        {/* Campus Grounds & Outdoor Areas */}
        {CAMPUS_GROUNDS.map((ground) => (
          <Rectangle
            key={ground.id}
            bounds={ground.bounds}
            pathOptions={{
              color: ground.borderColor,
              weight: ground.id === 'campus-perimeter' ? 2 : 1,
              dashArray: ground.id === 'campus-perimeter' ? '6 4' : undefined,
              fillColor: ground.fillColor,
              fillOpacity: ground.id === 'campus-perimeter' ? 0.96 : 0.85,
              interactive: false,
            }}
          />
        ))}

        {/* Paved Walkways */}
        {layers.walkways &&
          CAMPUS_WALKWAYS.map((path, index) => (
            <Polyline
              key={`walkway-${index}`}
              positions={path}
              pathOptions={{
                color: '#cbd5e1',
                weight: 9,
                lineCap: 'round',
                lineJoin: 'round',
                opacity: 0.9,
                interactive: false,
              }}
            />
          ))}

        {/* School Buildings (Click to inspect rooms & building details) */}
        {BUILDINGS.map((bldg) => {
          const bldgRooms = CLASSROOMS.filter((r) => r.buildingId === bldg.id)
          const bldgExits = EMERGENCY_EXITS.filter((e) => e.buildingId === bldg.id)
          return (
            <Rectangle
              key={bldg.id}
              bounds={bldg.bounds}
              pathOptions={{
                color: '#1e293b',
                weight: 2.5,
                fillColor: '#e2e8f0',
                fillOpacity: 0.92,
              }}
            >
              <Tooltip direction="top" sticky>
                <strong>{bldg.code}</strong> &ndash; {bldg.name} (Click for rooms &amp; details)
              </Tooltip>
              <Popup>
                <div className="map-popup map-popup--building">
                  <span className="map-popup__badge map-popup__badge--origin">
                    {bldg.floors} Floor{bldg.floors > 1 ? 's' : ''} &bull; ~{bldg.occupancy} occupants
                  </span>
                  <h4 className="map-popup__title">
                    {bldg.code} &ndash; {bldg.name}
                  </h4>
                  <p className="map-popup__meta">
                    Exits:{' '}
                    {bldgExits
                      .map((e) => `${e.code} (${(exitStatuses[e.id]?.status || 'open').toUpperCase()})`)
                      .join(', ')}
                  </p>
                  <div className="map-popup__room-list">
                    {bldgRooms.map((room) => (
                      <button
                        key={room.id}
                        type="button"
                        className={`map-popup__room-btn${
                          !customOriginPos && selectedRoomId === room.id
                            ? ' map-popup__room-btn--active'
                            : ''
                        }`}
                        onClick={() => onSelectClassroom(room.id)}
                      >
                        <strong>{room.code}</strong>
                        <span>{room.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </Popup>
            </Rectangle>
          )
        })}

        {/* Building Internal Corridors */}
        {BUILDINGS.map((bldg) => (
          <Polyline
            key={`${bldg.id}-corridor`}
            positions={bldg.corridor}
            pathOptions={{
              color: '#ffffff',
              weight: 10,
              lineCap: 'butt',
              opacity: 0.96,
              interactive: false,
            }}
          />
        ))}

        {/* Classrooms */}
        {layers.classrooms &&
          CLASSROOMS.map((room) => {
            const isSelected = !customOriginPos && selectedRoomId === room.id
            const matchesFloor =
              selectedFloor === 'All Floors' || room.floor === selectedFloor
            return (
              <Rectangle
                key={room.id}
                bounds={room.bounds}
                pathOptions={{
                  color: isSelected ? '#2563eb' : matchesFloor ? '#64748b' : '#cbd5e1',
                  weight: isSelected ? 2.5 : 1.25,
                  fillColor: isSelected ? '#dbeafe' : '#ffffff',
                  fillOpacity: isSelected ? 0.98 : matchesFloor ? 0.94 : 0.38,
                }}
                eventHandlers={{
                  click: () => {
                    if (interactionMode === 'inspect') {
                      onSelectClassroom(room.id)
                    }
                  },
                }}
              >
                <Tooltip direction="top" offset={[0, -6]}>
                  <strong>{room.code}</strong> &mdash; {room.name} ({room.floor}, Cap: {room.capacity})
                  <br />
                  <em>Click to highlight evacuation route</em>
                </Tooltip>
              </Rectangle>
            )
          })}

        {/* Classroom Labels */}
        {layers.classrooms &&
          CLASSROOMS.filter(
            (room) =>
              selectedFloor === 'All Floors' ||
              room.floor === selectedFloor ||
              (!customOriginPos && selectedRoomId === room.id),
          ).map((room) => {
            const isSelected = !customOriginPos && selectedRoomId === room.id
            const shortName = room.name.split(' ')[0]
            return (
              <Marker
                key={`${room.id}-label`}
                position={room.center}
                icon={createClassroomLabelIcon(room.code, shortName, isSelected)}
                interactive={false}
              />
            )
          })}

        {/* Building Header Badges (Positioned outside room rectangles so labels never overlap) */}
        {layers.buildingLabels &&
          BUILDINGS.map((bldg) => {
            const bldgRooms = CLASSROOMS.filter((r) => r.buildingId === bldg.id)
            return (
              <Marker
                key={`${bldg.id}-label`}
                position={bldg.labelPos}
                icon={createBuildingLabelIcon(bldg.code, bldg.shortName)}
              >
                <Popup>
                  <div className="map-popup map-popup--building">
                    <span className="map-popup__badge map-popup__badge--origin">
                      {bldg.floors} Floor{bldg.floors > 1 ? 's' : ''} &bull; ~{bldg.occupancy} people
                    </span>
                    <h4 className="map-popup__title">
                      {bldg.code} &ndash; {bldg.name}
                    </h4>
                    <div className="map-popup__room-list">
                      {bldgRooms.map((room) => (
                        <button
                          key={room.id}
                          type="button"
                          className={`map-popup__room-btn${
                            !customOriginPos && selectedRoomId === room.id
                              ? ' map-popup__room-btn--active'
                              : ''
                          }`}
                          onClick={() => onSelectClassroom(room.id)}
                        >
                          <strong>{room.code}</strong>
                          <span>{room.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </Popup>
              </Marker>
            )
          })}

        {/* Baseline Safe Corridors */}
        {layers.baselineRoutes &&
          BASELINE_SAFE_ROUTES.map((route) => (
            <Polyline
              key={route.id}
              positions={route.points}
              pathOptions={{
                color: '#10b981',
                weight: 2.5,
                dashArray: '5 8',
                opacity: 0.35,
                interactive: false,
              }}
            />
          ))}

        {/* Assembly Point Safe Zones */}
        {layers.assemblyPoints &&
          ASSEMBLY_POINTS.map((ap) => {
            const isHazard = assemblyStatuses[ap.id]?.status === 'hazard'
            const isTarget = activeRoute?.reachable && activeRoute?.assemblyPoint?.id === ap.id

            return (
              <Circle
                key={`${ap.id}-zone`}
                center={ap.position}
                radius={ap.radius}
                pathOptions={{
                  color: isHazard ? '#dc2626' : isTarget ? '#15803d' : '#16a34a',
                  weight: isTarget ? 3 : 1.75,
                  dashArray: isTarget ? undefined : '5 5',
                  fillColor: isHazard ? '#fecaca' : '#86efac',
                  fillOpacity: isTarget ? 0.36 : 0.2,
                }}
              />
            )
          })}

        {/* Alternative Safe Route (subtle dashed blue-teal) */}
        {layers.alternativeRoute &&
          activeRoute?.alternativeRoute?.reachable &&
          activeRoute.alternativeRoute.points.length >= 2 && (
            <Polyline
              positions={activeRoute.alternativeRoute.points}
              pathOptions={{
                color: '#0284c7',
                weight: 4,
                dashArray: '6 8',
                opacity: 0.78,
              }}
            >
              <Tooltip sticky>
                <strong>Alternative Safe Route:</strong> Exit{' '}
                {activeRoute.alternativeRoute.exit?.code} &rarr;{' '}
                {activeRoute.alternativeRoute.assemblyPoint?.code} (
                {formatDistance(activeRoute.alternativeRoute.distanceMeters, distanceUnit)}, ~
                {activeRoute.alternativeRoute.estimatedSeconds}s)
              </Tooltip>
            </Polyline>
          )}

        {/* Active Recommended Safe Evacuation Route + Directional Arrows */}
        {activeRoute?.reachable && activeRoute.points.length >= 2 && (
          <>
            <Polyline
              positions={activeRoute.points}
              pathOptions={{
                color: '#bbf7d0',
                weight: 11,
                lineCap: 'round',
                lineJoin: 'round',
                opacity: 0.9,
                interactive: false,
              }}
            />
            <Polyline
              positions={activeRoute.points}
              pathOptions={{
                color: '#16a34a',
                weight: 4.5,
                dashArray: '10 8',
                lineCap: 'round',
                lineJoin: 'round',
                className: 'evacuation-route-animated',
                interactive: false,
              }}
            />
            {routeArrows.map((arrow) => (
              <Marker
                key={arrow.key}
                position={arrow.pos}
                icon={createRouteArrowIcon(arrow.angleDeg)}
                interactive={false}
              />
            ))}
          </>
        )}

        {/* Dangerous Areas (Marked in Red / Warning Orange) */}
        {layers.hazards &&
          hazards
            .filter((h) => h.active)
            .map((hazard) => {
              const isWarning = hazard.severity === 'warning'
              return (
                <Circle
                  key={`${hazard.id}-circle`}
                  center={hazard.position}
                  radius={hazard.radius}
                  pathOptions={{
                    color: isWarning ? '#ea580c' : '#dc2626',
                    weight: 2.5,
                    dashArray: '6 4',
                    fillColor: isWarning ? '#fb923c' : '#ef4444',
                    fillOpacity: 0.3,
                  }}
                />
              )
            })}

        {layers.hazards &&
          hazards
            .filter((h) => h.active)
            .map((hazard) => (
              <Marker
                key={`${hazard.id}-marker`}
                position={hazard.position}
                icon={createHazardIcon(hazard.severity)}
              >
                <Popup>
                  <div className="map-popup">
                    <span
                      className={`map-popup__badge ${
                        hazard.severity === 'warning'
                          ? 'map-popup__badge--warn'
                          : 'map-popup__badge--danger'
                      }`}
                    >
                      {hazard.severity === 'warning' ? 'WARNING ZONE' : 'DANGER ZONE'}
                    </span>
                    <h4 className="map-popup__title">{hazard.title}</h4>
                    <p className="map-popup__meta">{hazard.location}</p>
                    <p className="map-popup__desc">{hazard.description}</p>
                    <div className="map-popup__actions">
                      {hazard.isCustom ? (
                        <button
                          type="button"
                          className="map-popup__btn"
                          onClick={() => onRemoveCustomHazard(hazard.id)}
                        >
                          Remove Custom Hazard
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="map-popup__btn"
                          onClick={() => onToggleHazard(hazard.id)}
                        >
                          Mark Area Clear
                        </button>
                      )}
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}

        {/* Emergency Exit Markers E1-E8 */}
        {EMERGENCY_EXITS.map((exit) => {
          const exitInfo = exitStatuses[exit.id] || {
            status: 'open',
            reason: 'Verified clear and safe.',
          }
          const manualOverride = exitOverrides[exit.id]
          const badgeClass =
            exitInfo.status === 'blocked'
              ? 'map-popup__badge--danger'
              : exitInfo.status === 'unsafe'
                ? 'map-popup__badge--warn'
                : 'map-popup__badge--safe'

          return (
            <Marker
              key={exit.id}
              position={exit.position}
              icon={createExitIcon(exit.code, exitInfo.status)}
            >
              <Popup>
                <div className="map-popup">
                  <span className={`map-popup__badge ${badgeClass}`}>
                    {exitInfo.status.toUpperCase()} EXIT
                  </span>
                  <h4 className="map-popup__title">
                    {exit.code}: {exit.name}
                  </h4>
                  <p className="map-popup__meta">
                    {exit.buildingName} &bull; {exit.widthMeters}m{' '}
                    {exit.accessible ? '(Accessible)' : ''}
                  </p>
                  <p
                    className={`map-popup__desc ${
                      exitInfo.status !== 'open' ? 'map-popup__desc--warn' : ''
                    }`}
                  >
                    {exitInfo.reason}
                  </p>
                  <div className="map-popup__actions">
                    <button
                      type="button"
                      className="map-popup__btn"
                      onClick={() =>
                        onSetExitStatus(
                          exit.id,
                          manualOverride === 'blocked' ? 'auto' : 'blocked',
                        )
                      }
                    >
                      {manualOverride === 'blocked' ? 'Unblock' : 'Block Exit'}
                    </button>
                    <button
                      type="button"
                      className="map-popup__btn"
                      onClick={() =>
                        onSetExitStatus(
                          exit.id,
                          manualOverride === 'unsafe' ? 'auto' : 'unsafe',
                        )
                      }
                    >
                      {manualOverride === 'unsafe' ? 'Clear Unsafe' : 'Mark Unsafe'}
                    </button>
                  </div>
                </div>
              </Popup>
            </Marker>
          )
        })}

        {/* Assembly Point Markers AP-A, AP-B, AP-C */}
        {layers.assemblyPoints &&
          ASSEMBLY_POINTS.map((ap) => {
            const apState = assemblyStatuses[ap.id]
            const isHazard = apState?.status === 'hazard'
            const isTarget = activeRoute?.reachable && activeRoute?.assemblyPoint?.id === ap.id
            const isManualTarget = targetAssemblyId === ap.id
            return (
              <Marker
                key={ap.id}
                position={ap.position}
                icon={createAssemblyIcon(ap.code, isHazard, isTarget)}
              >
                <Popup>
                  <div className="map-popup">
                    <span
                      className={`map-popup__badge ${
                        isHazard ? 'map-popup__badge--danger' : 'map-popup__badge--safe'
                      }`}
                    >
                      {isHazard ? 'UNSAFE — HAZARD NEARBY' : 'SAFE ASSEMBLY POINT'}
                    </span>
                    <h4 className="map-popup__title">
                      {ap.code}: {ap.name}
                    </h4>
                    <p className="map-popup__meta">
                      Simulated Capacity: {ap.capacity} &bull; Primary: {ap.primaryFor}
                    </p>
                    <p className="map-popup__desc">{apState?.reason || ap.locationDesc}</p>
                    {!isHazard && onChangeTargetAssembly && (
                      <div className="map-popup__actions">
                        <button
                          type="button"
                          className="map-popup__btn"
                          onClick={() =>
                            onChangeTargetAssembly(isManualTarget ? 'auto' : ap.id)
                          }
                        >
                          {isManualTarget ? 'Reset to Nearest (Auto)' : `Route to ${ap.code}`}
                        </button>
                      </div>
                    )}
                  </div>
                </Popup>
              </Marker>
            )
          })}

        {/* Current User / Origin Marker */}
        {originPosition && (
          <Marker position={originPosition} icon={createOriginIcon(originLabel)}>
            <Popup>
              <div className="map-popup">
                <span className="map-popup__badge map-popup__badge--origin">YOUR LOCATION</span>
                <h4 className="map-popup__title">
                  {customOriginPos
                    ? 'Pinned Campus Location'
                    : `${selectedRoom?.code}: ${selectedRoom?.name}`}
                </h4>
                <p className="map-popup__meta">
                  {activeRoute?.reachable
                    ? `Evacuate via ${activeRoute.exit?.code || 'safe path'} → ${
                        activeRoute.assemblyPoint?.code
                      } (${activeRoute.distanceMeters}m)`
                    : 'NO SAFE ROUTE AVAILABLE — Shelter in place.'}
                </p>
              </div>
            </Popup>
          </Marker>
        )}
      </MapContainer>

      {/* Floating Map Navigation Controls */}
      <div className="map-nav-controls" role="toolbar" aria-label="Map navigation controls">
        <button
          type="button"
          className="map-nav-btn"
          onClick={() => triggerCamera('zoom-in')}
          title="Zoom in"
          aria-label="Zoom in"
        >
          +
        </button>
        <button
          type="button"
          className="map-nav-btn"
          onClick={() => triggerCamera('zoom-out')}
          title="Zoom out"
          aria-label="Zoom out"
        >
          &minus;
        </button>
        <button
          type="button"
          className="map-nav-btn map-nav-btn--wide"
          onClick={() => triggerCamera('fit')}
          title="Fit illustrative campus layout"
          aria-label="Fit entire campus"
        >
          Fit All
        </button>
        <button
          type="button"
          className="map-nav-btn map-nav-btn--wide"
          onClick={() => triggerCamera('center-route')}
          disabled={!activeRoute?.reachable}
          title="Focus on active evacuation route"
          aria-label="Focus active route"
        >
          Route
        </button>
        <button
          type="button"
          className="map-nav-btn map-nav-btn--wide"
          onClick={() => triggerCamera('center-origin')}
          disabled={!originPosition}
          title="Center on your starting location"
          aria-label="Center on your location"
        >
          Locate
        </button>
      </div>

      {/* Floating On-Map Quick Legend */}
      <div className="map-floating-legend">
        <button
          type="button"
          className="map-floating-legend__toggle"
          onClick={() => setShowCompactLegend((prev) => !prev)}
          aria-expanded={showCompactLegend}
        >
          <span>Map Legend</span>
          <span>{showCompactLegend ? '▾' : '▸'}</span>
        </button>
        {showCompactLegend && (
          <ul className="map-floating-legend__list">
            <li>
              <span className="legend-swatch legend-swatch--building" />
              Demo Blocks &amp; Rooms
            </li>
            <li>
              <span className="legend-swatch legend-swatch--exit-open" />
              Open Exit (Safe)
            </li>
            <li>
              <span className="legend-swatch legend-swatch--exit-unsafe" />
              Unsafe Exit (Warning)
            </li>
            <li>
              <span className="legend-swatch legend-swatch--exit-blocked" />
              Blocked Exit (Danger)
            </li>
            <li>
              <span className="legend-swatch legend-swatch--assembly" />
              Safe Assembly Point
            </li>
            <li>
              <span className="legend-swatch legend-swatch--route" />
              Recommended Route
            </li>
            <li>
              <span className="legend-swatch legend-swatch--alt-route" />
              Alternative Safe Route
            </li>
            <li>
              <span className="legend-swatch legend-swatch--danger" />
              Dangerous Area
            </li>
          </ul>
        )}
      </div>
    </div>
  )
}

export default SchoolMapCanvas
