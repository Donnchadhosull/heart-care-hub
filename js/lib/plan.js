// Sorts reviewed sentences by what was ticked. It never infers a diagnosis or clears an activity.
// The server and the browser both use this one file, so a plan is the same wherever it is made.
import { daysBetween } from './units.js';

/** "a+b,c" means (a and b) or c. "*" means everyone. */
export const matches = (when, tags) => when === '*' || when.split(',').some((g) => g.split('+').every((x) => tags.has(x)));
export function buildPlan(plan, a, today) {
  const tags = new Set(a.tags);
  // "Both" and "not sure" get the more careful artery checks. "Not sure what I had" keeps only general steps.
  if (tags.has('both') || tags.has('unsure-vessel') || tags.has('unsure-site')) tags.add('artery');
  if (tags.has('unsure-site')) { tags.add('wrist'); tags.add('groin'); }
  if (tags.has('fontan') || tags.has('srv')) tags.add('achd');
  const items = plan.items.filter((i) => matches(i.when, tags)), order = ['do', 'check', 'avoid', 'ask', 'expect'];
  const since = a.dischargeDate ? daysBetween(a.dischargeDate, today) : null, op = a.procedureDate ? daysBetween(a.procedureDate, today) : null;
  return {
    stages: plan.stages.map((s) => ({ ...s, items: items.filter((i) => i.stage === s.id).sort((x, y) => order.indexOf(x.kind) - order.indexOf(y.kind)) })),
    conflicts: plan.conflicts.filter((c) => matches(c.when, tags)),
    caveats: Object.entries(plan.caveats).filter(([k]) => tags.has(k)).map(([id, v]) => ({ id, ...v })),
    calls: ['hf', 'surgery', 'cath'].filter((k) => tags.has(k)),
    daysHome: since !== null && since >= 0 ? since : null, notHomeYet: since !== null && since < 0, daysSinceProcedure: op !== null && op >= 0 ? op : null,
    badOrder: !!(a.procedureDate && a.dischargeDate && a.dischargeDate < a.procedureDate),
    /** Only a place marker. It never changes which steps are shown. */
    here: since === null ? null : since < 0 ? 'before' : since <= 7 ? 'first' : since <= 56 ? 'weeks' : 'longer',
    labels: plan.form.flatMap((f) => (f.options ?? []).filter((o) => a.tags.includes(o.id)).map((o) => o.label)),
  };
}
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fill = (s, v) => s.replace(/\{(\w+)\}/g, (m, k) => (k in v ? String(v[k]) : m));
/** What to do, for whom, in order. d holds the reviewed text: { plan, R, calls, phones, after, fix }. Used on screen and on paper. */
export function planHtml(d, a, today) {
  const R = d.R, p = buildPlan(d.plan, a, today), sec = (id, title, body) => `<section aria-labelledby="${id}"><h2 id="${id}">${esc(title)}</h2>${body}</section>`;
  return [
    p.badOrder ? `<div class="errors" role="alert" tabindex="-1"><b>${esc(d.fix)}</b><ul><li>${esc(R.dateOrder)}</li></ul></div>` : '',
    p.labels.length ? `<p class="chose"><b>${esc(R.selection)}:</b> ${p.labels.map(esc).join('; ')}. <span class="small">${esc(R.notDiagnosis)}</span></p>` : '',
    p.notHomeYet ? `<p>${esc(R.future)}</p>` : '',
    p.daysHome !== null ? `<p><b>${esc(fill(R.today, { n: p.daysHome }))}</b> ${p.daysSinceProcedure !== null && p.daysSinceProcedure !== p.daysHome ? esc(fill(R.todayOp, { n: p.daysSinceProcedure })) : ''} ${esc(R.dateNote)}</p>` : '',
    p.conflicts.length ? sec('cf', R.conflictTitle, p.conflicts.map((c) => `<div class="conflict"><h3>${esc(c.title)}</h3><p>${esc(c.text)}</p><p class="say"><b>${esc(R.conflictSay)}:</b> ${esc(c.say)}</p></div>`).join('')) : '',
    p.caveats.length ? sec('cv', R.caveatTitle, `<dl class="caveats">${p.caveats.map((c) => `<div><dt>${esc(c.title)}</dt><dd>${esc(c.text)} <b>${esc(R.caveatCall)}: ${esc(c.call)}.</b></dd></div>`).join('')}</dl>`) : '',
    sec('who', R.whoTitle, `${d.phones || `<p>${esc(R.whoNone)}</p>`}<p class="small">${esc(d.after)}</p>`),
    `<div class="timeline">${p.stages.map((s) => `<section class="stage ${p.here === s.id ? 'here' : ''}" aria-labelledby="st-${s.id}"><h2 id="st-${s.id}">${esc(s.label)}${p.here === s.id ? ` <span class="tag">${esc(R.here)}</span>` : ''}</h2>
<ul class="steps">${s.items.map((i) => `<li class="k-${i.kind}"><span class="kind">${esc(d.plan.kinds[i.kind])}</span><span>${esc(i.text)}${i.link ? ` <a href="${esc(i.link)}" aria-label="${esc(`${R.learnTitle}: ${i.text}`)}">${esc(R.learnTitle)}</a>` : ''}</span></li>`).join('')}</ul></section>`).join('')}</div>`,
    ...(p.calls.length ? p.calls : ['all']).map((k) => d.calls[k]),
  ].join('\n');
}
