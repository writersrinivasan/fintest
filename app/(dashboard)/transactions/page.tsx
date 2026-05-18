'use client'

import { useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { currentMonth, monthLabel } from '@/lib/utils'
import { useTransactions } from '@/hooks/useTransactions'
import MonthPicker from '@/components/MonthPicker'
import TransactionList from '@/components/transactions/TransactionList'
import TransactionForm from '@/components/transactions/TransactionForm'
import { Plus } from 'lucide-react'

export default function TransactionsPage() {
  const searchParams = useSearchParams()
  const month = searchParams.get('month') ?? currentMonth()
  const [showForm, setShowForm] = useState(false)
  const [editTarget, setEditTarget] = useState<string | null>(null)

  const { transactions, isLoading, mutate } = useTransactions(month)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Transactions</h1>
          <p className="text-sm text-slate-500">{monthLabel(month)}</p>
        </div>
        <div className="flex items-center gap-3">
          <MonthPicker value={month} />
          <button
            onClick={() => { setEditTarget(null); setShowForm(true) }}
            className="flex items-center gap-1.5 bg-primary text-white rounded-lg px-3 py-2 text-sm font-medium hover:bg-primary/90 transition"
          >
            <Plus size={16} />
            Add
          </button>
        </div>
      </div>

      <TransactionList
        transactions={transactions}
        isLoading={isLoading}
        onEdit={(id) => { setEditTarget(id); setShowForm(true) }}
        onDeleted={() => mutate()}
      />

      {showForm && (
        <TransactionForm
          transactionId={editTarget}
          onClose={() => setShowForm(false)}
          onSaved={() => { setShowForm(false); mutate() }}
        />
      )}
    </div>
  )
}
