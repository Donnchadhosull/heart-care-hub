// Grocery picks for this tab only. Never a goal, a symptom or anything else about the person.
const KEY = 'hch-groceries', empty = () => ({ meals: [], extra: [], done: [] });
export function read() { try { return { ...empty(), ...JSON.parse(sessionStorage.getItem(KEY) ?? '{}') }; } catch { return empty(); } }
export function write(b) { try { sessionStorage.setItem(KEY, JSON.stringify(b)); } catch { /* private mode: the list lasts until the page changes */ } dispatchEvent(new Event('basket')); }
export const addMeal = (r, p, s = []) => { const b = read(), same = b.meals.find((m) => m.r === r && String(m.s ?? []) === String(s)); if (same) same.p += p; else b.meals.push({ r, p, s }); write(b); };
export const removeMeal = (i) => { const b = read(); b.meals.splice(i, 1); write(b); };
export const strings = () => JSON.parse(document.querySelector('#strings').textContent);
export const fill = (s, v) => s.replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m));
export const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); for (const [k, v] of Object.entries(props.attrs ?? {})) e.setAttribute(k, v); e.append(...kids.filter((x) => x !== null && x !== undefined && x !== '')); return e; };
