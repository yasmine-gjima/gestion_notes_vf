import { useEffect, useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import ToastStack from '../components/ToastStack'
import { formatApiError } from '../utils/apiError'

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from?.pathname || '/notes'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState([])

  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true })
    }
  }, [isAuthenticated, from, navigate])

  if (isAuthenticated) {
    return null
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    try {
      await login({ email, password })
      navigate(from, { replace: true })
    } catch (err) {
      setToast([{ id: 1, message: formatApiError(err), type: 'error' }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-100 via-white to-indigo-100 px-4 py-12 dark:from-slate-950 dark:via-slate-900 dark:to-slate-900">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-xl dark:border-slate-700 dark:bg-slate-900">
        <h1 className="mb-2 text-center text-2xl font-bold text-slate-900 dark:text-slate-50">
          Connexion
        </h1>
        <p className="mb-6 text-center text-sm text-slate-600 dark:text-slate-400">
          Accédez à vos notes personnelles
        </p>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-2.5 text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 dark:border-slate-600 dark:bg-slate-800/80 dark:text-slate-100 dark:focus:border-indigo-400 dark:focus:ring-indigo-900"
            />
          </div>
          <div>
            <label htmlFor="password" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Mot de passe
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-2.5 text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 dark:border-slate-600 dark:bg-slate-800/80 dark:text-slate-100 dark:focus:border-indigo-400 dark:focus:ring-indigo-900"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:bg-indigo-300 dark:disabled:bg-indigo-800"
          >
            {loading ? 'Connexion…' : 'Se connecter'}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
          Pas encore de compte ?{' '}
          <Link to="/register" className="font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400">
            S&apos;inscrire
          </Link>
        </p>
        <div className="mt-4 space-y-1 rounded-xl bg-slate-50 px-3 py-3 text-center text-xs text-slate-600 dark:bg-slate-800/80 dark:text-slate-400">
          <p className="font-medium text-slate-700 dark:text-slate-300">Comptes de démo (après seed)</p>
          <p>
            <code className="text-slate-800 dark:text-slate-200">demo@example.com</code> ·{' '}
            <code className="text-slate-800 dark:text-slate-200">DemoNotes2026!</code>
          </p>
          <p>
            <code className="text-slate-800 dark:text-slate-200">test@example.com</code> ·{' '}
            <code className="text-slate-800 dark:text-slate-200">TestNotes2026!</code>
          </p>
        </div>
      </div>
      <ToastStack
        toasts={toast}
        onDismiss={(id) => setToast((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  )
}
