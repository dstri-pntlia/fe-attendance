import { useMemo, useSyncExternalStore } from 'react'

const subscribers = new Map<number, (onChange: () => void) => () => void>()

function subscribeEvery(intervalMs: number) {
  let subscribe = subscribers.get(intervalMs)
  if (!subscribe) {
    subscribe = (onChange) => {
      const id = window.setInterval(onChange, intervalMs)
      return () => window.clearInterval(id)
    }
    subscribers.set(intervalMs, subscribe)
  }
  return subscribe
}

export function useNow(intervalMs = 1000): Date {
  const timestamp = useSyncExternalStore(
    subscribeEvery(intervalMs),
    () => Math.floor(Date.now() / intervalMs) * intervalMs,
  )
  return useMemo(() => new Date(timestamp), [timestamp])
}
