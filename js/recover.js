// Show only the questions that fit what was ticked. Without JavaScript every question stays visible.
for (const form of document.querySelectorAll('.planform')) {
  const sync = () => { const on = new Set([...form.querySelectorAll('[name=path]:checked')].map((x) => x.value)); for (const f of form.querySelectorAll('[data-for]')) { f.hidden = !on.has(f.dataset.for); f.disabled = f.hidden; } };
  form.addEventListener('change', sync); sync();
}
