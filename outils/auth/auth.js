
/* ═══ MINOTOR — L'ÉCRAN D'ACCÈS ET LE PRÉCHARGEUR ═══
   Le préchargeur (#boot-overlay) est affiché dès l'ouverture de la page :
   bootTerminer() l'efface quand on sait quoi montrer — l'écran d'accès (personne
   n'est connecté) ou l'espace du trader (enterApp a fini de le dessiner). Il reste
   au moins 1,4 s, le temps que son entrée se joue, et jamais plus de 12 s.
   Aucun son. Connexion Google : doGoogle (fenêtre Google, ou redirection si le
   navigateur la bloque). */
var auBoot={t0:Date.now(),fin:false,tm:0,t1:0,t2:0};
var AU_MSGS=['Connexion sécurisée…','Chargement de ton espace…','Synchronisation de tes comptes…','Mise à jour des prix des prop firms…','Presque prêt…'];
function auMessages(){
  var e=document.getElementById('au-etat');if(!e)return;
  var i=0;e.textContent=AU_MSGS[0];clearInterval(auBoot.tm);
  auBoot.tm=setInterval(function(){
    if(i>=AU_MSGS.length-1)return;
    i++;e.classList.remove('au-msg');void e.offsetWidth;e.textContent=AU_MSGS[i];e.classList.add('au-msg');
  },1150);
}
function runBootSequence(){
  var o=document.getElementById('boot-overlay');if(!o)return;
  // Une fin encore en attente (écran d'accès montré juste avant) ne doit pas l'effacer.
  clearTimeout(auBoot.t1);clearTimeout(auBoot.t2);
  auBoot.fin=false;
  // Reparti (connexion depuis l'écran d'accès) : on rejoue son entrée depuis le début.
  if(o.classList.contains('hidden')||!o.classList.contains('active')){
    o.classList.remove('active','hidden','au-sort');void o.offsetWidth;o.classList.add('active');auBoot.t0=Date.now();
  }
  auMessages();
}
function bootTerminer(){
  var o=document.getElementById('boot-overlay');if(!o||auBoot.fin)return;
  auBoot.fin=true;
  var reste=Math.max(0,1400-(Date.now()-auBoot.t0));
  auBoot.t1=setTimeout(function(){
    clearInterval(auBoot.tm);
    o.classList.add('au-sort');
    auBoot.t2=setTimeout(function(){o.classList.add('hidden');o.classList.remove('active','au-sort')},720);
  },reste);
}
auMessages();
// Filet : Firebase injoignable, le préchargeur ne retient personne.
setTimeout(function(){
  if(auBoot.fin)return;
  var u=null;try{u=currentUser}catch(e){}
  bootTerminer();
  if(!u){var lo=document.getElementById('login-overlay');if(lo)lo.style.display='flex'}
},12000);

/* ── Connexion avec Google ── */
async function doGoogle(btn){
  var f=window.fbFns||{}, form=btn&&btn.closest('.au-form');
  var err=document.getElementById(form&&form.id==='auth-form-signup'?'signup-error':'login-error');
  if(err){err.className='login-error';err.textContent=''}
  if(!f.GoogleAuthProvider||!f.signInWithPopup){if(err)err.textContent='La connexion Google est indisponible pour le moment';return}
  var pr=new f.GoogleAuthProvider();pr.setCustomParameters({prompt:'select_account'});
  authOccupe(true,btn);
  try{await f.signInWithPopup(window.fbAuth,pr)}
  catch(e){
    var c=e&&e.code;
    if(c==='auth/popup-blocked'||c==='auth/operation-not-supported-in-this-environment'){
      try{await f.signInWithRedirect(window.fbAuth,pr);return}catch(e2){c=e2&&e2.code}
    }
    if(c!=='auth/popup-closed-by-user'&&c!=='auth/cancelled-popup-request'&&err)err.textContent=translateFbError(c);
  }
  authOccupe(false);
}
// De retour d'une redirection Google : seule une erreur reste à dire.
window.addEventListener('firebase-ready',function(){
  var f=window.fbFns||{};if(!f.getRedirectResult)return;
  f.getRedirectResult(window.fbAuth).catch(function(e){
    var err=document.getElementById('login-error');if(err&&e&&e.code)err.textContent=translateFbError(e.code);
  });
});

/* ── Les petits gestes de l'écran d'accès ── */
function auOeil(b){
  var i=b.parentNode.querySelector('input');if(!i)return;
  var vu=i.type==='password';i.type=vu?'text':'password';
  b.classList.toggle('on',vu);b.setAttribute('aria-label',vu?'Masquer le mot de passe':'Afficher le mot de passe');
  try{i.focus({preventScroll:true});var n=i.value.length;i.setSelectionRange(n,n)}catch(e){}
}
function auForce(v){
  var n=0;v=String(v||'');
  if(v.length>=6)n++;
  if(v.length>=10)n++;
  if(/[a-z]/.test(v)&&/[A-Z]/.test(v)||/\d/.test(v)&&/[a-zA-Z]/.test(v))n++;
  if(/[^a-zA-Z0-9]/.test(v)&&v.length>=8)n++;
  if(!v)n=0;else if(v.length<6)n=1;
  n=Math.min(4,n);
  var f=document.getElementById('au-force');if(!f)return;
  f.dataset.n=n;f.querySelector('span').textContent=['','Trop court','Moyen','Bon','Excellent'][n]||'';
}
// Entrée valide le formulaire du champ.
document.addEventListener('keydown',function(e){
  if(e.key!=='Enter')return;
  var t=e.target, fn=t&&t.getAttribute&&t.getAttribute('data-au-go');
  if(fn&&typeof window[fn]==='function'&&!document.getElementById('login-overlay').classList.contains('au-occupe')){e.preventDefault();window[fn]()}
});
