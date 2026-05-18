'use client'

import { useSearchParams } from 'next/navigation'
import { currentMonth, formatCurrency, monthLabel } from '@/lib/utils'
import { useSummary } from '@/hooks/useSummary'
import { useTransactions } from '@/hooks/useTransactions'
import MonthPicker from '@/components/MonthPicker'
import SpendingDonut from '@/components/charts/SpendingDonut'
import TransactionRow from '@/components/transactions/TransactionRow'
import SummaryCard from '@/components/SummaryCard'

export default function DashboardPage() {
  const searchParams = useSearchParams()
  const month = searchParams.get('month') ?? currentMonth()
  const { summary, isLoading } = useSummary(month)
  const { transactions } = useTransactions(month)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Dashboard</h1>
          <p className="text-sm text-slate-500">{monthLabel(month)}</p>
        </div>
        <MonthPicker value={month} />
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4">
        <SummaryCard
          label="Income"
          value={isLoading ? '—' : formatCurrency(summary?.total_income ?? 0)}
          color="text-emerald-600"
        />
        <SummaryCard
          label="Expenses"
          value={isLoading ? '—' : formatCurrency(summary?.total_expenses ?? 0)}
          color="text-rose-500"
        />
        <SummaryCard
          label="Net"
          value={isLoading ? '—' : formatCurrency(summary?.net ?? 0)}
          color={(summary?.net ?? 0) >= 0 ? 'text-emerald-600' : 'text-rose-500'}
        />
      </div>

      {/* Spending donut */}
      {summary?.by_category && summary.by_category.length > 0 && (
        <div className="bg-white rounded-2xl border border-border p-6">
          <h2 className="text-sm font-medium text-slate-700 mb-4">Spending by category</h2>
          <SpendingDonut data={summary.by_category} />
        </div>
      )}

      {/* Recent transactions */}
      <div className="bg-white rounded-2xl border border-border p-6">
        <h2 className="text-sm font-medium text-slate-700 mb-4">Recent transactions</h2>
        {transactions.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-8">
            No transactions yet. Add your first one!
          </p>
        ) : (
          <div className="divide-y divide-border">
            {transactions.slice(0, 10).map((t) => (
              <TransactionRow key={t.id} transaction={t} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
