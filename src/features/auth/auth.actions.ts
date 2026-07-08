'use server'

import { cookies } from 'next/headers'
import { ApiError } from '@/lib/api/errors'
import { authService, type LoginCredentials, type SelectBranchPayload } from './auth.service'
import type { AuthUser, Branch, BranchRole, Restaurant } from '@/types/auth'
import { SESSION_COOKIE } from './auth.constants'

export type LoginActionResult =
  | { ok: true; isOwner: true; user: AuthUser; restaurant: Restaurant; accessToken: string }
  | { ok: true; isOwner: false; branches: Branch[]; preAuthToken: string }
  | { ok: false; error: string }

export type SelectBranchActionResult =
  | { ok: true; user: AuthUser; branch: Branch; accessToken: string }
  | { ok: false; error: string }

export async function loginAction(credentials: LoginCredentials): Promise<LoginActionResult> {
  try {
    const data = await authService.login(credentials)

    if (data.scope === 'restaurant') {
      cookies().set(SESSION_COOKIE, data.accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 8,
        path: '/',
      })
      return {
        ok: true,
        isOwner: true,
        user: data.user,
        restaurant: data.restaurant,
        accessToken: data.accessToken,
      }
    }

    return { ok: true, isOwner: false, branches: data.branches, preAuthToken: data.token }
  } catch (error) {
    if (error instanceof ApiError) {
      return { ok: false, error: error.message }
    }
    console.error('[loginAction] Unexpected error:', error)
    return { ok: false, error: 'Error inesperado. Intentá de nuevo.' }
  }
}

export async function selectBranchAction(
  payload: SelectBranchPayload,
  selectedBranch: Branch,
): Promise<SelectBranchActionResult> {
  try {
    const data = await authService.selectBranch(payload)

    cookies().set(SESSION_COOKIE, data.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 8,
      path: '/',
    })

    const branch: Branch = { ...selectedBranch, role: data.role as BranchRole }

    return { ok: true, user: data.user, branch, accessToken: data.accessToken }
  } catch (error) {
    if (error instanceof ApiError) {
      return { ok: false, error: error.message }
    }
    console.error('[selectBranchAction] Unexpected error:', error)
    return { ok: false, error: 'Error inesperado. Intentá de nuevo.' }
  }
}

export async function rehydrateSessionAction(): Promise<
  { ok: true; accessToken: string } | { ok: false }
> {
  const token = cookies().get(SESSION_COOKIE)?.value
  if (!token) return { ok: false }
  return { ok: true, accessToken: token }
}

export async function logoutAction(): Promise<void> {
  cookies().delete(SESSION_COOKIE)
}
