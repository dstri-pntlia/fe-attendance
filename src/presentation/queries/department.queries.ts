import { useQuery } from '@tanstack/react-query'
import { container } from '@/common/di/register'
import { TOKENS } from '@/common/di/tokens'
import { unwrap } from '@/common/lib/either'
import type IDepartmentRepository from '@/domain/repositories/department/department-repository'

const repository = () => container.resolve<IDepartmentRepository>(TOKENS.DepartmentRepository)

export function useDepartments() {
  return useQuery({
    queryKey: ['departments'],
    queryFn: async () => unwrap(await repository().list()),
    staleTime: 5 * 60 * 1000,
  })
}
