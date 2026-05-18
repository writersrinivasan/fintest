import { NextResponse } from 'next/server'
import { createRouteClient } from '@/lib/supabase/server'
import { categorySchema } from '@/lib/validations/category'
import { DEFAULT_CATEGORIES } from '@/db/seed-categories'

export async function GET() {
  const supabase = createRouteClient()
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('user_id', session.user.id)
    .order('name')

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function POST(request: Request) {
  const supabase = createRouteClient()
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()

  // Seed default categories on first call with { seed: true }
  if (body.seed === true) {
    const rows = DEFAULT_CATEGORIES.map((c) => ({ ...c, user_id: session.user.id }))
    const { data, error } = await supabase.from('categories').insert(rows).select()
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json(data, { status: 201 })
  }

  const parsed = categorySchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 })
  }

  const { data, error } = await supabase
    .from('categories')
    .insert({ ...parsed.data, user_id: session.user.id })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data, { status: 201 })
}
