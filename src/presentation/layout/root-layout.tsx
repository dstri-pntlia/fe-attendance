import { Outlet } from 'react-router'
import { useSession, useSessionActions } from '@/common/store/hooks/use-session'
import { ServerUnreachable } from '@/presentation/components/feedback/server-unreachable'
import { Spinner } from '@/presentation/components/ui/spinner'

export function RootLayout() {
  const { status } = useSession()
  const { bootstrap } = useSessionActions()

  if (status === 'BOOTSTRAPPING') {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-canvas" aria-busy="true">
        <div role="status" className="flex items-center gap-3 text-sm text-slate-500">
          <Spinner size={20} />
          Loading your session…
        </div>
      </main>
    )
  }

  if (status === 'UNREACHABLE') return <ServerUnreachable onRetry={() => void bootstrap()} />

  return <Outlet />
}
