import { NextResponse } from 'next/server'
import { createRouteClient } from '@/lib/supabase/server'
import { monthRange } from '@/lib/utils'

export async function GET(request: Request) {
  const supabase = createRouteClient()
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const month = searchParams.get('month') ?? ''
  const { from, to } = monthRange(month)

  const { data, error } = await supabase
    .from('transactions')
    .select('date, type, amount, description, categories(name)')
    .eq('user_id', session.user.id)
    .gte('date', from)
    .lte('date', to)
    .order('date', { ascending: false })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  const rows = [
    ['Date', 'Type', 'Amount', 'Category', 'Description'],
    ...(data ?? []).map((t) => [
      t.date,
      t.type,
      t.amount,
      (t.categories as { name: string } | null)?.name ?? '',
      t.description ?? '',
    ]),
  ]

  const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n')

  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': `attachment; filename="fintrack-${month}.csv"`,
    },
  })
}
