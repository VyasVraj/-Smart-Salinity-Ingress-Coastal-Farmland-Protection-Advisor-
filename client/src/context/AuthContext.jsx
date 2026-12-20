import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { api } from '../lib/api.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [authRequired, setAuthRequired] = useState(false)
  const [loading, setLoading] = useState(true)

  const restoreSession = useCallback(async () => {
    setLoading(true)
    try {
      const health = await api.health()
      setAuthRequired(Boolean(health?.authRequired))
    } catch {
      setAuthRequired(false)
    }

    try {
      const res = await api.auth.me()
      setUser(res?.user || null)
    } catch {
      setUser(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    restoreSession()
  }, [restoreSession])

  const login = async (credentials) => {
    const res = await api.auth.login(credentials)
    setUser(res.user)
    return res.user
  }

  const register = async (payload) => {
    const res = await api.auth.register(payload)
    setUser(res.user)
    return res.user
  }

  const logout = async () => {
    try { await api.auth.logout() } catch {}
    setUser(null)
  }

  const logoutAll = async () => {
    try { await api.auth.logoutAll() } catch {}
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, authRequired, loading, login, register, logout, logoutAll, restoreSession }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
