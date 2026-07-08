import { create } from 'zustand'
import { devtools, persist } from 'zustand/middleware'
import type { AuthUser, Branch, Restaurant } from '@/types/auth'

interface PendingAuth {
  preAuthToken: string
  branches: Branch[]
}

interface AuthState {
  user: AuthUser | null
  activeBranch: Branch | null
  restaurant: Restaurant | null
  scope: 'restaurant' | 'branch' | null
  accessToken: string | null
  isAuthenticated: boolean
  pendingAuth: PendingAuth | null
}

interface AuthActions {
  setSession: (user: AuthUser, branch: Branch, accessToken: string) => void
  setOwnerSession: (user: AuthUser, restaurant: Restaurant, accessToken: string) => void
  setAccessToken: (token: string) => void
  setPendingAuth: (data: PendingAuth) => void
  clearPendingAuth: () => void
  logout: () => void
}

type AuthStore = AuthState & AuthActions

export const useAuthStore = create<AuthStore>()(
  devtools(
    persist(
      (set) => ({
        user: null,
        activeBranch: null,
        restaurant: null,
        scope: null,
        accessToken: null,
        isAuthenticated: false,
        pendingAuth: null,

        setSession: (user, branch, accessToken) =>
          set({
            user,
            activeBranch: branch,
            restaurant: null,
            scope: 'branch',
            accessToken,
            isAuthenticated: true,
          }),

        setOwnerSession: (user, restaurant, accessToken) =>
          set({
            user,
            restaurant,
            activeBranch: null,
            scope: 'restaurant',
            accessToken,
            isAuthenticated: true,
          }),

        setAccessToken: (token) => set({ accessToken: token }),

        setPendingAuth: (data) => set({ pendingAuth: data }),

        clearPendingAuth: () => set({ pendingAuth: null }),

        logout: () =>
          set({
            user: null,
            activeBranch: null,
            restaurant: null,
            scope: null,
            accessToken: null,
            isAuthenticated: false,
          }),
      }),
      {
        name: 'auth-storage',
        partialize: (state) => ({
          user: state.user,
          activeBranch: state.activeBranch,
          restaurant: state.restaurant,
          scope: state.scope,
          isAuthenticated: state.isAuthenticated,
          // accessToken and pendingAuth intentionally NOT persisted
        }),
      },
    ),
  ),
)
