import React from 'react'
import { useAuth } from '../state/AuthContext.jsx'

export default function Login() {
  const { user, role, loginWithGoogle, logout } = useAuth()

  return (
    <div className="grid cols-2">
      <section className="card">
        <h3>Welcome</h3>
        <p className="small">
          Sign in to submit a club proposal or browse approved clubs.
        </p>

        {!user ? (
          <button className="btn primary" onClick={loginWithGoogle}>
            Sign in with Google
          </button>
        ) : (
          <div className="kv">
            <div>
              <span className="small">Email</span>
              <br />
              <b>{user.email}</b>
            </div>
            <div>
              <span className="small">Role</span>
              <br />
              <b>{role}</b>
            </div>
            <div className="hr" />
            <button className="btn" onClick={logout}>
              Sign out
            </button>
          </div>
        )}
      </section>

      <section className="card">
        <h3>About</h3>
        <p>
          Roles: <b>student</b> (default), <b>club_leader</b>, <b>dept_admin</b>,{' '}
          <b>sys_admin</b>.
        </p>
        <p className="small">
          Admins can approve club proposals and manage roles. Creators of
          approved clubs automatically become club leaders.
        </p>
      </section>
    </div>
  )
}
