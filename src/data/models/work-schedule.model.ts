export interface WorkSchedule {
  id: string
  name: string
  /** HH:mm */
  startTime: string
  /** HH:mm */
  endTime: string
  /** ISO weekdays: 1 = Monday … 7 = Sunday */
  workDays: number[]
  lateToleranceMinutes: number
}
