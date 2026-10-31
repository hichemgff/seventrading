/* ══════════════════════════════════════════════════════════════════
   COMPTABILITÉ — LE CENTRE D'AJOUT
   Pour qui arrive en cours d'année avec des dizaines d'achats à saisir :
   tout passe par un LOT qu'on relit avant de l'enregistrer.
   - Saisie rapide : firme (logos), formule et taille du comparateur (prix
     avec code), type, quantité (×N), répétition chaque mois.
   - Factures & reçus : PDF (pdf.js), photos et captures (PaddleOCR, sinon Tesseract),
     ou le texte d'un mail collé ; la lecture se fait dans le navigateur.
   - Coller un tableau : lignes copiées d'Excel, Sheets, Notion, ou un CSV.
   - Depuis mes comptes : les comptes créés qui n'ont pas de ligne d'achat.
   Les achats d'un même lot gardent un identifiant `lot` : le journal les
   montre en une ligne « ×N » qu'on déplie.
   Injecté par outils/comparateur/injecte.py.
   ══════════════════════════════════════════════════════════════════ */
var CPA_PDF='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
var CPA_PDF_W='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
var CPA_OCR='https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
var CPA={ong:'rapide',mode:'dep',lot:[],lus:[],f:null,p:null,coller:{kind:'dep'},kind:'g',ocr:null,ouvert:false};
var CPA_TYPES=[['achat','Achat d\'éval'],['reset','Reset'],['activation','Activation'],['abonnement','Abonnement'],['rembourse','Remboursement'],['autre','Autre']];
var CPA_TYPE_LIB={achat:'Achat',reset:'Reset',activation:'Activation du compte financé',abonnement:'Abonnement',rembourse:'Remboursement',autre:''};

function cpaFormVide(){
  return {firme:'',plan:'',taille:0,qte:1,date:todayISO(),pu:'',type:'achat',mois:false,jusqua:todayISO().slice(0,7),compte:'',note:''};
}

/* ─── Les prop firms du comparateur ─── */
var CPA_ALIAS={APEX:'Apex Trader Funding',APEXTRADERFUNDING:'Apex Trader Funding',MFF:'My Funded Futures',MFFU:'My Funded Futures',
  MYFUNDEDFUTURES:'My Funded Futures',TPT:'Take Profit Trader',TAKEPROFITTRADER:'Take Profit Trader',TOPSTEP:'Topstep',TOPSTEPX:'Topstep',
  LUCID:'Lucid Trading',LUCIDTRADING:'Lucid Trading',FUNDEDNEXT:'Funded Next',FNF:'Funded Futures Network',FUNDEDFUTURESNETWORK:'Funded Futures Network',
  TRADEDAY:'TradeDay',ALPHA:'Alpha Futures',ALPHAFUTURES:'Alpha Futures',TRADEIFY:'Tradeify',BULENOX:'Bulenox',PHIDIAS:'Phidias',
  TAKEPROFIT:'Take Profit Trader',MYFUNDED:'My Funded Futures',ELITETRADER:'Elite Trader Funding',ELITETRADERFUNDING:'Elite Trader Funding',
  DAYTRADERS:'DayTraders.com',THE5ERS:'The5ers',THE5ERSFUTURES:'The5ers Futures',FIVEPERCENT:'The5ers',FTMO:'FTMO',
  FXIFY:'FXIFY',BLUEGUARDIAN:'Blue Guardian',MAVEN:'Maven Trading',MAVENTRADING:'Maven Trading',MAVENTRADE:'Maven Trading',
  FUNDINGPIPS:'FundingPips',E8MARKETS:'E8 Markets',E8FUNDING:'E8 Markets',ALPHACAPITAL:'Alpha Capital Group',ALPHACAPITALGROUP:'Alpha Capital Group',
  HYROTRADER:'HyroTrader',BREAKOUTPROP:'Breakout',CRYPTOFUNDTRADER:'Crypto Fund Trader',BITFUNDED:'Bitfunded',
  TRADEIFY247:'Tradeify 247',TRADEIFYCRYPTO:'Tradeify 247',
  // les prop firms de PropFirmMatch (24 octobre 2026)
  AQUAFUTURES:'AquaFunded Futures',FFF:'Funded Futures Family',E2T:'Earn2Trade',YLOS:'Ylos Trading',FTP:'Funded Trading Plus',WSF:'WSFunded',CTI:'City Traders Imperium',MFP:'My Funded Perps',TRADINGPIT:'The Trading Pit Futures',TOPONEFUTURES:'Top One Futures',GOATFUNDEDFUTURES:'Goat Funded Futures'};
function cpaFirmes(){try{return typeof cpfFirmes==='function'?cpfFirmes():[]}catch(_){return []}}
// Les logos à choisir : ceux des comptes du mode (en Scalping, sans les programmes du swing seul). Lire un texte
// (une capture, une facture) reconnaît toutes les firmes : cpaFirmes.
function cpaFirmesMode(){try{return typeof cpfFirmesCompte==='function'?cpfFirmesCompte():cpaFirmes()}catch(_){return cpaFirmes()}}
/* Les logos des prop firms à choisir (saisie rapide, payout, la firme d'une lecture) : celles du membre, puis les plus
   populaires (cpfFirmesCompte), quinze en vue et les autres derrière « +N » (24 octobre 2026 : avec celles de PropFirmMatch, le
   comparateur en compte près de 80). La firme choisie reste toujours en vue. btn(x) = le bouton d'une firme. */
var CPA_FIRMES_N=15;
// Les firmes du membre (ses comptes réels, ses lignes de comptabilité) passent devant, dans l'ordre de popularité ; un nom n'est
// cherché qu'une fois (une comptabilité de mille lignes ne nomme qu'une poignée de firmes).
function cpaFirmesOrdre(L){
  var d=typeof getUserData==='function'?getUserData():null, M={}, vu={};
  var voir=function(n){if(!n||vu[n])return;vu[n]=1;var f=typeof cpfPfTrouver==='function'?cpfPfTrouver(n):null;if(f)M[f.id]=1};
  if(d){
    Object.keys(d.accounts||{}).forEach(function(k){var a=d.accounts[k];if(!a||(typeof estDemo==='function'&&estDemo(a)))return;if(a.cpf&&a.cpf.f)M[a.cpf.f]=1;voir(a.propFirm)});
    var A=d.accounting||{};(A.expenses||[]).concat(A.payouts||[]).forEach(function(r){voir(r&&r.propfirm)});
  }
  return L.filter(function(x){return M[x.id]}).concat(L.filter(function(x){return !M[x.id]}));
}
function cpaLogosHTML(L,choisie,btn,cle,cls){
  L=cpaFirmesOrdre(L);
  var tout=CPA.fTout&&CPA.fTout[cle], V=tout?L:L.filter(function(x,i){return i<CPA_FIRMES_N||(choisie&&choisie.id===x.id)}), reste=L.length-V.length;
  return '<div class="cpa-firmes'+(cls?' '+cls:'')+'">'+V.map(btn).join('')
    +(reste>0?'<button type="button" class="cpa-fi cpa-fi-plus" onclick="cpaFirmesTout(\''+cle+'\')" data-tip="Voir les '+reste+' autres prop firms" aria-label="Voir les '+reste+' autres prop firms"><b>+'+reste+'</b></button>':'')
    +'</div>';
}
function cpaFirmesTout(cle){
  CPA.fTout=CPA.fTout||{};CPA.fTout[cle]=true;
  // le focus passe à la première firme montrée par ce clic, dans la même grille
  var ae=document.activeElement, box=ae&&ae.closest&&ae.closest('.cpa-firmes'), ib=[].slice.call(document.querySelectorAll('#cpa .cpa-firmes')).indexOf(box);
  var n=box?box.querySelectorAll('.cpa-fi:not(.cpa-fi-plus)').length:0;
  if(typeof cpaRendre==='function')cpaRendre();
  var b2=ib>=0&&document.querySelectorAll('#cpa .cpa-firmes')[ib], t=b2&&b2.querySelectorAll('.cpa-fi')[n];
  if(t)t.focus({preventScroll:true});
}
function cpaFirmeDe(nom){
  var k=cpCle(nom);if(!k||k==='_')return null;
  var L=cpaFirmes();
  var al=CPA_ALIAS[k];if(al)k=cpCle(al);
  return L.find(function(f){return cpCle(f.nom)===k})
    ||L.find(function(f){var c=cpCle(f.nom);return c.length>3&&(c.indexOf(k)===0||k.indexOf(c)===0)})||null;
}
function cpaPlans(F){return F?(F.evals||[]):[]}
function cpaTailleDe(F,planId,t){
  var p=cpaPlans(F).find(function(x){return x.id===planId});
  return p&&(p.tailles||[]).find(function(x){return Number(x.t)===Number(t)})||null;
}
function cpaPrixTaille(T,type){
  if(!T)return null;
  if(type==='activation')return Number(T.activation)>0?Number(T.activation):null;
  var v=typeof cpfPrix==='function'?cpfPrix(T):Number(T.prix);
  return v==null||isNaN(v)?null:Math.round(v*100)/100;
}
function cpaK(t){t=Number(t)||0;return t>=1000?(t/1000)+'K':String(t)}

/* ─── La fenêtre ─── */
function cpaOuvrir(ong,kind,mode){
  CPA.kind=kind||(typeof currentView!=='undefined'&&currentView==='compta-mensuel'?'m':'g');
  if(mode==='pay'||mode==='dep'){CPA.mode=mode;CPA.coller.kind=mode}
  var d0=CPA.kind==='m'&&typeof currentMonth!=='undefined'&&currentMonth!==todayISO().slice(0,7)?currentMonth+'-01':'';
  if(!CPA.f){CPA.f=cpaFormVide();if(d0)CPA.f.date=d0}
  if(!CPA.p){CPA.p={firme:'',comptes:[],date:d0||todayISO(),brut:'',recu:'',note:'',split:'',rep:'chaque',att:0}}
  CPA.ong=ong||CPA.ong||'rapide';
  if(CPA.mode==='pay'&&CPA.ong==='comptes')CPA.ong='rapide';
  var ov=document.getElementById('cpa');
  if(!ov){
    ov=document.createElement('div');ov.id='cpa';ov.className='cpa-ov';ov.setAttribute('data-casse','non');
    ov.addEventListener('mousedown',function(e){if(e.target===ov)cpaFermer()});
    ov.addEventListener('dragover',function(e){if(cpaFichiersDans(e)){e.preventDefault();ov.classList.add('glisse')}});
    ov.addEventListener('dragleave',function(e){if(e.target===ov||!ov.contains(e.relatedTarget))ov.classList.remove('glisse')});
    ov.addEventListener('drop',function(e){
      if(!cpaFichiersDans(e))return;
      e.preventDefault();ov.classList.remove('glisse');
      CPA.ong='factures';cpaRendre();cpaFichiers(e.dataTransfer.files);
    });
    document.body.appendChild(ov);
  }
  CPA.ouvert=true;
  ov.classList.add('on');
  document.documentElement.classList.add('cpa-bloque');
  cpaRendre();
}
function cpaFichiersDans(e){var t=e.dataTransfer&&e.dataTransfer.types;return !!t&&Array.prototype.indexOf.call(t,'Files')>=0}
function cpaFermer(force){
  if(!force&&CPA.lot.length){
    cpfDialogue({titre:'Fermer sans enregistrer ?',texte:'Ton lot contient '+cpPlur(CPA.lot.length,'ligne')+'. Elles restent de côté : tu les retrouveras en rouvrant cette fenêtre.',ok:'Fermer',annuler:'Rester'})
      .then(function(r){if(r)cpaFermer(true)});
    return;
  }
  var ov=document.getElementById('cpa');
  if(ov)ov.classList.remove('on');
  document.documentElement.classList.remove('cpa-bloque');
  CPA.ouvert=false;
  if(CPA.ocr&&!CPA.lot.some(function(x){return x.lecture})){try{CPA.ocr.terminate()}catch(_){}CPA.ocr=null}
}
document.addEventListener('keydown',function(e){
  if(!CPA.ouvert)return;
  if(e.key==='Escape'&&!document.querySelector('.cpf-dlg.active,.jd-cf-pop.on,.jd-cal.on')){e.preventDefault();cpaFermer()}
});

function cpaRendre(){
  var ov=document.getElementById('cpa');if(!ov)return;
  var pay=CPA.mode==='pay', sans=pay?0:cpaComptesSansAchat().length;
  var tabs=pay?[['rapide','Saisie rapide','eclair'],['factures','Reçus & certificats','doc'],['coller','Coller un tableau','grille']]
    :[['rapide','Saisie rapide','eclair'],['factures','Factures & reçus','doc'],['coller','Coller un tableau','grille'],['comptes','Depuis mes comptes','carte']];
  ov.innerHTML='<div class="cpa'+(pay?' pay':'')+'" role="dialog" aria-modal="true" aria-label="Ajouter à la comptabilité">'
    +'<header class="cpa-h"><div><div class="cpa-sur">Comptabilité</div>'
    +'<div class="cpa-titre"><h2>Ajouter des '+(pay?'payouts':'dépenses')+'</h2>'
    +'<div class="cpa-mode" role="group" aria-label="Que veux-tu ajouter ?"><button type="button" class="'+(pay?'':'on')+'" aria-pressed="'+!pay+'" onclick="cpaMode(\'dep\')">Dépenses</button><button type="button" class="'+(pay?'on':'')+'" aria-pressed="'+pay+'" onclick="cpaMode(\'pay\')">Payouts</button></div></div>'
    +'<p>'+(pay?'Un payout reçu, une pile de certificats ou ton tableau Excel : tout arrive dans le lot, tu relis, tu enregistres.'
      :'Un achat groupé, une pile de factures ou ton tableau Excel : tout arrive dans le lot, tu relis, tu enregistres.')+'</p></div>'
    +'<button type="button" class="cpa-x" onclick="cpaFermer()" aria-label="Fermer">×</button></header>'
    +'<nav class="cpa-tabs" role="tablist">'+tabs.map(function(t){
      return '<button type="button" role="tab" aria-selected="'+(CPA.ong===t[0])+'" class="'+(CPA.ong===t[0]?'on':'')+'" onclick="cpaOnglet(\''+t[0]+'\')">'
        +cpaIco(t[2])+'<span>'+t[1]+'</span>'+(t[0]==='comptes'&&sans?'<em>'+sans+'</em>':'')+'</button>'}).join('')+'</nav>'
    +'<div class="cpa-corps"><section class="cpa-g" data-slot="g"></section><aside class="cpa-lot" data-slot="lot"></aside></div></div>';
  cpaGauche(); cpaLot();
  // Au téléphone, les onglets défilent : celui qui est ouvert vient en vue (sinon « Coller un tableau » restait coupé au bord).
  var nav=ov.querySelector('.cpa-tabs'), on=nav&&nav.querySelector('.on');
  if(on&&nav.scrollWidth>nav.clientWidth+1){var rn=nav.getBoundingClientRect(), ro=on.getBoundingClientRect();nav.scrollLeft+=(ro.left-rn.left)-(nav.clientWidth-ro.width)/2}
}
function cpaOnglet(o){CPA.ong=o;cpaRendre()}
function cpaMode(m){CPA.mode=m;CPA.coller.kind=m;if(m==='pay'&&CPA.ong==='comptes')CPA.ong='rapide';cpaRendre()}
var CPA_ICO={
  eclair:'<path d="M13 3L5 13.5h6L10 21l8-10.5h-6L13 3z"/>',
  doc:'<path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8l-5-5z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
  grille:'<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M3.5 9.5h17M3.5 14.5h17M9.5 4.5v15"/>',
  carte:'<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3 10h18M7 15h4"/>',
  up:'<path d="M12 16V5M7.5 9.5L12 5l4.5 4.5"/><path d="M5 19h14"/>',
  ok:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  plus:'<path d="M12 5v14M5 12h14"/>', moins:'<path d="M5 12h14"/>',
  crayon:'<path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/>',
  // « cycle » (et non « rep », que la table des symboles lit comme une division) : le symbole de la répétition
  cycle:'<path d="M17 2.5l3 3-3 3"/><path d="M4 11v-1a4.5 4.5 0 014.5-4.5H20M7 21.5l-3-3 3-3"/><path d="M20 13v1a4.5 4.5 0 01-4.5 4.5H4"/>'
};
function cpaIco(k){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+(CPA_ICO[k]||'')+'</svg>'}

/* ─── Saisie rapide ─── */
function cpaGauche(){
  var h=document.querySelector('#cpa [data-slot=g]');if(!h)return;
  if(CPA.ong==='factures')h.innerHTML=cpaFacturesHTML();
  else if(CPA.ong==='coller')h.innerHTML=cpaCollerHTML();
  else if(CPA.ong==='comptes')h.innerHTML=cpaComptesHTML();
  else h.innerHTML=CPA.mode==='pay'?cpaPayHTML():cpaRapideHTML();
}

/* Un compte démo (estDemo) n'entre jamais dans la comptabilité : ni achat proposé, ni payout. */
function cpaDemo(a){return typeof estDemo==='function'&&estDemo(a)}
/* ─── Saisie rapide d'un payout : firme, compte financé, demandé et reçu ─── */
function cpaComptesFinances(firme){
  var K=typeof cpFirmeCle==='function'?cpFirmeCle:cpCle, A=(getUserData()||{}).accounts||{}, k=firme?K(firme):'';
  return Object.keys(A).filter(function(n){var a=A[n];return a&&a.phase==='funded'&&!cpaDemo(a)})
    .map(function(n){var a=A[n], F=cpaFirmeDe(a.propFirm);return {cle:n,nom:typeof nomCompte==='function'?nomCompte(a):n,firme:F?F.nom:(a.propFirm||''),live:!!a.live,crame:a.state==='blown'}})
    .filter(function(c){return !k||K(c.firme)===k})
    .sort(function(x,y){return (x.crame-y.crame)||(y.live-x.live)||x.nom.localeCompare(y.nom)});
}
/* Le profit split d'un compte (rang = payouts déjà enregistrés avant cette date).
   p.split, saisi dans la fenêtre, passe devant celui du comparateur. */
function cpaSplit(p,compte){
  var data=getUserData()||{};
  var force=parseFloat(String(p.split||'').replace(',','.'));
  if(force>0&&force<=100)return {v:force,src:'',force:true};
  try{
    var nom=compte!==undefined?compte:(cpaPComptes()[0]||'');
    var C=typeof cptaCompteDe==='function'?cptaCompteDe(data,nom):null, a=C?C.a:{propFirm:p.firme||''};
    var cle=String(nom||'').trim().toLowerCase();
    var rang=cle?((data.accounting&&data.accounting.payouts)||[]).filter(function(r){return String(r.account||'').trim().toLowerCase()===cle&&String(r.date||'')<String(p.date||'')}).length:0;
    return {v:typeof splitDefaut==='function'?splitDefaut(a,rang):100,src:typeof splitSource==='function'?splitSource(a):''};
  }catch(_){return {v:100,src:''}}
}
/* Les comptes choisis (noms affichés). L'ancien champ unique `compte` reste lu. */
function cpaPComptes(){
  var p=CPA.p;
  if(!Array.isArray(p.comptes))p.comptes=p.compte?[p.compte]:[];
  delete p.compte;
  return p.comptes;
}
function cpaNum(v){return parseFloat(String(v==null?'':v).replace(',','.'))||0}
function cpaCent(v){return Math.round(v*100)/100}
/* Les montants, compte par compte. « chaque » : le montant saisi vaut pour
   chaque compte ; « global » : c'est le total, réparti à parts égales (le
   centime qui reste va au premier compte). */
function cpaPParts(){
  var p=CPA.p, L=cpaPComptes(), noms=L.length?L:[''];
  var b=cpaNum(p.brut), r=cpaNum(p.recu), n=noms.length, glob=p.rep==='global'&&n>1;
  var part=function(v,i){if(!glob)return v;var base=Math.floor(v*100/n)/100;return i===0?cpaCent(v-base*(n-1)):base};
  return noms.map(function(nom,i){
    var sp=cpaSplit(p,nom).v||100, bi=part(b,i), ri=part(r,i);
    var recuE=ri>0?ri:(bi>0?cpaCent(bi*sp/100):0);
    var brutE=bi>0?bi:(ri>0&&typeof cptaBrut==='function'?cptaBrut(ri,sp):ri);
    return {nom:nom,sp:sp,brut:bi,recu:ri,recuE:recuE,brutE:brutE};
  });
}
function cpaPMontants(){
  var P=cpaPParts(), p=CPA.p, S=cpaSplit(p);
  var sum=function(k){return cpaCent(P.reduce(function(a,x){return a+x[k]},0))};
  return {brut:cpaNum(p.brut),recu:cpaNum(p.recu),sp:S.v||100,parts:P,n:P.length,
    recuE:sum('recuE'),brutE:sum('brutE'),
    // Pour un seul compte (ou un montant « par compte »), ce qu'on lit dans les champs.
    recuU:P[0].recuE,brutU:P[0].brutE};
}
/* Les groupes de comptes linkés qui ont au moins deux comptes financés proposés. */
function cpaGroupes(comptes){
  var d=getUserData()||{}, noms={};
  comptes.forEach(function(c){noms[c.cle]=c.nom});
  return (Array.isArray(d.liens)?d.liens:[]).map(function(l){
    var m=(l.comptes||[]).filter(function(k){return noms[k]}).map(function(k){return noms[k]});
    return {id:l.id,nom:l.nom||'Groupe',noms:m};
  }).filter(function(g){return g.noms.length>=2});
}
function cpaPayHTML(){
  var p=CPA.p, F=cpaFirmeDe(p.firme), L=cpaFirmesMode(), M=cpaPMontants(), S=cpaSplit(p), choisis=cpaPComptes();
  var logos=cpaLogosHTML(L,F,function(x){
    var on=F&&F.id===x.id;
    return '<button type="button" class="cpa-fi'+(on?' on':'')+'" onclick="cpaPFirme(\''+esc(x.id)+'\')" data-tip="'+esc(x.nom)+'" aria-label="'+esc(x.nom)+'" aria-pressed="'+on+'">'+(fLogo(x.nom)||'<b>'+esc(x.nom.slice(0,2))+'</b>')+'</button>';
  },'pay');
  var comptes=cpaComptesFinances(F?F.nom:p.firme);
  var pris=function(nom){return choisis.some(function(x){return x.toLowerCase()===nom.toLowerCase()})};
  var G=cpaGroupes(comptes);
  var groupes=G.length?'<div class="cpa-chips cpa-grps" data-casse="non">'+G.map(function(g){
      var tous=g.noms.every(pris);
      return '<button type="button" class="cpa-chip cpa-grp'+(tous?' on':'')+'" aria-pressed="'+tous+'" onclick="cpaPGroupe(\''+esc(g.id)+'\')">'
        +'<i class="cpa-grp-i" aria-hidden="true">'+(typeof jdSF==='function'&&jdSF('link')||'🔗')+'</i>'+esc(g.nom)+'<small>'+g.noms.length+' comptes</small></button>'}).join('')+'</div>':'';
  var chips=comptes.length?groupes+'<div class="cpa-chips" data-casse="non">'+comptes.slice(0,40).map(function(c){
      var on=pris(c.nom);
      return '<button type="button" class="cpa-chip'+(on?' on':'')+(c.crame?' crame':'')+'" aria-pressed="'+on+'" onclick="cpaPCompte(\''+esc(c.cle)+'\')">'
        +(on?'<i class="cpa-coche" aria-hidden="true">'+(typeof jdSF==='function'&&jdSF('checkmark')||'✓')+'</i>':'')+(F?'':fLogo(c.firme,'sm'))+esc(c.nom)+(c.live?'<small class="live">Live</small>':'')+(c.crame?'<small>cramé</small>':'')+'</button>'}).join('')
      +'<button type="button" class="cpa-chip'+(choisis.length?'':' on')+'" onclick="cpaPSans()">Sans compte</button></div>'
    :'<p class="cpa-aide" style="margin:0">'+(F?'Aucun compte financé chez '+esc(F.nom)+' : le payout sera enregistré sans compte.':'Choisis la prop firm pour voir tes comptes financés.')+'</p>';
  var plusieurs=choisis.length>1, glob=plusieurs&&p.rep==='global';
  var rep=plusieurs?'<div class="cpa-seg cpa-rep" role="group" aria-label="Montant">'
      +'<button type="button" class="'+(glob?'':'on')+'" aria-pressed="'+!glob+'" onclick="cpaPChamp(\'rep\',\'chaque\',1)">Même montant pour chaque compte</button>'
      +'<button type="button" class="'+(glob?'on':'')+'" aria-pressed="'+glob+'" onclick="cpaPChamp(\'rep\',\'global\',1)">Montant global du groupe</button></div>':'';
  // Ta part sort du compte (le reçu) ; le demandé est le profit qu'elle consomme, la part de la firme reste dans le compte.
  var sousB=glob?'au total':(plusieurs?'par compte':'le profit'), sousR=glob?'au total':(plusieurs?'par compte':'ta part, sort du compte');
  return '<div class="cpa-form" onkeydown="if(event.key===\'Enter\'&&event.target.tagName===\'INPUT\'){event.preventDefault();cpaPAjouter()}">'
    +'<div class="cpa-bloc"><div class="cpa-lab">Prop firm</div>'+logos
    +'<label class="cpa-champ cpa-autre"><span>ou une autre</span><input list="propfirm-list" autocomplete="off" value="'+esc(F?F.nom:p.firme)+'" placeholder="Nom de la prop firm" onchange="cpaPChamp(\'firme\',this.value,1)"/></label></div>'
    +'<div class="cpa-bloc"><div class="cpa-lab">Comptes financés <i class="cpa-lab-i">'+(choisis.length>1?choisis.length+' choisis':'un ou plusieurs')+'</i></div>'+chips+'</div>'
    +rep
    +'<div class="cpa-ligne cpa-ligne4">'
      +'<label class="cpa-champ"><span>Date du payout</span><input type="date" value="'+esc(p.date)+'" onchange="cpaPChamp(\'date\',this.value,1)"/></label>'
      +'<label class="cpa-champ"><span>Demandé <i>'+sousB+'</i></span><span class="jd-usd"><input type="number" step="0.01" inputmode="decimal" value="'+esc(p.brut)+'" placeholder="'+cpaPhB(M)+'" oninput="cpaPChamp(\'brut\',this.value)" aria-label="Montant demandé"/></span></label>'
      +'<label class="cpa-champ"><span>Reçu <i>'+sousR+'</i></span><span class="jd-usd"><input type="number" step="0.01" inputmode="decimal" value="'+esc(p.recu)+'" placeholder="'+cpaPhR(M)+'" oninput="cpaPChamp(\'recu\',this.value)" aria-label="Montant reçu"/></span></label>'
      +'<label class="cpa-champ cpa-sp"><span>Profit split <i>ta part</i></span><span class="cpa-pct"><input type="number" step="1" min="1" max="100" inputmode="decimal" value="'+esc(p.split)+'" placeholder="'+(cpaSplit(Object.assign({},p,{split:''})).v||100)+'" oninput="cpaPChamp(\'split\',this.value)" aria-label="Profit split"/></span></label>'
    +'</div>'
    +'<div class="cpa-split-l" data-slot="split">'+cpaSplitHTML(M,S)+'</div>'
    // reçu sur ton compte, ou demandé et pas encore arrivé (26 octobre 2026) : il attend à part dans la comptabilité
    +'<div class="cpa-bloc"><div class="cpa-lab">Statut</div><div class="cpa-seg cpa-att" role="radiogroup" aria-label="Statut du payout">'
      +'<button type="button" role="radio" aria-checked="'+!p.att+'" class="'+(p.att?'':'on')+'" onclick="cpaPChamp(\'att\',0,1)">Reçu sur mon compte</button>'
      +'<button type="button" role="radio" aria-checked="'+!!p.att+'" class="'+(p.att?'on':'')+'" onclick="cpaPChamp(\'att\',1,1)">En attente</button></div>'
      +(p.att?'<p class="cpa-aide">Demandé à la firme, pas encore arrivé : il attend à part dans la comptabilité, jusqu’à ce que tu le passes en « Reçu ».</p>':'')+'</div>'
    +'<div class="cpa-ligne"><label class="cpa-champ"><span>Note <i>facultatif</i></span><input value="'+esc(p.note)+'" placeholder="Moyen de paiement, référence…" onchange="cpaPChamp(\'note\',this.value)"/></label></div>'
    +'<div class="cpa-recap"><div data-slot="recap">'+cpaPRecapHTML(M)+'</div>'
      +'<button type="button" class="cp-btn cp-or" data-slot="go" onclick="cpaPAjouter()">'+cpaIco('plus')+cpaPGoTxt(M)+'</button></div>'
    +'</div>';
}
/* Les indications dans les champs vides : ce que l'autre montant donne. */
function cpaPhB(M){var g=CPA.p.rep==='global'&&M.n>1;return M.recu>0?'≈ '+(g?M.brutE:M.brutU):'0'}
function cpaPhR(M){var g=CPA.p.rep==='global'&&M.n>1;return M.brut>0?'≈ '+(g?M.recuE:M.recuU):'0'}
function cpaPGoTxt(M){return M.n>1?'Ajouter le payout groupé':'Ajouter au lot'}
/* Le nom d'un payout de plusieurs comptes : celui du groupe linké s'ils en forment un. */
function cpaPGroupeDe(firme,noms){
  var low=noms.map(function(n){return String(n).toLowerCase()});
  var G=cpaGroupes(cpaComptesFinances(firme)).find(function(g){
    return g.noms.length===low.length&&g.noms.every(function(n){return low.indexOf(n.toLowerCase())>=0})});
  return G||null;
}
function cpaSplitHTML(M,S){
  var frais=M.brutE>0&&M.recuE>0?cpaCent(M.brutE-M.recuE):0;
  var sps=M.parts.map(function(x){return x.sp}).filter(function(v,i,a){return a.indexOf(v)===i});
  var src=S.force?'Profit split saisi : il vaut pour '+(M.n>1?'les '+M.n+' comptes':'ce payout')
    :(sps.length>1?'Profit split du comparateur, selon chaque compte ('+sps.join(' % / ')+' %)'
      :(S.src?'Profit split « '+esc(S.src)+' » du comparateur':'Profit split du comparateur, 100 % si inconnu'));
  return '<span class="cpa-split-p"><b>'+(sps.length>1&&!S.force?sps.join(' / '):M.sp)+' %</b> pour toi</span><span>'+src
    +(frais>0?' · part de la firme : <b class="neg">−'+cpM(frais)+'</b> (elle reste dans le compte)':'')+'</span>'
    +'<span class="cpa-aide-mini">Remplis le demandé (le profit) ou le reçu (ta part) : l\'autre se calcule. Ta part sort du compte, celle de la firme y reste. Change le profit split si ta firme t\'a versé une autre part.</span>';
}
function cpaPRecapHTML(M){
  var p=CPA.p, F=cpaFirmeDe(p.firme), L=cpaPComptes();
  var titre=[F?F.nom:p.firme,L.length>1?L.length+' comptes':L[0]].filter(Boolean).join(' · ');
  return '<b>Payout'+(L.length>1?' groupé':'')+' '+esc(titre||'')+'</b><span>'+(M.brutE>0?'demandé '+cpM(M.brutE)+' → reçu '+cpM(M.recuE)
      +(M.n>1?' · une seule ligne, '+cpM(M.parts[0].recuE)+(p.rep==='global'?' environ':'')+' par compte':''):'Montant à saisir')+'</span><em'+(M.recuE>0?' class="in">+':'>')+cpM(M.recuE)+'</em>';
}
function cpaPChamp(k,v,redessiner){
  var p=CPA.p; p[k]=v;
  if(k==='rep')p.repChoisi=true;
  if(k==='firme'){var F=cpaFirmeDe(v);if(F)p.firme=F.nom;
    var dispo=cpaComptesFinances(p.firme).map(function(c){return c.nom.toLowerCase()});
    p.comptes=cpaPComptes().filter(function(n){return dispo.indexOf(String(n).toLowerCase())>=0})}
  if(redessiner){cpaGauche();return}
  var M=cpaPMontants(), S=cpaSplit(p);
  var r=document.querySelector('#cpa [data-slot=recap]');if(r)r.innerHTML=cpaPRecapHTML(M);
  var s2=document.querySelector('#cpa [data-slot=split]');if(s2)s2.innerHTML=cpaSplitHTML(M,S);
  var go=document.querySelector('#cpa [data-slot=go]');if(go)go.innerHTML=cpaIco('plus')+cpaPGoTxt(M);
  var ib=document.querySelector('#cpa input[aria-label="Montant demandé"]'), ir=document.querySelector('#cpa input[aria-label="Montant reçu"]');
  if(ib)ib.placeholder=cpaPhB(M);
  if(ir)ir.placeholder=cpaPhR(M);
}
function cpaPFirme(id){
  var F=(typeof cpfFirme==='function'&&cpfFirme(id))||cpaFirmes().find(function(x){return x.id===id});
  if(F)cpaPChamp('firme',F.nom,1);
}
/* Un clic coche ou décoche un compte : plusieurs comptes peuvent avoir payé ensemble. */
function cpaPCompte(cle){
  var A=(getUserData()||{}).accounts||{}, a=A[cle];if(!a||cpaDemo(a))return;
  var F=cpaFirmeDe(a.propFirm), nom=typeof nomCompte==='function'?nomCompte(a):cle;
  var L=cpaPComptes(), i=L.findIndex(function(x){return x.toLowerCase()===nom.toLowerCase()});
  if(i>=0)L.splice(i,1);else L.push(nom);
  CPA.p.firme=F?F.nom:(a.propFirm||CPA.p.firme);
  cpaGauche();
}
/* Un groupe de comptes linkés : tous ses comptes d'un coup (ou aucun s'ils l'étaient tous). */
function cpaPGroupe(id){
  var p=CPA.p, F=cpaFirmeDe(p.firme), G=cpaGroupes(cpaComptesFinances(F?F.nom:p.firme)).find(function(g){return g.id===id});
  if(!G)return;
  var L=cpaPComptes(), has=function(n){return L.some(function(x){return x.toLowerCase()===n.toLowerCase()})};
  if(G.noms.every(has))p.comptes=L.filter(function(x){return !G.noms.some(function(n){return n.toLowerCase()===x.toLowerCase()})});
  else G.noms.forEach(function(n){if(!has(n))L.push(n)});
  if(p.comptes.length>1&&!p.repChoisi)p.rep='global';
  cpaGauche();
}
function cpaPSans(){CPA.p.comptes=[];cpaGauche()}
function cpaPAjouter(){
  var p=CPA.p, M=cpaPMontants(), F=cpaFirmeDe(p.firme), S=cpaSplit(p);
  if(!(M.recuE>0)){cpaToast('Saisis le montant demandé ou reçu');return}
  var firme=F?F.nom:String(p.firme||'').trim(), note=String(p.note||'').trim();
  // Plusieurs comptes : un seul payout groupé (une ligne en comptabilité) ; chaque compte
  // en reçoit sa part à l'enregistrement (cptaLigneVersCompte).
  if(M.n>1){
    var noms=M.parts.map(function(x){return String(x.nom||'').trim()}).filter(Boolean);
    var G=cpaPGroupeDe(firme,noms), nomG=G?G.nom:noms.length+' comptes';
    var brutT=cpaCent(M.parts.reduce(function(a,x){return a+(x.brut>0?x.brut:0)},0));
    cpaPousser({kind:'pay',date:p.date||todayISO(),firme:firme,libelle:'Payout groupé · '+nomG,
      qte:1,pu:M.recuE,brut:brutT,split:S.force&&!(brutT>0)?S.v:0,compte:nomG,comptes:noms,groupe:G?G.id:'',note:note,attente:!!p.att,source:'Saisie rapide'});
    p.brut='';p.recu='';p.note='';
    cpaGauche();
    cpaToast('Payout groupé ajouté au lot · '+noms.length+' comptes');
    return;
  }
  var grp='';
  M.parts.forEach(function(x){
    // Le demandé n'est gardé que s'il a été saisi ; un profit split choisi à la main suit la ligne
    // (le registre recalcule alors le demandé depuis le reçu).
    cpaPousser({kind:'pay',date:p.date||todayISO(),firme:firme,libelle:'Payout'+(x.nom?' · '+x.nom:(F?' '+F.nom:'')),
      qte:1,pu:x.recuE,brut:x.brut>0?x.brut:0,split:S.force&&!(x.brut>0)?S.v:0,compte:String(x.nom||'').trim(),note:[note,grp].filter(Boolean).join(' · '),attente:!!p.att,source:'Saisie rapide'});
  });
  p.brut='';p.recu='';p.note='';
  cpaGauche();
  cpaToast(M.n>1?M.n+' payouts ajoutés au lot':'Payout ajouté au lot');
}
function cpaRapideHTML(){
  var f=CPA.f, F=cpaFirmeDe(f.firme), L=cpaFirmesMode();
  var logos=cpaLogosHTML(L,F,function(x){
    var on=F&&F.id===x.id;
    return '<button type="button" class="cpa-fi'+(on?' on':'')+'" onclick="cpaChoisirFirme(\''+esc(x.id)+'\')" data-tip="'+esc(x.nom)+'" aria-label="'+esc(x.nom)+'" aria-pressed="'+on+'">'+(fLogo(x.nom)||'<b>'+esc(x.nom.slice(0,2))+'</b>')+'</button>';
  },'dep');
  var plans=cpaPlans(F).filter(function(p){return typeof cpfPourCompte!=='function'||cpfPourCompte(F,p)}), plan=plans.find(function(p){return p.id===f.plan})||null;
  var tailles=plan?(plan.tailles||[]):[];
  var T=plan&&tailles.find(function(t){return Number(t.t)===Number(f.taille)});
  var qte=Math.max(1,parseInt(f.qte,10)||1), pu=parseFloat(String(f.pu).replace(',','.'))||0;
  var nbMois=f.mois?cpaMoisEntre(f.date,f.jusqua).length:1;
  var total=pu*qte*nbMois;
  var lib=cpaLibelle(f,F,plan);
  return '<div class="cpa-form" onkeydown="if(event.key===\'Enter\'&&event.target.tagName===\'INPUT\'){event.preventDefault();cpaAjouterRapide()}">'
    +'<div class="cpa-bloc"><div class="cpa-lab">Prop firm</div>'+logos
    +'<label class="cpa-champ cpa-autre"><span>ou une autre</span><input list="propfirm-list" autocomplete="off" value="'+esc(F?F.nom:f.firme)+'" placeholder="Nom de la prop firm" onchange="cpaChamp(\'firme\',this.value,1)"/></label></div>'
    +(F?'<div class="cpa-bloc"><div class="cpa-lab">Formule</div><div class="cpa-chips">'+plans.map(function(p){
        return '<button type="button" class="cpa-chip'+(f.plan===p.id?' on':'')+'" onclick="cpaChoisirPlan(\''+esc(p.id)+'\')">'+esc(p.nom)+'</button>'}).join('')+'</div></div>':'')
    +(plan?'<div class="cpa-bloc"><div class="cpa-lab">Taille</div><div class="cpa-chips">'+tailles.map(function(t){
        var px=cpaPrixTaille(t,f.type);
        return '<button type="button" class="cpa-chip taille'+(Number(f.taille)===Number(t.t)?' on':'')+'" onclick="cpaChoisirTaille('+Number(t.t)+')"><b>'+cpaK(t.t)+'</b>'+(px!=null?'<small>'+cpM(px)+'</small>':'')+'</button>'}).join('')+'</div></div>':'')
    +'<div class="cpa-bloc"><div class="cpa-lab">Type</div><div class="cpa-chips">'+CPA_TYPES.map(function(t){
        return '<button type="button" class="cpa-chip'+(f.type===t[0]?' on':'')+'" onclick="cpaChamp(\'type\',\''+t[0]+'\',1)">'+t[1]+'</button>'}).join('')+'</div></div>'
    +'<div class="cpa-ligne">'
      +'<label class="cpa-champ"><span>Date d\'achat</span><input type="date" value="'+esc(f.date)+'" onchange="cpaChamp(\'date\',this.value,1)"/></label>'
      +'<div class="cpa-champ"><span>Quantité</span><div class="cpa-qte"><button type="button" onclick="cpaQte(-1)" aria-label="Un de moins">'+cpaIco('moins')+'</button>'
        +'<input type="number" min="1" max="99" inputmode="numeric" value="'+qte+'" oninput="cpaChamp(\'qte\',this.value)" aria-label="Quantité"/>'
        +'<button type="button" onclick="cpaQte(1)" aria-label="Un de plus">'+cpaIco('plus')+'</button></div></div>'
      +'<label class="cpa-champ"><span>Prix unitaire'+(T&&cpaPrixTaille(T,f.type)!=null&&Number(f.pu)===cpaPrixTaille(T,f.type)?' <i class="cpa-auto" data-tip="Prix du comparateur, avec le code officiel quand il y en a un">comparateur</i>':'')+'</span>'
        +'<span class="jd-usd"><input type="number" step="0.01" inputmode="decimal" value="'+esc(f.pu)+'" placeholder="0" oninput="cpaChamp(\'pu\',this.value)"/></span></label>'
    +'</div>'
    +'<div class="cpa-rep'+(f.mois?' on':'')+'"><button type="button" class="cpa-int" role="switch" aria-checked="'+f.mois+'" onclick="cpaChamp(\'mois\','+(!f.mois)+',1)"><i></i></button>'
      +'<div><b>'+cpaIco('cycle')+'Chaque mois</b><span>Pour un abonnement ou un achat qui revient : une ligne par mois.</span></div>'
      +(f.mois?'<label class="cpa-champ"><span>Jusqu\'à</span><input type="month" value="'+esc(f.jusqua)+'" onchange="cpaChamp(\'jusqua\',this.value,1)"/></label>':'')+'</div>'
    +'<div class="cpa-ligne">'
      +'<label class="cpa-champ"><span>Compte <i>facultatif</i></span><input list="account-list" autocomplete="off" value="'+esc(f.compte)+'" placeholder="—" onchange="cpaChamp(\'compte\',this.value)"/></label>'
      +'<label class="cpa-champ"><span>Note <i>facultatif</i></span><input value="'+esc(f.note)+'" placeholder="Code promo, n° de commande…" onchange="cpaChamp(\'note\',this.value)"/></label>'
    +'</div>'
    +'<div class="cpa-recap"><div data-slot="recap">'+cpaRecapHTML(lib,qte,pu,nbMois,total)+'</div>'
      +'<button type="button" class="cp-btn cp-or" onclick="cpaAjouterRapide()">'+cpaIco('plus')+'Ajouter au lot</button></div>'
    +'</div>';
}
function cpaRecapHTML(lib,qte,pu,nbMois,total){
  var rb=CPA.f&&CPA.f.type==='rembourse';
  return '<b>'+(qte>1?qte+' × ':'')+esc(lib||'Dépense')+'</b><span>'+(pu?cpM(pu)+(qte>1?' l\'unité':''):rb?'Montant remboursé à saisir':'Prix à saisir')
    +(nbMois>1?' · '+nbMois+' mois':'')+'</span><em'+(rb&&total?' class="in"':'')+'>'+(rb&&total?'+':'')+cpM(total)+'</em>';
}
function cpaLibelle(f,F,plan){
  var nom=F?F.nom:String(f.firme||'').trim();
  var t=f.taille?' '+cpaK(f.taille):'';
  var p=plan&&cpCle(plan.nom)!==cpCle(nom)&&cpCle(nom).indexOf(cpCle(plan.nom))<0?' '+plan.nom:'';
  if(f.type==='rembourse')return ('Remboursement · '+(nom+t+p).trim()).replace(/ · $/,'');
  var ty=f.type==='achat'?'':(CPA_TYPE_LIB[f.type]?' · '+CPA_TYPE_LIB[f.type]:'');
  return (nom+t+p+ty).trim();
}
function cpaChamp(k,v,redessiner){
  var f=CPA.f;
  if(k==='mois')v=v===true||v==='true';
  f[k]=v;
  if(k==='firme'){var F=cpaFirmeDe(v);f.plan='';f.taille=0;if(F){f.firme=F.nom;var P=cpaPlans(F);if(P.length===1)f.plan=P[0].id}}
  if(k==='type')cpaPrixAuto();
  if(redessiner)cpaGauche();
  else{
    var r=document.querySelector('#cpa [data-slot=recap]');
    if(r){
      var F2=cpaFirmeDe(f.firme), plan=cpaPlans(F2).find(function(p){return p.id===f.plan});
      var qte=Math.max(1,parseInt(f.qte,10)||1), pu=parseFloat(String(f.pu).replace(',','.'))||0, nb=f.mois?cpaMoisEntre(f.date,f.jusqua).length:1;
      r.innerHTML=cpaRecapHTML(cpaLibelle(f,F2,plan),qte,pu,nb,pu*qte*nb);
    }
  }
}
function cpaChoisirFirme(id){
  var F=(typeof cpfFirme==='function'&&cpfFirme(id))||cpaFirmes().find(function(x){return x.id===id});
  if(!F)return;
  var f=CPA.f; f.firme=F.nom; f.taille=0;
  var P=cpaPlans(F); f.plan=P.length?P[0].id:'';
  cpaGauche();
}
function cpaChoisirPlan(id){CPA.f.plan=id;var F=cpaFirmeDe(CPA.f.firme);if(!cpaTailleDe(F,id,CPA.f.taille))CPA.f.taille=0;cpaPrixAuto();cpaGauche()}
function cpaChoisirTaille(t){CPA.f.taille=t;cpaPrixAuto();cpaGauche()}
function cpaPrixAuto(){
  var f=CPA.f, T=cpaTailleDe(cpaFirmeDe(f.firme),f.plan,f.taille);
  var v=cpaPrixTaille(T,f.type);
  if(v!=null)f.pu=String(v);
  else if(f.type==='activation'&&T)f.pu='';
}
function cpaQte(d){CPA.f.qte=Math.max(1,Math.min(99,(parseInt(CPA.f.qte,10)||1)+d));cpaGauche()}
function cpaMoisEntre(date,jusqua){
  var k=String(date||'').slice(0,7), fin=String(jusqua||'').slice(0,7), out=[];
  if(!/^\d{4}-\d{2}$/.test(k))return [date];
  if(!/^\d{4}-\d{2}$/.test(fin)||fin<k)fin=k;
  var j=String(date).slice(8,10)||'01';
  while(k<=fin&&out.length<60){
    var y=+k.slice(0,4), m=+k.slice(5,7), nb=new Date(y,m,0).getDate();
    out.push(k+'-'+String(Math.min(+j,nb)).padStart(2,'0'));
    k=nextMonthKey(k);
  }
  return out;
}
function cpaAjouterRapide(){
  var f=CPA.f, F=cpaFirmeDe(f.firme), plan=cpaPlans(F).find(function(p){return p.id===f.plan});
  var pu=parseFloat(String(f.pu).replace(',','.'))||0;
  if(!String(f.firme||'').trim()&&!pu){cpaToast('Choisis une prop firm ou saisis un prix');return}
  var qte=Math.max(1,parseInt(f.qte,10)||1);
  var dates=f.mois?cpaMoisEntre(f.date,f.jusqua):[f.date||todayISO()];
  var lib=cpaLibelle(f,F,plan);
  cpaPousser({kind:'dep',date:dates[0],dates:dates.length>1?dates:null,firme:F?F.nom:String(f.firme||'').trim(),libelle:lib,qte:qte,pu:pu,
    type:f.type,rembourse:f.type==='rembourse',compte:String(f.compte||'').trim(),note:String(f.note||'').trim(),source:'Saisie rapide'});
  // On garde la firme, la formule et la date : l'achat suivant est souvent le même.
  f.qte=1; f.compte=''; f.note=''; f.mois=false;
  cpaGauche();
  cpaToast(cpPlur(qte*dates.length,'ligne ajoutée','lignes ajoutées')+' au lot');
}

/* ─── Le lot ─── */
function cpaPousser(g){
  g.id=uid(); g.t=Date.now(); g.qte=Math.max(1,parseInt(g.qte,10)||1); g.pu=Math.round((Number(g.pu)||0)*100)/100;
  g.doublon=cpaDoublon(g); g.garde=!g.doublon;
  CPA.lot.unshift(g); cpaLot();
  return g;
}
function cpaDoublon(g){
  var K=typeof cpFirmeCle==='function'?cpFirmeCle:cpCle, a=acctData(), k=K(g.firme);
  if(g.ref){
    var ref=String(g.ref).toLowerCase();
    if(a.expenses.concat(a.payouts).some(function(r){return String(r.comment||'').toLowerCase().indexOf(ref)>=0}))return 'Facture déjà enregistrée';
  }
  var date=g.date;
  if(g.kind==='pay'){
    if(a.payouts.some(function(r){return r.date===date&&Math.abs((Number(r.amount)||0)-g.pu*g.qte)<0.01}))return 'Même payout déjà enregistré';
  }else if(g.pu>0&&a.expenses.some(function(r){return r.date===date&&Math.abs((Number(r.price)||0)-g.pu)<0.01&&(!k||k==='_'||K(r.propfirm)===k)}))return 'Même dépense déjà dans ta compta';
  if(CPA.lot.some(function(x){return x.kind===g.kind&&x.date===date&&Math.abs(x.pu-g.pu)<0.01&&K(x.firme)===k&&x.qte===g.qte&&g.source!=='Saisie rapide'&&!(g.lect&&x.lect===g.lect)&&x.id!==g.id}))return 'Déjà dans le lot';
  return '';
}
function cpaTotalLot(){
  var n=0,t=0;
  CPA.lot.forEach(function(g){if(!g.garde||g.lecture)return;var m=g.dates?g.dates.length:1;n+=g.kind==='pay'?m:g.qte*m;t+=(g.kind==='pay'?g.pu*g.qte:g.pu*g.qte)*m*(g.kind==='pay'?1:1)});
  return {n:n,t:t};
}
function cpaLot(){
  var h=document.querySelector('#cpa [data-slot=lot]');if(!h)return;
  var T=cpaTotalLot(), nDep=CPA.lot.filter(function(g){return g.garde&&!g.lecture&&g.kind!=='pay'}).length, nPay=CPA.lot.filter(function(g){return g.garde&&!g.lecture&&g.kind==='pay'}).length;
  var corps=CPA.lot.length?'<ul class="cpa-li">'+CPA.lot.map(cpaLigneHTML).join('')+'</ul>'
    :'<div class="cpa-lot-vide">'+cpaIco('doc')+'<b>Ton lot est vide</b><span>'+(CPA.mode==='pay'?'Ajoute un payout, dépose des certificats':'Ajoute un achat, dépose des factures')+' ou colle un tableau : les lignes arrivent ici pour que tu les relises.</span></div>';
  var quoi=nPay&&nDep?'lignes':nPay?'payouts':'dépenses';
  h.innerHTML='<header class="cpa-lot-h"><div><h3>Le lot</h3><span>'+(T.n?cpPlur(T.n,'ligne')+' · '+cpM(T.t):'Rien à enregistrer pour l\'instant')+'</span></div>'
    +(CPA.lot.length?'<button type="button" class="cpa-lien" onclick="cpaVider()">Vider</button>':'')+'</header>'
    +corps
    +'<footer class="cpa-lot-p"><button type="button" class="cp-btn cp-or cpa-go" '+(T.n?'':'disabled')+' onclick="cpaEnregistrer()">'+cpaIco('ok')
    +(T.n?'Enregistrer '+T.n+' '+(T.n>1?quoi:quoi.replace(/s$/,''))+' · '+cpM(T.t):'Enregistrer')+'</button></footer>';
}
function cpaLigneHTML(g){
  if(g.lecture)return '<li class="cpa-it lecture"><span class="cpa-it-l"><span class="cpa-roue"></span></span><div class="cpa-it-t"><b>'+esc(g.source||'Lecture')+'</b><span>'+esc(g.lecture)+'</span></div></li>';
  var m=g.dates?g.dates.length:1, tot=g.pu*g.qte*m;
  var date=g.date?new Date(g.date+'T00:00:00').toLocaleDateString('fr-FR',{day:'numeric',month:'short',year:'numeric'}):'Sans date';
  var meta=[date];
  if(g.dates)meta.push('chaque mois · '+m+' mois');
  if(g.compte)meta.push(g.compte+(g.comptes&&g.comptes.length>1&&g.compte.indexOf(' comptes')<0?' ('+g.comptes.length+' comptes)':''));
  if(g.kind==='pay'&&g.brut>0)meta.push('demandé '+cpM(g.brut));
  if(g.kind==='pay'&&!(g.brut>0)&&g.split>0)meta.push('split '+g.split+' %');
  if(g.kind==='pay'&&g.attente)meta.push('en attente');
  if(g.source)meta.push(g.source);
  var edit=CPA.edit===g.id;
  return '<li class="cpa-it'+(Date.now()-(g.t||0)<600?' neuf':'')+(g.garde?'':' off')+(g.kind==='pay'?' pay':'')+(edit?' edit':'')+(g.manque?' manque':'')+'">'
    +'<span class="cpa-it-l">'+(fLogo(g.firme)||'<span class="jd-flogo vide"></span>')+'</span>'
    +'<div class="cpa-it-t"><b>'+esc(g.libelle||g.firme||'Dépense à compléter')+'</b><span>'+meta.map(esc).join(' · ')+'</span>'
      +(g.doublon?'<button type="button" class="cpa-dbl'+(g.garde?' garde':'')+'" onclick="cpaGarder(\''+g.id+'\')" data-tip="'+(g.garde?'Retirer du lot':'L\'ajouter quand même')+'">'+esc(g.doublon)+(g.garde?' · gardée':' · ignorée')+'</button>':'')
      +(g.manque?'<em class="cpa-manque">'+esc(g.manque)+'</em>':'')
    +'</div>'
    +'<div class="cpa-it-m">'+(g.qte>1?'<i>×'+g.qte+'</i>':'')+'<b class="'+(tot?(g.kind==='pay'?(g.attente?'att':'in'):g.rembourse?'in':'out'):'')+'">'+((g.kind==='pay'||g.rembourse)&&tot?'+':'')+cpM(tot)+'</b></div>'
    +'<div class="cpa-it-a"><button type="button" onclick="cpaEditer(\''+g.id+'\')" aria-label="Modifier" data-tip="Modifier">'+cpaIco('crayon')+'</button>'
      +'<button type="button" onclick="cpaRetirer(\''+g.id+'\')" aria-label="Retirer" data-tip="Retirer">×</button></div>'
    +(edit?cpaEditHTML(g):'')
    +'</li>';
}
function cpaEditHTML(g){
  var c=function(k,l,v,t){return '<label class="cpa-champ"><span>'+l+'</span>'+(t==='usd'?'<span class="jd-usd">':'')
    +'<input '+(t&&t!=='usd'?'type="'+t+'"':t==='usd'?'type="number" step="0.01"':'')+(k==='firme'?' list="propfirm-list" autocomplete="off"':k==='compte'?' list="account-list" autocomplete="off"':'')
    +' value="'+esc(v)+'" onchange="cpaModifier(\''+g.id+'\',\''+k+'\',this.value)"/>'+(t==='usd'?'</span>':'')+'</label>'};
  return '<div class="cpa-ed">'
    +'<div class="cpa-seg mini"><button type="button" class="'+(g.kind!=='pay'?'on':'')+'" onclick="cpaModifier(\''+g.id+'\',\'kind\',\'dep\')">Dépense</button><button type="button" class="'+(g.kind==='pay'?'on':'')+'" onclick="cpaModifier(\''+g.id+'\',\'kind\',\'pay\')">Payout</button></div>'
    +'<div class="cpa-ed-g">'+c('date','Date',g.date,'date')+c('firme','Prop firm',g.firme)+c('libelle','Libellé',g.libelle)+c('compte','Compte',g.compte)
    +(g.kind==='pay'?c('brut','Demandé',g.brut||'','usd'):c('qte','Quantité',g.qte,'number'))+c('pu',g.kind==='pay'?'Reçu':'Prix unitaire',g.pu,'usd')+'</div></div>';
}
function cpaGroupe(id){return CPA.lot.find(function(x){return x.id===id})}
function cpaEditer(id){CPA.edit=CPA.edit===id?null:id;cpaLot()}
function cpaRetirer(id){CPA.lot=CPA.lot.filter(function(x){return x.id!==id});cpaLot()}
function cpaGarder(id){var g=cpaGroupe(id);if(g){g.garde=!g.garde;cpaLot()}}
function cpaModifier(id,k,v){
  var g=cpaGroupe(id);if(!g)return;
  if(k==='qte')v=Math.max(1,parseInt(v,10)||1);
  if(k==='pu'||k==='brut')v=Math.round((parseFloat(String(v).replace(',','.'))||0)*100)/100;
  if(k==='firme'){var F=cpaFirmeDe(v);if(F)v=F.nom}
  g[k]=v;
  // Un autre compte saisi : le payout groupé redevient celui d'un seul compte.
  if(k==='compte'&&g.comptes){delete g.comptes;delete g.groupe}
  if(k==='kind'&&v==='pay')g.qte=1;
  if(k==='date'&&g.dates)g.dates=null;
  if(g.manque&&g.pu>0&&g.firme&&g.date)g.manque='';
  g.doublon=cpaDoublon(Object.assign({},g,{source:''}));
  cpaLot();
}
function cpaVider(){
  cpfDialogue({titre:'Vider le lot ?',texte:'Les '+cpPlur(CPA.lot.length,'ligne')+' du lot seront retirées. Rien n\'a encore été enregistré.',ok:'Vider',danger:true})
    .then(function(r){if(r){CPA.lot=[];CPA.edit=null;cpaLot()}});
}

/* Le lot devient des lignes de la comptabilité. Un achat ×N donne N lignes
   (une par compte) reliées par `lot` ; chaque mois d'une répétition aussi. */
async function cpaEnregistrer(){
  var data=ensureAccountingShape(getUserData()), A=data.accounting;
  var nDep=0,nPay=0,tot=0,docs=[];
  var garde=CPA.lot.filter(function(g){return g.garde&&!g.lecture});
  garde.slice().reverse().forEach(function(g){
    var dates=g.dates||[g.date||todayISO()];
    var lot=(g.qte>1||dates.length>1)?uid():'';
    var com=[g.libelle,g.note,g.ref?'Facture '+g.ref:''].filter(Boolean).join(' · ');
    dates.forEach(function(d){
      if(g.kind==='pay'){
        var row={id:uid(),date:d,propfirm:g.firme||'',account:g.compte||'',amount:g.pu*g.qte,comment:com,recuSaisi:true};
        if(g.attente)row.attente=true;
        if(Number(g.brut)>0)row.brut=Number(g.brut);
        else if(Number(g.split)>0)row.split=Number(g.split);
        if(Array.isArray(g.comptes)&&g.comptes.length>1){row.comptes=g.comptes.slice();if(g.groupe)row.groupe=g.groupe}
        A.payouts.push(row); nPay++; tot+=row.amount;
        try{if(typeof cptaBrutAuto==='function')cptaBrutAuto(data,row);if(typeof cptaLigneVersCompte==='function')cptaLigneVersCompte(data,row,true)}catch(_){}
      }else{
        for(var i=0;i<g.qte;i++){
          var e={id:uid(),date:d,propfirm:g.firme||'',account:(i===0||g.qte===1)?(g.compte||''):'',price:g.rembourse?-Math.abs(g.pu):g.pu,validated:false,paidOut:false,comment:com};
          if(g.rembourse)e.rembourse=true;
          if(lot)e.lot=lot;
          A.expenses.push(e); nDep++; tot+=g.pu;
        }
      }
    });
    if(g.fichier)docs.push(g);
  });
  // Les factures lues rejoignent le coffre-fort (sur cet appareil).
  for(var j=0;j<docs.length;j++){
    var g=docs[j], id=uid();
    try{
      await vaultPut(id,g.fichier);
      data.vault.push({id:id,name:g.fichier.name,type:g.fichier.type,size:g.fichier.size,added:todayISO(),date:g.date||todayISO(),
        propfirm:g.firme||'',account:g.compte||'',amount:g.kind==='pay'&&!g.multi?g.pu*g.qte:0,doc:g.kind==='pay'&&!g.multi?'':'facture'});
    }catch(_){}
  }
  await saveUserData(data);
  CPA.lot=[]; CPA.edit=null;
  cpaFermer(true);
  if(typeof currentView!=='undefined'&&currentView==='compta-mensuel')renderMonthly();else if(typeof currentView!=='undefined'&&currentView==='compta-global')renderGlobal();
  cpaToast((nDep?cpPlur(nDep,'dépense ajoutée','dépenses ajoutées'):'')+(nDep&&nPay?' · ':'')+(nPay?cpPlur(nPay,'payout ajouté','payouts ajoutés'):'')+' · '+cpM(tot));
}

/* ─── Factures & reçus ─── */
function cpaFacturesHTML(){
  return '<div class="cpa-fact">'
    +'<label class="cpa-drop" ondragover="event.preventDefault();this.classList.add(\'sur\')" ondragleave="this.classList.remove(\'sur\')">'
      +'<input type="file" multiple accept="application/pdf,image/*,.txt,.eml" onchange="cpaFichiers(this.files);this.value=\'\'" hidden/>'
      +'<span class="cpa-drop-i">'+cpaIco('up')+'</span><b>'+(CPA.mode==='pay'?'Dépose tes certificats, reçus ou ton historique de payouts':'Dépose tes factures ou ton historique d\'achats')+'</b>'
      +'<span>PDF, photos, captures d\'écran ou mails enregistrés · plusieurs d\'un coup · une capture de ton historique de commandes, de ta banque ou de PayPal donne une ligne par achat</span><em class="cp-btn sm">Choisir des fichiers</em></label>'
    +'<div class="cpa-ou"><span>ou</span></div>'
    +'<label class="cpa-champ"><span>Colle le texte d\'un mail de confirmation ou d\'une facture</span>'
      +'<textarea id="cpa-mail" rows="5" placeholder="'+(CPA.mode==='pay'?'Your payout of $1,000.00 from Apex Trader Funding has been sent… Oct 3, 2026':'Receipt from Topstep… Amount paid $49.00… Date paid Oct 3, 2026')+'"></textarea></label>'
    +'<div class="cpa-act"><button type="button" class="cp-btn" onclick="cpaLireMail()">'+cpaIco('doc')+'Lire le texte</button></div>'
    +cpaLusHTML(CPA.lus.filter(function(l){return !l.tab}))
    +'<p class="cpa-aide">La lecture se fait dans ton navigateur : tes factures ne quittent pas ton appareil. Vérifie chaque ligne du lot avant d\'enregistrer — les factures lues sont aussi rangées dans le coffre-fort.</p>'
    +'</div>';
}
function cpaLu(nom,etat,txt,o){CPA.lus.unshift(Object.assign({nom:nom,etat:etat,txt:txt},o||{}));if(CPA.ong==='factures'||CPA.ong==='coller')cpaGauche()}
function cpaLireMail(){
  var t=document.getElementById('cpa-mail');
  var v=t?t.value:'';
  if(!v.trim()){cpaToast('Colle d\'abord le texte du mail');return}
  cpaPousserTout(cpaAnalyserTout(v),'Texte collé',null);
  if(t)t.value='';
}
async function cpaFichiers(files){
  var L=Array.prototype.slice.call(files||[]);
  if(!L.length)return;
  for(var i=0;i<L.length;i++){
    var f=L[i];
    var g=cpaPousser({kind:CPA.mode,lecture:'Lecture en cours…',source:f.name,qte:1,pu:0});
    try{
      var texte=await cpaTexteDe(f,function(m){g.lecture=m;cpaLot()});
      CPA.lot=CPA.lot.filter(function(x){return x.id!==g.id});
      cpaPousserTout(cpaAnalyserTout(texte||''),f.name,f);
    }catch(e){
      CPA.lot=CPA.lot.filter(function(x){return x.id!==g.id});
      cpaPousserLecture({},f.name,f,'Lecture impossible ('+(e&&e.message||'fichier')+')');
    }
  }
}
function cpaManque(g){var m=[];if(!(g.pu>0))m.push('montant');if(!g.date)m.push('date');if(!g.firme)m.push('prop firm');return m}
function cpaPousserLecture(r,nom,fichier,err,o){
  o=o||{};
  var manque=[];
  if(!r.montant)manque.push('montant');
  if(!r.date)manque.push('date');
  if(!r.firme)manque.push('prop firm');
  var g=cpaPousser({kind:CPA.mode==='pay'?'pay':(r.kind||'dep'),date:r.date||todayISO(),firme:r.firme||'',libelle:r.libelle||'',qte:r.qte||1,
    pu:r.montant?(r.montant/(r.qte||1)):0,type:r.type||'achat',compte:'',note:r.devise==='EUR'?'payé '+r.brutDevise:(r.paye?'payé '+r.paye:''),ref:r.ref||'',source:o.source||nom,fichier:fichier||null,
    lect:o.lect||'',multi:!!o.lect,manque:err||(manque.length?'À compléter : '+manque.join(', '):'')});
  if(manque.length===3&&!err)g.garde=false;
  if(!o.silence)cpaLu(nom,err||manque.length?'ko':'ok',err||(r.montant?(r.firme||'Firme ?')+' · '+cpM(r.montant)+(r.date?' · '+r.date.split('-').reverse().join('/'):''):'Rien trouvé : complète la ligne dans le lot'),{lect:g.id,sansF:r.firme?0:1,tab:!!o.tab});
  return g;
}
/* Ce qu'un fichier a donné : une facture (une ligne), ou un historique (une ligne par achat, dans l'ordre du document :
   la première en haut du lot ; le fichier ne rejoint le coffre-fort qu'une fois). */
function cpaPousserTout(R,nom,fichier,o){
  o=o||{};
  if(!R.historique){cpaPousserLecture(R[0]||{},nom,fichier,null,{tab:o.tab});return}
  var lect=uid(), n=R.length, sansF=0, tot=0, ec=R.ecartees||[];
  for(var i=n-1;i>=0;i--){var g=cpaPousserLecture(R[i],nom,i===0?fichier:null,null,{lect:lect,source:nom+' · '+(i+1)+'/'+n,silence:true});if(!g.firme)sansF++;tot+=g.pu*g.qte}
  var mots={};ec.forEach(function(e){mots[e.pourquoi]=(mots[e.pourquoi]||0)+1});
  var ecTxt=Object.keys(mots).map(function(k){return mots[k]+' '+k+(mots[k]>1&&!/^(pas|un )/.test(k)?'s':'')}).join(', ');
  var quoi=CPA.mode==='pay'?['payout lu','payouts lus']:['achat lu','achats lus'];
  cpaLu(nom,n&&!sansF?'ok':'ko',(n?n+' '+(n>1?quoi[1]:quoi[0])+' · '+cpM(tot):'Aucun '+(CPA.mode==='pay'?'payout':'achat de prop firm')+' trouvé')
    +(ec.length?' · '+ec.length+' écartée'+(ec.length>1?'s':'')+' ('+ecTxt+')':'')+(sansF?' · choisis la prop firm':''),
    {lect:lect,sansF:sansF,n:n,tab:!!o.tab,ec:ec.map(function(e){return {t:e.t,pq:e.pourquoi,x:e.x||null}}),ecOuv:!n&&ec.some(function(e){return e.x})});
  if(n>1)cpaToast(n+' '+(n>1?quoi[1]:quoi[0])+' dans '+nom);
}
/* Les lignes d'un fichier sans prop firm (son logo ne se lit pas) : un clic la donne à toutes. */
function cpaFirmeLecture(lect,id){
  var F=cpaFirmes().find(function(x){return x.id===id});if(!F)return;
  CPA.lot.forEach(function(g){
    if(g.lect!==lect&&g.id!==lect||g.firme)return;
    g.firme=F.nom;g.libelle=[F.nom,g.libelle].filter(Boolean).join(' ').trim();
    var m=cpaManque(g);g.manque=m.length?'À compléter : '+m.join(', '):'';
    var d=cpaDoublon(Object.assign({},g,{source:''}));if(d&&!g.doublon)g.garde=false;g.doublon=d;
  });
  CPA.lus.forEach(function(l){if(l.lect===lect){l.sansF=0;l.etat='ok';l.txt=String(l.txt||'').replace(/ · choisis la prop firm$/,'')+' · '+F.nom}});
  cpaGauche();cpaLot();
}
function cpaScript(url){
  return new Promise(function(ok,ko){
    var s=document.createElement('script');s.src=url;s.async=true;s.crossOrigin='anonymous';
    s.onload=ok;s.onerror=function(){ko(new Error('bibliothèque indisponible'))};document.head.appendChild(s);
  });
}
async function cpaTexteDe(f,etape){
  var type=f.type||'', nom=String(f.name||'').toLowerCase();
  if(/^text\//.test(type)||/\.(txt|eml)$/.test(nom))return await f.text();
  if(type==='application/pdf'||/\.pdf$/.test(nom)){
    etape('Lecture du PDF…');
    if(!window.pdfjsLib){await cpaScript(CPA_PDF);window.pdfjsLib.GlobalWorkerOptions.workerSrc=CPA_PDF_W}
    var doc=await window.pdfjsLib.getDocument({data:await f.arrayBuffer()}).promise, out='';
    // un historique peut faire plusieurs pages : jusqu'à 12
    for(var p=1;p<=Math.min(doc.numPages,12);p++){
      var page=await doc.getPage(p), c=await page.getTextContent();
      out+=cpaPdfLignes(c.items)+'\n';
    }
    if(out.replace(/\s/g,'').length>30)return out;
    // Un PDF scanné n'a pas de texte : on lit l'image de la première page.
    etape('PDF scanné : lecture de l\'image…');
    var pg=await doc.getPage(1), vp=pg.getViewport({scale:2}), cv=document.createElement('canvas');
    cv.width=vp.width;cv.height=vp.height;
    await pg.render({canvasContext:cv.getContext('2d'),viewport:vp}).promise;
    return await cpaOcr(cv,etape);
  }
  if(/^image\//.test(type)||/\.(png|jpe?g|webp|gif|bmp)$/.test(nom))return await cpaOcr(f,etape);
  throw new Error('format non lu');
}
/* ─── Lire une image ───
   Deux moteurs, tous deux dans le navigateur (l'image ne quitte jamais l'appareil) :
   - PaddleOCR (outils/ocr/, servi depuis ocr/<version>/ : le détecteur de lignes PP-OCRv6 tiny et la reconnaissance latine
     PP-OCRv5 mobile, sur ONNX Runtime Web), dans un worker : la page ne se fige pas. Choisi sur un banc de vingt captures
     (tableaux sombres et clairs, téléphone, WhatsApp, banque, PayPal, photo d'écran) : il les lit toutes, là où Tesseract
     rate une photo d'écran et des lignes d'un écran entier. ~24 Mo la première fois, puis le cache du lecteur.
   - Tesseract.js, l'ancien moteur, si le navigateur ne sait pas faire tourner le premier (pas de worker module, pas
     d'OffscreenCanvas ou de WebAssembly SIMD) ou s'il échoue. */
var CPA_OCR_DIR='/ocr/1/';
function cpaPaddlePossible(){
  try{return typeof Worker==='function'&&typeof OffscreenCanvas==='function'&&typeof createImageBitmap==='function'&&typeof WebAssembly==='object'
    &&WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,10,1,8,0,65,0,253,15,253,98,11]))}catch(_){return false}
}
async function cpaBitmap(img){
  if(typeof ImageBitmap!=='undefined'&&img instanceof ImageBitmap)return img;
  try{return await createImageBitmap(img)}catch(e){
    // Safari décode le HEIC d'un iPhone par une image, Chrome jamais
    if(img instanceof Blob){var u=URL.createObjectURL(img);try{var im=new Image();im.src=u;await im.decode();return await createImageBitmap(im)}catch(_){}finally{URL.revokeObjectURL(u)}}
    throw new Error(/heic|heif/i.test(String(img&&img.type||img&&img.name||''))?'photo HEIC : exporte-la en JPEG ou fais une capture d\'écran':'image illisible');
  }
}
function cpaPaddleLire(bmp,etape){
  return new Promise(function(ok,ko){
    if(!CPA.pw){
      var w;try{w=new Worker(CPA_OCR_DIR+'lecteur.mjs',{type:'module'})}catch(e){ko(e);return}
      CPA.pw=w;CPA.pwN=CPA.pwN||0;CPA.pwQ={};
      w.onmessage=function(e){var m=e.data||{}, q=CPA.pwQ[m.id];if(!q)return;q.vu=Date.now();
        if(m.t==='etat'){q.etape(m.p!=null&&m.p<1?m.txt+' · '+Math.round(m.p*100)+' %':m.txt+'…');return}
        clearInterval(q.veille);delete CPA.pwQ[m.id];if(m.t==='fini')q.ok(m);else q.ko(new Error(m.msg||'lecture impossible'))};
      w.onerror=function(e){if(e&&e.preventDefault)e.preventDefault();cpaPaddleArret('moteur indisponible')};
    }
    var id=++CPA.pwN, q={ok:ok,ko:ko,etape:etape,vu:Date.now()};
    // sans nouvelles pendant deux minutes (un téléchargement coupé, un appareil à bout de mémoire) : l'ancien moteur prend le relais
    q.veille=setInterval(function(){if(Date.now()-q.vu>120000)cpaPaddleArret('moteur sans réponse')},5000);
    CPA.pwQ[id]=q;
    try{CPA.pw.postMessage({t:'lire',id:id,image:bmp},[bmp])}catch(e){clearInterval(q.veille);delete CPA.pwQ[id];ko(e)}
  });
}
function cpaPaddleArret(msg){
  var Q=CPA.pwQ||{};CPA.pwQ={};
  Object.keys(Q).forEach(function(k){clearInterval(Q[k].veille);Q[k].ko(new Error(msg))});
  try{CPA.pw&&CPA.pw.terminate()}catch(_){}
  CPA.pw=null;CPA.pwKo=true;
}
/* Une image très haute (une capture qui défile) se lit par morceaux qui se chevauchent : le détecteur la verrait sinon trop
   petite. Les lignes d'un chevauchement, lues deux fois, ne comptent qu'une fois. */
async function cpaPaddleImage(img,etape){
  var bmp=await cpaBitmap(img), W=bmp.width, H=bmp.height, haut=Math.round(W*1.6);
  var L=[];
  var lignes=function(items,dy){return (items||[]).filter(function(it){return it.text&&String(it.text).trim()}).map(function(it){
    var xs=it.poly.map(function(p){return p[0]}), ys=it.poly.map(function(p){return p[1]+dy});
    var y0=Math.min.apply(null,ys), y1=Math.max.apply(null,ys);
    return {t:String(it.text).replace(/\s+/g,' ').trim(),x:Math.min.apply(null,xs),x1:Math.max.apply(null,xs),c:(y0+y1)/2,h:y1-y0};
  })};
  if(H<=W*2.4){var r=await cpaPaddleLire(bmp,etape);return lignes(r.items,0)}
  var pas=Math.round(haut*0.8), n=Math.ceil((H-haut)/pas)+1;
  for(var i=0;i<n;i++){
    var y=Math.min(i*pas,H-haut), t=await createImageBitmap(bmp,0,y,W,haut);
    var r2=await cpaPaddleLire(t,i?function(){}:function(m){etape(/^Lecture/.test(m)?'Lecture de l’image · 1/'+n+'…':m)});
    if(i+1<n)etape('Lecture de l’image · '+(i+2)+'/'+n+'…');
    // une ligne coupée par le bord d'un morceau est lue en entier par son voisin : elle ne compte que là
    lignes(r2.items,y).forEach(function(l){
      var m=l.h*.5+4;if((y>0&&l.c-l.h/2<y+m)||(y+haut<H&&l.c+l.h/2>y+haut-m))return;
      if(!L.some(function(o){var dy=Math.min(o.c+o.h/2,l.c+l.h/2)-Math.max(o.c-o.h/2,l.c-l.h/2), dx=Math.min(o.x1,l.x1)-Math.max(o.x,l.x);
        return dy>Math.min(o.h,l.h)*.5&&dx>Math.min(o.x1-o.x,l.x1-l.x)*.5}))L.push(l)});
  }
  try{bmp.close()}catch(_){}
  return L;
}
async function cpaOcr(img,etape){
  if(!CPA.pwKo&&cpaPaddlePossible()){
    try{
      etape('Préparation de la lecture…');
      return cpaRangees(await cpaPaddleImage(img,etape));
    }catch(e){
      try{console.warn('Lecture : PaddleOCR indisponible, Tesseract prend le relais —',e&&e.message)}catch(_){}
      if(!CPA.pwKo&&/HEIC|illisible/.test(String(e&&e.message)))throw e;
      CPA.pwKo=true;
    }
  }
  return cpaOcrTesseract(img,etape);
}
async function cpaOcrTesseract(img,etape){
  etape('Lecture de l\'image (la première fois prend quelques secondes)…');
  if(!window.Tesseract)await cpaScript(CPA_OCR);
  if(!CPA.ocr)CPA.ocr=await window.Tesseract.createWorker('eng');
  var src=img;try{src=await cpaOcrPrep(img)}catch(_){src=img}
  var r=await CPA.ocr.recognize(src,{},{text:true,blocks:true}), d=(r&&r.data)||{};
  return cpaOcrLignes(d)||d.text||'';
}
/* L'image prête à lire pour Tesseract : agrandie quand le texte est petit (une capture d'écran), en gris, inversée quand le
   fond est sombre (le tableau de bord d'une prop firm) — la lecture y gagne beaucoup. */
async function cpaOcrPrep(img){
  var bmp=img instanceof HTMLCanvasElement?img:await createImageBitmap(img);
  var w=bmp.width, h=bmp.height;if(!w||!h)return img;
  var k=w<1400?Math.min(2,2800/w):1;if(w*h*k*k>16e6)k=Math.sqrt(16e6/(w*h));
  var cv=document.createElement('canvas');cv.width=Math.max(1,Math.round(w*k));cv.height=Math.max(1,Math.round(h*k));
  var x=cv.getContext('2d',{willReadFrequently:true});x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(bmp,0,0,cv.width,cv.height);
  var id=x.getImageData(0,0,cv.width,cv.height), D=id.data, sm=0, n=0, i;
  for(i=0;i<D.length;i+=64){sm+=.299*D[i]+.587*D[i+1]+.114*D[i+2];n++}
  var sombre=n&&sm/n<110;
  for(i=0;i<D.length;i+=4){var g=.299*D[i]+.587*D[i+1]+.114*D[i+2];if(sombre)g=255-g;D[i]=D[i+1]=D[i+2]=g}
  x.putImageData(id,0,0);
  if(bmp!==img&&bmp.close)try{bmp.close()}catch(_){}
  return cv;
}
/* Les lignes lues, remises à leur hauteur : ce qui est à la même hauteur forme une ligne, de gauche à droite (une table que
   la lecture découpe en colonnes redevient une ligne par achat). */
function cpaOcrLignes(d){
  var L=[];
  (d.blocks||[]).forEach(function(b){(b.paragraphs||[]).forEach(function(pa){(pa.lines||[]).forEach(function(li){
    var tx=String(li.text||'').replace(/\s+/g,' ').trim();if(tx&&li.bbox)L.push({t:tx,x:li.bbox.x0,x1:li.bbox.x1,c:(li.bbox.y0+li.bbox.y1)/2,h:li.bbox.y1-li.bbox.y0})})})});
  return cpaRangees(L);
}
/* Un relevé à colonnes Débit / Crédit, ses montants sans signe : le signe vient de la colonne (le crédit d'un payout, le
   débit d'un achat). */
var CPA_COL_DEB=/^(debits?|withdrawals?|money out|sorties?|depenses?|paid out|montant debit)$/, CPA_COL_CRE=/^(credits?|deposits?|money in|entrees?|recettes?|paid in|montant credit)$/;
function cpaRangees(L){
  if(!L.length)return '';
  L.sort(function(a,b){return a.c-b.c});
  var rows=[];
  L.forEach(function(l){var r=rows[rows.length-1];if(r&&Math.abs(l.c-r.c)<=Math.max(3,Math.min(l.h,r.h)*.5))r.l.push(l);else rows.push({c:l.c,h:l.h,l:[l]})});
  var cD=null, cC=null, mil=function(l){return (l.x+(l.x1!=null?l.x1:l.x))/2};
  rows.forEach(function(r){
    var d=null, c=null;
    r.l.forEach(function(l){var w=cpaSansAccent(l.t).toLowerCase().replace(/[^a-z ]/g,'').trim();if(CPA_COL_DEB.test(w))d=l;if(CPA_COL_CRE.test(w))c=l});
    if(d&&c&&cD==null&&Math.abs(mil(d)-mil(c))>30){cD=mil(d);cC=mil(c);return}
    if(cD!=null)r.l.forEach(function(l){var v=l.t.trim();
      if(/^\d[\d\s.,  ]*[.,]\d{2}$/.test(v)){var m=mil(l);l.t=(Math.abs(m-cC)<Math.abs(m-cD)?'+':'-')+v}});
  });
  return rows.map(function(r){return r.l.sort(function(a,b){return a.x-b.x}).map(function(l){return l.t}).join('   ')}).join('\n');
}
/* Les lignes d'une page de PDF : les morceaux à la même hauteur forment une ligne, de gauche à droite. */
function cpaPdfLignes(items){
  var L=(items||[]).filter(function(it){return it&&it.str&&it.str.trim()}).map(function(it){var h=Math.abs(it.transform[3])||Math.abs(it.height)||8;
    // le PDF compte la hauteur depuis le bas de la page : on la retourne pour lire de haut en bas
    return {t:String(it.str).trim(),x:it.transform[4],x1:it.transform[4]+(it.width||0),c:-it.transform[5],h:h}});
  return cpaRangees(L).replace(/   /g,' ');
}

/* Ce que dit une facture : firme, montant total, date, taille, quantité, type, numéro. */
var CPA_MOIS={jan:1,janv:1,january:1,janvier:1,feb:2,fev:2,fevr:2,february:2,fevrier:2,mar:3,march:3,mars:3,apr:4,avr:4,april:4,avril:4,may:5,mai:5,
  jun:6,june:6,juin:6,jul:7,juil:7,july:7,juillet:7,aug:8,aou:8,august:8,aout:8,sep:9,sept:9,september:9,septembre:9,oct:10,october:10,octobre:10,
  nov:11,november:11,novembre:11,dec:12,december:12,decembre:12};
function cpaSansAccent(s){return String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'')}
function cpaNombre(s){
  s=String(s).replace(/[\s  ']/g,'');
  var v=s.lastIndexOf(','), p=s.lastIndexOf('.');
  if(v>=0&&p>=0){if(v>p)s=s.replace(/\./g,'').replace(',','.');else s=s.replace(/,/g,'')}
  else if(v>=0)s=/,\d{1,2}$/.test(s)?s.replace(/\./g,'').replace(',','.'):s.replace(/,/g,'');
  else if(p>=0&&/\.\d{3}$/.test(s)&&s.split('.').length>1&&!/\.\d{1,2}$/.test(s))s=s.replace(/\./g,'');
  var n=parseFloat(s);return isNaN(n)?0:n;
}
function cpaAnglais(t){var T=cpaSansAccent(t).toLowerCase();return /\b(receipt|invoice|amount|paid|total|order|date)\b/.test(T)&&!/\b(facture|montant|paye|commande|operations?|virement|prelevement)\b/.test(T)}
function cpaJourPlus(iso,n){var m=/^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso||''));if(!m)return '';var t=new Date(Date.UTC(+m[1],+m[2]-1,+m[3]+(n||0)));
  return t.getUTCFullYear()+'-'+String(t.getUTCMonth()+1).padStart(2,'0')+'-'+String(t.getUTCDate()).padStart(2,'0')}
/* Les mots d'un jour proche (l'en-tête d'un jour dans une appli de banque, PayPal, le Wallet), et ce qu'une lecture en fait
   souvent (« Avjourghui ») : un mot de plus de six lettres se reconnaît à deux lettres près. */
var CPA_REL=[['aujourdhui',0],['aujourd',0],['today',0],['hier',-1],['yesterday',-1],['avanthier',-2]];
var CPA_JSEM={dimanche:0,sunday:0,dim:0,sun:0,lundi:1,monday:1,lun:1,mon:1,mardi:2,tuesday:2,tue:2,tues:2,mercredi:3,wednesday:3,mer:3,wed:3,
  jeudi:4,thursday:4,jeu:4,thu:4,thur:4,thurs:4,vendredi:5,friday:5,ven:5,fri:5,samedi:6,saturday:6,sam:6,sat:6};
function cpaLev(a,b){if(Math.abs(a.length-b.length)>2)return 9;var p=[],i,j;for(j=0;j<=b.length;j++)p[j]=j;
  for(i=1;i<=a.length;i++){var c=[i];for(j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[b.length]}
function cpaRelatif(mot){
  var w=String(mot||'').replace(/[^a-z]/g,'');if(w.length<4)return null;
  for(var i=0;i<CPA_REL.length;i++){var r=CPA_REL[i][0];if(w===r||(w.length>=7&&r.length>=7&&cpaLev(w,r)<=2))return CPA_REL[i][1]}
  return null;
}
/* Les dates d'un texte. Avec o.souple (un historique dont les lignes n'ont pas leur année : une appli de banque, PayPal,
   le Wallet), aussi « 3 octobre », « Oct 3 », « 2 oct. » (l'année de la plus récente qui n'est pas dans le futur) et
   « Aujourd'hui », « Hier », « Yesterday », « il y a 3 jours ». */
function cpaDates(t,ang,o){
  var out=[], T=cpaSansAccent(t).toLowerCase(), m, re, pris=[];
  var anglais=ang==null?cpaAnglais(t):!!ang, auj=todayISO();
  var pousse=function(y,mo,d,i,l){
    y=+y;if(y<100)y+=2000;mo=+mo;d=+d;
    if(y<2018||y>2100||mo<1||mo>12||d<1||d>31)return;
    var iso=y+'-'+String(mo).padStart(2,'0')+'-'+String(d).padStart(2,'0');
    if(iso>auj.replace(/^(\d{4})/,function(a){return String(+a+1)}))return;
    out.push({iso:iso,i:i,l:l||0});pris.push([i,i+(l||1)]);
  };
  var libre=function(i,l){return !pris.some(function(p){return i<p[1]&&i+l>p[0]})};
  // une date ISO, l'heure parfois collée par la lecture (« 2026-09-2018:40 »)
  re=/\b(20\d{2})[-\/.](\d{1,2})[-\/.](\d{1,2})(?=\b|\d{1,2}:\d{2})/g;while((m=re.exec(T)))pousse(m[1],m[2],m[3],m.index,m[0].length);
  re=/\b(\d{1,2})[\/.\-](\d{1,2})[\/.\-](20\d{2}|\d{2})\b/g;
  while((m=re.exec(T))){
    if(!libre(m.index,m[0].length))continue;
    var a=+m[1],b=+m[2];
    if(a>12)pousse(m[3],b,a,m.index,m[0].length);else if(b>12)pousse(m[3],a,b,m.index,m[0].length);
    else if(anglais)pousse(m[3],a,b,m.index,m[0].length);else pousse(m[3],b,a,m.index,m[0].length);
  }
  re=/\b([a-z]{3,9})\.?\s*(\d{1,2})(?:st|nd|rd|th)?\s*,?\s*(20\d{2})\b/g;while((m=re.exec(T)))if(CPA_MOIS[m[1]])pousse(m[3],CPA_MOIS[m[1]],m[2],m.index,m[0].length);
  re=/\b(\d{1,2})(?:er)?\s*([a-z]{3,9})\.?\s*,?\s*(20\d{2})\b/g;while((m=re.exec(T)))if(CPA_MOIS[m[2]]&&libre(m.index,m[0].length))pousse(m[3],CPA_MOIS[m[2]],m[1],m.index,m[0].length);
  if(o&&o.souple){
    var annee=function(mo,d){var y=+auj.slice(0,4), iso=y+'-'+String(mo).padStart(2,'0')+'-'+String(d).padStart(2,'0');return iso>cpaJourPlus(auj,1)?y-1:y};
    // « 3 octobre », « 2 oct. » (le jour avant le mois d'abord : « mar. 14 oct. » est le 14 octobre, pas le 14 mars)
    re=/\b(\d{1,2})(?:er)?\s*([a-z]{3,9})\b\.?/g;while((m=re.exec(T)))if(CPA_MOIS[m[2]]&&libre(m.index,m[0].length))pousse(annee(CPA_MOIS[m[2]],m[1]),CPA_MOIS[m[2]],m[1],m.index,m[0].length);
    // « Oct 3 », et « Oct 3, 14:32 » (une heure après le jour) ; pas « mar 14:32 » (une heure), ni « Sep 15, 25 » (une année)
    re=/\b([a-z]{3,9})\.?\s*(\d{1,2})(?:st|nd|rd|th)?\b(?![:.\/]\d|\s*,?\s*(?:20)?\d{2}\b(?![:.,]\d))/g;while((m=re.exec(T)))if(CPA_MOIS[m[1]]&&libre(m.index,m[0].length))pousse(annee(CPA_MOIS[m[1]],m[2]),CPA_MOIS[m[1]],m[2],m.index,m[0].length);
    // « 03/10 » d'un relevé de banque (« CARTE 03/10 APEX… ») : le jour d'abord en français, le mois d'abord en anglais
    re=/(\d{1,2})\/(\d{1,2})(?![\/\d]|[.,]\d)/g;
    while((m=re.exec(T))){
      var pc=m.index?T.charAt(m.index-1):' ';
      if(/[\d\/.,]/.test(pc)||/\bp(?:age|\.)?\s*$/.test(T.slice(Math.max(0,m.index-6),m.index))||!libre(m.index,m[0].length))continue;
      var u=+m[1],w=+m[2],jj,mm;
      if(u>12){jj=u;mm=w}else if(w>12){jj=w;mm=u}else if(anglais){mm=u;jj=w}else{jj=u;mm=w}
      if(mm>=1&&mm<=12&&jj>=1&&jj<=31)pousse(annee(mm,jj),mm,jj,m.index,m[0].length);
    }
    // « Aujourd'hui », « Hier », « il y a 3 jours », « 2 days ago »
    re=/[a-z']{4,}/g;while((m=re.exec(T))){var r=cpaRelatif(m[0]);if(r!=null&&libre(m.index,m[0].length)){var x=cpaJourPlus(auj,r);out.push({iso:x,i:m.index,l:m[0].length,rel:1});pris.push([m.index,m.index+m[0].length])}}
    re=/\b(?:il y a|ago)?\s*(\d{1,2})\s*(?:jours?|days?)\b(?:\s*ago)?/g;while((m=re.exec(T)))if(/il y a|ago/.test(m[0])&&+m[1]<32&&libre(m.index,m[0].length)){out.push({iso:cpaJourPlus(auj,-m[1]),i:m.index,l:m[0].length,rel:1});pris.push([m.index,m.index+m[0].length])}
    out.sort(function(a,b){return a.i-b.i});
  }
  return out;
}
/* Un jour de la semaine seul (l'en-tête « Lundi » d'une appli) : le plus récent avant aujourd'hui, six jours au plus. */
function cpaJourSemaine(t){
  var w=cpaSansAccent(t).toLowerCase().replace(/[^a-z]/g,'');if(!(w in CPA_JSEM))return null;
  var auj=todayISO(), j=new Date(auj+'T12:00:00Z').getUTCDay(), n=(j-CPA_JSEM[w]+7)%7||7;
  return cpaJourPlus(auj,-n);
}
function cpaMontants(t){
  return cpaMontantsSignes(t).filter(function(x){return x.s>=0}).map(function(x){return {v:x.v,dev:x.dev,i:x.i}});
}
/* Les montants d'un texte, avec leur signe (s : -1 un débit « -167,00 € », +1 un crédit « +2 450,00 € », 0 sans signe).
   Un nombre suivi du $ du montant d'après (« Oct 6, 2026 $129.00 », « Order #3301 $77.50 ») n'est pas un montant. */
function cpaMontantsSignes(t,o){
  t=String(t||'');
  // le $ après un nombre ne vaut que s'il n'ouvre pas le montant suivant ; « € » et « USD » après un nombre, toujours
  var out=[], m, N='(\\d{1,3}(?:[ ,.\\u00a0\\u202f]\\d{3})*(?:[.,]\\d{1,2})?|\\d+(?:[.,]\\d{1,2})?)', DEV='(US\\s?\\$|\\$\\s?US|USD|EUR|€|\\$)',
    DEV2='(US\\s?\\$|\\$\\s?US|USD|EUR|€|\\$(?![ \\u00a0]?[-−+]?\\d))', SG='([-−–—“+]\\s?)?';
  var re=new RegExp(SG+DEV+'\\s?'+SG+N+'|'+SG+N+'\\s?'+DEV2,'gi');
  while((m=re.exec(t))){
    var dev=(m[2]||m[7]||'').toUpperCase(), v=cpaNombre(m[4]||m[6]), sg=m[1]||m[3]||m[5]||'';
    if(!(v>0))continue;
    // Un signe collé à un mot (« N-5 $ ») n'en est pas un : seulement en tête de ligne ou après une espace.
    var av=m.index>0?t.charAt(m.index-1):' ';
    var sig=/[-−–—“]/.test(sg)&&/[\s(|:;]/.test(av)?-1:/\+/.test(sg)?1:0;
    out.push({v:v,dev:/EUR|€/.test(dev)?'EUR':'USD',i:m.index,s:sig,fin:m.index+m[0].length});
  }
  // o.nus : un historique dont aucun montant n'a de symbole (« 130.00 » sous « Amount (USD) », « 153,20 » sous « Débit ») —
  // un nombre à deux décimales vaut alors un montant dans cette devise (ni une date « 02/10 », ni une heure, ni un pourcentage).
  if(o&&o.nus){
    var re2=/(^|[\s(|:;])([-−–—+]\s?)?(\d{1,3}(?:[ \u00a0\u202f.,]\d{3})*[.,]\d{2}|\d+[.,]\d{2})(?![\d%]|[\/:.,]\d)/g;
    while((m=re2.exec(t))){
      var i0=m.index+m[1].length;
      if(out.some(function(x){return i0<x.fin&&i0+m[0].length-m[1].length>x.i}))continue;
      var v2=cpaNombre(m[3]);if(!(v2>0))continue;
      out.push({v:v2,dev:o.nus,i:i0,s:/[-−–—]/.test(m[2]||'')?-1:/\+/.test(m[2]||'')?1:0,fin:m.index+m[0].length,nu:1});
    }
    out.sort(function(a,b){return a.i-b.i});
  }
  return out;
}
/* La prop firm qu'un texte nomme (une facture, un mail, une ligne de relevé) — celle qui y revient le plus : son nom, un alias,
   son site — avec ou sans son extension (« DAYTRADERS », « THE5ERS ») —, et le début d'un nom long que la banque a coupé
   (« FUNDED FUTURES NETW », « MYFUNDEDFUT », « TAKE PROFIT TRAD »). Un libellé de banque colle souvent l'intermédiaire de
   paiement devant (« PADDLE.NET* APEXTRAD », « PAYPAL *TOPSTEP »).
   Un nom lu dans le nom plus long d'une autre firme ne compte pas pour lui (« Blue Guardian » dans « Blue Guardian Futures »,
   « FTMO » dans « FTMO Futures »), sauf si sa firme a aussi ce nom plus long (un même site). Un nom qui est aussi une expression
   courante (CPA_VAGUES : « for traders », « instant funding », « leveraged », « propr » de « proprietary ») ne compte qu'écrit
   d'un seul tenant (« FORTRADERS », « instantfunding.io ») — 2 : seulement suivi d'une forme de société (« Leveraged Ltd »,
   « leveraged.com ») — et son début coupé par une banque ne compte jamais ; son site entier compte toujours.
   (24 octobre 2026 : près de 80 firmes dans le comparateur.) */
var CPA_VAGUES={fortraders:1,instantfunding:1,leveraged:2,propr:1};
var CPA_SOCIETE=/^(?:ltd|llc|inc|limited|gmbh|fzco|fze|fz|llp|plc|sro|sas|sarl|bv|pte|pty|corp|co|com|io|net|org|ai|trade|app)$/;
function cpaFirmeTexte(texte){
  var T=cpaSansAccent(String(texte||'')).toLowerCase(), best=null, score=0;
  var nk=function(w){return cpaSansAccent(w).toLowerCase().replace(/[^a-z0-9]/g,'')};
  var cands=cpaFirmes().map(function(f){var dom=f.site?String(f.site).replace(/^https?:\/\/(www\.)?/,'').split('/')[0]:'';
    return {nom:f.nom,mots:[f.nom].concat(dom?[dom,dom.split('.')[0]]:[]),dom:nk(dom)}});
  Object.keys(CPA_ALIAS).forEach(function(a){var c=cands.find(function(x){return x.nom===CPA_ALIAS[a]});if(c&&a.length>3)c.mots.push(a)});
  var Tc=T.replace(/[^a-z0-9]/g,''), Tw=(' '+T.replace(/[^a-z0-9]+/g,' ')+' ').split(' ');
  // un nom courant compte d'un seul tenant (1), ou suivi d'une forme de société (2) ; son début coupé par une banque, jamais
  var vagueOk=function(k){
    var v=CPA_VAGUES[k];if(!v)return true;
    for(var i=0;i<Tw.length;i++)if(Tw[i]===k&&(v===1||CPA_SOCIETE.test(Tw[i+1]||'')))return true;
    return false;
  };
  var vaguePre=function(p){return Object.keys(CPA_VAGUES).some(function(v){return v.indexOf(p)===0||p.indexOf(v)===0})};
  var occ=[];
  cands.forEach(function(c,ci){c.mots.forEach(function(w){var k=nk(w);if(k.length<4||!vagueOk(k))return;
    for(var i=Tc.indexOf(k);i>=0;i=Tc.indexOf(k,i+1))occ.push({s:i,e:i+k.length,ci:ci})})});
  var couvert=function(o){return occ.some(function(p){
    return p.ci!==o.ci&&p.e-p.s>o.e-o.s&&p.s<=o.s&&p.e>=o.e&&!occ.some(function(q){return q.ci===o.ci&&q.s===p.s&&q.e===p.e})})};
  var sc=cands.map(function(){return 0});
  occ.forEach(function(o){if(!couvert(o))sc[o.ci]+=o.e-o.s});
  cands.forEach(function(c,ci){
    var pre=0;
    c.mots.forEach(function(w){
      var k=nk(w);
      if(k.length<4)return;
      if(Tc.indexOf(k)<0&&k.length>=10)for(var l=k.length-1;l>=9;l--)if(Tc.indexOf(k.slice(0,l))>=0){if(!vaguePre(k.slice(0,l)))pre=Math.max(pre,l);break}
    });
    var v=Math.max(sc[ci],pre);
    if(v>score){score=v;best=c.nom}
  });
  return best;
}
/* Ce qui reste d'un nom une fois retirés les mots qu'une appli de banque met partout (la carte, le paiement, le statut,
   le jour) : vide, la ligne n'a pas de nom. */
var CPA_GENERIQUE=/\b(?:mastercard|maestro|visa|amex|carte|card|cb|paiement|payment|paid|paye|payee|payes|payees|debit|credit|achat|purchase|prelevement|prlv|virement|vir|transfer|transfert|online|en ligne|contactless|sans contact|apple pay|google pay|terminee?|termine|completed?|en attente|pending|aujourd hui|aujourd|today|hier|yesterday|at|le|la|les|the|de|du|des|via|par|sur|a|en|et|and|on|operation|operations|transaction|transactions|eur|usd|us|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|monday|tuesday|wednesday|thursday|friday|saturday|sunday|lun|mar|mer|jeu|ven|sam|dim|mon|tue|wed|thu|fri|sat|sun)\b/g;
function cpaNom(s){
  var r=' '+cpaSansAccent(String(s||'')).toLowerCase().replace(/[^a-z0-9]+/g,' ')+' ';
  r=r.replace(CPA_GENERIQUE,' ').replace(/\s+/g,' ').trim();
  return /[a-z]{3,}/.test(r)?r:'';
}
function cpaTaux(){try{return typeof jdTaux==='function'?jdTaux(getUserData()):(typeof B30_TAUX_DEFAUT!=='undefined'?B30_TAUX_DEFAUT:1.13345)}catch(_){return 1.13345}}
function cpaAnalyser(texte){
  var t=String(texte||''), T=cpaSansAccent(t).toLowerCase(), r={};
  // La prop firm : son nom, un alias ou son site.
  var best=cpaFirmeTexte(t);
  if(best)r.firme=best;
  // Le montant : celui d'une ligne « total / payé », sinon le plus grand.
  var M=cpaMontants(t);
  if(M.length){
    var lignes=t.split(/\n/), pos=0, cle=[];
    lignes.forEach(function(l){
      var L=cpaSansAccent(l).toLowerCase();
      if(/(amount paid|total paid|grand total|total due|total charged|montant (paye|total|regle|debite)|total ttc|total\b|paid\b|paye\b|charged)/.test(L)&&!/sub-?total|sous-?total/.test(L))cle.push([pos,pos+l.length]);
      pos+=l.length+1;
    });
    var dans=M.filter(function(x){return cle.some(function(c){return x.i>=c[0]&&x.i<=c[1]})});
    var choix=dans.length?dans.reduce(function(a,b){return b.v>=a.v?b:a}):M.reduce(function(a,b){return b.v>a.v?b:a});
    // Ce qui n'est pas une dépense n'est pas un montant probable : la taille du compte ($50,000) n'en est pas un.
    if(!dans.length){var pet=M.filter(function(x){return x.v<5000});if(pet.length)choix=pet.reduce(function(a,b){return b.v>a.v?b:a})}
    r.devise=choix.dev;
    r.brutDevise=(choix.dev==='EUR'?cpNb(choix.v,2)+' €':cpM(choix.v));
    r.montant=Math.round((choix.dev==='EUR'?choix.v*cpaTaux():choix.v)*100)/100;
  }
  // La date : celle qui suit « date / paid / payé », sinon la première.
  var D=cpaDates(t);
  if(D.length){
    var k=T.search(/(date paid|paid on|payment date|date of issue|invoice date|order date|date de (paiement|facture|commande)|paye le|date)/);
    var d=k>=0?(D.filter(function(x){return x.i>=k}).sort(function(a,b){return a.i-b.i})[0]||D[0]):D[0];
    r.date=d.iso;
  }
  // Taille, quantité, type, numéro.
  var tm=T.match(/\b(25|50|75|100|150|200|250|300)\s?k\b/)||T.match(/\$\s?(25|50|75|100|150|200|250|300)[,.\s]?000\b/);
  if(tm)r.taille=+tm[1]*1000;
  var q=T.match(/\b(?:qty|quantity|quantite|qte)\s*[:x]?\s*(\d{1,2})\b/)||T.match(/\b(\d{1,2})\s*[x×]\s+(?:[a-z0-9$])/);
  if(q&&+q[1]>1&&+q[1]<50)r.qte=+q[1];
  if(/\b(payout|withdrawal|retrait|profit split|payment sent|transfer sent)\b/.test(T)&&!/\b(evaluation|challenge|combine|subscription|reset)\b/.test(T))r.kind='pay';
  r.type=/\breset\b|reinitialisation/.test(T)?'reset':/\bactivation\b/.test(T)?'activation':/subscription|abonnement|monthly|mensuel|renewal|renouvellement|recurring/.test(T)?'abonnement':'achat';
  var ref=t.match(/(?:invoice|receipt|order|facture|re[cç]u|commande)\s*(?:number|no\.?|n[°o]\.?|#)\s*:?\s*#?\s*([A-Z0-9][A-Z0-9-]{3,})/i);
  if(ref)r.ref=ref[1];
  // Le libellé : firme, taille, formule nommée dans la facture.
  var F=r.firme&&cpaFirmeDe(r.firme), plan=null;
  if(F)plan=cpaPlans(F).find(function(p){var n=cpaSansAccent(p.nom).toLowerCase();return n.length>2&&cpCle(p.nom)!==cpCle(F.nom)&&T.indexOf(n)>=0})||null;
  r.libelle=[r.firme,r.taille?cpaK(r.taille):'',plan?plan.nom:'',r.kind==='pay'?'Payout':(r.type!=='achat'?CPA_TYPE_LIB[r.type]:'')].filter(Boolean).join(' ');
  return r;
}

/* ─── Un historique : plusieurs achats dans un même fichier ───
   Retour d'un client, rapporté par l'utilisateur le 16 octobre 2026 : « sur le screen, ça ne capte qu'un compte alors
   qu'il y en avait une dizaine ». Une capture d'un historique de commandes ou de factures, ou un relevé de banque, a une
   ligne par achat — sa date et son montant sur la même ligne, ou sur deux lignes voisines (les cartes d'une appli de
   téléphone, le même décalage pour toutes) : chacune devient une ligne du lot. Ce qui n'a pas été payé (échoué, annulé,
   remboursé) est écarté et dit ; dans un relevé de banque (plusieurs firmes, ou des débits et des crédits), seules les
   lignes d'une prop firm restent, ses débits pour des dépenses, ses crédits pour des payouts. Une facture seule (ses dates
   et ses montants sur des lignes différentes) garde la lecture d'une facture (cpaAnalyser). */
var CPA_TAILLES=[25000,50000,75000,100000,150000,200000,250000,300000];
var CPA_SOMMAIRE=/\b(sub-?total|sous-?total|total|amount (?:due|paid)|montant (?:du|paye|total)|balance|solde|tax(?:es)?|tva|vat|discount|remise|coupon|reduction)\b/;
var CPA_PAS_PAYE=[[/\b(failed|declined|denied|reject\w*|echou\w*|refus\w*|rejet\w*)\b/,'échoué'],[/\b(refunded|refund|rembours\w*|chargeback)\b/,'remboursé'],
  [/\b(void(?:ed)?|cancel+ed|annul\w*|expired)\b/,'annulé'],[/\b(unpaid|impaye\w*)\b/,'impayé']];
function cpaHistorique(texte,mode){
  var t=String(texte||''), ang=cpaAnglais(t);
  // ce que la lecture d'une image confond : « S167.00 » pour « $167.00 » (dans une page qui a des dollars)
  if(/\$/.test(t))t=t.replace(/(^|[\s(])S(\d{1,3}(?:,\d{3})*\.\d{2})\b/g,'$1$$$2');
  var brut=t.split(/\r?\n/).map(function(l){return l.replace(/\s+/g,' ').trim()}).filter(Boolean);
  // Presque aucune ligne n'a son année (une appli de banque, PayPal, le Wallet) : les dates se lisent sans elle.
  var souple=brut.filter(function(x){return cpaDates(x,ang).length}).length<2;
  // Aucun montant n'a de symbole (« 130.00 » sous « Amount (USD) », « 153,20 » sous « Débit ») : un nombre à deux décimales
  // en est un, dans la devise que la page annonce.
  var nus=null;
  if(!brut.some(function(x){return cpaMontantsSignes(x).length})){var T0=cpaSansAccent(t).toLowerCase();nus=/€|\beur\b|\beuros?\b/.test(T0)&&!/\$|\busd\b/.test(T0)?'EUR':'USD'}
  var lire=function(x){return {t:x,T:cpaSansAccent(x).toLowerCase(),d:cpaDates(x,ang,{souple:souple}),m:cpaMontantsSignes(x,nus?{nus:nus}:null)}};
  var L=brut.map(lire);
  // un montant rond qui est une taille de compte ($50,000) n'est pas un prix
  var mt=function(x){return x.m.filter(function(a){return CPA_TAILLES.indexOf(a.v)<0})};
  var somm=function(x){return CPA_SOMMAIRE.test(x.T)&&!/#\s?\d|\b(order|commande|invoice|facture)\b/.test(x.T)};
  var sousTotal=function(x){return /\b(sub-?total|sous-?total|tax(?:es)?|tva|vat|discount|remise|coupon|reduction|shipping|frais de port)\b/.test(x.T)};
  var resteSans=function(x){var r=x.t;x.m.concat(x.d).slice().sort(function(a,b){return b.i-a.i}).forEach(function(z){r=r.slice(0,z.i)+' '+r.slice(z.fin||z.i+(z.l||0))});
    return r.replace(/\b\d{1,2}:\d{2}(?::\d{2})?\b/g,' ').replace(/[·•|,;:()\-–—]+/g,' ').replace(/\s+/g,' ').trim()};
  // Le jour en haut d'une case (PayPal : « 2 » puis « oct. » en dessous) : il rejoint sa ligne.
  for(var k=0;k<L.length-1;k++){
    var x=L[k], y=L[k+1], dj=/^(\d{1,2})\s+(\S.*)$/.exec(x.t), mo=/^([a-zA-Zéèûôàç]{3,9})\.?(?:\s+(.*))?$/.exec(y.t);
    if(dj&&mo&&+dj[1]>=1&&+dj[1]<=31&&mt(x).length&&!x.d.length&&!y.m.length&&CPA_MOIS[cpaSansAccent(mo[1]).toLowerCase()]){
      L[k]=lire(dj[1]+' '+mo[1]+'. '+dj[2]+(mo[2]?' · '+mo[2]:''));L.splice(k+1,1);
    }
  }
  // Le montant d'origine sous le montant débité (Revolut : « −153,20 € » puis « 14:32 −167,00 $ ») : il rejoint sa ligne.
  // Un montant seul sur sa ligne, centré à côté d'un nom sur deux lignes (le nom, puis « Paiement par carte ») : il rejoint
  // le nom au-dessus de lui.
  for(k=1;k<L.length;k++){
    if(!L[k].m.length||L[k].d.length||resteSans(L[k]))continue;
    var av=L[k-1], vers=null;
    if(av.m.length&&!av.m2){av.m2=L[k].m;vers=av}
    else if(!av.m.length&&!av.d.length&&!somm(av)&&av.t.length<=60){var j2=lire(av.t+' '+L[k].t);j2.d=[];L[k-1]=j2;vers=j2}
    if(vers){if(vers===av){av.t+=' · '+L[k].t;av.T=cpaSansAccent(av.t).toLowerCase()}L.splice(k,1);k--}
  }
  // La date (et le montant d'origine) sous le nom et le montant débité (une appli de banque : « Apex Trader Funding
  // −153,20 € », puis « Oct 3, 14:32 −167 $ ») : la ligne du dessous, qui n'a pas de nom, rejoint la sienne.
  for(k=1;k<L.length;k++){
    var y2=L[k], a2=L[k-1];
    if(!y2.d.length||!y2.m.length||cpaNom(resteSans(y2))||a2.d.length||!a2.m.length||!cpaNom(resteSans(a2))||somm(a2))continue;
    L[k-1]=lire(a2.t+' · '+y2.t);L.splice(k,1);k--;
  }
  var recs=[], pris={};
  var debutLigne=function(x){return /^(solde|balance|total|sub-?total|sous-?total|nouveau solde|ancien solde|opening balance|closing balance)\b/.test(x.T)};
  // Plusieurs achats côte à côte (des cartes en grille, une ligne de tableau qui en porte deux) : la k-ième date va avec le
  // k-ième montant.
  var couper=function(x,elts,apres){var c=elts.map(function(e,i){return apres?(i?elts[i-1].fin||elts[i-1].i+elts[i-1].l:0):(i?e.i:0)});
    return c.map(function(d,i){return x.t.slice(d,i+1<c.length?c[i+1]:x.t.length).trim()})};
  var paire=function(kd,km,base){
    var D=L[kd].d, M=mt(L[km]);
    var alterne=kd!==km||D.concat(M).sort(function(a,b){return a.i-b.i}).every(function(e,i,T){return !i||(D.indexOf(e)>=0)!==(D.indexOf(T[i-1])>=0)});
    if(D.length>=2&&M.length===D.length&&alterne){
      var sd=couper(L[kd],D,!/^\s*\S{0,2}$/.test(L[kd].t.slice(0,D[0].i))), sm=kd===km?null:couper(L[km],M,!/^\s*\S{0,2}$/.test(L[km].t.slice(0,M[0].i)));
      D.forEach(function(d,i){recs.push(Object.assign({},base,{zi:i,zt:(sm?sm[i]+' · ':'')+sd[i],date:d.iso,mt0:M[i]}))});
      return true;
    }
    recs.push(base);return false;
  };
  // 1. une ligne : sa date et son montant
  L.forEach(function(x,k){if(x.d.length&&mt(x).length&&!debutLigne(x)){pris[k]=1;paire(k,k,{k:k,lignes:[k],kd:k,km:k})}});
  var seuls=[];L.forEach(function(x,k){if(!pris[k]&&mt(x).length&&!x.d.length&&!somm(x))seuls.push(k)});
  // 2a. un jour en en-tête, et ses opérations dessous (une appli de banque : « Aujourd'hui », « Hier », « 3 octobre ») —
  //     seulement si un en-tête porte au moins deux opérations
  var entete=function(x){if(x.m.length)return null;
    if(x.d.length&&!/[a-z]{2,}\s+[a-z]{2,}\s+[a-z]{2,}/.test(resteSans(x).toLowerCase())&&resteSans(x).length<=24)return x.d[0].iso;
    if(!x.d.length&&x.t.length<=12){var j=cpaJourSemaine(x.t);if(j)return j}
    return null};
  var tetes=[];L.forEach(function(x,k){var j=entete(x);if(j)tetes.push({k:k,iso:j})});
  var parTete=tetes.map(function(h,i){var fin=i+1<tetes.length?tetes[i+1].k:L.length;return seuls.filter(function(k){return k>h.k&&k<fin}).length});
  if(tetes.length&&Math.max.apply(null,parTete)>=2){
    seuls.forEach(function(k){var h=null;tetes.forEach(function(x){if(x.k<k)h=x});if(!h)return;pris[k]=1;recs.push({k:k,lignes:[k],kd:-1,km:k,date:h.iso})});
  }else{
    // 2b. deux lignes voisines : le montant sur l'une, la date sur l'autre — le même décalage pour toutes
    var dateSeule=function(j){var y=L[j];return !!y&&!pris[j]&&y.d.length>0&&!mt(y).length};
    var nAp=seuls.filter(function(k){return dateSeule(k+1)}).length, nAv=seuls.filter(function(k){return dateSeule(k-1)}).length, dec=nAp>=nAv?1:-1;
    if(Math.max(nAp,nAv)>=2)seuls.forEach(function(k){var j=k+dec;if(!pris[k]&&dateSeule(j)){pris[k]=pris[j]=1;paire(j,k,{k:Math.min(k,j),lignes:[Math.min(k,j),Math.max(k,j)],kd:j,km:k})}});
  }
  // 3. une fiche par achat, chaque champ sur sa ligne (une page copiée telle quelle, dont le tableau est fait de blocs ; une
  //    carte d'appli ; les commandes d'une boutique au téléphone : « Order: », « Date: », « Total: ») : la date, le produit,
  //    le montant, le statut. Une fiche commence à une date seule (ou au n° de commande juste avant) et va jusqu'à la
  //    suivante ; son montant est le premier qui n'est ni un sous-total ni une taxe — le « Total » d'une commande en est un.
  if(recs.length<2){
    var num=function(j){var y=L[j];return !!y&&!y.d.length&&!mt(y).length&&/#\s?\d|\b(order|commande|invoice|facture)\b/.test(y.T)};
    var deb=[];L.forEach(function(x,k){if(x.d.length&&!mt(x).length)deb.push(k)});
    var blocs=[];
    deb.forEach(function(k,i){
      var a=num(k-1)&&(i===0||deb[i-1]<k-1)?k-1:k, b=i+1<deb.length?(num(deb[i+1]-1)&&deb[i+1]-1>k?deb[i+1]-1:deb[i+1]):L.length;
      var km=-1, jt=-1;for(var j=k+1;j<b;j++){if(mt(L[j]).length&&!sousTotal(L[j])){if(!somm(L[j])){km=j;break}if(jt<0)jt=j}}
      if(km<0)km=jt;
      if(km<0)return;
      var lg=[];for(var z=a;z<b;z++)lg.push(z);
      blocs.push({k:a,lignes:lg,kd:k,km:km});
    });
    if(blocs.length>=2)recs=blocs;
  }
  if(recs.length<2)return null;
  recs.sort(function(a,b){return a.k-b.k||(a.zi||0)-(b.zi||0)});
  // Le nom du marchand sur sa propre ligne (une appli de banque : « Apex Trader Funding », puis « 03/10/2026 −167,00 $ » ;
  // N26 : le nom, « Mastercard · 3 oct. », puis le montant) : une opération sans nom prend la ligne libre juste au-dessus
  // d'elle — celle d'en dessous seulement quand aucune ne marche au-dessus (une capture coupée en haut ne décale pas tout) —,
  // qui n'est ni une date, ni un montant, ni un total, ni un statut.
  var prises={};recs.forEach(function(r){r.lignes.forEach(function(k){prises[k]=1})});
  var stat=/^(paid|payee?s?|paye|completed?|succeeded|success|reussie?|validee?|approved|settled|failed|refunded|refund|cancel+ed|annulee?|remboursee?|echouee?|declined|refusee?|pending|en attente|void(ed)?|unpaid|impayee?|chargeback)$/;
  var nomLibre=function(j){var y=L[j];return !!y&&!prises[j]&&!y.d.length&&!y.m.length&&!somm(y)&&y.t.length<=70&&!stat.test(y.T.replace(/[^a-z ]/g,'').trim())&&!!cpaNom(y.t)};
  var sansNom=recs.filter(function(r){return !r.zt&&!r.lignes.some(function(k){return cpaNom(resteSans(L[k]))})});
  var haut=sansNom.filter(function(r){return nomLibre(Math.min.apply(null,r.lignes)-1)}).length, bas=sansNom.filter(function(r){return nomLibre(Math.max.apply(null,r.lignes)+1)}).length;
  sansNom.forEach(function(r){
    var j=haut||!bas?Math.min.apply(null,r.lignes)-1:Math.max.apply(null,r.lignes)+1;
    if(!nomLibre(j))return;
    prises[j]=1;r.lignes.push(j);r.lignes.sort(function(x,y){return x-y});r.k=Math.min(r.k,j);
  });
  // un relevé à colonnes « Solde » ou « Balance » : le montant de l'opération est le premier de la ligne
  var solde=/\b(solde|balance)\b/.test(cpaSansAccent(t).toLowerCase())&&recs.filter(function(r){return mt(L[r.km]).length>=2}).length>=Math.max(2,recs.length/2);
  var doc=cpaFirmeTexte(t), out=[], ecartees=[], firmes={};
  // le statut seul sur la ligne d'après (« Paid », « Refunded ») appartient à l'opération au-dessus de lui
  var statut=/^(paid|payee?s?|paye|completed?|succeeded|success|reussie?|validee?|approved|settled|failed|refunded|refund|cancel+ed|annulee?|annulation|remboursee?|remboursement|echouee?|declined|refusee?|pending|en attente|void(ed)?|unpaid|impayee?|chargeback)$/;
  var debuts=recs.map(function(r){return Math.min.apply(null,r.lignes)});
  recs.forEach(function(r,i){
    r.t=r.zt||r.lignes.map(function(k){return L[k].t}).join(' · ');
    if(!r.zt){var fin=Math.max.apply(null,r.lignes), suiv=debuts.filter(function(d){return d>fin}).sort(function(a,b){return a-b})[0];
      for(var j=fin+1;j<=fin+2&&j<L.length&&(suiv==null||j<suiv);j++){if(L[j].m.length||L[j].d.length)break;if(statut.test(L[j].T.replace(/[^a-z ]/g,'').trim())){r.t+=' · '+L[j].t;break}}}
    r.T=cpaSansAccent(r.t).toLowerCase();
    if(!r.date)r.date=L[r.kd].d[0].iso;
    var ms=mt(L[r.km]), m2=(L[r.km].m2||[]).filter(function(a){return CPA_TAILLES.indexOf(a.v)<0});
    r.mt=r.mt0||(solde?ms[0]:ms[ms.length-1]);
    // deux devises pour une opération (le débit en euros, le prix d'origine en dollars) : le prix d'origine
    var us=ms.concat(m2).filter(function(a){return a.dev==='USD'}), eu=ms.concat(m2).filter(function(a){return a.dev==='EUR'});
    if(!r.mt0&&us.length&&eu.length){r.mt=us[us.length-1];r.paye=cpNb(eu[0].v,2)+' €'}
    r.firme=cpaFirmeTexte(r.t);if(r.firme)firmes[r.firme]=1;
  });
  // Un relevé de banque : plusieurs firmes, ou des débits et des crédits dont au moins un nomme une firme — seules les lignes
  // d'une prop firm y restent. Des montants signés sans aucune firme nommée sur les lignes (la page d'une seule firme, son
  // nom dans le logo ou l'en-tête ; un libellé de banque qui ne se lit pas) ne sont pas un relevé : les lignes restent et
  // prennent la firme de la page, sinon elle se choisit d'un clic (retour de l'utilisateur, 19 octobre 2026 : une capture
  // WhatsApp lue, ses trois lignes toutes écartées « pas une prop firm »). Le sens d'un montant signé compte toujours : un
  // crédit n'est pas une dépense, un débit n'est pas un payout.
  var nf=Object.keys(firmes).length, signes=recs.some(function(r){return r.mt.s!==0});
  var dansRecs={};recs.forEach(function(r){r.lignes.forEach(function(k){dansRecs[k]=1})});
  var hors=cpaFirmeTexte(L.filter(function(x,k){return !dansRecs[k]}).map(function(x){return x.t}).join('\n'));
  var releve=nf>=2||(signes&&nf===1&&!(hors&&firmes[hors])), pay=mode==='pay';
  if(!releve&&hors)doc=hors;
  recs.forEach(function(r){
    var x={date:r.date,firme:r.firme||(releve?'':doc)||'',devise:r.mt.dev,ligne:r.t,paye:r.paye||''};
    x.brutDevise=r.mt.dev==='EUR'?cpNb(r.mt.v,2)+' €':cpM(r.mt.v);
    x.montant=Math.round((r.mt.dev==='EUR'?r.mt.v*cpaTaux():r.mt.v)*100)/100;
    var q=r.T.match(/\bfor (\d{1,2}) items?\b/)||r.T.match(/\b(?:qty|quantity|quantite|qte)\s*[:x]?\s*(\d{1,2})\b/)||r.T.match(/\b(\d{1,2})\s*[x×]\s/);
    if(q&&+q[1]>1&&+q[1]<50)x.qte=+q[1];
    var tm=r.T.match(/\b(25|50|75|100|150|200|250|300)\s?k\b/)||r.T.match(/\$\s?(25|50|75|100|150|200|250|300)[,.\s]?000\b/);
    if(tm)x.taille=+tm[1]*1000;
    x.type=/\breset\b|reinitialisation/.test(r.T)?'reset':/\bactivation\b/.test(r.T)?'activation':/subscription|abonnement|monthly|mensuel|renewal|renouvellement|recurring/.test(r.T)?'abonnement':'achat';
    var ref=r.t.match(/#\s?([A-Z0-9][A-Z0-9-]{2,})/i)||r.t.match(/\b(?:order|invoice|receipt|commande|facture)\s*(?:number|no\.?|n[°o]\.?)?\s*:?\s*([A-Z0-9]*\d[A-Z0-9-]{2,})/i);
    if(ref)x.ref=ref[1];
    x.kind=pay||/\b(payout|withdrawal|retrait|profit split)\b/.test(r.T)?'pay':'dep';
    var F=x.firme&&cpaFirmeDe(x.firme), plan=null;
    if(F)plan=cpaPlans(F).find(function(p){var n=cpaSansAccent(p.nom).toLowerCase();return n.length>2&&cpCle(p.nom)!==cpCle(F.nom)&&r.T.indexOf(n)>=0})||null;
    x.libelle=[x.firme,x.taille?cpaK(x.taille):'',plan?plan.nom:'',x.kind==='pay'?'Payout':(x.type!=='achat'?CPA_TYPE_LIB[x.type]:'')].filter(Boolean).join(' ');
    // ce qui est écarté le dit, et garde sa ligne : « Ajouter quand même » la rend au lot
    var pp=CPA_PAS_PAYE.find(function(z){return z[0].test(r.T)});
    var pq=pp?pp[1]:releve&&!r.firme?'pas une prop firm':signes&&(pay?r.mt.s<0:r.mt.s>0)?(pay?'un débit':'un crédit'):'';
    if(pq){ecartees.push({t:r.t,pourquoi:pq,x:x});return}
    out.push(x);
  });
  return {lignes:out,ecartees:ecartees,firme:doc,releve:releve};
}
/* Tout ce qu'un fichier ou un texte contient : plusieurs achats (un historique) ou une seule facture. */
function cpaAnalyserTout(texte,mode){
  var H=cpaHistorique(texte,mode||CPA.mode);
  if(H&&H.lignes.length+H.ecartees.length>=2){var o=H.lignes.slice();o.ecartees=H.ecartees;o.historique=true;o.releve=H.releve;return o}
  var u=[cpaAnalyser(texte)];u.ecartees=[];return u;
}

/* ─── Coller un tableau ─── */
function cpaCollerHTML(){
  var k=CPA.coller.kind, lus=CPA.lus.filter(function(l){return l.tab});
  return '<div class="cpa-coller">'
    +'<div class="cpa-seg"><button type="button" class="'+(k==='dep'?'on':'')+'" onclick="CPA.coller.kind=\'dep\';cpaGauche()">Ce sont des dépenses</button><button type="button" class="'+(k==='pay'?'on':'')+'" onclick="CPA.coller.kind=\'pay\';cpaGauche()">Ce sont des payouts</button></div>'
    +'<label class="cpa-champ"><span>Colle les lignes copiées d\'Excel, Google Sheets, Notion, ou ta page d’historique de commandes (une ligne = '+(k==='pay'?'un payout':'un achat')+')</span>'
    +'<textarea id="cpa-tab" rows="10" spellcheck="false" placeholder="Date\tProp firm\tProduit\tPrix\tStatut\n03/01/2026\tApex\t50K Evaluation\t$35\tPayé\n03/01/2026\tTopstep\t50K Combine\t49\tPayé"></textarea></label>'
    +'<div class="cpa-act"><label class="cp-btn sm"><input type="file" accept=".csv,.tsv,.txt,text/csv" hidden onchange="cpaCsvFichier(this.files[0]);this.value=\'\'"/>'+cpaIco('up')+'Ouvrir un CSV</label>'
    +'<button type="button" class="cp-btn cp-or" onclick="cpaLireTableau()">'+cpaIco('grille')+'Lire le tableau</button></div>'
    +cpaLusHTML(lus)
    +'<p class="cpa-aide">Les colonnes sont reconnues toutes seules : date, prop firm, produit, compte, prix ou montant, quantité, statut, note. Ce qui n’a pas été payé (échoué, annulé, remboursé) est écarté. Une page copiée telle quelle, sans colonnes, se lit comme un historique. L\'export CSV du journal se relit tel quel.</p>'
    +'</div>';
}
/* Ce qui a été lu (un fichier, un texte, un tableau) et, pour des lignes sans prop firm, son choix d'un clic. */
function cpaLusHTML(L){
  return L.length?'<ul class="cpa-lus">'+L.slice(0,12).map(function(l){return '<li class="'+l.etat+'">'+cpaIco(l.etat==='ok'?'ok':'doc')+'<b>'+esc(l.nom)+'</b><span>'+esc(l.txt)+'</span>'
    +(l.sansF&&l.lect?'<div class="cpa-lus-f"><em>'+(l.n>1?'Ces '+l.n+' lignes viennent de quelle prop firm ?':'De quelle prop firm ?')+'</em>'+cpaLogosHTML(cpaFirmesMode(),null,function(x){
      return '<button type="button" class="cpa-fi" onclick="cpaFirmeLecture(\''+esc(l.lect)+'\',\''+esc(x.id)+'\')" data-tip="'+esc(x.nom)+'" aria-label="'+esc(x.nom)+'">'+(fLogo(x.nom)||'<b>'+esc(x.nom.slice(0,2))+'</b>')+'</button>'},'lu','mini')+'</div>':'')
    +cpaEcartHTML(l)
    +'</li>'}).join('')+'</ul>':'';
}
/* Ce qu'une lecture a écarté (pas une prop firm, un crédit, remboursé…) se voit, ligne par ligne, avec ce qu'elle a lu :
   « Ajouter quand même » la rend au lot (rien n'est perdu quand la lecture se trompe). */
function cpaEcartHTML(l){
  var E=(l.ec||[]).filter(function(e){return e.x});if(!E.length||!l.lect)return '';
  var reste=E.filter(function(e){return !e.ajoute}).length, id=esc(l.lect);
  return '<div class="cpa-lus-ec"><button type="button" class="cpa-ec-b" data-ec="'+id+'" aria-expanded="'+(l.ecOuv?'true':'false')+'" onclick="cpaEcBascule(\''+id+'\')">'
      +(l.ecOuv?'Masquer':'Voir')+' '+(E.length>1?'les '+E.length+' lignes écartées':'la ligne écartée')+'</button>'
    +(l.ecOuv?'<ul class="cpa-ec">'+(l.ec||[]).map(function(e,i){if(!e.x)return '';
        return '<li><span class="cpa-ec-t">'+esc(String(e.t||'').slice(0,140))+'</span><em class="cpa-ec-p">'+esc(e.pq)+'</em>'
          +(e.ajoute?'<span class="cpa-ec-ok">'+cpaIco('ok')+'Dans le lot</span>':'<button type="button" class="cp-btn sm" data-eci="'+id+'-'+i+'" onclick="cpaEcAjouter(\''+id+'\','+i+')">Ajouter quand même</button>')+'</li>'}).join('')+'</ul>'
      +(reste>1?'<button type="button" class="cp-btn sm cpa-ec-tout" data-eci="'+id+'-tout" onclick="cpaEcAjouter(\''+id+'\',-1)">Les '+reste+' ajouter au lot</button>':''):'')
    +'</div>';
}
function cpaEcBascule(lect){
  var l=CPA.lus.find(function(z){return z.lect===lect});if(!l)return;
  l.ecOuv=!l.ecOuv;cpaGauche();
  var b=document.querySelector('#cpa .cpa-ec-b[data-ec="'+lect+'"]');if(b)b.focus();
}
function cpaEcAjouter(lect,i){
  var l=CPA.lus.find(function(z){return z.lect===lect});if(!l||!l.ec)return;
  var E=i<0?l.ec.filter(function(e){return e.x&&!e.ajoute}):[l.ec[i]].filter(function(e){return e&&e.x&&!e.ajoute});
  E.slice().reverse().forEach(function(e){e.ajoute=1;cpaPousserLecture(e.x,l.nom,null,null,{lect:lect,source:l.nom+' · ajoutée',silence:true})});
  var sans=CPA.lot.filter(function(g){return g.lect===lect&&!g.firme}).length;
  if(sans){l.sansF=sans;l.n=sans;l.etat='ko'}
  cpaGauche();cpaLot();
  var b=document.querySelector('#cpa [data-eci="'+lect+'-'+i+'"]')||document.querySelector('#cpa .cpa-ec-b[data-ec="'+lect+'"]');if(b)b.focus();
  if(E.length)cpaToast(E.length>1?E.length+' lignes ajoutées au lot':'Ligne ajoutée au lot');
}
function cpaCsvFichier(f){if(!f)return;f.text().then(function(t){var a=document.getElementById('cpa-tab');if(a)a.value=t;cpaLireTableau()})}
function cpaLireTableau(){
  var a=document.getElementById('cpa-tab'), txt=a?a.value:'', kind=CPA.coller.kind;
  if(!String(txt).trim()){cpaToast('Colle d\'abord les lignes de ton tableau');return}
  var R=cpaTableau(txt,kind);
  if(R.texte){
    // Pas de colonnes : la lecture d'un historique (ou d'une facture), comme une capture.
    var m=CPA.mode;CPA.mode=kind;
    try{cpaPousserTout(cpaAnalyserTout(txt,kind),'Texte collé',null,{tab:true})}finally{CPA.mode=m}
    if(a)a.value='';cpaGauche();return;
  }
  if(!R.lignes.length&&!R.ecartees.length){cpaToast('Aucune ligne reconnue');return}
  var lect=uid(), sansF=0, tot=0;
  R.lignes.slice().reverse().forEach(function(g){g.lect=lect;g.multi=true;var x=cpaPousser(g);if(!x.firme)sansF++;tot+=x.pu*x.qte});
  var n=R.lignes.length, mots={};R.ecartees.forEach(function(e){mots[e.pourquoi]=(mots[e.pourquoi]||0)+1});
  var ec=Object.keys(mots).map(function(k){return mots[k]+' '+k+(mots[k]>1&&!/^(pas|un |en )/.test(k)?'s':'')}).join(', ');
  var quoi=kind==='pay'?['payout lu','payouts lus']:['achat lu','achats lus'];
  CPA.lus.unshift({nom:'Tableau collé',etat:n&&!sansF?'ok':'ko',tab:true,lect:lect,sansF:sansF,n:sansF,
    txt:(n?n+' '+(n>1?quoi[1]:quoi[0])+' · '+cpM(tot):'Aucune ligne à ajouter')+(R.ecartees.length?' · '+R.ecartees.length+' écartée'+(R.ecartees.length>1?'s':'')+' ('+ec+')':'')
      +(R.ignorees?' · '+cpPlur(R.ignorees,'ligne ignorée','lignes ignorées'):'')+(sansF?' · choisis la prop firm':'')});
  if(a)a.value='';
  cpaGauche();
  cpaToast(cpPlur(n,'ligne lue','lignes lues')+(R.ecartees.length?' · '+R.ecartees.length+' écartée'+(R.ecartees.length>1?'s':''):''));
}
function cpaCellules(l,sep){
  if(sep==='|'){var c=l.trim().replace(/^\||\|$/g,'');return c.split('|')}
  if(sep!==',')return l.split(sep);
  var out=[],c='',q=false;
  for(var i=0;i<l.length;i++){var ch=l[i];if(ch==='"'){if(q&&l[i+1]==='"'){c+='"';i++}else q=!q}else if(ch===','&&!q){out.push(c);c=''}else c+=ch}
  out.push(c);return out;
}
/* Un tableau collé (Excel, Google Sheets, Notion, un CSV, un tableau en Markdown) : une ligne par achat (retour d'un client,
   16 octobre 2026 : il ne savait pas comment rentrer ses dépenses d'avant). Les colonnes se reconnaissent à leur en-tête —
   chacune à une seule clé, la première qui va : « Date paid » est une date, pas un montant ; « Nombre » une quantité, pas un
   compte ; « Sous-total » ou « TVA » ne sont jamais le prix —, sinon à leur contenu. Une colonne Statut écarte ce qui n'a pas
   été payé (échoué, annulé, remboursé) ; une colonne Produit (« 50K Evaluation ») donne le libellé, la taille et le type ; un
   montant en euros passe au taux de Minotor ; la prop firm qui manque se lit dans la ligne, sinon se choisit d'un clic pour
   toutes. Un texte sans colonnes (une page copiée telle quelle) n'est pas un tableau : {texte:true} (cpaAnalyserTout). */
var CPA_TAB_COLS=[
  ['_',/sub-?total|sous-?total|^tax|\btva\b|\bvat\b|discount|remise|coupon|reduction/],
  ['statut',/^(statut|status|etat|state)\b|statut du paiement|payment status/],
  ['ref',/^(n°|no\.?|num(ero)?|#|id|ref(erence)?)$|(order|invoice|commande|facture|transaction)\s*(id|number|n°|no\.?|#|num(ero)?)|^ref\b|reference/],
  ['date',/^date|\bdate\b|^jour|^le$|paid (at|on)|paye le|achete le|commande le|purchased|created/],
  ['firme',/prop ?firm|^firm|firme|societe|broker|vendor|fournisseur|merchant|marchand|beneficiaire|payee/],
  ['produit',/produit|product|^plan\b|item|article|offre|offer|evaluation|challenge|forfait|designation|description|libelle/],
  ['taille',/taille|\bsize\b|capital|starting balance|balance initiale/],
  ['compte',/compte|account|^nom( |$)|login|identifiant|username/],
  ['brut',/demande|brut|requested|gross/],
  ['prix',/prix|price|montant|amount|cout|cost|total|recu|\bnet\b|paid|paye|debit|charge|\$|€|usd|eur/],
  ['qte',/qte|quantite|qty|quantity|nombre|^nb\b|units?$/],
  ['note',/note|comment|remarque|memo|detail|description|libelle/],
  ['type',/^type|categorie|category|nature/]
];
var CPA_STATUTS=/^(paid|payee?s?|paye|completed?|complete|succeeded|success|reussie?|validee?|approved|settled|failed|refunded|cancel+ed|annulee?|remboursee?|echouee?|declined|pending|en attente|void(ed)?|unpaid|impayee?)$/;
function cpaTableau(txt,kind){
  var L=String(txt||'').replace(/^﻿/,'').split(/\r?\n/).filter(function(l){return l.trim()&&!/^[\s|:+-]+$/.test(l)});
  var vide={lignes:[],ignorees:0,ecartees:[]};
  if(!L.length)return vide;
  var nb=function(l,c){return l.split(c).length-1};
  var sep=L[0].indexOf('\t')>=0?'\t':/^\s*\|.*\|\s*$/.test(L[0])?'|':nb(L[0],';')>nb(L[0],',')?';':nb(L[0],',')?',':null;
  var rows=sep?L.map(function(l){return cpaCellules(l,sep).map(function(c){return c.trim().replace(/^"|"$/g,'').trim()})}):[];
  // Un tableau : au moins deux colonnes (trois pour une virgule, qui est aussi celle des dates et des montants en anglais),
  // et le même nombre de cellules sur la plupart des lignes. Sinon, c'est un texte.
  if(sep){
    var n0=rows[0].length, memes=rows.filter(function(r){return r.length===n0}).length;
    if(n0<(sep===','?3:2)||memes<Math.max(1,Math.ceil(rows.length*0.7)))sep=null;
  }
  if(!sep)return {texte:true,lignes:[],ignorees:0,ecartees:[]};
  var a0=function(c){return cpaDates(c).length||cpaMontantsSignes(c).length};
  var H=rows[0].map(function(h){return cpaSansAccent(h).toLowerCase().trim()});
  var col={}, entete=false;
  if(!rows[0].some(a0)){
    H.forEach(function(h,i){
      if(!h)return;
      for(var j=0;j<CPA_TAB_COLS.length;j++){var r=CPA_TAB_COLS[j];
        if(r[1].test(h)){if(r[0]==='_')break;if(col[r[0]]==null){col[r[0]]=i;entete=true;break}}}
    });
  }
  if(!entete){
    // Sans en-tête : chaque colonne se devine à son contenu (la première ligne qui en a le plus).
    var ex=rows.slice(0,6).sort(function(x,y){return y.filter(Boolean).length-x.filter(Boolean).length})[0];
    ex.forEach(function(c,i){
      var C=cpaSansAccent(c).toLowerCase();
      if(col.date==null&&cpaDates(c).length)col.date=i;
      else if(col.statut==null&&CPA_STATUTS.test(C))col.statut=i;
      else if(col.prix==null&&/\d/.test(c)&&(cpaMontantsSignes(c).length||/^-?\d+([.,]\d{1,2})?$/.test(c.replace(/\s/g,''))))col.prix=i;
      else if(col.firme==null&&cpaFirmeDe(c))col.firme=i;
      else if(col.produit==null&&/\b\d{2,3}\s?k\b|evaluation|challenge|combine|reset|activation|subscription|abonnement/.test(C))col.produit=i;
      else if(col.compte==null&&c)col.compte=i;
      else if(col.note==null&&c)col.note=i;
    });
  }
  var corps=entete?rows.slice(1):rows, out=[], ign=0, ecartees=[];
  // L'ordre des dates d'un tableau : jour / mois, sauf si la colonne le contredit (un « 13 » en second) ou que le tableau
  // est en anglais.
  var ang=false;
  if(col.date!=null){
    var cs=corps.map(function(r){return String(r[col.date]||'')}), m1=false, m2=false;
    cs.forEach(function(c){var m=c.match(/\b(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})\b/);if(m){if(+m[1]>12)m1=true;if(+m[2]>12)m2=true}});
    var hT=H.join(' ');
    ang=m2&&!m1?true:m1?false:(/\b(amount|price|paid|status|order|product|item|account|date paid)\b/.test(hT)&&!/\b(prix|montant|compte|firme|statut|produit|quantite|commande|paye)\b/.test(hT));
  }
  corps.forEach(function(r){
    var v=function(k){return col[k]!=null?String(r[col[k]]||'').trim():''};
    var tout=r.join(' '), T=cpaSansAccent(tout).toLowerCase();
    if(!tout.trim())return;
    var st=cpaSansAccent(v('statut')).toLowerCase();
    var pp=CPA_PAS_PAYE.find(function(x){return x[0].test(st||T)});
    if(pp){ecartees.push({t:tout,pourquoi:pp[1]});return}
    if(st&&/^(pending|en attente)$/.test(st)){ecartees.push({t:tout,pourquoi:'en attente'});return}
    var d=cpaDates(v('date'),ang), m=v('prix'), ms=cpaMontantsSignes(m);
    var px=ms.length?ms[0]:{v:Math.abs(cpaNombre(m)),dev:/€|eur/i.test(m)?'EUR':'USD'};
    var montant=Math.round((px.dev==='EUR'?px.v*cpaTaux():px.v)*100)/100;
    if(!(montant>0)&&!d.length){ign++;return}
    var q=parseInt(v('qte'),10); q=q>1&&q<100?q:1;
    var F=cpaFirmeDe(v('firme'))||(v('firme')?cpaFirmeDe(cpaFirmeTexte(v('firme'))):null)||cpaFirmeDe(cpaFirmeTexte(tout));
    var firme=F?F.nom:v('firme');
    var prod=v('produit'), P=cpaSansAccent(prod+' '+v('type')+' '+v('note')).toLowerCase();
    var ty=cpaSansAccent(v('type')).toLowerCase();
    var tm=(prod+' '+v('taille')).match(/\b(25|50|75|100|150|200|250|300)\s?k\b/i)||(prod+' '+v('taille')).match(/\$?\s?(25|50|75|100|150|200|250|300)[,.\s]?000\b/);
    var taille=tm?+tm[1]*1000:0;
    var type=/reset|reinitialisation/.test(P)?'reset':/activation/.test(P)?'activation':/subscription|abonnement|monthly|mensuel|renewal|renouvellement|recurring/.test(P)?'abonnement':'achat';
    var pay=kind==='pay'||/payout|retrait/.test(ty);
    var lib=prod?((F&&cpaSansAccent(prod).toLowerCase().indexOf(cpaSansAccent(F.nom).toLowerCase())<0?F.nom+' ':'')+prod)
      :[firme,taille?cpaK(taille):'',pay?'Payout':(type!=='achat'?CPA_TYPE_LIB[type]:''),v('compte')?'· '+v('compte'):''].filter(Boolean).join(' ');
    var note=[v('note')&&v('note')!==prod?v('note'):'',px.dev==='EUR'?'payé '+cpNb(px.v,2)+' €':''].filter(Boolean).join(' · ');
    var g={kind:pay?'pay':'dep',date:d.length?d[0].iso:'',firme:firme,libelle:lib,qte:q,pu:Math.round(montant/q*100)/100,type:type,
      compte:v('compte'),note:note,ref:v('ref').replace(/^#\s?/,''),source:'Tableau collé'};
    var man=cpaManque(g);g.manque=man.length?'À compléter : '+man.join(', '):'';
    out.push(g);
  });
  return {lignes:out,ignorees:ign,ecartees:ecartees};
}

/* ─── Depuis mes comptes ─── */
function cpaComptesSansAchat(){
  var data=getUserData()||{}, A=data.accounts||{}, E=(data.accounting&&data.accounting.expenses)||[];
  var noms={};E.forEach(function(e){if(e.account)noms[String(e.account).trim().toLowerCase()]=1});
  var out=[];
  Object.keys(A).forEach(function(n){
    var a=A[n];if(!a||cpaDemo(a))return;   // un compte démo ne s'achète pas
    if(a.phase==='funded'&&a.sourceChallengeName&&A[a.sourceChallengeName])return;
    var nom=typeof nomCompte==='function'?nomCompte(a):n;
    if(noms[String(nom).toLowerCase()]||noms[n.toLowerCase()])return;
    var F=null,T=null,plan=null;
    try{
      if(a.cpf&&a.cpf.f&&typeof cpfFirme==='function'){
        F=cpfFirme(a.cpf.f);
        var P=F&&(a.cpf.type==='fin'?(F.finances||[]):(F.evals||[]));
        plan=P&&P.find(function(x){return x.id===a.cpf.p});
        T=plan&&(plan.tailles||[]).find(function(x){return Number(x.t)===Number(a.size)});
      }
      if(!T){F=cpaFirmeDe(a.propFirm);plan=F&&cpaPlans(F).find(function(p){return (p.tailles||[]).some(function(x){return Number(x.t)===Number(a.size)})});T=plan&&(plan.tailles||[]).find(function(x){return Number(x.t)===Number(a.size)})}
    }catch(_){}
    out.push({cle:n,nom:nom,firme:F?F.nom:(a.propFirm||''),date:String(a.createdAt||'').slice(0,10)||todayISO(),
      pu:cpaPrixTaille(T,'achat'),plan:plan?plan.nom:'',size:a.size,phase:a.phase||'challenge',state:a.state||''});
  });
  return out.sort(function(x,y){return (y.date||'').localeCompare(x.date||'')});
}
function cpaComptesHTML(){
  var L=cpaComptesSansAchat(), dans={};
  CPA.lot.forEach(function(g){if(g.compteCle)dans[g.compteCle]=1});
  if(!L.length)return '<div class="cpa-lot-vide">'+cpaIco('ok')+'<b>Tous tes comptes ont leur ligne d\'achat</b><span>Chaque compte créé dans Challenges, Financés ou Live a déjà sa dépense dans la comptabilité.</span></div>';
  var reste=L.filter(function(c){return !dans[c.cle]});
  return '<div class="cpa-cpt"><p class="cpa-intro"><b>'+cpPlur(L.length,'compte')+' sans ligne d\'achat.</b> Le prix vient du comparateur (avec le code officiel) : corrige-le dans le lot si tu as payé autre chose.</p>'
    +(reste.length?'<div class="cpa-act"><button type="button" class="cp-btn cp-or" onclick="cpaComptesTous()">'+cpaIco('plus')+'Tout ajouter au lot · '+reste.length+'</button></div>':'')
    +'<ul class="cpa-cl">'+L.map(function(c){
      var d=new Date(c.date+'T00:00:00');
      return '<li class="'+(dans[c.cle]?'dans':'')+'">'+(fLogo(c.firme)||'<span class="jd-flogo vide"></span>')
        +'<div><b>'+esc(c.nom)+'</b><span>'+esc([c.firme,c.plan,isNaN(d)?'':d.toLocaleDateString('fr-FR',{day:'numeric',month:'short',year:'numeric'}),c.phase==='funded'?'financé':'',c.state==='blown'?'cramé':c.state==='passed'?'validé':''].filter(Boolean).join(' · '))+'</span></div>'
        +'<em>'+(c.pu!=null?cpM(c.pu):'prix ?')+'</em>'
        +(dans[c.cle]?'<span class="cpa-ok">'+cpaIco('ok')+'</span>':'<button type="button" class="cpa-rond" onclick="cpaCompteAjouter(\''+esc(c.cle)+'\')" aria-label="Ajouter au lot" data-tip="Ajouter au lot">'+cpaIco('plus')+'</button>')
        +'</li>';
    }).join('')+'</ul></div>';
}
function cpaCompteLot(c){
  return {kind:'dep',date:c.date,firme:c.firme,libelle:[c.firme,c.size?cpaK(c.size):'',c.plan].filter(Boolean).join(' ')+(c.phase==='funded'?' · financé':''),
    qte:1,pu:c.pu||0,type:'achat',compte:c.nom,compteCle:c.cle,note:'',source:'Depuis mes comptes',manque:c.pu==null?'À compléter : prix':''};
}
function cpaCompteAjouter(cle){var c=cpaComptesSansAchat().find(function(x){return x.cle===cle});if(c){cpaPousser(cpaCompteLot(c));cpaGauche()}}
function cpaComptesTous(){
  var dans={};CPA.lot.forEach(function(g){if(g.compteCle)dans[g.compteCle]=1});
  var L=cpaComptesSansAchat().filter(function(c){return !dans[c.cle]});
  L.slice().reverse().forEach(function(c){cpaPousser(cpaCompteLot(c))});
  cpaGauche();
  cpaToast(cpPlur(L.length,'compte ajouté','comptes ajoutés')+' au lot');
}

/* ─── Une petite annonce en bas de l'écran ─── */
function cpaToast(txt){
  var t=document.getElementById('cpa-toast');
  if(!t){t=document.createElement('div');t.id='cpa-toast';t.setAttribute('role','status');t.setAttribute('data-casse','non');document.body.appendChild(t)}
  t.textContent=txt;t.classList.remove('on');void t.offsetWidth;t.classList.add('on');
  clearTimeout(cpaToast.t);cpaToast.t=setTimeout(function(){t.classList.remove('on')},2600);
}

/* Glisser des factures sur la page de la comptabilité ouvre le centre d'ajout. */
document.addEventListener('dragover',function(e){
  if(CPA.ouvert||!cpaFichiersDans(e))return;
  if(typeof currentView==='undefined'||(currentView!=='compta-global'&&currentView!=='compta-mensuel'))return;
  e.preventDefault();
  cpaOuvrir('factures');
});
