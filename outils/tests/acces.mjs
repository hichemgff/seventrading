// L'écran d'accès et le préchargeur : animation, onglets, mot de passe, Google, Entrée.
//   node acces.mjs [largeur hauteur]
import {ouvrir,S} from './base.mjs';
const SP=S+'shots/';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900);
const {p,errs,fin}=await ouvrir(8406,W,H,false);
let nat=0;p.on('dialog',d=>{nat++;d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
// Le préchargeur « Verre liquide », rejoué : une lentille de verre glisse sur le nom, monte, le taureau y paraît.
await p.evaluate(()=>{const o=document.getElementById('boot-overlay');document.getElementById('login-overlay').style.display='none';o.classList.add('hidden');runBootSequence()});
const tRej=Date.now();
for(const t of [300,900,1500]){await p.waitForTimeout(t-(Date.now()-tRej));await p.screenshot({path:SP+'au-boot-'+t+'-'+W+'.png'})}
const pre=await p.evaluate(()=>{
  const o=document.getElementById('boot-overlay'),g=s=>o.querySelector(s),r=e=>e&&e.getBoundingClientRect();
  const an=document.getAnimations().filter(a=>a.effect&&a.effect.target&&o.contains(a.effect.target));
  // Rien d'autre que transform, opacity et filter ne bouge : le navigateur joue tout hors du fil principal.
  const props=new Set();an.forEach(a=>a.effect.getKeyframes().forEach(k=>Object.keys(k).forEach(x=>{if(!['offset','easing','composite','computedOffset'].includes(x))props.add(x)})));
  const L=r(g('.au-vl-lens')),M=r(g('.au-vl-sc>.au-vl-mot .au-vl-mq'));
  return {classe:o.className,etat:g('#au-etat').textContent,role:g('#au-etat').getAttribute('role'),sr:r(g('#au-etat')).width,
    props:[...props],n:an.length,toile:!!o.querySelector('canvas'),
    lentille:L&&{x:Math.round(L.left+L.width/2),y:Math.round(L.top+L.height/2),w:Math.round(L.width)},nom:M&&{x:Math.round(M.left+M.width/2),haut:Math.round(M.top)},
    logo:getComputedStyle(g('.au-vl-logo')).backgroundImage.slice(0,22),aria:g('.au-vl-mq').getAttribute('aria-label')}});
console.log('préchargeur :',JSON.stringify(pre));
ok(/\bactive\b/.test(pre.classe)&&!/hidden/.test(pre.classe),'le préchargeur est affiché');
ok(pre.etat==='Chargement de ton espace…'&&pre.role==='status'&&pre.sr<=1,'son état est dit au lecteur d’écran, sans s’afficher');
ok(pre.props.length&&pre.props.every(x=>['transform','opacity','filter'].includes(x)),'seuls transform, opacity et filter bougent ('+pre.props.join(', ')+')');
ok(!pre.toile,'plus de toile ni de braises');
ok(pre.lentille&&pre.nom&&Math.abs(pre.lentille.x-pre.nom.x)<=2&&pre.lentille.y<pre.nom.haut,'la lentille est posée au-dessus du nom, au milieu');
ok(/url\(/.test(pre.logo)&&pre.aria==='Minotor Trading','le taureau dans le verre, le nom lisible');
// La sortie : jamais avant 1,7 s d'intro ; l'écran d'accès arrive à cet instant ; tout est rangé moins d'une seconde après.
await p.evaluate(()=>{const o=document.getElementById('boot-overlay');o.classList.add('hidden');runBootSequence();
  window._tSort=0;window._tLogin=0;const t=performance.now();
  new MutationObserver(()=>{if(!window._tSort&&o.classList.contains('au-sort'))window._tSort=performance.now()-t}).observe(o,{attributes:true});
  bootTerminer(function(){window._tLogin=performance.now()-t;document.getElementById('login-overlay').style.display='flex'})});
await p.waitForFunction(()=>window._tSort>0,null,{timeout:5000});
await p.waitForTimeout(1100);
const s1=await p.evaluate(()=>({sort:window._tSort,login:window._tLogin,classe:document.getElementById('boot-overlay').className,arr:document.body.classList.contains('au-arrivee'),etat:document.getElementById('au-etat').textContent}));
console.log('sortie :',JSON.stringify(s1));
ok(s1.sort>=1690&&s1.sort<2300,'la sortie attend la fin de l’intro (1,7 s)');
ok(s1.login>=1690&&Math.abs(s1.login-s1.sort)<80,'l’écran d’accès arrive avec la sortie');
ok(/hidden/.test(s1.classe)&&!/\bactive\b/.test(s1.classe)&&!/au-sort/.test(s1.classe)&&!s1.arr&&s1.etat==='Bienvenue','tout est rangé après la sortie');
// Une fin demandée pendant la sortie (ou après) appelle tout de suite ce qu'on lui passe.
const tard=await p.evaluate(()=>{let vu=0;bootTerminer(()=>{vu=1});return vu});
ok(tard===1,'une fin tardive n’est pas perdue');
// Mouvement réduit : la lentille posée, un fondu, et la sortie dès que le site est prêt.
await p.emulateMedia({reducedMotion:'reduce'});
await p.evaluate(()=>{document.getElementById('login-overlay').style.display='none';const o=document.getElementById('boot-overlay');o.classList.add('hidden');runBootSequence()});
await p.waitForTimeout(80);
const cal=await p.evaluate(()=>{const o=document.getElementById('boot-overlay');return document.getAnimations().filter(a=>a.effect&&a.effect.target&&o.contains(a.effect.target)).map(a=>a.animationName)});
const tc=Date.now();await p.evaluate(()=>bootTerminer());
await p.waitForFunction(()=>document.getElementById('boot-overlay').classList.contains('hidden'),null,{timeout:4000});
const dc=Date.now()-tc;
ok(cal.every(x=>x==='auFondu')&&dc<900,'mouvement réduit : seulement un fondu, sortie en '+dc+' ms');
await p.emulateMedia({reducedMotion:'no-preference'});
await p.evaluate(()=>{document.getElementById('login-overlay').style.display='flex'});
await p.waitForTimeout(2200);
await p.screenshot({path:SP+'au-login-'+W+'.png'});
// Inscription, mot de passe, erreur
await p.click('#tab-signup');await p.waitForTimeout(700);
await p.fill('#signup-email','test@exemple.com');await p.type('#signup-password','Abcdef12!');await p.fill('#signup-password2','x');
await p.click('#auth-form-signup .au-oeil');
await p.click('#auth-form-signup .au-go');await p.waitForTimeout(600);
console.log('force:',await p.evaluate(()=>document.getElementById('au-force').dataset.n),'erreur:',await p.evaluate(()=>document.getElementById('signup-error').textContent),'type mdp:',await p.evaluate(()=>document.getElementById('signup-password').type));
await p.screenshot({path:SP+'au-signup-'+W+'.png'});
// Google sans Firebase (mock) → message
await p.evaluate(()=>{window.fbFns=Object.assign({},window.fbFns||{},{GoogleAuthProvider:function(){this.setCustomParameters=()=>{}},signInWithPopup:async()=>{const e=new Error('x');e.code='auth/operation-not-allowed';throw e}})});
await p.click('#auth-form-signup .au-google');await p.waitForTimeout(400);
console.log('google:',await p.evaluate(()=>document.getElementById('signup-error').textContent));
// Connexion : champs vides + Entrée
await p.click('#tab-login');await p.waitForTimeout(500);
await p.focus('#login-email');await p.keyboard.press('Enter');await p.waitForTimeout(300);
console.log('vide:',await p.evaluate(()=>document.getElementById('login-error').textContent));
console.log('natives:',nat,'erreurs:',errs.length?errs.slice(0,3):'aucune');
await fin();
