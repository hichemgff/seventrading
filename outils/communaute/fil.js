/* ══════════════════════════════════════════════════════════════════════
   LA COMMUNAUTÉ — le socle, le Fil et les profils (outils/communaute/)
   Ce module redéfinit les fonctions de rendu de la Communauté d'index.html
   (une déclaration plus tardive remplace la globale) : les données, les
   documents Firestore et leurs replis (socPublier, sfPublier : republier
   sans le champ refusé) ne changent pas. Classes préfixées cm-.
     Le socle    : le pupitre « En direct » (cmPouls : ce qui se passe
                   aujourd'hui, en nombres et en couleurs, jamais un montant),
                   les cinq rubriques en sélecteur segmenté d'Apple (Le Fil,
                   Explorer, Classement, Comparer, Mon profil), la recherche,
                   ta présence, les signalements.
     Le Fil      : stories, compositeur (publier.js), les sections Tout ·
                   Séances · Payouts · Analyses et leur raccourci, les
                   publications façon Instagram, le rail.
     Les profils : façon Instagram (18 octobre 2026) — la photo ronde, les
                   publications, abonnés et abonnements en chiffres, les
                   records en bulles, le mur (Aperçu), les trophées ; aucun
                   montant tiré du trading hors de ce que le trader publie
                   lui-même (une séance, un payout).
   Ce qu'on publie (catégories, graphique, certificats, carrousel, notes,
   repartages) vit dans publier.js ; Explorer dans explorer.js.
   Au style d'Apple (13 octobre 2026) : plus de couleur d'identité par
   rubrique (l'azur, le magenta, la lavande et le violet d'autrefois) ; le
   vert et le rouge pour les seuls résultats, l'or pour l'action principale.
   Styles : socle.css et fil.css. Tests : sfeed, svtest, svabo, svprive,
   sfreg, socprive, commu et cminsta.mjs.
   ══════════════════════════════════════════════════════════════════════ */
var CM={pil:{},vus:{},compte:true,sig:'',lu:0,posts:null,charge:false,pl:[],pi:0,pt:null,pp:false,obs:null,obsA:null,ed:null,brouillon:null,ap:{},obsAp:null,secR:null,compoOuvert:false};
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
/* Le filtre du Fil tel qu'on le lit : « #nasdaq », ou un $cashtag en capitales (« $NQ », marche.js). */
function cmTagLib(t){t=String(t||'');return t.charAt(0)==='$'?'$'+t.slice(1).toUpperCase():'#'+t}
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
/* Les cinq rubriques (Le Fil, Explorer, Classement, Comparer, Mon profil) : index.html ne pose que la piste. */
function cmTabsBoutons(){
  // Au téléphone, cinq colonnes : un libellé court se montre, le long reste lu par un lecteur d'écran.
  const tab=function(t,l,i,c){return '<button type="button" role="tab" data-t="'+t+'" onclick="'
    +(t==='profil'?'sfProfil(sfMoi())':'socOnglet(\''+t+'\')')+'">'+cmI(i)+'<span class="cm-tab-l">'+l+'</span><span class="cm-tab-c" aria-hidden="true">'+c+'</span>'
    +(t==='profil'||t==='pass'?'<em class="cm-tab-n" hidden></em>':'')+'</button>'};
  // Le Minotor Pass (pass.js ; « Le Pass » jusqu'au 7 novembre 2026, son nom court reste « Pass ») : la saison, les tâches, les
  // quêtes, l'Oracle de Delphes, le Codex, les coffres, la Néo-Agora, le trésor, les succès.
  return tab('fil','Le Fil','fil','Fil')+tab('explorer','Explorer','explorer','Explorer')+tab('pass','Minotor Pass','etincelle','Pass')+tab('classement','Classement','classement','Podium')
    +tab('comparer','Comparer <i class="cm-long">les séances</i>','comparer','Comparer')+tab('profil','Mon profil','profil','Profil');
}
function cmMonter(){
  if(document.getElementById('cm-seuil')){
    const nav=document.getElementById('cm-tabs');
    if(nav&&!nav.querySelector('button[data-t]'))nav.insertAdjacentHTML('beforeend',cmTabsBoutons());
    return;
  }
  const v=document.getElementById('view-commu'); if(!v)return;
  v.innerHTML='<div class="container"><div class="cm" id="cm">'
    +'<section class="cm-seuil" id="cm-seuil" data-casse="non" aria-label="La communauté en direct">'
      +'<div class="cm-s-fond" aria-hidden="true"><b class="cm-s-mot" id="cm-s-mot"></b></div>'
      +'<div class="cm-s-haut"><div class="cm-s-titre"><div class="cm-s-sur"><span class="cm-s-live"><i></i>En direct</span><span id="cm-s-heure"></span></div>'
        +'<h1>Communauté</h1><p class="cm-s-phrase" id="cm-s-phrase"></p></div>'
        +'<div class="cm-q sf-cherche" role="search">'+cmI('loupe')
          +'<input id="sf-q" type="search" autocomplete="off" placeholder="Rechercher un trader" aria-label="Rechercher un trader" aria-controls="sf-res"'
          +' oninput="sfChercher(this.value)" onfocus="sfChercher(this.value)" onkeydown="sfChercherTouche(event)"/>'
          +'<div id="sf-res" class="cm-res" role="listbox" aria-label="Traders"></div></div></div>'
      +'<div class="cm-s-instr" id="cm-s-instr" data-carre></div>'
      +'<div class="cm-s-bas"><nav class="cm-tabs cm-rail" id="cm-tabs" role="tablist" aria-label="Rubriques de la communauté"><i class="cm-pil" aria-hidden="true"></i>'
        +cmTabsBoutons()+'</nav><div class="cm-pouls" id="cm-pouls"></div></div>'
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
      if(i>=lun){D.nPay+=Number(J[i].pn)||1;D.payeurs[u.uid]=1}
      D.ev.push({k:'pay'+u.uid+i,uid:u.uid,nom:nom,txt:'a encaissé un payout certifié',quand:sfJourCourt(i),t:i===auj?(Number(u.maj)||now-36e5):Date.parse(i+'T18:00:00'),go:"sfProfil('"+esc(u.uid)+"')",ic:'payout'});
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
  if(moi)Object.keys(MJ).forEach(function(i){if(i>=lun&&i<=auj&&Number(MJ[i].pay)>0){D.nPay+=Number(MJ[i].pn)||1;D.payeurs[moi]=1}});
  else if(moi&&typeof sfTradesMoi==='function'&&sfTradesMoi(auj).length)D.act[moi]=1;
  (posts||[]).forEach(function(p){
    if(!p||sfPrive(p.uid))return;
    const s=sfPayload(p);
    if(cmIso(p.cree)===auj){D.nPosts++;if(s||cmEnv(p).g)D.nSeances++}
    if(p.uid!==moi&&now-Number(p.cree||0)<48*36e5)
      D.ev.push({k:'p'+p.id,uid:p.uid,nom:p.pseudo||sf.noms[p.uid]||'Trader',txt:cmPoulsTxt(p,s),quand:sfTemps(p.cree),t:Number(p.cree)||0,go:"sfAller('"+esc(p.id)+"')",ic:cmPoulsIc(p,s)});
  });
  Object.keys(D.sens).forEach(function(u){if(D.sens[u]>0)D.verts++;else D.rouges++});
  D.nA=Object.keys(D.act).length;
  D.av=Object.keys(D.act).sort(function(a,b){return (a===moi)-(b===moi)||String(sf.noms[a]||'').localeCompare(String(sf.noms[b]||''))})
    .slice(0,5).map(function(u){return {uid:u,nom:sf.noms[u]||'Trader',s:D.sens[u]||0}});
  const vus={};
  D.ev=D.ev.sort(function(a,b){return b.t-a.t}).filter(function(e){if(vus[e.k])return false;vus[e.k]=1;return true}).slice(0,8);
  return D;
}
/* Ce que le pouls dit d'une publication. */
function cmPoulsTxt(p,s){
  var E=cmEnv(p);
  if(E.rp)return 'a repartagé une publication';
  if(E.bil)return 'a partagé son bilan du mois';
  if(E.pay)return 'a partagé un payout';
  if(E.chal)return 'a validé un challenge';
  if(s||E.g)return typeof cmVerifiee==='function'&&(cmVerifiee(E.g)||cmVerifiee(s))?'a publié une séance vérifiée':'a publié sa séance';
  if(E.ev)return 'a commenté une actu macro';
  return p.img?'a publié '+(cmNi(p)>1?'des images':'une image'):'a publié une analyse';
}
function cmPoulsIc(p,s){var E=cmEnv(p);return E.rp?'repartage':E.pay||E.bil?'payout':E.chal?'check':E.g?'bougies':s?'courbe':E.ev?'globe':p.img?'image':'bulle'}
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
/* Les instruments du jour : quatre grands chiffres posés sur une ligne (le chiffre, puis ce qu'il compte, puis sa
   précision), jamais un montant ; le vert et le rouge pleins seulement pour le moral. */
function cmSeuilInstrHTML(D){
  const n=function(v,c){return D.pret?'<b class="cm-nb'+(c?' '+c:'')+'" data-v="'+v+'">'+v+'</b>':'<b class="cm-nb vide">—</b>'};
  const tot=D.verts+D.rouges, pv=tot?Math.round(D.verts/tot*100):0;
  const pile=D.av.length?'<span class="cm-pile">'+D.av.map(function(a){
      return '<span class="cm-pile-a" data-tip="'+esc(a.nom)+(a.s>0?' · dans le vert':a.s<0?' · dans le rouge':'')+'">'+cmAv(a.uid,a.nom,'xs',false)+'</span>'}).join('')
    +(D.nA>D.av.length?'<em class="cm-pile-n">+'+(D.nA-D.av.length)+'</em>':'')+'</span>':'';
  const sous=function(t){return '<em class="cm-in-s">'+(t||'')+'</em>'};
  return '<div class="cm-in"><div class="cm-in-v">'+n(D.nA)+'</div><span class="cm-in-l">Ont tradé aujourd’hui</span>'
      +(pile||sous(D.pret?'la séance se prépare':''))+'</div>'
    +'<div class="cm-in cm-in-moral"><div class="cm-in-v cm-moral-v">'
      +(D.pret&&tot?'<span class="cm-mv">'+n(D.verts,D.verts?'pos':'')+'<em>dans le vert</em></span><span class="cm-mv">'+n(D.rouges,D.rouges?'neg':'')+'<em>dans le rouge</em></span>'
        :'<b class="cm-nb vide">—</b>')+'</div>'
      +'<span class="cm-in-l">Le moral du jour</span>'
      +(D.pret&&tot?'<div class="cm-moral" role="img" aria-label="'+D.verts+' dans le vert, '+D.rouges+' dans le rouge"><i class="v" style="width:'+pv+'%"></i><i class="r" style="width:'+(100-pv)+'%"></i></div>'
        :sous(D.pret?'Pas encore de séance close':''))+'</div>'
    +'<div class="cm-in"><div class="cm-in-v">'+n(D.nPosts)+'</div><span class="cm-in-l">Posts aujourd’hui</span>'+sous(D.pret?(D.nSeances?'dont '+cmPl(D.nSeances,'séance'):'aucune séance publiée'):'')+'</div>'
    +'<div class="cm-in"><div class="cm-in-v">'+n(D.nPay)+'</div><span class="cm-in-l">Payouts certifiés cette semaine</span>'+sous(D.pret?(D.nPay?cmPl(Object.keys(D.payeurs).length,'trader'):'le premier attend'):'')+'</div>';
}
function cmSeuilMaj(){
  const D=cmPouls();
  const sig=JSON.stringify([D.pret,D.nA,D.verts,D.rouges,D.nPosts,D.nSeances,D.nPay,D.av.map(function(a){return a.uid+a.s}),D.ev.map(function(e){return e.k+e.quand}),todayISO()]);
  if(D.pret&&!CM.lu)CM.lu=Date.now();
  // La ligne du jour : « lundi 19 octobre · lu à 14:32 » (en petites capitales, après « En direct »).
  const h=document.getElementById('cm-s-heure');
  if(h){const d=new Date(CM.lu||Date.now());h.textContent=d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',timeZone:'Europe/Paris'})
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
  // Une seule ligne : la photo, la phrase, l'heure ; elle laisse la place à la suivante en fondu.
  const box=document.getElementById('cm-pouls'), e=CM.pl[CM.pi]; if(!box||!e)return;
  box.innerHTML='<button type="button" class="cm-pouls-e'+(anim?' entre':'')+'" onclick="'+e.go+'">'+cmAv(e.uid,e.nom,'xs',false)
      +'<span class="cm-pouls-t"><b>'+esc(e.nom)+'</b> '+esc(e.txt)+'</span><em>'+esc(e.quand)+'</em></button>'
    +(CM.pl.length>1?'<span class="cm-pouls-pts" aria-hidden="true">'+CM.pl.map(function(_,i){return '<i class="'+(i===CM.pi?'on':'')+'"></i>'}).join('')+'</span>':'');
}
/* Les rubriques : la choisie, la pastille des demandes d'abonnement. */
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
  if(cm)cm.dataset.onglet=soc.onglet;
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
  }else if(o==='explorer'){
    setHTML('soc-signal','');
    if(soc.posts===null&&!soc.erreur)sfCharger();
    exRendre(h2);
  }else if(o==='profil'){
    setHTML('soc-signal','');
    if(soc.posts===null&&!soc.erreur)sfCharger();
    spRendre(h2);
  }else if(o==='messages'){
    // Les messages privés (messages.js) : la boîte et la conversation ; les noms et les photos viennent des profils publics.
    setHTML('soc-signal','');
    if(soc.public===null&&!soc.erreur)socChargerPublic();
    if(typeof cmmRendre==='function')cmmRendre(h2);
  }else if(o==='pass'){
    // Le Pass (pass.js) : les profils publics servent au défi du mois et à ta place de la semaine.
    setHTML('soc-signal','');
    if(soc.public===null&&!soc.erreur)socChargerPublic();
    if(typeof psRendre==='function')psRendre(h2);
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
  const puce=function(t,on,cls){return '<em class="cm-pres-p'+(cls?' '+cls:'')+(on==null?'':on?' on':' off')+'">'+(on==null?'':cmI(on?'check':'croix'))+t+'</em>'};
  // Dépliée : la plaque devient une liste des Réglages d'iOS (une ligne par réglage : la tuile grise au symbole blanc,
  // le libellé, le contrôle à droite) ; repliée, ton avatar, « Ta présence » et tes puces sur une ligne.
  const moi=typeof sfMoi==='function'?sfMoi():(currentUser&&currentUser.uid);
  const av=moi&&typeof sfAvatar==='function'?sfAvatar(moi,P.pseudo||'?','cm-pres-av',false):cmI('profil');
  const li=function(ic,corps,cls){return '<div class="cm-pres-li'+(cls?' '+cls:'')+'"><span class="cm-pres-tu" aria-hidden="true">'+cmI(ic)+'</span>'+corps+'</div>'};
  return '<section class="cm-pres'+(pv?' prive':'')+(ouv?' ouvert':'')+'" data-casse="non" aria-labelledby="cm-pres-t">'
    +(pv?'<div class="soc-prive-b cm-prive-b" role="status"><span class="cm-prive-i">'+cmI('cadenas')+'</span>'
      +'<span class="cm-prive-t"><b>Ton profil est privé</b>Tant qu’il l’est, tu n’apparais ni dans le classement ni dans « Comparer les séances », même avec ces choix activés : seuls tes abonnés acceptés voient tes séances. Tes choix ci-dessous s’appliqueront dès qu’il sera public.</span>'
      +'<button type="button" class="soc-prive-go cm-btn" onclick="socPasserPublic()">'+cmI('ouvert')+'Passer en public</button></div>':'')
    +'<div class="cm-pres-h"><span class="cm-pres-i">'+av+'</span><div class="cm-pres-t"><b id="cm-pres-t">Ta présence</b><span class="cm-pres-sous">Ce que la communauté voit de toi ici</span></div></div>'
    +'<div class="cm-pres-puces">'+puce(esc(P.pseudo||'—'),null,'nom')+puce('Classement',!!P.visible&&!pv)+puce('Comparer',!!R.cmp&&!pv)+puce('Story '+(STO[R.story]||'—'))+'</div>'
    +'<div class="cm-pres-act">'
      +'<button type="button" class="cm-btn cm-pres-regler" aria-expanded="false" aria-controls="cm-pres-l" onclick="cmPresBascule(true)">'+cmI('crayon')+'Régler</button>'
      +(P.pseudo?'<button type="button" class="cm-btn cm-pres-replier" aria-label="Replier" data-tip="Replier" onclick="cmPresBascule(false)">'+cmI('haut')+'</button>':'')
      +'<button type="button" class="cm-btn cm-dore cm-pres-ok" onclick="socEnregistrerProfil()">'+cmI('check')+'Enregistrer</button></div>'
    +'<div class="cm-pres-l" id="cm-pres-l">'
      +'<label class="cm-champ cm-pres-ps cm-pres-li"><span class="cm-pres-tu" aria-hidden="true">'+cmI('profil')+'</span><span class="cm-pres-lb">Ton pseudo</span>'
        +'<input id="soc-pseudo" maxlength="20" value="'+esc(P.pseudo)+'" placeholder="ex. Minotor" autocomplete="off" spellcheck="false"/></label>'
      +'<div class="cm-pres-sw">'+li('classement',cmSwitch('soc-visible',!!P.visible,'Dans le classement'))+li('comparer',cmSwitch('soc-cmp',R.cmp,'Dans « Comparer les séances »'))+'</div>'
      +'<div class="cm-champ cm-pres-st cm-pres-li"><span class="cm-pres-tu" aria-hidden="true">'+cmI('images')+'</span><span class="cm-pres-lb">Ma story</span>'
        +cmSegHTML('soc-story',R.story,[['res','Avec mes résultats'],['masque','Sans les montants'],['non','Pas de story']])+'</div>'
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
  if(!await jdConfirmer({titre:'Supprimer cette publication'+(p.uid!==currentUser.uid?' de '+(p.pseudo||'ce trader'):'')+' ?',texte:'Elle disparaît du fil pour tout le monde, avec ses images et ses commentaires.',ok:'Supprimer',danger:true}))return;
  try{
    const F=window.fbFns, E=cmEnv(p), n=cmNi(p);
    if(p.img){
      await F.deleteDoc(F.doc(window.fbDb,'postImg',pid)).catch(function(){});
      for(var k=2;k<=n;k++)await F.deleteDoc(F.doc(window.fbDb,'postImg',pid+'_'+k)).catch(function(){});
    }
    await F.deleteDoc(F.doc(window.fbDb,'posts',pid));
    if(E.rp&&p.uid===sfMoi()&&socPost(E.rp.pid))cmVoter(E.rp.pid,function(v){v.r=false},true);
    (soc.signaux||[]).filter(function(s){return s.pid===pid}).forEach(function(s){F.deleteDoc(F.doc(window.fbDb,'reports',s.id)).catch(function(){})});
    soc.signaux=(soc.signaux||[]).filter(function(s){return s.pid!==pid});
    soc.posts=(soc.posts||[]).filter(function(x){return x.id!==pid});
    Object.keys(CM.murs).forEach(function(u){if(CM.murs[u])CM.murs[u]=CM.murs[u].filter(function(x){return x.id!==pid})});
    if(CM.pv&&CM.pv.pid===pid)cmPostFermer();
    renderCommu(); sfToast('Publication supprimée');
  }catch(e){jdAlerte({titre:'Suppression impossible',texte:e.message,type:'err'})}
}
async function socIgnorerSignal(rid){
  const F=window.fbFns;
  try{await F.deleteDoc(F.doc(window.fbDb,'reports',rid))}catch(e){jdAlerte({titre:'Action impossible',texte:e.message,type:'err'});return}
  soc.signaux=(soc.signaux||[]).filter(function(s){return s.id!==rid});
  renderCommu();
}
/* ═══ LE FIL ═════════════════════════════════════════════════════════ */
function sfRendre(host){
  sfIndexer();
  sfConstruireStories();
  const ta=document.getElementById('sf-ta'), garde=ta?ta.value:'', foc=!!(ta&&document.activeElement===ta), pos=ta?ta.selectionStart:0;
  const st0=host.querySelector('.cm-stories'), stX=st0?st0.scrollLeft:0;
  var corps;
  if(soc.posts===null)corps=sfSqueletteHTML();
  else{
    const l=cmFiltrerSec(sfFiltrer(soc.posts)), sec=sf.sec||'tout', S=CM_SECS.find(function(x){return x[0]===sec})||CM_SECS[0];
    corps=l.length?cmListeHTML(l)
      :'<div class="cm-vide"><span class="cm-vide-i">'+cmI(sf.filtre==='favoris'?'signet':sf.filtre==='suivis'?'traders':S[2])+'</span><b>'+(sf.filtre==='tous'&&!sf.tag&&sec==='tout'?'Le fil t’attend':'Rien ici pour l’instant')+'</b>'
        +'<span>'+(sf.tag?'Aucune publication ne porte '+esc(cmTagLib(sf.tag))+' pour l’instant.':sf.filtre==='suivis'?'Abonne-toi à des traders pour voir leurs publications ici.':sf.filtre==='favoris'?'Enregistre une publication avec le signet pour la retrouver ici.':sf.filtre==='moi'?'Tes publications apparaîtront ici.'
          :sec==='seances'?'Les séances partagées de la communauté arrivent ici : la tienne en un clic.':sec==='payouts'?'Les payouts et les challenges validés de la communauté arrivent ici, avec leur certificat.':sec==='analyses'?(sf.ana==='micro'?'Les analyses d’une entreprise ou d’un secteur arrivent ici.':'Les analyses du marché, les annonces et les news commentées arrivent ici.')
          :'Partage ta première séance : ta courbe, tes trades, ton ressenti.')+'</span>'
        +(sf.tag?'<button type="button" class="cm-btn" onclick="sf.tag=\'\';renderCommu()">Tout le fil</button>':'')+'</div>';
  }
  // Changer de section (ou de filtre) : la liste paraît en fondu, une fois.
  const cle=[sf.sec||'tout',sf.ana||'tout',sf.filtre,sf.tag||''].join('|'), change=soc.posts!==null&&CM.secR!=null&&CM.secR!==cle;
  if(soc.posts!==null)CM.secR=cle;
  host.innerHTML='<div class="cm-fil" data-casse="non"><div class="cm-fil-g">'
    +'<div class="cm-fil-main">'
      +sfStoriesHTML()
      +sfComposerHTML()
      +'<div class="cm-fil-dem">'+sfDemandesHTML()+'</div>'
      +sfFiltresHTML()
      +cmRacHTML()
      +'<button type="button" id="sf-neuf" class="cm-neuf'+(sf.nouveaux?' on':'')+'" onclick="sfRafraichir()">'+cmI('haut')+'Nouvelles publications</button>'
      +'<div class="cm-liste'+(change&&!cmCalme()?' cm-change':'')+'">'+corps+'</div>'
    +'</div>'
    +'<aside class="cm-fil-rail" aria-label="Ta semaine et la communauté">'+sfRailHTML()+'</aside>'
  +'</div></div>';
  const t=document.getElementById('sf-ta');
  if(t&&garde){t.value=garde;sfGrandir(t);cmCompteur(t)}
  if(t&&foc){t.focus();try{t.setSelectionRange(pos,pos)}catch(_){}}
  const st=host.querySelector('.cm-stories'); if(st){if(stX)st.scrollLeft=stX;cmStBords(st)}
  socImages();
  sfAnimer(host);
  cmPils(host);
  cmGMonterTout(host);
  cmOrigsCharger();
  cmApercus(host);
  cmRailCaler();
  if(sf.pubie){
    const el=document.getElementById('sf-p-'+sf.pubie); sf.pubie=null;
    if(el){el.classList.add('cm-in','cm-eclaire');el.scrollIntoView({block:'center',behavior:cmCalme()?'auto':'smooth'})}
  }
}
/* La liste du Fil : ses publications, et ce que les modules y glissent entre elles (replays.js : les replays ;
   vivant.js : les traders à suivre, « Tu es à jour »). */
function cmListeHTML(l){return l.map(function(p,i){return sfPostHTML(p,i)}).join('')}
/* ── Les stories ── */
function sfStoriesHTML(){
  // Les stories, façon Instagram : la photo dans son anneau gris (plein tant qu'elle n'est pas vue), le nom dessous, le
  // net seulement si le trader a choisi de le montrer ; le rail défile, ses bords s'effacent, ‹ › à la souris.
  const moi=sfMoi(), aMoi=sf.stories.length&&sf.stories[0].moi;
  // En direct (direct.js) : toi d'abord, puis tes abonnements ; leur direct prend la place de leur story le temps qu'il dure.
  const live=typeof cmlListe==='function'?cmlListe():[], moiLive=live.indexOf(moi)>=0;
  var h='<div class="cm-st"><div class="cm-stories" role="list" aria-label="Stories : les dernières séances" onscroll="cmStBords(this)">';
  if(moiLive)h+=cmlStoryHTML(moi);
  else if(!aMoi)h+='<button type="button" class="cm-story cm-story-new" onclick="sfComposer(true)" role="listitem">'
    +'<span class="cm-ring vu">'+cmAv(moi,sf.noms[moi]||'Moi','l',false)+'<i class="cm-ring-plus">'+cmI('plus')+'</i></span><b>Ta séance</b><em>Partager</em></button>';
  live.forEach(function(u){if(u!==moi)h+=cmlStoryHTML(u)});
  sf.stories.forEach(function(st,i){
    if(live.indexOf(st.uid)>=0)return;
    const vu=!st.moi&&sf.vus[st.uid]===st.iso, net=st.slides[0].net, nom=st.moi?'Ta séance':st.pseudo;
    h+='<button type="button" class="cm-story" onclick="sfStoryOuvrir('+i+')" role="listitem" aria-label="'+esc((st.moi?'Ta séance':'Séance de '+st.pseudo)+', '+sfJourCourt(st.iso)+(vu?', vue':''))+'">'
      +'<span class="cm-ring'+(vu?' vu':'')+'">'+cmAv(st.uid,st.pseudo,'l',false)+'</span>'
      +'<b>'+esc(nom)+'</b>'+(st.masque?'<em class="mu">'+esc(sfJourCourt(st.iso))+'</em>':'<em class="'+tvCls(net)+'">'+cmCourt(net)+'</em>')+'</button>';
  });
  if(!sf.stories.length&&!live.length)h+='<p class="cm-stories-vide">Les séances partagées de la communauté apparaîtront ici dès qu’un trader importe ses trades.</p>';
  return h+'</div>'
    +'<button type="button" class="cm-st-b g" onclick="cmStDefiler(this,-1)" aria-label="Stories précédentes" tabindex="-1">'+cmI('gauche')+'</button>'
    +'<button type="button" class="cm-st-b d" onclick="cmStDefiler(this,1)" aria-label="Stories suivantes" tabindex="-1">'+cmI('droite')+'</button></div>';
}
/* Le rail des stories : ses bords s'effacent et ses flèches paraissent quand il reste à voir de ce côté. */
function cmStBords(r){
  const w=r&&r.closest('.cm-st'); if(!w)return;
  const d=r.scrollWidth-r.clientWidth;
  w.classList.toggle('a-g',d>4&&r.scrollLeft>4);
  w.classList.toggle('a-d',d>4&&r.scrollLeft<d-4);
}
function cmStDefiler(b,s){
  const r=b.parentNode.querySelector('.cm-stories'); if(!r)return;
  r.scrollBy({left:s*Math.max(180,Math.round(r.clientWidth*.7)),behavior:cmCalme()?'auto':'smooth'});
}
/* ── Le compositeur ── */
/* Firestore refuse un tableau dans un tableau (« Nested arrays are not supported ») : les derniers trades d'une séance
   (`tr`, des [heure, sens, net]) partent en objets {h, s, n}. Les stories, elles, se calculent sur place (`sfSeance`). */
function sfPourFirestore(s){
  const o=Object.assign({},s);
  if(Array.isArray(o.tr))o.tr=o.tr.map(function(t){t=sfTrL(t);return {h:String(t[0]||''),s:t[1]==='S'?'S':'L',n:Number(t[2])||0}});
  Object.keys(o).forEach(function(k){
    if(Array.isArray(o[k])&&o[k].some(Array.isArray))o[k]=o[k].map(function(x){return Array.isArray(x)?x.join('|'):x});
  });
  return o;
}
/* Un trade de `tr`, quelle que soit sa forme : [heure, sens, net] (calculé sur place, ou un ancien post) ou {h, s, n}. */
function sfTrL(t){return Array.isArray(t)?t:(t&&typeof t==='object'?[t.h,t.s,t.n]:[String(t||''),'L',0])}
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
  return '<span class="cm-pile">'+likes.slice(0,3).map(function(u){return '<span class="cm-pile-a">'+cmAv(u,sf.noms[u],'xs',false)+'</span>'}).join('')+'</span>'
    +'<span>Liké par <b>'+(aime?'toi':esc(sf.noms[autre]||'un trader'))+'</b>'+(likes.length>1?' et <b>'+cmPl(likes.length-1,'autre')+'</b>':'')+'</span>';
}
/* L'heure d'une publication dans son en-tête, courte comme sur Instagram (« 25 min », « 2 h », « 3 j ») ; la phrase
   entière pour un lecteur d'écran. */
function cmQuandHTML(t){
  const l=sfTemps(t), c=l.replace(/^il y a /,'');
  return c===l?esc(l):'<span aria-hidden="true">'+esc(c)+'</span><span class="cm-sr">'+esc(l)+'</span>';
}
/* La deuxième ligne de l'en-tête d'une publication : le compte de la séance et le logo de sa firme, puis la catégorie
   (le symbole gris et son nom). Un payout, un challenge validé, une position disent leur compte dans ce qu'ils montrent. */
function cmPostSousHTML(E,C,rep){
  var c=null,f=null;
  if(!rep){
    if(E.g&&(E.g.cpt||E.g.f)){c=E.g.cpt||E.g.f;f=E.g.f||E.g.cpt}
    else if(E.s&&Array.isArray(E.s.cpt)&&E.s.cpt.length){c=E.s.cpt[0]+(E.s.cpt.length>1?' +'+(E.s.cpt.length-1):'');f=E.s.cpt[0]}
  }
  var lg=c?fLogo(f,'sm'):'';
  return (c?'<span class="cm-cpt">'+lg+'<span>'+esc(c)+'</span></span>':'')
    +'<span class="cm-cat">'+cmI(rep?'repartage':C.ic)+(rep?'Repartage':C.l)+'</span>';
}
function sfPostHTML(p,i,o){
  // Une publication, façon Instagram : l'en-tête (la photo, le pseudo et sa série, l'heure ; le compte et la catégorie
  // dessous ; « Suivre » et ⋯), le texte, ce qu'elle montre en grand (le graphique de la séance, le certificat d'un
  // payout, l'affiche d'une annonce, les images), les gestes, la note, « Liké par », deux commentaires et le champ.
  // En grand (o.grand, #cm-pv) : le média à gauche, le reste à droite (les commentaires défilent, les gestes restent).
  o=o||{};
  const moi=sfMoi(), likes=sfLikes(p), aime=likes.indexOf(moi)>=0;
  const S=socProfil(), favs=S.favoris||[], E=cmEnv(p), cat=cmCat(p), C=CM_CATS[cat]||CM_CATS.analyse;
  const txt=sfTexte(p), nom=p.pseudo||sf.noms[p.uid]||'Trader';
  const serie=sfSerieDe(p.uid), sauve=favs.indexOf(p.id)>=0, e=sfEtatSuivi(p.uid);
  const pid=esc(p.id), uid=esc(p.uid), vu=!!CM.vus[p.id], long=!o.grand&&(txt.length>260||txt.split('\n').length>5);
  const rep=E.rp, nRep=cmRepartages(rep?socPost(rep.pid)||{}:p), monRep=cmVote(rep?socPost(rep.pid)||{}:p).r||(rep&&p.uid===moi);
  const media=rep?'<div class="cm-media cm-media-rp">'+cmEmbedHTML(rep.pid)+'</div>':cmMediaHTML(p);
  const rpH=rep?'<div class="cm-rp-h">'+cmI('repartage')+'<span>'+(p.uid===moi?'Tu as repartagé':esc(nom)+' a repartagé')+' la publication de '+cmNomLien(rep.uid,rep.pseudo||sf.noms[rep.uid]||'Trader')+'</span></div>':'';
  const tete='<header class="cm-post-h">'+cmAv(p.uid,nom,'m')
      +'<div class="cm-qui"><div class="cm-qui-1">'+cmNomLien(p.uid,nom)
        +(serie>=2?'<span class="cm-serie" data-tip="'+serie+' séances vertes d’affilée">'+cmI('flamme')+serie+'</span>':'')
        +'<span class="cm-quand">'+cmQuandHTML(p.cree)+'</span></div>'
        +'<div class="cm-qui-2">'+cmPostSousHTML(E,C,rep)+'</div></div>'
      +(p.uid!==moi?'<button type="button" class="cm-suivre-t'+(e.on?' on':'')+'" onclick="sfSuivre(\''+uid+'\')">'+e.l+'</button>':'')
      +'<div class="cm-menu"><button type="button" class="cm-rond cm-menu-b" aria-label="Plus d’options" aria-haspopup="menu" aria-expanded="false" onclick="cmMenu(this)">'+cmI('points')+'</button>'
        +'<div class="cm-menu-l" role="menu">'
          +'<button type="button" role="menuitem" onclick="sfPartager(\''+pid+'\')">'+cmI('copier')+'Copier le résumé</button>'
          +(p.uid!==moi?'<button type="button" role="menuitem" onclick="sfRepartager(\''+pid+'\')">'+cmI('repartage')+'Repartager</button>':'')
          +(p.uid!==moi?'<button type="button" role="menuitem" onclick="socSignaler(\''+pid+'\')">'+cmI('drapeau')+'Signaler</button>':'')
          +(p.uid===moi&&!rep&&typeof cmsEpingleItemHTML==='function'?cmsEpingleItemHTML(p):'')
          +((p.uid===moi||adminAutorise())?'<button type="button" role="menuitem" class="ko" onclick="socSupprimer(\''+pid+'\')">'+cmI('poubelle')+'Supprimer</button>':'')
        +'</div></div>'
    +'</header>';
  const texte=txt?'<div class="cm-texte'+(long?' long':'')+'"><p>'+sfTexteHTML(txt)+'</p>'+(long?'<button type="button" class="cm-lire" onclick="this.parentNode.classList.remove(\'long\')">plus</button>':'')+'</div>':'';
  const gestes='<div class="cm-actions">'
      +'<button type="button" class="cm-act-b cm-respect'+(aime?' on':'')+'" onclick="sfAimer(\''+pid+'\')" aria-pressed="'+aime+'" aria-label="Liker">'+cmI(aime?'coeurp':'coeur')+'<span>'+(likes.length||'')+'</span></button>'
      +'<button type="button" class="cm-act-b" onclick="sfComs(\''+pid+'\',true,this)" aria-label="Commenter">'+cmI('bulle')+'<span id="sf-nc-'+pid+'">'+(p.nCom||'')+'</span></button>'
      +((rep?rep.uid:p.uid)!==moi?'<button type="button" class="cm-act-b cm-rep'+(monRep?' on':'')+'" onclick="sfRepartager(\''+pid+'\')" aria-pressed="'+!!monRep+'" aria-label="Repartager">'+cmI('repartage')+'<span>'+(nRep||'')+'</span></button>'
        :(nRep?'<span class="cm-act-b cm-rep lu" data-tip="'+cmPl(nRep,'repartage')+'">'+cmI('repartage')+'<span>'+nRep+'</span></span>':''))
      +'<button type="button" class="cm-act-b" onclick="(typeof cmmPartager===\'function\'?cmmPartager:sfPartager)(\''+pid+'\')" aria-label="Envoyer" data-tip="Envoyer">'+cmI('avion')+'</button>'
      +'<span class="cm-sp"></span>'
      +'<button type="button" class="cm-act-b cm-save'+(sauve?' on':'')+'" onclick="sfSauver(\''+pid+'\')" aria-pressed="'+sauve+'" aria-label="Enregistrer">'+cmI(sauve?'signetp':'signet')+'</button>'
    +'</div>';
  const note=cat==='seance'&&!rep?cmNoteHTML(p):'';
  const quiR='<div class="cm-qui-r" id="sf-qr-'+pid+'">'+cmQuiHTML(p)+'</div>';
  const voir=p.nCom?'<button type="button" class="cm-voir" onclick="sfComs(\''+pid+'\',false,this)">Voir '+(p.nCom>1?'les '+p.nCom+' commentaires':'le commentaire')+'</button>':'';
  const ap=p.nCom?'<div class="cm-coms-ap" id="sf-ap-'+pid+'">'+cmApercuHTML(p)+'</div>':'';
  const coms='<div class="cm-coms" id="sf-com-'+pid+'"></div>';
  const Rp=(CM.re||{})[p.id];
  const ajout='<div class="cm-ajout"><div class="cm-ajout-re" id="sf-re-'+pid+'"'+(Rp?'':' hidden')+'>'+cmReBandeauHTML(p.id)+'</div>'+cmAv(moi,sf.noms[moi],'xs',false)
      +'<input id="sf-ci-'+pid+'" maxlength="500" placeholder="'+(Rp?esc('Ta réponse à '+Rp.pseudo+'…'):'Ajoute un commentaire…')+'" aria-label="'+(Rp?esc('Ta réponse à '+Rp.pseudo):'Ton commentaire')+'" autocomplete="off" oninput="this.parentNode.classList.toggle(\'plein\',!!this.value.trim())" onkeydown="cmComTouche(event,\''+pid+'\',this)"/>'
      +'<button type="button" class="cm-ajout-ok" onclick="sfCommenter(\''+pid+'\',this)">Publier</button></div>';
  const cls='cm-post'+(vu||o.grand?' cm-in cm-deja':'')+(rep?' cm-post-rp':'')+(media?' a-media':'')+(o.grand?' cm-grand':'');
  const debut='<article class="'+cls+'" id="sf-p-'+pid+'" data-pid="'+pid+'" data-cat="'+cat+'" style="--i:'+(i||0)+'">';
  // En grand, un média fait seulement d'images (le certificat d'un payout, des photos) prend toute la hauteur qui reste,
  // l'image entière, la bande du payout dessous (cm-pg-img) ; les autres gardent leur hauteur et défilent s'il le faut.
  const mc=media?media.match(/class="cm-media[^"]*"/g)||[]:[];
  const imgs=!!mc.length&&mc.every(function(c){return /^class="cm-media (cm-media-img|cm-car)\b/.test(c)});
  if(o.grand)return debut
    +(media?'<div class="cm-pg-m'+(imgs?' cm-pg-img':'')+'" data-carre>'+media+'</div>':'')
    +'<div class="cm-pg-c">'+rpH+tete+'<div class="cm-pg-s">'+texte+note+voir+ap+coms+'</div><div class="cm-pg-p">'+gestes+quiR+ajout+'</div></div>'
  +'</article>';
  return debut+rpH+tete+texte+media+gestes+note+quiR+voir+ap+coms+ajout+'</article>';
}
function sfActiviteHTML(s,o){
  // La carte d'une séance sans relevé (ou d'autrefois), au dessin de la Bourse : le titre et sa date, le net publié en
  // grand (le vert d'un gain, le rouge d'une perte), la courbe sur toute la largeur, trois chiffres, les records.
  o=o||{};
  if(!s)return '';
  const up=s.net>=0, h=s.n?[sfHM(s.d0),sfHM(s.d1)]:null;
  const fig=function(v,l){return '<span class="cm-g-f"><b>'+v+'</b> '+l+'</span>'};
  const sous=[tvJourTxt(s.iso),h?h[0]+' → '+h[1]:'',o.cpt&&s.cpt&&s.cpt.length?s.cpt.join(', '):''].filter(Boolean).join(' · ');
  return '<div class="cm-act cm-anim '+(up?'hausse':'baisse')+(o.vu?' cm-vu cm-deja':'')+'" data-montant="seance">'
    +'<div class="cm-act-h"><div><b>'+esc(s.titre||'Séance')+'</b><span>'+esc(sous)+'</span></div>'+(typeof cmVerifieeHTML==='function'?cmVerifieeHTML(s):'')+'</div>'
    +'<b class="cm-net cm-act-net '+(up?'pos':'neg')+'" data-n="'+s.net+'">'+tvSigne(s.net)+'</b>'
    +sfCourbe(s.pts,s.mk,{h:o.h||150})
    +(h?'<div class="cm-axe"><span>'+h[0]+'</span>'+(s.best!=null?'<span>Meilleur trade <b class="'+tvCls(s.best)+'">'+tvSigne(s.best)+'</b></span>':'')+'<span>'+h[1]+'</span></div>':'')
    +'<div class="cm-kpis">'+fig(s.n||'—',s.n>1?'trades':'trade')+fig(s.win==null?'—':s.win+' %','réussite')+fig(sfDuree(s.d1-s.d0),'durée')+'</div>'
    +((s.prs&&s.prs.length)?'<div class="cm-prs">'+s.prs.map(function(r){return '<span>'+cmI('trophee')+esc(r)+'</span>'}).join('')+'</div>':'')
  +'</div>';
}
/* La courbe d'une séance, façon Bourse : un trait plein (vert d'un gain, rouge
   d'une perte), la ligne de départ (zéro) en filet plein ; ni aire, ni point
   par trade, ni point au bout (mk, la liste des trades, n'est plus dessinée). */
function sfCourbe(pts,mk,o){
  o=o||{};
  if(!pts||pts.length<2)return '';
  const W=600,H=o.h||150,P=8;
  const mn=Math.min.apply(null,pts.concat([0])), mx=Math.max.apply(null,pts.concat([0])), rg=(mx-mn)||1;
  const X=function(i){return P+(W-2*P)*i/(pts.length-1)}, Y=function(v){return P+(H-2*P)*(1-(v-mn)/rg)};
  const pt=pts.map(function(v,i){return [X(i),Y(v)]});
  const d=chLisse(pt), fin=pts[pts.length-1], up=fin>=0, z=Y(0);
  return '<div class="cm-cv '+(up?'hausse':'baisse')+'" style="height:'+H+'px">'
    +'<svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" aria-hidden="true">'
      +'<line class="z" x1="0" x2="'+W+'" y1="'+z.toFixed(1)+'" y2="'+z.toFixed(1)+'"/>'
      +'<path class="l" d="'+d+'"/></svg></div>';
}
function sfSqueletteHTML(){
  // Le chargement : des publications grises, immobiles (le gris d'Apple qui palpite doucement).
  var h=''; for(var i=0;i<2;i++)h+='<div class="cm-post cm-sq cm-in" aria-hidden="true"><div class="cm-post-h"><span class="cm-av m sq"></span><div class="cm-qui"><i class="sq" style="width:130px"></i><i class="sq" style="width:80px"></i></div></div>'
    +'<i class="sq" style="height:14px;width:86%;margin:4px 0 12px"></i><i class="sq cm-sq-m"></i><div class="cm-actions"><i class="sq" style="width:150px;height:16px"></i></div></div>';
  return h;
}
/* Les sections du Fil (Tout · Séances · Payouts · Analyses, et Macro · Micro dans les Analyses) ; à droite, à
   qui l'on s'intéresse (Pour toi, Abonnements, Enregistrés, Mes posts) dans un menu. */
function sfFiltresHTML(){
  const sec=sf.sec||'tout', AUD=[['tous','Pour toi'],['suivis','Abonnements'],['favoris','Enregistrés'],['moi','Mes posts']];
  const aud=(AUD.find(function(x){return x[0]===sf.filtre})||AUD[0])[1];
  const b=function(x){const on=sec===x[0];return '<button type="button" role="tab" aria-selected="'+on+'" class="'+(on?'on':'')+'" onclick="cmSecChoisir(\''+x[0]+'\')">'+cmI(x[2])+'<span>'+x[1]+'</span></button>'};
  return '<div class="cm-filtres">'
    +'<div class="cm-rail cm-secs" data-pil="secs" role="tablist" aria-label="Les sections du fil"><i class="cm-pil" aria-hidden="true"></i>'+CM_SECS.map(b).join('')+'</div>'
    +'<div class="cm-menu cm-aud"><button type="button" class="cm-btn cm-aud-b" aria-haspopup="menu" aria-expanded="false" aria-label="Afficher : '+aud+'" onclick="cmMenu(this)">'+cmI(sf.filtre==='favoris'?'signet':sf.filtre==='suivis'?'traders':sf.filtre==='moi'?'profil':'etincelle')+'<span>'+aud+'</span>'+cmI('bas','ch')+'</button>'
      +'<div class="cm-menu-l" role="menu">'+AUD.map(function(x){const on=sf.filtre===x[0];
        return '<button type="button" role="menuitemradio" aria-checked="'+on+'" class="'+(on?'on':'')+'" onclick="cmMenusFermer();sf.filtre=\''+x[0]+'\';renderCommu()">'+(on?cmI('check'):'<i class="cm-menu-v"></i>')+x[1]+'</button>'}).join('')+'</div></div>'
    +(sec==='analyses'?'<div class="cm-ana" role="group" aria-label="Macro ou micro">'+[['tout','Toutes'],['macro','Macro'],['micro','Micro']].map(function(x){const on=(sf.ana||'tout')===x[0];
        return '<button type="button" class="'+(on?'on':'')+'" aria-pressed="'+on+'" onclick="sf.ana=\''+x[0]+'\';renderCommu()">'+x[1]+'</button>'}).join('')+'</div>':'')
    +(sf.tag?'<button type="button" class="cm-tagon" onclick="sf.tag=\'\';renderCommu()" aria-label="Retirer le filtre '+esc(cmTagLib(sf.tag))+'">'+esc(cmTagLib(sf.tag))+cmI('croix')+'</button>':'')
  +'</div>';
}
/* ── Le rail de droite ── */
function sfDemandesHTML(){
  const dem=sfDemandes(); if(!dem.length)return '';
  return cmRsHTML('cm-dem','Demandes d’abonnement','Demandes d’abonnement','<em class="cm-pastille">'+dem.length+'</em>',
    dem.slice(0,5).map(function(u){const n=sf.noms[u]||'Trader';
      return '<div class="cm-ligne">'+cmAv(u,n,'s')+cmNomLien(u,n)
        +'<button type="button" class="cm-btn mini c" onclick="sfRepondre(\''+esc(u)+'\',true)">Accepter</button>'
        +'<button type="button" class="cm-rond mini" onclick="sfRepondre(\''+esc(u)+'\',false)" aria-label="Refuser '+esc(n)+'">'+cmI('croix')+'</button></div>'}).join('')
    +(dem.length>5?'<button type="button" class="cm-lien" onclick="spListe(sfMoi(),\'abonnes\')">Tout voir</button>':''));
}
/* Une section du rail : la liste groupée d'Apple — le titre au-dessus (et son lien), un seul bloc de verre dessous. */
function cmRsHTML(cls,label,titre,droite,corps){
  return '<section class="cm-rs '+cls+'" aria-label="'+label+'"><header class="cm-pl-h"><b>'+titre+'</b>'+(droite||'')+'</header><div class="cm-rs-b">'+corps+'</div></section>';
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
  const j=socJours(getUserData()||{},{sansSwing:true}), W=cmSemaine(j), nb=W.nb, nv=W.nv;
  const serie=sfSerie(j), moi=sfMoi();
  const likes=(soc.posts||[]).filter(function(p){return p.uid===moi}).reduce(function(s,p){return s+sfLikes(p).length},0);
  // Le rail de droite (`.cm-rail-d`) : les demandes d'abonnement en tête, puis ta semaine, les payouts du mois, les traders à
  // suivre. Le marché (marche.js) se pose devant lui : sur un grand écran, il part dans sa propre colonne, à gauche du fil.
  var h='<div class="cm-rail-dem">'+sfDemandesHTML()+'</div>'
    +cmRsHTML('cm-sem','Ta semaine','Ta semaine','<span>'+cmPl(nb,'séance')+(nb?' · '+nv+' verte'+(nv>1?'s':''):'')+'</span>',
      cmBarresHTML(W)
      +'<div class="cm-trio"><div><b>'+nb+'</b><span>séance'+(nb>1?'s':'')+'</span></div><div><b>'+serie+'</b><span>série verte</span></div><div><b>'+likes+'</b><span>like'+(likes>1?'s':'')+'</span></div></div>'
      +'<button type="button" class="cm-btn plein" onclick="sfComposer(true)">'+cmI('courbe')+'Partager ma séance</button>');
  const pub=(soc.public||[]).filter(function(u){return u.visible&&u.stats&&!sfPrive(u.uid)});
  if(pub.length){
    const m=todayISO().slice(0,7);
    // Le nombre de payouts certifiés du mois, comme le Classement : aucun montant n'est montré (à égalité, le montant départage).
    const top=pub.map(function(u){
      var pay=0,n=0; Object.keys(u.stats.jours||{}).forEach(function(i){if(i.slice(0,7)!==m)return;var v=Number(u.stats.jours[i].pay)||0;if(v>0){pay+=v;n+=Number(u.stats.jours[i].pn)||1}});
      return {u:u,pay:pay,n:n};
    }).filter(function(x){return x.n>0}).sort(function(a,b){return b.n-a.n||b.pay-a.pay}).slice(0,3);
    if(top.length)h+=cmRsHTML('cm-top','Payouts du mois','Payouts certifiés du mois','<button type="button" class="cm-lien" onclick="socOnglet(\'classement\')">Classement</button>',
      top.map(function(x,i){return '<div class="cm-ligne"><em class="cm-rang r'+(i+1)+'">'+(i+1)+'</em>'+cmAv(x.u.uid,x.u.pseudo,'s')
        +cmNomLien(x.u.uid,x.u.pseudo)+'<span class="cm-nb-pay">'+cmPl(x.n,'payout')+'</span></div>'}).join(''));
  }
  const su=socProfil().suivis||[];
  const sugg=pub.concat((soc.partage||[]).filter(function(u){return !pub.some(function(x){return x.uid===u.uid})}))
    .filter(function(u){return u.uid!==moi&&su.indexOf(u.uid)<0&&u.pseudo&&!sfPrive(u.uid)&&u.pseudo!=='Privé'}).slice(0,4);
  if(sugg.length)h+=cmRsHTML('cm-sugg','Traders à suivre','Traders à suivre','<button type="button" class="cm-lien" onclick="socOnglet(\'explorer\')">Explorer</button>',
    sugg.map(function(u){return '<div class="cm-ligne">'+cmAv(u.uid,u.pseudo,'s')+cmNomLien(u.uid,u.pseudo)
      +'<button type="button" class="cm-suivre" onclick="sfSuivre(\''+esc(u.uid)+'\')">Suivre</button></div>'}).join(''));
  return '<div class="cm-rail-d">'+h+'</div>';
}
/* Le rail reste en vue en défilant : collé sous la barre du haut ; plus haut que l'écran, il se colle par le bas (il
   défile avec la page jusqu'à montrer sa fin, puis reste). */
function cmRailCaler(haut){
  const r=document.querySelector('#soc-host .cm-fil-rail'); if(!r)return;
  if(!haut)haut=112;
  // Sur un grand écran, le rail se partage en deux colonnes (le marché à gauche du fil, le reste à droite) : chacune se colle.
  const L=getComputedStyle(r).display==='contents'?[].slice.call(r.querySelectorAll(':scope>.cmk-rail,:scope>.cm-rail-d')):[r];
  const vh=window.innerHeight;
  L.forEach(function(e){
    if(getComputedStyle(e).position!=='sticky'){e.style.top='';return}
    const h=e.offsetHeight;
    e.style.top=(h+haut+20>vh?Math.round(vh-h-20):haut)+'px';
  });
}
function sfAnimer(root){
  // L'arrivée des posts et des courbes, une fois par post : un post déjà vu revient tel quel quand le fil se redessine
  // (suivre, filtrer, enregistrer).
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
/* Les deux derniers commentaires d'une publication, sous « Voir les N commentaires » (comme sur Instagram) : lus quand
   la publication paraît, gardés tant que leur nombre ne change pas. Ils s'effacent quand tous les commentaires sont
   ouverts. */
function cmApercuHTML(p){
  var A=CM.ap&&CM.ap[p.id]; if(!p.nCom||!A||A.n!==p.nCom||!A.l.length)return '';
  return A.l.map(function(c){return cmComHTML(p.id,c,{ap:true})}).join('');
}
function cmApercus(root){
  if(!window.fbFns||!window.fbFns.getDocs||!('IntersectionObserver' in window))return;
  CM.ap=CM.ap||{};
  var els=[].slice.call((root||document).querySelectorAll('.cm-coms-ap')).filter(function(el){return !el.firstChild});
  if(!els.length)return;
  if(!CM.obsAp)CM.obsAp=new IntersectionObserver(function(es,ob){es.forEach(function(en){if(!en.isIntersecting)return;ob.unobserve(en.target);cmApercuLire(en.target.id.slice(6))})},{rootMargin:'320px 0px'});
  els.forEach(function(el){CM.obsAp.observe(el)});
}
async function cmApercuLire(pid){
  var p=socPost(pid); if(!p||!p.nCom)return;
  CM.ap=CM.ap||{};
  var A=CM.ap[pid];
  if(!A||A.n!==p.nCom){
    CM.ap[pid]={n:p.nCom,l:[]};
    try{
      var F=window.fbFns, snap=await F.getDocs(F.query(F.collection(window.fbDb,'posts',pid,'comments'),F.orderBy('cree','desc'),F.limit(2)));
      var l=[]; snap.forEach(function(x){l.push(cmComLire(Object.assign({id:x.id},x.data())))});
      CM.ap[pid]={n:p.nCom,l:l.reverse()};
    }catch(_){}
  }
  document.querySelectorAll('[id="sf-ap-'+pid+'"]').forEach(function(el){el.innerHTML=cmApercuHTML(p)});
}
/* ── Les gestes ── */
async function sfAimer(pid,force){
  const p=socPost(pid); if(!p||!currentUser)return;
  if(force&&cmVote(p).l)return;
  const v=await cmVoter(pid,function(v){v.l=force?true:!v.l});
  const l=cmVote(p).l;
  document.querySelectorAll('[id="sf-p-'+pid+'"]').forEach(function(art){
    const b=art.querySelector('.cm-respect'), n=sfLikes(p).length;
    if(b){b.classList.toggle('on',l);b.setAttribute('aria-pressed',l);b.innerHTML=cmI(l?'coeurp':'coeur')+'<span>'+(n||'')+'</span>';
      if(l&&!cmCalme()){b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop')}}
    const q=art.querySelector('.cm-qui-r'); if(q)q.innerHTML=cmQuiHTML(p);
  });
  return v;
}
/* Le double-tap : un cœur blanc paraît là où l'on tape, puis s'envole (le clic qui agrandit une image attend). */
function sfDouble(e,pid){
  e.preventDefault();
  clearTimeout(CM.clicT);
  const m=e.currentTarget, r=m.getBoundingClientRect();
  if(!cmCalme()){
    const c=document.createElement('div'); c.className='cm-eclat';
    c.style.left=(e.clientX-r.left)+'px'; c.style.top=(e.clientY-r.top)+'px';
    c.innerHTML=cmI('coeurp');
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
/* ── Les commentaires ──
   Comme sur Instagram (demande de l'utilisateur, 19 octobre 2026 : « pouvoir répondre aux commentaires et liker les
   commentaires ») : chaque commentaire a son cœur (un like, comme une publication) et « Répondre » ; les réponses se
   rangent sous lui, repliées (« Voir les 2 réponses »), et répondre à une réponse la range sous le même commentaire, le
   champ prérempli de « @pseudo ». Une réponse porte `re` (le commentaire qu'elle suit) ; si les règles Firestore le
   refusent, `re` part dans l'enveloppe du texte (SF_MARQUE, retirée à la lecture). Le like d'un commentaire vit dans
   le vote de celui qui le donne, sur la publication (`votes.<uid>.c` : les commentaires qu'il like) — la règle qui
   laisse liker une publication le laisse passer ; l'auteur de la publication qui like un commentaire se voit
   (« par l'auteur »). « Like » partout, plus « respect » (choix de l'utilisateur, 19 octobre 2026). Une publication peut être affichée deux fois (le Fil et la publication en grand) : tout se fait
   sur chacune, le geste sur celle où il a eu lieu. */
function cmComLire(x){
  var c=Object.assign({},x), t=String(c.texte||''), i=t.indexOf(SF_MARQUE);
  if(i>=0){
    try{var e=JSON.parse(t.slice(i+SF_MARQUE.length));if(e&&typeof e.re==='string'&&!c.re)c.re=e.re}catch(_){}
    c.texte=t.slice(0,i).trim();
  }
  if(c.re!=null)c.re=String(c.re);
  return c;
}
function cmComFans(p,cid){var V=(p&&p.votes)||{};return Object.keys(V).filter(function(u){var c=V[u]&&V[u].c;return Array.isArray(c)&&c.indexOf(cid)>=0})}
function cmComDe(pid,cid){
  var c=((CM.coms||{})[pid]||[]).find(function(x){return x.id===cid});
  if(!c&&CM.ap&&CM.ap[pid])c=(CM.ap[pid].l||[]).find(function(x){return x.id===cid});
  return c||null;
}
// Le commentaire du premier niveau d'une réponse (une réponse à une réponse se range sous le même).
function cmComRacine(pid,c){
  var by={}; ((CM.coms||{})[pid]||[]).forEach(function(x){by[x.id]=x});
  var r=c, k=0; while(r.re&&by[r.re]&&r.re!==r.id&&k<8){r=by[r.re];k++}
  return r;
}
// « @pseudo » : le nom d'un trader connu mène à son profil.
function cmUidDePseudo(ps){
  var n=sfNorm(ps); if(!n)return null;
  return Object.keys(sf.noms||{}).find(function(u){return sf.noms[u]&&sfNorm(sf.noms[u])===n})||null;
}
function cmComTexteHTML(t){
  return sfTexteHTML(t).replace(/(^|[\s(])@([\wÀ-ÿ.\-]{1,30})/g,function(m,a,ps){
    var fin=(ps.match(/[.\-]+$/)||[''])[0]; ps=ps.slice(0,ps.length-fin.length);
    if(ps.length<2)return m;
    var u=cmUidDePseudo(ps);
    return a+(u?'<b class="cm-men" role="link" tabindex="0" onclick="event.stopPropagation();sfProfil(\''+esc(u)+'\')" onkeydown="cmEntree(event)">@'+ps+'</b>':'<b class="cm-men">@'+ps+'</b>')+fin;
  });
}
function cmComCoeurHTML(pid,cid,nom,aime,n){
  return '<button type="button" class="cm-c-l'+(aime?' on':'')+'" onclick="cmComAimer(\''+esc(pid)+'\',\''+esc(cid)+'\',false,this)" aria-pressed="'+aime+'" aria-label="Liker le commentaire de '+esc(nom)+(n?' · '+cmPl(n,'like'):'')+'">'+cmI(aime?'coeurp':'coeur')+'</button>';
}
// Une ligne : la photo, le pseudo et le texte ; dessous l'heure, les likes, « par l'auteur », Répondre, Supprimer ;
// le cœur à droite. En aperçu (sous la publication, o.ap) : le pseudo, le texte et le cœur.
function cmComHTML(pid,c,o){
  o=o||{};
  var p=socPost(pid)||{}, moi=sfMoi(), fans=cmComFans(p,c.id), aime=fans.indexOf(moi)>=0, n=fans.length;
  var nom=c.pseudo||sf.noms[c.uid]||'Trader', P=esc(pid), C=esc(c.id);
  if(o.ap)return '<div class="cm-c cm-c-ap" data-cid="'+C+'"><p>'+cmNomLien(c.uid,nom)+' '+cmComTexteHTML(c.texte||'')+'</p>'+cmComCoeurHTML(pid,c.id,nom,aime,n)+'</div>';
  var aut=!!p.uid&&p.uid!==c.uid&&fans.indexOf(p.uid)>=0, autNom=p.pseudo||sf.noms[p.uid]||'l’auteur';
  var sup=c.uid===moi||adminAutorise();
  return '<div class="cm-c'+(o.rep?' rep':'')+(o.neuf?' neuf':'')+'" data-cid="'+C+'">'
    +cmAv(c.uid,nom,o.rep?'xs':'s')
    +'<div class="cm-c-b" ondblclick="cmComDouble(event,\''+P+'\',\''+C+'\')">'
      +'<p>'+cmNomLien(c.uid,nom)+' '+cmComTexteHTML(c.texte||'')+'</p>'
      +'<div class="cm-c-m"><span class="cm-c-q">'+cmQuandHTML(c.cree)+'</span>'
        +(n?'<span class="cm-c-n">'+cmPl(n,'like')+'</span>':'')
        +(aut?'<span class="cm-c-aut" data-tip="Liké par '+esc(autNom)+', l’auteur de la publication">'+cmAv(p.uid,autNom,'xs',false)+cmI('coeurp')+'<span class="cm-sr">Liké par '+esc(autNom)+', l’auteur</span></span>':'')
        +'<button type="button" class="cm-c-rep" onclick="cmRepondre(\''+P+'\',\''+C+'\',this)" aria-label="Répondre à '+esc(nom)+'">Répondre</button>'
        +(sup?'<button type="button" class="cm-c-sup" onclick="sfSupprimerCom(\''+P+'\',\''+C+'\')" aria-label="Supprimer ce commentaire">Supprimer</button>':'')
      +'</div></div>'
    +cmComCoeurHTML(pid,c.id,nom,aime,n)
  +'</div>';
}
// Les commentaires dans l'ordre, chacun suivi de ses réponses (repliées tant qu'on ne les a pas ouvertes).
function cmComsHTML(pid){
  var L=(CM.coms||{})[pid]||[], rep={}, top=[];
  L.forEach(function(c){var r=cmComRacine(pid,c);if(r===c)top.push(c);else (rep[r.id]=rep[r.id]||[]).push(c)});
  return top.map(function(c){
    var R=rep[c.id]||[], ouv=!!(CM.reOuv&&CM.reOuv[pid+':'+c.id]), P=esc(pid), C=esc(c.id), nom=c.pseudo||sf.noms[c.uid]||'Trader';
    return '<div class="cm-cf" data-cid="'+C+'">'+cmComHTML(pid,c,{neuf:CM.comNeuf===c.id})
      +(R.length?'<div class="cm-c-rs">'
        +'<button type="button" class="cm-c-voir" aria-expanded="'+ouv+'" onclick="cmRepVoir(\''+P+'\',\''+C+'\')"><i aria-hidden="true"></i><span>'+(ouv?'Masquer les réponses':'Voir '+(R.length>1?'les '+R.length+' réponses':'la réponse'))+'</span></button>'
        +(ouv?'<div class="cm-c-rl" role="group" aria-label="Réponses à '+esc(nom)+'">'+R.map(function(r){return cmComHTML(pid,r,{rep:true,neuf:CM.comNeuf===r.id})}).join('')+'</div>':'')
      +'</div>':'')
    +'</div>';
  }).join('');
}
function cmComBoxes(pid){return [].slice.call(document.querySelectorAll('[id="sf-com-'+pid+'"]'))}
// Le champ d'une publication : celui de l'élément du geste, sinon celui de la publication en grand, sinon le premier visible.
function cmChamp(pid,el){
  var art=el&&el.closest&&el.closest('.cm-post');
  if(art){var x=art.querySelector('.cm-ajout input');if(x)return x}
  var L=[].slice.call(document.querySelectorAll('[id="sf-ci-'+pid+'"]'));
  return L.find(function(i){return i.closest('#cm-pv.on')})||L.find(function(i){return i.offsetParent})||L[0]||null;
}
// Redessine les commentaires de chaque endroit où la publication est affichée ; le focus reste sur le même geste.
function cmComsRendre(pid){
  var h=cmComsHTML(pid);
  cmComBoxes(pid).forEach(function(box){
    var a=document.activeElement, f=null;
    if(a&&box.contains(a)){var r=a.closest('[data-cid]');if(r)f={cid:r.dataset.cid,k:String(a.className||'').split(' ')[0]}}
    box.innerHTML=h;
    if(f&&f.k){var s='[data-cid="'+CSS.escape(f.cid)+'"] .'+CSS.escape(f.k), x=box.querySelector(s)||box.querySelector('[data-cid="'+CSS.escape(f.cid)+'"] .cm-c-l');if(x)x.focus({preventScroll:true})}
  });
}
function cmComNombre(pid){
  var p=socPost(pid); if(!p)return;
  document.querySelectorAll('[id="sf-nc-'+pid+'"]').forEach(function(n){n.textContent=p.nCom||''});
}
function cmVoirRetirer(box){var a=box&&box.closest('.cm-post'), v=a&&a.querySelector('.cm-voir');if(v)v.remove()}
async function sfComs(pid,focus,el){
  var art=el&&el.closest&&el.closest('.cm-post');
  var boxes=art?[].slice.call(art.querySelectorAll('[id="sf-com-'+pid+'"]')):cmComBoxes(pid);
  if(!boxes.length)return;
  if(focus){var i=cmChamp(pid,el);if(i)i.focus()}
  if(boxes[0].dataset.ok&&!focus&&art){boxes[0].classList.toggle('on');return}
  boxes.forEach(function(b){b.classList.add('on')});
  if(boxes.every(function(b){return b.dataset.ok}))return;
  var deja=CM.coms&&CM.coms[pid];
  boxes.forEach(function(b){b.innerHTML=deja?cmComsHTML(pid):'<div class="cm-c"><i class="sq" style="height:16px;width:60%"></i></div>'});
  try{
    var F=window.fbFns, snap=await F.getDocs(F.query(F.collection(window.fbDb,'posts',pid,'comments'),F.orderBy('cree')));
    var l=[]; snap.forEach(function(x){l.push(cmComLire(Object.assign({id:x.id},x.data())))});
    CM.coms=CM.coms||{}; CM.coms[pid]=l;
    boxes.forEach(function(b){b.dataset.ok='1';cmVoirRetirer(b)});
    cmComsRendre(pid);
  }catch(e){boxes.forEach(function(b){if(!deja)b.innerHTML='<div class="cm-c-err">Commentaires illisibles : '+esc(e.message)+'</div>'})}
}
// Entrée publie ; Échap cesse de répondre (et ne ferme pas la publication en grand).
function cmComTouche(e,pid,el){
  if(e.key==='Enter'&&!e.isComposing){e.preventDefault();sfCommenter(pid,el);return}
  if(e.key==='Escape'&&cmReAnnuler(pid)){e.preventDefault();e.stopPropagation()}
}
async function sfCommenter(pid,el){
  var P=socProfil();
  if(!P.pseudo){openSettings();return}
  var i=cmChamp(pid,el); if(!i)return;
  var t=String(i.value||'').trim().slice(0,500), R=(CM.re||{})[pid];
  if(!t||(R&&/^@[\wÀ-ÿ.\-]+$/.test(t)))return;
  i.value=''; i.parentNode.classList.remove('plein');
  var F=window.fbFns, col=F.collection(window.fbDb,'posts',pid,'comments'), cree=Date.now();
  var doc={uid:currentUser.uid,pseudo:P.pseudo,texte:t,cree:cree}, ref;
  // Les traders tagués (@pseudo, mentions.js) : leurs identifiants, pour les prévenir.
  var men=typeof cmnUids==='function'?cmnUids(t):[];
  if(men.length)doc.men=men;
  try{
    if(R)doc.re=R.cid;
    try{ref=await F.addDoc(col,doc)}
    catch(e){
      if(!R||!e||e.code!=='permission-denied')throw e;
      // La règle refuse « re » : la réponse garde son fil dans l'enveloppe du texte.
      var env=SF_MARQUE+JSON.stringify({re:R.cid});
      doc={uid:currentUser.uid,pseudo:P.pseudo,texte:t.slice(0,500-env.length)+env,cree:cree};
      if(men.length)doc.men=men;
      ref=await F.addDoc(col,doc);
    }
    if(men.length&&typeof cmnNotifier==='function')cmnNotifier(men,{pid:pid,cid:ref&&ref.id,t:'com',ex:t});
    await F.updateDoc(F.doc(window.fbDb,'posts',pid),{nCom:F.increment(1)}).catch(function(){});
    var p=socPost(pid); if(p)p.nCom=(p.nCom||0)+1;
    cmComNombre(pid);
    if(CM.ap)delete CM.ap[pid];
    cmReAnnuler(pid,true);
    var c=cmComLire(Object.assign({id:(ref&&ref.id)||('l'+cree)},doc));
    CM.comNeuf=c.id;
    if(R){CM.reOuv=CM.reOuv||{};CM.reOuv[pid+':'+R.cid]=true}
    if(CM.coms&&CM.coms[pid]){
      CM.coms[pid].push(c);
      cmComBoxes(pid).forEach(function(b){if(b.dataset.ok)b.classList.add('on')});
      var art=i.closest('.cm-post'), box=art&&art.querySelector('[id="sf-com-'+pid+'"]');
      if(box&&!box.dataset.ok){box.dataset.ok='1';box.classList.add('on');cmVoirRetirer(box)}
      cmComsRendre(pid);
    }else{
      cmComBoxes(pid).forEach(function(b){delete b.dataset.ok});
      await sfComs(pid,false,i);
    }
    var vu=document.querySelector('#cm-pv.on [data-cid="'+CSS.escape(c.id)+'"]')||[].slice.call(document.querySelectorAll('.cm-coms [data-cid="'+CSS.escape(c.id)+'"]')).find(function(x){return x.offsetParent});
    if(vu)vu.scrollIntoView({block:'nearest',behavior:cmCalme()?'auto':'smooth'});
    setTimeout(function(){if(CM.comNeuf===c.id)CM.comNeuf=null},1600);
  }catch(e){jdAlerte({titre:'Commentaire non envoyé',texte:e.message,type:'err'});if(i){i.value=t;i.parentNode.classList.add('plein')}}
}
async function sfSupprimerCom(pid,cid){
  var nR=((CM.coms||{})[pid]||[]).filter(function(x){return x.re===cid}).length;
  if(!await jdConfirmer({titre:'Supprimer ce commentaire ?',texte:nR?(nR>1?'Ses '+nR+' réponses restent visibles.':'Sa réponse reste visible.'):undefined,ok:'Supprimer',danger:true}))return;
  try{
    var F=window.fbFns;
    await F.deleteDoc(F.doc(window.fbDb,'posts',pid,'comments',cid));
    await F.updateDoc(F.doc(window.fbDb,'posts',pid),{nCom:F.increment(-1)}).catch(function(){});
    var p=socPost(pid); if(p)p.nCom=Math.max(0,(p.nCom||1)-1);
    cmComNombre(pid);
    if(CM.ap)delete CM.ap[pid];
    if(CM.coms&&CM.coms[pid])CM.coms[pid]=CM.coms[pid].filter(function(x){return x.id!==cid});
    if((CM.re||{})[pid]&&CM.re[pid].cid===cid)cmReAnnuler(pid);
    cmComsRendre(pid);
  }catch(e){jdAlerte({titre:'Suppression impossible',texte:e.message,type:'err'})}
}
// Ouvrir ou replier les réponses d'un commentaire.
function cmRepVoir(pid,cid){
  CM.reOuv=CM.reOuv||{}; var k=pid+':'+cid; CM.reOuv[k]=!CM.reOuv[k];
  cmComsRendre(pid);
}
// Liker un commentaire (un second clic retire le like ; le double-clic ne fait que liker).
async function cmComAimer(pid,cid,force,el){
  var p=socPost(pid); if(!p||!currentUser)return;
  var moi=sfMoi(), deja=cmComFans(p,cid).indexOf(moi)>=0;
  if(force&&deja)return;
  var avant=p.votes&&p.votes[moi]?JSON.parse(JSON.stringify(p.votes[moi])):null;
  var pr=cmVoter(pid,function(v){var l=(v.c||[]).filter(function(x){return x!==cid});if(!deja)l.push(cid);v.c=l},true);
  cmComMaj(pid,cid,!deja);
  var v=await pr;
  if(!v){
    // Refusé : l'état d'avant revient.
    var q=socPost(pid); if(q){q.votes=Object.assign({},q.votes);if(avant)q.votes[moi]=avant;else delete q.votes[moi]}
    cmComMaj(pid,cid,false);
    sfToast('Ce like n’a pas pu être enregistré');
  }
}
function cmComDouble(e,pid,cid){
  if(e.target&&e.target.closest&&e.target.closest('button,a,[role=link]'))return;
  e.preventDefault();
  try{var s=window.getSelection();if(s)s.removeAllRanges()}catch(_){}
  cmComAimer(pid,cid,true);
}
// Redessine un commentaire partout où il est (la liste, l'aperçu) ; le cœur fait son petit bond quand il s'allume.
function cmComMaj(pid,cid,pop){
  var c=cmComDe(pid,cid); if(!c)return;
  var s='[data-cid="'+CSS.escape(cid)+'"].cm-c';
  document.querySelectorAll('[id="sf-com-'+pid+'"] '+s+',[id="sf-ap-'+pid+'"] '+s).forEach(function(row){
    var ap=row.classList.contains('cm-c-ap'), rep=row.classList.contains('rep'), a=document.activeElement;
    var f=a&&row.contains(a)?String(a.className||'').split(' ')[0]:null;
    var tmp=document.createElement('div'); tmp.innerHTML=cmComHTML(pid,c,{ap:ap,rep:rep});
    var n=tmp.firstElementChild; row.replaceWith(n);
    if(f){var x=n.querySelector('.'+CSS.escape(f));if(x)x.focus({preventScroll:true})}
    if(pop&&!cmCalme()){var b=n.querySelector('.cm-c-l');if(b)b.classList.add('pop')}
  });
}
// Répondre : le bandeau « Réponse à @pseudo » au-dessus du champ, le champ prérempli et le focus dedans ; les réponses
// du commentaire s'ouvrent.
function cmRepondre(pid,cid,el){
  var c=cmComDe(pid,cid); if(!c)return;
  if(!socProfil().pseudo){openSettings();return}
  var r=cmComRacine(pid,c), nom=c.pseudo||sf.noms[c.uid]||'Trader';
  CM.re=CM.re||{}; CM.re[pid]={cid:r.id,uid:c.uid,pseudo:nom};
  CM.reOuv=CM.reOuv||{};
  if(r!==c&&!CM.reOuv[pid+':'+r.id]){CM.reOuv[pid+':'+r.id]=true;cmComsRendre(pid)}
  cmReBandeaux(pid);
  var i=cmChamp(pid,el);
  if(i){
    var pre=c.uid===sfMoi()?'':'@'+nom.replace(/\s+/g,'')+' ', reste=i.value.replace(/^@[\wÀ-ÿ.\-]+\s*/,'');
    i.value=pre+reste; i.parentNode.classList.toggle('plein',!!i.value.trim());
    try{i.focus({preventScroll:true});i.setSelectionRange(i.value.length,i.value.length)}catch(_){}
    i.scrollIntoView({block:'nearest',behavior:cmCalme()?'auto':'smooth'});
  }
}
function cmReBandeauHTML(pid){
  var R=(CM.re||{})[pid]; if(!R)return '';
  return '<span>Réponse à <b>@'+esc(R.pseudo)+'</b></span><button type="button" class="cm-re-x" onclick="cmReAnnuler(\''+esc(pid)+'\')" aria-label="Ne plus répondre à '+esc(R.pseudo)+'">'+cmI('croix')+'</button>';
}
function cmReBandeaux(pid){
  var R=(CM.re||{})[pid];
  document.querySelectorAll('[id="sf-re-'+pid+'"]').forEach(function(b){b.hidden=!R;b.innerHTML=cmReBandeauHTML(pid)});
  document.querySelectorAll('[id="sf-ci-'+pid+'"]').forEach(function(i){
    i.placeholder=R?'Ta réponse à '+R.pseudo+'…':'Ajoute un commentaire…';
    i.setAttribute('aria-label',R?'Ta réponse à '+R.pseudo:'Ton commentaire');
  });
}
// Ne plus répondre (la croix du bandeau, Échap) : la mention préremplie s'en va, sauf après l'envoi (garder).
function cmReAnnuler(pid,garder){
  var R=(CM.re||{})[pid]; if(!R)return false;
  delete CM.re[pid];
  if(!garder)document.querySelectorAll('[id="sf-ci-'+pid+'"]').forEach(function(i){
    var pre='@'+String(R.pseudo).replace(/\s+/g,'')+' ';
    if(i.value.indexOf(pre)===0)i.value=i.value.slice(pre.length);
    i.parentNode.classList.toggle('plein',!!i.value.trim());
  });
  cmReBandeaux(pid);
  if(!garder){var i=cmChamp(pid);if(i&&document.activeElement&&document.activeElement.closest&&document.activeElement.closest('.cm-ajout-re'))i.focus()}
  return true;
}
function sfAller(pid){
  spFermer(true); if(CM.pv)cmPostFermer();
  soc.onglet='fil'; sf.filtre='tous'; sf.tag=''; sf.sec='tout'; renderCommu();
  const el=document.getElementById('sf-p-'+pid);
  if(el){el.classList.add('cm-in');CM.vus[pid]=1;el.scrollIntoView({block:'start',behavior:cmCalme()?'auto':'smooth'});el.classList.remove('cm-eclaire');void el.offsetWidth;el.classList.add('cm-eclaire')}
  else cmPostOuvrir(pid);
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
              t=sfTrL(t);
              return '<div style="--k:'+k+'"><span>'+esc(t[0])+'</span><em class="'+(t[1]==='S'?'s':'l')+'">'+(t[1]==='S'?'Short':'Long')+'</em>'+(mq?'':'<b class="'+tvCls(t[2])+'">'+tvSigne(t[2])+'</b>')+'</div>';
            }).join('')+'</div>':'')
        +'</div>'
      +'</div>'
      +(st.moi?'<button type="button" class="cm-btn cm-dore cm-sv-go" onclick="sfComposer(true)">'+cmI('courbe')+'Publier cette séance</button>'
        :'<button type="button" class="cm-btn cm-sv-go" onclick="sfStoryFermer();sfProfil(\''+esc(st.uid)+'\')">Voir le profil</button>'
          +(typeof cmsStoryReponseHTML==='function'?cmsStoryReponseHTML(st):''))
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
  // En écrivant une réponse (vivant.js), les flèches et l'espace restent au champ.
  if(e.key!=='Escape'&&e.target&&e.target.closest&&e.target.closest('input,textarea'))return;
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
    if(currentView==='commu'&&soc.onglet==='fil'){const h=document.querySelector('#soc-host .cm-st');if(h){const x=(h.querySelector('.cm-stories')||{}).scrollLeft||0;sfConstruireStories();h.outerHTML=sfStoriesHTML();const r=document.querySelector('#soc-host .cm-stories');if(r){r.scrollLeft=x;cmStBords(r)}}}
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
/* Refaits le 19 octobre 2026 (« le mur et Explorer comme sur Instagram, en mieux ») : l'en-tête équilibré (la photo,
   le pseudo et sa série, les trois nombres, la bio, ses prop firms ; ses 4 dernières semaines en petite carte de
   chaleur à droite), les records à la une en bulles, les onglets, le mur de vignettes. Aucun montant hors d'une
   séance publiée (data-montant="seance") ou d'un payout partagé. */
/* La photo de profil, ronde (choix de l'utilisateur, 18 octobre 2026 : « arrondie, donc ronde ») ; le nom de la
   fonction reste celui du blason d'autrefois. */
function svBouclier(uid,nom,cls){
  return '<span class="cm-ro '+(cls||'')+'">'+cmAv(uid,nom,'',false)+'</span>';
}
/* Les 4 dernières semaines, une petite carte de chaleur : une pastille pleine par jour tradé (verte ou rouge), un
   point blanc au cœur les jours de payout certifié, un petit point gris sans séance, aujourd'hui cerclé ; les jours
   qui restent de la semaine en points plus discrets (la grille reste un rectangle de 7 × 4). */
function svCal4HTML(jours){
  const ajd=todayISO(), auj=new Date(ajd+'T00:00:00');
  const lun=new Date(auj); lun.setDate(auj.getDate()-((auj.getDay()+6)%7)-21);
  var nv=0,nr=0;
  var h='<div class="cm-c4-j" aria-hidden="true">'+['L','M','M','J','V','S','D'].map(function(l){return '<span>'+l+'</span>'}).join('')+'</div>';
  for(var w=0;w<4;w++){
    h+='<div class="cm-c4-l">';
    for(var d=0;d<7;d++){
      const x=new Date(lun); x.setDate(lun.getDate()+w*7+d);
      const iso=spIso(x), j=jours[iso]||{};
      if(x>auj){h+='<span class="fut" aria-hidden="true"><i class="f"></i></span>';continue}
      if(j.pnl>0)nv++; else if(j.pnl<0)nr++;
      const lib=iso===ajd?'Aujourd’hui':x.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});
      h+='<span'+(iso===ajd?' class="auj"':'')+' data-tip="'+esc(lib+(j.pnl?(j.pnl>0?' · jour vert':' · jour rouge'):' · pas de séance')+(Number(j.pay)>0?' · payout certifié':''))+'">'
        +(j.pnl?'<i class="'+(j.pnl>0?'g':'r')+(Number(j.pay)>0?' pay':'')+'" style="--n:'+(w*7+d)+'"></i>':'<i class="o'+(Number(j.pay)>0?' pay':'')+'"></i>')+'</span>';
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
  // Les mois sous les barres : un nom par mois ; le premier mois, entamé, laisse sa place au suivant s'il est trop près
  // (semaine par semaine, deux noms à moins de trois barres l'un de l'autre se chevauchaient : « oct » et « nov »).
  var C=[], der=-1;
  seaux.forEach(function(s,i){if(s.d.getMonth()!==der){der=s.d.getMonth();C.push({i:i,t:s.d.toLocaleDateString('fr-FR',{month:'short'}).replace('.','')+(s.d.getMonth()===0?' '+String(s.d.getFullYear()).slice(2):'')})}});
  if(gran==='sem')C=C.filter(function(c,k){return !(C[k+1]&&C[k+1].i-c.i<3)});
  const mois=C.map(function(c){return '<span style="left:'+((c.i+.5)/seaux.length*100).toFixed(2)+'%">'+c.t+'</span>'}).join('');
  const tot=seaux.reduce(function(a,s){return a+s.v},0);
  const b=function(v,l,cle){const on=(cle==='m'?mode:gran)===v;return '<button type="button" role="tab" aria-selected="'+on+'" class="'+(on?'on':'')+'" onclick="sf.'+(cle==='m'?'svMode':'svGran')+'=\''+v+'\';renderCommu()">'+l+'</button>'};
  return '<div class="cm-histo">'
    +'<div class="cm-histo-tete"><b>'+tot+'</b><span>'+(tot>1?libs:lib)+' sur 12 mois</span></div>'
    +'<div class="cm-histo-ctl"><div class="cm-rail mini" data-pil="hm" role="tablist" aria-label="Ce que comptent les barres"><i class="cm-pil" aria-hidden="true"></i>'+b('seances','Séances','m')+b('verts','Jours verts','m')+b('payouts','Payouts','m')+'</div>'
      +'<div class="cm-rail mini" data-pil="hg" role="tablist" aria-label="Le pas"><i class="cm-pil" aria-hidden="true"></i>'+b('sem','Semaines','g')+b('mois','Mois','g')+'</div></div>'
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
/* Un trophée, à la manière des récompenses d'Apple Forme : la médaille dans son anneau ; pas encore gagné, l'anneau
   se remplit (gris : ce n'est ni un gain ni une perte) ; gagné, la médaille s'éclaire. */
function cmTropheeHTML(t,i,court){
  var p=t.ok?1:Math.max(0,Math.min(1,t.max?t.v/t.max:0)), R=24, L=2*Math.PI*R;
  return '<div class="cm-tr'+(t.ok?' ok':'')+'" style="--k:'+i+'">'
    +'<span class="cm-tr-m"><svg class="cm-tr-an" viewBox="0 0 56 56" aria-hidden="true"><circle class="pi" cx="28" cy="28" r="'+R+'"/>'
      +(p>0?'<circle class="pa" cx="28" cy="28" r="'+R+'"'+(p<1?' stroke-dasharray="'+Math.max(2,L*p).toFixed(1)+' '+L.toFixed(1)+'"':'')+'/>':'')+'</svg>'
      +cmI('trophee')+'</span>'
    +'<b>'+esc(t.nom)+'</b><small>'+(t.ok?'Débloqué':esc(t.but))+'</small>'
    +(t.ok?'<em class="cm-tr-ok">'+cmI('check')+(court?'':'Gagné')+'</em>'
      :'<em class="cm-tr-n" role="img" aria-label="'+Math.min(t.v,t.max)+' sur '+t.max+'">'+Math.min(t.v,t.max)+' / '+t.max+'</em>')
  +'</div>';
}
function spTropheesHTML(L){return '<div class="cm-tro tout">'+L.map(function(t,i){return cmTropheeHTML(t,i)}).join('')+'</div>'}
/* ═══ LE MUR (le profil, Explorer) : une vignette carrée par publication ═══
   Chaque tuile est une vignette composée selon ce qu'elle porte (refaite le 19 octobre 2026) :
     · une séance (et un graphique relié au compte) : sa courbe sur toute la largeur, au milieu, en trait plein et
       épais ; le jour en haut, le net publié en grand en bas (vert ou rouge plein), ses trades et sa réussite ;
     · un payout : son certificat en image, sinon une affiche (le logo de la firme, le montant en vert, « Certifié ») ;
       un challenge validé de même ;
     · une image : en couverture, qui paraît en fondu une fois chargée ;
     · une annonce : une affiche typographique (l'heure en grand, le titre, le jour) ; une news : son titre ;
     · un texte : une citation.
   Une grande tuile (2 × 2, Explorer) est la même vignette en affiche (ses tailles suivent la tuile : requêtes de
   conteneur). Au survol, le voile et les likes / commentaires ; le symbole d'en haut à droite dit un carrousel, un
   graphique, un certificat, un repartage. Une tuile paraît en fondu la première fois qu'on la voit (CM.tVus). */
function cmTNet(v){return cmCourt(v).replace(/^-/,'−')}
function cmTCourbe(pts){
  var L=(pts||[]).map(Number).filter(function(v){return isFinite(v)}); if(L.length<2)return '';
  var mn=Math.min.apply(null,L.concat([0])), mx=Math.max.apply(null,L.concat([0])), rg=(mx-mn)||1;
  var X=function(i){return 100*i/(L.length-1)}, Y=function(v){return 4+92*(1-(v-mn)/rg)}, z=Y(0), fin=L[L.length-1];
  return '<svg class="cm-t-cv '+(fin>0?'hausse':fin<0?'baisse':'nul')+'" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'
    +'<line class="z" x1="0" x2="100" y1="'+z.toFixed(2)+'" y2="'+z.toFixed(2)+'"/>'
    +'<path class="l" d="'+chLisse(L.map(function(v,i){return [X(i),Y(v)]}))+'"/></svg>';
}
function cmTuileHTML(p,o){
  o=o||{};
  var E=cmEnv(p), rp=E.rp, src=rp&&socPost(rp.pid)?socPost(rp.pid):p, Es=rp?cmEnv(src):E, s=Es.s;
  var n=sfLikes(p).length, c=p.nCom||0, nom=p.pseudo||sf.noms[p.uid]||'Trader', C=CM_CATS[cmCat(src)]||CM_CATS.analyse;
  var corps='', cls='', mt='', badge='', quoi='';
  // Une séance vérifiée (ses trades viennent de Tradovate) : le sceau à côté de son jour.
  var vrf=typeof cmVerifiee==='function'&&(cmVerifiee(Es.g)||cmVerifiee(s)), sc=vrf?'<i class="cm-tuile-v" aria-hidden="true">'+cmI('certif')+'</i>':'';
  var image=function(){
    var deja=!!(window.socImgCache&&socImgCache[src.id]);
    // l'image entière (jamais coupée), posée sur sa copie floutée quand son format n'est pas celui de la tuile
    var im=function(fd){return '<img class="cm-t-img'+(fd?' cm-t-fd':'')+(deja?' ok':'')+'" data-pid="'+esc(src.id)+'" alt=""'+(fd?' aria-hidden="true"':'')+(deja?'':' onload="this.classList.add(\'ok\')"')+'/>'};
    return '<span class="cm-t-ph" aria-hidden="true">'+cmI('image')+'</span>'+im(true)+im(false);
  };
  if(Es.pay||Es.chal){
    var x=Es.pay||Es.chal, pay=!!Es.pay;
    mt='payout'; badge=pay?(x.cert?'certif':'payout'):'check';
    quoi=(pay?'payout'+(x.f?' '+x.f:'')+(x.v?' de '+cmUsd(x.v):'')+(x.cert?', certifié':''):'challenge validé'+(x.f?' chez '+x.f:''));
    if(src.img){cls='img pay';corps=image()}
    else{
      cls='pay affiche';
      corps='<span class="cm-t-lg">'+(fLogo(x.f)||cmI(pay?'payout':'check'))+'</span>'
        +'<span class="cm-t-bas"><em class="cm-t-k">'+(pay?'Payout':'Challenge')+'</em>'
          +'<b class="cm-t-v pos">'+(pay&&x.v?cmUsd(x.v):pay?'Payé':'Validé')+'</b>'
          +'<em class="cm-t-m">'+esc([x.c||x.f,cmDateC(x.d),!pay&&x.se?cmPl(x.se,'séance'):''].filter(Boolean).join(' · '))+'</em>'
          +(pay?'<span class="cm-t-cert'+(x.cert?' ok':'')+'">'+(x.cert?cmI('certif')+'Certifié':'Sans certificat')+'</span>':'')
        +'</span>';
    }
  }
  // Le bilan du mois : le mois, le net (ou le total des payouts quand le net n'est pas montré), ce qu'il compte.
  else if(Es.bil&&!src.img){
    var Bl=Es.bil, aN=Bl.net!=null, v=aN?Number(Bl.net)||0:Number(Bl.pay)||0;
    mt='bilan'; badge='histo'; cls='pay affiche bil';
    quoi='bilan '+(typeof cmBilNom==='function'?cmBilNom(Bl.m).toLowerCase():Bl.m)+(Bl.pay!=null?', '+cmUsd(Bl.pay)+' de payouts':'')+(aN?', '+cmBilSigne(v)+' net':'');
    corps='<span class="cm-t-lg">'+cmI('histo')+'</span>'
      +'<span class="cm-t-bas"><em class="cm-t-k">Bilan · '+esc(typeof cmBilNom==='function'?cmBilNom(Bl.m):Bl.m)+'</em>'
        +'<b class="cm-t-v '+(aN?tvCls(v):'pos')+'">'+(aN?cmBilSigne(v):cmUsd(v))+'</b>'
        +'<em class="cm-t-m">'+(aN?(Bl.pay!=null?cmUsd(Bl.pay)+' de payouts · net':'Net du mois'):cmPl(Bl.n||0,'payout')+' reçu'+((Bl.n||0)>1?'s':''))+'</em>'
      +'</span>';
  }
  else if(s||Es.g){
    var G=s?null:cmGStats(Es.g), net=s?Number(s.net)||0:G.net, iso=s?s.iso:Es.g.iso, nT=s?s.n:G.n, win=s?s.win:G.win;
    var sym=Es.g&&Es.g.sym?String(Es.g.sym):'', titre=s&&s.titre?String(s.titre):'';
    // la vignette : le graphique de la séance en petit (cmVgVoir), quand la publication porte son graphique
    var vg=typeof cmVgG==='function'&&cmVgG(src)?String(src.id):'';
    cls='s '+(net>0?'hausse':net<0?'baisse':'nul')+(vg?' a-vg':'')+(titre?' a-ti':''); mt='seance'; badge=Es.g?'bougies':'';
    quoi=(titre||'séance')+', '+sfJourCourt(iso)+', '+tvSigne(net)+(nT?', '+cmPl(nT,'trade'):'');
    // Explorer : qui l'a publiée, en tête (le jour passe dans la ligne du bas) ; un mur : son jour
    var tete=o.auteur?cmTQuiHTML(src)+sc:'<span class="cm-tuile-d">'+esc(sfJourCourt(iso))+sc+'</span>';
    corps='<span class="cm-t-h'+(o.auteur?' au':'')+'">'+tete+(sym?'<em class="cm-t-sym">'+esc(sym)+'</em>':'')+'</span>'
      +(titre?'<b class="cm-t-ti">'+esc(titre)+'</b>':'')
      +(vg?'<span class="cm-vg" data-vg="'+esc(vg)+'" aria-hidden="true"></span>':'')
      +cmTCourbe(s?s.pts:G.pts)
      +'<span class="cm-t-bas"><b class="cm-t-net '+tvCls(net)+'">'+cmTNet(net)+'</b>'
        +(nT?'<em class="cm-t-st">'+cmPl(nT,'trade')+(win!=null?' · '+win+' % de réussite':'')+(o.auteur?'<span class="cm-t-std"> · '+esc(sfJourCourt(iso))+'</span>':'')+'</em>'
          :o.auteur?'<em class="cm-t-st">'+esc(sfJourCourt(iso))+'</em>':'')+'</span>';
  }
  else if(src.img){cls='img';corps=image();badge=cmNi(src)>1?'images':'';quoi=cmNi(src)>1?cmNi(src)+' images':'une image'}
  // Un sondage (vivant.js) : la question en grand et ses réponses en barres grises pleines.
  else if(Es.sd&&typeof cmsLire==='function'&&cmsLire(src)){
    var Sd=cmsLire(src), Cd=cmsComptes(src,Sd.o.length), td=Cd.reduce(function(a2,b2){return a2+b2},0);
    cls='ev sd'; badge='sondage'; quoi='sondage : '+Sd.q+(td?', '+cmPl(td,'vote'):'');
    corps='<em class="cm-t-sur">'+cmI('sondage')+'<span>Sondage</span></em>'
      +'<b class="cm-t-ti">'+esc(Sd.q)+'</b>'
      +'<span class="cm-t-sd">'+Sd.o.slice(0,3).map(function(v,k){var pc=td?Math.round(Cd[k]/td*100):0;
          return '<i style="--p:'+pc+'%"><span>'+esc(v)+'</span>'+(td?'<b>'+pc+' %</b>':'')+'</i>'}).join('')+'</span>'
      +'<em class="cm-t-m">'+(td?cmPl(td,'vote'):'Pas encore de vote')+'</em>';
  }
  else if(Es.ev){
    var ev=Es.ev, news=ev.k==='news';
    cls='ev'+(news?' news':'');
    quoi=(news?'news':'annonce')+' : '+(ev.fr||ev.t||'');
    var sx=news?'':(ev.pays?' · '+ev.pays:'')+(ev.imp?' · '+cmImpact(ev.imp):'');
    corps='<em class="cm-t-sur">'+cmI(news?'bulle':'calendrier')+'<span>'+esc(news?(ev.urg?'News · urgent':'News'):'Annonce')+(sx?'<i class="cm-t-sur-x">'+esc(sx)+'</i>':'')+'</span></em>'
      +(!news&&ev.h?'<b class="cm-t-heure">'+esc(ev.h)+'</b>':'')
      +'<b class="cm-t-ti" lang="'+(ev.fr?'fr':'en')+'">'+esc(ev.fr||ev.t||'')+'</b>'
      +'<em class="cm-t-m">'+esc(cmJourHeure(ev.j,news?ev.h:''))+'</em>';
  }
  else{
    var t=(sfTexte(src)||sfTexte(p)).trim();
    // la citation prend la place qu'il lui faut : un mot court s'écrit plus grand, un long plus petit
    cls='texte'+(t.length<=72?' court':t.length>170?' long':'');
    quoi='« '+t.slice(0,80)+(t.length>80?'…':'')+' »';
    // Explorer : son auteur au pied, la catégorie dans le symbole d'en haut à droite ; un mur : la catégorie
    if(o.auteur)badge=C.ic;
    corps='<span class="cm-t-q" aria-hidden="true">“</span><p class="cm-t-p">'+esc(t.slice(0,240))+'</p>'
      +(o.auteur?'<em class="cm-t-cat cm-t-au-b">'+cmTQuiHTML(src)+'<i>· '+esc(C.l)+'</i></em>':'<em class="cm-t-cat">'+cmI(C.ic)+esc(C.l)+'</em>');
  }
  if(rp)badge='repartage';
  var lib=(rp?'Repartage de '+(rp.pseudo||'un trader')+' · ':'')+C.l+(vrf&&mt==='seance'?' vérifiée':'')+' de '+nom+(quoi?' · '+quoi:'')+' · '+cmPl(n,'like')+', '+cmPl(c,'commentaire');
  var at=!CM.tVus[p.id]&&!cmCalme();
  return '<button type="button" class="cm-tuile '+cls+(o.big?' big':'')+(at?' cm-t-at':'')+'" data-pid="'+esc(p.id)+'" onclick="cmPostOuvrir(\''+esc(p.id)+'\''+(o.liste?',\''+esc(o.liste)+'\'':'')+')"'+(mt?' data-montant="'+mt+'"':'')+' aria-label="'+esc(lib)+'">'
    +corps+(badge?'<span class="cm-tuile-b" aria-hidden="true">'+cmI(badge)+'</span>':'')
    +'<em class="cm-tuile-n" aria-hidden="true"><span>'+cmI('coeurp')+n+'</span><span>'+cmI('bulle')+c+'</span></em></button>';
}
/* Les tuiles paraissent en fondu la première fois qu'on les voit (une seule fois : un mur redessiné les rend telles
   quelles) ; celles d'une même rangée, en cascade légère. */
CM.tVus=CM.tVus||{};
function cmTuilesVoir(root){
  if(typeof cmVgVoir==='function')try{cmVgVoir(root)}catch(e){console.warn('vignettes :',e)}
  var L=(root||document).querySelectorAll('.cm-tuile.cm-t-at:not(.cm-t-vu)'); if(!L.length)return;
  var fini=function(e){e.classList.remove('cm-t-at','cm-t-vu');e.style.removeProperty('--k')};
  var voir=function(e,k){
    if(e.dataset.pid)CM.tVus[e.dataset.pid]=1;
    e.style.setProperty('--k',Math.min(k,8));
    e.classList.add('cm-t-vu');
    e.addEventListener('animationend',function(){fini(e)},{once:true});
    setTimeout(function(){fini(e)},900);
  };
  if(cmCalme()||!('IntersectionObserver' in window)){L.forEach(function(e){if(e.dataset.pid)CM.tVus[e.dataset.pid]=1;fini(e)});return}
  if(!CM.tObs)CM.tObs=new IntersectionObserver(function(es,ob){var k=0;es.forEach(function(en){if(!en.isIntersecting)return;ob.unobserve(en.target);voir(en.target,k++)})},{threshold:0,rootMargin:'0px 0px -4% 0px'});
  L.forEach(function(e){CM.tObs.observe(e)});
}
/* ═══ LA VIGNETTE D'UNE SÉANCE (23 octobre 2026, capture de l'utilisateur sur « À explorer » : « il faut changer le
   design ici aussi ») ═══
   Une séance publiée avec son graphique se montre en petit telle qu'elle est dans sa publication : les bougies de son
   contrat (l'unité et le cadrage du graphique publié — le même relevé, gardé : ouvrir la publication ne le relit pas), ses
   entrées et ses sorties (le triangle bleu d'un achat, rouge d'une vente ; le trait vert d'un trade gagnant, rouge d'un
   perdant) et, sous les bougies, la courbe du P&L de la séance en marches (verte au-dessus de zéro, rouge en dessous). En
   SVG, d'un seul tenant (une dizaine de chemins quelle que soit la séance : léger même sur un mur de 300 publications), aux
   couleurs des feuilles (le mode clair suit tout seul). Lue un peu avant qu'on la voie, dessinée quand on la voit ; la
   première fois, elle se dévoile de gauche à droite (rien en mouvement réduit). Sans bougies (une séance d'autrefois, un
   contrat inconnu, la source muette), la courbe de la séance revient à sa place. */
CM.vgM=CM.vgM||{}; CM.vgAtt=CM.vgAtt||{}; CM.vgVus=CM.vgVus||{};
// L'auteur d'une publication dans une tuile d'Explorer : sa photo (ou ses initiales à sa teinte) et son pseudo.
function cmTQuiHTML(p){
  var nom=(p&&(p.pseudo||sf.noms[p.uid]))||'Trader';
  return '<span class="cm-t-av">'+cmAv(p&&p.uid,nom,'',false)+'</span><span class="cm-tuile-d"><b>'+esc(nom)+'</b></span>';
}
// Le graphique d'une publication, s'il a ses trades et son jour.
function cmVgG(p){
  var E=p&&cmEnv(p), g=E&&E.g;
  return g&&typeof g==='object'&&Array.isArray(g.t)&&g.t.length&&/^\d{4}-\d{2}-\d{2}/.test(String(g.iso||''))?g:null;
}
function cmVgOk(pid){return Object.prototype.hasOwnProperty.call(CM.vgM,pid)}
function cmVgModele(pid){
  if(cmVgOk(pid))return Promise.resolve(CM.vgM[pid]);
  if(CM.vgAtt[pid])return CM.vgAtt[pid];
  var pr=(async function(){
    var g=cmVgG(socPost(pid)); if(!g||typeof sgCharger!=='function'||typeof sgUtc!=='function')return null;
    var L=cmGTrades(g), tz=(typeof SC_TZ==='object'&&SC_TZ[g.tz])||'Europe/Paris', iso=String(g.iso).slice(0,10);
    var racine=g.sym||(typeof scRacine==='function'?scRacine(L):''); if(!racine)return null;
    var T=[];
    L.forEach(function(t){
      var e=sgUtc(iso,t.t0,tz); if(!isFinite(e)||!isFinite(t.ent)||!isFinite(t.sor))return;
      T.push({e:e,x:e+Math.max(0,Number(t.sec)||0),sens:t.sens,ent:+t.ent,sor:+t.sor,net:Number(t.net)||0,qty:Number(t.qty)||1});
    });
    if(!T.length)return null;
    var de=Math.min.apply(null,T.map(function(x){return x.e})), a=Math.max.apply(null,T.map(function(x){return x.x}));
    var D=await sgCharger(racine,typeof sgTfDefaut==='function'?sgTfDefaut(iso):'5m',de,a);
    if(!D||D.erreur||!Array.isArray(D.bougies)||!D.bougies.length)return null;
    var pas=((typeof SG_TF!=='undefined'?SG_TF:[]).find(function(x){return x[0]===D.tf})||[0,{'2m':120,'30m':1800}[D.tf]||300])[1];
    // le cadrage du graphique publié (sgCreer) : la séance et, de chaque côté, 40 % de sa durée (8 bougies au moins)
    var m=pas*Math.max(8,Math.round((a-de)/pas*.4)), t0=Math.floor(de/pas)*pas-m, t1=Math.floor(a/pas)*pas+m;
    var B=D.bougies.filter(function(b){return b[0]>=t0&&b[0]<=t1&&isFinite(b[1])&&isFinite(b[2])&&isFinite(b[3])&&isFinite(b[4])});
    if(B.length<3)return null;
    var cn=0, cum=[{t:B[0][0],n:0}];
    T.slice().sort(function(u,v){return u.x-v.x}).forEach(function(x){cn+=x.net;cum.push({t:x.x,n:Math.round(cn*100)/100})});
    return {B:B,pas:pas,T:T,cum:cum};
  })();
  CM.vgAtt[pid]=pr;
  return pr.then(function(M){CM.vgM[pid]=M;delete CM.vgAtt[pid];return M},function(){CM.vgM[pid]=null;delete CM.vgAtt[pid];return null});
}
// Le dessin, à la taille de sa place (w × h en pixels CSS) : les bougies en haut ; dessous (bande), la courbe du P&L.
// o (facultatif) : hk, la part de la hauteur des bougies, et b0, où commence la bande (« À la une » d'Explorer).
function cmVgSvg(M,w,h,bande,o){
  // Une longue séance : ses bougies regroupées par k (une bougie de 5 min devient une de 10, 15…) pour qu'elles gardent
  // 5 px au moins — la vignette reste lisible, sa forme ne change pas.
  var B=M.B, pas=M.pas, k=Math.max(1,Math.ceil(B.length/Math.max(12,Math.floor(w/5))));
  if(k>1){
    var R=[];
    for(var i=0;i<B.length;i+=k){var g=B.slice(i,i+k);R.push([g[0][0],g[0][1],Math.max.apply(null,g.map(function(b){return b[2]})),Math.min.apply(null,g.map(function(b){return b[3]})),g[g.length-1][4]])}
    B=R; pas=pas*k;
  }
  var n=B.length, cw=w/n, f=function(v){return Math.round(v*10)/10};
  var hk=bande?h*((o&&o.hk)||.74):h, b0=h*((o&&o.b0)||.8), bh=h-b0, lo=Infinity, hi=-Infinity;
  B.forEach(function(b){if(b[3]<lo)lo=b[3];if(b[2]>hi)hi=b[2]});
  M.T.forEach(function(x){lo=Math.min(lo,x.ent,x.sor);hi=Math.max(hi,x.ent,x.sor)});
  var pad=(hi-lo)*.07||1; lo-=pad; hi+=pad;
  var Y=function(v){return (hi-v)/(hi-lo)*hk};
  // l'abscisse d'un instant : sa bougie, puis la part écoulée de la bougie (comme sgTradesPrimitive)
  var X=function(t){
    var l=0, r=n-1, k=-1; while(l<=r){var mi=(l+r)>>1;if(B[mi][0]<=t){k=mi;l=mi+1}else r=mi-1}
    return k<0?0:Math.min(w,(k+Math.max(0,Math.min(1,(t-B[k][0])/pas)))*cw);
  };
  var bw=Math.max(1,cw*.62), cu='', cd='', wu='', wd='', gr='';
  B.forEach(function(b,i){
    var xc=(i+.5)*cw, y1=Y(Math.max(b[1],b[4])), y2=Y(Math.min(b[1],b[4]));
    var corps='M'+f(xc-bw/2)+' '+f(y1)+'h'+f(bw)+'v'+f(Math.max(1,y2-y1))+'h'+f(-bw)+'z', meche='M'+f(xc)+' '+f(Y(b[2]))+'V'+f(Y(b[3]));
    if(b[4]>=b[1]){cu+=corps;wu+=meche}else{cd+=corps;wd+=meche}
  });
  [.25,.5,.75].forEach(function(k){gr+='M0 '+f(hk*k)+'H'+f(w)});
  // les trades : le trait de l'entrée à la sortie (sur un liseré sombre, lisible sur les bougies), puis les triangles —
  // l'entrée d'un long et la sortie d'un short sont des achats (bleus, pointe en haut), le reste des ventes (rouges)
  var tk='', tg='', tr='', ab='', ar='', s=Math.max(3,Math.min(7,cw*.5)), avecTri=w/M.T.length>=6;
  var tri=function(x,y,haut){var d=haut?s*1.6:-s*1.6;return 'M'+f(x)+' '+f(y)+'L'+f(x-s)+' '+f(y+d)+'L'+f(x+s)+' '+f(y+d)+'z'};
  M.T.forEach(function(x){
    var xe=X(x.e), xx=X(x.x), ye=Y(x.ent), yx=Y(x.sor), l='M'+f(xe)+' '+f(ye)+'L'+f(xx)+' '+f(yx);
    tk+=l; if(x.net>=0)tg+=l; else tr+=l;
    if(avecTri){if(x.sens!=='S'){ab+=tri(xe,ye,true);ar+=tri(xx,yx,false)}else{ar+=tri(xe,ye,false);ab+=tri(xx,yx,true)}}
  });
  var bd='';
  if(bande){
    var C=M.cum, mn=0, mx=0; C.forEach(function(c){if(c.n<mn)mn=c.n;if(c.n>mx)mx=c.n});
    var rg=(mx-mn)||1, BY=function(v){return b0+bh*.1+(mx-v)/rg*bh*.8}, z=BY(0), pg='', pr='';
    var trait=function(v,d){if(v>0)pg+=d;else if(v<0)pr+=d};
    // en marches : à plat jusqu'à la sortie d'un trade, puis la marche (coupée à zéro quand elle le traverse)
    var hor=function(x1,x2,v){if(x2>x1)trait(v,'M'+f(x1)+' '+f(BY(v))+'H'+f(x2))};
    var ver=function(x,v1,v2){
      if(v1===v2)return;
      if((v1>=0&&v2>=0)||(v1<=0&&v2<=0)){trait(v1||v2,'M'+f(x)+' '+f(BY(v1))+'V'+f(BY(v2)));return}
      trait(v1,'M'+f(x)+' '+f(BY(v1))+'V'+f(z)); trait(v2,'M'+f(x)+' '+f(z)+'V'+f(BY(v2)));
    };
    var px=0, pv=0;
    C.forEach(function(c,i){if(!i)return;var xa=X(c.t);hor(px,xa,pv);ver(xa,pv,c.n);px=xa;pv=c.n});
    hor(px,w,pv);
    bd='<g class="bd"><path class="z" d="M0 '+f(z)+'H'+f(w)+'"/><path class="bg" d="'+pg+'"/><path class="br" d="'+pr+'"/></g>';
  }
  return '<svg class="cm-vg-s" viewBox="0 0 '+f(w)+' '+f(h)+'" preserveAspectRatio="none" focusable="false" aria-hidden="true">'
    +'<path class="gr" d="'+gr+'"/>'
    +'<g class="k"><path class="wu" d="'+wu+'"/><path class="wd" d="'+wd+'"/><path class="cu" d="'+cu+'"/><path class="cd" d="'+cd+'"/></g>'
    +'<g class="tt"><path class="tk" d="'+tk+'"/><path class="tg" d="'+tg+'"/><path class="tr" d="'+tr+'"/><path class="ab" d="'+ab+'"/><path class="ar" d="'+ar+'"/></g>'
    +bd+'</svg>';
}
// Pose la vignette d'une tuile (anim : elle se dévoile) ; sans bougies, la courbe de la séance revient.
function cmVgPoser(el,anim){
  var c=el&&el.querySelector('.cm-vg'); if(!c)return;
  if(CM.vgRo)CM.vgRo.observe(c);
  var M=CM.vgM[c.dataset.vg];
  if(!M){el.classList.add('vg-ko');return}
  var r=c.getBoundingClientRect(); if(r.width<24||r.height<24)return;
  var bande=r.width>170;
  c.innerHTML=cmVgSvg(M,r.width,r.height,bande);
  c.dataset.ar=(r.height/r.width).toFixed(3); c.dataset.bd=bande?'1':'0';
  el.classList.add('vg');
  if(anim&&!cmCalme()){el.classList.add('vg-in');setTimeout(function(){el.classList.remove('vg-in')},1300)}
}
function cmVgLire(el){
  var c=el.querySelector('.cm-vg'), pid=c&&c.dataset.vg; if(!pid)return;
  cmVgModele(pid).then(function(){if(!el.isConnected||el.classList.contains('vg'))return;cmVgPoser(el,!CM.vgVus[pid]);CM.vgVus[pid]=1});
}
function cmVgVoir(root){
  root=root||document; if(!root.querySelectorAll)return;
  var L=root.querySelectorAll('.cm-tuile.a-vg:not(.vg):not(.vg-ko)'); if(!L.length)return;
  // une tuile qui change de forme (le téléphone tourné, une grande tuile) se redessine à sa nouvelle taille
  if(!CM.vgRo&&'ResizeObserver' in window)CM.vgRo=new ResizeObserver(function(es){
    es.forEach(function(en){
      var c=en.target, el=c.closest('.cm-tuile'); if(!el||!c.isConnected)return;
      var w=en.contentRect.width, h=en.contentRect.height; if(w<24||h<24||!cmVgOk(c.dataset.vg))return;
      if(!el.classList.contains('vg')||Math.abs(h/w-Number(c.dataset.ar||0))>.02||(w>170?'1':'0')!==c.dataset.bd)cmVgPoser(el,false);
    });
  });
  var neuves=[];
  L.forEach(function(el){var c=el.querySelector('.cm-vg');if(!c)return;if(cmVgOk(c.dataset.vg))cmVgPoser(el,false);else neuves.push(el)});
  if(!neuves.length)return;
  if(!('IntersectionObserver' in window)){neuves.forEach(cmVgLire);return}
  // lue un peu avant d'être vue (le relevé arrive à temps), dessinée quand on la voit (le dévoilement se voit)
  if(!CM.vgIoP)CM.vgIoP=new IntersectionObserver(function(es,ob){es.forEach(function(en){if(!en.isIntersecting)return;ob.unobserve(en.target);var c=en.target.querySelector('.cm-vg');if(c)cmVgModele(c.dataset.vg)})},{rootMargin:'480px 0px'});
  if(!CM.vgIo)CM.vgIo=new IntersectionObserver(function(es,ob){es.forEach(function(en){if(!en.isIntersecting)return;ob.unobserve(en.target);cmVgLire(en.target)})},{threshold:.15});
  neuves.forEach(function(el){CM.vgIoP.observe(el);CM.vgIo.observe(el)});
}
function cmMurHTML(L,cle,vide){
  CM.listes=CM.listes||{};
  if(!L.length)return '<div class="cm-mur-vide"><span class="cm-mur-vide-i">'+cmI('mur')+'</span><b>'+vide.t+'</b><span>'+vide.s+'</span>'+(vide.b||'')+'</div>';
  CM.listes[cle]=L.map(function(p){return p.id});
  // data-carre : les tuiles restent carrées (le filet des coins de v12.js n'arrondit pas un mur de bord à bord)
  return '<div class="cm-mur" data-carre>'+L.map(function(p){return cmTuileHTML(p,{liste:cle})}).join('')+'</div>';
}
/* Toutes les publications d'un membre (le fil n'en charge que les dernières de la communauté). */
async function cmMurCharger(uid){
  if(!uid||CM.murs[uid]||CM.murCh[uid])return;
  CM.murCh[uid]=1;
  var F=window.fbFns, l=[];
  try{
    if(!F.where)throw 0;
    var snap=await F.getDocs(F.query(F.collection(window.fbDb,'posts'),F.where('uid','==',uid),F.limit(300)));
    snap.forEach(function(x){var d=Object.assign({id:x.id},x.data());l.push((soc.posts||[]).find(function(p){return p.id===x.id})||d)});
    l.sort(function(a,b){return Number(b.cree||0)-Number(a.cree||0)});
  }catch(_){l=(soc.posts||[]).filter(function(p){return p.uid===uid})}
  CM.murs[uid]=l; delete CM.murCh[uid];
  if(currentView==='commu'&&soc.onglet==='profil'&&(sf.profil||sfMoi())===uid)renderCommu();
  cmOrigsCharger();
}
function cmMurVoir(){
  if(sf.svTab!=='apercu'){sf.svTab='apercu';renderCommu()}
  var m=document.getElementById('cm-ig-c'); if(m)m.scrollIntoView({block:'start',behavior:cmCalme()?'auto':'smooth'});
}
/* Les enregistrés (mon profil) : ceux du fil, les autres lus un à un. */
async function cmFavsCharger(){
  var fv=(socProfil().favoris||[]).slice(0,60), F=window.fbFns, manque=fv.filter(function(id){return !socPost(id)&&CM.favs[id]===undefined});
  if(!manque.length)return;
  manque.forEach(function(id){CM.favs[id]=null});
  await Promise.all(manque.map(function(id){return F.getDoc(F.doc(window.fbDb,'posts',id)).then(function(x){CM.favs[id]=x.exists()?Object.assign({id:id},x.data()):false}).catch(function(){CM.favs[id]=false})}));
  if(currentView==='commu'&&soc.onglet==='profil'&&sf.svTab==='enregistres')renderCommu();
}
/* ── Les records, en bulles rondes sous le profil (les « à la une » d'Instagram) : le chiffre en grand dans la bulle,
   son symbole au-dessus ; « L'année » montre ses 12 mois en barres, « Côte à côte » vos deux photos. ── */
function cmHlHTML(P,st,uid){
  // Les séances publiées (celles d'autrefois qui n'avaient que leur graphique comprises).
  var ss=P.posts.map(function(p){var E=cmEnv(p),G=!E.s&&E.g?cmGStats(E.g):null;
    return {p:p,s:E.s||(G?{iso:E.g.iso,net:G.net,n:G.n,win:G.win}:null)}}).filter(function(x){return x.s});
  var meil=ss.length?ss.reduce(function(a,b){return b.s.net>a.s.net?b:a}):null;
  var prec=ss.filter(function(x){return x.s.n>=3&&x.s.win!=null}).sort(function(a,b){return b.s.win-a.s.win})[0];
  var parSem={}, parMois={}, nPay=0;
  Object.keys(P.jours).forEach(function(i){
    var j=P.jours[i]||{};
    if(j.pnl){var d=new Date(i+'T00:00:00');d.setDate(d.getDate()-((d.getDay()+6)%7));var k=spIso(d);parSem[k]=(parSem[k]||0)+1}
    if(Number(j.pay)>0){var m=Number(j.pn)||1;parMois[i.slice(0,7)]=(parMois[i.slice(0,7)]||0)+m;nPay+=m}
  });
  var sem=Object.keys(parSem).sort(function(a,b){return parSem[b]-parSem[a]||(a<b?1:-1)})[0], mo=Object.keys(parMois).sort(function(a,b){return parMois[b]-parMois[a]||(a<b?1:-1)})[0];
  var moisL=function(m){return new Date(m+'-01T00:00:00').toLocaleDateString('fr-FR',{month:'long',year:'numeric'})};
  // L'année en douze barres (les séances de chaque mois), pour la bulle « L'année ».
  var auj=new Date(todayISO()+'T00:00:00'), an=[];
  for(var m=11;m>=0;m--){var a=new Date(auj.getFullYear(),auj.getMonth()-m,1), k=spIso(a).slice(0,7);an.push(Object.keys(P.jours).filter(function(i){return i.slice(0,7)===k&&P.jours[i].pnl}).length)}
  var anMx=Math.max.apply(null,an.concat([1]));
  var anSvg='<svg class="cm-hl-an" viewBox="0 0 36 20" aria-hidden="true">'+an.map(function(v,i){var h=v?Math.max(2,v/anMx*20):1.2;
    return '<rect x="'+(i*3).toFixed(1)+'" y="'+(20-h).toFixed(1)+'" width="2" height="'+h.toFixed(1)+'" rx=".9"'+(i===11?' class="der"':'')+'/>'}).join('')+'</svg>';
  var moi=sfMoi(), duo='<span class="cm-hl-duo" aria-hidden="true">'+cmAv(uid,P.nom,'',false)+cmAv(moi,sf.noms[moi]||'Moi','',false)+'</span>';
  var it=[
    {ic:'courbe',v:meil?cmTNet(meil.s.net):'',c:meil?tvCls(meil.s.net):'',l:'Meilleure séance',m:meil?'seance':'',tip:meil?'Sa meilleure séance publiée : '+tvSigne(meil.s.net)+', '+sfJourCourt(meil.s.iso):'Aucune séance publiée',go:meil?"cmPostOuvrir('"+esc(meil.p.id)+"')":''},
    {ic:'check',v:prec?prec.s.win+' %':'',l:'Précision',tip:prec?'Meilleure précision (3 trades et plus) : '+prec.s.win+' %, '+sfJourCourt(prec.s.iso)+' · '+cmPl(prec.s.n,'trade'):'Pas encore de séance publiée de 3 trades ou plus',go:prec?"cmPostOuvrir('"+esc(prec.p.id)+"')":''},
    {ic:'flamme',v:st.meilleure?st.meilleure+' j':'',l:'Série verte',tip:'Plus longue série de jours verts : '+cmPl(st.meilleure,'jour')},
    {ic:'calendrier',v:sem?String(parSem[sem]):'',l:'Semaine record',tip:sem?'Semaine la plus active : '+cmPl(parSem[sem],'séance')+', semaine du '+new Date(sem+'T00:00:00').toLocaleDateString('fr-FR',{day:'numeric',month:'long'}):'Pas encore de séance'},
    {ic:'certif',v:nPay?String(nPay):'',l:'Payouts certifiés',tip:'Payouts encaissés avec le certificat de la prop firm : '+nPay},
    {ic:'payout',v:mo?String(parMois[mo]):'',l:'Mois record',tip:mo?'Le mois aux payouts : '+cmPl(parMois[mo],'payout certifié','payouts certifiés')+' en '+moisL(mo):'Pas encore de payout certifié'},
    {ic:'histo',viz:anSvg,l:'L’année',tip:'L’année de trading : séances, jours verts et payouts, semaine par semaine',go:"cmAnneeOuvrir('"+esc(uid)+"')"}
  ];
  if(!P.moi)it.push({ic:'balance',viz:duo,l:'Côte à côte',tip:'Toi et '+P.nom+', côte à côte',go:"cmCoteOuvrir('"+esc(uid)+"')"});
  return '<div class="cm-hl" role="list" aria-label="'+(P.moi?'Tes records':'Ses records')+'">'+it.map(function(x,i){
    var vide=!x.v&&!x.viz;
    var d='<span class="cm-hl-r"><span class="cm-hl-in">'+(x.viz?x.viz:cmI(x.ic)+(x.v?'<b class="'+(x.c||'')+'">'+esc(x.v)+'</b>':''))+'</span></span><em>'+x.l+'</em>';
    return '<div class="cm-hl-li" role="listitem" style="--k:'+i+'">'+(x.go?'<button type="button" class="cm-hl-i'+(x.viz?' viz':'')+'" onclick="'+x.go+'" data-tip="'+esc(x.tip)+'" aria-label="'+esc(x.l+' : '+x.tip)+'"'+(x.m?' data-montant="'+x.m+'"':'')+'>'+d+'</button>'
      :'<span class="cm-hl-i'+(vide?' vide':'')+'" tabindex="0" data-tip="'+esc(x.tip)+'" aria-label="'+esc(x.l+' : '+x.tip)+'">'+d+'</span>')+'</div>';
  }).join('')+'</div>';
}
function cmFeuilleSimple(titre,id,corps,cls){
  CM.ed=null;
  cmCalqueOuvrir('<div class="cm-ov-fond" onclick="spFermer()"></div>'
    +'<div class="cm-sheet '+(cls||'')+'" role="dialog" aria-modal="true" aria-labelledby="cm-sh-t" tabindex="-1">'
      +'<header class="cm-sheet-h"><h3 id="cm-sh-t">'+titre+'</h3><button type="button" class="cm-rond" onclick="spFermer()" aria-label="Fermer" data-focus>'+cmI('croix')+'</button></header>'
      +'<div class="cm-sheet-b" id="'+id+'">'+corps+'</div></div>');
  cmPils(document.getElementById('sf-prof'));
}
function cmAnneeCorps(uid){return svHistoHTML(spDonnees(uid).jours).replace(/renderCommu\(\)/g,'cmAnneeMaj()')}
function cmAnneeOuvrir(uid){CM.annee=uid;var P=spDonnees(uid);cmFeuilleSimple('L’année de trading · '+esc(P.nom),'cm-an-b',cmAnneeCorps(uid),'cm-sheet-an')}
function cmAnneeMaj(){var b=document.getElementById('cm-an-b');if(b&&CM.annee){b.innerHTML=cmAnneeCorps(CM.annee);cmPils(b)}}
/* Côte à côte : ses chiffres et les miens (sans un montant) ; chaque ligne a ses deux barres, la meilleure en blanc. */
function cmCoteHTML(uid){
  var P=spDonnees(uid), st=spStats(P.jours), moi=sfMoi(), M=spDonnees(moi), sM=spStats(M.jours);
  var q=function(D){var de2=svIsoDec(todayISO(),-27), l=Object.keys(D.jours).filter(function(i){return i>=de2&&D.jours[i].pnl});
    var v=l.filter(function(i){return D.jours[i].pnl>0}).length;
    return {s:Math.round(l.length/4*10)/10,v:l.length?Math.round(v/l.length*100):null,t:Math.round(svTrades(D.uid,de2).length/4*10)/10}};
  var a=q(P), b=q(M);
  var ans=[];[P.jours,M.jours].forEach(function(J){Object.keys(J).forEach(function(i){var y=i.slice(0,4);if(ans.indexOf(y)<0)ans.push(y)})});
  ans.sort().reverse();
  var y=sf.svAn&&ans.indexOf(sf.svAn)>=0?sf.svAn:(ans[0]||todayISO().slice(0,4));
  var parAn=function(J){var s=0,p=0;Object.keys(J).forEach(function(i){if(i.slice(0,4)!==y)return;if(J[i].pnl)s++;if(J[i].pay>0)p+=Number(J[i].pn)||1});return {s:s,p:p}};
  var ya=parAn(P.jours), yb=parAn(M.jours);
  var nPay=function(J){return Object.keys(J).reduce(function(s,i){return s+(Number((J[i]||{}).pay)>0?(Number(J[i].pn)||1):0)},0)};
  var f=function(v){return v==null?'—':String(v).replace('.',',')};
  var l=function(t,x,z,suf,max){var nx=Number(x),nz=Number(z),g=x!=null&&z!=null&&nx!==nz, mx=max||Math.max(nx||0,nz||0)||1;
    var cel=function(v,mieux){return '<td class="'+(mieux?'mieux':'')+'"><span class="cm-cmp-v">'+f(v)+(v!=null&&suf?suf:'')+'</span><i class="cm-cmp-b" aria-hidden="true"><b style="width:'+(v==null?0:Math.max(v?6:0,Math.round(Number(v)/mx*100)))+'%"></b></i></td>'};
    return '<tr><td>'+t+'</td>'+cel(x,g&&nx>nz)+cel(z,g&&nz>nx)+'</tr>'};
  return '<table class="cm-cmp">'
    +'<thead><tr><th></th><th>'+svBouclier(uid,P.nom,'sm')+'<span>'+esc(P.nom)+'</span></th><th>'+svBouclier(moi,M.nom,'sm')+'<span>Toi</span></th></tr></thead><tbody>'
    +'<tr class="h"><td colspan="3">4 dernières semaines</td></tr>'
    +l('Séances par semaine',a.s,b.s)+l('Trades par semaine',a.t,b.t)+l('Jours verts',a.v,b.v,' %',100)
    +'<tr class="h"><td colspan="3">Records</td></tr>'
    +l('Meilleure série verte',st.meilleure,sM.meilleure)+l('Payouts certifiés',nPay(P.jours),nPay(M.jours))+l('Séances sur 400 jours',st.seances,sM.seances)
    +'<tr class="h an"><td colspan="3"><div class="cm-ans" role="radiogroup" aria-label="Année">'+(ans.length?ans:[y]).slice(0,4).map(function(x){return '<button type="button" role="radio" aria-checked="'+(x===y)+'" class="'+(x===y?'on':'')+'" onclick="sf.svAn=\''+x+'\';cmCoteMaj()">'+x+'</button>'}).join('')+'</div></td></tr>'
    +l('Séances',ya.s,yb.s)+l('Payouts certifiés',ya.p,yb.p)
    +'</tbody></table>';
}
function cmCoteOuvrir(uid){CM.cote=uid;var P=spDonnees(uid);cmFeuilleSimple('Côte à côte · '+esc(P.nom),'cm-cote-b',cmCoteHTML(uid),'cm-sheet-cote')}
function cmCoteMaj(){var b=document.getElementById('cm-cote-b');if(b&&CM.cote)b.innerHTML=cmCoteHTML(CM.cote)}
/* ── Un profil privé, vu par les autres : le nom, ses abonnés et abonnements, et c'est tout ── */
function svPriveHTML(uid){
  const nom=sf.noms[uid]||'Trader', e=sfEtatSuivi(uid), pu=spPublic(uid)||{};
  const dem=e.l==='Demande envoyée', ab=spAbonnes(uid).length, su=(pu.suivis||[]).length;
  return '<div class="cm-pf cm-ig cm-pf-verrou" data-casse="non">'
    +'<button type="button" class="cm-retour" onclick="sfProfilRetour()">'+cmI('gauche')+'Retour</button>'
    +'<section class="cm-pf-hero cm-ig-h" aria-label="Profil de '+esc(nom)+'">'
      +'<div class="cm-ig-top"><span class="cm-pf-bl cm-ig-av">'+svBouclier(uid,nom,'xl')+'</span>'
        +'<div class="cm-ig-id"><div class="cm-ig-l1"><h2>'+esc(nom)+'</h2></div>'
          +'<div class="cm-ig-n"><div><b>—</b><span>publications</span></div><div><b>'+ab+'</b><span>abonné'+(ab>1?'s':'')+'</span></div><div><b>'+su+'</b><span>abonnement'+(su>1?'s':'')+'</span></div></div>'
          +'<div class="cm-ig-bio"><div class="cm-pf-lis"><span class="cm-pf-li">'+cmI('cadenas')+'Profil privé</span></div></div></div></div>'
    +'</section>'
    +'<section class="cm-pf-prive" aria-label="Compte privé">'
      +'<span class="cm-pf-cad">'+cmI('cadenas')+'</span>'
      +'<b>Ce compte est privé</b>'
      +'<p>'+(dem?'Ta demande est envoyée. Tu verras ses publications, ses séances et ses records dès qu’il l’aura acceptée.'
        :'Abonne-toi pour voir ses publications, ses séances et ses records.')+'</p>'
      +'<button type="button" class="cm-btn c cm-pf-suivre'+(e.on?' on':' cm-dore')+'" onclick="sfSuivre(\''+esc(uid)+'\')">'+(e.on?'':cmI('suivre'))+(e.l==='Suivre'?'Demander à suivre':e.l)+'</button>'
    +'</section></div>';
}
/* ── La page d'un profil, façon Instagram : la photo ronde, le pseudo et ses boutons, les publications, les abonnés
   et les abonnements en chiffres, la bio, ses prop firms ; à droite, ses 4 dernières semaines ; ses records en
   bulles ; puis Aperçu (le mur de toutes ses publications), Trophées et, pour soi, Enregistrés. ── */
/* La tête d'un profil (sa photo, son nom et ses chiffres, sa bio, ses 4 dernières semaines) : la page du profil et, pour le sien,
   l'accueil (7 novembre 2026, demande de l'utilisateur : « mon profil dans Communauté doit apparaître à la place du bandeau, comme
   ça quand les gens modifient leur profil dans Communauté ils voient les changements sur leur tableau de bord »). o.accueil : les
   chiffres mènent au profil de la Communauté ; o.abonnes (une liste, ou false : pas encore lue), o.nPub (null : pas encore lu). */
function spTeteHTML(uid,o){
  o=o||{};
  const P=spDonnees(uid), st=spStats(P.jours);
  const abonnes=o.abonnes||spAbonnes(uid), e=sfEtatSuivi(uid);
  // (sur l'accueil, ta photo garde le contour que tu portes du Pass : l'anneau de ta story le cacherait, et ta story se regarde dans la
  // Communauté — remarque de l'utilisateur, 7 novembre 2026 : « pourquoi y'a pas le contour que j'ai mis dans Communauté ? »)
  const story=o.accueil?null:sf.stories.find(function(x){return x.uid===uid}), iSt=story?sf.stories.indexOf(story):-1;
  const live=typeof cmlEnDirect==='function'&&cmlEnDirect(uid);
  const de=svIsoDec(todayISO(),-27);
  const L4=Object.keys(P.jours).filter(function(i){return i>=de&&i<=todayISO()&&P.jours[i].pnl}), quatre=L4.length, v4=L4.filter(function(i){return P.jours[i].pnl>0}).length;
  const verifie=svVerifie(uid), prive=P.moi&&socProfil().prive, posts=P.posts.filter(function(p){return !sfPrive(p.uid)});
  const nSv=typeof tvvVoir==='function'&&tvvVoir()?Object.keys(P.jours||{}).filter(function(i){return Number((P.jours[i]||{}).sv)>0}).length:0;
  const vMot=nSv?nSv+' séance'+(nSv>1?'s':'')+' vérifiée'+(nSv>1?'s':'')+' par Tradovate':'';   // plus de « trades importés » (7 novembre 2026 : « enlève la mention »)
  const nPub=o.nPub!=null?o.nPub:posts.length, dem=P.moi?sfDemandes():[];
  const lignes=(prive?'<span class="cm-pf-li prive">'+cmI('cadenas')+'Profil privé <em>· visible par tes abonnés acceptés</em></span>':'')
    +(verifie||nSv?'<span class="cm-pf-li">'+cmI('verifie','ok')+'Trader vérifié'+(vMot?' <em>· '+esc(vMot)+'</em>':'')+'</span>':'')
    +(P.ville?'<span class="cm-pf-li">'+cmI('pin')+esc(P.ville)+'</span>':'');
  // Plus de « Trade depuis août 2026 » sous le nom (7 novembre 2026 : « enlève cette mention aussi ») ; P.depuis reste calculé.
  const firmes=P.firmes.length?'<div class="cm-ig-f" aria-label="'+(P.moi?'Tes':'Ses')+' prop firms">'+P.firmes.map(function(f){
    const sig=window.jdFirmeSigle?window.jdFirmeSigle(f):String(f).slice(0,2).toUpperCase(), L=fLogo(f);
    return '<span data-tip="'+esc(f)+'"'+(L?' class="logo"':'')+'>'+(L||'<i>'+esc(sig)+'</i>')+'</span>';
  }).join('')+'</div>':'';
  const s=function(n,m){return n>1?m+'s':m};
  const C=CM_COUV[(P.couv|0)%CM_COUV.length], ban=typeof psBanDe==='function'&&psBanDe(uid);
  return {P:P,st:st,cls:ban?' ps-ban ps-'+ban:'',style:'--hc:'+C[0]+';--sc:'+C[1]+'%',
    html:(typeof psBanX==='function'&&typeof psBanDe==='function'?psBanX(psBanDe(uid)):'')
      +'<div class="cm-ig-top">'
        +(live?'<span class="cm-pf-bl cm-ig-av cml-live" role="button" tabindex="0" onclick="cmlVoir(\''+esc(uid)+'\')" onkeydown="cmEntree(event)" aria-label="'+esc(P.moi?'Tu es en direct : ce que voient tes abonnés':P.nom+' est en direct : voir sa séance')+'" data-tip="'+(P.moi?'Ce que voient tes abonnés':'En direct : voir sa séance')+'">'+svBouclier(uid,P.nom,'xl')+'<i class="cml-pastille" aria-hidden="true">EN DIRECT</i>'
          :'<span class="cm-pf-bl cm-ig-av'+(story?' story':'')+'"'+(story?' role="button" tabindex="0" onclick="sfStoryOuvrir('+iSt+')" onkeydown="cmEntree(event)" aria-label="Voir sa dernière séance" data-tip="Voir sa dernière séance"':'')+'>'+svBouclier(uid,P.nom,'xl'))
          +(verifie||nSv?'<span class="cm-pf-ok" data-tip="'+esc('Trader vérifié'+(vMot?' : '+vMot:''))+'">'+cmI('verifie')+'</span>':'')+'</span>'
        +'<div class="cm-ig-id">'
          +'<div class="cm-ig-l1"><h2>'+esc(P.nom)+(typeof psSceauDe==='function'?psSceauDe(uid):'')+(st.serie>=2?'<span class="cm-serie" data-tip="'+st.serie+' séances vertes d’affilée">'+cmI('flamme')+st.serie+'</span>':'')+'</h2>'
            +'<div class="cm-pf-act">'+(P.moi?'<button type="button" class="cm-btn cm-pf-edit" onclick="spEditer()">'+cmI('crayon')+'Modifier le profil</button>'
                :'<button type="button" class="cm-btn c cm-pf-suivre'+(e.on?' on':' cm-dore')+'" onclick="sfSuivre(\''+esc(uid)+'\')">'+(e.on?cmI('check'):cmI('suivre'))+e.l+'</button>'
                  +(typeof cmmAvec==='function'?'<button type="button" class="cm-btn cm-pf-msg" onclick="cmmAvec(\''+esc(uid)+'\')">'+cmI('avion')+'Message</button>':''))
              +'<button type="button" class="cm-rond" onclick="spPartager(\''+esc(uid)+'\')" aria-label="Partager le profil" data-tip="Partager le profil">'+cmI('partage')+'</button></div></div>'
          +'<div class="cm-ig-n">'
            +'<button type="button" onclick="'+(o.accueil?'cmAccProfil()':'cmMurVoir()')+'"><b>'+(nPub==null||nPub<0?'–':nPub)+'</b><span>'+s(nPub,'publication')+'</span></button>'
            +'<button type="button" onclick="'+(o.accueil&&!soc.public?'cmAccProfil()':'spListe(\''+esc(uid)+'\',\'abonnes\')')+'"><b>'+(o.abonnes===false?'–':abonnes.length)+'</b><span>'+s(abonnes.length,'abonné')+'</span></button>'
            +'<button type="button" onclick="'+(o.accueil&&!soc.public?'cmAccProfil()':'spListe(\''+esc(uid)+'\',\'suivis\')')+'"><b>'+P.suivis.length+'</b><span>'+s(P.suivis.length,'abonnement')+'</span></button>'
          +'</div>'
          +'<div class="cm-ig-bio">'
            +(typeof psTitreDe==='function'?psTitreDe(uid,'cm-ig-titre'):'')
            +(lignes?'<div class="cm-pf-lis">'+lignes+'</div>':'')
            +(P.bio?'<p class="cm-pf-bio">'+sfTexteHTML(P.bio)+'</p>':(P.moi?'<p class="cm-pf-bio vide">Ajoute une bio dans « Modifier le profil ».</p>':''))
            +(typeof psCitationDe==='function'?psCitationDe(uid,'cm-ig-cit'):'')
            +(P.tags.length?'<div class="cm-pf-tags">'+P.tags.map(function(t){return '<span>'+esc(t)+'</span>'}).join('')+'</div>':'')
            +firmes
          +'</div>'
        +'</div>'
        +'<div class="cm-pf-4s"><div class="cm-pf-4s-n"><span>4 dernières semaines</span><b>'+quatre+'</b><em>séance'+(quatre>1?'s':'')+(quatre?' · '+v4+' verte'+(v4>1?'s':''):'')+'</em></div>'+svCal4HTML(P.jours)+'</div>'
      +'</div>'
      +(dem.length?'<button type="button" class="cm-ig-dem" onclick="spListe(sfMoi(),\'abonnes\')">'+cmI('suivre')+'<span><b>'+cmPl(dem.length,'demande')+' d’abonnement</b> à accepter</span>'+cmI('droite')+'</button>':'')};
}
function spPageHTML(){
  sfIndexer(); sfConstruireStories();
  const uid=sf.profil||sfMoi(), moi=sfMoi();
  if(sfPrive(uid))return svPriveHTML(uid);
  if(!CM.murs[uid])cmMurCharger(uid);
  const P=spDonnees(uid), st=spStats(P.jours);
  const abonnes=spAbonnes(uid), e=sfEtatSuivi(uid);
  const story=sf.stories.find(function(x){return x.uid===uid}), iSt=story?sf.stories.indexOf(story):-1;
  const live=typeof cmlEnDirect==='function'&&cmlEnDirect(uid);
  const C=CM_COUV[(P.couv|0)%CM_COUV.length], troph=spTrophees(st,P), nbOk=troph.filter(function(t){return t.ok}).length;
  const de=svIsoDec(todayISO(),-27);
  const L4=Object.keys(P.jours).filter(function(i){return i>=de&&i<=todayISO()&&P.jours[i].pnl}), quatre=L4.length, v4=L4.filter(function(i){return P.jours[i].pnl>0}).length;
  var tab=sf.svTab;
  const verifie=svVerifie(uid), prive=P.moi&&socProfil().prive, posts=P.posts.filter(function(p){return !sfPrive(p.uid)});
  // Ses replays (replays.js) : ses séances publiées avec leur graphique, rejouées en vertical — un onglet comme les Reels.
  const nRl=typeof cmrDe==='function'?cmrDe(posts).length:0;
  if(tab!=='trophees'&&!(tab==='replays'&&nRl)&&!(tab==='enregistres'&&P.moi))tab='apercu';
  // Ses séances vérifiées (leurs trades viennent de Tradovate par la synchro : stats.jours[jour].sv) disent mieux
  // « Trader vérifié » que des trades importés — seulement pour qui a la synchro (Hichem, tvvVoir de verifiee.js).
  const nSv=typeof tvvVoir==='function'&&tvvVoir()?Object.keys(P.jours||{}).filter(function(i){return Number((P.jours[i]||{}).sv)>0}).length:0;
  const vMot=nSv?nSv+' séance'+(nSv>1?'s':'')+' vérifiée'+(nSv>1?'s':'')+' par Tradovate':'';
  const nPub=posts.length, dem=P.moi?sfDemandes():[];
  const ong=function(v,l,ic,n){return '<button type="button" role="tab" aria-selected="'+(tab===v)+'" class="'+(tab===v?'on':'')+'" onclick="sf.svTab=\''+v+'\';renderCommu()">'+cmI(ic)+'<span>'+l+'</span>'+(n!=null?'<em>'+n+'</em>':'')+'</button>'};
  var corps='';
  // Les trophées : sa carte de trader (le Pass, pass-cosmetiques.js) puis sa vitrine.
  if(tab==='trophees')corps=(typeof psCarteDe==='function'?'<section class="cm-ig-sec cm-ig-carte"><h3 class="cm-h3">Carte de trader <span>'+esc(typeof psSaison==='function'?'Saison '+psSaison().n+' · '+psSaison().nom:'')+'</span></h3>'+psCarteDe(uid,'ps-tc-pf')
      +(P.moi?'<div class="ps-tc-act"><button type="button" class="cm-btn" onclick="psCartePartager()">'+cmI('partage')+'Partager ma carte</button><button type="button" class="cm-btn" onclick="psOuvrir(\'collection\')">'+cmI('crayon')+'La personnaliser</button></div>':'')+'</section>':'')
    +'<section class="cm-ig-sec"><h3 class="cm-h3">Vitrine de trophées <span>'+nbOk+' sur '+troph.length+'</span></h3>'+spTropheesHTML(troph)+'</section>';
  else if(tab==='replays')corps=cmrGrilleHTML(posts,'pf:'+uid,P.moi);
  else if(tab==='enregistres'){
    cmFavsCharger();
    const fv=(socProfil().favoris||[]).map(function(id){return socPost(id)}).filter(function(p){return p&&!sfPrive(p.uid)});
    corps=cmMurHTML(fv,'favs',{t:'Rien d’enregistré',s:'Le signet d’une publication la garde ici, visible de toi seul.'});
  }
  else corps=(CM.murCh[uid]&&!CM.murs[uid]&&!posts.length?'<div class="cm-mur" data-carre aria-busy="true">'+[0,1,2,3,4,5,6,7].map(function(){return '<i class="sq cm-tuile-sq"></i>'}).join('')+'</div>'
    :cmMurHTML(posts,'mur:'+uid,P.moi?{t:'Partage ta première publication',s:'Ta séance et son graphique, un payout, une analyse : tout arrive ici, en mur.',b:'<button type="button" class="cm-btn cm-dore" onclick="sfComposer(true)">'+cmI('courbe')+'Partager ma séance</button>'}:{t:'Pas encore de publication',s:'Ses publications arriveront ici.'}));
  const T=spTeteHTML(uid);
  return '<div class="cm-pf cm-ig" data-casse="non" style="'+T.style+'">'
    +(uid!==moi?'<button type="button" class="cm-retour" onclick="sfProfilRetour()">'+cmI('gauche')+'Retour</button>':'')
    +'<section class="cm-pf-hero cm-ig-h'+T.cls+'" aria-label="Profil de '+esc(P.nom)+'">'+T.html
    +'</section>'
    +cmHlHTML(P,st,uid)
    +'<nav class="cm-rail cm-pf-tabs cm-ig-tabs" data-pil="pf" role="tablist" aria-label="Le profil"><i class="cm-pil" aria-hidden="true"></i>'
      +ong('apercu','Aperçu','mur',nPub)+(nRl?ong('replays','Replays','replay',nRl):'')+ong('trophees','Trophées','trophee',nbOk+'/'+troph.length)+(P.moi?ong('enregistres','Enregistrés','signet',null):'')+'</nav>'
    +'<div class="cm-ig-c" id="cm-ig-c">'+corps+'</div>'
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
  cmTuilesVoir(host);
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
/* Les abonnés et les abonnements (les chiffres du profil) : une feuille, comme Instagram. Pour mon profil privé,
   les demandes en tête (Accepter, Refuser) et « Retirer » sur chaque abonné. */
function spListe(uid,quoi){
  const P=spDonnees(uid), l=quoi==='abonnes'?spAbonnes(uid):P.suivis, moi=sfMoi(), prive=P.moi&&socProfil().prive;
  const dem=P.moi&&quoi==='abonnes'?sfDemandes():[];
  CM.ed=null; CM.liste={uid:uid,quoi:quoi};
  // une ligne de la liste d'iOS : la photo, le nom et sa ville ou son style (comme les résultats d'Explorer), Suivre
  const ligne=function(u){const n=sf.noms[u]||'Trader', x=sfEtatSuivi(u), pu=spPublic(u)||{};
    const sous=sfPrive(u)?'Profil privé':[pu.ville,(pu.tags||[]).slice(0,2).join(' · ')].filter(Boolean).join(' · ');
    return '<div class="cm-ligne">'+cmAv(u,n,'m',false)+'<span class="cm-l-t"><b class="cm-nom" role="link" tabindex="0" onclick="spFermer(true);sfProfil(\''+esc(u)+'\')" onkeydown="cmEntree(event)">'+esc(n)+'</b>'+(sous?'<em>'+esc(sous)+'</em>':'')+'</span>'
      +(prive&&quoi==='abonnes'?'<button type="button" class="cm-btn mini" onclick="sfRetirerAbonne(\''+esc(u)+'\').then(function(){spListe(\''+esc(uid)+'\',\'abonnes\')})">Retirer</button>':'')
      +(u!==moi?'<button type="button" class="cm-suivre'+(x.on?' on':'')+'" onclick="sfSuivre(\''+esc(u)+'\').then(function(){spListe(\''+esc(uid)+'\',\''+quoi+'\')})">'+x.l+'</button>':'')+'</div>'};
  cmCalqueOuvrir('<div class="cm-ov-fond" onclick="spFermer()"></div>'
    +'<div class="cm-sheet cm-sheet-l" role="dialog" aria-modal="true" aria-labelledby="cm-sh-t" tabindex="-1">'
      +'<header class="cm-sheet-h"><h3 id="cm-sh-t">'+(quoi==='abonnes'?'Abonnés':'Abonnements')+' · '+esc(P.nom)+'</h3><button type="button" class="cm-rond" onclick="spFermer()" aria-label="Fermer" data-focus>'+cmI('croix')+'</button></header>'
      +'<div class="cm-sheet-b">'
        +(dem.length?'<h4 class="cm-sheet-st">Demandes d’abonnement <em class="cm-pastille">'+dem.length+'</em></h4>'+dem.map(function(u){const n=sf.noms[u]||'Trader';
          return '<div class="cm-ligne cm-l-dem">'+cmAv(u,n,'m',false)+'<span class="cm-l-t">'+cmNomLien(u,n)+'<em>Demande à te suivre</em></span>'
            +'<button type="button" class="cm-btn mini c" onclick="sfRepondre(\''+esc(u)+'\',true).then(function(){spListe(\''+esc(uid)+'\',\'abonnes\')})">Accepter</button>'
            +'<button type="button" class="cm-btn mini" onclick="sfRepondre(\''+esc(u)+'\',false).then(function(){spListe(\''+esc(uid)+'\',\'abonnes\')})">Refuser</button></div>'}).join('')
          +'<h4 class="cm-sheet-st">'+(quoi==='abonnes'?'Abonnés':'Abonnements')+' <em class="cm-pastille">'+l.length+'</em></h4>':'')
        +(l.length?l.map(ligne).join(''):'<div class="cm-l-vide"><span class="cm-mur-vide-i">'+cmI(quoi==='abonnes'?'traders':'suivre')+'</span><p class="cm-vide-l">'+(quoi==='abonnes'?'Personne pour l’instant.':'Aucun abonnement.')+'</p></div>')+'</div>'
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
    (document.querySelector('.cm-e-couv button.on')||{dataset:{}}).dataset.i,(document.querySelector('.cm-e-seg button.on')||{dataset:{}}).dataset.v,
    g('sp-direct'),g('sp-direct-del'),g('sp-direct-net')]);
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
        +(typeof cmlReglagesHTML==='function'?cmlReglagesHTML(v):'')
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
    story:(document.querySelector('.cm-e-seg button.on')||{dataset:{}}).dataset.v||null,
    direct:g('sp-direct'),directDel:g('sp-direct-del'),directNet:g('sp-direct-net')};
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
  // En direct (direct.js) : lu avant de fermer la feuille, appliqué une fois enregistré.
  const avant=typeof cmlReg==='function'?cmlReg(d):null, live=typeof cmlReglagesLire==='function'?cmlReglagesLire():null;
  if(live)d.social.direct=live;
  await saveUserData(d);
  spFermer(true);
  socPublier().catch(function(){});
  renderCommu();
  if(typeof accPfRendre==='function')accPfRendre();
  sfToast('Profil mis à jour');
  if(live&&typeof cmlApresReglages==='function')cmlApresReglages(avant,live);
}

/* ── Ton profil sur l'accueil (7 novembre 2026) : la même tête que ta page de la Communauté (spTeteHTML), pour toi. Les chiffres
   qui demandent la Communauté se lisent sans elle : tes publications (ton mur, cmMurCharger) et tes abonnés (les profils publics qui
   te suivent, une requête) ; tant qu'ils ne sont pas lus, « – ». Lus, l'accueil se redessine (accPfRendre, accueil.js). ── */
function cmAccAbonnes(){
  var moi=sfMoi();if(!moi)return false;
  if(soc.public)return spAbonnes(moi);
  if(CM.accAbo&&CM.accAbo.uid===moi)return CM.accAbo.l;
  var F=window.fbFns;
  if(!CM.accAboCh&&F&&F.where&&window.fbDb){CM.accAboCh=1;
    F.getDocs(F.query(F.collection(window.fbDb,'public'),F.where('suivis','array-contains',moi))).then(function(sn){
      var P=socProfil(),ok=P.prive?(P.autorises||[]):null,l=[];
      sn.forEach(function(x){if(x.id!==moi&&(!ok||ok.indexOf(x.id)>=0))l.push(x.id)});
      CM.accAbo={uid:moi,l:l};CM.accAboCh=0;if(typeof accPfRendre==='function')accPfRendre();
    }).catch(function(){CM.accAboCh=0;CM.accAbo={uid:moi,l:[]}});
  }
  return false;
}
function cmAccueilProfil(){
  var moi=sfMoi();if(!moi||typeof spTeteHTML!=='function')return null;
  sfIndexer();sfConstruireStories();
  if(!CM.murs[moi]&&!CM.murCh[moi])Promise.resolve(cmMurCharger(moi)).then(function(){if(typeof accPfRendre==='function')accPfRendre()});
  var nPub=CM.murs[moi]?null:(soc.posts?null:-1);
  return spTeteHTML(moi,{accueil:true,abonnes:cmAccAbonnes(),nPub:nPub});
}
// Un chiffre de l'accueil mène à ton profil de la Communauté.
function cmAccProfil(){if(typeof switchView==='function'&&currentView!=='commu')switchView('commu');sf.profil=null;sf.svTab='apercu';soc.onglet='profil';renderCommu();window.scrollTo({top:0,behavior:'auto'})}
/* spDonnees (index.html) prend les publications du fil ; une fois le mur du membre lu, toutes les siennes. */
(function(){
  var base=spDonnees;
  spDonnees=function(uid){var P=base(uid), m=CM.murs&&CM.murs[uid];if(m)P.posts=m.slice();return P};
})();
/* ═══ LES GESTES COMMUNS ═════════════════════════════════════════════ */
(function(){
  // Les rubriques au clavier : flèches, Début, Fin (le focus suit, Entrée choisit).
  document.addEventListener('keydown',function(e){
    const t=e.target;
    if(e.key==='Escape'){
      if(document.querySelector('.cm-menu.on')){cmMenusFermer();return}
      const lb=document.getElementById('soc-lb'); if(lb&&lb.classList.contains('on')){lb.classList.remove('on');return}
    }
    const lb2=document.getElementById('soc-lb');
    if(lb2&&lb2.classList.contains('on')&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();cmLbAller(e.key==='ArrowRight'?1:-1);return}
    if(!t||!t.closest)return;
    const rail=t.closest('.cm-rail[role=tablist]'); if(!rail||!/^(ArrowLeft|ArrowRight|Home|End)$/.test(e.key))return;
    const l=[].slice.call(rail.querySelectorAll(':scope>button')), i=l.indexOf(t); if(i<0)return;
    e.preventDefault();
    const j=e.key==='Home'?0:e.key==='End'?l.length-1:(i+(e.key==='ArrowRight'?1:-1)+l.length)%l.length;
    l[j].focus();
  });
  document.addEventListener('mousedown',function(e){if(!e.target.closest||!e.target.closest('.cm-menu'))cmMenusFermer()});
  var rt=0;
  window.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){if(currentView==='commu'){cmPil(document.getElementById('cm-tabs'),'tabs');cmPils(document.getElementById('soc-host'));cmRailCaler();const r=document.querySelector('#soc-host .cm-stories');if(r)cmStBords(r)}},120)});
})();
