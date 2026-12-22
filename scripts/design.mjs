// Contrôle les règles de design de base sur chaque version, en clair et en sombre, sur mobile et sur ordinateur.
// Une nouvelle version est contrôlée dès que son fichier galet-*.css existe. Échoue au premier écart.
import { readFileSync, readdirSync } from 'node:fs';
import { chromium } from 'playwright-core';

const root = new URL('../', import.meta.url);
const read = p => readFileSync(new URL(p, root), 'utf8');
const versions = readdirSync(root).filter(f => /^galet(-\w+)?\.css$/.test(f));
const teintes = [155, 20, 95, 260, 320]; // vert, rouge, jaune, bleu, rose
const couleurs = ['#ffff00', '#000000', '#ffffff', '#ff0000', '#00ff00', '#808080']; // --color extrêmes : Galet doit les rendre lisibles
const pages = ['index.html', 'docs/index.html', 'theme/index.html', 'theme/apercu.html', 'a-la-carte/index.html', ...readdirSync(new URL('exemples/', root)).filter(f => f.endsWith('.html')).map(f => `exemples/${f}`)];

const controler = () => {
  const ecarts = [];
  const nom = e => `<${e.tagName.toLowerCase()}${['type', 'role', 'class'].filter(a => e.getAttribute(a)).map(a => ` ${a}="${e.getAttribute(a)}"`).join('')}> « ${(e.textContent || e.placeholder || '').trim().slice(0, 24)} »`;
  const pinceau = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const peindre = couleurs => {
    pinceau.fillStyle = '#fff';
    pinceau.fillRect(0, 0, 1, 1);
    for (const c of couleurs) { pinceau.fillStyle = c; pinceau.fillRect(0, 0, 1, 1); }
    const [r, g, b] = [...pinceau.getImageData(0, 0, 1, 1).data].map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
    return .2126 * r + .7152 * g + .0722 * b;
  };
  const rapport = (a, b) => (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
  // Fonds possibles derrière un élément : un dégradé compte pour chacune de ses couleurs
  const fonds = e => {
    let piles = [[]];
    for (const n of [...function* () { for (let x = e; x; x = x.parentElement) yield x; }()].reverse()) {
      const s = getComputedStyle(n);
      const degrade = s.backgroundImage.startsWith('linear-gradient') ? s.backgroundImage.match(/(?:rgba?|oklch|oklab|color)\([^()]*\)/g) : null;
      piles = piles.flatMap(p => (degrade ?? [s.backgroundColor]).map(c => [...p, c]));
    }
    return piles;
  };
  const visible = e => e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && e.getClientRects().length;
  const inactif = e => e.closest(':disabled, [aria-disabled="true"]');

  if (document.documentElement.scrollWidth > innerWidth) ecarts.push(`la page déborde de ${document.documentElement.scrollWidth - innerWidth}px`);

  for (const e of document.querySelectorAll('body *')) {
    if (!visible(e) || inactif(e)) continue;
    const s = getComputedStyle(e);
    const champ = e.matches('input:not([type="checkbox"], [type="radio"], [type="range"], [type="color"], [type="file"]), select, textarea');
    // Texte : 4,5:1, ou 3:1 en grand. Jamais sous 13px.
    if (champ || !e.matches('progress, meter') && [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim())) {
      const px = parseFloat(s.fontSize);
      const seuil = px >= 24 || (px >= 18.66 && s.fontWeight >= 700) ? 3 : 4.5;
      const pire = Math.min(...fonds(e).map(p => rapport(peindre(p), peindre([...p, s.color]))));
      if (pire < seuil) ecarts.push(`contraste du texte ${pire.toFixed(2)} sous ${seuil} : ${nom(e)}`);
      if (px < 13 && !e.closest('sub, sup')) ecarts.push(`texte de ${px}px : ${nom(e)}`);
    }
    if (e.placeholder) {
      const pire = Math.min(...fonds(e).map(p => rapport(peindre(p), peindre([...p, getComputedStyle(e, '::placeholder').color]))));
      if (pire < 4.5) ecarts.push(`contraste du texte d'exemple ${pire.toFixed(2)} sous 4.5 : ${nom(e)}`);
    }
    // Bord des champs : 3:1 avec ce qui l'entoure
    if (champ) {
      const pire = Math.min(...fonds(e.parentElement).map(p => rapport(peindre(p), peindre([...p, s.borderTopColor]))));
      if (pire < 3) ecarts.push(`contraste du bord ${pire.toFixed(2)} sous 3 : ${nom(e)}`);
    }
    // Cibles tactiles : 44px de haut
    const r = e.getBoundingClientRect();
    if ((champ || e.matches('button, [role="button"], [role="radiogroup"] label')) && !e.closest('[data-code]') && r.height < 43.5 && !e.matches('menu *')) ecarts.push(`cible de ${r.height.toFixed(1)}px : ${nom(e)}`);
    // Boutons voisins : au moins 8px, sauf s'ils sont collés exprès
    const v = e.nextElementSibling;
    if (e.matches('button, [role="button"]') && v?.matches('button, [role="button"]') && !e.closest('[role="group"], [role="search"]')) {
      const q = v.getBoundingClientRect();
      const ecart = q.top < r.bottom && r.top < q.bottom ? q.left - r.right : q.top - r.bottom;
      if (ecart < 7.5 && ecart > -40) ecarts.push(`${ecart.toFixed(1)}px entre deux boutons : ${nom(e)}`);
    }
    // Arrondis imbriqués : l'intérieur ne dépasse pas l'extérieur
    const parent = e.parentElement.closest('article, [role="radiogroup"], menu, dialog:not([data-placement]), [popover]');
    if (parent && e.matches('input:not([type="radio"], [type="checkbox"], [type="range"]), select, textarea, pre, [role="radiogroup"] label, menu li > *')) {
      const a = parseFloat(s.borderTopLeftRadius), b = parseFloat(getComputedStyle(parent).borderTopLeftRadius);
      if (a > b && !e.closest('[role="search"]')) ecarts.push(`arrondi ${a}px dans ${b}px : ${nom(e)}`);
    }
    // Longueur de ligne : 80 signes au plus
    if (e.matches('p') && r.height > 1.9 * parseFloat(s.lineHeight)) {
      const signes = e.textContent.replace(/\s+/g, ' ').length / Math.round(r.height / parseFloat(s.lineHeight));
      if (signes > 80) ecarts.push(`${Math.round(signes)} signes par ligne : ${nom(e)}`);
    }
    // Titres : plus proches de ce qui suit que de ce qui précède
    if (e.matches('h1, h2, h3, h4') && e.previousElementSibling && e.nextElementSibling && parseFloat(s.marginTop) <= parseFloat(s.marginBottom)) ecarts.push(`titre trop loin de son texte : ${nom(e)}`);
  }
  // Échelle des titres : chaque niveau plus petit que le précédent
  const boite = document.body.appendChild(document.createElement('div'));
  boite.innerHTML = '<h1>a</h1><h2>a</h2><h3>a</h3><h4>a</h4>';
  const tailles = [...boite.children].map(h => parseFloat(getComputedStyle(h).fontSize));
  boite.remove();
  if (tailles.some((t, i) => i && t >= tailles[i - 1])) ecarts.push(`échelle des titres : ${tailles.join(', ')}px`);
  // Contour de focus : 3:1 avec le fond
  const f = getComputedStyle(document.documentElement);
  const essai = document.body.appendChild(document.createElement('i'));
  essai.style.color = 'var(--accent)';
  const focus = rapport(peindre([f.backgroundColor]), peindre([getComputedStyle(essai).color]));
  essai.remove();
  if (focus < 3) ecarts.push(`contour de focus ${focus.toFixed(2)} sous 3`);
  return ecarts;
};

// Dialogues centrés dans l'écran, et bouton de l'interrupteur dans son rail, dans les deux sens de lecture
const controlerSens = sens => {
  document.documentElement.dir = sens;
  const ecarts = [];
  for (const d of document.querySelectorAll('dialog:not([data-placement])')) {
    d.close();
    d.showModal();
    const r = d.getBoundingClientRect();
    if (Math.abs(r.top + r.bottom - innerHeight) > 2) ecarts.push(`dialogue décentré : ${d.id}`);
    d.close();
  }
  for (const e of document.querySelectorAll('[role="switch"]:checked')) {
    const rail = e.clientWidth, s = getComputedStyle(e, '::before');
    const debut = parseFloat(s.marginInlineStart) + (s.translate === 'none' ? 0 : parseFloat(s.translate) * (sens === 'rtl' ? -1 : 1));
    if (debut < 0 || debut + parseFloat(s.width) > rail + 1) ecarts.push(`interrupteur sorti de son rail : ${e.id}`);
  }
  return ecarts;
};

const navigateur = await chromium.launch({ channel: 'chrome', executablePath: process.env.CHROME });
const resultats = await Promise.all(versions.flatMap(version => ['light', 'dark'].map(async theme => {
  const trouves = new Map();
  const contexte = await navigateur.newContext({ colorScheme: theme, reducedMotion: 'reduce' });
  const page = await contexte.newPage();
  for (const p of pages) {
    await page.goto(new URL(p, root).href);
    await page.evaluate(css => {
      document.querySelector('link[rel="stylesheet"]').remove();
      const s = document.head.appendChild(document.createElement('style'));
      s.textContent = css;
      document.head.prepend(s);
    }, read(version));
    // Ouvrir ce qui est caché, pour le contrôler aussi
    await page.evaluate(() => {
      // Cas qu'aucune page ne montre forcément : badge et lien dans une carte ou un message
      (document.querySelector('main') ?? document.body).insertAdjacentHTML('beforeend', `<article><p><span class="badge">Badge</span> <a href="#">Lien</a></p></article>
        <div role="note"><a href="#">Lien</a> <span class="badge">Badge</span></div><div role="alert"><a href="#">Lien</a> <span class="badge">Badge</span></div>`);
      for (const d of document.querySelectorAll('details')) { d.removeAttribute('name'); d.open = true; }
      for (const d of document.querySelectorAll('dialog')) d.show();
      for (const d of document.querySelectorAll('[popover]')) { d.popover = 'manual'; d.showPopover(); }
    });
    for (const [largeur, hues] of [[1200, teintes], [360, [155]]]) {
      await page.setViewportSize({ width: largeur, height: 900 });
      for (const hue of hues) {
        await page.evaluate(h => document.documentElement.style.setProperty('--hue', h), hue);
        await page.evaluate(() => Promise.all(document.getAnimations().filter(a => a.effect.getTiming().iterations !== Infinity).map(a => a.finished.catch(() => {}))));
        for (const ecart of await page.evaluate(controler)) {
          const cle = `${version}, ${theme}, ${p} : ${ecart}`;
          if (!trouves.has(cle)) trouves.set(cle, `${cle} (${largeur}px, teinte ${hue})`);
        }
      }
    }
    // Couleurs extrêmes, puis écriture de droite à gauche avec les dialogues en place
    await page.setViewportSize({ width: 1200, height: 900 });
    for (const couleur of couleurs) {
      await page.evaluate(c => document.documentElement.style.setProperty('--color', c), couleur);
      for (const ecart of await page.evaluate(controler)) trouves.set(`${version}, ${theme}, ${p}, ${couleur} : ${ecart}`, `${version}, ${theme}, ${p}, --color ${couleur} : ${ecart}`);
    }
    for (const sens of ['ltr', 'rtl']) {
      for (const ecart of await page.evaluate(controlerSens, sens)) trouves.set(`${version}, ${p}, ${sens} : ${ecart}`, `${version}, ${p}, ${sens} : ${ecart}`);
    }
  }
  await contexte.close();
  return [...trouves.values()];
})));
await navigateur.close();
const ecarts = resultats.flat();
if (ecarts.length) throw new Error(`${ecarts.length} écarts aux règles de design :\n- ${ecarts.join('\n- ')}`);
console.log(`Design : ${versions.length} versions conformes, en clair et en sombre, à 360 et 1200px, sur ${teintes.length} teintes et ${couleurs.length} couleurs extrêmes`);
