import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useEvacuation } from '../context/useEvacuation.js'
import Navbar from './Navbar.jsx'

/**
 * Shared SaaS emergency dashboard shell with navy sidebar, top status bar, and main workspace.
 */
function Layout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { activeScenario, resetScenario } = useEvacuation()

  return (
    <div className="dashboard-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Navbar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />

      <div className="dashboard-content">
        <header className="topbar">
          <div className="topbar__left">
            <button
              type="button"
              className="topbar__menu-btn"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
            >
              &#9776;
            </button>

            <div className="topbar__status-group">
              {activeScenario.isEmergency ? (
                <span className="status-pill status-pill--emergency" role="status">
                  <span className="status-pill__dot" />
                  ACTIVE EMERGENCY (SIMULATION)
                </span>
              ) : (
                <span className="status-pill status-pill--drill" role="status">
                  <span className="status-pill__dot" />
                  NORMAL / ALL CLEAR
                </span>
              )}

              <span className="topbar__scenario-name">
                Scenario: <strong>{activeScenario.label}</strong>
              </span>
            </div>
          </div>

          <div className="topbar__right">
            <span className="sim-disclaimer">
              Simulation &amp; Planning Tool &mdash; Follow approved school emergency procedures
            </span>
            <div className="topbar__actions">
              {activeScenario.isEmergency && (
                <button
                  type="button"
                  className="btn-outline-sm"
                  onClick={resetScenario}
                >
                  Reset Scenario
                </button>
              )}
              <Link to="/map" className="btn-primary-sm">
                Open Map
              </Link>
            </div>
          </div>
        </header>

        <main id="main-content" className="app-main">
          {children}
        </main>

        <footer className="app-footer">
          <p>
            Smart School Disaster Evacuation &amp; Safety Management System &bull; Illustrative
            Demonstration &amp; Multi-School Ready
          </p>
        </footer>
      </div>
    </div>
  )
}

export default Layout
