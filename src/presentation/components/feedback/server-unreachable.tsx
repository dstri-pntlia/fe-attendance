import { AppException } from '@/core/handler/exception'
import { ErrorState } from '@/presentation/components/ui/states'

const unreachable = new AppException({ status: 0, code: 'NETWORK_ERROR', message: 'Cannot reach the server.' })

export function ServerUnreachable({ onRetry }: { onRetry: () => void }) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-canvas px-6">
      <ErrorState
        error={unreachable}
        onRetry={onRetry}
        className="w-full max-w-md rounded-2xl border border-line bg-surface shadow-card"
      />
    </main>
  )
}
