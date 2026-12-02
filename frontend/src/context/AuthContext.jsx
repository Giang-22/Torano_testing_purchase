import { createContext, useContext, useMemo, useState } from 'react'
import { api } from '../services/api'

const AuthContext = createContext(null)
const STORAGE_KEY = 'torano-auth'
const LEGACY_STORAGE_KEY = 'torano_user'

function checkIsAdmin(user) {
  if (!user) return false
  const role = user.loaiTaiKhoan || user.role || ''
  const email = (user.email || '').toLowerCase()
  return role === 'QUAN_TRI' || role === 'ADMIN' || email.includes('admin')
}

function readStoredAuth() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      const parsed = JSON.parse(stored)
      if (parsed?.user && parsed?.token) {
        if (!localStorage.getItem(LEGACY_STORAGE_KEY)) {
          localStorage.setItem(LEGACY_STORAGE_KEY, JSON.stringify(parsed.user))
        }
        return parsed
      }
    }
    localStorage.removeItem(STORAGE_KEY)
    localStorage.removeItem(LEGACY_STORAGE_KEY)
    return { user: null, token: null }
  } catch {
    return { user: null, token: null }
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(readStoredAuth)

  const value = useMemo(() => ({
    user: auth.user,
    token: auth.token,
    isAuthenticated: Boolean(auth.user && auth.token),
    isAdmin: checkIsAdmin(auth.user),
    login(user, token) {
      const nextAuth = { user, token }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextAuth))
      if (user) {
        localStorage.setItem(LEGACY_STORAGE_KEY, JSON.stringify(user))
      }
      setAuth(nextAuth)
    },
    logout() {
      if (auth.token) api.delete('/auth/session').catch(() => {})
      localStorage.removeItem(STORAGE_KEY)
      localStorage.removeItem(LEGACY_STORAGE_KEY)
      setAuth({ user: null, token: null })
    },
  }), [auth])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth phai duoc dung ben trong AuthProvider')
  return context
}
