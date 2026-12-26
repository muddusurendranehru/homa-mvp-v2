import { NextRequest, NextResponse } from 'next/server'
import { requireStaffActor } from '@/lib/staff-auth'
import { homaSql } from '@/lib/homa-db'
import {
  fetchTrackerForClerk,
  getCoinBlockStatus,
  parseGrantAmount,
} from '@/lib/redeem-coins'

export const dynamic = 'force-dynamic'

/** POST { clerk_user_id, amount, reason } — staff grant Ready-to-use coins (max 100). */
export async function POST(request: NextRequest) {
  const actor = await requireStaffActor()
  if (actor instanceof NextResponse) return actor

  const sql = homaSql()
  if (!sql) {
    return NextResponse.json({ error: 'Database not configured (DATABASE_URL)' }, { status: 500 })
  }

  let body: Record<string, unknown> = {}
  try {
    body = (await request.json()) as Record<string, unknown>
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const clerkUserId = typeof body.clerk_user_id === 'string' ? body.clerk_user_id.trim() : ''
  const reason = typeof body.reason === 'string' ? body.reason.trim() : ''
  const amount = parseGrantAmount(body.amount)

  if (!clerkUserId) {
    return NextResponse.json({ error: 'clerk_user_id is required' }, { status: 400 })
  }
  if (amount == null) {
    return NextResponse.json({ error: 'amount must be an integer from 1 to 100' }, { status: 400 })
  }
  if (!reason || reason.length > 500) {
    return NextResponse.json({ error: 'reason is required (max 500 chars)' }, { status: 400 })
  }

  try {
    const tracker = await fetchTrackerForClerk(sql, clerkUserId)
    if (!tracker) {
      return NextResponse.json({ error: 'Patient not found in patient_tracker' }, { status: 404 })
    }
    if (!tracker.staff_linked) {
      return NextResponse.json(
        { error: 'Patient must be staff-linked before receiving redeemable coins' },
        { status: 400 },
      )
    }

    const block = await getCoinBlockStatus(sql, clerkUserId, tracker.email)
    if (block.blocked) {
      return NextResponse.json({ error: block.reason || 'Coins blocked for this account' }, { status: 403 })
    }

    const inserted = await sql`
      INSERT INTO staff_coin_grants (
        clerk_user_id, amount, reason, granted_by_clerk_user_id
      )
      VALUES (
        ${clerkUserId}, ${amount}, ${reason}, ${actor.userId}
      )
      RETURNING id, amount, reason, granted_at
    `
    const row = (Array.isArray(inserted) ? inserted[0] : null) as Record<string, unknown> | null
    return NextResponse.json({
      success: true,
      grant: row
        ? {
            id: String(row.id),
            amount: Number(row.amount),
            reason: String(row.reason),
            granted_at: row.granted_at != null ? new Date(String(row.granted_at)).toISOString() : null,
          }
        : null,
    })
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    console.error('[staff/coins/grant]', msg)
    if (/staff_coin_grants|does not exist/i.test(msg)) {
      return NextResponse.json(
        {
          error:
            'Missing staff_coin_grants table. Run server/migrations/create_redeem_coin_tables.sql on Neon.',
        },
        { status: 500 },
      )
    }
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
