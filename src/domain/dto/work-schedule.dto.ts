export interface CreateWorkScheduleDto {
  name: string
  startTime: string
  endTime: string
  workDays: number[]
  lateToleranceMinutes: number
}

export type UpdateWorkScheduleDto = Partial<CreateWorkScheduleDto>
