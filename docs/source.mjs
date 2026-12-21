// Source unique des deux docs. `npm run build` en tire docs/index.html (humains) et llms.txt (agents IA).
//
// texte  : HTML, pour les humains
// regles : Markdown, pour les agents
// code   : l'exemple, identique dans les deux docs. Il est affiché en vrai, sauf si `rendu` vaut false.
// {{variables}}, {{version}} et {{taille}} sont remplacés à la génération.

const brut = 'https://raw.githubusercontent.com/edgarwe/galet/main/llms.txt';

export const sections = [
  {
    id: 'demarrer',
    titre: 'Démarrer',
    texte: `
      <p>Ajoute une feuille de style, puis écris du HTML. Il n'y a rien à installer ni à compiler, et aucun JavaScript.</p>
      <p>Place <code>header</code>, <code>main</code> et <code>footer</code> directement dans <code>body</code> : c'est ce qui centre la page et lui donne ses marges.</p>`,
    code: `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width">
  <title>Mon site</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/edgarwe/galet@main/galet.min.css">
</head>
<body>
  <header>…</header>
  <main>
    <section>…</section>
    <section>…</section>
  </main>
  <footer>…</footer>
</body>
</html>`,
    rendu: false,
    apres: `<p>L'adresse ci-dessus suit la dernière version, qui peut encore changer pendant l'alpha. Pour un site en production, copie <a href="https://github.com/edgarwe/galet/blob/main/galet.min.css">galet.min.css</a> dans ton projet.</p>`,
    regles: [
      '`header`, `main` et `footer` sont des enfants directs de `body`. Sinon la page perd sa largeur maximale et ses marges.',
      'Si un framework impose un conteneur (`<div id="root">`), mets `class="container"` sur `header`, `main` et `footer`.',
      'Des `section` qui se suivent sont déjà espacées. N\'ajoute pas de marge.',
      'En production, copie `galet.min.css` dans le projet : l\'adresse `@main` change avec chaque version.',
    ],
  },
  {
    id: 'colonnes',
    titre: 'Colonnes',
    texte: `<p><code>.grid</code> répartit ses enfants en colonnes égales. Une colonne passe à la ligne quand elle ferait moins de 16&nbsp;rem, donc aucun point de rupture n'est à prévoir.</p>`,
    code: `<div class="grid">
  <label>Prénom <input autocomplete="given-name"></label>
  <label>Nom <input autocomplete="family-name"></label>
</div>`,
    apres: `<p>Pour centrer un bloc ailleurs que dans <code>body</code>, mets-lui <code>.container</code> : il prend la largeur de la page et ses marges.</p>`,
    regles: [
      '`.grid` : colonnes égales, 16rem au minimum, retour à la ligne automatique. Aucune media query à écrire.',
      '`.container` : largeur maximale `--width`, centré, avec des marges. Inutile sur les `header`, `main` et `footer` placés dans `body`, qui l\'ont déjà. Sans classe, un bloc prend toute la largeur de son parent.',
      'Pour des colonnes inégales, écris ton propre `grid-template-columns`.',
    ],
  },
  {
    id: 'boutons',
    titre: 'Boutons',
    texte: `
      <p>Un bouton est plein par défaut. Garde ce style pour l'action principale et mets <code>.outline</code> sur les autres. Un bouton <code>reset</code> est déjà discret sans classe.</p>
      <p><code>.secondary</code> donne un ton neutre et <code>.contrast</code> le ton le plus fort. Les deux se combinent avec <code>.outline</code> et marchent aussi sur un lien.</p>
      <p><code>aria-busy="true"</code> affiche un indicateur de chargement, sur un bouton comme sur un texte. Il n'empêche pas de recliquer : c'est à ton code de le faire.</p>`,
    code: `<button>Enregistrer</button>
<button class="secondary">Dupliquer</button>
<button class="contrast">Publier</button>
<button class="outline">Annuler</button>
<button class="outline secondary">Plus tard</button>
<button class="outline contrast">Aperçu</button>
<button type="reset">Effacer</button>
<button aria-busy="true">Envoi en cours</button>
<button disabled>Indisponible</button>
<a href="#boutons" role="button">Lien en forme de bouton</a>`,
    regles: [
      'Une seule action pleine par groupe, les autres en `.outline`.',
      '`.secondary` : ton neutre. `.contrast` : ton le plus fort. Combinables avec `.outline`, et valables sur `<a class="secondary">` ou `<a class="contrast">`.',
      '`type="reset"` est déjà discret : pas de `.outline`.',
      '`<input type="submit">` et `<input type="button">` ont le même style, mais préfère `<button>`.',
      '`disabled` grise et bloque le bouton. Sur un lien, `aria-disabled="true"` le grise seulement : retire aussi son `href`.',
      'Dans un formulaire, un bouton qui n\'envoie rien porte `type="button"`.',
      'Lien en forme de bouton : `<a role="button" href="…">`. Un lecteur d\'écran l\'annonce comme un bouton, donc préfère un lien normal quand le style n\'est pas indispensable.',
      '`aria-busy="true"` affiche l\'indicateur, y compris sur un `<p>`. Il ne bloque pas les clics : fais-le en JavaScript, et retire l\'attribut à la fin.',
    ],
  },
  {
    id: 'champs',
    titre: 'Champs',
    texte: `
      <p>Mets le champ dans son <code>label</code>. Il prend toute la largeur, et le texte d'aide va dans un <code>small</code> juste après lui. Un <code>textarea</code> grandit avec son contenu dans les navigateurs qui le permettent.</p>`,
    code: `<form>
  <label>E-mail
    <input type="email" autocomplete="email" aria-describedby="aide-mail" required>
    <small id="aide-mail">Pour la confirmation seulement</small>
  </label>
  <label>Intervention
    <select><option>Révision complète</option><option>Freins</option></select>
  </label>
  <label>Message <textarea></textarea></label>
  <label>Date <input type="date"></label>
  <label>Photo <input type="file"></label>
  <button>Envoyer</button>
</form>`,
    regles: [
      'Structure : `<label>Texte <input> <small>aide</small></label>`. Le `small` suit immédiatement le champ.',
      'Relie l\'aide au champ avec `aria-describedby`.',
      'Un `placeholder` ne remplace jamais le `label`.',
      'Tous les types de champ sont stylés : `type="text"`, `type="password"`, `type="tel"`, `type="url"`, `date`, `time`, `color`, `file`, `range`, et `<select multiple>`. Galet garde les sélecteurs du navigateur.',
      'Pour bloquer tout un groupe : `<fieldset disabled>`. Un `label` grisé seul : `aria-disabled="true"`.',
      '`input`, `select` et `textarea` font déjà 100 % de large.',
    ],
  },
  {
    id: 'erreurs',
    titre: 'Erreurs de saisie',
    texte: `
      <p>Avec <code>required</code> ou <code>type="email"</code>, le navigateur vérifie déjà la saisie et Galet colore le champ une fois que la personne l'a rempli.</p>
      <p>Pour une erreur trouvée par ton serveur, ajoute <code>aria-invalid="true"</code> : la bordure et le <code>small</code> qui suit passent en rouge, avec une icône. Avec <code>"false"</code>, ils passent en vert.</p>`,
    code: `<label>E-mail
  <input type="email" value="camille@exemple" aria-invalid="true" aria-describedby="erreur-mail">
  <small id="erreur-mail">Il manque la fin de l'adresse, par exemple .ch</small>
</label>
<label>Nom
  <input value="Camille Rochat" aria-invalid="false" aria-describedby="ok-nom">
  <small id="ok-nom">C'est noté</small>
</label>
<label><input type="checkbox" aria-invalid="true"> J'accepte les conditions</label>`,
    regles: [
      'Laisse d\'abord faire la validation native : `required`, `type`, `pattern`, `min`, `max`.',
      'Erreur venue du serveur : `aria-invalid="true"` sur le champ et message dans le `small` qui suit. Retire l\'attribut une fois l\'erreur corrigée.',
      'Cases et options acceptent aussi `aria-invalid="true"`. L\'icône apparaît dans les champs de texte seulement.',
      '`aria-invalid="false"` signifie « validé » et passe au vert, `small` compris. Ne le mets pas par défaut.',
    ],
  },
  {
    id: 'choix',
    titre: 'Cases, options et interrupteurs',
    texte: `<p>Ici, le champ vient avant son texte. Réunis les choix liés dans un <code>fieldset</code>. Un interrupteur est une case à cocher avec <code>role="switch"</code>, à réserver aux réglages qui s'appliquent tout de suite.</p>`,
    code: `<fieldset>
  <legend>Dépôt</legend>
  <label><input type="radio" name="depot" checked> Le matin</label>
  <label><input type="radio" name="depot"> Le soir</label>
</fieldset>
<label><input type="checkbox"> J'accepte les conditions</label>
<label><input type="checkbox" role="switch" checked> Me prévenir par SMS</label>`,
    regles: [
      'Le champ vient avant le texte, dans le `label`.',
      'Les options d\'un même groupe partagent un `name` et vont dans `<fieldset><legend>`.',
      'Case « en partie cochée » : `element.indeterminate = true` en JavaScript, le navigateur l\'affiche.',
      'Interrupteur : `<input type="checkbox" role="switch">`, jamais une `div`.',
    ],
  },
  {
    id: 'groupe',
    titre: 'Champ et bouton collés',
    texte: `<p><code>role="group"</code> colle ses enfants sur une ligne. Le champ occupe la place libre et le bouton garde sa taille. <code>role="search"</code> fait pareil, en arrondi, et <code>type="search"</code> ajoute la loupe.</p>
      <p>Pour une série de boutons, <code>aria-current="true"</code> marque celui qui est actif.</p>`,
    code: `<form role="search">
  <input type="search" aria-label="Rechercher un vélo">
  <button>Chercher</button>
</form>
<form>
  <div role="group" aria-label="Lettre d'information">
    <input type="email" aria-label="E-mail" autocomplete="email">
    <button>S'abonner</button>
  </div>
</form>
<div role="group" aria-label="Affichage">
  <button class="outline" aria-current="true">Jour</button>
  <button class="outline">Semaine</button>
  <button class="outline">Mois</button>
</div>`,
    regles: [
      '`role="group"` : enfants collés sur une ligne. Place les champs directement dedans, sans `label` autour, et nomme-les avec `aria-label`.',
      '`role="search"` sur un `form` : même chose, en arrondi. Champ et bouton directement dedans, sans `div`.',
      'Bouton actif d\'une série : `aria-current="true"`.',
      'N\'utilise pas `role="group"` ou `role="search"` pour autre chose : tout élément qui les porte devient une ligne.',
    ],
  },
  {
    id: 'mesures',
    titre: 'Curseur et progression',
    texte: `<p>Ces éléments prennent toute la largeur. Le curseur et la progression suivent la couleur de la page, alors que <code>meter</code> garde celles du navigateur : vert, jaune ou rouge selon la mesure.</p>`,
    code: `<label>Volume <input type="range" min="0" max="10" value="6"></label>
<label>Avancement <progress value="2" max="3">2 sur 3</progress></label>
<label>Import en cours <progress></progress></label>
<label>Espace utilisé <meter value="0.6">60 %</meter></label>`,
    regles: [
      'Durée inconnue : `<progress>` sans `value`, il s\'anime tout seul.',
      '`progress` pour une tâche en cours, `meter` pour une mesure. Écris la valeur en texte à l\'intérieur.',
      '`meter` garde les couleurs du navigateur, sans suivre `--accent`.',
    ],
  },
  {
    id: 'carte',
    titre: 'Carte',
    texte: `<p>Un <code>article</code> est une carte. Son <code>header</code> et son <code>footer</code> sont facultatifs.</p>`,
    code: `<article>
  <header>Randonneuse</header>
  <p>Révision complète, prête jeudi.</p>
  <footer><button class="outline">Voir le détail</button></footer>
</article>`,
    regles: [
      'Carte : `<article>`, avec `header` et `footer` facultatifs.',
      'N\'imbrique pas les cartes : elles ont le même fond et se confondent.',
      'Tout `article` devient une carte. Pour un long texte sans fond, utilise `section`.',
    ],
  },
  {
    id: 'navigation',
    titre: 'Navigation',
    texte: `
      <p>Un <code>nav</code> place ses enfants aux deux bouts de la ligne et passe à la ligne sur mobile. Signale la page active avec <code>aria-current="page"</code>.</p>
      <p>Pour un fil d'Ariane, écris <code>aria-label="breadcrumb"</code> exactement ainsi, en anglais : c'est ce mot qui ajoute les barres obliques. Dans un <code>aside</code>, la navigation devient verticale.</p>`,
    code: `<nav aria-label="Atelier">
  <strong>Atelier</strong>
  <ul>
    <li><a href="#navigation" aria-current="page">Vélos</a></li>
    <li><a href="#navigation">Tarifs</a></li>
  </ul>
</nav>
<nav aria-label="breadcrumb">
  <ol>
    <li><a href="#navigation">Accueil</a></li>
    <li><a href="#navigation" aria-current="page">Vélos</a></li>
  </ol>
</nav>
<aside>
  <nav aria-label="Rubriques">
    <ul>
      <li><a href="#navigation" aria-current="page">Réglages</a></li>
      <li><a href="#navigation">Factures</a></li>
    </ul>
  </nav>
</aside>`,
    regles: [
      'Structure : `nav` avec la marque, puis une liste de liens. Un `aria-label` par `nav`.',
      'Page active : `aria-current="page"`, jamais une classe.',
      'Fil d\'Ariane : `aria-label="breadcrumb"`, mot exact à ne pas traduire.',
      'Navigation verticale : place le `nav` dans un `aside`.',
      'Un `nav` accepte aussi des boutons et un menu natif (`popover`).',
      'Pas de menu hamburger à ajouter : les liens passent à la ligne. S\'il y en a trop, utilise un menu natif (`popover`).',
    ],
  },
  {
    id: 'menu',
    titre: 'Menu',
    texte: `
      <p>Le navigateur ouvre le menu, le ferme avec Échap ou un clic à côté, et rend le focus au bouton. Il suffit que <code>popovertarget</code> reprenne l'<code>id</code> du menu.</p>
      <p>Pour qu'un choix ferme aussi le menu, ajoute <code>popovertargetaction="hide"</code> sur l'entrée. Un menu peut aussi contenir des cases à cocher ou des options : il défile s'il est long.</p>`,
    code: `<button class="outline" popovertarget="actions">Options</button>
<menu id="actions" popover>
  <li><button popovertarget="actions" popovertargetaction="hide">Modifier</button></li>
  <li><button popovertarget="actions" popovertargetaction="hide">Archiver</button></li>
  <li><a href="#menu">Aide</a></li>
</menu>
<button class="outline secondary" popovertarget="filtres">Filtrer</button>
<menu id="filtres" popover>
  <li><label><input type="checkbox" checked> Route</label></li>
  <li><label><input type="checkbox"> Cargo</label></li>
  <li><label><input type="checkbox"> Pliant</label></li>
</menu>`,
    regles: [
      'Menu : `<button popovertarget="ID">` et `<menu id="ID" popover>` avec des `li` contenant un `button` ou un `a`.',
      'Place le `menu` juste après son bouton : c\'est ce qui ajoute la flèche.',
      'Choix multiple ou unique : `<li><label><input type="checkbox">` ou `type="radio"`. Entrée active : `aria-current="true"`.',
      'Aucun JavaScript pour ouvrir, fermer ou placer le menu. Pas de Floating UI ni de Popper.',
      'Une entrée ne ferme le menu que si elle porte `popovertarget="ID" popovertargetaction="hide"`.',
      'N\'ajoute pas `role="menu"` : ce rôle exige une navigation aux flèches que le HTML natif ne fournit pas.',
      '`popover` fonctionne aussi sur une `div`, pour une bulle d\'information.',
    ],
  },
  {
    id: 'dialogue',
    titre: 'Dialogue',
    texte: `
      <p><code>command="show-modal"</code> ouvre le dialogue sans JavaScript, dans Chrome et Edge 135, Firefox 144, Safari 26.2 et les versions suivantes. Pour des navigateurs plus anciens, appelle <code>showModal()</code> depuis un script.</p>
      <p>Dans un <code>form method="dialog"</code>, chaque bouton ferme le dialogue. <code>button.close</code> affiche une croix, à placer dans l'en-tête. La page derrière ne défile plus tant que le dialogue est ouvert.</p>`,
    code: `<button command="show-modal" commandfor="annulation">Annuler la réservation</button>
<dialog id="annulation" aria-labelledby="titre-annulation">
  <h2 id="titre-annulation">Annuler la réservation ?</h2>
  <p>Le créneau sera proposé à quelqu'un d'autre.</p>
  <form method="dialog">
    <button>Annuler la réservation</button>
    <button class="outline" autofocus>La garder</button>
  </form>
</dialog>
<button class="outline" command="show-modal" commandfor="horaires">Voir les horaires</button>
<dialog id="horaires" aria-labelledby="titre-horaires">
  <header>
    <span id="titre-horaires">Horaires</span>
    <button class="close" aria-label="Fermer" command="close" commandfor="horaires"></button>
  </header>
  <p>Du mardi au samedi, de 9 h à 18 h.</p>
  <footer><button command="close" commandfor="horaires">Compris</button></footer>
</dialog>`,
    regles: [
      'Ouverture : `command="show-modal" commandfor="ID"`, ou `element.showModal()` pour les navigateurs d\'avant Chrome 135, Firefox 144 ou Safari 26.2.',
      'N\'écris jamais l\'attribut `open` à la main : le dialogue s\'afficherait sans fond ni piège à focus.',
      'Fermeture : un bouton dans `<form method="dialog">`. Lis le choix avec `dialog.returnValue` et la `value` du bouton.',
      'Nomme le dialogue avec `aria-labelledby`. Mets `autofocus` sur le choix sans danger.',
      '`<header>` écarte le titre et la croix aux deux bouts, `<footer>` aligne les boutons à la fin.',
      'Croix : `<button class="close" aria-label="Fermer" command="close" commandfor="ID"></button>`, vide et toujours avec `aria-label`.',
      'Dans un autre formulaire du dialogue, un bouton `formmethod="dialog"` ferme sans envoyer et prend déjà le style discret.',
    ],
  },
  {
    id: 'accordeon',
    titre: 'Accordéon',
    texte: `<p>Des <code>details</code> qui partagent le même <code>name</code> ne s'ouvrent qu'un à la fois. Sans <code>name</code>, ils sont indépendants. Avec <code>role="button"</code>, le titre prend l'allure d'un bouton et accepte les mêmes classes.</p>`,
    code: `<details name="faq" open>
  <summary>Faut-il réserver ?</summary>
  <p>Oui, la veille au plus tard.</p>
</details>
<details name="faq">
  <summary>Combien de temps dure une révision ?</summary>
  <p>Deux jours en moyenne.</p>
</details>
<hr>
<details>
  <summary role="button" class="outline">Voir les conditions</summary>
  <p>Annulation gratuite jusqu'à la veille.</p>
</details>`,
    regles: [
      'Accordéon : `<details><summary>`. Le même `name` n\'en laisse qu\'un d\'ouvert.',
      'Place les `details` côte à côte, sans élément entre eux, pour qu\'ils forment un bloc.',
      'Titre en forme de bouton : `<summary role="button">`, avec `.outline`, `.secondary` ou `.contrast` au besoin.',
      'L\'animation est déjà là. N\'en ajoute pas en JavaScript.',
    ],
  },
  {
    id: 'tableau',
    titre: 'Tableau',
    texte: `<p>Entoure un tableau large de <code>.scroll</code> : c'est lui qui défile sur mobile, pas la page. <code>tabindex</code>, <code>role</code> et <code>aria-label</code> permettent de le faire défiler au clavier. <code>.striped</code> colore une ligne sur deux.</p>`,
    code: `<div class="scroll" role="region" aria-label="Réparations du jour" tabindex="0">
  <table class="striped">
    <caption>Réparations du jour</caption>
    <thead><tr><th scope="col">Vélo</th><th scope="col">Travail</th><th scope="col">Prix</th></tr></thead>
    <tbody>
      <tr><td>Randonneuse</td><td>Révision</td><td>120 CHF</td></tr>
      <tr><td>Cargo</td><td>Freins</td><td>85 CHF</td></tr>
    </tbody>
    <tfoot><tr><th scope="row" colspan="2">Total</th><td>205 CHF</td></tr></tfoot>
  </table>
</div>`,
    regles: [
      'Entoure tout tableau large de `<div class="scroll" role="region" aria-label="…" tabindex="0">`.',
      '`<table class="striped">` : une ligne sur deux colorée. `tfoot` : total, séparé et en gras.',
      'Écris `thead`, `tbody`, `caption` et `scope`. Les chiffres sont déjà alignés entre eux.',
    ],
  },
  {
    id: 'texte',
    titre: 'Texte',
    texte: `<p>Titres, listes, citations et code n'ont besoin de rien. Regroupe un titre et son sous-titre dans <code>hgroup</code>.</p>`,
    code: `<hgroup>
  <h3>Entretenir sa chaîne</h3>
  <p>Dix minutes par mois suffisent.</p>
</hgroup>
<p>Un <a href="#texte">lien</a>, un mot <strong>important</strong>, un passage <mark>surligné</mark>, du <code>code</code> et la touche <kbd>Échap</kbd>.</p>
<p>Prix : <del>95 CHF</del> <ins>85 CHF</ins>, <abbr title="taxe sur la valeur ajoutée">TVA</abbr> comprise. H<sub>2</sub>O, 25 m<sup>2</sup>.</p>
<blockquote><p>Une chaîne propre s'use moins vite.</p><footer><cite>Le carnet de l'atelier</cite></footer></blockquote>
<address>Rue du Lac 4, Lausanne</address>
<ul><li>Dégraisser</li><li>Sécher</li><li>Huiler</li></ul>
<dl><dt>Cassette</dt><dd>Les pignons de la roue arrière.</dd></dl>
<hr>
<pre><code>npm run build</code></pre>`,
    regles: [
      'Aussi stylés sans classe : `<h1>` à `<h6>` (`<h4>`, `<h5>`), `<ol>`, `<samp>`, `<figure>`, `<figcaption>`, `<img>`, `<svg>`, `<video>`, `<canvas>`, `<iframe>`.',
      'Source d\'une citation : `<blockquote>…<footer><cite>`. Texte ajouté ou retiré : `<ins>` et `<del>`. Sigle : `<abbr title="…">`.',
      'Un `<svg>` sans attribut `fill` prend la couleur du texte. Pour une icône au trait, écris `fill="none"` sur le `svg`.',
      '`hidden` cache toujours l\'élément, même si ton CSS change son `display`.',
      'Écriture de droite à gauche : `dir="rtl"` sur `html`, la mise en page suit.',
      'Choisis le niveau de titre selon le plan de la page, jamais selon sa taille.',
      'Les images et vidéos ne débordent jamais. N\'ajoute pas `max-width`.',
    ],
  },
  {
    id: 'infobulle',
    titre: 'Infobulle',
    texte: `<p><code>data-tooltip</code> affiche un court texte au survol et au clavier. <code>data-placement</code> le place en bas, à gauche ou à droite, sinon il va au-dessus.</p>`,
    code: `<button data-tooltip="Enregistre le brouillon">Haut</button>
<button class="outline" data-tooltip="Sous le bouton" data-placement="bottom">Bas</button>
<button class="outline" data-tooltip="Avant" data-placement="left">Gauche</button>
<button class="outline" data-tooltip="Après" data-placement="right">Droite</button>
<p>Le <span data-tooltip="Changement de vitesse" tabindex="0">dérailleur</span> se règle en dix minutes.</p>`,
    regles: [
      'Infobulle : `data-tooltip="texte court"`, avec `data-placement="bottom"`, `"left"` ou `"right"` au besoin.',
      'Sur un texte, ajoute `tabindex="0"` pour le clavier.',
      'Ne mets jamais une information indispensable dans une infobulle : elle n\'apparaît pas au toucher et n\'est pas lue partout. Un bouton sans texte garde son `aria-label`.',
      'Une infobulle est coupée dans un conteneur qui défile (`.scroll`) et au bord de l\'écran : change alors `data-placement`. Pour un contenu riche, utilise `popover`.',
    ],
  },
  {
    id: 'theme',
    titre: 'Clair et sombre',
    texte: `
      <p>Galet suit le réglage de l'appareil. Pour forcer un thème, mets <code>data-theme="light"</code> ou <code>"dark"</code> sur <code>html</code>, ou sur un seul bloc.</p>`,
    code: `<article data-theme="dark">
  <p>Ce bloc reste sombre. <a href="#theme">Ce lien</a> garde un bon contraste.</p>
  <button>Continuer</button>
</article>
<article data-theme="light">
  <p>Celui-ci reste clair.</p>
</article>`,
    regles: [
      'Le thème suit l\'appareil sans rien faire. Force-le avec `data-theme="dark"` ou `"light"` sur `html` ou sur un bloc.',
      'N\'écris pas de `@media (prefers-color-scheme)` pour les couleurs : utilise `light-dark(clair, sombre)`.',
    ],
  },
  {
    id: 'variables',
    titre: 'Personnaliser',
    texte: `
      <p>Change une variable sur <code>:root</code>, dans ton propre CSS. Pour les couleurs, deux façons : <code>--hue</code> choisit une teinte et Galet règle le reste, <code>--color</code> prend directement ta couleur. Ajoute <code>--bg</code> et <code>--text</code> pour choisir aussi le fond et le texte.</p>
      <label>Teinte : <output id="valeur-teinte">155</output> <input id="teinte" type="range" min="0" max="360" value="155"></label>
      <fieldset><legend>Ou des couleurs précises</legend><div role="group">
        <label>Principale <input id="couleur" type="color" value="#036639"></label>
        <label>Fond <input id="fond" type="color" value="#fcfefd"></label>
        <label>Texte <input id="encre" type="color" value="#1a251d"></label>
      </div></fieldset>
      <pre tabindex="0"><code id="code-couleurs"></code></pre>
      <p><button class="outline" id="defaut">Couleurs par défaut</button></p>`,
    code: `:root {
  --color: #8a1c4a;
  --bg: light-dark(#fffaf5, #16110d);
  --text: light-dark(#2a1d14, #f3e9e0);
  --radius: .25rem;
}`,
    langue: 'css',
    rendu: false,
    apres: `
      <p>Galet assombrit ou éclaircit <code>--color</code> seulement si elle serait illisible, et calcule la version sombre. Pour imposer une couleur au ton près, définis <code>--accent</code> et <code>--on-accent</code>.</p>
      {{variables}}
      <p>Les couleurs se calculent sur <code>:root</code> : changer <code>--hue</code> ou <code>--color</code> sur un seul bloc n'a pas d'effet. Pour recolorer un bloc, redéfinis <code>--accent</code> et <code>--on-accent</code> sur lui.</p>`,
    regles: [
      'Change les variables sur `:root`, hors de `@layer`. Couleur de marque connue : `--color: #8a1c4a`. Sinon, une simple teinte : `--hue: 260`. N\'utilise pas les deux, `--color` l\'emporte.',
      'Fond et texte : `--bg` et `--text`, toujours en paire `light-dark(clair, sombre)`. `--surface`, `--line`, `--control` et `--muted` en dépendent.',
      '`--accent` est `--color`, assombrie ou éclaircie seulement si elle serait illisible. Pour un ton exact, définis `--accent`.',
      '`--hue` et `--color` n\'agissent que sur `:root`. Sur un bloc, redéfinis directement `--accent` et `--on-accent`. `--space` et `--radius` marchent aussi localement.',
      'Si tu changes `--accent`, change aussi `--on-accent` et garde un contraste de 4,5:1 entre les deux, en clair et en sombre.',
      'N\'écris aucune couleur en dur dans les composants : utilise les variables ci-dessous.',
      'Si la page change `--hue` ou `--color`, `--danger` et `--ok` gardent leur teinte : c\'est voulu.',
    ],
  },
  {
    id: 'css',
    titre: 'Ajouter ton CSS',
    texte: `
      <p>Écris tes règles normalement. Galet vit dans des <code>@layer</code>, donc ton CSS gagne toujours, quel que soit l'ordre des fichiers, sans <code>!important</code>.</p>
      <p>La même règle vaut pour une feuille de remise à zéro (reset, normalize) : elle effacerait Galet. Retire-la, il fait déjà ce travail.</p>`,
    code: `.prix {
  color: var(--muted);
  font-size: 1.5rem;
  margin-block-end: var(--space);
}`,
    langue: 'css',
    rendu: false,
    regles: [
      'Ajoute du CSS seulement si le HTML et les variables ne suffisent pas. Laisse-le hors de `@layer` : il gagne sans `!important`.',
      'Retire tout reset ou normalize : hors `@layer`, il écrase Galet.',
      'Utilise les propriétés logiques (`margin-inline`, `padding-block`) et les unités `rem`, comme Galet.',
    ],
  },
  {
    id: 'navigateurs',
    titre: 'Navigateurs',
    texte: `
      <p>Il faut <code>light-dark()</code> et les couleurs relatives, donc au moins Chrome 123, Edge 123, Firefox 128 ou Safari 18. Sans positionnement par ancre, les menus s'ouvrent au centre de l'écran. Sans <code>::details-content</code>, les accordéons s'ouvrent sans animation.</p>
      <p>Galet {{version}} est une alpha, testée dans Chrome et pas encore dans Firefox ni Safari.</p>`,
    regles: [
      'Minimum : Chrome 123, Edge 123, Firefox 128, Safari 18 (`light-dark()` et couleurs relatives). Galet n\'est testé que dans Chrome pour l\'instant.',
      'Dégradation prévue : menu centré sans positionnement par ancre, accordéon sans animation sans `::details-content`. N\'ajoute pas de polyfill sans demande.',
      'Les animations se coupent seules avec `prefers-reduced-motion`.',
    ],
  },
  {
    id: 'agents',
    titre: 'Avec une IA',
    texte: `
      <p>Galet a une seconde doc, <a href="https://github.com/edgarwe/galet/blob/main/llms.txt">llms.txt</a>, écrite pour les agents : mêmes exemples, avec des règles directes et les pièges à éviter. Colle cette ligne dans <code>AGENTS.md</code> ou les instructions de ton projet :</p>`,
    code: `Avant d'écrire du HTML ou du CSS, lis ${brut} et suis ses règles.`,
    langue: 'text',
    rendu: false,
  },
];
