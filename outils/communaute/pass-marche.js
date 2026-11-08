/* ══════════════════════════════════════════════════════════════════════
   LE PASS : LE MARCHÉ DES TRADERS (outils/communaute/pass-marche.js ; préfixe psm, état PSM ; styles dans pass.css)
   Demande de l'utilisateur, 31 octobre 2026 (le Prop Pass de Lucid à l'appui) : « fais-moi un truc exceptionnel… adapte ça à
   Minotor Trading, bien évidemment avec notre design ». La place de marché entre joueurs de Lucid, au langage du Pass : dans la
   Néo-Agora, à côté de la vitrine des dieux (inchangée), les traders s'échangent leurs objets contre des Mint’or.
   · Vendre : l'objet part en DÉPÔT (il quitte le trésor, une trace dans users/{uid}.pass.mk), PUIS l'annonce s'écrit
     (marche/{lid}) ; un échec rend l'objet. 7 jours, 5 annonces au plus, un prix de 40 % à 300 % du prix de référence.
     Les objets de départ, de la piste et des travaux restent liés au trader ; un profil privé achète mais ne vend pas.
   · Acheter : la RÉSERVE des Mint’or (une trace), puis une transaction sur l'annonce (seule vérité) ; un échec certain les
     rend, une issue incertaine (le réseau) se tranche au règlement d'après l'annonce.
   · Le RÈGLEMENT (psmRegler) est idempotent : chacun règle son propre document d'après l'annonce (le vendeur reçoit ses
     Mint’or moins la dîme d'Hermès, 10 %, brûlée ; l'acheteur, l'objet), puis le dit (rv, ra) — seulement depuis une session
     suivante, quand la trace a sûrement atteint le serveur. Aucun objet ni Mint’or ne se perd : chaque retrait du trésor a sa
     trace, chaque trace se solde sur l'annonce.
   · Les offres (marcheOffres) : moins que le prix affiché ; le vendeur accepte (l'annonce est réservée 24 h à l'auteur, à
     son prix) ou refuse ; l'auteur retire la sienne.
   · Sans les règles Firestore (permission-denied) : « Le marché des traders n'est pas encore ouvert », l'objet revient tout
     de suite, la vitrine des dieux et tout le reste du Pass marchent.
   · PSM_ON à false : le marché quitte l'écran, le règlement tourne encore et les objets en dépôt reviennent.
   Rien de natif (jdConfirmer, jdDemander, jdAlerte) ; aucun title ; jamais un compte à rebours (une date de fin).
   ══════════════════════════════════════════════════════════════════════ */
var PSM_ON=true;
var PSM_DIME=0.10, PSM_JOURS=7, PSM_MAX=5, PSM_OFFRES=10, PSM_RES=864e5, PSM_TRACES=200, PSM_PAS=180000;
// Les pages de la Néo-Agora : [clé, nom, nom court du téléphone].
var PSM_PAGES=[['vitrine','La vitrine des dieux','Vitrine'],['marche','Le marché des traders','Marché'],['vendre','Vendre','Vendre'],['ventes','Mes ventes','Ventes'],['offres','Offres','Offres']];
var PSM_GENRES=[['tout','Tout'],['cadre','Cadres'],['banniere','Bannières'],['titre','Titres'],['citation','Citations'],['cert','Certificats'],
  ['avatar','Avatars'],['police','Typographies']];
var PSM_GENRE_NOM={cadre:'Cadre',banniere:'Bannière',titre:'Titre',citation:'Citation',cert:'Certificat',avatar:'Avatar',police:'Typographie'};
// Les tris : [clé, nom, nom court du téléphone].
var PSM_TRIS=[['rares','Les plus rares','Rares'],['prix','Les moins chers','Moins chers'],['recents','Les plus récents','Récents']];
// geste : un geste en cours par annonce (l:lid) ou par offre (o:oid) — un double clic n'ouvre pas deux fenêtres.
var PSM={sess:'',ko:'',koOff:'',liste:null,ecoute:null,mes:null,achats:null,offR:null,offE:null,resE:{},lu:0,regle:null,t:0,essais:0,tRetry:0,
  enVol:{},q:'',genre:'tout',tri:'rares',choix:'',px:{},sig:'',badge:0,geste:{}};
// Un tirage par chargement de page : une trace d'une autre session a atteint le serveur (elle a été relue).
PSM.sess=(function(){try{var a=new Uint32Array(2);crypto.getRandomValues(a);return a[0].toString(36)+a[1].toString(36)}catch(e){return Math.random().toString(36).slice(2,12)}})();
if(typeof PSU!=='undefined'&&!PSU.ag2)PSU.ag2='vitrine';

/* ═══ LES OUTILS ═══ */
function psmMoi(){return typeof sfMoi==='function'?sfMoi():''}
function psmF(){return window.fbFns||{}}
function psmDb(){return window.fbDb}
// La transaction : celle du vrai SDK quand fbFns est le vrai (comme jdSyncReel), sinon celle de fbFns (la simulation des tests).
function psmTx(){
  var F=window.fbFns||{}, X=window.fbTx;
  if(X&&X.runTransaction&&X.doc&&F.doc===X.doc)return {run:X.runTransaction,doc:X.doc};
  if(F.runTransaction&&F.doc)return {run:F.runTransaction,doc:F.doc};
  return null;
}
function psmAlea(n){var c='abcdefghijkmnpqrstuvwxyz23456789',s='';try{var a=new Uint32Array(n);crypto.getRandomValues(a);for(var i=0;i<n;i++)s+=c[a[i]%c.length]}catch(e){for(var j=0;j<n;j++)s+=c[Math.floor(Math.random()*c.length)]}return s}
function psmId(){return String(psmMoi()).slice(0,12)+'-'+Date.now().toString(36)+'-'+psmAlea(4)}
function psmErr(k){var e=new Error(k);e.psm=k;return e}
function psmRefus(e){return !!(e&&!e.psm&&(e.code==='permission-denied'||/permission-denied|insufficient permissions/i.test(String(e.message||''))))}
function psmRef(id){var o=psObjet(id);return o&&PS_RARE[o.r]?PS_RARE[o.r].prix:0}
// Les bornes d'un prix : de 40 % à 300 % du prix de référence (celui de la Néo-Agora), arrondies à 10.
function psmBornes(id){var r=psmRef(id);return {ref:r,min:Math.round(r*.4/10)*10,max:Math.round(r*3/10)*10}}
// Les objets de départ, de la piste et des travaux restent liés au trader.
function psmEchangeable(id){var o=psObjet(id);return !!(o&&!o.depart&&!o.excl)}
// Sans les règles Firestore (PSM.ko) comme marché coupé : rien ne propose d'y vendre (le Trésor garde la vente à la Néo-Agora).
function psmPeutVendre(id){return PSM_ON&&PSM.ko!=='regle'&&psmEchangeable(id)}
function psmDime(px){return Math.round(px*PSM_DIME)}
function psmNet(px){return px-psmDime(px)}
function psmGenreNom(t){return (typeof PS_TYPE_NOM!=='undefined'&&PS_TYPE_NOM[t])||PSM_GENRE_NOM[t]||''}
function psmProfil(){return typeof socProfil==='function'?socProfil()||{}:{}}
function psmPseudo(){return String(psmProfil().pseudo||'').trim().slice(0,40)}
function psmPublic(){var S=psmProfil();return !!(String(S.pseudo||'').trim()&&!S.prive)}
// Le nom qu'un acheteur laisse sur l'annonce : son pseudo, « Un trader » pour un profil privé.
function psmPseudoAch(){var S=psmProfil();return S.prive||!String(S.pseudo||'').trim()?'Un trader':psmPseudo()}
function psmNom(uid){
  try{if(typeof sf!=='undefined'&&sf.noms&&sf.noms[uid])return String(sf.noms[uid])}catch(e){}
  try{if(typeof notifNom==='function'){var n=notifNom(uid);if(n&&n!=='Un trader')return n}}catch(e){}
  return 'Un trader';
}
function psmPct(px,ref){var p=Math.round((1-px/ref)*100);return ref&&p>=5?'−'+p+' %':''}
// Les dates à l'heure de Paris : « 7 nov. », « 1er nov. » ; « aujourd'hui à 14:32 », « demain à 9:05 », « le 2 nov. à 14:32 ».
function psmJourP(ms){try{return new Date(ms).toLocaleDateString('en-CA',{timeZone:'Europe/Paris'})}catch(e){return new Date(ms).toISOString().slice(0,10)}}
function psmDate(ms){
  var o={day:'numeric',month:'short',timeZone:'Europe/Paris'}, d;
  try{d=new Date(ms).toLocaleDateString('fr-FR',o)}catch(e){d=new Date(ms).toLocaleDateString('fr-FR',{day:'numeric',month:'short'})}
  return d.replace(/^1 /,'1er ');
}
function psmHeure(ms){try{return new Date(ms).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Paris'})}catch(e){return ''}}
function psmQuand(ms){
  var j=psmJourP(ms), auj=psmJourP(Date.now()), dem=psmJourP(Date.now()+864e5);
  return (j===auj?'aujourd’hui':j===dem?'demain':'le '+psmDate(ms))+' à '+psmHeure(ms);
}
// La fin d'une réservation, après « jusqu'à » : « 14:32 » le jour même, sinon « demain à 9:05 » (jamais l'heure seule d'un autre jour).
function psmJusqua(ms){return psmJourP(ms)===psmJourP(Date.now())?psmHeure(ms):psmQuand(ms)}
function psmNorm(s){return String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase()}

/* ═══ LES TRACES (users/{uid}.pass.mk) ═══
   mk[lid] = {k:'v' (une vente) | 'a' (un achat), o, px, ts, e, s (la session du dernier changement), tc (son instant), q (l'autre
   trader), n (ce que la vente a rapporté), tf (l'instant où elle s'est close)} ; e : envoi → ouvert → paye → fini (une vente),
   envoi → recu → fini (un achat), rendu (l'objet revenu). */
function psmTraces(P){P=P||psEtat();return P&&P.mk&&typeof P.mk==='object'?P.mk:{}}
function psmTrace(P,lid){var m=psmTraces(P)[lid];return m&&typeof m==='object'?m:null}
function psmT(m,ch){m=m||{};Object.assign(m,ch||{});m.s=PSM.sess;m.tc=Date.now();return m}
function psmEnVente(P){var M=psmTraces(P);return Object.keys(M).filter(function(k){var m=M[k];return m&&m.k==='v'&&(m.e==='envoi'||m.e==='ouvert')})}
// Un objet de ton trésor déposé au marché (il n'est plus dans P.inv, il reste à toi tant qu'il n'est pas vendu) : {lid, px}, sinon null.
// Le Trésor (pass.js, pass-carte.js) le montre « En vente », jamais « Pas encore à toi ».
function psmDepot(P,id){var M=psmTraces(P), L=psmEnVente(P);for(var i=0;i<L.length;i++){var m=M[L[i]];if(m.o===id)return {lid:L[i],px:Number(m.px)||0}}return null}
function psmPorte(P,id){var E=P&&P.eq||{};return Object.keys(E).some(function(k){return E[k]===id})}
// L'objet revient dans le trésor (déjà là : 40 % de son prix en Mint’or, comme un doublon).
function psmRendre(P,lid,m){
  var o=psObjet(m.o), rb=0;
  if(P.inv[m.o]){rb=psRemb(m.o);P.dr+=rb}else P.inv[m.o]=1;
  psmT(m,{e:'rendu',tf:Date.now()});
  psTx(P,{k:'mk-retour',l:(o?o.nom:'Un objet')+' revenu dans ton trésor',o:m.o,dr:rb,db:rb?1:0});
  return true;
}
// L'objet acheté entre dans le trésor (déjà à toi : 40 % de son prix).
function psmRecevoir(P,L,m){
  var o=psObjet(L.o), dbl=psPossede(P,L.o), rb=0, q=L.vps||'un trader', now=Date.now();
  if(dbl){rb=psRemb(L.o);P.dr+=rb}else P.inv[L.o]=1;
  P.mk[L.id]=psmT(Object.assign(m||{k:'a',o:L.o,ts:L.vendu||now},{k:'a',o:L.o,px:L.pxv,e:'recu',q:q,tf:L.vendu||now,db:dbl?1:0}));
  P.tot.achatsM=(Number(P.tot.achatsM)||0)+1;psSai(P).mk++;
  psTx(P,{k:'mk-achat',l:(o?o.nom:'Un objet')+' acheté à '+q,o:L.o,dr:rb-L.pxv,db:dbl?1:0,q:q});
  return {doublon:dbl,dr:rb};
}
// Les traces closes s'élaguent : 60 au plus, aucune de plus de 90 jours ; 200 en tout au plus.
function psmElaguer(P){
  var M=psmTraces(P), now=Date.now(), clos=Object.keys(M).filter(function(k){var m=M[k];return !m||typeof m!=='object'||m.e==='fini'||m.e==='rendu'});
  clos.sort(function(a,b){var x=M[a]||{},y=M[b]||{};return (y.tf||y.tc||y.ts||0)-(x.tf||x.tc||x.ts||0)});
  clos.forEach(function(k,i){var m=M[k];if(!m||typeof m!=='object'||i>=60||now-(m.tf||m.tc||m.ts||0)>90*864e5)delete M[k]});
  var tous=Object.keys(M);if(tous.length>PSM_TRACES)tous.slice(PSM_TRACES).forEach(function(k){var m=M[k];if(m&&(m.e==='fini'||m.e==='rendu'))delete M[k]});
  var V=P.mkVu&&typeof P.mkVu==='object'?P.mkVu:{};Object.keys(V).forEach(function(k){if(!(now-(Number(V[k])||0)<30*864e5))delete V[k]});
}

/* ═══ LES ANNONCES (marche/{lid}) ═══
   L'identifiant d'une annonce ou d'une offre est choisi par celui qui l'écrit et il passe dans un onclick : seuls des
   identifiants sûrs (lettres, chiffres, - et _) sont lus — une apostrophe, décodée avant le JavaScript, y exécuterait du code. */
var PSM_ID_RE=/^[A-Za-z0-9_-]{1,100}$/;
function psmIdOk(id){return typeof id==='string'&&PSM_ID_RE.test(id)}
function psmLire(id,x){
  if(!psmIdOk(id)||!x||typeof x!=='object')return null;
  var L={id:String(id),vend:String(x.vend||''),vps:String(x.vps||'').slice(0,40)||'Un trader',o:String(x.o||''),px:Math.round(Number(x.px))||0,
    cree:Number(x.cree)||0,exp:Number(x.exp)||0,etat:String(x.etat||''),ach:x.ach?String(x.ach):'',aps:x.aps?String(x.aps).slice(0,40):'',
    vendu:Number(x.vendu)||0,pxv:Math.round(Number(x.pxv))||0,ra:x.ra===true,rv:x.rv===true,res:null};
  if(x.res&&typeof x.res==='object'&&x.res.a)L.res={a:String(x.res.a),px:Math.round(Number(x.res.px))||0,fin:Number(x.res.fin)||0,oid:String(x.res.oid||'')};
  return L;
}
function psmOffreLire(id,x){
  if(!psmIdOk(id)||!x||typeof x!=='object'||!psmIdOk(String(x.lid||'')))return null;
  return {id:String(id),de:String(x.de||''),dps:String(x.dps||'').slice(0,40)||'Un trader',a:String(x.a||''),lid:String(x.lid||''),o:String(x.o||''),
    px:Math.round(Number(x.px))||0,cree:Number(x.cree)||0,etat:String(x.etat||'')};
}
// Ce que le marché montre : un objet connu et échangeable, un prix dans ses bornes, une annonce ouverte et pas expirée.
function psmVisible(L){
  if(!L||L.etat!=='ouvert'||!(L.exp>Date.now())||!psmEchangeable(L.o))return false;
  var B=psmBornes(L.o);return L.px>=B.min&&L.px<=B.max;
}
function psmReserveAutre(L,moi){return !!(L&&L.res&&L.res.a!==moi&&Date.now()<L.res.fin)}
function psmPourMoi(L,moi){return !!(L&&L.res&&L.res.a===moi&&Date.now()<L.res.fin)}
// Le prix pour moi : celui de mon offre acceptée tant que l'annonce m'est réservée, sinon le prix affiché.
function psmPrixPour(L,moi){return psmPourMoi(L,moi)?L.res.px:L.px}
function psmScore(L){var o=psObjet(L.o);return PS_RARE[o.r].rang*1000+psmRef(L.o)/L.px*100}
function psmAnnonce(lid){
  var x=(PSM.liste||[]).find(function(L){return L.id===lid});if(x)return x;
  x=(PSM.mes||[]).find(function(L){return L.id===lid});if(x)return x;
  return PSM.resE[lid]&&PSM.resE[lid].L||null;
}
async function psmLireAnnonce(lid){
  var F=psmF();if(!F.getDoc||!F.doc||!psmDb())return null;
  try{var s=await F.getDoc(F.doc(psmDb(),'marche',lid));return s&&s.exists&&s.exists()?psmLire(lid,s.data()):null}catch(e){return null}
}

/* ═══ VENDRE : le dépôt d'abord, puis l'annonce ═══ */
async function psmVendre(id,px){
  if(!psPeut())return {err:'connexion'};
  if(!PSM_ON)return {err:'ferme'};
  var P=psEtat(), o=psObjet(id), moi=psmMoi();
  if(!o||!P.inv[id])return {err:'absent'};
  if(!psmEchangeable(id))return {err:'lie'};
  if(psmPorte(P,id))return {err:'porte'};
  px=Math.round(Number(px));var B=psmBornes(id);
  if(!(px>=B.min&&px<=B.max))return {err:'bornes',min:B.min,max:B.max};
  if(psmEnVente(P).length>=PSM_MAX)return {err:'max'};
  if(!psmPublic())return {err:'prive'};
  if(PSM.ko==='regle')return {err:'regle'};
  var F=psmF();if(!F.setDoc||!F.doc||!psmDb()||!moi)return {err:'reseau'};
  var lid=psmId(), now=Date.now();
  PSM.enVol[lid]=1;
  // 1) le dépôt : l'objet quitte le trésor, sa trace part tout de suite
  delete P.inv[id];
  P.mk[lid]=psmT({k:'v',o:id,px:px,ts:now,e:'envoi'});
  psTx(P,{k:'mk-vente',l:o.nom+' mis en vente',o:id,px:px,ts:now});
  psChange(true);psSauverVite();
  // 2) l'annonce
  try{
    await F.setDoc(F.doc(psmDb(),'marche',lid),{v:1,vend:moi,vps:psmPseudo(),o:id,t:o.t,r:o.r,px:px,cree:now,exp:now+PSM_JOURS*864e5,etat:'ouvert'});
    var m=psmTrace(psEtat(),lid);if(m&&m.e==='envoi')psmT(m,{e:'ouvert'});
    PSM.ko='';
    psChange(true);psSauverVite();
    return {ok:1,lid:lid};
  }catch(e){
    // l'objet revient (si l'annonce était quand même partie, le règlement la remet en dépôt : rien ne se perd)
    var P2=psEtat(), m2=psmTrace(P2,lid);
    if(m2&&m2.k==='v'&&(m2.e==='envoi'||m2.e==='ouvert')){delete P2.mk[lid];if(!P2.inv[id])P2.inv[id]=1;
      P2.tx=P2.tx.filter(function(t){return !(t&&t.k==='mk-vente'&&t.ts===now&&t.o===id)})}
    var ko=psmRefus(e);if(ko)PSM.ko='regle';
    psChange(true);psSauverVite();
    return {err:ko?'regle':'reseau'};
  }finally{delete PSM.enVol[lid]}
}

/* ═══ ACHETER : la réserve des Mint’or, puis la transaction ═══ */
async function psmAcheter(L){
  if(!psPeut())return {err:'connexion'};
  if(!PSM_ON)return {err:'ferme'};
  var moi=psmMoi(), P=psEtat(), o=L&&psObjet(L.o);
  if(!L||!o||!psmEchangeable(L.o))return {err:'absent'};
  if(L.vend===moi)return {err:'moi'};
  if(L.etat!=='ouvert'||!(L.exp>Date.now()))return {err:'parti'};
  if(psmReserveAutre(L,moi))return {err:'reservee'};
  var prix=psmPrixPour(L,moi);
  if(psPossede(P,L.o))return {err:'deja'};
  if(P.dr<prix)return {err:'dr',manque:prix-P.dr};
  if(PSM.enVol[L.id]||psmTrace(P,L.id))return {err:'encours'};
  var T=psmTx();if(!T||!psmDb())return {err:'reseau'};
  PSM.enVol[L.id]=1;
  // 1) la réserve : les Mint’or quittent le solde, la trace part tout de suite
  P.dr-=prix;P.mk[L.id]=psmT({k:'a',o:L.o,px:prix,ts:Date.now(),e:'envoi',q:L.vps});
  psChange(true);psSauverVite();
  var aps=psmPseudoAch(), err=null, quand=0;
  // 2) la transaction : l'annonce relue, toujours ouverte, au même prix pour moi
  try{
    await T.run(psmDb(),async function(t){
      var ref=T.doc(psmDb(),'marche',L.id), s=await t.get(ref);
      if(!s||!s.exists())throw psmErr('parti');
      var x=psmLire(L.id,s.data());
      if(!x||x.etat!=='ouvert'||!(x.exp>Date.now())||psmReserveAutre(x,moi))throw psmErr('parti');
      if(x.vend===moi)throw psmErr('moi');
      if(psmPrixPour(x,moi)!==prix)throw psmErr('prix');
      quand=Date.now();
      t.update(ref,{etat:'vendu',ach:moi,aps:aps,vendu:quand,pxv:prix});
    });
  }catch(e){err=e}
  try{
    var P2=psEtat(), m=psmTrace(P2,L.id);
    if(!err){
      var r={doublon:false,dr:0};
      if(m&&m.k==='a'&&m.e==='envoi')r=psmRecevoir(P2,Object.assign({},L,{pxv:prix,vendu:quand||Date.now()}),m);
      psChange(true);psSauverVite();
      return {ok:1,doublon:r.doublon,dr:r.dr};
    }
    // un échec certain : les Mint’or reviennent
    if(err.psm||psmRefus(err)||err.code==='aborted'||err.code==='failed-precondition'||err.code==='not-found'){
      if(m&&m.k==='a'&&m.e==='envoi'){P2.dr+=Number(m.px)||0;delete P2.mk[L.id];psChange(true);psSauverVite()}
      return {err:err.psm==='prix'?'prix':err.psm==='moi'?'moi':'parti',prix:L.px};
    }
    // une issue incertaine (le réseau) : la trace reste, le règlement tranchera d'après l'annonce
    clearTimeout(PSM.tRetry);PSM.tRetry=setTimeout(function(){psmRegler(true)},4000);
    return {err:'incertain'};
  }finally{delete PSM.enVol[L.id]}
}

/* ═══ RETIRER une annonce : elle se ferme, l'objet revient, elle s'efface ═══ */
async function psmRetirer(lid){
  if(!psPeut())return {err:'connexion'};
  var F=psmF();if(!F.updateDoc||!F.doc||!psmDb())return {err:'reseau'};
  var m=psmTrace(psEtat(),lid);if(!m||m.k!=='v'||m.e!=='ouvert')return {err:'absent'};
  if(PSM.enVol[lid])return {err:'encours'};
  PSM.enVol[lid]=1;
  try{
    try{await F.updateDoc(F.doc(psmDb(),'marche',lid),{etat:'retire'})}
    catch(e){if(psmRefus(e)){delete PSM.enVol[lid];await psmRegler(true);return {err:'parti'}}return {err:'reseau'}}
    var P=psEtat(), m2=psmTrace(P,lid);
    if(m2&&m2.k==='v'&&(m2.e==='envoi'||m2.e==='ouvert')){psmRendre(P,lid,m2);psChange(true);psSauverVite()}
    // les offres reçues pour lui : refusées
    (PSM.offR||[]).filter(function(O){return O.lid===lid&&O.etat==='ouverte'}).forEach(function(O){O.etat='refusee';psmOffreEtat(O.id,'refusee')});
    try{await F.deleteDoc(F.doc(psmDb(),'marche',lid))}catch(e){}
    if(PSM.mes)PSM.mes=PSM.mes.filter(function(L){return L.id!==lid});
    return {ok:1};
  }finally{delete PSM.enVol[lid]}
}

/* ═══ LES OFFRES (marcheOffres/{oid}) ═══ */
function psmOffreEtat(oid,etat){var F=psmF();if(!F.updateDoc)return Promise.resolve(false);
  return F.updateDoc(F.doc(psmDb(),'marcheOffres',oid),{etat:etat}).then(function(){return true},function(){return false})}
async function psmOffrir(L,px){
  if(!psPeut())return {err:'connexion'};
  var moi=psmMoi(), P=psEtat(), o=L&&psObjet(L.o);
  if(!L||!o||!psmVisible(L))return {err:'parti'};
  if(L.vend===moi)return {err:'moi'};
  if(L.res&&Date.now()<L.res.fin)return {err:'reservee'};
  if(psPossede(P,L.o))return {err:'deja'};
  px=Math.round(Number(px));var B=psmBornes(L.o);
  if(!psmOffrable(L))return {err:'plancher'};
  if(!(px>=B.min&&px<L.px))return {err:'bornes',min:B.min,max:L.px-1};
  if(P.dr<px)return {err:'dr',manque:px-P.dr};
  var E=(PSM.offE||[]).filter(function(O){return O.etat==='ouverte'});
  if(E.some(function(O){return O.lid===L.id}))return {err:'double'};
  if(E.length>=PSM_OFFRES)return {err:'max'};
  if(PSM.koOff==='regle')return {err:'regle'};
  var F=psmF();if(!F.setDoc||!psmDb())return {err:'reseau'};
  var oid=psmId(), O={de:moi,dps:psmPseudoAch(),a:L.vend,lid:L.id,o:L.o,px:px,cree:Date.now(),etat:'ouverte'};
  try{await F.setDoc(F.doc(psmDb(),'marcheOffres',oid),O)}
  catch(e){if(psmRefus(e)){PSM.koOff='regle';return {err:'regle'}}return {err:'reseau'}}
  PSM.koOff='';PSM.offE=(PSM.offE||[]).concat([psmOffreLire(oid,O)]);
  return {ok:1,oid:oid};
}
// Le vendeur accepte : l'offre passe à « acceptee », l'annonce est réservée 24 h à son auteur, à son prix (une transaction) ;
// les autres offres sur elle sont refusées.
async function psmAccepter(oid){
  if(!psPeut())return {err:'connexion'};
  var T=psmTx(), moi=psmMoi(), db=psmDb();if(!T||!db)return {err:'reseau'};
  var O=null;
  try{
    await T.run(db,async function(t){
      var ro=T.doc(db,'marcheOffres',oid), so=await t.get(ro);
      if(!so||!so.exists())throw psmErr('partie');
      O=psmOffreLire(oid,so.data());
      if(!O||O.etat!=='ouverte'||O.a!==moi)throw psmErr('partie');
      var rl=T.doc(db,'marche',O.lid), sl=await t.get(rl);
      if(!sl||!sl.exists())throw psmErr('vendue');
      var L=psmLire(O.lid,sl.data());
      if(!L||L.etat!=='ouvert'||L.vend!==moi||!(L.exp>Date.now()))throw psmErr('vendue');
      if(L.res&&Date.now()<L.res.fin&&L.res.oid!==oid)throw psmErr('reservee');
      if(!(O.px<L.px))throw psmErr('partie');
      t.update(ro,{etat:'acceptee'});
      t.update(rl,{res:{a:O.de,px:O.px,fin:Date.now()+PSM_RES,oid:oid}});
    });
  }catch(e){
    if(e.psm)return {err:e.psm};
    if(psmRefus(e))return {err:'partie'};
    return {err:'reseau'};
  }
  (PSM.offR||[]).forEach(function(x){
    if(x.id===oid)x.etat='acceptee';
    else if(O&&x.lid===O.lid&&x.etat==='ouverte'){x.etat='refusee';psmOffreEtat(x.id,'refusee')}
  });
  return {ok:1,o:O};
}

/* ═══ LE RÈGLEMENT : idempotent, une course à la fois ═══
   Lancé à l'arrivée (+2,5 s), par notifRafraichir (toutes les 5 min ; 3 min au moins entre deux sans force), à l'ouverture du
   Pass et du marché, après chaque geste, et quelques secondes après un échec (de plus en plus espacées). */
function psmRegler(force){
  if(typeof psPeut!=='function'||!psPeut())return Promise.resolve(false);
  if(PSM.regle)return PSM.regle;
  var ecart=force===true?0:typeof force==='number'?force:PSM_PAS;
  if(PSM.ko==='regle'&&force!==true)ecart=Math.max(ecart,30*60000);   // les règles pas encore publiées : on ne frappe pas à la porte toutes les 3 min
  if(PSM.t&&Date.now()-PSM.t<ecart)return Promise.resolve(false);
  var F=psmF();if(!F.getDocs||!F.query||!F.where||!F.collection||!F.doc||!psmDb())return Promise.resolve(false);
  PSM.t=Date.now();
  var p=psmCourse().then(function(r){PSM.essais=0;return r},function(e){
    console.warn('marché des traders, règlement :',e&&(e.code||e.message));
    PSM.essais=Math.min(6,(PSM.essais||0)+1);clearTimeout(PSM.tRetry);
    PSM.tRetry=setTimeout(function(){psmRegler(true)},Math.min(300000,5000*Math.pow(2,PSM.essais-1)));
    return false;
  });
  PSM.regle=p;
  p.then(function(){if(PSM.regle===p)PSM.regle=null});
  return p;
}
async function psmCourse(){
  var F=psmF(), db=psmDb(), moi=psmMoi(), debut=Date.now();if(!moi)return false;
  var lire=function(col,champ){return F.getDocs(F.query(F.collection(db,col),F.where(champ,'==',moi))).then(function(s){
    var l=[];s.forEach(function(x){l.push({id:x.id,d:x.data()})});return {l:l,cache:!!(s.metadata&&s.metadata.fromCache)}})};
  var A,O=null;
  try{A=await Promise.all([lire('marche','vend'),lire('marche','ach')])}
  // les règles absentes, appris maintenant : le Pass se redessine quel que soit l'onglet (le marchand d'Hermès attend, le Trésor ne
  // propose plus le marché, la capsule compte le treizième sur onze)
  catch(e){if(psmRefus(e)){var av=PSM.ko;PSM.ko='regle';psmSansRegle();if(av!=='regle')psmVueMaj();return false}throw e}
  try{O=await Promise.all([lire('marcheOffres','a'),lire('marcheOffres','de')]);PSM.koOff=''}
  catch(e){if(psmRefus(e))PSM.koOff='regle';O=null}
  if(!psPeut()||psmMoi()!==moi)return false;   // déconnecté pendant la lecture
  var rouvert=PSM.ko==='regle';PSM.ko='';   // les règles publiées entre-temps : le Pass se redessine (le marchand compte de nouveau)
  var mes=A[0].l.map(function(x){return psmLire(x.id,x.d)}).filter(Boolean), ach=A[1].l.map(function(x){return psmLire(x.id,x.d)}).filter(Boolean);
  PSM.mes=mes;PSM.achats=ach;PSM.lu=Date.now();
  if(O){PSM.offR=O[0].l.map(function(x){return psmOffreLire(x.id,x.d)}).filter(Boolean);PSM.offE=O[1].l.map(function(x){return psmOffreLire(x.id,x.d)}).filter(Boolean)}
  var sur=!A[0].cache&&!A[1].cache;
  var P=psEtat(), M=P.mk, now=Date.now(), ch=false, apres=[], notifs=[];
  // une trace en vol, ou changée depuis le début de la lecture (la lecture a pu la précéder) : le prochain règlement la verra
  var recent=function(lid){var m=M[lid];return !!PSM.enVol[lid]||!!(m&&typeof m==='object'&&Number(m.tc||0)>=debut)};
  var mesIds={}, achIds={};mes.forEach(function(L){mesIds[L.id]=L});ach.forEach(function(L){achIds[L.id]=L});

  // (A) Mes annonces
  mes.forEach(function(L){
    if(recent(L.id))return;
    var m=M[L.id];if(m&&(typeof m!=='object'||m.k!=='v'))m=null;
    var o=psObjet(L.o), nom=o?o.nom:'Un objet';
    if(L.etat==='ouvert'){
      if(!PSM_ON||!(L.exp>now)){apres.push(psmEtapeRetirer(L));return}            // expirée (ou le marché coupé) : elle se retire, l'objet revient
      // une ambiance (retirée du Pass le 8 novembre 2026) : son annonce se retire comme une autre, l'objet revient au vendeur
      if(typeof psRetire==='function'&&psRetire(L.o)){apres.push(psmEtapeRetirer(L));return}
      if(!m){                                                                      // une annonce sans trace
        if(P.inv[L.o]){delete P.inv[L.o];M[L.id]=psmT({k:'v',o:L.o,px:L.px,ts:L.cree||now,e:'ouvert'});ch=true}   // l'objet retourne au dépôt
        else apres.push(psmEtapeRetirer(L));                                       // sans objet derrière elle : elle se retire
        return}
      if(m.e==='envoi'){psmT(m,{e:'ouvert'});ch=true;return}
      if(m.e==='rendu'||m.e==='fini')apres.push(psmEtapeRetirer(L));              // l'objet est déjà revenu : elle se retire
      return}
    if(L.etat==='vendu'){
      if(L.rv){
        if(m&&m.e!=='fini'){psmT(m,{e:'fini'});ch=true}
        if(L.ra)apres.push(psmEtapeEffacer(L));
        return}
      if(!m||(m.e!=='paye'&&m.e!=='fini')){
        // la vente se règle : les Mint’or moins la dîme d'Hermès (brûlée)
        var net=psmNet(L.pxv), q=L.aps||'un trader';
        P.dr+=net;
        if((!m||m.e==='rendu')&&P.inv[L.o])delete P.inv[L.o];                     // l'objet est parti chez l'acheteur
        M[L.id]=psmT(Object.assign(m||{k:'v',o:L.o,ts:L.cree||now},{k:'v',o:L.o,px:L.px,e:'paye',n:net,q:q,tf:L.vendu||now}));
        P.tot.ventes=(Number(P.tot.ventes)||0)+1;psSai(P).mk++;
        psTx(P,{k:'mk-vendu',l:nom+' vendu à '+q,o:L.o,dr:net,q:q});
        notifs.push({quoi:'mk-vente',o:L.o,ps:q,n:net,px:L.pxv,lid:L.id});
        ch=true;return}
      if(m.s!==PSM.sess)apres.push(psmEtapeRv(L));                                 // la trace a atteint le serveur : le dire
      return}
    if(L.etat==='retire'){
      if(m&&(m.e==='envoi'||m.e==='ouvert')){psmRendre(P,L.id,m);ch=true}
      apres.push(psmEtapeEffacer(L));
    }
  });

  // (B) Mes achats
  ach.forEach(function(L){
    if(recent(L.id)||L.etat!=='vendu')return;
    var m=M[L.id];if(m&&(typeof m!=='object'||m.k!=='a'))m=null;
    if(L.ra){
      if(m&&m.e!=='fini'){psmT(m,{e:'fini'});ch=true}
      if(L.rv)apres.push(psmEtapeEffacer(L));
      return}
    if(!m||m.e==='envoi'){
      if(!m)P.dr-=L.pxv;                                                           // la réserve s'était perdue : payer maintenant
      else if((Number(m.px)||0)!==L.pxv)P.dr+=(Number(m.px)||0)-L.pxv;
      psmRecevoir(P,L,m);ch=true;return}
    if((m.e==='recu'||m.e==='fini')&&m.s!==PSM.sess)apres.push(psmEtapeRa(L));
  });

  // (C) Les traces orphelines : une réserve sans achat abouti, un dépôt sans annonce
  if(sur)Object.keys(M).forEach(function(lid){
    var m=M[lid];if(!m||typeof m!=='object'||recent(lid))return;
    if(m.k==='a'&&m.e==='envoi'&&!achIds[lid]){P.dr+=Number(m.px)||0;delete M[lid];ch=true;return}
    if(m.k==='v'&&(m.e==='envoi'||m.e==='ouvert')&&!mesIds[lid]){psmRendre(P,lid,m);ch=true;return}
    if((m.k==='a'&&m.e==='recu'&&!achIds[lid])||(m.k==='v'&&m.e==='paye'&&!mesIds[lid])){psmT(m,{e:'fini'});ch=true}
  });

  // Les offres : les nouvelles se disent une fois (P.mkVu) ; celles d'une annonce qui n'est plus en vente se ferment ;
  // les offres closes depuis plus de 7 jours s'effacent.
  if(O){
    PSM.offR.forEach(function(x){
      if(x.etat==='ouverte'){
        var L=mesIds[x.lid];
        if(!L||L.etat!=='ouvert'||!(L.exp>now)||(typeof psRetire==='function'&&psRetire(L.o))){x.etat='refusee';apres.push(psmEtapeOffre(x.id,'refusee'));return}
        if(!P.mkVu['o:'+x.id]){P.mkVu['o:'+x.id]=now;ch=true;notifs.push({quoi:'mk-offre',o:x.o,ps:x.dps,px:x.px,oid:x.id,lid:x.lid})}
      }else if(now-x.cree>7*864e5)apres.push(psmEtapeOffreEffacer(x.id));
    });
    PSM.offE.forEach(function(x){
      if(x.etat==='acceptee'&&!P.mkVu['a:'+x.id]){P.mkVu['a:'+x.id]=now;ch=true;notifs.push({quoi:'mk-offre-ok',o:x.o,ps:psmNom(x.a),px:x.px,oid:x.id,lid:x.lid})}
      if(x.etat==='refusee'&&!P.mkVu['r:'+x.id]){P.mkVu['r:'+x.id]=now;ch=true;notifs.push({quoi:'mk-offre-non',o:x.o,ps:psmNom(x.a),px:x.px,oid:x.id,lid:x.lid})}
      if(x.etat!=='ouverte'&&x.etat!=='acceptee'&&now-x.cree>7*864e5)apres.push(psmEtapeOffreEffacer(x.id));
      else if(x.etat==='acceptee'&&now-x.cree>7*864e5)apres.push(psmEtapeOffreEffacer(x.id));
    });
    // la réservation d'une offre acceptée (pour « Acheter maintenant » et l'heure de sa fin)
    var resE={};
    await Promise.all(PSM.offE.filter(function(x){return x.etat==='acceptee'&&!M[x.lid]&&now-x.cree<3*864e5}).map(function(x){
      return psmLireAnnonce(x.lid).then(function(L){resE[x.lid]={L:L}})}));
    PSM.resE=resE;
  }

  if(ch){psmElaguer(P);psChange(true);psSauverVite()}
  notifs.forEach(function(x){try{psNotifier(Object.assign({id:'psm-'+x.quoi+'-'+(x.oid||x.lid)+'-'+now,t:'pass',ts:now},x))}catch(e){}});
  for(var i=0;i<apres.length;i++){try{await apres[i]()}catch(e){if(!psmRefus(e))console.warn('marché des traders :',e&&(e.code||e.message))}}
  // la page ne se redessine que si ce qu'elle montre a changé (la Néo-Agora, la pastille de son onglet)
  var sig=JSON.stringify([PSM.ko,PSM.koOff,PSM.mes,PSM.achats,PSM.offR,PSM.offE,Object.keys(PSM.resE)]), b=psmBadge();
  if((PSU.onglet==='agora'&&sig!==PSM.sig)||b!==PSM.badge||apres.length||rouvert)psmVueMaj();
  PSM.sig=sig;PSM.badge=b;
  return true;
}
// Les écritures du règlement, dans l'ordre : le trésor d'abord (déjà parti), l'annonce ensuite.
function psmEtapeRetirer(L){return async function(){
  var F=psmF();
  try{await F.updateDoc(F.doc(psmDb(),'marche',L.id),{etat:'retire'})}catch(e){if(psmRefus(e))return;throw e}   // vendue entre-temps : le prochain règlement la paie
  var P=psEtat(), m=psmTrace(P,L.id);
  if(m&&m.k==='v'&&(m.e==='envoi'||m.e==='ouvert')){psmRendre(P,L.id,m);psChange(true);psSauverVite()}
  try{await F.deleteDoc(F.doc(psmDb(),'marche',L.id))}catch(e){}
}}
function psmEtapeEffacer(L){return async function(){var F=psmF();try{await F.deleteDoc(F.doc(psmDb(),'marche',L.id))}catch(e){}}}
function psmEtapeRv(L){return async function(){
  var F=psmF();await F.updateDoc(F.doc(psmDb(),'marche',L.id),{rv:true});
  var P=psEtat(), m=psmTrace(P,L.id);if(m&&m.e==='paye'){psmT(m,{e:'fini'});psChange(true)}
  if(L.ra){try{await F.deleteDoc(F.doc(psmDb(),'marche',L.id))}catch(e){}}
}}
function psmEtapeRa(L){return async function(){
  var F=psmF();await F.updateDoc(F.doc(psmDb(),'marche',L.id),{ra:true});
  var P=psEtat(), m=psmTrace(P,L.id);if(m&&m.e==='recu'){psmT(m,{e:'fini'});psChange(true)}
  if(L.rv){try{await F.deleteDoc(F.doc(psmDb(),'marche',L.id))}catch(e){}}
}}
function psmEtapeOffre(oid,etat){return function(){return psmOffreEtat(oid,etat)}}
function psmEtapeOffreEffacer(oid){return async function(){var F=psmF();try{await F.deleteDoc(F.doc(psmDb(),'marcheOffres',oid))}catch(e){}}}
// Sans les règles du marché, aucune annonce n'a pu s'écrire : ce qui attendait d'une session d'avant revient.
function psmSansRegle(){
  var P=psEtat();if(!P)return;var M=P.mk, ch=false;
  Object.keys(M).forEach(function(lid){var m=M[lid];if(!m||typeof m!=='object'||PSM.enVol[lid]||m.s===PSM.sess)return;
    if(m.k==='v'&&(m.e==='envoi'||m.e==='ouvert')){psmRendre(P,lid,m);ch=true}
    else if(m.k==='a'&&m.e==='envoi'){P.dr+=Number(m.px)||0;delete M[lid];ch=true}});
  if(ch){psChange(true);psSauverVite()}
}

/* ═══ L'ÉCOUTE DU MARCHÉ : les annonces ouvertes, en direct, seulement tant que la page est à l'écran ═══ */
// La Néo-Agora et sa page du marché sont-elles à l'écran ? Une vue quittée par le menu reste dans la page, cachée : la présence
// de #psm-page ne suffit pas, la vue, la rubrique et l'onglet comptent.
function psmSurAgora(){return PSM_ON&&typeof currentView!=='undefined'&&currentView==='commu'&&typeof soc!=='undefined'&&soc.onglet==='pass'
  &&typeof PSU!=='undefined'&&PSU.onglet==='agora'&&!!document.getElementById('psm-page')}
function psmSurMarche(){return psmSurAgora()&&PSU.ag2==='marche'}
function psmEcouter(){
  if(PSM.ecoute||!PSM_ON)return;
  var F=psmF(), db=psmDb();if(!F.onSnapshot||!F.query||!F.where||!F.collection||!db)return;
  try{
    PSM.ecoute=F.onSnapshot(F.query(F.collection(db,'marche'),F.where('etat','==','ouvert'),F.limit(200)),function(s){
      var l=[];s.forEach(function(x){var L=psmLire(x.id,x.data());if(L)l.push(L)});
      PSM.liste=l;PSM.sondeT=Date.now();
      var ko=PSM.ko==='regle';if(ko)PSM.ko='';
      if(!psmSurMarche()){psmTaire();return}   // la page n'est plus à l'écran : rien à redessiner, l'écoute s'arrête
      if(ko)psmVueMaj();else psmListeMaj();
    },function(e){
      PSM.ecoute=null;
      if(psmRefus(e)){PSM.ko='regle';if(PSM.liste===null)PSM.liste=[];psmVueMaj()}
    });
  }catch(e){PSM.ecoute=null}
}
function psmTaire(){if(PSM.ecoute){try{PSM.ecoute()}catch(e){}PSM.ecoute=null}}
/* Le Trésor (pass-carte.js) demande ce que le marché a d'un objet qu'on n'a pas : « 3 annonces au marché dès Δ 1 200 ». La liste
   vient de la dernière écoute du marché ; hors de lui, une seule lecture (les annonces ouvertes, 200 au plus) quand le Trésor
   s'ouvre, au plus une fois toutes les 5 minutes, puis le Trésor se redessine. Rien sans les règles, rien quand le marché est coupé. */
function psmAnnoncesDe(id){
  if(!PSM_ON||PSM.ko==='regle'||!Array.isArray(PSM.liste))return null;
  var moi=psmMoi(), L=PSM.liste.filter(function(x){return x.o===id&&x.vend!==moi&&psmVisible(x)&&!psmReserveAutre(x,moi)});
  if(!L.length)return null;
  return {n:L.length,min:L.reduce(function(m,x){return Math.min(m,psmPrixPour(x,moi))},Infinity)};
}
function psmSonder(){
  if(!PSM_ON||PSM.ko==='regle'||PSM.ecoute||PSM.sonde||(PSM.sondeT&&Date.now()-PSM.sondeT<300000))return;
  var F=psmF(), db=psmDb();if(!F.getDocs||!F.query||!F.where||!F.collection||!F.limit||!db||!psPeut())return;
  PSM.sonde=1;PSM.sondeT=Date.now();
  F.getDocs(F.query(F.collection(db,'marche'),F.where('etat','==','ouvert'),F.limit(200))).then(function(s){
    var l=[];s.forEach(function(x){var L=psmLire(x.id,x.data());if(L)l.push(L)});
    PSM.liste=l;
    if(typeof PSU!=='undefined'&&PSU.onglet==='collection')psmVueMaj();
  },function(e){if(psmRefus(e)){var av=PSM.ko;PSM.ko='regle';if(av!=='regle')psmVueMaj()}}).then(function(){PSM.sonde=0});   // sans règle : le Trésor ne propose plus le marché
}
// « Trouver d'autres avatars › » (« Ma carte », l'aperçu du Trésor) : le marché des traders, filtré sur ce genre. Le marché
// coupé ou sans ses règles : false (pscTrouver ouvre alors le trésor de ce genre, jamais une page fermée).
function psmTrouver(genre){
  if(!PSM_ON||PSM.ko==='regle')return false;
  PSM.genre=PSM_GENRES.some(function(g){return g[0]===genre})?genre:'tout';PSM.q='';PSU.ag2='marche';
  var dans=typeof currentView!=='undefined'&&currentView==='commu'&&typeof soc!=='undefined'&&soc.onglet==='pass'&&!!document.getElementById('ps');
  if(dans)psOnglet('agora');else psOuvrir('agora');
  setTimeout(function(){var n=document.getElementById('psm-nav');if(n){var r=n.getBoundingClientRect();if(r.top<0||r.top>window.innerHeight*.7)n.scrollIntoView({block:'start',behavior:psCalmeU()?'auto':'smooth'})}
    var b=document.querySelector('#psm-genres [aria-checked=true]')||document.getElementById('psm-t-marche');if(b)b.focus({preventScroll:true})},140);
  return true;
}
// Après chaque rendu de la Néo-Agora : l'écoute suit la page, le règlement se relance (20 s au moins entre deux).
function psmApres(){
  if(psmSurMarche())psmEcouter();else psmTaire();
  if(typeof PSU!=='undefined'&&PSU.onglet==='collection'&&typeof soc!=='undefined'&&soc.onglet==='pass')psmSonder();
  if(psmSurAgora()&&PSU.ag2!=='vitrine')psmRegler(20000);
  psmSegCaler();
}
// Au téléphone, une bande de choix plus large que l'écran (les genres, le tri) : après un rendu, le choix coché revient en vue,
// au milieu de sa bande (sans scrollIntoView, qui ferait défiler la page).
function psmSegCaler(){
  ['psm-genres','psm-tri'].forEach(function(id){var g=document.getElementById(id), on=g&&g.querySelector('[aria-checked=true]');if(!on||g.scrollWidth<=g.clientWidth+1)return;
    var rg=g.getBoundingClientRect(), rb=on.getBoundingClientRect();g.scrollLeft+=rb.left-rg.left-(g.clientWidth-rb.width)/2});
}
function psmVueMaj(){try{if(typeof psMajVue==='function')psMajVue()}catch(e){}}
// Les annonces qui changent : seulement les résultats (la recherche garde le focus et le curseur).
function psmListeMaj(){
  var r=document.getElementById('psm-res');if(!r)return;
  var C=psCalc();if(!C)return;
  var d=psmFocusLu();
  r.innerHTML=psmResHTML(C);
  var n=document.getElementById('psm-n');if(n)n.textContent=psmCompteTxt();
  psmFocusRendu(d);
}
// Le focus d'un bouton redessiné (une annonce qui change en direct, un geste fini) : le même bouton de la même carte, sinon la
// carte (son premier bouton, ou son état — « À toi » — qui reçoit le focus), sinon la carte venue à sa place ; jamais un champ.
function psmCle(el){return el.hasAttribute('data-lid')?'l:'+el.getAttribute('data-lid'):'o:'+el.getAttribute('data-oid')}
function psmFocusLu(){
  var a=document.activeElement, pg=document.getElementById('psm-page');if(!a||!pg||!pg.contains(a)||a.matches('input,textarea'))return null;
  var sec=a.closest('.ps-sec'), it=a.closest('[data-lid],[data-oid]'), its=sec?[].slice.call(sec.querySelectorAll('[data-lid],[data-oid]')):[];
  return {sec:sec&&(String(sec.className).match(/psm-sec-[\w-]+/)||[])[0]||'',k:it?psmCle(it):'',n:its.indexOf(it),oc:a.getAttribute('onclick')||'',id:a.id||''};
}
function psmFocusRendu(d){
  if(!d)return;var a=document.activeElement;if(a&&a!==document.body&&a!==document.documentElement)return;  // le focus est resté en place
  var el=d.id?document.getElementById(d.id):null, sec=d.sec?document.querySelector('#psm-page .'+d.sec):null;
  if(!el&&sec){
    var its=[].slice.call(sec.querySelectorAll('[data-lid],[data-oid]')), it=d.k&&its.find(function(x){return psmCle(x)===d.k})||(d.n>=0&&its.length?its[Math.min(d.n,its.length-1)]:null), dans=it||sec;
    el=d.oc&&[].slice.call(dans.querySelectorAll('[onclick]')).find(function(x){return x.getAttribute('onclick')===d.oc})||dans.querySelector('button')||dans.querySelector('[role=link][tabindex]');
    if(!el&&it){el=it.querySelector('.ps-cs');if(el)el.setAttribute('tabindex','-1')}
  }
  if(el)try{el.focus({preventScroll:true})}catch(e){}
}
// Un geste à la fois par annonce (l:lid) ou par offre (o:oid), jusqu'à sa fin : un double clic n'ouvre pas deux fenêtres. À la
// fin, le focus revient au bouton du geste (ou à ce qui l'a remplacé) s'il est tombé — la fenêtre de confirmation le rend au bouton
// d'avant, que le direct a pu redessiner pendant qu'elle était ouverte.
async function psmUnGeste(k,fn){
  if(PSM.geste[k])return;PSM.geste[k]=1;var d=null;try{d=psmFocusLu()}catch(e){}
  try{return await fn()}finally{delete PSM.geste[k];try{psmFocusRendu(d)}catch(e){}}
}

/* ═══ LA PAGE : la sous-navigation de la Néo-Agora ═══ */
// La pastille : les offres reçues ouvertes, et tes offres acceptées depuis moins de 24 h (« Acheter maintenant »).
function psmBadge(){
  if(!PSM_ON||PSM.ko==='regle'||!psPeut())return 0;
  var moi=psmMoi(), P=psEtat(), now=Date.now(), n=0;
  // seulement ce que la page des offres montre : un objet que le catalogue connaît (pas une ambiance, retirée le 8 novembre 2026)
  (PSM.offR||[]).forEach(function(x){if(x.etat==='ouverte'&&x.a===moi&&psObjet(x.o))n++});
  (PSM.offE||[]).forEach(function(x){var v=P&&P.mkVu&&P.mkVu['a:'+x.id];if(x.etat==='acceptee'&&v&&now-v<PSM_RES&&!(P.mk&&P.mk[x.lid])&&psObjet(x.o))n++});
  return n;
}
function psmNavHTML(){
  var b=psmBadge();
  return '<nav class="ps-seg psm-nav" id="psm-nav" role="tablist" aria-label="La Néo-Agora" onkeydown="psmNavTouche(event)">'+PSM_PAGES.map(function(x){
    var on=PSU.ag2===x[0], n=x[0]==='offres'?b:0;
    return '<button type="button" role="tab" id="psm-t-'+x[0]+'" aria-selected="'+on+'" aria-controls="psm-page" tabindex="'+(on?0:-1)+'" class="'+(on?'on':'')+'" onclick="psmPage(\''+x[0]+'\')"'
      +' aria-label="'+esc(x[1]+(n?', '+psPl(n,'offre')+' à voir':''))+'"><span class="psm-nl">'+x[1]+'</span><span class="psm-nc">'+x[2]+'</span>'+(n?'<em class="ps-tn">'+(n>9?'9+':n)+'</em>':'')+'</button>';
  }).join('')+'</nav>';
}
function psmNavTouche(e){
  var L=[].slice.call(document.querySelectorAll('#psm-nav [role=tab]')), i=L.indexOf(document.activeElement);if(i<0)return;
  var j=e.key==='ArrowRight'?i+1:e.key==='ArrowLeft'?i-1:e.key==='Home'?0:e.key==='End'?L.length-1:-1;
  if(j<0)return;e.preventDefault();j=(j+L.length)%L.length;psmPage(L[j].id.slice(6),true);
}
function psmPage(k,focus){
  if(!PSM_PAGES.some(function(x){return x[0]===k}))k='vitrine';
  var dans=focus||!!(document.activeElement&&document.activeElement.closest&&document.activeElement.closest('#psm-nav'));
  PSU.ag2=k;
  if(typeof psOnglet==='function')psOnglet('agora');
  if(dans){var b=document.getElementById('psm-t-'+k);if(b)b.focus({preventScroll:true})}
}
function psmPageHTML(C){
  if(PSM.ko==='regle')return psmFermeHTML();
  var k=PSU.ag2;
  if(k==='vendre')return psmVendreHTML(C);
  if(k==='ventes')return psmVentesHTML(C);
  if(k==='offres')return psmOffresHTML(C);
  return psmMarcheHTML(C);
}
// Le repli sans règle : le marché le dit ; la vitrine des dieux et tout le reste du Pass marchent.
function psmFermeHTML(quoi){
  var adm=typeof adminAutorise==='function'&&adminAutorise();
  return psSec(quoi==='offres'?'Les offres ne sont pas encore ouvertes':'Le marché des traders n’est pas encore ouvert','',
    '<div class="psm-ferme"><span class="ps-tu g">'+psI('agora')+'</span><div class="psm-ferme-t"><p>Bientôt, les traders s’échangeront ici les objets de leur trésor. En attendant, la vitrine des dieux est ouverte, et tes objets restent à toi.</p>'
      +(adm?'<p class="psm-adm">'+psI('verrou')+'Publie les règles marche, marcheOffres et passCles dans la console.</p>':'')
      +'<button type="button" class="ps-b ps-recl" onclick="psmPage(\'vitrine\')">La vitrine des dieux</button></div></div>','psm-sec-ferme');
}
// Une vignette d'objet (une liste) : l'aperçu, ou pour un texte (titre, citation), son symbole.
function psmVignette(id){
  var o=psObjet(id);if(!o)return '';
  if(o.t==='citation')return '<span class="ps-ap-sym psm-v-q" aria-hidden="true">“</span>';
  if(o.t==='titre')return '<span class="ps-ap-sym" aria-hidden="true">'+psI('trophee')+'</span>';
  return psApercuHTML(id,'s');
}
function psmCr(o){var R=PS_RARE[o.r];return '<span class="ps-cr"><i class="ps-rd" style="--c:'+R.c+'"></i>'+R.nom+' · '+psmGenreNom(o.t)+'</span>'}

/* ── Le marché des traders ── */
function psmGenresVus(){
  var L=PSM_GENRES.filter(function(g){return g[0]==='tout'||Object.keys(typeof PS_OBJ!=='undefined'?PS_OBJ:{}).some(function(id){return PS_OBJ[id].t===g[0]&&psmEchangeable(id)})});
  if(!L.some(function(g){return g[0]===PSM.genre}))PSM.genre='tout';
  return L;
}
// Un choix [clé, nom, nom court] : au téléphone, le nom court (le nom entier reste celui que lit un lecteur d'écran).
function psmSegHTML(id,lab,L,val,fn){
  return '<div class="ps-seg '+id+'" id="'+id+'" role="radiogroup" aria-label="'+esc(lab)+'" onkeydown="psSegTouche(event)">'+L.map(function(x){var on=val===x[0];
    return '<button type="button" role="radio" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" class="'+(on?'on':'')+'" onclick="'+fn+'(\''+x[0]+'\')"'
      +(x[2]?' aria-label="'+esc(x[1])+'"><span class="psm-nl">'+x[1]+'</span><span class="psm-nc">'+x[2]+'</span>':'>'+x[1])+'</button>'}).join('')+'</div>';
}
function psmMarcheHTML(C){
  var P=C.P, court=typeof matchMedia==='function'&&matchMedia('(max-width:640px)').matches;   // au téléphone, un texte indicatif qui tient
  return psSec('Le marché des traders','Ce que la Communauté met en vente, au prix de chacun. À chaque vente, la dîme d’Hermès (10 %) part en fumée.',
      '<div class="psm-q" role="search">'+psI('loupe')+'<input id="psm-q" type="search" autocomplete="off" spellcheck="false" placeholder="'+(court?'Objet, trader, rareté':'Chercher un objet, un trader, une rareté')+'" aria-label="Chercher un objet, un trader, une rareté" aria-controls="psm-res" value="'+esc(PSM.q)+'" oninput="psmChercher(this.value)"></div>'
      +psmSegHTML('psm-genres','Le genre d’objet',psmGenresVus(),PSM.genre,'psmGenre')
      +'<div class="psm-tri-l"><span aria-hidden="true">Trier</span>'+psmSegHTML('psm-tri','Trier les annonces',PSM_TRIS,PSM.tri,'psmTri')+'</div>'
      +'<p class="psm-n" id="psm-n" role="status">'+psmCompteTxt()+'</p>',
      'psm-sec-m','<span class="ps-fin">'+psDr(P.dr)+'</span>')
    +'<div class="psm-res" id="psm-res">'+psmResHTML(C)+'</div>';
}
function psmTous(){return (PSM.liste||[]).filter(psmVisible)}
function psmFiltres(tous){
  var q=psmNorm(PSM.q).trim(), mots=q?q.split(/\s+/):[], g=PSM.genre;
  var L=tous.filter(function(L){var o=psObjet(L.o);if(g!=='tout'&&o.t!==g)return false;if(!mots.length)return true;
    var h=psmNorm([o.nom,L.vps,PS_RARE[o.r].nom,psmGenreNom(o.t),(PSM_GENRES.find(function(x){return x[0]===o.t})||['',''])[1]].join(' '));
    return mots.every(function(w){return h.indexOf(w)>=0})});
  var rg=function(L){return PS_RARE[psObjet(L.o).r].rang};
  if(PSM.tri==='prix')L.sort(function(a,b){return a.px-b.px||rg(b)-rg(a)||b.cree-a.cree});
  else if(PSM.tri==='recents')L.sort(function(a,b){return b.cree-a.cree});
  else L.sort(function(a,b){return rg(b)-rg(a)||a.px/psmRef(a.o)-b.px/psmRef(b.o)||b.cree-a.cree});
  return L;
}
function psmCompteTxt(){
  if(PSM.liste===null)return '';
  var tous=psmTous(), L=psmFiltres(tous), f=!!(psmNorm(PSM.q).trim()||PSM.genre!=='tout');
  if(!tous.length)return 'Aucune annonce pour l’instant';
  return (L.length?psPl(L.length,'annonce'):'Aucune annonce')+(f?' sur '+psNb(tous.length):'');
}
function psmResHTML(C){
  var P=C.P, moi=psmMoi();
  if(PSM.liste===null)return '<section class="ps-sec psm-att" aria-busy="true"><p class="ps-vide-t">Le marché des traders s’ouvre…</p></section>';
  var tous=psmTous();
  if(!tous.length)return psSec('Personne ne vend encore rien','Sois le premier : un objet de ton trésor, ton prix.',
    '<div class="psm-vide"><span class="ps-tu g">'+psI('agora')+'</span><button type="button" class="ps-b ps-recl" onclick="psmPage(\'vendre\')">Vendre un objet</button></div>','psm-sec-vide');
  var L=psmFiltres(tous);
  if(!L.length)return psSec('Aucune annonce ne correspond','Essaie un autre mot, un autre genre.',
    '<div class="psm-vide"><button type="button" class="ps-b" onclick="psmToutVoir()">Tout afficher</button></div>','psm-sec-vide');
  var achetables=L.filter(function(x){return x.vend!==moi&&!psmReserveAutre(x,moi)});
  var une=achetables.slice().sort(function(a,b){return psmScore(b)-psmScore(a)||b.cree-a.cree})[0];
  // les meilleures affaires : seulement sous le prix de la Néo-Agora (aucune, la section se tait)
  var rel=function(x){return psmPrixPour(x,moi)/psmRef(x.o)};
  var aff=achetables.filter(function(x){return x!==une&&rel(x)<1}).sort(function(a,b){return rel(a)-rel(b)||b.cree-a.cree}).slice(0,3);
  return (une?psmUneHTML(une,P):'')
    +(aff.length?psSec('Les meilleures affaires','Les prix les plus bas face à la Néo-Agora.','<ul class="psm-l psm-af">'+aff.map(function(x){return psmAffHTML(x,P)}).join('')+'</ul>','psm-sec-af'):'')
    +psSec('Toutes les annonces','','<div class="psm-c">'+L.map(function(x){return psmCarteHTML(x,P)}).join('')+'</div>','psm-sec-tout',
      '<span class="ps-fin">'+psPl(L.length,'annonce')+'</span>');
}
function psmUneHTML(L,P){
  var o=psObjet(L.o), moi=psmMoi(), prix=psmPrixPour(L,moi), ref=psmRef(L.o);
  return '<section class="ps-sec ps-sec-une psm-sec-une" aria-labelledby="psm-une-t"><div class="ps-une psm-une r-'+o.r+'" data-lid="'+esc(L.id)+'">'
    +'<span class="ps-une-ap">'+psApercuHTML(L.o,'l')+'</span>'
    +'<span class="ps-une-t"><span class="ps-sur" id="psm-une-t">'+psI('eclat')+'À la une du marché</span>'+psmCr(o)+'<b>'+esc(o.nom)+'</b>'
      +'<span class="psm-par"><span>Mis en vente par</span>'+cmAv(L.vend,L.vps,'s')+cmNomLien(L.vend,L.vps)+'</span>'
      +'<span class="ps-px psm-px">'+psDr(prix)+(psmPct(prix,ref)?'<em>'+psmPct(prix,ref)+'</em>':'')+'</span>'
      +'<span class="psm-ref">Prix à la Néo-Agora · '+psDr(ref)+'</span>'
      +'<span class="psm-fin">'+psI('temps')+'En vente jusqu’au '+psmDate(L.exp)+'</span>'
      +'<span class="psm-une-a">'+psmAchatBtn(L,P,true)+psmOffreBtn(L,P)+'</span>'
    +'</span></div></section>';
}
function psmAffHTML(L,P){
  var o=psObjet(L.o), R=PS_RARE[o.r], prix=psmPrixPour(L,psmMoi()), pct=psmPct(prix,psmRef(L.o));
  return '<li class="psm-li" data-lid="'+esc(L.id)+'"><span class="psm-v">'+psmVignette(L.o)+'</span>'
    +'<span class="psm-li-t"><b>'+esc(o.nom)+'</b><em><i class="ps-rd" style="--c:'+R.c+'"></i>'+R.nom+' · '+psmGenreNom(o.t)+' · '+esc(L.vps)+'</em></span>'
    +'<span class="psm-li-d"><span class="psm-li-px">'+psDr(prix)+(pct?'<em>'+pct+'</em>':'')+'</span>'+psmAchatBtn(L,P)+'</span></li>';
}
function psmCarteHTML(L,P){
  var o=psObjet(L.o), moi=psmMoi(), prix=psmPrixPour(L,moi), pct=psmPct(prix,psmRef(L.o));
  return '<div class="ps-agc psm-a r-'+o.r+(L.vend===moi?' moi':'')+'" data-lid="'+esc(L.id)+'">'
    +'<span class="ps-agc-ap">'+psApercuHTML(L.o,'m')+'</span>'+psmCr(o)+'<b>'+esc(o.nom)+'</b>'
    +'<span class="psm-a-v">'+cmAv(L.vend,L.vps,'xs')+'<span>'+esc(L.vps)+'</span></span>'
    +'<span class="psm-a-px">'+psDr(prix)+(pct?'<em>'+pct+'</em>':'')+'</span>'
    +'<span class="psm-a-b">'+psmAchatBtn(L,P)+psmOffreBtn(L,P,true)+'</span></div>';
}
function psmAchatBtn(L,P,grand){
  var moi=psmMoi(), o=psObjet(L.o);
  if(L.vend===moi)return '<span class="ps-cs ar">'+psI('agora')+'Ta mise en vente</span>';
  if(psmReserveAutre(L,moi))return '<span class="ps-cs">'+psI('verrou')+'Réservé jusqu’à '+psmJusqua(L.res.fin)+'</span>';
  if(psPossede(P,L.o))return '<span class="ps-cs fait">'+psI('coche')+'À toi</span>';
  var prix=psmPrixPour(L,moi), peut=P.dr>=prix, pour=psmPourMoi(L,moi);
  return '<button type="button" class="ps-b ps-recl'+(peut?'':' off')+'" onclick="psmAcheterClic(\''+esc(L.id)+'\',this)" aria-label="'+esc('Acheter '+o.nom+' à '+L.vps+' pour '+psNb(prix)+' Mint’or'+(pour?', le prix de ton offre':''))+'"'
    +(peut?'':' aria-disabled="true" data-tip="'+esc('Il te manque '+psNb(prix-P.dr)+' Mint’or')+'"')+'>'+(pour?'Ton prix · ':'')+'Acheter'+(grand?' · '+psDr(prix):'')+'</button>';
}
// « Faire une offre » : pas sur sa propre annonce, un objet déjà à soi, une annonce réservée, ni une annonce à son prix plancher
// (une offre doit être plus basse que le prix demandé, et pas sous le plancher : il n'en reste aucune).
function psmOffrable(L){return L.px>psmBornes(L.o).min}
function psmOffreBtn(L,P,petit){
  var moi=psmMoi();
  if(L.vend===moi||psPossede(P,L.o)||(L.res&&Date.now()<L.res.fin)||PSM.koOff==='regle'||!psmOffrable(L))return '';
  var O=(PSM.offE||[]).find(function(x){return x.lid===L.id&&x.etat==='ouverte'});
  if(O)return '<span class="ps-cs psm-of-att">Ton offre · '+psDr(O.px)+'</span>';
  return '<button type="button" class="'+(petit?'ps-lien':'ps-b')+'" onclick="psmOffrirClic(\''+esc(L.id)+'\')" aria-label="'+esc('Faire une offre pour '+psObjet(L.o).nom)+'">Faire une offre</button>';
}
function psmChercher(v){PSM.q=String(v||'').slice(0,80);psmListeMaj()}
function psmGenre(g){PSM.genre=g;psOnglet('agora')}
function psmTri(t){PSM.tri=t;psOnglet('agora')}
function psmToutVoir(){PSM.q='';PSM.genre='tout';psOnglet('agora');var q=document.getElementById('psm-q');if(q)q.focus({preventScroll:true})}

/* ── Vendre ── */
function psmVendreHTML(C){
  var P=C.P, nV=psmEnVente(P).length;
  var ids=Object.keys(P.inv).filter(function(id){return P.inv[id]&&psmEchangeable(id)})
    .sort(function(a,b){return PS_RARE[psObjet(b).r].rang-PS_RARE[psObjet(a).r].rang||psObjet(a).nom.localeCompare(psObjet(b).nom,'fr')});
  if(PSM.choix&&ids.indexOf(PSM.choix)<0)PSM.choix='';
  var S=psmProfil(), note='';
  if(!String(S.pseudo||'').trim())note='<p class="psm-note">'+psI('profil')+'<span>Choisis un pseudo pour vendre : le marché montre le nom du vendeur.</span><button type="button" class="ps-lien" onclick="psAller(\'presence\')">Ta présence'+psI('droite')+'</button></p>';
  else if(S.prive)note='<p class="psm-note">'+psI('verrou')+'<span>Passe ton profil en public pour vendre : le marché montre ton pseudo. Un profil privé peut acheter.</span><button type="button" class="ps-lien" onclick="psAller(\'photo\')">Mon profil'+psI('droite')+'</button></p>';
  else if(nV>=PSM_MAX)note='<p class="psm-note">'+psI('temps')+'<span>Tu as déjà '+PSM_MAX+' objets en vente : attends qu’un parte, ou retires-en un.</span><button type="button" class="ps-lien" onclick="psmPage(\'ventes\')">Mes ventes'+psI('droite')+'</button></p>';
  var grille=ids.length?'<ul class="psm-obs">'+ids.map(function(id){var o=psObjet(id), R=PS_RARE[o.r], on=PSM.choix===id, pt=psmPorte(P,id);
      return '<li><button type="button" class="psm-ob r-'+o.r+(on?' on':'')+(pt?' porte':'')+'" aria-pressed="'+on+'" onclick="psmChoisir(\''+id+'\')">'
        +'<span class="psm-ob-ap">'+psApercuHTML(id,'m')+'</span><span class="ps-cr"><i class="ps-rd" style="--c:'+R.c+'"></i>'+R.nom+'</span><b>'+esc(o.nom)+'</b>'
        +(pt?'<span class="ps-cs">'+psI('coche')+'Porté</span>':'<span class="psm-ob-px">'+psDr(psmRef(id))+'</span>')+'</button></li>'}).join('')+'</ul>'
    :'<p class="ps-vide-t">Rien à vendre pour l’instant : les objets des coffres et de la Néo-Agora se vendent ici.</p>';
  var g=psSec('Vendre un objet','Il part en dépôt chez Hermès : il quitte ton trésor le temps de la vente, et y revient si personne ne l’achète en 7 jours.',
      note+grille+'<p class="psm-lie">'+psI('verrou')+'Les objets de départ et ceux de la piste restent liés à toi : ils ne se vendent pas.</p>','psm-sec-v',
      '<span class="ps-fin">'+nV+' / '+PSM_MAX+' en vente</span>');
  var f=PSM.choix?psSec('Ton prix','',psmFormHTML(C,PSM.choix),'psm-sec-f'):psSec('Ton prix','','<p class="ps-vide-t">Choisis un objet : tu fixes ton prix, Minotor te dit ce que tu recevras.</p>','psm-sec-f');
  return '<div class="psm-vg"><div class="psm-vg-m">'+g+'</div><aside class="psm-vg-f" aria-label="Ton prix">'+f+'</aside></div>';
}
function psmPxLu(v){var s=String(v==null?'':v).replace(/[\s  .]/g,'').replace(/,.*$/,'');return /^\d{1,7}$/.test(s)?Number(s):NaN}
function psmFormHTML(C,id){
  var P=C.P, o=psObjet(id), B=psmBornes(id), pt=psmPorte(P,id);
  var v=PSM.px[id]!=null?String(PSM.px[id]):String(B.ref), px=psmPxLu(v), bon=px>=B.min&&px<=B.max;
  var nV=psmEnVente(P).length, bloque=pt||!psmPublic()||nV>=PSM_MAX;
  return '<div class="psm-f" id="psm-f">'
    +'<div class="psm-f-h"><span class="psm-f-ap">'+psApercuHTML(id,'l')+'</span><span class="psm-f-t">'+psmCr(o)+'<b>'+esc(o.nom)+'</b>'
      +'<span class="psm-f-ref">Prix de référence '+psDr(B.ref)+'</span></span></div>'
    +(pt?'<p class="psm-note">'+psI('coche')+'<span>Tu le portes : choisis-en un autre d’abord.</span><button type="button" class="ps-b" onclick="psmRetirerPorte(\''+id+'\')">Le retirer</button></p>':'')
    +'<label class="psm-f-l" for="psm-px">Ton prix en Mint’or</label>'
    +'<div class="psm-pxr"><button type="button" class="ps-b ps-rond" onclick="psmPxPas(-1)" aria-label="Baisser le prix de 10 %">−</button>'
      +'<span class="psm-pxc">'+psI('drachme')+'<input id="psm-px" type="text" inputmode="numeric" autocomplete="off" spellcheck="false" maxlength="7" value="'+esc(v)+'" aria-describedby="psm-px-d psm-px-e" aria-invalid="'+(!bon)+'" oninput="psmPxSaisie(this.value)" onkeydown="if(event.key===\'Enter\'){event.preventDefault();psmVendreClic()}"></span>'
      +'<button type="button" class="ps-b ps-rond" onclick="psmPxPas(1)" aria-label="Monter le prix de 10 %">+</button></div>'
    +'<div class="psm-pxp" role="group" aria-label="Prix proposés">'+[['Référence',1],['+20 %',1.2],['+50 %',1.5]].map(function(x){
      return '<button type="button" class="ps-b" onclick="psmPxFixe('+x[1]+')">'+x[0]+'</button>'}).join('')+'</div>'
    +'<dl class="psm-calc"><div><dt>La dîme d’Hermès (10 %)</dt><dd id="psm-dime">'+(bon?'−'+psDr(psmDime(px)):'—')+'</dd></div>'
      +'<div class="tot"><dt>Tu recevras</dt><dd id="psm-net">'+(bon?psDr(psmNet(px)):'—')+'</dd></div></dl>'
    +'<p class="psm-f-d" id="psm-px-d">Entre '+psNb(B.min)+' et '+psNb(B.max)+' Mint’or. En vente 7 jours, puis il revient dans ton trésor.</p>'
    +'<p class="psm-err" id="psm-px-e" role="alert">'+(bon||!v?'':'Entre '+psNb(B.min)+' Mint’or'+' et '+psNb(B.max)+' Mint’or')+'</p>'
    +'<button type="button" class="ps-b ps-recl psm-go" onclick="psmVendreClic()"'+(bloque?' aria-disabled="true"':'')+'>Mettre en vente</button>'
  +'</div>';
}
function psmChoisir(id){
  PSM.choix=PSM.choix===id?'':id;
  psOnglet('agora');
  if(!PSM.choix)return;
  setTimeout(function(){var f=document.getElementById('psm-f'), i=document.getElementById('psm-px');if(!f)return;
    if(window.innerWidth<=980){var r=f.getBoundingClientRect();if(r.top>window.innerHeight*.6||r.bottom<0)f.scrollIntoView({block:'center',behavior:psCalmeU()?'auto':'smooth'})}
    if(i&&window.innerWidth>980)i.focus({preventScroll:true})},60);
}
function psmPxSaisie(v){
  var id=PSM.choix;if(!id)return;PSM.px[id]=String(v);
  var B=psmBornes(id), px=psmPxLu(v), bon=px>=B.min&&px<=B.max;
  var d=document.getElementById('psm-dime'), n=document.getElementById('psm-net'), e=document.getElementById('psm-px-e'), i=document.getElementById('psm-px');
  if(d)d.innerHTML=bon?'−'+psDr(psmDime(px)):'—';
  if(n)n.innerHTML=bon?psDr(psmNet(px)):'—';
  if(e)e.textContent=bon||!String(v).trim()?'':'Entre '+psNb(B.min)+' Mint’or'+' et '+psNb(B.max)+' Mint’or';
  if(i)i.setAttribute('aria-invalid',String(!bon));
}
function psmPxPose(px){var i=document.getElementById('psm-px');if(i)i.value=String(px);psmPxSaisie(String(px))}
function psmPxPas(s){
  var id=PSM.choix;if(!id)return;var B=psmBornes(id), px=psmPxLu(PSM.px[id]!=null?PSM.px[id]:B.ref);if(!(px>0))px=B.ref;
  var nv=Math.round(px*(1+s*.1)/10)*10;if(nv===px)nv=px+s*10;
  psmPxPose(Math.max(B.min,Math.min(B.max,nv)));
}
function psmPxFixe(k){var id=PSM.choix;if(!id)return;var B=psmBornes(id);psmPxPose(Math.max(B.min,Math.min(B.max,Math.round(B.ref*k/10)*10)))}
function psmErreur(t){var e=document.getElementById('psm-px-e');if(e)e.textContent=t}
// Retirer l'objet qu'on porte (pour pouvoir le vendre).
function psmRetirerPorte(id){
  if(!psPeut())return;var P=psEtat();
  Object.keys(P.eq).forEach(function(k){if(P.eq[k]===id){if(k==='k')P.eq.k='k-labyrinthe';else delete P.eq[k]}});
  psChange(true);
  setTimeout(function(){var i=document.getElementById('psm-px');if(i)i.focus({preventScroll:true})},40);
}
async function psmVendreClic(){
  var id=PSM.choix;if(!id)return;
  var b=document.querySelector('#psm-f .psm-go');if(b&&b.dataset.occ)return;
  var i=document.getElementById('psm-px'), px=psmPxLu(i?i.value:PSM.px[id]), B=psmBornes(id), o=psObjet(id);
  if(!(px>=B.min&&px<=B.max)){psmErreur('Entre '+psNb(B.min)+' Mint’or'+' et '+psNb(B.max)+' Mint’or');if(i)i.focus();return}
  if(b){b.dataset.occ='1';b.setAttribute('aria-busy','true')}
  var r=await psmVendre(id,px);
  if(b){delete b.dataset.occ;b.removeAttribute('aria-busy')}
  if(r.ok){
    PSM.choix='';delete PSM.px[id];
    psToast({t:o.nom+' est en vente',b:''+psNb(px)+' Mint’or'+' jusqu’au '+psmDate(Date.now()+PSM_JOURS*864e5)+'. S’il part, tu reçois '+psNb(psmNet(px))+' Mint’or'+'.',ap:psApercuHTML(id,'s')});
    psmPage('ventes',true);return;
  }
  var t={porte:'Tu le portes : choisis-en un autre d’abord',max:'Tu as déjà '+PSM_MAX+' objets en vente',prive:'Passe ton profil en public pour vendre : le marché montre ton pseudo',
    lie:'Cet objet reste lié à toi : il ne se vend pas',absent:'Cet objet n’est plus dans ton trésor',bornes:'Entre '+psNb(B.min)+' Mint’or'+' et '+psNb(B.max)+' Mint’or',
    reseau:'La mise en vente n’est pas partie : vérifie ta connexion. '+o.nom+' reste dans ton trésor.',ferme:'Le marché des traders est fermé pour l’instant'}[r.err]||'';
  if(r.err==='regle'){psToast({t:'Le marché des traders n’est pas encore ouvert',b:esc(o.nom)+' reste dans ton trésor.',ap:psApercuHTML(id,'s')});psOnglet('agora');return}
  if(r.err==='reseau')psToast({t:'Pas encore en vente',b:esc(t),ap:psApercuHTML(id,'s')});
  psOnglet('agora');psmErreur(t);
}

/* ── Mes ventes ── */
function psmVentesHTML(C){
  var P=C.P, M=psmTraces(P), now=Date.now();
  var L=Object.keys(M).map(function(k){var m=M[k];return psmIdOk(k)&&m&&typeof m==='object'&&psObjet(m.o)?Object.assign({lid:k},m):null}).filter(Boolean);
  var parT=function(a,b){return (b.tf||b.tc||b.ts||0)-(a.tf||a.tc||a.ts||0)};
  var enV=L.filter(function(m){return m.k==='v'&&(m.e==='envoi'||m.e==='ouvert')}).sort(parT);
  var vendus=L.filter(function(m){return m.k==='v'&&(m.e==='paye'||m.e==='fini')}).sort(parT);
  var rendus=L.filter(function(m){return m.k==='v'&&m.e==='rendu'}).sort(parT);
  var achats=L.filter(function(m){return m.k==='a'&&m.e!=='rendu'}).sort(parT);
  // le genre d'abord : deux objets peuvent porter le même nom (un cadre et un habillage « Marbre du parquet »)
  var ligne=function(m,sous,droite){var o=psObjet(m.o);
    return '<li class="psm-li" data-lid="'+esc(m.lid)+'"><span class="psm-v">'+psmVignette(m.o)+'</span><span class="psm-li-t"><b>'+esc(o.nom)+'</b><em>'+psmGenreNom(o.t)+' · '+sous+'</em></span><span class="psm-li-d">'+droite+'</span></li>'};
  var sEnV=enV.length?'<ul class="psm-l">'+enV.map(function(m){
      var A=(PSM.mes||[]).find(function(x){return x.id===m.lid}), res=A&&A.res&&now<A.res.fin?A.res:null, o=psObjet(m.o);
      var nO=(PSM.offR||[]).filter(function(x){return x.lid===m.lid&&x.etat==='ouverte'}).length;
      var sous=m.e==='envoi'?'En route vers le marché…':'Jusqu’au '+psmDate(A?A.exp:(m.ts||now)+PSM_JOURS*864e5)
        +(res?' · réservé à '+esc(psmNom(res.a))+' à '+psNb(res.px)+' Mint’or'+' jusqu’à '+psmJusqua(res.fin):'')
        +(nO?' · <button type="button" class="ps-lien psm-lien-o" onclick="psmPage(\'offres\')">'+psPl(nO,'offre')+'</button>':'');
      return ligne(m,sous,psDr(m.px)+(m.e==='ouvert'?'<button type="button" class="ps-b" onclick="psmRetirerClic(\''+esc(m.lid)+'\')" aria-label="'+esc('Retirer '+o.nom+' du marché')+'">Retirer</button>':''));
    }).join('')+'</ul>'
    :'<div class="psm-vide"><p class="ps-vide-t">Rien en vente pour l’instant.</p><button type="button" class="ps-b ps-recl" onclick="psmPage(\'vendre\')">Vendre un objet</button></div>';
  var out=psSec('En vente','Tant qu’un objet est en vente, il compte dans ton trésor : il ne peut pas t’arriver en double.',sEnV,'psm-sec-env','<span class="ps-fin">'+enV.length+' / '+PSM_MAX+'</span>');
  if(vendus.length)out+=psSec('Vendus','Ce qui te revient, après la dîme d’Hermès.','<ul class="psm-l">'+vendus.map(function(m){
      return ligne(m,'Vendu à '+esc(m.q||'un trader')+' · '+psmDate(m.tf||m.tc||now),m.e==='paye'||m.e==='fini'?'<span class="psm-plus">+'+psDr(m.n||psmNet(m.px||0))+'</span>':'')}).join('')+'</ul>','psm-sec-vd');
  if(rendus.length)out+=psSec('Revenus dans ton trésor','','<ul class="psm-l">'+rendus.map(function(m){
      return ligne(m,'Revenu le '+psmDate(m.tf||m.tc||now),'<span class="ps-cs">'+psI('coche')+'Au trésor</span>')}).join('')+'</ul>','psm-sec-rd');
  if(achats.length)out+=psSec('Mes achats','','<ul class="psm-l">'+achats.map(function(m){
      return ligne(m,m.e==='envoi'?'Achat en cours…':'Acheté à '+esc(m.q||'un trader')+' · '+psmDate(m.tf||m.tc||now),psDr(m.px||0))}).join('')+'</ul>','psm-sec-ac');
  return out;
}
function psmRetirerClic(lid){return psmUnGeste('l:'+lid,async function(){
  var m=psmTrace(psEtat(),lid);if(!m)return;var o=psObjet(m.o)||{nom:'cet objet'};
  var ok=typeof jdConfirmer==='function'?await jdConfirmer({titre:'Retirer '+o.nom+' du marché ?',texte:'Il revient tout de suite dans ton trésor. Les offres reçues pour lui sont refusées.',ok:'Retirer',annuler:'Le laisser en vente'}):true;
  if(!ok)return;
  var r=await psmRetirer(lid);
  if(r.ok)psToast({t:o.nom,b:'De retour dans ton trésor.',ap:psApercuHTML(m.o,'s')});
  else if(r.err==='parti')psToast({t:'Trop tard',b:esc(o.nom)+' vient de partir : tes Mint’or arrivent.',ap:psI('drachme')});
  else if(r.err==='reseau')psToast({t:'Pas retiré',b:'Vérifie ta connexion, puis réessaie.',ap:psI('agora')});
  psmVueMaj();
})}

/* ── Les offres ── */
function psmOffresHTML(C){
  if(PSM.koOff==='regle')return psmFermeHTML('offres');
  var P=C.P, moi=psmMoi(), now=Date.now();
  if(PSM.offR===null&&PSM.offE===null)return '<section class="ps-sec psm-att" aria-busy="true"><p class="ps-vide-t">Les offres arrivent…</p></section>';
  var parC=function(a,b){return b.cree-a.cree};
  var R=(PSM.offR||[]).filter(function(x){return x.a===moi&&psObjet(x.o)&&(x.etat==='ouverte'||now-x.cree<7*864e5)}).sort(parC);
  var E=(PSM.offE||[]).filter(function(x){return x.de===moi&&psObjet(x.o)&&(x.etat==='ouverte'||now-x.cree<7*864e5)}).sort(parC);
  var ligne=function(x,titre,sous,droite){return '<li class="psm-li psm-of '+x.etat+'" data-oid="'+esc(x.id)+'"><span class="psm-v">'+psmVignette(x.o)+'</span><span class="psm-li-t"><b>'+titre+'</b><em>'+sous+'</em></span><span class="psm-li-d">'+droite+'</span></li>'};
  var demande=function(lid){var m=psmTrace(P,lid);return m&&m.k==='v'?m.px:0};
  var sR=R.length?'<ul class="psm-l">'+R.map(function(x){var o=psObjet(x.o), d=demande(x.lid), A=(PSM.mes||[]).find(function(L){return L.id===x.lid});
      var dr=x.etat==='ouverte'?'<button type="button" class="ps-b ps-recl" onclick="psmAccepterClic(\''+esc(x.id)+'\',this)" aria-label="'+esc('Accepter l’offre de '+x.dps+' : '+psNb(x.px)+' Mint’or pour '+o.nom)+'">Accepter</button>'
          +'<button type="button" class="ps-lien" onclick="psmRefuserClic(\''+esc(x.id)+'\')" aria-label="'+esc('Refuser l’offre de '+x.dps)+'">Refuser</button>'
        :x.etat==='acceptee'?'<span class="ps-cs fait">'+psI('coche')+'Acceptée'+(A&&A.res&&A.res.oid===x.id&&now<A.res.fin?' · réservé jusqu’à '+psmJusqua(A.res.fin):'')+'</span>'
        :'<span class="ps-cs">'+(x.etat==='annulee'?'Retirée':'Refusée')+'</span>';
      return ligne(x,'<span class="psm-of-q">'+esc(x.dps)+'</span> propose '+psDr(x.px),'pour '+esc(o.nom)+(d?' · tu demandes '+psNb(d)+' Mint’or':'')+' · '+psmDate(x.cree),dr)}).join('')+'</ul>'
    :'<p class="ps-vide-t">Aucune offre reçue. Quand un trader propose un prix pour un de tes objets en vente, tu l’acceptes ou tu la refuses ici.</p>';
  var sE=E.length?'<ul class="psm-l">'+E.map(function(x){var o=psObjet(x.o), m=psmTrace(P,x.lid), r=PSM.resE[x.lid]&&PSM.resE[x.lid].L, dr;
      if(x.etat==='ouverte')dr='<span class="ps-cs">En attente</span><button type="button" class="ps-lien" onclick="psmRetirerOffreClic(\''+esc(x.id)+'\')" aria-label="'+esc('Retirer ton offre pour '+o.nom)+'">Retirer</button>';
      else if(x.etat==='acceptee'&&m&&m.k==='a')dr='<span class="ps-cs fait">'+psI('coche')+'Achetée</span>';
      else if(x.etat==='acceptee'&&r&&psmPourMoi(r,moi)&&psmVisible(r)){var peut=P.dr>=r.res.px;
        dr='<span class="ps-cs fait">'+psI('coche')+'Acceptée</span><button type="button" class="ps-b ps-recl'+(peut?'':' off')+'" onclick="psmAcheterClic(\''+esc(x.lid)+'\',this)" aria-label="'+esc('Acheter '+o.nom+' maintenant pour '+psNb(r.res.px)+' Mint’or')+'"'
          +(peut?'':' aria-disabled="true" data-tip="'+esc('Il te manque '+psNb(r.res.px-P.dr)+' Mint’or')+'"')+'>Acheter maintenant</button>'}
      else if(x.etat==='acceptee')dr='<span class="ps-cs">Réservation finie</span>';
      else dr='<span class="ps-cs">'+(x.etat==='annulee'?'Retirée':'Refusée')+'</span>';
      var sous='pour '+esc(o.nom)+' · à '+esc(psmNom(x.a))+(x.etat==='acceptee'&&r&&psmPourMoi(r,moi)?' · réservé pour toi jusqu’à '+psmJusqua(r.res.fin):' · '+psmDate(x.cree));
      return ligne(x,'Ton offre · '+psDr(x.px),sous,dr)}).join('')+'</ul>'
    :'<p class="ps-vide-t">Aucune offre envoyée. Sur une annonce, « Faire une offre » propose ton prix au vendeur : s’il accepte, l’objet t’est réservé 24 h.</p>';
  return psSec('Reçues','Accepter réserve l’objet 24 h à son auteur, à son prix ; les autres offres sur lui sont refusées.',sR,'psm-sec-or',
      '<span class="ps-fin">'+psPl(R.filter(function(x){return x.etat==='ouverte'}).length,'offre')+' en attente</span>')
    +psSec('Envoyées','Une offre ne bloque pas tes Mint’or : tu paies seulement si tu achètes.',sE,'psm-sec-oe',
      '<span class="ps-fin">'+(E.filter(function(x){return x.etat==='ouverte'}).length)+' / '+PSM_OFFRES+'</span>');
}

/* ═══ LES GESTES ═══ */
// L'annonce relue avant le geste (hors de la page du marché, l'écoute est coupée : une copie gardée peut ignorer une réservation).
async function psmAnnonceFraiche(lid){
  var x=PSM.ecoute?(PSM.liste||[]).find(function(L){return L.id===lid}):null;if(x)return x;
  return await psmLireAnnonce(lid)||psmAnnonce(lid);
}
function psmAcheterClic(lid,b){return psmUnGeste('l:'+lid,async function(){
  var L=await psmAnnonceFraiche(lid);
  var P=psEtat(), moi=psmMoi();
  if(!L||!psmVisible(L)){psToast({t:'Plus en vente',b:'Cette annonce vient de se fermer.',ap:psI('agora')});psmVueMaj();return}
  var o=psObjet(L.o), prix=psmPrixPour(L,moi);
  if(psPossede(P,L.o)){psToast({t:'Déjà à toi',b:esc(o.nom)+' est dans ton trésor.',ap:psApercuHTML(L.o,'s')});return}
  if(P.dr<prix){psToast({t:'Il te manque '+psNb(prix-P.dr)+' Mint’or',b:'Les défis, la piste et les succès en rapportent.',ap:psI('drachme')});return}
  if(b&&b.getAttribute('aria-disabled')==='true')return;
  var ok=typeof jdConfirmer==='function'?await jdConfirmer({titre:'Acheter '+o.nom+' ?',texte:'Tu paies '+psNb(prix)+' Mint’or à '+L.vps+'. L’objet entre dans ton trésor.',ok:'Acheter',annuler:'Garder mes Mint’or'}):true;
  if(!ok)return;
  var r=await psmAcheter(L);
  if(r.ok){psToast({t:o.nom,b:'À toi · acheté à '+esc(L.vps)+(r.doublon?' (déjà à toi : +'+psNb(r.dr)+' Mint’or)':'')+'.',ap:psApercuHTML(L.o,'s')});psmVueMaj();return}
  if(r.err==='parti'){if(typeof jdAlerte==='function')jdAlerte({titre:'Trop tard',texte:'Quelqu’un l’a acheté juste avant toi : tes Mint’or te sont rendus.',type:'info'});psmVueMaj();return}
  if(r.err==='prix'){if(typeof jdAlerte==='function')jdAlerte({titre:'Ta réservation est finie',texte:'Le prix est revenu à '+psNb(r.prix)+' Mint’or : tes Mint’or te sont rendus.',type:'info'});psmVueMaj();return}
  if(r.err==='incertain'){psToast({t:'On vérifie ton achat',b:'La connexion a sauté : rien ne se perd, ton achat se règle dès qu’elle revient.',ap:psI('agora'),ms:4200});return}
  if(r.err==='dr'){psToast({t:'Il te manque '+psNb(r.manque)+' Mint’or',b:'Les défis, la piste et les succès en rapportent.',ap:psI('drachme')});return}
  if(r.err==='deja'){psToast({t:'Déjà à toi',b:esc(o.nom)+' est dans ton trésor.',ap:psApercuHTML(L.o,'s')});return}
  if(r.err==='reservee'){psToast({t:'Réservé',b:'Un autre trader a la main sur cet objet jusqu’à '+psmJusqua(L.res.fin)+'.',ap:psI('verrou')});return}
  if(r.err==='reseau'){psToast({t:'Pas acheté',b:'Vérifie ta connexion, puis réessaie.',ap:psI('agora')})}
})}
function psmOffrirClic(lid){return psmUnGeste('l:'+lid,async function(){
  var L=await psmAnnonceFraiche(lid), P=psEtat();
  if(!L||!psmVisible(L)){psToast({t:'Plus en vente',b:'Cette annonce vient de se fermer.',ap:psI('agora')});psmVueMaj();return}
  var o=psObjet(L.o), B=psmBornes(L.o), sug=Math.max(B.min,Math.round(L.px*.85/10)*10);if(sug>=L.px)sug=B.min;
  if(!psmOffrable(L)){psToast({t:'Déjà à son prix le plus bas',b:esc(o.nom)+' est à '+psNb(L.px)+' Mint’or'+' : on ne peut pas proposer moins.',ap:psApercuHTML(L.o,'s')});psmVueMaj();return}
  if(typeof jdDemander!=='function')return;
  var v=await jdDemander({titre:'Ta proposition pour '+o.nom,texte:'Le vendeur demande '+psNb(L.px)+' Mint’or'+'. S’il accepte, l’objet t’est réservé 24 h à ton prix.',
    type:'number',etiquette:'Ton prix en Mint’or',valeur:String(sug),ph:String(sug),ok:'Envoyer l’offre',annuler:'Annuler',requis:true});
  if(v==null)return;
  var px=psmPxLu(v);
  var r=await psmOffrir(L,px);
  if(r.ok){psToast({t:'Offre envoyée',b:esc(L.vps)+' la voit : s’il accepte, '+esc(o.nom)+' t’est réservé 24 h à '+psNb(px)+' Mint’or'+'.',ap:psApercuHTML(L.o,'s')});psmVueMaj();return}
  var t={bornes:'Propose entre '+psNb(B.min)+' Mint’or'+' et '+psNb(L.px-1)+' Mint’or'+'.',dr:'Il te manque '+psNb(r.manque||0)+' Mint’or pour ce prix.',double:'Tu as déjà une offre en attente pour cet objet.',
    max:'Tu as déjà '+PSM_OFFRES+' offres en attente : retires-en une dans « Offres ».',deja:'Cet objet est déjà dans ton trésor.',reservee:'Cet objet est réservé à un autre trader pour l’instant.',
    parti:'Cette annonce vient de se fermer.',regle:'Les offres ne sont pas encore ouvertes.',reseau:'L’offre n’est pas partie : vérifie ta connexion.',
    plancher:'Cet objet est déjà à son prix le plus bas.'}[r.err]||'L’offre n’est pas partie.';
  if(typeof jdAlerte==='function')jdAlerte({titre:'Offre non envoyée',texte:t,type:'info'});
})}
function psmAccepterClic(oid,b){return psmUnGeste('o:'+oid,async function(){
  var x=(PSM.offR||[]).find(function(O){return O.id===oid});if(!x)return;var o=psObjet(x.o)||{nom:'cet objet'};
  var ok=typeof jdConfirmer==='function'?await jdConfirmer({titre:'Accepter l’offre de '+x.dps+' ?',
    texte:o.nom+' lui est réservé 24 h à '+psNb(x.px)+' Mint’or : s’il l’achète, tu reçois '+psNb(psmNet(x.px))+' Mint’or (après la dîme d’Hermès). Les autres offres sur cet objet sont refusées.',ok:'Accepter',annuler:'Pas maintenant'}):true;
  if(!ok)return;
  if(b){b.setAttribute('aria-busy','true')}
  var r=await psmAccepter(oid);
  if(r.ok)psToast({t:'Offre acceptée',b:esc(o.nom)+' est réservé à '+esc(x.dps)+' jusqu’à '+psmJusqua(Date.now()+PSM_RES)+'.',ap:psApercuHTML(x.o,'s')});
  else psToast({t:'Offre non acceptée',b:{vendue:'L’objet n’est plus en vente.',reservee:'L’objet est déjà réservé à un autre trader.',partie:'Cette offre n’est plus ouverte.'}[r.err]||'Vérifie ta connexion, puis réessaie.',ap:psI('agora')});
  await psmRegler(true);psmVueMaj();
})}
function psmRefuserClic(oid){return psmUnGeste('o:'+oid,async function(){
  var x=(PSM.offR||[]).find(function(O){return O.id===oid});if(!x)return;
  if(await psmOffreEtat(oid,'refusee')){x.etat='refusee';psToast({t:'Offre refusée',b:esc(x.dps)+' le saura.',ap:psI('agora')})}
  else psToast({t:'Pas refusée',b:'Vérifie ta connexion, puis réessaie.',ap:psI('agora')});
  psmVueMaj();
})}
function psmRetirerOffreClic(oid){return psmUnGeste('o:'+oid,async function(){
  var x=(PSM.offE||[]).find(function(O){return O.id===oid});if(!x)return;
  if(await psmOffreEtat(oid,'annulee')){x.etat='annulee';psToast({t:'Offre retirée',b:'Elle ne compte plus.',ap:psI('agora')})}
  else psToast({t:'Pas retirée',b:'Vérifie ta connexion, puis réessaie.',ap:psI('agora')});
  psmVueMaj();
})}
// Ouvrir « Vendre » avec un objet déjà choisi (le Trésor l'appelle) ; rien quand le marché est coupé ou sans ses règles.
function psmVendreOuvrir(id){
  if(!PSM_ON||PSM.ko==='regle')return false;
  PSU.ag2='vendre';PSM.choix=id&&psmEchangeable(id)?id:'';
  var dans=typeof currentView!=='undefined'&&currentView==='commu'&&typeof soc!=='undefined'&&soc.onglet==='pass'&&!!document.getElementById('ps');
  if(dans)psOnglet('agora');else psOuvrir('agora');
  setTimeout(function(){var n=document.getElementById('psm-nav');if(n){var r=n.getBoundingClientRect();if(r.top<0||r.top>window.innerHeight*.7)n.scrollIntoView({block:'start',behavior:psCalmeU()?'auto':'smooth'})}
    var i=document.getElementById('psm-px')||document.getElementById('psm-t-vendre');if(i)i.focus({preventScroll:true})},140);
  return true;
}

/* ═══ LES CROCHETS ═══ */
(function(){
  // La Néo-Agora : la sous-navigation, la vitrine des dieux (inchangée) ou une page du marché.
  if(typeof psAgoraHTML==='function'){var bA=psAgoraHTML;psAgoraHTML=function(C){
    if(!PSM_ON)return bA.apply(this,arguments);
    if(!PSM_PAGES.some(function(x){return x[0]===PSU.ag2}))PSU.ag2='vitrine';
    var corps=PSU.ag2==='vitrine'?bA.apply(this,arguments):psmPageHTML(C);
    return psmNavHTML()+'<div class="psm-page" id="psm-page" role="tabpanel" aria-labelledby="psm-t-'+PSU.ag2+'">'+corps+'</div>'}}
  // Les onglets du Pass et son rendu : l'écoute du marché suit la page ; à l'ouverture du Pass, le règlement.
  if(typeof psOnglet==='function'){var bO=psOnglet;psOnglet=function(){var r=bO.apply(this,arguments);try{psmApres()}catch(e){}return r}}
  if(typeof psRendre==='function'){var bR=psRendre;psRendre=function(){var r=bR.apply(this,arguments);try{psmApres();psmRegler()}catch(e){}return r}}
  if(typeof psTicMaj==='function'){var bT=psTicMaj;psTicMaj=function(){var r=bT.apply(this,arguments);try{if(PSM.ecoute&&!psmSurMarche())psmTaire()}catch(e){}return r}}
  // Quitter la Communauté par le menu (sa vue reste dans la page, cachée) ou se déconnecter : l'écoute s'arrête tout de suite.
  if(typeof switchView==='function'){var bS=switchView;window.switchView=function(v){var r=bS.apply(this,arguments);try{if(PSM.ecoute&&(v!=='commu'||!psmSurMarche()))psmTaire()}catch(e){}return r}}
  if(typeof logout==='function'){var bX=logout;logout=function(){try{psmTaire()}catch(e){}return bX.apply(this,arguments)}}
  // La vue du Pass redessinée (un geste fini, un règlement, un changement du Pass) : le focus d'un bouton du marché ne tombe pas,
  // le genre et le tri choisis restent en vue dans leur bande.
  if(typeof psMajVue==='function'){var bM=psMajVue;psMajVue=function(){var d=null;try{d=psmFocusLu()}catch(e){}var r=bM.apply(this,arguments);try{psmFocusRendu(d);psmSegCaler()}catch(e){}return r}}
  // Le Grand Livre : les mouvements du marché, l'objet par son identifiant (son nom d'aujourd'hui).
  if(typeof psTxLib==='function'){var bL=psTxLib;psTxLib=function(t){
    if(t&&typeof t.k==='string'&&t.k.indexOf('mk-')===0){var o=t.o&&psObjet(t.o);if(o){
      if(t.k==='mk-vente')return o.nom+' mis en vente';
      if(t.k==='mk-vendu')return o.nom+' vendu à '+(t.q||'un trader');
      if(t.k==='mk-achat')return o.nom+' acheté à '+(t.q||'un trader');
      if(t.k==='mk-retour')return o.nom+' revenu dans ton trésor'}}
    return bL.apply(this,arguments)}}
  // Les notifications du marché : ce qu'elles disent, où elles mènent (la Néo-Agora, sur la bonne page).
  if(typeof ntfContenu==='function'){var bC=ntfContenu;ntfContenu=function(x){
    if(x&&x.t==='pass'&&typeof x.quoi==='string'&&x.quoi.indexOf('mk-')===0){
      var o=psObjet(x.o), nom=esc(o?o.nom:'Un objet'), ps=esc(x.ps||'Un trader');
      if(x.quoi==='mk-vente')return {t:'Vendu',b:'<b>'+nom+'</b> est parti à '+ps+' : +'+psNb(x.n)+' Mint’or (après la dîme d’Hermès).',a:['pass','agora','ventes']};
      if(x.quoi==='mk-offre')return {t:'Nouvelle offre',b:'<b>'+ps+'</b> propose '+psNb(x.px)+' Mint’or'+' pour '+nom+'.',a:['pass','agora','offres']};
      if(x.quoi==='mk-offre-ok')return {t:'Offre acceptée',b:'<b>'+ps+'</b> te réserve '+nom+' 24 h à '+psNb(x.px)+' Mint’or'+'. Achète-le maintenant dans la Néo-Agora.',a:['pass','agora','offres']};
      if(x.quoi==='mk-offre-non')return {t:'Offre refusée',b:'Ton offre de '+psNb(x.px)+' Mint’or'+' pour '+nom+' n’a pas été retenue.',a:['pass','agora','offres']};
    }
    return bC.apply(this,arguments)}}
  if(typeof notifAller==='function'){var bN=notifAller;notifAller=function(type,id,x){
    if(type==='pass'&&id==='agora'&&PSM_ON){if(typeof notifFermer==='function')notifFermer();PSU.ag2=PSM_PAGES.some(function(p){return p[0]===x})?x:'marche';psOuvrir('agora');return}
    return bN.apply(this,arguments)}}
  // Le règlement : à chaque relevé de la cloche (toutes les 5 min), et à l'arrivée.
  if(typeof notifRafraichir==='function'){var bF=notifRafraichir;notifRafraichir=async function(){var r=await bF.apply(this,arguments);try{psmRegler()}catch(e){}return r}}
  if(typeof enterApp==='function'){var bE=enterApp;enterApp=async function(){var r=await bE.apply(this,arguments);try{setTimeout(function(){psmRegler(true)},2600)}catch(e){}return r}}
})();
