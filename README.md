# FinTrack — Personal Finance Tracker

A minimal, clean personal finance web app built with Next.js 14, Supabase, and Tailwind CSS.

## Features

- Email/password authentication
- Income & expense tracking
- Budget categories with monthly limits
- Dashboard with spending donut chart
- 6-month trend bar chart
- Monthly summary with CSV export
- Responsive mobile-first UI

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 14 (App Router) |
| Auth + DB | Supabase (PostgreSQL) |
| ORM | Drizzle ORM |
| Styling | Tailwind CSS |
| Charts | Recharts |
| Forms | React Hook Form + Zod |
| Data fetching | SWR |

## Getting Started

### 1. Clone and install

```bash
git clone https://github.com/writersrinivasan/fintest.git
cd fintest
npm install
```

### 2. Set up Supabase

1. Create a free project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run the schema below
3. Copy your project URL and keys from **Settings → API**

#### Database Schema (run in Supabase SQL Editor)

```sql
CREATE TABLE categories (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  color       TEXT NOT NULL DEFAULT '#6366f1',
  icon        TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE transactions (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  category_id  UUID REFERENCES categories(id) ON DELETE SET NULL,
  type         TEXT NOT NULL CHECK (type IN ('income', 'expense')),
  amount       NUMERIC(12, 2) NOT NULL,
  description  TEXT,
  date         DATE NOT NULL,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE budgets (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  category_id  UUID NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  month        TEXT NOT NULL,
  limit_amount NUMERIC(12, 2) NOT NULL,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (user_id, category_id, month)
);

-- Enable Row Level Security
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE budgets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "own rows" ON categories FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "own rows" ON transactions FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "own rows" ON budgets FOR ALL USING (auth.uid() = user_id);
```

### 3. Configure environment variables

```bash
cp .env.local.example .env.local
```

Edit `.env.local` with your Supabase credentials:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
DATABASE_URL=postgresql://postgres:[password]@db.[ref].supabase.co:5432/postgres
```

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Sign up — default categories are seeded automatically on first login.

## Deployment (Vercel)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

Add the three env vars in your Vercel project dashboard under **Settings → Environment Variables**.

## Project Structure

```
app/
  (auth)/login      ← Login page
  (auth)/signup     ← Signup page
  (dashboard)/      ← Protected dashboard layout
    dashboard/      ← Overview + charts
    transactions/   ← Full transaction list
    budgets/        ← Budget limits per category
    summary/        ← Monthly summary + CSV export
  api/              ← REST API route handlers
components/
  charts/           ← Recharts visualizations
  transactions/     ← Transaction list, form, row
  budgets/          ← Budget progress, form
hooks/              ← SWR data hooks
lib/
  supabase/         ← Client and server Supabase instances
  validations/      ← Zod schemas
  utils.ts          ← formatCurrency, formatDate, etc.
types/              ← Shared TypeScript types
db/schema.ts        ← Drizzle ORM schema
middleware.ts       ← Auth session refresh
```

## License

MIT
