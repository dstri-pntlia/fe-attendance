import type { Either } from 'fp-ts/Either'
import type { TAppException } from '@/core/handler/exception'
import type { Department } from '@/data/models/department.model'

export default interface IDepartmentRepository {
  list(): Promise<Either<TAppException, Department[]>>
}
