import { type Either, right } from 'fp-ts/Either'
import { inject, injectable } from 'tsyringe'
import { TOKENS } from '@/common/di/tokens'
import type { TAppException } from '@/core/handler/exception'
import type { IDepartmentDataSource } from '@/data/data-sources/department/department.data-source'
import type { Department } from '@/data/models/department.model'
import BaseRepository from '@/data/repositories/base-repository'
import type { CreateDepartmentDto, UpdateDepartmentDto } from '@/domain/dto/department.dto'
import type IDepartmentRepository from '@/domain/repositories/department/department-repository'

@injectable()
export class DepartmentRepository extends BaseRepository implements IDepartmentRepository {
  constructor(
    @inject(TOKENS.DepartmentDataSource)
    private readonly dataSource: IDepartmentDataSource,
  ) {
    super()
  }

  async list(): Promise<Either<TAppException, Department[]>> {
    try {
      return right(await this.dataSource.list())
    } catch (error) {
      return this.handleError(error)
    }
  }

  async create(payload: CreateDepartmentDto): Promise<Either<TAppException, Department>> {
    try {
      return right(await this.dataSource.create(payload))
    } catch (error) {
      return this.handleError(error)
    }
  }

  async update(id: string, payload: UpdateDepartmentDto): Promise<Either<TAppException, Department>> {
    try {
      return right(await this.dataSource.update(id, payload))
    } catch (error) {
      return this.handleError(error)
    }
  }

  async remove(id: string): Promise<Either<TAppException, void>> {
    try {
      return right(await this.dataSource.remove(id))
    } catch (error) {
      return this.handleError(error)
    }
  }
}
