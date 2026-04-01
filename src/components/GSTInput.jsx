import { parseAmount } from '../utils/taxCalculations'

const RATES = [5, 12, 18, 28]

/**
 * GST on purchases: base amount, rate, interstate (IGST) toggle.
 */
export default function GSTInput({
  baseAmount,
  onBaseChange,
  gstPercent,
  onGstPercentChange,
  interstate,
  onInterstateChange,
  errors,
}) {
  const base = parseAmount(baseAmount)

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800/50">
      <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">
        GST on purchases
      </h2>

      <div className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Purchase base amount (before GST)
          </label>
          <input
            type="number"
            min={0}
            value={baseAmount === '' ? '' : baseAmount}
            onChange={(e) => onBaseChange(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
            placeholder="0"
          />
          <p className="mt-1 text-xs text-slate-500">GST is computed on this taxable value</p>
        </div>

        <div>
          <span className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
            GST rate
          </span>
          <div className="flex flex-wrap gap-2">
            {RATES.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => onGstPercentChange(r)}
                className={`rounded-xl px-4 py-2 text-sm font-medium transition ${
                  gstPercent === r
                    ? 'bg-emerald-600 text-white shadow'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200'
                }`}
              >
                {r}%
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 dark:border-slate-600">
          <div>
            <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
              Inter-state supply (IGST)
            </p>
            <p className="text-xs text-slate-500">
              On: full GST as IGST. Off: split 50/50 CGST & SGST
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={interstate}
            onClick={() => onInterstateChange(!interstate)}
            className={`relative h-7 w-12 shrink-0 rounded-full transition ${
              interstate ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-600'
            }`}
          >
            <span
              className={`absolute top-1 left-1 h-5 w-5 rounded-full bg-white shadow transition ${
                interstate ? 'translate-x-5' : ''
              }`}
            />
          </button>
        </div>
      </div>

      <p className="mt-3 text-xs tabular-nums text-slate-500">
        Base entered: ₹{base.toLocaleString('en-IN')}
      </p>

      {errors?.length > 0 && (
        <div className="mt-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
          {errors.map((e) => (
            <p key={e}>{e}</p>
          ))}
        </div>
      )}
    </div>
  )
}
