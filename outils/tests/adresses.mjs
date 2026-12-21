// Les adresses des sections (outils/adresses/adresses.js, 26 octobre 2026) : chaque écran a son adresse après le #, le
// bouton retour revient à l'écran d'avant, un lien ou un rechargement rouvre la section après la connexion.
//   node adresses.mjs [largeur hauteur]
import {ouvrir} from './base.mjs';
const W=+(process.argv[2]||1440), H=+(process.argv[3]||900);
const {p,errs,fin}=await ouvrir(8613,W,H,false);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
let natives=0; p.on('dialog',d=>{natives++;d.dismiss()});
const att=ms=>p.waitForTimeout(ms);
// Les fonctions Vercel ne répondent pas ici : le Mode Trading, les statistiques du marché… le disent sans casser.
await p.route(/\/api\/(?!agenda)/,r=>r.fulfill({status:503,contentType:'application/json',body:'{}'}));

// Un Firestore simulé (celui de synchro.mjs, en court) : la connexion passe par le vrai enterApp.
const MOCK=(onboarded)=>{
  const db={}, clone=v=>v===undefined?undefined:JSON.parse(JSON.stringify(v));
  const cle=a=>a.filter(x=>typeof x==='string').join('/'), ref=(_,...a)=>({path:cle(a)});
  const snap=path=>({exists:()=>db[path]!==undefined,data:()=>clone(db[path]),metadata:{hasPendingWrites:false,fromCache:false},id:path.split('/').pop()});
  const vide={size:0,empty:true,docs:[],forEach(){},docChanges:()=>[],metadata:{fromCache:false,hasPendingWrites:false}};
  const fbTx={doc:ref,
    async runTransaction(_,fn){const t={async get(r){return snap(r.path)},set(r,v){db[r.path]=clone(v)}};return fn(t)},
    onSnapshot(r,cb){setTimeout(()=>cb(r.path.split('/').length%2?vide:snap(r.path)),5);return ()=>{}},
    async updateDoc(r,c){db[r.path]=Object.assign(clone(db[r.path])||{},clone(c))},increment:n=>n};
  window.fbDb={};window.fbTx=fbTx;
  window.fbFns=Object.assign({},window.fbFns||{},{doc:ref,collection:(_,...a)=>({path:cle(a)}),query:c=>({path:c.path}),orderBy:()=>0,limit:()=>0,where:()=>0,
    async getDocs(){return vide},async getDoc(r){return snap(r.path)},async setDoc(r,v){db[r.path]=clone(v)},async addDoc(){return {id:'x'}},
    async deleteDoc(r){delete db[r.path]},async updateDoc(r,c){return fbTx.updateDoc(r,c)},increment:n=>n,deleteField:()=>null,
    onSnapshot:fbTx.onSnapshot,runTransaction:fbTx.runTransaction,signOut:async()=>{}});
  const j=(date,pl)=>({date,pl,status:'validated',validated:true,notes:'',sessions:[],score:0,plages:[]});
  const c=(nom,firme,phase,x)=>Object.assign({propFirm:firme,size:50000,phase,state:'active',createdAt:'2026-10-01',displayName:nom,
    challenge:{target:3000,days:phase==='challenge'?[j('2026-10-13',450)]:[]},funded:{target:250,phaseTotal:1500,days:phase==='funded'?[j('2026-10-13',300)]:[]}},x||{});
  db['users/moi']={onboarded,_v:1,rules:{challenge:[],funded:[]},setup:{instrument:'NQ',clipSize:2},accounting:{months:[],expenses:[],payouts:[]},
    accounts:{'APX-C':c('Apex 50K','Apex Trader Funding','challenge'),'APX2-C':c('Apex 50K #2','Apex Trader Funding','challenge'),
      'TPT-F':c('TPT 50K','Take Profit Trader','funded'),'TPT-L':c('TPT Live','Take Profit Trader','funded',{live:true}),
      'SIM-D':c('Mon simulateur','','challenge',{demo:true})},
    liens:[{id:'g1',nom:'Copy Apex',comptes:['APX-C','APX2-C']}]};
};
const connecter=async(onb=true)=>{
  await p.evaluate(MOCK,onb);
  await p.evaluate(async()=>{await enterApp({uid:'moi',email:'trader@exemple.com',displayName:''})});
  await att(700);
};
// JD_CHEMIN=1 : la page est servie à /app, l'adresse est un chemin (/app/statistiques), écrite ici « #statistiques » pour
// garder les mêmes vérifications ; un # resté dans la barre se lit « # en trop » et fait échouer la vérification.
const CHEMIN=process.env.JD_CHEMIN==='1';
const E=()=>p.evaluate(ch=>({h:ch?(location.hash?'# en trop '+location.hash:'#'+decodeURIComponent(location.pathname.replace(/^\/app\/?/,''))):decodeURIComponent(location.hash),v:(document.querySelector('.view.active')||{}).id,t:document.title,n:history.state&&history.state.adr,
  L:history.length,mt:typeof MT!=='undefined'&&!!MT.ouvert,eq:typeof EQ!=='undefined'&&!!EQ.ouvert,
  pf:document.getElementById('settings-overlay').classList.contains('active'),ph:phaseVue(),ca:currentAccount,lv:vueLive,dm:vueDemo}),CHEMIN);
const menu=async sel=>{await p.evaluate(s=>document.querySelector('.sidebar .nav-item'+s).click(),sel);await att(450)};
const ev=async(js,ms,arg)=>{await p.evaluate(js,arg);await att(ms||400)};
const retour=async()=>{await p.evaluate(()=>history.back());await att(500)};
const avance=async()=>{await p.evaluate(()=>history.forward());await att(500)};
const taper=async h=>{await p.evaluate(x=>{location.hash=x},h);await att(600)};
const SEO='Minotor Trading — Le cockpit des traders de prop firms';

// 1. Avant la connexion : l'adresse d'un lien attend, rien ne bouge (Google voit la page telle quelle).
await taper('#statistiques');
let e=await E();
ok((e.h==='#statistiques'||e.h==='# en trop #statistiques')&&e.t===SEO,'avant la connexion : l\'adresse attend, le titre reste celui de Google ('+e.h+' · '+e.t+')');

// 2. La connexion ouvre la section du lien.
await connecter();
e=await E();
ok(e.h==='#statistiques'&&e.v==='view-stats','après la connexion : les Statistiques s\'ouvrent ('+e.h+' · '+e.v+')');
ok(e.t==='Statistiques — Minotor Trading','le titre de l\'onglet dit la section ('+e.t+')');
ok(typeof e.n==='number','l\'entrée d\'historique est numérotée ('+e.n+')');

// 3. Le menu pose une adresse par section ; le retour revient à l'écran d'avant, l'avance y retourne.
const L0=e.L;
await menu('[data-view="calendar"]');
e=await E();
ok(e.h==='#calendrier'&&e.v==='view-calendar'&&e.L===L0+1,'le menu : #calendrier, une entrée de plus dans l\'historique ('+e.h+', '+e.L+')');
await retour();e=await E();
ok(e.h==='#statistiques'&&e.v==='view-stats','le retour revient aux Statistiques, sans quitter le site ('+e.h+' · '+e.v+')');
await avance();e=await E();
ok(e.h==='#calendrier'&&e.v==='view-calendar','l\'avance rouvre le Calendrier ('+e.h+')');
const LISTE=[['[data-view="home"]','#tableau-de-bord','view-home'],['[data-view="risk"]','#discipline','view-risk'],['[data-view="goals"]','#objectifs','view-goals'],
  ['[data-view="empire"]','#empire','view-empire'],['[data-view="compta-global"]','#comptabilite','view-compta-global'],['[data-view="payout"]','#coffre-fort','view-payout'],
  ['[data-view="sim"]','#cycles','view-sim'],['[data-view="learning"]','#learning','view-learning']];
for(const [s,h,v] of LISTE){await menu(s);e=await E();ok(e.h===h&&e.v===v,'menu '+s+' → '+h+' ('+e.h+' · '+e.v+')')}
for(const [ph,h] of [['challenge','#challenges'],['funded','#finances'],['live','#live'],['demo','#demo']]){
  await menu('[data-phase="'+ph+'"]');e=await E();ok(e.h===h&&e.v==='view-dashboard','Mes comptes, '+ph+' → '+h+' ('+e.h+')');
}
// Revenir pas à pas sur toute la tournée : chaque section revient dans l'ordre.
await retour();e=await E();ok(e.h==='#live'&&e.ph==='live','retour : Live ('+e.h+' · '+e.ph+')');
await retour();e=await E();ok(e.h==='#finances'&&e.ph==='funded','retour : Financés ('+e.h+' · '+e.ph+')');
await retour();await retour();e=await E();ok(e.h==='#learning'&&e.v==='view-learning','retour : Learning ('+e.h+')');

// 4. La fiche d'un compte : son nom lisible, jamais son identifiant ; « Retour » recule dans l'historique.
await menu('[data-phase="challenge"]');
const Lc=(await E()).L, nc=(await E()).n;
await ev(()=>openAccountPage('APX-C'));
e=await E();
ok(e.h==='#compte/apex-50k'&&e.v==='view-account'&&e.ca==='APX-C','la fiche : #compte/apex-50k ('+e.h+')');
ok(!/APX/.test(e.h),'aucun identifiant interne dans l\'adresse');
ok(e.t==='Apex 50K — Minotor Trading','le titre : le nom du compte ('+e.t+')');
await ev(()=>closeAccountPage(),600);
e=await E();
ok(e.h==='#challenges'&&e.v==='view-dashboard'&&e.n===nc,'« Retour » de la fiche recule dans l\'historique ('+e.h+', entrée '+e.n+' = '+nc+')');
await avance();e=await E();
ok(e.h==='#compte/apex-50k'&&e.v==='view-account'&&e.ca==='APX-C','l\'avance rouvre la fiche ('+e.h+')');
await taper('#compte/apex-50k-2');e=await E();
ok(e.ca==='APX2-C'&&e.v==='view-account','une adresse tapée : #compte/apex-50k-2, l\'autre Apex ('+e.ca+')');
await taper('#compte/tpt-50k');e=await E();
ok(e.ca==='TPT-F'&&e.ph==='funded'&&!e.lv,'#compte/tpt-50k : le financé, dans Financés ('+e.ca+' · '+e.ph+')');
await taper('#compte/tpt-live');e=await E();
ok(/^TPT-L/.test(e.ca)&&e.lv,'#compte/tpt-live : le live, dans Live ('+e.ca+' · live '+e.lv+')');
await taper('#compte/mon-simulateur');e=await E();
ok(/^SIM-D/.test(e.ca)&&e.dm&&e.ph==='demo','#compte/mon-simulateur : le compte démo, dans Démo ('+e.ca+' · '+e.ph+')');
await retour();e=await E();
ok(/^TPT-L/.test(e.ca)&&e.v==='view-account'&&e.h==='#compte/tpt-live','retour : la fiche d\'avant ('+e.h+')');
await taper('#compte/nexiste-pas');e=await E();
ok(e.h==='#tableau-de-bord'&&e.v==='view-home','un compte qui n\'existe pas : le tableau de bord ('+e.h+')');
await taper('#groupe/copy-apex');e=await E();
ok(e.v==='view-lien'&&e.h==='#groupe/copy-apex','#groupe/copy-apex : la page du groupe linké ('+e.h+' · '+e.v+')');

// 5. Le Mode Trading, Ma stratégie, Mon profil : leur adresse ; les fermer recule ; le retour les ferme.
await menu('[data-view="stats"]');
const ns=(await E()).n;
await menu('[data-view="trading"]');e=await E();
ok(e.mt&&e.h==='#mode-trading','le Mode Trading : #mode-trading ('+e.h+')');
await p.keyboard.press('Escape');await att(600);e=await E();
ok(!e.mt&&e.h==='#statistiques'&&e.n===ns,'Échap le ferme et recule dans l\'historique ('+e.h+', entrée '+e.n+')');
ok(e.t==='Statistiques — Minotor Trading','le titre revient ('+e.t+')');
await avance();e=await E();
ok(e.mt&&e.h==='#mode-trading','l\'avance le rouvre ('+e.h+')');
await retour();e=await E();
ok(!e.mt&&e.h==='#statistiques','le retour du navigateur le ferme ('+e.h+')');
await menu('[data-view="trading"]');
await ev(()=>ouvrirRituel(),700);e=await E();
ok(e.eq&&e.mt&&e.h==='#ma-strategie','Ma stratégie par-dessus le Mode Trading : #ma-strategie ('+e.h+')');
await ev(()=>eqFermer(),600);e=await E();
ok(!e.eq&&e.mt&&e.h==='#mode-trading','la fermer ramène au Mode Trading ('+e.h+')');
await retour();e=await E();
ok(!e.mt&&e.h==='#statistiques','puis le retour ferme le Mode Trading ('+e.h+')');
await ev(()=>ouvrirRituel(),700);e=await E();
ok(e.eq&&!e.mt&&e.h==='#ma-strategie','Ma stratégie depuis le menu : #ma-strategie ('+e.h+')');
await retour();e=await E();
ok(!e.eq&&e.h==='#statistiques','le retour la ferme ('+e.h+')');
await ev(()=>openSettings());e=await E();
ok(e.pf&&e.h==='#mon-profil'&&e.t==='Mon profil — Minotor Trading','Mon profil : #mon-profil ('+e.h+')');
await ev(()=>closeSettings(),600);e=await E();
ok(!e.pf&&e.h==='#statistiques','le fermer recule ('+e.h+')');

// 6. Les rubriques : Statistiques → Le marché, la comptabilité, le comparateur et ses guides, Learning, la Communauté.
await ev(()=>stmVue('marche'),700);e=await E();
ok(e.h==='#statistiques/marche','Le marché : #statistiques/marche ('+e.h+')');
await retour();e=await E();
ok(e.h==='#statistiques'&&await p.evaluate(()=>STM.vue)==='trades','retour : Mes trades ('+e.h+')');
await ev(()=>cpVue('j'));e=await E();
ok(e.h==='#comptabilite/journal'&&e.v==='view-compta-global','le journal de la comptabilité ('+e.h+')');
await ev(()=>cpVue('m'));e=await E();
ok(e.h==='#comptabilite/mois'&&e.v==='view-compta-mensuel','mois par mois ('+e.h+')');
await retour();e=await E();
ok(e.h==='#comptabilite/journal'&&await p.evaluate(()=>CP.vue)==='j','retour : le journal ('+e.h+')');
const F=await p.evaluate(()=>{const f=cpfFirmes().find(x=>x.id==='apex')||cpfFirmes()[0];return {id:f.id,nom:f.nom}});
await menu('[data-view="comparateur"]');e=await E();
ok(e.h==='#comparateur','le comparateur ('+e.h+')');
await ev(()=>cpfAller('guides'));e=await E();
ok(e.h==='#guides','les guides ('+e.h+')');
await ev(id=>cpfAller('guide',id),400,F.id);e=await E();
ok(e.h==='#guides/'+F.id&&e.t===F.nom+' — Minotor Trading','le guide d\'une firme : '+e.h+' · '+e.t);
await retour();e=await E();
ok(e.h==='#guides'&&await p.evaluate(()=>cpf.vue)==='guides','retour : la bibliothèque des guides ('+e.h+')');
await avance();e=await E();
ok(e.h==='#guides/'+F.id&&await p.evaluate(()=>cpf.vue+'|'+cpf.guide)==='guide|'+F.id,'l\'avance rouvre le guide ('+e.h+')');
const LEC=await p.evaluate(()=>{const l=LRN_LECONS.find(x=>x.r!=='strategies')||LRN_LECONS[0];return {id:l.i,t:l.t}});
await menu('[data-view="learning"]');
await ev(()=>lrnOnglet('dico'));e=await E();
ok(e.h==='#learning/dictionnaire','Learning, le dictionnaire ('+e.h+')');
await ev(id=>lrnOuvrir(id),600,LEC.id);e=await E();
ok(e.h==='#learning/lecon/'+LEC.id&&e.t===LEC.t+' — Minotor Trading','une leçon : '+e.h+' · '+e.t);
await retour();e=await E();
ok(e.h==='#learning/dictionnaire'&&await p.evaluate(()=>!LRN.page&&LRN.onglet==='dico'),'retour : la leçon se ferme, le dictionnaire revient ('+e.h+')');
await ev(id=>lrnOuvrir(id),600,LEC.id);
await ev(()=>lrnFermerPage(),600);e=await E();
ok(e.h==='#learning/dictionnaire'&&await p.evaluate(()=>!LRN.page),'« ‹ Learning » d\'une leçon recule ('+e.h+')');
const avantCm=(await E()).h;
await menu('[data-view="commu"]');await att(500);e=await E();
ok(e.h==='#communaute'&&e.v==='view-commu','la Communauté ('+e.h+')');
await ev(()=>socOnglet('explorer'),600);e=await E();
ok(e.h==='#communaute/explorer','Explorer ('+e.h+')');
await retour();e=await E();
ok(e.h==='#communaute'&&await p.evaluate(()=>soc.onglet)==='fil','retour : le Fil ('+e.h+')');
// Le Pass et ses onglets (31 octobre 2026) : #communaute/pass (la saison), /coffres, /tresor, /grand-livre… ; le retour, l'avance,
// une adresse tapée ; /agora/marche seulement avec le marché des traders, /carte seulement avec l'onglet « Ma carte ».
await ev(()=>socOnglet('pass'),1000);e=await E();
ok(e.h==='#communaute/minotor-pass'&&await p.evaluate(()=>PSU.onglet)==='saison'&&e.t==='Communauté, le Minotor Pass — Minotor Trading','le Pass : la saison ('+e.h+' · '+e.t+')');
await ev(()=>psOnglet('coffres'),700);e=await E();
ok(e.h==='#communaute/minotor-pass/coffres'&&e.t==='Communauté, le Minotor Pass, les coffres — Minotor Trading','les coffres du Pass : '+e.h+' · '+e.t);
await ev(()=>psOnglet('collection'),700);e=await E();
ok(e.h==='#communaute/minotor-pass/tresor'&&e.t==='Communauté, le Minotor Pass, le trésor — Minotor Trading','le trésor du Pass : '+e.h);
await retour();e=await E();
ok(e.h==='#communaute/minotor-pass/coffres'&&await p.evaluate(()=>PSU.onglet==='coffres'&&!!document.querySelector('#ps-s-coffres[aria-selected="true"]')),'retour : les coffres ('+e.h+')');
await retour();e=await E();
ok(e.h==='#communaute/minotor-pass'&&await p.evaluate(()=>PSU.onglet==='saison'&&!!document.querySelector('#ps-t-saison[aria-selected="true"]')),'retour : la saison ('+e.h+')');
await avance();e=await E();
ok(e.h==='#communaute/minotor-pass/coffres'&&await p.evaluate(()=>PSU.onglet)==='coffres','avance : les coffres ('+e.h+')');
await taper('#communaute/minotor-pass/grand-livre');e=await E();
ok(e.h==='#communaute/minotor-pass/grand-livre'&&await p.evaluate(()=>PSU.onglet)==='activite'&&e.t==='Communauté, le Minotor Pass, le Grand Livre — Minotor Trading','une adresse tapée : le Grand Livre ('+e.h+')');
// Le Minotor Pass (7 novembre 2026, « Le Pass » renommé) : ses nouveaux onglets ont leur adresse, et l'ancienne adresse y mène.
await taper('#communaute/minotor-pass/quetes');e=await E();
ok(e.h==='#communaute/minotor-pass/quetes'&&await p.evaluate(()=>PSU.onglet)==='quetes'&&e.t==='Communauté, le Minotor Pass, les quêtes — Minotor Trading','les quêtes : '+e.h+' · '+e.t);
await taper('#communaute/minotor-pass/oracle');e=await E();
ok(e.h==='#communaute/minotor-pass/oracle'&&await p.evaluate(()=>PSU.onglet)==='oracle','l’Oracle de Delphes : '+e.h);
await taper('#communaute/minotor-pass/codex');e=await E();
ok(e.h==='#communaute/minotor-pass/codex'&&await p.evaluate(()=>PSU.onglet)==='codex','le Codex : '+e.h);
await taper('#communaute/pass/tresor');e=await E();
ok(e.h==='#communaute/minotor-pass/tresor'&&await p.evaluate(()=>PSU.onglet)==='collection','l’ancienne adresse #communaute/pass/tresor mène au trésor du Minotor Pass ('+e.h+')');
await taper('#communaute/minotor-pass/defis');e=await E();
ok(e.h==='#communaute/minotor-pass/defis'&&await p.evaluate(()=>PSU.onglet)==='defis','les défis ('+e.h+')');
if(await p.evaluate(()=>typeof PSU!=='undefined'&&'ag2' in PSU)){
  await taper('#communaute/minotor-pass/agora/marche');e=await E();
  ok(e.h==='#communaute/minotor-pass/agora/marche'&&await p.evaluate(()=>PSU.onglet==='agora'&&PSU.ag2==='marche')&&e.t==='Communauté, le Minotor Pass, le marché des traders — Minotor Trading','le marché des traders : '+e.h);
  // Les pages du marché (psmPage) : chacune son adresse ; le retour revient à la page d'avant ; la vitrine des dieux garde
  // l'adresse de la Néo-Agora.
  await ev(()=>psmPage('vendre'),700);e=await E();
  ok(e.h==='#communaute/minotor-pass/agora/vendre'&&e.t==='Communauté, le Minotor Pass, vendre au marché — Minotor Trading','vendre au marché : '+e.h+' · '+e.t);
  await ev(()=>psmPage('offres'),700);e=await E();
  ok(e.h==='#communaute/minotor-pass/agora/offres','les offres : '+e.h);
  await retour();e=await E();
  ok(e.h==='#communaute/minotor-pass/agora/vendre'&&await p.evaluate(()=>PSU.onglet==='agora'&&PSU.ag2==='vendre'&&!!document.querySelector('#psm-t-vendre[aria-selected="true"]')),'retour : vendre ('+e.h+')');
  await retour();e=await E();
  ok(e.h==='#communaute/minotor-pass/agora/marche'&&await p.evaluate(()=>PSU.ag2==='marche'&&!!document.querySelector('#psm-t-marche[aria-selected="true"]')),'retour : le marché ('+e.h+')');
  await ev(()=>psmPage('vitrine'),700);e=await E();
  ok(e.h==='#communaute/minotor-pass/agora'&&await p.evaluate(()=>PSU.ag2==='vitrine'),'la vitrine des dieux : la Néo-Agora ('+e.h+')');
  await ev(()=>psOnglet('collection'),700);e=await E();
  await retour();e=await E();
  ok(e.h==='#communaute/minotor-pass/agora'&&await p.evaluate(()=>PSU.onglet==='agora'&&PSU.ag2==='vitrine'),'retour du trésor : la vitrine ('+e.h+')');
}else{
  await taper('#communaute/minotor-pass/agora/marche');e=await E();
  ok(e.h==='#communaute/minotor-pass/agora'&&await p.evaluate(()=>PSU.onglet)==='agora','sans le marché des traders : la Néo-Agora ('+e.h+')');
}
{const carte=await p.evaluate(()=>PS_ONGLETS.some(x=>x[0]==='carte'));
 await taper('#communaute/minotor-pass/carte');e=await E();
 ok(carte?e.h==='#communaute/minotor-pass/carte'&&await p.evaluate(()=>PSU.onglet)==='carte':e.h==='#communaute/minotor-pass'&&await p.evaluate(()=>PSU.onglet)==='saison',carte?'Ma carte : '+e.h:'sans l’onglet « Ma carte » : la saison ('+e.h+')');}
await ev(()=>socOnglet('fil'),700);
await ev(()=>cmxQuitter(),1200);e=await E();
ok(e.h===avantCm&&e.v==='view-learning','quitter la Communauté ramène où l\'on était ('+e.h+')');

// 7. Une adresse inconnue, l'admin pour un membre : l'écran reste juste et l'adresse le dit.
await taper('#nimporte-quoi');e=await E();
ok(e.h===avantCm&&e.v==='view-learning','une adresse inconnue : on reste, l\'adresse redevient celle de l\'écran ('+e.h+')');
await taper('#admin');e=await E();
ok(e.v==='view-home'&&e.h==='#tableau-de-bord','#admin pour un membre : le tableau de bord ('+e.h+')');

// 8. La visite guidée change de vue toute seule : une seule entrée d'historique.
if(await p.evaluate(()=>typeof tuOuvrir==='function')){
  const Lt=(await E()).L;
  await ev(()=>tuOuvrir(),900);
  for(let i=0;i<6;i++){await p.keyboard.press('ArrowRight');await att(500)}
  e=await E();
  ok(e.L===Lt,'la visite guidée ne remplit pas l\'historique ('+Lt+' → '+e.L+', '+e.h+')');
  await p.keyboard.press('Escape');await att(900);
  await p.evaluate(()=>{const b=document.querySelector('.jda-b .jda-ok,.jda-b button');if(b&&document.querySelector('#jda,.jda-ov'))b.click()});await att(800);
  e=await E();
  ok(e.L===Lt&&e.h==='#tableau-de-bord','après la visite : l\'adresse de l\'écran ('+e.h+', historique '+Lt+' → '+e.L+', visite '+await p.evaluate(()=>document.documentElement.classList.contains('tu-actif'))+')');
}

// 9. Un rechargement rouvre la section ; un compte neuf passe d'abord par l'onboarding.
await taper('#learning/dictionnaire');
await p.reload();await att(900);
await p.waitForFunction(()=>{const o=document.getElementById('boot-overlay');return !o||o.classList.contains('hidden')},null,{timeout:16000}).catch(()=>{});
e=await E();ok(e.h==='#learning/dictionnaire'&&e.t===SEO,'rechargé, avant la connexion : l\'adresse attend ('+e.h+')');
await connecter();e=await E();
ok(e.v==='view-learning'&&e.h==='#learning/dictionnaire'&&await p.evaluate(()=>LRN.onglet)==='dico','rechargé : Learning rouvre le dictionnaire ('+e.h+')');
await menu('[data-view="stats"]');await retour();e=await E();
ok(e.h==='#learning/dictionnaire','après un rechargement, le retour marche encore ('+e.h+')');
// Un rechargement sur un onglet du Pass le retrouve.
await taper('#communaute/minotor-pass/coffres');
await p.reload();await att(900);
await p.waitForFunction(()=>{const o=document.getElementById('boot-overlay');return !o||o.classList.contains('hidden')},null,{timeout:16000}).catch(()=>{});
await connecter();await att(900);e=await E();
ok(e.v==='view-commu'&&e.h==='#communaute/minotor-pass/coffres'&&await p.evaluate(()=>soc.onglet==='pass'&&PSU.onglet==='coffres'&&!!document.querySelector('#ps-s-coffres[aria-selected="true"]')),'rechargé : le Pass rouvre ses coffres ('+e.h+')');
// …et le marché des traders, sur sa page.
if(await p.evaluate(()=>typeof psmPage==='function')){
  await taper('#communaute/minotor-pass/agora/marche');
  await p.reload();await att(900);
  await p.waitForFunction(()=>{const o=document.getElementById('boot-overlay');return !o||o.classList.contains('hidden')},null,{timeout:16000}).catch(()=>{});
  await connecter();await att(900);e=await E();
  ok(e.v==='view-commu'&&e.h==='#communaute/minotor-pass/agora/marche'&&await p.evaluate(()=>soc.onglet==='pass'&&PSU.onglet==='agora'&&PSU.ag2==='marche'&&!!document.querySelector('#psm-t-marche[aria-selected="true"]')),'rechargé : le Pass rouvre le marché des traders ('+e.h+')');
}
await taper('#statistiques');
await p.reload();await att(900);
await p.waitForFunction(()=>{const o=document.getElementById('boot-overlay');return !o||o.classList.contains('hidden')},null,{timeout:16000}).catch(()=>{});
await connecter(false);
e=await E();
ok(await p.evaluate(()=>document.documentElement.classList.contains('ob-actif'))&&e.v!=='view-stats','un compte neuf : l\'onboarding d\'abord, pas les Statistiques ('+e.v+')');

ok(natives===0,'aucune boîte native');
ok(!errs.length,'aucune erreur de la page'+(errs.length?' : '+errs.slice(0,4).join(' | '):''));
await fin();
