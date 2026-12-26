'use client';

import { useAuth } from '@clerk/nextjs';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import ClinicalBaselineStrip, { type ClinicalBaselineData } from '@/components/ClinicalBaselineStrip';
import {
  HABIT_COIN_REWARD,
  NO_TRACKER_MESSAGE,
  type PatientJourneyJson,
  type PatientMeResponse,
  emptyJourney,
} from '@/lib/patient-me';

type HabitId = 'exercise' | 'water' | 'sleep';

const HABITS: { id: HabitId; emoji: string; label: string }[] = [
  { id: 'exercise', emoji: '🏃', label: 'Exercise 30 mins' },
  { id: 'water', emoji: '💧', label: 'Water 2L' },
  { id: 'sleep', emoji: '😴', label: 'Sleep 7+ hrs' },
];

const HABIT_API: Record<HabitId, 'walk' | 'sleep' | 'water'> = {
  exercise: 'walk',
  water: 'water',
  sleep: 'sleep',
};

const MEALS = [
  { slot: 'Breakfast', time: '8:00 AM', item: 'Vegetable upma + cucumber salad', note: 'Low GI, high fiber' },
  { slot: 'Lunch', time: '1:00 PM', item: '2 millet rotis + dal + sautéed greens', note: 'Portion-controlled carbs' },
  { slot: 'Dinner', time: '7:30 PM', item: 'Grilled paneer/tofu + mixed veg soup', note: 'Light dinner window' },
];

type BaselineState =
  | { kind: 'baseline'; data: ClinicalBaselineData }
  | { kind: 'processing' }
  | { kind: 'sign_in' }
  | { kind: 'loading' }
  | { kind: 'none' };

function applyPatientMe(
  data: PatientMeResponse,
  setBaseline: (s: BaselineState) => void,
  setJourney: (j: PatientJourneyJson) => void,
  setCoins: (n: number) => void,
  setHabits: (h: Record<HabitId, boolean>) => void,
  setTrackerAlert: (msg: string | null) => void,
) {
  if (data.message === NO_TRACKER_MESSAGE) {
    setTrackerAlert(NO_TRACKER_MESSAGE);
    setBaseline({ kind: 'none' });
    setJourney(emptyJourney());
    setCoins(0);
    setHabits({ exercise: false, water: false, sleep: false });
    return;
  }

  setTrackerAlert(null);
  setJourney(data.journey);
  setCoins(data.totalCoins ?? data.journey.coinsBalance ?? 0);
  setHabits({
    exercise: data.todayLog?.walked ?? false,
    water: data.todayLog?.water ?? false,
    sleep: data.todayLog?.slept ?? false,
  });

  if (data.success && data.status === 'linked') {
    if (data.baseline) {
      setBaseline({
        kind: 'baseline',
        data: data.baseline,
      });
    } else {
      setBaseline({ kind: 'none' });
    }
  } else if (data.status === 'processing') {
    setBaseline({ kind: 'processing' });
  } else {
    setBaseline({ kind: 'loading' });
  }
}

type PatientTrackerProps = {
  /** Optional server-rendered payload so baseline shows before client hydration. */
  initialPatientMe?: PatientMeResponse | null;
};

function HomaCoinIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="#F59E0B" />
      <circle cx="12" cy="12" r="7.25" fill="none" stroke="#B45309" strokeWidth="1.6" />
      <circle cx="12" cy="12" r="5.4" fill="#FBBF24" />
      <path
        d="M12 7.4v9.2M9.4 9.2h3.4c1.2 0 2.1.8 2.1 1.9s-.9 1.9-2.1 1.9H9.6"
        fill="none"
        stroke="#92400E"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function baselineFromPatientMe(me: PatientMeResponse | null | undefined): BaselineState {
  if (!me) return { kind: 'loading' };
  if (me.message === NO_TRACKER_MESSAGE) return { kind: 'none' };
  if (me.success && me.status === 'linked' && me.baseline) {
    return {
      kind: 'baseline',
      data: me.baseline,
    };
  }
  if (me.status === 'processing') return { kind: 'processing' };
  return { kind: 'loading' };
}

export default function PatientTracker({ initialPatientMe = null }: PatientTrackerProps) {
  const { isLoaded: clerkLoaded, isSignedIn } = useAuth();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [statusToast, setStatusToast] = useState<string | null>(null);
  const showToast = useCallback((message: string, ms = 4500) => {
    setStatusToast(message);
    window.setTimeout(() => setStatusToast(null), ms);
  }, []);
  const [baseline, setBaseline] = useState<BaselineState>(() => baselineFromPatientMe(initialPatientMe));
  const [journey, setJourney] = useState<PatientJourneyJson>(
    () => initialPatientMe?.journey ?? emptyJourney(),
  );
  const [coins, setCoins] = useState(() => initialPatientMe?.totalCoins ?? 0);
  const [habits, setHabits] = useState<Record<HabitId, boolean>>(() => ({
    exercise: initialPatientMe?.todayLog?.walked ?? false,
    water: initialPatientMe?.todayLog?.water ?? false,
    sleep: initialPatientMe?.todayLog?.slept ?? false,
  }));
  const [habitFlash, setHabitFlash] = useState<HabitId | null>(null);
  const [trackerAlert, setTrackerAlert] = useState<string | null>(() =>
    initialPatientMe?.message === NO_TRACKER_MESSAGE ? NO_TRACKER_MESSAGE : null,
  );
  const [mealsToday, setMealsToday] = useState(0);
  const [trackerLoaded, setTrackerLoaded] = useState(
    () => !!initialPatientMe && initialPatientMe.success && initialPatientMe.message !== NO_TRACKER_MESSAGE,
  );
  const [mobileOnFile, setMobileOnFile] = useState(() => !!initialPatientMe?.mobile_number?.trim());
  const [mobileInput, setMobileInput] = useState('');
  const [mobileSaving, setMobileSaving] = useState(false);
  const [mobileError, setMobileError] = useState<string | null>(null);
  const [mobileSavedNote, setMobileSavedNote] = useState(false);
  const [earnedCoins, setEarnedCoins] = useState(0);
  const [readyCoins, setReadyCoins] = useState(0);
  const [staffLinked, setStaffLinked] = useState(false);
  const [redeemEnabled, setRedeemEnabled] = useState(false);
  const [coinsBlocked, setCoinsBlocked] = useState(false);
  const [redeemCode, setRedeemCode] = useState<string | null>(null);
  const [redeemExpires, setRedeemExpires] = useState<string | null>(null);
  const [redeemBusy, setRedeemBusy] = useState(false);
  const [redeemError, setRedeemError] = useState<string | null>(null);

  useEffect(() => {
    if (!clerkLoaded) return;

    let cancelled = false;

    async function loadPatient() {
      if (!isSignedIn) {
        setBaseline({ kind: 'sign_in' });
        setJourney(emptyJourney());
        setCoins(0);
        setEarnedCoins(0);
        setReadyCoins(0);
        setStaffLinked(false);
        setRedeemCode(null);
        setHabits({ exercise: false, water: false, sleep: false });
        return;
      }
      const skipLoadingFlash =
        initialPatientMe?.success === true && initialPatientMe.status === 'linked' && !!initialPatientMe.baseline;
      if (!skipLoadingFlash) {
        setBaseline({ kind: 'loading' });
      }
      try {
        const res = await fetch('/api/patient/me', {
          cache: 'no-store',
          credentials: 'same-origin',
        });
        if (cancelled) return;

        if (res.status === 401) {
          setBaseline({ kind: 'sign_in' });
          setJourney(emptyJourney());
          setCoins(0);
          setHabits({ exercise: false, water: false, sleep: false });
          return;
        }

        if (!res.ok) {
          setBaseline({ kind: 'processing' });
          setJourney(emptyJourney());
          setCoins(0);
          setHabits({ exercise: false, water: false, sleep: false });
          return;
        }

        const data = (await res.json()) as PatientMeResponse & { mealsToday?: number };
        applyPatientMe(data, setBaseline, setJourney, setCoins, setHabits, setTrackerAlert);
        setMealsToday(typeof data.mealsToday === 'number' ? data.mealsToday : 0);
        setTrackerLoaded(data.success === true && data.message !== NO_TRACKER_MESSAGE);
        setMobileOnFile(!!data.mobile_number?.trim());

        try {
          const coinsRes = await fetch('/api/patient/coins', {
            cache: 'no-store',
            credentials: 'same-origin',
          });
          if (!cancelled && coinsRes.ok) {
            const c = (await coinsRes.json()) as {
              earned?: number;
              ready_to_use?: number;
              staff_linked?: boolean;
              redeem_enabled?: boolean;
              blocked?: boolean;
            };
            setEarnedCoins(Number(c.earned ?? 0) || 0);
            setReadyCoins(Number(c.ready_to_use ?? 0) || 0);
            setStaffLinked(!!c.staff_linked);
            setRedeemEnabled(!!c.redeem_enabled);
            setCoinsBlocked(!!c.blocked);
          }
        } catch {
          /* coins split is best-effort */
        }
      } catch {
        if (!cancelled) {
          setBaseline({ kind: 'processing' });
          setJourney(emptyJourney());
          setCoins(0);
        }
      }
    }

    void loadPatient();
    return () => {
      cancelled = true;
    };
  }, [clerkLoaded, isSignedIn, initialPatientMe]);

  const clearFile = useCallback(() => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setFile(null);
    if (inputRef.current) inputRef.current.value = '';
  }, [previewUrl]);

  const applyFile = useCallback(
    (next: File | null) => {
      if (!next || !next.type.startsWith('image/')) return;
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setFile(next);
      setPreviewUrl(URL.createObjectURL(next));
    },
    [previewUrl],
  );

  const toggleHabit = (id: HabitId) => {
    const completed = !habits[id];
    const prevHabits = habits;
    const prevCoins = coins;

    setHabits((prev) => ({ ...prev, [id]: completed }));

    void (async () => {
      try {
        const res = await fetch('/api/patient/log-habit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({
            habit_type: HABIT_API[id],
            completed,
          }),
        });
        const data = (await res.json()) as {
          persisted?: boolean;
          total_coins?: number;
          coins_delta?: number;
          error?: string;
        };
        if (!res.ok || !data.persisted) {
          setHabits(prevHabits);
          showToast(data.error ?? 'Could not save habit. Try again.');
          return;
        }
        if (typeof data.total_coins === 'number') {
          setCoins(data.total_coins);
        }
        if (completed && (data.coins_delta ?? 0) > 0) {
          setHabitFlash(id);
          window.setTimeout(() => setHabitFlash(null), 1600);
          showToast(`Habit saved! +${HABIT_COIN_REWARD} HOMA Coins.`, 3200);
        }
      } catch {
        setHabits(prevHabits);
        setCoins(prevCoins);
        showToast('Could not save habit. Check your connection.');
      }
    })();
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) applyFile(dropped);
  };

  const onSubmit = async () => {
    if (!file || submitting) return;
    setSubmitting(true);
    try {
      const form = new FormData();
      form.append('file', file);
      const res = await fetch('/api/patient/upload-meal', {
        method: 'POST',
        credentials: 'same-origin',
        body: form,
      });
      if (res.status === 401) {
        showToast('Your sign-in expired. Please tap Sign In again.');
        return;
      }
      const data = (await res.json()) as {
        persisted?: boolean;
        error?: string;
        message?: string;
        total_coins?: number;
        mealNumber?: number;
        mealsToday?: number;
      };
      if (res.status === 400) {
        showToast(data.message || data.error || 'Upload failed.');
        if (typeof data.mealsToday === 'number') setMealsToday(data.mealsToday);
        return;
      }
      if (!res.ok || !data.persisted) {
        showToast(data.error ?? 'Upload failed. Try a smaller JPG/PNG.');
        return;
      }
      if (typeof data.total_coins === 'number') {
        setCoins(data.total_coins);
      }
      if (typeof data.mealsToday === 'number') setMealsToday(data.mealsToday);
      const mealNumber = data.mealNumber ?? data.mealsToday ?? 1;
      showToast(`Meal ${mealNumber} of 3 saved! HOMA staff will review it.`);
      clearFile();
    } catch {
      showToast('Upload failed. Check your connection.');
    } finally {
      setSubmitting(false);
    }
  };

  const coinsHint = `+${HABIT_COIN_REWARD} per habit today · saved to your account`;
  const signedOut = clerkLoaded && !isSignedIn;
  const showMobileCard = clerkLoaded && !!isSignedIn && trackerLoaded && !mobileOnFile && !mobileSavedNote;

  const saveMobile = async () => {
    if (mobileSaving) return;
    setMobileSaving(true);
    setMobileError(null);
    try {
      const res = await fetch('/api/patient/mobile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ mobile: mobileInput }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string; alreadySaved?: boolean; mobile?: string };
      if (!res.ok || !data.ok) {
        setMobileError(data.error || 'Could not save mobile number.');
        return;
      }
      setMobileSavedNote(true);
      setMobileOnFile(true);
    } catch {
      setMobileError('Could not save mobile number.');
    } finally {
      setMobileSaving(false);
    }
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-center justify-end">
        <Link
          href="/fridge-chart"
          className="inline-flex items-center justify-center rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-teal-800"
        >
          Print 30-Day Fridge Chart
        </Link>
      </div>
      {showMobileCard && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold text-slate-900">Add your mobile number</h2>
          <p className="mt-1 text-sm text-slate-600">So HOMA staff can reach you about your health.</p>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <input
              type="tel"
              inputMode="numeric"
              maxLength={13}
              placeholder="10-digit mobile number"
              value={mobileInput}
              onChange={(e) => setMobileInput(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
            <button
              type="button"
              disabled={mobileSaving}
              onClick={() => void saveMobile()}
              className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
            >
              {mobileSaving ? 'Saving...' : 'Save'}
            </button>
          </div>
          {mobileError && <p className="mt-2 text-sm text-red-600">{mobileError}</p>}
        </section>
      )}
      {mobileSavedNote && (
        <p className="text-sm font-medium text-green-700">Mobile number saved ✅</p>
      )}
      {statusToast && (
        <div
          role="status"
          className="fixed bottom-6 left-4 right-4 z-[1100] mx-auto max-w-md rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-center text-sm font-semibold text-green-800 shadow-lg sm:left-auto sm:right-6"
        >
          {statusToast}
        </div>
      )}

      <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">My 90-Day Journey</h1>
        <p className="mt-2 text-slate-600">
          Track your meals, movement, and sleep. Earn HOMA Coins.
        </p>
      </header>

      {trackerAlert ? (
        <section
          className="rounded-2xl border border-amber-200 bg-amber-50 p-5 shadow-sm sm:p-6"
          role="alert"
        >
          <p className="text-sm font-medium text-amber-950">{trackerAlert}</p>
        </section>
      ) : (
        <>
      {baseline.kind === 'loading' && (
        <section
          className="rounded-2xl border border-slate-200 bg-slate-50 p-5 shadow-sm sm:p-6"
          aria-busy="true"
          aria-label="Loading clinical baseline"
        >
          <p className="text-sm text-slate-600">Loading your clinic baseline…</p>
        </section>
      )}
      {baseline.kind === 'baseline' && (
        <ClinicalBaselineStrip variant="baseline" data={baseline.data} />
      )}
      {baseline.kind === 'processing' && <ClinicalBaselineStrip variant="processing" />}
      {baseline.kind === 'sign_in' && <ClinicalBaselineStrip variant="sign_in" />}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-md">
          <div className="flex items-start gap-3">
            <span
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50"
              aria-hidden
            >
              <HomaCoinIcon />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">HOMA Coins</p>
              {signedOut ? (
                <>
                  <p className="mt-1 text-3xl font-bold text-[#0D9488]">{coins}</p>
                  <p className="mt-1 text-xs text-slate-600">Get 50 welcome coins when you sign in</p>
                </>
              ) : (
                <>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <div>
                      <p className="text-[11px] font-medium text-slate-500">Earned</p>
                      <p className="text-2xl font-bold text-[#0D9488]">{earnedCoins || coins}</p>
                      <p className="text-[10px] text-slate-500">Welcome + habits</p>
                    </div>
                    <div>
                      <p className="text-[11px] font-medium text-slate-500">Ready to use</p>
                      <p className="text-2xl font-bold text-amber-600">{readyCoins}</p>
                      <p className="text-[10px] text-slate-500">Staff grants only</p>
                    </div>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">{coinsHint}</p>
                  {coinsBlocked && (
                    <p className="mt-2 text-xs font-medium text-red-600">Coin redemption blocked for this account.</p>
                  )}
                  {!signedOut && staffLinked && redeemEnabled && !coinsBlocked && (
                    <div className="mt-3 space-y-2">
                      <button
                        type="button"
                        disabled={redeemBusy || readyCoins < 10}
                        onClick={async () => {
                          setRedeemBusy(true);
                          setRedeemError(null);
                          try {
                            const res = await fetch('/api/patient/redeem/create', {
                              method: 'POST',
                              credentials: 'same-origin',
                            });
                            const data = await res.json();
                            if (!res.ok) {
                              setRedeemError(data.error || 'Could not create code');
                              setRedeemCode(null);
                              return;
                            }
                            setRedeemCode(String(data.code));
                            setRedeemExpires(data.expires_at ? String(data.expires_at) : null);
                            if (typeof data.ready_to_use === 'number') setReadyCoins(data.ready_to_use);
                          } catch {
                            setRedeemError('Network error');
                          } finally {
                            setRedeemBusy(false);
                          }
                        }}
                        className="w-full rounded-xl bg-[#0D9488] px-3 py-2 text-sm font-semibold text-white disabled:opacity-50"
                      >
                        {redeemBusy ? 'Creating…' : 'Redeem at lab'}
                      </button>
                      {redeemError && <p className="text-xs text-red-600">{redeemError}</p>}
                      {redeemCode && (
                        <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-center">
                          <p className="text-xs text-amber-800">Show this code at HOMA Lab (10 min, one use)</p>
                          <p className="mt-1 font-mono text-2xl font-bold tracking-widest text-amber-950">
                            {redeemCode}
                          </p>
                          {redeemExpires && (
                            <p className="mt-1 text-[10px] text-amber-700">
                              Expires {new Date(redeemExpires).toLocaleTimeString()}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                  {!signedOut && !staffLinked && (
                    <p className="mt-2 text-xs text-slate-500">
                      Ask clinic staff to link your mobile before redeeming Ready-to-use coins.
                    </p>
                  )}
                  {!signedOut && staffLinked && !redeemEnabled && (
                    <p className="mt-2 text-xs text-slate-500">Lab redemption is currently turned off.</p>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-md">
          <div className="flex items-start gap-3">
            <span
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-xl"
              aria-hidden
            >
              📅
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Current day</p>
              <p className="mt-1 text-lg font-bold text-slate-900">
                Day {journey.currentDay} of {journey.programDays}
              </p>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-teal-600 transition-all"
                  style={{ width: `${journey.dayPercent}%` }}
                />
              </div>
              <p className="mt-1 text-xs text-slate-500">~{journey.dayPercent}% of program</p>
            </div>
          </div>
        </div>
      </div>

      {!signedOut && (
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-md">
        <h2 className="text-lg font-bold text-slate-900">Today&apos;s Healthy Habits</h2>
        <p className="mt-1 text-sm text-slate-600">
          Check each habit when you complete it today (+{HABIT_COIN_REWARD} coins each). Your checks are saved to your
          HOMA account and stay checked after refresh.
        </p>
        <ul className="mt-4 space-y-3">
          {HABITS.map((h) => {
            const done = habits[h.id];
            const flash = habitFlash === h.id;
            return (
              <li key={h.id}>
                <label
                  className={[
                    'flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 transition-all',
                    done
                      ? 'border-teal-300 bg-teal-50 shadow-sm'
                      : 'border-slate-100 bg-slate-50/80 hover:border-slate-200',
                    flash ? 'ring-2 ring-green-400 ring-offset-1' : '',
                  ].join(' ')}
                >
                  <input
                    type="checkbox"
                    checked={done}
                    onChange={() => toggleHabit(h.id)}
                    className="h-5 w-5 shrink-0 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                  />
                  <span className="text-xl" aria-hidden>{h.emoji}</span>
                  <span className="flex-1 font-medium text-slate-800">{h.label}</span>
                  {done && (
                    <span className="shrink-0 rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-800">
                      +{HABIT_COIN_REWARD} ✓
                    </span>
                  )}
                  {flash && (
                    <span className="shrink-0 text-xs font-bold text-green-600 animate-pulse">
                      +{HABIT_COIN_REWARD} coins!
                    </span>
                  )}
                </label>
              </li>
            );
          })}
        </ul>
      </section>
      )}

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-md">
        <h2 className="text-lg font-bold text-slate-900">Today&apos;s Meal Plan</h2>
        <p className="mt-1 text-sm text-slate-600">
          Placeholder plan — designed by your HOMA doctor for your metabolic subtype.
        </p>
        <ul className="mt-4 space-y-3">
          {MEALS.map((m) => (
            <li
              key={m.slot}
              className="rounded-xl border border-slate-100 bg-slate-50/80 px-4 py-3"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-semibold text-slate-800">{m.slot}</span>
                <span className="text-xs text-slate-500">{m.time}</span>
              </div>
              <p className="mt-1 text-sm text-slate-700">{m.item}</p>
              <p className="mt-1 text-xs text-[#0D9488]">{m.note}</p>
            </li>
          ))}
        </ul>
      </section>

      {!signedOut && (
      <section className="rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 to-white p-6 shadow-md">
        <h2 className="text-lg font-bold text-teal-900">Log Your Meal</h2>
        <p className="mt-1 text-sm font-medium text-slate-700">Meals today: {mealsToday} of 3</p>
        <p className="mt-1 text-sm text-slate-600">Snap or upload a photo of what you ate today.</p>

        <div
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click();
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
          className={[
            'mt-4 flex min-h-[160px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-8 text-center transition-colors',
            dragOver ? 'border-teal-600 bg-teal-50/80' : 'border-[#0D9488]/50 bg-white/60 hover:border-teal-600',
          ].join(' ')}
        >
          <span className="text-3xl" aria-hidden>📷</span>
          <p className="mt-2 text-sm font-medium text-slate-700">Drop a meal photo here or tap to choose</p>
          <p className="mt-1 text-xs text-slate-500">JPG or PNG · one photo at a time</p>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => applyFile(e.target.files?.[0] ?? null)}
          />
        </div>

        {previewUrl && file && (
          <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
            <img src={previewUrl} alt="Meal preview" className="mx-auto max-h-56 w-auto rounded-lg object-contain" />
            <p className="mt-2 truncate text-center text-xs text-slate-500">{file.name}</p>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                clearFile();
              }}
              className="mt-2 w-full text-center text-xs font-medium text-slate-600 underline"
            >
              Remove photo
            </button>
          </div>
        )}

        <button
          type="button"
          disabled={!file || submitting}
          onClick={onSubmit}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-3.5 text-base font-bold text-white shadow-md transition-colors hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? (
            <>
              <span
                className="inline-block h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white"
                aria-hidden
              />
              Sending to HOMA staff…
            </>
          ) : (
            'Submit to HOMA Staff'
          )}
        </button>
      </section>
      )}

      <footer className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-center text-xs text-slate-500 shadow-sm">
        Your meal photos are private and reviewed by HOMA staff only — not shared publicly.
      </footer>
        </>
      )}
    </div>
  );
}
