import { NextRequest, NextResponse } from 'next/server'
import { requireStaffActor } from '@/lib/staff-auth'
import { homaSql } from '@/lib/homa-db'
import { tenDigitIndianMobile } from '@/lib/whatsapp-patient-invite'

export const dynamic = 'force-dynamic'

/**
 * POST { q: string } — search signed-in patients (clerk_user_id set)
 * by name, mobile, email, tracker id, or clerk user id. No PII in URL.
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

  const q = typeof body.q === 'string' ? body.q.trim() : ''
  if (q.length < 2) {
    return NextResponse.json({ error: 'Search query must be at least 2 characters' }, { status: 400 })
  }

  const safe = q.replace(/[%_]/g, '')
  const like = `%${safe}%`
  const digits = q.replace(/\D/g, '')
  const digitLike = digits.length >= 4 ? `%${digits}%` : `%${safe}%`
  const exactMobile = tenDigitIndianMobile(q)

  try {
    const rows = exactMobile
      ? await sql`
          SELECT
            pt.id,
            pt.clerk_user_id,
            pt.patient_name,
            pt.mobile_number,
            pt.email,
            pt.staff_linked,
            pt.start_date,
            COALESCE(dl.walked, false) AS walked,
            COALESCE(dl.slept, false) AS slept,
            COALESCE(dl.water, false) AS water,
            (
              SELECT COUNT(*)::int
              FROM patient_meal_photos mp
              WHERE mp.clerk_user_id = pt.clerk_user_id
                AND mp.log_date = (timezone('Asia/Kolkata', now()))::date
            ) AS meals_today,
            (
              SELECT MAX(mp.created_at)
              FROM patient_meal_photos mp
              WHERE mp.clerk_user_id = pt.clerk_user_id
            ) AS last_photo_at,
            (
              SELECT MAX(dl2.log_date)
              FROM patient_daily_logs dl2
              WHERE dl2.clerk_user_id = pt.clerk_user_id
            ) AS last_log_date
          FROM patient_tracker pt
          LEFT JOIN patient_daily_logs dl
            ON dl.clerk_user_id = pt.clerk_user_id
           AND dl.log_date = (timezone('Asia/Kolkata', now()))::date
          WHERE pt.clerk_user_id IS NOT NULL
            AND btrim(pt.clerk_user_id) <> ''
            AND (
              pt.patient_name ILIKE ${like}
              OR pt.email ILIKE ${like}
              OR pt.clerk_user_id ILIKE ${like}
              OR pt.id::text ILIKE ${like}
              OR right(regexp_replace(COALESCE(pt.mobile_number, ''), '[^0-9]', '', 'g'), 10) = ${exactMobile}
            )
          ORDER BY pt.patient_name ASC NULLS LAST
          LIMIT 40
        `
      : await sql`
          SELECT
            pt.id,
            pt.clerk_user_id,
            pt.patient_name,
            pt.mobile_number,
            pt.email,
            pt.staff_linked,
            pt.start_date,
            COALESCE(dl.walked, false) AS walked,
            COALESCE(dl.slept, false) AS slept,
            COALESCE(dl.water, false) AS water,
            (
              SELECT COUNT(*)::int
              FROM patient_meal_photos mp
              WHERE mp.clerk_user_id = pt.clerk_user_id
                AND mp.log_date = (timezone('Asia/Kolkata', now()))::date
            ) AS meals_today,
            (
              SELECT MAX(mp.created_at)
              FROM patient_meal_photos mp
              WHERE mp.clerk_user_id = pt.clerk_user_id
            ) AS last_photo_at,
            (
              SELECT MAX(dl2.log_date)
              FROM patient_daily_logs dl2
              WHERE dl2.clerk_user_id = pt.clerk_user_id
            ) AS last_log_date
          FROM patient_tracker pt
          LEFT JOIN patient_daily_logs dl
            ON dl.clerk_user_id = pt.clerk_user_id
           AND dl.log_date = (timezone('Asia/Kolkata', now()))::date
          WHERE pt.clerk_user_id IS NOT NULL
            AND btrim(pt.clerk_user_id) <> ''
            AND (
              pt.patient_name ILIKE ${like}
              OR pt.email ILIKE ${like}
              OR pt.clerk_user_id ILIKE ${like}
              OR pt.id::text ILIKE ${like}
              OR regexp_replace(COALESCE(pt.mobile_number, ''), '[^0-9]', '', 'g') LIKE ${digitLike}
            )
          ORDER BY pt.patient_name ASC NULLS LAST
          LIMIT 40
        `

    const patients = (Array.isArray(rows) ? rows : []).map((raw) => {
      const r = raw as Record<string, unknown>
      const lastPhoto = r.last_photo_at != null ? new Date(String(r.last_photo_at)).toISOString() : null
      const lastLog =
        r.last_log_date != null ? `${String(r.last_log_date).slice(0, 10)}T00:00:00.000Z` : null
      let lastUsed: string | null = null
      if (lastPhoto && lastLog) {
        lastUsed = lastPhoto >= lastLog ? lastPhoto : lastLog
      } else {
        lastUsed = lastPhoto || lastLog
      }
      return {
        id: String(r.id),
        clerk_user_id: String(r.clerk_user_id),
        patient_name: r.patient_name != null ? String(r.patient_name) : null,
        mobile_number: r.mobile_number != null ? String(r.mobile_number) : null,
        email: r.email != null ? String(r.email) : null,
        staff_linked: r.staff_linked === true || r.staff_linked === 't',
        start_date: r.start_date != null ? String(r.start_date).slice(0, 10) : null,
        ticks: {
          walked: r.walked === true || r.walked === 't',
          slept: r.slept === true || r.slept === 't',
          water: r.water === true || r.water === 't',
        },
        meals_today: Number(r.meals_today ?? 0) || 0,
        last_used_at: lastUsed,
      }
    })

    return NextResponse.json({ patients })
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    console.error('[staff/patients/search]', msg)
    return NextResponse.json({ error: 'Search failed' }, { status: 500 })
  }
}
