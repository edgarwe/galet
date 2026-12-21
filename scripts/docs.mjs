// Génère docs/index.html (humains) et llms.txt (agents IA) depuis docs/source.mjs,
// puis échoue si les docs et galet.css ne disent plus la même chose.
import { readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { sections } from '../docs/source.mjs';

const root = new URL('../', import.meta.url);
const read = p => readFileSync(new URL(p, root), 'utf8');
const css = read('galet.css');
const { version } = JSON.parse(read('package.json'));

// Mesures et variables : déjà calculées par scripts/readme.mjs, qui tourne juste avant.
const readme = read('README.md');
const bloc = name => {
  const found = readme.match(new RegExp(`<!-- auto:${name} -->\\n([\\s\\S]*?)\\n\\s*<!-- /auto:${name} -->`));
  if (!found) throw new Error(`Bloc auto:${name} introuvable dans README.md`);
  return found[1];
};
const taille = bloc('taille').match(/^Galet\s+█+\s+(.+)$/m)?.[1];
if (!taille) throw new Error('Taille de Galet introuvable dans le bloc auto:taille du README.');
const variables = bloc('variables');

const esc = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const inline = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>');
const cells = line => line.split('|').slice(1, -1).map(c => inline(c.trim()));
const [head, , ...rows] = variables.split('\n');
const table = `<div class="scroll" role="region" aria-label="Variables" tabindex="0"><table>
<thead><tr>${cells(head).map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead>
<tbody>
${rows.map(r => `<tr>${cells(r).map(c => `<td>${c}</td>`).join('')}</tr>`).join('\n')}
</tbody></table></div>`;
const fill = s => s.replaceAll('{{variables}}', () => table).replaceAll('{{version}}', version).replaceAll('{{taille}}', taille);

// 1. Doc pour humains
const html = `<!DOCTYPE html>
<!-- Généré par scripts/docs.mjs. Modifie docs/source.mjs. -->
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<title>Documentation de Galet</title>
<meta name="description" content="Apprendre Galet, le framework CSS sans classes : chaque élément avec son exemple et son code.">
<meta name="description" content="Documentation de Galet, un framework CSS minimal sans JavaScript. Chaque élément y a son exemple affiché en vrai et son code à copier : boutons, formulaires, menus, dialogues, tableaux, thème et variables. Aussi appelée guide, référence ou manuel.">
<link rel="stylesheet" href="../galet.min.css">
<link rel="alternate" type="text/markdown" href="../llms.txt" title="Documentation pour agents IA">
<style>
/* Mise en page de la doc seulement. Tout le reste vient de Galet. */
html { scroll-padding-top: 4rem; }
#sommaire { position: sticky; top: 0; z-index: 1; background: var(--bg); }
#sommaire ul { flex-wrap: nowrap; overflow-x: auto; white-space: nowrap; }
main > div { min-width: 0; }
main section + section { margin-block-start: calc(3.5 * var(--space)); }
main hgroup:has(h1) { margin-block-end: calc(3 * var(--space)); }
pre:has(.phrase) { white-space: pre-wrap; }
[data-exemple] { margin-block-end: var(--space); padding: calc(1.25 * var(--space)); border: 1px solid var(--line); border-radius: var(--radius); }
[data-exemple] > :last-child { margin-block-end: 0; }
[data-code] { position: relative; margin-block-end: var(--space); }
[data-code] > pre { margin: 0; }
[data-code] > button { position: absolute; inset: .4rem .4rem auto auto; min-height: 2rem; padding: .25rem .75rem; background: var(--bg); font-size: .875rem; }
[data-code]:has(> button) > pre { padding-block-start: 3.25rem; }
@media (min-width: 60rem) {
  html { scroll-padding-top: 2rem; }
  main { display: grid; grid-template-columns: 13rem minmax(0, 1fr); gap: calc(3 * var(--space)); }
  #sommaire { top: var(--space); align-self: start; max-height: calc(100vh - 2 * var(--space)); overflow-y: auto; }
  #sommaire ul { flex-direction: column; align-items: start; gap: 0; white-space: normal; }
  #sommaire a { padding-block: .25rem; }
}
</style>
</head>
<body>
<header>
  <nav aria-label="Principale">
    <strong>Galet</strong>
    <ul>
      <li><a href="https://github.com/edgarwe/galet">GitHub</a></li>
      <li><a href="https://github.com/edgarwe/galet/blob/main/llms.txt">Doc pour agents IA</a></li>
    </ul>
  </nav>
</header>
<main>
<nav id="sommaire" aria-label="Sommaire">
  <ul>
${sections.map(s => `    <li><a href="#${s.id}">${esc(s.titre)}</a></li>`).join('\n')}
  </ul>
</nav>
<div>
<hgroup>
  <h1>Documentation de Galet</h1>
  <p>Écris du HTML correct, Galet l'habille. Chaque exemple est affiché en vrai, suivi de son code. Version ${version}, ${taille} compressé.</p>
</hgroup>
${sections.map(s => `
<section id="${s.id}">
<h2>${esc(s.titre)}</h2>
${fill(s.texte).trim().replace(/^ {6}/gm, '')}
${s.code && s.rendu !== false ? `<div data-exemple>\n${s.code}\n</div>\n` : ''}${s.code ? `<div data-code><pre tabindex="0"><code${s.langue === 'text' ? ' class="phrase"' : ''}>${esc(s.code)}</code></pre></div>\n` : ''}${s.apres ? `${fill(s.apres).trim().replace(/^ {6}/gm, '')}\n` : ''}</section>`).join('\n')}
</div>
</main>
<footer><small>Galet ${version}, licence MIT. Page générée depuis docs/source.mjs.</small></footer>
<script>
{
  // Boutons « Copier »
  for (const bloc of document.querySelectorAll('[data-code]')) {
    const bouton = document.createElement('button');
    bouton.className = 'outline';
    bouton.textContent = 'Copier';
    bouton.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(bloc.querySelector('code').textContent);
        bouton.textContent = 'Copié';
      } catch {
        getSelection().selectAllChildren(bloc.querySelector('code'));
        bouton.textContent = 'Sélectionné';
      }
      setTimeout(() => { bouton.textContent = 'Copier'; }, 2000);
    });
    bloc.append(bouton);
  }
  // Les formulaires d'exemple n'envoient rien
  document.addEventListener('submit', e => { if (e.target.method !== 'dialog') e.preventDefault(); });
  // Couleurs : la teinte recalcule tout, chaque sélecteur fixe une couleur précise
  const racine = document.documentElement;
  const choix = {};
  const lire = (variable, theme) => {
    const essai = document.body.appendChild(document.createElement('i'));
    essai.style.cssText = \`color-scheme: \${theme}; color: \${variable}\`;
    const pinceau = document.createElement('canvas').getContext('2d');
    pinceau.fillStyle = getComputedStyle(essai).color;
    essai.remove();
    pinceau.fillRect(0, 0, 1, 1);
    return '#' + [...pinceau.getImageData(0, 0, 1, 1).data].slice(0, 3).map(n => n.toString(16).padStart(2, '0')).join('');
  };
  const theme = () => {
    const essai = document.body.appendChild(document.createElement('i'));
    essai.style.color = 'light-dark(#fff, #000)';
    const sombre = getComputedStyle(essai).color === 'rgb(0, 0, 0)';
    essai.remove();
    return sombre ? 'dark' : 'light';
  };
  const selecteurs = { '--color': 'couleur', '--bg': 'fond', '--text': 'encre' };
  const afficher = () => {
    for (const [nom, id] of Object.entries(selecteurs)) document.getElementById(id).value = lire(\`var(\${nom})\`, theme());
    const lignes = Object.entries(choix).map(([nom, valeur]) => \`  \${nom}: \${valeur};\`);
    document.getElementById('code-couleurs').textContent = \`:root {\\n\${(lignes.length ? lignes : ['  --hue: 155;']).join('\\n')}\\n}\`;
  };
  const fixer = (nom, valeur) => { choix[nom] = valeur; racine.style.setProperty(nom, valeur); };
  const effacer = () => { for (const nom of Object.keys(choix)) { delete choix[nom]; racine.style.removeProperty(nom); } };
  const teinte = document.getElementById('teinte');
  teinte.addEventListener('input', () => {
    effacer();
    fixer('--hue', teinte.value);
    document.getElementById('valeur-teinte').value = teinte.value;
    afficher();
  });
  for (const [nom, id] of Object.entries(selecteurs)) {
    document.getElementById(id).addEventListener('input', e => {
      const v = e.target.value;
      // Fond et texte : garder la couleur de l'autre thème
      if (nom === '--color') { delete choix['--hue']; racine.style.removeProperty('--hue'); fixer(nom, v); }
      else fixer(nom, theme() === 'dark' ? \`light-dark(\${lire(\`var(\${nom})\`, 'light')}, \${v})\` : \`light-dark(\${v}, \${lire(\`var(\${nom})\`, 'dark')})\`);
      afficher();
    });
  }
  document.getElementById('defaut').addEventListener('click', () => {
    effacer();
    teinte.value = document.getElementById('valeur-teinte').value = 155;
    afficher();
  });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', afficher);
  afficher();
}
</script>
</body>
</html>
`;

// 2. Doc pour agents. Format de llmstxt.org : les titres de niveau 2 sont réservés aux listes de liens.
const classes = [...new Set([...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/(?<![\w\d)])\.([a-z][\w-]*)/g)].map(m => m[1]))];
const llms = `# Galet

> Framework CSS sans JavaScript : il habille le HTML sémantique et les composants natifs du navigateur. Version ${version} (alpha), ${taille} en gzip. Ce fichier est la référence complète pour écrire une interface avec Galet.

### Règles à toujours suivre

1. Écris d'abord le bon élément HTML. Galet le stylise sans classe.
2. Seules ces classes existent : ${classes.map(c => `\`.${c}\``).join(', ')}. N'en invente pas, et n'utilise ni celles de Pico, ni celles de Bootstrap ou Tailwind.
3. Utilise \`dialog\`, \`popover\` et \`details\` natifs. N'écris pas de JavaScript pour ce que le navigateur sait faire.
4. Personnalise avec les variables CSS, jamais avec des couleurs en dur.
5. Laisse ton CSS hors de \`@layer\` : il gagne toujours, sans \`!important\`.
6. L'état passe par les attributs : \`aria-invalid\`, \`aria-busy\`, \`aria-current\`, \`disabled\`. Ils portent à la fois le style et l'accessibilité.

${sections.filter(s => s.regles).map(s => `### ${s.titre}

${s.regles.map(r => `- ${r}`).join('\n')}
${s.code ? `\n\`\`\`${s.langue ?? 'html'}\n${s.code}\n\`\`\`\n` : ''}${s.apres?.includes('{{variables}}') ? `\n${variables}\n` : ''}`).join('\n')}
### Avant de rendre ton travail

- Aucune classe Galet inventée, aucun \`style="…"\` pour ce qu'une variable règle.
- \`header\`, \`main\` et \`footer\` sont directement dans \`body\`, ou le conteneur a son CSS.
- Chaque champ a un nom : un \`label\`, ou un \`aria-label\` dans un groupe.
- Chaque \`popovertarget\`, \`commandfor\`, \`aria-describedby\` et \`aria-labelledby\` pointe vers un \`id\` qui existe et qui est unique.
- La page est lisible en clair, en sombre et à 360 px de large.

## Ressources

- [CSS source](https://raw.githubusercontent.com/edgarwe/galet/main/galet.css): lisible et commenté, à lire en cas de doute sur un style
- [CSS minifié](https://raw.githubusercontent.com/edgarwe/galet/main/galet.min.css): fichier à copier dans un projet
- [Page de démonstration](https://raw.githubusercontent.com/edgarwe/galet/main/index.html): une page complète, à prendre comme modèle
`;

// 3. Vérifier que les docs et le CSS sont d'accord
const errors = [];
const known = new Set([...css.matchAll(/^ {4}(--[\w-]+):/gm)].map(m => m[1]));
for (const [name, text] of [['docs/index.html', html], ['llms.txt', llms]]) {
  for (const [, v] of text.matchAll(/(?<![\w-])(--[a-z][\w-]*)/g)) if (!known.has(v)) errors.push(`${name} cite ${v}, absente de galet.css`);
}
const browser = await chromium.launch({ channel: 'chrome', executablePath: process.env.CHROME });
const page = await browser.newPage();
await page.setContent(html.replace(/<link rel="stylesheet"[^>]*>/, () => `<style id="galet">${css}</style>`));
errors.push(...await page.evaluate(({ classes, source }) => {
  const errors = [];
  const examples = [...document.querySelectorAll('[data-exemple]')];
  const shown = token => examples.some(e => e.querySelector(token));

  // Chaque élément, classe et attribut stylé par Galet doit figurer dans docs/source.mjs, en exemple ou dans le texte
  const tokens = new Set();
  const walk = rules => {
    for (const rule of rules) {
      if (rule.selectorText) {
        let s = rule.selectorText.replace(/:not\([^()]*\)/g, '');
        s = s.replace(/\[[^\]]+\]/g, m => { tokens.add(m); return ''; });
        s = s.replace(/\.[a-z][\w-]*/g, m => { tokens.add(m); return ''; });
        for (const [tag] of s.replace(/::?[\w-]+/g, '').matchAll(/[a-z][a-z0-9]*/g)) tokens.add(tag);
      }
      if (rule.cssRules) walk(rule.cssRules);
    }
  };
  walk(document.getElementById('galet').sheet.cssRules);
  for (const token of tokens) {
    const text = /^[a-z]/.test(token) ? new RegExp(`<${token}[ >]`) : token.startsWith('[') ? token.slice(1, -1) : token;
    if (!shown(token) && !(text instanceof RegExp ? text.test(source) : source.includes(text))) errors.push(`galet.css stylise ${token}, absent de docs/source.mjs`);
  }

  // Les exemples ne doivent rien inventer
  for (const el of examples.flatMap(e => [...e.querySelectorAll('*')])) {
    for (const c of el.classList) if (!classes.includes(c)) errors.push(`Un exemple utilise la classe .${c}, absente de galet.css`);
  }
  const ids = [...document.querySelectorAll('[id]')].map(e => e.id);
  for (const id of ids) if (ids.indexOf(id) !== ids.lastIndexOf(id)) errors.push(`L'id « ${id} » est utilisé deux fois`);
  for (const attr of ['popovertarget', 'commandfor', 'aria-describedby', 'aria-labelledby']) {
    for (const el of document.querySelectorAll(`[${attr}]`)) if (!ids.includes(el.getAttribute(attr))) errors.push(`${attr}="${el.getAttribute(attr)}" ne pointe vers rien`);
  }
  for (const a of document.querySelectorAll('a[href^="#"]')) if (!ids.includes(a.hash.slice(1))) errors.push(`Le lien ${a.hash} ne pointe vers rien`);
  return errors;
}, { classes, source: sections.flatMap(s => [s.texte, s.code, s.apres, ...(s.regles ?? [])]).join('\n') }));
await browser.close();
if (errors.length) throw new Error(`Les docs ne correspondent plus à galet.css :\n- ${[...new Set(errors)].join('\n- ')}`);

writeFileSync(new URL('docs/index.html', root), html);
writeFileSync(new URL('llms.txt', root), llms);
console.log(`Docs ${version} : ${sections.length} sections, ${llms.length} caractères pour les agents`);
