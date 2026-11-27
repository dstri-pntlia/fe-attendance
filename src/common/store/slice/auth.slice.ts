import { isLeft, isRight } from 'fp-ts/Either'
import type { StateCreator } from 'zustand'
import { container } from '@/common/di/register'
import { TOKENS } from '@/common/di/tokens'
import { configureSessionHandlers, refreshSession } from '@/common/http/session-refresh'
import { setAccessToken } from '@/common/http/session-token'
import { AppException, isAppException } from '@/core/handler/exception'
import type { AuthSessionModel } from '@/data/models/auth.model'
import type IAuthRepository from '@/domain/repositories/auth/auth-repository'
import type { AuthContext, AuthState } from '@/common/store/types/auth'

const repository = () => container.resolve<IAuthRepository>(TOKENS.AuthRepository)

const ANONYMOUS: AuthContext = { user: null, status: 'ANONYMOUS' }

export const createAuthSlice: StateCreator<AuthState, [], [], AuthState> = (set) => {
  const setContext = (context: AuthContext) => set((state) => ({ auth: { ...state.auth, context } }))

  const startSession = (session: AuthSessionModel) => {
    setAccessToken(session.accessToken)
    setContext({ user: session.user, status: 'AUTHENTICATED' })
  }

  const clearSession = () => {
    setAccessToken(null)
    setContext(ANONYMOUS)
  }

  configureSessionHandlers({
    refresh: async () => {
      const result = await repository().refresh()
      if (isLeft(result)) throw new AppException(result.left)
      startSession(result.right)
      return result.right.accessToken
    },
    onExpired: clearSession,
  })

  return {
    auth: {
      context: { user: null, status: 'BOOTSTRAPPING' },
      actions: {
        bootstrap: async () => {
          setContext({ user: null, status: 'BOOTSTRAPPING' })
          try {
            await refreshSession()
          } catch (error) {
            setAccessToken(null)
            const unreachable = isAppException(error) && error.code === 'NETWORK_ERROR'
            setContext(unreachable ? { user: null, status: 'UNREACHABLE' } : ANONYMOUS)
          }
        },

        login: async (payload) => {
          const result = await repository().login(payload)
          if (isRight(result)) startSession(result.right)
          return result
        },

        logout: async () => {
          await repository().logout()
          clearSession()
        },

        endSession: clearSession,
      },
    },
  }
}
