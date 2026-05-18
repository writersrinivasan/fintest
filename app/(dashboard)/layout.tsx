import { redirect } from 'next/navigation'
import { createServerClient } from '@/lib/supabase/server'
import Sidebar from '@/components/Sidebar'
import MobileNav from '@/components/MobileNav'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = createServerClient()
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) redirect('/login')

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar userEmail={session.user.email ?? ''} />
      <main className="flex-1 md:ml-60 pb-20 md:pb-0">
        <div className="max-w-3xl mx-auto px-4 py-8">{children}</div>
      </main>
      <MobileNav />
    </div>
  )
}
