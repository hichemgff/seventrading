/* ─── Le moment du certificat ───
   La proposition E de la planche des animations (choix de l'utilisateur, 19 octobre 2026 : « integre le E c'est le
   meilleur »). Un payout qui sort (signalerPayout : « $ Payout sorti » d'une carte, « Signaler un payout » des Retraits,
   un payout détecté par la synchro ; et un payout seul et récent saisi dans le centre d'ajout) ou un challenge validé
   (validerChallenge) : la page s'assombrit, le vrai certificat (vcRendre → vcDessiner : vert, l'or pour le record) arrive
   en se retournant, flotte, un éclat le traverse ; dessous, Télécharger, Partager (quand l'appareil sait partager un
   fichier) et « Publier dans la communauté » (la capsule teintée d'or, la seule action principale). Il reste jusqu'au
   geste du trader : Échap, un clic à côté ou × le rangent dans la vitrine du coffre-fort — il vole jusqu'à la pastille
   en bas à droite, dont le nombre monte. Aucun son, aucun confetti ; en mouvement réduit, un fondu ; sombre aussi en mode
   clair (une image à partager, comme la fenêtre du certificat) ; jamais pour un compte démo (validerDemo n'y passe pas,
   un compte démo n'a pas de payout), ni dans l'ancien thème. Les tests le coupent : window.JD_MOMENT=false (base.mjs).
   Préfixe vcm, état VCM. */
var VCM={ouv:false,range:false,pret:false,type:'',id:'',avant:null,minu:[],inertes:[]};
function vcmCalme(){return document.documentElement.classList.contains('v2-calme')||!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}
function vcmPossible(){return window.JD_MOMENT!==false&&document.documentElement.classList.contains('v2')}
function vcmPlus(f,ms){VCM.minu.push(setTimeout(f,ms))}
/* Combien la vitrine en montre, ce certificat compris. */
function vcmNb(type){
  var d=getUserData()||{};
  try{return type==='chal'?vcChallenges(d).length:a2Donnees(d).pays.length}catch(_){return 0}
}
/* Le rang du payout sur son compte (« Payout n°3 sorti »), quand le compte est connu. */
function vcmRang(nom){
  try{
    var A=(getUserData()||{}).accounts||{}, k=A[nom]?nom:Object.keys(A).find(function(n){var a=A[n];return a&&String(typeof nomCompte==='function'?nomCompte(a):n).toLowerCase()===String(nom||'').trim().toLowerCase()});
    var a=k&&A[k];if(!a||typeof payoutsListe!=='function')return 0;
    return payoutsListe(a[a.phase||'funded']||{}).length;
  }catch(_){return 0}
}
function vcmIco(n){
  if(n==='x')return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  if(typeof jdSF==='function'&&typeof JD_SF!=='undefined'&&JD_SF.lock_shield)return jdSF('lock_shield','vcm-sf');
  return '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="12" cy="12" r="3.5"/><path d="M12 8.5V7M12 17v-1.5M15.5 12H17M7 12h1.5"/></svg>';
}
/* « Payout n°2 sorti sur Apex 50K », « Ton plus gros payout, sur Apex 50K », « Challenge Topstep 50K validé » : le rang est
   celui du compte (celui du cycle de payout), le certificat dit le rang chez la firme. */
function vcmTitre(type,C,o){
  var c=String(C.compte||'').trim();if(c==='—')c='';
  if(type==='chal')return c?'Challenge '+c+' validé':'Challenge validé';
  if(C.record)return 'Ton plus gros payout'+(c?', sur '+c:'');
  return (o&&o.n>0?'Payout n°'+o.n+' sorti':'Payout sorti')+(c?' sur '+c:'');
}
async function vcMoment(type,id,o){
  o=o||{};
  if(!vcmPossible()||!id||VCM.ouv)return false;
  var C=vcDonnees(type,id);if(!C)return false;
  VCM.ouv=true;VCM.range=false;VCM.pret=false;VCM.type=type;VCM.id=id;
  var ae=document.activeElement;VCM.avant=ae&&ae!==document.body&&ae!==document.documentElement?ae:null;
  var n1=vcmNb(type), n0=Math.max(0,n1-1), partage=!!(navigator.canShare&&navigator.share);
  var vit=type==='chal'?'Challenges validés':'Vitrine des payouts';
  var vieux=document.getElementById('vcm');if(vieux)vieux.remove();
  var ov=document.createElement('div');
  ov.id='vcm';ov.className='vcm'+(C.record?' or':'')+(vcmCalme()?' calme':'');
  ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-labelledby','vcm-t');ov.setAttribute('aria-describedby','vcm-h');
  ov.setAttribute('data-casse','non');ov.setAttribute('data-lx','non');ov.tabIndex=-1;
  ov.innerHTML='<div class="vcm-voile" aria-hidden="true"></div>'
    +'<p class="vcm-t" id="vcm-t">'+a2E(vcmTitre(type,C,o))+' <span>· ton certificat est prêt</span></p>'
    +'<button type="button" class="vcm-x" data-a="x" aria-label="Ranger le certificat dans la vitrine" data-tip="Ranger dans la vitrine">'+vcmIco('x')+'</button>'
    +'<div class="vcm-c"><div class="vcm-f"><div class="vcm-p"><div class="vcm-cert"><span class="vcm-eclat" aria-hidden="true"></span></div></div></div></div>'
    +'<div class="vcm-a">'
      +'<button type="button" class="vcm-b" data-a="dl">Télécharger</button>'
      +(partage?'<button type="button" class="vcm-b" data-a="pt">Partager</button>':'')
      +'<button type="button" class="vcm-b or" data-a="cm">Publier dans la communauté</button>'
    +'</div>'
    +'<p class="vcm-h" id="vcm-h">Échap ou un clic à côté pour le ranger</p>'
    +'<div class="vcm-v" aria-hidden="true">'+vcmIco('coffre')+'<span class="vcm-v-l">'+vit+'</span><span class="vcm-n"><b class="n0">'+n0+'</b><b class="n1">'+n1+'</b></span></div>'
    +'<p class="vcm-vif" role="status" aria-live="polite"></p>';
  ov.dataset.vit=vit;ov.dataset.n=String(n1);
  // la page derrière ne se lit plus et ne prend plus le focus
  VCM.inertes=Array.prototype.filter.call(document.body.children,function(e){return e!==ov&&!e.inert&&e.tagName!=='SCRIPT'});
  VCM.inertes.forEach(function(e){e.inert=true});
  document.body.appendChild(ov);
  document.documentElement.classList.add('vcm-actif');
  ov.addEventListener('click',vcmClic);
  try{ov.focus({preventScroll:true})}catch(_){}
  requestAnimationFrame(function(){ov.classList.add('on')});
  // le certificat se dessine (le même que celui de la fenêtre et de la vitrine), puis il arrive
  VC.type=type;VC.id=id;VC.format='post';
  var R=null;try{R=await vcRendre()}catch(_){}
  if(!VCM.ouv||VCM.id!==id||!document.getElementById('vcm'))return false;
  if(!R||!VC.url){vcmRetirer();return false}
  var img=new Image();
  img.alt=(type==='chal'?'Certificat du challenge validé ':'Certificat de payout ')+(vcTxt(C.firme)||'')+' · '+vcMontant(C.montant);
  img.src=VC.url;
  try{await img.decode()}catch(_){}
  var cert=ov.querySelector('.vcm-cert');if(!cert)return false;
  cert.insertBefore(img,cert.firstChild);
  VCM.pret=true;
  ov.classList.add('pret');
  return true;
}
function vcmClic(e){
  var b=e.target.closest&&e.target.closest('[data-a]');
  if(b){
    var a=b.dataset.a;
    if(a==='x')vcmRanger();
    else if(a==='dl'){if(VCM.pret)vcTelecharger()}
    else if(a==='pt'){if(VCM.pret)vcPartager()}
    else if(a==='cm'){if(!VCM.pret)return;vcmRanger(true);vcCommunaute()}
    return;
  }
  // le certificat lui-même ne range rien ; tout le reste est « à côté »
  if(e.target.closest&&e.target.closest('.vcm-cert'))return;
  vcmRanger();
}
/* Ranger : le certificat vole jusqu'à la pastille de la vitrine et s'y fond, le nombre monte, puis tout s'efface.
   vite : sans le vol (vers la Communauté). */
function vcmRanger(vite){
  var ov=document.getElementById('vcm');if(!ov||!VCM.ouv||VCM.range)return;
  VCM.range=true;
  var vif=ov.querySelector('.vcm-vif');
  if(vif&&!vite)vif.textContent=(VCM.type==='chal'?'Rangé dans les challenges validés du coffre-fort':'Rangé dans la vitrine des payouts du coffre-fort')+' ('+ov.dataset.n+')';
  if(vite){ov.classList.add('fin');vcmPlus(vcmRetirer,260);return}
  if(vcmCalme()||!VCM.pret){ov.classList.add('range','monte');vcmPlus(function(){ov.classList.add('fin')},800);vcmPlus(vcmRetirer,1150);return}
  var c=ov.querySelector('.vcm-c'), v=ov.querySelector('.vcm-v');
  var rc=c.getBoundingClientRect(), rv=v.getBoundingClientRect();
  ov.style.setProperty('--vcm-dx',Math.round(rv.left+rv.width/2-(rc.left+rc.width/2))+'px');
  ov.style.setProperty('--vcm-dy',Math.round(rv.top+rv.height/2-(rc.top+rc.height/2))+'px');
  ov.classList.add('range');
  vcmPlus(function(){ov.classList.add('monte')},780);
  vcmPlus(function(){ov.classList.add('fin')},1550);
  vcmPlus(vcmRetirer,2000);
}
function vcmRetirer(){
  VCM.minu.forEach(clearTimeout);VCM.minu=[];
  var ov=document.getElementById('vcm');if(ov)ov.remove();
  VCM.inertes.forEach(function(e){e.inert=false});VCM.inertes=[];
  document.documentElement.classList.remove('vcm-actif');
  VCM.ouv=false;VCM.range=false;VCM.pret=false;
  var a=VCM.avant;VCM.avant=null;
  if(a&&a.isConnected&&typeof a.focus==='function'){try{a.focus({preventScroll:true})}catch(_){}}
}
/* Le clavier : Échap range ; Tab reste dans le moment ; les raccourcis de l'app attendent (⌘K, ?, G puis une lettre). */
document.addEventListener('keydown',function(e){
  if(!VCM.ouv)return;
  // une fenêtre de l'app ouverte par-dessus (une alerte) prend la touche
  if(document.querySelector('.jda-ov'))return;
  var ov=document.getElementById('vcm');if(!ov)return;
  if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();vcmRanger();return}
  if(e.key==='Tab'){
    var L=Array.prototype.filter.call(ov.querySelectorAll('button'),function(b){return !b.disabled&&b.getClientRects().length>0});
    if(!L.length){e.preventDefault();return}
    var i=L.indexOf(document.activeElement);
    e.preventDefault();
    var j=i<0?(e.shiftKey?L.length-1:0):(i+(e.shiftKey?-1:1)+L.length)%L.length;
    L[j].focus();
    e.stopImmediatePropagation();
    return;
  }
  // Entrée et Espace sur un bouton gardent leur geste (l'action par défaut du navigateur) ; le reste — ⌘K compris —
  // n'atteint pas l'app.
  e.stopImmediatePropagation();
},true);

/* ─── Où le moment se lève ─── */
(function(){
  if(typeof signalerPayout==='function'){
    var sp=signalerPayout;
    signalerPayout=async function(nom){
      var ret=await sp.apply(this,arguments);
      try{
        var a=((getUserData()||{}).accounts||{})[nom];
        if(ret&&ret.cpta&&!(a&&typeof estDemo==='function'&&estDemo(a)))vcMoment('pay',ret.cpta,{n:vcmRang(nom)});
      }catch(_){}
      return ret;
    };
  }
  if(typeof validerChallenge==='function'){
    var vc=validerChallenge;
    validerChallenge=function(o){
      var A0=(getUserData()||{}).accounts||{}, a0=o&&A0[o.nom], avant=a0&&a0.state;
      var r=vc.apply(this,arguments);
      try{
        var a=o&&((getUserData()||{}).accounts||{})[o.nom];
        if(a&&avant!=='passed'&&a.state==='passed'&&!(typeof estDemo==='function'&&estDemo(a)))setTimeout(function(){vcMoment('chal',o.nom)},60);
      }catch(_){}
      return r;
    };
  }
  // Le centre d'ajout : un seul payout, des sept derniers jours (un historique importé n'est pas un payout qui sort).
  if(typeof cpaEnregistrer==='function'){
    var ce=cpaEnregistrer;
    cpaEnregistrer=async function(){
      var av={};(((getUserData()||{}).accounting||{}).payouts||[]).forEach(function(r){if(r&&r.id)av[r.id]=1});
      var r=await ce.apply(this,arguments);
      try{
        var P=((getUserData()||{}).accounting||{}).payouts||[], neufs=P.filter(function(x){return x&&x.id&&!av[x.id]&&Number(x.amount)>0});
        if(neufs.length===1&&String(neufs[0].date||'')>=cpaJourPlus(todayISO(),-7)&&String(neufs[0].date||'')<=todayISO())
          vcMoment('pay',neufs[0].id,{n:vcmRang(neufs[0].account)});
      }catch(_){}
      return r;
    };
  }
})();
