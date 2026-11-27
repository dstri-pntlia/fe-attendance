import { ActivityIcon, LayoutIcon, UsersIcon } from '@/presentation/components/ui/icons'
import { useCurrentUser } from '@/common/store/hooks/use-session'
import { AppShell, type NavItem } from '@/presentation/layout/app-shell'

const nav: NavItem[] = [
  { to: '/admin', label: 'Overview', icon: LayoutIcon, end: true },
  { to: '/admin/employees', label: 'Employees', icon: UsersIcon },
  { to: '/admin/attendances', label: 'Attendance', icon: ActivityIcon },
]

export function AdminLayout() {
  const user = useCurrentUser()
  return (
    <AppShell user={user} workspaceLabel="HR Admin" nav={nav} homePath="/admin" passwordPath="/admin/password" />
  )
}
