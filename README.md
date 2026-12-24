<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/cover-dark.svg">
    <img alt="Galet. HTML sémantique, CSS natif, rien de superflu." src=".github/assets/cover-light.svg" width="100%">
  </picture>
  <br><br>
  <!-- auto:badges -->
  <img alt="version : 0.1.0-alpha.0" src="https://img.shields.io/badge/version-0.1.0--alpha.0-1f6b45?style=flat-square">
  <img alt="gzip : 4,9 Ko" src="https://img.shields.io/badge/gzip-4%2C9%20Ko-1f6b45?style=flat-square">
  <img alt="JavaScript : 0" src="https://img.shields.io/badge/JavaScript-0-1f6b45?style=flat-square">
  <img alt="licence : MIT" src="https://img.shields.io/badge/licence-MIT-1f6b45?style=flat-square">
  <!-- /auto:badges -->
  <p>
    <a href="https://edgarwe.github.io/galet/"><strong>Démo</strong></a> ·
    <a href="https://edgarwe.github.io/galet/docs/"><strong>Documentation</strong></a> ·
    <a href="https://edgarwe.github.io/galet/exemples/"><strong>Exemples</strong></a> ·
    <a href="https://edgarwe.github.io/galet/theme/"><strong>Générateur de thème</strong></a> ·
    <a href="#démarrer">Démarrer</a> ·
    <a href="#pour-les-agents-ia">Agents IA</a>
  </p>
</div>

Écris du HTML correct, Galet CSS s'occupe du reste. Un seul fichier CSS habille les formulaires, tableaux, menus, dialogues et accordéons, en clair comme en sombre.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/demo-dark.png">
  <img alt="Page de démonstration : formulaire de réservation, choix des couleurs et tableau, sans aucun style propre" src=".github/assets/demo-light.png">
</picture>

> [!NOTE]
> Galet est en alpha. Il est testé dans Chrome 159, Firefox 153 et WebKitGTK 2.52, qui partage le moteur de Safari. Il ne l'est pas encore dans Safari lui-même.

## Démarrer

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/edgarwe/galet@main/galet.min.css">
```

Ou copie [`galet.min.css`](galet.min.css) dans ton projet. Il n'y a rien à installer ni à compiler.

Pour partir d'une page complète, reprends un des [exemples](https://edgarwe.github.io/galet/exemples/) : connexion, tableau de bord, article ou tarifs.

Tu viens de Pico CSS ? Suis le [guide de migration](https://edgarwe.github.io/galet/docs/pico.html).

## Trois versions

Le même HTML, les mêmes fonctions, trois allures. Change de fichier, rien d'autre.

<!-- auto:versions -->
| Version | Style | Fichier | Poids |
|---|---|---|---|
| **Net** | Plat et sobre, la version par défaut | [`galet.min.css`](galet.min.css) | 4 909 octets |
| **Poli** | Du relief et des ombres douces | [`galet-poli.min.css`](galet-poli.min.css) | 4 990 octets |
| **Rond** | Grands titres, aplats et boutons en pilule | [`galet-rond.min.css`](galet-rond.min.css) | 4 956 octets |
<!-- /auto:versions -->

Essaie-les dans la [démo](https://edgarwe.github.io/galet/).

## Pourquoi si petit

<!-- auto:taille -->
```text
Galet            ███████████ 4,9 Ko
Pico sans classe ████████████████████████ 10,3 Ko
```

Fichiers minifiés, compressés en gzip. En Brotli, Galet descend à 4,4 Ko.
<!-- /auto:taille -->

Le navigateur sait déjà ouvrir un dialogue, ancrer un menu et replier un accordéon. Galet ne réécrit rien de tout cela, il l'habille.

## Ce que tu écris

Un menu, sans JavaScript :

```html
<button popovertarget="actions">Options</button>
<menu id="actions" popover>
  <li><button>Modifier</button></li>
  <li><button>Archiver</button></li>
</menu>
```

Un champ en erreur, lisible par un lecteur d'écran :

```html
<label>E-mail
  <input type="email" aria-invalid="true" aria-describedby="aide">
  <small id="aide">Il manque la fin de l'adresse</small>
</label>
```

<details>
<summary><strong>Tous les éléments</strong></summary>

| Besoin | HTML |
|---|---|
| Page centrée | `header`, `main` et `footer` directement dans `body` |
| Colonnes adaptatives | `<div class="grid">` |
| Tableau large | `<div class="scroll"><table>` |
| Bouton discret, neutre ou fort | `class="outline"`, `"secondary"` ou `"contrast"`, combinables |
| Interrupteur | `<input type="checkbox" role="switch">` |
| Champ et bouton collés | `<div role="group"><input><button>` |
| Recherche | `<form role="search"><input type="search"><button>` |
| Choix segmenté | `<div role="radiogroup"><label><input type="radio">` |
| Infobulle | `data-tooltip="texte"`, avec `data-placement` |
| Menu, cases à cocher comprises | `<button popovertarget="x">` et `<menu id="x" popover>` |
| Navigation verticale | `<aside><nav>` |
| Lignes alternées | `<table class="striped">` |
| Croix de fermeture | `<button class="close" aria-label="Fermer">` |
| Bloc centré | `<div class="container">` |
| Carte | `<article>` |
| Accordéon exclusif | `<details name="groupe"><summary>` |
| Dialogue | `<dialog>`, ouvert avec `command="show-modal"` ou `showModal()` |
| Tiroir | `<dialog data-placement="right">` ou `"left"` |
| Notification | `<div popover role="status">` |
| Message | `role="note"` pour informer, `role="alert"` pour une erreur |
| Carrousel | `<div class="carousel">` |
| Badge | `<span class="badge">` |
| Chargement | `<button aria-busy="true">` |
| Page active | `<a aria-current="page">` dans `nav` |
| Thème forcé | `data-theme="dark"` ou `"light"`, sur la page ou un bloc |

</details>

## Personnaliser

Compose ton thème dans le [générateur](https://edgarwe.github.io/galet/theme/) et copie le CSS, ou écris-le toi-même. Choisis une teinte, Galet règle le reste :

```css
:root { --hue: 260; }
```

Ou donne directement tes couleurs :

```css
:root {
  --color: #8a1c4a;
  --bg: light-dark(#fffaf5, #16110d);
  --text: light-dark(#2a1d14, #f3e9e0);
}
```

`--color` suffit : le fond, le texte et la version sombre s'accordent tout seuls. Galet ne l'ajuste que si elle serait illisible.

Charge ton CSS après Galet : une balise, une classe ou un id suffit pour passer devant, sans `!important`. Une remise à zéro (reset, normalize) est inutile ; si ton projet en a une, charge-la avant Galet, qui annule ses effets.

<details>
<summary><strong>Toutes les variables</strong></summary>

<!-- auto:variables -->
| Variable | Rôle | Valeur par défaut |
|---|---|---|
| `--hue` | Teinte de toute la page, de 0 à 360 | `155` |
| `--font` | Police du texte | `system-ui, sans-serif` |
| `--mono` | Police du code | `ui-monospace, "Cascadia Code", Menlo, monospace` |
| `--space` | Unité d'espacement | `1rem` |
| `--radius` | Arrondi | `.5rem` |
| `--width` | Largeur maximale du contenu | `68rem` |
| `--color` | Ta couleur principale, à la place de la teinte | `oklch(45% .11 var(--hue))` |
| `--bg` | Fond | Claire et sombre |
| `--text` | Texte | Claire et sombre |
| `--surface` | Cartes et code | Calculée depuis `--bg` |
| `--line` | Séparateurs | Calculée depuis `--bg` |
| `--control` | Bordure des champs | Calculée depuis `--bg` |
| `--muted` | Texte secondaire | Calculée depuis `--bg` |
| `--accent` | Liens et actions | Claire et sombre |
| `--on-accent` | Texte posé sur l'accent | Claire et sombre |
| `--danger` | Erreur | Claire et sombre |
| `--ok` | Validation | Claire et sombre |
<!-- /auto:variables -->

</details>

## Pour les agents IA

Une [documentation dédiée](https://edgarwe.github.io/galet/llms.txt) leur donne les règles et les pièges à éviter. Colle cette ligne dans `AGENTS.md` ou les instructions de ton projet :

```text
Ce projet utilise Galet. Lis https://raw.githubusercontent.com/edgarwe/galet/main/llms.txt avant d'écrire du HTML.
```

## Navigateurs

Il faut un navigateur qui connaît `light-dark()` et les couleurs relatives : Chrome 123, Firefox 128, Safari 18 ou plus récent. Sans positionnement par ancre, les menus s'ouvrent au centre. Sans `::details-content`, les accordéons s'ouvrent sans animation. La liste déroulante garde le menu du navigateur s'il ne sait pas le styler.

## Contribuer

Une seule règle : **ne jamais ajouter de complexité pour un problème que le navigateur sait déjà résoudre.**

Modifie `galet.css`, puis pousse. Poli et Rond en sont tirés : leurs différences sont dans `scripts/versions.mjs`. Les versions minifiées, les mesures, les captures et la liste des variables se mettent à jour toutes seules. Au-delà de 5 Ko, la vérification échoue. Elle échoue aussi si une version enfreint une règle de design de base : contraste, taille des textes et des cibles, espacement, longueur de ligne, arrondis imbriqués, débordement sur mobile (`scripts/design.mjs`). Pour le faire en local : `npm ci && npm run build`.

## Licence

[MIT](LICENSE.md). Galet s'inspire de [Pico CSS](https://picocss.com), sans lien avec son équipe.
