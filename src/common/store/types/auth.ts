import type { Either } from 'fp-ts/Either'
import type { TAppException } from '@/core/handler/exception'
import type { AuthSessionModel } from '@/data/models/auth.model'
import type { SessionUser } from '@/data/models/session-user.model'
import type { LoginDto } from '@/domain/dto/auth.dto'

export type AuthStatus = 'BOOTSTRAPPING' | 'ANONYMOUS' | 'AUTHENTICATED' | 'UNREACHABLE'

export interface AuthContext {
  user: SessionUser | null
  status: AuthStatus
}

export interface AuthActions {
  bootstrap: () => Promise<void>
  login: (payload: LoginDto) => Promise<Either<TAppException, AuthSessionModel>>
  logout: () => Promise<void>
  endSession: () => void
}

export interface AuthState {
  auth: {
    context: AuthContext
    actions: AuthActions
  }
}
