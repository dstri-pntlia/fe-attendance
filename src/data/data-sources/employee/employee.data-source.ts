import { inject, injectable } from 'tsyringe'
import { HttpService } from '@/common/http/http.service'
import type { ListResponse, Schemas } from '@/core/types/api'
import type { Employee, EmployeeStatus } from '@/data/models/employee.model'
import type { CreateEmployeeDto, EmployeeListParams, UpdateEmployeeDto } from '@/domain/dto/employee.dto'

export interface IEmployeeDataSource {
  list(params: EmployeeListParams): Promise<ListResponse<Employee>>
  get(id: string): Promise<Employee>
  create(payload: CreateEmployeeDto): Promise<Employee>
  update(id: string, payload: UpdateEmployeeDto): Promise<Employee>
  changeStatus(id: string, status: EmployeeStatus): Promise<Employee>
}

type EmployeeList = { data: Schemas['EmployeeResponseDto'][]; meta: Schemas['PaginationMetaDto'] }

@injectable()
export class EmployeeDataSource implements IEmployeeDataSource {
  constructor(@inject(HttpService) private readonly http: HttpService) {}

  async list(params: EmployeeListParams): Promise<ListResponse<Employee>> {
    const response = await this.http.get<EmployeeList>('/employees', { params })
    return response.data
  }

  async get(id: string): Promise<Employee> {
    const response = await this.http.get<Schemas['EmployeeResponseDto']>(`/employees/${id}`)
    return response.data
  }

  async create(payload: CreateEmployeeDto): Promise<Employee> {
    const body: Schemas['CreateEmployeeDto'] = payload
    const response = await this.http.post<Schemas['EmployeeResponseDto']>('/employees', body)
    return response.data
  }

  async update(id: string, payload: UpdateEmployeeDto): Promise<Employee> {
    const body: Schemas['UpdateEmployeeDto'] = payload
    const response = await this.http.patch<Schemas['EmployeeResponseDto']>(`/employees/${id}`, body)
    return response.data
  }

  async changeStatus(id: string, status: EmployeeStatus): Promise<Employee> {
    const body: Schemas['UpdateEmployeeStatusDto'] = { status }
    const response = await this.http.patch<Schemas['EmployeeResponseDto']>(`/employees/${id}/status`, body)
    return response.data
  }
}
