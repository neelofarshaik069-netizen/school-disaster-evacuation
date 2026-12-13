import { Link } from 'react-router-dom'
import { useEvacuation } from '../context/useEvacuation.js'
import {
  BUILDINGS,
  EMERGENCY_SCENARIOS,
  HAZARD_CATALOG,
} from '../data/campusData.js'
import {
  getAssemblyStatuses,
  getExitStatuses,
  summarizeScenarioImpact,
} from '../utils/evacuationRouting.js'

/**
 * Emergency Scenario Simulator displaying full impact details for each scenario
 * and synchronizing hazards, exit statuses, and evacuation routes across the system.
 */
function ScenariosPage() {
  const {
    activeScenarioId,
    activeScenario,
    scenarioImpact,
    activeHazards,
    recommendedAssembly,
    settings,
    selectScenario,
    resetScenario,
  } = useEvacuation()

  return (
    <section className="page-stack page-enter">
      <div className="page-header-row">
        <div>
          <h1>Emergency Scenario Simulator</h1>
          <p className="page__subtitle">
            Activate any disaster scenario to simulate hazard zones, update exit statuses, and
            recalculate safe evacuation routes across the entire campus.
          </p>
        </div>
        <div className="page-header-actions">
          <button type="button" className="btn btn--secondary" onClick={resetScenario}>
            Reset Scenario
          </button>
          <Link to="/map" className="btn btn--primary">
            Inspect on Safety Map
          </Link>
        </div>
      </div>

      {/* Active Scenario 4-Part Explanation */}
      <div className={`scenario-banner scenario-banner--${activeScenario.severity}`}>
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
              <strong>What is affected:</strong> {activeScenario.whatIsAffected || 'See details below'}
            </div>
            <div>
              <strong>Recommendation:</strong>{' '}
              {activeScenario.recommendation || 'Follow safe green evacuation routes.'}
            </div>
          </div>
          <p className="sim-note-inline">
            <strong>Safety Disclaimer:</strong> This is an illustrative demonstration and planning
            tool, not a certified life-safety system. Actual emergencies must follow approved school
            evacuation procedures and instructions from authorized emergency responders.
          </p>
        </div>
        <div className="scenario-impact-box">
          <div>
            <span>Active Hazards</span>
            <strong>{activeHazards.length}</strong>
          </div>
          <div>
            <span>Blocked Exits</span>
            <strong>
              {scenarioImpact.blockedExits.length > 0
                ? scenarioImpact.blockedExits.map((e) => e.code).join(', ')
                : 'None'}
            </strong>
          </div>
          <div>
            <span>Unsafe Exits</span>
            <strong>
              {scenarioImpact.unsafeExits.length > 0
                ? scenarioImpact.unsafeExits.map((e) => e.code).join(', ')
                : 'None'}
            </strong>
          </div>
          <div>
            <span>Top Assembly Point</span>
            <strong>{recommendedAssembly ? recommendedAssembly.code : 'None Safe'}</strong>
          </div>
        </div>
      </div>

      {/* 8 Selectable Scenarios Grid */}
      <div className="scenario-grid">
        {EMERGENCY_SCENARIOS.map((scenario) => {
          const isActive = activeScenarioId === scenario.id
          const scenarioHazards = HAZARD_CATALOG.filter((h) =>
            scenario.activeHazardIds.includes(h.id),
          )
          const overrides = {}
          for (const eid of scenario.manualUnsafeExits || []) overrides[eid] = 'unsafe'
          for (const eid of scenario.manualBlockedExits || []) overrides[eid] = 'blocked'

          const scExitStatuses = getExitStatuses(
            scenarioHazards,
            overrides,
            settings.safetyBuffer,
          )
          const scAssemblyStatuses = getAssemblyStatuses(
            scenarioHazards,
            settings.safetyBuffer,
          )
          const scImpact = summarizeScenarioImpact({
            buildings: BUILDINGS,
            activeHazards: scenarioHazards,
            exitStatuses: scExitStatuses,
            assemblyStatuses: scAssemblyStatuses,
          })

          const badgeTone =
            scenario.severity === 'critical'
              ? 'danger'
              : scenario.severity === 'warning'
                ? 'warning'
                : 'safe'

          return (
            <article
              key={scenario.id}
              className={`surface-card scenario-card${isActive ? ' scenario-card--active' : ''}`}
            >
              <div className="surface-card__header">
                <h3>{scenario.label}</h3>
                <span className={`badge badge--${badgeTone}`}>
                  {scenario.severity.toUpperCase()}
                </span>
              </div>

              <p className="scenario-card__desc">{scenario.summary}</p>

              <dl className="scenario-detail-list">
                <div>
                  <dt>Affected Buildings</dt>
                  <dd>
                    {scImpact.affectedBuildings.length > 0
                      ? scImpact.affectedBuildings.map((b) => b.code).join(', ')
                      : 'None'}
                  </dd>
                </div>
                <div>
                  <dt>Activated Hazards</dt>
                  <dd>
                    {scenarioHazards.length > 0
                      ? scenarioHazards.map((h) => h.title).join(', ')
                      : 'None (All Clear)'}
                  </dd>
                </div>
                <div>
                  <dt>Blocked / Unsafe Exits</dt>
                  <dd>
                    {scImpact.blockedExits.length === 0 && scImpact.unsafeExits.length === 0
                      ? 'None (All 8 Open)'
                      : [
                          ...scImpact.blockedExits.map((e) => `${e.code} Blocked`),
                          ...scImpact.unsafeExits.map((e) => `${e.code} Unsafe`),
                        ].join(', ')}
                  </dd>
                </div>
                <div>
                  <dt>Affected Assembly Points</dt>
                  <dd>
                    {scImpact.affectedAssemblyPoints.length > 0
                      ? scImpact.affectedAssemblyPoints.map((a) => `${a.code} (Unsafe)`).join(', ')
                      : 'None (AP-A, AP-B, AP-C Safe)'}
                  </dd>
                </div>
                <div>
                  <dt>Evacuation Changes</dt>
                  <dd>{scenario.recommendation}</dd>
                </div>
              </dl>

              <div className="scenario-card__footer">
                <button
                  type="button"
                  className={`btn ${isActive ? 'btn--secondary' : 'btn--primary'}`}
                  onClick={() => selectScenario(scenario.id)}
                  disabled={isActive}
                >
                  {isActive ? 'Currently Active' : 'Activate Scenario'}
                </button>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}

export default ScenariosPage
