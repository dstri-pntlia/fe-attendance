import { describe, expect, it } from 'vitest'
import { AppException } from '@/core/handler/exception'
import {
  changePasswordSchema,
  describeChangePasswordError,
} from '@/presentation/pages/account/password/password-schema'

const valid = { currentPassword: 'Secret123', newPassword: 'NewSecret456', confirmPassword: 'NewSecret456' }

const firstErrorOn = (values: Record<string, string>, path: string) => {
  const result = changePasswordSchema.safeParse(values)
  return result.success ? null : (result.error.issues.find((issue) => issue.path[0] === path)?.message ?? null)
}

describe('changePasswordSchema', () => {
  it('accepts a password with a letter, a digit and 8+ characters', () => {
    expect(changePasswordSchema.safeParse(valid).success).toBe(true)
  })

  it.each([
    ['Short1', 'Use at least 8 characters.'],
    ['alllettersonly', 'Include at least one digit.'],
    ['12345678', 'Include at least one letter.'],
  ])('rejects %s', (newPassword, message) => {
    expect(firstErrorOn({ ...valid, newPassword, confirmPassword: newPassword }, 'newPassword')).toBe(message)
  })

  it('rejects a new password equal to the current one', () => {
    const same = { currentPassword: 'Secret123', newPassword: 'Secret123', confirmPassword: 'Secret123' }
    expect(firstErrorOn(same, 'newPassword')).toBe('The new password must be different from the current one.')
  })

  it('rejects a confirmation that does not match', () => {
    expect(firstErrorOn({ ...valid, confirmPassword: 'Mismatch123' }, 'confirmPassword')).toBe(
      'This does not match the new password.',
    )
  })
})

describe('describeChangePasswordError', () => {
  const exception = (code: string, message = 'from the server') =>
    new AppException({ code: code as never, message, status: 400 })

  it('puts CURRENT_PASSWORD_INCORRECT on its field, not in the banner', () => {
    expect(describeChangePasswordError(exception('CURRENT_PASSWORD_INCORRECT'))).toEqual({
      field: 'currentPassword',
      message: null,
    })
  })

  it('shows the VALIDATION_FAILED message unparsed', () => {
    const error = exception('VALIDATION_FAILED', 'newPassword too short; newPassword needs a digit')
    expect(describeChangePasswordError(error)).toEqual({
      field: null,
      message: 'newPassword too short; newPassword needs a digit',
    })
  })

  it('maps a rate limit to its own message', () => {
    expect(describeChangePasswordError(exception('TOO_MANY_REQUESTS')).message).toMatch(/wait a minute/i)
  })

  it('falls back to a generic message for anything unknown', () => {
    expect(describeChangePasswordError(new Error('boom'))).toEqual({
      field: null,
      message: 'Something went wrong. Please try again.',
    })
  })
})
