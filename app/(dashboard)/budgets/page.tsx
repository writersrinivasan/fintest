'use client'

import { useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { currentMonth, monthLabel } from '@/lib/utils'
import { useBudgets } from '@/hooks/useBudgets'
import { useTransactions } from '@/hooks/useTransactions'
import MonthPicker from '@/components/MonthPicker'
import BudgetProgress from '@/components/budgets/BudgetProgress'
import BudgetForm from '@/components/budgets/BudgetForm'
import { Plus } from 'lucide-react'

export default function BudgetsPage() {
  const searchParams = useSearchParams()
  const month = searchParams.get('month') ?? currentMonth()
  const [showForm, setShowForm] = useState(false)

  const { budgets, isLoading, mutate } = useBudgets(month)
  const { transactions } = useTransactions(month, 'expense')

  const spendByCategory = transactions.reduce<Record<string, number>>((acc, t) => {
    if (t.category_id) acc[t.category_id] = (acc[t.category_id] ?? 0) + t.amount
    return acc
  }, {})

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Budgets</h1>
          <p className="text-sm text-slate-500">{monthLabel(month)}</p>
        </div>
        <div className="flex items-center gap-3">
          <MonthPicker value={month} />
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-1.5 bg-primary text-white rounded-lg px-3 py-2 text-sm font-medium hover:bg-primary/90 transition"
          >
            <Plus size={16} />
            Set budget
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-border p-6">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-12 bg-slate-100 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : budgets.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-8">
            No budgets set for this month. Add one to start tracking limits.
          </p>
        ) : (
          <div className="space-y-5">
            {budgets.map((b) => (
              <BudgetProgress
                key={b.id}
                budget={b}
                spent={spendByCategory[b.category_id] ?? 0}
                onDeleted={() => mutate()}
              />
            ))}
          </div>
        )}
      </div>

      {showForm && (
        <BudgetForm
          month={month}
          onClose={() => setShowForm(false)}
          onSaved={() => { setShowForm(false); mutate() }}
        />
      )}
    </div>
  )
}
