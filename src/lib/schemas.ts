import { z } from 'zod'
export const categories = [
  'Strategy',
  'Family',
  'Party',
  'Co-op',
  'Abstract',
] as const
export function today() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
export const lendingSchema = z.discriminatedUnion('status', [
  z.object({ status: z.literal('available') }),
  z.object({
    status: z.literal('lent'),
    to: z
      .string()
      .trim()
      .min(2, 'Enter 2–40 characters.')
      .max(40, 'Enter 2–40 characters.'),
    since: z.iso
      .date('Enter a valid date.')
      .refine((date) => date <= today(), 'Date cannot be in the future.'),
  }),
])
export const gameFieldsSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, 'Title must contain 2–60 characters.')
    .max(60, 'Title must contain 2–60 characters.'),
  players: z
    .object({
      min: z
        .number()
        .int('Use a whole number.')
        .min(1, 'At least 1 player is required.'),
      max: z
        .number()
        .int('Use a whole number.')
        .min(1, 'At least 1 player is required.'),
    })
    .refine((p) => p.max >= p.min, {
      message: 'Maximum must be at least the minimum.',
      path: ['max'],
    }),
  durationMinutes: z
    .number()
    .int('Use a whole number.')
    .min(5, 'Duration must be 5–600 minutes.')
    .max(600, 'Duration must be 5–600 minutes.'),
  category: z.enum(categories),
  rating: z.union([
    z.literal(1),
    z.literal(2),
    z.literal(3),
    z.literal(4),
    z.literal(5),
  ]),
})
export const createGameSchema = gameFieldsSchema.extend({
  lending: lendingSchema,
})
export const storedGameSchema = createGameSchema.extend({
  id: z.string().min(1),
  createdAt: z.iso.datetime(),
})
export type GameFields = z.infer<typeof gameFieldsSchema>
export function errorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : 'Something went wrong. Please try again.'
}
