import { siteUrl } from './lib/base.js';
import { el, fill, read, removeMeal, strings, write } from './lib/basket.js';
import { shoppingList } from './lib/food.js';
const S = strings(), $ = (q) => document.querySelector(q), { foods, recipes } = await fetch(siteUrl('/food/data.json')).then((r) => r.json());
let items = [];
// Short grocery words for a store search. Nothing about portions, goals or health.
const word = (n) => n.split(',')[0].replace(/\(.*\)/, '').replace(/^(fresh|cooked|canned|plain|large|6-inch|boneless) /, '').trim();
function draw() {
  const b = read(); items = shoppingList(b, recipes, foods);
  $('#listacts').hidden = !items.length; $('#extra').hidden = false;
  const box = $('#list');
  if (!items.length) box.replaceChildren(el('p', {}, `${S.listEmpty} `, el('a', { href: siteUrl('/food/meals'), textContent: S.mealsTitle })));
  else {
    const groups = Object.entries(S.aisles).map(([k, label]) => [label, items.filter((i) => i.aisle === k)]).filter(([, x]) => x.length);
    box.replaceChildren(el('ul', { className: 'recs noprint' }, ...b.meals.map((m, i) => { const r = recipes.find((x) => x.id === m.r); return el('li', {}, el('p', {}, el('a', { href: siteUrl(`/food/recipes/${r.id}`), textContent: r.title }), ` ${S.portions}: ${m.p}`), el('span', { className: 'acts' }, el('button', { type: 'button', textContent: S.remove, attrs: { 'aria-label': `${S.remove}: ${r.title}` }, onclick: () => { removeMeal(i); } }))); })),
      ...groups.flatMap(([label, xs]) => [el('h3', { textContent: label }), el('ul', { className: 'shop' }, ...xs.map((x) => { const on = b.done.includes(x.id); return el('li', { className: on ? 'ticked' : '' }, el('label', {}, el('input', { type: 'checkbox', checked: on, onchange: (e) => { const n = read(); n.done = e.target.checked ? [...n.done, x.id] : n.done.filter((d) => d !== x.id); write(n); } }), el('span', {}, el('b', { textContent: x.name }), x.amount ? ` ${x.amount}` : '')), x.id.startsWith('x:') ? el('button', { type: 'button', className: 'btn ghost sm', textContent: '×', attrs: { 'aria-label': `${S.remove}: ${x.name}` }, onclick: () => { const n = read(); n.extra = n.extra.filter((y) => `x:${y}` !== x.id); write(n); } }) : ''); }))]));
  }
  for (const q of document.querySelectorAll('[data-add]')) q.setAttribute('aria-pressed', String(b.extra.includes(q.dataset.add)));
  store();
}
$('[data-quick]').hidden = false;
for (const q of document.querySelectorAll('[data-add]')) q.addEventListener('click', () => { const b = read(), v = q.dataset.add; b.extra = b.extra.includes(v) ? b.extra.filter((x) => x !== v) : [...b.extra, v]; write(b); });
$('#extra').addEventListener('submit', (e) => { e.preventDefault(); const v = $('#x').value.trim(); if (!v) return; const b = read(); if (!b.extra.includes(v)) b.extra.push(v); write(b); $('#x').value = ''; });
$('#clear').addEventListener('click', () => write({ meals: [], extra: [], done: [] }));
const text = () => [S.listTitle, ...items.map((i) => `- ${i.name}${i.amount ? `: ${i.amount}` : ''}`)].join('\n');
$('#copy').addEventListener('click', async () => { try { await navigator.clipboard.writeText(text()); $('#copied').textContent = S.copied; } catch { $('#copied').replaceChildren(el('textarea', { value: text(), rows: 8, readOnly: true })); $('#copied textarea').select(); } });
function store() {
  const s = S.stores.find((x) => x.id === $('#store').value); if (!s) return;
  const words = items.length ? [...new Set(items.filter((i) => i.aisle !== 'spices' || items.length < 12).map((i) => word(i.name)))] : ['low sodium soup', 'no salt added beans', 'unsalted nuts'];
  const link = (href, t) => el('a', { href, className: 'out', rel: 'noopener noreferrer', target: '_blank', textContent: t });
  $('#storeout').replaceChildren(el('p', {}, link(s.locator, fill(S.locator, { x: s.name })), ` ${s.where}`), ...(s.search ? [el('h3', { textContent: fill(S.searchAt, { x: s.name }) }), el('ul', { className: 'plain' }, ...words.map((w) => el('li', {}, link(s.search.replace('{q}', encodeURIComponent(w)), w))))] : [el('p', { textContent: S.noSearch })]));
}
$('#st').addEventListener('change', (e) => { const st = e.target.value, pick = S.stores.filter((s) => !s.states || !st || s.states.includes(st)); const far = (x) => (x.states ? 1 : 0); pick.sort((a, b) => (st ? far(b) - far(a) : far(a) - far(b))); $('#store').replaceChildren(...pick.map((s) => el('option', { value: s.id, textContent: s.name }))); store(); });
$('#store').addEventListener('change', store);
$('#zip').addEventListener('input', (e) => { const z = /^\d{5}$/.test(e.target.value) ? e.target.value : ''; for (const a of document.querySelectorAll('#finders a')) a.href = z && a.dataset.zip ? a.dataset.zip.replace('{zip}', z) : a.dataset.plain; });
addEventListener('basket', draw); draw();
