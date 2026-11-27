export interface SessionHandlers {
  refresh: () => Promise<string>
  onExpired: () => void
}

let handlers: SessionHandlers | null = null
let inFlight: Promise<string> | null = null

export function configureSessionHandlers(next: SessionHandlers | null): void {
  handlers = next
}

export function refreshSession(): Promise<string> {
  if (!handlers) return Promise.reject(new Error('Session handlers are not configured.'))
  if (!inFlight) {
    inFlight = handlers.refresh().finally(() => {
      inFlight = null
    })
  }
  return inFlight
}

export function expireSession(): void {
  handlers?.onExpired()
}
