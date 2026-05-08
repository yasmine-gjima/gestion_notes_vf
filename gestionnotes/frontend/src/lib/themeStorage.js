const KEY = 'gestionnotes-theme'

export function getStoredTheme() {
  if (typeof window === 'undefined') {
    return 'light'
  }
  const stored = localStorage.getItem(KEY)
  if (stored === 'dark' || stored === 'light') {
    return stored
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function persistTheme(mode) {
  localStorage.setItem(KEY, mode)
}
