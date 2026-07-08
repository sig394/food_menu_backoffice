'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/store'
import { rehydrateSessionAction } from '@/features/auth/auth.actions'
import { setTokens } from '@/lib/api/interceptors'
import { Header } from '@/components/dashboard/Header'
import { Sidebar } from '@/components/dashboard/Sidebar'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const { accessToken, setAccessToken, logout } = useAuthStore()

  // Sync tokens module var on every render so child effects always have auth ready.
  // useEffect fires after children, so setting this during render guarantees it's
  // available before any child's first effect runs.
  if (accessToken) {
    setTokens({ accessToken })
  }

  useEffect(() => {
    if (!accessToken) {
      // Si llegamos acá el middleware ya confirmó que hay cookie — siempre rehidratar
      rehydrateSessionAction().then((result) => {
        if (result.ok) {
          setAccessToken(result.accessToken)
          setTokens({ accessToken: result.accessToken })
        } else {
          logout()
          router.push('/login')
        }
      })
    }
  }, [accessToken])

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto bg-main-bg px-9 pt-[30px] pb-10">{children}</main>
      </div>
    </div>
  )
}
