import type { SessionUser } from '@/data/models/session-user.model'

export interface AuthSessionModel {
  accessToken: string
  expiresIn: number
  user: SessionUser
}
