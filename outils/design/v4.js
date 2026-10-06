
/* ═══ JEDUSOR V2 — LES GRANDS EFFETS ═══
   Poussiere d'or, grille lumineuse, solde qui roule, filet du mode boss,
   mesure de lecture. Chaque boucle d'animation
   s'arrete des qu'elle n'est plus visible, et rien ne tourne en mode calme. */
(function(){
  var R=document.documentElement;
  var fin=!!(window.matchMedia&&matchMedia('(pointer:fine)').matches);
  function actif(){return R.classList.contains('v2')&&!R.classList.contains('v2-calme')}
  var DPR=Math.min(2,window.devicePixelRatio||1);
  var px=-999,py=-999;
  document.addEventListener('pointermove',function(e){px=e.clientX;py=e.clientY},{passive:true});
  document.addEventListener('pointerdown',function(e){px=e.clientX;py=e.clientY},{passive:true,capture:true});

  /* ── La grille lumineuse ── */
  var grille=document.createElement('div');grille.className='v2-grille';document.body.insertBefore(grille,document.body.firstChild);
  if(fin){
    var rg=0;
    document.addEventListener('pointermove',function(){
      if(!actif())return;
      if(rg)return;rg=requestAnimationFrame(function(){rg=0;grille.style.setProperty('--cx',px+'px');grille.style.setProperty('--cy',py+'px');grille.classList.add('on')});
    },{passive:true});
    document.addEventListener('pointerleave',function(){grille.classList.remove('on')});
  }

  /* ── La poussiere d'or de l'accueil : des grains qui montent, se relient,
        et s'ecartent du curseur ── */
  var hero=document.querySelector('.home-hero'),cv=null,ctx=null,grains=[],vivant=false,visible=false,W=0,H=0,rafD=0;
  function taille(){
    if(!cv)return;var r=hero.getBoundingClientRect();W=r.width;H=r.height;
    cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);ctx.setTransform(DPR,0,0,DPR,0,0);
    var n=Math.round(Math.min(90,W*H/9000));
    while(grains.length<n)grains.push(grain(true));grains.length=n;
  }
  function grain(partout){
    return {x:Math.random()*W,y:partout?Math.random()*H:H+10,r:.4+Math.random()*1.5,v:.12+Math.random()*.38,
      d:(Math.random()-.5)*.25,a:.25+Math.random()*.6,p:Math.random()*6.28}
  }
  function dessine(t){
    rafD=0;
    if(!vivant||!visible||!actif()||document.hidden)return;
    ctx.clearRect(0,0,W,H);
    var r=hero.getBoundingClientRect(),mx=px-r.left,my=py-r.top;
    for(var i=0;i<grains.length;i++){
      var g=grains[i];
      g.y-=g.v;g.x+=g.d+Math.sin(t/1400+g.p)*.15;
      var dx=g.x-mx,dy=g.y-my,dd=dx*dx+dy*dy;
      if(dd<14400){var f=(1-Math.sqrt(dd)/120)*1.6;g.x+=dx/Math.sqrt(dd+1)*f;g.y+=dy/Math.sqrt(dd+1)*f}
      if(g.y<-10||g.x<-20||g.x>W+20){grains[i]=grain(false);continue}
      var sc=.6+.4*Math.sin(t/600+g.p);
      ctx.beginPath();ctx.arc(g.x,g.y,g.r,0,6.283);
      ctx.fillStyle='rgba(246,227,161,'+(g.a*sc).toFixed(3)+')';ctx.fill();
    }
    // Les fils : deux grains proches se relient, plus fort pres du curseur.
    ctx.lineWidth=.6;
    for(var a=0;a<grains.length;a++)for(var b=a+1;b<grains.length;b++){
      var A=grains[a],B=grains[b],x=A.x-B.x,y=A.y-B.y,q=x*x+y*y;
      if(q<5200){
        var cx=(A.x+B.x)/2-mx,cy=(A.y+B.y)/2-my,pres=Math.max(0,1-Math.sqrt(cx*cx+cy*cy)/220);
        ctx.strokeStyle='rgba(212,175,55,'+((1-q/5200)*(.08+pres*.35)).toFixed(3)+')';
        ctx.beginPath();ctx.moveTo(A.x,A.y);ctx.lineTo(B.x,B.y);ctx.stroke();
      }
    }
    rafD=requestAnimationFrame(dessine);
  }
  function relance(){if(!rafD&&vivant&&visible&&actif()&&!document.hidden)rafD=requestAnimationFrame(dessine)}
  if(hero){
    cv=document.createElement('canvas');cv.className='v2-poussiere';ctx=cv.getContext('2d');hero.appendChild(cv);
    vivant=true;taille();
    if('IntersectionObserver' in window)new IntersectionObserver(function(es){visible=es[0].isIntersecting&&es[0].target.offsetParent!==null;if(visible){taille();cv.classList.add('on');relance()}},{threshold:0}).observe(hero);
    window.addEventListener('resize',function(){taille()},{passive:true});
    document.addEventListener('visibilitychange',relance);
  }

  /* ── Le grand solde roule, chiffre a chiffre, comme un compteur ── */
  function roule(el){
    if(!el||!actif()||el.dataset.v2Odo)return;
    var txt=el.textContent;
    if(!/\d/.test(txt)||txt.length>24)return;
    var html='',k=0;
    for(var i=0;i<txt.length;i++){
      var c=txt[i];
      if(/\d/.test(c)){
        var col='';for(var j=0;j<20;j++)col+=(j%10)+'<br>';
        html+='<span class="v2-od"><span class="v2-od-r" style="--n:'+(10+ +c)+';--k:'+k+'">'+col+'</span></span>';
      }else html+='<span class="v2-od-c" style="--k:'+k+'">'+(c===' '?'&nbsp;':c.replace(/[&<>]/g,''))+'</span>';
      k++;
    }
    el.innerHTML=html;el.dataset.v2Odo=txt;
    void el.offsetWidth;
    requestAnimationFrame(function(){el.classList.add('v2-od-go')});
    setTimeout(function(){
      // Le texte d'origine revient, intact : un rendu suivant le retrouve tel quel.
      if(el.dataset.v2Odo===txt&&el.querySelector('.v2-od')){el.textContent=txt}
      delete el.dataset.v2Odo;el.classList.remove('v2-od-go');
    },1600+k*70+300);
  }

  /* ── A l'entree d'une vue ── */
  var sw=window.switchView;
  window.switchView=function(v){
    var r=sw.apply(this,arguments);
    if(actif()&&(v==='home'))requestAnimationFrame(function(){roule(document.querySelector('#view-home .home-net-val'))});
    return r;
  };

  /* ── A l'arrivee dans l'application, le solde roule une premiere fois ── */
  (function(){
    function montre(id){var e=document.getElementById(id);if(!e)return false;var s=getComputedStyle(e);return s.display!=='none'&&s.visibility!=='hidden'&&+s.opacity>0.05}
    function guette(){
      if(montre('login-overlay')||montre('boot-overlay')){setTimeout(guette,150);return}
      roule(document.querySelector('#view-home.active .home-net-val'));
    }
    setTimeout(guette,300);
  })();

  /* ── La barre haute mesure la lecture de la page ── */
  var barre=document.querySelector('.hud-bar'),lu=null,rl=0;
  if(barre){lu=document.createElement('div');lu.className='v2-lu';barre.appendChild(lu)}
  function mesure(){
    rl=0;if(!lu)return;
    var h=document.documentElement.scrollHeight-window.innerHeight;
    lu.style.transform='scaleX('+(h>40?Math.min(1,window.scrollY/h):0).toFixed(4)+')';
  }
  window.addEventListener('scroll',function(){if(!rl)rl=requestAnimationFrame(mesure)},{passive:true});
  var sw2=window.switchView;window.switchView=function(){var r=sw2.apply(this,arguments);requestAnimationFrame(mesure);return r};

})();
