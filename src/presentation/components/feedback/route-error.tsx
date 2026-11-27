import { isRouteErrorResponse, useRouteError } from 'react-router'
import { ErrorState } from '@/presentation/components/ui/states'
import NotFoundPage from '@/presentation/pages/not-found'

export function RouteErrorPage() {
  const error = useRouteError()
  if (isRouteErrorResponse(error) && error.status === 404) return <NotFoundPage />
  return (
    <main className="flex min-h-dvh items-center justify-center bg-canvas px-6">
      <ErrorState
        title="This page crashed"
        onRetry={() => window.location.reload()}
        className="rounded-2xl border border-line bg-surface shadow-card"
      />
    </main>
  )
}
