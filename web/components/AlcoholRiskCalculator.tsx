// Test: age 45, AST 40, ALT 50, platelets 200 → FIB-4 = 1800 / (200 × 7.071) = 1.27 → Low risk
"use client";

import { useMemo, useState } from "react";
import {
  alcoholRiskLevel,
  dailyGrams,
  fib4,
  gramsAlcohol,
  interpretFib4,
  lifetimeKg,
  standardDrinks10g,
  unitsUK,
  type Fib4Category,
  type Sex,
} from "../lib/alcohol-calc";

type Tab = "alcohol" | "fib4";

type GaugeBand = { from: number; to: number; color: string };

function readNumber(raw: string): number {
  if (raw.trim() === "") return NaN;
  return Number(raw);
}

/** Lab reports often use commas (1,50,000). Strip them before parsing. */
function readLabNumber(raw: string): number {
  const cleaned = raw.replace(/,/g, "").trim();
  if (cleaned === "") return NaN;
  return Number(cleaned);
}

function formatIndianCount(value: number): string {
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(value);
}

function formatPlateletSi(value: number): string {
  const rounded = Math.round(value * 1000) / 1000;
  return String(rounded);
}

function format(value: number | null, digits: number): string {
  if (value == null || !Number.isFinite(value)) return "—";
  return value.toFixed(digits);
}

const categoryClass: Record<Fib4Category, string> = {
  "Low risk": "text-green-700 bg-green-50 border-green-200",
  Indeterminate: "text-yellow-800 bg-yellow-50 border-yellow-200",
  "High risk of advanced fibrosis": "text-red-700 bg-red-50 border-red-200",
};

type Serving = { label: string; ml: number };
type DrinkPreset = { id: string; label: string; emoji: string; abv: number | null; servings: Serving[] };

const beerServings: Serving[] = [
  { label: "330 ml can", ml: 330 },
  { label: "650 ml bottle", ml: 650 },
];
const wineServings: Serving[] = [
  { label: "150 ml glass", ml: 150 },
  { label: "750 ml bottle", ml: 750 },
];
const spiritServings: Serving[] = [
  { label: "30 ml small peg", ml: 30 },
  { label: "60 ml large peg", ml: 60 },
  { label: "180 ml quarter", ml: 180 },
  { label: "375 ml half", ml: 375 },
  { label: "750 ml full bottle", ml: 750 },
];
const toddyServings: Serving[] = [
  { label: "250 ml glass", ml: 250 },
  { label: "500 ml bottle", ml: 500 },
];

const drinkPresets: DrinkPreset[] = [
  { id: "beer", label: "Beer 5%", emoji: "🍺", abv: 5, servings: beerServings },
  { id: "strong-beer", label: "Strong beer 8%", emoji: "🍺", abv: 8, servings: beerServings },
  { id: "wine", label: "Wine 12%", emoji: "🍷", abv: 12, servings: wineServings },
  { id: "whisky", label: "Whisky / Rum / Brandy 42.8%", emoji: "🥃", abv: 42.8, servings: spiritServings },
  { id: "vodka", label: "Vodka / Gin 42.8%", emoji: "🍸", abv: 42.8, servings: spiritServings },
  { id: "toddy", label: "Toddy (kallu) 5%", emoji: "🥥", abv: 5, servings: toddyServings },
  { id: "other", label: "Other (type your own ABV, allowed range 1–70%)", emoji: "✏️", abv: null, servings: [] },
];

const alcoholBands: Record<Sex, GaugeBand[]> = {
  male: [
    { from: 0, to: 40, color: "#16a34a" },
    { from: 40, to: 60, color: "#eab308" },
    { from: 60, to: 100, color: "#f97316" },
    { from: 100, to: 120, color: "#dc2626" },
  ],
  female: [
    { from: 0, to: 20, color: "#16a34a" },
    { from: 20, to: 40, color: "#eab308" },
    { from: 40, to: 60, color: "#f97316" },
    { from: 60, to: 120, color: "#dc2626" },
  ],
};

export default function AlcoholRiskCalculator() {
  const [tab, setTab] = useState<Tab>("alcohol");
  const [sex, setSex] = useState<Sex>("male");
  const [drinkId, setDrinkId] = useState<string | null>(null);
  const [volumeMl, setVolumeMl] = useState("");
  const [abvPercent, setAbvPercent] = useState("");
  const [drinksPerDay, setDrinksPerDay] = useState("");
  const [yearsDrinking, setYearsDrinking] = useState("");
  const [age, setAge] = useState("");
  const [ast, setAst] = useState("");
  const [alt, setAlt] = useState("");
  const [platelets, setPlatelets] = useState("");

  const alcohol = useMemo(() => {
    const grams = gramsAlcohol(readNumber(volumeMl), readNumber(abvPercent));
    const perDay = dailyGrams(grams ?? NaN, readNumber(drinksPerDay));
    const drinks = perDay == null ? null : standardDrinks10g(perDay);
    const unitsPerDrink = unitsUK(readNumber(volumeMl), readNumber(abvPercent));
    const unitsPerDay =
      unitsPerDrink == null || !Number.isFinite(readNumber(drinksPerDay)) || readNumber(drinksPerDay) <= 0
        ? null
        : unitsPerDrink * readNumber(drinksPerDay);
    const lifetime = lifetimeKg(perDay ?? NaN, readNumber(yearsDrinking));
    const risk = perDay == null ? null : alcoholRiskLevel(perDay, sex);
    return { grams, drinks, unitsPerDay, lifetime, perDay, risk };
  }, [volumeMl, abvPercent, drinksPerDay, yearsDrinking, sex]);

  const liver = useMemo(() => {
    const astValue = readNumber(ast);
    const altValue = readNumber(alt);
    const plateletRaw = readLabNumber(platelets);
    const plateletsPerCumm = Number.isFinite(plateletRaw) && plateletRaw > 1000;
    const plateletsE9L = plateletsPerCumm ? plateletRaw / 1000 : plateletRaw;
    const score = fib4(readNumber(age), astValue, altValue, plateletsE9L);
    const category = score == null ? null : interpretFib4(readNumber(age), score);
    const ageYears = readNumber(age);
    const lowCutoff = Number.isFinite(ageYears) && ageYears >= 65 ? 2 : 1.3;
    const highEnzymes =
      (Number.isFinite(astValue) && astValue > 1000) || (Number.isFinite(altValue) && altValue > 1000);
    const plateletNote = plateletsPerCumm
      ? `Converted: ${formatIndianCount(plateletRaw)}/cumm = ${formatPlateletSi(plateletsE9L)} ×10⁹/L`
      : null;
    return { score, category, lowCutoff, highEnzymes, plateletNote };
  }, [age, ast, alt, platelets]);

  const drink = drinkPresets.find((item) => item.id === drinkId) ?? null;
  const drinkCount = readNumber(drinksPerDay);

  function chooseDrink(preset: DrinkPreset) {
    setDrinkId(preset.id);
    if (preset.abv != null) setAbvPercent(String(preset.abv));
  }

  function stepDrinks(delta: number) {
    const current = Number.isFinite(drinkCount) && drinkCount > 0 ? Math.floor(drinkCount) : 0;
    const next = Math.max(0, current + delta);
    setDrinksPerDay(next === 0 ? "" : String(next));
  }

  return (
    <section className="mt-6 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <div className="mb-6 flex gap-2" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "alcohol"}
          onClick={() => setTab("alcohol")}
          className={`rounded-lg px-3 py-2 text-sm font-medium ${
            tab === "alcohol" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700"
          }`}
        >
          Alcohol load (patient)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "fib4"}
          onClick={() => setTab("fib4")}
          className={`rounded-lg px-3 py-2 text-sm font-medium ${
            tab === "fib4" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700"
          }`}
        >
          FIB-4 (doctor)
        </button>
      </div>

      {tab === "alcohol" ? (
        <div className="space-y-4">
          <SexToggle sex={sex} onChange={setSex} />
          <div>
            <p className="text-sm font-medium text-slate-800">Drink</p>
            <div className="mt-1 flex flex-wrap gap-2">
              {drinkPresets.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={drinkId === preset.id}
                  onClick={() => chooseDrink(preset)}
                  className={`rounded-lg px-3 py-2 text-left text-sm font-medium ${
                    drinkId === preset.id ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700"
                  }`}
                >
                  {preset.emoji} {preset.label}
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-slate-500">Typical strength: regular beer 4–5%, strong beer 7–8%, wine 11–14%, whisky/rum/vodka/gin 40–42.8%, toddy 4–8%. Check your bottle label.</p>
          </div>
          {drink && drink.servings.length > 0 ? (
            <div>
              <p className="text-sm font-medium text-slate-800">Serving size</p>
              <div className="mt-1 flex flex-wrap gap-2">
                {drink.servings.map((serving) => (
                  <button
                    key={serving.label}
                    type="button"
                    aria-pressed={volumeMl === String(serving.ml)}
                    onClick={() => setVolumeMl(String(serving.ml))}
                    className={`rounded-lg px-3 py-2 text-sm font-medium ${
                      volumeMl === String(serving.ml) ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {serving.label}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
          <div>
            <p className="text-sm font-medium text-slate-800">Drinks per day</p>
            <div className="mt-1 flex items-center gap-3">
              <button
                type="button"
                onClick={() => stepDrinks(-1)}
                className="h-12 w-12 rounded-lg bg-slate-100 text-2xl font-semibold text-slate-800"
                aria-label="Fewer drinks"
              >
                −
              </button>
              <p className="min-h-8 text-lg" aria-live="polite">
                {drink && Number.isFinite(drinkCount) && drinkCount >= 1
                  ? drinkCount <= 10
                    ? drink.emoji.repeat(Math.floor(drinkCount))
                    : `${drink.emoji.repeat(10)} ×${Math.floor(drinkCount)}`
                  : "—"}
              </p>
              <button
                type="button"
                onClick={() => stepDrinks(1)}
                className="h-12 w-12 rounded-lg bg-slate-100 text-2xl font-semibold text-slate-800"
                aria-label="More drinks"
              >
                +
              </button>
            </div>
          </div>
          <Field label="Volume per drink (ml)" value={volumeMl} onChange={setVolumeMl} />
          <Field label="ABV (%)" value={abvPercent} onChange={setAbvPercent} />
          <Field label="Drinks per day" value={drinksPerDay} onChange={setDrinksPerDay} />
          <Field label="Years drinking" value={yearsDrinking} onChange={setYearsDrinking} />
          <dl className="grid gap-3 sm:grid-cols-2">
            <Result label="Grams per drink" value={format(alcohol.grams, 1)} />
            <Result label="10 g standard drinks per day" value={format(alcohol.drinks, 2)} />
            <Result label="UK units per day" value={format(alcohol.unitsPerDay, 2)} />
            <Result label="Lifetime alcohol (kg)" value={format(alcohol.lifetime, 2)} />
          </dl>
          <Gauge
            value={alcohol.perDay}
            min={0}
            max={120}
            bands={alcoholBands[sex]}
            label={alcohol.risk ?? "—"}
            caption="g / day"
          />
          <p className="text-sm text-slate-600">WHO: there is no completely safe level of alcohol.</p>
        </div>
      ) : (
        <div className="space-y-4">
          <Field label="Age" value={age} onChange={setAge} />
          <Field label="AST (U/L)" value={ast} onChange={setAst} />
          <Field label="ALT (U/L)" value={alt} onChange={setAlt} />
          {liver.highEnzymes ? (
            <p className="text-xs text-amber-800">
              Very high enzymes — FIB-4 is not reliable in acute liver injury. See a doctor.
            </p>
          ) : null}
          <Field
            label="Platelets (×10⁹/L)"
            value={platelets}
            onChange={setPlatelets}
            hint="Enter as on your report, e.g. 1,50,000 or 150 (1.5 lakh = 150)."
          />
          {liver.plateletNote ? <p className="text-xs text-slate-600">{liver.plateletNote}</p> : null}
          <dl className="grid gap-3 sm:grid-cols-2">
            <Result label="FIB-4" value={format(liver.score, 2)} />
            <div className="rounded-lg border border-slate-200 p-3">
              <dt className="text-xs uppercase tracking-wide text-slate-500">Category</dt>
              <dd className="mt-1">
                {liver.category ? (
                  <span className={`inline-block rounded-md border px-2 py-1 text-sm font-medium ${categoryClass[liver.category]}`}>
                    {liver.category}
                  </span>
                ) : (
                  "—"
                )}
              </dd>
            </div>
          </dl>
          <Gauge
            value={liver.score}
            min={0}
            max={4}
            bands={[
              { from: 0, to: liver.lowCutoff, color: "#16a34a" },
              { from: liver.lowCutoff, to: 2.67, color: "#eab308" },
              { from: 2.67, to: 4, color: "#dc2626" },
            ]}
            label={liver.category ?? "—"}
            caption="FIB-4"
          />
          <p className="text-sm text-slate-600">
            FIB-4 cutoffs were validated mainly in fatty liver disease; AST may be raised by recent alcohol use. Confirm with your doctor.
          </p>
        </div>
      )}

      <p className="mt-6 border-t border-slate-200 pt-4 text-sm text-slate-500">
        General education, not medical advice. HOMA Healthcare Center.
      </p>
    </section>
  );
}

function SexToggle({ sex, onChange }: { sex: Sex; onChange: (sex: Sex) => void }) {
  return (
    <div>
      <p className="text-sm font-medium text-slate-800">Sex</p>
      <div className="mt-1 flex gap-2" role="group" aria-label="Sex">
        {(["male", "female"] as const).map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={sex === option}
            onClick={() => onChange(option)}
            className={`rounded-lg px-3 py-2 text-sm font-medium ${
              sex === option ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700"
            }`}
          >
            {option === "male" ? "Male" : "Female"}
          </button>
        ))}
      </div>
    </div>
  );
}

function arcPoint(cx: number, cy: number, radius: number, value: number, min: number, max: number) {
  const span = max - min;
  const t = span <= 0 ? 0 : Math.min(1, Math.max(0, (value - min) / span));
  const angle = Math.PI * (1 - t);
  return {
    x: cx + radius * Math.cos(angle),
    y: cy - radius * Math.sin(angle),
    degrees: -90 + t * 180,
  };
}

function arcPath(from: number, to: number, min: number, max: number) {
  const start = arcPoint(100, 100, 78, from, min, max);
  const end = arcPoint(100, 100, 78, to, min, max);
  return `M ${start.x} ${start.y} A 78 78 0 0 1 ${end.x} ${end.y}`;
}

function Gauge({
  value,
  min,
  max,
  bands,
  label,
  caption,
}: {
  value: number | null;
  min: number;
  max: number;
  bands: GaugeBand[];
  label: string;
  caption: string;
}) {
  const shown = value != null && Number.isFinite(value) ? value : min;
  const needle = arcPoint(100, 100, 62, shown, min, max);

  return (
    <figure className="mx-auto w-full max-w-xs text-center">
      <svg viewBox="0 0 200 118" className="w-full" role="img" aria-label={`${caption}: ${label}`}>
        {bands.map((band) => (
          <path
            key={`${band.from}-${band.to}`}
            d={arcPath(band.from, band.to, min, max)}
            fill="none"
            stroke={band.color}
            strokeWidth="14"
            strokeLinecap="butt"
          />
        ))}
        <line
          x1="100"
          y1="100"
          x2="100"
          y2="38"
          stroke="#0f172a"
          strokeWidth="3"
          strokeLinecap="round"
          style={{
            transformBox: "view-box",
            transformOrigin: "100px 100px",
            transform: `rotate(${needle.degrees}deg)`,
            transition: "transform 200ms ease",
          }}
        />
        <circle cx="100" cy="100" r="5" fill="#0f172a" />
      </svg>
      <figcaption className="text-sm font-semibold text-slate-900">
        {label}
        {value != null && Number.isFinite(value) ? (
          <span className="mt-0.5 block font-normal text-slate-500">
            {caption} {value.toFixed(caption === "FIB-4" ? 2 : 1)}
          </span>
        ) : null}
      </figcaption>
    </figure>
  );
}

function Field({
  label,
  value,
  onChange,
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
}) {
  const id = label.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return (
    <label htmlFor={id} className="block text-sm font-medium text-slate-800">
      {label}
      <input
        id={id}
        inputMode="decimal"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-base text-slate-900 outline-none focus:border-slate-500"
      />
      {hint ? <span className="mt-1 block text-xs font-normal text-slate-500">{hint}</span> : null}
    </label>
  );
}

function Result({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-slate-200 p-3">
      <dt className="text-xs uppercase tracking-wide text-slate-500">{label}</dt>
      <dd className="mt-1 text-lg font-semibold text-slate-900">{value}</dd>
    </div>
  );
}
