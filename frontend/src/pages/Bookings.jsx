import { useEffect, useState } from 'react'
import api from '../api/axios'
import StatusBadge from '../components/StatusBadge'

export default function Bookings() {
  const [bookings, setBookings] = useState([])
  const [guests, setGuests] = useState([])
  const [availableRooms, setAvailableRooms] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ guest: '', room: '', check_in_date: '', check_out_date: '', total_amount: 0, notes: '' })
  const [error, setError] = useState(null)

  const loadBookings = () => {
    api.get('/bookings/').then((res) => setBookings(res.data)).catch(() => setError('Failed to load bookings'))
  }
  const loadLookups = () => {
    api.get('/guests/').then((res) => setGuests(res.data)).catch(() => {})
    api.get('/rooms/available/').then((res) => setAvailableRooms(res.data)).catch(() => {})
  }

  useEffect(() => {
    loadBookings()
    loadLookups()
  }, [])

  // Auto calculate total price when room and dates change
  useEffect(() => {
    if (form.room && form.check_in_date && form.check_out_date) {
      const selectedRoom = availableRooms.find((r) => r.id === parseInt(form.room) || r.id === form.room)
      if (selectedRoom && selectedRoom.base_price) {
        const start = new Date(form.check_in_date)
        const end = new Date(form.check_out_date)
        const diffTime = end.getTime() - start.getTime()
        const diffDays = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)))
        if (!isNaN(diffDays)) {
          const calcTotal = (parseFloat(selectedRoom.base_price) * diffDays).toFixed(2)
          setForm((prev) => ({ ...prev, total_amount: calcTotal }))
        }
      }
    }
  }, [form.room, form.check_in_date, form.check_out_date, availableRooms])

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await api.post('/bookings/', form)
      setShowModal(false)
      setForm({ guest: '', room: '', check_in_date: '', check_out_date: '', total_amount: 0, notes: '' })
      loadBookings()
      loadLookups()
    } catch (err) {
      setError(err.response?.data?.error || JSON.stringify(err.response?.data) || 'Failed to create booking')
    }
  }

  const checkIn = async (id) => {
    try {
      await api.post(`/bookings/${id}/check_in/`)
      loadBookings()
    } catch {
      setError('Check-in failed')
    }
  }

  const checkOut = async (id) => {
    try {
      await api.post(`/bookings/${id}/check_out/`)
      loadBookings()
      loadLookups()
    } catch {
      setError('Check-out failed')
    }
  }

  const filteredBookings = bookings.filter((b) => {
    const q = searchQuery.toLowerCase()
    const matchesQuery =
      (b.guest_name && b.guest_name.toLowerCase().includes(q)) ||
      (b.room_number && b.room_number.toString().toLowerCase().includes(q))
    const matchesStatus = statusFilter === 'all' || b.status === statusFilter
    return matchesQuery && matchesStatus
  })

  return (
    <div>
      <div className="top-header">
        <div className="page-title-group">
          <h2>Room Reservations</h2>
          <p>Manage reservations, check-ins, check-outs, and billing</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-gold" onClick={() => { setError(null); setShowModal(true); }}>
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ width: 18, height: 18 }}>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
            </svg>
            New Reservation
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
            placeholder="Search by guest name or room #..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="filter-pills">
          {['all', 'booked', 'checked_in', 'checked_out'].map((st) => (
            <button
              key={st}
              className={`filter-btn ${statusFilter === st ? 'active' : ''}`}
              onClick={() => setStatusFilter(st)}
            >
              {st.charAt(0).toUpperCase() + st.slice(1).replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      <div className="card-panel">
        {filteredBookings.length === 0 ? (
          <div className="empty-state">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <h4>No Bookings Found</h4>
            <p>No matching booking records found. Click "+ New Reservation" to create one.</p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Guest</th>
                <th>Room #</th>
                <th>Check-In</th>
                <th>Check-Out</th>
                <th>Total Price</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Quick Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredBookings.map((b) => (
                <tr key={b.id}>
                  <td style={{ fontWeight: 600 }}>{b.guest_name}</td>
                  <td>
                    <span style={{ padding: '4px 8px', background: '#f1f5f9', borderRadius: 'var(--radius-sm)', fontWeight: 600 }}>
                      Room {b.room_number}
                    </span>
                  </td>
                  <td>{b.check_in_date}</td>
                  <td>{b.check_out_date}</td>
                  <td style={{ fontWeight: 700, color: 'var(--gold-dark)' }}>₹{b.total_amount}</td>
                  <td><StatusBadge status={b.status} /></td>
                  <td style={{ textAlign: 'right' }}>
                    {b.status === 'booked' && (
                      <button className="btn btn-success btn-sm" onClick={() => checkIn(b.id)}>
                        Check In
                      </button>
                    )}
                    {b.status === 'checked_in' && (
                      <button className="btn btn-secondary btn-sm" onClick={() => checkOut(b.id)}>
                        Check Out
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* New Booking Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Create Reservation</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Guest Profile</label>
                <select
                  value={form.guest}
                  onChange={(e) => setForm({ ...form, guest: e.target.value })}
                  required
                >
                  <option value="">Select guest from directory</option>
                  {guests.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.full_name} ({g.phone})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Available Room</label>
                <select
                  value={form.room}
                  onChange={(e) => setForm({ ...form, room: e.target.value })}
                  required
                >
                  <option value="">Select available room</option>
                  {availableRooms.map((r) => (
                    <option key={r.id} value={r.id}>
                      Room {r.room_number} — {r.room_type_name} (₹{r.base_price}/night)
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label>Check-In Date</label>
                  <input
                    type="date"
                    value={form.check_in_date}
                    onChange={(e) => setForm({ ...form, check_in_date: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Check-Out Date</label>
                  <input
                    type="date"
                    value={form.check_out_date}
                    onChange={(e) => setForm({ ...form, check_out_date: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Total Amount (₹)</label>
                <input
                  type="number"
                  step="0.01"
                  value={form.total_amount}
                  onChange={(e) => setForm({ ...form, total_amount: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Special Requests / Notes</label>
                <input
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Late check-in, extra bed, etc."
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-gold">
                  Confirm Reservation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
