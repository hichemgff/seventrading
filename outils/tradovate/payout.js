/* ═══ LE PAYOUT DÉTECTÉ TOUT SEUL (outils/tradovate/payout.js, préfixe tvp) ═══
   Une des idées de la synchro Tradovate choisies par l'utilisateur (18 octobre 2026) : « Quand l'argent sort d'un compte
   (le solde baisse sans trade), Minotor le voit et propose : « Payout détecté : $1,500 sur Lucid 25K. L'enregistrer ? » En
   un clic, la comptabilité, le cycle du compte et le certificat sont prêts. »
   L'extension (0.5) remet les soldes du jour des comptes reliés : le P&L réalisé (realizedPnL) et le solde du compte
   (amount), à leur heure. Minotor garde la dernière lecture de chaque compte (acc.tvx.cb) ; d'une lecture à la suivante,
   ce que le solde a bougé moins ce que les trades ont réalisé, c'est l'argent entré ou sorti sans trade. Une sortie d'au
   moins 100 $ (plus une marge pour les commissions des trades d'entre-temps) d'un compte financé ou live est proposée
   comme un payout — jamais un challenge (un reset y fait aussi baisser le solde), ni un compte cramé, ni un payout déjà
   enregistré.
   La proposition : la cloche (« Payout détecté »), un bandeau en tête de la fiche du compte ; « L'enregistrer » ouvre la
   fenêtre « Signaler un payout » déjà remplie (signalerPayout) : le payout rejoint le compte (son cycle), la
   comptabilité (le profit split), et son certificat se dessine dans le coffre-fort. */
var TVP_MIN=100;
// La synchro n'est qu'au compte de Hichem (tvxAutorise, sync.js) : pour un autre membre, ni lecture du solde, ni proposition,
// ni bandeau (même une proposition gardée d'avant), ni fenêtre depuis une notification.
function tvpVoir(){return typeof tvxAutorise==='function'&&tvxAutorise()}
function tvpUsd(v){var n=Math.abs(Number(v)||0),d=Math.round(n*100)%100?2:0;return '$'+n.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d})}
function tvpJour(iso){var d=new Date(String(iso||'').slice(0,10)+'T12:00:00');return isNaN(d)?String(iso||''):d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})}
// Les symboles du bandeau : ceux de veille.js (la classe cvl-ic leur donne leur taille).
function tvpSF(n){return typeof jdSF==='function'&&typeof JD_SF==='object'&&JD_SF&&JD_SF[n]?jdSF(n,'cvl-ic'):''}
// La dernière lecture d'une liste de soldes (le jour le plus récent, puis l'heure).
function tvpDerniere(L){
  var l=(L||[]).filter(function(x){return x&&x.amt!=null&&isFinite(Number(x.amt))});
  l.sort(function(a,b){return a.td<b.td?-1:a.td>b.td?1:(Number(a.ts)||0)-(Number(b.ts)||0)});
  return l.length?l[l.length-1]:null;
}
/* Ce que les trades ont réalisé entre deux lectures : le même jour, l'écart du P&L réalisé ; d'un jour à l'autre, la fin du
   jour d'avant (si la liste la donne), les jours d'entre-deux qu'elle donne, ceux qu'elle ne donne pas lus dans le carnet,
   et le jour de la nouvelle lecture. Rend aussi le nombre de trades d'entre-deux (la marge des commissions). */
function tvpRealise(prev,der,L,pd,acc){
  if(prev.td===der.td)return {v:(Number(der.pnl)||0)-(Number(prev.pnl)||0),n:tvpNTrades(pd,prev.td,der.td,prev.ts,der.ts)};
  var par={};(L||[]).forEach(function(x){if(x&&x.td)par[x.td]=x});
  var v=0;
  v+=par[prev.td]?(Number(par[prev.td].pnl)||0)-(Number(prev.pnl)||0):0;
  var T=(pd&&pd.tv&&pd.tv.trades)||[], f=null;
  try{if(typeof tvTauxFn==='function')f=tvTauxFn(pd,acc)}catch(_){f=null}
  var jours={};T.forEach(function(t){if(t&&t.date>prev.td&&t.date<der.td)(jours[t.date]=jours[t.date]||[]).push(t)});
  Object.keys(par).forEach(function(td){if(td>prev.td&&td<der.td)delete jours[td]});
  Object.keys(par).forEach(function(td){if(td>prev.td&&td<der.td)v+=Number(par[td].pnl)||0});
  Object.keys(jours).forEach(function(td){jours[td].forEach(function(t){v+=f&&typeof tvNet==='function'?tvNet(t,f):(Number(t.brut)||0)})});
  v+=Number(der.pnl)||0;
  return {v:v,n:tvpNTrades(pd,prev.td,der.td,prev.ts,der.ts)};
}
function tvpNTrades(pd,de,a){var n=0;((pd&&pd.tv&&pd.tv.trades)||[]).forEach(function(t){if(t&&t.date>=de&&t.date<=a)n++});return n}
// Un payout déjà enregistré sur le compte (le même montant à 1 % près, à sept jours près) : on ne le propose pas.
function tvpDeja(pd,m,td){
  var t0=new Date(td+'T12:00:00').getTime();
  return (typeof payoutsListe==='function'?payoutsListe(pd):[]).some(function(p){
    var j=Math.abs(new Date(String(p.date||'').slice(0,10)+'T12:00:00').getTime()-t0)/864e5;
    return j<=7&&Math.abs(Number(p.montant)-m)<=Math.max(5,m*.01);
  });
}
/* Les soldes d'un compte relié (sync.js) : la dernière lecture gardée, un payout proposé s'il y a lieu. */
function tvpSoldes(nom,L){
  if(!tvpVoir())return null;
  var d=typeof getUserData==='function'?getUserData():null, acc=d&&d.accounts&&d.accounts[nom];
  if(!acc||!acc.tvx)return null;
  var der=tvpDerniere(L);if(!der)return null;
  var prev=acc.tvx.cb, x=acc.tvx, P=null;
  var cb={td:der.td,amt:Number(der.amt),pnl:Number(der.pnl)||0,ts:Number(der.ts)||Date.now()};
  if(prev&&JSON.stringify(prev)===JSON.stringify(cb))return null;
  if(prev&&prev.amt!=null&&cb.ts>=Number(prev.ts||0)&&cb.td>=prev.td&&(acc.phase||'challenge')==='funded'&&acc.state!=='blown'){
    var pd=acc.funded, R=tvpRealise(prev,der,L,pd,acc);
    var hors=Math.round(((cb.amt-Number(prev.amt))-R.v)*100)/100, marge=25+5*R.n;
    if(hors<=-(TVP_MIN+marge)){
      var m=Math.round(-hors);
      x.retraits=Array.isArray(x.retraits)?x.retraits:[];
      if(!tvpDeja(pd,m,cb.td)&&!x.retraits.some(function(r){return r.td===cb.td&&Math.abs(r.montant-m)<=1})){
        P={id:'p'+cb.td.replace(/-/g,'')+'-'+m,td:cb.td,montant:m,avant:Number(prev.amt),attendu:Math.round((Number(prev.amt)+R.v)*100)/100,apres:cb.amt,ts:cb.ts,etat:''};
        x.retraits.push(P);
        if(x.retraits.length>20)x.retraits=x.retraits.slice(-20);
      }
    }
  }
  acc.tvx=Object.assign({},x,{cb:cb});
  try{window.jdSauverMuet=1;saveUserData(d)}catch(_){}finally{window.jdSauverMuet=0}
  if(P)tvpNotifier(nom,P);
  return P;
}
function tvpNotifier(nom,P){
  if(!tvpVoir())return;
  if(typeof adminVueActive==='function'&&adminVueActive())return;   // la vue lecture seule d'un membre (admin)
  var data=getUserData();if(!data||typeof notifEtat!=='function')return;
  var N=notifEtat(data);N.nv=N.nv&&typeof N.nv==='object'?N.nv:{};
  var cle='tvp:'+nom+'|'+P.id;if(N.nv[cle])return;
  N.nv[cle]=Date.now();
  var x={id:'tvp-'+nom+'-'+P.id,t:'tvx-payout',k:nom,pid:P.id,nom:typeof nomDe==='function'?nomDe(nom):nom,montant:P.montant,td:P.td,ts:Date.now()};
  N.liste=[x].concat(N.liste||[]).slice(0,40);
  if(typeof notifSauver==='function')notifSauver(data);
  if(typeof notifBadge==='function')notifBadge();
  try{if(typeof notif!=='undefined'&&notif.ouvert&&typeof notifRendre==='function')notifRendre()}catch(_){}
  if(typeof notifBulles==='function')notifBulles([x]);
  // La fiche du compte ouverte : son bandeau paraît tout de suite.
  tvpBandeauMaj(nom);
}
// Le bandeau de la fiche ouverte suit les propositions : la plus récente en attente, sinon rien.
function tvpBandeauMaj(k){
  try{
    var h=document.getElementById('modal-hero');if(!h)return;
    if(typeof currentView==='undefined'||currentView!=='account'||currentAccount!==k||!h.classList.contains('cpt-fh'))return;
    h.querySelectorAll('.tvp').forEach(function(b){b.remove()});
    var x=tvpBandeauHTML(k);if(x)h.insertAdjacentHTML('afterbegin',x);
  }catch(_){}
}
// Les propositions en attente d'un compte.
function tvpEnAttente(k){
  var d=getUserData(),acc=d&&d.accounts&&d.accounts[k];
  return acc&&acc.tvx&&Array.isArray(acc.tvx.retraits)?acc.tvx.retraits.filter(function(r){return r&&!r.etat}):[];
}
/* Le bandeau en tête de la fiche (fiche.js, comme celui de veille.js : les mêmes classes .cvl) */
function tvpBandeauHTML(k){
  if(!tvpVoir())return '';
  var L=tvpEnAttente(k);if(!L.length)return '';
  var P=L[L.length-1], q=String(k).replace(/'/g,'');
  return '<div class="cvl tvp" role="status" data-tvp="'+esc(P.id)+'" data-casse="non"><span class="cvl-tu ok" aria-hidden="true">'+(tvpSF('money_dollar_circle')||'$')+'</span>'
    +'<div class="cvl-t"><b>Payout détecté : '+tvpUsd(P.montant)+' le '+esc(tvpJour(P.td))+'</b><em>'+(P.h
      // Lu dans l'historique du solde, à la liaison du compte (sync.js, extension 0.6) : pas de solde d'avant ni d'après.
      ?'Dans l’historique de ton solde Tradovate, '+tvpUsd(P.montant)+' sont sortis du compte ce jour-là, sans trade.'+(L.length>1?' '+(L.length-1)+' autre'+(L.length>2?'s':'')+' à voir ensuite.':'')+' Un payout ?'
      :'Ton solde Tradovate est à '+tvpUsd(P.apres)+' ; tes trades le portaient à '+tvpUsd(P.attendu!=null?P.attendu:P.avant)+'. Un payout ?')+'</em></div>'
    +'<div class="cvl-a"><button type="button" class="cvl-b or" onclick="event.stopPropagation();tvpEnregistrer(\''+q+'\',\''+esc(P.id)+'\')">'+(tvpSF('checkmark')||'')+'L’enregistrer</button>'
    +'<button type="button" class="cvl-b" onclick="event.stopPropagation();tvpNon(\''+q+'\',\''+esc(P.id)+'\')">Ce n’est pas un payout</button></div></div>';
}
// « L'enregistrer » : la fenêtre « Signaler un payout », déjà remplie. Enregistré, la proposition est faite.
async function tvpEnregistrer(k,id){
  if(!tvpVoir())return;
  var d=getUserData(),acc=d&&d.accounts&&d.accounts[k];if(!acc||!acc.tvx)return;
  var P=(acc.tvx.retraits||[]).find(function(r){return r.id===id});if(!P||typeof signalerPayout!=='function')return;
  var ret=await signalerPayout(k,{montant:P.montant,date:P.td,tvp:P.id,titre:'Payout détecté',ok:'L’enregistrer',
    texte:'Le solde du compte Tradovate a baissé de '+tvpUsd(P.montant)+' le '+tvpJour(P.td)+', sans trade. Il arrive « En attente » dans la comptabilité : passe-le en « Reçu » quand l’argent est sur ton compte.'});
  if(!ret)return;
  var d2=getUserData(),a2=d2.accounts[k],P2=a2&&a2.tvx&&(a2.tvx.retraits||[]).find(function(r){return r.id===id});
  if(P2){P2.etat='fait';P2.ret=ret.date;try{await saveUserData(d2)}catch(_){}}
  tvpRetirerNotif(k,id);
  tvpBandeauMaj(k);
}
// « Ce n'est pas un payout » : la proposition s'efface, elle ne revient plus.
function tvpNon(k,id){
  var d=getUserData(),acc=d&&d.accounts&&d.accounts[k];if(!acc||!acc.tvx)return;
  var P=(acc.tvx.retraits||[]).find(function(r){return r.id===id});if(!P)return;
  P.etat='non';saveUserData(d);
  tvpRetirerNotif(k,id);
  tvpBandeauMaj(k);
}
function tvpRetirerNotif(k,id){
  var d=getUserData();if(!d||typeof notifEtat!=='function')return;
  var N=notifEtat(d),n=(N.liste||[]).length;N.liste=(N.liste||[]).filter(function(x){return x.id!=='tvp-'+k+'-'+id});
  if(N.liste.length!==n){if(typeof notifSauver==='function')notifSauver(d);if(typeof notifBadge==='function')notifBadge()}
}
// La notification : la fiche du compte, et la fenêtre déjà remplie.
function tvpOuvrir(k,id){
  if(!tvpVoir())return;
  var d=getUserData(),acc=d&&d.accounts&&d.accounts[k];if(!acc)return;
  try{if(typeof openPhase==='function')openPhase(typeof estLive==='function'&&estLive(acc)?'live':'funded')}catch(_){}
  try{openAccountPage(k)}catch(_){}
  var P=(acc.tvx&&acc.tvx.retraits||[]).find(function(r){return r.id===id});
  if(P&&!P.etat)setTimeout(function(){tvpEnregistrer(k,id)},250);
}
