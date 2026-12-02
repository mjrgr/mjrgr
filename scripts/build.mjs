#!/usr/bin/env node
/* Génère index.html, README.md et cv/cv-{fr,en}.html à partir de data/profile.json.
   Aucune dépendance : `node scripts/build.mjs`. Les PDF sont imprimés par le workflow GitHub (Chrome headless). */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const P = JSON.parse(readFileSync(join(ROOT, 'data/profile.json'), 'utf8'));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const md = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');          // **gras** → <b> (texte déjà échappé)
const L = (obj, lang) => (obj && typeof obj === 'object' && !Array.isArray(obj)) ? obj[lang] : obj;
const GEN = '<!-- Fichier généré par scripts/build.mjs à partir de data/profile.json : ne pas éditer à la main. -->';

/* ──────────────────────────── index.html ──────────────────────────── */
const ICONS = {
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  dl: '<path d="M12 3v12M7 10l5 5 5-5M4 19h16"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  in: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z"/><circle cx="4" cy="4" r="2"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
  run: '<circle cx="15" cy="4" r="2"/><path d="m8 22 3-7 3 2v5M5 13l3-4 4-1 3 3 4 1M9 11l-2 6"/>',
  gh: '<path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.9a3.4 3.4 0 0 0-.9-2.6c3.1-.3 6.4-1.5 6.4-7A5.4 5.4 0 0 0 20 4.8 5 5 0 0 0 19.9 1s-1.2-.4-3.9 1.5a13.4 13.4 0 0 0-7 0C6.3.6 5.1 1 5.1 1A5 5 0 0 0 5 4.8a5.4 5.4 0 0 0-1.5 3.7c0 5.5 3.3 6.7 6.4 7a3.4 3.4 0 0 0-.9 2.6V22"/>',
};
const use = (id, cls = 'i') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
const ext = (url) => /^https?:/.test(url) ? ' target="_blank" rel="noopener noreferrer"' : '';

function indexHtml() {
  const whoami = P.whoami.map(esc).join('\n');
  return `<!doctype html>
${GEN}
<html lang="en" data-theme="dark">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<title>${esc(P.name)} — ${esc(P.title.en)}</title>
<meta name="description" content="${esc(P.title.en)} based in France. ${esc(P.tagline.en)}" />
<link rel="canonical" href="${P.site}/" />
<meta property="og:type" content="website" />
<meta property="og:title" content="${esc(P.name)} — ${esc(P.title.en)}" />
<meta property="og:description" content="${esc(P.tagline.en)}" />
<meta property="og:url" content="${P.site}/" />
<meta name="twitter:card" content="summary" />
<meta name="theme-color" content="#131417" />
<meta name="color-scheme" content="dark light" />
<link rel="icon" type="image/svg+xml" href="/assets/favicon.svg" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap" />
<link rel="stylesheet" href="/assets/style.css?v=3" />
<script>
  // Thème appliqué avant le premier rendu (évite le flash) : préférence mémorisée, sinon sombre
  (function () { try { var t = localStorage.getItem('me-theme'); if (t === 'light' || t === 'dark') document.documentElement.setAttribute('data-theme', t); } catch (e) {} })();
</script>
</head>
<body>
<svg width="0" height="0" aria-hidden="true" class="defs">
${Object.entries(ICONS).map(([k, v]) => `  <symbol id="i-${k}" viewBox="0 0 24 24">${v}</symbol>`).join('\n')}
</svg>

<header class="top">
  <div class="wrap top-in">
    <a class="brand" href="#top" aria-label="Home">
      <span class="mono-mark" aria-hidden="true">mjg</span>
      <span class="word">mehdi<span class="tld">.jaqir-granger</span></span>
    </a>
    <nav class="nav" aria-label="Sections">
      <a href="#about">About</a>
      <a href="#stack">Stack</a>
      <a href="#github">GitHub</a>
      <a href="#beyond">Beyond</a>
      <a href="#resume">Résumé</a>
    </nav>
    <button class="ib" id="themeBtn" type="button" aria-label="Toggle theme">
      ${use('sun', 'i i-sun')}
      ${use('moon', 'i i-moon')}
    </button>
  </div>
</header>

<main id="top">
  <section class="hero wrap">
    <p class="eyebrow mono">// ${esc(P.title.en.toLowerCase())}</p>
    <h1>Hey 👋, I'm <span class="hl">${esc(P.name).replace(/-/g, '‑')}</span></h1>
    <p class="tagline mono"><span class="typed" id="typed" data-lines="${esc(P.typed.join('|'))}"></span><span class="caret" aria-hidden="true"></span></p>
    <blockquote class="quote">“${esc(P.quote)}”</blockquote>
    <div class="actions">
${P.links.map(l => `      <a class="btn" href="${l.url}"${ext(l.url)}>${use(l.icon)}${esc(l.label)}</a>`).join('\n')}
      <a class="btn btn-primary" href="#resume">${use('dl')}Résumé</a>
    </div>
  </section>

  <section class="wrap sec" id="about">
    <h2 class="sec-h"><span class="num mono">01</span> whoami</h2>
    <div class="term">
      <div class="term-head"><span class="d d1"></span><span class="d d2"></span><span class="d d3"></span><span class="term-title mono">mehdi@laptop — zsh</span></div>
      <pre class="term-body mono"><span class="t-ps">$</span> whoami --extended
<span class="t-hi">${esc(P.name)}</span>
${whoami}
<span class="t-ps">$</span> <span class="blink">▍</span></pre>
    </div>
    <div class="facts">
${P.facts.map(f => `      <div class="fact"><span class="fact-v mono">${esc(f.value)}</span><span class="fact-l">${esc(f.label)}</span></div>`).join('\n')}
    </div>
  </section>

  <section class="wrap sec" id="stack">
    <h2 class="sec-h"><span class="num mono">02</span> Tech stack &amp; arsenal</h2>
    <div class="groups">
${P.stack.map(g => `      <div class="group">
        <h3>${g.emoji} ${esc(g.title)}</h3>
        <ul class="chips">
          ${g.items.map(i => `<li><i style="--c:#${i.color}"></i>${esc(i.name)}</li>`).join('')}
        </ul>
      </div>`).join('\n')}
    </div>
  </section>

  <section class="wrap sec" id="github">
    <h2 class="sec-h"><span class="num mono">03</span> GitHub metrics</h2>
    <div class="metrics">
      <a href="https://github.com/${P.handle}" target="_blank" rel="noopener noreferrer"><img loading="lazy" decoding="async" onerror="this.parentElement.hidden=true" alt="GitHub contribution streak" src="${P.github.streak}&background=00000000" /></a>
    </div>
    <a class="wide pad" href="https://github.com/${P.handle}" target="_blank" rel="noopener noreferrer"><img loading="lazy" decoding="async" onerror="this.parentElement.hidden=true" alt="Contribution chart (last 12 months)" src="${P.github.chart}" /></a>
    <picture class="snake">
      <source media="(prefers-color-scheme: light)" srcset="${P.github.snake}" />
      <img loading="lazy" decoding="async" alt="Contribution snake animation" src="${P.github.snakeDark}" />
    </picture>
  </section>

  <section class="wrap sec" id="beyond">
    <h2 class="sec-h"><span class="num mono">04</span> Beyond the terminal</h2>
    <p class="lead">${esc(P.beyond.lead)}</p>
    <ul class="cards">
${P.beyond.items.map(b => `      <li><span class="ico">${b.icon}</span><div><b>${esc(b.title)}</b><p>${md(b.text)}</p></div></li>`).join('\n')}
    </ul>
    <h3 class="sub-h">Side projects</h3>
    <ul class="cards">
${P.projects.map(p => `      <li><span class="ico">${p.icon}</span><div><b>${p.url ? `<a href="${p.url}"${ext(p.url)}>${esc(p.title)}</a>` : esc(p.title)}</b><p>${md(p.text)}</p></div></li>`).join('\n')}
    </ul>
  </section>

  <section class="wrap sec" id="resume">
    <h2 class="sec-h"><span class="num mono">05</span> Résumé &amp; certification</h2>
    <div class="actions">
      <a class="btn btn-primary" href="./${P.resume.en}">${use('dl')}Resume — English (PDF)</a>
      <a class="btn" href="./${P.resume.fr}">${use('dl')}CV — Français (PDF)</a>
    </div>
    <a class="cert" href="${P.cert.url}" target="_blank" rel="noopener noreferrer">
      <img src="${P.cert.image}" alt="" width="64" height="64" loading="lazy" decoding="async" onerror="this.hidden=true" />
      <span><b>${esc(P.cert.name)}</b><small>${esc(P.cert.issuer)} · ${esc(P.cert.date.en)} · score ${esc(P.cert.score)} · verify on Credly</small></span>
      ${use('ext', 'i i-s')}
    </a>
  </section>
</main>

<footer class="wrap foot">
  <span>${esc(P.footer).replace(/`(.+?)`/g, '<code class="mono">$1</code>')}</span>
  <a href="https://github.com/${P.handle}/${P.handle}" target="_blank" rel="noopener noreferrer">source${use('ext', 'i i-s')}</a>
</footer>
<script src="/assets/site.js?v=2" defer></script>
</body>
</html>
`;
}

/* ──────────────────────────── README.md (profil GitHub) ──────────────────────────── */
const badge = (label, color, logo, extra = '') => {
  const text = label.replace(/-/g, '--').replace(/_/g, '__').replace(/ /g, '_');
  return `https://img.shields.io/badge/${encodeURIComponent(text)}-${color}?style=for-the-badge${logo ? `&logo=${logo}&logoColor=white` : ''}${extra}`;
};
function readme() {
  const typed = encodeURIComponent(`Hey 👋, I'm ${P.name};${P.typed.join(' | ')}`).replace(/%20/g, '+');
  const links = P.links.map(l => `[![${l.label}](${badge(l.label, l.badge.color, l.badge.logo)})](${l.url})`).join('\n');
  const stack = P.stack.map(g => `### ${g.emoji} ${g.title}\n${g.items.map(i => `![${i.name}](${badge(i.name, i.color, i.logo)})`).join('\n')}`).join('\n\n');
  const beyond = P.beyond.items.map(b => `| ${b.icon} ${b.title} | ${b.text} |`).join('\n');
  const projects = P.projects.map(p => `- ${p.icon} ${p.url ? `[**${p.title}**](${p.url})` : `**${p.title}**`} — ${p.text}`).join('\n');
  return `${GEN}
[![Typing SVG](https://readme-typing-svg.demolab.com?font=Fira+Code&weight=700&size=20&duration=3000&pause=800&color=00D9FF&center=true&vCenter=true&multiline=true&width=700&height=100&lines=${typed})](${P.site})

${links}
![](https://komarev.com/ghpvc/?username=${P.handle}&style=for-the-badge&color=00d4ff)

---

\`\`\`
 ██████╗ ███████╗██╗   ██╗ ██████╗ ██████╗ ███████╗
 ██╔══██╗██╔════╝██║   ██║██╔═══██╗██╔══██╗██╔════╝
 ██║  ██║█████╗  ██║   ██║██║   ██║██████╔╝███████╗
 ██║  ██║██╔══╝  ╚██╗ ██╔╝██║   ██║██╔═══╝ ╚════██║
 ██████╔╝███████╗ ╚████╔╝ ╚██████╔╝██║     ███████║
 ╚═════╝ ╚══════╝  ╚═══╝   ╚═════╝ ╚═╝     ╚══════╝
\`\`\`

> *"${P.quote}"*

---

## 🧬 \`whoami\`

\`\`\`bash
$ whoami --extended
\`\`\`

\`\`\`text
${P.name}
${P.whoami.join('\n')}
\`\`\`

🌐 Full profile, résumé and certification: **[${P.site.replace('https://', '')}](${P.site})**

---

## 🛠️ Tech Stack & Arsenal

${stack}

---

## 📊 GitHub Metrics

[![GitHub Streak](${P.github.streak})](https://github.com/${P.handle})

[![Contribution chart](${P.github.chart})](https://github.com/${P.handle})

---

## 🏔️ Beyond the Terminal

> ${P.beyond.lead}

| Outside work | What it looks like |
|---|---|
${beyond}

### 🧪 Side projects

${projects}

---

## 📄 Résumé & certification

[![Resume EN](${badge('Resume-English', '00D9FF', 'adobeacrobatreader')})](${P.site}/${P.resume.en})
[![CV FR](${badge('CV-Français', 'FF6B6B', 'adobeacrobatreader')})](${P.site}/${P.resume.fr})
[![CKAD](${badge('CKAD-' + P.cert.score.replace(' ', '') + '_' + P.cert.date.en.slice(-4), '326CE5', 'kubernetes')})](${P.cert.url})

---

![Snake animation](${P.github.snake})

*${P.footer}*
`;
}

/* ──────────────────────────── CV (HTML imprimable A4) ──────────────────────────── */
const CV_CSS = `
@page { size: A4; margin: 13mm 13mm 14mm; }
:root { --ink: #16181D; --ink-2: #4B5563; --ink-3: #6B7280; --line: #E5E7EB; --accent: #0E7490; --accent-soft: #ECFEFF; --chip: #F3F4F6; }
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
body { font: 400 9.6pt/1.4 'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif; color: var(--ink); -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.page { max-width: 184mm; margin: 0 auto; }
@media screen { body { background: #d1d5db; padding: 10mm 0; } .page { background: #fff; padding: 13mm; box-shadow: 0 4px 24px rgba(0,0,0,.18); } }
a { color: var(--accent); text-decoration: none; }
header { display: grid; grid-template-columns: 1fr auto; gap: 6mm; align-items: start; padding-bottom: 4mm; margin-bottom: 4mm; border-bottom: 2px solid var(--accent); }
h1 { margin: 0; font-size: 21pt; font-weight: 800; letter-spacing: -.02em; line-height: 1.1; }
.role { margin: 2px 0 0; font-size: 11pt; font-weight: 600; color: var(--accent); }
.years { margin: 1px 0 0; font-size: 9pt; color: var(--ink-3); }
.contact { font-size: 8.6pt; color: var(--ink-2); text-align: right; line-height: 1.6; }
.contact a { color: var(--ink-2); }
.summary { margin: 0 0 3.5mm; font-size: 9.8pt; color: var(--ink-2); }
h2 { margin: 4mm 0 1.8mm; font-size: 8.4pt; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; color: var(--accent); display: flex; align-items: center; gap: 3mm; break-after: avoid; }
h2::after { content: ''; flex: 1; height: 1px; background: var(--line); }
.skills { display: grid; grid-template-columns: 1fr 1fr; gap: 1.2mm 6mm; margin: 0; }
.skills div { font-size: 9pt; break-inside: avoid; }
.skills b { color: var(--ink); font-weight: 600; }
.skills span { color: var(--ink-2); }
.xp { display: grid; grid-template-columns: 30mm 1fr; gap: 0 4mm; margin: 0 0 2.8mm; break-inside: avoid; }
.xp .when { font-size: 8.6pt; color: var(--ink-3); padding-top: 1px; }
.xp .where { font-size: 8.6pt; color: var(--ink-3); }
.xp h3 { margin: 0; font-size: 10.2pt; font-weight: 700; }
.xp h3 small { font-weight: 500; color: var(--ink-2); }
.xp .intro { margin: 1px 0 1px; color: var(--ink-2); font-style: italic; }
.xp ul { margin: 1px 0 1.5mm; padding-left: 4mm; }
.xp li { margin: 0; }
.env { font-size: 8.4pt; color: var(--ink-3); }
.env b { color: var(--ink-2); font-weight: 600; }
.two { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm 8mm; }
.two p, .two ul { margin: 0; }
.two ul { padding-left: 4mm; }
.cert { display: flex; gap: 2mm; align-items: baseline; }
.proj { margin: 0 0 1.6mm; break-inside: avoid; }
.proj b { font-weight: 600; }
.proj a { font-size: 8.4pt; }
.tags { display: flex; flex-wrap: wrap; gap: 1.2mm; margin: 0; padding: 0; list-style: none; }
.tags li { padding: .4mm 2mm; border-radius: 999px; background: var(--chip); font-size: 8.4pt; color: var(--ink-2); }
footer { margin-top: 3mm; padding-top: 1.5mm; border-top: 1px solid var(--line); font-size: 7.6pt; line-height: 1.2; color: var(--ink-3); display: flex; justify-content: space-between; break-inside: avoid; break-before: avoid; }
`;
const T = {
  en: { skills: 'Key skills', experience: 'Professional experience', education: 'Education & certification', projects: 'Personal projects', interests: 'Interests', languages: 'Languages', env: 'Environment', years: 'years of experience', updated: 'Updated', verify: 'verify on Credly', colon: ':' },
  fr: { skills: 'Compétences clés', experience: 'Expériences professionnelles', education: 'Formation & certification', projects: 'Projets personnels', interests: 'Centres d\'intérêt', languages: 'Langues', env: 'Environnement', years: 'ans d\'expérience', updated: 'Mis à jour en', verify: 'vérifier sur Credly', colon: ' :' },
};
function cvHtml(lang) {
  const t = T[lang], cv = P.cv;
  const today = new Date().toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', { year: 'numeric', month: 'long' });
  const xp = cv.experience.map(e => `
    <article class="xp">
      <div><div class="when">${esc(L(e.period, lang))}</div><div class="where">${esc(e.city)}</div></div>
      <div>
        <h3>${esc(e.company)} <small>— ${esc(L(e.title, lang))}</small></h3>
        ${L(e.intro, lang) ? `<p class="intro">${esc(L(e.intro, lang))}</p>` : ''}
        ${e.bullets[lang].length ? `<ul>${e.bullets[lang].map(b => `<li>${esc(b)}</li>`).join('')}</ul>` : ''}
        ${e.env ? `<p class="env"><b>${t.env}${t.colon}</b> ${esc(e.env)}</p>` : ''}
      </div>
    </article>`).join('');
  return `<!doctype html>
${GEN}
<html lang="${lang}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(P.name)} — ${lang === 'fr' ? 'CV' : 'Résumé'}</title>
<link rel="preconnect" href="https://fonts.googleapis.com" /><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" />
<style>${CV_CSS}</style>
</head>
<body>
<div class="page">
  <header>
    <div>
      <h1>${esc(P.name)}</h1>
      <p class="role">${esc(L(P.title, lang))}</p>
      <p class="years">${esc(P.years)} ${t.years} · CKAD</p>
    </div>
    <div class="contact">
      ${esc(L(P.contact.city, lang))}<br />
      <a href="mailto:${P.contact.email}">${P.contact.email}</a> · ${esc(P.contact.phone)}<br />
      <a href="${P.site}">${P.site.replace('https://', '')}</a> · <a href="${P.links.find(l => l.id === 'linkedin').url}">LinkedIn</a> · <a href="https://github.com/${P.handle}">github.com/${P.handle}</a>
    </div>
  </header>

  <p class="summary">${esc(L(cv.summary, lang))}</p>

  <h2>${t.skills}</h2>
  <div class="skills">
    ${cv.skills.map(s => `<div><b>${esc(L(s.label, lang))}${t.colon}</b> <span>${esc(s.items)}</span></div>`).join('\n    ')}
    <div><b>${t.languages}${t.colon}</b> <span>${esc(L(cv.languages, lang))}</span></div>
  </div>

  <h2>${t.experience}</h2>
  ${xp}

  <h2>${t.education}</h2>
  <div class="two">
    <div>${cv.education.map(e => `<p>${esc(L(e, lang))}</p>`).join('')}</div>
    <div class="cert"><p><b>${esc(P.cert.name)}</b> — ${esc(P.cert.issuer)}, ${esc(L(P.cert.date, lang))}, score ${esc(P.cert.score)} · <a href="${P.cert.url}">${t.verify}</a></p></div>
  </div>

  <h2>${t.projects}</h2>
  ${cv.projects.map(p => `<p class="proj"><b>${esc(p.name)}</b> — ${esc(L(p.text, lang))} <a href="${p.url}">${p.url.replace('https://', '')}</a></p>`).join('\n  ')}

  <h2>${t.interests}</h2>
  <p>${esc(L(cv.interests, lang))}</p>

  <footer><span>${esc(P.name)} — ${esc(L(P.title, lang))}</span><span>${t.updated} ${today} · ${P.site.replace('https://', '')}</span></footer>
</div>
</body>
</html>
`;
}

/* ──────────────────────────── écriture ──────────────────────────── */
mkdirSync(join(ROOT, 'cv'), { recursive: true });
const out = { 'index.html': indexHtml(), 'README.md': readme(), 'cv/cv-fr.html': cvHtml('fr'), 'cv/cv-en.html': cvHtml('en') };
for (const [f, c] of Object.entries(out)) { writeFileSync(join(ROOT, f), c); console.log(`wrote ${f} (${c.length} chars)`); }
