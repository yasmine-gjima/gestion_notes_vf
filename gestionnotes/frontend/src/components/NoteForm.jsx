import { useState } from 'react'

const emptyForm = { title: '', content: '', priority: 'medium' }

function formFromNote(note) {
  if (!note) {
    return emptyForm
  }
  return {
    title: note.title ?? '',
    content: note.content ?? '',
    priority: note.priority ?? 'medium',
  }
}

export default function NoteForm({ initialNote, onSubmit, onCancel, submitting }) {
  const [form, setForm] = useState(() => formFromNote(initialNote))
  const editing = Boolean(initialNote)

  function handleChange(e) {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const trimmedTitle = form.title.trim()
    if (!trimmedTitle) {
      return
    }
    await onSubmit({
      title: trimmedTitle,
      content: form.content.trim() || null,
      priority: form.priority,
    })
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/60 dark:shadow-none md:p-6"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
          {editing ? 'Modifier la note' : 'Nouvelle note'}
        </h2>
        {editing && onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="text-sm font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
          >
            Annuler l&apos;édition
          </button>
        )}
      </div>

      <div className="grid gap-4">
        <div>
          <label htmlFor="title" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Titre <span className="text-red-500">*</span>
          </label>
          <input
            id="title"
            name="title"
            required
            maxLength={100}
            value={form.title}
            onChange={handleChange}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-2.5 text-slate-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:focus:border-indigo-400 dark:focus:ring-indigo-900"
            placeholder="Titre (obligatoire)"
          />
        </div>

        <div>
          <label htmlFor="content" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Contenu
          </label>
          <textarea
            id="content"
            name="content"
            rows={4}
            value={form.content}
            onChange={handleChange}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-2.5 text-slate-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:focus:border-indigo-400 dark:focus:ring-indigo-900"
            placeholder="Contenu optionnel…"
          />
        </div>

        <div>
          <label htmlFor="priority" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Priorité
          </label>
          <select
            id="priority"
            name="priority"
            value={form.priority}
            onChange={handleChange}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-2.5 text-slate-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 md:w-72"
          >
            <option value="low">Basse</option>
            <option value="medium">Moyenne</option>
            <option value="high">Haute</option>
          </select>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="submit"
            disabled={submitting || !form.title.trim()}
            className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 disabled:cursor-not-allowed disabled:bg-indigo-300 dark:disabled:bg-indigo-800"
          >
            {submitting ? 'Envoi…' : editing ? 'Enregistrer' : 'Créer la note'}
          </button>
        </div>
      </div>
    </form>
  )
}
