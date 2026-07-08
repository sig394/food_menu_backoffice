import { NextRequest, NextResponse } from 'next/server'
import { SESSION_COOKIE } from '@/features/auth/auth.constants'

// Auth pages — logged-in users get bounced to /home instead of seeing these.
const AUTH_PATHS = ['/login', '/select-branch']

// Always public, regardless of session — e.g. the restaurant's public
// landing page (/r/:slug), meant to be shared and viewed by anyone.
const OPEN_PATHS = ['/r/']

export function middleware(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value
  const { pathname } = request.nextUrl

  const isAuthPath = AUTH_PATHS.some((p) => pathname.startsWith(p))
  const isOpenPath = OPEN_PATHS.some((p) => pathname.startsWith(p))

  if (isOpenPath) {
    return NextResponse.next()
  }

  if (!token && !isAuthPath) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  if (token && isAuthPath) {
    return NextResponse.redirect(new URL('/home', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
