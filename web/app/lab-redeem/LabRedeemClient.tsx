'use client'

import { FormEvent, useState } from 'react'

function ReverseGrantForm({
  busy,
  setBusy,
  setMessage,
}: {
  busy: boolean
  setBusy: (v: boolean) => void
  setMessage: (v: string | null) => void
}) {
  const [grantId, setGrantId] = useState('')
  const [reason, setReason] = useState('')

  async function onReverse(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setMessage(null)
    try {
      const res = await fetch('/api/admin/coins/reverse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ grant_id: grantId, reason }),
      })
      const data = await res.json()
      if (!res.ok) {
        setMessage(data.error || 'Reverse failed')
        return
      }
      setMessage(`Reversed grant ${data.grant?.id} (${data.grant?.amount} coins)`)
      setGrantId('')
      setReason('')
    } catch {
      setMessage('Network error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={onReverse} className="mt-3 space-y-2">
      <input
        value={grantId}
        onChange={(e) => setGrantId(e.target.value)}
        placeholder="Grant UUID"
        required
        className="w-full rounded-lg border border-white/20 bg-black/30 px-3 py-2 text-sm"
      />
      <input
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        placeholder="Reason"
        required
        className="w-full rounded-lg border border-white/20 bg-black/30 px-3 py-2 text-sm"
      />
      <button
        type="submit"
        disabled={busy}
        className="rounded-lg bg-red-700/80 px-3 py-2 text-xs font-semibold disabled:opacity-50"
      >
        Reverse grant
      </button>
    </form>
  )
}

type Preview = {
  patient_name: string | null
  mobile_number: string | null
  bill_number: string
  bill_amount_inr: number
  ready_to_use: number
  discount_inr: number
  coins_to_spend: number
  max_discount_inr: number
  expires_at: string
}

export default function LabRedeemClient() {
  const [code, setCode] = useState('')
  const [billNumber, setBillNumber] = useState('')
  const [billAmount, setBillAmount] = useState('')
  const [preview, setPreview] = useState<Preview | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [reportJson, setReportJson] = useState<string | null>(null)

  async function onPreview(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setMessage(null)
    setPreview(null)
    try {
      const res = await fetch('/api/admin/redeem/preview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          code,
          bill_number: billNumber,
          bill_amount: Number(billAmount),
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setMessage(data.error || 'Preview failed')
        return
      }
      setPreview(data as Preview)
    } catch {
      setMessage('Network error')
    } finally {
      setBusy(false)
    }
  }

  async function onConfirm() {
    setBusy(true)
    setMessage(null)
    try {
      const res = await fetch('/api/admin/redeem/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          code,
          bill_number: billNumber,
          bill_amount: Number(billAmount),
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setMessage(data.error || 'Confirm failed')
        return
      }
      setMessage(
        `Confirmed: ₹${data.discount_inr} off for ${data.patient_name} (${data.mobile_number}). Coins spent: ${data.coins_spent}. Remaining Ready-to-use: ${data.ready_to_use_remaining}.`,
      )
      setPreview(null)
      setCode('')
      setBillNumber('')
      setBillAmount('')
    } catch {
      setMessage('Network error')
    } finally {
      setBusy(false)
    }
  }

  async function loadReport(totalsOnly: boolean, asCsv: boolean) {
    setBusy(true)
    setMessage(null)
    setReportJson(null)
    try {
      const res = await fetch('/api/admin/redeem/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          from,
          to,
          totals_only: totalsOnly,
          format: asCsv ? 'csv' : 'json',
        }),
      })
      if (asCsv) {
        if (!res.ok) {
          const data = await res.json().catch(() => ({}))
          setMessage((data as { error?: string }).error || 'Report failed')
          return
        }
        const blob = await res.blob()
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = totalsOnly
          ? `homa-redeem-totals-${from}-${to}.csv`
          : `homa-redeem-${from}-${to}.csv`
        a.click()
        URL.revokeObjectURL(url)
        setMessage('CSV downloaded')
        return
      }
      const data = await res.json()
      if (!res.ok) {
        setMessage(data.error || 'Report failed')
        return
      }
      setReportJson(JSON.stringify(data, null, 2))
    } catch {
      setMessage('Network error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#0b1b33] px-4 py-10 text-white">
      <div className="mx-auto w-full max-w-lg space-y-8">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-[#16a34a]">HOMA Lab</p>
          <h1 className="mt-1 text-2xl font-bold">Admin redeem</h1>
          <p className="mt-1 text-sm text-white/60">
            Enter patient code, bill number and amount. 10 coins = ₹1, max 10% of bill.
          </p>
          <a href="/staff" className="mt-2 inline-block text-sm text-teal-300 underline">
            ← Staff patients
          </a>
        </div>

        <form onSubmit={onPreview} className="space-y-4 rounded-2xl bg-white p-6 text-[#0b1b33] shadow-xl">
          <div>
            <label className="block text-sm font-medium" htmlFor="code">
              6-digit code
            </label>
            <input
              id="code"
              inputMode="numeric"
              pattern="[0-9]{6}"
              maxLength={6}
              required
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3"
            />
          </div>
          <div>
            <label className="block text-sm font-medium" htmlFor="bill">
              Bill number
            </label>
            <input
              id="bill"
              required
              value={billNumber}
              onChange={(e) => setBillNumber(e.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3"
            />
          </div>
          <div>
            <label className="block text-sm font-medium" htmlFor="amount">
              Bill amount (₹)
            </label>
            <input
              id="amount"
              type="number"
              min={1}
              step="0.01"
              required
              value={billAmount}
              onChange={(e) => setBillAmount(e.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3"
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-[#16a34a] px-4 py-4 text-lg font-bold text-white disabled:opacity-50"
          >
            {busy ? '…' : 'Check discount'}
          </button>
        </form>

        {preview && (
          <div className="rounded-2xl border border-green-500/40 bg-green-950/40 p-5">
            <p className="text-lg font-bold">{preview.patient_name || '—'}</p>
            <p className="font-mono text-sm">{preview.mobile_number || '—'}</p>
            <p className="mt-3 text-sm">
              Ready to use: <strong>{preview.ready_to_use}</strong> · Discount:{' '}
              <strong>₹{preview.discount_inr}</strong> ({preview.coins_to_spend} coins) · Cap ₹
              {preview.max_discount_inr}
            </p>
            <button
              type="button"
              disabled={busy}
              onClick={onConfirm}
              className="mt-4 w-full rounded-xl bg-white px-4 py-3 font-bold text-[#0b1b33]"
            >
              Confirm redemption
            </button>
          </div>
        )}

        {message && (
          <p className="rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-amber-100">
            {message}
          </p>
        )}

        <section className="rounded-2xl border border-white/10 bg-white/5 p-5">
          <h2 className="text-lg font-semibold">Reverse a staff grant</h2>
          <p className="mt-1 text-xs text-white/50">Admin only. Cannot reverse if coins were already spent.</p>
          <ReverseGrantForm
            busy={busy}
            setBusy={setBusy}
            setMessage={setMessage}
          />
        </section>

        <section className="rounded-2xl border border-white/10 bg-white/5 p-5">
          <h2 className="text-lg font-semibold">Admin report</h2>
          <p className="mt-1 text-xs text-white/50">Date range (Asia/Kolkata). CSV or totals-only.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <input
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className="rounded-lg border border-white/20 bg-black/30 px-3 py-2 text-sm"
            />
            <input
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="rounded-lg border border-white/20 bg-black/30 px-3 py-2 text-sm"
            />
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy || !from || !to}
              onClick={() => loadReport(false, false)}
              className="rounded-lg bg-white/10 px-3 py-2 text-xs font-semibold"
            >
              View JSON
            </button>
            <button
              type="button"
              disabled={busy || !from || !to}
              onClick={() => loadReport(false, true)}
              className="rounded-lg bg-white/10 px-3 py-2 text-xs font-semibold"
            >
              Download CSV
            </button>
            <button
              type="button"
              disabled={busy || !from || !to}
              onClick={() => loadReport(true, false)}
              className="rounded-lg bg-white/10 px-3 py-2 text-xs font-semibold"
            >
              Totals only
            </button>
            <button
              type="button"
              disabled={busy || !from || !to}
              onClick={() => loadReport(true, true)}
              className="rounded-lg bg-teal-700 px-3 py-2 text-xs font-semibold"
            >
              Totals CSV
            </button>
          </div>
          {reportJson && (
            <pre className="mt-3 max-h-64 overflow-auto rounded-lg bg-black/40 p-3 text-[11px] text-green-100">
              {reportJson}
            </pre>
          )}
        </section>
      </div>
    </main>
  )
}
