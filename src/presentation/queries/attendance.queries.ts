import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { container } from '@/common/di/register'
import { TOKENS } from '@/common/di/tokens'
import { unwrap } from '@/common/lib/either'
import type { AttendancePhotoType } from '@/data/models/attendance.model'
import type { CheckInDto, CheckOutDto, MyAttendanceParams } from '@/domain/dto/attendance.dto'
import type IAttendanceRepository from '@/domain/repositories/attendance/attendance-repository'

const repository = () => container.resolve<IAttendanceRepository>(TOKENS.AttendanceRepository)

export const attendanceKeys = {
  all: ['attendance', 'me'] as const,
  today: () => [...attendanceKeys.all, 'today'] as const,
  list: (params: MyAttendanceParams) => [...attendanceKeys.all, 'list', params] as const,
}

export function useTodayAttendance() {
  return useQuery({
    queryKey: attendanceKeys.today(),
    queryFn: async () => unwrap(await repository().getToday()),
  })
}

export function useMyAttendances(params: MyAttendanceParams) {
  return useQuery({
    queryKey: attendanceKeys.list(params),
    queryFn: async () => unwrap(await repository().listMine(params)),
  })
}

export function useCheckIn() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: CheckInDto) => unwrap(await repository().checkIn(payload)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: attendanceKeys.all }),
  })
}

export function useCheckOut() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: CheckOutDto) => unwrap(await repository().checkOut(payload)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: attendanceKeys.all }),
  })
}

export function useAttendancePhoto(photoUrl: string, type: AttendancePhotoType = 'checkin') {
  return useQuery({
    queryKey: ['attendance-photo', photoUrl, type],
    queryFn: async () => unwrap(await repository().getPhoto(photoUrl, type)),
    staleTime: Infinity,
  })
}
