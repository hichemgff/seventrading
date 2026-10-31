/* ═══ MINOTOR — RÉINVESTIR SES PAYOUTS (outils/cycles/reinvest.js et reinvest.css) ═══
   Demande de l'utilisateur : « selon les payouts sortis, des conseils en termes d'investissement et de cycles à prendre,
   et la possibilité de décider combien de pourcentage d'un payout est destiné au réinvestissement, pour adapter les
   cycles, les subdiviser ». Quatre blocs dans la page Cycles (vue sim, nouveau design), dessinés avec le reste de la page
   par cy2Rendre (outils/cycles/cycles.js) :
   - « Ta cagnotte » (#rv-salle, pupitre) : la part de chaque payout réinvestie (curseur maison, − / +, choix rapides,
     réglable payout par payout sur des cartes qui se retournent), ce que la cagnotte a de disponible (en dollars et en
     euros), comment elle s'est faite (mis de côté − payé par la cagnotte), le grand livre mois par mois (graphique) et
     mouvement par mouvement (#rv-livre), six instruments.
   - « Le plan proposé » (#rv-plan) et « Ce que tes payouts te permettent » (#rv-perm) : les conseils, lus sur
     l'historique réel du trader — jamais une prédiction, jamais un % de chances : ce qui a marché chez chaque firme
     (validés / terminés, payouts reçus pour 1 $ dépensé), la firme qui ne lui réussit pas écartée, sa meilleure taille,
     la formule qu'il connaît, une réserve gardée, et la cagnotte engagée en tranches étalées au rythme de ses propres
     verdicts. Un bouton crée une tranche, ou toutes, dans les cycles (même forme que les autres, plus `rv`).
   - « Tes tranches » (#rv-tr, sous le panier) : les tranches en cours (achetées lues dans la comptabilité, à ajouter à la
     comptabilité, à clore), scinder le cycle affiché en 2 à 4 tranches, fusionner des cycles, payer un cycle par la
     cagnotte.
   - Dans le pupitre du cycle : ce que le cycle prend de la cagnotte (rvCouvHTML).
   Au style d'Apple, comme le reste de la page (reinvest.css) : le verre sombre du site, ni liseré, ni mot géant, ni couleur
   d'identité (la cagnotte est grise) ; le vert pour un gain, le rouge pour une dépense ; les commandes d'Apple ; les symboles
   façon SF Symbols (RV_SF) ; la page de calendrier (.ap-date) pour la date d'une tranche.
   Données : data.reinvest = {v, pct (part globale), parPayout {id: part}, depuis ('' ou AAAA-MM-JJ : repartir de zéro),
   reserve (%), tranches (1 à 4), maj} — sans réglage, rien n'est écrit (la part par défaut, 30 %, est affichée comme
   telle) ; un cycle créé par le plan ou scindé porte rv = {grp, t, quand, cree, cagnotte, fait}.
   La cagnotte est une enveloppe : chaque payout y verse sa part (reçu × part), chaque dépense de prop firm (compte,
   reset, activation, abonnement) y puise ; vide, la dépense est avancée par la part du trader (« de ta poche ») et la
   cagnotte reste à zéro — elle ne doit rien. Hors cagnotte : les plateformes et données, ce qui a été payé avec le solde
   d'un financé (dépense à 0 $, payeSolde), ce qui précède le premier payout. Préfixe rv, état RV.
   La forme simplifiée (16 octobre 2026, comme le reste de la page Cycles) : en vue les montants, les états, les graphiques
   et les gestes ; dans une bulle (data-tip), et lus par un lecteur d'écran (.cy2-sr) : comment se fait le disponible (mis
   de côté − payé), « tout est libre » et l'avance de ta poche (la bulle du chiffre), l'exemple chiffré de la part (son
   titre), le rythme réel (son instrument), « un clic sur la part… » (« Payout par payout »), la phrase de « Ce que tes
   payouts te permettent » (son titre ; la somme à engager reste) et les faits de chaque firme (son verdict), la fin de la
   phrase du plan (la réserve et ce qui reste libre, redits au pied du plan), la raison de « Base prudente » (la pastille),
   les phrases du grand livre, de « Tes tranches » et de « Réserver dans ta cagnotte » (leurs titres), la raison du surcoût
   d'une scission (le surcoût reste). « Pourquoi ce plan » se replie (RV.pq, gardé dans jd-rv avec le plan replié) : un
   bouton dit combien de raisons il y a et montre leurs symboles ; la liste reste dans la page (hidden).
   La page digeste (31 octobre 2026, avec le reste de la page Cycles) : la cagnotte passe au second chapitre, après les prop
   firms (rvHautHTML dans #sim-recap) ; « Qui le paie » (ta cagnotte, ta poche) répond dans le pupitre du cycle (rvCouvHTML,
   avec l'interrupteur « Réserver dans ta cagnotte ») ; « Payout par payout », « Les chiffres » et « Régler le plan » deviennent des
   lignes repliables, « Tes tranches » se répartit — « Scinder ou fusionner » replié sous le panier (rvTranchesHTML), l'état de
   chaque tranche dans « Tous tes cycles » (rvTrancheLigneHTML) et dans le pupitre d'une tranche ; les mots ne se confondent
   plus : « Coussin » (l'ancienne réserve du plan) face à « Réservé » (les tranches), « Où réinvestir », « Tes achats ». Les
   lignes repliables restent ouvertes ou fermées sur l'appareil (jd-rv : outils, po, ks, reg).
   Test : outils/tests/reinvest.mjs. */
var RV_PCT_DEFAUT=30, RV_RES_DEFAUT=20, RV_RES_PRUDENT=30, RV_TR_DEFAUT=3, RV_JOURS_DEFAUT=14, RV_PRUDENT_MAX=3;
// outils, po, ks : fermées par défaut ; reg : null = l'état par défaut (ouvert sans cagnotte ou pendant une simulation) ;
// vu : ce que la page montre en ce moment (une ligne repliable s'ouvre ou se ferme à partir de là).
var RV={livre:false,livreN:24,flip:'',sim:0,perm:false,pq:false,scN:3,fus:{},dernier:null,cle:'',vus:{},outils:false,po:false,ks:false,reg:null,vu:{}};

/* ── Petits outils ── */
function rvClamp(v,a,b){v=Number(v);if(!isFinite(v))return a;return Math.max(a,Math.min(b,v))}
function rvR2(v){return Math.round((Number(v)||0)*100)/100}
function rvAuj(){try{return todayISO()}catch(e){return new Date().toISOString().slice(0,10)}}
function rvIso(s){s=String(s||'').slice(0,10);return /^\d{4}-\d{2}-\d{2}$/.test(s)?s:''}
// Une date seule se lit à midi en temps universel : elle ne recule jamais d'un jour (CLAUDE.md, fuseau.mjs).
function rvT(iso){return Date.parse(iso+'T12:00:00Z')}
function rvJours(a,b){var x=rvT(rvIso(a)),y=rvT(rvIso(b));return isNaN(x)||isNaN(y)?NaN:Math.round((y-x)/864e5)}
/* iso + j jours, jamais un samedi ni un dimanche (on ne lance pas un challenge le week-end : le lundi qui suit). */
function rvPlus(iso,j){
  var t=rvT(iso);if(isNaN(t))return iso;
  var d=new Date(t+Math.round(j)*864e5), w=d.getUTCDay();
  if(w===6)d=new Date(d.getTime()+2*864e5);else if(w===0)d=new Date(d.getTime()+864e5);
  return d.toISOString().slice(0,10);
}
function rvDateC(iso){var t=rvT(iso);return isNaN(t)?'':new Date(t).toLocaleDateString('fr-FR',{day:'numeric',month:'short',timeZone:'UTC'})}
function rvQuand(iso){return !iso||iso<=rvAuj()?'Maintenant':'Vers le '+rvDateC(iso)}
function rvMoisC(k){var t=Date.parse(k+'-01T12:00:00Z');return isNaN(t)?k:new Date(t).toLocaleDateString('fr-FR',{month:'short',timeZone:'UTC'}).replace('.','')}
function rvMoisL(k){var t=Date.parse(k+'-01T12:00:00Z');return isNaN(t)?k:new Date(t).toLocaleDateString('fr-FR',{month:'long',year:'numeric',timeZone:'UTC'})}
function rvF(v){return simFmt(rvR2(v))}
function rvPc(v){return Math.round(Number(v)||0)+'\u00A0%'}
function rvX(v){return '×'+(Math.round(v*10)/10).toLocaleString('fr-FR')}
function rvPl(n,s,p){return n+' '+(n>1?(p||s+'s'):s)}
function rvTaux(d){try{return jdTaux(d)}catch(e){return typeof B30_TAUX_DEFAUT!=='undefined'?B30_TAUX_DEFAUT:1.13345}}
function rvEur(v,d){return eurC((Number(v)||0)/rvTaux(d))}
function rvMediane(L){if(!L.length)return NaN;var s=L.slice().sort(function(a,b){return a-b}), m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2}
function rvSansAcc(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()}
function rvCalme(){return typeof cy2Calme==='function'?cy2Calme():false}

/* ── Les réglages (lus sans rien écrire) ── */
function rvReglages(d){
  var r=d&&d.reinvest&&typeof d.reinvest==='object'?d.reinvest:{};
  var par={};
  if(r.parPayout&&typeof r.parPayout==='object')Object.keys(r.parPayout).forEach(function(k){var v=Number(r.parPayout[k]);if(isFinite(v))par[k]=Math.round(rvClamp(v,0,100))});
  var pc=typeof r.pct==='number'&&isFinite(r.pct);
  return {pctChoisi:pc,pct:pc?Math.round(rvClamp(r.pct,0,100)):RV_PCT_DEFAUT,par:par,depuis:rvIso(r.depuis),
    reserve:typeof r.reserve==='number'&&isFinite(r.reserve)?Math.round(rvClamp(r.reserve,0,60)):null,
    tranches:typeof r.tranches==='number'&&isFinite(r.tranches)?Math.round(rvClamp(r.tranches,1,4)):RV_TR_DEFAUT};
}
/* Écrit un réglage (une valeur null efface le champ). Firestore refuse un champ undefined : rien n'en sort. */
function rvEcrire(d,patch){
  var r=d.reinvest&&typeof d.reinvest==='object'?d.reinvest:{}, o={v:1};
  ['pct','reserve','tranches'].forEach(function(k){if(typeof r[k]==='number'&&isFinite(r[k]))o[k]=r[k]});
  if(rvIso(r.depuis))o.depuis=rvIso(r.depuis);
  o.parPayout={};if(r.parPayout&&typeof r.parPayout==='object')Object.keys(r.parPayout).forEach(function(k){if(isFinite(Number(r.parPayout[k])))o.parPayout[k]=Number(r.parPayout[k])});
  Object.keys(patch||{}).forEach(function(k){var v=patch[k];if(v===undefined||v===null||v==='')delete o[k];else o[k]=v});
  if(!o.parPayout)o.parPayout={};
  o.maj=rvAuj();
  d.reinvest=o;
  return o;
}

/* ── Ce qu'une dépense est pour la cagnotte ──
   compte, reset, activation, abonnement : la cagnotte paie ; hors : plateformes, données, formation (et une ligne sans
   prop firm ni compte) ; solde : payée avec l'argent d'un financé (sa ligne est à 0 $, le prix reste dans payeSolde). */
function rvNature(e){
  if(e&&e.payeSolde)return 'solde';
  var c=rvSansAcc(e&&e.comment);
  if(/activation/.test(c))return 'activation';
  if(/\bdata\b|datafeed|donnees de marche|plateforme|platform|licence|license|ninjatrader|tradovate|rithmic|formation|indicateur|\bvps\b/.test(c))return 'hors';
  if(/reset|reinitialisation/.test(c))return 'reset';
  if(/abonnement|subscription|mensuel|monthly/.test(c))return 'abonnement';
  if(!String(e&&e.propfirm||'').trim()&&!String(e&&e.account||'').trim())return 'hors';
  return 'compte';
}
var RV_NAT={compte:'Compte',reset:'Reset',activation:'Activation',abonnement:'Abonnement',hors:'Hors cagnotte',solde:'Payé avec le solde'};

/* ── Les firmes : un même identifiant pour un nom saisi, une gamme du catalogue, un compte (celui du comparateur) ── */
function rvFirmes(d){
  var cache={}, cat=(d&&d.catalogue)||{}, noms={};
  var fid=function(nom){
    var k=String(nom||'').trim();if(!k||k==='—')return '';
    if(Object.prototype.hasOwnProperty.call(cache,k))return cache[k];
    // la firme canonique (jdFirmeCanon d'index.html : cpfPfCanon ne devine jamais entre deux firmes ; « Lucid » : lucid)
    var f=null;try{f=typeof jdFirmeCanon==='function'?jdFirmeCanon(k).f:(typeof cpfPfTrouver==='function'?cpfPfTrouver(k):null)}catch(e){}
    return cache[k]=f?f.id:'k:'+(typeof firmKey==='function'?firmKey(k):k.toUpperCase());
  };
  Object.keys(cat).forEach(function(k){var g=cat[k];if(!g)return;var id=g.cpf&&g.cpf.f?g.cpf.f:fid(g.nom);if(id&&!noms[id])noms[id]=g.nom});
  // Le nom d'une firme : son nom officiel au comparateur (« Lucid Trading », pas le « Lucid » du catalogue d'origine) ; une
  // firme inconnue du comparateur, le nom de sa carte de Cycles, sinon tel qu'il est écrit.
  return {fid:fid,noms:noms,nomDe:function(id,nom){
    try{var f=(typeof cpfFirmes==='function'?cpfFirmes(true):[]).find(function(x){return x.id===id});if(f)return f.nom}catch(e){}
    if(noms[id])return noms[id];
    return String(nom||'').trim()||id;
  }};
}

/* ══ Le grand livre de la cagnotte ══
   Les payouts (le reçu, après le profit split) versent leur part, les dépenses de prop firm y puisent, dans l'ordre des
   dates (un même jour, le payout d'abord). La cagnotte naît au premier payout (ou à la date « repartir de zéro »). */
function rvLivre(d,R){
  var A=(d&&d.accounting)||{}, ev=[];
  (A.payouts||[]).forEach(function(r,i){
    if(!r)return;var m=rvR2(r.amount), dt=rvIso(r.date);if(!(m>0)||!dt)return;
    var perso=!!(r.id&&Object.prototype.hasOwnProperty.call(R.par,r.id));
    ev.push({k:'p',r:r,id:r.id||'',d:dt,m:m,pct:perso?R.par[r.id]:R.pct,perso:perso,i:i});
  });
  (A.expenses||[]).forEach(function(e,i){
    if(!e)return;var dt=rvIso(e.date);if(!dt)return;
    var nat=rvNature(e), m=rvR2(e.price);
    if(nat==='solde'){var s=rvR2(e.payeSolde&&e.payeSolde.montant);if(s>0)ev.push({k:'d',r:e,id:e.id||'',d:dt,m:0,orig:s,nat:nat,compte:false,i:i});return}
    if(!(m>0))return;
    ev.push({k:'d',r:e,id:e.id||'',d:dt,m:m,nat:nat,compte:nat!=='hors',i:i});
  });
  ev.sort(function(a,b){return a.d<b.d?-1:a.d>b.d?1:a.k!==b.k?(a.k==='p'?-1:1):a.i-b.i});
  var premier='';ev.some(function(x){if(x.k==='p'){premier=x.d;return true}return false});
  var dep0=R.depuis&&R.depuis>premier?R.depuis:premier;
  var L={ev:[],bal:0,recu:0,mis:0,parC:0,poche:0,dep:0,nPay:0,nDep:0,hors:0,horsN:0,mois:{},depart:dep0,premier:premier,nAvant:0,dernierPay:null};
  if(!premier)return L;
  ev.forEach(function(x){
    if(x.d<dep0){L.nAvant++;return}
    var mk=x.d.slice(0,7), M=L.mois[mk]||(L.mois[mk]={k:mk,recu:0,mis:0,dep:0,bal:0,nPay:0,nDep:0});
    if(x.k==='p'){
      x.part=rvR2(x.m*x.pct/100);x.toi=rvR2(x.m-x.part);
      L.bal=rvR2(L.bal+x.part);L.recu+=x.m;L.mis+=x.part;L.nPay++;M.recu+=x.m;M.mis+=x.part;M.nPay++;L.dernierPay=x;
    }else if(x.compte){
      x.deC=rvR2(Math.min(L.bal,x.m));x.deP=rvR2(x.m-x.deC);
      L.bal=rvR2(L.bal-x.deC);L.parC+=x.deC;L.poche+=x.deP;L.dep+=x.m;L.nDep++;M.dep+=x.m;M.nDep++;
    }else{L.hors+=x.nat==='solde'?x.orig:x.m;L.horsN++}
    x.bal=L.bal;M.bal=L.bal;
    L.ev.push(x);
  });
  ['recu','mis','parC','poche','dep','hors'].forEach(function(k){L[k]=rvR2(L[k])});
  Object.keys(L.mois).forEach(function(k){var M=L.mois[k];M.recu=rvR2(M.recu);M.mis=rvR2(M.mis);M.dep=rvR2(M.dep)});
  return L;
}
/* Les mois du graphique : de la naissance de la cagnotte (3 mois au moins : plus de mois vides tassant les barres utiles à
   droite, 31 octobre 2026) à ce mois-ci, 12 au plus. */
function rvSerie(L){
  var fin=rvAuj().slice(0,7), dep=String(L.depart||fin).slice(0,7);
  var n=Math.round(rvClamp((+fin.slice(0,4)-(+dep.slice(0,4)))*12+(+fin.slice(5,7))-(+dep.slice(5,7))+1,3,12));
  var ks=[], y=+fin.slice(0,4), m=+fin.slice(5,7);
  for(var i=0;i<n;i++){ks.unshift(y+'-'+String(m).padStart(2,'0'));m--;if(m<1){m=12;y--}}
  var bal=0;Object.keys(L.mois).sort().forEach(function(k){if(k<ks[0])bal=L.mois[k].bal});
  return ks.map(function(k){var M=L.mois[k];if(M)bal=M.bal;return {k:k,recu:M?M.recu:0,mis:M?M.mis:0,dep:M?M.dep:0,bal:k<dep?0:bal,avant:k<dep,nPay:M?M.nPay:0,nDep:M?M.nDep:0}});
}

/* ══ Ce qui a marché, firme par firme ══
   Lu sur les comptes (challenges validés — passés ou devenus financés —, cramés, en cours ; financés qui ont payé), sur
   les dépenses de prop firm et sur les payouts reçus. Un score (interne, jamais affiché) classe les firmes : la réussite
   et le rapport reçu / dépensé, chacun ramené vers la moyenne du trader tant que l'échantillon est court. */
function rvH0(fid,nom){return {fid:fid,nom:nom||'',ch:0,val:0,cram:0,cours:0,fin:0,finPayes:0,nPay:0,recu:0,dep:0,delais:[],tailles:{},formules:{},termines:0,taux:0,roi:0,score:0,verdict:'aucun'}}
function rvHisto(d,F){
  // Les comptes réels : un compte démo (estDemo) n'a rien coûté ni rapporté, il ne dit rien d'une firme.
  var A0=(d&&d.accounts)||{}, A={}, H={}, G=rvH0('*','Toutes'), enfant={}, parNom={};
  Object.keys(A0).forEach(function(n){if(A0[n]&&!(typeof estDemo==='function'&&estDemo(A0[n])))A[n]=A0[n]});
  Object.keys(A).forEach(function(n){var a=A[n];if(!a)return;if(a.sourceChallengeName)enfant[a.sourceChallengeName]=n;
    parNom[n.toLowerCase()]=a;try{var nm=String(nomCompte(a)||'').toLowerCase();if(nm&&!parNom[nm])parNom[nm]=a}catch(e){}});
  var hDe=function(fid,nom){if(!fid)return null;return H[fid]||(H[fid]=rvH0(fid,F.nomDe(fid,nom)))};
  var fidDe=function(a){return a&&a.cpf&&a.cpf.f?a.cpf.f:F.fid(a&&a.propFirm)};
  Object.keys(A).forEach(function(n){
    var a=A[n];if(!a)return;
    var h=hDe(fidDe(a),a.propFirm);if(!h)return;
    if((a.phase||'challenge')!=='funded'){
      if(a.state==='archived')return;
      var val=a.state==='passed'||!!enfant[n], cram=!val&&a.state==='blown', t=Number(a.size)||0;
      [h,G].forEach(function(x){
        x.ch++;var s=x.tailles[t]||(x.tailles[t]={t:t,n:0,val:0,cram:0});s.n++;
        if(val){x.val++;s.val++}else if(cram){x.cram++;s.cram++}else x.cours++;
      });
      var fin=val?(rvIso(a.passedAt)||(enfant[n]&&A[enfant[n]]?rvIso(A[enfant[n]].createdAt):'')):cram?rvIso(a.blownAt):'';
      var j=fin&&a.createdAt?rvJours(a.createdAt,fin):NaN;
      if(isFinite(j)&&j>=0&&j<=180){h.delais.push(j);G.delais.push(j)}
      if(a.cpf&&a.cpf.p&&a.cpf.type!=='fin')h.formules[a.cpf.p]=(h.formules[a.cpf.p]||0)+1;
    }else{
      var paye=false;try{paye=payoutsListe(a.funded).length>0}catch(e){}
      [h,G].forEach(function(x){x.fin++;if(paye)x.finPayes++});
    }
  });
  var dA=(d&&d.accounting)||{};
  var deLigne=function(r){
    var nom=String(r.propfirm||'').trim();if(nom)return {fid:F.fid(nom),nom:nom};
    var a=parNom[String(r.account||'').trim().toLowerCase()];return a?{fid:fidDe(a),nom:a.propFirm}:null;
  };
  (dA.expenses||[]).forEach(function(e){if(!e)return;var nat=rvNature(e);if(nat==='hors'||nat==='solde')return;var m=rvR2(e.price);if(!(m>0))return;
    G.dep+=m;var q=deLigne(e), h=q&&hDe(q.fid,q.nom);if(h)h.dep+=m});
  (dA.payouts||[]).forEach(function(p){if(!p)return;var m=rvR2(p.amount);if(!(m>0))return;
    G.recu+=m;G.nPay++;var q=deLigne(p), h=q&&hDe(q.fid,q.nom);if(h){h.recu+=m;h.nPay++}});
  var fini=function(x){x.dep=rvR2(x.dep);x.recu=rvR2(x.recu);x.termines=x.val+x.cram;x.taux=x.termines?x.val/x.termines:0;
    x.roi=x.dep>0?x.recu/x.dep:(x.recu>0?99:0)};
  fini(G);Object.keys(H).forEach(function(k){fini(H[k])});
  var g=G.termines>=3?G.taux:.3, roiG=G.dep>0?G.recu/G.dep:0;
  G.g=g;G.roiG=roiG;G.assez=G.termines>=4||(G.nPay>=1&&G.termines>=2);G.delai=rvMediane(G.delais);
  Object.keys(H).forEach(function(k){
    var h=H[k], tS=(h.val+2*g)/(h.termines+2), rS=(h.recu+300*roiG)/(h.dep+300);
    h.score=.5*(tS/Math.max(g,.05))+.5*(roiG>0?rS/roiG:1);
    h.verdict=rvVerdict(h,g);
  });
  return {H:H,G:G};
}
/* Le verdict d'une firme, toujours sur des faits : « À privilégier » (elle a rendu plus qu'elle n'a coûté, ou il y valide
   au moins comme d'habitude, et elle fait au moins aussi bien que sa moyenne), « Dans ta moyenne », « Peu d'historique »,
   « À écarter » (3 challenges terminés au moins, aucune réussite ou presque, et presque rien reçu). */
function rvVerdict(h,g){
  if(!h.ch&&!h.fin&&!h.nPay&&!(h.dep>0))return 'aucun';
  if(h.termines>=3&&!h.val&&!(h.recu>0))return 'ecarter';
  if(h.termines>=3&&h.taux<=Math.max(.15,g*.5)&&h.recu<h.dep*.3)return 'ecarter';
  if(((h.nPay>=1&&h.roi>=1)||(h.termines>=3&&h.taux>=Math.max(.3,g)))&&h.score>=.98)return 'privilegier';
  if(h.termines<3&&!h.nPay)return 'peu';
  return 'neutre';
}
var RV_VERDICT={privilegier:'À privilégier',neutre:'Dans ta moyenne',peu:'Peu d’historique',ecarter:'À écarter',aucun:'Jamais essayée'};
/* Ce qu'on sait d'une firme, en chiffres. */
function rvFaits(h){
  var p=[];
  if(h.termines)p.push(h.val+' validé'+(h.val>1?'s':'')+' sur '+h.termines+' terminé'+(h.termines>1?'s':''));
  else if(h.ch)p.push(rvPl(h.ch,'challenge')+' en cours');
  if(h.recu>0&&h.dep>0)p.push(rvF(h.recu)+' reçus pour '+rvF(h.dep)+' dépensés ('+rvX(h.roi)+')');
  else if(h.recu>0)p.push(rvF(h.recu)+' reçus');
  else if(h.dep>0)p.push(rvF(h.dep)+' dépensés, aucun payout');
  return p.join(' · ');
}

/* ══ Les comptes qu'on peut acheter : le catalogue de la page (prix du comparateur, code déjà déduit) ══ */
function rvCmax(t,f){var v=t&&Number(t.comptesMax);if(v>0)return v;var m=/(\d+)/.exec(String(f&&f.comptesMax||''));return m?+m[1]:null}
function rvOptions(d,F){
  var cat=(d&&d.catalogue)||{}, O={};
  Object.keys(cat).forEach(function(k){
    var g=cat[k];if(!g||!Array.isArray(g.offres))return;
    var id=g.cpf&&g.cpf.f?g.cpf.f:F.fid(g.nom);if(!id)return;
    var plan=null;try{plan=g.cpf&&typeof cpfPfPlan==='function'?cpfPfPlan(g.cpf):null}catch(e){}
    // Seulement les formules du comparateur du mode (le Scalping ne propose ni un programme du swing seul, ni le forex ou la crypto
    // à qui n'y a pas de compte : cyGammeDuMode)
    if(!cyGammeDuMode(g,plan))return;
    g.offres.forEach(function(o){
      var pr=rvR2(o.prix), t=Number(o.taille)||0;if(!(pr>0)||!(t>0))return;
      var tt=plan?(plan.p.tailles||[]).find(function(x){return +x.t===t}):null;
      // (la firme sous son nom officiel au comparateur, comme sa carte de Cycles : « Apex » se lit « Apex Trader Funding »)
      (O[id]=O[id]||[]).push({k:k,o:o.id,fid:id,nom:F.nomDe(id,g.nom),gamme:g.gamme||'',taille:t,prix:pr,recur:!!g.recurrent,act:rvR2(o.activation),
        dd:Number(o.perteMax)||0,plein:rvR2(o.plein),prix5:rvR2(o.prix5),p:(g.cpf&&g.cpf.p)||'',cmax:plan?rvCmax(tt,plan.f):null,cmaxTxt:plan&&plan.f.comptesMax?String(plan.f.comptesMax):'',note:plan&&plan.p.note!=null?Number(plan.p.note):null});
    });
  });
  return O;
}
function rvPar1k(x){return x.dd>0?x.prix/(x.dd/1000):x.prix*10}
/* Le prix d'un compte quand une ligne en compte n : le tarif de pack dès 5 comptes de la même taille (Apex…), comme le
   calcule le panier (panierCalc) ; sinon le prix du comparateur. */
function rvPu(x,n){var pk=typeof SIM_PACK!=='undefined'?SIM_PACK:5;return n>=pk&&x.prix5>0?x.prix5:x.prix}
/* Combien de comptes de ce prix une somme paie (le tarif de pack compris). */
function rvCombien(x,E){if(!(E>0))return 0;var n=Math.floor(E/x.prix+1e-9), pk=typeof SIM_PACK!=='undefined'?SIM_PACK:5;
  if(x.prix5>0){var m=Math.floor(E/x.prix5+1e-9);if(m>=pk)n=Math.max(n,m)}return n}
function rvK(t){return '$'+Math.round((Number(t)||0)/1000)+'K'}
/* Le compte à proposer chez une firme : sa taille (la meilleure du trader, sinon l'habituelle, sinon le 50K — mais chez
   une firme où il n'a jamais pris cette taille et en a validé une autre, celle-là ; en base prudente, la petite taille au
   meilleur prix pour 1 000 $ de drawdown), puis sa formule (celle qu'il connaît, sinon la moins chère à cette taille) ;
   ramenée à une taille plus petite si elle ne tient pas dans toute la somme à engager. */
function rvChoix(h,G,L,prudent,cap,capDe){
  if(!L||!L.length)return null;
  // les formules dont la firme a atteint son plafond de comptes ne sont proposées que s'il n'y a rien d'autre
  if(capDe){var libres=L.filter(function(x){return capDe(x)>0});if(libres.length)L=libres}
  var tailles=[];L.forEach(function(x){if(tailles.indexOf(x.taille)<0)tailles.push(x.taille)});tailles.sort(function(a,b){return a-b});
  var t=null, rT='', info=null;
  if(prudent){
    var petits=L.filter(function(x){return x.taille<=50000});if(!petits.length)petits=L.filter(function(x){return x.taille===tailles[0]});
    var m=petits.slice().sort(function(a,b){return rvPar1k(a)-rvPar1k(b)||a.prix-b.prix})[0];
    t=m.taille;rT=m.dd>0?'p1k':'moins';info=m;
  }else{
    var g=G.g;
    var best=tailles.map(function(tt){var s=G.tailles[tt];if(!s)return null;var te=s.val+s.cram;if(te<3)return null;return {t:tt,s:(s.val+2*g)/(te+2),n:s.n,val:s.val,te:te}})
      .filter(Boolean).sort(function(a,b){return b.s-a.s||b.n-a.n})[0];
    if(best&&best.s>g*1.04&&best.val/best.te>G.taux){t=best.t;rT='meilleure';info=best}
    else{
      var hab=tailles.map(function(tt){var s=G.tailles[tt];return s?{t:tt,n:s.n}:null}).filter(Boolean).sort(function(a,b){return b.n-a.n})[0];
      if(hab&&hab.n>=2){t=hab.t;rT='habituelle';info=hab}else{t=tailles.indexOf(50000)>=0?50000:tailles[0];rT='standard'}
    }
    // Chez cette firme : s'il n'y a jamais pris cette taille mais qu'il y a validé une autre, c'est celle-là (on ne pousse
    // pas chez une firme une taille qu'il n'y a jamais tradée quand une autre lui y a réussi).
    if(h&&!h.tailles[t]){
      var fT=tailles.map(function(tt){var s=h.tailles[tt];return s&&s.val>=1?{t:tt,val:s.val,te:s.val+s.cram,n:s.n}:null}).filter(Boolean)
        .sort(function(a,b){return b.val-a.val||b.val/b.te-a.val/a.te||b.n-a.n})[0];
      if(fT){t=fT.t;rT='firme';info=fT}
    }
  }
  var cand=L.filter(function(x){return x.taille===t});
  var connue=h?cand.filter(function(x){return x.p&&h.formules[x.p]}).sort(function(a,b){return h.formules[b.p]-h.formules[a.p]||a.prix-b.prix})[0]:null;
  var x=connue||cand.slice().sort(function(a,b){return a.prix-b.prix})[0];
  var rF=connue?'connue':cand.length>1?'moins':'';
  if(cap!=null&&x.prix>cap+1e-9){
    var pl=L.filter(function(y){return y.prix<=cap+1e-9}).sort(function(a,b){return (b.p===x.p)-(a.p===x.p)||b.taille-a.taille||a.prix-b.prix})[0];
    if(pl){x=pl;rT='reduite';rF=connue&&pl.p===connue.p?'connue':''}
  }
  return {x:x,rT:rT,rF:rF,info:info,nF:connue?h.formules[connue.p]:0};
}

/* ══ Les tranches déjà là : ce qui en a été acheté (lu dans la comptabilité), ce qui reste réservé dans la cagnotte ══
   Une dépense de compte (ou d'abonnement) de la même firme, datée du jour de la tranche ou après, à un prix proche de
   celui du cycle (±20 %, ou le prix public), vaut un compte acheté ; chaque dépense ne sert qu'une fois. */
function rvPrixProche(p,pu,plein,prix){return Math.abs(p-pu)<=Math.max(3,pu*.2)||(prix>0&&Math.abs(p-prix)<=Math.max(3,prix*.2))||(plein>0&&Math.abs(p-plein)<=Math.max(3,plein*.06))}
function rvTranchesCalc(d,F){
  var auj=rvAuj(), liste=((d.cycles&&d.cycles.liste)||[]).filter(function(c){return c&&c.rv&&typeof c.rv==='object'});
  var exp=((d.accounting&&d.accounting.expenses)||[]).map(function(e){
    if(!e)return null;var nat=rvNature(e);if(nat!=='compte'&&nat!=='abonnement')return null;var m=rvR2(e.price), dt=rvIso(e.date);if(!(m>0)||!dt)return null;
    return {e:e,d:dt,m:m,fid:F.fid(e.propfirm),rv:e.rv?String(e.rv):''};
  }).filter(Boolean).sort(function(a,b){return a.d<b.d?-1:a.d>b.d?1:0});
  var pris={}, T={liste:[],engage:0,nCag:0}, cle=function(z){return z.e.id||z.d+'|'+z.m+'|'+z.fid};
  var ordre=liste.slice().sort(function(a,b){return String(a.rv.cree||'').localeCompare(String(b.rv.cree||''))||(a.rv.t||0)-(b.rv.t||0)});
  var calc=ordre.map(function(c){
    var K=panierCalc(c);
    return {c:c,K:K,cree:rvIso(c.rv.cree)||auj,L:K.lignes.map(function(x){return {x:x,fid:x.f.cpf&&x.f.cpf.f?x.f.cpf.f:F.fid(x.f.nom),unit:x.l.n?x.total/x.l.n:0,m:0,achats:[]}})};
  });
  var prendre=function(o,l,z){pris[cle(z)]=1;l.m++;l.achats.push(z)};
  // d'abord les achats notés pour cette tranche, puis les autres, tranche après tranche
  calc.forEach(function(o){if(o.c.rv.fait)return;o.L.forEach(function(l){exp.forEach(function(z){
    if(l.m<l.x.l.n&&!pris[cle(z)]&&z.rv===o.c.id&&z.fid===l.fid&&rvPrixProche(z.m,l.x.pu,Number(l.x.o.plein)||0,Number(l.x.o.prix)||0))prendre(o,l,z)})})});
  calc.forEach(function(o){if(o.c.rv.fait)return;o.L.forEach(function(l){exp.forEach(function(z){
    if(l.m<l.x.l.n&&!pris[cle(z)]&&!z.rv&&z.d>=o.cree&&z.fid===l.fid&&rvPrixProche(z.m,l.x.pu,Number(l.x.o.plein)||0,Number(l.x.o.prix)||0))prendre(o,l,z)})})});
  calc.forEach(function(o){
    var c=o.c, K=o.K, units=0, ach=0, eng=0, achats=[], lignes=[];
    o.L.forEach(function(l){
      var x=l.x, m=l.m;achats=achats.concat(l.achats);
      units+=x.l.n;ach+=m;eng+=(x.l.n-m)*l.unit;
      lignes.push({x:x,ach:m,reste:x.l.n-m,unit:l.unit,fid:l.fid});
    });
    var cag=c.rv.cagnotte!==false, statut=c.rv.fait?'close':units&&ach>=units?'achetee':ach>0?'partielle':!units?'vide':(rvIso(c.rv.quand)||auj)<=auj?'lancer':'prevue';
    var r={c:c,K:K,units:units,ach:ach,achats:achats,lignes:lignes,cag:cag,statut:statut,engage:cag&&!c.rv.fait?rvR2(eng):0};
    T.engage+=r.engage;if(cag)T.nCag++;
    T.liste.push(r);
  });
  T.engage=rvR2(T.engage);
  T.liste.sort(function(a,b){return String(a.c.rv.quand||'').localeCompare(String(b.c.rv.quand||''))||(a.c.rv.t||0)-(b.c.rv.t||0)});
  return T;
}

/* ══ Le plan proposé ══ */
function rvPlanCalc(d,X){
  var R=X.R, L=X.L, Hs=X.Hs, O=X.O, T=X.T, G=Hs.G, H=Hs.H, auj=rvAuj();
  var prudent=!G.assez;
  var res=R.reserve!=null?R.reserve:(prudent?RV_RES_PRUDENT:RV_RES_DEFAUT);
  // La réserve se garde sur toute la cagnotte : des tranches déjà réservées la consomment d'abord, jamais au-delà de ce
  // qui reste libre. Ce qu'on peut engager : le libre, moins la réserve.
  var dispo=rvR2(L.bal+(RV.sim>0?rvR2(RV.sim*R.pct/100):0));
  var libre=rvR2(Math.max(0,dispo-T.engage));
  var P={prudent:prudent,res:res,resChoisie:R.reserve!=null,dispo:dispo,libre:libre,reserve:rvR2(Math.min(libre,dispo*res/100)),E:0,T:R.tranches,choix:[],tranches:[],
    raisons:[],ecartees:[],delai:RV_JOURS_DEFAUT,delaiSur:G.delais.length,debut:auj,k0:0,grp:'',reste:0,total:0,comptes:0,manque:0,moinsCher:null,bloquees:[],engage:T.engage};
  P.E=rvR2(Math.max(0,libre-P.reserve));
  if(G.delais.length>=3&&isFinite(G.delai))P.delai=Math.round(rvClamp(G.delai,5,30));
  // La suite d'un plan récent : la tranche d'après attend le verdict de la dernière, et sa numérotation continue.
  var cag=T.liste.filter(function(o){return o.cag}).sort(function(a,b){return String(b.c.rv.quand||'').localeCompare(String(a.c.rv.quand||''))});
  var dern=cag[0];
  if(dern&&rvIso(dern.c.rv.quand)&&auj<=rvPlus(dern.c.rv.quand,2*P.delai)){
    P.grp=dern.c.rv.grp||'';
    var nums=T.liste.filter(function(o){return o.c.rv.grp===P.grp}).map(function(o){return Number(o.c.rv.t)||0});
    P.k0=Math.max.apply(null,nums.concat([0]));
    var suite=rvPlus(dern.c.rv.quand,P.delai);P.debut=suite>auj?suite:auj;
  }
  // Les firmes : celles qui lui réussissent (classées), les écartées à part ; en base prudente, celles où il a déjà
  // réussi, puis les mieux notées du comparateur qu'il n'a pas écartées.
  var pool=[];
  Object.keys(H).forEach(function(k){var h=H[k];if(h.verdict==='ecarter'){P.ecartees.push(h);return}
    if(!O[k])return;if(!prudent&&(h.verdict==='privilegier'||h.verdict==='neutre'))pool.push(h)});
  P.ecartees.sort(function(a,b){return b.dep-a.dep});
  pool.sort(function(a,b){return b.score-a.score});
  if(!prudent&&pool.length<2)Object.keys(H).forEach(function(k){var h=H[k];if(O[k]&&h.verdict==='peu'&&h.val>=1&&pool.indexOf(h)<0)pool.push(h)});
  if(prudent){
    Object.keys(H).forEach(function(k){var h=H[k];if(O[k]&&h.verdict!=='ecarter'&&(h.val>=1||h.nPay>=1))pool.push(h)});
    pool.sort(function(a,b){return b.score-a.score});
    var notes=[];try{notes=(typeof cpfFirmes==='function'?cpfFirmes():[]).map(function(f){return {f:f,n:typeof cpfNoteFirme==='function'?(cpfNoteFirme(f)||0):0}})}catch(e){}
    // Les firmes qu'il n'a jamais essayées, les mieux notées du comparateur d'abord (une firme déjà essayée sans
    // réussite n'y revient pas).
    notes.filter(function(z){return O[z.f.id]&&!H[z.f.id]})
      .sort(function(a,b){return b.n-a.n||a.f.nom.localeCompare(b.f.nom)}).forEach(function(z){
        pool.push(Object.assign(rvH0(z.f.id,X.F.nomDe(z.f.id,z.f.nom)),{score:.8,cmpNote:z.n}));
      });
  }
  // Le moins cher de tout le catalogue : ce qu'il manque quand la cagnotte ne couvre pas un compte.
  Object.keys(O).forEach(function(k){if(H[k]&&H[k].verdict==='ecarter')return;O[k].forEach(function(x){if(!P.moinsCher||x.prix<P.moinsCher.prix)P.moinsCher=x})});
  // Les plafonds de comptes, lus au comparateur (« 20 PA max », « 5 simultanés »…) : ce que la firme autorise, moins ses
  // comptes en cours chez le trader et ceux déjà réservés dans des tranches.
  var parc=null;try{parc=simParc()}catch(e){}
  var enCoursPlan={};T.liste.forEach(function(o){if(o.c.rv.fait)return;o.lignes.forEach(function(l){enCoursPlan[l.fid]=(enCoursPlan[l.fid]||0)+l.reste})});
  var actifsDe=function(x){return parc?((parc.de(x.nom)||{}).actifs||0):0};
  var capDe=function(x){return x.cmax?x.cmax-actifsDe(x)-(enCoursPlan[x.fid]||0):Infinity};
  // La taille ne descend que si elle ne tient pas dans toute la somme à engager : mieux vaut moins de comptes de la
  // taille qui lui réussit que plus de comptes d'une taille qui ne lui ressemble pas.
  for(var i=0;i<pool.length&&P.choix.length<3;i++){
    var h=pool[i], C=rvChoix(H[h.fid]||null,G,O[h.fid],prudent,P.E>0?P.E:null,capDe);if(!C)continue;
    var cap=capDe(C.x), act=actifsDe(C.x);
    if(cap<=0){P.bloquees.push({h:h,x:C.x,actifs:act,deja:enCoursPlan[h.fid]||0});continue}
    P.choix.push({h:h,x:C.x,rT:C.rT,rF:C.rF,info:C.info,nF:C.nF,cap:cap,actifs:act,deja:enCoursPlan[h.fid]||0,w:Math.max(.05,h.score||1)});
  }
  // Combien de firmes : une seule si la somme est courte ; deux (trois si elle est grande) quand la suivante tient la
  // comparaison (70 % du score de la première au moins).
  if(P.choix.length){
    var c0=P.choix[0], prixMed=rvMediane(P.choix.map(function(c){return c.x.prix}));
    var garde=[c0];
    if(P.E>=3*c0.x.prix&&P.choix[1]&&P.choix[1].w>=.7*c0.w)garde.push(P.choix[1]);
    if(P.E>=10*prixMed&&P.choix[2]&&garde.length===2&&P.choix[2].w>=.7*c0.w)garde.push(P.choix[2]);
    P.choix=garde;
    var sw=P.choix.reduce(function(s,c){return s+c.w},0);P.choix.forEach(function(c){c.part=c.w/sw});
  }
  // Les comptes du plan : chaque firme sa part de la somme (son poids), puis le reste là où il rapproche le plus chaque
  // firme de sa part, puis ce qui tient encore. Plafonds : ceux des firmes, et 3 comptes par tranche en base prudente.
  if(P.choix.length&&P.E>0){
    var Cs=P.choix, n=Cs.map(function(){return 0}), s=0, plafond=prudent?RV_PRUDENT_MAX*P.T:Infinity;
    var tot=function(){return n.reduce(function(a,b){return a+b},0)}, capR=function(j){return Cs[j].cap-n[j]};
    Cs.forEach(function(c,j){var q=Math.floor(P.E*c.part/c.x.prix+1e-9);q=Math.max(0,Math.min(q,c.cap,plafond-tot()));n[j]=q;s+=q*c.x.prix});
    for(;;){
      if(tot()>=plafond)break;
      var best=-1, bi=1e-9;
      Cs.forEach(function(c,j){if(c.x.prix>P.E-s+1e-9||capR(j)<=0)return;var def=c.part*P.E-n[j]*c.x.prix, imp=Math.abs(def)-Math.abs(def-c.x.prix);if(imp>bi){bi=imp;best=j}});
      if(best<0)break;n[best]++;s+=Cs[best].x.prix;
    }
    for(;;){
      if(tot()>=plafond)break;
      var b2=-1;Cs.forEach(function(c,j){if(b2<0&&c.x.prix<=P.E-s+1e-9&&capR(j)>0)b2=j});
      if(b2<0)break;n[b2]++;s+=Cs[b2].x.prix;
    }
    // Les tranches : autant que réglé (pas plus que de comptes), d'un coût proche — le compte le plus cher d'abord, dans
    // la tranche la moins chargée ; la première part maintenant, les suivantes au rythme des verdicts du trader.
    var units=[];Cs.forEach(function(c,j){for(var u=0;u<n[j];u++)units.push(j)});
    var Te=Math.min(P.T,units.length), Tr=[];
    for(var k=0;k<Te;k++)Tr.push({n:Cs.map(function(){return 0}),s:0,c:0});
    units.sort(function(a,b){return Cs[b].x.prix-Cs[a].x.prix||a-b}).forEach(function(j){
      var m=0;for(var k=1;k<Te;k++){var A=Tr[k],B=Tr[m];if(A.s<B.s-.005||(Math.abs(A.s-B.s)<=.005&&A.c<B.c))m=k}
      Tr[m].n[j]++;Tr[m].s+=Cs[j].x.prix;Tr[m].c++;
    });
    // Le coût réel d'une tranche : le tarif de pack quand une ligne compte 5 comptes ou plus (comme le panier). Ce que le
    // pack libère achète d'autres comptes — la firme la plus en retard sur sa part, dans la tranche la moins chargée où
    // le compte tient —, tant que la somme et les plafonds le permettent.
    var cout=function(g){var t=0;Cs.forEach(function(c,j){if(g.n[j])t+=g.n[j]*rvPu(c.x,g.n[j])});return t};
    var coutTot=function(){return Tr.reduce(function(a,g){return a+cout(g)},0)};
    var nDe=function(j){return Tr.reduce(function(a,g){return a+g.n[j]},0)};
    for(var it=0;it<400&&Tr.length;it++){
      var reste=P.E-coutTot(), cand=[];
      Cs.forEach(function(c,j){
        if(nDe(j)>=c.cap)return;
        var g0=null;Tr.forEach(function(g){if(prudent&&g.c>=RV_PRUDENT_MAX)return;var dd=(g.n[j]+1)*rvPu(c.x,g.n[j]+1)-g.n[j]*rvPu(c.x,g.n[j]);
          if(dd<=reste+1e-9&&(!g0||cout(g)<cout(g0)))g0=g});
        if(g0)cand.push({j:j,g:g0,def:c.part*P.E-Tr.reduce(function(a,g){return a+g.n[j]*rvPu(c.x,g.n[j])},0)});
      });
      if(!cand.length)break;
      cand.sort(function(a,b){return b.def-a.def});
      cand[0].g.n[cand[0].j]++;cand[0].g.c++;
    }
    Tr.forEach(function(g){g.s=cout(g)});
    Tr.sort(function(a,b){return b.s-a.s||b.c-a.c}).forEach(function(g,k){
      var lignes=[];Cs.forEach(function(c,j){if(g.n[j]){var u=rvPu(c.x,g.n[j]);lignes.push({x:c.x,n:g.n[j],pu:u,pack:u!==c.x.prix,total:rvR2(g.n[j]*u)})}});
      P.tranches.push({t:P.k0+k+1,quand:k===0?P.debut:rvPlus(P.debut,k*P.delai),lignes:lignes,total:rvR2(g.s),comptes:g.c});
    });
    P.total=rvR2(P.tranches.reduce(function(a,t){return a+t.total},0));P.comptes=P.tranches.reduce(function(a,t){return a+t.comptes},0);
    P.pack=P.tranches.some(function(t){return t.lignes.some(function(l){return l.pack})});
    // la somme paierait encore un compte, mais les plafonds des firmes (ou la base prudente) l'arrêtent
    var resteF=P.E-P.total;
    P.limite=Cs.some(function(c){return c.x.prix<=resteF+1e-9})?(prudent&&P.comptes>=RV_PRUDENT_MAX*Math.max(1,P.tranches.length)?'prudent':'plafond'):'';
  }
  P.reste=rvR2(Math.max(0,P.E-P.total));
  if(!P.tranches.length&&P.moinsCher&&P.E<P.moinsCher.prix)P.manque=rvR2(P.moinsCher.prix-P.E);
  rvRaisons(P,G,H);
  return P;
}
/* Pourquoi ce plan : une phrase par conseil, avec les chiffres qui le fondent (jamais une prédiction). */
function rvRaisons(P,G,H){
  var R=[], vs=function(n){return n+' validé'+(n>1?'s':'')}, ts=function(n){return n+' terminé'+(n>1?'s':'')};
  if(P.prudent)R.push({k:'prudent',t:'Ton historique est encore court ('+rvPl(G.termines,'challenge terminé','challenges terminés')+(G.nPay?', '+rvPl(G.nPay,'payout'):'')+') : base prudente — petites tailles, '+RV_PRUDENT_MAX+' comptes au plus par tranche, coussin de '+rvPc(P.resChoisie?P.res:RV_RES_PRUDENT)+'.'});
  // La taille, une fois pour toutes quand toutes les firmes du plan la partagent.
  var c1=P.choix[0], tailleDite=false;
  if(c1&&c1.info&&(c1.rT==='meilleure'||c1.rT==='habituelle')&&P.choix.every(function(c){return c.x.taille===c1.x.taille&&c.rT===c1.rT})){
    R.push({k:'taille',t:c1.rT==='meilleure'
      ?'Le '+rvK(c1.x.taille)+', ta meilleure taille : '+vs(c1.info.val)+' sur '+ts(c1.info.te)+' ('+rvPc(c1.info.val/c1.info.te*100)+' ; ta moyenne : '+rvPc(G.taux*100)+').'
      :'Le '+rvK(c1.x.taille)+', ta taille habituelle ('+rvPl(c1.info.n,'challenge')+').'});
    tailleDite=true;
  }
  P.choix.forEach(function(c){
    var h=c.h, x=c.x, nom=x.nom, t;
    if(h.verdict==='privilegier'&&h.recu>0&&h.dep>0)t=nom+' : tu y as validé '+h.val+' challenge'+(h.val>1?'s':'')+' sur '+ts(h.termines)+' et reçu '+rvF(h.recu)+' pour '+rvF(h.dep)+' dépensés ('+rvX(h.roi)+').';
    else if(h.verdict==='privilegier'&&h.termines)t=nom+' : '+vs(h.val)+' sur '+ts(h.termines)+', au-dessus de ta moyenne ('+rvPc(G.g*100)+').';
    else if(h.verdict==='privilegier')t=nom+' : '+rvF(h.recu)+' de payouts reçus pour '+rvF(h.dep)+' dépensés.';
    else if(h.verdict==='neutre')t=nom+' : '+rvFaits(h)+' — dans ta moyenne.';
    else if(h.verdict==='peu'&&h.val)t=nom+' : '+vs(h.val)+' sur '+ts(h.termines)+', encore peu d’historique.';
    else if(h.cmpNote)t=nom+' : parmi les mieux notées du comparateur ('+String(h.cmpNote).replace('.',',')+'/10), sans historique chez toi.';
    else t=nom+' : '+(rvFaits(h)||'pas encore d’historique chez toi')+'.';
    var o=[(x.gamme?x.gamme+' ':'')+rvK(x.taille)+' à '+rvF(x.prix)+(x.recur?' par mois':'')];
    if(!tailleDite&&c.info&&c.rT==='meilleure')o.push('ta meilleure taille ('+vs(c.info.val)+' sur '+ts(c.info.te)+')');
    else if(!tailleDite&&c.info&&c.rT==='habituelle')o.push('ta taille habituelle ('+rvPl(c.info.n,'challenge')+')');
    else if(c.rT==='firme'&&c.info)o.push('ta taille chez '+nom+(c.info.val===h.val&&c.info.te===h.termines?'':' ('+vs(c.info.val)+' sur '+ts(c.info.te)+')'));
    else if(c.rT==='p1k')o.push('le meilleur prix pour 1 000 $ de drawdown ('+rvF(rvPar1k(x))+')');
    else if(c.rT==='reduite')o.push('une taille qui tient dans ta cagnotte');
    if(c.rF==='connue')o.push('la formule que tu connais ('+rvPl(c.nF,'compte')+')');
    else if(c.rF==='moins')o.push('la formule la moins chère à cette taille');
    if(x.act>0)o.push('activation de '+rvF(x.act)+' à la validation');
    if(x.prix5>0&&P.tranches.some(function(tr){return tr.lignes.some(function(l){return l.x===x&&l.pack})}))o.push('tarif de pack dès 5 comptes dans une tranche : '+rvF(x.prix5)+' le compte');
    R.push({k:'firme',fid:x.fid,nom:nom,t:t,o:o.join(' · ')+'.'});
  });
  if(P.tranches.length>1)R.push({k:'rythme',t:'En '+P.tranches.length+' tranches plutôt que d’un coup : '+(P.delaiSur>=3
    ?'un challenge rend son verdict en '+P.delai+' jours chez toi (médiane sur '+P.delaiSur+') — chaque tranche attend le verdict de la précédente avant d’engager la suite.'
    :(P.delai===14?'deux semaines':P.delai+' jours')+' entre deux tranches (pas encore assez de verdicts pour lire ton propre rythme), le temps de voir les premiers résultats avant d’engager la suite.')});
  else if(P.tranches.length===1&&P.T>1)R.push({k:'rythme',t:P.comptes===1?'Une seule tranche : ta cagnotte paie un compte pour l’instant.':'Une seule tranche : ses '+P.comptes+' comptes partent ensemble, la somme ne permet pas d’en étaler davantage.'});
  // Les plafonds de comptes (lus au comparateur : chaque firme a sa règle, à vérifier) : ceux des firmes du plan, puis
  // les firmes laissées de côté parce qu'elles sont au plafond.
  var caps=P.choix.filter(function(c){return isFinite(c.cap)&&c.x.cmax}).map(function(c){return c.x.nom+' « '+(c.x.cmaxTxt||c.x.cmax+' comptes')+' », '+(c.actifs+c.deja)+' en cours'});
  if(caps.length||P.bloquees.length){
    var tc='Plafonds de comptes, selon le comparateur (vérifie la règle de chaque firme) : '+(caps.length?caps.join(' ; ')+'.':'');
    if(P.limite==='plafond')tc+=' Ils arrêtent le plan à '+rvPl(P.comptes,'compte')+' : '+rvF(P.reste)+' restent libres pour la suite.';
    R.push({k:'plafond',t:tc.replace(/ : $/,'.'),o:P.bloquees.length?'Laissées de côté, déjà au plafond : '+P.bloquees.map(function(b){return b.x.nom+' (« '+(b.x.cmaxTxt||b.x.cmax+' comptes')+' », '+(b.actifs+b.deja)+' en cours)'}).join(', ')+'.':''});
  }
  if(P.limite==='prudent')R.push({k:'prudent',t:'Base prudente : '+RV_PRUDENT_MAX+' comptes au plus par tranche — '+rvF(P.reste)+' restent libres dans ta cagnotte.'});
  if(P.libre>0&&P.reserve>0){
    var acts=P.choix.filter(function(c){return c.x.act>0}).map(function(c){return rvF(c.x.act)+' chez '+c.x.nom});
    R.push({k:'reserve',t:'Coussin de '+rvPc(P.res)+' ('+rvF(P.reserve)+(P.reste>=1&&!P.limite?', plus '+rvF(P.reste)+' que les prix ne permettent pas d’engager':'')+'), gardé pour '
      +(acts.length?'les activations à la validation ('+acts.join(', ')+'), un reset ou un imprévu':'un reset ou un imprévu')+', sans toucher à ta part.'});
  }
  if(P.ecartees.length)R.push({k:'ecarte',t:(P.ecartees.length>1?'Écartées':'Écartée')+' pour l’instant : '+P.ecartees.slice(0,3).map(function(h){return h.nom+' — '+rvFaits(h)}).join(' ; ')+(P.ecartees.length>3?' ; et '+(P.ecartees.length-3)+' autre'+(P.ecartees.length>4?'s':''):'')+'.'});
  P.raisons=R;
}
/* La phrase du plan, en tête. */
function rvPhrase(P,H){
  if(!P.tranches.length)return '';
  // « ta firme la plus rentable » seulement face à d'autres firmes essayées ; « surtout » seulement s'il y en a plusieurs
  var c=P.choix[0], f=c?c.x.nom:'', top=true, autres=0;
  if(c&&H)Object.keys(H).forEach(function(k){if(H[k].verdict==='aucun'||H[k]===c.h)return;autres++;if(H[k].score>c.h.score+1e-9)top=false});
  return 'Engage '+rvF(P.total)+' en '+rvPl(P.tranches.length,'tranche')+' : '+rvPl(P.comptes,'compte')
    +(f?(P.choix.length>1?', surtout chez ':', chez ')+f+(c.h.verdict==='privilegier'&&top&&autres?', ta firme la plus rentable':''):'')+'. '
    +(P.limite&&P.reste>=1?'Garde '+rvF(P.reserve)+' de côté ; '+rvF(P.reste)+' restent libres.':'Garde '+rvF(rvR2(P.reserve+P.reste))+' de côté.');
}

/* ══ Tout ce que la partie lit, une fois par rendu ══ */
function rvCalc(D){
  if(D&&D._rv)return D._rv;
  var d=D&&D.data?D.data:ensureSimShape(ensureAccountingShape(getUserData()||{}));
  var R=rvReglages(d), F=rvFirmes(d);
  var X={d:d,R:R,F:F};
  X.L=rvLivre(d,R);X.Hs=rvHisto(d,F);X.O=rvOptions(d,F);X.T=rvTranchesCalc(d,F);X.P=rvPlanCalc(d,X);
  X.reel=X.L.recu>0?X.L.dep/X.L.recu*100:null;
  // ce que la cagnotte couvre vraiment de chaque tranche réservée (« Qui le paie », « Tous tes cycles ») : elle les paie dans
  // l'ordre des tranches, la plus proche d'abord ; ce qu'elle ne couvre pas (à sec, déjà réservée, pas encore de payout)
  // sortira de ta poche. La somme des parts couvertes fait min(disponible, réservé).
  var bal=X.L.bal;X.T.liste.forEach(function(o){var c=rvR2(Math.max(0,Math.min(o.engage,bal)));o.couvert=c;o.poche=rvR2(o.engage-c);bal=rvR2(bal-c)});
  if(D)D._rv=X;
  return X;
}

/* ══ Le dessin ══ */
var RV_IC={
  cagnotte:'<path d="M5 9.5h14l-1.2 9a2 2 0 0 1-2 1.7H8.2a2 2 0 0 1-2-1.7z"/><path d="M8.5 9.5V8a3.5 3.5 0 0 1 7 0v1.5"/><path d="M12 13v3.5"/>',
  livre:'<path d="M5 4.5h10.5A3.5 3.5 0 0 1 19 8v11.5H8.5A3.5 3.5 0 0 1 5 16z"/><path d="M5 16a3.5 3.5 0 0 1 3.5-3.5H19M9 8h6"/>',
  plan:'<path d="M4 18.5l5-5 3.5 3.5L20 9.5"/><path d="M15 9.5h5v5"/>',
  tranches:'<rect x="3.5" y="5" width="4.5" height="14" rx="1.5"/><rect x="9.75" y="8" width="4.5" height="11" rx="1.5"/><rect x="16" y="11" width="4.5" height="8" rx="1.5"/>',
  scinder:'<path d="M12 4v16"/><path d="M8 8l-4 4 4 4M16 8l4 4-4 4"/>',
  fusionner:'<path d="M4 6l6 6-6 6M20 6l-6 6 6 6"/>',
  permet:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v9M9.5 10a2.5 2 0 0 1 2.5-1.5c1.5 0 2.5.7 2.5 1.8 0 2.6-5 1.4-5 4 0 1.1 1 1.9 2.5 1.9a2.5 2 0 0 0 2.5-1.5"/>',
  retour:'<path d="M9 7L4.5 11.5 9 16"/><path d="M5 11.5h9a5 5 0 0 1 0 10h-2"/>',
  ok:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  sim:'<path d="M4 19.5h16M7 16V9M12 16V5M17 16v-4"/>',
  zero:'<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v4h4"/>',
  fermer:'<path d="M6 6l12 12M18 6L6 18"/>',
  compta:'<rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8 7.5h8M8 12h2M12 12h4M8 16h2M12 16h4"/>',
  clore:'<circle cx="12" cy="12" r="8.5"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/>',
  ouvrir:'<path d="M14 5h5v5M19 5l-8 8"/><path d="M18 14v4a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h4"/>',
  chevron:'<path d="M6 9l6 6 6-6"/>',
  chiffres:'<path d="M5 20V13M10 20V8M15 20v-5M20 20V5"/>',
  reglages:'<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>'
};
/* Les symboles façon SF Symbols (outils/apple/symboles.js, JD_SF) : chaque icône de la partie a le sien, posé comme ceux des
   autres modules (apple-icones.js : un svg intérieur à 88 % de la case) ; les icônes prises à cycles.js (CY2_IC) y sont
   déjà passées. Sans le jeu, le tracé au trait d'autrefois (RV_IC, ou son équivalent RV_ALIAS dans CY2_IC). */
var RV_SF={cagnotte:'tray_arrow_down',livre:'book',plan:'lightbulb',tranches:'square_stack_3d_up',scinder:'divide',fusionner:'layers',
  permet:'money_dollar_circle',retour:'arrow_counterclockwise',ok:'checkmark',sim:'wand_stars',zero:'arrow_2_circlepath',fermer:'xmark',
  compta:'square_list',clore:'checkmark_circle',ouvrir:'arrow_up_right',chevron:'chevron_down',payout:'arrow_down_circle',reserve:'lock',
  toi:'person_crop_circle',rythme:'speedometer',alerte:'exclamationmark_triangle',chiffres:'chart_bar',reglages:'slider_horizontal_3'};
var RV_ALIAS={payout:'recu',reserve:'tranches',toi:'plan',rythme:'balance',alerte:'remise'};
function rvSF(n){return typeof JD_SF==='object'&&JD_SF&&JD_SF[n]?JD_SF[n]:''}
function rvIco(k,cls){
  var c='cy2-ic'+(cls?' '+cls:''), d=RV_SF[k]?rvSF(RV_SF[k]):'';
  if(d)return '<svg class="'+c+'" viewBox="0 0 24 24" aria-hidden="true"><svg class="jd-sfi" x="1.44" y="1.44" width="21.12" height="21.12" style="width:21.12px;height:21.12px" viewBox="0 0 56 56"><path class="jd-sfp" d="'+d+'"/></svg></svg>';
  var a=RV_ALIAS[k]||k;
  return '<svg class="'+c+'" viewBox="0 0 24 24" aria-hidden="true">'+(RV_IC[a]||(typeof CY2_IC!=='undefined'&&CY2_IC[a])||'')+'</svg>';
}
/* Un symbole posé dans le texte (une raison du plan, un état) : le symbole seul, à la couleur du texte. */
function rvSym(n,cls){var d=rvSF(n);return d?'<svg class="rv-sym'+(cls?' '+cls:'')+'" viewBox="0 0 56 56" aria-hidden="true" focusable="false"><path class="jd-sfp" d="'+d+'"/></svg>':''}
/* La page de calendrier d'Apple (.ap-date, apple.css) : le mois, le jour, le jour de la semaine. */
function rvDateTuile(iso){
  var t=rvT(rvIso(iso)||rvAuj());if(isNaN(t))return '';var d=new Date(t);
  var m=d.toLocaleDateString('fr-FR',{month:'short',timeZone:'UTC'}).replace('.',''), w=d.toLocaleDateString('fr-FR',{weekday:'short',timeZone:'UTC'}).replace('.','');
  return '<span class="ap-date rv-date" aria-hidden="true"><i>'+rvE(m)+'</i><b>'+d.getUTCDate()+'</b><em>'+rvE(w)+'</em></span>';
}
function rvLogo(nom){return typeof cy2LogoNom==='function'?cy2LogoNom(nom,'cy2-lg'):''}
function rvTeinte(nom){return typeof cy2Teinte==='function'?cy2Teinte(nom):''}
function rvE(s){return cy2E(s)}
function rvJs(s){return cy2Js(s)}
/* Un sélecteur segmenté de la maison (piste grise, pouce gris d'Apple), aria radiogroup. */
function rvSeg(lab,vals,cur,fn,cle,fmt){
  return '<div class="rv-seg" role="radiogroup" aria-label="'+rvE(lab)+'">'+vals.map(function(v){var on=v===cur;
    return '<button type="button" role="radio" aria-checked="'+on+'" class="'+(on?'on':'')+'" tabindex="'+(on?0:-1)+'" onclick="'+fn+'('+v+')" data-cy="'+cle+':'+v+'">'+(fmt?fmt(v):v)+'</button>'}).join('')+'</div>';
}

/* ── Le pupitre de la cagnotte ── */
function rvSalleHTML(X){
  var R=X.R, L=X.L, d=X.d, vide=!L.premier, P=X.P;
  var dep=vide?'elle naît à ton premier payout'
    :(L.depart>L.premier?'repartie de zéro le '+rvDateC(L.depart):'depuis ton premier payout, le '+rvDateC(L.premier))+' · '+rvPl(L.nPay,'payout');
  var tete='<header class="rv-s-tete">'
    +'<div class="rv-s-tt"><span class="rv-s-lab">Réinvestir tes payouts</span>'
    +'<h2 class="rv-s-h" id="rv-t">Ta cagnotte</h2><span class="rv-s-dep">'+rvE(dep)+'</span></div>'
    +(vide?'':'<button type="button" class="cy2-b2 rv-livre-b" aria-expanded="'+RV.livre+'" aria-controls="rv-livre" onclick="rvLivreBascule()" data-cy="rv:livre">'+rvIco('livre')+'<span>Le grand livre</span><em>'+L.ev.length+'</em></button>')
  +'</header>';
  var part=rvPartHTML(X);
  if(vide){
    var pas=[['cagnotte','Choisis ta part','la part de chaque payout qui repart en comptes — 30 % par défaut.'],
      ['permet','Tes payouts la remplissent','chaque payout reçu y verse sa part, chaque achat de compte y puise.'],
      ['plan','Le plan se compose seul','sur ce qui marche pour toi, en tranches étalées dans le temps.']];
    return '<section class="rv-salle t-vide cpx-rv" id="rv-salle" data-casse="non" aria-labelledby="rv-t">'+tete
      +'<div class="rv-s-haut vide"><div class="rv-s-g">'
        +'<b class="rv-s-titre">Ta cagnotte se remplira à ton premier payout</b>'
        +'<span class="rv-s-sous">Décide dès maintenant quelle part de chaque payout repart en comptes : le reste est pour toi. Avec un payout simulé, le plan proposé te montre déjà ce qu’elle paierait.</span>'
        +part+'</div>'
        +'<div class="rv-s-d"><div class="cy2-pas rv-pas">'+pas.map(function(e,i){return '<div class="cy2-pa" style="--k:'+i+'"><span class="cy2-pa-i">'+rvIco(e[0])+'</span><b>'+e[1]+'</b><em>'+e[2]+'</em></div>'}).join('')+'</div></div>'
      +'</div></section>';
  }
  var eng=X.T.engage, libre=rvR2(Math.max(0,L.bal-eng));
  var barre=eng>0
    ?'<div class="rv-eng"><span class="rv-eng-b" aria-hidden="true">'
        +(eng>0?'<i class="e" style="flex:'+Math.max(.04,Math.min(eng,L.bal||eng)/Math.max(L.bal,eng)).toFixed(3)+'"></i>':'')
        +(libre>0?'<i class="l" style="flex:'+Math.max(.04,libre/Math.max(L.bal,eng)).toFixed(3)+'"></i>':'')
        +(eng>L.bal?'<i class="x" style="flex:'+Math.max(.04,(eng-L.bal)/eng).toFixed(3)+'"></i>':'')+'</span>'
      +'<em>'+(eng>0?'<b>'+rvF(eng)+'</b> réservés pour tes tranches · ':'')+'<b>'+rvF(libre)+'</b> libres'+(eng>L.bal?' · <b class="rv-co">'+rvF(eng-L.bal)+'</b> de plus que la cagnotte':'')+'</em></div>'
    :'';
  // la forme simplifiée : comment le chiffre se fait (mis de côté − payé), « tout est libre » et l'avance de ta poche passent
  // dans la bulle du chiffre — les instruments du bas les redisent — et restent lus par un lecteur d'écran (.cy2-sr)
  var libreT='Aucune tranche ne la réserve pour l’instant : tout est libre pour le plan proposé.', pocheT='Et '+rvF(L.poche)+' avancés par ta part, quand la cagnotte était vide.';
  var tipD='Mis de côté '+rvF(L.mis)+' − payé par la cagnotte '+rvF(L.parC)+'.'+(barre?'':' '+libreT)+(L.poche>=1?' '+pocheT:'');
  var g='<div class="rv-s-g">'
    +'<span class="rv-k-lab">Disponible pour tes prochains cycles</span>'
    +'<b class="rv-dispo cy2-tt" data-v="'+L.bal.toFixed(2)+'" data-tip="'+rvE(tipD)+'">'+rvF(L.bal)+'</b>'
    +'<span class="rv-eur">≈ '+rvEur(L.bal,d)+'</span>'
    +'<p class="rv-form cy2-sr"><span>Mis de côté <b>'+rvF(L.mis)+'</b></span><i aria-hidden="true">−</i><span>payé par la cagnotte <b>'+rvF(L.parC)+'</b></span></p>'
    +(barre||'<p class="rv-libre cy2-sr">'+libreT+'</p>')
    +(L.poche>=1?'<p class="rv-poche cy2-sr">Et <b>'+rvF(L.poche)+'</b> avancés par ta part, quand la cagnotte était vide.</p>':'')
    +part
  +'</div>';
  // Payout par payout et les six chiffres : deux lignes repliables, fermées par défaut (gardées sur l'appareil)
  var po=rvPayoutsHTML(X), nP=L.ev.filter(function(x){return x.k==='p'}).length, nPerso=Object.keys(R.par).length;
  var oPo=!!RV.po, oKs=!!RV.ks;RV.vu.po=oPo;RV.vu.ks=oKs;
  var dis=(po?rvDisHTML({cle:'po',ctrl:'rv-po-c',ico:rvIco('payout'),titre:'Payout par payout',
        em:rvE(rvPl(nP,'payout')+' · '+(nPerso?rvPl(nPerso,'part réglée','parts réglées')+' à la main':'part globale')),
        tip:'Un clic sur la part la règle pour ce payout seul',ouvert:oPo,cls:'plat'})
      +'<div class="rv-dis-c rv-po-c" id="rv-po-c" role="region" aria-labelledby="rv-po-c-b"'+(oPo?'':' hidden')+'>'+po+'</div>':'')
    +rvDisHTML({cle:'ks',ctrl:'rv-ks-c',ico:rvIco('chiffres'),titre:'Les chiffres',em:rvE(rvF(L.recu)+' reçus · '+rvF(rvR2(L.recu-L.mis))+' pour toi'),ouvert:oKs,cls:'plat'})
    +'<div class="rv-dis-c rv-ks-c" id="rv-ks-c" role="region" aria-labelledby="rv-ks-c-b"'+(oKs?'':' hidden')+'>'+rvKsHTML(X)+'</div>';
  return '<section class="rv-salle cpx-rv" id="rv-salle" data-casse="non" aria-labelledby="rv-t">'+tete
    +'<div class="rv-s-haut">'+g+'<div class="rv-s-d">'+rvGrapheHTML(X)+'</div></div>'
    +dis
  +'</section>';
}
/* Une ligne repliable de la partie (le bouton de cycles.js : cy2DisHTML), son geste rvDis. */
function rvDisHTML(o){
  if(typeof cy2DisHTML!=='function')return '';
  return cy2DisHTML({cy:'rv:'+(o.cle==='outils'?'outils':'dis:'+o.cle),ctrl:o.ctrl,cls:o.cls||'',ico:o.ico,titre:o.titre,em:o.em,tip:o.tip||'',
    ouvert:o.ouvert,clic:"rvDis('"+o.cle+"')",apres:o.apres||''});
}
/* Ton rythme réel, en une phrase : la part de tes payouts que tes achats ont prise, face à ta part. */
function rvReelTxt(X){
  if(X.reel==null)return '';
  var r=Math.round(rvClamp(X.reel,0,100)), v=X.R.pct;
  return 'Ton rythme réel : tes achats ont pris '+r+'\u00A0% de tes payouts'+(r>v+2?' — plus que ta part : le reste est venu de ta poche.':r<v-2?' — moins que ta part : la cagnotte grossit.':'.');
}
/* La part réinvestie : le curseur maison, − / +, les choix rapides, ce que ça donne sur un payout. */
function rvPartHTML(X){
  var R=X.R, L=X.L, v=R.pct, ref=L.nPay?rvR2(L.recu/L.nPay):1000, reel=X.reel;
  var r=reel!=null?Math.round(rvClamp(reel,0,100)):null;
  var exT='Sur '+(L.nPay?'ton payout moyen de ':'un payout de ')+rvF(ref)+' : '+rvF(ref*v/100)+' repartent en comptes, '+rvF(ref-ref*v/100)+' restent pour toi.';
  return '<div class="rv-part" role="group" aria-labelledby="rv-part-t">'
    +'<div class="rv-part-t"><b id="rv-part-t" class="cy2-tt" data-tip="'+rvE(exT)+'">Part de chaque payout réinvestie</b>'+(R.pctChoisi?'':'<em class="rv-defaut">part par défaut</em>')+'</div>'
    +'<div class="rv-part-c">'
      +'<div class="cy2-q rv-q" role="group" aria-label="Ajuster la part">'
        +'<button type="button" class="m" aria-label="5 % de moins" onclick="rvPart('+Math.max(0,v-5)+')"'+(v>0?'':' disabled')+' data-cy="rv:pm">'+rvIco('moins')+'</button></div>'
      +'<div class="rv-sl" role="slider" tabindex="0" aria-labelledby="rv-part-t" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+v+'" aria-valuetext="'+v+' % de chaque payout" data-cy="rv:sl" style="--p:'+v+'%">'
        +'<span class="rv-sl-p" aria-hidden="true"><i class="rv-sl-f"></i>'
          +(r!=null?'<i class="rv-sl-r" style="left:'+r+'%" data-tip="Ton rythme réel : '+r+' % de tes payouts sont repartis en comptes"></i>':'')
          +'<i class="rv-sl-o"></i></span></div>'
      +'<div class="cy2-q rv-q" role="group" aria-label="Ajuster la part">'
        +'<button type="button" class="p" aria-label="5 % de plus" onclick="rvPart('+Math.min(100,v+5)+')"'+(v<100?'':' disabled')+' data-cy="rv:pp">'+rvIco('plus')+'</button></div>'
      +'<b class="rv-part-v">'+v+'\u00A0%</b>'
    +'</div>'
    +'<div class="rv-chips" role="group" aria-label="Choix rapides">'+[20,30,50,75,100].map(function(c){
      return '<button type="button" class="'+(c===v?'on':'')+'" aria-pressed="'+(c===v)+'" onclick="rvPart('+c+')" data-cy="rv:pc:'+c+'">'+c+'\u00A0%</button>'}).join('')+'</div>'
    +'<p class="rv-part-d cy2-sr">Sur '+(L.nPay?'ton payout moyen de ':'un payout de ')+'<b>'+rvF(ref)+'</b> : <b>'+rvF(ref*v/100)+'</b> repartent en comptes, <b class="rv-cv">'+rvF(ref-ref*v/100)+'</b> restent pour toi.</p>'
    +(r!=null?'<p class="rv-reel cy2-sr">'+rvReelTxt(X)+'</p>':'')
  +'</div>';
}
/* Le grand livre en images : mois par mois, les payouts (ta part en vert — un gain —, la part mise de côté en gris), les
   dépenses de prop firm en rouge sous l'axe, la cagnotte en trait gris clair, façon Bourse (sans aire ni point au bout).
   Couleurs pleines, jamais de dégradé ni de transparence. */
function rvGrapheHTML(X){
  var S=rvSerie(X.L), hautM=0, basM=0;
  S.forEach(function(m){hautM=Math.max(hautM,m.recu,m.bal);basM=Math.max(basM,m.dep)});
  if(!(hautM>0))hautM=1;
  var tot=hautM+(basM>0?basM:hautM*.18), hH=hautM/tot*100;   // la part de la hauteur au-dessus de l'axe
  var N=S.length, pts=[];
  var cols=S.map(function(m,i){
    var up=m.recu/tot*100, mis=m.mis/tot*100, dn=m.dep/tot*100, cx=(i+.5)/N*100, y=(hautM-m.bal)/tot*100;
    if(!m.avant)pts.push([cx,y]);
    var tip=rvMoisL(m.k)+(m.avant?' · avant ta cagnotte':' · reçu '+rvF(m.recu)+' · mis de côté '+rvF(m.mis)+' · dépensé en comptes '+rvF(m.dep)+' · cagnotte '+rvF(m.bal));
    return '<div class="rv-ch-c'+(m.avant?' avant':'')+(m.k===rvAuj().slice(0,7)?' auj':'')+'" data-tip="'+rvE(tip)+'" style="--k:'+i+'">'
      +(up>0?'<span class="rv-ch-u" style="bottom:'+(100-hH).toFixed(2)+'%;height:'+up.toFixed(2)+'%"><i class="toi" style="flex:'+Math.max(0,m.recu-m.mis).toFixed(2)+'"></i><i class="mis" style="flex:'+Math.max(0,m.mis).toFixed(2)+'"></i></span>':'')
      +(dn>0?'<span class="rv-ch-d" style="top:'+hH.toFixed(2)+'%;height:'+dn.toFixed(2)+'%"></span>':'')
    +'</div>';
  }).join('');
  var dP=pts.map(function(p,i){return (i?'L':'M')+p[0].toFixed(2)+' '+p[1].toFixed(2)}).join(' ');
  var path=pts.length>1?'<svg class="rv-ch-l" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="sous" d="'+dP+'" vector-effect="non-scaling-stroke"/><path class="tr" d="'+dP+'" vector-effect="non-scaling-stroke"/></svg>':'';
  var mois=S.map(function(m){return '<span'+(m.k===rvAuj().slice(0,7)?' class="auj"':'')+'>'+rvE(rvMoisC(m.k))+'</span>'}).join('');
  var resume='De '+rvMoisL(S[0].k)+' à '+rvMoisL(S[N-1].k)+' : '+rvF(S.reduce(function(a,m){return a+m.recu},0))+' reçus, '+rvF(S.reduce(function(a,m){return a+m.mis},0))+' mis de côté, '
    +rvF(S.reduce(function(a,m){return a+m.dep},0))+' dépensés en comptes ; la cagnotte finit à '+rvF(S[N-1].bal)+'.';
  return '<div class="rv-ch" data-carre>'
    +'<span class="cy2-lab">Le grand livre, mois par mois<em>'+rvPl(N,'mois','mois')+'</em></span>'
    +'<div class="rv-ch-z" role="img" aria-label="'+rvE(resume)+'">'
      +'<i class="rv-ch-0" style="top:'+hH.toFixed(2)+'%" aria-hidden="true"></i>'
      +'<div class="rv-ch-cs">'+cols+'</div>'+path
    +'</div>'
    +'<div class="rv-ch-m" aria-hidden="true">'+mois+'</div>'
    +'<div class="rv-ch-lg" aria-hidden="true"><span><i class="toi"></i>Pour toi</span><span><i class="mis"></i>Mis de côté</span><span><i class="dep"></i>Dépensé en comptes</span><span><i class="bal"></i>La cagnotte</span></div>'
  +'</div>';
}
/* Payout par payout : les derniers payouts en cartes ; un clic sur la part retourne la carte pour la régler. */
function rvPayoutsHTML(X){
  var L=X.L, R=X.R, P=L.ev.filter(function(x){return x.k==='p'}).slice(-12).reverse();
  if(!P.length)return '';
  var cartes=P.map(function(x,i){
    var nom=String(x.r.propfirm||'').trim()||'Payout', tl=rvTeinte(nom), cle='rv:po:'+(x.id||x.i);
    if(RV.flip&&RV.flip===x.id){
      return '<div class="rv-pc dos" style="'+tl+';--k:'+i+'" role="listitem" aria-label="'+rvE('Part du payout de '+rvF(x.m)+' du '+rvDateC(x.d))+'">'
        +'<div class="rv-pc-dt"><b>Part de ce payout</b><button type="button" class="rv-pc-x" aria-label="Fermer" onclick="rvFlip(\'\')" data-cy="'+rvE(cle)+':x">'+rvIco('fermer')+'</button></div>'
        +'<div class="rv-pc-ch" role="radiogroup" aria-label="Part réinvestie">'+[0,25,50,75,100].map(function(v){var on=x.perso&&x.pct===v;
          return '<button type="button" role="radio" aria-checked="'+on+'" class="'+(on?'on':'')+'" onclick="rvPartPayout(\''+rvJs(x.id)+'\','+v+')" data-cy="'+rvE(cle)+':'+v+'">'+v+'\u00A0%</button>'}).join('')+'</div>'
        +'<div class="rv-pc-st"><div class="cy2-q petit" role="group" aria-label="Ajuster">'
          +'<button type="button" class="m" aria-label="5 % de moins" onclick="rvPartPayout(\''+rvJs(x.id)+'\','+Math.max(0,x.pct-5)+')"'+(x.pct>0?'':' disabled')+' data-cy="'+rvE(cle)+':m">'+rvIco('moins')+'</button>'
          +'<b>'+x.pct+'\u00A0%</b>'
          +'<button type="button" class="p" aria-label="5 % de plus" onclick="rvPartPayout(\''+rvJs(x.id)+'\','+Math.min(100,x.pct+5)+')"'+(x.pct<100?'':' disabled')+' data-cy="'+rvE(cle)+':p">'+rvIco('plus')+'</button></div>'
          +'<em>→ <b>'+rvF(x.part)+'</b></em></div>'
        +(x.perso?'<button type="button" class="rv-pc-g" onclick="rvPartPayout(\''+rvJs(x.id)+'\',null)" data-cy="'+rvE(cle)+':g">'+rvIco('retour')+'<span>Part globale ('+R.pct+'\u00A0%)</span></button>':'<span class="rv-pc-gx">Suit la part globale</span>')
      +'</div>';
    }
    var w=x.m>0?x.part/x.m*100:0;
    return '<div class="rv-pc'+(x.perso?' perso':'')+'" style="'+tl+';--k:'+i+'" role="listitem">'
      +'<div class="rv-pc-h"><span class="rv-pc-lg">'+rvLogo(nom)+'</span><span class="rv-pc-n"><b>'+rvE(nom)+'</b><em>'+rvDateC(x.d)+(x.r.account?' · '+rvE(x.r.account):'')+'</em></span></div>'
      +'<b class="rv-pc-m">'+rvF(x.m)+'</b>'
      +'<span class="rv-pc-b" aria-hidden="true"><i class="mis" style="flex:'+w.toFixed(1)+'"></i><i class="toi" style="flex:'+(100-w).toFixed(1)+'"></i></span>'
      +'<div class="rv-pc-r"><span><b>'+rvF(x.part)+'</b> à la cagnotte</span><span><b class="rv-cv">'+rvF(x.toi)+'</b> pour toi</span></div>'
      +(x.id?'<button type="button" class="rv-pc-pt" aria-label="'+rvE('Régler la part de ce payout : '+x.pct+' %'+(x.perso?' (réglée à la main)':' (part globale)'))+'" onclick="rvFlip(\''+rvJs(x.id)+'\')" data-cy="'+rvE(cle)+'">'
        +'<b>'+x.pct+'\u00A0%</b><span>'+(x.perso?'réglée à la main':'part globale')+'</span>'+rvIco('crayon')+'</button>':'')
    +'</div>';
  }).join('');
  // son titre est la ligne repliable « Payout par payout » (le nombre de payouts et de parts réglées à la main ; la consigne
  // dans sa bulle et pour un lecteur d'écran)
  return '<div class="rv-po">'
    +'<div class="rv-po-l" role="list" aria-label="Payout par payout">'+cartes+'</div>'
  +'</div>';
}
function rvKHTML(cls,ico,lab,val,sub,viz,tip){
  return '<div class="rv-k'+(cls?' '+cls:'')+(tip?' cy2-tt':'')+'"'+(tip?' data-tip="'+rvE(tip)+'"':'')+'><span class="cy2-k-h"><i class="cy2-k-i">'+rvIco(ico)+'</i>'+lab+'</span><b>'+val+'</b>'+(sub?'<small>'+sub+'</small>':'')+(viz||'')+'</div>';
}
function rvKsHTML(X){
  var L=X.L, T=X.T, R=X.R, moy=L.recu>0?L.mis/L.recu*100:R.pct, r=X.reel;
  var nT=T.liste.filter(function(o){return o.cag&&!o.c.rv.fait&&o.engage>0}).length;
  var jauge=r!=null?'<span class="rv-k-j" aria-hidden="true"><i style="--l:'+rvClamp(r,0,100).toFixed(1)+'%"></i><u style="left:'+R.pct+'%"></u></span>':'';
  return '<div class="rv-ks" data-carre>'
    +rvKHTML('','payout','Payouts reçus',rvF(L.recu),rvPl(L.nPay,'payout'))
    +rvKHTML('','cagnotte','Mis de côté',rvF(L.mis),rvPc(moy)+' en moyenne')
    +rvKHTML('','panier','Payé par la cagnotte',rvF(L.parC),rvPl(L.nDep,'dépense')+(L.poche>=1?' · '+rvF(L.poche)+' de ta poche':''))
    +rvKHTML(T.engage>0?'':'z','reserve','Réservé',T.engage>0?rvF(T.engage):'—',nT?rvPl(nT,'tranche')+' à acheter':'aucune tranche en attente')
    +rvKHTML('v','toi','Pour toi',rvF(rvR2(L.recu-L.mis)),rvPc(100-moy)+' de tes payouts')
    +rvKHTML(r!=null?'':'z','rythme','Tes achats',r!=null?rvPc(r):'—',r!=null?'de tes payouts':'pas encore de payout',jauge,rvReelTxt(X))
  +'</div>';
}

/* ── Le grand livre, mouvement par mouvement ── */
function rvLivreHTML(X){
  if(!RV.livre||!X.L.premier)return '';
  var L=X.L, ev=L.ev.slice().reverse(), vis=ev.slice(0,RV.livreN);
  var lignes=vis.map(function(x){
    var nom=String(x.r.propfirm||'').trim(), quoi, mont, cag, cls='';
    if(x.k==='p'){
      quoi='<b>Payout reçu</b><em>'+rvE([nom,x.r.account].filter(Boolean).join(' · ')||'—')+'</em>';
      mont='<span class="rv-cv">+'+rvF(x.m)+'</span>';
      cag='<b>+'+rvF(x.part)+'</b><em>'+x.pct+'\u00A0%'+(x.perso?' · réglée à la main':'')+'</em>';cls='p';
    }else if(x.compte){
      quoi='<b>'+RV_NAT[x.nat]+'</b><em>'+rvE([nom,x.r.account||x.r.comment].filter(Boolean).join(' · ')||'—')+'</em>';
      mont='<span class="rv-cr">−'+rvF(x.m)+'</span>';
      cag=(x.deC>0?'<b>−'+rvF(x.deC)+'</b>':'<b class="rv-cm">—</b>')+(x.deP>=.01?'<em>'+rvF(x.deP)+' de ta poche</em>':'<em>payé par la cagnotte</em>');cls='d';
    }else{
      quoi='<b>'+RV_NAT[x.nat]+'</b><em>'+rvE([nom,x.r.comment].filter(Boolean).join(' · ')||'—')+'</em>';
      mont='<span class="rv-cm">'+rvF(x.nat==='solde'?x.orig:x.m)+'</span>';
      cag='<b class="rv-cm">—</b><em>'+(x.nat==='solde'?'payé avec le solde d’un financé':'hors cagnotte')+'</em>';cls='h';
    }
    return '<li class="rv-lv-r '+cls+'" style="'+rvTeinte(nom||'?')+'">'
      +'<span class="rv-lv-d">'+rvDateC(x.d)+'</span>'
      +'<span class="rv-lv-lg">'+(nom?rvLogo(nom):'')+'</span>'
      +'<span class="rv-lv-q">'+quoi+'</span>'
      +'<span class="rv-lv-m">'+mont+'</span>'
      +'<span class="rv-lv-c">'+cag+'</span>'
      +'<span class="rv-lv-s"><b>'+rvF(x.bal)+'</b><em>dans la cagnotte</em></span></li>';
  }).join('');
  return '<section class="rv-pl rv-livre" id="rv-livre" data-casse="non" aria-labelledby="rv-livre-t">'
    +'<header class="cy2-st"><span class="cy2-st-i">'+rvIco('livre')+'</span>'
      +(function(){var t='Chaque payout y verse sa part ; chaque achat de compte, reset, activation ou abonnement y puise. Le plus récent d’abord.'
          +(L.horsN?' Plateformes, données et achats payés avec le solde d’un financé restent hors cagnotte.':'');
        return '<div class="cy2-st-t"><h2 id="rv-livre-t" class="cy2-tt" data-tip="'+rvE(t)+'">Le grand livre de ta cagnotte</h2><em class="cy2-sr">'+t+'</em></div>'})()
      +'<span class="rv-livre-a">'
        +(X.R.depuis?'<button type="button" class="cy2-b2" onclick="rvDepuis(\'\')" data-cy="rv:depuis:tout">'+rvIco('retour')+'<span>Reprendre tout l’historique</span></button>'
          :'<button type="button" class="cy2-b2" onclick="rvDepuis(\'auj\')" data-cy="rv:depuis:auj">'+rvIco('zero')+'<span>Repartir de zéro</span></button>')
        +'<button type="button" class="cyc-ic rv-x" aria-label="Fermer le grand livre" onclick="rvLivreBascule()" data-cy="rv:livre:x">'+rvIco('fermer')+'</button></span>'
    +'</header>'
    +'<div class="rv-lv-th" aria-hidden="true"><span>Date</span><span></span><span>Mouvement</span><span>Montant</span><span>Cagnotte</span><span>Solde</span></div>'
    +'<ol class="rv-lv">'+lignes+'</ol>'
    +(ev.length>vis.length?'<div class="rv-lv-plus"><button type="button" class="cy2-b2" onclick="rvLivrePlus()" data-cy="rv:livre:plus"><span>Voir les '+rvPl(ev.length-vis.length,'mouvement')+' plus anciens</span></button></div>':'')
  +'</section>';
}

/* ── Ce que tes payouts te permettent ── */
function rvPermHTML(X){
  var P=X.P, H=X.Hs.H, O=X.O, E=P.E;
  var ordre={privilegier:0,neutre:1,peu:2,ecarter:3};
  var L=Object.keys(H).map(function(k){return H[k]}).filter(function(h){return h.verdict!=='aucun'})
    .sort(function(a,b){return ordre[a.verdict]-ordre[b.verdict]||b.score-a.score||a.nom.localeCompare(b.nom)});
  var bloq={};(P.bloquees||[]).forEach(function(b){bloq[b.x.fid]=1});
  var ligne=function(h,i,cmp){
    var C=O[h.fid]?rvChoix(h,X.Hs.G,O[h.fid],P.prudent,null):null, x=C&&C.x, n=x?rvCombien(x,E):0;
    var v=cmp?'cmp':h.verdict, lab=cmp?'Jamais essayée':RV_VERDICT[h.verdict], ecarte=h.verdict==='ecarter'&&!cmp;
    var faits=cmp?(h.cmpNote?'Note du comparateur : '+String(h.cmpNote).replace('.',',')+'/10 · ':'')+'aucun compte chez elle':rvFaits(h)||'—';
    var opt=x?(x.gamme?x.gamme+' ':'')+rvK(x.taille)+' à '+rvF(x.prix)+(x.recur?' par mois':''):'';
    // ×N : ce que paierait toute la somme chez cette firme (« possibles ») ; le plan, lui, répartit ses comptes — dit dans la bulle
    var tipX=n?'Avec '+rvF(E)+' à engager, ta cagnotte paierait '+rvPl(n,'compte')+' '+(x.gamme?x.gamme+' ':'')+rvK(x.taille)+' chez '+h.nom+' ; le plan, lui, répartit tes comptes entre tes meilleures firmes.'
      :'Ta cagnotte libre ne couvre pas encore ce compte';
    return '<div class="rv-pf v-'+v+'" style="'+rvTeinte(h.nom)+';--k:'+i+'">'
      +'<span class="rv-pf-lg">'+rvLogo(h.nom)+'</span>'
      +'<span class="rv-pf-t cy2-tt" data-tip="'+rvE(h.nom+' · '+faits)+'"><b>'+rvE(h.nom)+'</b><i class="rv-v '+v+'">'+lab+'</i></span>'
      +(ecarte?'<span class="rv-pf-x hors"><b>—</b><small>écartée</small></span>'
        :x?'<span class="rv-pf-x cy2-tt" data-tip="'+rvE(tipX)+'"><b'+(n?'':' class="rv-cm"')+'>×'+n+'</b><small>possible'+(n>1?'s':'')+'</small></span>'
        :'<span class="rv-pf-x hors"><b>—</b><small>hors comparateur</small></span>')
      +'<em class="rv-pf-f cy2-sr">'+rvE(faits)+'</em>'
      +(opt&&!ecarte?'<em class="rv-pf-o">'+rvE(opt+(bloq[h.fid]?' · plafond de comptes atteint':''))+'</em>':'')
    +'</div>';
  };
  var lignes=L.map(function(h,i){return ligne(h,i,false)}).join('');
  // Les firmes sans historique chez lui : les mieux notées du comparateur, repliées.
  var sans=[];try{sans=(typeof cpfFirmes==='function'?cpfFirmes():[]).filter(function(f){return O[f.id]&&!H[f.id]})
    .map(function(f){return Object.assign(rvH0(f.id,X.F.nomDe(f.id,f.nom)),{cmpNote:typeof cpfNoteFirme==='function'?cpfNoteFirme(f):null})})
    .sort(function(a,b){return (b.cmpNote||0)-(a.cmpNote||0)||a.nom.localeCompare(b.nom)})}catch(e){}
  var sansH=sans.length?'<div class="rv-pf-sans">'
      +'<button type="button" class="rv-pf-tg" aria-expanded="'+RV.perm+'" aria-controls="rv-pf-sl" onclick="rvPermBascule()" data-cy="rv:perm">'
        +'<span>'+rvPl(sans.length,'firme')+' sans historique chez toi</span>'+rvIco('chevron')+'</button>'
      +(RV.perm?'<div class="rv-pf-l" id="rv-pf-sl">'+sans.map(function(h,i){return ligne(h,i,true)}).join('')+'</div>':'')
    +'</div>':'';
  var sous=E>0?'Avec '+rvF(E)+' à engager'+(RV.sim>0?' (payout simulé compris)':'')+', coussin de '+rvPc(P.res)+' gardé : combien de comptes ta cagnotte paie, firme par firme.'
    :X.T.engage>0?'Ta cagnotte est engagée dans tes tranches : ce qu’ont donné tes firmes, en attendant le prochain payout.'
    :'Ce qu’ont donné tes firmes jusqu’ici ; ta cagnotte dira combien de comptes elles valent dès qu’elle aura de quoi.';
  // la forme simplifiée : en vue, la somme à engager seule ; la phrase entière dans la bulle du titre et pour un lecteur d'écran
  var sousV=E>0?'<em aria-hidden="true"><b>'+rvF(E)+'</b> à engager'+(RV.sim>0?' · payout simulé compris':'')+'</em>':'';
  return '<section class="rv-pl rv-perm cpx-rv" id="rv-perm" data-casse="non" aria-labelledby="rv-perm-t">'
    +'<header class="cy2-st"><span class="cy2-st-i">'+rvIco('permet')+'</span><div class="cy2-st-t"><h2 id="rv-perm-t" class="cy2-tt" data-tip="'+rvE(sous)+'">Où réinvestir</h2>'+sousV+'<em class="cy2-sr">'+rvE(sous)+'</em></div></header>'
    +(lignes?'<div class="rv-pf-l">'+lignes+'</div>':'<p class="rv-vide">Pas encore de compte suivi : tes premiers challenges diront chez qui tu réussis le mieux.</p>')
    +sansH
  +'</section>';
}

/* ── Le plan proposé ── */
function rvPlanHTML(X){
  var P=X.P, R=X.R, sim=RV.sim>0;
  // Régler le plan : le coussin (l'ancienne « réserve » : la part du libre que le plan garde), le nombre de tranches, un payout
  // simulé — une ligne repliable, ouverte d'office sans cagnotte (« Simule-le ci-dessus ») ou pendant une simulation.
  var oReg=RV.reg!=null?!!RV.reg:(!X.L.premier||sim);RV.vu.reg=oReg;
  var reg=rvDisHTML({cle:'reg',ctrl:'rv-reg-c',ico:rvIco('reglages'),titre:'Régler le plan',
      em:rvE('Coussin '+P.res+' % · '+rvPl(R.tranches,'tranche')+(sim?' · payout simulé':'')),ouvert:oReg})
    +'<div class="rv-dis-c rv-reg-c" id="rv-reg-c" role="region" aria-labelledby="rv-reg-c-b"'+(oReg?'':' hidden')+'>'
    +'<div class="rv-reg">'
    +'<div class="rv-reg-i"><span id="rv-reg-r">Coussin</span>'+rvSeg('Coussin gardé',[10,20,30],P.res,'rvReserve','rv:res',function(v){return v+'\u00A0%'})+'</div>'
    +'<div class="rv-reg-i"><span>Tranches</span>'+rvSeg('Nombre de tranches',[1,2,3,4],R.tranches,'rvNbTranches','rv:nt')+'</div>'
    +'<label class="rv-sim"><span>'+rvIco('sim')+'Et si ton prochain payout était de</span>'
      +'<span class="rv-sim-c"><i aria-hidden="true">$</i><input type="text" inputmode="decimal" autocomplete="off" spellcheck="false" placeholder="ex. 2 000" value="'+(sim?RV.sim:'')+'" aria-label="Montant d’un payout à simuler, en dollars" onchange="rvSimuler(this.value)" data-cy="rv:sim">'
      +(sim?'<button type="button" class="rv-sim-x" aria-label="Retirer la simulation" onclick="rvSimuler(\'\')" data-cy="rv:sim:x">'+rvIco('fermer')+'</button>':'')+'</span></label>'
  +'</div></div>';
  var corps;
  if(P.tranches.length){
    var plus1=P.tranches.length>1;
    corps='<div class="rv-trs" style="--n:'+P.tranches.length+'">'+P.tranches.map(function(t,i){
      var firmes={};t.lignes.forEach(function(l){firmes[l.x.fid]=1});
      return '<article class="rv-trc'+(plus1?'':' seule')+'" style="--k:'+i+'">'
        +'<span class="rv-trc-p">'+rvDateTuile(t.quand)+'</span>'
        +'<header class="rv-trc-h"><span class="rv-trc-n">Tranche '+t.t+'</span><em class="'+(t.quand<=rvAuj()?'auj':'')+'">'+rvE(rvQuand(t.quand))+'</em></header>'
        +'<div class="rv-trc-v"><b>'+rvF(t.total)+'</b><span>'+rvPl(t.comptes,'compte')+' · '+rvPl(Object.keys(firmes).length,'prop firm')+'</span></div>'
        +'<ul class="rv-trc-l">'+t.lignes.map(function(l){
          return '<li style="'+rvTeinte(l.x.nom)+'"><span class="rv-trc-lg">'+rvLogo(l.x.nom)+'</span><span class="rv-trc-ln"><b>'+rvE(l.x.nom)+'</b><em>'+rvE((l.x.gamme?l.x.gamme+' · ':'')+rvK(l.x.taille))+'</em></span>'
            +'<span class="rv-trc-q"><b>'+l.n+' ×</b><em>'+rvF(l.pu)+(l.x.recur?'/mois':'')+'</em>'+(l.pack?'<small>tarif de pack</small>':'')+'</span></li>'}).join('')+'</ul>'
        // « Créer » : une tranche seule, à partir de deux (une seule tranche : le « Créer ce cycle » du pied la crée)
        +(plus1?'<button type="button" class="cy2-b2 rv-trc-b" onclick="rvCreer('+i+')"'+(sim?' disabled':'')+' aria-label="Créer la tranche '+t.t+' seule" data-cy="rv:cr:'+i+'">'+rvIco('plus')+'<span>Créer</span></button>':'')
      +'</article>';
    }).join('')+'</div>';
  }else{
    var msg;
    var nT=X.T.liste.filter(function(o){return o.cag&&o.engage>0}).length;
    if(!X.L.premier&&!sim)msg=['Pas encore de cagnotte','Ton premier payout la remplira. Simule-le ci-dessus pour voir dès maintenant ce qu’elle paierait.'];
    else if(X.T.engage>0)msg=['Ta cagnotte est engagée',rvF(X.T.engage)+' réservés pour '+(nT>1?'tes '+nT+' tranches':'ta tranche')+(P.reserve>0?', '+rvF(P.reserve)+' gardés de côté':'')+'. Le prochain payout composera la suite ; la tranche d’après attend le verdict de la dernière.'];
    else if(!P.choix.length&&P.E>0)msg=['Aucune firme à proposer',P.ecartees.length?'Les firmes de ton historique sont écartées pour l’instant : regarde le comparateur pour en essayer une autre.':'Aucun compte du comparateur n’est disponible pour l’instant.'];
    else if(P.manque>0&&P.moinsCher)msg=['Encore '+rvF(P.manque)+' pour un premier compte',(P.E>0?'Après le coussin, il reste '+rvF(P.E)+' à engager. ':'Ta cagnotte est vide pour l’instant. ')+'Le moins cher de tes options : '+P.moinsCher.nom+' '+rvK(P.moinsCher.taille)+' à '+rvF(P.moinsCher.prix)+'.'];
    else msg=['Rien à engager pour l’instant','Ta cagnotte se remplira au prochain payout.'];
    corps='<div class="rv-plan-vide"><span class="rv-plan-vi">'+rvIco('cagnotte')+'</span><b>'+rvE(msg[0])+'</b><p>'+rvE(msg[1])+'</p></div>';
  }
  // chaque raison à son symbole (une firme : son logo), gris comme le texte — jamais une couleur d'état
  var PQ_SF={prudent:'info_circle',taille:'square_stack_3d_up',rythme:'calendar',plafond:'exclamationmark_triangle',reserve:'lock',ecarte:'xmark_circle'};
  // La forme simplifiée : « Pourquoi ce plan » se replie (RV.pq, gardé sur l'appareil) — un bouton qui dit combien de raisons
  // il y a et montre leurs symboles ; la liste reste dans la page (hidden quand elle est repliée).
  var marque=function(r){return r.fid?'<span class="rv-pq-lg" aria-hidden="true">'+rvLogo(r.nom||'')+'</span>':'<span class="rv-pq-i" aria-hidden="true">'+(rvSym(PQ_SF[r.k]||'info_circle')||'<i class="rv-pq-p"></i>')+'</span>'};
  var pq=P.raisons.length?'<div class="rv-pq'+(RV.pq?' ouvert':'')+'">'
      +'<button type="button" class="rv-pq-b" aria-expanded="'+!!RV.pq+'" aria-controls="rv-pq-l" onclick="rvPqBascule()" data-cy="rv:pq">'
        +'<span class="cy2-lab">Pourquoi ce plan</span>'
        +'<span class="rv-pq-ap" aria-hidden="true">'+P.raisons.map(marque).join('')+'</span>'
        +'<em>'+rvPl(P.raisons.length,'raison')+'</em>'+rvIco('chevron')+'</button>'
      +'<ul id="rv-pq-l"'+(RV.pq?'':' hidden')+'>'+P.raisons.map(function(r){
      return '<li class="'+r.k+'"'+(r.fid?' style="'+rvTeinte(r.nom||'')+'"':'')+'>'+marque(r)+'<p>'+rvE(r.t)+(r.o?' <span>'+rvE(r.o)+'</span>':'')+'</p></li>'}).join('')+'</ul></div>':'';
  var parts=[['e','Le plan',P.total],['r','Coussin',P.reserve],['l','Reste',P.reste]].filter(function(z){return z[2]>=.01||z[0]!=='l'});
  // un seul « Créer » principal : « Créer les N tranches » (ou « Créer ce cycle ») ; « Créer la tranche 1 » n'est plus là — le
  // « Créer » de la tranche 1 fait la même chose
  var pied=P.tranches.length?'<footer class="rv-pl-pied">'
      +'<div class="rv-tot"><span class="rv-tot-t"><em>Ta cagnotte libre</em><b>'+rvF(P.libre)+'</b></span>'
        +'<span class="rv-tot-b" aria-hidden="true">'+parts.map(function(z){return '<i class="'+z[0]+'" style="flex:'+Math.max(.02,P.libre>0?z[2]/P.libre:0).toFixed(3)+'"></i>'}).join('')+'</span>'
        +'<span class="rv-tot-l">'+parts.map(function(z){return '<span class="'+z[0]+'"><i aria-hidden="true"></i><em>'+z[1]+'</em><b>'+rvF(z[2])+'</b></span>'}).join('')+'</span></div>'
      +'<div class="rv-cta">'+(sim?'<span class="rv-simtag">'+rvIco('sim')+'Simulation : rien n’est créé</span>'
        :'<button type="button" class="cy2-b1" onclick="rvCreer(\'tout\')" data-cy="rv:crt">'+rvIco('plus')+'<span>'+(P.tranches.length>1?'Créer les '+P.tranches.length+' tranches':'Créer ce cycle')+'</span></button>')+'</div>'
    +'</footer>':'';
  return '<section class="rv-pl rv-plan cpx-rv'+(sim?' sim':'')+'" id="rv-plan" data-casse="non" aria-labelledby="rv-plan-t">'
    +'<header class="cy2-st"><span class="cy2-st-i">'+rvIco('plan')+'</span><div class="cy2-st-t"><h2 id="rv-plan-t">Le plan proposé'+(P.prudent?' <i class="rv-v peu cy2-tt" data-tip="'+rvE((P.raisons.find(function(r){return r.k==='prudent'})||{t:'Ton historique est encore court : petites tailles, peu de comptes par tranche, un coussin plus grand.'}).t)+'">Base prudente</i>':'')+'</h2>'
      +'<em>'+(function(){var t=rvPhrase(P,X.Hs.H);if(!t)return rvE('Une proposition lue sur ton historique : jamais une garantie, jamais une prédiction. À toi de décider.');
        var i=t.indexOf('. ');return i>0?rvE(t.slice(0,i+1))+'<span class="cy2-sr">'+rvE(t.slice(i+1))+'</span>':rvE(t)})()+'</em></div>'
      +'<button type="button" class="rv-x rv-plier" aria-label="Replier le plan et les conseils" data-tip="Replier le plan" aria-expanded="true" aria-controls="rv-plan" onclick="rvPlier(true)" data-cy="rv:plier">'+rvIco('chevron')+'</button></header>'
    +reg+corps+pq+pied
  +'</section>';
}

/* ── Scinder ou fusionner (31 octobre 2026 : ce qui reste de « Tes tranches » sous le panier) ──
   Une ligne repliable, fermée par défaut : scinder le cycle affiché en 2 à 4 tranches, fusionner des cycles. Le reste de
   « Tes tranches » a sa place ailleurs : l'état de chaque tranche dans « Tous tes cycles » (rvTrancheLigneHTML) et dans le
   pupitre d'une tranche (rvCouvHTML), « Réserver dans ta cagnotte » dans le pupitre, « Ouvrir » sur la ligne de son cycle. La
   section n'existe que s'il y a de quoi scinder (deux comptes dans le cycle affiché) ou fusionner (deux cycles). */
function rvTranchesHTML(D){
  if(!cy2V2())return '';
  var X=rvCalc(D), C=D.C, L=X.d.cycles.liste;
  var K=C, units=K.lignes.reduce(function(a,x){return a+x.l.n},0), N=Math.round(rvClamp(RV.scN,2,4));
  if(units<2&&L.length<2)return '';
  if(units>=2&&N>units)N=units;
  var sc;
  if(units<2)sc='<p class="rv-vide">'+(units?'Un seul compte dans « '+rvE(K.P.nom)+' » : rien à scinder.':'« '+rvE(K.P.nom)+' » est vide : compose-le plus bas, ou crée-le depuis le plan proposé.')+'</p>';
  else{
    var A=rvScinderApercu(K,N), dl=X.P.delai, base=rvIso(K.P.rv&&K.P.rv.quand)||rvAuj();
    sc='<div class="rv-sc-c"><span>Scinder « <b>'+rvE(K.P.nom)+'</b> » en</span>'
        +'<div class="cy2-q" role="group" aria-label="Nombre de tranches">'
          +'<button type="button" class="m" aria-label="Une tranche de moins" onclick="rvScN('+(N-1)+')"'+(N>2?'':' disabled')+' data-cy="rv:scm">'+rvIco('moins')+'</button>'
          +'<b>'+N+'</b>'
          +'<button type="button" class="p" aria-label="Une tranche de plus" onclick="rvScN('+(N+1)+')"'+(N<Math.min(4,units)?'':' disabled')+' data-cy="rv:scp">'+rvIco('plus')+'</button></div>'
        +'<span>tranches, '+(dl>=7?'une tous les '+dl+' jours':'espacées de '+dl+' jours')+'</span></div>'
      +'<div class="rv-sc-a" style="--n:'+N+'">'+A.map(function(g,i){
          return '<div class="rv-sc-g" style="--k:'+i+'"><span class="rv-sc-gh"><b>'+(i+1)+'/'+N+'</b><em>'+rvE(rvQuand(rvPlus(base,i*dl)))+'</em></span>'
            +'<b class="rv-sc-gv">'+rvF(g.total)+'</b>'
            +'<span class="rv-sc-gl">'+g.lignes.map(function(l){return '<i style="'+rvTeinte(l.nom)+'">'+l.n+' × '+rvE(l.nom)+' '+rvK(l.taille)+'</i>'}).join('')+'</span></div>'}).join('')+'</div>'
      +(function(){var tot=A.reduce(function(a,g){return a+g.total},0), dif=rvR2(tot-K.net);
        return dif>=.5?'<p class="rv-sc-w cy2-tt" data-tip="Le tarif de pack (5 comptes de la même taille) ne joue plus dans des tranches plus petites.">'+rvIco('alerte')
          +'<span>Scindé, le cycle coûte <b>'+rvF(dif)+'</b> de plus<span class="cy2-sr"> : le tarif de pack (5 comptes de la même taille) ne joue plus dans des tranches plus petites.</span></span></p>':''})()
      +'<div class="rv-sc-b"><button type="button" class="cy2-b2" onclick="rvScinder(\''+rvJs(K.P.id)+'\','+N+')" data-cy="rv:sc">'+rvIco('scinder')+'<span>Scinder en '+N+' tranches</span></button></div>';
  }
  // Fusionner
  var choisis=L.filter(function(c){return RV.fus[c.id]});
  var fu=L.length<2?'<p class="rv-vide">Un seul cycle : rien à fusionner.</p>'
    :'<div class="rv-fu-l" role="group" aria-label="Cycles à fusionner">'+L.map(function(c){var on=!!RV.fus[c.id], k=c.id===C.P.id?C:panierCalc(c);
        return '<button type="button" class="'+(on?'on':'')+'" aria-pressed="'+on+'" onclick="rvFus(\''+rvJs(c.id)+'\')" data-cy="rv:fu:'+rvE(c.id)+'"><b>'+rvE(c.nom)+'</b><em>'+(k.comptes?rvPl(k.comptes,'compte')+' · '+rvF(k.net):'vide')+'</em></button>'}).join('')+'</div>'
      +(choisis.length>=2?(function(){var F=rvFusionApercu(choisis), dif=rvR2(F.avant-F.apres);
        return '<p class="rv-fu-r">Réunis : <b>'+rvPl(F.comptes,'compte')+'</b> pour <b>'+rvF(F.apres)+'</b>'+(dif>=.5?' — <span class="rv-cv">'+rvF(dif)+' de moins</span> : le tarif de pack joue.':'.')+'</p>'})():'')
      +'<div class="rv-sc-b"><button type="button" class="cy2-b2" onclick="rvFusionner()"'+(choisis.length>=2?'':' disabled')+' data-cy="rv:fu">'+rvIco('fusionner')+'<span>'+(choisis.length>=2?'Fusionner les '+choisis.length+' cycles':'Choisis au moins deux cycles')+'</span></button></div>';
  var ouvert=!!RV.outils;RV.vu.outils=ouvert;
  var t='Une vague à la fois : scinde un cycle en tranches étalées dans le temps, ou fusionne-les. Les tranches payées par ta cagnotte y restent réservées jusqu’à leur achat, lu dans ta comptabilité.';
  var em=(units?rvPl(units,'compte')+' dans « '+K.P.nom+' »':'« '+K.P.nom+' » est vide')+(L.length>1?' · '+rvPl(L.length,'cycle'):'');
  return '<section class="rv-pl rv-tr cpx-rv" id="rv-tr" data-casse="non">'
    +rvDisHTML({cle:'outils',ctrl:'rv-tr-c',ico:rvIco('scinder'),titre:'Scinder ou fusionner',em:rvE(em),tip:t,ouvert:ouvert})
    +'<div class="rv-dis-c rv-tr-c" id="rv-tr-c" role="region" aria-labelledby="rv-tr-c-b"'+(ouvert?'':' hidden')+'>'
      +'<div class="rv-tr-g">'
        +'<div class="rv-tr-b rv-sc"><span class="cy2-lab">'+rvIco('scinder')+'Scinder ce cycle</span>'+sc+'</div>'
        +'<div class="rv-tr-b rv-fu"><span class="cy2-lab">'+rvIco('fusionner')+'Fusionner des cycles</span>'+fu+'</div>'
      +'</div>'
    +'</div>'
  +'</section>';
}
/* L'état d'une tranche, sous la ligne de son cycle dans « Tous tes cycles » : sa page de calendrier, son état (RV_STAT), ce qui
   en est acheté et ce qui reste réservé dans la cagnotte — seulement ce qu'elle couvre (o.couvert, rvCalc) : le reste est dit
   « de ta poche » —, « C'est acheté » et « Clore » / « Rouvrir ». */
var RV_STAT={prevue:'Prévue',lancer:'À lancer',partielle:'En cours d’achat',achetee:'Achetée',close:'Close',vide:'Vide'};
// Pourquoi la cagnotte ne couvre rien : pas encore de payout, tout déjà réservé pour d'autres tranches, ou rien dedans.
function rvSecTxt(L){return !L.premier?'Pas encore de cagnotte':L.bal>0?'Ta cagnotte est déjà réservée':'Ta cagnotte est à sec'}
function rvTrancheLigneHTML(o,X){
  if(!o||!o.c||!o.c.rv)return '';
  var c=o.c, id=rvJs(c.id);
  var faits=o.units?o.ach+' sur '+o.units+' acheté'+(o.ach>1?'s':''):'aucun compte';
  var cag='payée par ta cagnotte';
  if(o.engage>0){
    var dans=X&&X.L&&o.couvert!=null?o.couvert:o.engage, po=rvR2(o.engage-dans);
    cag=dans>0?rvF(dans)+' réservés dans ta cagnotte':rvSecTxt(X.L).replace(/^./,function(m){return m.toLowerCase()});
    if(po>0)cag+=' · '+rvF(po)+' de ta poche';
  }
  var t=[rvQuand(rvIso(c.rv.quand)).toLowerCase(),faits,o.cag?cag:'hors cagnotte'].join(' · ');
  return '<div class="cy2-pl-tr s-'+o.statut+'">'
    +rvDateTuile(c.rv.quand)
    +'<span class="rv-st s-'+o.statut+'">'+(o.statut==='achetee'?rvSym('checkmark'):'')+RV_STAT[o.statut]+'</span>'
    +'<p class="rv-fn-t">'+rvE(t)+'</p>'
    +'<span class="cy2-pl-tra">'
      +(!c.rv.fait&&o.units>o.ach?'<button type="button" class="cy2-b2" onclick="rvAcheter(\''+id+'\')" data-cy="rv:fa:'+rvE(c.id)+'">'+rvIco('compta')+'<span>C’est acheté</span></button>':'')
      +(o.statut!=='achetee'&&o.units?'<button type="button" class="cy2-b2 rv-fn-cl" onclick="rvClore(\''+id+'\')" data-cy="rv:fc:'+rvE(c.id)+'">'+rvIco(c.rv.fait?'retour':'clore')+'<span>'+(c.rv.fait?'Rouvrir':'Clore')+'</span></button>':'')
    +'</span></div>';
}
/* La répartition d'un cycle en N tranches : compte par compte, le plus cher d'abord, dans la tranche la moins chargée ;
   les comptes d'une même ligne restent ensemble autant que possible. Les comptes activés suivent leur ligne. */
function rvScinderApercu(K,N){
  var units=[];
  K.lignes.forEach(function(x,li){for(var i=0;i<x.l.n;i++)units.push({li:li,c:x.l.n?x.total/x.l.n:0})});
  units.sort(function(a,b){return b.c-a.c||a.li-b.li});
  var G=[];for(var g=0;g<N;g++)G.push({total:0,n:{},cnt:0});
  units.forEach(function(u){
    var best=0;for(var j=1;j<N;j++){var a=G[j],b=G[best];if(a.total<b.total-.005||(Math.abs(a.total-b.total)<=.005&&(a.cnt<b.cnt||(a.cnt===b.cnt&&(a.n[u.li]||0)>(b.n[u.li]||0)))))best=j}
    G[best].total+=u.c;G[best].cnt++;G[best].n[u.li]=(G[best].n[u.li]||0)+1;
  });
  var act=K.lignes.map(function(x){return Number(x.l.actives)||0});
  return G.map(function(g){
    var lignes=K.lignes.map(function(x,li){var n=g.n[li]||0;if(!n)return null;var a=Math.min(n,act[li]);act[li]-=a;
      return {firm:x.l.firm,offre:x.l.offre,n:n,resets:Number(x.l.resets)||0,actives:a,nom:x.f.nom,taille:x.o.taille}}).filter(Boolean);
    return {total:rvCoutCycle(K.P,lignes),lignes:lignes};
  }).filter(function(g){return g.lignes.length});
}
/* Ce que coûterait un cycle de ces lignes (même durée d'abonnement) : le calcul du panier, tarif de pack compris. */
function rvCoutCycle(P,lignes){
  try{return rvR2(panierCalc({id:'_rv',nom:'',mois:P&&P.mois||1,tva:P&&P.tva||0,lignes:lignes.map(function(l,i){return {id:'_rv'+i,firm:l.firm,offre:l.offre,n:l.n,resets:l.resets||0,actives:l.actives||0}})}).net)}
  catch(e){return 0}
}

/* ── Qui le paie : le cycle face à la cagnotte, dans le pupitre du cycle (31 octobre 2026) ──
   Une carte grise : ce que la cagnotte libre couvre du cycle (gris) et ce qui sortira de ta poche (orange : ce qui attend),
   en barre pleine et en légende chiffrée ; pour une tranche (un cycle réservé dans la cagnotte), ce qui y est réservé — ce
   qu'elle couvre vraiment (o.couvert, rvCalc) ; à sec, déjà réservée pour d'autres tranches ou sans payout, le reste passe
   en orange, « De ta poche » —, son état, « C'est acheté » et « Clore ». En pied, l'interrupteur « Réserver dans ta
   cagnotte » (venu de « Tes tranches ») : il ne décide pas qui paie (toute dépense de prop firm puise déjà dans la cagnotte,
   rvLivre), il réserve. La phrase qui explique la cagnotte est dans la bulle du titre et lue par un lecteur d'écran. */
function rvCouvHTML(D){
  var C=D.C;if(!C.lignes.length)return '';
  var X=rvCalc(D), c=C.P, L=X.L;
  var dit='Ta cagnotte, c’est la part de tes payouts mise de côté pour racheter des comptes : ce qu’elle ne couvre pas sort de ta poche.';
  var tete='<span class="cy2-lab cy2-tt" data-tip="'+rvE(dit)+'">Qui le paie</span><span class="cy2-sr">'+rvE(dit)+'</span>';
  var cag=!!(c.rv&&c.rv.cagnotte!==false);
  var caT=cag?'Ses comptes non achetés y restent réservés : le plan proposé ne les compte pas deux fois.':'Activé, ses comptes non achetés sont réservés dans ta cagnotte jusqu’à leur achat.';
  var sw='<div class="rv-ca"><div class="rv-ca-t"><b class="cy2-tt" data-tip="'+rvE(caT)+'">Réserver dans ta cagnotte</b><em class="cy2-sr">'+rvE(caT)+'</em></div>'
    +'<button type="button" class="rv-sw'+(cag?' on':'')+'" role="switch" aria-checked="'+cag+'" aria-label="Réserver dans ta cagnotte" onclick="rvCagnotte(\''+rvJs(c.id)+'\','+(!cag)+')"'+(C.lignes.length?'':' disabled')+' data-cy="rv:cag"><i></i></button></div>';
  // la barre pleine (ce que la cagnotte couvre en gris, ta poche en orange) et les clés de sa légende
  var barre=function(de,po){return '<span class="rv-couv-b" aria-hidden="true">'+(de>0?'<i class="cag" style="flex:'+de.toFixed(2)+'"></i>':'')+(po>0?'<i class="poche" style="flex:'+po.toFixed(2)+'"></i>':'')+'</span>'};
  var k=function(cls,lab,v){return '<span class="rv-couv-k '+cls+'"><i aria-hidden="true"></i><em>'+lab+'</em>'+(v!=null?'<b>'+rvF(v)+'</b>':'')+'</span>'};
  if(cag){
    // une tranche : ce qui y est réservé, son état, ses gestes (préfixe cv: — ceux de « Tous tes cycles » sont rv:)
    var o=X.T.liste.find(function(z){return z.c.id===c.id});
    var u=o?o.units:C.comptes, a=o?o.ach:0, eng=o?o.engage:0, st=o?o.statut:'lancer', id=rvJs(c.id);
    // « Réservé » ne vaut que pour ce que la cagnotte couvre ; le reste sortira de ta poche
    var dans=o&&o.couvert!=null?o.couvert:eng, po=rvR2(eng-dans);
    var titre=eng>0?(dans>0?'Réservé dans ta cagnotte':rvSecTxt(L)):L.premier?'Payé par ta cagnotte':rvSecTxt(L);
    var etat=po>0?barre(dans,po)+'<span class="rv-couv-l">'+(dans>0?k('cag','Ta cagnotte',dans):'')+k('poche','De ta poche',po)+'</span>'
      :eng>0?'<span class="rv-couv-s"><b>'+rvF(eng)+'</b> réservés</span>'
      :L.premier?'<span class="rv-couv-s">payée par ta cagnotte</span>':'';
    var ligne=(c.rv.t?'Tranche '+c.rv.t+' · ':'')+rvQuand(rvIso(c.rv.quand)).toLowerCase()+' · '+a+' sur '+u+' acheté'+(a>1?'s':'');
    return '<div class="rv-couv cag">'+tete
      +'<div class="rv-couv-h"><span class="rv-couv-i" aria-hidden="true">'+rvIco('cagnotte')+'</span>'
        +'<span class="rv-couv-ht"><b>'+titre+'</b><em>'+rvE(ligne)+'</em></span>'
        +'<span class="rv-st s-'+st+'">'+(st==='achetee'?rvSym('checkmark'):'')+(RV_STAT[st]||'')+'</span></div>'
      +(typeof apProg==='function'&&u?apProg(u?a/u:0,{t:'neu',h:6,cls:'rv-couv-pg'}):'')
      +etat
      +((o&&!c.rv.fait&&o.units>o.ach)||(o&&o.statut!=='achetee'&&o.units)?'<div class="rv-couv-a">'
        +(o&&!c.rv.fait&&o.units>o.ach?'<button type="button" class="cy2-b2" onclick="rvAcheter(\''+id+'\')" data-cy="cv:fa:'+rvE(c.id)+'">'+rvIco('compta')+'<span>C’est acheté</span></button>':'')
        +(o&&o.statut!=='achetee'&&o.units?'<button type="button" class="cy2-b2" onclick="rvClore(\''+id+'\')" data-cy="cv:fc:'+rvE(c.id)+'">'+rvIco(c.rv.fait?'retour':'clore')+'<span>'+(c.rv.fait?'Rouvrir':'Clore')+'</span></button>':'')
      +'</div>':'')
      +sw+'</div>';
  }
  // ce que la cagnotte libre couvre, ce qui sort de ta poche
  var libre=rvR2(Math.max(0,L.bal-X.T.engage)), net=C.net, parCag=rvR2(Math.min(net,libre)), poche=rvR2(Math.max(0,net-parCag));
  var leg;
  if(net<=0)leg='';
  else if(libre>=net)leg='<span class="rv-couv-t">Ta cagnotte le paie en entier</span>'
    +'<span class="rv-couv-s">il en prendrait '+rvPc(net/libre*100)+' · <b>'+rvF(rvR2(libre-net))+'</b> restent libres</span>';
  else if(libre>0)leg='<span class="rv-couv-l">'+k('cag','Ta cagnotte',parCag)+k('poche','De ta poche',poche)+'</span>';
  else leg='<span class="rv-couv-l">'+k('cag vide',rvSecTxt(L),null)+k('poche','De ta poche',poche)+'</span>';
  return '<div class="rv-couv">'+tete+barre(parCag,poche)+leg+sw+'</div>';
}

/* ── Le haut de la page : la cagnotte, le grand livre, le plan et ce que les payouts permettent ── */
function rvHautHTML(D){
  if(!cy2V2())return '';
  var X=rvCalc(D), P=X.P;
  var duo=RV.plie
    ?'<div class="rv-plie" data-casse="non"><span class="rv-plie-i">'+rvIco('plan')+'</span>'
      +'<span class="rv-plie-t"><b>Le plan proposé</b><em>'+rvE(P.tranches.length?rvPl(P.comptes,'compte')+' en '+rvPl(P.tranches.length,'tranche')+' · '+rvF(P.total):'rien à engager pour l’instant')+'</em></span>'
      +'<button type="button" class="cy2-b2" aria-expanded="false" aria-controls="rv-plan" onclick="rvPlier(false)" data-cy="rv:deplier">'+rvIco('chevron')+'<span>Voir le plan et les conseils</span></button></div>'
    :'<div class="rv-duo">'+rvPlanHTML(X)+rvPermHTML(X)+'</div>';
  return '<div class="rv" id="rv" data-casse="non">'+rvSalleHTML(X)+rvLivreHTML(X)+duo+'</div>';
}
function rvGarder(){try{localStorage.setItem('jd-rv',JSON.stringify({plie:RV.plie,pq:!!RV.pq,outils:!!RV.outils,po:!!RV.po,ks:!!RV.ks,reg:typeof RV.reg==='boolean'?RV.reg:null}))}catch(e){}}
/* Une ligne repliable de la partie (Scinder ou fusionner, Payout par payout, Les chiffres, Régler le plan) : elle s'ouvre ou se
   ferme à partir de ce que la page montre (RV.vu), et le choix reste sur l'appareil. Le focus revient au bouton (cy2Rendre). */
function rvDis(cle){
  var o=!RV.vu[cle];RV[cle]=o;rvGarder();renderSim();
  if(o&&typeof cy2Deplie==='function')cy2Deplie({outils:'rv-tr-c',po:'rv-po-c',ks:'rv-ks-c',reg:'rv-reg-c'}[cle]);
}
function rvPqBascule(){RV.pq=!RV.pq;rvGarder();renderSim()}
function rvPlier(on){
  RV.plie=!!on;rvGarder();
  renderSim();
  setTimeout(function(){var b=document.querySelector(on?'[data-cy="rv:deplier"]':'[data-cy="rv:plier"]');if(b)try{b.focus({preventScroll:true})}catch(_){}},30);
}
(function(){try{var j=JSON.parse(localStorage.getItem('jd-rv')||'{}');RV.plie=!!j.plie;RV.pq=!!j.pq;RV.outils=!!j.outils;RV.po=!!j.po;RV.ks=!!j.ks;RV.reg=typeof j.reg==='boolean'?j.reg:null}catch(e){}})();

/* ══ Les gestes ══ */
async function rvPart(v){
  v=Math.round(rvClamp(v,0,100));
  await simPersist(function(d){rvEcrire(d,{pct:v})});
}
async function rvPartPayout(id,v){
  if(!id)return;
  await simPersist(function(d){var r=rvReglages(d), par=Object.assign({},r.par);if(v===null||v===undefined)delete par[id];else par[id]=Math.round(rvClamp(v,0,100));rvEcrire(d,{parPayout:par})});
  // le bouton touché a pu disparaître (« Part globale ») : le focus revient au choix en vigueur, au dos de la carte
  var a=document.activeElement;
  if(RV.flip===id&&(!a||a===document.body||!a.isConnected)){var b=document.querySelector('#rv-salle .rv-pc.dos .rv-pc-ch .on')||document.querySelector('#rv-salle .rv-pc.dos .rv-pc-ch button');if(b)try{b.focus({preventScroll:true})}catch(_){}}
}
async function rvReserve(v){await simPersist(function(d){rvEcrire(d,{reserve:Math.round(rvClamp(v,0,60))})})}
async function rvNbTranches(v){await simPersist(function(d){rvEcrire(d,{tranches:Math.round(rvClamp(v,1,4))})})}
async function rvDepuis(m){
  if(m==='auj'){
    var X=rvCalc(null);
    if(typeof jdConfirmer==='function'&&!await jdConfirmer({titre:'Repartir de zéro aujourd’hui ?',
      texte:'La cagnotte repart à 0 $ : seuls les payouts et les achats à partir d’aujourd’hui compteront. Les '+rvF(X.L.bal)+' disponibles ne seront plus comptés (ton historique ne bouge pas, et « Reprendre tout l’historique » les fait revenir).',
      ok:'Repartir de zéro'}))return;
    await simPersist(function(d){rvEcrire(d,{depuis:rvAuj()})});
  }else await simPersist(function(d){rvEcrire(d,{depuis:null})});
}
function rvLivreBascule(){RV.livre=!RV.livre;RV.livreN=24;renderSim();if(RV.livre){var e=document.getElementById('rv-livre');if(e)e.scrollIntoView({behavior:rvCalme()?'auto':'smooth',block:'nearest'})}}
function rvLivrePlus(){RV.livreN+=50;renderSim()}
function rvPermBascule(){RV.perm=!RV.perm;renderSim()}
/* Retourner la carte d'un payout (id) pour régler sa part, ou la remettre à l'endroit (''). Le focus suit : le choix en
   vigueur au dos, le bouton de la part à l'endroit. */
function rvFlip(id){
  var avant=RV.flip;RV.flip=id||'';renderSim();
  setTimeout(function(){
    var e=id?(document.querySelector('#rv-salle .rv-pc.dos .rv-pc-ch .on')||document.querySelector('#rv-salle .rv-pc.dos .rv-pc-ch button'))
      :document.querySelector('#rv-salle .rv-pc-pt[data-cy="rv:po:'+String(avant).replace(/"/g,'\\"')+'"]');
    if(e)try{e.focus({preventScroll:true})}catch(_){}
  },30);
}
function rvSimuler(v){
  var n=parseFloat(String(v||'').replace(/[\s\u00A0\u202F$]/g,'').replace(',','.'));
  RV.sim=n>0?Math.round(Math.min(n,1e6)*100)/100:0;
  renderSim();
}
function rvScN(n){RV.scN=Math.round(rvClamp(n,2,4));renderSim()}
function rvFus(id){if(RV.fus[id])delete RV.fus[id];else RV.fus[id]=1;renderSim()}
function rvOuvrir(id){
  Promise.resolve(simCycleAller(id)).then(function(){var s=document.getElementById('cy2-salle');if(s)s.scrollIntoView({behavior:rvCalme()?'auto':'smooth',block:'start'})});
}
/* Un nom libre parmi les cycles : « Tranche 2 · 27 oct. », puis « (2) » si le nom est pris. */
function rvNomLibre(d,nom){
  nom=String(nom).slice(0,40);var pris={};d.cycles.liste.forEach(function(c){pris[c.nom]=1});
  if(!pris[nom])return nom;for(var i=2;i<99;i++){var n=nom.slice(0,35)+' ('+i+')';if(!pris[n])return n}return nom;
}
/* Créer une tranche du plan (son rang), ou toutes ('tout') : des cycles comme les autres, plus `rv`. Un seul cycle, vide
   et jamais touché, devient la première tranche (il ne reste pas un « Cycle 1 » vide à côté). */
async function rvCreer(qui){
  var X=rvCalc(null), P=X.P;
  if(RV.sim>0||!P.tranches.length)return;
  var L=qui==='tout'?P.tranches:[P.tranches[qui]].filter(Boolean);if(!L.length)return;
  var n=L.reduce(function(a,t){return a+t.comptes},0), tot=L.reduce(function(a,t){return a+t.total},0);
  if(typeof jdConfirmer==='function'&&!await jdConfirmer({
    titre:L.length>1?'Créer ces '+L.length+' tranches ?':'Créer la tranche '+L[0].t+' ?',
    texte:rvPl(n,'compte')+' pour '+rvF(tot)+', réservés dans ta cagnotte jusqu’à leur achat. Chaque tranche devient un cycle : tu pourras y changer les comptes, la scinder ou la fusionner.',
    liste:L.map(function(t){return {nom:'Tranche '+t.t+' · '+rvQuand(t.quand).toLowerCase(),raison:rvPl(t.comptes,'compte')+' · '+rvF(t.total)}}),
    ok:L.length>1?'Créer les '+L.length+' tranches':'Créer la tranche'}))return;
  var premier='', grp=P.grp||('rv'+uid()), auj=rvAuj();
  await simPersist(function(d){
    var seul=d.cycles.liste.length===1&&!d.cycles.liste[0].lignes.length&&!d.cycles.liste[0].rv?d.cycles.liste[0]:null;
    L.forEach(function(t,i){
      var lignes=t.lignes.map(function(l){return {id:uid(),firm:l.x.k,offre:l.x.o,n:l.n,resets:0,actives:0}});
      var rv={grp:grp,t:t.t,quand:t.quand,cree:auj,cagnotte:true};
      var nom='Tranche '+t.t+' · '+rvDateC(t.quand);
      var c;
      if(i===0&&seul){c=seul;c.nom=rvNomLibre({cycles:{liste:[]}},nom);c.lignes=lignes;c.mois=1;c.rv=rv}
      else{c={id:uid(),nom:rvNomLibre(d,nom),mois:1,tva:typeof SIM_TVA_DEFAUT!=='undefined'?SIM_TVA_DEFAUT:20,lignes:lignes,rv:rv};d.cycles.liste.push(c)}
      if(!premier)premier=c.id;
    });
    d.cycles.actif=premier;
  });
  if(typeof sfToast==='function')sfToast(L.length>1?L.length+' tranches créées dans tes cycles':'Tranche créée dans tes cycles');
  var s=document.getElementById('cy2-salle');if(s)s.scrollIntoView({behavior:rvCalme()?'auto':'smooth',block:'start'});
}
/* Scinder un cycle en N tranches : le cycle garde son identité (et devient « · 1/N »), les autres le suivent dans la
   liste ; chacune porte sa date (le rythme des verdicts du trader) et, si le cycle était payé par la cagnotte, le reste. */
async function rvScinder(id,N){
  var d0=ensureSimShape(getUserData()||{}), c0=d0.cycles.liste.find(function(c){return c.id===id});if(!c0)return;
  var K=panierCalc(c0), A=rvScinderApercu(K,N);if(A.length<2)return;
  var X=rvCalc(null), dl=X.P.delai;
  var dif=rvR2(A.reduce(function(a,g){return a+g.total},0)-K.net);
  if(typeof jdConfirmer==='function'&&!await jdConfirmer({titre:'Scinder « '+c0.nom+' » en '+A.length+' tranches ?',
    texte:'Ses '+rvPl(K.comptes,'compte')+' se répartissent en '+A.length+' cycles d’un coût proche, à lancer l’un après l’autre.'
      +(dif>=.5?' Attention : scindé, il coûte '+rvF(dif)+' de plus (le tarif de pack ne joue plus dans des tranches plus petites).':''),
    liste:A.map(function(g,i){return {nom:(i+1)+'/'+A.length+' · '+rvQuand(rvPlus(rvIso(c0.rv&&c0.rv.quand)||rvAuj(),i*dl)).toLowerCase(),raison:g.lignes.map(function(l){return l.n+' × '+l.nom+' '+rvK(l.taille)}).join(', ')+' · '+rvF(g.total)}}),
    ok:'Scinder'}))return;
  await simPersist(function(d){
    var c=d.cycles.liste.find(function(x){return x.id===id});if(!c)return;
    var base=String(c.nom||'Cycle').replace(/\s·\s\d\/\d$/,'').slice(0,32), rv0=c.rv&&typeof c.rv==='object'?c.rv:null;
    var grp=(rv0&&rv0.grp)||('rv'+uid()), q0=rvIso(rv0&&rv0.quand)||rvAuj(), cree=rvIso(rv0&&rv0.cree)||rvAuj(), cag=!!(rv0&&rv0.cagnotte!==false), t0=rv0&&Number(rv0.t)||0;
    var pos=d.cycles.liste.indexOf(c), neufs=[];
    A.forEach(function(g,i){
      var lignes=g.lignes.map(function(l){return {id:uid(),firm:l.firm,offre:l.offre,n:l.n,resets:l.resets,actives:l.actives}});
      var rv={grp:grp,t:t0||(i+1),quand:rvPlus(q0,i*dl),cree:cree,cagnotte:cag,part:(i+1)+'/'+A.length};
      if(i===0){c.lignes=lignes;c.nom=base+' · 1/'+A.length;c.rv=rv}
      else neufs.push({id:uid(),nom:base+' · '+(i+1)+'/'+A.length,mois:c.mois,tva:c.tva,lignes:lignes,rv:rv});
    });
    d.cycles.liste.splice.apply(d.cycles.liste,[pos+1,0].concat(neufs));
  });
  if(typeof sfToast==='function')sfToast('« '+c0.nom+' » scindé en '+A.length+' tranches');
}
function rvFusionLignes(L){
  var out=[];
  L.forEach(function(c){(c.lignes||[]).forEach(function(l){
    var m=out.find(function(x){return x.firm===l.firm&&x.offre===l.offre});
    if(m){m.n+=l.n;m.actives=Math.min(m.n,(m.actives||0)+(l.actives||0));m.resets=Math.max(m.resets||0,l.resets||0)}
    else out.push({firm:l.firm,offre:l.offre,n:l.n,resets:l.resets||0,actives:l.actives||0});
  })});
  return out;
}
function rvFusionApercu(L){
  var avant=L.reduce(function(a,c){return a+panierCalc(c).net},0), lignes=rvFusionLignes(L);
  var P={mois:Math.max.apply(null,L.map(function(c){return c.mois||1})),tva:L[0].tva};
  return {avant:rvR2(avant),apres:rvCoutCycle(P,lignes),comptes:lignes.reduce(function(a,l){return a+l.n},0)};
}
/* Fusionner des cycles dans le premier choisi (dans l'ordre des cycles) : les mêmes comptes s'additionnent. */
async function rvFusionner(){
  var d0=ensureSimShape(getUserData()||{}), ids=d0.cycles.liste.filter(function(c){return RV.fus[c.id]}).map(function(c){return c.id});
  if(ids.length<2)return;
  var noms=ids.map(function(id){return d0.cycles.liste.find(function(c){return c.id===id}).nom});
  if(typeof jdConfirmer==='function'&&!await jdConfirmer({titre:'Fusionner '+ids.length+' cycles dans « '+noms[0]+' » ?',
    texte:'Les comptes de '+noms.slice(1).map(function(n){return '« '+n+' »'}).join(', ')+' rejoignent « '+noms[0]+' » ; '+(ids.length>2?'ces cycles disparaissent':'ce cycle disparaît')+'. Les mêmes comptes s’additionnent.',
    ok:'Fusionner'}))return;
  await simPersist(function(d){
    var cible=d.cycles.liste.find(function(c){return c.id===ids[0]});if(!cible)return;
    ids.slice(1).forEach(function(id){
      var c=d.cycles.liste.find(function(x){return x.id===id});if(!c)return;
      c.lignes.forEach(function(l){
        var m=cible.lignes.find(function(x){return x.firm===l.firm&&x.offre===l.offre});
        if(m){m.n+=l.n;m.actives=Math.min(m.n,(m.actives||0)+(l.actives||0));m.resets=Math.max(m.resets||0,l.resets||0)}
        else cible.lignes.push({id:uid(),firm:l.firm,offre:l.offre,n:l.n,resets:l.resets||0,actives:l.actives||0});
      });
      cible.mois=Math.max(cible.mois||1,c.mois||1);
      if(c.rv&&c.rv.cagnotte!==false){cible.rv=Object.assign({grp:'',t:0,quand:rvAuj(),cree:rvIso(c.rv.cree)||rvAuj()},cible.rv||{},{cagnotte:true})}
      d.cycles.liste=d.cycles.liste.filter(function(x){return x.id!==id});
    });
    // des moitiés d'un même cycle scindé, réunies : le nom d'origine revient
    var base=function(n){return String(n||'').replace(/\s·\s\d\/\d$/,'')};
    if(/\s·\s\d\/\d$/.test(cible.nom)&&noms.every(function(n){return base(n)===base(noms[0])}))cible.nom=base(cible.nom);
    d.cycles.actif=cible.id;
  });
  RV.fus={};
  if(typeof sfToast==='function')sfToast(ids.length+' cycles fusionnés dans « '+noms[0]+' »');
}
/* Payer un cycle par la cagnotte (ou plus) : ses comptes non achetés y sont réservés. */
async function rvCagnotte(id,on){
  await simPersist(function(d){
    var c=d.cycles.liste.find(function(x){return x.id===id});if(!c)return;
    if(on)c.rv=Object.assign({grp:'',t:0,quand:rvAuj(),cree:rvAuj()},c.rv&&typeof c.rv==='object'?c.rv:{},{cagnotte:true});
    // Un cycle qui n'était tranche que par cet interrupteur redevient un cycle simple.
    else if(c.rv){if(!c.rv.grp)delete c.rv;else c.rv.cagnotte=false}
  });
}
/* Clore une tranche : ses comptes non achetés ne sont plus réservés (on a changé d'avis, ou acheté autre chose). */
async function rvClore(id){
  var d0=ensureSimShape(getUserData()||{}), c0=d0.cycles.liste.find(function(c){return c.id===id});if(!c0||!c0.rv)return;
  if(!c0.rv.fait){
    var X=rvCalc(null), o=X.T.liste.find(function(z){return z.c.id===id});
    if(o&&o.engage>0&&typeof jdConfirmer==='function'&&!await jdConfirmer({titre:'Clore « '+c0.nom+' » ?',
      texte:'Ses '+rvPl(o.units-o.ach,'compte')+' non achetés ne seront plus réservés : '+rvF(o.engage)+' reviennent libres dans ta cagnotte. Le cycle reste là, tu pourras le rouvrir.',ok:'Clore la tranche'}))return;
  }
  await simPersist(function(d){var c=d.cycles.liste.find(function(x){return x.id===id});if(c&&c.rv){if(c.rv.fait)delete c.rv.fait;else c.rv.fait=true}});
}
/* « C'est acheté » : les comptes pas encore lus dans la comptabilité y entrent comme dépenses (datées d'aujourd'hui, au
   prix du cycle, reliées par un lot) ; la cagnotte les paie et la tranche passe en « achetée ». */
async function rvAcheter(id){
  var X=rvCalc(null), o=X.T.liste.find(function(z){return z.c.id===id});if(!o)return;
  var manq=o.lignes.filter(function(l){return l.reste>0});if(!manq.length)return;
  var n=manq.reduce(function(a,l){return a+l.reste},0), tot=manq.reduce(function(a,l){return a+l.reste*l.x.pu},0);
  if(typeof jdConfirmer==='function'&&!await jdConfirmer({titre:'Ajouter ces achats à ta comptabilité ?',
    texte:rvPl(n,'compte')+' de « '+o.c.nom+' » deviennent des dépenses datées d’aujourd’hui ('+rvF(tot)+'). Déjà notés dans ta comptabilité ? Annule : la tranche les reconnaîtra seule (même firme, prix proche, à partir du '+rvDateC(rvIso(o.c.rv.cree)||rvAuj())+').',
    liste:manq.map(function(l){return {nom:l.reste+' × '+l.x.f.nom+' '+rvK(l.x.o.taille),raison:rvF(l.x.pu)+(l.x.f.recurrent?' (un mois)':'')+' le compte'}}),
    ok:'Ajouter '+rvPl(n,'achat')}))return;
  var auj=rvAuj();
  await simPersist(function(d){
    if(!d.accounting)d.accounting={expenses:[],payouts:[],months:[]};
    if(!Array.isArray(d.accounting.expenses))d.accounting.expenses=[];
    manq.forEach(function(l){
      var lot=l.reste>1?uid():'';
      for(var i=0;i<l.reste;i++){
        var e={id:uid(),date:auj,propfirm:l.x.f.nom,account:'',price:rvR2(l.x.pu),validated:false,paidOut:false,comment:'Achat · '+(l.x.f.gamme||'')+' · '+o.c.nom,rv:o.c.id};
        if(lot)e.lot=lot;
        d.accounting.expenses.push(e);
      }
    });
  });
  window.CP_IDX=null;
  if(typeof sfToast==='function')sfToast(rvPl(n,'achat')+' ajouté'+(n>1?'s':'')+' à ta comptabilité');
}

/* ══ Le branchement : le curseur, les chiffres qui comptent ══ */
function rvApercu(v){
  var s=document.querySelector('#rv-salle .rv-sl');if(!s)return;
  v=Math.round(rvClamp(v,0,100));
  s.style.setProperty('--p',v+'%');s.setAttribute('aria-valuenow',v);s.setAttribute('aria-valuetext',v+' % de chaque payout');
  // pendant le geste, seul le grand livre se refait (les données sont déjà en forme : pas de ensureSimShape à chaque pas)
  var d=getUserData()||{}, R=rvReglages(d);R.pct=v;
  var L=rvLivre(d,R), q=function(sel){return document.querySelector('#rv-salle '+sel)};
  var pv=q('.rv-part-v');if(pv)pv.textContent=v+'\u00A0%';
  var dp=q('.rv-dispo');if(dp){dp.textContent=rvF(L.bal);dp.setAttribute('data-v',L.bal.toFixed(2))}
  var eu=q('.rv-eur');if(eu)eu.textContent='≈ '+rvEur(L.bal,d);
  var f=q('.rv-form b');if(f)f.textContent=rvF(L.mis);   // le premier chiffre de la formule : le mis de côté
  var ref=L.nPay?rvR2(L.recu/L.nPay):1000, pd=document.querySelectorAll('#rv-salle .rv-part-d b');
  if(pd.length>=3){pd[1].textContent=rvF(ref*v/100);pd[2].textContent=rvF(ref-ref*v/100)}
  document.querySelectorAll('#rv-salle .rv-chips button').forEach(function(b){var on=parseInt(b.textContent,10)===v;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  RV.dernier=L.bal;
}
function rvLier(hero,entree){
  var s=hero.querySelector('#rv-salle .rv-sl');
  if(s){
    var piste=s.querySelector('.rv-sl-p')||s;
    var val=function(e){var r=piste.getBoundingClientRect();return Math.round(rvClamp((e.clientX-r.left)/Math.max(1,r.width),0,1)*100)};
    var g=null;
    s.addEventListener('pointerdown',function(e){if(e.button!==0)return;e.preventDefault();try{s.focus({preventScroll:true})}catch(_){}
      g={v:val(e)};try{s.setPointerCapture(e.pointerId)}catch(_){}s.classList.add('glisse');rvApercu(g.v)});
    s.addEventListener('pointermove',function(e){if(!g)return;g.v=val(e);rvApercu(g.v)});
    var fin=function(){if(!g)return;var v=g.v;g=null;s.classList.remove('glisse');rvPart(v)};
    s.addEventListener('pointerup',fin);s.addEventListener('pointercancel',fin);
    var t=0;
    s.addEventListener('keydown',function(e){
      var v=+s.getAttribute('aria-valuenow')||0, n=v;
      if(e.key==='ArrowRight'||e.key==='ArrowUp')n=v+(e.shiftKey?5:1);
      else if(e.key==='ArrowLeft'||e.key==='ArrowDown')n=v-(e.shiftKey?5:1);
      else if(e.key==='PageUp')n=v+10;else if(e.key==='PageDown')n=v-10;
      else if(e.key==='Home')n=0;else if(e.key==='End')n=100;else return;
      e.preventDefault();n=Math.round(rvClamp(n,0,100));if(n===v)return;
      rvApercu(n);clearTimeout(t);t=setTimeout(function(){rvPart(n)},450);
    });
  }
  // La cagnotte compte jusqu'à sa valeur quand elle change ; à l'arrivée, quand elle paraît (rvVu : elle est au second chapitre).
  var dp=hero.querySelector('#rv-salle .rv-dispo');
  if(dp&&!rvCalme()&&typeof cy2Compter==='function'&&!entree){
    var v=+dp.getAttribute('data-v')||0;
    if(RV.dernier!=null&&Math.abs(RV.dernier-v)>.004)cy2Compter(dp,RV.dernier,v,620,0);
  }
  if(dp)RV.dernier=+dp.getAttribute('data-v')||0;
  // Le rail des payouts : la carte retournée reste en vue.
  var po=hero.querySelector('#rv-salle .rv-po-l'), dos=po&&po.querySelector('.rv-pc.dos');
  if(po&&dos&&po.scrollWidth>po.clientWidth+2)po.scrollLeft=Math.max(0,dos.offsetLeft-po.offsetLeft-16);
}
/* La cagnotte paraît (cycles.js, cy2Voir) : son chiffre et ses instruments comptent jusqu'à leur valeur (rien en mouvement réduit). */
function rvVu(el,d){
  if(!el||el.id!=='rv-salle'||rvCalme()||typeof cy2Compter!=='function')return;
  var dp=el.querySelector('.rv-dispo'), v=dp?+dp.getAttribute('data-v')||0:0;
  if(dp&&v>=1)cy2Compter(dp,0,v,1150,(d||0)+260);
  el.querySelectorAll('.rv-k>b').forEach(function(b,i){var m=/^\$([\d,.]+)$/.exec(b.textContent.trim());if(m){var x=parseFloat(m[1].replace(/,/g,''));if(x>=1)cy2Compter(b,0,x,950,(d||0)+320+i*50)}});
}
/* Les sélecteurs segmentés de la maison : flèches, Début, Fin. */
document.addEventListener('keydown',function(e){
  var b=document.activeElement;if(!b||!b.closest)return;
  var g=b.closest('#view-sim .rv-seg,#view-sim .rv-pc-ch');if(!g||b.getAttribute('role')!=='radio')return;
  var L=[].slice.call(g.querySelectorAll('[role=radio]:not([disabled])')), i=L.indexOf(b), j=-1;
  if(e.key==='ArrowRight'||e.key==='ArrowDown')j=(i+1)%L.length;else if(e.key==='ArrowLeft'||e.key==='ArrowUp')j=(i-1+L.length)%L.length;
  else if(e.key==='Home')j=0;else if(e.key==='End')j=L.length-1;else return;
  e.preventDefault();L[j].focus();L[j].click();
});
/* Échap referme la carte de payout retournée. */
document.addEventListener('keydown',function(e){
  if(e.key!=='Escape'||!RV.flip||document.querySelector('.jda-ov'))return;
  var a=document.activeElement;if(a&&a!==document.body&&!(a.closest&&a.closest('#rv-salle')))return;
  e.preventDefault();e.stopPropagation();rvFlip('');
},true);
