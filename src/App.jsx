import { useMemo, useState, useCallback, lazy, Suspense } from 'react'
import IncomeInput from './components/IncomeInput'
import GSTInput from './components/GSTInput'
import TaxBreakdown from './components/TaxBreakdown'
import RegimeToggle from './components/RegimeToggle'

const Charts = lazy(() => import('./components/Charts'))
import {
  calculateOldRegimeTax,
  calculateNewRegimeTax,
  taxableIncomeOld,
  taxableIncomeNew,
  computeTds,
  calculateGstSplit,
  parseAmount,
} from './utils/taxCalculations'

const STORAGE_KEY = 'tax-calc-dashboard-v1'

const defaultState = () => ({
  annualSalary: 1200000,
  deductions: 150000,
  exemptions: 0,
  tdsMode: 'percent',
  tdsPercent: 10,
  tdsFixed: 0,
  gstBase: 100000,
  gstPercent: 18,
  interstate: false,
  primaryRegime: 'old',
  calcMode: 'both',
})

function validateIncome(salary, deductions, exemptions, tdsMode, tdsPercent, tdsFixed) {
  const errs = []
  if (salary < 0) errs.push('Salary cannot be negative.')
  if (deductions < 0) errs.push('Deductions cannot be negative.')
  if (exemptions < 0) errs.push('Exemptions cannot be negative.')
  if (tdsMode === 'percent') {
    if (tdsPercent < 0 || tdsPercent > 100) errs.push('TDS % must be between 0 and 100.')
  } else if (tdsFixed < 0) errs.push('TDS amount cannot be negative.')
  return errs
}

function validateGst(base, rate) {
  const errs = []
  if (base < 0) errs.push('GST base amount cannot be negative.')
  if (rate < 0 || rate > 100) errs.push('GST rate must be between 0 and 100.')
  return errs
}

/** Which regime yields lower income tax (for highlight). */
function pickBetterRegime(oldTotal, newTotal) {
  const d = oldTotal - newTotal
  if (Math.abs(d) < 1) return 'tie'
  return d < 0 ? 'new' : 'old'
}

export default function App() {
  const [annualSalary, setAnnualSalary] = useState(defaultState().annualSalary)
  const [deductions, setDeductions] = useState(defaultState().deductions)
  const [exemptions, setExemptions] = useState(defaultState().exemptions)
  const [tdsMode, setTdsMode] = useState(defaultState().tdsMode)
  const [tdsPercent, setTdsPercent] = useState(defaultState().tdsPercent)
  const [tdsFixed, setTdsFixed] = useState(defaultState().tdsFixed)
  const [gstBase, setGstBase] = useState(defaultState().gstBase)
  const [gstPercent, setGstPercent] = useState(defaultState().gstPercent)
  const [interstate, setInterstate] = useState(defaultState().interstate)
  const [primaryRegime, setPrimaryRegime] = useState(defaultState().primaryRegime)
  const [calcMode, setCalcMode] = useState(defaultState().calcMode)
  const [saveMessage, setSaveMessage] = useState('')

  const salaryN = parseAmount(annualSalary)
  const dedN = parseAmount(deductions)
  const exN = parseAmount(exemptions)

  const incomeErrors = useMemo(
    () =>
      validateIncome(
        salaryN,
        dedN,
        exN,
        tdsMode,
        parseAmount(tdsPercent),
        parseAmount(tdsFixed),
      ),
    [salaryN, dedN, exN, tdsMode, tdsPercent, tdsFixed],
  )

  const gstErrors = useMemo(
    () => validateGst(parseAmount(gstBase), parseAmount(gstPercent)),
    [gstBase, gstPercent],
  )

  const taxableOld = taxableIncomeOld(annualSalary, deductions, exemptions)
  const taxableNew = taxableIncomeNew(annualSalary, exemptions)
  const oldTax = useMemo(() => calculateOldRegimeTax(taxableOld), [taxableOld])
  const newTax = useMemo(() => calculateNewRegimeTax(taxableNew), [taxableNew])
  const betterRegime = pickBetterRegime(oldTax.total, newTax.total)

  const tds = computeTds(annualSalary, tdsMode, tdsPercent, tdsFixed)
  const primaryResult = primaryRegime === 'old' ? oldTax : newTax
  const netIncome = Math.max(0, salaryN - primaryResult.total - tds)

  const gst = useMemo(
    () => calculateGstSplit(gstBase, gstPercent, interstate),
    [gstBase, gstPercent, interstate],
  )

  const slabData =
    primaryRegime === 'old' ? oldTax.breakdown : newTax.breakdown

  const snapshot = useCallback(
    () => ({
      version: 1,
      savedAt: new Date().toISOString(),
      annualSalary,
      deductions,
      exemptions,
      tdsMode,
      tdsPercent,
      tdsFixed,
      gstBase,
      gstPercent,
      interstate,
      primaryRegime,
      calcMode,
    }),
    [
      annualSalary,
      deductions,
      exemptions,
      tdsMode,
      tdsPercent,
      tdsFixed,
      gstBase,
      gstPercent,
      interstate,
      primaryRegime,
      calcMode,
    ],
  )

  const saveCalculation = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      const list = raw ? JSON.parse(raw) : []
      list.unshift(snapshot())
      const trimmed = list.slice(0, 20)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed))
      setSaveMessage('Saved to this browser.')
      setTimeout(() => setSaveMessage(''), 3000)
    } catch {
      setSaveMessage('Could not save (storage blocked or full).')
      setTimeout(() => setSaveMessage(''), 4000)
    }
  }

  const loadLatest = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (!raw) return
      const list = JSON.parse(raw)
      const latest = list[0]
      if (!latest) return
      setAnnualSalary(latest.annualSalary ?? defaultState().annualSalary)
      setDeductions(latest.deductions ?? defaultState().deductions)
      setExemptions(latest.exemptions ?? 0)
      setTdsMode(latest.tdsMode ?? 'percent')
      setTdsPercent(latest.tdsPercent ?? 10)
      setTdsFixed(latest.tdsFixed ?? 0)
      setGstBase(latest.gstBase ?? 100000)
      setGstPercent(latest.gstPercent ?? 18)
      setInterstate(!!latest.interstate)
      setPrimaryRegime(latest.primaryRegime === 'new' ? 'new' : 'old')
      setCalcMode(latest.calcMode ?? 'both')
      setSaveMessage('Loaded latest save.')
      setTimeout(() => setSaveMessage(''), 2500)
    } catch {
      setSaveMessage('Could not load saves.')
    }
  }

  const modePill = (mode, label) => (
    <button
      type="button"
      onClick={() => setCalcMode(mode)}
      className={`rounded-full px-4 py-2 text-sm font-medium transition ${
        calcMode === mode
          ? 'bg-indigo-600 text-white shadow-md'
          : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200'
      }`}
    >
      {label}
    </button>
  )

  const hasBlockingErrors =
    ((calcMode === 'income' || calcMode === 'both') && incomeErrors.length > 0) ||
    ((calcMode === 'gst' || calcMode === 'both') && gstErrors.length > 0)

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 text-slate-900 dark:from-slate-950 dark:to-slate-900 dark:text-slate-100">
      <header className="border-b border-slate-200/80 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-900/80">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              Tax Calculator
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              India income tax (old vs new) and GST — estimates only, not legal advice.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={saveCalculation}
              className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow hover:bg-indigo-500"
            >
              Save calculation
            </button>
            <button
              type="button"
              onClick={loadLatest}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
            >
              Load latest
            </button>
            {saveMessage && (
              <span className="text-sm text-emerald-600 dark:text-emerald-400">{saveMessage}</span>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-8 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800/40 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">What to calculate</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {modePill('income', 'Income tax')}
              {modePill('gst', 'GST')}
              {modePill('both', 'Both')}
            </div>
          </div>
          {(calcMode === 'income' || calcMode === 'both') && (
            <RegimeToggle
              value={primaryRegime}
              onChange={setPrimaryRegime}
              disabled={false}
            />
          )}
        </div>

        <SlabReferenceAccordion />

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            {(calcMode === 'income' || calcMode === 'both') && (
              <IncomeInput
                salary={annualSalary}
                onSalaryChange={setAnnualSalary}
                deductions={deductions}
                onDeductionsChange={setDeductions}
                exemptions={exemptions}
                onExemptionsChange={setExemptions}
                tdsMode={tdsMode}
                onTdsModeChange={setTdsMode}
                tdsPercent={tdsPercent}
                onTdsPercentChange={setTdsPercent}
                tdsFixed={tdsFixed}
                onTdsFixedChange={setTdsFixed}
                errors={incomeErrors}
              />
            )}
            {(calcMode === 'gst' || calcMode === 'both') && (
              <GSTInput
                baseAmount={gstBase}
                onBaseChange={setGstBase}
                gstPercent={gstPercent}
                onGstPercentChange={setGstPercent}
                interstate={interstate}
                onInterstateChange={setInterstate}
                errors={gstErrors}
              />
            )}
          </div>

          <div className="space-y-8 lg:col-span-7">
            {!hasBlockingErrors ? (
              <>
                <TaxBreakdown
                  calcMode={calcMode}
                  primaryRegime={primaryRegime}
                  taxableOld={taxableOld}
                  taxableNew={taxableNew}
                  oldTax={oldTax}
                  newTax={newTax}
                  tds={tds}
                  salary={salaryN}
                  gst={gst}
                  betterRegime={betterRegime}
                />
                <Suspense
                  fallback={
                    <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-800/50">
                      Loading charts…
                    </div>
                  }
                >
                  <Charts
                    calcMode={calcMode}
                    incomeTax={primaryResult.total}
                    netIncome={netIncome}
                    gst={gst}
                    interstate={interstate}
                    slabData={slabData}
                  />
                </Suspense>
              </>
            ) : (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                <p className="font-medium">Fix the highlighted inputs to see results.</p>
                <ul className="mt-2 list-inside list-disc text-sm">
                  {[...incomeErrors, ...gstErrors].map((e) => (
                    <li key={e}>{e}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-200 py-6 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-500">
        Educational tool — verify with a qualified tax professional before filing.
      </footer>
    </div>
  )
}

/** Collapsible slab reference with native tooltips on row hover */
function SlabReferenceAccordion() {
  const [open, setOpen] = useState(false)
  return (
    <div className="mb-8 rounded-2xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800/50">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-semibold text-slate-800 dark:text-slate-100"
      >
        Slab reference (hover rows for rates)
        <span className="text-slate-400">{open ? '−' : '+'}</span>
      </button>
      {open && (
        <div className="grid gap-6 border-t border-slate-100 px-5 pb-5 pt-4 md:grid-cols-2 dark:border-slate-700">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
              Old regime
            </p>
            <table className="w-full text-left text-xs">
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {[
                  ['0 – ₹2.5L', '0%', 'No tax on first ₹2.5 lakh'],
                  ['₹2.5L – ₹5L', '5%', 'On income in this bracket'],
                  ['₹5L – ₹10L', '20%', 'On income in this bracket'],
                  ['Above ₹10L', '30%', 'On income above ₹10 lakh'],
                ].map(([range, rate, tip]) => (
                  <tr key={range} title={tip}>
                    <td className="py-2 pr-2">{range}</td>
                    <td className="py-2 font-mono text-indigo-600 dark:text-indigo-400">{rate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-emerald-600 dark:text-emerald-400">
              New regime
            </p>
            <table className="w-full text-left text-xs">
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {[
                  ['0 – ₹3L', '0%'],
                  ['₹3L – ₹6L', '5%'],
                  ['₹6L – ₹9L', '10%'],
                  ['₹9L – ₹12L', '15%'],
                  ['₹12L – ₹15L', '20%'],
                  ['Above ₹15L', '30%'],
                ].map(([range, rate]) => (
                  <tr key={range} title={`Marginal rate ${rate} on slice in this range`}>
                    <td className="py-2 pr-2">{range}</td>
                    <td className="py-2 font-mono text-emerald-600 dark:text-emerald-400">{rate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
