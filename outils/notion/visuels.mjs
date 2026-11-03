// Les visuels du QG Notion (icônes et bannières), au style de Minotor : les symboles de l'appli (outils/apple/symboles.js,
// Framework7, MIT) en or sur le noir du logo, et le dédale des pages de vente (vente/labyrinthe.svg) pour les bannières.
// node outils/notion/visuels.mjs  → notion/icones/*.png (256 px) et notion/bannieres/*.jpg (1500 × 600, rendus en double).
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright')); }
const racine = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const src = fs.readFileSync(path.join(racine, 'outils/apple/symboles.js'), 'utf8');
const SF = {};
for (const m of src.matchAll(/^\s*([a-z_0-9]+):'([^']+)'/gm)) SF[m[1]] = m[2];
const laby = fs.readFileSync(path.join(racine, 'vente/labyrinthe.svg'), 'utf8');
const murs = laby.match(/<path id="m" d="([^"]+)"/)[1];

const ICONES = {
  qg: null, feuille: 'map', taches: 'checkmark_circle', sprints: 'timer', agenda: 'calendar', objectifs: 'scope',
  bugs: 'exclamationmark_triangle', retours: 'chat_bubble', idees: 'lightbulb', decisions: 'checkmark_seal',
  deploiements: 'paperplane', wiki: 'book', rituels: 'arrow_2_circlepath', planifier: 'compass', executer: 'bolt',
  memoire: 'archivebox', tableau: 'gauge',
  ressources: 'play_circle', veille: 'eye', planning: 'rectangle_stack', envoyer: 'square_pencil',
};
// Une page par section de Minotor (base « Sections » du QG) : le symbole du menu de l'appli quand il existe.
const SECTIONS = {
  accueil: 'house', comptes: 'creditcard', 'mode-trading': 'desktopcomputer', statistiques: 'chart_bar',
  comptabilite: 'money_dollar_circle', coffre: 'lock_shield', discipline: 'checkmark_shield', objectifs: 'flag',
  strategie: 'function', calendrier: 'calendar_today', communaute: 'person_2', pass: 'rosette',
  comparateur: 'arrow_right_arrow_left', learning: 'book', empire: 'building_columns', tradovate: 'arrow_2_squarepath',
  onboarding: 'person_badge_plus', vente: 'globe', abonnement: 'tag', design: 'sparkles', infra: 'cube',
  marketing: 'speaker_3', juridique: 'doc_text', swing: 'waveform_path_ecg',
};
for (const [k, v] of Object.entries(SECTIONS)) ICONES['section-' + k] = v;
const OR = `<linearGradient id="o" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F6E4A6"/><stop offset=".55" stop-color="#E9C75F"/><stop offset="1" stop-color="#B8892B"/></linearGradient>`;
const icone = (d) => `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256"><defs>${OR}
<radialGradient id="f" cx="50%" cy="38%" r="70%"><stop offset="0" stop-color="#1C1810"/><stop offset="1" stop-color="#050505"/></radialGradient></defs>
<rect x="4" y="4" width="248" height="248" rx="58" fill="url(#f)" stroke="rgba(233,199,95,.32)" stroke-width="2.5"/>
<g transform="translate(58 58) scale(2.5)"><path fill="url(#o)" d="${d}"/></g></svg>`;

// Bannières : le même dédale, tourné et cadré autrement pour chaque base.
const BANNIERES = {
  qg: [0, 0, -6.8], feuille: [40, -4, -4], taches: [95, 5, -5], sprints: [150, -6, 2], agenda: [200, 6, -2],
  objectifs: [250, 0, 3], bugs: [300, -5, -6], retours: [20, 7, 4], idees: [70, -7, 5], decisions: [125, 4, 6],
  deploiements: [175, -3, -7], wiki: [225, 6, 0], rituels: [280, -6, -1],
  ressources: [330, 3, -3], veille: [15, -4, 6], planning: [60, 0, -6.8], envoyer: [110, 6, 2],
};
const banniere = ([rot, dx, dy]) => `<svg xmlns="http://www.w3.org/2000/svg" width="3000" height="1200" viewBox="${-15 + dx} ${-6 + dy} 30 12">
<defs><radialGradient id="g" cx="50%" cy="50%" r="65%"><stop offset="0" stop-color="#1d1709"/><stop offset="1" stop-color="#000"/></radialGradient>
<linearGradient id="v" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".85"/><stop offset=".3" stop-color="#000" stop-opacity="0"/><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".85"/></linearGradient></defs>
<rect x="-40" y="-40" width="80" height="80" fill="url(#g)"/>
<g transform="rotate(${rot})"><path d="${murs}" fill="none" stroke="rgba(233,199,95,.45)" stroke-width=".06" stroke-linecap="round"/></g>
<rect x="${-15 + dx}" y="${-6 + dy}" width="30" height="12" fill="url(#v)"/></svg>`;

Object.keys(SECTIONS).forEach((k, i) => { BANNIERES['section-' + k] = [(i * 37) % 360, ((i * 5) % 13) - 6, ((i * 7) % 13) - 6]; });
fs.mkdirSync(path.join(racine, 'notion/icones'), { recursive: true });
fs.mkdirSync(path.join(racine, 'notion/bannieres'), { recursive: true });
const b = await chromium.launch();
const p = await b.newPage();
for (const [nom, sym] of Object.entries(ICONES)) {
  if (!sym) continue;
  await p.setViewportSize({ width: 256, height: 256 });
  await p.setContent(`<html><body style="margin:0;background:transparent">${icone(SF[sym])}</body></html>`);
  await p.screenshot({ path: path.join(racine, `notion/icones/${nom}.png`), omitBackground: true, clip: { x: 0, y: 0, width: 256, height: 256 } });
}
for (const [nom, r] of Object.entries(BANNIERES)) {
  await p.setViewportSize({ width: 3000, height: 1200 });
  await p.setContent(`<html><body style="margin:0;background:#000">${banniere(r)}</body></html>`);
  await p.screenshot({ path: path.join(racine, `notion/bannieres/${nom}.png`) });
}
await b.close();
// Les bannières passent en JPG 1500 × 600 (Pillow) : python3 -c "from PIL import Image…" — voir .claude/rules/notion.md.
console.log('ok');
