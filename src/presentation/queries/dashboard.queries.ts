import { useQuery } from '@tanstack/react-query'
import { container } from '@/common/di/register'
import { TOKENS } from '@/common/di/tokens'
import { unwrap } from '@/common/lib/either'
import type { IsoDate } from '@/core/types/api'
import type { EmployeeStatus } from '@/data/models/employee.model'
import type IAttendanceRepository from '@/domain/repositories/attendance/attendance-repository'
import type IEmployeeRepository from '@/domain/repositories/employee/employee-repository'

const attendanceRepository = () => container.resolve<IAttendanceRepository>(TOKENS.AttendanceRepository)
const employeeRepository = () => container.resolve<IEmployeeRepository>(TOKENS.EmployeeRepository)

export function useAttendanceSummary(date: IsoDate) {
  return useQuery({
    queryKey: ['attendances', 'summary', date],
    queryFn: async () => unwrap(await attendanceRepository().getSummary(date)),
  })
}

export function useLatestCheckIns(date: IsoDate, limit = 6) {
  return useQuery({
    queryKey: ['attendances', 'latest', date, limit],
    queryFn: async () =>
      unwrap(await attendanceRepository().list({ from: date, to: date, sort: 'checkInAt:desc', limit })),
  })
}

export function useEmployeeCount(status: EmployeeStatus) {
  return useQuery({
    queryKey: ['employees', 'count', status],
    queryFn: async () => unwrap(await employeeRepository().list({ status, limit: 1 })).meta.total,
  })
}
