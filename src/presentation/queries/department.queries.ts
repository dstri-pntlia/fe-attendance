import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { container } from '@/common/di/register'
import { TOKENS } from '@/common/di/tokens'
import { unwrap } from '@/common/lib/either'
import type { CreateDepartmentDto, UpdateDepartmentDto } from '@/domain/dto/department.dto'
import type IDepartmentRepository from '@/domain/repositories/department/department-repository'

const repository = () => container.resolve<IDepartmentRepository>(TOKENS.DepartmentRepository)

const departmentKeys = ['departments'] as const

export function useDepartments() {
  return useQuery({
    queryKey: departmentKeys,
    queryFn: async () => unwrap(await repository().list()),
    staleTime: 5 * 60 * 1000,
  })
}

// Employees embed their department, so a rename must refresh them too.
function useInvalidateDepartments() {
  const queryClient = useQueryClient()
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: departmentKeys }),
      queryClient.invalidateQueries({ queryKey: ['employees'] }),
    ])
}

export function useCreateDepartment() {
  const invalidate = useInvalidateDepartments()
  return useMutation({
    mutationFn: async (payload: CreateDepartmentDto) => unwrap(await repository().create(payload)),
    onSuccess: invalidate,
  })
}

export function useUpdateDepartment() {
  const invalidate = useInvalidateDepartments()
  return useMutation({
    mutationFn: async (vars: { id: string; input: UpdateDepartmentDto }) =>
      unwrap(await repository().update(vars.id, vars.input)),
    onSuccess: invalidate,
  })
}

export function useDeleteDepartment() {
  const invalidate = useInvalidateDepartments()
  return useMutation({
    mutationFn: async (id: string) => unwrap(await repository().remove(id)),
    onSuccess: invalidate,
  })
}
