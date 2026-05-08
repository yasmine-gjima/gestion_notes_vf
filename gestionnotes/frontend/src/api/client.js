import axios from 'axios'

function resolveBaseUrl() {
  const fromEnv = import.meta.env.VITE_API_URL?.trim()
  if (fromEnv) {
    return fromEnv.replace(/\/$/, '')
  }
  // Développement : même origine (Vite proxy → Laravel sur 127.0.0.1:8000)
  if (import.meta.env.DEV) {
    return '/api'
  }
  // Build de prod : API sur le même hôte (nginx, etc.) ; sinon équipez VITE_API_URL
  if (typeof window !== 'undefined') {
    return `${window.location.origin}/api`
  }
  return '/api'
}

const api = axios.create({
  baseURL: resolveBaseUrl(),
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
  timeout: 30000,
})

export function setAuthToken(token) {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`
  } else {
    delete api.defaults.headers.common.Authorization
  }
}

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      delete api.defaults.headers.common.Authorization
      const path = window.location.pathname
      if (!path.endsWith('/login') && !path.endsWith('/register')) {
        window.location.assign('/login')
      }
    }
    return Promise.reject(error)
  },
)

export default api
