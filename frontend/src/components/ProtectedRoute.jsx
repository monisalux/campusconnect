import React from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../state/AuthContext.jsx'
export function ProtectedRoute(){ const { user, loading } = useAuth(); if(loading) return <div>Loading…</div>; if(!user) return <Navigate to='/' replace />; return <Outlet /> }
export function RoleRoute({ roles=[] }){ const { role, loading } = useAuth(); if(loading) return <div>Loading…</div>; if(!role || !roles.includes(role)) return <Navigate to='/dashboard' replace />; return <Outlet /> }