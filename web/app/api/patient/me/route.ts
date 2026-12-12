import { auth, currentUser } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { ensurePatientTrackerForClerkUser, fetchLatestPatientAssessmentByClerkUserId, homaSql } from '@/lib/homa-db';
import { todayLogDateUtc } from '@/lib/patient-daily-log';
import { buildPatientMeResponse } from '@/lib/patient-me';

export const dynamic = 'force-dynamic';

const NO_STORE = { 'Cache-Control': 'no-store' };

/**
 * Signed-in patient's latest linked assessment + journey defaults.
 */
export async function GET() {
  const { userId } = await auth();
  console.log('Clerk ID:', userId);

  if (!userId) {
    return NextResponse.json(
      { success: false, error: 'Unauthorized', message: 'Please sign in to view your tracker baseline.' },
      { status: 401, headers: NO_STORE },
    );
  }

  try {
    const clerkUser = await currentUser();
    const primaryEmail =
      clerkUser?.primaryEmailAddress?.emailAddress ??
      clerkUser?.emailAddresses?.[0]?.emailAddress ??
      null;
    const patientName = [clerkUser?.firstName, clerkUser?.lastName].filter(Boolean).join(' ').trim() || null;
    await ensurePatientTrackerForClerkUser({
      clerkUserId: userId,
      email: primaryEmail,
      patientName,
    });

    const row = await fetchLatestPatientAssessmentByClerkUserId(userId);
    console.log('DB Query Result:', row);

    const body = await buildPatientMeResponse(userId, row);
    let mealsToday = 0;
    const sql = homaSql();
    if (sql) {
      const logDate = todayLogDateUtc();
      const counted = await sql`
        SELECT COUNT(*)::int AS n
        FROM patient_meal_photos
        WHERE clerk_user_id = ${userId.trim()}
          AND log_date = ${logDate}::date
      `;
      const countRow = (Array.isArray(counted) ? counted[0] : null) as { n?: number } | null;
      mealsToday = Number(countRow?.n ?? 0) || 0;
    }
    return NextResponse.json({ ...body, mealsToday }, { headers: NO_STORE });
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    console.error('DB Query Error:', message);
    return NextResponse.json(
      { success: false, error: message },
      { status: 500, headers: NO_STORE },
    );
  }
}
