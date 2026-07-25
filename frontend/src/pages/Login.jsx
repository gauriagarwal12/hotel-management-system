import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const { login, guestLogin, error } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    const success = await login(username, password)
    if (success) navigate('/dashboard')
  }

  const handleGuestLogin = async () => {
    const success = await guestLogin()
    if (success) navigate('/dashboard')
  }

  return (
    <div className="login-wrapper">
      <div className="login-card">
        <div className="login-brand">
          <img src="/assets/logo.svg" alt="Aura Luxe Logo" />
          <p>Sign in to access your administrative portal</p>
        </div>

        {error && <div className="error-banner">{error}</div>}

        <form onSubmit={handleSubmit} autoComplete="off">
          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              name="admin_user_input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Username"
              autoComplete="off"
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              name="admin_pass_input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              autoComplete="new-password"
              required
            />
          </div>

          <button className="btn btn-gold" type="submit" style={{ width: '100%', marginTop: 12, padding: '12px' }}>
            Sign In to Dashboard
          </button>
        </form>

        <div style={{ position: 'relative', margin: '24px 0 16px', textAlign: 'center' }}>
          <div style={{ position: 'absolute', inset: '50% 0 auto', borderTop: '1px solid rgba(26, 63, 111, 0.4)' }}></div>
          <span style={{ position: 'relative', background: '#ffffff', padding: '0 12px', fontSize: 12, color: '#7ea8d8' }}>OR</span>
        </div>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={handleGuestLogin}
          style={{ width: '100%', padding: '12px' }}
        >
          ⚡ Explore as Guest / Demo User
        </button>

        <div className="auth-footer">
          Don't have an account? <Link to="/register">Register Staff Account</Link>
        </div>
      </div>
    </div>
  )
}
