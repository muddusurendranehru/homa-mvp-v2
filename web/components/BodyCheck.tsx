"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

type Row = [string, string, string, string];
type Field = { id: string; label: string; hint?: string; placeholder?: string };

function calc(v: any): Row[] {
 const r: Row[] = [];
 const add = (n: string, val: string, t = '', c = '') => { r.push([n, val, t, c]); };
 const m=v.sex==='m',s=v.sex!=='',age=v.age;
 let bmi: number | null = null;
 if(v.ht&&v.wt){bmi=Math.round(v.wt/(v.ht/100)**2*10)/10;
  add('BMI',bmi.toFixed(1),bmi<18.5?'Underweight':bmi<23?'Normal':bmi<25?'Overweight':'Obese',bmi<18.5?'warn':bmi<23?'ok':bmi<25?'warn':'bad');}
 if(v.waist&&s){const h=m?v.waist>90:v.waist>80;add('Waist',v.waist+' cm',h?'High':'Within limit',h?'bad':'ok');}
 if(v.waist&&v.ht){const x=v.waist/v.ht;add('Waist / height',x.toFixed(2),x>=0.5?'High':'Within limit',x>=0.5?'bad':'ok');}
 if(v.waist&&v.hip&&s){const x=v.waist/v.hip,h=x>=(m?0.9:0.85);add('Waist / hip',x.toFixed(2),h?'High':'Within limit',h?'bad':'ok');}
 if(v.calf&&s){const low=v.calf<(m?34:33);add('Calf',v.calf+' cm',low?'Low: check muscle':'Passes screen',low?'warn':'ok');}
 if(v.calf&&v.waist)add('Calf / waist ratio',(v.calf/v.waist).toFixed(2),'Research measure, no agreed cut-off');
 if(v.neck&&s){const h=v.neck>(m?34.9:31.25);add('Neck',v.neck+' cm',h?'Higher metabolic risk':'Within limit',h?'bad':'ok');}
 else if(v.neck)add('Neck',v.neck+' cm','Enter sex to grade');
 if(v.muac&&s&&age){const low=v.muac<(age>60?(m?23.9:22.5):(m?25:23));add('Mid-upper arm',v.muac+' cm',low?'Low: check nutrition':'Not low',low?'warn':'ok');}
 else if(v.muac)add('Mid-upper arm',v.muac+' cm','Enter sex and age to grade');
 let lowMass: boolean | null = null, lowGrip: boolean | null = null;
 if(!v.asm&&v.smip&&v.ht)v={...v,asm:v.smip*(v.ht/100)**2};
 else if(v.smip&&!v.ht)add('SMI',v.smip+' kg/m²','Enter height to grade');
 if(v.asm&&v.ht){const smi=v.asm/(v.ht/100)**2;
  if(s&&age>=50){const old=age>=65,bia=v.method==='bia';
   const cut=bia?(m?(old?7.0:7.5):5.7):(m?(old?7.0:7.2):(old?5.4:5.5));
   const a=smi<cut;add('SMI',smi.toFixed(2)+' kg/m²',(a?'Low':'Adequate')+' (low is under '+cut.toFixed(1)+')',a?'bad':'ok');
   lowMass=a;
   if(bmi){const c2=bia?(m?(old?0.83:0.90):(old?0.57:0.63)):(m?(old?0.73:0.80):(old?0.52:0.55));
    const x=v.asm/bmi,b=x<c2;add('Muscle / BMI',x.toFixed(2),(b?'Low':'Adequate')+' (low is under '+c2.toFixed(2)+')',b?'bad':'ok');
    lowMass=a||b;}
  } else add('SMI',smi.toFixed(2)+' kg/m²',s&&age?'AWGS 2025 cut-offs start at age 50':'Enter sex and age to grade');}
 if(v.grip&&s&&age>=50){const cut=age>=65?(m?28:18):(m?34:20);lowGrip=v.grip<cut;add('Grip',v.grip+' kg',(lowGrip?'Low':'Adequate')+' (low is under '+cut+')',lowGrip?'bad':'ok');}
 else if(v.grip)add('Grip',v.grip+' kg',s&&age?'Cut-offs start at age 50':'Enter sex and age to grade');
 if(v.gait)add('Walking speed',v.gait+' m/s',v.gait<1?'Slow':'Adequate',v.gait<1?'warn':'ok');
 if(v.chair)add('5 chair stands',v.chair+' s',v.chair>=12?'Slow':'Adequate',v.chair>=12?'warn':'ok');
 if(lowMass!==null&&lowGrip!==null)add('Sarcopenia check',lowMass&&lowGrip?'Meets criteria':lowGrip?'Possible':lowMass?'Low mass only':'Not met',lowMass&&lowGrip?'Low muscle and low strength: doctor to confirm':'Doctor to judge',lowMass&&lowGrip?'bad':(lowMass||lowGrip)?'warn':'ok');
 else if(lowGrip)add('Sarcopenia check','Possible','Low grip: measure muscle mass','warn');
 if(v.vfa)add('Visceral fat area',v.vfa+' cm²',v.vfa>=100?'High':'Within limit',v.vfa>=100?'bad':'ok');
 if(v.pa)add('Phase angle',v.pa+'°','Recorded; compare on the same machine');
 if(v.glu&&v.ins){const x=Math.round(v.glu*v.ins/405*100)/100;add('HOMA-IR',x.toFixed(2),x>2.3?'Above 2.3':x>=2?'Above book limit 2.0':'Under 2.0',x>2.3?'bad':x>=2?'warn':'ok');}
 if(v.glu&&v.tg){const x=Math.log(v.tg*v.glu/2);add('TyG index',x.toFixed(2),x>8.82?'Above 8.82':'Not above 8.82',x>8.82?'bad':'ok');}
 return r;
}

const RANGE: Record<string, [number, number]> = {
  age: [18, 110], ht: [120, 220], wt: [30, 250], waist: [40, 200], hip: [50, 200], calf: [20, 70],
  neck: [20, 70], muac: [10, 60], asm: [5, 45], smip: [2, 15], vfa: [10, 400], pa: [2, 12],
  grip: [2, 90], gait: [0.1, 2.5], chair: [3, 90], glu: [40, 600], ins: [0.5, 300], tg: [30, 2000],
};

const ABOUT: Field[] = [
  { id: "age", label: "Age (years)", placeholder: "e.g. 45" },
  { id: "ht", label: "Height (cm)", placeholder: "e.g. 155" },
  { id: "wt", label: "Weight (kg)", placeholder: "e.g. 65" },
];
const TAPE: Field[] = [
  { id: "waist", label: "Waist (cm)", hint: "High: men over 90, women over 80" },
  { id: "hip", label: "Hip (cm)", hint: "Waist/hip high: men 0.90, women 0.85 or more" },
  { id: "calf", label: "Calf, widest point (cm)", hint: "Low: men under 34, women under 33" },
  { id: "neck", label: "Neck (cm)", hint: "Metabolic risk: men over 34.9, women over 31.25 (one Indian study)" },
  { id: "muac", label: "Mid-upper arm (cm)", hint: "Low: men under 25, women under 23. Age over 60: under 23.9 and 22.5" },
];
const BODY: Field[] = [
  { id: "asm", label: "Arms + legs lean mass (kg)", hint: "Add the four limb values. Not whole-body muscle mass" },
  { id: "smip", label: "OR SMI from printout (kg/m²)", hint: "Use only if the box above is empty" },
  { id: "vfa", label: "Visceral fat area (cm²)", hint: "High: 100 or more" },
  { id: "pa", label: "Phase angle (degrees)", hint: "Record only" },
];
const STRENGTH: Field[] = [
  { id: "grip", label: "Grip strength, best (kg)", hint: "Low, age 65+: men under 28, women under 18. Age 50-64: 34 and 20" },
  { id: "gait", label: "Walking speed (m/s)", hint: "Metres ÷ seconds: 6 m in 8 s = 0.75. Slow: under 1.0" },
  { id: "chair", label: "5 chair stands (seconds)", hint: "Slow: 12 or more" },
];
const BLOOD: Field[] = [
  { id: "glu", label: "Fasting glucose (mg/dL)" },
  { id: "ins", label: "Fasting insulin (µIU/mL)" },
  { id: "tg", label: "Triglycerides (mg/dL)" },
];
const ALL = [...ABOUT, ...TAPE, ...BODY, ...STRENGTH, ...BLOOD];
const STEPS = ["About you", "Tape", "Tests (can skip)", "Results"];
const NOTES =
  "Screening only; diagnosis by your doctor. BMI and waist: Indian adult values. Muscle mass and grip: AWGS 2025, age 50 and above. " +
  "Walking speed and chair stand: AWGS 2019. HOMA-IR 2.0 is the HOMA book cut-off; 2.3 and TyG 8.82 are HOMA research cut-offs. " +
  "Waist/hip: WHO. Visceral fat 100 cm² is a commonly used limit. Neck: Selvan et al., 2016, age 30-80. " +
  "Mid-upper arm: NFHS-4 analysis and LASI-DAD (older adults).";
const WHATSAPP =
  "https://wa.me/919963721999?text=" +
  encodeURIComponent("Hello HOMA, I used your Body Check and would like advice.");

const tone: Record<string, string> = {
  ok: "text-green-800", warn: "text-amber-800", bad: "text-red-700", "": "text-slate-700",
};
const btn = "w-full min-w-0 rounded-lg px-5 py-3 text-base font-semibold sm:w-auto";
const primary = btn + " bg-emerald-800 text-white";
const secondary = btn + " border border-slate-400 bg-white text-slate-900";

function screeningSummary(rows: Row[]) {
  const checked = rows.filter((r) => r[3] === "ok" || r[3] === "warn" || r[3] === "bad");
  const n = checked.filter((r) => r[3] === "warn" || r[3] === "bad").length;
  const total = checked.length;
  const main =
    n === 0
      ? `Screening summary: all ${total} checked values are within HOMA's Indian cutoffs.`
      : `Screening summary: ${n} of ${total} checked values are outside HOMA's Indian cutoffs.`;
  const muscle = rows.some(
    (r) =>
      (r[0] === "Grip" || r[0] === "Walking speed" || r[0] === "5 chair stands") &&
      (r[3] === "warn" || r[3] === "bad"),
  );
  return { main, muscle, note: "Screening only; doctor confirmation advised.", total };
}

function summaryText(rows: Row[]) {
  const s = screeningSummary(rows);
  if (!s.total) return "";
  return [s.main, s.muscle ? "Muscle strength needs attention." : "", s.note].filter(Boolean).join("\n");
}

function read(f: Record<string, string>) {
  const v: Record<string, any> = { sex: f.sex || "", method: f.method || "bia" };
  const bad: string[] = [];
  for (const { id, label } of ALL) {
    const n = parseFloat(f[id]);
    if (!isFinite(n)) continue;
    const [a, b] = RANGE[id];
    if (n < a || n > b) bad.push(label);
    else v[id] = n;
  }
  return { v, bad };
}

export default function BodyCheck() {
  const [step, setStep] = useState(0);
  const [f, setF] = useState<Record<string, string>>({ sex: "", method: "bia" });
  const [msg, setMsg] = useState("");
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const set = (id: string, value: string) => { setF((p) => ({ ...p, [id]: value })); setMsg(""); };
  const { v, bad } = read(f);
  const rows = calc(v);
  const attention = rows.filter((r) => r[3] === "bad" || r[3] === "warn");
  const summary = screeningSummary(rows);
  const summaryBlock = summaryText(rows);
  const waHref =
    "https://wa.me/919963721999?text=" +
    encodeURIComponent(
      (summaryBlock ? summaryBlock + "\n" : "") +
        rows.map((r) => `${r[0]}: ${r[1]} ${r[2]}`).join("\n"),
    );

  const boxes = (list: Field[]) => (
    <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
      {list.map((x) => (
        <label key={x.id} className="block min-w-0 text-base font-medium text-slate-900">
          {x.label}
          <input
            type="number" inputMode="decimal" autoComplete="off" value={f[x.id] || ""} placeholder={x.placeholder}
            onChange={(e) => set(x.id, e.target.value)}
            className="mt-1 w-full min-w-0 rounded-lg border border-slate-400 bg-white p-3 text-lg text-slate-900"
          />
          {x.hint && <span className="mt-1 block break-words text-sm font-normal text-slate-600">{x.hint}</span>}
        </label>
      ))}
    </div>
  );

  const cards = (id: string, options: [string, string][]) => (
    <div className="mb-4 grid min-w-0 grid-cols-2 gap-3">
      {options.map(([value, label]) => (
        <button
          key={value} type="button" aria-pressed={f[id] === value} onClick={() => set(id, value)}
          className={"w-full min-w-0 rounded-xl border-2 p-4 text-lg font-semibold text-slate-900 " +
            (f[id] === value ? "border-emerald-800 bg-emerald-50" : "border-slate-300 bg-white")}
        >
          {f[id] === value ? "✓ " : ""}{label}
        </button>
      ))}
    </div>
  );

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(
        (summaryBlock ? summaryBlock + "\n" : "") + rows.map((r) => `${r[0]}: ${r[1]} ${r[2]}`).join("\n"),
      );
      setMsg("Copied.");
    } catch {
      setMsg("Could not copy. Use Print report.");
    }
  };

  const report = (
    <div id="homa-report">
      <style>{`
        #homa-report { display: none; }
        @media print {
          @page { size: A4 portrait; margin: 10mm; }
          body > *:not(#homa-report) { display: none !important; }
          #homa-report { display: block !important; color: #000; background: #fff; font: 11px/1.35 Arial, sans-serif; }
          #homa-report table { width: 100%; border-collapse: collapse; margin: 8px 0; }
          #homa-report td { border: 1px solid #999; padding: 2px 5px; }
        }
      `}</style>
      <h1 style={{ fontSize: 16, fontWeight: 700 }}>HOMA Healthcare Center: Body Check Report</h1>
      <p>Dr. Muddu Surendra Nehru, MD</p>
      {summary.total > 0 && (
        <div style={{ border: "1px solid #999", padding: "6px 8px", margin: "8px 0" }}>
          <p style={{ margin: 0, fontWeight: 700 }}>{summary.main}</p>
          {summary.muscle && <p style={{ margin: "4px 0 0" }}>Muscle strength needs attention.</p>}
          <p style={{ margin: "4px 0 0", fontSize: 10 }}>Screening only; doctor confirmation advised.</p>
        </div>
      )}
      <p>Name: ______________________ &nbsp; Date: {mounted ? new Date().toLocaleDateString("en-IN") : ""}</p>
      <p>
        Sex: {f.sex === "m" ? "Man" : f.sex === "f" ? "Woman" : "-"}; Machine: {f.method === "dxa" ? "DEXA" : "BIA"}
        {ALL.filter((x) => v[x.id] !== undefined).map((x) => `; ${x.label}: ${v[x.id]}`).join("")}
      </p>
      <table><tbody>
        {rows.map((r) => (<tr key={r[0]}><td>{r[0]}</td><td><b>{r[1]}</b></td><td>{r[2]}</td></tr>))}
      </tbody></table>
      <p>{NOTES}</p>
      <p style={{ marginTop: 24 }}>Doctor&apos;s signature: ______________________</p>
    </div>
  );

  return (
    <main className="box-border min-h-screen w-full max-w-full overflow-x-hidden bg-slate-50 px-4 py-6 text-slate-900">
      <div className="mx-auto w-full min-w-0 max-w-2xl">
        <nav className="mb-4 flex min-w-0 flex-wrap gap-4 text-base font-semibold text-emerald-800 underline">
          <Link href="/">Home</Link>
          <Link href="/tools">Back to calculators</Link>
        </nav>
        <h1 className="break-words text-2xl font-bold text-emerald-900 sm:text-4xl">HOMA Body Check: Measure. Know. Act.</h1>
        <p className="mt-1 text-slate-700">Free. Nothing is saved. Fill only what you have.</p>
        <p className="mt-4 font-semibold">Step {step + 1} of 4: {STEPS[step]}</p>
        <div className="mt-1 h-2 rounded bg-slate-200">
          <div className="h-2 rounded bg-emerald-700" style={{ width: `${(step + 1) * 25}%` }} />
        </div>

        <section className="mt-4 min-w-0 rounded-xl border border-slate-200 bg-white p-4">
          {step === 0 && (
            <>
              {cards("sex", [["m", "Man"], ["f", "Woman"]])}
              {boxes(ABOUT)}
              <p className="mt-3 text-sm text-slate-500">Blood tests are optional. Fill only what you know.</p>
              <a
                href="https://wa.me/919963721999?text=I%20need%20help%20with%20HOMA%20Body%20Check"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-block text-sm text-slate-600 underline"
              >
                Need help? WhatsApp <span className="whitespace-nowrap">099637 21999</span>
              </a>
            </>
          )}
          {step === 1 && boxes(TAPE)}
          {step === 2 && (
            <>
              <h2 className="mb-2 text-lg font-bold">BIA or DEXA report</h2>
              {cards("method", [["bia", "BIA"], ["dxa", "DEXA"]])}
              {boxes(BODY)}
              <h2 className="mb-2 mt-6 text-lg font-bold">Strength</h2>
              {boxes(STRENGTH)}
              <h2 className="mb-2 mt-6 text-lg font-bold">Blood tests</h2>
              {boxes(BLOOD)}
            </>
          )}
          {step === 3 && (
            <div className="min-w-0" aria-live="polite">
              {rows.length === 0 && <p>No results yet. Go back and fill some boxes.</p>}
              {summary.total > 0 && (
                <div className="mb-3 min-w-0 rounded-lg border border-slate-300 bg-slate-50 p-3">
                  <p className="break-words font-semibold">{summary.main}</p>
                  {summary.muscle && <p className="mt-1 break-words font-semibold">Muscle strength needs attention.</p>}
                  <p className="mt-1 break-words text-sm text-slate-600">Screening only; doctor confirmation advised.</p>
                </div>
              )}
              {rows.length > 0 && (
                <p className="mb-3 break-words rounded-lg bg-slate-100 p-3 font-semibold">
                  {attention.length ? "Needs attention: " + attention.map((r) => r[0]).join(", ") : "No value is flagged."}
                </p>
              )}
              <ul className="min-w-0">
                {rows.map((r) => (
                  <li key={r[0]} className="min-w-0 border-b border-slate-200 py-2">
                    <div className="flex min-w-0 justify-between gap-3"><span className="min-w-0 break-words">{r[0]}</span><b className="shrink-0">{r[1]}</b></div>
                    {r[2] && <div className={"break-words font-semibold " + tone[r[3]]}>{r[2]}</div>}
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex min-w-0 flex-col gap-3 sm:flex-row sm:flex-wrap">
                <button type="button" className={primary} onClick={() => window.print()} disabled={!rows.length}>Print report</button>
                <a className={secondary} href={rows.length ? waHref : WHATSAPP} target="_blank" rel="noopener noreferrer">WhatsApp us</a>
                <button type="button" className={secondary} onClick={copy}>Copy results</button>
                <button type="button" className={secondary} onClick={() => { setF({ sex: "", method: "bia" }); setStep(0); setMsg(""); }}>Clear all</button>
              </div>
              {msg && <p className="mt-2">{msg}</p>}
              <p className="mt-4 break-words text-sm text-slate-600">{NOTES}</p>
            </div>
          )}
          {bad.length > 0 && <p className="mt-3 font-semibold text-amber-800">Please check the value or unit: {bad.join(", ")}</p>}
        </section>

        <div className="mt-4 flex min-w-0 flex-col gap-3 sm:flex-row sm:justify-between">
          {step > 0 ? <button type="button" className={secondary} onClick={() => setStep(step - 1)}>Back</button> : <span />}
          {step < 3 && <button type="button" className={primary} onClick={() => setStep(step + 1)}>{step === 2 ? "See results" : "Next"}</button>}
        </div>
      </div>
      {mounted && createPortal(report, document.body)}
    </main>
  );
}
