import { formatCurrency, formatDate } from '@/lib/utils'
import type { Transaction } from '@/types'

export default function TransactionRow({ transaction: t }: { transaction: Transaction }) {
  const isExpense = t.type === 'expense'

  return (
    <div className="flex items-center justify-between py-3 gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <span
          className="w-2.5 h-2.5 rounded-full flex-shrink-0"
          style={{ backgroundColor: t.categories?.color ?? '#94a3b8' }}
        />
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-800 truncate">
            {t.description || t.categories?.name || 'Uncategorized'}
          </p>
          <p className="text-xs text-slate-400">{formatDate(t.date)}</p>
        </div>
      </div>
      <span className={`text-sm font-semibold flex-shrink-0 ${isExpense ? 'text-rose-500' : 'text-emerald-600'}`}>
        {isExpense ? '−' : '+'}{formatCurrency(t.amount)}
      </span>
    </div>
  )
}
