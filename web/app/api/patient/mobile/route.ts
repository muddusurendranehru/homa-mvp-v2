import { auth } from '@clerk/nextjs/server';
import { NextRequest, NextResponse } from 'next/server';
import { homaSql } from '@/lib/homa-db';

export const dynamic = 'force-dynamic';

const NO_STORE = { 'Cache-Control': 'no-store' };

function normalizeIndianMobile(raw: string): string | null {
  let digits = raw.replace(/[\s-]/g, '');
  if (digits.startsWith('+91')) digits = digits.slice(3);
  else if (digits.startsWith('91') && digits.length > 10) digits = digits.slice(2);
  else if (digits.startsWith('0')) digits = digits.slice(1);
  if (!/^[6-9]\d{9}$/.test(digits)) return null;
  return digits;
}

function isUniqueViolation(err: unknown): boolean {
  const code = (err as { code?: string } | null)?.code;
  const msg = (err instanceof Error ? err.message : String(err)).toLowerCase();
  return code === '23505' || msg.includes('duplicate key') || msg.includes('unique');
}

export async function POST(request: NextRequest) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json(
      { error: 'Your sign-in expired. Please tap Sign In again.' },
      { status: 401, headers: NO_STORE },
    );
  }

  let body: { mobile?: unknown } = {};
  try {
    body = (await request.json()) as { mobile?: unknown };
  } catch {
    return NextResponse.json(
      { error: 'Please enter a valid 10-digit mobile number.' },
      { status: 400, headers: NO_STORE },
    );
  }

  const mobileRaw = typeof body.mobile === 'string' ? body.mobile : '';
  const mobile = normalizeIndianMobile(mobileRaw);
  if (!mobile) {
    return NextResponse.json(
      { error: 'Please enter a valid 10-digit mobile number.' },
      { status: 400, headers: NO_STORE },
    );
  }

  const sql = homaSql();
  if (!sql) {
    return NextResponse.json({ error: 'DATABASE_URL not configured' }, { status: 500, headers: NO_STORE });
  }

  try {
    const updated = await sql`
      UPDATE patient_tracker
      SET mobile_number = ${mobile}
      WHERE clerk_user_id = ${userId.trim()}
        AND (mobile_number IS NULL OR mobile_number = '')
      RETURNING mobile_number
    `;
    const list = Array.isArray(updated) ? updated : [];
    if (list.length === 0) {
      return NextResponse.json({ ok: true, alreadySaved: true }, { status: 200, headers: NO_STORE });
    }
    const saved = (list[0] as { mobile_number?: string }).mobile_number ?? mobile;
    return NextResponse.json({ ok: true, mobile: saved }, { status: 200, headers: NO_STORE });
  } catch (err) {
    if (isUniqueViolation(err)) {
      return NextResponse.json(
        { error: 'This mobile number is already linked to another account. Please call HOMA.' },
        { status: 409, headers: NO_STORE },
      );
    }
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500, headers: NO_STORE });
  }
}
