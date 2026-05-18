import { NextResponse } from 'next/server'
import { createRouteClient } from '@/lib/supabase/server'
import { transactionSchema } from '@/lib/validations/transaction'
import { monthRange } from '@/lib/utils'

export async function GET(request: Request) {
  const supabase = createRouteClient()
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const month = searchParams.get('month') ?? ''
  const type = searchParams.get('type')

  let query = supabase
    .from('transactions')
    .select('*, categories(name, color)')
    .eq('user_id', session.user.id)
    .order('date', { ascending: false })
    .order('created_at', { ascending: false })

  if (month) {
    const { from, to } = monthRange(month)
    query = query.gte('date', from).lte('date', to)
  }

  if (type === 'income' || type === 'expense') {
    query = query.eq('type', type)
  }

  const { data, error } = await query

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function POST(request: Request) {
  const supabase = createRouteClient()
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const parsed = transactionSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 })

  const { data, error } = await supabase
    .from('transactions')
    .insert({ ...parsed.data, user_id: session.user.id })
    .select('*, categories(name, color)')
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data, { status: 201 })
}
