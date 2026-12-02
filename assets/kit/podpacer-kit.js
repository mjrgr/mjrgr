/* podpacer-kit v1 — socle commun de podpacer.cc, me.podpacer.cc et tmb.podpacer.cc
 * Source : mjrgr/mjrgr assets/kit/ (copié à l'identique dans coudoux-tmb ; le portail reprend le même cookie).
 *
 * Fournit, sans dépendance :
 *   - préférences partagées entre les sites : cookie « pp_prefs » {theme, lang} sur le domaine .podpacer.cc
 *     (localStorage en secours, par exemple en local) ;
 *   - thème Auto / Sombre / Clair (html[data-theme], meta theme-color) ;
 *   - popover de réglages ⚙️ (thème, langue FR/EN/ES/IT) ;
 *   - palette de commandes Ctrl/⌘ K (sections de la page, thème, langue, autres sites) ;
 *   - liens communs du pied de page.
 *
 * Le site déclare, AVANT ce script, window.PP_SITE = {
 *   id: 'me' | 'tmb',
 *   lang: 'fr',                          // langue de la page affichée
 *   langUrl: (lang) => '/es/',           // URL de la même page dans une autre langue (null = absente)
 *   commands: () => [{ label, hint, href | run, keywords, group }],   // facultatif, ajouté aux sections détectées
 * };
 * Balisage attendu : bouton [data-pp-cmdk], bouton [data-pp-settings], élément [data-pp-sites] (liens),
 * et facultativement [data-pp-i18n="clé"] pour les libellés du kit.
 */
(function () {
  'use strict';
  var SITE = window.PP_SITE || {};
  var LANGS = ['fr', 'en', 'es', 'it'];
  var LANG_NAMES = { fr: 'Français', en: 'English', es: 'Español', it: 'Italiano' };
  var SITES = [
    { id: 'portal', url: 'https://podpacer.cc/', name: 'podpacer.cc', desc: { fr: 'Portail du homelab', en: 'Homelab portal', es: 'Portal del homelab', it: 'Portale dell’homelab' } },
    { id: 'me', url: 'https://me.podpacer.cc/', name: 'me.podpacer.cc', desc: { fr: 'Profil et CV', en: 'Profile and résumé', es: 'Perfil y CV', it: 'Profilo e CV' } },
    { id: 'tmb', url: 'https://tmb.podpacer.cc/', name: 'tmb.podpacer.cc', desc: { fr: 'Roadbook du Tour du Mont-Blanc', en: 'Tour du Mont-Blanc road book', es: 'Cuaderno de ruta del Tour del Mont Blanc', it: 'Diario del Tour del Monte Bianco' } },
  ];
  var T = {
    fr: { settings: 'Réglages', theme: 'Thème', auto: 'Auto', dark: 'Sombre', light: 'Clair', lang: 'Langue', search: 'Rechercher une section, une commande…', empty: 'Aucun résultat', sections: 'Sections', commands: 'Commandes', sites: 'Sites', themeTo: 'Thème : ', langTo: 'Langue : ', go: 'Aller à', cmdk: 'Palette de commandes', unavailable: 'pas encore traduit', close: 'Fermer' },
    en: { settings: 'Settings', theme: 'Theme', auto: 'Auto', dark: 'Dark', light: 'Light', lang: 'Language', search: 'Search a section, a command…', empty: 'No results', sections: 'Sections', commands: 'Commands', sites: 'Sites', themeTo: 'Theme: ', langTo: 'Language: ', go: 'Go to', cmdk: 'Command palette', unavailable: 'not translated yet', close: 'Close' },
    es: { settings: 'Ajustes', theme: 'Tema', auto: 'Auto', dark: 'Oscuro', light: 'Claro', lang: 'Idioma', search: 'Buscar una sección, un comando…', empty: 'Sin resultados', sections: 'Secciones', commands: 'Comandos', sites: 'Sitios', themeTo: 'Tema: ', langTo: 'Idioma: ', go: 'Ir a', cmdk: 'Paleta de comandos', unavailable: 'aún sin traducir', close: 'Cerrar' },
    it: { settings: 'Impostazioni', theme: 'Tema', auto: 'Auto', dark: 'Scuro', light: 'Chiaro', lang: 'Lingua', search: 'Cerca una sezione, un comando…', empty: 'Nessun risultato', sections: 'Sezioni', commands: 'Comandi', sites: 'Siti', themeTo: 'Tema: ', langTo: 'Lingua: ', go: 'Vai a', cmdk: 'Palette dei comandi', unavailable: 'non ancora tradotto', close: 'Chiudi' },
  };
  var pageLang = LANGS.indexOf(SITE.lang) >= 0 ? SITE.lang : (document.documentElement.lang || 'fr').slice(0, 2);
  var t = function (k) { return (T[pageLang] || T.fr)[k] || T.fr[k]; };
  var tr = function (o) { return (o && (o[pageLang] || o.fr)) || ''; };

  // ── Préférences partagées (cookie .podpacer.cc, localStorage en secours) ──────────────────────
  var COOKIE_DOMAIN = /(^|\.)podpacer\.cc$/.test(location.hostname) ? '; domain=.podpacer.cc' : '';
  function readPrefs() {
    var o = {};
    try { o = JSON.parse(localStorage.getItem('pp_prefs') || '{}') || {}; } catch (e) { o = {}; }
    var m = document.cookie.match(/(?:^|;\s*)pp_prefs=([^;]*)/);
    if (m) { try { var c = JSON.parse(decodeURIComponent(m[1])); for (var k in c) o[k] = c[k]; } catch (e) { /* cookie illisible */ } }
    return o;
  }
  function writePrefs(patch) {
    var o = readPrefs();
    for (var k in patch) o[k] = patch[k];
    var v = encodeURIComponent(JSON.stringify({ theme: o.theme, lang: o.lang }));
    document.cookie = 'pp_prefs=' + v + '; path=/; max-age=31536000; SameSite=Lax' + COOKIE_DOMAIN + (location.protocol === 'https:' ? '; Secure' : '');
    try { localStorage.setItem('pp_prefs', JSON.stringify(o)); } catch (e) { /* stockage indisponible */ }
    return o;
  }
  var prefs = readPrefs();

  // ── Thème ─────────────────────────────────────────────────────────────────────────────────────
  var mq = window.matchMedia ? matchMedia('(prefers-color-scheme: light)') : null;
  function applyTheme(th) {
    if (['auto', 'dark', 'light'].indexOf(th) < 0) th = 'dark';
    document.documentElement.setAttribute('data-theme', th);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() || '#131417');
    document.querySelectorAll('[data-pp-theme]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-pp-theme') === th)); });
  }
  applyTheme(prefs.theme || document.documentElement.getAttribute('data-theme') || 'dark');
  if (mq && mq.addEventListener) mq.addEventListener('change', function () { if ((readPrefs().theme || 'dark') === 'auto') applyTheme('auto'); });

  // ── Langue : chaque langue est une page à part ; le réglage mène à la page correspondante ──────
  function urlFor(lang) { try { return SITE.langUrl ? SITE.langUrl(lang) : null; } catch (e) { return null; } }
  function goLang(lang) {
    writePrefs({ lang: lang });
    if (lang === pageLang) return;
    var u = urlFor(lang);
    if (u) location.href = u;
  }
  // Première visite d'une page dans une autre langue que celle choisie (sur un autre site, par exemple) :
  // on bascule une seule fois par session, jamais en boucle, et jamais si l'adresse précise une langue (?lang=…)
  (function autoLang() {
    var want = prefs.lang;
    if (!want || want === pageLang || /[?&]lang=/.test(location.search)) return;
    try { if (sessionStorage.getItem('pp_lang_redirect') === location.pathname) return; sessionStorage.setItem('pp_lang_redirect', location.pathname); } catch (e) { return; }
    var u = urlFor(want);
    if (u && u !== location.pathname + location.hash) location.replace(u);
  })();

  // ── Construction du DOM (pas de HTML injecté depuis des données) ──────────────────────────────
  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    for (var a in (attrs || {})) {
      if (a === 'text') n.textContent = attrs[a];
      else if (a.slice(0, 2) === 'on') n.addEventListener(a.slice(2), attrs[a]);
      else n.setAttribute(a, attrs[a]);
    }
    (kids || []).forEach(function (k) { if (k) n.appendChild(k); });
    return n;
  }

  // ── Popover de réglages ──────────────────────────────────────────────────────────────────────
  var setBtn = document.querySelector('[data-pp-settings]');
  var pop = null;
  function buildPopover() {
    var seg = el('div', { class: 'pp-seg', role: 'group', 'aria-label': t('theme') }, ['auto', 'dark', 'light'].map(function (th) {
      return el('button', { type: 'button', 'data-pp-theme': th, text: t(th), onclick: function () { writePrefs({ theme: th }); applyTheme(th); } });
    }));
    var sel = el('select', { class: 'pp-sel', 'aria-label': t('lang'), onchange: function (e) { goLang(e.target.value); } }, LANGS.map(function (l) {
      var o = el('option', { value: l, text: LANG_NAMES[l] + (l !== pageLang && !urlFor(l) ? ' — ' + t('unavailable') : '') });
      if (l !== pageLang && !urlFor(l)) o.disabled = true;
      if (l === pageLang) o.selected = true;
      return o;
    }));
    pop = el('div', { class: 'pp-pop', id: 'pp-settings', role: 'dialog', 'aria-label': t('settings'), hidden: '' }, [
      el('div', { class: 'pp-pop-row' }, [el('span', { class: 'pp-pop-lbl', text: t('theme') }), seg]),
      el('div', { class: 'pp-pop-row' }, [el('span', { class: 'pp-pop-lbl', text: t('lang') }), sel]),
    ]);
    document.body.appendChild(pop);
    applyTheme(document.documentElement.getAttribute('data-theme'));
  }
  function togglePop(open) {
    if (!pop) buildPopover();
    open = open === undefined ? pop.hidden : open;
    pop.hidden = !open;
    if (setBtn) setBtn.setAttribute('aria-expanded', String(open));
    if (open && setBtn) {   // sous le bouton, aligné à droite
      var r = setBtn.getBoundingClientRect();
      pop.style.top = (r.bottom + window.scrollY + 6) + 'px';
      pop.style.right = Math.max(8, document.documentElement.clientWidth - r.right) + 'px';
    }
  }
  if (setBtn) {
    setBtn.setAttribute('aria-haspopup', 'dialog'); setBtn.setAttribute('aria-expanded', 'false');
    setBtn.setAttribute('aria-label', t('settings')); setBtn.title = t('settings');
    setBtn.addEventListener('click', function (e) { e.stopPropagation(); togglePop(); });
    document.addEventListener('pointerdown', function (e) { if (pop && !pop.hidden && !pop.contains(e.target) && !setBtn.contains(e.target)) togglePop(false); });
  }

  // ── Palette de commandes (Ctrl/⌘ K) ──────────────────────────────────────────────────────────
  var cmdBtn = document.querySelector('[data-pp-cmdk]');
  var dlg = null, input = null, list = null, items = [], active = 0;
  function collect() {
    var out = [];
    document.querySelectorAll('main h2[id], main h3[id], main [data-pp-section][id]').forEach(function (h) {
      var label = (h.getAttribute('data-pp-section') || h.textContent || '').replace(/\s+/g, ' ').trim();
      if (label) out.push({ group: t('sections'), label: label, href: '#' + h.id, kind: h.tagName === 'H3' ? 'sub' : 'sec' });
    });
    (SITE.commands ? SITE.commands() : []).forEach(function (c) { out.push({ group: c.group || t('sections'), label: c.label, hint: c.hint, href: c.href, keywords: c.keywords, run: c.run }); });
    ['auto', 'dark', 'light'].forEach(function (th) { out.push({ group: t('commands'), label: t('themeTo') + t(th), run: function () { writePrefs({ theme: th }); applyTheme(th); } }); });
    LANGS.forEach(function (l) { if (l !== pageLang && urlFor(l)) out.push({ group: t('commands'), label: t('langTo') + LANG_NAMES[l], run: function () { goLang(l); } }); });
    SITES.forEach(function (s) { if (s.id !== SITE.id) out.push({ group: t('sites'), label: s.name, hint: tr(s.desc), href: s.url }); });
    return out;
  }
  function norm(s) { return (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function render() {
    var q = norm(input.value.trim());
    var shown = items.filter(function (it) { return !q || norm(it.label + ' ' + (it.hint || '') + ' ' + (it.keywords || '') + ' ' + it.group).indexOf(q) >= 0; }).slice(0, 60);
    list.textContent = '';
    if (!shown.length) { list.appendChild(el('li', { class: 'pp-cmdk-empty', text: t('empty') })); return; }
    active = Math.min(active, shown.length - 1);
    var last = null;
    shown.forEach(function (it, i) {
      if (it.group !== last) { list.appendChild(el('li', { class: 'pp-cmdk-group', role: 'presentation', text: it.group })); last = it.group; }
      var li = el('li', { class: 'pp-cmdk-item' + (it.kind === 'sub' ? ' pp-sub' : ''), role: 'option', id: 'pp-opt-' + i, 'aria-selected': String(i === active),
        onmousemove: function () { if (active !== i) { active = i; mark(); } }, onclick: function () { choose(it); } },
        [el('span', { class: 'pp-cmdk-lbl', text: it.label }), it.hint ? el('span', { class: 'pp-cmdk-hint', text: it.hint }) : null]);
      li._it = it;
      list.appendChild(li);
    });
    input.setAttribute('aria-activedescendant', 'pp-opt-' + active);
  }
  function mark() {
    list.querySelectorAll('.pp-cmdk-item').forEach(function (li, i) { li.setAttribute('aria-selected', String(i === active)); if (i === active) li.scrollIntoView({ block: 'nearest' }); });
    input.setAttribute('aria-activedescendant', 'pp-opt-' + active);
  }
  function choose(it) {
    closeCmdk();
    if (it.run) return it.run();
    if (it.href && it.href.charAt(0) === '#') { var tgt = document.getElementById(it.href.slice(1)); if (tgt) { tgt.scrollIntoView({ behavior: 'smooth', block: 'start' }); history.replaceState(null, '', it.href); } }
    else if (it.href) location.href = it.href;
  }
  function openCmdk() {
    if (!dlg) {
      input = el('input', { class: 'pp-cmdk-in', type: 'search', placeholder: t('search'), 'aria-label': t('cmdk'), role: 'combobox', 'aria-expanded': 'true', 'aria-controls': 'pp-cmdk-list', autocomplete: 'off', spellcheck: 'false' });
      list = el('ul', { class: 'pp-cmdk-list', id: 'pp-cmdk-list', role: 'listbox' });
      dlg = el('div', { class: 'pp-cmdk', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('cmdk'), hidden: '',
        onclick: function (e) { if (e.target === dlg) closeCmdk(); } }, [el('div', { class: 'pp-cmdk-box' }, [input, list])]);
      document.body.appendChild(dlg);
      input.addEventListener('input', function () { active = 0; render(); });
      input.addEventListener('keydown', function (e) {
        var n = list.querySelectorAll('.pp-cmdk-item').length;
        if (e.key === 'ArrowDown') { e.preventDefault(); active = (active + 1) % Math.max(n, 1); mark(); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); active = (active - 1 + n) % Math.max(n, 1); mark(); }
        else if (e.key === 'Enter') { e.preventDefault(); var li = list.querySelectorAll('.pp-cmdk-item')[active]; if (li) choose(li._it); }
      });
    }
    items = collect(); active = 0; input.value = '';
    dlg.hidden = false; document.documentElement.classList.add('pp-noscroll');
    render(); input.focus();
  }
  function closeCmdk() { if (dlg && !dlg.hidden) { dlg.hidden = true; document.documentElement.classList.remove('pp-noscroll'); if (cmdBtn) cmdBtn.focus({ preventScroll: true }); } }
  if (cmdBtn) {
    cmdBtn.setAttribute('aria-label', t('cmdk')); cmdBtn.title = t('cmdk') + ' (Ctrl K)';
    cmdBtn.addEventListener('click', openCmdk);
  }
  document.addEventListener('keydown', function (e) {
    var typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target || {}).tagName || '') || (e.target && e.target.isContentEditable);
    if (typeof e.key !== 'string') return;
    if (e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); dlg && !dlg.hidden ? closeCmdk() : openCmdk(); }
    else if (e.key === '/' && !typing) { e.preventDefault(); openCmdk(); }
    else if (e.key === 'Escape') { closeCmdk(); if (pop && !pop.hidden) { togglePop(false); if (setBtn) setBtn.focus(); } }
  });

  // ── Liens communs vers les autres sites ──────────────────────────────────────────────────────
  document.querySelectorAll('[data-pp-sites]').forEach(function (box) {
    box.textContent = '';
    SITES.forEach(function (s, i) {
      if (i) box.appendChild(document.createTextNode(' · '));
      box.appendChild(s.id === SITE.id ? el('span', { class: 'pp-here', 'aria-current': 'page', text: s.name }) : el('a', { href: s.url, title: tr(s.desc), text: s.name }));
    });
  });

  window.PP = { prefs: readPrefs, setPrefs: writePrefs, applyTheme: applyTheme, openCommandPalette: openCmdk, lang: pageLang };
})();
