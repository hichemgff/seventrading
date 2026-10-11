
/* ═══ LA BARRE DU HAUT : MENU DU COMPTE ET NOTIFICATIONS ═══
   La photo et le pseudo ouvrent un menu (survol ou clic) : « Mon profil » et
   « Déconnexion ». La cloche ouvre les notifications, calculées sur les données
   de la Communauté déjà publiques — demandes d'abonnement, nouveaux abonnés,
   respects et commentaires sur mes posts, et pour les admins les signalements.
   L'état (ce qui a déjà été vu) vit dans users/{uid}.notifs :
   {init, vu, abonnes:[uid], posts:{pid:{v:[uid],c:n}}, rep:n, liste:[{id,t,ts,…}]}. */
var notif={ouvert:false,pub:null,posts:null,lu:0,charge:false,dem:[]};
var BARRE_IC={
  cloche:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>',
  moi:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.6-4 4.5-6 8-6s6.4 2 8 6"/></svg>',
  sortie:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg>',
  chev:'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4"/></svg>',
  respect:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11v9H4v-9zM7 11l4-8a2 2 0 0 1 3 2l-1 5h6a2 2 0 0 1 2 2.3l-1.4 7A2 2 0 0 1 17.6 21H7"/></svg>',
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
  var abonnes=(notif.pub||[]).filter(function(u){return u.uid!==moi&&(u.suivis||[]).indexOf(moi)>=0}).map(function(u){return u.uid});
  var mesPosts=(notif.posts||[]).filter(function(p){return p.uid===moi});
  if(!N.init){
    // Premier passage : on prend la photo de l'existant, sans rien annoncer.
    N.abonnes=abonnes; N.posts={}; mesPosts.forEach(function(p){N.posts[p.id]={v:Object.keys(p.votes||{}),c:p.nCom||0}});
    N.rep=notif.rep?notif.rep.length:0; N.init=true; N.vu=now;
  }else{
    abonnes.forEach(function(uid){if(N.abonnes.indexOf(uid)<0&&notif.dem.indexOf(uid)<0)neuf.push({id:'a-'+uid+'-'+now,t:'abonne',uid:uid,ts:now})});
    N.abonnes=abonnes;
    mesPosts.forEach(function(p){
      var a=N.posts[p.id]||{v:[],c:0}, v=Object.keys(p.votes||{}).filter(function(u){return u!==moi});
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
}
function notifNonLues(){var d=getUserData&&getUserData();if(!d)return 0;var N=notifEtat(d);return N.liste.filter(function(x){return x.ts>N.vu}).length+(notif.dem||[]).length}
function notifBadge(){
  var b=document.getElementById('hud-notif-n'), n=notifNonLues();
  if(b){b.textContent=n>9?'9+':String(n);b.hidden=!n}
  var btn=document.getElementById('hud-notif');if(btn)btn.setAttribute('aria-label',n?'Notifications, '+n+' non lue'+(n>1?'s':''):'Notifications');
}

/* ─── Les notifications : affichage ─── */
function notifQuand(ts){var m=Math.round((Date.now()-ts)/60000);return m<1?'à l’instant':m<60?'il y a '+m+' min':m<1440?'il y a '+Math.round(m/60)+' h':'il y a '+Math.round(m/1440)+' j'}
function notifAvHTML(uid,ic){var a=uid?notifAv(uid):'';return '<span class="ntf-av'+(a?'':' ic')+'">'+(a?'<img src="'+esc(a)+'" alt="">':ic)+'</span>'}
function notifItemHTML(x,vu){
  var txt='',av='',go='';
  if(x.t==='abonne'){txt='<b>'+esc(notifNom(x.uid))+'</b> s’est abonné à toi';av=notifAvHTML(x.uid,BARRE_IC.plus);go="notifAller('profil','"+esc(x.uid)+"')"}
  else if(x.t==='respect'){var n0=notifNom(x.uids[0]);txt='<b>'+esc(n0)+'</b>'+(x.n>1?' et '+(x.n-1)+' autre'+(x.n>2?'s':''):'')+' '+(x.n>1?'ont':'a')+' donné un respect à « '+esc(x.ex)+' »';av=notifAvHTML(x.uids[0],BARRE_IC.respect);go="notifAller('post','"+esc(x.pid)+"')"}
  else if(x.t==='com'){txt=(x.n>1?x.n+' nouveaux commentaires':'Un nouveau commentaire')+' sur « '+esc(x.ex)+' »';av=notifAvHTML('',BARRE_IC.bulle);go="notifAller('post','"+esc(x.pid)+"')"}
  else if(x.t==='signal'){txt=(x.n>1?x.n+' nouveaux signalements':'Un nouveau signalement')+' à examiner';av=notifAvHTML('',BARRE_IC.drapeau);go="notifAller('admin')"}
  return '<button type="button" class="ntf-i'+(x.ts>vu?' neuf':'')+'" onclick="'+go+'">'+av+'<span><span class="ntf-txt">'+txt+'</span><small>'+notifQuand(x.ts)+'</small></span></button>';
}
function notifRendre(){
  var pop=document.getElementById('hud-notif-pop'); if(!pop)return;
  var d=getUserData(), N=notifEtat(d||{}), vu=notif.vuAvant!=null?notif.vuAvant:N.vu;
  var dem=(notif.dem||[]).map(function(uid){
    return '<div class="ntf-i dem">'+notifAvHTML(uid,BARRE_IC.plus)+'<span><span class="ntf-txt"><b>'+esc(notifNom(uid))+'</b> demande à te suivre</span>'
      +'<span class="ntf-act"><button type="button" class="ok" onclick="notifRepondre(\''+esc(uid)+'\',true)">Accepter</button><button type="button" onclick="notifRepondre(\''+esc(uid)+'\',false)">Refuser</button></span></span></div>';
  }).join('');
  var L=N.liste.map(function(x){return notifItemHTML(x,vu)}).join('');
  pop.innerHTML='<div class="ntf-h"><b>Notifications</b>'+(N.liste.length?'<button type="button" onclick="notifEffacer()">Tout effacer</button>':'')+'</div>'
    +'<div class="ntf-l">'+(dem||L?dem+L:'<p class="ntf-vide">'+BARRE_IC.cloche+'<span>Rien de neuf pour l’instant.<small>Les respects, commentaires et abonnements s’afficheront ici.</small></span></p>')+'</div>';
}
// Retenir ce qui a été vu est une écriture de suivi : sans la pastille « Enregistré ».
function notifSauver(d){window.jdSauverMuet=1;try{saveUserData(d)}catch(e){}finally{window.jdSauverMuet=0}}
function notifOuvrir(){
  var pop=document.getElementById('hud-notif-pop'), b=document.getElementById('hud-notif'); if(!pop)return;
  if(!pop.hidden){notifFermer();return}
  moiFermer();
  var d=getUserData(); if(!d)return;
  var N=notifEtat(d); notif.vuAvant=N.vu; notif.ouvert=true;
  notifRendre(); pop.hidden=false; if(b)b.setAttribute('aria-expanded','true');
  // Ouvrir, c'est avoir vu : le badge s'éteint, les nouvelles restent surlignées jusqu'à fermeture.
  N.vu=Date.now(); notifSauver(d); notifBadge();
  notifRafraichir();
}
function notifFermer(){var pop=document.getElementById('hud-notif-pop'),b=document.getElementById('hud-notif');if(pop)pop.hidden=true;if(b)b.setAttribute('aria-expanded','false');notif.ouvert=false;notif.vuAvant=null}
function notifEffacer(){var d=getUserData();if(!d)return;var N=notifEtat(d);N.liste=[];N.vu=Date.now();try{saveUserData(d)}catch(e){}notifRendre();notifBadge()}
async function notifRepondre(uid,oui){
  if(typeof sfRepondre==='function')await sfRepondre(uid,oui);
  notif.dem=(notif.dem||[]).filter(function(x){return x!==uid});
  notifRendre(); notifBadge();
}
function notifAller(type,id){
  notifFermer();
  if(type==='admin'){switchView('admin');if(typeof cpfAdmOnglet==='function')cpfAdmOnglet('com');return}
  switchView('commu');
  if(type==='profil'){if(typeof sfProfil==='function')sfProfil(id);return}
  if(typeof socOnglet==='function')socOnglet('fil');
  // Le fil se charge : on attend le post pour le montrer.
  var k=0,t=setInterval(function(){var e=document.getElementById('sf-p-'+id);if(e){clearInterval(t);e.scrollIntoView({behavior:'smooth',block:'center'});e.classList.add('ntf-vise');setTimeout(function(){e.classList.remove('ntf-vise')},2200)}else if(++k>40)clearInterval(t)},150);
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
  // Premier relevé une fois connecté, puis toutes les 5 minutes quand la page est visible.
  var dep=setInterval(function(){
    if(typeof currentUser!=='undefined'&&currentUser&&typeof getUserData==='function'&&getUserData()&&window.fbFns){
      clearInterval(dep); notifBadge(); setTimeout(notifRafraichir,2500);
      setInterval(function(){if(!document.hidden)notifRafraichir()},300000);
    }
  },1000);
})();
