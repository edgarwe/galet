// Tire galet-poli.css et galet-rond.css de galet.css : seules les différences sont écrites ici.
// Un passage introuvable arrête la génération, pour qu'aucune version ne dérive en silence.
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const source = readFileSync(new URL('galet.css', root), 'utf8');

const bouton = ':where(.secondary) { --fill:';
const appui = `:where(button, [role="button"]):where(:active) { scale: .97; }\n  ${bouton}`;
const ombre = 'box-shadow: 0 1rem 3rem rgb(0 0 0 / .2);';

const versions = {
  poli: [
    ['--radius: .5rem;', '--radius: .625rem;'],
    ['    --surface:', '    --shadow: 0 1px 2px rgb(0 0 0 / .2), 0 1rem 2rem -1rem rgb(0 0 0 / .2);\n    --surface:'],
    ['letter-spacing: -.025em;', 'letter-spacing: -.035em;'],
    [ombre, 'box-shadow: var(--shadow);'],
    ['article) { padding: calc(1.25 * var(--space)); border-radius: var(--radius); background: var(--surface); }',
      'article) { padding: calc(1.5 * var(--space)); border: 1px solid var(--line); border-radius: calc(1.5 * var(--radius)); background: linear-gradient(var(--surface), var(--bg) 8rem); box-shadow: var(--shadow); }'],
    ['color: var(--ink, var(--on-accent));\n    cursor: pointer;',
      'color: var(--ink, var(--on-accent));\n    box-shadow: var(--shadow);\n    cursor: pointer;\n    transition: scale .15s, background .15s;'],
    [bouton, appui],
    ['border-color: transparent; background: none; color', 'border-color: transparent; background: none; box-shadow: none; color'],
    ['background: none;\n    color: inherit;', 'background: none;\n    box-shadow: none;\n    color: inherit;'],
  ],
  rond: [
    ['--radius: .5rem;', '--radius: 1rem;'],
    ['--surface: color-mix(in oklab, var(--bg), var(--accent) 6%);', '--surface: color-mix(in oklab, var(--bg), var(--accent) 11%);'],
    ['font-weight: 650;\n    line-height: 1.15;', 'font-weight: 750;\n    line-height: 1.1;'],
    ['clamp(2.25rem, 1.5rem + 3vw, 3.25rem); letter-spacing: -.025em;', 'clamp(2.5rem, 1.5rem + 4vw, 4rem); letter-spacing: -.04em;'],
    ['article) { padding: calc(1.25 * var(--space)); border-radius: var(--radius);',
      'article) { padding: calc(1.75 * var(--space)); border-radius: calc(2 * var(--radius)); corner-shape: squircle;'],
    ['padding: .5rem 1.1rem;\n    border-radius: var(--radius);', 'padding: .5rem 1.1rem;\n    border-radius: 2rem;'],
    ['color: var(--ink, var(--on-accent));\n    cursor: pointer;', 'color: var(--ink, var(--on-accent));\n    cursor: pointer;\n    transition: scale .15s, background .15s;'],
    [bouton, appui],
  ],
};

for (const [nom, changements] of Object.entries(versions)) {
  let css = source;
  for (const [avant, apres] of changements) {
    if (!css.includes(avant)) throw new Error(`Version ${nom} : « ${avant} » est introuvable dans galet.css. Mets scripts/versions.mjs à jour.`);
    css = css.replaceAll(avant, () => apres);
  }
  css = css.replace('/*! Galet ', `/*! Galet ${nom[0].toUpperCase()}${nom.slice(1)} `)
    .replace('\n', '\n/* Généré par scripts/versions.mjs depuis galet.css : ne pas modifier ici. */\n');
  writeFileSync(new URL(`galet-${nom}.css`, root), css);
}
