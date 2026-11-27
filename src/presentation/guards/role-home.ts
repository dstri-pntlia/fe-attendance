import type { Role } from '@/data/models/session-user.model'

const HOME: Record<Role, string> = { EMPLOYEE: '/attendance', HR_ADMIN: '/admin' }

const AREA: Record<Role, string> = { EMPLOYEE: '/attendance', HR_ADMIN: '/admin' }

export const homeFor = (role: Role): string => HOME[role]

export function canVisit(role: Role, path: string): boolean {
  const area = AREA[role]
  return path === area || path.startsWith(`${area}/`)
}
