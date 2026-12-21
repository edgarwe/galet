// Régénère tout ce qui peut se périmer : galet.min.css, les visuels et les blocs « auto » du README.
import { readFileSync, writeFileSync } from 'node:fs';
import { gzipSync, brotliCompressSync } from 'node:zlib';
import { transform } from 'esbuild';
import { chromium } from 'playwright-core';

const BUDGET = 5000; // octets, gzip
const PICO = 10328; // pico.classless.min.css 2.1.1, gzip -9 (version finale, ne change plus)
const root = new URL('../', import.meta.url);
const read = p => readFileSync(new URL(p, root), 'utf8');
const write = (p, data) => writeFileSync(new URL(p, root), data);

// 1. Minifier et mesurer
const css = read('galet.css');
const pkg = JSON.parse(read('package.json'));
const { code } = await transform(css, { loader: 'css', minify: true });
write('galet.min.css', code);
const gzip = gzipSync(code, { level: 9 }).length;
const brotli = brotliCompressSync(code).length;
if (gzip > BUDGET) throw new Error(`galet.min.css pèse ${gzip} octets, au-delà du budget de ${BUDGET}.`);
// Les autres versions, générées par scripts/versions.mjs, ont le même budget
const versions = [['Net', 'galet', 'Plat et sobre, la version par défaut', gzip]];
for (const [nom, fichier, style] of [['Poli', 'galet-poli', 'Du relief et des ombres douces'], ['Rond', 'galet-rond', 'Grands titres, aplats et boutons en pilule']]) {
  const { code } = await transform(read(`${fichier}.css`), { loader: 'css', minify: true });
  write(`${fichier}.min.css`, code);
  const poids = gzipSync(code, { level: 9 }).length;
  if (poids > BUDGET) throw new Error(`${fichier}.min.css pèse ${poids} octets, au-delà du budget de ${BUDGET}.`);
  versions.push([nom, fichier, style, poids]);
}
if (!css.includes(`Galet ${pkg.version.replace(/\.\d+$/, '')}`)) throw new Error('La version de galet.css ne correspond pas à package.json.');
const ko = n => (n / 1000).toFixed(1).replace('.', ',') + ' Ko';

// 2. Visuels, aux couleurs réelles du CSS
const browser = await chromium.launch({ channel: 'chrome', executablePath: process.env.CHROME });
for (const theme of ['light', 'dark']) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 860 }, colorScheme: theme, reducedMotion: 'reduce' });
  await page.goto(new URL('index.html', root).href);
  await page.addStyleTag({ content: ':root { --font: Inter, system-ui, sans-serif }' }); // même rendu partout
  await page.screenshot({ path: new URL(`.github/assets/demo-${theme}.png`, root).pathname });
  const c = await page.evaluate(() => {
    const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    return Object.fromEntries(['bg', 'surface', 'text', 'muted', 'line', 'control', 'accent'].map(name => {
      const el = document.body.appendChild(document.createElement('i'));
      el.style.color = `var(--${name})`;
      ctx.fillStyle = getComputedStyle(el).color;
      el.remove();
      ctx.fillRect(0, 0, 1, 1);
      return [name, '#' + [...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3).map(v => v.toString(16).padStart(2, '0')).join('')];
    }));
  });
  const pebble = (x, y, w, h, fill) => `  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${c[fill]}"/>`;
  write(`.github/assets/cover-${theme}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 288" role="img" aria-label="Galet">
  <rect width="960" height="288" rx="16" fill="${c.surface}"/>
${[pebble(592, 208, 288, 64, 'accent'), pebble(640, 144, 208, 64, 'text'), pebble(624, 96, 176, 48, 'control'), pebble(672, 48, 112, 48, 'line'), pebble(704, 16, 64, 32, 'text')].join('\n')}
  <text x="48" y="176" fill="${c.text}" font-family="system-ui, -apple-system, 'Segoe UI', sans-serif" font-size="120" font-weight="700" letter-spacing="-5">Galet</text>
  <text x="54" y="226" fill="${c.muted}" font-family="system-ui, -apple-system, 'Segoe UI', sans-serif" font-size="21">HTML sémantique. CSS natif. Rien de superflu.</text>
</svg>
`);
}
await browser.close();

// 3. Blocs « auto » du README
const vars = [...css.slice(0, css.indexOf('[data-theme')).matchAll(/^ {4}(--[\w-]+): (.+);$/gm)];
const notes = {
  '--hue': 'Teinte de toute la page, de 0 à 360', '--color': 'Ta couleur principale, à la place de la teinte', '--font': 'Police du texte', '--mono': 'Police du code',
  '--space': "Unité d'espacement", '--radius': 'Arrondi', '--width': 'Largeur maximale du contenu',
  '--bg': 'Fond', '--surface': 'Cartes et code', '--text': 'Texte', '--muted': 'Texte secondaire',
  '--line': 'Séparateurs', '--control': 'Bordure des champs', '--accent': 'Liens et actions',
  '--on-accent': "Texte posé sur l'accent", '--danger': 'Erreur', '--ok': 'Validation',
};
const missing = vars.map(v => v[1]).filter(name => !notes[name]);
if (missing.length) throw new Error(`Variables sans description dans scripts/readme.mjs : ${missing.join(', ')}`);
const badge = (label, value, color) => `<img alt="${label} : ${value}" src="https://img.shields.io/badge/${[label, value].map(s => encodeURIComponent(s.replaceAll('-', '--'))).join('-')}-${color}?style=flat-square">`;
const bar = n => '█'.repeat(Math.max(1, Math.round((n / PICO) * 24)));
const blocks = {
  badges: [badge('version', pkg.version, '1f6b45'), badge('gzip', ko(gzip), '1f6b45'), badge('JavaScript', '0', '1f6b45'), badge('licence', pkg.license, '1f6b45')].join('\n  '),
  taille: ['```text', `Galet            ${bar(gzip)} ${ko(gzip)}`, `Pico sans classe ${bar(PICO)} ${ko(PICO)}`, '```', '',
    `Fichiers minifiés, compressés en gzip. En Brotli, Galet descend à ${ko(brotli)}.`].join('\n'),
  versions: ['| Version | Style | Fichier | Poids |', '|---|---|---|---|',
    ...versions.map(([nom, fichier, style, poids]) => `| **${nom}** | ${style} | [\`${fichier}.min.css\`](${fichier}.min.css) | ${poids.toLocaleString('fr-FR').replace(/\s/g, ' ')} octets |`)].join('\n'),
  variables: ['| Variable | Rôle | Valeur par défaut |', '|---|---|---|',
    ...vars.map(([, name, value]) => `| \`${name}\` | ${notes[name]} | ${value.startsWith('light-dark') ? 'Claire et sombre' : value.startsWith('color-mix') ? 'Calculée depuis `--bg`' : `\`${value}\``} |`)].join('\n'),
};
let readme = read('README.md');
for (const [name, body] of Object.entries(blocks)) {
  const re = new RegExp(`(<!-- auto:${name} -->)[\\s\\S]*?(<!-- /auto:${name} -->)`);
  if (!re.test(readme)) throw new Error(`Bloc auto:${name} introuvable dans README.md`);
  readme = readme.replace(re, (_, open, close) => `${open}\n${name === 'badges' ? '  ' : ''}${body}\n${name === 'badges' ? '  ' : ''}${close}`);
}
write('README.md', readme);
console.log(`Galet ${pkg.version} : ${versions.map(v => `${v[0]} ${v[3]}`).join(', ')} octets gzip, ${brotli} octets Brotli`);
