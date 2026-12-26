import { auth, currentUser } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import { homaSql } from '@/lib/homa-db'
import {
  fetchTrackerForClerk,
  getCoinBlockStatus,
  isRedeemEnabled,
  sumEarnedCoins,
  sumReadyToUseCoins,
} from '@/lib/redeem-coins'

export const dynamic = 'force-dynamic'

const NO_STORE = { 'Cache-Control': 'no-store' }

/** Signed-in patient: Earned (welcome+habits) vs Ready to use (staff grants − redemptions). */
export async function GET() {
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
      return NextResponse.json(
        {
          earned: 0,
          ready_to_use: 0,
          staff_linked: false,
          redeem_enabled: isRedeemEnabled(),
          blocked: false,
          message: 'No tracker record found',
        },
        { headers: NO_STORE },
      )
    }

    const clerkUser = await currentUser()
    const primaryEmail =
      clerkUser?.primaryEmailAddress?.emailAddress ??
      clerkUser?.emailAddresses?.[0]?.emailAddress ??
      tracker.email

    const [earned, ready, block] = await Promise.all([
      sumEarnedCoins(sql, userId, tracker.welcome_coins),
      sumReadyToUseCoins(sql, userId),
      getCoinBlockStatus(sql, userId, primaryEmail),
    ])

    return NextResponse.json(
      {
        earned,
        ready_to_use: block.blocked ? 0 : ready,
        staff_linked: tracker.staff_linked,
        redeem_enabled: isRedeemEnabled(),
        blocked: block.blocked,
        block_reason: block.reason,
        patient_name: tracker.patient_name,
        mobile_number: tracker.mobile_number,
      },
      { headers: NO_STORE },
    )
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    console.error('[patient/coins]', msg)
    return NextResponse.json({ error: msg }, { status: 500, headers: NO_STORE })
  }
}
