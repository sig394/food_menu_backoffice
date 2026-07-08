import type { Metadata } from 'next'
import { Caveat, Cormorant_Garamond, DM_Sans } from 'next/font/google'
import '@/styles/globals.css'

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-sans',
  display: 'swap',
})

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500'],
  style: ['normal', 'italic'],
  variable: '--font-display',
  display: 'swap',
})

const caveat = Caveat({
  subsets: ['latin'],
  weight: ['500', '600'],
  variable: '--font-script',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Food Menu Backoffice',
  description: 'Food Menu Backoffice Application',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="es"
      className={`${dmSans.variable} ${cormorant.variable} ${caveat.variable} scroll-smooth`}
    >
      <body className="min-h-screen bg-background font-sans antialiased">{children}</body>
    </html>
  )
}
