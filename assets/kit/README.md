# podpacer-kit

Socle commun de **podpacer.cc** (portail du homelab), **me.podpacer.cc** et **tmb.podpacer.cc**.
Ce dossier est la **source** ; `coudoux-tmb/assets/kit/` en est une copie à l'identique
(ne pas la modifier là-bas : modifier ici puis recopier). Le portail (dépôt homelab privé) garde son propre
code mais lit et écrit le même cookie de préférences.

| Fichier | Rôle |
|---|---|
| `podpacer-kit.css` | tokens (couleurs sombre/clair/auto, polices, rayons, rythme) et composants : en-tête `.pp-top`, popover de réglages, palette `Ctrl K`, liens communs |
| `podpacer-kit.js` | préférences partagées (cookie `pp_prefs` sur `.podpacer.cc`), thème Auto/Sombre/Clair, réglages ⚙️, palette de commandes, liens entre les sites |
| `head.html` | script anti-flash à recopier dans le `<head>` (applique le thème avant l'affichage) |

## Utilisation

```html
<link rel="stylesheet" href="/assets/kit/podpacer-kit.css">
<!-- styles du site APRÈS (accent, polices propres) -->
<script>window.PP_SITE = { id: 'me', lang: 'fr', langUrl: (l) => ({ fr: '/fr/', en: '/', es: '/es/', it: '/it/' })[l] };</script>
<script src="/assets/kit/podpacer-kit.js" defer></script>
```

Balisage : un bouton `[data-pp-cmdk]` (palette), un bouton `[data-pp-settings]` (réglages), un élément
`[data-pp-sites]` (liens podpacer · me · tmb, remplis par le kit). La palette liste automatiquement les
`main h2[id]` / `main h3[id]` et les commandes déclarées par `PP_SITE.commands()`.

## Préférences partagées

Cookie `pp_prefs` = `{"theme":"auto|dark|light","lang":"fr|en|es|it"}`, domaine `.podpacer.cc`, un an,
`SameSite=Lax; Secure`. Lu par les trois sites : un choix fait sur l'un s'applique aux autres. Sur une
autre origine (aperçu local), repli sur `localStorage`. Une page dans une autre langue que la langue
préférée bascule **une fois par session** vers sa traduction (jamais si l'URL contient `?lang=`).
