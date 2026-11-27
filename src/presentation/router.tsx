import { createBrowserRouter, type RouteObject } from 'react-router'
import { RouteErrorPage } from '@/presentation/components/feedback/route-error'
import { GuestRoute } from '@/presentation/guards/guest-route'
import { ProtectedRoute, RoleHomeRedirect } from '@/presentation/guards/protected-route'
import { AdminLayout } from '@/presentation/layout/admin-layout'
import { AuthLayout } from '@/presentation/layout/auth-layout'
import { EmployeeLayout } from '@/presentation/layout/employee-layout'
import { RootLayout } from '@/presentation/layout/root-layout'
import HrDashboardPage from '@/presentation/pages/admin'
import MonitoringPage from '@/presentation/pages/admin/attendances'
import DepartmentListPage from '@/presentation/pages/admin/departments'
import WorkScheduleListPage from '@/presentation/pages/admin/work-schedules'
import EmployeeListPage from '@/presentation/pages/admin/employees'
import EmployeeFormPage from '@/presentation/pages/admin/employees/form'
import ChangePasswordPage from '@/presentation/pages/account/password'
import EmployeeDashboardPage from '@/presentation/pages/attendance'
import CheckInPage from '@/presentation/pages/attendance/check-in'
import HistoryPage from '@/presentation/pages/attendance/history'
import LoginPage from '@/presentation/pages/auth/login'
import NotFoundPage from '@/presentation/pages/not-found'

export const routes: RouteObject[] = [
  {
    element: <RootLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        element: <ProtectedRoute />,
        children: [{ path: '/', element: <RoleHomeRedirect /> }],
      },
      {
        element: <GuestRoute />,
        children: [{ element: <AuthLayout />, children: [{ path: '/login', element: <LoginPage /> }] }],
      },
      {
        element: <ProtectedRoute roles={['EMPLOYEE']} />,
        children: [
          {
            path: '/attendance',
            element: <EmployeeLayout />,
            children: [
              { index: true, element: <EmployeeDashboardPage /> },
              { path: 'check-in', element: <CheckInPage /> },
              { path: 'history', element: <HistoryPage /> },
              { path: 'password', element: <ChangePasswordPage backTo="/attendance" /> },
            ],
          },
        ],
      },
      {
        element: <ProtectedRoute roles={['HR_ADMIN']} />,
        children: [
          {
            path: '/admin',
            element: <AdminLayout />,
            children: [
              { index: true, element: <HrDashboardPage /> },
              { path: 'employees', element: <EmployeeListPage /> },
              { path: 'employees/new', element: <EmployeeFormPage mode="create" /> },
              { path: 'employees/:id/edit', element: <EmployeeFormPage mode="edit" /> },
              { path: 'departments', element: <DepartmentListPage /> },
              { path: 'work-schedules', element: <WorkScheduleListPage /> },
              { path: 'attendances', element: <MonitoringPage /> },
              { path: 'password', element: <ChangePasswordPage backTo="/admin" /> },
            ],
          },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]

export const router = createBrowserRouter(routes)
