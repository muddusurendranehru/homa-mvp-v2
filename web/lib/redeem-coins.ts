import { createHash, randomInt } from 'crypto'
import { homaSql } from '@/lib/homa-db'
import { tenDigitIndianMobile, tenDigitFromStoredMobile } from '@/lib/whatsapp-patient-invite'

/** Domains that may never receive or redeem staff coins. */
export const BLOCKED_COIN_EMAIL_DOMAINS = ['indoroot.com', 'getslabel.com'] as const

export const MAX_GRANT_PER_ENTRY = 100
export const COINS_PER_RUPEE = 10
export const MAX_BILL_DISCOUNT_FRACTION = 0.1
export const REDEEM_CODE_TTL_MS = 10 * 60 * 1000

export function isRedeemEnabled(): boolean {
  const raw = (process.env.REDEEM_ENABLED || 'false').trim().toLowerCase()
  return raw === '1' || raw === 'true' || raw === 'yes' || raw === 'on'
}

export function assertRedeemEnabled(): { ok: true } | { ok: false; error: string; status: number } {
  if (!isRedeemEnabled()) {
    return {
      ok: false,
      error: 'Coin redemption is disabled (REDEEM_ENABLED is not true)',
      status: 403,
    }
  }
  return { ok: true }
}

function codePepper(): string {
  return (
    process.env.REDEEM_CODE_PEPPER?.trim() ||
    process.env.CLERK_SECRET_KEY?.trim() ||
    'homa-redeem-dev-pepper'
  )
}

export function hashRedeemCode(code: string): string {
  const normalized = String(code || '').trim()
  return createHash('sha256').update(`${codePepper()}:${normalized}`).digest('hex')
}

export function generateSixDigitCode(): string {
  return String(randomInt(0, 1_000_000)).padStart(6, '0')
}

export function emailDomainBlocked(email: string | null | undefined): boolean {
  if (!email) return false
  const at = email.toLowerCase().trim().lastIndexOf('@')
  if (at < 0) return false
  const domain = email.toLowerCase().trim().slice(at + 1)
  return (BLOCKED_COIN_EMAIL_DOMAINS as readonly string[]).includes(domain)
}

export type DiscountPreview = {
  coinsAvailable: number
  maxDiscountInr: number
  discountInr: number
  coinsToSpend: number
}

/** 10 coins = ₹1; discount capped at 10% of bill; never spend more than available. */
export function computeRedeemDiscount(
  billAmountInr: number,
  coinsAvailable: number,
): DiscountPreview | { error: string } {
  if (!Number.isFinite(billAmountInr) || billAmountInr <= 0) {
    return { error: 'Bill amount must be a positive number' }
  }
  if (!Number.isFinite(coinsAvailable) || coinsAvailable < 0) {
    return { error: 'Invalid coin balance' }
  }
  const maxDiscountInr = Math.floor(billAmountInr * MAX_BILL_DISCOUNT_FRACTION * 100) / 100
  const maxCoinsByBill = Math.floor(maxDiscountInr * COINS_PER_RUPEE)
  const coinsToSpend = Math.min(Math.floor(coinsAvailable), maxCoinsByBill)
  if (coinsToSpend < COINS_PER_RUPEE) {
    return { error: 'Not enough Ready-to-use coins for a ₹1 discount (need at least 10)' }
  }
  // Spend whole rupees only (multiples of 10 coins)
  const spend = coinsToSpend - (coinsToSpend % COINS_PER_RUPEE)
  if (spend < COINS_PER_RUPEE) {
    return { error: 'Not enough Ready-to-use coins for a ₹1 discount (need at least 10)' }
  }
  const discountInr = spend / COINS_PER_RUPEE
  return {
    coinsAvailable,
    maxDiscountInr,
    discountInr,
    coinsToSpend: spend,
  }
}

type Sql = NonNullable<ReturnType<typeof homaSql>>

export async function sumReadyToUseCoins(sql: Sql, clerkUserId: string): Promise<number> {
  const granted = await sql`
    SELECT COALESCE(SUM(amount), 0)::int AS total
    FROM staff_coin_grants
    WHERE clerk_user_id = ${clerkUserId}
      AND reversed_at IS NULL
  `
  const spent = await sql`
    SELECT COALESCE(SUM(coins_spent), 0)::int AS total
    FROM lab_redeem_transactions
    WHERE clerk_user_id = ${clerkUserId}
  `
  const g = Number((granted[0] as { total?: number } | undefined)?.total ?? 0) || 0
  const s = Number((spent[0] as { total?: number } | undefined)?.total ?? 0) || 0
  return Math.max(0, g - s)
}

export async function sumEarnedCoins(
  sql: Sql,
  clerkUserId: string,
  welcomeCoins: number,
): Promise<number> {
  const rows = await sql`
    SELECT COALESCE(SUM(coins_earned), 0)::int AS total
    FROM patient_daily_logs
    WHERE clerk_user_id = ${clerkUserId}
  `
  const earned = Number((rows[0] as { total?: number } | undefined)?.total ?? 0) || 0
  return earned + (Number.isFinite(welcomeCoins) ? welcomeCoins : 50)
}

export type CoinBlockStatus = {
  blocked: boolean
  reason: string | null
}

export async function getCoinBlockStatus(
  sql: Sql,
  clerkUserId: string,
  email: string | null | undefined,
): Promise<CoinBlockStatus> {
  if (emailDomainBlocked(email)) {
    return { blocked: true, reason: 'Coins blocked for this email domain' }
  }
  const flags = await sql`
    SELECT is_test, blocked_by_admin
    FROM patient_coin_flags
    WHERE clerk_user_id = ${clerkUserId}
    LIMIT 1
  `
  const row = (Array.isArray(flags) ? flags[0] : null) as
    | { is_test?: boolean; blocked_by_admin?: boolean }
    | undefined
  if (row?.is_test) {
    return { blocked: true, reason: 'Coins blocked — test account' }
  }
  if (row?.blocked_by_admin) {
    return { blocked: true, reason: 'Coins blocked by admin' }
  }
  return { blocked: false, reason: null }
}

export type TrackerCoinRow = {
  id: string
  clerk_user_id: string
  patient_name: string | null
  mobile_number: string | null
  email: string | null
  staff_linked: boolean
  welcome_coins: number
}

export async function fetchTrackerForClerk(
  sql: Sql,
  clerkUserId: string,
): Promise<TrackerCoinRow | null> {
  const rows = await sql`
    SELECT id, clerk_user_id, patient_name, mobile_number, email, staff_linked, welcome_coins
    FROM patient_tracker
    WHERE clerk_user_id = ${clerkUserId}
    LIMIT 1
  `
  const raw = (Array.isArray(rows) ? rows[0] : null) as Record<string, unknown> | null
  if (!raw) return null
  return {
    id: String(raw.id),
    clerk_user_id: String(raw.clerk_user_id),
    patient_name: raw.patient_name != null ? String(raw.patient_name) : null,
    mobile_number: raw.mobile_number != null ? String(raw.mobile_number) : null,
    email: raw.email != null ? String(raw.email) : null,
    staff_linked: raw.staff_linked === true || raw.staff_linked === 't',
    welcome_coins: Number.isFinite(Number(raw.welcome_coins)) ? Number(raw.welcome_coins) : 50,
  }
}

export function normalizeBillNumber(raw: string): string | null {
  const bill = String(raw || '').trim()
  if (!bill || bill.length > 64) return null
  return bill
}

export function parseBillAmount(raw: unknown): number | null {
  const n = typeof raw === 'number' ? raw : Number(String(raw ?? '').trim())
  if (!Number.isFinite(n) || n <= 0) return null
  return Math.round(n * 100) / 100
}

export function parseGrantAmount(raw: unknown): number | null {
  const n = typeof raw === 'number' ? raw : Number(String(raw ?? '').trim())
  if (!Number.isInteger(n) || n < 1 || n > MAX_GRANT_PER_ENTRY) return null
  return n
}

export { tenDigitIndianMobile, tenDigitFromStoredMobile }
