import { useEffect, useState } from 'react'
import api from '../api/axios'

export default function Guests() {
  const [guests, setGuests] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ full_name: '', email: '', phone: '', id_proof_type: 'Aadhaar', id_proof_number: '', address: '' })
  const [error, setError] = useState(null)

  const loadGuests = () => {
    api.get('/guests/').then((res) => setGuests(res.data)).catch(() => setError('Failed to load guests'))
  }

  useEffect(() => { loadGuests() }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await api.post('/guests/', form)
      setShowModal(false)
      setForm({ full_name: '', email: '', phone: '', id_proof_type: 'Aadhaar', id_proof_number: '', address: '' })
      loadGuests()
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add guest')
    }
  }

  const deleteGuest = async (id) => {
    if (!confirm('Are you sure you want to remove this guest profile?')) return
    try {
      await api.delete(`/guests/${id}/`)
      loadGuests()
    } catch {
      setError('Failed to delete guest')
    }
  }

  const filteredGuests = guests.filter((g) => {
    const q = searchQuery.toLowerCase()
    return (
      g.full_name?.toLowerCase().includes(q) ||
      g.email?.toLowerCase().includes(q) ||
      g.phone?.toLowerCase().includes(q) ||
      g.id_proof_number?.toLowerCase().includes(q)
    )
  })

  return (
    <div>
      <div className="top-header">
        <div className="page-title-group">
          <h2>Guest Directory</h2>
          <p>Registered guest records, contact information, and identity proofs</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-gold" onClick={() => { setError(null); setShowModal(true); }}>
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ width: 18, height: 18 }}>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
            </svg>
            Add New Guest
          </button>
        </div>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <div className="controls-bar">
        <div className="search-box">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search by name, email, phone, or ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="card-panel">
        {filteredGuests.length === 0 ? (
          <div className="empty-state">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <h4>No Guests Found</h4>
            <p>No matching guest records. Click "+ Add New Guest" to register a guest profile.</p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Guest Name</th>
                <th>Email Address</th>
                <th>Phone</th>
                <th>ID Verification</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredGuests.map((g) => {
                const initials = g.full_name ? g.full_name.substring(0, 2).toUpperCase() : 'G'
                return (
                  <tr key={g.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div className="user-avatar" style={{ width: 38, height: 38, fontSize: 13 }}>
                          {initials}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600 }}>{g.full_name}</div>
                          {g.address && <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{g.address}</div>}
                        </div>
                      </div>
                    </td>
                    <td>{g.email}</td>
                    <td>{g.phone}</td>
                    <td>
                      <span className="badge badge-cleaning">
                        {g.id_proof_type || 'ID'}: {g.id_proof_number || 'N/A'}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button className="btn btn-danger btn-sm" onClick={() => deleteGuest(g.id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Add Guest Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Register New Guest</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Full Name</label>
                <input
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  placeholder="e.g. John Doe"
                  required
                />
              </div>

              <div className="form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="john@example.com"
                  required
                />
              </div>

              <div className="form-group">
                <label>Phone Number</label>
                <input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 9876543210"
                  required
                />
              </div>

              <div className="form-group">
                <label>ID Proof Type</label>
                <select
                  value={form.id_proof_type}
                  onChange={(e) => setForm({ ...form, id_proof_type: e.target.value })}
                >
                  <option value="Aadhaar">Aadhaar Card</option>
                  <option value="Passport">Passport</option>
                  <option value="Driver License">Driver's License</option>
                  <option value="Voter ID">Voter ID</option>
                </select>
              </div>

              <div className="form-group">
                <label>ID Proof Number</label>
                <input
                  value={form.id_proof_number}
                  onChange={(e) => setForm({ ...form, id_proof_number: e.target.value })}
                  placeholder="Enter document number"
                />
              </div>

              <div className="form-group">
                <label>Address / Notes</label>
                <input
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="City, State"
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-gold">
                  Save Guest Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
