import { NextResponse } from 'next/server'
import { createRouteClient } from '@/lib/supabase/server'
import { monthRange, lastNMonths } from '@/lib/utils'

export async function GET(request: Request) {
  const supabase = createRouteClient()
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const month = searchParams.get('month') ?? ''
  const { from, to } = monthRange(month)

  // All transactions for the month
  const { data: txns, error } = await supabase
    .from('transactions')
    .select('type, amount, category_id, categories(name, color)')
    .eq('user_id', session.user.id)
    .gte('date', from)
    .lte('date', to)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  let total_income = 0
  let total_expenses = 0
  const categoryMap: Record<string, { name: string; color: string; total: number }> = {}

  for (const t of txns ?? []) {
    const amt = parseFloat(String(t.amount))
    if (t.type === 'income') {
      total_income += amt
    } else {
      total_expenses += amt
      if (t.category_id) {
        const cat = t.categories as { name: string; color: string } | null
        if (!categoryMap[t.category_id]) {
          categoryMap[t.category_id] = {
            name: cat?.name ?? 'Uncategorized',
            color: cat?.color ?? '#94a3b8',
            total: 0,
          }
        }
        categoryMap[t.category_id].total += amt
      }
    }
  }

  const by_category = Object.entries(categoryMap).map(([id, v]) => ({
    category_id: id,
    category_name: v.name,
    category_color: v.color,
    total: v.total,
  })).sort((a, b) => b.total - a.total)

  // 6-month trend data
  const months = lastNMonths(6)
  const trendPromises = months.map(async (m) => {
    const { from: f, to: t } = monthRange(m)
    const { data } = await supabase
      .from('transactions')
      .select('type, amount')
      .eq('user_id', session.user.id)
      .gte('date', f)
      .lte('date', t)

    let income = 0, expenses = 0
    for (const tx of data ?? []) {
      const a = parseFloat(String(tx.amount))
      if (tx.type === 'income') income += a
      else expenses += a
    }
    return { month: m, income, expenses }
  })

  const trend = await Promise.all(trendPromises)

  return NextResponse.json({
    month,
    total_income,
    total_expenses,
    net: total_income - total_expenses,
    by_category,
    trend,
  })
}
