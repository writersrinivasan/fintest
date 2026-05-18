'use client'

import useSWR from 'swr'
import type { Budget } from '@/types'

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export function useBudgets(month: string) {
  const { data, error, isLoading, mutate } = useSWR<Budget[]>(
    `/api/budgets?month=${month}`,
    fetcher
  )
  return { budgets: data ?? [], error, isLoading, mutate }
}
