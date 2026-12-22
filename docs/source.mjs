// Source unique des deux docs. `npm run build` en tire docs/index.html (humains) et llms.txt (agents IA).
//
// texte  : HTML, pour les humains
// agent  : Markdown très court, en anglais (moins de tokens), pour llms.txt
// code   : l'exemple de la doc pour humains, affiché en vrai sauf si `rendu` vaut false
// {{variables}}, {{version}}, {{taille}} et {{--nom-de-variable}} sont remplacés à la génération.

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
    apres: `<p>L'adresse ci-dessus suit la dernière version, qui peut encore changer pendant l'alpha. Pour un site en production, copie <a href="https://github.com/edgarwe/galet/blob/main/galet.min.css">galet.min.css</a> dans ton projet.</p>
      <p>Tu utilises déjà Pico CSS ? Suis le <a href="pico.html">guide pour passer de Pico à Galet</a>.</p>`,
    agent: `
- Setup: \`<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/edgarwe/galet@main/galet.min.css">\` plus the viewport meta. In production, copy the file into the project: \`@main\` changes.
- Page: \`<body><header>…</header><main><section>…</section></main><footer>…</footer></body>\`. \`header\`, \`main\`, \`footer\` directly in \`body\` get max width and margins; \`section\`s are already spaced. Long article: \`main { --width: 44rem }\`.
- If a framework forces a wrapper (\`<div id="root">\`), put \`class="container"\` on \`header\`, \`main\` and \`footer\`.`,
  },
  {
    id: 'versions',
    titre: 'Choisir une version',
    texte: `
      <p>Galet existe en trois allures, avec le même HTML et les mêmes fonctions. <code>galet.min.css</code> est Net, plat et sobre. <code>galet-poli.min.css</code> ajoute du relief et des ombres douces. <code>galet-rond.min.css</code> passe aux grands titres, aux aplats et aux boutons en pilule.</p>
      <p>Charge un seul des trois fichiers. La <a href="../index.html">démo</a> permet de les comparer.</p>
      <p>Tu n'utilises que quelques fonctions ? <a href="../a-la-carte/index.html">Galet à la carte</a> compose un fichier plus léger.</p>
      <p>Pour partir d'une page complète, reprends un des <a href="../exemples/index.html">exemples</a> : connexion, tableau de bord, article ou tarifs.</p>`,
    agent: `
- Three looks, same HTML: \`galet.min.css\` (Net, flat, default), \`galet-poli.min.css\` (soft shadows), \`galet-rond.min.css\` (large titles, pill buttons). Same URL, load only one.`,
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
    agent: `
- Columns: \`<div class="grid">\`, equal, 16rem min, wraps by itself, no media query, no margin below. Unequal columns: write your own \`grid-template-columns\`. \`.container\`: centered at \`--width\`.`,
  },
  {
    id: 'boutons',
    titre: 'Boutons',
    texte: `
      <p>Un bouton est plein par défaut. Garde ce style pour l'action principale et mets <code>.outline</code> sur les autres. Un bouton <code>reset</code> est déjà discret sans classe.</p>
      <p><code>.secondary</code> donne un ton neutre et <code>.contrast</code> le ton le plus fort. Les deux se combinent avec <code>.outline</code> et marchent aussi sur un lien.</p>
      <p><code>aria-busy="true"</code> affiche un indicateur de chargement, sur un bouton comme sur un texte. Il bloque la souris, mais pas le clavier : ton code doit ignorer un second envoi.</p>`,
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
    agent: `
- Buttons: solid by default. One solid per group, \`.outline\` for the others. \`.secondary\` = neutral, \`.contrast\` = strongest; both combine with \`.outline\` and work on \`<a>\`. \`type="reset"\` is already outlined. Destructive: \`style="--accent: var(--danger)"\`, also on badges. \`<input type="submit">\` and \`type="button"\` look the same as \`<button>\`.
- Link as button: \`<a role="button" href>\`. Disabled link: \`aria-disabled="true"\` and remove \`href\`.
- Loading: \`aria-busy="true"\` on a button or text. It blocks the mouse, not the keyboard: ignore repeat submits in JS.`,
  },
  {
    id: 'champs',
    titre: 'Champs',
    texte: `
      <p>Mets le champ dans son <code>label</code>. Il prend toute la largeur, et le texte d'aide va dans un <code>small</code> juste après lui. La liste d'un <code>&lt;select&gt;</code> prend le style de Galet dans Chrome et Edge 135 ou plus récents, et garde celui du navigateur ailleurs. Un <code>textarea</code> grandit avec son contenu dans les navigateurs qui le permettent.</p>`,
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
    agent: `
- Field: \`<label>Email <input type="email" aria-describedby="h"><small id="h">help</small></label>\`. \`small\` comes right after the field. Fields are full width. All native types are styled (\`type="text"\`, \`type="password"\`, \`type="tel"\`, \`type="url"\`, date, color, file, \`<select multiple>\`…).
- Disable a group: \`<fieldset disabled>\`.`,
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
    agent: `
- Errors: native validation (\`required\`, \`type\`, \`pattern\`) is already styled. Server error: \`aria-invalid="true"\` on the field, message in the \`small\` after it; remove the attribute once fixed. \`aria-invalid="false"\` = validated, green: never set it by default.`,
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
    agent: `
- Choices: \`<fieldset><legend>Slot</legend><label><input type="radio" name="s"> Morning</label>…</fieldset>\`, input before text. Switch: \`<input type="checkbox" role="switch">\`.`,
  },
  {
    id: 'segments',
    titre: 'Choix segmenté',
    texte: `
      <p>Pour deux à quatre choix courts, <code>role="radiogroup"</code> présente des boutons radio en une seule barre. Le clavier marche comme pour des boutons radio ordinaires.</p>`,
    code: `<div role="radiogroup" aria-label="Moment du dépôt">
  <label><input type="radio" name="moment" checked> Matin</label>
  <label><input type="radio" name="moment"> Midi</label>
  <label><input type="radio" name="moment"> Soir</label>
</div>`,
    agent: `
- Segmented control, 2 to 4 short choices: \`<div role="radiogroup" aria-label="…"><label><input type="radio" name="m" checked> Day</label>…</div>\`. Plain radio list: \`fieldset\`, without this role. Visible title: \`aria-labelledby\` instead of \`aria-label\`. Not for tabs that show panels.`,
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
    agent: `
- Joined row: \`<div role="group" aria-label="…"><input aria-label="…"><button>…</button></div>\`, no \`label\` inside. \`<form role="search">\`: same, rounded, input and button directly inside. Active button: \`aria-current="true"\`. Any element with these two roles becomes a row.`,
  },
  {
    id: 'mesures',
    titre: 'Curseur et progression',
    texte: `<p>Ces éléments prennent toute la largeur. Le curseur et la progression suivent la couleur de la page, alors que <code>meter</code> garde celles du navigateur : vert, jaune ou rouge selon la mesure.</p>`,
    code: `<label>Volume <input type="range" min="0" max="10" value="6"></label>
<label>Avancement <progress value="2" max="3">2 sur 3</progress></label>
<label>Import en cours <progress></progress></label>
<label>Espace utilisé <meter value="0.6">60 %</meter></label>`,
    agent: `
- \`<progress value max>\` for a task (no \`value\` = animated, unknown duration), \`<meter>\` for a measure (keeps browser colors), \`<input type="range">\`. All full width.`,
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
    agent: `
- Card: \`<article>\` with optional \`<header>\` and \`<footer>\`. Every \`article\` is a card: use \`section\` for plain long text. Do not nest cards (same background). Put the heading first: elsewhere it gets a top margin.`,
  },
  {
    id: 'badges',
    titre: 'Badge',
    texte: `
      <p><code>.badge</code> met en valeur un état court. Il se combine avec <code>.secondary</code> et <code>.contrast</code>.</p>`,
    code: `<p>Randonneuse <span class="badge">Prêt</span></p>
<p>Cargo <span class="badge secondary">En attente</span></p>`,
    agent: `
- Badge: \`<span class="badge">Ready</span>\`, optional \`.secondary\` or \`.contrast\`. Short status only, not clickable.`,
  },
  {
    id: 'messages',
    titre: 'Messages',
    texte: `
      <p><code>role="note"</code> encadre une information et <code>role="alert"</code> une erreur, annoncée aussitôt par les lecteurs d'écran. Une notification est un <code>popover</code> avec <code>role="status"</code> : elle flotte en bas de l'écran et se ferme avec Échap ou un clic à côté.</p>`,
    code: `<div role="note"><strong>Fermé le 24 décembre.</strong> Les vélos seront prêts le 23.</div>
<div role="alert"><strong>Paiement refusé.</strong> Essaie une autre carte.</div>
<button class="outline" popovertarget="enregistre">Enregistrer</button>
<div id="enregistre" popover role="status">Prix enregistrés</div>`,
    agent: `
- Message box: \`<div role="note">\` (info) or \`<div role="alert">\` (error, announced at once). No warning style: use a note starting with a bold word. An empty one stays invisible: fill it from JS.
- Toast: \`<div id="t" popover role="status">Saved</div>\`, opened by \`popovertarget="t"\` or \`showPopover()\`. It does not close by itself: call \`hidePopover()\` after a few seconds.`,
  },
  {
    id: 'carrousel',
    titre: 'Carrousel',
    texte: `
      <p><code>.carousel</code> aligne ses enfants sur une ligne qui défile et s'arrête sur chacun. <code>tabindex</code>, <code>role</code> et <code>aria-label</code> permettent de le faire défiler au clavier.</p>`,
    code: `<div class="carousel" role="region" aria-label="Vélos de prêt" tabindex="0">
  <article><h3>Le citadin</h3><p>Trois vitesses et un panier.</p></article>
  <article><h3>Le cargo</h3><p>Une caisse à l'avant.</p></article>
  <article><h3>Le pliant</h3><p>Il monte dans le train.</p></article>
  <article><h3>L'électrique</h3><p>Pour les côtes.</p></article>
</div>`,
    agent: `
- Carousel: \`<div class="carousel" role="region" aria-label="…" tabindex="0"><article>…</article>…</div>\`, scrolls sideways, no JS, no arrows.`,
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
    agent: `
- Nav: \`<nav aria-label="…"><strong>Brand</strong><ul><li><a href aria-current="page">…</a></li></ul></nav>\`. Active page: \`aria-current\`, never a class. Buttons, menus and switches go in the \`ul\` too, each in its \`li\`. Vertical: put \`nav\` in \`<aside>\`. Links wrap, no hamburger needed; if too many, use a menu or a drawer.
- Breadcrumb: \`<nav aria-label="breadcrumb"><ol>\`, this exact word, never translated; last item \`<li aria-current="page">\`, no link.`,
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
    agent: `
- Menu: \`<button popovertarget="m">…</button><menu id="m" popover><li><button popovertarget="m" popovertargetaction="hide">Edit</button></li><li><a href>…</a></li></menu>\`. \`menu\` right after its button (adds the arrow). Without \`popovertargetaction="hide"\` an item does not close it, except one that opens a dialog. Choices: \`<li><label><input type="checkbox"> …</label></li>\`. Active item: \`aria-current="true"\`. No JS, no positioning library, no \`role="menu"\`. \`popover\` also works on a \`div\`.`,
  },
  {
    id: 'dialogue',
    titre: 'Dialogue',
    texte: `
      <p><code>command="show-modal"</code> ouvre le dialogue sans JavaScript, dans Chrome et Edge 135, Firefox 144, Safari 26.2 et les versions suivantes. Pour des navigateurs plus anciens, appelle <code>showModal()</code> depuis un script.</p>
      <p>Dans un <code>form method="dialog"</code>, chaque bouton ferme le dialogue. Si des champs sont obligatoires, mets <code>command="close"</code> ou <code>formnovalidate</code> sur le bouton Annuler, sinon la validation l'empêche de fermer. <code>button.close</code> affiche une croix, à placer dans l'en-tête. La page derrière ne défile plus tant que le dialogue est ouvert.</p>`,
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
    agent: `
- Dialog: \`<button command="show-modal" commandfor="d">…</button><dialog id="d" aria-labelledby="t"><header><span id="t">Title</span><button class="close" aria-label="Close" command="close" commandfor="d"></button></header><p>…</p><footer>buttons</footer></dialog>\`. The \`.close\` button stays empty and needs \`aria-label\`. \`header\` and \`footer\` must be direct children of \`dialog\`.
- Dialog with fields: \`<form id="f" method="dialog">fields</form><footer><button class="outline" command="close" commandfor="d">Cancel</button><button form="f" value="ok">Save</button></footer>\`. Submitting closes it, choice in \`returnValue\`. A Cancel using \`formmethod="dialog"\` (already outlined) also needs \`formnovalidate\`, or empty \`required\` fields block it.
- \`command\` needs Chrome 135, Firefox 144, Safari 26.2; before that, call \`showModal()\`. Never write the \`open\` attribute by hand. \`autofocus\` on the safe choice.`,
  },
  {
    id: 'tiroir',
    titre: 'Tiroir',
    texte: `
      <p>Avec <code>data-placement="right"</code> ou <code>"left"</code>, un dialogue devient un panneau collé au bord, pour un panier, des filtres ou un menu mobile. <code>closedby="any"</code> le ferme aussi d'un clic à côté, là où le navigateur le permet.</p>`,
    code: `<button class="outline" command="show-modal" commandfor="panier">Voir le panier</button>
<dialog id="panier" data-placement="right" closedby="any" aria-labelledby="titre-panier">
  <header>
    <span id="titre-panier">Panier</span>
    <button class="close" aria-label="Fermer" command="close" commandfor="panier"></button>
  </header>
  <p>Une chambre à air, 12 CHF.</p>
  <footer><button command="close" commandfor="panier">Continuer</button></footer>
</dialog>`,
    agent: `
- Drawer: same as a dialog plus \`data-placement="right"\` or \`"left"\`, for a cart, filters or mobile menu (links: \`<aside><nav>\` inside). \`closedby="any"\` also closes it on an outside click.`,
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
    agent: `
- Accordion: adjacent \`<details name="g"><summary>…</summary>…</details>\`; same \`name\` = one open at a time. Already animated. Button look: \`<summary role="button" class="outline">\`.`,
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
    agent: `
- Table: \`<div class="scroll" role="region" aria-label="…" tabindex="0"><table class="striped">\`, with \`caption\`, \`thead\`, \`tbody\`, \`tfoot\` (total, bold), \`scope\`. \`.scroll\` makes it scroll on mobile; \`.striped\` is optional.`,
  },
  {
    id: 'texte',
    titre: 'Texte',
    texte: `<p>Titres, listes, citations et code n'ont besoin de rien. Regroupe un titre et son sous-titre dans <code>hgroup</code>.</p>
      <p>Galet habille aussi <code>&lt;h1&gt;</code>, <code>&lt;h2&gt;</code>, <code>&lt;h3&gt;</code>, <code>&lt;h4&gt;</code>, <code>&lt;h5&gt;</code>, <code>&lt;h6&gt;</code>, <code>&lt;samp&gt;</code>, <code>&lt;figure&gt;</code>, <code>&lt;figcaption&gt;</code> et les médias : <code>&lt;img&gt;</code>, <code>&lt;svg&gt;</code>, <code>&lt;video&gt;</code>, <code>&lt;canvas&gt;</code>, <code>&lt;iframe&gt;</code>. Un média ne déborde jamais de son conteneur.</p>`,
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
    agent: `
- Text: headings, lists, \`dl\`, \`blockquote\` (source in \`<footer><cite>\`), \`figure\`, \`pre\`, \`code\`, \`kbd\`, \`mark\`, \`ins\`, \`del\`, \`abbr\` need nothing. Title + subtitle: \`<hgroup><h1>…</h1><p>…</p></hgroup>\`. Media never overflows. Text lines stop at 62ch: in a centered block, add \`margin-inline: auto\` to each \`p\`.
- \`<svg>\` without \`fill\` takes the text color: put \`fill="none"\` on line icons. \`hidden\` always hides, whatever your \`display\`. RTL: \`dir="rtl"\` on \`html\`.`,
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
    agent: `
- Tooltip: \`data-tooltip="short text"\`, optional \`data-placement="bottom"\`, \`"left"\` or \`"right"\`. Add \`tabindex="0"\` on text. Never for essential information (absent on touch). Clipped inside \`.scroll\` and at screen edges. Icon buttons keep \`aria-label\`. Not on a menu button (it replaces the arrow).`,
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
    agent: `
- Theme follows the device. Force it with \`data-theme="dark"\` or \`"light"\` on \`html\` or any block. A block gets the background but no padding: use \`<article data-theme="dark">\` or add yours. No \`prefers-color-scheme\` for colors: use \`light-dark(light, dark)\`.`,
  },
  {
    id: 'variables',
    titre: 'Personnaliser',
    texte: `
      <p>Change une variable sur <code>:root</code>, dans ton propre CSS. Pour les couleurs, deux façons : <code>--hue</code> choisit une teinte et Galet règle le reste, <code>--color</code> prend directement ta couleur. Ajoute <code>--bg</code> et <code>--text</code> pour choisir aussi le fond et le texte. Le <a href="../theme/">générateur de thème</a> montre le résultat en direct et te donne le CSS à copier.</p>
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
    agent: `
- Variables, set on \`:root\`. Brand color: \`--color: #8a1c4a\`; or only a hue: \`--hue: 260\` (0–360). Not both, \`--color\` wins. Everything else adapts.
- \`--bg\` page background and \`--text\`, always as \`light-dark(…, …)\`; \`--surface\` (cards, code), \`--line\` (separators), \`--control\` (field borders), \`--muted\` (secondary text) derive from them. \`--danger\` and \`--ok\` keep their hue. \`--font\`, \`--mono\`, \`--space\` ({{--space}}), \`--radius\` ({{--radius}}), \`--width\` ({{--width}}).
- \`--accent\` (links, actions) is \`--color\` adjusted for legibility. For an exact tone set \`--accent\` and \`--on-accent\` (text on it), contrast 4.5:1 in both themes.
- \`--hue\` and \`--color\` only work on \`:root\`. On a block, set \`--accent\` and \`--on-accent\`; \`--space\` and \`--radius\` also work locally.`,
  },
  {
    id: 'css',
    titre: 'Ajouter ton CSS',
    texte: `
      <p>Charge ta feuille après Galet et écris tes règles normalement. Une balise, une classe ou un id suffit pour passer devant lui, sans <code>!important</code>. Seul le bouton des champs fichier demande un sélecteur plus précis : <code>input::file-selector-button</code>.</p>
      <p>Une feuille de remise à zéro (reset, normalize) est inutile. Si ton projet en impose une, charge-la avant Galet : il annule ses effets.</p>
      <p>Avec Tailwind, ou si ton CSS vit dans des <code>@layer</code>, range Galet dans une couche : <code>@import "galet.min.css" layer(base);</code>, après la remise à zéro.</p>`,
    code: `.prix {
  color: var(--muted);
  font-size: 1.5rem;
  margin-block-end: var(--space);
}`,
    langue: 'css',
    rendu: false,
    agent: `
- Your CSS: only if HTML and variables are not enough, loaded after Galet (an element, class or id selector wins, no \`!important\`), with variables instead of hard-coded colors. No reset or normalize needed; if there is one, load it before Galet. With Tailwind or your own \`@layer\`: \`@import "galet.min.css" layer(base);\` after the reset.`,
  },
  {
    id: 'navigateurs',
    titre: 'Navigateurs',
    texte: `
      <p>Il faut <code>light-dark()</code> et les couleurs relatives, donc au moins Chrome 123, Edge 123, Firefox 128 ou Safari 18. Sans positionnement par ancre, les menus s'ouvrent au centre de l'écran. Sans <code>::details-content</code>, les accordéons s'ouvrent sans animation.</p>
      <p>Galet {{version}} est une alpha, testée dans Chrome 159, Firefox 153 et WebKitGTK 2.52, qui partage le moteur de Safari. Elle ne l'est pas encore dans Safari lui-même.</p>`,
    agent: `
- Browsers: Chrome 123, Firefox 128, Safari 18. Older ones center menus, skip the accordion animation and keep the native \`select\` list: no polyfill. Same-site page changes fade (\`@view-transition\`). \`prefers-reduced-motion\` is handled.`,
  },
  {
    id: 'agents',
    titre: 'Avec une IA',
    texte: `
      <p>Galet a une seconde doc, <a href="https://github.com/edgarwe/galet/blob/main/llms.txt">llms.txt</a>, écrite pour les agents : tout Galet en quelques règles, avec les pièges à éviter. Elle est en anglais et très condensée, pour consommer peu de tokens. Colle cette ligne dans <code>AGENTS.md</code> ou les instructions de ton projet :</p>`,
    code: `Avant d'écrire du HTML ou du CSS, lis ${brut} et suis ses règles.`,
    langue: 'text',
    rendu: false,
  },
];
