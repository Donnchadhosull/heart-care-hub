// All sums happen here, on the person's device.
import { siteUrl } from './lib/base.js';
import { el, fill, strings } from './lib/basket.js';
import { comparePackages, parseLabel, validUpc } from './lib/food.js';
import { labelTotals, parseNumber, round } from './lib/units.js';
const S = strings(), $ = (q) => document.querySelector(q), form = $('#label');
const read = (k) => { const v = (n) => $(`#${k}-${n}`).value.trim(); return { name: v('name'), sodium: parseNumber(v('sodium')), servings: parseNumber(v('servings')), grams: parseNumber(v('grams')) }; };
const set = (k, v) => { for (const [n, x] of Object.entries(v)) if (x !== null && x !== undefined) $(`#${k}-${n}`).value = x; };
const n0 = (x) => Math.round(x).toLocaleString('en-US');
const flagsFor = (p, portion, goal) => [p.sodium !== null && p.sodium <= 140 ? S.flags.low : '', p.sodium !== null && Math.round((p.sodium / 2300) * 100) >= 20 ? S.flags.high : '', goal && portion > goal ? S.flags.above : '', p.sodium === null ? S.flags.check : ''].filter(Boolean);
function draw() {
  const a = read('a'), b = read('b'), whole = $('#whole').checked, goal = parseNumber($('#goal').value);
  $('#eaten').disabled = whole; const eaten = whole ? a.servings : parseNumber($('#eaten').value);
  const t = labelTotals({ sodiumPerServing: a.sodium, servingsPerContainer: a.servings, servingsEaten: eaten, goal }), out = $('#out');
  if (t.portion === null) out.replaceChildren(el('p', { textContent: S.resultEmpty }), ...(t.container !== null ? [el('p', { className: 'math', textContent: `${S.package}: ${a.sodium} × ${a.servings} = ${n0(t.container)} mg` })] : []));
  else out.replaceChildren(el('p', { className: 'stat' }, n0(t.portion), el('small', { textContent: ` mg. ${S.result}` })), el('p', { className: 'math', textContent: `${a.sodium} mg × ${eaten} = ${n0(t.portion)} mg` }),
    t.container !== null && t.container !== t.portion ? el('p', { className: 'math', textContent: `${S.package}: ${a.sodium} × ${a.servings} = ${n0(t.container)} mg` }) : '', el('p', { textContent: fill(S.dv, { n: t.percentDailyValue }) }),
    t.percentOfGoal !== null ? el('p', {}, el('b', { textContent: `${fill(S.ofGoal, { n: t.percentOfGoal })} (${n0(t.portion)} ÷ ${n0(goal)})` })) : '', ...flagsFor(a, t.portion, goal).map((f) => el('span', { className: 'tag', textContent: f })));
  const c = comparePackages(a, b, eaten), co = $('#cmpout');
  if (!c) return co.replaceChildren(el('p', { textContent: b.sodium === null && b.name ? `${S.b}: ${S.unknown}. ${S.flags.check}.` : S.resultEmpty }));
  const A = a.name || S.a, B = b.name || S.b;
  co.replaceChildren(el('p', { className: 'stat' }, c.lower ? fill(S.saved, { x: c.lower === 'a' ? A : B, n: n0(c.diff) }) : S.same), el('p', { className: 'math', textContent: `${A}: ${n0(c.a)} mg. ${B}: ${n0(c.b)} mg.` }),
    el('p', { className: 'small', textContent: c.basis === 'grams' ? fill(S.equalGrams, { g: round(c.grams) }) : S.equalServings }), c.lower ? el('span', { className: 'tag', textContent: `${c.lower === 'a' ? A : B}: ${S.flags.lower}` }) : '');
}
form.addEventListener('input', draw); form.addEventListener('submit', (e) => e.preventDefault()); form.addEventListener('reset', () => setTimeout(draw));
for (const b of document.querySelectorAll('[data-eat]')) b.addEventListener('click', () => { $('#whole').checked = false; $('#eaten').value = Math.max(0.5, (parseNumber($('#eaten').value) ?? 1) + Number(b.dataset.eat)); draw(); });

/* ---------- barcode ---------- */
const msg = $('#scanout'), say = (...x) => msg.replaceChildren(...x);
const full = (p) => new URL(siteUrl(p), location.href).href;
const script = (src) => new Promise((ok, no) => document.head.append(Object.assign(document.createElement('script'), { src, onload: ok, onerror: no })));
async function lookup(code) {
  code = code.replace(/\D/g, ''); $('#upc').value = code;
  if (!validUpc(code)) return say(S.badUpc);
  const r = await fetch('/api/food/upc', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code }) }).then((x) => x.json()).catch(() => ({ status: 'unavailable' }));
  if (r.status !== 'found') return say(r.status === 'not-found' ? S.notFound : r.status === 'bad' ? S.badUpc : r.status === 'limited' ? S.rateLimited : S.lookupOff);
  const p = r.product, row = (k, v) => el('div', {}, el('dt', { textContent: k }), el('dd', { textContent: v || S.unknown }));
  say(el('div', { className: 'total' }, el('h3', { textContent: S.found }), el('dl', { className: 'facts' }, row(S.name, p.name), row(S.brand, p.brand), row(S.serving, p.servingText), row(S.packageSize, p.packageSize), row(S.sodiumServing, p.sodium === null ? '' : `${p.sodium} mg`), row(S.basis, p.basis === 'label' ? S.labelBasis : p.basis === 'per100' ? S.per100Note : p.basis === 'no-grams' ? S.noGrams : S.unknown), row(S.updated, p.updated)),
    el('p', {}, el('a', { href: p.url, className: 'out', rel: 'noopener noreferrer', textContent: 'USDA FoodData Central' })), el('p', { textContent: S.foundNote }),
    el('p', { className: 'actions' }, ...['a', 'b'].map((k) => el('button', { type: 'button', className: 'btn ghost sm', textContent: `${S.use}: ${S[k]}`, onclick: () => { $(`#${k}-sodium`).value = p.sodium ?? ''; $(`#${k}-grams`).value = p.grams ?? ''; $(`#${k}-name`).value = p.name; if (k === 'b') $('#cmp').open = true; draw(); say(S.gotIt); $(`#${k}-sodium`).focus(); } })))));
}
$('#lookup')?.addEventListener('click', () => lookup($('#upc').value));
let stream, going = false;
const stop = () => { going = false; stream?.getTracks().forEach((t) => t.stop()); $('#cam').hidden = true; };
if ($('#cam')) { $('#stopcam').addEventListener('click', stop); addEventListener('pagehide', stop); }
export async function readBarcode(image) {
  if (!globalThis.ZXingWASM) { await script('/vendor/zxing.js'); ZXingWASM.prepareZXingModule({ overrides: { locateFile: () => '/vendor/zxing_reader.wasm' } }); }
  const found = await ZXingWASM.readBarcodes(image, { formats: ['EAN13', 'EAN8', 'UPCA', 'UPCE'], maxNumberOfSymbols: 1, tryHarder: true });
  return found[0]?.text ?? null;
}
$('#scan')?.addEventListener('click', async () => {
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } } });
    const v = $('#cam video'); v.srcObject = stream; $('#cam').hidden = false; await v.play(); going = true; say('');
    const cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true });
    while (going) {
      if (v.videoWidth) { cv.width = v.videoWidth; cv.height = v.videoHeight; cx.drawImage(v, 0, 0); const code = await readBarcode(cx.getImageData(0, 0, cv.width, cv.height)); if (code && going) { stop(); return lookup(code); } }
      await new Promise((r) => setTimeout(r, 250));
    }
  } catch { stop(); say(S.noCamera); }
});

/* ---------- photo of a label, read on the device ---------- */
$('#photo').addEventListener('change', async (e) => {
  const file = e.target.files[0]; if (!file) return;
  say(S.reading);
  try {
    if (!globalThis.Tesseract) await script(full('/vendor/tesseract.js'));
    const w = await Tesseract.createWorker('eng', 1, { workerPath: full('/vendor/tesseract-worker.js'), corePath: full('/vendor/core.x').replace(/\.x$/, ''), langPath: full('/vendor/lang.x').replace(/\.x$/, ''), workerBlobURL: false, cacheMethod: 'none' });
    const { data } = await w.recognize(file); await w.terminate();
    const got = parseLabel(data.text);
    if (got.sodium === null && got.servings === null) say(S.photoNone);
    else { set('a', got); $('#typed').open = true; draw(); const pct = got.sodium === null ? null : Math.round((got.sodium / 2300) * 100), L = pct === null ? null : S.lights[pct <= 5 ? 0 : pct >= 20 ? 2 : 1]; say(L ? el('p', { className: `light ${L.k}` }, el('b', { textContent: `${got.sodium} mg, ${pct}%` }), ` ${L.w}. ${L.t}`) : '', el('p', {}, el('b', { textContent: S.photoFound })), el('p', { textContent: [[S.sodiumPer, got.sodium], [S.servingsPer, got.servings], [S.sizeGrams, got.grams]].map(([k, v]) => `${k}: ${v ?? S.unknown}`).join('. ') })); }
  } catch { say(S.photoNone); }
  e.target.value = '';
});
draw();
