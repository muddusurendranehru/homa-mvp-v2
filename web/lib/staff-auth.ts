import { auth, currentUser } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'

/**
 * Clinic staff allowed to see patient data (/staff and /api/staff).
 * More emails can be added on Render with env var STAFF_EMAILS (comma-separated).
 */
const DEFAULT_STAFF_EMAILS = [
  'homasurendranehru@gmail.com',
  'homahealthcarecenter@gmail.com',
]

export type StaffActor = {
  userId: string
  email: string
}

function allowedStaffEmails(): Set<string> {
  const extra = (process.env.STAFF_EMAILS || '').split(',')
  return new Set(
    [...DEFAULT_STAFF_EMAILS, ...extra]
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean),
  )
}

/** Admin-only emails from ADMIN_EMAILS (comma-separated). Empty/unset → no admins. */
function allowedAdminEmails(): Set<string> {
  const raw = process.env.ADMIN_EMAILS || ''
  return new Set(
    raw
      .split(',')
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean),
  )
}

function verifiedEmailsOf(user: Awaited<ReturnType<typeof currentUser>>): string[] {
  if (!user?.emailAddresses?.length) return []
  return user.emailAddresses
    .filter((e) => e.verification?.status === 'verified')
    .map((e) => e.emailAddress.toLowerCase())
}

/**
 * Returns null if the caller is signed-in staff (verified email on the allowlist);
 * otherwise returns a 401/403 JSON response to send back instead of patient data.
 */
export async function requireStaff(): Promise<NextResponse | null> {
  const actor = await requireStaffActor()
  if (actor instanceof NextResponse) return actor
  return null
}

/** Staff session actor, or a 401/403 JSON response. */
export async function requireStaffActor(): Promise<StaffActor | NextResponse> {
  const { userId } = await auth()
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized - please sign in' }, { status: 401 })
  }
  const user = await currentUser()
  const allowed = allowedStaffEmails()
  const emails = verifiedEmailsOf(user)
  const email = emails.find((e) => allowed.has(e))
  if (!email) {
    return NextResponse.json({ error: 'Forbidden - staff only' }, { status: 403 })
  }
  return { userId, email }
}

/**
 * Admin-only (verified email in ADMIN_EMAILS).
 * If ADMIN_EMAILS is unset/empty, all admin actions are denied (403).
 */
export async function requireAdmin(): Promise<NextResponse | null> {
  const actor = await requireAdminActor()
  if (actor instanceof NextResponse) return actor
  return null
}

/** Admin session actor, or a 401/403 JSON response. */
export async function requireAdminActor(): Promise<StaffActor | NextResponse> {
  const { userId } = await auth()
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized - please sign in' }, { status: 401 })
  }
  const allowed = allowedAdminEmails()
  if (allowed.size === 0) {
    return NextResponse.json(
      { error: 'Forbidden - admin only (ADMIN_EMAILS is not configured)' },
      { status: 403 },
    )
  }
  const user = await currentUser()
  const emails = verifiedEmailsOf(user)
  const email = emails.find((e) => allowed.has(e))
  if (!email) {
    return NextResponse.json({ error: 'Forbidden - admin only' }, { status: 403 })
  }
  return { userId, email }
}

export type PageAccess =
  | { ok: true }
  | { ok: false; title: string; message: string }

/** Server page guard for staff UI. */
export async function checkStaffPageAccess(): Promise<PageAccess> {
  const { userId } = await auth()
  if (!userId) {
    return { ok: false, title: 'Sign in required', message: 'Please sign in with a clinic staff account.' }
  }
  const user = await currentUser()
  const allowed = allowedStaffEmails()
  const ok = verifiedEmailsOf(user).some((e) => allowed.has(e))
  if (!ok) {
    return { ok: false, title: 'Staff only', message: 'This account is not on the HOMA staff list.' }
  }
  return { ok: true }
}

/** Server page guard for admin-only UI (lab redeem, reports). */
export async function checkAdminPageAccess(): Promise<PageAccess> {
  const { userId } = await auth()
  if (!userId) {
    return { ok: false, title: 'Sign in required', message: 'Please sign in with an admin account.' }
  }
  const allowed = allowedAdminEmails()
  if (allowed.size === 0) {
    return {
      ok: false,
      title: 'Admin only',
      message: 'ADMIN_EMAILS is not configured. Admin actions are disabled.',
    }
  }
  const user = await currentUser()
  const ok = verifiedEmailsOf(user).some((e) => allowed.has(e))
  if (!ok) {
    return { ok: false, title: 'Admin only', message: 'This account is not on the HOMA admin list.' }
  }
  return { ok: true }
}
