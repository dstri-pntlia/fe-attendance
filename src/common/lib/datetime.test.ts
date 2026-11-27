import { describe, expect, it } from 'vitest'
import { addDays, formatDate, formatDuration, formatTime, startOfMonth, toJakartaDate } from '@/common/lib/datetime'

describe('datetime (Asia/Jakarta)', () => {
  it('maps UTC instants to the Jakarta calendar date around midnight', () => {
    expect(toJakartaDate('2026-10-06T16:59:00.000Z')).toBe('2026-10-06')
    expect(toJakartaDate('2026-10-06T17:00:00.000Z')).toBe('2026-10-07')
  })

  it('formats times in WIB regardless of the runtime timezone', () => {
    expect(formatTime('2026-10-06T01:42:10.000Z')).toBe('08:42')
    expect(formatTime('2026-10-06T17:05:00.000Z')).toBe('00:05')
  })

  it('formats calendar dates without shifting them', () => {
    expect(formatDate('2026-10-08')).toBe('8 Oct 2026')
    expect(formatDate('2026-01-01', 'short')).toBe('1 Jan')
  })

  it('does calendar arithmetic on YYYY-MM-DD', () => {
    expect(addDays('2026-10-01', -1)).toBe('2026-09-30')
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(startOfMonth('2026-10-08')).toBe('2026-10-01')
  })

  it('formats worked duration, dropping the hour below 60 minutes', () => {
    expect(formatDuration('2026-10-08T00:38:00.000Z', '2026-10-08T09:50:00.000Z')).toBe('9h 12m')
    expect(formatDuration('2026-10-08T00:38:00.000Z', '2026-10-08T01:08:00.000Z')).toBe('30m')
    expect(formatDuration('2026-10-08T00:38:00.000Z', '2026-10-08T01:38:00.000Z')).toBe('1h 0m')
  })

  it('never reports a negative duration if the clocks disagree', () => {
    expect(formatDuration('2026-10-08T09:00:00.000Z', '2026-10-08T08:00:00.000Z')).toBe('0m')
  })
})
