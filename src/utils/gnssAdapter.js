/**
 * GNSS & Survey of India CORS Readiness Adapter (Preparation Layer).
 *
 * NOTE: Live GNSS receivers and Survey of India CORS RTCM correction streams
 * are NOT connected in this build. All coordinates and locations shown in the UI
 * remain simulated on the illustrative campus grid until surveyed school campus
 * control points and a compatible GNSS receiver feed are configured.
 */

export const GNSS_READINESS_CONFIG = {
  isLiveGnssConnected: false,
  isCorsConnected: false,
  isGridCalibrated: false,
  targetDatum: 'WGS84 / ITRF2014 (Future Integration)',
  correctionService: 'Survey of India CORS Network (NTRIP / RTCM3 Ready)',
  positioningMode: 'SIMULATED_ILLUSTRATIVE_GRID',
  statusLabel: 'Simulated Positioning Only (GNSS/CORS Standby)',
}

/**
 * Maps corrected WGS84/CORS coordinates into local campus grid coordinates [y, x]
 * once at least two surveyed campus control points ({ lat, lng, gridY, gridX })
 * are supplied. Returns simulated fallback when uncalibrated.
 */
export function mapGnssCoordinateToCampusGrid({
  latitude,
  longitude,
  calibrationPoints = [],
}) {
  if (!Array.isArray(calibrationPoints) || calibrationPoints.length < 2) {
    return {
      mapped: false,
      isSimulated: true,
      gridPoint: null,
      reason:
        'Campus GIS control points are not calibrated yet. Simulated campus positioning remains active.',
      rawInput: { latitude, longitude },
    }
  }

  const [p1, p2] = calibrationPoints
  const dLat = p2.lat - p1.lat
  const dLng = p2.lng - p1.lng
  if (Math.abs(dLat) < 1e-9 || Math.abs(dLng) < 1e-9) {
    return {
      mapped: false,
      isSimulated: true,
      gridPoint: null,
      reason: 'Insufficient separation between GIS calibration control points.',
      rawInput: { latitude, longitude },
    }
  }

  const normLat = (latitude - p1.lat) / dLat
  const normLng = (longitude - p1.lng) / dLng
  const gridY = Math.round(p1.gridY + normLat * (p2.gridY - p1.gridY))
  const gridX = Math.round(p1.gridX + normLng * (p2.gridX - p1.gridX))

  return {
    mapped: true,
    isSimulated: false,
    gridPoint: [gridY, gridX],
    reason: 'Mapped using calibrated control points.',
    rawInput: { latitude, longitude },
  }
}

/**
 * Returns structured readiness status for display in Settings and Map diagnostics.
 */
export function getGnssReadinessSummary(receiverProfile = 'simulated') {
  const profiles = {
    simulated: {
      modeLabel: 'Simulated Campus Positioning',
      corsState: 'Not Connected (Architecture Ready)',
      accuracyNote: 'Illustrative campus grid only — no live GNSS/RTK fix.',
    },
    'soi-cors-ready': {
      modeLabel: 'Survey of India CORS (Prepared Profile)',
      corsState: 'Awaiting NTRIP Caster & Compatible GNSS Receiver',
      accuracyNote:
        'Prepared for future RTCM3 differential corrections; currently operating in simulated mode.',
    },
  }

  return profiles[receiverProfile] || profiles.simulated
}
