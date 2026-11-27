import { type Either, right } from 'fp-ts/Either'
import { inject, injectable } from 'tsyringe'
import { TOKENS } from '@/common/di/tokens'
import type { TAppException } from '@/core/handler/exception'
import type { ListResponse } from '@/core/types/api'
import type { IEmployeeDataSource } from '@/data/data-sources/employee/employee.data-source'
import type { Employee, EmployeeStatus } from '@/data/models/employee.model'
import BaseRepository from '@/data/repositories/base-repository'
import type { CreateEmployeeDto, EmployeeListParams, UpdateEmployeeDto } from '@/domain/dto/employee.dto'
import type IEmployeeRepository from '@/domain/repositories/employee/employee-repository'

@injectable()
export class EmployeeRepository extends BaseRepository implements IEmployeeRepository {
  constructor(
    @inject(TOKENS.EmployeeDataSource)
    private readonly dataSource: IEmployeeDataSource,
  ) {
    super()
  }

  async list(params: EmployeeListParams): Promise<Either<TAppException, ListResponse<Employee>>> {
    try {
      return right(await this.dataSource.list(params))
    } catch (error) {
      return this.handleError(error)
    }
  }

  async get(id: string): Promise<Either<TAppException, Employee>> {
    try {
      return right(await this.dataSource.get(id))
    } catch (error) {
      return this.handleError(error)
    }
  }

  async create(payload: CreateEmployeeDto): Promise<Either<TAppException, Employee>> {
    try {
      return right(await this.dataSource.create(payload))
    } catch (error) {
      return this.handleError(error)
    }
  }

  async update(id: string, payload: UpdateEmployeeDto): Promise<Either<TAppException, Employee>> {
    try {
      return right(await this.dataSource.update(id, payload))
    } catch (error) {
      return this.handleError(error)
    }
  }

  async changeStatus(id: string, status: EmployeeStatus): Promise<Either<TAppException, Employee>> {
    try {
      return right(await this.dataSource.changeStatus(id, status))
    } catch (error) {
      return this.handleError(error)
    }
  }
}
