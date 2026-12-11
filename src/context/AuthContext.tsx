import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { login as loginRequest } from '../api/auth'
import { identifyUser, resetTracking, track } from '../lib/tracking'
import type { PublicUser } from '../types/user'

interface AuthContextValue {
  user: PublicUser | null
  isAuthenticated: boolean
  isLoggingIn: boolean
  error: string | null
  login: (email: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

const STORAGE_KEY = 'electro-store:auth-user'

function readStoredUser(): PublicUser | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw) as PublicUser
  } catch {
    return null
  }
}

function persistUser(user: PublicUser | null) {
  try {
    if (user) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(user))
    } else {
      window.localStorage.removeItem(STORAGE_KEY)
    }
  } catch {
    // localStorage indisponível — ignora silenciosamente
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(() => readStoredUser())
  const [isLoggingIn, setIsLoggingIn] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const login = useCallback(async (email: string, password: string) => {
    setIsLoggingIn(true)
    setError(null)
    try {
      const loggedUser = await loginRequest(email, password)
      // Persiste no localStorage de forma síncrona ANTES de atualizar o state e
      // retornar — assim o `beforeLoad` de rotas protegidas (que lê o
      // localStorage fora do React) já encontra o usuário logado, evitando a
      // necessidade de navegar duas vezes para acessar o checkout.
      persistUser(loggedUser)
      setUser(loggedUser)
      identifyUser(loggedUser.id, {
        name: loggedUser.name,
        email: loggedUser.email,
        role: loggedUser.role ?? 'customer',
      })
      track('user_logged_in', { method: 'password' })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao autenticar.'
      setError(message)
      track('login_failed', { reason: message })
      throw err
    } finally {
      setIsLoggingIn(false)
    }
  }, [])

  const logout = useCallback(() => {
    persistUser(null)
    setUser(null)
    setError(null)
    track('user_logged_out', {})
    resetTracking()
  }, [])

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: user !== null,
      isLoggingIn,
      error,
      login,
      logout,
    }),
    [user, isLoggingIn, error, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth deve ser usado dentro de um AuthProvider')
  return ctx
}
