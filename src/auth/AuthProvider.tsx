import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { authService, profileService } from '../lib/services'
import { TOKEN_KEY } from '../lib/api'
import type { User } from '../types'

interface AuthContextValue {
  user: User | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<void>
  signUp: (input: { name: string; email: string; password: string; phone?: string; roles: string[] }) => Promise<void>
  signOut: () => void
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(Boolean(localStorage.getItem(TOKEN_KEY)))

  const refreshUser = useCallback(async () => {
    const profile = await profileService.me()
    setUser(profile)
  }, [])

  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) {
      setLoading(false)
      return
    }
    refreshUser().catch(() => {
      localStorage.removeItem(TOKEN_KEY)
      setUser(null)
    }).finally(() => setLoading(false))
  }, [refreshUser])

  useEffect(() => {
    const expire = () => setUser(null)
    window.addEventListener('carrygo:session-expired', expire)
    return () => window.removeEventListener('carrygo:session-expired', expire)
  }, [])

  const signIn = useCallback(async (email: string, password: string) => {
    const response = await authService.login({ email, password })
    localStorage.setItem(TOKEN_KEY, response.token)
    setUser(response.user)
  }, [])

  const signUp = useCallback(async (input: { name: string; email: string; password: string; phone?: string; roles: string[] }) => {
    const response = await authService.register(input)
    localStorage.setItem(TOKEN_KEY, response.token)
    setUser(response.user)
  }, [])

  const signOut = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    setUser(null)
  }, [])

  const value = useMemo(() => ({ user, loading, signIn, signUp, signOut, refreshUser }), [user, loading, signIn, signUp, signOut, refreshUser])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
