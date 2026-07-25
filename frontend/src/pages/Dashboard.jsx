import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/bookings/dashboard_stats/')
      .then((res) => {
        setStats(res.data)
        setLoading(false)
      })
      .catch(() => {
        setError('Failed to load dashboard stats')
        setLoading(false)
      })
  }, [])

  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })

  return (
    <div>
      <div className="top-header">
        <div className="page-title-group">
          <h2>Overview Dashboard</h2>
          <p>Real-time analytics and room occupancy status</p>
        </div>
        <div className="header-actions">
          <div className="date-pill">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ width: 16, height: 16 }}>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            {currentDate}
          </div>
        </div>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {loading ? (
        <div className="empty-state">
          <p>Loading dashboard metrics...</p>
        </div>
      ) : stats && (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon-wrapper blue">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ width: 28, height: 28 }}>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5m0 0h4m-4 0v-4a1 1 0 011-1h2a1 1 0 011 1v4m-6 0h6" />
                </svg>
              </div>
              <div className="stat-content">
                <div className="value">{stats.total_rooms}</div>
                <div className="label">Total Rooms</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon-wrapper green">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ width: 28, height: 28 }}>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="stat-content">
                <div className="value">{stats.available_rooms}</div>
                <div className="label">Available Rooms</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon-wrapper red">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ width: 28, height: 28 }}>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <div className="stat-content">
                <div className="value">{stats.occupied_rooms}</div>
                <div className="label">Occupied Rooms</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon-wrapper amber">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ width: 28, height: 28 }}>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="stat-content">
                <div className="value">{stats.active_stays}</div>
                <div className="label">Active Stays</div>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24, marginTop: 12 }}>
            <div className="card-panel" style={{ padding: 24 }}>
              <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 18, marginBottom: 16, color: 'var(--text-main)' }}>
                Quick Action Center
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
                <Link to="/bookings" className="btn btn-gold" style={{ textDecoration: 'none', padding: '16px 12px', flexDirection: 'column' }}>
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ width: 24, height: 24 }}>
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                  </svg>
                  New Reservation
                </Link>

                <Link to="/rooms" className="btn btn-secondary" style={{ textDecoration: 'none', padding: '16px 12px', flexDirection: 'column' }}>
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ width: 24, height: 24 }}>
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                  Manage Rooms
                </Link>

                <Link to="/guests" className="btn btn-secondary" style={{ textDecoration: 'none', padding: '16px 12px', flexDirection: 'column' }}>
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ width: 24, height: 24 }}>
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                  </svg>
                  Add Guest
                </Link>
              </div>
            </div>

            <div className="card-panel" style={{ padding: 24, background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)', color: '#fff' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <span style={{ fontSize: 20 }}>👑</span>
                <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: 16 }}>Aura Luxe Concierge</h4>
              </div>
              <p style={{ fontSize: 13, color: '#94a3b8', lineHeight: 1.5, marginBottom: 16 }}>
                Welcome to the high-efficiency hotel administration portal. Manage check-ins, guest stays, and room statuses seamlessly.
              </p>
              <div style={{ padding: 12, background: 'rgba(255, 255, 255, 0.05)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(255, 255, 255, 0.1)', fontSize: 12, color: '#cbd5e1' }}>
                💡 <strong>Pro Tip:</strong> Click the view toggle on the Rooms page to switch between Grid Cards and Data Table views.
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
