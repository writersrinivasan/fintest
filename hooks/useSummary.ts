'use client'

import useSWR from 'swr'
import type { MonthlySummary } from '@/types'

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export function useSummary(month: string) {
  const { data, error, isLoading, mutate } = useSWR<MonthlySummary>(
    `/api/summary?month=${month}`,
    fetcher
  )
  return { summary: data ?? null, error, isLoading, mutate }
}
