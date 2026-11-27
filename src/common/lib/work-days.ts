export const WEEKDAYS = [
  { day: 1, short: 'Mon' },
  { day: 2, short: 'Tue' },
  { day: 3, short: 'Wed' },
  { day: 4, short: 'Thu' },
  { day: 5, short: 'Fri' },
  { day: 6, short: 'Sat' },
  { day: 7, short: 'Sun' },
] as const

const shortName = (day: number) => WEEKDAYS[day - 1]?.short ?? String(day)

/** "Every day", "Mon–Fri", or "Mon, Wed, Fri". */
export function formatWorkDays(days: readonly number[]): string {
  const sorted = [...new Set(days)].sort((a, b) => a - b)
  if (sorted.length === 7) return 'Every day'
  const consecutive = sorted.every((day, i) => i === 0 || day === sorted[i - 1]! + 1)
  if (consecutive && sorted.length >= 3) return `${shortName(sorted[0]!)}–${shortName(sorted.at(-1)!)}`
  return sorted.map(shortName).join(', ')
}

/** The last on-time minute, e.g. ("09:00", 15) → "09:15". */
export function lateAfter(startTime: string, toleranceMinutes: number): string {
  const [hour = 0, minute = 0] = startTime.split(':').map(Number)
  const total = Math.min(hour * 60 + minute + toleranceMinutes, 23 * 60 + 59)
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
}
