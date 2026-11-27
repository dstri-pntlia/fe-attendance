import { env } from '@/core/constants/env'

export function resolveApiPath(path: string, origin: string = env.apiOrigin): string {
  return new URL(path, origin).toString()
}
