import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { apiRequest } from './api.js'

const AuthContext = createContext(null)
const TOKEN_KEY = 'northstar-token'
const USER_KEY = 'northstar-user'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY)
    if (!token) {
      setLoading(false)
      return
    }

    apiRequest('/auth/me')
      .then((response) => {
        setUser(response.user)
        localStorage.setItem(USER_KEY, JSON.stringify(response.user))
      })
      .catch(() => {
        localStorage.removeItem(TOKEN_KEY)
        localStorage.removeItem(USER_KEY)
        setUser(null)
      })
      .finally(() => setLoading(false))
  }, [])

  const acceptSession = (response) => {
    localStorage.setItem(TOKEN_KEY, response.token)
    localStorage.setItem(USER_KEY, JSON.stringify(response.user))
    setUser(response.user)
    return response.user
  }

  const register = async (details) => acceptSession(await apiRequest('/auth/register', { method: 'POST', body: details }))
  const login = async (details) => acceptSession(await apiRequest('/auth/login', { method: 'POST', body: details }))
  const logout = () => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    setUser(null)
    window.location.hash = '#/'
  }

  const value = useMemo(() => ({ user, loading, register, login, logout }), [user, loading])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider.')
  return context
}
