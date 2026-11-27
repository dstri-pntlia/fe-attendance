import { inject, injectable } from 'tsyringe'
import { HttpService } from '@/common/http/http.service'
import type { Schemas } from '@/core/types/api'
import type { Department } from '@/data/models/department.model'
import type { CreateDepartmentDto, UpdateDepartmentDto } from '@/domain/dto/department.dto'

export interface IDepartmentDataSource {
  list(): Promise<Department[]>
  create(payload: CreateDepartmentDto): Promise<Department>
  update(id: string, payload: UpdateDepartmentDto): Promise<Department>
  remove(id: string): Promise<void>
}

@injectable()
export class DepartmentDataSource implements IDepartmentDataSource {
  constructor(@inject(HttpService) private readonly http: HttpService) {}

  async list(): Promise<Department[]> {
    const response = await this.http.get<Schemas['DepartmentResponseDto'][]>('/departments')
    return response.data
  }

  async create(payload: CreateDepartmentDto): Promise<Department> {
    const body: Schemas['CreateDepartmentDto'] = payload
    const response = await this.http.post<Schemas['DepartmentResponseDto']>('/departments', body)
    return response.data
  }

  async update(id: string, payload: UpdateDepartmentDto): Promise<Department> {
    const body: Schemas['UpdateDepartmentDto'] = payload
    const response = await this.http.patch<Schemas['DepartmentResponseDto']>(`/departments/${id}`, body)
    return response.data
  }

  async remove(id: string): Promise<void> {
    await this.http.delete(`/departments/${id}`)
  }
}
