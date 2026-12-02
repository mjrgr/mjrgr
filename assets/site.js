/* me.podpacer.cc — bascule de thème et effet « machine à écrire » du sous-titre. */
(() => {
  'use strict';
  const root = document.documentElement, btn = document.getElementById('themeBtn');
  btn.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    root.setAttribute('data-theme', next);
    const meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.content = next === 'light' ? '#F6F7F8' : '#131417';
    try { localStorage.setItem('me-theme', next); } catch (e) { /* navigation privée */ }
  });

  // Machine à écrire : les lignes viennent de data-lines, séparées par « | »
  const el = document.getElementById('typed');
  const lines = (el.dataset.lines || '').split('|').filter(Boolean);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!lines.length) return;
  if (reduced) { el.textContent = lines.join(' · '); return; }
  let li = 0, ci = 0, del = false;
  const tick = () => {
    const line = lines[li];
    el.textContent = line.slice(0, ci);
    let delay = del ? 35 : 70;
    if (!del && ci === line.length) { delay = 1800; del = true; }
    else if (del && ci === 0) { del = false; li = (li + 1) % lines.length; delay = 350; }
    else ci += del ? -1 : 1;
    setTimeout(tick, delay);
  };
  tick();
})();
