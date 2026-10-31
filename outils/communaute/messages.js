/* ══════════════════════════════════════════════════════════════════════
   LES MESSAGES PRIVÉS (outils/communaute/messages.js, avec messages.css)
   Demande de l'utilisateur, 19 octobre 2026 : « améliore la communauté pour que ce soit un vrai réseau social de
   trading ». Comme les messages d'Instagram et d'iMessage : une boîte (Principal · Demandes), une conversation en
   direct (les bulles, « Vu », « écrit… », le like d'un message d'un double-clic, retirer son message), envoyer une
   publication du Fil à un ou plusieurs traders (l'avion de la publication), écrire depuis un profil (« Message »).
   La rubrique « messages » de la Communauté (soc.onglet) : pas d'onglet dans la piste, on y entre par l'avion de la
   barre de la Communauté, par « Message » d'un profil ou par la bulle d'un message reçu.
   Firestore :
   - conversations/{a_b} (a < b, les deux membres) = {membres, cree, maj, dernier {t, uid, cree, p, r}, lu {uid: ms},
     ok {uid: true} (la conversation acceptée), masque {uid: ms}, bloque {uid: true}, ecrit {uid: ms}, noms {uid: pseudo}} ;
     chacun n'écrit que sa clé dans chaque carte (la règle le vérifie) ;
   - conversations/{a_b}/messages/{mid} = {uid, texte (1 000 caractères au plus), cree, p (une publication : {pid, uid,
     ps, ex, cat, img})} ; le like d'un message : aime.<uid>.
   Écoutées en direct (onSnapshot) dès la connexion : la pastille de la barre de la Communauté et celle du menu de l'app,
   la bulle d'un nouveau message (celle des notifications). Sans la règle Firestore, la boîte le dit et rien ne part
   (CMM.ko = 'regle'). Une demande (un trader que tu ne suis pas t'écrit) ne dit pas « Vu » tant qu'elle n'est pas acceptée.
   ══════════════════════════════════════════════════════════════════════ */
var CMM={uid:'',on:false,stop:null,poll:0,ko:'',pret:false,convs:{},vus:{},
  cid:'',msgs:{},mCid:'',mStop:null,mPoll:0,mLim:60,mKo:'',plus:{},pend:{},rendus:{},
  mGen:0,mEssais:0,mCode:'',mRelance:0,mServ:-1,creation:{},perdus:{},retires:{},tPerdu:0,
  boite:'p',q:'',brouillons:{},avant:'fil',ecritT:0,ecritVu:{},dernierT:0,fluxSig:'',garderBas:null,
  partage:null,sel:[],pickQ:'',tEcrit:0};
Object.assign(CM_IC,{
  nouveau:'<path d="M12 20h8"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z"/>',
  envoyer:'<path d="M12 19V5M5 12l7-7 7 7"/>',
  bloquer:'<circle cx="12" cy="12" r="8.5"/><path d="M6 6l12 12"/>',
  masquer:'<path d="M3 3l18 18M10.6 5.1A9.7 9.7 0 0 1 12 5c5 0 8.5 4.5 9.5 7a13 13 0 0 1-2.7 3.9M6.6 6.6C4.4 8 3 10.2 2.5 12c1 2.5 4.5 7 9.5 7 1.9 0 3.6-.6 5-1.6"/>'
});

/* ═══ LES PETITS OUTILS ═══ */
function cmmMoi(){return typeof sfMoi==='function'?sfMoi():((currentUser&&currentUser.uid)||'')}
function cmmCid(a,b){return [String(a),String(b)].sort().join('_')}
function cmmAutreDuCid(cid){var m=cmmMoi();return String(cid||'').split('_').filter(function(u){return u&&u!==m})[0]||''}
function cmmAutreDe(c){var m=cmmMoi();return ((c&&c.membres)||[]).filter(function(u){return u!==m})[0]||''}
function cmmNom(uid,c){
  var n=(typeof sf!=='undefined'&&sf.noms&&sf.noms[uid])||'';
  if(!n||n==='Privé')n=(c&&c.noms&&c.noms[uid])||'';
  return n&&n!=='Privé'?n:'Un trader';
}
function cmmMonNom(){var P=typeof socProfil==='function'?socProfil():{};return P.pseudo||''}
function cmmSuis(uid){var P=typeof socProfil==='function'?socProfil():{};return (P.suivis||[]).indexOf(uid)>=0}
function cmmMeSuit(uid){try{return typeof spAbonnes==='function'&&spAbonnes(cmmMoi()).indexOf(uid)>=0}catch(_){return false}}
function cmmBloqueParMoi(c){return !!(c&&c.bloque&&c.bloque[cmmMoi()])}
function cmmBloqueMoi(c){var o=cmmAutreDe(c);return !!(c&&o&&c.bloque&&c.bloque[o])}
function cmmMasquee(c){var m=(c&&c.masque&&c.masque[cmmMoi()])||0;return !!m&&!(c.dernier&&(c.dernier.cree||0)>m)}
function cmmNonLu(c){
  var m=cmmMoi(), d=c&&c.dernier;
  if(!d||d.uid===m||d.r||cmmMasquee(c)||cmmBloqueParMoi(c))return false;
  return (d.cree||0)>((c.lu&&c.lu[m])||0);
}
// Principal : une conversation acceptée (on l'a commencée, on y a répondu, on l'a acceptée) ou un trader qu'on suit.
// Sinon : une demande.
function cmmBoiteDe(c){var m=cmmMoi();return (c.ok&&c.ok[m])||cmmSuis(cmmAutreDe(c))?'p':'d'}
function cmmListe(b){
  return Object.keys(CMM.convs).map(function(k){return CMM.convs[k]})
    .filter(function(c){return c.dernier&&!cmmMasquee(c)&&(!b||cmmBoiteDe(c)===b)})
    .sort(function(a,b){return (b.maj||0)-(a.maj||0)});
}
function cmmNonLus(){return cmmListe().filter(cmmNonLu).length}
function cmmVoit(cid){return currentView==='commu'&&soc.onglet==='messages'&&!!cid&&CMM.cid===cid&&!document.hidden}
function cmmCoupe(t,n){t=String(t||'').replace(/\s+/g,' ').trim();return t.length>n?t.slice(0,n-1).trim()+'…':t}
function cmmSans(s){return String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase()}
// L'heure de Paris (la référence de Minotor), quel que soit le fuseau de l'appareil.
function cmmHM(ms){
  try{return new Date(Number(ms)||0).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Paris'})}
  catch(_){var d=new Date(Number(ms)||0);return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')}
}
// L'heure d'une conversation dans la boîte : « maintenant », « 12 min », « 14:32 », « hier », « lun. », « 12 oct. ».
function cmmQuand(ms){
  ms=Number(ms)||0;if(!ms)return '';
  var s=(Date.now()-ms)/1000, j=cmIso(ms), auj=todayISO();
  if(s<60)return 'maintenant';
  if(s<3600)return Math.floor(s/60)+' min';
  if(j===auj)return cmmHM(ms);
  var h=new Date(auj+'T00:00:00');h.setDate(h.getDate()-1);
  if(j===spIso(h))return 'hier';
  if(s<6*86400)return new Date(ms).toLocaleDateString('fr-FR',{weekday:'short',timeZone:'Europe/Paris'});
  return new Date(ms).toLocaleDateString('fr-FR',{day:'numeric',month:'short',timeZone:'Europe/Paris'});
}
function cmmJourTxt(iso){
  var auj=todayISO(), h=new Date(auj+'T00:00:00');h.setDate(h.getDate()-1);
  if(iso===auj)return 'Aujourd’hui';
  if(iso===spIso(h))return 'Hier';
  var d=new Date(iso+'T12:00:00'), t=d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});
  if(iso.slice(0,4)!==auj.slice(0,4))t+=' '+iso.slice(0,4);
  return t.charAt(0).toUpperCase()+t.slice(1);
}
// La relation : ce qui rassure avant d'écrire (et ce que dit le haut d'une conversation).
function cmmRelation(o){
  var a=cmmSuis(o), b=cmmMeSuit(o);
  return a&&b?'Vous vous suivez':a?'Tu le suis':b?'Te suit':'Trader de la communauté';
}
function cmmLive(uid){try{return typeof cmlEnDirect==='function'&&typeof CML!=='undefined'&&CML.d&&CML.d[uid]&&cmlEnDirect(CML.d[uid])}catch(_){return false}}
// Ce que dit la boîte d'une conversation : le dernier message, « Toi : … », une publication, un message retiré.
function cmmExtraitDe(c){
  var d=c.dernier||{}, m=cmmMoi(), moi=d.uid===m;
  if(d.r)return moi?'Tu as retiré un message':'Message retiré';
  if(d.p&&!d.t)return moi?'Tu as envoyé une publication':'A envoyé une publication';
  var t=cmmCoupe(d.t||'',90);
  return moi?'Toi : '+t:t;
}
// Seulement des émojis (1 à 3) : en grand, sans bulle (comme iMessage).
function cmmEmojis(t){
  t=String(t||'').trim();if(!t||t.length>24)return false;
  try{return /^(?:\p{Extended_Pictographic}(?:️|‍\p{Extended_Pictographic}|\p{Emoji_Modifier})*\s*){1,3}$/u.test(t)}catch(_){return false}
}
function cmmTexteHTML(t){
  return esc(String(t||'')).replace(/(https?:\/\/[^\s<]+[^\s<.,;:!?)\]])/g,function(u){
    return '<a href="'+u+'" target="_blank" rel="noopener noreferrer nofollow">'+u+'</a>'}).replace(/\n/g,'<br>');
}

/* ═══ L'ÉCOUTE EN DIRECT ═══
   Les conversations du membre (where membres array-contains moi : aucun index composé à créer), triées ici ; les
   messages de la conversation ouverte (orderBy cree, limit). Sans onSnapshot, un relevé toutes les 30 s (8 s pour la
   conversation ouverte). */
function cmmDemarrer(){
  var m=cmmMoi();if(!m)return;
  if(CMM.on&&CMM.uid===m)return;
  cmmArreter();
  var F=window.fbFns, db=window.fbDb;
  if(!F||!db||!F.query||!F.where||!F.collection)return;
  CMM.uid=m;CMM.on=true;CMM.pret=false;CMM.ko='';
  var q;try{q=F.query(F.collection(db,'conversations'),F.where('membres','array-contains',m))}catch(e){cmmErreur(e);return}
  if(typeof F.onSnapshot==='function'){
    try{CMM.stop=F.onSnapshot(q,cmmRecevoir,cmmErreur)}catch(e){cmmErreur(e)}
  }else{
    var tirer=function(){F.getDocs(q).then(cmmRecevoir,cmmErreur)};
    tirer();CMM.poll=setInterval(function(){if(!document.hidden&&CMM.on)tirer()},30000);
  }
}
// (Le nombre d'essais, CMM.essais, n'est remis à zéro que par une écoute qui reçoit, ou la déconnexion : cmmDemarrer passe
// par ici à chaque nouvel essai, et le délai restait de 5 s.)
function cmmArreter(){
  clearTimeout(CMM.tR);
  if(CMM.stop)try{CMM.stop()}catch(_){}
  CMM.stop=null;clearInterval(CMM.poll);CMM.poll=0;
  cmmTaire();
  CMM.on=false;CMM.pret=false;CMM.convs={};CMM.vus={};CMM.cid='';CMM.msgs={};CMM.pend={};CMM.rendus={};CMM.uid='';
  CMM.creation={};CMM.perdus={};CMM.retires={};clearTimeout(CMM.tPerdu);
}
function cmmErreur(e){
  var code=(e&&e.code)||'';
  CMM.ko=code==='permission-denied'?'regle':'reseau';
  CMM.pret=true;
  if(CMM.stop){try{CMM.stop()}catch(_){}CMM.stop=null}
  clearInterval(CMM.poll);CMM.poll=0;
  // On réessaiera en revenant dans la Communauté (la règle publiée entre-temps, le réseau revenu).
  CMM.on=false;
  if(code&&code!=='permission-denied')console.warn('Messages :',code);
  // Une erreur passagère (le réseau, le serveur) : l'écoute repart seule, de plus en plus tard — 5 s, 15 s, 30 s, puis chaque
  // minute — et dès le retour du réseau (bug du 31 octobre 2026 : d'ici le retour dans la Communauté, plus aucune bulle de
  // message, plus de pastille). Sans la règle (refus), rien ne repart.
  if(CMM.ko==='reseau'){clearTimeout(CMM.tR);var dl=[5000,15000,30000][CMM.essais||0]||60000;CMM.essais=(CMM.essais||0)+1;
    CMM.tR=setTimeout(function(){if(!CMM.on&&CMM.ko==='reseau'&&typeof currentUser!=='undefined'&&currentUser)cmmDemarrer()},dl)}
  cmmMaj();
}
function cmmRecevoir(snap){
  var m=cmmMoi();if(!m||m!==CMM.uid)return;
  CMM.essais=0;
  var L={}, neufs=[];
  snap.forEach(function(d){
    var c=Object.assign({id:d.id},d.data()||{});
    if(!Array.isArray(c.membres)||c.membres.indexOf(m)<0)return;
    L[c.id]=c;
  });
  Object.keys(L).forEach(function(id){
    var c=L[id], d=c.dernier, vu=CMM.vus[id]||0, a=CMM.convs[id];
    if(d&&d.uid!==m&&!d.r&&CMM.pret&&(d.cree||0)>vu&&cmmNonLu(c)&&!cmmVoit(id))neufs.push(c);
    if(d)CMM.vus[id]=Math.max(vu,d.cree||0);
    // « écrit… » : l'instant où on l'a appris ici (l'horloge de l'autre appareil peut différer de la nôtre)
    var o=cmmAutreDe(c), e=(c.ecrit&&c.ecrit[o])||0, ea=(a&&a.ecrit&&a.ecrit[o])||0;
    if(e&&e!==ea)CMM.ecritVu[id]=Date.now();
    if(!e)delete CMM.ecritVu[id];
  });
  CMM.convs=L;CMM.pret=true;CMM.ko='';
  cmmMaj();
  if(CMM.cid&&L[CMM.cid]&&!CMM.mCid&&cmmVoit(CMM.cid))cmmEcouter(CMM.cid);
  if(CMM.cid&&cmmVoit(CMM.cid))cmmMarquerLu(CMM.cid);
  neufs.forEach(cmmBulle);
}
// L'écoute des messages d'une conversation. Jamais pendant que la conversation se crée (le premier message) : la règle
// de lecture relit la conversation chez Firestore, et une écoute partie avant elle serait refusée pour de bon (bug du
// 19 octobre 2026 : « je vois pas le message envoyé »).
function cmmEcouter(cid){
  if(!cid||!CMM.convs[cid]||CMM.creation[cid])return;
  // déjà à l'écoute, ou une relance prévue : rien ; une écoute arrêtée sur une erreur repart
  if(CMM.mCid===cid&&(CMM.mStop||CMM.mPoll||CMM.mRelance)&&!CMM.mKo)return;
  cmmTaire();
  CMM.mCid=cid;
  cmmBrancher(cid,CMM.mGen);
}
function cmmBrancher(cid,gen){
  CMM.mRelance=0;
  var F=window.fbFns, db=window.fbDb, q;
  try{q=F.query(F.collection(db,'conversations',cid,'messages'),F.orderBy('cree','desc'),F.limit(CMM.mLim))}catch(e){cmmEcouteEchec(cid,gen,e);return}
  var ok=function(s){
    if(CMM.mGen!==gen)return;
    var avant=CMM.mKo||CMM.mEssais;CMM.mKo='';CMM.mEssais=0;CMM.mCode='';
    // une réponse de Firestore lui-même (pas seulement ce que cet appareil a gardé) : de quoi dire qu'un message n'est pas arrivé
    if(!(s&&s.metadata&&s.metadata.fromCache))CMM.mServ=gen;
    cmmMsgsRecevoir(cid,s);
    if(avant&&cid===CMM.cid)cmmFluxMaj(cid,true);
  };
  var ko=function(e){cmmEcouteEchec(cid,gen,e)};
  if(typeof F.onSnapshot==='function'){try{CMM.mStop=F.onSnapshot(q,ok,ko)}catch(e){ko(e)}}
  else{var t=function(){F.getDocs(q).then(ok,ko)};t();CMM.mPoll=setInterval(function(){if(!document.hidden&&CMM.mGen===gen)t()},8000)}
}
// L'écoute a échoué : elle repart d'elle-même, de plus en plus tard (une règle publiée il y a peu se propage, la
// conversation vient d'être créée, le réseau revient) ; après la dernière relance, la conversation le dit (Réessayer).
var CMM_RELANCES=[700,1800,4500,10000,25000];
function cmmEcouteEchec(cid,gen,e){
  if(CMM.mGen!==gen)return;
  var code=(e&&e.code)||'reseau';
  if(CMM.mStop)try{CMM.mStop()}catch(_){}
  CMM.mStop=null;clearInterval(CMM.mPoll);CMM.mPoll=0;clearTimeout(CMM.mRelance);CMM.mRelance=0;
  CMM.mCode=code;
  if(CMM.mEssais<CMM_RELANCES.length){
    var d=CMM_RELANCES[CMM.mEssais++];
    CMM.mRelance=setTimeout(function(){if(CMM.mGen===gen&&CMM.mCid===cid)cmmBrancher(cid,gen)},d);
  }else CMM.mKo=code;
  if(code!=='permission-denied')console.warn('Messages de la conversation :',code);
  if(cid===CMM.cid)cmmFluxMaj(cid,true);
}
function cmmTaire(){
  if(CMM.mStop)try{CMM.mStop()}catch(_){}
  CMM.mStop=null;clearInterval(CMM.mPoll);CMM.mPoll=0;clearTimeout(CMM.mRelance);CMM.mRelance=0;
  CMM.mCid='';CMM.mKo='';CMM.mCode='';CMM.mEssais=0;CMM.mGen++;
}
// « Réessayer » : l'écoute repart de zéro.
function cmmRelancer(){var cid=CMM.cid;if(!cid)return;cmmTaire();cmmEcouter(cid);cmmFluxMaj(cid,true)}
// Deux messages pareils : le même auteur, le même instant, le même texte.
function cmmPareil(L,x){return (L||[]).some(function(y){return y.uid===x.uid&&y.cree===x.cree&&y.texte===x.texte})}
function cmmMsgsRecevoir(cid,snap){
  var L=[];
  snap.forEach(function(d){var x=d.data()||{};
    L.push({id:d.id,uid:String(x.uid||''),texte:String(x.texte||''),cree:Number(x.cree)||0,p:x.p&&typeof x.p==='object'?x.p:null,aime:x.aime&&typeof x.aime==='object'?x.aime:{}})});
  L.sort(function(a,b){return a.cree-b.cree||(a.id<b.id?-1:1)});
  CMM.plus[cid]=L.length>=CMM.mLim;
  // Les messages partis d'ici quittent la file d'attente une fois arrivés et confirmés par Firestore. Encore en route,
  // ils y restent (l'écoute les montre déjà) : si Firestore refuse l'écriture, il les retire de l'écoute, et ils
  // reviennent ici « Non envoyé · Réessayer » au lieu de disparaître.
  CMM.pend[cid]=(CMM.pend[cid]||[]).filter(function(x){return x.echec||x.envoi||!cmmPareil(L,x)});
  CMM.msgs[cid]=L;
  if(cid===CMM.cid)cmmFluxMaj(cid);
  if(cmmVoit(cid))cmmMarquerLu(cid);
}

/* ═══ CE QUI CHANGE À L'ÉCRAN : les pastilles, la boîte, la conversation ouverte ═══ */
function cmmMaj(){
  cmmBadges();
  if(currentView==='commu'&&soc.onglet==='messages'&&document.getElementById('cmm')){cmmSegMaj();cmmListeMaj();cmmFilEtat();cmmFluxMaj(CMM.cid)}
}
function cmmBadges(){
  var n=cmmNonLus();
  if(typeof cmxBadges==='function'&&typeof CMX!=='undefined'&&CMX.on)cmxBadges();
  // Le menu de l'app : le rouge des badges d'Apple à côté de « Communauté ».
  var it=document.querySelector('.sidebar .nav-item[data-view="commu"]');
  if(it){
    var b=it.querySelector(':scope>.cmm-nav-n');
    if(n&&!b){b=document.createElement('b');b.className='cmm-nav-n';it.appendChild(b)}
    if(b){b.hidden=!n;b.innerHTML=n?(n>9?'9+':String(n))+'<span class="cmm-sr"> conversation'+(n>1?'s':'')+' non lue'+(n>1?'s':'')+'</span>':''}
  }
  var mb=document.getElementById('cmx-b-msg');if(mb)mb.classList.toggle('on',currentView==='commu'&&soc.onglet==='messages');
}
// La bulle d'un message reçu (celle des notifications de l'app) ; pas quand la boîte est sous les yeux.
function cmmBulle(c){
  if(typeof notifBulle!=='function'||typeof notifBullesPossibles!=='function'||!notifBullesPossibles())return;
  if(currentView==='commu'&&soc.onglet==='messages')return;
  var o=cmmAutreDe(c), d=c.dernier||{};
  notifBulle({id:'msg-'+c.id+'-'+(d.cree||0),t:'message',uid:o,nom:cmmNom(o,c),ex:d.p&&!d.t?'A envoyé une publication':cmmCoupe(d.t,140),cid:c.id,dem:cmmBoiteDe(c)==='d'});
}

/* ═══ ENTRER, CHOISIR, SORTIR ═══ */
function cmmOuvrir(cid){
  if(cid&&String(cid).split('_').indexOf(cmmMoi())<0)cid='';
  var aller=function(){
    if(soc.onglet!=='messages')CMM.avant=soc.onglet||'fil';
    if(cid){cmmGarderBrouillon();CMM.cid=cid;CMM.boite=CMM.convs[cid]?cmmBoiteDe(CMM.convs[cid]):'p'}
    if(soc.onglet!=='messages'){if(typeof socOnglet==='function')socOnglet('messages');else{soc.onglet='messages';renderCommu()}}
    else renderCommu();
    window.scrollTo(0,0);
    setTimeout(cmmFocusChamp,80);
  };
  if(currentView!=='commu'){switchView('commu');setTimeout(aller,0)}else aller();
}
// Écrire à un trader : sa conversation s'ouvre (elle ne sera créée qu'au premier message).
function cmmAvec(uid){
  var m=cmmMoi();if(!uid||uid===m)return;
  if(typeof spFermer==='function'&&document.querySelector('#sf-prof.on'))spFermer(true);
  cmmOuvrir(cmmCid(m,uid));
}
function cmmChoisir(cid){
  if(cid===CMM.cid&&document.getElementById('cmm-ta')){cmmFocusChamp();return}
  cmmGarderBrouillon();
  cmmEcritSignal(false);
  CMM.cid=cid;
  var c=CMM.convs[cid];if(c)CMM.boite=cmmBoiteDe(c);
  cmmRendre(document.getElementById('soc-host'));
  cmmFocusChamp();
}
// Revenir à la boîte (au téléphone, le bouton ‹ ; Échap) : le focus revient sur la conversation quittée.
function cmmFermer(){
  var cid=CMM.cid;if(!cid)return false;
  cmmGarderBrouillon();cmmEcritSignal(false);
  CMM.cid='';cmmTaire();
  cmmRendre(document.getElementById('soc-host'));
  var b=document.querySelector('#cmm-l .cmm-c[data-cid="'+cid+'"]');if(b)try{b.focus({preventScroll:false})}catch(_){}
  return true;
}
function cmmGarderBrouillon(){var ta=document.getElementById('cmm-ta');if(ta&&CMM.cid){if(ta.value.trim())CMM.brouillons[CMM.cid]=ta.value;else delete CMM.brouillons[CMM.cid]}}
function cmmFocusChamp(){
  if(window.matchMedia&&matchMedia('(pointer:coarse)').matches)return;   // pas de clavier qui surgit au doigt
  var ta=document.getElementById('cmm-ta');if(ta&&ta.offsetParent)try{ta.focus({preventScroll:true})}catch(_){}
}
// Échap dans la rubrique (appelé par plein.js) : la conversation se referme, puis on revient à la rubrique d'avant.
function cmmEchap(champ){
  if(currentView!=='commu'||soc.onglet!=='messages')return false;
  // Dans un champ : le premier Échap le quitte (la saisie reste), le suivant referme la conversation.
  if(champ){var a=document.activeElement;if(a&&a.closest&&a.closest('#cmm')){a.blur();var f=document.getElementById('cmm-flux');if(f)try{f.focus({preventScroll:true})}catch(_){}return true}return false}
  if(CMM.cid){cmmFermer();return true}
  var v=CMM.avant&&CMM.avant!=='messages'?CMM.avant:'fil';
  if(typeof socOnglet==='function')socOnglet(v);else{soc.onglet=v;renderCommu()}
  return true;
}

/* ═══ LA RUBRIQUE ═══
   Sur un grand écran, la boîte à gauche et la conversation à droite (deux plaques de verre à la hauteur de l'écran) ;
   au téléphone, la boîte, puis la conversation par-dessus (le bouton ‹ revient), sans la barre d'onglets. La charpente
   ne se redessine jamais d'elle-même : le champ garde ce qui est tapé et sa place. */
function cmmRendre(host){
  if(!host)return;
  var w=document.getElementById('cmm');
  if(!w||!host.contains(w)){
    host.innerHTML='<div class="cmm" id="cmm" data-casse="non" data-lx="non">'
      +'<aside class="cmm-boite" id="cmm-boite" aria-label="Tes conversations"></aside>'
      +'<section class="cmm-fil" id="cmm-fil" aria-label="Conversation"></section></div>';
    w=document.getElementById('cmm');
    CMM.fluxSig='';
    if(!cmCalme()){w.classList.add('cmm-entree');clearTimeout(CMM.tE);CMM.tE=setTimeout(function(){var x=document.getElementById('cmm');if(x)x.classList.remove('cmm-entree')},1200)}
  }
  if(!CMM.on&&currentUser&&CMM.ko!=='regle')cmmDemarrer();
  w.classList.toggle('fil-ouvert',!!CMM.cid);
  cmmEtatPage();
  cmmBoiteRendre();
  cmmFilRendre();
  cmmTaille();
  cmmBadges();
}
function cmmEtatPage(){
  var on=currentView==='commu'&&soc.onglet==='messages';
  document.documentElement.classList.toggle('cmm-rub',on);
  document.documentElement.classList.toggle('cmm-conv',on&&!!CMM.cid);
}
// La place de la conversation au téléphone (par-dessus la page, sous la barre) et le clavier qui la réduit.
function cmmTaille(){
  var w=document.getElementById('cmm');if(!w)return;
  var bar=document.getElementById('cmx-barre'), on=typeof CMX!=='undefined'&&CMX.on&&bar;
  var haut=on?Math.round(bar.getBoundingClientRect().bottom):0, vv=window.visualViewport;
  var H=vv?vv.height:window.innerHeight, dy=vv?vv.offsetTop:0;
  w.style.setProperty('--cmm-top',Math.max(0,haut)+'px');
  w.style.setProperty('--cmm-vh',Math.round(H-Math.max(0,haut))+'px');
  w.style.setProperty('--cmm-dy',Math.round(dy)+'px');
}
(function(){
  var t=0, f=function(){cancelAnimationFrame(t);t=requestAnimationFrame(function(){if(document.getElementById('cmm'))cmmTaille()})};
  window.addEventListener('resize',f);
  if(window.visualViewport){visualViewport.addEventListener('resize',f);visualViewport.addEventListener('scroll',f)}
})();

/* ── La boîte ── */
function cmmBoiteRendre(){
  var z=document.getElementById('cmm-boite');if(!z)return;
  if(!z.firstChild){
    z.innerHTML='<header class="cmm-b-h"><h2 class="cmm-b-t">Messages</h2>'
        +'<button type="button" class="cmm-rond" id="cmm-nouveau" onclick="cmmNouveau()" aria-label="Nouveau message" data-tip="Nouveau message">'+cmI('nouveau')+'</button></header>'
      +'<label class="cmm-q">'+cmI('loupe')+'<input type="search" id="cmm-q" placeholder="Rechercher" aria-label="Rechercher dans tes conversations" autocomplete="off" spellcheck="false" oninput="cmmChercher(this.value)"/></label>'
      +'<nav class="cm-rail cmm-seg" id="cmm-seg" role="tablist" aria-label="Ta boîte"><i class="cm-pil" aria-hidden="true"></i>'
        +'<button type="button" role="tab" data-b="p" onclick="cmmBoite(\'p\')">Principal</button>'
        +'<button type="button" role="tab" data-b="d" onclick="cmmBoite(\'d\')">Demandes<em class="cmm-seg-n" hidden></em></button></nav>'
      +'<div class="cmm-l" id="cmm-l" role="list" aria-label="Conversations"></div>';
    var l=z.querySelector('#cmm-l');
    l.addEventListener('keydown',cmmListeTouche);
  }
  cmmSegMaj();cmmListeMaj();
}
function cmmSegMaj(){
  var g=document.getElementById('cmm-seg');if(!g)return;
  var nd=cmmListe('d').length, nl=cmmListe('d').filter(cmmNonLu).length;
  g.querySelectorAll('button[data-b]').forEach(function(b){
    var on=b.dataset.b===CMM.boite;b.classList.toggle('on',on);b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1;
  });
  var em=g.querySelector('.cmm-seg-n');if(em){em.hidden=!nd;em.textContent=nd||'';em.classList.toggle('nl',!!nl)}
  var bd=g.querySelector('button[data-b="d"]');if(bd)bd.setAttribute('aria-label','Demandes'+(nd?', '+nd+(nl?' dont '+nl+' non lue'+(nl>1?'s':''):''):''));
  if(typeof cmPil==='function')cmPil(g,'cmm');
}
function cmmBoite(b){if(CMM.boite===b)return;CMM.boite=b;cmmSegMaj();cmmListeMaj(true)}
function cmmChercher(v){CMM.q=String(v||'');cmmListeMaj(true)}
function cmmListeMaj(neuf){
  var z=document.getElementById('cmm-l');if(!z)return;
  var h='';
  if(CMM.ko==='regle')h=cmmVideHTML('cadenas','La messagerie n’est pas encore ouverte',
      'Elle s’ouvrira dès que sa règle sera en place.'+(typeof adminAutorise==='function'&&adminAutorise()?' Règle Firestore « conversations » à publier dans la console Firebase.':''),
      '<button type="button" class="cmm-cap" onclick="CMM.ko=\'\';cmmDemarrer();cmmMaj()">Réessayer</button>');
  else if(!CMM.pret)h=cmmSqueletteHTML();
  else{
    var q=cmmSans(CMM.q.trim()), L=cmmListe(q?'':CMM.boite);
    if(q)L=L.filter(function(c){var o=cmmAutreDe(c);return cmmSans(cmmNom(o,c)).indexOf(q)>=0||cmmSans((c.dernier||{}).t).indexOf(q)>=0});
    // La conversation qu'on commence (pas encore créée) : en tête, « Nouveau message », comme Instagram.
    var nv=CMM.cid&&!CMM.convs[CMM.cid]&&!q?cmmLigneNouvelleHTML(CMM.cid):'';
    if(L.length||nv)h=nv+L.map(cmmLigneHTML).join('');
    else if(q)h=cmmVideHTML('loupe','Aucune conversation ne correspond','Cherche un autre pseudo, ou écris à un nouveau trader.',
      '<button type="button" class="cmm-cap" onclick="cmmNouveau()">'+cmI('nouveau')+'Nouveau message</button>');
    else if(CMM.boite==='d')h=cmmVideHTML('bulle','Aucune demande','Les messages des traders que tu ne suis pas arrivent ici : tu choisis de les accepter.','');
    else h=cmmVideHTML('avion','Ta boîte est vide','Écris à un trader : une question sur une séance, un setup, un payout.',
      '<button type="button" class="cmm-cap" onclick="cmmNouveau()">'+cmI('nouveau')+'Nouveau message</button>');
  }
  if(z.dataset.sig===h)return;
  var f=document.activeElement&&z.contains(document.activeElement)?document.activeElement.getAttribute('data-cid'):null;
  z.dataset.sig=h;z.innerHTML=h;
  if(neuf&&!cmCalme()){z.classList.remove('cmm-l-in');void z.offsetWidth;z.classList.add('cmm-l-in')}
  if(f){var e=z.querySelector('.cmm-c[data-cid="'+f+'"]');if(e)try{e.focus({preventScroll:true})}catch(_){}}
}
function cmmLigneHTML(c){
  var o=cmmAutreDe(c), nom=cmmNom(o,c), d=c.dernier||{}, nl=cmmNonLu(c), on=c.id===CMM.cid, ec=cmmEcrit(c), bl=cmmBloqueParMoi(c);
  var ex=ec?'écrit…':bl?'Bloqué':cmmExtraitDe(c), q=cmmQuand(d.cree);
  return '<div class="cmm-c-w" role="listitem"><button type="button" class="cmm-c'+(nl?' nl':'')+(on?' on':'')+(ec?' ec':'')+'" data-cid="'+esc(c.id)+'" onclick="cmmChoisir(\''+esc(c.id)+'\')"'+(on?' aria-current="true"':'')+'>'
    +'<span class="cmm-c-av'+(cmmLive(o)?' live':'')+'">'+cmAv(o,nom,'m',false)+'</span>'
    +'<span class="cmm-c-t"><b>'+esc(nom)+'</b><span class="cmm-c-ex"><span class="cmm-c-x">'+esc(ex)+'</span>'+(q&&!ec?'<span class="cmm-c-q"> · '+esc(q)+'</span>':'')+'</span></span>'
    +(nl?'<i class="cmm-pt" aria-hidden="true"></i><span class="cmm-sr">, non lu</span>':'')
    +'</button></div>';
}
function cmmLigneNouvelleHTML(cid){
  var o=cmmAutreDuCid(cid), nom=cmmNom(o,null);
  return '<div class="cmm-c-w" role="listitem"><button type="button" class="cmm-c on nv" data-cid="'+esc(cid)+'" onclick="cmmChoisir(\''+esc(cid)+'\')" aria-current="true">'
    +'<span class="cmm-c-av">'+cmAv(o,nom,'m',false)+'</span>'
    +'<span class="cmm-c-t"><b>'+esc(nom)+'</b><span class="cmm-c-ex"><span class="cmm-c-x">Nouveau message</span></span></span></button></div>';
}
function cmmVideHTML(ic,t,p,act){
  return '<div class="cmm-vide"><span class="cmm-vide-i" aria-hidden="true">'+cmI(ic)+'</span><b>'+t+'</b><span>'+p+'</span>'+(act||'')+'</div>';
}
function cmmSqueletteHTML(){
  var x='';for(var i=0;i<6;i++)x+='<div class="cmm-sq" aria-hidden="true"><i></i><span><b style="width:'+(38+(i*17)%40)+'%"></b><em style="width:'+(55+(i*23)%35)+'%"></em></span></div>';
  return x+'<span class="cmm-sr">Chargement de tes conversations</span>';
}
// ↑ ↓ d'une conversation à l'autre dans la boîte, Début et Fin.
function cmmListeTouche(e){
  if(!/^(ArrowDown|ArrowUp|Home|End)$/.test(e.key))return;
  var L=[].slice.call(document.querySelectorAll('#cmm-l .cmm-c')), i=L.indexOf(document.activeElement);
  if(!L.length)return;
  e.preventDefault();
  var j=e.key==='Home'?0:e.key==='End'?L.length-1:i<0?0:Math.max(0,Math.min(L.length-1,i+(e.key==='ArrowDown'?1:-1)));
  L[j].focus();
}

/* ── La conversation ── */
function cmmFilRendre(){
  var z=document.getElementById('cmm-fil');if(!z)return;
  var cid=CMM.cid;
  if(!cid){if(z.dataset.cid!=='-'){z.dataset.cid='-';z.innerHTML=cmmAccueilHTML()}cmmTaire();return}
  if(z.dataset.cid!==cid){
    var o=cmmAutreDuCid(cid), nom=cmmNom(o,CMM.convs[cid]);
    z.dataset.cid=cid;
    z.innerHTML='<header class="cmm-f-h" id="cmm-f-h"></header>'
      +'<div class="cmm-flux" id="cmm-flux" role="log" aria-live="polite" aria-relevant="additions" tabindex="-1" aria-label="Messages avec '+esc(nom)+'"></div>'
      +'<button type="button" class="cmm-neuf" id="cmm-neuf" hidden onclick="cmmEnBas(true)">'+cmI('bas')+'Nouveau message</button>'
      +'<div class="cmm-bas" id="cmm-bas"></div>';
    CMM.fluxSig='';
    var f=z.querySelector('#cmm-flux');
    f.addEventListener('scroll',function(){if(f.scrollHeight-f.scrollTop-f.clientHeight<60){var n=document.getElementById('cmm-neuf');if(n)n.hidden=true}},{passive:true});
    // Au doigt : toucher une bulle montre son heure et ses gestes (le like, retirer le sien) ; le double toucher la like.
    f.addEventListener('click',function(e){
      if(!(window.matchMedia&&matchMedia('(pointer:coarse)').matches))return;
      var b=e.target&&e.target.closest&&e.target.closest('.cmm-bulle');if(!b||e.target.closest('a'))return;
      var m=b.closest('.cmm-m'),on=!m.classList.contains('act');
      f.querySelectorAll('.cmm-m.act').forEach(function(x){x.classList.remove('act')});
      if(on)m.classList.add('act');
    });
    if(!cmCalme()){z.classList.remove('cmm-f-in');void z.offsetWidth;z.classList.add('cmm-f-in')}
    cmmEcouter(cid);
    if(!CMM.convs[cid])CMM.msgs[cid]=CMM.msgs[cid]||[];
  }
  cmmFilEtat();
  cmmFluxMaj(cid,true);
  cmmMarquerLu(cid);
}
function cmmAccueilHTML(){
  return '<div class="cmm-acc"><span class="cmm-acc-i" aria-hidden="true">'+cmI('avion')+'</span>'
    +'<h3>Tes messages</h3><p>Échange en privé avec les traders de la communauté : une séance, un setup, un payout. Envoie aussi une publication du Fil d’un clic sur son avion.</p>'
    +(CMM.ko==='regle'?'':'<button type="button" class="cmm-go" onclick="cmmNouveau()">'+cmI('nouveau')+'Envoyer un message</button>')+'</div>';
}
// Le haut de la conversation et ce qui est en bas (le champ, une demande à accepter, un blocage) : suivent la conversation.
function cmmFilEtat(){
  var cid=CMM.cid, hd=document.getElementById('cmm-f-h'), bas=document.getElementById('cmm-bas');
  if(!cid||!hd||!bas)return;
  var c=CMM.convs[cid], o=cmmAutreDuCid(cid), nom=cmmNom(o,c), ec=c&&cmmEcrit(c), bl=cmmBloqueParMoi(c);
  var sous=ec?'<span class="cmm-ec-t">écrit…</span>':esc(cmmRelation(o));
  var hh='<button type="button" class="cmm-rond cmm-ret" onclick="cmmFermer()" aria-label="Retour aux conversations">'+cmI('gauche')+'</button>'
    +'<button type="button" class="cmm-f-qui" onclick="sfProfil(\''+esc(o)+'\')" aria-label="Voir le profil de '+esc(nom)+'">'
      +'<span class="cmm-f-av'+(cmmLive(o)?' live':'')+'">'+cmAv(o,nom,'m',false)+'</span><span class="cmm-f-n"><b>'+esc(nom)+'</b><em>'+sous+'</em></span></button>'
    +'<span class="cmm-sp"></span>'
    +'<div class="cm-menu cmm-menu"><button type="button" class="cmm-rond cm-menu-b" aria-label="Options de la conversation" aria-haspopup="menu" aria-expanded="false" onclick="cmMenu(this)">'+cmI('points')+'</button>'
      +'<div class="cm-menu-l" role="menu">'
        +'<button type="button" role="menuitem" onclick="cmMenusFermer();sfProfil(\''+esc(o)+'\')">'+cmI('profil')+'Voir le profil</button>'
        +(c?'<button type="button" role="menuitem" onclick="cmMenusFermer();cmmMasquer(\''+esc(cid)+'\')">'+cmI('masquer')+'Masquer la conversation</button>'
          +'<button type="button" role="menuitem" class="cm-danger" onclick="cmMenusFermer();cmmBloquer(\''+esc(cid)+'\','+(bl?'false':'true')+')">'+cmI('bloquer')+(bl?'Débloquer ':'Bloquer ')+esc(nom)+'</button>':'')
      +'</div></div>';
  if(hd.dataset.sig!==hh){
    var menuOuvert=!!hd.querySelector('.cm-menu.on');
    if(!menuOuvert){hd.dataset.sig=hh;hd.innerHTML=hh}
  }
  var k=cmmBasEtat(c), avant=bas.dataset.k;
  if(avant!==k){bas.dataset.k=k;bas.innerHTML=cmmBasHTML(k,c,o,nom);cmmChampPret()}
}
function cmmBasEtat(c){
  if(CMM.ko==='regle')return 'regle';
  if(!cmmMonNom())return 'pseudo';
  if(c&&cmmBloqueParMoi(c))return 'bloque';
  if(c&&cmmBloqueMoi(c))return 'bloquee';
  if(c&&cmmBoiteDe(c)==='d'&&c.dernier&&c.dernier.uid!==cmmMoi())return 'demande';
  return 'champ';
}
function cmmBasHTML(k,c,o,nom){
  if(k==='regle')return '<p class="cmm-note">'+cmI('cadenas')+'La messagerie n’est pas encore ouverte.</p>';
  if(k==='pseudo')return '<div class="cmm-note">'+cmI('profil')+'<span>Choisis ton pseudo pour écrire aux traders.</span>'
    +'<button type="button" class="cmm-cap" onclick="socOnglet(\'classement\');setTimeout(function(){if(typeof cmPresBascule===\'function\')cmPresBascule(true)},60)">Choisir mon pseudo</button></div>';
  if(k==='bloque')return '<div class="cmm-note">'+cmI('bloquer')+'<span>Tu as bloqué <b>'+esc(nom)+'</b> : tu ne reçois plus ses messages.</span>'
    +'<button type="button" class="cmm-cap" onclick="cmmBloquer(\''+esc(c.id)+'\',false)">Débloquer</button></div>';
  if(k==='bloquee')return '<p class="cmm-note">'+cmI('bloquer')+'Tu ne peux plus répondre à cette conversation.</p>';
  if(k==='demande')return '<div class="cmm-dem"><p><b>'+esc(nom)+'</b> veut t’envoyer un message.</p>'
    +'<span>Tant que tu n’acceptes pas, '+esc(nom)+' ne sait pas que tu l’as lu.</span>'
    +'<div class="cmm-dem-b"><button type="button" class="cmm-cap danger" onclick="cmmBloquer(\''+esc(c.id)+'\',true)">Bloquer</button>'
      +'<button type="button" class="cmm-cap" onclick="cmmMasquer(\''+esc(c.id)+'\',true)">Supprimer</button>'
      +'<button type="button" class="cmm-cap or" onclick="cmmAccepter(\''+esc(c.id)+'\')">Accepter</button></div></div>';
  return '<div class="cmm-compo"><div class="cmm-champ">'
      +'<textarea id="cmm-ta" rows="1" maxlength="1000" placeholder="Message…" aria-label="Écris un message à '+esc(nom)+'" oninput="cmmSaisie(this)" onkeydown="cmmTouche(event)" onblur="cmmEcritSignal(false)"></textarea>'
      +'<button type="button" class="cmm-env" id="cmm-env" onclick="cmmEnvoyerChamp()" aria-label="Envoyer" data-tip="Envoyer · Entrée" disabled>'+cmI('envoyer')+'</button>'
    +'</div><span class="cmm-cpt" id="cmm-cpt" hidden></span></div>';
}
function cmmChampPret(){
  var ta=document.getElementById('cmm-ta');if(!ta)return;
  var v=CMM.brouillons[CMM.cid]||'';
  if(ta.value!==v)ta.value=v;
  cmmSaisie(ta,true);
}
// « écrit… » : appris il y a moins de 6 secondes, et pas déjà suivi d'un message de lui.
function cmmEcrit(c){
  if(!c)return false;
  var o=cmmAutreDe(c), e=(c.ecrit&&c.ecrit[o])||0, t=CMM.ecritVu[c.id]||0;
  if(!e||!t||Date.now()-t>6000)return false;
  if(c.dernier&&c.dernier.uid===o&&(c.dernier.cree||0)>=e)return false;
  clearTimeout(CMM.tEcrit);CMM.tEcrit=setTimeout(function(){cmmMaj()},6100-(Date.now()-t));
  return true;
}

/* ── Le fil des messages ── */
function cmmFluxMaj(cid,force){
  var f=document.getElementById('cmm-flux');if(!f||!cid||cid!==CMM.cid)return;
  var bas=f.scrollHeight-f.scrollTop-f.clientHeight<90, premier=!f.dataset.ok, avantN=f.querySelectorAll('.cmm-m.lui').length;
  var h=cmmFluxHTML(cid);
  if(h===CMM.fluxSig&&!force)return;
  if(h===CMM.fluxSig&&f.dataset.ok)return;
  CMM.fluxSig=h;
  var a=document.activeElement, foc=a&&f.contains(a)?a.getAttribute('data-f'):null;
  var garder=CMM.garderBas;CMM.garderBas=null;
  f.innerHTML=h;f.dataset.ok='1';
  if(garder!=null)f.scrollTop=f.scrollHeight-f.clientHeight-garder;
  else if(premier||bas)f.scrollTop=f.scrollHeight;
  else if(f.querySelectorAll('.cmm-m.lui').length>avantN){var n=document.getElementById('cmm-neuf');if(n)n.hidden=false}
  if(foc){var e=f.querySelector('[data-f="'+foc+'"]');if(e)try{e.focus({preventScroll:true})}catch(_){}}
  cmmImages(f);
}
function cmmEnBas(doux){var f=document.getElementById('cmm-flux');if(f)f.scrollTo({top:f.scrollHeight,behavior:doux&&!cmCalme()?'smooth':'auto'});var n=document.getElementById('cmm-neuf');if(n)n.hidden=true}
function cmmFluxHTML(cid){
  var m=cmmMoi(), c=CMM.convs[cid], o=cmmAutreDuCid(cid), nom=cmmNom(o,c), masq=(c&&c.masque&&c.masque[m])||0;
  // ce que l'écoute a reçu (un message encore en route garde son « Envoi… »), puis la file qu'elle n'a pas encore
  var M=CMM.msgs[cid]||[], P=CMM.pend[cid]||[];
  var L=M.map(function(y){var x=y.uid===m&&P.filter(function(z){return z.envoi&&z.cree===y.cree&&z.texte===y.texte})[0];return x?Object.assign({},y,{envoi:true}):y})
    .concat(P.filter(function(x){return !cmmPareil(M,x)})).filter(function(x){return x.cree>masq});
  var perdu=cmmPerdu(cid,c,L,masq);if(perdu)L.push(perdu);
  L.sort(function(a,b){return a.cree-b.cree});
  var R=CMM.rendus[cid], init=!R; if(!R)R=CMM.rendus[cid]={};
  var h=CMM.plus[cid]?'<button type="button" class="cmm-plus" data-f="plus" onclick="cmmPlus()">Voir les messages plus anciens</button>':cmmDebutHTML(o,nom,c);
  var mesM=function(a,b){return a&&b&&a.uid===b.uid&&b.cree-a.cree<180000&&cmIso(a.cree)===cmIso(b.cree)&&!a.p&&!b.p};
  var prevJ='', prev=null, dernierMoi=null;
  L.forEach(function(x,i){
    var j=cmIso(x.cree);
    if(j!==prevJ){h+='<div class="cmm-jour" role="separator"><span>'+esc(cmmJourTxt(j))+'</span></div>';prevJ=j;prev=null}
    else if(prev&&x.cree-prev.cree>1800000){h+='<div class="cmm-jour h" role="separator"><span>'+cmmHM(x.cree)+'</span></div>';prev=null}
    var suiv=L[i+1], cle=x.uid+':'+x.cree, neuf=!init&&!R[cle];
    R[cle]=1;
    h+=cmmMsgHTML(x,{moi:x.uid===m,deb:!mesM(prev,x),fin:!mesM(x,suiv),nom:nom,o:o,neuf:neuf});
    if(x.uid===m)dernierMoi=x;
    prev=x;
  });
  // Sous ton dernier message, s'il est le dernier de la conversation : « Envoi… », « Envoyé », « Vu ».
  var der=L[L.length-1];
  if(der&&der===dernierMoi){
    var st=der.echec?'':der.envoi?'Envoi…':c&&c.lu&&(c.lu[o]||0)>=der.cree&&cmmBoiteVuPermis(c)?'Vu':'Envoyé';
    if(st)h+='<div class="cmm-st'+(st==='Vu'?' vu':'')+'">'+st+'</div>';
  }
  h+=cmmAlerteHTML();
  if(c&&cmmEcrit(c))h+='<div class="cmm-m lui deb fin ecrit" aria-hidden="true"><span class="cmm-m-av">'+cmAv(o,nom,'s',false)+'</span><div class="cmm-m-c"><div class="cmm-bulle cmm-dots"><i></i><i></i><i></i></div></div></div>'
    +'<span class="cmm-sr">'+esc(nom)+' écrit…</span>';
  return h;
}
// Les messages ne se lisent pas (encore) : un bandeau sous le fil, les messages déjà là restent ; rien pendant la
// première relance (la conversation qui vient d'être créée), puis « Nouvel essai… », puis Réessayer.
function cmmAlerteHTML(){
  if(!(CMM.mKo||CMM.mEssais>=2))return '';
  var refus=(CMM.mKo||CMM.mCode)==='permission-denied', fin=!!CMM.mKo;
  return '<div class="cmm-alerte" role="status">'+cmI(refus?'cadenas':'bulle')
    +'<span><b>'+(refus?'Ces messages ne se lisent pas pour l’instant':'Les messages ne se chargent pas')+'</b>'
    +'<em>'+(fin?(refus?'Firestore refuse leur lecture. Une règle publiée il y a peu met quelques minutes à s’appliquer partout.':'Vérifie ta connexion.'):'Nouvel essai en cours…')+'</em></span>'
    +(fin?'<button type="button" class="cmm-cap" data-f="relancer" onclick="cmmRelancer()">Réessayer</button>':'')+'</div>';
}
// Ton dernier message que la boîte annonce mais que Firestore n'a pas (refusé, ou parti d'un appareil fermé trop tôt) :
// il revient « Pas arrivé · Renvoyer ». Seulement d'après une réponse de Firestore lui-même, jamais pendant un envoi,
// et seulement s'il manque depuis 6 secondes (un autre appareil reçoit la conversation un instant avant le message).
var CMM_PERDU_MS=6000;
function cmmPerdu(cid,c,L,masq){
  var m=cmmMoi(), d=c&&c.dernier;
  if(!d||d.uid!==m||d.r||d.p||!d.t||CMM.mCid!==cid||CMM.mServ!==CMM.mGen||CMM.mKo||CMM.mEssais){delete CMM.perdus[cid];return null}
  var cr=Number(d.cree)||0;
  if(!cr||cr<=masq||CMM.retires[cid+':'+cr]||L.some(function(x){return x.cree>=cr})){delete CMM.perdus[cid];return null}
  var P=CMM.perdus[cid];
  if(!P||P.cree!==cr)P=CMM.perdus[cid]={cree:cr,t:Date.now()};
  var reste=CMM_PERDU_MS-(Date.now()-P.t);
  if(reste>0){clearTimeout(CMM.tPerdu);CMM.tPerdu=setTimeout(function(){if(CMM.cid===cid)cmmFluxMaj(cid,true)},reste+60);return null}
  return {id:'perdu-'+cr,uid:m,texte:String(d.t),cree:cr,p:null,aime:{},echec:true,perdu:true};
}
// Renvoyer un message perdu : tel quel ; coupé dans la boîte (140 caractères), son début revient dans le champ.
function cmmRenvoyer(cree){
  var cid=CMM.cid, c=CMM.convs[cid], d=c&&c.dernier;if(!d||Number(d.cree)!==Number(cree))return;
  var t=String(d.t||'');if(!t)return;
  if(/…$/.test(t)&&t.length>=120){
    var ta=document.getElementById('cmm-ta');
    if(ta){ta.value=t.replace(/…$/,'');cmmSaisie(ta,true);try{ta.focus({preventScroll:true});ta.setSelectionRange(ta.value.length,ta.value.length)}catch(_){}}
    return;
  }
  delete CMM.perdus[cid];
  cmmEnvoyer(cid,t,null);
}
// « Vu » : seulement quand l'autre a accepté la conversation (une demande ne dit pas qu'elle a été lue).
function cmmBoiteVuPermis(c){var o=cmmAutreDe(c);return !!((c.ok&&c.ok[o])||((c.lu&&c.lu[o])&&cmmSuisPar(c)))}
function cmmSuisPar(c){return cmmMeSuit(cmmAutreDe(c))}
function cmmDebutHTML(o,nom,c){
  var pu=typeof spPublic==='function'?spPublic(o)||{}:{}, sous=[pu.ville,(pu.tags||[]).slice(0,2).join(' · ')].filter(Boolean).join(' · ');
  return '<div class="cmm-deb"><span class="cmm-deb-av'+(cmmLive(o)?' live':'')+'">'+cmAv(o,nom,'xl',false)+'</span><b>'+esc(nom)+'</b>'
    +(sous?'<em>'+esc(sous)+'</em>':'')+'<span>'+esc(cmmRelation(o))+'</span>'
    +'<button type="button" class="cmm-cap" data-f="profil" onclick="sfProfil(\''+esc(o)+'\')">Voir le profil</button></div>';
}
function cmmMsgHTML(x,o){
  var aime=Object.keys(x.aime||{}).filter(function(k){return x.aime[k]}), moiAime=aime.indexOf(cmmMoi())>=0, em=!x.p&&cmmEmojis(x.texte);
  var cls='cmm-m '+(o.moi?'moi':'lui')+(o.deb?' deb':'')+(o.fin?' fin':'')+(x.envoi?' envoi':'')+(x.echec?' echec':'')+(o.neuf?' neuf':'')+(em?' emoji':'')+(aime.length?' aime':'');
  var id=esc(x.id), corps='';
  if(x.p)corps+=cmmPostCarteHTML(x.p);
  if(x.texte)corps+='<div class="cmm-bulle" ondblclick="cmmAimerDbl(event,\''+id+'\')">'+cmmTexteHTML(x.texte)+'</div>';
  var qui=(o.moi?'Toi':o.nom)+', '+cmmHM(x.cree)+(aime.length?', liké par '+aime.map(function(u){return u===cmmMoi()?'toi':o.nom}).join(' et '):'');
  return '<div class="'+cls+'" data-mid="'+id+'">'
    +(o.moi?'':'<span class="cmm-m-av">'+(o.fin?cmAv(o.o,o.nom,'s',false):'')+'</span>')
    +'<div class="cmm-m-c"><span class="cmm-sr">'+esc(qui)+' : </span>'+corps
      +(aime.length?'<span class="cmm-m-coeur" aria-hidden="true">'+cmI('coeur')+(aime.length>1?'<em>2</em>':'')+'</span>':'')
      +(x.perdu?'<button type="button" class="cmm-reessai" data-f="re-'+id+'" onclick="cmmRenvoyer('+Number(x.cree)+')" data-tip="Firestore n’a pas ce message : il n’est pas arrivé chez '+esc(o.nom)+'.">Pas arrivé · Renvoyer<span class="cmm-sr"> : Firestore n’a pas ce message, il n’est pas arrivé chez '+esc(o.nom)+'</span></button>'
        :x.echec?'<button type="button" class="cmm-reessai" data-f="re-'+id+'" onclick="cmmReessayer(\''+id+'\')" data-tip="'+esc(cmmRaison(x.err))+'">Non envoyé · Réessayer<span class="cmm-sr"> : '+esc(cmmRaison(x.err))+'</span></button>':'')
    +'</div>'
    +(x.envoi||x.echec?'':'<span class="cmm-m-act"><time class="cmm-m-h">'+cmmHM(x.cree)+'</time>'
      +'<button type="button" class="cmm-m-b'+(moiAime?' on':'')+'" data-f="c-'+id+'" onclick="cmmAimer(\''+id+'\')" aria-pressed="'+moiAime+'" aria-label="'+(moiAime?'Retirer ton like':'Liker ce message')+'">'+cmI('coeur')+'</button>'
      +(o.moi?'<button type="button" class="cmm-m-b" data-f="r-'+id+'" onclick="cmmRetirer(\''+id+'\')" aria-label="Retirer ce message">'+cmI('poubelle')+'</button>':'')
    +'</span>')
    +'</div>';
}
// Pourquoi un message n'est pas parti (la bulle de « Non envoyé »).
function cmmRaison(code){
  if(code==='permission-denied')return 'Firestore a refusé ce message. Une règle publiée il y a peu met quelques minutes à s’appliquer : réessaie dans un instant.';
  if(code==='unavailable'||code==='deadline-exceeded')return 'Le réseau n’a pas répondu.';
  return 'Le message n’est pas parti'+(code?' ('+code+')':'')+'.';
}
// Une publication envoyée : une petite carte (l'auteur, l'image ou la courbe, le début du texte) ; un clic l'ouvre en grand.
function cmmPostCarteHTML(p){
  var pid=String(p.pid||''), au=String(p.uid||''), ps=String(p.ps||'')||cmmNom(au,null), cat=CM_CATS&&CM_CATS[p.cat]?CM_CATS[p.cat]:null;
  return '<button type="button" class="cmm-pc" data-f="p-'+esc(pid)+'" onclick="cmmPostVoir(\''+esc(pid)+'\')" aria-label="Publication de '+esc(ps)+' : l’ouvrir">'
    +'<span class="cmm-pc-h">'+cmAv(au,ps,'xs',false)+'<b>'+esc(ps)+'</b>'+(cat?'<em>'+cmI(cat.ic)+esc(cat.l)+'</em>':'')+'</span>'
    +cmmVignetteHTML(p)
    +(p.ex?'<span class="cmm-pc-t">'+esc(p.ex)+'</span>':'')
    +'</button>';
}
function cmmVignetteHTML(p){
  var pid=String(p.pid||''), post=typeof socPost==='function'?socPost(pid):null;
  if(p.img||(post&&post.img))return '<span class="cmm-pc-v"><img alt="" data-cmm-pid="'+esc(pid)+'"/></span>';
  var s=post&&typeof sfPayload==='function'?sfPayload(post):null, pts=s&&s.pts&&s.pts.length>1?s.pts:null;
  if(pts){
    var mn=Math.min.apply(null,pts),mx=Math.max.apply(null,pts),rg=mx-mn||1,W=240,H=90;
    var d=pts.map(function(v,i){return (i?'L':'M')+(4+i/(pts.length-1)*(W-8)).toFixed(1)+' '+(H-8-(v-mn)/rg*(H-16)).toFixed(1)}).join(' ');
    return '<span class="cmm-pc-v courbe"><svg viewBox="0 0 240 90" preserveAspectRatio="none" aria-hidden="true"><path class="'+(pts[pts.length-1]>=0?'pos':'neg')+'" d="'+d+'"/></svg></span>';
  }
  return '';
}
function cmmImages(z){
  z.querySelectorAll('img[data-cmm-pid]').forEach(async function(el){
    var pid=el.getAttribute('data-cmm-pid');if(el.dataset.ok)return;el.dataset.ok='1';
    try{
      if(typeof socImgCache!=='undefined'&&socImgCache[pid]===undefined){
        var F=window.fbFns,s=await F.getDoc(F.doc(window.fbDb,'postImg',pid)),x=s.exists()?String(s.data().data||''):'';
        socImgCache[pid]=x.indexOf('data:image/')===0?x:'';
      }
      if(typeof socImgCache!=='undefined'&&socImgCache[pid]){el.src=socImgCache[pid];el.addEventListener('load',function(){el.classList.add('ok')},{once:true})}
      else if(el.parentNode)el.parentNode.remove();
    }catch(_){if(el.parentNode)el.parentNode.remove()}
  });
}
function cmmPostVoir(pid){if(typeof cmPostOuvrir==='function')cmPostOuvrir(pid)}
function cmmPlus(){
  var f=document.getElementById('cmm-flux');if(f)CMM.garderBas=f.scrollHeight-f.scrollTop-f.clientHeight;
  CMM.mLim+=60;var cid=CMM.cid;cmmTaire();cmmEcouter(cid);
}

/* ═══ ÉCRIRE ═══ */
function cmmSaisie(ta,sansSignal){
  // Le champ grandit avec le texte (cinq lignes au plus) ; collé en bas, le fil y reste.
  var f=document.getElementById('cmm-flux'), bas=f&&f.scrollHeight-f.scrollTop-f.clientHeight<40;
  ta.style.height='auto';ta.style.height=Math.min(ta.scrollHeight,152)+'px';
  if(bas)f.scrollTop=f.scrollHeight;
  ta.classList.toggle('long',ta.scrollHeight>152);
  var v=ta.value, plein=!!v.trim(), b=document.getElementById('cmm-env');
  if(b){b.disabled=!plein;b.classList.toggle('pret',plein)}
  var cpt=document.getElementById('cmm-cpt');if(cpt){var r=1000-v.length;cpt.hidden=r>150;cpt.textContent=r+' caractère'+(r>1?'s':'')}
  if(CMM.cid){if(plein)CMM.brouillons[CMM.cid]=v;else delete CMM.brouillons[CMM.cid]}
  if(!sansSignal)cmmEcritSignal(plein);
}
// Entrée envoie (à la souris et au clavier) ; Maj + Entrée passe à la ligne ; au doigt, Entrée passe à la ligne.
function cmmTouche(e){
  if(e.key!=='Enter'||e.isComposing)return;
  var doigt=window.matchMedia&&matchMedia('(pointer:coarse)').matches;
  if(e.metaKey||e.ctrlKey||(!e.shiftKey&&!doigt)){e.preventDefault();cmmEnvoyerChamp()}
}
// « écrit… » chez l'autre : une écriture toutes les 4 s au plus pendant qu'on tape, effacée à l'envoi ou en partant.
// Rien pour une demande pas encore acceptée (on ne dit pas qu'on l'a lue).
function cmmEcritSignal(on){
  var cid=CMM.cid, c=CMM.convs[cid];if(!c||CMM.ko||!(c.ok&&c.ok[cmmMoi()]))return;
  var now=Date.now();
  if(on){if(now-CMM.ecritT<4000)return;CMM.ecritT=now}
  else{if(!CMM.ecritT)return;CMM.ecritT=0}
  var F=window.fbFns,u={};u['ecrit.'+cmmMoi()]=on?now:0;
  try{F.updateDoc(F.doc(window.fbDb,'conversations',cid),u).catch(function(){})}catch(_){}
}
async function cmmEnvoyerChamp(){
  var ta=document.getElementById('cmm-ta'), cid=CMM.cid;if(!ta||!cid)return;
  var t=ta.value.replace(/\s+$/,'').replace(/^\s*\n/,'');if(!t.trim())return;
  ta.value='';delete CMM.brouillons[cid];cmmSaisie(ta,true);
  CMM.ecritT=0;
  cmmEnvoyer(cid,t.slice(0,1000),null);
  try{ta.focus({preventScroll:true})}catch(_){}
}
async function cmmEnvoyer(cid,texte,p){
  var m=cmmMoi(), o=cmmAutreDuCid(cid), now=Date.now();
  if(!m||!o)return null;
  if(now<=CMM.dernierT)now=CMM.dernierT+1;CMM.dernierT=now;
  var x={id:'tmp-'+now,uid:m,texte:String(texte||''),cree:now,p:p||null,aime:{},envoi:true};
  (CMM.pend[cid]=CMM.pend[cid]||[]).push(x);
  if(cid===CMM.cid){cmmFluxMaj(cid,true);cmmEnBas(false)}
  try{
    await cmmEcrireConv(cid,o,x.texte,p,now);
    // la conversation existe chez Firestore : l'écoute de ses messages peut partir (elle montrera celui-ci en route)
    if(cid===CMM.cid&&CMM.mCid!==cid)cmmEcouter(cid);
    var F=window.fbFns, d={uid:m,texte:x.texte,cree:now};if(p)d.p=p;
    await F.addDoc(F.collection(window.fbDb,'conversations',cid,'messages'),d);
    x.envoi=false;
    // déjà dans l'écoute : il quitte la file ; sinon il y reste « Envoyé » jusqu'à ce qu'elle le reçoive
    if(cmmPareil(CMM.msgs[cid],x))CMM.pend[cid]=(CMM.pend[cid]||[]).filter(function(y){return y!==x});
    if(cid===CMM.cid&&CMM.mCid!==cid)cmmEcouter(cid);
  }catch(e){
    x.envoi=false;x.echec=true;x.err=(e&&e.code)||'';
    // Firestore l'a refusé après que l'écoute l'a montré : il revient dans la file, « Non envoyé · Réessayer »
    var P=CMM.pend[cid]=CMM.pend[cid]||[];if(P.indexOf(x)<0)P.push(x);
    console.warn('Message non envoyé :',x.err||e);
    if(x.err==='permission-denied'&&!Object.keys(CMM.convs).length){CMM.ko='regle';cmmMaj()}
  }
  if(cid===CMM.cid){cmmFluxMaj(cid,true);cmmFilEtat()}
  cmmListeMaj();
  return x;
}
// La conversation : créée au premier message (les deux noms, « acceptée » de mon côté), sinon son dernier message.
async function cmmEcrireConv(cid,o,texte,p,now){
  var F=window.fbFns, db=window.fbDb, m=cmmMoi(), c=CMM.convs[cid], ref=F.doc(db,'conversations',cid);
  var dern={t:cmmCoupe(texte,140),uid:m,cree:now};if(p)dern.p=1;
  var maj={maj:now,dernier:dern};maj['lu.'+m]=now;maj['ecrit.'+m]=0;
  if(!(c&&c.ok&&c.ok[m]))maj['ok.'+m]=true;
  var mn=cmmMonNom();if(mn&&!(c&&c.noms&&c.noms[m]===mn))maj['noms.'+m]=mn;
  if(c){await F.updateDoc(ref,maj);cmmLocal(cid,maj);return}
  var nv={membres:[m,o].sort(),cree:now,maj:now,dernier:dern,lu:{},ok:{},noms:{}};
  nv.lu[m]=now;nv.ok[m]=true;if(mn)nv.noms[m]=mn;var on=cmmNom(o,null);if(on!=='Un trader')nv.noms[o]=on;
  // le temps que Firestore la confirme, personne n'écoute ses messages (la règle de lecture la relit chez lui)
  CMM.creation[cid]=1;
  try{await F.setDoc(ref,nv);CMM.convs[cid]=Object.assign({id:cid},JSON.parse(JSON.stringify(nv)))}
  catch(e){
    // Créée entre-temps de l'autre côté : la règle refuse de la recréer, on la met à jour.
    if(e&&e.code==='permission-denied'){await F.updateDoc(ref,maj);return}
    throw e;
  }
  finally{delete CMM.creation[cid]}
}
// Une écriture en points (« lu.moi ») appliquée tout de suite ici, avant que l'écoute ne la renvoie.
function cmmLocal(cid,maj){
  var c=CMM.convs[cid];if(!c)return;
  Object.keys(maj).forEach(function(k){var ch=k.split('.'),t=c;for(var i=0;i<ch.length-1;i++){t[ch[i]]=Object.assign({},t[ch[i]]||{});t=t[ch[i]]}
    var v=maj[k];if(v&&typeof v==='object'&&v._methodName==='deleteField'||v&&v.__del)delete t[ch[ch.length-1]];else t[ch[ch.length-1]]=v});
}
function cmmReessayer(id){
  var cid=CMM.cid, P=CMM.pend[cid]||[], x=P.filter(function(y){return y.id===id})[0];if(!x)return;
  CMM.pend[cid]=P.filter(function(y){return y!==x});
  cmmEnvoyer(cid,x.texte,x.p);
}
function cmmMarquerLu(cid){
  var c=CMM.convs[cid], m=cmmMoi();if(!c||!c.dernier||!cmmVoit(cid))return;
  if(cmmBoiteDe(c)==='d'&&!(c.ok&&c.ok[m]))return;   // une demande : pas de « Vu » avant de l'accepter
  var d=c.dernier.cree||0, lu=(c.lu&&c.lu[m])||0;if(lu>=d)return;
  var v=Math.max(d,Date.now()), u={};u['lu.'+m]=v;
  cmmLocal(cid,u);
  try{var F=window.fbFns;F.updateDoc(F.doc(window.fbDb,'conversations',cid),u).catch(function(){})}catch(_){}
  cmmBadges();cmmListeMaj();cmmSegMaj();
}
async function cmmMaj1(cid,u){
  cmmLocal(cid,u);cmmMaj();
  var F=window.fbFns;await F.updateDoc(F.doc(window.fbDb,'conversations',cid),u);
}
async function cmmAccepter(cid){
  var c=CMM.convs[cid];if(!c)return;
  var u={},m=cmmMoi();u['ok.'+m]=true;u['lu.'+m]=Math.max((c.dernier&&c.dernier.cree)||0,Date.now());
  try{await cmmMaj1(cid,u);CMM.boite='p';cmmSegMaj();cmmListeMaj(true);cmmFocusChamp()}catch(e){cmmRefus(e)}
}
async function cmmMasquer(cid,dem){
  var c=CMM.convs[cid];if(!c)return;
  var nom=cmmNom(cmmAutreDe(c),c);
  if(!await jdConfirmer({titre:dem?'Supprimer cette demande ?':'Masquer cette conversation ?',
    texte:dem?'Elle quitte ta boîte ; '+nom+' n’en saura rien.':'Elle quitte ta boîte et ses messages restent masqués pour toi ; elle revient si '+nom+' t’écrit de nouveau.',
    ok:dem?'Supprimer':'Masquer',annuler:'Annuler',danger:!!dem}))return;
  var u={};u['masque.'+cmmMoi()]=Date.now();
  try{await cmmMaj1(cid,u);if(CMM.cid===cid){CMM.cid='';cmmTaire();cmmRendre(document.getElementById('soc-host'))}sfToast(dem?'Demande supprimée':'Conversation masquée')}catch(e){cmmRefus(e)}
}
async function cmmBloquer(cid,on){
  var c=CMM.convs[cid];if(!c)return;
  var nom=cmmNom(cmmAutreDe(c),c);
  if(on&&!await jdConfirmer({titre:'Bloquer '+nom+' ?',texte:nom+' ne pourra plus t’écrire dans cette conversation. Tu pourras le débloquer à tout moment.',ok:'Bloquer',annuler:'Annuler',danger:true}))return;
  var F=window.fbFns,u={};u['bloque.'+cmmMoi()]=on?true:(F.deleteField?F.deleteField():false);
  try{await cmmMaj1(cid,u);sfToast(on?nom+' est bloqué':nom+' est débloqué')}catch(e){cmmRefus(e)}
}
function cmmRefus(e){
  if(e&&e.code==='permission-denied'){CMM.ko=CMM.ko||'';jdAlerte({titre:'Ce geste n’est pas passé',texte:'Firestore l’a refusé : la règle des messages n’est peut-être pas encore publiée.',type:'err'});return}
  jdAlerte({titre:'Ce geste n’est pas passé',texte:'Vérifie ta connexion et réessaie.',type:'err'});
}

/* ── Liker un message (un double-clic sur la bulle, ou son cœur), retirer le sien ── */
function cmmMsgDe(id){var cid=CMM.cid;return (CMM.msgs[cid]||[]).filter(function(x){return x.id===id})[0]||null}
function cmmAimerDbl(e,id){try{var s=window.getSelection&&getSelection();if(s)s.removeAllRanges()}catch(_){}cmmAimer(id,true)}
async function cmmAimer(id,dbl){
  var x=cmmMsgDe(id), cid=CMM.cid, m=cmmMoi();if(!x||!cid)return;
  var on=!(x.aime&&x.aime[m]);
  if(dbl&&!on)return;   // le double-clic ne fait que liker (comme Instagram)
  x.aime=Object.assign({},x.aime||{});if(on)x.aime[m]=true;else delete x.aime[m];
  CMM.fluxSig='';cmmFluxMaj(cid,true);
  if(on&&!cmCalme()){var el=document.querySelector('#cmm-flux .cmm-m[data-mid="'+id+'"] .cmm-m-c');if(el){var k=document.createElement('i');k.className='cmm-pop';k.innerHTML=cmI('coeur');el.appendChild(k);setTimeout(function(){k.remove()},900)}}
  var F=window.fbFns,u={};u['aime.'+m]=on?true:(F.deleteField?F.deleteField():false);
  try{await F.updateDoc(F.doc(window.fbDb,'conversations',cid,'messages',id),u)}
  catch(e){if(on)delete x.aime[m];else x.aime[m]=true;CMM.fluxSig='';cmmFluxMaj(cid,true);cmmRefus(e)}
}
async function cmmRetirer(id){
  var x=cmmMsgDe(id), cid=CMM.cid, c=CMM.convs[cid];if(!x||!cid)return;
  if(!await jdConfirmer({titre:'Retirer ce message ?',texte:'Il disparaît pour vous deux.',ok:'Retirer',annuler:'Annuler',danger:true}))return;
  var F=window.fbFns;
  try{
    CMM.retires[cid+':'+x.cree]=1;
    // Le dernier message de la conversation : la boîte dit « Tu as retiré un message » — écrit avant de le retirer,
    // pour qu'un autre appareil ne le croie jamais « pas arrivé ».
    if(c&&c.dernier&&c.dernier.uid===cmmMoi()&&c.dernier.cree===x.cree){
      var u={dernier:{t:'',uid:cmmMoi(),cree:x.cree,r:1}};
      cmmLocal(cid,u);await F.updateDoc(F.doc(window.fbDb,'conversations',cid),u);
    }
    await F.deleteDoc(F.doc(window.fbDb,'conversations',cid,'messages',id));
    CMM.msgs[cid]=(CMM.msgs[cid]||[]).filter(function(y){return y.id!==id});
    CMM.fluxSig='';cmmFluxMaj(cid,true);cmmListeMaj();
  }catch(e){cmmRefus(e)}
}

/* ═══ NOUVEAU MESSAGE ET ENVOYER UNE PUBLICATION ═══
   Deux feuilles de la Communauté (cmCalqueOuvrir) : choisir un trader (tes conversations récentes, ceux que tu suis,
   ceux qui te suivent, puis les autres ; la recherche par pseudo, ville ou style), ou envoyer une publication à un ou
   plusieurs traders (un mot facultatif) — « Partager ailleurs » garde l'ancien geste (copier, partager du téléphone). */
function cmmCandidats(q){
  var m=cmmMoi(), vus={}, L=[];
  var ajoute=function(u,r){if(!u||u===m||vus[u])return;var n=cmmNom(u,null);if(n==='Un trader'&&!CMM.convs[cmmCid(m,u)])return;vus[u]=1;L.push({uid:u,r:r})};
  cmmListe().forEach(function(c){ajoute(cmmAutreDe(c),0)});
  var P=typeof socProfil==='function'?socProfil():{};
  (P.suivis||[]).forEach(function(u){ajoute(u,1)});
  try{(typeof spAbonnes==='function'?spAbonnes(m):[]).forEach(function(u){ajoute(u,2)})}catch(_){}
  (soc.public||[]).forEach(function(u){if(u&&u.uid&&!u.prive&&u.pseudo)ajoute(u.uid,3)});
  var s=cmmSans(String(q||'').trim());
  if(s)L=L.filter(function(x){var pu=typeof spPublic==='function'?spPublic(x.uid)||{}:{};
    return cmmSans(cmmNom(x.uid,CMM.convs[cmmCid(m,x.uid)])+' '+(pu.ville||'')+' '+(pu.tags||[]).join(' ')).indexOf(s)>=0});
  return L.slice(0,s?40:24);
}
function cmmCandidatHTML(x,sel){
  var u=x.uid, c=CMM.convs[cmmCid(cmmMoi(),u)], nom=cmmNom(u,c), pu=typeof spPublic==='function'?spPublic(u)||{}:{};
  var sous=x.r===0?'Conversation récente':cmmRelation(u);
  if(pu.ville&&x.r>0)sous+=' · '+pu.ville;
  var on=sel&&CMM.sel.indexOf(u)>=0;
  return '<button type="button" class="cmm-pk-r'+(on?' on':'')+'" role="'+(sel?'checkbox':'option')+'"'+(sel?' aria-checked="'+on+'"':'')+' data-uid="'+esc(u)+'" onclick="'+(sel?'cmmSel':'cmmPickChoisir')+'(\''+esc(u)+'\')">'
    +'<span class="cmm-pk-av'+(cmmLive(u)?' live':'')+'">'+cmAv(u,nom,'m',false)+'</span><span class="cmm-pk-t"><b>'+esc(nom)+'</b><em>'+esc(sous)+'</em></span>'
    +(sel?'<i class="cmm-coche" aria-hidden="true">'+cmI('check')+'</i>':'')+'</button>';
}
function cmmPickListeHTML(sel){
  var L=cmmCandidats(CMM.pickQ);
  if(!L.length)return '<div class="cmm-pk-vide">'+(CMM.pickQ.trim()?'Aucun trader ne correspond à « '+esc(CMM.pickQ.trim())+' ».':'Les traders de la communauté arriveront ici.')+'</div>';
  var h='', t=-1, T=['Récents','Tu les suis','Ils te suivent','Dans la communauté'];
  L.forEach(function(x){if(!CMM.pickQ.trim()&&x.r!==t){t=x.r;h+='<h4 class="cmm-pk-st">'+T[t]+'</h4>'}h+=cmmCandidatHTML(x,sel)});
  return h;
}
function cmmNouveau(){
  if(CMM.ko==='regle'){jdAlerte({titre:'La messagerie n’est pas encore ouverte',texte:'Elle s’ouvrira dès que sa règle sera en place.',type:'info'});return}
  CMM.pickQ='';CMM.partage=null;
  if(typeof soc!=='undefined'&&soc.public===null&&typeof socChargerPublic==='function')socChargerPublic();
  cmCalqueOuvrir('<div class="cm-ov-fond" onclick="spFermer()"></div>'
    +'<div class="cm-sheet cmm-pick" role="dialog" aria-modal="true" aria-labelledby="cmm-pk-t" tabindex="-1" data-lx="non">'
      +'<header class="cm-sheet-h"><h3 id="cmm-pk-t">Nouveau message</h3><button type="button" class="cm-rond" onclick="spFermer()" aria-label="Fermer">'+cmI('croix')+'</button></header>'
      +'<label class="cmm-pk-q"><span>À :</span><input id="cmm-pk-q" type="search" placeholder="Rechercher un trader" aria-label="Rechercher un trader" autocomplete="off" spellcheck="false" oninput="cmmPickChercher(this.value)" onkeydown="cmmPickTouche(event)"/></label>'
      +'<div class="cm-sheet-b cmm-pk-l" id="cmm-pk-l" role="listbox" aria-label="Traders">'+cmmPickListeHTML(false)+'</div>'
    +'</div>');
  setTimeout(function(){var q=document.getElementById('cmm-pk-q');if(q)try{q.focus({preventScroll:true})}catch(_){}},60);
}
function cmmPickChercher(v){CMM.pickQ=String(v||'');var l=document.getElementById('cmm-pk-l');if(l)l.innerHTML=cmmPickListeHTML(!!CMM.partage)}
function cmmPickTouche(e){
  var L=[].slice.call(document.querySelectorAll('#cmm-pk-l .cmm-pk-r'));
  if(e.key==='ArrowDown'&&L.length){e.preventDefault();L[0].focus()}
  else if(e.key==='Enter'&&L.length&&!CMM.partage){e.preventDefault();L[0].click()}
}
function cmmPickChoisir(uid){if(typeof spFermer==='function')spFermer(true);cmmAvec(uid)}
// L'avion d'une publication : « Envoyer » à des traders.
function cmmPartager(pid){
  var p=typeof socPost==='function'?socPost(pid):null;
  if(!p&&typeof CM!=='undefined'&&CM.orig)p=CM.orig[pid]||null;
  CMM.partage={pid:pid};CMM.sel=[];CMM.pickQ='';
  if(typeof soc!=='undefined'&&soc.public===null&&typeof socChargerPublic==='function')socChargerPublic();
  var ko=CMM.ko==='regle'||!cmmMonNom();
  cmCalqueOuvrir('<div class="cm-ov-fond" onclick="spFermer()"></div>'
    +'<div class="cm-sheet cmm-pick cmm-env-f" role="dialog" aria-modal="true" aria-labelledby="cmm-pk-t" tabindex="-1" data-lx="non">'
      +'<header class="cm-sheet-h"><h3 id="cmm-pk-t">Envoyer</h3><button type="button" class="cm-rond" onclick="spFermer()" aria-label="Fermer">'+cmI('croix')+'</button></header>'
      +(ko?'<p class="cmm-note">'+cmI(CMM.ko==='regle'?'cadenas':'profil')+(CMM.ko==='regle'?'La messagerie n’est pas encore ouverte : tu peux la partager ailleurs.':'Choisis ton pseudo pour envoyer des messages.')+'</p>'
        :'<label class="cmm-pk-q"><span>À :</span><input id="cmm-pk-q" type="search" placeholder="Rechercher un trader" aria-label="Rechercher un trader" autocomplete="off" spellcheck="false" oninput="cmmPickChercher(this.value)" onkeydown="cmmPickTouche(event)"/></label>'
          +'<div class="cm-sheet-b cmm-pk-l" id="cmm-pk-l" role="group" aria-label="Traders">'+cmmPickListeHTML(true)+'</div>'
          +'<div class="cmm-env-b"><textarea id="cmm-env-t" rows="1" maxlength="1000" placeholder="Écris un message (facultatif)…" aria-label="Ton message, facultatif"></textarea>'
            +'<button type="button" class="cmm-go" id="cmm-env-go" disabled onclick="cmmPartagerEnvoyer()">'+cmI('avion')+'<span>Envoyer</span></button></div>')
      +'<button type="button" class="cmm-ailleurs" onclick="spFermer(true);sfPartager(\''+esc(pid)+'\')">'+cmI('partage')+'<span>Partager ailleurs<em>Copier le résumé, ou le partage de ton appareil</em></span></button>'
    +'</div>');
  setTimeout(function(){var q=document.getElementById('cmm-pk-q');if(q&&!(window.matchMedia&&matchMedia('(pointer:coarse)').matches))try{q.focus({preventScroll:true})}catch(_){}},60);
}
function cmmSel(uid){
  var i=CMM.sel.indexOf(uid);if(i>=0)CMM.sel.splice(i,1);else CMM.sel.push(uid);
  var b=document.querySelector('#cmm-pk-l .cmm-pk-r[data-uid="'+uid+'"]');if(b){var on=CMM.sel.indexOf(uid)>=0;b.classList.toggle('on',on);b.setAttribute('aria-checked',String(on))}
  var g=document.getElementById('cmm-env-go');
  if(g){var n=CMM.sel.length;g.disabled=!n;g.querySelector('span').textContent=n>1?'Envoyer à '+n+' traders':n?'Envoyer à '+cmmNom(CMM.sel[0],CMM.convs[cmmCid(cmmMoi(),CMM.sel[0])]):'Envoyer'}
}
function cmmPostRef(pid){
  var p=(typeof socPost==='function'&&socPost(pid))||(typeof CM!=='undefined'&&CM.orig&&CM.orig[pid])||null;
  var r={pid:String(pid)};
  if(p){r.uid=String(p.uid||'');r.ps=String(p.pseudo||cmmNom(p.uid,null)||'');
    var t=typeof sfTexte==='function'?sfTexte(p):String(p.texte||'');if(t)r.ex=cmmCoupe(t,140);
    try{r.cat=cmCat(p)}catch(_){}
    if(p.img)r.img=1}
  return r;
}
async function cmmPartagerEnvoyer(){
  var P=CMM.partage, L=CMM.sel.slice();if(!P||!L.length)return;
  var t=String((document.getElementById('cmm-env-t')||{}).value||'').trim().slice(0,1000), ref=cmmPostRef(P.pid), m=cmmMoi();
  var g=document.getElementById('cmm-env-go');if(g)g.disabled=true;
  var res=await Promise.all(L.map(function(u){return cmmEnvoyer(cmmCid(m,u),t,ref)}));
  var ok=res.filter(function(x){return x&&!x.echec}).length;
  if(typeof spFermer==='function')spFermer(true);
  CMM.partage=null;CMM.sel=[];
  if(ok)sfToast(ok>1?'Envoyée à '+ok+' traders':'Envoyée à '+cmmNom(L[0],CMM.convs[cmmCid(m,L[0])]));
  else cmmRefus(null);
}

/* ═══ LES BRANCHEMENTS ═══ */
(function(){
  // La bulle d'un message : la photo du trader, son nom en titre, le message ; un clic ouvre la conversation.
  if(typeof ntfContenu==='function'){var bC=ntfContenu;ntfContenu=function(x){
    if(x&&x.t==='message')return {t:x.nom||'Message',b:(x.dem?'<b>Demande de message</b> · ':'')+esc(x.ex||''),a:['message',x.cid]};
    return bC.apply(this,arguments)}}
  // L'icône : la photo du trader (ou ses initiales à sa teinte), le petit taureau en badge.
  if(typeof ntfIcone==='function'){var bI=ntfIcone;ntfIcone=function(x){
    if(x&&x.t==='message'){
      var a=typeof sf!=='undefined'&&sf.av&&sf.av[x.uid], n=x.nom||'';
      if(!a&&(!n||n==='Un trader'))return bI({t:'abonne',uid:x.uid});
      var vis=a?'<img src="'+esc(a)+'" alt="">':'<span class="jd-av"'+(typeof jdAvStyle==='function'?jdAvStyle(x.uid):'')+'>'+esc(typeof ntfIni==='function'?ntfIni(n):n.charAt(0))+'</span>';
      return '<span class="ntf-ic per">'+vis+(typeof ntfLogo==='function'?ntfLogo('mini'):'')+'</span>';
    }
    return bI.apply(this,arguments)}}
  if(typeof notifAller==='function'){var bA=notifAller;notifAller=function(type,id){
    if(type==='message'){if(typeof notifFermer==='function')notifFermer();cmmOuvrir(id);return}
    return bA.apply(this,arguments)}}
  // L'écoute démarre à la connexion (la pastille du menu, les bulles), s'arrête à la déconnexion.
  if(typeof enterApp==='function'){var bE=enterApp;enterApp=function(){
    var r=bE.apply(this,arguments);setTimeout(function(){if(currentUser)cmmDemarrer()},2500);return r}}
  if(typeof logout==='function'){var bL=logout;logout=function(){cmmArreter();CMM.essais=0;return bL.apply(this,arguments)}}
  // Le réseau revenu : l'écoute tombée sur une erreur passagère repart tout de suite.
  window.addEventListener('online',function(){if(!CMM.on&&CMM.ko==='reseau'&&typeof currentUser!=='undefined'&&currentUser){clearTimeout(CMM.tR);cmmDemarrer()}});
  // Quitter la rubrique : « écrit… » s'efface, l'écoute de la conversation s'arrête, la page reprend sa forme.
  var bR=renderCommu;
  renderCommu=function(){
    var r=bR.apply(this,arguments);
    if(soc.onglet!=='messages'){if(CMM.mCid){cmmEcritSignal(false);cmmTaire()}}
    cmmEtatPage();cmmBadges();
    return r;
  };
  var bS=window.switchView;
  window.switchView=function(v){
    if(v!=='commu'&&currentView==='commu'&&soc.onglet==='messages'){cmmGarderBrouillon();cmmEcritSignal(false);cmmTaire()}
    var r=bS.apply(this,arguments);cmmEtatPage();cmmBadges();
    return r;
  };
  document.addEventListener('visibilitychange',function(){if(!document.hidden&&CMM.cid&&cmmVoit(CMM.cid))cmmMarquerLu(CMM.cid)});
})();
