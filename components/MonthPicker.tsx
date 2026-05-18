'use client'

import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { getMonthOptions } from '@/lib/utils'

export default function MonthPicker({ value }: { value: string }) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set('month', e.target.value)
    router.push(`${pathname}?${params.toString()}`)
  }

  const options = getMonthOptions()

  return (
    <select
      value={value}
      onChange={handleChange}
      className="border border-border rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary text-slate-700"
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  )
}
