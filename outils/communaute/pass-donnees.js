/* ══════════════════════════════════════════════════════════════════════
   LE PASS DE LA COMMUNAUTÉ : LE MOTEUR (outils/communaute/pass-donnees.js, préfixe ps, état PS)
   Demande de l'utilisateur, 23 octobre 2026 (captures du Prop Pass de Lucid à l'appui) : « gamifier l'espace communauté
   comme l'a fait Lucid avec Prop Pass… l'espace communauté ultime, à mi-chemin entre Instagram, Strava et Lucid ;
   n'enlève rien, améliore, innove ».
   Mythologie × trading × futur (30 octobre 2026) : l'an 3000, la Bourse est un labyrinthe quantique, les dieux de
   l'Olympe y tradent et le Minotaure en est le taureau. Les noms ont changé, le design et les identifiants non
   (g = l'alpha, l'ancienne Gloire ; dr = les Mint’or, les anciennes drachmes).
   · La saison (PS_SAISONS : trois mois — la première, « Le Labyrinthe quantique », du 1er octobre 2026 au
     31 janvier 2027 : ce que tes données disent d'octobre compte déjà) ; l'alpha de la saison fait le niveau (1 à 100 : le niveau n demande 120 + 8n d'alpha de plus) et
     la ligue (Bronze, Argent, Or, Orichalque, Adamant, Minotaure).
   · L'alpha récompense d'abord les habitudes (depuis le 7 novembre 2026, le tableau des tâches compte aussi le trading et les
     payouts des comptes réels, à la demande de l'utilisateur ; jamais un montant affiché). Avant :
     de positions. Ce que Minotor lit dans tes données (le bilan de Discipline, une journée parfaite, l'équation posée, une
     séance notée et commentée, une séance vérifiée, un payout certifié, un challenge validé — comptes réels) et ce que tu
     fais dans la Communauté (publier, commenter, liker, noter, voter, suivre, taguer ; les likes et les abonnés reçus), avec
     un plafond par jour (PS_SRC). Les Mint’or, la monnaie du Pass, viennent des récompenses ; ils achètent des coffres et
     des objets à la Néo-Agora.
   · La piste de la saison a deux voies : la voie du trader (chaque niveau) et la voie d'Ariane, dont chaque récompense
     demande des bilans de Discipline dans la saison (le fil d'Ariane : 60 % du niveau, arrondi au-dessus).
   · Les défis (trois du jour, trois de la semaine, le défi du mois, les premiers pas), les succès (des échelles de cinq
     paliers, sur toute ton histoire), les coffres (Hermès, Ploutos, Midas, Minotaure, aux chances dites), la Néo-Agora (sa vitrine change chaque jour à
     minuit, heure de Paris), le trésor (cadres, bannières, titres, citations, habillages de certificat : pass-cosmetiques.js).
   · Les travaux de la saison (douze, et le treizième), les insignes du Classement de l'alpha (une place tenue à la fin d'une
     semaine, d'un mois, d'une saison ; la relique de la ligue), la fin de saison : rien ne se perd (psFinale).
   Les données : users/{uid}.pass, écrit seul (jdSauverChamps) ; public/{uid}.pass (psPublic : le niveau, l'alpha de la
   saison, du mois, de la semaine et du jour, la ligue, ce qui est porté) pour le Classement et les autres traders.
   ══════════════════════════════════════════════════════════════════════ */
var PS={ver:0,memo:null,memoT:0,tS:0,tP:0,pubie:null,vus:{},ouvert:null,dem:false};

/* ═══ LA SAISON ═══ */
var PS_SAISONS=[
  {id:'S1',n:1,nom:'Le Labyrinthe quantique',de:'2026-10-01',a:'2027-01-31',mot:'Labyrinthe'},
  {id:'S2',n:2,nom:'Opération Toison d’or',de:'2027-02-01',a:'2027-04-30',mot:'Toison'},
  {id:'S3',n:3,nom:'L’Odyssée orbitale',de:'2027-05-01',a:'2027-07-31',mot:'Odyssée'},
  {id:'S4',n:4,nom:'Olympe Exchange',de:'2027-08-01',a:'2027-10-31',mot:'Olympe'}
];
// La septième s'appelait « L'Oracle de Delphes » : renommée le 7 novembre 2026, l'Oracle de Delphes étant devenu celui de chaque jour.
var PS_SAISONS_NOMS=['Les Douze Travaux','Argo Prime','La Pythie quantique','Cnossos 3000'];
function psPad(n){return (n<10?'0':'')+n}
function psIso(x){return x.getFullYear()+'-'+psPad(x.getMonth()+1)+'-'+psPad(x.getDate())}
function psDec(iso,n){var x=new Date(iso+'T12:00:00');x.setDate(x.getDate()+n);return psIso(x)}
function psAuj(){return typeof todayISO==='function'?todayISO():psIso(new Date())}
function psLundi(iso){var x=new Date(iso+'T12:00:00');x.setDate(x.getDate()-((x.getDay()+6)%7));return psIso(x)}
function psEcart(a,b){return Math.round((new Date(b+'T12:00:00')-new Date(a+'T12:00:00'))/864e5)}
// La saison d'un jour ; au-delà des quatre premières, une saison tous les trois mois (le mois qui suit la dernière).
function psSaison(iso){
  iso=iso||psAuj();
  if(iso<PS_SAISONS[0].de)return PS_SAISONS[0];
  for(var i=0;i<PS_SAISONS.length;i++)if(iso>=PS_SAISONS[i].de&&iso<=PS_SAISONS[i].a)return PS_SAISONS[i];
  var der=PS_SAISONS[PS_SAISONS.length-1], de=psDec(der.a,1), n=der.n+1;
  for(var k=0;k<200;k++){
    var x=new Date(de+'T12:00:00');x.setMonth(x.getMonth()+3);x.setDate(0);var a=psIso(x);
    if(iso<=a)return {id:'S'+n,n:n,nom:PS_SAISONS_NOMS[(n-5)%PS_SAISONS_NOMS.length],de:de,a:a,mot:'Saison '+n};
    de=psDec(a,1);n++;
  }
  return der;
}
function psJoursRestants(S){return Math.max(0,psEcart(psAuj(),(S||psSaison()).a)+1)}
// Une saison par son identifiant (« S1 », « S7 ») : les quatre premières, puis une tous les trois mois.
function psSaisonId(id){
  if(typeof id!=='string'||!/^S\d{1,4}$/.test(id))return null;
  for(var i=0;i<PS_SAISONS.length;i++)if(PS_SAISONS[i].id===id)return PS_SAISONS[i];
  var s=PS_SAISONS[PS_SAISONS.length-1];
  for(var k=0;k<400&&s;k++){if(s.id===id)return s;var x=psSaison(psDec(s.a,1));if(!x||x.id===s.id)return null;s=x}
  return null;
}

/* ═══ LES NIVEAUX ET LES LIGUES ═══ */
var PS_NMAX=100;
// L'alpha qu'il faut pour atteindre le niveau n (le niveau 1 dès 0) : le passage du niveau k au suivant coûte 120 + 8k.
function psSeuil(n){n=Math.max(1,Math.min(PS_NMAX,n|0));return 120*(n-1)+4*(n-1)*n}
function psNiveau(g){
  g=Math.max(0,Math.round(Number(g)||0));
  var n=1;while(n<PS_NMAX&&g>=psSeuil(n+1))n++;
  var de=psSeuil(n), a=n<PS_NMAX?psSeuil(n+1):de;
  return {n:n,g:g,de:de,a:a,p:n<PS_NMAX?Math.max(0,Math.min(1,(g-de)/(a-de))):1,reste:Math.max(0,a-g),max:n>=PS_NMAX};
}
var PS_LIGUES=[
  {id:'bronze',nom:'Bronze',de:1,c:'#C98A55'},
  {id:'argent',nom:'Argent',de:10,c:'#C7CCD6'},
  {id:'or',nom:'Or',de:25,c:'#E7C25A'},
  {id:'platine',nom:'Orichalque',de:45,c:'#A9C9D9'},
  {id:'diamant',nom:'Adamant',de:65,c:'#8AB4FF'},
  {id:'minotaure',nom:'Minotaure',de:85,c:'#FF4FB0'}
];
function psLigue(n){n=n|0;var L=PS_LIGUES[0];PS_LIGUES.forEach(function(x){if(n>=x.de)L=x});return L}
function psLigueSuiv(n){var L=psLigue(n),i=PS_LIGUES.indexOf(L);return PS_LIGUES[i+1]||null}

/* ═══ LES SOURCES DE L'ALPHA ═══
   g : l'alpha par unité, max : le plafond du jour (en alpha). Les sept premières sont lues dans tes données (comptes
   réels), les autres comptées quand tu les fais (users/{uid}.pass.j[jour]) ; b = les bonus des défis et des succès. */
var PS_SRC={
  vis:{l:'Visite du jour',g:20,max:20,ic:'soleil'},
  dsc:{l:'Bilan de Discipline',g:40,max:40,ic:'discipline'},
  dp:{l:'Journée parfaite',g:30,max:30,ic:'etoile'},
  eq:{l:'Équation du risque posée',g:30,max:30,ic:'equation'},
  jr:{l:'Séance notée et commentée',g:30,max:30,ic:'journal'},
  sv:{l:'Séance vérifiée',g:25,max:25,ic:'verifie'},
  pay:{l:'Payout certifié',g:300,max:1e9,ic:'payout'},
  chal:{l:'Challenge validé',g:250,max:1e9,ic:'chal'},
  pub:{l:'Publication',g:40,max:120,ic:'plume'},
  com:{l:'Commentaire',g:10,max:80,ic:'bulle'},
  lk:{l:'Like donné',g:2,max:50,ic:'coeur'},
  nt:{l:'Séance d’un trader notée',g:5,max:25,ic:'etoile'},
  sd:{l:'Vote à un sondage',g:5,max:25,ic:'sondage'},
  suiv:{l:'Nouveau trader suivi',g:10,max:30,ic:'suivre'},
  tag:{l:'Trader tagué',g:5,max:15,ic:'arobase'},
  lr:{l:'Like reçu',g:3,max:150,ic:'coeur'},
  ab:{l:'Nouvel abonné',g:15,max:60,ic:'abonne'},
  // 7 novembre 2026 : Learning et l'Oracle, les revues, les salles de marché, les défis entre amis, la salle des traders
  lec:{l:'Leçon de Learning lue',g:20,max:40,ic:'livre'},
  orc:{l:'Bonne réponse à l’Oracle de Delphes',g:15,max:45,ic:'oracle'},
  rvA:{l:'Revue de séance annotée',g:10,max:30,ic:'bulle'},
  sal:{l:'Salle de marché',g:10,max:20,ic:'salle'},
  sdt:{l:'Message dans la salle des traders',g:5,max:10,ic:'bulle'},
  dfa:{l:'Défi entre amis relevé',g:20,max:20,ic:'defis'},
  b:{l:'Défis et succès',g:1,max:1e9,ic:'trophee'},
  tk:{l:'Tâches et quêtes',g:1,max:1e9,ic:'defis'}
};
var PS_SRC_DONNEES=['dsc','dp','eq','jr','sv','pay','chal','lec'];
/* La séance vérifiée (sv), le premier pas « Relie un compte à Tradovate » (pp-tvx) et le succès « L'œil d'Argus » (verif)
   viennent de la synchro, qui n'est qu'au compte de Hichem (tvvVoir, outils/tradovate/verifiee.js ; 31 octobre 2026) : pour
   un autre membre, ils ne se montrent ni ne se comptent. */
function psSynchro(){return typeof tvvVoir==='function'&&tvvVoir()}
var PS_SYNCHRO={sv:1,'pp-tvx':1,verif:1};

/* ═══ LA RARETÉ ET LES COFFRES ═══ */
var PS_RARE={
  commun:{nom:'Mortel',c:'#A1A1A6',prix:250,rang:1},
  peucommun:{nom:'Héroïque',c:'#C98A55',prix:600,rang:2},
  rare:{nom:'Titan',c:'#3A9BFF',prix:1500,rang:3},
  epique:{nom:'Olympien',c:'#BF5AF2',prix:4000,rang:4},
  legendaire:{nom:'Divin',c:'#FFC93C',prix:10000,rang:5},
  mythique:{nom:'Primordial',c:'#FF4FB0',prix:20000,rang:6}
};
var PS_COFFRES={
  bronze:{id:'bronze',nom:'Coffre d’Hermès',prix:300,tir:{commun:70,peucommun:25,rare:5}},
  argent:{id:'argent',nom:'Coffre de Ploutos',prix:800,tir:{commun:35,peucommun:40,rare:20,epique:5}},
  or:{id:'or',nom:'Coffre de Midas',prix:2000,tir:{peucommun:30,rare:45,epique:20,legendaire:5}},
  minotaure:{id:'minotaure',nom:'Coffre du Minotaure',prix:5000,tir:{rare:40,epique:40,legendaire:18,mythique:2}}
};
var PS_COFFRES_ORDRE=['bronze','argent','or','minotaure'];
// Un objet qu'on a déjà : il se change en Mint’or (40 % de son prix).
function psRemb(id){var o=psObjet(id),r=o&&PS_RARE[o.r];return r?Math.round(r.prix*.4/10)*10:0}
// Un objet du catalogue (seulement ses propres clés : « constructor » ou « __proto__ », lus dans un document d'un autre, ne sont pas des objets).
function psObjet(id){return typeof PS_OBJ!=='undefined'&&typeof id==='string'&&Object.prototype.hasOwnProperty.call(PS_OBJ,id)?PS_OBJ[id]:null}
/* Les ambiances (m-…) ont quitté le Pass le 8 novembre 2026 (« Enlève les ambiances, ça sert à rien ») : celles qu'un trader possède
   restent dans son trésor (P.inv) sans rien faire — ni montrées, ni comptées, ni vendues —, celle qu'il portait (eq.m) s'efface
   (psEtat) ; une annonce au marché des traders revient à son vendeur comme une annonce retirée (psmCourse) ; rien n'est remboursé. */
function psRetire(id){return typeof id==='string'&&/^m-[a-z0-9-]{1,40}$/.test(id)&&!psObjet(id)}

/* ═══ L'ÉTAT : users/{uid}.pass ═══
   {v, j:{jour:{source:nombre}}, jk:{iso, k:[clés du jour déjà comptées]}, tot:{source:nombre depuis le début}, dr (Mint’or),
   inv:{objet:1}, eq:{c,b,t,q,k, a,p (avatar, typographie), in:[insignes portés], ch:[quatre chiffres]} (eq.m, l'ambiance, retirée),
   co:{coffre:nombre}, rec:{saison:{a:[niveaux], b:[niveaux]}}, def:{j,s,m,pp}, suc:{id:palier},
   f:[traders suivis déjà comptés], ab:[abonnés déjà comptés], tx:[mouvements], vu:{s, n}, hist:{saison:{n,g,l,f,r,nb}},
   mk:{annonce:trace} et mkVu:{} (le marché des traders), cles:{code:ms} (les clés secrètes), sai:{saison:{dj,ds,dm,sw,co,mk,tr,
   fin}} (les compteurs de la saison, ses travaux réclamés, son bilan de fin de saison), ins:{insigne:ms} et insVu:{w,m,s} (les
   insignes du Classement et les périodes déjà jugées)}.
   Une clé qu'on ne connaît pas n'est jamais effacée (un appareil plus récent a pu l'écrire). */
var PS_DEPART={inv:['c-verre','b-nuit','t-apprenti','q-plan','k-labyrinthe'],dr:200,co:{bronze:1}};
// Les objets de départ de la version 2 (un avatar, une typographie), donnés une fois à chacun, jamais portés d'office. L'ambiance de
// départ (m-olympe) en est partie avec les autres le 8 novembre 2026 : ceux qui l'ont reçue la gardent dans leur trésor, sans effet.
var PS_DEPART2=['a-taureau','p-systeme'];
function psEtat(d){
  d=d||(typeof getUserData==='function'&&getUserData());
  if(!d)return null;
  var P=d.pass&&typeof d.pass==='object'&&!Array.isArray(d.pass)?d.pass:null;
  if(!P){
    P=d.pass={v:1,j:{},tot:{},dr:PS_DEPART.dr,inv:{},eq:{k:'k-labyrinthe'},co:Object.assign({},PS_DEPART.co),rec:{},def:{},suc:{},f:[],ab:[],tx:[],vu:{}};
    PS_DEPART.inv.forEach(function(id){P.inv[id]=1});
    P.tx.unshift({ts:Date.now(),k:'bienvenue',l:'Bienvenue dans le Minotor Pass',dr:PS_DEPART.dr,co:'bronze'});
    P.neuf=1;
    // Un Pass neuf naît en version 2 : ses objets de départ sont déjà dans le cadeau de bienvenue.
    if(psDepart2Prets()){PS_DEPART2.forEach(function(id){P.inv[id]=1});P.v=2}
  }
  ['j','tot','inv','eq','co','rec','def','suc','vu','hist','mk','mkVu','cles','sai','ins','insVu'].forEach(function(k){if(!P[k]||typeof P[k]!=='object'||Array.isArray(P[k]))P[k]={}});
  ['f','ab','tx'].forEach(function(k){if(!Array.isArray(P[k]))P[k]=[]});
  if(typeof P.dr!=='number'||!isFinite(P.dr))P.dr=0;
  // l'ambiance portée (retirée) ne teint plus rien : effacée ici, en mémoire, elle part à la prochaine écriture normale du Pass
  if(Object.prototype.hasOwnProperty.call(P.eq,'m'))delete P.eq.m;
  if(!(Number(P.v)>=2))psDepartV2(P);
  return P;
}
// Les objets de départ de la version 2 existent-ils déjà dans le catalogue (le lot des avatars et des typographies) ?
function psDepart2Prets(){return PS_DEPART2.every(function(id){return !!psObjet(id)})}
/* La version 2 du Pass : une seule fois, les objets de départ qui manquent (rien de porté d'office), un mouvement au Grand
   Livre, P.v = 2. Tant que le catalogue ne les connaît pas, rien ne se donne et la version attend (jamais un objet inconnu). */
function psDepartV2(P){
  if(!P||Number(P.v)>=2||!psDepart2Prets())return false;
  var don=PS_DEPART2.filter(function(id){return !P.inv[id]});
  don.forEach(function(id){P.inv[id]=1});
  if(don.length)psTx(P,{k:'depart2',l:'De nouveaux objets de départ : un avatar, une typographie'});
  P.v=2;
  if(psPeut())psSauver();
  return true;
}
/* Les compteurs de la saison (users/{uid}.pass.sai[saison]) : défis du jour (dj), de la semaine (ds), du mois (dm), semaines aux
   trois défis (sw), coffres ouverts (co), échanges au marché (mk), travaux réclamés (tr). */
function psSai(P,S){
  S=S||psSaison();if(!P)return null;
  if(!P.sai||typeof P.sai!=='object'||Array.isArray(P.sai))P.sai={};
  var x=P.sai[S.id];if(!x||typeof x!=='object'||Array.isArray(x))x=P.sai[S.id]={};
  ['dj','ds','dm','sw','co','mk'].forEach(function(k){if(typeof x[k]!=='number'||!isFinite(x[k])||x[k]<0)x[k]=0});
  if(!Array.isArray(x.tr))x.tr=[];
  return x;
}
/* Posséder un objet : dans le trésor, ou déposé au marché des traders (une annonce en route ou ouverte : il revient si elle ne se
   vend pas). Un doublon se compte ainsi partout (un coffre, la Néo-Agora, une récompense). */
function psPossede(P,id){
  if(!P||typeof id!=='string'||!id)return false;
  if(P.inv&&Object.prototype.hasOwnProperty.call(P.inv,id)&&P.inv[id])return true;
  var M=P.mk;if(!M||typeof M!=='object')return false;
  for(var k in M){if(!Object.prototype.hasOwnProperty.call(M,k))continue;var m=M[k];
    if(m&&typeof m==='object'&&m.k==='v'&&m.o===id&&(m.e==='envoi'||m.e==='ouvert'))return true}
  return false;
}
// Le nombre d'objets possédés (le trésor et ce qui est déposé au marché), chacun une fois.
function psNbObjets(P){
  if(!P)return 0;
  var vu={}, n=0;
  Object.keys(P.inv||{}).forEach(function(id){if(P.inv[id]&&!vu[id]&&!psRetire(id)){vu[id]=1;n++}});
  var M=P.mk&&typeof P.mk==='object'?P.mk:{};
  Object.keys(M).forEach(function(k){var m=M[k];if(m&&m.k==='v'&&typeof m.o==='string'&&(m.e==='envoi'||m.e==='ouvert')&&!vu[m.o]&&!psRetire(m.o)){vu[m.o]=1;n++}});
  return n;
}
function psPeut(){return !!(typeof currentUser!=='undefined'&&currentUser&&typeof getUserData==='function'&&getUserData()&&!(typeof adminVueActive==='function'&&adminVueActive()))}
// L'écriture : seulement le champ pass (comme les notifications), 1,2 s après le dernier geste.
function psSauver(){
  clearTimeout(PS.tS);
  PS.tS=setTimeout(psSauverVite,1200);
}
/* L'écriture tout de suite (un dépôt au marché, une clé secrète : ce qui doit partir avant le geste suivant) : la même que
   psSauver, sans attendre ; celle qui attendait n'a plus lieu d'être. Rend true quand une écriture est partie. */
function psSauverVite(){
  clearTimeout(PS.tS);PS.tS=0;
  var d=typeof getUserData==='function'&&getUserData();if(!d||!d.pass||!psPeut())return false;
  if(typeof jdSauverChamps==='function'&&jdSauverChamps(d,{pass:d.pass}))return true;
  window.jdSauverMuet=1;try{saveUserData(d)}catch(e){}finally{window.jdSauverMuet=0}
  return true;
}
/* Le Grand Livre : les 60 derniers mouvements, plus les lignes des fins de saison au-delà (12 au plus) — leur « Revoir le bilan »
   est le seul chemin vers la feuille de fin de saison et son image, il ne s'en va pas avec les mouvements suivants. */
function psTx(P,o){o.ts=o.ts||Date.now();P.tx.unshift(o);
  if(P.tx.length>60){var f=0;P.tx=P.tx.filter(function(t,i){return i<60||(!!t&&t.k==='fin'&&++f<=12)})}}
// Après un changement : le calcul se refait, l'écriture part, le Pass et sa pastille se redessinent, la publication suit.
function psChange(sans){
  PS.ver++;PS.memo=null;
  psSauver();
  if(!sans){try{psVerifierNiveau()}catch(e){console.error('pass :',e)}}
  try{if(typeof psMajVue==='function')psMajVue()}catch(e){console.error('pass, vue :',e)}
  psPublierBientot();
  if(!PS.autoEnCours&&typeof psTachesBientot==='function')psTachesBientot();
}

/* ═══ CE QUE MINOTOR LIT DANS TES DONNÉES ═══
   jour par jour : le bilan de Discipline (dsc) et la journée parfaite (dp), l'équation posée (eq), une séance notée et
   commentée (jr), une séance vérifiée (sv), les payouts certifiés (pay) et les challenges validés (chal) — ces quatre-là
   sur les comptes réels ; et sur toute l'histoire, de quoi faire les succès. Gardé tant que rien n'a changé. */
function psReel(d){
  var A={};Object.keys((d&&d.accounts)||{}).forEach(function(k){var a=d.accounts[k];if(a&&!(typeof estDemo==='function'&&estDemo(a)))A[k]=a});
  return A;
}
/* Le trading de chaque jour de Paris sur les comptes réels A : les trades des relevés (tv.trades, un trade une fois), sinon les
   séances saisies (hors swing). {jour: {n, w, l, sw, sl, net, pk (le plus haut du P&L cumulé de la séance), fin, mic, j}}. */
var PS_MICRO=/^M(NQ|ES|YM|2K|GC|CL|BT|ET|6[ABCEJ]|HG|SI)$/;
function psLireTrading(A,auj){
  var out={}, re=/^\d{4}-\d{2}-\d{2}$/, jr=function(iso){return out[iso]=out[iso]||{n:0,w:0,l:0,sw:0,sl:0,net:0,pk:0,fin:0,mic:0,j:0,_t:[]}};
  Object.keys(A||{}).forEach(function(k){var a=A[k];if(!a)return;var vus={}, jt={};
    // ses trades (les relevés des deux phases), puis ses séances saisies les jours où ce compte n'a pas de relevé
    ['challenge','funded'].forEach(function(ph){var L=a[ph]&&a[ph].tv&&a[ph].tv.trades;if(!Array.isArray(L))return;
      L.forEach(function(t){
        if(!t)return;if(t.id){if(vus[t.id])return;vus[t.id]=1}
        var P=typeof dsvParis==='function'?dsvParis(String(t.date||''),t.t0):null, iso=P&&P.d?P.d:String(t.date||'').slice(0,10);
        if(!re.test(iso)||iso>auj)return;
        var v=Number(t.net!=null?t.net:t.brut)||0, T=jr(iso);jt[iso]=1;T.n++;T.j=1;T.net+=v;if(v>0){T.w++;T.sw+=v}else if(v<0){T.l++;T.sl-=v}
        if(PS_MICRO.test(String(t.racine||t.sym||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,3)))T.mic=1;
        T._t.push([P&&isFinite(P.s)?P.s:0,v]);
      })});
    ['challenge','funded'].forEach(function(ph){((a[ph]&&a[ph].days)||[]).forEach(function(x){
      if(!x||x.sw)return;var iso=String(x.date||'').slice(0,10);if(!re.test(iso)||iso>auj||jt[iso])return;
      var pl=parseFloat(x.pl)||0;if(!pl&&!x.status&&!(Number(x.score)>0))return;
      var T=jr(iso);T.j=1;T.net+=pl;
    })});
  });
  Object.keys(out).forEach(function(iso){var T=out[iso];
    if(T._t.length){T._t.sort(function(x,y){return x[0]-y[0]});var c=0;T._t.forEach(function(z){c+=z[1];if(c>T.pk)T.pk=c});T.fin=c}
    delete T._t});
  return out;
}
function psDonnees(d){
  d=d||getUserData()||{};
  var auj=psAuj(), sig=PS.ver+'|'+auj;
  if(PS.don&&PS.donSig===sig&&PS.donD===d&&Date.now()-PS.donT<15000)return PS.don;
  var J={}, vie={fil:0,parfait:0,oracle:0,journal:0,verif:0,payout:0,chal:0};
  var mk=function(iso){return J[iso]=J[iso]||{}};
  // La Discipline : chaque bilan (toute l'histoire), le jour parfait.
  try{
    var R=(d.risk&&d.risk.days)||{};
    Object.keys(R).forEach(function(iso){
      if(iso>auj||typeof dscScoreDe!=='function')return;
      var s=dscScoreDe(iso);
      if(typeof dscTenu==='function'&&dscTenu(s)){mk(iso).dsc=1;vie.fil++;if(typeof dscParfait==='function'&&dscParfait(s)){J[iso].dp=1;vie.parfait++}}
    });
  }catch(e){}
  // L'équation du risque posée.
  Object.keys(d.rituals||{}).forEach(function(iso){var r=d.rituals[iso];if(r&&r.posee&&iso<=auj){mk(iso).eq=1;vie.oracle++}});
  // Une séance notée et commentée (une note sur 10 et des notes, ou un vocal) ; une fois par jour.
  var A=psReel(d);
  Object.keys(A).forEach(function(k){
    ['challenge','funded'].forEach(function(ph){
      ((A[k][ph]&&A[k][ph].days)||[]).forEach(function(x){
        var iso=String((x&&x.date)||'').slice(0,10);if(!iso||iso>auj||(J[iso]&&J[iso].jr))return;
        if(Number(x.score)>0&&(String(x.notes||'').trim()||(Array.isArray(x.vocaux)&&x.vocaux.length))){mk(iso).jr=1;vie.journal++}
      });
    });
  });
  // Les séances vérifiées (les trades viennent de Tradovate, par la synchro) : un jour compte une fois.
  try{if(typeof tvvJours==='function'){var V=tvvJours({accounts:A});Object.keys(V).forEach(function(iso){if(iso<=auj&&V[iso]>0){mk(iso).sv=1;vie.verif++}})}}catch(e){}
  // Les payouts certifiés (le certificat de la prop firm est au coffre-fort).
  try{
    var C=typeof cmCertifies==='function'?cmCertifies(d):{};
    ((d.accounting&&d.accounting.payouts)||[]).forEach(function(r){
      if(!r||!C[r.id]||!(Number(r.amount)>0))return;var iso=String(r.date||'').slice(0,10);if(!iso||iso>auj)return;
      var x=mk(iso);x.pay=(x.pay||0)+1;vie.payout++;
    });
  }catch(e){}
  // Les challenges validés, comptes réels, au jour de leur validation.
  Object.keys(A).forEach(function(k){var a=A[k];if(a&&a.state==='passed'&&a.passedAt){var iso=String(a.passedAt).slice(0,10);if(iso<=auj){var x=mk(iso);x.chal=(x.chal||0)+1;vie.chal++}}});
  /* 7 novembre 2026 — ce que lit le tableau des tâches, comptes réels seulement (psReel : jamais la démo) :
     · les leçons de Learning lues (lec), au jour de leur lecture ;
     · le trading du jour (psLireTrading) : trd (un jour tradé), tn (les allers-retours), mic (un micro), wl (plus de gagnants que de
       perdants, 2 trades au moins), avg (la perte moyenne sous le gain moyen, 2 trades au moins), half (la moitié du plus haut de la
       séance gardée), pos (une journée positive) — et, à part, D.tk[jour] = {n, w, l, sw, sl, net, j} pour les mesures de la semaine.
       Ces nombres ne quittent jamais l'appareil et ne s'affichent jamais : seulement « fait » ou « pas encore » ;
     · les payouts reçus (po, la comptabilité ; certifiés ou non), les comptes financés ouverts (fa), les comptes passés en Live (lv). */
  try{var LR=(d.apprendre&&d.apprendre.lecons)||{};Object.keys(LR).forEach(function(id){var lu=String((LR[id]&&LR[id].lu)||'').slice(0,10);if(/^\d{4}-\d{2}-\d{2}$/.test(lu)&&lu<=auj){var x=mk(lu);x.lec=(x.lec||0)+1;vie.lecons=(vie.lecons||0)+1}})}catch(e){}
  var TK={};
  try{TK=psLireTrading(A,auj);Object.keys(TK).forEach(function(iso){var T=TK[iso], x=mk(iso);
    if(T.j)x.trd=1;if(T.n)x.tn=T.n;if(T.mic)x.mic=1;if(T.n>=2&&T.w>T.l)x.wl=1;
    if(T.n>=2&&T.w>=1&&(T.l===0||T.sw/T.w>T.sl/T.l))x.avg=1;if(T.pk>0&&T.fin>=T.pk*.5)x.half=1;if(T.j&&T.net>0)x.pos=1})}catch(e){console.error('pass, trading :',e)}
  try{var Ar=d.accounts||{};((d.accounting&&d.accounting.payouts)||[]).forEach(function(r){
      if(!r||!(Number(r.amount)>0)||r.attente)return;var ac=r.account&&Ar[r.account];if(ac&&typeof estDemo==='function'&&estDemo(ac))return;
      var iso=String(r.date||'').slice(0,10);if(!/^\d{4}-\d{2}-\d{2}$/.test(iso)||iso>auj)return;var x=mk(iso);x.po=(x.po||0)+1});
    Object.keys(A).forEach(function(k){var a=A[k];if(!a)return;
      var c=String(a.createdAt||'').slice(0,10);if((a.phase||'')==='funded'&&/^\d{4}-\d{2}-\d{2}$/.test(c)&&c<=auj){var x=mk(c);x.fa=(x.fa||0)+1}
      if(typeof estLive==='function'&&estLive(a)){var l=String(a.liveAt||a.createdAt||'').slice(0,10);if(/^\d{4}-\d{2}-\d{2}$/.test(l)&&l<=auj){var y=mk(l);y.lv=(y.lv||0)+1}}})}catch(e){}
  // arr : un jour tradé de la semaine en cours où ta règle d'arrêt de la Discipline est tenue (la mesure des défis entre amis,
  // dfJour de defis.js : comptes réels, jamais la démo). Seulement la semaine en cours : la tâche ne regarde qu'elle.
  try{if(typeof dfJour==='function'){for(var ia=psLundi(auj);ia<=auj;ia=psDec(ia,1)){var oa=dfJour(ia);if(oa&&oa.tr&&oa.arret==='ok')mk(ia).arr=1}}}catch(e){}
  PS.don={jours:J,vie:vie,tk:TK};PS.donSig=sig;PS.donD=d;PS.donT=Date.now();
  return PS.don;
}

/* ═══ LE CALCUL : l'alpha de la saison, jour par jour ═══ */
function psGloireJour(J,X){
  var det={}, g=0;
  Object.keys(PS_SRC).forEach(function(k){
    var S=PS_SRC[k], n=(Number(X&&X[k])||0)+(Number(J&&J[k])||0);if(!n)return;
    var v=k==='b'?n:Math.min(n*S.g,S.max);if(!v)return;det[k]={n:n,g:v};g+=v;
  });
  return {g:g,det:det};
}
function psCalc(){
  var d=typeof getUserData==='function'&&getUserData();if(!d)return null;
  var auj=psAuj();
  if(PS.memo&&PS.memo.ver===PS.ver&&PS.memo.auj===auj&&PS.memo.d===d&&Date.now()-PS.memoT<15000)return PS.memo;
  var P=psEtat(d), S=psSaison(auj);
  // Une saison s'est refermée depuis ta dernière visite : avant tout autre calcul de la nouvelle, ce qui restait à réclamer de
  // l'ancienne t'est remis (psFinale) — rien ne se perd.
  var finie=P.vu&&P.vu.s&&P.vu.s!==S.id&&!PS.finEnCours&&psPeut()?psFinaleAuto(P,S):false;
  var D=psDonnees(d), jours={}, g=0, fils=0;
  var lun=psLundi(auj), mois=auj.slice(0,7), gS=0, gM=0, gJ=0, fin=auj<S.a?auj:S.a;
  for(var iso=S.de;iso<=fin;iso=psDec(iso,1)){
    var x=psGloireJour(P.j[iso],D.jours[iso]);
    if(D.jours[iso]&&D.jours[iso].dsc)fils++;
    if(!x.g)continue;
    jours[iso]=x;g+=x.g;
    if(iso>=lun)gS+=x.g;if(iso.slice(0,7)===mois)gM+=x.g;if(iso===auj)gJ=x.g;
  }
  var N=psNiveau(g);
  // la nouvelle saison commence ici : son niveau de départ ne se notifie pas (comme le premier calcul d'une saison)
  if(finie)P.vu={s:S.id,n:N.n,g:g};
  PS.memo={ver:PS.ver,auj:auj,d:d,S:S,P:P,D:D,jours:jours,g:g,N:N,L:psLigue(N.n),fils:fils,
    sem:{k:lun,g:gS},mois:{k:mois,g:gM},jour:{k:auj,g:gJ}};
  PS.memoT=Date.now();
  return PS.memo;
}
/* Une saison entière, jour par jour, comme psCalc (une saison finie : la fin de saison). Ses défis se lisent à son dernier jour
   (jour, sem, mois) ; fin:1 dit que ce n'est pas la saison en cours. */
function psCalcSaison(S,d){
  d=d||(typeof getUserData==='function'&&getUserData());if(!d||!S)return null;
  var P=psEtat(d), D=psDonnees(d), auj=psAuj(), fin=auj<S.a?auj:S.a, jours={}, g=0, fils=0;
  for(var iso=S.de;iso<=fin;iso=psDec(iso,1)){
    var x=psGloireJour(P.j[iso],D.jours[iso]);
    if(D.jours[iso]&&D.jours[iso].dsc)fils++;
    if(!x.g)continue;
    jours[iso]=x;g+=x.g;
  }
  var N=psNiveau(g);
  return {S:S,P:P,D:D,jours:jours,g:g,N:N,L:psLigue(N.n),fils:fils,jour:{k:fin,g:0},sem:{k:psLundi(fin),g:0},mois:{k:fin.slice(0,7),g:0},fin:1};
}
/* L'alpha gagné entre deux jours (compris), sans tenir compte de la saison : la semaine dernière, le mois dernier (les insignes
   du Classement, la publication). Le même calcul que la saison, jour par jour. */
function psAlphaEntre(de,a){
  var d=typeof getUserData==='function'&&getUserData();
  var re=/^\d{4}-\d{2}-\d{2}$/;if(!d||!re.test(de||'')||!re.test(a||'')||a<de)return 0;
  if(psEcart(de,a)>400)de=psDec(a,-400);
  var P=psEtat(d), D=psDonnees(d), g=0;
  for(var iso=de;iso<=a;iso=psDec(iso,1))g+=psGloireJour(P.j[iso],D.jours[iso]).g;
  return g;
}
// Le mois d'avant (« 2026-09 » pour un jour d'octobre) et ses bornes.
function psMoisAvant(iso){var m=psDec((iso||psAuj()).slice(0,7)+'-01',-1).slice(0,7);return {k:m,de:m+'-01',a:psDec(psDec(m+'-01',32).slice(0,7)+'-01',-1)}}

/* ═══ COMPTER CE QUE TU FAIS ═══
   src : la source (PS_SRC) ; cle : un geste qui ne compte qu'une fois dans la journée (liker la même publication, la noter) ;
   n : combien. Le nombre est gardé même au-delà du plafond (les défis et les succès le lisent). */
// Les sources sans alpha propre, comptées pour les tâches et les quêtes (les cartes mémoire révisées, les quiz finis, les jours
// d'Oracle, « Ce jour dans l'histoire », les cartes du Codex gagnées, les boss vaincus, les quêtes finies).
var PS_SRC_LIBRES={mem:1,qz:1,ord:1,his:1,cxg:1,boss:1,qf:1};
function psCompter(src,cle,n){
  if(!psPeut()||!(PS_SRC[src]||PS_SRC_LIBRES[src]))return 0;
  var d=getUserData(), P=psEtat(d), auj=psAuj();n=Number(n)||1;
  if(cle){
    if(!P.jk||P.jk.iso!==auj)P.jk={iso:auj,k:[]};
    if(P.jk.k.indexOf(cle)>=0)return 0;
    P.jk.k.push(cle);if(P.jk.k.length>400)P.jk.k=P.jk.k.slice(-400);
  }
  var avant=psCalc(), J=P.j[auj]=P.j[auj]||{};
  J[src]=(Number(J[src])||0)+n;
  P.tot[src]=(Number(P.tot[src])||0)+n;
  psElaguer(P);
  psChange();
  var apres=psCalc();
  return apres&&avant?apres.g-avant.g:0;
}
// Les jours d'avant la saison ne servent plus à rien : on ne garde que la saison et sa semaine d'avant, et le mois d'avant en
// entier (l'alpha du mois dernier se publie : les insignes du Classement). Une saison finie que la fin de saison n'a pas encore
// refermée (psFinale : ce qui restait à réclamer y est remis) garde tous ses jours : rien ne se perd.
function psElaguer(P){
  var S=psSaison(), lim=psDec(S.de,-7), m=psMoisAvant().de;if(m<lim)lim=m;
  var A=P&&P.vu&&P.vu.s&&P.vu.s!==S.id?psSaisonId(P.vu.s):null;if(A&&A.de<lim)lim=A.de;
  Object.keys(P.j).forEach(function(iso){if(iso<lim)delete P.j[iso]});
}
// La visite du jour (une fois par jour, dès que l'app est ouverte).
function psVisite(){
  if(!psPeut())return;
  var P=psEtat(), auj=psAuj();
  if(!(P.j[auj]&&P.j[auj].vis))psCompter('vis');
}
// L'alpha d'un bonus (un défi, un travail), ajouté au jour (aujourd'hui ; à la fin d'une saison, son dernier jour).
function psBonus(P,g,iso,k){if(!g)return;var j=iso||psAuj(), J=P.j[j]=P.j[j]||{};k=k||'b';J[k]=(Number(J[k])||0)+g}

/* ═══ DONNER, DÉPENSER ═══
   R = {dr, g, co:'or', o:'objet', c:'carte', cx:rareté} : des Mint’or, de l'alpha, un coffre, un objet (déjà à toi : 40 % de son prix),
   une carte du Codex (déjà à toi : des Mint’or).
   o (facultatif) : {jour (le jour de l'alpha), sansTx (pas de ligne au Grand Livre : la fin de saison écrit la sienne), src (la
   source de l'alpha : b les défis et les succès d'avant, tk les tâches et les quêtes)}. */
function psDonner(P,R,lib,k,o){
  if(!R)return {};
  o=o||{};
  var out={};
  if(R.dr){P.dr+=R.dr;out.dr=R.dr}
  if(R.g){psBonus(P,R.g,o.jour,o.src);out.g=R.g}
  if(R.co){P.co[R.co]=(Number(P.co[R.co])||0)+(R.n||1);out.co=R.co}
  if(R.o){
    if(psPossede(P,R.o)){var rb=psRemb(R.o);P.dr+=rb;out.doublon=R.o;out.dr=(out.dr||0)+rb}
    else{P.inv[R.o]=1;out.o=R.o}
  }
  // une carte du Codex (R.c : laquelle ; R.cx : une carte tirée de cette rareté, 1 à 6) — pass-album.js
  if((R.c||R.cx)&&typeof pcdDonner==='function'){var cx=pcdDonner(P,R.c||{r:R.cx},lib,{sansTx:true,jour:o.jour});if(cx){out.carte=cx.id;if(cx.db){out.dr=(out.dr||0)+cx.dr;out.cdb=1}}}
  if(!o.sansTx)psTx(P,{k:k||'rec',l:lib||'Récompense',dr:out.dr||0,g:out.g||0,co:out.co||'',o:out.o||out.doublon||'',db:out.doublon?1:0,c:out.carte||''});
  return out;
}

/* ═══ LA PISTE DE LA SAISON ═══
   Voie du trader (a) : chaque niveau ; voie d'Ariane (b) : la même, plus riche, si tu as fait assez de bilans de
   Discipline dans la saison (psFilRequis). Les objets de la saison n'existent que sur la piste (excl dans le catalogue). */
var PS_PISTE_A={10:{o:'c-ardoise'},20:{o:'q-trade'},25:{o:'b-labyrinthe'},30:{o:'t-hoplite'},40:{o:'c-acier'},50:{o:'c-labyrinthe'},
  60:{o:'q-ego'},70:{o:'b-marbre'},75:{o:'t-maitre'},80:{o:'c-egee'},90:{o:'t-stratege'},100:{o:'c-minotaure'}};
var PS_PISTE_B={10:{o:'c-fil'},20:{co:'minotaure'},30:{o:'b-meandre'},40:{o:'k-pourpre'},50:{o:'t-thesee'},60:{co:'minotaure'},
  70:{o:'b-or'},80:{co:'minotaure'},90:{o:'q-labyrinthe'},100:{o:'b-minotaure'}};
function psFilRequis(n){return Math.ceil(n*.6)}
function psRecompense(n,v){
  if(v==='b'){
    if(PS_PISTE_B[n])return PS_PISTE_B[n];
    if(n%5===0)return {co:'or'};
    if(n%3===0)return {co:'argent'};
    return {dr:Math.round((100+n*4)/10)*10};
  }
  if(PS_PISTE_A[n])return PS_PISTE_A[n];
  if(n===1)return {co:'bronze'};
  if(n%5===0)return {co:'argent'};
  if(n%4===0)return {co:'bronze'};
  return {dr:Math.round((60+n*2)/10)*10};
}
function psRecS(P,S){S=S||psSaison();var r=P.rec[S.id];if(!r||typeof r!=='object')r=P.rec[S.id]={a:[],b:[]};if(!Array.isArray(r.a))r.a=[];if(!Array.isArray(r.b))r.b=[];return r}
// L'état d'une case : verrou (niveau pas atteint), ariane (il manque des bilans), pret (à réclamer), fait.
function psCase(C,n,v){
  var r=psRecS(C.P,C.S);
  if((v==='b'?r.b:r.a).indexOf(n)>=0)return 'fait';
  if(C.N.n<n)return 'verrou';
  if(v==='b'&&C.fils<psFilRequis(n))return 'ariane';
  return 'pret';
}
function psReclamer(n,v,muet){
  if(!psPeut())return null;
  var C=psCalc();if(!C||psCase(C,n,v)!=='pret')return null;
  var r=psRecS(C.P,C.S);(v==='b'?r.b:r.a).push(n);
  var out=psDonner(C.P,psRecompense(n,v),'Niveau '+n+(v==='b'?' · voie d’Ariane':' · voie du trader'),'piste');
  if(!muet)psChange();
  return out;
}

/* ═══ LES DÉFIS : LE TABLEAU DES TÂCHES ═══
   Demande de l'utilisateur, 7 novembre 2026 (une capture de l'« Aura Farm » de Lucid à l'appui, adaptée à Minotor) : un
   tableau de tâches en quatre colonnes — du jour (remise à zéro à minuit, heure de Paris), de la semaine (le lundi), du mois
   (le mois civil), de la saison. Chaque tâche se coche toute seule quand elle est faite (psTachesAuto : « Fait · ajouté à ton
   alpha »), sa récompense en alpha à droite, sa progression quand elle se compte (« 2 / 10 ») ; « la moisson » d'une colonne
   (toutes ses tâches faites) donne un coffre, de l'alpha et une carte du Codex. Les mêmes pour toute la Communauté (tirées du
   jour, de la semaine, du mois par une graine). Ce qui compte, depuis cette demande : la discipline, le trading et le P&L des
   comptes réels (jamais la démo, jamais un montant affiché : « semaine positive », jamais « +$1 200 »), les payouts, Learning et
   l'Oracle, la vie de la Communauté. Les trois défis du jour d'avant, les trois de la semaine et le défi du mois y sont fondus. */
var PS_DEF_HAB=[
  {id:'eq',t:'Pose ton équation du risque',q:1,src:'eq',ic:'equation',aller:'eq'},
  {id:'dsc',t:'Fais ton bilan du soir',q:1,src:'dsc',ic:'discipline',aller:'dsc'},
  {id:'dp',t:'Tiens toutes tes règles aujourd’hui',q:1,src:'dp',ic:'etoile',aller:'dsc',r:{g:50,dr:40}}
];
// Le trading du jour (comptes réels seulement ; des trades au relevé, ou une séance saisie) : jamais un montant à l'écran.
var PS_DEF_TR=[
  {id:'t-mic',t:'Trade au moins une fois en micro',q:1,src:'mic',ic:'chal',aller:'mt',r:{g:40,dr:30}},
  {id:'t-avg',t:'Garde ta perte moyenne sous ton gain moyen (2 trades au moins)',q:1,src:'avg',ic:'stats',aller:'mt',r:{g:50,dr:40}},
  {id:'t-wl',t:'Gagne plus de trades que tu n’en perds (2 au moins)',q:1,src:'wl',ic:'stats',aller:'mt',r:{g:50,dr:40}},
  {id:'t-half',t:'Garde au moins la moitié du plus haut de ta séance',q:1,src:'half',ic:'stats',aller:'mt',r:{g:60,dr:40}}
];
// Apprendre (Learning, le dictionnaire, l'Oracle de Delphes, le Codex).
var PS_DEF_OR={id:'a-or',t:'Consulte l’Oracle de Delphes',q:1,src:'ord',ic:'oracle',aller:'oracle',r:{g:30,dr:30}};
var PS_DEF_APP=[
  {id:'a-lec',t:'Lis une leçon de Learning',q:1,src:'lec',ic:'livre',aller:'lec',r:{g:30,dr:30}},
  {id:'a-mem',t:'Révise dix cartes mémoire',q:10,src:'mem',ic:'livre',aller:'mem',r:{g:30,dr:30}},
  {id:'a-qz',t:'Termine un quiz de Learning',q:1,src:'qz',ic:'livre',aller:'quiz',r:{g:30,dr:30}},
  {id:'a-his',t:'Lis « Ce jour dans l’histoire des marchés »',q:1,src:'his',ic:'calendrier',aller:'histoire',r:{g:20,dr:20}},
  {id:'a-cx',t:'Gagne une carte du Codex',q:1,src:'cxg',ic:'collection',aller:'codex',r:{g:30,dr:30}}
];
// La Communauté (une salle de marché seulement les jours d'annonce forte : si = la condition du jour).
var PS_DEF_SOC=[
  {id:'pub',t:'Publie dans le Fil',q:1,src:'pub',ic:'plume',aller:'pub'},
  {id:'com2',t:'Commente deux publications',q:2,src:'com',ic:'bulle',aller:'fil'},
  {id:'lk5',t:'Like cinq publications',q:5,src:'lk',ic:'coeur',aller:'fil'},
  {id:'nt',t:'Note la séance d’un trader',q:1,src:'nt',ic:'etoile',aller:'fil'},
  {id:'sd',t:'Vote à un sondage',q:1,src:'sd',ic:'sondage',aller:'fil'},
  {id:'suiv',t:'Suis un nouveau trader',q:1,src:'suiv',ic:'suivre',aller:'explorer'},
  {id:'tag',t:'Tague un trader avec @',q:1,src:'tag',ic:'arobase',aller:'fil'},
  {id:'rv',t:'Annote une revue de séance',q:1,src:'rvA',ic:'bulle',aller:'revues'},
  {id:'sdt',t:'Écris dans la salle des traders',q:1,src:'sdt',ic:'bulle',aller:'traders'},
  {id:'sal',t:'Entre dans une salle de marché',q:1,src:'sal',ic:'salle',aller:'salles',si:'annonce'}
];
var PS_DEF_SEM_TR=[
  {id:'w-zero',t:'Zéro règle enfreinte cette semaine (3 bilans au moins)',q:3,m:'zero',ic:'discipline',aller:'dsc',r:{g:200,dr:150}},
  {id:'w-ratio',t:'Un gain moyen au moins double de ta perte moyenne (10 trades au moins)',q:10,m:'ratio',ic:'stats',aller:'mt',r:{g:200,dr:150}},
  // 7 novembre 2026 (choix de l'utilisateur) : « dix allers-retours » poussait à trop trader ; à sa place, la règle d'arrêt tenue.
  {id:'w-arr4',t:'Tiens ta règle d’arrêt quatre jours tradés',q:4,src:'arr',ic:'discipline',aller:'dsc',r:{g:200,dr:150}},
  {id:'w-pos',t:'Une semaine positive (3 séances au moins)',q:3,m:'sempos',ic:'stats',aller:'mt',r:{g:200,dr:150}}
];
var PS_DEF_SEM_DSC=[
  {id:'s-dsc4',t:'Quatre bilans du soir',q:4,src:'dsc',ic:'discipline',aller:'dsc'},
  {id:'s-eq3',t:'Ton équation trois jours',q:3,src:'eq',ic:'equation',aller:'eq'},
  {id:'s-dp2',t:'Deux journées parfaites',q:2,src:'dp',ic:'etoile',aller:'dsc'}
];
var PS_DEF_SEM_APP=[
  {id:'s-or5',t:'Consulte l’Oracle cinq jours',q:5,src:'ord',ic:'oracle',aller:'oracle'},
  {id:'s-lec3',t:'Lis trois leçons de Learning',q:3,src:'lec',ic:'livre',aller:'lec'},
  {id:'s-mem30',t:'Révise trente cartes mémoire',q:30,src:'mem',ic:'livre',aller:'mem'},
  {id:'s-qz2',t:'Termine deux quiz de Learning',q:2,src:'qz',ic:'livre',aller:'quiz'},
  {id:'s-cx5',t:'Gagne cinq cartes du Codex',q:5,src:'cxg',ic:'collection',aller:'codex'}
];
var PS_DEF_SEM_SOC=[
  {id:'s-pub3',t:'Trois publications',q:3,src:'pub',ic:'plume',aller:'pub'},
  {id:'s-com10',t:'Dix commentaires',q:10,src:'com',ic:'bulle',aller:'fil'},
  {id:'s-lk25',t:'Vingt-cinq likes donnés',q:25,src:'lk',ic:'coeur',aller:'fil'},
  {id:'s-suiv3',t:'Trois nouveaux traders suivis',q:3,src:'suiv',ic:'suivre',aller:'explorer'},
  {id:'s-nt5',t:'Cinq séances notées',q:5,src:'nt',ic:'etoile',aller:'fil'},
  {id:'s-rv2',t:'Annote deux revues de séance',q:2,src:'rvA',ic:'bulle',aller:'revues'},
  {id:'s-dfa',t:'Relève un défi entre amis',q:1,src:'dfa',ic:'defis',aller:'amis'}
];
// Pour les anciens tests et la lecture du Grand Livre : la liste de toutes les tâches de la semaine.
var PS_DEF_SEM=PS_DEF_SEM_TR.concat(PS_DEF_SEM_DSC,PS_DEF_SEM_APP,PS_DEF_SEM_SOC);
var PS_DEF_MOIS=[
  {id:'m-dsc',t:'Vingt bilans du soir',q:20,src:'dsc',ic:'discipline',aller:'dsc',d:'Le fil d’Ariane, tenu tout le mois.'},
  {id:'m-eq',t:'Quinze équations posées',q:15,src:'eq',ic:'equation',aller:'eq',d:'L’oracle quant consulté avant chaque séance.'},
  {id:'m-dp',t:'Dix journées parfaites',q:10,src:'dp',ic:'etoile',aller:'dsc',d:'Toutes tes règles, tenues dix fois.'},
  {id:'m-pub',t:'Douze publications',q:12,src:'pub',ic:'plume',aller:'pub',d:'Raconte ton mois au Fil.'}
];
// Les autres tâches du mois (le défi du mois, plus haut, garde son anneau et ses participants).
var PS_DEF_MOIS_L=[
  {id:'m-j10',t:'Trade dix jours différents',q:10,src:'trd',ic:'calendrier',aller:'mt',r:{g:400,dr:300}},
  {id:'m-po',t:'Demande et reçois un payout',q:1,src:'po',ic:'payout',aller:'cert',r:{g:500,dr:400}},
  {id:'m-chal',t:'Valide une phase d’évaluation',q:1,src:'chal',ic:'chal',aller:'mt',r:{g:500,dr:400}}
];
var PS_DEF_MOIS_APP=[
  {id:'m-lec8',t:'Lis huit leçons de Learning',q:8,src:'lec',ic:'livre',aller:'lec',r:{g:300,dr:250}},
  {id:'m-or20',t:'Consulte l’Oracle vingt jours',q:20,src:'ord',ic:'oracle',aller:'oracle',r:{g:300,dr:250}}
];
var PS_DEF_SAI=[
  {id:'a-fin',t:'Passe une évaluation et active un compte financé',q:1,m:'evalfin',ic:'chal',aller:'mt',r:{g:1200,dr:800}},
  {id:'a-po1',t:'Ton premier payout de la saison',q:1,src:'po',ic:'payout',aller:'cert',r:{g:1000,dr:600}},
  {id:'a-live',t:'Passe un compte en Live',q:1,src:'lv',ic:'payout',aller:'mt',r:{g:1500,dr:1000}},
  {id:'a-lec20',t:'Lis vingt leçons de Learning',q:20,src:'lec',ic:'livre',aller:'lec',r:{g:800,dr:500}},
  {id:'a-cx60',t:'Gagne soixante cartes du Codex',q:60,src:'cxg',ic:'collection',aller:'codex',r:{g:800,dr:500}},
  {id:'a-boss6',t:'Vaincs six boss de la semaine',q:6,src:'boss',ic:'relique',aller:'quetes',r:{g:1000,dr:600}},
  {id:'a-quete',t:'Termine une quête',q:1,src:'qf',ic:'piste',aller:'quetes',r:{g:800,dr:500}}
];
// Ce que donne chaque tâche (sa récompense, sinon celle de sa colonne) et la moisson de chaque colonne (toutes faites).
var PS_DEF_R={jour:{g:40,dr:40},sem:{g:150,dr:150},mois:{g:400,dr:600,co:'or'},moisL:{g:400,dr:300},sai:{g:1000,dr:600},
  jourTout:{co:'bronze',g:60,cx:2},semTout:{co:'argent',g:200,cx:3},moisTout:{co:'argent',g:400,cx:4},saiTout:{co:'minotaure',g:1500,cx:5}};
function psDefR(x,quand){return (x&&x.r)||PS_DEF_R[quand]||PS_DEF_R.jour}
function psHash(s){var h=2166136261;s=String(s);for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function psRng(seed){var a=seed>>>0;return function(){a=(a+0x6D2B79F5)>>>0;var t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296}}
function psTirer(L,n,seed){var r=psRng(seed),c=L.slice(),out=[];while(out.length<n&&c.length)out.push(c.splice(Math.floor(r()*c.length),1)[0]);return out}
// Un jour d'annonce forte américaine (le calendrier tenu à la main, MACRO_CAL) : la salle de marché s'ouvre.
function psJourAnnonce(iso){try{var L=typeof macroDe==='function'?macroDe(iso):null;return !!(L&&L.length)}catch(e){return false}}
function psDefSi(x,iso,a){if(!x.si)return true;if(x.si==='annonce'){for(var d=iso;d<=(a||iso);d=psDec(d,1))if(psJourAnnonce(d))return true;return false}return true}
// Les six du jour : le trading, la discipline, l'Oracle, une autre tâche d'apprentissage, deux gestes de la Communauté.
function psDefisJour(iso){
  iso=iso||psAuj();
  var soc=PS_DEF_SOC.filter(function(x){return psDefSi(x,iso)});
  return psTirer(PS_DEF_TR,1,psHash('t'+iso)).concat(psTirer(PS_DEF_HAB,1,psHash('h'+iso)),[PS_DEF_OR],psTirer(PS_DEF_APP,1,psHash('a'+iso)),psTirer(soc,2,psHash('s'+iso)));
}
// Les cinq de la semaine : le trading, la discipline, l'apprentissage, deux gestes de la Communauté.
function psDefisSem(lun){
  return psTirer(PS_DEF_SEM_TR,1,psHash('wt'+lun)).concat(psTirer(PS_DEF_SEM_DSC,1,psHash('wd'+lun)),psTirer(PS_DEF_SEM_APP,1,psHash('wa'+lun)),psTirer(PS_DEF_SEM_SOC,2,psHash('w'+lun)));
}
function psDefiMois(mk){var m=Number(mk.slice(5,7))||1;return PS_DEF_MOIS[(m+Number(mk.slice(0,4)))%PS_DEF_MOIS.length]}
function psDefisMoisL(mk){var m=Number(mk.slice(5,7))||1;return PS_DEF_MOIS_L.concat([PS_DEF_MOIS_APP[m%PS_DEF_MOIS_APP.length]])}
// Le compte d'une source sur des jours (les données lues et le journal).
function psCompte(C,src,de,a){
  var n=0;
  for(var iso=de;iso<=a;iso=psDec(iso,1)){n+=(Number((C.P.j[iso]||{})[src])||0)+(Number((C.D.jours[iso]||{})[src])||0)}
  return n;
}
/* Les mesures qui ne sont pas une simple somme (le trading de la semaine, la saison) : {v, manque}. Ce que le trading en dit se
   lit dans C.D.tk (par jour : n trades, w gagnants, l perdants, sw et sl leurs sommes, net) ; rien n'en sort à l'écran. */
var PS_DEF_M={
  // zéro règle enfreinte : chaque bilan de la période est une journée parfaite ; un seul manqué et la tâche attend la semaine suivante
  zero:function(C,de,a){var b=0,p=0;for(var iso=de;iso<=a;iso=psDec(iso,1)){var J=C.D.jours[iso]||{};if(J.dsc){b++;if(J.dp)p++}}return b>p?{v:0,manque:1}:{v:p}},
  // un gain moyen au moins double de la perte moyenne, sur 10 trades au moins (la progression : les trades, jusqu'à 10)
  ratio:function(C,de,a,q){var n=0,w=0,l=0,sw=0,sl=0;for(var iso=de;iso<=a;iso=psDec(iso,1)){var T=(C.D.tk||{})[iso];if(T){n+=T.n;w+=T.w;l+=T.l;sw+=T.sw;sl+=T.sl}}
    if(n<q)return {v:n};var ok=w>0&&(l===0||sw/w>=2*(sl/l));return ok?{v:q}:{v:q-1,attente:1}},
  // une semaine positive : trois séances au moins, et le net de la semaine au-dessus de zéro (jamais montré)
  sempos:function(C,de,a,q){var s=0,net=0;for(var iso=de;iso<=a;iso=psDec(iso,1)){var T=(C.D.tk||{})[iso];if(T&&T.j){s++;net+=T.net}}
    if(s<q)return {v:s};return net>0?{v:q}:{v:q-1,attente:1}},
  // une évaluation passée et un compte financé activé dans la saison
  evalfin:function(C,de,a){return {v:psCompte(C,'chal',de,a)>0&&psCompte(C,'fa',de,a)>0?1:0}}
};
function psDefMesure(C,x,de,a){
  if(x.m&&PS_DEF_M[x.m])return PS_DEF_M[x.m](C,de,a,x.q)||{v:0};
  return {v:psCompte(C,x.src,de,a)};
}
function psDefSt(P,cle,k){var x=P.def[cle];if(!x||x.k!==k)x=P.def[cle]={k:k,ok:[],tout:0};if(!Array.isArray(x.ok))x.ok=[];return x}
// La même chose sans rien écrire (la fin de saison relit les défis de son dernier jour sans toucher à ceux d'aujourd'hui).
function psDefStLire(P,cle,k){var x=P.def[cle];return x&&x.k===k?{k:k,ok:Array.isArray(x.ok)?x.ok.slice():[],tout:x.tout||0}:{k:k,ok:[],tout:0}}
// Les premiers pas : ce que le trader a déjà fait (lu dans ses données).
var PS_PP=[
  {id:'pp-pseudo',t:'Choisis ton pseudo',dr:100,ic:'profil',aller:'presence',ok:function(){return !!(typeof socProfil==='function'&&socProfil().pseudo)}},
  {id:'pp-photo',t:'Ajoute ta photo de profil',dr:100,ic:'photo',aller:'photo',ok:function(){var d=getUserData()||{};return !!(d.profil&&d.profil.photo)}},
  {id:'pp-pub',t:'Publie ta première séance',dr:150,ic:'plume',aller:'pub',ok:function(C){return (C.P.tot.pub||0)>=1||psMesPosts()>0}},
  {id:'pp-suiv',t:'Suis trois traders',dr:100,ic:'suivre',aller:'explorer',ok:function(){return ((typeof socProfil==='function'&&socProfil().suivis)||[]).length>=3}},
  {id:'pp-com',t:'Commente une publication',dr:80,ic:'bulle',aller:'fil',ok:function(C){return (C.P.tot.com||0)>=1}},
  {id:'pp-lk',t:'Like cinq publications',dr:80,ic:'coeur',aller:'fil',ok:function(C){return (C.P.tot.lk||0)>=5}},
  {id:'pp-tag',t:'Tague un trader avec @',dr:80,ic:'arobase',aller:'fil',ok:function(C){return (C.P.tot.tag||0)>=1}},
  {id:'pp-dsc',t:'Fais ton premier bilan du soir',dr:150,ic:'discipline',aller:'dsc',ok:function(C){return C.D.vie.fil>=1}},
  {id:'pp-eq',t:'Pose ton équation du risque',dr:150,ic:'equation',aller:'eq',ok:function(C){return C.D.vie.oracle>=1}},
  {id:'pp-cert',t:'Certifie un payout au coffre-fort',dr:300,ic:'payout',aller:'cert',ok:function(C){return C.D.vie.payout>=1}},
  {id:'pp-tvx',t:'Relie un compte à Tradovate',dr:300,ic:'verifie',aller:'tvx',ok:function(){var d=getUserData()||{};return Object.keys(d.accounts||{}).some(function(k){var a=d.accounts[k];return a&&a.tvx&&a.tvx.id})}},
  {id:'pp-coffre',t:'Ouvre ton premier coffre',dr:50,ic:'coffre',aller:'coffres',ok:function(C){return (C.P.tot.coffres||0)>=1}},
  {id:'pp-cadre',t:'Porte un cadre autour de ta photo',dr:50,ic:'cadre',aller:'collection',ok:function(C){return !!C.P.eq.c}},
  // « Ma carte » (lot 3) : un avatar, ou une typographie autre que celle du système
  {id:'pp-carte',t:'Personnalise ta carte (avatar ou typographie)',dr:80,ic:'profil',aller:'carte',ok:function(C){var e=C.P.eq||{}, I=C.P.inv||{};
    return !!((e.a&&I[e.a])||(e.p&&e.p!=='p-systeme'&&I[e.p]))}}
];
function psMesPosts(){var moi=typeof sfMoi==='function'?sfMoi():'';return ((typeof soc!=='undefined'&&soc.posts)||[]).filter(function(p){return p&&p.uid===moi}).length}
function psDefis(){var C=psCalc();return C?psDefisDe(C):null}
// Les défis d'un calcul (la saison en cours ; une saison finie, lus à son dernier jour sans rien écrire : lire).
function psDefisDe(C,lire){
  var auj=C.jour.k, lun=C.sem.k, mk=C.mois.k, P=C.P, St=lire?psDefStLire:psDefSt, S=C.S;
  var J=St(P,'j',auj), W=St(P,'s',lun), M=St(P,'m',mk), A=St(P,'a',S.id);
  var fin7=psDec(lun,6), mDe=mk+'-01', mFin=psIso(new Date(Number(mk.slice(0,4)),Number(mk.slice(5,7)),0,12));
  var etat=function(x,de,a,ok){var m=psDefMesure(C,x,de,a), v=Math.min(m.v,x.q);
    return {x:x,v:v,q:x.q,fait:m.v>=x.q,pris:ok.indexOf(x.id)>=0,manque:!!m.manque,attente:!!m.attente}};
  var aS=auj<fin7?auj:fin7, aM=auj<mFin?auj:mFin, aA=auj<S.a?auj:S.a;
  var jour=psDefisJour(auj).map(function(x){return etat(x,auj,auj,J.ok)});
  var sem=psDefisSem(lun).map(function(x){return etat(x,lun,aS,W.ok)});
  var m0=psDefiMois(mk), mois=etat(m0,mDe,aM,M.ok);
  var moisL=psDefisMoisL(mk).map(function(x){return etat(x,mDe,aM,M.ok)});
  var sai=PS_DEF_SAI.map(function(x){return etat(x,S.de,aA,A.ok)});
  var pp=PS_PP.filter(function(x){return psSynchro()||!PS_SYNCHRO[x.id]}).map(function(x){var ok=false;try{ok=!!x.ok(C)}catch(e){}return {x:x,fait:ok,pris:((P.def.pp)||[]).indexOf(x.id)>=0}});
  var tous=function(L){return L.every(function(e){return e.pris})};
  return {jour:jour,sem:sem,mois:mois,moisL:moisL,sai:sai,pp:pp,
    jourTout:tous(jour),jourToutPris:!!J.tout,semTout:tous(sem),semToutPris:!!W.tout,
    moisTout:mois.pris&&tous(moisL),moisToutPris:!!M.tout,saiTout:tous(sai),saiToutPris:!!A.tout,
    finJour:psDec(auj,1),finSem:psDec(lun,7),finMois:psDec(mFin,1),finSai:psDec(S.a,1)};
}
/* Réclamer une tâche (le geste de psTachesAuto, de « Tout réclamer », d'un bouton de secours) : quand = jour | sem | mois | sai | pp.
   « mois » : le défi du mois (id vide ou le sien) ou une autre tâche du mois. La moisson d'une colonne vient avec sa dernière. */
function psDefiReclamer(quand,id,muet){
  if(!psPeut())return null;
  var D=psDefis();if(!D)return null;
  var C=psCalc(), P=C.P, out=null;
  // Les compteurs : à vie (tot.defJ, defS, defM, defA : le succès des défis) et de la saison (psSai : les travaux de la saison).
  var sai=psSai(P,C.S), plus=function(k){P.tot[k]=(Number(P.tot[k])||0)+1}, src={src:'tk'};
  var moisson=function(St,L,R,lib,k){if(St.tout||!L.every(function(e){return e.pris}))return null;St.tout=1;return psDonner(P,R,lib,'defi',src)};
  if(quand==='pp'){
    var e=D.pp.find(function(z){return z.x.id===id});if(!e||!e.fait||e.pris)return null;
    P.def.pp=Array.isArray(P.def.pp)?P.def.pp:[];P.def.pp.push(id);
    out=psDonner(P,{dr:e.x.dr},'Premier pas : '+e.x.t,'pp');
  }else if(quand==='mois'){
    var Sm=psDefSt(P,'m',C.mois.k), classique=!id||id===D.mois.x.id, m=classique?D.mois:D.moisL.find(function(z){return z.x.id===id});
    if(!m||!m.fait||m.pris)return null;
    Sm.ok.push(m.x.id);m.pris=true;
    out=psDonner(P,classique?PS_DEF_R.mois:psDefR(m.x,'moisL'),(classique?'Défi du mois : ':'Tâche du mois : ')+m.x.t,'defi',src);
    plus('defM');sai.dm++;
    var bm=moisson(Sm,[D.mois].concat(D.moisL),PS_DEF_R.moisTout,'La moisson du mois');if(bm)out.bonus=bm;
  }else if(quand==='sai'){
    var Sa=psDefSt(P,'a',C.S.id), x=D.sai.find(function(z){return z.x.id===id});if(!x||!x.fait||x.pris)return null;
    Sa.ok.push(id);x.pris=true;
    out=psDonner(P,psDefR(x.x,'sai'),'Tâche de la saison : '+x.x.t,'defi',src);
    plus('defA');sai.da=(Number(sai.da)||0)+1;
    var ba=moisson(Sa,D.sai,PS_DEF_R.saiTout,'La moisson de la saison');if(ba)out.bonus=ba;
  }else{
    var L=quand==='sem'?D.sem:D.jour, St=quand==='sem'?psDefSt(P,'s',C.sem.k):psDefSt(P,'j',C.jour.k);
    var y=L.find(function(z){return z.x.id===id});if(!y||!y.fait||y.pris)return null;
    St.ok.push(id);y.pris=true;
    out=psDonner(P,psDefR(y.x,quand==='sem'?'sem':'jour'),(quand==='sem'?'Défi de la semaine : ':'Défi du jour : ')+y.x.t,'defi',src);
    if(quand==='sem'){plus('defS');sai.ds++}else{plus('defJ');sai.dj++}
    // Toute la colonne : la moisson (un coffre, de l'alpha, une carte du Codex).
    var b=moisson(St,L,quand==='sem'?PS_DEF_R.semTout:PS_DEF_R.jourTout,quand==='sem'?'La moisson de la semaine':'La moisson du jour');
    if(b){out.bonus=b;if(quand==='sem')sai.sw++}
  }
  if(!muet)psChange();
  return out;
}
/* Les tâches se cochent toutes seules : ce qui est fait est réclamé d'office (le trader n'a rien à toucher) ; un message le dit
   quand le Minotor Pass est à l'écran. Appelé à l'arrivée, après chaque changement, à l'ouverture du Pass et chaque demi-minute
   tant qu'il est à l'écran. window.JD_TACHES_AUTO = false le coupe (les tests du Pass d'avant le tableau des tâches). */
function psTachesAuto(){
  if(window.JD_TACHES_AUTO===false||!psPeut()||PS.finEnCours||PS.autoEnCours)return null;
  var D=psDefis();if(!D)return null;
  var L=[];
  D.jour.forEach(function(e){if(e.fait&&!e.pris)L.push(['jour',e.x.id,e.x.t])});
  D.sem.forEach(function(e){if(e.fait&&!e.pris)L.push(['sem',e.x.id,e.x.t])});
  if(D.mois.fait&&!D.mois.pris)L.push(['mois','',D.mois.x.t]);
  D.moisL.forEach(function(e){if(e.fait&&!e.pris)L.push(['mois',e.x.id,e.x.t])});
  D.sai.forEach(function(e){if(e.fait&&!e.pris)L.push(['sai',e.x.id,e.x.t])});
  PS.autoEnCours=1;var B=[], Q=[];
  try{L.forEach(function(z){var r=psDefiReclamer(z[0],z[1],true);if(r){r.t=z[2];r.q=z[0];B.push(r)}})}
  catch(e){console.error('pass, tâches :',e)}
  // puis les quêtes et le boss de la semaine (pass-quetes.js)
  try{if(typeof pqtAuto==='function'){PS.ver++;PS.memo=null;Q=pqtAuto()||[]}}catch(e){console.error('pass, quêtes :',e)}
  finally{PS.autoEnCours=0}
  var ch=B.length||Q.length||(typeof PQT!=='undefined'&&PQT.chg);
  if(ch){psChange();try{if(typeof psTachesDire==='function')psTachesDire(B,Q)}catch(e){}}
  return B.length||Q.length?B.concat(Q):null;
}
function psTachesBientot(){clearTimeout(PS.tAuto);PS.tAuto=setTimeout(function(){try{psTachesAuto()}catch(e){console.error('pass, tâches :',e)}},450)}

/* ═══ LES TRAVAUX DE LA SAISON ═══
   Douze travaux, comme Héraclès, comptés sur toute la saison (ce que Minotor lit dans tes données et ce que tu fais, ou les
   compteurs de la saison psSai), puis « Le treizième travail » (les douze faits) : le titre Primordial « Héraclès du
   Labyrinthe ». L'alpha d'un travail va à la saison, au jour où il est réclamé. Jamais un travail qui demande de trader ou de
   gagner. « Le marchand d'Hermès » lit les échanges au marché des traders (psSai(P).mk) : sans marché (psMarcheFerme), il
   attend (« Le marché ouvre bientôt », sans « Y aller ») et le treizième se juge sur les onze autres. */
var PS_TRAVAUX=[
  {id:'tr-fil',t:'Le fil tendu',d:'40 bilans du soir',q:40,src:'dsc',ic:'discipline',aller:'dsc',r:{g:1200,dr:500,co:'argent'}},
  {id:'tr-oracle',t:'L’oracle consulté',d:'30 équations du risque posées',q:30,src:'eq',ic:'equation',aller:'eq',r:{g:1000,dr:400}},
  {id:'tr-egide',t:'L’Égide levée',d:'20 journées parfaites',q:20,src:'dp',ic:'etoile',aller:'dsc',r:{g:1500,dr:600,co:'or'}},
  {id:'tr-penelope',t:'Pénélope',d:'60 jours de visite',q:60,src:'vis',ic:'soleil',aller:'',r:{g:800,dr:300}},
  {id:'tr-hermes',t:'La voix d’Hermès',d:'15 publications',q:15,src:'pub',ic:'plume',aller:'pub',r:{g:800,dr:300}},
  {id:'tr-symposium',t:'Le Symposium',d:'60 commentaires',q:60,src:'com',ic:'bulle',aller:'fil',r:{g:800,dr:300}},
  {id:'tr-banquet',t:'Le banquet',d:'200 likes donnés',q:200,src:'lk',ic:'coeur',aller:'fil',r:{g:600,dr:200}},
  {id:'tr-juges',t:'Les juges du Labyrinthe',d:'30 séances d’autres traders notées',q:30,src:'nt',ic:'etoile',aller:'fil',r:{g:600,dr:200}},
  {id:'tr-argonaute',t:'L’Argonaute',d:'15 coffres ouverts',q:15,sai:'co',ic:'coffre',aller:'coffres',r:{g:600,dr:300}},
  {id:'tr-marchand',t:'Le marchand d’Hermès',d:'3 échanges au marché des traders',q:3,sai:'mk',ic:'agora',aller:'marche',r:{g:600,dr:300}},
  {id:'tr-quotidiens',t:'Les travaux quotidiens',d:'60 défis du jour relevés',q:60,sai:'dj',ic:'defis',aller:'',r:{g:1500,dr:600,co:'or'}},
  {id:'tr-ulysse',t:'Les semaines d’Ulysse',d:'Les trois défis de la semaine, 8 semaines',q:8,sai:'sw',ic:'flamme',aller:'',r:{g:2000,dr:800,co:'minotaure'}}
];
var PS_TRAVAIL_13={id:'tr-13',t:'Le treizième travail',d:'Les douze travaux de la saison',q:12,ic:'trophee',aller:'',r:{o:'t-heracles',dr:1500}};
// Ce que la saison du calcul a compté, source par source (les données lues et ce que tu as fait), une fois par calcul.
function psSaisonTotaux(C){
  if(C._tot&&C._totK===C.jour.k)return C._tot;
  var T={}, S=C.S, a=C.jour.k<S.a?C.jour.k:S.a, add=function(X){if(!X||typeof X!=='object')return;for(var k in X){var v=Number(X[k]);if(isFinite(v)&&v)T[k]=(T[k]||0)+v}};
  for(var iso=S.de;iso<=a;iso=psDec(iso,1)){add(C.P.j[iso]);add(C.D.jours[iso])}
  C._totK=C.jour.k;return C._tot=T;
}
// Le marché des traders fermé : coupé (PSM_ON à false, ou pass-marche.js absent), ou ses règles Firestore pas encore publiées
// (PSM.ko, que le règlement de l'arrivée apprend). « Le marchand d'Hermès » attend alors son ouverture.
function psMarcheFerme(){return typeof PSM_ON==='undefined'||!PSM_ON||(typeof PSM!=='undefined'&&!!PSM&&PSM.ko==='regle')}
// Les travaux d'un calcul (la saison en cours, ou une saison finie) : où chacun en est, fait, réclamé ; le treizième en dernier.
// Un travail qui attend (le marchand, le marché fermé, pas encore fait : attend) ne compte pas pour le treizième, qui se juge
// alors sur les onze autres — sinon le titre Primordial resterait hors d'atteinte tant que le marché n'ouvre pas.
function psTravauxDe(C){
  if(!C)return null;
  var sai=psSai(C.P,C.S), T=psSaisonTotaux(C), ferme=psMarcheFerme();
  var L=PS_TRAVAUX.map(function(x){
    var v=x.sai?(Number(sai[x.sai])||0):(T[x.src]||0), e={x:x,v:Math.min(v,x.q),q:x.q,fait:v>=x.q,pris:sai.tr.indexOf(x.id)>=0};
    if(x.sai==='mk'&&ferme&&!e.fait)e.attend=1;
    return e;
  });
  var O=L.filter(function(e){return !e.attend}), nf=O.filter(function(e){return e.fait}).length;
  var t13={x:PS_TRAVAIL_13,v:nf,q:O.length,fait:nf>=O.length,pris:sai.tr.indexOf(PS_TRAVAIL_13.id)>=0,treize:1};
  if(O.length<PS_TRAVAUX.length)t13.d=(O.length===11?'Les onze':'Les '+O.length)+' travaux ouverts de la saison';
  L.push(t13);
  return L;
}
function psTravaux(){var C=psCalc();return C?psTravauxDe(C):null}
// Réclamer un travail (o : la fin de saison, qui donne au dernier jour de la saison finie, sans ligne au Grand Livre).
function psTravailReclamer(id,muet,C,o){
  if(!psPeut())return null;
  C=C||psCalc();if(!C)return null;
  var e=(psTravauxDe(C)||[]).find(function(z){return z.x.id===id});if(!e||!e.fait||e.pris)return null;
  psSai(C.P,C.S).tr.push(id);
  var out=psDonner(C.P,e.x.r,'Travail de la saison : '+e.x.t,'travail',o);
  if(!muet)psChange();
  return out;
}

/* ═══ LES SUCCÈS ═══
   Des échelles de cinq paliers, sur toute ton histoire : chaque palier donne des Mint’or, et un coffre dès le palier III. */
var PS_PALIERS=['I','II','III','IV','V'];
// Un succès récompense toute l'histoire : des Mint’or et, dès le palier III, un coffre — jamais d'alpha, qui reste
// celle de la saison (un trader d'expérience ne prend pas la tête du classement de la saison le premier jour).
var PS_SUC_R={dr:[100,250,600,1500,4000],co:['','','argent','or','minotaure']};
var PS_SUC=[
  {id:'fil',t:'Le fil d’Ariane',u:['bilan du soir','bilans du soir'],ic:'discipline',p:[1,7,30,100,365],v:function(C){return C.D.vie.fil}},
  {id:'parfait',t:'L’Égide',u:['journée parfaite','journées parfaites'],ic:'etoile',p:[1,5,20,60,200],v:function(C){return C.D.vie.parfait}},
  {id:'oracle',t:'L’Oracle quant',u:['équation posée','équations posées'],ic:'equation',p:[1,10,40,120,300],v:function(C){return C.D.vie.oracle}},
  {id:'journal',t:'Les tablettes de Cnossos',u:['séance notée et commentée','séances notées et commentées'],ic:'journal',p:[1,10,40,120,300],v:function(C){return C.D.vie.journal}},
  {id:'verif',t:'L’œil d’Argus',u:['séance vérifiée','séances vérifiées'],ic:'verifie',p:[1,10,40,120,300],v:function(C){return C.D.vie.verif}},
  {id:'payout',t:'Le toucher de Midas',u:['payout certifié','payouts certifiés'],ic:'payout',p:[1,3,10,25,60],v:function(C){return C.D.vie.payout}},
  {id:'chal',t:'Les Travaux d’Héraclès',u:['challenge validé','challenges validés'],ic:'chal',p:[1,3,8,20,50],v:function(C){return C.D.vie.chal}},
  {id:'plume',t:'La voix d’Hermès',u:['publication','publications'],ic:'plume',p:[1,10,40,120,300],v:function(C){return Math.max(C.P.tot.pub||0,psMesPosts())}},
  {id:'agora',t:'Le Symposium',u:['commentaire','commentaires'],ic:'bulle',p:[1,20,100,300,1000],v:function(C){return C.P.tot.com||0}},
  {id:'meneur',t:'Le Colosse de Rhodes',u:['abonné','abonnés'],ic:'abonne',p:[1,10,50,200,1000],v:function(C){return Math.max(C.P.tot.abMax||0,psAbonnes())}},
  {id:'mentor',t:'Mentor',u:['like reçu','likes reçus'],ic:'coeur',p:[10,50,200,1000,5000],v:function(C){return Math.max(C.P.tot.lr||0,psLikesRecus())}},
  {id:'fidele',t:'Pénélope',u:['jour de visite','jours de visite'],ic:'soleil',p:[7,30,90,180,365],v:function(C){return C.P.tot.vis||0}},
  {id:'coffres',t:'L’Argonaute',u:['coffre ouvert','coffres ouverts'],ic:'coffre',p:[1,10,30,80,200],v:function(C){return C.P.tot.coffres||0}},
  {id:'collec',t:'Le trésor de Crésus',u:['objet','objets'],ic:'collection',p:[5,15,30,50,80],v:function(C){return psNbObjets(C.P)}},
  // Les défis du jour relevés, à vie (comptés depuis la version 2 du Pass : tot.defJ).
  {id:'defieur',t:'Le Défieur',u:['défi du jour relevé','défis du jour relevés'],ic:'defis',p:[10,50,150,400,1000],v:function(C){return C.P.tot.defJ||0}}
];
function psAbonnes(){
  var moi=typeof sfMoi==='function'?sfMoi():'', L=(typeof soc!=='undefined'&&soc.public)||(typeof notif!=='undefined'&&notif.pub)||[];
  return L.filter(function(u){return u&&u.uid!==moi&&(u.suivis||[]).indexOf(moi)>=0}).length;
}
function psLikesRecus(){
  var moi=typeof sfMoi==='function'?sfMoi():'', vu={}, n=0;
  [((typeof soc!=='undefined'&&soc.posts)||[]),((typeof notif!=='undefined'&&notif.posts)||[])].forEach(function(L){
    L.forEach(function(p){if(!p||p.uid!==moi||vu[p.id])return;vu[p.id]=1;var V=p.votes||{};Object.keys(V).forEach(function(u){var v=V[u];if(u!==moi&&(v===true||v===1||(v&&v.l)))n++})});
  });
  return n;
}
function psSucces(){var C=psCalc();return C?psSuccesDe(C):null}
function psSuccesDe(C){
  return PS_SUC.filter(function(s){return psSynchro()||!PS_SYNCHRO[s.id]}).map(function(s){
    var v=0;try{v=Number(s.v(C))||0}catch(e){}
    var atteint=s.p.filter(function(x){return v>=x}).length, pris=Math.min(atteint,Number(C.P.suc[s.id])||0), suiv=s.p[atteint];
    return {s:s,v:v,atteint:atteint,pris:pris,suiv:suiv,p:suiv?Math.min(1,v/suiv):1,pret:atteint>pris};
  });
}
function psSucReclamer(id,muet,C,o){
  if(!psPeut())return null;
  C=C||psCalc();if(!C)return null;
  var L=psSuccesDe(C);var e=L&&L.find(function(z){return z.s.id===id});if(!e||!e.pret)return null;
  var i=e.pris;C.P.suc[id]=i+1;
  var out=psDonner(C.P,{dr:PS_SUC_R.dr[i],co:PS_SUC_R.co[i]||''},'Succès : '+e.s.t+' '+PS_PALIERS[i],'succes',o);
  if(!muet)psChange();
  return out;
}

/* ═══ TOUT CE QUI ATTEND D'ÊTRE RÉCLAMÉ ═══ */
function psAReclamer(){
  var C=psCalc();if(!C)return {n:0};
  var n=0, piste=0, def=0, suc=0;
  for(var k=1;k<=C.N.n;k++){if(psCase(C,k,'a')==='pret')piste++;if(psCase(C,k,'b')==='pret')piste++}
  var D=psDefis();
  // les tâches du tableau se cochent toutes seules (psTachesAuto) : elles n'attendent pas qu'on les réclame — sauf quand c'est coupé
  if(D){if(window.JD_TACHES_AUTO===false){D.jour.concat(D.sem,D.moisL,D.sai).forEach(function(e){if(e.fait&&!e.pris)def++});if(D.mois.fait&&!D.mois.pris)def++}
    D.pp.forEach(function(e){if(e.fait&&!e.pris)def++})}
  // les travaux de la saison comptent avec les défis (l'onglet Défis)
  var tr=0;(psTravauxDe(C)||[]).forEach(function(e){if(e.fait&&!e.pris)tr++});def+=tr;
  (psSucces()||[]).forEach(function(e){if(e.pret)suc+=e.atteint-e.pris});
  n=piste+def+suc;
  return {n:n,piste:piste,def:def,suc:suc,tr:tr};
}
// « Tout réclamer » : la piste, les défis, les succès, d'un geste ; le bilan de ce qui est arrivé.
function psToutReclamer(){
  if(!psPeut())return null;
  var B={dr:0,g:0,co:{},o:[],db:0,n:0}, add=function(r){if(!r)return;B.n++;B.dr+=r.dr||0;B.g+=r.g||0;if(r.co)B.co[r.co]=(B.co[r.co]||0)+1;if(r.o)B.o.push(r.o);if(r.doublon)B.db++;if(r.bonus)add(r.bonus)};
  // Par tours : l'alpha d'un défi ou d'un travail fait parfois monter d'un niveau, dont la récompense attend alors aussi.
  for(var tour=0;tour<12;tour++){
    var n0=B.n;PS.ver++;PS.memo=null;
    var C=psCalc();
    for(var k=1;k<=C.N.n;k++){['a','b'].forEach(function(v){if(psCase(psCalc(),k,v)==='pret')add(psReclamer(k,v,true))})}
    var D=psDefis();
    D.jour.forEach(function(e){if(e.fait&&!e.pris)add(psDefiReclamer('jour',e.x.id,true))});
    psDefis().sem.forEach(function(e){if(e.fait&&!e.pris)add(psDefiReclamer('sem',e.x.id,true))});
    if(psDefis().mois.fait&&!psDefis().mois.pris)add(psDefiReclamer('mois','',true));
    psDefis().moisL.forEach(function(e){if(e.fait&&!e.pris)add(psDefiReclamer('mois',e.x.id,true))});
    psDefis().sai.forEach(function(e){if(e.fait&&!e.pris)add(psDefiReclamer('sai',e.x.id,true))});
    psDefis().pp.forEach(function(e){if(e.fait&&!e.pris)add(psDefiReclamer('pp',e.x.id,true))});
    // les travaux de la saison (les douze, puis le treizième)
    var gT=0;while(gT++<PS_TRAVAUX.length+2){var T=(psTravaux()||[]).filter(function(e){return e.fait&&!e.pris});if(!T.length)break;T.forEach(function(e){add(psTravailReclamer(e.x.id,true))})}
    var garde=0;while(garde++<60){var L=psSucces().filter(function(e){return e.pret});if(!L.length)break;L.forEach(function(e){add(psSucReclamer(e.s.id,true))})}
    if(B.n===n0)break;
  }
  psChange();
  return B;
}

/* ═══ LA FIN DE SAISON : RIEN NE SE PERD ═══
   Décision du 31 octobre 2026 : pas d'alerte avant la fin ; au changement de saison, tout ce qui était réclamable de la saison
   finie — la piste et ses deux voies, les défis de son dernier jour, de sa dernière semaine et de son dernier mois, les premiers
   pas, les travaux, les succès — est réclamé d'office pour le trader, avant tout autre calcul de la nouvelle saison (psCalc) et
   avant que ses jours ne s'élaguent. L'alpha de ce qui est remis va au dernier jour de la saison finie (il fait son niveau
   final) ; une seule ligne au Grand Livre (« Remis à la fin de la saison 1 ») ; P.hist et P.sai[saison].fin gardent le bilan
   (niveau, alpha, ligue, fils, place si on la sait, ce qui a été remis) ; la relique de la ligue finale et, si on connaît la
   place, l'insigne de la saison. Une seule fois par saison (P.sai[saison].fin). */
function psFinaleAuto(P,S){
  var A=psSaisonId(P.vu.s);
  PS.finEnCours=1;
  try{
    if(A&&A.a<S.de)psFinale(A);
    else if(P.vu.n&&!P.hist[P.vu.s])P.hist[P.vu.s]={n:P.vu.n,g:P.vu.g||0};
  }catch(e){console.error('pass, fin de saison :',e);return false}
  finally{PS.finEnCours=0}
  psSauver();psPublierBientot();
  return true;
}
function psFinale(A){
  var d=typeof getUserData==='function'&&getUserData();if(!A||!d)return null;
  var P=psEtat(d), sai=psSai(P,A);
  if(sai.fin&&typeof sai.fin==='object')return sai.fin;
  var o={jour:A.a,sansTx:true}, B={n:0,dr:0,g:0,co:{},o:[],db:0,piste:0,def:0,tr:0,suc:0};
  var add=function(r,k){if(!r)return;B.n++;B[k]++;B.dr+=r.dr||0;B.g+=r.g||0;if(r.co)B.co[r.co]=(B.co[r.co]||0)+1;if(r.o)B.o.push(r.o);if(r.doublon)B.db++};
  // L'état d'un défi de la saison finie : écrit seulement s'il ne recouvre pas un jour plus récent (on ne saurait plus ce qui était pris).
  var etat=function(cle,k){var x=P.def[cle];if(x&&x.k===k){if(!Array.isArray(x.ok))x.ok=[];return x}if(x&&x.k&&String(x.k)>k)return null;return P.def[cle]={k:k,ok:[],tout:0}};
  var plus=function(k){P.tot[k]=(Number(P.tot[k])||0)+1};
  for(var tour=0;tour<16;tour++){
    var C=psCalcSaison(A,d), n0=B.n;
    // la piste, ses deux voies
    for(var n=1;n<=C.N.n;n++)['a','b'].forEach(function(v){
      if(psCase(C,n,v)!=='pret')return;
      psRecS(P,A)[v].push(n);add(psDonner(P,psRecompense(n,v),'Niveau '+n+(v==='b'?' · voie d’Ariane':' · voie du trader'),'piste',o),'piste');
    });
    // les tâches de son dernier jour, de sa dernière semaine, de son dernier mois et de la saison ; les premiers pas
    var D=psDefisDe(C,true), oT=Object.assign({src:'tk'},o);
    [['j',D.jour,C.jour.k,'jour',PS_DEF_R.jourTout,'defJ','dj','Défi du jour : ','La moisson du jour'],
     ['s',D.sem,C.sem.k,'sem',PS_DEF_R.semTout,'defS','ds','Défi de la semaine : ','La moisson de la semaine'],
     ['a',D.sai,A.id,'sai',PS_DEF_R.saiTout,'defA','da','Tâche de la saison : ','La moisson de la saison']].forEach(function(z){
      var st=z[0]==='a'?(P.def.a&&P.def.a.k&&P.def.a.k!==A.id?null:(P.def.a&&P.def.a.k===A.id?P.def.a:(P.def.a={k:A.id,ok:[],tout:0}))):etat(z[0],z[2]);if(!st)return;
      if(!Array.isArray(st.ok))st.ok=[];
      z[1].forEach(function(e){if(!e.fait||st.ok.indexOf(e.x.id)>=0)return;st.ok.push(e.x.id);add(psDonner(P,psDefR(e.x,z[3]),z[7]+e.x.t,'defi',oT),'def');plus(z[5]);sai[z[6]]=(Number(sai[z[6]])||0)+1});
      if(!st.tout&&z[1].length&&z[1].every(function(e){return st.ok.indexOf(e.x.id)>=0})){st.tout=1;add(psDonner(P,z[4],z[8],'defi',oT),'def');if(z[0]==='s')sai.sw++}
    });
    var Lm=[D.mois].concat(D.moisL), sm=etat('m',C.mois.k);
    if(sm){Lm.forEach(function(e,i){if(!e.fait||sm.ok.indexOf(e.x.id)>=0)return;sm.ok.push(e.x.id);
        add(psDonner(P,i?psDefR(e.x,'moisL'):PS_DEF_R.mois,(i?'Tâche du mois : ':'Défi du mois : ')+e.x.t,'defi',oT),'def');plus('defM');sai.dm++});
      if(!sm.tout&&Lm.every(function(e){return sm.ok.indexOf(e.x.id)>=0})){sm.tout=1;add(psDonner(P,PS_DEF_R.moisTout,'La moisson du mois','defi',oT),'def')}}
    D.pp.forEach(function(e){if(!e.fait||e.pris)return;P.def.pp=Array.isArray(P.def.pp)?P.def.pp:[];if(P.def.pp.indexOf(e.x.id)>=0)return;P.def.pp.push(e.x.id);add(psDonner(P,{dr:e.x.dr},'Premier pas : '+e.x.t,'pp',o),'def')});
    // les travaux de la saison
    (psTravauxDe(C)||[]).forEach(function(e){if(e.fait&&!e.pris)add(psTravailReclamer(e.x.id,true,C,o),'tr')});
    // les succès (toute l'histoire)
    for(var g2=0;g2<60;g2++){var L=psSuccesDe(C).filter(function(e){return e.pret});if(!L.length)break;L.forEach(function(e){add(psSucReclamer(e.s.id,true,C,o),'suc')})}
    // ce qui est remis donne de l'alpha à la saison finie : un niveau de plus ouvre peut-être d'autres cases
    if(B.n===n0)break;
  }
  var F=psCalcSaison(A,d);
  var res={s:A.id,n:F.N.n,g:F.g,l:F.L.id,f:F.fils,rem:B,ins:[],ts:Date.now()};
  // ta place dans la saison, si la liste des traders est là (sinon psInsignesVerifier la trouvera plus tard)
  var cl=psInsClasser('s',A.id,F.g);if(cl){res.r=cl.r;res.nb=cl.nb;P.insVu.s=A.id}
  P.hist[A.id]={n:res.n,g:res.g,l:res.l,f:res.f};if(cl){P.hist[A.id].r=cl.r;P.hist[A.id].nb=cl.nb}
  // la relique de la ligue finale (toujours) ; l'insigne de la saison selon ta place
  var lg='lg:'+F.L.id+':'+A.id;if(psInsDonner(P,lg))res.ins.push(lg);
  if(cl){var t=psInsPalier(cl.r,cl.nb);if(t&&psInsDonner(P,'s'+t+':'+A.id))res.ins.push('s'+t+':'+A.id)}
  sai.fin=res;
  psTx(P,{k:'fin',s:A.id,sn:A.n,l:B.n?'Remis à la fin de la saison '+A.n:'La saison '+A.n+' se referme',dr:B.dr,g:B.g,n:B.n,cos:B.co,os:B.o.slice(0,12),db:B.db});
  return res;
}

/* ═══ LES COFFRES ═══ */
function psHasard(){try{var a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]/4294967296}catch(e){return Math.random()}}
function psTirRarete(T){var tot=0,k;for(k in T)tot+=T[k];var x=psHasard()*tot;for(k in T){x-=T[k];if(x<0)return k}return Object.keys(T)[0]}
function psCoffreAcheter(t){
  if(!psPeut())return {err:'connexion'};
  var K=PS_COFFRES[t], P=psEtat();if(!K)return {err:'coffre'};
  if(P.dr<K.prix)return {err:'dr',manque:K.prix-P.dr};
  P.dr-=K.prix;P.co[t]=(Number(P.co[t])||0)+1;P.tot.achats=(P.tot.achats||0)+1;
  psTx(P,{k:'achat',l:K.nom+' acheté',dr:-K.prix,co:t});
  psChange(true);
  return {ok:1};
}
// Les objets qu'une rareté peut donner dans un coffre (ni ceux de la piste, ni ceux de départ) : le tirage et la page des coffres
// (« Ce qu'il peut contenir », la chance de chaque objet) lisent la même liste.
function psCoffrePool(rar){
  var pool=Object.keys(PS_OBJ||{}).filter(function(id){var o=PS_OBJ[id];return o.r===rar&&!o.excl&&!o.depart});
  if(!pool.length)pool=Object.keys(PS_OBJ||{}).filter(function(id){return PS_OBJ[id].r===rar});
  return pool;
}
function psCoffreOuvrir(t){
  if(!psPeut())return null;
  var K=PS_COFFRES[t], P=psEtat();if(!K||!(Number(P.co[t])>0))return null;
  var rar=psTirRarete(K.tir), pool=psCoffrePool(rar);
  var id=pool[Math.floor(psHasard()*pool.length)];
  P.co[t]=Number(P.co[t])-1;if(!P.co[t])delete P.co[t];
  P.tot.coffres=(P.tot.coffres||0)+1;psSai(P).co++;
  var dbl=psPossede(P,id), rb=dbl?psRemb(id):0;
  if(dbl)P.dr+=rb;else P.inv[id]=1;
  psTx(P,{k:'coffre',l:K.nom+' ouvert',o:id,dr:rb,db:dbl?1:0,co:t});
  psChange(true);
  return {o:id,r:rar,doublon:dbl,dr:rb,t:t};
}

/* ═══ L'AGORA : la vitrine du jour (la même pour tous, elle change à minuit, heure de Paris) ═══ */
function psAgora(iso){
  iso=iso||psAuj();
  var r=psRng(psHash('agora'+iso)), L=Object.keys(PS_OBJ||{}).filter(function(id){var o=PS_OBJ[id];return !o.excl&&!o.depart&&o.r!=='mythique'});
  var une=L.filter(function(id){return PS_RARE[PS_OBJ[id].r].rang>=3});
  var u=une[Math.floor(r()*une.length)];
  var reste=L.filter(function(id){return id!==u});
  var autres=[];while(autres.length<6&&reste.length)autres.push(reste.splice(Math.floor(r()*reste.length),1)[0]);
  autres.sort(function(a,b){return PS_RARE[PS_OBJ[b].r].rang-PS_RARE[PS_OBJ[a].r].rang});
  return {une:u,uneP:Math.round(PS_RARE[PS_OBJ[u].r].prix*.8/10)*10,items:autres,fin:psDec(iso,1)};
}
function psPrixAgora(id){var A=psAgora();if(id===A.une)return A.uneP;var o=psObjet(id);return o?PS_RARE[o.r].prix:0}
function psAcheter(id){
  if(!psPeut())return {err:'connexion'};
  var A=psAgora();if(id!==A.une&&A.items.indexOf(id)<0)return {err:'absent'};
  var P=psEtat(), prix=psPrixAgora(id), o=psObjet(id);if(!o)return {err:'absent'};
  if(psPossede(P,id))return {err:'deja'};
  if(P.dr<prix)return {err:'dr',manque:prix-P.dr};
  P.dr-=prix;P.inv[id]=1;P.tot.achats=(P.tot.achats||0)+1;
  psTx(P,{k:'achat',l:o.nom+' acheté à la Néo-Agora',dr:-prix,o:id});
  psChange(true);
  return {ok:1};
}

/* ═══ LA COLLECTION : porter, retirer, vendre ═══ */
var PS_TYPES=[['cadre','c','Cadres'],['banniere','b','Bannières'],['titre','t','Titres'],['citation','q','Citations'],['cert','k','Certificats'],
  ['avatar','a','Avatars'],['police','p','Typographies']];
function psFente(type){var x=PS_TYPES.find(function(z){return z[0]===type});return x?x[1]:''}
function psEquiper(id){
  if(!psPeut())return false;
  var P=psEtat(), o=psObjet(id);if(!o||!P.inv[id])return false;
  var f=psFente(o.t);if(!f)return false;
  P.eq[f]=id;psTx(P,{k:'porte',l:o.nom+' porté',o:id});
  psChange(true);
  return true;
}
function psRetirer(type){
  if(!psPeut())return;
  var P=psEtat(), f=psFente(type);if(!f)return;
  // l'habillage revient au labyrinthe de départ ; un avatar, une typographie retirés : la photo, la police du système
  if(f==='k')P.eq.k='k-labyrinthe';else delete P.eq[f];
  psChange(true);
}
function psVendre(id){
  if(!psPeut())return {err:'connexion'};
  var P=psEtat(), o=psObjet(id);if(!o||!P.inv[id])return {err:'absent'};
  if(o.depart)return {err:'depart'};
  var f=psFente(o.t);if(P.eq[f]===id)return {err:'porte'};
  var rb=psRemb(id);delete P.inv[id];P.dr+=rb;
  psTx(P,{k:'vente',l:o.nom+' vendu',dr:rb,o:id});
  psChange(true);
  return {ok:1,dr:rb};
}

/* ═══ LE NIVEAU QUI MONTE : une notification (la cloche, sa bulle) ═══ */
function psVerifierNiveau(){
  var C=psCalc();if(!C)return;
  var P=C.P, vu=P.vu;
  if(vu.s!==C.S.id){
    // Une saison finie que la fin de saison n'a pas encore refermée (psFinale a échoué, ou ne pouvait pas encore tourner) :
    // P.vu reste sur elle, ses jours ne s'élaguent pas, et le calcul suivant (le mémo expiré, PS.ver++) relance psFinale. Ce qui
    // a déjà été remis est marqué au fur et à mesure : rien n'est donné deux fois, rien ne se perd.
    var A0=vu.s?psSaisonId(vu.s):null, f0=A0&&P.sai&&P.sai[vu.s]&&P.sai[vu.s].fin;
    if(A0&&A0.a<C.S.de&&!(f0&&typeof f0==='object'))return;
    // une saison qui finit : on garde son niveau (la fin de saison, psFinale, a d'habitude déjà écrit son bilan)
    if(vu.s&&vu.n&&!P.hist[vu.s])P.hist[vu.s]={n:vu.n,g:vu.g||0};
    P.vu={s:C.S.id,n:C.N.n,g:C.g};psSauver();return;
  }
  if(C.N.n>(vu.n||1)){
    var de=vu.n||1;P.vu={s:C.S.id,n:C.N.n,g:C.g};psSauver();
    if(PS.dem)psNotifier({id:'ps-n'+C.N.n+'-'+Date.now(),t:'pass',quoi:'niveau',n:C.N.n,de:de,ts:Date.now()});
  }else if(C.g!==vu.g){vu.g=C.g}
}
function psNotifier(x){
  try{
    if(typeof notifEtat!=='function'||typeof getUserData!=='function')return;
    if(typeof adminVueActive==='function'&&adminVueActive())return;   // la vue lecture seule d'un membre (admin) : rien chez lui
    var d=getUserData(), N=notifEtat(d);N.liste=[x].concat(N.liste).slice(0,40);
    if(typeof notifSauver==='function')notifSauver(d);
    if(typeof notifBadge==='function')notifBadge();
    // La cloche ouverte la montre tout de suite (sinon elle restait « non lue » après la fermeture, sans avoir été vue).
    if(typeof notif!=='undefined'&&notif.ouvert&&typeof notifRendre==='function')notifRendre();
    if(typeof notifBulles==='function')notifBulles([x]);
    if(typeof cmxBadges==='function')cmxBadges();
  }catch(e){}
}

/* ═══ CE QUE VOIENT LES AUTRES : public/{uid}.pass ═══
   {s, n, g, l, w:{k,g}, m:{k,g}, d:{k,g}, f, eq, dm} et, depuis la version 2 :
   · eq porte aussi a (avatar), p (typographie), in (trois insignes au plus), ch (quatre chiffres au plus) ; m (l'ambiance) n'est
     plus publié ni relu depuis le 8 novembre 2026 (les ambiances ont quitté le Pass) ;
   · k:{dj (défis du jour relevés dans la saison), su (paliers de succès pris), no (objets possédés)} — les chiffres de la carte ;
   · wp:{k (le lundi d'avant), g}, mp:{k (le mois d'avant), g}, sp:{s, n, g, l} (la saison d'avant) — les insignes du Classement ;
   · ins : les 24 derniers insignes gagnés.
   Tout se relit en le vérifiant (psLirePublic) : un objet du bon genre, un insigne au bon format, un chiffre connu. */
// Les emplacements de ce qu'on porte et le genre d'objet de chacun.
var PS_EQ_T={c:'cadre',b:'banniere',t:'titre',q:'citation',k:'cert',a:'avatar',p:'police'};
// « Mes quatre chiffres » de la carte de trader (eq.ch, quatre au plus ; jamais un montant) et ceux d'une carte qui n'en a pas choisi.
var PS_CHIFFRES={pay:'Payouts certifiés',chal:'Challenges validés',fil:'Fils d’Ariane',sv:'Séances vérifiées',dj:'Défis relevés',su:'Paliers de succès',no:'Objets du trésor',ins:'Insignes'};
var PS_CHIFFRES_DEF=['pay','chal','fil','sv'];
// Un insigne du Classement de l'alpha : w1:2026-10-19 (la semaine), m3:2026-10 (le mois), s10:S1 (la saison), lg:or:S1 (la ligue finale).
// Depuis le 7 novembre 2026, aussi les insignes des mythes et des légendes (o:thesee, o:or30, o:cx-tit… : pass-quetes.js, PQT_INS),
// reconnus seulement s'ils sont au catalogue.
var PS_INS_RE=/^(?:(?:w|m)(?:1|3|10):\d{4}-\d{2}(?:-\d{2})?|s(?:1|3|10):S\d{1,4}|lg:[a-z]{2,16}:S\d{1,4}|o:[a-z0-9-]{2,20})$/;
function psInsOk(id){return typeof id==='string'&&id.length<=32&&PS_INS_RE.test(id)&&(id.slice(0,2)!=='o:'||(typeof PQT_INS!=='undefined'&&Object.prototype.hasOwnProperty.call(PQT_INS,id)))}
function psChOk(k){return typeof k==='string'&&Object.prototype.hasOwnProperty.call(PS_CHIFFRES,k)}
function psEntier(x,max){x=Math.round(Number(x)||0);return Math.max(0,Math.min(max||1e9,x))}
// Ce que P porte, prêt à publier : chaque emplacement avec un objet à lui et du bon genre ; ses insignes ; ses chiffres.
function psEqPublic(P){
  var eq={};if(!P||!P.eq)return eq;
  Object.keys(PS_EQ_T).forEach(function(f){var id=P.eq[f], o=psObjet(id);if(o&&o.t===PS_EQ_T[f]&&P.inv[id])eq[f]=id});
  var ins=Array.isArray(P.eq.in)?P.eq.in.filter(function(x,i,a){return psInsOk(x)&&P.ins&&P.ins[x]&&a.indexOf(x)===i}).slice(0,3):[];
  if(ins.length)eq.in=ins;
  var ch=Array.isArray(P.eq.ch)?P.eq.ch.filter(function(x,i,a){return psChOk(x)&&a.indexOf(x)===i}).slice(0,4):[];
  if(ch.length)eq.ch=ch;
  return eq;
}
// Les insignes de P, du plus récent au plus ancien (24 au plus).
function psInsListe(P,max){
  var I=(P&&P.ins&&typeof P.ins==='object')?P.ins:{};
  return Object.keys(I).filter(psInsOk).sort(function(a,b){return (Number(I[b])||0)-(Number(I[a])||0)||(a<b?-1:1)}).slice(0,max||24);
}
/* ═══ LES INSIGNES DU CLASSEMENT DE L'ALPHA ═══
   Une place tenue à la clôture d'une semaine, d'un mois, d'une saison : 1er (3 traders classés au moins), sur le podium (6 au
   moins), dans le top 10 (20 au moins) ; et la relique de la ligue où finit la saison (toujours donnée). Le classement se refait
   d'après ce que chacun a publié (public/{uid}.pass : w ou wp, m ou mp, s ou sp — psInsAlphaDe) et ton propre calcul ; chaque
   période ne se juge qu'une fois (P.insVu), un insigne ne se donne qu'une fois (P.ins[id] = l'instant), une notification le dit. */
var PS_INS_T={'1':{t:'Champion',ic:'trophee'},'3':{t:'Sur le podium',ic:'podium'},'10':{t:'Top 10',ic:'etoile'}};
var PS_INS_R={w:{'1':'legendaire','3':'epique','10':'rare'},m:{'1':'mythique','3':'legendaire','10':'epique'},s:{'1':'mythique','3':'mythique','10':'legendaire'}};
function psMoisTxt(mk){var x=new Date(mk+'-01T12:00:00');return x.toLocaleDateString('fr-FR',{month:'long'})+' '+x.getFullYear()}
function psJourCourt(iso){var x=new Date(iso+'T12:00:00');return (x.getDate()===1?'1er':x.getDate())+'\u00a0'+x.toLocaleDateString('fr-FR',{month:'short'})}
// Ce qu'est un insigne : son nom entier (« Champion de la semaine du 19 oct. »), son titre et sa période (le médaillon), son symbole, sa couleur.
function psInsInfo(id){
  if(!psInsOk(id))return null;
  if(id.slice(0,2)==='o:')return typeof pqtInsInfo==='function'?pqtInsInfo(id):null;
  var m=id.match(/^(w|m|s)(1|3|10):(.+)$/);
  if(m){
    var k=m[1], t=m[2], v=m[3], T=PS_INS_T[t], r=PS_INS_R[k][t], de, per;
    if(k==='w'){de='de la semaine du '+psJourCourt(v);per='Semaine du '+psJourCourt(v)}
    else if(k==='m'){var mt=psMoisTxt(v);de='du mois '+(/^[aeiouyéèêàâôîœ]/i.test(mt)?'d’':'de ')+mt;per=mt.charAt(0).toUpperCase()+mt.slice(1)}
    else{var S=psSaisonId(v), sn=S?S.n:v.slice(1);de='de la saison '+sn;per='Saison '+sn}
    return {id:id,k:k,t:t,nom:T.t+' '+de,titre:T.t,per:per,ic:T.ic,r:r,c:PS_RARE[r].c};
  }
  var g=id.match(/^lg:([a-z]+):(S\d+)$/), L=PS_LIGUES.find(function(x){return x.id===g[1]}), S2=psSaisonId(g[2]), n2=S2?S2.n:g[2].slice(1);
  var ln=L?L.nom:g[1];
  return {id:id,k:'lg',t:'',nom:'Relique de la ligue '+ln+' · saison '+n2,titre:'Relique de la ligue '+ln,per:'Saison '+n2,ic:'relique',r:'',c:L?L.c:'#8E8E93',lg:L?L.id:''};
}
function psInsNom(id){var I=psInsInfo(id);return I?I.nom:''}
// Le palier d'une place : « 1 », « 3 », « 10 » ou rien (assez de traders classés : 3, 6, 20).
function psInsPalier(r,nb){r=Number(r)||0;nb=Number(nb)||0;if(r<1)return '';if(r===1&&nb>=3)return '1';if(r<=3&&nb>=6)return '3';if(r<=10&&nb>=20)return '10';return ''}
// Les profils publics lus (la Communauté, sinon la cloche) ; null tant qu'ils ne sont pas là.
function psInsListePub(){
  if(typeof soc!=='undefined'&&Array.isArray(soc.public)&&soc.public.length)return soc.public;
  if(typeof notif!=='undefined'&&Array.isArray(notif.pub)&&notif.pub.length)return notif.pub;
  return null;
}
// L'alpha d'un Pass publié pour une période finie : la semaine (w, ou wp une fois la suivante commencée), le mois (m, mp), la saison (g, sp).
function psInsAlphaDe(x,kind,key){
  if(!x||typeof x!=='object')return 0;
  var g=0, a=function(o,k){return o&&typeof o==='object'&&o.k===k?o.g:0};
  if(kind==='w')g=a(x.w,key)||a(x.wp,key);
  else if(kind==='m')g=a(x.m,key)||a(x.mp,key);
  else if(kind==='s')g=x.s===key?x.g:(x.sp&&typeof x.sp==='object'&&x.sp.s===key?x.sp.g:0);
  return psEntier(g);
}
/* Ta place pour une période finie parmi les profils classables (publics, dans le Classement), toi compris si tu y es : {r (0 :
   pas classé), nb (les traders classés)} ; null si la liste des traders n'est pas encore lue. */
function psInsClasser(kind,key,mien){
  var L=psInsListePub();if(!L)return null;
  var moi=typeof sfMoi==='function'?sfMoi():'', S=typeof socProfil==='function'?socProfil():{}, nb=0, mieux=0;mien=psEntier(mien);
  L.forEach(function(u){if(!u||!u.uid||u.uid===moi||u.prive||!u.visible||!u.stats||!u.pass)return;var g=psInsAlphaDe(u.pass,kind,key);if(g>0){nb++;if(g>mien)mieux++}});
  var classe=!!(S&&S.visible&&!S.prive&&S.pseudo)&&mien>0;if(classe)nb++;
  return {r:classe?mieux+1:0,nb:nb};
}
// Donner un insigne (une seule fois) : le Grand Livre, et la cloche (après l'arrivée ; avant, il attend dans PS.insFile).
function psInsDonner(P,id){
  if(!P||!psInsOk(id))return false;
  if(!P.ins||typeof P.ins!=='object'||Array.isArray(P.ins))P.ins={};
  if(P.ins[id])return false;
  P.ins[id]=Date.now();
  psTx(P,{k:'insigne',ins:id,l:'Insigne : '+psInsNom(id)});
  var x={id:'ps-i-'+id+'-'+Date.now(),t:'pass',quoi:'insigne',ins:id,ts:Date.now()};
  if(PS.dem)psNotifier(x);else (PS.insFile=PS.insFile||[]).push(x);
  return true;
}
function psInsFlush(){var L=PS.insFile||[];PS.insFile=[];L.forEach(function(x){psNotifier(x)})}
/* Les insignes des périodes finies (à l'arrivée, quand la cloche a lu les profils, à l'ouverture du Pass) : la semaine dernière,
   le mois dernier, la saison d'avant (sa place, si la fin de saison ne l'a pas sue). Rend les insignes donnés. */
function psInsignesVerifier(sansVue){
  if(!psPeut()||PS.finEnCours)return [];
  var C=psCalc();if(!C||!psInsListePub())return [];
  var P=C.P, vu=P.insVu, neufs=[], avant=JSON.stringify(vu);
  var donne=function(id){if(psInsDonner(P,id))neufs.push(id)};
  var lw=psDec(C.sem.k,-7);
  if(vu.w!==lw){var r=psInsClasser('w',lw,psAlphaEntre(lw,psDec(C.sem.k,-1)));if(r){vu.w=lw;var t=psInsPalier(r.r,r.nb);if(t)donne('w'+t+':'+lw)}}
  var MA=psMoisAvant(C.jour.k);
  if(vu.m!==MA.k){var r2=psInsClasser('m',MA.k,psAlphaEntre(MA.de,MA.a));if(r2){vu.m=MA.k;var t2=psInsPalier(r2.r,r2.nb);if(t2)donne('m'+t2+':'+MA.k)}}
  var A=psSaisonAvant(C.S), h=A&&P.hist&&P.hist[A.id];
  if(A&&h&&vu.s!==A.id){var r3=psInsClasser('s',A.id,h.g);if(r3){vu.s=A.id;var f=P.sai&&P.sai[A.id]&&P.sai[A.id].fin;
    if(r3.r){h.r=r3.r;h.nb=r3.nb;if(f&&typeof f==='object'){f.r=r3.r;f.nb=r3.nb}}
    var t3=psInsPalier(r3.r,r3.nb);if(t3){var id3='s'+t3+':'+A.id;if(psInsDonner(P,id3)){neufs.push(id3);if(f&&typeof f==='object')(f.ins=Array.isArray(f.ins)?f.ins:[]).push(id3)}}}}
  if(neufs.length||JSON.stringify(vu)!==avant){PS.ver++;PS.memo=null;psSauver();psPublierBientot();if(!sansVue&&typeof psMajVue==='function')try{psMajVue()}catch(e){}}
  return neufs;
}
// Les chiffres de la carte qu'on ne lit pas ailleurs : défis du jour de la saison, paliers de succès, objets.
function psChiffresK(P,S){
  var su=0;Object.keys(P.suc||{}).forEach(function(id){su+=psEntier(P.suc[id],5)});
  return {dj:psSai(P,S).dj,su:su,no:psNbObjets(P)};
}
// La saison d'avant et ce qu'elle a laissé (P.hist) ; rien pour la première saison.
function psSaisonAvant(S){S=S||psSaison();var A=psSaison(psDec(S.de,-1));return A&&A.id!==S.id?A:null}
function psSp(P,S){
  var A=psSaisonAvant(S), h=A&&P.hist&&P.hist[A.id];if(!h||!(Number(h.n)>0))return null;
  var n=psEntier(h.n,PS_NMAX)||1;
  return {s:A.id,n:n,g:psEntier(h.g),l:psLigue(n).id};
}
function psPublic(){
  var C=psCalc();if(!C)return null;
  var P=C.P, eq=psEqPublic(P);
  var D=psDefis(), dm=D?{k:C.mois.k,v:D.mois.v,q:D.mois.q}:null;
  var o={s:C.S.id,n:C.N.n,g:C.g,l:C.L.id,w:{k:C.sem.k,g:C.sem.g},m:{k:C.mois.k,g:C.mois.g},d:{k:C.jour.k,g:C.jour.g},f:C.fils,eq:eq};
  if(dm)o.dm=dm;
  o.k=psChiffresK(P,C.S);
  var lw=psDec(C.sem.k,-7), MA=psMoisAvant(C.jour.k);
  o.wp={k:lw,g:psAlphaEntre(lw,psDec(C.sem.k,-1))};
  o.mp={k:MA.k,g:psAlphaEntre(MA.de,MA.a)};
  var sp=psSp(P,C.S);if(sp)o.sp=sp;
  var ins=psInsListe(P,24);if(ins.length)o.ins=ins;
  return o;
}
// La publication : seulement ce champ de public/{uid} (updateDoc), un quart de minute après le dernier changement.
function psPublierBientot(){
  clearTimeout(PS.tP);
  PS.tP=setTimeout(psPublier,15000);
}
async function psPublier(){
  if(!psPeut())return;
  var S=typeof socProfil==='function'?socProfil():{};if(!S.pseudo||S.prive)return;
  var F=window.fbFns, o=psPublic();if(!F||!F.updateDoc||!o)return;
  var sig=JSON.stringify(o);if(sig===PS.pubSig)return;
  try{await F.updateDoc(F.doc(window.fbDb,'public',currentUser.uid),{pass:o});PS.pubSig=sig;
    var u=(typeof soc!=='undefined'&&soc.public||[]).find(function(x){return x&&x.uid===currentUser.uid});if(u)u.pass=o}
  catch(e){if(e&&e.code!=='not-found')console.warn('pass, publication :',e&&(e.code||e.message))}
}
/* Le Pass d'un autre trader (son profil public) : le niveau et l'alpha de la saison en cours ; ce qu'il porte, quelle que
   soit la saison. Pour soi, le calcul d'ici (plus frais). */
function psDe(uid){
  if(!uid)return null;
  var moi=typeof sfMoi==='function'?sfMoi():(typeof currentUser!=='undefined'&&currentUser&&currentUser.uid);
  if(uid===moi&&psPeut()){var C=psCalc();if(C){
    // Appelé pour chaque photo (le cadre qu'on porte) : gardé tant que le calcul est le même. L'alpha de la semaine et du
    // mois d'avant (wp, mp) ne se calcule pas ici : psAlphaEntre.
    if(PS.deMoi&&PS.deMoiC===C)return PS.deMoi;
    var P=C.P;
    PS.deMoiC=C;
    return PS.deMoi={n:C.N.n,g:C.g,l:C.L.id,eq:psEqPublic(P),moi:1,d:C.jour.g,w:C.sem.g,m:C.mois.g,f:C.fils,
      k:psChiffresK(P,C.S),sp:psSp(P,C.S),ins:psInsListe(P,24)}}}
  var L=(typeof soc!=='undefined'&&soc.public)||(typeof notif!=='undefined'&&notif.pub)||[];
  if(PS.idxL!==L){PS.idxL=L;PS.idx={};L.forEach(function(u){if(u&&u.uid)PS.idx[u.uid]=u})}
  var u=PS.idx[uid];if(!u||!u.pass||typeof u.pass!=='object')return null;
  return psLirePublic(u.pass);
}
/* Le Pass publié d'un autre trader, vérifié champ par champ : le niveau et l'alpha seulement pour la saison en cours ; ce qu'il
   porte, ses chiffres (k), ses insignes et l'alpha de la semaine, du mois et de la saison d'avant (wp, mp, sp), d'une saison à
   l'autre. Rien d'inconnu ne passe (un objet du mauvais genre, un insigne mal formé, un chiffre qui n'existe pas). */
function psLirePublic(x){
  if(!x||typeof x!=='object')return null;
  var S=psSaison(), eq={}, X=x.eq&&typeof x.eq==='object'&&!Array.isArray(x.eq)?x.eq:{};
  Object.keys(PS_EQ_T).forEach(function(f){var id=X[f], o=psObjet(id);if(o&&o.t===PS_EQ_T[f])eq[f]=id});
  if(Array.isArray(X.in)){var ins=X.in.filter(function(z,i,a){return psInsOk(z)&&a.indexOf(z)===i}).slice(0,3);if(ins.length)eq.in=ins}
  if(Array.isArray(X.ch)){var ch=X.ch.filter(function(z,i,a){return psChOk(z)&&a.indexOf(z)===i}).slice(0,4);if(ch.length)eq.ch=ch}
  var cur=x.s===S.id, n=cur?Math.max(1,Math.min(PS_NMAX,Number(x.n)||1)):0;
  var o={n:n,g:cur?Math.max(0,Number(x.g)||0):0,l:cur?psLigue(n).id:'',eq:eq,
    w:cur&&x.w&&x.w.k===psLundi(psAuj())?Number(x.w.g)||0:0,m:cur&&x.m&&x.m.k===psAuj().slice(0,7)?Number(x.m.g)||0:0,
    d:cur&&x.d&&x.d.k===psAuj()?Number(x.d.g)||0:0,f:cur?Number(x.f)||0:0,dm:x.dm&&x.dm.k===psAuj().slice(0,7)?x.dm:null};
  var K=x.k&&typeof x.k==='object'?x.k:null;
  o.k=K?{dj:psEntier(K.dj,1e6),su:psEntier(K.su,1e4),no:psEntier(K.no,1e4)}:null;
  o.wp=x.wp&&typeof x.wp==='object'&&/^\d{4}-\d{2}-\d{2}$/.test(String(x.wp.k||''))?{k:x.wp.k,g:psEntier(x.wp.g)}:null;
  o.mp=x.mp&&typeof x.mp==='object'&&/^\d{4}-(0[1-9]|1[0-2])$/.test(String(x.mp.k||''))?{k:x.mp.k,g:psEntier(x.mp.g)}:null;
  var sp=x.sp&&typeof x.sp==='object'?x.sp:null, spn=sp?psEntier(sp.n,PS_NMAX):0;
  o.sp=sp&&/^S\d{1,4}$/.test(String(sp.s||''))&&spn>0?{s:sp.s,n:spn,g:psEntier(sp.g),l:psLigue(spn).id}:null;
  o.ins=Array.isArray(x.ins)?x.ins.filter(function(z,i,a){return psInsOk(z)&&a.indexOf(z)===i}).slice(0,24):[];
  return o;
}

/* ═══ LES CROCHETS : ce que tu fais dans la Communauté ═══ */
(function(){
  // Une publication (le Fil, le Swing, un repartage) : sf.pubie change seulement quand elle est partie.
  // Garde-fou (7 novembre 2026) : une publication du compositeur sans contenu — moins de 15 caractères, rien de joint — ne compte pas.
  if(typeof cmApresPublier==='function'){var bA=cmApresPublier;cmApresPublier=function(){
    try{if(typeof sf!=='undefined'&&sf.pubie&&sf.pubie!==PS.pubie){PS.pubie=sf.pubie;if(PS.pubVide)PS.pubVide=null;else psCompter('pub','pub:'+sf.pubie)}}catch(e){}
    return bA.apply(this,arguments)}}
  if(typeof sfPublier==='function'){var bP=sfPublier;sfPublier=async function(){
    try{var ta=document.getElementById('sf-ta'), tx=String((ta&&ta.value)||'').replace(/\s+/g,' ').trim();
      var joint=(typeof soc!=='undefined'&&Array.isArray(soc.imgs)&&soc.imgs.length)||(typeof sf!=='undefined'&&(sf.att||sf.payId||sf.chalId||sf.sd));
      PS.pubVide=tx.length<15&&!joint?1:null}catch(e){PS.pubVide=null}
    return bP.apply(this,arguments)}}
  // Une revue annotée (revues.js), une salle de marché (salles.js), un message dans la salle des traders (traders.js), un défi entre
  // amis relevé (defis.js) : de l'alpha, et les tâches qui les comptent.
  if(typeof cmvAnnoter==='function'){var bR=cmvAnnoter;cmvAnnoter=async function(){
    var av=typeof CM!=='undefined'?CM.comNeuf:null, r=await bR.apply(this,arguments);
    try{if(typeof CM!=='undefined'&&CM.comNeuf&&CM.comNeuf!==av)psCompter('rvA','rv:'+CM.comNeuf)}catch(e){}
    return r}}
  if(typeof slEntrer==='function'){var bL=slEntrer;slEntrer=async function(g){
    var r=await bL.apply(this,arguments);
    try{if(g&&g.id&&typeof SL!=='undefined'&&SL.entre===g.id&&!SL.ko)psCompter('sal','sal:'+g.id)}catch(e){}
    return r}}
  if(typeof sdtEnvoyer==='function'){var bT=sdtEnvoyer;sdtEnvoyer=async function(w){
    var t=document.getElementById('sdt-'+w+'-ta'), av=String((t&&t.value)||'').trim(), r=await bT.apply(this,arguments);
    try{var t2=document.getElementById('sdt-'+w+'-ta');if(av.length>=2&&t2&&!String(t2.value||'').trim())psCompter('sdt','sdt:'+Date.now())}catch(e){}
    return r}}
  if(typeof dfRepondre==='function'){var bF=dfRepondre;dfRepondre=function(id,oui){
    var r=bF.apply(this,arguments);
    try{var L=typeof lgEtat==='function'?lgEtat():null;if(oui&&L&&L.dr&&L.dr[id]&&L.dr[id].e==='ok')psCompter('dfa','dfa:'+id)}catch(e){}
    return r}}
  // Learning : une carte mémoire répondue, un quiz du lexique ou des leçons fini (une leçon lue se lit dans les données).
  if(typeof dicoMcAction==='function'){var bM=dicoMcAction;dicoMcAction=function(k){
    var r=bM.apply(this,arguments);try{if(k==='savais'||k==='revoir')psCompter('mem')}catch(e){}return r}}
  if(typeof dicoQzAction==='function'){var bQ=dicoQzAction;dicoQzAction=function(k){
    var av=typeof DICO!=='undefined'&&DICO.qz?!!DICO.qz.fini:true, r=bQ.apply(this,arguments);
    try{if(k==='suivante'&&!av&&DICO.qz&&DICO.qz.fini)psCompter('qz')}catch(e){}return r}}
  if(typeof lrnQzAction==='function'){var bQ2=lrnQzAction;lrnQzAction=function(k){
    var av=typeof LRN!=='undefined'&&LRN.qz?!!LRN.qz.fini:true, r=bQ2.apply(this,arguments);
    try{if(k==='suivante'&&!av&&LRN.qz&&LRN.qz.fini)psCompter('qz')}catch(e){}return r}}
  // Le quiz à la fin d'une leçon (lrnRepondre) : fini, il compte comme un quiz de Learning, une fois par leçon et par jour.
  // (bLq, pas bR : bR est déjà l'enveloppe de cmvAnnoter plus haut, dans la même fonction — var la remplacerait)
  if(typeof lrnRepondre==='function'){var bLq=lrnRepondre;lrnRepondre=function(){
    var av=typeof LRN!=='undefined'&&LRN.lq?LRN.lq.rep.every(function(x){return x!=null}):true, r=bLq.apply(this,arguments);
    try{var lq=LRN.lq;if(!av&&lq&&lq.rep.every(function(x){return x!=null}))psCompter('qz','qzl:'+lq.id)}catch(e){}return r}}
  // Un commentaire : CM.comNeuf prend l'identifiant du commentaire parti.
  if(typeof sfCommenter==='function'){var bC=sfCommenter;sfCommenter=async function(){
    var av=typeof CM!=='undefined'?CM.comNeuf:null, r=await bC.apply(this,arguments);
    try{if(typeof CM!=='undefined'&&CM.comNeuf&&CM.comNeuf!==av)psCompter('com','com:'+CM.comNeuf)}catch(e){}
    return r}}
  // Un like, une note, un vote à un sondage (sur la publication d'un autre).
  if(typeof cmVoter==='function'){var bV=cmVoter;cmVoter=async function(pid){
    var p=typeof socPost==='function'?socPost(pid):null, av=p&&typeof cmVote==='function'?cmVote(p):null;
    var r=await bV.apply(this,arguments);
    try{if(r&&av&&p&&p.uid!==sfMoi()){
      if(r.l&&!av.l)psCompter('lk','lk:'+pid);
      if(r.n&&!av.n)psCompter('nt','nt:'+pid);
      if(r.p!=null&&av.p==null)psCompter('sd','sd:'+pid);
    }}catch(e){}
    return r}}
  // Suivre un trader (une fois par trader).
  if(typeof sfSuivre==='function'){var bS=sfSuivre;sfSuivre=async function(uid){
    var d0=getUserData(), av=((d0&&d0.social&&d0.social.suivis)||[]).indexOf(uid)>=0;
    var r=await bS.apply(this,arguments);
    try{var d=getUserData(), ap=((d&&d.social&&d.social.suivis)||[]).indexOf(uid)>=0;
      if(!av&&ap){var P=psEtat(d);if(P.f.indexOf(uid)<0){P.f.push(uid);if(P.f.length>1500)P.f=P.f.slice(-1500);psCompter('suiv')}}}catch(e){}
    return r}}
  // Les likes reçus et les nouveaux abonnés : la cloche les voit arriver (notifRafraichir → notifBulles).
  if(typeof notifBulles==='function'){var bB=notifBulles;notifBulles=function(L){
    try{(L||[]).forEach(function(x){
      if(!x||!psPeut())return;
      if(x.t==='respect')psCompter('lr',null,Math.min(50,Number(x.n)||1));
      else if(x.t==='abonne'){var P=psEtat();if(P.ab.indexOf(x.uid)<0){P.ab.push(x.uid);if(P.ab.length>3000)P.ab=P.ab.slice(-3000);psCompter('ab')}}
    })}catch(e){}
    return bB.apply(this,arguments)}}
  // Le nombre d'abonnés, gardé à son plus haut (le succès « Le meneur »).
  if(typeof notifRafraichir==='function'){var bN=notifRafraichir;notifRafraichir=async function(){
    var r=await bN.apply(this,arguments);
    try{if(psPeut()){var P=psEtat(),n=psAbonnes();if(n>(P.tot.abMax||0)){P.tot.abMax=n;psChange(true)}psVisite();psInsignesVerifier()}}catch(e){}
    return r}}
  // L'arrivée : la visite du jour, puis les notifications du Pass (pas avant : le premier calcul ne notifie rien) — et les insignes
  // gagnés avant (la fin de saison au premier calcul), qui attendaient.
  if(typeof enterApp==='function'){var bE=enterApp;enterApp=async function(){
    var r=await bE.apply(this,arguments);
    try{setTimeout(function(){if(!psPeut())return;psEtat();psVerifierNiveau();PS.dem=true;psInsFlush();psVisite();psInsignesVerifier();psPublierBientot();psTachesBientot()},2500)}catch(e){}
    return r}}
  // Un onglet resté ouvert : le jour qui change compte une nouvelle visite.
  setInterval(function(){try{if(PS.dem&&!document.hidden)psVisite()}catch(e){}},10*60000);
  // Tes données qui changent (une séance, un bilan, une équation) : le calcul se refait.
  if(typeof saveUserData==='function'){var bU=saveUserData;saveUserData=function(){PS.ver++;PS.memo=null;var r=bU.apply(this,arguments);try{if(PS.dem){clearTimeout(PS.tV);PS.tV=setTimeout(function(){psVerifierNiveau();if(typeof psMajVue==='function')psMajVue();psPublierBientot()},1500)}}catch(e){}return r}}
})();
