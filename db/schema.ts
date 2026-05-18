import { pgTable, uuid, text, numeric, date, timestamp, unique } from 'drizzle-orm/pg-core'

export const categories = pgTable('categories', {
  id: uuid('id').primaryKey().defaultRandom(),
  user_id: uuid('user_id').notNull(),
  name: text('name').notNull(),
  color: text('color').notNull().default('#6366f1'),
  icon: text('icon'),
  created_at: timestamp('created_at', { withTimezone: true }).defaultNow(),
})

export const transactions = pgTable('transactions', {
  id: uuid('id').primaryKey().defaultRandom(),
  user_id: uuid('user_id').notNull(),
  category_id: uuid('category_id'),
  type: text('type').notNull(), // 'income' | 'expense'
  amount: numeric('amount', { precision: 12, scale: 2 }).notNull(),
  description: text('description'),
  date: date('date').notNull(),
  created_at: timestamp('created_at', { withTimezone: true }).defaultNow(),
})

export const budgets = pgTable(
  'budgets',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    user_id: uuid('user_id').notNull(),
    category_id: uuid('category_id').notNull(),
    month: text('month').notNull(), // 'YYYY-MM'
    limit_amount: numeric('limit_amount', { precision: 12, scale: 2 }).notNull(),
    created_at: timestamp('created_at', { withTimezone: true }).defaultNow(),
  },
  (t) => ({
    uniqueUserCategoryMonth: unique().on(t.user_id, t.category_id, t.month),
  })
)
