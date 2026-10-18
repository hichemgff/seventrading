
/* ═══ Les comptes démo (outils/demo/) ═══
   Demande de l'utilisateur, 18 octobre 2026 : « intégrer les comptes démo pour les personnes qui veulent tracker des
   comptes démo pour s'entraîner ». Un compte démo est un challenge marqué demo (acc.demo, estDemo dans index.html),
   rangé dans sa propre section « Démo » de Mes comptes (vueDemo, phaseVue() = 'demo'). Aux règles d'une prop firm (la
   formule et la taille du comparateur) ou libre (son simulateur, un solde de départ, objectif et drawdown facultatifs).
   Il marche comme un vrai compte pour progresser — séances, relevés, synchro Tradovate, carnet, graphique, vocaux,
   équation du risque, Discipline, Mode Trading, Swing —, mais rien ne se mélange au réel : la comptabilité, le coffre, le
   bilan, Cycles, l'Empire et la Communauté ne le voient jamais (aucun moyen de partager une séance démo, choix de
   l'utilisateur), et les analyses (Statistiques, Calendrier, Objectifs, Accueil) ne le lisent qu'en vue « Démo », par le
   sélecteur « Réel · Démo ».
   Ce fichier : qui est démo, le sélecteur d'une page, « Passer en réel ». Préfixe dmo, état DMO ; le sélecteur garde son
   choix par page dans localStorage jd-demo. */
var DMO={ch:null};
function dmoE(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}

/* ── Qui est démo ── */
function jdDemoK(k,d){d=d||(typeof getUserData==='function'?getUserData():null);return !!(d&&d.accounts&&estDemo(d.accounts[k]))}
function jdADemo(d){d=d||(typeof getUserData==='function'?getUserData():null);var A=(d&&d.accounts)||{};for(var k in A)if(estDemo(A[k]))return true;return false}
function jdAReel(d){d=d||(typeof getUserData==='function'?getUserData():null);var A=(d&&d.accounts)||{};for(var k in A)if(A[k]&&!estDemo(A[k]))return true;return false}
function jdMondeK(k,m,d){d=d||(typeof getUserData==='function'?getUserData():null);return jdMondeOk(d&&d.accounts&&d.accounts[k],m)}
/* Les clés des comptes d'un monde ('reel', 'demo', 'tout'). */
function jdComptesDuMonde(d,m){d=d||getUserData();var A=(d&&d.accounts)||{};return Object.keys(A).filter(function(k){return jdMondeOk(A[k],m)})}

/* ── Le sélecteur « Réel · Démo » d'une page ──
   Statistiques (stats), Calendrier (kal), Objectifs (obj), Tableau de bord (accueil). Il ne se montre qu'à un membre qui a
   un compte démo : sans compte démo, la page reste exactement celle d'avant. Réel par défaut ; Démo par défaut pour qui
   n'a que des comptes démo. Chaque page garde son choix. Une page enregistre son rendu dans JD_MONDE_RENDU[page]. */
var JD_MONDE_RENDU={};
var DMO_PAGES={stats:'Statistiques',kal:'Calendrier',obj:'Objectifs',accueil:'Tableau de bord'};
function dmoChoix(){
  if(!DMO.ch){try{DMO.ch=JSON.parse(localStorage.getItem('jd-demo')||'{}')||{}}catch(_){DMO.ch={}}}
  return DMO.ch;
}
function jdMondeDefaut(d){return jdADemo(d)&&!jdAReel(d)?'demo':'reel'}
function jdMondeVue(page,d){
  d=d||(typeof getUserData==='function'?getUserData():null);
  if(!jdADemo(d))return 'reel';
  var c=dmoChoix()[page];
  return c==='demo'||c==='reel'?c:jdMondeDefaut(d);
}
function jdMondeChoisir(page,m,o){
  if(m!=='demo'&&m!=='reel')return;
  var c=dmoChoix();c[page]=m;
  try{localStorage.setItem('jd-demo',JSON.stringify(c))}catch(_){}
  var f=JD_MONDE_RENDU[page];
  if(typeof f==='function'){try{f()}catch(e){console.warn('monde',page,e)}}
  if(!(o&&o.sansFocus)){
    // le sélecteur visible de la page (un autre, dans un hôte caché — l'accueil du Scalping en mode Swing —, ne prend jamais le focus)
    var L=[].slice.call(document.querySelectorAll('.jd-monde[data-page="'+page+'"] [aria-checked="true"]'));
    var b=L.filter(function(x){return x.getClientRects().length>0})[0];
    if(b)try{b.focus({preventScroll:true})}catch(_){}
  }
}
var DMO_MONDES=[['reel','Réel','Tes comptes réels : challenges, financés et live'],['demo','Démo','Tes comptes démo : ton entraînement, sans argent réel']];
function jdMondeSegHTML(page,o){
  o=o||{};
  var d=typeof getUserData==='function'?getUserData():null;
  if(!jdADemo(d))return '';
  var v=jdMondeVue(page,d);
  return '<div class="jd-monde'+(o.cls?' '+o.cls:'')+'" role="radiogroup" aria-label="Comptes réels ou démo" data-page="'+dmoE(page)+'" data-casse="non" data-carre onkeydown="jdMondeTouche(event)">'
    +DMO_MONDES.map(function(x){var on=x[0]===v;
      return '<button type="button" role="radio" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" class="'+(on?'on':'')+'" data-monde="'+x[0]+'"'
        +' onclick="jdMondeChoisir(\''+dmoE(page)+'\',\''+x[0]+'\')" data-tip="'+dmoE(x[2])+'">'+x[1]+'</button>'}).join('')
    +'</div>';
}
// Les flèches : le choix suit, le focus aussi (← → ↑ ↓ Début Fin).
function jdMondeTouche(e){
  var g=e.currentTarget, B=[].slice.call(g.querySelectorAll('[role=radio]')), i=-1, n;
  B.forEach(function(b,k){if(b.getAttribute('aria-checked')==='true')i=k});
  if(e.key==='ArrowRight'||e.key==='ArrowDown')n=Math.min(B.length-1,i+1);
  else if(e.key==='ArrowLeft'||e.key==='ArrowUp')n=Math.max(0,i-1);
  else if(e.key==='Home')n=0;else if(e.key==='End')n=B.length-1;else return;
  e.preventDefault();
  if(n!==i&&B[n])B[n].click();
}
/* La pastille « Démo » (une capsule grise, comme les autres pastilles d'Apple). */
function jdDemoPil(cls){return '<span class="ap-badge dmo-pil'+(cls?' '+cls:'')+'">Démo</span>'}

/* ── Passer en réel ──
   Depuis un compte démo : l'assistant s'ouvre sur ses réglages (la firme, la formule, la taille du comparateur, ses règles),
   en challenge réel, l'achat proposé pour la comptabilité ; le compte démo reste tel quel (son entraînement). */
function dmoPasserReel(name){
  var d=getUserData(), a=d&&d.accounts&&d.accounts[name];
  if(!a||typeof dupliquerCompte!=='function')return;
  dupliquerCompte(name);
  wizState.type='challenge';
  wizState.reel=true;
  wizState.lien='';
  // La formule du comparateur se relit en évaluation réelle : son prix revient, et l'achat avec lui.
  if(a.cpf&&a.cpf.f&&typeof wcfChoisir==='function'){wizState.cf={f:a.cpf.f,p:a.cpf.p,t:a.cpf.t};wcfChoisir('t',a.cpf.t)}
  // Le nom : celui du compte démo sans « · démo » ; un nom donné tout seul revient à l'automatique.
  var nm=String(a.displayName||'').replace(/\s*·\s*démo(\s*#\d+)?$/i,'').trim();
  wizState.name=!nm||nm===nomBase(a,true)?'':nm;
  wizState.noms=[];
  if(typeof renderWiz==='function')renderWiz();
}
