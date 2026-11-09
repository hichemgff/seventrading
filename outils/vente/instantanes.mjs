// Les instantanés : de vrais morceaux de l'appli en HTML (leur vrai balisage, chaque style calculé par le navigateur écrit sur
// l'élément), pour que les pages de vente les animent de l'intérieur — les chiffres qui défilent, les courbes qui se tracent, les
// anneaux qui se remplissent. Ni capture ni vidéo : l'interface elle-même, figée avec les données du trader de démonstration.
//   cd outils/tests && node ../vente/instantanes.mjs [nom…]
// Écrit vente/instantanes/<nom>.html. Chaque morceau garde ses classes (les scènes s'en servent pour viser) mais perd ses id, ses
// gestionnaires et ses bulles ; ses ::before / ::after deviennent des règles à part (une classe ps-<n>) ; un <canvas> devient une image.
import fs from 'fs'; import path from 'path';
process.env.JD_EMPIRE = '0';
import {ouvrir, S} from '../tests/base.mjs';
import {installerDemo} from '../tests/testeurs-demo.mjs';
const RACINE = path.resolve(S, '../..'), SORTIE = path.join(RACINE, 'vente', 'instantanes');
fs.mkdirSync(SORTIE, {recursive: true});
const seuls = process.argv.slice(2);

const {p, errs, fin} = await ouvrir(8760, 1440, 900, false);
await installerDemo(p);
await p.evaluate(() => {for (const id of ['login-overlay', 'boot-overlay']) {const o = document.getElementById(id); if (o) o.style.display = 'none'}});

// Le photographe, posé une fois dans la page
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
      if (cs.display === 'none') {c.remove(); return}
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
    const r = racine.getBoundingClientRect();
    return {html: copie.outerHTML, css: regles.join('\n'), w: Math.round(r.width), h: Math.round(r.height)};
  };
});

async function prends(nom, prepare, selecteur, i = 0) {
  if (seuls.length && !seuls.includes(nom)) return;
  try {
    await p.evaluate(prepare); await p.waitForTimeout(2600);
    const vu = await p.evaluate(([s, i]) => {const e = document.querySelectorAll(s)[i]; if (!e) return false; e.scrollIntoView({block: 'center'}); return true}, [selecteur, i]);
    if (vu) await p.waitForTimeout(2200);   // les entrées de l'appli (courbes, anneaux, fondus) ont fini de jouer
    const r = vu && await p.evaluate(([s, i, n]) => __instantane(document.querySelectorAll(s)[i], n), [selecteur, i, nom]);
    if (!r) {console.log('absent', nom, selecteur); return}
    const corps = '<!-- Instantané de l\'appli (outils/vente/instantanes.mjs) : ' + nom + ', ' + r.w + ' × ' + r.h + ' px -->\n' +
      (r.css ? '<style>' + r.css + '</style>' : '') + r.html;
    fs.writeFileSync(path.join(SORTIE, nom + '.html'), corps.replace(/https?:\/\/(localhost|127\.0\.0\.1):\d+/g, ''))  // les adresses du serveur des tests deviennent relatives à la racine;
    console.log('instantané', nom, r.w + '×' + r.h, Math.round(corps.length / 1024) + ' Ko');
  } catch (e) {console.log('raté', nom, e.message.slice(0, 160))}
}

// Les morceaux
const CARTES = () => {switchView('dashboard'); openPhase('challenge');
  const z = [...document.querySelectorAll('.view.active .acc-cards')].find(x => x.offsetWidth > 0); if (typeof auCartes === 'function') auCartes();
  if (document.getElementById('inst-cartes')) return;
  const h = document.getElementById('au-v-cartes'), c = document.createElement('div'); c.className = 'acc-cards'; c.id = 'inst-cartes';
  c.innerHTML = [...h.querySelectorAll('.account-card')].map(x => x.outerHTML).join(''); z.parentElement.insertBefore(c, z)};
await prends('carte', CARTES, '#inst-cartes .account-card', 0);
await prends('carte-finance', CARTES, '#inst-cartes .account-card', 1);
const vue = v => new Function("scrollTo(0,0);switchView('" + v + "')");
await prends('accueil-haut', vue('home'), '.a2-s', 0);
await prends('tresor', vue('home'), '.a2-s.a2-tresor');
await prends('bilan', vue('compta-global'), '.cp-bilan');
await prends('firmes', vue('compta-global'), '.cp-firmes');
await prends('stats', vue('stats'), '.st2-salle');
await prends('calendrier-seances', vue('stats'), '.st2-carte');
await prends('discipline', vue('risk'), '.dsc-salle');
await prends('regles', vue('risk'), '.dsc-carte');
await prends('objectifs', vue('goals'), '.obj-salle');
await prends('post', vue('commu'), '.cm-post.a-media');
await prends('payouts', vue('commu'), '.cm-rs.cm-top');
await prends('semaine', vue('commu'), '.cm-rs.cm-sem');
// La feuille « Saisir ma séance », vide puis remplie
const SEANCE = () => {switchView('dashboard'); openPhase('challenge'); const d = getUserData();
  const nom = Object.keys(d.accounts).find(k => d.accounts[k].challenge && !d.accounts[k].demo); openAccountPage(nom); setTimeout(() => sjOuvrir('main'), 400)};
await prends('seance-vide', SEANCE, '#sj .sj');
await prends('seance-pleine', () => {SJ.res = 'validated'; SJ.montant = '450'; SJ.score = 8; SJ.notes = 'Patience sur le retour au VWAP, sortie au plan. Une seule entrée.'; sjRendre()}, '#sj .sj');
await p.evaluate(() => {if (typeof sjFermer === 'function') sjFermer(true)});
// Ma stratégie
await prends('strategie', () => {if (typeof eqOuvrir === 'function') eqOuvrir()}, '.eq-et');
await p.evaluate(() => {if (typeof eqFermer === 'function') eqFermer()});
// Le comparateur
await prends('comparateur', vue('comparateur'), '#cpf-host .cpx-une-c', 0);
await prends('comparateur-2', vue('comparateur'), '#cpf-host .cpx-une-c', 1);
// Le Mode Trading, un jeudi de séance (cours, fil, calendrier de démonstration)
if (!seuls.length || seuls.some(n => /^mt-/.test(n))) {
  const {preparerSeance} = await import('./demo-seance.mjs'); const T0 = await preparerSeance(p, RACINE);
  await p.clock.install({time: T0});
  await p.evaluate(() => {scrollTo(0, 0); switchView('home')}); await p.waitForTimeout(1200);
  const MT = () => {if (!document.querySelector('.mt-b')) mtOuvrir()};
  await prends('mt-chrono', MT, '.mt-b.mt-b-chrono');
  await prends('mt-briefing', MT, '.mt-b');
  await prends('mt-fil', MT, '.mt-b', 3);
  await prends('mt-comptes', MT, '.mt-b', 2);
}

// ─── L'appli entière, écran par écran (9 novembre 2026 : « l'appli en entier dans une fenêtre ») ───
// Pour chaque écran : la barre du haut (coque-barre), le bandeau des comptes (coque-tick), le menu (menu-<nom>, l'écran du moment en
// surbrillance) et la vue (vue-<nom>, ses 2 400 premiers pixels). Une fenêtre (ov-<nom>) pour ce qui s'ouvre par-dessus.
async function ecrit(nom, r) {
  const corps = '<!-- Instantané de l\'appli (outils/vente/instantanes.mjs) : ' + nom + ', ' + r.w + ' × ' + r.h + ' px @ ' + r.x + ',' + r.y + ' -->\n' + (r.css ? '<style>' + r.css + '</style>' : '') + r.html;
  fs.writeFileSync(path.join(SORTIE, nom + '.html'), corps.replace(/https?:\/\/(localhost|127\.0\.0\.1):\d+/g, ''))  // les adresses du serveur des tests deviennent relatives à la racine; console.log('écran', nom, r.w + '×' + r.h, Math.round(corps.length / 1024) + ' Ko');
}
async function prendsEcran(nom, prepare, coque) {
  if (seuls.length && !seuls.includes('ecran-' + nom)) return;
  try {
    await p.evaluate(prepare); await p.waitForTimeout(2600); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(2200);
    const R = await p.evaluate(([nom, coque]) => {
      const pos = e => {const b = e.getBoundingClientRect(); return {x: Math.round(b.left), y: Math.round(b.top)}};
      const prends = (e, pre, lim) => e && Object.assign(__instantane(e, pre, lim), pos(e));
      return {barre: coque ? prends(document.querySelector('.hud-bar'), 'cb') : null, tick: coque ? prends(document.querySelector('.v2-tick'), 'ct') : null,
        menu: prends(document.querySelector('#sidebar'), 'm' + nom), vue: prends(document.querySelector('.view.active'), 'v' + nom, 2400)};
    }, [nom, !!coque]);
    if (R.barre) await ecrit('coque-barre', R.barre); if (R.tick) await ecrit('coque-tick', R.tick);
    if (R.menu) await ecrit('menu-' + nom, R.menu); if (R.vue) await ecrit('vue-' + nom, R.vue);
  } catch (e) {console.log('raté écran', nom, e.message.slice(0, 160))}
}
async function prendsFenetre(nom, prepare, sel) {
  if (seuls.length && !seuls.includes('ov-' + nom)) return;
  try {
    await p.evaluate(prepare); await p.waitForTimeout(3200);
    const r = await p.evaluate(([s, n]) => {const e = typeof s === 'string' ? document.querySelector(s) : null; if (!e) return null;
      const b = e.getBoundingClientRect(); return Object.assign(__instantane(e, 'o' + n, 2400), {x: Math.round(b.left), y: Math.round(b.top)})}, [sel, nom]);
    if (r) await ecrit('ov-' + nom, r); else console.log('fenêtre absente', nom, sel);
  } catch (e) {console.log('raté fenêtre', nom, e.message.slice(0, 160))}
}
const V = v => new Function("scrollTo(0,0);switchView('" + v + "')");
await prendsEcran('accueil', V('home'), true);
await prendsEcran('comptes', () => {scrollTo(0, 0); switchView('dashboard'); openPhase('challenge')});
await prendsEcran('fiche', () => {const d = getUserData(); const n = Object.keys(d.accounts).find(k => d.accounts[k].challenge && !d.accounts[k].demo); openAccountPage(n)});
await prendsFenetre('seance', () => {sjOuvrir('main')}, '#sj .sj');
await p.evaluate(() => {if (typeof sjFermer === 'function') sjFermer(true)});
await prendsEcran('compta', V('compta-global'));
await prendsEcran('coffre', V('payout'));
await prendsEcran('stats', V('stats'));
await prendsEcran('calendrier', V('calendar'));
await prendsEcran('discipline', V('risk'));
await prendsEcran('objectifs', V('goals'));
await prendsEcran('learning', V('learning'));
await prendsEcran('comparateur', V('comparateur'));
await prendsEcran('commu', V('commu'));
await prendsEcran('classement', () => {scrollTo(0, 0); switchView('commu'); socOnglet('classement')});
await prendsEcran('pass', () => {scrollTo(0, 0); switchView('commu'); socOnglet('pass')});
await prendsFenetre('strategie', () => {switchView('home'); if (typeof eqOuvrir === 'function') eqOuvrir()},
  '#eq');
await p.evaluate(() => {if (typeof eqFermer === 'function') eqFermer()});
if (!seuls.length || seuls.includes('ov-trading')) {
  const {preparerSeance} = await import('./demo-seance.mjs'); const T0 = await preparerSeance(p, RACINE);
  await p.clock.install({time: T0}); await p.evaluate(() => {scrollTo(0, 0); switchView('home')}); await p.waitForTimeout(1200);
  await prendsFenetre('trading', () => {if (!document.querySelector('.mt-b')) mtOuvrir()}, '#mt');
}
console.log('erreurs', errs.length, errs.slice(0, 3).join(' | '));
await fin();
