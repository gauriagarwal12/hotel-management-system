import { useEffect, useState } from 'react'
import api from '../api/axios'
import StatusBadge from '../components/StatusBadge'

export default function Rooms() {
  const [rooms, setRooms] = useState([])
  const [roomTypes, setRoomTypes] = useState([])
  const [viewMode, setViewMode] = useState('grid') // 'grid' or 'table'
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const [showModal, setShowModal] = useState(false)
  const [showTypeModal, setShowTypeModal] = useState(false)
  const [form, setForm] = useState({ room_number: '', room_type: '', floor: 1, status: 'available' })
  const [typeForm, setTypeForm] = useState({ name: '', description: '', base_price: '', capacity: 2 })
  const [imageFile, setImageFile] = useState(null)
  const [error, setError] = useState(null)

  const loadRooms = () => {
    api.get('/rooms/').then((res) => setRooms(res.data)).catch(() => setError('Failed to load rooms'))
  }

  const loadRoomTypes = async () => {
    try {
      const res = await api.get('/rooms/types/')
      setRoomTypes(res.data)
      return res.data
    } catch {
      return []
    }
  }

  useEffect(() => {
    loadRooms()
    loadRoomTypes()
  }, [])

  const handleOpenAddRoom = async () => {
    setError(null)
    const types = await loadRoomTypes()
    setForm({
      room_number: '',
      room_type: types.length > 0 ? types[0].id : '',
      floor: 1,
      status: 'available'
    })
    setShowModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.room_type) {
      setError('Please select or create a Room Type first.')
      return
    }
    try {
      const payload = new FormData()
      payload.append('room_number', form.room_number)
      payload.append('room_type', form.room_type)
      payload.append('floor', form.floor)
      payload.append('status', form.status)
      if (imageFile) payload.append('image', imageFile)

      await api.post('/rooms/', payload, { headers: { 'Content-Type': 'multipart/form-data' } })
      setShowModal(false)
      setForm({ room_number: '', room_type: '', floor: 1, status: 'available' })
      setImageFile(null)
      setError(null)
      loadRooms()
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create room')
    }
  }

  const handleTypeSubmit = async (e) => {
    e.preventDefault()
    try {
      const res = await api.post('/rooms/types/', typeForm)
      setShowTypeModal(false)
      setTypeForm({ name: '', description: '', base_price: '', capacity: 2 })
      const types = await loadRoomTypes()
      if (res.data?.id) {
        setForm((prev) => ({ ...prev, room_type: res.data.id }))
      } else if (types.length > 0) {
        setForm((prev) => ({ ...prev, room_type: types[0].id }))
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create room type')
    }
  }

  const deleteRoom = async (id) => {
    if (!confirm('Are you sure you want to delete this room?')) return
    try {
      await api.delete(`/rooms/${id}/`)
      loadRooms()
    } catch {
      setError('Failed to delete room')
    }
  }

  // Filtered rooms search logic
  const filteredRooms = rooms.filter((r) => {
    const matchesSearch =
      r.room_number.toString().toLowerCase().includes(searchQuery.toLowerCase()) ||
      (r.room_type_name && r.room_type_name.toLowerCase().includes(searchQuery.toLowerCase()))
    const matchesStatus = statusFilter === 'all' || r.status === statusFilter
    return matchesSearch && matchesStatus
  })

  return (
    <div>
      <div className="top-header">
        <div className="page-title-group">
          <h2>Rooms & Suites</h2>
          <p>Manage room inventories, pricing, and live room statuses</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-secondary" onClick={() => { setError(null); setShowTypeModal(true); }}>
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ width: 18, height: 18 }}>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
            </svg>
            Manage Types
          </button>
          <button className="btn btn-gold" onClick={handleOpenAddRoom}>
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ width: 18, height: 18 }}>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
            </svg>
            Add Room
          </button>
        </div>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {/* Search and Filters Bar */}
      <div className="controls-bar">
        <div className="search-box">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search by room # or type..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="filter-pills">
          {['all', 'available', 'occupied', 'cleaning', 'maintenance'].map((st) => (
            <button
              key={st}
              className={`filter-btn ${statusFilter === st ? 'active' : ''}`}
              onClick={() => setStatusFilter(st)}
            >
              {st.charAt(0).toUpperCase() + st.slice(1).replace('_', ' ')}
            </button>
          ))}
        </div>

        <div className="view-toggle">
          <button
            className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
            onClick={() => setViewMode('grid')}
            title="Grid View"
          >
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ width: 18, height: 18 }}>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
            </svg>
          </button>
          <button
            className={`view-btn ${viewMode === 'table' ? 'active' : ''}`}
            onClick={() => setViewMode('table')}
            title="Table View"
          >
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ width: 18, height: 18 }}>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 10h16M4 14h16M4 18h16" />
            </svg>
          </button>
        </div>
      </div>

      {/* Main Room View */}
      {filteredRooms.length === 0 ? (
        <div className="card-panel empty-state">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
          <h4>No Rooms Found</h4>
          <p>Try adjusting your search filter or click "+ Add Room" to create a new room listing.</p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="rooms-grid">
          {filteredRooms.map((r) => (
            <div className="room-card" key={r.id}>
              <div className="room-card-image-wrap">
                <img
                  src={r.image || '/assets/default-room.svg'}
                  alt={`Room ${r.room_number}`}
                  onError={(e) => { e.target.src = '/assets/default-room.svg' }}
                />
                <div className="room-card-badge">
                  <StatusBadge status={r.status} />
                </div>
                <div className="room-card-floor">Floor {r.floor}</div>
              </div>
              <div className="room-card-body">
                <div className="room-card-header">
                  <div>
                    <div className="room-card-number">Room {r.room_number}</div>
                    <div className="room-card-type">{r.room_type_name || 'Standard Suite'}</div>
                  </div>
                </div>

                <div className="room-card-price">
                  ₹{r.base_price} <span>/ night</span>
                </div>

                <div className="room-card-footer">
                  <button className="btn btn-danger btn-sm" onClick={() => deleteRoom(r.id)}>
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ width: 14, height: 14 }}>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card-panel">
          <table className="data-table">
            <thead>
              <tr>
                <th>Photo</th>
                <th>Room #</th>
                <th>Type</th>
                <th>Floor</th>
                <th>Price / Night</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredRooms.map((r) => (
                <tr key={r.id}>
                  <td>
                    <img
                      src={r.image || '/assets/default-room.svg'}
                      alt={`Room ${r.room_number}`}
                      onError={(e) => { e.target.src = '/assets/default-room.svg' }}
                      style={{ width: 50, height: 50, objectFit: 'cover', borderRadius: 'var(--radius-md)' }}
                    />
                  </td>
                  <td style={{ fontWeight: 700 }}>Room {r.room_number}</td>
                  <td>{r.room_type_name}</td>
                  <td>Floor {r.floor}</td>
                  <td style={{ fontWeight: 600, color: 'var(--gold-dark)' }}>₹{r.base_price}</td>
                  <td><StatusBadge status={r.status} /></td>
                  <td style={{ textAlign: 'right' }}>
                    <button className="btn btn-danger btn-sm" onClick={() => deleteRoom(r.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Room Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add New Room</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Room Number</label>
                <input
                  value={form.room_number}
                  onChange={(e) => setForm({ ...form, room_number: e.target.value })}
                  placeholder="e.g. 101 or Executive 502"
                  required
                />
              </div>

              <div className="form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                  <label style={{ margin: 0 }}>Room Type</label>
                  <button
                    type="button"
                    style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}
                    onClick={() => setShowTypeModal(true)}
                  >
                    + Add New Type
                  </button>
                </div>
                <select
                  value={form.room_type}
                  onChange={(e) => setForm({ ...form, room_type: e.target.value })}
                  required
                >
                  <option value="">Select type</option>
                  {roomTypes.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} (₹{t.base_price}/night)
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Floor Level</label>
                <input
                  type="number"
                  value={form.floor}
                  onChange={(e) => setForm({ ...form, floor: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Room Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                >
                  <option value="available">Available</option>
                  <option value="occupied">Occupied</option>
                  <option value="cleaning">Cleaning</option>
                  <option value="maintenance">Maintenance</option>
                </select>
              </div>

              <div className="form-group">
                <label>Room Photo</label>
                <label className="file-upload-box" style={{ display: 'block' }}>
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ width: 28, height: 28, color: 'var(--text-muted)', marginBottom: 6 }}>
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}>
                    {imageFile ? imageFile.name : 'Click to select image'}
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setImageFile(e.target.files[0])}
                    style={{ display: 'none' }}
                  />
                </label>
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-gold">
                  Save Room
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Room Type Modal */}
      {showTypeModal && (
        <div className="modal-overlay" onClick={() => setShowTypeModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Create Room Type Category</h3>
              <button className="modal-close" onClick={() => setShowTypeModal(false)}>✕</button>
            </div>
            <form onSubmit={handleTypeSubmit}>
              <div className="form-group">
                <label>Type Category Name</label>
                <input
                  value={typeForm.name}
                  onChange={(e) => setTypeForm({ ...typeForm, name: e.target.value })}
                  placeholder="e.g. Royal Deluxe Suite"
                  required
                />
              </div>

              <div className="form-group">
                <label>Description & Features</label>
                <textarea
                  value={typeForm.description}
                  onChange={(e) => setTypeForm({ ...typeForm, description: e.target.value })}
                  placeholder="King size bed, Jacuzzi, ocean view balcony..."
                  rows={3}
                />
              </div>

              <div className="form-group">
                <label>Base Price per Night (₹)</label>
                <input
                  type="number"
                  step="0.01"
                  value={typeForm.base_price}
                  onChange={(e) => setTypeForm({ ...typeForm, base_price: e.target.value })}
                  placeholder="e.g. 3500"
                  required
                />
              </div>

              <div className="form-group">
                <label>Guest Capacity</label>
                <input
                  type="number"
                  value={typeForm.capacity}
                  onChange={(e) => setTypeForm({ ...typeForm, capacity: e.target.value })}
                  required
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowTypeModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-gold">
                  Save Type
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
