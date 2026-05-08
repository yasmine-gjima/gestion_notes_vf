import { priorityBadge, priorityLabel } from '../notes/noteUi'

export default function NoteItem({ note, onEdit, onRequestDelete, onDuplicate }) {
  return (
    <article className="group flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:border-slate-300 hover:shadow-md dark:border-slate-700 dark:bg-slate-900/80 dark:hover:border-slate-600 md:flex-row md:items-start md:justify-between">
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="truncate text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            {note.title}
          </h3>
          <span
            className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${priorityBadge(note.priority)}`}
          >
            {priorityLabel(note.priority)}
          </span>
        </div>
        {note.content ? (
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {note.content}
          </p>
        ) : (
          <p className="text-sm italic text-slate-400 dark:text-slate-500">Pas de contenu</p>
        )}
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
          <span>
            Créée le{' '}
            <time dateTime={note.created_at}>
              {note.created_at_formatted || note.created_at}
            </time>
          </span>
          {note.updated_at && note.updated_at !== note.created_at && (
            <span>
              Modifiée le{' '}
              <time dateTime={note.updated_at}>
                {new Date(note.updated_at).toLocaleDateString('fr-FR', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
              </time>
            </span>
          )}
        </div>
      </div>
      <div className="flex shrink-0 flex-wrap gap-2 md:flex-col md:items-stretch">
        <button
          type="button"
          onClick={() => onEdit(note)}
          className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
        >
          Modifier
        </button>
        <button
          type="button"
          onClick={() => onDuplicate(note)}
          className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-sm font-medium text-indigo-800 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950 dark:text-indigo-100 dark:hover:bg-indigo-900"
        >
          Dupliquer
        </button>
        <button
          type="button"
          onClick={() => onRequestDelete(note)}
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-800 hover:bg-red-100 dark:border-red-900 dark:bg-red-950 dark:text-red-100 dark:hover:bg-red-900"
        >
          Supprimer
        </button>
      </div>
    </article>
  )
}
