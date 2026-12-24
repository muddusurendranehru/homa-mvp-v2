'use client';

import { useState } from 'react';
import Link from 'next/link';
import CalculatorCTA from '@/components/CalculatorCTA';

type Device =
  | 'room'
  | 'nasal'
  | 'venturi'
  | 'simple'
  | 'nrbm'
  | 'hfnc'
  | 'cpap'
  | 'bipap'
  | 'vent';

const VENTURI = ['24', '28', '31', '35', '40', '50', '60'] as const;

const inputClass =
  'mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900';

function parseNum(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const n = Number(trimmed);
  if (!Number.isFinite(n)) return null;
  return n;
}

function fio2For(
  device: Device,
  flow: number | null,
  venturi: string,
  direct: number | null,
): { value: number; kind: 'precise' | 'estimated' } | null {
  if (device === 'room') return { value: 0.21, kind: 'precise' };
  if (device === 'nasal') {
    if (flow === null) return null;
    return { value: 0.2 + flow * 0.04, kind: 'estimated' };
  }
  if (device === 'venturi') {
    return { value: Number(venturi) / 100, kind: 'precise' };
  }
  if (device === 'simple') {
    if (flow === null) return null;
    return { value: 0.4 + (flow - 5) * 0.04, kind: 'estimated' };
  }
  if (device === 'nrbm') {
    if (flow === null) return null;
    return { value: 0.6 + (flow - 10) * 0.06, kind: 'estimated' };
  }
  if (direct === null) return null;
  return { value: direct, kind: 'precise' };
}

function directFio2Decimal(raw: string): number | null | 'invalid' {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const n = Number(trimmed);
  if (!Number.isFinite(n)) return 'invalid';
  if (n >= 21 && n <= 100) return n / 100;
  if (n >= 0.21 && n <= 1) return n;
  return 'invalid';
}

const initial = {
  pao2Raw: '',
  paco2Raw: '',
  phRaw: '',
  device: 'room' as Device,
  flowRaw: '',
  venturi: '24',
  fio2Raw: '',
  peepRaw: '',
  bilateral: false,
  notCardiac: false,
  acute: false,
};

export default function ArdsOxygenationCalculator() {
  const [pao2Raw, setPao2Raw] = useState(initial.pao2Raw);
  const [paco2Raw, setPaco2Raw] = useState(initial.paco2Raw);
  const [phRaw, setPhRaw] = useState(initial.phRaw);
  const [device, setDevice] = useState<Device>(initial.device);
  const [flowRaw, setFlowRaw] = useState(initial.flowRaw);
  const [venturi, setVenturi] = useState(initial.venturi);
  const [fio2Raw, setFio2Raw] = useState(initial.fio2Raw);
  const [peepRaw, setPeepRaw] = useState(initial.peepRaw);
  const [bilateral, setBilateral] = useState(initial.bilateral);
  const [notCardiac, setNotCardiac] = useState(initial.notCardiac);
  const [acute, setAcute] = useState(initial.acute);

  const pao2 = parseNum(pao2Raw);
  const paco2 = parseNum(paco2Raw);
  const ph = parseNum(phRaw);
  const flow = parseNum(flowRaw);
  const directParsed = directFio2Decimal(fio2Raw);
  const directFio2 = typeof directParsed === 'number' ? directParsed : null;
  const directInvalid = directParsed === 'invalid';
  const peep = parseNum(peepRaw);

  const pao2Ok = pao2 !== null && pao2 > 0;
  const fio2 = fio2For(device, flow, venturi, directFio2);
  const pf = pao2Ok && fio2 && fio2.value > 0 ? Math.round(pao2 / fio2.value) : null;

  const peepDevice = device === 'cpap' || device === 'bipap' || device === 'vent';
  const peepYes = peepDevice && peep !== null && peep >= 5;
  const allBerlin = bilateral && notCardiac && acute;

  const hco3 =
    ph !== null && paco2 !== null ? 0.03 * paco2 * 10 ** (ph - 6.1) : null;

  const urgent =
    (pao2Ok && pao2 < 60) ||
    (pf !== null && pf <= 100) ||
    (ph !== null && ph < 7.25) ||
    (ph !== null && paco2 !== null && ph < 7.35 && paco2 > 45) ||
    (paco2 !== null && paco2 > 50);

  function reset() {
    setPao2Raw(initial.pao2Raw);
    setPaco2Raw(initial.paco2Raw);
    setPhRaw(initial.phRaw);
    setDevice(initial.device);
    setFlowRaw(initial.flowRaw);
    setVenturi(initial.venturi);
    setFio2Raw(initial.fio2Raw);
    setPeepRaw(initial.peepRaw);
    setBilateral(initial.bilateral);
    setNotCardiac(initial.notCardiac);
    setAcute(initial.acute);
  }

  const needsFlow = device === 'nasal' || device === 'simple' || device === 'nrbm';
  const needsDirect = device === 'hfnc' || device === 'cpap' || device === 'bipap' || device === 'vent';

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="mx-auto w-full max-w-3xl space-y-4 px-4 py-6 sm:px-6">
        <p className="text-sm">
          <Link href="/" className="font-medium text-teal-800 underline">
            Home
          </Link>
        </p>
        <p className="break-words text-sm text-slate-700">
          Other ABG Calculators:{' '}
          <Link href="/calculators/acid-base" className="font-medium text-teal-800 underline">
            Acid-Base
          </Link>
          {' · '}
          <Link href="/calculators/alkalosis" className="font-medium text-teal-800 underline">
            Alkalosis
          </Link>
        </p>

        <header>
          <h1 className="break-words text-2xl font-bold leading-tight text-slate-900 sm:text-3xl">
            ARDS &amp; Oxygenation Calculator (5 Steps)
          </h1>
          <p className="mt-1 break-words text-sm text-slate-600">
            For doctors and medical staff. No patient data stored.
          </p>
        </header>

        <div className="rounded-lg border border-amber-400 bg-amber-50 p-3 text-sm text-amber-950 whitespace-pre-line">
          {`Venous blood gas (VBG) sample?
• pH: add 0.03–0.04 to estimate arterial pH
• PaCO2: add 4–6 mmHg (VBG 33 ≈ arterial 37–39, normal)
• HCO3-: use as printed/calculated (unchanged)
• Anion Gap & Delta Ratio: unchanged
• NEVER use venous PaO2 for hypoxaemia or ARDS — get an ABG or SpO2
ARDS P/F and PaO2 <60 hypoxaemia rules require an ARTERIAL sample. Do not apply ARDS grading to a venous sample.`}
        </div>

        <section className="break-words rounded-xl border border-slate-300 bg-blue-50 p-4">
          <h2 className="text-base font-bold leading-tight text-slate-900">
            Basic ABG &amp; Oxygenation Status
          </h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <label className="block text-sm font-medium text-slate-800">
              PaO2 (mmHg, required)
              <input
                className={inputClass}
                inputMode="decimal"
                value={pao2Raw}
                onChange={(e) => setPao2Raw(e.target.value)}
                aria-label="PaO2 mmHg"
              />
            </label>
            <label className="block text-sm font-medium text-slate-800">
              PaCO2 (mmHg, optional)
              <input
                className={inputClass}
                inputMode="decimal"
                value={paco2Raw}
                onChange={(e) => setPaco2Raw(e.target.value)}
                aria-label="PaCO2 mmHg"
              />
            </label>
            <label className="block text-sm font-medium text-slate-800">
              pH (optional)
              <input
                className={inputClass}
                inputMode="decimal"
                value={phRaw}
                onChange={(e) => setPhRaw(e.target.value)}
                aria-label="pH"
              />
            </label>
          </div>
          {pao2Ok ? (
            <div className="mt-3 text-sm">
              {pao2 < 60 ? (
                <p className="rounded-lg bg-red-700 p-3 font-bold" style={{ color: '#fde047' }}>
                  HYPOXAEMIA: PaO2 {pao2} mmHg (&lt;60). Assess oxygen and cause urgently.
                </p>
              ) : pao2 < 80 ? (
                <p className="rounded-lg border border-amber-400 bg-amber-50 p-3 text-amber-950">
                  Mild hypoxaemia: PaO2 {pao2} mmHg.
                </p>
              ) : pao2 <= 100 ? (
                <p className="rounded-lg border border-emerald-400 bg-emerald-50 p-3 text-emerald-950">
                  Normal oxygenation on room air: PaO2 {pao2} mmHg (80-100).
                </p>
              ) : (
                <p className="rounded-lg border border-sky-400 bg-sky-50 p-3 text-sky-950">
                  PaO2 {pao2} mmHg (above room-air 80-100; likely supplemental O2).
                </p>
              )}
            </div>
          ) : null}
        </section>

        <section className="break-words rounded-xl border border-slate-300 bg-teal-50 p-4">
          <h2 className="text-base font-bold leading-tight text-slate-900">
            Oxygen Device, Flow &amp; FiO2
          </h2>
          <label className="mt-3 block text-sm font-medium text-slate-800">
            Device
            <select
              className={inputClass}
              value={device}
              onChange={(e) => setDevice(e.target.value as Device)}
              aria-label="Oxygen device"
            >
              <option value="room">Room air</option>
              <option value="nasal">Nasal prongs</option>
              <option value="venturi">Venturi mask</option>
              <option value="simple">Simple mask</option>
              <option value="nrbm">NRBM</option>
              <option value="hfnc">HFNC</option>
              <option value="cpap">CPAP</option>
              <option value="bipap">BiPAP</option>
              <option value="vent">Ventilator</option>
            </select>
          </label>

          {device === 'nasal' ? (
            <label className="mt-3 block text-sm font-medium text-slate-800">
              Flow 1–6 L/min
              <input className={inputClass} inputMode="decimal" value={flowRaw} onChange={(e) => setFlowRaw(e.target.value)} aria-label="Nasal prong flow" />
            </label>
          ) : null}
          {device === 'nasal' && flow !== null && flow > 6 ? (
            <p className="mt-2 rounded-lg border border-amber-400 bg-amber-50 p-3 text-sm text-amber-950">
              Nasal prongs above 6 L/min are outside the usual estimate (FiO2 0.24–0.44).
            </p>
          ) : null}

          {device === 'venturi' ? (
            <label className="mt-3 block text-sm font-medium text-slate-800">
              Venturi FiO2
              <select className={inputClass} value={venturi} onChange={(e) => setVenturi(e.target.value)} aria-label="Venturi percent">
                {VENTURI.map((p) => (
                  <option key={p} value={p}>
                    {p}%
                  </option>
                ))}
              </select>
            </label>
          ) : null}

          {device === 'simple' ? (
            <label className="mt-3 block text-sm font-medium text-slate-800">
              Flow 5–10 L/min
              <input className={inputClass} inputMode="decimal" value={flowRaw} onChange={(e) => setFlowRaw(e.target.value)} aria-label="Simple mask flow" />
            </label>
          ) : null}
          {device === 'simple' && flow !== null && flow < 5 ? (
            <p className="mt-2 rounded-lg border border-amber-400 bg-amber-50 p-3 text-sm text-amber-950">
              Simple mask below 5 L/min: CO2 rebreathing risk.
            </p>
          ) : null}

          {device === 'nrbm' ? (
            <label className="mt-3 block text-sm font-medium text-slate-800">
              Flow 10–15 L/min
              <input className={inputClass} inputMode="decimal" value={flowRaw} onChange={(e) => setFlowRaw(e.target.value)} aria-label="NRBM flow" />
            </label>
          ) : null}
          {device === 'nrbm' && flow !== null && flow < 10 ? (
            <p className="mt-2 rounded-lg border border-amber-400 bg-amber-50 p-3 text-sm text-amber-950">
              NRBM below 10 L/min is below the usual reservoir flow.
            </p>
          ) : null}

          {device === 'hfnc' ? (
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <label className="block text-sm font-medium text-slate-800">
                Flow 30–80 L/min
                <input className={inputClass} inputMode="decimal" value={flowRaw} onChange={(e) => setFlowRaw(e.target.value)} aria-label="HFNC flow" />
              </label>
              <label className="block text-sm font-medium text-slate-800">
                FiO2 (% or decimal, 21–100 or 0.21–1.00)
                <input
                  className={inputClass}
                  type="number"
                  inputMode="decimal"
                  step="any"
                  min="0.21"
                  max="100"
                  placeholder="e.g., 40 or 0.40"
                  value={fio2Raw}
                  onChange={(e) => setFio2Raw(e.target.value)}
                  aria-label="FiO2 percent or decimal"
                />
              </label>
            </div>
          ) : null}

          {device === 'cpap' || device === 'bipap' || device === 'vent' ? (
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <label className="block text-sm font-medium text-slate-800">
                FiO2 (% or decimal, 21–100 or 0.21–1.00)
                <input
                  className={inputClass}
                  type="number"
                  inputMode="decimal"
                  step="any"
                  min="0.21"
                  max="100"
                  placeholder="e.g., 40 or 0.40"
                  value={fio2Raw}
                  onChange={(e) => setFio2Raw(e.target.value)}
                  aria-label="FiO2 percent or decimal"
                />
              </label>
              <label className="block text-sm font-medium text-slate-800">
                {device === 'bipap' ? 'EPAP/PEEP (cmH2O)' : device === 'cpap' ? 'PEEP/CPAP (cmH2O)' : 'PEEP (cmH2O)'}
                <input className={inputClass} inputMode="decimal" value={peepRaw} onChange={(e) => setPeepRaw(e.target.value)} aria-label="PEEP cmH2O" />
              </label>
            </div>
          ) : null}

          {needsDirect && directInvalid ? (
            <p className="mt-3 rounded-lg border border-amber-400 bg-amber-50 p-3 text-sm text-amber-950">
              Enter FiO2 as 21–100 (%) or 0.21–1.00 (decimal).
            </p>
          ) : null}
          {needsDirect && directInvalid ? null : (
            <p className="mt-3 text-sm font-medium text-slate-900">
              {fio2
                ? `FiO2 used: ${fio2.value.toFixed(2)} (${Math.round(fio2.value * 100)}%, ${fio2.kind})`
                : needsFlow
                  ? 'FiO2 used: enter flow to estimate.'
                  : needsDirect
                    ? 'FiO2 used: enter FiO2 as 21–100 (%) or 0.21–1.00 (decimal).'
                    : 'FiO2 used: —'}
            </p>
          )}
        </section>

        <section className="break-words rounded-xl border border-slate-300 bg-white p-4">
          <h2 className="text-base font-bold leading-tight text-slate-900">P/F Ratio &amp; Severity</h2>
          {pf === null ? (
            <p className="mt-3 text-sm text-slate-700">Enter a valid PaO2 and FiO2 to calculate P/F.</p>
          ) : (
            <div className="mt-3 space-y-2 text-sm text-slate-900">
              <p className="font-semibold">P/F = {pf}</p>
              <p>
                {pf > 300
                  ? 'Normal / Berlin threshold not met'
                  : pf >= 201
                    ? 'Mild impairment'
                    : pf >= 101
                      ? 'Moderate impairment'
                      : 'Severe / critical'}
              </p>
            </div>
          )}
          <p className="mt-3 text-xs text-slate-600">
            P/F is oxygenation index; formal Berlin ARDS requires PEEP/CPAP &gt;=5, bilateral infiltrates, non-cardiogenic cause, within 1 week.
          </p>
        </section>

        <section className="break-words rounded-xl border border-slate-300 bg-amber-50 p-4">
          <h2 className="text-base font-bold leading-tight text-slate-900">
            PEEP &gt;=5 Check &amp; Berlin ARDS Criteria
          </h2>
          <p className="mt-3 text-sm font-semibold text-slate-900">
            PEEP/CPAP &gt;= 5: {peepYes ? 'Yes' : 'No'}
          </p>
          <div className="mt-3 space-y-2 text-sm text-slate-900">
            <label className="flex items-start gap-2">
              <input type="checkbox" className="mt-1" checked={bilateral} onChange={(e) => setBilateral(e.target.checked)} />
              <span>Bilateral opacities on chest X-ray or CT (not effusion/lobar collapse/nodules)?</span>
            </label>
            <label className="flex items-start gap-2">
              <input type="checkbox" className="mt-1" checked={notCardiac} onChange={(e) => setNotCardiac(e.target.checked)} />
              <span>Not fully explained by cardiac failure or fluid overload (clinical or echo/ECG; no LVF / fluid overload)?</span>
            </label>
            <label className="flex items-start gap-2">
              <input type="checkbox" className="mt-1" checked={acute} onChange={(e) => setAcute(e.target.checked)} />
              <span>Acute onset within 1 week?</span>
            </label>
          </div>

          <div className="mt-3 text-sm">
            {!peepYes ? (
              <p className="rounded-lg border border-red-400 bg-red-50 p-3 font-medium text-red-900">
                NO PEEP/CPAP &gt;=5 USED — BERLIN ARDS CLASSIFICATION NOT APPLIED. P/F grading above is oxygenation severity only. Consider CPAP/BiPAP/ventilator with PEEP &gt;=5 and reassess.
              </p>
            ) : pf !== null && pf <= 300 && allBerlin ? (
              <p>
                <span className="inline-block rounded bg-red-700 px-2.5 py-1 font-bold uppercase" style={{ color: '#fde047' }}>
                  {pf >= 201 ? 'MILD ARDS' : pf >= 101 ? 'MODERATE ARDS' : 'SEVERE ARDS'}
                </span>
              </p>
            ) : pf !== null && pf <= 300 && !allBerlin ? (
              <p className="rounded-lg border border-amber-400 bg-amber-100 p-3 text-amber-950">
                PEEP &gt;=5 present, but Berlin ARDS criteria incomplete — record missing item.
              </p>
            ) : pf !== null && pf > 300 ? (
              <p className="rounded-lg border border-slate-300 bg-white p-3 text-slate-900">
                P/F &gt; 300 — Berlin ARDS oxygenation threshold not met.
              </p>
            ) : (
              <p className="text-slate-700">Enter PaO2 and FiO2 to apply Berlin oxygenation bands.</p>
            )}
          </div>
          <p className="mt-3 text-xs text-slate-700">
            Berlin classification gives diagnosis and severity, NOT a death probability.
          </p>
        </section>

        <section className="break-words rounded-xl border border-slate-300 bg-purple-50 p-4">
          <h2 className="text-base font-bold leading-tight text-slate-900">
            Escalation / Ventilation &amp; Cross-Links
          </h2>
          {urgent ? (
            <p className="mt-3 rounded-lg bg-red-700 p-3 text-sm font-bold" style={{ color: '#fde047' }}>
              {peepYes
                ? 'ALREADY ON CPAP/BIPAP/VENTILATOR (PEEP >=5). Reassess support settings and ICU escalation. Evaluate work of breathing, mental status, exhaustion, haemodynamics. ABG alone does not decide escalation.'
                : 'NOT ON CPAP/BIPAP/VENTILATOR (PEEP <5). Urgent respiratory escalation assessment — consider CPAP/BiPAP or invasive ventilation. Evaluate work of breathing, mental status, exhaustion, haemodynamics. ABG alone does not decide intubation.'}
            </p>
          ) : null}
          {peepYes && pf !== null && pf <= 200 ? (
            <p className="mt-3 text-sm font-medium text-slate-900">
              Moderate/severe failure on PEEP — escalate per ICU protocol.
            </p>
          ) : null}
          {peepYes && pf !== null && pf > 200 ? (
            <p className="mt-3 text-sm text-slate-900">Maintain support; repeat ABG and reassess.</p>
          ) : null}

          {ph !== null && hco3 !== null && ph < 7.35 && hco3 < 22 ? (
            <p className="mt-3 rounded-lg border border-teal-700 bg-white p-3 text-sm">
              <Link href="/calculators/acid-base" className="font-bold text-teal-800 underline">
                pH &lt; 7.35 with HCO3 &lt; 22 — open Acid-Base Calculator
              </Link>
            </p>
          ) : null}
          {ph !== null && ph > 7.45 ? (
            <p className="mt-3 rounded-lg border border-teal-700 bg-white p-3 text-sm">
              <Link href="/calculators/alkalosis" className="font-bold text-teal-800 underline">
                pH &gt; 7.45 — open Alkalosis Calculator
              </Link>
            </p>
          ) : null}

          <div className="mt-4 flex flex-wrap gap-3">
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
        </section>

        <CalculatorCTA />
      </div>
    </div>
  );
}
