/* ══════════════════════════════════════════════════════════════════════
   LA COMMUNAUTÉ — le socle, le Fil et les profils (outils/communaute/)
   Ce module redéfinit les fonctions de rendu de la Communauté d'index.html
   (une déclaration plus tardive remplace la globale) : les données, les
   documents Firestore et leurs replis (socPublier, sfPublier : republier
   sans le champ refusé) ne changent pas. Classes préfixées cm-.
     Le socle    : le pupitre « En direct » (cmPouls : ce qui se passe
                   aujourd'hui, en nombres et en couleurs, jamais un montant),
                   les quatre rubriques à leur couleur (rail à pastille
                   glissante), la recherche, ta présence, les signalements.
     Le Fil      : azur #4D9DFF — stories, compositeur, posts, rail.
     Les profils : magenta #F26BC9 — aucun montant tiré du trading : des
                   couleurs et des nombres de jours ; seules les séances
                   qu'un trader publie lui-même montrent leur net.
   Styles : socle.css et fil.css. Tests : sfeed, svtest, svabo, svprive,
   sfreg, socprive et commu.mjs.
   ══════════════════════════════════════════════════════════════════════ */
var CM={pil:{},vus:{},compte:true,sig:'',lu:0,posts:null,charge:false,pl:[],pi:0,pt:null,pp:false,obs:null,obsA:null,ed:null,brouillon:null};
var CM_TON={fil:'#4D9DFF',profil:'#F26BC9',classement:'#C2B5FD',comparer:'#A852F1'};
/* Les couvertures d'un profil : huit teintes sobres (ni or, ni vert, ni rouge,
   ni turquoise), aux mêmes numéros que l'ancien choix (social.couv). */
var CM_COUV=[[228,8,'Graphite'],[214,88,'Azur'],[234,62,'Indigo'],[266,62,'Violet'],[318,70,'Magenta'],[250,46,'Lavande'],[206,30,'Ardoise'],[288,34,'Prune']];
var CM_IC={
  fil:'<rect x="3.5" y="4" width="17" height="7" rx="2.2"/><rect x="3.5" y="14" width="17" height="6" rx="2.2"/>',
  profil:'<circle cx="12" cy="8.2" r="3.6"/><path d="M4.8 20c.9-3.7 3.7-5.7 7.2-5.7s6.3 2 7.2 5.7"/>',
  classement:'<path d="M3 20h18M5 20v-6h4v6M10 20V9h4v11M15 20v-8h4v8"/>',
  comparer:'<path d="M3 16.5l4.5-4.5 3.5 3 6-7 4 4"/><path d="M3 10l4 2.5 5-4.5 4 2.5 5-3" stroke-dasharray="2.2 2.6"/>',
  loupe:'<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
  coeur:'<path d="M12 20.3l-1.2-1.1C6 14.9 3 12.2 3 8.8 3 6.1 5.1 4 7.8 4c1.5 0 3 .7 4.2 1.9C13.2 4.7 14.7 4 16.2 4 18.9 4 21 6.1 21 8.8c0 3.4-3 6.1-7.8 10.4L12 20.3z"/>',
  bulle:'<path d="M20.5 11.6a8.4 8.4 0 0 1-12.3 7.5L3.5 20.5l1.4-4.4A8.4 8.4 0 1 1 20.5 11.6z"/>',
  avion:'<path d="M21.5 3.2L10.3 13.6M21.5 3.2l-6.7 18-4.5-7.6-7.6-4.5 18.8-5.9z"/>',
  signet:'<path d="M18.5 21l-6.5-4.6L5.5 21V4.8c0-.9.7-1.6 1.6-1.6h9.8c.9 0 1.6.7 1.6 1.6V21z"/>',
  points:'<circle class="p" cx="5" cy="12" r="1.6"/><circle class="p" cx="12" cy="12" r="1.6"/><circle class="p" cx="19" cy="12" r="1.6"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  courbe:'<path d="M3 17l5-5 4 3 8-9"/><path d="M15 6h5v5"/>',
  image:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M21 16l-5.5-5.5L5 20"/>',
  croix:'<path d="M6 6l12 12M18 6L6 18"/>',
  flamme:'<path class="p" d="M12 22c4 0 7-2.9 7-6.8 0-3.2-2-5.6-3.6-7.4-.4 1.9-1.4 3.1-2.7 3.6.3-3.4-1.4-6.7-4.4-8.4.2 3.1-1.3 5-2.9 6.9C4.1 11.4 5 13.2 5 15.2 5 19.1 8 22 12 22z"/>',
  trophee:'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M17 6h3v1.5a3.5 3.5 0 0 1-3.5 3.5M7 6H4v1.5A3.5 3.5 0 0 0 7.5 11"/>',
  cadenas:'<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
  ouvert:'<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 7.7-1.6"/>',
  verifie:'<path class="p" d="M12 2l2.4 1.8 3-.2.9 2.9 2.5 1.7-1 2.8 1 2.8-2.5 1.7-.9 2.9-3-.2L12 22l-2.4-1.8-3 .2-.9-2.9-2.5-1.7 1-2.8-1-2.8 2.5-1.7.9-2.9 3 .2z"/><path class="c" d="M8.6 12.2l2.3 2.3 4.6-4.8"/>',
  pin:'<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  gauche:'<path d="M15 5l-7 7 7 7"/>',
  droite:'<path d="M9 5l7 7-7 7"/>',
  haut:'<path d="M12 19V5M5.5 11.5L12 5l6.5 6.5"/>',
  crayon:'<path d="M4 20h4L19 9a2.1 2.1 0 0 0-3-3L5 17v3z"/><path d="M14.5 6.5l3 3"/>',
  partage:'<path d="M12 3.5v11M7.5 8L12 3.5 16.5 8"/><path d="M5 13v5.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V13"/>',
  traders:'<circle cx="9" cy="8" r="3.2"/><path d="M3 19c.6-3.2 3-5 6-5s5.4 1.8 6 5"/><circle cx="17" cy="9" r="2.4"/><path d="M16 14c2.6.2 4.4 1.8 5 4.6"/>',
  pouls:'<path d="M3 12h4l2.5-6 4 12 2.5-6H21"/>',
  payout:'<circle cx="12" cy="12" r="8.5"/><path d="M14.7 9.3c-.5-.9-1.5-1.4-2.7-1.4-1.6 0-2.7.8-2.7 2 0 2.8 5.6 1.4 5.6 4.2 0 1.2-1.2 2-2.8 2-1.3 0-2.4-.6-2.9-1.5M12 6.4v1.5M12 16.1v1.5"/>',
  check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  photo:'<path d="M4 8.5h3l1.8-2.5h6.4L17 8.5h3V19H4z"/><circle cx="12" cy="13.3" r="3.4"/>',
  drapeau:'<path d="M5 21V4M5 4.5h11.5l-2.2 4 2.2 4H5"/>',
  poubelle:'<path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/>',
  copier:'<rect x="8.5" y="8.5" width="11.5" height="11.5" rx="2.5"/><path d="M15.5 8.5V6A1.5 1.5 0 0 0 14 4.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5"/>',
  suivre:'<circle cx="10" cy="8" r="3.4"/><path d="M3.8 19.5c.7-3.4 3.1-5.3 6.2-5.3 1.4 0 2.7.4 3.7 1.1M18 13v6M15 16h6"/>',
  calendrier:'<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/>',
  etincelle:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',
  histo:'<path d="M4 20V10M9.3 20V5M14.6 20v-8M20 20V8"/>',
  firme:'<path d="M4 20V8l8-4 8 4v12"/><path d="M9 20v-6h6v6M4 20h16"/>',
  balance:'<path d="M12 4v16M5 20h14M6 8l-3 6.5a3.2 3.2 0 0 0 6 0L6 8zM18 8l-3 6.5a3.2 3.2 0 0 0 6 0L18 8zM6 8h12"/>'
};
function cmI(n,cls){return '<svg viewBox="0 0 24 24" aria-hidden="true"'+(cls?' class="'+cls+'"':'')+'>'+(CM_IC[n]||'')+'</svg>'}
function cmCalme(){
  return document.documentElement.classList.contains('v2-calme')
    ||!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
}
/* Le jour de Paris d'un instant (les posts sont horodatés en millisecondes). */
function cmIso(ms){
  try{return new Date(Number(ms)||0).toLocaleDateString('sv-SE',{timeZone:'Europe/Paris'})}
  catch(_){return spIso(new Date(Number(ms)||0))}
}
function cmPl(n,s,p){return n+' '+(n>1?(p||s+'s'):s)}
/* Un montant court pour les petites places (story, tuile) : +$473, +$12.4k. */
function cmCourt(v){
  const n=Number(v)||0, a=Math.abs(n), sg=n>0?'+':n<0?'-':'';
  if(a>=10000)return sg+'$'+(Math.round(a/100)/10).toLocaleString('en-US')+'k';
  return sg+'$'+Math.round(a).toLocaleString('en-US');
}
function cmEntree(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();e.currentTarget.click()}}
function cmNomLien(uid,nom,cls){
  return '<b class="cm-nom'+(cls?' '+cls:'')+'" role="link" tabindex="0" onclick="event.stopPropagation();sfProfil(\''+esc(uid)+'\')" onkeydown="cmEntree(event)">'+esc(nom)+'</b>';
}
/* L'avatar : la photo (96 px) ou les initiales à la teinte du membre (jd-av, la même partout). */
function cmAv(uid,nom,t,clic){
  const url=sf.av[uid], c='cm-av'+(t?' '+t:'');
  const on=clic===false?' aria-hidden="true"':' onclick="event.stopPropagation();sfProfil(\''+esc(uid)+'\')"';
  return url?'<img class="'+c+'" src="'+esc(url)+'" alt=""'+on+'/>'
    :'<span class="'+c+' jd-av" style="--h:'+sfHue(uid)+'"'+on+'>'+esc(sfIni(nom))+'</span>';
}
/* Un interrupteur maison : la case reste dans la page (identifiant, lecture des
   choix), invisible, posée sur la piste ; le clavier la trouve (Espace). */
function cmSwitch(id,on,titre,sous){
  return '<label class="cm-sw"><span class="cm-sw-tx"><b>'+titre+'</b>'+(sous?'<em>'+sous+'</em>':'')+'</span>'
    +'<span class="cm-sw-t"><input type="checkbox" role="switch" id="'+id+'"'+(on?' checked':'')+'/><i aria-hidden="true"></i></span></label>';
}
/* Un choix en pastilles (radio maison) ; la valeur vit dans un champ caché. */
function cmSegHTML(id,val,L,cls){
  return '<div class="cm-seg'+(cls?' '+cls:'')+'" role="radiogroup">'+(id?'<input type="hidden" id="'+id+'" value="'+esc(val)+'"/>':'')
    +L.map(function(o){const on=o[0]===val;
      return '<button type="button" role="radio" aria-checked="'+on+'" data-v="'+o[0]+'" class="'+(on?'on':'')+'" onclick="cmSeg(this)">'+o[1]+'</button>'}).join('')+'</div>';
}
function cmSeg(b){
  const g=b.parentNode;
  g.querySelectorAll('button[data-v]').forEach(function(x){const on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-checked',on)});
  const h=g.querySelector('input[type=hidden]'); if(h)h.value=b.dataset.v;
  if(g.closest('.cm-sheet'))cmSheetSale();
}
/* La pastille glissante d'un rail : elle part de sa place d'avant (gardée par
   clé, le rail est souvent redessiné) et glisse jusqu'au choix. */
function cmPil(rail,cle){
  if(!rail)return;
  const pil=rail.querySelector(':scope>.cm-pil'), on=rail.querySelector(':scope>button.on,:scope>a.on');
  if(!pil)return;
  if(!on||!on.offsetWidth){pil.style.opacity='0';CM.pil[cle]=null;return}
  const x=on.offsetLeft, y=on.offsetTop, w=on.offsetWidth, h=on.offsetHeight, av=CM.pil[cle];
  rail.style.setProperty('--pc',on.style.getPropertyValue('--c')||getComputedStyle(on).getPropertyValue('--c')||'');
  if(av&&!cmCalme()&&!pil.dataset.ok){
    pil.style.transition='none';
    pil.style.transform='translate('+av.x+'px,'+av.y+'px)';pil.style.width=av.w+'px';pil.style.height=av.h+'px';
    void pil.offsetWidth; pil.style.transition='';
  }
  pil.dataset.ok='1';
  cmBord(rail);
  if(!rail.dataset.sl){rail.dataset.sl='1';rail.addEventListener('scroll',function(){cmBord(rail)},{passive:true})}
  pil.style.transform='translate('+x+'px,'+y+'px)';pil.style.width=w+'px';pil.style.height=h+'px';pil.style.opacity='1';
  CM.pil[cle]={x:x,y:y,w:w,h:h};
  // Dans un rail qui défile (téléphone), le choix reste en vue.
  if(rail.scrollWidth>rail.clientWidth+2){
    const g=x-12, d=x+w+12;
    if(g<rail.scrollLeft||d>rail.scrollLeft+rail.clientWidth)rail.scrollLeft=Math.max(0,x-(rail.clientWidth-w)/2);
  }
}
function cmBord(r){
  const d=r.scrollWidth-r.clientWidth;
  r.classList.toggle('cm-bord-d',d>4&&r.scrollLeft<d-4); r.classList.toggle('cm-bord-g',d>4&&r.scrollLeft>4);
}
function cmPils(root){
  (root||document).querySelectorAll('.cm-rail[data-pil]').forEach(function(r){cmPil(r,r.dataset.pil)});
}

/* ═══ LE SOCLE ═══════════════════════════════════════════════════════ */
/* Le squelette de la vue, si index.html ne l'a pas (le pupitre, les rubriques
   et la recherche ne se redessinent jamais : le champ garde sa saisie). */
function cmMonter(){
  if(document.getElementById('cm-seuil'))return;
  const v=document.getElementById('view-commu'); if(!v)return;
  const tab=function(t,l,i){return '<button type="button" role="tab" data-t="'+t+'" style="--c:'+CM_TON[t]+'" onclick="'
    +(t==='profil'?'sfProfil(sfMoi())':'socOnglet(\''+t+'\')')+'">'+cmI(i)+'<span>'+l+'</span>'+(t==='profil'?'<em class="cm-tab-n" hidden></em>':'')+'</button>'};
  v.innerHTML='<div class="container"><div class="cm" id="cm">'
    +'<section class="cm-seuil" id="cm-seuil" data-casse="non" aria-label="La communauté en direct">'
      +'<div class="cm-s-fond" aria-hidden="true"><i class="sol"></i><i class="halo"></i><i class="rayon"></i><b class="cm-s-mot" id="cm-s-mot"></b></div>'
      +'<div class="cm-s-haut"><div class="cm-s-titre"><div class="cm-s-sur"><span class="cm-s-live"><i></i>En direct</span><span id="cm-s-heure"></span></div>'
        +'<h1>Communauté</h1><p class="cm-s-phrase" id="cm-s-phrase"></p></div>'
        +'<div class="cm-q sf-cherche" role="search">'+cmI('loupe')
          +'<input id="sf-q" type="search" autocomplete="off" placeholder="Rechercher un trader" aria-label="Rechercher un trader" aria-controls="sf-res"'
          +' oninput="sfChercher(this.value)" onfocus="sfChercher(this.value)" onkeydown="sfChercherTouche(event)"/>'
          +'<div id="sf-res" class="cm-res" role="listbox" aria-label="Traders"></div></div></div>'
      +'<div class="cm-s-instr" id="cm-s-instr" data-carre></div>'
      +'<div class="cm-s-bas"><nav class="cm-tabs cm-rail" id="cm-tabs" role="tablist" aria-label="Rubriques de la communauté"><i class="cm-pil" aria-hidden="true"></i>'
        +tab('fil','Le Fil','fil')+tab('profil','Mon profil','profil')+tab('classement','Classement','classement')
        +tab('comparer','Comparer <i class="cm-long">les séances</i>','comparer')+'</nav><div class="cm-pouls" id="cm-pouls"></div></div>'
    +'</section><div id="soc-signal"></div><div id="soc-profil"></div><div id="soc-host"></div></div></div>';
}
/* Ce qui se passe aujourd'hui dans la communauté, en nombres et en couleurs :
   qui a tradé, combien dans le vert ou le rouge, les posts, les payouts de la
   semaine (comptés, jamais leur montant). Les profils privés qui ne m'ont pas
   accepté n'y entrent pas ; mes propres journées comptent pour moi. */
function cmPouls(){
  sfIndexer();
  const auj=todayISO(), moi=sfMoi(), now=Date.now();
  const lun=(function(){const x=new Date(auj+'T00:00:00');x.setDate(x.getDate()-((x.getDay()+6)%7));return spIso(x)})();
  const sept=svIsoDec(auj,-6);
  const posts=soc.posts||CM.posts;
  const D={pret:!!(soc.public||posts||soc.partage),act:{},sens:{},verts:0,rouges:0,nPosts:0,nSeances:0,nPay:0,payeurs:{},ev:[],
    jour:(function(j){return j.charAt(0).toUpperCase()+j.slice(1)})(new Date(auj+'T00:00:00').toLocaleDateString('fr-FR',{weekday:'long'}))};
  const pv=soc.privs||{};
  (soc.public||[]).forEach(function(u){
    if(!u||u.uid===moi||sfPrive(u.uid))return;
    const st=(pv[u.uid]&&pv[u.uid].stats)||u.stats||{}, J=st.jours||{}, nom=sf.noms[u.uid]||u.pseudo||'Trader';
    if(!nom||nom==='Privé')return;
    const j=J[auj];
    if(j&&Number(j.pnl)){D.act[u.uid]=1;D.sens[u.uid]=j.pnl>0?1:-1}
    Object.keys(J).forEach(function(i){
      if(i>auj||i<sept||!(Number(J[i].pay)>0))return;
      if(i>=lun){D.nPay++;D.payeurs[u.uid]=1}
      D.ev.push({k:'pay'+u.uid+i,uid:u.uid,nom:nom,txt:'a encaissé un payout',quand:sfJourCourt(i),t:i===auj?(Number(u.maj)||now-36e5):Date.parse(i+'T18:00:00'),go:"sfProfil('"+esc(u.uid)+"')",ic:'payout'});
    });
    if(j&&j.pnl>0){const n=sfSerie(J);if(n>=3)D.ev.push({k:'ser'+u.uid,uid:u.uid,nom:nom,txt:'enchaîne '+n+' séances vertes',quand:'Aujourd’hui',t:(Number(u.maj)||now-36e5)-1,go:"sfProfil('"+esc(u.uid)+"')",ic:'flamme'})}
  });
  (soc.partage||[]).forEach(function(u){
    if(!u||u.uid===moi||sfPrive(u.uid)||u.pseudo==='Privé')return;
    if(!((u.jours||{})[auj]||[]).length)return;
    D.act[u.uid]=1;
    if(u.story!=='non')D.ev.push({k:'st'+u.uid,uid:u.uid,nom:sf.noms[u.uid]||u.pseudo||'Trader',txt:'a partagé sa séance',quand:u.maj?sfTemps(u.maj):'Aujourd’hui',t:Number(u.maj)||now-72e5,go:"cmStory('"+esc(u.uid)+"')",ic:'courbe'});
  });
  const MJ=socJours(getUserData()||{}), mj=MJ[auj];
  if(moi&&mj&&Number(mj.pnl)){D.act[moi]=1;D.sens[moi]=mj.pnl>0?1:-1}
  if(moi)Object.keys(MJ).forEach(function(i){if(i>=lun&&i<=auj&&Number(MJ[i].pay)>0){D.nPay++;D.payeurs[moi]=1}});
  else if(moi&&typeof sfTradesMoi==='function'&&sfTradesMoi(auj).length)D.act[moi]=1;
  (posts||[]).forEach(function(p){
    if(!p||sfPrive(p.uid))return;
    const s=sfPayload(p);
    if(cmIso(p.cree)===auj){D.nPosts++;if(s)D.nSeances++}
    if(p.uid!==moi&&now-Number(p.cree||0)<48*36e5)
      D.ev.push({k:'p'+p.id,uid:p.uid,nom:p.pseudo||sf.noms[p.uid]||'Trader',txt:s?'a publié sa séance':p.img?'a publié un graphique':'a publié un post',quand:sfTemps(p.cree),t:Number(p.cree)||0,go:"sfAller('"+esc(p.id)+"')",ic:s?'courbe':p.img?'image':'bulle'});
  });
  Object.keys(D.sens).forEach(function(u){if(D.sens[u]>0)D.verts++;else D.rouges++});
  D.nA=Object.keys(D.act).length;
  D.av=Object.keys(D.act).sort(function(a,b){return (a===moi)-(b===moi)||String(sf.noms[a]||'').localeCompare(String(sf.noms[b]||''))})
    .slice(0,5).map(function(u){return {uid:u,nom:sf.noms[u]||'Trader',s:D.sens[u]||0}});
  const vus={};
  D.ev=D.ev.sort(function(a,b){return b.t-a.t}).filter(function(e){if(vus[e.k])return false;vus[e.k]=1;return true}).slice(0,8);
  return D;
}
function cmStory(uid){
  sfConstruireStories();
  const i=sf.stories.findIndex(function(x){return x.uid===uid});
  if(i>=0)sfStoryOuvrir(i); else sfProfil(uid);
}
function cmSeuilPhrase(D){
  if(!D.pret)return 'Le pouls de la communauté arrive…';
  const auj=new Date(todayISO()+'T00:00:00'), we=auj.getDay()===0||auj.getDay()===6;
  if(!D.nA)return we?'C’est le week-end : les marchés se reposent, la communauté discute.':'Personne n’a encore tradé aujourd’hui : la séance se prépare.';
  var t='Aujourd’hui, '+cmPl(D.nA,'trader')+' '+(D.nA>1?'ont':'a')+' tradé';
  if(D.verts||D.rouges)t+=(D.verts+D.rouges<D.nA?' : parmi eux, ':' : ')+(D.verts?D.verts+' dans le vert':'')+(D.verts&&D.rouges?', ':'')+(D.rouges?D.rouges+' dans le rouge':'');
  return t+'.';
}
function cmSeuilInstrHTML(D){
  const n=function(v){return D.pret?'<b class="cm-nb" data-v="'+v+'">'+v+'</b>':'<b class="cm-nb vide">—</b>'};
  const tot=D.verts+D.rouges, pv=tot?Math.round(D.verts/tot*100):0;
  const pile=D.av.length?'<span class="cm-pile">'+D.av.map(function(a){
      return '<span class="cm-pile-a '+(a.s>0?'v':a.s<0?'r':'')+'" data-tip="'+esc(a.nom)+(a.s>0?' · dans le vert':a.s<0?' · dans le rouge':'')+'">'+cmAv(a.uid,a.nom,'xs',false)+'</span>'}).join('')
    +(D.nA>D.av.length?'<em class="cm-pile-n">+'+(D.nA-D.av.length)+'</em>':'')+'</span>':'';
  return '<div class="cm-in"><span class="cm-in-l">'+cmI('traders')+'Ont tradé aujourd’hui</span><div class="cm-in-v">'+n(D.nA)+pile+'</div></div>'
    +'<div class="cm-in cm-in-moral"><span class="cm-in-l">'+cmI('pouls')+'Le moral du jour</span><div class="cm-in-v cm-moral-v">'
      +(D.pret&&tot?'<span class="cm-mv"><b class="cm-nb'+(D.verts?' pos':'')+'" data-v="'+D.verts+'">'+D.verts+'</b><em>dans le vert</em></span><span class="cm-mv"><b class="cm-nb'+(D.rouges?' neg':'')+'" data-v="'+D.rouges+'">'+D.rouges+'</b><em>dans le rouge</em></span>'
        :'<em>'+(D.pret?'Pas encore de séance close':'—')+'</em>')+'</div>'
      +'<div class="cm-moral" role="img" aria-label="'+D.verts+' dans le vert, '+D.rouges+' dans le rouge">'+(tot?'<i class="v" style="width:'+pv+'%"></i><i class="r" style="width:'+(100-pv)+'%"></i>':'')+'</div></div>'
    +'<div class="cm-in"><span class="cm-in-l">'+cmI('bulle')+'Posts aujourd’hui</span><div class="cm-in-v">'+n(D.nPosts)+'<em>'+(D.pret?(D.nSeances?'dont '+cmPl(D.nSeances,'séance'):'aucune séance publiée'):'')+'</em></div></div>'
    +'<div class="cm-in"><span class="cm-in-l">'+cmI('payout')+'Payouts cette semaine</span><div class="cm-in-v">'+n(D.nPay)+'<em>'+(D.pret?(D.nPay?cmPl(Object.keys(D.payeurs).length,'trader'):'le premier attend'):'')+'</em></div></div>';
}
function cmSeuilMaj(){
  const D=cmPouls();
  const sig=JSON.stringify([D.pret,D.nA,D.verts,D.rouges,D.nPosts,D.nSeances,D.nPay,D.av.map(function(a){return a.uid+a.s}),D.ev.map(function(e){return e.k+e.quand}),todayISO()]);
  if(D.pret&&!CM.lu)CM.lu=Date.now();
  const h=document.getElementById('cm-s-heure');
  if(h){const d=new Date(CM.lu||Date.now());h.textContent=d.toLocaleDateString('fr-FR',{weekday:'short',day:'numeric',month:'short',timeZone:'Europe/Paris'}).replace('.','')
    +(CM.lu?' · lu à '+d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Paris'}):'')}
  if(sig===CM.sig)return;
  CM.sig=sig;
  setHTML('cm-s-mot',esc(D.jour));
  setHTML('cm-s-phrase',esc(cmSeuilPhrase(D)));
  setHTML('cm-s-instr',cmSeuilInstrHTML(D));
  const s=document.getElementById('cm-seuil');
  if(s&&D.pret&&CM.compte){
    CM.compte=false;
    if(!cmCalme()){
      s.classList.remove('cm-arrive');void s.offsetWidth;s.classList.add('cm-arrive');
      s.querySelectorAll('.cm-nb[data-v]').forEach(cmCompterNb);
      setTimeout(function(){s.classList.remove('cm-arrive')},2400);
    }
  }
  cmPoulsLancer(D.ev);
}
/* Un nombre entier qui monte de zéro. */
function cmCompterNb(el){
  const v=Number(el.dataset.v)||0; if(cmCalme()||v<2){el.textContent=v;return}
  const t0=performance.now(), T=900;
  (function f(t){const k=Math.min(1,(t-t0)/T);el.textContent=Math.round(v*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f)})(t0);
}
/* Le pouls : un événement à la fois, qui laisse la place au suivant (pause au survol). */
function cmPoulsLancer(ev){
  const box=document.getElementById('cm-pouls'); if(!box)return;
  const cle=ev.map(function(e){return e.k}).join(',');
  if(cle===box.dataset.cle&&ev.length)return;
  box.dataset.cle=cle;
  CM.pl=ev; if(CM.pi>=ev.length)CM.pi=0;
  clearInterval(CM.pt); CM.pt=null;
  if(!box.dataset.lie){
    box.dataset.lie='1';
    box.addEventListener('mouseenter',function(){CM.pp=true});box.addEventListener('mouseleave',function(){CM.pp=false});
    box.addEventListener('focusin',function(){CM.pp=true});box.addEventListener('focusout',function(){CM.pp=false});
  }
  if(!ev.length){box.innerHTML='<span class="cm-pouls-vide">'+cmI('pouls')+(soc.public===null&&soc.posts===null?'Le pouls arrive…':'Calme plat pour l’instant : le pouls bat dès qu’un trader publie.')+'</span>';return}
  cmPoulsMontrer(false);
  if(ev.length>1&&!cmCalme())CM.pt=setInterval(function(){
    if(CM.pp||document.hidden||currentView!=='commu')return;
    CM.pi=(CM.pi+1)%CM.pl.length;cmPoulsMontrer(true);
  },5200);
}
function cmPoulsMontrer(anim){
  const box=document.getElementById('cm-pouls'), e=CM.pl[CM.pi]; if(!box||!e)return;
  box.innerHTML='<button type="button" class="cm-pouls-e'+(anim?' entre':'')+'" onclick="'+e.go+'">'
      +'<span class="cm-pouls-k">'+cmI(e.ic||'pouls')+'</span>'+cmAv(e.uid,e.nom,'xs',false)
      +'<span class="cm-pouls-t"><b>'+esc(e.nom)+'</b> '+esc(e.txt)+'</span><em>'+esc(e.quand)+'</em></button>'
    +(CM.pl.length>1?'<span class="cm-pouls-pts" aria-hidden="true">'+CM.pl.map(function(_,i){return '<i class="'+(i===CM.pi?'on':'')+'"></i>'}).join('')+'</span>':'');
}
/* Les rubriques : la choisie, sa couleur, la pastille des demandes d'abonnement. */
function cmTabsMaj(){
  const nav=document.getElementById('cm-tabs'); if(!nav)return;
  const moiProfil=soc.onglet==='profil'&&(sf.profil||sfMoi())===sfMoi();
  var actif=null;
  nav.querySelectorAll('button[data-t]').forEach(function(b){
    const t=b.dataset.t, on=t===soc.onglet&&(t!=='profil'||moiProfil);
    b.classList.toggle('on',on); b.setAttribute('aria-selected',on?'true':'false'); b.tabIndex=on?0:-1;
    if(on)actif=b;
    if(t==='profil'){
      const n=soc.public&&typeof sfDemandes==='function'?sfDemandes().length:0;
      b.dataset.n=n||''; b.classList.toggle('a-dem',!!n);
      const em=b.querySelector('.cm-tab-n'); if(em){em.textContent=n||'';em.hidden=!n}
      b.setAttribute('aria-label','Mon profil'+(n?', '+cmPl(n,'demande')+' d’abonnement':''));
    }
  });
  if(!actif){const f=nav.querySelector('button[data-t]');if(f)f.tabIndex=0}
  const cm=document.getElementById('cm');
  if(cm){cm.style.setProperty('--ct',actif?CM_TON[actif.dataset.t]:'#DCDFE5');cm.dataset.onglet=soc.onglet}
  cmPil(nav,'tabs');
}
function socOnglet(t){
  if(soc.onglet!==t){const s=document.getElementById('cm-seuil');if(s&&s.getBoundingClientRect().bottom<70)s.scrollIntoView({block:'start',behavior:cmCalme()?'auto':'smooth'})}
  soc.onglet=t;renderCommu();
}
/* Les postes du pupitre pour les rubriques qui ne chargent pas le fil. */
async function cmChargerPosts(){
  if(CM.charge)return; CM.charge=true;
  try{
    const F=window.fbFns, l=[];
    const snap=await F.getDocs(F.query(F.collection(window.fbDb,'posts'),F.orderBy('cree','desc'),F.limit(60)));
    snap.forEach(function(x){l.push(Object.assign({id:x.id},x.data()))});
    CM.posts=l;
  }catch(_){CM.posts=[]}
  CM.charge=false;
  if(currentView==='commu')cmSeuilMaj();
}
function cmErreurHTML(){
  return '<div class="cm-alerte" role="alert"><span class="cm-alerte-i">'+cmI('cadenas')+'</span><div><b>Accès refusé par Firestore</b>'
    +'<span>Les règles de la Communauté ne sont pas encore publiées dans la console Firebase.</span></div>'
    +'<button type="button" class="cm-btn" onclick="soc.erreur=\'\';soc.posts=null;soc.public=null;soc.partage=null;renderCommu()">Réessayer</button></div>';
}
function renderCommu(){
  if(!currentUser)return;
  cmMonter();
  const h2=document.getElementById('soc-host'); if(!h2)return;
  // L'arrivée sur la vue (switchView vide tout) : le pupitre comptera ses chiffres.
  if(soc.posts===null&&soc.public===null&&soc.partage===null){CM.compte=true;CM.sig='';CM.lu=0;CM.posts=null}
  const o=soc.onglet, pres=document.getElementById('soc-profil');
  // Ta présence ne se redessine que si ses réglages ont changé : une saisie en cours survit aux rechargements.
  if(pres){
    if(o==='classement'||o==='comparer'){
      const P=socProfil(), R=socReglagesPartage(P), sig=JSON.stringify([P.pseudo,!!P.visible,R.cmp,R.story,!!P.prive,o]);
      if(!pres.firstChild||pres.dataset.sig!==sig){pres.innerHTML=socProfilHTML();pres.dataset.sig=sig}
    }else if(pres.firstChild){pres.innerHTML='';pres.dataset.sig=''}
  }
  if(soc.erreur==='permission-denied'){
    setHTML('soc-signal','');h2.innerHTML=cmErreurHTML();cmTabsMaj();cmSeuilMaj();return;
  }
  if(o==='fil'){
    if(soc.posts===null&&!soc.erreur)sfCharger();
    if(adminAutorise()&&soc.signaux===null)socChargerSignaux();
    setHTML('soc-signal',socSignauxHTML());
    sfRendre(h2);
  }else if(o==='profil'){
    setHTML('soc-signal','');
    if(soc.posts===null&&!soc.erreur)sfCharger();
    spRendre(h2);
  }else if(o==='comparer'){
    setHTML('soc-signal','');
    if(soc.partage===null&&!soc.erreur)socChargerPartage();
    h2.innerHTML=socComparerHTML();
    setTimeout(scMonterTout,0);
  }else{
    setHTML('soc-signal','');
    if(soc.public===null&&!soc.erreur)socChargerPublic();
    h2.innerHTML=socClassementHTML();
  }
  if(soc.erreur&&soc.erreur!=='permission-denied')h2.insertAdjacentHTML('afterbegin','<div class="cm-alerte" role="alert"><span class="cm-alerte-i">'+cmI('drapeau')+'</span><div><b>La communauté ne répond pas</b><span>'+esc(soc.erreur)+'</span></div></div>');
  cmTabsMaj();
  cmSeuilMaj();
  if((o==='classement'||o==='comparer')&&soc.posts===null&&CM.posts===null&&!soc.erreur)cmChargerPosts();
}
/* Ta présence (Classement et Comparer) : pseudo, classement, Comparer, story. */
function socProfilHTML(){
  const P=socProfil(), pv=!!P.prive, R=socReglagesPartage(P);
  // Repliée en une ligne de résumé dès que le pseudo est choisi : Classement et Comparer remontent.
  // « Régler » la déplie, « Enregistrer » la replie (CM.presOuv tient le choix pendant la visite).
  const ouv=!P.pseudo||!!CM.presOuv, STO={res:'avec résultats',masque:'sans les montants',non:'pas de story'};
  const puce=function(t,on){return '<em class="cm-pres-p'+(on==null?'':on?' on':' off')+'"><i></i>'+t+'</em>'};
  return '<section class="cm-pres'+(pv?' prive':'')+(ouv?' ouvert':'')+'" style="--c:'+(CM_TON[soc.onglet]||'#DCDFE5')+'" data-casse="non" aria-labelledby="cm-pres-t">'
    +(pv?'<div class="soc-prive-b cm-prive-b" role="status"><span class="cm-prive-i">'+cmI('cadenas')+'</span>'
      +'<span class="cm-prive-t"><b>Ton profil est privé</b>Tant qu’il l’est, tu n’apparais ni dans le classement ni dans « Comparer les séances », même avec ces choix activés : seuls tes abonnés acceptés voient tes séances. Tes choix ci-dessous s’appliqueront dès qu’il sera public.</span>'
      +'<button type="button" class="soc-prive-go cm-btn" onclick="socPasserPublic()">'+cmI('ouvert')+'Passer en public</button></div>':'')
    +'<div class="cm-pres-h"><span class="cm-pres-i">'+cmI('profil')+'</span><div class="cm-pres-t"><b id="cm-pres-t">Ta présence</b><span class="cm-pres-sous">Ce que la communauté voit de toi ici</span>'
      +'<div class="cm-pres-puces">'+puce(esc(P.pseudo||'—'))+puce('Classement',!!P.visible&&!pv)+puce('Comparer',!!R.cmp&&!pv)+puce('Story '+(STO[R.story]||'—'))+'</div></div></div>'
    +'<div class="cm-pres-act">'
      +'<button type="button" class="cm-btn cm-pres-regler" aria-expanded="false" aria-controls="cm-pres-l" onclick="cmPresBascule(true)">'+cmI('crayon')+'Régler</button>'
      +(P.pseudo?'<button type="button" class="cm-btn cm-pres-replier" aria-label="Replier" data-tip="Replier" onclick="cmPresBascule(false)">'+cmI('haut')+'</button>':'')
      +'<button type="button" class="cm-btn cm-pres-ok" onclick="socEnregistrerProfil()">'+cmI('check')+'Enregistrer</button></div>'
    +'<div class="cm-pres-l" id="cm-pres-l">'
      +'<label class="cm-champ cm-pres-ps"><span>Ton pseudo</span><input id="soc-pseudo" maxlength="20" value="'+esc(P.pseudo)+'" placeholder="ex. Minotor" autocomplete="off" spellcheck="false"/></label>'
      +'<div class="cm-pres-sw">'+cmSwitch('soc-visible',!!P.visible,'Dans le classement')+cmSwitch('soc-cmp',R.cmp,'Dans « Comparer les séances »')+'</div>'
      +'<div class="cm-champ cm-pres-st"><span>Ma story</span>'+cmSegHTML('soc-story',R.story,[['res','Avec mes résultats'],['masque','Sans les montants'],['non','Pas de story']])+'</div>'
    +'</div>'
    +'<p class="cm-pres-n">Ton e-mail n’est jamais montré. Sont visibles : ton pseudo et tes posts ; tes trades importés (heure, prix, résultat) seulement si tu apparais dans « Comparer » ; tes résultats en story seulement si tu le choisis.</p>'
  +'</section>';
}
function cmPresBascule(o){
  CM.presOuv=!!o;
  const s=document.querySelector('.cm-pres');if(!s)return;
  s.classList.toggle('ouvert',CM.presOuv);
  const b=s.querySelector('.cm-pres-regler');if(b)b.setAttribute('aria-expanded',String(CM.presOuv));
  const f=CM.presOuv?document.getElementById('soc-pseudo'):b;if(f)try{f.focus({preventScroll:true})}catch(_){}
}
async function socEnregistrerProfil(){
  const p=String((document.getElementById('soc-pseudo')||{}).value||'').trim();
  if(!/^[\w .\-]{3,20}$/.test(p)){jdAlerte({titre:'Ce pseudo ne passe pas',texte:'3 à 20 caractères : lettres, chiffres, espace, point, tiret ou tiret bas.',type:'err'});return}
  const data=getUserData(); if(!data)return;
  const v=document.getElementById('soc-visible'), cc=document.getElementById('soc-cmp'), cs=document.getElementById('soc-story');
  data.social=Object.assign({},data.social||{},{pseudo:p,visible:!!(v&&v.checked)});
  if(cc){data.social.cmp=cc.checked;delete data.social.partage}
  if(cs&&cs.value)data.social.story=cs.value;
  await saveUserData(data);
  try{await socPublier()}catch(e){jdAlerte({titre:'Profil public non publié',texte:e.message,type:'err'});return}
  soc.public=null;
  CM.presOuv=false;
  renderCommu();
  sfToast('Ta présence est enregistrée');
}
/* Les signalements (admins, sur le Fil). */
function socSignauxHTML(){
  if(!adminAutorise()||!soc.signaux||!soc.signaux.length)return '';
  const n=soc.signaux.length;
  return '<section class="cm-sig" data-casse="non" aria-label="Signalements"><header><span class="cm-sig-i">'+cmI('drapeau')+'</span>'
    +'<div><b>'+cmPl(n,'signalement')+' à traiter</b><span>Visible des admins seulement</span></div></header>'
    +soc.signaux.map(function(s){
      const p=socPost(s.pid);
      return '<div class="cm-sig-l"><div class="cm-sig-t">'+(p?'<b>Post de '+esc(p.pseudo||'Trader')+'</b><q>'+esc(sfTexte(p).slice(0,110)||(p.img?'Une image':'Une séance'))+'</q>':'<b>Post déjà supprimé</b>')
        +'<em>Motif : '+esc(s.raison||'—')+'</em></div><div class="cm-sig-b">'
        +(p?'<button type="button" class="cm-btn cm-danger" onclick="socSupprimer(\''+esc(s.pid)+'\')">'+cmI('poubelle')+'Supprimer le post</button>':'')
        +'<button type="button" class="cm-btn" onclick="socIgnorerSignal(\''+esc(s.id)+'\')">Ignorer</button></div></div>';
    }).join('')+'</section>';
}
async function socSignaler(pid){
  cmMenusFermer();
  const r=await jdDemander({titre:'Signaler ce post',etiquette:'Pourquoi ? L’admin le lira.',ph:'Spam, insulte, arnaque…',long:true,max:300,ok:'Signaler'});
  if(r===null)return;
  try{
    const F=window.fbFns;
    await F.addDoc(F.collection(window.fbDb,'reports'),{pid:pid,uid:currentUser.uid,raison:String(r).slice(0,300),cree:Date.now()});
    jdAlerte({titre:'Post signalé',texte:'Merci : l’admin le lira et décidera de la suite.',type:'ok'});
  }catch(e){jdAlerte({titre:'Signalement impossible',texte:e.message,type:'err'})}
}
async function socSupprimer(pid){
  cmMenusFermer();
  const p=socPost(pid); if(!p)return;
  if(!await jdConfirmer({titre:'Supprimer ce post'+(p.uid!==currentUser.uid?' de '+(p.pseudo||'ce trader'):'')+' ?',texte:'Il disparaît du fil pour tout le monde, avec son image et ses commentaires.',ok:'Supprimer',danger:true}))return;
  try{
    const F=window.fbFns;
    if(p.img)await F.deleteDoc(F.doc(window.fbDb,'postImg',pid)).catch(function(){});
    await F.deleteDoc(F.doc(window.fbDb,'posts',pid));
    (soc.signaux||[]).filter(function(s){return s.pid===pid}).forEach(function(s){F.deleteDoc(F.doc(window.fbDb,'reports',s.id)).catch(function(){})});
    soc.signaux=(soc.signaux||[]).filter(function(s){return s.pid!==pid});
    soc.posts=(soc.posts||[]).filter(function(x){return x.id!==pid});
    renderCommu(); sfToast('Post supprimé');
  }catch(e){jdAlerte({titre:'Suppression impossible',texte:e.message,type:'err'})}
}
async function socIgnorerSignal(rid){
  const F=window.fbFns;
  try{await F.deleteDoc(F.doc(window.fbDb,'reports',rid))}catch(e){jdAlerte({titre:'Action impossible',texte:e.message,type:'err'});return}
  soc.signaux=(soc.signaux||[]).filter(function(s){return s.id!==rid});
  renderCommu();
}
async function socChoisirImage(f){
  if(!f)return;
  if(!/^image\//.test(f.type||'')){jdAlerte({titre:'Seules les images passent',texte:'Une capture de ton graphique, en PNG ou JPEG.',type:'err'});return}
  try{soc.img=await socCompresser(f)}catch(e){jdAlerte({titre:'Image refusée',texte:e.message,type:'err'});return}
  renderCommu();
}

/* ═══ LE FIL ═════════════════════════════════════════════════════════ */
function sfRendre(host){
  sfIndexer();
  sfConstruireStories();
  const ta=document.getElementById('sf-ta'), garde=ta?ta.value:'', foc=!!(ta&&document.activeElement===ta), pos=ta?ta.selectionStart:0;
  var corps;
  if(soc.posts===null)corps=sfSqueletteHTML();
  else{
    const l=sfFiltrer(soc.posts);
    corps=l.length?l.map(sfPostHTML).join('')
      :'<div class="cm-vide"><span class="cm-vide-i">'+cmI(sf.filtre==='favoris'?'signet':sf.filtre==='suivis'?'traders':'courbe')+'</span><b>'+(sf.filtre==='tous'&&!sf.tag?'Le fil t’attend':'Rien ici pour l’instant')+'</b>'
        +'<span>'+(sf.tag?'Aucun post ne porte #'+esc(sf.tag)+' pour l’instant.':sf.filtre==='suivis'?'Abonne-toi à des traders pour voir leurs séances ici.':sf.filtre==='favoris'?'Enregistre un post avec le signet pour le retrouver ici.':sf.filtre==='moi'?'Tes posts apparaîtront ici.':'Partage ta première séance : ta courbe, tes trades, ton ressenti.')+'</span>'
        +(sf.tag?'<button type="button" class="cm-btn" onclick="sf.tag=\'\';renderCommu()">Tout le fil</button>':'<button type="button" class="cm-btn cm-dore" onclick="sfComposer(true)">'+cmI('courbe')+'Partager ma séance</button>')+'</div>';
  }
  host.innerHTML='<div class="cm-fil" data-casse="non"><div class="cm-fil-g">'
    +'<div class="cm-fil-main">'
      +sfStoriesHTML()
      +sfComposerHTML()
      +'<div class="cm-fil-dem">'+sfDemandesHTML()+'</div>'
      +sfFiltresHTML()
      +'<button type="button" id="sf-neuf" class="cm-neuf'+(sf.nouveaux?' on':'')+'" onclick="sfRafraichir()">'+cmI('haut')+'Nouveaux posts</button>'
      +'<div class="cm-liste">'+corps+'</div>'
    +'</div>'
    +'<aside class="cm-fil-rail" aria-label="Ta semaine et la communauté">'+sfRailHTML()+'</aside>'
  +'</div></div>';
  const t=document.getElementById('sf-ta');
  if(t&&garde){t.value=garde;sfGrandir(t);cmCompteur(t)}
  if(t&&foc){t.focus();try{t.setSelectionRange(pos,pos)}catch(_){}}
  socImages();
  sfAnimer(host);
  cmPils(host);
  if(sf.pubie){
    const el=document.getElementById('sf-p-'+sf.pubie); sf.pubie=null;
    if(el){el.classList.add('cm-in','cm-eclaire');el.scrollIntoView({block:'center',behavior:cmCalme()?'auto':'smooth'})}
  }
}
/* ── Les stories ── */
function sfStoriesHTML(){
  const moi=sfMoi(), aMoi=sf.stories.length&&sf.stories[0].moi;
  var h='<div class="cm-stories" role="list" aria-label="Stories : les dernières séances">';
  if(!aMoi)h+='<button type="button" class="cm-story cm-story-new" onclick="sfComposer(true)" role="listitem">'
    +'<span class="cm-ring vu">'+cmAv(moi,sf.noms[moi]||'Moi','l',false)+'<i class="cm-ring-plus">'+cmI('plus')+'</i></span><b>Ta séance</b><em>Partager</em></button>';
  sf.stories.forEach(function(st,i){
    const vu=!st.moi&&sf.vus[st.uid]===st.iso, net=st.slides[0].net, nom=st.moi?'Ta séance':st.pseudo;
    h+='<button type="button" class="cm-story" onclick="sfStoryOuvrir('+i+')" role="listitem" aria-label="'+esc((st.moi?'Ta séance':'Séance de '+st.pseudo)+', '+sfJourCourt(st.iso)+(vu?', vue':''))+'">'
      +'<span class="cm-ring'+(vu?' vu':'')+'">'+cmAv(st.uid,st.pseudo,'l',false)+'</span>'
      +'<b>'+esc(nom)+'</b>'+(st.masque?'<em class="mu">'+esc(sfJourCourt(st.iso))+'</em>':'<em class="'+tvCls(net)+'">'+cmCourt(net)+'</em>')+'</button>';
  });
  if(!sf.stories.length)h+='<p class="cm-stories-vide">Les séances partagées de la communauté apparaîtront ici dès qu’un trader importe ses trades.</p>';
  return h+'</div>';
}
/* ── Le compositeur ── */
function sfComposerHTML(){
  const moi=sfMoi(), P=profilDonnees(), S=socProfil();
  if(!S.pseudo)return '<section class="cm-compo cm-compo-vide" aria-label="Publier">'+cmAv(moi,P.prenom||'?','m',false)
    +'<div><b>Choisis ton pseudo pour publier</b><span>Il s’affiche sur tes posts, tes stories et dans le classement.</span></div>'
    +'<button type="button" class="cm-btn cm-dore" onclick="openSettings()">Ouvrir Mon profil</button></section>';
  const jours=sfJoursMoi().slice(0,7);
  if(sf.joindre&&!sf.iso)sf.iso=jours[0]||todayISO();
  const s=sf.joindre&&jours.length?sfSeanceMoi(sf.iso):null;
  return '<section class="cm-compo'+(sf.joindre||soc.img?' ouvert':'')+'" onpaste="socColler(event)" aria-label="Publier dans le fil">'
    +'<div class="cm-compo-l">'+cmAv(moi,sf.noms[moi]||P.prenom,'m',false)
      +'<textarea id="sf-ta" class="cm-ta" maxlength="1500" rows="1" placeholder="Raconte ta séance… #NQ #scalp" aria-label="Ton post" oninput="sfGrandir(this);cmCompteur(this)" onkeydown="cmTaTouche(event)"></textarea></div>'
    +(sf.joindre?'<div class="cm-compo-j"><span class="cm-compo-jt">'+cmI('calendrier')+'La séance</span><div class="cm-jours">'+(jours.length?jours.map(function(i){
        return '<button type="button" class="'+(i===sf.iso?'on':'')+'" aria-pressed="'+(i===sf.iso)+'" onclick="sf.iso=\''+i+'\';renderCommu()">'+esc(sfJourCourt(i))+'</button>';
      }).join(''):'<span class="cm-mu">Aucune séance sur les 45 derniers jours : importe tes trades depuis une fiche de compte.</span>')+'</div></div>'
      +(s?'<div class="cm-compo-apercu">'+sfActiviteHTML(s,{h:120,vu:true})+'</div>':''):'')
    +(soc.img?'<div class="cm-compo-img"><img src="'+soc.img+'" alt="Image jointe"/><button type="button" class="cm-rond" onclick="soc.img=null;renderCommu()" aria-label="Retirer l’image">'+cmI('croix')+'</button></div>':'')
    +'<div class="cm-compo-pied">'
      +'<button type="button" class="cm-chip'+(sf.joindre?' on':'')+'" aria-pressed="'+!!sf.joindre+'" onclick="sf.joindre=!sf.joindre;renderCommu()">'+cmI('courbe')+'Ma séance</button>'
      +'<input type="file" id="soc-file" accept="image/*" hidden onchange="socChoisirImage(this.files[0]);this.value=\'\'"/>'
      +'<button type="button" class="cm-chip'+(soc.img?' on':'')+'" aria-pressed="'+!!soc.img+'" onclick="document.getElementById(\'soc-file\').click()">'+cmI('image')+'Graphique</button>'
      +'<span class="cm-sp"></span><span class="cm-compteur" id="cm-compteur" aria-live="polite"></span>'
      +'<button type="button" class="cm-btn cm-dore cm-publier" onclick="sfPublier()"'+(soc.envoi?' disabled':'')+'>'+(soc.envoi?'Publication…':'Publier')+'</button>'
    +'</div>'
    +(S.prive?'<div class="cm-compo-prive">'+cmI('cadenas')+'Profil privé : ce que tu publies n’est visible que par tes abonnés acceptés.</div>':'')
  +'</section>';
}
function cmCompteur(t){
  const c=document.getElementById('cm-compteur'); if(!c||!t)return;
  const r=1500-t.value.length; c.textContent=r<=300?r+' caractère'+(r>1?'s':'')+' restant'+(r>1?'s':''):''; c.classList.toggle('bas',r<=60);
}
function cmTaTouche(e){if((e.metaKey||e.ctrlKey)&&e.key==='Enter'){e.preventDefault();sfPublier()}}
async function sfPublier(){
  const P=socProfil();
  if(!P.pseudo){openSettings();return}
  const ta=document.getElementById('sf-ta');
  const texte=String(ta&&ta.value||'').trim().slice(0,1500);
  const s=sf.joindre&&sfJoursMoi().length?sfSeanceMoi(sf.iso):null;
  if(!texte&&!soc.img&&!s){if(ta){ta.focus();ta.classList.remove('cm-secoue');void ta.offsetWidth;ta.classList.add('cm-secoue')}return}
  if(soc.envoi)return;
  soc.envoi=true; renderCommu();
  const F=window.fbFns, base={uid:currentUser.uid,pseudo:P.pseudo,texte:texte,img:!!soc.img,cree:Date.now(),votes:{},nCom:0};
  const riche=Object.assign({},base);
  if(s){riche.type='seance';riche.s=s}
  const mini=sfMini(); if(mini)riche.av=mini;
  try{
    var ref;
    try{ref=await F.addDoc(F.collection(window.fbDb,'posts'),riche)}
    catch(e){
      if(e.code!=='permission-denied')throw e;
      // Les règles n'acceptent que l'ancienne forme : la séance part dans le texte.
      const t=s?(texte.slice(0,1900-JSON.stringify(s).length)+SF_MARQUE+JSON.stringify(s)):texte;
      ref=await F.addDoc(F.collection(window.fbDb,'posts'),Object.assign({},base,{texte:t}));
    }
    if(soc.img)await F.setDoc(F.doc(window.fbDb,'postImg',ref.id),{uid:currentUser.uid,data:soc.img});
    if(soc.img)socImgCache[ref.id]=soc.img;
    soc.img=null; sf.joindre=false;
    const t2=document.getElementById('sf-ta'); if(t2)t2.value='';
    sf.pubie=ref.id;
  }catch(e){jdAlerte({titre:'Publication impossible',texte:e.code==='permission-denied'?'Les règles Firestore de la Communauté ne sont pas encore publiées.':e.message,type:'err'})}
  soc.envoi=false;
  soc.posts=null; renderCommu();
}
/* ── Un post ── */
function sfTexteHTML(t){
  return esc(t).replace(/(^|\s)#([\wÀ-ÿ]{2,30})/g,function(m,a,tag){
    return a+'<a class="cm-tag" role="button" tabindex="0" onclick="event.stopPropagation();sfTag(\''+tag.toLowerCase()+'\')" onkeydown="cmEntree(event)">#'+tag+'</a>';
  });
}
function cmQuiHTML(p){
  const moi=sfMoi(), likes=sfLikes(p), aime=likes.indexOf(moi)>=0;
  if(!likes.length)return '';
  const autre=likes.filter(function(u){return u!==moi})[0];
  return '<span class="cm-pile">'+likes.slice(0,3).map(function(u){return cmAv(u,sf.noms[u],'xs',false)}).join('')+'</span>'
    +'<span>Respecté par <b>'+(aime?'toi':esc(sf.noms[autre]||'un trader'))+'</b>'+(likes.length>1?' et <b>'+cmPl(likes.length-1,'autre')+'</b>':'')+'</span>';
}
function sfPostHTML(p,i){
  const moi=sfMoi(), likes=sfLikes(p), aime=likes.indexOf(moi)>=0;
  const S=socProfil(), favs=S.favoris||[];
  const s=sfPayload(p), txt=sfTexte(p), nom=p.pseudo||sf.noms[p.uid]||'Trader';
  const serie=sfSerieDe(p.uid), sauve=favs.indexOf(p.id)>=0, e=sfEtatSuivi(p.uid);
  const pid=esc(p.id), uid=esc(p.uid), vu=!!CM.vus[p.id], long=txt.length>260||txt.split('\n').length>5;
  const cpt=s&&s.cpt&&s.cpt.length?' · '+esc(s.cpt[0])+(s.cpt.length>1?' +'+(s.cpt.length-1):''):'';
  return '<article class="cm-post'+(vu?' cm-in cm-deja':'')+'" id="sf-p-'+pid+'" data-pid="'+pid+'" style="--i:'+(i||0)+'">'
    +'<header class="cm-post-h">'+cmAv(p.uid,nom,'m')
      +'<div class="cm-qui">'+cmNomLien(p.uid,nom)
        +(serie>=2?'<span class="cm-serie" data-tip="'+serie+' séances vertes d’affilée">'+cmI('flamme')+serie+'</span>':'')
        +'<span class="cm-quand">'+sfTemps(p.cree)+cpt+'</span></div>'
      +(p.uid!==moi?'<button type="button" class="cm-suivre'+(e.on?' on':'')+'" onclick="sfSuivre(\''+uid+'\')">'+(e.on?'':cmI('suivre'))+e.l+'</button>':'')
      +'<div class="cm-menu"><button type="button" class="cm-rond cm-menu-b" aria-label="Plus d’options" aria-haspopup="menu" aria-expanded="false" onclick="cmMenu(this)">'+cmI('points')+'</button>'
        +'<div class="cm-menu-l" role="menu">'
          +'<button type="button" role="menuitem" onclick="sfPartager(\''+pid+'\')">'+cmI('copier')+'Copier le résumé</button>'
          +(p.uid!==moi?'<button type="button" role="menuitem" onclick="socSignaler(\''+pid+'\')">'+cmI('drapeau')+'Signaler</button>':'')
          +((p.uid===moi||adminAutorise())?'<button type="button" role="menuitem" class="ko" onclick="socSupprimer(\''+pid+'\')">'+cmI('poubelle')+'Supprimer</button>':'')
        +'</div></div>'
    +'</header>'
    +(txt?'<div class="cm-texte'+(long?' long':'')+'"><p>'+sfTexteHTML(txt)+'</p>'+(long?'<button type="button" class="cm-lire" onclick="this.parentNode.classList.remove(\'long\')">Lire la suite</button>':'')+'</div>':'')
    +(s?'<div class="cm-media" ondblclick="sfDouble(event,\''+pid+'\')">'+sfActiviteHTML(s,{vu:vu})+'</div>':'')
    +(p.img?'<div class="cm-media cm-media-img" ondblclick="sfDouble(event,\''+pid+'\')"><img data-pid="'+pid+'" alt="Graphique partagé par '+esc(nom)+'" onclick="sfAgrandir(\''+pid+'\')"/></div>':'')
    +'<div class="cm-actions">'
      +'<button type="button" class="cm-act-b cm-respect'+(aime?' on':'')+'" onclick="sfAimer(\''+pid+'\')" aria-pressed="'+aime+'" aria-label="Respect">'+cmI('coeur')+'<span>'+(likes.length||'')+'</span></button>'
      +'<button type="button" class="cm-act-b" onclick="sfComs(\''+pid+'\',true)" aria-label="Commenter">'+cmI('bulle')+'<span id="sf-nc-'+pid+'">'+(p.nCom||'')+'</span></button>'
      +'<button type="button" class="cm-act-b" onclick="sfPartager(\''+pid+'\')" aria-label="Partager">'+cmI('avion')+'</button>'
      +'<span class="cm-sp"></span>'
      +'<button type="button" class="cm-act-b cm-save'+(sauve?' on':'')+'" onclick="sfSauver(\''+pid+'\')" aria-pressed="'+sauve+'" aria-label="Enregistrer">'+cmI('signet')+'</button>'
    +'</div>'
    +'<div class="cm-qui-r" id="sf-qr-'+pid+'">'+cmQuiHTML(p)+'</div>'
    +(p.nCom?'<button type="button" class="cm-voir" onclick="sfComs(\''+pid+'\')">Voir '+(p.nCom>1?'les '+p.nCom+' commentaires':'le commentaire')+'</button>':'')
    +'<div class="cm-coms" id="sf-com-'+pid+'"></div>'
    +'<div class="cm-ajout">'+cmAv(moi,sf.noms[moi],'xs',false)
      +'<input id="sf-ci-'+pid+'" maxlength="500" placeholder="Ajoute un commentaire…" aria-label="Ton commentaire" autocomplete="off" oninput="this.parentNode.classList.toggle(\'plein\',!!this.value.trim())" onkeydown="if(event.key===\'Enter\')sfCommenter(\''+pid+'\')"/>'
      +'<button type="button" onclick="sfCommenter(\''+pid+'\')">Publier</button></div>'
  +'</article>';
}
/* La carte de séance : ce que le trader a publié, son net compris. */
function sfActiviteHTML(s,o){
  o=o||{};
  if(!s)return '';
  const up=s.net>=0, h=s.n?[sfHM(s.d0),sfHM(s.d1)]:null;
  const k=function(l,v,c){return '<div><span>'+l+'</span><b'+(c?' class="'+c+'"':'')+'>'+v+'</b></div>'};
  return '<div class="cm-act cm-anim '+(up?'hausse':'baisse')+(o.vu?' cm-vu cm-deja':'')+'" data-montant="seance">'
    +'<div class="cm-act-h"><span class="cm-act-ic">'+cmI('courbe')+'</span><div><b>'+esc(s.titre||'Séance')+'</b><span>'+esc(tvJourTxt(s.iso))+(s.cpt&&s.cpt.length?' · '+esc(s.cpt.join(', ')):'')+'</span></div></div>'
    +'<div class="cm-kpis">'
      +'<div class="cm-k-net"><span>Net</span><b class="cm-net '+(up?'pos':'neg')+'" data-n="'+s.net+'">'+tvSigne(s.net)+'</b></div>'
      +k('Trades',s.n||'—')
      +k('Réussite',s.win==null?'—':s.win+' %')
      +k('Durée',sfDuree(s.d1-s.d0))
    +'</div>'
    +sfCourbe(s.pts,s.mk,{h:o.h||150})
    +(h?'<div class="cm-axe"><span>'+h[0]+'</span>'+(s.best!=null?'<span>Meilleur trade <b class="'+tvCls(s.best)+'">'+tvSigne(s.best)+'</b></span>':'')+'<span>'+h[1]+'</span></div>':'')
    +((s.prs&&s.prs.length)?'<div class="cm-prs">'+s.prs.map(function(r){return '<span>'+cmI('trophee')+esc(r)+'</span>'}).join('')+'</div>':'')
  +'</div>';
}
/* La courbe d'une séance : une seule couleur pleine (vert ou rouge), l'aire
   translucide de la même couleur, jamais de dégradé. */
function sfCourbe(pts,mk,o){
  o=o||{};
  if(!pts||pts.length<2)return '';
  const W=600,H=o.h||150,P=8;
  const mn=Math.min.apply(null,pts.concat([0])), mx=Math.max.apply(null,pts.concat([0])), rg=(mx-mn)||1;
  const X=function(i){return P+(W-2*P)*i/(pts.length-1)}, Y=function(v){return P+(H-2*P)*(1-(v-mn)/rg)};
  const pt=pts.map(function(v,i){return [X(i),Y(v)]});
  const d=chLisse(pt), fin=pts[pts.length-1], up=fin>=0, z=Y(0), base=Y(Math.max(mn,Math.min(0,mx)));
  const aire=d+' L'+X(pts.length-1).toFixed(1)+','+base.toFixed(1)+' L'+X(0).toFixed(1)+','+base.toFixed(1)+' Z';
  var dots='';
  if(mk&&mk.length===pts.length-1&&pts.length<=40){
    dots=mk.map(function(m,i){
      const x=X(i+1)/W*100, y=Y(pts[i+1])/H*100;
      return '<i class="cm-cv-pt '+(m>0?'g':'r')+'" style="left:'+x.toFixed(2)+'%;top:'+y.toFixed(2)+'%;--x:'+(x/100).toFixed(3)+'"></i>';
    }).join('');
  }
  return '<div class="cm-cv '+(up?'hausse':'baisse')+'" style="height:'+H+'px">'
    +'<svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" aria-hidden="true">'
      +(mn<0&&mx>0?'<line class="z" x1="0" x2="'+W+'" y1="'+z.toFixed(1)+'" y2="'+z.toFixed(1)+'"/>':'')
      +'<path class="a" d="'+aire+'"/><path class="l" d="'+d+'"/></svg>'+dots
    +'<i class="cm-cv-tete" style="left:'+(X(pts.length-1)/W*100).toFixed(2)+'%;top:'+(Y(fin)/H*100).toFixed(2)+'%"></i></div>';
}
function sfSqueletteHTML(){
  var h=''; for(var i=0;i<2;i++)h+='<div class="cm-post cm-sq cm-in" aria-hidden="true"><div class="cm-post-h"><span class="cm-av m sq"></span><div class="cm-qui"><i class="sq" style="width:130px"></i><i class="sq" style="width:80px"></i></div></div>'
    +'<i class="sq" style="height:14px;width:86%;margin:4px 0 8px"></i><i class="sq" style="height:220px;border-radius:16px"></i><div class="cm-actions"><i class="sq" style="width:150px;height:16px"></i></div></div>';
  return h;
}
function sfFiltresHTML(){
  const b=function(v,l){return '<button type="button" role="tab" aria-selected="'+(sf.filtre===v)+'" class="'+(sf.filtre===v?'on':'')+'" onclick="sf.filtre=\''+v+'\';renderCommu()">'+l+'</button>'};
  return '<div class="cm-filtres"><div class="cm-rail" data-pil="filtres" role="tablist" aria-label="Filtrer le fil"><i class="cm-pil" aria-hidden="true"></i>'
    +b('tous','Pour toi')+b('suivis','Abonnements')+b('favoris','Enregistrés')+b('moi','Mes posts')+'</div>'
    +(sf.tag?'<button type="button" class="cm-tagon" onclick="sf.tag=\'\';renderCommu()" aria-label="Retirer le filtre #'+esc(sf.tag)+'">#'+esc(sf.tag)+cmI('croix')+'</button>':'')+'</div>';
}
/* ── Le rail de droite ── */
function sfDemandesHTML(){
  const dem=sfDemandes(); if(!dem.length)return '';
  return '<section class="cm-plaque cm-id cm-dem" style="--c:'+CM_TON.profil+'" aria-label="Demandes d’abonnement">'
    +'<header class="cm-pl-h"><b>Demandes d’abonnement</b><em class="cm-pastille">'+dem.length+'</em></header>'
    +dem.slice(0,5).map(function(u){const n=sf.noms[u]||'Trader';
      return '<div class="cm-ligne">'+cmAv(u,n,'s')+cmNomLien(u,n)
        +'<button type="button" class="cm-btn mini c" onclick="sfRepondre(\''+esc(u)+'\',true)">Accepter</button>'
        +'<button type="button" class="cm-rond mini" onclick="sfRepondre(\''+esc(u)+'\',false)" aria-label="Refuser '+esc(n)+'">'+cmI('croix')+'</button></div>'}).join('')
    +(dem.length>5?'<button type="button" class="cm-lien" onclick="sf.svTab=\'abonnements\';sfProfil(sfMoi());sf.svTab=\'abonnements\';renderCommu()">Tout voir</button>':'')+'</section>';
}
/* La semaine en barres : une par jour, verte ou rouge, plus haute quand la
   journée a pesé — jamais de montant. */
function cmSemaine(j){
  const auj=new Date(todayISO()+'T00:00:00');
  const lun=new Date(auj); lun.setDate(auj.getDate()-((auj.getDay()+6)%7));
  const jours=[]; var nb=0, nv=0;
  for(var k=0;k<7;k++){
    const d=new Date(lun); d.setDate(lun.getDate()+k);
    const iso=spIso(d), v=(j[iso]&&j[iso].pnl)||0; if(v)nb++; if(v>0)nv++;
    jours.push({l:'LMMJVSD'[k],v:v,iso:iso,auj:iso===todayISO(),fut:d>auj});
  }
  return {nb:nb,nv:nv,jours:jours};
}
function cmBarresHTML(W,h){
  const mx=Math.max.apply(null,W.jours.map(function(x){return Math.abs(x.v)}).concat([1])), H=h||68;
  return '<div class="cm-barres" role="img" aria-label="'+esc(cmPl(W.nb,'séance')+' cette semaine, dont '+W.nv+' verte'+(W.nv>1?'s':''))+'">'+W.jours.map(function(x){
    const hh=x.v?Math.max(10,Math.round(Math.abs(x.v)/mx*H)):4;
    return '<div class="'+(x.auj?'auj':'')+(x.fut?' fut':'')+'" data-tip="'+esc(new Date(x.iso+'T00:00:00').toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'}))+(x.v?(x.v>0?' · jour vert':' · jour rouge'):' · pas de séance')+'"><i class="'+(x.v>0?'g':x.v<0?'r':'')+'" style="height:'+hh+'px"></i><span>'+x.l+'</span></div>';
  }).join('')+'</div>';
}
function sfRailHTML(){
  const j=socJours(getUserData()||{}), W=cmSemaine(j), nb=W.nb, nv=W.nv;
  const serie=sfSerie(j), moi=sfMoi();
  const respects=(soc.posts||[]).filter(function(p){return p.uid===moi}).reduce(function(s,p){return s+sfLikes(p).length},0);
  var h='<div class="cm-rail-dem">'+sfDemandesHTML()+'</div>'
    +'<section class="cm-plaque cm-sem" aria-label="Ta semaine"><header class="cm-pl-h"><b>Ta semaine</b><span>'+cmPl(nb,'séance')+(nb?' · '+nv+' verte'+(nv>1?'s':''):'')+'</span></header>'
    +cmBarresHTML(W)
    +'<div class="cm-trio"><div><b>'+nb+'</b><span>séance'+(nb>1?'s':'')+'</span></div><div><b>'+serie+'</b><span>série verte</span></div><div><b>'+respects+'</b><span>respect'+(respects>1?'s':'')+'</span></div></div>'
    +'<button type="button" class="cm-btn plein" onclick="sfComposer(true)">'+cmI('courbe')+'Partager ma séance</button></section>';
  const pub=(soc.public||[]).filter(function(u){return u.visible&&u.stats&&!sfPrive(u.uid)});
  if(pub.length){
    const m=todayISO().slice(0,7);
    // Le nombre de payouts du mois, comme le Classement : aucun montant n'est montré (à égalité, le montant départage).
    const top=pub.map(function(u){
      var pay=0,n=0; Object.keys(u.stats.jours||{}).forEach(function(i){if(i.slice(0,7)!==m)return;var v=Number(u.stats.jours[i].pay)||0;if(v>0){pay+=v;n++}});
      return {u:u,pay:pay,n:n};
    }).filter(function(x){return x.n>0}).sort(function(a,b){return b.n-a.n||b.pay-a.pay}).slice(0,3);
    if(top.length)h+='<section class="cm-plaque cm-id cm-top" style="--c:'+CM_TON.classement+'" aria-label="Payouts du mois"><header class="cm-pl-h"><b>Payouts du mois</b><button type="button" class="cm-lien" onclick="socOnglet(\'classement\')">Classement</button></header>'
      +top.map(function(x,i){return '<div class="cm-ligne"><em class="cm-rang r'+(i+1)+'">'+(i+1)+'</em>'+cmAv(x.u.uid,x.u.pseudo,'s')
        +cmNomLien(x.u.uid,x.u.pseudo)+'<span class="cm-nb-pay">'+cmPl(x.n,'payout')+'</span></div>'}).join('')+'</section>';
  }
  const su=socProfil().suivis||[];
  const sugg=pub.concat((soc.partage||[]).filter(function(u){return !pub.some(function(x){return x.uid===u.uid})}))
    .filter(function(u){return u.uid!==moi&&su.indexOf(u.uid)<0&&u.pseudo&&!sfPrive(u.uid)&&u.pseudo!=='Privé'}).slice(0,4);
  if(sugg.length)h+='<section class="cm-plaque cm-sugg" aria-label="Traders à suivre"><header class="cm-pl-h"><b>Traders à suivre</b></header>'
    +sugg.map(function(u){return '<div class="cm-ligne">'+cmAv(u.uid,u.pseudo,'s')+cmNomLien(u.uid,u.pseudo)
      +'<button type="button" class="cm-suivre" onclick="sfSuivre(\''+esc(u.uid)+'\')">Suivre</button></div>'}).join('')+'</section>';
  return h;
}
/* L'arrivée des posts et des courbes, une fois par post : un post déjà vu
   revient tel quel quand le fil se redessine (suivre, filtrer, enregistrer). */
function sfAnimer(root){
  const els=root.querySelectorAll('.cm-anim:not(.cm-vu),.cm-post:not(.cm-in)');
  const voir=function(e){
    if(e.classList.contains('cm-post')){e.classList.add('cm-in');if(e.dataset.pid)CM.vus[e.dataset.pid]=1;return}
    e.classList.add('cm-vu');
    e.querySelectorAll('.cm-net[data-n]').forEach(sfCompter);
  };
  if(cmCalme()||!('IntersectionObserver' in window)){els.forEach(function(e){e.classList.add('cm-vu','cm-in');const a=e.closest('.cm-post');if(a&&a.dataset.pid)CM.vus[a.dataset.pid]=1});return}
  /* Un post paraît dès que son haut entre dans l'écran (celui qui dépasse sous la ligne de flottaison
     ne reste pas vide) ; une courbe attend d'être assez visible pour qu'on la voie se tracer. */
  const vu=function(es,ob){es.forEach(function(en){if(!en.isIntersecting)return;ob.unobserve(en.target);voir(en.target)})};
  if(!CM.obs)CM.obs=new IntersectionObserver(vu,{threshold:0,rootMargin:'0px 0px -40px 0px'});
  if(!CM.obsA)CM.obsA=new IntersectionObserver(vu,{threshold:.3,rootMargin:'0px 0px -6% 0px'});
  els.forEach(function(e){(e.classList.contains('cm-post')?CM.obs:CM.obsA).observe(e)});
}
/* ── Les gestes ── */
async function sfAimer(pid,force){
  const p=socPost(pid); if(!p||!currentUser)return;
  const moi=sfMoi();
  const v=Object.assign({l:false,n:0},(p.votes||{})[moi]);
  if(force&&v.l)return;
  v.l=force?true:!v.l;
  p.votes=p.votes||{}; p.votes[moi]=v;
  const art=document.getElementById('sf-p-'+pid);
  if(art){
    const b=art.querySelector('.cm-respect'), n=sfLikes(p).length;
    if(b){b.classList.toggle('on',v.l);b.setAttribute('aria-pressed',v.l);b.querySelector('span').textContent=n||'';
      if(v.l&&!cmCalme()){b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop')}}
    const q=document.getElementById('sf-qr-'+pid); if(q)q.innerHTML=cmQuiHTML(p);
  }
  try{
    const F=window.fbFns, maj={}; maj['votes.'+moi]=v;
    await F.updateDoc(F.doc(window.fbDb,'posts',pid),maj);
  }catch(e){jdAlerte({titre:'Respect non enregistré',texte:e.message,type:'err'})}
}
/* Le double-tap : un cœur azur éclate là où l'on tape. */
function sfDouble(e,pid){
  e.preventDefault();
  const m=e.currentTarget, r=m.getBoundingClientRect();
  if(!cmCalme()){
    const c=document.createElement('div'); c.className='cm-eclat';
    c.style.left=(e.clientX-r.left)+'px'; c.style.top=(e.clientY-r.top)+'px';
    c.innerHTML=cmI('coeur')+'<i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i>';
    m.appendChild(c); setTimeout(function(){c.remove()},950);
  }
  sfAimer(pid,true);
}
async function sfSauver(pid){
  const d=getUserData(); if(!d)return;
  d.social=Object.assign({pseudo:'',visible:false},d.social);
  const l=(d.social.favoris||[]).slice(), i=l.indexOf(pid);
  if(i>=0)l.splice(i,1); else l.unshift(pid);
  d.social.favoris=l.slice(0,200);
  await saveUserData(d);
  const b=document.querySelector('#sf-p-'+CSS.escape(pid)+' .cm-save');
  if(b){b.classList.toggle('on',i<0);b.setAttribute('aria-pressed',i<0);if(i<0&&!cmCalme()){b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop')}}
  if(sf.filtre==='favoris')renderCommu();
  sfToast(i<0?'Post enregistré':'Retiré des enregistrés');
}
function sfTag(t){sf.tag=t;sf.filtre='tous';if(soc.onglet!=='fil')soc.onglet='fil';renderCommu();
  const f=document.querySelector('.cm-filtres');if(f&&f.getBoundingClientRect().top<90)f.scrollIntoView({block:'center',behavior:cmCalme()?'auto':'smooth'})}
async function sfPartager(pid){
  cmMenusFermer();
  const p=socPost(pid); if(!p)return;
  const s=sfPayload(p), nom=p.pseudo||'Un trader';
  const t=nom+(s?' · '+s.titre+' · '+tvSigne(s.net)+(s.n?' · '+cmPl(s.n,'trade'):''):'')
    +(sfTexte(p)?'\n'+sfTexte(p):'')+'\n— Minotor Trading · minotortrading.com';
  try{
    if(navigator.share){await navigator.share({text:t});return}
    await navigator.clipboard.writeText(t); sfToast('Résumé copié');
  }catch(_){}
}
/* Le menu « … » d'un post : une liste maison, fermée au clic à côté ou par Échap. */
function cmMenu(b){
  const m=b.parentNode, ouvert=m.classList.contains('on');
  cmMenusFermer();
  if(ouvert)return;
  m.classList.add('on'); b.setAttribute('aria-expanded','true');
  const f=m.querySelector('[role=menuitem]'); if(f)f.focus();
}
function cmMenusFermer(){
  document.querySelectorAll('.cm-menu.on').forEach(function(m){m.classList.remove('on');const b=m.querySelector('[aria-expanded]');if(b)b.setAttribute('aria-expanded','false')});
}
/* ── Les commentaires ── */
async function sfComs(pid,focus){
  const box=document.getElementById('sf-com-'+pid); if(!box)return;
  if(focus){const i=document.getElementById('sf-ci-'+pid);if(i)i.focus()}
  if(box.dataset.ok&&!focus){box.classList.toggle('on');return}
  box.classList.add('on');
  if(box.dataset.ok)return;
  box.innerHTML='<div class="cm-c"><i class="sq" style="height:16px;width:60%"></i></div>';
  try{
    const F=window.fbFns;
    const snap=await F.getDocs(F.query(F.collection(window.fbDb,'posts',pid,'comments'),F.orderBy('cree')));
    const l=[]; snap.forEach(function(x){l.push(Object.assign({id:x.id},x.data()))});
    const moi=sfMoi(), adm=adminAutorise();
    box.dataset.ok='1';
    box.innerHTML=l.map(function(c){
      return '<div class="cm-c">'+cmAv(c.uid,c.pseudo,'xs')
        +'<p>'+cmNomLien(c.uid,c.pseudo||'Trader')+' '+sfTexteHTML(c.texte)+'<span>'+sfTemps(c.cree)+'</span></p>'
        +((c.uid===moi||adm)?'<button type="button" class="cm-c-x" onclick="sfSupprimerCom(\''+esc(pid)+'\',\''+esc(c.id)+'\')" aria-label="Supprimer ce commentaire">'+cmI('croix')+'</button>':'')
        +'</div>';
    }).join('');
    const a=box.closest('.cm-post'), v=a&&a.querySelector('.cm-voir'); if(v)v.remove();
  }catch(e){box.innerHTML='<div class="cm-c-err">Commentaires illisibles : '+esc(e.message)+'</div>'}
}
async function sfCommenter(pid){
  const P=socProfil();
  if(!P.pseudo){openSettings();return}
  const i=document.getElementById('sf-ci-'+pid);
  const t=String(i&&i.value||'').trim().slice(0,500);
  if(!t)return;
  i.value=''; i.parentNode.classList.remove('plein');
  try{
    const F=window.fbFns;
    await F.addDoc(F.collection(window.fbDb,'posts',pid,'comments'),{uid:currentUser.uid,pseudo:P.pseudo,texte:t,cree:Date.now()});
    await F.updateDoc(F.doc(window.fbDb,'posts',pid),{nCom:F.increment(1)}).catch(function(){});
    const p=socPost(pid); if(p)p.nCom=(p.nCom||0)+1;
    const n=document.getElementById('sf-nc-'+pid); if(n&&p)n.textContent=p.nCom;
    const box=document.getElementById('sf-com-'+pid); if(box){delete box.dataset.ok}
    sfComs(pid);
  }catch(e){jdAlerte({titre:'Commentaire non envoyé',texte:e.message,type:'err'});if(i)i.value=t}
}
async function sfSupprimerCom(pid,cid){
  if(!await jdConfirmer({titre:'Supprimer ce commentaire ?',ok:'Supprimer',danger:true}))return;
  try{
    const F=window.fbFns;
    await F.deleteDoc(F.doc(window.fbDb,'posts',pid,'comments',cid));
    await F.updateDoc(F.doc(window.fbDb,'posts',pid),{nCom:F.increment(-1)}).catch(function(){});
    const p=socPost(pid); if(p)p.nCom=Math.max(0,(p.nCom||1)-1);
    const n=document.getElementById('sf-nc-'+pid); if(n&&p)n.textContent=p.nCom||'';
    const box=document.getElementById('sf-com-'+pid); if(box){delete box.dataset.ok}
    sfComs(pid);
  }catch(e){jdAlerte({titre:'Suppression impossible',texte:e.message,type:'err'})}
}
function sfAller(pid){
  spFermer(true); soc.onglet='fil'; sf.filtre='tous'; sf.tag=''; renderCommu();
  const el=document.getElementById('sf-p-'+pid);
  if(el){el.classList.add('cm-in');CM.vus[pid]=1;el.scrollIntoView({block:'start',behavior:cmCalme()?'auto':'smooth'});el.classList.remove('cm-eclaire');void el.offsetWidth;el.classList.add('cm-eclaire')}
}
function sfAgrandir(pid){if(socImgCache[pid])socAgrandir(pid)}
function socAgrandir(pid){
  if(!socImgCache[pid])return;
  const lb=document.getElementById('soc-lb'); if(!lb)return;
  lb.querySelector('img').src=socImgCache[pid];
  if(!lb.querySelector('.cm-lb-x'))lb.insertAdjacentHTML('beforeend','<button type="button" class="cm-lb-x" aria-label="Fermer l’image">'+cmI('croix')+'</button>');
  lb.setAttribute('role','dialog');lb.setAttribute('aria-label','Image agrandie');
  lb.classList.add('on','cm-lb');
}
/* ── La visionneuse de stories ── */
function sfStoryOuvrir(i){
  if(!sf.stories[i])return;
  cmMenusFermer();
  sfSt.u=i; sfSt.s=0;
  const el=sfCalque('sf-story'); el.className='cm-sv on'; el.setAttribute('data-casse','non');
  el.setAttribute('role','dialog'); el.setAttribute('aria-modal','true'); el.setAttribute('aria-label','Story');
  CM.storyRetour=document.activeElement;
  document.removeEventListener('keydown',sfStoryTouche);
  document.addEventListener('keydown',sfStoryTouche);
  document.documentElement.classList.add('sf-bloque');
  sfStoryRendre();
}
function sfStoryRendre(){
  const st=sf.stories[sfSt.u]; if(!st){sfStoryFermer();return}
  const s=st.slides[sfSt.s], el=document.getElementById('sf-story'); if(!el)return;
  if(!st.moi){sf.vus[st.uid]=st.iso;try{localStorage.setItem('sf-vus',JSON.stringify(sf.vus))}catch(_){}}
  sfSt.ecoule=0; sfSt.der=performance.now(); sfSt.pause=false;
  const up=s.net>=0, mq=!!s.masque, cls=mq?'masque':up?'hausse':'baisse';
  el.innerHTML='<div class="cm-sv-fond" onclick="sfStoryFermer()"></div>'
    +'<button type="button" class="cm-sv-nav g" onclick="sfStoryPrec()" aria-label="Précédent"'+(sfSt.u===0&&sfSt.s===0?' disabled':'')+'>'+cmI('gauche')+'</button>'
    +'<div class="cm-sv-cadre '+cls+'" data-montant="seance" tabindex="-1">'
      +'<div class="cm-sv-barres">'+st.slides.map(function(_,k){return '<span><i style="width:'+(k<sfSt.s?100:0)+'%"'+(k===sfSt.s?' id="sf-st-i"':'')+'></i></span>'}).join('')+'</div>'
      +'<div class="cm-sv-h">'+cmAv(st.uid,st.pseudo,'s',false)+'<b>'+esc(st.moi?'Ta séance':st.pseudo)+'</b><span>'+esc(sfJourCourt(st.iso))+'</span>'
        +'<button type="button" class="cm-rond cm-sv-x" onclick="sfStoryFermer()" aria-label="Fermer">'+cmI('croix')+'</button></div>'
      +'<div class="cm-sv-zone" id="sf-st-zone">'
        +'<div class="cm-sv-corps cm-anim">'
          +'<div class="cm-sv-k"><b>'+esc(s.titre)+'</b>'+(s.cpt&&s.cpt.length?'<em>'+esc(s.cpt.join(' · '))+'</em>':'')+'</div>'
          +(mq?'<div class="cm-sv-net cm-sv-masque">Séance terminée</div>'
              +'<div class="cm-sv-sous">'+(s.n?cmPl(s.n,'trade')+' · '+sfDuree(s.d1-s.d0)+' · ':'')+'<span class="cm-sv-cache">'+cmI('cadenas')+'résultats masqués</span></div>'
            :'<div class="cm-sv-net cm-net '+(up?'pos':'neg')+'" data-n="'+s.net+'">'+tvSigne(s.net)+'</div>'
              +'<div class="cm-sv-sous">'+(s.n?cmPl(s.n,'trade')+' · '+(s.win==null?'':s.win+' % de réussite · ')+sfDuree(s.d1-s.d0):'P&L de la journée')+'</div>'
              +sfCourbe(s.pts,s.mk,{h:170}))
          +(s.n?'<div class="cm-axe"><span>'+sfHM(s.d0)+'</span><span>'+sfHM(s.d1)+'</span></div>':'')
          +((s.tr&&s.tr.length)?'<div class="cm-sv-tr">'+s.tr.map(function(t,k){
              return '<div style="--k:'+k+'"><span>'+esc(t[0])+'</span><em class="'+(t[1]==='S'?'s':'l')+'">'+(t[1]==='S'?'Short':'Long')+'</em>'+(mq?'':'<b class="'+tvCls(t[2])+'">'+tvSigne(t[2])+'</b>')+'</div>';
            }).join('')+'</div>':'')
        +'</div>'
      +'</div>'
      +(st.moi?'<button type="button" class="cm-btn cm-dore cm-sv-go" onclick="sfComposer(true)">'+cmI('courbe')+'Publier cette séance</button>'
        :'<button type="button" class="cm-btn cm-sv-go" onclick="sfStoryFermer();sfProfil(\''+esc(st.uid)+'\')">Voir le profil</button>')
    +'</div>'
    +'<button type="button" class="cm-sv-nav d" onclick="sfStorySuiv()" aria-label="Suivant">'+cmI('droite')+'</button>';
  const z=document.getElementById('sf-st-zone');
  z.addEventListener('pointerdown',function(e){sfSt.appui=performance.now();sfSt.y0=e.clientY;sfSt.pause=true});
  z.addEventListener('pointerup',function(e){
    const t=performance.now()-sfSt.appui; sfSt.pause=false; sfSt.der=performance.now();
    if(e.clientY-sfSt.y0>90){sfStoryFermer();return}
    if(t<220){const r=z.getBoundingClientRect();if(e.clientX-r.left<r.width*.33)sfStoryPrec();else sfStorySuiv()}
  });
  z.addEventListener('pointercancel',function(){sfSt.pause=false;sfSt.der=performance.now()});
  requestAnimationFrame(function(){
    const c=el.querySelector('.cm-sv-corps'); if(c)c.classList.add('cm-vu');
    el.querySelectorAll('.cm-net[data-n]').forEach(sfCompter);
    const c2=el.querySelector('.cm-sv-cadre'); if(c2&&!el.contains(document.activeElement))c2.focus({preventScroll:true});
  });
  cancelAnimationFrame(sfSt.raf);
  sfSt.raf=requestAnimationFrame(sfStoryTic);
}
function sfStoryTic(t){
  const el=document.getElementById('sf-story'); if(!el||!el.classList.contains('on'))return;
  if(!sfSt.pause&&!document.hidden)sfSt.ecoule+=t-sfSt.der;
  sfSt.der=t;
  const i=document.getElementById('sf-st-i');
  if(i)i.style.width=Math.min(100,sfSt.ecoule/sfSt.dur*100)+'%';
  if(sfSt.ecoule>=sfSt.dur){sfStorySuiv();return}
  sfSt.raf=requestAnimationFrame(sfStoryTic);
}
function sfStoryTouche(e){
  if(e.key==='Escape'){e.stopPropagation();sfStoryFermer()}
  else if(e.key==='ArrowRight')sfStorySuiv();
  else if(e.key==='ArrowLeft')sfStoryPrec();
  else if(e.key===' '&&!(e.target&&e.target.closest&&e.target.closest('button'))){e.preventDefault();sfSt.pause=!sfSt.pause;sfSt.der=performance.now()}
}
function sfStoryFermer(){
  const el=document.getElementById('sf-story');
  if(el&&el.classList.contains('on')){
    el.classList.remove('on'); cancelAnimationFrame(sfSt.raf);
    document.documentElement.classList.remove('sf-bloque');
    document.removeEventListener('keydown',sfStoryTouche);
    // Les anneaux vus passent au gris.
    if(currentView==='commu'&&soc.onglet==='fil'){const h=document.querySelector('.cm-stories');if(h){sfConstruireStories();h.outerHTML=sfStoriesHTML()}}
    const r=CM.storyRetour; CM.storyRetour=null; if(r&&r.isConnected&&r.focus)r.focus({preventScroll:true});
  }
}
/* ── Rechercher un trader : pseudo, ville, style ── */
function sfChercher(q){
  const box=document.getElementById('sf-res'); if(!box)return;
  const inp=document.getElementById('sf-q');
  if(!soc.public&&!sf.charge){box.innerHTML='<div class="cm-res-vide">Chargement des traders…</div>';box.classList.add('on');if(inp)inp.setAttribute('aria-expanded','true');sfCharger();return}
  sfIndexer();
  const n=sfNorm(q), moi=sfMoi(), su=socProfil().suivis||[];
  const uids=Object.keys(sf.noms).filter(function(u){return u!==moi&&sf.noms[u]&&sf.noms[u]!=='Privé'});
  var l=uids.map(function(u){
    const pu=(soc.public||[]).find(function(x){return x.uid===u})||{}, priv=sfPrive(u);
    const nom=sfNorm(sf.noms[u]);
    const extra=priv?'':sfNorm([pu.ville||''].concat(pu.tags||[]).join(' '));
    var sc=0;
    if(!n)sc=su.indexOf(u)>=0?2:1;
    else if(nom.indexOf(n)===0)sc=4;
    else if(nom.indexOf(n)>=0)sc=3;
    else if(extra.indexOf(n)>=0)sc=2;
    return {u:u,sc:sc,pu:pu,priv:priv};
  }).filter(function(x){return x.sc>0});
  l.sort(function(a,b){return b.sc-a.sc||sf.noms[a.u].localeCompare(sf.noms[b.u])});
  l=l.slice(0,8); sfQ.l=l; sfQ.i=0;
  box.innerHTML=(l.length?(!n?'<div class="cm-res-t">'+(su.length?'Tes abonnements et suggestions':'Suggestions')+'</div>':'')
    +l.map(function(x,i){
      const e=sfEtatSuivi(x.u), sous=x.priv?'Profil privé':[x.pu.ville,(x.pu.tags||[]).slice(0,2).join(' · ')].filter(Boolean).join(' · ');
      return '<div class="cm-res-l'+(i===0?' on':'')+'" id="cm-res-'+i+'" role="option" aria-selected="'+(i===0)+'" onmousedown="event.preventDefault()" onclick="sfChercherOuvrir(\''+esc(x.u)+'\')">'
        +cmAv(x.u,sf.noms[x.u],'s',false)
        +'<span class="cm-res-tx"><b>'+esc(sf.noms[x.u])+(x.priv?'<i class="cm-res-cad">'+cmI('cadenas')+'</i>':'')+'</b>'+(sous?'<em>'+esc(sous)+'</em>':'')+'</span>'
        +'<button type="button" class="cm-suivre'+(e.on?' on':'')+'" onclick="event.stopPropagation();sfSuivre(\''+esc(x.u)+'\').then(function(){sfChercher(document.getElementById(\'sf-q\').value)})">'+e.l+'</button>'
        +'</div>';
    }).join('')
    :'<div class="cm-res-vide">Aucun trader ne correspond à « '+esc(q)+' ».</div>');
  box.classList.add('on');
  if(inp){inp.setAttribute('aria-expanded','true');inp.setAttribute('aria-activedescendant',l.length?'cm-res-0':'')}
}
function sfChercherFermer(){
  const b=document.getElementById('sf-res'); if(b)b.classList.remove('on');
  const i=document.getElementById('sf-q'); if(i){i.setAttribute('aria-expanded','false');i.removeAttribute('aria-activedescendant')}
}
function sfChercherTouche(e){
  const box=document.getElementById('sf-res'); if(!box)return;
  const ls=box.querySelectorAll('.cm-res-l');
  if(e.key==='Escape'){sfChercherFermer();e.target.blur();return}
  if(!ls.length)return;
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
    e.preventDefault();
    sfQ.i=(sfQ.i+(e.key==='ArrowDown'?1:-1)+ls.length)%ls.length;
    ls.forEach(function(l,k){l.classList.toggle('on',k===sfQ.i);l.setAttribute('aria-selected',k===sfQ.i)});
    e.target.setAttribute('aria-activedescendant','cm-res-'+sfQ.i);
    ls[sfQ.i].scrollIntoView({block:'nearest'});
  }else if(e.key==='Enter'){e.preventDefault();const x=sfQ.l[sfQ.i];if(x)sfChercherOuvrir(x.u)}
}

/* ═══ LES PROFILS ════════════════════════════════════════════════════ */
function svBouclier(uid,nom,cls){
  return '<span class="cm-bl '+(cls||'')+'"><span class="cm-bl-in">'+cmAv(uid,nom,'',false)+'</span></span>';
}
/* Le bandeau : six tuiles, ses séances publiées (courbe, net publié) et ses
   graphiques ; les cases vides prennent la teinte de sa couverture. */
function svMosaiqueHTML(P,C){
  const m=[];
  P.posts.forEach(function(p){
    if(m.length>=6)return;
    if(p.img)m.push({img:p.id,p:p});
    const s=sfPayload(p); if(s&&s.pts&&s.pts.length>1&&m.length<6)m.push({s:s,p:p});
  });
  var h='';
  for(var i=0;i<6;i++){
    const x=m[i];
    if(!x)h+='<div class="cm-pf-m vide" style="--k:'+i+'" aria-hidden="true"><i></i></div>';
    else if(x.img)h+='<button type="button" class="cm-pf-m img" style="--k:'+i+'" onclick="sfAller(\''+esc(x.p.id)+'\')" aria-label="Voir ce graphique dans le fil"><img data-pid="'+esc(x.img)+'" alt=""/></button>';
    else h+='<button type="button" class="cm-pf-m s '+(x.s.net>=0?'hausse':'baisse')+'" style="--k:'+i+'" onclick="sfAller(\''+esc(x.p.id)+'\')" data-montant="seance" aria-label="'+esc(x.s.titre)+', voir dans le fil">'
      +'<span class="cm-pf-m-t">'+esc(sfJourCourt(x.s.iso))+'</span><b class="'+tvCls(x.s.net)+'">'+cmCourt(x.s.net)+'</b>'+sfCourbe(x.s.pts,null,{h:90})+'</button>';
  }
  return '<div class="cm-pf-mos" style="--hc:'+C[0]+';--sc:'+C[1]+'%">'+h+'</div>';
}
/* Les 4 dernières semaines : une pastille par jour tradé, verte ou rouge,
   plus grande quand la journée a pesé ; anneau blanc les jours de payout. */
function svCal4HTML(jours){
  const auj=new Date(todayISO()+'T00:00:00');
  const lun=new Date(auj); lun.setDate(auj.getDate()-((auj.getDay()+6)%7)-21);
  const abs=Object.keys(jours).map(function(i){return Math.abs(jours[i].pnl||0)}).filter(Boolean).sort(function(a,b){return a-b});
  const taille=function(v){if(!abs.length)return 14;const k=abs.findIndex(function(x){return x>=v});const r=(k<0?abs.length:k)/abs.length;return r<.3?10:r<.6?13:r<.85?16:19};
  var nv=0,nr=0;
  var h='<div class="cm-c4-j" aria-hidden="true">'+['L','M','M','J','V','S','D'].map(function(l){return '<span>'+l+'</span>'}).join('')+'</div>';
  for(var w=0;w<4;w++){
    h+='<div class="cm-c4-l">';
    for(var d=0;d<7;d++){
      const x=new Date(lun); x.setDate(lun.getDate()+w*7+d);
      const iso=spIso(x), j=jours[iso]||{}, lib=x.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});
      if(j.pnl>0)nv++; else if(j.pnl<0)nr++;
      if(x>auj){h+='<span class="fut"></span>';continue}
      h+='<span class="'+(iso===todayISO()?'auj':'')+'" data-tip="'+esc((iso===todayISO()?'Aujourd’hui':lib)+(j.pnl?(j.pnl>0?' · jour vert':' · jour rouge'):' · pas de séance')+(j.pay>0?' · payout':''))+'">'
        +(j.pnl?'<i class="'+(j.pnl>0?'g':'r')+(j.pay>0?' pay':'')+'" style="--t:'+taille(Math.abs(j.pnl))+'px;--n:'+(w*7+d)+'"></i>':'<i class="o"></i>')+'</span>';
    }
    h+='</div>';
  }
  return '<div class="cm-c4" role="img" aria-label="Les 4 dernières semaines : '+cmPl(nv,'jour vert','jours verts')+', '+cmPl(nr,'jour rouge','jours rouges')+'">'+h+'</div>';
}
/* L'histogramme de l'année : séances, jours verts ou payouts (comptés). */
function svHistoHTML(jours){
  const mode=sf.svMode||'seances', gran=sf.svGran||'sem';
  const auj=new Date(todayISO()+'T00:00:00'), seaux=[];
  if(gran==='sem'){
    const lun=new Date(auj); lun.setDate(auj.getDate()-((auj.getDay()+6)%7));
    for(var w=51;w>=0;w--){const a=new Date(lun);a.setDate(lun.getDate()-w*7);const b=new Date(a);b.setDate(a.getDate()+6);seaux.push({de:spIso(a),a:spIso(b),d:a})}
  }else{
    for(var m=11;m>=0;m--){const a=new Date(auj.getFullYear(),auj.getMonth()-m,1),b=new Date(a.getFullYear(),a.getMonth()+1,0);seaux.push({de:spIso(a),a:spIso(b),d:a})}
  }
  seaux.forEach(function(s){
    var v=0;
    Object.keys(jours).forEach(function(i){
      if(i<s.de||i>s.a)return;const j=jours[i];
      if(mode==='seances'&&j.pnl)v++; else if(mode==='verts'&&j.pnl>0)v++; else if(mode==='payouts'&&j.pay>0)v++;
    });
    s.v=v;
  });
  const mx=Math.max.apply(null,seaux.map(function(s){return s.v}).concat([mode==='payouts'?2:4]));
  const pas=Math.max(1,Math.ceil(mx/4)), haut=pas*4;
  const lib={seances:'séance',verts:'jour vert',payouts:'payout'}[mode], libs={seances:'séances',verts:'jours verts',payouts:'payouts'}[mode];
  var axe=''; for(var k=4;k>=0;k--)axe+='<span>'+(k*pas)+'</span>';
  var mois='', der=-1;
  seaux.forEach(function(s,i){if(s.d.getMonth()!==der){der=s.d.getMonth();mois+='<span style="left:'+((i+.5)/seaux.length*100).toFixed(2)+'%">'+s.d.toLocaleDateString('fr-FR',{month:'short'}).replace('.','')+(s.d.getMonth()===0?' '+String(s.d.getFullYear()).slice(2):'')+'</span>'}});
  const tot=seaux.reduce(function(a,s){return a+s.v},0);
  const b=function(v,l,cle){const on=(cle==='m'?mode:gran)===v;return '<button type="button" role="tab" aria-selected="'+on+'" class="'+(on?'on':'')+'" onclick="sf.'+(cle==='m'?'svMode':'svGran')+'=\''+v+'\';renderCommu()">'+l+'</button>'};
  return '<div class="cm-histo">'
    +'<div class="cm-histo-ctl"><div class="cm-rail mini" data-pil="hm" role="tablist" aria-label="Ce que comptent les barres"><i class="cm-pil" aria-hidden="true"></i>'+b('seances','Séances','m')+b('verts','Jours verts','m')+b('payouts','Payouts','m')+'</div>'
      +'<div class="cm-rail mini" data-pil="hg" role="tablist" aria-label="Le pas"><i class="cm-pil" aria-hidden="true"></i>'+b('sem','Semaines','g')+b('mois','Mois','g')+'</div>'
      +'<span class="cm-histo-tot"><b>'+tot+'</b> '+(tot>1?libs:lib)+' sur 12 mois</span></div>'
    +'<div class="cm-histo-g" data-carre role="img" aria-label="'+esc(tot+' '+(tot>1?libs:lib)+' sur les 12 derniers mois')+'"><div class="cm-histo-y" aria-hidden="true">'+axe+'</div><div class="cm-histo-b '+mode+'">'
      +'<div class="cm-histo-grille" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>'
      +seaux.map(function(s,i){
        return '<div data-tip="'+esc((gran==='sem'?'Semaine du ':'')+s.d.toLocaleDateString('fr-FR',gran==='sem'?{day:'numeric',month:'long'}:{month:'long',year:'numeric'})+' · '+s.v+' '+(s.v>1?libs:lib))+'">'
          +'<i class="'+(i===seaux.length-1?'der':'')+(s.v?'':' zero')+'" style="height:'+(s.v/haut*100).toFixed(1)+'%;--k:'+i+'"></i></div>';
      }).join('')
    +'</div></div>'
    +'<div class="cm-histo-x" aria-hidden="true">'+mois+'</div>'
  +'</div>';
}
/* Une activité du profil : un post, façon carte Strava. */
function svActiviteHTML(p,P){
  const s=sfPayload(p), txt=sfTexte(p), likes=sfLikes(p).length, aime=sfLikes(p).indexOf(sfMoi())>=0;
  const source=s&&s.n?'Import Tradovate':'Saisie manuelle', pid=esc(p.id);
  const k=function(l,v,c){return '<div><span>'+l+'</span><b'+(c?' class="'+c+'"':'')+'>'+v+'</b></div>'};
  var h='<article class="cm-pa cm-plaque">'
    +'<header class="cm-pa-h">'+svBouclier(P.uid,P.nom,'xs')+'<div><b>'+esc(P.nom)+'</b><span>'+esc(svDateLongue(p.cree))+(s?' · '+source+(s.cpt&&s.cpt.length?' · '+esc(s.cpt[0]):''):'')+'</span></div></header>'
    +'<h4 class="cm-pa-t" role="link" tabindex="0" onclick="sfAller(\''+pid+'\')" onkeydown="cmEntree(event)">'+(s?'<span class="cm-pa-ic">'+cmI('courbe')+'</span>':'')+esc(s?s.titre:(txt.split('\n')[0].slice(0,80)||'Post'))+'</h4>'
    +(txt&&(s||txt.length>80)?'<p class="cm-pa-p">'+sfTexteHTML(txt)+'</p>':'')
    +(s?'<div class="cm-kpis cm-pa-k'+(s.prs&&s.prs.length?'':' sans-r')+'" data-montant="seance">'+k('Net',tvSigne(s.net),tvCls(s.net))+k('Trades',s.n||'—')+k('Réussite',s.win==null?'—':s.win+' %')+k('Durée',sfDuree(s.d1-s.d0))
      +(s.prs&&s.prs.length?'<div class="cm-pa-r"><span>Records</span><b>'+cmI('trophee')+s.prs.length+'</b></div>':'')+'</div>':'')
    +(s&&s.n?'<div class="cm-pa-seg" data-montant="seance">'+(s.best!=null?'Meilleur trade <b class="'+tvCls(s.best)+'">'+tvSigne(s.best)+'</b> · ':'')+'Ouverture '+sfHM(s.d0)+' · Clôture '+sfHM(s.d1)+'</div>':'')
    +((s&&s.prs&&s.prs.length)?'<div class="cm-pa-pr">'+cmI('trophee')+'<span>'+esc(P.nom)+' signe « '+esc(s.prs[0])+' »</span></div>':'');
  const media=[];
  if(s&&s.pts&&s.pts.length>1)media.push('<div class="cm-pa-cv '+(s.net>=0?'hausse':'baisse')+' cm-anim">'+sfCourbe(s.pts,s.mk,{h:220})+'</div>');
  if(p.img)media.push('<div class="cm-pa-img"><img data-pid="'+pid+'" alt="Graphique" onclick="sfAgrandir(\''+pid+'\')"/></div>');
  if(media.length)h+='<div class="cm-pa-m n'+media.length+'">'+media.join('')+'</div>';
  return h+'<footer class="cm-pa-f"><span>'+cmPl(likes,'respect')+(p.nCom?' · '+cmPl(p.nCom,'commentaire'):'')+'</span>'
      +'<button type="button" class="cm-act-b cm-respect'+(aime?' on':'')+'" onclick="sfAimer(\''+pid+'\').then(renderCommu)" aria-pressed="'+aime+'" aria-label="Respect">'+cmI('coeur')+'</button>'
      +'<button type="button" class="cm-act-b" onclick="sfAller(\''+pid+'\')" aria-label="Commenter dans le fil">'+cmI('bulle')+'</button></footer>'
    +'</article>';
}
/* Les exploits récents : des records, des payouts (comptés), des séries. */
function svExploits(P,st){
  const l=[];
  P.posts.forEach(function(p){const s=sfPayload(p);(s&&s.prs||[]).forEach(function(r){l.push({t:p.cree,ic:'trophee',txt:'<b>'+esc(r)+'</b> sur <a role="link" tabindex="0" onclick="sfAller(\''+esc(p.id)+'\')" onkeydown="cmEntree(event)">'+esc(s.titre)+'</a>'})})});
  Object.keys(P.jours).forEach(function(i){if(P.jours[i].pay>0)l.push({t:new Date(i+'T12:00:00').getTime(),q:sfJourCourt(i),ic:'payout',txt:'<b>Payout encaissé</b>'})});
  if(st.serie>=3)l.push({t:Date.now()-60e3,ic:'flamme',txt:'<b>Série verte de '+st.serie+' jours</b> en cours'});
  return l.sort(function(a,b){return b.t-a.t}).slice(0,5);
}
function cmTropheeHTML(t,i,court){
  return '<div class="cm-tr'+(t.ok?' ok':'')+'" style="--k:'+i+'">'
    +'<span class="cm-tr-m">'+cmI('trophee')+'</span>'
    +'<b>'+esc(t.nom)+'</b><small>'+(t.ok?'Débloqué':esc(t.but))+'</small>'
    +(t.ok?'<em class="cm-tr-ok">'+cmI('check')+(court?'':'Gagné')+'</em>':'<span class="cm-tr-p" role="img" aria-label="'+Math.min(t.v,t.max)+' sur '+t.max+'"><i style="width:'+Math.min(100,Math.round(t.v/t.max*100))+'%"></i></span><em class="cm-tr-n">'+Math.min(t.v,t.max)+' / '+t.max+'</em>')
  +'</div>';
}
function spTropheesHTML(L){return '<div class="cm-tro tout">'+L.map(function(t,i){return cmTropheeHTML(t,i)}).join('')+'</div>'}
function spTuilesHTML(posts){
  if(!posts.length)return '<p class="cm-vide-l">Aucun post pour l’instant.</p>';
  return '<div class="cm-tuiles">'+posts.map(function(p){
    const s=sfPayload(p), n=sfLikes(p).length;
    return '<button type="button" class="cm-tuile '+(s?(s.net>=0?'hausse':'baisse'):p.img?'img':'texte')+'" onclick="sfAller(\''+esc(p.id)+'\')"'+(s?' data-montant="seance"':'')+'>'
      +(s?'<span class="cm-tuile-d">'+esc(sfJourCourt(s.iso))+'</span><b class="'+tvCls(s.net)+'">'+tvSigne(s.net)+'</b>'+sfCourbe(s.pts,null,{h:70})
        :(p.img?'<img data-pid="'+esc(p.id)+'" alt=""/>':'<p>'+esc(sfTexte(p).slice(0,140))+'</p>'))
      +'<em class="cm-tuile-n">'+cmI('coeur')+n+'<span>'+cmI('bulle')+(p.nCom||0)+'</span></em>'
      +'</button>';
  }).join('')+'</div>';
}
/* ── Un profil privé, vu par les autres : le nom, et c'est tout ── */
function svPriveHTML(uid){
  const nom=sf.noms[uid]||'Trader', e=sfEtatSuivi(uid), pu=spPublic(uid)||{};
  const dem=e.l==='Demande envoyée';
  return '<div class="cm-pf cm-pf-verrou" data-casse="non">'
    +'<button type="button" class="cm-retour" onclick="sfProfilRetour()">'+cmI('gauche')+'Retour</button>'
    +'<section class="cm-pf-hero cm-plaque cm-id" style="--c:'+CM_TON.profil+'">'
      +'<div class="cm-pf-mos verrou" style="--hc:250;--sc:30%">'+[0,1,2,3,4,5].map(function(i){return '<div class="cm-pf-m vide" style="--k:'+i+'" aria-hidden="true"><i></i></div>'}).join('')+'</div>'
      +'<div class="cm-pf-id"><span class="cm-pf-bl">'+svBouclier(uid,nom,'xl')+'</span>'
        +'<div class="cm-pf-qui"><h2>'+esc(nom)+'</h2><div class="cm-pf-lis"><span class="cm-pf-li">'+cmI('cadenas')+'Profil privé</span></div></div></div>'
    +'</section>'
    +'<section class="cm-pf-prive cm-plaque">'
      +'<span class="cm-pf-cad">'+cmI('cadenas')+'</span>'
      +'<b>Ce compte est privé</b>'
      +'<p>'+(dem?'Ta demande est envoyée. Tu verras ses séances, ses statistiques et ses posts dès qu’il l’aura acceptée.'
        :'Abonne-toi pour voir ses séances, ses statistiques et ses posts.')+'</p>'
      +'<div class="cm-pf-prive-k"><div><b>'+spAbonnes(uid).length+'</b><span>abonnés</span></div><div><b>'+(pu.suivis||[]).length+'</b><span>abonnements</span></div></div>'
      +'<button type="button" class="cm-btn c cm-pf-suivre'+(e.on?' on':'')+'" style="--c:'+CM_TON.profil+'" onclick="sfSuivre(\''+esc(uid)+'\')">'+(e.on?'':cmI('suivre'))+(e.l==='Suivre'?'Demander à suivre':e.l)+'</button>'
    +'</section></div>';
}
/* ── La page ── */
function spPageHTML(){
  sfIndexer(); sfConstruireStories();
  const uid=sf.profil||sfMoi(), moi=sfMoi();
  if(sfPrive(uid))return svPriveHTML(uid);
  const P=spDonnees(uid), st=spStats(P.jours);
  const abonnes=spAbonnes(uid), e=sfEtatSuivi(uid);
  const story=sf.stories.find(function(x){return x.uid===uid}), iSt=story?sf.stories.indexOf(story):-1;
  const C=CM_COUV[(P.couv|0)%CM_COUV.length], troph=spTrophees(st,P), nbOk=troph.filter(function(t){return t.ok}).length;
  const de=svIsoDec(todayISO(),-27);
  const quatre=Object.keys(P.jours).filter(function(i){return i>=de&&i<=todayISO()&&P.jours[i].pnl}).length;
  const tab=sf.svTab||'apercu', verifie=svVerifie(uid);
  const respects=P.posts.reduce(function(s,p){return s+sfLikes(p).length},0);
  const prive=P.moi&&socProfil().prive;
  const ong=function(v,l,n){return '<button type="button" role="tab" aria-selected="'+(tab===v)+'" class="'+(tab===v?'on':'')+'" onclick="sf.svTab=\''+v+'\';renderCommu()">'+l+(n!=null?'<em>'+n+'</em>':'')+'</button>'};
  var corps='';
  if(tab==='trophees')corps='<section class="cm-plaque cm-sec"><h3 class="cm-h3">'+cmI('trophee')+'Vitrine de trophées <span>'+nbOk+' sur '+troph.length+'</span></h3>'+spTropheesHTML(troph)+'</section>';
  else if(tab==='posts')corps='<section class="cm-plaque cm-sec"><h3 class="cm-h3">'+cmI('fil')+'Posts <span>'+P.posts.length+'</span></h3>'+spTuilesHTML(P.posts)+'</section>';
  else if(tab==='abonnements'){
    const ligne=function(u,abonne){const n=sf.noms[u]||'Trader', x=sfEtatSuivi(u);
      return '<div class="cm-u">'+svBouclier(u,n,'sm')+cmNomLien(u,n)
        +(P.moi&&abonne===true&&socProfil().prive?'<button type="button" class="cm-btn mini" onclick="sfRetirerAbonne(\''+esc(u)+'\')">Retirer</button>':'')
        +(u!==moi?'<button type="button" class="cm-suivre cm-mg'+(x.on?' on':'')+'" onclick="sfSuivre(\''+esc(u)+'\')">'+x.l+'</button>':'')+'</div>'};
    const dem=P.moi?sfDemandes():[];
    corps=(dem.length?'<section class="cm-plaque cm-id cm-sec cm-dem" style="--c:'+CM_TON.profil+'"><h3 class="cm-h3">'+cmI('suivre')+'Demandes d’abonnement <span>'+dem.length+'</span></h3><div class="cm-dem-l">'+dem.map(function(u){
        const n=sf.noms[u]||'Trader';
        return '<div class="cm-u">'+svBouclier(u,n,'sm')+cmNomLien(u,n)
          +'<button type="button" class="cm-btn mini c" style="--c:'+CM_TON.profil+'" onclick="sfRepondre(\''+esc(u)+'\',true)">Accepter</button>'
          +'<button type="button" class="cm-btn mini" onclick="sfRepondre(\''+esc(u)+'\',false)">Refuser</button></div>';
      }).join('')+'</div></section>':'')
      +'<div class="cm-abos"><section class="cm-plaque cm-sec"><h3 class="cm-h3">Abonnements <span>'+P.suivis.length+'</span></h3>'+(P.suivis.length?P.suivis.map(function(u){return ligne(u,false)}).join(''):'<p class="cm-vide-l">Aucun abonnement.</p>')+'</section>'
      +'<section class="cm-plaque cm-sec"><h3 class="cm-h3">Abonnés <span>'+abonnes.length+'</span></h3>'+(abonnes.length?abonnes.map(function(u){return ligne(u,true)}).join(''):'<p class="cm-vide-l">Personne pour l’instant.</p>')+'</section></div>';
  }else if(tab==='records'){
    const ss=P.posts.map(sfPayload).filter(Boolean);
    const meilleure=ss.length?ss.reduce(function(a,b){return b.net>a.net?b:a}):null;
    const precis=ss.filter(function(s){return s.n>=3}).sort(function(a,b){return b.win-a.win})[0];
    const parSem={},parMois={};
    Object.keys(P.jours).forEach(function(i){
      if(P.jours[i].pnl){const d=new Date(i+'T00:00:00');d.setDate(d.getDate()-((d.getDay()+6)%7));parSem[spIso(d)]=(parSem[spIso(d)]||0)+1}
      if(P.jours[i].pay>0)parMois[i.slice(0,7)]=(parMois[i.slice(0,7)]||0)+1;
    });
    const sem=Object.keys(parSem).sort(function(a,b){return parSem[b]-parSem[a]})[0], mo=Object.keys(parMois).sort(function(a,b){return parMois[b]-parMois[a]})[0];
    const r=function(ic,l,v,q,m){return '<div class="cm-rec-l"'+(m?' data-montant="'+m+'"':'')+'><span class="cm-rec-i">'+cmI(ic)+'</span><span class="cm-rec-n">'+l+'</span><b>'+v+'</b><em>'+(q||'')+'</em></div>'};
    corps='<section class="cm-plaque cm-sec"><h3 class="cm-h3">'+cmI('etincelle')+'Records personnels</h3><div class="cm-rec">'
      +r('courbe','Meilleure séance publiée',meilleure?'<span class="'+tvCls(meilleure.net)+'">'+tvSigne(meilleure.net)+'</span>':'—',meilleure?esc(sfJourCourt(meilleure.iso)):'',meilleure?'seance':'')
      +r('check','Meilleure précision (3 trades et +)',precis?precis.win+' %':'—',precis?esc(sfJourCourt(precis.iso))+' · '+cmPl(precis.n,'trade'):'')
      +r('flamme','Plus longue série verte',cmPl(st.meilleure,'jour'),'')
      +r('calendrier','Semaine la plus active',sem?cmPl(parSem[sem],'séance'):'—',sem?'semaine du '+new Date(sem+'T00:00:00').toLocaleDateString('fr-FR',{day:'numeric',month:'long'}):'')
      +r('payout','Mois aux payouts',mo?cmPl(parMois[mo],'payout'):'—',mo?new Date(mo+'-01T00:00:00').toLocaleDateString('fr-FR',{month:'long',year:'numeric'}):'')
      +r('trophee','Payouts encaissés',String(st.pays),'')
      +'</div></section>';
  }else{
    const ex=svExploits(P,st), imgs=P.posts.filter(function(p){return p.img}).slice(0,8);
    const lun=new Date(todayISO()+'T00:00:00'); lun.setDate(lun.getDate()-((lun.getDay()+6)%7));
    const dim=new Date(lun); dim.setDate(lun.getDate()+6);
    const WS=cmSemaine(P.jours), ns=WS.nb, nv=WS.nv;
    const nt=svTrades(uid,spIso(lun)).length;
    const ordre=troph.slice().sort(function(a,b){return (b.ok-a.ok)||(b.v/b.max-a.v/a.max)}).slice(0,5);
    const fmt=function(x){return x.toLocaleDateString('fr-FR',{day:'numeric',month:'short'}).replace('.','')};
    corps='<section class="cm-plaque cm-sec"><h3 class="cm-h3">'+cmI('trophee')+'Trophées <span>'+nbOk+' sur '+troph.length+'</span><button type="button" class="cm-lien" onclick="sf.svTab=\'trophees\';renderCommu()">Tout voir</button></h3>'
        +'<div class="cm-tro">'+ordre.map(function(t,i){return cmTropheeHTML(t,i,true)}).join('')+'</div></section>'
      +'<div class="cm-pf-duo">'
        +'<section class="cm-plaque cm-sec"><h3 class="cm-h3">'+cmI('etincelle')+'Exploits</h3>'
          +(ex.length?'<ul class="cm-ex">'+ex.map(function(x,i){return '<li style="--k:'+i+'"><span class="cm-ex-i">'+cmI(x.ic)+'</span><span class="cm-ex-t">'+x.txt+' <em>'+esc(x.q||sfTemps(x.t))+'</em></span></li>'}).join('')+'</ul>'
            :'<p class="cm-vide-l">Pas encore d’exploit : ils arrivent avec les payouts, les séries et les records.</p>')+'</section>'
        +'<section class="cm-plaque cm-sec cm-semaine"><h3 class="cm-h3">'+cmI('calendrier')+'Cette semaine <span>'+esc(fmt(lun))+' – '+esc(fmt(dim))+'</span></h3>'
          +'<div class="cm-sem-k"><div><b>'+ns+'</b><span>séance'+(ns>1?'s':'')+'</span></div><div><b>'+nt+'</b><span>trade'+(nt>1?'s':'')+'</span></div><div><b class="'+(nv?'pos':'')+'">'+nv+'</b><span>jour'+(nv>1?'s':'')+' vert'+(nv>1?'s':'')+'</span></div></div>'
          +cmBarresHTML(WS,64)
          +(imgs.length?'<div class="cm-photos-b"><span class="cm-photos-t">'+cmI('image')+(uid===moi?'Tes graphiques':'Ses graphiques')+' <em>'+imgs.length+'</em></span><div class="cm-photos">'+imgs.map(function(p){return '<button type="button" onclick="sfAller(\''+esc(p.id)+'\')" aria-label="Voir ce graphique dans le fil"><img data-pid="'+esc(p.id)+'" alt=""/></button>'}).join('')+'</div></div>':'')
        +'</section>'
      +'</div>'
      +'<section class="cm-plaque cm-sec"><h3 class="cm-h3">'+cmI('histo')+'L’année de trading</h3>'+svHistoHTML(P.jours)+'</section>'
      +'<h3 class="cm-h3 cm-flux-t">'+cmI('fil')+'Activités <span>'+P.posts.length+'</span></h3>'
      +'<div class="cm-flux">'+(P.posts.length?P.posts.map(function(p){return svActiviteHTML(p,P)}).join(''):'<p class="cm-vide-l cm-plaque">Aucune activité partagée pour l’instant.</p>')+'</div>';
  }
  /* La colonne de droite */
  var aside='';
  if(P.firmes.length)aside+='<section class="cm-plaque cm-sec"><h3 class="cm-h3">'+cmI('firme')+'Prop firms</h3><div class="cm-clubs">'+P.firmes.map(function(f){
    const col=window.jdFirmeCouleur?window.jdFirmeCouleur(f):'#888', sig=window.jdFirmeSigle?window.jdFirmeSigle(f):f.slice(0,2).toUpperCase();
    const L=fLogo(f);
    return '<span data-tip="'+esc(f)+'" style="--fc:'+esc(col)+'"'+(L?' class="logo"':'')+'>'+(L||'<i>'+esc(sig)+'</i>')+'</span>';
  }).join('')+'</div></section>';
  if(!P.moi){
    const M=spDonnees(moi), sM=spStats(M.jours);
    const q=function(D){const de2=svIsoDec(todayISO(),-27), l=Object.keys(D.jours).filter(function(i){return i>=de2&&D.jours[i].pnl});
      const v=l.filter(function(i){return D.jours[i].pnl>0}).length;
      return {s:Math.round(l.length/4*10)/10,v:l.length?Math.round(v/l.length*100):null,t:Math.round(svTrades(D.uid,de2).length/4*10)/10}};
    const a=q(P), b=q(M);
    const ans=[];[P.jours,M.jours].forEach(function(J){Object.keys(J).forEach(function(i){const y=i.slice(0,4);if(ans.indexOf(y)<0)ans.push(y)})});
    ans.sort().reverse();
    const y=sf.svAn&&ans.indexOf(sf.svAn)>=0?sf.svAn:(ans[0]||todayISO().slice(0,4));
    const parAn=function(J){var s=0,p=0;Object.keys(J).forEach(function(i){if(i.slice(0,4)!==y)return;if(J[i].pnl)s++;if(J[i].pay>0)p++});return {s:s,p:p}};
    const ya=parAn(P.jours), yb=parAn(M.jours);
    const f=function(v){return v==null?'—':String(v).replace('.',',')};
    const l=function(t,x,z,suf){const nx=Number(x),nz=Number(z),g=x!=null&&z!=null&&nx!==nz;
      return '<tr><td>'+t+'</td><td class="'+(g&&nx>nz?'mieux':'')+'">'+f(x)+(x!=null&&suf?suf:'')+'</td><td class="'+(g&&nz>nx?'mieux':'')+'">'+f(z)+(z!=null&&suf?suf:'')+'</td></tr>'};
    aside+='<section class="cm-plaque cm-sec cm-cmp-s"><h3 class="cm-h3">'+cmI('balance')+'Côte à côte</h3><table class="cm-cmp">'
      +'<thead><tr><th></th><th>'+svBouclier(uid,P.nom,'xs')+'<span>'+esc(P.nom)+'</span></th><th>'+svBouclier(moi,M.nom,'xs')+'<span>Toi</span></th></tr></thead><tbody>'
      +'<tr class="h"><td colspan="3">4 dernières semaines</td></tr>'
      +l('Séances par semaine',a.s,b.s)+l('Trades par semaine',a.t,b.t)+l('Jours verts',a.v,b.v,' %')
      +'<tr class="h"><td colspan="3">Records</td></tr>'
      +l('Meilleure série verte',st.meilleure,sM.meilleure)+l('Payouts encaissés',st.pays,sM.pays)+l('Séances sur 400 jours',st.seances,sM.seances)
      +'<tr class="h an"><td colspan="3"><div class="cm-ans" role="radiogroup" aria-label="Année">'+(ans.length?ans:[y]).slice(0,4).map(function(x){return '<button type="button" role="radio" aria-checked="'+(x===y)+'" class="'+(x===y?'on':'')+'" onclick="sf.svAn=\''+x+'\';renderCommu()">'+x+'</button>'}).join('')+'</div></td></tr>'
      +l('Séances',ya.s,yb.s)+l('Payouts',ya.p,yb.p)
      +'</tbody></table></section>';
  }
  const lignes=(prive?'<span class="cm-pf-li prive">'+cmI('cadenas')+'Profil privé <em>· visible par tes abonnés acceptés</em></span>':'')
    +(verifie?'<span class="cm-pf-li">'+cmI('verifie','ok')+'Trader vérifié <em>· trades importés</em></span>':'')
    +(P.ville?'<span class="cm-pf-li">'+cmI('pin')+esc(P.ville)+'</span>':'')
    +(P.depuis?'<span class="cm-pf-li">'+cmI('calendrier')+'Trade depuis '+esc(new Date(P.depuis+'T00:00:00').toLocaleDateString('fr-FR',{month:'long',year:'numeric'}))+'</span>':'');
  return '<div class="cm-pf" data-casse="non">'
    +(uid!==moi?'<button type="button" class="cm-retour" onclick="sfProfilRetour()">'+cmI('gauche')+'Retour</button>':'')
    +'<section class="cm-pf-hero cm-plaque cm-id" style="--c:'+CM_TON.profil+'" aria-label="Profil de '+esc(P.nom)+'">'
      +svMosaiqueHTML(P,C)
      +'<div class="cm-pf-id">'
        +'<span class="cm-pf-bl'+(story?' story':'')+'"'+(story?' role="button" tabindex="0" onclick="sfStoryOuvrir('+iSt+')" onkeydown="cmEntree(event)" aria-label="Voir sa dernière séance" data-tip="Voir sa dernière séance"':'')+'>'+svBouclier(uid,P.nom,'xl')
          +(verifie?'<span class="cm-pf-ok" data-tip="Trader vérifié : trades importés">'+cmI('verifie')+'</span>':'')+'</span>'
        +'<div class="cm-pf-qui"><h2>'+esc(P.nom)+(st.serie>=2?'<span class="cm-serie" data-tip="'+st.serie+' séances vertes d’affilée">'+cmI('flamme')+st.serie+'</span>':'')+'</h2>'
          +(lignes?'<div class="cm-pf-lis">'+lignes+'</div>':'')
          +(P.bio?'<p class="cm-pf-bio">'+sfTexteHTML(P.bio)+'</p>':(P.moi?'<p class="cm-pf-bio vide">Ajoute une bio dans « Modifier le profil ».</p>':''))
          +(P.tags.length?'<div class="cm-pf-tags">'+P.tags.map(function(t){return '<span>'+esc(t)+'</span>'}).join('')+'</div>':'')
        +'</div>'
        +'<div class="cm-pf-act">'+(P.moi?'<button type="button" class="cm-btn cm-pf-edit" onclick="spEditer()">'+cmI('crayon')+'Modifier le profil</button>'
            :'<button type="button" class="cm-btn c cm-pf-suivre'+(e.on?' on':'')+'" style="--c:'+CM_TON.profil+'" onclick="sfSuivre(\''+esc(uid)+'\')">'+(e.on?cmI('check'):cmI('suivre'))+e.l+'</button>')
          +'<button type="button" class="cm-rond" onclick="spPartager(\''+esc(uid)+'\')" aria-label="Partager le profil" data-tip="Partager le profil">'+cmI('partage')+'</button></div>'
      +'</div>'
      +'<div class="cm-pf-bas">'
        +'<div class="cm-pf-soc">'
          +'<button type="button" onclick="sf.svTab=\'posts\';renderCommu()"><b>'+P.posts.length+'</b><span>post'+(P.posts.length>1?'s':'')+'</span></button>'
          +'<button type="button" onclick="sf.svTab=\'abonnements\';renderCommu()"><b>'+abonnes.length+'</b><span>abonné'+(abonnes.length>1?'s':'')+'</span></button>'
          +'<button type="button" onclick="sf.svTab=\'abonnements\';renderCommu()"><b>'+P.suivis.length+'</b><span>abonnement'+(P.suivis.length>1?'s':'')+'</span></button>'
          +'<div><b>'+respects+'</b><span>respect'+(respects>1?'s':'')+'</span></div>'
        +'</div>'
        +'<div class="cm-pf-4s"><div class="cm-pf-4s-n"><span>4 dernières semaines</span><b>'+quatre+'</b><em>séance'+(quatre>1?'s':'')+'</em></div>'+svCal4HTML(P.jours)+'</div>'
      +'</div>'
    +'</section>'
    +'<nav class="cm-rail cm-pf-tabs" data-pil="pf" role="tablist" aria-label="Le profil"><i class="cm-pil" aria-hidden="true"></i>'
      +ong('apercu','Aperçu')+ong('trophees','Trophées',nbOk+'/'+troph.length)+ong('abonnements','Abonnements')+ong('records','Records')+ong('posts','Posts',P.posts.length)+'</nav>'
    +'<div class="cm-pf-cols'+(aside?'':' seul')+'"><div class="cm-pf-main">'+corps+'</div>'+(aside?'<aside class="cm-pf-aside" aria-label="Ses prop firms et la comparaison">'+aside+'</aside>':'')+'</div>'
  +'</div>';
}
function spRendre(host){
  const cle=(sf.profil||sfMoi())+'|'+(sf.svTab||'apercu');
  const neuf=CM.pfCle!==cle; CM.pfCle=cle;
  host.innerHTML=spPageHTML();
  const r=host.querySelector('.cm-pf');
  if(r&&neuf&&!cmCalme()){r.classList.add('cm-entre');setTimeout(function(){r.classList.remove('cm-entre')},1600)}
  socImages();
  sfAnimer(host);
  cmPils(host);
}
/* ── Les feuilles : modifier le profil, abonnés ── */
function cmCalqueOuvrir(html,label){
  const el=sfCalque('sf-prof'); el.className='cm-ov on'; el.setAttribute('data-casse','non');
  CM.feuilleRetour=CM.feuilleRetour||document.activeElement;
  el.innerHTML=html;
  document.documentElement.classList.add('sf-bloque');
  document.removeEventListener('keydown',spEchap); document.addEventListener('keydown',spEchap);
  requestAnimationFrame(function(){const f=el.querySelector('.cm-sheet');if(f)f.focus({preventScroll:true})});
  return el;
}
function spListe(uid,quoi){
  const P=spDonnees(uid), l=quoi==='abonnes'?spAbonnes(uid):P.suivis;
  const moi=sfMoi();
  CM.ed=null;
  cmCalqueOuvrir('<div class="cm-ov-fond" onclick="spFermer()"></div>'
    +'<div class="cm-sheet cm-sheet-l" role="dialog" aria-modal="true" aria-labelledby="cm-sh-t" tabindex="-1">'
      +'<header class="cm-sheet-h"><h3 id="cm-sh-t">'+(quoi==='abonnes'?'Abonnés':'Abonnements')+' · '+esc(P.nom)+'</h3><button type="button" class="cm-rond" onclick="spFermer()" aria-label="Fermer" data-focus>'+cmI('croix')+'</button></header>'
      +'<div class="cm-sheet-b">'+(l.length?l.map(function(u){
        const n=sf.noms[u]||'Trader', x=sfEtatSuivi(u);
        return '<div class="cm-ligne">'+cmAv(u,n,'s',false)+'<b class="cm-nom" role="link" tabindex="0" onclick="spFermer(true);sfProfil(\''+esc(u)+'\')" onkeydown="cmEntree(event)">'+esc(n)+'</b>'
          +(u!==moi?'<button type="button" class="cm-suivre'+(x.on?' on':'')+'" onclick="sfSuivre(\''+esc(u)+'\').then(function(){spListe(\''+esc(uid)+'\',\''+quoi+'\')})">'+x.l+'</button>':'')+'</div>';
      }).join(''):'<p class="cm-vide-l">'+(quoi==='abonnes'?'Personne pour l’instant.':'Aucun abonnement.')+'</p>')+'</div>'
    +'</div>');
}
function spEchap(e){if(e.key==='Escape'){e.stopPropagation();cmSheetQuitter()}}
/* Fermer sans perdre une modification par mégarde : on demande d'abord. */
async function cmSheetQuitter(){
  if(CM.ed&&cmSheetEtat()!==CM.ed){
    if(!await jdConfirmer({titre:'Abandonner tes modifications ?',texte:'Ta bio, ton style ou tes réglages de confidentialité ne seront pas enregistrés.',ok:'Abandonner',annuler:'Continuer',danger:true}))return;
  }
  spFermer(true);
}
function spFermer(force){
  if(force!==true&&CM.ed&&document.getElementById('sf-prof')&&document.getElementById('sf-prof').classList.contains('on')&&cmSheetEtat()!==CM.ed){cmSheetQuitter();return}
  const el=document.getElementById('sf-prof'); if(el){el.classList.remove('on')}
  document.documentElement.classList.remove('sf-bloque');
  document.removeEventListener('keydown',spEchap);
  CM.ed=null;
  const r=CM.feuilleRetour; CM.feuilleRetour=null; if(r&&r.isConnected&&r.focus)try{r.focus({preventScroll:true})}catch(_){}
}
function cmSheetEtat(){
  const g=function(id){const e=document.getElementById(id);return e?(e.type==='checkbox'?e.checked:e.value):''};
  return JSON.stringify([g('sp-ville'),g('sp-bio'),g('sp-prive'),g('sp-cmp'),
    [].map.call(document.querySelectorAll('.cm-e-tags button.on'),function(b){return b.textContent}),
    (document.querySelector('.cm-e-couv button.on')||{dataset:{}}).dataset.i,(document.querySelector('.cm-e-seg button.on')||{dataset:{}}).dataset.v]);
}
function cmSheetSale(){const b=document.getElementById('cm-bio-n'),t=document.getElementById('sp-bio');if(b&&t)b.textContent=t.value.length+' / 160'}
function cmTagBasculer(b){
  if(!b.classList.contains('on')&&document.querySelectorAll('.cm-e-tags button.on').length>=8){sfToast('8 styles au plus');return}
  b.classList.toggle('on');b.setAttribute('aria-pressed',b.classList.contains('on'));
}
function cmCouv(b){b.parentNode.querySelectorAll('button').forEach(function(x){x.classList.toggle('on',x===b);x.setAttribute('aria-checked',x===b)})}
/* Modifier mon profil : photo, ville, bio, style, couverture, confidentialité. */
function spEditer(){
  const S=socProfil(), P=spDonnees(sfMoi()), R=socReglagesPartage(S), B=CM.brouillon; CM.brouillon=null;
  const v=function(k,d){return B&&B[k]!=null?B[k]:d};
  const tags=v('tags',S.tags||[]), couv=v('couv',S.couv|0);
  cmCalqueOuvrir('<div class="cm-ov-fond" onclick="cmSheetQuitter()"></div>'
    +'<div class="cm-sheet sp-edit" role="dialog" aria-modal="true" aria-labelledby="cm-sh-t" tabindex="-1">'
      +'<header class="cm-sheet-h"><h3 id="cm-sh-t">Modifier le profil</h3><button type="button" class="cm-rond" onclick="cmSheetQuitter()" aria-label="Fermer">'+cmI('croix')+'</button></header>'
      +'<div class="cm-sheet-b">'
        +'<div class="cm-e-photo">'+svBouclier(sfMoi(),P.nom,'lg')
          +'<div><b>Ta photo</b><span>Sur tes posts, tes stories et ton blason.</span>'
          +'<input type="file" id="sp-file" accept="image/*" hidden onchange="spPhoto(this.files[0]);this.value=\'\'"/>'
          +'<button type="button" class="cm-btn mini" onclick="document.getElementById(\'sp-file\').click()" data-focus>'+cmI('photo')+'Changer la photo</button></div></div>'
        +'<label class="cm-champ"><span>Ville</span><input id="sp-ville" maxlength="40" value="'+esc(v('ville',S.ville||''))+'" placeholder="Paris, France" autocomplete="off"/></label>'
        +'<label class="cm-champ"><span>Bio <em id="cm-bio-n">'+String(v('bio',S.bio||'')).length+' / 160</em></span><textarea id="sp-bio" maxlength="160" rows="3" oninput="cmSheetSale()" placeholder="Scalper NQ, 3 comptes Apex, objectif : 10 payouts en 2026.">'+esc(v('bio',S.bio||''))+'</textarea></label>'
        +'<div class="cm-champ"><span>Ton style <em>8 au plus</em></span><div class="cm-e-tags">'+SP_TAGS.map(function(t){const on=tags.indexOf(t)>=0;
          return '<button type="button" class="'+(on?'on':'')+'" aria-pressed="'+on+'" onclick="cmTagBasculer(this)">'+esc(t)+'</button>';
        }).join('')+'</div></div>'
        +'<div class="cm-champ"><span>Couverture</span><div class="cm-e-couv" role="radiogroup" aria-label="Couverture">'+CM_COUV.map(function(c,i){
          return '<button type="button" role="radio" aria-checked="'+((couv|0)===i)+'" class="'+((couv|0)===i?'on':'')+'" style="--hc:'+c[0]+';--sc:'+c[1]+'%" onclick="cmCouv(this)" data-i="'+i+'" aria-label="'+c[2]+'" data-tip="'+c[2]+'"></button>';
        }).join('')+'</div></div>'
        +'<h4 class="cm-e-conf">'+cmI('cadenas')+'Confidentialité</h4>'
        +cmSwitch('sp-prive',v('prive',!!S.prive),'Profil privé','Seuls les abonnés que tu acceptes voient tes séances, tes stats, tes posts et tes stories. Tu sors du classement et de « Comparer les séances ».')
        +cmSwitch('sp-cmp',v('cmp',R.cmp),'Apparaître dans « Comparer les séances »','Tes trades (heures, prix, résultats) à côté de ceux des autres. Même tes abonnés ne t’y voient pas si tu désactives.')
        +'<div class="cm-champ cm-e-story"><span>Ma story <em>Ta dernière séance dans les stories de la communauté</em></span>'+cmSegHTML(null,v('story',R.story),[['res','Avec mes résultats'],['masque','Sans les montants'],['non','Pas de story']],'cm-e-seg')+'</div>'
        +'<p class="cm-e-note">Pseudo, nom et coordonnées se changent dans <a role="link" tabindex="0" onclick="spFermer(true);openSettings()" onkeydown="cmEntree(event)">Mon profil</a>. Ton e-mail et ton téléphone ne sont jamais montrés.</p>'
      +'</div>'
      +'<footer class="cm-sheet-pied"><button type="button" class="cm-btn" onclick="cmSheetQuitter()">Annuler</button><button type="button" class="cm-btn cm-dore" onclick="spEnregistrer()">'+cmI('check')+'Enregistrer</button></footer>'
    +'</div>');
  CM.ed=B?'':cmSheetEtat();
}
/* Changer la photo ferme la feuille le temps de la recadrer : ce qui était
   saisi revient avec elle (profilPhotoEnregistrer rouvre spEditer). */
function spPhoto(f){
  const g=function(id){const e=document.getElementById(id);return e?(e.type==='checkbox'?e.checked:e.value):null};
  CM.brouillon={ville:g('sp-ville'),bio:g('sp-bio'),prive:g('sp-prive'),cmp:g('sp-cmp'),
    tags:[].map.call(document.querySelectorAll('.cm-e-tags button.on'),function(b){return b.textContent}),
    couv:+((document.querySelector('.cm-e-couv button.on')||{dataset:{i:0}}).dataset.i)||0,
    story:(document.querySelector('.cm-e-seg button.on')||{dataset:{}}).dataset.v||null};
  sf.photoEnCours=true;
  profilPhotoChoisie(f);
}
async function spEnregistrer(){
  const d=getUserData(); if(!d)return;
  const bio=String((document.getElementById('sp-bio')||{}).value||'').trim().slice(0,160);
  const ville=String((document.getElementById('sp-ville')||{}).value||'').trim().slice(0,40);
  const tags=[].slice.call(document.querySelectorAll('.cm-e-tags button.on')).map(function(b){return b.textContent}).slice(0,8);
  const c=document.querySelector('.cm-e-couv button.on');
  const pr=document.getElementById('sp-prive'), cm=document.getElementById('sp-cmp'), st=document.querySelector('.cm-e-seg button.on');
  d.social=Object.assign({pseudo:'',visible:false},d.social,{bio:bio,ville:ville,tags:tags,couv:c?+c.dataset.i:0,prive:!!(pr&&pr.checked),
    cmp:cm?cm.checked:socReglagesPartage(d.social).cmp,story:st?st.dataset.v:socReglagesPartage(d.social).story});
  delete d.social.partage;
  await saveUserData(d);
  spFermer(true);
  socPublier().catch(function(){});
  renderCommu();
  sfToast('Profil mis à jour');
}

/* ═══ LES GESTES COMMUNS ═════════════════════════════════════════════ */
(function(){
  // Les rubriques au clavier : flèches, Début, Fin (le focus suit, Entrée choisit).
  document.addEventListener('keydown',function(e){
    const t=e.target;
    if(e.key==='Escape'){
      if(document.querySelector('.cm-menu.on')){cmMenusFermer();return}
      const lb=document.getElementById('soc-lb'); if(lb&&lb.classList.contains('on')){lb.classList.remove('on');return}
    }
    if(!t||!t.closest)return;
    const rail=t.closest('.cm-rail[role=tablist]'); if(!rail||!/^(ArrowLeft|ArrowRight|Home|End)$/.test(e.key))return;
    const l=[].slice.call(rail.querySelectorAll(':scope>button')), i=l.indexOf(t); if(i<0)return;
    e.preventDefault();
    const j=e.key==='Home'?0:e.key==='End'?l.length-1:(i+(e.key==='ArrowRight'?1:-1)+l.length)%l.length;
    l[j].focus();
  });
  document.addEventListener('mousedown',function(e){if(!e.target.closest||!e.target.closest('.cm-menu'))cmMenusFermer()});
  // Le halo du pupitre suit la souris.
  document.addEventListener('pointermove',function(e){
    const s=e.target&&e.target.closest&&e.target.closest('#cm-seuil'); if(!s)return;
    const r=s.getBoundingClientRect();
    s.style.setProperty('--mx',((e.clientX-r.left)/r.width).toFixed(3));s.style.setProperty('--my',((e.clientY-r.top)/r.height).toFixed(3));
  },{passive:true});
  var rt=0;
  window.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){if(currentView==='commu'){cmPil(document.getElementById('cm-tabs'),'tabs');cmPils(document.getElementById('soc-host'))}},120)});
})();
