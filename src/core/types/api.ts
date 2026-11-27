export type IsoDate = string
export type IsoDateTime = string

export interface ListMeta {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface ListResponse<T> {
  data: T[]
  meta: ListMeta
}

export interface PageParams {
  page?: number
  limit?: number
  sort?: string
}

export type { components, paths } from '@/core/types/generated/schema'
export type Schemas = import('@/core/types/generated/schema').components['schemas']
