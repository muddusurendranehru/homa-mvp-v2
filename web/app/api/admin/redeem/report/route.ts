import { NextRequest, NextResponse } from 'next/server'
import { requireAdminActor } from '@/lib/staff-auth'
import { homaSql } from '@/lib/homa-db'

export const dynamic = 'force-dynamic'

function parseYmd(raw: unknown): string | null {
  if (typeof raw !== 'string') return null
  const s = raw.trim()
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return null
  return s
}

/**
 * POST { from, to, format?: 'json'|'csv', totals_only?: boolean }
 * Admin report by date (Asia/Kolkata calendar days on confirmed_at).
 */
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

  const from = parseYmd(body.from)
  const to = parseYmd(body.to)
  if (!from || !to) {
    return NextResponse.json({ error: 'from and to must be YYYY-MM-DD' }, { status: 400 })
  }
  if (from > to) {
    return NextResponse.json({ error: 'from must be on or before to' }, { status: 400 })
  }

  const totalsOnly = body.totals_only === true
  const format = body.format === 'csv' ? 'csv' : 'json'

  try {
    const summaryRows = await sql`
      SELECT
        COUNT(*)::int AS transaction_count,
        COALESCE(SUM(coins_spent), 0)::int AS coins_spent_total,
        COALESCE(SUM(discount_inr), 0)::numeric AS discount_inr_total,
        COALESCE(SUM(bill_amount_inr), 0)::numeric AS bill_amount_inr_total
      FROM lab_redeem_transactions
      WHERE (confirmed_at AT TIME ZONE 'Asia/Kolkata')::date >= ${from}::date
        AND (confirmed_at AT TIME ZONE 'Asia/Kolkata')::date <= ${to}::date
    `
    const summaryRaw = (Array.isArray(summaryRows) ? summaryRows[0] : null) as Record<
      string,
      unknown
    > | null
    const summary = {
      from,
      to,
      transaction_count: Number(summaryRaw?.transaction_count ?? 0) || 0,
      coins_spent_total: Number(summaryRaw?.coins_spent_total ?? 0) || 0,
      discount_inr_total: Number(summaryRaw?.discount_inr_total ?? 0) || 0,
      bill_amount_inr_total: Number(summaryRaw?.bill_amount_inr_total ?? 0) || 0,
    }

    if (totalsOnly) {
      if (format === 'csv') {
        const csv = [
          'from,to,transaction_count,coins_spent_total,discount_inr_total,bill_amount_inr_total',
          `${summary.from},${summary.to},${summary.transaction_count},${summary.coins_spent_total},${summary.discount_inr_total},${summary.bill_amount_inr_total}`,
        ].join('\n')
        return new NextResponse(csv, {
          status: 200,
          headers: {
            'Content-Type': 'text/csv; charset=utf-8',
            'Content-Disposition': `attachment; filename="homa-redeem-totals-${from}-${to}.csv"`,
          },
        })
      }
      return NextResponse.json({ success: true, totals_only: true, summary })
    }

    const detailRows = await sql`
      SELECT
        id,
        bill_number,
        bill_amount_inr,
        coins_spent,
        discount_inr,
        patient_name_snapshot,
        mobile_snapshot,
        confirmed_at
      FROM lab_redeem_transactions
      WHERE (confirmed_at AT TIME ZONE 'Asia/Kolkata')::date >= ${from}::date
        AND (confirmed_at AT TIME ZONE 'Asia/Kolkata')::date <= ${to}::date
      ORDER BY confirmed_at ASC
    `

    const transactions = (Array.isArray(detailRows) ? detailRows : []).map((raw) => {
      const r = raw as Record<string, unknown>
      return {
        id: String(r.id),
        bill_number: String(r.bill_number),
        bill_amount_inr: Number(r.bill_amount_inr),
        coins_spent: Number(r.coins_spent),
        discount_inr: Number(r.discount_inr),
        patient_name: String(r.patient_name_snapshot),
        mobile_number: String(r.mobile_snapshot),
        confirmed_at: r.confirmed_at != null ? new Date(String(r.confirmed_at)).toISOString() : null,
      }
    })

    if (format === 'csv') {
      const header =
        'confirmed_at,bill_number,patient_name,mobile_number,bill_amount_inr,coins_spent,discount_inr'
      const lines = transactions.map((t) =>
        [
          t.confirmed_at ?? '',
          csvEscape(t.bill_number),
          csvEscape(t.patient_name),
          csvEscape(t.mobile_number),
          t.bill_amount_inr,
          t.coins_spent,
          t.discount_inr,
        ].join(','),
      )
      const csv = [header, ...lines].join('\n')
      return new NextResponse(csv, {
        status: 200,
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="homa-redeem-${from}-${to}.csv"`,
        },
      })
    }

    return NextResponse.json({ success: true, totals_only: false, summary, transactions })
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    console.error('[admin/redeem/report]', msg)
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}

function csvEscape(value: string): string {
  if (/[",\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`
  return value
}
