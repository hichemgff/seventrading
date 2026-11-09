/* ═══ Le haut de l'accueil en 3D (premier jet, 9 novembre 2026) ═══
   Le taureau de Minotor en or massif (le contour du logo, taureau-3d.json, extrudé et biseauté), au centre d'un anneau de bougies
   de marché qui tourne autour de lui ; la matière reflète une pièce éclairée (RoomEnvironment). Three.js r128, comme l'appli.
   Le taureau suit le pointeur et pivote au défilement ; les bougies montent à l'arrivée et respirent comme un marché ouvert.
   Rien ne bouge en mouvement réduit (une image fixe) ; sans WebGL, le logo à plat reste. */
import * as THREE from 'three';
import {RoomEnvironment} from 'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/jsm/environments/RoomEnvironment.js';

const BASE = document.documentElement.getAttribute('data-base') || '/';
const toile = document.querySelector('.h3d-toile');
const hero = toile && toile.closest('.hero-3d');
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;

async function demarre() {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({canvas: toile, antialias: true, alpha: true, powerPreference: 'high-performance'}); }
  catch (e) { return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.92;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);

  // La lumière : une clé chaude, un contre-jour froid, l'or qui remonte d'en bas
  scene.add(new THREE.AmbientLight(0xffffff, 0.15));
  const cle = new THREE.DirectionalLight(0xfff1d6, 2.2); cle.position.set(4, 6, 6); scene.add(cle);
  const contre = new THREE.DirectionalLight(0xbfd4ff, 1.6); contre.position.set(-5, 3, -6); scene.add(contre);
  const dessous = new THREE.PointLight(0xe9c75f, 1.4, 14); dessous.position.set(0, -3, 2); scene.add(dessous);

  // Le taureau : le contour du logo extrudé, biseauté, en or
  const formes = await (await fetch(BASE + 'taureau-3d.json')).json();
  const shapes = formes.map(f => {
    const s = new THREE.Shape(f.c.map(([x, y]) => new THREE.Vector2(x / 100, y / 100)));
    f.t.forEach(t => s.holes.push(new THREE.Path(t.map(([x, y]) => new THREE.Vector2(x / 100, y / 100)))));
    return s;
  });
  const geo = new THREE.ExtrudeGeometry(shapes, {depth: 0.34, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.045, bevelSegments: 5, curveSegments: 8});
  geo.center();
  const or = new THREE.MeshPhysicalMaterial({color: 0xc8921f, metalness: 1, roughness: 0.28, clearcoat: 0.25, clearcoatRoughness: 0.3, envMapIntensity: 1.05});
  const taureau = new THREE.Mesh(geo, or);
  taureau.scale.setScalar(0.78);
  const pivot = new THREE.Group(); pivot.add(taureau); scene.add(pivot);

  // L'anneau des bougies : une marche au hasard (graine fixe), refermée sur elle-même, autour du taureau
  const N = 72, R = 3.1, larg = 0.13;
  let graine = 7; const rnd = () => (graine = (graine * 16807) % 2147483647) / 2147483647;
  const prix = [100]; for (let i = 1; i < N; i++) prix.push(prix[i - 1] + (rnd() - 0.47) * 2.4);
  const derive = (prix[N - 1] - prix[0]) / N; for (let i = 0; i < N; i++) prix[i] -= derive * i;   // la boucle se referme
  const pmin = Math.min(...prix), pmax = Math.max(...prix), ech = 1.6 / (pmax - pmin);
  const vert = new THREE.MeshStandardMaterial({color: 0x30d158, roughness: 0.55, metalness: 0, emissive: 0x30d158, emissiveIntensity: 0.3, envMapIntensity: 0.2, toneMapped: false});
  const rouge = new THREE.MeshStandardMaterial({color: 0xff453a, roughness: 0.55, metalness: 0, emissive: 0xff453a, emissiveIntensity: 0.3, envMapIntensity: 0.2, toneMapped: false});
  const meche = new THREE.MeshStandardMaterial({color: 0x8e8e93, roughness: 0.6, metalness: 0.2});
  const anneau = new THREE.Group(); const bougies = [];
  const corpsGeo = new THREE.BoxGeometry(larg, 1, larg), mecheGeo = new THREE.BoxGeometry(0.018, 1, 0.018);
  for (let i = 0; i < N; i++) {
    const o = prix[(i - 1 + N) % N], c = prix[i], haut = Math.max(o, c) + rnd() * 0.9, bas = Math.min(o, c) - rnd() * 0.9;
    const g = new THREE.Group(), a = i / N * Math.PI * 2;
    g.position.set(Math.cos(a) * R, 0, Math.sin(a) * R); g.rotation.y = -a;
    const corps = new THREE.Mesh(corpsGeo, c >= o ? vert : rouge);
    const h = Math.max(0.03, Math.abs(c - o) * ech); corps.scale.y = h; corps.position.y = ((o + c) / 2 - pmin) * ech - 0.8;
    const m = new THREE.Mesh(mecheGeo, meche); m.scale.y = (haut - bas) * ech; m.position.y = ((haut + bas) / 2 - pmin) * ech - 0.8;
    g.add(m, corps); anneau.add(g); bougies.push({g, d: i * 0.012, ph: rnd() * 6.28});
  }
  anneau.rotation.x = 0.32; anneau.position.y = -0.35; scene.add(anneau);

  // La taille et le cadrage : le taureau à droite du texte sur un écran large, au-dessus au téléphone
  let large = true;
  function taille() {
    const w = toile.clientWidth, h = toile.clientHeight; renderer.setSize(w, h, false);
    camera.aspect = w / h; large = w > 900;
    camera.position.set(0, 0.9, large ? 13 : 18.5); camera.lookAt(0, 0, 0);
    camera.setViewOffset(w, h, large ? -w * 0.27 : 0, large ? 0 : h * 0.2, w, h);
    camera.updateProjectionMatrix();
  }
  taille(); addEventListener('resize', taille);

  // Le pointeur et le défilement
  let px = 0, py = 0, cx = 0, cy = 0, defil = 0;
  addEventListener('pointermove', e => { px = e.clientX / innerWidth - 0.5; py = e.clientY / innerHeight - 0.5; }, {passive: true});
  addEventListener('scroll', () => { const r = hero.getBoundingClientRect(); defil = Math.min(1, Math.max(0, -r.top / r.height)); }, {passive: true});

  let visible = true, t0 = performance.now();
  new IntersectionObserver(E => { visible = E[0].isIntersecting; if (visible) requestAnimationFrame(image); }).observe(hero);
  const lisse = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);

  function image(now) {
    const t = calme ? 4 : (now - t0) / 1000;
    cx += (px - cx) * 0.05; cy += (py - cy) * 0.05;
    // l'arrivée : le taureau se pose, les bougies montent une à une
    const arr = lisse(t / 1.6);
    pivot.scale.setScalar(0.82 + 0.18 * arr);
    pivot.position.y = Math.sin(t * 0.9) * 0.07;
    pivot.rotation.y = Math.sin(t * 0.35) * 0.32 + cx * 0.5 + defil * 1.6;
    pivot.rotation.x = cy * 0.25 + defil * 0.25;
    anneau.rotation.y = t * 0.07 + defil * 0.8;
    bougies.forEach(b => {
      const k = lisse((t - 0.4 - b.d) / 0.9);
      b.g.scale.y = 0.001 + k * (1 + Math.sin(t * 1.3 + b.ph) * 0.06);
    });
    renderer.render(scene, camera);
    if (!calme && visible) requestAnimationFrame(image);
  }
  requestAnimationFrame(image);
  hero.classList.add('h3d-pret');
}
if (toile && hero) demarre();
