/* me.podpacer.cc — comportements propres au site (le thème, les réglages et la palette viennent du kit commun).
   Chargé après assets/kit/podpacer-kit.js (scripts « defer », exécutés dans l'ordre). */
(() => {
  'use strict';

  // Migration unique : l'ancien choix de thème (localStorage « me-theme ») devient la préférence partagée
  try {
    const old = localStorage.getItem('me-theme');
    if (old && window.PP) {
      if (!PP.prefs().theme && (old === 'light' || old === 'dark')) { PP.setPrefs({ theme: old }); PP.applyTheme(old); }
      localStorage.removeItem('me-theme');
    }
  } catch (e) { /* stockage indisponible */ }

  // Raccourci affiché selon la plateforme
  if (/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)) document.querySelectorAll('.pp-kbd').forEach((k) => { k.textContent = '⌘ K'; });

  // Pastilles de couleur de la stack : data-c="RRGGBB" → --c (sans attribut style en ligne)
  document.querySelectorAll('.chips i[data-c]').forEach((i) => { if (/^[0-9a-f]{6}$/i.test(i.dataset.c)) i.style.setProperty('--c', '#' + i.dataset.c); });

  // Images externes (statistiques GitHub, badge Credly) : masquées si le service ne répond pas.
  // data-hide="parent" masque le lien qui l'entoure, "self" l'image seule.
  document.querySelectorAll('img[data-hide]').forEach((img) => {
    const hide = () => { (img.dataset.hide === 'parent' ? img.parentElement : img).hidden = true; };
    if (img.complete && img.naturalWidth === 0 && img.currentSrc) hide();
    else img.addEventListener('error', hide, { once: true });
  });

  // Machine à écrire : les lignes viennent de data-lines, séparées par « | »
  const el = document.getElementById('typed');
  if (!el) return;
  // Array.from : découpe par caractère (les émojis ne sont pas coupés en deux)
  const lines = (el.dataset.lines || '').split('|').filter(Boolean).map((l) => Array.from(l));
  if (!lines.length) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = lines.map((l) => l.join('')).join(' · '); return; }
  let li = 0, ci = 0, del = false;
  const tick = () => {
    const line = lines[li];
    el.textContent = line.slice(0, ci).join('');
    let delay = del ? 35 : 70;
    if (!del && ci === line.length) { delay = 1800; del = true; }
    else if (del && ci === 0) { del = false; li = (li + 1) % lines.length; delay = 350; }
    else ci += del ? -1 : 1;
    setTimeout(tick, delay);
  };
  tick();
})();
