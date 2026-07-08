import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { SESSION_COOKIE } from '@/features/auth/auth.constants'

export async function POST() {
  cookies().delete(SESSION_COOKIE)
  return NextResponse.json({ ok: true })
}
