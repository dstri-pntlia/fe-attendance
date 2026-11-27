import { z } from 'zod'
import type { ApiErrorCode, TAppException } from '@/core/handler/exception'

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Enter your email address.')
    .max(255, 'Email must be at most 255 characters.')
    .pipe(z.email('Enter a valid email address.')),
  password: z.string().min(1, 'Enter your password.').max(128, 'Password must be at most 128 characters.'),
})

export type LoginValues = z.infer<typeof loginSchema>

const MESSAGES: Partial<Record<ApiErrorCode, string>> = {
  INVALID_CREDENTIALS: 'Invalid email or password.',
  TOO_MANY_REQUESTS: 'Too many sign-in attempts. Please wait a minute and try again.',
  NETWORK_ERROR: 'Cannot reach the server. Check your connection and try again.',
}

export function loginErrorMessage(error: TAppException): string {
  if (error.code === 'VALIDATION_FAILED') return error.message
  return MESSAGES[error.code] ?? 'Something went wrong while signing in. Please try again.'
}
