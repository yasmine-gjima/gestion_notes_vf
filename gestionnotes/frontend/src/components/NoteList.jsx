import NoteItem from './NoteItem'

export default function NoteList({ notes, onEdit, onRequestDelete, onDuplicate }) {
  if (!notes.length) {
    return (
      <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-600 dark:bg-slate-900/60 dark:text-slate-400">
        Aucune note ne correspond à vos critères. Ajustez la recherche ou créez une note.
      </p>
    )
  }

  return (
    <ul className="grid gap-4">
      {notes.map((note) => (
        <li key={note.id}>
          <NoteItem
            note={note}
            onEdit={onEdit}
            onRequestDelete={onRequestDelete}
            onDuplicate={onDuplicate}
          />
        </li>
      ))}
    </ul>
  )
}
