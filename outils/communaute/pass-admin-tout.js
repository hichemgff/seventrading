/* ═══ LE MINOTOR PASS ENTIER POUR LES DEUX ADMINS (préfixe pat, état PAT) ═══
   Demande de l'utilisateur, 8 novembre 2026 : « Fais en sorte que hichemgff@gmail.com & eynissbouzned@gmail.com aient accès à tout,
   comme ça on peut tout tester […] débloque-nous tout ce qu'il y a à débloquer. » Sur ces deux comptes seulement (adtAdmin,
   outils/admin/tout.js : l'adresse Gmail lue sans points ni « +étiquette »), jamais dans la vue admin d'un membre.
   Un déblocage VIRTUEL, calculé à l'affichage : rien n'est écrit dans la sauvegarde (users/{uid}.pass.inv, .cx, .ins restent les
   vrais) ni dans le profil publié (public/{uid}.pass : k.no, ins, od, vx restent les vrais), sauf ce que l'admin PORTE (le cadre,
   l'avatar, la bannière, les insignes… choisis : P.eq et sa ligne « … porté » au Grand Livre, publiés comme d'habitude).
   - Les objets (PS_OBJ, tous les genres : cadres, avatars, bannières, titres, citations, typographies, habillages de certificat,
     ceux de la piste et des travaux ; les ambiances ont quitté le catalogue le 8 novembre 2026, elles ne se débloquent plus) :
     possédés dans le Trésor, « Ma carte », l'aperçu, la carte de trader, la piste (« Les grandes récompenses »), et portables
     (psEquiper) ; ce qui est porté se voit partout (psEqPublic).
   - Le Codex (pcdA, pcdNb) : chaque carte à soi dans l'album et la fiche (son histoire, sa leçon) ; « Ce jour dans l'histoire »
     reste réel (la lire donne la vraie carte).
   - Les insignes (psInsListe) : ceux des mythes (PQT_INS), les places du Classement de la semaine et du mois d'avant et de la
     saison, et les reliques des six ligues — à montrer dans « Tes insignes » et à porter sur la carte (trois au plus).
   - Le fil de la saison : chaque chapitre se lit (pqtChapitreDuJour) ; le chapitre en cours reste le vrai.
   L'économie reste réelle : les Mint'or, l'alpha, les coffres (un objet virtuel n'est jamais un doublon), la Néo-Agora et le marché
   des traders (« À toi » seulement pour ce qui est vraiment dans le trésor : on peut tout acheter), les premiers pas, les succès,
   les quêtes, les tâches et les jalons du Codex se calculent sur les vrais objets ; un objet qu'on n'a que par ce déblocage ne se
   vend ni à la Néo-Agora ni au marché des traders, et ne s'échange pas.
   Comment : P.inv (le trésor) n'est jamais remplacé dans les données ; pendant qu'une vue du Pass se dessine (des fonctions
   synchrones : patVue), il est servi par un Proxy qui ajoute les objets du catalogue à la lecture (les écritures et les clés
   restent celles du vrai trésor : une copie, JSON ou Firestore, n'en voit que le vrai) ; tout calcul qui donne ou compte
   (psCalc, psDonner, les coffres, les succès…) repasse au réel (patReel), même appelé pendant un dessin. Une mention discrète,
   « Admin · tout débloqué », dans le pupitre du Pass. Pour le retirer : ce fichier et pass-admin-tout.css hors des tuples
   d'outils/comparateur/injecte.py (ce qui est porté et qu'on n'a pas vraiment ne se montre plus). */
var PAT={v:0,r:0,sw:[],prox:typeof WeakMap==='function'?new WeakMap():null,ins:null,insJ:''};
function patOwn(o,k){return !!o&&typeof k==='string'&&Object.prototype.hasOwnProperty.call(o,k)}
// L'admin, sur son propre Pass (jamais dans la vue lecture seule d'un membre).
function patActif(){
  try{return typeof adtAdmin==='function'&&adtAdmin()&&!(typeof adminVueActive==='function'&&adminVueActive())}catch(_){return false}
}
// Un dessin du Pass est en cours (et rien de réel au-dessus de lui).
function patVirtuel(){return PAT.v>0&&PAT.r===0&&PAT.sw.length>0}
// P est-il le Pass de l'admin servi pendant ce dessin ?
function patPour(P){if(!P||!patVirtuel())return false;for(var i=0;i<PAT.sw.length;i++)if(PAT.sw[i].P===P)return true;return false}
// Le vrai trésor de P (derrière le Proxy le temps d'un dessin).
function patInvReel(P){var I=P&&P.inv;if(!I||typeof I!=='object')return {};var t=PAT.prox&&PAT.prox.get(I);return t||I}
function patAReel(P,id){var I=patInvReel(P);return patOwn(I,id)&&!!I[id]}
// L'objet est à l'admin pour de vrai (dans son trésor, ou déposé au marché des traders).
function patMien(id){
  var d=typeof getUserData==='function'&&getUserData(), P=d&&d.pass;if(!P)return false;
  if(patAReel(P,id))return true;
  try{return typeof psmDepot==='function'&&!!psmDepot(P,id)}catch(_){return false}
}
// Seulement par ce déblocage : à l'admin pour l'affichage, pas pour l'économie.
function patVirtuelSeul(id){return patActif()&&patOwn(typeof PS_OBJ!=='undefined'?PS_OBJ:null,id)&&!patMien(id)}
function patProxy(P,I){
  var X=new Proxy(I,{
    get:function(t,k,r){
      var v=Reflect.get(t,k,r);
      if(v||typeof k!=='string'||!(PAT.v>0&&PAT.r===0)||typeof PS_OBJ==='undefined'||!patOwn(PS_OBJ,k))return v;
      // un objet déposé au marché des traders reste « En vente » (le Trésor le dit), pas « À toi »
      try{if(typeof psmDepot==='function'&&psmDepot(P,k))return v}catch(_){}
      return 1;
    },
    has:function(t,k){return Reflect.has(t,k)||(typeof k==='string'&&PAT.v>0&&PAT.r===0&&typeof PS_OBJ!=='undefined'&&patOwn(PS_OBJ,k))}
  });
  if(PAT.prox)PAT.prox.set(X,I);
  return X;
}
/* Un dessin (synchrone) : le temps de l'appel, le trésor de l'admin est servi par le Proxy ; à la sortie, le vrai trésor revient à
   sa place. Imbriqué : rien de plus. C : un calcul du Pass passé en premier argument (son P est servi aussi). */
function patAvec(fn,self,args,C){
  if(PAT.v>0){PAT.v++;try{return fn.apply(self,args)}finally{PAT.v--}}
  if(!patActif())return fn.apply(self,args);
  var L=[];
  var servir=function(P){
    if(!P||typeof P!=='object'||!P.inv||typeof P.inv!=='object'||Array.isArray(P.inv))return;
    if(L.some(function(s){return s.P===P})||(PAT.prox&&PAT.prox.get(P.inv)))return;
    var I=P.inv, X=patProxy(P,I);P.inv=X;L.push({P:P,I:I,X:X});
  };
  try{servir(typeof psEtat==='function'?psEtat():null)}catch(_){}
  try{if(C&&typeof C==='object')servir(C.P)}catch(_){}
  PAT.sw=L;PAT.v=1;
  try{return fn.apply(self,args)}
  finally{PAT.v=0;PAT.sw=[];L.forEach(function(s){if(s.P.inv===s.X)s.P.inv=s.I})}
}
// Ce qui donne, compte ou vend : toujours sur le vrai trésor, même appelé pendant un dessin.
function patReel(fn,self,args){PAT.r++;try{return fn.apply(self,args)}finally{PAT.r--}}
function patEnvVue(nom,avecC){
  var f=window[nom];if(typeof f!=='function'||f._patV)return;
  var g=function(){return patAvec(f,this,arguments,avecC?arguments[0]:null)};g._patV=1;window[nom]=g;
}
function patEnvReel(nom){
  var f=window[nom];if(typeof f!=='function'||f._patR)return;
  var g=function(){return patReel(f,this,arguments)};g._patR=1;window[nom]=g;
}
/* Les insignes qu'un admin peut montrer : ceux des mythes et des légendes, les places du Classement (la semaine et le mois d'avant,
   la saison en cours) et les reliques des six ligues. Gardés pour la journée. */
function patInsTous(){
  var auj=typeof psAuj==='function'?psAuj():'';
  if(PAT.ins&&PAT.insJ===auj)return PAT.ins;
  var L=[];
  try{
    if(typeof PQT_INS!=='undefined')Object.keys(PQT_INS).forEach(function(id){L.push(id)});
    var lw=psDec(psLundi(auj),-7), mp=psMoisAvant(auj).k, S=psSaison(auj).id;
    ['1','3','10'].forEach(function(t){L.push('w'+t+':'+lw)});
    ['1','3','10'].forEach(function(t){L.push('m'+t+':'+mp)});
    ['1','3','10'].forEach(function(t){L.push('s'+t+':'+S)});
    (typeof PS_LIGUES!=='undefined'?PS_LIGUES:[]).forEach(function(l){L.push('lg:'+l.id+':'+S)});
  }catch(e){console.error('pass admin, insignes :',e)}
  PAT.insJ=auj;
  return PAT.ins=L.filter(function(id,i,a){return typeof psInsOk==='function'&&psInsOk(id)&&a.indexOf(id)===i&&(typeof psInsInfo!=='function'||!!psInsInfo(id))});
}
// La mention, dans le pupitre du Pass : une capsule grise, jamais d'or (l'action principale reste « Tout réclamer »).
function patMentionHTML(){
  var tip='Pour les deux admins : tout le Minotor Pass se porte et se voit (objets, Codex, insignes, chapitres), sans rien écrire dans ta sauvegarde. Les Mint’or, l’alpha, les coffres et le marché restent réels.';
  return '<span class="ap-badge pat-adm" id="pat-adm" data-tip="'+esc(tip)+'">'+psI('lock_open')+'<span>Admin · tout débloqué</span><span class="cm-sr"> · '+esc(tip)+'</span></span>';
}
(function(){
  if(typeof psEtat!=='function'||typeof PS_OBJ==='undefined')return;
  // Posséder, pour l'affichage : psPossede (le Trésor compte les siens), pcdA et pcdNb (le Codex), psInsListe (les insignes).
  if(typeof psPossede==='function'){var bP=psPossede;psPossede=function(P,id){return bP.apply(this,arguments)||(patPour(P)&&patOwn(PS_OBJ,id))}}
  if(typeof pcdA==='function'){var bA=pcdA;pcdA=function(P,id){return bA.apply(this,arguments)||(patPour(P)&&!!(typeof pcdCarte==='function'&&pcdCarte(id)))}}
  if(typeof pcdNb==='function'){var bN=pcdNb;pcdNb=function(P,f){
    var n=bN.apply(this,arguments);
    try{var Q=P||psEtat();if(patPour(Q)&&typeof PCD_L!=='undefined')return PCD_L.filter(function(c){return !f||c.f===f}).length}catch(_){}
    return n}}
  if(typeof psInsListe==='function'){var bI=psInsListe;psInsListe=function(P,max){
    var L=bI.apply(this,arguments);if(!patPour(P))return L;
    var vu={}, out=L.slice();L.forEach(function(x){vu[x]=1});
    patInsTous().forEach(function(id){if(!vu[id]){vu[id]=1;out.push(id)}});
    return out.slice(0,max||24)}}
  /* Ce que l'admin porte, prêt à montrer et à publier : chaque emplacement avec un objet du catalogue du bon genre, ses insignes
     (bien formés). Toujours (pas seulement pendant un dessin) : la photo de l'admin dans le Fil, son profil publié. */
  if(typeof psEqPublic==='function'){var bE=psEqPublic;psEqPublic=function(P){
    var eq=bE.apply(this,arguments);
    try{
      var d=typeof getUserData==='function'&&getUserData();
      if(!P||!P.eq||!d||P!==d.pass||!patActif())return eq;
      var o2={};
      Object.keys(PS_EQ_T).forEach(function(f){var id=P.eq[f], o=psObjet(id);if(o&&o.t===PS_EQ_T[f])o2[f]=id});
      var ins=Array.isArray(P.eq.in)?P.eq.in.filter(function(x,i,a){return psInsOk(x)&&a.indexOf(x)===i}).slice(0,3):[];
      if(ins.length)o2.in=ins;
      if(eq&&eq.ch)o2.ch=eq.ch;
      return o2;
    }catch(e){return eq}
  }}
  // Les dessins du Pass : servis avec tout le catalogue.
  ['psCollectionHTML','pscCarteHTML','pcdCodexHTML','psInsignesHTML','psGrandesHTML'].forEach(function(n){patEnvVue(n,true)});
  ['pscApercuPanneau','pscSurvol','pscVoir','pscInsigne','psCarteDe','psEquiper','vcTon','pcdFicheHTML','pcdFicheVoisine','pcdTuileHTML'].forEach(function(n){patEnvVue(n)});
  /* Ce qui donne, compte, vend ou achète : le réel, toujours. Et ce que voient les autres : psDe (ton Pass tel qu'il se publie —
     ses insignes gagnés font « Les champions de l'alpha »), les chiffres de la carte (psChiffresVal, pqtOd, psStatsMoi). */
  ['psDe','psChiffresVal','pqtOd','psStatsMoi','psDepartV2','psCalc','psSucces','psSuccesDe','psAReclamer','psDefis','psDefisDe','psBadges','psPublic','psDonner','pcdDonner','pcdJalons',
   'psInsDonner','psCoffreOuvrir','psAcheter','psVendre','psReclamer','psDefiReclamer','psTravailReclamer','psSucReclamer',
   'psToutReclamer','psTachesAuto','pqtAuto','pqtQueteDe','pqtVie','psAgoraHTML','psCoffresHTML','psCofDetailHTML','pcdCeJourHTML',
   'psmVendre','psmAcheter','psmVendreOuvrir'].forEach(patEnvReel);
  // Le marché des traders : jamais un objet qu'on n'a que par ce déblocage.
  if(typeof psmPeutVendre==='function'){var bV=psmPeutVendre;psmPeutVendre=function(id){if(patVirtuelSeul(id))return false;return bV.apply(this,arguments)}}
  // Le premier pas « Porte un cadre » ne se fait pas avec un cadre qu'on n'a que par ce déblocage (ses Mint'or restent réels).
  if(typeof PS_PP!=='undefined'&&Array.isArray(PS_PP))PS_PP.forEach(function(x){
    if(!x||x.id!=='pp-cadre'||typeof x.ok!=='function'||x.ok._pat)return;
    var b=x.ok;x.ok=function(C){if(!b.apply(this,arguments))return false;if(!patActif())return true;var c=C&&C.P&&C.P.eq&&C.P.eq.c;return !!c&&patAReel(C.P,c)};x.ok._pat=1;
  });
  /* Le Trésor : un objet qu'on n'a que par ce déblocage se porte, il ne se vend pas (le lien « Vendre » de sa vignette s'en va). */
  if(typeof psCollectionHTML==='function'){var bC=psCollectionHTML;psCollectionHTML=function(){
    var h=bC.apply(this,arguments);
    try{if(patActif())h=h.replace(/<button type="button" class="ps-lien" onclick="psVendreClic\('([^']+)'\)"[^>]*>[^<]*<\/button>/g,function(m,id){return patVirtuelSeul(id)?'':m})}catch(_){}
    return h}}
  /* L'aperçu en grand : ni « Vendre à la Néo-Agora » ni « Mettre en vente au marché » (psmPeutVendre) pour un objet virtuel ;
     « À toi » devient « Débloqué pour les admins ». */
  if(typeof pscApercuPanneau==='function'){var bAp=pscApercuPanneau;pscApercuPanneau=function(id){
    var h=bAp.apply(this,arguments);
    try{if(patVirtuelSeul(id)){
      h=h.replace(/<button type="button" class="ps-b" id="psc-ap-ven[^"]*"[\s\S]*?<\/button>/,'');
      h=h.replace(/(<h3 id="psc-ap-h[^"]*">[\s\S]*?<\/h3><em>)(Tu le portes|À toi) · /,function(m,deb,t){return deb+(t==='À toi'?'Débloqué pour les admins':'Tu le portes · débloqué pour les admins')+' · '});
    }}catch(_){}
    return h}}
  // La fiche d'une carte du Codex qu'on n'a que par ce déblocage : pas de date d'arrivée (« Dans ton Codex depuis le … »).
  if(typeof pcdFicheHTML==='function'){var bF=pcdFicheHTML;pcdFicheHTML=function(c,P){
    var h=bF.apply(this,arguments);
    try{var Q=P||psEtat();if(c&&patActif()&&Q&&!(Q.cx&&patOwn(Q.cx,c.id)))h=h.replace(/<p class="pcd-f-a">[\s\S]*?<\/p>/,'<p class="pcd-f-a">'+psI('lock_open')+'Débloquée pour les admins : elle n’est pas encore dans ton vrai Codex</p>')}catch(_){}
    return h}}
  // Le fil de la saison : chaque chapitre se lit ; « ici » reste le vrai chapitre, et le suivant garde son niveau.
  if(typeof pqtChapitreDuJour==='function'){var bQ=pqtChapitreDuJour;pqtChapitreDuJour=function(){
    var F=bQ.apply(this,arguments);
    try{if(!F||!Array.isArray(F.L)||!patActif())return F;
      var L=F.L.map(function(x){return Object.assign({},x,{ouvert:true,adm:!x.ouvert})});
      return {c:(F.c&&L[F.c.i])||L[0],L:L,suiv:F.suiv?L[F.suiv.i]||null:null}}catch(_){return F}
  }}
  // La mention, sous la saison dans le pupitre.
  if(typeof psHeroHTML==='function'){var bH=psHeroHTML;psHeroHTML=function(){
    var h=bH.apply(this,arguments);
    try{if(patActif()&&h.indexOf('id="pat-adm"')<0){var i=h.indexOf('<div class="ps-niv">');h=i>=0?h.slice(0,i)+patMentionHTML()+h.slice(i):h}}catch(_){}
    return h}}
})();
