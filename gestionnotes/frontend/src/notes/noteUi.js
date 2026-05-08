export function priorityLabel(priority) {
  switch (priority) {
    case 'high':
      return 'Haute'
    case 'medium':
      return 'Moyenne'
    case 'low':
      return 'Basse'
    default:
      return priority
  }
}

export function priorityBadge(priority) {
  switch (priority) {
    case 'high':
      return 'bg-red-100 text-red-800 ring-1 ring-red-300 dark:bg-red-950 dark:text-red-200 dark:ring-red-800'
    case 'medium':
      return 'bg-amber-100 text-amber-900 ring-1 ring-amber-300 dark:bg-amber-950 dark:text-amber-100 dark:ring-amber-800'
    case 'low':
      return 'bg-emerald-100 text-emerald-900 ring-1 ring-emerald-300 dark:bg-emerald-950 dark:text-emerald-100 dark:ring-emerald-800'
    default:
      return 'bg-slate-100 text-slate-800 ring-1 ring-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-600'
  }
}

export function filterNotes(notes, { priorityFilter, search }) {
  const q = search.trim().toLowerCase()
  return notes.filter((n) => {
    if (priorityFilter !== 'all' && n.priority !== priorityFilter) {
      return false
    }
    if (!q) return true
    const title = (n.title || '').toLowerCase()
    const content = (n.content || '').toLowerCase()
    return title.includes(q) || content.includes(q)
  })
}

/** @param {'desc' | 'asc'} order */
export function sortNotesByDate(notes, order) {
  const copy = [...notes]
  copy.sort((a, b) => {
    const ta = a.created_at ? new Date(a.created_at).getTime() : 0
    const tb = b.created_at ? new Date(b.created_at).getTime() : 0
    return order === 'desc' ? tb - ta : ta - tb
  })
  return copy
}

export function noteStats(notes) {
  return {
    total: notes.length,
    low: notes.filter((n) => n.priority === 'low').length,
    medium: notes.filter((n) => n.priority === 'medium').length,
    high: notes.filter((n) => n.priority === 'high').length,
  }
}

export function duplicateTitle(originalTitle) {
  const t = String(originalTitle || '').trim()
  const suffix = ' (copie)'
  const base = t ? `${t}${suffix}` : `Nouvelle note${suffix}`
  if (base.length <= 100) {
    return base
  }
  return `${t.slice(0, 100 - suffix.length)}${suffix}`.slice(0, 100)
}

export function exportNotesJson(notes) {
  const blob = new Blob([JSON.stringify(notes, null, 2)], {
    type: 'application/json',
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `notes-export-${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  URL.revokeObjectURL(url)
}

function csvEscape(value) {
  const s = value == null ? '' : String(value)
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`
  }
  return s
}

export function exportNotesCsv(notes) {
  const header = 'title,content,priority,created_at'
  const rows = notes.map((n) =>
    [
      csvEscape(n.title),
      csvEscape(n.content),
      csvEscape(n.priority),
      csvEscape(n.created_at),
    ].join(','),
  )
  const body = [header, ...rows].join('\r\n')
  const blob = new Blob(['\ufeff', body], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `notes-export-${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
}
