// Food arithmetic shared by the server, the browser and the tests. Unknown is never zero.
const FR = [[0, ''], [1 / 8, '1/8'], [1 / 4, '1/4'], [1 / 3, '1/3'], [3 / 8, '3/8'], [1 / 2, '1/2'], [5 / 8, '5/8'], [2 / 3, '2/3'], [3 / 4, '3/4'], [7 / 8, '7/8'], [1, '']];
/** 1.5 -> "1 1/2". Rounds to a kitchen measure. */
export function qty(n) {
  if (n === null || n === undefined) return '';
  let w = Math.floor(n + 1e-6); const f = n - w;
  let best = FR[0]; for (const x of FR) if (Math.abs(x[0] - f) < Math.abs(best[0] - f)) best = x;
  if (best[0] === 1) w++;
  if (!w && !best[1]) return '1/8';
  return [w || '', best[1]].filter(Boolean).join(' ');
}
export const choose = (ing, swapped) => (swapped && ing.swap ? { ...ing, ...ing.swap, note: ing.note } : ing);
/** Ingredients for the number of portions, with nutrition for ONE portion. `swaps` is a list of ingredient positions. */
export function recipeTotals(recipe, foods, portions = recipe.serves, swaps = []) {
  const k = portions / recipe.serves, lines = [], sum = { na: 0, k: 0, kcal: 0, protein: 0 }, unknown = [];
  recipe.ingredients.forEach((raw, i) => {
    const x = choose(raw, swaps.includes(i)), f = foods[x.f];
    const na = f.na === null || f.na === undefined ? null : (f.na * x.g * k) / 100;
    if (na === null) unknown.push(f.name);
    for (const key of Object.keys(sum)) if (f[key] !== null && f[key] !== undefined) sum[key] += (f[key] * x.g) / 100 / recipe.serves;
    lines.push({ i, f: x.f, name: f.name, note: x.note ?? '', q: x.q === null ? null : x.q * k, u: x.u, g: x.g * k, na, per100: f.na ?? null, swap: raw.swap ? raw.swap.f : null, swapped: swaps.includes(i) });
  });
  const allergens = [...new Set(lines.flatMap((l) => foods[l.f].allergens ?? []))];
  return { lines, portion: { na: Math.round(sum.na), k: Math.round(sum.k), kcal: Math.round(sum.kcal), protein: Math.round(sum.protein) }, partial: unknown.length > 0, unknown, allergens };
}
/** Joins picked meals and typed items into one list by food. Amounts in different units are shown side by side, never converted. */
export function shoppingList(basket, recipes, foods) {
  const by = new Map();
  for (const b of basket.meals) {
    const r = recipes.find((x) => x.id === b.r); if (!r) continue;
    for (const l of recipeTotals(r, foods, b.p, b.s ?? []).lines) {
      if (foods[l.f].aisle === 'none') continue;
      const e = by.get(l.f) ?? { f: l.f, name: l.name, aisle: foods[l.f].aisle, amounts: new Map(), from: new Set() };
      const unit = l.u.replace(/\s*\(.*\)/, '').trim(); e.amounts.set(unit, (e.amounts.get(unit) ?? 0) + (l.q ?? 0)); e.from.add(r.title); by.set(l.f, e);
    }
  }
  const items = [...by.values()].map((e) => ({ id: e.f, name: e.name, aisle: e.aisle, amount: [...e.amounts].map(([u, q]) => `${qty(q)} ${u}`.trim()).join(' + '), from: [...e.from] }));
  return items.concat(basket.extra.map((x) => ({ id: `x:${x}`, name: x, aisle: 'other', amount: '', from: [] })));
}
/**
 * Compare a portion of A with the same amount of B.
 * Grams are used only when both packages give grams. Volume is never turned into weight.
 */
export function comparePackages(a, b, eaten) {
  if (a.sodium === null || b.sodium === null || !eaten) return null;
  const grams = a.grams && b.grams ? a.grams * eaten : null;
  const pa = a.sodium * eaten, pb = grams ? (b.sodium / b.grams) * grams : b.sodium * eaten;
  return { basis: grams ? 'grams' : 'servings', grams, a: pa, b: pb, diff: Math.round(Math.abs(pa - pb)), lower: Math.round(pa) === Math.round(pb) ? null : pa < pb ? 'a' : 'b' };
}
/** Reads the three numbers out of photo text. Returns null for anything it did not clearly find. */
export function parseLabel(text) {
  const s = text.replace(/\r/g, '').replace(/[|]/g, ' ').replace(/(\d)\s*,\s*(\d{3})/g, '$1$2');
  const num = (m) => { if (!m) return null; const n = Number(m[1].replace(/[oO]/g, '0').replace(/[lI]/g, '1')); return Number.isFinite(n) ? n : null; };
  const sodium = num(/sod[il1]um\D{0,6}([\dOolI]{1,5})\s*m\s*[g9]/i.exec(s));
  const per = num(/(?:about\s+)?([\d.]+)\s+servings?\s+per/i.exec(s)) ?? num(/servings?\s+per\s+(?:container|package)\D{0,12}([\d.]+)/i.exec(s));
  const grams = num(/serving\s+size[^\n]*?\(?\s*(\d{1,4})\s*g\b/i.exec(s)) ?? num(/\((\d{1,4})\s*g\)/i.exec(s));
  return { sodium: sodium !== null && sodium <= 10000 ? sodium : null, servings: per && per <= 200 ? per : null, grams: grams || null };
}
/** USDA product facts to one serving. Never turns mL into grams and never fills in a missing number. */
export function fdcServing(d) {
  const label = d.labelNutrients?.sodium?.value, unit = String(d.servingSizeUnit ?? '').toLowerCase(), size = d.servingSize ?? null;
  const grams = size && ['g', 'grm'].includes(unit) ? size : null;
  const hit = (d.foodNutrients ?? []).find((n) => (n.nutrient?.number ?? n.nutrientNumber) === '307' || (n.nutrient?.id ?? n.nutrientId) === 1093);
  const per100 = hit ? (hit.amount ?? hit.value ?? null) : null;
  if (typeof label === 'number') return { sodium: Math.round(label), basis: 'label', grams, per100 };
  if (per100 !== null && grams) return { sodium: Math.round((per100 * grams) / 100), basis: 'per100', grams, per100 };
  return { sodium: null, basis: per100 !== null ? 'no-grams' : 'missing', grams, per100 };
}
/** 8 to 14 digits with a correct check digit. */
export function validUpc(code) {
  if (!/^\d{8}$|^\d{12,14}$/.test(code)) return false;
  const d = [...code].reverse().map(Number); let s = 0; for (let i = 1; i < d.length; i++) s += d[i] * (i % 2 ? 3 : 1);
  return (10 - (s % 10)) % 10 === d[0];
}
