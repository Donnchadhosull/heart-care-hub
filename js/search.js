// Search as you type. The index is downloaded once and the words stay on this device.
import { siteUrl } from './lib/base.js';
import { isUrgent, search } from './lib/search.js';
const input = document.querySelector('#q'), out = document.querySelector('#results'), form = input?.closest('form');
const S = JSON.parse(document.querySelector('#strings')?.textContent ?? 'null') ?? {};
let index; const load = () => (index ??= fetch(siteUrl('/search-index.json')).then((r) => r.json()).catch(() => { index = undefined; }));
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
async function run() {
  const q = input.value.trim(); if (q.length < 2) { out.replaceChildren(); return; }
  const i = await load(); if (!i || q !== input.value.trim()) return;
  const hits = search(i.docs, i.syn, q, 8), box = [];
  if (isUrgent(q, i.syn)) box.push(el('div', { className: 'callbox urgent' }, el('h2', { textContent: S.urgentTitle ?? 'Is this happening now?' }), el('p', {}, el('a', { className: 'btn red', href: 'tel:911', textContent: S.call ?? 'Call 911' }), ' ', el('a', { className: 'btn ghost', href: siteUrl('/urgent'), textContent: S.help ?? 'When to get help' }))));
  if (hits.length) box.push(el('ul', { className: 'rows' }, ...hits.map((d) => el('li', {}, el('a', { href: siteUrl(d.u) }, el('span', { className: 'lb' }, el('b', { textContent: d.t }), el('small', { textContent: d.q })))))));
  else box.push(el('p', { textContent: S.none ?? 'Nothing matched. Try one simple word.' }));
  out.replaceChildren(...box);
}
input?.addEventListener('focus', load, { once: true }); input?.addEventListener('input', run);
form?.addEventListener('submit', (e) => { e.preventDefault(); run(); });
