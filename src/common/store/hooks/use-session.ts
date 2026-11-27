import { useAppStore } from '@/common/store/app.store'
import type { SessionUser } from '@/data/models/session-user.model'

export const useSession = () => useAppStore((state) => state.auth.context)

export const useSessionActions = () => useAppStore((state) => state.auth.actions)

export function useCurrentUser(): SessionUser {
  const user = useAppStore((state) => state.auth.context.user)
  if (!user) throw new Error('useCurrentUser() used outside an authenticated route.')
  return user
}
