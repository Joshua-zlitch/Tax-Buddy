/**
 * Toggle Old vs New tax regime (primary selection for detailed breakdown).
 */
export default function RegimeToggle({ value, onChange, disabled }) {
  const base =
    'flex-1 rounded-xl px-4 py-3 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:opacity-50'

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
          Regime (detail view)
        </span>
        <span
          className="inline-flex h-5 w-5 cursor-help items-center justify-center rounded-full border border-slate-300 text-xs text-slate-500 dark:border-slate-600"
          title="Old regime allows 80C deductions. New regime uses updated slabs; deductions under 80C are not applied."
        >
          ?
        </span>
      </div>
      <div className="flex gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-900/50">
        <button
          type="button"
          disabled={disabled}
          onClick={() => onChange('old')}
          className={`${base} ${
            value === 'old'
              ? 'bg-white text-indigo-700 shadow-sm dark:bg-slate-800 dark:text-indigo-300'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
          }`}
        >
          Old regime
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => onChange('new')}
          className={`${base} ${
            value === 'new'
              ? 'bg-white text-indigo-700 shadow-sm dark:bg-slate-800 dark:text-indigo-300'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
          }`}
        >
          New regime
        </button>
      </div>
    </div>
  )
}
