import { NextRequest, NextResponse } from 'next/server'
import { requireStaffActor } from '@/lib/staff-auth'
import { homaSql } from '@/lib/homa-db'
import { tenDigitIndianMobile, tenDigitFromStoredMobile } from '@/lib/whatsapp-patient-invite'

export const dynamic = 'force-dynamic'

/**
 * POST { clerk_user_id, mobile_number } — require 10-digit mobile (no duplicates),
 * set staff_linked = true on the signed-in patient's tracker row.
 */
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
  const mobileRaw = typeof body.mobile_number === 'string' ? body.mobile_number.trim() : ''
  if (!clerkUserId) {
    return NextResponse.json({ error: 'clerk_user_id is required' }, { status: 400 })
  }
  const mobile = tenDigitIndianMobile(mobileRaw)
  if (!mobile) {
    return NextResponse.json(
      { error: 'mobile_number must be a valid 10-digit Indian mobile' },
      { status: 400 },
    )
  }

  try {
    const byClerk = await sql`
      SELECT id, clerk_user_id, mobile_number, staff_linked
      FROM patient_tracker
      WHERE clerk_user_id = ${clerkUserId}
      LIMIT 1
    `
    const clerkRow = (Array.isArray(byClerk) ? byClerk[0] : null) as Record<string, unknown> | null
    if (!clerkRow) {
      return NextResponse.json(
        { error: 'No patient_tracker row for this Clerk user (patient must sign in first)' },
        { status: 404 },
      )
    }

    const byMobile = await sql`
      SELECT id, clerk_user_id, mobile_number
      FROM patient_tracker
      WHERE right(regexp_replace(COALESCE(mobile_number, ''), '[^0-9]', '', 'g'), 10) = ${mobile}
      LIMIT 1
    `
    const mobileRow = (Array.isArray(byMobile) ? byMobile[0] : null) as Record<string, unknown> | null
    if (mobileRow && String(mobileRow.id) !== String(clerkRow.id)) {
      return NextResponse.json(
        { error: `Mobile ${mobile} is already linked to another patient` },
        { status: 409 },
      )
    }

    const existingMobile = tenDigitFromStoredMobile(
      clerkRow.mobile_number != null ? String(clerkRow.mobile_number) : null,
    )
    if (existingMobile && existingMobile !== mobile) {
      return NextResponse.json(
        {
          error: `This patient already has mobile ${existingMobile}. Clear it in the database before changing.`,
        },
        { status: 409 },
      )
    }

    await sql`
      UPDATE patient_tracker
      SET mobile_number = ${mobile}, staff_linked = TRUE
      WHERE id = ${String(clerkRow.id)}
    `

    return NextResponse.json({
      success: true,
      clerk_user_id: clerkUserId,
      mobile_number: mobile,
      staff_linked: true,
    })
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    if (/unique|duplicate/i.test(msg)) {
      return NextResponse.json({ error: 'Mobile number already in use' }, { status: 409 })
    }
    console.error('[staff/patients/link]', msg)
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
