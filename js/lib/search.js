// One search used by the browser and by the server fallback. Words never leave the device when JavaScript is on.
const clean = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const stop = new Set('a an and the is are i my me to of for in on do does can what how when why should with have had it be or was will if'.split(' '));
/** True when b is within k single-letter edits of a (swapped neighbors count as one). */
export function near(a, b, k) {
  if (Math.abs(a.length - b.length) > k) return false;
  let pp = [], p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const c = [i];
    for (let j = 1; j <= b.length; j++) {
      c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], pp[j - 2] + 1);
    }
    pp = p; p = c;
  }
  return p[b.length] <= k;
}
export function isUrgent(query, syn) { const q = ` ${clean(query)} `; return syn.urgent.some((u) => q.includes(` ${clean(u)} `)); }
export function search(docs, syn, query, limit = 12) {
  const base = clean(query); if (!base) return [];
  const joined = base.replace(/ /g, ''), words = base.split(' ').filter((w) => !stop.has(w));
  const terms = words.map((w) => ({ w, also: (syn.words[w] ?? '').split(' ').filter(Boolean) }));
  if (syn.words[joined] && words.length > 1) terms.push({ w: joined, also: syn.words[joined].split(' ') });
  const out = [];
  for (const d of docs) {
    const t = clean(d.t), q = clean(d.q), k = clean(d.k), tw = t.split(' '), qw = q.split(' '), all = [...new Set(`${t} ${q} ${k}`.split(' '))];
    let score = 0, hits = 0;
    if (` ${t} ${q} ${k} `.includes(` ${base} `)) score += 8;
    for (const { w, also } of terms) {
      let s = 0;
      for (const x of all) {
        const where = tw.includes(x) ? 3 : qw.includes(x) ? 2.5 : 2;
        if (x === w) s = Math.max(s, where + 3);
        else if (w.length > 2 && x.startsWith(w)) s = Math.max(s, where + 1.5);
        else if (also.includes(x)) s = Math.max(s, where + 1);
        else if (w.length > 3 && x.length > 3 && near(w, x, w.length > 7 ? 2 : 1)) s = Math.max(s, where);
      }
      if (s) hits++;
      score += s;
    }
    if (hits) out.push({ d, score: score * (hits / terms.length) - (d.q === 'Recipe' ? 1 : d.s === 'video' ? 4 : 0) });
  }
  return out.sort((a, b) => b.score - a.score || a.d.t.localeCompare(b.d.t)).slice(0, limit).map((x) => x.d);
}
