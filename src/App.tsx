import { QueryClientProvider } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { RouterProvider } from 'react-router'
import { useAppStore } from '@/common/store/app.store'
import { ToastProvider } from '@/presentation/components/ui/toast'
import { createQueryClient } from '@/presentation/queries/query-client'
import { router } from '@/presentation/router'

export default function App() {
  const [queryClient] = useState(createQueryClient)

  useEffect(() => {
    void useAppStore.getState().auth.actions.bootstrap()
  }, [])

  useEffect(
    () =>
      useAppStore.subscribe((state, previous) => {
        const before = previous.auth.context.user?.id
        if (before && before !== state.auth.context.user?.id) queryClient.clear()
      }),
    [queryClient],
  )

  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <RouterProvider router={router} />
      </ToastProvider>
    </QueryClientProvider>
  )
}
