import { useEffect, useMemo, useState } from 'react'
import { authApi, TOKEN_STORAGE_KEY } from '../services/api'
import { AuthContext } from './authContextValue'

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY))
  const [user, setUser] = useState(null)
  const [status, setStatus] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY) ? 'loading' : 'ready')

  useEffect(() => {
    if (!token) return undefined

    let active = true
    authApi.me()
      .then(({ user: currentUser }) => {
        if (!active) return
        setUser(currentUser)
        setStatus('ready')
      })
      .catch(() => {
        if (!active) return
        localStorage.removeItem(TOKEN_STORAGE_KEY)
        setToken(null)
        setUser(null)
        setStatus('ready')
      })

    return () => { active = false }
  }, [token])

  useEffect(() => {
    const handleExpired = () => {
      setToken(null)
      setUser(null)
      setStatus('ready')
    }
    window.addEventListener('auth:expired', handleExpired)
    return () => window.removeEventListener('auth:expired', handleExpired)
  }, [])

  const acceptSession = ({ token: nextToken, user: nextUser }) => {
    localStorage.setItem(TOKEN_STORAGE_KEY, nextToken)
    setToken(nextToken)
    setUser(nextUser)
    setStatus('ready')
  }

  const logout = () => {
    localStorage.removeItem(TOKEN_STORAGE_KEY)
    setToken(null)
    setUser(null)
    setStatus('ready')
  }

  const value = useMemo(() => ({
    token,
    user,
    status,
    isAuthenticated: Boolean(token && user),
    acceptSession,
    logout,
  }), [token, user, status])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
