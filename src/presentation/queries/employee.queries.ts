import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { container } from '@/common/di/register'
import { TOKENS } from '@/common/di/tokens'
import { unwrap } from '@/common/lib/either'
import type { IsoDate } from '@/core/types/api'
import type { EmployeeStatus } from '@/data/models/employee.model'
import type { CreateEmployeeDto, EmployeeListParams, UpdateEmployeeDto } from '@/domain/dto/employee.dto'
import type IAttendanceRepository from '@/domain/repositories/attendance/attendance-repository'
import type IEmployeeRepository from '@/domain/repositories/employee/employee-repository'

const repository = () => container.resolve<IEmployeeRepository>(TOKENS.EmployeeRepository)
const attendanceRepository = () => container.resolve<IAttendanceRepository>(TOKENS.AttendanceRepository)

export const employeeKeys = {
  all: ['employees'] as const,
  list: (params: EmployeeListParams) => [...employeeKeys.all, 'list', params] as const,
  detail: (id: string) => [...employeeKeys.all, 'detail', id] as const,
}

export function useEmployees(params: EmployeeListParams) {
  return useQuery({
    queryKey: employeeKeys.list(params),
    queryFn: async () => unwrap(await repository().list(params)),
  })
}

export function useEmployee(id: string) {
  return useQuery({
    queryKey: employeeKeys.detail(id),
    queryFn: async () => unwrap(await repository().get(id)),
  })
}

export function useEmployeeAttendances(id: string, range: { from: IsoDate; to: IsoDate }) {
  return useQuery({
    queryKey: ['attendances', 'employee', id, range],
    queryFn: async () =>
      unwrap(await attendanceRepository().list({ employeeId: id, ...range, limit: 6, sort: 'workDate:desc' })),
  })
}

export function useCreateEmployee() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: CreateEmployeeDto) => unwrap(await repository().create(payload)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: employeeKeys.all }),
  })
}

export function useUpdateEmployee() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (vars: { id: string; input: UpdateEmployeeDto }) =>
      unwrap(await repository().update(vars.id, vars.input)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: employeeKeys.all }),
  })
}

export function useChangeEmployeeStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (vars: { id: string; status: EmployeeStatus }) =>
      unwrap(await repository().changeStatus(vars.id, vars.status)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: employeeKeys.all }),
  })
}
