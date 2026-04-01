import { parseAmount } from '../utils/taxCalculations'

const SALARY_MAX = 2_00_00_000 // 2 Cr slider cap

/**
 * Annual salary (number + synced slider), deductions, exemptions, TDS.
 */
export default function IncomeInput({
  salary,
  onSalaryChange,
  deductions,
  onDeductionsChange,
  exemptions,
  onExemptionsChange,
  tdsMode,
  onTdsModeChange,
  tdsPercent,
  onTdsPercentChange,
  tdsFixed,
  onTdsFixedChange,
  errors,
}) {
  const salaryNum = parseAmount(salary)

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800/50">
      <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">
        Income & deductions
      </h2>

      <div className="space-y-5">
        <div>
          <label className="mb-1 flex items-center justify-between text-sm font-medium text-slate-700 dark:text-slate-300">
            <span>Annual salary</span>
            <span className="tabular-nums text-indigo-600 dark:text-indigo-400">
              ₹{salaryNum.toLocaleString('en-IN')}
            </span>
          </label>
          <input
            type="number"
            min={0}
            step={1000}
            value={salary === '' ? '' : salary}
            onChange={(e) => onSalaryChange(e.target.value)}
            className="mb-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-slate-900 shadow-inner focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
            placeholder="0"
          />
          <input
            type="range"
            min={0}
            max={SALARY_MAX}
            step={10000}
            value={Math.min(salaryNum, SALARY_MAX)}
            onChange={(e) => onSalaryChange(Number(e.target.value))}
            className="h-2 w-full cursor-pointer appearance-none rounded-full bg-slate-200 accent-indigo-600 dark:bg-slate-700"
          />
          <p className="mt-1 text-xs text-slate-500">Drag slider or type exact amount</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 flex items-center gap-1 text-sm font-medium text-slate-700 dark:text-slate-300">
              Deductions (80C, etc.)
              <span
                className="cursor-help text-slate-400"
                title="Applied only under the old tax regime in this calculator."
              >
                ⓘ
              </span>
            </label>
            <input
              type="number"
              min={0}
              value={deductions === '' ? '' : deductions}
              onChange={(e) => onDeductionsChange(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="mb-1 text-sm font-medium text-slate-700 dark:text-slate-300">
              Exemptions
            </label>
            <input
              type="number"
              min={0}
              value={exemptions === '' ? '' : exemptions}
              onChange={(e) => onExemptionsChange(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div className="rounded-xl border border-dashed border-slate-200 p-4 dark:border-slate-600">
          <p className="mb-2 text-sm font-medium text-slate-700 dark:text-slate-300">TDS</p>
          <div className="mb-3 flex gap-2">
            {['percent', 'fixed'].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => onTdsModeChange(m)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize ${
                  tdsMode === m
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                }`}
              >
                {m === 'percent' ? '% of salary' : 'Fixed amount'}
              </button>
            ))}
          </div>
          {tdsMode === 'percent' ? (
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={0}
                max={100}
                step={0.1}
                value={tdsPercent === '' ? '' : tdsPercent}
                onChange={(e) => onTdsPercentChange(e.target.value)}
                className="w-32 rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
              />
              <span className="text-sm text-slate-500">% of annual salary</span>
            </div>
          ) : (
            <input
              type="number"
              min={0}
              value={tdsFixed === '' ? '' : tdsFixed}
              onChange={(e) => onTdsFixedChange(e.target.value)}
              className="w-full max-w-xs rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
              placeholder="Amount in ₹"
            />
          )}
        </div>
      </div>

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
