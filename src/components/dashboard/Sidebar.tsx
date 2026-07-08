'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

// ── Icon components ────────────────────────────────────────────────────────

function IconHome() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  )
}

function IconOrders() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16l4-2 4 2 4-2 4 2V8z" />
      <path d="M14 2v6h6" />
      <line x1="8" y1="13" x2="16" y2="13" />
      <line x1="8" y1="17" x2="16" y2="17" />
    </svg>
  )
}

function IconBranches() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  )
}

function IconCategories() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 6h16M4 12h10M4 18h6" />
    </svg>
  )
}

function IconProducts() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
      <path d="M7 2v20" />
      <path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zm0 0v7" />
    </svg>
  )
}

function IconLanding() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M3 9h18" />
      <path d="M7 14l3-3 3 2 4-4" />
    </svg>
  )
}

function IconChevronDown() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  )
}

function IconSettings() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06-.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  )
}

// ── Nav data ───────────────────────────────────────────────────────────────

type NavChild = {
  href: string
  label: string
}

type NavItem = {
  href: string
  label: string
  Icon: () => JSX.Element
  badge?: number
  children?: NavChild[]
}

const NAV_PRINCIPAL: NavItem[] = [
  { href: '/home', label: 'Panel Principal', Icon: IconHome },
  { href: '/orders', label: 'Pedidos', Icon: IconOrders, badge: 12 },
]

const NAV_GESTION: NavItem[] = [
  { href: '/categories', label: 'Categorías', Icon: IconCategories },
  { href: '/products', label: 'Comidas', Icon: IconProducts },
  { href: '/branches', label: 'Sucursales', Icon: IconBranches },
  {
    href: '/landing',
    label: 'Landing',
    Icon: IconLanding,
    children: [
      { href: '/landing/banner', label: 'Banner' },
      { href: '/landing/story', label: 'Historia' },
      { href: '/landing/space', label: 'Nuestro espacio' },
      { href: '/landing/footer', label: 'Footer' },
    ],
  },
]

// ── Sidebar ────────────────────────────────────────────────────────────────

export function Sidebar() {
  const pathname = usePathname()
  const [compact, setCompact] = useState(false)

  return (
    <aside
      className={cn(
        'flex flex-col bg-warm-white border-r border-border py-[18px] px-2.5 pb-3.5',
        'overflow-y-auto overflow-x-hidden shrink-0 hidden md:flex',
        'transition-[width] duration-[280ms] ease-in-out',
        compact ? 'w-[60px]' : 'w-[232px]',
      )}
    >
      {/* Principal */}
      <NavGroup label="Principal" compact={compact}>
        {NAV_PRINCIPAL.map((item) => (
          <NavLink key={item.href} item={item} pathname={pathname} compact={compact} />
        ))}
      </NavGroup>

      {/* Gestión */}
      <NavGroup label="Gestión" compact={compact}>
        {NAV_GESTION.map((item) => (
          <NavLink key={item.href} item={item} pathname={pathname} compact={compact} />
        ))}
      </NavGroup>

      {/* Spacer */}
      <div className="flex-1 min-h-4" />

      {/* Settings */}
      <div className="mb-0">
        <NavLink
          item={{ href: '/settings', label: 'Configuración', Icon: IconSettings }}
          pathname={pathname}
          compact={compact}
        />
      </div>

      {/* Collapse toggle */}
      <button
        onClick={() => setCompact((v) => !v)}
        title={compact ? 'Expandir barra' : 'Contraer barra'}
        className="mt-1.5 flex items-center justify-center w-full h-8 border border-border rounded-lg text-espresso-mid/35 hover:bg-terra/[0.08] hover:text-terra transition-colors shrink-0"
      >
        <svg
          className={cn(
            'transition-transform duration-[280ms] ease-in-out',
            compact && 'rotate-180',
          )}
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <polyline points="15 18 9 12 15 6" />
        </svg>
      </button>
    </aside>
  )
}

// ── Sub-components ─────────────────────────────────────────────────────────

function NavGroup({
  label,
  compact,
  children,
}: {
  label: string
  compact: boolean
  children: React.ReactNode
}) {
  return (
    <div className="mb-6">
      <p
        className={cn(
          'text-[9px] font-semibold tracking-[0.24em] uppercase text-espresso-mid/28 px-2.5 mb-1',
          'transition-opacity duration-[180ms]',
          compact ? 'opacity-0' : 'opacity-100',
        )}
      >
        {label}
      </p>
      {children}
    </div>
  )
}

function NavLink({
  item,
  pathname,
  compact,
}: {
  item: NavItem
  pathname: string
  compact: boolean
}) {
  const hasChildren = !!item.children?.length
  const childActive = hasChildren && item.children!.some((child) => pathname === child.href)
  const active = pathname === item.href || childActive
  const [expanded, setExpanded] = useState(childActive)

  const row = (
    <span
      className={cn(
        'relative flex items-center gap-2.5 px-2.5 py-[9px] rounded-[7px] border mb-px cursor-pointer',
        'text-[13px] font-normal whitespace-nowrap overflow-hidden',
        'transition-colors duration-150',
        active
          ? 'bg-terra/[0.09] text-terra font-medium border-terra/[0.14]'
          : 'border-transparent text-espresso-mid/55 hover:bg-terra/[0.08] hover:text-terra',
      )}
    >
      {/* Active accent bar */}
      {active && (
        <span className="absolute left-[-1px] top-[7px] bottom-[7px] w-[3px] bg-terra rounded-r-[2px]" />
      )}

      {/* Icon */}
      <span className="shrink-0 w-[17px] h-[17px] flex items-center justify-center">
        <item.Icon />
      </span>

      {/* Label */}
      <span
        className={cn(
          'flex-1 transition-opacity duration-[180ms]',
          compact ? 'opacity-0' : 'opacity-100',
        )}
      >
        {item.label}
      </span>

      {/* Badge */}
      {item.badge != null && (
        <span
          className={cn(
            'ml-auto bg-terra text-cream text-[10px] font-semibold px-[7px] py-[1.5px] rounded-full shrink-0',
            'transition-opacity duration-[180ms]',
            compact ? 'opacity-0' : 'opacity-100',
          )}
        >
          {item.badge}
        </span>
      )}

      {/* Expand toggle */}
      {hasChildren && !compact && (
        <span
          className={cn(
            'shrink-0 transition-transform duration-150 text-espresso-mid/40',
            expanded && 'rotate-180',
          )}
        >
          <IconChevronDown />
        </span>
      )}
    </span>
  )

  if (hasChildren) {
    return (
      <div>
        <button type="button" onClick={() => setExpanded((v) => !v)} className="w-full text-left">
          {row}
        </button>
        {expanded && !compact && (
          <div className="ml-[17px] pl-[13px] border-l border-border flex flex-col">
            {item.children!.map((child) => (
              <Link
                key={child.href}
                href={child.href}
                className={cn(
                  'px-2.5 py-[7px] rounded-[7px] text-[13px] whitespace-nowrap',
                  'transition-colors duration-150',
                  pathname === child.href
                    ? 'text-terra font-medium'
                    : 'text-espresso-mid/50 hover:text-terra',
                )}
              >
                {child.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    )
  }

  return <Link href={item.href}>{row}</Link>
}
