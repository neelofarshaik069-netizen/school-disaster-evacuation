import { useEvacuation } from '../context/useEvacuation.js'
import { formatDistance } from '../utils/evacuationRouting.js'
import { GNSS_READINESS_CONFIG, getGnssReadinessSummary } from '../utils/gnssAdapter.js'

/**
 * System Settings page covering General Preferences, Notifications,
 * Display Settings, Simulation Configuration, and GNSS/CORS readiness.
 */
function SettingsPage() {
  const {
    settings,
    selectedRoom,
    activeRoute,
    updateSetting,
    resetSettings,
    resetScenario,
    clearTimeline,
  } = useEvacuation()

  const gnssSummary = getGnssReadinessSummary(settings.gnssProfile)

  const distanceDisplay = formatDistance(activeRoute.distanceMeters, settings.distanceUnit)

  return (
    <section className="page-stack page-enter">
      <div className="page-header-row">
        <div>
          <h1>Settings</h1>
          <p className="page__subtitle">
            Configure general preferences, notifications, map display options, and simulation
            parameters. All preferences persist automatically in browser storage.
          </p>
        </div>
        <button type="button" className="btn btn--secondary" onClick={resetSettings}>
          Restore Default Settings
        </button>
      </div>

      {/* Live Calculation Preview */}
      <div className="simulation-notice-card">
        <div>
          <strong>Live Simulation Preview ({selectedRoom.code})</strong>
          <p>
            {activeRoute.reachable
              ? `Current route via Exit ${activeRoute.exit?.code} to ${activeRoute.assemblyPoint?.code}: ${distanceDisplay} (~${activeRoute.estimatedSeconds} sec at ${settings.walkingSpeedMps} m/s, safety buffer ${(settings.safetyBuffer * 0.25).toFixed(1)} m).`
              : 'Current room has NO SAFE ROUTE AVAILABLE under active hazard and safety buffer settings.'}
          </p>
        </div>
        <span className="badge badge--safe">Saved Locally</span>
      </div>

      <div className="dashboard-two-col">
        {/* 1. General Preferences & Simulation Configuration */}
        <section className="surface-card">
          <div className="surface-card__header">
            <h2>General &amp; Simulation Configuration</h2>
          </div>

          <div className="control-group">
            <label htmlFor="setting-campus-name" className="control-label">
              School / Institution Name
            </label>
            <input
              id="setting-campus-name"
              type="text"
              className="control-select"
              value={settings.campusName}
              onChange={(e) => updateSetting('campusName', e.target.value)}
            />
          </div>

          <div className="control-group">
            <label htmlFor="setting-gnss-profile" className="control-label">
              Positioning &amp; GNSS/CORS Readiness Profile
            </label>
            <select
              id="setting-gnss-profile"
              className="control-select"
              value={settings.gnssProfile || 'soi-cors-ready'}
              onChange={(e) => updateSetting('gnssProfile', e.target.value)}
            >
              <option value="simulated">Simulated Campus Positioning Only</option>
              <option value="soi-cors-ready">
                Survey of India CORS Prepared (Standby — Simulated Active)
              </option>
            </select>
            <p className="muted-text">
              {gnssSummary.modeLabel} &bull; {gnssSummary.corsState}.{' '}
              {GNSS_READINESS_CONFIG.targetDatum}.
            </p>
          </div>

          <div className="control-group">
            <label htmlFor="setting-unit" className="control-label">
              Distance Display Unit
            </label>
            <select
              id="setting-unit"
              className="control-select"
              value={settings.distanceUnit}
              onChange={(e) => updateSetting('distanceUnit', e.target.value)}
            >
              <option value="m">Meters (m)</option>
              <option value="ft">Feet (ft)</option>
            </select>
          </div>

          <div className="control-group">
            <label htmlFor="setting-speed" className="control-label">
              Assumed Evacuation Walking Speed
            </label>
            <select
              id="setting-speed"
              className="control-select"
              value={settings.walkingSpeedMps}
              onChange={(e) => updateSetting('walkingSpeedMps', Number(e.target.value))}
            >
              <option value={1.05}>1.05 m/s — Assisted / Crowded Hallways</option>
              <option value={1.35}>1.35 m/s — Standard Campus Evacuation</option>
              <option value={1.65}>1.65 m/s — Brisk Drill Pace</option>
            </select>
          </div>

          <div className="control-group">
            <label htmlFor="setting-buffer" className="control-label">
              Hazard Clearance Safety Buffer
            </label>
            <select
              id="setting-buffer"
              className="control-select"
              value={settings.safetyBuffer}
              onChange={(e) => updateSetting('safetyBuffer', Number(e.target.value))}
            >
              <option value={4}>Standard Margin (1.0m extra clearance)</option>
              <option value={6}>Recommended Margin (1.5m extra clearance)</option>
              <option value={14}>Strict Margin (3.5m wide avoidance)</option>
            </select>
          </div>

          <label className="setting-switch">
            <input
              type="checkbox"
              checked={settings.capacityAwareRouting}
              onChange={(e) => updateSetting('capacityAwareRouting', e.target.checked)}
            />
            <span>
              <strong>Capacity-Aware Assembly Routing</strong>
              <small>Prefer safe assembly points with ample remaining capacity.</small>
            </span>
          </label>
        </section>

        {/* 2. Notifications & Display Settings */}
        <section className="surface-card">
          <div className="surface-card__header">
            <h2>Notifications &amp; Display Settings</h2>
          </div>

          <div className="settings-checkbox-stack">
            <label className="setting-switch">
              <input
                type="checkbox"
                checked={settings.notifyRouteChanges}
                onChange={(e) => updateSetting('notifyRouteChanges', e.target.checked)}
              />
              <span>
                <strong>Log Classroom Route Recalculations</strong>
                <small>Record classroom route selections in the activity timeline.</small>
              </span>
            </label>

            <label className="setting-switch">
              <input
                type="checkbox"
                checked={settings.notifyCriticalBanners}
                onChange={(e) => updateSetting('notifyCriticalBanners', e.target.checked)}
              />
              <span>
                <strong>Show Critical Situation Banners</strong>
                <small>Highlight active emergency banners prominently on overview pages.</small>
              </span>
            </label>

            <label className="setting-switch">
              <input
                type="checkbox"
                checked={settings.showClassroomLabels}
                onChange={(e) => updateSetting('showClassroomLabels', e.target.checked)}
              />
              <span>
                <strong>Show Classrooms &amp; Room Numbers on Map</strong>
                <small>Display interactive room polygons and codes on the Safety Map.</small>
              </span>
            </label>

            <label className="setting-switch">
              <input
                type="checkbox"
                checked={settings.showBaselineRoutes}
                onChange={(e) => updateSetting('showBaselineRoutes', e.target.checked)}
              />
              <span>
                <strong>Show Baseline Evacuation Corridors</strong>
                <small>Render faint primary campus corridors underneath active routes.</small>
              </span>
            </label>

            <label className="setting-switch">
              <input
                type="checkbox"
                checked={settings.showAlternativeRouteOnMap}
                onChange={(e) => updateSetting('showAlternativeRouteOnMap', e.target.checked)}
              />
              <span>
                <strong>Show Alternative Safe Route on Map</strong>
                <small>Highlight backup exit route in dashed blue when available.</small>
              </span>
            </label>
          </div>

          <div className="settings-actions">
            <button type="button" className="btn btn--secondary" onClick={resetScenario}>
              Reset Scenario to Normal / All Clear
            </button>
            <button type="button" className="btn btn--secondary" onClick={clearTimeline}>
              Clear Activity Timeline
            </button>
          </div>
        </section>
      </div>
    </section>
  )
}

export default SettingsPage
