/* ═══ MINOTOR — L'ARGENT EN MODE SWING : LA COMPTABILITÉ, LE BILAN, LE COFFRE-FORT (outils/swing/sw-argent.js) ═══
   Choix de l'utilisateur (16 octobre 2026) : « une seule comptabilité, filtrée par mode (Tout · Scalping · Swing) ; une
   position clôturée écrit dans le solde de ses comptes, jamais dans la comptabilité ». Puis (18 octobre 2026) : « finaliser
   toutes les sections pour le swing ». Pour un membre qui a le swing (jdASwing, sw-commun.js) et dans le nouveau design :
   1. La comptabilité filtrée par mode : un sélecteur segmenté d'Apple « Tout · Scalping · Swing » dans la barre, à côté de la
      vue (Swing par défaut en mode Swing, Tout en mode Scalping ; le choix retenu pour chaque mode, localStorage jd-swa). Il
      filtre toute la page — la vue d'ensemble, Mois par mois, le Journal, le CSV — par la règle de jdFiltreLignes : une ligne
      suit le compte qu'elle nomme (un compte des deux modes la met dans les deux), sinon son mode (row.mode), sinon le côté
      de tous les comptes du membre, sinon elle n'est d'aucun mode et ne se voit que dans « Tout ». Le temps d'un rendu,
      acctData() ne rend que les lignes du mode (swaDans) : la page se dessine comme si la comptabilité n'avait qu'elles ;
      la feuille d'une ligne et le statut lu sur un compte, eux, lisent toujours toutes les lignes (swaHors).
   2. Une ligne discrète dit les lignes sans mode (« 1 ligne sans compte n'est que dans « Tout » ») et « La voir » ouvre le
      journal sur elles seules (une puce « Sans mode » qu'on retire d'un clic : le filtre retenu revient).
   3. La feuille « Modifier » : une ligne « Mode » — en lecture seule quand la ligne nomme un compte (« Swing · suit le
      compte Topstep 100K ») ; sinon Scalping · Swing · Aucun, enregistré avec le reste de la feuille (row.mode).
   4. Une ligne ajoutée en mode Swing (le centre d'ajout, « Créer la ligne dans le registre » du coffre) qui ne nomme aucun
      compte suivi reçoit mode:'swing' ; en mode Scalping, rien n'est écrit (comme avant).
   5. Le bilan pour le comptable : un choix « Mode » (par défaut, le filtre de la comptabilité) ; le document ne garde que
      les lignes du mode (et les justificatifs qui vont avec) et le dit (« Année 2026 · Swing »).
   6. Le coffre-fort : le même sélecteur (ses propres choix retenus) ; le trésor, les 12 mois, la vitrine (payouts et
      challenges validés des comptes du mode) et les compartiments suivent ; les justificatifs restent tous dans la page,
      « justifiés x / y » ne compte que les payouts du mode (les preuves restent reliées comme dans « Tout »).
   Un membre sans swing voit exactement l'ancienne page : rien n'est posé, rien n'est filtré. Au style d'Apple : le
   sélecteur segmenté (la piste grise, le pouce #5C5C61), aucun vert ni rouge en accent, rien de natif, aucun title. */

var SWA={
  ch:{cpta:{},coffre:{}},   // les choix retenus, par page et par mode du tableau de bord : {scalping:'tout', swing:'swing'}
  n:0,f:null,cache:null,    // le filtre posé le temps d'un rendu (acctData ne rend alors que les lignes du mode)
  sansMode:false,           // le journal sur les seules lignes sans mode (« La voir »)
  bilan:'tout',             // le mode du bilan (à son ouverture : le filtre de la comptabilité)
  vt:null                   // le filtre du coffre, le temps de son rendu
};
var SWA_O={};               // les fonctions d'origine, avant leurs enveloppes (le test les compare)
var SWA_MODES=[
  {id:'tout',l:'Tout',sf:'square_stack_3d_up',tip:'Toutes tes lignes : le scalping, le swing et celles qui n’ont pas de mode'},
  {id:'scalping',l:'Scalping',sf:'bolt',tip:'Les lignes de tes comptes de scalping (et de ceux des deux modes)'},
  {id:'swing',l:'Swing',sf:'moon',tip:'Les lignes de tes comptes de swing (et de ceux des deux modes)'}
];
function swaLire(){
  try{
    var s=JSON.parse(localStorage.getItem('jd-swa')||'{}'), ok=function(v){return v==='tout'||v==='scalping'||v==='swing'};
    ['cpta','coffre'].forEach(function(p){var o=s&&s[p]||{};SWA.ch[p]={};['scalping','swing'].forEach(function(m){if(ok(o[m]))SWA.ch[p][m]=o[m]})});
  }catch(_){}
}
swaLire();
function swaSauver(){try{localStorage.setItem('jd-swa',JSON.stringify({cpta:SWA.ch.cpta,coffre:SWA.ch.coffre}))}catch(_){}}

/* ══════════ 1. Le membre, le mode, le choix ══════════ */
function swaE(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function swaSF(n,c){return typeof jdSF==='function'&&typeof JD_SF!=='undefined'&&JD_SF[n]?jdSF(n,c):''}
function swaV2(){return document.documentElement.classList.contains('v2')}
// Le filtre n'existe que pour un membre qui a le swing, dans le nouveau design (l'ancien thème n'a qu'un mode). L'argent est
// réel : un membre qui n'a le swing que sur ses comptes démo n'a pas de comptabilité du swing (jdIndexComptes(d).sw).
function swaActif(d){
  if(!swaV2())return false;
  try{
    if(typeof jdASwing!=='function'||!jdASwing(d))return false;
    if(typeof jdADemo==='function'&&jdADemo(d))return !!jdIndexComptes(d).sw;
    return true;
  }catch(_){return false}
}
function swaModeUI(){return typeof jdMode==='function'&&jdMode()==='swing'?'swing':'scalping'}
function swaMot(m){return m==='swing'?'Swing':m==='scalping'?'Scalping':'Tout'}
// Le filtre d'une page ('cpta' ou 'coffre') : 'tout', 'scalping' ou 'swing'. Par défaut Swing en mode Swing, Tout en Scalping.
function swaFiltre(page){
  if(!swaActif())return 'tout';
  if(page==='cpta'&&SWA.sansMode)return 'tout';
  var m=swaModeUI(), v=(SWA.ch[page]||{})[m];
  return v==='tout'||v==='scalping'||v==='swing'?v:(m==='swing'?'swing':'tout');
}
function swaChoix(page,v){SWA.ch[page]=SWA.ch[page]||{};SWA.ch[page][swaModeUI()]=v;swaSauver()}
// La bascule de mode sur une page de l'argent : la page se redessine sur place, dans le nouveau mode (son filtre par
// défaut ou retenu) ; le journal reste le journal. Rend true si la page est l'une des siennes.
function swaPageSur(v){return v==='compta-global'||v==='compta-mensuel'||v==='payout'}
function swaPageRendre(v){
  if(v==='compta-global'){if(typeof CP!=='undefined')CP._garder=1;window.cpEntree=1;renderGlobal();return true}
  if(v==='compta-mensuel'){window.cpEntree=1;renderMonthly();return true}
  if(v==='payout'){if(typeof renderVault==='function')renderVault();return true}
  return false;
}

/* ══════════ 2. Les lignes du mode : acctData filtré le temps d'un rendu ══════════ */
// Le filtre d'un mode ; 'aucun' = les lignes sans mode (le journal « Lignes sans mode »).
function swaFiltreFn(m,d){
  if(m==='aucun'){var X=jdIndexComptes(d), f=function(r){return jdLigneMode(r,X)==null};f.X=X;f.sans=0;return f}
  return jdFiltreLignes(m,d);
}
// La vue filtrée de la comptabilité : les mêmes lignes (les mêmes objets), seulement celles du mode.
function swaVue(a){
  var c=SWA.cache;
  if(c&&c.a===a&&c.e===a.expenses&&c.p===a.payouts)return c.v;
  var v={};for(var k in a)v[k]=a[k];
  v.expenses=(a.expenses||[]).filter(SWA.f);v.payouts=(a.payouts||[]).filter(SWA.f);
  SWA.cache={a:a,e:a.expenses,p:a.payouts,v:v};
  return v;
}
// fn avec les seules lignes du mode m ; 'tout' (ou rien) : tel quel. Imbriqué, le filtre du dehors reste.
function swaDans(m,fn){
  if(SWA.n>0||!m||m==='tout')return fn();
  SWA.f=swaFiltreFn(m);SWA.cache=null;SWA.n=1;
  try{return fn()}finally{SWA.n=0;SWA.f=null;SWA.cache=null}
}
// fn hors du filtre : acctData rend toutes les lignes (la feuille d'une ligne, le statut lu sur un compte).
function swaHors(fn){
  if(!SWA.n)return fn();
  var n=SWA.n,f=SWA.f,c=SWA.cache;SWA.n=0;
  try{return fn()}finally{SWA.n=n;SWA.f=f;SWA.cache=c}
}
// Le nom d'un fichier téléchargé dans un mode (« bilan-minotor-2026-swing.csv ») : le lien que fn crée et clique reçoit le
// mode au bout de son nom ; document.createElement est rendu tel quel aussitôt fn finie.
function swaNomFichier(m,fn){
  var suf=m==='swing'||m==='scalping'?m:m==='aucun'?'sans-mode':'';
  var P=suf&&window.HTMLAnchorElement?Object.getOwnPropertyDescriptor(HTMLAnchorElement.prototype,'download'):null;
  if(!P||!P.set||!P.get)return fn();
  var ce=document.createElement, propre=Object.prototype.hasOwnProperty.call(document,'createElement');
  document.createElement=function(t){
    var e=ce.apply(document,arguments);
    if(/^a$/i.test(String(t)))Object.defineProperty(e,'download',{configurable:true,get:function(){return P.get.call(e)},
      set:function(v){P.set.call(e,String(v).replace(/(\.[a-z0-9]+)?$/i,function(x){return '-'+suf+x}))}});
    return e;
  };
  try{return fn()}finally{if(propre)document.createElement=ce;else delete document.createElement}
}
// Les lignes d'une période (celle de la page) qui n'ont aucun mode : elles ne se voient que dans « Tout ».
function swaSansNb(kind){
  if(typeof cpLignes!=='function')return {e:0,p:0,n:0};
  var L=swaHors(function(){return cpLignes(kind)}), X=jdIndexComptes(), o={e:0,p:0};
  L.exp.forEach(function(r){if(jdLigneMode(r,X)==null)o.e++});
  L.pay.concat(L.attP||[]).forEach(function(r){if(jdLigneMode(r,X)==null)o.p++});
  o.n=o.e+o.p;
  return o;
}

/* ══════════ 3. Le sélecteur, la note des lignes sans mode ══════════ */
function swaSegHTML(page,v){
  var lab=page==='coffre'?'Mode des payouts':'Mode des lignes';
  return '<div class="swa-seg" role="radiogroup" aria-label="'+lab+'" data-swa="'+page+'" onkeydown="swaSegTouche(event)">'
    +SWA_MODES.map(function(x){var on=x.id===v;
      return '<button type="button" role="radio" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" class="'+(on?'on':'')+'" data-swam="'+x.id+'"'
        +' onclick="swaChoisir(\''+page+'\',\''+x.id+'\')" data-tip="'+swaE(x.tip)+'">'+swaSF(x.sf,'swa-seg-i')+'<span>'+x.l+'</span></button>'}).join('')
    +'</div>';
}
// Les flèches d'un groupe radio (le sélecteur de la page, celui du bilan, celui de la feuille) : le choix suit, le focus aussi.
function swaSegTouche(e){
  var g=e.currentTarget, B=[].slice.call(g.querySelectorAll('[role=radio]')), i=-1, n;
  B.forEach(function(b,k){if(b.getAttribute('aria-checked')==='true')i=k});
  if(e.key==='ArrowRight'||e.key==='ArrowDown')n=Math.min(B.length-1,i+1);
  else if(e.key==='ArrowLeft'||e.key==='ArrowUp')n=Math.max(0,i-1);
  else if(e.key==='Home')n=0;else if(e.key==='End')n=B.length-1;else return;
  e.preventDefault();
  if(n!==i&&B[n])B[n].click();
}
function swaFocusSeg(sel){var b=document.querySelector(sel+' .swa-seg [aria-checked=true]');if(b)try{b.focus({preventScroll:true})}catch(_){}}
function swaChoisir(page,m){
  if(['tout','scalping','swing'].indexOf(m)<0)return;
  var vue=typeof currentView!=='undefined'?currentView:'';
  if(page==='cpta'){
    SWA.sansMode=false;swaChoix('cpta',m);
    // les chiffres de la page changent tous : elle s'anime comme pour une autre période (le journal reste le journal)
    window.cpEntree=1;
    if(vue==='compta-mensuel'){renderMonthly();swaFocusSeg('#cp-m')}
    else{if(typeof CP!=='undefined')CP._garder=1;renderGlobal();swaFocusSeg('#cp-g')}
  }else if(page==='coffre'){
    // (le coffre garde sa règle : son arrivée ne se rejoue pas dans les 4 s d'un rendu)
    swaChoix('coffre',m);
    if(typeof renderVault==='function')renderVault();
    swaFocusSeg('#vt-host');
  }
}
// La note : « N lignes sans compte ne sont que dans « Tout » » et de quoi les voir.
function swaSansHTML(n,payout){
  var mot=payout?(n>1?'payouts':'payout'):(n>1?'lignes':'ligne');
  var tip=n>1?(payout?'Ils':'Elles')+' ne nomment aucun de tes comptes et n’ont pas de mode : choisis Scalping ou Swing dans leur feuille (un clic sur la ligne, dans le journal).'
    :(payout?'Il':'Elle')+' ne nomme aucun de tes comptes et n’a pas de mode : choisis Scalping ou Swing dans sa feuille (un clic sur la ligne, dans le journal).';
  return '<p class="swa-sans" role="note">'+swaSF('info_circle','swa-sans-i')
    +'<span data-tip="'+swaE(tip)+'">'
    +n+' '+mot+' sans compte '+(n>1?'ne sont':'n’est')+' que dans « Tout »</span>'
    +'<button type="button" class="swa-lien" onclick="swaSansVoir(\''+(payout?'pay':'')+'\')">'+(n>1?'Les voir':payout?'Le voir':'La voir')+'</button></p>';
}
// « La voir » : le journal, sur les seules lignes sans mode (une puce les dit ; la retirer rend le filtre retenu).
function swaSansVoir(t){
  var vue=typeof currentView!=='undefined'?currentView:'';
  if(typeof CP==='undefined')return;
  if(vue==='compta-mensuel')CP.g.per=currentMonth;
  else if(vue==='payout')CP.g.per='tout';
  CP.g.firme='';CP.g.q='';CP.g.n=25;
  SWA.sansMode=true;
  var nb=swaSansNb('g');
  CP.g.ong=t==='pay'||!nb.e&&nb.p?'pay':'dep';
  cpVue('j');
  setTimeout(function(){var b=document.querySelector('#cp-j-g .swa-jp .cp-puce-x');if(b)try{b.focus({preventScroll:true})}catch(_){}},40);
}
function swaSansFin(){
  SWA.sansMode=false;
  if(typeof CP!=='undefined')CP._garder=1;
  renderGlobal();
  swaFocusSeg('#cp-g');
}
// La barre de la comptabilité : le sélecteur après la vue ; la note sous la barre.
function swaPoserBarre(kind,m){
  var host=document.getElementById(kind==='m'?'cp-m':'cp-g');if(!host)return;
  var b=host.querySelector('.cp-barre');if(!b||b.querySelector('.swa-seg'))return;
  var v=b.querySelector('.cp-vue');
  if(v)v.insertAdjacentHTML('afterend',swaSegHTML('cpta',m));else b.insertAdjacentHTML('afterbegin',swaSegHTML('cpta',m));
  if(m==='swing'||m==='scalping'){var nb=swaSansNb(kind);if(nb.n)b.insertAdjacentHTML('afterend',swaSansHTML(nb.n,!nb.e))}
}
// Le journal « Lignes sans mode » : la puce (à côté de la firme) et le sommaire qui le dit.
function swaPuceSans(){
  var h=document.getElementById('cp-j-g');if(!h)return;
  var s=h.querySelector('[data-slot=puce]');
  if(s&&!s.querySelector('.swa-jp'))s.insertAdjacentHTML('beforeend','<span class="swa-jp"><span class="swa-jpb">'+swaSF('square_stack_3d_up')+'Sans mode</span>'
    +'<button type="button" class="cp-puce-x" onclick="swaSansFin()" aria-label="Retirer le filtre « Sans mode »" data-tip="Retirer le filtre">'+(swaSF('xmark')||'×')+'</button></span>');
  var som=h.querySelector('[data-slot=som]');
  if(som&&!som.querySelector('.swa-som'))som.insertAdjacentHTML('beforeend','<span class="swa-som"> · sans mode</span>');
}
function swaModeJournal(){return SWA.sansMode&&typeof CP!=='undefined'&&CP.vue==='j'?'aucun':swaFiltre('cpta')}

/* ══════════ 4. La feuille « Modifier » : le mode de la ligne ══════════ */
var SWA_LM=[['scalping','Scalping'],['swing','Swing'],['','Aucun']];
// Où va la ligne, d'après ce qui est réglé (sans l'enregistrer) : « Elle est dans le Swing », « … que dans « Tout » ».
function swaOuVa(r,v){
  var X=jdIndexComptes(), x={};for(var k in r)x[k]=r[k];
  if(v==='swing'||v==='scalping')x.mode=v;else delete x.mode;
  var m=jdLigneMode(x,X);
  if(m==null)return 'Sans mode, elle n’est que dans « Tout »';
  if(v)return 'Elle est dans la comptabilité '+(m==='swing'?'du swing':'du scalping');
  return 'Sans mode, elle suit tes comptes : '+(m==='swing'?'le Swing':m==='scalping'?'le Scalping':'les deux');
}
function swaModeLiHTML(r){
  var X=jdIndexComptes(), K=jdLigneComptes(r,X), A=X.d.accounts||{};
  var nom=function(k){try{return typeof nomCompte==='function'?nomCompte(A[k]):k}catch(_){return k}};
  if(K.length){
    var m=jdLigneMode(r,X), lib=m==='deux'?'Scalping et Swing':m==='swing'?'Swing':'Scalping';
    var sous=K.length===1?'suit le compte '+nom(K[0]):'suit ses '+K.length+' comptes';
    return '<div class="cpj-gr-t">Mode</div><div class="cpj-gr swa-mgr">'
      +cpjLi(m==='swing'?'moon':m==='scalping'?'bolt':'square_stack_3d_up','Mode','<b class="swa-ml">'+lib+'</b>',{sous:swaE(sous),cls:'swa-mli'})+'</div>';
  }
  var v=CPJ&&CPJ.d&&(CPJ.d.mode==='swing'||CPJ.d.mode==='scalping')?CPJ.d.mode:'';
  var seg='<div class="swa-mseg" role="radiogroup" aria-label="Mode de la ligne" onkeydown="swaSegTouche(event)">'+SWA_LM.map(function(o){var on=o[0]===v;
    return '<button type="button" role="radio" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" class="'+(on?'on':'')+'" data-swal="'+o[0]+'" onclick="swaLigneMode(\''+o[0]+'\')">'+o[1]+'</button>'}).join('')+'</div>';
  return '<div class="cpj-gr-t">Mode</div><div class="cpj-gr swa-mgr">'
    +cpjLi(v==='swing'?'moon':v==='scalping'?'bolt':'square_stack_3d_up','Mode',seg,{sous:'<span class="swa-ou">'+swaE(swaOuVa(r,v))+'</span>',cls:'swa-mli swa-mle'})+'</div>';
}
// Un choix de la feuille : la copie change, « Enregistrer » s'allume ; rien ne se redessine (le choix garde le focus).
function swaLigneMode(v){
  if(!CPJ||!CPJ.d||CPJ.t==='lot')return;
  v=v==='swing'||v==='scalping'?v:'';
  CPJ.d.mode=v;
  document.querySelectorAll('.swa-mseg').forEach(function(g){
    g.querySelectorAll('[role=radio]').forEach(function(b){var on=b.getAttribute('data-swal')===v;b.setAttribute('aria-checked',on);b.tabIndex=on?0:-1;b.classList.toggle('on',on)});
    var li=g.closest('.cpj-li'), r=cpjRow(CPJ.t,CPJ.id);
    if(li&&r){var o=li.querySelector('.swa-ou');if(o)o.textContent=swaOuVa(r,v);var t=li.querySelector('.cpj-tu');if(t)t.innerHTML=swaSF(v==='swing'?'moon':v==='scalping'?'bolt':'square_stack_3d_up')}
    var f=g.closest('.cpj-f'), ok=f&&f.querySelector('.cpj-ok');if(ok)ok.disabled=!cpjChanges().length;
    var b=g.querySelector('[aria-checked=true]');if(b&&g.contains(document.activeElement))try{b.focus({preventScroll:true})}catch(_){}
  });
}

/* ══════════ 5. Une ligne ajoutée en mode Swing ══════════ */
function swaAvant(){
  var a=SWA_O.acctData?SWA_O.acctData():acctData(), o={};
  (a.expenses||[]).concat(a.payouts||[]).forEach(function(r){if(r&&r.id)o[r.id]=1});
  return o;
}
// Les lignes nouvelles qui ne nomment aucun compte suivi : mode:'swing' (en mode Swing seulement).
function swaMarquer(avant){
  if(!swaV2()||swaModeUI()!=='swing')return 0;
  var a=SWA_O.acctData?SWA_O.acctData():acctData(), X=jdIndexComptes(), n=0;
  (a.expenses||[]).concat(a.payouts||[]).forEach(function(r){
    if(!r||avant[r.id]||r.mode)return;
    if(jdLigneComptes(r,X).length)return;   // elle nomme un compte suivi : elle suit son mode
    r.mode='swing';n++;
  });
  return n;
}

/* ══════════ 6. Le bilan ══════════ */
function swaBilanHTML(){
  var m=SWA.bilan||'tout';
  var dit=m==='swing'?'Le document ne garde que les lignes de tes comptes en swing (et de ceux des deux modes).'
    :m==='scalping'?'Le document ne garde que les lignes de tes comptes en scalping (et de ceux des deux modes).':'Toutes tes lignes : le scalping et le swing.';
  return '<div class="cpb-gr-t" id="swa-cpb-t">Mode</div>'
    +'<div class="cpb-seg swa-cpb" role="radiogroup" aria-labelledby="swa-cpb-t" onkeydown="swaSegTouche(event)">'+SWA_MODES.map(function(x){var on=x.id===m;
      return '<button type="button" role="radio" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'"'+(on?' class="on"':'')+' data-swab="'+x.id+'" onclick="swaBilanMode(\''+x.id+'\')">'+x.l+'</button>'}).join('')+'</div>'
    +'<p class="cpb-gr-p swa-cpb-p">'+dit+'</p>';
}
function swaBilanPoser(){
  if(!swaActif())return;
  var c=document.querySelector('#cpb .cpb-reg-c');if(!c||c.querySelector('.swa-cpb'))return;
  var seg=c.querySelector('.cpb-seg');if(!seg)return;
  var apres=seg.nextElementSibling&&seg.nextElementSibling.classList.contains('cpb-gr-mois')?seg.nextElementSibling:seg;
  apres.insertAdjacentHTML('afterend',swaBilanHTML());
}
function swaBilanMode(m){
  if(['tout','scalping','swing'].indexOf(m)<0||SWA.bilan===m)return;
  SWA.bilan=m;
  // une année sans ligne de ce mode : l'année en cours s'il y en a, sinon la plus récente, sinon tout
  if(/^\d{4}$/.test(CPB.per)){var ans=cpbAns();if(ans.indexOf(CPB.per)<0){var y=todayISO().slice(0,4);CPB.per=ans.indexOf(y)>=0?y:(ans[0]||'tout')}}
  CPB.pg=0;
  var c=document.querySelector('#cpb .cpb-reg-c'), y0=c?c.scrollTop:0;
  cpbRendre();
  var c2=document.querySelector('#cpb .cpb-reg-c');if(c2)c2.scrollTop=y0;
  var b=document.querySelector('#cpb .swa-cpb [aria-checked=true]');if(b)try{b.focus({preventScroll:true})}catch(_){}
}
// Les justificatifs d'un bilan filtré : ceux qui prouvent un payout du mode (relié, ou reconnu comme dans le coffre), et
// ceux qui nomment un compte du mode.
function swaDocsDuMode(docs,m){
  var data=getUserData()||{}, acc=data.accounting||{}, f=jdFiltreLignes(m,data), rows={}, pr={};
  (acc.payouts||[]).forEach(function(r){rows[r.id]=r});
  try{var V=typeof vtDonnees==='function'?vtDonnees(data):null;pr=V&&V.preuveDe||{}}catch(_){pr={}}
  return (docs||[]).filter(function(d){
    var p=pr[d.id];if(p&&rows[p.id])return f(rows[p.id]);
    if(d.payout&&rows[d.payout])return f(rows[d.payout]);
    return f({account:d.account||'',propfirm:d.propfirm||''});
  });
}

/* ══════════ 7. Le coffre-fort ══════════ */
// Le coffre d'un mode : les payouts du mode (leurs preuves trouvées sur toutes les lignes, comme dans « Tout »), ses
// dépenses, ses compartiments (le calcul de vtDonnees) ; les justificatifs restent tous (D.preuveDe entier).
function swaVtFiltrer(D,data){
  var f=SWA.vt.f, acc=data.accounting||{}, rows={};
  (acc.payouts||[]).forEach(function(r){rows[r.id]=r});
  var pays=D.pays.filter(function(p){var r=rows[p.id];return r?f(r):false});
  var exp=(acc.expenses||[]).filter(f), F={};
  pays.forEach(function(p){
    var o=F[p.k]||(F[p.k]={k:p.k,f:p.f,s:0,n:0,pays:[],brut:0,frais:0,dep:0,comptes:{},just:0});
    o.s+=p.v;o.n++;o.pays.push(p);
    if(p.brut>p.v){o.brut+=p.brut;o.frais+=p.brut-p.v}
    if(p.c)o.comptes[p.c]=(o.comptes[p.c]||0)+1;
    if(p.doc)o.just++;
  });
  exp.forEach(function(e){var o=F[vtCle(e.propfirm)];if(o)o.dep+=Number(e.price)||0});
  var R={};for(var k in D)R[k]=D[k];
  R.pays=pays;R.deps=exp.reduce(function(s,e){return s+(Number(e.price)||0)},0);
  R.firmes=Object.keys(F).map(function(k){return F[k]}).sort(function(a,b){return b.s-a.s});
  R.tot=pays.reduce(function(s,p){return s+p.v},0);
  R.swa={m:SWA.vt.m,n:pays.length,de:D.pays.length};
  return R;
}
// La barre du coffre : le sélecteur, ce qu'il garde, la note des payouts sans mode ; le trésor vide le dit pour le mode.
function swaPoserCoffre(m,data){
  var h=document.getElementById('vt-host');if(!h||h.querySelector('.swa-vt'))return;
  var acc=(data&&data.accounting)||{}, X=jdIndexComptes(data), tous=(acc.payouts||[]).filter(function(r){return Number(r.amount)>0});
  var f=m==='tout'?null:jdFiltreLignes(m,data), du=f?tous.filter(f).length:tous.length;
  var sans=f?tous.filter(function(r){return jdLigneMode(r,X)==null}).length:0;
  var dit=f?du+' payout'+(du>1?'s':'')+' sur '+tous.length:'';
  h.insertAdjacentHTML('afterbegin','<div class="swa-vt" data-carre><div class="swa-vt-r">'+swaSegHTML('coffre',m)
    +(dit?'<span class="swa-dit" data-tip="'+swaE('Le trésor, la vitrine et les compartiments ne gardent que les payouts de tes comptes en '+(m==='swing'?'swing':'scalping')+' ; les justificatifs restent tous dans la page.')+'">'+dit+'</span>':'')+'</div>'
    +(sans?swaSansHTML(sans,true):'')+'</div>');
  // Rien dans ce mode : le trésor vide le dit (et où sont les autres).
  var v=f&&!du&&tous.length?h.querySelector('.vt-tresor .vt-vide'):null;
  if(v){var b=v.querySelector('b'),s=v.querySelector('b+span');
    if(b)b.textContent='Aucun payout de tes comptes en '+(m==='swing'?'swing':'scalping');
    if(s)s.textContent='Tes '+tous.length+' payout'+(tous.length>1?'s sont':' est')+' dans « Tout ». Un payout suit le compte qu’il nomme.'}
}

/* ══════════ 8. Les enveloppes, posées une fois ══════════ */
(function(){
  var garder=function(nom,f){SWA_O[nom]=f};
  // acctData : toutes les lignes, sauf le temps d'un rendu filtré (swaDans).
  if(typeof acctData==='function'){var ad=acctData;garder('acctData',ad);
    acctData=function(){var a=ad.apply(this,arguments);return SWA.n>0&&SWA.f&&a?swaVue(a):a}}
  // La feuille d'une ligne, ses lots et le statut lu sur un compte : toujours sur toutes les lignes.
  ['cpjRow','cpjLotRows','cpIssue'].forEach(function(nom){
    if(typeof window[nom]!=='function')return;var f=window[nom];garder(nom,f);
    window[nom]=function(){var self=this,args=arguments;return swaHors(function(){return f.apply(self,args)})};
  });
  // La comptabilité : la page, le journal, son CSV et la liste de ses firmes, dans le mode choisi.
  if(typeof cptaVue==='function'){var cv=cptaVue;garder('cptaVue',cv);
    cptaVue=function(kind){
      var self=this,args=arguments;
      if(!swaActif()){SWA.sansMode=false;return cv.apply(self,args)}
      // le journal (seul) garde les lignes sans mode ; une autre vue les rend au filtre retenu
      var seraJ=kind==='g'&&typeof CP!=='undefined'&&CP.vue==='j'&&!(window.cpEntree&&!CP._garder);
      if(!seraJ)SWA.sansMode=false;
      var m=swaFiltre('cpta');
      var r=swaDans(m,function(){return cv.apply(self,args)});
      try{swaPoserBarre(kind,m)}catch(e){console.error('swing argent:',e)}
      return r;
    }}
  if(typeof cpJournal==='function'){var cj=cpJournal;garder('cpJournal',cj);
    cpJournal=function(kind){
      var self=this,args=arguments;
      if(!swaActif())return cj.apply(self,args);
      var r=swaDans(swaModeJournal(),function(){return cj.apply(self,args)});
      if(kind==='g'&&SWA.sansMode&&CP.vue==='j')try{swaPuceSans()}catch(e){console.error('swing argent:',e)}
      return r;
    }}
  ['cpCsv','cpjFirmeMenu'].forEach(function(nom){
    if(typeof window[nom]!=='function')return;var f=window[nom];garder(nom,f);
    window[nom]=function(){
      var self=this,args=arguments;if(!swaActif())return f.apply(self,args);
      var m=swaModeJournal(), g=function(){return swaDans(m,function(){return f.apply(self,args)})};
      // le CSV d'un mode le dit dans son nom (« minotor-depenses-tout-swing.csv »)
      return nom==='cpCsv'?swaNomFichier(m,g):g();
    };
  });
  // « Ajoute tes dépenses passées » et « Depuis mes comptes » : les comptes du mode affiché.
  if(typeof cpaComptesSansAchat==='function'){var cs=cpaComptesSansAchat;garder('cpaComptesSansAchat',cs);
    cpaComptesSansAchat=function(){
      var L=cs.apply(this,arguments), m=swaFiltre('cpta');
      if(m!=='swing'&&m!=='scalping')return L;
      var d=getUserData()||{}, po=typeof swcPortes==='function'?swcPortes(d):undefined;
      return L.filter(function(o){return jdCompteDuMode(o.cle,m,d,po)});
    }}
  // La feuille « Modifier » : son mode, gardé dans la copie et enregistré avec le reste.
  if(typeof CPJ_CH!=='undefined'){['exp','pay'].forEach(function(t){if(CPJ_CH[t]&&CPJ_CH[t].indexOf('mode')<0)CPJ_CH[t].push('mode')})}
  if(typeof cpjValeurs==='function'){var jv=cpjValeurs;garder('cpjValeurs',jv);
    cpjValeurs=function(t,id){
      var o=jv.apply(this,arguments);
      if(o&&(t==='exp'||t==='pay')){var r=cpjRow(t,id);o.mode=r&&(r.mode==='swing'||r.mode==='scalping')?r.mode:''}
      return o;
    }}
  if(typeof cpjFeuilleHTML==='function'){var jf=cpjFeuilleHTML;garder('cpjFeuilleHTML',jf);
    cpjFeuilleHTML=function(ov){
      var h=jf.apply(this,arguments);
      if(!h||!CPJ||CPJ.t==='lot'||!swaActif())return h;
      var r=cpjRow(CPJ.t,CPJ.id);if(!r)return h;
      var bloc='',fin='</div><footer class="cpj-f-p">';
      try{bloc=swaModeLiHTML(r)}catch(e){console.error('swing argent:',e);return h}
      var i=h.lastIndexOf(fin);
      return i<0?h:h.slice(0,i)+bloc+h.slice(i);
    }}
  if(typeof cpjEnregistrer==='function'){var je=cpjEnregistrer;garder('cpjEnregistrer',je);
    cpjEnregistrer=function(){
      var J=CPJ, self=this, args=arguments;
      if(!J||J.t==='lot'||!J.o||!J.d||cpjEgal('mode',J.d.mode,J.o.mode))return je.apply(self,args);
      // le mode d'abord, à part (il ne touche ni au demandé ni au compte) ; puis le reste, comme avant
      var r=cpjRow(J.t,J.id);
      if(r){if(J.d.mode==='swing'||J.d.mode==='scalping')r.mode=J.d.mode;else delete r.mode}
      J.o.mode=J.d.mode;
      if(cpjChanges().length)return je.apply(self,args);
      persist();
      var v=cpjValeurs(J.t,J.id,J.ids);if(v){J.o=v;J.d=Object.assign({},v)}
      afterRowChange();
      if(typeof cpaToast==='function')cpaToast('Enregistré');
      cpjFocus();
    }}
  // Une ligne ajoutée en mode Swing : le centre d'ajout et le coffre (« Créer la ligne dans le registre »).
  ['cpaEnregistrer','docToPayout'].forEach(function(nom){
    if(typeof window[nom]!=='function')return;var f=window[nom];garder(nom,f);
    window[nom]=function(){
      var avant=swaAvant(), r=f.apply(this,arguments);
      // les lignes sont posées avant la première attente : le mode part avec l'écriture
      try{swaMarquer(avant)}catch(e){console.error('swing argent:',e)}
      return r;
    };
  });
  // Le bilan : son mode, ses lignes, sa période qui le dit.
  if(typeof cpbOuvrir==='function'){var bo=cpbOuvrir;garder('cpbOuvrir',bo);
    cpbOuvrir=function(){SWA.bilan=swaActif()?swaFiltre('cpta'):'tout';return bo.apply(this,arguments)}}
  if(typeof cpbRendre==='function'){var br=cpbRendre;garder('cpbRendre',br);
    cpbRendre=function(){
      // la colonne de gauche dessinée, le choix du mode se pose sous la période (l'aperçu, lui, lit SWA.bilan)
      var r=br.apply(this,arguments);
      try{swaBilanPoser()}catch(e){console.error('swing argent:',e)}
      return r;
    }}
  var bilanMode=function(){return swaActif()?(SWA.bilan||'tout'):'tout'};
  ['cpbAns'].forEach(function(nom){
    if(typeof window[nom]!=='function')return;var f=window[nom];garder(nom,f);
    window[nom]=function(){var self=this,args=arguments;return swaDans(bilanMode(),function(){return f.apply(self,args)})};
  });
  if(typeof cpbBornes==='function'){var bb=cpbBornes;garder('cpbBornes',bb);
    cpbBornes=function(){
      var self=this,args=arguments,m=bilanMode(), B=swaDans(m,function(){return bb.apply(self,args)});
      if((m==='swing'||m==='scalping')&&B){var o={};for(var k in B)o[k]=B[k];o.lib=B.lib+' · '+swaMot(m);return o}
      return B;
    }}
  if(typeof cpbCsv==='function'){var bc=cpbCsv;garder('cpbCsv',bc);
    cpbCsv=function(){var self=this,args=arguments;return swaNomFichier(bilanMode(),function(){return bc.apply(self,args)})}}
  if(typeof cpbDonnees==='function'){var bd=cpbDonnees;garder('cpbDonnees',bd);
    cpbDonnees=function(){
      var self=this,args=arguments,m=bilanMode(), D=swaDans(m,function(){return bd.apply(self,args)});
      if((m==='swing'||m==='scalping')&&D)try{D.docs=swaDocsDuMode(D.docs,m)}catch(e){console.error('swing argent:',e)}
      return D;
    }}
  // Le coffre-fort : ses données dans le mode choisi, sa barre.
  if(typeof vtDonnees==='function'){var vd=vtDonnees;garder('vtDonnees',vd);
    vtDonnees=function(data){var D=vd.apply(this,arguments);return SWA.vt&&D?swaVtFiltrer(D,data||getUserData()||{}):D}}
  if(typeof vcChallenges==='function'){var vc=vcChallenges;garder('vcChallenges',vc);
    vcChallenges=function(data){
      var L=vc.apply(this,arguments);if(!SWA.vt)return L;
      var d=data||getUserData()||{}, po=typeof swcPortes==='function'?swcPortes(d):undefined;
      return L.filter(function(c){return jdCompteDuMode(c.id,SWA.vt.m,d,po)});
    }}
  if(typeof vtRendre==='function'){var vr=vtRendre;garder('vtRendre',vr);
    vtRendre=function(data){
      var self=this,args=arguments;
      if(!swaActif(data))return vr.apply(self,args);
      var m=swaFiltre('coffre'), d=data||getUserData()||{};
      SWA.vt=m==='tout'?null:{m:m,f:jdFiltreLignes(m,d)};
      var r;try{r=vr.apply(self,args)}finally{SWA.vt=null}
      try{swaPoserCoffre(m,d)}catch(e){console.error('swing argent:',e)}
      return r;
    }}
})();
