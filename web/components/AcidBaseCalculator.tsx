'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';

function ImpressionLine({ text }: { text: string }) {
  const keys: string[] = [];
  if (/\bMIXED\b/.test(text)) keys.push('MIXED');
  if (/\bHAGMA\b/.test(text)) keys.push('HAGMA');
  if (/\bNAGMA\b/.test(text)) keys.push('NAGMA');
  if (/with metabolic alkalosis/i.test(text)) keys.push('WITH METABOLIC ALKALOSIS');
  if (keys.length === 0) {
    return <p className="break-words">{text}</p>;
  }
  const rest = text
    .replace(/\bMIXED\b:?/g, '')
    .replace(/\bHAGMA\b:?/g, '')
    .replace(/\bNAGMA\b/g, '')
    .replace(/with metabolic alkalosis/gi, '')
    .replace(/\s*\+\s*/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .replace(/\(\s+/g, '(')
    .trim();
  return (
    <p className="break-words">
      <span className="mr-2 inline-block rounded bg-green-800 px-2 py-1 font-bold uppercase text-yellow-300">
        {keys.join(' ')}
      </span>
      {rest}
    </p>
  );
}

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
    const acidosisPresent = result.ph < 7.35 && chosenHco3 < 22;
    if (agForImpression > 20) {
      agImpression = acidosisPresent
        ? 'HAGMA: high anion gap metabolic acidosis (AG > 20). Double-check inputs and units. Consider ketones, lactate, creatinine/uraemia, toxins.'
        : 'High anion gap (AG > 20). Double-check inputs and units. Check clinical context.';
    } else if (agForImpression > 16) {
      agImpression = acidosisPresent
        ? 'HAGMA: high anion gap metabolic acidosis. Consider ketones, lactate, creatinine, toxins.'
        : 'High anion gap. Check clinical context.';
    } else if (agForImpression > 12) {
      agImpression = 'Mildly raised anion gap (12-16). Interpret with clinical context; check albumin. Repeat if borderline.';
    } else if (agForImpression >= 8) {
      agImpression = acidosisPresent
        ? 'Normal anion gap (NAGMA pattern). Think bicarbonate loss (diarrhoea, saline, RTA); check potassium.'
        : 'Anion gap normal (8-12).';
    } else {
      agImpression = 'Low anion gap. Consider hypoalbuminaemia, lab error, paraproteinaemia.';
    }
  }
  const severe = agForImpression !== null && chosenHco3 !== null && (agForImpression > 20 || chosenHco3 < 10);

  return (
    <div className="space-y-4 rounded-xl bg-slate-100 p-3 sm:p-4">
    <div className="rounded-lg bg-red-700 p-4">
      <p className="font-bold uppercase" style={{ color: '#fde047' }}>
        PH &gt; 7.45 = ALKALOSIS. DO NOT USE THE 4-STEP METABOLIC ACIDOSIS CALCULATOR.
      </p>
      <p className="mt-2">
        <Link href="/calculators/alkalosis" className="underline" style={{ color: '#ffffff' }}>
          Patient has alkalosis (pH &gt; 7.45)? Go to Alkalosis Calculator -&gt;
        </Link>
      </p>
      <p className="mt-2 text-sm">
        <Link href="/calculators/ards" className="underline" style={{ color: '#ffffff' }}>
          ARDS &amp; Oxygenation Calculator
        </Link>
      </p>
    </div>
    <div className="rounded-lg border border-sky-400 bg-sky-50 px-4 py-3 text-sm text-sky-950">
      Check oxygenation first: confirm PaO2 is normal (80–100 mmHg on room air) before interpreting acidosis or alkalosis.{' '}
      <Link href="/calculators/ards" className="font-semibold underline">
        Open ARDS &amp; Oxygenation Calculator →
      </Link>
    </div>
    <section className="rounded-2xl border border-slate-300 bg-blue-50 p-4">
      <h2 className="!mt-0 !mb-0 text-xl font-bold text-slate-900">Step 1: Basic ABG Analysis</h2>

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

      <div className="mt-4 space-y-2 break-words text-sm text-slate-800">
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

    <section className="rounded-2xl border border-slate-300 bg-teal-50 p-4">
      <h2 className="!mt-0 !mb-0 text-base font-semibold text-slate-900">Step 2: Winter&apos;s Formula (expected PaCO2)</h2>
      <div className="mt-3 space-y-2 break-words text-sm text-slate-800">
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

    <section className="rounded-2xl border border-slate-300 bg-amber-50 p-4">
      <h2 className="!mt-0 !mb-0 text-base font-semibold text-slate-900">Step 3: Anion Gap</h2>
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
        <div>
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
          <label className="mt-2 flex items-start gap-2 text-sm text-slate-800">
            <input
              type="checkbox"
              checked={useMeasuredHco3}
              onChange={(e) => setUseMeasuredHco3(e.target.checked)}
              className="mt-0.5 h-5 w-5 shrink-0 rounded border-slate-300"
            />
            <span>Use HCO3 from my ABG report (instead of calculated)</span>
          </label>
          <p className="mt-1 text-xs text-slate-500">
            Leave unchecked to use HCO3 calculated from pH and PaCO2. Tick only if your lab report shows HCO3.
          </p>
        </div>
      </div>

      <div className="mt-4 space-y-2 break-words text-sm text-slate-800">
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
              <p>Enter Na and Cl to calculate.</p>
            ) : (
              <>
                <p>AG = {anionGap!.toFixed(1)} mmol/L. Normal 8–12 mmol/L.</p>
                {correctedAg !== null && albuminOk && albumin !== null && albumin < 4 ? (
                  <p>Albumin-corrected AG = {correctedAg.toFixed(1)} mmol/L.</p>
                ) : null}
                <ImpressionLine text={agImpression} />
              </>
            )}
          </>
        )}
      </div>
    </section>

    <section className="rounded-2xl border border-slate-300 bg-purple-50 p-4">
      <h2 className="!mt-0 !mb-0 text-base font-semibold text-slate-900">Step 4: Delta Ratio</h2>
      <div className="mt-3 space-y-2 break-words text-sm text-slate-800">
        {agForImpression === null || chosenHco3 === null ? (
          <p>Complete Step 3 first.</p>
        ) : !(agForImpression > 12 && chosenHco3 < 24) ? (
          <p>Delta ratio not applicable.</p>
        ) : (
          <>
            <p>Delta AG = {(agForImpression - 12).toFixed(2)}</p>
            <p>Delta HCO3 = {(24 - chosenHco3).toFixed(2)}</p>
            <p>Delta ratio = {((agForImpression - 12) / (24 - chosenHco3)).toFixed(2)}</p>
            <ImpressionLine
              text={
                (agForImpression - 12) / (24 - chosenHco3) < 0.4
                  ? 'Pure NAGMA (normal anion gap metabolic acidosis). No significant high-gap component.'
                  : (agForImpression - 12) / (24 - chosenHco3) < 0.8
                    ? 'MIXED: HAGMA + NAGMA (combined high-gap and normal-gap acidosis).'
                    : (agForImpression - 12) / (24 - chosenHco3) <= 2
                      ? 'Pure HAGMA (high anion gap metabolic acidosis).'
                      : 'HAGMA with metabolic alkalosis.'
              }
            />
            <p className="text-xs text-slate-500">Delta ratio = (AG - 12) / (24 - HCO3).</p>
          </>
        )}
      </div>
    </section>

    <p className="text-sm">
      <Link href="/calculators/ards" className="font-medium text-teal-800 underline">
        ARDS &amp; Oxygenation Calculator
      </Link>
    </p>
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
