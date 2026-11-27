import { type Either, right } from 'fp-ts/Either'
import { inject, injectable } from 'tsyringe'
import { TOKENS } from '@/common/di/tokens'
import type { TAppException } from '@/core/handler/exception'
import type { IDepartmentDataSource } from '@/data/data-sources/department/department.data-source'
import type { Department } from '@/data/models/department.model'
import BaseRepository from '@/data/repositories/base-repository'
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
}
