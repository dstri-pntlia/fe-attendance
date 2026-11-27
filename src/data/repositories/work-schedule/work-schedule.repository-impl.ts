import { type Either, right } from 'fp-ts/Either'
import { inject, injectable } from 'tsyringe'
import { TOKENS } from '@/common/di/tokens'
import type { TAppException } from '@/core/handler/exception'
import type { IWorkScheduleDataSource } from '@/data/data-sources/work-schedule/work-schedule.data-source'
import type { WorkSchedule } from '@/data/models/work-schedule.model'
import BaseRepository from '@/data/repositories/base-repository'
import type { CreateWorkScheduleDto, UpdateWorkScheduleDto } from '@/domain/dto/work-schedule.dto'
import type IWorkScheduleRepository from '@/domain/repositories/work-schedule/work-schedule-repository'

@injectable()
export class WorkScheduleRepository extends BaseRepository implements IWorkScheduleRepository {
  constructor(
    @inject(TOKENS.WorkScheduleDataSource)
    private readonly dataSource: IWorkScheduleDataSource,
  ) {
    super()
  }

  async list(): Promise<Either<TAppException, WorkSchedule[]>> {
    try {
      return right(await this.dataSource.list())
    } catch (error) {
      return this.handleError(error)
    }
  }

  async create(payload: CreateWorkScheduleDto): Promise<Either<TAppException, WorkSchedule>> {
    try {
      return right(await this.dataSource.create(payload))
    } catch (error) {
      return this.handleError(error)
    }
  }

  async update(id: string, payload: UpdateWorkScheduleDto): Promise<Either<TAppException, WorkSchedule>> {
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
