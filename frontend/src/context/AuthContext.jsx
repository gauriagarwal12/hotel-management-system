import { createContext, useContext, useState } from 'react'
import api from '../api/axios'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('access_token'))
  const [isGuest, setIsGuest] = useState(localStorage.getItem('is_guest') === 'true')
  const [error, setError] = useState(null)

  const login = async (username, password) => {
    try {
      setError(null)
      const { data } = await api.post('/token/', { username, password })
      localStorage.setItem('access_token', data.access)
      localStorage.setItem('refresh_token', data.refresh)
      localStorage.setItem('is_guest', 'false')
      setIsGuest(false)
      setIsAuthenticated(true)
      return true
    } catch (err) {
      setError('Invalid username or password')
      return false
    }
  }

  const guestLogin = async () => {
    try {
      setError(null)
      const { data } = await api.post('/auth/guest-login/')
      localStorage.setItem('access_token', data.access)
      localStorage.setItem('refresh_token', data.refresh)
      localStorage.setItem('is_guest', 'true')
      setIsGuest(true)
      setIsAuthenticated(true)
      return true
    } catch (err) {
      setError('Guest login failed')
      return false
    }
  }

  const register = async (username, email, password) => {
    try {
      setError(null)
      const { data } = await api.post('/auth/register/', { username, email, password })
      localStorage.setItem('access_token', data.access)
      localStorage.setItem('refresh_token', data.refresh)
      localStorage.setItem('is_guest', 'false')
      setIsGuest(false)
      setIsAuthenticated(true)
      return true
    } catch (err) {
      const data = err.response?.data
      const firstError = data ? Object.values(data).flat()[0] : null
      setError(firstError || 'Registration failed')
      return false
    }
  }

  const logout = () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    localStorage.removeItem('is_guest')
    setIsGuest(false)
    setIsAuthenticated(false)
  }

  return (
    <AuthContext.Provider value={{ isAuthenticated, isGuest, login, guestLogin, register, logout, error }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
