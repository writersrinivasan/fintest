'use client'

import { Pencil, Trash2 } from 'lucide-react'
import { formatCurrency, formatDate } from '@/lib/utils'
import type { Transaction } from '@/types'

interface Props {
  transactions: Transaction[]
  isLoading: boolean
  onEdit: (id: string) => void
  onDeleted: () => void
}

export default function TransactionList({ transactions, isLoading, onEdit, onDeleted }: Props) {
  const handleDelete = async (id: string) => {
    if (!confirm('Delete this transaction?')) return
    await fetch(`/api/transactions/${id}`, { method: 'DELETE' })
    onDeleted()
  }

  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl border border-border p-6 space-y-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="h-10 bg-slate-100 rounded animate-pulse" />
        ))}
      </div>
    )
  }

  if (transactions.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-border p-12 text-center">
        <p className="text-slate-400 text-sm">No transactions this month. Add your first one!</p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-2xl border border-border divide-y divide-border">
      {transactions.map((t) => (
        <div key={t.id} className="flex items-center justify-between px-6 py-3 gap-4 group">
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="w-2.5 h-2.5 rounded-full flex-shrink-0"
              style={{ backgroundColor: t.categories?.color ?? '#94a3b8' }}
            />
            <div className="min-w-0">
              <p className="text-sm font-medium text-slate-800 truncate">
                {t.description || t.categories?.name || 'Uncategorized'}
              </p>
              <p className="text-xs text-slate-400">
                {t.categories?.name && t.description ? `${t.categories.name} · ` : ''}{formatDate(t.date)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 flex-shrink-0">
            <span className={`text-sm font-semibold ${t.type === 'expense' ? 'text-rose-500' : 'text-emerald-600'}`}>
              {t.type === 'expense' ? '−' : '+'}{formatCurrency(t.amount)}
            </span>
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
              <button
                onClick={() => onEdit(t.id)}
                className="p-1.5 text-slate-400 hover:text-primary rounded transition"
              >
                <Pencil size={14} />
              </button>
              <button
                onClick={() => handleDelete(t.id)}
                className="p-1.5 text-slate-400 hover:text-destructive rounded transition"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
