import { NextRequest, NextResponse } from 'next/server'
import { requireAdminActor } from '@/lib/staff-auth'
import { homaSql } from '@/lib/homa-db'

export const dynamic = 'force-dynamic'

/** POST { clerk_user_id, is_test?, blocked_by_admin?, notes? } — admin marks test/blocked accounts. */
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

  const clerkUserId = typeof body.clerk_user_id === 'string' ? body.clerk_user_id.trim() : ''
  if (!clerkUserId) {
    return NextResponse.json({ error: 'clerk_user_id is required' }, { status: 400 })
  }

  const isTest = body.is_test === true
  const blocked = body.blocked_by_admin === true
  const notes = typeof body.notes === 'string' ? body.notes.trim().slice(0, 500) : null

  try {
    const rows = await sql`
      INSERT INTO patient_coin_flags (
        clerk_user_id, is_test, blocked_by_admin, notes, updated_at, updated_by_clerk_user_id
      )
      VALUES (
        ${clerkUserId}, ${isTest}, ${blocked}, ${notes}, NOW(), ${actor.userId}
      )
      ON CONFLICT (clerk_user_id) DO UPDATE SET
        is_test = EXCLUDED.is_test,
        blocked_by_admin = EXCLUDED.blocked_by_admin,
        notes = EXCLUDED.notes,
        updated_at = NOW(),
        updated_by_clerk_user_id = EXCLUDED.updated_by_clerk_user_id
      RETURNING clerk_user_id, is_test, blocked_by_admin, notes
    `
    const row = (Array.isArray(rows) ? rows[0] : null) as Record<string, unknown> | null
    return NextResponse.json({ success: true, flag: row })
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    console.error('[admin/coins/flag]', msg)
    if (/patient_coin_flags|does not exist/i.test(msg)) {
      return NextResponse.json(
        {
          error:
            'Missing patient_coin_flags table. Run server/migrations/create_redeem_coin_tables.sql on Neon.',
        },
        { status: 500 },
      )
    }
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
