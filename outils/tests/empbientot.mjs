// L'Empire fermé (outils/empire/bientot.js et bientot.css ; demande de l'utilisateur, 31 octobre 2026 : « masque empire pour
// l'instant mais ne l'efface surtout pas ») : ce que voit la production. L'entrée du menu reste, avec la capsule grise
// « Bientôt » ; le menu, ⌘K, G puis E, la bascule Scalping · Swing et l'ancien thème mènent au même panneau « Bientôt
// disponible » (#emp-bientot) ; la page de l'Empire ne se dessine pas (#emp et #emp-host vides) ; le monde en 3D ne s'ouvre
// pas (m3Ouvrir, mdOuvrir) ; la palette et l'aide disent « Bientôt » ; la visite guidée aussi ; les deux boutons (Entrée au
// clavier ; un nouveau passage ne redessine rien et garde le focus) ; le lecteur d'écran (la carte nommée par son titre,
// l'intertitre et la liste de « Ce qui t'attend », les icônes muettes) ; rien ne déborde ni n'est coupé, rien de natif, aucun
// title, cibles de 40 px au doigt, aucune couleur de gain ou de perte, l'or sur l'action principale seule, aucun décor
// d'avant ; en clair (JD_CLAIR=1) chaque texte lisible ; puis l'interrupteur rallumé à chaud rend la vraie page, et éteint la
// referme.
//   node empbientot.mjs            (1440 × 900)
//   node empbientot.mjs 390 844    (téléphone ; aussi 360 740 ; JD_CLAIR=1 pour le mode clair)
// Les autres tests gardent l'Empire ouvert (base.mjs pose window.JD_EMPIRE=true) : celui-ci le ferme.
process.env.JD_EMPIRE='0';
import {ouvrir,empireGros,S} from './base.mjs';
import {AUDIT} from './clairaudit.mjs';
const W=+process.argv[2]||1440, H=+process.argv[3]||900, CLAIR=process.env.JD_CLAIR==='1';
const {p,errs,fin}=await ouvrir(8577+W%47,W,H,false);
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const shot=n=>p.screenshot({path:S+'shots/ebt_'+n+'_'+W+(CLAIR?'_clair':'')+'.png',fullPage:true});
const pause=ms=>p.waitForTimeout(ms);
const etat=()=>p.evaluate(()=>{const h=document.getElementById('emp-bientot');
  return {vue:currentView,actif:(document.querySelector('.view.active')||{}).id,ferme:document.documentElement.classList.contains('emp-ferme'),
    pan:!!(h&&h.querySelector('.ebt-carte'))&&getComputedStyle(h).display!=='none',emp:document.getElementById('emp').children.length,
    host:document.getElementById('emp-host').children.length,md:!!document.getElementById('md'),MD:typeof MD!=='undefined'&&!!MD,
    mapx:!!document.querySelector('.mapx-scene'),txt:h?h.innerText.replace(/\s+/g,' ').trim():''}});

await empireGros(p);
// 1. Le menu : l'entrée reste, avec sa capsule
await p.evaluate(()=>switchView('home'));await pause(500);
const M=await p.evaluate(()=>{const n=document.querySelector('.sidebar .nav-item[data-view="empire"]'),c=n&&n.querySelector('.ebt-nav'),s=c&&getComputedStyle(c);
  return {n:!!n,txt:c&&c.textContent,fond:s&&s.backgroundColor,coul:s&&s.color,h:c&&c.getBoundingClientRect().height,ferme:typeof empDispo==='function'&&!empDispo()}});
ok(M.n&&M.ferme&&M.txt==='Bientôt','le menu garde « Empire », avec la capsule « '+M.txt+' »');
ok(/rgba\(118, 118, 128/.test(M.fond||'')||/rgba\(0, 0, 0/.test(M.fond||''),'la capsule est grise ('+M.fond+', '+M.coul+')');
if(W<900){await p.evaluate(()=>toggleSidebar());await pause(600)}
await p.click('.sidebar .nav-item[data-view="empire"]');await pause(1200);
let e=await etat();
ok(e.vue==='empire'&&e.actif==='view-empire'&&e.ferme&&e.pan,'le menu ouvre la vue « empire » : le panneau « Bientôt disponible »');
ok(!e.emp&&!e.host&&!e.mapx,'la page de l’Empire ne se dessine pas (#emp '+e.emp+', #emp-host '+e.host+', carte '+e.mapx+')');
const T=await p.evaluate(()=>({h1:(document.querySelector('#emp-bientot h1')||{}).textContent,h2:(document.querySelector('#emp-bientot h2')||{}).textContent,
  badge:(document.querySelector('#emp-bientot .ebt-badge')||{}).textContent,crumb:(document.querySelector('.v2-crumb b')||{}).textContent,
  lab:(()=>{const s=document.querySelector('#emp-bientot .ebt-carte');const id=s&&s.getAttribute('aria-labelledby');return id&&document.getElementById(id)?document.getElementById(id).textContent:''})(),
  casse:document.getElementById('emp-bientot').getAttribute('data-casse')}));
ok(T.h1==='Empire'&&T.h2==='On bâtit ton Empire'&&T.badge==='Bientôt disponible','« '+T.h1+' », « '+T.h2+' », la pastille « '+T.badge+' »');
ok(T.lab===T.h2&&T.casse==='non'&&T.crumb==='Empire','la carte nommée par son titre (aria-labelledby), data-casse="non", le fil de la barre dit « '+T.crumb+' »');
// Le lecteur d'écran : « Ce qui t'attend » est un intertitre suivi d'une liste de trois éléments ; les icônes se taisent ;
// aucun texte coupé (les lignes passent à la ligne au téléphone).
const A11=await p.evaluate(()=>{const h=document.getElementById('emp-bientot'),l=h.querySelector('[role="list"]'),t=h.querySelector('.ebt-gr [role="heading"]');
  const coupe=[...h.querySelectorAll('.ap-li-t>b,.ap-li-t>em,button>span,h1,h2,p,.ebt-badge>span')].filter(x=>x.getClientRects().length&&x.scrollWidth>x.clientWidth+1).map(x=>x.textContent.slice(0,30));
  return {items:l?l.querySelectorAll(':scope>[role="listitem"]').length:0,titre:t?t.textContent+' · niveau '+t.getAttribute('aria-level'):'',
    muets:[...h.querySelectorAll('svg')].every(s=>s.closest('[aria-hidden="true"]')),coupe}});
ok(A11.items===3&&A11.titre==='Ce qui t’attend · niveau 2'&&A11.muets,'lecteur d’écran : l’intertitre « '+A11.titre+' », une liste de '+A11.items+' éléments, les icônes muettes');
ok(!A11.coupe.length,'aucun texte coupé'+(A11.coupe.length?' : '+A11.coupe.join(' | '):''));
// (la souris quitte le menu avant la capture : au survol, l'icône grossie se dessine de travers dans le Chromium sans écran
// des tests — avec ou sans la capsule, Empire ouvert comme fermé)
if(W>=900)await p.mouse.move(W-8,H-8);await pause(400);
await shot('panneau');
const T0=e.txt;
// 2. Les règles maison et le style d'Apple
const R=await p.evaluate(()=>{const h=document.getElementById('emp-bientot'),Wi=innerWidth,out=[],dec=[];
  const coul=t=>[...String(t||'').matchAll(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/g)].map(m=>({r:+m[1],g:+m[2],b:+m[3],a:m[4]==null?1:+m[4]}));
  const vif=c=>c.a>.05&&((c.g>150&&c.r<120&&c.b<140)||(c.r>200&&c.g<110&&c.b<110));
  h.querySelectorAll('*').forEach(x=>{const r=x.getBoundingClientRect(),s=getComputedStyle(x);if(!r.width||s.display==='none')return;
    if(!x.closest('svg')&&(r.right>Wi+1||r.left<-1))out.push(String(x.className.baseVal!=null?x.className.baseVal:x.className)||x.tagName);
    if(parseFloat(s.fontSize)>=52)dec.push('mot géant');if(/radial-gradient/.test(s.backgroundImage))dec.push('lueur');
    if(coul(s.color).some(vif)||coul(s.backgroundColor).some(vif)||coul(s.borderTopColor).some(c=>vif(c)&&parseFloat(s.borderTopWidth)>0))dec.push('vert ou rouge : '+(x.className||x.tagName))});
  const or=[...h.querySelectorAll('button')].filter(b=>/rgb\(241, 219, 148\)|rgb\(1[0-9]{2}, [0-9]{2,3}, [0-9]{1,2}\)/.test(getComputedStyle(b).color)&&b.classList.contains('ebt-b1')).length;
  return {title:h.querySelectorAll('[title]').length,natif:h.querySelectorAll('select,input,textarea').length,deborde:[...new Set(out)].slice(0,5),
    page:document.documentElement.scrollWidth>Wi+1,petits:[...h.querySelectorAll('button')].filter(b=>b.getBoundingClientRect().height<39.5).length,dec:[...new Set(dec)].slice(0,5),
    boutons:[...h.querySelectorAll('button')].map(b=>b.textContent.trim()),ombre:getComputedStyle(h.querySelector('.ebt-carte')).boxShadow}});
ok(!R.title&&!R.natif&&!natives,'aucune bulle title, aucun champ natif, aucune boîte du navigateur');
ok(!R.deborde.length&&!R.page,'rien ne déborde'+(R.deborde.length?' : '+R.deborde.join(', '):''));
ok(!R.petits,'les boutons font au moins 40 px de haut');
ok(!R.dec.length,'ni vert ni rouge, ni lueur, ni mot géant'+(R.dec.length?' : '+R.dec.join(' ; '):''));
ok(R.boutons.join(' | ')==='Revenir au tableau de bord | Voir mes statistiques','les deux actions : '+R.boutons.join(' | '));
if(CLAIR){const A=await p.evaluate(AUDIT);const t=A.texte.filter(x=>/ebt|emp-bientot|nav-item/.test(x)),s=A.sombre.filter(x=>/ebt|emp-bientot/.test(x));
  ok(!t.length&&!s.length,'en clair : chaque texte lisible, aucun bloc resté noir'+(t.length||s.length?' — '+t.concat(s).slice(0,4).join(' ; '):''));
  ok(R.ombre&&R.ombre!=='none','en clair : la carte a l’ombre douce des plaques ('+String(R.ombre).slice(0,40)+')')}
else ok(R.ombre==='none','en sombre : aucune ombre portée');
// 3. ⌘K : la ligne « Empire » dit « Bientôt disponible », Entrée mène au panneau
await p.evaluate(()=>switchView('home'));await pause(300);
await p.keyboard.press('Control+k');await p.waitForFunction(()=>document.activeElement&&document.activeElement.id==='jdk-q',null,{timeout:4000}).catch(()=>{});
await p.keyboard.type('empire');await pause(300);
const lg=await p.evaluate(()=>{const s=document.querySelector('#jdk-l .jdk-it.sel');return s?s.innerText.replace(/\s+/g,' ').trim():''});
await p.keyboard.press('Enter');await pause(600);e=await etat();
ok(/^Empire Bientôt disponible/.test(lg)&&e.vue==='empire'&&e.pan,'⌘K « '+lg+' » → le panneau');
// 4. L'aide (?) : la tuile « Empire » a sa capsule ; G puis E mène au panneau
await p.evaluate(()=>switchView('home'));await pause(300);
const aide=await p.evaluate(()=>{const t=document.querySelector('.v2-aide-t[data-k="e"]');return t?[...t.children].map(x=>x.textContent.trim()).filter(Boolean).join(' · '):''});
ok(aide==='Empire · Bientôt · E','l’aide des raccourcis : « '+aide+' »');
// (les raccourcis se taisent quand un champ a le focus : celui de la palette, refermée, le garde parfois)
if(W>=900){await p.evaluate(()=>{if(document.activeElement)document.activeElement.blur()});await p.keyboard.press('g');await p.keyboard.press('e');
  await p.waitForFunction(()=>currentView==='empire',null,{timeout:4000}).catch(()=>{});await pause(300);e=await etat();ok(e.vue==='empire'&&e.pan,'G puis E → le panneau')}
// 5. Le monde en 3D ne s'ouvre pas
await p.evaluate(()=>{switchView('home');m3Ouvrir()});await pause(600);e=await etat();
ok(!e.md&&!e.MD&&e.vue==='empire'&&e.pan,'m3Ouvrir() : pas de monde, le panneau');
await p.evaluate(()=>{switchView('home');mdOuvrir()});await pause(600);e=await etat();
ok(!e.md&&!e.MD&&e.vue==='empire'&&e.pan,'mdOuvrir() : pas de monde, le panneau');
// 6. La bascule Scalping · Swing garde le même panneau
await p.evaluate(()=>{jdModeChoisir('swing',{sans:1});switchView('home');switchView('empire')});await pause(700);e=await etat();
ok(e.pan&&e.txt===T0&&!e.emp,'en Swing : le même panneau, la page swing de l’Empire ne se dessine pas');
await p.evaluate(()=>jdModeChoisir('scalping',{sans:1}));await pause(400);
// 7. L'ancien thème : le même panneau, pas la carte d'autrefois
await p.evaluate(()=>{jdDesign(false);switchView('home');switchView('empire')});await pause(700);e=await etat();
const v1=await p.evaluate(()=>[getComputedStyle(document.querySelector('#view-empire .section-title')).display,getComputedStyle(document.querySelector('#view-empire .st-leg')).display]);
ok(e.pan&&!e.mapx&&!e.host&&v1.join()==='none,none','ancien thème : le panneau, ni la carte d’autrefois ni son titre');
// (au téléphone, les deux actions empilées y étaient écrasées à la hauteur de leur texte : 20 px)
const v1b=await p.evaluate(()=>{const Wi=innerWidth;return [...document.querySelectorAll('#emp-bientot button')].map(b=>{const r=b.getBoundingClientRect();
  return {h:Math.round(r.height),dans:r.left>=-1&&r.right<=Wi+1,plein:b.scrollWidth<=b.clientWidth+1}})});
ok(v1b.length===2&&v1b.every(x=>x.h>=40&&x.dans&&x.plein),'ancien thème : les deux actions font au moins 40 px, dans l’écran, leur libellé entier ('+v1b.map(x=>x.h+' px').join(', ')+')');
await shot('ancien');
await p.evaluate(()=>{jdDesign(true);switchView('home');switchView('empire')});await pause(600);
// 8. La visite guidée le dit
const tu=await p.evaluate(()=>{const s=tuEtapes().find(x=>x.id==='progression');return s?s.liste.find(x=>x[1]==='Empire'):null});
ok(tu&&tu[2]==='bientôt disponible','la visite guidée : « Empire — '+(tu&&tu[2])+' »');
// 9. Les deux boutons, au clavier puis au clic ; un nouveau passage (le menu recliqué, la bascule des modes, un changement de
// design) ne redessine pas le panneau pour rien : le focus reste sur son bouton
await p.evaluate(()=>{switchView('empire');document.querySelector('#emp-bientot .ebt-b2').focus()});await pause(200);
const garde=await p.evaluate(()=>{const b=document.activeElement;renderEmpire();switchView('empire');
  return b&&b.classList.contains('ebt-b2')&&document.activeElement===b&&b.isConnected});
ok(garde,'un nouveau passage garde le panneau tel quel : le focus reste sur « Voir mes statistiques »');
await p.evaluate(()=>{switchView('empire');document.querySelector('#emp-bientot .ebt-b1').focus()});await pause(200);
const f=await p.evaluate(()=>{const b=document.activeElement,s=getComputedStyle(b);return {b1:b.classList.contains('ebt-b1'),o:s.outlineStyle,w:parseFloat(s.outlineWidth)}});
await p.keyboard.press('Enter');await pause(600);e=await etat();
ok(f.b1&&f.o!=='none'&&f.w>=2&&e.vue==='home','« Revenir au tableau de bord » : l’anneau de focus, Entrée → '+e.vue);
await p.evaluate(()=>switchView('empire'));await pause(400);
await p.click('#emp-bientot .ebt-b2');await pause(700);e=await etat();
ok(e.vue==='stats','« Voir mes statistiques » → '+e.vue);
// 10. Un redimensionnement ne redessine pas l'Empire derrière
await p.evaluate(()=>switchView('empire'));await p.setViewportSize({width:Math.max(360,W-220),height:H});await pause(700);await p.setViewportSize({width:W,height:H});await pause(700);
e=await etat();ok(e.pan&&!e.emp,'un redimensionnement laisse le panneau');
// 11. L'interrupteur : rallumé, la vraie page revient ; éteint, le panneau
await p.evaluate(()=>{window.JD_EMPIRE=true;ebtMaj()});await pause(900);
const on=await p.evaluate(()=>({salle:!!document.querySelector('#view-empire.active #emp #emp-salle'),cap:!!document.querySelector('.nav-item[data-view="empire"] .ebt-nav'),
  pan:getComputedStyle(document.getElementById('emp-bientot')).display,aide:!!document.querySelector('.v2-aide-t[data-k="e"] .ebt-aide'),ferme:document.documentElement.classList.contains('emp-ferme')}));
ok(on.salle&&!on.cap&&on.pan==='none'&&!on.aide&&!on.ferme,'rallumé : la vraie page de l’Empire revient, la capsule s’en va');
await p.evaluate(()=>{window.JD_EMPIRE=false;ebtMaj()});await pause(600);e=await etat();
ok(e.pan&&!e.emp&&e.ferme,'éteint : le panneau revient, la page est vidée');
ok(!errs.length,'aucune erreur de page'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await fin();
