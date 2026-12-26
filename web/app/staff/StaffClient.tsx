'use client'

import { FormEvent, useState } from 'react'

type PatientRow = {
  id: string
  clerk_user_id: string
  patient_name: string | null
  mobile_number: string | null
  email: string | null
  staff_linked: boolean
  ticks: { walked: boolean; slept: boolean; water: boolean }
  meals_today: number
  last_used_at: string | null
}

function timeAgo(ts: string | null) {
  if (!ts) return 'Never'
  const diff = Math.floor((Date.now() - new Date(ts).getTime()) / 1000)
  if (Number.isNaN(diff)) return '—'
  if (diff < 60) return `${diff}s ago`
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  return `${Math.floor(diff / 86400)}d ago`
}

export default function StaffClient() {
  const [q, setQ] = useState('')
  const [patients, setPatients] = useState<PatientRow[]>([])
  const [searching, setSearching] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  const [linkMobile, setLinkMobile] = useState<Record<string, string>>({})
  const [grantAmount, setGrantAmount] = useState<Record<string, string>>({})
  const [grantReason, setGrantReason] = useState<Record<string, string>>({})
  const [busyId, setBusyId] = useState<string | null>(null)

  async function onSearch(e: FormEvent) {
    e.preventDefault()
    setSearching(true)
    setMessage(null)
    try {
      const res = await fetch('/api/staff/patients/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ q }),
      })
      const data = await res.json()
      if (!res.ok) {
        setPatients([])
        setMessage(data.error || 'Search failed')
        return
      }
      setPatients((data.patients || []) as PatientRow[])
      if (!(data.patients || []).length) setMessage('No signed-in patients matched.')
    } catch {
      setMessage('Network error')
    } finally {
      setSearching(false)
    }
  }

  async function onLink(p: PatientRow) {
    const mobile = (linkMobile[p.clerk_user_id] || p.mobile_number || '').trim()
    setBusyId(p.clerk_user_id)
    setMessage(null)
    try {
      const res = await fetch('/api/staff/patients/link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ clerk_user_id: p.clerk_user_id, mobile_number: mobile }),
      })
      const data = await res.json()
      if (!res.ok) {
        setMessage(data.error || 'Link failed')
        return
      }
      setMessage(`Linked ${p.patient_name || 'patient'} · ${data.mobile_number}`)
      setPatients((prev) =>
        prev.map((row) =>
          row.clerk_user_id === p.clerk_user_id
            ? { ...row, mobile_number: data.mobile_number, staff_linked: true }
            : row,
        ),
      )
    } catch {
      setMessage('Network error')
    } finally {
      setBusyId(null)
    }
  }

  async function onGrant(p: PatientRow) {
    const amount = grantAmount[p.clerk_user_id] || ''
    const reason = grantReason[p.clerk_user_id] || ''
    setBusyId(p.clerk_user_id)
    setMessage(null)
    try {
      const res = await fetch('/api/staff/coins/grant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          clerk_user_id: p.clerk_user_id,
          amount: Number(amount),
          reason,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setMessage(data.error || 'Grant failed')
        return
      }
      setMessage(
        `Granted ${data.grant?.amount ?? amount} Ready-to-use coins to ${p.patient_name || 'patient'}${
          data.grant?.id ? ` (grant id: ${data.grant.id})` : ''
        }`,
      )
      setGrantAmount((m) => ({ ...m, [p.clerk_user_id]: '' }))
      setGrantReason((m) => ({ ...m, [p.clerk_user_id]: '' }))
    } catch {
      setMessage('Network error')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <main className="min-h-screen bg-[#0a0d14] px-4 py-8 text-white">
      <div className="mx-auto max-w-3xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-teal-400">HOMA Clinic</p>
            <h1 className="text-2xl font-bold">Staff — patients & coins</h1>
            <p className="mt-1 text-sm text-white/60">
              Search signed-in patients. Link mobile, grant redeemable coins (max 100).
            </p>
          </div>
          <div className="flex gap-3 text-sm">
            <a href="/lab-redeem" className="text-teal-300 underline">
              Lab redeem
            </a>
            <a href="/admin" className="text-white/50 underline">
              Admin
            </a>
          </div>
        </div>

        <form onSubmit={onSearch} className="mb-6 flex gap-2">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Name, mobile, email, or ID"
            className="min-w-0 flex-1 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm outline-none focus:border-teal-400"
            autoComplete="off"
          />
          <button
            type="submit"
            disabled={searching || q.trim().length < 2}
            className="rounded-xl bg-teal-600 px-5 py-3 text-sm font-semibold disabled:opacity-50"
          >
            {searching ? '…' : 'Search'}
          </button>
        </form>

        {message && (
          <p className="mb-4 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-amber-200">
            {message}
          </p>
        )}

        <ul className="space-y-4">
          {patients.map((p) => (
            <li key={p.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-lg font-semibold">{p.patient_name || '—'}</p>
                  <p className="text-xs text-white/50">{p.email || '—'}</p>
                  <p className="mt-1 font-mono text-xs text-white/70">{p.mobile_number || 'no mobile'}</p>
                  <p className="mt-1 text-[11px] text-white/40">Clerk: {p.clerk_user_id}</p>
                </div>
                <div className="text-right text-xs text-white/60">
                  <p>{p.staff_linked ? '✓ Staff linked' : 'Not linked'}</p>
                  <p>Last used: {timeAgo(p.last_used_at)}</p>
                  <p className="mt-1">
                    Walk {p.ticks.walked ? '✓' : '·'} Sleep {p.ticks.slept ? '✓' : '·'} Water{' '}
                    {p.ticks.water ? '✓' : '·'}
                  </p>
                  <p>Photos today: {p.meals_today}/3</p>
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="space-y-2">
                  <label className="block text-xs text-white/50">10-digit mobile (required to link)</label>
                  <div className="flex gap-2">
                    <input
                      value={linkMobile[p.clerk_user_id] ?? p.mobile_number ?? ''}
                      onChange={(e) =>
                        setLinkMobile((m) => ({ ...m, [p.clerk_user_id]: e.target.value }))
                      }
                      placeholder="996xxxxxxx"
                      className="min-w-0 flex-1 rounded-lg border border-white/15 bg-black/30 px-3 py-2 text-sm"
                    />
                    <button
                      type="button"
                      disabled={busyId === p.clerk_user_id}
                      onClick={() => onLink(p)}
                      className="rounded-lg bg-white/10 px-3 py-2 text-xs font-semibold hover:bg-white/20"
                    >
                      Link
                    </button>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="block text-xs text-white/50">Grant Ready-to-use coins (max 100)</label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={grantAmount[p.clerk_user_id] ?? ''}
                      onChange={(e) =>
                        setGrantAmount((m) => ({ ...m, [p.clerk_user_id]: e.target.value }))
                      }
                      placeholder="Amount"
                      className="w-24 rounded-lg border border-white/15 bg-black/30 px-3 py-2 text-sm"
                    />
                    <input
                      value={grantReason[p.clerk_user_id] ?? ''}
                      onChange={(e) =>
                        setGrantReason((m) => ({ ...m, [p.clerk_user_id]: e.target.value }))
                      }
                      placeholder="Reason"
                      className="min-w-0 flex-1 rounded-lg border border-white/15 bg-black/30 px-3 py-2 text-sm"
                    />
                    <button
                      type="button"
                      disabled={busyId === p.clerk_user_id || !p.staff_linked}
                      onClick={() => onGrant(p)}
                      className="rounded-lg bg-teal-600 px-3 py-2 text-xs font-semibold disabled:opacity-40"
                    >
                      Grant
                    </button>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </main>
  )
}
