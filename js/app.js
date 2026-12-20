// Runs on every page: print buttons, focus on errors, offline copy of public pages.
for (const b of document.querySelectorAll('[data-print]')) { b.hidden = false; b.addEventListener('click', () => print()); }
document.querySelector('.errors')?.focus();
const here = document.querySelector('link[rel=canonical]')?.href;
for (const b of document.querySelectorAll('[data-share]')) if (here && (navigator.share || navigator.clipboard)) {
  const was = b.textContent; b.hidden = false;
  b.addEventListener('click', async () => {
    try { if (navigator.share) return await navigator.share({ title: document.title, url: here }); await navigator.clipboard.writeText(here); b.textContent = b.dataset.share; setTimeout(() => (b.textContent = was), 2500); } catch { /* closed without sharing */ }
  });
}
// A saved offline copy needs the full site, not a folder of plain files.
if (!document.documentElement.dataset.root && 'serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
