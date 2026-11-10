// ═══ Les écrans de l'appli en vrai HTML pour les pages de vente (9 novembre 2026) ═══
// Demande : « je veux juste que ce soit du vrai HTML, pas des screens… tous les aperçus de l'app, tout doit être en HTML », « les pages
// doivent être belles visuellement et avec beaucoup de données dessus ». Chaque écran (et chaque pièce) de l'appli, ouvert avec le trader
// de démonstration, devient une page autonome : vente/ecrans/<nom>.html, chaque élément avec son style calculé (le photographe
// ci-dessous), à la taille de l'appli. pages.py met une <iframe> à l'échelle à la place de l'image du même nom (vente/ecrans/index.json :
// les tailles). Aucun script dans ces pages. Le trader de démonstration porte une bannière du Minotor Pass (« pour montrer le potentiel »).
//   cd outils/tests && node ../vente/ecrans.mjs [nom…]
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
// L'Empire est fermé en production (« Bientôt ») : les écrans le montrent fermé, comme un membre le voit.
process.env.JD_EMPIRE = '0';
const {ouvrir} = await import('../tests/base.mjs');
const {installerDemo} = await import('../tests/testeurs-demo.mjs');
const S = path.dirname(fileURLToPath(import.meta.url));
const RACINE = path.resolve(S, '../..'), SORTIE = path.join(RACINE, 'vente', 'ecrans');
fs.mkdirSync(SORTIE, {recursive: true});
const seuls = process.argv.slice(2), veut = n => !seuls.length || seuls.includes(n);
const INDEX = path.join(SORTIE, 'index.json'), index = fs.existsSync(INDEX) ? JSON.parse(fs.readFileSync(INDEX, 'utf8')) : {};
const POLICES = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500;600;700;800;900&family=Michroma&family=Inter:wght@500;600;700&display=swap">' +
  '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@1,500;1,600&display=swap">';
const BANNIERE = process.env.BANNIERE || 'b-beurs';   // la bannière du Pass que porte le trader de démonstration

const {p, errs, fin} = await ouvrir(8760, 1440, 900, false);
let seance = null;
if (veut('trading') || veut('piece-chrono')) {const {preparerSeance} = await import('./demo-seance.mjs'); seance = await preparerSeance(p, RACINE)}
await installerDemo(p);
await p.evaluate(() => {for (const id of ['login-overlay', 'boot-overlay']) {const o = document.getElementById(id); if (o) o.style.display = 'none'}});
await p.evaluate(b => {const d = getUserData(); if (typeof psEtat !== 'function') return; const P = psEtat(d); P.inv = P.inv || {}; P.inv[b] = 1; P.eq = P.eq || {}; P.eq.b = b;
  if (typeof PS === 'object' && PS) {PS.deMoi = null; PS.deMoiC = null}}, BANNIERE);
// Le photographe : un élément et ses descendants, chacun avec son style calculé (différence avec les valeurs par défaut)
await p.evaluate(() => {
  const IGNORE = /^(transition|animation|cursor|caret|user-select|-webkit-user|will-change|pointer-events|touch-action|scroll-|overscroll|outline-offset|-webkit-tap|-webkit-locale|-webkit-rtl|-webkit-print|-webkit-font-smoothing|text-size-adjust|-webkit-text-size|speak|orphans|widows|page-|break-|forced-color|print-color|math-|ruby-|shape-|contain-intrinsic|counter-|quotes|tab-size|hyphen|zoom|view-transition|anchor|position-try|inset-area|position-area|field-sizing|interpolate-size|app-region|interactivity|reading-|timeline|scroll-timeline|view-timeline|animation-|offset-|d$|x$|y$|r$|rx$|ry$|cx$|cy$)/;
  const LOGIQUE = /(^|-)(block|inline)(-|$)|^inset-(block|inline)|^min-(block|inline)|^max-(block|inline)/;
  const ifr = document.createElement('iframe'); ifr.style.cssText = 'position:fixed;left:-9999px;width:1440px;height:900px;border:0';
  document.body.appendChild(ifr); const D = ifr.contentDocument; D.open(); D.write('<!DOCTYPE html><html><body></body></html>'); D.close();
  const defauts = {};
  function defaut(el, pseudo) {
    const ns = el.namespaceURI, tag = /^h[1-6]$/.test(el.localName) ? 'div' : el.localName, k = ns + tag + (pseudo || '');
    if (defauts[k]) return defauts[k];
    const e = ns === 'http://www.w3.org/2000/svg' ? D.createElementNS(ns, tag) : D.createElement(tag);
    let hote = e;
    if (ns === 'http://www.w3.org/2000/svg' && tag !== 'svg') {hote = D.createElementNS(ns, 'svg'); hote.appendChild(e)}
    D.body.appendChild(hote);
    const cs = D.defaultView.getComputedStyle(e, pseudo || null), o = {};
    for (let i = 0; i < cs.length; i++) {const n = cs[i]; o[n] = cs.getPropertyValue(n)}
    hote.remove(); return (defauts[k] = o);
  }
  function diff(el, pseudo) {
    const cs = getComputedStyle(el, pseudo || null), d = defaut(el, pseudo), out = [];
    for (let i = 0; i < cs.length; i++) {
      const n = cs[i]; if (n.startsWith('--') || IGNORE.test(n) || LOGIQUE.test(n)) continue;
      const v = cs.getPropertyValue(n); if (v !== d[n] && v !== '') out.push(n + ':' + v);
    }
    return out;
  }
  window.__instantane = function (racine, pre, limite) {
    const haut0 = racine.getBoundingClientRect().top;
    pre = (pre || 'x').replace(/[^a-z0-9]/gi, '') + '-';
    const regles = []; let n = 0;
    const copie = racine.cloneNode(true);
    const titres = [];
    const src = [racine, ...racine.querySelectorAll('*')], dst = [copie, ...copie.querySelectorAll('*')];
    src.forEach((el, i) => {
      const c = dst[i]; if (!c || (i && !copie.contains(c))) return;
      if (limite && i && el.getBoundingClientRect().top - haut0 > limite) {c.remove(); return}
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || el.localName === 'iframe') {c.remove(); return}
      if (el.localName === 'canvas') {try {const img = document.createElement('img'); img.src = el.toDataURL('image/png');
        img.setAttribute('style', diff(el).join(';')); c.replaceWith(img); return} catch (e) {}}
      let props = diff(el);
      // collant ou fixe dans l'appli : hors de l'appli, il resterait collé à la page de vente ; il reprend sa place dans le flux
      // le morceau lui-même se pose où la page de vente le met : ni position, ni décalage, ni marge venus de l'appli
      if (i === 0) props = props.filter(x => !/^(position|top|bottom|left|right|inset|margin[a-z-]*|transform|translate|scale|rotate):/.test(x));
      if (i && cs.position === 'sticky') props = props.filter(x => !/^(position|top|bottom|left|right|inset):/.test(x)).concat(['position:relative']);
      if (i && cs.position === 'fixed') props = props.map(x => x === 'position:fixed' ? 'position:absolute' : x);   // le fond fixe d'une fenêtre reste derrière
      // les mesures exactes du rendu, pour que le morceau tienne pareil hors de l'appli
      if (!(el instanceof SVGElement) || el.localName === 'svg') {const r = el.getBoundingClientRect();
        if (cs.display !== 'inline') {props.push('box-sizing:border-box', 'flex-shrink:0', 'width:' + r.width + 'px', 'height:' + r.height + 'px')}}  // tailles finales : rien ne rétrécit
      c.setAttribute('style', props.join(';'));
      for (const ps of ['::before', '::after']) {
        const pc = getComputedStyle(el, ps); if (!pc.content || pc.content === 'none' || pc.content === 'normal') continue;
        const cl = pre + 'ps' + (++n); c.classList.add(cl); regles.push('.' + cl + ps + '{' + diff(el, ps).join(';') + ';content:' + pc.content + '}');
      }
      if (el.localName === 'input' || el.localName === 'textarea') {c.setAttribute('value', el.value); if (el.localName === 'textarea') c.textContent = el.value}
      if (/^h[1-6]$/.test(c.localName)) titres.push(c);
      ['id', 'title', 'data-tip', 'onclick', 'onmouseenter', 'onmouseleave', 'oninput', 'onchange', 'onkeydown', 'tabindex', 'contenteditable'].forEach(a => c.removeAttribute(a));
      [...c.attributes].forEach(a => {if (/^on/.test(a.name)) c.removeAttribute(a.name)});
    });
    titres.forEach(h => {const d = document.createElement('div'); [...h.attributes].forEach(x => d.setAttribute(x.name, x.value)); while (h.firstChild) d.appendChild(h.firstChild); h.replaceWith(d)});
    // les styles identiques deviennent une classe partagée (s<n>) : le morceau pèse bien moins lourd
    const classes = new Map();
    [copie, ...copie.querySelectorAll('[style]')].forEach(c => {const st = c.getAttribute('style'); if (!st) return;
      const P = st.split(';'), taille = P.filter(x => /^(width|height):/.test(x)), reste = P.filter(x => !/^(width|height):/.test(x)).join(';');
      let k = classes.get(reste); if (!k) {k = pre + classes.size.toString(36); classes.set(reste, k)}
      c.classList.add(k); if (taille.length) c.setAttribute('style', taille.join(';')); else c.removeAttribute('style')});
    classes.forEach((k, st) => regles.push('.' + k + '{' + st + '}'));
    // les symboles et dégradés que la copie appelle (<use href="#…">, url(#…)) mais qui vivent ailleurs dans la page : recopiés à part
    const refs = new Set(), vus = new Set(), defs = [];
    const lis = t => {(t || '').replace(/(?:href="#|url\(["']?#)([\w:-]+)/g, (m, id) => refs.add(id))};
    lis(copie.outerHTML); lis(regles.join('\n'));
    while (refs.size) {const id = [...refs][0]; refs.delete(id); if (vus.has(id)) continue; vus.add(id);
      if (copie.querySelector('[id="' + id + '"]')) continue; const e = document.getElementById(id); if (!e) continue;
      const h = e.outerHTML; defs.push(h); lis(h)}
    const it = document.createNodeIterator(copie, NodeFilter.SHOW_COMMENT), coms = []; let cm; while ((cm = it.nextNode())) coms.push(cm); coms.forEach(x => x.remove());
    if (defs.length) copie.insertAdjacentHTML('afterbegin', '<svg aria-hidden="true" style="position:absolute;width:0;height:0;overflow:hidden"><defs>' + defs.join('') + '</defs></svg>');
    const r = racine.getBoundingClientRect();
    return {html: copie.outerHTML, css: regles.join('\n'), w: Math.round(r.width), h: Math.round(r.height)};
  };
});

function ecrit(nom, r, fond) {
  const doc = '<!DOCTYPE html>\n<!-- Écran de l\'appli Minotor en HTML (outils/vente/ecrans.mjs) : ' + nom + ', ' + r.w + ' × ' + r.h + ' px. Ne pas l\'éditer. -->\n' +
    '<html lang="fr"><head><meta charset="utf-8"><meta name="robots" content="noindex">' + POLICES +
    '<style>:root{color-scheme:dark}html{margin:0;width:' + r.w + 'px;height:' + r.h + 'px;overflow:hidden;background:' + fond + '}body{margin:0!important}\n' + r.css + '</style></head>' +
    r.html + '</html>\n';
  fs.writeFileSync(path.join(SORTIE, nom + '.html'), doc.replace(/https?:\/\/(localhost|127\.0\.0\.1):\d+/g, ''));
  index[nom] = [r.w, r.h];
  console.log('écran', nom, r.w + '×' + r.h, Math.round(doc.length / 1024) + ' Ko');
}
// Un écran entier : tout ce qui est visible dans la fenêtre (barre, bandeau, menu, vue, fenêtre ouverte), coupé à sa hauteur
async function ecran(nom, prepare, w = 1440, h = 900, attente = 2600) {
  if (!veut(nom)) return;
  try {
    const vp = p.viewportSize(); if (vp.width !== w || vp.height !== h) {await p.setViewportSize({width: w, height: h}); await p.waitForTimeout(900)}
    await p.evaluate(prepare); await p.waitForTimeout(attente); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(2200);
    if (process.env.VERIF) await p.screenshot({path: path.join(process.env.VERIF, nom + '-appli.jpg'), quality: 72});   // pour comparer
    const r = await p.evaluate(([n, h]) => __instantane(document.body, n, h), [nom, h]);
    r.w = w; r.h = h; ecrit(nom, r, '#000');
  } catch (e) {console.log('raté', nom, e.message.slice(0, 160))}
}
// Une pièce : un morceau seul, sur fond transparent
async function piece(nom, prepare, sel, i = 0, attente = 2600) {
  if (!veut(nom)) return;
  try {
    const vp = p.viewportSize(); if (vp.width !== 1440) {await p.setViewportSize({width: 1440, height: 900}); await p.waitForTimeout(900)}
    if (prepare) {await p.evaluate(prepare); await p.waitForTimeout(attente)}
    const ok = await p.evaluate(([s, i]) => {const e = document.querySelectorAll(s)[i]; if (!e) return false; e.scrollIntoView({block: 'center'}); return true}, [sel, i]);
    if (!ok) {console.log('pièce absente', nom, sel); return}
    await p.waitForTimeout(2200);
    const r = await p.evaluate(([s, i, n]) => {const e = document.querySelectorAll(s)[i], r = __instantane(e, n);
      return Object.assign(r, {html: '<body>' + r.html + '</body>'})}, [sel, i, nom]);
    ecrit(nom, r, 'transparent');
  } catch (e) {console.log('raté', nom, e.message.slice(0, 160))}
}

const V = v => new Function("scrollTo(0,0);switchView('" + v + "')");
const COMPTES = () => {scrollTo(0, 0); switchView('dashboard'); openPhase('challenge')};
// Les écrans (les noms de vente/img/<nom>.webp qu'ils remplacent)
await ecran('accueil', V('home'));
await ecran('comptes', COMPTES);
await ecran('stats', V('stats'));
await ecran('compta', V('compta-global'));
await ecran('commu', V('commu'));
await ecran('discipline', V('risk'));
await ecran('comparateur', () => {scrollTo(0, 0); switchView('comparateur'); if (typeof cpfMarche === 'function') cpfMarche('')});   // « Tout » : futures, forex et CFD, crypto
await ecran('objectifs', V('goals'));
await ecran('coffre', V('payout'));
await ecran('learning', V('learning'));
await ecran('calendrier', () => {scrollTo(0, 0); switchView('calendar'); const t = parisNow(); t.setDate(1); t.setMonth(t.getMonth() - 1); kalAllerMois(isoDay(t).slice(0, 7))});
await ecran('commu-classement', () => {scrollTo(0, 0); switchView('commu'); socOnglet('classement')});
await ecran('commu-explorer', () => {scrollTo(0, 0); switchView('commu'); socOnglet('explorer')});
await ecran('commu-pass', () => {scrollTo(0, 0); switchView('commu'); socOnglet('pass')});
await ecran('strategie', () => {scrollTo(0, 0); switchView('home'); if (typeof eqOuvrir === 'function') eqOuvrir()});
await p.evaluate(() => {if (typeof eqFermer === 'function') eqFermer()});
// Au téléphone : l'écran utile de l'iPhone 18 Pro (402 × 786)
await ecran('tel-accueil', V('home'), 402, 786);
await ecran('tel-comptes', COMPTES, 402, 786);
await ecran('tel-commu', V('commu'), 402, 786);

// Les pièces
const CARTES = () => {COMPTES_(); if (typeof auCartes === 'function') auCartes();
  const h = document.getElementById('au-v-cartes'), z = [...document.querySelectorAll('.view.active .acc-cards')].find(x => x.offsetWidth > 0);
  let c = document.getElementById('piece-cartes'); if (!c) {c = document.createElement('div'); c.className = 'acc-cards'; c.id = 'piece-cartes'; z.parentElement.insertBefore(c, z)}
  c.innerHTML = [...h.querySelectorAll('.account-card')].map(x => x.outerHTML).join('')};
await p.evaluate(() => {window.COMPTES_ = () => {scrollTo(0, 0); switchView('dashboard'); openPhase('challenge')}});
await piece('piece-carte-challenge', CARTES, '#piece-cartes .account-card', 0);
await piece('piece-carte-finance', null, '#piece-cartes .account-card', 1);
await piece('piece-stats', () => {scrollTo(0, 0); switchView('stats'); setTimeout(() => document.querySelectorAll('.st2-s-mot').forEach(x => x.style.display = 'none'), 600)}, '.st2-s-g');
await piece('piece-stats-salle', null, '.st2-salle');
await piece('piece-bilan', V('compta-global'), '.cp-bilan');
await piece('piece-discipline', V('risk'), '.dsc-salle');
await piece('piece-objectifs', V('goals'), '.obj-salle');
await piece('piece-post', V('commu'), '.cm-post.a-media, .cm-post', 0, 6000);
await piece('piece-payouts', V('commu'), '.cm-rs.cm-top', 0, 6000);
await piece('piece-learning', V('learning'), '.lrn-pcc');
await piece('piece-strategie', () => {scrollTo(0, 0); switchView('home'); if (typeof eqOuvrir === 'function') eqOuvrir()}, '.eq-hv');
await p.evaluate(() => {if (typeof eqFermer === 'function') eqFermer()});

// Le Mode Trading, un jeudi de séance à 15:25 (cours, fil Minotor, carte thermique et calendrier de démonstration : demo-seance.mjs)
if (seance) {
  await p.setViewportSize({width: 1440, height: 900});
  await p.clock.install({time: seance});
  await p.evaluate(() => {scrollTo(0, 0); switchView('home')}); await p.waitForTimeout(1200);
  await ecran('trading', () => {if (!document.querySelector('.mt-b')) mtOuvrir()}, 1440, 900, 4500);
  await piece('piece-chrono', null, '.mt-b.mt-b-chrono');
}
fs.writeFileSync(INDEX, JSON.stringify(index, null, 1));
console.log(errs.slice(0, 5).join('\n') || 'aucune erreur');
await fin();
