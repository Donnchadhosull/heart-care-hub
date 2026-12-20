// Only in the copy made of plain files: the state picker opens that state's page.
for (const f of document.querySelectorAll('[data-action="/support/states"]')) f.addEventListener('submit', (e) => { e.preventDefault(); location.href = `${document.documentElement.dataset.root}support/states-${new FormData(f).get('live') || 'other'}.html`; });
// A search with no scripts would put the words in the address, so the form only works through js/search.js.
for (const f of document.querySelectorAll('[data-action]')) if (f.dataset.action !== '/support/states') f.addEventListener('submit', (e) => e.preventDefault());
