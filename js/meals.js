import { siteUrl } from './lib/base.js';
import { addMeal, fill, read, strings } from './lib/basket.js';
import { recipeTotals } from './lib/food.js';
const S = strings(), $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const { foods, recipes } = await fetch(siteUrl('/food/data.json')).then((r) => r.json());
const by = Object.fromEntries(recipes.map((r) => [r.id, r])), one = (id) => recipeTotals(by[id], foods).portion;
const goal = () => { const n = Number($('#goal')?.value); return n > 0 ? n : null; };

const bar = $('[data-basket]'), count = () => { const b = read(), n = b.meals.length + b.extra.length; bar.hidden = !n; $('a', bar).textContent = `${S.listLink}: ${fill(S.listCount, { n })}`; };
count(); addEventListener('basket', count);

const chips = $('[data-filter]'); chips.hidden = false;
const world = ['mexican', 'latin', 'southern', 'asian', 'south-asian', 'caribbean', 'mediterranean', 'italian'];
chips.addEventListener('change', (e) => {
  const tag = e.target.value;
  for (const li of $$('[data-tags]')) { const t = li.dataset.tags.split(' '); li.hidden = !(tag === 'all' || t.includes(tag) || (tag === 'world' && world.some((w) => t.includes(w)))); }
  for (const s of $$('[data-meal]')) s.hidden = !$$('li:not([hidden])', s).length;
});

for (const day of $$('.day')) {
  const ids = () => $$('select', day).map((s) => s.value);
  const total = () => {
    const p = ids().map(one), n = p.reduce((a, x) => a + x.na, 0), g = goal();
    $('[data-total]', day).textContent = fill(S.perDay, { n });
    $('[data-sum]', day).textContent = `${fill(S.perDay, { n })}. ${fill(S.plusProtein, { k: p.reduce((a, x) => a + x.kcal, 0), p: p.reduce((a, x) => a + x.protein, 0) })}.${g ? ` ${fill(S.ofGoal, { n: Math.round((n / g) * 100) })}.` : ''}`;
  };
  for (const s of $$('select', day)) {
    s.closest('label').hidden = false;
    s.addEventListener('change', () => { const li = s.closest('li'), a = $('a', li); a.textContent = by[s.value].title; a.href = siteUrl(`/food/recipes/${s.value}`); $('[data-mg]', li).textContent = `${one(s.value).na} mg`; total(); });
  }
  const add = $('[data-addday]', day); add.hidden = false;
  add.addEventListener('click', () => { for (const id of ids()) addMeal(id, 1); add.textContent = S.added; setTimeout(() => (add.textContent = S.weekAdd), 2000); });
  $('#goal')?.addEventListener('input', total);
}
