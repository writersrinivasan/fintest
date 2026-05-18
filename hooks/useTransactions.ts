'use client'

import useSWR from 'swr'
import type { Transaction } from '@/types'

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export function useTransactions(month: string, type?: 'income' | 'expense') {
  const params = new URLSearchParams({ month })
  if (type) params.set('type', type)

  const { data, error, isLoading, mutate } = useSWR<Transaction[]>(
    `/api/transactions?${params}`,
    fetcher
  )
  return { transactions: data ?? [], error, isLoading, mutate }
}
