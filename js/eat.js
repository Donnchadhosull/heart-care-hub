// Tap foods, see the salt, swap. Everything stays on this page and is gone when it closes.
import { siteUrl } from './lib/base.js';
import { el, fill, strings } from './lib/basket.js';
const { E, foods } = strings(), $ = (q) => document.querySelector(q), $$ = (q) => [...document.querySelectorAll(q)], by = new Map(foods.map((f) => [f.id, f])), n0 = (n) => n.toLocaleString('en-US');
const picked = new Map(); let goal = 2300;
const buttons = new Map($$('.food').map((b) => [b.dataset.id, b]));

const groups = $('[data-groups]'); groups.hidden = false;
const show = (g) => { for (const li of $$('[data-in]')) { const f = by.get(li.firstElementChild.dataset.id); li.hidden = g === 'low' ? f.level !== 'low' : !f.groups.includes(g); } };
groups.addEventListener('change', (e) => show(e.target.value)); show(groups.querySelector(':checked').value);

const say = (...x) => $('[data-last]').replaceChildren(...x);
const swapTo = (f, focus) => { const s = f.swap, n = picked.get(f.id) ?? 1; picked.delete(f.id); picked.set(s.id, (picked.get(s.id) ?? 0) + n); draw(); say(fill(E.swapped, { n: n0((f.mg - s.mg) * n) })); if (focus) ($(`[data-row="${s.id}"] button`) ?? $('#pk'))?.focus(); };
const swapBtn = (f, focus) => (f.swap.url ? el('a', { className: 'btn sm', href: siteUrl(f.swap.url), textContent: E.recipe }) : el('button', { type: 'button', className: 'btn sm', textContent: E.swap, onclick: () => { const s = f.swap.id; swapTo(f, focus); if (!focus) buttons.get(s)?.focus({ preventScroll: true }); } }));
const low = (s) => s.replace(/^([A-Z])(?![A-Z])/, (m) => m.toLowerCase());
/** After a tap: the amount, then the swap, or a tip when it is already a low choice. */
const tell = (f) => say(el('span', {}, el('b', { textContent: fill(E.last, { x: f.name, n: n0(f.mg) }) }), ` ${f.swap ? fill(E.tryIt, { x: low(f.swap.name), n: n0(f.swap.mg) }) : `${f.level === 'low' ? `${E.good} ` : ''}${f.tip}`}`), f.swap ? swapBtn(f, false) : '');
function draw() {
  const list = [...picked].map(([id, n]) => ({ f: by.get(id), n })), sum = list.reduce((a, x) => a + x.f.mg * x.n, 0), pct = Math.round((sum / goal) * 100);
  for (const [id, b] of buttons) b.setAttribute('aria-pressed', String(picked.has(id)));
  $('[data-tray]').hidden = $('[data-picks]').hidden = !list.length;
  $('[data-sum]').replaceChildren(`${E.total}: `, el('b', { textContent: `${n0(sum)} mg` }));
  const bar = el('span', { className: `bar${pct > 100 ? ' over' : ''}`, attrs: { 'aria-hidden': 'true' } }, el('i')); bar.firstChild.style.width = `${Math.min(100, pct)}%`;
  $('[data-total]').replaceChildren(`${n0(sum)} mg`, el('small', { textContent: ` ${fill(E.of, { n: pct, g: n0(goal) })}` }), bar);
  $('[data-over]').hidden = pct <= 100;
  $('[data-list]').replaceChildren(...list.map(({ f, n }) => {
    const step = (d, label, text) => el('button', { type: 'button', textContent: text, attrs: { 'aria-label': fill(label, { x: f.name }), 'data-step': d }, onclick: () => { if (n + d > 0) picked.set(f.id, n + d); else picked.delete(f.id); draw(); ($(`[data-row="${f.id}"] [data-step="${d}"]`) ?? $('#eat')).focus?.(); } });
    return el('li', { attrs: { 'data-row': f.id } }, el('img', { src: buttons.get(f.id).querySelector('img').src, alt: '', width: 40, height: 40, className: 'pic' }), el('span', { className: 'fn' }, el('b', { textContent: f.name }), el('small', { textContent: `${f.portion}. ${n0(f.mg * n)} mg` })),
      el('span', { className: 'stepper' }, step(-1, n > 1 ? E.one : E.remove, '−'), el('output', { textContent: n }), step(1, E.more, '+')),
      el('span', { className: 'hint' }, f.swap ? `${fill(E.tryIt, { x: low(f.swap.name), n: n0(f.swap.mg) })} ` : '', f.swap ? swapBtn(f, true) : '', ` ${f.tip}`));
  }));
}
for (const [id, b] of buttons) b.addEventListener('click', () => { if (picked.has(id)) { picked.delete(id); draw(); say(''); } else { picked.set(id, 1); draw(); tell(by.get(id)); } });
$('[data-goal]').addEventListener('change', (e) => { goal = Number(e.target.value); draw(); });
$('[data-clear]').addEventListener('click', () => { picked.clear(); draw(); $('#eat').scrollIntoView(); buttons.get([...buttons.keys()].find((k) => !buttons.get(k).parentElement.hidden))?.focus({ preventScroll: true }); });
draw();
