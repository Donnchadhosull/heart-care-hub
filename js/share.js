// Share buttons. The link is always the home page.
const $ = (q) => document.querySelector(q), url = $('#shareurl').textContent, out = $('#copied'), native = $('[data-native]'), copy = $('[data-copy]');
if (navigator.share) { native.hidden = false; native.addEventListener('click', () => navigator.share({ title: native.dataset.title, text: native.dataset.text, url }).catch(() => {})); }
copy.hidden = false;
copy.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(url); out.textContent = out.dataset.done; }
  catch { const r = document.createRange(); r.selectNodeContents($('#shareurl')); getSelection().removeAllRanges(); getSelection().addRange(r); }
});
