
/* ═══ MINOTOR — L'ÉCRAN D'ACCÈS ET LE PRÉCHARGEUR ═══
   Le préchargeur (#boot-overlay) est affiché dès l'ouverture de la page. Une seule
   boucle (requestAnimationFrame) le fait vivre : braises d'or sur un canvas,
   déformation liquide du logo à son arrivée (filtre SVG #au-liquide), rotation 3D
   au repos (--rx, --ry, --ty, reflet --au-balaye), chargement --au-p (ligne,
   or en fusion dans le logo). bootTerminer(fn) le fait sortir quand on sait
   quoi montrer : l'intro se joue en entier (2,4 s au moins), le chargement file à
   100 %, puis éclair, onde, éclat, le logo plonge et le site arrive en fondu (fn
   est appelé à cet instant : c'est là que l'écran d'accès apparaît). Aucun son. */
var auBoot={t0:performance.now(),fin:false,tm:0,t1:0,t2:0,t3:0,p:0,raf:0,sortie:false,apres:null,px:0,py:0,eclat:false,cv:null,cx:null,P:[],W:0,H:0,ox:0,oy:0,dpr:1,der:0};
var AU_MSGS=['Connexion sécurisée…','Chargement de ton espace…','Synchronisation de tes comptes…','Mise à jour des prix des prop firms…','Presque prêt…'];
function auCalme(){return document.documentElement.classList.contains('v2-calme')||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}
function auMessages(){
  var e=document.getElementById('au-etat');if(!e)return;
  var i=0;e.textContent=AU_MSGS[0];clearInterval(auBoot.tm);
  auBoot.tm=setInterval(function(){
    if(i>=AU_MSGS.length-1)return;
    i++;e.classList.remove('au-msg');void e.offsetWidth;e.textContent=AU_MSGS[i];e.classList.add('au-msg');
  },1150);
}
/* ── Les braises ── */
function auToile(){
  var c=auBoot.cv||(auBoot.cv=document.getElementById('au-braises'));if(!c)return false;
  var o=document.getElementById('boot-overlay'),r=o.getBoundingClientRect(),d=Math.min(2,window.devicePixelRatio||1);
  if(r.width!==auBoot.W||r.height!==auBoot.H||d!==auBoot.dpr){auBoot.W=r.width;auBoot.H=r.height;auBoot.dpr=d;c.width=Math.round(r.width*d);c.height=Math.round(r.height*d)}
  var or=o.querySelector('.au-orbite');if(or){var q=or.getBoundingClientRect();if(q.width){auBoot.ox=q.left+q.width/2-r.left;auBoot.oy=q.top+q.height/2-r.top}}
  auBoot.cx=auBoot.cx||c.getContext('2d');return !!auBoot.cx;
}
function auHasard(a,b){return a+Math.random()*(b-a)}
// Convergence : en spirale depuis le bord, accélérant vers le logo.
function auConverge(n){var R=Math.min(auBoot.W,auBoot.H);for(var k=0;k<n;k++){var a=auHasard(0,6.283),r=R*auHasard(.32,.7);auBoot.P.push({m:'c',a:a,r:r,vr:-auHasard(.9,2),va:auHasard(.006,.014)*(Math.random()<.5?-1:1),s:auHasard(.7,2),al:auHasard(.35,.95),x:auBoot.ox+Math.cos(a)*r,y:auBoot.oy+Math.sin(a)*r})}}
// Éclat : depuis le logo, vers l'extérieur, freiné.
function auEclat(n,v1,v2){for(var k=0;k<n;k++){var a=auHasard(0,6.283),v=auHasard(v1,v2);auBoot.P.push({m:'e',x:auBoot.ox+Math.cos(a)*auHasard(20,60),y:auBoot.oy+Math.sin(a)*auHasard(20,60),vx:Math.cos(a)*v,vy:Math.sin(a)*v,v:0,vie:0,max:auHasard(45,95),s:auHasard(.8,2.4),al:auHasard(.5,1)})}}
// Braises : autour du logo, elles montent en scintillant.
function auBraise(){var a=auHasard(0,6.283),r=auHasard(80,190);auBoot.P.push({m:'b',x:auBoot.ox+Math.cos(a)*r,y:auBoot.oy+Math.sin(a)*r*.7,vx:auHasard(-.15,.15),vy:-auHasard(.15,.55),vie:0,max:auHasard(140,260),s:auHasard(.5,1.5),al:auHasard(.3,.8),ph:auHasard(0,6.283)})}
function auDessine(dt){
  var c=auBoot.cx;if(!c)return;var d=auBoot.dpr;
  c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,auBoot.W,auBoot.H);c.globalCompositeOperation='lighter';c.lineCap='round';
  var L=auBoot.P,garde=[];
  for(var k=0;k<L.length;k++){
    var p=L[k],a=1;p.px=p.x;p.py=p.y;
    if(p.m==='c'){p.vr*=Math.pow(1.03,dt);p.r+=p.vr*dt;p.a+=p.va*dt*(260/Math.max(60,p.r));p.x=auBoot.ox+Math.cos(p.a)*p.r;p.y=auBoot.oy+Math.sin(p.a)*p.r;
      if(p.r<46)continue;a=Math.min(1,(p.r-46)/90)}
    else if(p.m==='e'){p.vx*=Math.pow(.955,dt);p.vy*=Math.pow(.955,dt);p.vy+=.02*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vie+=dt;if(p.vie>p.max)continue;a=1-p.vie/p.max}
    else{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vie+=dt;if(p.vie>p.max)continue;a=Math.sin(Math.PI*p.vie/p.max)*(.6+.4*Math.sin(p.ph+p.vie*.15))}
    garde.push(p);
    var al=Math.max(0,a*p.al);
    c.strokeStyle='rgba(243,214,128,'+al.toFixed(3)+')';c.lineWidth=p.s;
    // Une traînée de 34 px au plus, même quand les images se font rares.
    var dx=p.x-p.px,dy=p.y-p.py,lg=Math.hypot(dx,dy),k2=lg>34?34/lg:1;
    c.beginPath();c.moveTo(p.x-dx*k2,p.y-dy*k2);c.lineTo(p.x+.01,p.y+.01);c.stroke();
    if(p.s>1.6){c.fillStyle='rgba(255,246,214,'+(al*.5).toFixed(3)+')';c.beginPath();c.arc(p.x,p.y,p.s*1.6,0,6.283);c.fill()}
  }
  auBoot.P=garde;
}
/* ── La boucle ── */
function auBoucle(now){
  var o=document.getElementById('boot-overlay');
  if(!o||!o.classList.contains('active')||o.classList.contains('hidden')){auBoot.raf=0;return}
  var t=(now-auBoot.t0)/1000, dt=Math.min(8,auBoot.der?(now-auBoot.der)/16.67:1);auBoot.der=now;
  var calme=auCalme();
  // Le chargement : il avance seul vers 92 %, file à 100 % quand on sait quoi montrer.
  var cible=auBoot.fin?1:Math.min(.92,1-Math.exp(-t/1.6));
  auBoot.p+=(cible-auBoot.p)*Math.min(1,(auBoot.fin?.12:.05)*dt);
  if(auBoot.fin&&cible-auBoot.p<.004)auBoot.p=1;
  o.style.setProperty('--au-p',auBoot.p.toFixed(4));
  if(!calme){
    // La forge : le verre arrive liquide et se fige.
    var dm=document.getElementById('au-liquide-d');
    if(t<1.9){o.classList.add('au-forge');if(dm){var f=Math.max(0,Math.min(1,(t-.3)/1.4));dm.setAttribute('scale',(64*Math.pow(1-f,2.2)).toFixed(2))}}
    else if(o.classList.contains('au-forge')){o.classList.remove('au-forge')}
    // Le logo vit : rotation lente, flottement, la souris l'incline ; le reflet suit.
    if(t>1.82){
      o.classList.add('au-vivant');
      var u=t-1.82, mont=Math.min(1,u/1.2), e=mont*mont*(3-2*mont);
      // Assez d'angle pour que l'épaisseur du verre se voie.
      var ry=(Math.sin(u*.8)*30+auBoot.px*18)*e, rx=(Math.sin(u*1.2+.6)*10-auBoot.py*12)*e, ty=Math.sin(u*1.6)*5*e;
      var sc=o.querySelector('.au-scene3d');if(sc){sc.style.setProperty('--ry',ry.toFixed(2)+'deg');sc.style.setProperty('--rx',rx.toFixed(2)+'deg');sc.style.setProperty('--ty',ty.toFixed(2)+'px')}
      o.style.setProperty('--au-balaye',(50-ry*1.8).toFixed(1)+'%');o.style.setProperty('--au-ryn',ry.toFixed(2));o.style.setProperty('--au-tyn',ty.toFixed(2));
    }
    // Les braises
    if(auToile()){
      if(t>.1&&t<1.25)auConverge(Math.min(12,Math.round(4*dt)));
      if(t>1.45&&!auBoot.eclat){auBoot.eclat=true;auEclat(70,4,11)}
      if(t>1.9&&auBoot.P.length<70&&Math.random()<.35*dt)auBraise();
      auDessine(dt);
    }
  }
  // La sortie : l'intro jouée en entier et le chargement à 100 %.
  if(auBoot.fin&&!auBoot.sortie&&auBoot.p>=1&&t>=2.4)auSortie(o,calme);
  auBoot.raf=requestAnimationFrame(auBoucle);
}
function auSortie(o,calme){
  auBoot.sortie=true;clearInterval(auBoot.tm);
  var e=document.getElementById('au-etat');if(e){e.classList.remove('au-msg');void e.offsetWidth;e.textContent='Bienvenue';e.classList.add('au-msg')}
  if(!calme&&auToile())auEclat(150,6,17);
  o.classList.add('au-sort');
  if(typeof auBoot.apres==='function'){try{auBoot.apres()}catch(x){}auBoot.apres=null}
  document.body.classList.add('au-arrivee');
  auBoot.t2=setTimeout(function(){o.classList.add('hidden');o.classList.remove('active','au-sort','au-vivant','au-forge')},1250);
  auBoot.t3=setTimeout(function(){document.body.classList.remove('au-arrivee')},2100);
}
function runBootSequence(){
  var o=document.getElementById('boot-overlay');if(!o)return;
  // Une fin encore en attente (écran d'accès montré juste avant) ne doit pas l'effacer.
  clearTimeout(auBoot.t1);clearTimeout(auBoot.t2);clearTimeout(auBoot.t3);
  auBoot.fin=false;auBoot.apres=null;
  // Reparti (connexion depuis l'écran d'accès) : on rejoue l'intro depuis le début.
  if(o.classList.contains('hidden')||!o.classList.contains('active')||auBoot.sortie){
    o.classList.remove('active','hidden','au-sort','au-vivant','au-forge');void o.offsetWidth;o.classList.add('active');
    auBoot.t0=performance.now();auBoot.p=0;auBoot.P=[];auBoot.eclat=false;auBoot.der=0;
  }
  auBoot.sortie=false;
  auMessages();
  if(!auBoot.raf)auBoot.raf=requestAnimationFrame(auBoucle);
}
function bootTerminer(apres){
  var o=document.getElementById('boot-overlay');
  if(!o||!o.classList.contains('active')||o.classList.contains('hidden')){if(typeof apres==='function')apres();return}
  if(typeof apres==='function'){var a0=auBoot.apres;auBoot.apres=a0?function(){a0();apres()}:apres}
  if(auBoot.fin)return;
  auBoot.fin=true;
  if(!auBoot.raf)auBoot.raf=requestAnimationFrame(auBoucle);
}
document.addEventListener('pointermove',function(e){auBoot.px=e.clientX/innerWidth-.5;auBoot.py=e.clientY/innerHeight-.5},{passive:true});
auMessages();
auBoot.raf=requestAnimationFrame(auBoucle);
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
(function(){
  var lo=document.getElementById('login-overlay');if(!lo)return;
  var vu=false;
  function verifie(){var m=getComputedStyle(lo).display!=='none';if(m&&!vu){auVitrine();auCompter()}vu=m}
  new MutationObserver(verifie).observe(lo,{attributes:true,attributeFilter:['style','class']});
  verifie();
  // La carte s'incline vers la souris.
  lo.addEventListener('pointermove',function(e){
    var sc=lo.querySelector('.au-v-scene');if(!sc||auCalme())return;
    var x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;
    sc.style.setProperty('--vy',(-12+x*16).toFixed(2)+'deg');sc.style.setProperty('--vx',(8-y*10).toFixed(2)+'deg');
  },{passive:true});
})();
