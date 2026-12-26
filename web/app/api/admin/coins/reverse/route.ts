import { NextRequest, NextResponse } from 'next/server'
import { requireAdminActor } from '@/lib/staff-auth'
import { homaSql } from '@/lib/homa-db'
import { sumReadyToUseCoins } from '@/lib/redeem-coins'

export const dynamic = 'force-dynamic'

/** POST { grant_id, reason } — admin reverse of a staff grant. Denied if ADMIN_EMAILS unset. */
export async function POST(request: NextRequest) {
  const actor = await requireAdminActor()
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

  const grantId = typeof body.grant_id === 'string' ? body.grant_id.trim() : ''
  const reason = typeof body.reason === 'string' ? body.reason.trim() : ''
  if (!grantId) {
    return NextResponse.json({ error: 'grant_id is required' }, { status: 400 })
  }
  if (!reason) {
    return NextResponse.json({ error: 'reason is required' }, { status: 400 })
  }

  try {
    const existing = await sql`
      SELECT id, clerk_user_id, amount, reversed_at
      FROM staff_coin_grants
      WHERE id = ${grantId}::uuid
      LIMIT 1
    `
    const row = (Array.isArray(existing) ? existing[0] : null) as Record<string, unknown> | null
    if (!row) {
      return NextResponse.json({ error: 'Grant not found' }, { status: 404 })
    }
    if (row.reversed_at != null) {
      return NextResponse.json({ error: 'Grant already reversed' }, { status: 409 })
    }

    const clerkUserId = String(row.clerk_user_id)
    const amount = Number(row.amount) || 0
    const ready = await sumReadyToUseCoins(sql, clerkUserId)
    if (ready < amount) {
      return NextResponse.json(
        {
          error:
            'Cannot reverse: patient has already spent some of these coins (Ready-to-use would go negative)',
        },
        { status: 409 },
      )
    }

    const updated = await sql`
      UPDATE staff_coin_grants
      SET
        reversed_at = NOW(),
        reversed_by_clerk_user_id = ${actor.userId},
        reverse_reason = ${reason}
      WHERE id = ${grantId}::uuid
        AND reversed_at IS NULL
      RETURNING id, clerk_user_id, amount, reversed_at
    `
    const out = (Array.isArray(updated) ? updated[0] : null) as Record<string, unknown> | null
    if (!out) {
      return NextResponse.json({ error: 'Grant already reversed' }, { status: 409 })
    }

    return NextResponse.json({
      success: true,
      grant: {
        id: String(out.id),
        clerk_user_id: String(out.clerk_user_id),
        amount: Number(out.amount),
        reversed_at: out.reversed_at != null ? new Date(String(out.reversed_at)).toISOString() : null,
      },
    })
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    console.error('[admin/coins/reverse]', msg)
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
