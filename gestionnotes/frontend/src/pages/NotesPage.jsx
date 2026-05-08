import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/client'
import ConfirmDeleteModal from '../components/ConfirmDeleteModal'
import NoteForm from '../components/NoteForm'
import NoteList from '../components/NoteList'
import ThemeToggle from '../components/ThemeToggle'
import ToastStack from '../components/ToastStack'
import { useAuth } from '../context/AuthContext'
import { getStoredTheme, persistTheme } from '../lib/themeStorage'
import {
  duplicateTitle,
  exportNotesCsv,
  exportNotesJson,
  filterNotes,
  noteStats,
  sortNotesByDate,
} from '../notes/noteUi'
import { formatApiError } from '../utils/apiError'

let toastSeq = 0

export default function NotesPage() {
  const navigate = useNavigate()
  const { user, logout, fetchNotes, notes, notesLoading, isAuthenticated } = useAuth()
  const [editingNote, setEditingNote] = useState(null)
  const [formMountKey, setFormMountKey] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [toasts, setToasts] = useState([])
  const [priorityFilter, setPriorityFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [sortOrder, setSortOrder] = useState('desc')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleteSubmitting, setDeleteSubmitting] = useState(false)
  const [theme, setTheme] = useState(() => getStoredTheme())

  const pushToast = useCallback((message, type = 'success') => {
    const id = ++toastSeq
    setToasts((prev) => [...prev, { id, message, type }])
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 4800)
  }, [])

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  useEffect(() => {
    const root = document.documentElement
    if (theme === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
    persistTheme(theme)
  }, [theme])

  const filtered = useMemo(
    () => filterNotes(notes, { priorityFilter, search }),
    [notes, priorityFilter, search],
  )

  const visibleNotes = useMemo(
    () => sortNotesByDate(filtered, sortOrder),
    [filtered, sortOrder],
  )

  const stats = useMemo(() => noteStats(filtered), [filtered])

  useEffect(() => {
    if (isAuthenticated) {
      fetchNotes()
    }
  }, [isAuthenticated, fetchNotes])

  const handleSubmitNote = async (payload) => {
    setSubmitting(true)
    try {
      if (editingNote) {
        await api.put(`/notes/${editingNote.id}`, payload)
        pushToast('Note mise à jour.', 'success')
      } else {
        await api.post('/notes', payload)
        pushToast('Note créée.', 'success')
      }
      setEditingNote(null)
      setFormMountKey((k) => k + 1)
      await fetchNotes()
    } catch (e) {
      pushToast(formatApiError(e), 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) {
      return
    }
    setDeleteSubmitting(true)
    try {
      await api.delete(`/notes/${deleteTarget.id}`)
      pushToast('Note supprimée.', 'success')
      if (editingNote?.id === deleteTarget.id) {
        setEditingNote(null)
      }
      setDeleteTarget(null)
      await fetchNotes()
    } catch (e) {
      if (e.response?.status === 404) {
        pushToast('Note introuvable.', 'error')
      } else {
        pushToast(formatApiError(e), 'error')
      }
    } finally {
      setDeleteSubmitting(false)
    }
  }

  const handleDuplicate = async (note) => {
    try {
      await api.post('/notes', {
        title: duplicateTitle(note.title),
        content: note.content,
        priority: note.priority,
      })
      pushToast('Note dupliquée.', 'success')
      await fetchNotes()
    } catch (e) {
      pushToast(formatApiError(e), 'error')
    }
  }

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  const handleExportJson = () => {
    exportNotesJson(visibleNotes)
    pushToast('Export JSON téléchargé.', 'success')
  }

  const handleExportCsv = () => {
    exportNotesCsv(visibleNotes)
    pushToast('Export CSV téléchargé.', 'success')
  }

  const resetFilters = () => {
    setSearch('')
    setPriorityFilter('all')
    setSortOrder('desc')
    pushToast('Filtres réinitialisés.', 'success')
  }

  const hasActiveFilters =
    search.trim() !== '' || priorityFilter !== 'all' || sortOrder !== 'desc'

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-100 to-white pb-24 dark:from-slate-950 dark:to-slate-900">
      <header className="sticky top-0 z-10 border-b border-slate-200/80 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
              Gestion de notes
            </p>
            <h1 className="truncate text-lg font-bold text-slate-900 sm:text-xl dark:text-slate-50">
              {user?.name}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <ThemeToggle theme={theme} onToggle={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))} />
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
            >
              Déconnexion
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-4 py-8">
        <section className="grid gap-3 sm:grid-cols-3">
          <StatCard label="Affichées" value={stats.total} hint="après filtres" />
          <StatCard
            label="Priorité haute"
            value={stats.high}
            accent="text-red-600 dark:text-red-400"
          />
          <StatCard
            label="Basse / moyenne"
            value={stats.low + stats.medium}
            accent="text-slate-600 dark:text-slate-300"
          />
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/60 dark:shadow-none md:p-5">
            <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                Recherche et filtres
              </h2>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-sm font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
                >
                  Réinitialiser
                </button>
              )}
            </div>
            <div className="flex flex-col gap-4 lg:flex-row lg:flex-wrap lg:items-end">
              <div className="min-w-0 flex-1">
                <label htmlFor="search" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Rechercher
                </label>
                <input
                  id="search"
                  type="search"
                  placeholder="Titre ou contenu…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-indigo-400 dark:focus:ring-indigo-900"
                />
              </div>
              <div className="w-full min-w-[12rem] lg:w-auto">
                <label
                  htmlFor="filter-priority"
                  className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400"
                >
                  Priorité
                </label>
                <select
                  id="filter-priority"
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 lg:w-48"
                >
                  <option value="all">Toutes</option>
                  <option value="low">Basse</option>
                  <option value="medium">Moyenne</option>
                  <option value="high">Haute</option>
                </select>
              </div>
              <div className="w-full min-w-[12rem] lg:w-auto">
                <label htmlFor="sort-order" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Tri par date
                </label>
                <select
                  id="sort-order"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 lg:w-48"
                >
                  <option value="desc">Plus récentes</option>
                  <option value="asc">Plus anciennes</option>
                </select>
              </div>
              <div className="flex w-full flex-wrap gap-2 lg:w-auto lg:pb-0.5">
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 shadow-sm hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
                >
                  JSON
                </button>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 shadow-sm hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
                >
                  CSV
                </button>
              </div>
            </div>
          </section>

        <NoteForm
          key={`${editingNote?.id ?? 'new'}-${formMountKey}`}
          initialNote={editingNote}
          onSubmit={handleSubmitNote}
          onCancel={() => setEditingNote(null)}
          submitting={submitting}
        />

        {notesLoading ? (
          <p className="rounded-2xl border border-slate-200 bg-white py-12 text-center text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
            Chargement des notes…
          </p>
        ) : (
          <NoteList
            notes={visibleNotes}
            onEdit={setEditingNote}
            onRequestDelete={setDeleteTarget}
            onDuplicate={handleDuplicate}
          />
        )}
      </main>

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        noteTitle={deleteTarget?.title}
        onCancel={() => !deleteSubmitting && setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        confirming={deleteSubmitting}
      />

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  )
}

function StatCard({ label, value, hint, accent }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
        {label}
      </p>
      <p className={`mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-50 ${accent || ''}`}>
        {value}
      </p>
      {hint && <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">{hint}</p>}
    </div>
  )
}
