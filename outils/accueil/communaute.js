/* ══════════════════════════════════════════════════════════════════════
   LA COMMUNAUTÉ SUR L'ACCUEIL (outils/accueil/communaute.js, avec communaute.css ; préfixe acm, état ACM)
   Demande de l'utilisateur, 7 novembre 2026 : « une section communauté dans le tableau de bord, juste en dessous de la section
   principale où il y a écrit Bonjour ; je veux qu'à chaque fois qu'une personne se connecte elle ait un œil sur la communauté,
   les dernières publications… ».
   - Un pupitre « La Communauté » (#acm), juste sous le bandeau « Bonjour » (.home-hero) et au-dessus de #acc2 ; en mode Swing,
     juste sous « Ta semaine » (#sw-salle), le pupitre du salut du cockpit. Le bandeau, #acc2 et le cockpit ne changent pas.
   - En tête, son titre, une phrase grise et « Ouvrir la Communauté » (la capsule de verre grise : l'or reste à l'action
     principale de la page) ; puis **ce qui se passe maintenant, en une ligne** : qui a tradé aujourd'hui (la pile des photos) et
     une seule chose de plus, la plus utile — une salle de marché ouverte, un défi reçu, les nouveautés qui te concernent (likes,
     commentaires, annotations, abonnés, mentions), ta place dans ta ligue de discipline, sinon la prochaine annonce forte ;
     enfin **les dernières publications** (quatre, trois sur un écran étroit) : la photo et le pseudo de l'auteur, sa catégorie
     et l'heure, l'image ou la petite courbe de la séance, le début du texte, les likes et les commentaires ; un clic ouvre la
     publication en grand dans la Communauté (cmPostOuvrir).
   - Les données, sans lecture de plus à la connexion : celles de la Communauté si elle a été ouverte (soc.posts, soc.public),
     sinon celles que la cloche lit déjà au premier relevé, 2,5 s après la connexion, puis toutes les 5 min (notif.posts,
     notif.pub : les 80 dernières publications et les profils publics). Seulement si aucune n'arrive : une lecture courte (les
     12 dernières publications et le profil public de leurs auteurs). Les images : une par carte visible, gardées dans
     socImgCache (la Communauté les retrouve).
   - Comme dans le Fil : un profil privé n'apparaît qu'à ses abonnés acceptés ; une salle n'est jamais une publication ; aucun
     montant hors du net d'une séance que son auteur a publiée (data-montant="seance") et du texte qu'il a écrit lui-même
     (data-montant="texte") — un payout, un challenge, un bilan ou une position se disent sans montant ; rien d'un compte démo
     (qui a tradé aujourd'hui : socJours, le réel seul ; la séance à partager : cmSeanceJours, le réel seul).
   - Nouveau design seulement (l'ancien thème garde son accueil) ; rien dans la vue lecture seule d'un membre (admin).
   ══════════════════════════════════════════════════════════════════════ */
var ACM={el:null,sig:{},ko:'',propres:null,lecture:false,tLire:0,tTic:0,obs:null,vu:false,lu:0,attente:0};
var ACM_N=4, ACM_LIRE_N=12, ACM_TIC=30e3, ACM_ATTENTE=700, ACM_MEMO_N=8, ACM_MEMO_JOURS=7;

/* ═══ LES OUTILS ═══ */
function acmE(s){return typeof esc==='function'?esc(s):String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function acmMoi(){return typeof currentUser!=='undefined'&&currentUser?currentUser.uid:''}
function acmV2(){return document.documentElement.classList.contains('v2')}
function acmSwing(){return document.documentElement.classList.contains('jd-swing')}
function acmCalme(){return typeof cmCalme==='function'?cmCalme():document.documentElement.classList.contains('v2-calme')}
function acmAdmin(){return typeof adminVueActive==='function'&&adminVueActive()}
function acmPl(n,s,p){return n+' '+(n>1?(p||s+'s'):s)}
function acmI(n){return typeof cmI==='function'?cmI(n,'acm-ic'):''}
function acmAuj(){return typeof todayISO==='function'?todayISO():new Date().toISOString().slice(0,10)}
function acmHM(ts){try{return new Date(ts).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Paris'})}catch(_){return ''}}
// La section se montre : le nouveau design, un membre connecté, pas la vue lecture seule d'un membre.
function acmOk(){return acmV2()&&!!acmMoi()&&!acmAdmin()}
function acmIci(){return typeof currentView!=='undefined'&&currentView==='home'&&!document.hidden}

/* ═══ LES DONNÉES : la Communauté, sinon la cloche, sinon une lecture courte ═══ */
// La plus fraîche des deux : la Communauté ne se relit qu'à sa visite (ACM.tSoc), la cloche toutes les 5 min (ACM.tNotif).
function acmSource(){
  var a=typeof soc!=='undefined'&&Array.isArray(soc.posts)&&Array.isArray(soc.public)?{posts:soc.posts,pub:soc.public,privs:soc.privs||{},d:'commu',complet:true,t:ACM.tSoc||0}:null;
  var b=typeof notif!=='undefined'&&Array.isArray(notif.posts)&&Array.isArray(notif.pub)?{posts:notif.posts,pub:notif.pub,privs:{},d:'cloche',complet:true,t:ACM.tNotif||0}:null;
  if(a&&b)return a.t>=b.t?a:b;
  return a||b||ACM.propres||acmMemo();
}
// Une source lue pendant cette visite (la Communauté, la cloche ou la lecture courte) — pas le souvenir de la visite d'avant.
function acmVive(){var S=acmSource();return !!(S&&S.d!=='memo')}

/* Le souvenir de la visite d'avant (7 novembre 2026 : « je comprends pas pourquoi la section La Communauté met 30 secondes à
   s'afficher ») : les dernières publications dessinées, gardées sur cet appareil (localStorage, par membre, une semaine au plus),
   s'affichent dès l'arrivée sur l'accueil, puis la lecture du jour les remplace. Seulement ce que le membre voyait déjà : ses
   publications visibles et, de leurs auteurs, le pseudo, la photo et ce qui dit un profil privé. */
function acmMemoCle(){return 'jd-acm-memo-'+acmMoi()}
function acmMemo(){
  var u=acmMoi();if(!u)return null;
  if(ACM.memoU!==u){ACM.memoU=u;ACM.memo=null;ACM.memoSig='';
    try{var m=JSON.parse(localStorage.getItem(acmMemoCle())||'null');
      if(m&&m.v===1&&Array.isArray(m.posts)&&Array.isArray(m.pub)&&m.lus&&typeof m.lus==='object'&&Date.now()-Number(m.t||0)<ACM_MEMO_JOURS*864e5)
        ACM.memo={posts:m.posts,pub:m.pub,privs:{},lus:m.lus,d:'memo',complet:false,t:Number(m.t)||0}}catch(_){}}
  return ACM.memo;
}
function acmMemoGarder(S){
  if(!S||S.d==='memo')return;
  var L=acmPosts(S).slice(0,ACM_MEMO_N);
  var sig=L.map(function(p){return p.id+':'+acmLikes(p)+':'+(p.nCom||0)}).join(',');
  if(sig===ACM.memoSig)return;
  // Un Fil vide ne se garde pas : la visite suivante montre le chargement, puis ce qui se lit.
  if(!L.length){try{localStorage.removeItem(acmMemoCle())}catch(_){}ACM.memoSig=sig;return}
  var uids=[],pub=[],lus={};
  L.forEach(function(p){[p.uid,(acmEnv(p).rp||{}).uid].forEach(function(u){if(u&&uids.indexOf(u)<0)uids.push(u)})});
  uids.forEach(function(u){lus[u]=1;var x=acmPub(S,u),pv=S.privs&&S.privs[u];if(!x&&!pv)return;x=x||{};var st=x.stats||{};
    pub.push({uid:u,pseudo:x.pseudo||'',av:(pv&&pv.av)||(!x.prive&&x.av)||'',prive:!!x.prive,visible:x.visible,autorises:(x.autorises||[]).slice(0,500),
      stats:{pay:Number(st.pay)||0,jours:Object.keys(st.jours||{}).length?{x:{}}:{}}})});
  // Les votes : seulement les likes (le reste ne se montre pas ici).
  var posts=L.map(function(p){var V=p.votes||{},v={};Object.keys(V).forEach(function(k){if(V[k]&&V[k].l)v[k]={l:true}});return Object.assign({},p,{votes:v})});
  try{var j=JSON.stringify({v:1,t:Date.now(),posts:posts,pub:pub,lus:lus});if(j.length<300000){localStorage.setItem(acmMemoCle(),j);ACM.memoSig=sig}}catch(_){}
}
function acmPub(S,uid){var L=S.pub||[];for(var i=0;i<L.length;i++)if(L[i]&&L[i].uid===uid)return L[i];return null}
// Un profil privé dont je ne suis pas un abonné accepté (la règle du Fil, sfEstPrive et sfAccepte, sur les profils lus ici).
// Dans une lecture courte, un auteur dont le profil n'a pas pu être lu ne se montre pas.
function acmVerrou(S,uid){
  var moi=acmMoi();if(!uid)return true;if(uid===moi)return false;
  if(S.lus&&!S.lus[uid])return true;
  var u=acmPub(S,uid);if(!u)return false;
  var st=u.stats||{}, prive=!!u.prive||(u.visible===false&&!Number(st.pay)&&!Object.keys(st.jours||{}).length);
  return prive&&(u.autorises||[]).indexOf(moi)<0;
}
function acmSalle(p){return typeof slEstSalle==='function'?slEstSalle(p):!!(p&&(p.salle||/^salle-/.test(String(p.id||''))))}
function acmEnv(p){try{return typeof cmEnv==='function'?cmEnv(p):{}}catch(_){return {}}}
// Les dernières publications visibles : jamais une salle (sans « cree »), jamais un profil privé verrouillé (l'original d'un
// repartage non plus), les plus récentes d'abord.
function acmPosts(S){
  var vus={}, L=[];
  (S.posts||[]).forEach(function(p){
    if(!p||!p.id||vus[p.id]||acmSalle(p)||!isFinite(Number(p.cree))||!Number(p.cree))return;
    if(acmVerrou(S,p.uid))return;
    var rp=acmEnv(p).rp;if(rp&&rp.uid&&acmVerrou(S,rp.uid))return;
    vus[p.id]=1;L.push(p);
  });
  return L.sort(function(a,b){return Number(b.cree)-Number(a.cree)});
}
function acmLikes(p){var V=p.votes||{};return Object.keys(V).filter(function(k){return V[k]&&V[k].l}).length}
function acmTexte(p){var t=typeof sfTexte==='function'?sfTexte(p):String(p.texte||'');return String(t||'').replace(/\s+/g,' ').trim()}
function acmNom(S,uid,p){
  if(uid===acmMoi()){var P=typeof socProfil==='function'?socProfil():{};if(P.pseudo)return P.pseudo}
  var u=acmPub(S,uid);return (p&&p.pseudo)||(u&&u.pseudo)||'Trader';
}
function acmPhoto(S,uid,p){
  if(uid===acmMoi()&&typeof profilDonnees==='function'){try{var P=profilDonnees();if(P&&P.photo)return P.photo}catch(_){}}
  var pv=S.privs&&S.privs[uid], u=acmPub(S,uid);
  return (p&&p.av)||(pv&&pv.av)||(u&&!u.prive&&u.av)||'';
}
// La photo du trader, sinon ses initiales à sa teinte (jd-av, la même partout).
function acmAv(S,uid,nom,p,cls){
  var url=acmPhoto(S,uid,p), c='acm-av'+(cls?' '+cls:'');
  if(url)return '<img class="'+c+'" src="'+acmE(url)+'" alt="" aria-hidden="true"/>';
  var ini=typeof sfIni==='function'?sfIni(nom):String(nom||'?').charAt(0).toUpperCase(), h=typeof sfHue==='function'?sfHue(uid):200;
  return '<span class="'+c+' jd-av" style="--h:'+h+'" aria-hidden="true">'+acmE(ini)+'</span>';
}

/* La lecture courte, seulement quand ni la Communauté ni la cloche n'ont rien rapporté : les 12 dernières publications, puis le
   profil public de leurs auteurs (pour les profils privés). Hors ligne, sans la règle : l'état le dit. */
function acmCode(e){
  var c=e&&e.code||'';
  if(c==='permission-denied'||/permission|insufficient/i.test(String(e&&e.message||'')))return 'regle';
  if(typeof navigator!=='undefined'&&navigator.onLine===false)return 'horsligne';
  if(c==='unavailable'||c==='cache'||/offline|network|unavailable/i.test(String(e&&e.message||'')))return 'horsligne';
  return 'erreur';
}
async function acmLire(){
  if(ACM.lecture||!acmMoi())return;
  var F=window.fbFns, db=window.fbDb;
  if(!F||!F.getDocs||!F.collection){ACM.ko='erreur';acmMaj();return}
  ACM.lecture=true;
  try{
    if(typeof navigator!=='undefined'&&navigator.onLine===false){var eo=new Error('hors ligne');eo.code='unavailable';throw eo}
    var q=F.query&&F.orderBy&&F.limit?F.query(F.collection(db,'posts'),F.orderBy('cree','desc'),F.limit(ACM_LIRE_N)):F.collection(db,'posts');
    var s=await F.getDocs(q), L=[];
    if(s&&s.metadata&&s.metadata.fromCache){var ec=new Error('lu dans le cache');ec.code='cache';throw ec}
    s.forEach(function(x){L.push(Object.assign({id:x.id},x.data()))});
    L=L.filter(function(p){return !acmSalle(p)}).sort(function(a,b){return Number(b.cree||0)-Number(a.cree||0)}).slice(0,ACM_LIRE_N);
    var uids=[], pub=[], lus={};
    L.forEach(function(p){if(p.uid&&uids.indexOf(p.uid)<0)uids.push(p.uid);var rp=acmEnv(p).rp;if(rp&&rp.uid&&uids.indexOf(rp.uid)<0)uids.push(rp.uid)});
    await Promise.all(uids.map(function(u){
      if(u===acmMoi()){lus[u]=1;return null}
      return F.getDoc(F.doc(db,'public',u)).then(function(x){lus[u]=1;if(x&&x.exists&&x.exists())pub.push(Object.assign({uid:u},x.data()))}).catch(function(){});
    }));
    ACM.propres={posts:L,pub:pub,privs:{},lus:lus,d:'propre',complet:false};
    ACM.ko='';ACM.lu=Date.now();
  }catch(e){ACM.ko=acmCode(e)}
  ACM.lecture=false;
  acmMaj();
}
// Rien n'est arrivé au bout de quelques secondes (la cloche n'a pas lu, ou n'a pas pu) : la lecture courte.
// Elle n'attend plus la cloche (7 novembre 2026) : celle-ci lit tous les profils publics et 80 publications, 2,5 s après la
// connexion, au milieu de tout ce qui se lit alors — en production, la section restait des dizaines de secondes sans rien.
function acmAttendre(){
  if(ACM.attente||acmVive()||ACM.ko||ACM.lecture)return;
  ACM.attente=setTimeout(function(){
    ACM.attente=0;
    if(acmVive()||!acmOk())return;
    acmLire();
  },ACM_ATTENTE);
}
// Réessayer (l'état hors ligne ou sans règle) : la lecture courte tout de suite.
function acmRelire(){ACM.ko='';ACM.propres=null;acmMaj();acmLire()}

/* ═══ QUI A TRADÉ AUJOURD'HUI (les profils publics lus en entier : la Communauté ou la cloche) ═══ */
function acmTradeurs(S){
  if(!S||!S.complet)return null;
  var auj=acmAuj(), moi=acmMoi(), act={};
  (S.pub||[]).forEach(function(u){
    if(!u||!u.uid||u.uid===moi||acmVerrou(S,u.uid))return;
    var pv=S.privs&&S.privs[u.uid], st=(pv&&pv.stats)||u.stats||{}, j=(st.jours||{})[auj];
    if(!u.pseudo||u.pseudo==='Privé')return;
    if(j&&Number(j.pnl))act[u.uid]=u.pseudo;
  });
  // Toi : tes comptes réels seulement (socJours écarte les comptes démo).
  try{var MJ=typeof socJours==='function'?socJours(getUserData()||{}):{}, mj=MJ[auj];if(mj&&Number(mj.pnl))act[moi]=acmNom(S,moi)}catch(_){}
  var ids=Object.keys(act).sort(function(a,b){return (a===moi)-(b===moi)||String(act[a]).localeCompare(String(act[b]),'fr',{sensitivity:'base'})});
  return {n:ids.length,moi:!!act[moi],av:ids.slice(0,4).map(function(u){return {uid:u,nom:act[u]}})};
}

/* ═══ LA CHOSE À NE PAS MANQUER : une seule, la plus utile ═══
   Une salle de marché ouverte > un défi reçu > les nouveautés qui te concernent > ta place dans ta ligue > la prochaine
   annonce forte (dans les 24 h). */
function acmAgendaPret(){
  return (typeof NTF_AG!=='undefined'&&NTF_AG&&Array.isArray(NTF_AG.evts)&&NTF_AG.evts.length>0)
    ||(typeof CMK!=='undefined'&&CMK&&Array.isArray(CMK.ag)&&CMK.ag.length>0)
    ||(typeof CM!=='undefined'&&CM&&CM.mac&&Array.isArray(CM.mac.ag)&&CM.mac.ag.length>0)
    ||(typeof SL!=='undefined'&&SL&&Array.isArray(SL.ag)&&SL.ag.length>0);
}
function acmSalles(){
  // L'agenda de la cloche (ou de la Communauté) seulement : la section ne le lit jamais elle-même.
  if(!acmAgendaPret()||typeof slSalles!=='function'||typeof slPhase!=='function')return [];
  try{return slSalles()||[]}catch(_){return []}
}
function acmDans(ms){if(typeof slDans==='function')return slDans(ms);var m=Math.max(1,Math.ceil(ms/60000));return 'dans '+m+' min'}
function acmIlYa(ms){if(typeof slIlYa==='function')return slIlYa(ms);var m=Math.floor(ms/60000);return m<1?'à l’instant':'il y a '+m+' min'}
function acmJourHeure(ts){
  var auj=acmAuj(), j='';
  try{j=new Date(ts).toLocaleDateString('fr-CA',{timeZone:'Europe/Paris'})}catch(_){j=''}
  var dem=typeof svIsoDec==='function'?svIsoDec(auj,1):'';
  var jour=j===auj?'aujourd’hui':j===dem?'demain':(function(){try{return new Date(ts).toLocaleDateString('fr-FR',{weekday:'long',timeZone:'Europe/Paris'})}catch(_){return ''}})();
  return jour+' à '+acmHM(ts);
}
function acmNouveautes(){
  var d=typeof getUserData==='function'&&getUserData(), N=d&&d.notifs;
  var dem=typeof notif!=='undefined'&&Array.isArray(notif.dem)?notif.dem.length:0;
  if(!N||!Array.isArray(N.liste))return dem?{dem:dem,likes:0,coms:0,ann:0,abo:0,men:0,pub:0,cmp:0}:null;
  var seuil=function(x){return typeof ntfSeuil==='function'?ntfSeuil(N,x):Number(N.vu)||0};
  var R={dem:dem,likes:0,coms:0,ann:0,abo:0,men:0,pub:0,cmp:0};
  N.liste.forEach(function(x){
    if(!x||!(x.ts>seuil(x)))return;
    if(x.t==='respect')R.likes+=Number(x.n)||(x.uids||[]).length||1;
    else if(x.t==='com'){var a=Array.isArray(x.tr)?x.tr.length:0, n=Number(x.n)||1;R.ann+=Math.min(a,n);R.coms+=Math.max(0,n-a)}
    else if(x.t==='abonne')R.abo++;
    else if(x.t==='mention')R.men++;
    // les traders que tu suis (7 novembre 2026) : leurs publications neuves, leurs séances à comparer
    else if(x.t==='sp')R.pub++;
    else if(x.t==='cmp')R.cmp++;
  });
  return R.dem+R.likes+R.coms+R.ann+R.abo+R.men+R.pub+R.cmp?R:null;
}
function acmNouvTxt(R){
  var L=[];
  if(R.dem)L.push(acmPl(R.dem,'demande')+' d’abonnement');
  if(R.likes)L.push(acmPl(R.likes,'like'));
  if(R.coms)L.push(acmPl(R.coms,'commentaire'));
  if(R.ann)L.push(acmPl(R.ann,'annotation'));
  if(R.abo)L.push(R.abo>1?R.abo+' nouveaux abonnés':'1 nouvel abonné');
  if(R.men)L.push(acmPl(R.men,'mention'));
  if(R.pub)L.push(acmPl(R.pub,'publication')+' de traders suivis');
  if(R.cmp)L.push(acmPl(R.cmp,'séance')+' à comparer');
  return L.join(' · ');
}
// Gardée une minute : la semaine se relit dans la Discipline (sept jours), la section se redessine souvent.
function acmLigue(){
  var c=ACM.lg;if(c&&Date.now()-c.t<60e3&&c.s===(typeof lgPubs==='function'&&lgPubs()))return c.v;
  var v=acmLigue1();ACM.lg={t:Date.now(),v:v,s:typeof lgPubs==='function'&&lgPubs()};return v;
}
function acmLigue1(){
  try{
    if(typeof lgEtat!=='function'||typeof lgDansGroupe!=='function'||!lgDansGroupe())return null;
    var pubs=typeof lgPubs==='function'?lgPubs():null, L=lgEtat();if(!pubs||!L||L.g==null)return null;
    var S=lgSemaine(L.s), C=lgClasser(lgMembres(L.s,L.p,L.g,pubs,S)), me=C.cl.filter(function(x){return x.moi})[0];
    if(!me||C.n<2)return null;
    var z=typeof lgRes==='function'?lgRes(me.zone,L.p):me.zone;
    var zt={monte:'zone de montée',descend:'zone de descente',sommet:'au sommet',reste:'tu te maintiens'}[z]||'';
    var P=(typeof LG_PALIERS!=='undefined'&&LG_PALIERS[L.p])||{nom:''};
    return {nom:'Ligue '+P.nom, txt:(typeof ccOrd==='function'?ccOrd(me.rang):me.rang)+' sur '+C.n+(zt?' · '+zt:'')};
  }catch(_){return null}
}
function acmUrgent(S){
  var now=Date.now(), G=acmSalles();
  // 1. Une salle de marché ouverte : le compte à rebours de son annonce (l'orange de ce qui attend), ou « tombée ».
  var g=G.filter(function(x){var p=slPhase(x,now);return p==='avant'||p==='apres'})[0];
  if(g){var av=slPhase(g,now)==='avant';
    return {k:'salle',ic:'direct',t:'Salle de marché ouverte',x:acmE(g.nom+' à '+acmHM(g.ts0))+' · '+(av?'<em class="acm-att">'+acmE(acmDans(g.ts0-now))+'</em>':acmE('tombée '+acmIlYa(now-g.ts0))),
      lib:'Salle de marché ouverte : '+g.nom+' à '+acmHM(g.ts0)+', '+(av?acmDans(g.ts0-now):'tombée '+acmIlYa(now-g.ts0))+'. Entrer dans la salle',
      go:"acmSalle_('"+acmE(g.id)+"')",b:'Entrer'}}
  // 2. Un défi reçu, qui attend ta réponse.
  try{
    var I=typeof dfInvitations==='function'?dfInvitations():[];
    if(I.length){var D=I[0], c=typeof dfCat==='function'?dfCat(D.k):null, de=D.ps||acmNom(S,D.de);
      return {k:'defi',ic:'classement',t:I.length>1?I.length+' défis reçus':'Défi reçu',x:acmE(de+' te lance « '+(c?c.t:'un défi')+' »'),
        lib:'Défi reçu : '+de+' te lance « '+(c?c.t:'un défi')+' ». Répondre',go:"acmDefi('"+acmE(D.id)+"')",b:'Répondre'}}
  }catch(_){}
  // 3. Ce qui te concerne depuis ta dernière visite (la vie sociale de la cloche, pas encore vue).
  var R=acmNouveautes();
  if(R){var tx=acmNouvTxt(R);return {k:'nouv',ic:'cloche',t:'Pour toi',x:acmE(tx),lib:'Pour toi depuis ta dernière visite : '+tx+'. Voir',go:'acmNotifs()',b:'Voir'}}
  // 4. Ta place dans ta ligue de discipline de la semaine.
  var Lg=acmLigue();
  if(Lg)return {k:'ligue',ic:'classement',t:Lg.nom,x:acmE(Lg.txt),lib:Lg.nom+' : '+Lg.txt+'. Voir ma ligue',go:'acmLigueVoir()',b:'Ma ligue'};
  // 5. La prochaine annonce forte, dans les 24 heures : sa salle ouvre 30 min avant.
  var nx=G.filter(function(x){return slPhase(x,now)==='bientot'&&x.ts0-now<24*36e5})[0];
  if(nx)return {k:'annonce',ic:'calendrier',t:'Prochaine annonce forte',x:acmE(nx.nom+' '+acmJourHeure(nx.ts0))+' · salle dès '+acmE(acmHM(nx.ouv)),
    lib:'Prochaine annonce forte : '+nx.nom+' '+acmJourHeure(nx.ts0)+', salle de marché ouverte dès '+acmHM(nx.ouv)+'. Voir la salle',go:"acmSalle_('"+acmE(nx.id)+"')",b:'Voir'};
  return null;
}

/* ═══ LE DESSIN ═══ */
function acmTeteHTML(S){
  var sous;
  if(!S)sous=ACM.ko?'La Communauté ne répond pas pour l’instant.':'Le pouls de la Communauté arrive…';
  else if(ACM.ko==='horsligne'||(typeof navigator!=='undefined'&&navigator.onLine===false))sous='Hors ligne · les dernières publications lues'+(ACM.lu?' à '+acmHM(ACM.lu):'')+'.';
  else sous='Les dernières publications des traders, et ce qui se passe en ce moment.';
  return '<header class="acm-h"><div class="acm-h-t"><h2 id="acm-t">La Communauté</h2><p class="acm-sous">'+acmE(sous)+'</p></div>'
    +'<button type="button" class="a2-btn acm-btn" onclick="acmCommu()">Ouvrir la Communauté'+(typeof a2Ico==='function'?a2Ico('fleche'):'')+'</button></header>';
}
function acmMaintenantHTML(S){
  if(!S)return ACM.ko?'':'<div class="acm-now acm-sq" aria-hidden="true"><i></i><i></i></div>';
  var T=acmTradeurs(S), U=acmUrgent(S), a='';
  if(T){
    var we=(function(){var x=new Date(acmAuj()+'T12:00:00');return x.getDay()===0||x.getDay()===6})();
    var pile=T.av.length?'<span class="acm-pile" aria-hidden="true">'+T.av.map(function(x){return acmAv(S,x.uid,x.nom,null,'xs')}).join('')+(T.n>T.av.length?'<em>+'+(T.n-T.av.length)+'</em>':'')+'</span>'
      :'<span class="acm-now-i" aria-hidden="true">'+acmI('pouls')+'</span>';
    var tx=T.n?'<b>'+acmPl(T.n,'trader')+'</b> '+(T.n>1?'ont':'a')+' tradé aujourd’hui'+(T.moi?(T.n>1?', toi compris':' : toi'):'')
      :(we?'Week-end : les marchés se reposent, la Communauté discute':'Personne n’a encore tradé aujourd’hui');
    var lib=T.n?acmPl(T.n,'trader')+' '+(T.n>1?'ont':'a')+' tradé aujourd’hui'+(T.moi?(T.n>1?', toi compris':', toi'):'')+'. Voir le Fil':tx.replace(/<[^>]+>/g,'')+'. Voir le Fil';
    a='<button type="button" class="acm-now-a" onclick="acmCommu()" aria-label="'+acmE(lib)+'">'+pile+'<span class="acm-now-tx">'+tx+'</span></button>';
  }
  var b=U?'<button type="button" class="acm-now-b k-'+U.k+'" onclick="'+U.go+'" aria-label="'+acmE(U.lib)+'">'
      +'<span class="acm-now-i" aria-hidden="true">'+acmI(U.ic)+'</span>'
      +'<span class="acm-now-bt"><b>'+acmE(U.t)+'</b><span>'+U.x+'</span></span>'
      +'<span class="acm-now-go" aria-hidden="true">'+acmE(U.b)+acmI('droite')+'</span></button>':'';
  if(!a&&!b)return '';
  return '<div class="acm-now'+(a&&b?' deux':'')+'" role="group" aria-label="En ce moment dans la Communauté">'+a+(a&&b?'<span class="acm-now-sep" aria-hidden="true"></span>':'')+b+'</div>';
}
// La petite courbe de la séance (le trait plein vert ou rouge, la ligne de zéro grise), sans cadre.
function acmCourbe(pts){
  var L=(pts||[]).map(Number).filter(function(v){return isFinite(v)});if(L.length<2)return '';
  var mn=Math.min.apply(null,L.concat([0])), mx=Math.max.apply(null,L.concat([0])), rg=(mx-mn)||1, fin=L[L.length-1];
  var X=function(i){return (100*i/(L.length-1)).toFixed(2)}, Y=function(v){return (6+88*(1-(v-mn)/rg)).toFixed(2)}, z=Y(0);
  return '<svg class="acm-cv '+(fin>0?'hausse':fin<0?'baisse':'egal')+'" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'
    +'<line class="z" x1="0" x2="100" y1="'+z+'" y2="'+z+'"/><path class="l" d="'+L.map(function(v,i){return (i?'L':'M')+X(i)+' '+Y(v)}).join(' ')+'"/></svg>';
}
function acmNet(v){
  v=Number(v)||0;var a=Math.abs(v), s=v>0?'+':v<0?'−':'';
  return s+'$'+(a>=10000?(Math.round(a/100)/10).toLocaleString('en-US')+'k':Math.round(a).toLocaleString('en-US'));
}
function acmTon(v){return v>0?'hausse':v<0?'baisse':'egal'}
// Le média d'une carte, selon ce que la publication porte (l'ordre des tuiles du mur) ; jamais un montant hors d'une séance.
function acmMediaHTML(S,p){
  var E=acmEnv(p), rp=E.rp, src=p, Es=E, quoi='';
  if(rp&&rp.pid){var o=(S.posts||[]).filter(function(x){return x&&x.id===rp.pid})[0]||(typeof socPost==='function'?socPost(rp.pid):null);if(o){src=o;Es=acmEnv(o)}}
  var image=function(){
    var deja=typeof socImgCache!=='undefined'&&socImgCache[src.id]?socImgCache[src.id]:'';
    var im=function(fd){return '<img class="acm-im'+(fd?' fd':'')+(deja?' ok':'')+'" data-acm-pid="'+acmE(src.id)+'"'+(deja?' src="'+acmE(deja)+'"':'')+' alt=""/>'};
    return {k:'img',h:'<span class="acm-m-ph">'+acmI('image')+'</span>'+im(true)+im(false)};
  };
  var aff=function(ic,k,t,x){return '<span class="acm-m-af"><span class="acm-m-lg">'+ic+'</span><span class="acm-m-k">'+acmE(k)+'</span><b class="acm-m-ti">'+acmE(t)+'</b>'+(x?'<span class="acm-m-x">'+x+'</span>':'')+'</span>'};
  var logo=function(f,ic){var l=f&&typeof fLogo==='function'?fLogo(f,'acm-flogo'):'';return l||acmI(ic)};
  if(Es.pay||Es.chal){
    var x=Es.pay||Es.chal, pay=!!Es.pay;
    quoi=pay?'payout'+(x.f?' chez '+x.f:'')+(x.cert?', certifié':''):'challenge validé'+(x.f?' chez '+x.f:'');
    if(src.img){var I=image();return {k:'img',h:I.h,quoi:quoi}}
    return {k:'af',quoi:quoi,h:aff(logo(x.f,pay?'payout':'check'),pay?'Payout':'Challenge validé',x.f||x.c||'',pay?'<em class="acm-cert'+(x.cert?' ok':'')+'">'+(x.cert?acmI('certif')+'Certifié':'Sans certificat')+'</em>':'<em class="acm-cert ok">'+acmI('check')+'Validé</em>')};
  }
  if(Es.bil&&!src.img){
    var nm=typeof cmBilNom==='function'?cmBilNom(Es.bil.m):String(Es.bil.m||'');
    return {k:'af',quoi:'bilan du mois, '+nm,h:aff(acmI('histo'),'Bilan du mois',nm,'')};
  }
  var s=Es.s, G=null;
  if(s||Es.g){
    try{G=s?null:(typeof cmGStats==='function'?cmGStats(Es.g):null)}catch(_){G=null}
    var net=s?Number(s.net)||0:(G?Number(G.net)||0:Number(Es.g.net)||0), n=s?Number(s.n)||0:(G?G.n:Number(Es.g.n)||0), win=s?s.win:(G?G.win:null);
    var pts=s?s.pts:(G?G.pts:null), titre=s&&s.titre?String(s.titre):'', iso=s?s.iso:(Es.g&&Es.g.iso)||'', sym=Es.g&&Es.g.sym?String(Es.g.sym):'';
    var jr=iso&&typeof sfJourCourt==='function'?sfJourCourt(iso):'';
    quoi=(titre||'séance')+(jr?', '+jr:'')+', '+acmNet(net).replace('−','moins ')+(n?', '+acmPl(n,'trade'):'');
    return {k:'seance',quoi:quoi,h:'<span class="acm-m-s">'
      +'<span class="acm-m-st">'+acmE(titre||('Séance'+(jr?' · '+jr:'')))+(sym?'<em>'+acmE(sym)+'</em>':'')+'</span>'
      +'<b class="acm-m-net '+acmTon(net)+'" data-montant="seance">'+acmE(acmNet(net))+'</b>'
      +acmCourbe(pts)
      +'<span class="acm-m-sk">'+(n?acmE(acmPl(n,'trade'))+(win!=null&&isFinite(win)?'<span class="acm-m-w"> · '+Math.round(win)+' % de réussite</span>':''):'')+'</span></span>'};
  }
  if(src.img){var I2=image();return {k:'img',h:I2.h,quoi:(typeof cmNi==='function'&&cmNi(src)>1?cmNi(src)+' images':'une image')}}
  var sp=Es.sp||src.sp;
  if(sp&&typeof sp==='object'){
    var R=Number(sp.R), sens=sp.sens==='S'||sp.sens==='short'?'Short':sp.sens?'Long':'';
    return {k:'af',quoi:'position '+(sp.nom||sp.sym||''),h:aff(acmI('calques'),'Position'+(sens?' · '+sens:''),sp.nom||sp.sym||'',isFinite(R)&&sp.R!=null?'<em class="acm-m-r">'+(R>0?'+':R<0?'−':'')+Math.abs(R).toLocaleString('fr-FR',{maximumFractionDigits:1})+' R</em>':'')};
  }
  if(Es.sd&&Es.sd.q)return {k:'af',quoi:'sondage : '+Es.sd.q,h:aff(acmI('sondage'),'Sondage',String(Es.sd.q),'')};
  if(Es.ev){var ev=Es.ev, news=ev.k==='news';
    return {k:'af ev',quoi:(news?'news':'annonce')+' : '+(ev.fr||ev.t||''),h:aff(acmI(news?'bulle':'calendrier'),news?'News':'Annonce'+(ev.pays?' · '+ev.pays:''),ev.fr||ev.t||'',!news&&ev.h?'<em class="acm-m-h">'+acmE(ev.h)+'</em>':'')}}
  var t=acmTexte(src);
  return {k:'texte',quoi:'',h:'<span class="acm-m-q"><i aria-hidden="true">“</i><span data-montant="texte">'+acmE(t.slice(0,180))+'</span></span>'};
}
function acmCarteHTML(S,p,i){
  var nom=acmNom(S,p.uid,p), C=(typeof CM_CATS!=='undefined'&&typeof cmCat==='function'&&CM_CATS[cmCat(p)])||{l:'Publication',ic:'bulle'};
  var M=acmMediaHTML(S,p), t=acmTexte(p), nl=acmLikes(p), nc=Number(p.nCom)||0, rp=acmEnv(p).rp;
  var quand=typeof sfTemps==='function'?sfTemps(p.cree):'', court=quand.replace(/^il y a /,'');
  var lib=(rp?'Repartage de '+nom+' · ':'')+C.l+' de '+(p.uid===acmMoi()?'toi':nom)+(quand?', '+quand:'')+(M.quoi?' · '+M.quoi:'')
    +(t?' : « '+t.slice(0,110)+(t.length>110?'…':'')+' »':'')+' · '+acmPl(nl,'like')+', '+acmPl(nc,'commentaire')+'. Ouvrir la publication';
  return '<li class="acm-p" style="--k:'+i+'"><button type="button" class="acm-p-b" data-pid="'+acmE(p.id)+'" onclick="acmOuvrir(\''+acmE(p.id)+'\')" aria-label="'+acmE(lib)+'">'
    +'<span class="acm-p-m k-'+M.k+'" aria-hidden="true">'+M.h+'</span>'
    +'<span class="acm-p-c" aria-hidden="true">'
      +'<span class="acm-p-q">'+acmAv(S,p.uid,nom,p)+'<span class="acm-p-qt"><b class="acm-p-nom">'+acmE(p.uid===acmMoi()?'Toi':nom)+'</b>'
        +'<em class="acm-p-cat">'+acmI(rp?'repartage':C.ic)+'<span>'+acmE(rp?'Repartage':C.l)+(court?' · '+acmE(court):'')+'</span></em></span></span>'
      +(t&&M.k!=='texte'?'<span class="acm-p-t" data-montant="texte">'+acmE(t.slice(0,160))+'</span>':'')
      +'<span class="acm-p-f"><span>'+acmI('coeur')+nl+'</span><span>'+acmI('bulle')+nc+'</span></span>'
    +'</span></button></li>';
}
function acmChargeHTML(){
  var c='';for(var i=0;i<ACM_N;i++)c+='<li class="acm-p sq"><span class="acm-p-b"><span class="acm-p-m"></span><span class="acm-p-c"><i></i><i></i><i></i></span></span></li>';
  return '<p class="acm-sr" role="status">Chargement des dernières publications…</p><ul class="acm-l acm-l-sq" aria-hidden="true">'+c+'</ul>';
}
function acmEtatHTML(ic,titre,texte,bouton){
  return '<div class="acm-etat" role="status"><span class="acm-etat-i" aria-hidden="true">'+acmI(ic)+'</span><span class="acm-etat-t"><b>'+acmE(titre)+'</b><span>'+acmE(texte)+'</span></span>'+(bouton||'')+'</div>';
}
function acmVideHTML(){
  // Ta dernière séance d'un compte réel, prête à partager (le Scalping ; en Swing, on publie une position depuis le Fil).
  var j=null;try{j=!acmSwing()&&typeof cmSeanceJours==='function'?cmSeanceJours()[0]:null}catch(_){j=null}
  var jr=j&&typeof sfJourCourt==='function'?sfJourCourt(j.iso):'';
  var b=j?'<button type="button" class="a2-btn acm-btn2" onclick="acmPartager(\''+acmE(j.iso)+'\')">'+acmI('courbe')+'Partager ma séance'+(jr?' · '+acmE(/^(Aujourd|Hier)/.test(jr)?jr.charAt(0).toLowerCase()+jr.slice(1):jr):'')+'</button>'
    :'<button type="button" class="a2-btn acm-btn2" onclick="acmPublier()">'+acmI('nouveau')+'Publier</button>';
  return acmEtatHTML('bulle','Le Fil attend sa première publication','Ta séance, ton payout, ton analyse : ce que tu publies apparaît ici, chez tous les traders, à leur prochaine connexion.',b);
}
function acmCorpsHTML(S){
  if(!S){
    if(ACM.ko==='horsligne')return acmEtatHTML('drapeau','Hors ligne','La Communauté revient dès que la connexion est rétablie.','<button type="button" class="a2-btn acm-btn2" onclick="acmRelire()">Réessayer</button>');
    if(ACM.ko==='regle')return acmEtatHTML('cadenas','La Communauté n’est pas encore ouverte','Firestore refuse sa lecture : les règles de la Communauté ne sont pas encore publiées dans la console Firebase.','<button type="button" class="a2-btn acm-btn2" onclick="acmRelire()">Réessayer</button>');
    if(ACM.ko)return acmEtatHTML('drapeau','La Communauté ne répond pas','Ses dernières publications reviennent dans un instant.','<button type="button" class="a2-btn acm-btn2" onclick="acmRelire()">Réessayer</button>');
    return acmChargeHTML();
  }
  var L=acmPosts(S).slice(0,ACM_N);
  if(!L.length)return acmVideHTML();
  ACM.liste=L.map(function(p){return p.id});
  return '<ul class="acm-l" aria-label="Les dernières publications">'+L.map(function(p,i){return acmCarteHTML(S,p,i)}).join('')+'</ul>';
}

/* La place de la section : sous le bandeau « Bonjour » ; en Swing, sous « Ta semaine » du cockpit. */
function acmHote(){
  var h=document.getElementById('acm');
  if(!h){
    h=document.createElement('section');h.id='acm';h.className='acm';h.setAttribute('aria-labelledby','acm-t');h.setAttribute('data-casse','non');
    h.innerHTML='<div id="acm-tete"></div><div id="acm-now-z"></div><div id="acm-corps"></div>';
  }
  var sw=acmSwing()&&document.getElementById('sw-salle');
  if(sw){if(sw.nextElementSibling!==h)sw.parentNode.insertBefore(h,sw.nextSibling)}
  else{
    var hero=document.querySelector('#view-home>.container>.home-hero');
    if(hero&&hero.nextElementSibling!==h)hero.parentNode.insertBefore(h,hero.nextSibling);
    else if(!hero&&!h.parentNode)return null;
  }
  return h;
}
function acmPart(id,html,apres){
  var z=document.getElementById(id);if(!z)return false;
  if(ACM.sig[id]===html)return false;
  // Le focus reste sur le même geste quand la partie se redessine (le clavier, un lecteur d'écran).
  var a=document.activeElement, f=a&&z.contains(a)?(a.getAttribute('data-pid')?'[data-pid="'+CSS.escape(a.getAttribute('data-pid'))+'"]':a.classList.contains('acm-now-b')?'.acm-now-b':a.classList.contains('acm-now-a')?'.acm-now-a':'button'):'';
  ACM.sig[id]=html;z.innerHTML=html;
  if(f){var n=z.querySelector(f);if(n)try{n.focus({preventScroll:true})}catch(_){}}
  if(apres)apres(z);
  return true;
}
function acmMaj(){
  var h=document.getElementById('acm');
  if(!h)return;
  if(!acmOk()){h.hidden=true;if(!acmMoi()){ACM.propres=null;ACM.ko='';ACM.sig={};ACM.vu=false;ACM.lg=null}return}
  h.hidden=false;
  var S=acmSource();
  if(S&&ACM.ko&&S.d!=='propre'&&S.d!=='memo')ACM.ko='';
  if(S&&S.d!=='propre'&&S.d!=='memo')ACM.lu=Date.now();
  else if(S&&S.d==='memo'&&!ACM.lu)ACM.lu=S.t;
  h.setAttribute('aria-busy',!S&&!ACM.ko?'true':'false');
  acmPart('acm-tete',acmTeteHTML(S));
  acmPart('acm-now-z',acmMaintenantHTML(S));
  var neuf=acmPart('acm-corps',acmCorpsHTML(S),function(z){acmImages(z)});
  // La première fois que les publications paraissent : une arrivée, une seule (rien en mouvement réduit).
  if(neuf&&S&&!ACM.vu&&h.querySelector('.acm-l:not(.acm-l-sq)')){ACM.vu=true;if(!acmCalme()){h.classList.remove('acm-arr');void h.offsetWidth;h.classList.add('acm-arr');setTimeout(function(){h.classList.remove('acm-arr')},1400)}}
  if(S&&S.d!=='memo')acmMemoGarder(S);
  if(!acmVive())acmAttendre();
}
// Après chaque rendu de l'accueil : la place, puis le dessin après la première image (l'accueil d'abord).
function acmPoser(){
  if(!acmV2()){var o=document.getElementById('acm');if(o)o.hidden=true;return}
  var h=acmHote();if(!h)return;
  if(!acmOk()){h.hidden=true;return}
  requestAnimationFrame(function(){setTimeout(acmMaj,0)});
  clearInterval(ACM.tTic);
  ACM.tTic=setInterval(function(){if(acmIci())acmMaj();else if(typeof currentView!=='undefined'&&currentView!=='home'){clearInterval(ACM.tTic);ACM.tTic=0}},ACM_TIC);
}

/* Les images : une par carte, quand la carte est à l'écran (ou presque) ; gardées dans socImgCache, que la Communauté relit. */
function acmImages(z){
  var els=[].slice.call(z.querySelectorAll('img[data-acm-pid]:not(.ok)'));if(!els.length)return;
  var charger=function(el){
    var pid=el.getAttribute('data-acm-pid');if(!pid||el.dataset.l)return;el.dataset.l='1';
    var poser=function(src){z.querySelectorAll('img[data-acm-pid="'+CSS.escape(pid)+'"]').forEach(function(x){x.dataset.l='1';
      if(!src){var m=x.closest('.acm-p-m');if(m)m.classList.add('sans');return}
      x.addEventListener('load',function(){x.classList.add('ok')},{once:true});x.src=src;if(x.complete&&x.naturalWidth)x.classList.add('ok')})};
    var c=typeof socImgCache!=='undefined'?socImgCache:null;
    if(c&&c[pid]!==undefined&&c[pid]!==''){poser(c[pid]);return}
    var F=window.fbFns;if(!F||!F.getDoc){poser('');return}
    Promise.resolve(F.getDoc(F.doc(window.fbDb,'postImg',pid))).then(function(s){var d=s&&s.exists&&s.exists()?String(s.data().data||''):'';d=d.indexOf('data:image/')===0?d:'';if(c)c[pid]=d;poser(d)})
      .catch(function(){poser('')});
  };
  if(typeof IntersectionObserver!=='function'){els.forEach(charger);return}
  if(ACM.obs)ACM.obs.disconnect();
  ACM.obs=new IntersectionObserver(function(E){E.forEach(function(e){if(e.isIntersecting){ACM.obs.unobserve(e.target);charger(e.target)}})},{rootMargin:'240px'});
  els.forEach(function(el){if(!el.classList.contains('fd'))ACM.obs.observe(el)});
}

/* ═══ LES GESTES ═══ */
// La Communauté, sur le Fil (ses dernières publications continuent là).
function acmCommu(){if(typeof soc!=='undefined')soc.onglet='fil';if(typeof switchView==='function')switchView('commu')}
// Une publication en grand dans la Communauté, même quand le Fil la montre déjà (o.grand) ; ‹ › passent aux autres cartes.
function acmOuvrir(pid){
  var S=acmSource(), p=S&&(S.posts||[]).filter(function(x){return x&&x.id===pid})[0];
  if(p&&typeof CM!=='undefined'&&CM&&(typeof socPost!=='function'||!socPost(pid))){CM.orig=CM.orig||{};CM.orig[pid]=p}
  // Les cartes que l'écran montre (trois quand il est étroit), dans leur ordre.
  var vues=[].slice.call(document.querySelectorAll('#acm .acm-p-b[data-pid]')).filter(function(b){return b.offsetParent}).map(function(b){return b.getAttribute('data-pid')});
  var liste=vues.indexOf(pid)>=0?vues:(ACM.liste||[]).slice();
  acmCommu();
  setTimeout(function(){
    if(typeof cmPostOuvrir!=='function')return;
    cmPostOuvrir(pid,liste,{grand:true});
    // Fermée, la publication rend le focus à la rubrique du Fil (la carte de l'accueil n'est plus à l'écran).
    if(typeof CM!=='undefined'&&CM){var t=document.querySelector('#cm-tabs button[aria-selected="true"]');if(t)CM.pvRetour=t}
  },140);
}
function acmPublier(){
  acmCommu();
  setTimeout(function(){
    if(typeof cmxPublier==='function'){cmxPublier();return}
    if(typeof CM!=='undefined')CM.compoOuvert=true;
    if(typeof renderCommu==='function')renderCommu();
    if(typeof cmCompoVoir==='function')cmCompoVoir();
  },160);
}
function acmPartager(iso){acmCommu();setTimeout(function(){if(typeof cmRacSeance==='function')cmRacSeance(iso);else acmPublier()},160)}
function acmSalle_(id){if(typeof slOuvrir==='function')slOuvrir(id);else acmCommu()}
function acmDefi(id){if(typeof lgVoir==='function')lgVoir('defis',id);else acmCommu()}
function acmLigueVoir(){if(typeof lgVoir==='function')lgVoir('ligue');else acmCommu()}
function acmNotifs(){if(typeof notifOuvrir==='function')notifOuvrir();else acmCommu()}

/* ═══ LES ENVELOPPES ═══ */
(function(){
  // L'accueil : la section après chaque rendu (Scalping et Swing).
  if(typeof renderHome==='function'){var r0=renderHome;renderHome=function(){var r=r0.apply(this,arguments);try{acmPoser()}catch(e){console.warn('accueil, communauté :',e)}return r}}
  // La Communauté vient de se lire (le Fil, Explorer, un profil), ou d'y publier : ses données sont les plus fraîches.
  if(typeof sfCharger==='function'){var c0=sfCharger;sfCharger=async function(){var r=await c0.apply(this,arguments);try{if(Array.isArray(soc.posts))ACM.tSoc=Date.now()}catch(_){}return r}}
  if(typeof notifPostNeuf==='function'){var q0=notifPostNeuf;notifPostNeuf=function(){var r=q0.apply(this,arguments);try{if(typeof soc!=='undefined'&&Array.isArray(soc.posts))ACM.tSoc=Date.now()}catch(_){}return r}}
  // La cloche vient de relire la Communauté : la section suit (ses publications, qui a tradé, les nouveautés).
  if(typeof notifLire==='function'){var n0=notifLire;notifLire=async function(){
    var r=await n0.apply(this,arguments);
    try{if(typeof notif!=='undefined'&&notif.ok&&notif.ok.posts&&notif.ok.pub)ACM.tNotif=Date.now();if(acmVive())ACM.ko='';else if(typeof notif!=='undefined'&&notif.ok&&!notif.ok.posts&&!ACM.propres)setTimeout(acmLire,0);if(acmIci())acmMaj()}catch(_){}
    return r}}
  // Une notification vue (la cloche ouverte, l'Activité) : « Pour toi » suit.
  if(typeof notifBadge==='function'){var b0=notifBadge;notifBadge=function(){var r=b0.apply(this,arguments);try{if(acmIci()&&document.getElementById('acm'))acmMaj()}catch(_){}return r}}
  // L'agenda de la cloche vient d'arriver (ntfAgenda finit par notifAnnonces) : la salle ouverte ou la prochaine annonce.
  if(typeof notifAnnonces==='function'){var a0=notifAnnonces;notifAnnonces=function(){var r=a0.apply(this,arguments);
    try{var t=typeof NTF_AG!=='undefined'&&NTF_AG?NTF_AG.t:0;if(t!==ACM.agT){ACM.agT=t;if(acmIci())acmMaj()}}catch(_){}return r}}
  // La connexion revient : la Communauté se relit si elle n'avait pas pu l'être.
  window.addEventListener('online',function(){if(ACM.ko&&acmIci())acmRelire();else if(acmIci())acmMaj()});
  window.addEventListener('offline',function(){if(acmIci())acmMaj()});
  document.addEventListener('visibilitychange',function(){if(acmIci())acmMaj()});
  // L'apparence, le mode, une autre classe de <html> (le nouveau design, le Swing) : la place suit.
  document.addEventListener('jd-apparence',function(){ACM.sig={};if(acmIci())acmMaj()});
})();
