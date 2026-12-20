// Shows the exact reading when a pointer is near a point. The table holds the same facts for everyone else.
for (const w of document.querySelectorAll('[data-chart] .plotwrap')) {
  const tip = Object.assign(document.createElement('div'), { className: 'tip', hidden: true }); w.append(tip);
  const show = (e) => { const c = e.target.closest?.('.hit'); if (!c) { tip.hidden = true; return; } tip.textContent = c.dataset.t; tip.hidden = false; const x = (c.dataset.x / 100) * w.clientWidth; tip.style.left = `${Math.max(0, Math.min(w.clientWidth - tip.offsetWidth, x - tip.offsetWidth / 2))}px`; tip.style.top = `${Math.max(0, (c.dataset.y / 100) * w.clientHeight - tip.offsetHeight - 14)}px`; };
  w.addEventListener('pointermove', show); w.addEventListener('pointerdown', show); w.addEventListener('pointerleave', () => (tip.hidden = true));
}
