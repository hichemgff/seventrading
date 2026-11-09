/* ═══ La révélation (9 novembre 2026) : un MacBook et un iPhone en 3D, Minotor à l'écran ═══
   Demande : « un mélange : vrais appareils en 3D à la Apple, motion design de l'interface… varié, logique et beau ». Le MacBook est
   modélisé (aluminium Space Black, clavier, pavé tactile, charnière, encoche, le taureau Minotor sur le capot), fermé au départ ; au
   défilement il s'ouvre, son écran s'allume sur le tableau de bord de Minotor, la caméra vient se placer face à lui, puis un iPhone
   se pose devant avec Mes comptes. Three.js r128 (comme l'appli). Le défilement est lissé image par image (pas de saccade). Sans
   WebGL ou en mouvement réduit : une image fixe de l'appli. Aucun logo d'Apple : le capot porte le taureau Minotor. */
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/jsm/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/jsm/environments/RoomEnvironment.js';

const BASE = document.documentElement.getAttribute('data-base') || '/';
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sec = document.querySelector('[data-revelation]');
const toile = sec && sec.querySelector('.rv-toile');
const borne = x => x < 0 ? 0 : x > 1 ? 1 : x;
const lisse = x => { x = borne(x); return x * x * (3 - 2 * x) };
const entre = (p, a, b) => lisse((p - a) / (b - a));
const mix = (a, b, k) => a + (b - a) * k;

function texture(url) {
  return new Promise(ok => new THREE.TextureLoader().load(url, t => { t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; ok(t) }, undefined, () => ok(null)));
}
// Une toile dessinée : le clavier (touches sombres sur le plateau), un masque à coins ronds pour l'écran de l'iPhone
function toileClavier() {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 760; const g = c.getContext('2d');
  g.fillStyle = '#121214'; g.fillRect(0, 0, c.width, c.height);
  const rangees = [[14, 1], [14, 1], [14, 1], [13, 1], [12, 1], [10, .7]], pas = c.width / 14.6, h = 108;
  rangees.forEach(([n], r) => {
    const y = 18 + r * (h + 14), haut = r === 0 ? h * .55 : h; let x = 20;
    for (let i = 0; i < n; i++) {
      let w = pas - 14; if (r === 5 && i === 4) w = pas * 4.6; if (r === 3 && (i === 0 || i === n - 1)) w = pas * 1.3; if (r === 4 && (i === 0 || i === n - 1)) w = pas * 1.6;
      g.fillStyle = '#050506'; g.beginPath(); g.roundRect ? g.roundRect(x, y, w, haut, 14) : g.rect(x, y, w, haut); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.05)'; g.lineWidth = 2; g.stroke(); x += w + 14;
    }
  });
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t;
}
function toileMasque(w, h, r) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.beginPath(); g.roundRect ? g.roundRect(0, 0, w, h, r) : g.rect(0, 0, w, h); g.fill();
  return new THREE.CanvasTexture(c);
}

async function demarre() {
  let rendu;
  try { rendu = new THREE.WebGLRenderer({canvas: toile, antialias: true, alpha: false, powerPreference: 'high-performance'}) } catch (e) { return }
  rendu.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  rendu.outputEncoding = THREE.sRGBEncoding; rendu.toneMapping = THREE.ACESFilmicToneMapping; rendu.toneMappingExposure = .82;
  rendu.setClearColor(0x000000, 1);
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(rendu); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
  const cam = new THREE.PerspectiveCamera(30, 1, .1, 100);
  scene.add(new THREE.AmbientLight(0xffffff, .2));
  const cle = new THREE.DirectionalLight(0xffffff, 1.4); cle.position.set(3, 6, 5); scene.add(cle);
  const contre = new THREE.DirectionalLight(0xdfe6ff, 1.1); contre.position.set(-4, 3, -5); scene.add(contre);

  const [tEcran, tTel, tTaureau] = await Promise.all([texture(BASE + 'img/accueil.webp'), texture(BASE + 'img/tel-comptes.webp'), texture(BASE + 'taureau.webp')]);

  // ── Le MacBook (en décimètres : 3,13 × 2,21) ──
  const alu = new THREE.MeshPhysicalMaterial({color: 0x2e2f33, metalness: .9, roughness: .32, clearcoat: .25, envMapIntensity: .5});
  const noir = new THREE.MeshPhysicalMaterial({color: 0x050506, metalness: .2, roughness: .25, clearcoat: .6});
  const mac = new THREE.Group(); scene.add(mac);
  const base = new THREE.Mesh(new RoundedBoxGeometry(3.13, .09, 2.21, 5, .045), alu); base.position.y = .045; mac.add(base);
  const clavier = new THREE.Mesh(new THREE.PlaneGeometry(2.66, .99), new THREE.MeshStandardMaterial({map: toileClavier(), roughness: .9, metalness: 0, envMapIntensity: .15}));
  clavier.rotation.x = -Math.PI / 2; clavier.position.set(0, .0905, -.42); mac.add(clavier);
  const pave = new THREE.Mesh(new RoundedBoxGeometry(1.3, .004, .82, 3, .002), new THREE.MeshPhysicalMaterial({color: 0x2f3034, metalness: .6, roughness: .22, clearcoat: .8}));
  pave.position.set(0, .0905, .58); mac.add(pave);
  const charniere = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 2.5, 24), alu); charniere.rotation.z = Math.PI / 2; charniere.position.set(0, .08, -1.08); mac.add(charniere);
  // le capot : un pivot sur la charnière ; à 0 il est droit (l'écran vers nous), à π/2 il est refermé sur le clavier
  const pivot = new THREE.Group(); pivot.position.set(0, .1, -1.1); mac.add(pivot);
  const capot = new THREE.Mesh(new RoundedBoxGeometry(3.13, 2.15, .05, 5, .022), alu); capot.position.set(0, 1.075, -.025); pivot.add(capot);
  const vitre = new THREE.Mesh(new THREE.PlaneGeometry(3.05, 2.07), noir); vitre.position.set(0, 1.075, .002); pivot.add(vitre);
  const ecranMat = new THREE.MeshBasicMaterial({map: tEcran, color: 0x000000, toneMapped: false});
  const ecran = new THREE.Mesh(new THREE.PlaneGeometry(2.93, 1.83), ecranMat); ecran.position.set(0, 1.12, .004); pivot.add(ecran);
  const encoche = new THREE.Mesh(new RoundedBoxGeometry(.34, .075, .004, 3, .015), noir); encoche.position.set(0, 2.035, .006); pivot.add(encoche);
  if (tTaureau) { // le taureau Minotor sur le capot, en or
    const logo = new THREE.Mesh(new THREE.PlaneGeometry(.52, .52), new THREE.MeshStandardMaterial({map: tTaureau, transparent: true, metalness: .9, roughness: .3, color: 0xffffff}));
    logo.position.set(0, 1.075, -.0515); logo.rotation.y = Math.PI; pivot.add(logo);
  }
  // une ombre douce au sol
  const om = document.createElement('canvas'); om.width = om.height = 256; const og = om.getContext('2d');
  const gr = og.createRadialGradient(128, 128, 10, 128, 128, 128); gr.addColorStop(0, 'rgba(0,0,0,.85)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); og.fillStyle = gr; og.fillRect(0, 0, 256, 256);
  const ombre = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 3.2), new THREE.MeshBasicMaterial({map: new THREE.CanvasTexture(om), transparent: true, depthWrite: false}));
  ombre.rotation.x = -Math.PI / 2; ombre.position.y = -.002; mac.add(ombre);

  // ── L'iPhone (en décimètres : 0,72 × 1,49) ──
  const tel = new THREE.Group(); scene.add(tel);
  const titane = new THREE.MeshPhysicalMaterial({color: 0x2e2f33, metalness: .9, roughness: .28, clearcoat: .35, envMapIntensity: .55});
  tel.scale.setScalar(1.3);
  const corps = new THREE.Mesh(new RoundedBoxGeometry(.72, 1.49, .083, 8, .1), titane); tel.add(corps);
  const face = new THREE.Mesh(new RoundedBoxGeometry(.70, 1.47, .004, 8, .09), noir); face.position.z = .041; tel.add(face);
  if (tTel) { // l'écran : la capture de Mes comptes au téléphone, cadrée en largeur, coins ronds
    const asp = tTel.image.width / tTel.image.height, l = .665, h = 1.435; tTel.repeat.set(1, (l / h) / asp); tTel.offset.set(0, 1 - (l / h) / asp);
    const em = new THREE.MeshBasicMaterial({map: tTel, alphaMap: toileMasque(256, 552, 34), transparent: true, toneMapped: false, color: 0x000000});
    const ecT = new THREE.Mesh(new THREE.PlaneGeometry(l, h), em); ecT.position.z = .0435; tel.add(ecT); tel.userData.ecran = em;
  }
  const ile = new THREE.Mesh(new RoundedBoxGeometry(.17, .045, .002, 3, .02), new THREE.MeshBasicMaterial({color: 0x000000})); ile.position.set(0, .66, .0445); tel.add(ile);

  // ── La taille, le défilement lissé ──
  let large = true, recul = 1;
  function taille() {
    const w = toile.clientWidth, h = toile.clientHeight; rendu.setSize(w, h, false); cam.aspect = w / h; large = w > 900; recul = Math.max(1, 1.5 / cam.aspect); cam.updateProjectionMatrix(); derniere = -1;
  }
  addEventListener('resize', taille);
  const textes = [...sec.querySelectorAll('[data-de]')];
  let cible = 0, cour = calme ? 1 : 0, vu = true, derniere = -1;
  taille();
  function lit() { const r = sec.getBoundingClientRect(); cible = borne(-r.top / Math.max(1, r.height - innerHeight)) }
  addEventListener('scroll', lit, {passive: true}); lit();
  new IntersectionObserver(L => { vu = L[0].isIntersecting; if (vu) requestAnimationFrame(image) }).observe(sec);

  const v = new THREE.Vector3(), regard = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3();
  function pose(p) {
    // 1. fermé, vu d'en haut, de trois quarts, sous le titre ; le capot s'ouvre (0,12 → 0,44) et l'écran s'allume avec lui
    const o = entre(p, .12, .44);
    pivot.rotation.x = mix(Math.PI / 2 - .003, -.22, o);
    ecranMat.color.setScalar(entre(p, .26, .46));
    // 2. la caméra descend se mettre face à l'écran (0 → 0,45) ; au large, le MacBook glisse à droite pour laisser le texte (0,4 → 0,56)
    //    puis l'ensemble revient au centre, un peu plus loin, sous l'appel à l'action (0,84 → 1)
    const c1 = entre(p, 0, .45), d = large ? entre(p, .4, .56) * (1 - entre(p, .82, 1)) : 0, fin = entre(p, .82, 1);
    A.set(mix(2.4, 0, c1), mix(5.4, 1.55, c1), mix(4.2, 6.3, c1));
    B.set(0, mix(1.1, .95, c1), 0);
    A.z += d * 1.3 + fin * (large ? 1.9 : .5); A.y += fin * .6; B.y += fin * (large ? 1 : .75);
    A.sub(B).multiplyScalar(recul).add(B); cam.position.copy(A); cam.lookAt(B);
    mac.rotation.y = mix(-.6, 0, c1) + d * -.14;
    mac.position.x = d * 1.2;
    // 3. l'iPhone se pose devant, à droite du MacBook (0,62 → 0,84)
    const t = entre(p, .56, .78);
    const tx = mac.position.x + (large ? .78 : .62);
    tel.position.set(mix(tx + 3, tx, t), mix(1.6, .95, t), mix(.4, 1.4, t));
    tel.rotation.set(mix(.5, -.05, t), mix(-1.5, -.3, t), mix(-.4, 0, t));
    if (tel.userData.ecran) tel.userData.ecran.color.setScalar(entre(p, .6, .78));
    tel.visible = t > 0.001;
    // les textes au-dessus de la toile
    textes.forEach(el => { const de = +el.dataset.de, a = +el.dataset.a, k = Math.min(entre(p, de, de + .06), 1 - entre(p, a - .06, a));
      el.style.opacity = k; el.style.transform = (el.classList.contains('rv-t2') && large ? 'translateY(-50%) ' : '') + 'translateY(' + ((1 - k) * 24) + 'px)'; el.style.pointerEvents = k > .5 ? 'auto' : 'none' });
  }
  function image() {
    if (!vu) return;
    cour += (cible - cour) * (calme ? 1 : .085); if (Math.abs(cible - cour) < .0004) cour = cible;
    if (cour !== derniere) { pose(cour); rendu.render(scene, cam); derniere = cour }
    requestAnimationFrame(image);
  }
  pose(cour); rendu.render(scene, cam); sec.classList.add('rv-pret'); requestAnimationFrame(image);
}
if (sec && toile) demarre();
