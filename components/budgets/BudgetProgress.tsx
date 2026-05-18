'use client'

import { Trash2 } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'
import type { Budget } from '@/types'

interface Props {
  budget: Budget
  spent: number
  onDeleted: () => void
}

export default function BudgetProgress({ budget, spent, onDeleted }: Props) {
  const limit = Number(budget.limit_amount)
  const pct = limit > 0 ? Math.min((spent / limit) * 100, 100) : 0
  const isOver = spent > limit

  const handleDelete = async () => {
    if (!confirm('Remove this budget?')) return
    await fetch(`/api/budgets/${budget.id}`, { method: 'DELETE' })
    onDeleted()
  }

  return (
    <div className="group">
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-2">
          <span
            className="w-2.5 h-2.5 rounded-full flex-shrink-0"
            style={{ backgroundColor: budget.categories?.color ?? '#94a3b8' }}
          />
          <span className="text-sm font-medium text-slate-700">{budget.categories?.name ?? 'Category'}</span>
        </div>
        <div className="flex items-center gap-3">
          <span className={`text-sm font-medium ${isOver ? 'text-rose-500' : 'text-slate-600'}`}>
            {formatCurrency(spent)} / {formatCurrency(limit)}
          </span>
          <button
            onClick={handleDelete}
            className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-destructive transition p-1"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${isOver ? 'bg-rose-500' : 'bg-primary'}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      {isOver && (
        <p className="text-xs text-rose-500 mt-1">
          Over budget by {formatCurrency(spent - limit)}
        </p>
      )}
    </div>
  )
}
