// Pure helpers shared by the server, the browser and the tests. No DOM, no storage.
export const KG_PER_LB = 0.45359237;

/** Parse what a person typed. Accepts "182.4" or "182,4". Returns null when it is not a plain number. */
export function parseNumber(text) {
  const s = String(text ?? '').trim().replace(/^(\d+),(\d{1,2})$/, '$1.$2');
  if (!/^\d+(\.\d+)?$/.test(s)) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}
export const toKg = (value, unit) => (unit === 'lb' ? value * KG_PER_LB : value);
export const fromKg = (kg, unit) => (unit === 'lb' ? kg / KG_PER_LB : kg);
export const round = (n, d = 1) => { const f = 10 ** d; return Math.round((n + Number.EPSILON) * f) / f; };
/** Rounded only for display. */
export const showWeight = (kg, unit) => `${round(fromKg(kg, unit), 1).toFixed(1)} ${unit}`;

/* Calendar dates as YYYY-MM-DD, compared at UTC noon so daylight saving never shifts a day. */
const at = (d) => Date.parse(`${d}T12:00:00Z`);
export const addDays = (d, n) => new Date(at(d) + n * 86400000).toISOString().slice(0, 10);
export const daysBetween = (a, b) => Math.round((at(b) - at(a)) / 86400000);
export const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s ?? '') && !Number.isNaN(at(s)) && new Date(at(s)).toISOString().slice(0, 10) === s;

/**
 * Food label arithmetic. null means "unknown" and is never treated as zero.
 * @param {{ sodiumPerServing: number | null, servingsPerContainer?: number | null, servingsEaten?: number | null, goal?: number | null }} x
 */
export function labelTotals({ sodiumPerServing, servingsPerContainer = null, servingsEaten = null, goal = null }) {
  const s = sodiumPerServing ?? null;
  const portion = s === null || servingsEaten === null ? null : s * servingsEaten;
  return {
    portion,
    container: s === null || servingsPerContainer === null ? null : s * servingsPerContainer,
    percentDailyValue: portion === null ? null : Math.round((portion / 2300) * 100),
    percentOfGoal: portion === null || !goal ? null : Math.round((portion / goal) * 100),
  };
}
/** Add up sodium. Unknown items stay unknown and make the result partial. */
export function sumSodium(items) {
  let known = 0, unknown = 0;
  for (const v of items) { if (v === null || v === undefined || Number.isNaN(v)) unknown++; else known += v; }
  return { known: Math.round(known), unknown, partial: unknown > 0 };
}
/** Per-100-g value to a portion in grams. Returns null for a missing value or weight. Never guesses grams from mL. */
export const per100gToPortion = (per100g, grams) => (per100g == null || grams == null ? null : (per100g * grams) / 100);
