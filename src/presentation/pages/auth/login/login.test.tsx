import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { createMemoryRouter, RouterProvider, useLocation } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { useAppStore } from '@/common/store/app.store'
import LoginPage from '@/presentation/pages/auth/login'
import { apiError, employeeUser, hrUser, sessionBody } from '../../../../../tests/msw/auth-handlers'
import { API, server } from '../../../../../tests/msw/server'

function Landed() {
  return <p>landed at {useLocation().pathname}</p>
}

function renderLogin(from?: string) {
  const router = createMemoryRouter(
    [
      { path: '/login', element: <LoginPage /> },
      { path: '*', element: <Landed /> },
    ],
    { initialEntries: [{ pathname: '/login', state: from ? { from } : null }] },
  )
  render(<RouterProvider router={router} />)
}

async function submit(email: string, password: string) {
  const user = userEvent.setup()
  if (email) await user.type(screen.getByLabelText('Email'), email)
  if (password) await user.type(screen.getByLabelText('Password'), password)
  await user.click(screen.getByRole('button', { name: 'Sign in' }))
}

function loginAnswers(response: () => Response) {
  const calls: unknown[] = []
  server.use(
    http.post(`${API}/auth/login`, async ({ request }) => {
      calls.push(await request.json())
      return response()
    }),
  )
  return calls
}

describe('LoginPage', () => {
  beforeEach(() =>
    useAppStore.setState((state) => ({ auth: { ...state.auth, context: { user: null, status: 'ANONYMOUS' } } })),
  )

  it('validates fields before calling the API', async () => {
    const calls = loginAnswers(() => HttpResponse.json(sessionBody(hrUser)))
    renderLogin()

    await submit('not-an-email', '')

    expect(await screen.findByText('Enter a valid email address.')).toBeInTheDocument()
    expect(screen.getByText('Enter your password.')).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true')
    expect(calls).toHaveLength(0)
  })

  it('shows one generic message for invalid credentials', async () => {
    loginAnswers(() => apiError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.'))
    renderLogin()

    await submit('budi@example.com', 'wrong-password')

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password.')
  })

  it('explains the rate limit', async () => {
    loginAnswers(() => apiError(429, 'TOO_MANY_REQUESTS', 'ThrottlerException: Too Many Requests'))
    renderLogin()

    await submit('budi@example.com', 'wrong-password')

    expect(await screen.findByRole('alert')).toHaveTextContent(/Too many sign-in attempts/)
  })

  it('sends the trimmed email and redirects HR to the admin area', async () => {
    const calls = loginAnswers(() => HttpResponse.json(sessionBody(hrUser)))
    renderLogin()

    await submit('  hr@example.com ', 'Admin12345')

    expect(await screen.findByText('landed at /admin')).toBeInTheDocument()
    expect(calls).toEqual([{ email: 'hr@example.com', password: 'Admin12345' }])
  })

  it('returns to the requested page when it belongs to the role', async () => {
    loginAnswers(() => HttpResponse.json(sessionBody(hrUser)))
    renderLogin('/admin/employees')

    await submit('hr@example.com', 'Admin12345')

    expect(await screen.findByText('landed at /admin/employees')).toBeInTheDocument()
  })

  it('ignores a requested page from another role and goes home instead', async () => {
    loginAnswers(() => HttpResponse.json(sessionBody(employeeUser)))
    renderLogin('/admin/employees')

    await submit('budi@example.com', 'Employee123')

    expect(await screen.findByText('landed at /attendance')).toBeInTheDocument()
  })
})
