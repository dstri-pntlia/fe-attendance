import type { IsoDate, IsoDateTime } from '@/core/types/api'

export const APP_TIMEZONE = 'Asia/Jakarta'
export const APP_TIMEZONE_LABEL = 'WIB'

const LOCALE = 'en-GB'

const isoDateFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: APP_TIMEZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

const timeFormatter = new Intl.DateTimeFormat(LOCALE, {
  timeZone: APP_TIMEZONE,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

const clockFormatter = new Intl.DateTimeFormat(LOCALE, {
  timeZone: APP_TIMEZONE,
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
})

const hourFormatter = new Intl.DateTimeFormat(LOCALE, {
  timeZone: APP_TIMEZONE,
  hour: 'numeric',
  hourCycle: 'h23',
})

const dateFormatters = {
  short: new Intl.DateTimeFormat(LOCALE, { timeZone: 'UTC', day: 'numeric', month: 'short' }),
  medium: new Intl.DateTimeFormat(LOCALE, {
    timeZone: 'UTC',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }),
  long: new Intl.DateTimeFormat(LOCALE, {
    timeZone: 'UTC',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }),
} as const

const weekdayFormatter = new Intl.DateTimeFormat(LOCALE, { timeZone: 'UTC', weekday: 'short' })

function isoDateToUtcNoon(date: IsoDate): Date {
  return new Date(`${date}T12:00:00Z`)
}

export function toJakartaDate(instant: Date | IsoDateTime): IsoDate {
  return isoDateFormatter.format(typeof instant === 'string' ? new Date(instant) : instant)
}

export function todayInJakarta(now: Date = new Date()): IsoDate {
  return toJakartaDate(now)
}

export function formatTime(instant: Date | IsoDateTime): string {
  return timeFormatter.format(typeof instant === 'string' ? new Date(instant) : instant)
}

export function formatClock(instant: Date): string {
  return clockFormatter.format(instant)
}

export function formatDate(date: IsoDate, style: keyof typeof dateFormatters = 'medium'): string {
  return dateFormatters[style].format(isoDateToUtcNoon(date))
}

export function formatWeekday(date: IsoDate): string {
  return weekdayFormatter.format(isoDateToUtcNoon(date))
}

export function formatDateTime(instant: IsoDateTime): string {
  return `${formatDate(toJakartaDate(instant))}, ${formatTime(instant)} ${APP_TIMEZONE_LABEL}`
}

export function formatDuration(from: IsoDateTime | Date, to: IsoDateTime | Date): string {
  const start = from instanceof Date ? from : new Date(from)
  const end = to instanceof Date ? to : new Date(to)
  const minutes = Math.max(0, Math.round((end.getTime() - start.getTime()) / 60_000))
  const hours = Math.floor(minutes / 60)
  return hours > 0 ? `${hours}h ${minutes % 60}m` : `${minutes}m`
}

export function jakartaHour(instant: Date): number {
  return Number(hourFormatter.format(instant))
}

export function greetingFor(instant: Date): string {
  const hour = jakartaHour(instant)
  if (hour < 11) return 'Good morning'
  if (hour < 15) return 'Good afternoon'
  if (hour < 19) return 'Good evening'
  return 'Good night'
}

export function addDays(date: IsoDate, days: number): IsoDate {
  const d = isoDateToUtcNoon(date)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

export function startOfMonth(date: IsoDate): IsoDate {
  return `${date.slice(0, 7)}-01`
}

export function dayOfWeek(date: IsoDate): number {
  return isoDateToUtcNoon(date).getUTCDay()
}
