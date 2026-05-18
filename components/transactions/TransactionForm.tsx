'use client'

import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { X } from 'lucide-react'
import { transactionSchema, type TransactionInput } from '@/lib/validations/transaction'
import { useCategories } from '@/hooks/useCategories'
import { format } from 'date-fns'

interface Props {
  transactionId?: string | null
  onClose: () => void
  onSaved: () => void
}

export default function TransactionForm({ transactionId, onClose, onSaved }: Props) {
  const { categories } = useCategories()
  const [loading, setLoading] = useState(false)
  const [serverError, setServerError] = useState('')

  const { register, handleSubmit, reset, formState: { errors }, watch, setValue } = useForm<TransactionInput>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      type: 'expense',
      date: format(new Date(), 'yyyy-MM-dd'),
    },
  })

  const type = watch('type')

  useEffect(() => {
    if (!transactionId) return
    fetch(`/api/transactions/${transactionId}`)
      .then((r) => r.json())
      .then((t) => reset({
        type: t.type,
        amount: parseFloat(t.amount),
        category_id: t.category_id ?? undefined,
        date: t.date,
        description: t.description ?? '',
      }))
  }, [transactionId, reset])

  const onSubmit = async (data: TransactionInput) => {
    setLoading(true)
    setServerError('')
    const url = transactionId ? `/api/transactions/${transactionId}` : '/api/transactions'
    const method = transactionId ? 'PATCH' : 'POST'
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    if (!res.ok) {
      const err = await res.json()
      setServerError(err.error?.message ?? 'Something went wrong')
      setLoading(false)
      return
    }
    onSaved()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/30 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
        <div className="flex items-center justify-between p-6 border-b border-border">
          <h2 className="font-semibold text-slate-900">
            {transactionId ? 'Edit transaction' : 'Add transaction'}
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
          {/* Type toggle */}
          <div className="flex rounded-lg border border-border overflow-hidden">
            {(['expense', 'income'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setValue('type', t)}
                className={`flex-1 py-2 text-sm font-medium transition capitalize ${
                  type === t ? 'bg-primary text-white' : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Amount */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Amount</label>
            <input
              {...register('amount', { valueAsNumber: true })}
              type="number"
              step="0.01"
              min="0.01"
              placeholder="0.00"
              className="w-full border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
            {errors.amount && <p className="text-destructive text-xs mt-1">{errors.amount.message}</p>}
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
            <select
              {...register('category_id')}
              className="w-full border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary bg-white"
            >
              <option value="">— No category —</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.icon ? `${c.icon} ` : ''}{c.name}</option>
              ))}
            </select>
          </div>

          {/* Date */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
            <input
              {...register('date')}
              type="date"
              className="w-full border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
            {errors.date && <p className="text-destructive text-xs mt-1">{errors.date.message}</p>}
          </div>

          {/* Note */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Note (optional)</label>
            <input
              {...register('description')}
              type="text"
              placeholder="e.g. Grocery run"
              className="w-full border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          {serverError && (
            <p className="text-destructive text-sm bg-destructive/10 rounded-lg px-3 py-2">{serverError}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary text-white rounded-lg px-4 py-2.5 text-sm font-medium hover:bg-primary/90 transition disabled:opacity-50"
          >
            {loading ? 'Saving…' : transactionId ? 'Save changes' : 'Add transaction'}
          </button>
        </form>
      </div>
    </div>
  )
}
