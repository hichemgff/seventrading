/* Le comparateur PUBLIC de Minotor : le vrai code du comparateur de l'appli (outils/comparateur/cpf.js et cpf-guide.js,
   recopiés tels quels par outils/vente/pages.py), derrière ce petit adaptateur qui tient la place de l'appli.
   Les données : les données de départ (firmes.json), celles de Firestore n'étant lisibles qu'une fois connecté. */
var currentView='comparateur';
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function parisNow(){try{var p={};new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).forEach(function(x){p[x.type]=x.value});return new Date(+p.year,+p.month-1,+p.day,(+p.hour)%24,+p.minute,+p.second)}catch(_){return new Date()}}
function isoDay(d){return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10)}
function todayISO(){return isoDay(parisNow())}
function jdMode(){return 'scalping'}
function getUserData(){return {accounts:{}}}
function sfToast(t){var b=document.getElementById('cpv-toast');if(!b){b=document.createElement('div');b.id='cpv-toast';document.body.appendChild(b)}b.textContent=t;b.classList.add('on');clearTimeout(b._t);b._t=setTimeout(function(){b.classList.remove('on')},2200)}
(function(){var FIRMES=[[/apex/i,'#F97316'],[/take ?profit|^tpt/i,'#1D7443'],[/my ?funded|^mff/i,'#3B82F6'],[/top ?step/i,'#A855F7'],[/tradeify/i,'#06B6D4'],[/lucid/i,'#1D7443'],[/alpha/i,'#EC4899'],[/bulenox/i,'#EAB308'],[/funded ?next/i,'#8B5CF6'],[/earn ?2 ?trade|^e2t/i,'#EF4444'],[/trade ?day/i,'#84CC16']];
  var PAL=['#60A5FA','#1D7443','#C084FC','#FB923C','#22D3EE','#F472B6','#FACC15','#1D7443','#A78BFA','#F87171'];
  window.jdFirmeCouleur=function(f){f=String(f||'');for(var i=0;i<FIRMES.length;i++)if(FIRMES[i][0].test(f))return FIRMES[i][1];var h=0;for(i=0;i<f.length;i++)h=(h*31+f.charCodeAt(i))>>>0;return PAL[h%PAL.length]}})();
var CPF_DEPART=null;
/* ═══ COMPARATEUR DE PROP FIRMS ═══════════════════════════════════════
   Les données vivent dans Firestore, une fiche par firme :
     firmes/{id}        la firme, ses formules d'évaluation (evals) et ses
                        formules financées (finances), chacune avec sa grille
                        de tailles ; plus les textes de son guide.
     firmes/_meta       la liste des plateformes (noms, logos).
     firmesHisto/{auto} une copie de la fiche à chaque enregistrement admin.
   Tant que Firestore est vide, ou refuse la lecture, le comparateur se sert
   des données de départ intégrées à la page (CPF_DEPART, injectées par
   outils/comparateur/injecte.py depuis firmes.json).
   Lecture : tout compte connecté. Écriture : l'admin seul (règles Firestore). */
var cpf={d:null,src:'depart',err:'',charge:false,vue:'liste',onglet:'eval',f:{},prixMax:'',preset:'',
  tri:{eval:{k:'note',s:-1},fin:{k:'pop',s:-1}},sel:[],modal:false,diff:false,
  guide:'',gPlan:{},gFin:{},q:'',vueL:'cartes',nb:24,fiche:'',aff:false,triPop:false,gf:'tout',gt:'note',
  swing:false,swingDe:'',swingWe:false,swingAutres:false,marche:''};

function cpfDonnees(){return cpf.d||CPF_DEPART}
function cpfFirmes(tout){
  return (cpfDonnees().firmes||[]).filter(function(f){return tout||f.publie!==false})
    .slice().sort(function(a,b){return (a.ordre||0)-(b.ordre||0)||String(a.nom).localeCompare(b.nom)});
}
function cpfFirme(id){return (cpfDonnees().firmes||[]).find(function(f){return f.id===id})||null}
// Une plateforme ajoutée au relevé (celles du forex : MetaTrader, cTrader…) avant d'être dans firmes/_meta : celle de départ.
function cpfPlateforme(id){return (cpfDonnees().plateformes||{})[id]||(typeof CPF_DEPART!=='undefined'&&CPF_DEPART.plateformes||{})[id]||{nom:id,flux:true,logo:''}}

async function cpfCharger(force){
  if(cpf.charge&&!force)return;
  cpf.charge=true;
  if(!window.fbFns||!window.fbDb)return;
  var avant=cpf.d;
  try{
    var F=window.fbFns, s=await F.getDocs(F.collection(window.fbDb,'firmes'));
    var L=[], meta=null;
    var st=null;
    s.forEach(function(x){var v=x.data();if(x.id==='_meta')meta=v;else if(x.id==='_stats')st=v;else if(x.id.charAt(0)!=='_')L.push(Object.assign({},v,{id:x.id}))});
    cpf.stats=st; cpf.meta=meta;
    cpf.err='';
    if(L.length){
      cpf.d={releve:(meta&&meta.releve)||CPF_DEPART.releve,plateformes:(meta&&meta.plateformes)||CPF_DEPART.plateformes,firmes:L};
      cpf.src='firestore';
    }else{cpf.d=null;cpf.src='depart'}
  }catch(e){cpf.err=e.code||String(e.message||e);cpf.d=null;cpf.src='depart';console.warn('comparateur : lecture de firmes/ refusée',cpf.err)}
  // Un correctif de règle pas encore posé dans Firestore (cpf-admin.js) : le premier admin qui passe le pose.
  if(cpf.src==='firestore'&&typeof cpfCorrectifs==='function')cpfCorrectifs();
  // Les données du comparateur sont lues (celles de Firestore, ou celles de départ s'il refuse) : le barème des
  // commissions des carnets les suit (tvBaremeSuivre d'index.html).
  cpf.lu=true;
  try{document.dispatchEvent(new CustomEvent('jd-cpf-charge'))}catch(_){}
  if(typeof currentView!=='undefined'){
    if(currentView==='comparateur')renderComparateur();
    if(currentView==='admin'&&typeof cpfAdmRender==='function')cpfAdmRender();
    // La page Propfirms ne se redessine que si les prix ont changé (un glisser en cours y survit).
    if(currentView==='sim'&&typeof renderSim==='function'&&cpf.d!==avant)renderSim();
  }
}

/* Une valeur glissée dans un onclick='…' : échappée pour la chaîne JS, puis pour l'attribut. */
function cpfJs(v){return esc(String(v==null?'':v).replace(/\\/g,'\\\\').replace(/'/g,"\\'"))}
/* Un lien venu des données : http(s) seulement. */
function cpfUrl(u){u=String(u||'').trim();return /^https?:\/\//i.test(u)?u:''}

/* ─── Formats ─── */
function cpfUSD(v,dec){
  if(v==null||v===''||isNaN(v))return '—';
  var n=Number(v), d=dec!=null?dec:(n%1?2:0);
  return (n<0?'-':'')+'$'+Math.abs(n).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
}
function cpfK(t){return t>=1000?(t/1000)+'K':String(t)}
/* Les drapeaux : des SVG (flag-icons sur jsDelivr), les émojis drapeaux
   s'affichant en simples lettres sous Windows. */
var CPF_FLAGS='https://cdn.jsdelivr.net/npm/flag-icons@7.2.3/flags/4x3/';
function cpfDrapeau(cc,titre){
  cc=String(cc||'').toLowerCase(); if(!/^[a-z]{2}$/.test(cc))return '';
  return '<img class="cpf-flag" src="'+CPF_FLAGS+cc+'.svg" alt="" width="16" height="12" loading="lazy"'+(titre?' data-tip="'+esc(titre)+'"':'')+' onerror="this.remove()">';
}
/* Le code d'un pays écrit en toutes lettres : la table du relevé, puis les noms
   français du navigateur (Intl) pour un pays ajouté à la main dans l'admin. */
var cpfPaysIndex=null;
function cpfNormPays(n){return String(n||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z]/g,'')}
function cpfCodePays(nom){
  if(!cpfPaysIndex){
    cpfPaysIndex={};
    try{var D=new Intl.DisplayNames(['fr'],{type:'region'}),A='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
      for(var i=0;i<26;i++)for(var j=0;j<26;j++){var c=A[i]+A[j],n;try{n=D.of(c)}catch(e){continue}if(n&&n!==c)cpfPaysIndex[cpfNormPays(n)]=c.toLowerCase()}}catch(e){}
    var T=cpfDonnees().drapeaux||CPF_DEPART.drapeaux||{};
    Object.keys(T).forEach(function(k){cpfPaysIndex[cpfNormPays(k)]=T[k]});
  }
  return cpfPaysIndex[cpfNormPays(nom)]||'';
}
function cpfDateFr(iso){
  var d=new Date(String(iso||'').slice(0,10)+'T12:00:00Z'); if(isNaN(d))return '';
  return d.toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric',timeZone:'Europe/Paris'});
}
function cpfDateCourte(iso){
  var d=new Date(String(iso||'').slice(0,10)+'T12:00:00Z'); if(isNaN(d))return '';
  return d.toLocaleDateString('fr-FR',{day:'numeric',month:'long',timeZone:'Europe/Paris'});
}
function cpfAujourdhui(){return typeof todayISO==='function'?todayISO():new Date().toISOString().slice(0,10)}
/* « 15/10 » (sans année) → la date la plus proche, comme le ferait un humain. */
function cpfFinDate(fin){
  var m=/^\s*(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\s*$/.exec(fin||''); if(!m)return null;
  var auj=cpfAujourdhui(), an=+auj.slice(0,4), a=m[3]?(+m[3]<100?2000+ +m[3]:+m[3]):an;
  var iso=a+'-'+('0'+m[2]).slice(-2)+'-'+('0'+m[1]).slice(-2);
  if(!m[3]&&(Date.parse(auj)-Date.parse(iso))>183*864e5)iso=(an+1)+iso.slice(4);
  return iso;
}
function cpfPromoActive(l){
  if(!l||l.promo==null||l.promo==='')return false;
  var f=cpfFinDate(l.fin); return !f||f>=cpfAujourdhui();
}
function cpfPrix(l){return cpfPromoActive(l)?Number(l.promo):(l.prix==null?null:Number(l.prix))}
/* La note d'un compte : son score Minotor en chiffre entier (cpfScore, plus bas), celui de l'anneau. */
function cpfNote(o){var s=cpfScore(o);return s==null?null:Math.round(s)}
function cpfTotal(l){var p=cpfPrix(l);return p==null?null:p+(Number(l.activation)||0)}

/* ─── Catégories servant aux filtres ─── */
function cpfConstanceCat(l){var c=l.constance;return c==null||c>=100?'aucune':c<=25?'stricte':'souple'}
function cpfNoteCat(n){return n==null||n===''?'':n>=8?'haute':n>=4?'moyenne':'basse'}
function cpfCohCat(t){t=String(t||'');if(/^aucune/i.test(t.trim())||!t.trim())return 'aucune';var m=t.match(/(\d+)\s*%/);return m&&+m[1]<=25?'stricte':'souple'}
/* La cohérence tient dans une pastille : « 20% puis 25% puis 30% (par payout) » → « 20% → 30% ». */
function cpfCohCourt(t){
  t=String(t||'').trim(); if(cpfCohCat(t)==='aucune')return '✓ Aucune';
  var n=t.match(/\d+(?:[.,]\d+)?\s*%/g)||[];
  if(n.length>1)return n[0].replace(/\s/g,'')+' → '+n[n.length-1].replace(/\s/g,'');
  return t.length>12&&n.length?n[0].replace(/\s/g,''):t;
}
/* « 100% puis 90/10 » → « 100% → 90/10 », « 80/20 au-dessus de $4k… (à tranches) » → « 80/20 · tranches ». */
function cpfSplitPastille(t){
  t=String(t||'').trim(); var r=/\d+\s*\/\s*\d+|\d+\s*%/g, m=t.match(r)||[];
  var nb=t.match(/\d+/g)||[];
  if(/progressif/i.test(t)&&nb.length>1)return nb[0]+' → '+nb[nb.length-1]+'%';
  if(/puis/i.test(t)&&m.length>1)return m[0].replace(/\s/g,'')+' → '+m[1].replace(/\s/g,'');
  if(/tranche/i.test(t)&&m.length)return m[0].replace(/\s/g,'')+' · tranches';
  return m.length&&t.length>12?m[0].replace(/\s/g,''):t;
}
function cpfSplitCat(t){t=String(t||'').trim();return /^90\/10/.test(t)?'90':/^80\/20/.test(t)?'80':'prog'}
function cpfSplitNum(t){var m=String(t||'').match(/(\d+)\s*\/\s*\d+/);if(m)return +m[1];m=String(t||'').match(/(\d+)\s*%/);return m?+m[1]:0}
function cpfDllCat(t){return /^aucune/i.test(String(t||'').trim())||!String(t||'').trim()?'sans':'avec'}
function cpfNewsCat(t){return /^autoris/i.test(String(t||'').trim())?'ok':'restreint'}
/* ─── Le swing : garder une position la nuit, et le week-end ───
   Demande de l'utilisateur (18 octobre 2026) : « sur le mode swing, que le comparateur s'adapte aux prop firms qui
   permettent le swing » (relevé sur propfirmmatch.com et les règles officielles des firmes). Une formule qui le permet
   porte swing = {nuit, weekend, limite (la taille permise la nuit), note, src (la règle officielle)} ; sans swing, tout se
   ferme chaque soir à l'heure de clôture de la firme (f.flat, heure de Paris). La firme dit en plus ses exceptions
   (f.swingNote, f.swingSrc : le live d'Alpha, l'ancien Live de Tradeify…).
   Deux comparateurs, un par mode (demande de l'utilisateur, 19 octobre 2026 : « dissocier les prop firms swing et
   scalping », « que le comparateur swing apparaisse que sur le mode swing et vice versa pour le scalping », et « des prop
   firms forex, ce que les swingeurs ont l'habitude de trader ») : le mode du tableau de bord (outils/swing/mode.js : jdMode,
   la bascule Scalping · Swing de la barre du haut) choisit le comparateur, rien ne le change ici. Celui du mode Swing
   (cpf.swing) ne montre que les formules qui gardent la nuit (cpfPourSwing ; cpf.swingWe : et le week-end) ; celui du mode
   Scalping, toutes, sauf les formules pensées pour le swing seul (swingSeul, sur la formule ou sur la firme : le programme
   Swing de The5ers Futures, Diamond Hands d'Elite Trader Funding, le compte Swing de FTMO, Alpha Swing, l'option Swing de
   FundingPips). Trois marchés (f.marche : '' les futures, 'forex' le forex et les CFD, 'crypto' la crypto ; demande de
   l'utilisateur, 19 octobre 2026 : « je me demande si les scalpeurs tradent sur forex / CFD » — oui — et « on devrait rajouter
   les prop firms crypto aussi ») : cpf.marche ('' tout, 'futures', 'forex', 'crypto') ; le Scalping s'ouvre sur les futures,
   le Swing sur tout. */
function cpfSwing(p){var s=p&&p.swing;return s&&(s.nuit||s.weekend)?s:null}
function cpfSwingFirme(f){return ((f&&f.evals)||[]).concat((f&&f.finances)||[]).some(function(p){return !!cpfSwing(p)})}
function cpfSwingPasse(o){var s=cpfSwing(o.p);return !!s&&!!s.nuit&&(!cpf.swingWe||!!s.weekend)}
function cpfModeTableau(){try{return typeof jdMode==='function'?jdMode():'scalping'}catch(_){return 'scalping'}}
function cpfForex(f){return !!f&&f.marche==='forex'}
function cpfCrypto(f){return !!f&&f.marche==='crypto'}
// Le marché d'une firme : 'futures', 'forex' (le forex et les CFD) ou 'crypto' ; et son nom.
function cpfMarcheDe(f){return cpfForex(f)?'forex':cpfCrypto(f)?'crypto':'futures'}
function cpfFutures(f){return cpfMarcheDe(f)==='futures'}
var CPF_MARCHES=[['futures','Futures'],['forex','Forex et CFD'],['crypto','Crypto']];
// Les marchés présents dans des offres (l'ordre de CPF_MARCHES).
function cpfMarchesDe(O){var v={};(O||[]).forEach(function(o){v[cpfMarcheDe(o.f||o)]=1});return CPF_MARCHES.filter(function(x){return v[x[0]]}).map(function(x){return x[0]})}
function cpfSwingSeul(f,p){return !!((f&&f.swingSeul)||(p&&p.swingSeul))}
function cpfPourSwing(f,p){var s=cpfSwing(p);return !!(s&&s.nuit)}
function cpfPourScalping(f,p){return !cpfSwingSeul(f,p)}
// Une formule a-t-elle sa place dans le comparateur du mode m (le mode du tableau de bord par défaut) ?
function cpfDuMode(f,p,m){return (m||cpfModeTableau())==='swing'?cpfPourSwing(f,p):cpfPourScalping(f,p)}
// Une firme y a sa place si l'une de ses formules (évaluation ou financée) l'a.
function cpfFirmeDuMode(f,m){return ((f&&f.evals)||[]).concat((f&&f.finances)||[]).some(function(p){return cpfDuMode(f,p,m)})}
function cpfFirmesMode(m){return cpfFirmes().filter(function(f){return cpfFirmeDuMode(f,m)})}
/* Noter un compte qu'on a déjà (l'assistant de création, l'onboarding, le centre d'ajout) n'est pas en choisir un : en mode
   Scalping, toutes sauf les formules du swing seul ; en mode Swing, toutes (un compte des deux modes peut être chez
   n'importe quelle firme, et « Ce compte l'autorise » d'Où swinguer garde la nuit là où la firme le permet). */
function cpfPourCompte(f,p,m){return (m||cpfModeTableau())==='swing'||cpfPourScalping(f,p)}
// Les listes de choix de la firme d'un compte (nouveau compte, onboarding, centre d'ajout) : les plus populaires d'abord
// (cpfPop, 24 octobre 2026 : avec les prop firms de PropFirmMatch, la liste passe de 29 à 80 firmes).
function cpfFirmesCompte(m){return cpfFirmes().filter(function(f){return ((f.evals||[]).concat(f.finances||[])).some(function(p){return cpfPourCompte(f,p,m)})})
  .sort(function(a,b){return cpfPop(b)-cpfPop(a)||String(a.nom).localeCompare(b.nom)})}
// Le marché d'une firme, en mots.
function cpfMarcheNom(f){return {forex:'Forex et CFD',crypto:'Crypto'}[cpfMarcheDe(f)]||'Futures'}
/* Les marchés d'un membre : les futures toujours ; le forex et la crypto dès qu'il a un compte chez une firme de ce marché.
   Cycles et Réinvestir du mode Scalping ne proposent que ceux-là (le comparateur, lui, les montre tous, à un clic) : un trader
   de futures n'y voit pas quinze prop firms de forex et de crypto. Gardé tant que ses comptes ne changent pas. */
var CPF_MM={sig:'',M:null};
function cpfMarchesMembre(d){
  var A=((d||(typeof getUserData==='function'?getUserData():null))||{}).accounts||{}, K=Object.keys(A);
  var sig=K.length+'|'+K.map(function(k){var a=A[k]||{};return (a.cpf&&a.cpf.f)||a.propFirm||''}).join(',');
  if(CPF_MM.sig===sig&&CPF_MM.M)return CPF_MM.M;
  var M={futures:1};
  K.forEach(function(k){var a=A[k]||{},f=null;
    try{f=a.cpf&&a.cpf.f&&typeof cpfFirme==='function'?cpfFirme(a.cpf.f):null;if(!f&&a.propFirm&&typeof cpfPfTrouver==='function')f=cpfPfTrouver(a.propFirm)}catch(_){f=null}
    if(f)M[cpfMarcheDe(f)]=1});
  CPF_MM.sig=sig;CPF_MM.M=M;return M;
}
// Le comparateur suit le mode du tableau de bord ; en changeant de mode, ses réglages du swing repartent de zéro.
function cpfSwingInit(){
  var m=cpfModeTableau();
  if(cpf.swingDe===m)return;
  // le Scalping s'ouvre sur les futures (le comparateur et les guides), le Swing sur tous les marchés
  cpf.swingDe=m;cpf.swing=m==='swing';cpf.swingWe=false;cpf.marche=m==='swing'?'':'futures';cpf.gf=m==='swing'?'tout':'futures';cpf.swingAutres=false;
}
/* La nuit d'un compte : celle de sa formule (P), sinon ce que disent toutes les formules de sa firme pour sa phase (un
   compte DayTraders.com sans formule : elles gardent toutes la nuit et le week-end). null : tout se ferme chaque soir, ou on
   ne sait pas (un live : le comparateur décrit le financé). Lu par le Mode Trading (mtFlat) et le mode Swing (swNuitDe). */
function cpfSwingCompte(F,P,a){
  if(P)return cpfSwing(P);
  if(!F||a&&a.live)return null;
  var L=((a&&(a.phase||'challenge')==='funded')?F.finances:F.evals)||[], S=L.map(cpfSwing);
  if(!S.length||S.some(function(x){return !x||!x.nuit}))return null;
  var lim=S.every(function(x){return (x.limite||'')===(S[0].limite||'')})?S[0].limite||'':'';
  return {nuit:true,weekend:S.every(function(x){return !!x.weekend}),limite:lim,note:'',src:S[0].src||''};
}
function cpfSwingWe(v){cpf.swingWe=!!v;cpxRe()}
function cpfMarche(v){cpf.marche=v==='futures'||v==='forex'||v==='crypto'?v:'';cpxRe()}
/* L'heure de clôture d'une firme (f.flat, écrite à l'heure de Paris pour un écart de 6 h avec New York) : celle de New
   York, et celle de Paris aujourd'hui (l'écart n'est que de 5 h deux semaines par an, au changement d'heure). */
function cpfDecalNY(){
  try{
    var d=new Date(),mn=function(z){var p=new Intl.DateTimeFormat('en-GB',{timeZone:z,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(d);
      var h=+(p.find(function(x){return x.type==='hour'})||{}).value,m=+(p.find(function(x){return x.type==='minute'})||{}).value;return h*60+m};
    var x=(mn('Europe/Paris')-mn('America/New_York')+1440)%1440;return x>720?x-1440:x;
  }catch(_){return 360}
}
function cpfFlat(f){
  var m=/(\d{1,2})\s*[h:]\s*(\d{2})?/.exec(String(f&&f.flat||''));if(!m)return null;
  var ny=((+m[1])*60+(+m[2]||0)-360+1440)%1440, pa=(ny+cpfDecalNY()+1440)%1440, hm=function(x){return ('0'+Math.floor(x/60)).slice(-2)+':'+('0'+x%60).slice(-2)};
  return {paris:hm(pa),ny:hm(ny)};
}
// Une pastille « Swing » à côté du nom d'une formule qui garde la nuit ; sa bulle dit ce qui est permis.
function cpfSwingDit(s){return !s?'':(s.nuit&&s.weekend?'Garde ta position la nuit et le week-end':s.nuit?'Garde ta position la nuit (pas le week-end)':'Garde ta position le week-end')+(s.limite?' · '+s.limite:'')}
function cpfSwingPill(p){var s=cpfSwing(p);return s?' <em class="cpf-swing" data-tip="'+esc(cpfSwingDit(s))+'">'+cpxIc('lune')+'Swing</em>':''}
// Les pastilles d'une formule à côté de son nom : « Direct » (pas d'évaluation), le nombre d'étapes d'une évaluation (2 ou 3,
// courant en forex). Plus de pastille « Swing » : dans le comparateur Swing, toutes les formules gardent la nuit ; dans celui
// du Scalping, la nuit ne compte pas.
function cpfEtapes(p){var n=+(p&&p.etapes)||0;return p&&p.type!=='direct'&&n>=2?n:0}
function cpfPastillesFormule(p){
  // les étapes, seulement quand le nom de la formule ne les dit pas déjà (« 2-Step · Standard » de FTMO)
  var n=/\d\s*-\s*step|[ée]tapes?/i.test(String(p&&p.nom||''))?0:cpfEtapes(p);
  return (p.type==='direct'?' <em class="cpf-direct">Direct</em>':'')+(n?' <em class="cpf-direct cpf-etapes" data-tip="'+esc('Une évaluation en '+n+' étapes : un objectif à atteindre à chacune')+'">'+n+' étapes</em>':'');
}
// Sur « Tout », chaque offre dit son marché (futures, forex et CFD, crypto).
function cpxMarcheMot(f){return !cpf.marche?'<i class="cpx-mk'+(cpfForex(f)?' fx':cpfCrypto(f)?' cx':'')+'">'+cpfMarcheNom(f)+'</i>':''}
// L'objectif d'une évaluation, et celui de la deuxième (et de la troisième) étape s'il y en a.
function cpfObjectifs(l){return [l&&l.objectif,l&&l.objectif2,l&&l.objectif3].filter(function(v){return v!=null&&v!==''&&!isNaN(v)}).map(Number)}
function cpfObjTxt(l){var O=cpfObjectifs(l);return O.length?O.map(function(v){return cpfUSD(v)}).join(' puis '):'—'}
function cpfObjSuite(l){var O=cpfObjectifs(l);return O.length>1?'<small class="cpx-o2">puis '+O.slice(1).map(function(v){return cpfUSD(v)}).join(' puis ')+'</small>':''}
var CPF_MODELES={fixed_cap:'Plafond fixe',buffer_then_free:'Buffer puis libre',progressive:'Progressif',min_request:'Retrait minimum',percent_cap:'Plafond en %'};
/* Les types de drawdown : EOD (le plus haut solde de fin de journée), TRAIL (le trailing intraday : le plus haut de l'équité,
   gains latents compris), BALANCE (le trailing sur le solde : le plus haut solde clôturé, trade après trade, sans les gains
   latents — « balance-based trailing », le trailing de la plupart des prop firms de forex ; demande de l'utilisateur, 19 octobre
   2026 : « rajoute le terme en plus pour le drawdown »), STATIC (fixe), INTRADAY (le trailing intraday qui se fige). */
var CPF_DD={EOD:'Fin de journée',TRAIL:'Trailing intraday',BALANCE:'Trailing sur le solde',STATIC:'Statique',INTRADAY:'Intraday'};
var CPF_DD_OPTS=[['EOD','EOD'],['TRAIL','Trailing'],['BALANCE','Sur le solde'],['STATIC','Statique'],['INTRADAY','Intraday']];
// Les types de drawdown à filtrer : ceux des offres du comparateur (et un type déjà choisi).
function cpfDdOpts(O,on){var v={};(O||[]).forEach(function(o){v[o.l.ddType]=1});var sel=((cpf.f[on]||{}).dd)||[];
  return CPF_DD_OPTS.filter(function(x){return v[x[0]]||sel.indexOf(x[0])>=0})}

/* ─── Les lignes ─── */
// Les offres du comparateur du mode (celui du tableau de bord, ou m) : le Swing et le Scalping ne se mêlent jamais.
function cpfOffres(onglet,m){
  var out=[];
  m=m||cpfModeTableau();
  cpfFirmes().forEach(function(f){
    ((onglet==='fin'?f.finances:f.evals)||[]).forEach(function(p,pi){
      if(!cpfDuMode(f,p,m))return;
      (p.tailles||[]).forEach(function(l,i){
        out.push({id:f.id+'|'+pi+'|'+i,f:f,p:p,l:l,prix:onglet==='fin'?null:cpfPrix(l),total:onglet==='fin'?null:cpfTotal(l)});
      });
    });
  });
  return out;
}
var CPF_TAILLES=[25000,50000,75000,100000,150000,200000,250000,300000];
// Les tailles du rail : les plus courantes (le forex vend aussi des 5K et des 10K) ; les autres restent dans Affiner.
var CPF_TAILLES_RAIL=[5000,10000,25000,50000,75000,100000,150000,200000,250000,300000];
/* Le rail des tailles, celles du marché choisi : sur les futures du Scalping, celui d'avant (de 25K à 300K) ; ailleurs (le Swing,
   le forex, la crypto, « Tout »), aussi les 5K et 10K, mais sept au plus (celles qui ont le plus d'offres, à égalité les plus
   courantes ; une taille choisie y reste toujours), le reste dans Affiner. */
var CPF_TAILLES_PRIO=[50000,100000,25000,10000,150000,200000,5000,75000,250000,300000];
function cpxRailTailles(base,ta){
  var large=cpf.swing||cpf.marche!=='futures', rail=large?CPF_TAILLES_RAIL:CPF_TAILLES, n={};
  (base||[]).forEach(function(o){var t=+o.l.t;if(rail.indexOf(t)>=0)n[t]=(n[t]||0)+1});
  var L=Object.keys(n).map(Number);
  // sept tailles au plus (six en futures, où le rail est plus large ; les choisies, puis les plus courantes) : la barre
  // collante tient sur une ligne
  var nMax=large?7:6;
  if(L.length>nMax){
    var sel=(ta||[]).map(Number);
    L.sort(function(a,b){var sa=sel.indexOf(a)>=0,sb=sel.indexOf(b)>=0;if(sa!==sb)return sa?-1:1;return (n[b]-n[a])||(CPF_TAILLES_PRIO.indexOf(a)-CPF_TAILLES_PRIO.indexOf(b))});
    L=L.slice(0,Math.max(nMax,sel.length));
  }
  return L.sort(function(a,b){return a-b});
}
function cpfTaillesDe(L){var v={};(L||[]).forEach(function(o){var t=+o.l.t;if(t>0)v[t]=1});return Object.keys(v).map(Number).sort(function(a,b){return a-b})}
function cpfTailleCls(t){return 't'+Math.round(t/1000)}

function cpfDefs(onglet){
  var O=cpfOffres(onglet), vus={}, firmes=[];
  O.forEach(function(o){if(!vus[o.f.id]){vus[o.f.id]=1;firmes.push([o.f.id,o.f.nom,o.f])}});
  var tailles=cpfTaillesDe(O).map(function(t){return [t,cpfK(t)]});
  if(onglet==='fin')return [
    {k:'firmes',l:'Propfirm',multi:true,o:firmes,v:function(o){return o.f.id},firme:true},
    {k:'tailles',l:'Taille',multi:true,o:tailles,v:function(o){return o.l.t},taille:true},
    {k:'coh',l:'Cohérence',o:[['aucune','Aucune'],['souple','Souple'],['stricte','Stricte (≤ 25 %)']],v:function(o){return cpfCohCat(o.l.coherence)}},
    {k:'dd',l:'Drawdown',multi:true,o:cpfDdOpts(O,'fin'),v:function(o){return o.l.ddType}},
    {k:'dll',l:'DLL financé',o:[['sans','Sans'],['avec','Avec']],v:function(o){return cpfDllCat(o.l.dll)}},
    {k:'split',l:'Profit split',o:[['90','90 %'],['80','80 %'],['prog','Progressif ou 100 %']],v:function(o){return cpfSplitCat(o.l.split)}},
    {k:'modele',l:'Modèle de payout',multi:true,o:Object.keys(CPF_MODELES).map(function(k){return [k,CPF_MODELES[k]]}),v:function(o){return o.l.modele}},
    {k:'news',l:'News',o:[['ok','Autorisées'],['restreint','Restreintes']],v:function(o){return cpfNewsCat(o.l.news)}}
  ];
  // Les plateformes des offres du mode (celles du forex ne se mêlent pas aux futures)
  var pv={};O.forEach(function(o){(o.l.plateformes||[]).forEach(function(k){pv[k]=1})});
  var plats=Object.keys(cpfDonnees().plateformes||{}).concat(Object.keys(pv)).filter(function(k,i,a){return pv[k]&&a.indexOf(k)===i}).map(function(k){return [k,cpfPlateforme(k).nom]});
  return [
    {k:'firmes',l:'Propfirm',multi:true,o:firmes,v:function(o){return o.f.id},firme:true},
    {k:'tailles',l:'Taille',multi:true,o:tailles,v:function(o){return o.l.t},taille:true},
    {k:'type',l:'Type de compte',o:[['eval','Évaluation'],['direct','Direct']],v:function(o){return o.p.type==='direct'?'direct':'eval'}},
    {k:'act',l:'Activation',o:[['gratuite','Gratuite'],['payante','Payante']],v:function(o){return Number(o.l.activation)>0?'payante':'gratuite'}},
    {k:'dd',l:'Drawdown',multi:true,o:cpfDdOpts(O,'eval'),v:function(o){return o.l.ddType}},
    {k:'plats',l:'Plateforme',multi:true,o:plats,v:function(o){return o.l.plateformes||[]}},
    {k:'cons',l:'Constance',o:[['aucune','Aucune'],['souple','Souple'],['stricte','Stricte (≤ 25 %)']],v:function(o){return cpfConstanceCat(o.l)}},
    {k:'dll',l:'Daily Loss Limit',o:[['sans','Sans'],['avec','Avec']],v:function(o){return o.l.dll?'avec':'sans'}},
    {k:'note',l:'Score Minotor',o:[['haute','Haut (8-10)'],['moyenne','Moyen (4-7)'],['basse','Bas (1-3)']],v:function(o){return cpfNoteCat(cpfNote(o))}},
    {k:'opt',l:'Options',multi:true,tous:true,o:[['bonds','Bonds autorisés'],['code','Code promo en cours']],
      v:function(o){var r=[];if(o.l.bonds)r.push('bonds');if(cpfPromoActive(o.l))r.push('code');return r}}
  ];
}
var CPF_PRESETS=[
  {k:'budget',l:'Budget (100 $)',t:function(o){return o.total!=null&&o.total<=100},tri:{k:'prix',s:1}},
  {k:'notes',l:'Meilleurs scores',t:function(o){return cpfNote(o)>=8},tri:{k:'note',s:-1}},
  {k:'sanscons',l:'Sans constance',t:function(o){return cpfConstanceCat(o.l)==='aucune'},tri:{k:'note',s:-1}},
  {k:'debutant',l:'Débutant',t:function(o){return o.l.ddType==='EOD'&&cpfConstanceCat(o.l)==='aucune'&&!(Number(o.l.activation)>0)&&!o.l.dll},tri:{k:'note',s:-1}}
];
function cpfPasse(def,val,o){
  var v=def.v(o);
  if(def.multi){
    if(!val||!val.length)return true;
    if(Array.isArray(v))return def.tous?val.every(function(x){return v.indexOf(x)>=0}):val.some(function(x){return v.indexOf(x)>=0});
    return val.some(function(x){return String(x)===String(v)});
  }
  return !val||String(v)===String(val);
}
function cpfFiltrer(L,onglet,sauf){
  var f=cpf.f[onglet]||{}, defs=cpfDefs(onglet), pm=parseFloat(cpf.prixMax);
  var pre=onglet==='eval'&&cpf.preset?CPF_PRESETS.find(function(p){return p.k===cpf.preset}):null;
  var q=cpf.q.trim().toLowerCase();
  return L.filter(function(o){
    for(var i=0;i<defs.length;i++){if(defs[i].k!==sauf&&!cpfPasse(defs[i],f[defs[i].k],o))return false}
    if(onglet==='eval'&&pm>0&&sauf!=='prixMax'&&!(o.total!=null&&o.total<=pm))return false;
    if(pre&&sauf!=='preset'&&!pre.t(o))return false;
    if(q&&(o.f.nom+' '+o.p.nom).toLowerCase().indexOf(q)<0)return false;
    if(cpf.swing&&sauf!=='swing'&&!cpfSwingPasse(o))return false;
    if(cpf.marche&&sauf!=='marche'&&cpf.marche!==cpfMarcheDe(o.f))return false;
    return true;
  });
}
/* La popularité d'une prop firm (le classement par défaut du comparateur, demande de l'utilisateur, 24 octobre 2026 : « refais
   le classement des prop firms », « Static, je ne la connais pas », DayTraders gardé mais pas en tête) : sa fréquentation chez
   les traders (f.pop, relevée sur PropFirmMatch le 24 octobre 2026) et ses avis vérifiés (Trustpilot : leur nombre, pondéré
   par la note ; une note cachée par Trustpilot compte pour 4 sur 5), à parts égales, chacun sur une échelle logarithmique ;
   un seul des deux : lui seul (la fréquentation sans avis, pour 60 %). Entre 0 et 1. Une fiche de Firestore sans pop prend
   celle des données de départ. */
var CPF_POP_LOG=Math.log10(1+120000);
function cpfPopDe(f){
  if(!f)return null;
  if(f.pop!=null&&f.pop!=='')return Number(f.pop)||0;
  var d=typeof CPF_DEPART!=='undefined'&&(CPF_DEPART.firmes||[]).find(function(x){return x.id===f.id});
  return d&&d.pop!=null?Number(d.pop)||0:null;
}
function cpfPop(f){
  if(!f)return 0;
  var P=cpfPopDe(f), T=f.trust||{}, a=Number(T.avis)||0, n=T.note!=null&&T.note!==''?Number(T.note):null;
  var sP=P>0?Math.min(1,Math.log10(1+P)/CPF_POP_LOG):null, sT=a>0?Math.min(1,Math.log10(1+a)/5)*(n>0?Math.min(5,n)/5:.8):null;
  return sP!=null&&sT!=null?(sP+sT)/2:sT!=null?sT:sP!=null?.6*sP:0;
}
// Les firmes les plus populaires d'une liste d'offres (À la une ne montre qu'elles).
function cpfPopTop(L,n){
  var vu={}, F=[];
  (L||[]).forEach(function(o){if(!vu[o.f.id]){vu[o.f.id]=1;F.push(o.f)}});
  F.sort(function(a,b){return cpfPop(b)-cpfPop(a)||String(a.nom).localeCompare(b.nom)});
  var top={};F.slice(0,n||10).forEach(function(f){top[f.id]=1});
  return top;
}
/* Le classement par popularité, offre par offre : une offre de chaque firme à son tour (les plus populaires d'abord), puis
   une deuxième, et ainsi de suite — les premières cartes sont autant de firmes différentes, jamais vingt tailles d'une même
   firme. Chez une firme, ses formules dans leur ordre, chacune à la taille la plus proche du 50K d'abord. s = −1 (décroissant,
   par défaut) : les plus populaires d'abord. */
function cpfTrierPop(L,onglet,s){
  var sc={}, rg={}, G={};
  L.forEach(function(o){var id=o.f.id;if(sc[id]==null)sc[id]=cpfPop(o.f);(G[id]=G[id]||[]).push(o)});
  var ecart=function(o){return Math.abs(Math.log((+o.l.t||50000)/50000))};
  var idx=function(o){var P=(onglet==='fin'?o.f.finances:o.f.evals)||[], i=P.indexOf(o.p);return i<0?99:i};
  Object.keys(G).forEach(function(id){
    G[id].slice().sort(function(a,b){return (ecart(a)-ecart(b))||(idx(a)-idx(b))||(a.l.t-b.l.t)}).forEach(function(o,i){rg[o.id]=i});
  });
  return L.slice().sort(function(a,b){
    return (rg[a.id]-rg[b.id])||(s<0?sc[b.f.id]-sc[a.f.id]:sc[a.f.id]-sc[b.f.id])||String(a.f.nom).localeCompare(b.f.nom)||(a.l.t-b.l.t);
  });
}
/* Le score Minotor d'une offre d'évaluation, sur 10 (demande de l'utilisateur, 28 octobre 2026 : « trier au score Minotor et
   mettre aussi un score de popularité » — avant, la note reprise de mapropfirm, posée chez 12 firmes sur 77, à côté d'un
   classement par popularité qui mettait Apex, notée 4, en 3e). Calculé des données de chaque offre, pour toutes les firmes :
   - le prix (35 %) : ce que coûtent 1 000 $ de drawdown, activation comprise, promo en cours (40 $ ou moins → 10, 300 $ ou
     plus → 0, sur une échelle logarithmique ; un abonnement au mois compte pour un mois) ;
   - les règles (35 %) : l'évaluation (55 % : l'objectif rapporté au drawdown, le type de drawdown, la perte max du jour, la
     constance) et son compte financé (45 % : la constance, la fréquence des payouts, le plafond, le split, le drawdown) ;
   - la confiance (30 %) : la note Trustpilot, tirée vers 4/5 quand il y a peu d'avis (300 avis à 4/5 ajoutés) ; 3/5 → 0,
     5/5 → 10 ; une note cachée par Trustpilot compte pour 4/5, une firme sans aucun avis pour 3,5/5.
   L'anneau le dit en chiffre entier (cpfNote : « des chiffres pleins, pas de virgule, sur le rond ») ; le tri garde la
   précision. Le score d'une formule est la moyenne de ses tailles, celui d'une firme la moyenne de ses formules. */
function cpfScBorne(x,a,b){return Math.max(a,Math.min(b,x))}
function cpfScDD(t){var v={STATIC:10,EOD:7,BALANCE:7,TRAIL:2,INTRADAY:2}[String(t||'').toUpperCase()];return v==null?6:v}
// une constance de 50 % → 7, 40 % → 5,6, 30 % → 4,2, 20 % → 2,8 ; aucune → 10
function cpfScConst(c){return c==null||c===''||+c>=100?10:cpfScBorne(+c/50*7,1,10)}
function cpfScPct(t){t=String(t||'');if(/^\s*aucune/i.test(t)||!t.trim())return null;var m=t.match(/(\d+)\s*%/);return m?+m[1]:null}
// la fréquence des payouts : à la demande → 10, tous les 14 jours → 6,75, tous les 30 jours → 2,75 ; des jours gagnants ou de
// trading comptent pour 1,4 jour du calendrier
function cpfScFreq(t){
  t=String(t||'').toLowerCase();
  if(/(à la demande|quotidien|daily|sans délai|chaque jour|tous les jours)/.test(t)&&!/^tous les \d+/.test(t))return 10;
  var m=t.match(/(\d+)\s*jours?\s*(gagnants|qualifiants|de trading|min|ouvrés|tradés|profitables)/);
  if(m)return cpfScBorne(10.25-.25*(+m[1]*1.4),2,10);
  m=t.match(/(\d+)\s*jours?/);if(m)return cpfScBorne(10.25-.25*+m[1],2,10);
  if(/semaine|hebdo/.test(t))return 8.5;if(/mois|mensuel/.test(t))return 3;
  return 6;
}
// le plafond d'un payout : aucun → 10, sinon 2 + 3 × (plafond ÷ drawdown), entre 2 et 8
function cpfScCap(t,dd){
  t=String(t||'');if(/sans (plafond|cap)/i.test(t)||/^\s*\$?\d+\s*min/i.test(t))return 10;
  var m=t.replace(/,/g,'').match(/\$\s?(\d+)/);return !m||!dd?6:cpfScBorne(2+3*(+m[1])/dd,2,8);
}
// le split : 80/20 → 6, 90/10 → 8, 100 % → 10
function cpfScSplit(t){var s=String(t||''),m=s.match(/(\d+)\s*\/\s*\d+/),n=m?+m[1]:(m=s.match(/(\d+)\s*%/))?+m[1]:null;return n==null?6:cpfScBorne((n-50)/50*10,0,10)}
function cpfScFin(x){return .25*cpfScConst(cpfScPct(x.coherence))+.2*cpfScFreq(x.frequence)+.2*cpfScCap(x.cap,x.dd)+.15*cpfScSplit(x.split)+.2*cpfScDD(x.ddType)}
// Le compte financé d'une évaluation : la formule financée du même id, sinon celle de ce tableau, sinon toutes celles de la firme.
var CPF_SC_LIEN={
  apex:{'intraday-sans-activation':['intraday'],'eod-sans-activation':['eod']},
  bulenox:{'qualification-trailing':['master-trailing'],'qualification-eod':['master-eod'],'momentum-trailing':['momentum-master-trailing'],'momentum-eod':['momentum-master-eod']},
  ffn:{'standard-max-direct':['standard-max'],'steady-direct':['steady']},
  lucid:{'pro-dll':['pro'],'pro-no-dll':['pro'],'flex-dll':['flex'],'flex-no-dll':['flex'],'daily-eod-dll':['daily-dll'],'daily-eod-no-dll':['daily-no-dll'],'daily-intraday-dll':['daily-dll'],'daily-intraday-no-dll':['daily-no-dll']},
  mff:{builder:['builder-default-dd']},tpt:{'profit-trader':['pro']},
  topstep:{topstep:['xfa-standard','xfa-consistency'],standard:['xfa-standard','xfa-consistency']},
  tradeify:{select:['select-flex','select-daily']}
};
function cpfScFinances(f,p){
  var Fi=f.finances||[], L=Fi.filter(function(q){return q.id===p.id}), m=CPF_SC_LIEN[f.id]&&CPF_SC_LIEN[f.id][p.id];
  if(!L.length&&m)L=Fi.filter(function(q){return m.indexOf(q.id)>=0});
  return L.length?L:Fi;
}
// les règles du financé à la même taille (sinon la plus proche), en moyenne
function cpfScFinTaille(f,p,t){
  var T=[];cpfScFinances(f,p).forEach(function(q){(q.tailles||[]).forEach(function(x){T.push(x)})});
  if(!T.length)return null;
  var e=function(x){return Math.abs(Math.log((+x.t||t)/t))}, b=T.reduce(function(a,x){return e(x)<e(a)?x:a});
  var S=T.filter(function(x){return +x.t===+b.t}).map(cpfScFin);
  return S.reduce(function(a,x){return a+x},0)/S.length;
}
function cpfScEval(p,l){
  // l'objectif (toutes les étapes) rapporté au drawdown : 1× → 10, 1,5× → 5, 2× → 0 ; un compte direct n'en a pas
  var obj=(+l.objectif||0)+(+l.objectif2||0)+(+l.objectif3||0);
  var o=p.type==='direct'||!obj?10:cpfScBorne(10-(obj/l.dd-1)*10,0,10);
  // la perte max du jour : aucune → 10, la moitié du drawdown → 5
  var d=l.dll==null||l.dll===''?10:cpfScBorne(10*(+l.dll)/l.dd,0,10);
  return .35*o+.25*cpfScDD(l.ddType)+.2*d+.2*cpfScConst(l.constance);
}
function cpfScConf(f){
  var T=f.trust||{}, n=T.note!=null&&T.note!==''?+T.note:null, a=+T.avis||0;
  if(n!=null&&!a)a=100;
  var nb=n==null?(a?4:3.5):(a*n+300*4)/(a+300);
  return cpfScBorne((nb-3)/2*10,0,10);
}
// Le calcul d'une taille : {s, prix, regles, conf}, ou null sans prix ni drawdown.
function cpfScoreCalc(f,p,l){
  var t=cpfTotal(l);
  if(t==null||!(+l.dd>0))return null;
  var prix=cpfScBorne(10*Math.log(300/Math.max(.01,t/l.dd*1000))/Math.log(300/40),0,10);
  var ev=cpfScEval(p,l), fi=cpfScFinTaille(f,p,+l.t||50000), regles=fi==null?ev:.55*ev+.45*fi, conf=cpfScConf(f);
  return {s:.35*prix+.35*regles+.3*conf,prix:prix,regles:regles,conf:conf};
}
// Gardé par taille (le comparateur le lit à chaque carte, filtre et tri) ; recalculé le lendemain (une promo finit).
var CPF_SC_CACHE=typeof WeakMap==='function'?new WeakMap():null;
function cpfScoreDe(f,p,l){
  if(!f||!p||!l)return null;
  var j=cpfAujourdhui(), c=CPF_SC_CACHE&&CPF_SC_CACHE.get(l);
  if(c&&c.f===f&&c.p===p&&c.j===j)return c.v;
  var v=cpfScoreCalc(f,p,l);
  if(CPF_SC_CACHE)CPF_SC_CACHE.set(l,{f:f,p:p,j:j,v:v});
  return v;
}
// Le score précis d'une offre (null pour une offre financée : le score est celui des évaluations).
function cpfScore(o){
  if(!o||!o.f||(o.f.evals||[]).indexOf(o.p)<0)return null;
  var v=cpfScoreDe(o.f,o.p,o.l);return v?v.s:null;
}
function cpfScoreDetail(o){return o&&o.f&&(o.f.evals||[]).indexOf(o.p)>=0?cpfScoreDe(o.f,o.p,o.l):null}
// Une formule : la moyenne de ses tailles ; une firme : la moyenne de ses formules.
function cpfScoreFormule(f,p){
  var S=((p&&p.tailles)||[]).map(function(l){var v=cpfScoreDe(f,p,l);return v?v.s:null}).filter(function(x){return x!=null});
  return S.length?S.reduce(function(a,b){return a+b},0)/S.length:null;
}
function cpfScoreFirme(f){
  var S=((f&&f.evals)||[]).map(function(p){return cpfScoreFormule(f,p)}).filter(function(x){return x!=null});
  return S.length?S.reduce(function(a,b){return a+b},0)/S.length:null;
}
/* Le classement par score Minotor (le tri par défaut des évaluations) : du meilleur score au moins bon. Entre les offres au
   même chiffre entier (celui de l'anneau), une offre de chaque firme à son tour, et une firme déjà vue plus haut passe après
   celles qu'on n'a pas encore vues — les premières cartes ne sont jamais dix tailles d'une même firme, et un 8 ne passe
   jamais derrière un 7. */
function cpfTrierScore(L,s){
  var sc={}, b={}, rg={}, G={}, pop={}, vu={}, m=s<0?-1:1;
  L.forEach(function(o){var v=cpfScore(o);sc[o.id]=v==null?-1:v;b[o.id]=v==null?-1:Math.round(v);if(pop[o.f.id]==null)pop[o.f.id]=cpfPop(o.f);
    (G[b[o.id]]=G[b[o.id]]||{})[o.f.id]=(G[b[o.id]][o.f.id]||[]).concat([o])});
  // chiffre par chiffre, dans l'ordre du tri : le tour d'une offre chez sa firme compte ses offres déjà rangées plus haut
  Object.keys(G).map(Number).sort(function(x,y){return m*(x-y)}).forEach(function(k){
    Object.keys(G[k]).forEach(function(id){
      var O=G[k][id].slice().sort(function(x,y){return m*(sc[x.id]-sc[y.id])}), n=vu[id]||0;
      O.forEach(function(o,i){rg[o.id]=n+i});vu[id]=n+O.length;
    });
  });
  return L.slice().sort(function(a,c){
    if(b[a.id]<0||b[c.id]<0){if(b[a.id]!==b[c.id])return b[a.id]<0?1:-1}
    return m*(b[a.id]-b[c.id])||(rg[a.id]-rg[c.id])||m*(sc[a.id]-sc[c.id])||(pop[c.f.id]-pop[a.f.id])||String(a.f.nom).localeCompare(c.f.nom)||(a.l.t-c.l.t);
  });
}
/* La popularité en mot, à côté du score (la même que cpfPop : la fréquentation et les avis) : son rang chez les prop firms
   du même marché. */
function cpfPopMot(f){var x=cpfPop(f);return x>=.7?['Très connue',3]:x>=.55?['Connue',2]:['Peu connue',1]}
function cpfPopRang(f){
  var m=cpfMarcheDe(f), F=cpfFirmes().filter(function(x){return cpfMarcheDe(x)===m});
  F.sort(function(a,b){return cpfPop(b)-cpfPop(a)||String(a.nom).localeCompare(b.nom)});
  var i=F.findIndex(function(x){return x.id===f.id});
  return i<0?null:{r:i+1,n:F.length,m:cpfMarcheNom(f)};
}
function cpxPopuHTML(f,court){
  var w=cpfPopMot(f), r=cpfPopRang(f), de={'Futures':'de futures','Forex et CFD':'de forex et de CFD','Crypto':'de crypto'};
  var tip='Popularité : '+w[0].toLowerCase()+(r?' — '+r.r+(r.r===1?'re':'e')+' des '+r.n+' prop firms '+(de[r.m]||''):'')+', d’après sa fréquentation et ses avis Trustpilot';
  return '<em class="cpx-popu n'+w[1]+'" data-tip="'+esc(tip)+'"><i aria-hidden="true"><u></u><u></u><u></u></i>'+(court?'':'<span>'+w[0]+'</span>')+'</em>';
}
function cpfTrier(L,onglet){
  var t=cpf.tri[onglet], s=t.s;
  if(t.k==='pop')return cpfTrierPop(L,onglet,s);
  if(t.k==='note')return cpfTrierScore(L,s);
  var cle={
    prix:function(o){return o.total==null?1e9:o.total}, note:function(o){var n=cpfNote(o);return n==null?-1:n},
    taille:function(o){return o.l.t}, firme:function(o){return o.f.nom.toLowerCase()+' '+o.p.nom.toLowerCase()},
    activation:function(o){return Number(o.l.activation)||0},
    coh:function(o){var c=cpfCohCat(o.l.coherence);return c==='aucune'?0:c==='souple'?1:2},
    dd:function(o){return o.l.dd||0}, split:function(o){return cpfSplitNum(o.l.split)},
    news:function(o){return cpfNewsCat(o.l.news)==='ok'?0:1},
    ratio:function(o){var r=cpxRatio(o.l);return r==null?1e9:r}
  }[t.k]||function(o){return 0};
  return L.slice().sort(function(a,b){
    var x=cle(a),y=cle(b);
    if(x<y)return -s; if(x>y)return s;
    return a.l.t-b.l.t||(a.total||0)-(b.total||0);
  });
}

/* ─── Petits morceaux ─── */
function cpfLogo(f,cls){
  return '<span class="cpf-logo '+(cls||'')+'">'+(f.logo?'<img src="'+esc(f.logo)+'" alt="" loading="lazy">'
    :'<b>'+esc(String(f.nom||'?').replace(/[^A-Za-z0-9]/g,'').slice(0,2).toUpperCase())+'</b>')+'</span>';
}
function cpfPlatLogos(ids){
  return '<span class="cpf-plats">'+(ids||[]).map(function(id){
    var p=cpfPlateforme(id);
    return '<span class="cpf-plat" data-tip="'+esc(p.nom)+'">'+(p.logo?'<img src="'+esc(p.logo)+'" alt="'+esc(p.nom)+'">':'<b>'+esc(p.nom.slice(0,2))+'</b>')+'</span>';
  }).join('')+'</span>';
}
function cpfDDHTML(type,dd){
  var t=String(type||'').toUpperCase();
  return '<span class="cpf-dd"><i class="cpf-ddt dd-'+esc(t.toLowerCase())+'">'+esc(t==='TRAIL'?'TRAIL':t)+'</i>'+(dd!=null?'<b>'+cpfUSD(dd)+'</b>':'')+'</span>';
}
function cpfAnneau(n,cls,tip){
  if(n==null||n===''){return '<span class="cpf-ring vide '+(cls||'')+'" data-tip="Pas encore noté">—</span>'}
  n=Math.max(0,Math.min(10,+n));
  var c=n>=8?'haut':n>=6?'moyen':'bas', C=2*Math.PI*15, o=C*(1-n/10);
  return '<span class="cpf-ring '+c+' '+(cls||'')+'" data-tip="'+esc(tip||'Note '+n+'/10')+'"><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15" class="tr"/>'
    +'<circle cx="18" cy="18" r="15" class="fi" stroke-dasharray="'+C.toFixed(2)+'" stroke-dashoffset="'+o.toFixed(2)+'"/></svg><b>'+(n%1?n.toFixed(1):n)+'</b></span>';
}
// L'anneau d'une offre : son score Minotor en chiffre entier, et dans sa bulle ce qui le fait.
function cpxAnneau(o,cls){
  var d=cpfScoreDetail(o), r=function(x){return Math.round(x)};
  return cpfAnneau(cpfNote(o),cls,d?'Score Minotor '+r(d.s)+'/10 — prix '+r(d.prix)+', règles '+r(d.regles)+', confiance '+r(d.conf):'');
}
/* Une remise relevée sans code public (codeCache) : le code arrive plus tard. */
function cpfSansCode(l){return l&&l.codeCache?'Code à venir':'Sans code'}
function cpfCode(code,remise,l){
  if(!code)return cpfPromoActive(l)?'<span class="cpf-mu cpf-avenir">'+cpfSansCode(l)+'</span>':'<span class="cpf-mu">—</span>';
  return '<button type="button" class="cpf-code" onclick="event.stopPropagation();cpfCopier(\''+cpfJs(code)+'\')" data-tip="Copier le code'+(remise?' · '+esc(remise):'')+'">'
    +esc(code)+'<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="5" y="5" width="8" height="8" rx="1.5"/><path d="M3 10V4a1 1 0 0 1 1-1h6"/></svg></button>';
}
function cpfCopier(code){
  var ok=function(){if(typeof sfToast==='function')sfToast('Code '+code+' copié')};
  // Quelle firme ? La première dont une formule porte ce code.
  var fc=(cpfDonnees().firmes||[]).find(function(f){return (f.evals||[]).some(function(p){return (p.tailles||[]).some(function(l){return l.code===code})})});
  if(typeof cpfCompter==='function')cpfCompter('code',fc?fc.id:'_');
  try{navigator.clipboard.writeText(code).then(ok,ok)}catch(e){ok()}
}
function cpfPrixHTML(l){
  var p=cpfPrix(l), promo=cpfPromoActive(l);
  if(p==null)return '<span class="cpf-mu">—</span>';
  return '<span class="cpf-px'+(promo?' promo':'')+'"><b>'+cpfUSD(p,2)+'</b>'+(promo&&l.prix!=null?'<s>'+cpfUSD(l.prix)+'</s>':'')+'</span>';
}
function cpfActHTML(a){
  if(a==null||a==='')return '<span class="cpf-mu">—</span>';
  return Number(a)>0?'<span class="cpf-act pay">'+cpfUSD(a)+'</span>':'<span class="cpf-act free">Gratuite</span>';
}
function cpfPastille(t,cls){return '<span class="cpf-pill '+(cls||'')+'">'+esc(t)+'</span>'}

/* ─── La vue ───
   Le comparateur Minotor : un bandeau (« À la une »), des raccourcis par intention,
   une barre collante (phase, taille, recherche, tri, Affiner, cartes / liste),
   les filtres actifs en pastilles, puis les offres en cartes (ou en liste compacte).
   Le détail d'une offre et les filtres complets s'ouvrent dans un panneau latéral. */
function renderComparateur(){
  var host=document.getElementById('cpf-host'); if(!host)return;
  cpfCharger();
  cpfSwingInit();
  if(typeof cpfCompter==='function')cpfCompter('vue','comparateur');
  if(cpf.vue==='guide'&&cpfFirme(cpf.guide)){cpfPortail('');host.innerHTML=cpfGuideHTML(cpfFirme(cpf.guide));cpfGuideApres();return}
  if(cpf.vue==='guides'){cpfPortail('');host.innerHTML=cpfTeteHTML()+cpfGuidesHTML();return}
  host.innerHTML=cpfTeteHTML()+cpfListeHTML();
  cpfPortail(cpf.modal?cpfModalHTML():cpf.fiche?cpfFicheHTML():cpf.aff?cpfAffinerHTML():'');
}
/* Les fenêtres vivent au niveau du body : dans la vue, elles passeraient sous la barre
   latérale et la barre du haut. Le défilement d'un panneau survit à un nouveau rendu. */
function cpfPortail(html){
  var el=document.getElementById('cpf-portail');
  if(!el){if(!html)return;el=document.createElement('div');el.id='cpf-portail';el.className='cpf-zone';el.setAttribute('data-casse','non');document.body.appendChild(el)}
  var g=el.querySelector('[data-garde]'), y=g?g.scrollTop:0, cle=g?g.getAttribute('data-garde'):'';
  el.innerHTML=html;
  var n=el.querySelector('[data-garde]'); if(n&&n.getAttribute('data-garde')===cle)n.scrollTop=y;
  if(n&&n.onscroll)n.onscroll();
  document.documentElement.classList.toggle('cpf-bloque',!!html);
}
function cpfAller(vue,id){
  cpf.vue=vue; if(id!=null)cpf.guide=id; cpf.triPop=false; cpf.fiche=''; cpf.aff=false;
  if(vue==='guide'&&typeof cpfCompter==='function')cpfCompter('guide',cpf.guide);
  if(vue!=='liste')cpf.modal=false;
  renderComparateur(); window.scrollTo(0,0);
}
function cpfBandeau(){
  // La promo officielle qui se termine le plus tôt, dans les 21 jours, chez une firme du comparateur du mode.
  var auj=cpfAujourdhui(), best=null;
  cpfFirmes().forEach(function(f){(f.evals||[]).forEach(function(p){if(!cpfDuMode(f,p))return;(p.tailles||[]).forEach(function(l){
    if(!cpfPromoActive(l)||!l.fin)return; var d=cpfFinDate(l.fin); var j=Math.round((Date.parse(d)-Date.parse(auj))/864e5);
    if(j<=21&&(!best||d<best.d))best={d:d,j:j,f:f};
  })})});
  return best;
}
function cpfMaj(){
  var m='';cpfFirmes().forEach(function(f){if(f.majLe&&f.majLe>m)m=f.majLe});return m||cpfDonnees().releve||'';
}
function cpfTeteHTML(){
  var b=cpfBandeau(), maj=cpfMaj();
  return '<div class="cpf-top" data-casse="non">'
    +'<div class="cpf-seg" role="tablist">'
      +'<button type="button" role="tab" aria-selected="'+(cpf.vue==='liste')+'" class="'+(cpf.vue==='liste'?'on':'')+'" onclick="cpfAller(\'liste\')">Comparateur</button>'
      +'<button type="button" role="tab" aria-selected="'+(cpf.vue==='guides')+'" class="'+(cpf.vue==='guides'?'on':'')+'" onclick="cpfAller(\'guides\')">Guides</button>'
    +'</div>'
    +(b?'<button type="button" class="cpf-promo-band" onclick="cpfAller(\'guide\',\''+cpfJs(b.f.id)+'\')"><b>'+(b.j<=0?'Dernier jour':'J-'+b.j)+'</b>Fin de promo le '+esc(cpfDateCourte(b.d))+' · '+esc(b.f.nom)+'</button>':'')
    +'<span class="cpf-maj">'+(maj?'Mis à jour le '+esc(cpfDateCourte(maj)):'')+'</span>'
  +'</div>';
}

/* Petits outils de la vue */
var CPX_IC={
  budget:'<path d="M3 7h18v10H3z"/><circle cx="12" cy="12" r="2.5"/><path d="M6 10v4M18 10v4"/>',
  notes:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  sanscons:'<path d="M4 12h16M4 12l4-4M4 12l4 4"/><path d="M20 6v12"/>',
  debutant:'<path d="M12 21V11M12 11c0-4 3-7 7-7 0 4-3 7-7 7zM12 14c0-3-2.5-5.5-6-5.5 0 3.5 2.5 5.5 6 5.5z"/>',
  filtre:'<path d="M4 6h16M7 12h10M10 18h4"/>', tri:'<path d="M7 4v16M7 20l-3-3M7 20l3-3M17 20V4M17 4l-3 3M17 4l3 3"/>',
  grille:'<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  liste:'<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
  fleche:'<path d="M5 12h14M13 6l6 6-6 6"/>', plus:'<path d="M12 5v14M5 12h14"/>', ok:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  lune:'<path d="M19.5 14.6A8 8 0 0 1 9.4 4.5a8 8 0 1 0 10.1 10.1z"/>', cal:'<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M8.5 3v4M15.5 3v4"/>',
  x:'<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>'
};
function cpxIc(k,cls){return '<svg class="cpx-ic '+(cls||'')+'" viewBox="0 0 24 24" aria-hidden="true">'+(CPX_IC[k]||'')+'</svg>'}
function cpxRe(){cpf.nb=24;renderComparateur()}
function cpxRemise(l){var p=cpfPrix(l);return cpfPromoActive(l)&&l.prix&&p!=null?Math.round((1-p/l.prix)*100):0}
function cpxRatio(l){return l.dd&&l.objectif?l.objectif/l.dd:null}
function cpxNb(n){return (Math.round(n*10)/10).toLocaleString('fr-FR')}
/* La lecture Minotor d'une offre : l'objectif rapporté au drawdown, et le coût du drawdown — le prix tout compris pour 1 000 $
   de drawdown, dit comme un coût (demande de l'utilisateur, 30 octobre 2026 : « pour 1 000 $ de drawdown » se lisait comme un
   calcul de drawdown, et sur un compte à 1 000 $ de drawdown il répète le prix). */
function cpxLectureHTML(o,grand){
  var l=o.l, r=cpxRatio(l), cout=l.dd&&o.total!=null?o.total/l.dd*1000:null;
  if(!r&&cout==null)return '';
  var niv=r==null?'':r<=1.25?'facile':r<=1.6?'moyen':'dur', w=r==null?0:Math.max(8,Math.min(100,(r-.5)/2.5*100));
  return '<div class="cpx-lec'+(grand?' grand':'')+'">'
    +(r!=null?'<div class="cpx-lec-r"><span>Objectif <b>'+cpxNb(r)+'×</b> le drawdown</span><i class="cpx-lec-j '+niv+'" aria-hidden="true"><u style="width:'+w.toFixed(0)+'%"></u></i></div>':'')
    +(cout!=null?'<div class="cpx-lec-c" data-tip="Le prix tout compris, activation incluse, divisé par le drawdown. Ça sert à comparer des comptes de tailles différentes : plus c’est bas, moins le drawdown te coûte cher.">Coût du drawdown : <b>'+cpfUSD(cout,cout<100?2:0)+'</b> les 1 000 $</div>':'')
  +'</div>';
}

function cpfListeHTML(){
  cpfSwingInit();
  var on=cpf.onglet, tout=cpfOffres(on), base=cpfBase(tout), L=cpfTrier(cpfFiltrer(tout,on),on);
  var nb=Math.min(L.length,cpf.nb||24), liste=cpf.vueL==='liste';
  return '<div class="cpx'+(cpf.swing?' cpx-mode-sw':'')+'" data-casse="non">'
    +cpxHeroHTML(on,base)
    +(on==='eval'?cpxIntentsHTML(tout):'')
    +cpxBarHTML(on,base,L)
    +(cpf.swing?cpxSwingHTML(on,tout):'')
    +cpxActifsHTML(on,L)
    +(L.length
      ?(liste?'<div class="cpx-liste cpx-'+on+'" role="list">'+cpxLigneTete(on)+L.slice(0,nb).map(function(o,i){return cpxLigne(o,on,i+1)}).join('')+'</div>'
        :'<div class="cpx-grille" role="list">'+L.slice(0,nb).map(function(o,i){return cpxCarte(o,on,i+1)}).join('')+'</div>')
       +(nb<L.length?'<div class="cpx-plus"><button type="button" onclick="cpf.nb=(cpf.nb||24)+24;renderComparateur()">Afficher '+Math.min(24,L.length-nb)+' comptes de plus<i>'+nb+' / '+L.length+'</i></button></div>':'')
      :(cpf.swing?'<div class="cpx-vide"><b>Aucun compte ne garde la nuit avec ces filtres.</b><span>Retire un filtre, ou montre tous les marchés'+(cpf.swingWe?' et la nuit seule':'')+'.</span><button type="button" class="cpf-btn ghost" onclick="cpfReset()">Tout afficher</button></div>'
        :'<div class="cpx-vide"><b>Aucun compte ne correspond.</b><span>Retire un filtre ou deux pour élargir la recherche.</span><button type="button" class="cpf-btn ghost" onclick="cpfReset()">Tout afficher</button></div>'))
    +(L.length?'<p class="cpf-pied">Prix publics des firmes, codes officiels uniquement · à vérifier sur le site de la firme avant d’acheter</p>':'')
    +(cpf.sel.length?cpfSelBarHTML():'')
  +'</div>';
}
// Les offres que montre le comparateur avant les filtres du trader : le marché choisi (futures, forex et CFD, crypto) et, en
// mode Swing, la nuit seule ou la nuit et le week-end.
function cpfBase(tout){
  return tout.filter(function(o){return (!cpf.swing||cpfSwingPasse(o))&&(!cpf.marche||cpf.marche===cpfMarcheDe(o.f))});
}
/* Le marché, en sélecteur segmenté : Tout, puis ceux qui ont des offres dans le comparateur du mode. Rien quand il n'y en a qu'un
   (un Firestore d'avant le forex : les futures seuls). */
function cpxMarcheSegHTML(tout,cls){
  var M=cpfMarchesDe(tout);if(M.length<2)return '';
  var segM=function(v,lib){var o=(cpf.marche||'')===v;return '<button type="button" role="radio" aria-checked="'+o+'" tabindex="'+(o?0:-1)+'" class="'+(o?'on':'')+'" data-v="'+v+'" onclick="cpfMarche(\''+v+'\')">'+lib+'</button>'};
  return '<div class="cpx-sw-seg cpx-sw-mk'+(cls?' '+cls:'')+'" role="radiogroup" aria-label="Le marché" onkeydown="cpxSwMkTouche(event)">'+segM('','Tout')
    +M.map(function(m){return segM(m,(CPF_MARCHES.find(function(x){return x[0]===m})||[m,m])[1])}).join('')+'</div>';
}
// « de futures », « de forex et de CFD », « de crypto », ou les trois sur « Tout »
function cpxMarcheDit(base){
  var m=cpf.marche;if(m)return {futures:'de futures',forex:'de forex et de CFD',crypto:'de crypto'}[m]||'';
  var M=cpfMarchesDe(base);return M.length>1?'('+M.map(function(x){return {futures:'futures',forex:'forex et CFD',crypto:'crypto'}[x]}).join(', ')+')':M.length?{futures:'de futures',forex:'de forex et de CFD',crypto:'de crypto'}[M[0]]:'';
}
/* Le bandeau : le titre et, en évaluation, trois offres à la une ; en financé, trois repères. */
function cpxHeroHTML(on,base){
  var nF=cpfFirmes().length, cote='';
  if(on==='eval'){
    // À la une : le n°1 du classement (le meilleur score Minotor), puis le moins cher et la plus forte remise chez les dix prop
    // firms les plus populaires (jamais une firme que personne ne connaît parce qu'elle vend un petit compte à 40 $).
    var px=base.filter(function(o){return o.total!=null}), top=cpfPopTop(px,10), connus=px.filter(function(o){return top[o.f.id]});
    var pop=cpfTrierScore(px,-1)[0];
    var cher=connus.slice().sort(function(a,b){return a.total-b.total})[0];
    var rem=connus.slice().sort(function(a,b){return cpxRemise(b.l)-cpxRemise(a.l)||a.total-b.total})[0];
    var une=function(o,lib,val,tip){if(!o)return '';
      return '<button type="button" class="cpx-une-c" onclick="cpxFiche(\''+cpfJs(o.id)+'\')"><span class="cpx-une-l"'+(tip?' data-tip="'+esc(tip)+'"':'')+'>'+lib+'</span>'
        +'<span class="cpx-une-m">'+cpfLogo(o.f,'sm')+'<span><b>'+esc(o.p.nom)+' · '+cpfK(o.l.t)+'</b><small>'+esc(o.f.nom)+'</small></span></span><strong>'+val+'</strong></button>'};
    cote='<div class="cpx-une">'
      +une(pop,'Le meilleur score',pop&&cpfNote(pop)!=null?cpfNote(pop)+'<small>/10</small>':'','Le n° 1 du classement : le meilleur score Minotor (35 % le prix, 35 % les règles, 30 % la confiance)')
      +une(cher&&cher!==pop?cher:null,'Le moins cher',cpfUSD(cher&&cher.total,2),'Le compte le moins cher chez les dix prop firms les plus populaires')
      +(rem&&cpxRemise(rem.l)>0?une(rem,'La plus forte remise','−'+cpxRemise(rem.l)+' %','La plus forte remise chez les dix prop firms les plus populaires'):'')
    +'</div>';
  }else{
    var n=function(t){return base.filter(t).length};
    var tuile=function(v,l){return '<div class="cpx-une-c stat"><strong>'+v+'</strong><span class="cpx-une-l">'+l+'</span></div>'};
    cote='<div class="cpx-une">'
      +tuile(n(function(o){return cpfSplitNum(o.l.split)>=90}),'comptes à 90 % de profit split ou plus')
      +tuile(n(function(o){return cpfCohCat(o.l.coherence)==='aucune'}),'sans règle de cohérence')
      +tuile(n(function(o){return cpfNewsCat(o.l.news)==='ok'}),'où les news sont autorisées')
    +'</div>';
  }
  if(cpf.swing){
    var nFs=cpfUniq(base.map(function(o){return o.f.id})).length, nWe=base.filter(function(o){var s=cpfSwing(o.p);return s&&s.weekend}).length;
    return '<div class="cpx-hero sw"><div class="cpx-hero-t"><span class="cpx-eye">Comparateur Minotor · swing</span>'
      +'<h1>'+(on==='fin'?'Financé, et ta position <em>passe la nuit</em>.':'Garde ta position <em>la nuit</em>.')+'</h1>'
      +'<p>'+base.length+' compte'+(base.length>1?'s':'')+' '+(on==='fin'?'financé'+(base.length>1?'s':''):'d’évaluation')+' chez '+nFs+' prop firm'+(nFs>1?'s':'')+(base.length>1?' gardent':' garde')+' ta position d’un jour à l’autre'
        +(cpf.swingWe?', week-end compris.':nWe&&nWe<base.length?' ; '+nWe+' aussi le week-end.':nWe?', week-end compris.':'.')+'</p></div>'+(base.length?cote:'')+'</div>';
  }
  nF=cpfUniq(base.map(function(o){return o.f.id})).length;
  return '<div class="cpx-hero"><div class="cpx-hero-t"><span class="cpx-eye">Comparateur Minotor · scalping</span>'
    +'<h1>'+(on==='fin'?'Ce qui t’attend une fois <em>financé</em>.':'Trouve le compte qui te <em>ressemble</em>.')+'</h1>'
    +'<p>'+base.length+' comptes '+(on==='fin'?'financés':'d’évaluation')+' chez '+nF+' prop firms '+cpxMarcheDit(base)+', lus et mis à plat par Minotor.</p>'
    +cpxMarcheSegHTML(cpfOffres(on),'cpx-mk-sc')+'</div>'+cote+'</div>';
}
/* Les raccourcis : ce que le trader cherche, pas des filtres. */
var CPX_INTENTS={budget:['Petit budget','Tout compris sous 100 $'],notes:['Les mieux notés','Score Minotor de 8/10 et plus'],
  sanscons:['Sans constance','Aucune règle de régularité'],debutant:['Pour débuter','EOD, sans constance ni activation']};
function cpxIntentsHTML(base){
  var bp=cpfFiltrer(base,'eval','preset');
  return '<div class="cpx-int">'+CPF_PRESETS.map(function(p){
    var t=CPX_INTENTS[p.k]||[p.l,''], n=bp.filter(p.t).length, on=cpf.preset===p.k;
    return '<button type="button" class="cpx-int-c'+(on?' on':'')+'" aria-pressed="'+on+'" onclick="cpfPreset(\''+p.k+'\')">'+cpxIc(p.k)
      +'<span><b>'+esc(t[0])+'</b><small>'+esc(t[1])+'</small></span><i>'+n+'</i></button>';
  }).join('')+'</div>';
}
/* Le bandeau du comparateur Swing : le marché (tous, les futures, le forex et les CFD) et ce que tu gardes (la nuit seule, ou la
   nuit et le week-end), deux sélecteurs segmentés ; les prop firms qui gardent la nuit et leurs formules, rangées par marché ;
   puis celles qui ferment tout chaque soir, à leur heure (repliées). Pas de croix : ce comparateur est celui du mode Swing. */
function cpxSwingHTML(on,tout){
  var sw=cpfBase(tout), parF={}, ordre=[];
  sw.forEach(function(o){if(!parF[o.f.id]){parF[o.f.id]={f:o.f,p:[]};ordre.push(o.f.id)}if(parF[o.f.id].p.indexOf(o.p)<0)parF[o.f.id].p.push(o.p)});
  ordre.sort(function(a,b){return cpfPop(parF[b].f)-cpfPop(parF[a].f)||String(parF[a].f.nom).localeCompare(parF[b].f.nom)});
  var seg=function(v,lib){var o=cpf.swingWe===v;return '<button type="button" role="radio" aria-checked="'+o+'" tabindex="'+(o?0:-1)+'" class="'+(o?'on':'')+'" onclick="cpfSwingWe('+v+')">'+lib+'</button>'};
  var bouton=function(id){var x=parF[id];
    return '<button type="button" class="cpx-sw-fi" role="listitem" onclick="cpfAller(\'guide\',\''+cpfJs(id)+'\')" data-tip="'+esc('Le guide '+x.f.nom+(x.f.swingNote?' · '+x.f.swingNote:''))+'">'+cpfLogo(x.f,'xs')
      +'<span><b>'+esc(x.f.nom)+'</b><small>'+esc(x.p.map(function(p){return p.nom}).join(' · '))+'</small></span></button>'};
  var groupe=function(L,lib){return L.length?'<div class="cpx-sw-g"><span class="cpx-sw-gl">'+lib+'<i>'+L.length+'</i></span><div class="cpx-sw-f" role="list" aria-label="'+esc(lib)+'">'+L.map(bouton).join('')+'</div></div>':''};
  var firmes=CPF_MARCHES.map(function(m){return groupe(ordre.filter(function(id){return cpfMarcheDe(parF[id].f)===m[0]}),m[1])}).join('');
  // Celles qui n'y sont pas, du marché choisi : elles ferment tout chaque soir, ou le week-end (la nuit seule).
  var duMarche=cpfFirmes().filter(function(f){return !parF[f.id]&&(!cpf.marche||cpf.marche===cpfMarcheDe(f))})
    .sort(function(a,b){return cpfPop(b)-cpfPop(a)||String(a.nom).localeCompare(b.nom)});
  var nuitDe=function(f){return ((on==='fin'?f.finances:f.evals)||[]).some(function(p){var s=cpfSwing(p);return s&&s.nuit})};
  var nuitSeule=cpf.swingWe?duMarche.filter(nuitDe):[], autres=duMarche.filter(function(f){return !nuitDe(f)});
  var ligne=function(f,txt,ven){var h=cpfFlat(f);
    return '<li'+(f.swingNote?' data-tip="'+esc(f.swingNote)+'"':'')+'>'+cpfLogo(f,'xs')+'<span class="cpx-sw-an"><b>'+esc(f.nom)+'</b>'+(txt?'<small>'+esc(txt)+'</small>':'')+'</span>'
      +(h?'<span class="cpx-sw-ah" data-tip="'+esc('À plat à '+h.ny+' à New York'+(ven?', le vendredi':''))+'"><b>'+h.paris+'</b><small>'+(ven?'le vendredi':'à plat')+'</small></span>':'<span class="cpx-sw-ah"><small>à la clôture</small></span>')+'</li>'};
  var nA=autres.length+nuitSeule.length, nSc=autres.filter(function(f){return cpfFirmeDuMode(f,'scalping')}).length;
  var dansSc=!nSc?'':nSc===nA?(nA>1?' Elles sont':' Elle est')+' dans le comparateur du mode Scalping.':' Celles qui ferment chaque soir sont dans le comparateur du mode Scalping.';
  return '<section class="cpx-sw" aria-label="Le comparateur Swing">'
    +'<div class="cpx-sw-h"><i class="cpx-sw-i" aria-hidden="true">'+cpxIc('lune')+'</i>'
      +'<div class="cpx-sw-t"><b>Le comparateur Swing</b>'
        +'<span>'+(cpf.swingWe?'Seulement les comptes qui gardent ta position la nuit et le week-end.':'Seulement les comptes qui gardent ta position la nuit.')+'</span></div>'
      +cpxMarcheSegHTML(tout)
      +'<div class="cpx-sw-seg cpx-sw-we" role="radiogroup" aria-label="Ce que tu gardes" onkeydown="cpxSwSegTouche(event)">'+seg(false,'La nuit')+seg(true,'Nuit et week-end')+'</div></div>'
    +(firmes?'<div class="cpx-sw-gs">'+firmes+'</div>':'<p class="cpx-sw-0">Aucune prop firm ne garde la nuit '+(cpf.swingWe?'et le week-end ':'')+'avec ces réglages.</p>')
    +(nA?'<button type="button" class="cpx-sw-ab" aria-expanded="'+!!cpf.swingAutres+'" aria-controls="cpx-sw-al" onclick="cpf.swingAutres=!cpf.swingAutres;renderComparateur()">'
        +'<span>'+(nA>1?'Les '+nA+' autres prop firms ':'L’autre prop firm ')+(nuitSeule.length&&!autres.length?(nA>1?'gardent':'garde')+' la nuit, pas le week-end':nuitSeule.length?(nA>1?'ferment':'ferme')+' le week-end, ou chaque soir':(nA>1?'ferment':'ferme')+' tout chaque soir')+'</span>'+cpxIc('fleche')+'</button>'
      +'<ul class="cpx-sw-al" id="cpx-sw-al"'+(cpf.swingAutres?'':' hidden')+'>'
        +nuitSeule.map(function(f){var p=((on==='fin'?f.finances:f.evals)||[]).find(function(x){var s=cpfSwing(x);return s&&s.nuit});return ligne(f,(p?p.nom+' : ':'')+'la nuit, jamais le week-end'+(p&&p.swing.limite?' ('+p.swing.limite+')':''),true)}).join('')
        +autres.map(function(f){return ligne(f,cpfSwingExc(f))}).join('')
      +'</ul><p class="cpx-sw-n"'+(cpf.swingAutres?'':' hidden')+'>Heure de Paris, aujourd’hui. Une position encore ouverte à cette heure-là fait perdre le compte (ou est fermée d’office), selon la firme.'+dansSc+'</p>':'')
  +'</section>';
}
// L'exception d'une firme qui ferme tout chaque soir : son live, qui garde la nuit (Alpha Prime, l'ancien Live de Tradeify).
function cpfSwingExc(f){var P=String(f&&f.swingNote||'').split(/\.\s+|\s;\s/);for(var i=0;i<P.length;i++)if(/permis|permet/i.test(P[i]))return P[i].replace(/\.$/,'').trim();return ''}
function cpxSwMkTouche(e){
  var V=[].map.call(document.querySelectorAll('#cpf-host .cpx-sw-mk button'),function(b){return b.dataset.v||''});if(!V.length)V=['','futures','forex','crypto'];
  var i=V.indexOf(cpf.marche||'');
  var k={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:V.length-1}[e.key];if(k==null)return;
  e.preventDefault();cpfMarche(V[Math.max(0,Math.min(V.length-1,k))]);
  setTimeout(function(){var b=document.querySelector('#cpf-host .cpx-sw-mk button.on');if(b)b.focus()},0);
}
function cpxSwSegTouche(e){
  if(['ArrowLeft','ArrowRight','Home','End'].indexOf(e.key)<0)return;
  e.preventDefault();var we=e.key==='ArrowRight'||e.key==='End';
  cpfSwingWe(we);
  setTimeout(function(){var b=document.querySelector('#cpf-host .cpx-sw-we button.on');if(b)b.focus()},0);
}
var CPX_TRIS={eval:[['note','Score Minotor','Score'],['pop','Popularité'],['prix','Prix'],['taille','Taille'],['firme','Prop firm'],['activation','Activation'],['ratio','Objectif / drawdown']],
  fin:[['pop','Popularité'],['firme','Prop firm'],['taille','Taille'],['split','Profit split'],['coh','Cohérence'],['dd','Drawdown'],['news','News']]};
function cpxBarHTML(on,base,L){
  // le bouton dit le nom court d'un tri quand il en a un (« Score » pour « Score Minotor » : la barre tient sur une ligne)
  var f=cpf.f[on]||{}, ta=f.tailles||[], t=cpf.tri[on], tri=CPX_TRIS[on], te=tri.find(function(x){return x[0]===t.k})||tri[0], tl=te[1], tc=te[2]||tl;
  var tailles=cpxRailTailles(base,ta);
  var nAff=0;cpfDefs(on).forEach(function(d){var v=f[d.k];if(Array.isArray(v)?v.length:v)nAff++});if(on==='eval'&&parseFloat(cpf.prixMax)>0)nAff++;
  return '<div class="cpx-bar">'
    +'<div class="cpf-tabs cpx-seg" role="tablist" aria-label="Phase">'
      +'<button type="button" role="tab" class="'+(on==='eval'?'on':'')+'" aria-selected="'+(on==='eval')+'" onclick="cpfOnglet(\'eval\')">Évaluation</button>'
      +'<button type="button" role="tab" class="'+(on==='fin'?'on':'')+'" aria-selected="'+(on==='fin')+'" onclick="cpfOnglet(\'fin\')">Financé</button></div>'
    +'<div class="cpx-tailles" role="group" aria-label="Taille du compte">'
      +'<button type="button" class="'+(ta.length?'':'on')+'" onclick="cpxTaille(0)">Toutes</button>'
      +tailles.map(function(x){var o=ta.some(function(y){return +y===x});return '<button type="button" class="'+(o?'on':'')+'" onclick="cpxTaille('+x+')">'+cpfK(x)+'</button>'}).join('')
    +'</div>'
    +'<label class="cpf-search cpx-q"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5 14 14"/></svg><input type="text" enterkeyhint="search" autocomplete="off" spellcheck="false" placeholder="Une firme…" value="'+esc(cpf.q)+'" oninput="cpfChercher(this.value)" aria-label="Chercher une firme ou une formule"></label>'
    +'<div class="cpx-tri'+(cpf.triPop?' open':'')+'"><button type="button" class="cpx-b" aria-expanded="'+!!cpf.triPop+'"'+(tc!==tl?' aria-label="Trier : '+esc(cpxTriMin(tl))+'"':'')+' onclick="cpxTriPop(event)">'+cpxIc('tri')+'<span>'+esc(tc)+'</span><i>'+(t.s>0?'↑':'↓')+'</i></button>'
      +(cpf.triPop?'<div class="cpx-pop" role="menu" onclick="event.stopPropagation()">'+tri.map(function(x){
        var s=t.k===x[0];return '<button type="button" role="menuitem" class="'+(s?'on':'')+'" onclick="cpfTri(\''+x[0]+'\')">'+esc(x[1])+(s?'<i>'+(t.s>0?'croissant':'décroissant')+'</i>':'')+'</button>'}).join('')+'</div>':'')
    +'</div>'
    +'<button type="button" class="cpx-b'+(nAff?' on':'')+'" onclick="cpxAffiner(true)">'+cpxIc('filtre')+'<span>Affiner</span>'+(nAff?'<i class="n">'+nAff+'</i>':'')+'</button>'
    +'<div class="cpx-vues" role="group" aria-label="Affichage">'
      +'<button type="button" class="'+(cpf.vueL!=='liste'?'on':'')+'" aria-pressed="'+(cpf.vueL!=='liste')+'" onclick="cpf.vueL=\'cartes\';renderComparateur()" data-tip="Cartes">'+cpxIc('grille')+'</button>'
      +'<button type="button" class="'+(cpf.vueL==='liste'?'on':'')+'" aria-pressed="'+(cpf.vueL==='liste')+'" onclick="cpf.vueL=\'liste\';renderComparateur()" data-tip="Liste">'+cpxIc('liste')+'</button></div>'
  +'</div>';
}
/* Les filtres actifs, chacun retirable d'un clic. */
function cpxActifsHTML(on,L){
  var f=cpf.f[on]||{}, P=[];
  cpfDefs(on).forEach(function(d){
    var v=f[d.k]; if(!(Array.isArray(v)?v.length:v))return;
    (Array.isArray(v)?v:[v]).forEach(function(x){
      var o=d.o.find(function(y){return String(y[0])===String(x)});
      P.push('<button type="button" class="cpx-act" onclick="cpfFiltre(\''+d.k+'\',\''+cpfJs(x)+'\')"><span>'+esc(d.l)+'</span>'+esc(o?o[1]:x)+'<i aria-hidden="true">×</i></button>');
    });
  });
  if(on==='eval'&&cpf.preset){var p=CPX_INTENTS[cpf.preset];P.unshift('<button type="button" class="cpx-act or" onclick="cpfPreset(\''+cpf.preset+'\')">'+esc(p?p[0]:cpf.preset)+'<i aria-hidden="true">×</i></button>')}
  if(on==='eval'&&parseFloat(cpf.prixMax)>0)P.push('<button type="button" class="cpx-act" onclick="cpfPrixMax(\'\')"><span>Prix max</span>'+cpfUSD(+cpf.prixMax)+'<i aria-hidden="true">×</i></button>');
  if(cpf.q.trim())P.push('<button type="button" class="cpx-act" onclick="cpf.q=\'\';cpxRe()"><span>Recherche</span>« '+esc(cpf.q.trim())+' »<i aria-hidden="true">×</i></button>');
  var t=cpf.tri[on], tl=(CPX_TRIS[on].find(function(x){return x[0]===t.k})||['',''])[1];
  // (plus d'interrupteur « Mode swing » : le comparateur suit le mode du tableau de bord, la bascule de la barre du haut)
  return '<div class="cpx-actifs"><span class="cpx-n"><b>'+L.length+'</b> compte'+(L.length>1?'s':'')+'<small> · classés par '+esc(cpxTriMin(tl))+'</small></span>'
    +P.join('')+(P.length>1?'<button type="button" class="cpx-eff" onclick="cpfReset()">Tout effacer</button>':'')+'</div>';
}

/* ─── Une offre en carte ─── */
/* Le rang d'une offre dans le classement du tri choisi : une médaille ronde, frappée d'or,
   d'argent ou de bronze sur le podium, de verre sombre ensuite. */
// « Score Minotor » → « score Minotor » (le nom d'un tri dans une phrase)
function cpxTriMin(t){t=String(t||'');return t.charAt(0).toLowerCase()+t.slice(1)}
function cpxRangHTML(r,on){
  if(!r)return '';
  var t=cpf.tri[on], tl=cpxTriMin((CPX_TRIS[on].find(function(x){return x[0]===t.k})||['',''])[1]);
  return '<span class="cpx-rang'+(r<=3?' p'+r:'')+(r>99?' long':'')+'" data-tip="'+r+(r===1?'er':'e')+' au classement par '+esc(tl)+'"><b>'+r+'</b></span>';
}
function cpxCarte(o,on,rang){
  var l=o.l, f=o.f, idx=cpf.sel.indexOf(o.id), id=cpfJs(o.id);
  var h='<div class="cpx-c'+(idx>=0?' sel':'')+(rang&&rang<=3?' podium':'')+'" role="listitem">'+cpxRangHTML(rang,on)+'<div class="cpx-c-in" tabindex="0" role="button" aria-label="'+esc(o.p.nom+' '+cpfK(l.t)+' chez '+f.nom)+'" onclick="cpxFiche(\''+id+'\')" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();cpxFiche(\''+id+'\')}">'
    +'<div class="cpx-c-h">'+cpfLogo(f,'md')+'<span class="cpx-c-n"><b><span class="cpx-nm">'+esc(o.p.nom)+'</span>'+cpfPastillesFormule(o.p)+'</b><small>'+esc(f.nom)+cpfDrapeau(f.pays)+cpxMarcheMot(f)+'</small>'+cpxPopuHTML(f)+'</span>'
      +(on==='eval'?cpxAnneau(o):'')+'</div>';
  if(on==='fin'){
    var coh=cpfCohCat(l.coherence), nw=cpfNewsCat(l.news);
    h+='<div class="cpx-c-p"><span class="cpx-t">'+cpfK(l.t)+'</span><div class="cpx-px"><b>'+esc(cpfSplitPastille(l.split)||'—')+'</b><small>profit split</small></div></div>'
      +'<div class="cpx-c-s"><div><span>Drawdown</span><b>'+(l.dd!=null?cpfUSD(l.dd):'—')+'</b><i class="cpf-ddt dd-'+esc(String(l.ddType||'').toLowerCase())+'">'+esc(l.ddType||'')+'</i></div>'
        +'<div><span>Cohérence</span><b class="'+(coh==='aucune'?'v':coh==='stricte'?'r':'')+'">'+esc(cpfCohCourt(l.coherence))+'</b></div>'
        +'<div><span>News</span><b class="'+(nw==='ok'?'v':'r')+'">'+(nw==='ok'?'Autorisées':'Restreintes')+'</b></div></div>'
      +'<p class="cpx-c-f">'+cpxIc('fleche','mini')+esc(l.frequence||'Fréquence non renseignée')+'</p>'
      +(cpf.swing?cpxSwLigneHTML(o):'')
    +'</div><div class="cpx-c-a">'+(l.cap?'<span class="cpx-cap">'+esc(l.cap)+'</span>':'<span></span>')
      +'<button type="button" class="cpx-lien" onclick="cpfAller(\'guide\',\''+cpfJs(f.id)+'\')">Le guide '+cpxIc('fleche')+'</button></div></div>';
    return h;
  }
  var px=cpfPrix(l), rem=cpxRemise(l), act=Number(l.activation)>0;
  h+='<div class="cpx-c-p"><span class="cpx-t">'+cpfK(l.t)+'</span><div class="cpx-px"><b>'+(px!=null?cpfUSD(px,2):'—')+'</b>'
      +(cpfPromoActive(l)&&l.prix!=null?'<s>'+cpfUSD(l.prix)+'</s>':'')+(rem>0?'<em>−'+rem+' %</em>':'')+'</div></div>'
    +'<div class="cpx-c-s"><div><span>Objectif</span><b>'+(l.objectif!=null?cpfUSD(l.objectif):'—')+'</b>'+cpfObjSuite(l)+'</div>'
      +'<div><span>Drawdown</span><b>'+(l.dd!=null?cpfUSD(l.dd):'—')+'</b><i class="cpf-ddt dd-'+esc(String(l.ddType||'').toLowerCase())+'">'+esc(l.ddType||'')+'</i></div>'
      +'<div><span>Activation</span><b class="'+(act?'':'v')+'">'+(act?cpfUSD(l.activation):'Gratuite')+'</b></div></div>'
    +cpxLectureHTML(o)
    +(cpf.swing?cpxSwLigneHTML(o):'')
  +'</div><div class="cpx-c-a">'+cpfCode(cpfPromoActive(l)?l.code:'',l.remise,l)
    +'<button type="button" class="cpx-cmp'+(idx>=0?' on':'')+'" aria-pressed="'+(idx>=0)+'" onclick="cpxSel(\''+id+'\')">'+(idx>=0?'<i>'+'ABCD'[idx]+'</i>Comparé':cpxIc('plus')+'Comparer')+'</button></div></div>';
  return h;
}
/* La nuit et le week-end d'une offre : sur sa carte (en mode swing), dans sa fiche (toujours). */
function cpxSwLigneHTML(o){
  var s=cpfSwing(o.p);if(!s)return '';
  var e=function(ok,ic,lib){return '<span class="'+(ok?'ok':'non')+'">'+cpxIc(ic)+'<span>'+lib+'</span>'+cpxIc(ok?'ok':'x','etat')+'</span>'};
  return '<div class="cpx-c-sw">'+e(s.nuit,'lune','La nuit')+e(s.weekend,'cal','Le week-end')+(s.limite?'<small>'+esc(s.limite)+'</small>':'')+'</div>';
}
function cpxSwFicheHTML(o){
  var s=cpfSwing(o.p), f=o.f, h=cpfFlat(f), src=cpfUrl((s&&s.src)||f.swingSrc);
  var lien=src?'<a class="cpx-dr-src" href="'+esc(src)+'" target="_blank" rel="noopener">La règle officielle ↗</a>':'';
  if(s)return '<div class="cpx-kvs">'+cpfKV('La nuit',s.nuit?'Permise':'Non : à plat chaque soir')+cpfKV('Le week-end',s.weekend?'Permis':'Non : tout se ferme le vendredi')
      +(s.limite?cpfKV('Taille la nuit',s.limite):'')+(!s.weekend&&h?cpfKV('Le vendredi, à plat à',h.paris+' (Paris)'):'')+'</div>'
    +(s.note?'<p class="cpx-dr-n">'+esc(s.note)+'</p>':'')+lien;
  return '<div class="cpx-kvs">'+cpfKV('La nuit','Non : tout se ferme chaque soir')+cpfKV('À plat à',h?h.paris+' à Paris · '+h.ny+' à New York':'la clôture du marché')+'</div>'
    +(f.swingNote?'<p class="cpx-dr-n">'+esc(f.swingNote)+'</p>':'')+lien;
}
// Dans le comparateur Scalping, la fiche dit l'heure où tout se ferme : la nuit ne compte pas pour un scalper.
function cpxClotureFicheHTML(o){
  var h=cpfFlat(o.f), s=cpfSwing(o.p), heure=h?h.paris+' à Paris · '+h.ny+' à New York':'';
  // la nuit sans le week-end (le Standard de FTMO une fois financé) : à plat le vendredi seulement
  return '<div class="cpx-kvs">'+cpfKV('À plat à',s&&s.nuit&&s.weekend?'Pas d’heure imposée par la firme':s&&s.nuit?(heure?'Le vendredi, '+heure:'Avant la clôture du vendredi'):heure||'la clôture du marché')+'</div>';
}
// La section de la fiche qui dit quand fermer ses positions : celle de chaque comparateur.
function cpxNuitSecHTML(o){return cpf.swing?'<h4>La nuit et le week-end</h4>'+cpxSwFicheHTML(o):'<h4>La clôture</h4>'+cpxClotureFicheHTML(o)}
/* ─── Une offre en ligne (vue liste) : une bande de verre, comme une carte couchée ─── */
function cpxLigneTete(on){
  var c=on==='fin'?['','Formule','Taille','Profit split','Drawdown','Cohérence','News','']
    :['','Formule','Taille','Prix','Objectif','Drawdown','Activation','Objectif / DD','Score',''];
  return '<div class="cpx-l cpx-l-h" aria-hidden="true">'+c.map(function(x){return '<span>'+x+'</span>'}).join('')+'</div>';
}
function cpxLigne(o,on,rang){
  var l=o.l, f=o.f, id=cpfJs(o.id), idx=cpf.sel.indexOf(o.id);
  var cls='cpx-l'+(idx>=0?' sel':'')+(rang&&rang<=3?' podium p'+rang:'');
  var ouvre=' tabindex="0" role="listitem" aria-label="'+esc(o.p.nom+' '+cpfK(l.t)+' chez '+f.nom)+'" onclick="cpxFiche(\''+id+'\')" onkeydown="if(event.key===\'Enter\'){cpxFiche(\''+id+'\')}"';
  var nom='<span class="cpx-l-r">'+cpxRangHTML(rang,on)+'</span>'
    +'<span class="cpx-l-f">'+cpfLogo(f,'md')+'<span><b><span class="cpx-nm">'+esc(o.p.nom)+'</span>'+cpfPastillesFormule(o.p)+'</b>'
      +'<small>'+esc(f.nom)+cpfDrapeau(f.pays)+cpxPopuHTML(f,true)+cpxMarcheMot(f)+'<i class="cpx-l-mt">'+cpfK(l.t)+'</i></small></span></span>'
    +'<span class="cpx-l-t"><i class="cpx-t">'+cpfK(l.t)+'</i></span>';
  var dd='<span class="cpx-l-k"><b>'+(l.dd!=null?cpfUSD(l.dd):'—')+'</b><i class="cpf-ddt dd-'+esc(String(l.ddType||'').toLowerCase())+'">'+esc(l.ddType||'')+'</i></span>';
  if(on==='fin'){
    var coh=cpfCohCat(l.coherence), nw=cpfNewsCat(l.news);
    return '<div class="'+cls+'"'+ouvre+'>'+nom
      +'<span class="cpx-l-p"><b>'+esc(cpfSplitPastille(l.split)||'—')+'</b></span>'+dd
      +'<span class="cpx-l-k"><b class="'+(coh==='aucune'?'v':coh==='stricte'?'r':'')+'">'+esc(cpfCohCourt(l.coherence))+'</b></span>'
      +'<span class="cpx-l-k"><b class="'+(nw==='ok'?'v':'r')+'">'+(nw==='ok'?'Autorisées':'Restreintes')+'</b></span>'
      +'<span class="cpx-l-go">'+cpxIc('fleche')+'</span></div>';
  }
  var px=cpfPrix(l), rem=cpxRemise(l), act=Number(l.activation)>0, r=cpxRatio(l);
  var niv=r==null?'':r<=1.25?'facile':r<=1.6?'moyen':'dur', w=r==null?0:Math.max(8,Math.min(100,(r-.5)/2.5*100));
  return '<div class="'+cls+'"'+ouvre+'>'+nom
    +'<span class="cpx-l-p"><b class="px">'+(px!=null?cpfUSD(px,2):'—')+'</b><small>'+(cpfPromoActive(l)&&l.prix!=null?'<s>'+cpfUSD(l.prix)+'</s>':'')+(rem>0?'<em>−'+rem+' %</em>':'')+'</small></span>'
    +'<span class="cpx-l-k"><b>'+(l.objectif!=null?cpfUSD(l.objectif):'—')+'</b>'+cpfObjSuite(l)+'</span>'+dd
    +'<span class="cpx-l-k"><b class="'+(act?'':'v')+'">'+(act?cpfUSD(l.activation):'Gratuite')+'</b></span>'
    +'<span class="cpx-l-lec">'+(r!=null?'<b>'+cpxNb(r)+'×</b><i class="cpx-lec-j '+niv+'" aria-hidden="true"><u style="width:'+w.toFixed(0)+'%"></u></i>':'<b class="mu">—</b>')+'</span>'
    +'<span class="cpx-l-n">'+cpxAnneau(o)+'</span>'
    +'<span class="cpx-l-a"><button type="button" class="cpx-cmp'+(idx>=0?' on':'')+'" aria-pressed="'+(idx>=0)+'" aria-label="Comparer" onclick="event.stopPropagation();cpxSel(\''+id+'\')">'+(idx>=0?'<i>'+'ABCD'[idx]+'</i><span>Comparé</span>':cpxIc('plus')+'<span>Comparer</span>')+'</button></span></div>';
}
/* ─── La fiche d'une offre (panneau latéral) ─── */
function cpxFiche(id){cpf.fiche=id;cpf.aff=false;cpf.triPop=false;renderComparateur()}
function cpxFermer(){cpf.fiche='';cpf.aff=false;renderComparateur()}
/* Le score Minotor détaillé, dans la fiche : ses trois parts en barres, puis la popularité, à part (elle n'entre pas dans le
   score). */
function cpxScoreHTML(o){
  var d=cpfScoreDetail(o);
  if(!d)return '';
  var r=function(x){return Math.round(x)}, rg=cpfPopRang(o.f);
  var barre=function(lib,txt,v){var n=r(v),c=n>=8?'haut':n>=6?'moyen':'bas';
    return '<div class="cpx-sc-l"><span><b>'+lib+'</b><small>'+txt+'</small></span><i class="cpx-sc-j '+c+'" aria-hidden="true"><u style="width:'+Math.max(4,v*10).toFixed(0)+'%"></u></i><strong>'+n+'<small>/10</small></strong></div>'};
  return '<h4>Le score Minotor</h4><div class="cpx-sc">'
    +barre('Le prix','ce que coûtent 1 000 $ de drawdown',d.prix)
    +barre('Les règles','l’évaluation, puis le compte financé',d.regles)
    +barre('La confiance','la note Trustpilot et son nombre d’avis',d.conf)
    +'<p class="cpx-sc-p">'+cpxPopuHTML(o.f)+'<small>'+(rg?rg.r+(rg.r===1?'re':'e')+' des '+rg.n+' prop firms en popularité':'')+' — elle n’entre pas dans le score</small></p>'
  +'</div>';
}
function cpfFicheHTML(){
  var o=cpfOffres(cpf.onglet).find(function(x){return x.id===cpf.fiche}); if(!o)return '';
  var l=o.l, f=o.f, id=cpfJs(o.id), idx=cpf.sel.indexOf(o.id), lien=cpfUrl(f.lien||f.site), corps='';
  if(cpf.onglet==='fin'){
    corps='<div class="cpx-dr-px"><span class="cpx-t">'+cpfK(l.t)+'</span><b>'+esc(cpfSplitPastille(l.split)||'—')+'</b><small>profit split</small></div>'
      +'<div class="cpx-kvs">'+cpfKV('Profit split',l.split||'—')+cpfKV('Drawdown financé',(CPF_DD[l.ddType]||l.ddType||'')+(l.dd!=null?' · '+cpfUSD(l.dd):''))
      +cpfKV('Cohérence',l.coherence||'—')+cpfKV('Buffer',l.buffer||'—')+cpfKV('DLL financé',l.dll||'—')+cpfKV('Sizing',l.sizing||'—')
      +cpfKV('Modèle de payout',CPF_MODELES[l.modele]||l.modele||'—')+cpfKV('Payout cap',l.cap||'—')+cpfKV('Fréquence',l.frequence||'—')+cpfKV('News',l.news||'—')+'</div>'
      +cpxNuitSecHTML(o);
  }else{
    var px=cpfPrix(l), rem=cpxRemise(l), c=l.constance==null||l.constance>=100?'Aucune':l.constance+' %';
    corps='<div class="cpx-dr-px"><span class="cpx-t">'+cpfK(l.t)+'</span><b>'+(px!=null?cpfUSD(px,2):'—')+'</b>'
        +(cpfPromoActive(l)&&l.prix!=null?'<s>'+cpfUSD(l.prix)+'</s>':'')+(rem>0?'<em>−'+rem+' %</em>':'')
        +'<div class="cpx-dr-code">'+cpfCode(cpfPromoActive(l)?l.code:'',l.remise,l)+(cpfPromoActive(l)&&l.fin?'<small>jusqu’au '+esc(l.fin)+'</small>':'')+'</div></div>'
      +'<h4>La lecture Minotor</h4>'+cpxLectureHTML(o,true)+cpxScoreHTML(o)
      +(l.jours!=null?'<p class="cpx-dr-n">Validable en <b>'+l.jours+' jour'+(l.jours>1?'s':'')+'</b> de trading au plus tôt.</p>':'')
      +'<h4>Les règles</h4><div class="cpx-kvs">'
        +cpfKV(cpfObjectifs(l).length>1?'Objectifs ('+cpfObjectifs(l).length+' étapes)':'Objectif',cpfObjTxt(l))+cpfKV('Drawdown',(CPF_DD[l.ddType]||l.ddType||'')+(l.dd!=null?' · '+cpfUSD(l.dd):''))
        +cpfKV('Daily Loss Limit',l.dll?cpfUSD(l.dll):'Aucune')+cpfKV('Constance',c)+cpfKV('Jours minimum',l.jours!=null?String(l.jours):'—')
        +cpfKV('Sizing',l.sizing||'—')+cpfKV('Scalping',f.scalping||'—')+(!cpfFutures(f)?(f.levier?cpfKV('Levier',f.levier):''):cpfKV('Bonds',l.bonds?'Autorisés':'Non'))+'</div>'
      +cpxNuitSecHTML(o)
      +'<h4>Le compte</h4><div class="cpx-kvs">'
        +cpfKV('Activation',Number(l.activation)>0?cpfUSD(l.activation):'Gratuite')+cpfKV('Total tout compris',o.total!=null?cpfUSD(o.total,2):'—','fort')
        +cpfKV('Plateformes',(l.plateformes||[]).map(function(p){return cpfPlateforme(p).nom}).join(', ')||'—')+(!cpfFutures(f)&&!l.licence?'':cpfKV('Licence fournie',l.licence||'—'))
        +(!cpfFutures(f)&&f.instruments?cpfKV('Ce qu’on y trade',f.instruments):'')
        +cpfKV('Max comptes',f.comptesMax||(l.comptesMax?String(l.comptesMax):'—'))+'</div>';
  }
  return '<div class="cpx-ov" onclick="if(event.target===this)cpxFermer()"><aside class="cpx-dr" role="dialog" aria-modal="true" aria-label="'+esc(o.p.nom+' '+cpfK(l.t))+'">'
    +'<div class="cpx-dr-h">'+cpfLogo(f,'md')+'<span><small>'+esc(f.nom)+cpfDrapeau(f.pays)+'</small><b>'+esc(o.p.nom)+cpfPastillesFormule(o.p)+'</b></span>'
      +(cpf.onglet==='eval'?cpxAnneau(o):'')+'<button type="button" class="cpf-x" onclick="cpxFermer()" aria-label="Fermer">×</button></div>'
    +'<div class="cpx-dr-b" data-garde="fiche">'+corps+'</div>'
    +'<div class="cpx-dr-f">'
      +(cpf.onglet==='eval'?'<button type="button" class="cpf-btn '+(idx>=0?'gold':'dark')+'" onclick="cpxSel(\''+id+'\')">'+(idx>=0?'Retirer de la comparaison':'Ajouter à la comparaison')+'</button>':'')
      +'<button type="button" class="cpf-btn dark" onclick="cpfAller(\'guide\',\''+cpfJs(f.id)+'\')">Le guide '+esc(f.nom)+'</button>'
      +(lien?'<a class="cpf-btn ghost" href="'+esc(lien)+'" target="_blank" rel="noopener" onclick="cpfCompter&&cpfCompter(\'site\',\''+cpfJs(f.id)+'\')">Site officiel ↗</a>':'')
    +'</div></aside></div>';
}
function cpfKV(k,v,cls){return '<div class="cpf-kv '+(cls||'')+'"><span>'+esc(k)+'</span><b>'+esc(v)+'</b></div>'}

/* ─── Affiner : tous les filtres, en pastilles, avec le nombre de comptes de chacune ─── */
function cpxAffiner(v){cpf.aff=v;cpf.fiche='';cpf.triPop=false;renderComparateur()}
function cpfAffinerHTML(){
  var on=cpf.onglet, base=cpfOffres(on), f=cpf.f[on]||{}, L=cpfFiltrer(base,on);
  var groupes=cpfDefs(on).map(function(d){
    var val=f[d.k], bs=cpfFiltrer(base,on,d.k);
    return '<div class="cpx-gr"><h4>'+esc(d.l)+(d.multi?'<small>plusieurs choix</small>':'')+'</h4><div class="cpx-chips">'+d.o.map(function(o){
      var n=bs.filter(function(x){var v=d.v(x);return Array.isArray(v)?v.indexOf(o[0])>=0:String(v)===String(o[0])}).length;
      var sel=d.multi?(val||[]).some(function(x){return String(x)===String(o[0])}):String(val)===String(o[0]);
      if(!n&&!sel&&(d.taille||d.firme))return '';
      return '<button type="button" class="cpx-ch'+(sel?' on':'')+(n?'':' zero')+'" aria-pressed="'+sel+'" onclick="cpfFiltre(\''+d.k+'\',\''+cpfJs(o[0])+'\')">'
        +(d.firme?cpfLogo(o[2],'xs'):'')+esc(o[1])+'<i>'+n+'</i></button>';
    }).join('')+'</div></div>';
  }).join('');
  if(on==='eval')groupes='<div class="cpx-gr"><h4>Budget maximum<small>tout compris</small></h4><label class="cpx-pmax"><span>$</span><input type="text" inputmode="numeric" autocomplete="off" placeholder="150" value="'+esc(cpf.prixMax)+'" onchange="cpfPrixMax(this.value)" aria-label="Prix maximum en dollars"></label></div>'+groupes;
  return '<div class="cpx-ov" onclick="if(event.target===this)cpxAffiner(false)"><aside class="cpx-dr cpx-aff" role="dialog" aria-modal="true" aria-label="Affiner">'
    +'<div class="cpx-dr-h"><span><small>'+(on==='fin'?'Comptes financés':'Comptes d’évaluation')+'</small><b>Affiner</b></span><button type="button" class="cpf-x" onclick="cpxAffiner(false)" aria-label="Fermer">×</button></div>'
    +'<div class="cpx-dr-b" data-garde="affiner">'+groupes+'</div>'
    +'<div class="cpx-dr-f"><button type="button" class="cpf-btn ghost" onclick="cpfReset()">Tout effacer</button><button type="button" class="cpf-btn gold" onclick="cpxAffiner(false)">Voir '+L.length+' compte'+(L.length>1?'s':'')+'</button></div>'
  +'</aside></div>';
}

/* ─── Actions ─── */
function cpfOnglet(o){cpf.onglet=o;cpf.triPop=false;cpf.fiche='';if(o==='fin')cpf.modal=false;cpxRe()}
function cpfTri(k){var t=cpf.tri[cpf.onglet];if(t.k===k)t.s=-t.s;else{t.k=k;t.s=(k==='note'||k==='split'||k==='pop')?-1:1}cpf.triPop=false;cpxRe()}
function cpxTriPop(e){if(e)e.stopPropagation();cpf.triPop=!cpf.triPop;renderComparateur()}
function cpxTaille(t){
  var f=cpf.f[cpf.onglet]=cpf.f[cpf.onglet]||{}, a=f.tailles||[];
  f.tailles=!t||(a.length===1&&+a[0]===t)?[]:[t];
  cpxRe();
}
function cpfFiltre(k,v){
  var on=cpf.onglet, f=cpf.f[on]=cpf.f[on]||{}, d=cpfDefs(on).find(function(x){return x.k===k});
  if(d.multi){
    var a=(f[k]||[]).slice(), i=a.findIndex(function(x){return String(x)===String(v)});
    if(i>=0)a.splice(i,1);else a.push(d.taille?+v:v);
    f[k]=a;
  }else f[k]=f[k]===v?'':v;
  cpxRe();
}
function cpfPreset(k){cpf.preset=cpf.preset===k?'':k;var p=CPF_PRESETS.find(function(x){return x.k===k});if(cpf.preset&&p)cpf.tri.eval={k:p.tri.k,s:p.tri.s};cpxRe()}
function cpfPrixMax(v){cpf.prixMax=String(v||'').replace(/[^\d.]/g,'');cpxRe()}
var cpfQT=0;
function cpfChercher(v){cpf.q=v;clearTimeout(cpfQT);cpfQT=setTimeout(function(){
  var a=document.activeElement, pos=a&&a.selectionStart;cpxRe();
  var i=document.querySelector('#cpf-host .cpx-q input');if(i){i.focus();try{i.setSelectionRange(pos,pos)}catch(e){}}
},180)}
function cpfReset(){cpf.f[cpf.onglet]={};cpf.preset='';cpf.prixMax='';cpf.q='';cpf.triPop=false;cpxRe()}
function cpxSel(id){
  var i=cpf.sel.indexOf(id);
  if(i>=0)cpf.sel.splice(i,1);
  else if(cpf.sel.length<4)cpf.sel.push(id);
  else if(typeof sfToast==='function')sfToast('4 comptes maximum');
  renderComparateur();
}
document.addEventListener('click',function(e){
  if(cpf.triPop&&!(e.target.closest&&e.target.closest('.cpx-tri'))){cpf.triPop=false;if(typeof currentView!=='undefined'&&currentView==='comparateur')renderComparateur()}
});
document.addEventListener('keydown',function(e){
  if(e.key!=='Escape'||typeof currentView==='undefined'||currentView!=='comparateur')return;
  if(cpf.modal){cpf.modal=false;renderComparateur()}
  else if(cpf.fiche||cpf.aff){cpxFermer()}
  else if(cpf.triPop){cpf.triPop=false;renderComparateur()}
});

/* ─── Comparer : jusqu'à 4 comptes, A B C D ─── */
function cpfSelOffres(){
  var tous=cpfOffres('eval');
  return cpf.sel.map(function(id){return tous.find(function(o){return o.id===id})}).filter(Boolean);
}
function cpfSelBarHTML(){
  var S=cpfSelOffres(), slots='';
  for(var i=0;i<4;i++){
    var o=S[i];
    slots+=o?'<div class="cpf-slot"><b class="cpf-slot-l">'+'ABCD'[i]+'</b>'+cpfLogo(o.f,'sm')
      +'<span><em>'+esc(o.f.nom)+'</em>'+esc(o.p.nom)+' · '+cpfK(o.l.t)+'<strong>'+cpfUSD(o.total,2)+'</strong></span>'
      +'<button type="button" class="cpf-x" onclick="cpxSel(\''+cpfJs(o.id)+'\')" aria-label="Retirer">×</button></div>'
      :'<div class="cpf-slot vide"><b class="cpf-slot-l">'+'ABCD'[i]+'</b><span>'+(i<2?'Choisis un compte':'Optionnel')+'</span></div>';
  }
  var ecart='';
  if(S.length>=2){var px=S.map(function(o){return o.total||0});ecart='<span class="cpf-ecart">écart '+cpfUSD(Math.max.apply(null,px)-Math.min.apply(null,px),2)+'</span>'}
  return '<div class="cpf-selbar" role="region" aria-label="Comparaison">'+slots
    +'<div class="cpf-sel-a"><span>'+S.length+'/4 sélectionnés</span>'+ecart
    +'<button type="button" class="cpf-btn gold" onclick="cpfModal(true)"'+(S.length<2?' disabled':'')+'>Comparer →</button>'
    +'<button type="button" class="cpf-x" onclick="cpf.sel=[];cpf.modal=false;renderComparateur()" aria-label="Vider la comparaison">×</button></div></div>';
}
function cpfModal(v){cpf.modal=v;if(v&&typeof cpfCompter==='function')cpfCompter('cmp','n');renderComparateur()}
/* La fenêtre de comparaison, « face à face » : notre choix en tête (le compte meilleur sur le
   plus de critères ; à égalité, le moins cher), une carte par compte avec sa médaille, puis les
   critères rangés par thème dans des plaques de verre. Un chiffre a sa barre (le meilleur en
   or) ; une ligne identique pour tous tient en une seule valeur. */
var CPX_CW_IC={
  prix:'<circle cx="12" cy="12" r="8.5"/><path d="M14.5 9.5c-.6-.9-1.5-1.3-2.5-1.3-1.5 0-2.6.8-2.6 1.9 0 2.7 5.2 1.3 5.2 4 0 1.1-1.1 1.9-2.6 1.9-1.1 0-2-.4-2.6-1.3M12 6.5v1.7M12 15.8v1.7"/>',
  regles:'<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/>',
  lecture:'<path d="M4 16a8 8 0 1 1 16 0"/><path d="M12 16l4-5"/><circle cx="12" cy="16" r="1.2"/>',
  compte:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>'
};
function cpfModalHTML(){
  var S=cpfSelOffres(); if(S.length<2)return '';
  var usd=function(v,d){return v==null?'—':cpfUSD(v,d)};
  // [libellé, valeur affichée, valeur comparée, sens, ce que dit la victoire]
  var G=[
    ['prix','Le prix',[
      ['Prix tout compris',function(o){return usd(o.total,2)},function(o){return o.total},'min','le moins cher tout compris'],
      ['Prix de l’évaluation',function(o){return usd(cpfPrix(o.l),2)},function(o){return cpfPrix(o.l)},'min','l’évaluation la moins chère'],
      ['Prix public',function(o){return usd(o.l.prix)}],
      ['Code promo',function(o){return cpfPromoActive(o.l)?(o.l.code||cpfSansCode(o.l))+(o.l.remise?' · '+o.l.remise:''):'—'}],
      ['Activation',function(o){return Number(o.l.activation)>0?cpfUSD(o.l.activation):'Gratuite'},function(o){return Number(o.l.activation)||0},'min','l’activation la moins chère']]],
    ['regles','Les règles',[
      ['Objectif',function(o){return cpfObjTxt(o.l)},function(o){var O=cpfObjectifs(o.l);return O.length?O.reduce(function(a,b){return a+b},0):null},'min','l’objectif le plus bas'],
      ['Drawdown',function(o){return usd(o.l.dd)+(o.l.ddType?' · '+o.l.ddType:'')},function(o){return o.l.dd},'max','le drawdown le plus large'],
      ['Daily Loss Limit',function(o){return o.l.dll?cpfUSD(o.l.dll):'Aucune'}],
      ['Constance',function(o){return o.l.constance==null||o.l.constance>=100?'Aucune':o.l.constance+' %'}],
      ['Jours minimum',function(o){return o.l.jours!=null?String(o.l.jours):'—'},function(o){return o.l.jours},'min','le moins de jours minimum'],
    // La nuit et le week-end : dans le comparateur Swing, la plaque « Pour le swing » les dit déjà (sw-firmes.js) ; sans elle, ici.
    ].concat(cpf.swing?(typeof swf2Sw==='function'&&swf2Sw()?[]:[
      ['La nuit',function(o){var s=cpfSwing(o.p);return s&&s.nuit?'Permise'+(s.limite?' · '+s.limite:''):'À plat chaque soir'}],
      ['Le week-end',function(o){var s=cpfSwing(o.p);return s&&s.weekend?'Permis':'Tout se ferme le vendredi'}]])
      :[['À plat à',function(o){var s=cpfSwing(o.p), h=cpfFlat(o.f);return s&&s.nuit?'Pas d’heure imposée':h?h.paris+' (Paris)':'À la clôture'}]]).concat([
      ['Sizing',function(o){return o.l.sizing||'—'}]])],
    ['lecture','La lecture Minotor',[
      ['Objectif / drawdown',function(o){var r=cpxRatio(o.l);return r?cpxNb(r)+'×':'—'},function(o){return cpxRatio(o.l)},'min','l’objectif le plus facile'],
      ['Coût du drawdown (les 1 000 $)',function(o){return o.l.dd&&o.total!=null?cpfUSD(o.total/o.l.dd*1000,2):'—'},function(o){return o.l.dd&&o.total!=null?o.total/o.l.dd*1000:null},'min','le drawdown le moins cher'],
      ['Score Minotor',function(o){var n=cpfNote(o);return n!=null?n+'/10':'—'},function(o){return cpfNote(o)},'max','le meilleur score'],
      ['Popularité',function(o){return cpfPopMot(o.f)[0]},function(o){return cpfPopMot(o.f)[1]},'max','la plus connue']]],
    ['compte','Le compte',[
      ['Plateformes',function(o){return (o.l.plateformes||[]).map(function(p){return cpfPlateforme(p).nom}).join(', ')||'—'}],
      ['Licence fournie',function(o){return o.l.licence||'—'}],
      ['Comptes max',function(o){return o.f.comptesMax||String(o.l.comptesMax||'—')}],
      ['Scalping',function(o){return o.f.scalping||'—'}],
      ['Bonds',function(o){return o.l.bonds?'Autorisés':'Non'}]]]
  ];
  // Le meilleur de chaque ligne, et les lignes gagnées par chaque compte
  var gagne=S.map(function(){return 0}), raisons=S.map(function(){return []}), nCrit=0;
  var best=function(r){
    if(!r[2])return null;
    var v=S.map(r[2]).filter(function(x){return x!=null}); if(v.length<2)return null;
    var b=r[3]==='min'?Math.min.apply(null,v):Math.max.apply(null,v);
    return S.map(r[2]).every(function(x){return x===b})?null:b;
  };
  G.forEach(function(g){g[2].forEach(function(r){var b=best(r);if(b==null)return;nCrit++;
    S.forEach(function(o,i){if(r[2](o)===b){gagne[i]++;raisons[i].push(r[4])}})})});
  var ordre=S.map(function(o,i){return i}).sort(function(a,b){return gagne[b]-gagne[a]||(S[a].total||1e9)-(S[b].total||1e9)});
  var place=S.map(function(o,i){return ordre.indexOf(i)+1});
  var top=ordre[0], net=gagne[top]>gagne[ordre[1]];
  var lettre=function(i){return '<b class="cpx-cw-lt">'+'ABCD'[i]+'</b>'};
  var medaille=function(p){return '<span class="cpx-rang'+(p<=3?' p'+p:'')+'" data-tip="'+p+(p===1?'er':'e')+' de la comparaison"><b>'+p+'</b></span>'};
  var segs=function(n){var h='';for(var k=0;k<nCrit;k++)h+='<u class="'+(k<n?'on':'')+'"></u>';return h};
  // Notre choix
  var w=S[top], R=raisons[top].slice(0,3);
  var verdict='<div class="cpx-cw-ver'+(net?'':' egal')+'">'+medaille(1)
    +'<div class="cpx-cw-ver-t"><span class="cpx-eye">'+(net?'Notre choix':'Au coude à coude')+'</span>'
      +'<b>'+esc(w.p.nom)+' '+cpfK(w.l.t)+' <small>chez '+esc(w.f.nom)+'</small></b>'
      +'<p>'+(net?'Meilleur sur <em>'+gagne[top]+'</em> critère'+(gagne[top]>1?'s':'')+' sur '+nCrit+(R.length?' : '+esc(R.join(', '))+'.':'.')
        :'Autant de critères gagnés que '+(S.length>2?'son suivant':'l’autre')+' ('+gagne[top]+' sur '+nCrit+') : le moins cher passe devant.')+'</p></div>'
    +'<span class="cpx-cw-ver-s"><b>'+gagne[top]+'</b><small>/ '+nCrit+'</small></span></div>';
  // Les cartes
  var cartes='<div class="cpx-cw-tete">'+S.map(function(o,i){
    var p=place[i], px=cpfPrix(o.l), rem=cpxRemise(o.l);
    return '<div class="cpx-cw-o'+(p===1?' premier':'')+'" style="--fc:'+esc(cpfCouleur(o.f))+'">'
      +'<div class="cpx-cw-o-h">'+medaille(p)+lettre(i)+(p===1&&net?'<span class="cpx-cw-choix">Notre choix</span>':'')
        +'<button type="button" class="cpf-x" onclick="cpxRetirerCmp(\''+cpfJs(o.id)+'\')" aria-label="Retirer de la comparaison">×</button></div>'
      +'<div class="cpx-cw-o-n">'+cpfLogo(o.f,'md')+'<span><b>'+esc(o.p.nom)+'</b><small>'+esc(o.f.nom)+cpfDrapeau(o.f.pays)+'</small></span></div>'
      +'<div class="cpx-cw-o-p"><i class="cpx-t">'+cpfK(o.l.t)+'</i><span><b>'+usd(px,2)+'</b><small>'
        +(cpfPromoActive(o.l)&&o.l.prix!=null?'<s>'+cpfUSD(o.l.prix)+'</s>':'')+(rem>0?'<em>−'+rem+' %</em>':(cpfPromoActive(o.l)?'':'prix public'))+'</small></span></div>'
      +'<div class="cpx-cw-sc"><span>Meilleur sur <b>'+gagne[i]+'</b> / '+nCrit+'</span><i aria-hidden="true">'+segs(gagne[i])+'</i></div>'
      +'<button type="button" class="cpx-lien" onclick="cpf.modal=false;cpxFiche(\''+cpfJs(o.id)+'\')">Voir la fiche '+cpxIc('fleche')+'</button></div>';
  }).join('')+'</div>';
  // Le rappel des comptes, collé en haut une fois les cartes passées
  var rappel='<div class="cpx-cw-pin" aria-hidden="true"><div class="cpx-cw-pin-r">'+S.map(function(o,i){
    return '<span class="'+(place[i]===1?'premier':'')+'">'+lettre(i)+cpfLogo(o.f,'sm')+'<span><b>'+esc(o.p.nom)+' '+cpfK(o.l.t)+'</b><small>'+esc(o.f.nom)+'</small></span></span>';
  }).join('')+'</div></div>';
  // Les critères
  var corps=G.map(function(g){
    var lignes=g[2].map(function(r){
      var vals=S.map(r[1]), same=vals.every(function(v){return v===vals[0]});
      if(cpf.diff&&same)return '';
      var k='<div class="cpx-cw-k"><span>'+esc(r[0])+'</span>'+(r[3]&&!same?'<i>'+(r[3]==='min'?'le plus bas l’emporte':'le plus haut l’emporte')+'</i>':'')+'</div>';
      if(same)return '<div class="cpx-cw-r same">'+k+'<div class="cpx-cw-eg"><span>'+esc(vals[0])+'</span><i>pareil pour les '+S.length+'</i></div></div>';
      var b=best(r), nums=r[2]?S.map(r[2]):null, max=nums?Math.max.apply(null,nums.filter(function(x){return x!=null}).concat([0])):0;
      return '<div class="cpx-cw-r'+(nums?' num':'')+'">'+k+S.map(function(o,i){
        var ok=b!=null&&nums[i]===b, bar='';
        if(nums&&nums[i]!=null&&max>0)bar='<i class="cpx-cw-bar" aria-hidden="true"><u style="width:'+Math.max(3,nums[i]/max*100).toFixed(1)+'%"></u></i>';
        return '<div class="cpx-cw-v'+(ok?' best':'')+'"><span class="cpx-cw-vt">'+(ok?cpxIc('ok'):'')+'<span>'+esc(vals[i])+'</span></span>'+bar+'</div>';
      }).join('')+'</div>';
    }).join('');
    return lignes?'<section class="cpx-cw-g"><header><i class="cpx-cw-gi" aria-hidden="true"><svg viewBox="0 0 24 24">'+CPX_CW_IC[g[0]]+'</svg></i><h4>'+esc(g[1])+'</h4></header>'+lignes+'</section>':'';
  }).join('');
  return '<div class="cpx-ov cpx-cwov" onclick="if(event.target===this)cpfModal(false)"><div class="cpx-cw" role="dialog" aria-modal="true" aria-label="Comparaison des comptes" data-carre style="--n:'+S.length+'">'
    +'<div class="cpx-cw-h"><span><small>Comparateur Minotor</small><b>Face à face</b></span>'
      +'<button type="button" role="switch" aria-checked="'+cpf.diff+'" class="cpf-sw'+(cpf.diff?' on':'')+'" onclick="cpf.diff=!cpf.diff;renderComparateur()"><i aria-hidden="true"></i><span>Seulement les différences</span></button>'
      +'<button type="button" class="cpf-x" onclick="cpfModal(false)" aria-label="Fermer">×</button></div>'
    +'<div class="cpx-cw-b" data-garde="comparaison" onscroll="cpxCwPin(this)"><div class="cpx-cw-in">'+verdict+cartes+rappel+corps
      +'<p class="cpx-cw-n">Les règles changent souvent : vérifie sur le site de la firme avant d’acheter.</p></div></div>'
  +'</div></div>';
}
/* Le rappel des comptes paraît quand les cartes sont passées sous le haut de la fenêtre. */
function cpxCwPin(b){var t=b.querySelector('.cpx-cw-tete');if(t)b.classList.toggle('pin',b.scrollTop>t.offsetTop+t.offsetHeight-24)}
function cpxRetirerCmp(id){var i=cpf.sel.indexOf(id);if(i>=0)cpf.sel.splice(i,1);cpf.modal=cpf.sel.length>=2;renderComparateur()}

/* ─── Les bulles d'aide : dessinées ici, pas celles du navigateur (title) ─── */
(function(){
  var b=null,cible=null;
  function cache(){cible=null;if(b)b.classList.remove('on')}
  document.addEventListener('mouseover',function(e){
    var t=e.target.closest&&e.target.closest('[data-tip]');
    if(!t){cache();return}
    if(t===cible)return; cible=t;
    if(!b){b=document.createElement('div');b.className='cpf-tip';b.setAttribute('role','tooltip');document.body.appendChild(b)}
    b.textContent=t.getAttribute('data-tip');b.classList.add('on');
    var r=t.getBoundingClientRect(),w=b.offsetWidth,h=b.offsetHeight;
    var x=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2)),y=r.top-h-8;if(y<8)y=r.bottom+8;
    b.style.left=x+'px';b.style.top=y+'px';
  });
  document.addEventListener('scroll',cache,true);
  document.addEventListener('mousedown',cache);
})();
/* ═══ GUIDES : une page par firme, construite depuis ses données ═══
   Tout ce qui est chiffré (prix, drawdowns, constance, payouts, commissions,
   pays) se lit dans la fiche de la firme. Les textes (présentation, points
   forts et faibles, à qui elle s'adresse, FAQ, mises à jour) se règlent dans
   l'admin ; tant qu'ils sont vides, la page écrit une version factuelle
   tirée des données. */
var CPF_SECTIONS=[
  ['presentation','En bref'],['evaluations','Les formules'],['regles','Les règles'],
  ['styles','Styles de trading'],['plateformes','Plateformes'],['commissions','Frais et contrats'],
  ['finance','Le compte financé'],['verdict','Notre avis'],['savoir','Bon à savoir'],['faq','Questions']
];
// Un texte des données qui finit une phrase : son point, s'il ne l'a pas déjà (« 1:1. » ne devient pas « 1:1.. »).
function cpfPt(t){t=String(t||'').trim();return /[.!?…]$/.test(t)?t:t+'.'}
/* Sous chaque titre de section, une phrase qui dit ce qu'on y trouve ; et son icône au trait. */
var CPF_SOUS={
  presentation:'Qui est {f}, d’où elle vient et ce qu’elle propose.',evaluations:'Chaque formule, taille par taille, aux prix d’aujourd’hui.',
  regles:'Drawdown, constance, news, horaires : ce qui peut te coûter le compte.',styles:'Ce que tu as le droit de faire, et ce qui est surveillé.',
  plateformes:'Où tu trades, et ce qui t’est fourni.',commissions:'Ce que coûte un aller-retour, et combien de contrats tu peux prendre.',
  finance:'Du compte validé au premier payout.',verdict:'Points forts, points faibles et nos notes.',
  savoir:'Promos, support, inactivité et pays exclus.',faq:'Les réponses courtes aux questions qu’on nous pose.'
};
var CPF_SIC={
  presentation:'<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/>',evaluations:'<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M4 10h16M9 5v14"/>',
  regles:'<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/>',styles:'<path d="M4 17l5-5 4 4 7-8"/><path d="M15 8h5v5"/>',
  plateformes:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',commissions:'<circle cx="12" cy="12" r="8.5"/><path d="M14.5 9.5c-.6-.9-1.5-1.3-2.5-1.3-1.5 0-2.6.8-2.6 1.9 0 2.7 5.2 1.3 5.2 4 0 1.1-1.1 1.9-2.6 1.9-1.1 0-2-.4-2.6-1.3M12 6.5v1.7M12 15.8v1.7"/>',
  finance:'<path d="M4 19h16M6 16V10M10 16V7M14 16v-4M18 16V5"/>',verdict:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  savoir:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',faq:'<path d="M5 5h14v10H9l-4 4z"/><path d="M10 9.5a2 2 0 1 1 2.8 1.8c-.5.2-.8.7-.8 1.2M12 14h.01"/>'
};
var CPF_DD_TXT={
  EOD:'Le drawdown ne se recalcule qu’à la clôture de la séance : un gain latent en cours de journée ne remonte pas le seuil de liquidation, seul le résultat de fin de journée compte.',
  TRAIL:'Le seuil suit ton plus haut en temps réel pendant la séance, gains latents compris. Un trade qui monte puis revient fait monter le seuil pour de bon : c’est le type le plus exigeant.',
  BALANCE:'Le seuil suit ton plus haut solde clôturé : il monte quand tu fermes un trade à un nouveau plus haut, jamais avec un gain latent. Il ne redescend pas et, chez la plupart des firmes, il se fige au solde de départ une fois ce gain atteint. C’est le trailing de la plupart des prop firms de forex (« balance-based »).',
  STATIC:'Le seuil de liquidation reste fixe au niveau de départ : il ne monte jamais, quels que soient tes gains.',
  INTRADAY:'Le seuil suit ton plus haut intraday, comme un trailing, puis se fige selon les règles de la formule.'
};
var CPF_ETATS={ok:['OK','ok'],surveille:['Surveillé','warn'],condition:['Conditionné','warn'],interdit:['Interdit','bad']};

function cpfSplitCourt(t){return (String(t||'').match(/^\d+\s*\/\s*\d+|^\d+\s*%/)||[t||''])[0]}
function cpfMille(n){return Number(n).toLocaleString('fr-FR').replace(/\s/g,' ')}
function cpfE(f){return (f.evals||[]).filter(function(p){return (p.tailles||[]).length})}
function cpfFi(f){return (f.finances||[]).filter(function(p){return (p.tailles||[]).length})}
function cpfLignesE(f){var r=[];cpfE(f).forEach(function(p){p.tailles.forEach(function(l){r.push({p:p,l:l,prix:cpfPrix(l)})})});return r}
function cpfUniq(a){var s=[];a.forEach(function(x){if(x!=null&&x!==''&&s.indexOf(x)<0)s.push(x)});return s}
function cpfListe(a){a=a.filter(Boolean);return a.length<2?(a[0]||''):a.slice(0,-1).join(', ')+' et '+a[a.length-1]}
function cpfPays(f){
  var n=f.paysNom||'', fem=/^(France|Allemagne|Suisse|Belgique)$/.test(n), plur=/^(États-Unis|Émirats)/.test(n);
  return n?(plur?'aux ':fem?'en ':/^[AEIOUÉ]/.test(n)?'en ':'au ')+n:'';
}
function cpfPromoFirme(f){
  var L=cpfLignesE(f).filter(function(x){return cpfPromoActive(x.l)});
  if(!L.length)return null;
  var codes=cpfUniq(L.map(function(x){return x.l.code})), rem=cpfUniq(L.map(function(x){return x.l.remise}));
  var plans=cpfUniq(L.map(function(x){return x.p.nom}));
  var fin=cpfUniq(L.map(function(x){return x.l.fin})).sort()[0]||'';
  return {code:codes[0]||'',cache:L.some(function(x){return !x.l.code&&x.l.codeCache}),codes:codes,remises:rem,plans:plans,fin:fin,tout:plans.length===cpfE(f).length};
}
function cpfStats(f){
  var L=cpfLignesE(f).filter(function(x){return x.prix!=null});
  var min=L.reduce(function(m,x){return !m||x.prix<m.prix?x:m},null);
  var tailles=cpfUniq(cpfLignesE(f).map(function(x){return x.l.t})).sort(function(a,b){return a-b});
  var dd=cpfUniq(cpfLignesE(f).map(function(x){return x.l.ddType}));
  var splits=[];cpfFi(f).forEach(function(p){p.tailles.forEach(function(l){splits.push(l.split)})});
  var cpt={};splits.forEach(function(s){cpt[s]=(cpt[s]||0)+1});
  var split=Object.keys(cpt).sort(function(a,b){return cpt[b]-cpt[a]})[0]||'';
  return {min:min,tailles:tailles,dd:dd,split:split,splits:cpfUniq(splits)};
}

/* Le score Minotor d'une firme, en chiffre entier : la moyenne des scores de ses formules d'évaluation (cpfScoreFirme de
   cpf.js) ; celui d'une formule, la moyenne de ses tailles. */
function cpfNoteFirme(f){var v=typeof cpfScoreFirme==='function'?cpfScoreFirme(f):null;return v==null?null:Math.round(v)}
function cpfNoteFormule(f,p){var v=typeof cpfScoreFormule==='function'?cpfScoreFormule(f,p):null;return v==null?null:Math.round(v)}
function cpfCouleur(f){return window.jdFirmeCouleur?jdFirmeCouleur(f.nom):'#D4AF37'}
var CPF_GFILTRES=[['tout','Toutes'],['promo','Promo en cours'],['eod','Drawdown EOD'],['sansact','Sans activation'],['direct','Comptes directs']];
// Les filtres de la bibliothèque : le marché d'abord (futures, forex et CFD, crypto : ceux des firmes du comparateur du mode).
function cpfGFiltres(){var M=cpfMarchesDe(cpfFirmesMode());return M.length>1?[['tout','Toutes']].concat(CPF_MARCHES.filter(function(x){return M.indexOf(x[0])>=0})).concat(CPF_GFILTRES.slice(1)):CPF_GFILTRES}
/* La bibliothèque des guides : une carte par firme, à sa couleur, avec ce qu'elle fait de mieux. */
function cpfGuidesHTML(){
  var tests={tout:function(){return true},promo:function(f){return !!cpfPromoFirme(f)},eod:function(f){return cpfStats(f).dd.indexOf('EOD')>=0},
    sansact:function(f){var L=cpfLignesE(f);return L.length&&L.every(function(x){return !(Number(x.l.activation)>0)})},direct:function(f){return cpfE(f).some(function(p){return p.type==='direct'})},
    futures:function(f){return cpfFutures(f)},forex:function(f){return cpfForex(f)},crypto:function(f){return cpfCrypto(f)}};
  // Seulement les firmes du comparateur du mode : en Swing, celles qui gardent la nuit ; en Scalping, toutes (sauf le swing seul).
  if(typeof cpfSwingInit==='function')cpfSwingInit();
  var GF=cpfGFiltres();if(!GF.some(function(x){return x[0]===cpf.gf}))cpf.gf='tout';
  var T=cpfFirmesMode(), F=T.filter(tests[cpf.gf]||tests.tout);
  var cle={pop:function(f){return -cpfPop(f)},nom:function(f){return f.nom.toLowerCase()},prix:function(f){var m=cpfStats(f).min;return m?m.prix:1e9},note:function(f){var n=cpfScoreFirme(f);return n==null?99:-n}}[cpf.gt]||function(f){return f.nom};
  F=F.slice().sort(function(a,b){var x=cle(a),y=cle(b);return x<y?-1:x>y?1:0});
  return '<div class="cpx-gl" data-casse="non">'
    +'<div class="cpx-hero cpx-gl-hero"><div class="cpx-hero-t"><span class="cpx-eye">Guides Minotor</span><h1>Chaque prop firm, lue <em>à la loupe</em>.</h1>'
      +'<p>'+(cpf.swing?'Les prop firms qui gardent ta position la nuit, en futures, en forex et en crypto : ':'Formules, drawdown, constance, payouts, frais et pays exclus : ')+T.length+' guides tirés des fiches que nous tenons à jour.</p></div></div>'
    +'<div class="cpx-gl-bar"><div class="cpx-chips">'+GF.map(function(x){var n=T.filter(tests[x[0]]).length;
        return '<button type="button" class="cpx-ch'+(cpf.gf===x[0]?' on':'')+'" aria-pressed="'+(cpf.gf===x[0])+'" onclick="cpf.gf=\''+x[0]+'\';renderComparateur()">'+esc(x[1])+'<i>'+n+'</i></button>'}).join('')+'</div>'
      +'<div class="cpx-vues txt" role="group" aria-label="Trier les guides">'+[['note','Score Minotor'],['pop','Popularité'],['nom','A → Z'],['prix','Prix d’entrée']].map(function(x){
        return '<button type="button" class="'+(cpf.gt===x[0]?'on':'')+'" aria-pressed="'+(cpf.gt===x[0])+'" onclick="cpf.gt=\''+x[0]+'\';renderComparateur()">'+x[1]+'</button>'}).join('')+'</div></div>'
    +'<div class="cpx-gl-g">'+F.map(function(f){
      var s=cpfStats(f), pr=cpfPromoFirme(f), nE=cpfE(f).length, A=cpfPourContreAuto(f), g=cpfGuideTxt(f), pour=(g.pour&&g.pour[0])||A.pour[0]||'', note=cpfNoteFirme(f), m=cpfStatsMembres(f);
      return '<button type="button" class="cpx-gc" style="--fc:'+esc(cpfCouleur(f))+'" onclick="cpfAller(\'guide\',\''+cpfJs(f.id)+'\')">'
        +(f.logo?'<img class="cpx-gc-wm" src="'+esc(f.logo)+'" alt="" aria-hidden="true" loading="lazy">':'')
        +'<div class="cpx-gc-h">'+cpfLogo(f,'md')+(pr?'<em class="cpx-gc-p">'+esc(String(pr.remises[0]||'Promo').replace(/^-/,'').replace(/^(\d+)\s*%/,'−$1 %'))+'</em>':'')+'</div>'
        +'<h3>'+esc(f.nom)+'</h3><small class="cpx-gc-o">'+cpfDrapeau(f.pays)+esc((f.paysNom||'')+(f.annee?' · depuis '+f.annee:''))+'</small>'
        +(pour?'<p class="cpx-gc-v">'+cpxIc('ok')+esc(pour)+'</p>':'')
        +'<div class="cpx-gc-s"><span><i>Dès</i><b>'+(s.min?cpfUSD(s.min.prix,s.min.prix%1?2:0):'—')+'</b></span>'
          +'<span><i>Formules</i><b>'+nE+'</b></span>'
          +'<span><i>'+(m?'Réussite membres':note!=null?'Score Minotor':'Trustpilot')+'</i><b>'+(m?m.reussite+' %':note!=null?String(note).replace('.',',')+'<small>/10</small>':(f.trust&&f.trust.note?String(f.trust.note).replace('.',','):'—'))+'</b></span></div>'
        +'<div class="cpx-gc-f"><span class="cpx-gc-dd">'+s.dd.map(function(d){return '<i class="cpf-ddt dd-'+d.toLowerCase()+'">'+d+'</i>'}).join('')+'</span><span class="cpx-lien">Lire le guide '+cpxIc('fleche')+'</span></div>'
      +'</button>';
    }).join('')+'</div></div>';
}

/* ─── Les textes par défaut, tirés des données ─── */
function cpfIntroAuto(f){
  var s=cpfStats(f), E=cpfE(f), direct=E.some(function(p){return p.type==='direct'});
  var noms=E.map(function(p){return p.nom});
  var t1=esc(f.nom)+' est une prop firm '+({forex:'de forex et de CFD',crypto:'de crypto'}[cpfMarcheDe(f)]||'de futures')+' basée '+esc(cpfPays(f))+(f.annee?', lancée en '+f.annee:'')+'. '
    +'Elle propose '+E.length+' formule'+(E.length>1?'s':'')+(noms.length<=5?' ('+esc(cpfListe(noms))+')':'')
    +(s.tailles.length?', en comptes de '+cpfK(s.tailles[0])+(s.tailles.length>1?' à '+cpfK(s.tailles[s.tailles.length-1]):''):'')
    +(direct?', dont des comptes directs, sans évaluation':'')+'.';
  var dd=s.dd.map(function(d){return {EOD:'EOD (fin de journée)',TRAIL:'trailing intraday',BALANCE:'trailing sur le solde',STATIC:'statique',INTRADAY:'intraday'}[d]||d});
  var t2='Côté drawdown : '+esc(cpfListe(dd))+'.'+(s.split?' En financé, le profit split le plus courant est '+esc(s.split)+'.':'')
    +(s.min?' Le compte le moins cher démarre à '+cpfUSD(s.min.prix,s.min.prix%1?2:0)+' ('+esc(s.min.p.nom)+' '+cpfK(s.min.l.t)+').':'');
  return '<p>'+t1+'</p><p>'+t2+'</p>';
}
function cpfPourContreAuto(f){
  var P=[],C=[], L=cpfLignesE(f), s=cpfStats(f), F=[];
  cpfFi(f).forEach(function(p){p.tailles.forEach(function(l){F.push({p:p,l:l})})});
  var sty=function(rx){return (f.styles||[]).find(function(x){return rx.test(x.l)})};
  if(L.length&&L.every(function(x){return !(Number(x.l.activation)>0)}))P.push('Aucun frais d’activation pour passer en compte financé');
  else{var a=cpfUniq(L.filter(function(x){return Number(x.l.activation)>0}).map(function(x){return x.l.activation}));if(a.length)C.push('Frais d’activation de '+cpfListe(a.map(function(v){return cpfUSD(v)}))+' sur certaines formules')}
  var sc=cpfUniq(L.filter(function(x){return cpfConstanceCat(x.l)==='aucune'}).map(function(x){return x.p.nom}));
  if(sc.length)P.push('Pas de règle de constance en évaluation'+(sc.length<cpfE(f).length?' sur '+cpfListe(sc):''));
  var st=cpfUniq(L.filter(function(x){return cpfConstanceCat(x.l)==='stricte'}).map(function(x){return x.l.constance+' %'}));
  if(st.length)C.push('Constance stricte en évaluation ('+cpfListe(st)+')');
  if(L.some(function(x){return x.l.jours!=null&&x.l.jours<=1}))P.push('Évaluation validable dès 1 jour de trading');
  var q=cpfUniq(F.filter(function(x){return /quotidien|dès 1 jour|same-day|jour même/i.test(x.l.frequence)}).map(function(x){return x.p.nom}));
  if(q.length)P.push('Payouts quotidiens possibles'+(q.length<cpfFi(f).length?' sur '+cpfListe(q):''));
  if(F.some(function(x){return cpfSplitNum(x.l.split)>=90}))P.push('Profit split de 90 % ou plus');
  else if(F.length&&F.every(function(x){return cpfSplitCat(x.l.split)==='80'}))C.push('Profit split plafonné à 80/20');
  if(s.min&&s.min.prix<=60)P.push('Prix d’entrée bas : dès '+cpfUSD(s.min.prix,s.min.prix%1?2:0));
  if(F.some(function(x){return /buffer/i.test(x.l.buffer)&&!/^aucun/i.test(x.l.buffer)}))C.push('Un buffer à constituer avant certains retraits');
  if(L.some(function(x){return x.l.ddType==='TRAIL'})&&!L.some(function(x){return x.l.ddType!=='TRAIL'}))C.push('Drawdown trailing intraday sur toutes les formules');
  if(L.some(function(x){return x.l.ddType==='BALANCE'})&&!L.some(function(x){return x.l.ddType!=='BALANCE'}))C.push('Drawdown trailing sur le solde sur toutes les formules : chaque trade clôturé à un nouveau plus haut le remonte');
  if(F.some(function(x){return x.l.ddType==='TRAIL'})&&L.some(function(x){return x.l.ddType==='EOD'}))C.push('Certaines formules passent en trailing intraday une fois financées');
  var n=sty(/news/i); if(n&&n.s==='ok')P.push('News économiques autorisées'); else if(n&&n.s==='interdit')C.push('Trading des news interdit');
  var b=sty(/bots|algo/i); if(b&&b.s==='interdit')C.push('Bots et algos interdits'); else if(b&&b.s==='ok')P.push('Bots et algos autorisés');
  if(L.some(function(x){return x.l.dll})&&!L.some(function(x){return !x.l.dll}))C.push('Daily Loss Limit sur toutes les formules');
  var t=f.trust||{};
  if(t.note>=4.5)P.push('Très bien notée sur Trustpilot ('+String(t.note).replace('.',',')+'/5'+(t.avis?', '+cpfMille(t.avis)+' avis':'')+')');
  else if(t.note&&t.note<4)C.push('Note Trustpilot moyenne ('+String(t.note).replace('.',',')+'/5)');
  if((f.paysInterdits||[]).length>=80)C.push('Beaucoup de pays exclus ('+f.paysInterdits.length+')');
  return {pour:P.slice(0,6),contre:C.slice(0,6)};
}
function cpfPourQuiAuto(f){
  var L=cpfLignesE(f), R=[], sty=function(rx){return (f.styles||[]).find(function(x){return rx.test(x.l)})};
  if(L.some(function(x){return x.l.ddType==='EOD'&&cpfConstanceCat(x.l)==='aucune'}))R.push('Aux débutants qui veulent un drawdown de fin de journée sans règle de constance');
  if(L.some(function(x){return x.l.jours!=null&&x.l.jours<=2}))R.push('À ceux qui veulent valider leur évaluation vite');
  var sc=sty(/^scalping/i); if(sc&&sc.s==='ok')R.push('Aux scalpeurs ('+(f.scalping||'scalping autorisé').toLowerCase()+')');
  var n=sty(/news/i); if(n&&n.s==='ok')R.push('Aux traders de news');
  var s=cpfStats(f); if(s.min&&s.min.prix<=80)R.push('Aux petits budgets : un premier compte dès '+cpfUSD(s.min.prix,s.min.prix%1?2:0));
  if(cpfE(f).some(function(p){return p.type==='direct'}))R.push('À ceux qui préfèrent un compte direct, sans évaluation');
  var q=cpfUniq([].concat.apply([],cpfFi(f).map(function(p){return p.tailles.filter(function(l){return /quotidien|dès 1 jour|same-day|jour même/i.test(l.frequence)}).map(function(){return p.nom})})));
  if(q.length)R.push('À ceux qui veulent retirer vite : payouts quotidiens sur '+cpfListe(q));
  var dd=cpfUniq(L.map(function(x){return x.l.ddType}));
  if(dd.length>1)R.push('À ceux qui veulent choisir leur type de drawdown ('+dd.join(' ou ')+')');
  if(!R.length)R.push('À tous les profils : compare les formules ci-dessus pour trouver la tienne');
  return R;
}
function cpfFaqAuto(f){
  var s=cpfStats(f), E=cpfE(f), pr=cpfPromoFirme(f), Q=[];
  Q.push(['Quel drawdown utilise '+f.nom+' ?',E.map(function(p){return p.nom+' : '+cpfUniq(p.tailles.map(function(l){return CPF_DD[l.ddType]||l.ddType})).join(', ')}).join(' · ')+'.']);
  if(s.splits.length)Q.push(['Quel est le profit split chez '+f.nom+' ?',cpfFi(f).map(function(p){return p.nom+' : '+cpfUniq(p.tailles.map(function(l){return l.split})).join(' / ')}).join(' · ')+'.']);
  if(s.min){var mx=cpfLignesE(f).reduce(function(m,x){return x.prix!=null&&x.prix>m?x.prix:m},0);
    Q.push(['Combien coûte une évaluation '+f.nom+' ?','De '+cpfUSD(s.min.prix,s.min.prix%1?2:0)+' à '+cpfUSD(mx,mx%1?2:0)+' selon la formule et la taille du compte, hors frais d’activation.'])}
  if(f.comptesMax)Q.push(['Combien de comptes peut-on avoir chez '+f.nom+' ?',f.comptesMax+'.']);
  var sc=(f.styles||[]).find(function(x){return /^scalping/i.test(x.l)});
  if(sc)Q.push(['Le scalping est-il autorisé chez '+f.nom+' ?',cpfPt((CPF_ETATS[sc.s]||[sc.t])[0]+(f.scalping?' : '+f.scalping:''))]);
  Q.push(['Y a-t-il un code promo '+f.nom+' ?',pr?(pr.code?'Oui : le code '+pr.code:pr.cache?'Oui, une remise est en cours ; son code arrive bientôt sur Minotor':'Oui, une remise sans code')+(pr.remises.length?' ('+pr.remises.join(', ')+')':'')+' sur '+cpfListe(pr.plans)+(pr.fin?', jusqu’au '+pr.fin:'')+'.':'Pas de code officiel en ce moment.']);
  return Q;
}

/* ─── La page ───
   Un bandeau vivant à la couleur de la firme (aurore, logo cerclé, score Minotor en anneau,
   ticket du code promo), l'essentiel en six tuiles à icône dont les chiffres montent, une
   navigation qui suit la lecture, puis dix sections qui apparaissent au défilement, chacune
   avec ses graphiques : cartes des formules, tuiles par taille, drawdown dessiné, horloge de
   clôture, frise du financé, notes en anneaux… Rien ne bouge en mouvement réduit. */
var CPX_PC=['#1D7443','#A58BFF','#F0B44C','#5B9DFF','#FF6FB1','#4FD1E8'];
var CPX_GI={
  prix:'<circle cx="12" cy="12" r="8.5"/><path d="M14.5 9.5c-.6-.9-1.5-1.3-2.5-1.3-1.5 0-2.6.8-2.6 1.9 0 2.7 5.2 1.3 5.2 4 0 1.1-1.1 1.9-2.6 1.9-1.1 0-2-.4-2.6-1.3M12 6.5v1.7M12 15.8v1.7"/>',
  dd:'<path d="M3 6l5 5 4-3 5 6 4-3"/><path d="M3 19h18" stroke-dasharray="2 3"/>',
  split:'<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5V12l6 6"/>',
  formules:'<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  payout:'<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 9.5v5M18 9.5v5"/>',
  comptes:'<rect x="4" y="7" width="13" height="11" rx="2"/><path d="M8 4h10a2 2 0 0 1 2 2v9"/>',
  flux:'<path d="M4 12h3l2-6 4 12 2-6h5"/>',
  annee:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  siege:'<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
  tailles:'<path d="M4 18h16M6 18v-4M10 18V9M14 18v-6M18 18V5"/>',
  horloge:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>',
  news:'<path d="M5 5h11v14H6a1 1 0 0 1-1-1z"/><path d="M16 9h3v9a1 1 0 0 1-2 0M8 9h5M8 12.5h5M8 16h3"/>',
  ok:'<path d="M5 12.5l4.5 4.5L19 7.5"/>', x:'<path d="M7 7l10 10M17 7L7 17"/>', warn:'<path d="M12 7v6M12 16.5h.01"/>',
  eval:'<path d="M12 3l2.4 5 5.6.8-4 3.9.9 5.5L12 15.6 7.1 18.2l.9-5.5-4-3.9 5.6-.8z"/>',
  act:'<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  trade:'<path d="M4 17l5-5 4 4 7-8"/><path d="M15 8h5v5"/>',
  pour:'<circle cx="12" cy="8" r="3.5"/><path d="M5 20c.8-3.8 3.6-6 7-6s6.2 2.2 7 6"/>',
  promo:'<path d="M4 12V5a1 1 0 0 1 1-1h7l8 8-8 8z"/><circle cx="8.5" cy="8.5" r="1.3"/>',
  aide:'<circle cx="12" cy="12" r="8.5"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.5M12 16.5h.01"/>',
  monde:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.6 3.6 5.4 3.6 8.5s-1.1 5.9-3.6 8.5c-2.5-2.6-3.6-5.4-3.6-8.5s1.1-5.9 3.6-8.5z"/>',
  sommeil:'<path d="M19 14.5A7.5 7.5 0 1 1 9.5 5a6 6 0 0 0 9.5 9.5z"/>',
  lune:'<path d="M19 14.5A7.5 7.5 0 1 1 9.5 5a6 6 0 0 0 9.5 9.5z"/>', cal:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>'
};
function cpxGI(k,cls){return '<svg class="cpx-gi '+(cls||'')+'" viewBox="0 0 24 24" aria-hidden="true">'+(CPX_GI[k]||'')+'</svg>'}
/* Un chiffre qui monte de 0 à sa valeur quand il paraît (data-cpt). */
function cpxCpt(v,usd,dec){
  if(v==null||isNaN(v))return '—';
  dec=dec==null?(usd&&v%1?2:0):dec;
  return '<span class="cpx-cpt" data-cpt="'+v+'" data-u="'+(usd?1:0)+'" data-d="'+dec+'">'+(usd?cpfUSD(v,dec):cpxNbD(v,dec))+'</span>';
}
function cpxNbD(v,d){return Number(v).toLocaleString('fr-FR',{minimumFractionDigits:d||0,maximumFractionDigits:d||0})}
/* Un anneau qui se remplit (part de 0 à 1). */
function cpxAnneauSVG(part,r,cls){
  var C=2*Math.PI*r, o=C*(1-Math.max(0,Math.min(1,part)));
  return '<svg viewBox="0 0 '+(2*r+12)+' '+(2*r+12)+'" class="'+(cls||'')+'" aria-hidden="true"><circle cx="'+(r+6)+'" cy="'+(r+6)+'" r="'+r+'" class="tr"/>'
    +'<circle cx="'+(r+6)+'" cy="'+(r+6)+'" r="'+r+'" class="fi cpx-ar" style="--c0:'+C.toFixed(1)+'" stroke-dasharray="'+C.toFixed(1)+'" stroke-dashoffset="'+o.toFixed(1)+'"/></svg>';
}
function cpxPrixCourt(v){return v==null?'—':cpfUSD(v,v%1?2:0)}

function cpfGuideHTML(f){
  var g=f.guide||{}, s=cpfStats(f), pr=cpfPromoFirme(f), t=f.trust||{}, E=cpfE(f), note=cpfNoteFirme(f), fc=cpfCouleur(f);
  var etoiles=t.note?'<span class="cpf-stars" style="--n:'+(t.note/5*100).toFixed(0)+'%" aria-hidden="true">★★★★★</span>':'';
  var dd=s.dd.length>1?'Au choix':(s.dd[0]||'—');
  var freq=cpfUniq([].concat.apply([],cpfFi(f).map(function(p){return p.tailles.map(function(l){return l.frequence})})))[0]||'';
  var nbT=cpfLignesE(f).length;
  var anneau=note!=null?'<div class="cpx-gn">'+cpxAnneauSVG(note/10,46)+'<b>'+cpxCpt(note,false,0)+'<small>/10</small></b><span>Score Minotor</span></div>':'';
  var rem=pr?String(pr.remises[0]||'').replace(/^-/,'').replace(/^(\d+)\s*%/,'−$1 %'):'';
  var ticket='<div class="cpx-tk cpf-g-card-h'+(pr?'':' vide')+'">'+(pr
      ?'<div class="cpx-tk-g"><span class="cpf-lbl">Code promo</span><strong>'+esc(rem||'Promo')+'</strong><small>'+esc(pr.tout?'sur toute la gamme':'sur '+cpfListe(pr.plans))+'</small></div>'
        +'<div class="cpx-tk-d">'+(pr.code?cpfCode(pr.code,pr.remises[0]):'<b class="cpf-sanscode">'+(pr.cache?'Code à venir':'Remise sans code')+'</b>')+(pr.fin?'<small>jusqu’au '+esc(pr.fin)+'</small>':'')+'</div>'
      :'<div class="cpx-tk-g"><span class="cpf-lbl">Code promo</span><small>Pas de code officiel en ce moment.</small></div>')+'</div>';
  var tuile=function(ic,lib,val,sous,cls){return '<div><i class="cpx-ess-i">'+cpxGI(ic)+'</i><span>'+lib+'</span><b class="'+(cls||'')+'">'+val+'</b><small>'+sous+'</small></div>'};
  return '<div class="cpf-g cpx-gp" data-casse="non" style="--fc:'+esc(fc)+'">'
  +'<div class="cpx-gh cpx-rv">'
    +'<div class="cpx-gh-fx" aria-hidden="true"><i class="a1"></i><i class="a2"></i><i class="a3"></i><span class="cpx-gh-gr"></span></div>'
    +(f.logo?'<img class="cpx-gh-wm" src="'+esc(f.logo)+'" alt="" aria-hidden="true">':'')
    +'<button type="button" class="cpf-back" onclick="cpfAller(\'guides\')">← Tous les guides</button>'
    +'<div class="cpx-gh-in"><div class="cpx-gh-l">'
      +'<div class="cpx-gh-id"><span class="cpx-gh-logo"><i aria-hidden="true"></i>'+cpfLogo(f,'lg')+'</span><div><span class="cpx-eye">Guide Minotor</span><h1 data-carre>'+esc(f.nom)+'</h1>'
        +'<p class="cpf-g-by">'+(f.majLe?'Mis à jour le '+esc(cpfDateFr(f.majLe)):'Fiche Minotor')+'</p></div></div>'
      +'<div class="cpf-g-meta"><span class="cpf-tag">'+cpfDrapeau(f.pays)+' '+esc(f.paysNom||'')+(f.annee?' · depuis '+f.annee:'')+'</span>'
        +(cpfStatsMembres(f)?'<span class="cpf-tag cpf-tag-m" data-tip="Réussite des évaluations chez les membres Minotor">'+cpfStatsMembres(f).reussite+' % de réussite chez les membres</span>':'')
        +(t.note?'<a class="cpf-tp" href="'+esc(cpfUrl(t.url)||'#')+'" target="_blank" rel="noopener"><b>'+String(t.note).replace('.',',')+'</b>'+etoiles+'<span>'+(t.avis?cpfMille(t.avis)+' avis Trustpilot':'Trustpilot')+'</span></a>':'')+'</div>'
      +'<p class="cpf-g-acc">'+(g.accroche?esc(g.accroche):esc(f.nom)+' en clair : '+E.length+' formule'+(E.length>1?'s':'')+', '+nbT+' comptes, drawdown '+esc(s.dd.join(' / ')||'—')+(s.split?', profit split '+esc(cpfSplitCourt(s.split)):'')+'. Tout ce qu’il faut savoir avant d’acheter.')+'</p>'
      +'<div class="cpf-g-cta">'
        +(cpfUrl(f.lien||f.site)?'<a class="cpf-btn light" href="'+esc(cpfUrl(f.lien||f.site))+'" target="_blank" rel="noopener" onclick="cpfCompter&&cpfCompter(\'site\',\''+cpfJs(f.id)+'\')">Voir '+esc(f.nom)+' ↗</a>':'')
        +(cpfFirmeDuMode(f)?'<button type="button" class="cpf-btn ghost" onclick="cpfComparerFirme(\''+cpfJs(f.id)+'\')">Ses comptes dans le comparateur</button>':'')
        +(cpfUrl(f.faq)?'<a class="cpf-btn ghost" href="'+esc(cpfUrl(f.faq))+'" target="_blank" rel="noopener">FAQ officielle ↗</a>':'')
      +'</div></div>'
      +'<aside class="cpx-gh-r">'+anneau+ticket+'</aside></div></div>'
  +'<div class="cpx-ess cpx-rv cpx-st">'
    +tuile('prix','Prix d’entrée',s.min?cpxCpt(s.min.prix,true):'—',s.min?esc(s.min.p.nom+' '+cpfK(s.min.l.t)):'','vert')
    +tuile('dd','Drawdown',esc(dd),esc(s.dd.map(function(d){return CPF_DD[d]||d}).join(' ou ')))
    +tuile('split','Profit split',esc(cpfSplitCourt(s.split)||'—'),esc(s.splits.length>1?s.splits.length+' variantes selon la formule':'en compte financé'))
    +tuile('formules','Formules',cpxCpt(E.length),esc(E.length<=3?E.map(function(p){return p.nom}).join(' · '):E.slice(0,2).map(function(p){return p.nom}).join(' · ')+'…'))
    +tuile('payout','Payouts',esc(freq||'—'),'la règle la plus courante','petit')
    +tuile('comptes','Comptes max',esc(f.comptesMax||'—'),'en même temps','petit')
  +'</div>'
  +'<nav class="cpf-g-toc cpx-nav" aria-label="Sommaire"><div class="cpx-nav-l">'
    +CPF_SECTIONS.map(function(x){return '<a href="#cpf-s-'+x[0]+'" data-s="'+x[0]+'" onclick="event.preventDefault();cpfAncre(\''+x[0]+'\')"><svg viewBox="0 0 24 24" aria-hidden="true">'+(CPF_SIC[x[0]]||'')+'</svg>'+x[1]+'</a>'}).join('')
    +'</div><div class="cpf-g-prog"><i></i></div></nav>'
  +'<div class="cpf-g-content">'
    +cpfSecPresentation(f)+cpfSecEvals(f)+cpfSecRegles(f)+cpfSecStyles(f)+cpfSecPlateformes(f)
    +cpfSecCommissions(f)+cpfSecFinance(f)+cpfSecVerdict(f)+cpfSecSavoir(f)+cpfSecFaq(f)
    +'<p class="cpf-g-src">'+esc(f.source||'')+' Les règles des prop firms changent souvent : vérifie toujours sur le site officiel avant d’acheter.</p>'
  +'</div></div>';
}
/* Une section : son numéro, son icône, son titre (un nom, pas une question) et ce qu'on y trouve. */
var cpfSecF=null;
var CPF_SOUS_FX={plateformes:'Où tu trades.',commissions:'Ce que coûte un lot, et le levier.'};
var CPF_SOUS_CX={plateformes:'Où tu trades.',commissions:'Ce que coûte un trade, et le levier.'};
function cpfSec(id,n,titre,corps){
  var sous=((cpfSecF&&cpfForex(cpfSecF)&&CPF_SOUS_FX[id])||(cpfSecF&&cpfCrypto(cpfSecF)&&CPF_SOUS_CX[id])||CPF_SOUS[id]||'').replace('{f}',cpfSecF?cpfSecF.nom:'');
  return '<section class="cpf-s cpx-s cpx-rv" id="cpf-s-'+id+'"><header class="cpx-s-h"><i class="cpx-s-ic" aria-hidden="true"><svg viewBox="0 0 24 24">'+(CPF_SIC[id]||'')+'</svg></i>'
    +'<div><h2>'+esc(CPF_SECTIONS[n-1][1])+'</h2>'+(sous?'<p>'+esc(sous)+'</p>':'')+'</div><span class="cpx-s-n" aria-hidden="true">'+(n<10?'0':'')+n+'</span></header>'+corps+'</section>';
}
/* Les textes du guide : en mode Scalping, ceux qu'une firme écrit pour le scalping (f.guide.scalping) passent devant les siens,
   champ par champ (une firme pensée pour le swing ne se lit pas pareil pour un scalpeur). */
function cpfGuideTxt(f){
  var g=f&&f.guide||{}, sc=!cpf.swing&&g.scalping;
  if(!sc)return g;
  var o=Object.assign({},g);
  if(String(sc.intro||'').trim())o.intro=sc.intro;
  if(sc.pour&&sc.pour.length)o.pour=sc.pour;
  if(sc.contre&&sc.contre.length)o.contre=sc.contre;
  if(String(sc.pourQui||'').trim())o.pourQui=sc.pourQui;
  return o;
}
function cpfSecPresentation(f){
  cpfSecF=f;
  var g=cpfGuideTxt(f), s=cpfStats(f), flux=cpfUniq([].concat.apply([],cpfLignesE(f).map(function(x){return x.l.plateformes||[]})));
  var age=f.annee?Math.max(0,new Date().getFullYear()-f.annee):null;
  var ligne=function(ic,lib,val){return '<div class="cpx-id-r"><i>'+cpxGI(ic)+'</i><span>'+lib+'</span><b>'+val+'</b></div>'};
  return cpfSec('presentation',1,'',
    '<div class="cpx-bref"><div class="cpx-bref-t">'+(g.intro?cpfTexte(g.intro):cpfIntroAuto(f))
      +(s.tailles.length?'<div class="cpx-bref-tl"><span>Les tailles de compte</span><div class="cpx-st">'+s.tailles.map(function(t){return '<i class="cpx-t">'+cpfK(t)+'</i>'}).join('')+'</div></div>':'')+'</div>'
    +'<aside class="cpx-id"><div class="cpx-id-h">'+cpfLogo(f,'md')+'<span><b>'+esc(f.nom)+'</b><small>Carte d’identité</small></span></div>'
      +ligne('annee','Création',f.annee?f.annee+(age?' <small>· '+age+' an'+(age>1?'s':'')+'</small>':''):'—')
      +ligne('siege','Siège',esc(f.paysNom||'—')+' '+cpfDrapeau(f.pays))
      +ligne('comptes','Comptes max',esc(f.comptesMax||'—'))
      +'<div class="cpx-id-r col"><i>'+cpxGI('flux')+'</i><span>'+(!cpfFutures(f)?'Plateformes':'Flux de données')+'</span><div class="cpx-id-pl">'+(flux.length?flux.map(function(id){var p=cpfPlateforme(id);
        return '<em>'+(p.logo?'<img src="'+esc(p.logo)+'" alt="">':'')+esc(p.nom)+'</em>'}).join(''):'—')+'</div></div>'
    +'</aside></div>');
}
function cpfOngletsPlans(f,plans,cle,fn){
  var i=Math.min(cpf[cle][f.id]||0,plans.length-1);
  return {i:i,html:plans.length>1?'<div class="cpf-ptabs" role="tablist">'+plans.map(function(p,k){
    return '<button type="button" role="tab" aria-selected="'+(k===i)+'" class="'+(k===i?'on':'')+'" onclick="cpf.'+cle+'[\''+cpfJs(f.id)+'\']='+k+';cpfGuideMaj(\''+fn+'\')"><i class="cpf-pdot c'+(k%6)+'"></i>'+esc(p.nom)+'</button>';
  }).join('')+'</div>':''};
}
function cpfGuideMaj(sec){
  // Dans l'aperçu de l'admin, la fiche affichée est la copie de travail, pas la fiche en ligne.
  var ap=document.querySelector('.cpf-apercu'), f=ap&&typeof cpfAdm!=='undefined'&&cpfAdm.edit?cpfAdm.edit:cpfFirme(cpf.guide);
  var el=(ap||document).querySelector('#cpf-s-'+sec); if(!f||!el)return;
  var tmp=document.createElement('div');
  tmp.innerHTML=sec==='evaluations'?cpfSecEvals(f):cpfSecFinance(f);
  var n=tmp.firstChild; n.classList.add('deja'); el.replaceWith(n);
  // Les barres et les anneaux de la formule choisie se dessinent de nouveau
  requestAnimationFrame(function(){requestAnimationFrame(function(){cpxVoir(n)})});
}
/* Les formules : une carte par formule (elle choisit la formule détaillée), puis une tuile
   par taille avec ses barres objectif / drawdown, et le tableau complet replié. */
function cpfSecEvals(f){
  var E=cpfE(f); if(!E.length)return cpfSec('evaluations',2,'','<p class="cpf-mu">Aucune formule renseignée.</p>');
  var all=cpfLignesE(f).map(function(x){return x.prix}).filter(function(x){return x!=null}), gmin=Math.min.apply(null,all), gmax=Math.max.apply(null,all), span=gmax-gmin||1;
  var i=Math.min(cpf.gPlan[f.id]||0,E.length-1), p=E[i], l0=p.tailles[0]||{};
  var cartes='<div class="cpx-fm cpx-st" role="tablist">'+E.map(function(q,k){
    var v=q.tailles.map(cpfPrix).filter(function(x){return x!=null}), a=v.length?Math.min.apply(null,v):null, b=v.length?Math.max.apply(null,v):null, m=q.tailles[0]||{};
    var cons=m.constance==null||m.constance>=100?'Sans constance':'Constance '+m.constance+' %';
    return '<button type="button" role="tab" aria-selected="'+(k===i)+'" class="cpx-fm-c'+(k===i?' on':'')+'" style="--pc:'+CPX_PC[k%6]+'" onclick="cpf.gPlan[\''+cpfJs(f.id)+'\']='+k+';cpfGuideMaj(\'evaluations\')">'
      +'<span class="cpx-fm-h"><i class="cpf-pdot c'+(k%6)+'"></i><b>'+esc(q.nom)+'</b>'+(q.type==='direct'?'<em class="cpf-direct">Direct</em>':'')+(cpfNoteFormule(f,q)!=null?'<span class="cpx-fm-n">'+cpfNoteFormule(f,q)+'<small>/10</small></span>':'')+'</span>'
      +'<span class="cpx-fm-p"><small>dès</small><strong>'+(a!=null?cpxCpt(a,true):'—')+'</strong>'+(b!=null&&b!==a?'<small>à '+cpxPrixCourt(b)+'</small>':'')+'</span>'
      +'<span class="cpx-fm-r" aria-hidden="true"><i class="cpx-bw" style="left:'+(a!=null?(a-gmin)/span*100:0).toFixed(1)+'%;width:'+(a!=null?Math.max(3,(b-a)/span*100):0).toFixed(1)+'%"></i></span>'
      +'<span class="cpx-fm-t"><i class="cpf-ddt dd-'+esc(String(m.ddType||'').toLowerCase())+'">'+esc(m.ddType||'')+'</i><span>'+esc(cons)+'</span><span>'+(Number(m.activation)>0?'Activation '+cpfUSD(m.activation):'Sans activation')+'</span></span>'
    +'</button>';
  }).join('')+'</div>';
  var cons=l0.constance==null||l0.constance>=100?'aucune règle de constance':'une constance de '+l0.constance+' %';
  var desc=p.avis?esc(p.avis):'La formule <b>'+esc(p.nom)+'</b> utilise un drawdown <b>'+esc((CPF_DD[l0.ddType]||l0.ddType||'').toLowerCase())+'</b>, avec '+cons
    +(l0.jours!=null?' et '+l0.jours+' jour'+(l0.jours>1?'s':'')+' minimum':'')+'. '
    +(Number(l0.activation)>0?'Activation à '+cpfUSD(l0.activation)+' une fois l’évaluation réussie.':'Aucun frais d’activation.')
    +(p.type==='direct'?' Compte direct : pas d’évaluation à passer.':'');
  var mx=Math.max.apply(null,p.tailles.map(function(l){return Math.max(l.dd||0,l.objectif||0)}))||1, promo=p.tailles.some(cpfPromoActive);
  var tuiles='<div class="cpx-tl cpx-st">'+p.tailles.map(function(l){
    var px=cpfPrix(l), r=l.dd&&l.objectif?l.objectif/l.dd:null, rem=cpxRemise(l);
    return '<div class="cpx-tl-c"><div class="cpx-tl-h"><i class="cpx-t">'+cpfK(l.t)+'</i><span><strong>'+(px!=null?cpxCpt(px,true,2):'—')+'</strong>'
        +'<small>'+(cpfPromoActive(l)&&l.prix!=null?'<s>'+cpfUSD(l.prix)+'</s>':'prix public')+(rem>0?'<em>−'+rem+' %</em>':'')+'</small></span></div>'
      +'<div class="cpx-tl-b"><span>'+(cpfObjectifs(l).length>1?'Objectifs':'Objectif')+'<b>'+cpfObjTxt(l)+'</b></span><i class="g"><u class="cpx-bw" style="width:'+((l.objectif||0)/mx*100).toFixed(0)+'%"></u></i></div>'
      +'<div class="cpx-tl-b"><span>Drawdown<b>'+(l.dd!=null?cpfUSD(l.dd):'—')+'</b></span><i class="r"><u class="cpx-bw" style="width:'+((l.dd||0)/mx*100).toFixed(0)+'%"></u></i></div>'
      +'<div class="cpx-tl-f">'+(r?'<span><b>'+cpxNb(r)+'×</b> le DD</span>':'')+'<span>'+esc(l.sizing||'—')+'</span><span>'+(l.dll?'DLL '+cpfUSD(l.dll):'Sans DLL')+'</span></div>'
    +'</div>';
  }).join('')+'</div>';
  var table='<details class="cpx-det"><summary>Le tableau complet<i aria-hidden="true"></i></summary><div class="cpf-gt"><table><thead><tr><th>Taille</th><th>Constance</th><th>Contrats max</th><th>Drawdown '+esc(l0.ddType||'')+'</th><th>Objectif</th><th>DLL</th><th>Activation</th><th>Prix'+(promo?' avec code':'')+'</th></tr></thead><tbody>'
    +p.tailles.map(function(l){
      return '<tr><td><b>'+cpfK(l.t)+'</b></td><td>'+(l.constance==null||l.constance>=100?'Aucune':l.constance+' %')+(l.jours!=null?' / '+l.jours+' j min':'')+'</td><td>'+esc(l.sizing||'—')+'</td><td>'+cpfUSD(l.dd)+'</td><td>'+cpfObjTxt(l)+'</td><td>'+(l.dll?cpfUSD(l.dll):'—')+'</td><td>'+(Number(l.activation)>0?cpfUSD(l.activation):'0 $')+'</td><td>'+cpfPrixHTML(l)+'</td></tr>';
    }).join('')+'</tbody></table></div></details>';
  return cpfSec('evaluations',2,'',
    '<p>'+E.length+' formule'+(E.length>1?'s':'')+(E.length>1?' : choisis-en une pour voir ses comptes, taille par taille.':'.')+'</p>'
    +cartes+'<h3 style="--pc:'+CPX_PC[i%6]+'">Comptes '+esc(p.nom)+'</h3><p>'+desc+'</p>'+tuiles+table);
}
/* Le drawdown dessiné : un solde sur quatre séances et le seuil de liquidation qui le suit
   (ou pas) selon le type. */
var CPX_SOLDE=[100,101.5,103,102,104,106,105,104.5,105.5,105, 105,107,109,108,106,105,104,105.5,106,106.5, 106.5,105,103,104,102.5,103.5,105,107,108,109, 109,111,110,112,113,111.5,110,111,112.5,113];
function cpxDDGraphe(type){
  var S=CPX_SOLDE, n=S.length, dd=8, W=320, H=132, lo=89, hi=115;
  var X=function(i){return 8+i*(W-16)/(n-1)}, Y=function(v){return 10+(hi-v)/(hi-lo)*(H-22)};
  var seuil=[], pic=S[0], clo=S[0], fige=false, fer=[];
  S.forEach(function(v,i){
    if(type==='STATIC')seuil.push(S[0]-dd);
    else if(type==='EOD'){seuil.push(clo-dd);if(i%10===9)clo=Math.max(clo,v)}
    // sur le solde : un trade se ferme tous les trois points (et à la fin de chaque séance) ; le seuil monte au plus haut des
    // soldes clôturés, jamais avec l'équité en cours, et se fige au solde de départ
    else if(type==='BALANCE'){var f=i%3===2||i%10===9;if(f){fer.push(i);clo=Math.max(clo,v)}seuil.push(Math.min(clo-dd,S[0]))}
    else{pic=Math.max(pic,v);var s=pic-dd;if(type==='INTRADAY'&&s>=S[0]){fige=true}seuil.push(type==='INTRADAY'&&fige?Math.min(s,S[0]):s)}
  });
  var ligne=function(A){return A.map(function(v,i){return (i?'L':'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1)}).join(' ')};
  var marche='M'+X(0).toFixed(1)+' '+Y(seuil[0]).toFixed(1);
  if(type==='EOD'||type==='BALANCE')seuil.forEach(function(v,i){if(i&&v!==seuil[i-1])marche+=' L'+X(i).toFixed(1)+' '+Y(seuil[i-1]).toFixed(1)+' L'+X(i).toFixed(1)+' '+Y(v).toFixed(1)});
  var pS=type==='EOD'||type==='BALANCE'?marche+' L'+X(n-1).toFixed(1)+' '+Y(seuil[n-1]).toFixed(1):ligne(seuil);
  var fermes=fer.map(function(i){return '<circle cx="'+X(i).toFixed(1)+'" cy="'+Y(S[i]).toFixed(1)+'" r="2.2" class="clo"/>'}).join('');
  var aire=ligne(S)+' L'+X(n-1).toFixed(1)+' '+(H-2)+' L'+X(0).toFixed(1)+' '+(H-2)+' Z';
  var jours='';for(var j=1;j<4;j++)jours+='<line x1="'+X(j*10-.5).toFixed(1)+'" x2="'+X(j*10-.5).toFixed(1)+'" y1="6" y2="'+(H-2)+'" class="j"/>';
  var id='cpxdd'+type+Math.random().toString(36).slice(2,6);
  return '<svg class="cpx-ddv" viewBox="0 0 '+W+' '+H+'" aria-hidden="true"><defs><linearGradient id="'+id+'" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#F3DC8A" stop-opacity=".28"/><stop offset="1" stop-color="#F3DC8A" stop-opacity="0"/></linearGradient></defs>'
    +jours+'<path d="'+aire+'" fill="url(#'+id+')" class="aire"/><path d="'+ligne(S)+'" class="solde" pathLength="1"/><path d="'+pS+'" class="seuil" pathLength="1"/>'+fermes
    +'<circle cx="'+X(n-1).toFixed(1)+'" cy="'+Y(S[n-1]).toFixed(1)+'" r="3.5" class="pt"/></svg>';
}
function cpfSecRegles(f){
  var E=cpfE(f), s=cpfStats(f), F=[];
  cpfFi(f).forEach(function(p){p.tailles.forEach(function(l){F.push(l)})});
  var types='<div class="cpx-ddt cpx-st">'+s.dd.map(function(d){
    return '<div class="cpx-ddt-c"><div class="cpx-ddt-h"><i class="cpf-ddt dd-'+esc(d.toLowerCase())+'">'+esc(d)+'</i><b>'+esc(CPF_DD[d]||d)+'</b></div>'+cpxDDGraphe(d)
      +'<div class="cpx-ddt-l"><span class="s">Ton solde</span><span class="l">Seuil de liquidation</span>'+(d==='EOD'?'<span class="j">Clôture de séance</span>':d==='BALANCE'?'<span class="c">Trade clôturé</span>':'')+'</div><p>'+esc(CPF_DD_TXT[d]||'')+'</p></div>';
  }).join('')+'</div>';
  var cartes='<div class="cpf-ddg cpx-st">'+E.slice(0,6).map(function(p,k){
    var mx=Math.max.apply(null,p.tailles.map(function(l){return Math.max(l.dd||0,l.objectif||0)}))||1;
    return '<div class="cpf-ddc" style="--pc:'+CPX_PC[k%6]+'"><b><i class="cpf-pdot c'+(k%6)+'"></i>'+esc(p.nom)+'</b>'+p.tailles.map(function(l){
      var r=l.dd&&l.objectif?(l.objectif/l.dd):null;
      return '<div class="cpf-ddr"><span>'+cpfK(l.t)+(r?'<em>×'+cpxNb(r)+'</em>':'')+'</span>'
        +'<div><i class="r cpx-bw" style="width:'+((l.dd||0)/mx*100).toFixed(0)+'%"></i><small>'+cpfUSD(l.dd)+'</small></div>'
        +'<div><i class="g cpx-bw" style="width:'+((l.objectif||0)/mx*100).toFixed(0)+'%"></i><small>'+cpfObjTxt(l)+'</small></div></div>';
    }).join('')+'</div>';
  }).join('')+'</div><div class="cpx-leg"><span class="r">Drawdown</span><span class="g">Objectif</span><span>× = l’objectif rapporté au drawdown : plus il est haut, moins tu as droit à l’erreur.</span></div>';
  var anneaux='<div class="cpf-rings cpx-st">'+E.slice(0,6).map(function(p,k){
    var l=p.tailles[0]||{}, c=l.constance, aucune=c==null||c>=100;
    return '<div class="cpf-rc'+(aucune?' libre':'')+'" style="--pc:'+CPX_PC[k%6]+'">'+cpxAnneauSVG(aucune?1:c/100,26)
      +'<b>'+(aucune?cpxGI('ok'):cpxCpt(c)+'%')+'</b><span>'+esc(p.nom)+'</span><small>'+(aucune?'Aucune constance':(l.jours!=null?l.jours+' jours min':'Constance'))+'</small></div>';
  }).join('')+'</div>';
  var news=(f.styles||[]).find(function(x){return /news/i.test(x.l)}), fnews=cpfUniq(F.map(function(l){return l.news}));
  var ne=news?(CPF_ETATS[news.s]||['','warn']):null;
  var m=String(f.flat||'').match(/(\d{1,2})\s*[h:]\s*(\d{2})?/), hh=m?+m[1]:null, mm=m&&m[2]?+m[2]:0;
  var horloge=hh!=null?'<svg class="cpx-hor" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="27" class="c"/>'
      +[0,1,2,3,4,5,6,7,8,9,10,11].map(function(k){var a=k*Math.PI/6;return '<line x1="'+(32+Math.sin(a)*22).toFixed(1)+'" y1="'+(32-Math.cos(a)*22).toFixed(1)+'" x2="'+(32+Math.sin(a)*25).toFixed(1)+'" y2="'+(32-Math.cos(a)*25).toFixed(1)+'" class="g"/>'}).join('')
      +'<line x1="32" y1="32" x2="32" y2="17" class="h" style="--a:'+((hh%12)*30+mm/2)+'deg"/><line x1="32" y1="32" x2="32" y2="11" class="m" style="--a:'+(mm*6)+'deg"/><circle cx="32" cy="32" r="2.5" class="p"/></svg>':cpxGI('horloge','gros');
  var infos='<div class="cpx-inf cpx-st">'
    +'<div class="cpx-inf-c '+(ne?ne[1]:fnews.length?(cpfNewsCat(fnews[0])==='ok'?'ok':'warn'):'')+'"><i class="cpx-inf-i">'+cpxGI('news')+'</i><span>Les news</span><b>'+esc(news?(news.t||ne[0]):fnews.length?fnews[0]:'Non renseigné')+'</b>'
      +'<p>'+esc(news&&news.d?news.d:(news&&fnews.length?'En financé : '+fnews.join(' · ')+'.':fnews.length?'La règle en compte financé'+(fnews.length>1?' (selon la formule : '+fnews.slice(1).join(' · ')+').':'.'):'Vérifie la règle sur le site de la firme.'))+'</p></div>'
    +'<div class="cpx-inf-c"><i class="cpx-inf-h">'+horloge+'</i><span>Clôture des positions</span><b>'+cpxClotureTitre(f)+'</b><p>'+esc(cpxClotureTexte(f))+'</p></div>'
    +'<div class="cpx-inf-c"><i class="cpx-inf-i">'+cpxGI('comptes')+'</i><span>Comptes en même temps</span><b>'+esc(f.comptesMax||'—')+'</b><p>Le nombre de comptes que tu peux mener de front chez '+esc(f.nom)+'.</p></div>'
  +'</div>';
  return cpfSec('regles',3,'',
    '<h3>Le drawdown</h3><p>'+esc(f.nom)+' utilise '+(s.dd.length>1?s.dd.length+' types de drawdown en évaluation, selon la formule. Voici comment chacun suit ton solde :':'un drawdown '+esc((CPF_DD[s.dd[0]]||'').toLowerCase())+' en évaluation. Voici comment il suit ton solde :')+'</p>'+types
    +'<h3>Objectif et drawdown, taille par taille</h3>'+cartes
    +'<h3>La constance</h3><p>La constance limite la part d’une seule journée dans le profit total : au-delà, il faut continuer à trader pour diluer cette journée.</p>'+anneaux
    +(cpf.swing?'<h3>La nuit et le week-end</h3>'+cpxSwingGuideHTML(f):'')
    +'<h3>News, horaires et comptes</h3>'+infos);
}
/* La clôture des positions : l'heure de la firme (celle de Paris aujourd'hui), sauf pour les formules qui gardent la nuit. */
function cpxSwingPlans(f){var L=[];cpfE(f).concat(cpfFi(f)).forEach(function(p){var s=cpfSwing(p);if(s&&L.indexOf(p.nom.replace(/\s*·.*$/,''))<0&&s.nuit)L.push(p.nom.replace(/\s*·.*$/,''))});return L}
function cpxClotureTitre(f){
  var h=cpfFlat(f), tout=cpfE(f).length&&cpfE(f).every(function(p){return !!cpfSwing(p)}), we=cpfE(f).every(function(p){var s=cpfSwing(p);return s&&s.weekend});
  if(tout&&we)return 'Pas d’heure';
  return h?h.paris.replace(':','h'):'À la fermeture';
}
function cpxClotureTexte(f){
  var h=cpfFlat(f), sw=cpxSwingPlans(f), E=cpfE(f), tout=E.length&&E.every(function(p){return !!cpfSwing(p)}), we=E.every(function(p){var s=cpfSwing(p);return s&&s.weekend});
  if(tout&&we)return 'Toutes ses formules gardent ta position la nuit et le week-end.';
  var weL=E.filter(function(p){var s=cpfSwing(p);return s&&s.weekend}).map(function(p){return p.nom});
  if(tout&&weL.length)return 'Heure de Paris, le vendredi : ses formules gardent la nuit en semaine ; le week-end, seulement '+cpfListe(weL)+'.';
  if(tout)return 'Heure de Paris, le vendredi : ses formules gardent la nuit en semaine, jamais le week-end.';
  if(sw.length)return 'Heure de Paris, du lundi au vendredi, sauf '+cpfListe(sw)+' : la nuit'+(E.some(function(p){var s=cpfSwing(p);return s&&s.weekend})?' et le week-end':'')+' y sont permis.';
  return h?'Heure de Paris ('+h.ny+' à New York), du lundi au vendredi. Rien ne passe la nuit ni le week-end.':'Positions à clôturer avant la fermeture du marché.';
}
/* Le bloc du guide : chaque formule qui garde la nuit (la nuit, le week-end, la taille permise, la règle officielle), ou
   l'heure à laquelle tout se ferme ; et ce que la firme dit en plus (son live). */
function cpxSwingGuideHTML(f){
  var P=cpfE(f).filter(function(p){return !!cpfSwing(p)}), src=cpfUrl(f.swingSrc), h=cpfFlat(f);
  var lien=function(u){u=cpfUrl(u);return u?'<a class="cpx-sw-src" href="'+esc(u)+'" target="_blank" rel="noopener">La règle officielle ↗</a>':''};
  var e=function(ok,ic,lib){return '<span class="'+(ok?'ok':'non')+'">'+cpxGI(ic)+'<b>'+lib+'</b><i>'+(ok?'Permis':'Non')+'</i></span>'};
  if(!P.length)return '<div class="cpx-swg non cpx-st"><div class="cpx-swg-c">'+e(false,'lune','La nuit')+e(false,'cal','Le week-end')
      +'<p>'+esc('Tout se ferme chaque soir'+(h?' à '+h.paris+' (heure de Paris, '+h.ny+' à New York)':'')+' : pas de swing chez '+f.nom+'.')+'</p>'
      +(f.swingNote?'<p class="mu">'+esc(f.swingNote)+'</p>':'')+lien(src)+'</div></div>';
  var hors=cpfE(f).filter(function(p){return !cpfSwing(p)}).map(function(p){return p.nom});
  return '<div class="cpx-swg cpx-st">'+P.map(function(p){var s=cpfSwing(p);
      return '<div class="cpx-swg-c"><h4>'+esc(p.nom)+'</h4>'+e(s.nuit,'lune','La nuit')+e(s.weekend,'cal','Le week-end')
        +(s.limite?'<p><b>Taille la nuit</b> '+esc(s.limite)+'</p>':'')+(s.note?'<p class="mu">'+esc(s.note)+'</p>':'')+lien(s.src||src)+'</div>'}).join('')
    +'</div>'
    +(hors.length?'<p class="cpx-swg-n">'+esc(cpfListe(hors)+(hors.length>1?' se ferment':' se ferme')+' chaque soir'+(h?' à '+h.paris+' (heure de Paris)':'')+'.')+'</p>':'')
    +(f.swingNote?'<p class="cpx-swg-n">'+esc(f.swingNote)+'</p>':'');
}
function cpfSecStyles(f){
  var sw=cpfE(f).filter(function(p){return !!cpfSwing(p)}), toutes=sw.length&&sw.length===cpfE(f).length;
  var S=(cpf.swing?[{l:'Swing (garder la nuit)',s:toutes?'ok':sw.length?'condition':'interdit',t:toutes?'OK':sw.length?cpfListe(sw.map(function(p){return p.nom}))+' seulement':'Interdit',
    d:sw.length?cpfSwingDit(cpfSwing(sw[0])):(cpfFlat(f)?'Tout se ferme chaque soir à '+cpfFlat(f).paris+' (heure de Paris).':'Tout se ferme chaque soir.')}]:[]).concat(f.styles||[]);
  var n={ok:0,warn:0,bad:0};S.forEach(function(x){n[(CPF_ETATS[x.s]||['','warn'])[1]]++});
  return cpfSec('styles',4,'',
    '<div class="cpx-sty-r"><span class="ok"><b>'+n.ok+'</b> autorisé'+(n.ok>1?'s':'')+'</span><span class="warn"><b>'+n.warn+'</b> sous condition</span><span class="bad"><b>'+n.bad+'</b> interdit'+(n.bad>1?'s':'')+'</span>'
      +'<i aria-hidden="true"><u class="ok cpx-bw" style="width:'+(n.ok/S.length*100).toFixed(1)+'%"></u><u class="warn cpx-bw" style="width:'+(n.warn/S.length*100).toFixed(1)+'%"></u><u class="bad cpx-bw" style="width:'+(n.bad/S.length*100).toFixed(1)+'%"></u></i></div>'
    +'<div class="cpx-sty cpx-st">'+S.map(function(x){
      var e=CPF_ETATS[x.s]||['?','warn'], d=x.d||(/^scalping/i.test(x.l)&&f.scalping?f.scalping+'.':'');
      return '<div class="cpx-sty-c '+e[1]+'"><i class="cpx-sty-i">'+cpxGI(e[1]==='ok'?'ok':e[1]==='bad'?'x':'warn')+'</i><div><b>'+esc(x.l)+'</b><span class="cpf-pill '+e[1]+'">'+esc(x.t||e[0])+'</span>'+(d?'<p>'+esc(d)+'</p>':'')+'</div></div>';
    }).join('')+'</div>');
}
function cpfSecPlateformes(f){
  var L=cpfLignesE(f), flux=cpfUniq([].concat.apply([],L.map(function(x){return x.l.plateformes||[]})));
  var lic=cpfUniq(L.map(function(x){return x.l.licence}));
  if(!cpfFutures(f))return cpfSec('plateformes',5,'',
    '<h3>Plateformes de trading</h3>'+(flux.length?'<div class="cpx-pf cpx-st">'+flux.map(function(id){var p=cpfPlateforme(id);
      return '<div><span class="cpx-pf-l">'+(p.logo?'<img src="'+esc(p.logo)+'" alt="">':'<b>'+esc(p.nom.slice(0,2))+'</b>')+'</span><b>'+esc(p.nom)+'</b><small>Au choix</small></div>'}).join('')+'</div>':'<p class="cpf-mu">Non renseigné.</p>')
    +(f.instruments?'<h3>Ce qu’on y trade</h3><p>'+esc(cpfPt(f.instruments))+'</p>':''));
  return cpfSec('plateformes',5,'',
    '<h3>Flux de données</h3><div class="cpx-pf cpx-st">'+flux.map(function(id){var p=cpfPlateforme(id);
      return '<div><span class="cpx-pf-l">'+(p.logo?'<img src="'+esc(p.logo)+'" alt="">':'<b>'+esc(p.nom.slice(0,2))+'</b>')+'</span><b>'+esc(p.nom)+'</b><small>Flux de données</small></div>'}).join('')+'</div>'
    +'<h3>Plateformes fournies</h3>'+(lic.length?'<div class="cpx-pf lic cpx-st">'+lic.map(function(t){return '<div><span class="cpx-pf-l">'+cpxGI('ok')+'</span><b>'+esc(t)+'</b><small>Licence gratuite</small></div>'}).join('')+'</div>':'<p class="cpf-mu">Aucune licence de plateforme fournie.</p>'));
}
function cpfSecCommissions(f){
  var C=f.commissions||[], L=cpfLignesE(f);
  if(!cpfFutures(f)){var mx2=C.reduce(function(m,c){return Math.max(m,c.p||0)},0)||1;
    return cpfSec('commissions',6,'',
      (C.length?'<p>'+(cpfCrypto(f)?'Les frais d’un trade, en pourcentage de la valeur de la position, pour un aller-retour complet (ceux de l’exchange ou de la plateforme).'
        :'Commission par lot standard (100 000 unités sur le forex), pour un aller-retour complet.')+'</p><div class="cpf-comm cpx-st">'+C.map(function(c){
        // un montant par lot, aucune (le spread seulement), un pourcentage de la valeur, ou un taux que la firme ne publie pas
        var v=Number(c.p)>0?cpxCpt(c.p,true,2):(c.p===0||c.p==='0')?'Aucune':c.pct!=null&&c.pct!==''?esc(String(c.pct).replace('.',','))+' %':'Non publié';
        return '<div><span>'+esc(c.c)+'</span><b>'+v+'</b>'+(c.s?'<small>'+esc(c.s)+'</small>':'')+'<i class="cpx-bw" style="width:'+((Number(c.p)||0)/mx2*100).toFixed(0)+'%"></i></div>'}).join('')+'</div>'
        :'<p class="cpf-mu">Commissions non renseignées.</p>')
      +'<h3>Le levier</h3><p>'+esc(cpfPt(f.levier||'Non renseigné'))+'</p>')}
  var mx=C.reduce(function(m,c){return Math.max(m,c.p||0)},0)||1;
  var tailles=cpfUniq(L.map(function(x){return x.l.t})).sort(function(a,b){return a-b});
  var mini=function(t){var v=cpfUniq(L.filter(function(x){return x.l.t===t}).map(function(x){return x.l.sizing}));var n=Math.max.apply(null,v.map(function(z){var m=String(z||'').match(/(\d+)\s*mini/i);return m?+m[1]:0}).concat([0]));return {txt:v.join(' · ')||'—',n:n}};
  var M=tailles.map(mini), mm=Math.max.apply(null,M.map(function(x){return x.n}).concat([1]));
  var lim='<div class="cpx-ctr cpx-st">'+tailles.map(function(t,k){var x=M[k];
    return '<div><i class="cpx-t">'+cpfK(t)+'</i><span class="cpx-ctr-b"><u class="cpx-bw" style="width:'+(x.n?Math.max(6,x.n/mm*100):0).toFixed(0)+'%"></u></span><b>'+(x.n?cpxCpt(x.n)+' <small>minis</small>':'')+'</b><small>'+esc(x.txt)+'</small></div>'}).join('')+'</div>';
  return cpfSec('commissions',6,'',
    (C.length?'<p>Commission par contrat pour un aller-retour complet (ouverture et fermeture), frais d’exchange inclus.</p><div class="cpf-comm cpx-st">'+C.map(function(c){
      return '<div><span>'+esc(c.c)+'</span><b>'+cpxCpt(c.p,true,2)+'</b>'+(c.s?'<small>'+esc(c.s)+'</small>':'')+'<i class="cpx-bw" style="width:'+((c.p||0)/mx*100).toFixed(0)+'%"></i></div>'}).join('')+'</div>'
      :'<p class="cpf-mu">Commissions non renseignées.</p>')
    +'<h3>Les contrats autorisés en évaluation</h3>'+lim);
}
function cpfSecFinance(f){
  var F=cpfFi(f); if(!F.length)return cpfSec('finance',7,'','<p class="cpf-mu">Non renseigné.</p>');
  var L=cpfLignesE(f), act=L.every(function(x){return !(Number(x.l.activation)>0)});
  var T=cpfOngletsPlans(f,F,'gFin','finance'), p=F[T.i], l=p.tailles[0]||{};
  var etapes='<div class="cpx-fr"><i class="cpx-fr-l" aria-hidden="true"><u class="cpx-bw"></u></i>'+[['eval','Évaluation','Atteindre l’objectif'],['act','Activation',act?'Aucun frais':'Frais selon la formule'],['trade','Trading','Compte financé'],['payout','Payout',l.frequence||'Selon la formule']].map(function(x,i){
    return '<div style="--i:'+i+'"><i class="cpx-fr-n">'+cpxGI(x[0])+'<em>'+(i+1)+'</em></i><b>'+esc(x[1])+'</b><span>'+esc(x[2])+'</span></div>'}).join('')+'</div>';
  var durci=l.ddType==='TRAIL'&&L.some(function(x){return x.l.ddType==='EOD'});
  var tuiles=[['split','Profit split',l.split],['payout','Fréquence',l.frequence],['prix','Payout cap',l.cap],['act','Buffer / jours',l.buffer],['dd','Drawdown financé',(CPF_DD[l.ddType]||l.ddType||'')+(l.dd?' · '+cpfUSD(l.dd):'')],
    ['formules','Cohérence',l.coherence],['warn','DLL financé',l.dll],['tailles','Sizing',l.sizing],['news','News',l.news],['eval','Modèle',CPF_MODELES[l.modele]||l.modele]];
  return cpfSec('finance',7,'',
    etapes+T.html
    +'<h3>'+esc(p.nom)+' en financé</h3>'
    +'<div class="cpf-ftiles cpx-st">'+tuiles.filter(function(x){return x[2]}).map(function(x){return '<div><i>'+cpxGI(x[0])+'</i><span>'+esc(x[1])+'</span><b>'+esc(x[2])+'</b></div>'}).join('')+'</div>'
    +(durci?'<div class="cpf-alert bad"><b>Drawdown trailing intraday en financé</b><p>Même si l’évaluation se passe en EOD, ce compte financé applique un drawdown qui suit le plus haut en temps réel.</p></div>':'')
    +(p.tailles.length>1?'<details class="cpx-det"><summary>Toutes les tailles en financé<i aria-hidden="true"></i></summary><div class="cpf-gt"><table><thead><tr><th>Taille</th><th>Drawdown</th><th>Cohérence</th><th>Profit split</th><th>Payout cap</th><th>Buffer</th></tr></thead><tbody>'+p.tailles.map(function(x){
      return '<tr><td><b>'+cpfK(x.t)+'</b></td><td>'+esc(x.ddType||'')+' '+cpfUSD(x.dd)+'</td><td>'+esc(x.coherence||'—')+'</td><td>'+esc(x.split||'—')+'</td><td>'+esc(x.cap||'—')+'</td><td>'+esc(x.buffer||'—')+'</td></tr>'}).join('')+'</tbody></table></div></details>':''));
}
/* Ce que vivent les membres Minotor sur cette firme (publié par l'admin, firmes/_stats). */
function cpfStatsMembres(f){var S=cpf.stats&&cpf.stats.firmes;return S&&S[f.id]||null}
function cpfMembresHTML(f){
  var m=cpfStatsMembres(f); if(!m)return '';
  return '<h3>Chez les membres Minotor</h3><div class="cpf-tiles4 cpf-membres cpx-st">'
    +'<div><span>Réussite des évaluations</span><b class="vert">'+cpxCpt(m.reussite)+' %</b><small>sur '+m.evals+' évaluation'+(m.evals>1?'s terminées':' terminée')+'</small></div>'
    +'<div><span>Comptes suivis</span><b>'+cpxCpt(m.comptes)+'</b><small>par '+m.membres+' membre'+(m.membres>1?'s':'')+'</small></div>'
    +'<div><span>Payout moyen</span><b>'+(m.payMoy!=null?cpxCpt(m.payMoy,true,0):'—')+'</b><small>'+(m.nPay?m.nPay+(m.nPay>1?' payouts déclarés':' payout déclaré'):'pas encore de payout')+'</small></div>'
    +'<div><span>Temps pour passer</span><b>'+(m.jPasse!=null?m.jPasse+' j':'—')+'</b><small>en moyenne</small></div></div>'
    +'<p class="cpf-note">Calculé sur les comptes que les membres suivent dans Minotor, sans aucune donnée personnelle'+(cpf.stats.le?', mis à jour le '+esc(cpfDateFr(cpf.stats.le)):'')+'.</p>';
}
function cpfSecVerdict(f){
  var g=cpfGuideTxt(f), A=cpfPourContreAuto(f);
  var pour=(g.pour&&g.pour.length)?g.pour:A.pour, contre=(g.contre&&g.contre.length)?g.contre:A.contre;
  var qui=g.pourQui?cpfTexte(g.pourQui):'<div class="cpx-qui cpx-st">'+cpfPourQuiAuto(f).map(function(x){return '<div><i>'+cpxGI('pour')+'</i><span>'+esc(x)+'</span></div>'}).join('')+'</div>';
  // le score Minotor de chaque formule (cpfNoteFormule), du meilleur au moins bon ; l'avis écrit dans l'admin reste dessous
  var notes=cpfE(f).map(function(p){return {nom:p.nom,avis:p.avis,s:cpfScoreFormule(f,p)}}).filter(function(p){return p.s!=null})
    .sort(function(a,b){return b.s-a.s}).map(function(p){p.note=Math.round(p.s);return p});
  return cpfSec('verdict',8,'',
    '<div class="cpf-pc cpx-st"><div class="ok"><b><i>'+cpxGI('ok')+'</i>Points forts</b><ul>'+pour.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul></div>'
    +'<div class="bad"><b><i>'+cpxGI('x')+'</i>Points faibles</b><ul>'+(contre.length?contre.map(function(x){return '<li>'+esc(x)+'</li>'}).join(''):'<li>Rien de bloquant relevé dans les données.</li>')+'</ul></div></div>'
    +cpfMembresHTML(f)
    +'<h3>Pour qui</h3>'+qui
    +'<h3>Nos scores, formule par formule</h3>'+(notes.length?'<div class="cpf-notes cpx-st">'+notes.map(function(p,i){
      var c=p.note>=8?'haut':p.note>=6?'moyen':'bas';
      return '<div class="'+c+'"><span class="cpx-nt">'+cpxAnneauSVG(p.note/10,22)+'<b>'+String(p.note).replace('.',',')+'</b></span><span><b>'+esc(p.nom)+(i===0&&notes.length>1?' <em>Notre préféré</em>':'')+'</b>'+(p.avis?'<p>'+esc(p.avis)+'</p>':'')+'<i class="'+c+' cpx-bw" style="width:'+(p.note*10)+'%"></i></span></div>'}).join('')+'</div>'
      :'<p class="cpf-mu">Les scores Minotor de ces formules arrivent bientôt.</p>'));
}
function cpfSecSavoir(f){
  var g=f.guide||{}, pr=cpfPromoFirme(f), P=f.paysInterdits||[];
  var rem=pr?String(pr.remises[0]||'').replace(/^-/,'').replace(/^(\d+)\s*%/,'−$1 %'):'';
  return cpfSec('savoir',9,'',
    '<div class="cpx-sv cpx-st">'
      +'<div class="cpx-sv-c promo'+(pr?'':' vide')+'"><i class="cpx-inf-i">'+cpxGI('promo')+'</i><span>Promotion</span>'+(pr?'<b>'+esc(rem||'Promo')+' <small>'+esc(pr.tout?'sur toute la gamme':'sur '+cpfListe(pr.plans))+'</small></b>'
          +'<div class="cpx-sv-code">'+(pr.code?cpfCode(pr.code,pr.remises[0]):'<span class="cpf-sanscode">'+(pr.cache?'Code à venir':'Sans code')+'</span>')+(pr.fin?'<small>jusqu’au '+esc(pr.fin)+'</small>':'')+'</div>'
        :'<b>Aucune</b><p>Pas de promo officielle en ce moment.</p>')+'</div>'
      +(f.inactivite?'<div class="cpx-sv-c"><i class="cpx-inf-i">'+cpxGI('sommeil')+'</i><span>Inactivité</span><p>'+esc(cpfPt(f.inactivite))+'</p></div>':'')
      +((f.support||[]).length?'<div class="cpx-sv-c"><i class="cpx-inf-i">'+cpxGI('aide')+'</i><span>Support</span><div class="cpf-sup">'+f.support.map(function(s){return '<a href="'+esc(cpfUrl(s.u)||'#')+'" target="_blank" rel="noopener"><b>'+esc(s.l)+'</b><span>↗</span></a>'}).join('')+'</div></div>':'')
    +'</div>'
    +((g.majs||[]).length?'<h3>Mises à jour récentes</h3><div class="cpx-maj">'+g.majs.map(function(m){return '<div><i></i><b>'+esc(m.d?cpfDateFr(m.d):'')+'</b><span>'+esc(m.t)+'</span></div>'}).join('')+'</div>':'')
    +'<h3>Pays exclus</h3>'+(P.length?'<p>'+esc(f.nom)+' n’accepte pas les traders de '+P.length+' pays et régions. Tape le tien pour vérifier :</p>'
      +'<label class="cpf-search cpf-pays-s"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5 14 14"/></svg><input type="text" enterkeyhint="search" autocomplete="off" spellcheck="false" placeholder="Chercher un pays…" oninput="cpfPaysFiltre(this.value)"><i id="cpf-pays-n">'+P.length+' pays</i></label>'
      +'<ul class="cpf-pays" id="cpf-pays">'+P.map(function(x){return '<li>'+(cpfDrapeau(cpfCodePays(x))||'<i class="cpf-flag vide"></i>')+'<span>'+esc(x)+'</span></li>'}).join('')+'</ul>'
      :'<p class="cpf-mu">Liste non renseignée : vérifie sur le site officiel.</p>'));
}
function cpfPaysFiltre(q){
  q=String(q||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
  var n=0;document.querySelectorAll('#cpf-pays li').forEach(function(li){
    var ok=!q||li.textContent.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').indexOf(q)>=0;li.style.display=ok?'':'none';if(ok)n++});
  var e=document.getElementById('cpf-pays-n');if(e)e.textContent=n+' pays';
}
function cpfSecFaq(f){
  var g=f.guide||{}, Q=(g.faq||[]).map(function(x){return [x.q,x.r]}).concat(cpfFaqAuto(f));
  return cpfSec('faq',10,'',
    '<div class="cpf-faq cpx-st">'+Q.map(function(x){return '<details><summary>'+esc(x[0])+'<i aria-hidden="true">+</i></summary><p>'+esc(x[1])+'</p></details>'}).join('')+'</div>');
}

/* ─── Les animations : chaque bloc paraît quand il entre dans l'écran ─── */
var CPX_IO=null;
function cpxCalme(){return document.documentElement.classList.contains('v2-calme')||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}
function cpxVoir(el){
  if(!el||el.classList.contains('vu'))return;
  el.querySelectorAll('.cpx-st').forEach(function(s){Array.prototype.forEach.call(s.children,function(c,i){c.style.setProperty('--i',Math.min(i,14))})});
  el.classList.add('vu');
  el.querySelectorAll('.cpx-cpt').forEach(cpxCompter);
}
function cpxCompter(e){
  var v=+e.dataset.cpt, u=e.dataset.u==='1', d=+e.dataset.d||0, fin=e.innerHTML, t0=0, dur=1100;
  if(!(v>0)||cpxCalme())return;
  var f=function(x){return u?cpfUSD(x,d):cpxNbD(x,d)};
  e.textContent=f(0);
  var pas=function(t){if(!t0)t0=t;var k=Math.min(1,(t-t0)/dur),q=1-Math.pow(1-k,3);e.textContent=f(v*q);if(k<1)requestAnimationFrame(pas);else e.innerHTML=fin};
  setTimeout(function(){requestAnimationFrame(pas)},220);
}
function cpxGuideAnim(){
  var gp=document.querySelector('#cpf-host .cpx-gp'); if(!gp)return;
  if(CPX_IO){CPX_IO.disconnect();CPX_IO=null}
  if(cpxCalme()||!('IntersectionObserver' in window))return;
  gp.classList.add('cpx-anim');
  CPX_IO=new IntersectionObserver(function(L){L.forEach(function(x){if(x.isIntersecting){cpxVoir(x.target);CPX_IO.unobserve(x.target)}})},{rootMargin:'0px 0px -8% 0px',threshold:.06});
  gp.querySelectorAll('.cpx-rv').forEach(function(el){CPX_IO.observe(el)});
  // Le bandeau et l'essentiel paraissent tout de suite, l'un après l'autre
  requestAnimationFrame(function(){requestAnimationFrame(function(){cpxVoir(gp.querySelector('.cpx-gh'));setTimeout(function(){cpxVoir(gp.querySelector('.cpx-ess'))},260)})});
}
/* Le bandeau suit la souris : l'aurore et le logo bougent un peu. */
document.addEventListener('pointermove',function(e){
  if(typeof cpf==='undefined'||cpf.vue!=='guide'||e.pointerType!=='mouse')return;
  var h=document.querySelector('#cpf-host .cpx-anim .cpx-gh'); if(!h)return;
  var r=h.getBoundingClientRect(); if(e.clientY>r.bottom||e.clientY<r.top)return;
  h.style.setProperty('--mx',((e.clientX-r.left)/r.width-.5).toFixed(3));h.style.setProperty('--my',((e.clientY-r.top)/r.height-.5).toFixed(3));
},{passive:true});

function cpfTexte(t){return String(t||'').split(/\n{2,}/).map(function(p){return '<p>'+esc(p).replace(/\n/g,'<br>')+'</p>'}).join('')}

/* ─── Sommaire : ancre et suivi de lecture ─── */
function cpfAncre(id){
  var el=document.getElementById('cpf-s-'+id); if(!el)return;
  if(typeof cpxVoir==='function')cpxVoir(el);
  window.scrollTo({top:el.getBoundingClientRect().top+window.scrollY-90,behavior:'smooth'});
}
function cpfComparerFirme(id){
  cpf.onglet='eval'; cpf.f.eval={firmes:[id]}; cpf.preset=''; cpf.q=''; cpf.marche=''; cpfAller('liste');
}
function cpfGuideSuivi(){
  if(typeof currentView==='undefined'||currentView!=='comparateur'||cpf.vue!=='guide')return;
  var act='', S=document.querySelectorAll('#cpf-host .cpf-s');
  S.forEach(function(s){if(s.getBoundingClientRect().top<160)act=s.id.slice(6)});
  if(!act&&S[0])act=S[0].id.slice(6);
  document.querySelectorAll('#cpf-host .cpf-g-toc a').forEach(function(a){a.classList.toggle('on',a.dataset.s===act)});
  var c=document.querySelector('#cpf-host .cpf-g-content'), bar=document.querySelector('#cpf-host .cpf-g-prog i');
  if(c&&bar){var r=c.getBoundingClientRect(), t=Math.min(1,Math.max(0,(160-r.top)/Math.max(1,r.height-innerHeight*.6)));bar.style.width=(t*100).toFixed(1)+'%'}
}
function cpfGuideApres(){cpfGuideSuivi();cpxGuideAnim()}
window.addEventListener('scroll',function(){if(cpf.vue==='guide')requestAnimationFrame(cpfGuideSuivi)},{passive:true});

/* Le démarrage : les données, puis le comparateur ; l'adresse après le # suit la vue (#guides, #guide/apex), comme dans l'appli. */
(function(){
  function lireAdresse(){var h=decodeURIComponent(location.hash.replace(/^#\/?/,'')),s=h.split('/');
    if(s[0]==='guides')return ['guides'];if(s[0]==='guide'&&s[1])return ['guide',s[1]];return ['liste']}
  var ecrit=false;
  function adresse(){var v=cpf.vue==='guide'&&cpf.guide?'#guide/'+cpf.guide:cpf.vue==='guides'?'#guides':'';
    if(v!==location.hash&&!(v===''&&!location.hash)){ecrit=true;history.pushState(null,'',v||location.pathname)}}
  var rendu=renderComparateur;
  renderComparateur=function(){rendu.apply(this,arguments);adresse()};
  addEventListener('popstate',function(){var a=lireAdresse();cpf.vue=a[0];if(a[1])cpf.guide=a[1];cpf.fiche='';cpf.aff=false;cpf.modal=false;rendu();scrollTo(0,0)});
  fetch((document.documentElement.getAttribute('data-base')||'/')+'comparateur/firmes.json').then(function(r){return r.json()}).then(function(d){
    CPF_DEPART=d;var a=lireAdresse();cpf.vue=a[0];if(a[1])cpf.guide=a[1];rendu();
  }).catch(function(){var h=document.getElementById('cpf-host');if(h)h.innerHTML='<p style="padding:40px 0;color:var(--c-mute,#888)">Le comparateur ne répond pas pour le moment.</p>'});
})();
