import type { Either } from 'fp-ts/Either'
import type { TAppException } from '@/core/handler/exception'
import type { WorkSchedule } from '@/data/models/work-schedule.model'
import type { CreateWorkScheduleDto, UpdateWorkScheduleDto } from '@/domain/dto/work-schedule.dto'

export default interface IWorkScheduleRepository {
  list(): Promise<Either<TAppException, WorkSchedule[]>>
  create(payload: CreateWorkScheduleDto): Promise<Either<TAppException, WorkSchedule>>
  update(id: string, payload: UpdateWorkScheduleDto): Promise<Either<TAppException, WorkSchedule>>
  remove(id: string): Promise<Either<TAppException, void>>
}
