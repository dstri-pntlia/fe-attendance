import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import { createAuthSlice } from '@/common/store/slice/auth.slice'
import type { AuthState } from '@/common/store/types/auth'

export type AppState = AuthState

export const useAppStore = create<AppState>()(
  devtools((...a) => ({ ...createAuthSlice(...a) }), { name: 'worktrack', enabled: import.meta.env.DEV }),
)
