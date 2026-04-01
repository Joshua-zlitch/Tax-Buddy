/**
 * India income tax (progressive slabs) and GST helpers.
 * Amounts are in INR (₹).
 */

/** Clamp non-negative number; NaN becomes 0 */
export function parseAmount(value) {
  const n = typeof value === 'number' ? value : parseFloat(String(value).replace(/,/g, ''))
  if (Number.isNaN(n) || n < 0) return 0
  return n
}

/**
 * Old regime: 0–2.5L 0%, 2.5–5L 5%, 5–10L 20%, above 10L 30%
 * Returns total tax and per-slab contribution for charts.
 */
export function calculateOldRegimeTax(taxableIncome) {
  const income = Math.max(0, taxableIncome)
  // Sequential slices of income (progressive)
  const segments = [
    { name: '0 – ₹2.5L', take: 250_000, rate: 0 },
    { name: '₹2.5L – ₹5L', take: 250_000, rate: 0.05 },
    { name: '₹5L – ₹10L', take: 500_000, rate: 0.2 },
    { name: 'Above ₹10L', take: Infinity, rate: 0.3 },
  ]

  let left = income
  const breakdown = []

  for (const seg of segments) {
    const chunk = seg.take === Infinity ? left : Math.min(left, seg.take)
    const taxInSlab = chunk * seg.rate
    breakdown.push({ name: seg.name, tax: taxInSlab, rate: seg.rate })
    left -= chunk
    if (left <= 0) break
  }

  const total = breakdown.reduce((s, b) => s + b.tax, 0)
  const effectiveRate = income > 0 ? (total / income) * 100 : 0
  return { total, breakdown, effectiveRate }
}

/**
 * New regime: 0–3L 0%, 3–6L 5%, 6–9L 10%, 9–12L 15%, 12–15L 20%, above 15L 30%
 */
export function calculateNewRegimeTax(taxableIncome) {
  const income = Math.max(0, taxableIncome)
  const segments = [
    { name: '0 – ₹3L', take: 300_000, rate: 0 },
    { name: '₹3L – ₹6L', take: 300_000, rate: 0.05 },
    { name: '₹6L – ₹9L', take: 300_000, rate: 0.1 },
    { name: '₹9L – ₹12L', take: 300_000, rate: 0.15 },
    { name: '₹12L – ₹15L', take: 300_000, rate: 0.2 },
    { name: 'Above ₹15L', take: Infinity, rate: 0.3 },
  ]

  let left = income
  const breakdown = []

  for (const seg of segments) {
    const chunk = seg.take === Infinity ? left : Math.min(left, seg.take)
    const taxInSlab = chunk * seg.rate
    breakdown.push({ name: seg.name, tax: taxInSlab, rate: seg.rate })
    left -= chunk
    if (left <= 0) break
  }

  const total = breakdown.reduce((s, b) => s + b.tax, 0)
  const effectiveRate = income > 0 ? (total / income) * 100 : 0
  return { total, breakdown, effectiveRate }
}

/** Taxable income: old regime subtracts 80C deductions; new does not */
export function taxableIncomeOld(salary, deductions, exemptions) {
  return Math.max(0, parseAmount(salary) - parseAmount(deductions) - parseAmount(exemptions))
}

export function taxableIncomeNew(salary, exemptions) {
  return Math.max(0, parseAmount(salary) - parseAmount(exemptions))
}

export function computeTds(salary, mode, percent, fixed) {
  const s = parseAmount(salary)
  if (mode === 'percent') return s * (parseAmount(percent) / 100)
  return parseAmount(fixed)
}

/**
 * GST on base: total GST = base * rate/100.
 * Intra-state: CGST = SGST = 50% of total GST each.
 * Inter-state: IGST = 100% of total GST.
 */
export function calculateGstSplit(baseAmount, gstPercent, interstate) {
  const base = parseAmount(baseAmount)
  const rate = parseAmount(gstPercent)
  const totalGst = base * (rate / 100)
  if (interstate) {
    return {
      totalGst,
      cgst: 0,
      sgst: 0,
      igst: totalGst,
    }
  }
  const half = totalGst / 2
  return {
    totalGst,
    cgst: half,
    sgst: half,
    igst: 0,
  }
}

export function formatInr(n) {
  const x = parseAmount(n)
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(x))
}

export function formatPercent(n) {
  if (Number.isNaN(n)) return '0%'
  return `${n.toFixed(2)}%`
}
