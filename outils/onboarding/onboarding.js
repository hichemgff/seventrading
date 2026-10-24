/* ══════════════════════════════════════════════════════════════════
   L'ONBOARDING — la mise en place d'un nouvel espace (#ob)
   Un écran plein, une idée par écran, quatre chapitres : Toi (profil,
   trading, marchés), Tes comptes (situation, prop firms, comptes), Tes
   règles, la Communauté ; puis le récapitulatif et l'arrivée, qui propose
   la visite guidée (outils/tutoriel/).
   Tout se passe (« Plus tard ») sauf la situation ; on revient en arrière ;
   le brouillon (OB.s) est gardé à chaque geste — dans le navigateur
   (localStorage « jd-ob:<uid> ») et dans users/{uid}.obBrouillon — et
   l'onboarding reprend là où il s'était arrêté.
   À la fin, obEcrire pose ce que finishOnboarding posait (comptes et leurs
   achats en comptabilité, data.rules, data.setup, hasChallenge / hasFunded,
   onboarded) et ce que l'app lit aujourd'hui : profil et photo, social
   (pseudo, tags, public / privé, classement, Comparer, story), tvFuseau,
   règles de la Discipline (data.risk.regles), comptes linkés.
   Clavier : Entrée = continuer, Échap = revenir, ← → entre les étapes,
   flèches dans un groupe de choix. Rien de natif : pas de select, pas de
   case à cocher, pas de title ; fenêtres jdConfirmer / jdAlerte.
   Les comptes démo (outils/demo/, 18 octobre 2026) : « Je débute » propose
   de commencer par un compte démo (une ligne à cocher, décochée : l'onboarding
   reste celui d'avant) ; cochée, deux étapes s'ajoutent — « Ton entraînement »
   (aux règles d'une prop firm, ou libre sur son simulateur) et « Ton compte
   démo » (la firme, la formule et la taille du comparateur, ou un solde de
   départ). Brouillon : OB.s.demo = {on, type ('firme' | 'libre'), c (une carte
   de compte, ph 'demo')}. La carte d'un compte de « Tes comptes » a aussi la
   phase « Démo ». Un compte démo s'écrit comme l'assistant l'écrit : un
   challenge marqué demo, son nom « … · démo », jamais d'achat en comptabilité,
   jamais lié à un compte réel.
   ══════════════════════════════════════════════════════════════════ */
var OB={s:null,el:null,dir:1,tSave:null,apVu:{},occupe:false,res:null};
var OB_V=1;
var OB_CH=['','Toi','Tes comptes','Tes règles','Communauté','C’est prêt'];
var OB_ETAPES=[
  {id:'bienvenue',ch:0,nom:'Bienvenue'},
  {id:'toi',ch:1,nom:'Ton profil',tard:true},
  {id:'trading',ch:1,nom:'Ton trading',tard:true},
  {id:'marches',ch:1,nom:'Tes marchés',tard:true},
  {id:'situation',ch:2,nom:'Ta situation'},
  // « Je débute » et « Commencer par un compte démo » cochée : comment s'entraîner, puis le compte démo (rien de plus si
  // « Ton entraînement » est passée).
  {id:'entrainement',ch:2,nom:'Ton entraînement',tard:true,si:function(S){return S.chemin==='debut'&&obDmoOn(S)}},
  {id:'demo',ch:2,nom:'Ton compte démo',tard:true,si:function(S){return S.chemin==='debut'&&obDmoOn(S)&&!(S.passees&&S.passees.entrainement)}},
  {id:'firmes',ch:2,nom:'Tes prop firms',tard:true,si:function(S){return S.chemin!=='debut'}},
  {id:'comptes',ch:2,nom:'Tes comptes',tard:true,si:function(S){return S.chemin!=='debut'}},
  {id:'regles',ch:3,nom:'Tes règles',tard:true},
  {id:'communaute',ch:4,nom:'La communauté',tard:true},
  {id:'recap',ch:5,nom:'Récapitulatif'}
];
var OB_XP=[
  ['debut','Je débute','Moins de six mois',1],
  ['1an','Moins d’un an','Les bases sont là',2],
  ['3ans','1 à 3 ans','Une méthode rodée',3],
  ['plus','Plus de 3 ans','Du métier',4]
];
var OB_STYLES=[
  ['Scalping','Quelques secondes à quelques minutes','eclair'],
  ['Day trading','Ouvert et fermé dans la journée','soleil'],
  ['Swing','Une position sur plusieurs jours','vague']
];
var OB_MARCHES=[
  ['NQ','MNQ','Nasdaq 100'],['ES','MES','S&P 500'],['YM','MYM','Dow Jones'],
  ['RTY','M2K','Russell 2000'],['CL','MCL','Pétrole brut'],['GC','MGC','Or']
];
var OB_CHEMINS=[
  ['debut','Je débute','Pas encore de compte. On part d’une page blanche : le comparateur t’aidera à choisir le premier.','feuille'],
  ['neuf','Je viens d’acheter','Des comptes tout neufs, encore à zéro. On les crée avec leurs règles et leur prix.','sac'],
  ['encours','J’ai déjà des comptes','Un portefeuille qui tourne. On reprend chaque compte là où il en est.','porte']
];
var OB_SESSIONS=[
  ['','Pas d’horaire fixe','Tu trades quand ton plan le dit.','',''],
  ['eu','Session Européenne','Francfort et Londres, jusqu’à Wall Street.','09:00','15:30'],
  ['us','Session US','De l’ouverture à la clôture de Wall Street.','15:30','22:00'],
  ['asie','Session Asian','Tokyo, Hong Kong et Sydney, la nuit.','00:00','09:00']
];
var OB_PH={challenge:'Challenge',funded:'Financé',live:'Live',demo:'Démo'};
// S'entraîner : aux règles d'une prop firm du comparateur, ou libre (son simulateur, un solde de départ).
var OB_DMO=[
  ['firme','Aux règles d’une prop firm','Le challenge d’une firme du comparateur, pour de faux : son objectif, son drawdown et sa perte max. Rien à acheter.','regles'],
  ['libre','Libre, sur ton simulateur','Ton simulateur (Tradovate, NinjaTrader…) : un solde de départ, sans objectif ni règle imposée.','simu']
];

/* ─── Les icônes au trait (24 × 24, couleur du texte) ─── */
var OB_IC={
  carte:'<rect x="3" y="5.5" width="18" height="13" rx="3"/><path d="M3 10h18M15.5 15h2.5"/>',
  bouclier:'<path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.2-7.5 9.5-4.3-1.3-7.5-4.9-7.5-9.5V6z"/><path d="M9 12l2 2 4-4"/>',
  coffre:'<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="12" cy="12" r="3.2"/><path d="M12 8.8V7.5M12 16.5v-1.3M8.8 12H7.5M16.5 12h-1.3"/>',
  fleche:'<path d="M5 12h14M13 6l6 6-6 6"/>',
  retour:'<path d="M19 12H5M11 6l-6 6 6 6"/>',
  ok:'<path d="M5 12.5l4.2 4.2L19 7"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  moins:'<path d="M5 12h14"/>',
  crayon:'<path d="M4 20h4L19 9a2.1 2.1 0 0 0-3-3L5 17z"/><path d="M14 7l3 3"/>',
  croix:'<path d="M7 7l10 10M17 7L7 17"/>',
  photo:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  eclair:'<path d="M13 3L5 13.5h6L10 21l8-10.5h-6z"/>',
  soleil:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5V5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
  vague:'<path d="M3 15c2.5 0 2.5-6 5-6s2.5 6 5 6 2.5-6 5-6c1.3 0 2 .8 3 2"/>',
  feuille:'<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><path d="M9.5 13.5l1.8 1.8 3.4-3.6"/>',
  sac:'<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
  porte:'<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M8 6V4.5h8V6M3 11.5h18"/><path d="M11 11.5v2h2v-2"/>',
  horloge:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  pile:'<path d="M12 3l9 4.5-9 4.5-9-4.5z"/><path d="M3 12l9 4.5 9-4.5M3 16.5L12 21l9-4.5"/>',
  calendrier:'<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M9 15l2 2 4-4"/>',
  flamme:'<path d="M12 21c-3.9 0-6.5-2.6-6.5-6.2 0-3.4 2.6-5.4 3.6-8.3.9 1.6 1.7 2.4 2.9 2.9-.2-2.4.6-4.6 2.4-6.4.4 3.4 4.1 5.6 4.1 11.4 0 3.9-2.6 6.6-6.5 6.6z"/>',
  globe:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.6 2.6 14.4 0 17M12 3.5c-2.6 2.6-2.6 14.4 0 17"/>',
  cadenas:'<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  lien:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  ecran:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  podium:'<path d="M4 20V13h5v7M9 20V8h6v12M15 20v-5h5v5"/>',
  comparer:'<path d="M5 8h13l-3.5-3.5M19 16H6l3.5 3.5"/>',
  story:'<circle cx="12" cy="12" r="8.5" stroke-dasharray="3 2.4"/><circle cx="12" cy="12" r="4.2"/>',
  oeil:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  boussole:'<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  etoile:'<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.3-4.1 5.9-.9z"/>',
  profil:'<circle cx="12" cy="8.5" r="4"/><path d="M4.5 20.5c.8-3.9 3.8-6 7.5-6s6.7 2.1 7.5 6"/>',
  // Un compte démo : le symbole de la section « Démo » du menu (play_circle avec le style Apple).
  demo:'<circle cx="12" cy="12" r="8.5"/><path d="M10.2 8.6l5.2 3.4-5.2 3.4z"/>'
};
function obIco(k,c){return '<svg class="ob-ic'+(c?' '+c:'')+'" viewBox="0 0 24 24" aria-hidden="true">'+(OB_IC[k]||'')+'</svg>'}

/* ─── Petits outils ─── */
function obEsc(s){return typeof esc==='function'?esc(s):String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function obUSD(v){var n=Number(v)||0;return '$'+(Math.round(n*100)/100).toLocaleString('en-US',{minimumFractionDigits:n%1?2:0,maximumFractionDigits:2})}
function obK(t){t=Number(t)||0;return t>=1000?Math.round(t/1000)+'K':String(t)}
function obPlur(n,s,p){return n+' '+(n>1?(p||s+'s'):s)}
function obAuj(){return typeof todayISO==='function'?todayISO():new Date().toISOString().slice(0,10)}
function obCalme(){return document.documentElement.classList.contains('v2-calme')||!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}
function obCle(){var u=null;try{u=currentUser}catch(_){}return 'jd-ob:'+((u&&u.uid)||'anon')}
function obUid(){var u=null;try{u=currentUser}catch(_){}return (u&&u.uid)||'moi'}
function obId(p){return (p||'c')+Date.now().toString(36)+Math.floor(Math.random()*1e5).toString(36)}
function obPseudoOk(p){return /^[\w .\-]{3,20}$/.test(p)}
function obInitiales(){
  // Les mêmes initiales que la barre du haut (profilInitiales) : elles s'y retrouveront.
  var S=OB.s||{}, d=getUserData()||{}, P=d.profil||{};
  var x={pseudo:String(S.pseudo||'').trim(),prenom:String(S.prenom||'').trim(),nom:P.nom||''};
  if(typeof profilInitiales==='function'){try{return profilInitiales(x)}catch(_){}}
  var t=((x.prenom||'')[0]||'')+((x.nom||'')[0]||'');
  if(t)return t.toUpperCase();
  var u=null;try{u=currentUser}catch(_){}
  return (x.pseudo||(u&&u.email)||'?').slice(0,2).toUpperCase();
}
function obTeinte(){return typeof jdAvTeinte==='function'?jdAvTeinte(obUid()):210}

/* ─── Le comparateur : firmes, formules, tailles ─── */
/* Les firmes qu'on propose : celles des comptes du style déclaré (cpfFirmesCompte du comparateur) — le Scalping seul n'a pas les
   programmes du swing seul (il a le forex et la crypto) ; qui déclare le swing (sw-ob.js, swbStyle) les a toutes. */
function obModeComptes(){try{return typeof swbStyle==='function'&&swbStyle().sw?'swing':'scalping'}catch(_){return 'scalping'}}
// Les prop firms à choisir, les plus populaires d'abord (cpfFirmesCompte) ; les contrats de « Ce que tu trades » sont des futures :
// en Scalping, les firmes de futures passent devant celles de forex et de crypto.
function obFirmes(){try{
  var m=obModeComptes(), F=typeof cpfFirmesCompte==='function'?cpfFirmesCompte(m):typeof cpfFirmes==='function'?cpfFirmes():[];
  if(m!=='swing'&&typeof cpfMarcheDe==='function')F=F.filter(function(f){return cpfMarcheDe(f)==='futures'}).concat(F.filter(function(f){return cpfMarcheDe(f)!=='futures'}));
  return F;
}catch(_){return []}}
function obFirme(id){try{return id&&id!=='_autre'&&typeof cpfFirme==='function'?cpfFirme(id):null}catch(_){return null}}
// Un compte démo s'entraîne sur une évaluation : ses formules sont celles d'un challenge.
function obType(c){return c.ph==='challenge'||c.ph==='demo'?'eval':'fin'}
// L'achat d'un compte rejoint la comptabilité ; un compte démo ne s'achète jamais (son prix reste en mémoire : repassé en
// challenge, la carte le retrouve).
function obAchete(c){return !!c&&c.ph!=='demo'&&!!c.achat&&Number(c.prix)>0}
function obFormules(c){var f=obFirme(c.f);return f?((obType(c)==='eval'?f.evals:f.finances)||[]).filter(function(p){return (p.tailles||[]).length&&(typeof cpfPourCompte!=='function'||cpfPourCompte(f,p,obModeComptes()))}):[]}
function obFormule(c){return obFormules(c).filter(function(p){return p.id===c.p})[0]||null}
function obTaille(c){var p=obFormule(c);return p?((p.tailles||[]).filter(function(t){return Number(t.t)===Number(c.t)})[0]||null):null}
function obPrixDe(t){try{return typeof cpfPrix==='function'?cpfPrix(t):(t.prix==null?null:Number(t.prix))}catch(_){return null}}
function obDes(f){
  var m=null;(f.evals||[]).forEach(function(p){(p.tailles||[]).forEach(function(t){var v=obPrixDe(t);if(v!=null&&v>0&&(m==null||v<m))m=v})});
  return m;
}
function obNomFirme(c){var f=obFirme(c.f);return f?f.nom:String(c.fnom||'').trim()}
function obLogoSrc(nom){try{return typeof jdFirmeLogo==='function'?jdFirmeLogo(nom):''}catch(_){return ''}}
function obLogo(nom,cls){
  var L=obLogoSrc(nom);
  if(L)return '<span class="ob-logo'+(cls?' '+cls:'')+'"><img src="'+obEsc(L)+'" alt=""></span>';
  var col=typeof jdFirmeCouleur==='function'?jdFirmeCouleur(nom):'#8a8a8a';
  var sig=typeof jdFirmeSigle==='function'?jdFirmeSigle(nom):String(nom||'?').slice(0,2).toUpperCase();
  return '<span class="ob-logo sigle'+(cls?' '+cls:'')+'" style="--fc:'+col+'">'+obEsc(sig||'?')+'</span>';
}
function obPlateformes(){
  var P={};try{P=(typeof cpfDonnees==='function'?cpfDonnees():CPF_DEPART).plateformes||{}}catch(_){}
  var L=Object.keys(P).map(function(k){return {id:k,nom:P[k].nom||k,logo:P[k].logo||''}});
  L.sort(function(a,b){var o=['tradovate','rithmic','projectx','wealthcharts','dxfeed'];return (o.indexOf(a.id)+1||9)-(o.indexOf(b.id)+1||9)});
  L.push({id:'autre',nom:'Une autre',logo:''});
  return L;
}

/* ─── Le brouillon ─── */
function obNeuf(){
  var d=getUserData()||{}, P=d.profil||{}, So=d.social||{};
  return {v:OB_V,etape:'bienvenue',maj:Date.now(),
    pseudo:So.pseudo||'',prenom:P.prenom||'',photo:P.photo||'',mini:P.mini||'',
    xp:'',styles:[],instruments:[],plateformes:[],fuseau:d.tvFuseau||'Europe/Paris',
    chemin:'',firmes:[],comptes:[],
    regles:{eq:true,journal:true,session:'',perso:[],clipOn:true,clip:2,revenge:true,over:true,hm:{de:'',a:''}},
    commu:{prive:false,visible:true,cmp:true,story:'res'},
    demo:{on:false,type:'',c:null},
    passees:{},vues:{}};
}
function obCharger(){
  var d=getUserData()||{}, a=null, b=d.obBrouillon||null;
  try{a=JSON.parse(localStorage.getItem(obCle())||'null')}catch(_){}
  var s=(a&&b)?((a.maj||0)>=(b.maj||0)?a:b):(a||b);
  if(!s||s.v!==OB_V)return null;
  // Ce qui manquerait à un brouillon d'avant : les valeurs de départ.
  var n=obNeuf();
  Object.keys(n).forEach(function(k){if(s[k]==null)s[k]=n[k]});
  s.regles=Object.assign({},n.regles,s.regles||{});s.commu=Object.assign({},n.commu,s.commu||{});
  s.demo=Object.assign({},n.demo,s.demo&&typeof s.demo==='object'?s.demo:{});
  if(!Array.isArray(s.comptes))s.comptes=[];
  return JSON.parse(JSON.stringify(s));
}

/* ─── Le compte démo de « Je débute » ─── */
function obDmo(){var S=OB.s;if(!S.demo||typeof S.demo!=='object')S.demo={on:false,type:'',c:null};return S.demo}
function obDmoOn(S){return !!(S&&S.demo&&S.demo.on)}
// Sa carte : celle d'un compte de « Tes comptes », en phase « Démo » (les gestes et les champs des cartes la servent).
function obDmoCarte(){
  var D=obDmo();
  if(!D.c||typeof D.c!=='object'){var c=obNouveauCompte('');c.id=obId('d');c.ph='demo';c.qte=1;c.lier=false;c.edit=true;D.c=c}
  return D.c;
}
// Le compte démo sera-t-il créé ? « Je débute », la ligne cochée, les deux étapes ni passées ni laissées en route.
function obDmoPret(S){
  S=S||OB.s;
  if(!S||S.chemin!=='debut'||!obDmoOn(S))return false;
  var D=S.demo, P=S.passees||{};
  return !!(D.type&&D.c&&!P.entrainement&&!P.demo&&!obCompteManque(D.c));
}
/* Les comptes qui seront créés : les cartes complètes de « Tes comptes », ou le compte démo de « Je débute ». */
function obCartesFaites(){
  var S=OB.s;
  if(S.chemin==='debut')return obDmoPret(S)?[S.demo.c]:[];
  return S.comptes.filter(function(c){return !obCompteManque(c)});
}
// Le nom qu'il prendra sans nom saisi (assurerNoms) : la firme et la taille, « · démo » au bout.
function obDmoNomAuto(c){return (obNomFirme(c)||'Compte')+(Number(c.t)?' '+obK(c.t):'')+' · démo'}
function obSauver(){
  if(!OB.s)return;
  OB.s.maj=Date.now();
  try{localStorage.setItem(obCle(),JSON.stringify(OB.s))}catch(_){}
  clearTimeout(OB.tSave);
  OB.tSave=setTimeout(function(){
    var d=getUserData(); if(!d||d.onboarded||!OB.s)return;
    d.obBrouillon=JSON.parse(JSON.stringify(OB.s));
    window.jdSauverMuet=1;
    try{saveUserData(d)}catch(_){}finally{window.jdSauverMuet=0}
  },700);
}
function obOublier(){
  try{localStorage.removeItem(obCle())}catch(_){}
  clearTimeout(OB.tSave);
}

/* ─── Les étapes visibles, la navigation ─── */
function obVisibles(){var S=OB.s;return OB_ETAPES.filter(function(e){return !e.si||e.si(S)})}
function obEtape(){var E=obVisibles(),id=OB.s.etape;return E.filter(function(e){return e.id===id})[0]||E[0]}
function obIndex(id){var E=obVisibles();for(var i=0;i<E.length;i++)if(E[i].id===id)return i;return 0}
function obAller(id,dir){
  OB.dir=dir||1;
  OB.s.etape=id;OB.s.vues[id]=1;
  obSauver();
  obScene(true);
}
function obSuivant(){
  if(OB.occupe)return;
  var E=obVisibles(), i=obIndex(OB.s.etape), e=E[i];
  var v=obValider(e.id);
  if(v!==true){obSignaler(v);return}
  delete OB.s.passees[e.id];
  if(e.id==='comptes')OB.s.comptes.forEach(function(c){c.edit=false});
  if(e.id==='recap'){obCreer();return}
  // Une étape reprise après avoir été passée peut ramener celles qui en dépendent (« Ton entraînement » → « Ton compte
  // démo ») : la suivante se lit après.
  var E2=obVisibles(), j=E2.indexOf(e);
  if(j<0){j=i;E2=E}
  if(j<E2.length-1)obAller(E2[j+1].id,1);
}
function obPlusTard(){
  var E=obVisibles(), i=obIndex(OB.s.etape), e=E[i];
  if(!e.tard)return;
  OB.s.passees[e.id]=1;
  // Passer une étape peut retirer celles qui en dépendent (« Ton entraînement » passée : pas de compte démo) : la
  // suivante se lit après.
  var E2=obVisibles(), j=E2.indexOf(e);
  if(j<0){j=i;E2=E}
  if(j<E2.length-1)obAller(E2[j+1].id,1);
}
function obRetour(){
  var E=obVisibles(), i=obIndex(OB.s.etape);
  if(i>0)obAller(E[i-1].id,-1);
}
/* Le récapitulatif renvoie à une étape ; on y retourne. */
function obModifier(id){obAller(id,-1)}

/* ─── Ce qu'une étape exige ─── */
function obCompteManque(c){
  if(!c.f)return 'choisis sa prop firm';
  // Un compte démo « Autre » est un compte libre : sa prop firm est facultative (son simulateur).
  if(c.f==='_autre'&&c.ph!=='demo'&&!String(c.fnom||'').trim())return 'écris le nom de sa prop firm';
  if(c.f!=='_autre'){
    if(!obFormules(c).length)return 'cette prop firm n’a pas de formule '+(obType(c)==='eval'?'d’évaluation':'financée')+' dans le comparateur : choisis « Autre »';
    if(!obFormule(c))return 'choisis sa formule';
    if(!obTaille(c))return 'choisis sa taille';
  }else if(!(Number(c.t)>0))return c.ph==='demo'?'choisis son solde de départ':'choisis sa taille';
  return '';
}
function obValider(id){
  var S=OB.s;
  if(id==='toi'){var p=String(S.pseudo||'').trim();if(p&&!obPseudoOk(p))return 'Ton pseudo : 3 à 20 caractères — lettres sans accent, chiffres, espace, point, tiret.'}
  if(id==='situation'&&!S.chemin)return 'Choisis ta situation pour continuer.';
  if(id==='entrainement'&&!obDmo().type)return 'Choisis comment t’entraîner pour continuer.';
  if(id==='demo'){var md=obCompteManque(obDmoCarte());if(md)return 'Ton compte démo : '+md+'.'}
  if(id==='comptes'){
    for(var i=0;i<S.comptes.length;i++){var m=obCompteManque(S.comptes[i]);if(m)return 'Compte n°'+(i+1)+' : '+m+'.'}
  }
  return true;
}
function obSignaler(msg){
  var e=OB.el&&OB.el.querySelector('.ob-msg');
  if(e){e.textContent=msg;e.classList.remove('on');void e.offsetWidth;e.classList.add('on')}
  var go=OB.el&&OB.el.querySelector('#ob-go');
  if(go&&!obCalme()){go.classList.remove('non');void go.offsetWidth;go.classList.add('non')}
  if(OB.s.etape==='comptes'){var k=OB.s.comptes.filter(function(c){return obCompteManque(c)})[0];
    if(k&&!k.edit){OB.s.comptes.forEach(function(c){c.edit=c===k});obScene(false);
      setTimeout(function(){var e=OB.el.querySelector('.ob-cpt[data-c="'+k.id+'"]');if(e)e.scrollIntoView({block:'nearest',behavior:obCalme()?'auto':'smooth'})},40)}}
}

/* ══════════ L'ouverture ══════════ */
function obOuvrir(o){
  o=o||{};
  var d=getUserData()||{};
  if(d.onboarded&&!o.force)return;
  if(typeof cpfCharger==='function'){try{cpfCharger().then(function(){if(OB.el&&OB.el.classList.contains('on')&&/firmes|comptes/.test(OB.s.etape))obScene(false)}).catch(function(){})}catch(_){}}
  var s=o.neuf?null:obCharger();
  OB.repris=!!(s&&s.etape&&s.etape!=='bienvenue');
  OB.s=s||obNeuf();
  OB.apVu={};OB.res=null;OB.occupe=false;
  var el=document.getElementById('ob');
  if(!el){el=document.createElement('div');el.id='ob';document.body.appendChild(el)}
  el.className='ob';
  el.setAttribute('data-casse','non');
  el.removeAttribute('hidden');
  el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-labelledby','ob-titre');
  el.innerHTML=obCadreHTML();
  OB.el=el;
  document.documentElement.classList.add('ob-actif');
  obInerte(true);
  // Sous le préchargeur, l'onboarding attend qu'il ait cédé la place pour entrer en scène.
  var boot=document.getElementById('boot-overlay');
  var attendre=boot&&boot.classList.contains('active')&&!boot.classList.contains('hidden');
  el.classList.add('on');
  if(attendre){
    el.classList.add('attend');
    var t0=Date.now(),tic=setInterval(function(){
      if(!boot.classList.contains('active')||boot.classList.contains('hidden')||Date.now()-t0>15000){clearInterval(tic);el.classList.remove('attend');obScene(true)}
    },120);
  }
  obScene(true);
}
function obInerte(on){
  document.querySelectorAll('body > .hud-bar, body > .v2-tick, body > #sidebar, body > .sidebar-scrim, body > .view').forEach(function(e){
    if(on){e.setAttribute('inert','');e.setAttribute('data-ob-inerte','1')}
    else if(e.getAttribute('data-ob-inerte')){e.removeAttribute('inert');e.removeAttribute('data-ob-inerte')}
  });
}
function obFermer(){
  var el=OB.el; if(!el)return;
  el.classList.add('sort');
  obInerte(false);
  document.documentElement.classList.remove('ob-actif');
  setTimeout(function(){el.classList.remove('on','sort');el.innerHTML='';},obCalme()?0:420);
}
function obCadreHTML(){
  return '<div class="ob-fond" aria-hidden="true"><i class="ob-aur a"></i><i class="ob-aur b"></i><i class="ob-aur c"></i><div class="ob-sol"></div></div>'
    +'<header class="ob-haut">'
      +'<div class="ob-marque"><span class="ob-sceau" aria-hidden="true"></span><span class="ob-nom"><b>MINOTOR</b><span aria-label="Trading"><i>T</i><i>R</i><i>A</i><i>D</i><i>I</i><i>N</i><i>G</i></span></span></div>'
      +'<ol class="ob-prog" aria-label="Ta progression"></ol>'
      +'<div class="ob-haut-d"><span class="ob-compte" aria-hidden="true"></span>'
        +'<button type="button" class="ob-passer" data-ob="passer">Passer<span class="ob-passer-l"> la configuration</span></button></div>'
    +'</header>'
    +'<div class="ob-barre" aria-hidden="true"><i></i></div>'
    +'<main class="ob-main"><section class="ob-scene" id="ob-scene"></section><aside class="ob-apercu" id="ob-apercu" aria-label="Aperçu de ton espace"></aside></main>'
    +'<footer class="ob-pied">'
      +'<button type="button" class="ob-retour" data-ob="retour" aria-label="Étape précédente">'+obIco('retour')+'<span>Retour</span></button>'
      +'<span class="ob-clavier" aria-hidden="true"><kbd>Entrée</kbd> pour continuer · <kbd>Échap</kbd> pour revenir</span>'
      +'<span class="ob-msg" role="status" aria-live="polite"></span>'
      +'<button type="button" class="ob-tard" data-ob="tard">Plus tard</button>'
      +'<button type="button" class="ob-go" id="ob-go" data-ob="suivant"><span>Continuer</span>'+obIco('fleche')+'</button>'
    +'</footer>'
    +'<div class="ob-arrivee" id="ob-arrivee" hidden></div>'
    +'<div class="ob-sr" aria-live="polite" id="ob-annonce"></div>';
}

/* ══════════ Le dessin d'une étape ══════════ */
function obScene(entree){
  var el=OB.el; if(!el)return;
  var e=obEtape(), sc=el.querySelector('#ob-scene'), box=el.querySelector('.ob-main'), E=obVisibles(), i=obIndex(e.id);
  // Le focus et le défilement survivent à un redessin (un choix, une carte qui s'ouvre).
  var ae=document.activeElement, fk=null;
  try{if(ae&&el.contains(ae)&&(ae.matches(':focus-visible')||/^(INPUT|TEXTAREA)$/.test(ae.tagName)))fk=ae.getAttribute('data-f')}catch(_){}
  var haut=box.scrollTop;
  el.classList.toggle('hero',e.id==='bienvenue');
  el.setAttribute('data-etape',e.id);
  sc.innerHTML=obEtapeHTML(e);
  sc.classList.remove('entre','d','g');
  if(entree){
    box.style.scrollBehavior='auto';box.scrollTop=0;box.style.scrollBehavior='';
    if(!obCalme()){void sc.offsetWidth;sc.classList.add('entre',OB.dir<0?'g':'d')}
    clearTimeout(OB.tEntre);OB.tEntre=setTimeout(function(){sc.classList.remove('entre')},1100);
  }else{box.style.scrollBehavior='auto';box.scrollTop=haut;box.style.scrollBehavior=''}
  obProg();obPied();obApercu();
  if(entree){
    var t=sc.querySelector('.ob-h');
    var an=el.querySelector('#ob-annonce');
    if(an&&e.id!=='bienvenue')an.textContent='Étape '+i+' sur '+(E.length-1)+' : '+(e.nom||'');
    setTimeout(function(){
      var go=sc.querySelector('[data-auto]');
      if(go&&!('ontouchstart' in window))go.focus({preventScroll:true});
      else if(t)t.focus({preventScroll:true});
    },entree&&!obCalme()?60:0);
  }else if(fk){var f=sc.querySelector('[data-f="'+fk.replace(/"/g,'')+'"]');if(f)f.focus({preventScroll:true})}
  if(OB.repris&&entree&&e.id!=='bienvenue'){OB.repris=false;obToast('On reprend là où tu t’étais arrêté.','Recommencer','recommencer')}
}
/* Le haut : les quatre chapitres, chacun rempli de ses étapes faites. */
function obProg(){
  var el=OB.el,E=obVisibles(),e=obEtape(),i=obIndex(e.id);
  var ol=el.querySelector('.ob-prog');
  var h='';
  for(var ch=1;ch<=5;ch++){
    var L=E.filter(function(x){return x.ch===ch}); if(!L.length)continue;
    var faits=L.filter(function(x){return obIndex(x.id)<i}).length, cour=e.ch===ch;
    var p=cour?(faits+.5)/L.length:faits/L.length;
    if(e.ch>ch)p=1;
    h+='<li class="ob-pc'+(cour?' cours':'')+(e.ch>ch?' fait':'')+'"'+(cour?' aria-current="step"':'')+'><span>'+(e.ch>ch?obIco('ok','ob-pc-ok'):'')+OB_CH[ch]+'</span><i><b style="--p:'+p.toFixed(3)+'"></b></i></li>';
  }
  ol.innerHTML=h;
  var n=E.length-1, k=Math.max(1,i);
  el.querySelector('.ob-compte').textContent=e.id==='bienvenue'?'':'Étape '+k+' sur '+n;
  el.querySelector('.ob-barre i').style.setProperty('--p',(e.id==='bienvenue'?0:k/n).toFixed(3));
}
function obPied(){
  var el=OB.el,e=obEtape(),i=obIndex(e.id);
  var go=el.querySelector('#ob-go'), tard=el.querySelector('.ob-tard'), ret=el.querySelector('.ob-retour');
  ret.style.visibility=i>0?'visible':'hidden';
  tard.hidden=!e.tard;
  var txt=e.id==='recap'?'Créer mon espace':e.id==='bienvenue'?'Commencer':'Continuer';
  go.querySelector('span').textContent=txt;
  go.classList.toggle('fin',e.id==='recap');
  var v=obValider(e.id);
  go.setAttribute('aria-disabled',v===true?'false':'true');
  go.classList.toggle('bloque',v!==true);
  // Le message d'erreur s'efface dès que ce qu'il signalait est réglé (même s'il reste autre chose à faire).
  var m=el.querySelector('.ob-msg'); if(m&&(v===true||m.textContent!==v)){m.textContent='';m.classList.remove('on')}
}
function obToast(t,lien,act){
  var el=OB.el; if(!el)return;
  var x=el.querySelector('.ob-toast');
  if(!x){x=document.createElement('div');x.className='ob-toast';x.setAttribute('role','status');el.appendChild(x)}
  x.innerHTML='<span>'+obEsc(t)+'</span>'+(lien?'<button type="button" data-ob="'+act+'">'+obEsc(lien)+'</button>':'');
  x.classList.remove('on');void x.offsetWidth;x.classList.add('on');
  clearTimeout(OB.tToast);OB.tToast=setTimeout(function(){x.classList.remove('on')},6000);
}

/* Le gabarit d'une étape : chapitre, titre, phrase, puis le corps. */
function obTete(e,titre,phrase){
  var E=obVisibles().filter(function(x){return x.ch===e.ch}), k=E.indexOf(e)+1;
  return '<div class="ob-tete"><p class="ob-sur"><i class="ob-pt" aria-hidden="true"></i>'+obEsc(OB_CH[e.ch])+(E.length>1?'<span> · '+k+' sur '+E.length+'</span>':'')+'</p>'
    +'<h1 class="ob-h" id="ob-titre" tabindex="-1">'+titre+'</h1>'
    +(phrase?'<p class="ob-p">'+phrase+'</p>':'')+'</div>';
}
function obBloc(titre,aide,corps,cls){
  return '<div class="ob-bloc'+(cls?' '+cls:'')+'">'+(titre?'<div class="ob-bloc-t"><b>'+titre+'</b>'+(aide?'<span>'+aide+'</span>':'')+'</div>':'')+corps+'</div>';
}
function obEtapeHTML(e){
  var f=window['obE_'+e.id];
  return '<div class="ob-etape ob-e-'+e.id+'">'+(typeof f==='function'?f(e):'')+'</div>';
}
/* Un choix en carte : role radio (un seul) ou checkbox (plusieurs). */
function obCarte(o){
  var on=!!o.on;
  return '<button type="button" class="ob-choix'+(o.cls?' '+o.cls:'')+(on?' on':'')+'" role="'+(o.multi?'checkbox':'radio')+'" aria-checked="'+on+'"'
    +(o.multi?'':' tabindex="'+(o.tab!=null?o.tab:(on?0:-1))+'"')
    +' data-ob="'+o.act+'" data-k="'+o.k+'" data-v="'+obEsc(o.v)+'" data-f="'+obEsc(o.k+':'+o.v)+'"'+(o.style?' style="'+o.style+'"':'')+'>'
    +(o.ico?'<span class="ob-choix-i">'+o.ico+'</span>':'')
    +'<span class="ob-choix-t"><b>'+o.titre+'</b>'+(o.desc?'<span>'+o.desc+'</span>':'')+'</span>'
    +(o.plus||'')
    +'<i class="ob-coche" aria-hidden="true">'+obIco('ok')+'</i></button>';
}
/* Un groupe de cartes à choix unique : le premier élément focusable s'il n'y a pas de choix. */
function obRadios(html,label,cls){
  return '<div class="ob-grille'+(cls?' '+cls:'')+'" role="radiogroup" aria-label="'+obEsc(label)+'">'+html+'</div>';
}
function obInter(on,act,k,label,v){
  return '<button type="button" class="ob-sw'+(on?' on':'')+'" role="switch" aria-checked="'+!!on+'" aria-label="'+obEsc(label)+'" data-ob="'+act+'" data-k="'+k+'"'+(v!=null?' data-v="'+obEsc(v)+'"':'')+' data-f="sw:'+k+(v!=null?':'+obEsc(v):'')+'"><i></i></button>';
}

/* ── 0. Bienvenue ── */
function obE_bienvenue(){
  var d=getUserData()||{}, P=d.profil||{};
  var appel=P.prenom?', '+obEsc(P.prenom):'';
  var idees=[
    ['carte','Tes comptes, un par un','Challenges, financés et live : objectif, drawdown, séances et payouts.','comptes'],
    ['bouclier','Ta discipline, chaque jour','L’équation du risque le matin, tes règles cochées le soir.','discipline'],
    ['coffre','Ton argent réel','Chaque achat, chaque payout : ton net, au dollar près.','argent']
  ];
  // Les petites scènes de la visite guidée (outils/tutoriel/), si elle est chargée.
  var scene=function(k){return typeof tuIllu==='function'?'<span class="ob-idee-v" aria-hidden="true">'+tuIllu(k,'60 0 200 96')+'</span>':''};
  return '<div class="ob-hero">'
    +'<div class="ob-hero-logo"><div class="au-logo-w grand" aria-hidden="true"><span class="au-ombre"></span><span class="au-logo"></span><span class="au-arete"></span><span class="au-logo-reflet"></span></div><i class="ob-hero-anneau" aria-hidden="true"></i></div>'
    +'<p class="ob-sur ob-st" style="--i:1"><i class="ob-pt" aria-hidden="true"></i>Bienvenue'+appel+'</p>'
    +'<h1 class="ob-h ob-hero-h ob-st" id="ob-titre" tabindex="-1" style="--i:2">Ton cockpit de trader<br>de prop firms.</h1>'
    +'<p class="ob-p ob-st" style="--i:3">On met ton espace en place en trois minutes. Rien n’est figé : tout se modifie ensuite.</p>'
    +'<div class="ob-idees">'+idees.map(function(x,i){
        return '<div class="ob-idee ob-st" style="--i:'+(4+i)+'">'+scene(x[3])+'<span class="ob-idee-i">'+obIco(x[0])+'</span><b>'+x[1]+'</b><span>'+x[2]+'</span></div>';
      }).join('')+'</div>'
    +'<div class="ob-hero-act ob-st" style="--i:7">'
      +'<button type="button" class="ob-go grand" data-ob="suivant"><span>Commencer</span>'+obIco('fleche')+'</button>'
      +'<span class="ob-hero-duree">'+obIco('horloge')+'3 minutes · 4 chapitres</span>'
    +'</div>'
  +'</div>';
}

/* ── 1. Toi ── */
function obAvatarHTML(cls){
  var S=OB.s;
  return S.photo?'<span class="ob-av'+(cls?' '+cls:'')+'"><img src="'+obEsc(S.photo)+'" alt="Ta photo"></span>'
    :'<span class="ob-av vide jd-av'+(cls?' '+cls:'')+'" style="--h:'+obTeinte()+'" aria-hidden="true">'+obEsc(obInitiales())+'</span>';
}
function obE_toi(e){
  var S=OB.s, p=String(S.pseudo||'');
  var etat=!p?'':obPseudoOk(p.trim())?'ok':'ko';
  return obTete(e,'Comment on t’appelle ?','Ton pseudo s’affiche dans la Communauté et sur tes certificats. Ton e‑mail, jamais.')
    +'<div class="ob-id ob-st" style="--i:1">'
      +'<div class="ob-id-av" id="ob-av">'+obAvatarHTML('xl')+'</div>'
      +'<div class="ob-id-t"><b>Ta photo</b><span>Facultative. Sans elle, tes initiales sur ta teinte.</span>'
        +'<div class="ob-id-a"><input type="file" id="ob-file" accept="image/*" hidden>'
          +'<button type="button" class="ob-btn" data-ob="photo" data-f="photo">'+obIco('photo')+(S.photo?'Changer':'Ajouter une photo')+'</button>'
          +(S.photo?'<button type="button" class="ob-lien" data-ob="photo-x" data-f="photo-x">Retirer</button>':'')
        +'</div></div>'
    +'</div>'
    +'<label class="ob-champ ob-st" style="--i:2"><span class="ob-champ-l">Pseudo</span>'
      +'<span class="ob-in '+etat+'"><input id="ob-pseudo" data-ob-in="pseudo" data-f="pseudo" maxlength="20" autocomplete="nickname" spellcheck="false" value="'+obEsc(p)+'" placeholder="'+obEsc(S.prenom&&obPseudoOk(S.prenom)?S.prenom:'ex. Minotor')+'" data-auto>'
        +'<i class="ob-in-ok" aria-hidden="true">'+obIco('ok')+'</i></span>'
      +'<em class="ob-champ-a" id="ob-pseudo-a">'+(etat==='ko'?'3 à 20 caractères : lettres sans accent, chiffres, espace, point, tiret.':'3 à 20 caractères. Tu pourras le changer dans Mon profil.')+'</em></label>'
    +'<label class="ob-champ ob-st" style="--i:3"><span class="ob-champ-l">Prénom <small>facultatif</small></span>'
      +'<span class="ob-in"><input id="ob-prenom" data-ob-in="prenom" data-f="prenom" maxlength="40" autocomplete="given-name" value="'+obEsc(S.prenom)+'" placeholder="Ton prénom"></span>'
      +'<em class="ob-champ-a">Pour te saluer le matin. Il reste privé.</em></label>';
}

/* ── 2. Ton trading ── */
function obBarres(n){var h='';for(var i=1;i<=4;i++)h+='<i class="'+(i<=n?'on':'')+'" style="height:'+(5+i*3)+'px"></i>';return '<span class="ob-niv" aria-hidden="true">'+h+'</span>'}
function obE_trading(e){
  var S=OB.s;
  var xp=OB_XP.map(function(x,i){
    return obCarte({act:'pose',k:'xp',v:x[0],on:S.xp===x[0],titre:x[1],desc:x[2],ico:obBarres(x[3]),cls:'ob-c-xp',tab:S.xp?(S.xp===x[0]?0:-1):(i===0?0:-1)});
  }).join('');
  var st=OB_STYLES.map(function(x){
    return obCarte({act:'bascule',k:'styles',v:x[0],multi:true,on:S.styles.indexOf(x[0])>=0,titre:x[0],desc:x[1],ico:obIco(x[2]),cls:'ob-c-style'});
  }).join('');
  return obTete(e,'Comment tu trades ?','Pour régler ton espace sur ta façon de faire. Rien n’est définitif.')
    +obBloc('Depuis quand tu trades','',obRadios(xp,'Depuis quand tu trades','g4'),'ob-st" style="--i:1')
    +obBloc('Ton style','Plusieurs choix possibles','<div class="ob-grille g3">'+st+'</div>'+obModeNote(S.styles),'ob-st" style="--i:2');
}
// Le tableau de bord que donne ton style (outils/swing/mode.js) : Scalping, Swing, ou les deux — on passe de l'un à l'autre en haut.
function obModeNote(st){
  if(typeof jdModesDeStyles!=='function'||!st||!st.length)return '';
  var M=jdModesDeStyles(st),t=M.modes.length>1?'Tu auras les deux tableaux de bord, Scalping et Swing : tu passes de l’un à l’autre en haut de l’accueil.'
    :M.mode==='swing'?'Tu auras le tableau de bord Swing : ta semaine, tes positions, tes week-ends. Le Scalping reste à un clic.'
    :'Tu auras le tableau de bord Scalping : ta séance, minute par minute. Le Swing reste à un clic.';
  return '<p class="ob-discret ob-mode" role="status">'+obIco(M.modes.length>1||M.mode==='swing'?'vague':'eclair','xs')+'<span>'+t+'</span></p>';
}

/* ── 3. Tes marchés ── */
function obCourbe(k){
  // Une petite courbe propre à chaque contrat (toujours la même).
  var s=0;for(var i=0;i<k.length;i++)s=(s*31+k.charCodeAt(i))>>>0;
  var y=14,pts=[];
  for(var j=0;j<=12;j++){s=(s*16807)%2147483647;y=Math.max(3,Math.min(25,y+((s/2147483647)-.42)*7));pts.push((j*7)+','+y.toFixed(1))}
  return '<svg class="ob-mini" viewBox="0 0 84 28" aria-hidden="true"><polyline points="'+pts.join(' ')+'"/></svg>';
}
function obE_marches(e){
  var S=OB.s;
  var m=OB_MARCHES.map(function(x){
    return obCarte({act:'bascule',k:'instruments',v:x[0],multi:true,on:S.instruments.indexOf(x[0])>=0,
      titre:'<span class="ob-tk">'+x[0]+'<small>'+x[1]+'</small></span>',desc:x[2],plus:obCourbe(x[0]),cls:'ob-c-mk'});
  }).join('');
  var pl=obPlateformes().map(function(x){
    var on=S.plateformes.indexOf(x.id)>=0;
    return '<button type="button" class="ob-puce'+(on?' on':'')+'" role="checkbox" aria-checked="'+on+'" data-ob="bascule" data-k="plateformes" data-v="'+obEsc(x.id)+'" data-f="plateformes:'+obEsc(x.id)+'">'
      +(x.logo?'<span class="ob-logo xs"><img src="'+obEsc(x.logo)+'" alt=""></span>':x.id==='autre'?obIco('plus','xs'):'<span class="ob-logo xs sigle" style="--fc:#7d8597">'+obEsc(x.nom.slice(0,2))+'</span>')
      +'<span>'+obEsc(x.nom)+'</span><i class="ob-coche" aria-hidden="true">'+obIco('ok')+'</i></button>';
  }).join('');
  var fz=(typeof SG_FUSEAUX!=='undefined'?SG_FUSEAUX:[['Europe/Paris','Paris'],['America/New_York','New York'],['America/Chicago','Chicago'],['UTC','UTC']]).map(function(x){
    var on=S.fuseau===x[0];
    return '<button type="button" class="'+(on?'on':'')+'" role="radio" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" data-ob="pose" data-k="fuseau" data-v="'+x[0]+'" data-f="fuseau:'+x[0]+'">'+x[1]+'</button>';
  }).join('');
  return obTete(e,'Ce que tu trades','Tes contrats et ta plateforme. Minotor s’en sert pour tes graphiques, ton équation du risque et ton Mode Trading.')
    +obBloc('Tes contrats','Plusieurs choix possibles','<div class="ob-grille g3">'+m+'</div>','ob-st" style="--i:1')
    +obBloc('Ta plateforme','','<div class="ob-puces">'+pl+'</div>','ob-st" style="--i:2')
    +obBloc('L’heure de tes relevés Tradovate','Le fuseau de ton compte Tradovate : tes trades importés se placent à la bonne heure sur les graphiques.',
      '<div class="ob-seg" role="radiogroup" aria-label="Fuseau du relevé Tradovate">'+fz+'</div>','ob-st" style="--i:3');
}

/* ── 4. Où tu en es ── */
function obIllu(k){
  if(k==='feuille')return '<svg viewBox="0 0 120 80" aria-hidden="true"><rect class="f" x="38" y="10" width="44" height="60" rx="6"/><path class="l" d="M47 26h26M47 34h18"/><circle class="o" cx="86" cy="18" r="3"/><path class="o" d="M92 30l2-4 2 4-4 2 4 2-2 4-2-4-4-2z"/></svg>';
  if(k==='sac')return '<svg viewBox="0 0 120 80" aria-hidden="true"><rect class="f c1" x="22" y="22" width="44" height="30" rx="6"/><rect class="f c2" x="38" y="30" width="44" height="30" rx="6"/><rect class="f c3" x="54" y="38" width="44" height="30" rx="6"/><path class="l" d="M61 46h14M61 52h9"/><circle class="v" cx="90" cy="46" r="4"/></svg>';
  return '<svg viewBox="0 0 120 80" aria-hidden="true"><rect class="f" x="18" y="16" width="84" height="50" rx="8"/><path class="g" d="M28 54c8-2 10-12 18-12s9 6 16 4 10-16 18-18 9 6 12 4"/><circle class="v" cx="92" cy="32" r="3.5"/><path class="l" d="M28 26h20"/></svg>';
}
function obE_situation(e){
  var S=OB.s;
  var c=OB_CHEMINS.map(function(x,i){
    return obCarte({act:'chemin',k:'chemin',v:x[0],on:S.chemin===x[0],titre:x[1],desc:x[2],ico:'<span class="ob-illu">'+obIllu(x[3])+'</span>',cls:'ob-c-ch',tab:S.chemin?(S.chemin===x[0]?0:-1):(i===0?0:-1)});
  }).join('');
  var note='';
  if(S.chemin==='debut')note='<div class="ob-note ob-st" style="--i:2">'+obIco('boussole')+'<span><b>Parfait, on part de zéro.</b> Le comparateur t’attend : '+obFirmes().length+' prop firms, leurs prix avec code promo et notre lecture de chaque offre. La visite guidée te le montrera.</span></div>'
    +obDmoPropHTML();
  return obTete(e,'Où en es-tu avec les prop firms ?','Cela décide seulement de ce qu’on te demande ensuite.')
    +'<div class="ob-st" style="--i:1">'+obRadios(c,'Ta situation','g3 ob-chemins')+'</div>'+note;
}
/* « Je débute » : commencer par un compte démo. Décochée (au départ), rien ne change ; cochée, « Ton entraînement » et
   « Ton compte démo » suivent la situation. */
function obDmoPropHTML(){
  var on=obDmoOn(OB.s);
  return '<button type="button" class="ob-regle ob-dmo-prop ob-st'+(on?' on':'')+'" style="--i:3" role="checkbox" aria-checked="'+on+'" data-ob="dmo-on" data-f="dmo-on">'
    +'<span class="ob-regle-i">'+obIco('demo')+'</span>'
    +'<span class="ob-regle-t"><b>Commencer par un compte démo</b><span>Pour t’entraîner avant d’acheter : tes séances, ton carnet et ta discipline se suivent comme sur un vrai compte, sans argent réel.</span></span>'
    +'<i class="ob-tic" aria-hidden="true">'+obIco('ok')+'</i></button>';
}

/* ── 4 bis. Ton entraînement (« Je débute », un compte démo) ── */
function obDmoIllu(k){
  // Aux règles d'une firme : la courbe monte jusqu'à l'objectif (le drapeau, en pointillés).
  if(k==='regles')return '<svg viewBox="0 0 120 80" aria-hidden="true"><rect class="f" x="22" y="12" width="76" height="56" rx="8"/><path class="l" d="M31 23h22"/>'
    +'<path class="pt" d="M31 33H84"/><path class="mt" d="M87 26.5v12"/><path class="o" d="M87 26.5l6 2.7-6 2.7z"/>'
    +'<path class="g" d="M31 58c6-1 8-7 14-7s8 4 13 2 8-10 14-12 8-2 12-6"/><circle class="v" cx="84" cy="35" r="3"/></svg>';
  // Libre : l'écran de son simulateur, une courbe sans objectif, le symbole de la Démo.
  return '<svg viewBox="0 0 120 80" aria-hidden="true"><rect class="f" x="24" y="11" width="72" height="47" rx="7"/><path class="l" d="M52 67h16M60 58v9"/>'
    +'<path class="g" d="M33 47c6-1 8-9 14-9s8 6 13 4 8-12 14-12 7 4 11 2"/><circle class="f" cx="84" cy="21" r="6.5"/><path class="o" d="M82.2 17.8l4.8 3.2-4.8 3.2z"/></svg>';
}
function obE_entrainement(e){
  var D=obDmo();
  var c=OB_DMO.map(function(x,i){
    return obCarte({act:'dmo-type',k:'dmo',v:x[0],on:D.type===x[0],titre:x[1],desc:x[2],ico:'<span class="ob-illu">'+obDmoIllu(x[3])+'</span>',cls:'ob-c-ch ob-c-dmo',tab:D.type?(D.type===x[0]?0:-1):(i===0?0:-1)});
  }).join('');
  return obTete(e,'Comment veux‑tu t’entraîner ?','Un compte démo se suit comme un vrai : séances, relevés, carnet, équation du risque et Discipline. Il reste à part : ni ta comptabilité ni la Communauté ne le voient.')
    +'<div class="ob-st" style="--i:1">'+obRadios(c,'Ton entraînement','g2 ob-chemins')+'</div>'
    +'<p class="ob-discret ob-st" style="--i:2">'+obIco('demo','xs')+'<span>Il se range dans « Démo », sous Mes comptes. Prêt pour le vrai ? « Passer en réel » ouvre le même challenge.</span></p>';
}

/* ── 4 ter. Ton compte démo : la firme, sa formule et sa taille ; ou un solde de départ ── */
function obE_demo(e){
  var D=obDmo(), c=obDmoCarte(), libre=D.type==='libre', manque=obCompteManque(c), h;
  if(libre){
    h=obTete(e,'Ton simulateur','Un solde de départ suffit : pas d’objectif imposé. Tu y suis tes séances, ton carnet et ta discipline, comme sur un vrai compte.')
      +obBloc('Ton solde de départ','La taille de ton compte de simulation.','<div class="ob-tailles" role="radiogroup" aria-label="Solde de départ du compte démo">'
        +(typeof ONB_TAILLES!=='undefined'?ONB_TAILLES:[25000,50000,100000,150000]).map(function(t,j){var on=Number(c.t)===t;
          return '<button type="button" class="ob-taille'+(on?' on':'')+'" role="radio" aria-checked="'+on+'" tabindex="'+(on||(!c.t&&j===0)?0:-1)+'" data-ob="cpt" data-c="'+c.id+'" data-k="t" data-v="'+t+'" data-f="t:'+c.id+':'+t+'"><b>'+obK(t)+'</b></button>'}).join('')
        +'</div>','ob-st" style="--i:1');
  }else{
    h=obTete(e,'Ton challenge d’entraînement','La prop firm, sa formule et la taille : l’objectif, le drawdown et la perte max se remplissent depuis le comparateur.');
    var F=obFirmes();
    h+=obBloc('La prop firm','',F.length?'<div class="ob-puces" role="radiogroup" aria-label="Prop firm du compte démo">'
      +F.map(function(f,j){var on=c.f===f.id;
        return '<button type="button" class="ob-puce'+(on?' on':'')+'" role="radio" aria-checked="'+on+'" tabindex="'+(on||(!c.f&&j===0)?0:-1)+'" data-ob="cpt" data-c="'+c.id+'" data-k="f" data-v="'+obEsc(f.id)+'" data-f="f:'+c.id+':'+obEsc(f.id)+'">'
          +(f.logo?'<span class="ob-logo xs"><img src="'+obEsc(f.logo)+'" alt=""></span>':obLogo(f.nom,'xs'))+'<span>'+obEsc(f.nom)+'</span></button>'}).join('')+'</div>'
      :'<p class="ob-cpt-vide">Le comparateur n’est pas encore chargé. Reviens dans un instant, ou entraîne-toi en libre.</p>','ob-st" style="--i:1');
    if(c.f&&c.f!=='_autre'){
      var P=obFormules(c);
      if(!P.length)h+='<p class="ob-cpt-vide">Pas de formule d’évaluation pour cette firme dans le comparateur : choisis-en une autre, ou entraîne-toi en libre.</p>';
      else{
        h+=obBloc('Sa formule','','<div class="ob-puces" role="radiogroup" aria-label="Formule du compte démo">'
          +P.map(function(p,j){var on=c.p===p.id;return '<button type="button" class="ob-puce'+(on?' on':'')+'" role="radio" aria-checked="'+on+'" tabindex="'+(on||(!c.p&&j===0)?0:-1)+'" data-ob="cpt" data-c="'+c.id+'" data-k="p" data-v="'+obEsc(p.id)+'" data-f="p:'+c.id+':'+obEsc(p.id)+'"><span>'+obEsc(p.nom)+'</span></button>'}).join('')
          +'</div>','ob-st" style="--i:2');
        var p=obFormule(c);
        if(p)h+=obBloc('Sa taille','','<div class="ob-tailles" role="radiogroup" aria-label="Taille du compte démo">'
          +(p.tailles||[]).map(function(t,j){var on=Number(c.t)===Number(t.t);
            return '<button type="button" class="ob-taille'+(on?' on':'')+'" role="radio" aria-checked="'+on+'" tabindex="'+(on||(!c.t&&j===0)?0:-1)+'" data-ob="cpt" data-c="'+c.id+'" data-k="t" data-v="'+Number(t.t)+'" data-f="t:'+c.id+':'+Number(t.t)+'"><b>'+obK(t.t)+'</b></button>'}).join('')
          +'</div>','ob-st" style="--i:3');
      }
    }
  }
  h+='<div class="ob-dmo-fin ob-st" style="--i:4">'
    +(manque?'<p class="ob-cpt-manque">'+obIco('fleche','xs')+'Pour finir ton compte démo : '+obEsc(manque)+'.</p>':obReglPanneauHTML(c))
    +'<label class="ob-champ mini"><span class="ob-champ-l">Nom du compte <small>facultatif</small></span><span class="ob-in"><input data-ob-in="cpt" data-c="'+c.id+'" data-k="nom" data-f="nom:'+c.id+'" maxlength="40" value="'+obEsc(c.nom)+'" placeholder="'+obEsc(obDmoNomAuto(c))+'"></span></label>'
    +'</div>';
  return h;
}

/* ── 5. Tes prop firms ── */
// Les prop firms de l'étape « Chez qui tu trades ? » : les plus populaires d'abord (cpfFirmesCompte), les autres à un clic
// (24 octobre 2026 : avec celles de PropFirmMatch, le comparateur en compte près de 80). Une firme choisie reste toujours en vue.
var OB_FIRMES_N=18;
function obE_firmes(e){
  var S=OB.s, F0=obFirmes(), tout=!!OB.firmesTout;
  var F=tout?F0:F0.filter(function(f,i){return i<OB_FIRMES_N||S.firmes.indexOf(f.id)>=0}), reste=F0.length-F.length;
  var g=F.map(function(f){
    var on=S.firmes.indexOf(f.id)>=0, des=obDes(f);
    return '<button type="button" class="ob-firme'+(on?' on':'')+'" role="checkbox" aria-checked="'+on+'" data-ob="bascule" data-k="firmes" data-v="'+obEsc(f.id)+'" data-f="firmes:'+obEsc(f.id)+'" style="--fc:'+(typeof jdFirmeCouleur==='function'?jdFirmeCouleur(f.nom):'#888')+'">'
      +(f.logo?'<span class="ob-logo md"><img src="'+obEsc(f.logo)+'" alt=""></span>':obLogo(f.nom,'md'))
      +'<span class="ob-firme-t"><b>'+obEsc(f.nom)+'</b><span>'+(des!=null?'dès '+obUSD(des):'Prix au comparateur')+'</span></span>'
      +'<i class="ob-coche" aria-hidden="true">'+obIco('ok')+'</i></button>';
  }).join('');
  var autre=S.firmes.indexOf('_autre')>=0;
  g+='<button type="button" class="ob-firme autre'+(autre?' on':'')+'" role="checkbox" aria-checked="'+autre+'" data-ob="bascule" data-k="firmes" data-v="_autre" data-f="firmes:_autre">'
    +'<span class="ob-logo md vide">'+obIco('plus')+'</span><span class="ob-firme-t"><b>Une autre</b><span>Saisie à la main</span></span><i class="ob-coche" aria-hidden="true">'+obIco('ok')+'</i></button>';
  var n=S.firmes.length;
  return obTete(e,'Chez qui tu trades ?','Leurs formules, leurs règles et leurs prix viennent du comparateur Minotor : tes comptes se rempliront tout seuls.')
    +'<div class="ob-grille g-firmes ob-st" style="--i:1">'+g+'</div>'
    +(reste>0?'<button type="button" class="ob-firmes-plus ob-st" style="--i:2" data-ob="firmes-tout" data-f="firmes-tout" aria-label="Voir les '+reste+' autres prop firms du comparateur">'
      +obIco('plus')+'<span>Voir les '+reste+' autres prop firms</span></button>':'')
    +'<p class="ob-compteur ob-st" style="--i:2" aria-live="polite">'+(n?obPlur(n,'prop firm choisie','prop firms choisies'):'Choisis-en une ou plusieurs.')+'</p>';
}

/* ── 6. Tes comptes ── */
function obNouveauCompte(fid){
  var S=OB.s;
  return {id:obId('c'),f:fid||'',fnom:'',ph:'challenge',p:'',t:0,qte:1,lier:true,nom:'',obj:0,dd:0,ddType:'eod',dll:0,clip:0,buffer:0,
    prix:null,code:'',achat:true,fait:'',ouvert:obAuj(),edit:true,ajuste:false,cpf:null,regles:[]};
}
function obCompte(id){
  var S=OB.s, c=S.comptes.filter(function(c){return c.id===id})[0];
  // Le compte démo de « Je débute » se règle avec les mêmes gestes que les cartes.
  if(!c&&S.demo&&S.demo.c&&S.demo.c.id===id)c=S.demo.c;
  return c||null;
}
/* La firme, la formule ou la taille choisies : on remplit le reste depuis le comparateur. */
function obAppliquer(c){
  var f=obFirme(c.f), p=obFormule(c), t=obTaille(c);
  if(c.f==='_autre'){
    c.cpf=null;c.regles=[];
    var tt=Number(c.t)||0;
    // Un compte démo libre (son simulateur) : ni objectif ni drawdown imposés, sauf s'il en fixe un (« Ajuster »).
    if(c.ph==='demo'){if(!c.man_obj)c.obj=0;if(!c.man_dd){c.dd=0;c.dll=0;c.clip=0}return}
    if(tt>0&&!c.man_obj)c.obj=typeof onbCible==='function'?onbCible(tt,c.ph==='challenge'?'challenge':'funded'):Math.round(tt*.06);
    return;
  }
  if(!(f&&p&&t)){c.cpf=null;return}
  var R={};
  // Un compte live : la règle du compte live que décrit le comparateur (le PRO+ de Take Profit Trader), pas celle du financé.
  try{R=wcfReglages(f,p,t,obType(c),c.ph==='live')}catch(_){R={size:Number(t.t)}}
  var size=Number(R.size||t.t)||0;
  c.t=size;
  c.obj=obType(c)==='eval'?(Number(R.objectif)||(typeof onbCible==='function'?onbCible(size,'challenge'):Math.round(size*.06))):(typeof objectifFundedDefaut==='function'?objectifFundedDefaut(size):Math.round(size*.025));
  c.dd=Number(R.dd)||0;c.ddType=R.ddType||'eod';c.dll=Number(R.dll)||0;c.clip=Number(R.clip)||0;c.buffer=Number(R.buffer)||0;
  c.prix=obType(c)==='eval'&&R.prix!=null?Number(R.prix):null;
  c.code=R.code||'';c.regles=R.regles||[];
  c.cpf={f:f.id,p:p.id,t:size,type:obType(c),formule:p.nom};
  c.man_obj=false;c.man_prix=false;
}
function obCompteNom(c,court){
  var n=String(c.nom||'').trim(); if(n)return n;
  var f=obNomFirme(c)||'Compte';
  if(court&&f.length>16)f=f.split(' ')[0];
  // Un compte démo garde « · démo » au bout de son nom automatique (assurerNoms).
  return f+(Number(c.t)?' '+obK(c.t):'')+(c.ph==='demo'?' · démo':'');
}
// Le logo d'une carte : celui de sa firme ; un compte démo libre (sans firme) a le symbole de la Démo.
function obLogoCarte(c,cls){
  var nomF=obNomFirme(c);
  if(!nomF&&c.ph==='demo')return '<span class="ob-logo '+(cls||'')+' ob-dmo-logo">'+obIco('demo','xs')+'</span>';
  return obLogo(nomF,cls);
}
// Son objectif en mots : un compte démo libre n'en a pas.
function obObjTxt(c){return c.ph==='demo'&&!(Number(c.obj)>0)?'sans objectif':'objectif '+obUSD(c.obj)}
/* Les cartes suivent les prop firms choisies à l'étape d'avant : chaque firme cochée reçoit sa carte, une fois ;
   une firme décochée emporte sa carte de départ tant qu'elle est vide (un compte déjà rempli reste, une carte
   retirée à la main ne revient pas). */
function obSemer(){
  var S=OB.s, change=false;
  if(!Array.isArray(S._semesF))S._semesF=S._semes?S.firmes.slice():[];
  S.comptes=S.comptes.filter(function(c){
    var vide=c.auto&&!c.p&&!(Number(c.t)>0)&&!String(c.fnom||'').trim()&&!String(c.nom||'').trim();
    if(vide&&(c.f?S.firmes.indexOf(c.f)<0:S.firmes.length>0)){
      change=true;S._semesF=S._semesF.filter(function(x){return x!==c.f});return false;
    }
    return true;
  });
  var L=S.firmes.length?S.firmes:(S.comptes.length?[]:['']);
  L.forEach(function(fid){
    if(S._semesF.indexOf(fid)>=0||S.comptes.length>=6)return;
    S._semesF.push(fid);
    var c=obNouveauCompte(fid);c.auto=true;c.edit=false;
    S.comptes.push(c);change=true;
  });
  // Une seule carte ouverte : la première encore à remplir, si aucune ne l'est.
  if(change&&!S.comptes.some(function(c){return c.edit})){var k=S.comptes.filter(function(c){return obCompteManque(c)})[0];if(k)k.edit=true}
  S._semes=1;
  if(change)obSauver();
}
function obE_comptes(e){
  var S=OB.s, enCours=S.chemin==='encours';
  obSemer();
  var n=S.comptes.length;
  var cartes=S.comptes.map(function(c,i){return obCompteHTML(c,i,enCours)}).join('');
  return obTete(e,enCours?'Ton portefeuille':'Tes comptes',enCours
      ?'Reprends chaque compte tel qu’il est : sa formule, sa taille et ce que tu as déjà fait dessus.'
      :'Un compte par carte : la formule et la taille suffisent, objectif et drawdown se remplissent seuls.')
    +'<div class="ob-cpts">'+(n?cartes:'<div class="ob-vide">'+obIco('carte')+'<b>Aucun compte pour l’instant</b><span>Ajoute le premier, ou passe : tu les créeras depuis le tableau de bord.</span></div>')+'</div>'
    +'<button type="button" class="ob-ajout" data-ob="cpt-ajout" data-f="cpt-ajout">'+obIco('plus')+'Ajouter un compte</button>';
}
function obCompteHTML(c,i,enCours){
  var manque=obCompteManque(c), F=obFirme(c.f), nomF=obNomFirme(c);
  if(!c.edit&&manque){
    return '<div class="ob-cpt ferme incomplet" data-c="'+c.id+'">'
      +'<span class="ob-cpt-n">'+(i+1)+'</span>'+(nomF?obLogo(nomF,'sm'):'<span class="ob-logo sm vide">'+obIco('plus','xs')+'</span>')
      +'<span class="ob-cpt-r"><b>'+(nomF?obEsc(obCompteNom(c)):'Nouveau compte')+'</b><span><i class="ob-ph '+c.ph+'">'+OB_PH[c.ph]+'</i>À compléter : '+obEsc(manque)+'</span></span>'
      +'<button type="button" class="ob-btn sm" data-ob="cpt-edit" data-c="'+c.id+'" data-f="edit:'+c.id+'">Compléter</button>'
      +'<button type="button" class="ob-icb" data-ob="cpt-x" data-c="'+c.id+'" data-f="x:'+c.id+'" aria-label="Retirer ce compte" data-tip="Retirer">'+obIco('croix')+'</button>'
    +'</div>';
  }
  if(!c.edit&&!manque){
    var p=obFormule(c);
    var tot=obAchete(c)?c.prix*(c.qte||1):0;
    return '<div class="ob-cpt ferme" data-c="'+c.id+'">'
      +'<span class="ob-cpt-n">'+(i+1)+'</span>'+obLogoCarte(c,'sm')
      +'<span class="ob-cpt-r"><b>'+obEsc(obCompteNom(c))+(c.qte>1?' <em>× '+c.qte+'</em>':'')+'</b>'
        +'<span><i class="ob-ph '+c.ph+'">'+OB_PH[c.ph]+'</i>'+(p?obEsc(p.nom)+' · ':'')+obObjTxt(c)+(c.dd?' · drawdown '+obUSD(c.dd):'')+(tot?' · achat '+obUSD(tot):'')+'</span></span>'
      +'<button type="button" class="ob-icb" data-ob="cpt-edit" data-c="'+c.id+'" data-f="edit:'+c.id+'" aria-label="Modifier ce compte" data-tip="Modifier">'+obIco('crayon')+'</button>'
      +'<button type="button" class="ob-icb" data-ob="cpt-x" data-c="'+c.id+'" data-f="x:'+c.id+'" aria-label="Retirer ce compte" data-tip="Retirer">'+obIco('croix')+'</button>'
    +'</div>';
  }
  var S=OB.s, h='<div class="ob-cpt ouvert" data-c="'+c.id+'">'
    +'<div class="ob-cpt-h"><span class="ob-cpt-n">'+(i+1)+'</span><b>'+(nomF||(c.ph==='demo'&&c.f==='_autre'&&Number(c.t)>0)?obEsc(obCompteNom(c)):'Nouveau compte')+'</b>'
      +'<button type="button" class="ob-icb" data-ob="cpt-x" data-c="'+c.id+'" data-f="x:'+c.id+'" aria-label="Retirer ce compte" data-tip="Retirer">'+obIco('croix')+'</button></div>';
  // La prop firm : celles choisies à l'étape d'avant, sinon toutes.
  var ids=S.firmes.filter(function(x){return x!=='_autre'&&obFirme(x)});
  if(c.f&&c.f!=='_autre'&&ids.indexOf(c.f)<0)ids.push(c.f);
  var tout=c.tout||!ids.length;
  var L=tout?obFirmes().map(function(f){return f.id}):ids;
  h+='<div class="ob-cpt-l">Prop firm</div><div class="ob-puces" role="radiogroup" aria-label="Prop firm du compte '+(i+1)+'">'
    +L.map(function(fid){var f=obFirme(fid);if(!f)return '';var on=c.f===fid;
      return '<button type="button" class="ob-puce'+(on?' on':'')+'" role="radio" aria-checked="'+on+'" tabindex="'+(on||(!c.f&&fid===L[0])?0:-1)+'" data-ob="cpt" data-c="'+c.id+'" data-k="f" data-v="'+obEsc(fid)+'" data-f="f:'+c.id+':'+obEsc(fid)+'">'
        +(f.logo?'<span class="ob-logo xs"><img src="'+obEsc(f.logo)+'" alt=""></span>':'')+'<span>'+obEsc(f.nom)+'</span></button>'}).join('')
    +'<button type="button" class="ob-puce'+(c.f==='_autre'?' on':'')+'" role="radio" aria-checked="'+(c.f==='_autre')+'" tabindex="-1" data-ob="cpt" data-c="'+c.id+'" data-k="f" data-v="_autre" data-f="f:'+c.id+':_autre">'+obIco('plus','xs')+'<span>Autre</span></button>'
    +(!tout?'<button type="button" class="ob-lien" data-ob="cpt-tout" data-c="'+c.id+'" data-f="tout:'+c.id+'">Toutes les prop firms</button>':'')
    +'</div>';
  // Un compte démo « Autre » est libre : sa prop firm (ou la plateforme de son simulateur) est facultative.
  if(c.f==='_autre')h+='<label class="ob-champ mini"><span class="ob-champ-l">Nom de la prop firm'+(c.ph==='demo'?' <small>facultatif</small>':'')+'</span><span class="ob-in"><input data-ob-in="cpt" data-c="'+c.id+'" data-k="fnom" data-f="fnom:'+c.id+'" maxlength="40" value="'+obEsc(c.fnom)+'" placeholder="'+(c.ph==='demo'?'Vide : un compte libre, ton simulateur':'ex. Earn2Trade')+'" list="propfirm-list"></span></label>';
  // La phase (« Démo » : un compte pour t'entraîner, rangé à part)
  h+='<div class="ob-cpt-l">Phase</div><div class="ob-seg ob-phases" role="radiogroup" aria-label="Phase du compte '+(i+1)+'">'
    +['challenge','funded','live','demo'].map(function(ph){var on=c.ph===ph;
      return '<button type="button" class="'+(on?'on':'')+'" role="radio" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" data-ob="cpt" data-c="'+c.id+'" data-k="ph" data-v="'+ph+'" data-f="ph:'+c.id+':'+ph+'"><i class="ob-ph-pt '+ph+'"></i>'+OB_PH[ph]+'</button>'}).join('')
    +'</div>';
  if(c.f&&c.f!=='_autre'){
    var P=obFormules(c);
    if(!P.length)h+='<p class="ob-cpt-vide">Pas de formule '+(obType(c)==='eval'?'d’évaluation':'financée')+' pour cette firme dans le comparateur. Choisis « Autre » pour la saisir à la main.</p>';
    else{
      h+='<div class="ob-cpt-l">Formule</div><div class="ob-puces" role="radiogroup" aria-label="Formule">'
        +P.map(function(p,j){var on=c.p===p.id;return '<button type="button" class="ob-puce'+(on?' on':'')+'" role="radio" aria-checked="'+on+'" tabindex="'+(on||(!c.p&&j===0)?0:-1)+'" data-ob="cpt" data-c="'+c.id+'" data-k="p" data-v="'+obEsc(p.id)+'" data-f="p:'+c.id+':'+obEsc(p.id)+'"><span>'+obEsc(p.nom)+'</span></button>'}).join('')
        +'</div>';
      var p=obFormule(c);
      if(p){
        h+='<div class="ob-cpt-l">Taille</div><div class="ob-tailles" role="radiogroup" aria-label="Taille">'
          +(p.tailles||[]).map(function(t,j){var on=Number(c.t)===Number(t.t), px=obType(c)==='eval'&&c.ph!=='demo'?obPrixDe(t):null;
            return '<button type="button" class="ob-taille'+(on?' on':'')+'" role="radio" aria-checked="'+on+'" tabindex="'+(on||(!c.t&&j===0)?0:-1)+'" data-ob="cpt" data-c="'+c.id+'" data-k="t" data-v="'+Number(t.t)+'" data-f="t:'+c.id+':'+Number(t.t)+'"><b>'+obK(t.t)+'</b>'+(px!=null?'<span>'+obUSD(px)+'</span>':'')+'</button>'}).join('')
          +'</div>';
      }
    }
  }else if(c.f==='_autre'){
    h+='<div class="ob-cpt-l">'+(c.ph==='demo'?'Solde de départ':'Taille')+'</div><div class="ob-tailles" role="radiogroup" aria-label="'+(c.ph==='demo'?'Solde de départ':'Taille')+'">'
      +(typeof ONB_TAILLES!=='undefined'?ONB_TAILLES:[25000,50000,100000,150000]).map(function(t,j){var on=Number(c.t)===t;
        return '<button type="button" class="ob-taille'+(on?' on':'')+'" role="radio" aria-checked="'+on+'" tabindex="'+(on||(!c.t&&j===0)?0:-1)+'" data-ob="cpt" data-c="'+c.id+'" data-k="t" data-v="'+t+'" data-f="t:'+c.id+':'+t+'"><b>'+obK(t)+'</b></button>'}).join('')
      +'</div>';
  }
  if(!manque)h+=obReglagesHTML(c,enCours);
  else h+='<p class="ob-cpt-manque">'+obIco('fleche','xs')+'Pour finir ce compte : '+obEsc(manque)+'.</p>';
  h+='<div class="ob-cpt-pied"><button type="button" class="ob-lien rouge" data-ob="cpt-x" data-c="'+c.id+'">Retirer ce compte</button>'
    +(!manque?'<button type="button" class="ob-btn" data-ob="cpt-ok" data-c="'+c.id+'" data-f="ok:'+c.id+'">'+obIco('ok')+'Valider ce compte</button>':'')+'</div>';
  return h+'</div>';
}
/* Ce que le comparateur a rempli, et ce que le trader ajuste. */
function obReglagesHTML(c,enCours){
  return obReglPanneauHTML(c)+obOptionsHTML(c,enCours);
}
/* Le panneau des règles : rempli depuis le comparateur (ou à la main), « Ajuster » ouvre les champs. Un compte démo n'a
   pas de prix (rien à acheter) ; libre, il n'a ni objectif ni drawdown imposés (« aucun »). */
function obReglPanneauHTML(c){
  var dd=typeof ddTypeNom==='function'?ddTypeNom(c.ddType):({eod:'EOD',trailing:'trailing',statique:'statique'}[c.ddType]||'EOD'), dm=c.ph==='demo';
  var lig=function(l,v,k){return '<div class="ob-r"><span>'+l+'</span><b>'+v+'</b></div>'};
  var champ=function(l,k,v,ph){return '<label class="ob-champ mini"><span class="ob-champ-l">'+l+'</span><span class="ob-in usd"><input type="number" inputmode="decimal" min="0" step="any" data-ob-in="cpt" data-c="'+c.id+'" data-k="'+k+'" data-f="'+k+':'+c.id+'" value="'+(v==null||v===''?'':obEsc(v))+'" placeholder="'+(ph||'0')+'"></span></label>'};
  var h='<div class="ob-regl">'
    +'<div class="ob-regl-h">'+obIco('etoile','xs')+'<span>'+(c.cpf?'Rempli depuis le comparateur':dm?'Aucune règle imposée : à toi d’en fixer':'Valeurs de départ, à ajuster')+'</span>'
      +'<button type="button" class="ob-lien" data-ob="cpt-ajuste" data-c="'+c.id+'" data-f="aj:'+c.id+'">'+(c.ajuste?'Fermer':'Ajuster')+'</button></div>';
  if(c.ajuste){
    h+='<div class="ob-regl-g">'+champ(c.ph==='challenge'||dm?'Objectif ($)':'Objectif de payout ($)','obj',dm&&!c.obj?'':c.obj,dm?'aucun':'')+champ('Drawdown ($)','dd',dm&&!c.dd?'':c.dd,dm?'aucun':'')
      +champ('Perte max par jour ($)','dll',dm&&!c.dll?'':c.dll,dm?'aucune':'')+(dm?'':champ('Prix payé ($)','prix',c.prix,'—'))+'</div>';
  }else{
    h+='<div class="ob-regl-g">'
      +lig(c.ph==='challenge'||dm?'Objectif':'Objectif de payout',dm&&!(c.obj>0)?'aucun':obUSD(c.obj))
      +lig('Drawdown',c.dd?obUSD(c.dd)+' <small>'+dd+'</small>':dm?'aucun':'—')
      +lig('Perte max / jour',c.dll?obUSD(c.dll):'aucune')
      +(c.clip?lig('Contrats max',c.clip+' minis'):'')
      +(c.ph==='funded'&&c.buffer?lig('Buffer',obUSD(c.buffer)):'')
      +(dm?'':lig('Prix',c.prix!=null&&c.prix!==''?obUSD(c.prix)+(c.code?' <small>code '+obEsc(c.code)+'</small>':''):'—'))
      +'</div>';
  }
  return h+'</div>';
}
/* Combien, liés ou non, l'achat en comptabilité, et pour un compte en cours : sa date et son résultat. */
function obOptionsHTML(c,enCours){
  var h='';
  h+='<div class="ob-opts">'
    +'<div class="ob-opt"><span class="ob-opt-t"><b>Combien de comptes identiques</b><em>Chacun aura sa carte et son carnet.</em></span>'
      +'<span class="ob-pas"><button type="button" data-ob="cpt-qte" data-c="'+c.id+'" data-v="-1" data-f="q-:'+c.id+'" aria-label="Un de moins">'+obIco('moins')+'</button><b aria-live="polite">'+(c.qte||1)+'</b><button type="button" data-ob="cpt-qte" data-c="'+c.id+'" data-v="1" data-f="q+:'+c.id+'" aria-label="Un de plus">'+obIco('plus')+'</button></span></div>'
    +(c.qte>1?'<div class="ob-opt"><span class="ob-opt-t"><b>Les lier ensemble</b><em>'+(c.ph==='demo'?'Tradés ensemble, entre comptes démo : un seul CSV, une seule note, une seule courbe.':'Tradés ensemble : un seul CSV, une seule note, une seule courbe.')+'</em></span>'+obInter(c.lier,'cpt-sw','lier:'+c.id,'Lier ces comptes')+'</div>':'')
    +(Number(c.prix)>0&&c.ph!=='demo'?'<div class="ob-opt"><span class="ob-opt-t"><b>Ajouter l’achat à ma comptabilité</b><em>'+obUSD(c.prix)+(c.qte>1?' × '+c.qte+' = '+obUSD(c.prix*c.qte):'')+(enCours?', à la date d’ouverture':', daté d’aujourd’hui')+'.</em></span>'+obInter(c.achat,'cpt-sw','achat:'+c.id,'Ajouter l’achat à ma comptabilité')+'</div>':'')
    +(c.ph==='demo'?'<p class="ob-dmo-dit">'+obIco('demo','xs')+'<span>Un compte démo : rangé dans « Démo », hors de ta comptabilité et de la Communauté.</span></p>':'')
    +(enCours?'<div class="ob-opt deux"><label class="ob-champ mini"><span class="ob-champ-l">Ouvert le</span><span class="ob-in"><input type="date" max="'+obAuj()+'" data-ob-in="cpt" data-c="'+c.id+'" data-k="ouvert" data-f="ouv:'+c.id+'" value="'+obEsc(c.ouvert||'')+'"></span></label>'
      +'<label class="ob-champ mini"><span class="ob-champ-l">Déjà réalisé ($)</span><span class="ob-in usd"><input type="number" inputmode="decimal" step="any" data-ob-in="cpt" data-c="'+c.id+'" data-k="fait" data-f="fait:'+c.id+'" value="'+obEsc(c.fait)+'" placeholder="0"></span><em class="ob-champ-a">Ton gain (ou ta perte) depuis l’ouverture.</em></label></div>':'')
    +'<label class="ob-champ mini"><span class="ob-champ-l">Nom du compte <small>facultatif</small></span><span class="ob-in"><input data-ob-in="cpt" data-c="'+c.id+'" data-k="nom" data-f="nom:'+c.id+'" maxlength="40" value="'+obEsc(c.nom)+'" placeholder="'+obEsc(c.ph==='demo'?obDmoNomAuto(c):obNomFirme(c)+' '+obK(c.t))+'"></span></label>'
  +'</div>';
  return h;
}

/* ── 7. Tes règles ── */
function obBiblio(cat){
  // Les textes de la bibliothèque de la Discipline (DSC_BIBLIO), pour rester d'accord avec elle.
  var B=typeof DSC_BIBLIO!=='undefined'?DSC_BIBLIO:null;
  var def={routine:[['Équation du risque remplie','Les douze paramètres posés avant d’entrer en séance.'],['Journal de trading rempli','Captures, notes et note sur 10, après la séance.']],
    mental:[['Pas de revenge trading','Ne pas vouloir récupérer une perte : après un trade perdant, je ne rouvre pas pour me refaire.'],['Pas d’overtrading','Être patient : pas d’opportunité claire, pas de trade. Je ne surtrade pas pour m’occuper.']]};
  if(!B)return def[cat];
  var g=B.filter(function(x){return x[0]===(cat==='routine'?'Routine':'Mental')})[0];
  return g&&g[2]&&g[2].length>=2?g[2]:def[cat];
}
function obRegleCarte(k,on,titre,desc,ico){
  return '<button type="button" class="ob-regle'+(on?' on':'')+'" role="checkbox" aria-checked="'+on+'" data-ob="regle" data-k="'+k+'" data-f="regle:'+k+'">'
    +'<span class="ob-regle-i">'+obIco(ico)+'</span><span class="ob-regle-t"><b>'+titre+'</b><span>'+desc+'</span></span>'
    +'<i class="ob-tic" aria-hidden="true">'+obIco('ok')+'</i></button>';
}
function obE_regles(e){
  var S=OB.s, R=S.regles, rt=obBiblio('routine'), mt=obBiblio('mental');
  var ses=OB_SESSIONS.map(function(x,i){
    var on=R.session===x[0];
    return '<button type="button" class="ob-ses'+(on?' on':'')+'" role="radio" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" data-ob="pose-r" data-k="session" data-v="'+x[0]+'" data-f="ses:'+x[0]+'">'
      +'<b>'+x[1]+'</b>'+(x[3]?'<span class="ob-ses-h">'+x[3]+' → '+x[4]+'</span>':'')+'<span>'+x[2]+'</span></button>';
  }).join('');
  var perso=(R.perso||[]).map(function(h,i){return '<span class="ob-hm">'+h.de+' → '+h.a+'<button type="button" data-ob="hm-x" data-v="'+i+'" aria-label="Retirer ces horaires">'+obIco('croix')+'</button></span>'}).join('');
  var n=obNbRegles();
  return obTete(e,'Tes règles du jeu','Elles forment ta checklist du soir dans Discipline. Garde celles que tu veux tenir, tu en ajouteras d’autres quand tu voudras.')
    +obBloc('Ta routine','',obRegleCarte('eq',R.eq,obEsc(rt[0][0]),obEsc(rt[0][1]),'calendrier')+obRegleCarte('journal',R.journal,obEsc(rt[1][0]),obEsc(rt[1][1]),'feuille'),'ob-st ob-regles" style="--i:1')
    +obBloc('Tes horaires','En heure de Paris, pour tous tes comptes.',
      '<div class="ob-grille g4 ob-sess" role="radiogroup" aria-label="Session de trading">'+ses+'</div>'
      +'<div class="ob-hman"><span class="ob-hman-t">Tes propres horaires</span><span class="ob-in sm"><input type="time" data-ob-in="hm" data-k="de" data-f="hm-de" value="'+obEsc(R.hm.de)+'" aria-label="Début"></span><em>→</em>'
        +'<span class="ob-in sm"><input type="time" data-ob-in="hm" data-k="a" data-f="hm-a" value="'+obEsc(R.hm.a)+'" aria-label="Fin"></span>'
        +'<button type="button" class="ob-btn sm" data-ob="hm-ajout" data-f="hm-ajout">'+obIco('plus')+'Ajouter</button>'+perso+'</div>','ob-st" style="--i:2')
    +obBloc('Ta taille','Le nombre de contrats que tu t’autorises par trade.',
      '<div class="ob-clip'+(R.clipOn?' on':'')+'">'+obInter(R.clipOn,'regle','clipOn','Limiter ma taille')
        +'<span class="ob-pas"><button type="button" data-ob="clip" data-v="-1" data-f="clip-" aria-label="Un contrat de moins">'+obIco('moins')+'</button><b>'+R.clip+'</b><button type="button" data-ob="clip" data-v="1" data-f="clip+" aria-label="Un contrat de plus">'+obIco('plus')+'</button></span>'
        +'<span class="ob-clip-t"><b>'+R.clip+' contrat'+(R.clip>1?'s':'')+' au maximum</b><span>par trade, sur tous tes comptes</span></span></div>','ob-st" style="--i:3')
    +obBloc('Ton mental','',obRegleCarte('revenge',R.revenge,obEsc(mt[0][0]),obEsc(mt[0][1]),'flamme')+obRegleCarte('over',R.over,obEsc(mt[1][0]),obEsc(mt[1][1]),'pile'),'ob-st ob-regles" style="--i:4')
    +'<p class="ob-compteur ob-st" style="--i:5" aria-live="polite">'+(n?obPlur(n,'règle','règles')+' dans ta checklist du soir':'Aucune règle : ta Discipline partira vide.')+'</p>';
}
function obReglesListe(){
  var R=OB.s.regles, L=[], rt=obBiblio('routine'), mt=obBiblio('mental');
  if(R.eq)L.push([rt[0][0],rt[0][1]]);
  if(R.journal)L.push([rt[1][0],rt[1][1]]);
  var s=OB_SESSIONS.filter(function(x){return x[0]&&x[0]===R.session})[0];
  if(s)L.push(['Trader uniquement en '+s[1].replace('Session','session')+' ('+s[3]+' → '+s[4]+')','Hors de cette session ('+s[3]+' → '+s[4]+', heure de Paris), je ne prends aucun trade.']);
  (R.perso||[]).forEach(function(h){L.push(['Trader uniquement de '+h.de+' à '+h.a,'Hors de cette fenêtre (heure de Paris), je ne prends aucun trade.'])});
  if(R.clipOn&&R.clip>0)L.push([R.clip+' contrat'+(R.clip>1?'s':'')+' au maximum','Taille maximale par trade, sur tous mes comptes.']);
  if(R.revenge)L.push([mt[0][0],mt[0][1]]);
  if(R.over)L.push([mt[1][0],mt[1][1]]);
  return L;
}
function obNbRegles(){return obReglesListe().length}

/* ── 8. La communauté ── */
function obE_communaute(e){
  var S=OB.s, C=S.commu;
  var cartes=obCarte({act:'pose-c',k:'prive',v:'non',on:!C.prive,titre:'Profil public',desc:'Ta page, tes posts et ta régularité sont visibles par la communauté.',ico:obIco('globe'),cls:'ob-c-pub',tab:!C.prive?0:-1})
    +obCarte({act:'pose-c',k:'prive',v:'oui',on:!!C.prive,titre:'Profil privé',desc:'Comme sur Instagram : seuls les abonnés que tu acceptes voient tes séances et tes stats.',ico:obIco('cadenas'),cls:'ob-c-pub',tab:C.prive?0:-1});
  var opts='';
  if(!C.prive){
    opts='<div class="ob-opts ob-st" style="--i:2">'
      +'<div class="ob-opt"><span class="ob-opt-t i">'+obIco('podium','xs')+'<b>Apparaître dans le classement</b><em>Seulement des couleurs et des nombres de jours, jamais un montant.</em></span>'+obInter(C.visible,'sw-c','visible','Apparaître dans le classement')+'</div>'
      +'<div class="ob-opt"><span class="ob-opt-t i">'+obIco('comparer','xs')+'<b>Apparaître dans « Comparer les séances »</b><em>Tes trades (heure, prix, résultat) à côté de ceux des autres.</em></span>'+obInter(C.cmp,'sw-c','cmp','Apparaître dans Comparer les séances')+'</div>'
      +'<div class="ob-opt col"><span class="ob-opt-t i">'+obIco('story','xs')+'<b>Ta story</b><em>Ta dernière séance dans les stories de la communauté.</em></span>'
        +'<div class="ob-seg" role="radiogroup" aria-label="Ta story">'+[['res','Avec mes résultats'],['masque','Sans les montants'],['non','Pas de story']].map(function(o){var on=C.story===o[0];
          return '<button type="button" class="'+(on?'on':'')+'" role="radio" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" data-ob="pose-c" data-k="story" data-v="'+o[0]+'" data-f="story:'+o[0]+'">'+o[1]+'</button>'}).join('')+'</div></div>'
    +'</div>';
  }else opts='<div class="ob-note ob-st" style="--i:2">'+obIco('cadenas')+'<span><b>Ton profil restera discret.</b> Tu sors du classement et de « Comparer les séances ». Tu acceptes toi-même chaque abonné, et tu pourras repasser en public dans « Modifier le profil ».</span></div>';
  return obTete(e,'Toi et la communauté','Le Fil, le classement et la comparaison des séances : à toi de choisir ce que les autres voient.')
    +'<div class="ob-st" style="--i:1">'+obRadios(cartes,'Ton profil','g2')+'</div>'+opts
    +'<p class="ob-discret ob-st" style="--i:3">'+obIco('oeil','xs')+'Ton e‑mail et ton téléphone ne sont jamais montrés. Tout se règle ensuite dans Mon profil et dans la Communauté.</p>';
}

/* ── 9. Le récapitulatif ── */
function obE_recap(e){
  var S=OB.s, P=S.passees, h='';
  // o (facultatif) : {passe} dit lui-même si la ligne est passée, {aller} l'étape où mène « Modifier ».
  var ligne=function(id,ico,titre,corps,o){
    o=o||{};
    var passe=o.passe!=null?!!o.passe:(!!P[id]||!S.vues[id]), va=o.aller||id;
    return '<section class="ob-rc'+(passe?' passe':'')+' ob-st" style="--i:'+(++n)+'"><span class="ob-rc-i">'+obIco(ico)+'</span>'
      +'<div class="ob-rc-c"><b>'+titre+'</b>'+(passe?'<span class="ob-rc-p">Passé — tu pourras le régler depuis l’app.</span>':corps)+'</div>'
      +'<button type="button" class="ob-lien" data-ob="modifier" data-v="'+va+'" data-f="mod:'+va+'">'+(passe?'Compléter':'Modifier')+'</button></section>';
  };
  var n=0;
  var xp=OB_XP.filter(function(x){return x[0]===S.xp})[0];
  var toi='<div class="ob-rc-toi">'+obAvatarHTML('sm')+'<span><b>'+obEsc(S.pseudo||S.prenom||'Sans pseudo')+'</b><span>'+obEsc([xp?xp[1]:'',S.styles.join(', ')].filter(Boolean).join(' · ')||'Ton style, plus tard')+'</span></span></div>';
  h+=ligne('toi','profil','Toi',toi);
  var fz=(typeof SG_FUSEAUX!=='undefined'?SG_FUSEAUX:[]).filter(function(x){return x[0]===S.fuseau})[0];
  var pls=obPlateformes().filter(function(x){return S.plateformes.indexOf(x.id)>=0}).map(function(x){return x.nom});
  h+=ligne('marches','ecran','Tes marchés','<span>'+obEsc([S.instruments.join(', ')||'',pls.join(', '),fz?'relevés à l’heure de '+fz[1]:''].filter(Boolean).join(' · ')||'—')+'</span>');
  var ch=OB_CHEMINS.filter(function(x){return x[0]===S.chemin})[0];
  var dmoLi=function(c){
    return '<li>'+obLogoCarte(c,'xs')+'<b>'+obEsc(obCompteNom(c))+(c.qte>1?' × '+c.qte:'')+'</b><i class="ob-ph '+c.ph+'">'+OB_PH[c.ph]+'</i><span>'+obObjTxt(c)+'</span></li>';
  };
  if(S.chemin==='debut'||!S.chemin){
    var dOn=S.chemin==='debut'&&obDmoOn(S);
    h+=ligne('situation','carte','Tes comptes','<span>'+(ch?ch[1]+(dOn?' : tu commences par un compte démo, le comparateur t’attend pour ton premier vrai compte.':' : page blanche, le comparateur t’attend.'):'—')+'</span>');
    // Le compte démo de « Je débute » : sa ligne à lui.
    if(dOn){
      var dc=S.demo.c, dp=obDmoPret(S), dl=S.demo.type==='libre', df=dc&&obFormule(dc);
      h+=ligne('demo','demo','Ton compte démo',dp?'<ul class="ob-rc-l">'+dmoLi(dc)+'</ul>'
          +'<span>'+(dl?'Libre, sur ton simulateur · solde de départ '+obUSD(dc.t):'Aux règles '+(df?'de la formule '+obEsc(df.nom):'du comparateur')+' · drawdown '+(dc.dd?obUSD(dc.dd):'aucun'))
          +' · rangé dans « Démo », hors de ta comptabilité et de la Communauté.</span>':'',
        {passe:!dp,aller:S.passees.entrainement||!S.demo.type?'entrainement':'demo'});
    }
  }else{
    var C=P.comptes?[]:S.comptes.filter(function(c){return !obCompteManque(c)});
    var nb=C.reduce(function(s,c){return s+(c.qte||1)},0), achat=C.reduce(function(s,c){return s+(obAchete(c)?c.prix*(c.qte||1):0)},0);
    var nbD=C.reduce(function(s,c){return s+(c.ph==='demo'?(c.qte||1):0)},0);
    var corps=C.length?'<ul class="ob-rc-l">'+C.map(dmoLi).join('')+'</ul>'
        +'<span>'+obPlur(nb,'compte')+' créé'+(nb>1?'s':'')+(nbD?(nbD===nb?(nb>1?', tous démo':', en démo'):', dont '+nbD+' démo'):'')+(achat?' · '+obUSD(achat)+' d’achats ajoutés à ta comptabilité':'')+'</span>'
      :'<span>Aucun compte : tu les ajouteras depuis le tableau de bord.</span>';
    h+=ligne('comptes','carte','Tes comptes',corps);
  }
  var R=obReglesListe();
  h+=ligne('regles','bouclier','Tes règles',R.length?'<ul class="ob-rc-r">'+R.map(function(r){return '<li>'+obIco('ok','xs')+obEsc(r[0])+'</li>'}).join('')+'</ul>':'<span>Aucune règle pour l’instant.</span>');
  var Co=S.commu;
  h+=ligne('communaute','globe','La communauté','<span>'+(Co.prive?'Profil privé':'Profil public'+(Co.visible?' · dans le classement':'')+(Co.cmp?' · dans « Comparer »':'')+' · story '+({res:'avec tes résultats',masque:'sans les montants',non:'désactivée'}[Co.story]||''))+'</span>');
  return obTete(e,'Tout est prêt à être créé','Relis, corrige si besoin, puis entre. Tout reste modifiable ensuite.')+'<div class="ob-rcs">'+h+'</div>';
}

/* ══════════ L'aperçu : ton espace qui se construit ══════════ */
function obApercu(){
  var el=OB.el, a=el&&el.querySelector('#ob-apercu'); if(!a)return;
  var e=obEtape();
  if(e.id==='bienvenue'||e.id==='recap'){a.innerHTML='';a.hidden=true;return}
  a.hidden=false;
  var S=OB.s, vu=OB.apVu, nv=function(k){var x=!vu[k];vu[k]=1;return x?' neuf':''};
  var xp=OB_XP.filter(function(x){return x[0]===S.xp})[0];
  var tags=[].concat(xp?[xp[1]]:[],S.styles,S.instruments);
  var pls=obPlateformes().filter(function(x){return S.plateformes.indexOf(x.id)>=0});
  var s1='<div class="ob-ap-s'+(e.ch===1?' vise':'')+'"><div class="ob-ap-l">Toi</div>'
    +'<div class="ob-ap-id">'+obAvatarHTML('md')+'<span><b>'+obEsc(S.pseudo||S.prenom||'Ton pseudo')+'</b><span>'+(S.commu.prive?obIco('cadenas','xs')+'Profil privé':obIco('globe','xs')+'Profil public')+'</span></span></div>'
    +(tags.length||pls.length?'<div class="ob-ap-tags">'+tags.map(function(t){return '<span class="'+nv('t:'+t).trim()+'">'+obEsc(t)+'</span>'}).join('')
      +pls.map(function(x){return '<span class="pl'+nv('p:'+x.id)+'">'+(x.logo?'<img src="'+obEsc(x.logo)+'" alt="">':'')+obEsc(x.nom)+'</span>'}).join('')+'</div>'
      :'<div class="ob-ap-sq"><i style="width:62%"></i><i style="width:38%"></i></div>')
    +'</div>';
  // Les comptes qui seront créés : les cartes de « Tes comptes », ou le compte démo de « Je débute ».
  var C=obCartesFaites(), dOn=S.chemin==='debut'&&obDmoOn(S)&&!S.passees.entrainement;
  var s2='<div class="ob-ap-s'+(e.ch===2?' vise':'')+'"><div class="ob-ap-l">Tes comptes'+(C.length?'<em>'+C.reduce(function(s,c){return s+(c.qte||1)},0)+'</em>':'')+'</div>';
  if(C.length)s2+=C.slice(0,3).map(function(c){
      var pct=Number(c.fait)>0&&c.obj>0?Math.min(100,Number(c.fait)/c.obj*100):0;
      return '<div class="ob-ap-c'+nv('c:'+c.id+':'+c.p+':'+c.t)+'">'+obLogoCarte(c,'xs')+'<span><b>'+obEsc(obCompteNom(c,true))+(c.qte>1?' × '+c.qte:'')+'</b><span><i class="ob-ph '+c.ph+'">'+OB_PH[c.ph]+'</i>'+(c.ph==='demo'&&!(Number(c.obj)>0)?'sans objectif':obUSD(c.obj))+'</span></span><i class="ob-ap-bar"><b style="width:'+pct+'%"></b></i></div>';
    }).join('')+(C.length>3?'<div class="ob-ap-plus">+ '+(C.length-3)+' autre'+(C.length>4?'s':'')+'</div>':'');
  else if(dOn)s2+='<div class="ob-ap-vide">'+obIco('demo','xs')+'Ton compte démo se prépare.</div>';
  else if(S.chemin==='debut')s2+='<div class="ob-ap-vide">'+obIco('boussole','xs')+'Page blanche : le comparateur t’attend.</div>';
  else s2+=S.firmes.length?'<div class="ob-ap-logos">'+S.firmes.filter(function(x){return x!=='_autre'}).slice(0,6).map(function(fid){var f=obFirme(fid);return f?obLogo(f.nom,'sm'+nv('f:'+fid)):''}).join('')+'</div>'
      :'<div class="ob-ap-sq"><i style="width:80%"></i><i style="width:55%"></i></div>';
  s2+='</div>';
  var R=obReglesListe(), vuR=!!S.vues.regles;
  var s3='<div class="ob-ap-s'+(e.ch===3?' vise':'')+'"><div class="ob-ap-l">Ta checklist du soir'+(vuR&&R.length?'<em>'+R.length+'</em>':'')+'</div>'
    +(vuR?(R.length?R.slice(0,4).map(function(r){return '<div class="ob-ap-r'+nv('r:'+r[0])+'"><i>'+obIco('ok')+'</i>'+obEsc(r[0])+'</div>'}).join('')+(R.length>4?'<div class="ob-ap-plus">+ '+(R.length-4)+' autre'+(R.length>5?'s':'')+'</div>':''):'<div class="ob-ap-vide">Aucune règle pour l’instant.</div>')
      :'<div class="ob-ap-sq"><i style="width:70%"></i><i style="width:58%"></i><i style="width:46%"></i></div>')
    +'</div>';
  var Co=S.commu, vuC=!!S.vues.communaute;
  var s4='<div class="ob-ap-s'+(e.ch===4?' vise':'')+'"><div class="ob-ap-l">Communauté</div>'
    +(vuC?'<div class="ob-ap-co">'+(Co.prive?'<span>'+obIco('cadenas','xs')+'Privé</span>':'<span class="'+(Co.visible?'on':'')+'">'+obIco('podium','xs')+'Classement</span><span class="'+(Co.cmp?'on':'')+'">'+obIco('comparer','xs')+'Comparer</span><span class="'+(Co.story!=='non'?'on':'')+'">'+obIco('story','xs')+'Story</span>')+'</div>'
      :'<div class="ob-ap-sq"><i style="width:50%"></i></div>')
    +'</div>';
  a.innerHTML='<div class="ob-ap-h"><span><i class="ob-ap-pt" aria-hidden="true"></i>Aperçu</span><b>Ton espace se construit</b></div>'
    +'<div class="ob-ap-fen"><div class="ob-ap-bar-h"><span class="ob-sceau sm" aria-hidden="true"></span><b>MINOTOR</b>'+obAvatarHTML('xs')+'</div>'+s1+s2+s3+s4+'</div>';
}

/* ══════════ Les gestes ══════════ */
var OB_ACT={
  suivant:function(){obSuivant()},
  retour:function(){obRetour()},
  tard:function(){obPlusTard()},
  passer:function(){obPasser()},
  modifier:function(v){obModifier(v)},
  recommencer:function(){obRecommencer()},
  pose:function(v,c,t){var k=t.getAttribute('data-k');OB.s[k]=v;obSauver();obScene(false)},
  bascule:function(v,c,t){
    var k=t.getAttribute('data-k'), L=OB.s[k]=Array.isArray(OB.s[k])?OB.s[k]:[], i=L.indexOf(v);
    if(i>=0)L.splice(i,1);else L.push(v);
    // Les cartes de l'étape « Tes comptes » suivent (obSemer) : une firme cochée reçoit la sienne, une firme
    // décochée emporte sa carte encore vide ; un compte déjà rempli reste.
    obSauver();obScene(false);
  },
  chemin:function(v){
    var avant=OB.s.chemin;OB.s.chemin=v;
    if(v==='debut'){OB.s.comptes=[];OB.s._semes=0;OB.s._semesF=[]}
    obSauver();obScene(false);
  },
  // « Je débute » : commencer par un compte démo (les deux étapes du compte démo paraissent ou s'en vont).
  'dmo-on':function(){var D=obDmo();D.on=!D.on;obSauver();obScene(false)},
  // Aux règles d'une prop firm, ou libre : la carte du compte démo suit (libre = « Autre », sans prop firm).
  'dmo-type':function(v){
    if(v!=='firme'&&v!=='libre')return;
    var D=obDmo(), c=obDmoCarte();
    if(D.type!==v){
      D.type=v;
      if(v==='libre'){c.f='_autre';c.fnom='';c.p='';c.t=0;c.cpf=null;c.regles=[];c.man_obj=false;c.man_dd=false;c.ajuste=false;obAppliquer(c)}
      else if(c.f==='_autre'){c.f='';c.p='';c.t=0;c.cpf=null;c.obj=0;c.dd=0;c.dll=0;c.clip=0;c.man_obj=false;c.man_dd=false;c.ajuste=false}
    }
    obSauver();obScene(false);
  },
  // L'arrivée : la section « Démo » de Mes comptes (la visite attend, comme « Explorer par moi-même »).
  'dmo-voir':function(){
    if(OB_ACT.seul)OB_ACT.seul();else obFermer();
    setTimeout(function(){try{if(typeof openPhase==='function')openPhase('demo');window.scrollTo(0,0)}catch(e){console.error('onboarding, démo :',e)}},obCalme()?0:420);
  },
  photo:function(){var f=OB.el.querySelector('#ob-file');if(f)f.click()},
  'photo-x':function(){OB.s.photo='';OB.s.mini='';obSauver();obScene(false)},
  'cpt-ajout':function(){
    OB.s.comptes.forEach(function(c){c.edit=false;c.ajuste=false});
    var dernier=OB.s.comptes[OB.s.comptes.length-1];
    var c=obNouveauCompte(dernier?dernier.f:(OB.s.firmes.filter(function(x){return x!=='_autre'})[0]||''));
    if(dernier){c.ph=dernier.ph}
    OB.s.comptes.push(c);obSauver();obScene(false);
    setTimeout(function(){var e=OB.el.querySelector('.ob-cpt[data-c="'+c.id+'"]');if(e)e.scrollIntoView({block:'center',behavior:obCalme()?'auto':'smooth'})},40);
  },
  'cpt-edit':function(v,id){
    OB.s.comptes.forEach(function(c){c.edit=c.id===id;if(c.id!==id)c.ajuste=false});obSauver();obScene(false);
    setTimeout(function(){var e=OB.el.querySelector('.ob-cpt[data-c="'+id+'"]');if(e)e.scrollIntoView({block:'nearest',behavior:obCalme()?'auto':'smooth'})},40);
  },
  'cpt-ok':function(v,id){
    var c=obCompte(id);if(!c||obCompteManque(c))return;
    c.edit=false;c.ajuste=false;
    var k=OB.s.comptes.filter(function(x){return obCompteManque(x)})[0];if(k)k.edit=true;
    obSauver();obScene(false);
  },
  'cpt-x':function(v,id){
    var c=obCompte(id);if(!c)return;
    var vide=!c.f&&!c.t;
    var go=function(){OB.s.comptes=OB.s.comptes.filter(function(x){return x.id!==id});obSauver();obScene(false)};
    if(vide||typeof jdConfirmer!=='function')return go();
    jdConfirmer({titre:'Retirer ce compte ?',texte:obCompteNom(c)+' ne sera pas créé.',ok:'Retirer',danger:true}).then(function(r){if(r)go()});
  },
  'cpt-tout':function(v,id){var c=obCompte(id);if(c){c.tout=true;obScene(false)}},
  'cpt-ajuste':function(v,id){var c=obCompte(id);if(c){c.ajuste=!c.ajuste;obSauver();obScene(false)}},
  'cpt-qte':function(v,id){var c=obCompte(id);if(!c)return;c.qte=Math.max(1,Math.min(10,(c.qte||1)+(+v||0)));obSauver();obScene(false)},
  'cpt-sw':function(v,id,t){var k=String(t.getAttribute('data-k')||''),p=k.split(':'),c=obCompte(p[1]);if(!c)return;c[p[0]]=!c[p[0]];obSauver();obScene(false)},
  cpt:function(v,id,t){
    var c=obCompte(id),k=t.getAttribute('data-k'); if(!c)return;
    c.auto=false;   // une carte touchée n'est plus une carte de départ : elle ne part plus seule
    if(k==='f'){if(c.f!==v){c.f=v;c.p='';c.t=0;c.cpf=null;c.man_obj=false;c.man_dd=false}
      var P=obFormules(c);if(P.length===1)c.p=P[0].id;
      var p=obFormule(c);if(p&&(p.tailles||[]).length===1)c.t=Number(p.tailles[0].t);}
    else if(k==='ph'){var av=obType(c);c.ph=v;if(obType(c)!==av&&c.f!=='_autre'){c.p='';c.t=0;c.cpf=null;var P2=obFormules(c);if(P2.length===1)c.p=P2[0].id}}
    else if(k==='p'){c.p=v;c.t=0;var p2=obFormule(c);if(p2&&(p2.tailles||[]).length===1)c.t=Number(p2.tailles[0].t)}
    else if(k==='t'){c.t=Number(v)||0;c.man_obj=false}
    obAppliquer(c);
    obSauver();obScene(false);
  },
  regle:function(v,c,t){var k=t.getAttribute('data-k');OB.s.regles[k]=!OB.s.regles[k];obSauver();obScene(false)},
  'pose-r':function(v,c,t){var k=t.getAttribute('data-k');OB.s.regles[k]=v;obSauver();obScene(false)},
  clip:function(v){var R=OB.s.regles;R.clip=Math.max(1,Math.min(99,(R.clip||1)+(+v||0)));R.clipOn=true;obSauver();obScene(false)},
  'hm-ajout':function(){
    var R=OB.s.regles,H=R.hm||{},ok=function(x){return /^\d{2}:\d{2}$/.test(String(x||''))};
    if(!ok(H.de)||!ok(H.a)||H.de===H.a){obToast('Indique une heure de début et une heure de fin.');return}
    if(!(R.perso||[]).some(function(h){return h.de===H.de&&h.a===H.a}))(R.perso=R.perso||[]).push({de:H.de,a:H.a});
    R.hm={de:'',a:''};obSauver();obScene(false);
  },
  'hm-x':function(v){var R=OB.s.regles;(R.perso||[]).splice(+v,1);obSauver();obScene(false)},
  'pose-c':function(v,c,t){var k=t.getAttribute('data-k'),C=OB.s.commu;if(k==='prive')C.prive=v==='oui';else C[k]=v;obSauver();obScene(false)},
  'sw-c':function(v,c,t){var k=t.getAttribute('data-k');OB.s.commu[k]=!OB.s.commu[k];obSauver();obScene(false)},
  'firmes-tout':function(){
    var n=OB_FIRMES_N, S=OB.s;
    OB.firmesTout=true;obScene(false);
    // le focus passe à la première firme montrée par ce clic
    var L=obFirmes().filter(function(f,i){return i>=n&&S.firmes.indexOf(f.id)<0}), sc=OB.el&&OB.el.querySelector('#ob-scene');
    var b=L.length&&sc&&sc.querySelector('[data-f="firmes:'+String(L[0].id).replace(/"/g,'')+'"]');if(b)b.focus({preventScroll:true});
  },
  visite:function(){obFermer();setTimeout(function(){if(typeof tuOuvrir==='function')tuOuvrir({apres:'onboarding'})},obCalme()?0:380)},
  seul:function(){
    var d=getUserData();
    if(d){d.tutoriel=Object.assign({v:1},d.tutoriel||{},{etat:'plus-tard',maj:new Date().toISOString()});window.jdSauverMuet=1;try{saveUserData(d)}catch(_){}finally{window.jdSauverMuet=0}}
    obFermer();
  }
};
document.addEventListener('click',function(e){
  var t=e.target.closest&&e.target.closest('#ob [data-ob]'); if(!t||!OB.s)return;
  if(t.classList.contains('ob-go')&&t.classList.contains('bloque')){e.preventDefault();var v=obValider(obEtape().id);if(v!==true)obSignaler(v);return}
  var a=t.getAttribute('data-ob'), f=OB_ACT[a]; if(!f)return;
  e.preventDefault();
  f(t.getAttribute('data-v'),t.getAttribute('data-c'),t,e);
});
document.addEventListener('input',function(e){
  var t=e.target; if(!t||!t.closest||!t.closest('#ob')||!OB.s)return;
  var k=t.getAttribute('data-ob-in'); if(!k)return;
  var v=t.value;
  if(k==='pseudo'||k==='prenom'){
    OB.s[k]=v.slice(0,k==='pseudo'?20:40);
    if(k==='pseudo'){
      var p=v.trim(), w=t.closest('.ob-in'), a=OB.el.querySelector('#ob-pseudo-a');
      if(w){w.classList.toggle('ok',!!p&&obPseudoOk(p));w.classList.toggle('ko',!!p&&!obPseudoOk(p))}
      if(a)a.textContent=p&&!obPseudoOk(p)?'3 à 20 caractères : lettres sans accent, chiffres, espace, point, tiret.':'3 à 20 caractères. Tu pourras le changer dans Mon profil.';
    }
    var av=OB.el.querySelector('#ob-av');if(av)av.innerHTML=obAvatarHTML('xl');
  }else if(k==='hm'){OB.s.regles.hm[t.getAttribute('data-k')]=v}
  else if(k==='cpt'){
    var c=obCompte(t.getAttribute('data-c')),ck=t.getAttribute('data-k'); if(!c)return;
    c.auto=false;
    if(['obj','dd','dll','prix','fait'].indexOf(ck)>=0){
      c[ck]=v===''?(ck==='prix'?null:(ck==='fait'?'':0)):Number(String(v).replace(',','.'))||0;
      if(ck==='obj')c.man_obj=true;if(ck==='prix')c.man_prix=true;
      if(ck==='dd'||ck==='dll')c.man_dd=true;   // un compte démo libre garde le drawdown qu'il s'est fixé
    }else c[ck]=v;
    if(ck==='fnom'){obAppliquer(c)}
    // Le titre de la carte suit le nom ; le reste attend la fin de la saisie (change).
    var h=OB.el.querySelector('.ob-cpt[data-c="'+c.id+'"] .ob-cpt-h b');if(h&&(ck==='nom'||ck==='fnom'))h.textContent=obCompteNom(c)||'Nouveau compte';
  }
  obSauver();obPied();obApercu();
});
document.addEventListener('change',function(e){
  var t=e.target; if(!t||!t.closest||!t.closest('#ob')||!OB.s)return;
  if(t.id==='ob-file'){var f=t.files&&t.files[0];t.value='';if(f)obPhoto(f);return}
  var k=t.getAttribute('data-ob-in');
  // Un prix saisi fait paraître (ou disparaître) « Ajouter l'achat » : on redessine, mais après le clic
  // en cours — sinon le bouton visé serait remplacé sous le doigt et le clic perdu.
  if(k==='cpt'&&t.getAttribute('data-k')==='prix')obApresClic(function(){obScene(false)});
  if(k==='hm'){OB.s.regles.hm[t.getAttribute('data-k')]=t.value;obSauver()}
});
var OB_PRESSE=false, OB_APRES=null;
function obApresClic(fn){if(OB_PRESSE)OB_APRES=fn;else fn()}
document.addEventListener('pointerdown',function(){OB_PRESSE=true},true);
['pointerup','pointercancel'].forEach(function(t){document.addEventListener(t,function(){
  setTimeout(function(){OB_PRESSE=false;if(OB_APRES){var f=OB_APRES;OB_APRES=null;try{f()}catch(e){console.error(e)}}},0);
},true)});
/* La photo : recadrée au carré, 256 px (et 96 px pour la Communauté), comme dans Mon profil. */
function obPhoto(f){
  if(!/^image\//.test(f.type||'')){if(typeof jdAlerte==='function')jdAlerte({titre:'Ce n’est pas une image',texte:'Choisis une photo en JPG, PNG ou WebP.',type:'err'});return}
  var lu=new FileReader();
  lu.onload=function(){
    var img=new Image();
    img.onload=function(){
      var T=256,c=document.createElement('canvas');c.width=c.height=T;
      var k=Math.min(img.width,img.height),sx=(img.width-k)/2,sy=(img.height-k)/2,g=c.getContext('2d');
      g.imageSmoothingQuality='high';g.drawImage(img,sx,sy,k,k,0,0,T,T);
      var m=document.createElement('canvas');m.width=m.height=96;var gm=m.getContext('2d');gm.imageSmoothingQuality='high';gm.drawImage(c,0,0,96,96);
      OB.s.photo=c.toDataURL('image/jpeg',.86);OB.s.mini=m.toDataURL('image/jpeg',.82);
      obSauver();obScene(false);
    };
    img.onerror=function(){if(typeof jdAlerte==='function')jdAlerte({titre:'Image illisible',texte:'Essaie avec une autre photo.',type:'err'})};
    img.src=lu.result;
  };
  lu.readAsDataURL(f);
}

/* ─── Le clavier ─── */
window.addEventListener('keydown',function(e){
  var el=OB.el; if(!el||!el.classList.contains('on')||!OB.s)return;
  // Une fenêtre de l'app ouverte par-dessus (confirmation, liste, calendrier) garde ses touches.
  if(document.querySelector('.jda-ov,.jd-cf-pop.on,.jd-cal.on'))return;
  var k=e.key, t=e.target, arr=el.querySelector('#ob-arrivee:not([hidden])');
  // Les raccourcis de l'app (palette, menu, outils) attendent la fin de l'onboarding.
  if((e.metaKey||e.ctrlKey)&&/^[kbde]$/i.test(k)){e.preventDefault();e.stopImmediatePropagation();return}
  if(arr){if(k==='Escape'){e.preventDefault();e.stopImmediatePropagation()}return}
  var champ=t&&/^(INPUT|TEXTAREA)$/.test(t.tagName);
  var bouton=t&&t.closest&&t.closest('button,[role=radio],[role=checkbox],[role=switch]');
  // Dans un groupe de choix, les flèches passent d'un choix à l'autre et le choisissent.
  var rg=t&&t.closest&&t.closest('#ob [role=radiogroup]');
  if(rg&&/^Arrow/.test(k)){
    var L=[].slice.call(rg.querySelectorAll('[role=radio]')), i=L.indexOf(t.closest('[role=radio]'));
    if(i<0)return;
    e.preventDefault();e.stopImmediatePropagation();
    var j=(k==='ArrowRight'||k==='ArrowDown')?(i+1)%L.length:(i-1+L.length)%L.length;
    var cible=L[j],cle=cible.getAttribute('data-f');
    cible.click();
    var n=OB.el.querySelector('[data-f="'+String(cle||'').replace(/"/g,'')+'"]');if(n)n.focus({preventScroll:false});
    return;
  }
  if(k==='Enter'){
    if(t&&t.tagName==='TEXTAREA')return;
    // Sur une carte de choix : Entrée choisit une carte qui ne l'est pas, sinon continue (Espace bascule).
    var choix=t&&t.closest&&t.closest('#ob-scene [role=radio],#ob-scene [role=checkbox]');
    if(choix){
      e.preventDefault();e.stopImmediatePropagation();
      if(choix.getAttribute('role')==='radio'&&choix.getAttribute('aria-checked')!=='true'){choix.click();return}
      obSuivant();return;
    }
    if(bouton)return;   // un autre bouton fait son propre geste
    e.preventDefault();e.stopImmediatePropagation();
    if(champ)t.blur();
    obSuivant();return;
  }
  if(k==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(champ){t.blur();return}obRetour();return}
  if((k==='ArrowRight'||k==='ArrowLeft')&&!champ){
    e.preventDefault();e.stopImmediatePropagation();
    if(k==='ArrowRight')obSuivant();else obRetour();
  }
},true);

/* ══════════ Passer, recommencer ══════════ */
async function obPasser(){
  var ok=typeof jdConfirmer==='function'?await jdConfirmer({titre:'Entrer sans tout configurer ?',
    texte:'Ce que tu as déjà choisi est créé tout de suite ; le reste se règle depuis l’app, quand tu veux.',ok:'Entrer maintenant',annuler:'Continuer la configuration'}):true;
  if(!ok)return;
  // Les étapes jamais ouvertes sont passées ; celle à l'écran compte si elle est valide.
  var cur=obEtape().id;
  obVisibles().forEach(function(e){if(e.tard&&!OB.s.vues[e.id])OB.s.passees[e.id]=1});
  if(cur==='comptes'&&obValider('comptes')!==true)OB.s.comptes=OB.s.comptes.filter(function(c){return !obCompteManque(c)});
  else if(obValider(cur)!==true&&obEtape().tard)OB.s.passees[cur]=1;
  obCreer();
}
async function obRecommencer(){
  var ok=typeof jdConfirmer==='function'?await jdConfirmer({titre:'Recommencer depuis le début ?',texte:'Ce que tu as saisi jusqu’ici sera effacé.',ok:'Recommencer',danger:true}):true;
  if(!ok)return;
  obOublier();
  var d=getUserData();if(d&&d.obBrouillon){delete d.obBrouillon;window.jdSauverMuet=1;try{saveUserData(d)}catch(_){}finally{window.jdSauverMuet=0}}
  OB.s=obNeuf();OB.apVu={};
  var x=OB.el.querySelector('.ob-toast');if(x)x.classList.remove('on');
  obAller('bienvenue',-1);
}

/* ══════════ La création de l'espace ══════════ */
async function obCreer(){
  if(OB.occupe)return;
  OB.occupe=true;
  var go=OB.el.querySelector('#ob-go');if(go){go.classList.add('tourne');go.setAttribute('aria-busy','true')}
  var res;
  try{res=await obEcrire()}
  catch(err){
    console.error('onboarding :',err);
    OB.occupe=false;if(go){go.classList.remove('tourne');go.removeAttribute('aria-busy')}
    if(typeof jdAlerte==='function')jdAlerte({titre:'Ton espace n’a pas pu être créé',texte:'Vérifie ta connexion puis réessaie. Ton brouillon est gardé.',type:'err'});
    return;
  }
  OB.res=res;OB.occupe=false;
  obArrivee(res);
}
/* Ce que l'onboarding écrit — en partant des données déjà là (adresse, profil Google). */
async function obEcrire(){
  // On travaille sur une copie, posée d'un coup à la fin : une erreur en route ne laisse rien à moitié écrit
  // (et « Créer mon espace » relancé ne doublerait aucun compte).
  var S=OB.s, P=S.passees, d0=getUserData(), d=null;
  if(d0&&typeof d0==='object'){
    try{d=structuredClone(d0)}catch(_){try{d=JSON.parse(JSON.stringify(d0))}catch(__){d=d0}}
  }else d=defaultUserData();
  var base=defaultUserData();
  Object.keys(base).forEach(function(k){if(d[k]==null)d[k]=base[k]});
  if(!d.accounts||typeof d.accounts!=='object')d.accounts={};
  if(typeof ensureAccountingShape==='function')ensureAccountingShape(d);
  if(typeof ensureRiskShape==='function')ensureRiskShape(d);
  var res={comptes:0,regles:0,achats:0,montant:0,prive:false,pseudo:''};

  // Toi : l'identité, la photo, le pseudo.
  var pseudo=String(S.pseudo||'').trim();
  if(P.toi||!obPseudoOk(pseudo))pseudo='';
  d.profil=Object.assign({},d.profil||{});
  if(!P.toi){
    if(String(S.prenom||'').trim())d.profil.prenom=String(S.prenom).trim().slice(0,40);
    if(S.photo){d.profil.photo=S.photo;d.profil.mini=S.mini||''}
  }
  d.social=Object.assign({visible:false},d.social||{});
  if(pseudo)d.social.pseudo=pseudo;
  res.pseudo=pseudo||d.profil.prenom||'';

  // Ton trading et tes marchés.
  var setup=Object.assign({},d.setup||{});
  if(!P.trading){setup.experience=S.xp||'';setup.styles=S.styles.slice()}
  // Le mode du tableau de bord suit ton style (outils/swing/mode.js) : Swing seul → Swing ; Swing et un style de la journée
  // → les deux, le Scalping d'abord ; sinon le Scalping.
  if(!P.trading&&typeof jdModesDeStyles==='function'){var MD=jdModesDeStyles(S.styles);d.mode=MD.mode;d.modes=MD.modes;res.mode=MD.mode;res.modes=MD.modes}
  if(!P.marches){setup.instruments=S.instruments.slice();setup.plateformes=S.plateformes.slice();d.tvFuseau=S.fuseau||'Europe/Paris'}
  setup.instrument=(setup.instruments&&setup.instruments.length)?setup.instruments.join(', '):(setup.instrument||'—');
  setup.firmes=S.firmes.filter(function(x){return x!=='_autre'});
  var R=S.regles;
  setup.clipSize=!P.regles&&R.clipOn&&R.clip>0?R.clip:(setup.clipSize||3);
  d.setup=setup;
  // Les tags de la page profil de la Communauté : ton style et tes contrats.
  if(!(d.social.tags&&d.social.tags.length)){
    var T=typeof SP_TAGS!=='undefined'?SP_TAGS:['Scalping','Day trading','Swing','NQ','ES','YM','RTY','CL','GC'];
    var tags=[].concat(P.trading?[]:S.styles,P.marches?[]:S.instruments).filter(function(t){return T.indexOf(t)>=0});
    if(tags.length)d.social.tags=tags.slice(0,8);
  }

  // La communauté.
  if(!P.communaute&&S.vues.communaute){
    var C=S.commu;
    d.social.prive=!!C.prive;
    d.social.visible=!C.prive&&!!C.visible;
    d.social.cmp=!!C.cmp;delete d.social.partage;
    d.social.story=['res','masque','non'].indexOf(C.story)>=0?C.story:'res';
  }
  res.prive=!!d.social.prive;

  // Les comptes, leurs achats, leurs groupes.
  var crees=[];
  // Le mode de chaque compte suit ton style (outils/swing/sw-comptes.js) : Swing seul → ses comptes en Swing ; Swing et
  // un style de la journée → dans les deux modes ; sinon rien (un compte sans mode est un compte de scalping).
  var MC=!P.trading&&typeof jdModesDeStyles==='function'?jdModesDeStyles(S.styles):null;
  var modeC=MC?(MC.modes.length>1?'deux':MC.mode==='swing'?'swing':''):'';
  // Les cartes à créer : celles de « Tes comptes » (complètes) ; pour « Je débute », le compte démo (ni passé, ni laissé
  // en route).
  var cartes=S.chemin&&S.chemin!=='debut'&&!P.comptes?S.comptes.filter(function(c){return !obCompteManque(c)})
    :obDmoPret(S)?[S.demo.c]:[];
  if(cartes.length){
    var suiv={'-C':0,'-F':0};
    Object.keys(d.accounts).forEach(function(n){var m=/^ACC-(\d+)(-C|-F)/.exec(n);if(m)suiv[m[2]]=Math.max(suiv[m[2]],+m[1])});
    var money2=function(v){return '$'+Number(v||0).toLocaleString('en-US')};
    cartes.forEach(function(c){
      // Un compte démo est un challenge marqué demo, comme l'assistant le crée : jamais d'achat, jamais lié à un compte réel.
      var dm=c.ph==='demo', phase=c.ph==='challenge'||dm?'challenge':'funded', suf=phase==='challenge'?'-C':'-F';
      var size=Number(c.t)||0, firme=obNomFirme(c)||'—', enCours=S.chemin==='encours';
      var ouv=enCours&&/^\d{4}-\d{2}-\d{2}$/.test(String(c.ouvert||''))?c.ouvert:obAuj();
      var ids=[], qte=Math.max(1,Math.min(10,c.qte||1));
      for(var i=0;i<qte;i++){
        var id; do{suiv[suf]++;id='ACC-'+String(suiv[suf]).padStart(2,'0')+suf}while(d.accounts[id]);
        var nom=String(c.nom||'').trim(); if(nom&&i>0)nom=nom+' #'+(i+1);
        var dd=Number(c.dd)||0, dll=Number(c.dll)||0, clip=Number(c.clip)||(R.clipOn?R.clip:3)||3;
        var cible=Number(c.obj)||0;
        var acc={phase:phase,state:'active',size:size,
          ddType:['trailing','statique','solde'].indexOf(c.ddType)>=0?c.ddType:'eod',
          createdAt:ouv,
          propFirm:firme,displayName:nom,drawdown:dd,dailyLoss:dll,clipSize:clip,
          rules:[
            {label:'CLIP SIZE',value:String(clip),desc:'contrats max par trade',kind:'clip'},
            // Un compte démo libre n'a ni drawdown ni perte max imposés : « Aucun », pas « $0 ».
            dm&&!dd?{label:'DRAWDOWN',value:'Aucun',desc:'pas de drawdown imposé',kind:'danger'}
              :{label:'DRAWDOWN',value:money2(dd),desc:'perte totale tolérée'+(c.cpf?' · '+(typeof ddTypeNom==='function'?ddTypeNom(c.ddType):({eod:'EOD',trailing:'trailing',statique:'statique'}[c.ddType]||'EOD')):''),kind:'danger'},
            dll>0||(!c.cpf&&!dm)?{label:'DAILY LOSS LIMIT',value:money2(dll),desc:'stop trading si atteint',kind:'danger'}:{label:'DAILY LOSS LIMIT',value:'Aucune',desc:'pas de perte max par jour',kind:'danger'}
          ],
          // Un compte démo libre n'a pas d'objectif (0) ; aux règles d'une firme, celui du comparateur.
          challenge:{target:phase==='challenge'?(dm?cible:(cible||(typeof onbCible==='function'?onbCible(size,'challenge'):Math.round(size*.06)))):(typeof onbCible==='function'?onbCible(size,'challenge'):Math.round(size*.06)),dailyTarget:0,daysCount:5,days:[]},
          funded:{target:typeof getFundedDailyTarget==='function'?getFundedDailyTarget(size):250,phaseTotal:phase==='funded'&&cible>0?cible:(typeof objectifFundedDefaut==='function'?objectifFundedDefaut(size):Math.round(size*.025)),days:[]}
        };
        if(c.ph==='live')acc.live=true;
        if(dm)acc.demo=true;
        if(modeC)acc.mode=modeC;
        if(c.cpf){acc.cpf=Object.assign({},c.cpf);(c.regles||[]).forEach(function(r){acc.rules.push({label:r.label,value:r.value,desc:r.desc||'',kind:''})})}
        // Le buffer de la firme n'est pas recopié : fundedCycle le lit en direct dans le comparateur (acc.cpf) ; un live
        // n'a pas la règle du financé.
        // Ce qui a déjà été fait sur un compte en cours devient sa première séance.
        var fait=Number(c.fait)||0;
        if(enCours&&fait!==0){
          var j=typeof emptyDay==='function'?emptyDay():{pl:0,notes:'',validated:false,status:'',date:'',sessions:[],score:0,plages:[]};
          j.pl=fait;j.date=typeof lastTradingDay==='function'?lastTradingDay(ouv):ouv;
          j.status=fait>0?'validated':'failed';j.notes='Reporté à la création du compte';
          acc[phase].days=[j];
        }
        d.accounts[id]=acc;ids.push(id);crees.push(id);
      }
      c._ids=ids;c._ouv=ouv;
    });
    if(typeof assurerNoms==='function')assurerNoms(d);
    // Les comptes identiques tradés ensemble : un groupe linké (ceux d'une carte : tous démo, ou tous réels).
    cartes.forEach(function(c){
      if(!c._ids||c._ids.length<2||!c.lier||typeof lkListe!=='function')return;
      lkListe(d).push({id:'lk'+Date.now().toString(36)+Math.floor(Math.random()*1e4).toString(36),
        nom:typeof lkNomAuto==='function'?lkNomAuto(c._ids,d):(obCompteNom(c)+' × '+c._ids.length),comptes:c._ids.slice()});
    });
    // Leurs achats rejoignent la comptabilité (un compte démo ne s'achète pas).
    cartes.forEach(function(c){
      if(!c._ids||!obAchete(c))return;
      var lot=c._ids.length>1?(typeof uid==='function'?uid():obId('l')):'';
      c._ids.forEach(function(id){
        var e={id:typeof uid==='function'?uid():obId('e'),date:c._ouv,propfirm:obNomFirme(c),account:typeof nomCompte==='function'?nomCompte(d.accounts[id]):id,
          price:Math.round(Number(c.prix)*100)/100,validated:false,paidOut:false,comment:c.cpf?'Achat · '+(c.cpf.formule||''):'Achat du compte'};
        if(lot)e.lot=lot;
        d.accounting.expenses.push(e);res.achats++;res.montant+=e.price;
      });
      delete c._ids;delete c._ouv;
    });
  }
  res.comptes=crees.length;
  // Les comptes démo créés, et le nom du premier (l'arrivée le dit).
  var demos=crees.filter(function(k){return d.accounts[k]&&d.accounts[k].demo});
  res.demo=demos.length;
  if(demos.length)res.demoNom=typeof nomCompte==='function'?nomCompte(d.accounts[demos[0]]):String(d.accounts[demos[0]].displayName||'');

  // Les règles : celles de la Discipline, et l'ancienne liste (data.rules) gardée d'accord.
  if(!P.regles&&S.vues.regles){
    var L=obReglesListe();
    var Rk=d.risk;
    var pris={};
    Rk.regles=L.map(function(r){var id;do{id=typeof dscId==='function'?dscId():obId('r')}while(pris[id]);pris[id]=1;
      return {id:id,label:r[0],desc:r[1],accounts:[],jours:[]}});
    res.regles=L.length;
    var leg=L.map(function(r){
      var m=/^(\d+) contrats? au maximum$/.exec(r[0]);
      return m?{t:'Clip size maximum défini',d:'Respecter la taille de position max par trade.',danger:false,hasClipSize:true,clipSize:+m[1]}:{t:r[0],d:r[1],danger:false};
    });
    d.rules={challenge:JSON.parse(JSON.stringify(leg)),funded:JSON.parse(JSON.stringify(leg))};
  }

  var A=d.accounts;
  // Un compte démo n'est pas un challenge réel.
  d.hasChallenge=Object.keys(A).some(function(n){return (A[n].phase||'challenge')==='challenge'&&!A[n].demo});
  d.hasFunded=Object.keys(A).some(function(n){return A[n].phase==='funded'});
  // Sans règles posées ici, la Discipline garde ses règles de départ.
  if(!res.regles)res.regles=Array.isArray(d.risk.regles)?d.risk.regles.length:(Array.isArray(d.risk.rules)?d.risk.rules.length:0);
  d.onboarded=true;
  d.onboardedAt=new Date().toISOString();
  delete d.obBrouillon;
  userDataCache=typeof ensureRiskShape==='function'?ensureRiskShape(ensureAccountingShape(d)):d;
  await saveUserData(userDataCache);
  obOublier();
  // L'app se redessine derrière l'arrivée.
  try{if(typeof socPublier==='function')socPublier().catch(function(){})}catch(_){}
  try{if(typeof profilMajHud==='function')profilMajHud()}catch(_){}
  try{
    var act=Object.keys(A).map(function(n){return A[n]}).filter(function(a){return (a.state||'active')==='active'});
    // Mes comptes s'ouvre sur les comptes réels d'abord ; sur « Démo » pour qui n'a que des comptes démo.
    var reel=act.filter(function(a){return !a.demo});
    var ph=reel.some(function(a){return (a.phase||'challenge')==='challenge'})?'challenge':reel.some(function(a){return a.phase==='funded'&&!a.live})?'funded':reel.some(function(a){return a.live})?'live':act.some(function(a){return a.demo})?'demo':'challenge';
    if(typeof applyPhase==='function')applyPhase(ph);
    if(typeof switchView==='function')switchView('home');
    if(typeof dscMajNav==='function')dscMajNav();
  }catch(e){console.error('onboarding, rendu :',e)}
  return res;
}

/* ══════════ L'arrivée ══════════ */
function obArrivee(res){
  var el=OB.el, a=el.querySelector('#ob-arrivee'); if(!a)return;
  var nom=res.pseudo?', '+obEsc(res.pseudo):'';
  var tousDemo=res.demo>0&&res.demo===res.comptes;
  var chiffres=[
    [res.comptes,tousDemo?(res.comptes>1?'comptes démo créés':'compte démo créé'):(res.comptes>1?'comptes créés':'compte créé'),tousDemo?'demo':'carte'],
    [res.regles,res.regles>1?'règles dans ta Discipline':'règle dans ta Discipline','bouclier'],
    [res.achats?obUSD(res.montant):'0',res.achats?obPlur(res.achats,'achat')+' en comptabilité':'en comptabilité','coffre'],
    [res.prive?'Privé':'Public','profil Communauté',res.prive?'cadenas':'globe']
  ];
  a.innerHTML='<div class="ob-arr">'
    +'<div class="ob-hero-logo"><div class="au-logo-w grand" aria-hidden="true"><span class="au-ombre"></span><span class="au-logo"></span><span class="au-arete"></span><span class="au-logo-reflet"></span></div><i class="ob-hero-anneau" aria-hidden="true"></i></div>'
    +'<p class="ob-sur ob-st" style="--i:1"><i class="ob-pt v" aria-hidden="true"></i>Ton espace est prêt</p>'
    +'<h1 class="ob-h ob-arr-h ob-st" id="ob-arr-t" tabindex="-1" style="--i:2">Bienvenue à bord'+nom+'.</h1>'
    +'<p class="ob-p ob-st" style="--i:3">Tout est en place. Deux minutes de visite guidée, et tu sauras où trouver chaque chose.'
      +(res.modes&&res.modes.length>1?' Tes deux tableaux de bord t’attendent : Scalping et Swing, la bascule est en haut de l’accueil.':res.mode==='swing'?' Ton tableau de bord Swing t’attend : ta semaine, tes positions, tes week-ends.':'')+'</p>'
    +'<div class="ob-arr-k">'+chiffres.map(function(c,i){
      return '<div class="ob-arr-c ob-st" style="--i:'+(4+i)+'"><span>'+obIco(c[2])+'</span><b>'+obEsc(String(c[0]))+'</b><em>'+obEsc(c[1])+'</em></div>'}).join('')+'</div>'
    // Un compte démo créé : il attend dans la section « Démo » de Mes comptes.
    +(res.demo>0?'<div class="ob-dmo-arr ob-st" style="--i:8" role="group" aria-label="Ton compte démo">'
      +'<button type="button" class="ob-dmo-arr-b" data-ob="dmo-voir" id="ob-dmo-voir"><span class="ob-dmo-arr-i">'+obIco('demo')+'</span>'
        +'<span class="ob-dmo-arr-t"><b>'+(res.demo>1?'Tes comptes démo sont prêts':'Ton compte démo est prêt')+'</b>'
        +'<em>'+(res.demo>1?'Ils t’attendent':obEsc(res.demoNom||'Il')+' t’attend')+' dans « Démo », sous Mes comptes : saisis ta première séance ou importe ton relevé.</em></span>'
        +obIco('fleche','ob-dmo-arr-f')+'</button></div>':'')
    +'<div class="ob-hero-act ob-st" style="--i:'+(res.demo>0?9:8)+'">'
      +'<button type="button" class="ob-go grand" data-ob="visite" id="ob-visite"><span>Lancer la visite guidée</span>'+obIco('fleche')+'</button>'
      +'<button type="button" class="ob-btn grand" data-ob="seul">Explorer par moi-même</button>'
    +'</div>'
    +'<p class="ob-discret ob-st" style="--i:'+(res.demo>0?10:9)+'">'+obIco('boussole','xs')+'<span>Tu pourras la relancer depuis Mon profil<span class="ob-ordi">, la palette <kbd>'+(/Mac|iPhone|iPad/.test(navigator.platform||'')?'⌘':'Ctrl')+' K</kbd> ou l’aide <kbd>?</kbd></span>.</span></p>'
  +'</div>';
  a.hidden=false;
  el.classList.add('arrive');
  el.setAttribute('aria-labelledby','ob-arr-t');
  setTimeout(function(){var b=a.querySelector('#ob-visite');if(b)b.focus({preventScroll:true})},obCalme()?0:420);
  var an=el.querySelector('#ob-annonce');if(an)an.textContent='Ton espace est prêt. Bienvenue à bord'+(res.pseudo?', '+res.pseudo:'')+'.';
}

/* Point d'entrée de l'app (enterApp → startOnboarding). */
window.obOuvrir=obOuvrir;
