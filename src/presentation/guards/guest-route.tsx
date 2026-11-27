import { Navigate, Outlet } from 'react-router'
import { useSession } from '@/common/store/hooks/use-session'
import { homeFor } from '@/presentation/guards/role-home'

export function GuestRoute() {
  const { user } = useSession()
  if (user) return <Navigate to={homeFor(user.role)} replace />
  return <Outlet />
}
