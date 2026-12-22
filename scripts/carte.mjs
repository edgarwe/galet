// Génère a-la-carte/index.html : on y coche des fonctions pour obtenir un Galet plus léger.
// Découpe les trois versions selon a-la-carte/fonctions.mjs, puis échoue si une fonction seule perd un de ses styles.
import { readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { transform } from 'esbuild';
import { chromium } from 'playwright-core';
import { fonctions, modeles } from '../a-la-carte/fonctions.mjs';

const root = new URL('../', import.meta.url);
const read = p => readFileSync(new URL(p, root), 'utf8');
const { version } = JSON.parse(read('package.json'));
const ids = fonctions.map(f => f.id);

// 1. Découper le CSS en arbre : [début, déclarations ou sous-règles]
const lireRegles = css => {
  const regles = [];
  let debut = 0, niveau = 0, ouvre = 0, guillemet = '';
  for (let i = 0; i < css.length; i++) {
    const c = css[i];
    if (guillemet) { if (c === '\\') i++; else if (c === guillemet) guillemet = ''; continue; }
    if (c === '"' || c === "'") guillemet = c;
    else if (c === ';' && !niveau) { regles.push([css.slice(debut, i + 1).trim()]); debut = i + 1; }
    else if (c === '{' && !niveau++) ouvre = i;
    else if (c === '}' && !--niveau) {
      const tete = css.slice(debut, ouvre).trim(), corps = css.slice(ouvre + 1, i);
      regles.push([tete, /^(@(media|supports|starting-style)|html$)/.test(tete) ? lireRegles(corps) : corps]);
      debut = i + 1;
    }
  }
  return regles;
};

const utilisees = new Set();
const proprietaires = tete => {
  const nu = tete.replace(/^:where\(/, '');
  return fonctions.filter(f => f.regles.some(r => r.test(nu) && utilisees.add(r))).map(f => f.id);
};
const minifier = async css => (await transform(css, { loader: 'css', minify: true, legalComments: 'none' })).code.trim();

// Une pièce est [css, fonctions] ou [début, fonctions, sous-pièces]. Sans fonction : socle.
const decouper = async (regles, contexte = null) => Promise.all(regles.map(async ([tete, corps]) => {
  const pour = contexte ?? proprietaires(tete);
  if (!Array.isArray(corps)) return [corps === undefined ? tete : await minifier(`${tete}{${corps}}`), pour, , tete];
  const enveloppe = (await minifier(`${tete}{a{b:c}}`)).replace(/a\{b:c\}\}$/, '');
  return [enveloppe, pour, await decouper(corps, pour.length ? pour : null)];
}));
// Cette fonction part aussi dans la page
const assembler = (pieces, choix) => pieces.map(([css, pour, dedans]) => {
  if (pour.length && !pour.some(id => choix.has(id))) return '';
  if (!dedans) return css;
  const corps = assembler(dedans, choix);
  return corps && `${css}${corps}}`;
}).join('');

const versions = {};
for (const [nom, fichier] of [['Net', 'galet'], ['Poli', 'galet-poli'], ['Rond', 'galet-rond']]) {
  const css = read(`${fichier}.css`).replace(/\/\*[\s\S]*?\*\//g, '');
  versions[nom] = { pieces: await decouper(lireRegles(css)), complet: read(`${fichier}.min.css`) };
}
const erreurs = [];
for (const f of fonctions) {
  for (const r of f.regles) if (!utilisees.has(r)) erreurs.push(`${f.id} : ${r} ne correspond plus à rien dans galet.css`);
  for (const b of f.besoin ?? []) if (!ids.includes(b)) erreurs.push(`${f.id} a besoin de ${b}, qui n'existe pas`);
}
for (const [nom, liste] of Object.entries(modeles)) for (const id of liste) if (!ids.includes(id)) erreurs.push(`Le modèle ${nom} cite ${id}, qui n'existe pas`);

// 2. Tout cocher doit redonner Galet, et chaque fonction seule doit garder toutes les règles de son exemple
const avecBesoins = (id, choix = new Set()) => {
  if (!choix.has(id)) { choix.add(id); for (const b of fonctions.find(f => f.id === id).besoin ?? []) avecBesoins(b, choix); }
  return choix;
};
for (const [nom, { pieces, complet }] of Object.entries(versions)) {
  if (await minifier(assembler(pieces, new Set(ids))) !== await minifier(complet)) erreurs.push(`${nom} : tout cocher ne redonne pas le fichier complet`);
}
const feuilles = pieces => pieces.flatMap(([, pour, dedans, tete]) => dedans ? feuilles(dedans) : [{ pour, tete }]).filter(r => r.pour.length && !r.tete.startsWith('@'));
const navigateur = await chromium.launch({ channel: 'chrome', executablePath: process.env.CHROME });
const essai = await navigateur.newPage();
for (const f of fonctions) {
  const choix = avecBesoins(f.id);
  await essai.setContent(`<!DOCTYPE html><body><main><section>${f.exemple}</section></main></body>`);
  for (const [nom, { pieces }] of Object.entries(versions)) {
    const absentes = feuilles(pieces).filter(r => !r.pour.some(id => choix.has(id) || f.toleres?.includes(id))).map(r => r.tete);
    // Les états (survol, focus, ouverture…) comptent comme actifs ; les pseudo-éléments sont ramenés à leur élément
    for (const tete of await essai.evaluate(absentes => absentes.filter(tete => {
      const s = tete.replaceAll('::placeholder', ':is([placeholder])').replaceAll('::file-selector-button', ':is([type="file"])').replaceAll('::picker(select)', ':is(select)')
        .replace(/::?(-webkit-|-moz-)[\w-]+|::[\w-]+(\([^()]*\))?/g, ':not(#_)')
        .replace(/:(hover|focus-visible|focus|active|checked|modal|popover-open|indeterminate)\b/g, ':not(#_)');
      return document.querySelector(s);
    }), absentes)) erreurs.push(`${nom}, ${f.id} seul : il manque « ${tete} »`);
  }
}
await navigateur.close();
if (erreurs.length) throw new Error(`Galet à la carte :\n- ${[...new Set(erreurs)].join('\n- ')}`);

// 3. Écrire la page
const alleger = pieces => pieces.map(([css, pour, dedans]) => dedans ? [css, pour, alleger(dedans)] : [css, pour]);
const poids = css => gzipSync(css, { level: 9 }).length;
const esc = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const donnees = {
  version: version.replace(/\.\d+$/, ''),
  modeles,
  fonctions: fonctions.map(({ id, titre, besoin = [], exemple }) => ({ id, titre, besoin, exemple })),
  versions: Object.fromEntries(Object.entries(versions).map(([nom, v]) => [nom, { pieces: alleger(v.pieces), complet: v.complet }])),
};
const groupes = [...new Set(fonctions.map(f => f.groupe))];

writeFileSync(new URL('a-la-carte/index.html', root), `<!DOCTYPE html>
<!-- Généré par scripts/carte.mjs. Modifie a-la-carte/fonctions.mjs ou ce script. -->
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<title>Galet à la carte</title>
<meta name="description" content="Compose un Galet plus léger : coche les fonctions que ton site utilise, choisis la version Net, Poli ou Rond, puis copie ou télécharge le fichier CSS. Le poids compressé et un aperçu se mettent à jour à chaque choix.">
<link rel="stylesheet" href="../galet.min.css">
<style>
/* Mise en page de cet outil seulement. Tout le reste vient de Galet. */
#barre { position: sticky; top: 0; z-index: 1; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: .25rem 1.5rem; margin-block-end: calc(2 * var(--space)); padding-block: .5rem; border-block-end: 1px solid var(--line); background: var(--bg); }
#barre p { margin: 0; }
#poids { font-size: 1.5rem; font-weight: 650; font-variant-numeric: tabular-nums; }
#colonnes { display: grid; gap: calc(3 * var(--space)); }
#colonnes > * { min-width: 0; }
#fonctions legend { font-size: 1.25rem; font-weight: 650; }
#fonctions fieldset { margin-block-end: calc(2 * var(--space)); }
#fonctions label { display: grid; grid-template-columns: auto 1fr auto; align-items: start; padding-block: .4rem; margin: 0; }
#fonctions label > input { margin-block-start: .2em; }
#fonctions label > small:last-child { padding-block-start: .15em; font-variant-numeric: tabular-nums; }
#apercu { display: block; width: 100%; height: 36rem; border: 1px solid var(--line); border-radius: var(--radius); }
#css { max-height: 20rem; white-space: pre-wrap; overflow-wrap: anywhere; }
html { scroll-padding-top: 8rem; }
@media (min-width: 60rem) {
  #colonnes { grid-template-columns: minmax(0, 5fr) minmax(0, 6fr); }
  #vue { position: sticky; top: 6rem; align-self: start; }
  #apercu { height: calc(100vh - 14rem); min-height: 20rem; }
}
</style>
</head>
<body>
<header>
  <nav aria-label="Principale">
    <strong>Galet</strong>
    <ul>
      <li><a href="../index.html">Démo</a></li>
      <li><a href="../docs/index.html">Documentation</a></li>
      <li><a href="https://github.com/edgarwe/galet">GitHub</a></li>
    </ul>
  </nav>
</header>
<main>
<hgroup>
  <h1>Galet à la carte</h1>
  <p>Coche ce que ton site utilise et emporte un fichier plus léger. Le HTML à écrire ne change pas.</p>
</hgroup>
<div class="grid">
  <div>
    <h2 id="titre-version">Version</h2>
    <div role="radiogroup" aria-labelledby="titre-version" id="version">
      ${Object.keys(versions).map((v, i) => `<label><input id="version-${v.toLowerCase()}" type="radio" name="version" value="${v}"${i ? '' : ' checked'}> ${v}</label>`).join('\n      ')}
    </div>
  </div>
  <div>
    <h2>Point de départ</h2>
    <p id="modeles">${[...Object.keys(modeles), 'Tout', 'Rien'].map(m => `<button class="outline secondary" type="button">${m}</button>`).join(' ')}</p>
  </div>
</div>
<div id="barre">
  <p><output id="poids"></output> <small id="gain"></small></p>
  <p><button id="copier">Copier le CSS</button> <button class="outline" id="telecharger">Télécharger</button></p>
</div>
<div id="colonnes">
  <form id="fonctions">
    <p>Titres, textes, liens, images, couleurs et thème sombre sont toujours inclus. Le chiffre à droite est ce qu'une fonction ajoute à ton fichier, ou ce que tu gagnes à la retirer, en octets compressés.</p>
${groupes.map(g => `    <fieldset>
      <legend>${g}</legend>
${fonctions.filter(f => f.groupe === g).map(f => `      <label><input type="checkbox" id="f-${f.id}" value="${f.id}"> <span>${esc(f.titre)} <small>${esc(f.note)}</small></span> <small id="o-${f.id}"></small></label>`).join('\n')}
    </fieldset>`).join('\n')}
  </form>
  <div id="vue">
    <h2>Aperçu</h2>
    <iframe id="apercu" title="Aperçu des fonctions choisies" sandbox="allow-same-origin"></iframe>
    <details>
      <summary>Voir le CSS</summary>
      <pre tabindex="0"><code id="css"></code></pre>
    </details>
  </div>
</div>
<div id="etat" popover="manual" role="status"></div>
</main>
<footer><small>Galet ${version}, licence MIT. Le premier commentaire du fichier note les fonctions retirées.</small></footer>
<script type="application/json" id="donnees">${JSON.stringify(donnees).replaceAll('<', '\\u003c')}</script>
<script>
{
  const $ = id => document.getElementById(id);
  const { version, modeles, fonctions, versions } = JSON.parse($('donnees').textContent);
  const cases = [...document.querySelectorAll('#fonctions input')];
  const titre = id => fonctions.find(f => f.id === id).titre;
  const assembler = ${assembler};
  const peser = async css => (await new Response(new Blob([css]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()).byteLength;
  const nombre = n => n.toLocaleString('fr-CH');
  let css = '', nom = 'Net', tour = 0;

  // Aperçu : la page est posée une fois, puis seuls le CSS et les exemples visibles changent
  const cadre = $('apercu');
  cadre.srcdoc = '<!DOCTYPE html><html lang="fr"><meta charset="utf-8"><title>Aperçu</title><style></style><body><main><h1>Un titre</h1><p>Du texte avec un <a href="#">lien</a>, un mot <strong>important</strong> et un passage <mark>surligné</mark>.</p>'
    + fonctions.filter(f => f.exemple).map(f => '<section data-f="' + f.id + '" hidden><h2>' + f.titre + '</h2>' + f.exemple + '</section>').join('') + '</main></body></html>';
  const montrer = choix => {
    const doc = cadre.contentDocument;
    if (!doc?.querySelector('main')) return;
    const theme = document.documentElement.dataset.theme;
    if (theme) doc.documentElement.dataset.theme = theme; else delete doc.documentElement.dataset.theme;
    doc.querySelector('style').textContent = css;
    for (const s of doc.querySelectorAll('[data-f]')) s.hidden = !choix.has(s.dataset.f);
  };
  cadre.addEventListener('load', () => montrer(lire()));

  const lire = () => new Set(cases.filter(c => c.checked).map(c => c.value));
  const actualiser = async () => {
    const choix = lire(), sans = fonctions.filter(f => !choix.has(f.id)).map(f => f.id);
    nom = document.querySelector('#version input:checked').value;
    const v = versions[nom];
    css = sans.length
      ? '/*! Galet ' + (nom === 'Net' ? '' : nom + ' ') + version + ' | MIT | sans ' + sans.join(' ') + ' */\\n' + assembler(v.pieces, choix) + '\\n'
      : v.complet;
    $('css').textContent = css;
    montrer(choix);
    try { history.replaceState(null, '', '#' + [nom.toLowerCase(), ...choix].join('-')); } catch {}
    const ce = ++tour;
    const [n, total] = await Promise.all([peser(css), peser(v.complet)]);
    if (ce !== tour) return;
    $('poids').value = nombre(n) + ' octets';
    $('gain').textContent = sans.length ? 'compressé, ' + Math.round((1 - n / total) * 100) + ' % de moins' : 'compressé, Galet complet';
    // Ce que chaque fonction coûte ou fait gagner, avec celles qu'elle entraîne
    const couts = await Promise.all(fonctions.map(async f => Math.abs(await peser(assembler(v.pieces, suivre(f.id, choix))) - await peser(assembler(v.pieces, choix)))));
    if (ce === tour) fonctions.forEach((f, i) => { $('o-' + f.id).textContent = (choix.has(f.id) ? '−' : '+') + couts[i]; });
  };

  // Cocher entraîne les fonctions nécessaires, décocher retire celles qui en dépendent
  const ajouter = (id, choix) => {
    choix.add(id);
    for (const b of fonctions.find(f => f.id === id).besoin) if (!choix.has(b)) ajouter(b, choix);
    return choix;
  };
  const retirer = (id, choix) => {
    choix.delete(id);
    for (const f of fonctions) if (choix.has(f.id) && f.besoin.includes(id)) retirer(f.id, choix);
    return choix;
  };
  const suivre = (id, choix) => (choix.has(id) ? retirer : ajouter)(id, new Set(choix));
  const cocher = choix => { for (const c of cases) c.checked = choix.has(c.value); actualiser(); };
  const appliquer = liste => cocher(liste.reduce((choix, id) => ajouter(id, choix), new Set()));

  let minuterie;
  const annoncer = texte => {
    clearTimeout(minuterie);
    const etat = $('etat');
    if (!texte) return etat.hidePopover();
    etat.showPopover();
    etat.textContent = texte;
    minuterie = setTimeout(() => etat.hidePopover(), 5000);
  };

  $('fonctions').addEventListener('change', e => {
    const id = e.target.value, plus = e.target.checked, avant = lire();
    const apres = (plus ? ajouter : retirer)(id, new Set(avant));
    const suite = [...avant.symmetricDifference(apres)].filter(i => i !== id).map(titre).join(', ');
    annoncer(suite && (plus ? 'Ajouté aussi, car nécessaire : ' : 'Retiré aussi, car dépendant : ') + suite + '.');
    cocher(apres);
  });
  $('fonctions').addEventListener('submit', e => e.preventDefault());
  $('version').addEventListener('change', actualiser);
  $('modeles').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    annoncer('');
    appliquer(modeles[b.textContent] ?? (b.textContent === 'Tout' ? fonctions.map(f => f.id) : []));
  });
  $('copier').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(css); $('copier').textContent = 'Copié'; }
    catch { $('css').closest('details').open = true; getSelection().selectAllChildren($('css')); $('copier').textContent = 'Sélectionné'; }
    setTimeout(() => { $('copier').textContent = 'Copier le CSS'; }, 2000);
  });
  $('telecharger').addEventListener('click', () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([css], { type: 'text/css' }));
    a.download = 'galet' + (nom === 'Net' ? '' : '-' + nom.toLowerCase()) + '.min.css';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });

  // L'adresse garde le choix : on peut la partager ou y revenir
  const depuisAdresse = () => {
    const [v, ...liste] = location.hash.slice(1).split('-');
    const radio = v && document.getElementById('version-' + v);
    if (radio) radio.checked = true;
    appliquer(radio ? liste.filter(id => fonctions.some(f => f.id === id)) : modeles['Site simple']);
  };
  addEventListener('hashchange', depuisAdresse);
  depuisAdresse();
}
</script>
</body>
</html>
`);
console.log(`À la carte : ${fonctions.length} fonctions, socle seul ${poids(assembler(versions.Net.pieces, new Set()))} octets, tout ${poids(versions.Net.complet)} octets`);
