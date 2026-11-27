export interface WorkScheduleFormValues {
  name: string
  startTime: string
  endTime: string
  workDays: number[]
  lateToleranceMinutes: string
}

export type WorkScheduleFormErrors = Partial<Record<keyof WorkScheduleFormValues, string>>

export const emptyWorkScheduleForm: WorkScheduleFormValues = {
  name: '',
  startTime: '09:00',
  endTime: '17:00',
  workDays: [1, 2, 3, 4, 5],
  lateToleranceMinutes: '0',
}

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/

// Mirrors the backend DTO rules so most mistakes never reach the server.
export function validateWorkScheduleForm(values: WorkScheduleFormValues): WorkScheduleFormErrors {
  const errors: WorkScheduleFormErrors = {}
  const name = values.name.trim()
  if (name.length < 2 || name.length > 100) errors.name = 'Enter a name of 2–100 characters.'
  if (!TIME.test(values.startTime)) errors.startTime = 'Enter a start time.'
  if (!TIME.test(values.endTime)) errors.endTime = 'Enter an end time.'
  else if (!errors.startTime && values.endTime <= values.startTime) errors.endTime = 'Must be later than the start time.'
  if (values.workDays.length === 0) errors.workDays = 'Pick at least one work day.'
  const tolerance = Number(values.lateToleranceMinutes)
  if (values.lateToleranceMinutes.trim() === '' || !Number.isInteger(tolerance) || tolerance < 0 || tolerance > 240) {
    errors.lateToleranceMinutes = 'Enter whole minutes from 0 to 240.'
  }
  return errors
}
