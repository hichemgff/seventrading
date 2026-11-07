
/* ═══ LA BARRE DU HAUT : MENU DU COMPTE ET NOTIFICATIONS ═══
   La photo et le pseudo ouvrent un menu (survol ou clic) : « Mon profil » et
   « Déconnexion ». La cloche ouvre les notifications, calculées sur les données
   de la Communauté déjà publiques — demandes d'abonnement, nouveaux abonnés,
   likes et commentaires sur mes posts, et pour les admins les signalements.
   L'état (ce qui a déjà été vu) vit dans users/{uid}.notifs :
   {init, vu, vuAct (l'Activité de la Communauté : la vie sociale vue là-bas), abonnes:[uid], posts:{pid:{v:[uid],c:n}},
   rep:n, repv:[identifiants des signalements vus], liste:[{id,t,ts,…}], annonces (false = coupées),
   nv:{clé d'une annonce déjà notifiée: instant},
   — les traders que je suis (7 novembre 2026) : sps:[uid] (mes abonnements au relevé d'avant), spv:[pid] (leurs publications
   déjà vues), cmp:{'uid|jour': signature de sa journée publiée}, cmpA:['uid|jour' déjà annoncés]}. */
var notif={ouvert:false,pub:null,posts:null,lu:0,charge:false,dem:[],ok:{}};
var BARRE_IC={
  cloche:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>',
  moi:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.6-4 4.5-6 8-6s6.4 2 8 6"/></svg>',
  sortie:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg>',
  chev:'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4"/></svg>',
  respect:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.2-9.4C1.7 7.8 3.8 4.5 7.2 4.5c2 0 3.6 1.1 4.8 2.8 1.2-1.7 2.8-2.8 4.8-2.8 3.4 0 5.5 3.3 4.4 6.6-1.7 4.8-9.2 9.4-9.2 9.4z"/></svg>',
  bulle:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.7 7.1L3 21l1.9-6.3A8 8 0 1 1 21 12z"/></svg>',
  plus:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="4"/><path d="M2 21c1.4-3.6 4-5.4 7-5.4M19 8v6M16 11h6"/></svg>',
  drapeau:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 22V4M4 4h13l-2 4 2 4H4"/></svg>'
};

/* ─── Le menu du compte ─── */
function moiPop(){return document.getElementById('hud-moi-pop')}
function moiRemplir(){
  var pop=moiPop(); if(!pop)return;
  var P=typeof profilDonnees==='function'?profilDonnees():{}, mail=(currentUser&&currentUser.email)||'';
  var nom=P.pseudo||[P.prenom,P.nom].filter(Boolean).join(' ')||mail.split('@')[0]||'Moi';
  var av=P.photo?'<img src="'+esc(P.photo)+'" alt="">':'<b>'+esc(typeof profilInitiales==='function'?profilInitiales(P):nom.slice(0,2).toUpperCase())+'</b>';
  var tv=!P.photo&&typeof jdAvStyle==='function'?jdAvStyle(currentUser&&currentUser.uid):'';
  pop.innerHTML='<div class="hud-moi-t"><span class="hud-moi-av'+(tv?' jd-av':'')+'"'+tv+'>'+av+'</span><span><b>'+esc(nom)+'</b>'+(mail?'<small>'+esc(mail)+'</small>':'')+'</span></div>'
    +'<button type="button" role="menuitem" onclick="moiFermer();openSettings()">'+BARRE_IC.moi+'<span>Mon profil</span></button>'
    +'<button type="button" role="menuitem" class="sortie" onclick="moiSortir()">'+BARRE_IC.sortie+'<span>Déconnexion</span></button>';
}
var moiT=0;
function moiOuvrir(){
  clearTimeout(moiT); var pop=moiPop(), b=document.getElementById('hud-moi-b'); if(!pop||!pop.hidden)return;
  notifFermer(); moiRemplir(); pop.hidden=false; if(b)b.setAttribute('aria-expanded','true');
}
function moiFermer(){clearTimeout(moiT);var pop=moiPop(),b=document.getElementById('hud-moi-b');if(pop)pop.hidden=true;if(b)b.setAttribute('aria-expanded','false')}
// Pas de « logout » dans l'onclick : l'ancien thème vide le texte des boutons [onclick*="logout"].
function moiSortir(){moiFermer();logout()}
function moiBasculer(){var pop=moiPop();if(pop&&pop.hidden){moiOuvrir();var x=pop.querySelector('button');if(x)x.focus({preventScroll:true})}else moiFermer()}

/* ─── Les notifications : calcul ─── */
function notifEtat(d){
  d.notifs=d.notifs&&typeof d.notifs==='object'?d.notifs:{};
  var N=d.notifs; if(!Array.isArray(N.liste))N.liste=[]; if(!Array.isArray(N.abonnes))N.abonnes=[];
  if(!N.posts||typeof N.posts!=='object')N.posts={}; if(typeof N.vu!=='number')N.vu=0; if(typeof N.rep!=='number')N.rep=0;
  return N;
}
// La vue lecture seule d'un membre (admin, index.html) : userDataCache porte ses données, currentUser reste l'admin. La cloche
// reste celle de l'admin (ses données, gardées dans adminVueOriginal) et rien ne se relève ni ne s'écrit sur les données du
// membre (bug du 31 octobre 2026 : de fausses bulles « Nouvel abonné », un like de l'admin rangé chez le membre).
function ntfVueAdmin(){return typeof adminVueActive==='function'&&adminVueActive()}
// Un geste sur une notification de l'admin (une carte, Accepter, Refuser) le ramène d'abord à ses propres données : les
// modules qui mènent ailleurs eux-mêmes (une mention, le Pass, le swing, un message) passent avant notifAller.
function ntfSortirVue(){if(ntfVueAdmin()&&typeof adminQuitterVue==='function')adminQuitterVue()}
function ntfD(){
  if(ntfVueAdmin()&&typeof adminVueOriginal!=='undefined'&&adminVueOriginal&&adminVueOriginal.ud)return adminVueOriginal.ud;
  return typeof getUserData==='function'?getUserData():null;
}
// La vie sociale (les types de l'Activité de la Communauté, plein.js ; mentions.js y ajoute les mentions) : ouvrir l'Activité
// la marque comme vue (notifs.vuAct) ; le reste (les annonces, les comptes, les débriefs, le Pass) ne se voit que dans la cloche.
function ntfSocial(x){return !!(x&&(typeof CMX_ACT_T!=='undefined'&&CMX_ACT_T?CMX_ACT_T[x.t]:/^(abonne|respect|com|signal|mention|sp|cmp)$/.test(x.t)))}
function ntfSeuil(N,x){var v=Number(N.vu)||0;return ntfSocial(x)?Math.max(v,Number(N.vuAct)||0):v}
// Une lecture qui compte vient du serveur : hors ligne, getDocs rend ce que le cache a (souvent rien, metadata.fromCache).
// La prendre pour la vérité effaçait ce qui est retenu : au relevé suivant, chaque abonné revenait en « Nouvel abonné »
// (bug du 31 octobre 2026). Une lecture du cache est donc un échec.
async function ntfLireListe(q){
  var s=await window.fbFns.getDocs(q),l=[];
  if(s&&s.metadata&&s.metadata.fromCache){var e=new Error('lu dans le cache');e.code='cache';throw e}
  s.forEach(function(x){l.push(Object.assign({id:x.id,uid:x.id},x.data()))});
  return l;
}
async function notifLire(){
  var F=window.fbFns, db=window.fbDb; if(!F||!db||!currentUser)return false;
  var moi=currentUser.uid, rien=function(){return null};
  try{
    var r=await Promise.all([
      ntfLireListe(F.collection(db,'public')).catch(rien),
      (F.query?ntfLireListe(F.query(F.collection(db,'posts'),F.orderBy('cree','desc'),F.limit(80))):ntfLireListe(F.collection(db,'posts'))).catch(rien),
      // Ses propres publications, même sorties des 80 dernières de la Communauté (la requête du mur : sans orderBy, aucun
      // index composé) : un like sur une publication de la semaine dernière arrive aussi.
      (F.query&&F.where)?ntfLireListe(F.query(F.collection(db,'posts'),F.where('uid','==',moi),F.limit(100))).catch(rien):Promise.resolve(null),
      (typeof adminAutorise==='function'&&adminAutorise())?ntfLireListe(F.collection(db,'reports')).catch(rien):Promise.resolve(null)
    ]);
    // Ce qui a été lu au serveur à ce relevé : le reste n'est ni comparé ni remplacé.
    notif.ok={pub:!!r[0],posts:!!r[1],mien:!!(r[1]&&r[2]),rep:!!r[3]};
    if(r[0])notif.pub=r[0];
    if(r[1]){var vus={},L=[];r[1].concat(r[2]||[]).forEach(function(p){if(p&&p.id&&!vus[p.id]){vus[p.id]=1;L.push(Object.assign({},p,{uid:p.uid}))}});notif.posts=L}
    notif.rep=r[3];
    return true;
  }catch(e){return false}
}
function notifNom(uid){
  var u=(notif.pub||[]).find(function(x){return x.uid===uid});
  return (u&&!u.prive&&u.pseudo)||(u&&u.pseudo)||'Un trader';
}
function notifAv(uid){var u=(notif.pub||[]).find(function(x){return x.uid===uid});return u&&!u.prive&&u.av||''}
// Le texte d'une publication, sans son enveloppe (SF_MARQUE puis le JSON de ce qu'elle porte : publier.js, cmEnvTexte). Un
// extrait d'autrefois, coupé à 40 caractères, a pu garder le début de la marque seul : le séparateur invisible qui l'ouvre suffit.
function ntfPropre(t){t=String(t||'');var i=typeof SF_MARQUE==='string'?t.indexOf(SF_MARQUE):-1;if(i<0)i=t.indexOf('⁣');if(i>=0)t=t.slice(0,i);return t.replace(/\s+/g,' ').trim()}
function notifExtrait(p){
  var t=ntfPropre(typeof sfTexte==='function'&&p?sfTexte(p):(p&&p.texte));
  if(t)return t.length>42?t.slice(0,40)+'…':t;
  // Sans texte (une séance publiée telle quelle, une image) : ce que la publication est.
  var c='';try{c=typeof cmCat==='function'?cmCat(p):''}catch(_){c=''}
  return c==='payout'?'ton payout':c==='challenge'?'ton challenge':c==='seance'?'ta séance':'ta publication';
}
// L'extrait d'une notification déjà rangée (une d'avant le 31 octobre 2026 peut porter l'enveloppe JSON) : le texte seul.
function ntfEx(ex){var t=ntfPropre(ex);return t||(/"iso"/.test(String(ex||''))?'ta séance':'ta publication')}
function ntfPostEtat(p,moi){return {v:notifRespects(p,moi),c:p.nCom||0}}
// Les c derniers commentaires d'une publication (les plus récents d'abord) : ceux du trader ne lui sont pas annoncés.
function ntfComsRecents(pid,n){
  var F=window.fbFns, db=window.fbDb;
  if(!F||!F.query||!F.orderBy||!F.limit)return Promise.reject(new Error('requête impossible'));
  return ntfLireListe(F.query(F.collection(db,'posts',pid,'comments'),F.orderBy('cree','desc'),F.limit(n)));
}
async function notifRafraichir(){
  if(notif.charge||!currentUser||typeof getUserData!=='function'||!getUserData())return;
  if(ntfVueAdmin())return;
  notif.charge=true;
  var ok=false, moi=currentUser.uid, O, mesComs={}, mesTr={}, comAut={}, cmpLu={};
  try{
    ok=await notifLire(); O=notif.ok||{};
    // Les commentaires neufs de mes publications : seulement ceux des autres (répondre sous sa propre publication ne se
    // notifie pas, bug du 31 octobre 2026). Lus avant le calcul : rien ne s'attend une fois les notifications en main.
    var d0=getUserData(), N0=d0&&d0.notifs;
    if(ok&&O.posts&&N0&&N0.init&&N0.posts){
      var aLire=(notif.posts||[]).filter(function(p){var a=N0.posts[p.id];return p.uid===moi&&a&&(p.nCom||0)>(a.c||0)}).slice(0,10);
      await Promise.all(aLire.map(function(p){var c=(p.nCom||0)-((N0.posts[p.id]||{}).c||0);
        return ntfComsRecents(p.id,Math.min(c,20)).then(function(L){mesComs[p.id]=L.filter(function(x){return x.uid===moi}).length;
          // Qui a commenté (7 novembre 2026 : « notifier à chaque fois qu'une personne commente un de nos posts ») : les auteurs,
          // du plus récent, et le début du dernier commentaire.
          var A=L.filter(function(x){return x&&x.uid&&x.uid!==moi}),U=[];A.forEach(function(x){if(U.indexOf(x.uid)<0)U.push(x.uid)});
          comAut[p.id]={u:U.slice(0,5),ps:A.length?String(A[0].pseudo||''):'',cx:A.length?ntfCourt(ntfPropre(A[0].texte),70):''};
          // les annotations d'une revue (outils/communaute/revues.js) : le trade annoté est nommé
          if(typeof cmvNtfTrades==='function')mesTr[p.id]=cmvNtfTrades(L,moi)}).catch(function(){})}));
    }
    // Les séances des traders que je suis, arrivées dans « Comparer les séances » : seulement pour une journée publiée qui a
    // changé depuis le relevé d'avant (leur profil public la dit), on lit son partage pour voir si ses trades y sont.
    if(ok&&O.pub&&N0&&N0.init&&N0.cmp&&typeof N0.cmp==='object'){
      var cand=ntfCmpCandidats(N0,ntfSuivis(d0));
      await Promise.all(cand.slice(0,6).map(function(u){return ntfLireDoc('partage',u).then(function(x){cmpLu[u]=x||{}}).catch(function(){})}));
    }
  }finally{notif.charge=false}
  if(!ok||!currentUser||currentUser.uid!==moi||ntfVueAdmin())return;   // déconnecté (ou la vue d'un membre ouverte) pendant la lecture
  var d=getUserData(), N=notifEtat(d), now=Date.now(), neuf=[], demNeuves=[];
  var avant=JSON.stringify(N);
  var S=(d.social||{});
  if(O.pub){
    // Les demandes d'abonnement (profil privé) : toujours à traiter, jamais « lues ».
    notif.dem=S.prive?(notif.pub||[]).filter(function(u){return u.uid!==moi&&(u.suivis||[]).indexOf(moi)>=0&&(S.autorises||[]).indexOf(u.uid)<0&&(S.refuses||[]).indexOf(u.uid)<0}).map(function(u){return u.uid}):[];
    // Une demande neuve arrive aussi en bulle (celles déjà là au premier relevé de la visite, non).
    demNeuves=notif.demVus?notif.dem.filter(function(u){return notif.demVus.indexOf(u)<0}).map(function(u){return {id:'dem-'+u,t:'dem',uid:u,ts:now}}):[];
    notif.demVus=notif.dem.slice();
  }
  var abonnes=O.pub?(notif.pub||[]).filter(function(u){return u.uid!==moi&&(u.suivis||[]).indexOf(moi)>=0}).map(function(u){return u.uid}):null;
  var mesPosts=O.posts?(notif.posts||[]).filter(function(p){return p.uid===moi}):null;
  if(!N.init){
    // Premier passage : on prend la photo de l'existant, sans rien annoncer — seulement quand les abonnés et les publications
    // ont été lus au serveur (une lecture ratée prise pour une photo vide annonçait tout au relevé suivant).
    if(abonnes&&mesPosts){
      N.abonnes=abonnes; N.posts={}; mesPosts.forEach(function(p){N.posts[p.id]=ntfPostEtat(p,moi)});
      N.init=true; N.vu=Math.max(Number(N.vu)||0,now);
    }
  }else{
    if(abonnes){abonnes.forEach(function(uid){if(N.abonnes.indexOf(uid)<0&&notif.dem.indexOf(uid)<0)neuf.push({id:'a-'+uid+'-'+now,t:'abonne',uid:uid,ts:now})});N.abonnes=abonnes}
    if(mesPosts){
      var lus={};
      mesPosts.forEach(function(p){
        lus[p.id]=1;
        var a=N.posts[p.id], v=notifRespects(p,moi);
        // Une publication qu'on ne suivait pas (lue pour la première fois avec ses propres publications, ou revenue dans la
        // lecture) : ses likes d'avant sont la photo. Une publication neuve est inscrite dès qu'on la publie (notifPostNeuf).
        if(!a){N.posts[p.id]=ntfPostEtat(p,moi);return}
        var nv=v.filter(function(u){return (a.v||[]).indexOf(u)<0});
        if(nv.length)neuf.push({id:'r-'+p.id+'-'+now,t:'respect',pid:p.id,uids:nv.slice(0,5),n:nv.length,ex:notifExtrait(p),ts:now});
        var c=(p.nCom||0)-(a.c||0);
        if(c>0&&mesComs[p.id])c=Math.max(0,c-mesComs[p.id]);
        if(c>0){var nc={id:'c-'+p.id+'-'+now,t:'com',pid:p.id,n:c,ex:notifExtrait(p),ts:now};if(mesTr[p.id]&&mesTr[p.id].length)nc.tr=mesTr[p.id].slice(0,c);
          var CA=comAut[p.id];if(CA&&CA.u.length){nc.uids=CA.u;if(CA.ps)nc.ps=CA.ps;if(CA.cx)nc.cx=CA.cx}
          neuf.push(nc)}
        N.posts[p.id]={v:v,c:p.nCom||0};
      });
      // notifs.posts n'est jamais compressé (outils/sauvegarde/) : une publication effacée en sort (seulement quand ses
      // publications ont toutes été lues au serveur).
      if(O.mien)Object.keys(N.posts).forEach(function(pid){if(!lus[pid]&&!(N.posts[pid]&&N.posts[pid].n>now-864e5))delete N.posts[pid]});
    }
  }
  // Les signalements (admins) : retenus par leur identifiant — un signalement traité et un nouveau entre deux relevés
  // laissaient le nombre égal, et le nouveau n'était jamais annoncé. Sans liste retenue : la photo.
  if(O.rep&&Array.isArray(notif.rep)){
    var ids=notif.rep.map(function(x){return x.id});
    if(N.init&&Array.isArray(N.repv)){var nr=ids.filter(function(i){return N.repv.indexOf(i)<0}).length;if(nr>0)neuf.push({id:'s-'+now,t:'signal',n:nr,ts:now})}
    if(N.init){N.repv=ids.slice(-500);N.rep=ids.length}
  }
  ntfSuivisRelever(N,d,O,cmpLu,neuf,now);
  if(neuf.length)N.liste=neuf.concat(N.liste).slice(0,40);
  // On n'écrit que si quelque chose a changé : pas une écriture toutes les cinq minutes pour rien.
  if(JSON.stringify(N)!==avant)notifSauver(d);
  notifBadge();
  if(notif.ouvert)notifRendre();
  notifBulles(demNeuves.concat(neuf));
}
/* ─── Les traders que je suis (7 novembre 2026 : « notifier à chaque fois qu'une personne qu'on suit a posté ; dès que la
   personne qu'on suit a posté sa séance et qu'elle est disponible dans Comparer les séances ») ───
   - une publication neuve d'un trader suivi (t:'sp') : lue dans les 80 dernières de la Communauté, jamais une salle, jamais
     celle d'un profil privé qui ne m'a pas accepté ; publiée depuis moins de deux jours ; celles d'un trader que je viens de
     suivre, et toutes au premier relevé, sont la photo (rien ne s'annonce) ; cinq au plus par relevé ;
   - sa séance arrivée dans « Comparer les séances » (t:'cmp') : sa journée d'aujourd'hui ou d'hier publiée sur son profil public
     a changé → on lit son partage (une lecture, seulement alors) : s'il apparaît dans Comparer (cmp) et que la journée a des
     trades avec leurs prix, elle s'annonce une fois. Un profil privé (ses journées ne sont pas sur le profil public) n'en a pas.
   Leur identifiant dit l'événement (deux appareils qui relèvent la même chose n'en gardent qu'une). */
function ntfSuivis(d){var S=(d&&d.social)||{},moi=currentUser&&currentUser.uid;return (S.suivis||[]).filter(function(u){return u&&u!==moi})}
function ntfPub(uid){var L=notif.pub||[];for(var i=0;i<L.length;i++)if(L[i]&&L[i].uid===uid)return L[i];return null}
// Un profil privé dont je ne suis pas un abonné accepté (ou un profil introuvable) : rien de lui ne s'annonce.
function ntfVerrou(uid){var u=ntfPub(uid),moi=currentUser&&currentUser.uid;if(!u)return true;return !!u.prive&&(u.autorises||[]).indexOf(moi)<0}
function ntfSalle(p){return typeof slEstSalle==='function'?slEstSalle(p):!!(p&&(p.salle||/^salle-/.test(String(p.id||''))))}
function ntfCourt(t,n){t=String(t||'');return t.length>n?t.slice(0,n-2).replace(/\s+\S*$/,'')+'…':t}
// Aujourd'hui et hier, à Paris.
function ntfJoursCmp(){var a=typeof todayISO==='function'?todayISO():ntfParis(Date.now()).iso,b=ntfParis(Date.parse(a+'T12:00:00Z')-864e5).iso;return [a,b]}
function ntfSigJour(j){return String(Number(j&&j.pnl)||0)+'|'+(Number(j&&j.sv)||0)+'|'+(Number(j&&j.n)||0)}
// Un document lu au serveur (le cache d'un appareil hors ligne n'est pas une lecture) : ses données, ou null s'il n'existe pas.
async function ntfLireDoc(col,id){
  var F=window.fbFns;var x=await F.getDoc(F.doc(window.fbDb,col,id));
  if(x&&x.metadata&&x.metadata.fromCache){var e=new Error('lu dans le cache');e.code='cache';throw e}
  return x&&x.exists&&x.exists()?x.data():null;
}
// Les traders suivis dont une journée publiée (aujourd'hui, hier) a changé et n'a pas encore été annoncée.
function ntfCmpCandidats(N,sv){
  var J=ntfJoursCmp(),anc=N.sps||[],A=N.cmpA||[],out=[];
  sv.forEach(function(u){if(anc.indexOf(u)<0||ntfVerrou(u))return;var P=ntfPub(u),jj=(P&&P.stats&&P.stats.jours)||{};
    J.forEach(function(iso){var k=u+'|'+iso;if(jj[iso]&&N.cmp[k]!==ntfSigJour(jj[iso])&&A.indexOf(k)<0&&out.indexOf(u)<0)out.push(u)})});
  return out;
}
// Ses trades du jour dans « Comparer les séances » (socSourcesCmp : le réglage cmp, et des trades avec leurs prix).
function ntfTradesCmp(x,iso){
  if(!x||x.cmp===false)return 0;
  return ((x.jours||{})[iso]||[]).filter(function(t){var a=String(t).split('|');return a[2]!==''&&a[3]!==''&&a[2]!==undefined&&a[3]!==undefined}).length;
}
// Ce qu'est une publication d'un autre : sa sorte (k) et le début de son texte.
function ntfExAutre(p){
  var env={};try{env=typeof cmEnv==='function'?cmEnv(p)||{}:{}}catch(_){env={}}
  var c='';try{c=typeof cmCat==='function'?cmCat(p):(p.cat||'')}catch(_){c=''}
  var k=env.rp?'rp':(c==='seance'||c==='payout'||c==='challenge')?c:(env.bil||p.bil)?'bilan':'';
  var t=ntfPropre(typeof sfTexte==='function'?sfTexte(p):p.texte);
  return {k:k,ex:ntfCourt(t,60)};
}
function ntfSuivisRelever(N,d,O,cmpLu,neuf,now){
  var sv=ntfSuivis(d),anc=N.sps;
  // Les publications
  if(O.pub&&O.posts){
    var L=(notif.posts||[]).filter(function(p){return p&&p.id&&p.uid&&sv.indexOf(p.uid)>=0&&!ntfSalle(p)&&Number(p.cree)>0});
    if(!Array.isArray(N.spv)||!Array.isArray(anc))N.spv=L.map(function(p){return p.id}).slice(-400);
    else{
      var a=[];
      L.filter(function(p){return N.spv.indexOf(p.id)<0}).sort(function(x,y){return Number(x.cree)-Number(y.cree)}).forEach(function(p){
        N.spv.push(p.id);
        if(anc.indexOf(p.uid)<0||ntfVerrou(p.uid)||Number(p.cree)<now-2*864e5)return;
        a.push(p);
      });
      a.slice(-5).forEach(function(p){var E=ntfExAutre(p);neuf.push({id:'sp-'+p.id,t:'sp',uid:p.uid,pid:p.id,k:E.k,ex:E.ex,ps:String(p.pseudo||''),ts:now})});
      N.spv=N.spv.slice(-400);
    }
  }
  // Les séances à comparer
  if(O.pub){
    var photo=!N.cmp||typeof N.cmp!=='object'||!Array.isArray(N.cmpA)||!Array.isArray(anc);
    if(!N.cmp||typeof N.cmp!=='object')N.cmp={};if(!Array.isArray(N.cmpA))N.cmpA=[];
    var J=ntfJoursCmp(),vus={};
    sv.forEach(function(u){var P=ntfPub(u),jj=(P&&P.stats&&P.stats.jours)||{};
      J.forEach(function(iso){var k=u+'|'+iso,j=jj[iso];if(!j)return;vus[k]=1;var sg=ntfSigJour(j);
        if(N.cmp[k]===sg)return;
        if(photo||anc.indexOf(u)<0||ntfVerrou(u)||N.cmpA.indexOf(k)>=0){N.cmp[k]=sg;if(N.cmpA.indexOf(k)<0)N.cmpA.push(k);return}
        var x=cmpLu[u];if(!x)return;   // pas lu à ce relevé (lecture ratée, ou plus de six à lire) : au suivant
        N.cmp[k]=sg;
        var n=ntfTradesCmp(x,iso);
        if(n>0){N.cmpA.push(k);neuf.push({id:'cm-'+k,t:'cmp',uid:u,iso:iso,n:n,ps:String((P&&P.pseudo)||''),ts:now})}
      })});
    Object.keys(N.cmp).forEach(function(k){if(!vus[k])delete N.cmp[k]});
    N.cmpA=N.cmpA.slice(-200);
  }
  if(O.pub)N.sps=sv;
}
// Le nom d'un trader : son profil public, sinon le pseudo gardé avec la notification.
function ntfNomDe(uid,ps){var u=ntfPub(uid);return (u&&!u.prive&&u.pseudo)||(u&&u.pseudo)||ps||'Un trader'}
// « du jour », « d'hier », sinon la date.
function ntfJourTxt(iso){var J=ntfJoursCmp();if(iso===J[0])return 'du jour';if(iso===J[1])return 'd’hier';
  try{return 'du '+new Date(iso+'T12:00:00').toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})}catch(_){return ''}}
function ntfSpQuoi(k){return k==='seance'?'a publié sa séance':k==='payout'?'a publié un payout':k==='challenge'?'a publié un challenge validé':k==='rp'?'a repartagé une publication':k==='bilan'?'a publié son bilan du mois':'a publié'}

// Une publication qu'on vient de publier (publier.js) : suivie tout de suite — ses premiers likes et commentaires s'annoncent
// (sans elle, une publication pas encore vue par un relevé ne serait qu'une photo). « n » : l'instant où elle est née, pour
// qu'elle reste suivie le temps que la Communauté la renvoie.
function notifPostNeuf(pid){
  if(!pid||ntfVueAdmin()||typeof getUserData!=='function')return;
  var d=getUserData();if(!d)return;var N=notifEtat(d);if(!N.init||N.posts[pid])return;
  N.posts[pid]={v:[],c:0,n:Date.now()};notifSauver(d);
}
// Ceux qui likent une publication (leur vote a « l ») : une note, un repartage ou le like d'un commentaire n'en est pas un.
function notifRespects(p,moi){var V=p.votes||{};return Object.keys(V).filter(function(u){var v=V[u];return u!==moi&&(v===true||v===1||!!(v&&v.l))})}
function notifNonLues(){var d=ntfD();if(!d)return 0;var N=notifEtat(d);return N.liste.filter(function(x){return x&&x.ts>ntfSeuil(N,x)}).length+(notif.dem||[]).length}
function notifBadge(){
  var b=document.getElementById('hud-notif-n'), n=notifNonLues();
  if(b){b.textContent=n>9?'9+':String(n);b.hidden=!n}
  var btn=document.getElementById('hud-notif');if(btn)btn.setAttribute('aria-label',n?'Notifications, '+n+' non lue'+(n>1?'s':''):'Notifications');
  // Une écriture retenue pendant la vue lecture seule d'un membre part une fois la vue quittée.
  if(notif.differe&&!ntfVueAdmin()){notif.differe=false;var d=getUserData();if(d&&d.notifs)notifSauver(d)}
}

/* ─── Les notifications, au style d'Apple (choix de l'utilisateur, 14 octobre 2026 : « comme sur Apple… que ça
   apparaisse sur le côté en popup », « le numéro de la cloche en rouge, pas en or », « ajouter les annonces, prévenir
   quand c'est le jour des news »). Une notification est une carte de verre : l'icône de l'app (le taureau) ou la photo
   du trader (le petit taureau en badge), le titre en gras, l'heure à droite, le texte. La même carte vit dans le centre
   de notifications de la cloche et dans la bulle qui arrive sur le côté à chaque nouvelle (notifBulles : les bannières
   de macOS ; au téléphone, sur toute la largeur sous la barre, comme sur iOS). La pastille de la cloche a le rouge des badges d'Apple. ─── */
// L'heure d'une notification : « maintenant », « il y a 5 min », « il y a 3 h », puis le calendrier de Paris — « hier »
// seulement pour la veille (une notification du samedi soir lue le lundi matin, 33 h plus tard, est d'avant-hier).
function notifQuand(ts){
  var m=Math.round((Date.now()-ts)/60000);
  if(m<1)return 'maintenant';if(m<60)return 'il y a '+m+' min';if(m<1440)return 'il y a '+Math.round(m/60)+' h';
  var j=ntfJours(ts);return j<=1?'hier':'il y a '+j+' j';
}
function ntfJours(ts){var a=ntfParis(Date.now()).iso,b=ntfParis(ts).iso;return Math.round((Date.parse(a+'T12:00:00Z')-Date.parse(b+'T12:00:00Z'))/864e5)}
function ntfIni(n){var p=String(n||'').trim().split(/\s+/).filter(Boolean);return ((p[0]||'?').charAt(0)+(p[1]?p[1].charAt(0):'')).toUpperCase()}
function ntfX(){return typeof jdSF==='function'?jdSF('xmark','ntf-sf'):'×'}
function ntfLogo(cls){return '<span class="ntf-app'+(cls?' '+cls:'')+'" aria-hidden="true"><svg viewBox="0 0 120 120"><use href="#jd-seal"/></svg></span>'}
// L'icône : la photo du trader (sans photo, son avatar à sa teinte) avec le taureau en badge, sinon l'icône de l'app.
function ntfIcone(x){
  var uid=x.t==='abonne'||x.t==='dem'||x.t==='sp'||x.t==='cmp'?x.uid:(x.t==='respect'||x.t==='com')?(x.uids||[])[0]:'';
  if(!uid)return '<span class="ntf-ic">'+ntfLogo()+'</span>';
  var a=notifAv(uid),u=(notif.pub||[]).find(function(x){return x.uid===uid}),connu=u&&u.pseudo;
  var vis=a?'<img src="'+esc(a)+'" alt="">':connu?'<span class="jd-av"'+(typeof jdAvStyle==='function'?jdAvStyle(uid):'')+'>'+esc(ntfIni(notifNom(uid)))+'</span>'
    :'<span class="ntf-anon">'+(typeof jdSF==='function'?jdSF('person_crop_circle','ntf-sf'):'')+'</span>';
  return '<span class="ntf-ic per">'+vis+ntfLogo('mini')+'</span>';
}
// L'heure de Paris d'un instant, et sa date : {iso, hm}.
function ntfParis(ts){
  var P={};try{new Intl.DateTimeFormat('fr-CA',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
    .formatToParts(new Date(ts)).forEach(function(q){P[q.type]=q.value})}catch(e){}
  return {iso:P.year+'-'+P.month+'-'+P.day,hm:P.hour+':'+P.minute};
}
// Les annonces d'un même instant ensemble : « <b>CPI m/m</b>, <b>Core CPI m/m</b> et 1 autre à 14:30 · <b>FOMC Statement</b> à 20:00 ».
function ntfAnnoncesTxt(L){
  var par={},ordre=[];(L||[]).forEach(function(e){var h=ntfParis(e.ts).hm;if(!par[h]){par[h]=[];ordre.push(h)}par[h].push(e)});
  var out=ordre.slice(0,3).map(function(h){var l=par[h],n=l.length;
    return l.slice(0,2).map(function(e){return '<b>'+esc(e.titre)+'</b>'}).join(', ')+(n>2?' et '+(n-2)+' autre'+(n>3?'s':''):'')+' à '+h});
  if(ordre.length>3)out.push('et '+(ordre.length-3)+' autre'+(ordre.length>4?'s':'')+' plus tard');
  return out.join(' · ');
}
// Ce que dit une notification : son titre, son texte, et où elle mène.
function ntfContenu(x){
  var C={t:'',b:'',a:[]};
  if(x.t==='abonne'){C.t='Nouvel abonné';C.b='<b>'+esc(notifNom(x.uid))+'</b> s’est abonné à toi.';C.a=['profil',x.uid]}
  else if(x.t==='dem'){C.t='Demande d’abonnement';C.b='<b>'+esc(notifNom(x.uid))+'</b> demande à te suivre.';C.a=['profil',x.uid]}
  else if(x.t==='respect'){var n0=notifNom((x.uids||[])[0]);C.t='Like';
    C.b='<b>'+esc(n0)+'</b>'+(x.n>1?' et '+(x.n-1)+' autre'+(x.n>2?'s':''):'')+' '+(x.n>1?'ont':'a')+' liké « '+esc(ntfEx(x.ex))+' ».';C.a=['post',x.pid]}
  else if(x.t==='com'){C.t='Commentaire';C.b=(x.n>1?x.n+' nouveaux commentaires':'Un nouveau commentaire')+' sur « '+esc(ntfEx(x.ex))+' ».';C.a=['post',x.pid];
    // Qui a commenté, et le début de son commentaire (7 novembre 2026).
    var CU=x.uids||[];if(CU.length){C.b='<b>'+esc(ntfNomDe(CU[0],x.ps))+'</b>'+(CU.length>1?' et '+(CU.length-1)+' autre'+(CU.length>2?'s':''):'')+' '+(CU.length>1?'ont':'a')
      +' commenté « '+esc(ntfEx(x.ex))+' »'+(x.cx&&CU.length===1&&(x.n||1)===1?' : « '+esc(x.cx)+' »':'')+'.'}
    // une annotation d'une revue (revues.js) : le trade est nommé, le clic ouvre la revue sur lui
    var T=x.tr&&typeof cmvNtfTexte==='function'?cmvNtfTexte(x,esc(ntfEx(x.ex))):null;if(T){C.b=T.b;C.a=T.a}}
  // Un trader que je suis : une publication neuve, sa séance arrivée dans « Comparer les séances » (7 novembre 2026).
  else if(x.t==='sp'){C.t='Nouvelle publication';C.b='<b>'+esc(ntfNomDe(x.uid,x.ps))+'</b> '+ntfSpQuoi(x.k)+(x.ex?' : « '+esc(x.ex)+' »':'')+'.';C.a=['post',x.pid]}
  else if(x.t==='cmp'){C.t='Séance à comparer';C.b='<b>'+esc(ntfNomDe(x.uid,x.ps))+'</b> a publié sa séance '+ntfJourTxt(x.iso)+(x.n?' ('+x.n+' trade'+(x.n>1?'s':'')+')':'')
    +' : elle t’attend dans « Comparer les séances ».';C.a=['cmp',x.uid,x.iso]}
  else if(x.t==='signal'){C.t='Signalement';C.b=(x.n>1?x.n+' nouveaux signalements':'Un nouveau signalement')+' à examiner.';C.a=['admin']}
  else if(x.t==='news-jour'){C.t='Jour d’annonces';C.b='Aujourd’hui : '+ntfAnnoncesTxt(x.ev)+'. Pense à la règle news de tes firmes.';C.a=['trading']}
  else if(x.t==='news-demain'){C.t=(x.jour||'Demain')+', jour d’annonces';C.b=(x.jour||'Demain')+' : '+ntfAnnoncesTxt(x.ev)+'.';C.a=['trading']}
  else if(x.t==='news-avant'){var m=Math.ceil(((x.ets||0)-Date.now())/60000),e0=(x.ev||[])[0]||{};
    C.t='Annonce à '+ntfParis(x.ets).hm;
    C.b=ntfAnnoncesTxt(x.ev).replace(/ à \d\d:\d\d/g,'')+(e0.g&&(x.ev||[]).length===1?' — '+esc(e0.g):'')+'. '+(m>0?'Dans '+m+' min.':'C’est tombé.');C.a=['trading']}
  // La séance finie (outils/comptes/debrief.js) : son débrief est prêt dans la fiche du compte.
  else if(x.t==='debrief'){C.t='Ta séance est prête';
    C.b='<b>'+esc(x.nom||'')+'</b> : '+(x.n||0)+' trade'+(x.n>1?'s':'')+', '+(x.net>0?'+':x.net<0?'−':'')+'$'+Math.abs(x.net||0).toLocaleString('en-US')+' net. Le débrief et ta story de 15 secondes t’attendent ; il ne manque que ta note et ton vocal.';C.a=['debrief',x.k,x.iso]}
  // Un payout vu dans le solde d'un compte (outils/tradovate/payout.js) : l'enregistrer en un clic.
  else if(x.t==='tvx-payout'){var jp=x.td?new Date(x.td+'T12:00:00').toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'}):'';
    C.t='Payout détecté';C.b='<b>$'+Number(x.montant||0).toLocaleString('en-US')+'</b> sont sortis de <b>'+esc(x.nom||'')+'</b>'+(jp?' le '+esc(jp):'')+', sans trade. Un payout ? Enregistre-le en un clic : la comptabilité, le cycle et le certificat suivent.';C.a=['tvx-payout',x.k,x.pid]}
  // Un compte apparu dans Tradovate (outils/tradovate/nouveau.js) : le créer dans Minotor, ou le relier.
  else if(x.t==='tvx-compte'){C.t='Nouveau compte Tradovate';
    C.b='<b>'+esc(x.nom||'')+'</b> est apparu dans Tradovate'+(x.firme?' : '+esc(x.firme)+(x.taille?' '+esc('$'+Math.round(x.taille/1000)+'K'):'')+' ?':'.')+' Crée-le dans Minotor en un clic, avec son achat au prix du comparateur.';C.a=['tvx-compte',x.cle]}
  // Un compte à mettre à jour (outils/comptes/veille.js) : l'objectif atteint, le drawdown touché.
  else if(x.t==='compte'){var j=x.date?new Date(x.date+'T12:00:00').toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'}):'';
    C.t=x.quoi==='objectif'?'Objectif atteint':'Drawdown touché ?';
    C.b='<b>'+esc(x.nom||'')+'</b> : '+(x.quoi==='objectif'?'objectif atteint le '+esc(j)+(x.hm?' à '+esc(x.hm):'')+'. Valide ton challenge en un clic.'
      :'d’après tes trades, le seuil de liquidation a été touché le '+esc(j)+(x.hm?' à '+esc(x.hm):'')+'.');C.a=['compte',x.k]}
  return C;
}
function ntfAllerJS(a){return "ntfSortirVue();notifAller("+a.map(function(v){return "'"+esc(String(v))+"'"}).join(',')+")"}
function ntfCarteHTML(x,C,quand){
  return '<span class="ntf-c"><span class="ntf-l1"><b>'+esc(C.t)+'</b>'+(quand?'<time'+(x&&x.ts?' data-ts="'+Number(x.ts)+'"':'')+'>'+quand+'</time>':'')+'</span><span class="ntf-txt">'+C.b+'</span></span>';
}
function notifItemHTML(x,vu){
  var C=ntfContenu(x), dem=x.t==='dem';
  return '<div class="ntf-i'+(x.ts&&x.ts>vu?' neuf':'')+(dem?' dem':'')+'" data-id="'+esc(x.id||'')+'">'
    +'<button type="button" class="ntf-b" onclick="'+ntfAllerJS(C.a)+'">'+ntfIcone(x)+ntfCarteHTML(x,C,x.ts?notifQuand(x.ts):'')+'</button>'
    +(dem?'<span class="ntf-act"><button type="button" class="ok" onclick="notifRepondre(\''+esc(x.uid)+'\',true)">Accepter</button><button type="button" onclick="notifRepondre(\''+esc(x.uid)+'\',false)">Refuser</button></span>'
      :'<button type="button" class="ntf-x" aria-label="Retirer cette notification" onclick="notifRetirer(\''+esc(x.id||'')+'\')">'+ntfX()+'</button>')
    +'</div>';
}
function notifRendre(){
  var pop=document.getElementById('hud-notif-pop'); if(!pop)return;
  var d=ntfD(), N=notifEtat(d||{}), vu=notif.vuAvant!=null?notif.vuAvant:(Number(N.vu)||0);
  var vuA=Math.max(vu,notif.vuActAvant!=null?notif.vuActAvant:(Number(N.vuAct)||0));
  // Le focus du clavier (bug du 31 octobre 2026 : après une croix, « Tout effacer » ou Accepter, il tombait sur la page) :
  // retrouvé après le dessin — la même carte, sinon la suivante, sinon la précédente, sinon le titre.
  var a=document.activeElement, F=null;
  if(a&&a!==pop&&pop.contains(a)){var it=a.closest('.ntf-i');
    F={id:it?it.getAttribute('data-id'):'',c:a.classList.contains('ntf-x')?'.ntf-x':a.classList.contains('ok')?'.ntf-act .ok':a.closest('.ntf-act')?'.ntf-act button:not(.ok)':a.classList.contains('ntf-tout')?'.ntf-tout':'.ntf-b',
      ids:[].map.call(pop.querySelectorAll('.ntf-i'),function(e){return e.getAttribute('data-id')})}}
  var dem=(notif.dem||[]).map(function(uid){return notifItemHTML({id:'dem-'+uid,t:'dem',uid:uid,ts:0},vu)}).join('');
  var L=N.liste.map(function(x){return notifItemHTML(x,ntfSocial(x)?vuA:vu)}).join('');
  pop.innerHTML='<div class="ntf-tete"><b id="ntf-titre" tabindex="-1">Notifications</b>'+(N.liste.length?'<button type="button" class="ntf-tout" onclick="notifEffacer()">Tout effacer</button>':'')+'</div>'
    +'<div class="ntf-l">'+(dem||L?dem+L:'<p class="ntf-vide">'+ntfLogo()+'<span>Rien de neuf pour l’instant.<small>Les likes, commentaires, abonnements, publications des traders que tu suis, leurs séances à comparer et les annonces du jour s’afficheront ici.</small></span></p>')+'</div>';
  // Ce que le centre ouvert a montré est vu à sa fermeture (notifFermer), même arrivé après son ouverture — jamais au-delà de
  // maintenant : une mention porte l'heure de sa publication, celle de l'horloge de son auteur (en avance, elle aurait fait
  // passer pour vu tout ce qui arrive jusque-là).
  if(notif.ouvert){var mt=Date.now();N.liste.forEach(function(x){var t=x&&Math.min(Number(x.ts)||0,mt);if(t>(notif.tsVu||0))notif.tsVu=t})}
  if(F)ntfFocus(pop,F);
}
function ntfFocus(pop,F){
  var q=function(id){return id?pop.querySelector('.ntf-i[data-id="'+(window.CSS&&CSS.escape?CSS.escape(id):id)+'"]'):null};
  var el=null, it=q(F.id);
  if(it)el=it.querySelector(F.c)||it.querySelector('.ntf-b');
  else if(F.c==='.ntf-tout')el=pop.querySelector('.ntf-tout');
  if(!el&&F.id){var i=F.ids.indexOf(F.id),L=F.ids.slice(i+1).concat(F.ids.slice(0,Math.max(0,i)).reverse());
    for(var k=0;k<L.length&&!el;k++){var v=q(L[k]);if(v)el=v.querySelector(F.c)||v.querySelector('.ntf-x,.ntf-b')}}
  el=el||pop.querySelector('#ntf-titre');
  if(el)try{el.focus({preventScroll:true})}catch(_){}
}
// Les heures du centre ouvert avancent (« il y a 59 min » devient « il y a 1 h ») sans redessiner les cartes.
function ntfHeures(){
  var pop=document.getElementById('hud-notif-pop');if(!pop||pop.hidden)return;
  pop.querySelectorAll('time[data-ts]').forEach(function(t){var q=notifQuand(+t.getAttribute('data-ts'));if(t.textContent!==q)t.textContent=q});
}
// Retenir ce qui a été vu est une écriture de suivi : sans la pastille « Enregistré ».
// Une écriture de suivi : seulement les notifications (jdSauverChamps) — un onglet resté ouvert ailleurs ne réécrit plus
// tout le document avec ses vieilles données (bug du 14 octobre 2026 : une séance et un compte cramé effacés). Depuis le
// 31 octobre 2026, jdSauverChamps les écrit par une transaction qui les fusionne avec celles du serveur (jdNotifsEcrire).
// Pendant la vue lecture seule d'un membre : retenue, elle part après la vue (notifBadge).
function notifSauver(d){
  if(ntfVueAdmin()){notif.differe=true;return}
  if(typeof jdSauverChamps==='function'&&d&&d.notifs&&jdSauverChamps(d,{notifs:d.notifs}))return;
  window.jdSauverMuet=1;try{saveUserData(d)}catch(e){}finally{window.jdSauverMuet=0}
}
var ntfClavier=false;
function notifOuvrir(){
  var pop=document.getElementById('hud-notif-pop'), b=document.getElementById('hud-notif'); if(!pop)return;
  if(!pop.hidden){notifFermer();return}
  moiFermer();
  var d=ntfD(); if(!d)return;
  var N=notifEtat(d); notif.vuAvant=Number(N.vu)||0; notif.vuActAvant=Number(N.vuAct)||0; notif.tsVu=0; notif.ouvert=true;
  notifRendre(); pop.hidden=false; if(b)b.setAttribute('aria-expanded','true');
  // Ouverte au clavier : le focus entre dans le centre (son titre).
  if(ntfClavier){var t=document.getElementById('ntf-titre');if(t)try{t.focus({preventScroll:true})}catch(_){}}
  // Ouvrir le centre, c'est tout avoir vu : le badge s'éteint, les bulles encore là s'en vont.
  N.vu=Math.max(Number(N.vu)||0,Date.now()); notifSauver(d); notifBadge();
  document.querySelectorAll('#ntf-banc .ntf-bul').forEach(function(e){ntfBulleFermer(e)});
  clearInterval(notif.tH);notif.tH=setInterval(ntfHeures,30000);
  notifRafraichir();
}
function notifFermer(){
  var pop=document.getElementById('hud-notif-pop'),b=document.getElementById('hud-notif'),etait=notif.ouvert;
  if(pop)pop.hidden=true;if(b)b.setAttribute('aria-expanded','false');
  notif.ouvert=false;notif.vuAvant=null;notif.vuActAvant=null;clearInterval(notif.tH);
  // Ce qui est arrivé pendant que le centre était ouvert, et qu'il a montré, est vu aussi (bug du 31 octobre 2026 : la
  // pastille restait allumée après la fermeture).
  var t=notif.tsVu||0;notif.tsVu=0;
  if(etait&&t){var d=ntfD();if(d){var N=notifEtat(d);if(t>(Number(N.vu)||0)){N.vu=t;notifSauver(d)}}}
  if(etait)notifBadge();
}
function notifEffacer(){
  var d=ntfD();if(!d)return;var N=notifEtat(d);N.liste=[];N.vu=Math.max(Number(N.vu)||0,Date.now());notifSauver(d);notifRendre();notifBadge();
  var t=document.getElementById('ntf-titre');if(t&&ntfClavier)try{t.focus({preventScroll:true})}catch(_){}
}
// Retirer une seule notification (la croix d'une carte, comme dans le centre de notifications de macOS).
function notifRetirer(id){
  var d=ntfD();if(!d)return;var N=notifEtat(d);N.liste=N.liste.filter(function(x){return x.id!==id});notifSauver(d);
  var el=document.querySelector('#hud-notif-pop .ntf-i[data-id="'+(window.CSS&&CSS.escape?CSS.escape(id):id)+'"]');
  if(el&&!document.documentElement.classList.contains('v2-calme')){el.classList.add('sort');setTimeout(function(){notifRendre()},220)}else notifRendre();
  notifBadge();
}
async function notifRepondre(uid,oui){
  ntfSortirVue();   // la demande est celle de l'admin : sfRepondre écrit dans ses données, pas dans celles du membre regardé
  if(typeof sfRepondre==='function')await sfRepondre(uid,oui);
  notifDemRetirer(uid);
}
// Une demande traitée, d'où que ce soit (la cloche, l'Activité, le Fil, le profil : sfRepondre) : elle quitte la cloche aussitôt.
function notifDemRetirer(uid){
  var n=(notif.dem||[]).length;notif.dem=(notif.dem||[]).filter(function(x){return x!==uid});
  if(notif.dem.length===n)return;
  notifBadge();if(notif.ouvert)notifRendre();
}
function notifAller(type,id,x){
  notifFermer();
  // Une notification de l'admin, depuis la vue lecture seule d'un membre : on revient d'abord à ses propres données.
  if(ntfVueAdmin()&&typeof adminQuitterVue==='function')adminQuitterVue();
  if(type==='admin'){switchView('admin');if(typeof cpfAdmOnglet==='function')cpfAdmOnglet('com');return}
  if(type==='debrief'){if(typeof dbfOuvrir==='function')dbfOuvrir(id,x);return}
  if(type==='compte'){if(typeof cvlOuvrir==='function')cvlOuvrir(id);return}
  if(type==='tvx-compte'){if(typeof tvnOuvrir==='function')tvnOuvrir(id);return}
  if(type==='tvx-payout'){if(typeof tvpOuvrir==='function')tvpOuvrir(id,x);return}
  // Une annonce : le Mode Trading (son chrono et son calendrier des annonces), sinon le calendrier.
  if(type==='trading'){if(typeof mtOuvrir==='function')mtOuvrir();else switchView('calendar');return}
  if(type==='profil'){switchView('commu');if(typeof sfProfil==='function')sfProfil(id);return}
  if(type==='cmp'){
    if(typeof currentView==='undefined'||currentView!=='commu')switchView('commu');
    try{if(typeof soc!=='undefined'&&x)soc.jourCmp=x;if(typeof CC!=='undefined'&&CC){CC.centrer=true;if(CC.ouv&&id)CC.ouv[id]=true}}catch(_){}
    if(typeof socOnglet==='function')socOnglet('comparer');
    return;
  }
  // Une publication : comme une mention (mentions.js) — dans le fil affiché, on y va ; sinon elle s'ouvre en grand ; pas
  // chargée, elle se lit (cmPostOuvrir, publier.js). Le fil sur une autre section, un filtre ou une publication ancienne
  // ne la montraient pas : le clic ne menait à rien (bug du 31 octobre 2026).
  if(typeof currentView==='undefined'||currentView!=='commu')switchView('commu');
  if(typeof cmPostOuvrir==='function'){setTimeout(function(){cmPostOuvrir(id)},120);return}
  if(typeof socOnglet==='function')socOnglet('fil');
  // Le fil se charge : on attend le post pour le montrer.
  var k=0,t=setInterval(function(){var e=document.getElementById('sf-p-'+id);if(e){clearInterval(t);e.scrollIntoView({behavior:'smooth',block:'center'});e.classList.add('ntf-vise');setTimeout(function(){e.classList.remove('ntf-vise')},2200)}else if(++k>40)clearInterval(t)},150);
}

/* ─── Les bulles : la nouvelle notification arrive sur le côté, sous la barre du haut (sur toute la largeur au téléphone),
   reste six secondes (le survol ou le focus la retient), se ferme d'un glissé vers la droite (vers le haut au téléphone)
   ou de sa croix ; un clic mène où elle dit. Trois au plus, la plus récente en haut. Aucune pendant le Mode Trading
   (il a ses alertes), l'équation du risque, le monde, l'onboarding, la visite guidée, une fenêtre ouverte (toute fenêtre
   aria-modal visible : Saisir ma séance, le bilan, une publication en grand…), un panneau de la Communauté (l'Activité, la
   recherche), ni quand le centre de notifications est ouvert : elles restent dans la liste de la cloche. Une bulle déjà là
   se range quand l'un d'eux s'ouvre. ─── */
var NTF_DUREE=6000;
function ntfCalme(){return document.documentElement.classList.contains('v2-calme')||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}
// Visible pour de bon : une taille, dans l'écran, ni masquée ni effacée (l'opacité de ses parents comptée).
function ntfVisible(e){
  var r=e.getBoundingClientRect();if(!(r.width>0&&r.height>0&&r.bottom>0&&r.right>0&&r.top<innerHeight&&r.left<innerWidth))return false;
  var c=getComputedStyle(e);if(c.display==='none'||c.visibility==='hidden')return false;
  for(var o=1,x=e;x&&x.nodeType===1;x=x.parentElement){o*=+getComputedStyle(x).opacity;if(o<=.05)return false}
  return true;
}
function ntfFenetreOuverte(){
  var L=[].slice.call(document.querySelectorAll('.modal-overlay.active,.modal-overlay.show,.settings-overlay.active,.jda-ov,.cpa-ov,#vc-ov,[aria-modal="true"]'));
  return L.some(function(e){return !e.closest('#ntf-banc,#hud-notif-pop')&&ntfVisible(e)});
}
// Ce qui n'a pas la place d'une bulle : un mode plein écran, le préchargeur, un panneau de la Communauté, une fenêtre.
function ntfBloque(){
  var h=document.documentElement.classList, bo=document.getElementById('boot-overlay');
  if(['mt-actif','md-actif','ob-actif','tu-actif','eq-actif'].some(function(c){return h.contains(c)}))return true;
  if(bo&&!bo.classList.contains('hidden')&&getComputedStyle(bo).display!=='none')return true;
  if(typeof CMX!=='undefined'&&CMX&&CMX.on&&CMX.ouvert)return true;
  // une fenêtre ouverte (alerte, confirmation, Mon profil, centre d'ajout…) : la bulle ne vient pas couvrir ses boutons
  return ntfFenetreOuverte();
}
function notifBullesPossibles(){
  if(document.hidden||notif.ouvert)return false;
  if(ntfBloque())return false;
  return !!currentUser&&!ntfVueAdmin();
}
// Tant qu'une bulle est là : si une fenêtre (ou un mode) s'ouvre, elle se range (elle reste dans la cloche).
function ntfGuetter(){
  if(notif.tG)return;
  notif.tG=setInterval(function(){
    var L=document.querySelectorAll('#ntf-banc .ntf-bul:not(.sort)');
    if(!L.length){clearInterval(notif.tG);notif.tG=0;return}
    if(document.hidden)return;
    if(!notifBullesPossibles())L.forEach(function(e){ntfBulleFermer(e)});
  },400);
}
function ntfBanc(){
  var b=document.getElementById('ntf-banc');
  if(!b){b=document.createElement('div');b.id='ntf-banc';b.className='ntf-banc';b.setAttribute('role','region');b.setAttribute('aria-label','Nouvelles notifications');
    b.setAttribute('aria-live','polite');b.setAttribute('data-casse','non');document.body.appendChild(b)}
  // Sous la barre du haut et sa bande défilante.
  var h=document.querySelector('.v2-tick'),hh=h&&h.getBoundingClientRect().height?h:document.querySelector('.hud');
  var y=hh?Math.round(hh.getBoundingClientRect().bottom):60;b.style.setProperty('--ntf-haut',Math.max(8,Math.min(y,140))+10+'px');
  return b;
}
function notifBulles(L){
  if(!L||!L.length||!notifBullesPossibles())return;
  L.slice(0,3).reverse().forEach(function(x){notifBulle(x)});   // la plus récente finit en haut
}
function notifBulle(x){
  var b=ntfBanc(), C=ntfContenu(x), el=document.createElement('div');
  el.className='ntf-bul';el.setAttribute('role','status');el.setAttribute('data-id',x.id||'');
  // L'heure de la notification (une mention garde celle de sa publication), « maintenant » pour une toute neuve.
  el.innerHTML='<button type="button" class="ntf-b">'+ntfIcone(x)+ntfCarteHTML(x,C,x.ts?notifQuand(x.ts):'maintenant')+'</button>'
    +'<button type="button" class="ntf-x" aria-label="Fermer la notification">'+ntfX()+'</button>';
  b.insertBefore(el,b.firstChild);
  var vis=b.querySelectorAll('.ntf-bul:not(.sort)');for(var i=3;i<vis.length;i++)ntfBulleFermer(vis[i]);
  el.querySelector('.ntf-b').addEventListener('click',function(){if(el.dataset.glisse)return;ntfBulleFermer(el);notifAller.apply(null,C.a)});
  el.querySelector('.ntf-x').addEventListener('click',function(){ntfBulleFermer(el)});
  // Six secondes, retenues au survol et au focus. Au doigt, le « :hover » reste collé après le toucher, et le bouton prend le
  // focus d'un simple toucher : ni l'un ni l'autre ne la retient (seul un focus venu du clavier).
  var reste=NTF_DUREE,dep=Date.now(),t=setTimeout(function(){ntfBulleFermer(el)},reste),tact=false;
  var tenir=function(){clearTimeout(t);reste=Math.max(1200,reste-(Date.now()-dep))};
  var lacher=function(){if((!tact&&el.matches(':hover'))||(el.contains(document.activeElement)&&(!tact||ntfClavier)))return;dep=Date.now();clearTimeout(t);t=setTimeout(function(){ntfBulleFermer(el)},reste)};
  el.addEventListener('pointerenter',tenir);el.addEventListener('pointerleave',lacher);
  el.addEventListener('focusin',tenir);el.addEventListener('focusout',function(){setTimeout(lacher,0)});
  // Le glissé qui renvoie la bulle (vers la droite ; vers le haut au téléphone, où la bulle garde le geste : touch-action).
  var x0=null,y0=0,lx=0,ly=0,haut=function(){return innerWidth<=640};
  el.addEventListener('pointerdown',function(e){if(e.button)return;x0=lx=e.clientX;y0=ly=e.clientY;tact=e.pointerType==='touch'||e.pointerType==='pen';delete el.dataset.glisse});
  el.addEventListener('pointermove',function(e){if(x0==null)return;lx=e.clientX;ly=e.clientY;var dx=lx-x0,dy=ly-y0,d=haut()?Math.min(0,dy):Math.max(0,dx);
    if(Math.abs(haut()?dy:dx)>6){
      // le glissé a commencé : la bulle garde le pointeur, même s'il sort de son cadre (pas avant : un simple clic irait ailleurs)
      if(!el.dataset.glisse){try{el.setPointerCapture(e.pointerId)}catch(_){}}
      el.dataset.glisse='1';el.style.transform=haut()?'translateY('+d+'px)':'translateX('+d+'px)';el.style.transition='none'}});
  // La fin du geste se lit au dernier mouvement vu : l'événement « pointercancel » de Chrome a des coordonnées à 0 (une bulle
  // se fermait sur n'importe quel glissé vertical au téléphone).
  var fin=function(e){if(x0==null)return;if(e.type==='pointerup'){lx=e.clientX;ly=e.clientY}
    var dx=lx-x0,dy=ly-y0;x0=null;el.style.transition='';
    if(haut()?dy<-36:dx>70){ntfBulleFermer(el,true)}else{el.style.transform=''}
    setTimeout(function(){delete el.dataset.glisse},0);
    if(tact)setTimeout(lacher,0)};
  el.addEventListener('pointerup',fin);el.addEventListener('pointercancel',fin);
  ntfGuetter();
  return el;
}
function ntfBulleFermer(el,glisse){
  if(!el||el.classList.contains('sort'))return;
  if(ntfCalme()){el.remove();return}
  el.classList.add('sort');if(glisse===true)el.classList.add('glisse');
  setTimeout(function(){el.remove()},340);
}

/* ─── Deux appareils (bug du 31 octobre 2026 : la cloche réécrivait tout le champ notifs d'un bloc ; un téléphone hors ligne
   qui ouvrait sa cloche ramenait, au retour du réseau, ce que l'ordinateur venait d'effacer, et effaçait ce qui y était
   arrivé). La fusion du champ notifs à trois voies — L (ici), R (le serveur), B (la base : ce que cet appareil savait du
   serveur) : la liste (par identifiant), les abonnés et les mentions vues sont des ensembles — ajouté d'un côté, ça reste ;
   retiré d'un côté, ça part — ; « vu » et « vuAct » prennent le plus récent ; les clés « une fois » (nv) et les publications
   suivies se fusionnent clé par clé. Appelée par jdFusion (index.html) quand le champ a changé des deux côtés, et par
   l'écriture des notifications (jdNotifsEcrire, index.html), dans sa transaction. Elle rend un nouvel objet. ─── */
function ntfCanon(v){return typeof jdCanon==='function'?jdCanon(v):JSON.stringify(v===undefined?null:v)}
function ntfObj(v){return v!==null&&typeof v==='object'&&!Array.isArray(v)}
// Une valeur : le serveur n'a pas bougé → ici ; ici n'a pas bougé → le serveur ; les deux → f (sinon ici).
function ntf3(l,r,b,f){var cr=ntfCanon(r),cb=ntfCanon(b);if(cr===cb)return l;var cl=ntfCanon(l);if(cl===cb||cl===cr)return r;return f?f(l,r,b):l}
// Un ensemble : ce qui est des deux côtés, ou ajouté d'un côté (absent de la base) ; l'ordre d'ici, puis ce qui vient du serveur.
function ntfEnsemble(l,r,b,cle,placer){
  l=Array.isArray(l)?l:[];r=Array.isArray(r)?r:[];b=Array.isArray(b)?b:[];
  cle=cle||function(x){return typeof x==='string'?x:JSON.stringify(x)};
  var K=function(L){var o={};L.forEach(function(x){var k=cle(x);if(k!=null)o[k]=1});return o}, kl=K(l), kr=K(r), kb=K(b), vus={}, out=[], venus=[];
  var garde=function(k){return (kl[k]&&kr[k])||(!kb[k]&&(kl[k]||kr[k]))};
  l.forEach(function(x){var k=cle(x);if(k==null||vus[k]||!garde(k))return;vus[k]=1;out.push(x)});
  r.forEach(function(x){var k=cle(x);if(k==null||vus[k]||!garde(k))return;vus[k]=1;venus.push(x)});
  return placer?placer(out,venus):out.concat(venus);
}
// Une notification venue de l'autre appareil se range à son heure.
function ntfParHeure(out,venus){venus.forEach(function(x){var t=Number(x&&x.ts)||0,i=out.findIndex(function(y){return (Number(y&&y.ts)||0)<t});if(i<0)out.push(x);else out.splice(i,0,x)});return out}
function ntfCles(l,r,b,f){
  l=ntfObj(l)?l:{};r=ntfObj(r)?r:{};b=ntfObj(b)?b:{};
  var o={},cles={};[l,r,b].forEach(function(x){Object.keys(x).forEach(function(k){cles[k]=1})});
  Object.keys(cles).forEach(function(k){var v=ntf3(l[k],r[k],b[k],function(a,c){return a===undefined?c:c===undefined?a:f(a,c)});if(v!==undefined)o[k]=v});
  return o;
}
function ntfPostFusion(a,c){
  a=ntfObj(a)?a:{};c=ntfObj(c)?c:{};var v=[];(a.v||[]).concat(c.v||[]).forEach(function(u){if(v.indexOf(u)<0)v.push(u)});
  var o={v:v,c:Math.max(Number(a.c)||0,Number(c.c)||0)},n=Math.max(Number(a.n)||0,Number(c.n)||0);if(n)o.n=n;   // n : tout juste publiée
  return o;
}
/* Deux appareils qui relèvent le même événement en même temps (un like, un abonné, un commentaire, le niveau du Pass…),
   avant d'avoir reçu l'écriture de l'autre : chacun le range sous son propre identifiant (l'instant y entre), et la fusion
   les gardait tous les deux — la même notification deux fois (l'écriture d'un bloc d'autrefois n'en laissait qu'une). Une
   notification venue du serveur qui dit la même chose qu'une notification neuve d'ici, à moins d'un quart d'heure, est
   écartée : celle d'ici reste (l'autre appareil la prend ensuite au serveur). */
function ntfSig(x){
  if(!x||!x.t)return null;
  if(x.t==='abonne')return 'a|'+x.uid;
  if(x.t==='respect')return 'r|'+x.pid+'|'+(x.uids||[]).slice().sort().join(',')+'|'+(x.n||0);
  if(x.t==='com')return 'c|'+x.pid+'|'+(x.n||0);
  if(x.t==='signal')return 's|'+(x.n||0);
  // le Pass : le niveau (n), un insigne (ins), une vente (lid) ou une offre (oid) du marché — deux événements distincts du même genre
  // ne se confondent pas, le même relevé par deux appareils garde la même signature
  if(x.t==='pass')return 'p|'+(x.quoi||'')+'|'+(x.n||0)+'|'+(x.ins||x.oid||x.lid||'');
  if(x.t==='sp')return 'n|'+x.pid;
  if(x.t==='cmp')return 'm|'+x.uid+'|'+x.iso;
  if(x.t==='sw-stop')return 'w|'+(x.P||[]).map(function(p){return p&&p.id}).sort().join(',');
  return null;   // les autres ont un identifiant qui dit déjà l'événement (une annonce, une mention, un compte…)
}
function ntfSansDoublon(l,b){
  var kl={},kb={};(l||[]).forEach(function(x){if(x&&x.id!=null)kl[String(x.id)]=1});(b||[]).forEach(function(x){if(x&&x.id!=null)kb[String(x.id)]=1});
  return function(out,venus){
    var neufs=out.filter(function(x){return x&&kl[String(x.id)]&&!kb[String(x.id)]&&ntfSig(x)});
    venus=venus.filter(function(v){var s=ntfSig(v);if(!s)return true;
      return !neufs.some(function(x){return ntfSig(x)===s&&Math.abs((Number(x.ts)||0)-(Number(v.ts)||0))<=15*60000})});
    return ntfParHeure(out,venus);
  };
}
function ntfFusion(L,R,B){
  L=ntfObj(L)?L:{};R=ntfObj(R)?R:{};B=ntfObj(B)?B:{};
  var M={},cles={};[L,R,B].forEach(function(o){Object.keys(o).forEach(function(k){cles[k]=1})});
  Object.keys(cles).forEach(function(k){
    var l=L[k],r=R[k],b=B[k],v;
    if(k==='liste')v=ntf3(l,r,b,function(l,r,b){return ntfEnsemble(l,r,b,function(x){return x&&x.id!=null?String(x.id):null},ntfSansDoublon(l,b)).slice(0,40)});
    else if(k==='abonnes'||k==='repv')v=ntf3(l,r,b,function(l,r,b){return ntfEnsemble(l,r,b)});
    else if(k==='men')v=ntf3(l,r,b,function(l,r,b){return ntfEnsemble(l,r,b).slice(-300)});
    else if(k==='vu'||k==='vuAct'||k==='menLu'||k==='menPo'){var n=Math.max(Number(l)||0,Number(r)||0);v=n||ntf3(l,r,b)}
    else if(k==='init'||k==='menInit')v=(l===true||r===true)?true:ntf3(l,r,b);
    else if(k==='nv')v=ntf3(l,r,b,function(l,r,b){return ntfCles(l,r,b,function(a,c){return Math.max(Number(a)||0,Number(c)||0)})});
    else if(k==='posts')v=ntf3(l,r,b,function(l,r,b){return ntfCles(l,r,b,ntfPostFusion)});
    else v=ntf3(l,r,b);
    if(v!==undefined)M[k]=v;
  });
  return M;
}

/* ─── Les annonces économiques (demande de l'utilisateur : « ajouter les annonces, prévenir quand c'est le jour des
   news ») : les annonces américaines à fort impact du calendrier (api/agenda) (/api/agenda, celui du Mode Trading ;
   sinon les grandes dates de MACRO_CAL : CPI, PPI, NFP, Fed). Trois rendez-vous, à l'heure de Paris :
   - le jour même, dès la première visite, s'il reste une annonce : « Jour d'annonces » ;
   - la veille au soir, dès 18 h : « Demain, jour d'annonces » (le vendredi : lundi) ;
   - un quart d'heure avant chaque annonce (celles d'une même minute ensemble) : « Annonce à 14:30 ».
   Chacun ne passe qu'une fois par compte (notifs.nv : {clé: instant} ; ses propres clés, « a: », « j: » et « d: »,
   nettoyées au bout de dix jours — les autres modules y gardent les leurs) ; un clic ouvre le Mode Trading.
   Mon profil → Préférences les coupe (notifs.annonces = false). ─── */
var NTF_AG={evts:null,sem:null,t:0,charge:false};
function ntfAgenda(){
  if(NTF_AG.charge)return;
  var A=typeof MT!=='undefined'&&MT&&MT.agenda;
  if(A&&Array.isArray(A.evts)&&A.t&&A.t>NTF_AG.t){NTF_AG.evts=A.evts;NTF_AG.sem=A.sem||null;NTF_AG.t=A.t}
  if(NTF_AG.t&&Date.now()-NTF_AG.t<30*60000)return;
  NTF_AG.charge=true;
  fetch('/api/agenda').then(function(r){return r.ok?r.json():null}).then(function(j){
    if(j&&Array.isArray(j.evts)){NTF_AG.evts=j.evts;NTF_AG.sem=Array.isArray(j.sem)?j.sem:null}
  }).catch(function(){}).then(function(){NTF_AG.t=Date.now();NTF_AG.charge=false;notifAnnonces()});
}
// L'instant d'une heure de New York un jour donné (les annonces de MACRO_CAL : 8 h 30, la Fed à 14 h).
function ntfNy(iso,hm){
  var p=iso.split('-').map(Number),h=hm.split(':').map(Number),g=Date.UTC(p[0],p[1]-1,p[2],h[0]+4,h[1]);
  try{var P={};new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date(g)).forEach(function(q){P[q.type]=q.value});
    return g-((+P.hour*60+ +P.minute)-(h[0]*60+h[1]))*60000}catch(e){return g}
}
function ntfCouvert(iso){return !!(NTF_AG.evts&&(!NTF_AG.sem||NTF_AG.sem.some(function(s){return iso>=s.de&&iso<=s.a})))}
// Les annonces américaines à fort impact d'un jour de Paris, dans l'ordre ; null tant que l'agenda n'a pas répondu.
function ntfFortes(iso){
  if(!NTF_AG.t)return null;
  var L=[];
  if(ntfCouvert(iso))NTF_AG.evts.forEach(function(e){
    if(e&&e.pays==='USD'&&e.impact==='High'&&isFinite(e.ts)&&ntfParis(e.ts).iso===iso)L.push({titre:String(e.titre||''),ts:e.ts,g:typeof mtGlose==='function'?mtGlose(e.titre||''):''})});
  else if(typeof macroDe==='function')(macroDe(iso)||[]).forEach(function(k){
    var T=(typeof MACRO_TYPES!=='undefined'?MACRO_TYPES:[]).find(function(x){return x.id===k});
    L.push({titre:k,ts:ntfNy(iso,k==='FOMC'?'14:00':'08:30'),g:T?T.sub:''})});
  return L.sort(function(a,b){return a.ts-b.ts});
}
function ntfJourPlus(iso,n){var d=new Date(iso+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
function ntfSemaine(iso){return new Date(iso+'T12:00:00Z').getUTCDay()}
var NTF_JOURS=['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'];
function notifAnnonces(){
  if(typeof currentUser==='undefined'||!currentUser||typeof getUserData!=='function')return;
  if(ntfVueAdmin())return;
  var d=getUserData();if(!d)return;
  var N=notifEtat(d);if(N.annonces===false)return;
  if(!N.nv||typeof N.nv!=='object')N.nv={};
  var now=Date.now(),P=ntfParis(now),auj=P.iso,neuf=[],ev=function(e){return {titre:e.titre,ts:e.ts,g:e.g||''}};
  var L=ntfFortes(auj);if(L==null)return;
  // Un quart d'heure avant (les annonces d'une même minute ensemble).
  var par={};L.forEach(function(e){var m=e.ts-now;if(m>0&&m<=15*60000)(par[e.ts]=par[e.ts]||[]).push(e)});
  Object.keys(par).forEach(function(k){if(N.nv['a:'+k])return;neuf.push({id:'na-'+k,t:'news-avant',ev:par[k].map(ev),ets:+k,ts:now});N.nv['a:'+k]=now});
  // Le jour même, s'il reste une annonce au-delà du quart d'heure qui vient (sinon la bulle d'avant suffit).
  var j=ntfSemaine(auj);
  if(j>=1&&j<=5&&!N.nv['j:'+auj]){
    var R=L.filter(function(e){return e.ts>now-20*60000});
    if(R.length&&R.some(function(e){return e.ts-now>15*60000}))neuf.push({id:'nj-'+auj,t:'news-jour',ev:R.map(ev),ts:now});
    if(R.length)N.nv['j:'+auj]=now;
  }
  // La veille au soir, dès 18 h : le prochain jour de bourse.
  if(+P.hm.slice(0,2)>=18){
    var dem=ntfJourPlus(auj,1);while(ntfSemaine(dem)===0||ntfSemaine(dem)===6)dem=ntfJourPlus(dem,1);
    if(!N.nv['d:'+dem]){var D=ntfFortes(dem);
      if(D&&D.length){neuf.push({id:'nd-'+dem,t:'news-demain',jour:dem===ntfJourPlus(auj,1)?'Demain':NTF_JOURS[ntfSemaine(dem)],ev:D.map(ev),ts:now});N.nv['d:'+dem]=now}}
  }
  if(!neuf.length)return;
  // Seulement ses propres clés : celles des autres modules (« tvn: » d'un nouveau compte Tradovate, « cv: » d'un compte à
  // mettre à jour, « sw: » des positions, « db: » d'un débrief) ne sont qu'à eux — effacées ici, leurs notifications
  // revenaient (bug du 31 octobre 2026).
  Object.keys(N.nv).forEach(function(k){if(/^[ajd]:/.test(k)&&now-N.nv[k]>10*864e5)delete N.nv[k]});
  N.liste=neuf.concat(N.liste).slice(0,40);
  notifSauver(d);notifBadge();if(notif.ouvert)notifRendre();
  notifBulles(neuf);
}
// Mon profil → Préférences : l'interrupteur des annonces.
function profilNotifHTML(){
  var d=typeof getUserData==='function'&&getUserData(),on=!(d&&d.notifs&&d.notifs.annonces===false);
  return '<div class="pf-pref"><div><b>Annonces économiques</b><span>Une notification les jours d’annonces fortes (inflation, emploi, Fed…), la veille au soir et un quart d’heure avant chacune, à l’heure de Paris.</span></div>'
    +'<button type="button" class="pf-sw'+(on?' on':'')+'" role="switch" aria-checked="'+on+'" aria-label="Annonces économiques" onclick="notifAnnoncesBascule(this)"><i></i></button></div>';
}
function notifAnnoncesBascule(b){
  var d=getUserData();if(!d)return;var N=notifEtat(d),on=!b.classList.contains('on');
  N.annonces=on;notifSauver(d);b.classList.toggle('on',on);b.setAttribute('aria-checked',on);
  if(on){ntfAgenda();notifAnnonces()}
}

/* ─── Les gestes ─── */
(function(){
  function fin(){return matchMedia('(hover:hover) and (pointer:fine)').matches}
  document.addEventListener('pointerover',function(e){
    var m=document.getElementById('hud-moi'); if(!m||!fin())return;
    // (1er novembre 2026) une fiche qui se ferme laisse le pointeur sur l'avatar : pas de menu sans un vrai geste (dico.js)
    if(window.JD_SURVOL_GELE&&Date.now()<window.JD_SURVOL_GELE)return;
    if(m.contains(e.target)){clearTimeout(moiT);moiT=setTimeout(moiOuvrir,90)}
  });
  document.addEventListener('pointerout',function(e){
    var m=document.getElementById('hud-moi'); if(!m||!fin())return;
    if(m.contains(e.target)&&!m.contains(e.relatedTarget)){clearTimeout(moiT);moiT=setTimeout(moiFermer,260)}
  });
  document.addEventListener('mousedown',function(e){
    var m=document.getElementById('hud-moi'),n=document.getElementById('hud-notif-w');
    if(m&&!m.contains(e.target))moiFermer();
    if(n&&!n.contains(e.target))notifFermer();
  },true);
  document.addEventListener('keydown',function(e){
    if(e.key!=='Escape')return;
    var p=moiPop(),q=document.getElementById('hud-notif-pop');
    if(p&&!p.hidden){moiFermer();var b=document.getElementById('hud-moi-b');if(b)b.focus()}
    if(q&&!q.hidden){notifFermer();var c=document.getElementById('hud-notif');if(c)c.focus()}
  });
  // Le clavier ou le pointeur : la cloche ouverte au clavier donne le focus à son centre.
  document.addEventListener('keydown',function(){ntfClavier=true},true);
  document.addEventListener('pointerdown',function(){ntfClavier=false},true);
  // Ce qu'un autre appareil change (lu, effacé, une nouvelle notification) arrive à la pastille et au centre ouvert.
  var suivre=function(e){var P=(e&&e.detail&&e.detail.pris)||[['notifs']];if(P.some(function(ch){return ch&&ch[0]==='notifs'})){notifBadge();if(notif.ouvert)notifRendre()}};
  document.addEventListener('jd-sync-recu',suivre);document.addEventListener('jd-notifs-recu',suivre);
  // Premier relevé une fois connecté, puis toutes les 5 minutes quand la page est visible ; les annonces, toutes les
  // 30 secondes (l'agenda se relit au plus toutes les 30 minutes).
  var dep=setInterval(function(){
    if(typeof currentUser!=='undefined'&&currentUser&&typeof getUserData==='function'&&getUserData()&&window.fbFns){
      clearInterval(dep); notifBadge(); setTimeout(notifRafraichir,2500); setTimeout(ntfAgenda,4000);
      setInterval(function(){if(!document.hidden)notifRafraichir()},300000);
      setInterval(function(){if(!document.hidden&&currentUser){ntfAgenda();notifAnnonces();if(notif.differe)notifBadge()}},30000);
      document.addEventListener('visibilitychange',function(){if(!document.hidden&&currentUser){ntfAgenda();notifAnnonces()}});
    }
  },1000);
})();
