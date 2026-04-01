import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'

const COLORS = {
  tax: '#6366f1',
  net: '#34d399',
  cgst: '#0ea5e9',
  sgst: '#8b5cf6',
  igst: '#f59e0b',
  slabs: ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#06b6d4'],
}

/**
 * Pie: tax vs net income; pie: CGST/SGST or IGST; bar: slab-wise tax.
 */
export default function Charts({
  calcMode,
  incomeTax,
  netIncome,
  gst,
  interstate,
  slabData,
}) {
  const showIncome = calcMode === 'income' || calcMode === 'both'
  const showGst = calcMode === 'gst' || calcMode === 'both'

  const taxNetData = [
    { name: 'Income tax', value: Math.max(0, incomeTax) },
    { name: 'Net after tax', value: Math.max(0, netIncome) },
  ]

  const gstPieData = interstate
    ? [{ name: 'IGST', value: Math.max(0, gst.igst) }]
    : [
        { name: 'CGST', value: Math.max(0, gst.cgst) },
        { name: 'SGST', value: Math.max(0, gst.sgst) },
      ]

  const barData = (slabData || [])
    .filter((s) => s.tax > 0.5)
    .map((s) => ({ name: s.name, tax: Math.round(s.tax) }))

  return (
    <div className="space-y-6">
      {showIncome && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800/50">
          <h3 className="mb-2 text-center text-sm font-semibold text-slate-800 dark:text-slate-100">
            Tax vs net income
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={taxNetData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={90}
                  paddingAngle={2}
                  label={({ name, percent }) =>
                    `${name}: ${(percent * 100).toFixed(0)}%`
                  }
                >
                  <Cell fill={COLORS.tax} />
                  <Cell fill={COLORS.net} />
                </Pie>
                <Tooltip
                  formatter={(v) =>
                    `₹${Number(v).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`
                  }
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {showGst && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800/50">
          <h3 className="mb-2 text-center text-sm font-semibold text-slate-800 dark:text-slate-100">
            {interstate ? 'IGST (inter-state)' : 'CGST vs SGST'}
          </h3>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={gstPieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={75}
                  label={({ name, percent }) =>
                    `${name}: ${(percent * 100).toFixed(0)}%`
                  }
                >
                  {gstPieData.map((_, i) => (
                    <Cell
                      key={i}
                      fill={
                        interstate
                          ? COLORS.igst
                          : i === 0
                            ? COLORS.cgst
                            : COLORS.sgst
                      }
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(v) =>
                    `₹${Number(v).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`
                  }
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {showIncome && barData.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800/50">
          <h3 className="mb-2 text-center text-sm font-semibold text-slate-800 dark:text-slate-100">
            Slab-wise tax contribution
          </h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 8, right: 8, left: 8, bottom: 48 }}>
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 10 }}
                  interval={0}
                  angle={-25}
                  textAnchor="end"
                  height={60}
                />
                <YAxis
                  tickFormatter={(v) =>
                    `₹${(v / 1000).toFixed(0)}k`
                  }
                />
                <Tooltip
                  formatter={(v) =>
                    `₹${Number(v).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`
                  }
                />
                <Bar dataKey="tax" name="Tax" radius={[4, 4, 0, 0]}>
                  {barData.map((_, i) => (
                    <Cell key={i} fill={COLORS.slabs[i % COLORS.slabs.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  )
}
