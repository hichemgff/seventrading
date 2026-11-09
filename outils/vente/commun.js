/* ═══ Les pages de vente de Minotor — le mouvement commun (outils/vente/commun.js, copié dans vente/ par pages.py) ═══
   La barre et son menu Produit, les apparitions au défilement, la lumière qui suit le pointeur, l'écran du haut qui se
   redresse, les compteurs, les notifications qui arrivent, les listes vivantes, l'horloge de Paris, les coches, le récit
   collant, la bande des prop firms et l'aperçu du comparateur. Rien ne bouge en mouvement réduit. */
(function(){
  'use strict';
  var BASE=document.documentElement.getAttribute('data-base')||'/';
  var calme=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
  var fin=!!(window.matchMedia&&matchMedia('(pointer: fine)').matches);
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function $(s,r){return (r||document).querySelector(s)}
  function $$(s,r){return [].slice.call((r||document).querySelectorAll(s))}
  window.MV={esc:esc,base:BASE,calme:calme};

  /* ─── La barre ─── */
  var nav=$('#nav');
  if(nav){
    var teinte=function(){nav.classList.toggle('pleine',scrollY>10)};
    addEventListener('scroll',teinte,{passive:true});teinte();
    var prod=$('.produits',nav),bouton=prod&&$('button',prod),tempo=null;
    function ouvre(v){if(!prod)return;prod.classList.toggle('ouvert',v);bouton.setAttribute('aria-expanded',v)}
    if(prod){
      bouton.addEventListener('click',function(e){e.stopPropagation();ouvre(!prod.classList.contains('ouvert'))});
      if(fin){prod.addEventListener('mouseenter',function(){clearTimeout(tempo);ouvre(true)});
        prod.addEventListener('mouseleave',function(){tempo=setTimeout(function(){ouvre(false)},180)})}
      document.addEventListener('click',function(e){if(!prod.contains(e.target))ouvre(false)});
      document.addEventListener('keydown',function(e){if(e.key==='Escape'){ouvre(false);nav.classList.remove('ouvert')}});
    }
    var burger=$('.burger',nav);
    if(burger)burger.addEventListener('click',function(){var o=!nav.classList.contains('ouvert');nav.classList.toggle('ouvert',o);burger.setAttribute('aria-expanded',o);document.body.style.overflow=o?'hidden':''});
  }

  /* ─── Les mots qui montent ─── */
  $$('[data-mots]').forEach(function(el){
    var i=0;
    (function decoupe(n){
      [].slice.call(n.childNodes).forEach(function(c){
        if(c.nodeType===3){
          var f=document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function(m){
            if(!m)return;if(/^\s+$/.test(m)){f.appendChild(document.createTextNode(m));return}
            var s=document.createElement('span');s.className='mot';var t=document.createElement('span');t.textContent=m;t.style.setProperty('--i',i++);s.appendChild(t);f.appendChild(s);
          });
          n.replaceChild(f,c);
        }else if(c.nodeType===1)decoupe(c);
      });
    })(el);
  });

  /* ─── Les apparitions au défilement ─── */
  var vus=$$('[data-anim],[data-mots],.vivant,[data-galerie]');
  function montre(el){el.classList.add('vu');el.dispatchEvent(new CustomEvent('vu'))}
  if('IntersectionObserver' in window&&!calme){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){montre(e.target);io.unobserve(e.target)}})},{threshold:.18,rootMargin:'0px 0px -6% 0px'});
    vus.forEach(function(el){io.observe(el)});
  }else vus.forEach(montre);
  function quandVu(el,f){if(el.classList.contains('vu'))f();else el.addEventListener('vu',f,{once:true})}

  /* ─── La lumière qui suit le pointeur ─── */
  if(fin&&!calme){
    document.addEventListener('pointermove',function(e){
      var c=e.target.closest&&e.target.closest('.lumiere');
      if(c){var r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px')}
    },{passive:true});
    var halo=$('.fond .halo');
    if(halo)document.addEventListener('pointermove',function(e){halo.style.setProperty('--hx',e.clientX+'px');halo.style.setProperty('--hy',(e.clientY+scrollY)+'px')},{passive:true});
  }

  /* ─── L'écran du haut : il se redresse en défilant, et penche un peu vers le pointeur ─── */
  var eh=$('.ecran-hero');
  if(eh&&!calme){
    var ry=0,maj=false;
    function pose(){maj=false;var r=eh.getBoundingClientRect(),p=Math.max(0,Math.min(1,1-(r.top-innerHeight*.15)/(innerHeight*.75)));
      eh.style.setProperty('--rx',(16*(1-p)).toFixed(2)+'deg');eh.style.setProperty('--sc',(.94+.06*p).toFixed(3));eh.style.setProperty('--ry',ry.toFixed(2)+'deg')}
    function demande(){if(!maj){maj=true;requestAnimationFrame(pose)}}
    addEventListener('scroll',demande,{passive:true});addEventListener('resize',demande);pose();
    if(fin)eh.addEventListener('pointermove',function(e){var r=eh.getBoundingClientRect();ry=((e.clientX-r.left)/r.width-.5)*6;demande()});
    if(fin)eh.addEventListener('pointerleave',function(){ry=0;demande()});
  }else if(eh){eh.style.setProperty('--rx','0deg');eh.style.setProperty('--sc','1')}

  /* ─── Les compteurs ─── */
  function fmt(n,dec){var s=Math.abs(n).toFixed(dec||0).split('.');s[0]=s[0].replace(/\B(?=(\d{3})+(?!\d))/g,' ');return s.join(',')}
  $$('[data-compte]').forEach(function(el){
    var cible=parseFloat(el.getAttribute('data-compte')),dec=+(el.getAttribute('data-dec')||0),pre=el.getAttribute('data-pre')||'',suf=el.getAttribute('data-suf')||'';
    var signe=el.hasAttribute('data-signe')?(cible<0?'−':'+'):(cible<0?'−':'');
    function ecrit(v){el.textContent=signe+pre+fmt(v,dec)+suf}
    var hote=el.closest('.vivant,[data-anim]')||el;
    if(calme){ecrit(cible);return}
    ecrit(0);
    quandVu(hote,function(){var t0=null,d=1600;
      (function pas(t){if(!t0)t0=t;var k=Math.min(1,(t-t0)/d),e=1-Math.pow(1-k,4);ecrit(cible*e);if(k<1)requestAnimationFrame(pas)})(performance.now());
    });
    if(!('IntersectionObserver' in window))ecrit(cible);
  });

  /* ─── Les notifications qui arrivent (le haut de l'accueil) ─── */
  $$('.fil-notifs[data-notifs]').forEach(function(box){
    var L=JSON.parse(box.getAttribute('data-notifs')),k=0,max=+box.getAttribute('data-max')||3;
    function carte(n){var d=document.createElement('div');d.className='notif';
      d.innerHTML='<span class="ic '+esc(n.c||'')+'">'+esc(n.i)+'</span><span><b>'+esc(n.t)+'</b>'+esc(n.s)+'</span><time>'+esc(n.h||'')+'</time>';return d}
    function suivante(){
      var d=carte(L[k%L.length]);k++;box.appendChild(d);
      var v=$$('.notif:not(.part)',box);if(v.length>max){var o=v[0];o.classList.add('part');setTimeout(function(){o.remove()},460)}
    }
    if(calme){for(var i=0;i<max;i++)suivante();return}
    setTimeout(function(){suivante();setTimeout(suivante,700);setTimeout(suivante,1400);setInterval(function(){if(!document.hidden)suivante()},3200)},900);
  });

  /* ─── Les listes vivantes (le fil de la Communauté, les annonces) ─── */
  $$('[data-vive]').forEach(function(box){
    var L=JSON.parse(box.getAttribute('data-vive')),k=0,max=+(box.getAttribute('data-max')||4);
    function ligne(n){var d=document.createElement('div');d.className='ligne-vive';d.innerHTML=n;return d}
    function suivante(){box.insertBefore(ligne(L[k%L.length]),box.firstChild);k++;var v=box.children;while(v.length>max)box.removeChild(v[v.length-1])}
    for(var i=0;i<max;i++)suivante();
    if(!calme){var hote=box.closest('.vivant')||box;quandVu(hote,function(){setInterval(function(){if(!document.hidden)suivante()},2600)})}
  });

  /* ─── L'horloge de Paris ─── */
  var horloges=$$('[data-horloge]');
  if(horloges.length){
    var f=new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
    var tic=function(){var t=f.format(new Date());horloges.forEach(function(h){h.textContent=t})};tic();setInterval(tic,1000);
  }

  /* ─── Les coches qui se cochent, l'une après l'autre ─── */
  $$('.coches').forEach(function(box){
    var C=$$('.coche',box);
    if(calme){C.forEach(function(c){c.classList.add('ok')});return}
    var hote=box.closest('.vivant')||box;
    quandVu(hote,function(){
      function tour(){C.forEach(function(c){c.classList.remove('ok')});
        C.forEach(function(c,i){setTimeout(function(){c.classList.add('ok')},500+i*650)});
        setTimeout(tour,500+C.length*650+3200)}
      tour();
    });
  });

  /* ─── Le récit collant : l'étape lue allume son écran ─── */
  $$('.recit').forEach(function(r){
    var E=$$('.recit-etape',r),V=$$('.recit-visuel .ecran',r),fil=$('.recit-fil',r);
    function active(i){E.forEach(function(e,j){e.classList.toggle('actif',j===i)});V.forEach(function(v,j){v.classList.toggle('actif',j===i)})}
    active(0);
    if(calme||!('IntersectionObserver' in window))return;
    var o=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)active(E.indexOf(e.target))})},{rootMargin:'-45% 0px -45% 0px'});
    E.forEach(function(e){o.observe(e)});
    if(fil)addEventListener('scroll',function(){var b=r.getBoundingClientRect(),p=Math.max(0,Math.min(1,(innerHeight*.5-b.top)/b.height));fil.style.setProperty('--p',(p*100).toFixed(1)+'%')},{passive:true});
  });

  /* ═══ À la manière d'Apple : le défilement pilote l'animation ═══
     [data-defil="pose"] : --q de 0 à 1 pendant que la section collante défile (l'écran se range dans son cadre) ;
     .allume : chaque mot s'allume à son tour ; .grandit : --p2 de 0 à 1 à l'entrée dans l'écran. */
  var suivis=$$('[data-defil],.allume,.grandit');
  $$('.allume').forEach(function(el){
    var i=0;(function decoupe(n){[].slice.call(n.childNodes).forEach(function(c){
      if(c.nodeType===3){var f=document.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(function(m){if(!m)return;
        if(/^\s+$/.test(m)){f.appendChild(document.createTextNode(m));return}var s=document.createElement('span');s.className='m'+(n.tagName==='EM'?' or':'');s.textContent=m;s.dataset.i=i++;f.appendChild(s)});
        n.parentNode&&n!==el&&n.tagName==='EM'?n.replaceChild(f,c):n.replaceChild(f,c)}
      else if(c.nodeType===1)decoupe(c)})})(el);
    el._mots=$$('.m',el);
  });
  function borne(x){return x<0?0:x>1?1:x}
  var attend=false;
  function defile(){attend=false;var H=innerHeight;
    suivis.forEach(function(el){var r=el.getBoundingClientRect();if(r.bottom<-H||r.top>2*H)return;
      if(el.getAttribute('data-defil')==='pose'){el.style.setProperty('--q',borne((H*.62-r.top)/(r.height-H*.38)*1.1).toFixed(4))}
      if(el.classList.contains('grandit')){el.style.setProperty('--p2',borne((H-r.top)/(H*.7)).toFixed(4))}
      if(el._mots){var p=borne((H*.85-r.top)/(r.height+H*.4)),n=el._mots.length;
        el._mots.forEach(function(m,i){var w=borne(p*n*1.25-i);if(m._w!==w){m._w=w;m.style.setProperty('--w',w.toFixed(3))}})}
    })}
  if(!calme&&suivis.length){addEventListener('scroll',function(){if(!attend){attend=true;requestAnimationFrame(defile)}},{passive:true});addEventListener('resize',defile);defile()}

  /* La galerie horizontale : les pastilles, l'avance toute seule, la pause */
  $$('[data-galerie]').forEach(function(g){
    var D=$$('.diapo',g),pied=g.nextElementSibling,pts=pied&&$('.points',pied),lec=pied&&$('.lecture',pied),k=0,minuteur=null,pause=calme,duree=5000;
    if(!pts)return;
    pts.innerHTML=D.map(function(d,i){return '<button type="button" aria-label="Diapositive '+(i+1)+'"></button>'}).join('');
    var B=$$('button',pts);
    function marque(i){k=i;B.forEach(function(b,j){b.setAttribute('aria-current',j===i);if(j===i){b.style.setProperty('--duree',duree+'ms');var c=b.cloneNode(true);b.replaceWith(c);B[j]=c;c.addEventListener('click',function(){va(j,true)})}});
      D.forEach(function(d,j){d.classList.toggle('actif',j===i)})}
    function va(i,main){g.scrollTo({left:D[i].offsetLeft-D[0].offsetLeft,behavior:calme?'auto':'smooth'});marque(i);relance()}
    function relance(){clearTimeout(minuteur);if(!pause)minuteur=setTimeout(function(){va((k+1)%D.length)},duree)}
    B.forEach(function(b,i){b.addEventListener('click',function(){va(i,true)})});
    var t=null;g.addEventListener('scroll',function(){clearTimeout(t);t=setTimeout(function(){var x=g.scrollLeft,best=0,dm=1e9;D.forEach(function(d,j){var dd=Math.abs(d.offsetLeft-D[0].offsetLeft-x);if(dd<dm){dm=dd;best=j}});if(best!==k){marque(best);relance()}},120)},{passive:true});
    function icone(){lec.innerHTML=pause?'<svg viewBox="0 0 14 14"><path d="M3 1.5v11l9.5-5.5z"/></svg>':'<svg viewBox="0 0 14 14"><path d="M3 1.5h3v11H3zM8 1.5h3v11H8z"/></svg>';lec.setAttribute('aria-label',pause?'Lire':'Pause');pied.classList.toggle('pause',pause)}
    if(lec){lec.addEventListener('click',function(){pause=!pause;icone();relance()});icone()}
    marque(0);
    quandVu(g.closest('.vivant')||g,function(){if('IntersectionObserver' in window){relance()}});
  });

  /* ─── Les données du comparateur (résumé) : la bande des prop firms, l'aperçu de l'accueil, les nombres du texte ─── */
  var besoin=$('[data-bande]')||$('[data-apercu]')||$('[data-nb]');
  if(besoin)fetch(BASE+'resume.json').then(function(r){return r.json()}).then(function(D){
    var nf=Object.keys(D.firmes).length,no=D.offres.length;
    $$('[data-nb="firmes"]').forEach(function(e){e.textContent=nf});
    $$('[data-nb="offres"]').forEach(function(e){e.textContent=no});
    function logo(id){var F=D.firmes[id];return F&&F.logo?'<img class="logo" src="'+BASE+esc(F.logo)+'" alt="" loading="lazy" width="30" height="30">':''}
    $$('[data-bande]').forEach(function(box){
      var ids=Object.keys(D.firmes).filter(function(k){return D.firmes[k].logo}).sort(function(a,b){return (D.firmes[b].popN-D.firmes[a].popN)||D.firmes[a].nom.localeCompare(D.firmes[b].nom)});
      var moitie=Math.ceil(ids.length/2),rangs=[ids.slice(0,moitie),ids.slice(moitie)];
      box.innerHTML=rangs.map(function(L,i){var h=L.map(function(k){return '<span class="firme-puce">'+logo(k)+esc(D.firmes[k].nom)+'</span>'}).join('');
        return '<div class="defile'+(i?' inverse':'')+'"><div class="defile-piste">'+h+h.replace(/class="firme-puce"/g,'class="firme-puce" aria-hidden="true"')+'</div></div>'}).join('');
    });
    $$('[data-apercu]').forEach(function(box){
      var t=+(box.getAttribute('data-apercu')||50000),par={};
      D.offres.forEach(function(o){if(o.t!==t)return;var c=par[o.f];if(!c||o.score>c.score)par[o.f]=o});
      var L=Object.keys(par).map(function(k){return par[k]}).sort(function(a,b){return b.score-a.score}).slice(0,5);
      function usd(n){return '$'+fmt(n,n%1?2:0)}
      box.innerHTML=L.map(function(o,i){var F=D.firmes[o.f],n=Math.round(o.score),c=n>=8?'haute':n>=4?'moyenne':'basse',px=o.promo!=null?o.promo:o.prix;
        return '<div class="apercu-ligne" style="--i:'+i+'">'+logo(o.f)+'<div class="apercu-firme"><b>'+esc(F.nom)+'</b><small>'+esc(o.formule)+' · '+(o.t/1000)+'K</small></div>'+
          '<span class="apercu-prix">'+usd(px)+(o.promo!=null?'<s>'+usd(o.prix)+'</s>':'')+'</span>'+
          '<div class="score '+c+'" style="--v:'+o.score+';--i:'+i+'"><svg viewBox="0 0 44 44" aria-hidden="true"><circle class="f" cx="22" cy="22" r="19" pathLength="100"/><circle class="p" cx="22" cy="22" r="19" pathLength="100"/></svg><span>'+n+'</span></div></div>'}).join('');
    });
  }).catch(function(){});
})();
/* La FAQ : une réponse s'ouvre et se referme en douceur (la hauteur suit), le chevron tourne ; sans animation en mouvement réduit. */
(function(){
  'use strict';
  var calme=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
  [].forEach.call(document.querySelectorAll('.faq-page .faq details'),function(d){
    var s=d.querySelector('summary'),r=d.querySelector('.faq-r');if(!s||!r||calme||!r.animate)return;
    var anim=null;
    s.addEventListener('click',function(e){
      e.preventDefault();
      if(anim){anim.cancel();anim=null}
      var ouvre=!d.open,h0=d.open?r.offsetHeight:0;
      if(ouvre)d.open=true;
      var h1=ouvre?r.scrollHeight:0;
      anim=r.animate([{height:h0+'px',opacity:ouvre?0:1},{height:h1+'px',opacity:ouvre?1:0}],{duration:ouvre?420:320,easing:'cubic-bezier(.32,.72,0,1)'});
      anim.onfinish=function(){anim=null;if(!ouvre)d.open=false};
    });
  });
})();
/* « Tout, en détail » : le sélecteur segmenté (le pouce glisse sous le groupe choisi, flèches du clavier comprises). */
(function(){
  'use strict';
  [].forEach.call(document.querySelectorAll('.seg'),function(seg){
    var B=[].slice.call(seg.querySelectorAll('[role=tab]')),pouce=seg.querySelector('.seg-pouce');
    var P=B.map(function(b){return document.getElementById(b.getAttribute('aria-controls'))});
    var cour=0;
    function place(){var b=B[cour];pouce.style.width=b.offsetWidth+'px';pouce.style.transform='translateX('+b.offsetLeft+'px)'}
    function va(i,clavier){
      if(i===cour&&!clavier)return;
      B.forEach(function(b,j){b.setAttribute('aria-selected',j===i?'true':'false');b.tabIndex=j===i?0:-1});
      P.forEach(function(p,j){if(!p)return;p.hidden=j!==i;p.classList.toggle('entre',j===i);var g=p.querySelector('.fn-grille');if(g)g.classList.add('vu')});
      cour=i;place();
      var z=seg.parentElement;if(z&&z.scrollWidth>z.clientWidth){var b=B[i];z.scrollTo({left:b.offsetLeft-(z.clientWidth-b.offsetWidth)/2,behavior:'smooth'})}
      if(clavier)B[i].focus();
    }
    B.forEach(function(b,i){
      b.tabIndex=i===0?0:-1;
      b.addEventListener('click',function(){va(i)});
      b.addEventListener('keydown',function(e){var k=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(k){e.preventDefault();va((cour+k+B.length)%B.length,true)}});
    });
    P.forEach(function(p,j){if(p)p.hidden=j!==0});
    pouce.style.transition='none';place();void pouce.offsetWidth;pouce.style.transition='';
    window.addEventListener('resize',place);
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(place);
  });
})();
/* L'accueil refait : --p des sections [data-p] (0 quand elles entrent, 1 quand leur haut atteint le cinquième de l'écran), et la visite
   collante (le chapitre suit le défilement ; un clic sur un chapitre y mène). */
(function(){
  'use strict';
  var calme=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
  function borne(x){return x<0?0:x>1?1:x}
  var P=[].slice.call(document.querySelectorAll('[data-p]')),V=[].slice.call(document.querySelectorAll('[data-visite]'));
  if(!P.length&&!V.length)return;
  var visites=V.map(function(v){
    var L=[].slice.call(v.querySelectorAll('.visite-liste li')),E=[].slice.call(v.querySelectorAll('.fenetre-ecrans img')),
        PI=[].slice.call(v.querySelectorAll('.visite-pieces img')),D=[].slice.call(v.querySelectorAll('.visite-points i')),n=L.length,cour=0;
    function va(i){if(i===cour)return;cour=i;
      L.forEach(function(l,j){l.classList.toggle('actif',j===i)});E.forEach(function(e,j){e.classList.toggle('actif',j===i)});
      PI.forEach(function(p){p.classList.toggle('actif',+p.getAttribute('data-i')===i)});D.forEach(function(d,j){d.classList.toggle('actif',j===i)})}
    L.forEach(function(l,i){var b=l.querySelector('button');if(b)b.addEventListener('click',function(){
      var y=v.getBoundingClientRect().top+scrollY+(i+.5)/n*(v.offsetHeight-innerHeight);scrollTo({top:y,behavior:calme?'auto':'smooth'})})});
    return function(){var r=v.getBoundingClientRect(),p=borne(-r.top/Math.max(1,r.height-innerHeight));va(Math.min(n-1,Math.floor(p*n)))};
  });
  var attend=false;
  function maj(){attend=false;var H=innerHeight;
    if(!calme)P.forEach(function(el){var r=el.getBoundingClientRect();if(r.bottom<-H||r.top>2*H)return;el.style.setProperty('--p',borne((H-r.top)/(H*.8)).toFixed(3))});
    visites.forEach(function(f){f()})}
  function demande(){if(!attend){attend=true;requestAnimationFrame(maj)}}
  addEventListener('scroll',demande,{passive:true});addEventListener('resize',demande);maj();
})();
/* Les écrans en 3D : --q du haut (0 en haut de page, 1 quand il a défilé de 60 %), --mx / --my (le pointeur, de -0,5 à 0,5) sur la
   scène, --vp (la progression dans la visite) et la classe .sort de l'écran qui part. */
(function(){
  'use strict';
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  function borne(x){return x<0?0:x>1?1:x}
  var Q=[].slice.call(document.querySelectorAll('[data-q]')),M=[].slice.call(document.querySelectorAll('[data-pointeur]')),V=[].slice.call(document.querySelectorAll('[data-visite]'));
  var attend=false;
  function maj(){attend=false;
    Q.forEach(function(el){var r=el.getBoundingClientRect();el.style.setProperty('--q',borne(-r.top/(r.height*.6)).toFixed(3))});
    V.forEach(function(v){var r=v.getBoundingClientRect();v.style.setProperty('--vp',borne(-r.top/Math.max(1,r.height-innerHeight)).toFixed(3))})}
  function demande(){if(!attend){attend=true;requestAnimationFrame(maj)}}
  addEventListener('scroll',demande,{passive:true});maj();
  if(window.matchMedia&&matchMedia('(pointer: fine)').matches)addEventListener('pointermove',function(e){var x=(e.clientX/innerWidth-.5).toFixed(3),y=(e.clientY/innerHeight-.5).toFixed(3);
    M.forEach(function(m){m.style.setProperty('--mx',x);m.style.setProperty('--my',y)})},{passive:true});
  // la visite : l'écran qui part garde un instant la classe .sort (il bascule vers la gauche)
  V.forEach(function(v){var E=[].slice.call(v.querySelectorAll('.fenetre-ecrans img')),prec=E.filter(function(e){return e.classList.contains('actif')})[0];
    new MutationObserver(function(){var a=E.filter(function(e){return e.classList.contains('actif')})[0];
      if(a&&a!==prec){if(prec){var p=prec;p.classList.add('sort');setTimeout(function(){p.classList.remove('sort')},900)}prec=a}}).observe(v.querySelector('.fenetre-ecrans'),{subtree:true,attributes:true,attributeFilter:['class']})});
})();
/* Le motion de l'écran central : le curseur va d'un point à l'autre (data-demo : x, y en % de l'écran, e l'écran ouvert), clique,
   l'écran change. Seulement quand la scène est à l'écran et l'onglet visible ; rien en mouvement réduit. */
(function(){
  'use strict';
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  [].forEach.call(document.querySelectorAll('[data-demo]'),function(d){
    var E=JSON.parse(d.getAttribute('data-demo')),I=[].slice.call(d.querySelectorAll(':scope>img')),clic=d.querySelector('.demo-clic'),k=0,vu=false,minuteur=null;
    function pose(x,y){d.style.setProperty('--cx',x+'%');d.style.setProperty('--cy',y+'%')}
    function etape(){if(!vu||document.hidden){minuteur=setTimeout(etape,800);return}
      var e=E[k%E.length];k++;pose(e.x,e.y);
      minuteur=setTimeout(function(){clic.classList.remove('clic');void clic.offsetWidth;clic.classList.add('clic');
        I.forEach(function(im,j){im.classList.toggle('actif',j===e.e)});minuteur=setTimeout(etape,2300)},1150)}
    pose(62,58);
    new IntersectionObserver(function(L){vu=L[0].isIntersecting}).observe(d);
    minuteur=setTimeout(etape,2600);
  });
})();

/* Les écrans de l'appli en HTML (.vif, pages.py) : l'iframe, à la taille de l'appli, se met à l'échelle de sa boîte (--k). */
(function(){
  var V=[].slice.call(document.querySelectorAll('.vif'));if(!V.length)return;
  function k(v){var w=parseFloat(v.style.getPropertyValue('--w'))||1440;if(v.clientWidth)v.style.setProperty('--k',(v.clientWidth/w).toFixed(5))}
  V.forEach(k);
  if('ResizeObserver' in window){var ro=new ResizeObserver(function(L){L.forEach(function(e){k(e.target)})});V.forEach(function(v){ro.observe(v)})}
  else addEventListener('resize',function(){V.forEach(k)});
})();
