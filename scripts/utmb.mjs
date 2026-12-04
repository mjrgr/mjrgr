#!/usr/bin/env node
/* Lit l'UTMB Index général sur la fiche publique du coureur (lien « utmb » de data/profile.json, données
   __NEXT_DATA__ de la page) et l'écrit dans data/utmb.json, lu par scripts/build.mjs. Lancé par le workflow
   GitHub. En cas d'échec (page modifiée, site injoignable), le fichier existant est conservé. */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'data/utmb.json');
try {
  const link = JSON.parse(readFileSync(join(ROOT, 'data/profile.json'), 'utf8')).links.find(l => l.id === 'utmb');
  if (!link) throw new Error('lien « utmb » absent de profile.json');
  const res = await fetch(link.url, { signal: AbortSignal.timeout(30000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const m = (await res.text()).match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
  if (!m) throw new Error('données de la page introuvables');
  const level = JSON.parse(m[1]).props?.pageProps?.performanceIndexes?.find(p => p.piCategory === 'general')?.index;
  if (!Number.isFinite(level)) throw new Error('index général introuvable');
  const old = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : {};
  if (old.level === level) { console.log(`utmb: index inchangé (${level})`); process.exit(0); }
  writeFileSync(OUT, JSON.stringify({ level, updated: new Date().toISOString().slice(0, 10) }, null, 2) + '\n');
  console.log(`utmb: index ${old.level ?? '—'} → ${level}`);
} catch (e) {
  console.log(`::warning::utmb: ${e.message} ; index inchangé`);
}
