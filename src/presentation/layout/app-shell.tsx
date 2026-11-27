import { useState, type ComponentType } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router'
import { useSessionActions } from '@/common/store/hooks/use-session'
import type { SessionUser } from '@/data/models/session-user.model'
import { Avatar } from '@/presentation/components/ui/avatar'
import { Button } from '@/presentation/components/ui/button'
import { LockIcon, LogOutIcon, LogoMark, type IconProps } from '@/presentation/components/ui/icons'
import { Modal } from '@/presentation/components/ui/modal'
import { useNow } from '@/common/hooks/use-now'
import { cn } from '@/common/lib/cn'
import { APP_TIMEZONE_LABEL, formatDate, formatTime, todayInJakarta } from '@/common/lib/datetime'

export interface NavItem {
  to: string
  label: string
  icon: ComponentType<IconProps>
  end?: boolean
  primary?: boolean
}

interface AppShellProps {
  user: SessionUser
  workspaceLabel: string
  nav: NavItem[]
  homePath: string
  passwordPath: string
}

const roleLabels = { EMPLOYEE: 'Employee', HR_ADMIN: 'HR Admin' } as const

function displayName(user: SessionUser) {
  return user.employee?.fullName ?? user.email
}

function Sidebar({
  user,
  workspaceLabel,
  nav,
  homePath,
  onLogout,
  loggingOut,
  onOpenAccount,
}: AppShellProps & { onLogout: () => void; loggingOut: boolean; onOpenAccount: () => void }) {
  const name = displayName(user)
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-ink-950 lg:flex">
      <div className="px-5 pt-5 pb-6">
        <Link to={homePath} className="flex items-center gap-3 rounded-lg focus-visible:outline-brand-300">
          <LogoMark size={32} />
          <span className="leading-tight">
            <span className="block text-[15px] font-semibold tracking-tight text-white">WorkTrack</span>
            <span className="block text-2xs font-medium tracking-wider text-brand-300/80 uppercase">
              {workspaceLabel}
            </span>
          </span>
        </Link>
      </div>
      <nav aria-label="Main" className="flex-1 px-3">
        <p className="px-3 pb-2 text-2xs font-semibold tracking-wider text-slate-500 uppercase">Menu</p>
        <ul className="space-y-0.5">
          {nav.map(({ to, label, icon: Icon, end }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  cn(
                    'group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-brand-300',
                    isActive ? 'bg-ink-800 text-white' : 'text-slate-400 hover:bg-ink-900 hover:text-slate-100',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      aria-hidden="true"
                      className={cn(
                        'absolute top-2 bottom-2 left-0 w-0.5 rounded-full bg-brand-400 transition-opacity',
                        isActive ? 'opacity-100' : 'opacity-0',
                      )}
                    />
                    <Icon size={18} className={isActive ? 'text-brand-300' : 'text-slate-500 group-hover:text-slate-300'} />
                    {label}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="m-3 rounded-xl bg-ink-900 p-3 ring-1 ring-white/5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenAccount}
            className="flex min-w-0 flex-1 items-center gap-3 rounded-lg text-left focus-visible:outline-brand-300"
          >
            <Avatar name={name} size="sm" className="ring-2 ring-ink-950" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium text-white">{name}</span>
              <span className="block truncate text-xs text-slate-400">{roleLabels[user.role]}</span>
            </span>
          </button>
          <button
            type="button"
            onClick={onLogout}
            disabled={loggingOut}
            aria-label="Log out"
            title="Log out"
            className="flex size-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-ink-800 hover:text-white focus-visible:outline-brand-300 disabled:opacity-60"
          >
            <LogOutIcon size={17} />
          </button>
        </div>
      </div>
    </aside>
  )
}

function BottomNav({ nav }: { nav: NavItem[] }) {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 pb-safe backdrop-blur-md lg:hidden"
    >
      <ul
        className="mx-auto grid h-[4.5rem] max-w-md"
        style={{ gridTemplateColumns: `repeat(${nav.length}, minmax(0, 1fr))` }}
      >
        {nav.map(({ to, label, icon: Icon, end, primary }) => (
          <li key={to} className="flex">
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  'flex flex-1 flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors focus-visible:-outline-offset-4',
                  isActive ? 'text-brand-700' : 'text-slate-500 hover:text-slate-800',
                )
              }
            >
              {({ isActive }) =>
                primary ? (
                  <>
                    <span
                      className={cn(
                        '-mt-7 flex size-14 items-center justify-center rounded-full text-white shadow-raised ring-4 ring-canvas transition-colors',
                        isActive ? 'bg-brand-700' : 'bg-brand-600',
                      )}
                    >
                      <Icon size={24} strokeWidth={2} />
                    </span>
                    <span className={isActive ? 'text-brand-700' : 'text-slate-700'}>{label}</span>
                  </>
                ) : (
                  <>
                    <span
                      className={cn(
                        'flex h-8 w-14 items-center justify-center rounded-full transition-colors',
                        isActive && 'bg-brand-50',
                      )}
                    >
                      <Icon size={22} strokeWidth={isActive ? 2 : 1.75} />
                    </span>
                    {label}
                  </>
                )
              }
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

function ClockChip() {
  const now = useNow(1000 * 15)
  return (
    <div className="flex min-w-0 items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1.5 text-[13px] text-slate-600 shadow-card sm:gap-2 sm:px-3">
      <span className="relative flex size-2 shrink-0" aria-hidden="true">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand-400 opacity-50" />
        <span className="relative inline-flex size-2 rounded-full bg-brand-500" />
      </span>
      <span className="hidden sm:inline">{formatDate(todayInJakarta(now), 'short')}</span>
      <span className="hidden text-slate-300 sm:inline" aria-hidden="true">
        ·
      </span>
      <span className="font-medium whitespace-nowrap text-slate-800 tabular-nums">
        {formatTime(now)} {APP_TIMEZONE_LABEL}
      </span>
    </div>
  )
}

export function AppShell(props: AppShellProps) {
  const { user, workspaceLabel, nav, homePath, passwordPath } = props
  const [accountOpen, setAccountOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const { logout } = useSessionActions()
  const navigate = useNavigate()
  const name = displayName(user)

  async function handleLogout() {
    setLoggingOut(true)
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-dvh">
      <a
        href="#main"
        className="sr-only z-[70] rounded-lg bg-surface px-4 py-2 text-sm font-medium shadow-raised focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>

      <Sidebar
        {...props}
        onLogout={handleLogout}
        loggingOut={loggingOut}
        onOpenAccount={() => setAccountOpen(true)}
      />

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-line/80 bg-canvas/90 backdrop-blur-md">
          <div className="mx-auto flex h-14 max-w-7xl items-center gap-2 px-4 sm:h-16 sm:gap-3 sm:px-6 lg:px-10">
            <Link to={homePath} className="-ml-1 flex min-w-0 min-h-10 items-center gap-2.5 rounded-lg px-1 lg:hidden">
              <LogoMark size={28} className="shrink-0" />
              <span className="min-w-0 leading-tight">
                <span className="block truncate text-[15px] font-semibold tracking-tight">WorkTrack</span>
                <span className="block truncate text-2xs font-medium tracking-wider text-brand-700 uppercase">
                  {workspaceLabel}
                </span>
              </span>
            </Link>
            <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
              <ClockChip />
              <button
                type="button"
                onClick={() => setAccountOpen(true)}
                aria-label={`Account: ${name}`}
                className="flex size-11 items-center justify-center rounded-full lg:hidden"
              >
                <Avatar name={name} size="sm" />
              </button>
            </div>
          </div>
        </header>
        <main
          id="main"
          tabIndex={-1}
          className="mx-auto max-w-7xl px-4 pt-5 pb-nav outline-none sm:px-6 sm:pt-8 lg:px-10 lg:pb-10"
        >
          <Outlet />
        </main>
      </div>

      <BottomNav nav={nav} />

      <Modal open={accountOpen} onClose={() => setAccountOpen(false)} title="Account" size="sm">
        <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3 ring-1 ring-line">
          <Avatar name={name} size="lg" />
          <div className="min-w-0">
            <p className="truncate text-base font-semibold text-slate-900">{name}</p>
            <p className="truncate text-sm text-slate-500">{user.email}</p>
            <p className="mt-0.5 text-xs font-medium text-brand-700">{roleLabels[user.role]}</p>
          </div>
        </div>
        <Link
          to={passwordPath}
          onClick={() => setAccountOpen(false)}
          className="mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-line bg-surface px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-brand-600"
        >
          <LockIcon size={17} />
          Change password
        </Link>
        <Button
          variant="secondary"
          size="lg"
          leftIcon={<LogOutIcon size={18} />}
          className="mt-2 w-full text-rose-700"
          isLoading={loggingOut}
          loadingText="Logging out…"
          onClick={handleLogout}
        >
          Log out
        </Button>
      </Modal>
    </div>
  )
}
