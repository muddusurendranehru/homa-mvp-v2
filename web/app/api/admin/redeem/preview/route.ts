import { NextRequest, NextResponse } from 'next/server'
import { requireAdminActor } from '@/lib/staff-auth'
import { homaSql } from '@/lib/homa-db'
import {
  assertRedeemEnabled,
  computeRedeemDiscount,
  getCoinBlockStatus,
  hashRedeemCode,
  normalizeBillNumber,
  parseBillAmount,
  sumReadyToUseCoins,
  tenDigitFromStoredMobile,
} from '@/lib/redeem-coins'

export const dynamic = 'force-dynamic'

/**
 * POST { code, bill_number, bill_amount } — admin preview: name, mobile, discount.
 * Does not consume the code.
 */
export async function POST(request: NextRequest) {
  const actor = await requireAdminActor()
  if (actor instanceof NextResponse) return actor

  const enabled = assertRedeemEnabled()
  if (!enabled.ok) {
    return NextResponse.json({ error: enabled.error }, { status: enabled.status })
  }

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

  const code = typeof body.code === 'string' ? body.code.trim() : ''
  if (!/^\d{6}$/.test(code)) {
    return NextResponse.json({ error: 'code must be a 6-digit number' }, { status: 400 })
  }
  const billNumber = normalizeBillNumber(typeof body.bill_number === 'string' ? body.bill_number : '')
  if (!billNumber) {
    return NextResponse.json({ error: 'bill_number is required' }, { status: 400 })
  }
  const billAmount = parseBillAmount(body.bill_amount)
  if (billAmount == null) {
    return NextResponse.json({ error: 'bill_amount must be a positive number' }, { status: 400 })
  }

  try {
    const billTaken = await sql`
      SELECT id FROM lab_redeem_transactions WHERE bill_number = ${billNumber} LIMIT 1
    `
    if (Array.isArray(billTaken) && billTaken.length > 0) {
      return NextResponse.json({ error: 'This bill number was already used' }, { status: 409 })
    }

    const codeHash = hashRedeemCode(code)
    const codes = await sql`
      SELECT id, clerk_user_id, expires_at, consumed_at
      FROM redeem_codes
      WHERE code_hash = ${codeHash}
      LIMIT 1
    `
    const codeRow = (Array.isArray(codes) ? codes[0] : null) as Record<string, unknown> | null
    if (!codeRow) {
      return NextResponse.json({ error: 'Invalid code' }, { status: 404 })
    }
    if (codeRow.consumed_at != null) {
      return NextResponse.json({ error: 'Code already used' }, { status: 409 })
    }
    if (new Date(String(codeRow.expires_at)).getTime() <= Date.now()) {
      return NextResponse.json({ error: 'Code expired' }, { status: 410 })
    }

    const clerkUserId = String(codeRow.clerk_user_id)
    const trackers = await sql`
      SELECT patient_name, mobile_number, email, staff_linked
      FROM patient_tracker
      WHERE clerk_user_id = ${clerkUserId}
      LIMIT 1
    `
    const tracker = (Array.isArray(trackers) ? trackers[0] : null) as Record<string, unknown> | null
    if (!tracker || !(tracker.staff_linked === true || tracker.staff_linked === 't')) {
      return NextResponse.json({ error: 'Patient is not staff-linked' }, { status: 400 })
    }

    const email = tracker.email != null ? String(tracker.email) : null
    const block = await getCoinBlockStatus(sql, clerkUserId, email)
    if (block.blocked) {
      return NextResponse.json({ error: block.reason || 'Account blocked for coins' }, { status: 403 })
    }

    const ready = await sumReadyToUseCoins(sql, clerkUserId)
    const discount = computeRedeemDiscount(billAmount, ready)
    if ('error' in discount) {
      return NextResponse.json({ error: discount.error }, { status: 400 })
    }

    const mobile = tenDigitFromStoredMobile(
      tracker.mobile_number != null ? String(tracker.mobile_number) : null,
    )

    return NextResponse.json({
      success: true,
      patient_name: tracker.patient_name != null ? String(tracker.patient_name) : null,
      mobile_number: mobile,
      bill_number: billNumber,
      bill_amount_inr: billAmount,
      ready_to_use: ready,
      discount_inr: discount.discountInr,
      coins_to_spend: discount.coinsToSpend,
      max_discount_inr: discount.maxDiscountInr,
      expires_at: new Date(String(codeRow.expires_at)).toISOString(),
    })
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    console.error('[admin/redeem/preview]', msg)
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
