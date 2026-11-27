import { type Either, right } from 'fp-ts/Either'
import { inject, injectable } from 'tsyringe'
import { TOKENS } from '@/common/di/tokens'
import type { TAppException } from '@/core/handler/exception'
import type { IsoDate, ListResponse } from '@/core/types/api'
import type { IAttendanceDataSource } from '@/data/data-sources/attendance/attendance.data-source'
import type {
  Attendance,
  AttendancePhotoType,
  AttendanceSummary,
  TodayAttendance,
} from '@/data/models/attendance.model'
import BaseRepository from '@/data/repositories/base-repository'
import type {
  AttendanceListParams,
  CheckInDto,
  CheckOutDto,
  MyAttendanceParams,
} from '@/domain/dto/attendance.dto'
import type IAttendanceRepository from '@/domain/repositories/attendance/attendance-repository'

@injectable()
export class AttendanceRepository extends BaseRepository implements IAttendanceRepository {
  constructor(
    @inject(TOKENS.AttendanceDataSource)
    private readonly dataSource: IAttendanceDataSource,
  ) {
    super()
  }

  async getToday(): Promise<Either<TAppException, TodayAttendance>> {
    try {
      return right(await this.dataSource.getToday())
    } catch (error) {
      return this.handleError(error)
    }
  }

  async listMine(params: MyAttendanceParams): Promise<Either<TAppException, ListResponse<Attendance>>> {
    try {
      return right(await this.dataSource.listMine(params))
    } catch (error) {
      return this.handleError(error)
    }
  }

  async checkIn(payload: CheckInDto): Promise<Either<TAppException, Attendance>> {
    try {
      return right(await this.dataSource.checkIn(payload))
    } catch (error) {
      return this.handleError(error)
    }
  }

  async checkOut(payload: CheckOutDto): Promise<Either<TAppException, Attendance>> {
    try {
      return right(await this.dataSource.checkOut(payload))
    } catch (error) {
      return this.handleError(error)
    }
  }

  async list(params: AttendanceListParams): Promise<Either<TAppException, ListResponse<Attendance>>> {
    try {
      return right(await this.dataSource.list(params))
    } catch (error) {
      return this.handleError(error)
    }
  }

  async getSummary(date: IsoDate): Promise<Either<TAppException, AttendanceSummary>> {
    try {
      return right(await this.dataSource.getSummary(date))
    } catch (error) {
      return this.handleError(error)
    }
  }

  async getPhoto(photoUrl: string, type?: AttendancePhotoType): Promise<Either<TAppException, Blob>> {
    try {
      return right(await this.dataSource.getPhoto(photoUrl, type))
    } catch (error) {
      return this.handleError(error)
    }
  }
}
