export type Fib4Category =
  | "Low risk"
  | "Indeterminate"
  | "High risk of advanced fibrosis";

export type Sex = "male" | "female";

export type AlcoholRiskLevel = "None" | "Low" | "Medium" | "High" | "Very high";

function positive(value: number): boolean {
  return Number.isFinite(value) && value > 0;
}

/** 1 UK unit = 8 g of alcohol. */
export function unitsUK(volumeMl: number, abvPercent: number): number | null {
  if (!positive(volumeMl) || !positive(abvPercent)) return null;
  return (volumeMl * abvPercent) / 1000;
}

export function gramsAlcohol(volumeMl: number, abvPercent: number): number | null {
  if (!positive(volumeMl) || !positive(abvPercent)) return null;
  return volumeMl * (abvPercent / 100) * 0.789;
}

/** WHO / India standard drink = 10 g of alcohol. */
export function standardDrinks10g(grams: number): number | null {
  if (!positive(grams)) return null;
  return grams / 10;
}

export function dailyGrams(gramsPerDrink: number, drinksPerDay: number): number | null {
  if (!positive(gramsPerDrink) || !positive(drinksPerDay)) return null;
  return gramsPerDrink * drinksPerDay;
}

export function lifetimeKg(gramsPerDay: number, yearsDrinking: number): number | null {
  if (!positive(gramsPerDay) || !positive(yearsDrinking)) return null;
  return (gramsPerDay * 365 * yearsDrinking) / 1000;
}

/**
 * FIB-4. AST and ALT in U/L, platelets in ×10⁹/L.
 * Returns null when any input is empty, zero, negative, or non-finite.
 */
export function fib4(
  age: number,
  ast: number,
  alt: number,
  plateletsE9L: number,
): number | null {
  if (!positive(age) || !positive(ast) || !positive(alt) || !positive(plateletsE9L)) {
    return null;
  }
  const denominator = plateletsE9L * Math.sqrt(alt);
  if (!positive(denominator)) return null;
  return (age * ast) / denominator;
}

/**
 * WHO drinking risk from grams of pure alcohol per day.
 * Male: 0 None, 1–40 Low, 41–60 Medium, 61–100 High, above 100 Very high.
 * Female: 0 None, 1–20 Low, 21–40 Medium, 41–60 High, above 60 Very high.
 */
export function alcoholRiskLevel(gramsPerDay: number, sex: Sex): AlcoholRiskLevel | null {
  if (!Number.isFinite(gramsPerDay) || gramsPerDay < 0) return null;
  const cuts = sex === "female" ? [20, 40, 60] : [40, 60, 100];
  if (gramsPerDay === 0) return "None";
  if (gramsPerDay <= cuts[0]) return "Low";
  if (gramsPerDay <= cuts[1]) return "Medium";
  if (gramsPerDay <= cuts[2]) return "High";
  return "Very high";
}

export function interpretFib4(age: number, score: number): Fib4Category | null {
  if (!positive(age) || !Number.isFinite(score) || score <= 0) return null;
  const lowCutoff = age >= 65 ? 2.0 : 1.3;
  if (score < lowCutoff) return "Low risk";
  if (score <= 2.67) return "Indeterminate";
  return "High risk of advanced fibrosis";
}
