import { addMeal, el, fill, strings } from './lib/basket.js';
import { qty, recipeTotals } from './lib/food.js';
const S = strings(), r = S.recipe, foods = S.foods, $ = (q) => document.querySelector(q);
let portions = r.serves, swaps = [];
$('[data-tools]').hidden = false;
function draw(focus) {
  const x = recipeTotals(r, foods, portions, swaps), g = Number($('#goal')?.value);
  $('[data-na]').textContent = x.portion.na; $('[data-portions]').textContent = portions;
  $('[data-rest]').textContent = `${S.calories} ${x.portion.kcal}. ${S.protein} ${x.portion.protein} g. ${S.potassium} ${x.portion.k} mg.`;
  $('[data-goal]').textContent = g > 0 ? `${fill(S.ofGoal, { n: Math.round((x.portion.na / g) * 100) })}.${x.portion.na > g ? ` ${S.flags.above}.` : ''}` : '';
  $('[data-partial]').hidden = !x.partial;
  $('[data-allergens]').textContent = x.allergens.length ? x.allergens.join(', ') : S.noAllergens;
  $('[data-ings]').replaceChildren(...x.lines.map((l) => el('li', {}, el('p', {}, el('b', { textContent: `${qty(l.q)} ${l.u}` }), ` ${l.name}${l.note ? `, ${l.note}` : ''}`),
    l.swap ? el('span', { className: 'acts' }, el('button', { type: 'button', textContent: l.swapped ? fill(S.swapBack, { x: foods[r.ingredients[l.i].f].name }) : fill(S.swap, { x: foods[l.swap].name }), onclick: () => { swaps = l.swapped ? swaps.filter((i) => i !== l.i) : [...swaps, l.i]; draw(l.i); }, attrs: { 'data-i': l.i } })) : '')));
  $('[data-math]').replaceChildren(...x.lines.map((l) => el('tr', {}, el('th', { textContent: l.name, scope: 'row' }), ...[Math.round(l.g * 10) / 10, l.per100 ?? S.unknown, l.na === null ? S.unknown : Math.round(l.na * 10) / 10].map((v) => el('td', { className: 'num', textContent: v })))));
  if (focus !== undefined) $(`[data-i="${focus}"]`)?.focus();
}
$('[data-more]').addEventListener('click', () => { portions = Math.min(24, portions + 1); draw(); });
$('[data-less]').addEventListener('click', () => { portions = Math.max(1, portions - 1); draw(); });
$('[data-add]').addEventListener('click', (e) => { addMeal(r.id, portions, swaps); e.target.textContent = S.added; $('[data-list]').hidden = false; setTimeout(() => (e.target.textContent = S.addToList), 2000); });
$('#goal')?.addEventListener('input', () => draw());
draw();
