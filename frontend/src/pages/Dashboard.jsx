import React, { useEffect, useState } from 'react'
import { useAuth } from '../state/AuthContext.jsx'
import { toast } from '../ui'

export default function Dashboard() {
  const { user, idToken, role } = useAuth()
  const [result, setResult] = useState(null)
  const [clubName, setClubName] = useState('')
  const [desc, setDesc] = useState('')
  const [clubs, setClubs] = useState([])
  const [reason, setReason] = useState('')

  const callMe = async () => {
    const res = await fetch('http://localhost:4000/auth/me', {
      headers: { Authorization: `Bearer ${idToken}` },
    })
    setResult(await res.json())
  }

  const submitClub = async () => {
    const res = await fetch('http://localhost:4000/clubs/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify({ clubName, description: desc }),
    })
    const data = await res.json()
    setResult(data)
    if (data.ok) {
      toast('Club proposal submitted')
      setClubName('')
      setDesc('')
    } else {
      toast(data.error || 'Error submitting proposal')
    }
  }

  const loadClubs = async () => {
    const res = await fetch('http://localhost:4000/clubs/approved', {
      headers: { Authorization: `Bearer ${idToken}` },
    })
    const data = await res.json()
    setClubs(data.items || [])
  }

  const joinClub = async (id) => {
    const res = await fetch(`http://localhost:4000/clubs/${id}/join`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${idToken}` },
    })
    const data = await res.json()
    if (data.ok) {
      toast('Joined club')
      loadClubs()
    } else {
      toast(data.error || 'Error joining club')
    }
  }

  const requestDeptAdmin = async () => {
    const res = await fetch('http://localhost:4000/roles/request-dept-admin', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify({ reason }),
    })
    const data = await res.json()
    setResult(data)
    setReason('')
    if (data.ok) toast('Department admin request sent')
    else toast(data.error || 'Error sending request')
  }

  useEffect(() => {
    if (idToken) loadClubs()
  }, [idToken])

  return (
    <div className="grid cols-2">
      <section className="card">
        <h3>Your account</h3>
        <div className="kv">
          <div>
            <span className="small">Email</span>
            <br />
            <b>{user?.email}</b>
          </div>
          <div>
            <span className="small">Role</span>
            <br />
            <b>{role}</b>
          </div>
          <div className="hr" />
          <button className="btn" onClick={callMe}>
            Call /auth/me
          </button>
        </div>

        <h3 style={{ marginTop: 18 }}>Request Department Admin</h3>
        <div className="field">
          <label className="small">Reason</label>
          <input
            className="input"
            placeholder="Brief reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
        </div>
        <button className="btn" onClick={requestDeptAdmin}>
          Submit request
        </button>

        <h3 style={{ marginTop: 18 }}>Submit a club proposal</h3>
        <div className="field">
          <label className="small">Club name</label>
          <input
            className="input"
            value={clubName}
            onChange={(e) => setClubName(e.target.value)}
          />
        </div>
        <div className="field">
          <label className="small">Description</label>
          <textarea
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
          />
        </div>
        <button className="btn primary" onClick={submitClub}>
          Submit
        </button>
      </section>

      <section className="card">
        <h3>Approved clubs</h3>
        {clubs.length === 0 ? (
          <p className="small">No clubs yet.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Club</th>
                <th>Members</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {clubs.map((c) => (
                <tr key={c.id}>
                  <td>{c.name}</td>
                  <td>{Array.isArray(c.members) ? c.members.length : 0}</td>
                  <td>
                    <button className="btn" onClick={() => joinClub(c.id)}>
                      Join
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className="card" style={{ gridColumn: '1 / -1' }}>
        <h3>Last response</h3>
        <pre
          className="mono"
          style={{ whiteSpace: 'pre-wrap' }}
        >
          {result ? JSON.stringify(result, null, 2) : 'No result yet'}
        </pre>
      </section>
    </div>
  )
}
