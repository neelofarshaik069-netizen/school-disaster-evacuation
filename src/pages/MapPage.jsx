import 'leaflet/dist/leaflet.css'
import { useState } from 'react'
import EvacuationSidebar from '../components/map/EvacuationSidebar.jsx'
import '../components/map/MapPage.css'
import SchoolMapCanvas from '../components/map/SchoolMapCanvas.jsx'
import { useEvacuation } from '../context/useEvacuation.js'
import { CLASSROOMS } from '../data/campusData.js'
import { GNSS_READINESS_CONFIG, mapGnssCoordinateToCampusGrid } from '../utils/gnssAdapter.js'

/**
 * Interactive Smart School Safety Map page (Illustrative Demonstration).
 */
function MapPage() {
  const {
    selectedRoomId,
    customOriginPos,
    targetAssemblyId,
    activeScenarioId,
    activeScenario,
    hazards,
    exitOverrides,
    exitStatuses,
    assemblyStatuses,
    activeRoute,
    settings,
    metrics,
    selectClassroom,
    placeCustomOrigin,
    clearCustomOrigin,
    changeTargetAssembly,
    selectScenario,
    resetScenario,
    toggleHazard,
    addCustomHazard,
    removeCustomHazard,
    setExitManualStatus,
  } = useEvacuation()

  const [interactionMode, setInteractionMode] = useState('inspect')
  const [selectedFloor, setSelectedFloor] = useState('All Floors')
  const [gpsStatus, setGpsStatus] = useState('')
  const [layers, setLayers] = useState({
    classrooms: settings.showClassroomLabels,
    baselineRoutes: settings.showBaselineRoutes,
    alternativeRoute: settings.showAlternativeRouteOnMap,
    hazards: true,
    assemblyPoints: true,
    buildingLabels: true,
    walkways: settings.showWalkways,
  })

  const handlePlaceCustomOrigin = (point) => {
    placeCustomOrigin(point)
    setInteractionMode('inspect')
    setGpsStatus(`Custom pin placed at campus grid [${point[0]}, ${point[1]}].`)
  }

  const handlePlaceCustomHazard = (point) => {
    addCustomHazard(point)
    setInteractionMode('inspect')
  }

  const handleToggleLayer = (layerKey) => {
    setLayers((prev) => ({ ...prev, [layerKey]: !prev[layerKey] }))
  }

  const handleSimulateGps = () => {
    const applySimulatedBeacon = (reasonText) => {
      const sampleRoom = CLASSROOMS.find((r) => r.id === 'room-a104') || CLASSROOMS[0]
      selectClassroom(sampleRoom.id)
      setGpsStatus(
        `${reasonText} Snapped to ${sampleRoom.code} (${sampleRoom.name}). ${GNSS_READINESS_CONFIG.statusLabel}.`,
      )
    }

    if (!('geolocation' in navigator)) {
      applySimulatedBeacon('Simulated campus positioning:')
      return
    }

    setGpsStatus('Checking browser location (GNSS/CORS not connected; simulated fallback)...')
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const result = mapGnssCoordinateToCampusGrid({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        })
        applySimulatedBeacon(`Browser geolocation received (${result.reason})`)
      },
      () => {
        applySimulatedBeacon('Browser geolocation unavailable; using simulated positioning:')
      },
      { timeout: 3000 },
    )
  }

  return (
    <section className="page map-page">
      <div className="map-page__header">
        <div>
          <h1>School Safety Map (Illustrative)</h1>
          <p className="page__subtitle">
            Demonstration blocks A–D (not to scale). Click any block, exit, or classroom to view
            simulated evacuation routes.
          </p>
        </div>

        <div className="map-kpi-strip" aria-label="Campus safety overview">
          <div className="map-kpi">
            <span className="map-kpi__label">Demo Blocks / Rooms</span>
            <span className="map-kpi__value">
              {metrics.totalBuildings} / {metrics.totalClassrooms}
            </span>
          </div>
          <div className="map-kpi">
            <span className="map-kpi__label">Open Exits</span>
            <span className="map-kpi__value map-kpi__value--safe">
              {metrics.openExits} of {metrics.totalExits}
            </span>
          </div>
          <div className="map-kpi">
            <span className="map-kpi__label">Blocked / Unsafe</span>
            <span
              className={`map-kpi__value ${
                metrics.blockedExits + metrics.unsafeExits > 0
                  ? 'map-kpi__value--danger'
                  : 'map-kpi__value--safe'
              }`}
            >
              {metrics.blockedExits} / {metrics.unsafeExits}
            </span>
          </div>
          <div className="map-kpi">
            <span className="map-kpi__label">Active Scenario</span>
            <span className="map-kpi__value">{activeScenario.shortLabel}</span>
          </div>
        </div>
      </div>

      <div className="map-workspace">
        <SchoolMapCanvas
          selectedRoomId={selectedRoomId}
          customOriginPos={customOriginPos}
          onSelectClassroom={(roomId) => {
            setGpsStatus('')
            selectClassroom(roomId)
          }}
          onPlaceCustomOrigin={handlePlaceCustomOrigin}
          hazards={hazards}
          onToggleHazard={toggleHazard}
          onRemoveCustomHazard={removeCustomHazard}
          onPlaceCustomHazard={handlePlaceCustomHazard}
          onSetExitStatus={setExitManualStatus}
          exitOverrides={exitOverrides}
          exitStatuses={exitStatuses}
          assemblyStatuses={assemblyStatuses}
          targetAssemblyId={targetAssemblyId}
          onChangeTargetAssembly={changeTargetAssembly}
          activeRoute={activeRoute}
          layers={layers}
          selectedFloor={selectedFloor}
          distanceUnit={settings.distanceUnit}
          interactionMode={interactionMode}
          onChangeInteractionMode={setInteractionMode}
        />

        <EvacuationSidebar
          selectedRoomId={selectedRoomId}
          customOriginPos={customOriginPos}
          onSelectClassroom={(roomId) => {
            setGpsStatus('')
            selectClassroom(roomId)
          }}
          onClearCustomOrigin={clearCustomOrigin}
          targetAssemblyId={targetAssemblyId}
          onChangeTargetAssembly={changeTargetAssembly}
          activeRoute={activeRoute}
          hazards={hazards}
          activeScenarioId={activeScenarioId}
          onSelectScenario={selectScenario}
          onToggleHazard={toggleHazard}
          onRemoveCustomHazard={removeCustomHazard}
          onResetScenario={resetScenario}
          interactionMode={interactionMode}
          onChangeInteractionMode={setInteractionMode}
          layers={layers}
          onToggleLayer={handleToggleLayer}
          gpsStatus={gpsStatus}
          onSimulateGps={handleSimulateGps}
          walkingSpeedMps={settings.walkingSpeedMps}
          distanceUnit={settings.distanceUnit}
          selectedFloor={selectedFloor}
          onChangeFloor={setSelectedFloor}
        />
      </div>
    </section>
  )
}

export default MapPage
