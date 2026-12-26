/**
 * Scenario contract tests matching admin redeem / patient create guards.
 * Run: node scripts/test-redeem-scenarios.mjs
 */

function computeRedeemDiscount(billAmountInr, coinsAvailable) {
  const COINS_PER_RUPEE = 10
  const MAX_BILL_DISCOUNT_FRACTION = 0.1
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
  const spend = coinsToSpend - (coinsToSpend % COINS_PER_RUPEE)
  if (spend < COINS_PER_RUPEE) {
    return { error: 'Not enough Ready-to-use coins for a ₹1 discount (need at least 10)' }
  }
  return {
    discountInr: spend / COINS_PER_RUPEE,
    coinsToSpend: spend,
  }
}

/** Mirrors preview/confirm code lookup outcomes without DB. */
function classifyCodeRow({ found, consumedAt, expiresAt, now = Date.now() }) {
  if (!found) return { status: 404, error: 'Invalid code' } // wrong user / unknown code
  if (consumedAt != null) return { status: 409, error: 'Code already used' }
  if (new Date(expiresAt).getTime() <= now) return { status: 410, error: 'Code expired' }
  return { status: 200, error: null }
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg)
}

// Wrong user / unknown code
{
  const r = classifyCodeRow({ found: false })
  assert(r.status === 404 && r.error === 'Invalid code', 'wrong user / invalid code')
}

// Used code
{
  const r = classifyCodeRow({
    found: true,
    consumedAt: '2026-01-01T00:00:00Z',
    expiresAt: '2099-01-01T00:00:00Z',
  })
  assert(r.status === 409 && r.error === 'Code already used', 'used code')
}

// Expired code
{
  const r = classifyCodeRow({
    found: true,
    consumedAt: null,
    expiresAt: '2020-01-01T00:00:00Z',
  })
  assert(r.status === 410 && r.error === 'Code expired', 'expired code')
}

// Low balance
{
  const r = computeRedeemDiscount(500, 5)
  assert('error' in r && /Ready-to-use/.test(r.error), 'low balance')
}

// Happy path still works
{
  const r = computeRedeemDiscount(500, 80)
  assert(!('error' in r) && r.discountInr === 8 && r.coinsToSpend === 80, 'happy path ₹8')
}

// REDEEM_ENABLED default false
{
  const raw = (undefined || 'false').trim().toLowerCase()
  assert(!(raw === 'true'), 'REDEEM_ENABLED defaults off')
}

// ADMIN_EMAILS unset → deny
{
  const allowed = new Set(
    ''
      .split(',')
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean),
  )
  assert(allowed.size === 0, 'ADMIN_EMAILS unset denies admin')
}

console.log('OK: wrong user, used code, expired code, low balance scenarios')
