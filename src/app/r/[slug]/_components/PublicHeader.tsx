'use client'

import { useEffect, useState } from 'react'
import { Menu, MessageCircle, X } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import { whatsappUrl } from '@/lib/utils/whatsapp'

interface NavLink {
  label: string
  href: string
}

interface PublicHeaderProps {
  restaurantName: string
  logoUrl: string | null
  phone: string | null
  showHistoria: boolean
  showGallery: boolean
}

export function PublicHeader({
  restaurantName,
  logoUrl,
  phone,
  showHistoria,
  showGallery,
}: PublicHeaderProps) {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const links: NavLink[] = [
    { label: 'Inicio', href: '#inicio' },
    ...(showHistoria ? [{ label: 'Historia', href: '#historia' }] : []),
    { label: 'Menú', href: '#menu' },
    { label: 'Nosotros', href: '#nosotros' },
    ...(showGallery ? [{ label: 'Galería', href: '#galeria' }] : []),
    { label: 'Contacto', href: '#contacto' },
  ]

  const dark = scrolled || mobileOpen

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition-all duration-300',
        dark ? 'bg-warm-white/95 backdrop-blur-sm shadow-sm' : 'bg-transparent',
      )}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12 lg:px-16 h-[72px] flex items-center justify-between">
        <a href="#inicio" className="flex items-center gap-2.5 shrink-0">
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoUrl} alt={restaurantName} className="w-9 h-9 rounded-full object-cover" />
          ) : null}
          <span
            className={cn(
              'font-display text-xl tracking-tight transition-colors',
              dark ? 'text-espresso' : 'text-cream',
            )}
          >
            {restaurantName}
          </span>
        </a>

        <nav className="hidden md:flex items-center gap-9">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={cn(
                'text-xs font-medium uppercase tracking-[0.15em] transition-colors hover:opacity-70',
                dark ? 'text-espresso-mid' : 'text-cream/90',
              )}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          {phone && (
            <a
              href={whatsappUrl(phone)}
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex items-center gap-2 bg-[#25D366] hover:opacity-90 transition-opacity text-espresso text-xs font-semibold uppercase tracking-[0.15em] px-5 py-2.5 rounded-sm"
            >
              <MessageCircle className="w-3.5 h-3.5" strokeWidth={2} />
              WhatsApp
            </a>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className={cn('md:hidden p-1.5', dark ? 'text-espresso' : 'text-cream')}
            aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav className="md:hidden bg-warm-white border-t border-border px-6 py-4 flex flex-col gap-4">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="text-sm font-medium uppercase tracking-[0.15em] text-espresso-mid"
            >
              {link.label}
            </a>
          ))}
          {phone && (
            <a
              href={whatsappUrl(phone)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 bg-[#25D366] text-espresso text-xs font-semibold uppercase tracking-[0.15em] px-5 py-2.5 rounded-sm w-fit"
            >
              <MessageCircle className="w-3.5 h-3.5" strokeWidth={2} />
              WhatsApp
            </a>
          )}
        </nav>
      )}
    </header>
  )
}
