import L from 'leaflet'

/**
 * Creates a crisp vector divIcon for Emergency Exits (open, unsafe, or blocked).
 */
export function createExitIcon(code, status = 'open') {
  const statusGlyph = status === 'blocked' ? '✕' : status === 'unsafe' ? '!' : '↗'

  return L.divIcon({
    className: 'map-div-icon',
    html: `<div class="map-pin-exit map-pin-exit--${status}" title="Exit ${code} (${status.toUpperCase()})">
      <span class="map-pin-exit__glyph">${statusGlyph}</span>
      <span class="map-pin-exit__code">${code}</span>
    </div>`,
    iconSize: [50, 24],
    iconAnchor: [25, 12],
    popupAnchor: [0, -14],
  })
}

/**
 * Creates a green muster-zone marker for Safe Assembly Points.
 */
export function createAssemblyIcon(code, isHazard, isRouteTarget) {
  const classes = ['map-pin-assembly']
  if (isHazard) classes.push('map-pin-assembly--compromised')
  if (isRouteTarget) classes.push('map-pin-assembly--target')

  return L.divIcon({
    className: 'map-div-icon',
    html: `<div class="${classes.join(' ')}">
      <span class="map-pin-assembly__shield">${isHazard ? '!' : '✓'}</span>
      <span class="map-pin-assembly__code">${code}</span>
    </div>`,
    iconSize: [68, 28],
    iconAnchor: [34, 14],
    popupAnchor: [0, -16],
  })
}

/**
 * Creates a pulsing red or orange hazard marker for Dangerous Areas.
 */
export function createHazardIcon(severity = 'critical') {
  return L.divIcon({
    className: 'map-div-icon',
    html: `<div class="map-pin-hazard map-pin-hazard--${severity}">
      <span class="map-pin-hazard__pulse"></span>
      <span class="map-pin-hazard__badge">!</span>
    </div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -18],
  })
}

/**
 * Creates a glowing location pin for the user's current starting point.
 */
export function createOriginIcon(label = 'YOU') {
  return L.divIcon({
    className: 'map-div-icon',
    html: `<div class="map-pin-origin">
      <span class="map-pin-origin__ring"></span>
      <span class="map-pin-origin__dot">${label}</span>
    </div>`,
    iconSize: [44, 44],
    iconAnchor: [22, 22],
    popupAnchor: [0, -22],
  })
}

/**
 * Creates a clickable building header badge positioned cleanly above classroom polygons.
 */
export function createBuildingLabelIcon(code, shortName) {
  return L.divIcon({
    className: 'map-div-icon',
    html: `<div class="map-building-label">
      <strong>${code}</strong>
      <span>${shortName}</span>
    </div>`,
    iconSize: [148, 24],
    iconAnchor: [74, 12],
    popupAnchor: [0, -14],
  })
}

/**
 * Creates a compact classroom label inside each room polygon.
 */
export function createClassroomLabelIcon(code, shortName, isSelected) {
  return L.divIcon({
    className: 'map-div-icon',
    html: `<div class="map-room-label${isSelected ? ' map-room-label--selected' : ''}">
      <span class="map-room-label__code">${code}</span>
      <span class="map-room-label__name">${shortName}</span>
    </div>`,
    iconSize: [74, 24],
    iconAnchor: [37, 12],
  })
}

/**
 * Creates a directional chevron arrow oriented along a route segment bearing (degrees clockwise from North/Up).
 */
export function createRouteArrowIcon(angleDeg) {
  return L.divIcon({
    className: 'map-div-icon',
    html: `<div class="map-route-arrow" style="transform: rotate(${angleDeg}deg);">
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none">
        <path d="M12 4L19 17L12 14L5 17L12 4Z" fill="#15803d" stroke="#ffffff" stroke-width="1.8" stroke-linejoin="round" />
      </svg>
    </div>`,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  })
}
