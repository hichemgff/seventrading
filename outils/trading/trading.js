/* ══════════════════════════════════════════════════════════════════
   LE MODE TRADING — l'écran qu'on garde ouvert pendant la séance
   Un bouton du bandeau « Bonjour » (#mt-lance) ouvre #mt, une salle de marché
   plein écran au-dessus de l'app : barre du haut (heures de Paris et de New
   York, état du marché, Mur / Colonne, Personnaliser, plein écran, Quitter),
   bandeau des marchés, puis des blocs qu'on range soi-même (mtBlocs) :
   le briefing, le chrono des news (et le chiffre qui tombe, et la règle news
   de chaque firme), tes comptes en séance (flat, drawdown, perte max du jour,
   taille), ta discipline (tes règles du jour à cocher, sessions et horaires),
   le fil FinancialJuice, les niveaux du jour NQ / ES, le mouvement attendu,
   les poids lourds du Nasdaq et la carte thermique du Nasdaq 100.
   Données : api/fil.js, api/agenda.js (secours : MACRO_CAL), api/marche.js.
   Alertes visuelles seulement (pas de son, choix de l'utilisateur). L'écran
   ne se met pas en veille (Wake Lock). Réglages dans localStorage « jd-mt ».
   ══════════════════════════════════════════════════════════════════ */
var MT={ouvert:false,pref:null,edition:false,choix:false,phase:'',tick:0,minute:0,timers:[],wake:null,titre:'',
  fil:{titres:null,vus:null,neufs:{},err:false,t:0},agenda:{evts:null,err:false,t:0},cotes:{c:null,err:false,t:0},
  niveaux:{n:null,err:false,t:0},resultats:{r:null,t:0},cartePosee:'',prise:null,glisse:null,etroit:false,ro:null,cw:0};
var MT_CLE='jd-mt';
var MT_BLOCS={
  briefing:{t:'Le briefing',s:'Ta séance en un coup d’œil',i:'soleil'},
  chrono:{t:'Le chrono des news',s:'Annonces américaines, heure de Paris',i:'chrono'},
  comptes:{t:'Tes comptes en séance',s:'Les règles de chaque firme',i:'comptes'},
  discipline:{t:'Ta discipline',s:'Tes règles du jour, à cocher',i:'bouclier'},
  fil:{t:'Le fil FinancialJuice',s:'En direct, heure de Paris',i:'fil'},
  niveaux:{t:'Les niveaux du jour',s:'NQ et ES : veille, nuit, ouverture',i:'niveaux'},
  mouvement:{t:'Le mouvement attendu',s:'D’après la volatilité implicite',i:'vague'},
  lourds:{t:'Les poids lourds du Nasdaq',s:'Près de la moitié du Nasdaq 100',i:'lourds'},
  carte:{t:'La carte thermique du Nasdaq 100',s:'Par secteur, taille = capitalisation',i:'grille'}
};
/* Une disposition = des blocs posés sur une grille (12 colonnes en Mur, 1 en Colonne ; rangées de 8 px) :
   {b, x, y, w, h, auto}. « auto » : la hauteur suit le contenu, jusqu'au premier redimensionnement. */
var MT_U=8,MT_G=16,MT_MINW=3,MT_MINH=12;
var MT_DEF={
  mur:{blocs:[['chrono',0,0],['niveaux',0,1],['mouvement',0,2],['briefing',4,0],['comptes',4,1],['carte',4,2],['lourds',4,3],['fil',8,0],['discipline',8,1]]
    .map(function(a){return {b:a[0],x:a[1],y:a[2],w:4,h:30,auto:true}}),caches:[]},
  colonne:{blocs:['chrono','comptes','discipline','mouvement','niveaux','fil','briefing','lourds','carte'].map(function(b,i){return {b:b,x:0,y:i,w:1,h:30,auto:true}}),caches:['lourds','carte']}
};
var MT_ICO={
  soleil:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  chrono:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M10 2h4M12 2v3"/>',
  comptes:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18M7 15h4"/>',
  bouclier:'<path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6l7-3z"/><path d="M9 12l2 2 4-4"/>',
  fil:'<path d="M4 6h16M4 12h16M4 18h10"/>',
  niveaux:'<path d="M4 6h16M4 12h10M4 18h16"/><path d="M18 10l2 2-2 2"/>',
  vague:'<path d="M2 12c2.5-5 5-5 7.5 0s5 5 7.5 0 3.5-3 5-2"/><path d="M2 18h20" opacity=".4"/>',
  lourds:'<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>',
  grille:'<rect x="3" y="3" width="8" height="10" rx="1.5"/><rect x="13" y="3" width="8" height="6" rx="1.5"/><rect x="13" y="11" width="8" height="10" rx="1.5"/><rect x="3" y="15" width="8" height="6" rx="1.5"/>',
  plein:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  sortir:'<path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/>',
  x:'<path d="M6 6l12 12M18 6L6 18"/>',
  reglage:'<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
  ok:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  oeil:'<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  oeilx:'<path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.1 3.9M6.6 6.6A17 17 0 0 0 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6"/>',
  gauche:'<path d="M15 6l-6 6 6 6"/>',droite:'<path d="M9 6l6 6-6 6"/>',haut:'<path d="M6 15l6-6 6 6"/>',bas:'<path d="M6 9l6 6 6-6"/>',
  ecran:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  colonne:'<rect x="8" y="3" width="8" height="18" rx="2"/>',mur:'<rect x="3" y="4" width="5" height="16" rx="1.5"/><rect x="10" y="4" width="5" height="16" rx="1.5"/><rect x="17" y="4" width="4" height="16" rx="1.5"/>',
  alerte:'<path d="M12 3l9.5 17h-19L12 3z"/><path d="M12 10v4M12 17.5v.5"/>',
  horloge:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  lien:'<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  etoile:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  lune:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>'
};
function mtIco(k){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+(MT_ICO[k]||'')+'</svg>'}

/* ── Les réglages (localStorage) ── */
function mtPref(){
  if(MT.pref)return MT.pref;
  var p={};
  try{p=JSON.parse(localStorage.getItem(MT_CLE)||'{}')||{}}catch(_){p={}}
  p.format=p.format==='colonne'?'colonne':'mur';
  ['mur','colonne'].forEach(function(f){p[f]=mtDispoPropre(p[f],f)});
  p.verrou=p.verrou===true;
  if(p.bandeau!==false)p.bandeau=true;
  if(!Array.isArray(p.mots))p.mots=[];
  if(['tout','important','mots'].indexOf(p.filtre)<0)p.filtre='tout';
  if(p.comptes!=null&&!Array.isArray(p.comptes))p.comptes=null;
  MT.pref=p;return p;
}
// Une disposition sûre : chaque bloc une seule fois, dans la grille ; un bloc inconnu part, un bloc nouveau
// arrive en bas. L'ancienne disposition en colonnes ({cols}) devient des blocs posés côte à côte.
function mtDispoPropre(d,f){
  var def=MT_DEF[f],n=f==='colonne'?1:12,o={blocs:[],caches:[]},vus={},src;
  if(d&&Array.isArray(d.blocs))src=d.blocs;
  else if(d&&Array.isArray(d.cols)&&d.cols.length){
    var w=Math.max(1,Math.floor(n/d.cols.length));src=[];
    d.cols.forEach(function(c,ci){(Array.isArray(c)?c:[]).forEach(function(b,j){src.push({b:b,x:Math.min(n-w,ci*w),y:j,w:w,auto:true})})});
  }else src=def.blocs;
  src.forEach(function(x){
    if(!x||!MT_BLOCS[x.b]||vus[x.b])return;vus[x.b]=1;
    var w=Math.max(Math.min(MT_MINW,n),Math.min(n,Math.round(+x.w)||n));
    o.blocs.push({b:x.b,x:Math.max(0,Math.min(n-w,Math.round(+x.x)||0)),y:Math.max(0,+x.y||0),w:w,h:Math.max(MT_MINH,Math.round(+x.h)||30),auto:x.auto!==false});
  });
  Object.keys(MT_BLOCS).forEach(function(b){if(vus[b])return;var dd=def.blocs.filter(function(x){return x.b===b})[0];
    o.blocs.push({b:b,x:dd?dd.x:0,y:1e4,w:dd?dd.w:Math.min(4,n),h:30,auto:true})});
  o.caches=(d&&Array.isArray(d.caches)?d.caches:def.caches).filter(function(b){return !!MT_BLOCS[b]});
  return o;
}
function mtGarder(){try{localStorage.setItem(MT_CLE,JSON.stringify(MT.pref))}catch(_){}}

/* ── L'heure : Paris et New York, sans dépendre du fuseau de l'appareil ── */
var MT_F={};
function mtFmt(tz,o){var k=tz+JSON.stringify(o);return MT_F[k]||(MT_F[k]=new Intl.DateTimeFormat('en-US',Object.assign({timeZone:tz,hourCycle:'h23'},o)))}
function mtParts(ms,tz){
  var p={};mtFmt(tz,{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',weekday:'short'}).formatToParts(new Date(ms)).forEach(function(x){p[x.type]=x.value});
  return {iso:p.year+'-'+p.month+'-'+p.day,h:(+p.hour)%24,mi:+p.minute,s:+p.second,wd:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(p.weekday)};
}
function mtDeux(n){return (n<10?'0':'')+n}
function mtHM(ms,tz){var p=mtParts(ms,tz||'Europe/Paris');return mtDeux(p.h)+':'+mtDeux(p.mi)}
function mtHMS(ms,tz){var p=mtParts(ms,tz||'Europe/Paris');return mtDeux(p.h)+':'+mtDeux(p.mi)+':'+mtDeux(p.s)}
function mtDecalage(ms,tz){var p=mtParts(ms,tz);return Math.round((Date.UTC(+p.iso.slice(0,4),+p.iso.slice(5,7)-1,+p.iso.slice(8,10),p.h,p.mi,p.s)-Math.floor(ms/1000)*1000)/60000)}
// L'instant d'une heure de New York (minutes depuis minuit) un jour donné.
function mtNyMs(iso,min){
  var g=Date.UTC(+iso.slice(0,4),+iso.slice(5,7)-1,+iso.slice(8,10),Math.floor(min/60),min%60);
  var ms=g-mtDecalage(g,'America/New_York')*60000, o2=mtDecalage(ms,'America/New_York');
  return g-o2*60000;
}
function mtIsoPlus(iso,n){var d=new Date(iso+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
function mtWd(iso){return new Date(iso+'T12:00:00Z').getUTCDay()}
function mtJourTxt(ms,o){return new Date(ms).toLocaleDateString('fr-FR',Object.assign({timeZone:'Europe/Paris'},o||{weekday:'long',day:'numeric',month:'long'}))}
function mtDuree(ms){
  ms=Math.max(0,ms);var m=Math.floor(ms/60000),h=Math.floor(m/60),j=Math.floor(h/24);
  if(j>=1)return j+' j '+(h%24)+' h';
  if(h>=1)return h+' h '+mtDeux(m%60);
  if(m>=1)return m+' min';
  return Math.ceil(ms/1000)+' s';
}
function mtChrono(ms){
  ms=Math.max(0,ms);var s=Math.ceil(ms/1000),h=Math.floor(s/3600),m=Math.floor(s%3600/60),r=s%60;
  return (h?h+':'+mtDeux(m):mtDeux(m))+':'+mtDeux(r);
}
function mtIl(ms){var d=Date.now()-ms;if(d<60000)return 'à l’instant';var m=Math.round(d/60000);if(m<60)return 'il y a '+m+' min';var h=Math.floor(m/60);return h<24?'il y a '+h+' h':'il y a '+Math.floor(h/24)+' j'}

/* ── Les nombres ── */
function mtPx(v,d){if(v==null||!isFinite(v))return '—';return Number(v).toLocaleString('en-US',{minimumFractionDigits:d==null?2:d,maximumFractionDigits:d==null?2:d})}
function mtPct(v,d){if(v==null||!isFinite(v))return '—';return (v>0?'+':v<0?'−':'')+Math.abs(v).toLocaleString('fr-FR',{minimumFractionDigits:d==null?2:d,maximumFractionDigits:d==null?2:d})+' %'}
function mtPts(v){if(v==null||!isFinite(v))return '—';var a=Math.abs(v);return (v>0?'+':v<0?'−':'')+a.toLocaleString('en-US',{maximumFractionDigits:a>=100?0:2})}
function mtUsd(v){return typeof argentDD==='function'?argentDD(v):'$'+Math.round(v)}
function mtSigne(v){return v>0?'pos':v<0?'neg':''}

/* ── Les données (fonctions Vercel) ── */
function mtGet(u){return fetch(u,{cache:'no-store'}).then(function(r){if(!r.ok)throw new Error('statut '+r.status);return r.json()})}
function mtFil(){
  return mtGet('/api/fil').then(function(j){
    var L=(j&&j.titres)||[];if(!L.length)throw new Error('vide');
    if(!MT.fil.vus){MT.fil.vus={};L.forEach(function(x){MT.fil.vus[x.id]=1})}
    else L.forEach(function(x){if(!MT.fil.vus[x.id]){MT.fil.vus[x.id]=1;MT.fil.neufs[x.id]=Date.now()}});
    MT.fil.titres=L;MT.fil.err=false;MT.fil.t=Date.now();
  }).catch(function(){MT.fil.err=true}).then(function(){mtRendreBloc('fil');mtRendreBloc('chrono');mtRendreBloc('briefing')});
}
function mtAgenda(){
  return mtGet('/api/agenda').then(function(j){MT.agenda.evts=(j&&j.evts)||[];MT.agenda.err=false;MT.agenda.t=Date.now()})
    .catch(function(){MT.agenda.err=true}).then(function(){mtRendreBloc('chrono');mtRendreBloc('comptes');mtRendreBloc('briefing');mtBarre()});
}
function mtCotes(){
  return mtGet('/api/marche?q=cotes').then(function(j){MT.cotes.c=(j&&j.cotes)||{};MT.cotes.err=false;MT.cotes.t=Date.now()})
    .catch(function(){MT.cotes.err=true}).then(function(){mtBandeau();mtRendreBloc('lourds');mtRendreBloc('mouvement');mtRendreBloc('briefing')});
}
function mtNiveaux(){
  return mtGet('/api/marche?q=niveaux').then(function(j){MT.niveaux.n=(j&&j.niveaux)||{};MT.niveaux.err=false;MT.niveaux.t=Date.now()})
    .catch(function(){MT.niveaux.err=true}).then(function(){mtRendreBloc('niveaux');mtRendreBloc('mouvement');mtRendreBloc('briefing')});
}
function mtResultats(){
  if(MT.resultats.r&&Date.now()-MT.resultats.t<3*3600e3)return Promise.resolve();
  return mtGet('/api/marche?q=resultats').then(function(j){MT.resultats.r=(j&&j.resultats)||[];MT.resultats.t=Date.now()})
    .catch(function(){MT.resultats.r=MT.resultats.r||[]}).then(function(){mtRendreBloc('lourds');mtRendreBloc('briefing')});
}

/* ══════════ Ouvrir, fermer ══════════ */
function mtOuvrir(){
  if(MT.ouvert)return;
  mtPref();
  var el=document.getElementById('mt');
  if(!el){el=document.createElement('div');el.id='mt';el.setAttribute('data-casse','non');el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Mode Trading');document.body.appendChild(el)}
  MT.ouvert=true;MT.edition=false;MT.choix=false;MT.phase='';MT.cartePosee='';MT.titre=document.title;
  document.documentElement.classList.add('mt-actif');
  mtCharpente();
  el.classList.remove('sort');el.classList.add('on','entree');
  setTimeout(function(){el.classList.remove('entree')},1400);
  mtFil();mtAgenda();mtCotes();mtNiveaux();mtResultats();
  MT.timers=[setInterval(mtSeconde,1000),setInterval(mtFil,30000),setInterval(mtCotes,60000),setInterval(mtNiveaux,180000),setInterval(mtAgenda,1800000)];
  mtVeille(true);
  document.addEventListener('keydown',mtClavier,true);
  document.addEventListener('visibilitychange',mtVisible);
  document.addEventListener('fullscreenchange',mtBarre);
  window.addEventListener('resize',mtRedim);
  setTimeout(function(){var b=el.querySelector('.mt-quitter');if(b)try{b.focus({preventScroll:true})}catch(_){}},60);
}
function mtFermer(){
  if(!MT.ouvert)return;
  MT.ouvert=false;
  MT.timers.forEach(clearInterval);MT.timers=[];
  mtVeille(false);
  document.removeEventListener('keydown',mtClavier,true);
  document.removeEventListener('visibilitychange',mtVisible);
  document.removeEventListener('fullscreenchange',mtBarre);
  window.removeEventListener('resize',mtRedim);
  mtLacher(null,true);if(MT.ro){MT.ro.disconnect();MT.ro=null}
  try{if(document.fullscreenElement)document.exitFullscreen()}catch(_){}
  if(MT.titre)document.title=MT.titre;
  document.documentElement.classList.remove('mt-actif','mt-alerte-5','mt-alerte-1');
  var el=document.getElementById('mt');
  if(el){el.classList.add('sort');setTimeout(function(){if(!MT.ouvert){el.classList.remove('on','sort');el.innerHTML=''}},260)}
  var l=document.getElementById('mt-lance');if(l)try{l.focus({preventScroll:true})}catch(_){}
}
function mtClavier(e){
  if(!MT.ouvert)return;
  if(e.key!=='Escape')return;
  if(MT.glisse||MT.prise){mtLacher(null,true);e.preventDefault();e.stopPropagation();return}
  // Une fenêtre de l'app au-dessus (confirmation, réglages) se ferme d'abord elle-même.
  if([].some.call(document.querySelectorAll('.jda-ov,.cpa-ov.on,.jd-cf-pop'),function(o){return o.getClientRects().length>0}))return;
  if(MT.choix){MT.choix=false;mtRendreBloc('comptes');e.preventDefault();return}
  if(MT.edition){mtEdition(false);e.preventDefault();return}
  if(document.fullscreenElement)return;
  e.preventDefault();mtFermer();
}
function mtVisible(){if(MT.ouvert&&document.visibilityState==='visible'){mtVeille(true);mtFil();mtCotes()}}
// L'écran reste allumé tant que le mode est ouvert.
function mtVeille(on){
  try{
    if(!on){if(MT.wake){MT.wake.release().catch(function(){});MT.wake=null}return}
    if(MT.wake||!navigator.wakeLock||document.visibilityState!=='visible')return;
    navigator.wakeLock.request('screen').then(function(w){MT.wake=w;w.addEventListener('release',function(){MT.wake=null;mtBarre()});mtBarre()}).catch(function(){});
  }catch(_){}
}
function mtPleinEcran(){
  try{
    if(document.fullscreenElement)document.exitFullscreen();
    else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(function(){});
  }catch(_){}
}

/* ══════════ La charpente ══════════ */
function mtCharpente(){
  var el=document.getElementById('mt'),P=mtPref();
  el.className='on '+P.format;
  el.innerHTML='<div class="mt-fond" aria-hidden="true"></div>'
    +'<header class="mt-barre" id="mt-barre"></header>'
    +'<div class="mt-tick" id="mt-tick"'+(P.bandeau?'':' hidden')+'></div>'
    +'<div class="mt-edit" id="mt-edit" hidden></div>'
    +'<main class="mt-grille" id="mt-grille"></main>';
  mtBarre();mtBandeau();mtGrille();
}
function mtBarre(){
  var b=document.getElementById('mt-barre');if(!b||!MT.ouvert)return;
  var P=mtPref(),now=Date.now(),M=mtMarche(now),fs=!!document.fullscreenElement;
  b.innerHTML='<div class="mt-marque"><svg class="mt-sceau" viewBox="0 0 120 120"><use href="#jd-seal"/></svg>'
      +'<div><b>Mode Trading</b><span class="mt-direct"><i></i>En direct'+(MT.wake?' · écran toujours allumé':'')+'</span></div></div>'
    +'<div class="mt-heures"><div><em>Paris</em><b id="mt-h-paris">'+mtHMS(now,'Europe/Paris')+'</b></div>'
      +'<div><em>New York</em><b id="mt-h-ny">'+mtHMS(now,'America/New_York')+'</b></div></div>'
    +'<div class="mt-etat '+M.etat+'" id="mt-etat"><i></i><div><b>'+esc(M.txt)+'</b><span>'+esc(M.sous)+(M.cible?' · <em data-mt-dans="'+M.cible+'">'+mtDuree(M.cible-now)+'</em>':'')+'</span></div></div>'
    +'<div class="mt-act">'
      +'<div class="mt-rail" role="tablist" aria-label="Format de l’écran">'
        +['mur','colonne'].map(function(f){var on=P.format===f;return '<button type="button" role="tab" aria-selected="'+on+'" class="'+(on?'on':'')+'" onclick="mtFormat(\''+f+'\')" data-tip="'+(f==='mur'?'Tout l’écran, sur trois colonnes':'Une colonne étroite, à côté de ta plateforme')+'">'+mtIco(f)+(f==='mur'?'Mur':'Colonne')+'</button>'}).join('')
      +'</div>'
      +'<button type="button" class="mt-bt'+(MT.edition?' on':'')+'" onclick="mtEdition()" aria-pressed="'+MT.edition+'">'+mtIco('reglage')+'<span>Personnaliser</span></button>'
      +'<button type="button" class="mt-bt rond" onclick="mtPleinEcran()" data-tip="'+(fs?'Quitter le plein écran':'Plein écran')+'" aria-label="'+(fs?'Quitter le plein écran':'Plein écran')+'">'+mtIco(fs?'sortir':'plein')+'</button>'
      +'<button type="button" class="mt-bt rond mt-quitter" onclick="mtFermer()" data-tip="Quitter le Mode Trading (Échap)" aria-label="Quitter le Mode Trading">'+mtIco('x')+'</button>'
    +'</div>';
}
function mtFormat(f){var P=mtPref();if(P.format===f)return;P.format=f;mtGarder();MT.cartePosee='';var el=document.getElementById('mt');el.classList.remove('mur','colonne');el.classList.add(f);mtBarre();mtGrille();if(MT.edition)mtEditRendre()}

/* L'état du marché américain (futures du CME et Wall Street), en heure de New York. */
function mtFerieUS(iso){
  return ((MT.agenda.evts)||[]).some(function(e){return e.impact==='Holiday'&&e.pays==='USD'&&mtParts(e.ts,'America/New_York').iso===iso});
}
function mtProchaineOuverture(iso){
  var d=iso;for(var i=0;i<8;i++){d=mtIsoPlus(d,1);var w=mtWd(d);if(w>=1&&w<=5&&!mtFerieUS(d))return mtNyMs(d,570)}
  return mtNyMs(mtIsoPlus(iso,1),570);
}
function mtMarche(now){
  var p=mtParts(now,'America/New_York'),m=p.h*60+p.mi,wd=p.wd,iso=p.iso,ferie=mtFerieUS(iso);
  if(wd===6||(wd===5&&m>=1020)||(wd===0&&m<1080)){
    var dim=mtIsoPlus(iso,wd===0?0:wd===6?1:2),c=mtNyMs(dim,1080);
    return {etat:'ferme',txt:'Marché fermé',sous:'Les futures rouvrent '+mtJourTxt(c,{weekday:'long'})+' à '+mtHM(c),cible:c};
  }
  if(m>=1020&&m<1080){var r=mtNyMs(iso,1080);return {etat:'pause',txt:'Pause des futures',sous:'Reprise à '+mtHM(r),cible:r}}
  if(wd>=1&&wd<=5&&!ferie&&m>=570&&m<960){var f=mtNyMs(iso,960);return {etat:'us',txt:'Séance US ouverte',sous:'Clôture à '+mtHM(f),cible:f}}
  if(wd>=1&&wd<=5&&!ferie&&m<570){var o=mtNyMs(iso,570);return {etat:'avant',txt:'Avant l’ouverture US',sous:'Wall Street ouvre à '+mtHM(o),cible:o}}
  var n=mtProchaineOuverture(iso);
  return {etat:'nuit',txt:ferie&&m<960?'Jour férié aux États-Unis':'Futures ouverts',sous:'Wall Street ouvre '+(mtParts(n,'Europe/Paris').iso===mtParts(now,'Europe/Paris').iso?'aujourd’hui':mtParts(n,'Europe/Paris').iso===mtParts(now+86400e3,'Europe/Paris').iso?'demain':mtJourTxt(n,{weekday:'long'}))+' à '+mtHM(n),cible:n};
}

/* ── Le bandeau des marchés ── */
var MT_TICK=[['NQ','Nasdaq',2],['ES','S&P 500',2],['YM','Dow',0],['RTY','Russell',1],['VIX','VIX',2],['DXY','Dollar',2],['US10Y','10 ans',3],['GC','Or',1],['CL','Pétrole',2],['BTC','Bitcoin',0]];
function mtSpark(s,w,h){
  if(!s||s.length<2)return '';
  var mn=Math.min.apply(null,s),mx=Math.max.apply(null,s),rg=mx-mn||1;
  var pts=s.map(function(v,i){return (i/(s.length-1)*w).toFixed(1)+','+(h-1-(v-mn)/rg*(h-2)).toFixed(1)}).join(' ');
  return '<svg class="mt-sp '+(s[s.length-1]>=s[0]?'pos':'neg')+'" viewBox="0 0 '+w+' '+h+'" width="'+w+'" height="'+h+'" aria-hidden="true"><polyline points="'+pts+'"/></svg>';
}
function mtBandeau(){
  var t=document.getElementById('mt-tick');if(!t||!MT.ouvert)return;
  var C=MT.cotes.c;
  if(!C){t.innerHTML='<div class="mt-tk-att">'+(MT.cotes.err?'Cours indisponibles pour le moment':'Chargement des marchés…')+'</div>';return}
  var items=MT_TICK.filter(function(x){return C[x[0]]}).map(function(x){
    var q=C[x[0]],v=x[0]==='US10Y'?mtPx(q.p,3)+' %':mtPx(q.p,x[2]);
    return '<span class="mt-tk"><em>'+x[1]+'</em><b>'+v+'</b>'+mtSpark(q.s,44,16)+'<i class="'+mtSigne(q.pct)+'">'+mtPct(q.pct)+'</i></span>';
  }).join('');
  t.innerHTML='<div class="mt-tk-rail"><div class="mt-tk-l">'+items+'</div><div class="mt-tk-l" aria-hidden="true">'+items+'</div></div>'
    +'<span class="mt-tk-dif" data-tip="Cours des futures et des indices avec quelques minutes de retard">Différé</span>';
}

/* ══════════ La grille et ses blocs ══════════
   Mur : 12 colonnes ; Colonne : une seule. Chaque bloc s'attrape par son titre (ou sa poignée) et se pose
   où l'on veut ; ses voisins se poussent et tout se tasse vers le haut. Le coin et les bords le
   redimensionnent ; un double-clic sur le coin rend la hauteur au contenu. Sous 860 px, les blocs
   s'empilent dans le même ordre. */
function mtDispo(){var P=mtPref();return P[P.format]}
function mtNCols(){return mtPref().format==='colonne'?1:12}
function mtEtroit(){return window.innerWidth<=860}
function mtBlocDe(b){return mtDispo().blocs.filter(function(o){return o.b===b})[0]||null}
function mtVisibles(){var D=mtDispo();return D.blocs.filter(function(o){return D.caches.indexOf(o.b)<0&&document.getElementById('mt-b-'+o.b)})}
function mtGrille(){
  var g=document.getElementById('mt-grille');if(!g)return;
  var D=mtDispo(),et=mtEtroit(),i=0,P=mtPref();
  MT.etroit=et;
  var m=document.getElementById('mt');if(m)m.classList.toggle('verrou',!!P.verrou);
  var vis=D.blocs.filter(function(o){return D.caches.indexOf(o.b)<0}).sort(function(a,b){return a.y-b.y||a.x-b.x});
  g.innerHTML='<div class="mt-plan'+(et?' pile':'')+'" id="mt-plan">'+vis.map(function(o,k){
    var b=o.b,B=MT_BLOCS[b];
    return '<section class="mt-b mt-b-'+b+(o.auto?'':' fixe')+'" id="mt-b-'+b+'" data-b="'+b+'" style="--i:'+(i++)+'" aria-label="'+esc(B.t)+'">'
      +'<button type="button" class="mt-poignee" aria-label="Déplacer « '+esc(B.t)+' » avec les flèches, Maj + flèches pour la taille" data-tip="Attrape pour déplacer"></button>'
      +'<header class="mt-b-h"><span class="mt-b-i">'+mtIco(B.i)+'</span><div><h3>'+esc(B.t)+'</h3><small>'+esc(B.s)+'</small></div>'
        +'<span class="mt-b-x" id="mt-x-'+b+'"></span>'+mtEditBoutons(b,k,vis.length,et)+'</header>'
      +'<div class="mt-b-c" id="mt-c-'+b+'"></div>'
      +'<span class="mt-rz e" data-rz="e" aria-hidden="true"></span><span class="mt-rz s" data-rz="s" aria-hidden="true"></span>'
      +'<span class="mt-rz se" data-rz="se" aria-hidden="true"><i></i></span>'
      +'</section>';
  }).join('')+'<div class="mt-ombre" id="mt-ombre" aria-hidden="true"></div></div>';
  var plan=document.getElementById('mt-plan');
  plan.addEventListener('pointerdown',mtPrise);
  plan.addEventListener('keydown',mtTouche);
  plan.addEventListener('dblclick',mtAjuster);
  Object.keys(MT_BLOCS).forEach(mtRendreBloc);
  mtDisposer(true);
  mtObserver();
}
// Tasser : chaque bloc, dans l'ordre, se pose juste sous les blocs déjà posés qui partagent ses colonnes.
// Pendant un glisser, l'ordre se lit au milieu des autres blocs : le bloc tenu passe devant un voisin dès
// que son haut (en montant) ou son bas (en descendant) dépasse le milieu de ce voisin.
function mtTasser(L,tenu,dir){
  var cle=function(o){return !tenu?o.y:o===tenu?(dir>0?o.y+o.h:o.y):o.y+o.h/2};
  var S=L.slice().sort(function(a,b){var d=cle(a)-cle(b);if(d)return d;if(a===tenu)return -1;if(b===tenu)return 1;return a.x-b.x});
  var poses=[];
  S.forEach(function(o){var y=0;poses.forEach(function(p){if(p.x<o.x+o.w&&o.x<p.x+p.w)y=Math.max(y,p.y+p.h)});o.y=y;poses.push(o)});
}
function mtDisposer(mesurer){
  var plan=document.getElementById('mt-plan');if(!plan||!MT.ouvert)return;
  var n=mtNCols(),G=MT_G,U=MT_U,gl=MT.glisse,vis=mtVisibles();
  if(MT.etroit){
    plan.style.height='';
    vis.slice().sort(function(a,b){return a.y-b.y||a.x-b.x}).forEach(function(o,i){var el=document.getElementById('mt-b-'+o.b);
      el.style.left=el.style.top=el.style.width=el.style.height='';el.style.order=i;el.classList.toggle('fixe',!o.auto)});
    return;
  }
  var W=plan.clientWidth,cw=(W-(n-1)*G)/n;MT.cw=cw;
  vis.forEach(function(o){
    o.w=Math.max(Math.min(MT_MINW,n),Math.min(n,Math.round(o.w)||n));o.x=Math.max(0,Math.min(n-o.w,Math.round(o.x)||0));
    var el=document.getElementById('mt-b-'+o.b);el.classList.toggle('fixe',!o.auto);el.style.order='';
    if(gl&&gl.o===o)return;
    el.style.left=(o.x*(cw+G))+'px';el.style.width=(o.w*cw+(o.w-1)*G)+'px';
    el.style.height=o.auto?'auto':(o.h*U-G)+'px';
  });
  if(mesurer)vis.forEach(function(o){if(!o.auto||(gl&&gl.o===o))return;var el=document.getElementById('mt-b-'+o.b);o.h=Math.max(MT_MINH,Math.ceil((el.offsetHeight+G)/U))});
  mtTasser(vis,gl&&gl.mode==='bouge'?gl.o:null,gl?gl.dir:0);
  var bas=0;
  vis.forEach(function(o){bas=Math.max(bas,o.y+o.h);if(gl&&gl.o===o)return;document.getElementById('mt-b-'+o.b).style.top=(o.y*U)+'px'});
  if(gl){
    bas=Math.max(bas,(gl.top+gl.el.offsetHeight+G)/U);
    var om=document.getElementById('mt-ombre'),o=gl.o;
    om.style.left=(o.x*(cw+G))+'px';om.style.top=(o.y*U)+'px';om.style.width=(o.w*cw+(o.w-1)*G)+'px';om.style.height=(o.h*U-G)+'px';
  }
  plan.style.height=Math.max(0,Math.ceil(bas)*U-G)+'px';
}
// Un bloc dont la hauteur suit son contenu se remesure quand ce contenu change (nouveau titre du fil…).
function mtObserver(){
  if(MT.ro){MT.ro.disconnect();MT.ro=null}
  if(typeof ResizeObserver!=='function'||MT.etroit)return;
  MT.ro=new ResizeObserver(function(){
    if(MT.glisse||!MT.ouvert)return;
    var ch=mtVisibles().some(function(o){if(!o.auto)return false;var el=document.getElementById('mt-b-'+o.b);return Math.max(MT_MINH,Math.ceil((el.offsetHeight+MT_G)/MT_U))!==o.h});
    if(ch)mtDisposer(true);
  });
  mtVisibles().forEach(function(o){MT.ro.observe(document.getElementById('mt-b-'+o.b))});
}
function mtRedim(){if(!MT.ouvert)return;if(mtEtroit()!==MT.etroit){MT.cartePosee='';mtGrille()}else mtDisposer(true)}

/* ── Attraper, poser, redimensionner (souris, stylet, doigt sur grand écran) ── */
function mtPrise(e){
  if(e.button!==0||MT.etroit||MT.prise||mtPref().verrou)return;
  var el=e.target.closest('.mt-b');if(!el)return;
  var rz=e.target.closest('.mt-rz'),poi=e.target.closest('.mt-poignee'),tete=e.target.closest('.mt-b-h');
  if(!rz&&!poi&&!tete)return;
  if(!rz&&!poi&&e.target.closest('button,a,input,textarea,select,label,[role="switch"],[role="tab"],.mt-b-x'))return;
  var o=mtBlocDe(el.dataset.b);if(!o)return;
  var r=el.getBoundingClientRect();
  MT.prise={o:o,el:el,x0:e.clientX,y0:e.clientY,ox:e.clientX-r.left,oy:e.clientY-r.top,w0:r.width,h0:r.height,rz:rz?rz.dataset.rz:'',parti:false,dernier:e};
  if(rz||poi)e.preventDefault();
  document.addEventListener('pointermove',mtBouge,true);
  document.addEventListener('pointerup',mtLacher,true);
  document.addEventListener('pointercancel',mtLacher,true);
}
function mtDemarrer(){
  var pr=MT.prise,o=pr.o,el=pr.el,plan=document.getElementById('mt-plan'),pl=plan.getBoundingClientRect(),r=el.getBoundingClientRect();
  pr.parti=true;
  MT.glisse={o:o,el:el,mode:pr.rz?'taille':'bouge',dir:0,y0:o.y,left:r.left-pl.left,top:r.top-pl.top,
    depart:mtVisibles().map(function(x){return {o:x,x:x.x,y:x.y,w:x.w,h:x.h,auto:x.auto}})};
  if(pr.rz&&o.auto){o.auto=false;o.h=Math.max(MT_MINH,Math.round((r.height+MT_G)/MT_U))}
  el.classList.add('prise');
  if(pr.rz)el.classList.add('fixe');
  var m=document.getElementById('mt');m.classList.add('glisse');
  try{var s=window.getSelection&&window.getSelection();if(s)s.removeAllRanges()}catch(_){}
  mtDisposer(false);
}
function mtBouge(e){
  var pr=MT.prise;if(!pr)return;pr.dernier=e;
  if(!pr.parti){if(Math.abs(e.clientX-pr.x0)+Math.abs(e.clientY-pr.y0)<(pr.rz?3:6))return;mtDemarrer()}
  e.preventDefault();
  var gl=MT.glisse,o=gl.o,el=gl.el,plan=document.getElementById('mt-plan');if(!plan)return;
  var pl=plan.getBoundingClientRect(),n=mtNCols(),cw=MT.cw,G=MT_G,U=MT_U;
  // On repart toujours de la disposition d'avant le geste : les voisins ne dérivent pas.
  gl.depart.forEach(function(d){if(d.o!==o){d.o.x=d.x;d.o.y=d.y}});
  if(gl.mode==='bouge'){
    var left=Math.max(-cw/2,Math.min(pl.width-el.offsetWidth+cw/2,e.clientX-pl.left-pr.ox)),top=Math.max(-24,e.clientY-pl.top-pr.oy);
    gl.left=left;gl.top=top;el.style.left=left+'px';el.style.top=top+'px';
    o.x=Math.max(0,Math.min(n-o.w,Math.round(left/(cw+G))));o.y=Math.max(0,top/U);gl.dir=o.y>gl.y0?1:-1;
  }else{
    var d=gl.depart.filter(function(x){return x.o===o})[0],dx=e.clientX-pr.x0,dy=e.clientY-pr.y0;
    var minW=Math.min(MT_MINW,n)*cw+(Math.min(MT_MINW,n)-1)*G,maxW=pl.width-o.x*(cw+G);
    var wp=pr.rz!=='s'&&n>1?Math.max(minW,Math.min(maxW,pr.w0+dx)):pr.w0,hp=pr.rz!=='e'?Math.max(MT_MINH*U-G,pr.h0+dy):pr.h0;
    el.style.width=wp+'px';el.style.height=hp+'px';
    o.w=Math.max(Math.min(MT_MINW,n),Math.min(n-o.x,Math.round((wp+G)/(cw+G))));o.h=Math.max(MT_MINH,Math.round((hp+G)/U));
    o.y=d.y;gl.top=d.y*U;
  }
  mtDisposer(false);
  // Près du haut ou du bas de l'écran, la salle défile.
  var sc=document.getElementById('mt');
  if(e.clientY>window.innerHeight-56)sc.scrollTop+=18;else if(e.clientY<140&&sc.scrollTop>0)sc.scrollTop-=18;
}
function mtLacher(e,annuler){
  var pr=MT.prise;if(!pr)return;
  document.removeEventListener('pointermove',mtBouge,true);
  document.removeEventListener('pointerup',mtLacher,true);
  document.removeEventListener('pointercancel',mtLacher,true);
  MT.prise=null;
  var gl=MT.glisse;if(!gl)return;
  if(annuler||(e&&e.type==='pointercancel'))gl.depart.forEach(function(d){d.o.x=d.x;d.o.y=d.y;d.o.w=d.w;d.o.h=d.h;d.o.auto=d.auto});
  MT.glisse=null;
  gl.el.classList.remove('prise');
  var m=document.getElementById('mt');if(m)m.classList.remove('glisse');
  // Le clic qui suit le lâcher ne doit rien déclencher (un bouton de l'en-tête, un lien du fil…).
  var fin=function(){document.removeEventListener('click',stop,true);document.removeEventListener('pointerdown',fin,true)},
    stop=function(ev){ev.stopPropagation();ev.preventDefault();fin()};
  document.addEventListener('click',stop,true);document.addEventListener('pointerdown',fin,true);
  mtDisposer(true);
  if(!annuler)mtGarder();
  if(MT.edition)mtEditRendre();
}
// Double-clic sur le coin : la hauteur suit de nouveau le contenu.
function mtAjuster(e){
  var rz=e.target.closest('.mt-rz');if(!rz||MT.etroit||mtPref().verrou)return;
  var el=rz.closest('.mt-b'),o=el&&mtBlocDe(el.dataset.b);if(!o)return;
  e.preventDefault();o.auto=true;mtDisposer(true);mtGarder();
}
// Au clavier, sur la poignée : flèches = déplacer, Maj + flèches = redimensionner.
function mtTouche(e){
  var poi=e.target.closest&&e.target.closest('.mt-poignee');if(!poi||MT.etroit||mtPref().verrou)return;
  var k=e.key;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].indexOf(k)<0)return;
  var el=poi.closest('.mt-b'),o=mtBlocDe(el.dataset.b),n=mtNCols(),vis=mtVisibles();if(!o)return;
  e.preventDefault();
  var croise=function(p){return p!==o&&p.x<o.x+o.w&&o.x<p.x+p.w};
  if(e.shiftKey){
    if(k==='ArrowLeft')o.w=Math.max(Math.min(MT_MINW,n),o.w-1);
    else if(k==='ArrowRight')o.w=Math.min(n-o.x,o.w+1);
    else{if(o.auto){o.auto=false}o.h=Math.max(MT_MINH,o.h+(k==='ArrowDown'?5:-5))}
  }else if(k==='ArrowLeft')o.x=Math.max(0,o.x-1);
  else if(k==='ArrowRight')o.x=Math.min(n-o.w,o.x+1);
  else if(k==='ArrowUp'){var h=vis.filter(function(p){return croise(p)&&p.y<o.y}).sort(function(a,b){return b.y-a.y})[0];if(h)o.y=h.y-.5}
  else{var b=vis.filter(function(p){return croise(p)&&p.y>o.y}).sort(function(a,c){return a.y-c.y})[0];if(b)o.y=b.y+.5}
  mtDisposer(true);mtGarder();
}
function mtRendreBloc(b){
  if(!MT.ouvert)return;
  var el=document.getElementById('mt-c-'+b);if(!el)return;
  try{
    var f=window['mtB_'+b];
    if(typeof f==='function')f(el,document.getElementById('mt-x-'+b));
  }catch(e){console.error('mode trading, bloc '+b+' :',e);el.innerHTML='<p class="mt-vide">Ce bloc n’a pas pu s’afficher.</p>'}
  mtSuivre(b);
}
// Un bloc à hauteur libre qui vient de changer de taille repousse aussitôt ses voisins (sans attendre l'image suivante).
function mtSuivre(b){
  var o=mtBlocDe(b);if(!o||!o.auto||MT.etroit||MT.glisse)return;
  var el=document.getElementById('mt-b-'+b);if(!el||el.style.height!=='auto')return;
  if(Math.max(MT_MINH,Math.ceil((el.offsetHeight+MT_G)/MT_U))!==o.h)mtDisposer(true);
}
function mtVide(txt,sous){return '<div class="mt-vide"><b>'+txt+'</b>'+(sous?'<span>'+sous+'</span>':'')+'</div>'}
function mtAttente(err,txt){return mtVide(err?'Source indisponible pour le moment':'Chargement…',err?txt||'Nouvel essai dans quelques instants.':'')}

/* ── Personnaliser : masquer, verrouiller, rétablir (et, sur un petit écran, monter / descendre) ── */
function mtEditBoutons(b,k,n,et){
  if(!MT.edition)return '';
  var bt=function(ic,act,lbl,off){return '<button type="button" class="mt-eb" onclick="mtBouger(\''+b+'\',\''+act+'\')"'+(off?' disabled':'')+' aria-label="'+lbl+'" data-tip="'+lbl+'">'+mtIco(ic)+'</button>'};
  return '<span class="mt-ebs">'+(et?bt('haut','h','Monter',k===0)+bt('bas','b','Descendre',k===n-1):'')+bt('oeilx','m','Masquer ce bloc')+'</span>';
}
function mtBouger(b,act){
  var D=mtDispo(),o=mtBlocDe(b);if(!o)return;
  if(act==='m'){var j=D.caches.indexOf(b);if(j>=0){D.caches.splice(j,1);o.y=Math.max(0,o.y-.5)}else D.caches.push(b)}
  else{
    var n=mtNCols(),S=D.blocs.filter(function(x){return D.caches.indexOf(x.b)<0}).sort(function(a,c){return a.y-c.y||a.x-c.x}),i=S.indexOf(o),v=S[act==='h'?i-1:i+1];
    if(!v)return;
    // Sur un petit écran, deux voisins échangent leur place.
    var tx=o.x,ty=o.y;o.x=Math.max(0,Math.min(n-o.w,v.x));o.y=v.y;v.x=Math.max(0,Math.min(n-v.w,tx));v.y=ty;
  }
  var tous=D.blocs.filter(function(x){return D.caches.indexOf(x.b)<0});mtTasser(tous);
  mtGarder();MT.cartePosee='';mtGrille();mtEditRendre();
}
function mtEdition(on){
  MT.edition=on==null?!MT.edition:!!on;
  var el=document.getElementById('mt');if(el)el.classList.toggle('edition',MT.edition);
  MT.cartePosee='';mtBarre();mtGrille();mtEditRendre();
}
function mtEditRendre(){
  var e=document.getElementById('mt-edit');if(!e)return;
  e.hidden=!MT.edition;if(!MT.edition){e.innerHTML='';return}
  var P=mtPref(),D=mtDispo(),et=mtEtroit();
  e.innerHTML='<div class="mt-edit-t"><b>'+mtIco('reglage')+'Ton écran'+(P.format==='mur'?' en mur':' en colonne')+'</b>'
      +'<span>'+(et?'Monte, descends ou masque les blocs. Sur un écran plus large, attrape-les par leur titre et tire leurs coins.'
        :'Attrape un bloc par son titre pour le poser où tu veux, tire son coin ou ses bords pour le redimensionner. Double-clic sur le coin : la hauteur suit le contenu.')+' Chaque format garde sa disposition.</span></div>'
    +'<div class="mt-edit-a">'
      +'<button type="button" class="mt-sw'+(P.bandeau?' on':'')+'" role="switch" aria-checked="'+P.bandeau+'" onclick="mtBandeauBascule()"><i></i>Bandeau des marchés</button>'
      +(et?'':'<button type="button" class="mt-sw'+(P.verrou?' on':'')+'" role="switch" aria-checked="'+!!P.verrou+'" onclick="mtVerrou()"><i></i>Verrouiller la disposition</button>')
      +(D.caches.length?'<span class="mt-edit-c">Masqués : '+D.caches.map(function(b){return '<button type="button" class="mt-chip" onclick="mtBouger(\''+b+'\',\'m\')">'+mtIco('plus')+esc(MT_BLOCS[b].t)+'</button>'}).join('')+'</span>':'')
      +'<button type="button" class="mt-bt" onclick="mtRetablir()">Rétablir</button>'
      +'<button type="button" class="mt-bt or" onclick="mtEdition(false)">'+mtIco('ok')+'Terminé</button>'
    +'</div>';
}
function mtVerrou(){var P=mtPref();P.verrou=!P.verrou;mtGarder();var m=document.getElementById('mt');if(m)m.classList.toggle('verrou',P.verrou);mtEditRendre()}
function mtBandeauBascule(){var P=mtPref();P.bandeau=!P.bandeau;mtGarder();var t=document.getElementById('mt-tick');if(t)t.hidden=!P.bandeau;mtEditRendre()}
function mtRetablir(){var P=mtPref();P[P.format]=mtDispoPropre(null,P.format);mtGarder();MT.cartePosee='';mtGrille();mtEditRendre()}

/* ══════════ Chaque seconde ══════════ */
function mtSeconde(){
  if(!MT.ouvert)return;
  var now=Date.now();
  var hp=document.getElementById('mt-h-paris'),hn=document.getElementById('mt-h-ny');
  if(hp)hp.textContent=mtHMS(now,'Europe/Paris');if(hn)hn.textContent=mtHMS(now,'America/New_York');
  document.querySelectorAll('#mt [data-mt-dans]').forEach(function(e){var d=+e.getAttribute('data-mt-dans')-now;e.textContent=d>0?mtDuree(d):'maintenant'});
  document.querySelectorAll('#mt [data-mt-chrono]').forEach(function(e){e.textContent=mtChrono(+e.getAttribute('data-mt-chrono')-now)});
  var N=mtProchaine(now),ph=N?N.phase:'';
  if(ph!==MT.phase||(N&&N.cle!==MT.cle)){MT.phase=ph;MT.cle=N&&N.cle;mtRendreBloc('chrono');mtRendreBloc('comptes')}
  var root=document.documentElement;
  root.classList.toggle('mt-alerte-5',ph==='proche');root.classList.toggle('mt-alerte-1',ph==='imminent');
  if(N&&(ph==='proche'||ph==='imminent'))document.title='⏱ '+mtChrono(N.ts-now)+' · '+mtNomCourt(N.evts[0])+' · Minotor';
  else if(MT.titre&&document.title!==MT.titre)document.title=MT.titre;
  if(++MT.tick%60===0){
    var M=document.getElementById('mt-etat');if(M&&mtMarche(now).etat!==(M.className.split(' ')[1]||''))mtBarre();
    mtRendreBloc('discipline');mtRendreBloc('comptes');mtRendreBloc('briefing');mtRendreBloc('fil');
  }
}

/* ══════════ Le chrono des news ══════════ */
var MT_MACRO_NOMS={CPI:'CPI m/m',PPI:'PPI m/m',NFP:'Non-Farm Employment Change',FOMC:'Federal Funds Rate'};
var MT_GLOSE=[
  [/core cpi/i,'Inflation hors énergie et alimentation'],[/\bcpi\b/i,'Inflation (CPI)'],[/core ppi/i,'Prix à la production, hors énergie'],[/\bppi\b/i,'Prix à la production (PPI)'],
  [/adp/i,'Emplois privés ADP'],[/non-?farm/i,'Emplois non agricoles (NFP)'],[/unemployment rate/i,'Taux de chômage'],[/unemployment claims|jobless/i,'Inscriptions au chômage'],
  [/average hourly/i,'Salaire horaire moyen'],[/federal funds|rate decision/i,'Décision de taux de la Fed'],[/fomc statement/i,'Communiqué de la Fed'],[/fomc press/i,'Conférence de presse de la Fed'],
  [/fomc meeting minutes|minutes/i,'Compte rendu de la Fed'],[/fed chair/i,'Discours du président de la Fed'],[/fomc member|fed /i,'Discours d’un membre de la Fed'],
  [/core pce/i,'Inflation PCE, hors énergie et alimentation'],[/\bpce\b/i,'Inflation PCE'],[/core retail/i,'Ventes au détail, hors automobiles'],[/retail sales/i,'Ventes au détail'],
  [/ism manufacturing/i,'Industrie (ISM)'],[/ism services/i,'Services (ISM)'],[/\bgdp\b/i,'Croissance (PIB)'],[/jolts/i,'Offres d’emploi (JOLTS)'],
  [/uom consumer sentiment/i,'Moral des ménages (Michigan)'],[/uom inflation/i,'Inflation anticipée (Michigan)'],[/trump/i,'Discours du président américain'],
  [/durable goods/i,'Commandes de biens durables'],[/empire state/i,'Industrie de New York'],[/philly fed/i,'Industrie de Philadelphie'],[/consumer confidence/i,'Confiance des ménages'],
  [/crude oil inventories/i,'Stocks de pétrole'],[/pending home|existing home|new home|building permits|housing starts/i,'Immobilier'],[/opec/i,'Réunion de l’OPEP'],[/holiday/i,'Jour férié']
];
function mtGlose(t){for(var i=0;i<MT_GLOSE.length;i++)if(MT_GLOSE[i][0].test(t))return MT_GLOSE[i][1];return ''}
function mtNomCourt(e){return e?String(e.titre).replace(/\s+m\/m$/i,'').slice(0,24):''}
// Les annonces américaines de la semaine (Forex Factory), puis le calendrier macro de Minotor au-delà.
function mtEvts(){
  var L=((MT.agenda.evts)||[]).filter(function(e){return e.pays==='USD'||(e.pays==='All'&&e.impact!=='Holiday')}).slice();
  var fin=-Infinity;
  if(L.length){var d0=mtParts(L[0].ts,'America/New_York').iso;fin=mtNyMs(mtIsoPlus(d0,7-mtWd(d0)),0)}
  if(typeof MACRO_CAL!=='undefined'){
    var auj=mtParts(Date.now(),'America/New_York').iso;
    Object.keys(MACRO_CAL).forEach(function(iso){
      if(iso<auj)return;
      (MACRO_CAL[iso]||[]).forEach(function(t){
        var ts=mtNyMs(iso,t==='FOMC'?840:510);
        if(ts<fin)return;
        L.push({id:'mc'+iso+t,titre:MT_MACRO_NOMS[t]||t,pays:'USD',ts:ts,impact:'High',prevu:'',prec:'',macro:true});
      });
    });
  }
  return L.sort(function(a,b){return a.ts-b.ts});
}
// La prochaine annonce à fort impact (et celles de la même minute) : calme, proche (≤ 5 min), imminent (≤ 1 min), tombé (15 min après).
function mtProchaine(now){
  var L=mtEvts().filter(function(e){return e.impact==='High'&&e.ts>now-15*60000});
  if(!L.length)return null;
  var ts=L[0].ts,G=L.filter(function(e){return e.ts===ts}),d=ts-now;
  return {ts:ts,evts:G,cle:ts+'',phase:d<=0?'tombe':d<=60000?'imminent':d<=300000?'proche':'calme'};
}
/* Le chiffre qui tombe : le titre « … Actual … (Forecast …, Previous …) » de FinancialJuice
   qui correspond à l'annonce, publié dans les minutes qui suivent. */
var MT_ALIAS=[[/unemployment claims/i,/jobless claims/i],[/^non-farm employment change/i,/non-?farm payrolls/i],[/adp non-farm/i,/adp/i],
  [/federal funds rate/i,/interest rate decision|fed funds/i],[/uom consumer sentiment/i,/michigan (consumer )?sentiment/i],[/uom inflation/i,/michigan.*inflation/i],
  [/core retail sales/i,/retail sales ex/i],[/ism services/i,/ism (services|non-manufacturing)/i],[/jolts/i,/jolts/i],[/core pce/i,/core pce/i]];
function mtNorme(t){return String(t||'').toLowerCase().replace(/m\/m/g,'mom').replace(/y\/y/g,'yoy').replace(/q\/q/g,'qoq').replace(/\b(prelim|flash|final|advance|us)\b/g,' ').replace(/[^a-z0-9% ]/g,' ').split(/\s+/).filter(function(w){return w.length>1})}
function mtResultat(e){
  var L=MT.fil.titres;if(!L||!e)return null;
  var mots=mtNorme(e.titre),core=/core/i.test(e.titre),best=null,score=0;
  L.forEach(function(x){
    if(x.d<e.ts-90000||x.d>e.ts+30*60000)return;
    if(!/\bactual\b/i.test(x.t)||!/^US\b/.test(x.t))return;
    if(!core&&/core/i.test(x.t))return;
    var tl=x.t.toLowerCase().replace(/m\/m/g,'mom'),s=0;
    var al=MT_ALIAS.find(function(a){return a[0].test(e.titre)});
    if(al&&al[1].test(x.t))s=1;
    else{var n=mots.filter(function(w){return tl.indexOf(w)>=0}).length;s=mots.length?n/mots.length:0}
    if(/mom/.test(mots.join(' '))&&/yoy/.test(tl)&&!/mom/.test(tl))s-=.5;
    if(/yoy/.test(mots.join(' '))&&/mom/.test(tl)&&!/yoy/.test(tl))s-=.5;
    if(s>score){score=s;best=x}
  });
  if(!best||score<.6)return null;
  var m=/actual\s+([^\s(]+)\s*(?:\(\s*forecast\s+([^,)]*)\s*,\s*previous\s+([^)]*)\))?/i.exec(best.t);
  if(!m)return null;
  var v=function(s){var n=parseFloat(String(s||'').replace(/[^\d.\-]/g,''));return isFinite(n)?n:null};
  var a=v(m[1]),f=v(m[2]);
  return {actuel:m[1],prevu:(m[2]||'').trim(),prec:(m[3]||'').trim(),ecart:a!=null&&f!=null?(a>f?'haut':a<f?'bas':'egal'):'',t:best.d};
}
function mtImpact(e){return e.impact==='High'?'fort':e.impact==='Medium'?'moyen':'ferie'}
/* La règle news d'une firme pour un compte (comparateur) : {txt, min (fenêtre en minutes) ou null, interdit}. */
function mtNewsDe(a){
  var R=mtRegles(a),t=R.news||'';
  if(!t)return null;
  var m=/±\s*(\d+)\s*min/i.exec(t),interdit=/interdit|restreint/i.test(t)&&!/^autoris/i.test(t);
  return {txt:t,min:m?+m[1]:null,interdit:interdit};
}
function mtB_chrono(el,x){
  var now=Date.now(),N=mtProchaine(now),L=mtEvts();
  if(!MT.agenda.evts&&!MT.agenda.err&&!L.length){el.innerHTML=mtAttente(false);return}
  if(x)x.innerHTML=MT.agenda.err?'<span class="mt-pil gris" data-tip="Le calendrier détaillé est indisponible : seules les grandes annonces (CPI, PPI, NFP, Fed) sont connues, à leur heure habituelle">Calendrier réduit</span>':'';
  var h='';
  if(N){
    var e0=N.evts[0],d=N.ts-now,loin=d>86400e3;
    h+='<div class="mt-ch '+N.phase+'">'
      +'<div class="mt-ch-t"><em>'+(N.phase==='tombe'?'C’est tombé':'Prochaine annonce à fort impact')+'</em>'
        +'<b>'+N.evts.map(function(e){return esc(e.titre)}).join(' · ')+'</b>'
        +'<span>'+esc(mtGlose(e0.titre))+(mtGlose(e0.titre)?' · ':'')+mtJourTxt(N.ts,{weekday:'long',day:'numeric',month:'short'})+' à '+mtHM(N.ts)+'</span></div>';
    if(N.phase==='tombe'){
      h+='<div class="mt-ch-r">'+N.evts.map(function(e){
        var r=mtResultat(e);
        return '<div class="mt-res'+(r?' '+r.ecart:'')+'"><span>'+esc(e.titre)+'</span>'
          +(r?'<b>'+esc(r.actuel)+'</b><small>attendu '+esc(r.prevu||e.prevu||'—')+' · précédent '+esc(r.prec||e.prec||'—')+'</small>'
            +'<i>'+({haut:'Au-dessus des attentes',bas:'En dessous des attentes',egal:'Conforme aux attentes'}[r.ecart]||'Publié')+'</i>'
          :'<b class="att">En attente du chiffre…</b><small>attendu '+esc(e.prevu||'—')+' · précédent '+esc(e.prec||'—')+'</small>')
        +'</div>';
      }).join('')+'</div>';
    }else{
      h+='<div class="mt-ch-n'+(loin?' loin':'')+'" '+(loin?'data-mt-dans="'+N.ts+'">'+mtDuree(d):'data-mt-chrono="'+N.ts+'">'+mtChrono(d))+'</div>'
        +'<div class="mt-ch-p">'+N.evts.filter(function(e){return e.prevu||e.prec}).slice(0,3).map(function(e){
          return '<span><em>'+esc(mtNomCourt(e))+'</em>prévu <b>'+esc(e.prevu||'—')+'</b> · précédent '+esc(e.prec||'—')+'</span>'}).join('')+'</div>';
    }
    // La règle news de la firme de chaque compte en séance, pour cette annonce.
    var zones=[],libres=0;
    mtSel().forEach(function(n){
      var a=mtCompte(n);if(!a)return;var r=mtNewsDe(a);if(!r){return}
      if(!r.interdit){libres++;return}
      zones.push({n:n,r:r});
    });
    if(zones.length){
      var parMin={};
      zones.forEach(function(z){var k=z.r.min==null?'?':z.r.min;(parMin[k]=parMin[k]||[]).push(z)});
      h+='<div class="mt-zones">'+Object.keys(parMin).map(function(k){
        var Z=parMin[k],noms=Z.map(function(z){return esc(nomDe(z.n))}).join(', ');
        return '<div class="mt-zone">'+mtIco('alerte')+'<span><b>'+noms+'</b> : '
          +(k==='?'?(/^tier 1 interdites$/i.test(Z[0].r.txt)?'annonces Tier 1 interdites':esc(Z[0].r.txt))+' — sois flat avant '+mtHM(N.ts)
            :'sois flat de <b>'+mtHM(N.ts-k*60000)+'</b> à <b>'+mtHM(N.ts+k*60000)+'</b> (±'+k+' min)')
          +'</span></div>';
      }).join('')+(libres?'<small class="mt-zone-ok">'+libres+' autre'+(libres>1?'s':'')+' compte'+(libres>1?'s':'')+' : news autorisées par la firme</small>':'')+'</div>';
    }
    h+='</div>';
  }else{
    h+=mtVide('Aucune annonce à fort impact à venir','Le calendrier de la semaine est vide pour les États-Unis.');
  }
  // Les annonces du jour (heure de Paris)
  var auj=mtParts(now,'Europe/Paris').iso;
  var J=L.filter(function(e){return mtParts(e.ts,'Europe/Paris').iso===auj});
  h+='<div class="mt-ag"><div class="mt-ag-h">Aujourd’hui</div>'
    +(J.length?'<ul>'+J.map(function(e){
      var passe=e.ts<=now,r=passe&&e.impact!=='Holiday'?mtResultat(e):null;
      return '<li class="'+mtImpact(e)+(passe?' passe':'')+(N&&N.ts===e.ts?' cible':'')+'"><time>'+(e.impact==='Holiday'?'—':mtHM(e.ts))+'</time><i></i>'
        +'<span><b>'+esc(e.titre)+'</b><small>'+esc(mtGlose(e.titre))+'</small></span>'
        +(r?'<em class="mt-ag-r '+r.ecart+'">'+esc(r.actuel)+'<small>prévu '+esc(r.prevu||e.prevu||'—')+'</small></em>'
          :e.prevu||e.prec?'<em class="mt-ag-r">'+esc(e.prevu||'—')+'<small>préc. '+esc(e.prec||'—')+'</small></em>':'')
      +'</li>';
    }).join('')+'</ul>':'<p class="mt-ag-v">Aucune annonce américaine importante aujourd’hui.</p>')
  +'</div>';
  var S=L.filter(function(e){return e.impact==='High'&&mtParts(e.ts,'Europe/Paris').iso>auj&&(!N||e.ts!==N.ts)}).slice(0,4);
  if(S.length)h+='<div class="mt-ag suite"><div class="mt-ag-h">Ensuite</div><ul>'+S.map(function(e){
    return '<li class="fort"><time>'+mtJourTxt(e.ts,{weekday:'short',day:'numeric'})+' '+mtHM(e.ts)+'</time><i></i><span><b>'+esc(e.titre)+'</b><small>'+esc(mtGlose(e.titre))+'</small></span></li>'}).join('')+'</ul></div>';
  el.innerHTML=h;
}

/* ══════════ Tes comptes en séance ══════════ */
function mtCompte(n){var A=(getUserData()||{}).accounts||{};return A[n]||null}
function mtPhase(a){return (a.phase||'challenge')==='funded'?(typeof estLive==='function'&&estLive(a)?'live':'funded'):'challenge'}
var MT_PH={challenge:'Challenge',funded:'Financé',live:'Live'};
function mtActifs(){
  var A=(getUserData()||{}).accounts||{},rang={challenge:0,funded:1,live:2};
  return Object.keys(A).filter(function(n){return (A[n].state||'active')==='active'}).sort(function(x,y){
    return (rang[mtPhase(A[x])]-rang[mtPhase(A[y])])||String(nomDe(x)).localeCompare(String(nomDe(y)),'fr',{numeric:true});
  });
}
// Les comptes tradés aujourd'hui : tous les comptes actifs, sauf ceux que le trader a retirés.
function mtSel(){var A=mtActifs(),s=mtPref().comptes;return Array.isArray(s)?A.filter(function(n){return s.indexOf(n)>=0}):A}
function mtBascule(n){
  var P=mtPref(),A=mtActifs(),s=Array.isArray(P.comptes)?P.comptes.filter(function(x){return A.indexOf(x)>=0}):A.slice(),i=s.indexOf(n);
  if(i>=0)s.splice(i,1);else s.push(n);
  P.comptes=s.length===A.length?null:s;mtGarder();mtRendreBloc('comptes');mtRendreBloc('discipline');mtRendreBloc('chrono');mtRendreBloc('briefing');
}
function mtTous(on){var P=mtPref();P.comptes=on?null:[];mtGarder();mtRendreBloc('comptes');mtRendreBloc('discipline');mtRendreBloc('chrono');mtRendreBloc('briefing')}
function mtChoisir(){MT.choix=!MT.choix;mtRendreBloc('comptes')}
/* Les règles du comparateur pour un compte : la firme, la formule de sa phase et sa taille. */
function mtRegles(a){
  var F=null,P=null,T=null,news='';
  try{
    if(a.cpf&&a.cpf.f&&typeof cpfFirme==='function')F=cpfFirme(a.cpf.f);
    if(!F&&typeof cpfPfTrouver==='function')F=cpfPfTrouver(a.propFirm);
    if(F&&a.cpf&&a.cpf.p&&a.cpf.f===F.id){
      if(a.cpf.type==='fin')P=(F.finances||[]).find(function(x){return x.id===a.cpf.p})||null;
      else if((a.phase||'challenge')==='funded'&&typeof wcfFinPour==='function')P=wcfFinPour(F,a.cpf.p);
      else P=(F.evals||[]).find(function(x){return x.id===a.cpf.p})||null;
    }
    if(P)T=(P.tailles||[]).find(function(x){return Number(x.t)===Number(a.size)})||null;
    news=T&&T.news||'';
    // Une évaluation ne dit rien des news : celle du financé qui suit fait foi.
    if(!news&&F&&a.cpf&&a.cpf.p&&typeof wcfFinPour==='function'){
      var fin=wcfFinPour(F,a.cpf.p),tf=fin&&(fin.tailles||[]).find(function(x){return Number(x.t)===Number(a.size)});
      news=tf&&tf.news||'';
    }
    // Sans formule : si toutes les formules de la firme disent la même chose, c'est la règle.
    if(!news&&F){
      var vus={};(F.finances||[]).forEach(function(p){(p.tailles||[]).forEach(function(t){if(t.news)vus[t.news]=1})});
      var k=Object.keys(vus);if(k.length===1)news=k[0];
    }
  }catch(_){}
  return {F:F,P:P,T:T,news:news};
}
// « 6 minis / 60 micros » → « 6 minis », « ou 60 micros ».
function mtTaille(t){
  var m=/(\d+)\s*minis?\s*\/\s*(\d+)\s*micros?/i.exec(String(t||''));
  if(m)return {b:m[1]+' mini'+(+m[1]>1?'s':''),s:'ou '+m[2]+' micros'};
  return t?{b:String(t),s:'par position'}:{b:'',s:''};
}
function mtNewsPrecision(nw){
  var m=/\(([^)]*)\)/.exec(nw.txt),p=m?m[1].replace(/±\s*\d+\s*min\s*/i,'').trim():'';
  if(p)return p.charAt(0).toUpperCase()+p.slice(1);
  return nw.interdit?(/tier 1/i.test(nw.txt)?'Annonces Tier 1':'Pendant les annonces'):'Pas de restriction';
}
function mtMontant(v){if(typeof v==='number')return v>0?v:null;var m=/\$\s*([\d,]+)/.exec(String(v||''));return m?+m[1].replace(/,/g,''):(/^\d+$/.test(String(v||''))?+v:null)}
// L'heure de flat de la firme (relevée en heure de Paris), ramenée à New York pour suivre les changements d'heure.
function mtFlat(F,now){
  var m=/^(\d{1,2})\s*h\s*(\d{2})?/.exec(String(F&&F.flat||''));if(!m)return null;
  var paris=(+m[1])*60+(+m[2]||0),ny=(paris-360+1440)%1440;
  var p=mtParts(now,'America/New_York'),iso=p.iso,cur=p.h*60+p.mi;
  // Après la reprise de 18 h, la séance en cours est celle du lendemain.
  if(cur>=1080&&ny<1080)iso=mtIsoPlus(iso,1);
  var w=mtWd(iso);if(w===6)iso=mtIsoPlus(iso,2);else if(w===0)iso=mtIsoPlus(iso,1);
  return mtNyMs(iso,ny);
}
function mtB_comptes(el,x){
  var A=mtActifs(),S=mtSel(),now=Date.now(),N=mtProchaine(now);
  if(x)x.innerHTML=A.length?'<button type="button" class="mt-lien'+(MT.choix?' on':'')+'" onclick="mtChoisir()">'+(MT.choix?'Fermer':'Choisir · '+S.length+'/'+A.length)+'</button>':'';
  if(!A.length){el.innerHTML=mtVide('Aucun compte actif','Ajoute tes comptes pour suivre leurs règles pendant la séance.');return}
  var h='';
  if(MT.choix){
    h+='<div class="mt-choix"><div class="mt-choix-t">Les comptes que tu trades aujourd’hui<span><button type="button" class="mt-lien" onclick="mtTous(true)">Tous</button><button type="button" class="mt-lien" onclick="mtTous(false)">Aucun</button></span></div>'
      +'<div class="mt-choix-l">'+A.map(function(n){var a=mtCompte(n),on=S.indexOf(n)>=0;
        return '<button type="button" class="mt-chip'+(on?' on':'')+'" aria-pressed="'+on+'" data-n="'+esc(n)+'" onclick="mtBascule(this.dataset.n)"><i class="mt-ph '+mtPhase(a)+'"></i>'+(fLogo(a.propFirm||'','mt-lg')||'')+esc(nomDe(n))+'</button>'}).join('')+'</div></div>';
  }
  if(!S.length){el.innerHTML=h+mtVide('Aucun compte choisi','Choisis les comptes que tu trades aujourd’hui.');return}
  var rows=S.map(function(n){
    var a=mtCompte(n),R=mtRegles(a),ph=mtPhase(a),F=R.F,fl=F?mtFlat(F,now):null,E=null;
    try{E=typeof ddEtat==='function'?ddEtat(a,a.phase==='funded'?'funded':'challenge'):null}catch(_){E=null}
    var dll=Number(a.dailyLoss)>0?Number(a.dailyLoss):mtMontant(R.T&&R.T.dll),taille=R.T&&R.T.sizing&&!/^non$/i.test(R.T.sizing)&&!/^oui\s*\(scaling/i.test(R.T.sizing)?R.T.sizing:(Number(a.clipSize)>0?a.clipSize+' contrat'+(a.clipSize>1?'s':''):'');
    var tl=mtTaille(taille),nw=mtNewsDe(a),scal=F&&F.scalping&&!/^tout type/i.test(F.scalping)?F.scalping:'';
    var ddPct=E&&E.base>0?Math.max(0,Math.min(100,E.room/E.base*100)):null;
    var flCls=fl==null?'':fl-now<0?'passe':fl-now<5*60000?'rouge':fl-now<15*60000?'ambre':'';
    return {n:n,fl:fl,html:'<article class="mt-cpt '+ph+'">'
      +'<header><span class="mt-cpt-lg">'+(fLogo(a.propFirm||'','mt-lg')||'<i>'+esc(String(nomDe(n)).slice(0,2))+'</i>')+'</span>'
        +'<div class="mt-cpt-n"><b>'+esc(nomDe(n))+'</b><small><i class="mt-ph '+ph+'"></i>'+MT_PH[ph]+(F?' · '+esc(F.nom):'')+'</small></div>'
        +(fl!=null?'<span class="mt-flat '+flCls+'" data-tip="Heure à laquelle la firme veut que tu sois flat">'+mtIco('horloge')+'<span>Flat '+mtHM(fl)+'</span>'+(fl>now?'<em data-mt-dans="'+fl+'">'+mtDuree(fl-now)+'</em>':'<em>passée</em>')+'</span>':'')
      +'</header>'
      +'<div class="mt-cpt-g">'
        +(E?'<div class="mt-kv dd '+(ddPct<25?'rouge':ddPct<50?'ambre':'')+'"'+(E.type==='trailing'?' data-tip="Trailing : la dernière valeur saisie après une séance"':'')+'><em>Drawdown</em><b>'+mtUsd(E.room)+'</b><i style="--w:'+(ddPct||0).toFixed(1)+'%"></i><small>restant sur '+mtUsd(E.base)+' · '+({eod:'EOD',trailing:'trailing',statique:'statique'}[E.type])+'</small></div>'
          :'<div class="mt-kv"><em>Drawdown</em><b class="gris">—</b><small>non renseigné</small></div>')
        +'<div class="mt-kv"><em>Perte max du jour</em><b>'+(dll?mtUsd(dll):'Aucune')+'</b><small>'+(dll&&E&&E.jourPL?'P&L saisi aujourd’hui : '+mtUsd(E.jourPL):dll?'stop de la journée':'pas de limite chez la firme')+'</small></div>'
        +'<div class="mt-kv"><em>Taille max</em><b>'+(tl.b?esc(tl.b):'—')+'</b><small>'+(tl.b?esc(tl.s):'non renseignée')+'</small></div>'
        +'<div class="mt-kv news '+(nw&&nw.interdit?'ambre':nw?'vert':'')+'"><em>News</em><b>'+(nw?(nw.interdit?(nw.min?'±'+nw.min+' min':'Interdites'):'Autorisées'):'—')+'</b><small>'+(nw?esc(mtNewsPrecision(nw)):'règle non renseignée')+'</small></div>'
      +'</div>'
      +(scal?'<p class="mt-cpt-r">'+mtIco('alerte')+'<span>'+esc(scal)+'</span></p>':'')
    +'</article>'};
  });
  // En tête : le flat le plus proche et les comptes concernés par la prochaine annonce.
  var proch=rows.filter(function(r){return r.fl!=null&&r.fl>now}).sort(function(a,b){return a.fl-b.fl})[0];
  var zone=N?S.filter(function(n){var r=mtNewsDe(mtCompte(n));return r&&r.interdit}).length:0;
  h+='<div class="mt-cpt-tete">'
    +(proch?'<span class="mt-pil">'+mtIco('horloge')+'Premier flat : <b>'+mtHM(proch.fl)+'</b> ('+esc(String(nomDe(proch.n)))+') · <em data-mt-dans="'+proch.fl+'">'+mtDuree(proch.fl-now)+'</em></span>':'')
    +(N&&zone?'<span class="mt-pil ambre">'+mtIco('alerte')+zone+' compte'+(zone>1?'s':'')+' à mettre à plat pour '+esc(mtNomCourt(N.evts[0]))+' ('+mtHM(N.ts)+')</span>':'')
  +'</div>';
  el.innerHTML=h+'<div class="mt-cpts">'+rows.map(function(r){return r.html}).join('')+'</div>';
}

/* ══════════ Ta discipline ══════════ */
var MT_HM_RE=/^Trader uniquement de (\d{2}:\d{2}) à (\d{2}:\d{2})$/;
function mtMin(hm){var p=String(hm).split(':');return (+p[0])*60+(+p[1]||0)}
function mtCocher(key){
  var k=todayISO(),d=riskDay(k);d.checks=d.checks||{};
  if(d.checks[key])delete d.checks[key];else d.checks[key]=true;
  var it=riskItems(k),done=it.filter(function(x){return d.checks[x.key]}).length;
  if(done&&it.length){d.verdict=typeof dscVerdictAuto==='function'?dscVerdictAuto(Math.round(done/it.length*100)):'';d.vAuto=true}else{d.verdict='';delete d.vAuto}
  mtRendreBloc('discipline');mtRendreBloc('briefing');
  riskSave();
  try{if(typeof currentView!=='undefined'&&currentView==='risk'&&typeof dscRendre==='function')dscRendre()}catch(_){}
}
// Tes fenêtres de trading du jour : les horaires des comptes en séance et tes règles « Trader uniquement de … à … ».
function mtFenetres(items,S){
  var out=[],vus={};
  items.forEach(function(x){
    var w=[];
    if(x.group==='Horaires'&&x.compte&&S.indexOf(x.compte)>=0){
      try{var R=riskData(),F=ficheJourEff(R.comptes[x.compte],dowDe(todayISO()));w=ficheHoraires(F)}catch(_){}
    }
    var m=MT_HM_RE.exec(String(x.label||'').trim());if(m)w=[{de:m[1],a:m[2]}];
    w.forEach(function(h){var k=h.de+'|'+h.a;if(vus[k])return;vus[k]=1;out.push({de:mtMin(h.de),a:mtMin(h.a),txt:h.de+' → '+h.a})});
  });
  return out.sort(function(a,b){return a.de-b.de});
}
function mtDans(f,m){return f.a>f.de?m>=f.de&&m<f.a:m>=f.de||m<f.a}
function mtB_discipline(el,x){
  if(typeof riskItems!=='function'){el.innerHTML=mtVide('La Discipline n’est pas chargée');return}
  var k=todayISO(),it=riskItems(k),R=riskData(),d=R.days[k]||{},ch=d.checks||{},S=mtSel();
  var p=mtParts(Date.now(),'Europe/Paris'),mn=p.h*60+p.mi;
  var done=it.filter(function(i){return ch[i.key]}).length,tot=it.length,pct=tot?Math.round(done/tot*100):0;
  if(x)x.innerHTML=tot?'<span class="mt-dsc-sc'+(done===tot?' plein':'')+'"><b>'+done+'</b>/'+tot+'</span>':'';
  var Fw=mtFenetres(it,S),h='';
  // La frise des sessions, en heure de Paris, et tes horaires.
  var auj=mtParts(Date.now(),'America/New_York').iso,o=mtParts(mtNyMs(auj,570),'Europe/Paris'),c=mtParts(mtNyMs(auj,960),'Europe/Paris');
  var usD=o.h*60+o.mi,usA=c.h*60+c.mi;
  var seg=function(de,a,cls,lbl){return '<i class="'+cls+'" style="left:'+(de/14.4).toFixed(2)+'%;width:'+((a-de)/14.4).toFixed(2)+'%" data-tip="'+lbl+'"></i>'};
  var dans=Fw.find(function(f){return mtDans(f,mn)}),suiv=Fw.filter(function(f){return f.de>mn}).sort(function(a,b){return a.de-b.de})[0];
  var etat=!Fw.length?'<span class="gris">Aucun horaire fixé pour aujourd’hui</span>'
    :dans?'<span class="vert">'+mtIco('ok')+'Dans ta fenêtre '+dans.txt+'</span>'
    :'<span class="ambre">'+mtIco('alerte')+'Hors de tes horaires'+(suiv?' · prochaine fenêtre à '+suiv.txt.slice(0,5):' · plus de fenêtre aujourd’hui')+'</span>';
  h+='<div class="mt-ses">'
    +'<div class="mt-ses-l">'+seg(0,540,'asie','Session asiatique · 00:00 → 09:00')+seg(540,usD,'europe','Session européenne · 09:00 → '+mtDeux(o.h)+':'+mtDeux(o.mi))+seg(usD,usA,'us','Session US · '+mtDeux(o.h)+':'+mtDeux(o.mi)+' → '+mtDeux(c.h)+':'+mtDeux(c.mi))
      +Fw.map(function(f){return f.a>f.de?seg(f.de,f.a,'moi','Ta fenêtre · '+f.txt):seg(f.de,1440,'moi','Ta fenêtre · '+f.txt)+seg(0,f.a,'moi','Ta fenêtre · '+f.txt)}).join('')
      +'<b class="mt-ses-now" style="left:'+(mn/14.4).toFixed(2)+'%"><em>'+mtDeux(p.h)+':'+mtDeux(p.mi)+'</em></b></div>'
    +'<div class="mt-ses-e"><span>Asie</span><span>Europe</span><span>US</span></div>'
    +'<div class="mt-ses-s">'+etat+'</div>'
  +'</div>';
  if(!tot){
    h+=mtVide('Pas encore de règles pour aujourd’hui','Pose tes règles dans la Discipline : elles s’afficheront ici pendant la séance.')
      +'<div class="mt-dsc-a"><button type="button" class="mt-bt or" onclick="mtVersDiscipline()">'+mtIco('bouclier')+'Poser mes règles</button></div>';
    el.innerHTML=h;return;
  }
  // Pour tous les comptes, puis les comptes en séance ; les autres comptes restent repliés.
  var gen=it.filter(function(i){return !i.compte}),par={};
  it.forEach(function(i){if(i.compte)(par[i.compte]=par[i.compte]||[]).push(i)});
  var item=function(i){
    var on=!!ch[i.key],tag='';
    if(i.group==='Horaires'||MT_HM_RE.test(String(i.label||'').trim())){
      var f=mtFenetres([i],i.compte?[i.compte]:[]),ok=f.some(function(w){return mtDans(w,mn)});
      if(f.length)tag='<em class="mt-dsc-tag '+(ok?'vert':'ambre')+'">'+(ok?'maintenant : dans la fenêtre':'maintenant : hors fenêtre')+'</em>';
    }
    return '<button type="button" class="mt-it'+(on?' on':'')+'" role="checkbox" aria-checked="'+on+'" data-k="'+esc(i.key)+'" onclick="mtCocher(this.dataset.k)">'
      +'<span class="mt-ck">'+mtIco('ok')+'</span><span class="mt-it-t"><b>'+esc(i.label)+'</b>'+(i.desc&&i.group!=='Horaires'?'<small>'+esc(i.desc)+'</small>':i.group==='Horaires'?'<small>'+esc(i.desc)+'</small>':'')+tag+'</span></button>';
  };
  var grp=function(t,L,lg){var ok=L.filter(function(i){return ch[i.key]}).length;return '<div class="mt-dsc-g"><div class="mt-dsc-gt">'+(lg||'')+'<b>'+t+'</b><em class="mt-dsc-n">'+ok+'/'+L.length+'</em></div>'+L.map(item).join('')+'</div>'};
  h+='<div class="mt-dsc-an"><div class="mt-an" style="--p:'+pct+'"><b>'+pct+'<i>%</i></b></div><div><b>'+(done===tot?'Tout est tenu pour l’instant':'Tes engagements du jour')+'</b><span>'+done+' sur '+tot+' cochés · ils rejoignent ton bilan du soir</span></div></div>';
  if(gen.length)h+=grp('Pour tous les comptes',gen);
  var autres=0;
  Object.keys(par).forEach(function(n){
    if(S.indexOf(n)<0){autres+=par[n].length;return}
    var a=mtCompte(n)||{};h+=grp(esc(nomDe(n)),par[n],fLogo(a.propFirm||'','mt-lg'));
  });
  if(autres)h+='<p class="mt-dsc-autres">'+autres+' règle'+(autres>1?'s':'')+' de comptes que tu ne trades pas aujourd’hui, dans la Discipline.</p>';
  el.innerHTML=h;
}
function mtVersDiscipline(){mtFermer();try{switchView('risk')}catch(_){}}

/* ══════════ Le fil FinancialJuice ══════════ */
var MT_CLES=['fed','fomc','rate cut','rate hike','interest rate','cpi','pce','ppi','payroll','non-farm','nonfarm','jobless','unemployment','gdp','ism','retail sales',
  'treasury','yield','tariff','trump','white house','nasdaq','s&p','nvidia','apple','microsoft','amazon','meta','alphabet','google','tesla','broadcom',
  'opec','war','attack','missile','sanction','shutdown','recession','default','downgrade','earnings','guidance','breaking'];
var MT_CLES_RE=new RegExp('(^|[^a-z])('+MT_CLES.map(function(k){return k.replace(/[.*+?^${}()|[\]\\&]/g,'\\$&')+(k.length<5?'(?![a-z])':'')}).join('|')+')','i');
function mtImportant(t){
  if(/^US\b.*\bactual\b/i.test(t))return 'donnee';
  return MT_CLES_RE.test(t)?'cle':'';
}
function mtMots(){return mtPref().mots.map(function(m){return String(m).trim().toLowerCase()}).filter(Boolean)}
function mtSurligne(t,mots){
  var s=esc(t);
  mots.forEach(function(m){var re=new RegExp('('+m.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','gi');s=s.replace(re,'<mark>$1</mark>')});
  return s;
}
function mtB_fil(el,x){
  var P=mtPref(),L=MT.fil.titres,mots=mtMots();
  if(x)x.innerHTML='<div class="mt-rail petit" role="tablist" aria-label="Filtre du fil">'+[['tout','Tout'],['important','Important'],['mots','Mes mots']].map(function(f){
    var on=P.filtre===f[0];return '<button type="button" role="tab" aria-selected="'+on+'" class="'+(on?'on':'')+'" onclick="mtFiltre(\''+f[0]+'\')">'+f[1]+'</button>'}).join('')+'</div>';
  var h='';
  if(P.filtre==='mots'){
    h+='<div class="mt-mots">'+P.mots.map(function(m,i){return '<span class="mt-chip on">'+esc(m)+'<button type="button" onclick="mtMotRetirer('+i+')" aria-label="Retirer '+esc(m)+'">'+mtIco('x')+'</button></span>'}).join('')
      +'<form onsubmit="mtMotAjouter(event)"><input id="mt-mot" type="text" maxlength="40" placeholder="Ajouter un mot (Nvidia, tariff…)" autocomplete="off"><button type="submit" class="mt-bt rond" aria-label="Ajouter">'+mtIco('plus')+'</button></form></div>';
  }
  if(!L){el.innerHTML=h+mtAttente(MT.fil.err,'Le fil de FinancialJuice ne répond pas. Nouvel essai dans 30 secondes.');return}
  var F=L.filter(function(t){
    if(P.filtre==='important')return !!mtImportant(t.t)||mots.some(function(m){return t.t.toLowerCase().indexOf(m)>=0});
    if(P.filtre==='mots')return mots.some(function(m){return t.t.toLowerCase().indexOf(m)>=0});
    return true;
  }).slice(0,60);
  var now=Date.now();
  h+=F.length?'<ul class="mt-fil">'+F.map(function(t){
    var imp=mtImportant(t.t),ar=MT.fil.neufs[t.id],neuf=ar&&now-ar<4000,recent=ar&&now-ar<300000;
    return '<li class="'+(imp?'imp '+imp:'')+(neuf?' neuf':'')+(recent?' recent':'')+'"><time datetime="'+new Date(t.d).toISOString()+'">'+mtHM(t.d)+'</time>'
      +'<a href="'+esc(t.l)+'" target="_blank" rel="noopener noreferrer">'+mtSurligne(t.t,mots)+'</a>'
      +(imp==='donnee'?'<em class="mt-tag-d">Donnée US</em>':'')+'</li>';
  }).join('')+'</ul>'
    :mtVide(P.filtre==='mots'?(mots.length?'Aucun titre avec tes mots':'Ajoute les mots que tu surveilles'):'Rien d’important pour l’instant',P.filtre==='mots'&&!mots.length?'Un titre qui les contient ressort en or dans le fil.':'');
  h+='<p class="mt-src">Source : <a href="https://www.financialjuice.com" target="_blank" rel="noopener noreferrer">FinancialJuice</a>'+(MT.fil.t?' · mis à jour '+mtHM(MT.fil.t):'')+(MT.fil.err?' · <span class="ambre">dernier essai sans réponse</span>':'')+'</p>';
  // Le défilement de la liste reste où il était.
  var ul=el.querySelector('.mt-fil'),top=ul?ul.scrollTop:0,ae=document.activeElement&&document.activeElement.id==='mt-mot';
  el.innerHTML=h;
  var ul2=el.querySelector('.mt-fil');if(ul2&&top)ul2.scrollTop=top;
  if(ae){var i=document.getElementById('mt-mot');if(i)i.focus()}
}
function mtFiltre(f){var P=mtPref();P.filtre=f;mtGarder();mtRendreBloc('fil')}
function mtMotAjouter(e){
  e.preventDefault();var i=document.getElementById('mt-mot'),v=String(i&&i.value||'').trim();if(!v)return;
  var P=mtPref();if(P.mots.map(function(m){return m.toLowerCase()}).indexOf(v.toLowerCase())<0)P.mots.push(v.slice(0,40));
  mtGarder();mtRendreBloc('fil');var j=document.getElementById('mt-mot');if(j)j.focus();
}
function mtMotRetirer(i){var P=mtPref();P.mots.splice(i,1);mtGarder();mtRendreBloc('fil')}

/* ══════════ Les niveaux du jour (NQ, ES) ══════════ */
var MT_INS={NQ:['NQ','Nasdaq 100'],ES:['ES','S&P 500']};
function mtLevels(n){
  var L=[];
  if(n.veille){L.push([n.veille.h,'Plus haut de la veille','PDH']);L.push([n.veille.b,'Plus bas de la veille','PDL']);L.push([n.veille.c,'Clôture de la veille','PDC'])}
  if(n.nuit){L.push([n.nuit.h,'Plus haut de la nuit','ONH']);L.push([n.nuit.b,'Plus bas de la nuit','ONL'])}
  if(n.ouverture!=null)L.push([n.ouverture,'Ouverture de Wall Street','Open']);
  if(n.ib){L.push([n.ib.h,'Haut des 30 premières minutes'+(n.ib.complet?'':' (en cours)'),'IBH']);L.push([n.ib.b,'Bas des 30 premières minutes'+(n.ib.complet?'':' (en cours)'),'IBL'])}
  return L.filter(function(l){return l[0]!=null&&isFinite(l[0])});
}
function mtB_niveaux(el,x){
  var N=MT.niveaux.n;
  if(!N){el.innerHTML=mtAttente(MT.niveaux.err);return}
  var der=Math.max.apply(null,Object.keys(N).map(function(k){return N[k].maj||0})),ret=der?Math.round((Date.now()-der*1000)/60000):0;
  if(x)x.innerHTML=ret>=3?'<span class="mt-pil gris" data-tip="Les cours des futures arrivent avec du retard (source gratuite)">Différé ~'+ret+' min</span>':'';
  el.innerHTML='<div class="mt-nivs">'+['NQ','ES'].filter(function(k){return N[k]}).map(function(k){
    var n=N[k],L=mtLevels(n),p=n.prix;
    var rows=L.map(function(l){return {p:l[0],lib:l[1],c:l[2]}});
    rows.push({p:p,lib:'Dernier cours',c:'Prix',prix:true});
    rows.sort(function(a,b){return b.p-a.p||(a.prix?-1:1)});
    return '<div class="mt-niv"><div class="mt-niv-h"><b>'+MT_INS[k][0]+'</b><span>'+MT_INS[k][1]+'</span><em>'+mtPx(p)+'</em></div>'
      +'<ol>'+rows.map(function(r){
        var d=r.p-p;
        return '<li class="'+(r.prix?'prix':d>0?'haut':'bas')+'"><code>'+r.c+'</code><span>'+esc(r.lib)+'</span><b>'+mtPx(r.p)+'</b><em>'+(r.prix?'':mtPts(d)+' pts')+'</em></li>';
      }).join('')+'</ol></div>';
  }).join('')+'</div>'
  +'<p class="mt-src">Heures de New York : veille = séance 15:30 → 22:00 (Paris), nuit = depuis la reprise de 00:00 (Paris).</p>';
}

/* ══════════ Le mouvement attendu (VXN pour NQ, VIX pour ES) ══════════ */
function mtB_mouvement(el,x){
  var C=MT.cotes.c,N=MT.niveaux.n;
  if(!C||!N){el.innerHTML=mtAttente(MT.cotes.err||MT.niveaux.err);return}
  var h=[['NQ','VXN'],['ES','VIX']].map(function(z){
    var n=N[z[0]],v=C[z[1]];if(!n||!v||!(v.p>0))return '';
    var ref=n.veille&&n.veille.c||n.prix,att=ref*v.p/100/Math.sqrt(252),bas=ref-att,haut=ref+att;
    var p=n.prix,fait=(p-ref)/att*100;
    var hi=Math.max(n.nuit?n.nuit.h:-Infinity,n.seance?n.seance.h:-Infinity),lo=Math.min(n.nuit?n.nuit.b:Infinity,n.seance?n.seance.b:Infinity);
    var pos=function(q){return Math.max(0,Math.min(100,(q-(ref-1.5*att))/(3*att)*100)).toFixed(2)};
    return '<div class="mt-mv">'
      +'<div class="mt-mv-h"><b>'+z[0]+'</b><span>'+z[1]+' '+mtPx(v.p,2)+'</span><em>±'+mtPx(att,0)+' pts<small>±'+mtPct(att/ref*100,2).replace('+','')+'</small></em></div>'
      +'<div class="mt-mv-g"><i class="zone" style="left:'+pos(bas)+'%;width:'+(pos(haut)-pos(bas)).toFixed(2)+'%"></i>'
        +(isFinite(hi)&&isFinite(lo)?'<i class="jour" style="left:'+pos(lo)+'%;width:'+Math.max(.6,pos(hi)-pos(lo)).toFixed(2)+'%" data-tip="Amplitude depuis la reprise : '+mtPx(lo)+' → '+mtPx(hi)+'"></i>':'')
        +'<i class="ref" style="left:'+pos(ref)+'%"></i><b class="px '+mtSigne(p-ref)+'" style="left:'+pos(p)+'%"></b></div>'
      +'<div class="mt-mv-e"><span>'+mtPx(bas,0)+'</span><span>clôture '+mtPx(ref,0)+'</span><span>'+mtPx(haut,0)+'</span></div>'
      +'<p>Depuis la clôture d’hier : <b class="'+mtSigne(p-ref)+'">'+mtPts(p-ref)+' pts</b>, soit <b>'+Math.round(Math.abs(fait))+' %</b> du mouvement attendu'
        +(isFinite(hi)&&isFinite(lo)?' · amplitude du jour '+mtPx(hi-lo,0)+' pts':'')+'.</p>'
    +'</div>';
  }).join('');
  el.innerHTML=(h||mtVide('Volatilité indisponible'))+'<p class="mt-src">Un écart-type sur la journée : le marché reste dans cette zone environ deux jours sur trois.</p>';
}

/* ══════════ Les poids lourds du Nasdaq ══════════ */
var MT_LOURDS=[['NVDA','Nvidia'],['AAPL','Apple'],['MSFT','Microsoft'],['AMZN','Amazon'],['META','Meta'],['GOOGL','Alphabet'],['AVGO','Broadcom'],['TSLA','Tesla']];
function mtResTxt(r,court){
  var auj=mtParts(Date.now(),'America/New_York').iso,dem=mtIsoPlus(auj,1),pres=r.date===auj||r.date===dem;
  var j=r.date===auj?'aujourd’hui':r.date===dem?'demain':new Date(r.date+'T12:00:00Z').toLocaleDateString('fr-FR',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'});
  if(court)return j+(r.quand==='avant'?(pres?' matin':', matin'):r.quand==='apres'?(pres?' soir':', soir'):'');
  return j+(r.quand==='avant'?' avant l’ouverture':r.quand==='apres'?' après la clôture':'');
}
function mtB_lourds(el,x){
  var C=MT.cotes.c,R=MT.resultats.r||[];
  if(!C){el.innerHTML=mtAttente(MT.cotes.err);return}
  var L=MT_LOURDS.filter(function(l){return C[l[0]]}),hausse=L.filter(function(l){return C[l[0]].pct>0}).length;
  if(x)x.innerHTML=L.length?'<span class="mt-pil">'+hausse+' sur '+L.length+' en hausse</span>':'';
  var auj=mtParts(Date.now(),'America/New_York').iso;
  var mx=Math.max.apply(null,L.map(function(l){return Math.abs(C[l[0]].pct||0)}).concat([1]));
  el.innerHTML='<ul class="mt-lds">'+L.map(function(l){
    var q=C[l[0]],r=R.find(function(e){return e.sym===l[0]}),proche=r&&(r.date===auj||r.date===mtIsoPlus(auj,1));
    return '<li><code>'+l[0]+'</code><span>'+l[1]+(r?'<em class="mt-res-c'+(proche?' proche':'')+'" data-tip="Résultats '+esc(mtResTxt(r))+'">Résultats '+esc(mtResTxt(r,true))+'</em>':'')+'</span>'
      +mtSpark(q.s,56,18)+'<b>'+mtPx(q.p)+'</b>'
      +'<i class="mt-ld-b '+mtSigne(q.pct)+'"><i style="width:'+(Math.abs(q.pct||0)/mx*100).toFixed(1)+'%"></i></i><em class="'+mtSigne(q.pct)+'">'+mtPct(q.pct)+'</em></li>';
  }).join('')+'</ul>'
  +(R.length?'':'<p class="mt-src">Aucun de ces huit ne publie ses résultats dans les deux semaines.</p>');
}

/* ══════════ La carte thermique (TradingView) ══════════ */
function mtB_carte(el){
  var cle=mtPref().format;
  if(MT.cartePosee===cle&&el.querySelector('.tradingview-widget-container'))return;
  MT.cartePosee=cle;
  el.innerHTML='<div class="mt-carte"><div class="tradingview-widget-container"><div class="tradingview-widget-container__widget"></div></div></div>'
    +'<p class="mt-src">Carte de <a href="https://fr.tradingview.com/heatmap/stock/" target="_blank" rel="noopener nofollow">TradingView</a> · couleur = variation du jour.</p>';
  var s=document.createElement('script');
  s.src='https://s3.tradingview.com/external-embedding/embed-widget-stock-heatmap.js';s.async=true;
  s.text=JSON.stringify({exchanges:[],dataSource:'NASDAQ100',grouping:'sector',blockSize:'market_cap_basic',blockColor:'change',locale:'fr',symbolUrl:'',
    colorTheme:'dark',hasTopBar:false,isDataSetEnabled:false,isZoomEnabled:true,hasSymbolTooltip:true,isMonoSize:false,width:'100%',height:'100%',isTransparent:true});
  s.onerror=function(){var c=el.querySelector('.mt-carte');if(c)c.innerHTML=mtVide('Carte indisponible','TradingView ne répond pas.')};
  el.querySelector('.tradingview-widget-container').appendChild(s);
}

/* ══════════ Le briefing ══════════ */
function mtB_briefing(el,x){
  var now=Date.now(),auj=mtParts(now,'Europe/Paris').iso,L=mtEvts(),S=mtSel(),Nv=MT.niveaux.n,C=MT.cotes.c;
  var J=L.filter(function(e){return e.impact!=='Holiday'&&mtParts(e.ts,'Europe/Paris').iso===auj}),fort=J.filter(function(e){return e.impact==='High'});
  var fer=L.filter(function(e){return e.impact==='Holiday'&&mtParts(e.ts,'America/New_York').iso===mtParts(now,'America/New_York').iso});
  var nq=Nv&&Nv.NQ,vxn=C&&C.VXN,att=nq&&vxn?(nq.veille&&nq.veille.c||nq.prix)*vxn.p/100/Math.sqrt(252):null;
  var ph=mtJourTxt(now,{weekday:'long',day:'numeric',month:'long'});
  var phrase=ph.charAt(0).toUpperCase()+ph.slice(1)+' · '+(fort.length?fort.length+' annonce'+(fort.length>1?'s':'')+' à fort impact':'aucune annonce à fort impact')+(att?' · NQ attend ±'+mtPx(att,0)+' pts':'');
  var nuit=(MT.fil.titres||[]).filter(function(t){return t.d>now-14*3600e3&&mtImportant(t.t)}).slice(0,5);
  var Rr=(MT.resultats.r||[]).filter(function(r){var a=mtParts(now,'America/New_York').iso;return r.date===a||r.date===mtIsoPlus(a,1)});
  var it=typeof riskItems==='function'?riskItems(todayISO()):[],ch=(riskData().days[todayISO()]||{}).checks||{};
  var fl=S.map(function(n){var a=mtCompte(n),R=a&&mtRegles(a);return R&&R.F?{n:n,t:mtFlat(R.F,now)}:null}).filter(function(z){return z&&z.t>now}).sort(function(a,b){return a.t-b.t})[0];
  var zone=S.filter(function(n){var r=mtNewsDe(mtCompte(n));return r&&r.interdit}).length;
  var lig=function(ic,t,c){return '<div class="mt-bf-l"><span class="mt-bf-i">'+mtIco(ic)+'</span><div><em>'+t+'</em>'+c+'</div></div>'};
  el.innerHTML='<p class="mt-bf-ph">'+esc(phrase)+'</p><div class="mt-bf">'
    +lig('chrono','Aujourd’hui',J.length?'<ul>'+J.slice(0,6).map(function(e){return '<li class="'+mtImpact(e)+'"><time>'+mtHM(e.ts)+'</time><span>'+esc(e.titre)+(mtGlose(e.titre)?' <small>'+esc(mtGlose(e.titre))+'</small>':'')+'</span></li>'}).join('')+'</ul>'
      :'<p>Pas d’annonce américaine importante.'+(fer.length?' Jour férié aux États-Unis.':'')+'</p>')
    +lig('fil','Ces dernières heures',nuit.length?'<ul>'+nuit.map(function(t){return '<li><time>'+mtHM(t.d)+'</time><span>'+esc(t.t)+'</span></li>'}).join('')+'</ul>':'<p>'+(MT.fil.titres?'Rien de marquant dans le fil.':'Le fil arrive…')+'</p>')
    +lig('niveaux','NQ',nq?'<p>Veille '+(nq.veille?mtPx(nq.veille.b,0)+' → '+mtPx(nq.veille.h,0)+' (clôture '+mtPx(nq.veille.c,0)+')':'—')+(nq.nuit?' · nuit '+mtPx(nq.nuit.b,0)+' → '+mtPx(nq.nuit.h,0):'')+(att?' · mouvement attendu ±'+mtPx(att,0)+' pts':'')+'</p>':'<p>Les niveaux arrivent…</p>')
    +lig('lourds','Résultats',Rr.length?'<p>'+Rr.map(function(r){var l=MT_LOURDS.find(function(z){return z[0]===r.sym});return '<b>'+(l?l[1]:r.sym)+'</b> '+esc(mtResTxt(r))}).join(' · ')+'</p>':'<p>Aucun poids lourd ne publie aujourd’hui ni demain.</p>')
    +lig('comptes','Tes comptes',S.length?'<p>'+S.length+' compte'+(S.length>1?'s':'')+' en séance'+(fl?' · premier flat à <b>'+mtHM(fl.t)+'</b>':'')+(zone&&fort.length?' · '+zone+' à mettre à plat pendant les annonces':'')+'</p>':'<p>Aucun compte choisi.</p>')
    +lig('bouclier','Ta discipline',it.length?'<p>'+it.length+' engagement'+(it.length>1?'s':'')+' aujourd’hui · '+it.filter(function(i){return ch[i.key]}).length+' déjà coché'+(it.filter(function(i){return ch[i.key]}).length>1?'s':'')+'</p>':'<p>Aucune règle pour aujourd’hui.</p>')
  +'</div>';
}
