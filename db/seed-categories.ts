// Run via: npx tsx db/seed-categories.ts
// Seeds default categories for a given user_id

const DEFAULT_CATEGORIES = [
  { name: 'Housing', color: '#6366f1', icon: '🏠' },
  { name: 'Food & Dining', color: '#f59e0b', icon: '🍔' },
  { name: 'Transportation', color: '#3b82f6', icon: '🚗' },
  { name: 'Health', color: '#10b981', icon: '💊' },
  { name: 'Entertainment', color: '#ec4899', icon: '🎬' },
  { name: 'Shopping', color: '#8b5cf6', icon: '🛍️' },
  { name: 'Utilities', color: '#64748b', icon: '⚡' },
  { name: 'Savings', color: '#14b8a6', icon: '💰' },
  { name: 'Salary', color: '#22c55e', icon: '💼' },
  { name: 'Freelance', color: '#f97316', icon: '💻' },
  { name: 'Other', color: '#94a3b8', icon: '📦' },
]

export { DEFAULT_CATEGORIES }
