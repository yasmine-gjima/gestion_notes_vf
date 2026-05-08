export default function ToastStack({ toasts, onDismiss }) {
  if (!toasts.length) return null

  return (
    <div
      className="fixed bottom-4 right-4 z-50 flex max-w-sm flex-col gap-2 sm:left-auto sm:right-4 sm:w-full sm:max-w-sm"
      role="status"
      aria-live="polite"
    >
      {toasts.map((t) => (
        <button
          type="button"
          key={t.id}
          onClick={() => onDismiss(t.id)}
          className={`rounded-xl px-4 py-3 text-left text-sm shadow-lg ring-1 transition hover:opacity-95 ${toneClasses(t.type)}`}
        >
          {t.message}
        </button>
      ))}
    </div>
  )
}

function toneClasses(type) {
  switch (type) {
    case 'success':
      return 'bg-emerald-50 text-emerald-900 ring-emerald-200 dark:bg-emerald-950 dark:text-emerald-100 dark:ring-emerald-800'
    case 'error':
      return 'bg-red-50 text-red-900 ring-red-200 dark:bg-red-950 dark:text-red-100 dark:ring-red-800'
    default:
      return 'bg-slate-50 text-slate-900 ring-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:ring-slate-600'
  }
}
