/* ════════════════════════════════════════════════════════════════════
   BEFORE 30 — les composants de la maison
   Rien de natif dans les écrans (comme dans Minotor) : listes de choix,
   calendrier, fenêtres, confirmations et bulles sont dessinés ici.
   ════════════════════════════════════════════════════════════════════ */
'use strict';

const CALME=(function(){try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(_){return false}})();
const ICO={
  accueil:'<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  pockets:'<rect x="3" y="7" width="18" height="13" rx="3"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18"/>',
  cap:'<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  objectifs:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
  calendrier:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  moins:'<path d="M5 12h14"/>',
  croix:'<path d="M6 6l12 12M18 6 6 18"/>',
  gauche:'<path d="m15 6-6 6 6 6"/>',
  droite:'<path d="m9 6 6 6-6 6"/>',
  bas:'<path d="m6 9 6 6 6-6"/>',
  import:'<path d="M12 15V3m0 0L8 7m4-4 4 4M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
  sortie:'<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H3"/>',
  sablier:'<path d="M6 3h12M6 21h12M7 3c0 5 10 5 10 9s-10 4-10 9M17 3c0 5-10 5-10 9s10 4 10 9"/>',
  pont:'<path d="M3 17h18M5 17V9m14 8V9M3 9c3 0 6-3 9-3s6 3 9 3M9 17v-5m6 5v-5"/>',
  palier:'<path d="M3 20h5v-5h5v-5h5V5h3"/>',
  courbe:'<path d="M3 17l5-6 4 3 4-6 5 4"/><path d="M3 21h18"/>',
  eclair:'<path d="M13 3 5 13h6l-1 8 8-10h-6z"/>',
  fleche:'<path d="M5 12h14m-5-5 5 5-5 5"/>',
  poubelle:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  crayon:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  oeil:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  coche:'<path d="m5 12 5 5 9-10"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  attention:'<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17v.5"/>',
  minotor:'<path d="M5 4l2.5 6.5L12 13l4.5-2.5L19 4M8 13l4 7 4-7"/>',
  menu:'<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>',
  reglages:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>'
};
function ico(n,cls){return '<svg class="ic'+(cls?' '+cls:'')+'" viewBox="0 0 24 24" aria-hidden="true">'+(ICO[n]||'')+'</svg>'}

/* ── Le contour de focus ne sert qu'au clavier ── */
document.addEventListener('keydown',function(e){if(e.key==='Tab'||/^Arrow/.test(e.key))document.documentElement.classList.add('clavier')},true);
document.addEventListener('pointerdown',function(){document.documentElement.classList.remove('clavier')},true);

/* ── Les chiffres qui montent ── */
function fmtDe(f,v){
  if(f==='eur')return eur(v);
  if(f==='eurS')return eurS(v);
  if(f==='pct')return pctFr(v);
  if(f==='int')return String(Math.round(v));
  if(f==='usd')return usd(v);
  return eurC(v);
}
function nb(v,f,cls){return '<b class="nb'+(cls?' '+cls:'')+'" data-n="'+(Number(v)||0)+'" data-f="'+(f||'eurC')+'">'+fmtDe(f||'eurC',Number(v)||0)+'</b>'}
function compter(root){
  if(CALME)return;
  const els=[].slice.call((root||document).querySelectorAll('[data-n]'));
  if(!els.length)return;
  const t0=performance.now(), D=1100;
  els.forEach(function(e){e.textContent=fmtDe(e.dataset.f,0)});
  (function pas(t){
    const u=Math.min(1,(t-t0)/D), k=1-Math.pow(1-u,3);
    els.forEach(function(e){e.textContent=fmtDe(e.dataset.f,Number(e.dataset.n)*k)});
    if(u<1)requestAnimationFrame(pas);
    else els.forEach(function(e){e.textContent=fmtDe(e.dataset.f,Number(e.dataset.n))});
  })(t0);
}

/* ── Anneaux ── */
function anneau(pct,o){
  o=o||{};
  const t=o.taille||64, ep=o.ep||6, r=(t-ep)/2, c=2*Math.PI*r, p=Math.max(0,Math.min(100,Number(pct)||0));
  return '<svg class="an'+(o.cls?' '+o.cls:'')+'" width="'+t+'" height="'+t+'" viewBox="0 0 '+t+' '+t+'" style="--c:'+(o.couleur||'var(--b)')+'" aria-hidden="true">'
    +'<circle class="an-f" cx="'+t/2+'" cy="'+t/2+'" r="'+r+'" stroke-width="'+ep+'"/>'
    +'<circle class="an-v" cx="'+t/2+'" cy="'+t/2+'" r="'+r+'" stroke-width="'+ep+'" pathLength="100" '
      +'style="--p:'+p.toFixed(2)+'" transform="rotate(-90 '+t/2+' '+t/2+')"/>'
    +'</svg>';
}
/* Le donut des pockets : un segment par pocket, à sa part du capital positif. */
function donutPockets(R,taille){
  const t=taille||240, ep=14, r=(t-ep)/2-6, cx=t/2;
  const pos=POCKETS.filter(function(p){return R.soldes[p.id]>0});
  const somme=pos.reduce(function(s,p){return s+R.soldes[p.id]},0);
  var h='<svg class="donut" viewBox="0 0 '+t+' '+t+'" aria-hidden="true">'
    +'<circle class="donut-f" cx="'+cx+'" cy="'+cx+'" r="'+r+'" stroke-width="'+ep+'"/>';
  if(somme>0){
    const ecart=pos.length>1?1.6:0;   // en % du tour
    var depart=0;
    pos.forEach(function(p,i){
      const part=R.soldes[p.id]/somme*100, long=Math.max(.4,part-ecart);
      h+='<circle class="donut-s" cx="'+cx+'" cy="'+cx+'" r="'+r+'" stroke-width="'+ep+'" pathLength="100" '
        +'style="--c:'+TEINTES[p.id]+';--l:'+long.toFixed(2)+';--o:'+(-depart).toFixed(2)+';--i:'+i+'" '
        +'transform="rotate(-90 '+cx+' '+cx+')"/>';
      depart+=part;
    });
  }
  // Le temps : un fin anneau intérieur, de la première ligne à l'échéance.
  if(R.tempsFait!=null){
    const r2=r-ep/2-9;
    h+='<circle class="donut-t-f" cx="'+cx+'" cy="'+cx+'" r="'+r2+'"/>'
      +'<circle class="donut-t" cx="'+cx+'" cy="'+cx+'" r="'+r2+'" pathLength="100" style="--p:'+(R.tempsFait*100).toFixed(2)+'" transform="rotate(-90 '+cx+' '+cx+')"/>';
  }
  return h+'</svg>';
}

/* ── Les courbes ──
   Une courbe : l'aire du cumul en haut, les entrées et sorties du jour en bas,
   un viseur qui suit la souris (ou le doigt) et une bulle. */
const COURBES={};
var courbeN=0;
function courbeHTML(serie,o){
  o=o||{};
  if(!serie||!serie.length)return '<div class="vide">'+esc(o.vide||'La courbe apparaîtra dès le premier mouvement')+'</div>';
  const id='cb'+(++courbeN), W=1000, H=o.h||260, HB=Math.round(H*.24), HA=H-HB-14;
  const pts=serie.length===1?[{iso:serie[0].iso,e:0,s:0,cum:serie[0].cum-serie[0].e+serie[0].s,fantome:true}].concat(serie):serie;
  const vals=pts.map(function(p){return p.cum}).concat([0]);
  if(o.cible)vals.push(o.cible);
  const vMin=Math.min.apply(null,vals), vMax=Math.max.apply(null,vals), ec=(vMax-vMin)||1;
  const x=function(i){return pts.length<2?W/2:i*W/(pts.length-1)};
  const y=function(v){return 10+(1-(v-vMin)/ec)*(HA-14)};
  const ligne=pts.map(function(p,i){return (i?'L':'M')+x(i).toFixed(1)+' '+y(p.cum).toFixed(1)}).join(' ');
  const aire=ligne+' L'+x(pts.length-1).toFixed(1)+' '+y(Math.max(vMin,Math.min(0,vMax))).toFixed(1)+' L0 '+y(Math.max(vMin,Math.min(0,vMax))).toFixed(1)+'Z';
  const fl=pts.map(function(p){return Math.max(p.e,p.s)}).filter(function(v){return v>0}).sort(function(a,b){return a-b});
  const mFlux=Math.max(1,fl.length?fl[Math.min(fl.length-1,Math.floor(fl.length*.9))]*1.15:1);
  const hb=function(v){return Math.min(1,v/mFlux)*(HB/2-2)};
  const yb=H-HB/2, lb=Math.max(1.5,Math.min(14,W/pts.length*.5));
  var barres='';
  pts.forEach(function(p,i){
    if(p.e>0)barres+='<rect class="cb-e" x="'+(x(i)-lb/2).toFixed(1)+'" y="'+(yb-hb(p.e)).toFixed(1)+'" width="'+lb.toFixed(1)+'" height="'+hb(p.e).toFixed(1)+'" style="--i:'+i+'"/>';
    if(p.s>0)barres+='<rect class="cb-s" x="'+(x(i)-lb/2).toFixed(1)+'" y="'+yb.toFixed(1)+'" width="'+lb.toFixed(1)+'" height="'+hb(p.s).toFixed(1)+'" style="--i:'+i+'"/>';
  });
  COURBES[id]={pts:pts,x:x,y:y,W:W,H:H,fmt:o.fmt||eurC};
  const zero=(vMin<0&&vMax>0)?'<line class="cb-zero" x1="0" x2="'+W+'" y1="'+y(0).toFixed(1)+'" y2="'+y(0).toFixed(1)+'"/>':'';
  const cible=o.cible&&o.cible>vMin&&o.cible<=vMax?'<line class="cb-cible" x1="0" x2="'+W+'" y1="'+y(o.cible).toFixed(1)+'" y2="'+y(o.cible).toFixed(1)+'"/>':'';
  const dern=pts[pts.length-1];
  return '<div class="cb" data-cb="'+id+'" style="--c:'+(o.couleur||'var(--b)')+';--h:'+H+'px">'
    +'<div class="cb-y"><span>'+esc(eurC(vMax))+'</span><span>'+esc(eurC(vMin))+'</span></div>'
    +'<div class="cb-z">'
      +'<svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" aria-hidden="true">'
        +'<line class="cb-mid" x1="0" x2="'+W+'" y1="'+yb.toFixed(1)+'" y2="'+yb.toFixed(1)+'"/>'
        +zero+cible
        +'<path class="cb-aire" d="'+aire+'"/>'
        +'<path class="cb-l" d="'+ligne+'" pathLength="1"/>'
        +barres
      +'</svg>'
      +'<i class="cb-fin" style="left:'+(x(pts.length-1)/W*100).toFixed(2)+'%;top:'+(y(dern.cum)/H*100).toFixed(2)+'%"></i>'
      +'<i class="cb-x"></i><i class="cb-pt"></i><div class="cb-tip" role="status"></div>'
    +'</div>'
    +'<div class="cb-xl"><span>'+esc(jourCourt(pts[0].iso))+'</span><span>'+esc(jourCourt(dern.iso))+'</span></div>'
    +'</div>';
}
function lierCourbes(root){
  (root||document).querySelectorAll('.cb[data-cb]').forEach(function(el){
    if(el._lie)return; el._lie=1;
    const C=COURBES[el.dataset.cb]; if(!C)return;
    const z=el.querySelector('.cb-z'), vx=el.querySelector('.cb-x'), pt=el.querySelector('.cb-pt'), tip=el.querySelector('.cb-tip');
    const montrer=function(cx){
      const r=z.getBoundingClientRect();
      const u=Math.max(0,Math.min(1,(cx-r.left)/r.width));
      const i=Math.round(u*(C.pts.length-1)), p=C.pts[i];
      const px=C.x(i)/C.W*100, py=C.y(p.cum)/C.H*100;
      vx.style.left=px+'%'; pt.style.left=px+'%'; pt.style.top=py+'%';
      tip.innerHTML='<b>'+esc(p.fantome?'Avant':jourCourt(p.iso))+'</b><span>'+esc(C.fmt(p.cum))+'</span>'
        +(p.e?'<em class="hausse">+'+esc(eurC(p.e))+'</em>':'')+(p.s?'<em class="baisse">−'+esc(eurC(p.s))+'</em>':'');
      tip.style.left=Math.max(8,Math.min(92,px))+'%';
      el.classList.add('vise');
    };
    z.addEventListener('pointermove',function(e){montrer(e.clientX)});
    z.addEventListener('pointerdown',function(e){montrer(e.clientX)});
    z.addEventListener('pointerleave',function(){el.classList.remove('vise')});
  });
}

/* ── Les fenêtres ── */
const PILE=[];
function dialogue(o){
  const ov=document.createElement('div');
  ov.className='dlg-ov'+(o.panneau?' panneau':'')+(o.cls?' '+o.cls:'');
  if(o.id)ov.id=o.id;
  ov.innerHTML='<div class="dlg'+(o.large?' large':'')+'" role="dialog" aria-modal="true" aria-labelledby="dlg-t-'+PILE.length+'"'
    +(o.couleur?' style="--pc:'+o.couleur+'"':'')+'>'
    +'<div class="dlg-h"><div class="dlg-ht">'+(o.avant||'')+'<div><h2 id="dlg-t-'+PILE.length+'">'+esc(o.titre||'')+'</h2>'
      +(o.sous?'<p class="dlg-s">'+esc(o.sous)+'</p>':'')+'</div></div>'
      +'<button class="btn-ic dlg-x" data-fermer aria-label="Fermer">'+ico('croix')+'</button></div>'
    +'<div class="dlg-b">'+(o.corps||'')+'</div>'
    +(o.pied?'<div class="dlg-p">'+o.pied+'</div>':'')
    +'</div>';
  document.body.appendChild(ov);
  const D={ov:ov,el:ov.querySelector('.dlg'),corps:ov.querySelector('.dlg-b'),o:o,avant:document.activeElement};
  D.fermer=function(v){
    const i=PILE.indexOf(D); if(i<0)return; PILE.splice(i,1);
    ov.classList.add('sort');
    setTimeout(function(){ov.remove()},CALME?0:220);
    if(o.onFermer)o.onFermer(v);
    if(D.avant&&D.avant.focus&&document.contains(D.avant))try{D.avant.focus({preventScroll:true})}catch(_){}
  };
  ov.addEventListener('mousedown',function(e){if(e.target===ov)D.fermer()});
  ov.addEventListener('click',function(e){if(e.target.closest('[data-fermer]'))D.fermer()});
  PILE.push(D);
  document.documentElement.classList.add('fige');
  requestAnimationFrame(function(){ov.classList.add('ouvert');
    const f=ov.querySelector('[data-focus]')||ov.querySelector('.dlg-b input,.dlg-b button,.dlg-p button:not([data-fermer])');
    if(f)try{f.focus({preventScroll:true})}catch(_){}
  });
  return D;
}
function dialogueHaut(){return PILE[PILE.length-1]||null}
document.addEventListener('keydown',function(e){
  if(e.key==='Escape'){
    if(POP.el){popFermer();e.preventDefault();return}
    const D=dialogueHaut(); if(D){D.fermer();e.preventDefault()}
  }else if(e.key==='Tab'){
    const D=dialogueHaut(); if(!D||POP.el)return;
    const f=[].slice.call(D.el.querySelectorAll('button,input,textarea,[tabindex="0"],a[href]')).filter(function(x){return !x.disabled&&x.offsetParent!==null});
    if(!f.length)return;
    if(e.shiftKey&&document.activeElement===f[0]){f[f.length-1].focus();e.preventDefault()}
    else if(!e.shiftKey&&document.activeElement===f[f.length-1]){f[0].focus();e.preventDefault()}
  }
});
new MutationObserver(function(){
  if(!document.querySelector('.dlg-ov:not(.sort)'))document.documentElement.classList.remove('fige');
}).observe(document.body,{childList:true});

function confirmer(o){
  return new Promise(function(ok){
    var rep=false;
    const D=dialogue({titre:o.titre,cls:'petit',corps:'<p class="dlg-txt">'+esc(o.texte||'')+'</p>',
      pied:'<button class="btn" data-fermer'+(o.danger?' data-focus':'')+'>'+esc(o.annuler||'Annuler')+'</button>'
        +'<button class="btn '+(o.danger?'danger':'prim')+'" data-oui'+(o.danger?'':' data-focus')+'>'+esc(o.ok||'Confirmer')+'</button>',
      onFermer:function(){ok(rep)}});
    D.el.querySelector('[data-oui]').addEventListener('click',function(){rep=true;D.fermer()});
  });
}
function alerte(titre,texte,type){
  const D=dialogue({titre:titre,cls:'petit',avant:'<span class="dlg-pic '+(type||'info')+'">'+ico(type==='err'?'attention':type==='ok'?'coche':'info')+'</span>',
    corps:'<p class="dlg-txt">'+esc(texte||'')+'</p>',pied:'<button class="btn prim" data-fermer data-focus>Compris</button>'});
  return D;
}
var toastT=null;
function toast(msg,type){
  var t=document.getElementById('toast');
  if(!t){t=document.createElement('div');t.id='toast';t.setAttribute('role','status');document.body.appendChild(t)}
  t.className='vu '+(type||'');
  t.innerHTML=ico(type==='err'?'attention':'coche')+'<span>'+esc(msg)+'</span>';
  clearTimeout(toastT); toastT=setTimeout(function(){t.className=''},2600);
}

/* ── Les bulles (data-tip), jamais celles du navigateur ── */
(function(){
  var bulle=null, cible=null;
  const montrer=function(el){
    const txt=el.getAttribute('data-tip'); if(!txt)return;
    if(!bulle){bulle=document.createElement('div');bulle.className='tip';document.body.appendChild(bulle)}
    bulle.textContent=txt; bulle.classList.add('vu'); cible=el;
    const r=el.getBoundingClientRect(), b=bulle.getBoundingClientRect();
    var x=r.left+r.width/2-b.width/2, y=r.top-b.height-8;
    if(y<6)y=r.bottom+8;
    x=Math.max(8,Math.min(innerWidth-b.width-8,x));
    bulle.style.left=x+'px'; bulle.style.top=y+'px';
  };
  const cacher=function(){if(bulle)bulle.classList.remove('vu');cible=null};
  document.addEventListener('pointerover',function(e){const el=e.target.closest&&e.target.closest('[data-tip]');if(el&&el!==cible)montrer(el);else if(!el)cacher()});
  document.addEventListener('focusin',function(e){const el=e.target.closest&&e.target.closest('[data-tip]');if(el)montrer(el)});
  document.addEventListener('focusout',cacher);
  addEventListener('scroll',cacher,true);
})();

/* ── Les listes et le calendrier, en popover ── */
const POP={el:null,ancre:null,fin:null};
function popFermer(){
  if(!POP.el)return;
  const a=POP.ancre; POP.el.remove(); POP.el=null;
  if(a){a.setAttribute('aria-expanded','false');try{a.focus({preventScroll:true})}catch(_){}}
  POP.ancre=null;
}
function popOuvrir(ancre,html,cls){
  popFermer();
  const el=document.createElement('div');
  el.className='pop '+(cls||''); el.innerHTML=html;
  document.body.appendChild(el);
  POP.el=el; POP.ancre=ancre; ancre.setAttribute('aria-expanded','true');
  const r=ancre.getBoundingClientRect(), b=el.getBoundingClientRect();
  var x=r.left, y=r.bottom+6;
  if(y+b.height>innerHeight-8&&r.top-b.height-6>8)y=r.top-b.height-6;
  y=Math.max(8,Math.min(innerHeight-b.height-8,y));
  x=Math.max(8,Math.min(innerWidth-b.width-8,x));
  el.style.left=x+'px'; el.style.top=y+'px';
  requestAnimationFrame(function(){el.classList.add('vu')});
  return el;
}
document.addEventListener('mousedown',function(e){
  if(POP.el&&!POP.el.contains(e.target)&&!(POP.ancre&&POP.ancre.contains(e.target)))popFermer();
},true);
addEventListener('resize',popFermer);

function liste(ancre,options,valeur,choix){
  const el=popOuvrir(ancre,'<div class="lst" role="listbox">'+options.map(function(o,i){
    return '<button class="lst-o'+(String(o.v)===String(valeur)?' on':'')+'" role="option" aria-selected="'+(String(o.v)===String(valeur))+'" data-i="'+i+'">'
      +(o.c?'<i class="pt" style="--c:'+o.c+'"></i>':'')
      +'<span>'+esc(o.l)+(o.sub?'<em>'+esc(o.sub)+'</em>':'')+'</span>'
      +(String(o.v)===String(valeur)?ico('coche','lst-ok'):'')+'</button>';
  }).join('')+'</div>','pop-lst');
  el.style.minWidth=Math.max(200,ancre.getBoundingClientRect().width)+'px';
  const bts=[].slice.call(el.querySelectorAll('.lst-o'));
  el.addEventListener('click',function(e){const b=e.target.closest('.lst-o');if(!b)return;const o=options[+b.dataset.i];popFermer();choix(o.v)});
  el.addEventListener('keydown',function(e){
    const i=bts.indexOf(document.activeElement);
    if(e.key==='ArrowDown'){(bts[i+1]||bts[0]).focus();e.preventDefault()}
    else if(e.key==='ArrowUp'){(bts[i-1]||bts[bts.length-1]).focus();e.preventDefault()}
    else if(e.key==='Home'){bts[0].focus();e.preventDefault()}
    else if(e.key==='End'){bts[bts.length-1].focus();e.preventDefault()}
  });
  (el.querySelector('.lst-o.on')||bts[0]).focus({preventScroll:true});
}

/* Le calendrier : lundi en premier, « Aujourd'hui », flèches, Page ↑ / ↓. */
function calendrier(ancre,valeur,choix,o){
  o=o||{};
  const mode=o.mode||'jour';
  var vue=(/^\d{4}-\d{2}/.test(String(valeur||''))?String(valeur):auj()).slice(0,7);
  var focus=mode==='jour'?(/^\d{4}-\d{2}-\d{2}$/.test(String(valeur||''))?valeur:auj()):vue;
  const el=popOuvrir(ancre,'<div class="cal-p"></div>','pop-cal');
  const rendre=function(){
    var h='<div class="calp-h"><button class="btn-ic" data-d="-1" aria-label="Précédent">'+ico('gauche')+'</button>'
      +'<b>'+(mode==='jour'?esc(moisLabel(vue)):vue.slice(0,4))+'</b>'
      +'<button class="btn-ic" data-d="1" aria-label="Suivant">'+ico('droite')+'</button></div>';
    if(mode==='jour'){
      h+='<div class="calp-g calp-sem">'+['L','M','M','J','V','S','D'].map(function(j){return '<span>'+j+'</span>'}).join('')+'</div><div class="calp-g">';
      const y=+vue.slice(0,4), m=+vue.slice(5,7), p=new Date(y,m-1,1), dern=new Date(y,m,0).getDate();
      const dec=(p.getDay()+6)%7;
      for(var i=0;i<dec;i++)h+='<span></span>';
      for(var d=1;d<=dern;d++){
        const iso=vue+'-'+String(d).padStart(2,'0');
        h+='<button class="calp-j'+(iso===valeur?' on':'')+(iso===auj()?' auj':'')+'" data-v="'+iso+'" tabindex="'+(iso===focus?0:-1)+'">'+d+'</button>';
      }
      h+='</div>';
    }else{
      h+='<div class="calp-m">';
      for(var k=1;k<=12;k++){
        const mk=vue.slice(0,4)+'-'+String(k).padStart(2,'0');
        h+='<button class="calp-j'+(mk===String(valeur).slice(0,7)?' on':'')+(mk===auj().slice(0,7)?' auj':'')+'" data-v="'+mk+'" tabindex="'+(mk===focus?0:-1)+'">'+esc(cap1(moisCourt(mk)))+'</button>';
      }
      h+='</div>';
    }
    h+='<div class="calp-p"><button class="btn mini" data-v="'+(mode==='jour'?auj():auj().slice(0,7))+'">'+(mode==='jour'?'Aujourd’hui':'Ce mois')+'</button></div>';
    el.querySelector('.cal-p').innerHTML=h;
    const f=el.querySelector('.calp-j[tabindex="0"]'); if(f)f.focus({preventScroll:true});
  };
  el.addEventListener('click',function(e){
    const d=e.target.closest('[data-d]');
    if(d){vue=mode==='jour'?moisDecale(vue,+d.dataset.d):(+vue.slice(0,4)+ +d.dataset.d)+vue.slice(4);focus=mode==='jour'?vue+'-01':vue;rendre();return}
    const b=e.target.closest('[data-v]'); if(!b)return;
    popFermer(); choix(b.dataset.v);
  });
  el.addEventListener('keydown',function(e){
    const pas={ArrowLeft:-1,ArrowRight:1,ArrowUp:mode==='jour'?-7:-3,ArrowDown:mode==='jour'?7:3}[e.key];
    if(pas!=null){
      if(mode==='jour'){const d=dt(focus);d.setDate(d.getDate()+pas);focus=isoDe(d);vue=focus.slice(0,7)}
      else{focus=moisDecale(focus,pas);vue=focus}
      rendre(); e.preventDefault();
    }else if(e.key==='PageUp'||e.key==='PageDown'){
      const s=e.key==='PageUp'?-1:1;
      if(mode==='jour'){vue=moisDecale(vue,s);const dmax=new Date(+vue.slice(0,4),+vue.slice(5,7),0).getDate();focus=vue+'-'+String(Math.min(+focus.slice(8,10),dmax)).padStart(2,'0')}
      else{vue=(+vue.slice(0,4)+s)+vue.slice(4);focus=vue}
      rendre(); e.preventDefault();
    }else if(e.key==='Enter'&&document.activeElement&&document.activeElement.dataset.v){
      e.preventDefault(); const v=document.activeElement.dataset.v; popFermer(); choix(v);
    }
  });
  rendre();
}

/* ── Le halo et le sol qui suivent la souris dans les pupitres ── */
function lierSalles(root){
  (root||document).querySelectorAll('[data-salle]').forEach(function(s){
    if(s._lie)return; s._lie=1;
    s.addEventListener('pointermove',function(e){
      const r=s.getBoundingClientRect();
      s.style.setProperty('--mx',((e.clientX-r.left)/r.width).toFixed(3));
      s.style.setProperty('--my',((e.clientY-r.top)/r.height).toFixed(3));
    });
  });
  (root||document).querySelectorAll('[data-incline]').forEach(function(c){
    if(c._lie||CALME)return; c._lie=1;
    c.addEventListener('pointermove',function(e){
      if(e.pointerType!=='mouse')return;
      const r=c.getBoundingClientRect(), u=(e.clientX-r.left)/r.width, v=(e.clientY-r.top)/r.height;
      c.style.setProperty('--rx',((.5-v)*6).toFixed(2)+'deg'); c.style.setProperty('--ry',((u-.5)*8).toFixed(2)+'deg');
      c.style.setProperty('--sx',(u*100).toFixed(1)+'%'); c.style.setProperty('--sy',(v*100).toFixed(1)+'%');
    });
    c.addEventListener('pointerleave',function(){c.style.setProperty('--rx','0deg');c.style.setProperty('--ry','0deg')});
  });
}
