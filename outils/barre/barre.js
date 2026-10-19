
/* ═══ LA BARRE DU HAUT : MENU DU COMPTE ET NOTIFICATIONS ═══
   La photo et le pseudo ouvrent un menu (survol ou clic) : « Mon profil » et
   « Déconnexion ». La cloche ouvre les notifications, calculées sur les données
   de la Communauté déjà publiques — demandes d'abonnement, nouveaux abonnés,
   likes et commentaires sur mes posts, et pour les admins les signalements.
   L'état (ce qui a déjà été vu) vit dans users/{uid}.notifs :
   {init, vu, abonnes:[uid], posts:{pid:{v:[uid],c:n}}, rep:n, liste:[{id,t,ts,…}], annonces (false = coupées),
   nv:{clé d'une annonce déjà notifiée: instant}}. */
var notif={ouvert:false,pub:null,posts:null,lu:0,charge:false,dem:[]};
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
async function notifLire(){
  var F=window.fbFns, db=window.fbDb; if(!F||!db||!currentUser)return false;
  var lire=async function(q){var s=await F.getDocs(q),l=[];s.forEach(function(x){l.push(Object.assign({id:x.id,uid:x.id},x.data()))});return l};
  try{
    var r=await Promise.all([
      lire(F.collection(db,'public')).catch(function(){return null}),
      (F.query?lire(F.query(F.collection(db,'posts'),F.orderBy('cree','desc'),F.limit(80))):lire(F.collection(db,'posts'))).catch(function(){return null}),
      (typeof adminAutorise==='function'&&adminAutorise())?lire(F.collection(db,'reports')).catch(function(){return null}):Promise.resolve(null)
    ]);
    if(r[0])notif.pub=r[0];
    if(r[1])notif.posts=r[1].map(function(p){return Object.assign({},p,{uid:p.uid})});
    notif.rep=r[2];
    return true;
  }catch(e){return false}
}
function notifNom(uid){
  var u=(notif.pub||[]).find(function(x){return x.uid===uid});
  return (u&&!u.prive&&u.pseudo)||(u&&u.pseudo)||'Un trader';
}
function notifAv(uid){var u=(notif.pub||[]).find(function(x){return x.uid===uid});return u&&!u.prive&&u.av||''}
function notifExtrait(p){var t=String(p.texte||'').replace(/\s+/g,' ').trim();return t?(t.length>42?t.slice(0,40)+'…':t):'ta séance'}
async function notifRafraichir(){
  if(notif.charge||!currentUser||typeof getUserData!=='function'||!getUserData())return;
  notif.charge=true;
  var ok=await notifLire(); notif.charge=false; if(!ok||!currentUser)return;   // déconnecté pendant la lecture : rien à faire
  var d=getUserData(), N=notifEtat(d), moi=currentUser.uid, now=Date.now(), neuf=[];
  var avant=JSON.stringify(N);
  var S=(d.social||{});
  // Les demandes d'abonnement (profil privé) : toujours à traiter, jamais « lues ».
  notif.dem=S.prive?(notif.pub||[]).filter(function(u){return u.uid!==moi&&(u.suivis||[]).indexOf(moi)>=0&&(S.autorises||[]).indexOf(u.uid)<0&&(S.refuses||[]).indexOf(u.uid)<0}).map(function(u){return u.uid}):[];
  // Une demande neuve arrive aussi en bulle (celles déjà là au premier relevé de la visite, non).
  var demNeuves=notif.demVus?notif.dem.filter(function(u){return notif.demVus.indexOf(u)<0}).map(function(u){return {id:'dem-'+u,t:'dem',uid:u,ts:now}}):[];
  notif.demVus=notif.dem.slice();
  var abonnes=(notif.pub||[]).filter(function(u){return u.uid!==moi&&(u.suivis||[]).indexOf(moi)>=0}).map(function(u){return u.uid});
  var mesPosts=(notif.posts||[]).filter(function(p){return p.uid===moi});
  if(!N.init){
    // Premier passage : on prend la photo de l'existant, sans rien annoncer.
    N.abonnes=abonnes; N.posts={}; mesPosts.forEach(function(p){N.posts[p.id]={v:notifRespects(p,moi),c:p.nCom||0}});
    N.rep=notif.rep?notif.rep.length:0; N.init=true; N.vu=now;
  }else{
    abonnes.forEach(function(uid){if(N.abonnes.indexOf(uid)<0&&notif.dem.indexOf(uid)<0)neuf.push({id:'a-'+uid+'-'+now,t:'abonne',uid:uid,ts:now})});
    N.abonnes=abonnes;
    mesPosts.forEach(function(p){
      var a=N.posts[p.id]||{v:[],c:0}, v=notifRespects(p,moi);
      var nv=v.filter(function(u){return a.v.indexOf(u)<0});
      if(nv.length)neuf.push({id:'r-'+p.id+'-'+now,t:'respect',pid:p.id,uids:nv.slice(0,5),n:nv.length,ex:notifExtrait(p),ts:now});
      var c=(p.nCom||0)-(a.c||0);
      if(c>0)neuf.push({id:'c-'+p.id+'-'+now,t:'com',pid:p.id,n:c,ex:notifExtrait(p),ts:now});
      N.posts[p.id]={v:v,c:p.nCom||0};
    });
    if(notif.rep){var nr=notif.rep.length-(N.rep||0);if(nr>0)neuf.push({id:'s-'+now,t:'signal',n:nr,ts:now});N.rep=notif.rep.length}
  }
  if(neuf.length)N.liste=neuf.concat(N.liste).slice(0,40);
  // On n'écrit que si quelque chose a changé : pas une écriture toutes les cinq minutes pour rien.
  if(JSON.stringify(N)!==avant)notifSauver(d);
  notifBadge();
  if(notif.ouvert)notifRendre();
  notifBulles(demNeuves.concat(neuf));
}
// Ceux qui likent une publication (leur vote a « l ») : une note, un repartage ou le like d'un commentaire n'en est pas un.
function notifRespects(p,moi){var V=p.votes||{};return Object.keys(V).filter(function(u){var v=V[u];return u!==moi&&(v===true||v===1||!!(v&&v.l))})}
function notifNonLues(){var d=getUserData&&getUserData();if(!d)return 0;var N=notifEtat(d);return N.liste.filter(function(x){return x.ts>N.vu}).length+(notif.dem||[]).length}
function notifBadge(){
  var b=document.getElementById('hud-notif-n'), n=notifNonLues();
  if(b){b.textContent=n>9?'9+':String(n);b.hidden=!n}
  var btn=document.getElementById('hud-notif');if(btn)btn.setAttribute('aria-label',n?'Notifications, '+n+' non lue'+(n>1?'s':''):'Notifications');
}

/* ─── Les notifications, au style d'Apple (choix de l'utilisateur, 14 octobre 2026 : « comme sur Apple… que ça
   apparaisse sur le côté en popup », « le numéro de la cloche en rouge, pas en or », « ajouter les annonces, prévenir
   quand c'est le jour des news »). Une notification est une carte de verre : l'icône de l'app (le taureau) ou la photo
   du trader (le petit taureau en badge), le titre en gras, l'heure à droite, le texte. La même carte vit dans le centre
   de notifications de la cloche et dans la bulle qui arrive sur le côté à chaque nouvelle (notifBulles : les bannières
   de macOS ; au téléphone, sur toute la largeur sous la barre, comme sur iOS). La pastille de la cloche a le rouge des badges d'Apple. ─── */
function notifQuand(ts){var m=Math.round((Date.now()-ts)/60000);return m<1?'maintenant':m<60?'il y a '+m+' min':m<1440?'il y a '+Math.round(m/60)+' h':m<2880?'hier':'il y a '+Math.round(m/1440)+' j'}
function ntfIni(n){var p=String(n||'').trim().split(/\s+/).filter(Boolean);return ((p[0]||'?').charAt(0)+(p[1]?p[1].charAt(0):'')).toUpperCase()}
function ntfX(){return typeof jdSF==='function'?jdSF('xmark','ntf-sf'):'×'}
function ntfLogo(cls){return '<span class="ntf-app'+(cls?' '+cls:'')+'" aria-hidden="true"><svg viewBox="0 0 120 120"><use href="#jd-seal"/></svg></span>'}
// L'icône : la photo du trader (sans photo, son avatar à sa teinte) avec le taureau en badge, sinon l'icône de l'app.
function ntfIcone(x){
  var uid=x.t==='abonne'||x.t==='dem'?x.uid:x.t==='respect'?(x.uids||[])[0]:'';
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
    C.b='<b>'+esc(n0)+'</b>'+(x.n>1?' et '+(x.n-1)+' autre'+(x.n>2?'s':''):'')+' '+(x.n>1?'ont':'a')+' liké « '+esc(x.ex)+' ».';C.a=['post',x.pid]}
  else if(x.t==='com'){C.t='Commentaire';C.b=(x.n>1?x.n+' nouveaux commentaires':'Un nouveau commentaire')+' sur « '+esc(x.ex)+' ».';C.a=['post',x.pid]}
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
function ntfAllerJS(a){return "notifAller("+a.map(function(v){return "'"+esc(String(v))+"'"}).join(',')+")"}
function ntfCarteHTML(x,C,quand){
  return '<span class="ntf-c"><span class="ntf-l1"><b>'+esc(C.t)+'</b>'+(quand?'<time>'+quand+'</time>':'')+'</span><span class="ntf-txt">'+C.b+'</span></span>';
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
  var d=getUserData(), N=notifEtat(d||{}), vu=notif.vuAvant!=null?notif.vuAvant:N.vu;
  var dem=(notif.dem||[]).map(function(uid){return notifItemHTML({id:'dem-'+uid,t:'dem',uid:uid,ts:0},vu)}).join('');
  var L=N.liste.map(function(x){return notifItemHTML(x,vu)}).join('');
  pop.innerHTML='<div class="ntf-tete"><b>Notifications</b>'+(N.liste.length?'<button type="button" class="ntf-tout" onclick="notifEffacer()">Tout effacer</button>':'')+'</div>'
    +'<div class="ntf-l">'+(dem||L?dem+L:'<p class="ntf-vide">'+ntfLogo()+'<span>Rien de neuf pour l’instant.<small>Les likes, commentaires, abonnements et annonces du jour s’afficheront ici.</small></span></p>')+'</div>';
}
// Retenir ce qui a été vu est une écriture de suivi : sans la pastille « Enregistré ».
// Une écriture de suivi : seulement les notifications (jdSauverChamps) — un onglet resté ouvert ailleurs ne réécrit plus
// tout le document avec ses vieilles données (bug du 14 octobre 2026 : une séance et un compte cramé effacés).
function notifSauver(d){if(typeof jdSauverChamps==='function'&&d&&d.notifs&&jdSauverChamps(d,{notifs:d.notifs}))return;window.jdSauverMuet=1;try{saveUserData(d)}catch(e){}finally{window.jdSauverMuet=0}}
function notifOuvrir(){
  var pop=document.getElementById('hud-notif-pop'), b=document.getElementById('hud-notif'); if(!pop)return;
  if(!pop.hidden){notifFermer();return}
  moiFermer();
  var d=getUserData(); if(!d)return;
  var N=notifEtat(d); notif.vuAvant=N.vu; notif.ouvert=true;
  notifRendre(); pop.hidden=false; if(b)b.setAttribute('aria-expanded','true');
  // Ouvrir le centre, c'est tout avoir vu : le badge s'éteint, les bulles encore là s'en vont.
  N.vu=Date.now(); notifSauver(d); notifBadge();
  document.querySelectorAll('#ntf-banc .ntf-bul').forEach(ntfBulleFermer);
  notifRafraichir();
}
function notifFermer(){var pop=document.getElementById('hud-notif-pop'),b=document.getElementById('hud-notif');if(pop)pop.hidden=true;if(b)b.setAttribute('aria-expanded','false');notif.ouvert=false;notif.vuAvant=null}
function notifEffacer(){var d=getUserData();if(!d)return;var N=notifEtat(d);N.liste=[];N.vu=Date.now();notifSauver(d);notifRendre();notifBadge()}
// Retirer une seule notification (la croix d'une carte, comme dans le centre de notifications de macOS).
function notifRetirer(id){
  var d=getUserData();if(!d)return;var N=notifEtat(d);N.liste=N.liste.filter(function(x){return x.id!==id});notifSauver(d);
  var el=document.querySelector('#hud-notif-pop .ntf-i[data-id="'+(window.CSS&&CSS.escape?CSS.escape(id):id)+'"]');
  if(el&&!document.documentElement.classList.contains('v2-calme')){el.classList.add('sort');setTimeout(function(){notifRendre()},220)}else notifRendre();
  notifBadge();
}
async function notifRepondre(uid,oui){
  if(typeof sfRepondre==='function')await sfRepondre(uid,oui);
  notif.dem=(notif.dem||[]).filter(function(x){return x!==uid});
  notifRendre(); notifBadge();
}
function notifAller(type,id,x){
  notifFermer();
  if(type==='admin'){switchView('admin');if(typeof cpfAdmOnglet==='function')cpfAdmOnglet('com');return}
  if(type==='debrief'){if(typeof dbfOuvrir==='function')dbfOuvrir(id,x);return}
  if(type==='compte'){if(typeof cvlOuvrir==='function')cvlOuvrir(id);return}
  if(type==='tvx-compte'){if(typeof tvnOuvrir==='function')tvnOuvrir(id);return}
  if(type==='tvx-payout'){if(typeof tvpOuvrir==='function')tvpOuvrir(id,x);return}
  // Une annonce : le Mode Trading (son chrono et son calendrier des annonces), sinon le calendrier.
  if(type==='trading'){if(typeof mtOuvrir==='function')mtOuvrir();else switchView('calendar');return}
  switchView('commu');
  if(type==='profil'){if(typeof sfProfil==='function')sfProfil(id);return}
  if(typeof socOnglet==='function')socOnglet('fil');
  // Le fil se charge : on attend le post pour le montrer.
  var k=0,t=setInterval(function(){var e=document.getElementById('sf-p-'+id);if(e){clearInterval(t);e.scrollIntoView({behavior:'smooth',block:'center'});e.classList.add('ntf-vise');setTimeout(function(){e.classList.remove('ntf-vise')},2200)}else if(++k>40)clearInterval(t)},150);
}

/* ─── Les bulles : la nouvelle notification arrive sur le côté, sous la barre du haut (sur toute la largeur au téléphone),
   reste six secondes (le survol ou le focus la retient), se ferme d'un glissé vers la droite (vers le haut au téléphone)
   ou de sa croix ; un clic mène où elle dit. Trois au plus, la plus récente en haut. Aucune pendant le Mode Trading
   (il a ses alertes), l'équation du risque, le monde, l'onboarding, la visite guidée, une fenêtre ouverte, ni quand le
   centre de notifications est ouvert : elles restent dans la liste de la cloche. ─── */
var NTF_DUREE=6000;
function ntfCalme(){return document.documentElement.classList.contains('v2-calme')||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}
function notifBullesPossibles(){
  var h=document.documentElement.classList, bo=document.getElementById('boot-overlay');
  if(document.hidden||notif.ouvert)return false;
  if(['mt-actif','md-actif','ob-actif','tu-actif','eq-actif'].some(function(c){return h.contains(c)}))return false;
  if(bo&&!bo.classList.contains('hidden')&&getComputedStyle(bo).display!=='none')return false;
  // une fenêtre ouverte (alerte, confirmation, Mon profil, centre d'ajout…) : la bulle ne vient pas couvrir ses boutons
  var ouv=[].slice.call(document.querySelectorAll('.modal-overlay.active,.modal-overlay.show,.settings-overlay.active,.jda-ov,.cpa-ov,#vc-ov'));
  if(ouv.some(function(e){var c=getComputedStyle(e),r=e.getBoundingClientRect();return r.width>0&&r.height>0&&c.display!=='none'&&c.visibility!=='hidden'&&+c.opacity>.05}))return false;
  return !!currentUser;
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
  el.innerHTML='<button type="button" class="ntf-b">'+ntfIcone(x)+ntfCarteHTML(x,C,'maintenant')+'</button>'
    +'<button type="button" class="ntf-x" aria-label="Fermer la notification">'+ntfX()+'</button>';
  b.insertBefore(el,b.firstChild);
  var vis=b.querySelectorAll('.ntf-bul:not(.sort)');for(var i=3;i<vis.length;i++)ntfBulleFermer(vis[i]);
  el.querySelector('.ntf-b').addEventListener('click',function(){if(el.dataset.glisse)return;ntfBulleFermer(el);notifAller.apply(null,C.a)});
  el.querySelector('.ntf-x').addEventListener('click',function(){ntfBulleFermer(el)});
  // Six secondes, retenues au survol et au focus.
  var reste=NTF_DUREE,dep=Date.now(),t=setTimeout(function(){ntfBulleFermer(el)},reste);
  var tenir=function(){clearTimeout(t);reste=Math.max(1200,reste-(Date.now()-dep))};
  var lacher=function(){if(el.matches(':hover')||el.contains(document.activeElement))return;dep=Date.now();clearTimeout(t);t=setTimeout(function(){ntfBulleFermer(el)},reste)};
  el.addEventListener('pointerenter',tenir);el.addEventListener('pointerleave',lacher);
  el.addEventListener('focusin',tenir);el.addEventListener('focusout',function(){setTimeout(lacher,0)});
  // Le glissé qui renvoie la bulle (vers la droite ; vers le haut au téléphone).
  var x0=null,y0=0,haut=function(){return innerWidth<=640};
  el.addEventListener('pointerdown',function(e){if(e.button)return;x0=e.clientX;y0=e.clientY;delete el.dataset.glisse});
  el.addEventListener('pointermove',function(e){if(x0==null)return;var dx=e.clientX-x0,dy=e.clientY-y0,d=haut()?Math.min(0,dy):Math.max(0,dx);
    if(Math.abs(haut()?dy:dx)>6){
      // le glissé a commencé : la bulle garde le pointeur, même s'il sort de son cadre (pas avant : un simple clic irait ailleurs)
      if(!el.dataset.glisse){try{el.setPointerCapture(e.pointerId)}catch(_){}}
      el.dataset.glisse='1';el.style.transform=haut()?'translateY('+d+'px)':'translateX('+d+'px)';el.style.transition='none'}});
  var fin=function(e){if(x0==null)return;var dx=e.clientX-x0,dy=e.clientY-y0;x0=null;el.style.transition='';
    if(haut()?dy<-36:dx>70){ntfBulleFermer(el,true)}else{el.style.transform=''}
    setTimeout(function(){delete el.dataset.glisse},0)};
  el.addEventListener('pointerup',fin);el.addEventListener('pointercancel',fin);
  return el;
}
function ntfBulleFermer(el,glisse){
  if(!el||el.classList.contains('sort'))return;
  if(ntfCalme()){el.remove();return}
  el.classList.add('sort');if(glisse)el.classList.add('glisse');
  setTimeout(function(){el.remove()},340);
}

/* ─── Les annonces économiques (demande de l'utilisateur : « ajouter les annonces, prévenir quand c'est le jour des
   news ») : les annonces américaines à fort impact du calendrier (api/agenda) (/api/agenda, celui du Mode Trading ;
   sinon les grandes dates de MACRO_CAL : CPI, PPI, NFP, Fed). Trois rendez-vous, à l'heure de Paris :
   - le jour même, dès la première visite, s'il reste une annonce : « Jour d'annonces » ;
   - la veille au soir, dès 18 h : « Demain, jour d'annonces » (le vendredi : lundi) ;
   - un quart d'heure avant chaque annonce (celles d'une même minute ensemble) : « Annonce à 14:30 ».
   Chacun ne passe qu'une fois par compte (notifs.nv : {clé: instant}, nettoyé au bout de dix jours) ; un clic ouvre le
   Mode Trading. Mon profil → Préférences les coupe (notifs.annonces = false). ─── */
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
  Object.keys(N.nv).forEach(function(k){if(now-N.nv[k]>10*864e5)delete N.nv[k]});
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
  // Premier relevé une fois connecté, puis toutes les 5 minutes quand la page est visible ; les annonces, toutes les
  // 30 secondes (l'agenda se relit au plus toutes les 30 minutes).
  var dep=setInterval(function(){
    if(typeof currentUser!=='undefined'&&currentUser&&typeof getUserData==='function'&&getUserData()&&window.fbFns){
      clearInterval(dep); notifBadge(); setTimeout(notifRafraichir,2500); setTimeout(ntfAgenda,4000);
      setInterval(function(){if(!document.hidden)notifRafraichir()},300000);
      setInterval(function(){if(!document.hidden&&currentUser){ntfAgenda();notifAnnonces()}},30000);
      document.addEventListener('visibilitychange',function(){if(!document.hidden&&currentUser){ntfAgenda();notifAnnonces()}});
    }
  },1000);
})();
