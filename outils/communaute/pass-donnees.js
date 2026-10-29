/* ══════════════════════════════════════════════════════════════════════
   LE PASS DE LA COMMUNAUTÉ : LE MOTEUR (outils/communaute/pass-donnees.js, préfixe ps, état PS)
   Demande de l'utilisateur, 23 octobre 2026 (captures du Prop Pass de Lucid à l'appui) : « gamifier l'espace communauté
   comme l'a fait Lucid avec Prop Pass… l'espace communauté ultime, à mi-chemin entre Instagram, Strava et Lucid ;
   n'enlève rien, améliore, innove ». Puis, le 29 octobre 2026 : « c'est top, mais il faut adapter ça au trading, fais-moi
   quelque chose d'exceptionnel, orienté trading et finance » — le Pass quitte le mythe pour la Bourse.
   · La saison (PS_SAISONS : des saisons de marché — la première, « L'Ouverture », du 1er octobre 2026 au 31 janvier 2027 :
     ce que tes données disent d'octobre compte déjà) ; les points de la saison (ta cote) font le niveau (1 à 100 : le
     niveau n demande 120 + 8n points de plus) et la ligue, à la manière des capitalisations (Micro cap, Small cap, Mid cap,
     Large cap, Mega cap, Blue chip).
   · Les points récompensent les habitudes, jamais la prise de risque : rien ne demande de trader, de gagner ni de prendre
     plus de positions. Ce que Minotor lit dans tes données (le bilan de Discipline, une journée parfaite, l'équation posée,
     une séance notée et commentée, une séance vérifiée, un payout certifié, un challenge validé — comptes réels) et ce que
     tu fais dans la Communauté (publier, commenter, liker, noter, voter, suivre, taguer ; les likes et les abonnés reçus),
     avec un plafond par jour (PS_SRC). Les ticks, la monnaie du Pass, viennent des récompenses ; ils achètent des lots et
     des objets à la Bourse.
   · La piste de la saison a deux voies, comme chez une prop firm : la voie évaluation (chaque niveau) et la voie financée,
     qui s'ouvre à la constance — chaque récompense demande des bilans de Discipline dans la saison (60 % du niveau, arrondi
     au-dessus).
   · Les défis (trois du jour, trois de la semaine, le défi du mois, les premiers pas), les succès (des échelles de cinq
     paliers, sur toute ton histoire), les lots (quatre, aux chances dites, notés comme des obligations : BB → AAA, et le
     cygne noir), la Bourse (la cote de chaque objet bouge chaque jour à minuit, heure de Paris, la même pour tous ; la
     sélection du jour), le portefeuille (cadres, bannières, titres, citations, habillages de certificat : pass-cosmetiques.js),
     valorisé à la cote.
   Les données : users/{uid}.pass, écrit seul (jdSauverChamps) ; public/{uid}.pass (psPublic : le niveau, les points de la
   saison, du mois, de la semaine et du jour, la ligue, ce qui est porté) pour le Classement et les autres traders. Les
   identifiants d'autrefois restent (g, dr, co, les ligues bronze → minotaure, les objets) : seuls les noms changent.
   ══════════════════════════════════════════════════════════════════════ */
var PS={ver:0,memo:null,memoT:0,tS:0,tP:0,pubie:null,vus:{},ouvert:null,dem:false};

/* ═══ LA SAISON ═══ */
// Des saisons de marché (29 octobre 2026 : le Pass passe du mythe au trading).
var PS_SAISONS=[
  {id:'S1',n:1,nom:'L’Ouverture',de:'2026-10-01',a:'2027-01-31',mot:'Ouverture'},
  {id:'S2',n:2,nom:'Le Breakout',de:'2027-02-01',a:'2027-04-30',mot:'Breakout'},
  {id:'S3',n:3,nom:'Le Momentum',de:'2027-05-01',a:'2027-07-31',mot:'Momentum'},
  {id:'S4',n:4,nom:'Le Bull Run',de:'2027-08-01',a:'2027-10-31',mot:'Bull run'}
];
var PS_SAISONS_NOMS=['Le Rallye','Le Squeeze','La Tendance','La Clôture'];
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

/* ═══ LES NIVEAUX ET LES LIGUES ═══ */
var PS_NMAX=100;
// Les points qu'il faut pour atteindre le niveau n (le niveau 1 dès 0) : le passage du niveau k au suivant coûte 120 + 8k.
function psSeuil(n){n=Math.max(1,Math.min(PS_NMAX,n|0));return 120*(n-1)+4*(n-1)*n}
function psNiveau(g){
  g=Math.max(0,Math.round(Number(g)||0));
  var n=1;while(n<PS_NMAX&&g>=psSeuil(n+1))n++;
  var de=psSeuil(n), a=n<PS_NMAX?psSeuil(n+1):de;
  return {n:n,g:g,de:de,a:a,p:n<PS_NMAX?Math.max(0,Math.min(1,(g-de)/(a-de))):1,reste:Math.max(0,a-g),max:n>=PS_NMAX};
}
// Les ligues, à la manière des capitalisations boursières (les identifiants d'autrefois restent : public/{uid}.pass.l).
var PS_LIGUES=[
  {id:'bronze',nom:'Micro cap',de:1,c:'#C98A55'},
  {id:'argent',nom:'Small cap',de:10,c:'#C7CCD6'},
  {id:'or',nom:'Mid cap',de:25,c:'#E7C25A'},
  {id:'platine',nom:'Large cap',de:45,c:'#A9C9D9'},
  {id:'diamant',nom:'Mega cap',de:65,c:'#B79CFF'},
  {id:'minotaure',nom:'Blue chip',de:85,c:'#3D7BFF'}
];
function psLigue(n){n=n|0;var L=PS_LIGUES[0];PS_LIGUES.forEach(function(x){if(n>=x.de)L=x});return L}
function psLigueSuiv(n){var L=psLigue(n),i=PS_LIGUES.indexOf(L);return PS_LIGUES[i+1]||null}

/* ═══ D'OÙ VIENNENT LES POINTS ═══
   g : les points par unité, max : le plafond du jour (en points). Les sept premières sont lues dans tes données (comptes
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
  b:{l:'Défis et succès',g:1,max:1e9,ic:'trophee'}
};
var PS_SRC_DONNEES=['dsc','dp','eq','jr','sv','pay','chal'];

/* ═══ LA NOTATION ET LES LOTS ═══
   La rareté d'un objet se dit comme la notation d'une obligation (BB → AAA), et au-delà de l'échelle, le cygne noir.
   Les lots (les coffres d'autrefois : leurs identifiants restent) se nomment comme les tailles de contrat. */
var PS_RARE={
  commun:{nom:'BB',c:'#A1A1A6',prix:250,rang:1,l:'Notation BB'},
  peucommun:{nom:'BBB',c:'#C98A55',prix:600,rang:2,l:'Notation BBB'},
  rare:{nom:'A',c:'#3A9BFF',prix:1500,rang:3,l:'Notation A'},
  epique:{nom:'AA',c:'#BF5AF2',prix:4000,rang:4,l:'Notation AA'},
  legendaire:{nom:'AAA',c:'#FFC93C',prix:10000,rang:5,l:'Notation AAA'},
  mythique:{nom:'Cygne noir',c:'#FF4FB0',prix:20000,rang:6,l:'Cygne noir : hors de l’échelle'}
};
var PS_COFFRES={
  bronze:{id:'bronze',nom:'Lot micro',court:'Micro',prix:300,tir:{commun:70,peucommun:25,rare:5}},
  argent:{id:'argent',nom:'Lot mini',court:'Mini',prix:800,tir:{commun:35,peucommun:40,rare:20,epique:5}},
  or:{id:'or',nom:'Lot standard',court:'Standard',prix:2000,tir:{peucommun:30,rare:45,epique:20,legendaire:5}},
  minotaure:{id:'minotaure',nom:'Bloc institutionnel',court:'Bloc',prix:5000,tir:{rare:40,epique:40,legendaire:18,mythique:2}}
};
var PS_COFFRES_ORDRE=['bronze','argent','or','minotaure'];
function psObjet(id){return (typeof PS_OBJ!=='undefined'&&PS_OBJ[id])||null}

/* ═══ LA COTE DES OBJETS ═══
   Chaque objet a sa cote du jour, en ticks, la même pour toute la Communauté : le prix de sa notation, suivi d'une marche
   au hasard tirée jour après jour (un rappel vers la moyenne, ±25 % au plus) depuis le 1er septembre 2026. On achète à la
   cote ; on revend au prix acheteur, 40 % de la cote (l'écart couvre tout aller-retour : il n'y a rien à gagner à
   spéculer, la cote ne fait que donner de la vie à la Bourse). Un objet qu'on a déjà, tiré d'un lot ou gagné, se vend au
   prix acheteur. */
var PS_COTE_DE='2026-09-01', PS_COTE_M={};
function psCoteLog(id,iso){
  var n=psEcart(PS_COTE_DE,iso);if(n<=0)return 0;
  var M=PS_COTE_M[id]||(PS_COTE_M[id]=[0]);
  while(M.length<=n){var k=M.length, e=(psRng(psHash('cote|'+id+'|'+k))()-.5)*.09;M.push(Math.max(-.25,Math.min(.25,M[k-1]*.9+e)))}
  return M[n];
}
function psCote(id,iso){var o=psObjet(id),r=o&&PS_RARE[o.r];if(!r)return 0;return Math.max(1,Math.round(r.prix*Math.exp(psCoteLog(id,iso||psAuj()))))}
// La variation du jour (face à la cote de la veille), en fraction.
function psCoteVar(id,iso){iso=iso||psAuj();var a=psCote(id,psDec(iso,-1)),b=psCote(id,iso);return a?(b-a)/a:0}
// Les cotes des n derniers jours, du plus ancien à aujourd'hui.
function psCoteSerie(id,n,iso){iso=iso||psAuj();var L=[];for(var i=n-1;i>=0;i--)L.push(psCote(id,psDec(iso,-i)));return L}
// Le prix acheteur : 40 % de la cote.
function psRemb(id){return Math.round(psCote(id)*.4)}
// Les objets cotés à la Bourse (ni ceux de la piste, ni ceux du départ, ni un cygne noir).
function psCotes(){return Object.keys(PS_OBJ||{}).filter(function(id){var o=PS_OBJ[id];return !o.excl&&!o.depart&&o.r!=='mythique'})}
// L'indice de la Bourse : la moyenne des cotes face à leur prix de notation, base 1 000.
function psIndice(iso){
  iso=iso||psAuj();var L=psCotes();if(!L.length)return 1000;
  var s=0;L.forEach(function(id){s+=psCote(id,iso)/PS_RARE[PS_OBJ[id].r].prix});
  return 1000*s/L.length;
}
// La valeur d'un portefeuille à la cote d'un jour (tous les objets possédés).
function psValeur(P,iso){var s=0;Object.keys((P&&P.inv)||{}).forEach(function(id){if(psObjet(id))s+=psCote(id,iso)});return s}

/* ═══ L'ÉTAT : users/{uid}.pass ═══
   {v, j:{jour:{source:nombre}}, jk:{iso, k:[clés du jour déjà comptées]}, tot:{source:nombre depuis le début}, dr (les ticks),
   inv:{objet:1}, eq:{c,b,t,q,k}, co:{coffre:nombre}, rec:{saison:{a:[niveaux], b:[niveaux]}}, def:{j,s,m,pp}, suc:{id:palier},
   f:[traders suivis déjà comptés], ab:[abonnés déjà comptés], tx:[mouvements], vu:{s, n}, hist:{saison:{n,g}}} */
var PS_DEPART={inv:['c-verre','b-nuit','t-apprenti','q-plan','k-labyrinthe'],dr:200,co:{bronze:1}};
function psEtat(d){
  d=d||(typeof getUserData==='function'&&getUserData());
  if(!d)return null;
  var P=d.pass&&typeof d.pass==='object'&&!Array.isArray(d.pass)?d.pass:null;
  if(!P){
    P=d.pass={v:1,j:{},tot:{},dr:PS_DEPART.dr,inv:{},eq:{k:'k-labyrinthe'},co:Object.assign({},PS_DEPART.co),rec:{},def:{},suc:{},f:[],ab:[],tx:[],vu:{}};
    PS_DEPART.inv.forEach(function(id){P.inv[id]=1});
    P.tx.unshift({ts:Date.now(),k:'bienvenue',l:'Bienvenue dans le Pass',dr:PS_DEPART.dr,co:'bronze'});
    P.neuf=1;
  }
  ['j','tot','inv','eq','co','rec','def','suc','vu','hist'].forEach(function(k){if(!P[k]||typeof P[k]!=='object'||Array.isArray(P[k]))P[k]={}});
  ['f','ab','tx'].forEach(function(k){if(!Array.isArray(P[k]))P[k]=[]});
  if(typeof P.dr!=='number'||!isFinite(P.dr))P.dr=0;
  return P;
}
function psPeut(){return !!(typeof currentUser!=='undefined'&&currentUser&&typeof getUserData==='function'&&getUserData()&&!(typeof adminVueActive==='function'&&adminVueActive()))}
// L'écriture : seulement le champ pass (comme les notifications), 1,2 s après le dernier geste.
function psSauver(){
  clearTimeout(PS.tS);
  PS.tS=setTimeout(function(){
    var d=getUserData();if(!d||!d.pass||!psPeut())return;
    if(typeof jdSauverChamps==='function'&&jdSauverChamps(d,{pass:d.pass}))return;
    window.jdSauverMuet=1;try{saveUserData(d)}catch(e){}finally{window.jdSauverMuet=0}
  },1200);
}
function psTx(P,o){o.ts=o.ts||Date.now();P.tx.unshift(o);if(P.tx.length>60)P.tx=P.tx.slice(0,60)}
// Après un changement : le calcul se refait, l'écriture part, le Pass et sa pastille se redessinent, la publication suit.
function psChange(sans){
  PS.ver++;PS.memo=null;
  psSauver();
  if(!sans){try{psVerifierNiveau()}catch(e){console.error('pass :',e)}}
  try{if(typeof psMajVue==='function')psMajVue()}catch(e){console.error('pass, vue :',e)}
  psPublierBientot();
}

/* ═══ CE QUE MINOTOR LIT DANS TES DONNÉES ═══
   jour par jour : le bilan de Discipline (dsc) et la journée parfaite (dp), l'équation posée (eq), une séance notée et
   commentée (jr), une séance vérifiée (sv), les payouts certifiés (pay) et les challenges validés (chal) — ces quatre-là
   sur les comptes réels ; et sur toute l'histoire, de quoi faire les succès. Gardé tant que rien n'a changé. */
function psReel(d){
  var A={};Object.keys((d&&d.accounts)||{}).forEach(function(k){var a=d.accounts[k];if(a&&!(typeof estDemo==='function'&&estDemo(a)))A[k]=a});
  return A;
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
  PS.don={jours:J,vie:vie};PS.donSig=sig;PS.donD=d;PS.donT=Date.now();
  return PS.don;
}

/* ═══ LE CALCUL : les points de la saison (ta cote), jour par jour ═══ */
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
  var P=psEtat(d), S=psSaison(auj), D=psDonnees(d), jours={}, g=0, fils=0;
  var lun=psLundi(auj), mois=auj.slice(0,7), gS=0, gM=0, gJ=0, fin=auj<S.a?auj:S.a;
  for(var iso=S.de;iso<=fin;iso=psDec(iso,1)){
    var x=psGloireJour(P.j[iso],D.jours[iso]);
    if(D.jours[iso]&&D.jours[iso].dsc)fils++;
    if(!x.g)continue;
    jours[iso]=x;g+=x.g;
    if(iso>=lun)gS+=x.g;if(iso.slice(0,7)===mois)gM+=x.g;if(iso===auj)gJ=x.g;
  }
  var N=psNiveau(g);
  PS.memo={ver:PS.ver,auj:auj,d:d,S:S,P:P,D:D,jours:jours,g:g,N:N,L:psLigue(N.n),fils:fils,
    sem:{k:lun,g:gS},mois:{k:mois,g:gM},jour:{k:auj,g:gJ}};
  PS.memoT=Date.now();
  return PS.memo;
}

// Les points gagnés chacun des 30 derniers jours, du plus ancien à aujourd'hui (la courbe de la carte de trader).
function psHist30(C){var L=[];for(var i=29;i>=0;i--){var x=C.jours[psDec(C.jour.k,-i)];L.push(x?x.g:0)}return L}

/* ═══ COMPTER CE QUE TU FAIS ═══
   src : la source (PS_SRC) ; cle : un geste qui ne compte qu'une fois dans la journée (liker la même publication, la noter) ;
   n : combien. Le nombre est gardé même au-delà du plafond (les défis et les succès le lisent). */
function psCompter(src,cle,n){
  if(!psPeut()||!PS_SRC[src])return 0;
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
// Les jours d'avant la saison ne servent plus à rien : on ne garde que la saison (et sa semaine d'avant).
function psElaguer(P){
  var lim=psDec(psSaison().de,-7);
  Object.keys(P.j).forEach(function(iso){if(iso<lim)delete P.j[iso]});
}
// La visite du jour (une fois par jour, dès que l'app est ouverte).
function psVisite(){
  if(!psPeut())return;
  var P=psEtat(), auj=psAuj();
  if(!(P.j[auj]&&P.j[auj].vis))psCompter('vis');
}
// Les points d'un bonus (un défi), ajoutés au jour.
function psBonus(P,g){if(!g)return;var auj=psAuj(), J=P.j[auj]=P.j[auj]||{};J.b=(Number(J.b)||0)+g}

/* ═══ DONNER, DÉPENSER ═══
   R = {dr, g, co:'or', o:'objet'} : des ticks, des points, un lot, un objet (déjà à toi : vendu au prix acheteur). */
function psDonner(P,R,lib,k){
  if(!R)return {};
  var out={};
  if(R.dr){P.dr+=R.dr;out.dr=R.dr}
  if(R.g){psBonus(P,R.g);out.g=R.g}
  if(R.co){P.co[R.co]=(Number(P.co[R.co])||0)+(R.n||1);out.co=R.co}
  if(R.o){
    if(P.inv[R.o]){var rb=psRemb(R.o);P.dr+=rb;out.doublon=R.o;out.dr=(out.dr||0)+rb}
    else{P.inv[R.o]=1;out.o=R.o}
  }
  psTx(P,{k:k||'rec',l:lib||'Récompense',dr:out.dr||0,g:out.g||0,co:out.co||'',o:out.o||out.doublon||'',db:out.doublon?1:0});
  return out;
}

/* ═══ LA PISTE DE LA SAISON ═══
   Voie évaluation (a) : chaque niveau ; voie financée (b) : la même, plus riche, si tu as fait assez de bilans de
   Discipline dans la saison (psFilRequis : la constance, comme la règle d'une prop firm). Les objets de la saison n'existent
   que sur la piste (excl dans le catalogue). */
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
// L'état d'une case : verrou (niveau pas atteint), ariane (la voie financée : il manque des bilans), pret (à réclamer), fait.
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
  var out=psDonner(C.P,psRecompense(n,v),'Niveau '+n+(v==='b'?' · voie financée':' · voie évaluation'),'piste');
  if(!muet)psChange();
  return out;
}

/* ═══ LES DÉFIS ═══
   Du jour (trois, les mêmes pour tous, tirés du jour) : une habitude et deux gestes de la Communauté ; de la semaine
   (trois) ; le défi du mois (un) ; les premiers pas (une fois). Jamais un défi qui demande de trader. */
var PS_DEF_HAB=[
  {id:'eq',t:'Pose ton équation du risque',q:1,src:'eq',ic:'equation',aller:'eq'},
  {id:'dsc',t:'Fais ton bilan du soir',q:1,src:'dsc',ic:'discipline',aller:'dsc'},
  {id:'dp',t:'Tiens toutes tes règles aujourd’hui',q:1,src:'dp',ic:'etoile',aller:'dsc'}
];
var PS_DEF_SOC=[
  {id:'pub',t:'Publie dans le Fil',q:1,src:'pub',ic:'plume',aller:'pub'},
  {id:'com2',t:'Commente deux publications',q:2,src:'com',ic:'bulle',aller:'fil'},
  {id:'lk5',t:'Like cinq publications',q:5,src:'lk',ic:'coeur',aller:'fil'},
  {id:'nt',t:'Note la séance d’un trader',q:1,src:'nt',ic:'etoile',aller:'fil'},
  {id:'sd',t:'Vote à un sondage',q:1,src:'sd',ic:'sondage',aller:'fil'},
  {id:'suiv',t:'Suis un nouveau trader',q:1,src:'suiv',ic:'suivre',aller:'explorer'},
  {id:'tag',t:'Tague un trader avec @',q:1,src:'tag',ic:'arobase',aller:'fil'}
];
var PS_DEF_SEM=[
  {id:'s-dsc4',t:'Quatre bilans du soir',q:4,src:'dsc',ic:'discipline',aller:'dsc'},
  {id:'s-eq3',t:'Ton équation trois jours',q:3,src:'eq',ic:'equation',aller:'eq'},
  {id:'s-pub3',t:'Trois publications',q:3,src:'pub',ic:'plume',aller:'pub'},
  {id:'s-com10',t:'Dix commentaires',q:10,src:'com',ic:'bulle',aller:'fil'},
  {id:'s-lk25',t:'Vingt-cinq likes donnés',q:25,src:'lk',ic:'coeur',aller:'fil'},
  {id:'s-suiv3',t:'Trois nouveaux traders suivis',q:3,src:'suiv',ic:'suivre',aller:'explorer'},
  {id:'s-dp2',t:'Deux journées parfaites',q:2,src:'dp',ic:'etoile',aller:'dsc'},
  {id:'s-nt5',t:'Cinq séances notées',q:5,src:'nt',ic:'etoile',aller:'fil'}
];
var PS_DEF_MOIS=[
  {id:'m-dsc',t:'Vingt bilans du soir',q:20,src:'dsc',ic:'discipline',aller:'dsc',d:'Ta constance, tenue tout le mois.'},
  {id:'m-eq',t:'Quinze équations posées',q:15,src:'eq',ic:'equation',aller:'eq',d:'Ton plan posé avant chaque séance.'},
  {id:'m-dp',t:'Dix journées parfaites',q:10,src:'dp',ic:'etoile',aller:'dsc',d:'Toutes tes règles, tenues dix fois.'},
  {id:'m-pub',t:'Douze publications',q:12,src:'pub',ic:'plume',aller:'pub',d:'Raconte ton mois au Fil.'}
];
var PS_DEF_R={jour:{g:40,dr:60},sem:{g:150,dr:200},mois:{g:400,dr:600,co:'or'},jourTout:{co:'bronze'},semTout:{co:'argent'}};
function psHash(s){var h=2166136261;s=String(s);for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function psRng(seed){var a=seed>>>0;return function(){a=(a+0x6D2B79F5)>>>0;var t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296}}
function psTirer(L,n,seed){var r=psRng(seed),c=L.slice(),out=[];while(out.length<n&&c.length)out.push(c.splice(Math.floor(r()*c.length),1)[0]);return out}
function psDefisJour(iso){iso=iso||psAuj();return psTirer(PS_DEF_HAB,1,psHash('h'+iso)).concat(psTirer(PS_DEF_SOC,2,psHash('s'+iso)))}
function psDefisSem(lun){return psTirer(PS_DEF_SEM,3,psHash('w'+lun))}
function psDefiMois(mk){var m=Number(mk.slice(5,7))||1;return PS_DEF_MOIS[(m+Number(mk.slice(0,4)))%PS_DEF_MOIS.length]}
// Le compte d'une source sur des jours (les données lues et le journal).
function psCompte(C,src,de,a){
  var n=0;
  for(var iso=de;iso<=a;iso=psDec(iso,1)){n+=(Number((C.P.j[iso]||{})[src])||0)+(Number((C.D.jours[iso]||{})[src])||0)}
  return n;
}
function psDefSt(P,cle,k){var x=P.def[cle];if(!x||x.k!==k)x=P.def[cle]={k:k,ok:[],tout:0};if(!Array.isArray(x.ok))x.ok=[];return x}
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
  {id:'pp-coffre',t:'Ouvre ton premier lot',dr:50,ic:'coffre',aller:'coffres',ok:function(C){return (C.P.tot.coffres||0)>=1}},
  {id:'pp-cadre',t:'Porte un cadre autour de ta photo',dr:50,ic:'cadre',aller:'collection',ok:function(C){return !!C.P.eq.c}}
];
function psMesPosts(){var moi=typeof sfMoi==='function'?sfMoi():'';return ((typeof soc!=='undefined'&&soc.posts)||[]).filter(function(p){return p&&p.uid===moi}).length}
function psDefis(){
  var C=psCalc();if(!C)return null;
  var auj=C.jour.k, lun=C.sem.k, mk=C.mois.k, P=C.P;
  var J=psDefSt(P,'j',auj), W=psDefSt(P,'s',lun), M=psDefSt(P,'m',mk);
  var fin7=psDec(lun,6), mDe=mk+'-01', mFin=psIso(new Date(Number(mk.slice(0,4)),Number(mk.slice(5,7)),0,12));
  var etat=function(x,v,ok){return {x:x,v:Math.min(v,x.q),q:x.q,fait:v>=x.q,pris:ok.indexOf(x.id)>=0}};
  var jour=psDefisJour(auj).map(function(x){return etat(x,psCompte(C,x.src,auj,auj),J.ok)});
  var sem=psDefisSem(lun).map(function(x){return etat(x,psCompte(C,x.src,lun,auj<fin7?auj:fin7),W.ok)});
  var m0=psDefiMois(mk), mois=etat(m0,psCompte(C,m0.src,mDe,auj<mFin?auj:mFin),M.ok);
  var pp=PS_PP.map(function(x){var ok=false;try{ok=!!x.ok(C)}catch(e){}return {x:x,fait:ok,pris:((P.def.pp)||[]).indexOf(x.id)>=0}});
  return {jour:jour,sem:sem,mois:mois,pp:pp,
    jourTout:jour.every(function(e){return e.pris}),jourToutPris:!!J.tout,semTout:sem.every(function(e){return e.pris}),semToutPris:!!W.tout,
    finJour:psDec(auj,1),finSem:psDec(lun,7),finMois:psDec(mFin,1)};
}
function psDefiReclamer(quand,id,muet){
  if(!psPeut())return null;
  var D=psDefis();if(!D)return null;
  var C=psCalc(), P=C.P, out=null;
  if(quand==='pp'){
    var e=D.pp.find(function(z){return z.x.id===id});if(!e||!e.fait||e.pris)return null;
    P.def.pp=Array.isArray(P.def.pp)?P.def.pp:[];P.def.pp.push(id);
    out=psDonner(P,{dr:e.x.dr},'Premier pas : '+e.x.t,'pp');
  }else if(quand==='mois'){
    if(!D.mois.fait||D.mois.pris)return null;
    psDefSt(P,'m',C.mois.k).ok.push(D.mois.x.id);
    out=psDonner(P,PS_DEF_R.mois,'Défi du mois : '+D.mois.x.t,'defi');
  }else{
    var L=quand==='sem'?D.sem:D.jour, St=quand==='sem'?psDefSt(P,'s',C.sem.k):psDefSt(P,'j',C.jour.k);
    var x=L.find(function(z){return z.x.id===id});if(!x||!x.fait||x.pris)return null;
    St.ok.push(id);
    out=psDonner(P,quand==='sem'?PS_DEF_R.sem:PS_DEF_R.jour,(quand==='sem'?'Défi de la semaine : ':'Défi du jour : ')+x.x.t,'defi');
    // Les trois du jour (de la semaine) relevés : le lot en plus.
    if(!St.tout&&L.every(function(z){return z.pris||z.x.id===id})){St.tout=1;var b=psDonner(P,quand==='sem'?PS_DEF_R.semTout:PS_DEF_R.jourTout,quand==='sem'?'Les trois défis de la semaine':'Les trois défis du jour','defi');out.bonus=b}
  }
  if(!muet)psChange();
  return out;
}

/* ═══ LES SUCCÈS ═══
   Des échelles de cinq paliers, sur toute ton histoire : chaque palier donne des ticks (et un lot dès le palier III). */
var PS_PALIERS=['I','II','III','IV','V'];
// Un succès récompense toute l'histoire : des ticks et, dès le palier III, un lot — jamais des points, qui restent ceux de
// la saison (un trader d'expérience ne prend pas la tête du classement de la saison le premier jour).
var PS_SUC_R={dr:[100,250,600,1500,4000],co:['','','argent','or','minotaure']};
var PS_SUC=[
  {id:'fil',t:'La constance',u:['bilan du soir','bilans du soir'],ic:'discipline',p:[1,7,30,100,365],v:function(C){return C.D.vie.fil}},
  {id:'parfait',t:'Main de fer',u:['journée parfaite','journées parfaites'],ic:'etoile',p:[1,5,20,60,200],v:function(C){return C.D.vie.parfait}},
  {id:'oracle',t:'Le plan de trading',u:['équation posée','équations posées'],ic:'equation',p:[1,10,40,120,300],v:function(C){return C.D.vie.oracle}},
  {id:'journal',t:'Le journal',u:['séance notée et commentée','séances notées et commentées'],ic:'journal',p:[1,10,40,120,300],v:function(C){return C.D.vie.journal}},
  {id:'verif',t:'Vérifié',u:['séance vérifiée','séances vérifiées'],ic:'verifie',p:[1,10,40,120,300],v:function(C){return C.D.vie.verif}},
  {id:'payout',t:'Payday',u:['payout certifié','payouts certifiés'],ic:'payout',p:[1,3,10,25,60],v:function(C){return C.D.vie.payout}},
  {id:'chal',t:'Financé',u:['challenge validé','challenges validés'],ic:'chal',p:[1,3,8,20,50],v:function(C){return C.D.vie.chal}},
  {id:'plume',t:'L’analyste',u:['publication','publications'],ic:'plume',p:[1,10,40,120,300],v:function(C){return Math.max(C.P.tot.pub||0,psMesPosts())}},
  {id:'agora',t:'Le desk',u:['commentaire','commentaires'],ic:'bulle',p:[1,20,100,300,1000],v:function(C){return C.P.tot.com||0}},
  {id:'meneur',t:'Le leader',u:['abonné','abonnés'],ic:'abonne',p:[1,10,50,200,1000],v:function(C){return Math.max(C.P.tot.abMax||0,psAbonnes())}},
  {id:'mentor',t:'Le mentor',u:['like reçu','likes reçus'],ic:'coeur',p:[10,50,200,1000,5000],v:function(C){return Math.max(C.P.tot.lr||0,psLikesRecus())}},
  {id:'fidele',t:'Toujours à l’ouverture',u:['jour de présence','jours de présence'],ic:'soleil',p:[7,30,90,180,365],v:function(C){return C.P.tot.vis||0}},
  {id:'coffres',t:'Les exécutions',u:['lot ouvert','lots ouverts'],ic:'coffre',p:[1,10,30,80,200],v:function(C){return C.P.tot.coffres||0}},
  {id:'collec',t:'Le portefeuille',u:['objet','objets'],ic:'collection',p:[5,15,30,50,80],v:function(C){return Object.keys(C.P.inv).length}}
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
function psSucces(){
  var C=psCalc();if(!C)return null;
  return PS_SUC.map(function(s){
    var v=0;try{v=Number(s.v(C))||0}catch(e){}
    var atteint=s.p.filter(function(x){return v>=x}).length, pris=Math.min(atteint,Number(C.P.suc[s.id])||0), suiv=s.p[atteint];
    return {s:s,v:v,atteint:atteint,pris:pris,suiv:suiv,p:suiv?Math.min(1,v/suiv):1,pret:atteint>pris};
  });
}
function psSucReclamer(id,muet){
  if(!psPeut())return null;
  var L=psSucces();var e=L&&L.find(function(z){return z.s.id===id});if(!e||!e.pret)return null;
  var C=psCalc(), i=e.pris;C.P.suc[id]=i+1;
  var out=psDonner(C.P,{dr:PS_SUC_R.dr[i],co:PS_SUC_R.co[i]||''},'Succès : '+e.s.t+' '+PS_PALIERS[i],'succes');
  if(!muet)psChange();
  return out;
}

/* ═══ TOUT CE QUI ATTEND D'ÊTRE RÉCLAMÉ ═══ */
function psAReclamer(){
  var C=psCalc();if(!C)return {n:0};
  var n=0, piste=0, def=0, suc=0;
  for(var k=1;k<=C.N.n;k++){if(psCase(C,k,'a')==='pret')piste++;if(psCase(C,k,'b')==='pret')piste++}
  var D=psDefis();
  if(D){D.jour.concat(D.sem).forEach(function(e){if(e.fait&&!e.pris)def++});if(D.mois.fait&&!D.mois.pris)def++;D.pp.forEach(function(e){if(e.fait&&!e.pris)def++})}
  (psSucces()||[]).forEach(function(e){if(e.pret)suc+=e.atteint-e.pris});
  n=piste+def+suc;
  return {n:n,piste:piste,def:def,suc:suc};
}
// « Tout réclamer » : la piste, les défis, les succès, d'un geste ; le bilan de ce qui est arrivé.
function psToutReclamer(){
  if(!psPeut())return null;
  var B={dr:0,g:0,co:{},o:[],db:0,n:0}, add=function(r){if(!r)return;B.n++;B.dr+=r.dr||0;B.g+=r.g||0;if(r.co)B.co[r.co]=(B.co[r.co]||0)+1;if(r.o)B.o.push(r.o);if(r.doublon)B.db++;if(r.bonus)add(r.bonus)};
  var C=psCalc();
  for(var k=1;k<=C.N.n;k++){['a','b'].forEach(function(v){if(psCase(psCalc(),k,v)==='pret')add(psReclamer(k,v,true))})}
  var D=psDefis();
  D.jour.forEach(function(e){if(e.fait&&!e.pris)add(psDefiReclamer('jour',e.x.id,true))});
  psDefis().sem.forEach(function(e){if(e.fait&&!e.pris)add(psDefiReclamer('sem',e.x.id,true))});
  if(psDefis().mois.fait&&!psDefis().mois.pris)add(psDefiReclamer('mois','',true));
  psDefis().pp.forEach(function(e){if(e.fait&&!e.pris)add(psDefiReclamer('pp',e.x.id,true))});
  var garde=0;while(garde++<60){var L=psSucces().filter(function(e){return e.pret});if(!L.length)break;L.forEach(function(e){add(psSucReclamer(e.s.id,true))})}
  psChange();
  return B;
}

/* ═══ LES LOTS (les coffres d'autrefois) ═══ */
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
function psCoffreOuvrir(t){
  if(!psPeut())return null;
  var K=PS_COFFRES[t], P=psEtat();if(!K||!(Number(P.co[t])>0))return null;
  var rar=psTirRarete(K.tir), pool=Object.keys(PS_OBJ||{}).filter(function(id){var o=PS_OBJ[id];return o.r===rar&&!o.excl&&!o.depart});
  if(!pool.length)pool=Object.keys(PS_OBJ||{}).filter(function(id){return PS_OBJ[id].r===rar});
  var id=pool[Math.floor(psHasard()*pool.length)];
  P.co[t]=Number(P.co[t])-1;if(!P.co[t])delete P.co[t];
  P.tot.coffres=(P.tot.coffres||0)+1;
  var dbl=!!P.inv[id], rb=dbl?psRemb(id):0;
  if(dbl)P.dr+=rb;else P.inv[id]=1;
  psTx(P,{k:'coffre',l:K.nom+' ouvert',o:id,dr:rb,db:dbl?1:0,co:t});
  psChange(true);
  return {o:id,r:rar,doublon:dbl,dr:rb,t:t};
}

/* ═══ LA BOURSE : la sélection du jour (la même pour tous, elle change à minuit, heure de Paris) ═══
   L'opportunité du jour (une notation A ou plus, à −20 % de sa cote) et six autres valeurs, à leur cote. */
function psAgora(iso){
  iso=iso||psAuj();
  var r=psRng(psHash('agora'+iso)), L=psCotes();
  var une=L.filter(function(id){return PS_RARE[PS_OBJ[id].r].rang>=3});
  var u=une[Math.floor(r()*une.length)];
  var reste=L.filter(function(id){return id!==u});
  var autres=[];while(autres.length<6&&reste.length)autres.push(reste.splice(Math.floor(r()*reste.length),1)[0]);
  autres.sort(function(a,b){return PS_RARE[PS_OBJ[b].r].rang-PS_RARE[PS_OBJ[a].r].rang});
  return {une:u,uneP:Math.round(psCote(u,iso)*.8),items:autres,fin:psDec(iso,1)};
}
function psPrixAgora(id){var A=psAgora();if(id===A.une)return A.uneP;return psCote(id)}
function psAcheter(id){
  if(!psPeut())return {err:'connexion'};
  var A=psAgora();if(id!==A.une&&A.items.indexOf(id)<0)return {err:'absent'};
  var P=psEtat(), prix=psPrixAgora(id), o=psObjet(id);if(!o)return {err:'absent'};
  if(P.inv[id])return {err:'deja'};
  if(P.dr<prix)return {err:'dr',manque:prix-P.dr};
  P.dr-=prix;P.inv[id]=1;P.tot.achats=(P.tot.achats||0)+1;
  psTx(P,{k:'achat',l:o.nom+' acheté à la Bourse',dr:-prix,o:id});
  psChange(true);
  return {ok:1};
}

/* ═══ LE PORTEFEUILLE (la collection) : porter, retirer, vendre ═══ */
var PS_TYPES=[['cadre','c','Cadres'],['banniere','b','Bannières'],['titre','t','Titres'],['citation','q','Citations'],['cert','k','Certificats']];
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
    // une saison qui finit : on garde son niveau
    if(vu.s&&vu.n)P.hist[vu.s]={n:vu.n,g:vu.g||0};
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
    var d=getUserData(), N=notifEtat(d);N.liste=[x].concat(N.liste).slice(0,40);
    if(typeof notifSauver==='function')notifSauver(d);
    if(typeof notifBadge==='function')notifBadge();
    if(typeof notifBulles==='function')notifBulles([x]);
    if(typeof cmxBadges==='function')cmxBadges();
  }catch(e){}
}

/* ═══ CE QUE VOIENT LES AUTRES : public/{uid}.pass ═══ */
function psPublic(){
  var C=psCalc();if(!C)return null;
  var P=C.P, eq={};['c','b','t','q','k'].forEach(function(f){if(P.eq[f]&&P.inv[P.eq[f]])eq[f]=P.eq[f]});
  var D=psDefis(), dm=D?{k:C.mois.k,v:D.mois.v,q:D.mois.q}:null;
  var o={s:C.S.id,n:C.N.n,g:C.g,l:C.L.id,w:{k:C.sem.k,g:C.sem.g},m:{k:C.mois.k,g:C.mois.g},d:{k:C.jour.k,g:C.jour.g},f:C.fils,eq:eq,h:psHist30(C),hk:C.jour.k};
  if(dm)o.dm=dm;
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
/* Le Pass d'un autre trader (son profil public) : le niveau et les points de la saison en cours ; ce qu'il porte, quelle
   que soit la saison. Pour soi, le calcul d'ici (plus frais). */
function psDe(uid){
  if(!uid)return null;
  var moi=typeof sfMoi==='function'?sfMoi():(typeof currentUser!=='undefined'&&currentUser&&currentUser.uid);
  if(uid===moi&&psPeut()){var C=psCalc();if(C){var P=C.P,eq={};['c','b','t','q','k'].forEach(function(f){if(P.eq[f]&&P.inv[P.eq[f]])eq[f]=P.eq[f]});
    return {n:C.N.n,g:C.g,l:C.L.id,eq:eq,moi:1,d:C.jour.g,w:C.sem.g,m:C.mois.g,f:C.fils,h:psHist30(C)}}}
  var L=(typeof soc!=='undefined'&&soc.public)||(typeof notif!=='undefined'&&notif.pub)||[];
  if(PS.idxL!==L){PS.idxL=L;PS.idx={};L.forEach(function(u){if(u&&u.uid)PS.idx[u.uid]=u})}
  var u=PS.idx[uid];if(!u||!u.pass||typeof u.pass!=='object')return null;
  return psLirePublic(u.pass);
}
function psLirePublic(x){
  if(!x||typeof x!=='object')return null;
  var S=psSaison(), eq={};
  if(x.eq&&typeof x.eq==='object')['c','b','t','q','k'].forEach(function(f){var id=x.eq[f];if(typeof id==='string'&&psObjet(id))eq[f]=id});
  var cur=x.s===S.id, n=cur?Math.max(1,Math.min(PS_NMAX,Number(x.n)||1)):0, h=null;
  // ses 30 derniers jours, publiés au jour hk : décalés jusqu'à aujourd'hui (les jours d'après, rien de connu)
  if(cur&&Array.isArray(x.h)&&typeof x.hk==='string'){var dec=psEcart(x.hk,psAuj());
    if(dec>=0&&dec<30){h=x.h.slice(-30).map(function(v){v=Number(v);return isFinite(v)&&v>0?v:0});while(h.length<30)h.unshift(0);h=h.slice(dec);while(h.length<30)h.push(0)}}
  return {n:n,g:cur?Math.max(0,Number(x.g)||0):0,l:cur?psLigue(n).id:'',eq:eq,h:h,
    w:cur&&x.w&&x.w.k===psLundi(psAuj())?Number(x.w.g)||0:0,m:cur&&x.m&&x.m.k===psAuj().slice(0,7)?Number(x.m.g)||0:0,
    d:cur&&x.d&&x.d.k===psAuj()?Number(x.d.g)||0:0,f:cur?Number(x.f)||0:0,dm:x.dm&&x.dm.k===psAuj().slice(0,7)?x.dm:null};
}

/* ═══ LES CROCHETS : ce que tu fais dans la Communauté ═══ */
(function(){
  // Une publication (le Fil, le Swing, un repartage) : sf.pubie change seulement quand elle est partie.
  if(typeof cmApresPublier==='function'){var bA=cmApresPublier;cmApresPublier=function(){
    try{if(typeof sf!=='undefined'&&sf.pubie&&sf.pubie!==PS.pubie){PS.pubie=sf.pubie;psCompter('pub','pub:'+sf.pubie)}}catch(e){}
    return bA.apply(this,arguments)}}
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
    try{if(psPeut()){var P=psEtat(),n=psAbonnes();if(n>(P.tot.abMax||0)){P.tot.abMax=n;psChange(true)}psVisite()}}catch(e){}
    return r}}
  // L'arrivée : la visite du jour, puis les notifications du Pass (pas avant : le premier calcul ne notifie rien).
  if(typeof enterApp==='function'){var bE=enterApp;enterApp=async function(){
    var r=await bE.apply(this,arguments);
    try{setTimeout(function(){if(!psPeut())return;psEtat();psVerifierNiveau();PS.dem=true;psVisite();psPublierBientot()},2500)}catch(e){}
    return r}}
  // Un onglet resté ouvert : le jour qui change compte une nouvelle visite.
  setInterval(function(){try{if(PS.dem&&!document.hidden)psVisite()}catch(e){}},10*60000);
  // Tes données qui changent (une séance, un bilan, une équation) : le calcul se refait.
  if(typeof saveUserData==='function'){var bU=saveUserData;saveUserData=function(){PS.ver++;PS.memo=null;var r=bU.apply(this,arguments);try{if(PS.dem){clearTimeout(PS.tV);PS.tV=setTimeout(function(){psVerifierNiveau();if(typeof psMajVue==='function')psMajVue();psPublierBientot()},1500)}}catch(e){}return r}}
})();
