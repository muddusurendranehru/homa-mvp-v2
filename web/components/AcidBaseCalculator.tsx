'use client';

import { useMemo, useState } from 'react';

function parseOptional(raw: string): number | null {
  const trimmed = raw.trim();
  if (trimmed === '') return null;
  const value = Number(trimmed);
  if (!Number.isFinite(value)) return Number.NaN;
  return value;
}

export default function AcidBaseCalculator() {
  const [phRaw, setPhRaw] = useState('');
  const [pao2Raw, setPao2Raw] = useState('');
  const [paco2Raw, setPaco2Raw] = useState('');
  const [naRaw, setNaRaw] = useState('');
  const [clRaw, setClRaw] = useState('');
  const [albuminRaw, setAlbuminRaw] = useState('');
  const [measuredHco3Raw, setMeasuredHco3Raw] = useState('');
  const [useMeasuredHco3, setUseMeasuredHco3] = useState(false);

  const result = useMemo(() => {
    const ph = parseOptional(phRaw);
    const paco2 = parseOptional(paco2Raw);
    const pao2 = parseOptional(pao2Raw);

    const phOk = ph !== null && !Number.isNaN(ph) && ph >= 6.5 && ph <= 8;
    const paco2Ok = paco2 !== null && !Number.isNaN(paco2) && paco2 >= 5 && paco2 <= 150;

    if (!phOk || !paco2Ok) {
      return { ready: false as const };
    }

    const hco3 = 0.03 * paco2 * 10 ** (ph - 6.1);
    const hco3Text = hco3.toFixed(1);

    let impression: string;
    if (ph < 7.35 && hco3 < 22) {
      impression = 'Metabolic acidosis pattern (low pH, low HCO3).';
    } else if (ph < 7.35 && hco3 >= 22) {
      impression = 'Respiratory acidosis or mixed pattern.';
    } else if (ph > 7.45 && hco3 > 26) {
      impression = 'Metabolic alkalosis pattern.';
    } else if (ph > 7.45 && hco3 <= 26) {
      impression = 'Respiratory alkalosis or mixed pattern.';
    } else {
      impression = 'pH in normal range — check for compensated or mixed disorder.';
    }

    const pao2Entered = pao2Raw.trim() !== '';
    const pao2Ok = pao2 !== null && !Number.isNaN(pao2) && pao2 >= 10 && pao2 <= 700;
    const hypoxaemia = pao2Entered && pao2Ok && pao2 < 60;

    return {
      ready: true as const,
      ph,
      paco2,
      hco3,
      hco3Text,
      impression,
      hypoxaemia,
    };
  }, [phRaw, pao2Raw, paco2Raw]);

  function reset() {
    setPhRaw('');
    setPao2Raw('');
    setPaco2Raw('');
    setNaRaw('');
    setClRaw('');
    setAlbuminRaw('');
    setMeasuredHco3Raw('');
    setUseMeasuredHco3(false);
  }

  const inputClass =
    'mt-1 w-full min-h-12 rounded-lg border border-slate-300 px-3 text-lg text-slate-900';

  const measuredHco3 = parseOptional(measuredHco3Raw);
  const measuredEntered = measuredHco3Raw.trim() !== '';
  const measuredOk =
    measuredHco3 !== null && !Number.isNaN(measuredHco3) && measuredHco3 >= 2 && measuredHco3 <= 60;
  const usingEntered = result.ready && measuredOk && useMeasuredHco3;
  const chosenHco3 = result.ready ? (usingEntered ? measuredHco3 : result.hco3) : null;
  const hco3Differ =
    result.ready && measuredOk && Math.abs(measuredHco3 - result.hco3) > 2;

  const winterApplies = result.ready && chosenHco3 !== null && result.ph < 7.35 && chosenHco3 < 22;
  const expectedPaco2 = winterApplies && chosenHco3 !== null ? 1.5 * chosenHco3 + 8 : null;
  let winterImpression = '';
  if (expectedPaco2 !== null && result.ready) {
    const low = expectedPaco2 - 2;
    const high = expectedPaco2 + 2;
    if (result.paco2 > high) {
      winterImpression = 'PaCO2 higher than expected: additional respiratory acidosis (inadequate compensation).';
    } else if (result.paco2 < low) {
      winterImpression = 'PaCO2 lower than expected: additional respiratory alkalosis.';
    } else {
      winterImpression = 'Appropriate respiratory compensation.';
    }
  }

  const na = parseOptional(naRaw);
  const cl = parseOptional(clRaw);
  const albumin = parseOptional(albuminRaw);
  const naOk = na !== null && !Number.isNaN(na) && na >= 100 && na <= 180;
  const clOk = cl !== null && !Number.isNaN(cl) && cl >= 60 && cl <= 140;
  const albuminEntered = albuminRaw.trim() !== '';
  const albuminOk = albumin !== null && !Number.isNaN(albumin) && albumin >= 1 && albumin <= 6;

  let anionGap: number | null = null;
  let correctedAg: number | null = null;
  let agForImpression: number | null = null;
  let agImpression = '';
  if (result.ready && chosenHco3 !== null && naOk && clOk) {
    anionGap = na - (cl + chosenHco3);
    agForImpression = anionGap;
    if (albuminEntered && albuminOk) {
      correctedAg = anionGap + 2.5 * (4 - albumin);
      agForImpression = correctedAg;
    }
    if (agForImpression > 12 && result.ph < 7.35 && chosenHco3 < 22) {
      agImpression = 'High anion gap metabolic acidosis.';
    } else if (agForImpression <= 12 && result.ph < 7.35 && chosenHco3 < 22) {
      agImpression = 'Normal anion gap (hyperchloraemic) metabolic acidosis.';
    } else if (agForImpression > 12) {
      agImpression = 'High anion gap. Check clinical context.';
    } else {
      agImpression = 'Anion gap normal.';
    }
  }
  const severe = agForImpression !== null && chosenHco3 !== null && (agForImpression > 20 || chosenHco3 < 10);

  return (
    <div className="space-y-4">
    <section className="rounded-2xl border border-slate-200 bg-white p-4">
      <h2 className="text-xl font-bold text-slate-900">Step 1: Basic ABG Analysis</h2>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium text-slate-700">
          pH
          <input
            className={inputClass}
            inputMode="decimal"
            value={phRaw}
            onChange={(e) => setPhRaw(e.target.value)}
            aria-label="pH"
          />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          PaO2 (mmHg)
          <input
            className={inputClass}
            inputMode="decimal"
            value={pao2Raw}
            onChange={(e) => setPao2Raw(e.target.value)}
            aria-label="PaO2 (mmHg)"
          />
        </label>
        <label className="block text-sm font-medium text-slate-700 sm:col-span-2">
          PaCO2 (mmHg)
          <input
            className={inputClass}
            inputMode="decimal"
            value={paco2Raw}
            onChange={(e) => setPaco2Raw(e.target.value)}
            aria-label="PaCO2 (mmHg)"
          />
        </label>
      </div>

      <div className="mt-6 space-y-2 text-sm text-slate-800">
        {result.ready ? (
          <>
            <p>
              Calculated HCO3- (mmol/L): <span className="font-semibold">{result.hco3Text}</span>
            </p>
            <p>Formula: 0.03 x PaCO2 x 10^(pH - 6.1). Normal 22–26 mmol/L.</p>
            <p>{result.impression}</p>
            {result.hypoxaemia ? <p>PaO2 &lt;60 mmHg = hypoxaemia.</p> : null}
          </>
        ) : (
          <p>Enter valid pH and PaCO2</p>
        )}
        <p className="text-xs text-slate-500">PaO2 is not used in acid-base math.</p>
        <p className="text-xs text-slate-500">
          Normal ranges: pH 7.35–7.45, PaCO2 35–45 mmHg, HCO3 22–26 mmol/L, PaO2 80–100 mmHg.
        </p>
      </div>
    </section>

    <section className="rounded-2xl border border-slate-200 bg-white p-4">
      <h2 className="text-base font-semibold text-slate-900">Step 2: Winter&apos;s Formula (expected PaCO2)</h2>
      <div className="mt-3 space-y-2 text-sm text-slate-800">
        {!result.ready ? (
          <p>Complete Step 1 first.</p>
        ) : !winterApplies ? (
          <p>Not applicable. Winter&apos;s formula is used only in metabolic acidosis (pH &lt; 7.35 and HCO3 &lt; 22).</p>
        ) : (
          <>
            <p>
              Expected PaCO2: {expectedPaco2!.toFixed(1)} mmHg (range {(expectedPaco2! - 2).toFixed(1)}–{(expectedPaco2! + 2).toFixed(1)})
            </p>
            <p>Measured PaCO2: {result.paco2.toFixed(1)} mmHg</p>
            <p>{winterImpression}</p>
            <p className="text-xs text-slate-500">Winter&apos;s formula: expected PaCO2 = 1.5 x HCO3 + 8 (±2).</p>
          </>
        )}
      </div>
    </section>

    <section className="rounded-2xl border border-slate-200 bg-white p-4">
      <h2 className="text-base font-semibold text-slate-900">Step 3: Anion Gap</h2>
      {severe ? (
        <div className="mt-3 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
          Severe: AG &gt; 20 or HCO3 &lt; 10. Urgent clinical review.
        </div>
      ) : null}

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium text-slate-700">
          Na (mmol/L)
          <input
            className={inputClass}
            inputMode="decimal"
            value={naRaw}
            onChange={(e) => setNaRaw(e.target.value)}
            aria-label="Na (mmol/L)"
          />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Cl (mmol/L)
          <input
            className={inputClass}
            inputMode="decimal"
            value={clRaw}
            onChange={(e) => setClRaw(e.target.value)}
            aria-label="Cl (mmol/L)"
          />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Albumin (g/dL)
          <input
            className={inputClass}
            inputMode="decimal"
            value={albuminRaw}
            onChange={(e) => setAlbuminRaw(e.target.value)}
            aria-label="Albumin (g/dL)"
          />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Measured HCO3 from report (optional)
          <input
            className={inputClass}
            inputMode="decimal"
            value={measuredHco3Raw}
            onChange={(e) => setMeasuredHco3Raw(e.target.value)}
            aria-label="Measured HCO3 from report (optional)"
          />
        </label>
      </div>

      {measuredEntered ? (
        <label className="mt-3 flex items-center gap-2 text-sm text-slate-800">
          <input
            type="checkbox"
            checked={useMeasuredHco3}
            onChange={(e) => setUseMeasuredHco3(e.target.checked)}
          />
          Use measured HCO3 instead
        </label>
      ) : null}

      <div className="mt-4 space-y-2 text-sm text-slate-800">
        {!result.ready ? (
          <p>Complete Step 1 first.</p>
        ) : (
          <>
            {hco3Differ ? (
              <p className="rounded-lg border border-yellow-300 bg-yellow-50 px-3 py-2 text-yellow-900">
                Entered HCO3 vs calculated HCO3 differ by &gt;2. Check pH/PaCO2/units or sample timing.
              </p>
            ) : null}
            <p>
              Using HCO3 = {chosenHco3!.toFixed(1)} mmol/L ({usingEntered ? 'entered' : 'calculated'})
            </p>
            {!naOk || !clOk ? (
              <p>Enter Na and Cl to calculate anion gap.</p>
            ) : (
              <>
                <p>AG = {anionGap!.toFixed(1)} mmol/L. Normal 8–12 mmol/L.</p>
                {correctedAg !== null ? <p>Corrected AG = {correctedAg.toFixed(1)} mmol/L.</p> : null}
                <p>{agImpression}</p>
              </>
            )}
          </>
        )}
      </div>
    </section>

    <section className="rounded-2xl border border-slate-200 bg-white p-4">
      <h2 className="text-base font-semibold text-slate-900">Step 4: Delta Ratio</h2>
      <div className="mt-3 space-y-2 text-sm text-slate-800">
        {agForImpression === null || chosenHco3 === null ? (
          <p>Complete Step 3 first.</p>
        ) : !(agForImpression > 12 && chosenHco3 < 24) ? (
          <p>Not applicable. Delta ratio is used only when AG &gt; 12 and HCO3 &lt; 24.</p>
        ) : (
          <>
            <p>Delta AG = {(agForImpression - 12).toFixed(2)}</p>
            <p>Delta HCO3 = {(24 - chosenHco3).toFixed(2)}</p>
            <p>Delta ratio = {((agForImpression - 12) / (24 - chosenHco3)).toFixed(2)}</p>
            <p>
              {(agForImpression - 12) / (24 - chosenHco3) < 0.4
                ? 'Normal anion gap (hyperchloraemic) metabolic acidosis.'
                : (agForImpression - 12) / (24 - chosenHco3) < 0.8
                  ? 'Combined high anion gap and normal anion gap metabolic acidosis.'
                  : (agForImpression - 12) / (24 - chosenHco3) <= 2
                    ? 'Pure high anion gap metabolic acidosis.'
                    : 'High anion gap metabolic acidosis with metabolic alkalosis (or pre-existing high HCO3).'}
            </p>
            <p className="text-xs text-slate-500">Delta ratio = (AG - 12) / (24 - HCO3).</p>
          </>
        )}
      </div>
    </section>

    <div className="flex flex-wrap gap-3">
      <button
        type="button"
        onClick={reset}
        className="min-h-12 rounded-lg border border-slate-300 px-4 text-sm font-semibold text-slate-800"
      >
        Reset
      </button>
      {result.ready ? (
        <button
          type="button"
          onClick={() => window.print()}
          className="min-h-12 rounded-lg bg-slate-800 px-4 text-sm font-semibold text-white"
        >
          Print results
        </button>
      ) : null}
    </div>
    </div>
  );
}
