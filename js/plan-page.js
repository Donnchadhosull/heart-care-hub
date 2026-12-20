// Makes the recovery plan on this device. Nothing that is ticked is sent or stored, and it is gone when the page closes.
import { fixLinks, siteUrl } from './lib/base.js';
import { el } from './lib/basket.js';
import { planHtml } from './lib/plan.js';
import { isDate } from './lib/units.js';
let data; const load = () => (data ??= fetch(siteUrl('/recover/data.json')).then((r) => r.json()).catch((e) => { data = undefined; throw e; }));
const main = document.querySelector('main'), form = document.querySelector('form[data-plan]'), now = new Date(), today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
let box = null;
const close = () => { if (!box) return; box.remove(); box = null; for (const x of main.children) x.classList.remove('away'); document.body.classList.remove('planpage'); form.scrollIntoView(); form.querySelector('button:last-of-type').focus({ preventScroll: true }); };
const problem = (list, title) => { form.querySelector('.errors')?.remove(); const e = el('div', { className: 'errors', tabIndex: -1, attrs: { role: 'alert' } }, el('b', { textContent: title }), el('ul', {}, ...list.map((t) => el('li', { textContent: t })))); form.prepend(e); e.focus(); };
form.addEventListener('focusin', () => load().catch(() => {}), { once: true });
form.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  let d; try { d = await load(); } catch { return problem([form.dataset.plan], ''); }
  const f = new FormData(form), one = (n) => (isDate(String(f.get(n) ?? '')) ? f.get(n) : ''), known = d.plan.form.filter((x) => x.options);
  const a = { tags: known.flatMap((x) => f.getAll(x.name).filter((v) => x.options.some((o) => o.id === v))), procedureDate: one('procedureDate'), dischargeDate: one('dischargeDate') };
  if (!a.tags.some((x) => ['hf', 'surgery', 'cath', 'unsure'].includes(x))) return problem([d.R.noPath], d.fix);
  form.querySelector('.errors')?.remove();
  const body = el('div', { className: 'planout' }); body.innerHTML = `${a.tags.includes('unsure') ? d.unsure : ''}${planHtml(d, a, today)}`; fixLinks(body);
  const change = () => el('button', { type: 'button', className: 'btn ghost', textContent: d.R.change, onclick: () => history.back() });
  box = el('div', { id: 'your-plan' }, el('h1', { textContent: d.R.planTitle, tabIndex: -1 }), el('p', { className: 'lead', textContent: d.R.planLead }), el('div', { className: 'actions noprint' }, el('button', { type: 'button', className: 'btn', textContent: d.R.print, onclick: () => print() }), change()), body,
    el('div', { className: 'paper' }, ...d.paper.map((x) => el('p', { className: 'wline' }, el('span', { textContent: x })))), el('p', { className: 'noprint' }, change()));
  for (const x of main.children) x.classList.add('away');
  main.append(box); document.body.classList.add('planpage'); history.pushState({ plan: true }, '', '#your-plan'); scrollTo(0, 0); box.querySelector('h1').focus({ preventScroll: true });
});
addEventListener('popstate', close);
