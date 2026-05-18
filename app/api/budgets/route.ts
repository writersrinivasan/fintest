import { NextResponse } from 'next/server'
import { createRouteClient } from '@/lib/supabase/server'
import { budgetSchema } from '@/lib/validations/budget'

export async function GET(request: Request) {
  const supabase = createRouteClient()
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const month = searchParams.get('month')

  let query = supabase
    .from('budgets')
    .select('*, categories(name, color)')
    .eq('user_id', session.user.id)

  if (month) query = query.eq('month', month)

  const { data, error } = await query.order('created_at')

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function POST(request: Request) {
  const supabase = createRouteClient()
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const parsed = budgetSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 })

  const { data, error } = await supabase
    .from('budgets')
    .upsert(
      { ...parsed.data, user_id: session.user.id },
      { onConflict: 'user_id,category_id,month' }
    )
    .select('*, categories(name, color)')
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data, { status: 201 })
}
