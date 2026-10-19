/* ═══ MINOTOR — LE SOCLE COMMUN DU MODE SWING (outils/swing/sw-commun.js) ═══
   Demande de l'utilisateur (18 octobre 2026) : « finaliser toutes les sections pour le swing ». Les sections adaptées (la
   comptabilité, le coffre, les statistiques, le calendrier, les objectifs, la Discipline, l'Empire, le Mode Trading, la
   Communauté…) lisent ici les mêmes choses, pour qu'un même chiffre soit le même partout.
   1. Le membre a-t-il le swing ? (jdASwing) : son mode, ses modes déclarés, un compte réglé Swing ou les deux, une position.
   2. Le mode d'une ligne de la comptabilité (jdLigneMode) : la ligne suit le compte qu'elle nomme (un payout groupé, ses
      comptes) — un compte des deux modes la met dans les deux ; sans compte, le mode écrit sur la ligne (row.mode, posé
      quand on l'ajoute en mode Swing ou à la main dans sa feuille) ; sinon, quand tous les comptes du membre sont d'un même
      côté, ce côté ; sinon elle n'est d'aucun mode (« Tout » seulement). jdFiltreLignes(mode) en fait un filtre.
   3. Les positions clôturées (swgFermees) : une ligne par position, son net (la somme de ses comptes, le brut moins les
      commissions de la firme : swcRes ; une position hors compte : son brut), son R, sa tenue en nuits, les week-ends
      qu'elle a passés, sa sortie (cible, stop, thèse invalidée, à la main), ses stops déplacés ; swgBilan en tire les
      chiffres (réussite, espérance en R, profit factor, l'équilibre) — les mêmes que la fiche d'un compte.
   Rien n'est écrit ici : des lectures. */

/* ══════════ 1. Le membre a-t-il le swing ? ══════════ */
function jdASwing(d){
  d=d||(typeof getUserData==='function'?getUserData():null)||{};
  if(d.mode==='swing')return true;
  if(Array.isArray(d.modes)&&d.modes.indexOf('swing')>=0)return true;
  var A=d.accounts||{};
  for(var k in A){var a=A[k];if(a&&(a.mode==='swing'||a.mode==='deux'))return true}
  try{if(typeof swS==='function'&&swS(d).positions.length)return true}catch(_){}
  return false;
}

/* ══════════ 2. Le mode d'une ligne de la comptabilité ══════════ */
// Les noms d'un compte (sa clé, son nom affiché) → sa clé, en minuscules ; construit une fois par lecture.
// L'argent est réel : un compte démo (estDemo) n'est ni nommé par une ligne, ni compté dans le côté des comptes du membre ;
// sw = le membre a le swing côté réel (son mode, ses modes, un compte réel du swing, une position qui n'est pas toute en démo) :
// sans compte démo, c'est jdASwing.
function jdIndexComptes(d){
  d=d||(typeof getUserData==='function'?getUserData():null)||{};
  var A=d.accounts||{}, I={}, po=null, demo=function(a){return typeof estDemo==='function'&&estDemo(a)};
  try{po=typeof swcPortes==='function'?swcPortes(d):null}catch(_){po=null}
  var cotes={sc:0,sw:0};
  Object.keys(A).forEach(function(k){
    var a=A[k];if(!a||typeof a!=='object'||demo(a))return;
    I[k.toLowerCase()]=k;
    var nm='';try{nm=typeof nomCompte==='function'?String(nomCompte(a)):String(a.displayName||'')}catch(_){nm=String(a.displayName||'')}
    nm=nm.trim().toLowerCase();if(nm&&!I[nm])I[nm]=k;
    var m=typeof jdCompteMode==='function'?jdCompteMode(k,d,po||undefined):'scalping';
    if(m!=='swing')cotes.sc++;
    if(m!=='scalping')cotes.sw++;
  });
  var sw=d.mode==='swing'||(Array.isArray(d.modes)&&d.modes.indexOf('swing')>=0)||cotes.sw>0;
  if(!sw)try{sw=typeof swS==='function'&&swS(d).positions.some(function(p){
    var ex=((p&&p.comptes)||[]).filter(function(k){return !!A[k]});
    return !ex.length||ex.some(function(k){return !demo(A[k])});
  })}catch(_){}
  return {I:I,d:d,po:po,cotes:cotes,sw:!!sw};
}
function jdLigneComptes(row,X){
  X=X||jdIndexComptes();
  var noms=Array.isArray(row&&row.comptes)&&row.comptes.length?row.comptes:(row&&row.account?[row.account]:[]), out=[];
  noms.forEach(function(n){var k=X.I[String(n||'').trim().toLowerCase()];if(k&&out.indexOf(k)<0)out.push(k)});
  return out;
}
/* 'scalping' | 'swing' | 'deux' | null. */
function jdLigneMode(row,X){
  X=X||jdIndexComptes();
  var K=jdLigneComptes(row,X);
  if(K.length){
    var sc=false,sw=false;
    K.forEach(function(k){var m=typeof jdCompteMode==='function'?jdCompteMode(k,X.d,X.po||undefined):'scalping';if(m!=='swing')sc=true;if(m!=='scalping')sw=true});
    return sc&&sw?'deux':sw?'swing':'scalping';
  }
  if(row&&(row.mode==='scalping'||row.mode==='swing'))return row.mode;
  // Sans compte ni mode : le côté de tous ses comptes réels, s'ils sont tous du même ; un membre sans swing (côté réel), le
  // scalping.
  if(!(X.sw!=null?X.sw:jdASwing(X.d)))return 'scalping';
  if(X.cotes.sw&&!X.cotes.sc)return 'swing';
  if(X.cotes.sc&&!X.cotes.sw&&!(X.d.mode==='swing'))return 'scalping';
  return null;
}
// Un filtre de lignes pour un mode : 'tout' laisse tout passer ; 'swing' (ou 'scalping') garde les lignes de ce mode et
// celles des deux. Le filtre retient aussi ce qu'il a écarté faute de mode (f.sans).
function jdFiltreLignes(mode,d){
  var X=jdIndexComptes(d), f=function(row){
    if(mode!=='swing'&&mode!=='scalping')return true;
    var m=jdLigneMode(row,X);
    if(m==null){f.sans++;return false}
    return m==='deux'||m===mode;
  };
  f.sans=0;f.X=X;
  return f;
}

/* ══════════ 3. Les positions clôturées ══════════ */
// Les week-ends qu'une position a passés : les samedis entre son entrée et sa sortie.
function swgWe(de,iso){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(de||'')||!/^\d{4}-\d{2}-\d{2}$/.test(iso||'')||iso<=de)return 0;
  var n=0,x=swPlus(de,1),g=0;
  while(x<iso&&g<800){if(swWd(x)===6)n++;x=swPlus(x,1);g++}
  return n;
}
/* o : {de, a} (la date de clôture, bornes comprises), k (un compte : sa part seulement), monde (les comptes lus : le réel
   par défaut — 'demo' en vue « Démo », 'tout' pour tous ; une position hors compte Minotor est du réel). */
function swgFermees(d,o){
  d=d||(typeof getUserData==='function'?getUserData():null)||{};o=o||{};
  var A=d.accounts||{}, out=[], monde=o.monde||'reel', ok=function(a){return typeof jdMondeOk!=='function'||jdMondeOk(a,monde)};
  swS(d).positions.forEach(function(p){
    if(!p||!p.ferme)return;
    var iso=String(p.ferme.date||'').slice(0,10);if(!/^\d{4}-\d{2}-\d{2}$/.test(iso))return;
    if(o.de&&iso<o.de||o.a&&iso>o.a)return;
    var tous=Array.isArray(p.comptes)?p.comptes:[], existants=tous.filter(function(k){return !!A[k]}), comptes=existants.filter(function(k){return ok(A[k])});
    // une position de l'autre monde (tous ses comptes démo, ou tous réels) ; hors compte Minotor : du réel
    if(existants.length&&!comptes.length)return;
    if(!existants.length&&monde==='demo')return;
    if(o.k&&comptes.indexOf(o.k)<0)return;
    var px=+p.ferme.prix, parC=[], net=0, brut=0, frais=0;
    comptes.forEach(function(k){
      if(o.k&&k!==o.k)return;
      var r=typeof swcRes==='function'?swcRes(p,A[k]):null;if(!r)return;
      parC.push({k:k,net:r.net,brut:r.brut,frais:r.frais});net+=r.net;brut+=r.brut;frais+=r.frais;
    });
    var hors=!tous.length;
    if(hors&&swNum(px)&&swNum(+p.entree)){brut=net=swPL1(p,px)}
    var de=String(p.date||'').slice(0,10), okDe=/^\d{4}-\d{2}-\d{2}$/.test(de);
    var s0=swNum(+p.stop0)?+p.stop0:(swNum(+p.stop)?+p.stop:null);
    var I=swInst(p), r0=s0!=null&&swNum(+p.entree)?Math.abs(+p.entree-s0)*I.pv*(+p.qty||1):null;
    var nC=o.k?1:Math.max(1,comptes.length);
    out.push({p:p,id:String(p.id||''),sym:String(p.sym||''),nom:I.court,fut:I.fut,sens:p.sens==='short'?'short':'long',qty:+p.qty||1,
      de:okDe?de:'',hDe:String(p.heure||''),iso:iso,h:String(p.ferme.heure||''),motif:String(p.ferme.motif||''),
      comptes:o.k?[o.k]:comptes,parC:parC,hors:hors,
      net:Math.round(net*100)/100,brut:Math.round(brut*100)/100,frais:Math.round(frais*100)/100,
      R:swNum(px)?swRmult(p,px):null,
      nuits:okDe?Math.max(0,swEcart(de,iso)):null,we:okDe?swgWe(de,iso):0,
      risque0:r0==null?null:Math.round(r0*nC*100)/100,sansStop:s0==null,
      bouge:Array.isArray(p.stops)?p.stops.length:0,these:!!String(p.these||'').trim(),invalid:!!String(p.invalid||'').trim()});
  });
  return out.sort(function(x,y){return (y.iso+y.h).localeCompare(x.iso+x.h)});
}
// Le net, le nombre et les R des positions clôturées, jour par jour (la date de clôture).
function swgParJour(L){
  var J={};
  (L||[]).forEach(function(x){var j=J[x.iso]||(J[x.iso]={net:0,n:0,R:0,nR:0,L:[]});j.net+=x.net;j.n++;if(swNum(x.R)){j.R+=x.R;j.nR++}j.L.push(x)});
  Object.keys(J).forEach(function(k){J[k].net=Math.round(J[k].net*100)/100});
  return J;
}
/* Les chiffres d'une liste de positions clôturées : la réussite (une position gagnante = un net positif), l'espérance en R
   (la moyenne des R), le gain et la perte moyens en R, l'équilibre (la réussite qu'il faut pour ne rien perdre à ce ratio :
   1 ÷ (1 + gain moyen ÷ perte moyenne)), le profit factor, le total, la meilleure et la pire, la tenue moyenne. */
function swgBilan(L){
  L=L||[];
  var n=L.length, G=L.filter(function(x){return x.net>0}), P=L.filter(function(x){return x.net<0});
  var Rs=L.map(function(x){return x.R}).filter(swNum), RG=Rs.filter(function(v){return v>0}), RP=Rs.filter(function(v){return v<0});
  var moy=function(a){return a.length?a.reduce(function(s,v){return s+v},0)/a.length:null};
  var sg=G.reduce(function(s,x){return s+x.net},0), sp=P.reduce(function(s,x){return s+x.net},0);
  var gR=moy(RG), pR=RP.length?Math.abs(moy(RP)):null;
  var tri=L.slice().sort(function(a,b){return b.net-a.net});
  var nu=L.map(function(x){return x.nuits}).filter(swNum);
  return {n:n,nG:G.length,nP:P.length,nN:n-G.length-P.length,
    reussite:n?G.length/n:null,net:Math.round((sg+sp)*100)/100,gains:sg,pertes:sp,
    frais:L.reduce(function(s,x){return s+(x.frais||0)},0),
    pf:sp?Math.abs(sg/sp):null,esp:moy(Rs),Rtot:Rs.reduce(function(s,v){return s+v},0),nR:Rs.length,
    gR:gR,pR:pR,equilibre:gR&&pR?1/(1+gR/pR):null,
    meilleure:tri[0]||null,pire:tri.length?tri[tri.length-1]:null,
    nuits:moy(nu),we:L.filter(function(x){return x.we>0}).length};
}
