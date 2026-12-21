# Galet, alpha 0.1.0

Framework CSS minimal : HTML sémantique, CSS natif, rien de superflu.
Un fichier, environ 3,1 Ko minifié et compressé (gzip), sans JavaScript ni compilation.

```html
<link rel="stylesheet" href="galet.min.css">
```

Règle du projet : ne jamais ajouter de complexité pour un problème que le navigateur sait déjà résoudre.

## Règles pour les humains et les agents IA

1. Écris du HTML sémantique. N'invente pas de classes : il n'en existe que trois.
2. Mets `header`, `main` et `footer` directement dans `body` : ils sont centrés automatiquement.
3. Personnalise par les variables, puis par ton propre CSS. Hors `@layer`, il est toujours prioritaire.

| Besoin | HTML |
|---|---|
| Colonnes adaptatives | `<div class="grid">` |
| Tableau large | `<div class="scroll"><table>` |
| Bouton secondaire | `<button class="outline">` |
| Champ | `<label>Nom <input></label>` |
| Erreur | `<input aria-invalid="true" aria-describedby="x"><small id="x">` |
| Interrupteur | `<input type="checkbox" role="switch">` |
| Champ et bouton collés | `<div role="group"><input><button>` |
| Carte | `<article>`, avec `header` et `footer` facultatifs |
| Accordéon exclusif | `<details name="groupe"><summary>` |
| Dialogue | `<dialog>`, ouvert avec `showModal()` |
| Menu | `<button popovertarget="m">` et `<menu id="m" popover><li><button>` |
| Chargement | `<button aria-busy="true">` |
| Page active | `<a aria-current="page">` dans `nav` |
| Thème forcé | `data-theme="dark"` ou `"light"`, sur `html` ou un bloc |

## Variables

`--hue` (0 à 360) recolore toute la page. Aussi : `--font`, `--mono`, `--space`, `--radius`, `--width`,
`--bg`, `--surface`, `--text`, `--muted`, `--line`, `--control`, `--accent`, `--on-accent`, `--danger`, `--ok`.

```css
:root { --hue: 260; --radius: 0; }
```

## Navigateurs

`light-dark()` et OKLCH sont indispensables : les navigateurs qui ne les connaissent pas ne sont pas pris en charge.
Sans positionnement par ancre, le menu s'ouvre au centre. Sans `::details-content`, l'accordéon s'ouvre sans animation.

## Minifier (facultatif)

`npx esbuild galet.css --minify --outfile=galet.min.css`

Projet indépendant, sans lien avec l'équipe de Pico CSS, dont il s'inspire. Licence MIT.
