import { useTodayAttendance } from '@/presentation/queries/attendance.queries'
import { CameraIcon, CheckCircleIcon, HistoryIcon, LayoutIcon } from '@/presentation/components/ui/icons'
import { useCurrentUser } from '@/common/store/hooks/use-session'
import { AppShell, type NavItem } from '@/presentation/layout/app-shell'

function navFor(checkedIn: boolean, checkedOut: boolean): NavItem[] {
  const action: NavItem = checkedOut
    ? { to: '/attendance/check-in', label: 'Done', icon: CheckCircleIcon, primary: true }
    : checkedIn
      ? { to: '/attendance/check-in', label: 'Check out', icon: CameraIcon, primary: true }
      : { to: '/attendance/check-in', label: 'Check in', icon: CameraIcon, primary: true }

  return [
    { to: '/attendance', label: 'Home', icon: LayoutIcon, end: true },
    action,
    { to: '/attendance/history', label: 'History', icon: HistoryIcon },
  ]
}

export function EmployeeLayout() {
  const user = useCurrentUser()
  const today = useTodayAttendance()
  const nav = navFor(Boolean(today.data?.checkedIn), Boolean(today.data?.attendance?.checkOutAt))

  return (
    <AppShell
      user={user}
      workspaceLabel="Employee"
      nav={nav}
      homePath="/attendance"
      passwordPath="/attendance/password"
    />
  )
}
