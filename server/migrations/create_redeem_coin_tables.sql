-- HOMA redeemable staff coins — NEW tables only.
-- Does NOT alter or delete existing tables/data.
-- Owner: run manually on Neon production (drmuddusmvp1) when ready.
-- Safe to re-run (IF NOT EXISTS).

CREATE TABLE IF NOT EXISTS patient_coin_flags (
  clerk_user_id TEXT PRIMARY KEY,
  is_test BOOLEAN NOT NULL DEFAULT FALSE,
  blocked_by_admin BOOLEAN NOT NULL DEFAULT FALSE,
  notes TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by_clerk_user_id TEXT
);

CREATE TABLE IF NOT EXISTS staff_coin_grants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clerk_user_id TEXT NOT NULL,
  amount INTEGER NOT NULL CHECK (amount > 0 AND amount <= 100),
  reason TEXT NOT NULL,
  granted_by_clerk_user_id TEXT NOT NULL,
  granted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  reversed_at TIMESTAMPTZ,
  reversed_by_clerk_user_id TEXT,
  reverse_reason TEXT,
  CONSTRAINT staff_coin_grants_reverse_check CHECK (
    (reversed_at IS NULL AND reversed_by_clerk_user_id IS NULL)
    OR (reversed_at IS NOT NULL AND reversed_by_clerk_user_id IS NOT NULL)
  )
);

CREATE INDEX IF NOT EXISTS idx_staff_coin_grants_clerk
  ON staff_coin_grants (clerk_user_id, granted_at DESC);

CREATE TABLE IF NOT EXISTS redeem_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clerk_user_id TEXT NOT NULL,
  code_hash TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  consumed_at TIMESTAMPTZ,
  consumed_by_clerk_user_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT redeem_codes_one_active_use CHECK (
    consumed_at IS NULL OR consumed_by_clerk_user_id IS NOT NULL
  )
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_redeem_codes_code_hash
  ON redeem_codes (code_hash);

CREATE INDEX IF NOT EXISTS idx_redeem_codes_clerk_active
  ON redeem_codes (clerk_user_id, expires_at DESC);

CREATE TABLE IF NOT EXISTS lab_redeem_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clerk_user_id TEXT NOT NULL,
  redeem_code_id UUID NOT NULL REFERENCES redeem_codes(id),
  bill_number TEXT NOT NULL,
  bill_amount_inr NUMERIC(12,2) NOT NULL CHECK (bill_amount_inr > 0),
  coins_spent INTEGER NOT NULL CHECK (coins_spent > 0),
  discount_inr NUMERIC(12,2) NOT NULL CHECK (discount_inr >= 0),
  patient_name_snapshot TEXT NOT NULL,
  mobile_snapshot TEXT NOT NULL,
  confirmed_by_clerk_user_id TEXT NOT NULL,
  confirmed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT lab_redeem_transactions_bill_unique UNIQUE (bill_number),
  CONSTRAINT lab_redeem_transactions_code_unique UNIQUE (redeem_code_id)
);

CREATE INDEX IF NOT EXISTS idx_lab_redeem_tx_confirmed_at
  ON lab_redeem_transactions (confirmed_at DESC);

CREATE INDEX IF NOT EXISTS idx_lab_redeem_tx_clerk
  ON lab_redeem_transactions (clerk_user_id);
