import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import api, { setAuthToken } from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token'))
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('user')
    return raw ? JSON.parse(raw) : null
  })
  const [notes, setNotes] = useState([])
  const [notesLoading, setNotesLoading] = useState(false)

  useEffect(() => {
    if (token) {
      setAuthToken(token)
    } else {
      setAuthToken(null)
    }
  }, [token])

  const fetchNotes = useCallback(async () => {
    if (!localStorage.getItem('token')) {
      setNotes([])
      return
    }
    setNotesLoading(true)
    try {
      const { data } = await api.get('/notes')
      setNotes(data.data ?? [])
    } finally {
      setNotesLoading(false)
    }
  }, [])

  const persistAuth = useCallback((nextToken, nextUser) => {
    localStorage.setItem('token', nextToken)
    localStorage.setItem('user', JSON.stringify(nextUser))
    setAuthToken(nextToken)
    setToken(nextToken)
    setUser(nextUser)
  }, [])

  const login = useCallback(
    async (credentials) => {
      const { data } = await api.post('/login', credentials)
      persistAuth(data.token, data.user)
      return data
    },
    [persistAuth],
  )

  const register = useCallback(
    async (payload) => {
      const { data } = await api.post('/register', payload)
      persistAuth(data.token, data.user)
      return data
    },
    [persistAuth],
  )

  const logout = useCallback(async () => {
    try {
      await api.post('/logout')
    } catch {
      /* jeton peut déjà être invalide */
    }
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setAuthToken(null)
    setToken(null)
    setUser(null)
    setNotes([])
  }, [])

  const value = useMemo(
    () => ({
      token,
      user,
      notes,
      setNotes,
      notesLoading,
      fetchNotes,
      login,
      register,
      logout,
      isAuthenticated: Boolean(token),
    }),
    [
      token,
      user,
      notes,
      notesLoading,
      fetchNotes,
      login,
      register,
      logout,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components -- hook associé à AuthProvider
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth doit être utilisé dans AuthProvider')
  }
  return ctx
}
