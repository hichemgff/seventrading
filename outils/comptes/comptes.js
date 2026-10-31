/* ═══ MINOTOR — LES COMPTES : Challenges · Financés · Live ═══
   Refaits à la demande de l'utilisateur (« refaire le design des comptes en détail », « même la page
   challenge, la page financé, live »), puis passés au style d'Apple (13 octobre 2026 : « le vert n'est pas
   une couleur d'accent », plus de liseré, de lueur ni de mot géant dans les cartes, les anneaux, barres et
   pistes du socle outils/apple/apple-ui.js) : cartes de 320 × 599, une seule action visible et le reste
   dans un menu ⋯.
   - Le pupitre de la page (#cpt-salle) : le mot de la page en géant (le seul de la page), le chiffre qui
     compte (P&L des challenges en cours, payouts retirés des financés), « la course » (chaque compte en
     cours posé à son avancement), cinq instruments (la réussite en anneau d'Activité).
   - La barre d'outils (#acc-bar) : recherche, Afficher, Grouper, Cartes / Liste.
   - Les sections (En cours, puis mois ou semaine de l'issue), les piles de comptes linkés.
   - La carte (carteCompte) : bandeau (mode boss ou l'état en pastille), la médaille (sans le taureau),
     le grand chiffre et le solde, la courbe « cours et volume », trois instruments, la ligne du cycle ou du
     drawdown, les séances en barres ou le carnet, l'action utile.
   - La liste : une ligne par compte, triable, avec le même menu ⋯.
   La phase n'est plus une couleur : un live se lit comme les autres comptes (vert en gain, rouge en perte).
   Tout vit dans le nouveau design (html.v2) ; l'ancien thème garde ses fonctions d'origine. */
var CPT={vue:'cartes',q:'',tri:{col:'',dir:1},menu:null,rendu:0,anime:-1,scroll:null};
(function(){try{
  var v=localStorage.getItem('jd-cpt-vue')||localStorage.getItem('v7Vue');CPT.vue=v==='liste'?'liste':'cartes';
  var t=JSON.parse(localStorage.getItem('jd-cpt-tri')||'null');if(t&&t.col)CPT.tri={col:String(t.col),dir:t.dir<0?-1:1};
}catch(_){}})();
function cptV2(){return document.documentElement.classList.contains('v2')}
function cptPrend(){return cptV2()}
// Le mode Swing (outils/swing/) : la page, les cartes, la liste et le menu prennent leur version swing.
function cptSwing(){return cptV2()&&typeof swcSw==='function'&&typeof swcCarteHTML==='function'&&swcSw()}
function cptE(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function cptJs(s){return cptE(String(s).replace(/\\/g,'\\\\').replace(/'/g,"\\'"))}
function cptN(v){return Math.abs(Math.round(Number(v)||0)).toLocaleString('en-US')}
function cptM(v){return (v<0?'−':'')+'$'+cptN(v)}
function cptS(v){return (v>0?'+':v<0?'−':'')+'$'+cptN(v)}
function cptK(v){v=Number(v)||0;var a=Math.abs(v);
  return (v<0?'−':'')+'$'+(a>=1000?(Math.round(a/100)/10).toString().replace(/\.0$/,'')+'K':Math.round(a))}
function cptPct(v){return Math.round(v)+' %'}
function cptDate(iso,an){
  var d=new Date(String(iso||'').slice(0,10)+'T00:00:00');
  return isNaN(d)?'':d.toLocaleDateString('fr-FR',an?{day:'numeric',month:'short',year:'numeric'}:{day:'numeric',month:'short'});
}
function cptJours(a,b){
  var x=new Date(String(a||'').slice(0,10)+'T00:00:00'), y=new Date(String(b||'').slice(0,10)+'T00:00:00');
  if(isNaN(x)||isNaN(y))return null;
  return Math.max(0,Math.round((y-x)/864e5));
}
function cptCalme(){return document.documentElement.classList.contains('v2-calme')||!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}

/* ── Les icônes au trait (16 × 16) ── */
var CPT_IC={
  plus:'<path d="M8 3.2v9.6M3.2 8h9.6"/>',
  ok:'<path d="M3.4 8.6l2.9 2.9 6.3-7"/>',
  x:'<path d="M4.6 4.6l6.8 6.8M11.4 4.6l-6.8 6.8"/>',
  usd:'<path d="M8 2.2v11.6M10.9 5.1c-.5-.9-1.6-1.4-2.9-1.4-1.6 0-2.8.8-2.8 2s1.1 1.7 2.8 2c1.7.3 2.9.9 2.9 2.2s-1.2 2.1-2.9 2.1c-1.4 0-2.5-.6-3-1.6"/>',
  copie:'<rect x="5.6" y="5.6" width="7.9" height="7.9" rx="1.8"/><path d="M10.4 5.6V3.9c0-.8-.6-1.4-1.4-1.4H3.9c-.8 0-1.4.6-1.4 1.4V9c0 .8.6 1.4 1.4 1.4h1.7"/>',
  courbe:'<path d="M2.5 12.4l3.6-4 2.5 2.4 4.9-5.9"/><path d="M10.4 4.9h3.1V8"/>',
  fiche:'<rect x="3.1" y="2.4" width="9.8" height="11.2" rx="2"/><path d="M5.6 6h4.8M5.6 8.5h4.8M5.6 11h2.9"/>',
  retour:'<path d="M3.4 8.1a4.6 4.6 0 1 0 1.4-3.3"/><path d="M3.1 2.6v2.7h2.7"/>',
  poub:'<path d="M2.9 4.6h10.2M6.4 4.6V3h3.2v1.6M4.4 4.6l.6 8.3c0 .5.5.9 1 .9h4c.5 0 1-.4 1-.9l.6-8.3"/>',
  lien:'<path d="M6.9 9.1a2.6 2.6 0 0 0 3.6 0l2-2a2.6 2.6 0 0 0-3.6-3.7l-.8.8"/><path d="M9.1 6.9a2.6 2.6 0 0 0-3.6 0l-2 2a2.6 2.6 0 0 0 3.6 3.7l.8-.8"/>',
  fleche:'<path d="M3 8h9.6M8.8 4.2L12.6 8l-3.8 3.8"/>',
  cherche:'<circle cx="7.1" cy="7.1" r="4.3"/><path d="M10.3 10.3l3.3 3.3"/>',
  cartes:'<rect x="2.4" y="2.4" width="4.7" height="4.7" rx="1.3"/><rect x="8.9" y="2.4" width="4.7" height="4.7" rx="1.3"/><rect x="2.4" y="8.9" width="4.7" height="4.7" rx="1.3"/><rect x="8.9" y="8.9" width="4.7" height="4.7" rx="1.3"/>',
  liste:'<path d="M5.6 4h7.9M5.6 8h7.9M5.6 12h7.9"/><path d="M2.6 4h.2M2.6 8h.2M2.6 12h.2"/>',
  trophee:'<path d="M5 2.6h6v3.3a3 3 0 0 1-6 0z"/><path d="M5 3.8H3a2 2 0 0 0 2 2.6M11 3.8h2a2 2 0 0 1-2 2.6M8 8.9v2.4M5.6 13.4h4.8M6.3 11.3h3.4"/>',
  coffre:'<rect x="2.4" y="3.4" width="11.2" height="9.6" rx="2"/><circle cx="8" cy="8.2" r="2.1"/><path d="M8 6.1v.7M8 9.6v.7M4.6 13v.9M11.4 13v.9"/>',
  feu:'<path d="M8 2.2c.4 2.1 3.6 3.4 3.6 6.6a3.6 3.6 0 0 1-7.2 0c0-1.4.6-2.4 1.5-3.2.1 1.1.6 1.8 1.4 2.1C7 5.9 7.4 3.9 8 2.2z"/>',
  cible:'<circle cx="8" cy="8" r="5.6"/><circle cx="8" cy="8" r="2.8"/><circle cx="8" cy="8" r=".6"/>',
  sablier:'<path d="M4.4 2.4h7.2M4.4 13.6h7.2M5.2 2.4c0 3 5.6 3.4 5.6 5.6s-5.6 2.6-5.6 5.6M10.8 2.4c0 3-5.6 3.4-5.6 5.6s5.6 2.6 5.6 5.6"/>',
  eclair:'<path d="M8.9 2.2L4 9h3.6l-.6 4.8L12 7H8.3z"/>',
  demo:'<circle cx="8" cy="8" r="5.6"/><path d="M6.9 5.7l3.6 2.3-3.6 2.3z"/>',
  reel:'<circle cx="8" cy="8" r="5.6"/><path d="M6 10l4-4M6.5 6H10v3.5"/>'
};
function cptIco(k,cls){return '<svg class="cpt-ic'+(cls?' '+cls:'')+'" viewBox="0 0 16 16" aria-hidden="true">'+(CPT_IC[k]||'')+'</svg>'}
var CPT_POINTS='<svg class="cpt-ic plein" viewBox="0 0 16 16" aria-hidden="true"><circle cx="3.4" cy="8" r="1.35"/><circle cx="8" cy="8" r="1.35"/><circle cx="12.6" cy="8" r="1.35"/></svg>';
var CPT_GRIP='<svg class="cpt-ic plein" viewBox="0 0 16 16" aria-hidden="true"><circle cx="6" cy="4" r="1.05"/><circle cx="10" cy="4" r="1.05"/><circle cx="6" cy="8" r="1.05"/><circle cx="10" cy="8" r="1.05"/><circle cx="6" cy="12" r="1.05"/><circle cx="10" cy="12" r="1.05"/></svg>';

/* Le logo d'une firme (celui du comparateur), sinon son sigle sur une tuile grise (une couleur d'identité ne
   va plus sur un cadre, et celle d'une firme peut être verte ou rouge). */
function cptLogo(f,cls,demo){
  f=String(f||'').trim();
  // Un compte démo libre (son simulateur, sans prop firm) : le symbole de la démo sur la tuile grise.
  if(!f&&demo)return '<span class="cpt-lg sigle dmo-lg'+(cls?' '+cls:'')+'">'+cptIco('demo')+'</span>';
  var L=f&&typeof jdFirmeLogo==='function'?jdFirmeLogo(f):'';
  if(L)return '<span class="cpt-lg'+(cls?' '+cls:'')+'"><img src="'+cptE(L)+'" alt="" loading="lazy"></span>';
  var s=typeof jdFirmeSigle==='function'&&f?jdFirmeSigle(f):'?';
  return '<span class="cpt-lg sigle'+(cls?' '+cls:'')+'">'+cptE(s)+'</span>';
}
/* Une pastille d'état à la manière d'Apple (.ap-badge du socle) : gris, ou le texte en vert / rouge quand il dit
   un gain (Validé, Payé, un objectif atteint) ou une perte (Cramé). */
function cptBadge(txt,t,cls){return '<span class="ap-badge'+(t?' ap-t-'+t:'')+(cls?' '+cls:'')+'">'+cptE(txt)+'</span>'}

/* ══ 1. Où en est un compte ══
   Les mêmes calculs que la carte d'origine : objectif du challenge, cycle du financé (buffer →
   payout n°N → disponible, Apex : son buffer et son palier), mode boss, drawdown (à l'essai). */
function cptFaite(d){return (d.status||(d.validated?'validated':''))!==''||(parseFloat(d.pl)||0)!==0}
function cptEtat(name,data,ph){
  var a=(data.accounts||{})[name]||{};
  ph=ph||currentPhase;
  var pd=a[ph]&&typeof a[ph]==='object'?a[ph]:{days:[]};
  var days=Array.isArray(pd.days)?pd.days:[];
  var size=Number(a.size)||50000;
  var st=a.state==='passed'||a.state==='blown'?a.state:'active';
  var total=days.reduce(function(s,d){return s+(parseFloat(d.pl)||0)},0);
  var po=payoutsTotal(pd), lp=payoutsListe(pd);
  var jours=days.filter(cptFaite);
  var poP=lp.reduce(function(s,r){return s+(Number(r.montant)||0)},0);
  var E={n:name,a:a,ph:ph,pd:pd,days:days,size:size,st:st,live:ph==='funded'&&estLive(a),total:total,po:po,poP:poP,deb:Math.max(0,po-poP),pay:lp,nPay:lp.length,
    solde:size+total-po,jours:jours,nSe:jours.length,nG:jours.filter(function(d){return (parseFloat(d.pl)||0)>0}).length,
    nom:nomCompte(a),firme:(a.propFirm&&a.propFirm!=='—')?String(a.propFirm):''};
  var C=null;
  if(ph==='funded'){
    // Le cycle et la règle de payout de la firme (comparateur) : Apex compris, comme les autres firmes.
    C=fundedCycle(a,pd,total);E.cyc=C;E.apex=false;
    E.cible=C.cible-size;E.cibleBal=C.cible;E.pct=C.pct;E.reste=C.reste;
    E.fait=C.etape==='dispo';
    // L'argent est là, mais des jours de la règle de la firme manquent (jours gagnants, jours de trading, délai…).
    E.attente=!!C.attente;E.manque=(C.manque||[]).filter(function(c){return c.k!=='coherence'})[0]||null;
  }else{
    // L'objectif du challenge, règle de la firme comprise : la constance le porte plus haut quand la meilleure journée
    // pèse trop, et les jours de trading minimum s'ajoutent (challengeCycle).
    var CH=typeof challengeCycle==='function'?challengeCycle(a,pd,total):null;
    E.ch=CH;
    E.cibleBase=CH?CH.T:objectifGlobal(pd,'challenge');
    E.cible=CH?CH.eff:E.cibleBase;E.cibleBal=size+E.cible;E.reste=Math.max(0,E.cible-total);
    E.pct=E.cible>0?total/E.cible*100:0;
    E.fait=CH?CH.ok:(E.cible>0&&total>=E.cible);
    E.attente=!!CH&&CH.argent&&!CH.ok;E.manque=E.attente?CH.manque[0]:null;
  }
  E.pct=Math.max(0,Math.min(100,E.pct||0));
  // Le mode boss : la dernière ligne droite, de 50 % à l'objectif (jamais au-delà), en dollars.
  if(st==='active'&&E.pct>=50&&E.pct<100){
    E.boss=E.pct>=90?3:E.pct>=75?2:1;
    E.bossBut=C?(C.etape==='buffer'?'Buffer':'Payout'):'Objectif';
    E.bossReste=E.reste;
    var cib=E.cible, ds=days.filter(function(d){return String(d.date||'').trim()||(parseFloat(d.pl)||0)});
    var v=ds.length?parseFloat(ds[ds.length-1].pl)||0:0;
    E.coup=v>0&&cib>0?Math.min(E.pct,v/cib*100):0;
  }
  // Le drawdown restant : sur les cartes, seulement à l'essai (comme avant) — et sur un compte qui paie chaque jour dès le
  // premier, sans buffer (le live PRO+ de Take Profit Trader) : chaque payout le grignote, c'est sa seule marge.
  E.dd=null;
  E.demo=typeof estDemo==='function'&&estDemo(a);
  if((ESSAI_DD||E.demo)&&ph==='challenge'){try{var D=ddEtat(a,'challenge');if(D&&isFinite(D.room)&&D.base>0)E.dd=D}catch(_){}}
  else if(C&&C.jour1){try{var D1=ddEtat(a,'funded');if(D1&&isFinite(D1.room)&&D1.base>0)E.dd=D1}catch(_){}}
  // La dernière séance, le carnet.
  var der=null;jours.forEach(function(d){var k=String(d.date||'').slice(0,10);if(/^\d{4}-\d{2}-\d{2}$/.test(k)&&(!der||k>=String(der.date).slice(0,10)))der=d});
  E.der=der||(jours.length?jours[jours.length-1]:null);
  E.tv=null;
  try{var tr=(pd.tv&&Array.isArray(pd.tv.trades))?pd.tv.trades:[];if(tr.length)E.tv=tvStats(tr,tvTauxFn(pd,a))}catch(_){}
  // Le ton du compte : celui de son grand chiffre (le P&L d'un challenge, le gain encore dans un financé) — vert en
  // gain, rouge en perte, gris quand il est cramé. À zéro : l'équilibre (orange) s'il a tradé, sinon un compte qui
  // n'a pas encore commencé (neutre). La phase n'est plus une couleur : un live se lit comme les autres.
  var pv=C?C.gain:total;
  E.ton=st==='blown'?'t-off':pv<0?'t-neg':(pv>0||st==='passed')?'t-pos':E.nSe?'t-nul':'t-vide';
  // Le financé né d'un challenge validé.
  E.enfant='';
  if(st==='passed'&&ph==='challenge'){
    Object.keys(data.accounts||{}).some(function(k){var f=data.accounts[k];if(f&&f.phase==='funded'&&f.sourceChallengeName===name){E.enfant=k;return true}return false});
  }
  return E;
}

/* ══ 2. La carte ══ */
// (Le cadran à 48 crans et la piste d'autrefois sont retirés : la médaille dit l'avancement, partout.)
// La phrase de l'avancement (aussi pour les cartes de l'accueil).
function cptSousCadran(E){
  if(E.st==='passed')return '✓ Challenge validé';
  if(E.st==='blown')return 'Compte cramé';
  var C=E.cyc;
  if(C){
    if(C.etape==='dispo')return '✓ Payout n°'+C.n+' prêt';
    if(E.attente)return 'Payout n°'+C.n+' · '+cptManqueTxt(E,true);
    if(C.jour1)return 'Payout n°'+C.n+' · '+(C.gain<0?cptM(-C.gain)+' à reprendre':'au prochain gain');
    return Math.round(E.pct)+' % '+(C.etape==='buffer'?'du buffer':'du payout n°'+C.n);
  }
  if(!(E.cible>0))return 'Sans objectif';
  if(E.attente)return '✓ Objectif · '+cptManqueTxt(E,true);
  return E.fait?'✓ Objectif atteint':Math.round(E.pct)+' % de '+cptK(E.cible);
}
/* Les jours qu'exige la règle de la firme, en cases (demande de l'utilisateur, 15 octobre 2026 : « les jours à valider
   par rapport au challenge ou au payout, que ça soit visuel ») : une case par jour exigé, pleine quand il est fait — un
   jour gagnant au-dessus du minimum de la firme en vert (un gain), un jour de trading en gris clair —, vide en gris d'Apple ;
   au-delà de 12 jours exigés, la piste d'Apple. La bulle dit lesquels (date et résultat, et les jours gagnants restés
   sous le minimum). o.detail : plus grandes, une bulle par case (la fiche). c : une condition de fundedCycle ou de
   challengeCycle (k 'jours' ou 'gagnants', fait, req, min, L, X). */
var CPT_JR_MAX=12;
function cptJoursLib(c){return c.k==='gagnants'?'Jours gagnants'+(c.min>0?' ≥ '+cptM(c.min):''):'Jours de trading'}
function cptJoursTip(c){
  var g=c.k==='gagnants', L=c.L||[];
  var t=(g?'Jours gagnants'+(c.min>0?' d’au moins '+cptM(c.min):''):'Jours de trading')+' : '+Math.min(c.fait,c.req)+' sur '+c.req+(c.ok?' ✓':'');
  if(L.length)t+=' — '+L.slice(-8).map(function(x){return cptDate(x.d)+' '+cptS(x.v)}).join(' · ')+(L.length>8?' …':'');
  else t+=' — aucun encore';
  if(g&&c.X&&c.X.length)t+=' · sous le minimum : '+c.X.slice(-4).map(function(x){return cptDate(x.d)+' '+cptS(x.v)}).join(' · ');
  return t;
}
function cptJoursHTML(c,o){
  o=o||{};
  var req=Math.max(0,Math.round(Number(c.req)||0)), fait=Math.max(0,Math.round(Number(c.fait)||0)), g=c.k==='gagnants', L=c.L||[];
  if(!req)return '';
  var lib=cptJoursLib(c)+' : '+Math.min(fait,req)+' sur '+req;
  if(req>CPT_JR_MAX)return '<span class="cpt-jr barre'+(o.detail?' grand':'')+'" data-carre data-tip="'+cptE(cptJoursTip(c))+'">'
    +apProg(Math.min(1,fait/req),{t:g?'pos':'neu',h:o.detail?8:6,lib:lib})+'</span>';
  var cs='';
  for(var i=0;i<req;i++){
    var on=i<fait, x=on?L[i]:null;
    var tip=o.detail?(x?cptDate(x.d,true)+' · '+cptS(x.v):on?'Jour '+(i+1)+' fait':'Jour '+(i+1)+' sur '+req+' : à faire'):'';
    cs+='<i'+(on?' class="on"':'')+(tip?' data-tip="'+cptE(tip)+'"':'')+'></i>';
  }
  return '<span class="cpt-jr '+(g?'g':'j')+(req>8?' serre':'')+(o.detail?' grand':'')+'" data-carre role="img" aria-label="'+cptE(lib)+'"'
    +(o.detail?'':' data-tip="'+cptE(cptJoursTip(c))+'"')+'>'+cs+'</span>';
}
// La condition de jours à montrer sur une carte : celle qui n'est pas encore tenue (s'il y en a deux, celle où il reste le
// plus de jours ; à égalité, les jours gagnants, plus exigeants). Rien pour un compte terminé ou un payout disponible.
function cptJoursCond(E){
  if(E.st!=='active')return null;
  var L=E.cyc?(E.cyc.etape==='dispo'?[]:E.cyc.conds||[]):(E.ch&&E.ch.conds)||[];
  L=L.filter(function(c){return (c.k==='jours'||c.k==='gagnants')&&!c.ok&&c.req>0});
  if(!L.length)return null;
  L.sort(function(a,b){return (b.req-b.fait)-(a.req-a.fait)||(a.k==='gagnants'?-1:1)});
  return L[0];
}
// Ce qui manque encore (la règle de la firme), en mots : « encore 2 jours ≥ $150 », « encore 1 jour de trading ».
function cptManqueTxt(E,court){return E.manque&&typeof prCondTxt==='function'?prCondTxt(E.manque,court):''}
// En un mot, pour la médaille : « 2 jours », « le 21/10 », « en perte ».
function cptManqueMot(E){
  var c=E.manque;if(!c)return '';
  if(c.k==='jours'||c.k==='gagnants'){var r=Math.max(0,c.req-c.fait);return 'encore '+r+' j'}
  if(c.k==='delai'){var d=String(c.le||'').split('-');return d.length===3?'le '+d[2]+'/'+d[1]:'délai'}
  if(c.k==='cycle')return 'cycle en perte';
  return '';
}
// La médaille (choix de l'utilisateur, proposition E de la planche « Rond et courbes des cartes ») : la médaille des
// certificats — anneau au dégradé du ton du compte, disque sombre — et l'avancement en anneau plein autour (vers
// l'objectif du challenge, ou vers l'étape du cycle d'un financé ; un Apex va jusqu'au payout). Au centre, le
// pourcentage et l'étape en un mot. Sans le taureau (« ça rentre pas »), ni crans ni aiguille (« ça fait compteur de
// voiture »). cls : 'xl' pour la fiche (200 px), sinon 120 px (les cartes, l'accueil).
function cptMedailleMot(E){
  if(E.st==='passed')return 'validé';
  if(E.st==='blown')return 'cramé';
  var C=E.cyc;
  if(C){
    if(C.etape==='dispo')return 'payout prêt';
    if(E.attente)return cptManqueMot(E)||'payout n°'+C.n;
    if(C.jour1)return C.gain<0?'à reprendre':'prochain gain';
    return C.etape==='buffer'?'buffer':'payout n°'+C.n;
  }
  if(!(E.cible>0))return 'sans objectif';
  if(E.attente)return cptManqueMot(E)||'atteint';
  return E.fait?'atteint':E.boss?'mode boss':'de '+cptK(E.cible);
}
function cptMedailleHTML(E,cle,cls){
  var sans=!E.cyc&&!(E.cible>0), p=E.st==='passed'?100:Math.max(0,Math.min(100,E.pct||0)), h=0;
  String(cle||E.nom||'').split('').forEach(function(c){h=(h*31+c.charCodeAt(0))%997});
  var mot=cptMedailleMot(E);
  return '<span class="cpt-md'+(cls?' '+cls:'')+(p<=0||sans?' zero':'')+'" style="--p:'+p.toFixed(1)+';--md-d:'+(h%9*.7).toFixed(1)+'s" role="img" aria-label="'+cptE((sans?'':Math.round(p)+' % · ')+mot)+'">'
    +'<i class="cpt-md-tr"></i><i class="cpt-md-arc"></i><i class="cpt-md-c0"></i><i class="cpt-md-c1"></i>'
    +'<span class="cpt-md-m"><span class="cpt-md-in"></span></span>'
    +'<span class="cpt-md-c"><b>'+(sans?'—':'<span class="cpt-md-n" data-v="'+Math.round(p)+'">'+Math.round(p)+'</span><i>%</i>')+'</b><em>'+cptE(mot)+'</em></span></span>';
}
// Le bandeau du haut : le mode boss (le bandeau validé par l'utilisateur), sinon l'état du compte.
function cptBossHTML(E){
  var niv=E.boss, pr=E.pct;
  return '<div class="acc-boss niv-'+niv+'" data-casse="non" style="--pr:'+pr.toFixed(1)+'%;--coup:'+(E.coup||0).toFixed(1)+'%" data-tip="Mode boss, niveau '
      +['','I','II','III'][niv]+' : '+Math.round(pr)+' % de l’objectif'+(E.coup>0?', dont '+Math.round(E.coup)+' % à ta dernière séance':'')+'">'
    +'<svg class="ab-run" aria-hidden="true"><rect x="0.5" y="0.5" rx="13.5" pathLength="100"/></svg>'
    +'<span class="ab-i" aria-hidden="true"><svg viewBox="0 0 28 28" class="ab-ring"><circle cx="14" cy="14" r="12.6" pathLength="100"/></svg><i class="ab-bull"></i></span>'
    +'<span class="ab-l">BOSS</span>'
    +'<span class="ab-hp" aria-label="'+Math.round(pr)+' % de l’objectif"><i class="ab-hp-v"></i><i class="ab-hp-c"></i><i class="ab-hp-g"></i><i class="ab-hp-t"></i></span>'
    +'<span class="ab-v"><em>'+E.bossBut+' dans</em><b>$'+Math.max(0,Math.round(E.bossReste)).toLocaleString('en-US')+'</b></span></div>';
}
// L'état, sinon : une pastille (En cours, Prêt, Validé, Cramé, Objectif atteint, Payout disponible), sa précision en
// gris, et à droite « Payé ×N » ou le montant à retirer. Ni point qui pulse ni icône : la pastille suffit.
function cptBandeHTML(E){
  var a=E.a, cls='', b='', d='', fin='', tip='', P=null;
  // Un compte démo au drawdown dépassé : en réel, il serait tombé (le trader décide s'il le marque cramé).
  if(E.demo&&E.st==='active'&&E.dd&&E.dd.room<=0){
    return '<div class="cpt-bd e-ko" data-tip="'+cptE('Drawdown restant : '+cptM(E.dd.room)+' sur '+cptM(E.dd.base)+'. Marque-le cramé depuis le menu ⋯, ou continue de t’entraîner.')+'">'
      +cptBadge('Drawdown dépassé','neg')+'<span class="cpt-bd-d">en réel, le compte serait tombé</span></div>';
  }
  if(E.boss)return cptBossHTML(E);
  if(E.st==='passed'){
    cls='e-ok';b=cptBadge('Validé','pos');
    d=(a.passedAt?'le '+cptDate(a.passedAt,true):'')+(E.enfant?(a.passedAt?' · ':'')+'financé créé':'')+(E.demo?(a.passedAt?' · ':'')+'en démo':'');
  }else if(E.st==='blown'){
    cls='e-ko';b=cptBadge('Cramé','neg');d=a.blownAt?'le '+cptDate(a.blownAt,true):'';
    if(a.blownReason){fin='<span class="cpt-bd-q">Pourquoi ?</span>';tip=String(a.blownReason)}
  }else if(E.st==='active'&&(P=typeof cvlLire==='function'?cvlLire(E.n):null)&&P.t==='drawdown'){
    // Les séances montrent le seuil de liquidation touché (veille.js) : à confirmer sur la fiche.
    cls='e-actif';b=cptBadge('Drawdown touché ?','ora');d='le '+cptDate(P.date)+(P.s!=null&&typeof cvlHM==='function'?' à '+cvlHM(P.s):'');
  }else if(E.cyc&&E.fait){
    cls='e-pret';b=cptBadge('Payout n°'+E.cyc.n+' disponible');
    fin='<b class="cpt-bd-m hausse">'+cptE(cptM(E.cyc.libre))+'</b>';
  }else if(!E.cyc&&E.fait){
    cls='e-pret';b=cptBadge('Objectif atteint','pos');d='valide le challenge';
  }else if(E.attente){
    // L'argent est là ; la règle de la firme demande encore des jours.
    cls='e-actif';b=cptBadge('En cours');d=cptManqueTxt(E,true);
  }else if(!E.nSe){
    cls='e-neuf';b=cptBadge('Prêt');d='aucune séance encore';
  }else{
    cls='e-actif';b=cptBadge('En cours');
    d='Séance '+E.nSe+(E.der&&E.der.date?' · '+cptDate(E.der.date):'');
  }
  if(E.cyc&&E.nPay)fin+=cptBadge('Payé ×'+E.nPay,'pos','cpt-chip');
  else if(a.payoutSorti)fin+=cptBadge('Payout sorti','pos','cpt-chip');
  return '<div class="cpt-bd '+cls+'"'+(tip?' data-tip="'+cptE(tip)+'"':'')+'>'
    +b+(d?'<span class="cpt-bd-d">'+cptE(d)+'</span>':'')+(fin?'<span class="cpt-bd-f">'+fin+'</span>':'')+'</div>';
}
// Les trois instruments. Le chiffre est vert seulement quand c'est de l'argent gagné (le retirable) ; une étape
// atteinte garde son ✓ en blanc. bar : le drawdown restant en piste d'Apple (gris, orange sous 50 %, rouge sous 25 %).
function cptKHTML(lab,val,sub,cls,bar){
  var t=bar==null?'':bar<25?'neg':bar<50?'ora':'neu';
  return '<span class="cpt-k'+(cls?' '+cls:'')+'"><em>'+lab+'</em><b>'+val+'</b>'+(sub?'<small>'+sub+'</small>':'')
    +(bar!=null?apProg(bar/100,{t:t,h:3,cls:'cpt-kb'}):'')+'</span>';
}
function cptDuree(E){
  var a=E.a, fin=E.st==='passed'?a.passedAt:E.st==='blown'?a.blownAt:'';
  var j=cptJours(a.createdAt,fin||(typeof todayISO==='function'?todayISO():''));
  return j==null?'—':(j<1?'1 j':j+' j');
}
function cptKsHTML(E){return '<div class="cpt-ks" data-carre>'+cptKsCellules(E).join('')+'</div>'}
// Ce qui manque encore, pour l'instrument « Reste » : [valeur, précision].
function cptManqueK(E){
  var c=E.manque;if(!c)return ['—',''];
  if(c.k==='jours'||c.k==='gagnants'){var r=Math.max(0,c.req-c.fait);
    return [r+' jour'+(r>1?'s':''),c.k==='jours'?'de trading à faire':(c.min>0?'≥ '+cptM(c.min)+' à faire':'gagnant'+(r>1?'s':'')+' à faire')]}
  if(c.k==='delai'){var d=String(c.le||'').split('-');return [d.length===3?d[2]+'/'+d[1]:'—','délai de '+c.n+' jours']}
  if(c.k==='cycle')return ['En perte','cycle à repasser en gain'];
  return ['—',''];
}
// Sous le retirable : la règle de la firme qui le limite (son plafond, la part du gain, l'objectif du payout, le minimum
// d'une demande), sinon l'étape. court : la carte (une colonne étroite).
function cptRetSous(E,court){
  var C=E.cyc;if(!C)return '';
  var lc=(C.manque||[]).find(function(c){return c.k===C.lim});
  // Une règle de la firme le retient : ce qu'il manque — sauf quand le bandeau et « Reste » le disent déjà (l'argent est là).
  if(lc&&E.attente&&(lc.k==='jours'||lc.k==='gagnants'))return 'quand les jours y sont';
  if(lc&&typeof prCondTxt==='function')return prCondTxt(lc,true);
  if(C.lim==='plafond')return 'plafond '+cptM(C.capN.v);
  if(C.lim==='part')return Math.round((C.R.pct||0)*100)+' % du gain';
  if(C.lim==='objectif')return 'objectif '+cptM(C.obj)+(court||C.n<2?'':' depuis le payout n°'+(C.n-1));
  if(C.lim==='minimum')return 'minimum '+cptM(C.min);
  // chaque jour dès le premier : tout le gain, chaque jour ; sans gain, le prochain (ou la perte à reprendre)
  if(C.jour1)return C.libre>0?(court?'chaque jour':'chaque jour, sans buffer'+(C.s<1?' · ta part '+Math.round(C.s*100)+' %':'')):C.gain<0?cptM(-C.gain)+' à reprendre':'au prochain gain';
  // ta part du profit (le profit split) : celle de la firme reste dans le compte
  if(C.lim==='split')return 'ta part '+Math.round(C.s*100)+' %'+(court?'':' du profit');
  if(court)return E.nPay?'Payé ×'+E.nPay:(C.etape==='buffer'?'après le buffer':'maintenant');
  return C.B>0?'au-delà du buffer':'maintenant';
}
function cptKsCellules(E){
  var k=[], C=E.cyc;
  if(C){
    if(E.st!=='active'){
      k.push(cptKHTML('Payouts',E.nPay?'×'+E.nPay:'Aucun',E.nPay?cptM(E.poP)+' retirés':''));
      k.push(cptKHTML('Séances',String(E.nSe),E.nSe?E.nG+' gagnante'+(E.nG>1?'s':''):''));
      k.push(cptKHTML('Durée',cptDuree(E),E.st==='blown'?'avant de tomber':''));
    }else if(C.jour1){
      // Chaque jour dès le premier, sans buffer : ce qui a été retiré, le drawdown (que chaque payout grignote), le retirable.
      k.push(cptKHTML('Payouts',E.nPay?'×'+E.nPay:'Aucun',E.nPay?cptM(E.poP)+' retirés':'chaque jour'));
      if(E.dd){var dq=E.dd.room/E.dd.base*100;k.push(cptKHTML('Drawdown',cptM(E.dd.room),'sur '+cptM(E.dd.base),dq<25?'alerte':'',dq))}
      else k.push(cptKHTML('Séances',String(E.nSe),E.nSe?E.nG+' gagnante'+(E.nG>1?'s':''):'aucune encore'));
      k.push(cptKHTML('Retirable',cptM(C.libre),cptRetSous(E,true),C.libre>0?'v':''));
    }else{
      k.push(cptKHTML(C.etape==='buffer'?'Buffer':'Payout n°'+C.n,cptM(E.cibleBal),'+'+cptM(E.cible)));
      if(E.attente){var mk=cptManqueK(E);k.push(cptKHTML('Reste',mk[0],mk[1]))}
      else k.push(cptKHTML('Reste',C.etape==='dispo'?'✓ Dispo':cptM(E.reste),C.etape==='dispo'?'à retirer':(C.etape==='buffer'?'avant le buffer':'avant le payout')));
      k.push(cptKHTML('Retirable',cptM(C.libre),cptRetSous(E,true),C.libre>0?'v':''));
    }
  }else{
    k.push(cptKHTML('Objectif',E.cible>0?cptM(E.cibleBal):'—',E.cible>0?'+'+cptM(E.cible):'à fixer dans la fiche'));
    if(E.st!=='active'){
      k.push(cptKHTML('Séances',String(E.nSe),E.nSe?E.nG+' gagnante'+(E.nG>1?'s':''):''));
      k.push(cptKHTML('Durée',cptDuree(E),E.st==='passed'?'pour valider':'avant de tomber'));
    }else{
      if(E.attente){var mc=cptManqueK(E);k.push(cptKHTML('Reste',mc[0],mc[1]))}
      else k.push(cptKHTML('Reste',E.fait?'✓ Atteint':(E.cible>0?cptM(E.reste):'—'),E.fait?'à valider':(E.cible>0?'avant l’objectif':'')));
      if(E.dd){
        var dp=E.dd.room/E.dd.base*100;
        k.push(cptKHTML('Drawdown',cptM(E.dd.room),'sur '+cptM(E.dd.base),dp<25?'alerte':'',dp));
      }else k.push(cptKHTML('Séances',String(E.nSe),E.nSe?E.nG+' gagnante'+(E.nG>1?'s':''):'aucune encore'));
    }
  }
  return k;
}
// La ligne du bas : le cycle du financé, le drawdown du challenge (à l'essai), sinon la dernière séance. Le retirable
// est en vert quand il y a de l'argent à retirer (un gain) ; le drawdown passe à l'orange sous 50 %, au rouge sous 25 %.
function cptLigneHTML(E){
  var C=E.cyc, g='', d='', cls='';
  var ret=function(v){return 'Retirable <b class="'+(v>0?'hausse':'')+'">'+cptM(v)+'</b>'};
  var jc=cptJoursCond(E);
  if(jc){
    // Les jours que la firme exige encore : une case par jour (cptJoursHTML), le compte à côté.
    g=E.attente&&!C?'✓ Objectif atteint':cptJoursLib(jc);
    d=cptJoursHTML(jc)+'<b>'+Math.min(jc.fait,jc.req)+'</b>'+(E.attente&&!C?' / '+jc.req+' jours':' / '+jc.req);
    return '<div class="cpt-ln l-jr" data-carre><span>'+cptE(g)+'</span><span>'+d+'</span></div>';
  }
  if(E.st==='passed'){
    g='Validé en '+E.nSe+' séance'+(E.nSe>1?'s':'');
    d=E.enfant?'→ '+cptE(nomCompte((getUserData().accounts||{})[E.enfant]||{})):'';
  }else if(E.st==='blown'){
    g='Tombé après '+E.nSe+' séance'+(E.nSe>1?'s':'');
    d=E.a.blownReason?'<span class="cpt-raison">« '+cptE(String(E.a.blownReason).slice(0,80))+' »</span>':'';
  }else if(C){
    if(C.etape==='buffer'){g='Étape 1 · buffer';d=C.po>0?'Retirés <b>'+cptM(C.po)+'</b>':'Puis payout <b>'+cptM(C.P)+'</b>'}
    else if(E.attente){
      // L'argent est là : la ligne compte les jours (le bandeau et « Reste » disent ce qu'il manque).
      var cm=E.manque;
      if(cm&&(cm.k==='gagnants'||cm.k==='jours')){g=cm.k==='jours'?'Jours de trading':'Jours gagnants'+(cm.min>0?' ≥ '+cptM(cm.min):'');d='<b>'+cm.fait+'</b> / '+cm.req}
      else{g='Payout n°'+C.n;d='<b>'+cptE(cptManqueTxt(E,true))+'</b>'}
    }
    else if(C.etape==='payout'&&C.jour1){g='Payout n°'+C.n+' · chaque jour';d=C.gain<0?'<b>'+cptM(-C.gain)+'</b> à reprendre':'au prochain gain'}
    else if(C.etape==='payout'){g=(C.B>0?'Buffer ✓ · payout n°':'Payout n°')+C.n;d=ret(C.libre)}
    else{g='✓ Payout n°'+C.n+' dispo';d=ret(C.libre)}
  }else if(E.attente){
    var cj=E.manque;
    g='✓ Objectif atteint';d=cj&&cj.k==='jours'?'<b>'+cj.fait+'</b> / '+cj.req+' jours':'<b>'+cptE(cptManqueTxt(E,true))+'</b>';
  }else if(E.ch&&E.ch.eff>E.ch.T&&E.ch.R.c>0){
    // La constance porte l'objectif plus haut : la meilleure journée pèse trop dans le profit.
    g='Constance '+Math.round(E.ch.R.c*100)+' %';d='objectif porté à <b>'+cptM(E.ch.eff)+'</b>';
  }else if(E.dd){
    var D=E.dd, nv=ddNiveau(D);cls=nv==='ko'?'l-ko':nv==='mi'?'l-mi':'';
    g='Drawdown '+(typeof ddTypeNom==='function'?ddTypeNom(D.type):D.type)+(D.type==='trailing'&&D.aSaisir?' · à saisir':'');
    d='<b>'+cptM(D.room)+'</b> / '+cptM(D.base);
  }else if(E.der){
    var v=parseFloat(E.der.pl)||0;
    g='Dernière séance'+(E.der.date?' · '+cptDate(E.der.date):'');
    d='<b class="'+(v>0?'hausse':v<0?'baisse':'')+'">'+cptS(v)+'</b>';
  }else{g='Aucune séance';d='Importe un CSV depuis la fiche'}
  return '<div class="cpt-ln'+(cls?' '+cls:'')+'" data-carre><span>'+g+'</span><span>'+d+'</span></div>';
}
// Les séances en barres (les 36 dernières, apBarres du socle) : pleines, coins arrondis, autour d'une ligne de zéro en
// filet plein — un gain monte en vert, une perte descend en rouge, un zéro est un petit trait orange.
function cptCodeHTML(E){
  var l=E.jours.slice(-36);
  if(!l.length)return '<div class="cpt-cb vide" data-carre><span>Les séances s’afficheront ici</span></div>';
  var p=E.jours.filter(function(d){return (parseFloat(d.pl)||0)<0}).length;
  return '<div class="cpt-cb" data-carre data-tip="'+E.nSe+' séance'+(E.nSe>1?'s':'')+' : '+E.nG+' gagnante'+(E.nG>1?'s':'')+', '+p+' perdante'+(p>1?'s':'')+'">'
    +'<em>'+E.nSe+' séance'+(E.nSe>1?'s':'')+'</em>'
    +apBarres(l.map(function(d){return Math.round(parseFloat(d.pl)||0)}),{w:200,h:28,gap:2,max:7,r:1.5,gauche:true,cls:'cpt-cb-b'})+'</div>';
}
// Le carnet de trades : les trois pastilles choisies par l'utilisateur (trades, réussite, longs / shorts). La réussite
// en anneau d'Activité partagé (gagnés en vert, perdus en rouge) ; longs / shorts en barre fendue grise : un sens n'est
// ni un gain ni une perte.
function cptTvHTML(E){
  var R=E.tv;
  if(!R)return cptCodeHTML(E);
  var g=Math.round(R.tauxG), tot=(R.longs+R.shorts)||1, pl=R.longs/tot*100;
  return '<div class="cpt-tv" data-casse="non" data-carre>'
    +'<span class="cpt-tvc" data-tip="Trades importés depuis Tradovate">'+cptIco('liste','cpt-tv-ic')+'<em><b>'+R.n+'</b> trades</em></span>'
    +'<span class="cpt-tvc" data-tip="'+g+' % des trades gagnés">'+apAnneau([{v:g,t:'pos'},{v:100-g,t:'neg'}],{ep:22,trou:5,anim:false,cls:'cpt-tv-an'})+'<em><b>'+g+' %</b></em></span>'
    +'<span class="cpt-tvc" data-tip="'+R.longs+' long'+(R.longs>1?'s':'')+' · '+R.shorts+' short'+(R.shorts>1?'s':'')+'"><i class="cpt-tv-sp" aria-hidden="true"><i style="width:'+pl.toFixed(1)+'%"></i></i>'
      +'<em><b>'+R.longs+'</b>L</em><em><b>'+R.shorts+'</b>S</em></span></div>';
}
// Le grand chiffre (carte, accueil, cadran de la fiche) : pour un financé / live, le gain encore dans le compte (solde −
// départ, payouts retirés déduits) — la base du cycle que la piste mesure — ; pour un challenge, son P&L. Le % du solde
// se lit de même.
function cptPlCadran(E){return E.cyc?E.cyc.gain:E.total}
function cptPctSolde(E){return E.size?(E.solde-E.size)/E.size*100:0}
// Le trait d'une courbe en deux couleurs pleines, vert au-dessus de zéro, rouge en dessous, sans jamais mêler les deux
// sur un tronçon qui longe zéro (découpé à la hauteur du zéro, un tel tronçon prenait le haut en vert et le bas en
// rouge) : chaque tronçon a la couleur de son signe ; seul l'endroit où la courbe croise zéro se partage à la hauteur du
// zéro (une descente verticale, celle d'un payout, y change de couleur). P = [[x, valeur], …] de gauche à droite ;
// y0 = la hauteur du zéro, y1 / y2 = le haut et le bas du dessin, w = la demi-largeur du partage autour d'un croisement.
// Rend les rectangles des deux découpes {g, p} (à poser dans deux clipPath). Sert aussi aux Statistiques.
function jdDecoupeSigne(P,y0,y1,y2,w){
  w=w||4;
  var I=[], add=function(a,b,c){if(!(b>a))return;var l=I[I.length-1];if(l&&l.c===c&&Math.abs(l.b-a)<1e-6)l.b=b;else I.push({a:a,b:b,c:c})};
  for(var i=1;i<P.length;i++){
    var x0=P[i-1][0], v0=P[i-1][1], x1=P[i][0], v1=P[i][1];
    if(v0>=0&&v1>=0)add(x0,x1,v0>0||v1>0?'g':(I.length?I[I.length-1].c:'g'));
    else if(v0<=0&&v1<=0)add(x0,x1,'p');
    else{var xc=x0+(x1-x0)*v0/(v0-v1);add(x0,xc,v0>0?'g':'p');add(xc,x1,v1>0?'g':'p')}
  }
  var R={g:'',p:''}, f=function(n){return n.toFixed(1)};
  var rect=function(c,a,b,t,u){if(b>a&&u>t)R[c]+='<rect x="'+f(a)+'" y="'+f(t)+'" width="'+f(b-a)+'" height="'+f(u-t)+'"/>'};
  I.forEach(function(o,k){
    var cA=k>0&&I[k-1].c!==o.c, cB=k<I.length-1&&I[k+1].c!==o.c;
    rect(o.c,k?o.a+(cA?w:0):o.a-12,k<I.length-1?o.b-(cB?w:0):o.b+12,y1,y2);
    if(cB){rect('g',o.b-w,o.b+w,y1,y0);rect('p',o.b-w,o.b+w,y0,y2)}
  });
  return R;
}
// La petite courbe : le P&L cumulé séance après séance, parti de zéro — au dessin de la courbe des objectifs
// (cadre sombre, zéro et objectif en pointillés, étiquette de l'objectif, points, dates dessous).
// La courbe d'une carte (choix de l'utilisateur, proposition 5 « Cours et volume ») : le P&L cumulé en ligne, coupée à
// zéro par la géométrie (vert au-dessus, rouge en dessous), un axe des prix à droite avec sa grille, l'étiquette de la
// dernière valeur et son fil pointillé, l'objectif (ou l'étape du cycle d'un financé, payouts retirés compris) en ligne
// pointillée avec son étiquette d'axe — ou en pastille épinglée en haut s'il est hors du cadre : le graphique se cale
// sur les séances ; dessous, le P&L de chaque séance en barres pleines, comme le volume d'un graphique de trading.
function cptPasAxe(et,max){var P=[25,50,100,200,250,500,1000,2000,2500,5000,10000,20000,25000,50000];for(var i=0;i<P.length;i++)if(et/P[i]<=max)return P[i];return 100000}
function cptKAxe(v){if(!v)return '0';var a=Math.abs(v);return (v<0?'−':'')+(a>=1000?(Math.round(a/100)/10).toString().replace('.',',')+'K':String(Math.round(a)))}
function cptCourbeHTML(E,W,H,o){
  W=W||288;H=H||100;o=o||{};
  // o (le mode Swing) : lib / libs = le mot d'un point (« Clôture », « jours ») ; lat = le latent des positions ouvertes,
  // en pointillé du dernier point vers la droite.
  var lib=o.lib||'Séance', libs=o.libs||'séances', lat=typeof o.lat==='number'&&isFinite(o.lat)&&o.lat?o.lat:null;
  var S=[0], cum=0, pl=[];
  E.jours.forEach(function(d){var v=parseFloat(d.pl)||0;pl.push(v);cum+=v;S.push(cum)});
  if(S.length<3)return '<div class="cpt-sk vide">'+(o.lib?(E.nSe?'La courbe arrive au deuxième jour':'Pas encore de position clôturée'):(E.nSe?'La courbe arrive à la deuxième séance':'Pas encore de séance'))+'</div>';
  // L'objectif, en P&L cumulé : celui du challenge, ou l'étape du cycle d'un financé (payouts retirés compris).
  var C=E.cyc, cb=null, lab='';
  if(C&&!C.jour1){
    var buf=C.etape==='buffer';
    cb=(E.po||0)+(buf?C.B:E.cible);lab=buf?'Buffer':'Payout n°'+C.n;
  }else if(!C&&E.cible>0){cb=E.cible;lab='Objectif'}
  if(!(cb>0)){cb=null;lab=''}
  var n=S.length-1, AX=40, CW=W-AX, HP=Math.round(H*.72), vt=HP+7;
  var SL=lat!=null?S.concat([S[S.length-1]+lat]):S;
  var mx=Math.max(0,Math.max.apply(null,SL)), mn=Math.min(0,Math.min.apply(null,SL));
  if(mx===mn)mx=mn+1;
  // un objectif hors du cadre s'épingle en haut : on laisse de la place au-dessus de la ligne pour sa pastille
  var epi=cb!=null&&cb>mx+(mx-mn)*.1, e0=mx-mn;mx+=e0*(epi?.32:.1);mn-=e0*.07;
  var Y=function(v){return 3+(HP-6)*(mx-v)/(mx-mn)}, slot=CW/n, X=function(j){return j?(j-.5)*slot:0};
  var pc=function(v,t){return (v/t*100).toFixed(2)+'%'};
  var last=S[n], yl=Y(last), ycb=cb!=null&&cb<=mx?Y(cb):null, g='', ax='', tags=[yl];
  if(ycb!=null)tags.push(ycb);
  // la grille et l'axe des prix (un repère trop près d'une étiquette s'efface)
  var st=cptPasAxe(mx-mn,3.4);
  for(var t=Math.ceil(mn/st)*st;t<=mx;t+=st){
    var y=Y(t);if(y<5||y>HP-4)continue;
    g+='<line class="'+(t===0?'zr':'gr')+'" x1="0" x2="'+CW+'" y1="'+y.toFixed(1)+'" y2="'+y.toFixed(1)+'"/>';
    if(!tags.some(function(q){return Math.abs(q-y)<10}))ax+='<span class="cpt-ax" style="top:'+pc(y,H)+'">'+cptKAxe(t)+'</span>';
  }
  // la ligne, coupée à zéro
  var T={g:'',p:''}, cur=null, xy=function(q){return q[0].toFixed(1)+' '+Y(q[1]).toFixed(1)};
  var seg=function(c,a,b){var m=xy(a),e=xy(b);if(cur&&cur.c===c&&cur.e===m)T[c]+=' L'+e;else T[c]+=' M'+m+' L'+e;cur={c:c,e:e}};
  for(var k=1;k<=n;k++){
    var a=[X(k-1),S[k-1]], b=[X(k),S[k]];
    if(a[1]>=0&&b[1]>=0)seg('g',a,b);else if(a[1]<=0&&b[1]<=0)seg('p',a,b);
    else{var z=[a[0]+(b[0]-a[0])*a[1]/(a[1]-b[1]),0];seg(a[1]>0?'g':'p',a,z);seg(b[1]>0?'g':'p',z,b)}
  }
  // le volume : le P&L de chaque séance
  var mxv=Math.max.apply(null,pl.map(Math.abs))||1, hv=H-vt, bw=Math.max(2,Math.min(9,slot*.62)), bars='';
  pl.forEach(function(v,k){var h=Math.max(2,Math.abs(v)/mxv*hv);bars+='<rect class="'+(v<0?'vp':'vg')+'" x="'+(X(k+1)-bw/2).toFixed(1)+'" y="'+(H-h).toFixed(1)+'" width="'+bw.toFixed(1)+'" height="'+h.toFixed(1)+'"/>'});
  // l'objectif : sa ligne et son étiquette d'axe, ou une pastille épinglée en haut
  var obj='';
  if(cb!=null){
    if(ycb!=null){
      g+='<line class="cb" x1="0" x2="'+CW+'" y1="'+ycb.toFixed(1)+'" y2="'+ycb.toFixed(1)+'"/>';
      // La dernière valeur tout près de l'objectif (un payout qui s'ouvre au minimum de la firme) : l'étiquette passe sous
      // la ligne (le point de fin la couvrait) et la pastille de l'objectif laisse l'échelle à celle de la valeur.
      var dessous=yl>=ycb-15&&yl<=ycb+2, cache=Math.abs(yl-ycb)<15;
      obj='<span class="cpt-cv-lab'+(cb<=last?' ok':'')+(dessous?' dessous':'')+'" style="top:'+pc(ycb,H)+'">'+cptE(lab)+'</span>'
        +(cache?'':'<span class="cpt-tg o" style="top:'+pc(ycb,H)+'">'+cptKAxe(cb)+'</span>');
    }else obj='<span class="cpt-epi">'+cptE(lab)+' '+cptKAxe(cb)+' ↑</span>';
  }
  var cl=last<0?'p':'g';
  g+='<line class="gd '+cl+'" x1="'+X(n).toFixed(1)+'" x2="'+CW+'" y1="'+yl.toFixed(1)+'" y2="'+yl.toFixed(1)+'"/>';
  // le latent (mode Swing) : un pointillé du dernier point jusqu'au bord, à la hauteur du solde avec les positions ouvertes
  var latH='';
  if(lat!=null){var yq=Y(last+lat), cq=last+lat<0?'p':'g';
    g+='<line class="lat '+cq+'" x1="'+X(n).toFixed(1)+'" x2="'+CW+'" y1="'+yl.toFixed(1)+'" y2="'+yq.toFixed(1)+'"/>';
    if(Math.abs(yq-yl)>=13)latH='<span class="cpt-tg lat" style="top:'+pc(yq,H)+'" data-tip="Avec le latent">'+(last+lat>0?'+':last+lat<0?'−':'')+Math.abs(Math.round(last+lat)).toLocaleString('en-US')+'</span>'}
  var dt=function(j){var k=String((E.jours[j-1]||{}).date||'').slice(0,10);if(!/^\d{4}-\d{2}-\d{2}$/.test(k))return '';
    try{return new Date(k+'T12:00:00').toLocaleDateString('fr-FR',{day:'numeric',month:'short'}).replace('.','')}catch(_){return ''}};
  var data=[];
  for(var j=1;j<=n;j++)data.push(pc(X(j),W).replace('%','')+'|'+pc(Y(S[j]),H).replace('%','')+'|'+j+'|'+Math.round(pl[j-1])+'|'+Math.round(S[j])+'|'+dt(j));
  var d1=dt(1), dn=dt(n);
  return '<div class="cpt-cv cpt-cv5" data-pts="'+cptE(data.join(';'))+'" data-t="'+(cb!=null?Math.round(cb):0)+'" data-cw="'+pc(CW,W).replace('%','')+'"'+(o.lib?' data-lib="'+cptE(lib)+'"':'')+'>'
    +'<svg class="cpt-sk" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" aria-hidden="true">'+g
    +'<line class="sep" x1="0" x2="'+CW+'" y1="'+(vt-4)+'" y2="'+(vt-4)+'"/>'+bars
    +(T.g?'<path class="l g" d="'+T.g.trim()+'"/>':'')+(T.p?'<path class="l p" d="'+T.p.trim()+'"/>':'')+'</svg>'
    +ax+obj+latH
    +'<span class="cpt-tg '+cl+'" style="top:'+pc(yl,H)+'">'+(last>0?'+':last<0?'−':'')+Math.abs(Math.round(last)).toLocaleString('en-US')+'</span>'
    +'<i class="cpt-cvp fin '+cl+'" style="left:'+pc(X(n),W)+';top:'+pc(yl,H)+'"></i></div>'
    +'<div class="cpt-ech"><span>'+cptE(d1||lib+' 1')+'</span><em>'+n+' '+libs+'</em><span>'+cptE(dn||lib+' '+n)+'</span></div>';
}
// L'action utile à l'état : une seule, le reste dans le menu ⋯.
function cptActionHTML(E,fiche){
  var n=cptJs(E.n), C=E.cyc;
  if(E.st==='active'){
    if(E.demo&&!(E.cible>0)&&!fiche&&typeof sjDepuisCarte==='function')return '<button type="button" class="cpt-act" aria-label="Saisir ma séance" onclick="event.stopPropagation();sjDepuisCarte(\''+n+'\')">'+cptIco('plus')+'<span>Saisir ma séance</span></button>';
    if(C)return '<button type="button" class="cpt-act payout-btn'+(E.fait?' vif':'')+'" aria-label="Payout sorti" onclick="event.stopPropagation();signalerPayout(\''+n+'\')" data-tip="Signaler un payout : ta part du profit sort du solde">'
      +cptIco('usd')+'<span>Payout sorti</span></button>';
    return '<button type="button" class="cpt-act pass-btn'+(E.fait?' vif':'')+'" aria-label="Challenge passé" onclick="event.stopPropagation();markChallengePassed(\''+n+'\')">'+cptIco('ok')+'<span>Challenge passé</span></button>';
  }
  if(E.st==='passed'){
    if(E.demo)return '<button type="button" class="cpt-act reel vif" aria-label="Passer en réel" onclick="event.stopPropagation();dmoPasserReel(\''+n+'\')" data-tip="Ouvre le vrai challenge, aux mêmes règles">'+cptIco('reel')+'<span>Passer en réel</span></button>';
    if(E.enfant)return '<button type="button" class="cpt-act voir" aria-label="Voir le financé" onclick="event.stopPropagation();cptVoirFinance(\''+n+'\')">'+cptIco('fleche')+'<span>Voir le financé</span></button>';
    if(fiche)return '';
    return '<button type="button" class="cpt-act voir" onclick="event.stopPropagation();openAccountPage(\''+n+'\')">'+cptIco('fiche')+'<span>Ouvrir la fiche</span></button>';
  }
  return '<button type="button" class="cpt-act restore-btn" aria-label="Restaurer" onclick="event.stopPropagation();restoreAccount(\''+n+'\')">'+cptIco('retour')+'<span>Restaurer</span></button>';
}
/* La carte d'un compte. data !== getUserData() : la carte d'un autre (l'admin), en lecture seule. */
function cptCarteHTML(name,data){
  var ro=false;try{ro=data!==getUserData()}catch(_){}
  var acc=(data.accounts||{})[name];
  if(!acc)return '';
  if(!ro&&cptSwing())return swcCarteHTML(name,data);
  var ph=currentPhase, pd=acc[ph];
  // Comme la carte d'origine : la cible quotidienne d'un financé selon sa taille, si elle manque.
  if(!ro&&ph==='funded'&&pd&&typeof FUNDED_DAILY_MIN==='object'&&FUNDED_DAILY_MIN[acc.size||50000]&&(!pd.target||pd.target===0))pd.target=FUNDED_DAILY_MIN[acc.size||50000];
  var E=cptEtat(name,data,ph), n=cptJs(name);
  var cls='account-card cpt-c '+(ro?'adm-ro':'clickable')+' cpt-'+E.st+' '+E.ton+(E.st==='passed'?' passed':'')+(E.st==='blown'?' blown':'')
    +(E.boss?' boss boss-'+E.boss:'')+(E.fait&&E.st==='active'?' fait':'');
  var grip=!ro&&accGroupe==='aucun'?'<span class="acc-drag-handle cpt-grip" draggable="true" data-tip="Glisser pour ranger" onmousedown="event.stopPropagation()" onclick="event.stopPropagation()">'+CPT_GRIP+'</span>':'';
  var menu=ro?'':'<button type="button" class="cpt-mb" aria-label="Actions du compte" aria-haspopup="menu" aria-expanded="false" onclick="event.stopPropagation();cptMenu(this,\''+n+'\')" onkeydown="event.stopPropagation()">'+CPT_POINTS+'</button>';
  var plS=cptPctSolde(E), pv=cptPlCadran(E);
  // Toute la carte s'ouvre d'un clic ; au clavier, c'est le nom (un vrai bouton) qui ouvre la fiche. Plus de décor :
  // ni taille géante en filigrane, ni sol, ni halo (le style d'Apple).
  return '<div class="'+cls+'" data-name="'+cptE(name)+'" data-pct="'+Math.round(E.pct)+'" draggable="false"'
      +(ro?'':' onclick="openAccountPage(\''+n+'\')"')+'>'
    +'<div class="cpt-haut">'+cptBandeHTML(E)+'</div>'
    +'<div class="cpt-h">'+cptLogo(E.firme,'',E.demo)
      +'<div class="cpt-id">'+(ro?'<b class="cpt-nom">'+cptE(E.nom)+'</b>':'<button type="button" class="cpt-nom" aria-label="'+cptE(E.nom)+' : ouvrir la fiche" onclick="event.stopPropagation();openAccountPage(\''+n+'\')">'+cptE(E.nom)+'</button>')+'<em>'+cptE(E.firme||(E.demo?'Compte libre':'Prop firm à renseigner'))+(E.size?' · '+cptK(E.size):'')+'</em></div>'
      +grip+menu+'</div>'
    +'<div class="cpt-hr">'+cptMedailleHTML(E,name)
      +'<span class="cpt-tx"><span class="cpt-ce-l">'+(E.cyc?'Gain dans le compte':'P&amp;L du challenge')+'</span><b class="cpt-pl '+(pv>0?'hausse':pv<0?'baisse':'')+(Math.abs(pv)>=99999.5?' long':'')+'" data-v="'+Math.round(pv)+'">'+cptS(pv)+'</b>'
      +'<span class="cpt-solde" data-carre><span>Solde</span><b>'+cptM(E.solde)+'</b><i class="'+(plS>0?'hausse':plS<0?'baisse':'')+'">'+(plS>0?'+':plS<0?'−':'')+Math.abs(plS).toFixed(2).replace('.',',')+' %</i></span></span></div>'
    +'<div class="cpt-skw"'+(ro?'':' onclick="event.stopPropagation();openChartModal(\''+n+'\')"')+'>'+cptCourbeHTML(E)+(ro||E.jours.length<2?'':'<span class="cpt-sk-ag">Agrandir ↗</span>')+'</div>'
    +cptKsHTML(E)
    +cptLigneHTML(E)
    +cptTvHTML(E)
    +(ro?'':'<div class="cpt-pied">'+cptActionHTML(E)+'</div>')
    +'</div>';
}
function cptVoirFinance(name){
  var d=getUserData(), a=(d.accounts||{})[name];
  var k=Object.keys(d.accounts||{}).find(function(x){var f=d.accounts[x];return f&&f.phase==='funded'&&f.sourceChallengeName===name});
  if(!k){openAccountPage(name);return}
  applyPhase(estLive(d.accounts[k])?'live':'funded');
  openAccountPage(k);
}

/* ── La courbe d'une carte : le réticule d'un graphique de trading — deux pointillés, la valeur sur l'axe, la légende
   de la séance en haut à gauche ── */
document.addEventListener('pointermove',function(e){
  var t=e.target&&e.target.closest?e.target.closest('.cpt-skw'):null;
  document.querySelectorAll('.cpt-skw.vise').forEach(function(w){if(w!==t)cptViseurOff(w)});
  if(!t)return;
  var cv=t.querySelector('.cpt-cv[data-pts]');if(!cv)return;
  var P=cv.dataset.pts.split(';').filter(Boolean).map(function(z){var q=z.split('|');return {x:+q[0],y:+q[1],j:+q[2],v:+q[3],c:+q[4],d:q[5]||''}});
  if(!P.length)return;
  var r=cv.getBoundingClientRect(), vx=(e.clientX-r.left)/r.width*100, b=P[0], tgt=+cv.dataset.t||0, cw=+cv.dataset.cw||100;
  P.forEach(function(p){if(Math.abs(p.x-vx)<Math.abs(b.x-vx))b=p});
  var mk=function(cls,tag){var el=cv.querySelector('.'+cls);if(!el){el=document.createElement(tag||'i');el.className=cls;cv.appendChild(el)}return el};
  var x=mk('cpt-sk-x'), y=mk('cpt-sk-y'), v=mk('cpt-sk-v','span'), bu=mk('cpt-sk-b','span');
  t.classList.add('vise');
  x.style.left=b.x+'%';x.style.setProperty('--py',b.y+'%');x.classList.toggle('p',b.c<0);
  y.style.top=b.y+'%';y.style.width=cw+'%';
  v.style.top=b.y+'%';v.textContent=(b.c>0?'+':b.c<0?'−':'')+Math.abs(b.c).toLocaleString('en-US');
  bu.innerHTML='<small>'+cptE(cv.dataset.lib||'Séance')+' '+b.j+(b.d?' · '+cptE(b.d):'')+'</small><b class="'+(b.v>0?'hausse':b.v<0?'baisse':'nul')+'">'+cptS(b.v)+'</b>'
    +(tgt>0?'<em>'+Math.round(b.c/tgt*100)+' %</em>':'');
},{passive:true});
function cptViseurOff(w){w.classList.remove('vise');w.querySelectorAll('.cpt-sk-x,.cpt-sk-y,.cpt-sk-v,.cpt-sk-b').forEach(function(el){el.remove()})}

/* ══ 3. Le menu ⋯ ══
   Une liste maison posée au-dessus de la page : tout ce qu'on peut faire du compte, selon son état. */
function cptMenuItems(E,fiche){
  var it=[], a=E.a, mk=function(ic,t,fn,cls){it.push({ic:ic,t:t,fn:fn,cls:cls||''})}, sep=function(){if(it.length&&it[it.length-1]!=='-')it.push('-')};
  var marque=a.payoutSorti?'Retirer la marque payout':'Marquer un payout sorti';
  if(E.st==='active'){
    // La séance du jour d'abord (depuis la carte : la fiche s'ouvre, puis la feuille). Sur la fiche, le pupitre la porte déjà.
    // En mode Swing : ouvrir une position sur ce compte (la feuille du carnet, le compte coché).
    if(cptSwing()){mk('plus','Ouvrir une position','swcPosition');sep()}
    else if(!fiche&&typeof sjDepuisCarte==='function'){mk('plus','Saisir ma séance','sjDepuisCarte');sep()}
    if(E.cyc){mk('usd','Payout sorti','signalerPayout');mk('coffre','Payé avec le solde','payerAvecSolde')}
    else if(E.demo){if(E.cible>0)mk('ok','Challenge passé','markChallengePassed')}
    else{mk('ok','Challenge passé','markChallengePassed');mk('usd',marque,'basculerPayout')}
    mk('x','Compte cramé','markAccountBlown','rouge');
    sep();mk('copie','Dupliquer','dupliquerCompte');if(E.demo)mk('reel','Passer en réel','dmoPasserReel');mk('courbe','Agrandir la courbe','openChartModal');mk('fiche','Ouvrir la fiche','openAccountPage');
    sep();mk('poub','Supprimer','removeAccount','danger');
  }else if(E.st==='passed'){
    if(E.demo)mk('reel','Passer en réel','dmoPasserReel');
    if(E.enfant)mk('fleche','Voir le financé','cptVoirFinance');
    if(!E.demo)mk('usd',marque,'basculerPayout');
    mk('courbe','Agrandir la courbe','openChartModal');mk('fiche','Ouvrir la fiche','openAccountPage');
    sep();mk('retour','Annuler la validation','undoChallengePassed');mk('poub','Supprimer définitivement','deletePassedChallenge','danger');
  }else{
    mk('retour','Restaurer','restoreAccount');mk('copie',E.demo?'Recommencer en démo':'Racheter le même compte','dupliquerCompte');
    if(E.demo)mk('reel','Passer en réel','dmoPasserReel');
    else if(E.cyc)mk('usd','Payout sorti','signalerPayout');else mk('usd',marque,'basculerPayout');
    mk('courbe','Agrandir la courbe','openChartModal');mk('fiche','Ouvrir la fiche','openAccountPage');
    sep();mk('poub','Supprimer définitivement','deleteAccountPermanently','danger');
  }
  // En mode Swing : le mode du compte (Scalping, Swing ou les deux), juste avant la suppression.
  if(cptSwing()){var js=it.lastIndexOf('-'), im={ic:'reglages',t:'Mode du compte',fn:'swcChoixOuvrir',cls:''};if(js>0)it.splice(js,0,im);else it.push(im)}
  if(fiche)it=it.filter(function(x){return x==='-'||x.fn!=='openAccountPage'}).filter(function(x,i,t){return x!=='-'||(i>0&&t[i-1]!=='-'&&i<t.length-1)});
  return it;
}
function cptMenu(btn,name,fiche){
  var deja=CPT.menu&&CPT.menu.btn===btn;
  cptMenuFermer();
  if(deja)return;
  var data=getUserData();if(!data||!data.accounts[name])return;
  var E=cptEtat(name,data,(data.accounts[name].phase)||currentPhase), it=cptMenuItems(E,fiche==='fiche');
  var m=document.createElement('div');
  m.className='cpt-menu';m.setAttribute('role','menu');m.setAttribute('aria-label','Actions de '+E.nom);m.dataset.casse='non';
  m.innerHTML='<div class="cpt-menu-h">'+cptLogo(E.firme,'sm',E.demo)+'<span><b>'+cptE(E.nom)+'</b><em>'+cptE(E.firme||(E.demo?'Compte libre':'Prop firm à renseigner'))+(E.size?' · '+cptK(E.size):'')+'</em></span></div>'
    +it.map(function(x,i){return x==='-'?'<i class="cpt-menu-s" role="separator"></i>'
      :'<button type="button" role="menuitem" tabindex="-1" class="cpt-mi '+x.cls+'" data-i="'+i+'">'+cptIco(x.ic)+'<span>'+cptE(x.t)+'</span></button>'}).join('');
  document.body.appendChild(m);
  CPT.menu={el:m,btn:btn,nom:name,it:it,t:Date.now()};
  btn.setAttribute('aria-expanded','true');btn.classList.add('on');
  var r=btn.getBoundingClientRect(), w=m.offsetWidth, h=m.offsetHeight, vw=window.innerWidth, vh=window.innerHeight;
  var x=Math.max(8,Math.min(vw-w-8,r.right-w)), y=r.bottom+8;
  if(y+h>vh-8&&r.top-h-8>8){y=r.top-h-8;m.classList.add('haut')}
  y=Math.max(8,Math.min(vh-h-8,y));
  m.style.left=x+'px';m.style.top=y+'px';
  m.style.setProperty('--ox',Math.max(12,Math.min(w-12,r.left+r.width/2-x))+'px');
  m.addEventListener('click',function(e){var b=e.target.closest('.cpt-mi');if(b)cptMenuAgir(+b.dataset.i)});
  m.addEventListener('keydown',cptMenuClavier);
  var l=m.querySelectorAll('.cpt-mi');if(l[0])l[0].focus({preventScroll:true});
  requestAnimationFrame(function(){m.classList.add('ouvert')});
}
function cptMenuClavier(e){
  var M=CPT.menu;if(!M)return;
  var l=Array.prototype.slice.call(M.el.querySelectorAll('.cpt-mi')), i=l.indexOf(document.activeElement);
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();var j=e.key==='ArrowDown'?(i+1)%l.length:(i-1+l.length)%l.length;l[j].focus()}
  else if(e.key==='Home'){e.preventDefault();l[0].focus()}
  else if(e.key==='End'){e.preventDefault();l[l.length-1].focus()}
  else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();var b=M.btn;cptMenuFermer();if(b&&b.isConnected)b.focus()}
  else if(e.key==='Tab'){cptMenuFermer()}
}
function cptMenuAgir(i){
  var M=CPT.menu;if(!M)return;
  var x=M.it[i], n=M.nom;cptMenuFermer();
  if(!x||x==='-')return;
  var f=window[x.fn];if(typeof f==='function')f(n);
}
function cptMenuFermer(){
  var M=CPT.menu;if(!M)return;
  CPT.menu=null;
  if(M.btn){M.btn.setAttribute('aria-expanded','false');M.btn.classList.remove('on')}
  M.el.remove();
}
document.addEventListener('pointerdown',function(e){var M=CPT.menu;if(M&&!M.el.contains(e.target)&&!(M.btn&&M.btn.contains(e.target)))cptMenuFermer()},true);
window.addEventListener('resize',function(){cptMenuFermer()});
// Un défilement ferme le menu (il est posé sur la page) — pas celui qui suit tout juste son ouverture.
window.addEventListener('scroll',function(){if(CPT.menu&&Date.now()-CPT.menu.t>250)cptMenuFermer()},{passive:true});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&CPT.menu){var b=CPT.menu.btn;cptMenuFermer();if(b&&b.isConnected)b.focus();e.stopPropagation()}},true);

/* ══ 4. La page ══ */
// La recherche lit aussi le nom officiel de la firme (« lucid trading » trouve un compte noté « Lucid »).
function cptFirmeOff(f){return f&&typeof jdFirmeTexte==='function'?jdFirmeTexte(f):(f||'')}
function cptCompteTexte(E){return (E.nom+' '+E.n+' '+E.firme+' '+(E.firme?cptFirmeOff(E.firme):'')+' '+(E.size?cptK(E.size)+' '+Math.round(E.size/1000)+'k':'')).toLowerCase()}
function cptNorm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').trim()}
function cptChercher(v){
  CPT.q=String(v||'');
  clearTimeout(CPT.tq);
  CPT.tq=setTimeout(function(){renderAccounts()},110);
  var w=document.querySelector('#cpt-bar .cpt-q');if(w)w.classList.toggle('plein',!!CPT.q);
}
function cptEffacer(){var i=document.getElementById('cpt-q');if(i){i.value='';i.focus()}CPT.q='';renderAccounts()}
function cptVue(v){
  CPT.vue=v==='liste'?'liste':'cartes';
  try{localStorage.setItem('jd-cpt-vue',CPT.vue);localStorage.setItem('v7Vue',CPT.vue)}catch(_){}
  renderAccounts();
}
function cptTrier(col){
  if(CPT.tri.col===col)CPT.tri.dir=-CPT.tri.dir;else{CPT.tri.col=col;CPT.tri.dir=col==='nom'||col==='firme'?1:-1}
  try{localStorage.setItem('jd-cpt-tri',JSON.stringify(CPT.tri))}catch(_){}
  renderAccounts();
}
/* Les mots de la page, selon la vue. */
function cptPage(){
  var k=phaseVue();
  var P=k==='challenge'?{k:k,mot:'Challenges',un:'challenge',des:'challenges',titre:'Tes challenges'}
    :k==='demo'?{k:k,mot:'Démo',un:'compte démo',des:'comptes démo',titre:'Tes comptes démo'}
    :k==='live'?{k:k,mot:'Live',un:'compte live',des:'comptes live',titre:'Tes comptes live'}
    :{k:k,mot:'Financés',un:'compte financé',des:'comptes financés',titre:'Tes comptes financés'};
  P.ch=k==='challenge'||k==='demo';
  return P;
}

/* Le rendu de la page : la même logique que l'original (filtre, groupes linkés, sections par
   mois ou semaine de l'issue, ordre manuel en « Aucun »), plus la recherche et la liste. */
function cptRendre(){
  var data=getUserData();
  var grid=document.getElementById('accounts-grid'), bar=document.getElementById('acc-bar');
  if(!grid||!data)return;
  CPT.rendu=Date.now();
  cptMenuFermer();
  var P=cptPage();
  // Les comptes du mode affiché (outils/swing/sw-comptes.js) : en Swing, ceux du swing et des deux modes ; en Scalping,
  // ceux du scalping et des deux modes (sans compte réglé en Swing, rien ne change).
  var sw=cptSwing(), po=typeof swcPortes==='function'?swcPortes(data):{}, md=sw?'swing':'scalping';
  var tous=Object.keys(data.accounts||{}).filter(function(n){return dansVue(data.accounts[n])&&(typeof jdCompteDuMode!=='function'||jdCompteDuMode(n,md,data,po))});
  var cpt={active:0,passed:0,blown:0,payout:0};
  tous.forEach(function(n){
    var st=data.accounts[n].state||'active';
    cpt[(st==='passed'||st==='blown')?st:'active']++;
    if(data.accounts[n].payoutSorti)cpt.payout++;
  });
  var fil=accFiltre();
  // Pas de filtre « Payout » en Démo (un compte démo ne paie rien) : celui choisi ailleurs y vaut « Tous ».
  if(P.k==='demo'&&fil==='payout')fil='tous';
  var E={};tous.forEach(function(n){E[n]=cptEtat(n,data,currentPhase);if(sw)E[n].X=swcEtat(n,data)});
  if(sw&&typeof swcCharger==='function')swcCharger();
  var q=cptNorm(CPT.q);
  var filtered=tous.filter(function(n){
    if(q&&cptNorm(cptCompteTexte(E[n])).indexOf(q)<0)return false;
    if(fil==='tous')return true;
    if(fil==='payout')return !!data.accounts[n].payoutSorti;
    var st=data.accounts[n].state||'active';
    return fil===((st==='passed'||st==='blown')?st:'active');
  });
  if(sw)swcSalle(data,tous,E,P);else cptSalle(data,tous,E,P);
  cptBarre(bar,tous.length,cpt,fil,P);
  var vd=document.getElementById('view-dashboard');
  if(vd){vd.classList.add('cpt-on');vd.classList.toggle('cpt-liste-on',CPT.vue==='liste');vd.classList.remove('v7-liste-on')}
  var vl=document.getElementById('v7-liste');if(vl)vl.innerHTML='';
  if(bar)bar.classList.toggle('cpt-cache',!tous.length);
  if(!filtered.length){grid.innerHTML=tous.length?cptVideHTML(tous.length,fil,P):'';cptApres(grid);return}
  var tri=function(x,y){
    var a=accDateRef(data.accounts[x]), b=accDateRef(data.accounts[y]);
    if(a!==b)return (b||'').localeCompare(a||'');
    return x.localeCompare(y);
  };
  var liste=CPT.vue==='liste';
  // Les groupes linkés : une pile en tête de leur section (en liste : leurs lignes réunies).
  var lies={}, lkPar={};
  lkListe(data).forEach(function(l){
    var m=l.comptes.filter(function(n){return filtered.indexOf(n)>=0}).sort(tri);
    if(m.length<2)return;
    m.forEach(function(n){lies[n]=1});
    var k=accGroupe==='aucun'?'':lkCleSection(m,data);
    (lkPar[k]=lkPar[k]||[]).push(liste?cptLkLignesHTML(l,m,E):lkBlocHTML(l,m,data));
  });
  var lk=function(k){return (lkPar[k]||[]).join('')};
  var corps=function(k,noms){
    var seuls=noms.filter(function(n){return !lies[n]});
    if(liste)return '<div class="cpt-tab" role="table">'+cptTeteHTML()+lk(k)+cptTrierNoms(seuls,E).map(function(n){return cptLigneTabHTML(E[n])}).join('')+'</div>';
    return '<div class="acc-cards">'+lk(k)+seuls.map(function(n){return cptCarteHTML(n,data)}).join('')+'</div>';
  };
  if(accGroupe==='aucun'){
    var ordre=data[currentPhase==='challenge'?'orderChallenge':'orderFunded'];
    if(Array.isArray(ordre)&&ordre.length){
      var idx=function(n){var i=ordre.indexOf(n);return i<0?9999:i};
      filtered.sort(function(x,y){return idx(x)-idx(y)});
    }else filtered.sort(tri);
    grid.innerHTML='<section class="acc-grp cpt-sec seule">'+corps('',filtered)+'</section>';
    cptApres(grid);return;
  }
  var grp={};
  filtered.forEach(function(n){
    var a=data.accounts[n], st=a.state||'active';
    var k=(st==='passed'||st==='blown')?accCle(accDateRef(a)):'encours';
    (grp[k]=grp[k]||[]).push(n);
  });
  grid.innerHTML=Object.keys(grp).sort(function(x,y){
    if(x==='encours'||y==='encours')return x==='encours'?-1:(y==='encours'?1:0);
    return y.localeCompare(x);
  }).map(function(k){
    var l=grp[k].sort(tri);
    return '<section class="acc-grp cpt-sec'+(accPlie[k]?' plie':'')+'" data-k="'+cptE(k)+'">'+cptSecTeteHTML(k,l,E,data)+corps(k,l)+'</section>';
  }).join('');
  cptApres(grid);
}
/* L'en-tête d'une section : une plaque de verre — son nom et son nombre de comptes, l'anneau de ses issues
   (l'anneau d'Activité partagé : validés en vert, cramés en rouge ; pour des financés, la part des comptes payés),
   ses états en pastilles grises, la bande de ses comptes en barres pleines (apBarres : un compte = une barre, gain
   au-dessus de zéro, perte en dessous) et son P&L. Ni liseré ni lueur. */
function cptSecTeteHTML(k,l,E,data){
  var pl=0, e={active:0,passed:0,blown:0}, po=0, boss=0, prets=0, fin=l.length&&E[l[0]].ph==='funded';
  l.forEach(function(n){var x=E[n];pl+=x.total;e[x.st]++;if(x.nPay||data.accounts[n].payoutSorti)po++;if(x.boss)boss++;if(x.st==='active'&&x.fait)prets++});
  var acc=function(v,s,p){return v+' '+(v>1?p:s)};
  var puces='';
  if(k!=='encours'&&e.active)puces+=cptBadge(e.active+' en cours','','active');
  if(!fin&&e.passed)puces+=cptBadge(acc(e.passed,'validé','validés'),'','passed');
  if(po)puces+=cptBadge(fin?acc(po,'payé','payés'):acc(po,'payout','payouts'),'','payout');
  if(e.blown)puces+=cptBadge(acc(e.blown,'cramé','cramés'),'','blown');
  if(k==='encours'&&boss)puces+=cptBadge(boss+' en mode boss','','boss');
  if(k==='encours'&&prets)puces+=cptBadge(acc(prets,fin?'payout prêt':'à valider',fin?'payouts prêts':'à valider'),'','pret');
  // L'anneau des issues : un challenge se juge sur les terminés (validés / cramés), un financé sur tous ses comptes.
  var an='';
  if(k!=='encours'){
    var tot=fin?l.length:e.passed+e.blown, bon=fin?po:e.passed, mal=e.blown;
    if(tot){
      var taux=Math.round(bon/tot*100);
      an='<span class="cpt-sec-an" data-tip="'+cptE(fin?bon+' compte'+(bon>1?'s':'')+' payé'+(bon>1?'s':'')+' sur '+tot:e.passed+' validé'+(e.passed>1?'s':'')+' sur '+tot+' terminé'+(tot>1?'s':''))+'">'
        +(fin?apAnneau(bon/tot,{t:'pos',ep:15}):apAnneau([{v:bon,t:'pos'},{v:mal,t:'neg'}],{ep:15}))
        +'<span><b class="taux">'+taux+' %</b><small>'+(fin?'payés':'validés')+'</small></span></span>';
    }
  }
  // La bande des comptes : des barres pleines autour de zéro (40 comptes au plus), une bulle par barre.
  var bw=l.length<=6?10:l.length<=16?8:6, lb=l.slice(0,40);   // peu de comptes : des barres plus larges
  var bande=apBarres(lb.map(function(n){var v=Math.round(E[n].total);return {v:v,tip:E[n].nom+' · '+cptS(v)}}),
    {w:Math.max(48,lb.length*bw+(lb.length-1)*3),h:40,gap:3,max:bw,r:2,cls:'cpt-sec-b'});   // 48 px au moins : la ligne de zéro dépasse un peu
  var lib=k==='encours'?'P&L en cours':/^\d{4}-\d{2}$/.test(k)?'P&L du mois':'P&L';
  return '<button type="button" class="acc-grp-h cpt-sec-h" aria-expanded="'+(accPlie[k]?'false':'true')+'" onclick="accPlier(\''+cptJs(k)+'\')">'
    +'<span class="acc-grp-ch" aria-hidden="true"></span>'
    +'<span class="cpt-sec-id"><span class="acc-grp-t">'+cptE(accLibelle(k))+'</span>'
      +'<span class="cpt-sec-sous"><span class="acc-grp-n">'+l.length+'</span>compte'+(l.length>1?'s':'')+'</span></span>'
    +an
    +'<span class="acc-grp-e">'+puces+'</span>'
    +bande
    +'<span class="cpt-sec-r"><small>'+lib+'</small><span class="acc-grp-pl '+(pl>0?'hausse':pl<0?'baisse':'nul')+'">'+cptS(pl)+'</span></span>'
  +'</button>';
}
function cptVideHTML(nTous,fil,P){
  var t,x,b='';
  if(CPT.q&&nTous){t='Aucun compte ne correspond à « '+cptE(CPT.q)+' »';x='Cherche un nom, une prop firm ou une taille (« 50K »).';
    b='<button type="button" class="cpt-b2" onclick="cptEffacer()">Effacer la recherche</button>'}
  else if(nTous){
    if(fil==='payout'){t='Aucun compte n’a encore sorti de payout';x=P.ch?'Marque-le depuis le menu ⋯ de sa carte.':'Signale-le depuis sa carte, avec « Payout sorti ».'}
    else{t='Aucun compte dans ce filtre';x='Choisis « Tous » pour revoir l’ensemble de tes '+P.des+'.'}
    b='<button type="button" class="cpt-b2" onclick="accVue(\'filtre\',\'tous\')">Tout afficher</button>';
  }else if(P.k==='demo'){t='Aucun compte démo pour l’instant';x='Entraîne-toi sans argent réel : aux règles d’une prop firm (le comparateur les remplit) ou sur ton simulateur, avec ton solde de départ.';
    b='<button type="button" class="cpt-b1" onclick="addAccount()">'+cptIco('plus')+'<span>Ajouter un compte démo</span></button>'}
  else if(P.k==='challenge'){t='Aucun challenge pour l’instant';x='Ajoute ton premier challenge depuis le comparateur : prix, règles et objectif se remplissent tout seuls.';
    b='<button type="button" class="cpt-b1" onclick="addAccount()">'+cptIco('plus')+'<span>Ajouter un challenge</span></button>'}
  else if(P.k==='live'){t='Aucun compte live';x='Valide un challenge en choisissant « Live », ou crée-le directement.';
    b='<button type="button" class="cpt-b1" onclick="addAccount()">'+cptIco('plus')+'<span>Ajouter un compte live</span></button>'}
  else{t='Aucun compte financé';x='Ils naissent tout seuls quand tu valides un challenge — ou ajoute-le directement.';
    b='<button type="button" class="cpt-b1" onclick="addAccount()">'+cptIco('plus')+'<span>Ajouter un compte financé</span></button>'}
  return '<div class="acc-cards"><div class="acc-vide cpt-vide" data-casse="non"><span class="cpt-vide-i">'+cptIco(P.k==='demo'?'demo':P.k==='challenge'?'cible':P.k==='live'?'eclair':'coffre')+'</span>'
    +'<b>'+t+'</b><span>'+x+'</span>'+b+'</div></div>';
}

/* ── La barre d'outils ── (posée une fois : le champ de recherche garde la main pendant la frappe) */
function cptBarre(bar,n,cpt,fil,P){
  if(!bar)return;
  var w=bar.querySelector('#cpt-bar');
  if(!w){
    bar.innerHTML='<div id="cpt-bar" class="cpt-bar" data-casse="non">'
      +'<label class="cpt-q"><span class="cpt-q-i">'+cptIco('cherche')+'</span>'
        +'<input id="cpt-q" type="search" autocomplete="off" spellcheck="false" placeholder="Rechercher un compte…" aria-label="Rechercher un compte" oninput="cptChercher(this.value)" onkeydown="if(event.key===\'Escape\'&&this.value){event.preventDefault();event.stopPropagation();cptEffacer()}">'
        +'<button type="button" class="cpt-q-x" aria-label="Effacer la recherche" onclick="cptEffacer()">'+cptIco('x')+'</button></label>'
      +'<div class="cpt-fil" role="group" aria-label="Afficher"></div>'
      +'<div class="cpt-grp" role="group" aria-label="Grouper par"></div>'
      +'<div class="cpt-vue" role="group" aria-label="Affichage"></div>'
    +'</div>';
    w=bar.querySelector('#cpt-bar');
    var i=w.querySelector('#cpt-q');i.value=CPT.q;
  }
  w.querySelector('.cpt-q').classList.toggle('plein',!!CPT.q);
  var b=function(champ,v,txt,nb){
    var cur=champ==='groupe'?accGroupe:fil, on=cur===v;
    return '<button type="button" class="acc-seg-b'+(on?' on':'')+'" aria-pressed="'+on+'" onclick="accVue(\''+champ+'\',\''+v+'\')">'+txt+(nb==null?'':'<i>'+nb+'</i>')+'</button>';
  };
  // Un financé ne se « valide » pas : le filtre Validés n'existe que pour les challenges.
  var f=b('filtre','tous','Tous',n)+b('filtre','active','En cours',cpt.active)+(P.ch||cpt.passed?b('filtre','passed','Validés',cpt.passed):'')
    +b('filtre','blown','Cramés',cpt.blown)+(P.k==='demo'?'':b('filtre','payout','Payout',cpt.payout));
  var g='<span class="cpt-lab">Grouper</span>'+b('groupe','mois','Mois')+b('groupe','semaine','Semaine')+b('groupe','aucun','Aucun');
  var v='<button type="button" class="acc-seg-b'+(CPT.vue==='cartes'?' on':'')+'" aria-pressed="'+(CPT.vue==='cartes')+'" data-tip="Cartes" aria-label="Cartes" onclick="cptVue(\'cartes\')">'+cptIco('cartes')+'</button>'
    +'<button type="button" class="acc-seg-b'+(CPT.vue==='liste'?' on':'')+'" aria-pressed="'+(CPT.vue==='liste')+'" data-tip="Liste" aria-label="Liste" onclick="cptVue(\'liste\')">'+cptIco('liste')+'</button>';
  var mets=function(sel,h){var e=w.querySelector(sel);if(e&&e.dataset.h!==h){e.innerHTML=h;e.dataset.h=h}};
  mets('.cpt-fil',f);mets('.cpt-grp',g);mets('.cpt-vue',v);
}

/* ── Le pupitre de la page ── (le mot de la page en géant, le seul de la page ; plus de sol, de halo ni de faisceau,
   plus de point « en direct » : le style d'Apple) */
function cptSalle(data,tous,E,P){
  var vd=document.getElementById('view-dashboard'), bar=document.getElementById('acc-bar');
  if(!vd||!bar)return;
  var h=document.getElementById('cpt-salle');
  if(!h){h=document.createElement('div');h.id='cpt-salle';h.className='cpt-salle';h.setAttribute('data-casse','non');bar.parentNode.insertBefore(h,bar)}
  var act=tous.filter(function(n){return E[n].st==='active'}), pas=tous.filter(function(n){return E[n].st==='passed'}), cr=tous.filter(function(n){return E[n].st==='blown'});
  var mois=(typeof todayISO==='function'?todayISO():new Date().toISOString()).slice(0,7);
  var duMois=function(l,k){return l.filter(function(n){return String(data.accounts[n][k]||'').slice(0,7)===mois}).length};
  var fini=pas.length+cr.length, taux=fini?pas.length/fini*100:null;
  var big, bigLab, ton, ks=[];
  if(P.ch){
    var pl=0, reste=0, boss=0;act.forEach(function(n){pl+=E[n].total;reste+=E[n].reste;if(E[n].boss)boss++});
    var prets=act.filter(function(n){return E[n].fait}).length;
    // À zéro : l'équilibre si l'un d'eux a tradé, sinon rien n'a encore commencé.
    big=pl;ton=pl>0?'t-pos':pl<0?'t-neg':act.some(function(n){return E[n].nSe})?'t-nul':'t-vide';
    bigLab=act.length?'P&L de '+(act.length>1?'tes '+act.length+' '+P.des+' en cours':'ton '+P.un+' en cours'):'Aucun '+P.un+' en cours';
    // la réussite : l'anneau d'Activité partagé, validés en vert, cramés en rouge (sa piste seule s'il n'y a rien de terminé)
    ks.push(cptInstrHTML('Réussite',taux==null?'—':Math.round(taux)+' %',fini?pas.length+' sur '+fini+' terminé'+(fini>1?'s':''):'aucun terminé',
      apAnneau([{v:pas.length,t:'pos'},{v:cr.length,t:'neg'}],{ep:15,cls:'cpt-i-an'})));
    ks.push(cptInstrHTML('En cours',String(act.length),boss?boss+' en mode boss':(prets?prets+' à valider':'')));
    ks.push(cptInstrHTML('Validés',String(pas.length),duMois(pas,'passedAt')?'+'+duMois(pas,'passedAt')+' ce mois-ci':'','',pas.length?'v':''));
    ks.push(cptInstrHTML('Cramés',String(cr.length),duMois(cr,'blownAt')?'+'+duMois(cr,'blownAt')+' ce mois-ci':'','',cr.length?'r':''));
    ks.push(cptInstrHTML('Reste à faire',act.length?cptM(reste):'—',act.length?'pour tout valider':''));
  }else{
    var po=0, nPo=0, payes=0, libre=0, dispo=0;
    tous.forEach(function(n){po+=E[n].poP;nPo+=E[n].nPay;if(E[n].nPay)payes++});   // les payouts seuls (pas les achats payés avec le solde)
    act.forEach(function(n){var C=E[n].cyc;if(C){libre+=C.libre;if(C.etape==='dispo')dispo++}});
    big=po;ton=po>0?'t-pos':'t-vide';   // aucun payout retiré : rien à saluer, ce n'est pas un équilibre
    bigLab=nPo?nPo+' payout'+(nPo>1?'s':'')+' retiré'+(nPo>1?'s':'')+' sur '+tous.length+' '+(tous.length>1?P.des:P.un):'Aucun payout retiré pour l’instant';
    ks.push(cptInstrHTML('Retirable',act.length?cptM(libre):'—',act.length?'sur '+act.length+' compte'+(act.length>1?'s':'')+' en cours':'','',libre>0?'v':''));
    ks.push(cptInstrHTML('Payouts prêts',String(dispo),dispo?'à retirer maintenant':'aucun pour l’instant','',dispo?'v':''));
    ks.push(cptInstrHTML('En cours',String(act.length),''));
    ks.push(cptInstrHTML('Payés',tous.length?Math.round(payes/tous.length*100)+' %':'—',payes+' compte'+(payes>1?'s':'')+' sur '+tous.length,
      apAnneau(tous.length?payes/tous.length:0,{t:'pos',ep:15,cls:'cpt-i-an'})));
    ks.push(cptInstrHTML('Cramés',String(cr.length),duMois(cr,'blownAt')?'+'+duMois(cr,'blownAt')+' ce mois-ci':'','',cr.length?'r':''));
  }
  var boutons='<span class="cpt-s-act">'
      +'<button type="button" class="cpt-b1" onclick="addAccount()">'+cptIco('plus')+'<span>Ajouter un compte</span></button>'
      +'<button type="button" class="cpt-b2 lk-new" onclick="lkEditer()" data-tip="Réunir des comptes tradés ensemble : un seul CSV, une seule note, un seul graphique">'+cptIco('lien')+'<span>Lier des comptes</span></button>'
    +'</span>';
  if(!tous.length){
    // Aucun compte dans la vue : le pupitre dit quoi faire, sans compteurs à zéro.
    var V={challenge:['Aucun challenge pour l’instant','Ajoute ton premier challenge : choisis la firme, la formule et la taille dans le comparateur, l’objectif et les règles se remplissent tout seuls.'],
      funded:['Aucun compte financé','Il naît tout seul quand tu valides un challenge — ou ajoute-le directement.'],
      live:['Aucun compte live','Valide un challenge en choisissant « Live », ou crée-le directement.'],
      demo:['Aucun compte démo pour l’instant','Entraîne-toi sans argent réel : aux règles d’une prop firm (le comparateur les remplit) ou sur ton simulateur, avec ton solde de départ.']}[P.k];
    var hv='<div class="cpt-s-haut vide"><i class="cpt-s-mot" aria-hidden="true">'+cptE(P.mot)+'</i><div class="cpt-s-g">'
      +'<span class="cpt-s-lab">'+cptE(P.titre)+'</span><b class="cpt-s-titre">'+V[0]+'</b><span class="cpt-s-sous">'+V[1]+'</span>'+boutons+'</div></div>';
    if(h.dataset.sig!==hv){h.innerHTML=hv;h.dataset.sig=hv}
    h.className='cpt-salle t-vide vide';
    return;
  }
  var html=''
    +'<div class="cpt-s-haut">'
      +'<i class="cpt-s-mot" aria-hidden="true">'+cptE(P.mot)+'</i>'
      +'<div class="cpt-s-g">'
        +'<span class="cpt-s-lab">'+cptE(P.titre)+'</span>'
        +'<b class="cpt-s-net '+ton+'" data-v="'+Math.round(big)+'" data-s="'+(P.ch?'1':'')+'">'+(P.ch?cptS(big):cptM(big))+'</b>'
        +'<span class="cpt-s-sous">'+cptE(bigLab)+'</span>'
        +boutons
      +'</div>'
      +cptCourseHTML(act,E,P,cptLargPiste(h))
    +'</div>'
    +'<div class="cpt-s-ks" data-carre>'+ks.join('')+'</div>';
  var sig=html.replace(/cs[a-z0-9]{6}/g,'');
  if(h.dataset.sig!==sig){h.innerHTML=html;h.dataset.sig=sig}
  h.className='cpt-salle '+ton;
}
// Un instrument du pupitre : son libellé, son chiffre, sa précision ; ring = un anneau d'Activité (HTML) devant.
function cptInstrHTML(lab,val,sub,ring,cls){
  return '<div class="cpt-i'+(cls?' '+cls:'')+(ring?' a':'')+'">'+(ring||'')+'<span class="cpt-i-t"><em>'+lab+'</em><b>'+val+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</span></div>';
}
/* La course : chaque compte en cours posé à son avancement vers l'objectif (challenge) ou vers le
   prochain payout (financé, live) ; la dernière ligne droite (50 → 100 %) est la zone du boss. Les pions sont le
   logo de la firme dans un rond gris (plus d'anneau vert ou rouge : la bulle dit où en est le compte). */
function cptCourseHTML(act,E,P,larg){
  var l=act.map(function(n){return E[n]}).sort(function(a,b){return a.pct-b.pct});
  // L'écart minimal entre deux pions d'un même couloir, en % de la piste mesurée.
  var etroit=window.innerWidth<=640, seuil=Math.max(3,(28/Math.max(160,larg||600))*100), maxL=etroit?5:4;
  var titre=P.ch?'La course vers l’objectif':'La course vers le prochain payout';
  if(!l.length)return '<div class="cpt-s-d"><span class="cpt-s-lab">'+titre+'</span><div class="cpt-co vide"><span>Aucun compte en cours</span></div></div>';
  // Des couloirs : deux comptes trop proches ne se chevauchent pas.
  var lanes=[], pos=[];
  l.forEach(function(e){
    var k=0;while(k<maxL-1&&lanes[k]!=null&&e.pct-lanes[k]<seuil)k++;
    lanes[k]=e.pct;pos.push(k);
  });
  var nl=Math.min(maxL,Math.max(1,Math.max.apply(null,pos)+1));
  var pions=l.map(function(e,i){
    var n=cptJs(e.n), tip=e.nom+' · '+Math.round(e.pct)+' %'+(e.cyc?(e.fait?' · payout prêt':''):(e.fait?' · objectif atteint':''));
    return '<button type="button" class="cpt-pion'+(e.boss?' boss':'')+(e.fait?' fait':'')+'" style="--p:'+e.pct.toFixed(1)+';--l:'+pos[i]+';--k:'+i+'" data-tip="'+cptE(tip)+'" aria-label="'+cptE(tip)+'" onclick="openAccountPage(\''+n+'\')">'
      +cptLogo(e.firme,'pion',e.demo)+'</button>';
  }).join('');
  var nb=l.filter(function(e){return e.boss}).length, ok=l.filter(function(e){return e.fait}).length;
  return '<div class="cpt-s-d"><span class="cpt-s-lab">'+titre+'<em>'+(ok?ok+' arrivé'+(ok>1?'s':'')+' · ':'')+(nb?nb+' en mode boss':l.length+' en course')+'</em></span>'
    +'<div class="cpt-co" style="--nl:'+nl+'">'
      +'<i class="cpt-co-boss" aria-hidden="true"><em>Mode boss</em></i>'
      +'<i class="cpt-co-piste" aria-hidden="true"></i>'
      +[0,25,50,75,100].map(function(t){return '<i class="cpt-co-g" style="--p:'+t+'" aria-hidden="true"><em>'+(t===100?(P.ch?'Objectif':'Payout'):t+' %')+'</em></i>'}).join('')
      +pions
    +'</div></div>';
}
// La largeur de la piste : la colonne de droite du pupitre (toute la largeur sous 1 100 px).
function cptLargPiste(h){
  var w=h&&h.clientWidth||0;if(!w)return 600;
  return window.innerWidth>1100?w-56-34-Math.min(360,Math.max(280,w*.32))-34:w-(window.innerWidth<=640?36:56)-30;
}

/* ── La liste ── */
var CPT_COLS=[['nom','Compte'],['etat','État'],['solde','Solde','r'],['pl','P&L','r'],['prog','Avancement'],['reste','Prochaine étape','r'],['seances','Séances','r'],['der','Dernière séance','r']];
function cptTeteHTML(){
  return '<div class="cpt-tr cpt-th" role="row">'+(cptSwing()?SWC_COLS:CPT_COLS).map(function(c){
    var on=CPT.tri.col===c[0];
    return '<span role="columnheader" class="c-'+c[0]+(c[2]?' r':'')+(on?' on':'')+'" aria-sort="'+(on?(CPT.tri.dir>0?'ascending':'descending'):'none')+'"><button type="button" onclick="event.stopPropagation();cptTrier(\''+c[0]+'\')">'+c[1]
      +'<i aria-hidden="true">'+(on?(CPT.tri.dir>0?'▲':'▼'):'')+'</i></button></span>';
  }).join('')+'<span class="c-act" aria-hidden="true"></span></div>';
}
function cptCle(E,col){
  if(E.X&&typeof swcCle==='function'){var v=swcCle(E,col);if(v!=null)return v}
  return col==='nom'?E.nom.toLowerCase():col==='firme'?cptFirmeOff(E.firme).toLowerCase():col==='etat'?({active:0,passed:1,blown:2})[E.st]:col==='solde'?E.solde:col==='pl'?E.total
    :col==='prog'?E.pct:col==='reste'?(E.st==='active'?E.reste:Infinity):col==='seances'?E.nSe:col==='der'?String(E.der&&E.der.date||''):0;
}
function cptTrierNoms(l,E){
  var c=CPT.tri.col;if(!c)return l;
  return l.slice().sort(function(a,b){var u=cptCle(E[a],c), v=cptCle(E[b],c);return (u<v?-1:u>v?1:0)*CPT.tri.dir});
}
function cptLigneTabHTML(E,lk){
  if(E.X&&typeof swcLigneTabHTML==='function')return swcLigneTabHTML(E,lk);
  var n=cptJs(E.n), C=E.cyc;
  // l'état en pastille d'Apple : le texte en vert pour Validé, Payé, l'objectif atteint ; en rouge pour Cramé
  var etat=E.st==='passed'?['Validé','pos']:E.st==='blown'?['Cramé','neg']:E.boss?['Mode boss','']:E.fait?(C?['Payout prêt','']:['Atteint','pos']):(C&&E.nPay?['Payé ×'+E.nPay,'pos']:['En cours','']);
  var reste=E.st!=='active'?(E.st==='passed'?(E.enfant?'Financé créé':'—'):'—')
    :C?(C.etape==='dispo'?'✓ '+cptM(C.libre)+' à retirer':C.jour1?(C.gain<0?cptM(-C.gain)+' à reprendre':'au prochain gain'):cptM(E.reste)+' · '+(C.etape==='buffer'?'buffer':'payout n°'+C.n))
    :(E.fait?'✓ À valider':(E.cible>0?cptM(E.reste)+' avant l’objectif':'—'));
  // l'avancement : la piste d'Apple, la part faite en vert (un compte cramé : en gris)
  var p=E.st==='passed'?100:E.pct;
  return '<div class="cpt-tr cpt-l '+E.ton+' cpt-'+E.st+(lk?' lk':'')+'" role="row" tabindex="0" data-name="'+cptE(E.n)+'" onclick="openAccountPage(\''+n+'\')" onkeydown="if(event.key===\'Enter\'&&event.target===this)openAccountPage(\''+n+'\')">'
    +'<span class="c-nom" role="cell">'+cptLogo(E.firme,'',E.demo)+'<span class="cpt-l-id"><b>'+cptE(E.nom)+'</b><em>'+cptE(E.firme||(E.demo?'Libre':'—'))+(E.size?' · '+cptK(E.size):'')+'</em></span></span>'
    +'<span class="c-etat" role="cell">'+cptBadge(etat[0],etat[1],'cpt-pill')+'</span>'
    +'<span class="c-solde r" role="cell">'+cptM(E.solde)+'</span>'
    +'<span class="c-pl r '+(E.total>0?'hausse':E.total<0?'baisse':'')+'" role="cell">'+cptS(E.total)+'</span>'
    +'<span class="c-prog" role="cell">'+apProg(p/100,{t:E.st==='blown'?'neu':'pos',h:6,cls:'cpt-l-pg'})+'<b>'+(E.fait||E.st==='passed'?'✓':Math.round(p)+' %')+'</b></span>'
    +'<span class="c-reste r" role="cell">'+cptE(reste)+'</span>'
    +'<span class="c-seances r" role="cell">'+E.nSe+(E.nSe?'<small> · '+E.nG+' ✓</small>':'')+'</span>'
    +'<span class="c-der r" role="cell">'+(E.der&&E.der.date?cptDate(E.der.date):'—')+'</span>'
    +'<span class="c-act" role="cell"><button type="button" class="cpt-mb" aria-label="Actions du compte" aria-haspopup="menu" aria-expanded="false" onclick="event.stopPropagation();cptMenu(this,\''+n+'\')" onkeydown="event.stopPropagation()">'+CPT_POINTS+'</button></span>'
  +'</div>';
}
function cptLkLignesHTML(l,noms,E){
  var pl=0;noms.forEach(function(n){pl+=E[n].total});
  return '<div class="cpt-lk" data-lien="'+cptE(l.id)+'"><div class="cpt-lk-h">'+cptIco('lien')+'<b>'+cptE(l.nom||'Comptes linkés')+'</b><em>'+noms.length+' comptes linkés</em>'
      +'<span class="'+(pl>0?'hausse':pl<0?'baisse':'')+'">'+cptS(pl)+'</span><button type="button" class="cpt-b2" onclick="event.stopPropagation();lkOuvrir(\''+cptJs(l.id)+'\')">Ouvrir le groupe →</button></div>'
    +cptTrierNoms(noms,E).map(function(n){return cptLigneTabHTML(E[n],true)}).join('')+'</div>';
}

/* ── Après le rendu : l'arrivée (cadrans, chiffres) seulement à l'entrée sur la page ── */
function cptApres(grid){
  var h=document.getElementById('cpt-salle');
  if(typeof currentView!=='undefined'&&currentView==='account'&&currentAccount&&typeof cptFicheSuivre==='function')cptFicheSuivre();
  var entree=!!window.cptEntree;window.cptEntree=false;
  if(entree&&!cptCalme()){cptAnimer(grid,h);CPT.anime=CPT.rendu}
}
function cptAnimer(grid,h){
  if(grid)grid.querySelectorAll('.cpt-md').forEach(function(m,i){m.style.setProperty('--md-e',(Math.min(i,12)*45+200)+'ms')});
  [grid,h].forEach(function(el){if(!el)return;el.classList.remove('cpt-entree');void el.offsetWidth;el.classList.add('cpt-entree');
    clearTimeout(el._cptT);el._cptT=setTimeout(function(){el.classList.remove('cpt-entree')},2600)});
  var H=window.innerHeight;
  var nums=[];
  if(h)h.querySelectorAll('.cpt-s-net[data-v]').forEach(function(x){nums.push([x,0])});
  grid.querySelectorAll('.cpt-c .cpt-pl[data-v]').forEach(function(x,i){var r=x.getBoundingClientRect();if(r.top<H+40)nums.push([x,Math.min(i,12)*45+250])});
  nums.forEach(function(q){cptCompter(q[0],q[1])});
  grid.querySelectorAll('.cpt-c .cpt-md-n[data-v]').forEach(function(x,i){var r=x.getBoundingClientRect();if(r.top<H+40)cptCompterN(x,Math.min(i,12)*45+200)});
}
function cptCompterN(el,delai){
  var v=+el.dataset.v||0;if(v<2)return;
  var j=el._cptJ=(el._cptJ||0)+1, t0=0, D=1500;el.textContent='0';
  setTimeout(function(){requestAnimationFrame(function pas(t){
    if(!el.isConnected||el._cptJ!==j)return;
    if(!t0)t0=t;var k=Math.min(1,(t-t0)/D), e=1-Math.pow(1-k,4);
    el.textContent=k<1?String(Math.round(v*e)):String(v);
    if(k<1)requestAnimationFrame(pas);
  })},delai||0);
}
function cptCompter(el,delai){
  var v=+el.dataset.v||0;if(Math.abs(v)<2)return;
  // Un second décompte lancé pendant le premier (l'arrivée rejouée) garde la valeur finale du premier et le remplace :
  // il prenait « $0 », déjà écrit, pour la valeur finale, et le chiffre restait à $0.
  var signe=el.classList.contains('cpt-pl')||el.dataset.s==='1', fin=el._cptFin!=null?el._cptFin:el.textContent, t0=0, D=1100;
  var j=el._cptJ=(el._cptJ||0)+1;el._cptFin=fin;
  var f=function(x){return signe?cptS(x):cptM(x)};
  el.textContent=f(0);
  setTimeout(function(){requestAnimationFrame(function pas(t){
    if(!el.isConnected||el._cptJ!==j)return;
    if(!t0)t0=t;var k=Math.min(1,(t-t0)/D), e=1-Math.pow(1-k,4);
    el.textContent=k<1?f(v*e):fin;
    if(k<1)requestAnimationFrame(pas);else el._cptFin=null;
  })},delai||0);
}

/* ══ 5. Le branchement ══
   renderAccounts et carteCompte d'index.html sont remplacés dans le nouveau design ; le reste du
   site (piles linkées, admin, glisser-déposer) continue d'appeler les mêmes noms. */
(function(){
  var oR=window.renderAccounts, oC=window.carteCompte, oA=window.applyPhase, oS=window.switchView, oO=window.openAccountPage;
  if(typeof oR==='function')window.renderAccounts=function(){
    if(!cptV2()){var vd=document.getElementById('view-dashboard');if(vd)vd.classList.remove('cpt-on','cpt-liste-on');var s=document.getElementById('cpt-salle');if(s)s.remove();
      var ab=document.getElementById('acc-bar');if(ab)ab.classList.remove('cpt-cache');return oR.apply(this,arguments)}
    try{return cptRendre()}catch(e){console.warn('comptes',e);return oR.apply(this,arguments)}
  };
  if(typeof oC==='function')window.carteCompte=function(name,data){
    if(!cptV2())return oC.apply(this,arguments);
    try{return cptCarteHTML(name,data)}catch(e){console.warn('carte',e);return oC.apply(this,arguments)}
  };
  // L'arrivée se joue quand on change de page (ou de phase), pas à chaque enregistrement.
  if(typeof oA==='function')window.applyPhase=function(p){
    var cible=p==='live'?'live':p, vue=typeof currentView!=='undefined'?currentView:'';
    if(cible!==phaseVue()||vue!=='dashboard')window.cptEntree=true;
    return oA.apply(this,arguments);
  };
  if(typeof oS==='function')window.switchView=function(v){
    var avant=typeof currentView!=='undefined'?currentView:'';
    var r=oS.apply(this,arguments);
    if(v==='dashboard'&&avant!=='dashboard'&&cptV2()){
      if(avant==='account'&&CPT.scroll!=null){var y=CPT.scroll;CPT.scroll=null;requestAnimationFrame(function(){window.scrollTo(0,y)})}
      // le rendu de juste avant n'a pas joué l'arrivée (openPhase : applyPhase l'a déjà jouée, ne pas la rejouer)
      else if(Date.now()-CPT.rendu<120&&CPT.anime!==CPT.rendu){var g=document.getElementById('accounts-grid');if(g&&!cptCalme()){cptAnimer(g,document.getElementById('cpt-salle'));CPT.anime=CPT.rendu}}
    }
    if(v!=='dashboard')cptMenuFermer();
    return r;
  };
  // Le retour d'une fiche ramène à la carte qu'on avait quittée.
  if(typeof oO==='function')window.openAccountPage=function(){
    CPT.scroll=typeof currentView!=='undefined'&&currentView==='dashboard'?window.scrollY:null;
    if(typeof CPT_FIC==='object')CPT_FIC.vue='';
    cptMenuFermer();
    return oO.apply(this,arguments);
  };
  var oV=window.accVue;
  if(typeof oV==='function')window.accVue=function(champ,v){if(champ==='vue'&&cptV2())return cptVue(v);return oV.apply(this,arguments)};
  var oM=window.jdV2Maj;
  if(typeof oM==='function')window.jdV2Maj=function(){var r=oM.apply(this,arguments);try{if(typeof currentView!=='undefined'&&currentView==='dashboard')renderAccounts()}catch(_){}return r};
})();
