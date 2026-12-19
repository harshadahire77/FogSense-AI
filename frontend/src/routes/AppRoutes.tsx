
import { Routes, Route } from 'react-router-dom'

import Navbar from '../components/layout/Navbar'
import AppLayout from '../components/layout/AppLayout'

import Home from '../pages/Home'
import Dashboard from '../pages/Dashboard'
import JourneyPlanner from '../pages/JourneyPlanner'
import TrainSearch from '../pages/TrainSearch'
import RiskAnalysis from '../pages/RiskAnalysis'
import Alternatives from '../pages/Alternatives'
import Weather from '../pages/Weather'
import Prediction from '../pages/Prediction'
import MyJourneys from '../pages/MyJourneys'
import Notifications from '../pages/Notifications'
import Assistant from '../pages/Assistant'
import Settings from '../pages/Settings'
import NotFound from '../pages/NotFound'

interface AppRoutesProps {
  isDark: boolean
  onToggleTheme: () => void
}

export default function AppRoutes({
  isDark,
  onToggleTheme,
}: AppRoutesProps) {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <>
            <Navbar
              isDark={isDark}
              onToggleTheme={onToggleTheme}
            />
            <Home />
          </>
        }
      />

      <Route
        element={
          <AppLayout
            isDark={isDark}
            onToggleTheme={onToggleTheme}
          />
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/planner" element={<JourneyPlanner />} />
        <Route path="/trains" element={<TrainSearch />} />
        <Route path="/risk" element={<RiskAnalysis />} />
        <Route path="/alternatives" element={<Alternatives />} />
        <Route path="/weather" element={<Weather />} />
        <Route path="/prediction" element={<Prediction />} />
        <Route path="/journeys" element={<MyJourneys />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/assistant" element={<Assistant />} />
        <Route path="/settings" element={<Settings />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
