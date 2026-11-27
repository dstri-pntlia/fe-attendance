import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { container } from '@/common/di/register'
import { TOKENS } from '@/common/di/tokens'
import { unwrap } from '@/common/lib/either'
import type { CreateWorkScheduleDto, UpdateWorkScheduleDto } from '@/domain/dto/work-schedule.dto'
import type IWorkScheduleRepository from '@/domain/repositories/work-schedule/work-schedule-repository'

const repository = () => container.resolve<IWorkScheduleRepository>(TOKENS.WorkScheduleRepository)

const workScheduleKeys = ['work-schedules'] as const

export function useWorkSchedules() {
  return useQuery({
    queryKey: workScheduleKeys,
    queryFn: async () => unwrap(await repository().list()),
    staleTime: 5 * 60 * 1000,
  })
}

function useInvalidateWorkSchedules() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: workScheduleKeys })
}

export function useCreateWorkSchedule() {
  const invalidate = useInvalidateWorkSchedules()
  return useMutation({
    mutationFn: async (payload: CreateWorkScheduleDto) => unwrap(await repository().create(payload)),
    onSuccess: invalidate,
  })
}

export function useUpdateWorkSchedule() {
  const invalidate = useInvalidateWorkSchedules()
  return useMutation({
    mutationFn: async (vars: { id: string; input: UpdateWorkScheduleDto }) =>
      unwrap(await repository().update(vars.id, vars.input)),
    onSuccess: invalidate,
  })
}

export function useDeleteWorkSchedule() {
  const invalidate = useInvalidateWorkSchedules()
  return useMutation({
    mutationFn: async (id: string) => unwrap(await repository().remove(id)),
    onSuccess: invalidate,
  })
}
