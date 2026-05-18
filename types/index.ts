export type TransactionType = 'income' | 'expense'

export interface Category {
  id: string
  user_id: string
  name: string
  color: string
  icon: string | null
  created_at: string
}

export interface Transaction {
  id: string
  user_id: string
  category_id: string | null
  type: TransactionType
  amount: number
  description: string | null
  date: string
  created_at: string
  categories?: Pick<Category, 'name' | 'color'> | null
}

export interface Budget {
  id: string
  user_id: string
  category_id: string
  month: string
  limit_amount: number
  created_at: string
  categories?: Pick<Category, 'name' | 'color'> | null
}

export interface MonthlySummary {
  month: string
  total_income: number
  total_expenses: number
  net: number
  by_category: {
    category_id: string
    category_name: string
    category_color: string
    total: number
  }[]
}
