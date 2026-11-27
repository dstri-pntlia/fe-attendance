import { describe, expect, it } from 'vitest'
import { emptyWorkScheduleForm, validateWorkScheduleForm } from './work-schedule-form'

describe('validateWorkScheduleForm', () => {
  const valid = { ...emptyWorkScheduleForm, name: 'Office Hours' }

  it('accepts a valid schedule', () => {
    expect(validateWorkScheduleForm(valid)).toEqual({})
  })

  it('requires the end time to be after the start time', () => {
    expect(validateWorkScheduleForm({ ...valid, endTime: '09:00' })).toHaveProperty('endTime')
  })

  it('requires at least one work day', () => {
    expect(validateWorkScheduleForm({ ...valid, workDays: [] })).toHaveProperty('workDays')
  })

  it.each(['', '-1', '241', '2.5'])('rejects a tolerance of %j', (lateToleranceMinutes) => {
    expect(validateWorkScheduleForm({ ...valid, lateToleranceMinutes })).toHaveProperty('lateToleranceMinutes')
  })
})
