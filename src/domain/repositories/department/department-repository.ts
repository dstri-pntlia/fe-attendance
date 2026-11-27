import type { Either } from 'fp-ts/Either'
import type { TAppException } from '@/core/handler/exception'
import type { Department } from '@/data/models/department.model'
import type { CreateDepartmentDto, UpdateDepartmentDto } from '@/domain/dto/department.dto'

export default interface IDepartmentRepository {
  list(): Promise<Either<TAppException, Department[]>>
  create(payload: CreateDepartmentDto): Promise<Either<TAppException, Department>>
  update(id: string, payload: UpdateDepartmentDto): Promise<Either<TAppException, Department>>
  remove(id: string): Promise<Either<TAppException, void>>
}
