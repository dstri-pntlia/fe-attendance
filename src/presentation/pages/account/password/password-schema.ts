import { z } from 'zod'
import { isAppException, type ApiErrorCode } from '@/core/handler/exception'

export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, 'Enter your current password.')
      .max(128, 'Password must be at most 128 characters.'),
    newPassword: z
      .string()
      .min(8, 'Use at least 8 characters.')
      .max(128, 'Use at most 128 characters.')
      .refine((value) => /[A-Za-z]/.test(value), 'Include at least one letter.')
      .refine((value) => /\d/.test(value), 'Include at least one digit.'),
    confirmPassword: z.string().min(1, 'Repeat the new password.'),
  })
  .refine((values) => values.newPassword !== values.currentPassword, {
    path: ['newPassword'],
    message: 'The new password must be different from the current one.',
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'This does not match the new password.',
  })

export type ChangePasswordValues = z.infer<typeof changePasswordSchema>

const MESSAGES: Partial<Record<ApiErrorCode, string>> = {
  TOO_MANY_REQUESTS: 'Too many attempts. Please wait a minute and try again.',
  NETWORK_ERROR: 'Cannot reach the server. Your password was not changed.',
  UNAUTHENTICATED: 'Your session has expired. Please sign in again.',
}

export interface ChangePasswordErrorView {
  field: 'currentPassword' | null
  message: string | null
}

export function describeChangePasswordError(error: unknown): ChangePasswordErrorView {
  if (!isAppException(error)) {
    return { field: null, message: 'Something went wrong. Please try again.' }
  }
  if (error.code === 'CURRENT_PASSWORD_INCORRECT') {
    return { field: 'currentPassword', message: null }
  }
  if (error.code === 'VALIDATION_FAILED') {
    return { field: null, message: error.message }
  }
  return {
    field: null,
    message: MESSAGES[error.code] ?? 'Something went wrong while changing your password. Please try again.',
  }
}

export const CURRENT_PASSWORD_INCORRECT_MESSAGE = 'That is not your current password.'
