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
  const [bhbRaw, setBhbRaw] = useState('');
  const [glucoseRaw, setGlucoseRaw] = useState('');
  const [lactateRaw, setLactateRaw] = useState('');
  const [lactateType, setLactateType] = useState('');
  const [b2Drugs, setB2Drugs] = useState<string[]>([]);
  const [creatinineRaw, setCreatinineRaw] = useState('');
  const [ureaRaw, setUreaRaw] = useState('');
  const [bunRaw, setBunRaw] = useState('');
  const [urineOutputRaw, setUrineOutputRaw] = useState('');
  const [creatinineRaised, setCreatinineRaised] = useState(false);
  const [sofa, setSofa] = useState(['', '', '', '', '', '']);
  const [suspectedInfection, setSuspectedInfection] = useState(false);
  const [qsofa, setQsofa] = useState([false, false, false]);
  const [toxins, setToxins] = useState<string[]>([]);
  const [osmolarGapRaw, setOsmolarGapRaw] = useState('');
  const [uNaRaw, setUNaRaw] = useState('');
  const [uKRaw, setUKRaw] = useState('');
  const [uClRaw, setUClRaw] = useState('');
  const [kRaw, setKRaw] = useState('');
  const [urinePhRaw, setUrinePhRaw] = useState('');
  const [fanconiFeatures, setFanconiFeatures] = useState(false);
  const [diabeticNephropathyArb, setDiabeticNephropathyArb] = useState(false);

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
    setBhbRaw('');
    setGlucoseRaw('');
    setLactateRaw('');
    setLactateType('');
    setB2Drugs([]);
    setCreatinineRaw('');
    setUreaRaw('');
    setBunRaw('');
    setUrineOutputRaw('');
    setCreatinineRaised(false);
    setSofa(['', '', '', '', '', '']);
    setSuspectedInfection(false);
    setQsofa([false, false, false]);
    setToxins([]);
    setOsmolarGapRaw('');
    setUNaRaw('');
    setUKRaw('');
    setUClRaw('');
    setKRaw('');
    setUrinePhRaw('');
    setFanconiFeatures(false);
    setDiabeticNephropathyArb(false);
  }

  function toggleItem(list: string[], item: string, setList: (next: string[]) => void) {
    setList(list.includes(item) ? list.filter((value) => value !== item) : [...list, item]);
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
  const showStep5 = anionGap !== null && anionGap > 12;
  const showStep6 =
    result.ready &&
    result.ph < 7.35 &&
    chosenHco3 !== null &&
    chosenHco3 < 22 &&
    agForImpression !== null &&
    agForImpression >= 8 &&
    agForImpression <= 12 &&
    (anionGap === null || anionGap <= 12);

  const uNa = parseOptional(uNaRaw);
  const uK = parseOptional(uKRaw);
  const uCl = parseOptional(uClRaw);
  const uNaOk = uNa !== null && !Number.isNaN(uNa);
  const uKOk = uK !== null && !Number.isNaN(uK);
  const uClOk = uCl !== null && !Number.isNaN(uCl);
  const uagReady = uNaOk && uKOk && uClOk;
  const uag = uagReady && uNa !== null && uK !== null && uCl !== null ? uNa + uK - uCl : null;
  let uagText = '';
  if (uag !== null) {
    if (uag < 0) uagText = 'Negative UAG — gut bicarbonate loss (diarrhoea).';
    else if (uag > 0) uagText = 'Positive UAG — RTA pattern.';
    else uagText = 'UAG = 0: borderline, interpret with context.';
  }

  const serumK = parseOptional(kRaw);
  const serumKOk = serumK !== null && !Number.isNaN(serumK);
  const urinePh = parseOptional(urinePhRaw);
  const urinePhOk = urinePh !== null && !Number.isNaN(urinePh);
  const type1Pattern = serumKOk && urinePhOk && serumK !== null && urinePh !== null && serumK < 3.5 && urinePh > 5.5;
  const type2Pattern = serumKOk && serumK !== null && serumK < 3.5 && fanconiFeatures;
  const type4Pattern = serumKOk && serumK !== null && serumK > 5.0 && diabeticNephropathyArb;
  const highKCaution = serumKOk && serumK !== null && serumK > 5.0;

  const bhb = parseOptional(bhbRaw);
  const bhbOk = bhb !== null && !Number.isNaN(bhb) && bhb >= 0;
  const glucose = parseOptional(glucoseRaw);
  const glucoseOk = glucose !== null && !Number.isNaN(glucose) && glucose > 0;
  let bhbText = '';
  if (bhbOk) {
    if (bhb < 0.6) bhbText = 'Normal BHB (<0.6) — ketoacidosis unlikely.';
    else if (bhb < 3) bhbText = 'Mild ketosis (0.6–3.0) — interpret with context.';
    else bhbText = 'Ketoacidosis pattern (BHB >=3.0 with acidosis).';
  }
  const ketoBadge =
    bhbOk && bhb >= 3 && glucoseOk ? (glucose > 250 ? 'DKA (Diabetic Ketoacidosis)' : 'EKA (Euglycaemic Ketoacidosis — SGLT2 inhibitor, fasting, pregnancy)') : '';

  const lactate = parseOptional(lactateRaw);
  const lactateOk = lactate !== null && !Number.isNaN(lactate) && lactate >= 0;
  let lactateText = '';
  if (lactateOk) {
    if (lactate < 2) lactateText = 'Normal lactate (<2 mmol/L).';
    else if (lactate < 4) lactateText = 'Mild/moderate lactic acidosis (2–4 mmol/L).';
    else lactateText = 'Severe lactic acidosis (>=4 mmol/L).';
  }
  const lactateBadge =
    lactateOk && lactate >= 2 && lactateType
      ? `Lactic Acidosis (Type ${lactateType})${lactateType === 'B2' && b2Drugs.length > 0 ? ` (${b2Drugs.join(', ')})` : ''}`
      : '';

  const creatinine = parseOptional(creatinineRaw);
  const creatinineOk = creatinine !== null && !Number.isNaN(creatinine) && creatinine >= 0;
  const urineOutput = parseOptional(urineOutputRaw);
  const urineOk = urineOutput !== null && !Number.isNaN(urineOutput) && urineOutput >= 0;
  const uraemiaFlag = (creatinineOk && creatinine > 1.5) || creatinineRaised;
  const oliguriaFlag = urineOk && urineOutput < 0.5;
  const uraemiaBadge = uraemiaFlag || oliguriaFlag ? 'Uraemic HAGMA (CKD/AKI).' : '';

  const sofaReady = sofa.every((item) => item !== '');
  const sofaTotal = sofaReady ? sofa.reduce((sum, item) => sum + Number(item), 0) : null;
  const qsofaScore = qsofa.filter(Boolean).length;
  const sepsisFlag = sofaTotal !== null && sofaTotal >= 2 && suspectedInfection;
  const qsofaFlag = qsofaScore >= 2;

  const osmolarGap = parseOptional(osmolarGapRaw);
  const osmolarOk = osmolarGap !== null && !Number.isNaN(osmolarGap);
  const toxinBadge = toxins.length > 0 ? 'Exogenous toxin HAGMA — check specific level/osmolar gap.' : '';
  const toxicAlcohol = toxins.includes('Methanol') || toxins.includes('Ethylene glycol');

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
    <div className="rounded-lg border border-amber-400 bg-amber-50 p-3 text-sm text-amber-950 whitespace-pre-line">
      {`Venous blood gas (VBG) sample?
• pH: add 0.03–0.04 to estimate arterial pH
• PaCO2: add 4–6 mmHg (VBG 33 ≈ arterial 37–39, normal)
• HCO3-: use as printed/calculated (unchanged)
• Anion Gap & Delta Ratio: unchanged
• NEVER use venous PaO2 for hypoxaemia or ARDS — get an ABG or SpO2`}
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

    {showStep5 ? (
      <section className="rounded-2xl border border-slate-300 bg-white p-4">
        <h2 className="!mt-0 !mb-0 text-base font-semibold text-slate-900">Step 5 — HAGMA Cause Work-Up (AG &gt; 12)</h2>
        <div className="mt-3 space-y-3">
          <div className="rounded-xl border border-slate-300 bg-blue-50 p-3">
            <h3 className="!mt-0 !mb-0 text-sm font-semibold text-slate-900">A — Ketones &amp; glucose (DKA vs EKA)</h3>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block text-sm font-medium text-slate-700">
                Blood BHB (mmol/L)
                <input className={inputClass} inputMode="decimal" value={bhbRaw} onChange={(e) => setBhbRaw(e.target.value)} aria-label="Blood BHB (mmol/L)" />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Blood glucose (mg/dL)
                <input className={inputClass} inputMode="decimal" value={glucoseRaw} onChange={(e) => setGlucoseRaw(e.target.value)} aria-label="Blood glucose (mg/dL)" />
              </label>
            </div>
            <div className="mt-3 space-y-2 break-words text-sm text-slate-800">
              {bhbText ? <p>{bhbText}</p> : null}
              {ketoBadge ? (
                <p>
                  <span className="inline-block rounded bg-green-800 px-2 py-1 font-bold text-yellow-300">{ketoBadge}</span>
                </p>
              ) : null}
              <p className="text-xs text-slate-500">Blood BHB preferred; urine ketone strips can miss EKA. Do not diagnose DKA/EKA from glucose alone.</p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-300 bg-teal-50 p-3">
            <h3 className="!mt-0 !mb-0 text-sm font-semibold text-slate-900">B — Lactate</h3>
            <label className="mt-3 block text-sm font-medium text-slate-700">
              Blood lactate (mmol/L)
              <input className={inputClass} inputMode="decimal" value={lactateRaw} onChange={(e) => setLactateRaw(e.target.value)} aria-label="Blood lactate (mmol/L)" />
            </label>
            {lactateOk && lactate >= 2 ? (
              <label className="mt-3 block text-sm font-medium text-slate-700">
                Type
                <select className={inputClass} value={lactateType} onChange={(e) => { setLactateType(e.target.value); if (e.target.value !== 'B2') setB2Drugs([]); }} aria-label="Lactate type">
                  <option value="">Select type</option>
                  <option value="A">Type A — hypoxia/shock/sepsis/cardiac arrest/severe anaemia</option>
                  <option value="B1">Type B1 — liver/renal failure, malignancy, thiamine deficiency, seizures</option>
                  <option value="B2">Type B2 — drugs/toxins: metformin, alcohol, propofol, linezolid, isoniazid, salicylate</option>
                  <option value="B3">Type B3 — genetic/mitochondrial (not typical in diabetes)</option>
                </select>
              </label>
            ) : null}
            {lactateType === 'B2' && lactateOk && lactate >= 2 ? (
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {['Metformin', 'Alcohol', 'Propofol', 'Linezolid', 'Isoniazid', 'Salicylate'].map((drug) => (
                  <label key={drug} className="flex items-center gap-2 text-sm text-slate-800">
                    <input type="checkbox" className="h-5 w-5 shrink-0 rounded border-slate-300" checked={b2Drugs.includes(drug)} onChange={() => toggleItem(b2Drugs, drug, setB2Drugs)} />
                    {drug}
                  </label>
                ))}
              </div>
            ) : null}
            <div className="mt-3 space-y-2 break-words text-sm text-slate-800">
              {lactateText ? <p>{lactateText}</p> : null}
              {lactateBadge ? (
                <p>
                  <span className="inline-block rounded bg-green-800 px-2 py-1 font-bold text-yellow-300">{lactateBadge}</span>
                </p>
              ) : null}
            </div>
          </div>

          <div className="rounded-xl border border-slate-300 bg-amber-50 p-3">
            <h3 className="!mt-0 !mb-0 text-sm font-semibold text-slate-900">C — CKD / AKI (uraemia)</h3>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block text-sm font-medium text-slate-700">
                Creatinine (mg/dL)
                <input className={inputClass} inputMode="decimal" value={creatinineRaw} onChange={(e) => setCreatinineRaw(e.target.value)} aria-label="Creatinine (mg/dL)" />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Blood urea (mg/dL)
                <input className={inputClass} inputMode="decimal" value={ureaRaw} onChange={(e) => setUreaRaw(e.target.value)} aria-label="Blood urea (mg/dL)" />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                BUN (mg/dL)
                <input className={inputClass} inputMode="decimal" value={bunRaw} onChange={(e) => setBunRaw(e.target.value)} aria-label="BUN (mg/dL)" />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Urine output (mL/kg/h)
                <input className={inputClass} inputMode="decimal" value={urineOutputRaw} onChange={(e) => setUrineOutputRaw(e.target.value)} aria-label="Urine output (mL/kg/h)" />
              </label>
            </div>
            <label className="mt-3 flex items-center gap-2 text-sm text-slate-800">
              <input type="checkbox" className="h-5 w-5 shrink-0 rounded border-slate-300" checked={creatinineRaised} onChange={(e) => setCreatinineRaised(e.target.checked)} />
              Creatinine raised
            </label>
            <div className="mt-3 space-y-2 break-words text-sm text-slate-800">
              {uraemiaFlag ? <p>Uraemia/CKD-AKI may contribute to HAGMA.</p> : null}
              {oliguriaFlag ? <p>Oliguria — AKI criterion.</p> : null}
              {uraemiaBadge ? (
                <p>
                  <span className="inline-block rounded bg-green-800 px-2 py-1 font-bold text-yellow-300">{uraemiaBadge}</span>
                </p>
              ) : null}
            </div>
          </div>

          <div className="rounded-xl border border-slate-300 bg-purple-50 p-3">
            <h3 className="!mt-0 !mb-0 text-sm font-semibold text-slate-900">D — SOFA &amp; sepsis check</h3>
            <p className="mt-2 text-xs text-slate-500">Simplified educational SOFA estimate — use full clinical score in ICU.</p>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {['Respiration', 'Platelets', 'Bilirubin', 'MAP/vasopressors', 'GCS', 'Creatinine/urine output'].map((label, index) => (
                <label key={label} className="block text-sm font-medium text-slate-700">
                  {label} (0–4)
                  <select
                    className={inputClass}
                    value={sofa[index]}
                    onChange={(e) => setSofa(sofa.map((item, itemIndex) => (itemIndex === index ? e.target.value : item)))}
                    aria-label={`${label} SOFA`}
                  >
                    <option value="">Select</option>
                    <option value="0">0</option>
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3</option>
                    <option value="4">4</option>
                  </select>
                </label>
              ))}
            </div>
            <p className="mt-2 text-sm text-slate-800">SOFA total: {sofaTotal === null ? '—' : `${sofaTotal} / 24`}</p>
            <label className="mt-2 flex items-center gap-2 text-sm text-slate-800">
              <input type="checkbox" className="h-5 w-5 shrink-0 rounded border-slate-300" checked={suspectedInfection} onChange={(e) => setSuspectedInfection(e.target.checked)} />
              Suspected infection
            </label>
            <div className="mt-3 space-y-2">
              {['RR >=22', 'Altered mentation', 'SBP <=100'].map((label, index) => (
                <label key={label} className="flex items-center gap-2 text-sm text-slate-800">
                  <input
                    type="checkbox"
                    className="h-5 w-5 shrink-0 rounded border-slate-300"
                    checked={qsofa[index]}
                    onChange={(e) => setQsofa(qsofa.map((item, itemIndex) => (itemIndex === index ? e.target.checked : item)))}
                  />
                  {label}
                </label>
              ))}
            </div>
            <div className="mt-3 space-y-2 break-words text-sm text-slate-800">
              {sepsisFlag ? <p>Sepsis/organ dysfunction (Sepsis-3) — high risk of Type A lactic acidosis.</p> : null}
              {qsofaFlag ? <p>Screen positive — assess for sepsis/ICU.</p> : null}
            </div>
          </div>

          <div className="rounded-xl border border-slate-300 bg-white p-3">
            <h3 className="!mt-0 !mb-0 text-sm font-semibold text-slate-900">E — External toxins</h3>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {['Methanol', 'Ethylene glycol', 'Salicylate', 'Paraldehyde', 'Propylene glycol', 'Snake bite/envenomation', 'Other drugs/poisons'].map((toxin) => (
                <label key={toxin} className="flex items-center gap-2 text-sm text-slate-800">
                  <input type="checkbox" className="h-5 w-5 shrink-0 rounded border-slate-300" checked={toxins.includes(toxin)} onChange={() => toggleItem(toxins, toxin, setToxins)} />
                  {toxin}
                </label>
              ))}
            </div>
            <label className="mt-3 block text-sm font-medium text-slate-700">
              Osmolar gap (mOsm/kg)
              <input className={inputClass} inputMode="decimal" value={osmolarGapRaw} onChange={(e) => setOsmolarGapRaw(e.target.value)} aria-label="Osmolar gap (mOsm/kg)" />
            </label>
            <div className="mt-3 space-y-2 break-words text-sm text-slate-800">
              {osmolarOk && osmolarGap > 10 ? <p>Raised osmolar gap — suspect toxic alcohol.</p> : null}
              {toxicAlcohol && osmolarOk && osmolarGap > 10 ? <p>Toxic alcohol HAGMA.</p> : null}
              {toxinBadge ? (
                <p>
                  <span className="inline-block rounded bg-green-800 px-2 py-1 font-bold text-yellow-300">{toxinBadge}</span>
                </p>
              ) : null}
            </div>
          </div>
        </div>
        <p className="mt-3 break-words text-xs text-slate-500">
          HAGMA is a gap pattern, not a final cause. Confirm with blood BHB, lactate, creatinine/eGFR, urine output, SOFA/sepsis screen, and toxin history. Do not diagnose DKA/EKA from glucose alone.
        </p>
      </section>
    ) : null}

    {showStep6 ? (
      <section className="rounded-2xl border border-slate-300 bg-white p-4">
        <h2 className="!mt-0 !mb-0 text-base font-semibold text-slate-900">Step 6 — NAGMA Cause Work-Up (Normal Anion Gap 8–12)</h2>
        <div className="mt-3 space-y-3">
          <div className="rounded-xl border border-slate-300 bg-blue-50 p-3">
            <h3 className="!mt-0 !mb-0 text-sm font-semibold text-slate-900">A — GI bicarbonate loss</h3>
            <div className="mt-2 space-y-1 break-words text-sm text-slate-800">
              <p>Causes: diarrhoea, gut fistula, laxative abuse.</p>
              <p>Expected: UAG negative, urine pH &lt; 5.5.</p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-300 bg-teal-50 p-3">
            <h3 className="!mt-0 !mb-0 text-sm font-semibold text-slate-900">B — RTA</h3>
            <div className="mt-2 space-y-1 break-words text-sm text-slate-800">
              <p>Type 1 distal: low K, urine pH &gt; 5.5 during acidosis, stones/nephrocalcinosis.</p>
              <p>Type 2 proximal: low K, Fanconi features (glycosuria with normal blood glucose, phosphaturia, aminoaciduria), variable urine pH.</p>
              <p>Type 4: high K, diabetic nephropathy, ARBs (for example telmisartan), ACEi, NSAIDs, spironolactone, adrenal insufficiency, obstruction.</p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-300 bg-amber-50 p-3">
            <h3 className="!mt-0 !mb-0 text-sm font-semibold text-slate-900">C — Saline / chloride-rich fluids</h3>
            <p className="mt-2 break-words text-sm text-slate-800">High Cl, recent 0.9% saline.</p>
          </div>

          <div className="rounded-xl border border-slate-300 bg-purple-50 p-3">
            <h3 className="!mt-0 !mb-0 text-sm font-semibold text-slate-900">D — Urine Anion Gap (UAG) calculator</h3>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <label className="block text-sm font-medium text-slate-700">
                UNa (mmol/L)
                <input className={inputClass} inputMode="decimal" value={uNaRaw} onChange={(e) => setUNaRaw(e.target.value)} aria-label="UNa (mmol/L)" />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                UK (mmol/L)
                <input className={inputClass} inputMode="decimal" value={uKRaw} onChange={(e) => setUKRaw(e.target.value)} aria-label="UK (mmol/L)" />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                UCl (mmol/L)
                <input className={inputClass} inputMode="decimal" value={uClRaw} onChange={(e) => setUClRaw(e.target.value)} aria-label="UCl (mmol/L)" />
              </label>
            </div>
            <div className="mt-3 space-y-2 break-words text-sm text-slate-800">
              {uag !== null ? <p>UAG = {uag.toFixed(1)} mmol/L</p> : <p>Enter UNa, UK, and UCl to calculate UAG.</p>}
              {uagText ? <p>{uagText}</p> : null}
              <p className="text-xs text-slate-500">UAG = (UNa + UK) − UCl. Unreliable with ketonuria, diuretics, or recent saline.</p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-300 bg-white p-3">
            <h3 className="!mt-0 !mb-0 text-sm font-semibold text-slate-900">E — Potassium &amp; Urine pH quick pattern</h3>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block text-sm font-medium text-slate-700">
                K (mmol/L)
                <input className={inputClass} inputMode="decimal" value={kRaw} onChange={(e) => setKRaw(e.target.value)} aria-label="K (mmol/L)" />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Urine pH
                <input className={inputClass} inputMode="decimal" value={urinePhRaw} onChange={(e) => setUrinePhRaw(e.target.value)} aria-label="Urine pH" />
              </label>
            </div>
            <label className="mt-3 flex items-center gap-2 text-sm text-slate-800">
              <input type="checkbox" className="h-5 w-5 shrink-0 rounded border-slate-300" checked={fanconiFeatures} onChange={(e) => setFanconiFeatures(e.target.checked)} />
              Fanconi features
            </label>
            <label className="mt-2 flex items-center gap-2 text-sm text-slate-800">
              <input type="checkbox" className="h-5 w-5 shrink-0 rounded border-slate-300" checked={diabeticNephropathyArb} onChange={(e) => setDiabeticNephropathyArb(e.target.checked)} />
              Diabetic nephropathy / ARB
            </label>
            <div className="mt-3 space-y-2 break-words text-sm text-slate-800">
              {type1Pattern ? <p>Type 1 distal RTA pattern.</p> : null}
              {type2Pattern ? <p>Type 2 proximal RTA pattern.</p> : null}
              {type4Pattern ? <p>Type 4 RTA pattern.</p> : null}
              {highKCaution ? <p>High K with acidosis is not automatically Type 4 RTA.</p> : null}
            </div>
          </div>
        </div>
        <p className="mt-3 break-words text-xs text-slate-500">
          RTA gives a normal anion gap, not a low gap. High K in a diabetic with acidosis is not automatically Type 4 RTA — recheck after insulin and fluids. UAG is unreliable with ketonuria or diuretics.
        </p>
      </section>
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
