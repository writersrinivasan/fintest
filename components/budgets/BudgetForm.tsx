'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { X } from 'lucide-react'
import { budgetSchema, type BudgetInput } from '@/lib/validations/budget'
import { useCategories } from '@/hooks/useCategories'

interface Props {
  month: string
  onClose: () => void
  onSaved: () => void
}

export default function BudgetForm({ month, onClose, onSaved }: Props) {
  const { categories } = useCategories()
  const [loading, setLoading] = useState(false)
  const [serverError, setServerError] = useState('')

  const { register, handleSubmit, formState: { errors } } = useForm<BudgetInput>({
    resolver: zodResolver(budgetSchema),
    defaultValues: { month },
  })

  const onSubmit = async (data: BudgetInput) => {
    setLoading(true)
    setServerError('')
    const res = await fetch('/api/budgets', {
      method: 'POST',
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
          <h2 className="font-semibold text-slate-900">Set budget limit</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
          <input type="hidden" {...register('month')} />

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
            <select
              {...register('category_id')}
              className="w-full border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary bg-white"
            >
              <option value="">Select a category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.icon ? `${c.icon} ` : ''}{c.name}</option>
              ))}
            </select>
            {errors.category_id && <p className="text-destructive text-xs mt-1">{errors.category_id.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Monthly limit ($)</label>
            <input
              {...register('limit_amount', { valueAsNumber: true })}
              type="number"
              step="0.01"
              min="1"
              placeholder="500.00"
              className="w-full border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
            {errors.limit_amount && <p className="text-destructive text-xs mt-1">{errors.limit_amount.message}</p>}
          </div>

          {serverError && (
            <p className="text-destructive text-sm bg-destructive/10 rounded-lg px-3 py-2">{serverError}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary text-white rounded-lg px-4 py-2.5 text-sm font-medium hover:bg-primary/90 transition disabled:opacity-50"
          >
            {loading ? 'Saving…' : 'Set budget'}
          </button>
        </form>
      </div>
    </div>
  )
}
