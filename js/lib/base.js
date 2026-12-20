// Addresses that work both on a server (/learn/x) and in a folder of plain files (../learn/x.html).
export const siteUrl = (p) => {
  const root = globalThis.document?.documentElement.dataset.root;
  if (!root || !p.startsWith('/')) return p;
  const [path, hash] = p.split('#'), f = path === '/' ? 'index.html' : /\.\w+$/.test(path) ? path.slice(1) : `${path.slice(1)}.html`;
  return root + f + (hash ? `#${hash}` : '');
};
export const fixLinks = (el) => { for (const a of el.querySelectorAll('a[href^="/"]')) a.setAttribute('href', siteUrl(a.getAttribute('href'))); return el; };
