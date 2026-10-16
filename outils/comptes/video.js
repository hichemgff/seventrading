/* ══ La vidéo d'une séance, lue sur le site (outils/comptes/video.js) ══
   Demande de l'utilisateur, 16 octobre 2026 : « quand je rentre le lien de la vidéo YouTube, la vidéo apparaît sur notre
   site, pas que ça sort l'user du site : le but, c'est qu'il reste sur notre site ». Un lien YouTube (youtu.be, watch,
   shorts, live, embed ; www., m., music.), Vimeo ou Twitch (une vidéo, un clip) devient un lecteur dans la page :
   · à la souris, l'image de la vidéo et un bouton de lecture de verre (rien n'est chargé chez la plateforme avant le
     clic, sauf l'image), puis le lecteur intégré qui démarre ; au doigt, le lecteur tout de suite (chargé quand on le
     voit) : un seul geste lance la vidéo, sur iPhone aussi ;
   · YouTube en mode confidentialité renforcée (youtube-nocookie.com), à l'instant du lien (t=1m30s, start=90) ;
   · un nouveau rendu de la séance (une note, un état) ne coupe pas la vidéo : elle est déplacée sans être rechargée
     (moveBefore), sinon elle reprend à l'instant où elle en était ;
   · une séance repliée ou une fiche quittée met la vidéo en pause (Twitch : le lecteur se referme).
   Un autre lien reste un lien (il ne peut pas se lire ici). Préfixe vdo, état VDO. Utilisé par la séance dépliée
   (detail.js) et la feuille « Saisir ma séance » (seance.js). Rien de natif : bulles data-tip, nom du lecteur en aria-label. */
var VDO={temps:{},etat:{},veille:0};

function vdoE(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function vdoDoigt(){return !!(window.matchMedia&&matchMedia('(pointer:coarse)').matches)}
// Un instant écrit à la façon de YouTube : « 90 », « 90s », « 1m30s », « 1h2m3s ».
function vdoT(v){
  v=String(v||'').trim().toLowerCase();if(!v)return 0;
  if(/^\d+$/.test(v))return +v;
  var m=/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/.exec(v);
  return m&&(m[1]||m[2]||m[3])?(+m[1]||0)*3600+(+m[2]||0)*60+(+m[3]||0):0;
}
function vdoTTxt(t){t=Math.max(0,Math.round(t||0));var h=Math.floor(t/3600), m=Math.floor(t%3600/60), s=t%60;
  return (h?h+':'+String(m).padStart(2,'0'):m)+':'+String(s).padStart(2,'0')}

/* Ce que dit un lien : {p, id, t, nom, src, img, hd} — p = yt | vimeo | twitch ; null si ce n'est pas une vidéo qui se lit ici. */
function vdoInfo(u){
  var s=String(u||'').trim();if(!/^https?:\/\/\S+$/i.test(s))return null;
  var url;try{url=new URL(s)}catch(_){return null}
  var h=url.hostname.toLowerCase().replace(/^(www|m|music)\./,''), p=url.pathname, q=url.searchParams, m, t, id;
  // YouTube
  if(h==='youtu.be'){m=/^\/([\w-]{11})(?:[/?#]|$)/.exec(p);id=m&&m[1]}
  else if(h==='youtube.com'||h==='youtube-nocookie.com'){
    if(p==='/watch'||p==='/watch/')id=/^[\w-]{11}$/.test(q.get('v')||'')?q.get('v'):null;
    else{m=/^\/(?:shorts|live|embed|v|e)\/([\w-]{11})(?:[/?#]|$)/.exec(p);id=m&&m[1]}
  }
  if(id){
    t=vdoT(q.get('t')||q.get('start')||(/(?:^|[#&])t=([^&]+)/.exec(url.hash)||[])[1]);
    return {p:'yt',id:id,t:t,nom:'YouTube',
      img:'https://i.ytimg.com/vi/'+id+'/hqdefault.jpg',hd:'https://i.ytimg.com/vi/'+id+'/maxresdefault.jpg',
      src:'https://www.youtube-nocookie.com/embed/'+id+'?rel=0&playsinline=1&enablejsapi=1&origin='+encodeURIComponent(location.origin)};
  }
  // Vimeo : vimeo.com/123456789, vimeo.com/123456789/abcdef12 (une vidéo non répertoriée), player.vimeo.com/video/123456789?h=…
  if(h==='vimeo.com'||h==='player.vimeo.com'){
    m=/^\/(?:video\/)?(\d{6,12})(?:\/([0-9a-f]{6,20}))?\/?$/i.exec(p);
    if(m){var hs=m[2]||q.get('h')||'';t=vdoT((/(?:^|[#&])t=([^&]+)/.exec(url.hash)||[])[1]);
      return {p:'vimeo',id:m[1],t:t,nom:'Vimeo',
        src:'https://player.vimeo.com/video/'+m[1]+'?dnt=1&playsinline=1'+(hs?'&h='+encodeURIComponent(hs):'')}}
  }
  // Twitch : une vidéo (twitch.tv/videos/123) ou un clip (clips.twitch.tv/Nom, twitch.tv/chaine/clip/Nom)
  if(h==='twitch.tv'||h==='clips.twitch.tv'){
    var par='&parent='+encodeURIComponent(location.hostname||'localhost');
    m=/^\/videos\/(\d+)\/?$/.exec(p);
    if(h==='twitch.tv'&&m)return {p:'twitch',id:m[1],t:vdoT(q.get('t')),nom:'Twitch',src:'https://player.twitch.tv/?video=v'+m[1]+par};
    m=h==='clips.twitch.tv'?/^\/([\w-]{4,})\/?$/.exec(p):/^\/[\w-]+\/clip\/([\w-]{4,})\/?$/.exec(p);
    if(m)return {p:'twitch',id:m[1],t:0,nom:'Twitch',src:'https://clips.twitch.tv/embed?clip='+encodeURIComponent(m[1])+par};
  }
  return null;
}
function vdoCle(i,k){return k+':'+i.p+':'+i.id}
// L'adresse du lecteur, démarré (à la souris) ou non (au doigt), à l'instant voulu.
function vdoSrc(i,jouer,t){
  t=Math.max(0,Math.floor(t||0));
  if(i.p==='yt')return i.src+(jouer?'&autoplay=1':'')+(t?'&start='+t:'');
  if(i.p==='vimeo')return i.src+(jouer?'&autoplay=1':'')+(t?'#t='+t+'s':'');
  return i.src+'&autoplay='+(jouer?'true':'false')+(t?'&time='+Math.floor(t/3600)+'h'+Math.floor(t%3600/60)+'m'+(t%60)+'s':'');
}
var VDO_LOGO={
  yt:'<svg class="vdo-lg" viewBox="0 0 28 20" aria-hidden="true"><rect width="28" height="20" rx="5.6" fill="#FF0000"/><path d="M11.2 5.6v8.8l7.4-4.4z" fill="#fff"/></svg>',
  vimeo:'<svg class="vdo-lg" viewBox="0 0 20 20" aria-hidden="true"><rect width="20" height="20" rx="5" fill="#1AB7EA"/><path d="M15.6 7.1c-.1 1.2-.9 2.8-2.5 4.9-1.6 2.1-3 3.2-4.1 3.2-.7 0-1.3-.6-1.8-1.9l-1-3.5c-.4-1.3-.8-1.9-1.2-1.9-.1 0-.4.2-1 .6L3.4 8c.6-.5 1.2-1.1 1.8-1.6.8-.7 1.4-1.1 1.8-1.1.9-.1 1.5.6 1.7 2 .2 1.5.4 2.4.5 2.8.3 1.2.6 1.8.9 1.8.3 0 .7-.4 1.2-1.2.5-.8.8-1.4.8-1.8.1-.7-.2-1-.8-1-.3 0-.6.1-.9.2.6-1.9 1.7-2.9 3.4-2.8 1.3 0 1.9.8 1.8 2.4z" fill="#fff"/></svg>',
  twitch:'<svg class="vdo-lg" viewBox="0 0 20 20" aria-hidden="true"><rect width="20" height="20" rx="5" fill="#9146FF"/><path d="M5.6 4 4.5 6.6v8.2h2.8v1.5h1.6l1.5-1.5h2.3l3-3V4H5.6zm9 6.9-1.7 1.7h-2.8l-1.5 1.5v-1.5H6.3V5.1h8.3v5.8zM12.5 7.3h-1v3h1v-3zm-2.8 0h-1v3h1v-3z" fill="#fff"/></svg>'};
function vdoJouerSF(){
  return typeof jdSF==='function'&&typeof JD_SF!=='undefined'&&JD_SF.play_fill?jdSF('play_fill','vdo-sf')
    :'<svg class="vdo-sf" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6c0 .8.9 1.3 1.6.9l10.6-6.8c.6-.4.6-1.3 0-1.7L9.6 4.3C8.9 3.9 8 4.4 8 5.2z" fill="currentColor"/></svg>';
}
/* Le lecteur : o.k = la clé de l'endroit (une séance, la feuille), o.lib = ce qu'il montre (« la vidéo de la séance »). */
function vdoHTML(i,o){
  o=o||{};if(!i)return '';
  var k=vdoCle(i,o.k||'v'), lib=o.lib||'la vidéo de la séance';
  var at=' class="vdo vdo-'+i.p+'" data-k="'+vdoE(k)+'" data-p="'+i.p+'" data-id="'+vdoE(i.id)+'" data-t="'+(i.t||0)+'" data-src="'+vdoE(i.src)+'" data-lib="'+vdoE(lib)+'" data-carre=""';
  // Au doigt : le lecteur tout de suite, chargé quand on le voit (un seul geste pour lire, sur iPhone aussi).
  if(vdoDoigt())return '<div'+at.replace('class="vdo ','class="vdo joue ')+'>'+vdoIframe(i,false,i.t,lib,true)+'</div>';
  return '<div'+at+'>'+vdoAfficheHTML(i,lib)+'</div>';
}
function vdoAfficheHTML(i,lib){
  return '<button type="button" class="vdo-l" aria-label="'+vdoE('Lire '+lib+' ('+i.nom+(i.t?', à '+vdoTTxt(i.t):'')+')')+'">'
    +(i.img?'<img class="vdo-img" src="'+vdoE(i.img)+'" data-hd="'+vdoE(i.hd||'')+'" alt="" decoding="async" onload="vdoImg(this)" onerror="this.remove()">':'')
    +'<span class="vdo-voile" aria-hidden="true"></span>'
    +'<span class="vdo-jouer" aria-hidden="true">'+vdoJouerSF()+'</span>'
    +'<span class="vdo-mq" aria-hidden="true">'+(VDO_LOGO[i.p]||'')+'<b>'+vdoE(i.nom)+'</b>'+(i.t?'<em>à '+vdoTTxt(i.t)+'</em>':'')+'</span>'
    +'</button>';
}
function vdoIframe(i,jouer,t,lib,lazy){
  return '<iframe src="'+vdoE(vdoSrc(i,jouer,t))+'" aria-label="'+vdoE((lib.charAt(0).toUpperCase()+lib.slice(1))+' · '+i.nom)+'"'
    +(lazy?' loading="lazy"':'')+' allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"'
    +' allowfullscreen referrerpolicy="strict-origin-when-cross-origin" onload="vdoEcoute(this)"></iframe>';
}
// L'image en grand quand YouTube l'a (sinon il répond par une vignette grise de 120 px : on garde celle de 480 px).
function vdoImg(img){
  if(!img||img.dataset.essai||!img.dataset.hd)return;img.dataset.essai='1';
  var t=new Image();t.onload=function(){if(t.naturalWidth>120&&img.isConnected)img.src=img.dataset.hd};t.src=img.dataset.hd;
}
function vdoInfoDe(v){
  var p=v.getAttribute('data-p'), id=v.getAttribute('data-id'), src=v.getAttribute('data-src');
  return p&&id&&src?{p:p,id:id,t:+v.getAttribute('data-t')||0,nom:p==='yt'?'YouTube':p==='vimeo'?'Vimeo':'Twitch',src:src}:null;
}
// Lire : l'affiche laisse la place au lecteur. o = {t : l'instant, auto : il démarre (oui), focus : il prend le focus (oui) —
// Espace, K… de la plateforme}.
function vdoJouer(v,o){
  o=o||{};var i=v&&vdoInfoDe(v);if(!i)return;
  var lib=v.getAttribute('data-lib')||'la vidéo de la séance';
  v.classList.add('joue');delete v.dataset.pause;
  v.innerHTML=vdoIframe(i,o.auto!==false,o.t==null?i.t:o.t,lib,false);
  var f=v.querySelector('iframe');
  if(o.focus!==false&&f)setTimeout(function(){try{f.focus({preventScroll:true})}catch(_){}},60);
  vdoVeiller();
}
// L'affiche revient (Twitch, qu'on ne sait pas mettre en pause d'ici).
function vdoArreter(v){
  var i=vdoInfoDe(v);if(!i)return;
  v.classList.remove('joue');v.innerHTML=vdoAfficheHTML(i,v.getAttribute('data-lib')||'la vidéo de la séance');
}
// Mettre en pause un lecteur qu'on ne voit plus (séance repliée, fiche quittée).
function vdoPause(v){
  var f=v.querySelector('iframe'), p=v.getAttribute('data-p');if(!f||!f.contentWindow)return;
  try{
    if(p==='yt')f.contentWindow.postMessage(JSON.stringify({event:'command',func:'pauseVideo',args:[]}),'https://www.youtube-nocookie.com');
    else if(p==='vimeo')f.contentWindow.postMessage(JSON.stringify({method:'pause'}),'https://player.vimeo.com');
    else vdoArreter(v);
  }catch(_){}
}
// YouTube dit où il en est (le protocole de son API intégrée) : la vidéo peut reprendre à cet instant après un rendu.
function vdoEcoute(f){
  var v=f.closest&&f.closest('.vdo');if(!v||v.getAttribute('data-p')!=='yt')return;
  try{f.contentWindow.postMessage(JSON.stringify({event:'listening',id:v.getAttribute('data-k'),channel:'widget'}),'https://www.youtube-nocookie.com')}catch(_){}
}
window.addEventListener('message',function(e){
  if(!/^https:\/\/www\.youtube(-nocookie)?\.com$/.test(e.origin||''))return;
  var d=e.data;if(typeof d==='string'){try{d=JSON.parse(d)}catch(_){return}}
  if(!d||!d.info)return;
  var l=document.querySelectorAll('.vdo.joue iframe');
  for(var j=0;j<l.length;j++)if(l[j].contentWindow===e.source){var k=l[j].closest('.vdo').getAttribute('data-k');
    if(typeof d.info.currentTime==='number')VDO.temps[k]=d.info.currentTime;
    if(typeof d.info.playerState==='number')VDO.etat[k]=d.info.playerState;
    break}
});
// Tant qu'un lecteur tourne : celui qu'on ne voit plus se met en pause (une seule fois).
function vdoVeiller(){
  if(VDO.veille)return;
  VDO.veille=setInterval(function(){
    var l=document.querySelectorAll('.vdo.joue');
    if(!l.length){clearInterval(VDO.veille);VDO.veille=0;return}
    l.forEach(function(v){
      if(v.classList.contains('vdo-parque'))return;
      var vu=!!v.getClientRects().length&&!v.closest('[hidden],[inert]');
      if(!vu&&!v.dataset.pause){v.dataset.pause='1';vdoPause(v)}else if(vu&&v.dataset.pause)delete v.dataset.pause;
    });
  },1200);
}
document.addEventListener('click',function(e){
  var b=e.target&&e.target.closest&&e.target.closest('.vdo-l');if(!b)return;
  e.preventDefault();vdoJouer(b.closest('.vdo'));
});

/* Un rendu qui va tout redessiner : les lecteurs qui tournent sont mis de côté (déplacés sans être rechargés quand le
   navigateur sait le faire), puis remis à la place de leur nouvelle affiche ; sinon ils reprennent à leur instant. */
function vdoAvant(root){
  var L=[];if(!root)return L;
  root.querySelectorAll('.vdo.joue').forEach(function(v){
    var k=v.getAttribute('data-k'), x={k:k,p:v.getAttribute('data-p'),t:VDO.temps[k],etat:VDO.etat[k]};
    // un lecteur posé au doigt et jamais lancé : rien à reprendre
    x.repos=!!v.querySelector('iframe[loading=lazy]')&&x.t==null;
    if(typeof document.body.moveBefore==='function'){try{v.classList.add('vdo-parque');document.body.moveBefore(v,null);x.el=v}catch(_){v.classList.remove('vdo-parque')}}
    L.push(x);
  });
  return L;
}
function vdoApres(root,L){
  (L||[]).forEach(function(x){
    var ph=null;
    if(root)root.querySelectorAll('.vdo').forEach(function(v){if(!ph&&v.getAttribute('data-k')===x.k)ph=v});
    if(x.el){
      if(ph){try{ph.parentNode.moveBefore(x.el,ph);ph.remove();x.el.classList.remove('vdo-parque');return}catch(_){}}
      x.el.remove();
    }
    if(!ph||x.repos)return;
    // Sans déplacement possible : elle reprend à son instant, démarrée si elle tournait (YouTube le dit ; les autres
    // reviennent à l'arrêt, au début du lien).
    vdoJouer(ph,{t:x.t,auto:x.p==='yt'?(x.etat==null||x.etat===1||x.etat===3):false,focus:false});
  });
}

/* La séance dépliée : le lecteur sous le lien, qui paraît dès qu'on colle le lien (l'enregistrement part au changement,
   comme avant). Un lien qui ne se lit pas ici le dit et reste un lien. */
function vdoChamp(champ,i,url){
  if(!champ)return;
  var inp=champ.querySelector('input[type=url]');if(!inp)return;
  inp.setAttribute('placeholder','Colle le lien YouTube, Vimeo ou Twitch : la vidéo se lit ici');
  inp.setAttribute('aria-label','Lien de la vidéo de la séance');
  var maj=function(u){
    var info=vdoInfo(u), z=champ.querySelector(':scope>.vdo-z');
    if(!z){z=document.createElement('div');z.className='vdo-z';champ.appendChild(z)}
    var a=champ.querySelector('.day-vid');
    if(a)a.hidden=!!info;
    champ.classList.toggle('a-vdo',!!info);
    var cle=info?vdoCle(info,'f:'+i):'', v=z.querySelector('.vdo');
    if(info&&v&&v.getAttribute('data-k')===cle&&+v.getAttribute('data-t')===(info.t||0))return;
    if(info){z.innerHTML=vdoHTML(info,{k:'f:'+i});return}
    var s=String(u||'').trim();
    z.innerHTML=s?'<p class="vdo-aide">'+(/^https?:\/\/\S+$/i.test(s)
      ?'Ce lien ne se lit pas ici (YouTube, Vimeo et Twitch le peuvent) : il s’ouvre dans un nouvel onglet.'
      :'Colle l’adresse complète de la vidéo, qui commence par https://')+'</p>':'';
  };
  maj(url);
  var tm=0;
  inp.addEventListener('input',function(){clearTimeout(tm);var u=inp.value;tm=setTimeout(function(){maj(u)},160)});
}

(function(){
  // La séance redessinée (une note, un état, un nouveau lien) : la vidéo qui tourne continue.
  var o=window.renderDays;
  if(typeof o==='function')window.renderDays=function(){
    var root=document.getElementById('modal-days'), g=vdoAvant(root);
    try{return o.apply(this,arguments)}finally{try{vdoApres(document.getElementById('modal-days'),g)}catch(e){console.warn('vidéo',e)}}
  };
})();
