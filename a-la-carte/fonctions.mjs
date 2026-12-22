// Les fonctions de Galet que l'on peut retirer, pour scripts/carte.mjs.
//
// regles  : début des sélecteurs (sans le premier « :where( ») ou des règles @ qui appartiennent à la fonction.
//           Une règle réclamée par plusieurs fonctions reste tant que l'une d'elles est choisie.
//           Une règle que personne ne réclame fait partie du socle, toujours présent.
// besoin  : les fonctions sans lesquelles celle-ci serait mal habillée
// toleres : les fonctions dont l'absence se voit sur l'exemple, mais ne gêne pas
// exemple : affiché dans l'aperçu, et vérifié à la génération : aucune règle qui le concerne ne doit manquer

const libelle = /^(label\)|label small|label > |fieldset\)|legend\))/;
const fenetre = /^(dialog, \[popover\]\)|dialog\[open\], \[popover\])/;
const titres = /^article > (header|footer), dialog/;
const fleche = /^summary\[role="button"\], button:has/;
const couleursForcees = /^\[role="switch"\], \[role="radiogroup"\], progress/;
const boutonOuFichier = /^(button, \[role="button"\], input:is\(\[type="submit"\], \[type="button"\], \[type="reset"\]\)\), ::file|\.outline\.secondary, )/;
const ton = /^\.(secondary|contrast)\)/;

export const fonctions = [
  {
    id: 'boutons', groupe: 'Formulaires', titre: 'Boutons', note: 'Pleins, discrets, neutres ou contrastés',
    regles: [boutonOuFichier, ton, /^button, \[role="button"\](?!.*aria-busy)/, /^\.outline/],
    exemple: `<p><button>Enregistrer</button> <button class="outline">Annuler</button> <button class="secondary">Neutre</button> <button disabled>Indisponible</button></p>`,
  },
  {
    id: 'champs', groupe: 'Formulaires', titre: 'Champs', note: 'Texte, date, couleur, liste et zone de texte', toleres: ['liste'],
    regles: [libelle, /^input:not\(/, /^textarea/, /^::placeholder/, /^input\[type="color"\]/],
    exemple: `<label>Nom <input autocomplete="name" placeholder="Camille Rochat"></label>
<label>Intervention <select><option>Révision complète</option><option>Freins</option></select></label>
<label>Message <textarea></textarea></label>
<label>Couleur du cadre <input type="color" value="#036639"></label>`,
  },
  {
    id: 'cases', groupe: 'Formulaires', titre: 'Cases et options', note: 'Cases à cocher et boutons radio',
    regles: [libelle, /^input\[type="checkbox"\]/, /^label:has/],
    exemple: `<fieldset><legend>Dépôt</legend>
  <label><input type="radio" name="depot" checked> Le matin</label>
  <label><input type="radio" name="depot"> Le soir</label>
</fieldset>
<label><input type="checkbox" checked> J'accepte les conditions</label>`,
  },
  {
    id: 'interrupteur', groupe: 'Formulaires', titre: 'Interrupteur', note: 'Une case avec role="switch"', besoin: ['cases'],
    regles: [couleursForcees, /^input\[role="switch"\]/],
    exemple: `<label><input type="checkbox" role="switch" checked> Me prévenir par SMS</label>`,
  },
  {
    id: 'segments', groupe: 'Formulaires', titre: 'Choix segmenté', note: 'Deux à quatre choix courts dans une barre', besoin: ['cases'],
    regles: [couleursForcees, /^\[role="radiogroup"\]/],
    exemple: `<div role="radiogroup" aria-label="Moment du dépôt">
  <label><input type="radio" name="moment" checked> Matin</label>
  <label><input type="radio" name="moment"> Midi</label>
  <label><input type="radio" name="moment"> Soir</label>
</div>`,
  },
  {
    id: 'erreurs', groupe: 'Formulaires', titre: 'Erreurs de saisie', note: 'Rouge ou vert, avec icône, et vérification du navigateur', besoin: ['champs', 'cases'],
    regles: [/aria-invalid/],
    exemple: `<label>E-mail <input type="email" value="camille@exemple" aria-invalid="true" aria-describedby="e1"><small id="e1">Il manque la fin de l'adresse, par exemple .ch</small></label>
<label>Nom <input value="Camille Rochat" aria-invalid="false" aria-describedby="e2"><small id="e2">C'est noté</small></label>
<label><input type="checkbox" aria-invalid="true"> J'accepte les conditions</label>`,
  },
  {
    id: 'groupe', groupe: 'Formulaires', titre: 'Recherche et groupes', note: 'Champ et bouton collés, avec la loupe', besoin: ['boutons', 'champs'],
    regles: [/^\[role="group"\]/, /^\[role="search"\]/, /^input\[type="search"\]/],
    exemple: `<form role="search"><input type="search" aria-label="Rechercher un vélo" placeholder="Rechercher un vélo"><button>Chercher</button></form>
<div role="group" aria-label="Affichage"><button class="outline" aria-current="true">Jour</button><button class="outline">Semaine</button><button class="outline">Mois</button></div>`,
  },
  {
    id: 'liste', groupe: 'Formulaires', titre: 'Liste déroulante stylée', note: 'Chrome et Edge ; ailleurs, celle du navigateur', besoin: ['champs'],
    regles: [/^@supports \(appearance: base-select\)/],
    exemple: `<label>Transmission <select><option>Chaîne</option><option>Courroie</option><option>Cardan</option></select></label>`,
  },
  {
    id: 'fichier', groupe: 'Formulaires', titre: 'Envoi de fichier', note: 'Le champ et son bouton',
    regles: [libelle, boutonOuFichier, /^input\[type="file"\]/, /^::file-selector-button/],
    exemple: `<label>Photo du vélo <input type="file"></label>`,
  },
  {
    id: 'mesures', groupe: 'Formulaires', titre: 'Curseur et progression', note: 'range, progress et meter',
    regles: [libelle, couleursForcees, /^input\[type="range"\]/, /^progress/, /^@keyframes slide/],
    exemple: `<label>Volume <input type="range" value="60"></label>
<label>Avancement <progress value="2" max="3">2 sur 3</progress></label>
<label>Import en cours <progress></progress></label>
<label>Espace utilisé <meter value=".6">60 %</meter></label>`,
  },

  {
    id: 'grille', groupe: 'Mise en page et contenu', titre: 'Colonnes', note: 'La classe .grid',
    regles: [/^\.grid/],
    exemple: `<div class="grid"><p>Révision complète en deux jours.</p><p>Vélo de prêt pendant ce temps.</p></div>`,
  },
  {
    id: 'navigation', groupe: 'Mise en page et contenu', titre: 'Navigation', note: "Barre, colonne et fil d'Ariane",
    regles: [/^(aside )?nav/],
    exemple: `<nav aria-label="Atelier"><strong>Atelier</strong><ul><li><a href="#" aria-current="page">Vélos</a></li><li><a href="#">Tarifs</a></li></ul></nav>
<nav aria-label="breadcrumb"><ol><li><a href="#">Accueil</a></li><li><a href="#" aria-current="page">Vélos</a></li></ol></nav>
<aside><nav aria-label="Rubriques"><ul><li><a href="#">Réglages</a></li><li><a href="#">Factures</a></li></ul></nav></aside>`,
  },
  {
    id: 'carte', groupe: 'Mise en page et contenu', titre: 'Carte', note: 'Un article, avec en-tête et pied',
    regles: [titres, /^article\)/],
    exemple: `<article><header>Randonneuse</header><p>Révision complète, prête jeudi.</p><footer>120 CHF</footer></article>`,
  },
  {
    id: 'carrousel', groupe: 'Mise en page et contenu', titre: 'Carrousel', note: 'La classe .carousel',
    regles: [/^\.carousel/],
    exemple: `<div class="carousel" role="region" aria-label="Vélos de prêt" tabindex="0"><div><h4>Le citadin</h4><p>Trois vitesses et un panier.</p></div><div><h4>Le cargo</h4><p>Une caisse à l'avant.</p></div><div><h4>Le pliant</h4><p>Il monte dans le train.</p></div></div>`,
  },
  {
    id: 'tableau', groupe: 'Mise en page et contenu', titre: 'Tableau', note: 'Avec .striped, et .scroll pour le défilement',
    regles: [/^(table|caption|th|thead|tfoot)\b/, /^\.scroll/],
    exemple: `<div class="scroll" role="region" aria-label="Réparations" tabindex="0"><table class="striped"><caption>Réparations du jour</caption>
<thead><tr><th scope="col">Vélo</th><th scope="col">Travail</th><th scope="col">Prix</th></tr></thead>
<tbody><tr><td>Randonneuse</td><td>Révision</td><td>120 CHF</td></tr><tr><td>Cargo</td><td>Freins</td><td>85 CHF</td></tr></tbody>
<tfoot><tr><th scope="row" colspan="2">Total</th><td>205 CHF</td></tr></tfoot></table></div>`,
  },
  {
    id: 'code', groupe: 'Mise en page et contenu', titre: 'Code et touches', note: 'code, pre, kbd et samp',
    regles: [/^(code|kbd|pre)\b/],
    exemple: `<p>Le mot <code>galet</code> et la touche <kbd>Échap</kbd>.</p><pre tabindex="0"><code>npm run build</code></pre>`,
  },
  {
    id: 'badge', groupe: 'Mise en page et contenu', titre: 'Badge', note: 'La classe .badge',
    regles: [ton, /^\.badge/],
    exemple: `<p>Randonneuse <span class="badge">Prêt</span></p><p>Cargo <span class="badge secondary">En attente</span></p>`,
  },

  {
    id: 'dialogue', groupe: 'Composants', titre: 'Dialogue', note: 'Une fenêtre au centre, avec sa croix', besoin: ['boutons'],
    regles: [fenetre, titres, /^dialog( >|\)::backdrop)/, /^html:has\(dialog/, /^button\.close/],
    exemple: `<button command="show-modal" commandfor="ex-dialogue">Ouvrir un dialogue</button>
<dialog id="ex-dialogue" aria-labelledby="ex-dt"><header><span id="ex-dt">Horaires</span><button class="close" aria-label="Fermer" command="close" commandfor="ex-dialogue"></button></header><p>Du mardi au samedi, de 9 h à 18 h.</p><footer><button command="close" commandfor="ex-dialogue">Compris</button></footer></dialog>`,
  },
  {
    id: 'tiroir', groupe: 'Composants', titre: 'Tiroir', note: 'Un dialogue collé au bord', besoin: ['dialogue'], toleres: ['infobulle'],
    regles: [/^dialog\[data-placement/],
    exemple: `<button class="outline" command="show-modal" commandfor="ex-tiroir">Ouvrir un tiroir</button>
<dialog id="ex-tiroir" data-placement="right" closedby="any" aria-labelledby="ex-tt"><header><span id="ex-tt">Panier</span><button class="close" aria-label="Fermer" command="close" commandfor="ex-tiroir"></button></header><p>Une chambre à air, 12 CHF.</p></dialog>`,
  },
  {
    id: 'menu', groupe: 'Composants', titre: 'Menu', note: 'Ouvert sous son bouton', besoin: ['boutons'],
    regles: [fenetre, fleche, /^menu\[popover\]/, /^@supports \(position-area/],
    exemple: `<button class="outline" popovertarget="ex-menu">Ouvrir un menu</button>
<menu id="ex-menu" popover><li><button popovertarget="ex-menu" popovertargetaction="hide">Modifier</button></li><li><button popovertarget="ex-menu" popovertargetaction="hide">Archiver</button></li></menu>`,
  },
  {
    id: 'notification', groupe: 'Composants', titre: 'Notification', note: "En bas de l'écran", besoin: ['boutons'],
    regles: [fenetre, /^\[popover\]\[role="status"\]/],
    exemple: `<button class="outline" popovertarget="ex-notif">Notifier</button><div id="ex-notif" popover role="status">Prix enregistrés</div>`,
  },
  {
    id: 'messages', groupe: 'Composants', titre: 'Messages', note: 'Encadré pour informer ou signaler une erreur',
    regles: [/^\[role="(note|alert)"\]/],
    exemple: `<div role="note"><strong>Fermé le 24 décembre.</strong> Les vélos seront prêts le 23.</div><div role="alert"><strong>Paiement refusé.</strong> Essaie une autre carte.</div>`,
  },
  {
    id: 'accordeon', groupe: 'Composants', titre: 'Accordéon', note: 'details et summary, animés',
    regles: [/^details(?!.*role="button")/, /^summary(?!\[role)/],
    exemple: `<details name="ex-faq" open><summary>Faut-il réserver ?</summary><p>Oui, la veille au plus tard.</p></details><details name="ex-faq"><summary>Combien de temps dure une révision ?</summary><p>Deux jours en moyenne.</p></details>`,
  },
  {
    id: 'depliant', groupe: 'Composants', titre: 'Accordéon en bouton', note: 'summary avec role="button"', besoin: ['accordeon', 'boutons'],
    regles: [fleche, /^summary\[role="button"\]\)/, /^details:.*role="button"/],
    exemple: `<details><summary role="button" class="outline">Voir les conditions</summary><p>Annulation gratuite jusqu'à la veille.</p></details>`,
  },
  {
    id: 'infobulle', groupe: 'Composants', titre: 'Infobulle', note: 'data-tooltip, et les abréviations',
    regles: [/data-tooltip/, /^\[data-placement/],
    exemple: `<p>Le <span data-tooltip="Changement de vitesse" data-placement="right" tabindex="0">dérailleur</span> se règle en dix minutes, <abbr title="taxe sur la valeur ajoutée">TVA</abbr> comprise.</p>`,
  },
  {
    id: 'chargement', groupe: 'Composants', titre: 'Chargement', note: 'aria-busy sur un texte ou un bouton',
    regles: [/aria-busy/, /^@keyframes spin/],
    exemple: `<p aria-busy="true">Envoi en cours</p>`,
  },
  {
    id: 'fondu', groupe: 'Composants', titre: 'Fondu entre les pages', note: "D'une page à l'autre du même site",
    regles: [/^@view-transition/],
    exemple: '',
  },
];

// Points de départ proposés
export const modeles = {
  'Site simple': ['navigation', 'boutons', 'grille', 'carte'],
  Formulaire: ['boutons', 'champs', 'cases', 'erreurs', 'fichier', 'messages', 'chargement'],
  Blog: ['navigation', 'code', 'tableau', 'accordeon'],
};
