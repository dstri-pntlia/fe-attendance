import { useQuery } from '@tanstack/react-query'
import { container } from '@/common/di/register'
import { TOKENS } from '@/common/di/tokens'
import { unwrap } from '@/common/lib/either'
import type { IsoDate } from '@/core/types/api'
import type { AttendanceListParams } from '@/domain/dto/attendance.dto'
import type IAttendanceRepository from '@/domain/repositories/attendance/attendance-repository'

const repository = () => container.resolve<IAttendanceRepository>(TOKENS.AttendanceRepository)

export const monitoringKeys = {
  all: ['attendances'] as const,
  list: (params: AttendanceListParams) => [...monitoringKeys.all, 'list', params] as const,
  count: (params: AttendanceListParams) => [...monitoringKeys.all, 'count', params] as const,
  summary: (date: IsoDate) => [...monitoringKeys.all, 'summary', date] as const,
}

export function useAttendances(params: AttendanceListParams) {
  return useQuery({
    queryKey: monitoringKeys.list(params),
    queryFn: async () => unwrap(await repository().list(params)),
  })
}

export function useAttendanceCount(params: AttendanceListParams) {
  return useQuery({
    queryKey: monitoringKeys.count(params),
    queryFn: async () => unwrap(await repository().list({ ...params, page: 1, limit: 1 })).meta.total,
  })
}

export function useDailySummary(date: IsoDate) {
  return useQuery({
    queryKey: monitoringKeys.summary(date),
    queryFn: async () => unwrap(await repository().getSummary(date)),
  })
}
