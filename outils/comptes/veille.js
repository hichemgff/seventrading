/* ══════════════════════════════════════════════════════════════════
   LE COMPTE QUI SE MET À JOUR TOUT SEUL (outils/comptes/veille.js)
   Une idée de la synchro Tradovate, choisie par l'utilisateur (18 octobre 2026) :
   Minotor lit les séances (et les trades du relevé, à la seconde) et voit, avec
   le jour et l'heure exacts :
   - l'objectif d'un challenge atteint, toutes ses conditions tenues (challengeCycle :
     l'objectif, la constance, les jours de la firme) — « Valider le challenge » en
     un clic, à la date du jour où il l'a été (markChallengePassed(k, date)) ;
   - le drawdown touché (EOD, sur le solde ou statique, ddEtat) : le solde au plus bas d'une séance —
     trades clôturés, frais déduits, dans l'ordre de leurs sorties — sous le seuil
     de liquidation de ce jour-là. Seulement ce qui est sûr : le latent n'est pas
     connu, un drawdown « trailing » se lit à la main. « Marquer cramé » en un
     clic, au jour et avec la raison (markAccountBlown(k, {date, raison})), ou
     « Pas cramé » (la proposition se tait pour ce jour-là).
   La proposition paraît en tête de la fiche du compte (cvlBandeauHTML) et, quand
   des trades arrivent (tvAppliquer), en notification dans la cloche, une fois.
   Données : acc.veille = {non: {clé: true}} (les propositions écartées).
   ══════════════════════════════════════════════════════════════════ */
var CVL={};
function cvlPh(acc){return (acc&&acc.phase||'challenge')==='funded'?'funded':'challenge'}
function cvlJours(pd){
  var o={};(pd&&pd.days||[]).forEach(function(d){var iso=String(d&&d.date||'').slice(0,10);if(/^\d{4}-\d{2}-\d{2}$/.test(iso))o[iso]=1});
  return Object.keys(o).sort();
}
function cvlPl(pd,iso){return (pd.days||[]).reduce(function(s,d){return s+(String(d.date||'').slice(0,10)===iso?(parseFloat(d.pl)||0):0)},0)}
// Les trades du relevé rangés par jour (une fois par lecture).
function cvlParJour(pd){var o={};(pd&&pd.tv&&pd.tv.trades||[]).forEach(function(t){if(t&&t.date)(o[t.date]=o[t.date]||[]).push(t)});return o}
// Le net réalisé d'une séance, trade après trade, dans l'ordre des sorties (heure de Paris) : [{s, cum}] ; null sans relevé.
function cvlIntraday(acc,pd,iso,PJ){
  var L=PJ?(PJ[iso]||[]):(pd&&pd.tv&&pd.tv.trades||[]).filter(function(t){return t&&String(t.date||'')===iso});
  if(!L.length)return null;
  var taux=typeof tvTauxFn==='function'?tvTauxFn(pd,acc):function(){return 0};
  var X=L.map(function(t){var P=typeof dsvParis==='function'?dsvParis(t.date,t.t0):{s:0};
    return {e:P.s+Math.max(0,Math.round(Number(t.sec)||0)),net:typeof tvNet==='function'?tvNet(t,taux):(Number(t.brut)||0)}}).sort(function(a,b){return a.e-b.e});
  var cum=0;return X.map(function(x){cum+=x.net;return {s:x.e,cum:cum}});
}
function cvlHM(s){return typeof dsvHM==='function'?dsvHM(s):''}
function cvlUsd(v){var n=Math.round(Number(v)||0);return (n<0?'−':'')+'$'+Math.abs(n).toLocaleString('en-US')}
function cvlJour(iso){var d=new Date(iso+'T12:00:00');return isNaN(d)?iso:d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})}

/* L'objectif d'un challenge : le premier jour où toutes ses conditions sont tenues, et l'heure du trade qui a franchi l'objectif
   ce jour-là (si c'est ce jour-là qu'il l'a été). null : pas encore, ou ce n'est pas un challenge en cours. */
function cvlObjectif(k,acc){
  if(!acc||(acc.state||'active')!=='active'||cvlPh(acc)!=='challenge'||typeof challengeCycle!=='function')return null;
  var pd=acc.challenge;if(!pd||!Array.isArray(pd.days)||!pd.days.length)return null;
  var C=challengeCycle(acc,pd);if(!C.ok)return null;
  var jours=cvlJours(pd),date=null;
  for(var i=0;i<jours.length;i++){
    var sub=Object.assign({},pd,{days:pd.days.filter(function(d){var x=String(d.date||'').slice(0,10);return x&&x<=jours[i]})});
    if(challengeCycle(acc,sub).ok){date=jours[i];break}
  }
  if(!date)return null;
  var avant=pd.days.reduce(function(s,d){var x=String(d.date||'').slice(0,10);return s+(x&&x<date?(parseFloat(d.pl)||0):0)},0);
  var cible=C.eff||C.T,s=null,I=cvlIntraday(acc,pd,date);
  if(I&&avant<cible)for(var j=0;j<I.length;j++)if(avant+I[j].cum>=cible){s=I[j].s;break}
  return {t:'objectif',k:k,date:date,s:s,cible:cible,total:C.total,cle:'objectif|'+date};
}
/* Le drawdown touché : séance après séance, le solde au plus bas (le relevé, dans l'ordre des sorties ; sans relevé, le
   résultat de la séance) face au seuil de liquidation du jour (EOD : le plus haut solde de clôture moins la base, plafonné au
   départ ; sur le solde : le plus haut solde clôturé moins la base, qui monte dès qu'un trade se ferme à un nouveau plus haut,
   pendant la séance aussi ; statique : le départ moins la base). Le premier jour où il passe dessous. */
function cvlDrawdown(k,acc){
  if(!acc||(acc.state||'active')!=='active'||typeof ddBase!=='function'||typeof ddType!=='function')return null;
  var base=ddBase(acc);if(!(base>0))return null;
  var type=ddType(acc);if(type==='trailing')return null;
  var ph=cvlPh(acc),pd=acc[ph];if(!pd||!Array.isArray(pd.days)||!pd.days.length)return null;
  var size=Number(acc.size)||0;if(!(size>0))return null;
  // Les séances (leur P&L) et les retraits (payouts d'une séance ou du compte, achats payés avec le solde), à part : un retrait
  // ne compte jamais comme une perte de trading.
  var parDate={},retraits={},avant=0;
  pd.days.forEach(function(d){
    var iso=String(d.date||'').slice(0,10),v=parseFloat(d.pl)||0,w=Number(d.payout)>0?Number(d.payout):0;
    if(!/^\d{4}-\d{2}-\d{2}$/.test(iso)){avant+=v-w;return}
    parDate[iso]=(parDate[iso]||0)+v;
    if(w)retraits[iso]=(retraits[iso]||0)+w;
  });
  (typeof payoutsCompte==='function'?payoutsCompte(pd):[]).forEach(function(r){
    var iso=String(r.date||'').slice(0,10),w=Number(r.montant)||0;
    if(!/^\d{4}-\d{2}-\d{2}$/.test(iso)){avant-=w;return}
    retraits[iso]=(retraits[iso]||0)+w;
  });
  var bal=size+avant,seuil=type==='statique'?size-base:Math.max(size-base,Math.min(size,size-base+Math.max(0,avant))),PJ=cvlParJour(pd);
  var dates=Object.keys(parDate).concat(Object.keys(retraits)).filter(function(x,i,a){return a.indexOf(x)===i}).sort();
  for(var i=0;i<dates.length;i++){
    var iso=dates[i],I=cvlIntraday(acc,pd,iso,PJ),pl=parDate[iso]||0;
    var bas,s=null;
    if(I&&type==='solde'){
      // sur le solde, le seuil suit chaque trade clôturé à un nouveau plus haut : un trade ne le touche que sous le seuil du moment
      var sj=seuil;
      for(var q=0;q<I.length;q++){
        var bq=bal+I[q].cum;
        if(bq<=sj+.005)return {t:'drawdown',k:k,ph:ph,date:iso,s:I[q].s,bas:bq,seuil:sj,type:type,base:base,cle:'drawdown|'+iso};
        sj=Math.max(sj,Math.min(size,bq-base));
      }
      seuil=sj;bas=null;
    }
    else if(I){var m=0;I.forEach(function(x){if(x.cum<m){m=x.cum;s=x.s}});bas=bal+m}
    else bas=bal+Math.min(0,pl);
    if(bas!=null&&pl!==0&&bas<=seuil+.005)return {t:'drawdown',k:k,ph:ph,date:iso,s:I?s:null,bas:bas,seuil:seuil,type:type,base:base,cle:'drawdown|'+iso};
    bal+=pl;
    if(type!=='statique')seuil=Math.max(seuil,Math.min(size,bal-base));
    // le retrait du jour sort du solde après la clôture (le plus haut de la clôture se mesure avant lui, comme ddEtat)
    bal-=retraits[iso]||0;
  }
  return null;
}
// Ce que Minotor propose pour un compte (le plus pressant d'abord : le drawdown), sauf ce que le trader a écarté. Gardé avec
// le compte tant que ses séances, son relevé et son état ne changent pas (Mes comptes le lit pour chaque carte).
var CVL_MEMO=typeof WeakMap==='function'?new WeakMap():null;
function cvlLire(k){
  var data=getUserData(),acc=data&&data.accounts&&data.accounts[k];if(!acc)return null;
  var non=(acc.veille&&acc.veille.non)||{},pd=acc[cvlPh(acc)]||{};
  var sig=[acc.state,acc.phase,acc.size,acc.drawdown,acc.ddType,(pd.days||[]).length,(pd.days||[]).reduce(function(s,d){return s+(parseFloat(d&&d.pl)||0)},0),
    (pd.tv&&pd.tv.trades||[]).length,Object.keys(non).join(','),todayISO()].join('|');
  var m=CVL_MEMO&&CVL_MEMO.get(acc);if(m&&m.sig===sig)return m.P;
  var L=[cvlDrawdown(k,acc),cvlObjectif(k,acc)].filter(function(x){return x&&!non[x.cle]});
  var P=L[0]||null;if(CVL_MEMO)CVL_MEMO.set(acc,{sig:sig,P:P});
  return P;
}

/* ── En tête de la fiche ── */
function cvlIco(n){return typeof jdSF==='function'&&typeof JD_SF!=='undefined'&&JD_SF[n]?jdSF(n,'cvl-ic'):''}
function cvlBandeauHTML(k){
  var P=null;try{P=cvlLire(k)}catch(e){P=null}
  if(!P)return '';
  var q=String(k).replace(/'/g,''),heure=P.s!=null?' à '+cvlHM(P.s):'';
  if(P.t==='objectif')return '<div class="cvl" role="status" data-cvl="objectif" data-casse="non"><span class="cvl-tu ok" aria-hidden="true">'+cvlIco('flag')+'</span>'
    +'<div class="cvl-t"><b>Objectif atteint le '+esc(cvlJour(P.date))+esc(heure)+'</b><em>D’après tes séances'+(P.s!=null?' et ton relevé':'')+' : '+cvlUsd(P.total)+' pour un objectif de '+cvlUsd(P.cible)+', toutes les conditions de la firme tenues.</em></div>'
    +'<div class="cvl-a"><button type="button" class="cvl-b or" onclick="event.stopPropagation();markChallengePassed(\''+q+'\',\''+P.date+'\')">'+cvlIco('checkmark')+'Valider le challenge</button>'
    +'<button type="button" class="cvl-b" onclick="event.stopPropagation();cvlNon(\''+q+'\',\''+esc(P.cle)+'\')">Plus tard</button></div></div>';
  var raison='Drawdown touché le '+cvlJour(P.date)+heure+' (solde au plus bas '+cvlUsd(P.bas)+' pour un seuil de '+cvlUsd(P.seuil)+', d’après mes trades).';
  return '<div class="cvl" role="status" data-cvl="drawdown" data-casse="non"><span class="cvl-tu ko" aria-hidden="true">'+cvlIco('exclamationmark_triangle')+'</span>'
    +'<div class="cvl-t"><b>Drawdown touché le '+esc(cvlJour(P.date))+esc(heure)+' ?</b><em>Au plus bas '+cvlUsd(P.bas)+(P.s!=null?' (trades clôturés, frais déduits)':'')+', pour un seuil de liquidation de '+cvlUsd(P.seuil)+' ('+(P.type==='statique'?'statique':P.type==='solde'?'sur le solde':'EOD')+', '+cvlUsd(P.base)+'). Ta firme l’a peut-être déjà fermé.</em></div>'
    +'<div class="cvl-a"><button type="button" class="cvl-b ko" data-r="'+esc(raison)+'" onclick="event.stopPropagation();markAccountBlown(\''+q+'\',{date:\''+P.date+'\',raison:this.dataset.r})">'+cvlIco('flame')+'Marquer cramé</button>'
    +'<button type="button" class="cvl-b" onclick="event.stopPropagation();cvlNon(\''+q+'\',\''+esc(P.cle)+'\')">Pas cramé</button></div></div>';
}
// Écarter une proposition (pour ce jour-là) : elle ne revient plus.
function cvlNon(k,cle){
  var data=getUserData(),acc=data&&data.accounts&&data.accounts[k];if(!acc)return;
  acc.veille=acc.veille||{};acc.veille.non=Object.assign({},acc.veille.non);acc.veille.non[cle]=true;
  saveUserData(data);
  var b=document.querySelector('#modal-hero .cvl');if(b)b.remove();
}

/* ── Quand des trades arrivent : une notification par proposition nouvelle ── */
function cvlVeiller(){
  if(typeof adminVueActive==='function'&&adminVueActive())return;   // la vue lecture seule d'un membre (admin)
  var data=getUserData();if(!data||!data.accounts||typeof notifEtat!=='function')return;
  var N=notifEtat(data);N.nv=N.nv&&typeof N.nv==='object'?N.nv:{};
  var neuf=[], menage=false;
  // Ses clés « une fois » (« cv:<compte>|… ») sont à lui seul : la cloche ne les efface plus (bug du 31 octobre 2026, la même
  // proposition revenait dix jours après). Il retire celles d'un compte qui n'est plus en cours, ou qui n'existe plus.
  Object.keys(N.nv).forEach(function(c){if(c.indexOf('cv:')!==0)return;
    var actif=Object.keys(data.accounts).some(function(k){var a=data.accounts[k];return a&&(a.state||'active')==='active'&&c.indexOf('cv:'+k+'|')===0});
    if(!actif){delete N.nv[c];menage=true}});
  Object.keys(data.accounts).forEach(function(k){
    var P=null;try{P=cvlLire(k)}catch(_){P=null}
    if(!P)return;
    var cle='cv:'+k+'|'+P.cle;if(N.nv[cle])return;
    N.nv[cle]=Date.now();
    neuf.push({id:'cv-'+k+'-'+P.cle,t:'compte',k:k,quoi:P.t,date:P.date,hm:P.s!=null?cvlHM(P.s):'',nom:typeof nomDe==='function'?nomDe(k):k,ts:Date.now()});
  });
  if(!neuf.length){if(menage&&typeof notifSauver==='function')notifSauver(data);return}
  N.liste=neuf.concat(N.liste||[]).slice(0,40);
  if(typeof notifSauver==='function')notifSauver(data);
  if(typeof notifBadge==='function')notifBadge();
  try{if(typeof notif!=='undefined'&&notif.ouvert&&typeof notifRendre==='function')notifRendre()}catch(_){}
  if(typeof notifBulles==='function')notifBulles(neuf);
}
// Ouvrir le compte d'une notification : sa fiche, la proposition en tête.
function cvlOuvrir(k){
  var data=getUserData(),acc=data&&data.accounts&&data.accounts[k];if(!acc)return;
  try{if(typeof openPhase==='function')openPhase(cvlPh(acc)==='funded'?(typeof estLive==='function'&&estLive(acc)?'live':'funded'):'challenge')}catch(_){}
  try{openAccountPage(k)}catch(_){}
}
(function(){
  // Après chaque relevé écrit (import CSV, synchro Tradovate) : les comptes se relisent.
  var oA=window.tvAppliquer;
  if(typeof oA==='function')window.tvAppliquer=async function(){
    var r=await oA.apply(this,arguments);
    clearTimeout(CVL.t);CVL.t=setTimeout(function(){try{cvlVeiller()}catch(_){}},120);
    return r;
  };
})();
