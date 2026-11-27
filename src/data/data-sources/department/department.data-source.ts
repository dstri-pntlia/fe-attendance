import { inject, injectable } from 'tsyringe'
import { HttpService } from '@/common/http/http.service'
import type { Schemas } from '@/core/types/api'
import type { Department } from '@/data/models/department.model'

export interface IDepartmentDataSource {
  list(): Promise<Department[]>
}

@injectable()
export class DepartmentDataSource implements IDepartmentDataSource {
  constructor(@inject(HttpService) private readonly http: HttpService) {}

  async list(): Promise<Department[]> {
    const response = await this.http.get<Schemas['DepartmentResponseDto'][]>('/departments')
    return response.data
  }
}
