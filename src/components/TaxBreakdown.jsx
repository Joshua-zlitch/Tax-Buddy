import { formatInr, formatPercent } from '../utils/taxCalculations'

/**
 * Detailed income tax + GST breakdown, regime comparison, net income.
 */
export default function TaxBreakdown({
  calcMode,
  primaryRegime,
  taxableOld,
  taxableNew,
  oldTax,
  newTax,
  tds,
  salary,
  gst,
  betterRegime,
}) {
  const showIncome = calcMode === 'income' || calcMode === 'both'
  const showGst = calcMode === 'gst' || calcMode === 'both'

  const primary = primaryRegime === 'old' ? oldTax : newTax
  const taxablePrimary = primaryRegime === 'old' ? taxableOld : taxableNew
  const incomeTaxPrimary = primary.total
  const netAfterTax =
    parseAmountSafe(salary) - incomeTaxPrimary - parseAmountSafe(tds)

  return (
    <div className="space-y-6">
      {showIncome && (
        <>
          <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-indigo-50/80 to-white p-5 dark:border-slate-700 dark:from-indigo-950/40 dark:to-slate-800/50">
            <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">
              Regime comparison
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              <RegimeCard
                title="Old regime"
                taxable={taxableOld}
                result={oldTax}
                highlight={betterRegime === 'old'}
                badge={betterRegime === 'old' ? 'Lower tax' : null}
              />
              <RegimeCard
                title="New regime"
                taxable={taxableNew}
                result={newTax}
                highlight={betterRegime === 'new'}
                badge={betterRegime === 'new' ? 'Lower tax' : null}
              />
            </div>
            {betterRegime === 'tie' && (
              <p className="mt-3 text-center text-sm text-slate-600 dark:text-slate-400">
                Both regimes yield the same tax for these inputs.
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800/50">
            <h2 className="mb-3 text-lg font-semibold text-slate-900 dark:text-white">
              Summary ({primaryRegime === 'old' ? 'Old' : 'New'} regime detail)
            </h2>
            <dl className="grid gap-3 sm:grid-cols-2">
              <Row label="Taxable income" value={formatInr(taxablePrimary)} />
              <Row label="Income tax" value={formatInr(incomeTaxPrimary)} />
              <Row label="Effective tax rate" value={formatPercent(primary.effectiveRate)} />
              <Row label="TDS (assumed)" value={formatInr(tds)} />
              <Row
                label="Net income after tax"
                value={formatInr(netAfterTax)}
                emphasize
              />
            </dl>
          </div>
        </>
      )}

      {showGst && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800/50">
          <h2 className="mb-3 text-lg font-semibold text-slate-900 dark:text-white">
            GST breakdown
          </h2>
          <dl className="grid gap-3 sm:grid-cols-2">
            <Row label="Total GST" value={formatInr(gst.totalGst)} />
            {gst.igst > 0 ? (
              <Row label="IGST (100%)" value={formatInr(gst.igst)} />
            ) : (
              <>
                <Row label="CGST (50%)" value={formatInr(gst.cgst)} />
                <Row label="SGST (50%)" value={formatInr(gst.sgst)} />
              </>
            )}
          </dl>
        </div>
      )}
    </div>
  )
}

function parseAmountSafe(v) {
  const n = typeof v === 'number' ? v : parseFloat(String(v))
  return Number.isNaN(n) || n < 0 ? 0 : n
}

function RegimeCard({ title, taxable, result, highlight, badge }) {
  return (
    <div
      className={`rounded-xl border p-4 transition ${
        highlight
          ? 'border-emerald-500 bg-emerald-50/80 ring-2 ring-emerald-500/30 dark:bg-emerald-950/30'
          : 'border-slate-200 bg-white dark:border-slate-600 dark:bg-slate-900/40'
      }`}
    >
      <div className="mb-2 flex items-center justify-between">
        <h3 className="font-semibold text-slate-900 dark:text-white">{title}</h3>
        {badge && (
          <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-xs font-medium text-white">
            {badge}
          </span>
        )}
      </div>
      <dl className="space-y-2 text-sm">
        <Row label="Taxable income" value={formatInr(taxable)} />
        <Row label="Total tax" value={formatInr(result.total)} />
        <Row label="Effective rate" value={formatPercent(result.effectiveRate)} />
      </dl>
    </div>
  )
}

function Row({ label, value, emphasize }) {
  return (
    <div
      className={`flex justify-between gap-4 border-b border-slate-100 pb-2 last:border-0 dark:border-slate-700 ${
        emphasize ? 'text-base font-semibold text-indigo-700 dark:text-indigo-300' : ''
      }`}
    >
      <dt className="text-slate-600 dark:text-slate-400">{label}</dt>
      <dd className="tabular-nums text-slate-900 dark:text-white">{value}</dd>
    </div>
  )
}
