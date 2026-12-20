// Tap a picture to play. Nothing is asked of YouTube before that, and only this site's name is sent with it, never the page.
let open = null;
const shut = (focus) => { if (!open) return; const { box, btn } = open; box.remove(); btn.hidden = false; btn.setAttribute('aria-expanded', 'false'); open = null; if (focus) btn.focus(); };
for (const list of document.querySelectorAll('.videos')) for (const li of list.querySelectorAll('[data-video]')) {
  // Without JavaScript the picture is a link to YouTube. With it, the picture becomes a play button.
  const link = li.querySelector('[data-play]'), name = li.querySelector('h3').textContent, btn = Object.assign(document.createElement('button'), { type: 'button', className: link.className });
  btn.setAttribute('data-play', ''); btn.setAttribute('aria-expanded', 'false'); btn.append(...link.childNodes); link.replaceWith(btn);
  btn.addEventListener('click', () => {
    li.querySelector('.vmsg')?.remove(); shut(false);
    if (!navigator.onLine) { const p = Object.assign(document.createElement('p'), { className: 'vmsg', textContent: list.dataset.offline }); p.setAttribute('role', 'status'); li.append(p); return; }
    const box = Object.assign(document.createElement('div'), { className: 'player' }), f = document.createElement('iframe'), x = Object.assign(document.createElement('button'), { type: 'button', className: 'btn ghost sm', textContent: list.dataset.close });
    f.title = `${list.dataset.player}: ${name}`; f.allow = 'autoplay; fullscreen; encrypted-media; picture-in-picture'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin';
    f.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(li.dataset.video)}?autoplay=1&rel=0&playsinline=1&cc_load_policy=1&hl=en`;
    x.addEventListener('click', () => shut(true)); box.append(f, x); li.prepend(box);
    btn.setAttribute('aria-expanded', 'true'); btn.hidden = true; open = { box, btn }; f.focus();
  });
}
