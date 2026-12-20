// Shows urgent help the moment a warning sign is ticked: no save, no network, no waiting.
const $ = (q) => document.querySelector(q), panel = $('#nowpanel');
for (const b of document.querySelectorAll('input[name=em]')) b.addEventListener('change', () => { const on = $('input[name=em]:checked')?.value === 'yes'; panel.hidden = !on; if (on) { panel.focus(); panel.scrollIntoView({ block: 'center' }); } });
for (const f of document.querySelectorAll('form[data-once]')) f.addEventListener('submit', () => setTimeout(() => { for (const b of f.querySelectorAll('button')) b.disabled = true; }));
addEventListener('pageshow', () => { for (const b of document.querySelectorAll('form[data-once] button')) b.disabled = false; });
