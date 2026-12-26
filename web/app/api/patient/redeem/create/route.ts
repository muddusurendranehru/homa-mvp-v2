import { auth, currentUser } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import { homaSql } from '@/lib/homa-db'
import {
  assertRedeemEnabled,
  fetchTrackerForClerk,
  generateSixDigitCode,
  getCoinBlockStatus,
  hashRedeemCode,
  REDEEM_CODE_TTL_MS,
  sumReadyToUseCoins,
} from '@/lib/redeem-coins'

export const dynamic = 'force-dynamic'

const NO_STORE = { 'Cache-Control': 'no-store' }

/**
 * Linked patient creates a one-time 6-digit redeem code (10 minutes).
 * Raw code returned once; only hash stored.
 */
export async function POST() {
  const enabled = assertRedeemEnabled()
  if (!enabled.ok) {
    return NextResponse.json({ error: enabled.error }, { status: enabled.status, headers: NO_STORE })
  }

  const { userId } = await auth()
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: NO_STORE })
  }

  const sql = homaSql()
  if (!sql) {
    return NextResponse.json({ error: 'Database not configured' }, { status: 500, headers: NO_STORE })
  }

  try {
    const tracker = await fetchTrackerForClerk(sql, userId)
    if (!tracker) {
      return NextResponse.json({ error: 'No tracker record found' }, { status: 404, headers: NO_STORE })
    }
    if (!tracker.staff_linked) {
      return NextResponse.json(
        { error: 'Only staff-linked patients can redeem coins' },
        { status: 403, headers: NO_STORE },
      )
    }
    if (!tracker.mobile_number) {
      return NextResponse.json(
        { error: 'Mobile number required before redeeming — ask staff to link your mobile' },
        { status: 400, headers: NO_STORE },
      )
    }

    const clerkUser = await currentUser()
    const primaryEmail =
      clerkUser?.primaryEmailAddress?.emailAddress ??
      clerkUser?.emailAddresses?.[0]?.emailAddress ??
      tracker.email
    const block = await getCoinBlockStatus(sql, userId, primaryEmail)
    if (block.blocked) {
      return NextResponse.json(
        { error: block.reason || 'Coins blocked for this account' },
        { status: 403, headers: NO_STORE },
      )
    }

    const ready = await sumReadyToUseCoins(sql, userId)
    if (ready < 10) {
      return NextResponse.json(
        { error: 'Not enough Ready-to-use coins (need at least 10)' },
        { status: 400, headers: NO_STORE },
      )
    }

    // Expire any unused active codes for this patient (do not mark as lab-consumed)
    await sql`
      UPDATE redeem_codes
      SET expires_at = NOW()
      WHERE clerk_user_id = ${userId}
        AND consumed_at IS NULL
        AND expires_at > NOW()
    `

    let code = generateSixDigitCode()
    let hash = hashRedeemCode(code)
    let inserted: unknown = null
    for (let attempt = 0; attempt < 8; attempt++) {
      try {
        const expiresAt = new Date(Date.now() + REDEEM_CODE_TTL_MS).toISOString()
        inserted = await sql`
          INSERT INTO redeem_codes (clerk_user_id, code_hash, expires_at)
          VALUES (${userId}, ${hash}, ${expiresAt}::timestamptz)
          RETURNING id, expires_at
        `
        break
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err)
        if (/unique|duplicate/i.test(msg)) {
          code = generateSixDigitCode()
          hash = hashRedeemCode(code)
          continue
        }
        throw err
      }
    }

    const row = (Array.isArray(inserted) ? inserted[0] : null) as Record<string, unknown> | null
    if (!row) {
      return NextResponse.json({ error: 'Could not create redeem code' }, { status: 500, headers: NO_STORE })
    }

    return NextResponse.json(
      {
        success: true,
        code,
        expires_at: new Date(String(row.expires_at)).toISOString(),
        ready_to_use: ready,
        ttl_seconds: Math.floor(REDEEM_CODE_TTL_MS / 1000),
      },
      { headers: NO_STORE },
    )
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    console.error('[patient/redeem/create]', msg)
    if (/redeem_codes|does not exist/i.test(msg)) {
      return NextResponse.json(
        {
          error:
            'Missing redeem_codes table. Run server/migrations/create_redeem_coin_tables.sql on Neon.',
        },
        { status: 500, headers: NO_STORE },
      )
    }
    return NextResponse.json({ error: msg }, { status: 500, headers: NO_STORE })
  }
}
