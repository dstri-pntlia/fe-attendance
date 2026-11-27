export interface CreateDepartmentDto {
  code: string
  name: string
  workScheduleId?: string | null
}

export type UpdateDepartmentDto = Partial<CreateDepartmentDto>
