'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/store'
import { logoutAction } from '@/features/auth/auth.actions'

function initials(name: string) {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

export function Header() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const user = useAuthStore((s) => s.user)
  const activeBranch = useAuthStore((s) => s.activeBranch)
  const logout = useAuthStore((s) => s.logout)

  const handleLogout = async () => {
    await logoutAction()
    logout()
    router.push('/login')
  }

  return (
    <header className="h-[58px] bg-warm-white border-b border-border flex items-center justify-between px-6 shrink-0 z-10">
      {/* Logo */}
      <div className="flex items-center gap-2.5">
        <span className="font-display text-[26px] font-normal tracking-[0.14em] text-foreground leading-none">
          Smart Menu
        </span>
        <div className="w-[5px] h-[5px] rounded-full bg-terra shrink-0 mt-px" />
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-2">
        {/* Profile */}
        <div className="relative">
          <button
            onClick={() => setOpen((v) => !v)}
            className={cn(
              'flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-full border transition-colors select-none',
              open
                ? 'bg-terra/[0.08] border-terra/20'
                : 'border-transparent hover:bg-terra/[0.08] hover:border-border',
            )}
          >
            <div className="w-[30px] h-[30px] rounded-full bg-terra flex items-center justify-center text-[11.5px] font-semibold text-cream shrink-0">
              {user ? initials(user.name) : '?'}
            </div>
            <span className="text-[13px] font-medium text-espresso-mid hidden sm:block">
              {user?.name ?? ''}
            </span>
            <svg
              className={cn(
                'text-espresso-mid/30 transition-transform duration-200 shrink-0',
                open && 'rotate-180',
              )}
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>

          {open && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
              <div className="absolute top-[calc(100%+7px)] right-0 min-w-[210px] bg-warm-white border border-espresso/[0.15] rounded-xl shadow-[0_12px_40px_rgba(35,20,7,0.13),0_2px_8px_rgba(35,20,7,0.05)] p-1.5 z-20">
                {/* User info */}
                <div className="px-2.5 pt-2.5 pb-3 border-b border-border mb-1.5">
                  <p className="text-[13.5px] font-semibold text-foreground">{user?.name}</p>
                  <p className="text-[11.5px] text-espresso-mid/44 mt-0.5">
                    {activeBranch?.role} · {activeBranch?.name}
                  </p>
                </div>

                <button className="w-full flex items-center gap-2.5 px-2.5 py-2.5 rounded-md text-[13px] text-espresso-mid hover:bg-terra/[0.08] hover:text-terra transition-colors text-left">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  >
                    <circle cx="12" cy="8" r="4" />
                    <path d="M4 20c0-4 3.58-7 8-7s8 3 8 7" />
                  </svg>
                  Mi perfil
                </button>

                <button className="w-full flex items-center gap-2.5 px-2.5 py-2.5 rounded-md text-[13px] text-espresso-mid hover:bg-terra/[0.08] hover:text-terra transition-colors text-left">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  >
                    <circle cx="12" cy="12" r="3" />
                    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06-.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                  </svg>
                  Configuración
                </button>

                <div className="h-px bg-border my-1" />

                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2.5 rounded-md text-[13px] text-red-600/70 hover:bg-red-600/[0.07] hover:text-red-600 transition-colors text-left"
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  >
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                    <polyline points="16 17 21 12 16 7" />
                    <line x1="21" y1="12" x2="9" y2="12" />
                  </svg>
                  Cerrar sesión
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
