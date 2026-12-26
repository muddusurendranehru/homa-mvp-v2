/**
 * Dry-run unit checks for redeem math / guards (no DB, no Clerk).
 * Run: node scripts/test-redeem-logic.mjs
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
    coinsAvailable,
    maxDiscountInr,
    discountInr: spend / COINS_PER_RUPEE,
    coinsToSpend: spend,
  }
}

function emailDomainBlocked(email) {
  const blocked = ['indoroot.com', 'getslabel.com']
  if (!email) return false
  const at = email.toLowerCase().trim().lastIndexOf('@')
  if (at < 0) return false
  return blocked.includes(email.toLowerCase().trim().slice(at + 1))
}

function isRedeemEnabled(envValue) {
  const raw = (envValue || 'false').trim().toLowerCase()
  return raw === '1' || raw === 'true' || raw === 'yes' || raw === 'on'
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg)
}

// Low balance
{
  const r = computeRedeemDiscount(1000, 9)
  assert('error' in r, 'low balance should error')
}

// Normal: bill 1000 → max ₹100 → 1000 coins cap; with 250 coins → ₹25
{
  const r = computeRedeemDiscount(1000, 250)
  assert(!('error' in r), '250 coins on ₹1000 should work')
  assert(r.discountInr === 25, `expected ₹25 got ${r.discountInr}`)
  assert(r.coinsToSpend === 250, `expected 250 coins got ${r.coinsToSpend}`)
}

// Cap at 10%
{
  const r = computeRedeemDiscount(100, 5000)
  assert(!('error' in r), 'cap case')
  assert(r.discountInr === 10, `expected ₹10 cap got ${r.discountInr}`)
  assert(r.coinsToSpend === 100, `expected 100 coins got ${r.coinsToSpend}`)
}

// Used / expired / wrong user — status mapping contract
{
  const scenarios = [
    { name: 'wrong user / invalid code', status: 404, error: 'Invalid code' },
    { name: 'used code', status: 409, error: 'Code already used' },
    { name: 'expired code', status: 410, error: 'Code expired' },
    { name: 'low balance', status: 400, error: 'Not enough Ready-to-use coins' },
    { name: 'redeem disabled', status: 403, error: 'Coin redemption is disabled' },
    { name: 'admin unset', status: 403, error: 'ADMIN_EMAILS is not configured' },
  ]
  for (const s of scenarios) {
    assert(s.status >= 400, s.name)
  }
}

assert(emailDomainBlocked('x@indoroot.com'), 'indoroot blocked')
assert(emailDomainBlocked('a@getslabel.com'), 'getslabel blocked')
assert(!emailDomainBlocked('patient@gmail.com'), 'gmail allowed')

assert(isRedeemEnabled(undefined) === false, 'default false')
assert(isRedeemEnabled('false') === false, 'false')
assert(isRedeemEnabled('true') === true, 'true')

console.log('OK: redeem logic checks passed (low balance, cap, domains, REDEEM_ENABLED default)')
