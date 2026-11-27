import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider, useLocation } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { useAppStore } from '@/common/store/app.store'
import type { SessionUser } from '@/data/models/session-user.model'
import { GuestRoute } from '@/presentation/guards/guest-route'
import { ProtectedRoute, RoleHomeRedirect, type RedirectState } from '@/presentation/guards/protected-route'
import { employeeUser, hrUser } from '../../../tests/msw/auth-handlers'

function Where({ label }: { label: string }) {
  const location = useLocation()
  const from = (location.state as RedirectState | null)?.from
  return (
    <p>
      {label} at {location.pathname}
      {from ? ` from ${from}` : ''}
    </p>
  )
}

function renderAt(path: string) {
  const router = createMemoryRouter(
    [
      { element: <ProtectedRoute />, children: [{ path: '/', element: <RoleHomeRedirect /> }] },
      { element: <GuestRoute />, children: [{ path: '/login', element: <Where label="login" /> }] },
      {
        element: <ProtectedRoute roles={['EMPLOYEE']} />,
        children: [{ path: '/attendance/*', element: <Where label="employee area" /> }],
      },
      {
        element: <ProtectedRoute roles={['HR_ADMIN']} />,
        children: [{ path: '/admin/*', element: <Where label="admin area" /> }],
      },
    ],
    { initialEntries: [path] },
  )
  render(<RouterProvider router={router} />)
}

const signIn = (user: SessionUser | null) =>
  useAppStore.setState((state) => ({
    auth: { ...state.auth, context: { user, status: user ? 'AUTHENTICATED' : 'ANONYMOUS' } },
  }))

describe('route guards', () => {
  beforeEach(() => signIn(null))

  it('sends anonymous visitors to /login, remembering where they were going', async () => {
    renderAt('/admin/employees?page=2')
    expect(await screen.findByText('login at /login from /admin/employees?page=2')).toBeInTheDocument()
  })

  it('sends a signed-in user with the wrong role to their own home', async () => {
    signIn(employeeUser)
    renderAt('/admin/employees')
    expect(await screen.findByText('employee area at /attendance')).toBeInTheDocument()
  })

  it('lets the right role through', async () => {
    signIn(hrUser)
    renderAt('/admin/attendances')
    expect(await screen.findByText('admin area at /admin/attendances')).toBeInTheDocument()
  })

  it('redirects / by role', async () => {
    signIn(hrUser)
    renderAt('/')
    expect(await screen.findByText('admin area at /admin')).toBeInTheDocument()
  })

  it('keeps signed-in users away from /login', async () => {
    signIn(employeeUser)
    renderAt('/login')
    expect(await screen.findByText('employee area at /attendance')).toBeInTheDocument()
  })
})
