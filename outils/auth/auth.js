/* ═══ MINOTOR — L'ÉCRAN D'ACCÈS ET LE PRÉCHARGEUR ═══
   Le préchargeur (#boot-overlay, « Verre liquide ») est affiché dès l'ouverture de la page : une lentille de verre
   glisse sur le nom, monte, et le taureau y paraît (auth.css : tout en CSS, rien à faire image par image).
   bootTerminer(fn) le fait sortir quand on sait quoi montrer : l'intro se joue en entier (1,7 s au moins, 0,2 s en
   mouvement réduit), puis la lentille s'ouvre, le fond s'efface et le site arrive (fn est appelé à cet instant :
   c'est là que l'écran d'accès apparaît). runBootSequence() le relance (connexion depuis l'écran d'accès). Aucun son. */
var auBoot={t0:performance.now(),fin:false,tf:0,t2:0,t3:0,sortie:false,apres:null};
var AU_MIN=1700,AU_MIN_CALME=200;
function auCalme(){return document.documentElement.classList.contains('v2-calme')||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}
function auEtat(t){var e=document.getElementById('au-etat');if(e)e.textContent=t}
function auSortie(){
  var o=document.getElementById('boot-overlay');if(!o||auBoot.sortie)return;
  auBoot.sortie=true;auEtat('Bienvenue');
  var calme=auCalme();
  o.classList.add('au-sort');
  if(typeof auBoot.apres==='function'){try{auBoot.apres()}catch(x){}auBoot.apres=null}
  document.body.classList.add('au-arrivee');
  auBoot.t2=setTimeout(function(){o.classList.add('hidden');o.classList.remove('active','au-sort')},calme?400:900);
  auBoot.t3=setTimeout(function(){document.body.classList.remove('au-arrivee')},calme?450:1000);
}
function runBootSequence(){
  var o=document.getElementById('boot-overlay');if(!o)return;
  // Une fin encore en attente (écran d'accès montré juste avant) ne doit pas l'effacer.
  clearTimeout(auBoot.tf);clearTimeout(auBoot.t2);clearTimeout(auBoot.t3);
  auBoot.fin=false;auBoot.apres=null;
  // Reparti (connexion depuis l'écran d'accès) : on rejoue l'intro depuis le début (un élément qui réapparaît
  // rejoue ses animations).
  if(o.classList.contains('hidden')||!o.classList.contains('active')||auBoot.sortie){
    document.body.classList.remove('au-arrivee');
    o.classList.remove('active','hidden','au-sort');void o.offsetWidth;o.classList.add('active');
    auBoot.t0=performance.now();
  }
  auBoot.sortie=false;
  auEtat('Chargement de ton espace…');
}
function bootTerminer(apres){
  var o=document.getElementById('boot-overlay');
  if(!o||!o.classList.contains('active')||o.classList.contains('hidden')||auBoot.sortie){if(typeof apres==='function')apres();return}
  if(typeof apres==='function'){var a0=auBoot.apres;auBoot.apres=a0?function(){a0();apres()}:apres}
  if(auBoot.fin)return;
  auBoot.fin=true;
  var reste=(auCalme()?AU_MIN_CALME:AU_MIN)-(performance.now()-auBoot.t0);
  auBoot.tf=setTimeout(auSortie,Math.max(0,reste));
}
// Filet : Firebase injoignable, le préchargeur ne retient personne.
setTimeout(function(){
  if(auBoot.fin)return;
  var u=null;try{u=currentUser}catch(e){}
  bootTerminer(u?null:function(){var lo=document.getElementById('login-overlay');if(lo)lo.style.display='flex'});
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

/* ── La vitrine de l'écran d'accès ── */
// Les logos des prop firms du comparateur défilent (deux fois la liste : la boucle ne se voit pas).
function auVitrine(){
  var h=document.getElementById('au-firmes');
  if(h&&!h.childElementCount){
    var L=[];try{L=(typeof cpfFirmes==='function'?cpfFirmes():[]).filter(function(f){return f.logo})}catch(e){}
    var x=function(t){return String(t||'').replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
    var un=L.map(function(f){return '<span><img src="'+x(f.logo)+'" alt=""><b>'+x(f.nom)+'</b></span>'}).join('');
    h.innerHTML=un+un;
  }
  document.querySelectorAll('#au-vitrine [data-firme]').forEach(function(i){
    if(i.childElementCount)return;var u='';try{u=jdFirmeLogo(i.getAttribute('data-firme'))}catch(e){}
    if(u)i.innerHTML='<img src="'+u+'" alt="">';
  });
}
// Les chiffres de la carte défilent jusqu'à leur valeur.
function auCompter(){
  var N=document.querySelectorAll('#au-vitrine [data-au-compte]'),t0=performance.now(),D=1700,R=900;
  N.forEach(function(n){n.textContent='0'});
  (function pas(now){
    var k=Math.max(0,Math.min(1,(now-t0-R)/D)),e=1-Math.pow(1-k,3);
    N.forEach(function(n){var v=Math.round(+n.getAttribute('data-au-compte')*e);n.textContent=n.hasAttribute('data-sep')?v.toLocaleString('en-US'):String(v)});
    if(k<1)requestAnimationFrame(pas);
  })(t0);
}
/* Le dédale du fond (celui des pages de vente), discret, tout entier dans l'écran, et **centré sur la carte de connexion, qui
   cache son cœur** (demandes de l'utilisateur : « rentre-le le plus discrètement et sans qu'il déborde, adapte-le à la page »,
   puis « on ne doit pas voir le milieu du labyrinthe, il doit être caché par la carte connexion / inscription »).
   Le cœur fait 7 / 12,8 du rayon : sa taille est bornée par la carte (le cœur plus petit qu'elle) et par l'écran. */
function auLaby(){
  var lo=document.getElementById('login-overlay'),f=lo&&lo.querySelector('.au-fond'),c=lo&&lo.querySelector('.au-carte');
  if(!f||!c||!c.offsetWidth)return;
  var F=f.getBoundingClientRect(),C=c.getBoundingClientRect(),W=F.width,H=Math.min(F.height,innerHeight);
  var cx=C.left+C.width/2-F.left,cy=C.top+C.height/2-F.top;
  var coeur=Math.min(C.width,C.height)/2-10;                       // le cœur doit rester sous la carte
  var t=Math.min(coeur*2*12.8/7,2*Math.min(cx,W-cx)-8,2*Math.min(cy,H-cy)-8);   // et rien ne déborde de l'écran
  f.style.setProperty('--lx',cx+'px');f.style.setProperty('--ly',cy+'px');f.style.setProperty('--lt',Math.round(t)+'px');
}
(function(){
  var lo=document.getElementById('login-overlay');if(!lo)return;
  var vu=false;
  function verifie(){var m=getComputedStyle(lo).display!=='none';if(m&&!vu){auVitrine();auCompter();requestAnimationFrame(auLaby)}vu=m}
  addEventListener('resize',function(){if(vu)auLaby()},{passive:true});
  lo.addEventListener('click',function(){setTimeout(auLaby,350)});   // l'onglet « Créer un compte » change la hauteur de la carte
  new MutationObserver(verifie).observe(lo,{attributes:true,attributeFilter:['style','class']});
  verifie();
  // La carte s'incline vers la souris.
  lo.addEventListener('pointermove',function(e){
    var sc=lo.querySelector('.au-v-scene');if(!sc||auCalme())return;
    var x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;
    sc.style.setProperty('--vy',(-12+x*16).toFixed(2)+'deg');sc.style.setProperty('--vx',(8-y*10).toFixed(2)+'deg');
  },{passive:true});
})();
