/* ══════════════════════════════════════════════════════════════════════
   LA SALLE DES TRADERS (outils/communaute/traders.js, avec traders.css ; préfixe sdt, état SDT)
   Demande de l'utilisateur, 6 novembre 2026 : « intègre-moi dans Communauté une salle de trading, mais constante, où on peut
   discuter entre traders connectés, et également l'intégrer au Mode Trading ; un espèce de chat en direct où on peut discuter
   du marché, envoyer des photos, des vidéos pendant qu'on trade ».
   - Une seule salle, ouverte en permanence (à la différence des salles de marché des annonces, salles.js) : la rubrique
     « La salle » de la Communauté (#communaute/salle-des-traders) et le bloc « La salle des traders » du Mode Trading montrent
     la même discussion, en direct.
   - Les messages : du texte (500 caractères), une photo (choisie, collée, glissée, ou une capture de l'écran en un clic), une
     vidéo (choisie, ou l'écran filmé 30 s au plus). « Retirer » le sien (un admin, tous).
   - Les traders connectés : ceux qui ont la salle sous les yeux (la rubrique ou le bloc), un signe de vie toutes les 30 s ;
     on voit où ils sont (la Communauté ou le Mode Trading).
   - Les données, sans règle Firestore nouvelle (les règles publiées le permettent) : la salle est une publication
     d'identifiant fixe, posts/salle-des-traders, créée par le premier qui entre (une transaction, seulement si elle n'existe pas),
     SANS champ « cree » : elle n'apparaît dans aucun fil ni aucune liste (comme les salles de marché, que slEstSalle écarte des
     lectures par auteur). Les messages sont ses commentaires {uid, pseudo, texte, cree, m} ; la présence, le vote du trader
     (votes.<uid> = {s, p, o}) ; une photo, un document postImg/sdt-… (comme les images des publications : moins d'un million de
     caractères) ; une vidéo, plusieurs documents postImg/sdt-…-v0, -v1… (720 000 octets chacun), lus seulement quand on la lance.
   Jamais un conseil d'achat ou de vente de Minotor : les messages sont ceux des traders.
   ══════════════════════════════════════════════════════════════════════ */
var SDT_ID='salle-des-traders', SDT_NOM='La salle des traders';
var SDT_MAX=500, SDT_N=150, SDT_PRES=90e3, SDT_BATT=30e3, SDT_PAUSE=1200;
// Les messages vivent 24 heures (22 décembre 2026, demande de l'utilisateur : « efface les messages de la salle des traders au
// bout de 24 heures ») : plus vieux, ils ne s'affichent plus (sdtFrais) et s'effacent de Firestore (sdtPurger : chacun les siens,
// un admin tous, avec leurs photos et leurs vidéos).
var SDT_DUREE=864e5, SDT_PURGE_T=6*3600e3;
function sdtFrais(L){var lim=Date.now()-SDT_DUREE;return (L||[]).filter(function(x){return Number(x&&x.cree)>=lim})}
var SDT_VID_MAX=10*1024*1024, SDT_VID_S=60, SDT_ECRAN_S=30, SDT_MORCEAU=720000, SDT_AP_MAX=60000;
var SDT={tM:0,els:null,doc:null,docVu:false,msgs:[],msgsVus:false,ko:'',msgKo:'',stopD:null,stopM:null,cree:false,ecoute:false,tB:0,tV:0,
  ici:{c:false,m:false},V:{},img:{},imgCh:{},vid:{},vidCh:{},dernier:0,vu:0,batT:0,lb:null,rec:null};
try{SDT.vu=Number(localStorage.getItem('jd-sdt-vu'))||0}catch(_){}

/* ═══ LES OUTILS ═══ */
function sdtMoi(){return typeof sfMoi==='function'?sfMoi():(typeof currentUser!=='undefined'&&currentUser?currentUser.uid:'')}
function sdtPseudo(){try{return String((typeof socProfil==='function'&&socProfil().pseudo)||'').slice(0,20)}catch(_){return ''}}
function sdtHM(ts){return typeof cmParisJH==='function'?cmParisJH(ts).h:new Date(ts).toTimeString().slice(0,5)}
function sdtJ(ts){return typeof cmParisJH==='function'?cmParisJH(ts).j:new Date(ts).toISOString().slice(0,10)}
function sdtAdmin(){return typeof adminAutorise==='function'&&adminAutorise()}
function sdtRefus(e){return !!(e&&(e.code==='permission-denied'||/permission|insufficient/i.test(String(e.message||''))))}
function sdtE(s){return typeof esc==='function'?esc(s):String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
// Les symboles façon SF Symbols (apple/symboles.js), sinon ceux de la Communauté ; « rec » : le rond plein de l'enregistrement.
function sdtI(n){
  if(n==='rec')return '<svg viewBox="0 0 24 24" aria-hidden="true" class="sdt-rec-i"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="4.6" fill="currentColor"/></svg>';
  var S={photo:'photo',ecran:'desktopcomputer',envoyer:'arrow_up',croix:'xmark',bulle:'chat_bubble',traders:'person_2',jouer:'play_fill',
    stop:'pause_fill',bas:'chevron_down',trading:'desktopcomputer',commu:'person_2',cadenas:'lock'};
  if(typeof jdSF==='function'&&S[n]){var s=jdSF(S[n],'sdt-sf');if(s)return s}
  return typeof cmI==='function'?cmI(n==='ecran'||n==='trading'?'ecran':n==='commu'?'traders':n):'';
}
function sdtPl(n,m){return n+' '+m+(n>1?'s':'')}
function sdtCalme(){return typeof cmCalme==='function'?cmCalme():!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}
function sdtAv(uid,nom,clic){return typeof cmAv==='function'?cmAv(uid,nom||'?','xs',clic===false?false:undefined):'<span class="cm-av xs">'+sdtE(String(nom||'?').charAt(0))+'</span>'}
function sdtNom(uid,p){return p||(typeof sf!=='undefined'&&sf.noms&&sf.noms[uid])||'Un trader'}
function sdtTx(){
  var F=window.fbFns||{}, X=window.fbTx;
  if(X&&X.runTransaction&&X.doc&&F.doc===X.doc)return {run:X.runTransaction,doc:X.doc};
  if(F.runTransaction&&F.doc)return {run:F.runTransaction,doc:F.doc};
  return null;
}
function sdtTaille(o){return o<1024*1024?Math.max(1,Math.round(o/1024))+' Ko':(o/1024/1024).toFixed(1).replace('.',',')+' Mo'}
function sdtDuree(s){s=Math.max(0,Math.round(s||0));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function sdtCle(){return 'sdt-'+Date.now().toString(36)+Math.random().toString(36).slice(2,8)}
function sdtVue(w){return SDT.V[w]||(SDT.V[w]={pj:null,prog:'',bas:true,neufs:0,note:'',envoi:false})}
function sdtPeutEcran(){return !!(navigator.mediaDevices&&navigator.mediaDevices.getDisplayMedia)&&!(window.matchMedia&&matchMedia('(pointer:coarse)').matches&&!matchMedia('(pointer:fine)').matches)}
function sdtPeutFilmer(){return sdtPeutEcran()&&typeof MediaRecorder==='function'}

/* ═══ LA SALLE : LA CRÉER, L'ÉCOUTER, Y ÊTRE ═══ */
// Être là (la rubrique ou le bloc à l'écran) : w = 'c' (la Communauté) ou 'm' (le Mode Trading).
function sdtIci(w,on){
  on=!!on;
  if(SDT.ici[w]===on){if(on)sdtEcouter();return}
  SDT.ici[w]=on;
  if(on){sdtEcouter();if(SDT.docVu&&!SDT.doc)sdtCreer();sdtBattre()}
  else if(!SDT.ici.c&&!SDT.ici.m){sdtPresence(false);clearInterval(SDT.tB);SDT.tB=0;sdtVeilleArret()}
  else sdtPresence(true);
}
function sdtLa(){return SDT.ici.c||SDT.ici.m}
// L'écoute : tant que la Communauté est ouverte (le nombre des messages non lus sur l'onglet) ou que la salle est à l'écran.
async function sdtEcouter(){
  if(SDT.ecoute)return;
  var F=window.fbFns, db=window.fbDb;if(!F||!db||typeof currentUser==='undefined'||!currentUser)return;
  SDT.ecoute=true;
  // un message qui passe ses 24 heures pendant qu'on lit s'en va ; la purge part un peu après l'arrivée, puis toutes les heures
  clearInterval(SDT.tF);SDT.tF=setInterval(sdtVieillir,60e3);
  clearTimeout(SDT.tP);SDT.tP=setTimeout(function(){sdtPurger()},4000);
  if(typeof F.onSnapshot!=='function'){sdtRelire();SDT.tV=setInterval(sdtRelire,8000);return}
  try{
    SDT.stopD=F.onSnapshot(F.doc(db,'posts',SDT_ID),function(s){
      SDT.doc=s&&s.exists&&s.exists()?s.data():null;SDT.docVu=true;
      if(!SDT.doc&&sdtLa())sdtCreer();
      sdtPresMaj();
    },function(e){SDT.ko=sdtRefus(e)?'regle':'reseau';sdtFormsMaj()});
    SDT.stopM=F.onSnapshot(F.query(F.collection(db,'posts',SDT_ID,'comments'),F.orderBy('cree','desc'),F.limit(SDT_N)),function(snap){
      var L=[];snap.forEach(function(x){L.push(Object.assign({id:x.id},x.data()))});
      SDT.msgs=sdtFrais(L.reverse());SDT.msgsVus=true;SDT.msgKo='';sdtFluxTous();sdtNonLusMaj();
    },function(e){SDT.msgKo=sdtRefus(e)?'regle':'reseau';sdtFluxTous()});
  }catch(e){SDT.ko='reseau';SDT.ecoute=false}
}
function sdtTaire(){
  if(SDT.stopD)try{SDT.stopD()}catch(_){}SDT.stopD=null;
  if(SDT.stopM)try{SDT.stopM()}catch(_){}SDT.stopM=null;
  clearInterval(SDT.tV);SDT.tV=0;SDT.ecoute=false;
  clearInterval(SDT.tF);SDT.tF=0;clearTimeout(SDT.tP);SDT.tP=0;
}
function sdtVieillir(){
  var n=SDT.msgs.length;SDT.msgs=sdtFrais(SDT.msgs);
  if(SDT.msgs.length!==n){sdtFluxTous();sdtNonLusMaj()}
  if(Date.now()-(SDT.purgeT||0)>3600e3)sdtPurger();
}
// Effacer de Firestore les messages de plus de 24 heures : les siens (la règle le permet à chacun), tous pour un admin ; leurs
// médias avec eux. Une fois toutes les six heures par appareil pour un membre (il lit les vieux messages pour trouver les siens),
// à chaque passage pour un admin, par lots de 200 jusqu'à ce qu'il n'en reste plus.
async function sdtPurger(){
  var F=window.fbFns, db=window.fbDb, moi=sdtMoi(), adm=sdtAdmin();
  if(SDT.purge||!F||!db||!moi||typeof F.where!=='function'||typeof F.getDocs!=='function'||typeof F.deleteDoc!=='function')return;
  if(!adm){var der=0;try{der=+localStorage.getItem('jd-sdt-purge')||0}catch(_){};if(Date.now()-der<SDT_PURGE_T)return}
  SDT.purge=true;SDT.purgeT=Date.now();var n=0;
  try{
    for(var tour=0;tour<(adm?10:1);tour++){
      var lim=Date.now()-SDT_DUREE, L=[];
      var q=await F.getDocs(F.query(F.collection(db,'posts',SDT_ID,'comments'),F.where('cree','<',lim),F.orderBy('cree'),F.limit(200)));
      q.forEach(function(x){L.push(Object.assign({id:x.id},x.data()))});
      var V=L.filter(function(M){return Number(M.cree)<lim&&(adm||M.uid===moi)});
      for(var i=0;i<V.length;i++){
        var M=V[i];
        try{await F.deleteDoc(F.doc(db,'posts',SDT_ID,'comments',M.id));n++}catch(e){continue}
        var m=M.m;if(m&&m.k){try{if(m.t==='img')await F.deleteDoc(F.doc(db,'postImg',m.k));else if(m.t==='vid')for(var k=0;k<(m.n||0);k++)await F.deleteDoc(F.doc(db,'postImg',m.k+'-v'+k))}catch(_){}}
      }
      if(L.length<200||!V.length)break;
    }
    if(!adm)try{localStorage.setItem('jd-sdt-purge',String(Date.now()))}catch(_){}
  }catch(e){}
  finally{SDT.purge=false;SDT.purgeN=(SDT.purgeN||0)+n}
}
async function sdtRelire(){
  var F=window.fbFns, db=window.fbDb;if(!F||!db)return;
  try{var s=await F.getDoc(F.doc(db,'posts',SDT_ID));SDT.doc=s.exists()?s.data():null;SDT.docVu=true;if(!SDT.doc&&sdtLa())sdtCreer();sdtPresMaj()}catch(_){}
  try{var q=await F.getDocs(F.query(F.collection(db,'posts',SDT_ID,'comments'),F.orderBy('cree','desc'),F.limit(SDT_N)));
    var L=[];q.forEach(function(x){L.push(Object.assign({id:x.id},x.data()))});SDT.msgs=sdtFrais(L.reverse());SDT.msgsVus=true;sdtFluxTous();sdtNonLusMaj()}
  catch(e){SDT.msgKo=sdtRefus(e)?'regle':'reseau';sdtFluxTous()}
}
// La créer si personne ne l'a fait : une transaction qui ne l'écrit que si elle n'existe pas (deux traders qui entrent ensemble).
async function sdtCreer(){
  if(SDT.cree)return;SDT.cree=true;
  var F=window.fbFns, db=window.fbDb;if(!F||!db)return;
  var data={uid:sdtMoi(),pseudo:sdtPseudo(),texte:'',img:false,votes:{},nCom:0,ouv:Date.now(),salle:{v:1,id:SDT_ID,perm:1,nom:SDT_NOM}};
  try{
    var X=sdtTx();
    if(X)await X.run(db,async function(tx){var s=await tx.get(X.doc(db,'posts',SDT_ID));if(!s.exists())tx.set(X.doc(db,'posts',SDT_ID),data)});
    else{var s=await F.getDoc(F.doc(db,'posts',SDT_ID));if(!s.exists())await F.setDoc(F.doc(db,'posts',SDT_ID),data)}
    SDT.ko='';
  }catch(e){SDT.ko=sdtRefus(e)?'regle':'reseau';if(SDT.ko==='reseau')SDT.cree=false;console.error('salle des traders :',e)}
  sdtFormsMaj();
  if(sdtLa())sdtPresence(true);
}
// La présence : votes.<moi> = {s: maintenant, p: pseudo, o: où (c / m)}, toutes les 30 s tant que la salle est à l'écran.
function sdtBattre(){
  clearInterval(SDT.tB);
  sdtPresence(true);
  SDT.tB=setInterval(function(){if(!sdtLa()){clearInterval(SDT.tB);SDT.tB=0;return}sdtVerifier();if((!document.hidden||sdtTient())&&sdtLa())sdtPresence(true)},SDT_BATT);
}
function sdtPresence(on){
  var F=window.fbFns, db=window.fbDb, moi=sdtMoi();if(!F||!db||!moi)return;
  if(on&&!SDT.doc)return;   // la salle n'existe pas encore : sdtCreer s'en charge
  var v=null;if(on){v={s:Date.now(),p:sdtPseudo(),o:SDT.ici.m?'m':'c'};if(typeof sdlEnrichir==='function')try{sdlEnrichir(v)}catch(_){}}
  var m={};m['votes.'+moi]=on?v:(F.deleteField?F.deleteField():null);
  if(on)SDT.batT=Date.now();
  try{Promise.resolve(F.updateDoc(F.doc(db,'posts',SDT_ID),m)).catch(function(){})}catch(_){}
}
// En séance (salle-live.js : le direct allumé, un trade il y a moins de 30 min ou une position ouverte), la présence tient
// même quand Minotor est caché : on trade dans l'onglet Tradovate.
function sdtTient(){return typeof sdlTient==='function'&&sdlTient()}
function sdtPresents(){
  var V=(SDT.doc&&SDT.doc.votes)||{}, lim=Date.now()-SDT_PRES, L=[];
  // o = 'f' : un trader qui parcourt la Communauté ailleurs que dans la salle (sphere.js, « Là maintenant ») — pas un connecté
  Object.keys(V).forEach(function(u){var v=V[u];if(v&&v.o!=='f'&&Number(v.s)>=lim)L.push({uid:u,p:v.p||'',s:Number(v.s),o:v.o==='m'?'m':'c'})});
  // moi d'abord quand j'y suis, puis les plus récents
  var moi=sdtMoi();
  return L.sort(function(a,b){return (b.uid===moi)-(a.uid===moi)||b.s-a.s});
}
// Le bloc du Mode Trading parti (la salle fermée, le bloc masqué) : il n'est plus là.
function sdtVerifier(){
  if(SDT.ici.m&&!(typeof MT!=='undefined'&&MT.ouvert&&SDT.els&&SDT.els.m&&SDT.els.m.isConnected))sdtIci('m',false);
  if(SDT.ici.c&&!(typeof currentView!=='undefined'&&currentView==='commu'&&typeof soc!=='undefined'&&soc.onglet==='traders'&&SDT.els&&SDT.els.c&&SDT.els.c.isConnected))sdtIci('c',false);
}
// Plus rien à l'écran : l'écoute s'arrête si la Communauté n'est pas ouverte non plus.
function sdtVeilleArret(){if(!(typeof currentView!=='undefined'&&currentView==='commu'))sdtTaire()}

/* ═══ LA CHARPENTE (la même pour la Communauté, w = 'c', et le Mode Trading, w = 'm') ═══ */
function sdtCharpente(w){
  var cm=w==='c';
  var form='<div class="sdt-form" id="sdt-'+w+'-form"></div>';
  var disc='<section class="sdt-disc" aria-labelledby="sdt-'+w+'-dt">'
      +(cm?'<header class="sdt-disc-h"><h3 id="sdt-'+w+'-dt">La discussion</h3><span class="sdt-pres" id="sdt-'+w+'-pres"></span></header>':'<h3 class="cm-sr" id="sdt-'+w+'-dt">La discussion de la salle des traders</h3>')
      +'<div class="sdt-flux" id="sdt-'+w+'-flux" data-lx="non" data-carre role="log" aria-label="Les messages de la salle des traders" tabindex="0" onscroll="sdtDefile(\''+w+'\')"'
        +' ondragover="sdtGlisse(event,\''+w+'\',1)" ondragleave="sdtGlisse(event,\''+w+'\',0)" ondrop="sdtDepose(event,\''+w+'\')"></div>'
      +'<button type="button" class="sdt-neufs" id="sdt-'+w+'-neufs" hidden onclick="sdtEnBas(\''+w+'\',true)">'+sdtI('bas')+'<span>Nouveaux messages</span></button>'
      +form
    +'</section>';
  if(!cm)return '<div class="sdt sdt-m" id="sdt-m" data-casse="non"><div class="sdl-m" id="sdl-m" data-lx="non" hidden></div>'+disc+'</div>';
  return '<section class="sdt sdt-c" id="sdt-c" data-casse="non" aria-labelledby="sdt-c-t">'
    +'<header class="sdt-tete"><div class="sdt-tete-t"><span class="sdt-live"><i></i>Ouverte en permanence</span>'
      +'<h2 id="sdt-c-t">La salle des traders</h2>'
      +'<p>Discute du marché en direct avec les traders connectés, partage tes captures et tes vidéos pendant que tu trades. Elle est aussi dans le Mode Trading.</p></div>'
      +'<button type="button" class="cm-btn sdt-vers-mt" onclick="sdtVersMT()">'+sdtI('trading')+'<span>Ouvrir le Mode Trading</span></button></header>'
    +'<section class="sdl" id="sdl-c" aria-labelledby="sdl-t" data-lx="non" hidden></section>'
    +'<div class="sdt-g">'+disc
      +'<aside class="sdt-cote" aria-labelledby="sdt-c-ct"><h3 id="sdt-c-ct">Connectés</h3><div id="sdt-c-liste" class="sdt-liste"></div>'
        +'<p class="sdt-cote-n">Un trader est connecté quand il a la salle sous les yeux, ici ou dans le Mode Trading.</p></aside>'
    +'</div>'
    +'<p class="sdt-pied">Les messages sont ceux des traders, jamais un conseil de Minotor. Une capture ou une vidéo se partage avec toute la salle.</p>'
  +'</section>';
}
// Poser la charpente dans un hôte (la rubrique ou le bloc) sans perdre ce qu'on écrivait.
// La charpente est gardée (SDT.els) : un rendu de la Communauté (qui vide #soc-host) ou du bloc la repose telle quelle — le
// message en cours, la pièce jointe, une vidéo lancée.
function sdtPoser(hote,w){
  SDT.els=SDT.els||{};
  var el=SDT.els[w];
  if(!el){
    var t=document.createElement('div');t.innerHTML=sdtCharpente(w);el=t.firstChild;SDT.els[w]=el;sdtVue(w).bas=true;
    var flux=el.querySelector('.sdt-flux');if(flux)flux.dataset.n='0';
  }
  if(el.parentNode!==hote){
    var a=document.activeElement, dedans=a&&el.contains(a);
    hote.innerHTML='';hote.appendChild(el);
    if(dedans&&a.isConnected)try{a.focus({preventScroll:true})}catch(_){}
    var f=el.querySelector('.sdt-flux');if(f&&sdtVue(w).bas)f.scrollTop=f.scrollHeight;
  }
  sdtFormMaj(w);sdtFluxMaj(w);sdtPresMaj();
  return el;
}

/* ─── La rubrique de la Communauté ─── */
function sdtRendre(h2){
  var bar=document.getElementById('cmx-barre');
  sdtPoser(h2,'c').style.setProperty('--sdt-haut',(bar&&bar.offsetHeight&&document.documentElement.classList.contains('cmx')?bar.offsetHeight+16:16)+'px');
  sdtIci('c',true);
  sdtLu();
}
function sdtOuvrir(){
  if(typeof CMX!=='undefined'&&CMX.ouvert&&typeof cmxPanneau==='function')cmxPanneau('');
  if(typeof MT!=='undefined'&&MT.ouvert&&typeof mtFermer==='function')mtFermer();
  if(typeof currentView!=='undefined'&&currentView==='commu'){if(typeof socOnglet==='function')socOnglet('traders');else{soc.onglet='traders';renderCommu()}return}
  soc.onglet='traders';switchView('commu');
}
function sdtVersMT(){if(typeof mtOuvrir==='function')mtOuvrir()}

/* ─── Le bloc du Mode Trading (trading.js l'appelle comme les autres : mtB_salle) ─── */
function mtB_salle(el,x){
  if(!el)return;
  sdtPoser(el,'m');
  if(x&&!x.querySelector('.sdt-x'))x.innerHTML='<button type="button" class="sdt-x" onclick="sdtOuvrir()" aria-label="Les traders connectés : ouvrir la salle dans la Communauté" data-tip="Ouvrir la salle dans la Communauté"><span class="sdt-x-p" id="sdt-x-p" aria-hidden="true"></span><span class="sdt-x-n" id="sdt-x-n"></span></button>';
  sdtIci('m',true);
  sdtPresMaj();
  if(!SDT.tM)SDT.tM=setInterval(function(){
    if(typeof MT!=='undefined'&&MT.ouvert&&SDT.els&&SDT.els.m&&SDT.els.m.isConnected)return;
    clearInterval(SDT.tM);SDT.tM=0;if(SDT.rec&&SDT.rec.w==='m')sdtFilmerStop();sdtIci('m',false);
  },2000);
}

/* ═══ LES CONNECTÉS ═══ */
function sdtPresMaj(){
  // un signe de vie qui a pris du retard (un onglet resté caché) repart tout de suite
  if(sdtLa()&&SDT.doc&&(!document.hidden||sdtTient())){var mv=((SDT.doc.votes||{})[sdtMoi()]);if((!mv||Date.now()-Number(mv.s||0)>SDT_BATT+5000)&&Date.now()-SDT.batT>5000)sdtPresence(true)}
  var L=sdtPresents(), n=L.length;
  var pile='<span class="cm-pile" aria-hidden="true">'+L.slice(0,4).map(function(x){return '<span class="cm-pile-a">'+sdtAv(x.uid,sdtNom(x.uid,x.p),false)+'</span>'}).join('')+'</span>';
  var txt=n?sdtPl(n,'trader')+' connecté'+(n>1?'s':''):'Personne pour l’instant';
  ['c','m'].forEach(function(w){
    var z=document.getElementById('sdt-'+w+'-pres');if(!z)return;
    var h=pile+'<b>'+txt+'</b>';if(z.innerHTML!==h)z.innerHTML=h;
  });
  var xn=document.getElementById('sdt-x-n');if(xn){var t=n?String(n)+' connecté'+(n>1?'s':''):'Personne';if(xn.textContent!==t)xn.textContent=t}
  var xp=document.getElementById('sdt-x-p');if(xp){var hp=pile;if(xp.innerHTML!==hp)xp.innerHTML=hp}
  var li=document.getElementById('sdt-c-liste');
  if(li){
    var moi=sdtMoi();
    var live=typeof sdlEnSeance==='function'?sdlEnSeance:function(){return false}, li2=typeof sdlListeHTML==='function'?sdlListeHTML:function(){return ''};
    var h2=n?'<ul>'+L.map(function(x){return '<li'+(live(x.uid)?' class="sdl-on"':'')+'>'+sdtAv(x.uid,sdtNom(x.uid,x.p))+'<span class="sdt-l-t"><b>'+sdtE(x.uid===moi?'Toi':sdtNom(x.uid,x.p))+'</b>'
      +'<em>'+(x.o==='m'?sdtI('trading')+'Dans le Mode Trading':sdtI('commu')+'Dans la Communauté')+'</em></span>'+li2(x.uid)+'</li>'}).join('')+'</ul>'
      :'<p class="sdt-liste-v">Personne n’est connecté pour l’instant.</p>';
    if(li.dataset.h!==h2){li.dataset.h=h2;li.innerHTML=h2}
  }
  if(typeof sdlVoir==='function')sdlVoir();
}

/* ═══ LE CHAMP ═══ */
function sdtFormsMaj(){sdtFormMaj('c');sdtFormMaj('m')}
function sdtFormMaj(w){
  var z=document.getElementById('sdt-'+w+'-form');if(!z)return;
  var moi=sdtPseudo(), V=sdtVue(w), etat;
  if(SDT.ko==='regle')etat='<p class="sdt-note ko" role="alert">Firestore refuse la salle à ton compte : la discussion se lit, elle ne s’écrit pas.</p>';
  else if(!moi)etat='<p class="sdt-note">Choisis ton pseudo pour écrire dans la salle. <button type="button" class="cm-btn" onclick="sdtPseudoChoisir()">Choisir mon pseudo</button></p>';
  var sig=JSON.stringify([SDT.ko==='regle',!!moi,sdtPeutEcran(),sdtPeutFilmer()]);
  if(z.dataset.sig===sig){sdtPjMaj(w);return}
  z.dataset.sig=sig;
  if(etat){z.innerHTML=etat;return}
  z.innerHTML='<div class="sdt-pj" id="sdt-'+w+'-pj" hidden></div>'
    +'<form class="sdt-champ" onsubmit="event.preventDefault();sdtEnvoyer(\''+w+'\')">'
      +'<div class="sdt-outils">'
        +'<button type="button" class="sdt-o" onclick="sdtChoisir(\''+w+'\')" aria-label="Joindre une photo ou une vidéo" data-tip="Une photo ou une vidéo">'+sdtI('photo')+'</button>'
        +(sdtPeutEcran()?'<button type="button" class="sdt-o" onclick="sdtCapture(\''+w+'\')" aria-label="Capturer mon écran" data-tip="Capture d’écran : ta plateforme, ton graphique">'+sdtI('ecran')+'</button>':'')
        +(sdtPeutFilmer()?'<button type="button" class="sdt-o sdt-o-rec" id="sdt-'+w+'-rec" onclick="sdtFilmer(\''+w+'\')" aria-label="Filmer mon écran, '+SDT_ECRAN_S+' secondes au plus" data-tip="Filmer ton écran ('+SDT_ECRAN_S+' s au plus)">'+sdtI('rec')+'</button>':'')
      +'</div>'
      +'<label class="cm-sr" for="sdt-'+w+'-ta">Ton message dans la salle des traders</label>'
      +'<textarea id="sdt-'+w+'-ta" rows="1" maxlength="'+SDT_MAX+'" autocomplete="off" enterkeyhint="send" placeholder="Écris à la salle…"'
        +' oninput="sdtSaisie(\''+w+'\')" onkeydown="sdtTouche(event,\''+w+'\')" onpaste="sdtColle(event,\''+w+'\')"></textarea>'
      +'<span class="sdt-cpt" id="sdt-'+w+'-cpt" aria-hidden="true"></span>'
      +'<button type="submit" class="sdt-env" id="sdt-'+w+'-env" aria-label="Envoyer">'+sdtI('envoyer')+'</button>'
    +'</form>'
    +'<input type="file" id="sdt-'+w+'-f" accept="image/*,video/*" hidden tabindex="-1" aria-hidden="true" onchange="sdtFichier(\''+w+'\',this)"/>'
    +'<p class="sdt-note" id="sdt-'+w+'-note" role="status" aria-live="polite"></p>';
  sdtPjMaj(w);
}
function sdtPseudoChoisir(){
  if(typeof MT!=='undefined'&&MT.ouvert&&typeof mtFermer==='function')mtFermer();
  if(typeof CM!=='undefined')CM.presOuv=true;
  if(typeof currentView!=='undefined'&&currentView==='commu'&&typeof socOnglet==='function'){socOnglet('classement');return}
  soc.onglet='classement';switchView('commu');
}
function sdtNote(w,t){var V=sdtVue(w);V.note=t||'';var e=document.getElementById('sdt-'+w+'-note');if(e)e.textContent=V.note}
function sdtSaisie(w){
  var t=document.getElementById('sdt-'+w+'-ta'), c=document.getElementById('sdt-'+w+'-cpt');if(!t)return;
  t.style.height='auto';t.style.height=Math.min(t.scrollHeight,120)+'px';
  if(c){var r=SDT_MAX-t.value.length;c.textContent=r<=60?String(r):''}
}
// Entrée envoie, Maj + Entrée passe à la ligne ; Échap quitte le champ (puis ferme ce qui est autour).
function sdtTouche(e,w){
  if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();sdtEnvoyer(w)}
}

/* ═══ LES PIÈCES JOINTES : une photo, une vidéo, une capture de l'écran, l'écran filmé ═══ */
function sdtChoisir(w){var f=document.getElementById('sdt-'+w+'-f');if(f){f.value='';f.click()}}
function sdtFichier(w,inp){var f=inp&&inp.files&&inp.files[0];if(f)sdtJoindre(w,f)}
function sdtColle(e,w){
  var it=e.clipboardData&&e.clipboardData.items;if(!it)return;
  for(var i=0;i<it.length;i++){if(it[i].kind==='file'&&/^(image|video)\//.test(it[i].type)){var f=it[i].getAsFile();if(f){e.preventDefault();sdtJoindre(w,f);return}}}
}
function sdtGlisse(e,w,on){
  if(on&&!(e.dataTransfer&&[].some.call(e.dataTransfer.types||[],function(t){return t==='Files'})))return;
  e.preventDefault();var f=document.getElementById('sdt-'+w+'-flux');if(f)f.classList.toggle('glisse',!!on);
}
function sdtDepose(e,w){
  e.preventDefault();var f=document.getElementById('sdt-'+w+'-flux');if(f)f.classList.remove('glisse');
  var x=e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0];if(x)sdtJoindre(w,x);
}
async function sdtJoindre(w,f){
  if(!sdtPseudo()){sdtNote(w,'Choisis d’abord ton pseudo pour écrire dans la salle.');return}
  var V=sdtVue(w);
  if(V.envoi){sdtNote(w,'Un envoi est en cours.');return}
  if(/^image\//.test(f.type)){
    sdtNote(w,'Préparation de la photo…');
    try{
      var data=await cmCompresser(f,900000), d=await sdtDims(data);
      V.pj={t:'img',data:data,w:d.w,h:d.h,nom:f.name||'Capture'};sdtNote(w,'');
    }catch(e){V.pj=null;sdtNote(w,'Cette photo ne s’ouvre pas : '+String(e&&e.message||'format inconnu')+'.')}
  }else if(/^video\//.test(f.type)){
    if(f.size>SDT_VID_MAX){sdtNote(w,'Cette vidéo pèse '+sdtTaille(f.size)+' : 10 Mo au plus. Raccourcis-la, ou filme ton écran depuis la salle.');return}
    sdtNote(w,'Préparation de la vidéo…');
    try{
      var I=await sdtVidInfo(f);
      if(I.d>SDT_VID_S+.5){sdtNote(w,'Cette vidéo dure '+sdtDuree(I.d)+' : une minute au plus.');return}
      V.pj={t:'vid',blob:f,mime:f.type||'video/mp4',w:I.w,h:I.h,d:I.d,ap:I.ap,o:f.size,nom:f.name||'Vidéo'};sdtNote(w,'');
    }catch(e){V.pj=null;sdtNote(w,'Cette vidéo ne se lit pas dans ce navigateur. Essaie un fichier MP4.')}
  }else{sdtNote(w,'Seules les photos et les vidéos se partagent dans la salle.');return}
  sdtPjMaj(w);
  var t=document.getElementById('sdt-'+w+'-ta');if(t)try{t.focus({preventScroll:true})}catch(_){}
}
function sdtDims(src){return new Promise(function(ok){var im=new Image();im.onload=function(){ok({w:im.naturalWidth,h:im.naturalHeight})};im.onerror=function(){ok({w:0,h:0})};im.src=src})}
// La vidéo : sa taille, sa durée et une image d'aperçu (la première image, 480 px de large, moins de 60 000 caractères).
function sdtVidInfo(blob,duree){
  return new Promise(function(ok,ko){
    var u=URL.createObjectURL(blob), v=document.createElement('video'), fini=false;
    v.muted=true;v.playsInline=true;v.preload='auto';
    var fin=function(r,e){if(fini)return;fini=true;clearTimeout(tm);URL.revokeObjectURL(u);if(e)ko(e);else ok(r)};
    var tm=setTimeout(function(){fin(null,new Error('vidéo illisible'))},12000);
    v.onerror=function(){fin(null,new Error('vidéo illisible'))};
    v.onloadedmetadata=function(){
      var d=isFinite(v.duration)?v.duration:(duree||0);
      // une vidéo de l'écran (webm) n'a pas toujours de durée : on la lit au bout
      if(!isFinite(v.duration)&&!duree){v.currentTime=1e7;v.ontimeupdate=function(){v.ontimeupdate=null;d=v.duration||0;v.currentTime=.1}}
      else v.currentTime=Math.min(.1,d/2||0);
      v.onseeked=function(){
        if(!isFinite(v.duration)&&!duree&&!(d>0))return;
        var W=v.videoWidth||640,H=v.videoHeight||360,k=Math.min(1,480/W),c=document.createElement('canvas');
        c.width=Math.max(1,Math.round(W*k));c.height=Math.max(1,Math.round(H*k));
        var ap='';try{var x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,c.width,c.height);x.drawImage(v,0,0,c.width,c.height);
          for(var q=.72;q>.3;q-=.12){ap=c.toDataURL('image/jpeg',q);if(ap.length<SDT_AP_MAX)break}if(ap.length>=SDT_AP_MAX)ap=''}catch(_){ap=''}
        fin({w:W,h:H,d:d||duree||0,ap:ap});
      };
    };
    v.src=u;
  });
}
function sdtPjRetirer(w){var V=sdtVue(w);if(V.envoi)return;V.pj=null;sdtPjMaj(w);sdtNote(w,'')}
function sdtPjMaj(w){
  var z=document.getElementById('sdt-'+w+'-pj');if(!z)return;
  var V=sdtVue(w), P=V.pj, R=SDT.rec&&SDT.rec.w===w?SDT.rec:null, h='';
  if(R)h='<div class="sdt-pj-c sdt-pj-rec" role="status"><span class="sdt-rec-pt" aria-hidden="true"></span><span class="sdt-pj-t"><b>Ton écran est filmé</b><em id="sdt-'+w+'-rect">'+sdtDuree(R.s)+' sur '+sdtDuree(SDT_ECRAN_S)+'</em></span>'
    +'<button type="button" class="cm-btn sdt-pj-b" onclick="sdtFilmerStop()">'+sdtI('stop')+'<span>Arrêter</span></button></div>';
  else if(P){
    var vis=P.t==='img'?'<img src="'+P.data+'" alt="">':(P.ap?'<img src="'+P.ap+'" alt="">':'<span class="sdt-pj-v">'+sdtI('jouer')+'</span>');
    var t=P.t==='img'?'Photo · '+(P.w&&P.h?P.w+' × '+P.h:'prête'):'Vidéo · '+sdtDuree(P.d)+' · '+sdtTaille(P.o||0);
    h='<div class="sdt-pj-c"><span class="sdt-pj-i'+(P.t==='vid'?' vid':'')+'">'+vis+'</span><span class="sdt-pj-t"><b>'+sdtE(P.t==='img'?'Photo jointe':'Vidéo jointe')+'</b><em>'+sdtE(V.prog||t)+'</em>'
      +(V.prog?'<i class="sdt-pj-barre"><i style="width:'+(V.pc||0)+'%"></i></i>':'')+'</span>'
      +(V.envoi?'':'<button type="button" class="sdt-pj-x" onclick="sdtPjRetirer(\''+w+'\')" aria-label="Retirer la pièce jointe">'+sdtI('croix')+'</button>')+'</div>';
  }
  z.hidden=!h;if(z.dataset.h!==h){z.dataset.h=h;z.innerHTML=h}
  var rb=document.getElementById('sdt-'+w+'-rec');if(rb){rb.classList.toggle('on',!!R);rb.setAttribute('aria-pressed',R?'true':'false')}
}
// Une capture de l'écran (ta plateforme, ton graphique) : le navigateur demande ce qu'on partage, une seule image est prise.
async function sdtCapture(w){
  if(!sdtPeutEcran())return;
  var s=null;
  try{
    s=await navigator.mediaDevices.getDisplayMedia({video:{frameRate:5},audio:false});
    var v=document.createElement('video');v.muted=true;v.playsInline=true;v.srcObject=s;
    await new Promise(function(ok,ko){v.onloadedmetadata=function(){v.play().then(ok,ok)};setTimeout(function(){ko(new Error('écran muet'))},8000)});
    await new Promise(function(r){setTimeout(r,250)});
    var c=document.createElement('canvas');c.width=v.videoWidth;c.height=v.videoHeight;c.getContext('2d').drawImage(v,0,0);
    var blob=await new Promise(function(r){c.toBlob(r,'image/png')});
    s.getTracks().forEach(function(t){t.stop()});s=null;
    if(blob)await sdtJoindre(w,new File([blob],'Capture d’écran.png',{type:'image/png'}));
  }catch(e){
    if(s)s.getTracks().forEach(function(t){t.stop()});
    if(!(e&&(e.name==='NotAllowedError'||e.name==='AbortError')))sdtNote(w,'La capture n’a pas pu se faire. Tu peux coller une capture (Ctrl + V) dans le champ.');
  }
}
// Filmer son écran : 30 s au plus, arrêté par « Arrêter », par le navigateur (« Arrêter le partage ») ou au bout du temps.
async function sdtFilmer(w){
  if(SDT.rec){sdtFilmerStop();return}
  if(!sdtPeutFilmer())return;
  if(!sdtPseudo()){sdtNote(w,'Choisis d’abord ton pseudo pour écrire dans la salle.');return}
  var s;
  try{s=await navigator.mediaDevices.getDisplayMedia({video:{frameRate:15},audio:false})}
  catch(e){if(!(e&&(e.name==='NotAllowedError'||e.name==='AbortError')))sdtNote(w,'Ton navigateur ne laisse pas filmer l’écran.');return}
  var types=['video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm','video/mp4'], mime='';
  for(var i=0;i<types.length;i++)if(MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(types[i])){mime=types[i];break}
  var r;try{r=new MediaRecorder(s,mime?{mimeType:mime,videoBitsPerSecond:1200000}:{videoBitsPerSecond:1200000})}
  catch(e){s.getTracks().forEach(function(t){t.stop()});sdtNote(w,'Ton navigateur ne sait pas filmer l’écran.');return}
  var bouts=[], R={w:w,r:r,s:0,flux:s,t0:Date.now(),tm:0};SDT.rec=R;
  r.ondataavailable=function(e){if(e.data&&e.data.size)bouts.push(e.data)};
  r.onstop=async function(){
    clearInterval(R.tm);s.getTracks().forEach(function(t){t.stop()});
    var duree=(Date.now()-R.t0)/1000;SDT.rec=null;sdtPjMaj(w);
    var blob=new Blob(bouts,{type:(r.mimeType||mime||'video/webm').split(';')[0]});
    if(!blob.size){sdtNote(w,'La vidéo est vide.');return}
    if(blob.size>SDT_VID_MAX){sdtNote(w,'La vidéo dépasse 10 Mo.');return}
    try{var I=await sdtVidInfo(blob,duree);sdtVue(w).pj={t:'vid',blob:blob,mime:blob.type,w:I.w,h:I.h,d:I.d||duree,ap:I.ap,o:blob.size,nom:'Mon écran'};sdtNote(w,'')}
    catch(e){sdtVue(w).pj={t:'vid',blob:blob,mime:blob.type,w:0,h:0,d:duree,ap:'',o:blob.size,nom:'Mon écran'}}
    sdtPjMaj(w);var t=document.getElementById('sdt-'+w+'-ta');if(t)try{t.focus({preventScroll:true})}catch(_){}
  };
  s.getVideoTracks().forEach(function(t){t.onended=function(){if(SDT.rec===R)sdtFilmerStop()}});
  r.start(1000);
  R.tm=setInterval(function(){R.s=Math.min(SDT_ECRAN_S,Math.round((Date.now()-R.t0)/1000));var e=document.getElementById('sdt-'+w+'-rect');if(e)e.textContent=sdtDuree(R.s)+' sur '+sdtDuree(SDT_ECRAN_S);if(R.s>=SDT_ECRAN_S)sdtFilmerStop()},500);
  sdtVue(w).pj=null;sdtPjMaj(w);sdtNote(w,'Ton écran est filmé : montre ton graphique, puis « Arrêter ».');
}
function sdtFilmerStop(){var R=SDT.rec;if(!R)return;try{if(R.r.state!=='inactive')R.r.stop()}catch(_){}}

/* ═══ ENVOYER, RETIRER ═══ */
function sdtB64(u8){var s='',k=0x8000;for(var i=0;i<u8.length;i+=k)s+=String.fromCharCode.apply(null,u8.subarray(i,i+k));return btoa(s)}
async function sdtEnvoyer(w){
  var t=document.getElementById('sdt-'+w+'-ta'), V=sdtVue(w);if(!t)return;
  var tx=t.value.replace(/[ \t]+/g,' ').replace(/\n{3,}/g,'\n\n').trim().slice(0,SDT_MAX), P=V.pj;
  if(!tx&&!P)return;
  if(SDT.rec){sdtNote(w,'Arrête d’abord de filmer ton écran.');return}
  if(V.envoi||Date.now()-SDT.dernier<SDT_PAUSE){sdtNote(w,'Un instant entre deux messages.');return}
  var F=window.fbFns, db=window.fbDb, moi=sdtMoi();if(!F||!db||!moi)return;
  if(!SDT.doc&&!SDT.cree)await sdtCreer();
  V.envoi=true;SDT.dernier=Date.now();V.bas=true;sdtNote(w,'');
  var cle='', n=0, m=null;
  try{
    if(P&&P.t==='img'){
      cle=sdtCle();V.prog='Envoi de la photo…';V.pc=40;sdtPjMaj(w);
      await F.setDoc(F.doc(db,'postImg',cle),{uid:moi,data:P.data});SDT.img[cle]=P.data;
      m={t:'img',k:cle,w:P.w||0,h:P.h||0};
    }else if(P&&P.t==='vid'){
      cle=sdtCle();var u8=new Uint8Array(await P.blob.arrayBuffer());n=Math.ceil(u8.length/SDT_MORCEAU);
      for(var i=0;i<n;i++){
        V.prog='Envoi de la vidéo… '+Math.round(i/n*100)+' %';V.pc=Math.round(i/n*100);sdtPjMaj(w);
        await F.setDoc(F.doc(db,'postImg',cle+'-v'+i),{uid:moi,data:sdtB64(u8.subarray(i*SDT_MORCEAU,(i+1)*SDT_MORCEAU)),i:i,n:n});
      }
      SDT.vid[cle]=URL.createObjectURL(P.blob);
      m={t:'vid',k:cle,n:n,w:P.w||0,h:P.h||0,d:Math.round((P.d||0)*10)/10,mime:String(P.mime||'video/mp4').split(';')[0],o:P.o||0,ap:P.ap||''};
    }
    var doc={uid:moi,pseudo:sdtPseudo(),texte:tx,cree:Date.now()};if(m)doc.m=m;
    t.value='';sdtSaisie(w);
    await F.addDoc(F.collection(db,'posts',SDT_ID,'comments'),doc);
    V.pj=null;V.prog='';V.pc=0;
  }catch(err){
    t.value=tx;sdtSaisie(w);V.prog='';V.pc=0;
    // ce qui est parti d'un média resté sans message : on l'efface
    if(cle){try{if(m&&m.t==='img'||(P&&P.t==='img'))await F.deleteDoc(F.doc(db,'postImg',cle));else for(var j=0;j<n;j++)await F.deleteDoc(F.doc(db,'postImg',cle+'-v'+j))}catch(_){}}
    sdtNote(w,sdtRefus(err)?'Ton message n’est pas parti : Firestore l’a refusé.':'Ton message n’est pas parti : le réseau ne répond pas. Réessaie.');
  }
  V.envoi=false;sdtPjMaj(w);
  if(!window.matchMedia||!matchMedia('(pointer:coarse)').matches)try{t.focus({preventScroll:true})}catch(_){}
}
async function sdtRetirer(id){
  var M=SDT.msgs.filter(function(x){return x.id===id})[0];if(!M)return;
  if(typeof jdConfirmer==='function'&&!await jdConfirmer({titre:'Retirer ce message ?',texte:M.m?'Il disparaît de la salle pour tout le monde, avec sa '+(M.m.t==='vid'?'vidéo':'photo')+'.':'Il disparaît de la salle pour tout le monde.',ok:'Retirer',danger:true}))return;
  var F=window.fbFns, db=window.fbDb;if(!F||!db)return;
  try{await F.deleteDoc(F.doc(db,'posts',SDT_ID,'comments',id))}
  catch(e){if(typeof jdAlerte==='function')jdAlerte({titre:'Message non retiré',texte:sdtRefus(e)?'Firestore a refusé de le retirer.':'Le réseau ne répond pas.',type:'err'});return}
  var m=M.m;if(m&&m.k){try{if(m.t==='img')await F.deleteDoc(F.doc(db,'postImg',m.k));else for(var i=0;i<(m.n||0);i++)await F.deleteDoc(F.doc(db,'postImg',m.k+'-v'+i))}catch(_){}}
}

/* ═══ LA DISCUSSION ═══ */
function sdtFluxTous(){sdtFluxMaj('c');sdtFluxMaj('m')}
// Une séance partagée (salle-live.js) vient de la synchro : seulement pour les membres qu'elle sert, comme tout le direct.
function sdtVisible(M){return !(M&&M.m&&M.m.t==='pl')||(typeof sdlPermis==='function'&&sdlPermis())}
function sdtJourTxt(ts){
  var j=sdtJ(ts), auj=sdtJ(Date.now()), hier=sdtJ(Date.now()-864e5);
  if(j===auj)return 'Aujourd’hui';if(j===hier)return 'Hier';
  try{return new Date(ts).toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',timeZone:'Europe/Paris'})}catch(_){return j}
}
function sdtMediaHTML(M,w){
  var m=M.m;if(m&&m.t==='pl')return typeof sdlMsgHTML==='function'?sdlMsgHTML(M):'';
  if(!m||!m.k)return '';
  var nom=sdtNom(M.uid,M.pseudo), r=m.w&&m.h?' style="aspect-ratio:'+m.w+' / '+m.h+'"':'';
  if(m.t==='img')return '<button type="button" class="sdt-md sdt-img"'+r+' onclick="sdtVoir(\''+sdtE(M.id)+'\')" aria-label="Agrandir la photo de '+sdtE(nom)+'">'
    +'<img alt="" data-sdt-img="'+sdtE(m.k)+'"'+(SDT.img[m.k]?' src="'+SDT.img[m.k]+'"':'')+'/></button>';
  if(m.t==='vid')return '<div class="sdt-md sdt-vid"'+r+' data-sdt-vid="'+sdtE(m.k)+'">'
    +(m.ap?'<img alt="" src="'+m.ap+'"/>':'')
    +'<button type="button" class="sdt-vid-b" onclick="sdtLire(\''+sdtE(M.id)+'\',this)" aria-label="Lire la vidéo de '+sdtE(nom)+', '+sdtDuree(m.d)+'">'+sdtI('jouer')+'</button>'
    +'<em class="sdt-vid-d">'+sdtDuree(m.d)+'</em></div>';
  return '';
}
function sdtMsgHTML(M,w,adm,moi){
  var mien=M.uid===moi, nom=mien?'Toi':sdtNom(M.uid,M.pseudo), c=Number(M.cree)||0;
  return '<span class="sdt-m-a" data-u="'+sdtE(M.uid||'')+'">'+sdtAv(M.uid,M.pseudo||'?',w==='m'?false:undefined)+'</span>'
    +'<div class="sdt-m-c"><span class="sdt-m-h"><b>'+sdtE(nom)+'</b><time datetime="'+new Date(c).toISOString()+'">'+sdtE(sdtHM(c))+'</time></span>'
      +(M.texte?'<p>'+sdtE(String(M.texte).slice(0,SDT_MAX))+'</p>':'')+sdtMediaHTML(M,w)+'</div>'
    +((mien||adm)&&SDT.ko!=='regle'?'<button type="button" class="sdt-m-x" onclick="sdtRetirer(\''+sdtE(M.id)+'\')" aria-label="Retirer ce message">'+sdtI('croix')+'</button>':'');
}
// La discussion se met à jour message par message : un message déjà là ne se redessine pas (une vidéo lancée continue).
function sdtFluxMaj(w){
  var f=document.getElementById('sdt-'+w+'-flux');if(!f)return;
  var moi=sdtMoi(), adm=sdtAdmin(), V=sdtVue(w), vide='';
  if(SDT.msgKo==='regle')vide='<p class="sdt-vide ko" role="alert">'+sdtI('cadenas')+'<span>Les messages de la salle ne se lisent pas : Firestore refuse leur lecture.</span></p>';
  else if(!SDT.msgsVus)vide='<div class="sdt-sq" aria-hidden="true"><i></i><i></i><i></i></div>';
  else if(!SDT.msgs.length)vide='<p class="sdt-vide">'+sdtI('bulle')+'<span>Aucun message ces dernières 24 heures : ici, les messages s’effacent au bout d’une journée. Dis bonjour à la salle : tes captures et tes vidéos aussi sont les bienvenues.</span></p>';
  if(vide){if(f.dataset.vide!==vide){f.dataset.vide=vide;f.innerHTML=vide}f.dataset.n='0';return}
  if(f.dataset.vide){f.dataset.vide='';f.innerHTML=''}
  // l'ordre voulu : un séparateur par jour, puis les messages
  var veut=[], jour='', avant='', avantT=0;
  SDT.msgs.forEach(function(M){
    if(!sdtVisible(M))return;
    var c=Number(M.cree)||0, j=sdtJ(c);
    if(j!==jour){jour=j;veut.push({k:'j-'+j,j:c});avant=''}
    var suite=avant===M.uid&&c-avantT<5*60e3;avant=M.uid;avantT=c;
    veut.push({k:'m-'+M.id,M:M,suite:suite});
  });
  var n0=f.querySelectorAll('.sdt-msg').length, bas=V.bas, cles={};
  veut.forEach(function(x){cles[x.k]=1});
  [].slice.call(f.children).forEach(function(el){if(!cles[el.dataset.k])el.remove()});
  var prec=null;
  veut.forEach(function(x){
    var el=f.querySelector('[data-k="'+x.k+'"]');
    if(!el){
      el=document.createElement('div');el.dataset.k=x.k;
      if(x.j){el.className='sdt-jour';el.setAttribute('role','separator');el.innerHTML='<span>'+sdtE(sdtJourTxt(x.j))+'</span>'}
      else{el.className='sdt-msg'+(x.M.uid===moi?' moi':'')+(x.M.m?' a-md':'');el.innerHTML=sdtMsgHTML(x.M,w,adm,moi)}
    }else if(x.M){
      // un message dont le texte a changé (rare) ou dont le droit de le retirer change : on le redessine
      var sig=(x.M.texte||'')+'|'+(adm?1:0)+'|'+(SDT.ko==='regle'?1:0);
      if(el.dataset.sig&&el.dataset.sig!==sig&&!el.querySelector('video'))el.innerHTML=sdtMsgHTML(x.M,w,adm,moi);
    }
    if(x.M){el.dataset.sig=(x.M.texte||'')+'|'+(adm?1:0)+'|'+(SDT.ko==='regle'?1:0);el.classList.toggle('suite',!!x.suite)}
    if(x.j){var tj=sdtJourTxt(x.j),sp=el.querySelector('span');if(sp&&sp.textContent!==tj)sp.textContent=tj}
    var attendu=prec?prec.nextSibling:f.firstChild;
    if(attendu!==el)f.insertBefore(el,attendu);
    prec=el;
  });
  sdtImgsCharger(f);
  var n=f.querySelectorAll('.sdt-msg').length;
  if(bas)f.scrollTop=f.scrollHeight;
  else if(n>n0&&f.dataset.n!=='0'){V.neufs+=n-n0;var b=document.getElementById('sdt-'+w+'-neufs');if(b){b.hidden=false;b.querySelector('span').textContent=V.neufs>1?V.neufs+' nouveaux messages':'1 nouveau message'}}
  f.dataset.n=String(n);
  if(bas)sdtLu();
  if(typeof sdlAnneauxMaj==='function')try{sdlAnneauxMaj()}catch(_){}
}
function sdtDefile(w){
  var f=document.getElementById('sdt-'+w+'-flux');if(!f)return;var V=sdtVue(w);
  V.bas=f.scrollHeight-f.scrollTop-f.clientHeight<48;
  if(V.bas){V.neufs=0;var b=document.getElementById('sdt-'+w+'-neufs');if(b)b.hidden=true;sdtLu()}
}
function sdtEnBas(w,focus){
  var f=document.getElementById('sdt-'+w+'-flux');if(!f)return;var V=sdtVue(w);
  f.scrollTop=f.scrollHeight;V.bas=true;V.neufs=0;var b=document.getElementById('sdt-'+w+'-neufs');if(b)b.hidden=true;
  if(focus)try{f.focus({preventScroll:true})}catch(_){}
  sdtLu();
}
// Une photo se lit quand son message paraît (une lecture par photo, gardée le temps de la visite).
function sdtImgsCharger(f){
  [].forEach.call(f.querySelectorAll('img[data-sdt-img]:not([src])'),function(im){
    var k=im.getAttribute('data-sdt-img');
    if(SDT.img[k]){im.src=SDT.img[k];return}
    if(SDT.imgCh[k])return;SDT.imgCh[k]=1;
    var F=window.fbFns, db=window.fbDb;if(!F||!db)return;
    Promise.resolve(F.getDoc(F.doc(db,'postImg',k))).then(function(s){
      var d=s&&s.exists&&s.exists()?s.data():null;
      if(d&&d.data){SDT.img[k]=d.data;document.querySelectorAll('img[data-sdt-img="'+k+'"]').forEach(function(x){x.src=d.data})}
      else document.querySelectorAll('img[data-sdt-img="'+k+'"]').forEach(function(x){var b=x.closest('.sdt-md');if(b){b.classList.add('ko');b.innerHTML='<span>Photo indisponible</span>'}});
    }).catch(function(){SDT.imgCh[k]=0});
  });
}
// Une vidéo se lit quand on la lance : ses morceaux, puis le lecteur du navigateur (ses commandes : lire, le son, le plein écran).
async function sdtLire(id,b){
  var M=SDT.msgs.filter(function(x){return x.id===id})[0], m=M&&M.m;if(!m||!m.k)return;
  var boite=b&&b.closest('.sdt-vid');if(!boite)return;
  var pose=function(u){
    boite.innerHTML='<video controls playsinline autoplay src="'+u+'" aria-label="La vidéo de '+sdtE(sdtNom(M.uid,M.pseudo))+'"></video>';
    var v=boite.querySelector('video');if(v)try{v.play().catch(function(){})}catch(_){}
  };
  if(SDT.vid[m.k]){pose(SDT.vid[m.k]);return}
  if(SDT.vidCh[m.k])return;SDT.vidCh[m.k]=1;
  var F=window.fbFns, db=window.fbDb;
  b.disabled=true;b.innerHTML='<span class="sdt-vid-c">0 %</span>';
  try{
    var bouts=[];
    for(var i=0;i<(m.n||0);i++){
      var s=await F.getDoc(F.doc(db,'postImg',m.k+'-v'+i)), d=s&&s.exists&&s.exists()?s.data():null;
      if(!d||!d.data)throw new Error('morceau manquant');
      var bin=atob(d.data), u8=new Uint8Array(bin.length);for(var j=0;j<bin.length;j++)u8[j]=bin.charCodeAt(j);bouts.push(u8);
      var c=b.querySelector('.sdt-vid-c');if(c)c.textContent=Math.round((i+1)/m.n*100)+' %';
    }
    var u=URL.createObjectURL(new Blob(bouts,{type:m.mime||'video/mp4'}));SDT.vid[m.k]=u;
    document.querySelectorAll('.sdt-vid[data-sdt-vid="'+m.k+'"]').forEach(function(x){if(x!==boite){var bb=x.querySelector('.sdt-vid-b');if(bb){bb.disabled=false;bb.innerHTML=sdtI('jouer')}}});
    pose(u);
  }catch(e){
    SDT.vidCh[m.k]=0;b.disabled=false;b.innerHTML=sdtI('jouer');
    boite.classList.add('ko');var em=boite.querySelector('.sdt-vid-d');if(em)em.textContent='Vidéo indisponible';
  }
  SDT.vidCh[m.k]=0;
}

/* ═══ LA PHOTO EN GRAND ═══ */
function sdtVoir(id){
  var M=SDT.msgs.filter(function(x){return x.id===id})[0], m=M&&M.m;if(!m||!SDT.img[m.k])return;
  sdtVoirFermer(true);
  var o=document.createElement('div');o.id='sdt-lb';o.className='sdt-lb';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
  o.setAttribute('aria-label','La photo de '+sdtNom(M.uid,M.pseudo));
  o.innerHTML='<div class="sdt-lb-f" onclick="sdtVoirFermer()"></div><img src="'+SDT.img[m.k]+'" alt="La photo de '+sdtE(sdtNom(M.uid,M.pseudo))+'"/>'
    +'<p class="sdt-lb-t"><b>'+sdtE(sdtNom(M.uid,M.pseudo))+'</b> · '+sdtE(sdtHM(Number(M.cree)||0))+(M.texte?' · '+sdtE(String(M.texte).slice(0,140)):'')+'</p>'
    +'<button type="button" class="sdt-lb-x" onclick="sdtVoirFermer()" aria-label="Fermer">'+sdtI('croix')+'</button>';
  SDT.lb={el:o,retour:document.activeElement};
  document.body.appendChild(o);
  var x=o.querySelector('.sdt-lb-x');if(x)try{x.focus({preventScroll:true})}catch(_){}
}
function sdtVoirFermer(vite){
  var L=SDT.lb;if(!L)return false;SDT.lb=null;
  if(L.el&&L.el.parentNode)L.el.parentNode.removeChild(L.el);
  if(!vite&&L.retour&&L.retour.isConnected)try{L.retour.focus({preventScroll:true})}catch(_){}
  return true;
}

/* ═══ LES NON LUS (l'onglet de la Communauté) ═══ */
function sdtNonLus(){
  var moi=sdtMoi();return SDT.msgs.filter(function(M){return M.uid!==moi&&(Number(M.cree)||0)>SDT.vu&&sdtVisible(M)}).length;
}
function sdtLu(){
  var dernier=SDT.msgs.length?Number(SDT.msgs[SDT.msgs.length-1].cree)||0:0;
  var vue=(SDT.ici.c&&sdtVue('c').bas)||(SDT.ici.m&&sdtVue('m').bas);
  if(!vue||dernier<=SDT.vu||document.hidden)return;
  SDT.vu=dernier;try{localStorage.setItem('jd-sdt-vu',String(dernier))}catch(_){}
  sdtNonLusMaj();
}
function sdtNonLusMaj(){
  var b=document.querySelector('#cm-tabs button[data-t="traders"]');if(!b)return;
  var n=SDT.ici.c?0:sdtNonLus(), em=b.querySelector('.cm-tab-n');
  if(em){em.textContent=n>9?'9+':n||'';em.hidden=!n}
  b.setAttribute('aria-label','La salle des traders'+(n?', '+sdtPl(n,'message')+' non lu'+(n>1?'s':''):''));
}

/* ═══ LES ENVELOPPES ═══ */
(function(){
  // L'onglet « La salle », juste après le Fil (la piste est posée une fois par cmMonter).
  if(typeof cmTabsBoutons==='function'){var bT=cmTabsBoutons;cmTabsBoutons=function(){
    var h=bT.apply(this,arguments);
    var mien='<button type="button" role="tab" data-t="traders" onclick="socOnglet(\'traders\')" aria-label="La salle des traders">'+(typeof cmI==='function'?cmI('bulle'):'')
      +'<span class="cm-tab-l">La salle</span><span class="cm-tab-c" aria-hidden="true">Salle</span><em class="cm-tab-n" hidden></em></button>';
    var i=h.indexOf('data-t="explorer"');if(i<0)return h+mien;
    var j=h.lastIndexOf('<button',i);return h.slice(0,j)+mien+h.slice(j);
  }}
  // La rubrique « traders » : le reste de renderCommu passe comme pour une autre rubrique, sans dessiner le Classement que la
  // rubrique inconnue prendrait ; la salle se pose dans #soc-host.
  if(typeof renderCommu==='function'){var bR=renderCommu;renderCommu=function(){
    if(typeof soc==='undefined'||soc.onglet!=='traders'){
      if(SDT.ici.c)sdtIci('c',false);
      var r=bR.apply(this,arguments);if(typeof currentUser!=='undefined'&&currentUser)sdtEcouter();try{sdtNonLusMaj()}catch(_){}return r;
    }
    var cl=window.socClassementHTML;window.socClassementHTML=function(){return ''};
    var r2;try{r2=bR.apply(this,arguments)}finally{window.socClassementHTML=cl}
    var h2=document.getElementById('soc-host');
    if(h2&&typeof currentUser!=='undefined'&&currentUser&&soc.erreur!=='permission-denied')try{sdtRendre(h2)}catch(e){console.error('salle des traders :',e)}
    try{sdtNonLusMaj()}catch(_){}
    return r2;
  }}
  // cmTabsMaj redessine les pastilles des onglets : celle de la salle aussi.
  if(typeof cmTabsMaj==='function'){var bM=cmTabsMaj;cmTabsMaj=function(){var r=bM.apply(this,arguments);try{sdtNonLusMaj()}catch(_){}return r}}
  // Quitter la Communauté : la rubrique n'est plus à l'écran ; l'écoute continue tant que le bloc du Mode Trading est là.
  var bS=window.switchView;
  if(typeof bS==='function')window.switchView=function(v){if(v!=='commu'){if(SDT.ici.c)sdtIci('c',false);if(!SDT.ici.m)sdtTaire()}return bS.apply(this,arguments)};
  if(typeof logout==='function'){var bL=logout;logout=function(){sdtIci('c',false);sdtIci('m',false);sdtTaire();return bL.apply(this,arguments)}}
  // Échap, avant tout le reste (window, en capture : avant le clavier du Mode Trading, posé sur document) : la photo en grand se
  // ferme d'abord ; dans le champ de la salle du Mode Trading, on quitte le champ (le Mode Trading reste ouvert).
  window.addEventListener('keydown',function(e){
    if(e.key!=='Escape')return;
    if(SDT.lb){e.preventDefault();e.stopPropagation();sdtVoirFermer();return}
    var a=document.activeElement;
    if(a&&a.closest&&a.closest('#sdt-m')&&/^(TEXTAREA|INPUT)$/.test(a.tagName)){e.preventDefault();e.stopPropagation();a.blur();var f=document.getElementById('sdt-m-flux');if(f)try{f.focus({preventScroll:true})}catch(_){}}
  },true);
  // Échap dans la rubrique (plein.js appelle cmmEchap) : le champ se quitte d'abord.
  var bE=typeof cmmEchap==='function'?cmmEchap:null;
  if(bE)cmmEchap=function(champ){
    if(typeof currentView!=='undefined'&&currentView==='commu'&&typeof soc!=='undefined'&&soc.onglet==='traders'&&champ){
      var a=document.activeElement;if(a&&a.closest&&a.closest('#sdt-c')){a.blur();var f=document.getElementById('sdt-c-flux');if(f)try{f.focus({preventScroll:true})}catch(_){}return true}
    }
    return bE.apply(this,arguments);
  };
  document.addEventListener('visibilitychange',function(){if(!document.hidden&&sdtLa()){sdtPresence(true);sdtLu()}});
  window.addEventListener('pagehide',function(){if(sdtLa())sdtPresence(false)});
  // L'adresse : #communaute/salle-des-traders (adresses.js : ADR_CM).
  function adr(){
    if(typeof ADR_CM==='object'&&ADR_CM&&!ADR_CM.traders)ADR_CM.traders='salle-des-traders';
    if(typeof ADR_TITRES==='object'&&ADR_TITRES&&!ADR_TITRES['communaute/salle-des-traders'])ADR_TITRES['communaute/salle-des-traders']='Communauté, la salle des traders';
  }
  adr();if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',adr);else setTimeout(adr,0);
})();
