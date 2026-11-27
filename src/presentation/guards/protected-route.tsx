import { Navigate, Outlet, useLocation } from 'react-router'
import { useSession } from '@/common/store/hooks/use-session'
import type { Role } from '@/data/models/session-user.model'
import { homeFor } from '@/presentation/guards/role-home'

export interface RedirectState {
  from?: string
  passwordChanged?: boolean
}

export function ProtectedRoute({ roles }: { roles?: Role[] }) {
  const { user } = useSession()
  const location = useLocation()

  if (!user) {
    const state: RedirectState = { from: `${location.pathname}${location.search}` }
    return <Navigate to="/login" replace state={state} />
  }
  if (roles && !roles.includes(user.role)) return <Navigate to={homeFor(user.role)} replace />

  return <Outlet />
}

export function RoleHomeRedirect() {
  const { user } = useSession()
  return <Navigate to={user ? homeFor(user.role) : '/login'} replace />
}
