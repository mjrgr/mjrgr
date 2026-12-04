#!/usr/bin/env node
/* Lit le niveau BeTrail (API publique, https://www.betrail.run/public-api/v1/runner/level) et l'écrit dans
   data/betrail.json, lu par scripts/build.mjs. Lancé par le workflow GitHub, jamais depuis le navigateur :
   la clé d'API et l'année de naissance restent des secrets du dépôt (BETRAIL_API_ID, BETRAIL_API_KEY,
   BETRAIL_NAME, BETRAIL_BIRTH). En cas d'échec, le fichier existant est conservé et le build continue. */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'data/betrail.json');
const { BETRAIL_API_ID: id, BETRAIL_API_KEY: key, BETRAIL_NAME: name, BETRAIL_BIRTH: birth } = process.env;
if (!id || !key || !name || !birth) { console.log('betrail: secrets absents, niveau inchangé'); process.exit(0); }

try {
  const url = new URL('https://www.betrail.run/public-api/v1/runner/level');
  url.searchParams.set('name', name);
  url.searchParams.set('birth', birth);
  const res = await fetch(url, { headers: { 'X-API-ID': id, 'X-API-KEY': key }, signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const { match, level } = await res.json();
  if (!match || level == null) throw new Error('aucun coureur trouvé (nom ou année de naissance)');
  const old = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : {};
  if (String(old.level) === String(level)) { console.log(`betrail: niveau inchangé (${level})`); process.exit(0); }
  writeFileSync(OUT, JSON.stringify({ level, updated: new Date().toISOString().slice(0, 10) }, null, 2) + '\n');
  console.log(`betrail: niveau ${old.level ?? '—'} → ${level}`);
} catch (e) {
  console.log(`::warning::betrail: ${e.message} ; niveau inchangé`);
}
