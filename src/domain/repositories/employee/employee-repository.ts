import type { Either } from 'fp-ts/Either'
import type { TAppException } from '@/core/handler/exception'
import type { ListResponse } from '@/core/types/api'
import type { Employee, EmployeeStatus } from '@/data/models/employee.model'
import type { CreateEmployeeDto, EmployeeListParams, UpdateEmployeeDto } from '@/domain/dto/employee.dto'

export default interface IEmployeeRepository {
  list(params: EmployeeListParams): Promise<Either<TAppException, ListResponse<Employee>>>
  get(id: string): Promise<Either<TAppException, Employee>>
  create(payload: CreateEmployeeDto): Promise<Either<TAppException, Employee>>
  update(id: string, payload: UpdateEmployeeDto): Promise<Either<TAppException, Employee>>
  changeStatus(id: string, status: EmployeeStatus): Promise<Either<TAppException, Employee>>
}
