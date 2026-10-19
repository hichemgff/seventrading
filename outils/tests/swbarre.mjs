// La barre du haut en mode Swing (outils/swing/sw-barre.js, 18 octobre 2026) : la bande défilante (tes positions ouvertes
// après le net réel — le sens, le latent sur le cours, le R, « sans stop » —, les comptes du swing seulement ; en Scalping,
// celle d'avant), le latent qui suit les cours à sa place, un clic qui mène à la position dans le cockpit ; les alertes de
// tes positions à l'heure simulée qui avance (annonce forte demain, puis lundi ; à plat un quart d'heure avant le flat, d'un
// compte puis de plusieurs ; la fermeture du week-end ; une position sans stop), chacune une seule fois, en bulle et dans la
// cloche, « Demain, jour d'annonces » pas redit, le clic qui mène à la position, rien en Scalping, rien quand elles sont
// coupées, aucune bulle pendant la feuille d'une position ; Mon profil → Préférences ; rien de natif, aucun title, rien qui
// déborde.
//   node swbarre.mjs [1440 900]      (et 390 844)
import {ouvrir,S} from './base.mjs';
import {SW_HEURE,REL,swRoutes,SW_DONNEES} from './swdemo.mjs';
import {SW_PLUS} from './swdemo2.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<600;
const {p,errs,fin}=await ouvrir(8644,W,H,false);
const natives=[];p.on('dialog',d=>{natives.push(d.message());d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const shot=async n=>p.screenshot({path:S+'shots/swn_'+n+'_'+W+'.png'});
const pause=async(ms=260)=>{await p.waitForTimeout(ms)};
// L'heure de Paris → un instant (octobre 2026 : Paris = UTC+2 jusqu'au 25, New York = UTC−4).
const paris=(j,h,m,s)=>new Date(Date.UTC(2026,9,j,h-2,m||0,s||0));
const heure=async t=>{await p.clock.setFixedTime(t);await pause(60)};
await p.clock.setFixedTime(new Date(SW_HEURE));
await swRoutes(p);
await p.evaluate(SW_DONNEES);await p.evaluate(SW_PLUS);
// Un membre connecté (la cloche ne parle qu'à lui) et un Firestore simulé, comme barre.mjs.
await p.evaluate(()=>{
  const db={};window.__db=db;const cle=a=>a.filter(x=>typeof x==='string').join('/');
  db['public/moi']={pseudo:'ThomasNQ',suivis:[]};
  window.fbDb={};
  window.fbFns=Object.assign({},window.fbFns||{},{collection:(_,...a)=>({path:cle(a)}),doc:(_,...a)=>({path:cle(a)}),
    query:(c)=>({path:c.path}),orderBy:()=>0,limit:()=>0,where:()=>0,
    async getDocs(q){const pre=q.path+'/',l=[];Object.keys(db).forEach(k=>{if(k.startsWith(pre)&&!k.slice(pre.length).includes('/'))l.push([k.slice(pre.length),db[k]])});
      return {forEach:f=>l.forEach(([id,v])=>f({id,data:()=>JSON.parse(JSON.stringify(v))}))}},
    async getDoc(d){const v=db[d.path];return {exists:()=>!!v,data:()=>v}},async setDoc(d,v){db[d.path]=JSON.parse(JSON.stringify(v))}});
  currentUser={uid:'moi',email:'thomas@exemple.fr'};
});
// L'horloge est fixe mais les minuteries tournent : celle de la cloche (toutes les 30 s, et quand l'agenda arrive) ne passe
// ici que quand le test l'appelle, sinon elle pourrait poser une alerte entre deux pas de l'horloge.
await p.evaluate(()=>{const o=window.notifAnnonces;window.notifAnnonces=function(){if(!window.__veille)return;return o.apply(this,arguments)}});
const L=()=>p.evaluate(()=>(getUserData().notifs&&getUserData().notifs.liste||[]).map(x=>({id:x.id,t:x.t})));
const sw=async()=>p.evaluate(()=>(getUserData().notifs.liste||[]).filter(x=>/^sw-/.test(x.t)).map(x=>{const C=ntfContenu(x);return {id:x.id,t:x.t,titre:C.t,txt:C.b.replace(/<[^>]+>/g,''),html:C.b,a:C.a}}));
// Chaque bulle : son titre, son texte, l'icône de l'app ; son texte tient dans ses quatre lignes (la bulle ne coupe rien).
const coupees=[];
const bulles=async()=>{const B=await p.evaluate(()=>[...document.querySelectorAll('#ntf-banc .ntf-bul:not(.sort)')].map(e=>{const x=e.querySelector('.ntf-txt');
  const t=e.querySelector('.ntf-l1 b');
  return {t:t.textContent,x:x.textContent,icone:!!e.querySelector('.ntf-ic .ntf-app'),coupe:x.scrollHeight>x.clientHeight+2,tc:t.scrollWidth>t.clientWidth+1}}));
  B.forEach(b=>{if(b.coupe)coupees.push(b.t);if(b.tc)coupees.push('titre « '+b.t+' »')});return B};
const veille=async()=>{await p.evaluate(()=>{window.__veille=1;try{notifAnnonces()}finally{window.__veille=0}});await pause(350)};
const rangerBulles=()=>p.evaluate(()=>document.querySelectorAll('#ntf-banc .ntf-bul').forEach(e=>e.remove()));
const titres=()=>p.evaluate(()=>document.querySelectorAll('.v2-tick [title],#ntf-banc [title],#hud-notif-pop [title],#pf-swn [title]').length);
// La carte visée : son filet vu (il dure 2,4 s), puis la carte à l'écran (le défilement doux fini).
const vise=async id=>{
  const vu=await p.waitForFunction(id=>{const e=document.getElementById(id);return !!(e&&e.classList.contains('swn-vise'))},id,{timeout:6000}).then(()=>true).catch(()=>false);
  await p.waitForFunction(id=>{const e=document.getElementById(id);if(!e)return false;const t=e.getBoundingClientRect().top;return t>40&&t<innerHeight-60},id,{timeout:5000}).catch(()=>{});
  return vu;
};
const deborde=()=>p.evaluate(()=>Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)-innerWidth);

// ═══ 1. La bande défilante ═══
await p.evaluate(()=>{switchView('home')});await pause(900);
// (la bande a ses comptes, et deux images plus tard, rien ne bouge plus)
await p.waitForFunction(()=>document.querySelectorAll('.v2-tick-r .v2-tk[data-k]').length>0,null,{timeout:15000}).catch(()=>{});
await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));await pause(300);
const tkSc=await p.evaluate(()=>{
  const r=document.querySelector('.v2-tick-r'),A=getUserData().accounts;
  const ks=[...r.querySelectorAll('.v2-tk[data-k]')].map(e=>e.dataset.k).filter((k,i,a)=>a.indexOf(k)===i).sort();
  return {html:r.innerHTML,ks,attendu:Object.keys(A).filter(k=>A[k].state==='active').sort(),pos:r.querySelectorAll('.swn-tk').length,croc:jdTickSwing([],getUserData())}});
ok(tkSc.pos===0&&tkSc.croc===null,'en Scalping, le crochet de la bande ne rend rien : pas une position dans le ruban');
ok(JSON.stringify(tkSc.ks)===JSON.stringify(tkSc.attendu),'en Scalping, la bande d’avant : tous les comptes actifs ('+tkSc.ks.join(', ')+')');
await p.evaluate(()=>jdModeChoisir('swing',{sans:1}));await pause(600);
// (la bande a ses positions et leurs cours)
await p.waitForFunction(()=>{const L=[...document.querySelectorAll('.v2-tick .swn-tk .swn-lat')];return L.length>=4&&L.every(e=>e.textContent!=='—')},null,{timeout:15000}).catch(()=>{});
// Le latent et le R recalculés ici, à partir des cotes du relevé et des positions de Thomas.
const C=REL.cotes.cotes, NV=REL.sparknvda.series.NVDA;
const POS=[{id:'p1',nom:'MNQ',sens:1,pv:2,qty:1,n:2,e:29520,s0:29050,px:C.NQ.p},{id:'p2',nom:'MES',sens:-1,pv:5,qty:2,n:1,e:7795,s0:7880,px:C.ES.p},
  {id:'p3',nom:'MGC',sens:1,pv:10,qty:2,n:1,e:4120,s0:4050,px:C.GC.p},{id:'p4',nom:'NVDA',sens:1,pv:1,qty:50,n:1,e:205,s0:196,px:NV.p}];
const usd=v=>{const a=Math.abs(v),c=a<1000&&Math.round(a*100)%100!==0;return (v<0?'−':v>0?'+':'')+'$'+a.toLocaleString('en-US',{minimumFractionDigits:c?2:0,maximumFractionDigits:c?2:0})};
const rr=v=>(v>0?'+':v<0?'−':'')+Math.abs(v).toFixed(1).replace('.',',')+' R';
POS.forEach(x=>{x.lat=Math.round((x.px-x.e)*x.sens*x.pv*x.qty*x.n*100)/100;x.R=(x.px-x.e)*x.sens/Math.abs(x.e-x.s0)});
const tk=await p.evaluate(()=>{
  const r=document.querySelector('.v2-tick-r'),d=getUserData(),A=d.accounts;
  const cotes=[...r.children].slice(0,12).map(e=>({cl:e.className,swp:e.dataset.swp||'',k:e.dataset.k||'',vue:e.dataset.vue||'',
    s:(e.querySelector('.swn-tk-s')||{}).textContent||'',nom:(e.querySelector('b')||{}).textContent||'',lat:(e.querySelector('.swn-lat')||{}).textContent||'',
    latCl:(e.querySelector('.swn-lat')||{}).className||'',r:(e.querySelector('.swn-r')||{}).textContent||'',lab:e.getAttribute('aria-label')||'',
    sCol:e.querySelector('.swn-tk-s')?getComputedStyle(e.querySelector('.swn-tk-s')).color:''}));
  const ks=[...r.querySelectorAll('.v2-tk[data-k]')].map(e=>e.dataset.k).filter((k,i,a)=>a.indexOf(k)===i).sort();
  return {cotes,ks,swing:Object.keys(A).filter(k=>A[k].state==='active'&&jdCompteDuMode(k,'swing')).sort(),
    lat:[...r.querySelectorAll('.swn-tk[data-swp="p1"] .swn-lat')].map(e=>getComputedStyle(e).color),vert:getComputedStyle(r.querySelector('.swn-tk[data-swp="p2"] .swn-lat')).color}});
ok(tk.cotes[0].vue==='compta-global'&&/Net réel/.test(tk.cotes[0].nom),'en Swing, « Net réel » ouvre toujours la bande');
ok(tk.cotes.slice(1,5).map(c=>c.swp).join()==='p1,p2,p3,p4','puis tes positions ouvertes, dans l’ordre du carnet ('+tk.cotes.slice(1,5).map(c=>c.swp).join(', ')+')');
POS.forEach((x,i)=>{const c=tk.cotes[1+i];
  ok(c.nom===x.nom&&c.s===(x.sens>0?'▲':'▼')&&c.lat===usd(x.lat)&&c.r===rr(x.R)&&c.latCl.includes(x.lat>0?'up':'down'),
    'la cote de '+x.nom+' : '+c.s+' '+c.nom+' '+c.lat+' '+c.r+' (attendu '+(x.sens>0?'▲':'▼')+' '+usd(x.lat)+' '+rr(x.R)+')')});
ok(tk.cotes[1].lab.startsWith('Long MNQ : latent '+usd(POS[0].lat))&&tk.cotes[2].lab.startsWith('Short MES'),'chaque cote se dit à un lecteur d’écran (« '+tk.cotes[1].lab+' »)');
ok(tk.lat.every(c=>c==='rgb(255, 69, 58)')&&tk.vert==='rgb(48, 209, 88)','le latent en rouge plein pour une perte, en vert plein pour un gain');
ok(!/rgb\((48, 209, 88|255, 69, 58)\)/.test(tk.cotes[1].sCol),'le sens en gris : ni un gain ni une perte ('+tk.cotes[1].sCol+')');
ok(JSON.stringify(tk.ks)===JSON.stringify(tk.swing)&&!tk.ks.includes('LUC-1-C')&&!tk.ks.includes('MFF-1-F'),'puis les comptes du swing seulement : '+tk.ks.join(', ')+' (le Lucid et le MFF, de scalping, n’y sont pas)');
await p.evaluate(()=>{const r=document.querySelector('.v2-tick-r');r.style.animationPlayState='paused'});
await p.screenshot({path:S+'shots/swn_bande_'+W+'.png',clip:{x:0,y:0,width:W,height:130}});
await p.evaluate(()=>{document.querySelector('.v2-tick-r').style.animationPlayState=''});
// Les cours bougent : le latent change à sa place (la cote n'est pas redessinée, le défilement ne repart pas).
const cours=await p.evaluate(async()=>{
  const el=document.querySelector('.v2-tick .swn-tk[data-swp="p1"]'),av=el.querySelector('.swn-lat').textContent;
  const c=swD('cotes');c.NQ=Object.assign({},c.NQ,{p:29700});swArrive('cotes');
  for(let i=0;i<120&&el.querySelector('.swn-lat').textContent===av;i++)await new Promise(r=>setTimeout(r,50));
  const ap=el.querySelector('.swn-lat').textContent,cl=el.querySelector('.swn-lat').className;
  const r=el.querySelector('.swn-r').textContent;
  c.NQ=Object.assign({},c.NQ,{p:29391.25});swArrive('cotes');for(let i=0;i<120&&el.querySelector('.swn-lat').textContent!==av;i++)await new Promise(r=>setTimeout(r,50));
  return {av,ap,cl,r,meme:el.isConnected,retour:el.querySelector('.swn-lat').textContent}});
ok(cours.meme&&cours.ap===usd((29700-29520)*2*2)&&/up/.test(cours.cl)&&cours.r===rr(180/470)&&cours.retour===cours.av,
  'les cours arrivent : le latent change à sa place, sans redessiner la bande ('+cours.av+' → '+cours.ap+' '+cours.r+' → '+cours.retour+')');
// Une position clôturée sort de la bande ; rouverte, elle revient.
const clos=await p.evaluate(async()=>{
  const n=()=>[...document.querySelectorAll('.v2-tick .swn-tk[data-swp="p4"]')].length,att=async f=>{for(let i=0;i<60&&!f();i++)await new Promise(r=>setTimeout(r,50))};
  swEcrire(function(S){S.positions.find(x=>x.id==='p4').ferme={prix:214,date:'2026-10-16',heure:'15:10',motif:'main'}});swMaj(['pos']);
  await att(()=>n()===0);const sans=n();
  swPosRouvrir('p4');await att(()=>n()>0);
  return {sans,avec:n(),ordre:[...document.querySelector('.v2-tick-r').children].slice(1,5).map(e=>e.dataset.swp).join()}});
ok(clos.sans===0&&clos.avec>0&&clos.ordre==='p1,p2,p3,p4','une position clôturée sort de la bande ; rouverte, elle y revient ('+clos.ordre+')');
// Un clic sur une position : le cockpit, sa carte qui s'allume.
await p.evaluate(()=>{switchView('dashboard');openPhase('challenge')});await pause(900);
await p.hover('.v2-tick-f');await pause(250);
const bx=await p.evaluate(()=>{const L=[...document.querySelectorAll('.v2-tick .swn-tk[data-swp="p2"]')].map(e=>e.getBoundingClientRect()).filter(r=>r.left>4&&r.right<innerWidth-4);return L[0]?{x:L[0].left+L[0].width/2,y:L[0].top+L[0].height/2}:null});
if(bx)await p.mouse.click(bx.x,bx.y);else await p.evaluate(()=>document.querySelector('.v2-tick .swn-tk[data-swp="p2"]').click());
const vu1=await vise('sw-p-p2');
const va=await p.evaluate(()=>{const e=document.getElementById('sw-p-p2'),r=e&&e.getBoundingClientRect();return {vue:currentView,carte:!!e,haut:r?Math.round(r.top):null,
  outline:e?getComputedStyle(e).outlineStyle:''}});
ok(va.vue==='home'&&va.carte&&vu1&&va.haut>40&&va.haut<H-60,'un clic sur une position de la bande mène au cockpit, à sa carte, qui s’allume (haut à '+va.haut+' px)');
await p.mouse.move(W/2,H-20);
ok(await titres()===0,'aucun title dans la bande');

// ═══ 2. Les alertes, à l'heure simulée ═══
// Jeudi 15 octobre, 19 h (heure de Paris) : demain vendredi, le discours du président de la Fed (05:30) ; quatre positions ouvertes.
await p.evaluate(()=>{const N=notifEtat(getUserData());N.nv={};N.liste=[]});
await rangerBulles();await heure(paris(15,17,59));await veille();
ok(!(await sw()).length,'à 17:59, rien encore (la veille au soir commence à 18 h)');
await rangerBulles();await heure(paris(15,19,0));
await p.evaluate(()=>{const N=notifEtat(getUserData());N.nv={};N.liste=[];NTF_AG.t=0;NTF_AG.charge=false;ntfAgenda()});await pause(900);
await veille();
let A=await sw(),B=await bulles();
const dem=A.find(x=>x.t==='sw-annonce');
ok(dem&&dem.titre==='Annonce forte demain'&&/^Discours du président de la Fed demain à 05:30 · 4 positions ouvertes\.$/.test(dem.txt),'la veille au soir d’une annonce forte : « '+(dem&&dem.titre)+' » — « '+(dem&&dem.txt)+' »');
ok(B.some(b=>b.t==='Annonce forte demain'&&b.icone),'… en bulle, à l’icône de l’app');
ok(!(await L()).some(x=>x.t==='news-demain'),'« Demain, jour d’annonces » n’est pas redit le même soir');
await veille();
ok((await sw()).filter(x=>x.t==='sw-annonce').length===1,'une seule fois');
await shot('demain');
// Jeudi, 21:56 : le flat du Topstep (22:10) dans 14 min ; le short MES y est ouvert depuis l'après-midi.
await rangerBulles();await heure(paris(15,21,54));await veille();
ok(!(await sw()).some(x=>x.t==='sw-flat'),'16 min avant le flat, rien encore');
await rangerBulles();await heure(paris(15,21,56));await veille();
A=await sw();B=await bulles();
const f1=A.find(x=>x.t==='sw-flat');
ok(f1&&f1.titre==='À plat à 22:10'&&f1.txt==='MES short sur Topstep 100K : Topstep demande d’être à plat à 22:10. Dans 14 min.'&&f1.a[1]==='p2',
  'un quart d’heure avant le flat : « '+(f1&&f1.titre)+' » — « '+(f1&&f1.txt)+' » → '+(f1&&f1.a));
ok(B.length===1&&B[0].t==='À plat à 22:10','… une bulle, et rien d’autre');
// 22:41 : le TPT (22:55, la clôture de Take Profit Trader : 16:55 à New York) ; l'Apex (22:59) pas encore.
await rangerBulles();await heure(paris(15,22,41,0));await veille();
A=await sw();
const f3=A.filter(x=>x.t==='sw-flat')[0];
ok(f3&&f3.titre==='À plat à 22:55'&&f3.txt==='MGC long (gardée la nuit) sur TPT 50K : Take Profit Trader demande d’être à plat à 22:55. Dans 14 min.','le TPT d’abord : la position gardée la nuit le dit ('+(f3&&f3.txt)+')');
// 22:44:30 : l'Apex (22:59), à son tour.
await rangerBulles();await heure(paris(15,22,44,30));await veille();
A=await sw();
const f2=A.filter(x=>x.t==='sw-flat')[0];
ok(f2&&f2.titre==='À plat à 22:59'&&f2.txt==='MNQ long sur Apex 50K #1 et Apex 50K #2 : Apex Trader Funding demande d’être à plat à 22:59. Dans 15 min.','les deux Apex du même groupe : une notification ('+(f2&&f2.txt)+')');
ok(A.filter(x=>x.t==='sw-flat').length===3,'chaque flat une seule fois (3 notifications)');
// Deux flats dans le même quart d'heure, vus d'un coup : une seule notification.
const fus=await p.evaluate(()=>{const N=notifEtat(getUserData());Object.keys(N.nv).filter(k=>/^sw:f:/.test(k)).forEach(k=>delete N.nv[k]);N.liste=N.liste.filter(x=>x.t!=='sw-flat');window.__veille=1;notifAnnonces();window.__veille=0;
  const x=N.liste.filter(y=>y.t==='sw-flat');return x.map(y=>{const C=ntfContenu(y);return {t:C.t,b:C.b.replace(/<[^>]+>/g,'')}})});
await bulles();
ok(fus.length===1&&fus[0].t==='À plat à 22:55 et 22:59'&&fus[0].b==='MGC long (gardée la nuit) sur TPT 50K (Take Profit Trader, 22:55) · MNQ long sur Apex 50K #1 et Apex 50K #2 (Apex Trader Funding, 22:59). Dans 11 min.',
  'deux flats du même quart d’heure : une seule notification ('+JSON.stringify(fus)+')');
await shot('flat');
// « Ce compte l'autorise » : le TPT ne se signale plus.
const nuit=await p.evaluate(()=>{const N=notifEtat(getUserData());Object.keys(N.nv).filter(k=>/^sw:f:/.test(k)).forEach(k=>delete N.nv[k]);N.liste=N.liste.filter(x=>x.t!=='sw-flat');
  getUserData().swing.overnight['TPT-1-F']=true;window.__veille=1;notifAnnonces();window.__veille=0;const r=N.liste.filter(y=>y.t==='sw-flat').map(y=>ntfContenu(y).t);delete getUserData().swing.overnight['TPT-1-F'];return r});
ok(nuit.join()==='À plat à 22:59','« Ce compte l’autorise » : son flat ne se signale plus ('+nuit.join()+')');

// Vendredi 16 octobre, 15:20 : une position sans stop.
await rangerBulles();await heure(new Date(SW_HEURE));
await p.evaluate(()=>{swEcrire(function(S){S.positions.push({id:'p9',sym:'MES',sens:'long',qty:1,comptes:['TOP-1-C'],entree:7700,date:'2026-10-16',heure:'15:05',cibles:[7800],these:'',invalid:'',stops:[]})});swMaj(['pos'])});
// (la veille passe 1,2 s après le geste)
await p.waitForFunction(()=>getUserData().notifs.liste.some(x=>x.t==='sw-stop'),null,{timeout:6000}).catch(()=>{});await pause(300);
A=await sw();B=await bulles();
const s1=A.find(x=>x.t==='sw-stop');
ok(s1&&s1.titre==='Position sans stop'&&s1.txt==='MES long sur Topstep 100K : sans stop, la perte n’a pas de limite — un gap la prend en entier.'&&s1.a[1]==='p9','une position sans stop, juste après l’avoir notée : « '+(s1&&s1.txt)+' »');
ok(B.some(b=>b.t==='Position sans stop'),'… en bulle');
await veille();
ok((await sw()).filter(x=>x.t==='sw-stop').length===1,'une seule fois par position');
const tkS=await p.evaluate(()=>{const e=document.querySelector('.v2-tick .swn-tk[data-swp="p9"] .swn-r');return e?{t:e.textContent,c:getComputedStyle(e).color}:null});
ok(tkS&&tkS.t==='sans stop'&&tkS.c==='rgb(255, 159, 67)','la bande le dit aussi, en orange ('+JSON.stringify(tkS)+')');
// Deux positions sans stop d'un coup : une seule notification.
await p.evaluate(()=>{swEcrire(function(S){S.positions.push({id:'p10',sym:'MNQ',sens:'short',qty:1,comptes:['APX-1-C'],entree:29400,date:'2026-10-16',heure:'15:10',cibles:[],stops:[]},
  {id:'p11',sym:'NVDA',y:'NVDA',nom:'Nvidia',pv:1,sens:'long',qty:10,comptes:[],entree:212,date:'2026-10-16',heure:'15:12',cibles:[],stops:[]})})});
await rangerBulles();await veille();
const s2=(await sw()).filter(x=>x.t==='sw-stop')[0];
ok(s2&&s2.titre==='2 positions sans stop'&&s2.txt==='MNQ short, NVDA long : sans stop, la perte n’a pas de limite — un gap les prend en entier.','deux d’un coup : « '+(s2&&s2.titre)+' » — « '+(s2&&s2.txt)+' »');
// Le clic d'une bulle : la position, dans le cockpit.
await p.evaluate(()=>{switchView('calendar')});await pause(500);
await rangerBulles();
await p.evaluate(()=>notifBulle(getUserData().notifs.liste.find(x=>x.t==='sw-stop'&&x.P.length===1)));await pause(500);
await p.click('#ntf-banc .ntf-bul .ntf-b');const vu2=await vise('sw-p-p9');
const vb=await p.evaluate(()=>{const e=document.getElementById('sw-p-p9');return {vue:currentView,haut:e?Math.round(e.getBoundingClientRect().top):null,
  bulles:[...document.querySelectorAll('#ntf-banc .ntf-bul:not(.sort) .ntf-l1 b')].map(b=>b.textContent)}});
ok(vb.vue==='home'&&vu2&&vb.haut>40&&vb.haut<H-60&&!vb.bulles.length,'un clic sur la bulle mène à la position, dans le cockpit ('+JSON.stringify(vb)+')');

// Vendredi, 18:30 : l'agenda de la semaine suivante est publié (CPI lundi à 14:30, la Fed à 20:00).
const AG=JSON.parse(JSON.stringify(REL.agenda));
AG.sem=[{de:'2026-10-11',a:'2026-10-24'}];
AG.evts.push({id:'t1',titre:'CPI m/m',pays:'USD',impact:'High',ts:Date.UTC(2026,9,19,12,30)},{id:'t2',titre:'Core CPI m/m',pays:'USD',impact:'High',ts:Date.UTC(2026,9,19,12,30)},
  {id:'t3',titre:'FOMC Statement',pays:'USD',impact:'High',ts:Date.UTC(2026,9,19,18,0)},{id:'t4',titre:'German ZEW Economic Sentiment',pays:'EUR',impact:'High',ts:Date.UTC(2026,9,19,9,0)});
await p.route(/\/api\/agenda/,r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(AG)}));
await rangerBulles();await heure(paris(16,18,30));
await p.evaluate(()=>{NTF_AG.t=0;NTF_AG.charge=false;ntfAgenda()});await pause(900);
await veille();
const Blun=await bulles();
const lun=(await sw()).find(x=>x.t==='sw-annonce'&&/lundi/.test(x.titre));
ok(Blun.some(b=>b.t==='Annonces fortes lundi'),'… en bulle');
ok(lun&&lun.titre==='Annonces fortes lundi'&&lun.txt==='CPI, CPI sous-jacent lundi à 14:30, puis Décision de la Fed à 20:00 · 7 positions ouvertes, 3 sans stop.','le vendredi soir : lundi ('+(lun&&lun.titre)+' — '+(lun&&lun.txt)+')');
ok(!(await L()).some(x=>x.t==='news-demain'),'« Lundi, jour d’annonces » n’est pas redit');

// Vendredi, 22:00:30 : la fermeture du week-end dans une heure (et le flat du Topstep à 22:10).
// (la fermeture seule, sur une copie de l'état : à 21:59, le flat du Topstep tombe déjà dans son quart d'heure)
await rangerBulles();await heure(paris(16,21,59));
ok(await p.evaluate(()=>{const d=getUserData(),N=JSON.parse(JSON.stringify(notifEtat(d))),neuf=[];swnWeekend(d,N,swOuvertes(d),Date.now(),neuf);return neuf.length})===0,
  '61 min avant la fermeture du week-end, rien encore');
await rangerBulles();await heure(paris(16,22,0,30));await veille();
A=await sw();B=await bulles();
const we=A.find(x=>x.t==='sw-we');
const g=await p.evaluate(()=>{const W=swHebdo(swD('w','NQ'),true);return W?swPct(W.p90,2,false):null});
ok(we&&we.titre==='Week-end dans 1 h'&&we.txt==='7 positions exposées, dont 3 sans stop : le marché ferme à 23:00.'+(g?' Un week-end sur dix, le gap du NQ dépasse '+g+'.':''),
  'le vendredi, une heure avant : « '+(we&&we.titre)+' » — « '+(we&&we.txt)+' »');
ok(g!==null,'… avec le gap d’un week-end sur dix du cockpit ('+g+')');
const f4=A.find(x=>x.t==='sw-flat'&&/22:10/.test(x.titre));
ok(f4&&/^MES short \(gardée la nuit\), MES long sur Topstep 100K : Topstep demande d’être à plat à 22:10\. Dans 10 min\.$/.test(f4.txt),'le flat du vendredi : les positions du Topstep, celle gardée la nuit le dit ('+(f4&&f4.txt)+')');
ok(B.length===2&&B.map(b=>b.t).includes('Week-end dans 1 h'),'deux bulles ('+B.map(b=>b.t).join(' · ')+')');
await shot('weekend');
await veille();
ok((await sw()).filter(x=>x.t==='sw-we').length===1,'une seule fois');
// Plus tard, la même notification dit le temps qui passe.
await heure(paris(16,22,40));
const we2=await p.evaluate(()=>{const x=getUserData().notifs.liste.find(y=>y.t==='sw-we');return ntfContenu(x).t});
await heure(paris(16,23,30));
const we3=await p.evaluate(()=>{const x=getUserData().notifs.liste.find(y=>y.t==='sw-we'),C=ntfContenu(x);return C.t+' — '+C.b.replace(/<[^>]+>/g,'')});
ok(we2==='Week-end dans 20 min'&&/^Week-end : marché fermé — 7 positions exposées, dont 3 sans stop : le marché rouvre lundi à 00:00\./.test(we3),'le temps qui passe : « '+we2+' », puis « '+we3.slice(0,70)+'… »');

// La cloche : les alertes y sont, au style des autres ; un clic mène à la position.
await rangerBulles();await heure(paris(16,22,41));
await p.evaluate(()=>switchView('dashboard'));await pause(600);
await p.click('#hud-notif');await pause(800);
const ce=await p.evaluate(()=>[...document.querySelectorAll('#hud-notif-pop .ntf-i')].map(e=>{const t=e.querySelector('.ntf-l1 b'),x=e.querySelector('.ntf-txt');
  return {t:t.textContent,app:!!e.querySelector('.ntf-ic .ntf-app'),x:!!e.querySelector('.ntf-x'),tc:t.scrollWidth>t.clientWidth+1,xc:x.scrollHeight>x.clientHeight+2}}));
ok(!ce.some(c=>c.tc||c.xc),'dans la cloche, ni titre ni texte coupé'+(ce.some(c=>c.tc||c.xc)?' : '+ce.filter(c=>c.tc||c.xc).map(c=>c.t).join(' · '):''));
ok(ce.some(c=>c.t==='Week-end dans 19 min')&&ce.some(c=>c.t==='Position sans stop')&&ce.some(c=>c.t==='Annonce forte demain')&&ce.every(c=>c.app&&c.x),'la cloche : une carte par alerte, l’icône de l’app, sa croix ('+ce.slice(0,5).map(c=>c.t).join(' · ')+')');
await shot('cloche');
const pop=await p.evaluate(()=>{const r=document.getElementById('hud-notif-pop').getBoundingClientRect();return {l:Math.round(r.left),r:Math.round(innerWidth-r.right)}});
ok(pop.l>=0&&pop.r>=0,'la cloche reste dans l’écran ('+JSON.stringify(pop)+')');
await p.evaluate(()=>{const i=[...document.querySelectorAll('#hud-notif-pop .ntf-i')].find(e=>/22:10/.test(e.querySelector('.ntf-l1 b').textContent));i.querySelector('.ntf-b').click()});const vu3=await vise('sw-p-p2');
const vc=await p.evaluate(()=>({vue:currentView,pop:document.getElementById('hud-notif-pop').hidden}));
ok(vc.vue==='home'&&vc.pop&&vu3,'un clic dans la cloche mène à la position (la cloche se ferme ; sa carte s’allume)');
ok(await titres()===0,'aucun title dans la cloche ni les bulles');

// La feuille d'une position ouverte : pas de bulle (la notification attend dans la cloche).
await rangerBulles();
await p.evaluate(()=>swPosOuvrir('p1'));await pause(500);
// (on ne compte que l'alerte « sans stop » : à 22:41 le vendredi, le flat du TPT — 22:55 — tombe aussi dans son quart d'heure)
const fe=await p.evaluate(()=>{const N=notifEtat(getUserData());delete N.nv['sw:s:p11'];N.liste=N.liste.filter(x=>!(x.t==='sw-stop'&&x.P.length===1&&x.P[0].id==='p11'));
  const st=()=>N.liste.filter(x=>x.t==='sw-stop').length,n0=st();window.__veille=1;notifAnnonces();window.__veille=0;return {possible:notifBullesPossibles(),nouv:st()-n0}});
await pause(300);
ok(!fe.possible&&fe.nouv===1&&!(await bulles()).length,'pendant la feuille d’une position, aucune bulle : l’alerte attend dans la cloche');
await p.evaluate(()=>swfFermer(true));await pause(300);

// En Scalping : rien ; en repassant en Swing, la veille.
await rangerBulles();
const sc=await p.evaluate(()=>{const N=notifEtat(getUserData());delete N.nv['sw:w:'+swcWe(Date.now()).ferme];N.liste=N.liste.filter(x=>x.t!=='sw-we');
  jdModeChoisir('scalping',{sans:1});const n0=N.liste.length;window.__veille=1;notifAnnonces();window.__veille=0;
  return {nouv:N.liste.length-n0,tk:document.querySelectorAll('.v2-tick .swn-tk').length}});
await p.waitForFunction(h=>!document.querySelector('.v2-tick .swn-tk')&&document.querySelector('.v2-tick-r').innerHTML===h,tkSc.html,{timeout:8000}).catch(()=>{});
const sc2=await p.evaluate(()=>({tk:document.querySelectorAll('.v2-tick .swn-tk').length,r:document.querySelector('.v2-tick-r').innerHTML}));
ok(sc.nouv===0,'en Scalping, aucune alerte de position');
ok(sc2.tk===0&&sc2.r===tkSc.html,'en Scalping, la bande redevient exactement celle d’avant');
await p.evaluate(()=>jdModeChoisir('swing',{sans:1}));await pause(1800);
const sw2=await p.evaluate(()=>({we:getUserData().notifs.liste.filter(x=>x.t==='sw-we').length,tk:document.querySelectorAll('.v2-tick .swn-tk').length}));
ok(sw2.we===1&&sw2.tk>0,'en repassant en Swing : la bande et la veille reviennent (la fermeture du week-end arrive)');

// ═══ 3. Mon profil → Préférences ═══
await rangerBulles();
await p.evaluate(()=>openSettings());await pause(800);
const pf=await p.evaluate(()=>{const s=document.querySelector('#pf-s-pref');const a=s.querySelector('.pf-sw[aria-label="Annonces économiques"]'),b=s.querySelector('.pf-sw[aria-label="Alertes de tes positions"]');
  const L=[...s.querySelectorAll('.pf-pref')];return {a:!!a,b:!!b,on:b&&b.getAttribute('aria-checked'),apres:a&&b&&L.indexOf(b.closest('.pf-pref'))===L.indexOf(a.closest('.pf-pref'))+1}});
ok(pf.b&&pf.on==='true'&&pf.apres,'Mon profil → Préférences : « Alertes de tes positions », allumé, juste après « Annonces économiques »');
await p.click('#pf-s-pref .pf-sw[aria-label="Alertes de tes positions"]');await pause(250);
const coupe=await p.evaluate(()=>{const N=notifEtat(getUserData()),n=()=>N.liste.filter(x=>/^sw-/.test(x.t)).length;N.nv={};const n0=n();window.__veille=1;notifAnnonces();window.__veille=0;
  return {off:N.swing===false,nouv:n()-n0,aria:document.querySelector('#pf-s-pref .pf-sw[aria-label="Alertes de tes positions"]').getAttribute('aria-checked')}});
ok(coupe.off&&coupe.nouv===0&&coupe.aria==='false','coupées, les alertes ne disent plus rien');
await shot('profil');
await p.click('#pf-s-pref .pf-sw[aria-label="Alertes de tes positions"]');await pause(400);
ok(await p.evaluate(()=>getUserData().notifs.swing===true&&getUserData().notifs.liste.some(x=>x.t==='sw-we')),'rallumées, elles reprennent');
await p.focus('#pf-s-pref .pf-sw[aria-label="Alertes de tes positions"]');await p.keyboard.press('Space');await pause(200);
const kb1=await p.evaluate(()=>getUserData().notifs.swing);
await p.keyboard.press('Enter');await pause(200);
const kb2=await p.evaluate(()=>({s:getUserData().notifs.swing,f:document.activeElement&&document.activeElement.getAttribute('aria-label')}));
ok(kb1===false&&kb2.s===true&&kb2.f==='Alertes de tes positions','au clavier : Espace l’éteint, Entrée la rallume, le focus reste sur l’interrupteur');
ok(await p.evaluate(()=>{const g=getUserData;window.getUserData=()=>({accounts:{},notifs:{}});const r=swnProfilHTML();window.getUserData=g;return r===''}),'un membre sans swing n’a pas l’interrupteur');
ok(await titres()===0,'aucun title dans Mon profil');
await p.evaluate(()=>{try{closeSettings()}catch(e){}document.querySelectorAll('.settings-overlay.active').forEach(x=>x.classList.remove('active'))});

// ═══ 4. Rien qui déborde ; au téléphone, la bulle sur toute la largeur ═══
// (sur « Mes comptes » : à 360 px, le plan de la semaine du cockpit déborde de lui-même, hors de la barre)
await p.evaluate(()=>{switchView('dashboard');openPhase('challenge')});await pause(900);
ok(await deborde()<=0,'rien ne déborde ('+await deborde()+' px)');
await rangerBulles();
await p.evaluate(()=>notifBulle(getUserData().notifs.liste.find(x=>x.t==='sw-we')));await pause(300);
// (son entrée finie : la bulle glisse depuis le bord)
await p.evaluate(()=>document.querySelectorAll('#ntf-banc .ntf-bul').forEach(e=>e.getAnimations().forEach(a=>{try{a.finish()}catch(_){}})));await pause(100);
const bu=await p.evaluate(()=>{const e=document.querySelector('#ntf-banc .ntf-bul'),r=e.getBoundingClientRect(),t=document.querySelector('.v2-tick').getBoundingClientRect();
  return {l:Math.round(r.left),r:Math.round(innerWidth-r.right),haut:Math.round(r.top),bande:Math.round(t.bottom),w:Math.round(r.width),lignes:Math.round(e.querySelector('.ntf-txt').scrollHeight/parseFloat(getComputedStyle(e.querySelector('.ntf-txt')).lineHeight))}});
ok(bu.haut>=bu.bande&&bu.l>=0&&bu.r>=0&&(!mobile||bu.w>=W-24),'la bulle sous la bande défilante, dans l’écran'+(mobile?', sur toute la largeur':'')+' ('+JSON.stringify(bu)+')');
await shot('bulle');
if(mobile){
  const tkm=await p.evaluate(()=>{const e=document.querySelector('.v2-tick .swn-tk'),r=e.getBoundingClientRect();return {h:Math.round(r.height),s:Math.round(e.querySelector('.swn-tk-s').getBoundingClientRect().width)}});
  ok(tkm.h===36&&tkm.s===22,'au téléphone, une cote de position a la hauteur de la bande ('+JSON.stringify(tkm)+')');
}
ok(bu.lignes<=4,'le texte de la bulle tient dans ses quatre lignes ('+bu.lignes+')');
ok(!coupees.length,'aucune bulle ne coupe son texte'+(coupees.length?' : '+coupees.join(' · '):''));
ok(!natives.length,'aucune boîte native ('+natives.length+')');
ok(!errs.length,'aucune erreur de la page'+(errs.length?' : '+errs.join(' | '):''));
await fin();
