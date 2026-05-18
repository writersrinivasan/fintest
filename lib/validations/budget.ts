import { z } from 'zod'

export const budgetSchema = z.object({
  category_id: z.string().uuid('Invalid category'),
  month: z.string().regex(/^\d{4}-\d{2}$/, 'Invalid month format (YYYY-MM)'),
  limit_amount: z
    .number({ invalid_type_error: 'Amount must be a number' })
    .positive('Limit must be greater than 0'),
})

export type BudgetInput = z.infer<typeof budgetSchema>
