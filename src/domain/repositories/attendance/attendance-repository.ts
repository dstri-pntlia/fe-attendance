import type { Either } from 'fp-ts/Either'
import type { TAppException } from '@/core/handler/exception'
import type { IsoDate, ListResponse } from '@/core/types/api'
import type {
  Attendance,
  AttendancePhotoType,
  AttendanceSummary,
  TodayAttendance,
} from '@/data/models/attendance.model'
import type {
  AttendanceListParams,
  CheckInDto,
  CheckOutDto,
  MyAttendanceParams,
} from '@/domain/dto/attendance.dto'

export default interface IAttendanceRepository {
  getToday(): Promise<Either<TAppException, TodayAttendance>>
  listMine(params: MyAttendanceParams): Promise<Either<TAppException, ListResponse<Attendance>>>
  checkIn(payload: CheckInDto): Promise<Either<TAppException, Attendance>>
  checkOut(payload: CheckOutDto): Promise<Either<TAppException, Attendance>>
  list(params: AttendanceListParams): Promise<Either<TAppException, ListResponse<Attendance>>>
  getSummary(date: IsoDate): Promise<Either<TAppException, AttendanceSummary>>
  getPhoto(photoUrl: string, type?: AttendancePhotoType): Promise<Either<TAppException, Blob>>
}
