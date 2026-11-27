import { describe, expect, it } from 'vitest'
import { formatWorkDays, lateAfter } from './work-days'

describe('formatWorkDays', () => {
  it.each([
    [[1, 2, 3, 4, 5, 6, 7], 'Every day'],
    [[5, 1, 3, 2, 4], 'Mon–Fri'],
    [[1, 3, 5], 'Mon, Wed, Fri'],
    [[6, 7], 'Sat, Sun'],
  ])('formats %j as %s', (days, expected) => {
    expect(formatWorkDays(days)).toBe(expected)
  })
})

describe('lateAfter', () => {
  it.each([
    ['09:00', 0, '09:00'],
    ['09:00', 15, '09:15'],
    ['08:50', 20, '09:10'],
    ['23:50', 30, '23:59'],
  ])('%s plus %i minutes is %s', (start, tolerance, expected) => {
    expect(lateAfter(start, tolerance)).toBe(expected)
  })
})
