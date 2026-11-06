/* ══════════════════════════════════════════════════════════════════
   LE MODE TRADING — l'écran qu'on garde ouvert pendant la séance
   Un bouton du bandeau « Bonjour » (#mt-lance) ouvre #mt, une salle de marché
   plein écran au-dessus de l'app : barre du haut (heures de Paris et de New
   York, état du marché, Mur / Colonne, Personnaliser, plein écran, Quitter),
   bandeau des marchés, puis des blocs qu'on range soi-même (mtBlocs) :
   le briefing, le chrono des news (et le chiffre qui tombe, et la règle news
   de chaque firme), tes comptes en séance (flat, drawdown, perte max du jour,
   taille, réunis par groupe linké puis par firme, en menus déroulants), ta
   discipline (tes règles du jour à cocher, par groupe de comptes), le fil
   (api/fil), le calendrier complet jour par jour (dans le
   bloc du chrono), la Fed (d'après les contrats fed funds, méthode FedWatch),
   les obligations US (3 mois, 2, 5, 10 et 30 ans, historique, courbe des taux,
   pentes), les niveaux du jour (NQ), le mouvement attendu, les poids lourds du
   Nasdaq et la carte thermique du Nasdaq 100 ; et tout ce qu'on ajoute depuis
   la bibliothèque (biblio.js : graphiques, macro, micro, outils), des blocs
   comme les autres.
   Données : api/fil.js, api/agenda.js (secours : MACRO_CAL), api/marche.js, api/taux.js, api/serie.js, api/macro.js.
   Alertes visuelles seulement (pas de son, choix de l'utilisateur). L'écran
   ne se met pas en veille (Wake Lock). Réglages dans localStorage « jd-mt ».
   L'assistant (assistant.js, chargé juste après) veille chaque seconde : compte à
   rebours plein écran avant une annonce forte, titres importants en grand, bulles
   et journal du jour, pause anti-revanche, lumière du moment, plan du jour.
   ══════════════════════════════════════════════════════════════════ */
var MT={ouvert:false,pref:null,edition:false,choix:false,phase:'',tick:0,minute:0,timers:[],wake:null,titre:'',
  fil:{titres:null,vus:null,neufs:{},rouges:{},err:false,t:0,amorce:false,enCours:false,flashes:{},fr:{},trKo:false},agenda:{evts:null,faibles:null,sem:null,err:false,t:0},cotes:{c:null,err:false,t:0},
  niveaux:{n:null,err:false,t:0},direct:{d:null,err:false,t:0,enCours:false,sig:''},resultats:{r:null,t:0},fed:{d:null,err:false,t:0},oblig:{d:null,err:false,t:0},histo:{},oblU:{},ndx:{d:null,err:false,t:0,enCours:false},cal:{jour:null,pos:null,posJ:null,J:[],sel:'',n:0,cpx:{},pf:{}},grCles:{},
  cartePosee:'',prise:null,glisse:null,etroit:false,ro:null,cw:0};
var MT_CLE='jd-mt';
/* Chaque bloc a sa couleur d'identité (c), comme chaque firme a la sienne dans Cycles : contour, liseré du haut,
   lueur du coin, tuile de l'icône, titres des sous-parties, poignée, coins de redimensionnement, ombre de dépôt,
   pastille dans « Masqués » et ligne du briefing qui mène au bloc. cp = force du contour (en %), réglée bloc par
   bloc pour que chaque contour ait le même contraste (~3:1) sur la plaque, du violet sombre à l'argent clair.
   Dix teintes bien distinctes (CIEDE2000 ≥ 18 entre deux blocs), loin du vert des gains, du rouge des pertes,
   de l'ambre et de l'or (l'or rare) et du turquoise. n = nom court (briefing, Personnaliser). La Fed garde le vieux
   rose framboise des taux d'autrefois (#A96A82) ; les obligations US prennent le sépia (#9E7E60, le papier des titres
   du Trésor), la seule teinte encore libre hors des verts et des cyans : ΔE ≥ 20,7 avec tous les blocs et les états,
   écart OKLab 0,086 avec la Fed, contour 3,06:1. Les éléments de la bibliothèque (biblio.js) prennent la couleur de
   leur catégorie, reprise du bloc fixe le plus proche de sens ; leur icône les distingue. */
var MT_BLOCS={
  briefing:{t:'Le briefing',s:'Ce qui compte maintenant',n:'Le briefing',i:'soleil',c:'#DCDFE5',cp:30},
  chrono:{t:'Le chrono des news',s:'Et le calendrier Minotor, heure de Paris',n:'Le chrono',i:'chrono',c:'#A852F1',cp:68},
  comptes:{t:'Tes comptes en séance',s:'Les règles de chaque firme',n:'Tes comptes',i:'comptes',c:'#FD6CD4',cp:47},
  discipline:{t:'Ta discipline',s:'Tes règles du jour, à cocher',n:'Ta discipline',i:'bouclier',c:'#C2B5FD',cp:37},
  fil:{t:'Le fil Minotor',s:'En direct, heure de Paris',n:'Le fil',i:'fil',c:'#6E6E73',cp:80},   // gris graphite (2 novembre 2026 : « le fil Minotor ne doit pas avoir d'orange, l'orange est associé seulement aux news »)
  niveaux:{t:'Les niveaux du jour',s:'NQ : veille, nuit, ouverture',n:'Les niveaux',i:'niveaux',c:'#74B2F8',cp:42},
  mouvement:{t:'Le mouvement attendu',s:'D’après la volatilité implicite',n:'Le mouvement',i:'vague',c:'#FDBDD7',cp:33},
  fed:{t:'La Fed',s:'La prochaine réunion, d’après les contrats fed funds',n:'La Fed',i:'banque',c:'#A96A82',cp:68},
  oblig:{t:'Les obligations US',s:'Rendements du Trésor américain',n:'Les obligations',i:'obligation',c:'#9E7E60',cp:60},
  lourds:{t:'Les poids lourds du Nasdaq',s:'Près de la moitié du Nasdaq 100',n:'Les poids lourds',i:'lourds',c:'#4F76E2',cp:68},
  carte:{t:'La carte thermique du Nasdaq 100',s:'Par secteur, taille = capitalisation',n:'La carte',i:'grille',c:'#8990A3',cp:54},
  // La salle des traders (outils/communaute/traders.js, mtB_salle) : la discussion en direct de la Communauté, ses photos et
  // ses vidéos, dans la salle (6 novembre 2026). Indigo #9888FC : OKLab ≥ 0,11 de tous les blocs, contour 3,1:1 à 50 %.
  salle:{t:'La salle des traders',s:'Discute du marché avec les traders connectés',n:'La salle',i:'bulle',c:'#9888FC',cp:50}
};
/* Ce qu'il faut savoir d'un bloc : un bloc fixe (MT_BLOCS) ou un élément ajouté depuis la bibliothèque (biblio.js,
   mtBibInfo : titre, sous-titre, icône, couleur de sa catégorie). */
function mtBlocInfo(b){return MT_BLOCS[b]||(typeof mtBibInfo==='function'?mtBibInfo(b):null)}
// Les variables de couleur d'un bloc, à poser dans un style="…".
function mtCouleur(b){var B=mtBlocInfo(b);return B?'--mt-c:'+B.c+';--mt-cp:'+B.cp+'%':''}
/* Une disposition = des blocs posés sur une grille (12 colonnes en Mur, 1 en Colonne ; rangées de 8 px) :
   {b, x, y, w, h, auto}. « auto » : la hauteur suit le contenu, jusqu'au premier redimensionnement.
   Mur : le briefing en bandeau sur toute la largeur (le sommaire en couleurs du mur), puis trois colonnes de
   hauteurs voisines — le temps et le prix (le chrono et son calendrier, niveaux, mouvement attendu), toi (comptes,
   discipline, poids lourds, carte), l'actualité et les taux (fil, obligations, Fed). Deux voisins n'ont jamais des
   teintes proches. Colonne : le chrono d'abord, le briefing juste dessous. Un élément de la bibliothèque arrive
   en bas de chaque format. */
var MT_U=8,MT_G=16,MT_MINW=3,MT_MINH=12;
var MT_DEF={
  mur:{blocs:[['briefing',0,0,12],['chrono',0,1,4],['comptes',4,1,4],['fil',8,1,4],['niveaux',0,2,4],['discipline',4,2,4],['oblig',8,2,4],['mouvement',0,3,4],['lourds',4,3,4],['fed',8,3,4],['carte',4,4,4],['salle',0,4,4,66,false]]
    .map(function(a){return {b:a[0],x:a[1],y:a[2],w:a[3],h:a[4]||30,auto:a[5]!==false}}),caches:[]},
  colonne:{blocs:['chrono','briefing','comptes','discipline','fil','salle','oblig','fed','niveaux','mouvement','lourds','carte'].map(function(b,i){return {b:b,x:0,y:i,w:1,h:b==='salle'?66:30,auto:b!=='salle'}}),caches:['lourds','carte']}
};
var MT_ICO={
  soleil:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  chrono:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M10 2h4M12 2v3"/>',
  comptes:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18M7 15h4"/>',
  bouclier:'<path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6l7-3z"/><path d="M9 12l2 2 4-4"/>',
  fil:'<path d="M4 6h16M4 12h16M4 18h10"/>',
  bulle:'<path d="M4 5.5h16v10.5H10l-6 4.5z"/>',
  trad:'<path d="M3 5h9M7.5 3v2M5 5c.8 3.2 3 5.6 6.5 7M10 5c-.7 3-2.9 5.6-6.5 7.2M13 21l4-9 4 9M14.4 18h5.2"/>',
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
  lune:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  banque:'<path d="M3.5 9.5L12 4.5l8.5 5M5 9.5h14M6.5 9.5v8M10.3 9.5v8M13.7 9.5v8M17.5 9.5v8M4 20h16"/>',
  filtre:'<path d="M4 6h16M7 12h10M10 18h4"/>',moins:'<path d="M6 12h12"/>',
  chaine:'<path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1"/><path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1"/>',
  agenda:'<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  obligation:'<rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8 16l3-3.5 2.5 2 3-4"/><path d="M8 7.5h6"/>',
  livre:'<path d="M4.5 19V5a2 2 0 0 1 2-2h13v14h-13a2 2 0 0 0-2 2 2 2 0 0 0 2 2h13v-4"/><path d="M8.5 7h7M8.5 10.5h5"/>',
  // Le globe : « Tous » les pays du calendrier, et les annonces qui concernent le monde entier (réunions du FMI…).
  globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>'
};
function mtIco(k){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+(MT_ICO[k]||'')+'</svg>'}

/* ── Les réglages (localStorage) ── */
function mtPref(){
  if(MT.pref)return MT.pref;
  var p={};
  try{p=JSON.parse(localStorage.getItem(MT_CLE)||'{}')||{}}catch(_){p={}}
  p.format=p.format==='colonne'?'colonne':'mur';
  p.verrou=p.verrou===true;
  if(p.bandeau!==false)p.bandeau=true;
  if(!Array.isArray(p.mots))p.mots=[];
  if(['tout','important','mots'].indexOf(p.filtre)<0)p.filtre='tout';
  // Le fil en français (demande de l'utilisateur) : traduit par api/fil?fr=1, l'original reste en bulle.
  p.filFr=p.filFr===true;
  // Le filtre « Important » : urgents et importants (news.js) ; « Urgent seulement » ne garde que le rouge de la source.
  p.filUrg=p.filUrg===true;
  // Le filtre par devise du fil (mtFilDevises) : les devises choisies, vide = toutes ; une devise inconnue tombe.
  p.filDev=Array.isArray(p.filDev)?['USD','EUR','GBP','JPY','CNY','CAD','CHF','AUD','NZD'].filter(function(c){return p.filDev.indexOf(c)>=0}):[];
  if(p.comptes!=null&&!Array.isArray(p.comptes))p.comptes=null;
  p.as=typeof mtAsPropre==='function'?mtAsPropre(p.as):(p.as||{});
  p.cal=mtCalPropre(p.cal);
  // Les menus déroulants des comptes et de la discipline : {« c|lk:id » : ouvert ?} (sans réglage : la valeur par défaut).
  if(!p.ouv||typeof p.ouv!=='object'||Array.isArray(p.ouv))p.ouv={};
  // Le bloc des obligations : l'échéance du graphique et son unité de temps ({k, u}) ; une ancienne période (per) est reprise
  // (1 J → 5 min, 5 J → 15 min, 1 M → 1 h, 6 M → 4 h, 1 A → Jour, 5 A → Semaine).
  if(!p.obl||typeof p.obl!=='object')p.obl={};
  if(['3m','2','5','10','30'].indexOf(p.obl.k)<0)p.obl.k='10';
  p.obl.u=mtUnite(p.obl.u,p.obl.per,'5m');delete p.obl.per;
  // Les éléments ajoutés depuis la bibliothèque : {« bib-… » : {e (élément du catalogue), r (réglages), n (ajouté le)}}.
  p.biblio=typeof mtBibPropre==='function'?mtBibPropre(p.biblio):{};
  ['mur','colonne'].forEach(function(f){p[f]=mtDispoPropre(p[f],f,p.biblio)});
  MT.pref=p;return p;
}
/* Une disposition sûre : chaque bloc une seule fois, dans la grille ; un bloc inconnu part, un bloc nouveau
   arrive en bas. L'ancienne disposition en colonnes ({cols}) devient des blocs posés côte à côte. L'ancien bloc
   « Les taux » (taux) devient la Fed à sa place, les obligations juste dessous ; masqué, il masque les deux. Les
   éléments de la bibliothèque (inst) gardent leur place ; un élément sans place arrive en bas. */
function mtDispoPropre(d,f,inst){
  var def=MT_DEF[f],n=f==='colonne'?1:12,o={blocs:[],caches:[]},vus={},src;
  inst=inst||(MT.pref&&MT.pref.biblio)||{};
  var connu=function(b){return !!MT_BLOCS[b]||!!inst[b]};
  if(d&&Array.isArray(d.blocs))src=d.blocs;
  else if(d&&Array.isArray(d.cols)&&d.cols.length){
    var w=Math.max(1,Math.floor(n/d.cols.length));src=[];
    d.cols.forEach(function(c,ci){(Array.isArray(c)?c:[]).forEach(function(b,j){src.push({b:b,x:Math.min(n-w,ci*w),y:j,w:w,auto:true})})});
  }else src=def.blocs;
  var S=[];src.forEach(function(x){if(x&&x.b==='taux'){S.push(Object.assign({},x,{b:'fed'}));S.push(Object.assign({},x,{b:'oblig',y:(+x.y||0)+.5,auto:true}))}else S.push(x)});
  S.forEach(function(x){
    if(!x||!connu(x.b)||vus[x.b])return;vus[x.b]=1;
    var w=Math.max(Math.min(MT_MINW,n),Math.min(n,Math.round(+x.w)||n));
    o.blocs.push({b:x.b,x:Math.max(0,Math.min(n-w,Math.round(+x.x)||0)),y:Math.max(0,+x.y||0),w:w,h:Math.max(MT_MINH,Math.round(+x.h)||30),auto:x.auto!==false});
  });
  Object.keys(MT_BLOCS).forEach(function(b){if(vus[b])return;vus[b]=1;var dd=def.blocs.filter(function(x){return x.b===b})[0];
    o.blocs.push({b:b,x:dd?dd.x:0,y:1e4,w:dd?dd.w:Math.min(4,n),h:dd?dd.h:30,auto:dd?dd.auto!==false:true})});
  // Un élément sans place (Rétablir, un format jamais ouvert) : en bas de la colonne la moins haute.
  Object.keys(inst).sort(function(a,b){return (inst[a].n||0)-(inst[b].n||0)}).forEach(function(b){if(vus[b])return;vus[b]=1;
    var w=Math.min(4,n),bx=0,by=Infinity;
    for(var x0=0;x0+w<=n;x0+=w){var y0=0;o.blocs.forEach(function(q){if(q.y<1e4&&q.x<x0+w&&x0<q.x+q.w)y0=Math.max(y0,q.y+q.h)});if(y0<by){by=y0;bx=x0}}
    o.blocs.push({b:b,x:bx,y:by+.5,w:w,h:30,auto:true})});
  var C=(d&&Array.isArray(d.caches)?d.caches:def.caches),cc=[];
  C.forEach(function(b){(b==='taux'?['fed','oblig']:[b]).forEach(function(x){if(connu(x)&&cc.indexOf(x)<0)cc.push(x)})});
  o.caches=cc;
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
// Les taux : « 4,797 % », « +1,2 pb » (points de base), une fourchette de la Fed « 3,75 – 4,00 % », une probabilité « 80 % ».
function mtTx(v,d){if(v==null||!isFinite(v))return '—';return Number(v).toLocaleString('fr-FR',{minimumFractionDigits:d==null?2:d,maximumFractionDigits:d==null?2:d})+' %'}
function mtPb(v,d){if(v==null||!isFinite(v))return '—';var a=Math.abs(v),r=a.toLocaleString('fr-FR',{maximumFractionDigits:d==null?1:d});return (r==='0'?'':v>0?'+':v<0?'−':'')+r+' pb'}
function mtFour(b){return mtTx(b,2).replace(' %','')+' – '+mtTx(b+.25,2)}
function mtProba(p){if(p==null||!isFinite(p))return '—';var v=p*100;return v>0&&v<.5?'< 1 %':v<100&&v>99.5?'> 99 %':Math.round(v)+' %'}

/* ── Les unités de temps des graphiques (le bloc des obligations, la bibliothèque) ──
   Une bougie dure l'unité : 5 min, 15 min, 1 h, 4 h, Jour, Semaine (le sélecteur segmenté d'Apple, mtUniRail). Le graphique
   s'ouvre sur les dernières bougies et on remonte en le faisant glisser (la molette fait toujours défiler la salle). Une unité
   de la journée dit la variation de la séance (face à la clôture d'avant) ; Jour et Semaine, celle de la période affichée.
   Les anciennes périodes se reprennent (MT_PER_UNI : 1 J → 5 min, 5 J → 15 min, 1 M → 1 h, 6 M → 4 h, 1 A → Jour,
   5 A → Semaine). TTL = le temps avant de relire. */
var MT_UNITES=[['5m','5 min','Bougies de 5 minutes'],['15m','15 min','Bougies de 15 minutes'],['1h','1 h','Bougies d’une heure'],['4h','4 h','Bougies de 4 heures'],
  ['1d','Jour','Une bougie par séance'],['1wk','Semaine','Une bougie par semaine']];
var MT_UNI_INTRA={'5m':1,'15m':1,'1h':1,'4h':1};
var MT_UNI_TTL={'5m':60e3,'15m':120e3,'1h':300e3,'4h':600e3,'1d':1800e3,'1wk':6*3600e3};
var MT_PER_UNI={'1J':'5m','5J':'15m','1M':'1h','3M':'1h','6M':'4h','1A':'1d','2A':'1d','5A':'1wk','10A':'1wk'};
function mtUnite(u,per,def){return MT_UNI_TTL[u]?u:MT_PER_UNI[per]||def||'5m'}
// Le rail des unités : un groupe de boutons radio (← → ↑ ↓ Début Fin, le focus suit : mtRailTouche) ; appel = le début de
// l'appel au clic, l'unité s'y ajoute (« mtOblUni( » → mtOblUni('4h')).
function mtUniRail(cle,val,appel,lbl){
  return '<div class="mt-rail petit mt-uni" role="radiogroup" aria-label="'+esc(lbl||'Unité de temps')+'" onkeydown="mtRailTouche(event)">'+MT_UNITES.map(function(z){var on=z[0]===val;
    return '<button type="button" role="radio" aria-checked="'+on+'" aria-label="'+z[2]+'" tabindex="'+(on?0:-1)+'" class="'+(on?'on':'')+'" data-mf="'+cle+'-'+z[0]+'" onclick="'+appel+'\''+z[0]+'\')">'+z[1]+'</button>'}).join('')+'</div>';
}
// Un rail de boutons radio au clavier : ← → ↑ ↓ Début Fin choisissent, et le focus suit le choix (le bloc s'est redessiné).
function mtRailTouche(e){
  var k=e.key,L=[].slice.call(e.currentTarget.querySelectorAll('button')),i=L.indexOf(document.activeElement),j=-1;if(i<0)return;
  if(k==='ArrowRight'||k==='ArrowDown')j=(i+1)%L.length;else if(k==='ArrowLeft'||k==='ArrowUp')j=(i-1+L.length)%L.length;else if(k==='Home')j=0;else if(k==='End')j=L.length-1;else return;
  e.preventDefault();
  var mf=L[j].getAttribute('data-mf'),blc=e.currentTarget.closest('.mt-b')||document.getElementById('mt');L[j].click();
  var n=blc&&[].find.call(blc.querySelectorAll('[data-mf]'),function(x){return x.getAttribute('data-mf')===mf&&x.offsetParent});if(n)try{n.focus({preventScroll:true})}catch(_){}
}
// Combien de bougies à l'ouverture d'un graphique à l'unité : une tous les 5,5 px environ, de 100 à 200.
function mtUniN(w){return Math.max(100,Math.min(200,Math.round((w||0)/5.5)))}
// Les mots d'une période affichée : « sur les 150 séances affichées », ou « du 12 mars au 9 juil. 2026 » quand on a remonté.
function mtUniPeriode(u,n,droite,t0,t1){
  if(droite)return 'sur '+(n>1?'les '+n+' ':'la ')+(u==='1wk'?(n>1?'semaines affichées':'semaine affichée'):(n>1?'séances affichées':'séance affichée'));
  var d=function(t){var s=typeof t==='number'?new Date(t).toISOString().slice(0,10):String(t).slice(0,10);return mtDateC(s,{day:'numeric',month:'short',year:'numeric'})};
  return 'du '+d(t0)+' au '+d(t1);
}

/* ── Les données (fonctions Vercel) ── */
function mtGet(u){return fetch(u,{cache:'no-store'}).then(function(r){if(!r.ok)throw new Error('statut '+r.status);return r.json()})}
/* Le fil : les titres arrivés depuis le relevé d'avant sont « neufs » (ils s'allument). Le premier relevé
   après l'ouverture de la salle n'en montre aucun en grand (amorce) : seuls les titres qui arrivent
   pendant qu'elle est ouverte passent à l'assistant (mtFlashNeufs). */
function mtFil(){
  MT.fil.enCours=true;
  var fr=mtPref().filFr;
  return mtGet('/api/fil'+(fr?'?fr=1':'')).then(function(j){
    var L=(j&&j.titres)||[];if(!L.length)throw new Error('vide');
    // Les traductions restent acquises (repasser en anglais puis en français ne relit rien) ; tr = 0 : le service n'a pas répondu.
    L.forEach(function(x){if(x.f)MT.fil.fr[x.id]=x.f});
    if(fr)MT.fil.trKo=j.tr===0&&!L.some(function(x){return x.f});
    var now=Date.now(),neufs=[];
    if(!MT.fil.vus){MT.fil.vus={};L.forEach(function(x){MT.fil.vus[x.id]=1})}
    else L.forEach(function(x){if(!MT.fil.vus[x.id]){MT.fil.vus[x.id]=1;MT.fil.neufs[x.id]=now;neufs.push(x)}});
    if(!MT.fil.amorce){MT.fil.amorce=true;neufs=[]}
    // Le rouge de la source (lu sur ses 20 derniers titres) : gardé pour chaque titre, même quand il sort des 20.
    MT.fil.rouges=MT.fil.rouges||{};L.forEach(function(x){if(x.r)MT.fil.rouges[x.id]=1});
    MT.fil.titres=L;MT.fil.err=false;MT.fil.t=now;
    if(neufs.length&&MT.ouvert&&typeof mtFlashNeufs==='function')mtFlashNeufs(neufs);
  }).catch(function(){MT.fil.err=true}).then(function(){MT.fil.enCours=false;mtRendreBloc('fil');mtRendreBloc('chrono');mtRendreBloc('briefing');if(typeof mtNxMaj==='function')mtNxMaj()});
}
// L'agenda : evts (fort, moyen, fériés : le chrono, l'assistant et l'équation), faibles (le reste du calendrier) et les semaines couvertes.
function mtAgenda(){
  return mtGet('/api/agenda').then(function(j){if(!j||!Array.isArray(j.evts))throw new Error('vide');
      MT.agenda.evts=j.evts;MT.agenda.faibles=Array.isArray(j.faibles)?j.faibles:[];MT.agenda.sem=Array.isArray(j.sem)?j.sem:null;MT.agenda.err=false;MT.agenda.t=Date.now()})
    .catch(function(){MT.agenda.err=true}).then(function(){mtRendreBloc('chrono');mtRendreBloc('comptes');mtRendreBloc('briefing');mtBarre();if(typeof mtBibDep==='function')mtBibDep('agenda')});
}
// Les taux : la Fed (contrats fed funds, toutes les 10 min) et les obligations (toutes les 2 min).
function mtFed(){
  return mtGet('/api/taux?q=fed').then(function(j){if(!j||!j.fed||!Array.isArray(j.reunions)||!j.reunions.length)throw new Error('vide');MT.fed.d=j;MT.fed.err=false;MT.fed.t=Date.now()})
    .catch(function(){MT.fed.err=true}).then(function(){mtRendreBloc('fed');mtRendreBloc('briefing');if(typeof mtBibDep==='function')mtBibDep('fed')});
}
function mtOblig(){
  return mtGet('/api/taux?q=oblig').then(function(j){if(!j||!j.taux||!Object.keys(j.taux).length)throw new Error('vide');MT.oblig.d=j;MT.oblig.err=false;MT.oblig.t=Date.now()})
    .catch(function(){MT.oblig.err=true}).then(function(){mtRendreBloc('oblig');mtRendreBloc('briefing');if(typeof mtBibDep==='function')mtBibDep('oblig')});
}
/* L'historique des rendements (courbe du Trésor, une séance par jour ; en semaines sur cinq et dix ans), lu à la demande :
   la courbe des taux d'il y a un mois et un an, l'historique des pentes (1A, 5A), les graphiques des rendements en
   Jour (2A) et en Semaine (10A). */
function mtHisto(p){
  p=['5A','2A','10A'].indexOf(p)>=0?p:'1A';
  var H=MT.histo[p]||(MT.histo[p]={d:null,err:false,t:0,enCours:false});
  if(H.enCours||(H.d&&Date.now()-H.t<3*3600e3))return Promise.resolve();
  H.enCours=true;
  return mtGet('/api/taux?q=histo&p='+p).then(function(j){if(!j||!j.taux||!j.courbe)throw new Error('vide');H.d=j;H.err=false;H.t=Date.now()})
    .catch(function(){H.err=true;H.t=Date.now()}).then(function(){H.enCours=false;mtRendreBloc('oblig');if(typeof mtBibDep==='function')mtBibDep('histo')});
}
function mtCotes(){
  return mtGet('/api/marche?q=cotes').then(function(j){MT.cotes.c=(j&&j.cotes)||{};MT.cotes.err=false;MT.cotes.t=Date.now();try{if(typeof mtNivCroise==='function')mtNivCroise()}catch(e){console.error('mode trading, niveaux :',e)}})
    .catch(function(){MT.cotes.err=true}).then(function(){mtBandeau();mtRendreBloc('lourds');mtRendreBloc('mouvement');mtRendreBloc('briefing')});
}
function mtNiveaux(){
  return mtGet('/api/marche?q=niveaux').then(function(j){MT.niveaux.n=(j&&j.niveaux)||{};MT.niveaux.err=false;MT.niveaux.t=Date.now()})
    .catch(function(){MT.niveaux.err=true}).then(function(){mtRendreBloc('niveaux');mtRendreBloc('mouvement');mtRendreBloc('briefing')});
}
/* Le direct estimé (api/marche q=direct) : pendant la séance de Wall Street, le NQ, l'ES et le Dow sont estimés d'après
   leur indice, qui est en direct (indice + l'écart avec le future relevé il y a ~10 min) : à quelques points du vrai cours.
   Relu toutes les 5 s pendant la séance seulement ; hors séance rien n'est demandé et les cours différés restent. Un
   estimé de plus de 30 s ne sert plus (mtEst). Bandeau, niveaux, mouvement attendu, briefing et cassures de niveaux le lisent. */
function mtDirect(){
  if(!MT.ouvert||MT.direct.enCours||document.visibilityState==='hidden')return Promise.resolve();
  if(mtMarche(Date.now()).etat!=='us'){if(MT.direct.d){MT.direct.d=null;mtDirectMaj()}return Promise.resolve()}
  MT.direct.enCours=true;
  return mtGet('/api/marche?q=direct').then(function(j){if(!j||!j.direct)throw new Error('vide');MT.direct.d=j.direct;MT.direct.err=false;MT.direct.t=Date.now()})
    .catch(function(){MT.direct.err=true}).then(function(){MT.direct.enCours=false;mtDirectMaj()});
}
// L'estimé en direct d'un future (NQ, ES, YM) s'il est frais : {p, pc, fut, idx…}, sinon null (le cours différé reste).
function mtEst(k){var D=MT.direct.d,x=D&&D[k];return x&&x.est&&isFinite(x.p)&&Date.now()-MT.direct.t<30000?x:null}
// Le prix à montrer : l'estimé s'il y en a un, sinon celui qu'on avait (le cours différé).
function mtPrixEst(k,dif){var e=mtEst(k);return e?e.p:dif}
function mtDirectMaj(){
  var sig=['NQ','ES','YM'].map(function(k){var e=mtEst(k);return e?e.p:''}).join('|');
  if(sig===MT.direct.sig)return;MT.direct.sig=sig;
  mtBandeauMaj();mtRendreBloc('niveaux');mtRendreBloc('mouvement');
  try{if(typeof mtNivCroise==='function')mtNivCroise()}catch(e){console.error('mode trading, niveaux :',e)}
}
/* Le marché de la carte thermique : le Nasdaq 100 du jour (api/marche q=ndx : chaque valeur, sa capitalisation, son cours et
   sa variation), ou le marché choisi dans son en-tête (q=carte&m=…, la même forme ; mtHmMkCle). Relu chaque minute,
   seulement quand la carte est dans la salle ; seul le marché montré est relu. */
function mtNdx(){
  if(!MT.ouvert||document.visibilityState==='hidden')return Promise.resolve();
  if(mtDispo().caches.indexOf('carte')>=0)return Promise.resolve();
  var k=mtHmMkCle(),S=mtHmSrc(k);
  if(S.enCours)return Promise.resolve();
  S.enCours=true;
  return mtGet(k==='ndx'?'/api/marche?q=ndx':'/api/marche?q=carte&m='+k).then(function(j){if(!j||!Array.isArray(j.rows)||!j.rows.length)throw new Error('vide');S.d=j;S.err=false;S.t=Date.now()})
    .catch(function(){S.err=true;S.t=Date.now()}).then(function(){S.enCours=false;if(mtHmMkCle()===k)mtRendreBloc('carte')});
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
  MT.fil.amorce=false;MT.cal.jour=null;MT.cal.pos=MT.cal.posJ=null;MT.cal.pf={};MT.carteV=null;
  if(typeof mtAssistantOuvrir==='function')mtAssistantOuvrir();
  document.documentElement.classList.add('mt-actif');
  mtCharpente();
  el.classList.remove('sort');el.classList.add('on','entree');
  setTimeout(function(){el.classList.remove('entree')},1400);
  if(typeof mtVeiller==='function')try{mtVeiller(Date.now())}catch(e){console.error('mode trading, assistant :',e)}
  MT.direct.d=null;MT.direct.sig='';
  mtFil();mtAgenda();mtCotes();mtNiveaux();mtResultats();mtFed();mtOblig();mtHisto('1A');mtDirect();mtNdx();
  MT.timers=[setInterval(mtSeconde,1000),setInterval(mtFil,30000),setInterval(mtCotes,60000),setInterval(mtNiveaux,180000),setInterval(mtAgenda,1800000),setInterval(mtDirect,5000),
    setInterval(mtFed,600000),setInterval(mtOblig,120000),setInterval(mtNdx,60000)];
  if(typeof mtBibSalle==='function')mtBibSalle(true);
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
  if(MT.mkRo)MT.mkRo.disconnect();
  if(typeof mtBibSalle==='function')mtBibSalle(false);
  if(typeof mtNxFermer==='function')mtNxFermer(true);
  if(typeof mtAssistantFermer==='function')mtAssistantFermer();
  try{if(document.fullscreenElement)document.exitFullscreen()}catch(_){}
  if(MT.titre)document.title=MT.titre;
  document.documentElement.classList.remove('mt-actif','mt-alerte-5','mt-alerte-1','mt-cine-on');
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
  // L'assistant : le compte à rebours, puis le titre en grand (toute la file), puis la pause, puis le journal.
  if(typeof MTA!=='undefined'){
    var stop=function(){e.preventDefault();e.stopPropagation()};
    if(MTA.cine.on){stop();mtCineFermer('echap');return}
    if(MTA.flash.cur){stop();mtFlashFermer(true);return}
    if(MTA.pause.on){stop();mtPauseFermer();return}
  }
  // L'explication d'un titre (news.js) : elle se ferme, le focus revient au titre.
  if(typeof MTNX!=='undefined'&&MTNX.ouvert){e.preventDefault();e.stopPropagation();mtNxFermer();return}
  if(typeof MTA!=='undefined'&&MTA.jrOuv){e.preventDefault();e.stopPropagation();mtJournal(false);var jb=document.querySelector('#mt-x-briefing .mt-jr-b');if(jb)try{jb.focus({preventScroll:true})}catch(_){}return}
  // La bibliothèque (et, dans un bloc de la bibliothèque, ses réglages) se ferme d'abord.
  if(typeof mtBibEchap==='function'&&mtBibEchap()){e.preventDefault();e.stopPropagation();return}
  // La carte du Nasdaq 100 : un secteur ouvert en grand revient à tous les secteurs (le focus est dans la carte).
  if(typeof mtHmEchap==='function'&&mtHmEchap()){e.preventDefault();e.stopPropagation();return}
  if(MT.choix){MT.choix=false;mtRendreBloc('comptes');e.preventDefault();return}
  if(MT.edition){mtEdition(false);e.preventDefault();return}
  if(document.fullscreenElement)return;
  e.preventDefault();mtFermer();
}
function mtVisible(){if(MT.ouvert&&document.visibilityState==='visible'){mtVeille(true);mtFil();mtCotes();mtOblig();mtDirect()}}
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
    +'<main class="mt-grille" id="mt-grille"></main>'
    // L'assistant (assistant.js) : le trait de lumière, les bulles, le titre en grand, la pause, le compte à rebours.
    +'<div class="mt-balai" id="mt-balai" aria-hidden="true"></div>'
    +'<div id="mt-bulles" aria-label="Alertes de l’assistant"></div>'
    +'<div id="mt-flash" hidden></div><div id="mt-pause" hidden></div><div id="mt-cine" hidden></div>'
    +'<div class="mt-sr" id="mt-vif" aria-live="assertive" aria-atomic="true"></div><div class="mt-sr" id="mt-vif-p" aria-live="polite" aria-atomic="true"></div>';
  mtBarre();mtBandeau();mtGrille();
}
function mtBarre(){
  var b=document.getElementById('mt-barre');if(!b||!MT.ouvert)return;
  var P=mtPref(),now=Date.now(),M=mtMarche(now),fs=!!document.fullscreenElement;
  b.innerHTML='<div class="mt-marque"><svg class="mt-sceau" viewBox="0 0 120 120"><use href="#jd-seal"/></svg>'
      +'<div><b>Mode Trading</b><span class="mt-direct"'+(MT.wake?' data-tip="L’écran reste allumé tant que le Mode Trading est ouvert"':'')+'><i></i>En direct'+(MT.wake?'<em class="mt-wake"> · écran toujours allumé</em>':'')+'</span></div></div>'
    +'<div class="mt-heures"><div><em>Paris</em><b id="mt-h-paris">'+mtHMS(now,'Europe/Paris')+'</b></div>'
      +'<div><em>New York</em><b id="mt-h-ny">'+mtHMS(now,'America/New_York')+'</b></div></div>'
    +'<div class="mt-etat '+M.etat+'" id="mt-etat" data-tip="'+esc(M.txt+' · '+M.sous)+'"><i></i><div><b>'+esc(M.txt)+'</b><span>'+esc(M.sous)+(M.cible?' · <em data-mt-dans="'+M.cible+'">'+mtDuree(M.cible-now)+'</em>':'')+'</span></div></div>'
    +'<div class="mt-act">'
      +'<div class="mt-rail" role="tablist" aria-label="Format de l’écran">'
        +['mur','colonne'].map(function(f){var on=P.format===f;return '<button type="button" role="tab" aria-selected="'+on+'" class="'+(on?'on':'')+'" onclick="mtFormat(\''+f+'\')" data-tip="'+(f==='mur'?'Tout l’écran, sur trois colonnes':'Une colonne étroite, à côté de ta plateforme')+'">'+mtIco(f)+(f==='mur'?'Mur':'Colonne')+'</button>'}).join('')
      +'</div>'
      +(typeof mtPauseOuvrir==='function'?'<button type="button" class="mt-bt mt-pause-b" onclick="mtPauseOuvrir()" data-tip="Une perte, un doute : respire avant le trade suivant" aria-label="Pause : respirer avant le trade suivant">'+mtIco('pause')+'<span>Pause</span></button>':'')
      +(typeof mtBibOuvrir==='function'?'<button type="button" class="mt-bt mt-bib-b'+(typeof MTB!=='undefined'&&MTB.ouvert?' on':'')+'" onclick="mtBibOuvrir()" aria-haspopup="dialog" data-tip="Des graphiques, la macro, la micro : ajoute ce que tu veux à ta salle" aria-label="Bibliothèque : ajouter des graphiques et des données à ta salle">'+mtIco('livre')+'<span>Bibliothèque</span></button>':'')
      +'<button type="button" class="mt-bt mt-perso-b'+(MT.edition?' on':'')+'" onclick="mtEdition()" aria-pressed="'+MT.edition+'" data-tip="Bouger, agrandir et masquer les blocs de ta salle" aria-label="Personnaliser">'+mtIco('reglage')+'<span>Personnaliser</span></button>'
      +'<button type="button" class="mt-bt rond mt-plein-b" onclick="mtPleinEcran()" data-tip="'+(fs?'Quitter le plein écran':'Plein écran')+'" aria-label="'+(fs?'Quitter le plein écran':'Plein écran')+'">'+mtIco(fs?'sortir':'plein')+'</button>'
      +'<button type="button" class="mt-bt rond mt-quitter" onclick="mtFermer()" data-tip="Quitter le Mode Trading (Échap)" aria-label="Quitter le Mode Trading">'+mtIco('x')+'</button>'
    +'</div>';
}
function mtFormat(f){var P=mtPref();if(P.format===f)return;P.format=f;mtGarder();MT.cartePosee='';var el=document.getElementById('mt');el.classList.remove('mur','colonne');el.classList.add(f);mtBarre();mtGrille();if(MT.edition)mtEditRendre()}

/* L'état du marché américain (futures du CME et Wall Street), en heure de New York. */
// Columbus Day (2e lundi d'octobre) et Veterans Day (11 novembre, ou le jour chômé) : l'agenda les donne en « Bank Holiday »
// américain, mais ils ne ferment que les banques et les obligations ; Wall Street et les futures du CME tradent normalement.
function mtFerieBanques(iso){
  var m=+iso.slice(5,7),d=+iso.slice(8,10),w=mtWd(iso);
  return (m===10&&w===1&&d>=8&&d<=14)||(m===11&&(d===11||(d===10&&w===5)||(d===12&&w===1)));
}
// Un jour férié de la bourse américaine : la table de la bourse (SW_FERIES, swing.js), sinon un jour férié américain de l'agenda.
function mtFerieUS(iso){
  if(typeof SW_FERIES!=='undefined'&&SW_FERIES&&SW_FERIES[iso])return true;
  if(mtFerieBanques(iso))return false;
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
// La cote d'une ligne du bandeau : l'estimé en direct pour NQ, ES et YM pendant la séance de Wall Street, sinon le cours différé.
function mtTkCote(x,q){
  var e=mtEst(x[0]);
  if(e){var pc=e.pc!=null?e.pc:q&&q.pc;return {v:'≈ '+mtPx(e.p,x[2]),pct:pc?(e.p-pc)/pc*100:null,est:true}}
  return {v:x[0]==='US10Y'?mtPx(q.p,3)+' %':mtPx(q.p,x[2]),pct:q.pct,est:false};
}
function mtTkDif(){
  var est=MT_TICK.some(function(x){return mtEst(x[0])});
  // Rien n'est dit hors de l'estimé (choix de l'utilisateur, 29 octobre 2026 : plus aucune mention « différé » à l'écran).
  return est?{est:true,t:'Direct estimé',tip:'NQ, ES et Dow estimés en direct d’après leur indice (à quelques points du vrai cours)'}
    :{est:false,t:'',tip:''};
}
function mtBandeau(){
  var t=document.getElementById('mt-tick');if(!t||!MT.ouvert)return;
  var C=MT.cotes.c;
  if(!C){t.innerHTML='<div class="mt-tk-att">'+(MT.cotes.err?'Cours indisponibles pour le moment':'Chargement des marchés…')+'</div>';return}
  var items=MT_TICK.filter(function(x){return C[x[0]]}).map(function(x){
    var q=C[x[0]],c=mtTkCote(x,q);
    return '<span class="mt-tk'+(c.est?' est':'')+'" data-k="'+x[0]+'"><em>'+x[1]+'</em><b>'+c.v+'</b>'+mtSpark(q.s,44,16)+'<i class="'+mtSigne(c.pct)+'">'+mtPct(c.pct)+'</i></span>';
  }).join('');
  var D=mtTkDif();
  t.innerHTML='<div class="mt-tk-rail"><div class="mt-tk-l">'+items+'</div><div class="mt-tk-l" aria-hidden="true">'+items+'</div></div>'
    +'<span class="mt-tk-dif est" data-tip="'+D.tip+'"'+(D.est?'':' hidden')+'>'+D.t+'</span>';
}
/* Toutes les 5 s, l'estimé change : les cotes se mettent à jour à leur place, sans redessiner le bandeau (son défilement
   repartirait du début). */
function mtBandeauMaj(){
  var t=document.getElementById('mt-tick'),C=MT.cotes.c;if(!t||!MT.ouvert||!C)return;
  var L=t.querySelectorAll('.mt-tk[data-k]');if(!L.length){mtBandeau();return}
  L.forEach(function(el){
    var x=MT_TICK.filter(function(y){return y[0]===el.dataset.k})[0],q=C[el.dataset.k];if(!x||!q)return;
    var c=mtTkCote(x,q),b=el.querySelector('b'),i=el.querySelector(':scope>i');
    if(b&&b.textContent!==c.v)b.textContent=c.v;
    if(i){i.textContent=mtPct(c.pct);i.className=mtSigne(c.pct)}
    el.classList.toggle('est',c.est);
  });
  var D=mtTkDif(),d=t.querySelector('.mt-tk-dif');
  if(d){d.textContent=D.t;d.setAttribute('data-tip',D.tip);d.hidden=!D.est}
}

/* ══════════ La grille et ses blocs ══════════
   Mur : 12 colonnes ; Colonne : une seule. Chaque bloc s'attrape par son titre (ou sa poignée) et se pose
   où l'on veut ; ses voisins se poussent et tout se tasse vers le haut. Ses quatre bords et ses quatre coins
   le redimensionnent (demande de l'utilisateur, 15 octobre 2026 : aussi par la gauche et par le haut) ; un
   double-clic sur un bord ou un coin rend la hauteur au contenu. Sous 860 px, les blocs s'empilent dans le même
   ordre. */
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
  var vis=D.blocs.filter(function(o){return D.caches.indexOf(o.b)<0&&mtBlocInfo(o.b)}).sort(function(a,b){return a.y-b.y||a.x-b.x});
  if(typeof mtBibAvantGrille==='function')mtBibAvantGrille();
  g.innerHTML='<div class="mt-plan'+(et?' pile':'')+'" id="mt-plan">'+vis.map(function(o,k){
    var b=o.b,B=mtBlocInfo(b);
    return '<section class="mt-b mt-b-'+b+(B.bib?' mt-bib-bloc mt-bk-'+B.type:'')+(o.auto?'':' fixe')+'" id="mt-b-'+b+'" data-b="'+b+'" tabindex="-1" style="--i:'+(i++)+';'+mtCouleur(b)+'" aria-label="'+esc(B.t)+'">'
      +'<button type="button" class="mt-poignee" aria-label="Déplacer « '+esc(B.t)+' » avec les flèches ; Maj + flèches pour la taille, Alt + Maj + flèches par la gauche et le haut" data-tip="Attrape pour déplacer"></button>'
      +'<header class="mt-b-h"><span class="mt-b-i">'+mtIco(B.i)+'</span><div class="mt-b-tt"><h3>'+esc(B.t)+'</h3><small>'+esc(B.s)+'</small></div>'
        // Un élément de la bibliothèque a ses réglages (période, symbole, retrait) derrière ce bouton, collé à sa pastille :
        // si la place manque, les deux passent ensemble sous le titre.
        +(B.bib?'<span class="mt-bb-d">':'')+'<span class="mt-b-x" id="mt-x-'+b+'"></span>'
        +(B.bib?'<button type="button" class="mt-bt rond mt-bb-r'+(typeof MTB!=='undefined'&&MTB.regl===b?' on':'')+'" id="mt-r-'+b+'" aria-expanded="'+(typeof MTB!=='undefined'&&MTB.regl===b)+'" aria-controls="mt-c-'+b+'" onclick="mtBibReglages_(\''+b+'\')" data-tip="Réglages de ce bloc" aria-label="Réglages de « '+esc(B.t)+' »">'+mtIco('reglage')+'</button></span>':'')
        +mtEditBoutons(b,k,vis.length,et)+'</header>'
      +'<div class="mt-b-c" id="mt-c-'+b+'"></div>'
      +['n','s','e','w','ne','nw','sw'].map(function(k){return '<span class="mt-rz '+k+'" data-rz="'+k+'" aria-hidden="true"></span>'}).join('')
      +'<span class="mt-rz se" data-rz="se" aria-hidden="true"><i></i></span>'
      +'</section>';
  }).join('')+'<div class="mt-ombre" id="mt-ombre" aria-hidden="true"></div></div>';
  var plan=document.getElementById('mt-plan');
  plan.addEventListener('pointerdown',mtPrise);
  plan.addEventListener('keydown',mtTouche);
  plan.addEventListener('dblclick',mtAjuster);
  vis.forEach(function(o){mtRendreBloc(o.b)});
  mtDisposer(true);
  mtObserver();
  if(typeof mtMiseEnAvant==='function')mtMiseEnAvant();
}
// Tasser : chaque bloc, dans l'ordre, se pose juste sous les blocs déjà posés qui partagent ses colonnes.
// Pendant un glisser, l'ordre se lit au milieu des autres blocs : le bloc tenu passe devant un voisin dès
// que son haut (en montant) ou son bas (en descendant) dépasse le milieu de ce voisin. Pendant un
// redimensionnement (taille), l'ordre reste celui des hauts, et le bloc tenu passe devant un voisin qui
// commence à la même hauteur : celui par-dessus lequel on a tiré son bord passe dessous (les blocs côte à côte,
// eux, se partagent la place sans descendre : mtPartage).
function mtTasser(L,tenu,dir,taille){
  var cle=function(o){return !tenu||taille?o.y:o===tenu?(dir>0?o.y+o.h:o.y):o.y+o.h/2};
  var S=L.slice().sort(function(a,b){var d=cle(a)-cle(b);if(d)return d;if(a===tenu)return -1;if(b===tenu)return 1;return a.x-b.x});
  var poses=[];
  S.forEach(function(o){var y=0;poses.forEach(function(p){if(p.x<o.x+o.w&&o.x<p.x+p.w)y=Math.max(y,p.y+p.h)});o.y=y;poses.push(o)});
}
/* La vue partagée (demande de l'utilisateur, 15 octobre 2026 : « comme dans Arc, quand on agrandit la fenêtre de gauche,
   celle de droite se réduit ») : le bord gauche ou droit d'un bloc est la séparation entre lui et les blocs côte à côte avec
   lui (leurs rangées se font face sur plus que l'espace entre deux blocs, mtFace).
   - Le bord avance : ces voisins rétrécissent ; un voisin à sa largeur minimale glisse et fait rétrécir les siens (en
     cascade) ; quand toute la chaîne est au minimum, le bord s'arrête. Rien ne descend.
   - Le bord recule : le voisin collé le suit (il grandit), aussi loin que la place libérée est libre sur toute sa hauteur.
   - Un voisin par-dessus lequel on a tiré le bord tout entier (le bord voulu ePass au-delà de son autre bord ; au clavier,
     forcer : le voisin collé) passe dessous, comme avant.
   o = le bloc tenu, D = la disposition de départ ({o, x, y, w, h}), s = +1 (bord droit) ou −1 (bord gauche), e = la place
   voulue du bord en colonnes (fractionnaire pour l'image pendant le geste), n = le nombre de colonnes. Rien n'est écrit :
   rend {e : le bord retenu, pos : Map(bloc → {x, w}) des voisins qui changent, passes : les blocs qui passent dessous}. */
var MT_FACE=2;
function mtFace(a,b){return Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)>MT_FACE}
function mtPartage(o,D,s,e,ePass,n,forcer){
  // Tout se calcule vers la droite ; le bord gauche, en miroir.
  var m=Math.min(MT_MINW,n),L=D.map(function(r){return {o:r.o,x:s>0?r.x:n-r.x-r.w,y:r.y,w:r.w,h:r.h}}),
    d=L.filter(function(r){return r.o===o})[0];
  if(!d)return {e:e,pos:new Map(),passes:[]};
  var bd=d.x+d.w,E=s>0?e:n-e,EP=s>0?ePass:n-ePass,autres=L.filter(function(r){return r!==d}),
    faces=autres.filter(function(r){return r.x>=bd&&mtFace(r,d)}),
    passes=faces.filter(function(r){return forcer?r.x===bd:r.x+r.w<=EP}),
    reste=autres.filter(function(r){return passes.indexOf(r)<0}),
    cote=reste.filter(function(r){return r.x>=bd}),
    loin=function(r){return cote.filter(function(c){return c.x>=r.x+r.w&&mtFace(c,r)})};
  // Jusqu'où chaque bloc peut céder : à sa largeur minimale, il glisse et pousse les siens, jusqu'au bord de la salle.
  var lim=new Map(),max=n;
  cote.slice().sort(function(a,b){return b.x-a.x}).forEach(function(r){var f=n;loin(r).forEach(function(c){f=Math.min(f,lim.get(c))});lim.set(r,f-m)});
  faces.forEach(function(r){if(passes.indexOf(r)<0)max=Math.min(max,lim.get(r))});
  E=Math.min(E,max);
  var pos=new Map(),req=new Map();
  faces.forEach(function(r){if(passes.indexOf(r)<0)req.set(r,E)});
  cote.slice().sort(function(a,b){return a.x-b.x}).forEach(function(r){
    var q=req.get(r);if(q===undefined||q<=r.x)return;
    var dr=Math.max(r.x+r.w,q+m);pos.set(r,{x:q,w:dr-q});
    loin(r).forEach(function(c){req.set(c,req.has(c)?Math.max(req.get(c),dr):dr)});
  });
  // Le bord recule : le voisin collé le suit, jusqu'au premier bloc qui lui fait face de ce côté-là.
  if(E<bd)faces.forEach(function(r){
    if(r.x!==bd)return;
    var g=E;autres.forEach(function(z){if(z!==r&&z.x+z.w<=r.x&&mtFace(z,r))g=Math.max(g,z.x+z.w)});
    if(g<r.x)pos.set(r,{x:g,w:r.x+r.w-g});
  });
  var P=new Map();pos.forEach(function(v,r){P.set(r.o,{x:s>0?v.x:n-v.x-v.w,w:v.w})});
  return {e:s>0?E:n-E,pos:P,passes:passes.map(function(r){return r.o})};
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
    // Pendant le geste, un voisin de la vue partagée suit la séparation au pixel près (gl.vue) ; lâché, il se cale sur la grille.
    var v=gl&&gl.vue&&gl.vue.get(o);el.classList.toggle('mt-suit',!!v);
    if(gl&&gl.o===o)return;
    el.style.left=((v||o).x*(cw+G))+'px';el.style.width=((v||o).w*(cw+G)-G)+'px';
    el.style.height=o.auto?'auto':(o.h*U-G)+'px';
  });
  if(mesurer)vis.forEach(function(o){if(!o.auto||(gl&&gl.o===o))return;var el=document.getElementById('mt-b-'+o.b);o.h=Math.max(MT_MINH,Math.ceil((el.offsetHeight+G)/U))});
  mtTasser(vis,gl?gl.o:null,gl?gl.dir:0,!!gl&&gl.mode==='taille');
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
  MT.glisse={o:o,el:el,mode:pr.rz?'taille':'bouge',dir:0,y0:o.y,left:r.left-pl.left,top:r.top-pl.top,l0:r.left-pl.left,t0:r.top-pl.top,
    nord:pr.rz.charAt(0)==='n',pt0:pl.top,depart:mtVisibles().map(function(x){return {o:x,x:x.x,y:x.y,w:x.w,h:x.h,auto:x.auto}})};
  if(pr.rz&&o.auto){o.auto=false;o.h=Math.max(MT_MINH,Math.round((r.height+MT_G)/MT_U))}
  el.classList.add('prise');
  if(pr.rz)el.classList.add('fixe');
  // L'ombre qui montre la place prend la couleur du bloc tenu.
  var om=document.getElementById('mt-ombre'),B=mtBlocInfo(o.b);
  if(om&&B){om.dataset.b=o.b;om.style.setProperty('--mt-c',B.c);om.style.setProperty('--mt-cp',B.cp+'%')}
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
  // On repart toujours de la disposition d'avant le geste : les voisins ne dérivent pas (leur largeur aussi : ceux d'à côté
  // se partagent la place à chaque mouvement, depuis leur taille de départ ; par le haut, leur hauteur aussi).
  gl.depart.forEach(function(d){if(d.o!==o){d.o.x=d.x;d.o.y=d.y;d.o.w=d.w;if(gl.nord){d.o.h=d.h;d.o.auto=d.auto}}});
  gl.vue=null;
  if(gl.mode==='bouge'){
    var left=Math.max(-cw/2,Math.min(pl.width-el.offsetWidth+cw/2,e.clientX-pl.left-pr.ox)),top=Math.max(-24,e.clientY-pl.top-pr.oy);
    gl.left=left;gl.top=top;el.style.left=left+'px';el.style.top=top+'px';
    o.x=Math.max(0,Math.min(n-o.w,Math.round(left/(cw+G))));o.y=Math.max(0,top/U);gl.dir=o.y>gl.y0?1:-1;
  }else{
    // Le déplacement se lit dans la salle : si elle a défilé pendant le geste, le bord suit quand même le pointeur.
    var d=gl.depart.filter(function(x){return x.o===o})[0],dx=e.clientX-pr.x0,dy=e.clientY-pr.y0+(gl.pt0-pl.top),R=pr.rz;
    var minC=Math.min(MT_MINW,n);
    // La largeur : par la droite, le bord gauche reste ; par la gauche, le bord droit reste. Le bord est une séparation
    // (mtPartage) : les blocs côte à côte se partagent la place — en colonnes pour la grille, au pixel près pour l'image.
    if(n>1&&/[ew]/.test(R)){
      var est=R.indexOf('e')>=0,xg=d.x,xd=d.x+d.w,
        f=est?Math.max(xg+minC,Math.min(n,xd+dx/(cw+G))):Math.max(0,Math.min(xd-minC,xg+dx/(cw+G))),
        Pm=mtPartage(o,gl.depart,est?1:-1,Math.round(f),Math.round(f),n),Pv=mtPartage(o,gl.depart,est?1:-1,f,Math.round(f),n);
      if(est){o.x=xg;o.w=Pm.e-xg;el.style.width=((Pv.e-xg)*(cw+G)-G)+'px'}
      else{o.x=Pm.e;o.w=xd-Pm.e;gl.left=Pv.e*(cw+G);el.style.left=gl.left+'px';el.style.width=((xd-Pv.e)*(cw+G)-G)+'px'}
      Pm.pos.forEach(function(v,b){b.x=v.x;b.w=v.w});
      // Celui par-dessus lequel on a tiré le bord passe dessous (il se range après le bloc tenu).
      Pm.passes.forEach(function(b){var q=gl.depart.filter(function(x){return x.o===b})[0];b.y=Math.max(q.y,d.y+.5)});
      gl.vue=Pv.pos;
    }
    // La hauteur : par le bas, le haut reste ; par le haut, le bas reste et les blocs juste au-dessus cèdent la place.
    if(R.charAt(0)==='s'){
      var hp=Math.max(MT_MINH*U-G,pr.h0+dy);el.style.height=hp+'px';
      o.h=Math.max(MT_MINH,Math.round((hp+G)/U));o.y=d.y;gl.top=d.y*U;
    }else if(gl.nord&&!gl.depart.some(function(p){var q=p.o;return q!==o&&q.x<o.x+o.w&&o.x<q.x+q.w&&q.y<d.y&&q.y+q.h>d.y})){
      var b0=gl.t0+pr.h0,tp=Math.max(mtHautMin(o,gl.depart)*U,Math.min(b0-(MT_MINH*U-G),gl.t0+dy));
      el.style.top=tp+'px';el.style.height=(b0-tp)+'px';gl.top=tp;
      mtHaut(o,Math.round(tp/U),gl.depart,Math.round((b0+G)/U));o.y=d.y;
    }else if(gl.nord){
      // Un bloc à peine plus haut, qui ne lui fait pas face (il déborde de moins que l'espace entre deux blocs), et dont il a
      // pris les colonnes : le bloc passe sous lui ; son haut ne se règle pas (rien ne rétrécit au-dessus pour rien).
      el.style.top=gl.t0+'px';el.style.height=pr.h0+'px';gl.top=gl.t0;o.h=Math.max(MT_MINH,Math.round((pr.h0+G)/U));o.y=d.y;
    }else{el.style.height=pr.h0+'px';o.y=d.y;gl.top=d.y*U}
  }
  // Un voisin qui change de largeur et suit son contenu se remesure : ceux du dessous se poussent avec lui.
  mtDisposer(!!(gl.vue&&gl.vue.size));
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
/* Par le haut : le bas du bloc reste où il est, son haut va à la rangée T ; les blocs juste au-dessus de lui (dans ses
   colonnes) raccourcissent d'autant, jamais sous leur hauteur minimale — ou rallongent quand il descend. D = la
   disposition d'avant le geste ({o, x, y, w, h, auto}), basR = la rangée de son bas. Rend la rangée retenue. */
function mtDessus(o,D){
  var d=D.filter(function(x){return x.o===o})[0];if(!d)return [];
  // Chacun à sa place du moment : un voisin côte à côte a pu rétrécir (vue partagée), un autre passer dessous.
  return D.filter(function(p){var q=p.o;return q!==o&&q.y<d.y&&q.x<o.x+o.w&&o.x<q.x+q.w});
}
function mtHautMin(o,D){var m=0;mtDessus(o,D).forEach(function(p){m=Math.max(m,p.y+MT_MINH)});return m}
function mtHaut(o,T,D,basR){
  var d=D.filter(function(x){return x.o===o})[0];if(!d)return T;
  T=Math.max(mtHautMin(o,D),Math.min(basR-MT_MINH,T));
  mtDessus(o,D).forEach(function(p){
    if(T<d.y&&p.y+p.h>T){p.o.h=T-p.y;p.o.auto=false}
    else if(T>d.y&&p.y+p.h===d.y){p.o.h=T-p.y;p.o.auto=false}
  });
  o.h=basR-T;o.auto=false;
  return T;
}
// Double-clic sur un bord ou un coin : la hauteur suit de nouveau le contenu.
function mtAjuster(e){
  var rz=e.target.closest('.mt-rz');if(!rz||MT.etroit||mtPref().verrou)return;
  var el=rz.closest('.mt-b'),o=el&&mtBlocDe(el.dataset.b);if(!o)return;
  e.preventDefault();o.auto=true;mtDisposer(true);mtGarder();
}
// Au clavier, sur la poignée : flèches = déplacer, Maj + flèches = redimensionner par la droite et le bas,
// Alt + Maj + flèches = par la gauche et le haut. La largeur se partage avec les blocs côte à côte, comme à la souris
// (mtPartage) ; quand ils sont tous à leur largeur minimale, un appui de plus fait passer le voisin collé dessous.
function mtLargeurClavier(o,est,pas,vis,n){
  var m=Math.min(MT_MINW,n),vise=est?o.x+o.w+pas:o.x+pas;
  if(est?vise<o.x+m||vise>n:vise<0||vise>o.x+o.w-m)return;
  var D=vis.map(function(x){return {o:x,x:x.x,y:x.y,w:x.w,h:x.h}}),P=mtPartage(o,D,est?1:-1,vise,vise,n);
  if(P.e!==vise)P=mtPartage(o,D,est?1:-1,vise,vise,n,true);
  if(P.e!==vise)return;
  var xd=o.x+o.w,y0=o.y;
  if(est)o.w=vise-o.x;else{o.x=vise;o.w=xd-vise}
  P.pos.forEach(function(v,b){b.x=v.x;b.w=v.w});
  P.passes.forEach(function(b){b.y=Math.max(b.y,y0+.5)});
}
function mtTouche(e){
  var poi=e.target.closest&&e.target.closest('.mt-poignee');if(!poi||MT.etroit||mtPref().verrou)return;
  var k=e.key;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].indexOf(k)<0)return;
  var el=poi.closest('.mt-b'),o=mtBlocDe(el.dataset.b),n=mtNCols(),vis=mtVisibles();if(!o)return;
  e.preventDefault();
  var croise=function(p){return p!==o&&p.x<o.x+o.w&&o.x<p.x+p.w};
  // Par la gauche (Alt), le bord droit reste ; par le haut, le bas reste (les blocs juste au-dessus cèdent la place).
  if(e.shiftKey&&(k==='ArrowLeft'||k==='ArrowRight'))mtLargeurClavier(o,!e.altKey,k==='ArrowRight'?1:-1,vis,n);
  else if(e.shiftKey&&e.altKey)mtHaut(o,o.y+(k==='ArrowUp'?-5:5),vis.map(function(x){return {o:x,x:x.x,y:x.y,w:x.w,h:x.h,auto:x.auto}}),o.y+o.h);
  else if(e.shiftKey){if(o.auto){o.auto=false}o.h=Math.max(MT_MINH,o.h+(k==='ArrowDown'?5:-5))}
  else if(k==='ArrowLeft')o.x=Math.max(0,o.x-1);
  else if(k==='ArrowRight')o.x=Math.min(n-o.w,o.x+1);
  else if(k==='ArrowUp'){var h=vis.filter(function(p){return croise(p)&&p.y<o.y}).sort(function(a,b){return b.y-a.y})[0];if(h)o.y=h.y-.5}
  else{var b=vis.filter(function(p){return croise(p)&&p.y>o.y}).sort(function(a,c){return a.y-c.y})[0];if(b)o.y=b.y+.5}
  mtDisposer(true);mtGarder();
}
function mtRendreBloc(b){
  if(!MT.ouvert)return;
  var el=document.getElementById('mt-c-'+b);if(!el)return;
  // Un bloc se redessine souvent (le fil toutes les 30 s) : l'élément qui avait le focus (data-mf) le retrouve.
  var ae=document.activeElement,blc=document.getElementById('mt-b-'+b),mf=ae&&blc&&blc.contains(ae)&&ae.getAttribute('data-mf');
  try{
    // Un bloc fixe a sa fonction (mtB_chrono…) ; un élément de la bibliothèque passe par mtB_bib (biblio.js).
    var f=MT_BLOCS[b]?window['mtB_'+b]:typeof mtB_bib==='function'?function(e,x){mtB_bib(e,x,b)}:null;
    if(typeof f==='function')f(el,document.getElementById('mt-x-'+b));
  }catch(e){console.error('mode trading, bloc '+b+' :',e);el.innerHTML='<p class="mt-vide">Ce bloc n’a pas pu s’afficher.</p>'}
  if(mf&&document.activeElement!==ae){var n=[].find.call(blc.querySelectorAll('[data-mf]'),function(x){return x.getAttribute('data-mf')===mf});if(n)try{n.focus({preventScroll:true})}catch(_){}}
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
  // Un élément de la bibliothèque se retire aussi de la salle (ses réglages avec lui).
  var ret=MT_BLOCS[b]?'':'<button type="button" class="mt-eb mt-eb-x" onclick="mtBibRetirer(\''+b+'\')" aria-label="Retirer de ma salle" data-tip="Retirer de ma salle">'+mtIco('x')+'</button>';
  return '<span class="mt-ebs">'+(et?bt('haut','h','Monter',k===0)+bt('bas','b','Descendre',k===n-1):'')+bt('oeilx','m','Masquer ce bloc')+ret+'</span>';
}
/* Aller à un bloc (une ligne du briefing) : la salle défile jusqu'à lui, il s'allume un instant dans sa couleur
   et prend le focus (le clavier repart de là). Mouvement réduit : sans glisser, l'éclat reste fixe. */
function mtAller(b){
  var el=document.getElementById('mt-b-'+b);if(!el||!MT.ouvert)return;
  var calme=document.documentElement.classList.contains('v2-calme')||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
  try{el.scrollIntoView({behavior:calme?'auto':'smooth',block:'start'})}catch(_){el.scrollIntoView(true)}
  el.classList.remove('mt-eclaire');void el.offsetWidth;el.classList.add('mt-eclaire');
  clearTimeout(el._mtE);el._mtE=setTimeout(function(){el.classList.remove('mt-eclaire')},1700);
  try{el.focus({preventScroll:true})}catch(_){}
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
        :'Attrape un bloc par son titre pour le poser où tu veux, tire un coin ou un bord (les quatre) pour le redimensionner : deux blocs côte à côte se partagent la place, l’un grandit quand l’autre rétrécit (tire par-dessus tout le voisin pour le faire passer dessous). Double-clic sur un bord ou un coin : la hauteur suit le contenu.')+' Chaque format garde sa disposition.</span></div>'
    +'<div class="mt-edit-a">'
      +'<button type="button" class="mt-sw'+(P.bandeau?' on':'')+'" role="switch" aria-checked="'+P.bandeau+'" onclick="mtBandeauBascule()"><i></i>Bandeau des marchés</button>'
      +(et?'':'<button type="button" class="mt-sw'+(P.verrou?' on':'')+'" role="switch" aria-checked="'+!!P.verrou+'" onclick="mtVerrou()"><i></i>Verrouiller la disposition</button>')
      +(D.caches.length?'<span class="mt-edit-c">Masqués : '+D.caches.filter(mtBlocInfo).map(function(b){return '<button type="button" class="mt-chip mt-chip-b" style="'+mtCouleur(b)+'" onclick="mtBouger(\''+b+'\',\'m\')" data-tip="Remettre ce bloc dans l’écran"><i class="mt-pt" aria-hidden="true"></i>'+esc(mtBlocInfo(b).t)+mtIco('plus')+'</button>'}).join('')+'</span>':'')
      +'<button type="button" class="mt-bt" onclick="mtRetablir()">Rétablir</button>'
      +'<button type="button" class="mt-bt or" onclick="mtEdition(false)">'+mtIco('ok')+'Terminé</button>'
    +'</div>'
    +(typeof mtAsEditHTML==='function'?mtAsEditHTML():'');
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
  if(ph!==MT.phase||(N&&N.cle!==MT.cle)){MT.phase=ph;MT.cle=N&&N.cle;mtRendreBloc('chrono');mtRendreBloc('comptes');mtRendreBloc('briefing')}
  // La carte de l'annonce reprend sa taille à 8 h de l'annonce ; à minuit (Paris), « demain » devient « aujourd'hui »
  // et le calendrier passe au jour nouveau.
  else if(mtChReduit(N,now)!==!!MT.chRed||mtParts(now,'Europe/Paris').iso!==MT.chJour)mtRendreBloc('chrono');
  var root=document.documentElement,C=typeof MTA!=='undefined'&&MTA.cine.on?MTA.cine:null;
  root.classList.toggle('mt-alerte-5',ph==='proche');root.classList.toggle('mt-alerte-1',ph==='imminent');
  if(C&&C.etat!=='compte')document.title=(C.etat==='chiffre'?'● ':'⏱ ')+'C’est tombé · '+mtNomCourt(C.N.evts[0])+' · Minotor';
  else if(N&&(ph==='proche'||ph==='imminent'))document.title='⏱ '+mtChrono(N.ts-now)+' · '+mtNomCourt(N.evts[0])+' · Minotor';
  else if(MT.titre&&document.title!==MT.titre)document.title=MT.titre;
  if(++MT.tick%60===0){
    var M=document.getElementById('mt-etat');if(M&&mtMarche(now).etat!==(M.className.split(' ')[1]||''))mtBarre();
    mtRendreBloc('discipline');mtRendreBloc('comptes');mtRendreBloc('briefing');mtRendreBloc('fil');mtRendreBloc('fed');mtRendreBloc('oblig');
    if(typeof mtBibMinute==='function')mtBibMinute();
    if(typeof mtNxMaj==='function')mtNxMaj();
  }
  if(typeof mtVeiller==='function')try{mtVeiller(now)}catch(e){console.error('mode trading, assistant :',e)}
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
  [/crude oil inventories/i,'Stocks de pétrole'],[/pending home|existing home|new home|building permits|housing starts/i,'Immobilier'],[/opec/i,'Réunion de l’OPEP'],[/holiday/i,'Jour férié'],
  // Le reste du calendrier (impact faible, autres devises) : après les annonces américaines, qui gardent leurs mots.
  [/beige book/i,'Livre beige de la Fed'],[/nfib/i,'Moral des petites entreprises (NFIB)'],[/api weekly/i,'Stocks de pétrole (API)'],[/natural gas/i,'Stocks de gaz naturel'],
  [/business inventories/i,'Stocks des entreprises'],[/import prices/i,'Prix à l’importation'],[/export prices/i,'Prix à l’exportation'],
  [/capacity utilization/i,'Utilisation des capacités'],[/industrial production/i,'Production industrielle'],[/federal budget/i,'Solde budgétaire fédéral'],
  [/tic long-term/i,'Achats de titres américains par l’étranger (TIC)'],[/trade balance/i,'Balance commerciale'],[/current account/i,'Balance courante'],
  [/employment change/i,'Créations d’emplois'],[/claimant count/i,'Inscriptions au chômage'],[/auction/i,'Adjudication de titres d’État'],
  [/official bank rate|cash rate|main refinancing|overnight rate|policy rate|interest rate|rate statement|monetary policy/i,'Décision de taux de la banque centrale'],
  [/ecb president|lagarde/i,'Discours de la présidente de la BCE'],[/boe gov|bailey/i,'Discours du gouverneur de la Banque d’Angleterre'],
  [/mpc member/i,'Discours d’un membre de la Banque d’Angleterre'],[/boc gov|macklem/i,'Discours du gouverneur de la Banque du Canada'],
  [/snb chairman|schlegel/i,'Discours du président de la BNS'],[/boj gov|ueda/i,'Discours du gouverneur de la Banque du Japon'],
  [/rba gov|bullock/i,'Discours de la gouverneure de la RBA'],[/rbnz gov/i,'Discours du gouverneur de la RBNZ'],[/loan prime|pboc/i,'Taux de la Banque populaire de Chine'],
  [/manufacturing pmi/i,'Industrie (PMI)'],[/services pmi/i,'Services (PMI)'],[/\bpmi\b/i,'Indice des directeurs d’achat (PMI)'],
  [/zew/i,'Moral des investisseurs (ZEW)'],[/ifo/i,'Climat des affaires (Ifo)'],[/gfk|consumer climate/i,'Moral des ménages'],[/speaks|speech|testifies/i,'Discours']
];
function mtGlose(t){for(var i=0;i<MT_GLOSE.length;i++)if(MT_GLOSE[i][0].test(t))return MT_GLOSE[i][1];return ''}
function mtNomCourt(e){return e?String(e.titre).replace(/\s+m\/m$/i,'').slice(0,24):''}
/* Jusqu'où va le calendrier (api/agenda) : minuit à New York, le dimanche qui suit la dernière semaine couverte
   (sem, donné par api/agenda ; sinon la semaine de la première annonce, comme avant). */
function mtCouvertFin(){
  var S=MT.agenda.sem,L=MT.agenda.evts||[];
  if(Array.isArray(S)&&S.length)return mtNyMs(mtIsoPlus(S.map(function(s){return s.a}).sort().pop(),1),0);
  if(L.length){var d0=mtParts(L[0].ts,'America/New_York').iso;return mtNyMs(mtIsoPlus(d0,7-mtWd(d0)),0)}
  return -Infinity;
}
// Les annonces américaines fortes et moyennes, et les fériés (api/agenda), puis le calendrier macro de Minotor au-delà.
function mtEvts(){
  var L=((MT.agenda.evts)||[]).filter(function(e){return (e.pays==='USD'||(e.pays==='All'&&e.impact!=='Holiday'))&&['High','Medium','Holiday'].indexOf(e.impact)>=0});
  var fin=mtCouvertFin();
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
/* Le chiffre qui tombe : le titre « … Actual … (Forecast …, Previous …) » du fil
   qui correspond à l'annonce, publié dans les minutes qui suivent. */
var MT_ALIAS=[[/unemployment claims/i,/jobless claims/i],[/^non-farm employment change/i,/non-?farm payrolls/i],[/adp non-farm/i,/adp/i],
  [/federal funds rate/i,/interest rate decision|fed funds/i],[/uom consumer sentiment/i,/michigan (consumer )?sentiment/i],[/uom inflation/i,/michigan.*inflation/i],
  [/core retail sales/i,/retail sales ex/i],[/ism services/i,/ism (services|non-manufacturing)/i],[/jolts/i,/jolts/i],[/core pce/i,/core pce/i]];
// Le titre d'un chiffre publié commence par son pays à la source (« US CPI MoM Actual… », « UK GDP… »).
var MT_PAYS={USD:/^US\b/,GBP:/^(UK|British)\b/i,EUR:/^(EZ|EU|Euro ?zone|Euro Area|German|France|French|Italy|Italian|Spain|Spanish)\b/i,CAD:/^Canad/i,
  AUD:/^Australi/i,NZD:/^(New Zealand|NZ)\b/i,JPY:/^Japan/i,CHF:/^(Swiss|Switzerland)\b/i,CNY:/^(China|Chinese)\b/i};
function mtNorme(t){return String(t||'').toLowerCase().replace(/m\/m/g,'mom').replace(/y\/y/g,'yoy').replace(/q\/q/g,'qoq').replace(/\b(prelim|flash|final|advance|us)\b/g,' ').replace(/[^a-z0-9% ]/g,' ').split(/\s+/).filter(function(w){return w.length>1})}
function mtResultat(e){
  var L=MT.fil.titres;if(!L||!e)return null;
  var mots=mtNorme(e.titre),core=/core/i.test(e.titre),best=null,score=0,pays=MT_PAYS[e.pays||'USD'];
  if(!pays)return null;
  L.forEach(function(x){
    if(x.d<e.ts-90000||x.d>e.ts+30*60000)return;
    if(!/\bactual\b/i.test(x.t)||!pays.test(x.t))return;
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
  return {actuel:m[1],prevu:(m[2]||'').trim(),prec:(m[3]||'').trim(),ecart:a!=null&&f!=null?(a>f?'haut':a<f?'bas':'egal'):'',t:best.d,id:best.id};
}
function mtImpact(e){return e.impact==='High'?'fort':e.impact==='Medium'?'moyen':e.impact==='Holiday'?'ferie':'faible'}
/* La règle news d'une firme pour un compte (comparateur) : {txt, min (fenêtre en minutes) ou null, interdit}. */
function mtNewsDe(a){
  var R=mtRegles(a),t=R.news||'';
  if(!t)return null;
  var m=/±\s*(\d+)\s*min/i.exec(t),interdit=/interdit|restreint/i.test(t)&&!/^autoris/i.test(t);
  return {txt:t,min:m?+m[1]:null,interdit:interdit};
}
/* La carte de l'annonce se fait petite quand l'annonce est loin — plus de 8 h avant, donc toujours la veille au soir
   (demande de l'utilisateur, 15 octobre 2026 : « la grosse annonce de demain en plus petit, qu'on voie mieux le
   calendrier », puis « encore plus petit, que j'aie une bonne vision de tout ») : deux lignes, une seule dans un bloc
   large ; les prévisions et les règles des firmes dans un dépliant ; le calendrier, juste dessous, devient l'élément
   principal du bloc. Elle reprend sa taille à 8 h de l'annonce. */
var MT_CH_LOIN=8*3600e3;
function mtChReduit(N,now){return !!N&&N.phase==='calme'&&N.ts-now>MT_CH_LOIN}
// Le dépliant de la carte réduite : ouvert pour une annonce (sa clé), refermé pour la suivante.
function mtChDetails(k){MT.chDet=MT.chDet===k?null:k;mtRendreBloc('chrono')}
// Les prévisions de l'annonce (et de celles de la même minute), en petit tableau.
function mtChPrevHTML(N){
  var pv=N.evts.filter(function(e){return e.prevu||e.prec}).slice(0,4);
  return pv.length?'<div class="mt-ch-p" role="table" aria-label="Prévisions">'
    +'<div class="mt-ch-p-h" role="row"><span role="columnheader">Prévisions</span><span role="columnheader">Prévu</span><span role="columnheader">Préc.</span></div>'
    +pv.map(function(e){return '<div role="row"><span role="cell">'+esc(mtNomCourt(e))+'</span><b role="cell">'+esc(e.prevu||'—')+'</b><span role="cell">'+esc(e.prec||'—')+'</span></div>'}).join('')
  +'</div>':'';
}
// La règle news de la firme de chaque compte en séance, pour cette annonce (mtZones, assistant.js), puis ta stratégie.
function mtChZonesHTML(N,Zs,st){
  var libres=Zs.libres;
  if(!Zs.G.length&&!libres&&!st)return '';
  return '<div class="mt-zones"><div class="mt-zones-t">Tes comptes pendant l’annonce</div>'+Zs.G.map(function(g){
    return '<div class="mt-zone">'+mtIco('alerte')+'<span><b>'+esc(mtNoms(g.noms))+'</b> : '
      +(g.min==null?(/^tier 1 interdites$/i.test(g.r.txt)?'annonces Tier 1 interdites':esc(g.r.txt))+' — sois flat avant '+mtHM(N.ts)
        :'sois flat de <b>'+mtHM(g.de)+'</b> à <b>'+mtHM(g.a)+'</b> (±'+g.min+' min)')
      +'</span></div>';
  }).join('')
  +(libres?'<small class="mt-zone-ok">'+mtIco('ok')+(Zs.G.length?libres+' autre'+(libres>1?'s':'')+' compte'+(libres>1?'s':''):(libres>1?'Tes '+libres+' comptes':'Ton compte'))+' : news autorisées par la firme</small>':'')
  +(st?'<small class="mt-zone-st">'+mtIco('cible')+'<span>Ta stratégie : '+esc(st)+'</span></small>':'')
  +'</div>';
}
// Le jour de l'annonce en mots : « Aujourd’hui à 20:00 », « Demain, jeudi 15 oct. à 14:30 », « Lundi 19 oct. à 14:30 » ;
// en court (court), sans redire la date de demain : « Demain à 14:30 », « Lun. 19 oct. à 14:30 ».
function mtChQuand(ts,now,court){
  var j=mtParts(ts,'Europe/Paris').iso,auj=mtParts(now,'Europe/Paris').iso,dt=mtJourTxt(ts,{weekday:court?'short':'long',day:'numeric',month:'short'});
  return (j===auj?'Aujourd’hui':j===mtIsoPlus(auj,1)?(court?'Demain':'Demain, '+dt):dt.charAt(0).toUpperCase()+dt.slice(1))+' à '+mtHM(ts);
}
/* Le chrono : en tête, le temps qui reste (il suit la seconde, même quand le contenu défile dans un bloc
   rétréci) ; puis la pièce maîtresse — l'annonce, son compte à rebours, ses prévisions en petit tableau et la
   règle news de chaque compte en séance (en petit quand l'annonce est loin, mtChReduit) — ; puis les annonces du
   jour et les suivantes en tableau aligné (heure, impact, annonce, réel / prévu / précédent). */
function mtB_chrono(el,x){
  var now=Date.now(),N=mtProchaine(now),L=mtEvts(),red=mtChReduit(N,now);
  // Ce que la seconde suivante compare (mtSeconde) : la carte réduite ou non, le jour de Paris.
  MT.chRed=red;MT.chJour=mtParts(now,'Europe/Paris').iso;
  el.classList.toggle('mt-ch-red',red);
  if(!MT.agenda.evts&&!MT.agenda.err&&!L.length){if(x)x.innerHTML='';el.innerHTML=mtAttente(false);return}
  if(x){
    if(N&&N.phase!=='tombe'){var dd=N.ts-now;
      x.innerHTML='<span class="mt-pil mt-ch-pil '+({proche:'ambre',imminent:'rouge'}[N.phase]||'')+'" data-tip="Avant '+esc(mtNomCourt(N.evts[0]))+', '+(mtParts(N.ts,'Europe/Paris').iso===mtParts(now,'Europe/Paris').iso?'':mtJourTxt(N.ts,{weekday:'long'})+' ')+'à '+mtHM(N.ts)+'">'
        +mtIco('chrono')+'<span>dans <b '+(dd<3600e3?'data-mt-chrono="'+N.ts+'">'+mtChrono(dd):'data-mt-dans="'+N.ts+'">'+mtDuree(dd))+'</b></span></span>';
    }else x.innerHTML=N?'<span class="mt-pil mt-ch-pil">'+mtIco('ok')+'<span>Tombé à '+mtHM(N.ts)+'</span></span>':'';
  }
  var h='';
  if(N&&red){
    // La carte réduite, en deux lignes (une seule dans un bloc large) : l'annonce et son compte à rebours ; puis son jour, les
    // comptes à mettre à plat et ce qu'elle est, avec « Comprendre » et « Détails » au bout. Les prévisions et les règles des
    // firmes dans le dépliant.
    var Zr=typeof mtZones==='function'?mtZones(N):{G:[],libres:0},str=typeof mtStrategie==='function'?mtStrategie(N,Zr):'';
    var glr=mtGlose(N.evts[0].titre),dr=N.ts-now,lr=dr>86400e3,pvH=mtChPrevHTML(N),znH=mtChZonesHTML(N,Zr,str),ouv=MT.chDet===N.cle;
    var nb=Zr.G.reduce(function(s,g){return s+g.noms.length},0);
    var noms=N.evts.map(function(e){return esc(e.titre)}).join(' · ');
    h+='<div class="mt-ch calme reduit"><span class="mt-sr">Prochaine annonce à fort impact</span>'
      // Chaque partie est une case de la grille (mise en page selon la largeur du bloc, trading.css).
      +'<div class="mt-ch-t"><i aria-hidden="true"></i><b'+(N.evts.length>1?' data-tip="'+noms+'"':'')+'>'+noms+'</b></div>'
      +'<div class="mt-ch-c'+(lr?' long':'')+'"><small>dans</small> <span '+(lr?'data-mt-dans="'+N.ts+'">'+mtDuree(dr):'data-mt-chrono="'+N.ts+'">'+mtChrono(dr))+'</span></div>'
      +'<div class="mt-ch-m" data-tip="'+mtChQuand(N.ts,now)+(glr?' · '+esc(glr):'')+'"><span class="mt-ch-q">'+mtChQuand(N.ts,now,true)+'</span>'
        +(nb?' · <span class="mt-ch-z"'+(typeof mtZoneRegle==='function'?' data-tip="'+esc(Zr.G.map(function(g){return mtNoms(g.noms)+' : '+mtZoneRegle(g,N)}).join(' · '))+'"':'')+'>'
          +mtIco('alerte')+'<b>'+nb+' compte'+(nb>1?'s':'')+'</b><span class="mt-ch-zl"> à mettre à plat</span></span>':'')
        +(glr?' · <span class="mt-ch-gl">'+esc(glr)+'</span>':'')+'</div>'
      +'<div class="mt-ch-a">'
        +(typeof mtNxChrono==='function'?'<button type="button" class="mt-lien mt-nx-cpr" data-mf="ch-cpr" aria-haspopup="dialog" aria-label="Comprendre l’annonce" data-tip="Comprendre l’annonce" onclick="mtNxChrono()">'+mtIco('comprendre')+'<span class="mt-ch-lg">Comprendre</span></button>':'')
        +(pvH||znH?'<button type="button" class="mt-ch-dt" data-mf="ch-det" aria-expanded="'+ouv+'" aria-controls="mt-ch-det" aria-label="Détails" onclick="mtChDetails(\''+N.cle+'\')" data-tip="'
          +(pvH&&znH?'Les prévisions et les règles de tes firmes':pvH?'Les prévisions':'Les règles de tes firmes')+'"><span class="mt-ch-lg2">Détails</span>'+mtIco('bas')+'</button>':'')
      +'</div>'
      +(pvH||znH?'<div class="mt-ch-det" id="mt-ch-det"'+(ouv?'':' hidden')+'>'+pvH+znH+'</div>':'')
    +'</div>';
  }else if(N){
    var e0=N.evts[0],d=N.ts-now,loin=d>86400e3,gl=mtGlose(e0.titre);
    // Deux parties : l'annonce et son compte à rebours (.mt-ch-g), puis les prévisions ou les chiffres tombés et les règles
    // des firmes (.mt-ch-d). Dans un bloc étroit elles s'effacent (display:contents) ; dans un bloc large, deux colonnes.
    h+='<div class="mt-ch '+N.phase+'"><div class="mt-ch-g">'
      +'<div class="mt-ch-t"><em><i aria-hidden="true"></i>'+(N.phase==='tombe'?'C’est tombé':'Prochaine annonce à fort impact')+'</em>'
        +'<b>'+N.evts.map(function(e){return esc(e.titre)}).join(' · ')+'</b>'
        +'<span>'+esc(gl)+(gl?' · ':'')+mtJourTxt(N.ts,{weekday:'long',day:'numeric',month:'short'})+' à '+mtHM(N.ts)+'</span></div>'
      // Ce que l'annonce veut dire et ce qu'elle fait d'habitude au Nasdaq (news.js).
      +(typeof mtNxChrono==='function'?'<button type="button" class="mt-lien mt-nx-cpr" data-mf="ch-cpr" aria-haspopup="dialog" onclick="mtNxChrono()">'+mtIco('comprendre')+'<span>'+(N.phase==='tombe'?'Comprendre ce chiffre':'Comprendre l’annonce')+'</span></button>':'');
    if(N.phase==='tombe'){
      h+='</div><div class="mt-ch-d"><div class="mt-ch-r">'+N.evts.map(function(e){
        var r=mtResultat(e);
        return '<div class="mt-res'+(r?' '+r.ecart:'')+'"><span>'+esc(e.titre)+'</span>'
          +(r?'<b>'+esc(r.actuel)+'</b><small>attendu '+esc(r.prevu||e.prevu||'—')+' · précédent '+esc(r.prec||e.prec||'—')+'</small>'
            +'<i>'+({haut:'Au-dessus des attentes',bas:'En dessous des attentes',egal:'Conforme aux attentes'}[r.ecart]||'Publié')+'</i>'
          :'<b class="att">En attente du chiffre…</b><small>attendu '+esc(e.prevu||'—')+' · précédent '+esc(e.prec||'—')+'</small>')
        +'</div>';
      }).join('')+'</div>';
    }else{
      h+='<div class="mt-ch-n'+(loin?' long':'')+'" '+(loin?'data-mt-dans="'+N.ts+'">'+mtDuree(d):'data-mt-chrono="'+N.ts+'">'+mtChrono(d))+'</div></div><div class="mt-ch-d">';
      h+=mtChPrevHTML(N);
    }
    var Zs=typeof mtZones==='function'?mtZones(N):{G:[],libres:0},st=N.phase!=='tombe'&&typeof mtStrategie==='function'?mtStrategie(N,Zs):'';
    h+=mtChZonesHTML(N,Zs,st);
    h+='</div></div>';
  }else{
    h+=mtVide('Aucune annonce à fort impact à venir','Le calendrier de la semaine est vide pour les États-Unis.');
  }
  // Puis le calendrier complet (api/agenda), jour par jour (il remplace « Aujourd'hui » et « Ensuite »).
  h+=mtCalHTML(now,N);
  el.innerHTML=h;
  // Les rangées « Pays » et « Impact » reprennent tout de suite où le trader les avait fait défiler, sans saut visible (la
  // mise en page qu'il faut pour cela, mtSuivre la demande de toute façon juste après pour un bloc à hauteur libre).
  mtCalRailsPoser(el);
  // La liste se place à l'image suivante, avant d'être peinte (sans forcer la mise en page de toute la salle à chaque
  // redessin) ; quand le bloc change de taille (un geste, une transition), elle se recale avec lui (les rangées aussi).
  if(!el._mtCal){el._mtCal=true;requestAnimationFrame(function(){el._mtCal=false;mtCalPlacer(el)})}
  if(!el._mtRo&&window.ResizeObserver){el._mtRo=new ResizeObserver(function(){mtCalPlacer(el)});el._mtRo.observe(el)}
}
/* Dans un bloc posé à la main, la liste du calendrier défile seule. Un jour s'ouvre sur ce qui arrive (la ligne
   « Maintenant », l'annonce d'avant au-dessus) et la suit au fil des redessins ; dès que le trader la fait défiler
   lui-même, elle reste où il l'a mise pour ce jour-là (un redessin du fil, toutes les 30 s, ne la remonte plus). */
function mtCalPlacer(el){
  mtCalRailsPoser(el);
  var ul=el&&el.querySelector('.mt-cal ul');if(!ul)return;
  var max=ul.scrollHeight-ul.clientHeight;
  if(max>1){
    var t=0;
    if(MT.cal.posJ===MT.cal.sel&&MT.cal.pos!=null)t=MT.cal.pos;
    else{var nw=ul.querySelector('.mt-cal-now'),vs=nw&&(nw.previousElementSibling||nw);if(vs)t=ul.scrollTop+vs.getBoundingClientRect().top-ul.getBoundingClientRect().top}
    t=Math.max(0,Math.min(max,Math.round(t)));
    // La position posée ici est retenue : l'évènement « scroll » qu'elle déclenche n'est pas un geste du trader.
    if(Math.abs(ul.scrollTop-t)>=1){ul._mtT=t;ul.scrollTop=t}
  }
  mtCalBords(ul);
}
// Ce qui dépasse en haut ou en bas de la liste s'efface en fondu (comme sous la barre d'une vue d'iOS).
function mtCalBords(ul){var max=ul.scrollHeight-ul.clientHeight;ul.classList.toggle('d-h',max>1&&ul.scrollTop>1);ul.classList.toggle('d-b',max>1&&ul.scrollTop<max-1)}
function mtCalDefile(ul){
  mtCalBords(ul);
  if(ul._mtT!=null&&Math.abs(ul.scrollTop-ul._mtT)<1)return;
  ul._mtT=null;MT.cal.pos=ul.scrollTop;MT.cal.posJ=MT.cal.sel;
}

/* ══════════ Le calendrier économique, jour par jour (api/agenda) ══════════
   Dans le bloc du chrono, sous la pièce maîtresse : toutes les annonces de la semaine (et de la suivante quand
   l'agenda la publie), toutes devises, tous impacts. Les jours en pastilles (L M M J V avec la date ;
   aujourd'hui par défaut ; ‹ › et les flèches du clavier), puis deux rangées toujours visibles (demande de
   l'utilisateur, 31 octobre 2026 : « améliorer le filtrage par pays qu'il soit plus visible ») — « Pays » : Tous,
   puis neuf pays, chacun avec son drapeau dessiné par Minotor, son code et le nombre de ses annonces du jour ;
   « Impact » : Fort · Moyen · Faible · Férié —, les États-Unis seuls par défaut, gardés dans pref.cal. Puis la
   liste, heure de Paris : l'impact en barres de niveau (« le niveau d'importance rouge, orange ou jaune » : 3
   barres rouges, 2 orange, 1 jaune ; le férié en page de calendrier grise), le pays, la ligne « maintenant », les
   annonces passées éteintes, la prochaine mise en avant avec son compte à rebours ; prévu, précédent et réel (lu
   dans le fil (api/fil), mtResultat). Le filtre ne vaut que pour la liste : le chrono, le compte à rebours, le
   briefing et les bulles restent sur les annonces américaines (mtEvts). Au-delà de ce que l'agenda a publié, la
   semaine suivante montre les grandes annonces américaines du calendrier de Minotor (MACRO_CAL). */
/* Les drapeaux, dessinés par Minotor (18 × 12, simplifiés pour se lire de 16 à 20 px ; aucune image d'un autre
   site) et posés en <img> : jamais un emoji, que Windows ne dessine pas en drapeau. */
function mtEtoile(cx,cy,r,f,s){
  var p=[];
  for(var i=0;i<10;i++){var a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.42:r;p.push((cx+q*Math.cos(a)).toFixed(2)+' '+(cy+q*Math.sin(a)).toFixed(2))}
  return '<path d="M'+p.join('L')+'Z" fill="'+f+'"'+(s?' stroke="'+s+'" stroke-width=".35" stroke-linejoin="round"':'')+'/>';
}
var MT_DRAP_UJ='<path d="M0 0h18v12H0z" fill="#012169"/><path d="M0 0l18 12M18 0L0 12" stroke="#fff" stroke-width="2.6"/><path d="M0 0l18 12M18 0L0 12" stroke="#C8102E" stroke-width="1"/>'
  +'<path d="M9 0v12M0 6h18" stroke="#fff" stroke-width="4"/><path d="M9 0v12M0 6h18" stroke="#C8102E" stroke-width="2.4"/>';
/* Les pays du calendrier, dans l'ordre des rangées : [devise, pays, monnaie, drapeau]. */
var MT_PAYS_CAL=[
  ['USD','États-Unis','dollar','<path d="M0 0h18v12H0z" fill="#fff"/><path d="M0 0h18v1.72H0zM0 3.43h18v1.71H0zM0 6.86h18v1.71H0zM0 10.28h18V12H0z" fill="#B22234"/><path d="M0 0h8v6.86H0z" fill="#3C3B6E"/>'
    +'<g fill="#fff"><circle cx="1.6" cy="1.5" r=".45"/><circle cx="4" cy="1.5" r=".45"/><circle cx="6.4" cy="1.5" r=".45"/><circle cx="2.8" cy="3.4" r=".45"/><circle cx="5.2" cy="3.4" r=".45"/>'
    +'<circle cx="1.6" cy="5.3" r=".45"/><circle cx="4" cy="5.3" r=".45"/><circle cx="6.4" cy="5.3" r=".45"/></g>'],
  ['EUR','Zone euro','euro','<path d="M0 0h18v12H0z" fill="#003399"/>'+[0,1,2,3,4,5,6,7,8,9,10,11].map(function(i){var a=i*Math.PI/6;return mtEtoile(9+3.7*Math.cos(a),6+3.7*Math.sin(a),.75,'#FFCC00')}).join('')],
  ['GBP','Royaume-Uni','livre sterling',MT_DRAP_UJ],
  ['JPY','Japon','yen','<path d="M0 0h18v12H0z" fill="#fff"/><circle cx="9" cy="6" r="3.6" fill="#BC002D"/>'],
  ['CNY','Chine','yuan','<path d="M0 0h18v12H0z" fill="#DE2910"/>'+mtEtoile(3.4,3.2,2.1,'#FFDE00')+[[6.6,1.3],[7.8,2.7],[7.8,4.5],[6.6,5.9]].map(function(c){return mtEtoile(c[0],c[1],.75,'#FFDE00')}).join('')],
  ['CAD','Canada','dollar canadien','<path d="M0 0h18v12H0z" fill="#fff"/><path d="M0 0h4.5v12H0zM13.5 0H18v12h-4.5z" fill="#D80621"/>'
    +'<path d="M9 2.1l.75 1.45.85-.35-.35 2.05 1.15-1.05.3.75 1.2-.25-.4 1.35.55.3L11.1 8.1l.3.75-2.05-.3V10h-.7V8.55l-2.05.3.3-.75L4.95 6.35l.55-.3-.4-1.35 1.2.25.3-.75 1.15 1.05-.35-2.05.85.35z" fill="#D80621"/>'],
  ['CHF','Suisse','franc suisse','<path d="M0 0h18v12H0z" fill="#DA291C"/><path d="M7.9 2.2h2.2v2.7h2.7v2.2h-2.7v2.7H7.9V7.1H5.2V4.9h2.7z" fill="#fff"/>'],
  ['AUD','Australie','dollar australien','<path d="M0 0h18v12H0z" fill="#012169"/><g transform="scale(.5)">'+MT_DRAP_UJ+'</g>'+mtEtoile(4.5,9.2,1.35,'#fff')
    +[[13.6,2.4,.75],[11.4,5.6,.75],[15.6,5,.75],[13.6,9.9,.8],[14.7,7.1,.45]].map(function(c){return mtEtoile(c[0],c[1],c[2],'#fff')}).join('')],
  ['NZD','Nouvelle-Zélande','dollar néo-zélandais','<path d="M0 0h18v12H0z" fill="#012169"/><g transform="scale(.5)">'+MT_DRAP_UJ+'</g>'
    +[[13.6,2.6,.95],[11.6,5.7,.85],[15.6,5.2,.8],[13.6,9.6,1]].map(function(c){return mtEtoile(c[0],c[1],c[2],'#CC142B','#fff')}).join('')]
];
var MT_DEVISES=MT_PAYS_CAL.map(function(x){return x[0]});
var MT_PAYS_DE={};MT_PAYS_CAL.forEach(function(x){MT_PAYS_DE[x[0]]=x});
// Chaque drapeau en adresse data: (calculée une fois) ; une devise inconnue prend un drapeau gris neutre.
var MT_DRAP_URI={};
MT_PAYS_CAL.concat([['?','','','<path d="M0 0h18v12H0z" fill="#8E8E93"/>']]).forEach(function(x){
  MT_DRAP_URI[x[0]]='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 18 12">'+x[3]+'</svg>')});
function mtDrapeau(c){return '<img class="mt-drap" alt="" draggable="false" src="'+(MT_DRAP_URI[c]||MT_DRAP_URI['?'])+'">'}
// Une annonce de tous les pays (pays « All » : réunions du FMI…) : « Monde », avec le globe.
function mtPaysNom(c){return c==='All'?'Monde':MT_PAYS_DE[c]?MT_PAYS_DE[c][1]:String(c||'')}
function mtCalMarque(c){return c==='All'?'<svg class="mt-glo" viewBox="0 0 24 24" aria-hidden="true">'+MT_ICO.globe+'</svg>':mtDrapeau(c)}
/* L'impact d'une annonce (k = mtImpK(e)) en barres de niveau, comme un signal : 3 barres rouges (fort), 2 orange
   (moyen), 1 jaune (faible) ; le férié, une page de calendrier grise. La couleur n'est jamais seule à le dire : le nombre
   de barres le dit aussi, et le lecteur d'écran entend « impact fort » (mtImpMot). Aussi dans la plaque d'explication
   d'une annonce (news.js). */
var MT_IMP_BARRES=[[0,7,5],[5.4,3.5,8.5],[10.8,0,12]];
function mtImpGlyphe(k){
  if(k==='Holiday')return '<svg class="mt-imp ferie" viewBox="0 0 14 12" aria-hidden="true"><rect x="1.5" y="1.5" width="11" height="9.5" rx="2"/><path d="M1.5 5h11"/></svg>';
  var n=k==='High'?3:k==='Medium'?2:1;
  return '<svg class="mt-imp '+(n===3?'fort':n===2?'moyen':'faible')+'" viewBox="0 0 14 12" aria-hidden="true">'
    +MT_IMP_BARRES.map(function(b,i){return '<rect x="'+b[0]+'" y="'+b[1]+'" width="3.2" height="'+b[2]+'" rx="1"'+(i<n?' class="on"':'')+'/>'}).join('')+'</svg>';
}
function mtImpMot(k){return k==='High'?'impact fort':k==='Medium'?'impact moyen':k==='Holiday'?'jour férié':'impact faible'}
// [clé de l'agenda, libellé de la pastille, classe, bulle, nom lu par un lecteur d'écran].
var MT_IMPACTS=[['High','Fort','fort','Rouge : fort impact, les annonces qui font le plus bouger le marché','Impact fort'],['Medium','Moyen','moyen','Orange : impact moyen','Impact moyen'],
  ['Low','Faible','faible','Jaune : impact faible','Impact faible'],['Holiday','Férié','ferie','Gris : jour férié','Jours fériés']];
var MT_JOURS_C=['D','L','M','M','J','V','S'];
function mtCalPropre(c){
  c=c&&typeof c==='object'?c:{};
  var tous=MT_IMPACTS.map(function(x){return x[0]});
  var dev=c.dev===null?null:Array.isArray(c.dev)?c.dev.filter(function(d,i,t){return MT_DEVISES.indexOf(d)>=0&&t.indexOf(d)===i}):['USD'];
  if(Array.isArray(dev)&&!dev.length)dev=null;
  var imp=Array.isArray(c.imp)?tous.filter(function(k){return c.imp.indexOf(k)>=0}):tous;
  return {dev:dev,imp:imp.length?imp:tous};
}
function mtImpK(e){return e.impact==='High'||e.impact==='Medium'||e.impact==='Holiday'?e.impact:'Low'}
function mtCalGarde(e,F){return F.imp.indexOf(mtImpK(e))>=0&&(e.pays==='All'||!F.dev||F.dev.indexOf(e.pays)>=0)}
// Toutes les annonces : l'agenda (evts + faibles), puis les grandes annonces américaines de Minotor au-delà.
function mtCalEvts(){
  var A=MT.agenda,L=(A.evts||[]).concat(A.faibles||[]),fin=mtCouvertFin();
  if(!L.length)return mtEvts();
  return L.concat(mtEvts().filter(function(e){return e.macro&&e.ts>=fin})).sort(function(a,b){return a.ts-b.ts});
}
function mtLundi(iso){return mtIsoPlus(iso,-((mtWd(iso)+6)%7))}
/* Les jours à montrer (heure de Paris) : du lundi de la semaine en cours au vendredi de la dernière semaine publiée par
   l'agenda ; un samedi ou un dimanche seulement s'il a des annonces avec tes filtres ; au-delà, les quinze jours
   suivants qui ont une grande annonce du calendrier de Minotor. */
function mtCalJours(L,now,F){
  var auj=mtParts(now,'Europe/Paris').iso,lun=mtLundi(auj),S=MT.agenda.sem,couv=mtIsoPlus(lun,4),avec={};
  if(Array.isArray(S)&&S.length){var v=mtIsoPlus(S.map(function(x){return x.a}).sort().pop(),-1);if(v>couv)couv=v}
  var max=mtIsoPlus(couv,15),der=couv;
  L.forEach(function(e){var d=mtParts(e.ts,'Europe/Paris').iso;if(!F||mtCalGarde(e,F)){avec[d]=1;if(d>der&&d<=max)der=d}});
  var J=[];
  for(var d=lun;d<=der;d=mtIsoPlus(d,1)){var w=mtWd(d);if(d<=couv?(w>=1&&w<=5)||avec[d]:avec[d])J.push(d)}
  return J;
}
function mtCalSel(J,auj){
  if(MT.cal.jour&&J.indexOf(MT.cal.jour)>=0)return MT.cal.jour;
  if(J.indexOf(auj)>=0)return auj;
  return J.filter(function(d){return d>auj})[0]||J[J.length-1]||auj;
}
// Ce que montre le calendrier, en mots (lu par un lecteur d'écran) : « États-Unis et zone euro · tous impacts », « Tous les pays · fort, moyen ».
function mtCalResume(F){
  var P=!F.dev?['Tous les pays']:F.dev.map(function(c,i){var n=mtPaysNom(c);return i&&n==='Zone euro'?'zone euro':n});
  var d=P.length<2?P.join(''):P.slice(0,-1).join(', ')+' et '+P[P.length-1];
  var i=F.imp.length===MT_IMPACTS.length?'tous impacts':MT_IMPACTS.filter(function(x){return F.imp.indexOf(x[0])>=0}).map(function(x){return x[1].toLowerCase()}).join(', ');
  return d+' · '+i;
}
function mtCalNb(n){return n?n+' annonce'+(n>1?'s':'')+' ce jour-là':'aucune annonce ce jour-là'}
/* Les rangées « Pays » et « Impact », toujours visibles : chacune une barre d'outils (un seul arrêt de Tab, ← → Début Fin
   d'un bouton à l'autre sans rien choisir, Espace ou Entrée choisit), qui défile au doigt quand la place manque. Un pays dit
   le nombre de ses annonces du jour (avec le filtre d'impact), celles de « Monde » comprises (tous les pays : la liste les
   montre avec chacun) ; sans annonce, il pâlit et reste cliquable. */
function mtCalFltHTML(D,F){
  var garde=function(e){return F.imp.indexOf(mtImpK(e))>=0};
  var nb=function(c){return D.filter(function(e){return garde(e)&&(c==='*'||e.pays===c||e.pays==='All')}).length};
  var barre=function(r,nom,lbl,B){
    // Le seul arrêt de Tab de la barre : le dernier bouton de la barre qui a eu le focus (MT.cal.pf, une mémoire par barre,
    // oubliée à l'ouverture de la salle), sinon le premier choisi, sinon le premier.
    var k=B.findIndex(function(b){return b.mf===MT.cal.pf[r]});if(k<0)k=B.findIndex(function(b){return b.on});if(k<0)k=0;
    return '<div class="mt-cal-'+(r==='p'?'pays':'imp')+'" role="toolbar" aria-label="'+lbl+'" onkeydown="mtCalBarreTouche(event)">'
      +'<span class="mt-cal-lbl" aria-hidden="true">'+nom+'</span><div class="mt-cal-rail" data-r="'+r+'" onscroll="mtCalRail(this)" onpointerdown="mtCalRailMain(this)">'
      +B.map(function(b,x){return '<button type="button" class="mt-chip mt-cal-chip'+(b.on?' on':'')+(b.vide?' vide':'')+'" aria-pressed="'+b.on+'" data-mf="'+b.mf+'" tabindex="'+(x===k?0:-1)+'"'
        +' onfocus="MT.cal.pf.'+r+'=this.dataset.mf" data-tip="'+esc(b.tip)+'" aria-label="'+esc(b.aria)+'" onclick="'+b.clic+'">'+b.h+'</button>'}).join('')
      // À la souris (une molette ne fait pas défiler en largeur) : une flèche de verre de chaque côté où il reste des pastilles.
      // Le clavier passe par les flèches de la barre : elles n'ont pas d'arrêt de Tab et le lecteur d'écran les ignore.
      +'</div><span class="mt-cal-fl g" aria-hidden="true" onclick="mtCalDefiler(this,-1)">'+mtIco('gauche')+'</span><span class="mt-cal-fl d" aria-hidden="true" onclick="mtCalDefiler(this,1)">'+mtIco('droite')+'</span></div>';
  };
  var n0=nb('*');
  var P=[{mf:'cal-d-tout',on:!F.dev,tip:'Les annonces de tous les pays',aria:'Tous les pays : '+mtCalNb(n0),clic:"mtCalDevise('*')",
    h:'<svg viewBox="0 0 24 24" aria-hidden="true">'+MT_ICO.globe+'</svg><span>Tous</span>'+(n0?'<em>'+n0+'</em>':'')}].concat(MT_PAYS_CAL.map(function(x){
      var c=x[0],n=nb(c);
      return {mf:'cal-d-'+c,on:!!F.dev&&F.dev.indexOf(c)>=0,vide:!n,tip:x[1]+' · '+x[2],aria:x[1]+' ('+c+') : '+mtCalNb(n),clic:"mtCalDevise('"+c+"')",
        h:mtDrapeau(c)+'<b>'+c+'</b>'+(n?'<em>'+n+'</em>':'')}}));
  var I=MT_IMPACTS.map(function(x){return {mf:'cal-i-'+x[0],on:F.imp.indexOf(x[0])>=0,tip:x[3],aria:x[4],clic:"mtCalImpact('"+x[0]+"')",h:mtImpGlyphe(x[0])+'<span>'+x[1]+'</span>'}});
  return '<div class="mt-cal-flt" data-carre>'+barre('p','Pays','Pays des annonces',P)+barre('i','Impact','Impact des annonces',I)+'</div>';
}
function mtCalHTML(now,N){
  var P=mtPref(),F=P.cal,A=MT.agenda,auj=mtParts(now,'Europe/Paris').iso;
  var tous=mtCalEvts(),J=mtCalJours(tous,now,F),sel=mtCalSel(J,auj);
  MT.cal.J=J;MT.cal.sel=sel;
  var deJour=function(d){return tous.filter(function(e){return mtParts(e.ts,'Europe/Paris').iso===d})};
  var rang={Holiday:0,High:1,Medium:2,Low:3};
  var D=deJour(sel),G=D.filter(function(e){return mtCalGarde(e,F)}).sort(function(a,b){
    var fa=a.impact==='Holiday',fb=b.impact==='Holiday';if(fa!==fb)return fa?-1:1;
    return a.ts-b.ts||rang[mtImpK(a)]-rang[mtImpK(b)]||(a.pays===b.pays?0:a.pays==='USD'?-1:b.pays==='USD'?1:String(a.pays).localeCompare(b.pays))});
  MT.cal.n=G.length;
  var jtxt=function(d,o){return new Date(d+'T12:00:00Z').toLocaleDateString('fr-FR',Object.assign({timeZone:'UTC'},o))};
  // Les jours de la semaine du jour choisi, en pastilles : la lettre, la date, un point par annonce forte (avec tes filtres).
  var lun=mtLundi(sel),S=J.filter(function(d){return mtLundi(d)===lun}),i=J.indexOf(sel);
  // Le titre dit le jour montré et ce qu'il compte : « Mercredi 14 oct. · 9 annonces » (le jour de la semaine à part : dans
  // un bloc très étroit, il part — sa pastille le dit — plutôt que « Le calendrier » ne se coupe).
  var js=jtxt(sel,{weekday:'long'});js=js.charAt(0).toUpperCase()+js.slice(1);
  var h='<div class="mt-st mt-cal-st">'+mtIco('agenda')+'<span>Le calendrier</span><em><span class="mt-cal-sj">'+esc(js)+' </span>'+esc(jtxt(sel,{day:'numeric',month:'short'}))
    +(G.length?' · '+G.length+' annonce'+(G.length>1?'s':''):'')+'</em></div>'
    +'<div class="mt-cj"><button type="button" class="mt-cj-fl" data-mf="cal-prec" onclick="mtCalDecaler(-1)" aria-label="Jour précédent"'+(i<=0?' disabled':'')+'>'+mtIco('gauche')+'</button>'
    +'<div class="mt-cj-l" role="tablist" aria-label="Jours du calendrier" onkeydown="mtCalClavier(event)">'+S.map(function(d){
      var Ev=deJour(d).filter(function(e){return mtCalGarde(e,F)}),f=Ev.filter(function(e){return e.impact==='High'}).length,on=d===sel;
      var lbl=jtxt(d,{weekday:'long',day:'numeric',month:'long'})+(d===auj?' (aujourd’hui)':'')+' : '+(Ev.length?Ev.length+' annonce'+(Ev.length>1?'s':'')+(f?', dont '+f+' à fort impact':''):'aucune annonce');
      return '<button type="button" role="tab" class="mt-cj-d'+(on?' on':'')+(d===auj?' auj':'')+(d<auj?' passe':'')+'" aria-selected="'+on+'" tabindex="'+(on?0:-1)+'" data-j="'+d+'" data-mf="cal-j-'+d+'" onclick="mtCalJour(this.dataset.j)" aria-label="'+esc(lbl)+'">'
        +'<small>'+MT_JOURS_C[mtWd(d)]+'</small><b>'+(+d.slice(8,10))+'</b><i class="mt-cj-p" aria-hidden="true">'+(f?new Array(Math.min(f,3)+1).join('<i></i>'):'')+'</i></button>';
    }).join('')+'</div>'
    +'<button type="button" class="mt-cj-fl" data-mf="cal-suiv" onclick="mtCalDecaler(1)" aria-label="Jour suivant"'+(i>=J.length-1?' disabled':'')+'>'+mtIco('droite')+'</button></div>';
  // Les rangées « Pays » et « Impact », toujours visibles.
  h+=mtCalFltHTML(D,F);
  // La liste du jour : heure (Paris), impact, pays, annonce et sa glose, réel / prévu / précédent.
  var ajd=sel===auj,passes=G.filter(function(e){return e.ts<=now&&e.impact!=='Holiday'&&!e.macro});
  var R={};passes.forEach(function(e){var r=mtResultat(e);if(r)R[e.id]=r});
  var reel=Object.keys(R).length>0||passes.some(function(e){return now-e.ts<30*60000&&(e.prevu||e.prec)});
  var proch=ajd?G.filter(function(e){return e.ts>now&&e.impact!=='Holiday'})[0]:null;
  var num=function(v,c){return '<em class="mt-cal-v'+(c?' '+c:'')+'">'+(v?esc(v):'')+'</em>'};
  var ligne=function(e){
    var fe=e.impact==='Holiday',passe=!fe&&e.ts<=now,r=R[e.id]||null,gl=mtGlose(e.titre),pr=proch&&e.ts===proch.ts,dd=e.ts-now,cpt=pr&&e===proch;
    var k=mtImpK(e),pn=mtPaysNom(e.pays),pd=MT_PAYS_DE[e.pays];
    return '<li class="'+mtImpact(e)+(passe?' passe':'')+(pr?' prochain':'')+(N&&N.ts===e.ts&&!fe?' cible':'')+(e.macro?' macro':'')+'">'
      +'<time>'+(fe?'<span class="mt-cal-fe">Férié</span>':mtHM(e.ts))+(cpt?'<small '+(dd<3600e3?'data-mt-chrono="'+e.ts+'">'+mtChrono(dd):'data-mt-dans="'+e.ts+'">'+mtDuree(dd))+'</small>':'')+'</time>'
      // L'impact en barres de niveau, puis le drapeau et le code du pays (son nom et sa monnaie dans la bulle) ; tous deux dits
      // au lecteur d'écran à la fin de l'annonce (.mt-sr). Un clic sur le drapeau ouvre l'annonce, comme le reste de la ligne.
      +'<span class="mt-cal-i" aria-hidden="true">'+mtImpGlyphe(k)+'</span>'
      +'<span class="mt-cal-d" aria-hidden="true" data-tip="'+esc(e.pays==='All'?'Monde · toutes les devises':pd?pd[1]+' · '+pd[2]:pn)+'" onclick="mtCalLigne(this)">'+mtCalMarque(e.pays)
        +'<code>'+esc(e.pays==='All'?'Monde':e.pays)+'</code></span>'
      // Un clic sur l'annonce l'explique (news.js) : ce que c'est, ce qu'elle fait d'habitude au Nasdaq, le chiffre une fois tombé.
      +(typeof mtNxCal==='function'?'<button type="button" class="mt-cal-t" data-id="'+esc(e.id)+'" data-mf="cal-t-'+esc(e.id)+'" aria-haspopup="dialog" onclick="mtNxCal(this.dataset.id)">':'<span class="mt-cal-t">')
        +'<b>'+esc(e.titre)+'</b>'+(gl?'<small>'+esc(gl)+'</small>':'')+'<span class="mt-sr"> · '+mtImpMot(k)+(pn?' · '+esc(pn):'')+'</span>'+(typeof mtNxCal==='function'?'</button>':'</span>')
      +(r?'<em class="mt-cal-r rl '+r.ecart+'" data-tip="'+({haut:'Au-dessus des attentes',bas:'En dessous des attentes',egal:'Conforme aux attentes'}[r.ecart]||'Publié')+'">'+esc(r.actuel)+'</em>'
        :num(passe&&ajd&&(e.prevu||e.prec)&&now-e.ts<30*60000?'…':'','rl'))
      +num(r&&r.prevu||e.prevu,'pv')+num(r&&r.prec||e.prec,'pr')+'</li>';
  };
  if(G.length){
    var lis=[],posee=!ajd;
    G.forEach(function(e){
      if(!posee&&e.impact!=='Holiday'&&e.ts>now){posee=true;lis.push(mtCalMaintenant(now))}
      lis.push(ligne(e));
    });
    if(!posee&&ajd)lis.push(mtCalMaintenant(now));
    h+='<div class="mt-cal'+(reel?' avec-reel':'')+'" data-carre><div class="mt-cal-th" aria-hidden="true"><span>Heure</span><span></span><span>Pays</span><span>Annonce</span><span class="rl">Réel</span><span class="pv">Prévu</span><span class="pr">Préc.</span></div>'
      +'<ul aria-label="'+esc('Annonces du '+jtxt(sel,{weekday:'long',day:'numeric',month:'long'}))+'" onscroll="mtCalDefile(this)">'+lis.join('')+'</ul></div>';
  }else{
    var cache=D.length-G.length,suite=J.slice(i+1).find(function(d){return deJour(d).some(function(e){return mtCalGarde(e,F)})});
    h+='<div class="mt-cal-vide"><b>'+(D.length?'Aucune annonce avec tes filtres ce jour-là':'Aucune annonce ce jour-là')+'</b>'
      +(cache?'<span>'+cache+' annonce'+(cache>1?'s':'')+' masquée'+(cache>1?'s':'')+' par tes filtres.</span>':'')
      +'<span class="mt-cal-va">'+(cache?'<button type="button" class="mt-lien" data-mf="cal-tout" onclick="mtCalTout()">Tout afficher</button>':'')
      +(suite?'<button type="button" class="mt-lien" data-mf="cal-va" onclick="mtCalJour(\''+suite+'\')">Voir '+esc(jtxt(suite,{weekday:'long',day:'numeric'}))+'</button>':'')+'</span></div>';
  }
  var macroSeule=G.some(function(e){return e.macro})||(!A.evts&&!A.faibles);
  h+='<p class="mt-src">'+(A.err&&!A.evts?'<span class="ambre">Le calendrier complet ne répond pas</span> : seules les grandes annonces américaines (CPI, PPI, NFP, Fed) sont connues, à leur heure habituelle.'
    :macroSeule&&G.length?'La semaine suivante arrive en fin de semaine : en attendant, les grandes annonces américaines du calendrier Minotor.'
    :'Calendrier Minotor'+(A.t?' · mis à jour à '+mtHM(A.t):'')+' · heures de Paris · le réel vient du fil Minotor')+'</p>';
  return h;
}
function mtCalMaintenant(now){return '<li class="mt-cal-now"><span><i aria-hidden="true"></i>Maintenant · '+mtHM(now)+'</span></li>'}
function mtCalJour(j){MT.cal.jour=j;mtRendreBloc('chrono')}
function mtCalDecaler(n){
  var J=MT.cal.J||[],i=J.indexOf(MT.cal.sel),k=Math.max(0,Math.min(J.length-1,i+n));
  if(!J[k]||k===i)return;
  MT.cal.jour=J[k];mtRendreBloc('chrono');
}
// Au clavier, dans les jours : ← → d'un jour à l'autre, Début / Fin = le premier / le dernier jour.
function mtCalClavier(e){
  var J=MT.cal.J||[],i=J.indexOf(MT.cal.sel),k=e.key==='ArrowLeft'?i-1:e.key==='ArrowRight'?i+1:e.key==='Home'?0:e.key==='End'?J.length-1:null;
  if(k==null)return;
  e.preventDefault();k=Math.max(0,Math.min(J.length-1,k));if(!J[k])return;
  MT.cal.jour=J[k];mtRendreBloc('chrono');
  var b=document.querySelector('#mt-b-chrono .mt-cj-d[data-j="'+J[k]+'"]');if(b)try{b.focus({preventScroll:true})}catch(_){}
}
// Un impact : chaque pastille s'ajoute ou se retire (la dernière reste : jamais une liste vide).
function mtCalImpact(k){
  var F=mtPref().cal,i=F.imp.indexOf(k);
  if(i>=0){if(F.imp.length>1)F.imp.splice(i,1)}else F.imp.push(k);
  F.imp=MT_IMPACTS.map(function(x){return x[0]}).filter(function(x){return F.imp.indexOf(x)>=0});
  mtGarder();mtRendreBloc('chrono');mtCalDit();
}
// Un pays : « Tous » les montre tous ; sinon chaque pastille s'ajoute ou se retire (la dernière retirée = tous).
function mtCalDevise(d){
  var F=mtPref().cal;
  if(d==='*')F.dev=null;
  else if(!F.dev)F.dev=[d];
  else{var i=F.dev.indexOf(d);if(i>=0)F.dev.splice(i,1);else F.dev.push(d);if(!F.dev.length)F.dev=null}
  if(F.dev)F.dev=MT_DEVISES.filter(function(x){return F.dev.indexOf(x)>=0});
  mtGarder();mtRendreBloc('chrono');mtCalDit();
}
function mtCalTout(){var P=mtPref();P.cal={dev:null,imp:MT_IMPACTS.map(function(x){return x[0]})};mtGarder();mtRendreBloc('chrono');mtCalDit()}
// Après un choix, le lecteur d'écran entend ce que montre le calendrier (#mt-vif-p, assistant.js).
function mtCalDit(){if(typeof mtVif==='function')mtVif('Calendrier : '+mtCalResume(mtPref().cal)+' · '+mtCalNb(MT.cal.n)+'.')}
// Au clavier, dans une rangée : ← → Début Fin passent d'un bouton à l'autre sans rien choisir (Espace ou Entrée choisit) ;
// le bouton atteint devient le seul arrêt de Tab de la rangée et se montre (hors du fondu du bord : scroll-padding).
function mtCalBarreTouche(e){
  var k=e.key;if(k!=='ArrowLeft'&&k!=='ArrowRight'&&k!=='Home'&&k!=='End')return;
  var L=[].slice.call(e.currentTarget.querySelectorAll('.mt-cal-chip')),i=L.indexOf(document.activeElement);if(i<0)return;
  e.preventDefault();
  var j=k==='ArrowRight'?Math.min(L.length-1,i+1):k==='ArrowLeft'?Math.max(0,i-1):k==='Home'?0:L.length-1;
  if(j===i)return;
  L.forEach(function(b,x){b.tabIndex=x===j?0:-1});
  try{L[j].focus({preventScroll:true})}catch(_){}
  mtCalRailMain(L[j].parentNode);
  try{L[j].scrollIntoView({block:'nearest',inline:'nearest'})}catch(_){}
}
/* Une rangée qui défile garde sa place d'un redessin à l'autre (MT.cal.cpx, le temps de la visite) ; ce qui dépasse
   à gauche ou à droite s'efface en fondu (d-g / d-d). Tant que sa place n'est pas posée (l'agenda pas encore là,
   mtCalRailsPoser), un défilement ne se garde pas : c'est celui de la place calculée ; un geste du trader la pose. */
function mtCalRail(r){var k=r.dataset.r;if(MT.cal.cpx[k]!=null)MT.cal.cpx[k]=r.scrollLeft;mtCalRailBords(r)}
// Le trader prend la rangée en main (le doigt, la souris, le clavier, une flèche de verre) : sa place est la sienne.
function mtCalRailMain(r){var k=r&&r.dataset.r;if(k&&MT.cal.cpx[k]==null)MT.cal.cpx[k]=r.scrollLeft}
// Une flèche de verre : la rangée avance des deux tiers de sa largeur (sans glisser en mouvement réduit).
function mtCalDefiler(s,d){
  var r=s.parentNode&&s.parentNode.querySelector('.mt-cal-rail');if(!r)return;
  mtCalRailMain(r);
  var calme=document.documentElement.classList.contains('v2-calme')||!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
  try{r.scrollBy({left:d*Math.max(80,Math.round(r.clientWidth*.66)),behavior:calme?'auto':'smooth'})}catch(_){r.scrollLeft+=d*Math.max(80,Math.round(r.clientWidth*.66))}
}
function mtCalRailBords(r){var max=r.scrollWidth-r.clientWidth;r.classList.toggle('d-g',max>1&&r.scrollLeft>1);r.classList.toggle('d-d',max>1&&r.scrollLeft<max-1)}
// Après un redessin (ou quand le bloc change de taille) : chaque rangée reprend sa place ; la première fois, le premier
// pays choisi se voit, entier et hors du fondu : la rangée va à la première place d'aimantation qui le montre (le début
// d'une pastille, scroll-snap : une place entre deux, l'aimantation la ramènerait en arrière, sous le fondu). Cette place
// n'est gardée qu'une fois l'agenda arrivé (ou en échec) : avant, les pastilles n'ont pas encore leurs nombres et
// s'élargiront — elle se recalcule à chaque passage. Une rangée cachée (un bloc trop bas) ou pas encore à sa largeur (la
// salle qui se monte) attend le prochain passage (le ResizeObserver du bloc, mtCalPlacer).
function mtCalRailsPoser(el){
  if(!el)return;
  [].forEach.call(el.querySelectorAll('.mt-cal-rail'),function(r){
    if(r.clientWidth<120)return;
    var k=r.dataset.r,max=Math.max(0,r.scrollWidth-r.clientWidth),x=MT.cal.cpx[k];
    if(x==null){
      // o : l'origine de la rangée défilante à l'écran ; 22 = son scroll-padding, 24 = la largeur du fondu et un peu d'air.
      var on=r.querySelector('.mt-cal-chip.on'),o=r.getBoundingClientRect().left-r.scrollLeft,bes=on?on.getBoundingClientRect().right-o+24-r.clientWidth:0;
      x=0;
      if(bes>0){x=max;[].some.call(r.querySelectorAll('.mt-cal-chip'),function(c){var s=Math.round(c.getBoundingClientRect().left-o-22);if(s>=bes){x=Math.min(max,s);return true}})}
      if(MT.agenda.evts||MT.agenda.err)MT.cal.cpx[k]=x;
    }
    x=Math.max(0,Math.min(max,x));
    if(Math.abs(r.scrollLeft-x)>=1)r.scrollLeft=x;
    mtCalRailBords(r);
  });
}
// Le drapeau d'une ligne a sa bulle (le pays et sa monnaie) ; un clic dessus ouvre l'annonce, comme le reste de la ligne.
function mtCalLigne(s){var b=s.parentNode&&s.parentNode.querySelector('button.mt-cal-t');if(b){try{b.focus({preventScroll:true})}catch(_){}b.click()}}

/* ══════════ Tes comptes en séance ══════════ */
function mtCompte(n){var A=(getUserData()||{}).accounts||{};return A[n]||null}
function mtPhase(a){return (a.phase||'challenge')==='funded'?(typeof estLive==='function'&&estLive(a)?'live':'funded'):'challenge'}
var MT_PH={challenge:'Challenge',funded:'Financé',live:'Live',demo:'Démo'};
/* Un compte démo (outils/demo/) : en séance comme les autres — les règles de la firme qu'il suit (flat, news) valent pour lui —,
   mais rangé à part, après les comptes réels, dans son groupe « Démo » ; jamais dans le groupe d'une vraie prop firm. */
function mtDemo(a){return typeof estDemo==='function'&&estDemo(a)}
function mtSect(a){return mtDemo(a)?'demo':mtPhase(a)}
function mtDemoPil(){return typeof jdDemoPil==='function'?jdDemoPil():''}
function mtActifs(){
  var A=(getUserData()||{}).accounts||{},rang={challenge:0,funded:1,live:2,demo:3};
  return Object.keys(A).filter(function(n){return (A[n].state||'active')==='active'}).sort(function(x,y){
    return (rang[mtSect(A[x])]-rang[mtSect(A[y])])||String(nomDe(x)).localeCompare(String(nomDe(y)),'fr',{numeric:true});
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
  // La nuit : la formule garde-t-elle la position (le swing du comparateur, cpfSwingCompte) ?
  var sw=null;try{sw=typeof cpfSwingCompte==='function'?cpfSwingCompte(F,P,a):(P&&P.swing&&P.swing.nuit?P.swing:null)}catch(_){sw=null}
  return {F:F,P:P,T:T,news:news,sw:sw};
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
function mtFlat(F,now,sw){
  // Une formule qui garde la nuit (sw : le swing du comparateur, mtRegles(a).sw) : pas d'heure de flat ; la nuit sans le
  // week-end, le vendredi seulement.
  sw=sw&&sw.nuit?sw:null;
  if(sw&&sw.weekend)return null;
  var m=/^(\d{1,2})\s*h\s*(\d{2})?/.exec(String(F&&F.flat||''));if(!m)return null;
  var paris=(+m[1])*60+(+m[2]||0),ny=(paris-360+1440)%1440;
  var p=mtParts(now,'America/New_York'),iso=p.iso,cur=p.h*60+p.mi;
  // Après la reprise de 18 h, la séance en cours est celle du lendemain.
  if(cur>=1080&&ny<1080)iso=mtIsoPlus(iso,1);
  var w=mtWd(iso);if(w===6)iso=mtIsoPlus(iso,2);else if(w===0)iso=mtIsoPlus(iso,1);
  if(sw&&mtWd(iso)!==5)return null;
  return mtNyMs(iso,ny);
}
/* Un compte en séance : ce qui sert quand on trade (heure de flat, drawdown restant, perte max du jour, taille, news,
   règle de scalping) et la firme qui le regroupe (fk : la fiche du comparateur, sinon le nom saisi). */
function mtInfo(n,now){
  var a=mtCompte(n);if(!a)return null;
  var R=mtRegles(a),ph=mtPhase(a),F=R.F,fl=F?mtFlat(F,now,R.sw):null,E=null,sw=R.sw&&R.sw.nuit?R.sw:null;
  try{E=typeof ddEtat==='function'?ddEtat(a,a.phase==='funded'?'funded':'challenge'):null}catch(_){E=null}
  var dll=Number(a.dailyLoss)>0?Number(a.dailyLoss):mtMontant(R.T&&R.T.dll),taille=R.T&&R.T.sizing&&!/^non$/i.test(R.T.sizing)&&!/^oui\s*\(scaling/i.test(R.T.sizing)?R.T.sizing:(Number(a.clipSize)>0?a.clipSize+' contrat'+(a.clipSize>1?'s':''):'');
  var pf=String(a.propFirm||'').trim(),fk=F&&F.id?'f:'+F.id:'n:'+pf.toLowerCase(),dm=mtDemo(a);
  // fk : la firme (ses logos) ; gk : le groupe — un compte démo n'entre jamais dans celui d'une vraie prop firm.
  return {n:n,a:a,R:R,ph:ph,F:F,fl:fl,sw:sw,E:E,dll:dll,tl:mtTaille(taille),nw:mtNewsDe(a),scal:F&&F.scalping&&!/^tout type/i.test(F.scalping)?F.scalping:'',
    ddPct:E&&E.base>0?Math.max(0,Math.min(100,E.room/E.base*100)):null,fk:fk,gk:dm?'demo':fk,demo:dm,fnom:F&&F.nom?F.nom:dm&&(!pf||pf==='—')?'Compte libre':(pf||'Autre prop firm')};
}
/* Les groupes de comptes (Tes comptes, Ta discipline) : les groupes linkés d'abord (data.liens), puis les autres
   comptes réunis par prop firm ; un compte seul de sa firme reste à part (seuls). L'ordre suit celui des comptes en séance. */
function mtGroupes(S,now){
  var d=getUserData()||{},L=[],I={},pris={},G=[],rang={};
  S.forEach(function(n,i){rang[n]=i;var x=mtInfo(n,now);if(x)I[n]=x});
  // Les groupes linkés, chacun dans son monde : un groupe qui mêlerait comptes réels et comptes démo se scinde (outils/demo/).
  if(typeof dmopLiens==='function')L=dmopLiens(function(n){return !!I[n]},d).map(function(g){return {id:g.id,nom:g.l.nom,comptes:g.m,demo:g.demo}});
  else try{L=typeof lkListe==='function'?lkListe(d):[]}catch(_){L=[]}
  L.forEach(function(l){
    var c=(l.comptes||[]).filter(function(n){return !!I[n]}).sort(function(a,b){return rang[a]-rang[b]});if(!c.length)return;
    c.forEach(function(n){pris[n]=1});G.push({cle:'lk:'+l.id,type:'lien',nom:String(l.nom||'Groupe linké'),demo:!!l.demo,I:c.map(function(n){return I[n]})});
  });
  // Puis par firme ; les comptes démo ensemble, dans le groupe « Comptes démo » (gk), jamais dans celui de leur firme.
  var F={},ordre=[],seuls=[];
  S.forEach(function(n){var x=I[n];if(!x||pris[n])return;var k=x.gk||x.fk;
    if(!F[k]){F[k]=k==='demo'?{cle:k,type:'demo',nom:'Comptes démo',demo:true,I:[]}:{cle:k,type:'firme',nom:x.fnom,I:[]};ordre.push(k)}F[k].I.push(x)});
  // (le groupe « Comptes démo » reste un groupe, même d'un seul compte : les comptes démo ne vont jamais « à part » avec les réels)
  ordre.forEach(function(k){if(F[k].I.length>1||k==='demo')G.push(F[k]);else seuls.push(F[k].I[0])});
  G.sort(function(a,b){return ((a.demo?1:0)-(b.demo?1:0))||(a.type===b.type?0:a.type==='lien'?-1:1)||rang[a.I[0].n]-rang[b.I[0].n]});
  return {G:G,seuls:seuls,I:I};
}
/* Les menus déroulants (accordéons maison : un bouton aria-expanded qui commande sa région, Entrée / Espace au clavier).
   Ouvert ou fermé : réglage gardé (pref.ouv) ; sans réglage, ouverts quand il y en a deux au plus dans le bloc. */
var MT_GR_BLOC={c:'comptes',d:'discipline'};
function mtOuvert(b,cle,n){var v=mtPref().ouv[b+'|'+cle];return typeof v==='boolean'?v:n<=2}
function mtGroupeEtat(bt,on){
  bt.setAttribute('aria-expanded',on?'true':'false');
  var c=document.getElementById(bt.getAttribute('aria-controls'));if(c)c.hidden=!on;
  var s=bt.closest('.mt-gr');if(s)s.classList.toggle('ouvert',on);
}
function mtGroupe(b,cle){
  var blc=document.getElementById('mt-c-'+MT_GR_BLOC[b]);if(!blc)return;
  var bt=[].find.call(blc.querySelectorAll('.mt-gr-h'),function(x){return x.getAttribute('data-g')===cle});if(!bt)return;
  var on=bt.getAttribute('aria-expanded')!=='true';
  mtPref().ouv[b+'|'+cle]=on;mtGarder();mtGroupeEtat(bt,on);
  var t=blc.querySelector('.mt-gr-tout');if(t){var o=mtGrOuverts(blc);t.outerHTML=mtGroupesToutHTML(b,o)}
  mtSuivre(MT_GR_BLOC[b]);
}
function mtGrOuverts(blc){return [].some.call(blc.querySelectorAll('.mt-gr-h'),function(x){return x.getAttribute('aria-expanded')==='true'})}
function mtGroupesTous(b,on){
  var blc=document.getElementById('mt-c-'+MT_GR_BLOC[b]);if(!blc)return;var P=mtPref();
  [].forEach.call(blc.querySelectorAll('.mt-gr-h'),function(bt){P.ouv[b+'|'+bt.getAttribute('data-g')]=on});
  mtGarder();mtRendreBloc(MT_GR_BLOC[b]);
}
// « Tout déplier » quand tout est replié, sinon « Tout replier ».
function mtGroupesToutHTML(b,ouv){
  return '<button type="button" class="mt-lien mt-gr-tout" data-mf="gr-tout-'+b+'" onclick="mtGroupesTous(\''+b+'\','+!ouv+')">'+mtIco(ouv?'haut':'bas')+'<span>'+(ouv?'Tout replier':'Tout déplier')+'</span></button>';
}
// Les logos d'un groupe (une fois par firme, trois au plus), empilés.
function mtLogos(I){
  var vus={},L=[];I.forEach(function(x){var p=String(x.a.propFirm||'');if(vus[x.fk])return;vus[x.fk]=1;L.push(fLogo(p,'mt-lg')||'<i>'+esc(p.slice(0,2)||'?')+'</i>')});
  return '<span class="mt-gr-lg" aria-hidden="true">'+L.slice(0,3).map(function(l){return '<span>'+l+'</span>'}).join('')+'</span>';
}
function mtPhases(I){var P={};I.forEach(function(x){P[x.demo?'demo':x.ph]=1});return Object.keys(P).map(function(p){return MT_PH[p]}).join(', ')}
// La petite ligne d'un groupe : « 2 comptes · Challenge » ; celle d'un groupe de comptes démo ne redit pas « Démo » : sa pastille
// le dit, devant (outils/demo/).
function mtGrSous(g){return g.I.length+' compte'+(g.I.length>1?'s':'')+(g.demo?'':' · '+esc(mtPhases(g.I)))}
// Un menu déroulant : l'en-tête (logos, nom, ce qui le résume, chevron), puis sa région.
function mtGroupeHTML(b,g,ouvert,id,resume,sous,corps){
  return '<section class="mt-gr'+(ouvert?' ouvert':'')+' '+g.type+'">'
    +'<button type="button" class="mt-gr-h" id="'+id+'-h" aria-expanded="'+ouvert+'" aria-controls="'+id+'" data-g="'+esc(g.cle)+'" data-mf="g-'+b+'-'+esc(g.cle)+'" onclick="mtGroupe(\''+b+'\',this.dataset.g)">'
      +mtLogos(g.I)
      +'<span class="mt-gr-n"><b>'+(g.type==='lien'?'<span class="mt-gr-ln" aria-label="Comptes linkés">'+mtIco('chaine')+'</span>':'')+'<span>'+esc(g.nom)+'</span></b>'+(g.demo?'<small class="mt-gr-dm">'+mtDemoPil()+'<span>'+sous+'</span></small>':'<small>'+sous+'</small>')+'</span>'
      +resume
      +'<span class="mt-gr-ch" aria-hidden="true">'+mtIco('bas')+'</span>'
    +'</button>'
    +'<div class="mt-gr-c" id="'+id+'" role="region" aria-labelledby="'+id+'-h"'+(ouvert?'':' hidden')+'>'+corps+'</div></section>';
}
function mtFlatCls(fl,now){return fl==null?'':fl-now<0?'passe':fl-now<5*60000?'rouge':fl-now<15*60000?'ambre':''}
function mtNewsVal(nw){return nw?(nw.interdit?(nw.min?'±'+nw.min+' min':'Interdites'):'Autorisées'):'—'}
/* Le résumé d'un groupe, ce qui sert quand on trade : le drawdown le plus court, le flat le plus proche, la règle news
   la plus stricte, la perte max du jour la plus basse et la taille. */
function mtResumeG(I,now){
  var dd=null;I.forEach(function(x){if(x.ddPct!=null&&(!dd||x.ddPct<dd.ddPct))dd=x});
  var fl=I.filter(function(x){return x.fl!=null&&x.fl>now}).sort(function(a,b){return a.fl-b.fl})[0]||null;
  var nwI=I.filter(function(x){return x.nw&&x.nw.interdit}),mn=Math.max.apply(null,nwI.map(function(x){return x.nw.min||0}).concat([0]));
  var nw=nwI.length?(mn?'±'+mn+' min':'Interdites'):I.some(function(x){return x.nw})?'Autorisées':'—',nwc=nwI.length?'ambre':I.some(function(x){return x.nw})?'vert':'';
  var dl=I.map(function(x){return x.dll}).filter(function(v){return v>0}),tl=I.map(function(x){return x.tl.b}).filter(Boolean).filter(function(v,i,t){return t.indexOf(v)===i});
  var plus=I.length>1,k=function(cls,lb,v,tip,ex){return '<span class="mt-gr-k'+(cls?' '+cls:'')+'"'+(tip?' data-tip="'+esc(tip)+'"':'')+'><em>'+lb+'</em><b>'+v+'</b>'+(ex||'')+'</span>'};
  return '<span class="mt-gr-s">'
    +(dd?k('dd '+(dd.ddPct<25?'rouge':dd.ddPct<50?'ambre':''),'Drawdown',mtUsd(dd.E.room),(plus?'Le plus court : '+nomDe(dd.n)+' · ':'')+Math.round(dd.ddPct)+' % restant','<i style="--w:'+dd.ddPct.toFixed(1)+'%"></i>')
      :k('','Drawdown','<span class="gris">—</span>','Drawdown non renseigné'))
    +(fl?k(mtFlatCls(fl.fl,now),'Flat',mtHM(fl.fl)+'<small data-mt-dans="'+fl.fl+'">'+mtDuree(fl.fl-now)+'</small>',plus?'Le plus proche : '+nomDe(fl.n):'Heure de flat de la firme')
      :k('','Flat','<span class="gris">—</span>','Heure de flat non renseignée'))
    +k('news '+nwc,'News',nw,plus&&nwI.length?'La règle la plus stricte du groupe':'')
    +k('','Perte max',dl.length?mtUsd(Math.min.apply(null,dl)):'Aucune',plus&&dl.length>1?'La plus basse du groupe':'')
    +k('','Taille',tl.length===1?esc(tl[0]):tl.length?'Selon le compte':'—',tl.length>1?tl.join(' · '):'')
  +'</span>';
}
// Une ligne de compte, compacte : nom, phase et firme, heure de flat ; puis drawdown, perte max du jour, taille et news.
function mtCompteHTML(x,now,PL,logo,sansFirme){
  var n=x.n,a=x.a,ph=x.ph,F=x.F,fl=x.fl,E=x.E,nw=x.nw,tl=x.tl,dll=x.dll,ddPct=x.ddPct;
  return '<article class="mt-cpt '+ph+(x.demo?' demo':'')+'">'
    +'<header>'+(logo?'<span class="mt-cpt-lg">'+(fLogo(a.propFirm||'','mt-lg')||'<i>'+esc(String(nomDe(n)).slice(0,2))+'</i>')+'</span>':'')
      +'<div class="mt-cpt-n"><b>'+esc(nomDe(n))+'</b><small>'+(x.demo?mtDemoPil()+(F&&!sansFirme?'<span>'+esc(F.nom)+'</span>':'')
        :'<i class="mt-ph '+ph+'"></i><span>'+MT_PH[ph]+(F&&!sansFirme?' · '+esc(F.nom):'')+'</span>')+'</small></div>'
      +(fl!=null?'<span class="mt-flat '+mtFlatCls(fl,now)+'" data-tip="'+(x.sw?'Le vendredi : sa formule garde la nuit, jamais le week-end':'Heure à laquelle la firme veut que tu sois flat')+'">'+mtIco('horloge')+'<span>Flat '+mtHM(fl)+'</span>'+(fl>now?'<em data-mt-dans="'+fl+'">'+mtDuree(fl-now)+'</em>':'<em>passée</em>')+'</span>'
        :x.sw?'<span class="mt-flat sw" data-tip="'+esc('Sa formule garde la nuit'+(x.sw.weekend?' et le week-end':'')+(x.sw.limite?' · '+x.sw.limite:''))+'">'+mtIco('lune')+'<span>'+(x.sw.weekend?'Nuit et week-end':'Garde la nuit')+'</span></span>':'')
    +'</header>'
    +'<div class="mt-cpt-g">'
      +(E?'<div class="mt-kv dd '+(ddPct<25?'rouge':ddPct<50?'ambre':'')+'" data-tip="'+esc('Restant sur '+mtUsd(E.base)+' · '+({eod:'EOD',trailing:'trailing : la dernière valeur saisie après une séance',solde:'sur le solde : ton plus haut solde clôturé moins la base',statique:'statique'}[E.type]||''))+'"><em>Drawdown</em><b>'+mtUsd(E.room)+'</b><i style="--w:'+(ddPct||0).toFixed(1)+'%"></i></div>'
        :'<div class="mt-kv" data-tip="Drawdown non renseigné"><em>Drawdown</em><b class="gris">—</b></div>')
      +'<div class="mt-kv" data-tip="'+esc(dll?'Perte max du jour'+(E&&E.jourPL?' · P&L saisi aujourd’hui : '+mtUsd(E.jourPL):' : le stop de la journée'):'Pas de perte max du jour chez la firme')+'"><em>Perte max</em><b>'+(dll?mtUsd(dll):'Aucune')+'</b></div>'
      +'<div class="mt-kv"'+(tl.b?' data-tip="'+esc(tl.s)+'"':'')+'><em>Taille max</em><b>'+(tl.b?esc(tl.b):'—')+'</b></div>'
      +'<div class="mt-kv news '+(nw&&nw.interdit?'ambre':nw?'vert':'')+'" data-tip="'+esc(nw?mtNewsPrecision(nw):'Règle non renseignée')+'"><em>News</em><b>'+mtNewsVal(nw)+'</b></div>'
    +'</div>'
    +(x.scal?'<p class="mt-cpt-r">'+mtIco('alerte')+'<span>'+esc(x.scal)+'</span></p>':'')
    +(PL?mtPlanCompteHTML(n,PL):'')
  +'</article>';
}
function mtB_comptes(el,x){
  var A=mtActifs(),S=mtSel(),now=Date.now(),N=mtProchaine(now);
  if(x)x.innerHTML=A.length?'<button type="button" class="mt-pil bt mt-lien'+(MT.choix?' on':'')+'" aria-expanded="'+MT.choix+'" onclick="mtChoisir()">'+(MT.choix?mtIco('x')+'<span>Fermer</span>':mtIco('reglage')+'<span>Choisir · <b>'+S.length+'</b>/'+A.length+'</span>')+'</button>':'';
  if(!A.length){el.innerHTML=mtVide('Aucun compte actif','Ajoute tes comptes pour suivre leurs règles pendant la séance.');return}
  var h='';
  if(MT.choix){
    h+='<div class="mt-choix"><div class="mt-choix-t"><span>Les comptes que tu trades aujourd’hui</span><span><button type="button" class="mt-lien" onclick="mtTous(true)">Tous</button><button type="button" class="mt-lien" onclick="mtTous(false)">Aucun</button></span></div>'
      +'<div class="mt-choix-l">'+A.map(function(n){var a=mtCompte(n),on=S.indexOf(n)>=0;
        return '<button type="button" class="mt-chip'+(on?' on':'')+'" aria-pressed="'+on+'" data-n="'+esc(n)+'" onclick="mtBascule(this.dataset.n)"><i class="mt-ph '+mtSect(a)+'"></i>'+(fLogo(a.propFirm||'','mt-lg')||'')+esc(nomDe(n))+(mtDemo(a)?mtDemoPil():'')+'</button>'}).join('')+'</div></div>';
  }
  if(!S.length){el.innerHTML=h+mtVide('Aucun compte choisi','Choisis les comptes que tu trades aujourd’hui.');return}
  var PL=typeof mtPlan==='function'?mtPlan():null;   // le plan du jour (l'équation posée), lu une fois
  // et ce que tes trades du jour en disent, pour l'instant (eqPlanReel de l'équation), lu une fois aussi
  if(PL&&PL.etat==='posee'&&typeof eqPlanReel==='function'){try{PL.reel=eqPlanReel(PL.k)}catch(_){PL.reel=null}}
  var GR=mtGroupes(S,now),I=Object.keys(GR.I).map(function(n){return GR.I[n]});
  // En tête, deux lignes : le flat le plus proche et les comptes à mettre à plat pour la prochaine annonce.
  var proch=I.filter(function(r){return r.fl!=null&&r.fl>now}).sort(function(a,b){return a.fl-b.fl})[0];
  var zone=N&&N.phase!=='tombe'&&N.ts-now<12*3600e3?I.filter(function(r){return r.nw&&r.nw.interdit}).length:0;
  h+='<div class="mt-cpt-tete">'
    +(proch?'<p class="mt-ln">'+mtIco('horloge')+'<span>Premier flat <b>'+mtHM(proch.fl)+'</b>'+(S.length>1?' · '+esc(String(nomDe(proch.n))):'')+'</span><em data-mt-dans="'+proch.fl+'">'+mtDuree(proch.fl-now)+'</em></p>':'')
    +(zone?'<p class="mt-ln ambre">'+mtIco('alerte')+'<span><b>'+zone+' compte'+(zone>1?'s':'')+'</b> à mettre à plat pour '+esc(mtNomCourt(N.evts[0]))+'</span><em>'+mtHM(N.ts)+'</em></p>':'')
  +'</div>';
  // Un menu déroulant par groupe linké, puis par firme ; les comptes seuls de leur firme à part.
  var nG=GR.G.length,ouv=GR.G.map(function(g){return mtOuvert('c',g.cle,nG)});
  // La liste des comptes, à part : dans un bloc posé à la main, elle défile seule sous les lignes du haut (premier flat,
  // comptes à mettre à plat), qui restent en vue.
  h+='<div class="mt-cpt-l">';
  if(nG)h+='<div class="mt-gr-a"><span>'+nG+' groupe'+(nG>1?'s':'')+(GR.seuls.length?' · '+GR.seuls.length+' compte'+(GR.seuls.length>1?'s':'')+' à part':'')+'</span>'
    +mtGroupesToutHTML('c',ouv.some(Boolean))+'</div>';
  var grH=function(g,i){
    var melange=g.I.some(function(z){return z.fk!==g.I[0].fk});
    return mtGroupeHTML('c',g,ouv[i],'mt-gc-'+i,mtResumeG(g.I,now),mtGrSous(g)+(g.type==='lien'&&!melange?' · '+esc(g.I[0].fnom):''),
      '<div class="mt-cpts">'+g.I.map(function(r){return mtCompteHTML(r,now,PL,melange,!melange)}).join('')+'</div>');
  };
  h+='<div class="mt-grs">'+GR.G.map(function(g,i){return g.demo?'':grH(g,i)}).join('')+'</div>';
  if(GR.seuls.length)h+=(nG?'<div class="mt-st">À part<em>'+GR.seuls.length+' compte'+(GR.seuls.length>1?'s':'')+'</em></div>':'')+'<div class="mt-cpts seuls">'+GR.seuls.map(function(r){return mtCompteHTML(r,now,PL,true)}).join('')+'</div>';
  // Les comptes démo, après tout le réel : leurs groupes (outils/demo/).
  var nD=GR.G.filter(function(g){return g.demo}).reduce(function(x,g){return x+g.I.length},0);
  if(nD)h+='<div class="mt-st mt-st-dm">Démo<em>'+nD+' compte'+(nD>1?'s':'')+' démo</em></div><div class="mt-grs mt-grs-dm">'+GR.G.map(function(g,i){return g.demo?grH(g,i):''}).join('')+'</div>';
  h+='</div>';
  el.innerHTML=h;
}
/* ══════════ Ta discipline ══════════ */
var MT_HM_RE=/^Trader uniquement de (\d{2}:\d{2}) à (\d{2}:\d{2})$/;
function mtMin(hm){var p=String(hm).split(':');return (+p[0])*60+(+p[1]||0)}
// Cocher une règle (ou la même règle sur tous les comptes d'un groupe : toutes cochées → toutes décochées, sinon toutes cochées).
function mtCocher(key){
  var keys=Array.isArray(key)?key:[key],k=todayISO(),d=riskDay(k);d.checks=d.checks||{};
  var toutes=keys.every(function(c){return d.checks[c]});
  keys.forEach(function(c){if(toutes)delete d.checks[c];else d.checks[c]=true});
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
// La discipline maintenant (bloc et briefing) : règles du jour, cochées, tes fenêtres, celle où tu es, la suivante.
function mtDscEtat(){
  if(typeof riskItems!=='function')return null;
  var k=todayISO(),it=riskItems(k),R=riskData(),d=R.days[k]||{},ch=d.checks||{},S=mtSel();
  var p=mtParts(Date.now(),'Europe/Paris'),mn=p.h*60+p.mi,Fw=mtFenetres(it,S);
  return {it:it,ch:ch,S:S,p:p,mn:mn,Fw:Fw,done:it.filter(function(i){return ch[i.key]}).length,tot:it.length,
    dans:Fw.find(function(f){return mtDans(f,mn)}),suiv:Fw.filter(function(f){return f.de>mn}).sort(function(a,b){return a.de-b.de})[0]};
}
function mtB_discipline(el,x){
  var DS=mtDscEtat();
  if(!DS){if(x)x.innerHTML='';el.innerHTML=mtVide('La Discipline n’est pas chargée');return}
  var it=DS.it,ch=DS.ch,S=DS.S,p=DS.p,mn=DS.mn,done=DS.done,tot=DS.tot,pct=tot?Math.round(done/tot*100):0,Fw=DS.Fw,dans=DS.dans,suiv=DS.suiv;
  if(x)x.innerHTML=tot?'<span class="mt-pil mt-dsc-sc'+(done===tot?' plein':'')+'" data-tip="Tes règles cochées aujourd’hui"><span><b>'+done+'</b>/'+tot+'</span></span>':'';
  var h='';
  // La frise des sessions, en heure de Paris : les sessions en gris, tes fenêtres dans la couleur du bloc.
  var auj=mtParts(Date.now(),'America/New_York').iso,o=mtParts(mtNyMs(auj,570),'Europe/Paris'),c=mtParts(mtNyMs(auj,960),'Europe/Paris');
  var usD=o.h*60+o.mi,usA=c.h*60+c.mi,hm=function(q){return mtDeux(q.h)+':'+mtDeux(q.mi)};
  var seg=function(de,a,cls,lbl){return '<i class="'+cls+'" style="left:'+(de/14.4).toFixed(2)+'%;width:'+((a-de)/14.4).toFixed(2)+'%" data-tip="'+lbl+'"></i>'};
  var etat=!Fw.length?'<span class="gris">Aucun horaire fixé pour aujourd’hui</span>'
    :dans?'<span class="vert">'+mtIco('ok')+'Dans ta fenêtre '+dans.txt+'</span>'
    :'<span class="ambre">'+mtIco('alerte')+'Hors de tes horaires'+(suiv?' · prochaine fenêtre à '+suiv.txt.slice(0,5):' · plus de fenêtre aujourd’hui')+'</span>';
  h+='<div class="mt-ses">'
    +'<div class="mt-ses-l">'+seg(0,540,'asie','Session asiatique · 00:00 → 09:00')+seg(540,usD,'europe','Session européenne · 09:00 → '+hm(o))+seg(usD,usA,'us','Session US · '+hm(o)+' → '+hm(c))
      +Fw.map(function(f){return f.a>f.de?seg(f.de,f.a,'moi','Ta fenêtre · '+f.txt):seg(f.de,1440,'moi','Ta fenêtre · '+f.txt)+seg(0,f.a,'moi','Ta fenêtre · '+f.txt)}).join('')
      +'<b class="mt-ses-now" style="left:'+(mn/14.4).toFixed(2)+'%"><em>'+mtDeux(p.h)+':'+mtDeux(p.mi)+'</em></b></div>'
    +'<div class="mt-ses-e"><span style="left:0">Asie</span><span style="left:37.5%">Europe 09:00</span><span style="left:'+(usD/14.4).toFixed(2)+'%">US '+hm(o)+'</span></div>'
    +'<div class="mt-ses-s">'+etat+'</div>'
  +'</div>';
  if(!tot){
    h+=mtVide('Pas encore de règles pour aujourd’hui','Pose tes règles dans la Discipline : elles s’afficheront ici pendant la séance.')
      +'<div class="mt-dsc-a"><button type="button" class="mt-bt or" onclick="mtVersDiscipline()">'+mtIco('bouclier')+'Poser mes règles</button></div>';
    el.innerHTML=h;return;
  }
  // Pour tous les comptes ; puis un menu déroulant par groupe de comptes (groupes linkés, puis par firme), où la même
  // règle des comptes du groupe ne fait qu'une ligne (« ×3 ») ; les comptes seuls de leur firme à part.
  var gen=it.filter(function(i){return !i.compte}),par={};
  it.forEach(function(i){if(i.compte)(par[i.compte]=par[i.compte]||[]).push(i)});
  var tagDe=function(i){
    if(i.group!=='Horaires'&&!MT_HM_RE.test(String(i.label||'').trim()))return '';
    var f=mtFenetres([i],i.compte?[i.compte]:[]),ok=f.some(function(w){return mtDans(w,mn)});
    return f.length?'<em class="mt-dsc-tag '+(ok?'vert':'ambre')+'">'+(ok?'maintenant : dans la fenêtre':'maintenant : hors fenêtre')+'</em>':'';
  };
  // Une règle à cocher ; m = la même règle sur plusieurs comptes (keys, noms) : cochée si toutes le sont, « mixed » si une partie.
  var item=function(i,m){
    var keys=m?m.keys:[i.key],nb=keys.filter(function(k){return ch[k]}).length,on=nb===keys.length,mix=nb>0&&!on;
    return '<button type="button" class="mt-it'+(on?' on':mix?' mix':'')+'" role="checkbox" aria-checked="'+(on?'true':mix?'mixed':'false')+'" data-k="'+esc(keys.length>1?JSON.stringify(keys):keys[0])+'" data-mf="dsc-'+esc(keys.join('|'))+'"'
      +' onclick="mtCocher('+(keys.length>1?'JSON.parse(this.dataset.k)':'this.dataset.k')+')">'
      +'<span class="mt-ck">'+mtIco(mix?'moins':'ok')+'</span><span class="mt-it-t"><b>'+esc(i.label)+'</b>'+(i.desc?'<small>'+esc(i.desc)+'</small>':'')+tagDe(i)
        // ce que disent tes trades du jour (outils/discipline/verif.js) : la règle se coche seule, en direct
        +(typeof dsvMtTag==='function'?dsvMtTag(keys):'')+'</span>'
      +(keys.length>1?'<em class="mt-it-x" data-tip="'+esc(mtNoms(m.noms,6)+(mix?' · '+nb+' sur '+keys.length+' cochés':''))+'">×'+keys.length+'</em>':'')+'</button>';
  };
  var grp=function(t,L,lg){var ok=L.filter(function(i){return ch[i.key]}).length;
    return '<div class="mt-dsc-g"><div class="mt-st mt-dsc-gt">'+(lg||'')+'<span>'+t+'</span><em class="mt-dsc-n'+(ok===L.length?' vert':'')+'">'+ok+'/'+L.length+'</em></div>'+L.map(function(i){return item(i)}).join('')+'</div>'};
  h+='<div class="mt-dsc-an"><div class="mt-an'+(done===tot?' plein':'')+'" style="--p:'+pct+'" role="img" aria-label="'+pct+' % de tes règles cochées"><b>'+pct+'<i>%</i></b></div>'
    +'<div><b>'+(done===tot?'Tout est tenu pour l’instant':'Tes engagements du jour')+'</b><span>'+done+' sur '+tot+' cochés · ils rejoignent ton bilan du soir</span></div></div>';
  // Les règles à cocher, à part : dans un bloc large, elles passent à droite de la frise ; dans un bloc posé à la main,
  // elles défilent seules (la frise et l'anneau restent en vue).
  h='<div class="mt-dsc-v">'+h+'</div><div class="mt-dsc-l">';
  if(gen.length)h+=grp('Pour tous les comptes',gen);
  var autres=0,avec=[];
  Object.keys(par).forEach(function(n){if(S.indexOf(n)<0)autres+=par[n].length});
  S.forEach(function(n){if(par[n])avec.push(n)});
  var GR=mtGroupes(avec,Date.now()),nG=GR.G.length,ouv=GR.G.map(function(g){return mtOuvert('d',g.cle,nG)});
  if(nG)h+='<div class="mt-gr-a"><span>Par groupe de comptes</span>'+mtGroupesToutHTML('d',ouv.some(Boolean))+'</div>';
  var dg=function(g,gi){
    var M=[],ix={};
    g.I.forEach(function(x){(par[x.n]||[]).forEach(function(i){
      var c=i.group+'\u0001'+i.label+'\u0001'+(i.desc||'');
      if(!ix[c]){ix[c]={i:i,keys:[],noms:[]};M.push(ix[c])}
      ix[c].keys.push(i.key);ix[c].noms.push(i.compte);
    })});
    var ok=M.filter(function(m){return m.keys.every(function(k){return ch[k]})}).length,pc=M.length?Math.round(ok/M.length*100):0;
    var res='<span class="mt-gr-s dsc"><span class="mt-dsc-sc2'+(ok===M.length?' plein':'')+'"><span><b>'+ok+'</b>/'+M.length+'</span><i style="--w:'+pc+'%"></i></span></span>';
    return mtGroupeHTML('d',g,ouv[gi],'mt-gd-'+gi,res,mtGrSous(g),
      '<div class="mt-dsc-gl">'+M.map(function(m){return item(m.i,m)}).join('')+'</div>');
  };
  h+=GR.G.map(function(g,gi){return g.demo?'':dg(g,gi)}).join('');
  GR.seuls.forEach(function(x){h+=grp(esc(nomDe(x.n))+(x.demo?mtDemoPil():''),par[x.n],fLogo(x.a.propFirm||'','mt-lg'))});
  // Les groupes des comptes démo, après tout le réel (outils/demo/).
  h+=GR.G.map(function(g,gi){return g.demo?dg(g,gi):''}).join('');
  el.innerHTML='<div class="mt-dsc-cols">'+h+'</div></div>'
    +(autres?'<p class="mt-src">'+autres+' règle'+(autres>1?'s':'')+' de comptes que tu ne trades pas aujourd’hui, dans la Discipline.</p>':'');
}
function mtVersDiscipline(){mtFermer();try{switchView('risk')}catch(_){}}

/* ══════════ Le fil ══════════ */
// Le rouge de la source (choix de l'utilisateur : jamais deviné par mots-clés) — il vient d'api/fil (r:1), gardé par titre
// dans MT.fil.rouges : c'est le niveau « urgent ». Le niveau « important » (ce qui compte pour le Nasdaq sans être en rouge)
// et le verdict viennent de news.js (mtNxNiveau). Un chiffre américain tombé reste « Donnée US ».
function mtImportant(x){
  if(!x)return '';
  if(x.r||(MT.fil.rouges&&MT.fil.rouges[x.id]))return 'rouge';
  return /^US\b.*\bactual\b/i.test(x.t||'')?'donnee':'';
}
// Le texte montré d'un titre : en français quand le trader l'a demandé et que la traduction est là, sinon l'original.
function mtFilTexte(t){return t&&mtPref().filFr&&MT.fil.fr[t.id]||(t&&t.t)||''}
function mtFilMot(t,mots){var a=String(t.t||'').toLowerCase(),b=String(MT.fil.fr[t.id]||'').toLowerCase();return mots.some(function(m){return a.indexOf(m)>=0||b.indexOf(m)>=0})}
function mtFilFr(){
  var P=mtPref();P.filFr=!P.filFr;mtGarder();
  mtRendreBloc('fil');mtRendreBloc('briefing');
  // Les titres pas encore traduits : on relit le fil en français tout de suite.
  if(P.filFr&&MT.fil.titres&&MT.fil.titres.some(function(t){return !MT.fil.fr[t.id]})&&!MT.fil.enCours)mtFil();
  mtVif(P.filFr?'Fil en français':'Fil en anglais, version originale');
}
function mtMots(){return mtPref().mots.map(function(m){return String(m).trim().toLowerCase()}).filter(Boolean)}
function mtSurligne(t,mots){
  var s=esc(t);
  mots.forEach(function(m){var re=new RegExp('('+m.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','gi');s=s.replace(re,'<mark>$1</mark>')});
  return s;
}
/* Le filtre par devise du fil (2 novembre 2026, demande de l'utilisateur : « intègre-moi le filtrage selon la devise ») :
   le fil ne dit pas la devise d'un titre ; Minotor la lit dans le titre original (et sa traduction) — le pays, la banque
   centrale et ses membres, le gouvernement, la monnaie, les indices et les chiffres propres à chaque devise. Un titre peut en
   avoir plusieurs (« EUR/USD », « ECB's Lagarde: … US tariffs ») ou aucune (« Oil rises ») : il ne paraît alors que sans
   filtre. Les neuf devises du calendrier (MT_PAYS_CAL), mêmes pastilles, même drapeau. Le filtre ne vaut que pour la liste. */
function mtFilRe(src,cs){return new RegExp('(?<![\\p{L}\\p{N}])(?:'+src.replace(/@/g,'[\\p{L}\\p{N}]*')+')(?![\\p{L}\\p{N}])',cs?'u':'iu')}
// « dollar » seul est le dollar américain ; ceux des autres pays sont masqués avant de lire l'USD.
var MT_FIL_DEV_MASQUE=mtFilRe("(?:canadian|australian|aussie|kiwi|new zealand|nz|singapore|hong kong|hk|taiwan) dollars?|dollars? (?:canadien|australien|n[ée]o-z[ée]landais|de singapour|de hong kong)",false);
// Par devise : [ce qui se lit sans la casse, ce qui se lit avec (les sigles et les noms propres)]. Une action américaine (les
// poids lourds, un « $NVDA ») compte pour l'USD : elle se traite en dollars et fait bouger le Nasdaq.
var MT_FIL_DEV={
  USD:["u\\.s\\.|united states|america|american@|washington|white house|federal reserve|fed's|treasur(?:y|ies)|nasdaq|dow jones|wall street|s&p(?: 500)?|dollars?|nonfarm|non-farm|payrolls|jobless claims|initial claims|congress|senate|pentagon|[ée]tats-unis|am[ée]ricain@|maison blanche|r[ée]serve f[ée]d[ée]rale|tr[ée]sor am[ée]ricain|nvidia|apple|microsoft|amazon|alphabet|google|meta|tesla|broadcom|netflix|amd|intel|oracle|palantir|micron|qualcomm|costco|jpmorgan|goldman sachs|walmart|openai",
    "\\$[A-Z]{1,5}|US|USA|USD|DXY|NFP|ADP|JOLTS|FOMC|SPX|NDX|Fed|Dow|Powell|Waller|Bowman|Jefferson|Barr|Logan|Williams|Hammack|Kashkari|Goolsbee|Bostic|Daly|Musalem|Schmid|Harker|Barkin|Collins|Miran|Trump|Vance|Bessent|Lutnick|Hassett|Greer|Navarro"],
  EUR:["euro ?zone|euro area|europe|european@|euro stoxx|stoxx|bundesbank|bunds?|german@|germany|france|french|italy|italian|spain|spanish|netherlands|dutch|euros?|brussels|zone euro|allemagne|allemand@|italie|espagne|bruxelles|europ[ée]en@|von der leyen",
    "EU|EZ|EUR|ECB|BCE|Ifo|IFO|ZEW|Lagarde|Schnabel|Lane|De Guindos|Nagel|Villeroy|Knot|Holzmann|Rehn|Wunsch|Kazimir|Kazaks|Makhlouf|Centeno|Panetta|Simkus|Vujcic|Stournaras|Escriva|Cipollone|Elderson|Macron|Merz|Meloni|Lecornu|Bayrou"],
  GBP:["u\\.k\\.|britain|british|england|bank of england|sterling|pounds?|gilts?|ftse|royaume-uni|britannique@|angleterre|livre sterling",
    "UK|GBP|BoE|BOE|Bailey|Reeves|Starmer|Greene|Mann|Dhingra|Pill|Ramsden|Breeden|Lombardelli"],
  JPY:["japan@|bank of japan|tokyo|nikkei|yen|jgbs?|japon@|banque du japon",
    "JPY|BoJ|BOJ|Ueda|Himino|Uchida|Takaichi|Ishiba|Kato|Katayama|Mimura"],
  CNY:["china|chinese|beijing|people's bank of china|yuan|renminbi|shanghai|shenzhen|chine|chinois@|p[ée]kin",
    "CNY|CNH|PBoC|PBOC|Xi|Li Qiang|He Lifeng|MOFCOM|CSRC"],
  CAD:["canad@|bank of canada|loonie|ottawa|alberta|banque du canada",
    "CAD|BoC|BOC|Macklem|Carney|Champagne"],
  CHF:["swiss|switzerland|swiss national bank|francs?|zurich|suisse|banque nationale suisse",
    "CHF|SNB|BNS|Schlegel"],
  AUD:["australi@|reserve bank of australia|aussie|canberra|sydney|australie",
    "AUD|RBA|Bullock|Hauser|Chalmers|Albanese"],
  NZD:["new zealand|kiwi|wellington|nouvelle-z[ée]lande|n[ée]o-z[ée]landais@",
    "NZD|NZ|RBNZ|Orr|Breman|Hawkesby|Willis|Luxon"]
};
var MT_FIL_DEV_RE={};Object.keys(MT_FIL_DEV).forEach(function(c){MT_FIL_DEV_RE[c]=[mtFilRe(MT_FIL_DEV[c][0],false),mtFilRe(MT_FIL_DEV[c][1],true)]});
// Les devises d'un titre (dans l'ordre du calendrier), lues une fois par titre et par langue.
function mtFilDevises(t){
  if(!t)return [];
  var fr=MT.fil.fr&&MT.fil.fr[t.id]||'',cle=t.id+'|'+(fr?1:0);
  MT.fil.dev=MT.fil.dev||{};
  if(MT.fil.dev[cle])return MT.fil.dev[cle];
  var txt=String(t.t||'')+' \n '+fr,us=txt.replace(MT_FIL_DEV_MASQUE,function(m){return ' '.repeat(m.length)});
  var D=MT_DEVISES.filter(function(c){var R=MT_FIL_DEV_RE[c];if(!R)return false;var x=c==='USD'?us:txt;return R[0].test(x)||R[1].test(x)});
  return (MT.fil.dev[cle]=D);
}
function mtFilDevOk(t,dev){if(!dev||!dev.length)return true;var D=mtFilDevises(t);return D.some(function(c){return dev.indexOf(c)>=0})}
// La rangée « Devise » : « Toutes » puis les neuf devises, chacune son drapeau, son code et le nombre de ses titres (avec le
// filtre Tout / Important / Mes mots) ; la barre d'outils et le défilement de celle du calendrier (data-r="f").
function mtFilDevHTML(L,dev){
  var nb=function(c){return L.filter(function(t){return c==='*'||mtFilDevises(t).indexOf(c)>=0}).length};
  var n0=nb('*'),B=[{mf:'fil-d-tout',on:!dev.length,tip:'Les titres de toutes les devises',aria:'Toutes les devises : '+n0+' titres',clic:"mtFilDevise('*')",
    h:'<svg viewBox="0 0 24 24" aria-hidden="true">'+MT_ICO.globe+'</svg><span>Toutes</span>'}].concat(MT_PAYS_CAL.map(function(x){
      var c=x[0],n=nb(c);
      return {mf:'fil-d-'+c,on:dev.indexOf(c)>=0,vide:!n,tip:x[1]+' · '+x[2],aria:x[1]+' ('+c+') : '+n+' titre'+(n>1?'s':''),clic:"mtFilDevise('"+c+"')",
        h:mtDrapeau(c)+'<b>'+c+'</b>'+(n?'<em>'+n+'</em>':'')}}));
  var k=B.findIndex(function(b){return b.mf===MT.cal.pf.f});if(k<0)k=B.findIndex(function(b){return b.on});if(k<0)k=0;
  return '<div class="mt-cal-flt mt-fil-dev" data-carre><div class="mt-cal-pays" role="toolbar" aria-label="Devise des titres" onkeydown="mtCalBarreTouche(event)">'
    +'<span class="mt-cal-lbl" aria-hidden="true">Devise</span><div class="mt-cal-rail" data-r="f" onscroll="mtCalRail(this)" onpointerdown="mtCalRailMain(this)">'
    +B.map(function(b,x){return '<button type="button" class="mt-chip mt-cal-chip'+(b.on?' on':'')+(b.vide?' vide':'')+'" aria-pressed="'+b.on+'" data-mf="'+b.mf+'" tabindex="'+(x===k?0:-1)+'"'
      +' onfocus="MT.cal.pf.f=this.dataset.mf" data-tip="'+esc(b.tip)+'" aria-label="'+esc(b.aria)+'" onclick="'+b.clic+'">'+b.h+'</button>'}).join('')
    +'</div><span class="mt-cal-fl g" aria-hidden="true" onclick="mtCalDefiler(this,-1)">'+mtIco('gauche')+'</span><span class="mt-cal-fl d" aria-hidden="true" onclick="mtCalDefiler(this,1)">'+mtIco('droite')+'</span></div></div>';
}
function mtFilDevise(c){
  var P=mtPref(),D=P.filDev.slice();
  if(c==='*')D=[];
  else{var i=D.indexOf(c);if(i>=0)D.splice(i,1);else D.push(c)}
  P.filDev=MT_DEVISES.filter(function(x){return D.indexOf(x)>=0});
  mtGarder();mtRendreBloc('fil');
  if(typeof mtVif==='function')mtVif('Le fil : '+(P.filDev.length?P.filDev.map(function(x){return MT_PAYS_DE[x][1]}).join(', '):'toutes les devises')+'.');
}
function mtB_fil(el,x){
  var P=mtPref(),L=MT.fil.titres,mots=mtMots();
  if(x)x.innerHTML='<div class="mt-rail petit" role="tablist" aria-label="Filtre du fil">'+[['tout','Tout'],['important','Important'],['mots','Mes mots']].map(function(f){
    var on=P.filtre===f[0];return '<button type="button" role="tab" aria-selected="'+on+'" class="'+(on?'on':'')+'" onclick="mtFiltre(\''+f[0]+'\')">'+f[1]+'</button>'}).join('')+'</div>';
  // La langue du fil : un interrupteur en tête de la liste (l'en-tête du bloc garde sa seule ligne) ; avec « Important »,
  // un second : « Urgent seulement » (le rouge de la source, sans les titres importants lus par Minotor).
  var nx=typeof mtNxNiveau==='function';
  var h='<div class="mt-fil-lang"><button type="button" class="mt-sw mt-fil-fr'+(P.filFr?' on':'')+'" role="switch" aria-checked="'+P.filFr+'" onclick="mtFilFr()"><i></i>'
    +mtIco('trad')+'Traduire en français</button>'
    +(P.filtre==='important'&&nx?'<button type="button" class="mt-sw mt-fil-urg'+(P.filUrg?' on':'')+'" role="switch" aria-checked="'+P.filUrg+'" onclick="mtFilUrg()"><i></i>Urgent seulement</button>':'')
    +(P.filFr?'<em class="mt-fil-lg">l’original en survolant un titre</em>':'')+'</div>';
  if(P.filtre==='mots'){
    h+='<div class="mt-mots">'+P.mots.map(function(m,i){return '<span class="mt-chip on">'+esc(m)+'<button type="button" onclick="mtMotRetirer('+i+')" aria-label="Retirer '+esc(m)+'">'+mtIco('x')+'</button></span>'}).join('')
      +'<form onsubmit="mtMotAjouter(event)"><input id="mt-mot" type="text" maxlength="40" placeholder="Ajouter un mot (Nvidia, tariff…)" autocomplete="off"><button type="submit" class="mt-bt rond" aria-label="Ajouter">'+mtIco('plus')+'</button></form></div>';
  }
  if(!L){el.innerHTML=h+mtAttente(MT.fil.err,'Le fil Minotor ne répond pas. Nouvel essai dans 30 secondes.');return}
  // Deux niveaux : urgent (le rouge de la source) et important (le lexique de Minotor, news.js : ce qui compte pour le Nasdaq).
  var niv=function(t){return nx?mtNxNiveau(t):mtImportant(t)==='rouge'?'urgent':''};
  var F0=L.filter(function(t){
    if(P.filtre==='important'){var n=niv(t);return P.filUrg&&nx?n==='urgent':n==='urgent'||n==='important'||mtFilMot(t,mots)}
    if(P.filtre==='mots')return mtFilMot(t,mots);
    return true;
  });
  // la rangée des devises compte les titres de l'onglet ; la liste garde ceux des devises choisies
  h+=mtFilDevHTML(F0,P.filDev);
  var F=F0.filter(function(t){return mtFilDevOk(t,P.filDev)}).slice(0,60);
  var now=Date.now();
  h+=F.length?'<ul class="mt-fil" data-carre>'+F.map(function(t){
    var imp=mtImportant(t),n=niv(t),ar=MT.fil.neufs[t.id],neuf=ar&&now-ar<4000,recent=ar&&now-ar<300000;
    // Un titre montré en grand rejoint le fil : sa ligne s'allume (l'animation reprend où elle en était si le fil se redessine).
    var fl=MT.fil.flashes[t.id],flashe=fl&&now-fl<4200;
    var cls=(imp==='rouge'?'imp fj-rouge':n==='important'?'nx-imp':imp?'imp '+imp:'')+(neuf?' neuf':'')+(recent?' recent':'')+(flashe?' flashe':''),attr=flashe?' style="animation-delay:-'+((now-fl)/1000).toFixed(2)+'s"':'';
    // Le titre ouvre son explication (news.js) ; sans le module, le titre seul.
    if(nx)return mtNxLigneFil(t,P,mots,now,cls,attr);
    return '<li data-id="'+esc(t.id)+'" class="'+cls+'"'+attr+'><time datetime="'+new Date(t.d).toISOString()+'">'+mtHM(t.d)+'</time>'
      +'<span'+(P.filFr&&MT.fil.fr[t.id]?' lang="fr" data-tip="'+esc('VO : '+t.t)+'"':' lang="en"')+'>'+mtSurligne(mtFilTexte(t),mots)+'</span>'
      +(imp==='donnee'?'<em class="mt-tag-d">Donnée US</em>':'')+'</li>';
  }).join('')+'</ul>'
    :F0.length&&P.filDev.length?mtVide('Aucun titre pour '+(P.filDev.length>1?'ces devises':'cette devise')+' pour l’instant','<button type="button" class="mt-lien" onclick="mtFilDevise(\'*\')">Toutes les devises</button>')
    :mtVide(P.filtre==='mots'?(mots.length?'Aucun titre avec tes mots':'Ajoute les mots que tu surveilles'):P.filUrg&&nx?'Rien d’urgent pour l’instant':'Rien d’important pour l’instant',P.filtre==='mots'&&!mots.length?'Un titre qui les contient ressort surligné dans le fil.':'');
  var trad=P.filFr?(MT.fil.trKo?' · <span class="ambre">traduction indisponible, titres en anglais</span>'
    :L.some(function(t){return !MT.fil.fr[t.id]})?' · traduction en cours…':' · traduit automatiquement (Google Traduction), l’original en survolant un titre'):'';
  h+=(nx?'<p class="mt-fil-lgd"><span class="u"><i aria-hidden="true"></i>Urgent : une news critique</span><span class="i"><i aria-hidden="true"></i>Important pour le Nasdaq, lu par Minotor</span><span>Un clic sur un titre l’explique</span></p>':'')
    +'<p class="mt-src">Le fil Minotor'+(MT.fil.t?' · mis à jour '+mtHM(MT.fil.t):'')+trad+(MT.fil.err?' · <span class="ambre">dernier essai sans réponse</span>':'')+'</p>';
  // Le défilement de la liste reste où il était.
  var ul=el.querySelector('.mt-fil'),top=ul?ul.scrollTop:0,ae=document.activeElement&&document.activeElement.id==='mt-mot';
  el.innerHTML=h;
  var ul2=el.querySelector('.mt-fil');if(ul2&&top)ul2.scrollTop=top;
  if(typeof mtCalRailsPoser==='function')mtCalRailsPoser(el);
  if(ae){var i=document.getElementById('mt-mot');if(i)i.focus()}
}
function mtFiltre(f){var P=mtPref();P.filtre=f;mtGarder();mtRendreBloc('fil')}
function mtFilUrg(){var P=mtPref();P.filUrg=!P.filUrg;mtGarder();mtRendreBloc('fil');
  var b=document.querySelector('#mt-b-fil .mt-fil-urg');if(b)try{b.focus({preventScroll:true})}catch(_){}
  mtVif(P.filUrg?'Les titres urgents seulement':'Les titres urgents et importants')}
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
  if(!N||!N.NQ){if(x)x.innerHTML='';el.innerHTML=mtAttente(MT.niveaux.err||!!N);return}
  var est=mtEst('NQ');
  // Pendant la séance de Wall Street, le prix est l'estimé en direct (les niveaux, eux, viennent du future).
  if(x)x.innerHTML=est?'<span class="mt-pil mt-pil-dir" data-tip="Le NQ estimé d’après le Nasdaq 100, en direct : à quelques points du vrai cours. Les niveaux viennent du future."><i aria-hidden="true"></i>Estimé en direct</span>':'';
  // Le NQ seul (choix de l'utilisateur : plus l'ES).
  el.innerHTML='<div class="mt-nivs">'+['NQ'].filter(function(k){return N[k]}).map(function(k){
    var n=N[k],L=mtLevels(n),p=mtPrixEst(k,n.prix);
    var rows=L.map(function(l){return {p:l[0],lib:l[1],c:l[2]}});
    rows.push({p:p,lib:est?'Cours estimé en direct':'Dernier cours',c:'Prix',prix:true});
    rows.sort(function(a,b){return b.p-a.p||(a.prix?-1:1)});
    // Entre deux niveaux, un écart à la mesure de leur écart de prix (--g, en % de l'étendue) : il ne se voit que dans un
    // bloc agrandi à la main, où les niveaux s'étagent alors comme sur une échelle de prix.
    var et=(rows[0].p-rows[rows.length-1].p)||1;
    return '<div class="mt-niv"><div class="mt-niv-h"><b>'+MT_INS[k][0]+'</b><span>'+MT_INS[k][1]+'</span><em>'+mtPx(p)+'</em></div>'
      +'<ol style="--nr:'+Math.ceil(rows.length/2)+'">'+rows.map(function(r,i){
        var d=r.p-p,s=rows[i+1];
        return '<li class="'+(r.prix?'prix':d>0?'haut':'bas')+'"><code>'+r.c+'</code><span>'+esc(r.lib)+'</span><b>'+mtPx(r.p)+'</b><em>'+(r.prix?'':mtPts(d)+' pts')+'</em></li>'
          +(s?'<li class="mt-niv-e" aria-hidden="true" style="--g:'+((r.p-s.p)/et*100).toFixed(2)+'"><span>'+mtPts(s.p-r.p).replace('−','')+' pts</span></li>':'');
      }).join('')+'</ol></div>';
  }).join('')+'</div>'
  +'<p class="mt-src">'+(est?'Prix estimé en direct d’après le Nasdaq 100 (à quelques points du vrai cours) ; niveaux tirés du future. ':'')
    +'Heures de New York : veille = séance 15:30 → 22:00 (Paris), nuit = depuis la reprise de 00:00 (Paris).</p>';
}

/* ══════════ Le mouvement attendu (VXN pour NQ, VIX pour ES) ══════════ */
function mtB_mouvement(el,x){
  var C=MT.cotes.c,N=MT.niveaux.n;
  if(!C||!N){el.innerHTML=mtAttente(MT.cotes.err||MT.niveaux.err);return}
  var h=[['NQ','VXN'],['ES','VIX']].map(function(z){
    var n=N[z[0]],v=C[z[1]];if(!n||!v||!(v.p>0))return '';
    var ref=n.veille&&n.veille.c||n.prix,att=ref*v.p/100/Math.sqrt(252),bas=ref-att,haut=ref+att;
    var p=mtPrixEst(z[0],n.prix),fait=(p-ref)/att*100;
    var hi=Math.max(n.nuit?n.nuit.h:-Infinity,n.seance?n.seance.h:-Infinity),lo=Math.min(n.nuit?n.nuit.b:Infinity,n.seance?n.seance.b:Infinity);
    // L'estimé en direct peut déjà être sorti de l'amplitude que le future différé connaît.
    if(mtEst(z[0])&&isFinite(hi)&&isFinite(lo)){hi=Math.max(hi,p);lo=Math.min(lo,p)}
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
  var est=mtEst('NQ')||mtEst('ES');
  if(x)x.innerHTML=est?'<span class="mt-pil mt-pil-dir" data-tip="Le NQ et l’ES estimés d’après leur indice, en direct : à quelques points du vrai cours."><i aria-hidden="true"></i>Estimé en direct</span>':'';
  el.innerHTML=(h?'<div class="mt-mvs">'+h+'</div>':mtVide('Volatilité indisponible'))+'<p class="mt-src">Un écart-type sur la journée : le marché reste dans cette zone environ deux jours sur trois.'
    +(est?' Prix estimés en direct d’après le Nasdaq 100 et le S&amp;P 500.':'')+'</p>';
}

/* ══════════ La Fed (méthode FedWatch) ══════════
   Les probabilités de chaque issue à la prochaine réunion (baisse, statu quo, hausse ; la distribution par fourchette),
   l'issue la plus probable et ce qu'elle était hier, puis la trajectoire attendue réunion par réunion. Une estimation de
   Minotor d'après les contrats fed funds (api/taux.js, la méthode publiée pour FedWatch) — jamais l'outil du CME, et
   jamais un conseil. La bibliothèque reprend chacune des deux moitiés (mtFedProbaHTML, mtFedTrajHTML). */
function mtDateC(iso,o){return new Date(iso+'T12:00:00Z').toLocaleDateString('fr-FR',Object.assign({timeZone:'UTC'},o||{day:'numeric',month:'short'}))}
// Les réunions qui viennent (décision à 14 h à New York ; celle du jour reste une heure après la décision).
function mtFedReunions(now){var D=MT.fed.d;return D?(D.reunions||[]).filter(function(r){return mtNyMs(r.date,840)>now-3600e3}):[]}
var MT_FED_K=[['baisse','Baisse'],['statu','Statu quo'],['hausse','Hausse']];
function mtFedTop(r){return MT_FED_K.slice().sort(function(a,b){return (r[b[0]]||0)-(r[a[0]]||0)})[0]}
// La prochaine réunion : la fourchette actuelle, l'issue la plus probable (et hier), baisse / statu quo / hausse, la distribution.
function mtFedProbaHTML(now){
  var D=MT.fed.d,F=D.fed,R=mtFedReunions(now),r=R[0],ts=mtNyMs(r.date,840),top=mtFedTop(r),v=r.veille,dv=v?Math.round((r[top[0]]-v[top[0]])*100):null;
  var h='<div class="mt-fed-h">'
    +'<div class="mt-fed-act"><em>Fourchette actuelle</em><b>'+mtFour(F.bas)+'</b><small>taux effectif '+mtTx(F.effr)+(F.date?' · au '+esc(mtDateC(F.date))+'':'')+'</small></div>'
    +'<div class="mt-fed-pro"><em>Réunion du '+esc(mtDateC(r.date,{day:'numeric',month:'long'}))+(r.sep?' · avec projections':'')+'</em>'
      +'<b><span>'+top[1]+'</span><strong>'+mtProba(r[top[0]])+'</strong></b>'
      +'<small>'+(dv!=null?'hier '+mtProba(v[top[0]])+(dv?' ('+(dv>0?'+':'−')+Math.abs(dv)+' pt'+(Math.abs(dv)>1?'s':'')+')':'')+' · ':'')+'décision à '+mtHM(ts)+'</small></div>'
  +'</div>';
  // Baisse / statu quo / hausse : une barre en trois, et la légende chiffrée (avec hier).
  h+='<div class="mt-fed-3" role="img" aria-label="'+esc(MT_FED_K.map(function(k){return k[1]+' '+mtProba(r[k[0]])}).join(', '))+'">'
    +MT_FED_K.map(function(k){var p=r[k[0]]||0;return p>=.005?'<i class="'+k[0]+'" style="flex-grow:'+p.toFixed(4)+'"></i>':''}).join('')+'</div>'
    +'<div class="mt-fed-3l">'+MT_FED_K.map(function(k){var p=r[k[0]]||0,pv=v?v[k[0]]:null,d=pv!=null?Math.round((p-pv)*100):0;
      return '<span class="'+k[0]+(k===top?' top':'')+'"><i aria-hidden="true"></i>'+k[1]+' <b>'+mtProba(p)+'</b>'+(d?'<em>'+(d>0?'+':'−')+Math.abs(d)+'</em>':'')+'</span>'}).join('')+'</div>';
  // La distribution par fourchette à cette réunion (la fourchette actuelle marquée).
  var pv=function(b){if(!v||!v.dist)return null;var z=v.dist.find(function(x){return Math.abs(x[0]-b)<.001});return z?z[1]:0};
  var mx=Math.max.apply(null,r.dist.map(function(x){return x[1]}).concat([.01]));
  return h+'<ol class="mt-fed-d" aria-label="Probabilité de chaque fourchette après la réunion">'+r.dist.filter(function(x){return x[1]>=.005}).map(function(x){
    var act=Math.abs(x[0]-F.bas)<.001,p0=pv(x[0]),d=p0!=null?Math.round((x[1]-p0)*100):0;
    return '<li class="'+(act?'act':'')+(x===r.dist.reduce(function(a,b){return b[1]>a[1]?b:a})?' top':'')+'"><span>'+mtFour(x[0])+(act?'<small>actuelle</small>':'')+'</span>'
      +'<i aria-hidden="true"><i style="--w:'+(x[1]/mx*100).toFixed(1)+'%"></i></i><b>'+mtProba(x[1])+'</b><em>'+(d?(d>0?'+':'−')+Math.abs(d)+' pt'+(Math.abs(d)>1?'s':''):'')+'</em></li>';
  }).join('')+'</ol>';
}
// La trajectoire : le taux attendu après chaque réunion, en marches sur la bande de la fourchette actuelle, puis le tableau.
function mtFedTrajHTML(now){
  var F=MT.fed.d.fed,R=mtFedReunions(now),T=R.slice(0,8),ref=F.effr!=null?F.effr:(F.bas+F.haut)/2,V=[ref].concat(T.map(function(x){return x.taux}));
  var lo=Math.min.apply(null,V.concat([F.bas]))-.06,hi=Math.max.apply(null,V.concat([F.haut]))+.06,y=function(q){return ((hi-q)/(hi-lo)*100).toFixed(2)};
  var X=function(i){return (i/(V.length-1)*100).toFixed(2)},pts=[];
  V.forEach(function(q,i){if(i)pts.push(X(i)+','+y(V[i-1]));pts.push(X(i)+','+y(q))});
  return '<div class="mt-fed-tr" role="img" aria-label="'+esc('Taux attendu : '+T.map(function(x){return mtDateC(x.date)+' '+mtTx(x.taux)}).join(', '))+'">'
      +'<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><rect class="bande" x="0" width="100" y="'+y(F.haut)+'" height="'+(y(F.bas)-y(F.haut)).toFixed(2)+'"/>'
        +'<polyline points="'+pts.join(' ')+'"/></svg>'
      +V.map(function(q,i){return '<i class="pt'+(i?'':' auj')+'" style="left:'+X(i)+'%;top:'+y(q)+'%"></i>'}).join('')
      +'<span class="mt-fed-tr-b" style="top:'+y(F.haut)+'%">'+mtTx(F.haut)+'</span><span class="mt-fed-tr-b bas" style="top:'+y(F.bas)+'%">'+mtTx(F.bas)+'</span>'
    +'</div>'
    +'<div class="mt-fed-x" aria-hidden="true">'+V.map(function(q,i){return '<span style="left:'+X(i)+'%">'+(i?esc(mtDateC(T[i-1].date,{month:'short'}).replace('.','')):'auj.')+'</span>'}).join('')+'</div>'
    +'<div class="mt-fed-t" role="table" aria-label="La trajectoire attendue, réunion par réunion">'
    +'<div class="mt-fed-th" role="row"><span role="columnheader">Réunion</span><span role="columnheader">Taux attendu</span><span role="columnheader">Depuis auj.</span><span role="columnheader">Le plus probable</span></div>'
    +T.map(function(x){var p=x.plus||[F.bas,0];
      return '<div role="row"><span role="cell">'+esc(mtDateC(x.date))+(x.sep?'<sup data-tip="Avec les projections économiques de la Fed">*</sup>':'')+'</span><b role="cell">'+mtTx(x.taux)+'</b>'
        +'<em role="cell" class="'+(x.cumul>=12.5?'hausse':x.cumul<=-12.5?'baisse':'')+'">'+mtPb(x.cumul,0)+'</em><span role="cell">'+mtFour(p[0])+' · <b>'+mtProba(p[1])+'</b></span></div>'}).join('')
  +'</div>';
}
function mtFedSrc(){
  return '<p class="mt-src mt-fed-src">Estimation Minotor d’après les contrats fed funds (méthode FedWatch) : un calcul à partir des prix, pas l’outil du CME, ni un conseil.'
    +(MT.fed.t?' Mis à jour à '+mtHM(MT.fed.t)+(MT.fed.err?' · <span class="ambre">dernier essai sans réponse</span>':'')+'.':MT.fed.err?' <span class="ambre">Dernier essai sans réponse</span>.':'')+'</p>';
}
// La pastille : la prochaine décision et son compte à rebours.
function mtFedPil(now){
  var r=mtFedReunions(now)[0];if(!r)return '';
  var ts=mtNyMs(r.date,840),d=ts-now,ajd=mtParts(ts,'Europe/Paris').iso===mtParts(now,'Europe/Paris').iso;
  return '<span class="mt-pil'+(d<=0?'':d<864e5?' ambre':'')+'" data-tip="Prochaine décision de la Fed : '+esc(mtDateC(r.date,{weekday:'long',day:'numeric',month:'long'}))+' à '+mtHM(ts)+'">'+mtIco('banque')
    +'<span>'+(d<=0?'Fed : décision tombée':'Fed '+(ajd?'à '+mtHM(ts):esc(mtDateC(r.date)))+' · <b data-mt-dans="'+ts+'">'+mtDuree(d)+'</b>')+'</span></span>';
}
function mtB_fed(el,x){
  var now=Date.now(),R=mtFedReunions(now);
  if(x)x.innerHTML=MT.fed.d?mtFedPil(now):'';
  if(!MT.fed.d){el.innerHTML=mtAttente(MT.fed.err,'Les contrats fed funds ne répondent pas. Nouvel essai dans quelques minutes.');return}
  if(!R.length){el.innerHTML=mtVide('Aucune réunion à venir dans les contrats');return}
  el.innerHTML='<div class="mt-fed"><div class="mt-fed-a"><div class="mt-st"><span>La prochaine réunion</span><em>méthode FedWatch</em></div>'+mtFedProbaHTML(now)+'</div>'
    +'<div class="mt-fed-b"><div class="mt-st"><span>La trajectoire attendue</span><em>'+Math.min(8,R.length)+' réunion'+(R.length>1?'s':'')+'</em></div>'+mtFedTrajHTML(now)+'</div></div>'+mtFedSrc();
}

/* ══════════ Les obligations US ══════════
   Les cinq échéances qui comptent pour le Nasdaq (3 mois, 2, 5, 10 et 30 ans) : le niveau, la variation depuis la
   clôture d'avant en points de base, la courbe du jour. Un clic sur une échéance la met dans le graphique, à l'unité de
   temps choisie (5 min, 15 min, 1 h, 4 h : la séance — Yahoo pour le 3 mois, le 5, le 10 et le 30 ans, MarketWatch pour le
   2 ans ; Jour : les clôtures du Trésor sur deux ans ; Semaine : en semaines sur dix ans). À côté : la courbe des taux de
   3 mois à 30 ans à la dernière clôture publiée, un mois et un an plus tôt (et les cinq échéances en séance), puis les
   pentes 2 – 10, 10 – 30 et 3 mois – 10 ans avec leur historique sur un an (sous zéro : courbe inversée, en ambre). Rien
   n'est en vert ni en rouge : un taux qui monte n'est ni un gain ni une perte. Le retard est toujours dit. */
var MT_OBL=[['3m','3 mois','US 3M','3 M'],['2','2 ans','US 2Y','2 A'],['5','5 ans','US 5Y','5 A'],['10','10 ans','US 10Y','10 A'],['30','30 ans','US 30Y','30 A']];
// Le symbole Yahoo de chaque échéance (le 2 ans n'y est pas : MarketWatch).
var MT_OBL_Y={'3m':'^IRX','5':'^FVX','10':'^TNX','30':'^TYX'};
var MT_PENTES=[['2','10','Pente 2 – 10 ans','2 – 10'],['10','30','Pente 10 – 30 ans','10 – 30'],['3m','10','Pente 3 mois – 10 ans','3 M – 10']];
// La courbe du jour d'un rendement (pas de 15 min), avec la clôture d'avant en pointillé.
function mtSparkT(s,pc,w,h){
  var V=(s||[]).map(function(x){return x[1]});if(V.length<2)return '';
  var all=V.concat(pc!=null?[pc]:[]),mn=Math.min.apply(null,all),mx=Math.max.apply(null,all),rg=mx-mn||.01,yy=function(v){return (h-2-(v-mn)/rg*(h-4)).toFixed(1)};
  return '<svg class="mt-obl-sp" viewBox="0 0 '+w+' '+h+'" width="'+w+'" height="'+h+'" aria-hidden="true">'+(pc!=null?'<line x1="0" x2="'+w+'" y1="'+yy(pc)+'" y2="'+yy(pc)+'"/>':'')
    +'<polyline points="'+V.map(function(v,i){return (i/(V.length-1)*w).toFixed(1)+','+yy(v)}).join(' ')+'"/><circle r="2.2" cx="'+w+'" cy="'+yy(V[V.length-1])+'"/></svg>';
}
// L'état des données : en séance (et son retard), marché fermé, ou clôture du Trésor.
function mtOblEtat(now){
  var T=MT.oblig.d&&MT.oblig.d.taux;if(!T)return null;
  var K=MT_OBL.filter(function(k){return T[k[0]]}),maj=Math.max.apply(null,K.map(function(k){return T[k[0]].maj||0})),tres=K.every(function(k){return T[k[0]].src==='tresor'});
  var jr=K.length?T[K.filter(function(k){return T[k[0]].src!=='tresor'}).concat(K)[0][0]].jour:'',age=now-maj;
  if(tres)return {txt:'Clôture du Trésor'+(jr?' du '+mtDateC(jr):''),court:'clôture du Trésor',tip:'La courbe officielle du Trésor américain, publiée en fin de journée',cls:'gris',k:'tresor'};
  if(age>3*3600e3)return {txt:'Marché fermé · '+mtDateC(jr,{weekday:'short',day:'numeric',month:'short'}),court:'marché fermé',tip:'Le marché des Treasuries ferme de 17 h à 18 h (New York), le week-end et les jours fériés : dernière séance '+mtDateC(jr,{weekday:'long',day:'numeric',month:'long'}),cls:'gris',k:'ferme'};
  return {txt:'À '+mtHM(maj),court:'à '+mtHM(maj),tip:'Dernier rendement reçu à '+mtHM(maj),cls:'',k:'direct'};
}
/* La série d'une échéance pour un graphique, à son unité de temps : 5 min → 4 h, la séance (api/taux q=serie : Yahoo, ou
   MarketWatch pour le 2 ans) ; Jour, les clôtures du Trésor sur deux ans ; Semaine, en semaines sur dix ans (la séance en
   cours les prolonge). {pts:[[t, v]…], temps:'heure'|'jour', src, pc (la clôture d'avant), j (la séance), u}. */
var MT_PER_J={'1M':31,'6M':183,'1A':366,'5A':1830};   // (les périodes des pentes, biblio.js)
function mtOblSerie(k,u){
  u=mtUnite(u,null,'5m');
  if(MT_UNI_INTRA[u]){
    var S=mtOblUnite(k,u),d=S.d;if(!d||!Array.isArray(d.b)||d.b.length<2)return null;
    return {pts:d.b.map(function(z){return [z[0],z[4]]}),temps:'heure',src:d.src,s:d.s,ancre:d.ancre,pc:d.pc,j:d.j,u:u};
  }
  var per=u==='1wk'?'10A':'2A',H=MT.histo[per];
  if(!H||!H.d){mtHisto(per);return null}
  // En Semaine, chaque point (la dernière séance de sa semaine) est daté de son lundi, comme les bougies de la semaine.
  var L=H.d.taux[k]||[];if(L.length<2)return null;
  var P=L.map(function(x){return [u==='1wk'?mtLundi(x[0]):x[0],x[1]]});
  // La séance en cours (plus récente que la dernière clôture publiée) prolonge la courbe ; en Semaine, elle finit sa semaine.
  var q=MT.oblig.d&&MT.oblig.d.taux&&MT.oblig.d.taux[k];
  if(q&&q.src!=='tresor'&&q.jour&&q.jour>L[L.length-1][0]){var dj=u==='1wk'?mtLundi(q.jour):q.jour;if(dj===P[P.length-1][0])P[P.length-1]=[dj,q.p];else P.push([dj,q.p])}
  return {pts:P,temps:'jour',src:'tresor',u:u};
}
// La signature d'un relevé de bougies : le bloc n'est redessiné que s'il a changé.
function mtSigB(d){var B=d&&d.b;return B&&B.length?B.length+':'+JSON.stringify(B[B.length-1]):''}
// Une échéance à une unité de la journée (api/taux q=serie), relue quand elle a vieilli ; le bloc et la bibliothèque suivent
// (seulement si elle a changé).
function mtOblUnite(k,u){
  var c=k+'|'+u,S=MT.oblU[c]||(MT.oblU[c]={d:null,err:false,t:0,enCours:false});
  if(S.enCours||(S.t&&Date.now()-S.t<(MT_UNI_TTL[u]||60e3)))return S;
  S.enCours=true;
  var avant=mtSigB(S.d),err0=S.err;
  mtGet('/api/taux?q=serie&k='+encodeURIComponent(k)+'&i='+u).then(function(j){if(!j||!Array.isArray(j.b)||j.b.length<2)throw new Error('vide');S.d=j;S.err=false})
    .catch(function(){S.err=true}).then(function(){S.enCours=false;S.t=Date.now();
      if(mtSigB(S.d)===avant&&S.err===err0)return;
      var P=mtPref();if(P.obl.k===k&&P.obl.u===u){MT.oblSig='';mtRendreBloc('oblig')}
      if(typeof mtBibDep==='function')mtBibDep('ou:'+c)});
  return S;
}
/* La variation d'une échéance, en points de base : une unité de la journée, celle de la séance (face à la clôture d'avant) —
   celle de sa ligne (q : le même relevé que le niveau affiché à côté), sinon celle du graphique ; Jour et Semaine, celle de la
   période affichée (rangs i0 → i1 : face à la clôture d'avant la première, elle suit le glisser). */
function mtOblVar(S,u,i0,i1,q){
  var P=S.pts,n=P.length;
  if(MT_UNI_INTRA[u]){var pc=S.pc!=null?S.pc:P[0][1],lq=q&&q.p!=null&&q.pc!=null;
    return {dp:lq?(q.p-q.pc)*100:(P[n-1][1]-pc)*100,lib:!lq&&S.j&&S.j.d&&S.j.v===false?'sur la séance du '+mtDateC(S.j.d,{weekday:'short',day:'numeric',month:'short'}):'sur la séance'}}
  i0=Math.max(0,Math.min(n-1,i0));i1=Math.max(i0,Math.min(n-1,i1));
  var base=i0>0?P[i0-1][1]:P[i0][1];
  return {dp:(P[i1][1]-base)*100,lib:mtUniPeriode(u,i1-i0+1,i1===n-1,P[i0][0],P[i1][0])};
}
function mtOblVue(el,S,info){
  var em=el.querySelector('.mt-ob-gt em');if(!em||!S||S.pts.length<2)return;
  var V=mtOblVar(S,S.u,info.from,info.to);
  em.className=V.dp>0.05?'hausse':V.dp<-0.05?'baisse':'';
  em.innerHTML=(V.dp>0.05?'▲ ':V.dp<-0.05?'▼ ':'')+mtPb(V.dp)+' <small>'+esc(V.lib)+'</small>';
}
// Une pente (b − a, en points de base) jour par jour sur un an, d'après les clôtures du Trésor (et la séance en cours).
function mtOblPenteSerie(a,b){
  var H=MT.histo['1A'];if(!H||!H.d)return null;
  var A={};(H.d.taux[a]||[]).forEach(function(x){A[x[0]]=x[1]});
  var P=(H.d.taux[b]||[]).filter(function(x){return A[x[0]]!=null}).map(function(x){return [x[0],Math.round((x[1]-A[x[0]])*1000)/10]});
  var T=MT.oblig.d&&MT.oblig.d.taux,qa=T&&T[a],qb=T&&T[b];
  if(P.length&&qa&&qb&&qa.src!=='tresor'&&qb.src!=='tresor'&&qb.jour>P[P.length-1][0])P.push([qb.jour,Math.round((qb.p-qa.p)*1000)/10]);
  return P;
}
function mtOblChoisir(k){var P=mtPref();if(P.obl.k===k)return;P.obl.k=k;mtGarder();MT.oblSig='';mtRendreBloc('oblig')}
// Une autre unité de temps : le graphique s'ouvre sur ses dernières bougies.
function mtOblUni(u){var P=mtPref();if(P.obl.u===u||!MT_UNI_TTL[u])return;P.obl.u=u;mtGarder();
  if(typeof MTG!=='undefined')MT_OBL.forEach(function(z){delete MTG.vues['oblig|'+z[0]+'|'+u]});MT.oblSig='';mtRendreBloc('oblig')}
// Les échéances : une ligne chacune (un bouton radio : elle choisit l'échéance du graphique).
function mtOblLignesHTML(T,sel){
  return '<div class="mt-obl" role="radiogroup" aria-label="Rendements des emprunts d’État américains : choisis l’échéance du graphique">'+MT_OBL.filter(function(k){return T[k[0]]}).map(function(k){
    var q=T[k[0]],d=q.pc!=null?(q.p-q.pc)*100:null,on=k[0]===sel;
    return '<button type="button" role="radio" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" class="mt-obl-r'+(on?' on':'')+'" data-k="'+k[0]+'" data-mf="obl-'+k[0]+'" onclick="mtOblChoisir(\''+k[0]+'\')" onkeydown="mtOblTouche(event)">'
      +'<span class="mt-obl-n"><b>'+k[1]+'</b><small>'+k[2]+'</small></span><b class="mt-obl-v">'+mtTx(q.p,3)+'</b>'
      +'<em class="mt-obl-d'+(d>0.05?' hausse':d<-0.05?' baisse':'')+'" data-tip="Depuis la clôture d’avant ('+mtTx(q.pc,3)+')">'+(d==null?'—':(d>0.05?'▲ ':d<-0.05?'▼ ':'')+mtPb(d))+'</em>'
      +(q.s&&q.s.length>1?mtSparkT(q.s,q.pc,92,26):'<span class="mt-obl-sp vide" aria-hidden="true"></span>')+'</button>';
  }).join('')+'</div>';
}
function mtOblTouche(e){
  var k=e.key,L=[].slice.call(e.currentTarget.parentNode.querySelectorAll('.mt-obl-r')),i=L.indexOf(e.currentTarget),j=-1;
  if(k==='ArrowDown'||k==='ArrowRight')j=(i+1)%L.length;else if(k==='ArrowUp'||k==='ArrowLeft')j=(i-1+L.length)%L.length;else if(k==='Home')j=0;else if(k==='End')j=L.length-1;else return;
  e.preventDefault();mtOblChoisir(L[j].dataset.k);
  var n=document.querySelector('#mt-b-oblig .mt-obl-r[data-k="'+L[j].dataset.k+'"]');if(n)try{n.focus({preventScroll:true})}catch(_){}
}
/* La courbe des taux (3 mois → 30 ans) : la dernière clôture du Trésor (blanc), un mois plus tôt (la couleur du bloc,
   tirets), un an plus tôt (gris, pointillés) ; en séance, les cinq échéances suivies (ronds creux). Au survol : les
   valeurs de chaque date à cette échéance (mtCbSurvol). */
function mtOblCourbeHTML(C,T){
  if(!C||!C.der)return '';
  var de=C.mat.indexOf('3 M');if(de<0)de=0;
  var M=C.mat.slice(de),L=[['der',C.der,'Dernière clôture'],['m1',C.m1,'Il y a un mois'],['a1',C.a1,'Il y a un an']].filter(function(x){return x[1]});
  var vivants={'3 M':'3m','2 A':'2','5 A':'5','10 A':'10','30 A':'30'},V=[];
  L.forEach(function(l){l[1].v.slice(de).forEach(function(v){if(v!=null)V.push(v)})});
  var direct=T?M.map(function(m){var k=vivants[m],q=k&&T[k];return q&&q.src!=='tresor'?q.p:null}):[];
  direct.forEach(function(v){if(v!=null)V.push(v)});
  if(!V.length)return '';
  var mn=Math.min.apply(null,V),mx=Math.max.apply(null,V),rg=(mx-mn)||.2;mn-=rg*.08;mx+=rg*.08;rg=mx-mn;
  var W=300,Hh=120,x=function(i){return (i/(M.length-1)*W).toFixed(1)},y=function(v){return (6+(mx-v)/rg*(Hh-12)).toFixed(1)};
  var ligne=function(l){var p=[];l[1].v.slice(de).forEach(function(v,i){if(v!=null)p.push(x(i)+','+y(v))});return '<polyline class="'+l[0]+'" points="'+p.join(' ')+'"/>'};
  var donnees=M.map(function(m,i){return {m:m,v:L.map(function(l){return l[1].v[de+i]}),d:direct[i]}});
  var g=[];for(var t=Math.ceil(mn*4)/4;t<=mx;t+=.25)g.push(t);
  if(g.length>6){var pas=Math.ceil(g.length/5);g=g.filter(function(z,i){return i%pas===0})}
  return '<div class="mt-cb" data-cb="'+esc(JSON.stringify({d:donnees,n:L.map(function(l){return l[2]+' ('+mtDateC(l[1].d,l[0]==='a1'?{day:'numeric',month:'short',year:'numeric'}:undefined)+')'})}))+'"'
      +' onpointermove="mtCbSurvol(event,this)" onpointerleave="mtCbSurvol(null,this)" role="img" aria-label="'+esc('La courbe des taux : '+M.map(function(m,i){return m+' '+(L[0][1].v[de+i]==null?'—':mtTx(L[0][1].v[de+i]))}).join(', '))+'">'
    +'<svg viewBox="0 0 '+W+' '+Hh+'" preserveAspectRatio="none" aria-hidden="true">'
      +g.map(function(t){return '<line class="gr" x1="0" x2="'+W+'" y1="'+y(t)+'" y2="'+y(t)+'"/>'}).join('')
      +L.slice().reverse().map(ligne).join('')
    +'</svg>'
    +g.map(function(t){return '<span class="mt-cb-y" style="top:'+(y(t)/Hh*100).toFixed(2)+'%">'+mtTx(t,2).replace(' %','')+'</span>'}).join('')
    +L.slice(0,1).map(function(l){return l[1].v.slice(de).map(function(v,i){return v==null?'':'<i class="pt" style="left:'+(x(i)/W*100).toFixed(2)+'%;top:'+(y(v)/Hh*100).toFixed(2)+'%"></i>'}).join('')}).join('')
    +direct.map(function(v,i){return v==null?'':'<i class="vif" style="left:'+(x(i)/W*100).toFixed(2)+'%;top:'+(y(v)/Hh*100).toFixed(2)+'%"></i>'}).join('')
    +'<i class="mt-cb-v" aria-hidden="true"></i><div class="mt-cb-tip" aria-hidden="true"></div>'
  +'</div>'
  +'<div class="mt-cb-x" aria-hidden="true">'+M.map(function(m,i){return '<span style="left:'+(x(i)/W*100).toFixed(2)+'%">'+(['3 M','6 M','1 A','2 A','5 A','10 A','30 A'].indexOf(m)>=0?m:'')+'</span>'}).join('')+'</div>'
  +'<div class="mt-cb-l">'+L.map(function(l){return '<span class="'+l[0]+'"><i aria-hidden="true"></i>'+l[2]+' <em>'+esc(mtDateC(l[1].d,l[0]==='a1'?{day:'numeric',month:'short',year:'numeric'}:undefined))+'</em></span>'}).join('')
    +(direct.some(function(v){return v!=null})?'<span class="vif"><i aria-hidden="true"></i>En séance</span>':'')+'</div>';
}
function mtCbSurvol(e,el){
  var tip=el.querySelector('.mt-cb-tip'),vl=el.querySelector('.mt-cb-v');
  if(!e){el.classList.remove('survol');return}
  var D;try{D=JSON.parse(el.getAttribute('data-cb'))}catch(_){return}
  var r=el.getBoundingClientRect(),n=D.d.length,i=Math.max(0,Math.min(n-1,Math.round((e.clientX-r.left)/r.width*(n-1)))),z=D.d[i],x=i/(n-1)*100;
  el.classList.add('survol');vl.style.left=x+'%';
  tip.innerHTML='<b>'+esc(z.m)+'</b>'+D.n.map(function(nm,k){return '<span class="c'+k+'"><i></i>'+esc(nm.replace(/ \(.*/,''))+'<em>'+(z.v[k]==null?'—':mtTx(z.v[k]))+'</em></span>'}).join('')
    +(z.d!=null?'<span class="vif"><i></i>En séance<em>'+mtTx(z.d,3)+'</em></span>':'');
  tip.style.left=Math.max(0,Math.min(r.width-tip.offsetWidth,x/100*r.width-tip.offsetWidth/2))+'px';
}
/* Les pentes : leur niveau (en séance quand on l'a, sinon la dernière clôture), ce qu'elles ont fait depuis hier, et
   l'historique d'un an (sous zéro : inversée). */
function mtOblPentesHTML(T){
  return '<div class="mt-pe-l">'+MT_PENTES.map(function(z){
    var a=T[z[0]],b=T[z[1]];if(!a||!b)return '';
    var e=(b.p-a.p)*100,ev=a.pc!=null&&b.pc!=null?(b.pc-a.pc)*100:null,dd=ev!=null?e-ev:null,S=mtOblPenteSerie(z[0],z[1]);
    var sp=S&&S.length>1&&typeof mtSvgLigne==='function'?mtSvgLigne(S,{cls:'mt-pe-sp',zero:true,fmt:function(v){return mtPb(v)},h:34,w:200,nom:z[2],u:'pb',coul:'bloc'}):'<span class="mt-pe-sp vide" aria-hidden="true"></span>';
    return '<div class="mt-pe'+(e<0?' inv':'')+'"><span class="mt-pe-n"><em>'+z[2]+'</em><small>'+(e<0?'<span class="mt-pil ambre">courbe inversée</span> ':'')
        +(dd==null?'':Math.abs(dd)<.5?'stable depuis hier':dd>0?'se pentifie ('+mtPb(dd)+')':'s’aplatit ('+mtPb(dd)+')')+'</small></span>'
      +'<b>'+mtPb(Math.round(e*10)/10)+'</b>'+sp+'</div>';
  }).join('')+'</div>';
}
function mtB_oblig(el,x){
  var now=Date.now(),D=MT.oblig.d,T=D&&D.taux,P=mtPref(),E=mtOblEtat(now);
  if(x)x.innerHTML=E?'<span class="mt-pil'+(E.cls?' '+E.cls:'')+'" data-tip="'+esc(E.tip)+'">'+esc(E.txt)+'</span>':'';
  if(!T){el.innerHTML=mtAttente(MT.oblig.err,'Les rendements ne répondent pas. Nouvel essai dans 2 minutes.');MT.oblSig='';return}
  var k=T[P.obl.k]?P.obl.k:T['10']?'10':MT_OBL.filter(function(z){return T[z[0]]}).map(function(z){return z[0]})[0],u=P.obl.u,H=MT.histo['1A'];
  if(!k){el.innerHTML=mtAttente(true);return}
  // La série du graphique (elle lance sa lecture) ; une unité de la journée vient d'api/taux q=serie, Jour et Semaine du Trésor.
  var intra=!!MT_UNI_INTRA[u],S=mtOblSerie(k,u),Hu=MT.histo[u==='1wk'?'10A':'2A'],Su=intra?MT.oblU[k+'|'+u]:null;
  // Redessiné seulement quand quelque chose a changé (le graphique garde son survol et sa place entre deux relevés).
  var sig=[MT.oblig.t,H&&H.t,intra?mtSigB(Su&&Su.d)+(Su&&Su.err?'!':''):Hu&&Hu.t,k,u,MT.oblig.err,E&&E.k].join('|');
  if(sig===MT.oblSig&&el.querySelector('.mt-ob'))return;MT.oblSig=sig;
  var kk=MT_OBL.filter(function(z){return z[0]===k})[0],q=T[k];
  // Une unité de la journée : la variation de la séance, face à la clôture d'avant. Jour et Semaine : celle de la période
  // affichée (mtOblVue la tient à jour quand on fait glisser le graphique) ; d'abord sur les dernières séances (le
  // graphique est à droite des échéances dès 720 px : la moitié du bloc).
  var V=S?mtOblVar(S,u,S.pts.length-mtUniN(el.clientWidth>=720?el.clientWidth/2:el.clientWidth),S.pts.length-1,q):null,dp=V&&V.dp,lib=V?V.lib:'';
  var h='<div class="mt-ob">'
    +'<div class="mt-ob-a">'+mtOblLignesHTML(T,k)
      +'<div class="mt-ob-gh"><div class="mt-ob-gt"><b>'+kk[1]+'</b><span>'+mtTx(q.p,3)+'</span>'
        +(dp!=null?'<em class="'+(dp>0.05?'hausse':dp<-0.05?'baisse':'')+'">'+(dp>0.05?'▲ ':dp<-0.05?'▼ ':'')+mtPb(dp)+' <small>'+esc(lib)+'</small></em>':'')+'</div>'
        +mtUniRail('obl-u',u,'mtOblUni(','Unité de temps du graphique')+'</div>'
      +'<div class="mt-g mt-ob-g" id="mt-ob-g">'+(S?'<div class="mt-g-c"></div><div class="mt-g-leg" aria-live="off"></div>'
        :intra?mtAttente(Su&&Su.err,'Les rendements de la séance ne répondent pas. Nouvel essai dans une minute.')
        :mtAttente(Hu&&Hu.err,'L’historique du Trésor ne répond pas. Nouvel essai dans quelques minutes.'))+'</div>'
    +'</div>'
    +'<div class="mt-ob-b">'
      +'<div class="mt-ob-cb"><div class="mt-st"><span>La courbe des taux</span><em>3 mois → 30 ans</em></div>'
      +(H&&H.d?mtOblCourbeHTML(H.d.courbe,T):mtAttente(H&&H.err,'L’historique du Trésor ne répond pas.'))+'</div>'
      +'<div class="mt-ob-pe"><div class="mt-st"><span>Les pentes</span><em>'+(H&&H.d?'sur un an':'')+'</em></div>'+mtOblPentesHTML(T)+'</div>'
    +'</div>'
  +'</div>';
  var mw=MT_OBL.some(function(z){return T[z[0]]&&T[z[0]].src==='marketwatch'}),yh=MT_OBL.some(function(z){return T[z[0]]&&T[z[0]].src==='yahoo'});
  h+='<p class="mt-src">'+(E&&E.k==='tresor'?'Rendements : la courbe du Trésor américain (taux de clôture).':'Rendements en séance : '+(mw&&yh?'MarketWatch et Yahoo':mw?'MarketWatch':'Yahoo')+', '+esc(E?E.court:'')+'.')
    // La source du graphique en bref (le détail dans sa bulle) : la place manque dans un bloc étroit.
    +(S&&intra?' Graphique : <span data-tip="'+esc(S.src==='yahoo'?'L’indice de rendement du CBOE ('+(S.s||MT_OBL_Y[k]||'')+'), pendant sa séance de Chicago · heure de Paris'
      :'Les cinq dernières séances, presque 24 h sur 24 · heure de Paris')+'">'+(S.src==='yahoo'?'Yahoo ('+esc(S.s||MT_OBL_Y[k]||'')+')':'MarketWatch')+'</span>.':'')
    +' '+(S&&!intra?'Graphique, historique':'Historique')+', courbe et pentes : clôtures officielles du Trésor américain'+(H&&H.d?' (dernière séance publiée : '+esc(mtDateC(H.d.courbe.der.d,{weekday:'short',day:'numeric',month:'short'}))+')':'')+'.'
    +(MT.oblig.t?' Relu à '+mtHM(MT.oblig.t):'')+(MT.oblig.err?' · <span class="ambre">dernier essai sans réponse</span>':'')+'</p>';
  el.innerHTML=h;
  // Le graphique : la couleur du bloc, l'heure de Paris, les taux au millième ; il s'ouvre sur les dernières bougies et
  // garde sa place quand on l'a fait glisser (cle) ; Jour et Semaine : la variation suit la période affichée (vue).
  var g=el.querySelector('#mt-ob-g .mt-g-c');
  if(g&&S&&typeof mtGraphe==='function')mtGraphe(g,{series:[{pts:S.pts,coul:MT_BLOCS.oblig.c}],temps:S.temps,f:u==='1wk'?'S':'',fmt:function(v){return mtTx(v,3)},base:intra?S.pc:null,
    leg:el.querySelector('#mt-ob-g .mt-g-leg'),nom:kk[1],unite:u,cle:'oblig|'+k+'|'+u,vue:intra?null:function(info){mtOblVue(el,S,info)}});
}
// Pour le briefing : la Fed quand la réunion approche ; le 10 ans quand il bouge, la courbe quand elle est inversée.
function mtFedBrief(now){
  var r=mtFedReunions(now)[0];if(!r)return null;
  var ts=mtNyMs(r.date,840),dj=(ts-now)/864e5,top=mtFedTop(r),ajd=mtParts(ts,'Europe/Paris').iso===mtParts(now,'Europe/Paris').iso;
  return {p:ajd?92:dj<=2?72:dj<=7?50:22,h:'Fed '+(ajd?'<b>aujourd’hui à '+mtHM(ts)+'</b>':'le <b>'+esc(mtDateC(r.date))+'</b>')+' : '+top[1].toLowerCase()+' <b>'+mtProba(r[top[0]])+'</b>'};
}
function mtOblBrief(){
  var O=MT.oblig.d&&MT.oblig.d.taux;if(!O||!O['10']||O['10'].pc==null)return null;
  var d=(O['10'].p-O['10'].pc)*100,a=Math.abs(d),L=['10 ans <b>'+mtTx(O['10'].p,3)+'</b> ('+mtPb(d)+')'],p=a>=8?74:a>=5?52:18;
  if(O['2']&&O['10'].p-O['2'].p<0){L.push('courbe 2 – 10 ans inversée');p=Math.max(p,40)}
  return {p:p,h:L.join(' · ')};
}
// Les deux ensemble (l'ancien bloc « Les taux »), pour qui les lit encore.
function mtTauxBrief(now){var a=mtFedBrief(now),b=mtOblBrief(now),L=[a,b].filter(Boolean);return L.length?{p:Math.max.apply(null,L.map(function(z){return z.p})),h:L.map(function(z){return z.h}).join(' · ')}:null}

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

/* ══════════ La carte thermique du Nasdaq 100 ══════════
   Au design de Minotor (demande de l'utilisateur, 29 octobre 2026 : « refais-moi la carte thermique du Nasdaq en t'appuyant
   sur notre design à nous » ; elle remplace le dessin d’un autre site du 18 octobre) : posée à même le bloc, sans cadre ; en
   tête, la largeur du marché (hausses, baisses, et leur poids en barre pleine) ou le secteur ouvert (« ‹ Tous ») ; les valeurs
   rangées par secteur, chacun sous son en-tête « Secteur › » (un clic l'ouvre en grand, « ‹ Tous » ou Échap y ramène) ; la
   surface d'une case = la capitalisation, sa couleur = la variation du jour en sept paliers pleins, ceux de la carte des
   séances des Statistiques (l'équilibre de −0,5 à +0,5 % au gris d'Apple, puis trois paliers de rouge et de vert, au pas qui
   couvre 95 % des valeurs du jour) ; des cases arrondies, le symbole en demi-gras et la variation dessous, à la taille de la
   case, coupés en « ... » quand ils ne tiennent pas. Le pavage « squarified » (Bruls, Huizing et van Wijk) : d'abord les
   secteurs, puis les valeurs dans chacun. Au survol, la case cerclée de blanc, son secteur d'un anneau et la bulle de verre
   du bas (le nom, la variation, le prix, la capitalisation) ; la légende, une capsule de sept segments, masque ou rend un
   palier ; + / − / recadrer (et ⌘ ou Ctrl + molette, le pincement d'un pavé tactile) agrandissent la carte, qu'on fait
   glisser. La molette seule fait défiler la salle.
   Les logos des entreprises et le choix du marché (demande de l'utilisateur, 31 octobre 2026 : « ajouter les logos sur les
   cartes thermiques, que ce soit le Nasdaq, le Kospi et autre ») : chaque case porte le logo de son entreprise dans une
   pastille ronde blanche — au-dessus du symbole dans une grande case, à sa gauche dans une case large et basse, seul dans une
   petite case (20 px au moins) —, la bulle aussi ; un logo qui manque devient un monogramme gris (l'initiale). Les logos
   sont servis par Minotor (api/marche q=logo : PNG, JPEG ou WebP vérifiés, jamais de SVG, 30 jours au CDN) ; le texte des
   cases ne change pas (les images ont alt=""). Le marché se choisit en tête de la carte : Nasdaq 100 (par défaut), S&P 500,
   Dow Jones, Kospi, Nikkei 225, DAX, CAC 40 (api/marche q=carte, la même forme que q=ndx) ; une capsule en tête de la carte
   et la légende disent la séance de la place, à l'heure de Paris. */
// Les secteurs (leur nom à l'écran) et le secteur de chaque valeur ; une valeur inconnue (un nouvel entrant) va dans « Divers ».
var MT_HM_SECT={et:'Technologie électronique',ts:'Services technologiques',rt:'Commerce de détail',co:'Communications',
  cd:'Biens de consommation durables',ht:'Technologie de la santé',pm:'Producteurs-fabricants',cs:'Services au consommateur',
  cn:'Produits de consommation non durables',cm:'Services commerciaux',ut:'Services publics',pi:'Industries de transformation',
  tr:'Transports',is:'Services industriels',ds:'Services de distribution',fi:'Finance',em:'Minéraux énergétiques',
  hs:'Services de santé',nm:'Minéraux non énergétiques',di:'Divers'};
var MT_HM_VAL={
  et:'NVDA AAPL AVGO MU AMD ASML INTC CSCO TXN ARM KLAC MRVL ADI SNDK QCOM STX WDC MPWR NXPI TER ALAB MCHP AXON RKLB HONA ON GFS SMCI',
  ts:'GOOGL GOOG MSFT META PLTR NFLX PANW CRWD FTNT ADP ADBE APP DDOG CDNS SNPS INTU ADSK TRI WDAY NBIS PAYX TTWO ROP CRWV ZS TEAM MDB TTD CTSH EA ANSS',
  rt:'AMZN WMT COST PDD MELI ROST ORLY CPRT JD DLTR EBAY LULU',co:'SPCX TMUS',cd:'TSLA',
  ht:'AMGN GILD ISRG VRTX MRNA REGN IDXX DXCM GEHC ALNY AZN BIIB ILMN',pm:'LRCX AMAT LITE PCAR HON',
  cs:'BKNG SBUX ABNB MAR CMCSA CHTR WBD SIRI',cn:'PEP MNST MDLZ CCEP KDP KHC',cm:'SHOP CTAS PYPL',ut:'CEG AEP XEL EXC',
  pi:'LIN',tr:'CSX DASH ODFL',is:'BKR FER',ds:'FAST',fi:'MSTR',em:'FANG'};
var MT_HM_DE=null;
function mtHmSecteur(s){
  // Un autre marché que le Nasdaq 100 : le secteur vient avec chaque valeur (api/marche q=carte, les mêmes clés).
  var mk=mtHmMkCle();
  if(mk!=='ndx'){
    var D=mtHmSrc(mk).d;if(!D)return 'di';
    if(!D._sec){D._sec={};(D.rows||[]).forEach(function(x){D._sec[x.s]=MT_HM_SECT[x.sec]?x.sec:'di'})}
    return D._sec[s]||'di';
  }
  if(!MT_HM_DE){MT_HM_DE={};Object.keys(MT_HM_VAL).forEach(function(k){MT_HM_VAL[k].split(' ').forEach(function(x){MT_HM_DE[x]=k})})}
  return MT_HM_DE[s]||'di';
}
// Le pavage : L = [{v (la surface voulue), …}] ; rend [{o, x, y, w, h}] dans le rectangle (x, y, w, h).
function mtPaver(L,x,y,w,h){
  var out=[],tot=0;L.forEach(function(o){tot+=o.v});
  if(!(tot>0)||w<=0||h<=0)return out;
  var k=w*h/tot,reste=L.filter(function(o){return o.v>0}).sort(function(a,b){return b.v-a.v}).map(function(o){return {o:o,a:o.v*k}}),rang=[];
  var pire=function(R,c){var s=0,mx=0,mn=Infinity;R.forEach(function(r){s+=r.a;if(r.a>mx)mx=r.a;if(r.a<mn)mn=r.a});return Math.max(c*c*mx/(s*s),s*s/(c*c*mn))};
  var poser=function(){
    var s=0;rang.forEach(function(r){s+=r.a});
    if(w>=h){var l=s/h,yy=y;rang.forEach(function(r){var hh=r.a/l;out.push({o:r.o,x:x,y:yy,w:l,h:hh});yy+=hh});x+=l;w-=l}
    else{var t=s/w,xx=x;rang.forEach(function(r){var ww=r.a/t;out.push({o:r.o,x:xx,y:y,w:ww,h:t});xx+=ww});y+=t;h-=t}
    rang=[];
  };
  while(reste.length){
    var c=Math.min(w,h);
    if(!rang.length||pire(rang.concat([reste[0]]),c)<=pire(rang,c))rang.push(reste.shift());
    else poser();
  }
  if(rang.length)poser();
  return out;
}
// Les valeurs de la carte : Alphabet ne compte qu'une fois (GOOGL porte la capitalisation de toute l'entreprise, GOOG s'efface).
function mtHmValeurs(D){
  var R=(D&&D.rows||[]).filter(function(x){return x&&x.s&&x.cap>0&&x.pct!=null&&isFinite(x.pct)});
  if(R.some(function(x){return x.s==='GOOGL'}))R=R.filter(function(x){return x.s!=='GOOG'});
  return R;
}
// Les sept paliers (0 à 6 ; 3 = l'équilibre) : leurs couleurs sont dans trading.css (.c0 … .c6, et en clair dans clair.css) ;
// le pas, le plus petit qui couvre 95 % des variations du jour.
var MT_HM_PAS=[.5,1,1.5,2,2.5,3,4,5,7.5,10,15,20];
function mtHmPas(R){
  var A=R.map(function(x){return Math.abs(x.pct)}).sort(function(a,b){return a-b}),q=A.length?A[Math.min(A.length-1,Math.floor(.95*A.length))]:0;
  for(var i=0;i<MT_HM_PAS.length;i++)if(.5+3*MT_HM_PAS[i]>=q)return MT_HM_PAS[i];
  return MT_HM_PAS[MT_HM_PAS.length-1];
}
function mtHmCran(p,w){var a=Math.abs(p);if(!(a>.5))return 3;var n=Math.min(3,Math.ceil((a-.5)/w-1e-9));return p>0?3+n:3-n}
// « −1,43% », « +0,43% » ; la légende, sans signe plus ni zéros inutiles (« 1,75% », « 0% »).
function mtHmPct(p,leg){
  var t=Math.abs(p).toLocaleString('fr-FR',leg?{maximumFractionDigits:2}:{minimumFractionDigits:2,maximumFractionDigits:2});
  return (p<0?'−':p>0&&!leg?'+':'')+t+'%';
}
// La capitalisation en milliards, comme on la dit en français (« 4 976 Md$ », « 394,8 Md$ »), dans la monnaie du marché
// (« 425 000 Md₩ », « 44 000 Md¥ », « 290 Md€ ») ; approchée (« ≈ ») hors du Nasdaq 100 : cours × nombre d'actions de la table.
var MT_HM_DEV={USD:['$',2,2],EUR:['€',2,2],KRW:['₩',0,0],JPY:['¥',0,1]};
function mtHmCap(c,dev,env){
  var u=(MT_HM_DEV[dev]||MT_HM_DEV.USD)[0],pre=env?'≈ ':'';
  if(c>=1e9){var m=c/1e9;return pre+m.toLocaleString('fr-FR',{maximumFractionDigits:m>=1000?0:1})+' Md'+u}
  if(c>=1e6)return pre+Math.round(c/1e6).toLocaleString('fr-FR')+' M'+u;
  return pre+Math.round(c).toLocaleString('fr-FR')+' '+u;
}
function mtHmPrix(p,dev){var d=MT_HM_DEV[dev]||MT_HM_DEV.USD;return p>0?p.toLocaleString('fr-FR',{minimumFractionDigits:d[1],maximumFractionDigits:d[2]})+' '+d[0]:'—'}
// Un texte à la largeur qu'il a : entier, sinon coupé en « ... » (au moins un caractère, sauf pour un en-tête : « ... » seul).
function mtHmCtx(){if(!MT.hmCtx)MT.hmCtx=document.createElement('canvas').getContext('2d');return MT.hmCtx}
function mtHmCoupe(ctx,t,max,min){
  if(max<=0)return '';
  if(ctx.measureText(t).width<=max)return t;
  for(var n=t.length-1;n>=(min==null?1:min);n--){var s=t.slice(0,n).replace(/\s+$/,'')+'...';if(ctx.measureText(s).width<=max)return s}
  return '';
}
var MT_HM_SVG={
  chev:'<svg viewBox="0 0 5 8" aria-hidden="true"><path d="M.8.8 4.2 4 .8 7.2" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  tous:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5 8 12l6.5 6.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  plus:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6v12M6 12h12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  moins:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  cadre:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9.5V5h4.5M14.5 5H19v4.5M19 14.5V19h-4.5M9.5 19H5v-4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};
/* ── Les marchés de la carte ──
   Le Nasdaq 100 par défaut (sa source et son dessin ne changent pas), puis le S&P 500 (ses 80 plus grosses valeurs), le Dow
   Jones (les 30), le Kospi et le Nikkei 225 (leurs 40 plus grosses), le DAX et le CAC 40 (les 40) : api/marche q=carte, la même
   forme que q=ndx, les tables des valeurs restant côté serveur. Le choix se fait en tête de la carte (un sélecteur segmenté
   d'Apple, qui défile au doigt quand la place manque) et reste dans les réglages de la salle (pref.carteM). k = la clé, c = le
   nom court du sélecteur, l = le nom, du = « du Nasdaq 100 », v = la place, tz = son fuseau, s = ses séances en minutes de la
   place (Tokyo s'arrête à midi), dev = sa monnaie, qui = ce que montre la carte. */
var MT_HM_MK=[
  {k:'ndx',c:'Nasdaq',l:'Nasdaq 100',du:'du Nasdaq 100',v:'New York',tz:'America/New_York',s:[[570,960]],dev:'USD',qui:'Les cent valeurs du Nasdaq 100'},
  {k:'sp500',c:'S&P',l:'S&P 500',du:'du S&P 500',v:'New York',tz:'America/New_York',s:[[570,960]],dev:'USD',qui:'Les quatre-vingts plus grosses valeurs du S&P 500'},
  {k:'dow',c:'Dow',l:'Dow Jones',du:'du Dow Jones',v:'New York',tz:'America/New_York',s:[[570,960]],dev:'USD',qui:'Les trente valeurs du Dow Jones'},
  {k:'kospi',c:'Kospi',l:'Kospi',du:'du Kospi',v:'Séoul',tz:'Asia/Seoul',s:[[540,930]],dev:'KRW',qui:'Les quarante plus grosses valeurs du Kospi'},
  {k:'nikkei',c:'Nikkei',l:'Nikkei 225',du:'du Nikkei 225',v:'Tokyo',tz:'Asia/Tokyo',s:[[540,690],[750,930]],dev:'JPY',qui:'Les quarante plus grosses valeurs du Nikkei 225'},
  {k:'dax',c:'DAX',l:'DAX',du:'du DAX',v:'Francfort',tz:'Europe/Berlin',s:[[540,1050]],dev:'EUR',qui:'Les quarante valeurs du DAX'},
  {k:'cac',c:'CAC',l:'CAC 40',du:'du CAC 40',v:'Paris',tz:'Europe/Paris',s:[[540,1050]],dev:'EUR',qui:'Les quarante valeurs du CAC 40'}
];
// Sans prototype : une clé gardée qui serait « constructor » ou « toString » n'est pas un marché.
var MT_HM_MK_DE=Object.create(null);MT_HM_MK.forEach(function(M){MT_HM_MK_DE[M.k]=M});
// Les données des autres marchés (le Nasdaq 100 garde MT.ndx) et les logos déjà vus, bons (logosEnt) ou manquants (logosEntKo,
// l'heure de l'échec : le monogramme reste 15 min sans redemander), gardés le temps de la page.
MT.hmM=MT.hmM||{};MT.logosEnt=MT.logosEnt||{};MT.logosEntKo=MT.logosEntKo||{};
// Le marché choisi. Les réglages ne sont lus ici que s'ils l'ont déjà été (mtPref les nettoie avec les autres modules) ; sinon,
// la clé est lue telle quelle, sans rien garder.
function mtHmMkCle(){
  var P=MT.pref,k=P?P.carteM:null;
  if(!P){try{k=(JSON.parse(localStorage.getItem(MT_CLE)||'{}')||{}).carteM}catch(_){k=null}}
  return MT_HM_MK_DE[k]?k:'ndx';
}
function mtHmMk(k){return MT_HM_MK_DE[k||mtHmMkCle()]||MT_HM_MK[0]}
function mtHmSrc(k){k=k||mtHmMkCle();return k==='ndx'?MT.ndx:(MT.hmM[k]||(MT.hmM[k]={d:null,err:false,t:0,enCours:false}))}
// Le titre du bloc suit le marché (« La carte thermique du Kospi ») : l'en-tête, Personnaliser et le lecteur d'écran le lisent ici.
Object.defineProperty(MT_BLOCS.carte,'t',{configurable:true,enumerable:true,get:function(){return 'La carte thermique '+mtHmMk().du}});
function mtHmTitre(){
  var b=document.getElementById('mt-b-carte');if(!b)return;
  var t=MT_BLOCS.carte.t,h=b.querySelector('.mt-b-h h3'),av=b.getAttribute('aria-label');
  if(h&&h.textContent!==t)h.textContent=t;
  if(av&&av!==t){b.setAttribute('aria-label',t);b.querySelectorAll('[aria-label]').forEach(function(e){var a=e.getAttribute('aria-label');if(a.indexOf('« '+av+' »')>=0)e.setAttribute('aria-label',a.split('« '+av+' »').join('« '+t+' »'))})}
}
// Choisir un marché : la carte se redessine sur ses valeurs (relues si elles ont plus d'une minute) ; l'état de la carte (secteur
// ouvert, agrandissement, paliers masqués) repart de zéro ; un lecteur d'écran entend le marché choisi.
function mtHmMarche(k){
  if(!MT_HM_MK_DE[k])return;
  var P=mtPref();if(mtHmMkCle()===k)return;
  P.carteM=k;mtGarder();
  MT.carteV=null;
  var S=mtHmSrc(k);
  mtHmTitre();
  if(!S.d||Date.now()-S.t>60e3)mtNdx();
  mtRendreBloc('carte');
  if(typeof mtVif==='function'){var M=mtHmMk(k);mtVif('La carte '+M.du+(S.d?' : '+mtHmValeurs(S.d).length+' valeurs. '+mtHmSeanceTxt(M,mtHmSeance(M,Date.now(),S.d),Date.now()).ph+'.':' arrive.'))}
}
// Le sélecteur : un groupe de boutons radio (← → Début Fin, le focus suit : mtRailTouche), posé une fois puis mis à jour sur place
// (son défilement reste) ; le nom court dans un bloc étroit, le nom entier dans un bloc large ; la bulle dit la place.
function mtHmMkHTML(k){
  return '<div class="mt-hm-mk-w" onscroll="mtHmMkBords(this)"><div class="mt-rail petit mt-hm-mk" role="radiogroup" aria-label="Le marché de la carte" onkeydown="mtRailTouche(event)">'
    +MT_HM_MK.map(function(M){var on=M.k===k;
      return '<button type="button" role="radio" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" class="'+(on?'on':'')+'" data-mk="'+M.k+'" data-mf="hm-mk-'+M.k+'" aria-label="'+esc(M.l)+'" data-tip="'+esc(M.l+' · séance de '+M.v)+'" onclick="mtHmMarche(\''+M.k+'\')">'
        +'<span class="c" aria-hidden="true">'+esc(M.c)+'</span><span class="l" aria-hidden="true">'+esc(M.l)+'</span></button>'}).join('')
    +'</div></div>';
}
function mtHmMkMaj(w,k){
  [].forEach.call(w.querySelectorAll('button[data-mk]'),function(b){var on=b.dataset.mk===k;
    if(b.classList.contains('on')!==on){b.classList.toggle('on',on);b.setAttribute('aria-checked',String(on));b.tabIndex=on?0:-1}});
  mtHmMkPoser(w);
}
// Le marché choisi reste en vue dans le sélecteur qui défile ; les bords qui cachent un marché s'effacent en fondu. Sa place se
// mesure dans le sélecteur (son offsetParent : position relative, trading.css), sans tenir compte du défilement. Rien pendant la
// passe de mesure de la grille, quand le bloc n'a pas encore sa largeur : le sélecteur se repose dès qu'il l'a (mtHmMkSuivre).
function mtHmMkPoser(w){
  var b=w.querySelector('button.on'),cw=w.clientWidth;
  if(b&&cw>=60&&w.scrollWidth>cw+1){
    var g=b.offsetLeft-(b.offsetParent===w?0:w.offsetLeft+w.clientLeft),d=g+b.offsetWidth;
    if(g<w.scrollLeft+8||d>w.scrollLeft+cw-8)w.scrollLeft=Math.max(0,g-(cw-b.offsetWidth)/2);
  }
  mtHmMkBords(w);
}
// Le sélecteur suit sa largeur (la grille posée, un bloc redimensionné, la fenêtre) : un seul observateur, pour le sélecteur de
// la salle ouverte (débranché à la fermeture).
function mtHmMkSuivre(w){
  if(!window.ResizeObserver)return;
  if(!MT.mkRo)MT.mkRo=new ResizeObserver(function(L){L.forEach(function(e){if(e.target.isConnected)mtHmMkPoser(e.target)})});
  MT.mkRo.disconnect();MT.mkRo.observe(w);
}
function mtHmMkBords(w){
  var x=w.scrollLeft,m=w.scrollWidth-w.clientWidth;
  w.classList.toggle('d-g',x>2);w.classList.toggle('d-d',m>2&&x<m-2);
}
/* ── La séance de la place, à l'heure de Paris ──
   {etat : 'ouvert' | 'pause' (Tokyo, à midi) | 'avant' (le jour même, avant l'ouverture) | 'ferme' | 'ferie', a : l'instant qui
   compte (la fin de la séance ou de la matinée, la reprise, l'ouverture)}. Un jour férié américain se lit dans l'agenda
   (mtFerieUS) ; ailleurs, une fois la séance commencée, la source le dit : sa séance du moment n'est pas celle d'aujourd'hui. */
function mtHmTzMs(iso,min,tz){
  var g=Date.UTC(+iso.slice(0,4),+iso.slice(5,7)-1,+iso.slice(8,10),Math.floor(min/60),min%60);
  var ms=g-mtDecalage(g,tz)*60000,o2=mtDecalage(ms,tz);
  return g-o2*60000;
}
function mtHmSeance(M,now,D){
  now=now||Date.now();
  var P=mtParts(now,M.tz),m=P.h*60+P.mi,S=M.s,us=M.tz==='America/New_York',ferie=false;
  var sem=function(iso){var w=mtWd(iso);return w>=1&&w<=5};
  var jo=function(iso){return sem(iso)&&!(us&&mtFerieUS(iso))};
  var a=function(iso,min){return mtHmTzMs(iso,min,M.tz)};
  // Un jour de semaine, jusqu'à la fin de sa séance. Le jour férié : à New York, l'agenda le dit d'avance (de minuit à la
  // clôture, heures de New York : à Paris, c'est le même jour) ; ailleurs, la source, cinq minutes après l'ouverture.
  if(sem(P.iso)&&m<S[S.length-1][1]){
    var o0=a(P.iso,S[0][0]);
    ferie=us?mtFerieUS(P.iso):!!(D&&D.reg&&D.reg.d&&m>=S[0][0]+5&&(+D.t||0)>o0+5*60e3&&mtParts(D.reg.d,M.tz).iso!==P.iso);
    if(!ferie)for(var i=0;i<S.length;i++){
      if(m<S[i][0])return i?{etat:'pause',a:a(P.iso,S[i][0])}:{etat:'avant',a:o0};
      if(m<S[i][1])return {etat:'ouvert',a:a(P.iso,S[i][1]),midi:i<S.length-1};
    }
  }
  var d=P.iso;for(var k=0;k<10;k++){d=mtIsoPlus(d,1);if(jo(d))break}
  return {etat:ferie?'ferie':'ferme',a:a(d,S[0][0])};
}
// « à 15:30 », « demain à 01:00 », « lundi à 01:00 » (heure de Paris).
function mtHmQuand(ms,now){
  var a=mtParts(ms,'Europe/Paris').iso,b=mtParts(now,'Europe/Paris').iso;
  return (a===b?'':a===mtIsoPlus(b,1)?'demain ':mtJourTxt(ms,{weekday:'long'})+' ')+'à '+mtHM(ms);
}
// L'état en tête de la carte (pil), la phrase de la légende (ph) et ce que dit la couleur des cases (coul) : la variation du
// jour pendant la séance, celle de la dernière séance quand la place est fermée.
function mtHmSeanceTxt(M,se,now){
  var q=mtHmQuand(se.a,now),de='Séance de '+M.v;
  if(se.etat==='ouvert')return {pil:'Ouvert',ph:de+' ouverte · '+(se.midi?'pause ':'ferme ')+q,coul:'variation du jour'};
  if(se.etat==='pause')return {pil:'En pause',ph:de+' en pause · reprend '+q,coul:'variation du jour'};
  return {pil:'Fermé',ph:de+' fermée'+(se.etat==='ferie'?' aujourd’hui (jour férié)':'')+' · '+(se.etat==='avant'?'ouvre ':'rouvre ')+q,coul:'variation de la dernière séance'};
}
/* ── Les logos des entreprises ──
   Une pastille ronde blanche (le logo, servi par Minotor : api/marche q=logo) ; un logo qui manque devient un monogramme gris
   (l'initiale du nom). Alphabet n'a qu'un logo (GOOG → GOOGL). Les images ont alt="" : le texte des cases et de la bulle ne
   change pas. Un logo déjà chargé paraît d'emblée (pas de fondu à chaque redessin de la carte). */
var MT_LOGO_ENT_V=1,MT_LOGO_ENT_ALIAS={GOOG:'GOOGL'},MT_LOGO_MONO={};
function mtLogoEntSym(s){s=String(s||'').toUpperCase();return MT_LOGO_ENT_ALIAS[s]||s}
function mtLogoEntURL(s){return '/api/marche?q=logo&s='+encodeURIComponent(mtLogoEntSym(s))+'&v='+MT_LOGO_ENT_V}
function mtLogoEntMono(l){
  l=String(l||'?').charAt(0).toUpperCase();
  return MT_LOGO_MONO[l]||(MT_LOGO_MONO[l]='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><circle cx="20" cy="20" r="20" fill="#E5E5EA"/>'
    +'<text x="20" y="20" dy=".36em" text-anchor="middle" font-family="-apple-system,BlinkMacSystemFont,\'Segoe UI\',Roboto,Helvetica,Arial,sans-serif" font-size="19" font-weight="700" fill="#48484A">'
    +l.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</text></svg>'));
}
function mtLogoEnt(x,d){
  var s=mtLogoEntSym(x&&x.s),l=(String(x&&x.n||'').match(/[A-Za-z0-9À-ÖØ-öø-ÿ]/)||s.match(/[A-Z0-9]/)||['?'])[0],st=' style="--d:'+d+'px"',ko=MT.logosEntKo[s];
  if(ko&&Date.now()-ko<9e5)return '<img class="mt-hm-lgo mono ok"'+st+' alt="" draggable="false" src="'+mtLogoEntMono(l)+'">';
  return '<img class="mt-hm-lgo'+(MT.logosEnt[s]?' ok':'')+'"'+st+' alt="" src="'+esc(mtLogoEntURL(s))+'" loading="lazy" decoding="async" draggable="false" data-s="'+esc(s)+'" data-l="'+esc(l)+'" onload="mtLogoEntOk(this)" onerror="mtLogoEntKo(this)">';
}
function mtLogoEntOk(i){if(i.classList.contains('mono'))return;MT.logosEnt[i.dataset.s]=1;i.classList.add('ok')}
function mtLogoEntKo(i){i.onerror=null;i.onload=null;MT.logosEntKo[i.dataset.s]=Date.now();delete MT.logosEnt[i.dataset.s];i.classList.add('mono','ok');i.src=mtLogoEntMono(i.dataset.l)}
function mtB_carte(el){
  var M=mtHmMk(),N=mtHmSrc(M.k),D=N.d,now=Date.now();
  // En tête, le sélecteur des marchés (posé une fois, mis à jour sur place) ; la séance de la place, en tête de la carte et dans
  // sa légende.
  var mk=el.querySelector(':scope>.mt-hm-mk-w');
  if(!mk){el.innerHTML=mtHmMkHTML(M.k);mk=el.firstChild;mtHmMkPoser(mk);mtHmMkSuivre(mk)}else mtHmMkMaj(mk,M.k);
  var se=mtHmSeance(M,now,D),st=mtHmSeanceTxt(M,se,now);
  mtHmTitre();
  // Le corps de la carte, sous le sélecteur (une carte qu'on retire ne suit plus la taille du bloc).
  var corps=function(h){var z0=el.querySelector('.mt-hm');if(z0&&z0._ro){z0._ro.disconnect();z0._ro=null}
    while(mk.nextSibling)el.removeChild(mk.nextSibling);mk.insertAdjacentHTML('afterend',h)};
  if(!D){
    if(!N.enCours&&(!N.t||now-N.t>20000))mtNdx();
    // L'attente et la source muette gardent la hauteur de la carte : la salle ne saute pas d'un marché à l'autre.
    corps('<div class="mt-carte mt-carte-att" role="status">'+(N.err?mtVide('Carte '+M.du+' indisponible pour l’instant','Les cours '+M.du+' ne répondent pas. Nouvel essai dans une minute.')
      :mtVide('La carte arrive…',M.qui+', leur poids et leur variation du jour.'))+'</div>');
    MT.carteZ=null;return;
  }
  var R=mtHmValeurs(D);
  var up=R.filter(function(x){return x.pct>0}).length,dn=R.filter(function(x){return x.pct<0}).length;
  var tri=R.slice().sort(function(a,b){return b.pct-a.pct}),h1=tri[0],b1=tri[tri.length-1];
  var resume=R.length+' valeurs : '+up+' en hausse, '+dn+' en baisse'+(h1?' ; plus forte hausse : '+(h1.n||h1.s)+' ('+mtHmPct(h1.pct)+')':'')+(b1&&b1!==h1?' ; plus forte baisse : '+(b1.n||b1.s)+' ('+mtHmPct(b1.pct)+')':'');
  var z=el.querySelector('.mt-hm');
  if(!z){
    // data-carre : le filet des coins de v12.js laisse les cases à leur arrondi (il en ferait des pastilles) ; data-casse : le
    // normaliseur de casse de la couche v2 laisse les symboles en capitales.
    corps('<div class="mt-carte" data-carre data-casse="non">'
        +'<div class="mt-hm-tete">'
          +'<div class="mt-hm-fil" hidden><button type="button" class="mt-hm-tous" data-mf="hm-tous" aria-label="Revenir à tous les secteurs" onclick="mtHmOuvrir(null)">'+MT_HM_SVG.tous+'<span>Tous</span></button>'
            +'<b class="mt-hm-sn"></b></div>'
          +'<div class="mt-hm-larg"></div><span class="mt-hm-st"></span></div>'
        +'<div class="mt-hm" role="group"><div class="mt-hm-sc"></div>'
          +'<div class="mt-hm-zm"><div class="mt-hm-zg"><button type="button" class="mt-hm-zb" data-mf="hm-zp" aria-label="Agrandir la carte" onclick="mtHmZoomer(1)">'+MT_HM_SVG.plus+'</button>'
            +'<button type="button" class="mt-hm-zb" data-mf="hm-zm" aria-label="Réduire la carte" onclick="mtHmZoomer(-1)">'+MT_HM_SVG.moins+'</button></div>'
            +'<button type="button" class="mt-hm-zb" data-mf="hm-zc" aria-label="Recadrer la carte" onclick="mtHmZoomer(0)">'+MT_HM_SVG.cadre+'</button></div>'
          +'<div class="mt-hm-b" aria-hidden="true"></div></div>'
        +'<div class="mt-hm-lg" role="group" aria-label="Légende : les paliers de variation (un clic masque ou rend un palier)"></div>'
      +'</div>'
      +'<p class="mt-src mt-hm-src"><span class="mt-hm-se"></span><span class="mt-hm-sl"></span></p>');
    z=el.querySelector('.mt-hm');
    mtHmLier(z);
  }
  z.setAttribute('aria-label','La carte '+M.du+', par secteur. '+resume+'. '+st.ph+'.');
  // L'état de la séance en tête de la carte (sa phrase dans la bulle) ; la légende : la séance de la place (« Séance de Séoul
  // fermée · rouvre lundi à 01:00 »), puis la source et ce que dit la couleur (la variation du jour, ou de la dernière séance).
  var sp=el.querySelector('.mt-hm-st');
  if(sp){sp.textContent=st.pil;sp.className='mt-hm-st '+se.etat;sp.setAttribute('data-tip',st.ph+' (heure de Paris)')}
  el.querySelector('.mt-hm-se').textContent=st.ph;
  el.querySelector('.mt-hm-sl').textContent='Carte Minotor · taille = capitalisation · couleur = '+st.coul+(N.t?' · mis à jour à '+mtHM(N.t):'')+(N.err?' · dernier essai sans réponse':'');
  MT.carteZ=z;
  mtCarteDessiner(z);
  if(!z._ro&&window.ResizeObserver){z._ro=new ResizeObserver(function(){mtCarteDessiner(z)});z._ro.observe(z)}
}
// La largeur du marché (de la carte entière ou du secteur ouvert) : les hausses et les baisses, puis leur poids — la part de
// la capitalisation en hausse, stable et en baisse — en barre pleine (le vert et le rouge d'Apple, le gris à l'équilibre).
function mtHmLargHTML(L){
  var up=0,dn=0,cu=0,cd=0,cz=0;
  L.forEach(function(x){if(x.pct>0){up++;cu+=x.cap}else if(x.pct<0){dn++;cd+=x.cap}else cz+=x.cap});
  var tot=cu+cd+cz;if(!tot)return '';
  var pc=function(v){return Math.round(v/tot*100)+' %'},seg=function(c,v){return v?'<i class="'+c+'" style="flex:'+(v/tot*100).toFixed(2)+' 1 0"></i>':''};
  var tip='Le poids en hausse : '+pc(cu)+(cz?' · stable : '+pc(cz):'')+' · en baisse : '+pc(cd)+' (la part de la capitalisation)';
  return '<span class="mt-hm-lt"><b class="lh">'+up+'</b> en hausse<span aria-hidden="true"> · </span><b class="lb">'+dn+'</b> en baisse</span>'
    +'<span class="mt-hm-lp" role="img" aria-label="'+esc(tip)+'" data-tip="'+esc(tip)+'">'+seg('lh',cu)+seg('le',cz)+seg('lb',cd)+'</span>';
}
// L'état de la carte (le temps d'une ouverture de la salle) : le secteur ouvert, l'agrandissement et le glissé, les paliers masqués.
function mtHmEtat(){if(!MT.carteV)MT.carteV={sect:null,k:1,ox:0,oy:0,cache:[]};return MT.carteV}
function mtHmBorner(V,W,H){V.ox=Math.max(0,Math.min(W*V.k-W,V.ox));V.oy=Math.max(0,Math.min(H*V.k-H,V.oy))}
function mtHmPose(z){var V=mtHmEtat(),sc=z.querySelector('.mt-hm-sc');if(sc)sc.style.transform='translate('+(-V.ox).toFixed(1)+'px,'+(-V.oy).toFixed(1)+'px)'}
function mtCarteDessiner(z,force){
  var mk=mtHmMkCle(),N=mtHmSrc(mk),D=N.d;if(!D||!z||!z.isConnected)return;
  var V=mtHmEtat(),car=z.parentNode,R=mtHmValeurs(D),w=mtHmPas(R),ici={};
  R.forEach(function(x){ici[mtHmSecteur(x.s)]=1});
  if(V.sect&&!ici[V.sect]){V.sect=null;V.k=1;V.ox=V.oy=0}
  var fil=car.querySelector('.mt-hm-fil');
  if(fil){if(fil.hidden!==!V.sect)fil.hidden=!V.sect;if(V.sect)fil.querySelector('.mt-hm-sn').textContent=MT_HM_SECT[V.sect]||''}
  car.classList.toggle('ouvert',!!V.sect);
  var lg=car.querySelector('.mt-hm-larg'),ls=mk+'|'+N.t+'|'+(V.sect||'')+'|'+R.length;
  if(lg&&lg._sig!==ls){lg._sig=ls;lg.innerHTML=mtHmLargHTML(V.sect?R.filter(function(x){return mtHmSecteur(x.s)===V.sect}):R)}
  mtHmLegendeRendre(car,w);
  var W=z.clientWidth,H=z.clientHeight;if(W<40||H<40)return;
  mtHmBorner(V,W,H);
  z.classList.toggle('agrandie',V.k>1.001);
  var sig=[mk,N.t,W,H,V.sect||'',V.k.toFixed(4),V.cache.join(','),R.length].join('|');
  if(!force&&z._sig===sig){mtHmPose(z);return}
  z._sig=sig;
  var ae=document.activeElement,mf=ae&&z.contains(ae)&&ae.getAttribute('data-mf');
  var ctx=mtHmCtx(),fam=getComputedStyle(z).fontFamily||'sans-serif',VW=W*V.k,VH=H*V.k,h='';
  var vis=R.filter(function(x){return V.cache.indexOf(mtHmCran(x.pct,w))<0});
  var n1=function(v){return v.toFixed(1)+'px'};
  // Une case : la police suit sa taille ; le symbole entier ou rien (son étiquette : le symbole sans sa place, ou le nom court à
  // Séoul et à Tokyo, où le symbole n'est qu'un numéro), la variation coupée en « −5,0... » au besoin ; une petite case garde le
  // symbole seul, une minuscule ne dit rien (mais reste : chaque valeur a sa case, même d'un pixel). L'arrondi suit la taille
  // (6 px, 3 px, puis presque net). Le logo, selon la place : au-dessus du symbole dans une grande case, à sa gauche dans une
  // case large et basse, seul dans une petite case (20 px au moins) qui n'a plus de texte, sinon rien (le texte d'abord).
  var tuile=function(x,X,Y,TW,TH,dx,dy){
    TW=Math.max(0,TW);TH=Math.max(0,TH);
    var f=TH>=166&&TW>=120?24:TH>=128&&TW>=96?18:TH>=88&&TW>=70?14:TH>=56&&TW>=52?12:11;
    var deux=f>11||TH>=30&&TW>=26,un=deux||TH>=14&&TW>=18,t='',p='',m=Math.min(TW,TH),lab=x.a||x.s,wt=0,lg='',cote=false;
    if(un){ctx.font='600 '+f+'px '+fam;wt=ctx.measureText(lab).width;t=wt<=TW-8?lab:'';if(t&&deux){ctx.font='500 '+(f*.86).toFixed(2)+'px '+fam;p=mtHmCoupe(ctx,mtHmPct(x.pct),TW-8,3)}}
    if(t){
      var dh=Math.max(16,Math.min(40,Math.round(m*.3))),pl=p?f*1.17:0,di=Math.round(f*1.25);
      if(dh*1.16+f*1.15+pl<=TH-8&&dh<=TW-10)lg=mtLogoEnt(x,dh);
      else if(di+4+wt<=TW-8&&Math.max(di,f*1.15)+pl<=TH-6){lg=mtLogoEnt(x,di);cote=true}
    }else if(m>=20)lg=mtLogoEnt(x,Math.min(26,Math.floor(m-6)));
    return '<div class="mt-hm-t c'+mtHmCran(x.pct,w)+(m>=36?'':m>=12?' m':' p')+'" data-s="'+esc(x.s)+'" aria-hidden="true" style="left:'+n1(X-dx)+';top:'+n1(Y-dy)+';width:'+n1(TW)+';height:'+n1(TH)+(t||p?';font-size:'+f+'px':'')+'">'
      +(cote?'<span class="mt-hm-l1">'+lg+'<b>'+esc(t)+'</b></span>':lg+(t?'<b>'+esc(t)+'</b>':''))+(p?'<i>'+esc(p)+'</i>':'')+'</div>';
  };
  if(V.sect){
    mtPaver(vis.filter(function(x){return mtHmSecteur(x.s)===V.sect}).map(function(x){return {v:x.cap,x:x}}),-1,-1,VW+2,VH+2)
      .forEach(function(c){h+=tuile(c.o.x,c.x+1,c.y+1,c.w-2,c.h-2,0,0)});
  }else{
    var S={};
    vis.forEach(function(x){var k=mtHmSecteur(x.s);(S[k]=S[k]||{k:k,v:0,L:[]}).L.push({v:x.cap,x:x});S[k].v+=x.cap});
    // Les secteurs à 3 px du bord et à 6 px l'un de l'autre (la place de l'anneau du survol) ; leurs cases à 2 px l'une de l'autre.
    mtPaver(Object.keys(S).map(function(k){return S[k]}),0,0,VW,VH).forEach(function(r){
      var G=r.o,nom=MT_HM_SECT[G.k]||G.k,lib='',sx=r.x+3,sy=r.y+3,sw=r.w-6,sh=r.h-6,tete=sh>=28&&sw>=12;
      // Un secteur trop petit pour ses marges (une seule petite valeur, sur un marché de quarante) : ses cases sans cadre.
      if(sw<=0||sh<=0){mtPaver(G.L,r.x,r.y,r.w,r.h).forEach(function(c){h+=tuile(c.o.x,c.x+.5,c.y+.5,c.w-1,c.h-1,0,0)});return}
      // L'en-tête (22 px) : le nom et son chevron, à la largeur du secteur (« Commerce de... › », puis « ... › ») ; trop étroit, la
      // place reste prise, sans nom ; un secteur trop bas n'a pas d'en-tête (ses cases prennent toute sa hauteur).
      if(tete){ctx.font='600 12px '+fam;lib=mtHmCoupe(ctx,nom,sw-18,0)}
      h+='<div class="mt-hm-s" data-k="'+G.k+'" style="left:'+n1(sx)+';top:'+n1(sy)+';width:'+n1(sw)+';height:'+n1(sh)+'">'
        +(tete?'<button type="button" class="mt-hm-h" data-k="'+G.k+'" data-mf="hm-'+G.k+'" aria-label="'+esc(nom+' : '+G.L.length+' valeur'+(G.L.length>1?'s':'')+'. Ouvrir le secteur en grand')+'" onclick="mtHmOuvrir(this.dataset.k)">'
          +(lib?'<span>'+esc(lib)+'</span>'+MT_HM_SVG.chev:'')+'</button>':'');
      mtPaver(G.L,sx-1,sy+(tete?21:-1),sw+2,sh-(tete?20:-2)).forEach(function(c){h+=tuile(c.o.x,c.x+1,c.y+1,c.w-2,c.h-2,sx,sy)});
      h+='</div>';
    });
  }
  var sc=z.querySelector('.mt-hm-sc');
  sc.style.width=n1(VW);sc.style.height=n1(VH);sc.innerHTML=h;
  mtHmPose(z);
  if(z._bs){var bx=R.find(function(x){return x.s===z._bs});mtHmBulle(z,bx&&V.cache.indexOf(mtHmCran(bx.pct,w))<0&&(!V.sect||mtHmSecteur(bx.s)===V.sect)?bx:null,true)}
  if(mf&&document.activeElement!==ae){var n=z.querySelector('[data-mf="'+mf+'"]');if(n)try{n.focus({preventScroll:true})}catch(_){}}
}
// La légende : une capsule de sept segments, chacun à la couleur de son palier et un bouton qui masque ou rend ses valeurs
// (la carte se repave sans elles) ; masqué, le segment passe au gris.
function mtHmLegendeRendre(car,w){
  var lg=car.querySelector('.mt-hm-lg');if(!lg)return;
  var V=mtHmEtat(),sig=w+'|'+V.cache.join(',');if(lg._sig===sig)return;lg._sig=sig;
  var ae=document.activeElement,af=ae&&lg.contains(ae)?ae.getAttribute('data-i'):null;
  var c=[.5+.5*w,.5+1.5*w,.5+2.5*w],b=[.5,.5+w,.5+2*w],sg=function(v){return (v>0?'+':'')+mtHmPct(v,1)};
  var lab=[-c[2],-c[1],-c[0],0,c[0],c[1],c[2]];
  var tip=['Moins de '+sg(-b[2]),sg(-b[2])+' à '+sg(-b[1]),sg(-b[1])+' à '+sg(-b[0]),sg(-b[0])+' à '+sg(b[0]),sg(b[0])+' à '+sg(b[1]),sg(b[1])+' à '+sg(b[2]),'Plus de '+sg(b[2])];
  lg.innerHTML=lab.map(function(v,i){var on=V.cache.indexOf(i)<0;
    return '<button type="button" class="mt-hm-li c'+i+(on?'':' off')+'" data-i="'+i+'" data-mf="hm-l'+i+'" aria-pressed="'+on+'" data-tip="'+esc(tip[i])+'" aria-label="'+esc(tip[i]+(on?' : affiché. Masquer ce palier':' : masqué. Afficher ce palier'))+'" onclick="mtHmLegende(this)">'
      +'<span>'+mtHmPct(v,1)+'</span></button>'}).join('');
  if(af!=null){var n=lg.querySelector('[data-i="'+af+'"]');if(n)try{n.focus({preventScroll:true})}catch(_){}}
}
function mtHmLegende(b){
  var i=+b.dataset.i,V=mtHmEtat(),j=V.cache.indexOf(i);
  if(j<0)V.cache.push(i);else V.cache.splice(j,1);
  V.cache.sort();
  var z=MT.carteZ;if(z&&z.isConnected)mtCarteDessiner(z,true);
}
// La bulle du bas, en verre : le symbole et le nom, puis la variation (en vert ou en rouge), le prix et la capitalisation de la
// case survolée (ou touchée).
function mtHmVal(s){var D=mtHmSrc().d;return D?mtHmValeurs(D).find(function(x){return x.s===s})||null:null}
function mtHmBulle(z,x,rendre){
  var b=z.querySelector('.mt-hm-b');if(!b)return;
  if(!x){b.classList.remove('on');z._bs='';return}
  if(!rendre&&z._bs===x.s&&b.classList.contains('on'))return;
  z._bs=x.s;
  // Le logo et l'étiquette de la case, le nom ; le prix dans la monnaie du marché, la capitalisation approchée hors du Nasdaq 100.
  var M=mtHmMk(),lab=x.a||x.s;
  b.innerHTML='<span class="mt-hm-bt">'+mtLogoEnt(x,32)+'<span class="mt-hm-bx"><b class="mt-hm-bn">'+esc(lab)+'</b>'+(x.n&&x.n!==lab?'<small>'+esc(x.n)+'</small>':'')+'</span></span>'
    +'<span class="mt-hm-bi"><em>Variation</em><b class="'+(x.pct>0?'lh':x.pct<0?'lb':'')+'">'+mtHmPct(x.pct)+'</b></span>'
    +'<span class="mt-hm-bi"><em>Prix</em><b>'+mtHmPrix(x.p,M.dev)+'</b></span>'
    +'<span class="mt-hm-bi"><em>Capitalisation</em><b>'+mtHmCap(x.cap,M.dev,M.k!=='ndx')+'</b></span>';
  b.classList.add('on');
}
// Les gestes : survoler (la bulle), toucher (la bulle reste), cliquer une case (son secteur en grand), glisser la carte
// agrandie, ⌘ ou Ctrl + molette (et le pincement d'un pavé tactile) pour agrandir autour du pointeur.
function mtHmLier(z){
  z.addEventListener('pointermove',function(e){
    var P=z._pan;
    if(P&&e.pointerId===P.id){
      var dx=e.clientX-P.x,dy=e.clientY-P.y,V=mtHmEtat();
      if(!P.bouge&&Math.abs(dx)+Math.abs(dy)<4)return;
      if(!P.bouge){P.bouge=true;z.classList.add('glisse');mtHmBulle(z,null)}
      V.ox=P.ox-dx;V.oy=P.oy-dy;mtHmBorner(V,z.clientWidth,z.clientHeight);mtHmPose(z);return;
    }
    if(e.pointerType!=='mouse')return;
    var t=e.target.closest&&e.target.closest('.mt-hm-t');
    mtHmBulle(z,t?mtHmVal(t.dataset.s):null);
  });
  z.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse'&&!z._pan)mtHmBulle(z,null)});
  z.addEventListener('pointerdown',function(e){
    if(e.target.closest('button'))return;
    if(e.pointerType!=='mouse'){var t=e.target.closest('.mt-hm-t');mtHmBulle(z,t?mtHmVal(t.dataset.s):null)}
    if(e.pointerType==='mouse'&&e.button===0&&mtHmEtat().k>1.001){
      var V=mtHmEtat();z._pan={x:e.clientX,y:e.clientY,ox:V.ox,oy:V.oy,id:e.pointerId,bouge:false};
      try{z.setPointerCapture(e.pointerId)}catch(_){}
    }
  });
  var fin=function(){if(!z._pan)return;if(z._pan.bouge)z._glisseFin=Date.now();z._pan=null;z.classList.remove('glisse')};
  z.addEventListener('pointerup',fin);z.addEventListener('pointercancel',fin);
  z.addEventListener('click',function(e){
    if(z._glisseFin&&Date.now()-z._glisseFin<350)return;
    var t=e.target.closest('.mt-hm-t');if(!t||mtHmEtat().sect)return;
    if(e.pointerType&&e.pointerType!=='mouse')return;
    mtHmOuvrir(mtHmSecteur(t.dataset.s));
  });
  z.addEventListener('wheel',function(e){
    if(!e.ctrlKey&&!e.metaKey)return;
    e.preventDefault();var r=z.getBoundingClientRect();
    mtHmZoom(z,Math.exp(-Math.max(-60,Math.min(60,e.deltaY))*.01),e.clientX-r.left,e.clientY-r.top);
  },{passive:false});
}
// Agrandir autour d'un point (le centre par défaut) ; × 8 au plus.
function mtHmZoom(z,f,cx,cy){
  var V=mtHmEtat(),k0=V.k,k=Math.max(1,Math.min(8,k0*f)),W=z.clientWidth,H=z.clientHeight;
  if(Math.abs(k-k0)<1e-4)return;
  if(cx==null){cx=W/2;cy=H/2}
  V.ox=(V.ox+cx)*k/k0-cx;V.oy=(V.oy+cy)*k/k0-cy;V.k=k;
  mtHmBulle(z,null);mtCarteDessiner(z);
}
function mtHmZoomer(d){
  var z=MT.carteZ;if(!z||!z.isConnected)return;
  if(!d){var V=mtHmEtat();V.k=1;V.ox=V.oy=0;mtCarteDessiner(z);return}
  mtHmZoom(z,d>0?1.5:1/1.5);
}
// Un secteur en grand (« ‹ Tous » ou Échap y ramène) ; le focus va à « Tous », puis revient à l'en-tête du secteur.
function mtHmOuvrir(k){
  var z=MT.carteZ;if(!z||!z.isConnected)return;
  var V=mtHmEtat(),avant=V.sect;
  V.sect=k||null;V.k=1;V.ox=V.oy=0;
  mtHmBulle(z,null);mtCarteDessiner(z,true);
  var f=k?z.parentNode.querySelector('.mt-hm-tous'):avant&&z.querySelector('.mt-hm-h[data-k="'+avant+'"]');
  if(f)try{f.focus({preventScroll:true})}catch(_){}
}
function mtHmEchap(){
  var V=MT.carteV,b=document.getElementById('mt-b-carte');
  if(!V||!V.sect||!b||!b.contains(document.activeElement))return false;
  mtHmOuvrir(null);return true;
}

/* ══════════ Le briefing ══════════
   Une vraie synthèse, pas une copie des autres blocs : une phrase-titre (le jour, les annonces fortes, le
   mouvement attendu), puis les cinq choses qui comptent maintenant, de la plus pressante à la moins pressante.
   Chaque ligne porte la couleur du bloc d'où elle vient et y mène (mtAller) ; un bloc masqué n'a pas de lien. */
var MT_BF_ORDRE=['chrono','comptes','discipline','fil','niveaux','mouvement','fed','oblig','lourds'];
function mtB_briefing(el,x){
  if(typeof mtJournalPil==='function')mtJournalPil();else if(x)x.innerHTML='';
  var now=Date.now(),auj=mtParts(now,'Europe/Paris').iso,L=mtEvts(),S=mtSel(),Nv=MT.niveaux.n,C=MT.cotes.c,N=mtProchaine(now);
  var J=L.filter(function(e){return e.impact!=='Holiday'&&mtParts(e.ts,'Europe/Paris').iso===auj}),fort=J.filter(function(e){return e.impact==='High'});
  var fer=L.filter(function(e){return e.impact==='Holiday'&&mtParts(e.ts,'America/New_York').iso===mtParts(now,'America/New_York').iso});
  var nq=Nv&&Nv.NQ,vxn=C&&C.VXN,att=nq&&vxn&&vxn.p>0?(nq.veille&&nq.veille.c||nq.prix)*vxn.p/100/Math.sqrt(252):null;
  var jr=mtJourTxt(now,{weekday:'long',day:'numeric',month:'long'});
  var phrase=jr.charAt(0).toUpperCase()+jr.slice(1)+' · '+(fort.length?fort.length+' annonce'+(fort.length>1?'s':'')+' à fort impact':'aucune annonce à fort impact')
    +(fer.length?' · jour férié aux États-Unis':'')+(att?' · NQ attend ±'+mtPx(att,0)+' pts':'');
  var lig=[],dans=function(ts){var d=ts-now;return d<3600e3?'<b data-mt-chrono="'+ts+'">'+mtChrono(d)+'</b>':'<b data-mt-dans="'+ts+'">'+mtDuree(d)+'</b>'};
  // Le chrono : la prochaine annonce forte, ou le chiffre qui vient de tomber.
  if(N){
    var n0=esc(mtNomCourt(N.evts[0]))+(N.evts.length>1?' et '+(N.evts.length-1)+' autre'+(N.evts.length>2?'s':''):'');
    if(N.phase==='tombe'){
      var rr=null,ee=null;N.evts.some(function(e){var q=mtResultat(e);if(q){rr=q;ee=e}return !!q});
      lig.push({b:'chrono',p:100,h:rr?'<b>'+esc(mtNomCourt(ee))+' : '+esc(rr.actuel)+'</b> '+({haut:'au-dessus des attentes',bas:'en dessous des attentes',egal:'conforme aux attentes'}[rr.ecart]||'publié')
          +' ('+esc(rr.prevu||ee.prevu||'—')+' attendu)'+(N.evts.length>1?' · '+(N.evts.length-1)+' autre'+(N.evts.length>2?'s':'')+' chiffre'+(N.evts.length>2?'s':''):'')
        :'<b>'+n0+'</b> vient de tomber · chiffre en attente'});
    }else{
      var ajd=mtParts(N.ts,'Europe/Paris').iso===auj,dn=N.ts-now;
      lig.push({b:'chrono',p:ajd?(N.phase==='calme'?92:100):50,
        h:'<b>'+n0+'</b> '+(ajd?'à <b>'+mtHM(N.ts)+'</b>':mtJourTxt(N.ts,{weekday:'long'})+' à '+mtHM(N.ts))+(dn<12*3600e3?' · dans '+dans(N.ts):'')});
    }
  }else if(MT.agenda.evts||MT.agenda.err)lig.push({b:'chrono',p:30,h:'Aucune annonce à fort impact à venir'});
  // Tes comptes : à mettre à plat pour l'annonce, le drawdown le plus court, le premier flat.
  if(S.length){
    var cp=[],pc=70,zn=N&&N.phase!=='tombe'&&N.ts-now<12*3600e3?S.filter(function(n){var r=mtNewsDe(mtCompte(n));return r&&r.interdit}).length:0,bas=null;
    var fls=S.map(function(n){var a=mtCompte(n),R=a&&mtRegles(a);return R&&R.F?{n:n,t:mtFlat(R.F,now,R.sw)}:null}).filter(function(z){return z&&z.t>now}).sort(function(a,b){return a.t-b.t});
    S.forEach(function(n){var a=mtCompte(n),E=null;try{E=a&&typeof ddEtat==='function'?ddEtat(a,a.phase==='funded'?'funded':'challenge'):null}catch(_){E=null}
      if(E&&E.base>0){var q=E.room/E.base*100;if(!bas||q<bas.q)bas={n:n,q:q,room:E.room}}});
    if(zn){cp.push('<b>'+zn+' compte'+(zn>1?'s':'')+'</b> à plat pour '+esc(mtNomCourt(N.evts[0])));pc=N.ts-now<30*60000?97:88}
    if(bas&&bas.q<35){cp.push('<b>'+esc(String(nomDe(bas.n)))+'</b> : '+mtUsd(bas.room)+' de drawdown');pc=Math.max(pc,86)}
    if(fls[0]&&cp.length<2){var df=fls[0].t-now;cp.push((df<3600e3?'flat dans '+dans(fls[0].t):'premier flat à <b>'+mtHM(fls[0].t)+'</b>')+(S.length>1?' ('+esc(String(nomDe(fls[0].n)))+')':''));if(df<30*60000)pc=Math.max(pc,98)}
    lig.push({b:'comptes',p:pc,h:cp.length?cp.join(' · '):'<b>'+S.length+' compte'+(S.length>1?'s':'')+'</b> en séance'});
  }
  // Ta discipline : ta fenêtre et tes règles cochées.
  var DS=mtDscEtat();
  if(DS&&(DS.tot||DS.Fw.length)){
    var dp=[],pd=62;
    if(DS.Fw.length){if(DS.dans)dp.push('dans ta fenêtre <b>'+DS.dans.txt+'</b>');else{dp.push(DS.suiv?'hors de tes horaires jusqu’à <b>'+DS.suiv.txt.slice(0,5)+'</b>':'plus de fenêtre aujourd’hui');pd=84}}
    if(DS.tot)dp.push('<b>'+DS.done+'/'+DS.tot+'</b> cochée'+(DS.done>1?'s':''));
    var td=dp.join(' · ');lig.push({b:'discipline',p:pd,h:td.charAt(0).toUpperCase()+td.slice(1)});
  }
  // Le fil : le dernier titre urgent des trois dernières heures, sinon le dernier titre important de l'heure et demie, avec
  // son verdict pour le Nasdaq (news.js).
  var tfL=(MT.fil.titres||[]).filter(function(t){return t.d>now-3*3600e3}).sort(function(a,b){return b.d-a.d}),nxb=typeof mtNxAnalyse==='function';
  var tf=tfL.filter(function(t){return mtImportant(t)==='rouge'})[0],ti=!tf&&nxb?tfL.filter(function(t){return t.d>now-90*60000&&mtNxNiveau(t)==='important'})[0]:null,tt=tf||ti;
  if(tt){var ag=now-tt.d,An=nxb?mtNxAnalyse(tt):null;
    lig.push({b:'fil',p:tf?(ag<15*60000?85:ag<3600e3?64:38):(ag<15*60000?60:36),h:'<time>'+mtHM(tt.d)+'</time> '+(An?mtNxPilHTML(An,{sansTip:true})+' ':'')+esc(mtFilTexte(tt))})}
  // Les niveaux : où est le NQ, le niveau juste au-dessus et juste en dessous.
  if(nq&&isFinite(nq.prix)){
    var Lv=mtLevels(nq),px=mtPrixEst('NQ',nq.prix),ha=Lv.filter(function(l){return l[0]>px}).sort(function(a,b){return a[0]-b[0]})[0],ba=Lv.filter(function(l){return l[0]<px}).sort(function(a,b){return b[0]-a[0]})[0];
    var pres=att&&[ha,ba].some(function(l){return l&&Math.abs(l[0]-px)<att*.08});
    lig.push({b:'niveaux',p:pres?78:58,h:'NQ <b>'+(mtEst('NQ')?'≈ ':'')+mtPx(px)+'</b>'+(ha?' · '+ha[2]+' <b>'+mtPts(ha[0]-px)+'</b>':'')+(ba?' · '+ba[2]+' <b>'+mtPts(ba[0]-px)+'</b>':'')+(ha||ba?' pts':'')});
  }
  // Le mouvement attendu : la part déjà faite.
  if(att&&nq){var ref=nq.veille&&nq.veille.c||nq.prix,fa=Math.round(Math.abs(mtPrixEst('NQ',nq.prix)-ref)/att*100);
    lig.push({b:'mouvement',p:fa>=80?80:45,h:'NQ a fait <b>'+fa+' %</b> du mouvement attendu (±'+mtPx(att,0)+' pts)'})}
  // Les taux : la Fed quand sa réunion approche, le 10 ans quand il bouge, la courbe quand elle est inversée.
  var fb=mtFedBrief(now);if(fb)lig.push({b:'fed',p:fb.p,h:fb.h});
  var ob=mtOblBrief(now);if(ob)lig.push({b:'oblig',p:ob.p,h:ob.h});
  // Les poids lourds : un résultat aujourd'hui ou demain, sinon combien montent.
  var aNY=mtParts(now,'America/New_York').iso,Rr=(MT.resultats.r||[]).filter(function(r){return r.date===aNY||r.date===mtIsoPlus(aNY,1)});
  if(Rr.length)lig.push({b:'lourds',p:Rr.some(function(r){return r.date===aNY})?72:55,h:Rr.map(function(r){var l=MT_LOURDS.find(function(z){return z[0]===r.sym});return '<b>'+(l?l[1]:esc(r.sym))+'</b> publie '+esc(mtResTxt(r))}).join(' · ')});
  else if(C){var LL=MT_LOURDS.filter(function(l){return C[l[0]]});if(LL.length)lig.push({b:'lourds',p:25,h:'<b>'+LL.filter(function(l){return C[l[0]].pct>0}).length+' sur '+LL.length+'</b> en hausse'})}
  lig.sort(function(a,b){return b.p-a.p||MT_BF_ORDRE.indexOf(a.b)-MT_BF_ORDRE.indexOf(b.b)});
  var D=mtDispo(),mo=typeof mtMoment==='function'?mtMoment(now):null;
  // En tête : le moment de la séance (assistant.js) et sa phrase, puis le plan du jour tiré de l'équation.
  el.innerHTML='<div class="mt-bf-tete">'+(mo?'<span class="mt-mo"><i aria-hidden="true"></i>'+esc(mo.nom)+'</span>':'')+'<p class="mt-bf-ph">'+esc(phrase)+'</p></div>'
    +(mo?'<p class="mt-bf-cs">'+esc(mo.phrase)+'</p>':'')
    +(typeof mtPlanHTML==='function'?mtPlanHTML():'')
    +(lig.length?'<div class="mt-bf">'+lig.slice(0,5).map(function(l){
      var B=MT_BLOCS[l.b],off=D.caches.indexOf(l.b)>=0,c='<span class="mt-bf-k">'+esc(B.n)+(off?'':mtIco('droite'))+'</span><span class="mt-bf-v">'+l.h+'</span>';
      return off?'<div class="mt-bf-l off" data-vers="'+l.b+'" style="'+mtCouleur(l.b)+'">'+c+'</div>'
        :'<button type="button" class="mt-bf-l" data-vers="'+l.b+'" style="'+mtCouleur(l.b)+'" onclick="mtAller(\''+l.b+'\')" data-tip="Aller à « '+esc(B.t)+' »">'+c+'</button>';
    }).join('')+'</div>':mtVide('Le briefing arrive…','Les données de la séance se chargent.'))
    +(typeof mtJournalHTML==='function'?mtJournalHTML():'');
}
