import { Routes, Route, NavLink } from 'react-router-dom'
import Login from './pages/Login.jsx'
import Dashboard from './pages/Dashboard.jsx'
import AdminPanel from './pages/AdminPanel.jsx'
import { ProtectedRoute, RoleRoute } from './components/ProtectedRoute.jsx'

export default function App() {
  return (
    <div className="app-shell">
      <header className="header">
        <div className="brand">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
            <path
              d="M4 7.5c0-1.1.9-2 2-2h9c1.1 0 2 .9 2 2V9h-2V7.5a.5.5 0 0 0-.5-.5h-8a.5.5 0 0 0-.5.5V16a.5.5 0 0 0 .5.5H13v2H6a2 2 0 0 1-2-2V7.5Z"
              fill="#8fb4ff"
            />
            <path
              d="M10 14h8a2 2 0 0 1 2 2v2.5a1.5 1.5 0 0 1-1.5 1.5H10v-6Z"
              fill="#4f8cff"
            />
          </svg>
          <h1>CampusConnect</h1>
          <span className="badge">Identity &amp; Access</span>
        </div>

        <nav className="nav">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/dashboard">Dashboard</NavLink>
          <NavLink to="/admin">Admin</NavLink>
        </nav>
      </header>

      <Routes>
        <Route path="/" element={<Login />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route element={<RoleRoute roles={['dept_admin', 'sys_admin']} />}>
            <Route path="/admin" element={<AdminPanel />} />
          </Route>
        </Route>
      </Routes>
    </div>
  )
}
