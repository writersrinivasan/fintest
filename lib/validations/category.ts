import { z } from 'zod'

export const categorySchema = z.object({
  name: z.string().min(1, 'Name is required').max(50, 'Max 50 characters'),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Must be a valid hex color'),
  icon: z.string().max(10).optional().or(z.literal('')),
})

export type CategoryInput = z.infer<typeof categorySchema>
