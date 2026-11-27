import { inject, injectable } from 'tsyringe'
import { HttpService } from '@/common/http/http.service'
import { resolveApiPath } from '@/common/http/resolve-api-path'
import type { IsoDate, ListResponse, Schemas } from '@/core/types/api'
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

export interface IAttendanceDataSource {
  getToday(): Promise<TodayAttendance>
  listMine(params: MyAttendanceParams): Promise<ListResponse<Attendance>>
  checkIn(payload: CheckInDto): Promise<Attendance>
  checkOut(payload: CheckOutDto): Promise<Attendance>
  list(params: AttendanceListParams): Promise<ListResponse<Attendance>>
  getSummary(date: IsoDate): Promise<AttendanceSummary>
  getPhoto(photoUrl: string, type?: AttendancePhotoType): Promise<Blob>
}

type AttendanceList = { data: Schemas['AttendanceResponseDto'][]; meta: Schemas['PaginationMetaDto'] }

@injectable()
export class AttendanceDataSource implements IAttendanceDataSource {
  constructor(@inject(HttpService) private readonly http: HttpService) {}

  async getToday(): Promise<TodayAttendance> {
    const response = await this.http.get<Schemas['TodayAttendanceResponseDto']>('/attendances/me/today')
    return response.data
  }

  async listMine(params: MyAttendanceParams): Promise<ListResponse<Attendance>> {
    const response = await this.http.get<AttendanceList>('/attendances/me', { params })
    return response.data
  }

  async checkIn(payload: CheckInDto): Promise<Attendance> {
    const form = new FormData()
    form.append('photo', payload.photo)
    if (payload.notes) form.append('notes', payload.notes)
    if (payload.clientReportedAt) form.append('clientReportedAt', payload.clientReportedAt)
    const response = await this.http.post<Schemas['AttendanceResponseDto']>('/attendances/check-in', form)
    return response.data
  }

  async checkOut(payload: CheckOutDto): Promise<Attendance> {
    const form = new FormData()
    form.append('photo', payload.photo)
    const response = await this.http.post<Schemas['AttendanceResponseDto']>('/attendances/check-out', form)
    return response.data
  }

  async list(params: AttendanceListParams): Promise<ListResponse<Attendance>> {
    const response = await this.http.get<AttendanceList>('/attendances', { params })
    return response.data
  }

  async getSummary(date: IsoDate): Promise<AttendanceSummary> {
    const response = await this.http.get<Schemas['AttendanceSummaryResponseDto']>('/attendances/summary', {
      params: { date },
    })
    return response.data
  }

  async getPhoto(photoUrl: string, type?: AttendancePhotoType): Promise<Blob> {
    const response = await this.http.get<Blob>(resolveApiPath(photoUrl), {
      responseType: 'blob',
      params: type ? { type } : undefined,
    })
    return response.data
  }
}
