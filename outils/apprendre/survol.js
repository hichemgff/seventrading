/* ═══ MINOTOR — LE DICTIONNAIRE AU SURVOL (outils/apprendre/survol.js et survol.css) ═══
   Demande de l'utilisateur (16 octobre 2026) : « les termes qu'on retrouve dans Minotor Trading et qui sont dans le
   dictionnaire : quand on passe sa souris dessus, une explication du terme en question ». Partout dans l'app — sauf le
   menu, la barre du haut, la bande défilante, le dictionnaire lui-même, l'admin, le monde, les champs, les boutons et les
   liens, et ce qui a déjà sa propre bulle (data-tip, data-st, data-a2) —, un terme du lexique (DICO_TERMES : drawdown,
   buffer, payout, profit factor, FOMC…) est souligné de pointillés discrets ; la souris posée dessus, une bulle de verre
   dit sa définition (sa catégorie, son nom anglais). La bulle ne prend jamais la souris (pointer-events:none) : elle ne
   cache ni ne vole aucun clic, et se range dès que la souris quitte le terme. Un clic sur le mot ouvre sa fiche du
   dictionnaire (dicoOuvrir) — seulement là où un clic ne fait rien d'autre (le curseur n'y est pas la main : dans une
   carte ou une ligne qui s'ouvre, le clic garde son rôle), et jamais quand on sélectionne du texte ; la bulle le dit.
   Sans toucher au HTML des modules : le soulignement passe par les surlignages de CSS (CSS.highlights et ::highlight, sur
   des StaticRange : rien n'est inséré dans la page, aucun module n'est dérangé, ses textContent ne changent pas) ; le terme
   sous la souris est lu à la position du texte sous le pointeur (caretPositionFromPoint, sinon caretRangeFromPoint). Un
   navigateur sans surlignages garde la bulle, sans les pointillés. Seulement à la souris (hover:hover et pointer:fine) :
   au doigt, rien n'est souligné.
   Les formes reconnues (LX_FORMES, par identifiant du lexique) : un mot courant du français (point, position, volume,
   solde, tendance, support, marge, discipline…) n'est jamais reconnu seul ; un sigle (ES, MES, NQ, CPI…) ne l'est qu'en
   majuscules, préfixé de « = » (sinon « tu es », « mes comptes ») ; une forme « /…/ » est une expression (« Take Profit »
   sans « Trader », « longs » devant « shorts ») ; les autres prennent le pluriel d'elles-mêmes, sans tenir compte de la
   casse. La forme la plus longue l'emporte (« drawdown EOD » avant « drawdown », « perte max du jour » avant « perte max »).
   (« Momentum » n'y est pas : c'est aussi le nom d'une formule de Bulenox.) Dans un même texte, un terme n'est souligné
   qu'une fois — la bulle vient sur chacune de ses occurrences.
   Le texte est relu quand il change (MutationObserver, par tranches de quelques millisecondes quand le navigateur est
   libre) ; les surlignages d'un texte retiré de la page partent avec lui.
   Mon profil → Préférences : « Définitions au survol » (localStorage jdLexique = 'off' les coupe, sur cet appareil).
   Préfixe lx, état LX. Test : outils/tests/lexique.mjs. */
var LX_FORMES={
  // Prop firms & comptes
  'prop-firm':['prop firm','prop-firm'],
  'challenge':['challenge'],
  'objectif-profit':['objectif de profit','profit target'],
  'compte-finance':['compte financé','financé','financée'],
  'compte-live':['compte live','=Live','=LIVE'],
  'payout':['payout'],
  'profit-split':['profit split'],
  'buffer':['buffer'],
  'regle-constance':['règle de constance','constance','consistency','cohérence'],
  'activation':['frais d\'activation','activation'],
  'reset':['reset'],
  'drawdown-max':['drawdown maximum','drawdown max','max drawdown','drawdown','perte max','=MLL'],
  'eod-drawdown':['drawdown EOD','EOD drawdown','end of day','=EOD'],
  'trailing-drawdown':['drawdown trailing intraday','drawdown trailing','trailing drawdown','trailing'],
  'drawdown-solde':['drawdown trailing sur le solde','trailing sur le solde','drawdown sur le solde','balance-based trailing drawdown','balance-based trailing'],
  'drawdown-statique':['drawdown statique','static drawdown'],
  'dll':['perte max du jour','perte maximale journalière','perte journalière','daily loss limit','daily loss','=DLL'],
  'seuil-liquidation':['seuil de liquidation'],
  'compte-crame':['compte cramé','cramé','cramée'],
  'jours-min':['jours de trading minimum','minimum de jours de trading','jours minimum'],
  'scaling':['plan de scaling','scaling plan','scaling'],
  'contrats-max':['contrats maximum','contrats max','max contracts'],
  'regle-news':['règle des annonces','règle news','news rule'],
  // « à plat » : pas « mis à plat », « mettre à plat » (passer en revue)
  'flat':['être à plat',"/(?<!(?:mis|mise|mises|mettre|met|mets|mettons|mettez)[\\s\\u00A0]+)à[\\s\\u00A0]+plat/",'flat'],
  'inactivite':['règle d\'inactivité','inactivité'],
  'copy-trading':['copy trading','copy-trading','trade copier'],
  'hedging':['hedging','hedge'],
  'compte-direct':['compte direct','instant funding'],
  'abonnement':['abonnement mensuel'],
  'equity':['equity'],
  'kyc':['=KYC'],
  'comptes-lies':['comptes liés','compte linké','groupe linké'],
  'code-promo':['code promo','code de réduction'],
  // Risque & gestion
  'risk-reward':['ratio risque / rendement','risque / rendement','risk / reward','risk reward','=R:R'],
  'stop-loss':['stop loss','stop-loss'],
  'take-profit':['/take[-\\u2011\\s\\u00A0]?profit(?![-\\u2011\\s\\u00A0]+trader)/'],
  'sizing':['taille de position','position sizing','sizing'],
  'clip-size':['clip size','clip-size'],
  'break-even':['break-even','breakeven','break even','point mort','seuil de rentabilité'],
  'stop-suiveur':['stop suiveur','trailing stop'],
  'mae':['=MAE'],
  'mfe':['=MFE'],
  'risque-ruine':['risque de ruine','risk of ruin'],
  'scale-in':['renforcer une position','scale in','scale-in','pyramider','pyramidage'],
  'scale-out':['sortie partielle','scale out','scale-out'],
  'runner':['runner'],
  'moyenne-baisse':['moyenner à la baisse','averaging down'],
  'levier':['effet de levier','leverage'],
  'correlation':['corrélation'],
  'stop-mental':['stop mental'],
  'stop-journee':['stop de journée','daily stop'],
  'asymetrie':['asymétrie'],
  // Ordres & exécution
  'ordre-marche':['ordre au marché','market order'],
  'ordre-limite':['ordre limite','limit order'],
  'ordre-stop':['ordre stop','stop market'],
  'stop-limite':['ordre stop limite','stop limite','stop-limit','stop limit'],
  'oco':['=OCO'],
  'bracket':['ordre bracket','bracket'],
  'mit':['market if touched'],
  'slippage':['slippage'],
  'bid-ask':['bid et ask','bid / ask','bid-ask'],
  'spread':['spread'],
  'file-attente':['file d\'attente','queue position'],
  'maker-taker':['maker','taker'],
  'ioc-fok':['=IOC','=FOK'],
  'day-gtc':['=GTC','good till canceled'],
  'flatten':['flatten'],
  'reverse':['retourner sa position'],
  'long':['=Long','=Longs','=LONG','/longs?(?=[\\s\\u00A0]*(?:\\/|et|ou)[\\s\\u00A0]*shorts?(?![\\p{L}\\p{N}_]))/'],
  'short':['short'],
  'scalping':['scalping'],
  'day-trading':['day trading','day-trading','daytrading'],
  'swing-trading':['swing trading','swing'],
  'latence':['latence'],
  'iceberg':['ordre iceberg','iceberg'],
  'frais':['frais et commissions','commission'],
  'round-turn':['aller-retour','round turn','round-turn'],
  // Futures & marchés
  'future':['contrat à terme'],
  'cme':['=CME'],
  'globex':['globex'],
  'tick':['tick'],
  'valeur-tick':['valeur du tick','tick value'],
  'nq':['=NQ'],
  'mnq':['=MNQ'],
  'es':['=ES'],
  'mes':['=MES'],
  'ym':['=YM','=MYM'],
  'rty':['=RTY','=M2K'],
  'cl':['=CL','=MCL'],
  'gc':['=GC','=MGC'],
  'micro':['contrat micro'],
  'emini':['e-mini'],
  'contrat-continu':['contrat continu'],
  'roll':['rollover','roll'],
  'notionnel':['valeur notionnelle','notionnel'],
  'overnight':['overnight'],
  'rth':['=RTH'],
  'pause-quotidienne':['pause quotidienne','pause des futures','daily maintenance'],
  'session-asie':['session asiatique','session asian','session asie'],
  'session-europe':['session européenne','session de Londres','london session'],
  'session-us':['session américaine','session US','session de New York','new york session'],
  'ouverture':['ouverture de Wall Street','ouverture US','cash open'],
  'reglement':['prix de règlement','settlement'],
  'open-interest':['intérêt ouvert','open interest'],
  'limites-prix':['limites de prix','limit up','limit down','coupe-circuit','circuit breaker'],
  'base':['fair value'],
  'indice-comptant':['indice au comptant','cash index'],
  'premarket':['pré-ouverture','pré-marché','premarket','pre-market'],
  'poids-lourds':['poids lourds','megacaps','magnificent seven'],
  'triple-witching':['quatre sorcières','triple witching','quadruple witching'],
  // Analyse technique
  'resistance':['résistance'],
  // « le range », « du range », « milieu de range » : pas « Range ici… » (le verbe ranger)
  'range':["/(?<=(?:^|[\\s\\u00A0(])(?:le|du|un|de|en|ce|son|ton|au|les|des|ces|tes|ses|mon|ma|sa|ta|d['’]|l['’])[\\s\\u00A0]*)ranges?/"],
  'breakout':['breakout','cassure'],
  'fakeout':['fausse cassure','fakeout','false breakout'],
  'retest':['retest'],
  'retracement':['retracement','pullback'],
  'fibonacci':['retracements de Fibonacci','fibonacci','fibo'],
  'extension-fibo':['extension de Fibonacci','extensions de Fibonacci'],
  'vwap':['=VWAP'],
  'bandes-vwap':['bandes du VWAP'],
  'moyenne-mobile':['moyenne mobile','moving average','=SMA','=EMA'],
  'atr':['=ATR'],
  'volume-profile':['profil de volume','volume profile'],
  'poc':['=POC'],
  'value-area':['zone de valeur','value area','=VAH','=VAL'],
  'hvn-lvn':['=HVN','=LVN'],
  // la liquidité d'un marché (au singulier) : pas « les liquidités » (la monnaie que la Fed injecte)
  'liquidite':['=liquidité','=Liquidité'],
  'sweep':['chasse aux stops','stop hunt','liquidity sweep','sweep'],
  'equal-highs':['sommets égaux','equal highs','equal lows'],
  'order-block':['order block'],
  'fvg':['fair value gap','=FVG'],
  'bos':['cassure de structure','break of structure','=BOS'],
  'choch':['=CHoCH','=CHOCH'],
  'swing-point':['swing high','swing low'],
  'structure':['structure de marché','market structure'],
  'bougie':['bougie','chandelier japonais'],
  'meche':['mèche'],
  'doji':['doji'],
  'engulfing':['bougie englobante','engulfing'],
  'pin-bar':['pin bar','pin-bar'],
  'gap':['gap'],
  'gap-week-end':['gap du week-end','gaps du week-end'],
  'stress-test':['stress test'],
  'opex':['=OPEX'],
  'saisonnalite':['saisonnalité'],
  'these-invalidation':['thèse et invalidation'],
  'initial-balance':['initial balance'],
  'opening-range':['range d\'ouverture','opening range','=ORB'],
  'pdh-pdl':['=PDH','=PDL'],
  'pivots':['points pivots','point pivot','pivot points'],
  'confluence':['confluence'],
  'delta':['delta'],
  'delta-cumule':['delta cumulé','=CVD'],
  'footprint':['footprint'],
  'order-flow':['order flow','flux d\'ordres','orderflow'],
  'absorption':['absorption'],
  'divergence':['divergence'],
  'rsi':['=RSI'],
  'macd':['=MACD'],
  'unite-temps':['unité de temps','timeframe'],
  'consolidation':['consolidation'],
  'ligne-tendance':['ligne de tendance','trendline'],
  'double-top':['double sommet','double creux','double top','double bottom'],
  'mean-reversion':['retour à la moyenne','mean reversion'],
  'trend-following':['suivi de tendance','trend following'],
  'killzone':['killzone','kill zone'],
  'volatilite':['volatilité'],
  // Macro & annonces
  'cpi':['=CPI','=IPC'],
  'ppi':['=PPI'],
  'nfp':['=NFP','non-farm payrolls','nonfarm payrolls'],
  'fomc':['=FOMC'],
  'fed':['=Fed','réserve fédérale'],
  'taux-directeur':['taux directeur','fed funds rate'],
  'fed-funds-futures':['futures sur fed funds','contrats fed funds','fed funds futures','fedwatch'],
  'pce':['=PCE'],
  'pib':['=PIB','=GDP'],
  'jobless':['inscriptions au chômage','jobless claims'],
  'ism':['=ISM','=PMI'],
  'ventes-detail':['ventes au détail','retail sales'],
  'jolts':['=JOLTS'],
  'dot-plot':['dot plot'],
  'minutes':['minutes du FOMC'],
  'hawkish-dovish':['hawkish','dovish'],
  'vix':['=VIX'],
  'vxn':['=VXN'],
  'mouvement-attendu':['mouvement attendu','expected move'],
  'taux-10-ans':['taux à 10 ans','rendement à 10 ans'],
  'dxy':['=DXY','indice dollar','dollar index'],
  'resultats':['résultats trimestriels','earnings'],
  'calendrier-eco':['calendrier économique','economic calendar'],
  'risk-on':['risk-on','risk-off','risk on','risk off'],
  'stocks-petrole':['stocks de pétrole','crude oil inventories'],
  // Statistiques
  'win-rate':['win rate','taux de réussite'],
  'profit-factor':['profit factor'],
  'esperance':['espérance','expectancy'],
  'gain-moyen':['gain moyen','perte moyenne','average win','average loss'],
  'ratio-gain-perte':['ratio gain / perte','payoff ratio'],
  'drawdown-perf':['plus gros recul','plus grosse baisse'],
  'run-up':['run-up','run up'],
  'courbe-equite':['courbe d\'équité','equity curve','P&L cumulé'],
  'sharpe':['ratio de Sharpe','sharpe'],
  'sortino':['ratio de Sortino','sortino'],
  'ecart-type':['écart-type','écart type'],
  'serie':['série verte'],
  'pnl':['P&L','PnL'],
  'pnl-realise':['P&L réalisé'],
  'pnl-latent':['P&L latent','P&L non réalisé'],
  'pnl-net':['P&L net','P&L brut'],
  'echantillon':['échantillon'],
  'journee-verte':['journée verte','jour vert','green day'],
  'recovery':['facteur de récupération','recovery factor'],
  'roi':['=ROI'],
  'kelly':['critère de Kelly','kelly'],
  'taux-validation':['taux de validation','pass rate'],
  // Psychologie
  'revenge-trading':['revenge trading','revenge','revanche'],
  'overtrading':['overtrading','sur-trading','surtrading'],
  'fomo':['=FOMO'],
  'tilt':['tilt'],
  'plan-trading':['plan de trading','trading plan'],
  'journal':['journal de trading','trading journal'],
  'setup':['setup'],
  'checklist':['checklist'],
  'biais-confirmation':['biais de confirmation'],
  'aversion-perte':['aversion à la perte'],
  'exces-confiance':['excès de confiance'],
  'biais-recence':['biais de récence'],
  'gambler':['erreur du joueur'],
  'couts-irrecuperables':['coûts irrécupérables','sunk cost'],
  'process':['process'],
  'revue':['revue de la semaine'],
  'repos':['jour de repos'],
  'biais-retrospectif':['biais rétrospectif'],
  // Plateformes & outils
  'tradovate':['tradovate'],
  'rithmic':['rithmic'],
  'ninjatrader':['ninjatrader'],
  'dom':['=DOM'],
  'carnet':['carnet d\'ordres','order book'],
  'time-sales':['time & sales','time and sales'],
  'cqg':['=CQG'],
  'sierra':['sierra chart'],
  'quantower':['quantower'],
  'atm':['stratégie ATM'],
  'replay':['replay de marché','market replay'],
  'simulation':['compte de simulation','paper trading','compte démo'],
  'vps':['=VPS'],
  'heatmap':['heatmap de liquidité','bookmap'],
  'csv':['relevé CSV','=CSV'],
  'raccourcis':['raccourcis de trading','hotkeys']
};
/* Là où rien n'est souligné : les champs, les boutons et les liens, ce qui a déjà sa bulle, ce qui ne se lit pas (aria-hidden,
   inert), les menus et les barres, ce qui défile tout seul, Learning (le dictionnaire lui-même : ses leçons lient leurs termes), l'admin, le monde, l'accès.
   [data-def] : un terme que les Statistiques soulignent déjà elles-mêmes (sa définition dans leur bulle, sa fiche d'un clic ;
   refonte des Statistiques, étape 5) — jamais deux soulignés l'un sur l'autre. */
var LX_HORS='script,style,noscript,template,textarea,input,select,option,button,a,svg,canvas,code,pre,kbd,samp,iframe,video,audio,nav,'
  +'[contenteditable=""],[contenteditable="true"],[aria-hidden="true"],[inert],[data-lx="non"],'
  +'[role="button"],[role="link"],[role="menuitem"],[role="menuitemradio"],[role="menuitemcheckbox"],[role="option"],[role="tab"],[role="radio"],'
  +'[role="checkbox"],[role="switch"],[role="slider"],[role="spinbutton"],[role="combobox"],[role="textbox"],[role="tooltip"],[role="listbox"],[role="menu"],'
  +'[data-tip],[data-st],[data-a2],[data-def],'
  +'#lx-bulle,#view-learning,#lrn,#dc2-fiche,#view-admin,#md,#boot-overlay,#login-overlay,.hud-bar,.v2-tick,.jdk,.v2-aide,#ntf-banc,#hud-notif-pop,'
  +'.hud-moi-pop,.cpf-tip,.a2-tt,#st2-tt,.jd-cf-pop,.jd-cal,#cpb-ov,#vc-ov';
// Les petits mots d'une forme ne prennent pas de pluriel.
var LX_PETITS={a:1,'à':1,au:1,aux:1,de:1,des:1,du:1,d:1,en:1,et:1,la:1,le:1,les:1,l:1,ou:1,sur:1,par:1,pour:1,un:1,une:1,sa:1,of:1,the:1,and:1,on:1,'if':1,'in':1,till:1};
var LX={on:true,actif:false,re:null,reS:null,ci:[],cs:[],ids:{},noeuds:new Map(),sans:new WeakMap(),hl:null,hlSur:null,mo:null,
  file:[],fi:0,planif:0,sur:null,montre:null,tMontre:0,tCache:0,x:-1,y:-1,raf:0,bulle:null,souris:null};

/* ── Les motifs ── */
function lxEsc(s){return String(s).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}
// Une forme écrite en clair → le motif d'une expression : espaces souples, apostrophe droite ou typographique, trait
// d'union ou insécable, « / » entouré ou non d'espaces, et le pluriel de chaque mot (sauf les petits mots).
function lxMotif(f,exact){
  var out='', m, re=/([\p{L}\p{N}&]+)|([\s  ]+)|(['’])|(-)|(\/)|(.)/gu;
  while((m=re.exec(f))){
    if(m[1]){var w=m[1];out+=lxEsc(w);
      if(!exact&&w.length>=3&&/\p{L}$/u.test(w)&&!/[sxz]$/i.test(w)&&!LX_PETITS[w.toLowerCase()])out+='(?:s|x)?'}
    else if(m[2])out+='[\\s\\u00A0\\u202F]+';
    else if(m[3])out+="['’]";
    else if(m[4])out+='[-\\u2011]';
    else if(m[5])out+='[\\s\\u00A0\\u202F]*\\/[\\s\\u00A0\\u202F]*';
    else out+=lxEsc(m[6]);
  }
  return out;
}
function lxCompiler(){
  if(LX.re)return true;
  if(typeof DICO_TERMES==='undefined'||typeof dicoTerme!=='function')return false;
  var ci=[],cs=[];
  Object.keys(LX_FORMES).forEach(function(id){
    if(!dicoTerme(id))return;
    LX.ids[id]=1;
    LX_FORMES[id].forEach(function(f){
      if(f.charAt(0)==='/')ci.push({id:id,src:f.slice(1,f.lastIndexOf('/')),n:f.length});
      else if(f.charAt(0)==='=')cs.push({id:id,src:lxMotif(f.slice(1),true),n:f.length-1});
      else ci.push({id:id,src:lxMotif(f,false),n:f.length});
    });
  });
  var tri=function(a,b){return b.n-a.n};ci.sort(tri);cs.sort(tri);
  var B='(?<![\\p{L}\\p{N}_])', A='(?![\\p{L}\\p{N}_])';
  try{
    LX.re=new RegExp(B+'(?:'+ci.map(function(x){return x.src}).join('|')+')'+A,'giu');
    LX.reS=new RegExp(B+'(?:'+cs.map(function(x){return x.src}).join('|')+')'+A,'gu');
    ci.forEach(function(x){x.re=new RegExp('(?:'+x.src+')','iuy')});
    cs.forEach(function(x){x.re=new RegExp('(?:'+x.src+')','uy')});
  }catch(e){console.warn('lexique au survol',e);LX.re=null;return false}
  LX.ci=ci;LX.cs=cs;LX.cache=new Map();
  return true;
}
// Le terme d'un texte reconnu : la forme la plus longue qui le décrit en entier, lue à sa place dans le texte (une forme
// peut regarder ce qui l'entoure : « le range », « longs / shorts »).
function lxIdDe(t,i,n,sens){
  var mot=t.substr(i,n), k=(sens?'=':'~')+mot, c=LX.cache.get(k);if(c!==undefined)return c;
  var L=sens?LX.cs:LX.ci, id=null;
  for(var j=0;j<L.length;j++){var re=L[j].re;re.lastIndex=i;var mm=re.exec(t);if(mm&&mm[0].length===n){id=L[j].id;break}}
  LX.cache.set(k,id);return id;
}
// Les termes d'un texte : [{s, e, id}], sans chevauchement (le plus long l'emporte).
function lxTrouver(t){
  if(!t||t.length<2||!/\p{L}/u.test(t))return [];
  var out=[], m, id;
  LX.re.lastIndex=0;
  while((m=LX.re.exec(t))){id=lxIdDe(t,m.index,m[0].length,false);if(id)out.push({s:m.index,e:m.index+m[0].length,id:id})}
  var cs=[];LX.reS.lastIndex=0;
  while((m=LX.reS.exec(t))){id=lxIdDe(t,m.index,m[0].length,true);if(id)cs.push({s:m.index,e:m.index+m[0].length,id:id})}
  if(!cs.length)return out;
  out=out.concat(cs).sort(function(a,b){return a.s-b.s||(b.e-b.s)-(a.e-a.s)});
  var r=[], fin=-1;
  out.forEach(function(x){
    if(x.s>=fin){r.push(x);fin=x.e;return}
    var d=r[r.length-1];if(d&&x.e-x.s>d.e-d.s&&x.s<d.e){r[r.length-1]=x;fin=x.e}
  });
  return r;
}

/* ── Où on souligne ── */
function lxPref(){try{return localStorage.getItem('jdLexique')!=='off'}catch(e){return true}}
function lxSouris(){try{return matchMedia('(hover: hover) and (pointer: fine)').matches}catch(e){return false}}
function lxV2(){return document.documentElement.classList.contains('v2')}
function lxHorsDe(el){try{return !el||!!el.closest(LX_HORS)}catch(e){return true}}
function lxSurlignages(){return !!(window.CSS&&CSS.highlights&&window.Highlight&&window.StaticRange)}

/* ── Les surlignages : un texte lu, ses termes posés (et ceux d'avant retirés) ── */
function lxPoser(n,ms){
  var anc=LX.noeuds.get(n);
  if(anc&&anc.r&&LX.hl)anc.r.forEach(function(r){LX.hl.delete(r)});
  if(!ms.length){if(anc)LX.noeuds.delete(n);LX.sans.set(n,n.data);return}
  // un terme n'est souligné qu'une fois dans un même texte (la bulle vient sur chacune de ses occurrences)
  var rs=[], vus={};
  if(LX.hl)ms.forEach(function(x){if(vus[x.id])return;vus[x.id]=1;
    try{var r=new StaticRange({startContainer:n,startOffset:x.s,endContainer:n,endOffset:x.e});LX.hl.add(r);rs.push(r)}catch(e){}});
  LX.noeuds.set(n,{d:n.data,m:ms,r:rs});
}
function lxLireTexte(n){
  var rec=LX.noeuds.get(n);if(rec&&rec.d===n.data)return rec.m;
  if(LX.sans.get(n)===n.data)return null;
  var ms=lxTrouver(n.data);lxPoser(n,ms);
  return ms.length?LX.noeuds.get(n).m:null;
}
// Un texte sous la souris, lu à la demande (s'il n'a pas encore été parcouru).
function lxTermesDe(n){
  var rec=LX.noeuds.get(n);if(rec&&rec.d===n.data)return rec.m;
  if(LX.sans.get(n)===n.data)return null;
  if(lxHorsDe(n.parentElement)){LX.sans.set(n,n.data);return null}
  return lxLireTexte(n);
}
// Le parcours d'une partie de la page, qui peut reprendre là où il s'est arrêté.
function lxFiltre(x){
  if(x.nodeType===3)return NodeFilter.FILTER_ACCEPT;
  try{return x.matches(LX_HORS)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_SKIP}catch(e){return NodeFilter.FILTER_REJECT}
}
function lxFile(n){LX.file.push(n);lxPlanifier()}
function lxPlanifier(){
  if(LX.planif||!LX.actif)return;
  LX.planif=window.requestIdleCallback?requestIdleCallback(lxTraiter,{timeout:700}):setTimeout(lxTraiter,80);
}
function lxTraiter(dl){
  LX.planif=0;if(!LX.actif){LX.file=[];LX.fi=0;return}
  var t0=performance.now(), budget=dl&&dl.timeRemaining?Math.min(14,Math.max(5,dl.timeRemaining())):8;
  while(LX.fi<LX.file.length){
    var it=LX.file[LX.fi];
    if(it&&it.w){
      var w=it.w, x;
      while((x=w.nextNode())){if(x.nodeType===3)lxLireTexte(x);if(performance.now()-t0>budget)break}
      if(x){lxPlanifier();return}
      LX.fi++;continue;
    }
    LX.fi++;
    if(!it||!it.isConnected)continue;
    if(it.nodeType===3){if(!lxHorsDe(it.parentElement))lxLireTexte(it)}
    else if(it.nodeType===1&&!lxHorsDe(it)){
      LX.file[--LX.fi]={w:document.createTreeWalker(it,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT,{acceptNode:lxFiltre})};
    }
    if(performance.now()-t0>budget){lxPlanifier();return}
  }
  LX.file=[];LX.fi=0;
  lxElaguer();
}
// Ce qui a quitté la page part des surlignages.
function lxElaguer(){
  LX.noeuds.forEach(function(rec,n){if(!n.isConnected){if(LX.hl)rec.r.forEach(function(r){LX.hl.delete(r)});LX.noeuds.delete(n)}});
}

/* ── La bulle ── */
function lxBulle(){
  if(LX.bulle&&LX.bulle.isConnected)return LX.bulle;
  var b=document.createElement('div');b.id='lx-bulle';b.hidden=true;
  b.setAttribute('aria-hidden','true');b.setAttribute('data-casse','non');b.setAttribute('data-carre','');b.setAttribute('data-lx','non');
  document.body.appendChild(b);LX.bulle=b;return b;
}
// Un clic sur ce terme ouvre-t-il sa fiche ? Seulement là où un clic ne fait rien d'autre : le curseur n'y est pas la main,
// et rien autour n'a son propre clic (onclick…, une étiquette de case ou d'interrupteur, ce qui prend le focus, ce qui se glisse).
var LX_CLIC='[onclick],[onmousedown],[onmouseup],[onpointerdown],[onpointerup],label,summary,[tabindex],[draggable="true"]';
function lxFicheAuClic(s){
  var el=s&&s.n.parentElement;if(!el)return false;
  try{return getComputedStyle(el).cursor!=='pointer'&&!el.closest(LX_CLIC)}catch(e){return false}
}
function lxMontrer(s){
  var t=dicoTerme(s.m.id);if(!t||!s.n.isConnected)return;
  var c=typeof dicoCat==='function'?dicoCat(t.c):{c:'#8E8E93',n:''}, T=typeof dicoT==='function'?dicoT:function(x){return String(x)};
  var b=lxBulle();
  b.setAttribute('data-id',t.i);
  b.innerHTML='<span class="lx-c"><i style="background:'+c.c+'"></i>'+T(c.n)+'</span>'
    +'<b class="lx-t">'+T(t.t)+'</b>'+(t.en?'<em class="lx-en">'+T(t.en)+'</em>':'')
    +'<p class="lx-d">'+T(t.d)+'</p>'
    +(lxFicheAuClic(s)?'<span class="lx-go">Clic sur le mot : sa fiche du dictionnaire<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></span>':'');
  // la place : sous le terme (la ligne sous la souris), sinon au-dessus ; jamais hors de l'écran
  var R=lxRect(s);if(!R){lxCacher(true);return}
  b.classList.remove('on');b.hidden=false;b.style.left='0px';b.style.top='0px';
  var w=b.offsetWidth, h=b.offsetHeight, W=innerWidth, H=innerHeight;
  var x=Math.max(8,Math.min(W-w-8,R.left+R.width/2-w/2)), y=R.bottom+8;
  if(y+h>H-8)y=Math.max(8,R.top-h-8);
  b.style.left=Math.round(x)+'px';b.style.top=Math.round(y)+'px';
  void b.offsetWidth;b.classList.add('on');
  LX.montre=s;
}
// Le rectangle du terme sous la souris (la ligne où elle est, si le terme passe à la ligne).
function lxRect(s){
  var r;try{r=document.createRange();r.setStart(s.n,s.m.s);r.setEnd(s.n,s.m.e)}catch(e){return null}
  var L=r.getClientRects(), best=null;
  for(var i=0;i<L.length;i++){var q=L[i];if(!best||(LX.y>=q.top-2&&LX.y<=q.bottom+2))best=q}
  return best;
}
// Ranger la bulle : tout de suite (vite), ou après un court fondu — que la souris interrompt en revenant sur un terme
// (LX.montre reste le terme montré tant que la bulle n'est pas rangée : un terme voisin vient alors sans attendre).
function lxCacher(vite){
  clearTimeout(LX.tMontre);
  var b=LX.bulle;
  if(!b||b.hidden){clearTimeout(LX.tCache);LX.tCache=0;LX.montre=null;return}
  if(vite){clearTimeout(LX.tCache);LX.tCache=0;b.classList.remove('on');b.hidden=true;LX.montre=null;return}
  if(LX.tCache)return;
  b.classList.remove('on');
  LX.tCache=setTimeout(function(){LX.tCache=0;b.hidden=true;LX.montre=null},160);
}

/* ── La souris ── */
function lxPos(x,y){
  try{
    if(document.caretPositionFromPoint){var p=document.caretPositionFromPoint(x,y);return p&&p.offsetNode?{n:p.offsetNode,o:p.offset}:null}
    if(document.caretRangeFromPoint){var r=document.caretRangeFromPoint(x,y);return r?{n:r.startContainer,o:r.startOffset}:null}
  }catch(e){}
  return null;
}
// Le terme sous la souris : celui du texte sous le pointeur, si le pointeur est vraiment sur lui.
function lxSous(x,y){
  var p=lxPos(x,y);if(!p||!p.n||p.n.nodeType!==3)return null;
  var ms=lxTermesDe(p.n);if(!ms)return null;
  for(var i=0;i<ms.length;i++){
    var m=ms[i];if(p.o<m.s-1||p.o>m.e+1)continue;
    var r=document.createRange();try{r.setStart(p.n,m.s);r.setEnd(p.n,m.e)}catch(e){continue}
    var L=r.getClientRects();
    for(var j=0;j<L.length;j++){var q=L[j];if(x>=q.left-1&&x<=q.right+1&&y>=q.top-2&&y<=q.bottom+2)return {n:p.n,m:m}}
  }
  return null;
}
function lxSurligner(s){
  var html=document.documentElement;
  if(LX.hlSur&&(LX.hlSur.size||s)){LX.hlSur.clear();if(s)try{LX.hlSur.add(new StaticRange({startContainer:s.n,startOffset:s.m.s,endContainer:s.n,endOffset:s.m.e}))}catch(e){}}
  html.classList.toggle('lx-aide',!!s&&lxFicheAuClic(s));
}
function lxSuivre(){
  LX.raf=0;if(!LX.actif)return;
  var s=lxSous(LX.x,LX.y);
  if(!s&&!LX.sur){if(LX.montre)lxCacher(false);return}
  if(s&&LX.sur&&LX.sur.n===s.n&&LX.sur.m===s.m)return;
  clearTimeout(LX.tMontre);
  LX.sur=s;lxSurligner(s);
  if(s){
    clearTimeout(LX.tCache);LX.tCache=0;
    LX.tMontre=setTimeout(function(){if(LX.sur===s)lxMontrer(s)},LX.montre?90:380);
  }else if(LX.montre)lxCacher(false);
}
function lxOublier(){
  if(LX.sur){LX.sur=null;lxSurligner(null)}
  lxCacher(true);
}

/* ── Le branchement ── */
function lxAppliquer(){
  var doit=lxPref()&&lxSouris()&&lxV2()&&lxCompiler();
  if(doit===LX.actif)return;
  LX.actif=doit;
  if(!doit){
    if(LX.mo){LX.mo.disconnect();LX.mo=null}
    if(LX.hl)LX.hl.clear();if(LX.hlSur)LX.hlSur.clear();
    LX.noeuds=new Map();LX.sans=new WeakMap();LX.file=[];LX.fi=0;
    lxOublier();return;
  }
  if(lxSurlignages()){
    if(!LX.hl){LX.hl=new Highlight();LX.hlSur=new Highlight();LX.hlSur.priority=1}
    CSS.highlights.set('jd-lex',LX.hl);CSS.highlights.set('jd-lex-sur',LX.hlSur);
    LX.mo=new MutationObserver(function(recs){
      for(var i=0;i<recs.length;i++){var r=recs[i];
        if(r.type==='characterData')LX.file.push(r.target);
        else for(var j=0;j<r.addedNodes.length;j++){var n=r.addedNodes[j];if(n.nodeType===1||n.nodeType===3)LX.file.push(n)}}
      lxPlanifier();
    });
    LX.mo.observe(document.body,{childList:true,subtree:true,characterData:true});
    lxFile(document.body);
  }
}
document.addEventListener('mousemove',function(e){
  if(!LX.actif)return;
  LX.x=e.clientX;LX.y=e.clientY;
  if(e.buttons){if(LX.sur||LX.montre)lxOublier();return}
  if(!LX.raf)LX.raf=requestAnimationFrame(lxSuivre);
},{passive:true});
document.addEventListener('mousedown',function(){if(LX.actif&&(LX.sur||LX.montre))lxOublier()},true);
// Un clic sur un terme, là où un clic ne fait rien d'autre : sa fiche du dictionnaire (pas pendant une sélection de texte).
// Le texte sous le pointeur doit être celui qu'on a cliqué : un bouton qui redessine son module au clic (− / + d'une fiche,
// un dépliant) laisse sous la souris un texte neuf, qui n'a pas été cliqué — sa cible est alors sortie de la page.
document.addEventListener('click',function(e){
  if(!LX.actif||e.defaultPrevented||e.button!==0||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||typeof dicoOuvrir!=='function')return;
  try{var sel=getSelection();if(sel&&!sel.isCollapsed)return}catch(x){}
  var c=e.target;if(!c||c.nodeType!==1||!c.isConnected)return;
  var s=lxSous(e.clientX,e.clientY);if(!s||!c.contains(s.n)||!lxFicheAuClic(s))return;
  lxOublier();dicoOuvrir(s.m.id);
});
document.addEventListener('scroll',function(){if(LX.sur||LX.montre)lxOublier()},true);
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&LX.montre)lxOublier()},true);
document.addEventListener('mouseleave',function(){if(LX.actif)lxOublier()});
window.addEventListener('blur',function(){if(LX.actif)lxOublier()});
// Le nouveau design et la préférence se suivent : une bascule de thème (classe v2 sur <html>) relance ou arrête tout.
(function(){
  try{new MutationObserver(function(){lxAppliquer()}).observe(document.documentElement,{attributes:true,attributeFilter:['class']})}catch(e){}
  try{matchMedia('(hover: hover) and (pointer: fine)').addEventListener('change',lxAppliquer)}catch(e){}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',lxAppliquer);else lxAppliquer();
})();

/* ── Mon profil → Préférences ── */
function lxProfilHTML(){
  var on=lxPref();
  return '<div class="pf-pref"><div><b>Définitions au survol</b><span>Les termes du dictionnaire (drawdown, buffer, payout…) sont soulignés en pointillés : la souris posée dessus, leur définition s’affiche. Sur ordinateur.</span></div>'
    +'<button type="button" class="pf-sw'+(on?' on':'')+'" role="switch" aria-checked="'+on+'" aria-label="Définitions au survol" onclick="lxBascule(this)"><i></i></button></div>';
}
function lxBascule(b){
  var on=!b.classList.contains('on');
  try{localStorage.setItem('jdLexique',on?'on':'off')}catch(e){}
  b.classList.toggle('on',on);b.setAttribute('aria-checked',on);
  lxAppliquer();
}
