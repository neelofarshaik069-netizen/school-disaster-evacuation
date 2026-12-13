import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import Layout from './components/Layout.jsx'
import { EvacuationProvider } from './context/EvacuationContext.jsx'
import AlertsPage from './pages/AlertsPage.jsx'
import ExitsPage from './pages/ExitsPage.jsx'
import HomePage from './pages/HomePage.jsx'
import MapPage from './pages/MapPage.jsx'
import MonitoringPage from './pages/MonitoringPage.jsx'
import PlannerPage from './pages/PlannerPage.jsx'
import ReportsPage from './pages/ReportsPage.jsx'
import ScenariosPage from './pages/ScenariosPage.jsx'
import SettingsPage from './pages/SettingsPage.jsx'
import './App.css'

function App() {
  return (
    <ErrorBoundary>
      <EvacuationProvider>
        <BrowserRouter>
          <Layout>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/map" element={<MapPage />} />
              <Route path="/monitoring" element={<MonitoringPage />} />
              <Route path="/planner" element={<PlannerPage />} />
              <Route path="/scenarios" element={<ScenariosPage />} />
              <Route path="/assembly-points" element={<ExitsPage />} />
              <Route path="/reports" element={<ReportsPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              {/* Legacy route aliases preserved */}
              <Route path="/exits" element={<ExitsPage />} />
              <Route path="/alerts" element={<AlertsPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Layout>
        </BrowserRouter>
      </EvacuationProvider>
    </ErrorBoundary>
  )
}

export default App
