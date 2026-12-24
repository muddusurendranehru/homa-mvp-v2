'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import CalculatorCTA from '@/components/CalculatorCTA';

function parseField(raw: string): number | null {
  const trimmed = raw.trim();
  if (trimmed === '') return null;
  const value = Number(trimmed);
  if (!Number.isFinite(value)) return Number.NaN;
  return value;
}

export default function AbgAlkalosisCalculator() {
  const [phRaw, setPhRaw] = useState('');
  const [paco2Raw, setPaco2Raw] = useState('');
  const [pao2Raw, setPao2Raw] = useState('');
  const [kRaw, setKRaw] = useState('');

  const result = useMemo(() => {
    const ph = parseField(phRaw);
    const paco2 = parseField(paco2Raw);
    const k = parseField(kRaw);

    const phOk = ph !== null && !Number.isNaN(ph) && ph >= 6.5 && ph <= 8;
    const paco2Ok = paco2 !== null && !Number.isNaN(paco2) && paco2 > 0;
    if (!phOk || !paco2Ok || ph === null || paco2 === null) {
      return { ready: false as const };
    }

    const hco3 = Math.round(0.03 * paco2 * 10 ** (ph - 6.1) * 10) / 10;
    const kEntered = kRaw.trim() !== '' && k !== null && !Number.isNaN(k);

    return {
      ready: true as const,
      ph,
      paco2,
      hco3,
      kEntered,
      lowK: kEntered && k < 3.5,
    };
  }, [phRaw, paco2Raw, kRaw]);

  function reset() {
    setPhRaw('');
    setPaco2Raw('');
    setPao2Raw('');
    setKRaw('');
  }

  const inputClass =
    'mt-1 h-12 w-full rounded-lg border border-slate-300 bg-white px-3 text-base text-slate-900';

  const tileClass = 'break-words rounded-xl border border-slate-300 p-4';

  let pathway: 'none' | 'low-ph' | 'A' | 'B' | 'C-repeat' | 'C-mixed' | 'fallback' = 'none';
  let expectedMin = 0;
  let expectedMax = 0;
  let compensation = '';

  if (result.ready) {
    if (result.ph <= 7.45) {
      pathway = 'low-ph';
    } else if (result.hco3 > 26) {
      pathway = 'A';
      const expected = 0.7 * result.hco3 + 21;
      expectedMin = Math.round((expected - 1.5) * 10) / 10;
      expectedMax = Math.round((expected + 1.5) * 10) / 10;
      if (result.paco2 >= expectedMin && result.paco2 <= expectedMax) {
        compensation = 'Compensated metabolic alkalosis (appropriate respiratory compensation).';
      } else if (result.paco2 > expectedMax) {
        compensation =
          'High PaCO2 (hypoventilation / mixed respiratory acidosis) — check for sedation, drowsiness, altered sensorium, COPD, or fatigue.';
      } else if (result.paco2 >= 35 && result.paco2 <= 45) {
        compensation = 'Pure (uncompensated) metabolic alkalosis (PaCO2 normal 35-45).';
      } else {
        compensation =
          'Added respiratory alkalosis (hyperventilation: anxiety, pain, hypoxia, sepsis, PE).';
      }
    } else if (result.hco3 <= 26 && result.paco2 < 35) {
      pathway = 'B';
    } else if (result.hco3 < 22 && result.paco2 >= 35) {
      pathway = result.paco2 > 45 ? 'C-repeat' : 'C-mixed';
    } else {
      pathway = 'fallback';
    }
  }

  const pao2Value = parseField(pao2Raw);
  const pao2Valid = pao2Value !== null && !Number.isNaN(pao2Value);

  let diagnosisBadge = '';
  if (pathway === 'A') {
    if (compensation.startsWith('Compensated')) {
      diagnosisBadge = 'COMPENSATED METABOLIC ALKALOSIS';
    } else if (compensation.startsWith('Pure')) {
      diagnosisBadge = 'PURE METABOLIC ALKALOSIS';
    } else if (compensation.startsWith('High') || compensation.startsWith('Added')) {
      diagnosisBadge = 'MIXED ALKALOSIS';
    } else {
      diagnosisBadge = 'METABOLIC ALKALOSIS';
    }
  } else if (pathway === 'B') {
    diagnosisBadge = 'RESPIRATORY ALKALOSIS';
  } else if (pathway === 'C-mixed') {
    diagnosisBadge = 'MIXED ALKALOSIS';
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="mx-auto w-full max-w-3xl space-y-4 px-4 py-6 sm:px-6">
        <div className="break-words rounded-lg border border-red-200 border-l-4 border-l-red-600 bg-red-50 px-4 py-3 text-sm text-red-900">
          <p className="font-bold">pH &lt; 7.35 = ACIDOSIS. Do not use the Alkalosis Calculator.</p>
          <p className="mt-2">
            <Link href="/calculators/acid-base" className="font-medium text-teal-800 underline">
              Patient has acidosis (pH &lt; 7.35)? Go to Acid-Base Calculator -&gt;
            </Link>
          </p>
          <p className="mt-2">
            <Link href="/calculators/ards" className="font-medium text-teal-800 underline">
              ARDS &amp; Oxygenation Calculator
            </Link>
          </p>
        </div>

        <header>
          <h1 className="break-words text-2xl font-bold leading-tight text-slate-900 sm:text-3xl">
            ABG Calculator — Alkalosis Pathway (pH &gt; 7.45)
          </h1>
          <p className="mt-1 break-words text-sm text-slate-600">
            For doctors and medical staff. No patient data stored.
          </p>
        </header>

        <div className="rounded-lg border border-sky-400 bg-sky-50 px-4 py-3 text-sm text-sky-950">
          Check oxygenation first: confirm PaO2 is normal (80–100 mmHg on room air) before interpreting acidosis or alkalosis.{' '}
          <Link href="/calculators/ards" className="font-semibold underline">
            Open ARDS &amp; Oxygenation Calculator →
          </Link>
        </div>

        <div className="rounded-lg border border-amber-400 bg-amber-50 p-3 text-sm text-amber-950 whitespace-pre-line">
          {`Venous blood gas (VBG) sample?
• pH: add 0.03–0.04 to estimate arterial pH
• PaCO2: add 4–6 mmHg (VBG 33 ≈ arterial 37–39, normal)
• HCO3-: use as printed/calculated (unchanged)
• Anion Gap & Delta Ratio: unchanged
• NEVER use venous PaO2 for hypoxaemia or ARDS — get an ABG or SpO2`}
        </div>

        <section className={`${tileClass} bg-blue-50`}>
          <h2 className="mb-3 text-base font-bold text-slate-900">ABG Inputs</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-sm font-medium text-slate-800">
              pH (required, 6.5 to 8.0)
              <input
                className={inputClass}
                inputMode="decimal"
                value={phRaw}
                onChange={(event) => setPhRaw(event.target.value)}
              />
            </label>
            <label className="block text-sm font-medium text-slate-800">
              PaCO2 (mmHg, required)
              <input
                className={inputClass}
                inputMode="decimal"
                value={paco2Raw}
                onChange={(event) => setPaco2Raw(event.target.value)}
              />
            </label>
            <label className="block text-sm font-medium text-slate-800">
              PaO2 (mmHg, normal 80–100, optional)
              <input
                className={inputClass}
                inputMode="decimal"
                value={pao2Raw}
                onChange={(event) => setPao2Raw(event.target.value)}
              />
            </label>
            <label className="block text-sm font-medium text-slate-800">
              Potassium K (mmol/L, optional)
              <input
                className={inputClass}
                inputMode="decimal"
                value={kRaw}
                onChange={(event) => setKRaw(event.target.value)}
              />
            </label>
          </div>
        </section>

        {pao2Valid && pao2Value !== null ? (
          <section className="rounded-xl border p-4">
            {pao2Value < 60 ? (
              <div className="rounded-lg bg-red-700 p-3 font-bold" style={{ color: '#fde047' }}>
                HYPOXAEMIA: PaO2 {pao2Value} mmHg (&lt; 60 mmHg, normal 80–100). Assess oxygen and cause urgently.
              </div>
            ) : null}
            {pao2Value >= 60 && pao2Value < 80 ? (
              <div className="rounded-lg border border-amber-400 bg-amber-50 p-3 text-amber-950">
                Mild hypoxaemia: PaO2 {pao2Value} mmHg (normal 80–100 mmHg on room air). Check SpO2 and FiO2.
              </div>
            ) : null}
            {pao2Value >= 80 && pao2Value <= 100 ? (
              <div className="rounded-lg border border-emerald-400 bg-emerald-50 p-3 text-emerald-950">
                Normal oxygenation: PaO2 {pao2Value} mmHg (normal 80–100 mmHg on room air).
              </div>
            ) : null}
            {pao2Value > 100 ? (
              <div className="rounded-lg border border-sky-400 bg-sky-50 p-3 text-sky-950">
                PaO2 {pao2Value} mmHg (above room-air 80–100 mmHg — likely on supplemental oxygen).
              </div>
            ) : null}
          </section>
        ) : null}

        {result.ready ? (
          <>
          <section className={`${tileClass} space-y-3 bg-teal-50 text-sm text-slate-900`}>
            <h2 className="text-base font-bold text-slate-900">Calculated HCO3 &amp; Primary Diagnosis</h2>
            <p className="break-words font-semibold">
              Calculated HCO3: {result.hco3.toFixed(1)} mmol/L (Normal 22-26 mmol/L)
            </p>
            {diagnosisBadge ? (
              <p>
                <span
                  className="inline-block rounded bg-red-700 px-2.5 py-1 font-bold uppercase"
                  style={{ color: '#fde047' }}
                >
                  {diagnosisBadge}
                </span>
              </p>
            ) : null}

            {pathway === 'low-ph' ? (
              <div className="break-words rounded-lg border border-yellow-300 bg-yellow-50 px-3 py-3 text-yellow-950">
                <p>
                  Entered pH is 7.45 or below. This page is for alkalosis (pH &gt; 7.45). Use the
                  Acid-Base Calculator instead.
                </p>
                <p className="mt-2">
                  <Link href="/calculators/acid-base" className="font-medium text-teal-800 underline">
                    Acid-Base Calculator
                  </Link>
                </p>
              </div>
            ) : null}

            {pathway !== 'low-ph' && pathway !== 'A' && result.lowK ? (
              <div className="break-words rounded-lg border border-yellow-300 bg-yellow-50 px-3 py-3 text-yellow-950">
                Low potassium (K &lt; 3.5 mmol/L) maintains metabolic alkalosis.
              </div>
            ) : null}

            {pathway === 'B' ? (
              <div className="space-y-2 break-words">
                <p className="font-semibold">Respiratory Alkalosis (PaCO2 &lt; 35)</p>
                <p>
                  Causes: anxiety, pain, hypoxia, sepsis, PE, fever, early salicylate, high altitude.
                </p>
                {result.hco3 < 22 ? (
                  <p>
                    HCO3 is low (&lt;22) due to renal compensation for chronic respiratory alkalosis,
                    or a mixed disorder if acute.
                  </p>
                ) : null}
              </div>
            ) : null}

            {pathway === 'C-repeat' ? (
              <div className="break-words rounded-lg border border-red-300 bg-red-50 px-3 py-3 font-bold text-red-900">
                INCONSISTENT GAS — REPEAT ABG.
              </div>
            ) : null}

            {pathway === 'C-mixed' ? (
              <p className="break-words font-semibold">
                Mixed metabolic acidosis + respiratory alkalosis.
              </p>
            ) : null}

            {pathway === 'fallback' ? (
              <p className="break-words">Re-evaluate clinical picture or check for lab error.</p>
            ) : null}
          </section>

          {pathway === 'A' ? (
            <>
              <section className={`${tileClass} bg-white text-sm text-slate-900`}>
                <h2 className="text-base font-bold text-slate-900">Step 1 (Bicarbonate &amp; Causes)</h2>
                <p className="mt-2">
                  High HCO3 (&gt;26) — Metabolic Alkalosis (normal 22-26). Causes: vomiting / NG
                  suction, diuretics, Conn&apos;s syndrome, Cushing&apos;s, hypokalaemia, alkali intake.
                </p>
              </section>
              <section className={`${tileClass} bg-amber-50 text-sm text-slate-900`}>
                <h2 className="text-base font-bold text-slate-900">Step 2 (Potassium)</h2>
                {result.lowK ? (
                  <div className="mt-2 rounded-lg border border-yellow-300 bg-yellow-50 px-3 py-3 text-yellow-950">
                    Low potassium (K &lt; 3.5 mmol/L) maintains metabolic alkalosis — think diuretics,
                    vomiting, or Conn&apos;s syndrome.
                  </div>
                ) : null}
                {!result.kEntered ? (
                  <p className="mt-2 text-xs text-slate-500">
                    Enter Potassium (K) to check for hypokalaemia.
                  </p>
                ) : null}
              </section>
              <section className={`${tileClass} bg-purple-50 text-sm text-slate-900`}>
                <h2 className="text-base font-bold text-slate-900">Step 3 (PaCO2 compensation check)</h2>
                <p className="mt-2">
                  Expected PaCO2 = 0.7 × HCO3 + 21 (± 1.5 mmHg): {expectedMin.toFixed(1)}–
                  {expectedMax.toFixed(1)} mmHg. Measured PaCO2: {result.paco2} mmHg. {compensation}
                </p>
              </section>
            </>
          ) : null}
          </>
        ) : null}

        <p className="text-sm">
          <Link href="/calculators/ards" className="font-medium text-teal-800 underline">
            ARDS &amp; Oxygenation Calculator
          </Link>
        </p>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={reset}
            className="h-12 rounded-lg border border-slate-400 bg-white px-4 text-sm font-semibold text-slate-900"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="h-12 rounded-lg border border-slate-400 bg-white px-4 text-sm font-semibold text-slate-900"
          >
            Print results
          </button>
        </div>

        <CalculatorCTA />
      </div>
    </div>
  );
}
