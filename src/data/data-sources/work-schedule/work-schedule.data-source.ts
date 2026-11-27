import { inject, injectable } from 'tsyringe'
import { HttpService } from '@/common/http/http.service'
import type { Schemas } from '@/core/types/api'
import type { WorkSchedule } from '@/data/models/work-schedule.model'
import type { CreateWorkScheduleDto, UpdateWorkScheduleDto } from '@/domain/dto/work-schedule.dto'

export interface IWorkScheduleDataSource {
  list(): Promise<WorkSchedule[]>
  create(payload: CreateWorkScheduleDto): Promise<WorkSchedule>
  update(id: string, payload: UpdateWorkScheduleDto): Promise<WorkSchedule>
  remove(id: string): Promise<void>
}

@injectable()
export class WorkScheduleDataSource implements IWorkScheduleDataSource {
  constructor(@inject(HttpService) private readonly http: HttpService) {}

  async list(): Promise<WorkSchedule[]> {
    const response = await this.http.get<Schemas['WorkScheduleResponseDto'][]>('/work-schedules')
    return response.data
  }

  async create(payload: CreateWorkScheduleDto): Promise<WorkSchedule> {
    const body: Schemas['CreateWorkScheduleDto'] = payload
    const response = await this.http.post<Schemas['WorkScheduleResponseDto']>('/work-schedules', body)
    return response.data
  }

  async update(id: string, payload: UpdateWorkScheduleDto): Promise<WorkSchedule> {
    const body: Schemas['UpdateWorkScheduleDto'] = payload
    const response = await this.http.patch<Schemas['WorkScheduleResponseDto']>(`/work-schedules/${id}`, body)
    return response.data
  }

  async remove(id: string): Promise<void> {
    await this.http.delete(`/work-schedules/${id}`)
  }
}
