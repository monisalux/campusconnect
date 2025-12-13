import React, { useEffect, useState } from 'react'
import { useAuth } from '../state/AuthContext.jsx'
import { toast } from '../ui'

export default function AdminPanel() {
  const { idToken, role } = useAuth()
  const [pending, setPending] = useState([])
  const [requests, setRequests] = useState([])
  const [assignEmail, setAssignEmail] = useState('')
  const [assignRole, setAssignRole] = useState('student')
  const [clubs, setClubs] = useState([])
  const [newClubName, setNewClubName] = useState('')
  const [leaderUid, setLeaderUid] = useState('')

  const loadPending = async () => {
    const res = await fetch('http://localhost:4000/clubs/pending', {
      headers: { Authorization: `Bearer ${idToken}` },
    })
    const data = await res.json()
    setPending(data.items || [])
  }

  const loadRequests = async () => {
    if (role !== 'sys_admin') {
      setRequests([])
      return
    }
    const res = await fetch('http://localhost:4000/roles/requests/pending', {
      headers: { Authorization: `Bearer ${idToken}` },
    })
    const data = await res.json()
    setRequests(data.items || [])
  }

  const loadClubs = async () => {
    const res = await fetch('http://localhost:4000/clubs/approved', {
      headers: { Authorization: `Bearer ${idToken}` },
    })
    const data = await res.json()
    setClubs(data.items || [])
  }

  const approve = async (id) => {
    await fetch(`http://localhost:4000/clubs/approve/${id}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${idToken}` },
    })
    toast('Club approved')
    loadPending()
    loadClubs()
  }

  const reject = async (id) => {
    await fetch(`http://localhost:4000/clubs/reject/${id}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${idToken}` },
    })
    toast('Club rejected')
    loadPending()
  }

  const approveReq = async (id) => {
    await fetch(`http://localhost:4000/roles/requests/${id}/approve`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${idToken}` },
    })
    toast('Role request approved')
    loadRequests()
  }

  const rejectReq = async (id) => {
    await fetch(`http://localhost:4000/roles/requests/${id}/reject`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${idToken}` },
    })
    toast('Role request rejected')
    loadRequests()
  }

  const assign = async () => {
    await fetch('http://localhost:4000/auth/assign-role', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify({ email: assignEmail, role: assignRole }),
    })
    toast('Role updated')
    setAssignEmail('')
  }

  const delClub = async (id) => {
    await fetch(`http://localhost:4000/clubs/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${idToken}` },
    })
    toast('Club deleted')
    loadClubs()
  }

  const createClub = async () => {
    await fetch('http://localhost:4000/clubs/create', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify({ name: newClubName, leaderUid }),
    })
    toast('Club created')
    setNewClubName('')
    setLeaderUid('')
    loadClubs()
  }

  useEffect(() => {
    if (idToken) {
      loadPending()
      loadRequests()
      loadClubs()
    }
  }, [idToken, role])

  if (!['dept_admin', 'sys_admin'].includes(role)) {
    return <div className="card">Forbidden</div>
  }

  return (
    <div className="grid cols-2">
      <section className="card">
        <h3>Pending Club Registrations</h3>
        {pending.length === 0 ? (
          <p className="small">No pending.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Club</th>
                <th>Requester</th>
                <th style={{ width: 160 }}></th>
              </tr>
            </thead>
            <tbody>
              {pending.map((it) => (
                <tr key={it.id}>
                  <td>{it.clubName}</td>
                  <td>{it.requesterEmail}</td>
                  <td>
                    <button
                      className="btn success"
                      onClick={() => approve(it.id)}
                    >
                      Approve
                    </button>{' '}
                    <button
                      className="btn danger"
                      onClick={() => reject(it.id)}
                    >
                      Reject
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className="card">
        <h3>Assign Role</h3>
        <div className="grid">
          <div className="field">
            <label className="small">Email</label>
            <input
              className="input"
              placeholder="user@email"
              value={assignEmail}
              onChange={(e) => setAssignEmail(e.target.value)}
            />
          </div>
          <div className="field">
            <label className="small">Role</label>
            <select
              className="input"
              value={assignRole}
              onChange={(e) => setAssignRole(e.target.value)}
            >
              <option value="student">student</option>
              <option value="club_leader">club_leader</option>
              {role === 'sys_admin' && (
                <option value="dept_admin">dept_admin</option>
              )}
              {role === 'sys_admin' && (
                <option value="sys_admin">sys_admin</option>
              )}
            </select>
          </div>
        </div>
        <button className="btn primary" onClick={assign}>
          Assign
        </button>
      </section>

      {role === 'sys_admin' && (
        <section className="card" style={{ gridColumn: '1 / -1' }}>
          <h3>Dept Admin Role Requests</h3>
          {requests.length === 0 ? (
            <p className="small">No pending requests.</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Email</th>
                  <th>Reason</th>
                  <th style={{ width: 180 }}></th>
                </tr>
              </thead>
              <tbody>
                {requests.map((r) => (
                  <tr key={r.id}>
                    <td>{r.requesterEmail}</td>
                    <td>{r.reason}</td>
                    <td>
                      <button
                        className="btn success"
                        onClick={() => approveReq(r.id)}
                      >
                        Approve
                      </button>{' '}
                      <button
                        className="btn danger"
                        onClick={() => rejectReq(r.id)}
                      >
                        Reject
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      )}

      <section className="card">
        <h3>Approved Clubs</h3>
        {clubs.length === 0 ? (
          <p className="small">No clubs yet.</p>
        ) : (
          <ul>
            {clubs.map((c) => (
              <li key={c.id} style={{ margin: '8px 0' }}>
                <b>{c.name}</b>{' '}
                <span className="small">
                  — members: {Array.isArray(c.members) ? c.members.length : 0}
                </span>{' '}
                <button className="btn danger" onClick={() => delClub(c.id)}>
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card">
        <h3>Create Club (Admin)</h3>
        <div className="field">
          <label className="small">Club name</label>
          <input
            className="input"
            value={newClubName}
            onChange={(e) => setNewClubName(e.target.value)}
          />
        </div>
        <div className="field">
          <label className="small">Leader UID (optional)</label>
          <input
            className="input"
            value={leaderUid}
            onChange={(e) => setLeaderUid(e.target.value)}
          />
        </div>
        <button className="btn" onClick={createClub}>
          Create
        </button>
      </section>
    </div>
  )
}
