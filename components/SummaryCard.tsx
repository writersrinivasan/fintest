import { cn } from '@/lib/utils'

interface Props {
  label: string
  value: string
  color?: string
}

export default function SummaryCard({ label, value, color = 'text-slate-900' }: Props) {
  return (
    <div className="bg-white rounded-2xl border border-border p-4">
      <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">{label}</p>
      <p className={cn('text-xl font-semibold mt-1 truncate', color)}>{value}</p>
    </div>
  )
}
