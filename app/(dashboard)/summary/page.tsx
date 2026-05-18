'use client'

import { useSearchParams } from 'next/navigation'
import { currentMonth, formatCurrency, monthLabel } from '@/lib/utils'
import { useSummary } from '@/hooks/useSummary'
import MonthPicker from '@/components/MonthPicker'
import MonthlyBarChart from '@/components/charts/MonthlyBarChart'

export default function SummaryPage() {
  const searchParams = useSearchParams()
  const month = searchParams.get('month') ?? currentMonth()
  const { summary, isLoading } = useSummary(month)

  const handleExport = () => {
    window.open(`/api/export?month=${month}`, '_blank')
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Monthly Summary</h1>
          <p className="text-sm text-slate-500">{monthLabel(month)}</p>
        </div>
        <div className="flex items-center gap-3">
          <MonthPicker value={month} />
          <button
            onClick={handleExport}
            className="border border-border rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
          >
            Export CSV
          </button>
        </div>
      </div>

      {/* 6-month trend chart */}
      {summary?.trend && (
        <div className="bg-white rounded-2xl border border-border p-6">
          <h2 className="text-sm font-medium text-slate-700 mb-4">Last 6 months</h2>
          <MonthlyBarChart data={summary.trend} />
        </div>
      )}

      {/* Category breakdown */}
      <div className="bg-white rounded-2xl border border-border p-6">
        <h2 className="text-sm font-medium text-slate-700 mb-4">Expenses by category</h2>
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-8 bg-slate-100 rounded animate-pulse" />
            ))}
          </div>
        ) : !summary || summary.by_category.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-6">No expense data for this month.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-slate-500">
                <th className="pb-3 font-medium">Category</th>
                <th className="pb-3 font-medium text-right">Amount</th>
                <th className="pb-3 font-medium text-right">% of total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {summary.by_category.map((c) => (
                <tr key={c.category_id}>
                  <td className="py-3 flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                      style={{ backgroundColor: c.category_color }}
                    />
                    {c.category_name}
                  </td>
                  <td className="py-3 text-right font-medium">{formatCurrency(c.total)}</td>
                  <td className="py-3 text-right text-slate-500">
                    {summary.total_expenses > 0
                      ? `${Math.round((c.total / summary.total_expenses) * 100)}%`
                      : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-slate-200">
                <td className="pt-3 font-semibold">Total</td>
                <td className="pt-3 text-right font-semibold">{formatCurrency(summary.total_expenses)}</td>
                <td />
              </tr>
            </tfoot>
          </table>
        )}
      </div>
    </div>
  )
}
