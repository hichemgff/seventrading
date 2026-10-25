/* ─── Les statistiques : « le cockpit », rangé en rubriques, au style d'Apple ───
   Choix de l'utilisateur : « refonte des statistiques, pas en termes de design mais d'ergonomie et de visibilité,
   c'est trop fouillis, et des statistiques hyper pertinentes pour le trading ». La matière est celle du site au style
   d'Apple (iOS 26 / macOS 26, choix de l'utilisateur du 13 octobre 2026) ; c'est l'ordre de lecture qui change. Un seul
   hôte, #st2, dessiné par st2Rendre (appelé par renderStats) :
     0. La barre de pilotage (collante) : « Mes trades · Le marché » (outils/stats/marche-page.js), la période (elle pilote
        toute la page), « Un mois », et le sommaire de la page (L'essentiel, la carte des séances, les six rubriques),
        dans le sélecteur segmenté d'Apple : un clic mène à sa partie, et le pouce suit la lecture (choix de
        l'utilisateur, 25 octobre 2026 : « il faut appuyer sur des flèches pour aller à l'étape suivante, j'aime pas du
        tout ; se rapprocher de la section d'avant le changement en améliorant la navigation » — plus d'onglets).
     1. L'essentiel, toujours en haut : le pupitre (#st2-verdict.st2-salle, le verre sombre du site et le mot géant de
        la période, le seul de la page) — le net qui compte, son écart à la période jumelle, la phrase qui le juge, la
        courbe du cumul et le code-barres des journées — puis quatre chiffres clés lisibles en cinq secondes
        (espérance, profit factor, réussite face à l'équilibre dans l'anneau d'Activité, plus gros recul), chacun
        avec sa phrase et son écart ; puis le mot du coach réduit à deux cartes (#st2-faire) : à faire à ta prochaine
        séance, à garder.
     2. La carte des séances (#st2-carte, la carte thermique d'avant le cockpit, revenue à la demande de l'utilisateur :
        « c'était la meilleure chose des statistiques ») : une ligne par semaine, une case par jour, son net.
     3. Les six rubriques l'une sous l'autre, une question chacune, ouverte par sa réponse en une phrase ; des blocs
        (.st2-bloc) qui commencent eux aussi par leur conclusion ; le détail se déplie.
          Résultat — « Est-ce que je gagne ? » : la courbe et ses jalons, le plus gros recul et le temps pour le
            rattraper, la régularité (une journée sur deux…), les séries, le rapport de la semaine ;
          Argent réel — « Est-ce que le trading me rapporte vraiment ? » (outils/stats/argent.js, pas en vue Démo) :
            les payouts reçus moins les dépenses de la comptabilité, ta rentabilité jour après jour, ton trading face à ta
            poche, tes payouts, où va ton argent, par prop firm ;
          Edge — « Où est mon edge ? » : l'équation (réussite × gain moyen − échec × perte moyenne), l'équilibre,
            long ou short, l'instrument, les frais ;
          Horaires — « Quand je gagne, quand je perds ? » : l'horloge (heure de Paris) et la règle d'arrêt, tes
            horaires de la Discipline tenus ou non, les jours de la semaine, les jours d'annonce ;
          Erreurs — « Mes erreurs qui coûtent » : le classement chiffré (« Ajouter à ma Discipline »), le nombre
            de trades par séance et le rang du trade, après une perte, les perdants qu'on laisse courir, la
            taille, la perte max du jour, la discipline, la note ;
          Comptes — « Mes comptes et prop firms » : les issues (anneaux d'Activité), la règle de constance des
            comptes en cours (selon la firme), la durée de vie, par prop firm, par taille.
   Chaque lecture a son seuil d'échantillon : rien n'est conclu sur trois trades (« à confirmer »).
   Les montants d'argent se lisent sur toutes les copies des trades (D.Tc) ; les comportements sur les décisions
   (D.T) : une copie par groupe linké.
   Couleurs (les règles du style Apple) : le vert d'Apple #30D158 ne dit qu'un gain ou une valeur positive, le rouge
   #FF453A une perte, l'orange #FF9F43 l'équilibre ; tout le reste aux gris d'Apple (pistes opaques #2C2C2E, tuiles
   #3A3A3C, ligne de zéro #3A3A3C, neutre #8E8E93) ; aucune matière certificat, aucun liseré, aucune transparence sur
   une barre, une piste, un anneau ou un trait de courbe ; les anneaux sont ceux d'Activité (apAnneau, apple-ui.js).
   Rien n'est prédit : aucun Monte Carlo, aucune chance de passer. */

var ST2_TIPS=[];
function st2Tip(html){ST2_TIPS.push(html);return ' data-st="'+(ST2_TIPS.length-1)+'"'}

/* ─── Les rubriques : une question chacune ─── */
var ST2_RUBS=[
  {id:'gain',tab:'Résultat',q:'Est-ce que je gagne ?',ico:'courbe'},
  // L'argent réel (outils/stats/argent.js, 25 octobre 2026) : les payouts reçus moins les dépenses ; jamais en vue Démo.
  {id:'argent',tab:'Argent réel',court:'Argent',q:'Est-ce que le trading me rapporte vraiment ?',ico:'argent'},
  {id:'edge',tab:'Edge',q:'Où est mon edge ?',ico:'cible'},
  {id:'quand',tab:'Horaires',q:'Quand je gagne, quand je perds ?',ico:'horloge'},
  {id:'erreurs',tab:'Erreurs',q:'Mes erreurs qui coûtent',ico:'fuite'},
  {id:'comptes',tab:'Comptes',q:'Mes comptes et prop firms',ico:'compte'}];
function st2RubDe(id){for(var i=0;i<ST2_RUBS.length;i++)if(ST2_RUBS[i].id===id)return ST2_RUBS[i];return null}
/* ─── Le sommaire de la page : l'essentiel, la carte des séances, puis les cinq rubriques, l'une sous l'autre ─── */
var ST2_SOMM=[{id:'verdict',tab:'L’essentiel',court:'Essentiel',ico:'bilan',cible:'st2-verdict'},{id:'carte',tab:'Carte des séances',court:'Carte',ico:'cal',cible:'st2-carte'}]
  .concat(ST2_RUBS.map(function(r){return {id:r.id,tab:r.tab,court:r.court||r.tab,ico:r.ico,cible:'st2-'+r.id}}));
/* Les parties que la page montre : en vue Démo, pas d'argent réel. */
function st2SommVu(D){return ST2_SOMM.filter(function(s){return s.id!=='argent'||!(D&&D.monde==='demo')})}
function st2SommDe(id){for(var i=0;i<ST2_SOMM.length;i++)if(ST2_SOMM[i].id===id)return ST2_SOMM[i];return null}
/* La partie de la page où se trouve un élément (le mot du coach est dans « L'essentiel »). */
function st2SommDeEl(el){
  if(!el)return null;
  if(el.closest&&el.closest('#st2-faire'))return 'verdict';
  for(var i=ST2_SOMM.length-1;i>=0;i--){var c=document.getElementById(ST2_SOMM[i].cible);if(c&&(c===el||c.contains(el)))return ST2_SOMM[i].id}
  return null;
}
var ST2_COUR='verdict', ST2_NAVV=0;

/* ─── Les seuils d'échantillon : en dessous du premier, aucune conclusion ; en dessous du second, « à confirmer » ─── */
var ST2_SEUIL={trade:[10,30],journee:[5,20],seance:[5,20]};

/* ─── L'état d'affichage, gardé dans localStorage['jd-st2'] ─── */
var ST2={per:'',pas:'cumul',edge:'',horl:'15',firmes:0,cts:0,det:{},carteTout:0};
var ST2_LU=false;
(function(){
  try{
    var s=localStorage.getItem('jd-st2');
    if(s){var o=JSON.parse(s);if(o&&typeof o==='object'){Object.keys(ST2).forEach(function(k){if(o[k]!=null)ST2[k]=o[k]});ST2_LU=true}}
  }catch(e){}
  if(!ST2.det||typeof ST2.det!=='object')ST2.det={};
  if(!ST2_LU){
    // Premier passage : le mois qu'on regardait sur l'ancienne page, s'il y en avait un.
    try{var m=localStorage.getItem('jd-stats-mois')||'';if(/^\d{4}-\d{2}$/.test(m))ST2.per=m}catch(e){}
  }
})();
function st2Garder(){
  ST2_LU=true;
  try{localStorage.setItem('jd-st2',JSON.stringify({per:ST2.per,pas:ST2.pas,edge:ST2.edge,horl:ST2.horl,firmes:ST2.firmes,cts:ST2.cts,det:ST2.det,carteTout:ST2.carteTout}))}catch(e){}
}
function st2Calme(){return document.documentElement.classList.contains('v2-calme')||!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}
function st2Mobile(){return !!(window.matchMedia&&matchMedia('(max-width:640px)').matches)}

/* ─── Les formats ─── */
function st2Nb(v,d){return Number(v).toLocaleString('fr-FR',{minimumFractionDigits:d,maximumFractionDigits:d}).replace(/^[-−]/,'−')}
function st2Pct(v){return v==null||!isFinite(v)?'—':Math.round(v)+'\u00a0%'}
/* Un montant de phrase ou de tuile : au dollar près dès 100 $, les centimes en dessous
   (a2M, lui, garde les centimes jusqu'à 1 000 $). */
function st2R(v){v=Number(v)||0;return Math.abs(v)>=99.995?Math.round(v):Math.round(v*100)/100}
function st2M(v,signe){return a2M(st2R(v),signe)}
/* Une durée en typographie française : « 4 min 53 s », « 45 s », « 1 h 05 min ». */
function st2Duree(sec){
  var s=Math.max(0,Math.round(Number(sec)||0)), n=' ';
  if(s<60)return s+n+'s';
  var m=Math.floor(s/60), r=s%60;
  if(m<60)return m+n+'min'+(r?' '+r+n+'s':'');
  var h=Math.floor(m/60), mm=m%60;
  return h+n+'h'+(mm?' '+String(mm).padStart(2,'0')+n+'min':'');
}
function st2X(v){if(v===Infinity)return '×∞';if(v==null||!isFinite(v))return '—';return '×'+st2Nb(v,v<10?2:1)}
function st2Pf(v){if(v===Infinity)return '∞';if(v==null||!isFinite(v))return '—';return st2Nb(v,2)}
function st2H(sec){sec=((Math.round(sec)%86400)+86400)%86400;return String(Math.floor(sec/3600)).padStart(2,'0')+':'+String(Math.floor(sec%3600/60)).padStart(2,'0')}
function st2Dec(iso,n){var p=String(iso).slice(0,10).split('-');return new Date(Date.UTC(+p[0],+p[1]-1,+p[2]+n)).toISOString().slice(0,10)}
function st2Num(iso){var p=String(iso).slice(0,10).split('-');return Date.UTC(+p[0],+p[1]-1,+p[2])/864e5}
function st2Cap(s){s=String(s||'');return s.charAt(0).toUpperCase()+s.slice(1)}
function st2Med(l){if(!l.length)return null;var s=l.slice().sort(function(a,b){return a-b}),m=Math.floor(s.length/2);return s.length%2?s[m]:(s[m-1]+s[m])/2}
function st2Sum(l,f){var s=0;for(var i=0;i<l.length;i++)s+=f?f(l[i]):l[i];return s}
function st2Jj(d){return d.getDate()===1?'1er':String(d.getDate())}
function st2JourCourt(iso){var d=new Date(String(iso).slice(0,10)+'T12:00:00');return isNaN(d)?'':st2Jj(d)+' '+A2_MOIS[d.getMonth()]}
/* Comme a2Jour (avec l'année), mais « le 1er oct. ». */
function st2Jour(iso){var d=new Date(String(iso).slice(0,10)+'T12:00:00');return isNaN(d)?'':st2Jj(d)+' '+A2_MOIS[d.getMonth()]+' '+d.getFullYear()}
/* Une phrase qui finit par une date abrégée (« le 7 oct. ») ne prend pas un second point. */
function st2Pt(t){t=String(t);return /\.$/.test(t)?t:t+'.'}
/* La date courte (« 7 oct. ») dans l'année en cours, avec l'année sinon. */
function st2JourA(iso){var a=String(typeof todayISO==='function'?todayISO():'').slice(0,4);return a&&String(iso).slice(0,4)===a?st2JourCourt(iso):st2Jour(iso)}
var ST2_JOURS=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
var ST2_ICO={
  cal:'<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  pile:'<path d="M4 8l8-4 8 4-8 4-8-4z"/><path d="M4 12l8 4 8-4M4 16l8 4 8-4"/>',
  trade:'<path d="M4 17l5-5 4 4 7-8"/><path d="M15 8h5v5"/>',
  lien:'<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>',
  horloge:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  courbe:'<path d="M3 17l5-6 4 3 8-9"/><path d="M3 21h18"/>',
  bilan:'<path d="M4.6 16.6a7.6 7.6 0 1114.8 0"/><path d="M12 16.6l3.4-4.8"/><circle cx="12" cy="16.6" r="1.2"/><path d="M7.3 12.3l-.9-.5M12 8.9V7.9M16.7 12.3l.9-.5"/>',
  coach:'<path d="M5.5 18.5v-10A2.5 2.5 0 018 6h8a2.5 2.5 0 012.5 2.5v6A2.5 2.5 0 0116 17H9z"/><path d="M9 10.3h6M9 13.1h3.6"/>',
  maniere:'<path d="M4.5 7h9.2M18.3 7h1.2M4.5 12h2.7M11.3 12h8.2M4.5 17h10M18.6 17h.9"/><circle cx="16" cy="7" r="2.1"/><circle cx="9.2" cy="12" r="2.1"/><circle cx="16.6" cy="17" r="2.1"/>',
  cascade:'<rect x="3.5" y="5" width="4.6" height="6.2" rx="1.2"/><rect x="9.7" y="9.2" width="4.6" height="5" rx="1.2"/><rect x="15.9" y="13" width="4.6" height="6.2" rx="1.2"/>',
  fuite:'<path d="M4.5 7.5l5.5 5.5 3-3 6 6"/><path d="M19 11.5V16h-4.5"/>',
  force:'<path d="M4.5 16.5l5.5-5.5 3 3 6-6"/><path d="M14.5 8H19v4.5"/>',
  faire:'<rect x="5" y="3.5" width="14" height="17" rx="2.6"/><path d="M8.8 9.4l1.7 1.7 3.6-3.6M8.8 15h6.4"/>',
  piste:'<path d="M9.2 17.6h5.6M10.2 20.6h3.6"/><path d="M12 3.4a5.8 5.8 0 00-3.4 10.5c.6.5 1 1.2 1 2v1.7h4.8v-1.7c0-.8.4-1.5 1-2A5.8 5.8 0 0012 3.4z"/>',
  recul:'<path d="M3.5 6.5h3l4.5 7 3-3.5 3.8 6.5h2.7"/>',
  balance:'<path d="M12 4.5v15M7.5 19.5h9M5 8h14"/><path d="M5 8l-2.3 5.2a2.4 2.4 0 004.6 0zM19 8l-2.3 5.2a2.4 2.4 0 004.6 0z"/>',
  ratio:'<path d="M8 19V5M4.5 8.5L8 5l3.5 3.5"/><path d="M16 5v14M12.5 15.5L16 19l3.5-3.5"/>',
  esper:'<circle cx="12" cy="12" r="8.5"/><path d="M14.7 9.4c-.5-.9-1.5-1.5-2.7-1.5-1.6 0-2.7.9-2.7 2 0 2.8 5.6 1.4 5.6 4.2 0 1.2-1.2 2-2.8 2-1.3 0-2.4-.6-2.9-1.5M12 6.4v1.5M12 16.1v1.5"/>',
  part:'<path d="M12 3.5a8.5 8.5 0 108.5 8.5H12z"/><path d="M15 3.6a8.6 8.6 0 015.4 5.4H15z"/>',
  bouclier:'<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/>',
  brut:'<path d="M4 6h16M7 12h10M10 18h4"/>',
  compte:'<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M7 15h4"/>',
  import:'<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5"/><path d="M5 19h14"/>',
  partage:'<circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="M8.2 10.8l7.6-4.1M8.2 13.2l7.6 4.1"/>',
  regu:'<path d="M4 12h3l2-5 3 10 2-5h6"/>',
  serie:'<rect x="3.5" y="9" width="3.4" height="6" rx="1"/><rect x="8.5" y="9" width="3.4" height="6" rx="1"/><rect x="13.5" y="9" width="3.4" height="6" rx="1"/><path d="M19 12h2"/>',
  taille:'<rect x="4" y="13" width="4" height="7" rx="1"/><rect x="10" y="9" width="4" height="11" rx="1"/><rect x="16" y="4" width="4" height="16" rx="1"/>',
  stop:'<circle cx="12" cy="12" r="8.5"/><path d="M8.5 8.5l7 7"/>',
  nombre:'<path d="M6 6v12M10 6v12M14 6v12M18 6v12M4 15.5l16-7"/>',
  note:'<path d="M12 4l2.3 4.7 5.2.8-3.8 3.6.9 5.1L12 15.8 7.4 18.2l.9-5.1L4.5 9.5l5.2-.8z"/>',
  annonce:'<path d="M4 10v4h3l5 4V6L7 10z"/><path d="M16 9a4 4 0 010 6"/>',
  instr:'<path d="M4 18h16"/><path d="M6 15l3-4 3 2 4-6 2 3"/>',
  fiche:'<rect x="5" y="3.5" width="14" height="17" rx="2.6"/><path d="M8.5 8h7M8.5 12h7M8.5 16h4"/>'
};
/* Les icônes : les symboles façon SF Symbols (outils/apple/symboles.js). apple-icones.js pose déjà son symbole dans
   chaque entrée qu'il connaît (ST2_ICO, A2_ICO) ; celles qu'il ne connaît pas le reçoivent ici. */
var ST2_SF={ratio:'arrow_up_arrow_down',esper:'money_dollar_circle',brut:'line_horizontal_3_decrease',import:'arrow_down_doc',
  regu:'waveform',serie:'flame',taille:'square_stack_3d_up',stop:'speedometer',nombre:'list_number',instr:'chart_bar_alt_fill'};
function st2Ico(n){
  if(ST2_SF[n]&&typeof jdSF==='function'){var s=jdSF(ST2_SF[n]);if(s)return s}
  return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+(ST2_ICO[n]||A2_ICO[n]||'')+'</svg>';
}
/* L'anneau d'Activité (apAnneau, outils/apple/apple-ui.js), ou, sans le socle, un anneau plein tout simple. */
function st2Anneau(p,o){
  if(typeof apAnneau==='function')return apAnneau(p,o);
  o=o||{};var L=Array.isArray(p)?p:[{v:+p||0,t:o.t||'neu'},{v:Math.max(0,1-(+p||0)),t:'piste'}];
  var tot=L.reduce(function(a,s){return a+(+s.v||0)},0)||1, deb=0, c={pos:'#30D158',neg:'#FF453A',ora:'#FF9F43',neu:'#8E8E93',piste:'#2C2C2E'};
  var arcs=L.map(function(s){var f=(+s.v||0)/tot*100, a='<circle cx="50" cy="50" r="44" fill="none" stroke="'+(c[s.t]||c.neu)+'" stroke-width="12" pathLength="100" stroke-dasharray="'+f.toFixed(2)+' 100" stroke-dashoffset="'+(-deb).toFixed(2)+'"/>';deb+=f;return a}).join('');
  return '<span class="ap-an'+(o.cls?' '+o.cls:'')+'" style="position:relative;display:inline-grid;place-items:center;width:'+(o.w||64)+'px;aspect-ratio:1"><svg viewBox="0 0 100 100" aria-hidden="true" style="position:absolute;inset:0;transform:rotate(-90deg)"><circle cx="50" cy="50" r="44" fill="none" stroke="#2C2C2E" stroke-width="12"/>'+arcs+'</svg>'
    +(o.c?'<span class="ap-an-c" style="position:relative">'+o.c+'</span>':'')+'</span>';
}
/* Ce qu'une plaque déjà parue pendant la visite ne rejoue pas (un enregistrement la redessine sans bouger) ;
   le pupitre ne s'anime qu'à l'arrivée et au changement de période. */
function st2Anime(id){
  if(st2Calme())return false;
  if(!id)return ST2_MODE!==0;
  return !ST2_VU['st2-'+id]||ST2_MODE===2;
}
function st2Pts(v){return (v<0?'−':'+')+st2Nb(Math.abs(v),1)}
function st2Sgn(v){return v>0?'st2-up':v<0?'st2-dn':''}
/* Un nom de compte lisible, jamais l'identifiant interne. */
function st2Nom(data,k){var A=(data&&data.accounts)||{};if(A[k]&&typeof nomCompte==='function')return nomCompte(A[k]);return String(k||'')}

/* ─── 2.1 La période ─── */
function st2Bornes(code){
  var auj=typeof todayISO==='function'?todayISO():new Date().toISOString().slice(0,10);
  var Y=+auj.slice(0,4), M=+auj.slice(5,7), Dq=+auj.slice(8,10);
  var finMois=function(y,m){return new Date(Date.UTC(y,m,0)).getUTCDate()};
  var iso=function(y,m,d){return y+'-'+String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0')};
  // Les formes déjà accordées : « sur les 30 derniers jours », « en octobre 2026 »,
  // « aux 30 jours d'avant », « d'octobre »… Jamais « sur depuis le début » ni « à les ».
  var de_=function(m){return (/^[aeiouyàâéèêîôû]/i.test(m)?'d’':'de ')+m};
  var B;
  if(code==='tout')B={code:'tout',de:null,a:null,lib:'depuis le début',titre:'depuis le début',court:'Depuis le début',coeur:'Depuis le début',
    sur:'sur toute ton histoire',dela:'de toute ton histoire',pl:false,prec:null};
  else if(code==='mois'){
    var pm=M===1?12:M-1, py=M===1?Y-1:Y;
    B={code:code,de:iso(Y,M,1),a:auj,lib:A2_MOIS_L[M-1]+' (au '+Dq+')',titre:'ce mois',court:'Ce mois',coeur:'Ce mois',
      sur:'en '+A2_MOIS_L[M-1]+' (au '+Dq+')',dela:de_(A2_MOIS_L[M-1])+' (au '+Dq+')',pl:false,
      prec:{de:iso(py,pm,1),a:iso(py,pm,Math.min(Dq,finMois(py,pm))),lib:A2_MOIS_L[pm-1]+' à la même date',aux:'à '+A2_MOIS_L[pm-1]+' à la même date'}};
  }
  else if(code==='3m')B={code:code,de:st2Dec(auj,-89),a:auj,lib:'les 3 derniers mois',titre:'3 derniers mois',court:'3 mois',coeur:'3 mois',
    sur:'sur les 3 derniers mois',dela:'des 3 derniers mois',pl:true,
    prec:{de:st2Dec(auj,-179),a:st2Dec(auj,-90),lib:'les 3 mois d’avant',aux:'aux 3 mois d’avant'}};
  else if(code==='an'){
    var q=auj.slice(5)==='02-29'?'02-28':auj.slice(5);
    B={code:code,de:Y+'-01-01',a:auj,lib:String(Y),titre:'cette année',court:'Cette année',coeur:String(Y),
      sur:'en '+Y,dela:'de '+Y,pl:false,
      prec:{de:(Y-1)+'-01-01',a:(Y-1)+'-'+q,lib:(Y-1)+' à la même date',aux:'à '+(Y-1)+' à la même date'}};
  }
  else if(/^\d{4}-\d{2}$/.test(String(code))){
    var y=+code.slice(0,4), m=+code.slice(5,7), fin=iso(y,m,finMois(y,m));
    var y0=m===1?y-1:y, m0=m===1?12:m-1, ml=A2_MOIS_L[m-1]+' '+y, ml0=A2_MOIS_L[m0-1]+' '+y0;
    // Le mois en cours se compare au mois d'avant à la même date, comme « Ce mois ».
    var enCours=fin>auj;
    B={code:code,de:iso(y,m,1),a:enCours?auj:fin,lib:ml,titre:ml,court:A2_MOIS[m-1]+' '+y,coeur:A2_MOIS[m-1]+' '+y,
      sur:'en '+ml,dela:de_(ml),pl:false,
      prec:enCours?{de:iso(y0,m0,1),a:iso(y0,m0,Math.min(Dq,finMois(y0,m0))),lib:A2_MOIS_L[m0-1]+' à la même date',aux:'à '+A2_MOIS_L[m0-1]+' à la même date'}
        :{de:iso(y0,m0,1),a:iso(y0,m0,finMois(y0,m0)),lib:ml0,aux:'à '+ml0}};
  }
  else B={code:'30j',de:st2Dec(auj,-29),a:auj,lib:'les 30 derniers jours',titre:'30 derniers jours',court:'30 jours',coeur:'30 jours',
    sur:'sur les 30 derniers jours',dela:'des 30 derniers jours',pl:true,
    prec:{de:st2Dec(auj,-59),a:st2Dec(auj,-30),lib:'les 30 jours d’avant',aux:'aux 30 jours d’avant'}};
  return B;
}
/* La période en vigueur. Sans choix enregistré : 30 jours, ou toute l'histoire
   si rien n'est tombé dans les 30 derniers jours alors qu'il y a des séances ailleurs. */
function st2PerEff(Sall){
  if(ST2.per)return ST2.per;
  try{
    var S=Sall||statsCalc(), auj=todayISO(), de=st2Dec(auj,-29);
    var isos=Object.keys(S.parJour||{}).filter(function(k){return k<=auj});
    if(isos.length&&!isos.some(function(k){return k>=de}))return 'tout';
  }catch(e){}
  return '30j';
}

/* ─── 2.4 L'heure de Paris ───
   Le décalage entre le fuseau du relevé et Paris ne change qu'aux passages à
   l'heure d'été. On le lit une fois par semaine (deux appels Intl à chaque
   bout) ; une semaine qui contient un passage se lit heure par heure.
   Jamais d'Intl par trade : le cache ST2_OFF est gardé d'un rendu à l'autre. */
var ST2_OFF={};
function st2Ecart(tz,date,hms){var u=sgUtc(date,hms,tz);return sgDecalage(u*1000,'Europe/Paris')-sgDecalage(u*1000,tz)}
function st2Paris(date,hms){
  var tz=typeof sgFuseau==='function'?sgFuseau():'Europe/Paris', s=coachSec(hms);
  if(tz==='Europe/Paris'||!date)return {s:s,d:date};
  var n=st2Num(date), lun=st2Dec(date,-((new Date(n*864e5).getUTCDay()+6)%7)), cw=tz+'|'+lun, delta=ST2_OFF[cw];
  if(delta==null){
    var a=st2Ecart(tz,lun,'00:00:00'), b=st2Ecart(tz,st2Dec(lun,6),'23:59:00');
    delta=ST2_OFF[cw]=a===b?a:'x';
  }
  if(delta==='x'){
    var hh=String(Math.floor(s/3600)).padStart(2,'0'), ch=tz+'|'+date+'|'+hh;
    delta=ST2_OFF[ch];
    if(delta==null)delta=ST2_OFF[ch]=st2Ecart(tz,date,hh+':00:00');
  }
  var r=s+delta, d=date;
  if(r>=86400){r-=86400;d=st2Dec(date,1)}
  else if(r<0){r+=86400;d=st2Dec(date,-1)}
  return {s:r,d:d};
}

/* ─── 2.0 Le monde lu : le réel ou la démo (les comptes démo, 18 octobre 2026) ───
   Le sélecteur « Réel · Démo » de la page (outils/demo/demo.js : jdMondeVue('stats'), Réel par défaut, Démo pour qui n'a
   que des comptes démo) dit quels comptes la page lit ; sans compte démo, il ne se montre pas et la page est celle d'avant.
   La vue d'un monde (st2Vue) : les mêmes données, ses seuls comptes (et ses groupes linkés, recopiés : lkListe réécrit les
   groupes qu'on lui donne) ; en démo, aucune ligne de la comptabilité (un compte démo n'a pas d'argent). */
function st2Monde(){return typeof jdMondeVue==='function'?jdMondeVue('stats'):'reel'}
function st2Vue(data,monde){
  if(typeof jdMondeOk!=='function')return data;
  var A=data.accounts||{}, ks=Object.keys(A), B={}, n=0;
  ks.forEach(function(k){if(jdMondeOk(A[k],monde)){B[k]=A[k];n++}});
  if(n===ks.length&&monde!=='demo')return data;
  var v={};for(var x in data)v[x]=data[x];
  v.accounts=B;
  v.liens=(Array.isArray(data.liens)?data.liens:[]).map(function(l){return {id:l&&l.id,nom:l&&l.nom,comptes:(l&&Array.isArray(l.comptes)?l.comptes:[]).filter(function(k){return !!B[k]})}})
    .filter(function(l){return l.id&&l.comptes.length});
  if(monde==='demo'){var ac=data.accounting||{}, c={};for(var y in ac)c[y]=ac[y];c.payouts=[];c.expenses=[];v.accounting=c}
  return v;
}
/* statsCalc dans un monde. En démo, l'argent du registre (les payouts et les dépenses, réels) n'a rien à dire : statsCalc le
   lit toujours (un payout du registre devient un jalon du jour) ; il est retiré ici. Un compte démo n'a jamais de payout. */
function st2Sc(per,monde){
  var S=statsCalc(Object.assign({},per||{},{monde:monde}));
  if(monde!=='demo'||!S)return S;
  S.argent={firmes:[],dep:0,pay:0,nDep:0,nPay:0,net:0,roi:null,coutMoy:0,payMoy:0,couvre:null};
  Object.keys(S.milJour||{}).forEach(function(k){var m=S.milJour[k];m.payout=[];if(!m.crame.length&&!m.valide.length)delete S.milJour[k]});
  Object.keys(S.milSem||{}).forEach(function(k){S.milSem[k].payout=0});
  (S.jalJour||[]).forEach(function(j){j.payout=0});
  return S;
}

/* ─── 2.3 Les trades : toutes les copies, et les décisions ───
   Un CSV importé depuis la page d'un groupe linké est copié, avec les mêmes
   identifiants, dans chaque compte du groupe : c'est une seule décision.
   Des comptes non linkés ne sont jamais réunis. (L'équation du risque lit aussi st2Trades.)
   Le monde (monde : 'reel' par défaut, 'demo', 'tout') : les seuls comptes de ce monde ; chaque monde garde sa mémoire. */
function st2Trades(data,monde){
  // Le monde lu : 'reel' (par défaut), 'demo' ou 'tout' — en chaîne ou en {monde} (l'équation, outils/equation/equation.js).
  if(monde&&typeof monde==='object')monde=monde.monde;
  monde=monde==='demo'||monde==='tout'?monde:'reel';
  var A0=data.accounts||{}, A={}, liens=typeof lkListe==='function'?lkListe(data):[];
  Object.keys(A0).forEach(function(k){if(typeof jdMondeOk!=='function'||jdMondeOk(A0[k],monde))A[k]=A0[k]});
  var cle=[], nT=0;
  Object.keys(A).forEach(function(k){var a=A[k];if(!a)return;['challenge','funded'].forEach(function(ph){
    var tv=a[ph]&&a[ph].tv, L=tv&&tv.trades;if(!L||!L.length)return;
    // L'empreinte du carnet : un trade remplacé, des frais corrigés, un compte
    // renommé changent la clé (saveUserData vide aussi la mémoire, voir index.html).
    var em=0;for(var i=0;i<L.length;i++){var t=L[i];if(!t)continue;em=(em*31+(Number(t.brut)||0)*100+(Number(t.qty)||0)*7+(Number(t.sec)||0)+String(t.id||'').length+String(t.date||'').charCodeAt(9)+String(t.t0||'').charCodeAt(7))%2147483647}
    nT+=L.length;cle.push(k+':'+ph+':'+L.length+':'+(L[0]&&L[0].id||'')+':'+(L[L.length-1]&&L[L.length-1].id||'')+':'+em+':'+(tv.frais||'')+':'+JSON.stringify(tv.fraisJour||{})+':'+(a.propFirm||'')+':'+(a.phase||'')+(a.live?'L':'')+':'+st2Nom(data,k));
  })});
  var memo=nT+'|'+(data.tvFuseau||'')+'|'+cle.join(',')+'|'+JSON.stringify(liens.map(function(g){return g.comptes}));
  var M=window._st2T;if(M&&M[monde]&&M[monde].cle===memo)return M[monde].tous;
  var G={};liens.forEach(function(g){g.comptes.forEach(function(k){G[k]=g.id})});
  var Tc=[], T=[], vus={};
  Object.keys(A).forEach(function(k){
    var acc=A[k];if(!acc)return;
    var ph0=typeof dscPhaseDe==='function'?dscPhaseDe(acc):(acc.phase||'challenge'), nom=st2Nom(data,k);
    ['challenge','funded'].forEach(function(ph){
      var pd=acc[ph], L=pd&&pd.tv&&pd.tv.trades;
      if(!L||!L.length)return;
      var taux=tvTauxFn(pd,acc);
      L.forEach(function(t){
        if(!t||!t.date)return;
        var tx=taux(t), net=tvNet(t,tx), frais=tvFrais(t,tx), P=st2Paris(t.date,t.t0);
        var c=Object.assign({},t,{taux:tx,net:net,frais:frais,cle:k,ph:ph0,nom:nom,firme:acc.propFirm||'',rac:sgRacine(t.sym),
          s0:coachSec(t.t0),s1:coachSec(t.t1),pSec:P.s,pDate:P.d});
        Tc.push(c);
        var dk=(G[k]||k)+'|'+(t.id||[t.date,t.t0,t.t1,c.rac,t.sens,t.ent,t.sor,t.qty].join('|'));
        var dec=vus[dk];
        // La première copie est la décision elle-même (pas de seconde copie d'objet).
        if(dec){dec.copies++;dec.netTot+=net}
        else{c.copies=1;c.netTot=net;vus[dk]=c;T.push(c)}
      });
    });
  });
  var tous={Tc:tvTrier(Tc),T:tvTrier(T)};
  if(!window._st2T||typeof window._st2T!=='object')window._st2T={};
  window._st2T[monde]={cle:memo,tous:tous};
  return tous;
}

/* ─── 2.2 Les journées : tous comptes additionnés à une date ─── */
function st2Journees(S,T,auj){
  if(!S)return [];
  var nT={};(T||[]).forEach(function(t){nT[t.date]=(nT[t.date]||0)+1});
  return Object.keys(S.parJour||{}).filter(function(iso){return iso<=auj}).sort().map(function(iso){
    var J=S.parJour[iso];return {iso:iso,v:J.net,n:Object.keys(J.cpt||{}).length||1,t:nT[iso]||0};
  });
}

/* ─── 2.5 L'edge d'une suite de valeurs (chronologique) ───
   Réussite, ratio, espérance, et l'équilibre : le taux de réussite qu'il faut avec ce ratio
   (seuil = 100 / (1 + ratio)). Les quartiles et l'écart-type disent la régularité. */
function st2Edge(vals){
  var n=vals.length, g=0, p=0, SG=0, SP=0, net=0, pic=0, cum=0, dd=0, sG=0, sP=0, serieG=0, serieP=0, best=null, pire=null;
  vals.forEach(function(v){
    net+=v;cum+=v;if(cum>pic)pic=cum;if(pic-cum>dd)dd=pic-cum;
    if(v>0){g++;SG+=v;sG++;sP=0}else if(v<0){p++;SP-=v;sP++;sG=0}else{sG=0;sP=0}
    if(sG>serieG)serieG=sG;if(sP>serieP)serieP=sP;
    if(best===null||v>best)best=v;if(pire===null||v<pire)pire=v;
  });
  var serieCours=0;
  for(var i=n-1;i>=0;i--){var v=vals[i];if(v>0&&serieCours>=0)serieCours++;else if(v<0&&serieCours<=0)serieCours--;else break}
  var moyG=g?SG/g:0, moyP=p?SP/p:0;
  var ratio=(g&&p)?moyG/moyP:(g?Infinity:null);
  var taux=n?g/n*100:null;
  var seuil=ratio!=null&&isFinite(ratio)?100/(1+ratio):(ratio===Infinity?0:null);
  var tri=vals.filter(function(v){return v>0}).sort(function(a,b){return b-a});
  var top3=SG>0?st2Sum(tri.slice(0,3))/SG*100:null, top1=SG>0&&tri.length?tri[0]/SG*100:null, c80=0, n80=0;
  while(SG>0&&n80<tri.length&&c80<SG*0.8){c80+=tri[n80];n80++}
  return {n:n,g:g,p:p,SG:SG,SP:SP,net:net,taux:taux,tauxP:n?p/n*100:null,
    pf:SP>0?SG/SP:(SG>0?Infinity:null),moyG:moyG,moyP:moyP,ratio:ratio,esper:n?net/n:null,
    seuil:seuil,marge:taux!=null&&seuil!=null?taux-seuil:null,ratioEq:taux>0?(100-taux)/taux:null,
    top3:top3,top1:top1,n80:SG>0?n80:null,dd:dd,serieG:serieG,serieP:serieP,serieCours:serieCours,best:best,pire:pire};
}
/* Les quartiles (interpolés) et l'écart-type d'une liste : « une journée sur deux finit entre Q1 et Q3 ». */
function st2Quart(vals){
  var n=vals.length;if(!n)return null;
  var s=vals.slice().sort(function(a,b){return a-b});
  var q=function(p){var x=(n-1)*p, i=Math.floor(x), f=x-i;return i+1<n?s[i]+(s[i+1]-s[i])*f:s[i]};
  var moy=st2Sum(s)/n, v=st2Sum(s,function(x){return (x-moy)*(x-moy)})/(n>1?n-1:1);
  return {n:n,min:s[0],max:s[n-1],q1:q(.25),med:q(.5),q3:q(.75),moy:moy,sd:Math.sqrt(v)};
}

/* ─── 2.6 Les deltas : la couleur suit le « mieux », pas le signe ─── */
function st2Delta(cur,prev,sens,plancher){
  sens=sens||1;
  // Rien sur la période : pas d'écart (jamais compté comme un « mieux »). Rien avant : « nouveau ».
  if(cur==null)return {d:null,etat:'vide'};
  if(prev==null)return {d:null,etat:'nouveau'};
  if(cur===Infinity||prev===Infinity){
    if(cur===prev)return {d:0,etat:'egal'};
    var dI=cur===Infinity?Infinity:-Infinity;
    return {d:dI,etat:dI*sens>0?'mieux':'moins'};
  }
  var d=cur-prev;
  if(Math.abs(d)<Math.max(plancher||0,0.05*Math.abs(prev)))return {d:d,etat:'egal'};
  return {d:d,etat:d*sens>0?'mieux':'moins'};
}
function st2DeltaHTML(Dl,fmt){
  if(Dl&&Dl.etat==='vide')return '<i class="st2-eg">—</i>';
  if(Dl&&Dl.etat==='court')return '<i class="st2-nv">trop court</i>';
  if(!Dl||Dl.etat==='nouveau')return '<i class="st2-nv">nouveau</i>';
  if(Dl.etat==='egal')return '<i class="st2-eg">= stable</i>';
  var fl=Dl.d>0?'▲':'▼', v=Math.abs(Dl.d)===Infinity?'∞':(fmt?fmt(Dl.d):String(Dl.d));
  return '<i class="'+(Dl.etat==='mieux'?'st2-up':'st2-dn')+'">'+fl+' '+v+'</i>';
}
var ST2_F={
  usd:function(d){return st2M(d,true)},
  pct:function(d){return (d>0?'+':'−')+Math.abs(Math.round(d))+' pts'},
  nb:function(d){return (d>0?'+':'−')+st2Nb(Math.abs(d),2)},
  x:function(d){return (d>0?'+':'−')+st2Nb(Math.abs(d),2)}
};

/* ─── Les séances-comptes, le rang, les revanches, la règle d'arrêt ───
   (aides partagées par le coach, les horaires et les erreurs) */
function st2ParSeance(T){
  var par={};
  T.forEach(function(t){var k=t.cle+'|'+t.date;(par[k]=par[k]||[]).push(t)});
  Object.keys(par).forEach(function(k){par[k].sort(function(a,b){return a.s0-b.s0})});
  return par;
}
/* Chaque décision reçoit son rang dans la séance (1, 2, 3…) et sait si c'est
   une revanche : ouverte moins de 2 minutes après la sortie d'un perdant. */
function st2Marquer(T){
  var par=st2ParSeance(T), rev=[];
  Object.keys(par).forEach(function(k){
    var l=par[k];
    l.forEach(function(t,i){
      t.rang=i+1;t.rev=false;
      if(i){var pr=l[i-1], gap=t.s0-pr.s1;if(pr.net<0&&gap>=0&&gap<120){t.rev=true;rev.push(t)}}
    });
  });
  return {par:par,rev:rev};
}
/* La règle d'arrêt : l'heure (de Paris) après laquelle ne plus ouvrir aurait le plus rapporté.
   null : aucune heure ne fait mieux que le total. Sinon un objet ; ok = une règle tenable
   (résultat positif et au moins la moitié des trades pris avant), sinon raison :
   'rouge' (l'arrêt réduit la perte sans passer dans le vert) ou 'tot' (il laisse de côté
   plus de la moitié des trades). */
function st2Arret(T,Q){
  Q=Q||900;if(!T.length)return null;
  var total=st2Sum(T,function(t){return t.net}), bornes={};
  T.forEach(function(t){bornes[Math.floor(t.pSec/Q)*Q]=1});
  var ks=Object.keys(bornes).map(Number).sort(function(a,b){return a-b});
  ks.push(ks[ks.length-1]+Q);
  var best=null;
  // La première borne voudrait dire « ne pas trader du tout » : on part de la deuxième.
  ks.slice(1).forEach(function(k){
    var v=0;T.forEach(function(t){if(t.pSec<k)v+=t.net});
    if(!best||v>best.v)best={k:k,v:v};
  });
  if(!best||!(best.v>total+0.005))return null;
  var avant=T.filter(function(t){return t.pSec<best.k}).length;
  var apres=T.filter(function(t){return t.pSec>=best.k});
  var raison=!(best.v>0)?'rouge':avant<T.length/2?'tot':'';
  return {k:best.k,v:best.v,total:total,gain:best.v-total,avant:avant,apres:apres.length,netApres:st2Sum(apres,function(t){return t.net}),ok:!raison,raison:raison};
}
/* La signature des meilleures séances (une séance = un compte à une date). */
function st2Signature(T){
  var par={};
  T.forEach(function(t){var k=t.cle+'|'+t.date;(par[k]=par[k]||[]).push(t)});
  // Une copie réduite aux champs utiles (fusion des fills, mesures) : pas de copie des 27 clés.
  var cp=function(t){return {id:t.id,uid:t.uid,date:t.date,t0:t.t0,t1:t.t1,sens:t.sens,sym:t.sym,qty:t.qty,ent:t.ent,sor:t.sor,sec:t.sec,brut:t.net,frais:0}};
  var J=Object.keys(par).map(function(k){
    var l=typeof tvFusionner==='function'?tvFusionner(par[k].map(cp)):par[k].map(cp);
    l.sort(function(a,b){return coachSec(a.t0)-coachSec(b.t0)});
    var ps=par[k].map(function(t){return t.pSec});
    return {k:k,n:l.length,debut:Math.min.apply(null,ps),clip:st2Sum(l,function(t){return t.qty})/l.length,
      duree:st2Sum(l,function(t){return t.sec||0})/l.length,apres16:par[k].filter(function(t){return t.pSec>=16*3600}).length,
      net:st2Sum(l,function(t){return t.brut})};
  });
  var N=J.length;if(N<4)return {N:N,k:0,vide:true};
  var k=Math.min(10,Math.floor(N/2)), tri=J.slice().sort(function(a,b){return b.net-a.net});
  var B=tri.slice(0,k), W=tri.slice(-k);
  var moy=function(l,f){return st2Sum(l,function(x){return x[f]})/l.length};
  var g={};['n','debut','clip','duree','apres16','net'].forEach(function(f){g[f]={b:moy(B,f),w:moy(W,f)}});
  return {N:N,k:k,g:g,regles:{n:Math.max(1,Math.ceil(g.n.b)),debut:Math.ceil(g.debut.b/300)*300,clip:Math.max(1,Math.round(g.clip.b)),apres16:Math.round(g.apres16.b)}};
}
/* La signature, calculée une fois par rendu (le coach la lit). */
function st2Sig(D){if(D._sig===undefined){try{D._sig=st2Signature(D.T)}catch(e){D._sig=null}}return D._sig}
/* Un lot de trades (ou de journées, de séances) : nombre, net, réussite, espérance. */
function st2Lot(l,f){
  f=f||function(t){return t.net};
  var n=l.length, net=0, g=0;l.forEach(function(x){var v=f(x);net+=v;if(v>0)g++});
  return {n:n,net:net,g:g,taux:n?g/n*100:null,esper:n?net/n:null};
}

/* ─── 2. Les données, calculées une fois par rendu ─── */
/* firmGroupOf relit tout le catalogue à chaque appel : le temps d'un rendu, une
   même firme n'est cherchée qu'une fois (statsCalc l'appelle par compte et par ligne). */
function st2AvecCache(fn){
  var o=window.firmGroupOf;if(typeof o!=='function'||o._st2)return fn();
  var c={}, f=function(v){var k=String(v);return Object.prototype.hasOwnProperty.call(c,k)?c[k]:(c[k]=o(v))};f._st2=1;
  window.firmGroupOf=f;
  try{return fn()}finally{window.firmGroupOf=o}
}
function st2Donnees(data){return st2AvecCache(function(){return st2Donnees0(data)})}
function st2Donnees0(data){
  data=data||getUserData()||{};
  // Le monde lu (le réel, ou les comptes démo) : la page entière se calcule sur ses seuls comptes.
  var monde=st2Monde();
  data=st2Vue(data,monde);
  // statsCalc tourne au plus trois fois : toute l'histoire, la période, la période d'avant.
  var auj=todayISO(), Sall=st2Sc(null,monde), B=st2Bornes(st2PerEff(Sall)), D={B:B,auj:auj,data:data,monde:monde};
  D.tz=typeof sgFuseau==='function'?sgFuseau():'Europe/Paris';
  D.Sall=Sall;
  D.S=B.de?st2Sc({de:B.de,a:B.a},monde):Sall;
  D.S0=B.prec?st2Sc(B.prec,monde):null;
  var tous=st2Trades(data,monde);
  var dans=function(t,de,a){return t.date<=auj&&(!de||(t.date>=de&&t.date<=a))};
  D.Tc=tous.Tc.filter(function(t){return dans(t,B.de,B.a)});
  D.T=tous.T.filter(function(t){return dans(t,B.de,B.a)});
  D.T0=B.prec?tous.T.filter(function(t){return dans(t,B.prec.de,B.prec.a)}):[];
  D.Tall=tous.T;
  D.mq=st2Marquer(D.T);st2Marquer(D.T0);
  D.J=st2Journees(D.S,D.T,auj);
  D.J0=D.S0?st2Journees(D.S0,D.T0,auj):[];
  D.EJ=st2Edge(D.J.map(function(j){return j.v}));
  D.EJ0=D.S0?st2Edge(D.J0.map(function(j){return j.v})):null;
  D.ET=st2Edge(D.T.map(function(t){return t.net}));
  D.ET0=B.prec?st2Edge(D.T0.map(function(t){return t.net})):null;
  if(B.code==='tout'){
    // « Depuis le début » se compare par la tendance : tes 30 derniers jours contre les 30 d'avant.
    var d30=st2Dec(auj,-29), d60=st2Dec(auj,-59);
    var j30=D.J.filter(function(j){return j.iso>=d30}), j60=D.J.filter(function(j){return j.iso>=d60&&j.iso<d30});
    var t30=D.T.filter(function(t){return t.date>=d30}), t60=D.T.filter(function(t){return t.date>=d60&&t.date<d30});
    D.tend={EJ:st2Edge(j30.map(function(j){return j.v})),EJ0:j60.length?st2Edge(j60.map(function(j){return j.v})):null,n:j30.length,
      ET:st2Edge(t30.map(function(t){return t.net})),ET0:t60.length?st2Edge(t60.map(function(t){return t.net})):null};
  }
  // La période d'avant est-elle trop courte pour qu'un écart veuille dire quelque chose ?
  // (moins de 5 journées : aucun écart n'est calculé, ni dans le pupitre ni dans l'edge)
  var J0n=B.code==='tout'?(D.tend.EJ.n&&D.tend.EJ0?D.tend.EJ0.n:0):(D.EJ.n&&D.EJ0?D.EJ0.n:0);
  D.court0=J0n>0&&J0n<5;
  D.R=D.Tc.length?tvStats(D.Tc,tvTauxDeChacun):null;
  D.RT=D.T.length?tvStats(D.T,tvTauxDeChacun):null;
  var sr={};D.Tc.forEach(function(t){sr[t.cle+'|'+t.date]=1});
  D.cov={journees:D.J.length,seances:D.S.seances,comptes:D.S.comptes,jReleve:D.J.filter(function(j){return j.t>0}).length,
    nT:D.T.length,copies:D.Tc.length-D.T.length,seancesReleve:Object.keys(sr).length};
  D.I=typeof cpIndexComptes==='function'?cpIndexComptes(data):{};
  D.F=st2Firmes(data,B,D.S,D.I);
  D.vierge=!Object.keys(data.accounts||{}).length||(D.Sall.seances===0&&tous.T.length===0);
  D.periodeVide=!D.vierge&&D.J.length===0&&D.T.length===0;
  D.cts=st2Coach(D);
  return D;
}
/* La base d'une comparaison : la valeur affichée (la période) et l'écart (la période contre sa jumelle ; en
   « Depuis le début », tes 30 derniers jours contre les 30 d'avant). u : 'T' (par trade) ou 'J' (par journée). */
function st2Base(D,u){
  var tout=D.B.code==='tout', E=u==='T'?D.ET:D.EJ, c, c0;
  if(tout){c=D.tend&&(u==='T'?D.tend.ET:D.tend.EJ);c0=D.tend&&(u==='T'?D.tend.ET0:D.tend.EJ0)}
  else{c=E;c0=u==='T'?D.ET0:D.EJ0}
  if(c&&!c.n)c=null;if(c0&&!c0.n)c0=null;
  // Une période d'avant trop courte ne se compare pas (5 journées, 10 trades).
  var court=!!(c&&c0&&(u==='T'?c0.n<ST2_SEUIL.trade[0]:D.court0));
  return {E:E,c:c,c0:c0,tout:tout,court:court,u:u};
}
/* L'unité de lecture : le trade dès qu'il y a des relevés, sinon la journée. */
function st2Unite(D){return D.T.length?'T':'J'}

/* ─── 2.7 Les séances (un compte à une date) : nombre de trades, net, pire point réalisé ─── */
function st2Seances(D){
  if(D._sc)return D._sc;
  var par=(D.mq&&D.mq.par)||st2ParSeance(D.T), L=[];
  Object.keys(par).forEach(function(k){
    var l=par[k], cum=0, bas=0;
    l.forEach(function(t){cum+=t.net;if(cum<bas)bas=cum});
    L.push({k:k,cle:l[0].cle,date:l[0].date,n:l.length,net:cum,bas:bas});
  });
  L.sort(function(a,b){return a.date<b.date?-1:a.date>b.date?1:0});
  return D._sc=L;
}
/* Le sur-trading : ce que rapporte une séance selon son nombre de trades. */
var ST2_NT=[[1,1,'1 trade'],[2,3,'2 à 3 trades'],[4,6,'4 à 6 trades'],[7,10,'7 à 10 trades'],[11,1e9,'Plus de 10 trades']];
function st2Surtrading(D){
  var SC=st2Seances(D), min=3;
  var G=ST2_NT.map(function(x){var l=SC.filter(function(s){return s.n>=x[0]&&s.n<=x[1]});var o=st2Lot(l,function(s){return s.net});o.lib=x[2];o.de=x[0];return o}).filter(function(o){return o.n});
  var ok=G.filter(function(o){return o.n>=min}), best=null, pire=null;
  ok.forEach(function(o){if(!best||o.esper>best.esper)best=o;if(!pire||o.esper<pire.esper)pire=o});
  return {G:G,ok:ok,best:best,pire:pire,n:SC.length,moy:SC.length?st2Sum(SC,function(s){return s.n})/SC.length:0,
    med:st2Med(SC.map(function(s){return s.n})),min:min};
}
/* Les durées : un gagnant face à un perdant (médianes), et l'espérance selon la durée. */
function st2Durees(D){
  var T=D.T, sec=function(t){return Number(t.sec)||0};
  var g=T.filter(function(t){return t.net>0}), p=T.filter(function(t){return t.net<0});
  var mg=st2Med(g.map(sec)), mp=st2Med(p.map(sec));
  var B=[['Moins d’1 min',0,60],['1 à 5 min',60,300],['5 à 15 min',300,900],['Plus de 15 min',900,1e12]].map(function(x){
    var l=T.filter(function(t){var s=sec(t);return s>=x[1]&&s<x[2]});var o=st2Lot(l);o.lib=x[0];return o}).filter(function(o){return o.n});
  return {g:g.length,p:p.length,mg:mg,mp:mp,ratio:mg>0&&mp!=null?mp/mg:null,B:B};
}
/* La taille : le résultat selon le nombre de contrats, et la taille qui grossit juste après une perte. */
function st2Tailles(D){
  var T=D.T, q=function(t){return Math.max(1,Math.round(Number(t.qty)||0))}, vus={};
  T.forEach(function(t){vus[q(t)]=1});
  var ks=Object.keys(vus).map(Number).sort(function(a,b){return a-b});
  var groupes=ks.length<=5?ks.map(function(k){return [k,k,k+' contrat'+(k>1?'s':'')]})
    :[[1,1,'1 contrat'],[2,2,'2 contrats'],[3,4,'3 à 4 contrats'],[5,9,'5 à 9 contrats'],[10,1e9,'10 contrats et plus']];
  var G=groupes.map(function(x){var l=T.filter(function(t){var v=q(t);return v>=x[0]&&v<=x[1]});var o=st2Lot(l);o.lib=x[2];o.de=x[0];
    o.ctr=st2Sum(l,q);o.parCtr=o.ctr?o.net/o.ctr:null;return o}).filter(function(o){return o.n});
  // Après une perte, dans la même séance : la taille suivante est-elle plus grosse ?
  var par=(D.mq&&D.mq.par)||{}, apres=0, gros=[];
  Object.keys(par).forEach(function(k){var l=par[k];l.forEach(function(t,i){if(!i)return;var pr=l[i-1];if(pr.net<0){apres++;if(q(t)>q(pr))gros.push(t)}})});
  return {G:G,apres:apres,gros:gros,oG:st2Lot(gros),med:st2Med(T.map(q))};
}
/* La perte max du jour (dailyLoss du compte) : chaque séance d'un compte qui en a une, son résultat et son
   pire point réalisé dans la journée (les trades fermés, dans l'ordre), rapportés à la limite. */
function st2Dll(D){
  if(D._dll)return D._dll;
  var A=D.data.accounts||{}, B=D.B, auj=D.auj, out=[], parCD={}, nC=0;
  D.Tc.forEach(function(t){var k=t.cle+'|'+t.date;(parCD[k]=parCD[k]||[]).push(t)});
  Object.keys(A).forEach(function(k){
    var a=A[k];if(!a)return;var dll=Math.abs(Number(a.dailyLoss)||0);if(!(dll>0))return;nC++;
    ['challenge','funded'].forEach(function(ph){((a[ph]&&a[ph].days)||[]).forEach(function(x){
      if(x&&x.sw&&typeof x.sw==='object')return;   // une séance swing (des positions clôturées) n'est pas une séance de scalping
      var iso=String(x&&x.date||'').slice(0,10);if(!iso||iso>auj||(B.de&&(iso<B.de||iso>B.a)))return;
      var pl=parseFloat(x.pl)||0, l=parCD[k+'|'+iso], bas=Math.min(0,pl), intra=false;
      if(l&&l.length){var c=0;l.slice().sort(function(p,q){return p.s0-q.s0}).forEach(function(t){c+=t.net;if(c<bas-0.005){bas=c;intra=true}})}
      if(!l&&!pl)return;   // une séance à saisir, sans rien dedans
      out.push({cle:k,nom:st2Nom(D.data,k),iso:iso,pl:pl,bas:bas,dll:dll,u:-bas/dll,intra:intra});
    })});
  });
  out.sort(function(a,b){return a.iso<b.iso?-1:a.iso>b.iso?1:0});
  var proche=out.filter(function(o){return o.u>=0.8&&o.u<1}), dep=out.filter(function(o){return o.u>=1});
  return D._dll={L:out,proche:proche,dep:dep,comptes:nC,pire:out.reduce(function(m,o){return !m||o.u>m.u?o:m},null)};
}
/* Les horaires de la Discipline : pour chaque trade, les fenêtres de son compte ce jour-là (la fiche du
   compte, sinon les règles « Trader uniquement de … à … » qui le concernent), heure de Paris. */
function st2HorDsc(D){
  if(D._hor)return D._hor;
  var R={};try{R=(typeof riskData==='function'&&riskData())||{}}catch(e){}
  var C=R.comptes||{}, regles=[];try{regles=(typeof dscRegles==='function'?dscRegles():[])||[]}catch(e){}
  var RE1=/^Trader uniquement de (\d{2}:\d{2}) à (\d{2}:\d{2})$/, RE2=/^Trader uniquement en .*\((\d{2}:\d{2}) → (\d{2}:\d{2})\)$/;
  var mn=function(h){var p=String(h).split(':');return (+p[0])*3600+(+p[1])*60};
  var fenDe=function(cle,dow){
    var F=C[cle], FJ=F&&typeof ficheJourEff==='function'?ficheJourEff(F,dow):null, h=FJ&&typeof ficheHoraires==='function'?ficheHoraires(FJ):[];
    var fen=h.map(function(w){return {de:mn(w.de),a:mn(w.a),t:w.de+' → '+w.a}});
    if(!fen.length)regles.forEach(function(r){
      if(!r||(Array.isArray(r.jours)&&r.jours.length&&r.jours.indexOf(dow)<0))return;
      var cp=Array.isArray(r.accounts)?r.accounts:[];if(cp.length&&cp.indexOf(cle)<0)return;
      var lb=String(r.label||'').trim(), m=RE1.exec(lb)||RE2.exec(lb);if(m)fen.push({de:mn(m[1]),a:mn(m[2]),t:m[1]+' → '+m[2]});
    });
    return fen;
  };
  var dansF=function(s,w){return w.de<=w.a?(s>=w.de&&s<w.a):(s>=w.de||s<w.a)};
  var cache={}, ins=[], hors=[], sans=0, fens={};
  D.T.forEach(function(t){
    var dow=new Date(String(t.pDate||t.date)+'T12:00:00').getDay(), ck=t.cle+'|'+dow, fen=cache[ck]||(cache[ck]=fenDe(t.cle,dow));
    if(!fen.length){sans++;return}
    fen.forEach(function(w){fens[w.t]=1});
    (fen.some(function(w){return dansF(t.pSec,w)})?ins:hors).push(t);
  });
  return D._hor={ins:ins,hors:hors,sans:sans,n:ins.length+hors.length,oI:st2Lot(ins),oH:st2Lot(hors),fens:Object.keys(fens)};
}
/* La règle de constance d'un compte, lue dans le comparateur (la formule et la taille du compte) :
   la « constance » d'une évaluation, la « cohérence » d'un financé. null : la firme n'est pas connue. */
function st2PctTexte(s){var m=/(\d+(?:[.,]\d+)?)\s*%/.exec(String(s||''));return m?parseFloat(m[1].replace(',','.')):null}
function st2RegleConstance(a,ph){
  var c=a&&a.cpf;if(!c||!c.f||typeof cpfFirme!=='function')return null;
  var f=null;try{f=cpfFirme(c.f)}catch(e){f=null}if(!f)return null;
  var fin=c.type==='fin'||ph==='funded', L=fin?(f.finances||[]):(f.evals||[]), p=null;
  for(var i=0;i<L.length;i++)if(L[i].id===c.p){p=L[i];break}
  if(fin&&!p&&typeof wcfFinPour==='function'){try{p=wcfFinPour(f,c.p)}catch(e){p=null}}
  if(!p)return null;
  var t=null;(p.tailles||[]).forEach(function(x){if(Number(x.t)===Number(c.t||a.size))t=x});
  if(!t)return null;
  var v=fin?st2PctTexte(t.coherence):(t.constance!=null?Number(t.constance):null);
  var nom=a2FirmeTxt(f.nom||a.propFirm);
  if(v==null||!(v>0)||v>=100)return {aucune:true,firme:nom,formule:p.nom||'',txt:fin?String(t.coherence||''):''};
  return {v:v,firme:nom,formule:p.nom||'',txt:fin?String(t.coherence||''):v+'\u00a0%'};
}
/* La constance des comptes en cours de la période (ceux que compte la rubrique) : la part de la meilleure
   journée dans le gain du compte (depuis l'ouverture pour un challenge, depuis le dernier payout pour un financé). */
function st2Constance(D){
  if(D._cst)return D._cst;
  var A=D.data.accounts||{}, out=[], dans=null;
  if(D.F&&D.F.comptes){dans={};D.F.comptes.forEach(function(o){dans[o.cle]=1})}
  Object.keys(A).forEach(function(k){
    var a=A[k];if(!a||(a.state||'active')!=='active'||(dans&&!dans[k]))return;
    var ph=(a.phase||'challenge')==='funded'?'funded':'challenge', pd=a[ph]||{}, depuis='';
    if(ph==='funded'&&typeof payoutsListe==='function'){try{payoutsListe(pd).forEach(function(x){var d=String(x.date||'').slice(0,10);if(d>depuis)depuis=d})}catch(e){}}
    var par={};
    (pd.days||[]).forEach(function(x){var iso=String(x&&x.date||'').slice(0,10);if(!iso||iso>D.auj||(depuis&&iso<=depuis))return;par[iso]=(par[iso]||0)+(parseFloat(x.pl)||0)});
    var J=Object.keys(par).map(function(iso){return {iso:iso,v:par[iso]}}).filter(function(j){return j.v!==0});
    var tot=st2Sum(J,function(j){return j.v}), best=null;J.forEach(function(j){if(!best||j.v>best.v)best=j});
    if(!(tot>0)||!best||!(best.v>0)||J.length<2)return;
    var r=st2RegleConstance(a,ph), part=best.v/tot*100;
    out.push({cle:k,nom:st2Nom(D.data,k),ph:typeof dscPhaseDe==='function'?dscPhaseDe(a):ph,firme:a.propFirm||'',n:J.length,
      tot:tot,best:best.v,bestIso:best.iso,part:part,regle:r,depuis:depuis,
      dessus:!!(r&&r.v&&part>r.v+1e-9),besoin:r&&r.v?best.v/(r.v/100):null});
  });
  out.sort(function(a,b){return (b.dessus-a.dessus)||(b.part-a.part)});
  return D._cst=out;
}
/* Le plus gros recul d'une suite de journées : du sommet au creux, puis le temps pour le rattraper. */
function st2Recul(D){
  if(D._rec)return D._rec;
  var J=D.J, pic=0, picI=-1, cum=0, uw=[], pire=null, cour=null;
  J.forEach(function(j,i){
    cum+=j.v;
    if(cum>=pic-0.005){if(cour){cour.fin=j.iso;cour.finI=i;if(!pire||cour.mt>pire.mt)pire=cour;cour=null}if(cum>pic)pic=cum;picI=i}
    else{var b=pic-cum;if(!cour)cour={mt:b,de:picI>=0?J[picI].iso:'',deI:picI,bas:j.iso,basI:i,fin:'',finI:-1,pic:pic};else if(b>cour.mt){cour.mt=b;cour.bas=j.iso;cour.basI=i}}
    uw.push({iso:j.iso,v:Math.min(0,cum-pic),cum:cum});
  });
  var ouvert=cour;if(cour&&(!pire||cour.mt>pire.mt))pire=cour;
  var R={uw:uw,pire:pire,ouvert:ouvert,sommet:pic,fin:cum,sous:uw.filter(function(x){return x.v<-0.005}).length};
  if(pire){
    pire.descente=pire.basI-pire.deI;                       // journées du sommet au creux
    pire.remontee=pire.finI>=0?pire.finI-pire.basI:null;    // journées du creux au retour au sommet
    pire.manque=pire.finI>=0?0:Math.max(0,pire.pic-cum);    // ce qu'il reste à reprendre
  }
  return D._rec=R;
}

/* ─── 3. Le moteur des constats ───
   Chaque détecteur renvoie null ou un constat chiffré ; rien n'est écrit sans un chiffre calculé derrière,
   rien n'est prédit. Chaque constat sait où se lit son détail : sa rubrique (rub) et son bloc (bloc).
   Seuils : un constat n'apparaît qu'au-delà de son échantillon minimal (seuil) ; il est « solide » à 30 cas. */
function st2Coach(D){
  var out={fuites:[],forces:[],pistes:[],tous:[]};
  if(D.vierge||D.periodeVide)return out;
  var T=D.T, lib=D.B.sur, C=[];
  var tx=function(l){return l.length?Math.round(l.filter(function(t){return t.net>0}).length/l.length*100):0};
  var net=function(l){return st2Sum(l,function(t){return t.net})};
  var mk=function(o){o.fiable=o.n>=30;C.push(o)};
  var seancesDe=function(l){var s={};l.forEach(function(t){s[t.cle+'|'+t.date]=1});return Object.keys(s).length};
  var sens=function(s){return s==='L'?'longs':'shorts'};
  try{
    if(T.length){
      // La règle d'arrêt
      var A=st2Arret(T,900);
      if(A&&A.ok&&A.gain>=Math.max(50,0.05*Math.abs(A.total))&&A.apres>=10)
        mk({id:'arret',type:'fuite',titre:'Après '+st2H(A.k)+', tu rends '+st2M(A.gain),impact:A.gain,
          preuve:a2Plur(A.apres,'trade')+' après '+st2H(A.k)+' · '+st2M(A.netApres,true)+' · '+lib,
          action:'Ne plus ouvrir de position après '+st2H(A.k)+'.',regle:'Pas de nouvelle position après '+st2H(A.k),rub:'quand',bloc:'st2-b-horloge',n:A.apres,seuil:10,
          fig:{v:st2M(-A.gain),u:'rendus après '+st2H(A.k)},sous:'Avant '+st2H(A.k)+', ton net : '+st2M(A.v,true),ech:a2Plur(A.apres,'trade')+' après '+st2H(A.k)});
      // Les revanches
      var rev=T.filter(function(t){return t.rev}), nRev=net(rev);
      if(rev.length>=5&&nRev<0)
        mk({id:'revanche',type:'fuite',titre:'Tes trades de revanche : '+st2M(nRev),impact:-nRev,
          preuve:a2Plur(rev.length,'trade')+' pris moins de 2 min après un perdant · '+tx(rev)+'\u00a0% gagnés · '+lib,
          action:'Après un trade perdant, lâche l’écran deux minutes.',regle:'Après un trade perdant, 2 minutes sans trader',rub:'erreurs',bloc:'st2-b-perte',n:rev.length,seuil:5,
          fig:{v:st2M(nRev),u:'en '+a2Plur(rev.length,'revanche')},sous:'Tes autres trades : '+st2M(net(T)-nRev,true),ech:a2Plur(rev.length,'trade')+' de revanche'});
      if(!rev.length&&T.length>=30)
        mk({id:'revanche0',type:'force',titre:'Aucun trade de revanche sur '+a2Plur(T.length,'trade'),impact:0,
          preuve:'Jamais d’entrée moins de 2 min après un perdant · '+lib,action:'',regle:null,rub:'erreurs',bloc:'st2-b-perte',n:T.length,seuil:30,
          fig:{v:'0',u:'revanche sur '+a2Plur(T.length,'trade')},ech:a2Plur(T.length,'trade')});
      // Le rang dans la séance
      var bestK=null;
      for(var k=1;k<=8;k++){
        var l=T.filter(function(t){return t.rang>k});if(!l.length)break;
        var v=net(l);if(!bestK||v<bestK.v)bestK={k:k,v:v,l:l};
      }
      if(bestK&&bestK.v<0&&bestK.l.length>=15&&seancesDe(bestK.l)>=5)
        mk({id:'rang',type:'fuite',k:bestK.k+1,titre:'À partir du '+(bestK.k+1)+'e trade, tu perds '+st2M(-bestK.v),impact:-bestK.v,
          preuve:a2Plur(bestK.l.length,'trade')+' au-delà du '+(bestK.k===1?'1er':bestK.k+'e')+' · '+tx(bestK.l)+'\u00a0% gagnés · '+a2Plur(seancesDe(bestK.l),'séance')+' · '+lib,
          action:'Arrête-toi à '+a2Plur(bestK.k,'trade')+' par séance.',regle:bestK.k+' trade'+(bestK.k>1?'s':'')+' maximum par séance',rub:'erreurs',bloc:'st2-b-nb',n:bestK.l.length,seuil:15,
          fig:{v:st2M(bestK.v),u:'au-delà du '+st2Rangs(bestK.k)+' trade'},sous:(bestK.k===1?'Ton 1er trade de chaque séance : ':'Tes '+bestK.k+' premiers trades de chaque séance : ')+st2M(net(T)-bestK.v,true),ech:a2Plur(bestK.l.length,'trade')+' et '+a2Plur(seancesDe(bestK.l),'séance')});
      // La taille
      var med=st2Med(T.map(function(t){return Number(t.qty)||0}));
      if(med!=null){
        var gros=T.filter(function(t){return t.qty>med}), petits=T.filter(function(t){return t.qty<=med}), ng=net(gros);
        if(gros.length>=10&&ng<0&&tx(gros)<=tx(petits)-5)
          mk({id:'taille',type:'fuite',titre:'Au-delà de '+st2Nb(med,med%1?1:0)+' contrat'+(med>1?'s':'')+', tu perds '+st2M(-ng),impact:-ng,
            preuve:a2Plur(gros.length,'trade')+' · '+tx(gros)+'\u00a0% gagnés contre '+tx(petits)+'\u00a0% · '+lib,
            action:'Reste à '+st2Nb(med,med%1?1:0)+' contrat'+(med>1?'s':'')+' par trade.',regle:st2Nb(med,med%1?1:0)+' contrat'+(med>1?'s':'')+' maximum par trade',rub:'erreurs',bloc:'st2-b-taille',n:gros.length,seuil:10,
            fig:{v:st2M(ng),u:'au-delà de '+st2Nb(med,med%1?1:0)+' contrat'+(med>1?'s':'')},sous:'Jusqu’à '+st2Nb(med,med%1?1:0)+' contrat'+(med>1?'s':'')+' : '+st2M(net(petits),true),ech:a2Plur(gros.length,'trade')});
      }
      // La taille qui grossit juste après une perte (dans la même séance)
      var TG=st2Tailles(D);
      if(TG.gros.length>=5&&TG.oG.net<0)
        mk({id:'grossit',type:'fuite',titre:'Après une perte, tu grossis ta taille : '+st2M(TG.oG.net),impact:-TG.oG.net,
          preuve:a2Plur(TG.gros.length,'trade')+' plus gros que le perdant d’avant, sur '+a2Plur(TG.apres,'trade')+' pris après une perte · '+st2Pct(TG.oG.taux)+' gagnés · '+lib,
          action:'Après une perte, garde la même taille.',regle:'Après une perte, jamais une taille plus grosse',rub:'erreurs',bloc:'st2-b-taille',n:TG.gros.length,seuil:5,
          fig:{v:st2M(TG.oG.net),u:'en '+a2Plur(TG.gros.length,'trade')+' plus gros après une perte'},ech:a2Plur(TG.gros.length,'trade')});
      // Le sens
      var parS={L:T.filter(function(t){return t.sens==='L'}),S:T.filter(function(t){return t.sens!=='L'})};
      ['L','S'].forEach(function(s){
        var o=s==='L'?'S':'L', ns=net(parS[s]), no=net(parS[o]);
        if(parS[s].length>=15&&ns<0&&no>0)
          mk({id:'sens',type:'fuite',titre:'Tes '+sens(s)+' te coûtent '+st2M(-ns),impact:-ns,
            preuve:a2Plur(parS[s].length,'trade')+' · '+tx(parS[s])+'\u00a0% gagnés · contre '+st2M(no,true)+' en '+sens(o)+' · '+lib,
            action:s==='S'?'Revois ton plan à la vente.':'Revois ton plan à l’achat.',regle:null,rub:'edge',bloc:'st2-b-ls',n:parS[s].length,seuil:15,
            fig:{v:st2M(ns),u:'en '+sens(s)},ech:a2Plur(parS[s].length,'trade')});
        var E=st2Edge(parS[s].map(function(t){return t.net}));
        if(parS[s].length>=15&&ns>0&&E.pf>=1.5)
          C.push({id:'sens+',type:'force',titre:'Tes '+sens(s)+' te rapportent '+st2M(ns),impact:ns,cand:1,
            preuve:a2Plur(parS[s].length,'trade')+' · '+tx(parS[s])+'\u00a0% gagnés · profit factor '+st2Pf(E.pf)+' · '+lib,
            action:'',regle:null,rub:'edge',bloc:'st2-b-ls',n:parS[s].length,seuil:15,fiable:parS[s].length>=30,
            fig:{v:st2M(ns,true),u:'en '+sens(s)},ech:a2Plur(parS[s].length,'trade')});
      });
      // Le contrat
      var parR={};T.forEach(function(t){(parR[t.rac]=parR[t.rac]||[]).push(t)});
      var racs=Object.keys(parR);
      if(racs.length>=2){
        var pire=null, mieux=null;
        racs.forEach(function(r){var v=net(parR[r]);if(parR[r].length>=15&&v<0&&(!pire||v<pire.v))pire={r:r,v:v};if(v>0&&(!mieux||v>mieux.v))mieux={r:r,v:v}});
        if(pire)mk({id:'contrat',type:'fuite',titre:'Le '+pire.r+' te coûte '+st2M(-pire.v),impact:-pire.v,
          preuve:a2Plur(parR[pire.r].length,'trade')+' · '+tx(parR[pire.r])+'\u00a0% gagnés · '+lib,
          action:mieux?'Concentre-toi sur le '+mieux.r+'.':'Revois ton plan sur le '+pire.r+'.',regle:null,rub:'edge',bloc:'st2-b-instr',n:parR[pire.r].length,seuil:15,
          fig:{v:st2M(pire.v),u:'sur le '+pire.r},sous:mieux?'Le '+mieux.r+', lui : '+st2M(mieux.v,true):null,ech:a2Plur(parR[pire.r].length,'trade')});
      }
      // La durée
      var gs=T.filter(function(t){return t.net>0}).map(function(t){return Number(t.sec)||0}), ps=T.filter(function(t){return t.net<0}).map(function(t){return Number(t.sec)||0});
      var mg=st2Med(gs), mp=st2Med(ps);
      if(gs.length>=10&&ps.length>=10&&mg>0&&mp>=1.5*mg)
        mk({id:'duree',type:'piste',titre:'Tu gardes tes perdants '+st2Nb(mp/mg,1)+'× plus longtemps',impact:null,
          preuve:'Médiane '+st2Duree(Math.round(mp))+' pour un perdant, '+st2Duree(Math.round(mg))+' pour un gagnant · '+lib,
          action:'Pose ton stop dès l’entrée et ne le recule jamais.',regle:'Stop posé dès l’entrée, jamais reculé',rub:'erreurs',bloc:'st2-b-duree',n:Math.min(gs.length,ps.length),seuil:10,
          fig:{v:'×'+st2Nb(mp/mg,1),cls:'st2-or-t',u:'plus longtemps pour un perdant'},ech:a2Plur(ps.length,'perdant')+', '+a2Plur(gs.length,'gagnant')});
      // La meilleure fenêtre d'une heure
      var fen=null, b15={};
      T.forEach(function(t){var q=Math.floor(t.pSec/900)*900;(b15[q]=b15[q]||[]).push(t)});
      Object.keys(b15).map(Number).forEach(function(q){
        var l2=[];for(var j=0;j<4;j++)if(b15[q+j*900])l2=l2.concat(b15[q+j*900]);
        if(l2.length<8)return;
        var E2=st2Edge(l2.map(function(t){return t.net}));
        if(E2.net>0&&E2.pf>=1.5&&(!fen||E2.net>fen.v))fen={q:q,v:E2.net,n:l2.length,t:E2.taux};
      });
      if(fen)C.push({id:'fenetre+',type:'force',titre:'Ta meilleure fenêtre : '+st2H(fen.q)+' – '+st2H(fen.q+3600),impact:fen.v,q:fen.q,
        fig:{v:st2M(fen.v,true),u:'entre '+st2H(fen.q)+' et '+st2H(fen.q+3600)},ech:a2Plur(fen.n,'trade'),
        preuve:a2Plur(fen.n,'trade')+' · '+Math.round(fen.t)+'\u00a0% gagnés · heure de Paris · '+lib,action:'',regle:null,rub:'quand',bloc:'st2-b-horloge',n:fen.n,seuil:8,fiable:fen.n>=30});
      // Hors de tes horaires de la Discipline
      var HD=st2HorDsc(D);
      if(HD.hors.length>=5&&HD.oH.net<0)
        mk({id:'hors',type:'fuite',titre:'Hors de tes horaires, tu perds '+st2M(-HD.oH.net),impact:-HD.oH.net,
          preuve:a2Plur(HD.hors.length,'trade')+' pris hors des fenêtres de ta Discipline · '+st2Pct(HD.oH.taux)+' gagnés · '+lib,
          action:'Ne trade que dans tes horaires.',regle:null,rub:'quand',bloc:'st2-b-hor',n:HD.hors.length,seuil:5,
          fig:{v:st2M(HD.oH.net),u:'hors de tes horaires'},sous:'Dans tes horaires : '+st2M(HD.oI.net,true),ech:a2Plur(HD.hors.length,'trade')+' hors horaires'});
    }
    // Les frais
    if(D.R&&D.R.brut>0&&D.R.n>=30&&D.R.frais>=0.2*D.R.brut)
      mk({id:'frais',type:'piste',titre:'Les frais mangent '+Math.round(D.R.frais/D.R.brut*100)+'\u00a0% de ton brut',impact:null,
        preuve:st2M(D.R.frais)+' de frais sur '+st2M(D.R.brut)+' de brut · '+a2Plur(D.R.n,'trade')+' · '+lib,
        action:'Moins de trades, ou des trades qui vont plus loin.',regle:null,rub:'edge',bloc:'st2-b-frais',n:D.R.n,seuil:30,
        fig:{v:Math.round(D.R.frais/D.R.brut*100)+'\u00a0%',cls:'st2-or-t',u:'du brut part en frais'},sous:st2M(D.R.frais)+' de frais sur la période',ech:a2Plur(D.R.n,'trade')});
    // La concentration
    if(D.EJ.top3!=null&&D.EJ.top3>=50&&D.J.length>=10)
      mk({id:'concentration',type:'piste',titre:'3 journées font '+Math.round(D.EJ.top3)+'\u00a0% de tes gains',impact:null,
        preuve:a2Plur(D.EJ.n80,'journée')+(D.EJ.n80>1?' font':' fait')+' 80\u00a0% des gains · '+a2Plur(D.J.length,'journée')+' · '+lib,
        action:'Tes jours ordinaires doivent rapporter, pas seulement les grands.',regle:null,rub:'gain',bloc:'st2-b-regu',n:D.J.length,seuil:10,
        fig:{v:Math.round(D.EJ.top3)+'\u00a0%',cls:'st2-or-t',u:'de tes gains en 3 journées'},ech:a2Plur(D.J.length,'journée')});
    // La perte max du jour
    var DL=st2Dll(D), dl=DL.proche.concat(DL.dep);
    if(DL.L.length>=5&&dl.length>=2){
      var nDl=st2Sum(dl,function(o){return o.pl});
      mk({id:'dll',type:'fuite',titre:'Tu as frôlé ta perte max du jour '+dl.length+' fois',impact:Math.max(0,-nDl),
        preuve:dl.length+' séances sur '+DL.L.length+' à plus de 80\u00a0% de la perte max du jour du compte'+(DL.dep.length?', dont '+DL.dep.length+' au-delà':'')+' · '+lib,
        action:'Coupe ta journée avant 80\u00a0% de ta perte max du jour.',regle:'Couper la journée à 80 % de la perte max du jour',rub:'erreurs',bloc:'st2-b-dll',n:DL.L.length,seuil:5,
        fig:{v:st2M(nDl),u:'sur ces '+a2Plur(dl.length,'séance')},ech:a2Plur(DL.L.length,'séance')});
    }
    // Le jour de la semaine (le dimanche rangé au lundi)
    if(D.J.length){
      var moyG=D.EJ.esper, parJ={};
      D.J.forEach(function(j){var w=new Date(j.iso+'T12:00:00').getDay();if(w===0)w=1;(parJ[w]=parJ[w]||[]).push(j.v)});
      var pireJ=null, mieuxJ=null;
      Object.keys(parJ).forEach(function(w){
        var l3=parJ[w], s=st2Sum(l3), m=s/l3.length, E3=st2Edge(l3);
        if(l3.length>=4&&s<0&&m<moyG&&(!pireJ||s<pireJ.s))pireJ={w:+w,s:s,n:l3.length,t:E3.taux};
        if(l3.length>=4&&s>0&&E3.pf>=1.5&&(!mieuxJ||s>mieuxJ.s))mieuxJ={w:+w,s:s,n:l3.length,t:E3.taux};
      });
      if(pireJ)mk({id:'jour',type:'fuite',titre:'Le '+ST2_JOURS[pireJ.w]+' te coûte '+st2M(Math.round(-pireJ.s)),impact:-pireJ.s,
        preuve:a2Plur(pireJ.n,'journée')+' · '+Math.round(pireJ.t)+'\u00a0% vertes · '+lib,
        action:'Le '+ST2_JOURS[pireJ.w]+', trade en demi-taille.',regle:'Le '+ST2_JOURS[pireJ.w]+' : demi-taille',rub:'quand',bloc:'st2-b-jours',n:pireJ.n,seuil:4,
        fig:{v:st2M(-Math.round(-pireJ.s)),u:'sur '+a2Plur(pireJ.n,ST2_JOURS[pireJ.w])},sous:st2M(pireJ.s/pireJ.n,true)+' par '+ST2_JOURS[pireJ.w]+' en moyenne',ech:a2Plur(pireJ.n,'journée')});
      if(mieuxJ)C.push({id:'jour+',type:'force',titre:'Le '+ST2_JOURS[mieuxJ.w]+' te rapporte '+st2M(mieuxJ.s),impact:mieuxJ.s,
        preuve:a2Plur(mieuxJ.n,'journée')+' · '+Math.round(mieuxJ.t)+'\u00a0% vertes · '+lib,action:'',regle:null,rub:'quand',bloc:'st2-b-jours',n:mieuxJ.n,seuil:4,fiable:mieuxJ.n>=30,
        fig:{v:st2M(mieuxJ.s,true),u:'sur '+a2Plur(mieuxJ.n,ST2_JOURS[mieuxJ.w])},sous:st2M(mieuxJ.s/mieuxJ.n,true)+' par '+ST2_JOURS[mieuxJ.w]+' en moyenne',ech:a2Plur(mieuxJ.n,'journée')});
      // Les jours d'annonce
      if(typeof macroDe==='function'){
        var ann=[], calme=[];
        D.J.forEach(function(j){var m=macroDe(j.iso);if(m===null)return;(m.length?ann:calme).push(j.v)});
        var mA=ann.length?st2Sum(ann)/ann.length:0, mC=calme.length?st2Sum(calme)/calme.length:0;
        if(ann.length>=4&&mA<0&&mA<mC)
          mk({id:'annonce',type:'fuite',titre:'Les jours d’annonce te coûtent '+st2M(-st2Sum(ann)),impact:-st2Sum(ann),
            preuve:a2Plur(ann.length,'journée')+' d’annonce · '+st2M(mA,true)+' par journée contre '+st2M(mC,true)+' les jours calmes · '+lib,
            action:'Les jours d’annonce, trade en demi-taille.',regle:'Les jours d’annonce, demi-taille',rub:'quand',bloc:'st2-b-annonces',n:ann.length,seuil:4,
            fig:{v:st2M(st2Sum(ann)),u:'sur '+a2Plur(ann.length,'jour')+' d’annonce'},sous:st2M(mA,true)+' par journée d’annonce, '+st2M(mC,true)+' un jour calme',ech:a2Plur(ann.length,'journée')+' d’annonce'});
      }
      // Le lendemain d'une journée rouge
      var ap=D.S.chrono&&D.S.chrono.apres;
      if(ap&&ap.perte.n>=5){
        var mP=ap.perte.som/ap.perte.n, mG2=ap.gain.n?ap.gain.som/ap.gain.n:0;
        if(mP<0&&mP<mG2)
          mk({id:'lendemain',type:'fuite',titre:'Le lendemain d’une journée rouge : '+st2M(mP)+' en moyenne',impact:-ap.perte.som,
            preuve:a2Plur(ap.perte.n,'journée')+' après une rouge · contre '+st2M(mG2,true)+' après une verte · '+lib,
            action:'Le lendemain d’une journée rouge, trade en demi-taille.',regle:'Le lendemain d’une journée rouge, demi-taille',rub:'erreurs',bloc:'st2-b-perte',n:ap.perte.n,seuil:5,
            fig:{v:st2M(mP),u:'par journée'},sous:'Soit '+st2M(ap.perte.som)+' sur '+a2Plur(ap.perte.n,'lendemain')+' de journée rouge',ech:a2Plur(ap.perte.n,'journée')});
      }
      // Quand tu tiens tes règles
      if(typeof dscScoreDe==='function'){
        var DS=st2DscJours(D), par=[], non=[];
        D.J.forEach(function(j){(DS[j.iso]==='parfait'?par:non).push(j.v)});
        if(par.length>=3&&non.length>=3){
          var mPa=st2Sum(par)/par.length, mNo=st2Sum(non)/non.length, ec=mPa-mNo;
          // Le verbe suit le signe : des journées qui perdent ne « rapportent » pas.
          if(ec>0)C.push({id:'parfait',type:'force',titre:'Tes journées parfaites '+st2Mieux(mPa,mNo),impact:ec*non.length,
            fig:{v:st2M(ec,true),u:'par journée'},sous:'L’écart moyen entre une journée parfaite et les autres',ech:a2Plur(par.length,'journée parfaite','journées parfaites')+' sur '+a2Plur(par.length+non.length,'journée'),
            preuve:a2Plur(par.length,'journée')+' parfaite'+(par.length>1?'s':'')+' : '+st2M(mPa,true)+' en moyenne, contre '+st2M(mNo,true)+' · '+lib,
            action:'',regle:null,rub:'erreurs',bloc:'st2-b-disc',n:par.length,seuil:3,fiable:par.length>=30});
        }
      }
    }
  }catch(e){console.error('st2Coach:',e)}
  var poids=function(o){return (o.impact||0)*Math.min(1,o.n/30)};
  C.forEach(function(o){if(o.fiable==null)o.fiable=o.n>=30});
  out.fuites=C.filter(function(o){return o.type==='fuite'}).sort(function(a,b){return poids(b)-poids(a)});
  // Une seule force par famille (sens+, jour+…) : la plus forte.
  var vusF={};
  out.forces=C.filter(function(o){return o.type==='force'}).sort(function(a,b){return poids(b)-poids(a)}).filter(function(o){if(vusF[o.id])return false;vusF[o.id]=1;return true});
  out.pistes=C.filter(function(o){return o.type==='piste'});
  out.tous=out.fuites.concat(out.forces,out.pistes);
  return out;
}
/* Le bilan du soir d'une journée : parfait, tenu (un bilan, mais des cases manquent) ou sans bilan. */
function st2DscJours(D){
  if(D._dsc)return D._dsc;
  var RD={}, o={};
  try{RD=(typeof riskData==='function'&&riskData().days)||{}}catch(e){}
  D.J.forEach(function(j){var s=null;if(RD[j.iso]&&typeof dscScoreDe==='function'){try{s=dscScoreDe(j.iso)}catch(e){}}
    o[j.iso]=s&&typeof dscTenu==='function'&&dscTenu(s)?(dscParfait(s)?'parfait':'tenu'):'sans'});
  D._dsc=o;return o;
}
/* « Tes journées parfaites … » : a fait mieux que b, dit avec le verbe qui va avec les signes
   (deux moyennes dans le rouge : elles ne « rapportent » pas, elles coûtent moins). */
function st2Mieux(a,b){
  if(a<0&&b<0)return 'te coûtent '+st2M(a-b)+' de moins';
  return 'rapportent '+st2M(a-b)+' de plus';
}
function st2Rangs(n){return n===1?'1er':n+'e'}
/* La règle est-elle déjà dans la Discipline ? */
function st2RegleDeja(label){
  if(!label)return false;
  try{var L=typeof dscRegles==='function'?dscRegles():[];var x=String(label).trim().toLowerCase();
    return (L||[]).some(function(r){return r&&String(r.label||'').trim().toLowerCase()===x})}catch(e){return false}
}
/* « Ajouter à ma Discipline » : une fenêtre maison, puis la règle rejoint le bilan du soir. */
async function st2Regle(i,btn){
  var D=window._st2D;if(!D)return;
  var c=D.cts.tous[i];if(!c||!c.regle)return;
  // Un double clic n'ouvre qu'une fenêtre, et la règle n'entre qu'une fois.
  if(window._st2RegleEnCours||(btn&&btn.disabled))return;
  if(st2RegleDeja(c.regle))return;
  window._st2RegleEnCours=1;if(btn)btn.disabled=true;
  var oui=false;
  try{oui=await jdConfirmer({titre:'Ajouter cette règle à ta Discipline ?',texte:'« '+c.regle+' » apparaîtra chaque soir dans ton bilan.',ok:'Ajouter'})}
  finally{window._st2RegleEnCours=0}
  if(!oui||st2RegleDeja(c.regle)){if(btn&&btn.isConnected)btn.disabled=false;return}
  var d=getUserData(), R=ensureRiskShape(d).risk, L=dscRegles();
  if(!Array.isArray(R.regles))R.regles=L;
  R.regles.push({id:dscId(),label:c.regle,desc:'Proposée par tes statistiques : '+c.preuve,accounts:[],jours:[]});
  await saveUserData(d);
  st2CoachMaj();
  jdAlerte({titre:'Règle ajoutée',texte:'Tu la retrouveras dans Discipline, dans ton bilan du soir.',type:'ok'});
}

/* ─── 1.4 Le rendu ───
   ST2_MODE dit comment la page se dessine : 1 = l'arrivée (tout se joue), 2 = la période change (les
   tracés rejouent), 0 = une saisie, une rubrique ou un bloc redessiné seul (rien ne bouge). ST2_VU garde les
   plaques déjà parues pendant cette visite : elles ne rejouent pas leur entrée. */
var ST2_MODE=0, ST2_VU={}, ST2_TON='nul';
function st2Ton(v){return v>0.005?'pos':v<-0.005?'neg':'nul'}
function st2Sens(v){return v>0.005?'hausse':v<-0.005?'baisse':'nul'}
function st2Rendre(data){
  var h=document.getElementById('st2');if(!h)return;
  var fc=st2FocusCle(h);
  window._st2Larg=h.clientWidth||0;
  ST2_TIPS=[];window._st2Sc=null;window._st2Vis=null;
  ST2_MODE=+window.stEntree||0;
  if(ST2_MODE===1)ST2_VU={};
  var D=st2Donnees(data||getUserData()||{});
  window._st2D=D;
  ST2_TON=D.vierge||D.periodeVide?'nul':st2Ton(D.EJ.net);
  h.classList.remove('t-pos','t-neg','t-nul');h.classList.add('t-'+ST2_TON);
  if(D.vierge){
    h.innerHTML=st2ViergeHTML(D);
  }else{
    var mob=st2Mobile();
    h.innerHTML=st2BarreHTML(D,mob)+st2VerdictHTML(D)+st2FaireHTML(D)+st2CarteSecHTML(D)
      +ST2_RUBS.map(function(r){return st2RubHTML(D,r.id)}).join('');
    st2Viseurs(h);
    if(typeof staLier==='function')staLier(h);
  }
  st2Brancher(h);
  st2Lier(h);
  st2Reveler(h);
  // Le voile de la barre et le pouce du sommaire se relisent au prochain cadre (lire la mise en page ici forcerait un calcul).
  requestAnimationFrame(function(){st2Colle();ST2_NAVV=0;st2NavMarquer(ST2_COUR);st2Suivre()});
  // Recentrer les rails lit la mise en page : au prochain cadre, juste avant l'affichage.
  requestAnimationFrame(function(){st2RailCentrer(h);st2OmbresTout(h)});
  st2FocusRendre(h,fc);
  st2Arrivee(h);
  ST2_MODE=0;
}
/* Le focus clavier survit au rendu : on note l'élément actif (sa période, son onglet, son action,
   sa place dans sa section), puis on le rend à son équivalent sans faire défiler. */
function st2FocusCle(h){
  var a=document.activeElement;if(!a||!h.contains(a)||a===h)return null;
  if(a.hasAttribute('data-per'))return {sel:'[data-per="'+a.getAttribute('data-per')+'"]'};
  if(a.classList.contains('st2-mpil'))return {sel:'.st2-mpil'};
  if(a.hasAttribute('data-nav'))return {sel:'.st2-nav [data-nav="'+a.getAttribute('data-nav')+'"]'};
  if(a.hasAttribute('data-cs'))return {sel:'[data-cs="'+a.getAttribute('data-cs')+'"]'};
  if(a.hasAttribute('data-det'))return {sel:'[data-det="'+a.getAttribute('data-det')+'"]'};
  if(a.hasAttribute('onclick'))return {sel:'[onclick="'+a.getAttribute('onclick').replace(/"/g,'\\"')+'"]'};
  var sec=a.closest('[id^="st2-b-"],section[id]');
  if(sec){var l=[].slice.call(sec.querySelectorAll('[tabindex="0"],button')), i=l.indexOf(a);if(i>=0)return {sec:sec.id,i:i}}
  return null;
}
function st2FocusRendre(h,c){
  if(!c)return;
  var el=null;
  try{
    if(c.sel)el=h.querySelector(c.sel);
    else{var sec=document.getElementById(c.sec);if(sec){var l=sec.querySelectorAll('[tabindex="0"],button');el=l[Math.min(c.i,l.length-1)]}}
  }catch(e){}
  if(el&&el.focus)el.focus({preventScroll:true});
}
/* Un rail qui défile s'estompe du côté où il reste des pastilles cachées (classes st2-fg / st2-fd). */
function st2Ombres(r){
  var x=r.scrollLeft, g=x>2, d=x+r.clientWidth<r.scrollWidth-2;
  r.classList.toggle('st2-fg',g);r.classList.toggle('st2-fd',d);
}
function st2OmbresTout(h){h.querySelectorAll('[data-st2-rail],.st2-nav-in').forEach(st2Ombres)}
/* Le rail de période (et les autres rails défilants) montre toujours sa pastille choisie. */
function st2RailCentrer(h){
  if(!st2Mobile())return;   // sur ordinateur, les rails tiennent sur la ligne
  h.querySelectorAll('[data-st2-rail]').forEach(function(r){
    if(r.scrollWidth<=r.clientWidth+1)return;
    var on=r.querySelector('.on');if(!on)return;
    var rr=r.getBoundingClientRect(), ro=on.getBoundingClientRect();
    r.scrollLeft=Math.max(0,r.scrollLeft+(ro.left-rr.left)-(r.clientWidth-ro.width)/2);
  });
}
/* ─── Le sommaire (dans la barre collante) ───
   Le sélecteur segmenté d'Apple : chaque partie de la page a son bouton (sa réponse dans son aria-label), un clic y mène ;
   le pouce gris glisse sous la partie qu'on lit (st2Suivre, au défilement). Plus d'onglets : toute la page se lit en
   défilant, comme avant le cockpit en rubriques. */
function st2NavHTML(D){
  var h='<i class="st2-nav-pil" aria-hidden="true"></i>';
  st2SommVu(D).forEach(function(s){
    var on=s.id===ST2_COUR, V=st2RubDe(s.id)?st2RubVerdict(D,s.id):null;
    h+='<button type="button" data-nav="'+s.id+'" aria-controls="'+s.cible+'"'+(on?' class="on" aria-current="true"':'')
      +' aria-label="'+a2E(s.tab+(V?' : '+V.court:''))+'">'+st2Ico(s.ico)+'<span class="st2-nav-l">'+s.tab+'</span><span class="st2-nav-c" aria-hidden="true">'+s.court+'</span></button>';
  });
  return h;
}
/* La hauteur que la barre collée prend en haut de l'écran (une rubrique ouverte s'arrête dessous). */
function st2DockBas(){
  var d=document.querySelector('#st2 .st2-dock');if(!d)return 150;
  return (parseFloat(getComputedStyle(d).top)||0)+d.offsetHeight;
}
/* Aller à une rubrique (le sommaire, « Voir le détail » d'une erreur) : la page y défile ; o.bloc = un bloc à montrer,
   qui s'allume. */
function st2Onglet(id,o){
  o=o||{};
  if(o.bloc&&document.getElementById(o.bloc)){st2Flash(o.bloc);return}
  var S=st2SommDe(id);if(S)st2Aller(S.cible);
}
/* La partie qu'on lit : la dernière dont le haut est passé sous la barre collée (en bas de la page, la dernière). */
function st2Suivre(){
  var h=document.getElementById('st2');if(!h||!h.offsetParent||!h.querySelector('.st2-nav'))return;
  if(performance.now()<ST2_NAVV)return;
  var bas=st2DockBas()+56, cur=ST2_SOMM[0].id, der=null;
  ST2_SOMM.forEach(function(S){var e=document.getElementById(S.cible);if(!e)return;der=S.id;if(e.getBoundingClientRect().top<=bas)cur=S.id});
  if(der&&window.scrollY>40&&innerHeight+window.scrollY>=document.documentElement.scrollHeight-6)cur=der;
  if(cur!==ST2_COUR){ST2_COUR=cur;st2NavMarquer(cur)}
}
/* La place d'un élément dans la page, sans ses décalages d'entrée (translate, transform) : la mise en page seule. */
function st2DocY(el){var y=0;while(el){y+=el.offsetTop||0;el=el.offsetParent}return y}
function st2Aller(id){
  var s=document.getElementById(id);if(!s)return;
  // Le sommaire montre tout de suite la partie visée (le défilement doux ne le fait pas passer par celles d'entre deux).
  var so=st2SommDeEl(s);if(so){ST2_COUR=so;st2NavMarquer(so);ST2_NAVV=performance.now()+(st2Calme()?60:1100);setTimeout(st2Suivre,st2Calme()?80:1150)}
  // Une plaque pas encore parue est encore décalée de son entrée : elle paraît d'emblée, à sa place.
  var pl=s.closest('.st2-pl');if(pl&&pl.classList.contains('st2-rv')&&!pl.classList.contains('vu')){pl.classList.add('deja');st2Voir(pl)}
  // Les blocs qui entrent glissent encore de quelques pixels : on vise leur place finale.
  window.scrollTo({top:Math.max(0,st2DocY(s)-st2DockBas()-14),behavior:st2Calme()?'auto':'smooth'});
}
function st2Flash(id){
  var s=document.getElementById(id);if(!s)return;
  st2Aller(id);s.classList.remove('st2-flash');void s.offsetWidth;s.classList.add('st2-flash');
  setTimeout(function(){s.classList.remove('st2-flash')},1300);
}
/* La pastille glisse sous l'onglet choisi ; le rail défile pour le garder en vue. */
function st2NavMarquer(id){
  document.querySelectorAll('#st2 .st2-nav').forEach(function(nav){
    var on=nav.querySelector('[data-nav="'+id+'"]'), pil=nav.querySelector('.st2-nav-pil'), r=nav.querySelector('.st2-nav-in');
    nav.querySelectorAll('[data-nav]').forEach(function(b){var k=b===on;b.classList.toggle('on',k);if(k)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')});
    if(!pil||!on)return;
    pil.style.width=on.offsetWidth+'px';pil.style.transform='translateX('+on.offsetLeft+'px)';pil.style.opacity='1';
    // La première pose est immédiate ; ensuite la pastille glisse.
    if(!pil.classList.contains('pret'))requestAnimationFrame(function(){pil.classList.add('pret')});
    if(r&&r.scrollWidth>r.clientWidth+1){var c=on.offsetLeft-(r.clientWidth-on.offsetWidth)/2;
      if(Math.abs(r.scrollLeft-c)>2)r.scrollTo({left:Math.max(0,c),behavior:st2Calme()||!pil.classList.contains('pret')?'auto':'smooth'})}
  });
}
/* Un bloc redessiné seul (la semaine, l'horloge, les firmes…) : les bulles s'ajoutent sans vider le jeu,
   il reste à sa place, sans rejouer son entrée. */
function st2BlocMaj(id,fn){
  var s=document.getElementById(id), D=window._st2D;if(!s||!D)return;
  var h=document.getElementById('st2'), fc=h?st2FocusCle(h):null;
  ST2_MODE=0;
  var html=fn(D);
  if(!html){s.remove();return}
  s.outerHTML=html;
  if(h){st2Lier(h);st2Viseurs(h);if(typeof staLier==='function')staLier(h);requestAnimationFrame(function(){st2RailCentrer(h);st2OmbresTout(h)});st2FocusRendre(h,fc)}
}
/* Le coach a changé (une règle ajoutée) : les deux cartes de l'essentiel, et le classement des erreurs. */
function st2CoachMaj(){
  st2BlocMaj('st2-faire',st2FaireHTML);
  if(document.getElementById('st2-b-liste'))st2BlocMaj('st2-b-liste',st2ListeBloc);
}
/* Le détail d'un bloc se déplie (gardé d'une visite à l'autre). */
function st2DetBascule(b){
  var id=b.getAttribute('data-det'), z=document.getElementById('st2-d-'+id);if(!z)return;
  var o=z.hidden;z.hidden=!o;b.setAttribute('aria-expanded',String(o));
  var t=b.querySelector('span');if(t)t.textContent=o?'Masquer le détail':(b.getAttribute('data-lab')||'Voir le détail');
  if(o)ST2.det[id]=1;else delete ST2.det[id];st2Garder();
}
/* ─── L'entrée des plaques : chacune paraît quand on la voit (IntersectionObserver → .vu), puis ce
   qu'elle contient s'anime (barres, anneaux, chiffres) ; .fini arrête tout une fois l'entrée jouée. ─── */
function st2PlCls(id){
  if(st2Calme())return ' vu fini';
  if(ST2_VU['st2-'+id])return ST2_MODE===2?' vu':' vu fini';
  return ' st2-rv';
}
function st2Reveler(h){
  if(window._st2rv){try{window._st2rv.disconnect()}catch(e){}window._st2rv=null}
  // Une période qui change rejoue les tracés des plaques déjà vues, puis les arrête.
  h.querySelectorAll('.st2-pl.vu:not(.fini)').forEach(function(p){clearTimeout(p._st2f);p._st2f=setTimeout(function(){p.classList.add('fini')},1800)});
  var l=[].slice.call(h.querySelectorAll('.st2-pl.st2-rv:not(.vu)'));if(!l.length)return;
  if(st2Calme()||!('IntersectionObserver' in window)){l.forEach(function(p){ST2_VU[p.id]=1;p.classList.add('vu','fini')});return}
  var io=new IntersectionObserver(function(es){es.forEach(function(x){if(!x.isIntersecting)return;io.unobserve(x.target);st2Voir(x.target)})},{rootMargin:'0px 0px -6% 0px',threshold:.03});
  l.forEach(function(p){io.observe(p)});
  window._st2rv=io;
}
function st2Voir(p){
  if(!p||p.classList.contains('vu'))return;
  ST2_VU[p.id]=1;p.classList.add('vu');
  if(!st2Calme())st2Compter(p);
  clearTimeout(p._st2f);p._st2f=setTimeout(function(){p.classList.add('fini')},3200);
}
/* Les écritures rapprochées (saveUserData) : un seul rendu, sans animation, sans bouger la page. */
function st2Planifier(){
  if(window._st2rq)return;
  window._st2rq=requestAnimationFrame(function(){
    window._st2rq=0;
    if(typeof currentView!=='undefined'&&currentView!=='stats')return;
    var y=window.scrollY;
    st2MoisFermer(true);
    window.stEntree=0;
    renderStats();
    if(window.scrollY!==y)window.scrollTo(0,y);
  });
}
/* Changer de période, de pas, de mode : les tracés seulement. */
function st2Per(code){ST2.per=code;st2Garder();st2MoisFermer(true);window.stEntree=2;renderStats()}
function st2Pas(v){ST2.pas=v;st2Garder();window._st2Vis=null;st2BlocMaj('st2-b-courbe',st2CourbeBloc)}
function st2EdgeMode(v){ST2.edge=v;st2Garder();st2RubMaj('edge')}
/* Une rubrique se redessine sur place (un réglage qui la change toute) : le focus suit. */
function st2RubMaj(id){
  id=st2RubDe(id)?id:'edge';
  var h=document.getElementById('st2'), D=window._st2D, p=document.getElementById('st2-'+id);if(!h||!D||!p)return;
  var fc=st2FocusCle(h);ST2_MODE=0;window._st2Vis=null;ST2_VU['st2-'+id]=1;
  p.outerHTML=st2RubHTML(D,id);
  st2Viseurs(h);st2Lier(h);st2Reveler(h);
  requestAnimationFrame(function(){st2RailCentrer(h);st2OmbresTout(h)});
  st2FocusRendre(h,fc);
}
/* Passer sous 640 px (ou en sortir) change la barre de place : on redessine, sans animation. */
(function(){
  if(!window.matchMedia)return;
  var mq=matchMedia('(max-width:640px)'), f=function(){if(typeof currentView!=='undefined'&&currentView==='stats'&&document.getElementById('st2'))st2Planifier()};
  if(mq.addEventListener)mq.addEventListener('change',f);else if(mq.addListener)mq.addListener(f);
})();

/* ─── 13. L'arrivée ───
   Le mouvement d'Apple : le pupitre arrive, le mot de la période se resserre, la courbe se trace, le code-barres
   pousse, l'anneau d'Activité se trace, le net compte, les chiffres clés arrivent en cascade. Changer de période ne
   rejoue que les tracés. La rubrique, elle, paraît au défilement (st2Reveler). Rien en mouvement réduit. */
function st2Arrivee(h){
  var e=ST2_MODE;window.stEntree=0;
  if(st2Calme()){clearTimeout(h._st2e);h.classList.remove('st2-entree','st2-trace');return}
  var s=h.querySelector('.st2-salle');
  if(e===1){
    h.classList.remove('st2-trace');void h.offsetWidth;h.classList.add('st2-entree');
    clearTimeout(h._st2e);h._st2e=setTimeout(function(){h.classList.remove('st2-entree')},2800);
    if(s)st2Compter(s);
  }else if(e===2){
    h.classList.remove('st2-entree');void h.offsetWidth;h.classList.add('st2-trace');
    clearTimeout(h._st2e);h._st2e=setTimeout(function(){h.classList.remove('st2-trace')},1800);
    if(s)st2Compter(s);
  }else{h.classList.remove('st2-entree','st2-trace')}
}
/* Les chiffres qui montent : montants, pourcentages, rapports, nombres. */
function st2Fmt(v,f){
  if(f==='pct')return st2Pct(v);
  if(f==='x')return st2Pf(v);
  if(f==='n')return st2Nb(Math.round(v),0);
  if(f==='usds')return st2M(v,true);
  return st2M(v);
}
function st2Compter(h){
  if(st2Calme())return;
  h.querySelectorAll('.st2-compte[data-v]').forEach(function(el){
    var v=Number(el.getAttribute('data-v')), f=el.getAttribute('data-f')||'usd';if(!isFinite(v)||!v)return;
    var t0=performance.now(), d=1400;
    // (la première image peut porter un horodatage antérieur à t0 : sans le plancher, le chiffre partait un instant à
    // l'envers, de l'autre signe et plus large que sa colonne)
    var pas=function(t){var k=Math.max(0,Math.min(1,(t-t0)/d)), e=1-Math.pow(1-k,4);
      el.textContent=st2Fmt(k<1?(f==='x'?v*e:Math.round(v*e)):v,f);if(k<1&&el.isConnected)requestAnimationFrame(pas)};
    el.textContent=st2Fmt(0,f);requestAnimationFrame(pas);
  });
}

/* La barre collée : son voile n'apparaît que lorsqu'elle tient sous la bande défilante. */
function st2Colle(){
  var h=document.getElementById('st2');if(!h)return;
  var d=h.querySelector('.st2-dock');if(!d){h.classList.remove('st2-colle');return}
  var t=parseFloat(getComputedStyle(d).top)||0;
  h.classList.toggle('st2-colle',window.scrollY>0&&d.getBoundingClientRect().top<=t+1);
  // Le pupitre sorti de l'écran : ce qui s'y anime encore s'arrête (rien ne tourne pour rien).
  var s=h.querySelector('.st2-salle');if(s)h.classList.toggle('st2-loin',s.getBoundingClientRect().bottom<0);
}
/* Les liens du pupitre : la courbe et le code-barres s'allument ensemble. Plus de halo qui suit la souris, de
   projecteur ni d'inclinaison des cartes (le style Apple : « les retirer »). */
function st2Lier(h){st2SalleViseur(h)}
/* ─── 1.6 Les bulles, et la délégation des clics ─── */
function st2Brancher(h){
  if(h._st2b)return;h._st2b=1;
  var tip=document.getElementById('st2-tt');
  if(!tip){tip=document.createElement('div');tip.id='st2-tt';tip.className='a2-tt';tip.setAttribute('role','tooltip');tip.setAttribute('data-casse','non');document.body.appendChild(tip)}
  var cur=null;
  function place(e){
    var r=tip.getBoundingClientRect(), x=e.clientX+14, y=e.clientY-r.height-12;
    if(x+r.width>innerWidth-8)x=e.clientX-r.width-14;
    if(y<8)y=e.clientY+18;
    tip.style.transform='translate('+Math.max(8,x)+'px,'+y+'px)';
  }
  function montre(el){cur=el;tip.innerHTML=ST2_TIPS[+el.getAttribute('data-st')]||'';tip.classList.add('on')}
  function cache(){cur=null;tip.classList.remove('on')}
  h.addEventListener('mousemove',function(e){
    if(e.target.closest&&e.target.closest('.st2-co-gr:not(.st2-co-bars),.st2-sc,.sta-gr'))return; // le viseur s'en occupe
    var el=e.target.closest&&e.target.closest('[data-st]');
    if(!el||!h.contains(el)){if(cur)cache();return}
    if(el!==cur)montre(el);
    place(e);
  });
  h.addEventListener('mouseleave',function(){cache()});
  var minuteur=0;
  // Au doigt : la bulle s'ouvre au-dessus de l'élément (pas sous la main). Le focus qui suit
  // le toucher ne la replace pas. Un premier toucher sur un jour montre sa bulle ; le second l'ouvre.
  h.addEventListener('pointerdown',function(e){
    h._st2Doigt=0;
    if(e.pointerType==='mouse')return;
    h._st2Doigt=Date.now();
    if(e.target.closest&&e.target.closest('.st2-co-gr:not(.st2-co-bars),.st2-sc,.sta-gr'))return;
    var el=e.target.closest&&e.target.closest('[data-st]');
    h._st2Deja=!!(el&&cur===el&&tip.classList.contains('on'));
    if(!el||!h.contains(el)||(el.closest('button')&&!el.closest('button').disabled&&el.closest('button').hasAttribute('onclick'))){cache();return}
    montre(el);
    if(el.hasAttribute('data-kal')&&!h._st2Deja)tip.insertAdjacentHTML('beforeend','<em class="st2-tt-k">Touche encore pour ouvrir le jour</em>');
    var r=el.getBoundingClientRect(), tr=tip.getBoundingClientRect();
    var x=Math.min(innerWidth-tr.width-8,Math.max(8,r.left+r.width/2-tr.width/2)), y=r.top-tr.height-10;
    if(y<8)y=Math.min(innerHeight-tr.height-8,r.bottom+10);
    tip.style.transform='translate('+x+'px,'+y+'px)';
    clearTimeout(minuteur);minuteur=setTimeout(function(){if(cur===el)cache()},3200);
  });
  // Au clavier, la bulle se pose sous l'élément (au-dessus s'il n'y a pas la place).
  function placeSous(el){
    var r=el.getBoundingClientRect(), tr=tip.getBoundingClientRect();
    var x=Math.min(innerWidth-tr.width-8,Math.max(8,r.left+r.width/2-tr.width/2)), y=r.bottom+8;
    if(y+tr.height>innerHeight-8)y=Math.max(8,r.top-tr.height-8);
    tip.style.transform='translate('+x+'px,'+y+'px)';
  }
  h.addEventListener('focusin',function(e){
    if(h._st2Doigt&&Date.now()-h._st2Doigt<800)return;
    var el=e.target.closest&&e.target.closest('[data-st]');if(!el)return;
    montre(el);placeSous(el);
  });
  h.addEventListener('focusout',function(e){if(cur&&e.target.closest&&e.target.closest('[data-st]')===cur)cache()});
  // Un défilement qui emporte l'élément ferme la bulle ; celui d'un rail qui se recentre, non. L'élément qui a le
  // focus clavier (la page défile pour le montrer) garde sa bulle, qui le suit.
  document.addEventListener('scroll',function(e){var t=e.target;if(!cur||!(t===document||t===document.documentElement||!t.contains||t.contains(cur)))return;
    if(h._st2Clav&&cur===document.activeElement&&cur.isConnected){var r=cur.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight){placeSous(cur);return}}
    cache()},true);
  // Le clavier ou le pointeur : le dernier qui a servi.
  document.addEventListener('keydown',function(){h._st2Clav=1},true);
  document.addEventListener('pointerdown',function(){h._st2Clav=0},true);
  // Les rails qui défilent mettent leurs fondus à jour.
  h.addEventListener('scroll',function(e){var t=e.target;if(t&&t.nodeType===1&&t.matches('[data-st2-rail],.st2-nav-in'))st2Ombres(t)},true);
  window.addEventListener('resize',function(){var x=document.getElementById('st2');if(x&&x.offsetParent){st2OmbresTout(x);st2NavMarquer(ST2_COUR)}},{passive:true});
  var colleRq=0;
  window.addEventListener('scroll',function(){if(colleRq)return;colleRq=requestAnimationFrame(function(){colleRq=0;
    var x=document.getElementById('st2');if(!x||!x.offsetParent)return;st2Colle();st2Suivre()})},{passive:true});
  // La carte des séances au clavier : les flèches d'une case à l'autre (st2CarteTouche).
  h.addEventListener('keydown',function(e){var c=e.target.closest&&e.target.closest('[data-cs]');if(c)st2CarteTouche(e,c)});
  // Les clics : période, sommaire, rubriques, liens vers un bloc, détails, jours du calendrier.
  h.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('[data-nav],[data-aller],[data-kal],[data-per],[data-rub],[data-det],[data-carte]');if(!b||!h.contains(b))return;
    if(b.hasAttribute('data-nav')){cache();var S=st2SommDe(b.getAttribute('data-nav'));if(S)st2Aller(S.cible);return}
    if(b.hasAttribute('data-carte')){st2CarteTout();return}
    if(b.hasAttribute('data-per')){st2Per(b.getAttribute('data-per'));return}
    if(b.hasAttribute('data-det')){st2DetBascule(b);return}
    if(b.hasAttribute('data-rub')){
      var rub=b.getAttribute('data-rub'), bloc=b.getAttribute('data-aller');
      cache();st2Onglet(rub,{bloc:bloc||''});return}
    if(b.hasAttribute('data-aller')){if(b.hasAttribute('data-flash'))st2Flash(b.getAttribute('data-aller'));else st2Aller(b.getAttribute('data-aller'));return}
    if(b.hasAttribute('data-kal')){
      // Au doigt, le premier toucher n'a montré que la bulle.
      if(h._st2Doigt&&Date.now()-h._st2Doigt<1500&&!h._st2Deja)return;
      // (le calendrier s'ouvre dans le monde de la page : le jour démo d'une barre démo)
      cache();if(typeof kalDepuisAccueil==='function')kalDepuisAccueil(b.getAttribute('data-kal'),st2Monde());
    }
  });
  h.addEventListener('keydown',function(e){
    if(e.key!=='Enter'&&e.key!==' ')return;
    var b=e.target.closest&&e.target.closest('[role=button][data-kal]');if(!b)return;
    e.preventDefault();if(typeof kalDepuisAccueil==='function')kalDepuisAccueil(b.getAttribute('data-kal'),st2Monde());
  });
}

/* ─── 4. La barre de pilotage ─── */
function st2BarreHTML(D,mob){
  // La couverture de la période choisie (les mêmes chiffres que le pupitre).
  var B=D.B, nJ=D.J.length, nT=D.T.length;
  // « À jour » : une pastille d'Apple, sans point vert devant (le vert ne dit qu'un gain). La couverture (journées,
  // trades, heures de Paris) redit celle du pupitre : elle passe dans la bulle de la pastille (la forme simplifiée).
  var cov0=(nJ?a2Plur(nJ,'journée'):'Aucune journée')+(nT?' · '+st2Nb(nT,0)+' trade'+(nT>1?'s':'')+' · heures de Paris':'');
  var tete='<div class="st2-b-g"><div class="st2-b-t"><h1 class="st2-t">Statistiques</h1>'+(typeof stmVueSegHTML==='function'?stmVueSegHTML():'')+'<span class="st2-ajour ap-badge"'
    +st2Tip('<div class="a2-tt-h"><b>À jour</b></div><div>Recalculé à chaque saisie.</div><em>'+cov0+'</em>')+' tabindex="0">À jour</span></div>'
    +'<p class="st2-cov0 st2-sr">'+cov0+'</p></div>';
  var pers=[['30j','30 jours'],['mois','Ce mois'],['3m','3 mois'],['an','Cette année'],['tout','Depuis le début']];
  var mois=/^\d{4}-\d{2}$/.test(B.code);
  var rail='<div class="a2-rail st2-per" role="tablist" aria-label="Période">'
    +pers.map(function(p){var on=B.code===p[0];return '<button type="button" role="tab" aria-selected="'+on+'"'+(on?' class="on"':'')+' data-per="'+p[0]+'">'+p[1]+'</button>'}).join('')
    +(mois?'<button type="button" role="tab" aria-selected="true" class="on st2-mpil">'+B.court+'</button><button type="button" class="st2-mx" aria-label="Revenir aux 30 derniers jours" data-per="30j">×</button>':'')
    +'<button type="button" class="st2-un" aria-haspopup="dialog" aria-expanded="false" onclick="st2MoisOuvrir(this)">Un mois <span aria-hidden="true">▾</span></button>'
    +'</div>';
  var nav='<nav class="st2-nav" aria-label="Sommaire des statistiques" data-carre><div class="st2-nav-in" data-carre>'+st2NavHTML(D)+'</div></nav>';
  // Le sélecteur « Réel · Démo » (seulement pour qui a un compte démo) : à côté de la période ; au téléphone, dans l'en-tête
  // (la barre collée garde la période et les rubriques).
  var seg=st2MondeSeg(), rr='<div class="st2-b-r" data-carre data-st2-rail>'+rail+'</div>';
  // Le dock colle exactement sous la bande défilante ; son voile (::before) couvre la bande, l'espace
  // de 8 px et les coins de la barre, puis s'efface en fondu sous elle (classe st2-colle, st2Colle).
  // Sur téléphone, les rubriques suivent la barre collée, sur une seconde rangée.
  if(mob)return '<header class="st2-tete'+(seg?' st2-tete-m':'')+'">'+tete+seg+'</header><div class="st2-dock"><div class="st2-barre" data-carre>'+rr+nav+'</div></div>';
  return '<div class="st2-dock"><div class="st2-barre" data-carre><div class="st2-b1">'+tete+(seg?'<div class="st2-b2">'+seg+rr+'</div>':rr)+'</div>'+nav+'</div></div>';
}
/* Le sélecteur « Réel · Démo » de la page (outils/demo/demo.js) : rien pour un membre sans compte démo. */
function st2MondeSeg(){return typeof jdMondeSegHTML==='function'?jdMondeSegHTML('stats',{cls:'st2-monde'}):''}
/* La pastille « Démo » du pupitre : la page lit tes comptes démo (une capsule grise d'Apple, sa bulle dit pourquoi). */
function st2DemoPil(D){
  if(!D||D.monde!=='demo')return '';
  return '<span class="st2-court ap-badge dmo-pil"'+st2Tip('<div class="a2-tt-h"><b>Démo</b></div><div>Tes comptes démo seulement : ton entraînement, sans argent réel. Tes comptes réels se lisent en « Réel ».</div>')+' tabindex="0">Démo</span>';
}
/* La fenêtre « Un mois » : une grille par année, une case grise par mois, son net en vert ou en rouge. */
function st2MoisOuvrir(btn){
  if(document.querySelector('.st2-pop')){st2MoisFermer();return}
  var D=window._st2D;if(!D)return;
  var dispo={};(typeof statsMoisDispos==='function'?statsMoisDispos(D.monde):[]).forEach(function(k){dispo[k]=1});
  var M=(D.Sall&&D.Sall.mois)||{}, ks=Object.keys(dispo);
  var ans={};ks.forEach(function(k){ans[k.slice(0,4)]=1});ans[D.auj.slice(0,4)]=1;
  var cur=/^\d{4}-\d{2}$/.test(D.B.code)?D.B.code:'';
  var html=Object.keys(ans).sort().reverse().map(function(y){
    return '<div class="st2-an"><b>'+y+'</b><div class="st2-mos">'+A2_MOIS.map(function(m,i){
      var k=y+'-'+String(i+1).padStart(2,'0'), v=(M[k]&&M[k].net)||0, ok=!!dispo[k]&&k<=D.auj.slice(0,7);
      return '<button type="button" class="st2-mo'+(ok&&v>0?' g':ok&&v<0?' p':'')+(k===cur?' on':'')+'" data-k="'+k+'"'+(ok?'':' disabled')+' aria-label="'+A2_MOIS_L[i]+' '+y+(ok?' : '+st2M(v,true):' : rien')+'">'
        +'<span>'+m+'</span><em>'+(ok&&v?(v<0?'−':'+')+a2K(v):'—')+'</em></button>';
    }).join('')+'</div></div>';
  }).join('');
  var pop=document.createElement('div');
  pop.className='st2-pop jd-cf-pop';pop.setAttribute('role','dialog');pop.setAttribute('aria-label','Choisir un mois');pop.setAttribute('data-casse','non');
  pop.innerHTML='<div class="st2-pop-h">Choisir un mois</div>'+html;
  document.body.appendChild(pop);
  pop._btn=btn;btn.setAttribute('aria-expanded','true');
  if(!st2Mobile()){
    var r=btn.getBoundingClientRect(), w=pop.offsetWidth;
    pop.style.left=Math.max(8,Math.min(innerWidth-w-8,r.right-w))+'px';pop.style.top=(r.bottom+8)+'px';
  }
  pop.addEventListener('click',function(e){var b=e.target.closest('.st2-mo');if(!b||b.disabled)return;
    st2Per(b.getAttribute('data-k'));var pl=document.querySelector('#st2 .st2-mpil');if(pl)pl.focus({preventScroll:true})});
  // Le focus qui sort, Échap où que soit le focus, un défilement de la page (sur ordinateur) : la fenêtre se ferme.
  pop.addEventListener('focusout',function(e){var r=e.relatedTarget;if(r&&!pop.contains(r)&&r!==btn)st2MoisFermer(true)});
  var echap=function(e){if(e.key==='Escape'){e.preventDefault();st2MoisFermer()}};
  document.addEventListener('keydown',echap);pop._echap=echap;
  // La molette ferme aussi, dès le geste (sans attendre que la page ait bougé).
  if(!st2Mobile()){var defile=function(e){if(e.target&&e.target.nodeType===1&&pop.contains(e.target))return;st2MoisFermer(true)};
    setTimeout(function(){if(pop.isConnected){window.addEventListener('scroll',defile,true);window.addEventListener('wheel',defile,{capture:true,passive:true});pop._defile=defile}},0)}
  pop.addEventListener('keydown',function(e){
    var l=[].slice.call(pop.querySelectorAll('.st2-mo:not([disabled])')), i=l.indexOf(document.activeElement);
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();st2MoisFermer();return}
    var pas={ArrowRight:1,ArrowLeft:-1,ArrowDown:4,ArrowUp:-4}[e.key];
    if(pas&&l.length){e.preventDefault();
      // Les flèches haut / bas visent la case de la même colonne, ou la plus proche active.
      if(Math.abs(pas)===1){l[Math.max(0,Math.min(l.length-1,i+pas))].focus();return}
      var tous=[].slice.call(pop.querySelectorAll('.st2-mo')), j=tous.indexOf(document.activeElement), c=j+pas;
      while(c>=0&&c<tous.length&&tous[c].disabled)c+=pas;
      if(c>=0&&c<tous.length)tous[c].focus();
    }
  });
  var dehors=function(e){if(!pop.contains(e.target)&&e.target!==btn&&!btn.contains(e.target))st2MoisFermer()};
  setTimeout(function(){document.addEventListener('pointerdown',dehors,true)},0);
  pop._dehors=dehors;
  var f=pop.querySelector('.st2-mo.on:not([disabled])')||pop.querySelector('.st2-mo:not([disabled])');if(f)f.focus();
}
function st2MoisFermer(sansFocus){
  var pop=document.querySelector('.st2-pop');if(!pop)return;
  if(pop._dehors)document.removeEventListener('pointerdown',pop._dehors,true);
  if(pop._echap)document.removeEventListener('keydown',pop._echap);
  if(pop._defile){window.removeEventListener('scroll',pop._defile,true);window.removeEventListener('wheel',pop._defile,{capture:true})}
  var b=pop._btn;pop.remove();
  if(b){b.setAttribute('aria-expanded','false');if(!sansFocus&&b.isConnected)b.focus()}
}

/* ─── 5. L'essentiel : le pupitre ───
   Le verre sombre du site et le mot géant de la période (le seul de la page, choix de l'utilisateur) ; plus de sol,
   de halo, de faisceau ni de point « en direct ». À gauche le net qui compte, son écart à la période jumelle et la
   phrase qui le juge ; à droite la courbe du cumul (la jumelle en fantôme, viseur et bulle) et le code-barres des
   journées ; dessous les quatre chiffres clés. */
/* Une pastille d'Apple (.ap-badge : capsule grise, texte gris clair, pas de point devant). */
function st2Pastille(txt,tip,pied){return '<span class="st2-court ap-badge"'+(tip?st2Tip('<div class="a2-tt-h"><b>'+txt+'</b></div><div>'+tip+'</div><em>'+(pied||'Les écarts se lisent avec prudence.')+'</em>'):'')+' tabindex="0">'+txt+'</span>'}
/* « À confirmer » : l'échantillon est sous le seuil où l'on peut s'y fier (30 trades, 20 journées ou séances). */
function st2EchHTML(n,u,sur){
  var k=u==='trade'?'trade':u==='séance'?'seance':'journee';sur=sur||ST2_SEUIL[k][1];
  if(n>=sur)return '';
  return '<span class="st2-court st2-ech ap-badge"'+st2Tip('<div class="a2-tt-h"><b>À confirmer</b></div><div>Lu sur '+a2Plur(n,u)+' : il en faut '+sur+' pour s’y fier.</div>')+' tabindex="0">'+a2Plur(n,u)+' · à confirmer</span>';
}
/* Un écart calculé sur les valeurs telles qu'elles s'affichent (deux montants arrondis au dollar
   donnent un écart au dollar qui tombe juste). Période d'avant trop courte : pas d'écart. */
function st2Rd(f,x){return x==null||!isFinite(x)?x:f(x)}
var ST2_RD={usd:st2R,pct:Math.round,x:function(v){return Math.round(v*100)/100}};
function st2DeltaR(cur,prev,sens,plancher,rd,court){
  if(court&&cur!=null&&prev!=null)return {d:null,etat:'court'};
  return st2Delta(st2Rd(rd,cur),st2Rd(rd,prev),sens,plancher);
}
/* Le mot géant du pupitre : la période en un mot (« 30 jours », « Octobre », « 2026 », « Tout »). */
function st2MotPer(B){
  if(B.code==='30j')return '30 jours';
  if(B.code==='3m')return '3 mois';
  if(B.code==='tout')return 'Tout';
  if(B.code==='an')return String(B.de||'').slice(0,4);
  var k=B.code==='mois'?String(B.de).slice(0,7):String(B.code), y=k.slice(0,4), m=+k.slice(5,7);
  return st2Cap(A2_MOIS_L[m-1]||'')+(y!==String(typeof todayISO==='function'?todayISO():'').slice(0,4)?' '+y:'');
}
/* Le lundi d'une date : les colonnes « semaine » du code-barres. */
function st2Lundi(iso){var w=new Date(st2Num(iso)*864e5).getUTCDay();return st2Dec(iso,-((w+6)%7))}
/* Les colonnes du pupitre : un jour par colonne (les jours sans séance aussi : le code-barres respire au
   rythme du calendrier), une semaine au-delà de 120 jours, un mois au-delà de 120 semaines. Chaque
   colonne porte son net, ses journées, ses trades et le cumul à sa fin. */
function st2Serie(J,de,a){
  var cols=[], idx={}, unite='jour';
  if(!de){if(!J.length)return {cols:cols,unite:unite,de:'',a:''};de=J[0].iso}
  if(!a)a=J.length?J[J.length-1].iso:de;
  if(a<de)a=de;
  var nj=st2Num(a)-st2Num(de)+1, cle=function(iso){return iso}, pas=function(k){return st2Dec(k,1)}, k0=de;
  if(nj>120){
    unite='semaine';cle=st2Lundi;pas=function(k){return st2Dec(k,7)};k0=st2Lundi(de);
    if(nj/7>120){unite='mois';cle=function(iso){return String(iso).slice(0,7)};k0=de.slice(0,7);
      pas=function(k){var y=+k.slice(0,4),m=+k.slice(5,7);return m===12?(y+1)+'-01':y+'-'+String(m+1).padStart(2,'0')}}
  }
  var fin=cle(a), k=k0, garde=0;
  while(k<=fin&&garde++<3000){idx[k]=cols.length;cols.push({k:k,iso:k,v:0,n:0,t:0,c:0,cum:0});k=pas(k)}
  J.forEach(function(j){var i=idx[cle(j.iso)];if(i==null)return;var o=cols[i];o.v+=j.v;o.n++;o.t+=j.t;o.c=Math.max(o.c,j.n||1)});
  var cum=0;cols.forEach(function(o){cum+=o.v;o.cum=cum});
  return {cols:cols,unite:unite,de:de,a:a};
}
/* Le libellé d'une colonne : le jour, la semaine ou le mois. */
function st2ColLib(o,u){
  if(u==='jour')return st2Jour(o.iso);
  if(u==='semaine')return 'Semaine du '+st2JourCourt(o.k);
  return st2Cap(A2_MOIS_L[+String(o.k).slice(5,7)-1]||'')+' '+String(o.k).slice(0,4);
}
function st2VerdictHTML(D){
  var B=D.B, J=D.J, E=D.EJ, E0=D.EJ0, tout=B.code==='tout', ton=ST2_TON;
  // La base de comparaison : la période et sa jumelle ; en « Depuis le début », tes 30 derniers jours
  // contre les 30 d'avant. Une période vide n'est jamais comparée (ni « mieux » ni « moins »).
  var c, c0;
  if(tout){c=D.tend&&D.tend.EJ.n?D.tend.EJ:null;c0=D.tend&&D.tend.EJ0&&D.tend.EJ0.n?D.tend.EJ0:null}
  else{c=E.n?E:null;c0=E0&&E0.n?E0:null}
  var court=!!D.court0;
  var past='';
  if(J.length&&J.length<5)past=st2Pastille('Échantillon court',a2Plur(J.length,'journée')+' seulement '+B.sur+'.');
  else if(court)past=st2Pastille('Période d’avant courte',st2Cap(tout?'tes 30 jours d’avant':B.prec.lib)+' ne compte'+(tout||B.pl?'nt':'')+' que '+a2Plur(c0.n,'journée')+' : pas de quoi trancher.','Aucun écart n’est calculé.');
  var fond='<span class="st2-s-mot" aria-hidden="true">'+a2E(st2MotPer(B))+'</span>';
  var lab='<div class="st2-s-lab"><span>'+(tout?'Net total · depuis le début':'Net · '+a2E(B.coeur))+'</span>'+st2DemoPil(D)+past+'</div>';
  // La couverture, en une ligne : les mêmes chiffres que la barre.
  var cv=D.cov;
  var cov='<p class="st2-cov"><span>'+st2Ico('cal')+a2Plur(cv.journees,'journée')+'</span><span>'+st2Ico('pile')+a2Plur(cv.seances,'séance')+' · '+a2Plur(cv.comptes,'compte')+'</span>'
    +(cv.nT?'<span>'+st2Ico('trade')+a2Plur(cv.nT,'trade')+'</span>':'')
    +(cv.copies>0?'<span class="st2-cop"'+st2Tip('<div class="a2-tt-h"><b>Comptes linkés</b></div><div>'+a2Plur(cv.copies,'copie')+' sur des comptes linkés : l’argent additionne chaque compte ; le comportement compte chaque décision une seule fois.</div>')+' tabindex="0">'+st2Ico('lien')+'comptes linkés</span>':'')
    +'</p>';
  if(D.periodeVide){
    return '<section class="st2-salle t-nul vide" id="st2-verdict" aria-labelledby="st2-verdict-t" data-carre>'+fond
      +'<div class="st2-s-c"><div class="st2-s-g">'+lab+'<div class="st2-net nul">$0</div>'
      +'<h2 id="st2-verdict-t" class="st2-ve-v premiere">Rien '+B.sur+'</h2>'
      +'<div class="a2-vide st2-vide-p"><span>Aucune séance ni aucun trade sur cette période.</span>'
      +'<div class="st2-vide-b"><button type="button" class="a2-btn" data-per="30j">Les 30 derniers jours</button><button type="button" class="a2-btn" data-per="tout">Depuis le début</button></div></div>'
      +cov+'</div>'
      +'<div class="st2-s-d"><div class="st2-sc vide"><span>'+st2Ico('courbe')+'Aucune journée '+B.sur+'</span></div><div class="st2-cb vide" aria-hidden="true"></div></div></div></section>';
  }
  // La phrase-verdict : cinq indicateurs en journées. La pire descente se compare
  // sur la valeur affichée (négative) : plus haut = mieux.
  var usd=function(x){return st2M(x,true)}, dd=function(x){return x?-x.dd:null};
  var dR=function(a,b,pl,rd){return st2DeltaR(a,b,1,pl,rd,court)};
  var ind=[
    {sujet:'ton net',v:c&&c.net,v0:c0&&c0.net,d:dR(c?c.net:null,c0?c0.net:null,50,ST2_RD.usd),f:usd},
    {sujet:'ton espérance',suff:' par journée',v:c&&c.esper,v0:c0&&c0.esper,d:dR(c?c.esper:null,c0?c0.esper:null,5,ST2_RD.usd),f:usd},
    {sujet:'ton profit factor',v:c&&c.pf,v0:c0&&c0.pf,d:dR(c?c.pf:null,c0?c0.pf:null,0.1,ST2_RD.x),f:st2Pf},
    {sujet:'tes journées vertes',pl:1,v:c&&c.taux,v0:c0&&c0.taux,d:dR(c?c.taux:null,c0?c0.taux:null,2,ST2_RD.pct),f:st2Pct},
    {sujet:'ta pire descente',v:dd(c),v0:dd(c0),d:dR(dd(c),dd(c0),50,ST2_RD.usd),f:function(x){return x?st2M(x):'$0'}}
  ];
  var nM=ind.filter(function(x){return x.d.etat==='mieux'}).length, nm=ind.filter(function(x){return x.d.etat==='moins'}).length;
  var cls, txt, phr='';
  var bilan=E.n?st2Cap(B.sur)+' : '+st2M(E.net,true)+' en '+a2Plur(E.n,'journée')+'.':'';
  if(tout&&!c){
    cls='tient';txt='Depuis le début : '+st2M(E.net,true)+' sur '+a2Plur(E.n,'journée')+'.';
    phr='Pas de séance ces 30 derniers jours : la tendance reprendra à ta prochaine séance'+(J.length?' ; ta dernière journée date du '+st2Jour(J[J.length-1].iso):'')+'.';
  }
  else if(!c0){cls='premiere';txt='Première période mesurée.';phr=tout?'':bilan}
  else if(court){cls='premiere';txt='Période d’avant trop courte pour comparer ('+a2Plur(c0.n,'journée')+').';phr=tout?'Sur tes 30 derniers jours : '+st2M(c.net,true)+' en '+a2Plur(c.n,'journée')+'.':bilan}
  else if(nM>=3&&nM>nm){cls='progresse';txt='Tu progresses.'}
  else if(nm>=3&&nm>nM){cls='recule';txt='Tu recules.'}
  else {cls='tient';txt='Tu tiens ton niveau.'}
  // Ce qui a le plus bougé (le net et son écart sont déjà dits en grand : la phrase dit le reste).
  if(c&&c0&&!court){
    var bouge=ind.filter(function(x){return (x.d.etat==='mieux'||x.d.etat==='moins')&&x.v!=null&&x.v0!=null&&isFinite(x.v)&&isFinite(x.v0)})
      .map(function(x){x.rel=Math.abs(x.v-x.v0)/Math.max(Math.abs(x.v0),1e-6);return x}).sort(function(a,b){return b.rel-a.rel}).slice(0,2);
    if(bouge.length){
      var a0=bouge[0], s0=(a0.pl?'passent':'passe')+' de '+a0.f(a0.v0)+' à '+a0.f(a0.v)+(a0.suff||'');
      phr=tout?'Sur tes 30 derniers jours, '+a0.sujet+' '+s0:st2Cap(a0.sujet)+' '+s0;
      if(bouge[1]){var a1=bouge[1];phr+=' et '+a1.sujet+' de '+a1.f(a1.v0)+' à '+a1.f(a1.v)+(a1.suff||'')}
      phr+='.';
    }else phr='Rien ne bouge de plus de 5\u00a0% par rapport '+(tout?'à tes 30 jours d’avant':B.prec.aux)+'.';
  }
  // Le net en grand et son écart à la jumelle (en « Depuis le début » : tes 30 derniers jours).
  var net='<div class="st2-net st2-compte '+st2Sens(E.net)+'" data-v="'+E.net.toFixed(2)+'" data-f="usds">'+st2M(E.net,true)+'</div>';
  var chip;
  if(tout)chip=D.tend&&D.tend.EJ.n?'<span class="st2-s-cmp neutre">30 derniers jours : <b class="'+st2Sgn(D.tend.EJ.net)+'">'+st2M(D.tend.EJ.net,true)+'</b></span>':'';
  else if(!(E0&&E0.n))chip='<span class="st2-s-cmp neutre">Rien sur '+B.prec.lib+'</span>';
  else if(court)chip='<span class="st2-s-cmp neutre">'+st2Cap(B.prec.lib)+' : '+a2Plur(E0.n,'journée')+' seulement</span>';
  else{var dN=st2DeltaR(E.net,E0.net,1,50,ST2_RD.usd);
    chip='<span class="st2-s-cmp '+(dN.etat==='mieux'||dN.etat==='moins'?dN.etat:'egal')+'"'+st2Tip('<div class="a2-tt-h"><b>Face '+B.prec.aux+'</b></div><div>'+st2Cap(B.prec.lib)+' : '+st2M(E0.net,true)+' en '+a2Plur(E0.n,'journée')+'.</div>')+' tabindex="0">'
      +st2DeltaHTML(dN,ST2_F.usd)+' <small>face '+B.prec.aux+'</small></span>'}
  // La courbe, le code-barres, l'axe.
  var de=tout?(J.length?J[0].iso:D.auj):B.de, a=tout?(J.length?J[J.length-1].iso:D.auj):B.a;
  var Sr=st2Serie(J,de,a), G=(!tout&&B.prec&&D.J0&&D.J0.length)?st2Serie(D.J0,B.prec.de,B.prec.a):null;
  D._sr=Sr;
  var anD=String(Sr.de).slice(0,4)!==String(Sr.a).slice(0,4), jd=anD?st2Jour:st2JourCourt;
  var axe='<div class="st2-s-ax" aria-hidden="true"><span>'+jd(Sr.de)+'</span>'+(Sr.unite!=='jour'?'<em>1 barre = 1 '+Sr.unite+'</em>':'')+'<span>'+jd(Sr.a)+'</span></div>';
  // (« t-pos » et non « pos » : la classe courte « .pos » du site colorerait tout le texte de la légende)
  var leg='<div class="st2-sc-leg" aria-hidden="true"><span class="l t-'+ton+'"><i></i>Cumul '+a2E(tout?'de toute ton histoire':B.lib)+'</span>'
    +(G&&G.cols.some(function(o){return o.n})?'<span class="g"><i></i>'+st2Cap(B.prec.lib)+' · '+st2M(G.cols[G.cols.length-1].cum,true)+'</span>':'')+'</div>';
  // La phrase qui explique le verdict (ce qui a le plus bougé) passe dans la bulle du verdict, et reste lue par un
  // lecteur d'écran (la forme simplifiée : en vue, le net, son écart et le verdict).
  phr=phr.trim();
  var vTip=phr?st2Tip('<div class="a2-tt-h"><b>'+a2E(txt)+'</b></div><div>'+phr+'</div>'):'';
  return '<section class="st2-salle t-'+ton+'" id="st2-verdict" aria-labelledby="st2-verdict-t" data-carre>'+fond
    +'<div class="st2-s-c"><div class="st2-s-g">'+lab+net+chip
      +'<h2 id="st2-verdict-t" class="st2-ve-v '+cls+'">'+(vTip?'<span class="st2-tt-t"'+vTip+' tabindex="0">'+txt+'</span>':txt)+'</h2>'
      +(phr?'<p class="st2-ve-p st2-sr">'+st2Nw(phr)+'</p>':'')+cov+'</div>'
    +'<div class="st2-s-d">'+leg+st2SalleCourbeHTML(D,Sr,G)+st2CodeHTML(D,Sr)+axe+'</div></div>'
    +st2KsHTML(D)+'</section>';
}
/* La courbe du pupitre : le cumul, colonne après colonne, vert au-dessus de zéro, rouge en dessous ; la
   période jumelle en fantôme, ramenée à la même position relative ; viseur et bulle (st2SalleViseur). */
function st2SalleCourbeHTML(D,Sr,G){
  var C=Sr.cols, K=C.length, B=D.B, W=600, H=160;
  var pts=[];C.forEach(function(o,i){if(o.n>0)pts.push({i:i,o:o})});
  if(!pts.length)return '<div class="st2-sc vide"><span>'+st2Ico('courbe')+'Aucune journée '+B.sur+'</span></div>';
  var X=function(i){return (i+.5)/K*W};
  var gv=[];
  if(G&&G.cols.length){var K0=G.cols.length;G.cols.forEach(function(o,j){if(o.n>0)gv.push({r:(j+.5)/K0,v:o.cum})})}
  var vals=[0].concat(pts.map(function(x){return x.o.cum}),gv.map(function(g){return g.v}));
  var lo=Math.min.apply(null,vals), hi=Math.max.apply(null,vals), sp=(hi-lo)||1;lo-=sp*.1;hi+=sp*.14;sp=hi-lo;
  var Y=function(v){return (hi-v)/sp*H}, y0=Y(0);
  var d='M0 '+y0.toFixed(1)+pts.map(function(x){return ' L'+X(x.i).toFixed(1)+' '+Y(x.o.cum).toFixed(1)}).join('');
  var dec=jdDecoupeSigne([[0,0]].concat(pts.map(function(x){return [X(x.i),x.o.cum]})),y0,-40,H+40,5);
  var U='st2s'+(window.ST2_UID=(window.ST2_UID||0)+1);
  var gh='';
  if(gv.length)gh='<path class="gh" d="M0 '+y0.toFixed(1)+gv.map(function(g){return ' L'+(g.r*W).toFixed(1)+' '+Y(g.v).toFixed(1)}).join('')+'" vector-effect="non-scaling-stroke"/>';
  var svg='<svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" aria-hidden="true" data-carre>'
    +'<defs><clipPath id="'+U+'h">'+dec.g+'</clipPath><clipPath id="'+U+'b">'+dec.p+'</clipPath></defs>'
    +'<line class="z" x1="0" x2="'+W+'" y1="'+y0.toFixed(1)+'" y2="'+y0.toFixed(1)+'" vector-effect="non-scaling-stroke"/>'+gh
    +(dec.g?'<path class="ligne g" d="'+d+'" clip-path="url(#'+U+'h)" pathLength="1" vector-effect="non-scaling-stroke"/>':'')
    +(dec.p?'<path class="ligne p" d="'+d+'" clip-path="url(#'+U+'b)" pathLength="1" vector-effect="non-scaling-stroke"/>':'')+'</svg>';
  // Les points du viseur : la colonne, son cumul, et la jumelle au même moment.
  var vis=pts.map(function(x){
    var r=(x.i+.5)/K, g=null;for(var j=0;j<gv.length;j++){if(gv[j].r<=r+1e-9)g=gv[j].v;else break}
    if(gv.length&&g==null)g=0;
    return {x:r,y:Y(x.o.cum)/H,k:x.o.k,lab:st2ColLib(x.o,Sr.unite),v:x.o.v,cum:x.o.cum,n:x.o.n,c:x.o.c,t:x.o.t,g:g};
  });
  window._st2Sc={pts:vis,unite:Sr.unite,prec:B.prec&&gv.length?B.prec.lib:''};
  // Les points : cachés au repos (la courbe se lit comme celle de la Bourse d'Apple, un trait plein, sans point au
  // bout) ; une barre du code-barres survolée allume le sien. Au-delà de 46 colonnes, seul le dernier reste.
  var tous=pts.length<=46, dots='';
  pts.forEach(function(x,q){if(!tous&&q!==pts.length-1)return;
    dots+='<i class="st2-sc-pt '+st2Sens(x.o.cum)+' cache" data-iso="'+x.o.k+'" style="left:'+((x.i+.5)/K*100).toFixed(2)+'%;top:'+(Y(x.o.cum)/H*100).toFixed(2)+'%;--q:'+q+'"></i>'});
  var aria='Cumul de '+a2Plur(D.J.length,'journée')+', net '+st2M(D.EJ.net,true)+' : flèches pour passer d’une '+(Sr.unite==='jour'?'journée':Sr.unite)+' à l’autre';
  return '<div class="st2-sc" tabindex="0" role="img" aria-label="'+a2E(aria)+'" data-carre>'+svg+'<i class="st2-sc-x" aria-hidden="true"></i>'+dots+'<i class="st2-sc-v" aria-hidden="true"></i></div>';
}
/* Le code-barres des journées : une barre par colonne, au-dessus de zéro si elle gagne, en dessous si elle
   perd, un trait orange pour une journée à zéro, rien un jour sans séance. Un clic ouvre le jour. */
function st2CodeHTML(D,Sr){
  var C=Sr.cols, u=Sr.unite, mx=Math.max.apply(null,C.map(function(o){return Math.abs(o.v)}).concat([1e-9]));
  var html=C.map(function(o,i){
    if(!o.n)return '<i class="v" data-iso="'+o.k+'" style="--q:'+i+'"></i>';
    var cl=o.v>0.005?'g':o.v<-0.005?'p':'z', h=cl==='z'?0:Math.max(8,Math.abs(o.v)/mx*100);
    var titre=st2ColLib(o,u);
    var lignes=(u==='jour'?a2Plur(o.c||1,'compte'):a2Plur(o.n,'journée'))+(o.t?' · '+a2Plur(o.t,'trade'):'');
    var tip=st2Tip('<div class="a2-tt-h"><b class="'+st2Sgn(o.v)+'">'+st2M(o.v,true)+'</b></div><div>'+titre+'</div><em>'+lignes+' · cumul '+st2M(o.cum,true)+'</em>');
    return '<i class="'+cl+'" data-iso="'+o.k+'" style="--h:'+h.toFixed(1)+'%;--q:'+i+'" tabindex="0"'+tip+(u==='jour'?' role="button" data-kal="'+o.iso+'"':'')+' aria-label="'+a2E(titre+', '+st2M(o.v,true))+'"></i>';
  }).join('');
  return '<div class="st2-cb'+(C.length>70?' dense':'')+'" role="group" aria-label="'+a2E('Le code-barres : une barre par '+u+', au-dessus de zéro quand elle gagne, en dessous quand elle perd')+'" data-carre>'+html+'</div>';
}
/* Un chiffre clé : son libellé à icône, sa valeur, l'écart avec la jumelle, sa lecture en une phrase
   (« ce que ça veut dire pour toi »). Le même pour le pupitre et pour les rubriques. */
function st2Cel(cls,ico,lab,val,dl,sub,viz,tip,lec,cache){
  // cache : la lecture en une phrase passe dans la bulle du chiffre (en tête, sous son titre) et reste lue par un
  // lecteur d'écran — la forme simplifiée : en vue, le libellé, la valeur et son écart.
  if(lec&&cache){var lt='<div class="st2-tt-l">'+lec+'</div>', i=tip?tip.indexOf('</div>'):-1;
    tip=tip&&/^<div class="a2-tt-h">/.test(tip)&&i>0?tip.slice(0,i+6)+lt+tip.slice(i+6):lt+(tip||'')}
  return '<div class="st2-k'+(cls?' st2-kc-'+cls:'')+'"'+(tip?st2Tip(tip):'')+' tabindex="0"><dt>'+(ico?st2Ico(ico):'')+'<span>'+lab+'</span></dt><dd>'+val+'</dd>'
    +(dl?'<div class="st2-dl">'+st2Nw(dl)+'</div>':'')+(sub?'<span class="st2-k-s">'+st2Nw(sub)+'</span>':'')+(lec?'<p class="st2-k-l'+(cache?' st2-sr':'')+'">'+st2Nw(lec)+'</p>':'')+(viz||'')+'</div>';
}
/* Les quatre chiffres clés de l'essentiel : espérance, profit factor, réussite face à l'équilibre, plus gros
   recul. Par trade dès qu'il y a des relevés, sinon par journée ; chacun avec sa phrase et son écart. */
function st2KsHTML(D){
  var u=st2Unite(D), Bt=st2Base(D,u), E=Bt.E, c=Bt.c, c0=Bt.c0, tout=Bt.tout, court=Bt.court, B=D.B;
  var uL=u==='T'?'trade':'journée', uLs=u==='T'?'trades':'journées', un=u==='T'?'Un trade':'Une journée';
  var min=ST2_SEUIL[u==='T'?'trade':'journee'][0], peu=E.n<min;
  // La ligne de l'écart : la période contre sa jumelle ; en « Depuis le début », tes 30 derniers jours.
  var ligne=function(cle,sens,pl,rd,fmt,f){
    var cur=c?c[cle]:null, prev=c0?c0[cle]:null;
    if(cle==='dd'){cur=c?-c.dd:null;prev=c0?-c0.dd:null}
    var d=st2DeltaR(cur,prev,sens,pl,rd,court);
    if(!tout)return st2DeltaHTML(d,fmt)+'<span class="st2-av"> · avant '+(c0?f(c0):'—')+'</span>';
    return '<span class="st2-dl-p">30 derniers jours :</span> '+(c?'<b>'+f(c)+'</b> '+st2DeltaHTML(d,fmt):'aucune journée');
  };
  var avant=tout?'<em>Depuis le début. La ligne du dessous : tes 30 derniers jours, comparés aux 30 d’avant.</em>'
    :'<em>'+(c0?st2Cap(B.prec.lib)+' : '+a2Plur(c0.n,uL)+'.':'Rien sur '+(B.prec?B.prec.lib:'la période d’avant')+'.')+'</em>';
  var cel=st2Cel;
  // La forme simplifiée : la phrase de chaque chiffre passe dans sa bulle (et reste lue par un lecteur d'écran) ; elle
  // reste en vue tant que l'échantillon ne permet pas de conclure (« Trop peu de trades… », « à confirmer »).
  var cache=!!E.n&&!peu;
  // 1. L'espérance
  var es=E.esper||0;
  var lec1=!E.n?'Aucun '+uL+' sur la période.':peu?'Trop peu de '+uLs+' pour conclure ('+E.n+') : il en faut '+min+'.'
    :es>0.005?un+' te rapporte <b class="st2-up">'+st2M(es)+'</b> en moyenne, sur '+a2Plur(E.n,uL)+'.'
    :es<-0.005?un+' te coûte <b class="st2-dn">'+st2M(-es)+'</b> en moyenne, sur '+a2Plur(E.n,uL)+'.':'Tes '+uLs+' s’équilibrent, sur '+a2Plur(E.n,uL)+'.';
  var k1=cel('esp','esper','Espérance par '+uL,E.esper==null?'<b>—</b>':'<b class="st2-compte '+st2Sgn(es)+'" data-v="'+es.toFixed(2)+'" data-f="usds">'+st2M(es,true)+'</b>',
    ligne('esper',1,u==='T'?1:5,ST2_RD.usd,ST2_F.usd,function(x){return st2M(x.esper,true)}),'','',
    '<div class="a2-tt-h"><b>Espérance par '+uL+'</b></div><div>Le net divisé par le nombre de '+uLs+' : ce que vaut un'+(u==='T'?'':'e')+' '+uL+' en moyenne. C’est le chiffre qui dit si ta façon de trader gagne.</div>'+avant,lec1,cache);
  // 2. Le profit factor
  var pf=E.pf, pfC=pf==null?'':pf===Infinity||pf>1.0001?'st2-up':pf<0.9999?'st2-dn':'st2-eq';
  // Sous le seuil d'échantillon, la lecture se donne sans verdict de couleur, « à confirmer ».
  var aConf=peu?', sur '+a2Plur(E.n,uL)+' : à confirmer.':'.';
  var lec2=pf==null?'Rien à mesurer sur la période.':pf===Infinity?'Aucune perte sur la période : rien à mettre en face des gains'+aConf
    :pf===0?'Aucun gain sur la période'+aConf:'Pour 1 $ perdu, tu '+(pf<1?'ne gagnes que':'gagnes')+' <b class="'+(peu?'':pfC)+'">$'+st2Nb(pf,2).replace(',','.')+'</b>'+aConf;
  var k2=cel('pf','balance','Profit factor',pf!=null&&isFinite(pf)?'<b class="st2-compte '+pfC+'" data-v="'+pf.toFixed(3)+'" data-f="x">'+st2Pf(pf)+'</b>':'<b class="'+pfC+'">'+st2Pf(pf)+'</b>',
    ligne('pf',1,0.1,ST2_RD.x,ST2_F.nb,function(x){return st2Pf(x.pf)}),'','',
    '<div class="a2-tt-h"><b>Profit factor par '+uL+'</b></div><div>Les gains des '+uLs+' gagnant'+(u==='T'?'s':'es')+' divisés par les pertes des perdant'+(u==='T'?'s':'es')+' : '+st2M(E.SG)+' / '+st2M(E.SP)+'. Au-dessus de 1, tu gagnes plus que tu ne perds ; au-delà de 1,5, c’est solide.</div>'+avant,lec2,cache);
  // 3. La réussite, face à l'équilibre que demande ton ratio gain / perte
  var tx=E.taux||0, ok=E.marge!=null?E.marge>=0:tx>=50, mg=E.seuil!=null?Math.round(E.taux)-Math.round(E.seuil):null;
  var lec3=!E.n?'':E.ratio===Infinity?'Aucune perte : tout taux de réussite est au-dessus de l’équilibre'+aConf
    :!E.g?'Aucun '+uL+' gagnant sur la période'+aConf
    :peu?'Avec ton ratio gain / perte de '+st2Nb(E.ratio,1)+', l’équilibre est à '+st2Pct(E.seuil)+aConf
    :mg>=0?(mg?'<b class="st2-up">'+mg+' point'+(mg>1?'s':'')+' au-dessus</b> de l’équilibre : avec ton ratio gain / perte de '+st2Nb(E.ratio,1)+', '+st2Pct(E.seuil)+' suffisent.':'Pile à l’équilibre : avec ton ratio de '+st2Nb(E.ratio,1)+', il faut '+st2Pct(E.seuil)+'.')
    :'Il te manque <b class="st2-dn">'+(-mg)+' point'+(-mg>1?'s':'')+'</b> : avec ton ratio gain / perte de '+st2Nb(E.ratio,1)+', l’équilibre est à '+st2Pct(E.seuil)+'.';
  // L'anneau d'Activité (apAnneau) : les gagnants en vert, les perdants en rouge, ceux à zéro en orange — des parts
  // séparées, sans cran : l'équilibre se dit à côté du chiffre et dans la phrase.
  var z3=Math.max(0,E.n-E.g-E.p);
  var an3=E.n?st2Anneau([{v:E.g,t:'pos'},{v:E.p,t:'neg'},{v:z3,t:'ora'}],{ep:15,cls:'st2-k-an',anim:st2Anime('')}):'';
  var v3='<b class="st2-compte '+(ok?'st2-up':'st2-dn')+'" data-v="'+tx.toFixed(2)+'" data-f="pct">'+st2Pct(E.taux)+'</b>'+(E.seuil!=null&&isFinite(E.seuil)?'<small>équilibre '+st2Pct(E.seuil)+'</small>':'');
  var parts3=(u==='T'?a2Plur(E.g,'gagnant')+', '+a2Plur(E.p,'perdant'):st2VertesTxt(E))+(z3?', '+z3+' à zéro':'');
  var k3=cel('reu','cible',u==='T'?'Trades gagnants':'Journées vertes',an3?'<span class="st2-k-r">'+an3+'<span class="st2-k-rv">'+v3+'</span></span>':v3,
    ligne('taux',1,2,ST2_RD.pct,ST2_F.pct,function(x){return st2Pct(x.taux)}),'','',
    '<div class="a2-tt-h"><b>'+(u==='T'?'Trades gagnants':'Journées vertes')+' · '+st2Pct(E.taux)+'</b></div><div>'+parts3+' sur '+a2Plur(E.n,uL)+'.'+(E.seuil!=null&&isFinite(E.seuil)&&E.ratio!==Infinity?' Avec un gain moyen de '+st2M(E.moyG)+' pour une perte moyenne de '+st2M(E.moyP)+' (ratio '+st2Nb(E.ratio,2)+'), l’équilibre est à '+st2Pct(E.seuil)+'.':'')+'</div>'+avant,lec3,cache);
  // 4. Le plus gros recul (journées, tous comptes additionnés)
  var R=st2Recul(D), P=R.pire, ddE=D.EJ.dd;
  var lec4=!P?'Aucun recul '+B.sur+' : chaque journée a fini au plus haut.'
    :(P.deI<0?'Du début de la période':'Du '+st2JourA(P.de))+' au '+st2JourA(P.bas)+(P.finI>=0?', rattrapé en '+a2Plur(P.remontee,'journée')+'.':', pas encore rattrapé\u00a0: il reste '+st2M(P.manque)+' à reprendre.');
  var k4=cel('rec','recul','Plus gros recul',ddE?'<b class="st2-compte st2-dn" data-v="'+(-ddE).toFixed(2)+'" data-f="usd">'+st2M(-ddE)+'</b>':'<b>$0</b>',
    ligne('dd',1,50,ST2_RD.usd,ST2_F.usd,function(x){return x.dd?st2M(-x.dd):'$0'}),'','',
    '<div class="a2-tt-h"><b>Plus gros recul</b></div><div>Le plus grand recul du cumul depuis un sommet, journée par journée, tous comptes additionnés. Le drawdown qui compte pour une prop firm se lit compte par compte.</div>'+avant,lec4,true);
  return '<dl class="st2-ks st2-ks4">'+k1+k2+k3+k4+'</dl>';
}
/* Le viseur du pupitre : la colonne la plus proche, son cumul et la jumelle au même moment ; survoler une
   barre du code-barres allume le même jour sur la courbe (et inversement). Flèches au clavier. */
function st2SalleViseur(h){
  var s=h.querySelector('.st2-salle'), c=s&&s.querySelector('.st2-sc:not(.vide):not(.fant)'), V=window._st2Sc;if(!c||!V||!V.pts.length)return;
  var P=V.pts, x=c.querySelector('.st2-sc-x'), pt=c.querySelector('.st2-sc-v'), cur=-1, lie='';
  var tip=function(){return document.getElementById('st2-tt')};
  var allume=function(k){if(lie===k)return;if(lie)s.querySelectorAll('[data-iso="'+lie+'"]').forEach(function(e){e.classList.remove('lie')});lie=k||'';
    if(k)s.querySelectorAll('[data-iso="'+k+'"]').forEach(function(e){e.classList.add('lie')});s.classList.toggle('lie-on',!!k)};
  var pose=function(i){var q=P[i];cur=i;c.classList.add('vise');x.style.left=(q.x*100)+'%';pt.style.left=(q.x*100)+'%';pt.style.top=(q.y*100)+'%';
    pt.className='st2-sc-v '+st2Sens(q.cum);allume(q.k)};
  var bulle=function(i,cx,cy){
    var q=P[i], t=tip();if(!t)return;var r=c.getBoundingClientRect();
    t.innerHTML='<div class="a2-tt-h"><b>'+a2E(q.lab)+'</b></div><div>Cumul <b class="'+st2Sgn(q.cum)+'">'+st2M(q.cum,true)+'</b></div>'
      +'<div>'+(V.unite==='jour'?'Ce jour ':'Cette '+V.unite+' ')+st2M(q.v,true)+(V.unite==='jour'&&q.c?' ('+a2Plur(q.c,'compte')+')':' ('+a2Plur(q.n,'journée')+')')+'</div>'
      +(q.g!=null&&V.prec?'<em>'+st2Cap(V.prec)+' au même moment : '+st2M(q.g,true)+'</em>':'');
    t.classList.add('on');
    var tr=t.getBoundingClientRect(), px=(cx!=null?cx:r.left+q.x*r.width), py=(cy!=null?cy:r.top+q.y*r.height), X=px+14, Y=py-tr.height-12;
    if(X+tr.width>innerWidth-8)X=px-tr.width-14;if(Y<8)Y=py+18;
    t.style.transform='translate('+Math.max(8,X)+'px,'+Y+'px)';
  };
  var montre=function(i,cx,cy){if(i<0||i>=P.length)return;pose(i);bulle(i,cx,cy)};
  var proche=function(cx){var r=c.getBoundingClientRect(), f=(cx-r.left)/r.width, b=0, bd=9;P.forEach(function(q,i){var d=Math.abs(q.x-f);if(d<bd){bd=d;b=i}});return b};
  var cache=function(){c.classList.remove('vise');allume('');var t=tip();if(t)t.classList.remove('on');cur=-1};
  c.onpointermove=function(e){montre(proche(e.clientX),e.clientX,e.clientY)};
  c.onpointerdown=function(e){montre(proche(e.clientX),e.clientX,e.clientY)};
  c.onpointerleave=function(e){if(e.pointerType==='mouse')cache()};
  c.onblur=cache;
  c.onfocus=function(){montre(cur<0?P.length-1:cur)};
  c.onkeydown=function(e){if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight'&&e.key!=='Home'&&e.key!=='End')return;e.preventDefault();
    var i=e.key==='Home'?0:e.key==='End'?P.length-1:(cur<0?P.length-1:cur+(e.key==='ArrowRight'?1:-1));montre(Math.max(0,Math.min(P.length-1,i)))};
  // Le code-barres : la barre survolée allume son jour sur la courbe (sa bulle à elle s'ouvre seule).
  var idx={};P.forEach(function(q,i){idx[q.k]=i});
  s.querySelectorAll('.st2-cb i[data-iso]').forEach(function(b){
    var i=idx[b.getAttribute('data-iso')];if(i==null)return;
    b.onpointerenter=function(){pose(i)};
    b.onpointerleave=function(){c.classList.remove('vise');allume('')};
    b.onfocus=function(){pose(i)};
    b.onblur=function(){c.classList.remove('vise');allume('')};
  });
}

/* ─── 6. Le mot du coach, réduit à deux cartes sous le pupitre : à faire, à garder ─── */
/* Le gros chiffre d'un constat dit la même chose que son titre (c.fig) ; la sous-ligne
   (c.sous) donne l'autre lecture utile, jamais une projection. */
/* Le gros chiffre n'est vert que s'il dit un gain (+$…), rouge que s'il dit une perte (−$…) ; sinon blanc
   (« ×1,5 », « 25 % », « 0 revanche »). */
function st2CtCls(f){var v=String(f.v);return f.cls||(/^\+\$/.test(v)?'st2-up':/^[−-]\$/.test(v)?'st2-dn':'st2-or-t')}
/* La forme simplifiée : le chiffre reste en vue ; ce qui l'explique (sa sous-ligne, d'où il vient — plus, en HTML)
   passe dans sa bulle et reste lu par un lecteur d'écran. */
function st2CtFig(c,plus){
  var f=c.fig;
  if(!f){if(c.impact==null||(c.type!=='fuite'&&!(c.impact>0)))return '';
    f={v:c.type==='fuite'?st2M(-c.impact):st2M(c.impact,true)}}
  var cls=st2CtCls(f), L=(c.sous?[a2E(c.sous)]:[]).concat(plus||[]).filter(Boolean);
  var tip=L.length?st2Tip('<div class="a2-tt-h"><b class="'+cls+'">'+f.v+'</b>'+(f.u?'<span>'+a2E(f.u)+'</span>':'')+'</div>'+L.map(function(x){return '<div>'+x+'</div>'}).join('')):'';
  return '<div class="st2-ct-m"><b class="'+cls+(tip?' st2-tt-t':'')+'"'+tip+(tip?' tabindex="0"':'')+'>'+f.v+'</b>'+(f.u?'<span>'+a2E(f.u)+'</span>':'')+'</div>'
    +(c.sous?'<p class="st2-ct-s st2-sr">'+st2Nw(a2E(c.sous))+'</p>':'');
}
/* « Solide » / « À confirmer » : une pastille d'Apple (grise, sans matière certificat). */
function st2CtFiable(c){
  return '<span class="st2-fi ap-badge'+(c.fiable?' ok':'')+'"'+st2Tip('<div class="a2-tt-h"><b>'+(c.fiable?'Solide':'À confirmer')+'</b></div><div>'+(c.fiable?'Lu sur '+c.n+' cas : assez pour s’y fier.':'Lu sur '+c.n+' cas : il en faut 30 pour s’y fier. À revoir avec plus de séances.')+'</div>')+' tabindex="0">'+(c.fiable?'Solide':'À confirmer ('+c.n+')')+'</span>';
}
/* « Ajouter à ma Discipline » : l'or seulement pour l'action principale (la carte « À faire ») ; dans le classement
   des erreurs, la même action en lien discret (« Ajouter cette règle »). */
function st2CtBouton(c,i,petit){
  if(!c.regle)return '';
  if(st2RegleDeja(c.regle))return '<button type="button" class="'+(petit?'a2-lien st2-deja st2-ct-mini':'a2-btn st2-deja')+'" disabled>✓ Dans tes règles</button>';
  return petit?'<button type="button" class="a2-lien st2-ct-mini" onclick="st2Regle('+i+',this)">'+a2Ico('plus')+'Ajouter cette règle</button>'
    :'<button type="button" class="a2-btn st2-or" onclick="st2Regle('+i+',this)">Ajouter à ma Discipline</button>';
}
function st2Min(t){t=String(t||'');return t.charAt(0).toLowerCase()+t.slice(1)}
/* Le lien d'un constat vers son détail : sa rubrique, son bloc. */
function st2CtLien(c,lab){return c&&c.rub?'<button type="button" class="a2-lien st2-ct-lien" data-rub="'+c.rub+'" data-aller="'+(c.bloc||'')+'">'+(lab||'Voir le détail')+a2Ico('fleche')+'</button>':''}
function st2FaireHTML(D){
  if(D.vierge||D.periodeVide)return '';
  var K=D.cts||{fuites:[],forces:[],tous:[]}, f=K.fuites[0], fo=K.forces[0], idx=function(c){return K.tous.indexOf(c)};
  // À faire : le geste qui vise la fuite n°1, sa règle, d'où il vient ; sinon ta recette, ou rien.
  var faire='<article class="st2-ct faire"><div class="st2-ct-t"><span class="st2-ct-i" aria-hidden="true">'+st2Ico('faire')+'</span><em>À faire à ta prochaine séance</em>'+(f?st2CtFiable(f):'')+'</div>';
  if(f){
    // En vue : le geste, ce que coûte la fuite (son chiffre), la règle, les actions ; d'où vient le geste (« Elle vise ta
    // fuite n°1 : … ») passe dans la bulle du chiffre et reste lu par un lecteur d'écran.
    var src='Elle vise ta fuite n°1 : '+a2E(st2Min(f.titre))+' ('+a2E(f.ech||a2Plur(f.n,'cas'))+').';
    faire+='<div class="st2-ct-f"><b>'+st2Nw(a2E(f.action||f.titre))+'</b>'+st2CtFig(f,[src])+(f.regle?'<span class="st2-ct-r">'+st2Ico('bouclier')+'<span>Règle : '+a2E(f.regle)+'</span></span>':'')+'</div>'
      +'<p class="st2-ct-src st2-sr"><span class="st2-ct-src-l">Elle vise ta fuite n°1</span> : '+st2Nw(a2E(st2Min(f.titre)))+' ('+a2E(f.ech||a2Plur(f.n,'cas'))+').</p>'
      +'<div class="st2-ct-b">'+st2CtBouton(f,idx(f))+st2CtLien({rub:'erreurs',bloc:'st2-b-liste'},'Toutes tes erreurs')+'</div>';
  }else{
    var sg=st2Sig(D);
    faire+=(sg&&sg.regles?'<div class="st2-ct-f"><b class="st2-tt-t"'+st2Tip('<div class="a2-tt-h"><b>Ta recette</b></div><div>Lue sur tes '+sg.k+' meilleures séances.</div>')+' tabindex="0">Garde ta recette : '+a2Plur(sg.regles.n,'trade')+' au plus, premier trade avant '+st2H(sg.regles.debut)+'</b><span class="st2-sr">Lue sur tes '+sg.k+' meilleures séances.</span></div>'
      :'<div class="st2-ct-f"><b>Rien ne fuit '+D.B.sur+'.</b><span>Garde les mêmes réflexes à ta prochaine séance.</span></div>')
      +'<div class="st2-ct-b">'+st2CtLien({rub:'erreurs',bloc:'st2-b-liste'},'Tes erreurs')+'</div>';
  }
  faire+='</article>';
  // À garder : la force n°1.
  // En vue : la force, son chiffre, « Voir le détail » ; ce qu'il mesure et sa preuve passent dans la bulle du chiffre.
  var garder=fo?'<article class="st2-ct force"><div class="st2-ct-t"><span class="st2-ct-i" aria-hidden="true">'+st2Ico('force')+'</span><em>À garder</em>'+st2CtFiable(fo)+'</div>'
      +'<h3>'+st2Nw(a2E(fo.titre))+'</h3>'+st2CtFig(fo,[a2E(fo.preuve)])+'<p class="st2-ct-p st2-sr">'+st2Nw(a2E(fo.preuve))+'</p>'
      +'<div class="st2-ct-b">'+st2CtLien(fo)+'</div></article>'
    :'<article class="st2-ct force vide"><div class="st2-ct-t"><span class="st2-ct-i" aria-hidden="true">'+st2Ico('force')+'</span><em>À garder</em></div>'
      +'<h3><span class="st2-tt-t"'+st2Tip('<div class="a2-tt-h"><b>Pas encore de force nette</b></div><div>Il faut un peu plus de séances pour en dégager une : une force se chiffre, comme une erreur.</div>')+' tabindex="0">Pas encore de force nette</span></h3>'
      +'<p class="st2-ct-p st2-sr">Il faut un peu plus de séances pour en dégager une : une force se chiffre, comme une erreur.</p></article>';
  return '<section class="st2-faire" id="st2-faire" aria-labelledby="st2-faire-t"><h2 class="st2-sr" id="st2-faire-t">Le mot du coach</h2><div class="st2-faire-g">'+faire+garder+'</div></section>';
}

/* ─── 7. Les rubriques : une question, sa réponse en une phrase, des blocs qui commencent par leur conclusion ─── */
/* La réponse d'une rubrique : son ton (le point de l'onglet), sa phrase (l'en-tête), sa forme courte (l'onglet). */
function st2RubVerdict(D,id){
  D._rv=D._rv||{};if(D._rv[id])return D._rv[id];
  var B=D.B, r={ton:'vide',rep:'Rien '+B.sur+'.',court:'rien sur la période'}, cnt=function(l,f){return l.filter(function(o){return o[f]}).length};
  if(id==='argent'){var Ag=st2Arg(D);return D._rv[id]=Ag?staVerdict(Ag):r}
  if(id==='comptes'){
    var C=(D.F&&D.F.comptes)||[], ch=C.filter(function(o){return o.ph==='challenge'}), fi=C.filter(function(o){return o.ph!=='challenge'});
    var vC=cnt(ch,'val'), cC=cnt(ch,'cram'), pF=cnt(fi,'paye'), crF=cnt(fi,'cram'), co=cnt(C,'cours'), parts=[], uC=D.monde==='demo'?['compte démo','comptes démo']:['challenge','challenges'];
    if(vC+cC)parts.push('<b>'+vC+' '+(vC>1?uC[1]:uC[0])+' validé'+(vC>1?'s':'')+' sur '+(vC+cC)+'</b> terminé'+(vC+cC>1?'s':'')+' (<b class="'+(vC/(vC+cC)>=.5?'st2-up':'st2-dn')+'">'+st2Pct(vC/(vC+cC)*100)+'</b>)');
    if(pF+crF)parts.push('<b>'+pF+' financé'+(pF>1?'s':'')+' payé'+(pF>1?'s':'')+' sur '+(pF+crF)+'</b> (<b class="'+(pF/(pF+crF)>=.5?'st2-up':'st2-dn')+'">'+st2Pct(pF/(pF+crF)*100)+'</b>)');
    var cst=st2Constance(D).filter(function(o){return o.dessus});
    if(parts.length){r.rep=st2Cap(parts.join(' ; '))+(co?' ; '+a2Plur(co,'compte')+' en cours':'')+'.';
      r.ton=(vC+cC?vC/(vC+cC):pF/(pF+crF))>=.5?'pos':'neg';r.court=(vC+cC?vC+' sur '+(vC+cC)+' '+uC[1]+' validés':pF+' sur '+(pF+crF)+' financés payés')}
    else if(C.length){r.rep='Aucun compte terminé '+B.sur+' : '+a2Plur(co,'compte')+' en cours.';r.ton='vide';r.court=a2Plur(co,'compte')+' en cours'}
    else{r.rep='Aucun compte ouvert, tradé ou tranché '+B.sur+'.';r.court='aucun compte'}
    if(cst.length)r.rep+=' <b>'+(cst.length>1?cst.length+' comptes en cours sont':'Un compte en cours est')+' au-dessus de la règle de constance</b> de '+(cst.length>1?'leur':'sa')+' firme.';
    return D._rv[id]=r;
  }
  if(D.periodeVide)return D._rv[id]=r;
  if(id==='gain'){
    var E=D.EJ, n=E.n, Bt=st2Base(D,'J'), cmp='';
    if(!n)return D._rv[id]={ton:'vide',rep:'Aucune journée '+B.sur+'.',court:'aucune journée'};
    if(Bt.c&&Bt.c0&&!Bt.court){
      var dN=st2DeltaR(Bt.c.net,Bt.c0.net,1,50,ST2_RD.usd);
      if(dN.etat==='mieux'||dN.etat==='moins')cmp=' '+(Bt.tout?'Tes 30 derniers jours font ':'C’est ')+'<b class="'+(dN.etat==='mieux'?'st2-up':'st2-dn')+'">'+st2M(Math.abs(dN.d))+'</b> de '+(dN.d>0?'mieux':'moins')+' '+(Bt.tout?'que les 30 d’avant':'qu’'+B.prec.aux)+'.';
      else cmp=' '+(Bt.tout?'Tes 30 derniers jours valent les 30 d’avant.':'Autant qu’'+B.prec.aux+'.');
    }
    if(E.net>0.005)r={ton:'pos',rep:'<b>Oui</b> : <b class="st2-up">'+st2M(E.net,true)+'</b> sur '+a2Plur(n,'journée')+', dont '+E.g+' verte'+(E.g>1?'s':'')+'.'+cmp,court:'oui, '+st2M(E.net,true)};
    else if(E.net<-0.005)r={ton:'neg',rep:'<b>Non, pas '+(B.code==='tout'?'depuis le début':'sur cette période')+'</b> : <b class="st2-dn">'+st2M(E.net,true)+'</b> sur '+a2Plur(n,'journée')+'.'+cmp,court:'non, '+st2M(E.net,true)};
    else r={ton:'nul',rep:'<b>À l’équilibre</b> : <b class="st2-eq">$0</b> sur '+a2Plur(n,'journée')+'.'+cmp,court:'à l’équilibre'};
    return D._rv[id]=r;
  }
  if(id==='edge'){
    var u=st2Unite(D), E2=u==='T'?D.ET:D.EJ, uL=u==='T'?'trade':'journée', uLs=u==='T'?'trades':'journées', min=ST2_SEUIL[u==='T'?'trade':'journee'][0];
    if(!E2.n)return D._rv[id]=r;
    if(E2.n<min)r={ton:'vide',rep:'Trop peu de '+uLs+' pour juger ton edge ('+E2.n+') : il en faut '+min+'.',court:'trop tôt pour juger'};
    else if(E2.esper>0.005)r={ton:'pos',rep:'<b>Ton edge est positif</b> : <b class="st2-up">'+st2M(E2.esper,true)+'</b> par '+uL+' sur '+a2Plur(E2.n,uL)+', profit factor '+st2Pf(E2.pf)+'.',court:'positif, '+st2M(E2.esper,true)+' par '+uL};
    else if(E2.esper<-0.005)r={ton:'neg',rep:'<b>Ton edge est négatif</b> : <b class="st2-dn">'+st2M(E2.esper,true)+'</b> par '+uL+' sur '+a2Plur(E2.n,uL)+', profit factor '+st2Pf(E2.pf)+'.',court:'négatif, '+st2M(E2.esper,true)+' par '+uL};
    else r={ton:'nul',rep:'<b>Ton edge est nul</b> : tes '+uLs+' s’équilibrent ('+a2Plur(E2.n,uL)+').',court:'nul'};
    if(u==='J'&&E2.n>=min)r.rep+=' Importe tes relevés Tradovate pour le lire trade par trade.';
    return D._rv[id]=r;
  }
  if(id==='quand'){
    if(D.T.length){
      var K=D.cts, fen=null, arr=null;K.forces.forEach(function(c){if(c.id==='fenetre+')fen=c});K.fuites.forEach(function(c){if(c.id==='arret')arr=c});
      var A=arr?st2Arret(D.T,900):null, H=st2Heures(D,3600), rep='';
      if(fen)rep='Ta meilleure fenêtre : <b>'+st2H(fen.q)+' – '+st2H(fen.q+3600)+'</b> (<b class="st2-up">'+st2M(fen.impact,true)+'</b>, heure de Paris).';
      else if(H.best)rep='Ta meilleure heure : <b>'+st2H(H.best.k)+' – '+st2H(H.best.k+3600)+'</b> (<b class="st2-up">'+st2M(H.best.net,true)+'</b>, heure de Paris).';
      if(A)rep+=(rep?' ':'')+'Après '+st2H(A.k)+', tu rends <b class="st2-dn">'+st2M(A.gain)+'</b>.';
      else if(H.pire)rep+=rep?' La pire : <b>'+st2H(H.pire.k)+' – '+st2H(H.pire.k+3600)+'</b> (<b class="st2-dn">'+st2M(H.pire.net,true)+'</b>).'
        :'Aucune heure ne te rapporte : la pire, <b>'+st2H(H.pire.k)+' – '+st2H(H.pire.k+3600)+'</b>, te coûte <b class="st2-dn">'+st2M(-H.pire.net)+'</b> (heure de Paris).';
      if(!rep)rep=D.T.length<ST2_SEUIL.trade[0]?'Trop peu de trades pour lire tes horaires ('+D.T.length+').':'Aucune heure ne se détache '+B.sur+'.';
      r={ton:fen||H.best?'pos':A||H.pire?'neg':'vide',rep:rep,court:fen?'meilleure fenêtre '+st2H(fen.q):H.best?'meilleure heure '+st2H(H.best.k):A?'tu rends après '+st2H(A.k):H.pire?'pire heure '+st2H(H.pire.k):'rien ne se détache'};
    }else if(D.J.length){
      var W=st2JoursLots(D), bw=null, pw=null;W.forEach(function(o){if(o.n>=2&&o.net>0&&(!bw||o.net>bw.net))bw=o;if(o.n>=2&&o.net<0&&(!pw||o.net<pw.net))pw=o});
      r={ton:bw?'pos':pw?'neg':'vide',rep:(bw?'Ton meilleur jour : <b>le '+ST2_JOURS[bw.w]+'</b> (<b class="st2-up">'+st2M(bw.net,true)+'</b>).':'Aucun jour de la semaine n’est dans le vert.')+(pw?' Le '+ST2_JOURS[pw.w]+' te coûte <b class="st2-dn">'+st2M(-pw.net)+'</b>.':'')+' Les heures viendront avec tes relevés Tradovate.',
        court:bw?'meilleur jour : '+ST2_JOURS[bw.w]:'aucun jour vert'};
    }
    return D._rv[id]=r;
  }
  if(id==='erreurs'){
    var K2=D.cts, f=K2.fuites[0], nf=K2.fuites.length+((K2.pistes||[]).length);
    // (« N autres sont classées ci-dessous » redit le nombre du classement : lu par un lecteur d'écran seulement)
    if(f)r={ton:'neg',rep:'Ta fuite n°1 : <b>'+a2E(st2Min(f.titre))+'</b>.'+(nf>1?'<span class="st2-sr"> '+(nf-1===1?'Une autre est classée':(nf-1)+' autres sont classées')+' ci-dessous.</span>':''),court:'fuite n°1 : '+st2Min(f.titre)};
    else if(D.T.length<ST2_SEUIL.trade[1])r={ton:'vide',rep:D.T.length?'Aucune erreur chiffrée pour l’instant : il faut '+ST2_SEUIL.trade[1]+' trades pour les voir ('+D.T.length+' '+B.sur+').':'Tes erreurs se liront dans tes relevés Tradovate ; en attendant, ta perte max du jour et ta discipline.',court:'pas encore chiffrées'};
    else r={ton:'pos',rep:'<b>Aucune erreur chiffrée</b> '+B.sur+' : aucun réflexe ne te coûte assez pour être signalé.',court:'aucune erreur chiffrée'};
    return D._rv[id]=r;
  }
  return D._rv[id]=r;
}
/* Le net par heure (ou par quart d'heure) de Paris ; la meilleure et la pire tranche d'au moins 5 trades. */
function st2Heures(D,Q){
  var b={};D.T.forEach(function(t){var k=Math.floor(t.pSec/Q)*Q, o=b[k]=b[k]||{k:k,net:0,n:0,g:0};o.net+=t.net;o.n++;if(t.net>0)o.g++});
  var L=Object.keys(b).map(function(k){return b[k]}).sort(function(x,y){return x.k-y.k}), best=null, pire=null;
  L.forEach(function(o){if(o.n<5)return;if(o.net>0&&(!best||o.net>best.net))best=o;if(o.net<0&&(!pire||o.net<pire.net))pire=o});
  return {L:L,best:best,pire:pire};
}
/* Les journées par jour de la semaine (le dimanche rangé au lundi). */
function st2JoursLots(D){
  var par={};D.J.forEach(function(j){var w=new Date(j.iso+'T12:00:00').getDay();if(w===0)w=1;(par[w]=par[w]||[]).push(j)});
  return [1,2,3,4,5].concat(par[6]?[6]:[]).map(function(w){var l=par[w]||[], o=st2Lot(l,function(j){return j.v});o.w=w;o.l=l;return o});
}
function st2RubHTML(D,id){
  if(id==='argent')return st2RubArgent(D);
  if(id==='edge')return st2RubEdge(D);
  if(id==='quand')return st2RubQuand(D);
  if(id==='erreurs')return st2RubErreurs(D);
  if(id==='comptes')return st2RubComptes(D);
  return st2RubGain(D);
}
/* Une rubrique : la plaque de verre du site, sans liseré, sans lueur ni mot géant (le style Apple : un seul mot géant
   par page, celui du pupitre) ; l'en-tête à tuile grise et symbole blanc porte la question et la réponse ; le pied
   mène à la question d'avant et à la suivante. o : {ico, ton, sur}. */
function st2SecHTML(id,titre,p,droite,corps,cls,o){
  o=o||{};
  return '<section class="st2-pl st2-s st2-'+id+(cls?' '+cls:'')+' t-'+(o.ton||ST2_TON)+st2PlCls(id)+'" id="st2-'+id+'" aria-labelledby="st2-'+id+'-t">'
    +'<header class="st2-pl-h"><span class="st2-pl-i" aria-hidden="true">'+st2Ico(o.ico||'courbe')+'</span><div class="st2-pl-t">'+(o.sur?'<em class="st2-pl-sur'+(o.surVu?'':' st2-sr')+'">'+o.sur+'</em>':'')+'<h2 id="st2-'+id+'-t">'+titre+'</h2>'
    +(p?'<p class="st2-rep">'+st2Nw(p)+'</p>':'')+'</div>'+(droite?'<div class="st2-pl-d">'+droite+'</div>':'')+'</header>'+corps+'</section>';
}
function st2Rub(D,id,droite,corps){
  var R=st2RubDe(id), V=st2RubVerdict(D,id);
  return st2SecHTML(id,R.q,V.rep,droite,corps,'st2-rubq',{ico:R.ico,ton:V.ton,sur:R.tab,surVu:true});
}
/* Un bloc : sa question (h3), son échantillon, ses réglages ; la conclusion en une phrase ; le graphique ; le détail
   qui se déplie. o : {id, ico, titre, ech, droite, lec, corps, det, detLab, cls}. */
/* La forme simplifiée (choix de l'utilisateur, après l'équation et la Discipline : « la même chose pour les
   statistiques ») : en vue, la conclusion en peu de mots. o.lecX : ce qui l'explique (comment c'est compté, comment le
   lire, ce qui a bougé) — la bulle du titre, et lu par un lecteur d'écran ; o.lecSr : ce qui redit les chiffres posés
   juste dessous — lu par un lecteur d'écran seulement. Une conclusion vide : la phrase entière pour le lecteur d'écran. */
function st2TitreTxt(t){return String(t||'').replace(/<small>[\s\S]*?<\/small>|<span class="a2-n">[\s\S]*?<\/span>/g,'').replace(/<[^>]+>/g,'').trim()}
function st2BlocHTML(o){
  var X=[].concat(o.lecX||[]).filter(Boolean), Sr=[].concat(o.lecSr||[]).filter(Boolean), sr=Sr.concat(X).join(' ');
  var tt=X.length?' class="st2-tt-t"'+st2Tip('<div class="a2-tt-h"><b>'+st2TitreTxt(o.titre)+'</b></div>'+X.map(function(x){return '<div>'+x+'</div>'}).join(''))+' tabindex="0"':'';
  var lec=o.lec?st2Nw(o.lec)+(sr?'<span class="st2-sr"> '+st2Nw(sr)+'</span>':''):sr?st2Nw(sr):'';
  return '<article class="st2-enc st2-bloc'+(o.cls?' '+o.cls:'')+'" id="'+o.id+'" aria-labelledby="'+o.id+'-t">'
    +'<div class="st2-bl-h"><h3 id="'+o.id+'-t">'+(o.ico?st2Ico(o.ico):'')+'<span'+tt+'>'+o.titre+'</span></h3>'+(o.ech||'')+(o.droite?'<div class="st2-bl-d">'+o.droite+'</div>':'')+'</div>'
    +(lec?'<p class="st2-lec'+(o.lec?'':' st2-sr')+'">'+lec+'</p>':'')
    +(o.corps||'')
    +(o.det?st2DetHTML(o.id.replace(/^st2-b-/,''),o.detLab,o.det):'')
    +'</article>';
}
function st2DetHTML(id,lab,html){
  var o=!!ST2.det[id];lab=lab||'Voir le détail';
  return '<div class="st2-det-w"><button type="button" class="a2-lien st2-det-b" data-det="'+id+'" data-lab="'+a2E(lab)+'" aria-expanded="'+o+'" aria-controls="st2-d-'+id+'"><span>'+(o?'Masquer le détail':lab)+'</span><i class="st2-det-ch" aria-hidden="true"></i></button>'
    +'<div class="st2-det" id="st2-d-'+id+'"'+(o?'':' hidden')+'>'+html+'</div></div>';
}
/* Une rubrique sans rien à lire sur la période : la raison, et les deux périodes qui ont des données. */
function st2VideRub(D,txt,sous){
  return '<div class="a2-vide st2-vide-r">'+st2Ico('cal')+'<b>'+txt+'</b>'+(sous?'<span>'+sous+'</span>':'')
    +'<div class="st2-vide-b"><button type="button" class="a2-btn" data-per="30j">Les 30 derniers jours</button><button type="button" class="a2-btn" data-per="tout">Depuis le début</button></div></div>';
}
/* Les relevés manquent : ce qu'ils allumeraient ici. */
function st2SansTradesHTML(D,quoi){
  var hist=D.Tall&&D.Tall.length>0;
  return '<div class="a2-vide st2-vide-r st2-sans-t">'+st2Ico('import')+'<b>'+(hist?'Aucun trade importé '+D.B.sur:'Tes trades n’ont pas encore parlé')+'</b>'
    +'<span>'+(hist?'Ces lectures reviennent avec une période qui a des relevés.':'Importe le CSV Tradovate d’une séance sur la fiche d’un compte (bouton « CSV de la séance » ou glisser-déposer)')+(quoi?' : '+quoi+'.':'.')+'</span>'
    +'<div class="st2-vide-b">'+(hist?'<button type="button" class="a2-btn" data-per="tout">Depuis le début'+a2Ico('fleche')+'</button>':D.monde==='demo'?'<button type="button" class="a2-btn st2-or" onclick="openPhase(\'demo\')">Ouvrir mes comptes démo'+a2Ico('fleche')+'</button>':'<button type="button" class="a2-btn st2-or" onclick="openPhase(\'challenge\')">Ouvrir mes comptes'+a2Ico('fleche')+'</button>')+'</div></div>';
}
/* La rangée des chiffres d'une rubrique : peu de chiffres, chacun avec sa lecture. */
function st2RubKs(cels){return '<dl class="st2-ks st2-rub-ks">'+cels.join('')+'</dl>'}

/* ─── 7 bis. La carte des séances (la carte thermique) ───
   Revenue à la demande de l'utilisateur (25 octobre 2026 : « tu as enlevé la carte thermique qui était la meilleure chose
   des statistiques, remets-la »). Une ligne par semaine (le lundi qui l'ouvre, le nom du mois quand il change), une case par
   jour de bourse (le samedi et le dimanche seulement s'ils ont une séance), le net de la journée (tous comptes additionnés)
   en couleur pleine : quatre paliers de vert, quatre de rouge, tirés des quartiles des journées de la période (une seule
   journée énorme n'écrase pas les autres dans la même teinte), l'orange pour une journée à l'équilibre, le gris pour un
   jour sans séance. Au bout de chaque ligne, le net de la semaine et ses jalons (payout, validé, cramé) ; en bas, jour par
   jour, les journées vertes et rouges et leur net. Un clic (ou Entrée) ouvre le jour dans le calendrier ; les flèches vont
   d'une case à l'autre. Une longue histoire montre ses 26 dernières semaines, et les autres d'un clic. */
var ST2_JC=['D','L','M','M','J','V','S'];
function st2CarteDonnees(D){
  var B=D.B, auj=D.auj, J=D.J, par={}, mil=(D.S&&D.S.milJour)||{}, PJ=(D.S&&D.S.parJour)||{};
  J.forEach(function(j){par[j.iso]=j});
  var de=B.de||(J.length?J[0].iso:auj), a=B.a&&B.a<auj?B.a:auj;
  var jal=Object.keys(mil).filter(function(k){return k>=de&&k<=a});
  if(!J.length&&!jal.length)return null;
  // Les colonnes : du lundi au vendredi, et le samedi, le dimanche s'ils ont une séance.
  var we={};J.forEach(function(j){var w=new Date(j.iso+'T12:00:00Z').getUTCDay();if(w===0||w===6)we[w]=1});
  var cols=[1,2,3,4,5].concat(we[6]?[6]:[]).concat(we[0]?[0]:[]);
  // Les paliers : les quartiles des journées non nulles.
  var abs=J.filter(function(j){return Math.abs(j.v)>0.005}).map(function(j){return Math.abs(j.v)}).sort(function(x,y){return x-y});
  var q=function(f){return abs.length?abs[Math.min(abs.length-1,Math.floor(abs.length*f))]:0}, seuils=[q(.25),q(.5),q(.75)];
  var pal=function(v){v=Math.abs(v);return v<=seuils[0]?1:v<=seuils[1]?2:v<=seuils[2]?3:4};
  var lun=function(iso){var d=new Date(iso+'T12:00:00Z');return st2Dec(iso,-((d.getUTCDay()+6)%7))};
  var L=[], k=lun(de), fin=lun(a);
  while(k<=fin){
    var row={lundi:k,net:0,n:0,g:0,p:0,jal:{payout:0,valide:0,crame:0},j:{}};
    cols.forEach(function(w){
      var iso=st2Dec(k,(w+6)%7), x=par[iso], m=mil[iso], hors=iso<de||iso>a;
      var c={iso:iso,w:w,x:x||null,m:m&&(m.crame.length||m.valide.length||m.payout.length)?m:null,hors:hors,ps:PJ[iso]?PJ[iso].n:0};
      if(x){row.net+=x.v;row.n++;if(x.v>0.005)row.g++;else if(x.v<-0.005)row.p++}
      if(c.m&&!hors){row.jal.payout+=m.payout.length;row.jal.valide+=m.valide.length;row.jal.crame+=m.crame.length}
      row.j[w]=c;
    });
    // Une semaine dont tous les jours sont hors de la période (le lundi d'avant un début de période un samedi) n'a pas de ligne.
    if(cols.some(function(w){return !row.j[w].hors}))L.push(row);
    k=st2Dec(k,7);
  }
  var pied=cols.map(function(w){var g=0,p=0,n=0,net=0;L.forEach(function(r){var x=r.j[w].x;if(!x)return;n++;net+=x.v;if(x.v>0.005)g++;else if(x.v<-0.005)p++});return {w:w,g:g,p:p,n:n,net:net}});
  var best=null,pire=null;L.forEach(function(r){if(!r.n)return;if(!best||r.net>best.net)best=r;if(!pire||r.net<pire.net)pire=r});
  return {L:L,cols:cols,seuils:seuils,pal:pal,pied:pied,best:best,pire:pire,de:de,a:a};
}
function st2CarteSecHTML(D){
  var titre='Ta carte des séances';
  if(D.periodeVide||!D.J.length)return st2SecHTML('carte',titre,'Aucune journée '+D.B.sur+'.','',st2VideRub(D,'Aucune journée '+D.B.sur),'st2-carteq',{ico:'cal',ton:'vide',sur:'Carte des séances',surVu:true});
  var C=st2CarteDonnees(D);
  if(!C)return st2SecHTML('carte',titre,'Aucune journée '+D.B.sur+'.','','', 'st2-carteq',{ico:'cal',ton:'vide',sur:'Carte des séances',surVu:true});
  var E=D.EJ, nS=C.L.length, montre=ST2.carteTout||nS<=30?C.L:C.L.slice(-26), cache=nS-montre.length;
  // La réponse : les semaines, les journées vertes et rouges, la meilleure et la pire semaine, le meilleur jour.
  var semLib=function(r){return 'semaine du '+st2Jj(new Date(r.lundi+'T12:00:00'))+' '+A2_MOIS[+r.lundi.slice(5,7)-1]};
  var bw=null;C.pied.forEach(function(o){if(o.n>=2&&o.net>0.005&&(!bw||o.net>bw.net))bw=o});
  var rep=a2Plur(nS,'semaine')+', jour par jour : <b>'+a2Plur(E.g,'journée verte','journées vertes')+'</b>, '+a2Plur(E.p,'rouge','rouges')+'.'
    +(C.best&&C.best.net>0.005?' Ta meilleure semaine : <b class="st2-up">'+st2M(C.best.net,true)+'</b> ('+semLib(C.best)+')':'')
    +(C.pire&&C.pire.net<-0.005&&C.pire!==C.best?(C.best&&C.best.net>0.005?' ; la pire : ':' Ta pire semaine : ')+'<b class="st2-dn">'+st2M(C.pire.net,true)+'</b> ('+semLib(C.pire)+')':'')
    +(C.best&&C.best.net>0.005||C.pire&&C.pire.net<-0.005?'.':'')
    +(bw?' Ton meilleur jour : <b>le '+ST2_JOURS[bw.w]+'</b>.':'');
  var mob=st2Mobile(), nc=C.cols.length, dernier=null;
  montre.forEach(function(r){C.cols.forEach(function(w){var c=r.j[w];if((c.x||c.m)&&!c.hors)dernier=c.iso})});
  var lib=function(c){
    var d=new Date(c.iso+'T12:00:00'), t=st2Cap(ST2_JOURS[d.getDay()])+' '+st2Jj(d)+' '+A2_MOIS_L[d.getMonth()];
    var bits=[];
    if(c.x){bits.push(st2M(c.x.v,true));if(c.ps)bits.push(a2Plur(c.ps,'séance'));if(c.x.t)bits.push(a2Plur(c.x.t,'trade'))}
    else bits.push('aucune séance');
    if(c.m){if(c.m.payout.length)bits.push(a2Plur(c.m.payout.length,'payout'));if(c.m.valide.length)bits.push(a2Plur(c.m.valide.length,'validé','validés'));if(c.m.crame.length)bits.push(a2Plur(c.m.crame.length,'cramé','cramés'))}
    return t+' · '+bits.join(' · ');
  };
  var tip=function(c){
    var d=new Date(c.iso+'T12:00:00'), h='<div class="a2-tt-h"><b>'+st2Cap(ST2_JOURS[d.getDay()])+' '+st2Jj(d)+' '+A2_MOIS_L[d.getMonth()]+'</b></div>';
    if(c.x)h+='<div class="st2-tt-v '+st2Sgn(c.x.v)+'">'+st2M(c.x.v,true)+'</div><div>'+(c.ps?a2Plur(c.ps,'séance'):'')+(c.x.t?(c.ps?' · ':'')+a2Plur(c.x.t,'trade'):'')+(c.x.n>1?' · '+a2Plur(c.x.n,'compte'):'')+'</div>';
    else h+='<div>Aucune séance ce jour-là.</div>';
    if(c.m){
      if(c.m.payout.length)h+='<div class="st2-tt-j">Payout : '+c.m.payout.map(a2E).join(', ')+'</div>';
      if(c.m.valide.length)h+='<div class="st2-tt-j">Validé : '+c.m.valide.map(a2E).join(', ')+'</div>';
      if(c.m.crame.length)h+='<div class="st2-tt-j">Cramé : '+c.m.crame.map(a2E).join(', ')+'</div>';
    }
    if(c.x)h+='<em>Un clic ouvre le jour dans le calendrier.</em>';
    return h;
  };
  var cel=function(c,ri,ci){
    if(c.hors)return '<span class="st2-hc hors" aria-hidden="true"></span>';
    if(!c.x&&!c.m)return '<span class="st2-hc vide" aria-hidden="true"></span>';
    var cl=c.x?(c.x.v>0.005?'g'+C.pal(c.x.v):c.x.v<-0.005?'p'+C.pal(c.x.v):'z'):'vide', jl=c.m?(c.m.payout.length?'pay':c.m.valide.length?'val':'cra'):'';
    return '<button type="button" class="st2-hc '+cl+(jl?' jal '+jl:'')+'" data-cs="'+c.iso+'" data-r="'+ri+'" data-c="'+ci+'"'+(c.x?' data-kal="'+c.iso+'"':'')
      +' tabindex="'+(c.iso===dernier?0:-1)+'" aria-label="'+a2E(lib(c))+'"'+st2Tip(tip(c))+'>'
      +(c.x?'<b>'+st2Ks(c.x.v)+'</b>':'')+(jl?'<i aria-hidden="true"></i>':'')+'</button>';
  };
  var g='<div class="st2-hg" role="grid" aria-label="Carte des séances, une ligne par semaine" aria-rowcount="'+(montre.length+2)+'" style="--c:'+nc+'">';
  g+='<div class="st2-hr st2-hth" role="row"><span role="columnheader" class="st2-hh0"><span class="st2-sr">Semaine du</span></span>'+C.cols.map(function(w){return '<span role="columnheader" class="st2-hh" aria-label="'+ST2_JOURS[w]+'">'+(mob?ST2_JC[w]:st2Cap(ST2_JOURS[w]).slice(0,3)+'.')+'</span>'}).join('')+'<span role="columnheader" class="st2-hh st2-hhs">Semaine</span></div>';
  var moisAv=null;
  montre.forEach(function(r,ri){
    var mo=r.lundi.slice(0,7);
    // Le mois : le nom du mois de la semaine (son jeudi), quand il change.
    var jeu=st2Dec(r.lundi,3), mj=jeu.slice(0,7);
    if(mj!==moisAv){g+='<div class="st2-hmo" role="row"><span role="rowheader">'+st2Cap(A2_MOIS_L[+mj.slice(5,7)-1])+' '+mj.slice(0,4)+'</span></div>';moisAv=mj}
    var d=new Date(r.lundi+'T12:00:00'), jl=r.jal;
    var pills=(jl.payout?'<i class="st2-hj pay">'+a2Plur(jl.payout,'payout')+'</i>':'')+(jl.valide?'<i class="st2-hj val">'+jl.valide+' validé'+(jl.valide>1?'s':'')+'</i>':'')+(jl.crame?'<i class="st2-hj cra">'+jl.crame+' cramé'+(jl.crame>1?'s':'')+'</i>':'');
    g+='<div class="st2-hr" role="row"><span class="st2-hw" role="rowheader">'+st2Jj(d)+' '+A2_MOIS[d.getMonth()]+'</span>'
      +C.cols.map(function(w,ci){return '<span role="gridcell" class="st2-hcc">'+cel(r.j[w],ri,ci)+'</span>'}).join('')
      +'<span role="gridcell" class="st2-hn"><b class="'+(r.n?st2Sgn(r.net):'')+'">'+(r.n?(mob?st2Ks(r.net):st2M(r.net,true)):'—')+'</b>'+(pills?'<span class="st2-hjs">'+pills+'</span>':'')+'</span></div>';
  });
  var tot=0;C.pied.forEach(function(o){tot+=o.net});
  g+='<div class="st2-hr st2-hp" role="row"><span class="st2-hw" role="rowheader">'+(mob?'Total':'Par jour')+'</span>'
    +C.pied.map(function(o){return '<span role="gridcell" class="st2-hpc"'+st2Tip('<div class="a2-tt-h"><b>Le '+ST2_JOURS[o.w]+'</b></div><div>'+a2Plur(o.g,'journée verte','journées vertes')+', '+a2Plur(o.p,'rouge','rouges')+(o.n-o.g-o.p?', '+(o.n-o.g-o.p)+' à l’équilibre':'')+'.</div><div class="st2-tt-v '+st2Sgn(o.net)+'">'+st2M(o.net,true)+'</div>')+' tabindex="0">'
      +'<span class="st2-hpv"><b class="st2-up">'+o.g+'</b><b class="st2-dn">'+o.p+'</b></span><small class="'+st2Sgn(o.net)+'">'+(o.n?st2Ks(o.net):'—')+'</small></span>'}).join('')
    +'<span role="gridcell" class="st2-hn st2-hnt"><b class="'+st2Sgn(tot)+'">'+(mob?st2Ks(tot):st2M(tot,true))+'</b></span></div>';
  g+='</div>';
  var leg='<div class="st2-hleg" aria-hidden="true"><span>Perte</span>'+[4,3,2,1].map(function(i){return '<i class="st2-hc p'+i+'"></i>'}).join('')+'<i class="st2-hc z"></i>'+[1,2,3,4].map(function(i){return '<i class="st2-hc g'+i+'"></i>'}).join('')+'<span>Gain</span>'
    +'<em>paliers à '+st2M(C.seuils[0])+' · '+st2M(C.seuils[1])+' · '+st2M(C.seuils[2])+'</em>'
    +'<span class="st2-hleg-j"><i class="st2-hj pay">1 payout</i><i class="st2-hj val">1 validé</i><i class="st2-hj cra">1 cramé</i></span></div>';
  var plus=nS>30?'<button type="button" class="a2-lien st2-hplus" data-carte aria-expanded="'+!!ST2.carteTout+'"><span>'+(ST2.carteTout?'Montrer les 26 dernières semaines':'Voir les '+cache+' semaines d’avant')+'</span><i class="st2-det-ch" aria-hidden="true"></i></button>':'';
  var corps='<div class="st2-carte">'+(ST2.carteTout?'':plus)+g+(ST2.carteTout?plus:'')+leg+'</div>';
  return st2SecHTML('carte',titre,rep,'',corps,'st2-carteq',{ico:'cal',ton:E.net>0.005?'pos':E.net<-0.005?'neg':'nul',sur:'Carte des séances',surVu:true});
}
function st2CarteTout(){
  ST2.carteTout=ST2.carteTout?0:1;st2Garder();
  var s=document.getElementById('st2-carte'), D=window._st2D;if(!s||!D)return;
  ST2_MODE=0;ST2_VU['st2-carte']=1;
  s.outerHTML=st2CarteSecHTML(D);
  var h=document.getElementById('st2');if(h){st2Lier(h)}
  var b=document.querySelector('#st2-carte [data-carte]');if(b)b.focus({preventScroll:true});
}
/* Les flèches dans la carte : gauche et droite d'une case à l'autre (dans l'ordre de lecture), haut et bas dans la même
   colonne (la case la plus proche), Début et Fin. */
function st2CarteTouche(e,c){
  var k=e.key;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].indexOf(k)<0)return;
  var L=[].slice.call(c.closest('.st2-hg').querySelectorAll('[data-cs]')), i=L.indexOf(c), r=+c.getAttribute('data-r'), cc=+c.getAttribute('data-c'), cible=null;
  if(k==='ArrowLeft')cible=L[i-1];else if(k==='ArrowRight')cible=L[i+1];else if(k==='Home')cible=L[0];else if(k==='End')cible=L[L.length-1];
  else{
    var bas=k==='ArrowDown', best=null, bd=1e9;
    L.forEach(function(x){var rx=+x.getAttribute('data-r'), cx=+x.getAttribute('data-c');if(bas?rx<=r:rx>=r)return;var d=Math.abs(rx-r)*100+Math.abs(cx-cc);if(d<bd){bd=d;best=x}});
    cible=best;
  }
  e.preventDefault();if(!cible)return;
  L.forEach(function(x){x.setAttribute('tabindex',x===cible?'0':'-1')});cible.focus();
}

/* ─── 8. Rubrique « Est-ce que je gagne ? » ─── */
/* ─── 8 bis. Rubrique « Est-ce que le trading me rapporte vraiment ? » : l'argent réel (outils/stats/argent.js) ───
   Les payouts reçus moins les dépenses de la comptabilité, sur la période et sa jumelle. Pas en vue Démo (un compte démo
   n'a pas d'argent) ; pour un membre qui a le swing, tout sauf les lignes du seul swing. */
function st2Arg(D){
  if(D._arg!==undefined)return D._arg;
  if(D.monde==='demo'||typeof staDonnees!=='function')return D._arg=null;
  return D._arg=staDonnees(D.data,D.B,D.auj,{f:staFiltreMode(D.data,'scalping'),trading:D.EJ.net,quoi:'séances'});
}
function st2RubArgent(D){
  var A=st2Arg(D);if(!A)return '';
  var droite='<button type="button" class="a2-btn" onclick="switchView(\'compta-global\')">Comptabilité'+a2Ico('fleche')+'</button>';
  return st2Rub(D,'argent',droite,staCorps(A,{pre:'st2'}));
}
function st2RubGain(D){
  var B=D.B;
  if(D.periodeVide||!D.J.length)return st2Rub(D,'gain','',st2VideRub(D,'Aucune journée '+B.sur,'Ta semaine reste lisible ci-dessous.')+'<div class="st2-blocs">'+st2SemaineBloc(D)+'</div>');
  var E=D.EJ, Q=st2Quart(D.J.map(function(j){return j.v})), J=D.J, best=null, pire=null;
  J.forEach(function(j){if(!best||j.v>best.v)best=j;if(!pire||j.v<pire.v)pire=j});
  var cel=st2Cel;
  var ks=st2RubKs([
    cel('','cal','Journées vertes','<b>'+E.g+'</b><small>sur '+E.n+'</small>','',st2Pct(E.taux)+' de tes journées'+(E.p?' · '+E.p+' rouge'+(E.p>1?'s':''):''),'',
      '<div class="a2-tt-h"><b>Journées vertes</b></div><div>Une journée = toutes les séances d’une date, tous comptes additionnés.</div>'),
    cel('','moy','Journée moyenne','<b class="'+st2Sgn(E.esper)+'">'+st2M(E.esper,true)+'</b>','','médiane '+st2M(Q.med,true),'',
      '<div class="a2-tt-h"><b>Journée moyenne</b></div><div>Le net divisé par le nombre de journées. La médiane, elle, ne se laisse pas tirer par une grosse journée : la moitié des journées font mieux, l’autre moitié moins bien.</div>'),
    cel('','force','Meilleure journée','<b class="'+st2Sgn(best.v)+'">'+st2M(best.v,true)+'</b>','',st2JourA(best.iso),'',
      '<div class="a2-tt-h"><b>Meilleure journée</b></div><div>'+st2M(best.v,true)+' le '+st2Jour(best.iso)+'.</div>'),
    cel('','fuite','Pire journée','<b class="'+st2Sgn(pire.v)+'">'+st2M(pire.v,true)+'</b>','',st2JourA(pire.iso),'',
      '<div class="a2-tt-h"><b>Pire journée</b></div><div>'+st2M(pire.v,true)+' le '+st2Jour(pire.iso)+'.</div>')]);
  return st2Rub(D,'gain','',ks+'<div class="st2-blocs">'+st2CourbeBloc(D)+'<div class="st2-duo">'+st2ReculBloc(D)+st2ReguBloc(D)+'</div>'+st2SemaineBloc(D)+'</div>');
}
/* 8.1 La courbe : le cumul (et ses jalons), ou les barres par journée, semaine, mois. */
function st2CourbeBloc(D){
  var B=D.B, J=D.J, S=D.S, auj=D.auj;
  var rail='<div class="a2-rail st2-pas" role="tablist" aria-label="Pas de la courbe" data-carre data-st2-rail>'+[['cumul','Cumul'],['jour','Journées'],['semaine','Semaines'],['mois','Mois']].map(function(x){
    var on=ST2.pas===x[0];return '<button type="button" role="tab" aria-selected="'+on+'"'+(on?' class="on"':'')+' onclick="st2Pas(\''+x[0]+'\')">'+x[1]+'</button>'}).join('')+'</div>';
  if(J.length<2)return st2BlocHTML({id:'st2-b-courbe',ico:'courbe',titre:'Ta courbe',droite:rail,cls:'st2-b-courbe',
    corps:'<div class="a2-vide st2-vide-c">'+st2Ico('courbe')+'<b>Il faut deux journées pour tracer une courbe</b><span>Chaque séance datée ajoute un point ; '+(D.monde==='demo'?'validations':'payouts, validations')+' et comptes cramés s’y posent en jalons.</span></div>'});
  // Le sommet et la pire descente se relisent sur les seuls points datés jusqu'à aujourd'hui.
  var pts=((S.equity&&S.equity.courbe)||[]).filter(function(p){return p.d<=auj});
  var Q=D._eq=st2Equity(pts), dd=Q.dd, fin=pts.length?pts[pts.length-1].v:0, p;
  var enCours=!B.a||B.a>=auj;
  if(Q.sommet>0&&fin<Q.sommet-0.005)p='Ton sommet : <b class="st2-up">'+st2M(Q.sommet,true)+'</b> le '+st2Jour(Q.sommetD)+' ; '+(enCours?'tu es aujourd’hui à ':'tu finis la période à ')+st2M(fin,true)+', soit '+st2M(Q.sommet-fin)+' dessous.';
  else if(Q.sommet>0)p='<b>Tu es à ton sommet</b> : <b class="st2-up">'+st2M(fin,true)+'</b>.';
  else p='Le cumul n’a pas encore dépassé zéro '+B.sur+'.';
  // En barres, la phrase dit comment lire le graphique : elle passe dans la bulle du titre (la forme simplifiée).
  var px='';
  if(ST2.pas!=='cumul'){px=ST2.pas==='jour'?'Chaque barre est une journée, tous comptes additionnés : '+st2VertesTxt(D.EJ)+'.':ST2.pas==='semaine'?'Chaque barre est une semaine, du lundi au dimanche.':'Chaque barre est un mois.';p=''}
  var corps=ST2.pas==='cumul'?st2CumulHTML(D,pts):st2BarresHTML(D,ST2.pas);
  return st2BlocHTML({id:'st2-b-courbe',ico:'courbe',titre:'Ta courbe',droite:rail,lec:p,lecX:px,corps:corps,cls:'st2-b-courbe'});
}
function st2VertesTxt(E){return a2Plur(E.g,'verte','vertes')+', '+a2Plur(E.p,'rouge','rouges')}
/* Le sommet, la pire descente et les journées sous le sommet d'une suite de cumuls (comme statsCalc). */
function st2Equity(pts){
  var pic=0, picD=pts.length?pts[0].d:'', ouvert=null, pire={mt:0}, sous=0;
  pts.forEach(function(q){
    if(q.v>=pic){pic=q.v;picD=q.d;if(ouvert){ouvert.fin=q.d;if(ouvert.mt>pire.mt)pire=ouvert;ouvert=null}}
    else{sous++;var b=pic-q.v;if(!ouvert)ouvert={mt:b,de:picD,bas:q.d,fin:'',pic:pic};else if(b>ouvert.mt){ouvert.mt=b;ouvert.bas=q.d}}
  });
  if(ouvert&&ouvert.mt>pire.mt)pire=ouvert;
  var der=pts.length?pts[pts.length-1].d:'';
  var jours=function(a,b){return a&&b?Math.max(0,Math.round(st2Num(b)-st2Num(a))):0};
  return {sommet:pic,sommetD:picD,sousLeHaut:sous,fin:pts.length?pts[pts.length-1].v:0,
    dd:pire.mt>0?{mt:pire.mt,de:pire.de,bas:pire.bas,fin:pire.fin,resorbe:!!pire.fin,picVal:pire.pic,jours:typeof ecartJours==='function'?ecartJours(pire.de,pire.fin||der):jours(pire.de,pire.fin||der)}:null};
}
/* Des graduations rondes entre deux valeurs (la gouttière des montants des graphiques). */
function st2Grad(mn,mx,n){
  var e=(mx-mn)||1, brut=e/(n||4), p=Math.pow(10,Math.floor(Math.log10(brut))), q=brut/p;
  var pas=(q<=1?1:q<=2?2:q<=2.5?2.5:q<=5?5:10)*p, l=[];
  for(var v=Math.ceil(mn/pas-1e-9)*pas;v<=mx+1e-9;v+=pas)l.push(Math.round(v*100)/100);
  return l;
}
/* La gouttière et la grille : un montant court par graduation, le zéro plus net. */
function st2GrilleHTML(ticks,Y,H,W){
  var gy='', gl='';
  ticks.forEach(function(v){var y=Y(v);if(y<-1||y>H+1)return;
    gy+='<span'+(Math.abs(v)<1e-9?' class="z"':'')+' style="top:'+(y/H*100).toFixed(2)+'%">'+st2Yk(v)+'</span>';
    if(Math.abs(v)>1e-9)gl+='<line class="st2-co-gl" x1="0" x2="'+W+'" y1="'+y.toFixed(1)+'" y2="'+y.toFixed(1)+'" vector-effect="non-scaling-stroke"/>'});
  return {gy:'<div class="st2-co-gy" aria-hidden="true">'+gy+'</div>',gl:gl};
}
function st2CumulHTML(D,pts){
  var B=D.B, S=D.S, W=1000, H=300;
  if(!pts.length)return '';
  var de=B.de||st2Dec(pts[0].d,0), a=B.a||pts[pts.length-1].d;
  var x0=st2Num(de)-1, x1=Math.max(st2Num(a),x0+1);
  var P=[{d:st2Dec(de,-1),v:0}].concat(pts);
  // Le fantôme : la période d'avant, ramenée à la même position relative.
  var G=null;
  if(B.prec&&D.S0&&D.S0.equity){
    var gp=(D.S0.equity.courbe||[]).filter(function(q){return q.d>=B.prec.de&&q.d<=B.prec.a});
    if(gp.length){var g0=st2Num(B.prec.de)-1, g1=Math.max(st2Num(B.prec.a),g0+1);
      G=[{r:0,v:0,d:st2Dec(B.prec.de,-1)}].concat(gp.map(function(q){return {r:(st2Num(q.d)-g0)/(g1-g0),v:q.v,d:q.d}}))}
  }
  var vals=P.map(function(q){return q.v}).concat(G?G.map(function(q){return q.v}):[]).concat([0]);
  var mn=Math.min.apply(null,vals), mx=Math.max.apply(null,vals), pad=(mx-mn||1)*.1;mn-=pad;mx+=pad;
  var X=function(d){return (st2Num(d)-x0)/(x1-x0)*W}, Y=function(v){return H-(v-mn)/(mx-mn)*H};
  var y0=Y(0);
  var line=P.map(function(q,i){return (i?'L':'M')+X(q.d).toFixed(1)+' '+Y(q.v).toFixed(1)}).join(' ');
  var dec=jdDecoupeSigne(P.map(function(q){return [X(q.d),q.v]}),y0,-20,H+20,5);
  var U='st2k'+(window.ST2_UID=(window.ST2_UID||0)+1);
  // Le plus gros recul : du plus haut courant au creux qui le suit — un filet gris plein au niveau du sommet, puis un
  // trait rouge plein qui descend jusqu'au creux (une cote, sans pointillés ni aplat).
  var creux='', haut=P[0].v, run=null, runs=[];
  P.forEach(function(q,i){
    if(q.v>=haut-0.005){if(run){run.pts.push(q);runs.push(run);run=null}haut=Math.max(haut,q.v)}
    else{if(!run)run={h:haut,pts:[P[i-1]]};run.pts.push(q)}
  });
  if(run)runs.push(run);
  var dd=D._eq&&D._eq.dd;
  runs.forEach(function(r){
    var bas=dd&&r.pts.filter(function(q){return q.d===dd.bas})[0];if(!bas)return;
    var xa=X(r.pts[0].d), xb=X(bas.d), ya=Y(r.h), yb=Y(bas.v);
    if(xb-xa>1&&yb-ya>1)creux+='<path class="st2-co-rec-h" d="M'+xa.toFixed(1)+' '+ya.toFixed(1)+' H'+xb.toFixed(1)+'" vector-effect="non-scaling-stroke"/>'
      +'<path class="st2-co-rec" d="M'+xb.toFixed(1)+' '+ya.toFixed(1)+' V'+yb.toFixed(1)+'" vector-effect="non-scaling-stroke"/>';
  });
  var ghost='';
  if(G)ghost='<path class="st2-co-gh" d="'+G.map(function(q,i){return (i?'L':'M')+(q.r*W).toFixed(1)+' '+Y(q.v).toFixed(1)}).join(' ')+'" vector-effect="non-scaling-stroke"/>';
  var gr=st2GrilleHTML(st2Grad(mn,mx,st2Mobile()?3:4),Y,H,W);
  var svg='<svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" aria-hidden="true" data-carre>'
    +'<defs><clipPath id="'+U+'h">'+dec.g+'</clipPath><clipPath id="'+U+'b">'+dec.p+'</clipPath></defs>'
    +gr.gl+'<line x1="0" x2="'+W+'" y1="'+y0.toFixed(1)+'" y2="'+y0.toFixed(1)+'" class="st2-co-0" vector-effect="non-scaling-stroke"/>'
    +creux+ghost
    +(dec.g?'<path d="'+line+'" class="st2-co-l hausse" clip-path="url(#'+U+'h)" vector-effect="non-scaling-stroke" pathLength="1"/>':'')
    +(dec.p?'<path d="'+line+'" class="st2-co-l baisse" clip-path="url(#'+U+'b)" vector-effect="non-scaling-stroke" pathLength="1"/>':'')
    +'</svg>';
  // Les étiquettes en HTML : rien ne se déforme.
  var pc=function(v){return (v/W*100).toFixed(2)+'%'}, pcy=function(v){return (v/H*100).toFixed(2)+'%'};
  var lab='';
  var Q=D._eq;
  if(Q&&Q.sommet>0&&Q.sommetD){var xs=X(Q.sommetD);lab+='<span class="st2-co-som'+(xs>W*.85?' fin':xs<W*.15?' deb':'')+'" style="left:'+pc(xs)+';top:'+pcy(Y(Q.sommet))+'">Sommet '+st2M(Q.sommet)+'</span>'}
  if(dd&&dd.bas){var xb=X(dd.bas), yb=(Y(dd.picVal!=null?dd.picVal:0)+Y((dd.picVal||0)-dd.mt))/2;lab+='<span class="st2-co-acc'+(xb>W*.88?' fin':xb<W*.08?' deb':'')+'" style="left:'+pc(xb)+';top:'+pcy(yb)+'">'+st2M(-dd.mt)+'</span>'}
  // Plus de point qui respire au bout de la courbe (la Bourse d'Apple : un trait plein, sans point au bout).
  // Les points du viseur
  var nJ={};D.J.forEach(function(j){nJ[j.iso]=j});
  var vis=pts.map(function(q){
    var r=(st2Num(q.d)-x0)/(x1-x0), gv=null;
    if(G){for(var i=0;i<G.length;i++){if(G[i].r<=r+1e-9)gv=G[i].v;else break}}
    var j=nJ[q.d];
    return {x:r,y:Y(q.v)/H,d:q.d,cum:q.v,v:j?j.v:0,n:j?j.n:0,g:gv};
  });
  window._st2Vis={pts:vis,prec:B.prec?B.prec.lib:''};
  // La piste des jalons : les jalons trop proches à l'écran (moins de 28 px) se réunissent
  // en une seule pastille « ×N » ; sa bulle les liste, une seule étape de tabulation par groupe.
  var mil=S.milJour||{}, jal='', TY=[['payout','$','Payout'],['valide','✓','Validé'],['crame','✕','Cramé']];
  var noms=function(l){return l.map(function(n){return a2E(st2Nom(D.data,n))}).join(', ')};
  var grp=[];
  Object.keys(mil).filter(function(iso){return iso<=D.auj&&(!B.de||(iso>=B.de&&iso<=B.a))}).sort().forEach(function(iso){
    var m=mil[iso], types=TY.filter(function(t){return m[t[0]]&&m[t[0]].length});
    if(!types.length)return;
    grp.push({x:X(iso)/W*100,n:st2Sum(types,function(t){return m[t[0]].length}),j:[{iso:iso,m:m,types:types}]});
  });
  // Une pastille « ×NN » fait près de 34 px : on les regroupe en dessous de cet écart, une fois
  // ramenées dans le cadre (la dernière ne chevauche plus sa voisine contre le bord).
  var pw=Math.max(200,st2Larg()-(st2Mobile()?28:48)-(st2Mobile()?54:76)-32), ecart=36/pw*100, bord=17/pw*100;
  grp.forEach(function(g){g.x=Math.max(bord,Math.min(100-bord,g.x))});
  for(var gi=1;gi<grp.length;gi++){
    if(grp[gi].x-grp[gi-1].x<ecart){
      var a1=grp[gi-1], b1=grp[gi];
      a1.x=(a1.x*a1.j.length+b1.x*b1.j.length)/(a1.j.length+b1.j.length);a1.n+=b1.n;a1.j=a1.j.concat(b1.j);
      grp.splice(gi,1);gi=Math.max(0,gi-2);
    }
  }
  grp.forEach(function(g){
    var ty={};g.j.forEach(function(e){e.types.forEach(function(t){ty[t[0]]=t})});
    var tl=Object.keys(ty), t0=ty[tl[0]], cl=tl.length>1?'mix':tl[0];
    var lignes=g.j.slice(0,8).map(function(e){return '<div><b>'+st2JourCourt(e.iso)+'</b> · '+e.types.map(function(t){return t[2]+(e.m[t[0]].length>1?'s':'')+' : '+noms(e.m[t[0]])}).join(' · ')+'</div>'}).join('');
    var tip='<div class="a2-tt-h"><b>'+(g.j.length>1?a2Plur(g.n,'jalon')+' · du '+st2JourCourt(g.j[0].iso)+' au '+st2JourCourt(g.j[g.j.length-1].iso):st2Jour(g.j[0].iso))+'</b></div>'+lignes
      +(g.j.length>8?'<em>et '+a2Plur(g.j.length-8,'autre journée','autres journées')+'</em>':'');
    var x=Math.max(bord,Math.min(100-bord,g.x));
    jal+='<span class="st2-jal '+cl+'" style="left:'+x.toFixed(2)+'%;--q:'+grp.indexOf(g)+'"'+st2Tip(tip)+' tabindex="0" aria-label="'+a2E(a2Plur(g.n,'jalon'))+'">'+(g.n>1?'×'+g.n:t0[1])+'</span>';
  });
  var aria='P&L cumulé de '+a2Plur(D.J.length,'journée')+', net '+st2M(D.EJ.net,true)+(Q&&Q.sommet>0?', sommet '+st2M(Q.sommet,true):'');
  var leg='<div class="st2-co-leg" aria-hidden="true"><span class="l '+st2Sens(D.EJ.net)+'"><i></i>'+st2Cap(B.code==='tout'?'toute ton histoire':B.lib)+'</span>'
    +(G?'<span class="g"><i></i>'+st2Cap(B.prec.lib)+' ('+st2M(G[G.length-1].v,true)+')</span>':'')
    +(dd?'<span class="r"><i></i>Pire descente</span>':'')
    +(jal?'<span class="j"><i></i>'+(D.monde==='demo'?'Validations et comptes cramés':'Payouts, validations et comptes cramés')+'</span>':'')+'</div>';
  return '<div class="st2-co-gr" data-carre tabindex="0" role="img" aria-label="'+a2E(aria)+'">'+gr.gy
    +'<div class="st2-co-z">'+svg+'<div class="st2-co-lab">'+lab+'</div><div class="st2-vis" aria-hidden="true"><i class="l"></i><i class="p"></i></div></div></div>'
    +(jal?'<div class="st2-jals" data-carre>'+jal+'</div>':'')
    +'<div class="st2-ax">'+st2AxeDates(st2Dec(de,-1),a,de)+'</div>'+leg;
}
/* Les dates de l'axe. Le premier repère porte la date du début (le zéro est posé un pas avant) ;
   l'année s'ajoute quand l'axe chevauche deux années. */
function st2AxeDates(de,a,ancre){
  var n0=st2Num(de), n1=Math.max(st2Num(a),n0+1), N=st2Mobile()?3:5, out='', an=String(ancre||de).slice(0,4)!==String(a).slice(0,4);
  for(var i=0;i<N;i++){var d=i===0&&ancre?ancre:st2Dec(de,Math.round((n1-n0)*i/(N-1)));out+='<span>'+(an?st2Jour(d):st2JourCourt(d))+'</span>'}
  return out;
}
function st2BarresHTML(D,pas){
  var J=D.J, pan={}, ordre=[];
  J.forEach(function(j){
    var k=pas==='semaine'?(typeof semaineDe==='function'?semaineDe(j.iso):j.iso):pas==='mois'?j.iso.slice(0,7):j.iso;
    if(!pan[k]){pan[k]={k:k,v:0,n:0,c:0,t:0};ordre.push(k)}
    var o=pan[k];o.v+=j.v;o.n++;o.c=Math.max(o.c,j.n);o.t+=j.t;
  });
  var L=ordre.sort().map(function(k){return pan[k]}), W=1000, H=300;
  var hi=Math.max.apply(null,L.map(function(x){return Math.max(0,x.v)}).concat([0])), lo=Math.min.apply(null,L.map(function(x){return Math.min(0,x.v)}).concat([0]));
  if(hi-lo===0)hi=1;
  var pad=(hi-lo)*.08, mx=hi+(hi>0?pad:0), mn=lo-(lo<0?pad:0);
  var Y=function(v){return H-(v-mn)/(mx-mn)*H}, y0=Y(0), n=L.length, bw=W/n, w=Math.max(1.5,Math.min(bw*.62,56));
  var lib=function(x){return pas==='semaine'?(typeof libSemaine==='function'?libSemaine(x.k):'Semaine du '+st2JourCourt(x.k)):pas==='mois'?st2Cap(A2_MOIS_L[+x.k.slice(5,7)-1])+' '+x.k.slice(0,4):st2Jour(x.k)};
  var bars=L.map(function(x,i){
    var hh=Math.max(2,Math.abs(Y(x.v)-y0)), y=x.v>=0?y0-hh:y0, cx=i*bw+(bw-w)/2;
    var tip=st2Tip('<div class="a2-tt-h"><b class="'+st2Sgn(x.v)+'">'+st2M(x.v,true)+'</b></div><div>'+lib(x)+'</div><em>'+(pas==='jour'?a2Plur(x.c,'compte'):a2Plur(x.n,'journée'))+(x.t?' · '+a2Plur(x.t,'trade'):'')+'</em>');
    return '<rect class="'+(x.v>0?'p':x.v<0?'n':'z')+'" x="'+cx.toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+w.toFixed(1)+'" height="'+hh.toFixed(1)+'" rx="2.5" style="--d:'+Math.min(600,i*12)+'ms"'+tip+' tabindex="0"'
      +(pas==='jour'?' role="button" data-kal="'+x.k+'"':'')+' aria-label="'+a2E(lib(x)+', '+st2M(x.v,true))+'" vector-effect="non-scaling-stroke"/>';
  }).join('');
  var best=L.reduce(function(b,x){return !b||x.v>b.v?x:b},null);
  var aria='P&L par '+(pas==='jour'?'journée':pas)+(best?', meilleur '+lib(best)+', '+st2M(best.v,true):'');
  var ax='', N=Math.min(st2Mobile()?3:6,n);
  for(var i=0;i<N;i++){var x=L[Math.round((n-1)*i/Math.max(1,N-1))];ax+='<span>'+(pas==='mois'?A2_MOIS[+x.k.slice(5,7)-1]+' '+x.k.slice(2,4):st2JourCourt(x.k))+'</span>'}
  var gr=st2GrilleHTML(st2Grad(mn,mx,st2Mobile()?3:4),Y,H,W);
  return '<div class="st2-co-gr st2-co-bars" data-carre role="img" aria-label="'+a2E(aria)+'">'+gr.gy+'<div class="st2-co-z"><svg class="st2-bars" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" data-carre>'
    +gr.gl+'<line x1="0" x2="'+W+'" y1="'+y0.toFixed(1)+'" y2="'+y0.toFixed(1)+'" class="st2-co-0" vector-effect="non-scaling-stroke"/>'+bars+'</svg></div></div>'
    +'<div class="st2-ax">'+ax+'</div>';
}
/* Le viseur de la courbe : la journée la plus proche, son cumul, et la période d'avant au même moment. */
function st2Viseurs(h){
  var g=h.querySelector('.st2-co-gr:not(.st2-co-bars)');if(!g||!window._st2Vis||g._st2v)return;
  var V=window._st2Vis, P=V.pts;if(!P.length)return;
  g._st2v=1;
  var vis=g.querySelector('.st2-vis'), l=vis.querySelector('.l'), pt=vis.querySelector('.p'), cur=-1;
  var tip=function(){return document.getElementById('st2-tt')};
  var zone=g.querySelector('.st2-co-z')||g;
  var montre=function(i,cx,cy){
    if(i<0||i>=P.length)return;cur=i;var q=P[i], r=zone.getBoundingClientRect();
    vis.classList.add('on');l.style.left=(q.x*100)+'%';pt.style.left=(q.x*100)+'%';pt.style.top=(q.y*100)+'%';pt.className='p '+st2Sens(q.cum);
    var t=tip();if(!t)return;
    t.innerHTML='<div class="a2-tt-h"><b>'+st2Jour(q.d)+'</b></div><div>Cumul <b class="'+st2Sgn(q.cum)+'">'+st2M(q.cum,true)+'</b></div>'
      +'<div>Ce jour '+st2M(q.v,true)+(q.n?' ('+a2Plur(q.n,'compte')+')':'')+'</div>'+(q.g!=null?'<em>'+st2Cap(V.prec)+' au même moment : '+st2M(q.g,true)+'</em>':'');
    t.classList.add('on');
    var tr=t.getBoundingClientRect(), x=(cx!=null?cx:r.left+q.x*r.width)+14, y=(cy!=null?cy:r.top+q.y*r.height)-tr.height-12;
    if(x+tr.width>innerWidth-8)x=x-tr.width-28;if(y<8)y=(cy!=null?cy:r.top+q.y*r.height)+18;
    t.style.transform='translate('+Math.max(8,x)+'px,'+y+'px)';
  };
  var proche=function(cx){var r=zone.getBoundingClientRect(), f=(cx-r.left)/r.width, b=0, bd=9;
    P.forEach(function(q,i){var d=Math.abs(q.x-f);if(d<bd){bd=d;b=i}});return b};
  var cache=function(){vis.classList.remove('on');var t=tip();if(t)t.classList.remove('on');cur=-1};
  g.addEventListener('pointermove',function(e){montre(proche(e.clientX),e.clientX,e.clientY)});
  g.addEventListener('pointerdown',function(e){montre(proche(e.clientX),e.clientX,e.clientY)});
  g.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse')cache()});
  g.addEventListener('blur',cache);
  g.addEventListener('keydown',function(e){
    if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;e.preventDefault();
    var i=cur<0?P.length-1:cur+(e.key==='ArrowRight'?1:-1);montre(Math.max(0,Math.min(P.length-1,i)));
  });
  g.addEventListener('focus',function(){montre(cur<0?P.length-1:cur)});
}
/* 8.2 Le plus gros recul : du sommet au creux, le temps pour le rattraper, la courbe « sous l'eau ». */
function st2ReculBloc(D){
  var R=st2Recul(D), P=R.pire, B=D.B, J=D.J, net=D.EJ.net;
  var lec, lecX='', corps='';
  if(!P)lec='<b>Aucun recul</b> '+B.sur+' : chaque journée a fini au plus haut du cumul.';
  else{
    // En vue : le recul et où il en est ; d'où à où, et la descente, dans la bulle du titre.
    var de=P.deI<0?'du début de la période':'du '+st2JourA(P.de);
    lec='<b class="st2-dn">'+st2M(-P.mt)+'</b> · '
      +(P.finI>=0?'<b>Rattrapé en '+a2Plur(P.remontee,'journée')+'</b>.':'<b>Pas encore rattrapé</b> : il reste <b class="st2-dn">'+st2M(P.manque)+'</b> à reprendre.');
    lecX=st2Cap(de)+' au '+st2JourA(P.bas)+' : '+a2Plur(Math.max(1,P.descente),'journée')+' de descente'+(P.finI>=0?', revenu au sommet le '+st2JourA(P.fin):'')+'.';
  }
  // La courbe sous l'eau : chaque journée, l'écart du cumul à son plus haut (des barres qui descendent).
  var mn=Math.min.apply(null,R.uw.map(function(x){return x.v}).concat([-1e-9]));
  if(R.uw.length>=2){
    var n=R.uw.length, bars=R.uw.map(function(x,i){
      var h=x.v<-0.005?Math.max(3,x.v/mn*100):0, pire=P&&x.iso===P.bas;
      return '<i class="'+(h?'b':'o')+(pire?' pire':'')+'" style="--h:'+h.toFixed(1)+'%"'+(h?st2Tip('<div class="a2-tt-h"><b class="st2-dn">'+st2M(x.v)+'</b></div><div>'+st2Jour(x.iso)+'</div><em>sous le plus haut du cumul</em>')+' tabindex="0" aria-label="'+a2E(st2Jour(x.iso)+', '+st2M(x.v)+' sous le plus haut')+'"':'')+'></i>'}).join('');
    var jd=String(R.uw[0].iso).slice(0,4)!==String(R.uw[n-1].iso).slice(0,4)?st2Jour:st2JourCourt;
    corps='<div class="st2-uw" role="img" aria-label="'+a2E('Sous le plus haut : '+a2Plur(R.sous,'journée')+' sur '+n)+'" data-carre><div class="st2-uw-b'+(n>60?' dense':'')+'">'+bars+'</div>'
      +'<div class="st2-uw-ax" aria-hidden="true"><span>'+jd(R.uw[0].iso)+'</span><em>'+(P?'creux '+st2M(-P.mt):'au plus haut')+'</em><span>'+jd(R.uw[n-1].iso)+'</span></div></div>';
  }
  var det='';
  if(P){
    var fac=P.mt>0&&net>0?st2X(net/P.mt):'—';
    det='<dl class="st2-mini">'
      +'<div><dt>Sommet avant le recul</dt><dd>'+st2M(P.pic,true)+'</dd><span>'+(P.deI<0?'le départ de la période':st2JourA(P.de))+'</span></div>'
      +'<div><dt>Creux</dt><dd class="st2-dn">'+st2M(P.pic-P.mt,true)+'</dd><span>'+st2JourA(P.bas)+'</span></div>'
      +'<div><dt>Temps pour le rattraper</dt><dd>'+(P.finI>=0?a2Plur(P.remontee,'journée'):'pas encore')+'</dd><span>'+(P.finI>=0?'du creux au retour au sommet':'il reste '+st2M(P.manque))+'</span></div>'
      +'<div><dt>Journées sous le sommet</dt><dd>'+R.sous+'</dd><span>sur '+a2Plur(J.length,'journée')+'</span></div>'
      +'<div><dt>Facteur de récupération</dt><dd>'+fac+'</dd><span>net / plus gros recul</span></div>'
      +'</dl>';
  }
  det+='<em class="st2-note">Tous comptes additionnés : le drawdown qui compte pour une prop firm se lit compte par compte, sur le tableau de bord.</em>';
  return st2BlocHTML({id:'st2-b-recul',ico:'recul',titre:'Ton plus gros recul',lec:lec,lecX:lecX,corps:corps,det:det,ech:st2EchHTML(J.length,'journée')});
}
/* 8.3 La régularité : où tombe une journée ordinaire (quartiles), et ce que pèsent les plus grosses. Les séries. */
function st2ReguBloc(D){
  var J=D.J, E=D.EJ, n=J.length, min=ST2_SEUIL.journee[0];
  if(n<min)return st2BlocHTML({id:'st2-b-regu',ico:'regu',titre:'Ta régularité',lec:'Trop peu de journées pour juger ta régularité ('+n+') : il en faut '+min+'.'});
  var Q=st2Quart(J.map(function(j){return j.v}));
  var lec='Une journée sur deux finit entre <b class="'+st2Sgn(Q.q1)+'">'+st2M(Q.q1,true)+'</b> et <b class="'+st2Sgn(Q.q3)+'">'+st2M(Q.q3,true)+'</b> ; ta journée médiane : <b class="'+st2Sgn(Q.med)+'">'+st2M(Q.med,true)+'</b>.';
  // La bande des journées : chaque journée un point sur l'axe des montants, la moitié centrale en cadre, la médiane.
  var lo=Math.min(Q.min,0), hi=Math.max(Q.max,0), sp=(hi-lo)||1, X=function(v){return ((v-lo)/sp*100).toFixed(2)};
  var pts=J.map(function(j,i){var y=18+((i*37)%5)*13;return '<i class="'+(j.v>0.005?'g':j.v<-0.005?'p':'z')+'" style="left:'+X(j.v)+'%;top:'+y+'%"></i>'}).join('');
  var bande='<div class="st2-rg" role="img" aria-label="'+a2E('Tes '+n+' journées : la moitié entre '+st2M(Q.q1,true)+' et '+st2M(Q.q3,true)+', médiane '+st2M(Q.med,true))+'" data-carre>'
    +'<div class="st2-rg-z"><i class="st2-rg-q" style="left:'+X(Q.q1)+'%;width:'+(X(Q.q3)-X(Q.q1)).toFixed(2)+'%"></i><i class="st2-rg-0" style="left:'+X(0)+'%"></i><i class="st2-rg-m" style="left:'+X(Q.med)+'%"></i>'+pts+'</div>'
    +'<div class="st2-rg-ax" aria-hidden="true"><span>'+st2Ks(Q.min)+'</span><span>'+st2Ks(Q.max)+'</span></div></div>';
  // Ce que pèsent les grosses journées ; les séries.
  var dep='';
  if(E.top1!=null&&E.g>=2){
    var t1=E.top1, t3=E.top3;
    dep='<p class="st2-mini-p">Ta meilleure journée pèse <b class="'+(t1>=50?'st2-dn':t1>=30?'st2-eq':'st2-up')+'">'+st2Pct(t1)+'</b> de tes gains'+(E.g>=4?', tes 3 meilleures '+st2Pct(t3):'')+' : '
      +(t3>=65&&E.g>=4?'ton résultat tient à quelques grosses journées.':t1>=50?'une seule journée fait plus de la moitié de tes gains.':'tes gains sont bien répartis.')+'</p>';
  }
  var der=J.slice(-30), sc=E.serieCours;
  var serie=sc>0?a2Plur(sc,'verte','vertes')+' d’affilée':sc<0?a2Plur(-sc,'rouge','rouges')+' d’affilée':'série neutre';
  var ser='<div class="st2-se"><div class="st2-se-t"><b>Séries</b><span>plus longue : <b class="st2-up">'+E.serieG+' verte'+(E.serieG>1?'s':'')+'</b> · <b class="st2-dn">'+E.serieP+' rouge'+(E.serieP>1?'s':'')+'</b> · en cours : '+serie+'</span></div>'
    +'<span class="st2-k-pips" aria-hidden="true">'+der.map(function(j){return '<i class="'+(j.v>0.005?'g':j.v<-0.005?'p':'z')+'"></i>'}).join('')+'</span></div>';
  // (ce que pèsent les grosses journées : en tête du détail — la forme simplifiée)
  var det=dep+'<dl class="st2-mini">'
    +'<div><dt>Moyenne</dt><dd class="'+st2Sgn(Q.moy)+'">'+st2M(Q.moy,true)+'</dd><span>par journée</span></div>'
    +'<div><dt>Médiane</dt><dd class="'+st2Sgn(Q.med)+'">'+st2M(Q.med,true)+'</dd><span>la journée du milieu</span></div>'
    +'<div><dt>Écart-type</dt><dd>'+st2M(Q.sd)+'</dd><span>l’amplitude d’une journée à l’autre</span></div>'
    +'<div><dt>Quart du bas · du haut</dt><dd>'+st2M(Q.q1,true)+' · '+st2M(Q.q3,true)+'</dd><span>la moitié des journées entre les deux</span></div>'
    +(E.n80!=null?'<div><dt>80\u00a0% des gains</dt><dd>'+a2Plur(E.n80,'journée')+'</dd><span>sur '+a2Plur(E.g,'verte','vertes')+'</span></div>':'')
    +'</dl>';
  return st2BlocHTML({id:'st2-b-regu',ico:'regu',titre:'Ta régularité',lec:lec,corps:bande+ser,det:det,ech:st2EchHTML(n,'journée')});
}

/* 8.4 Le rapport de la semaine (indépendant de la période) */
function st2SemCalc(data,dec,Tall){
  var L=rapLundi(dec), jours=[], par={};
  for(var i=0;i<7;i++){var d=new Date(L);d.setDate(L.getDate()+i);var j={iso:rapIso(d),w:i,v:0,s:0,n:0,t:0,g:0,cpt:{}};jours.push(j);par[j.iso]=j}
  var de=jours[0].iso, a=jours[6].iso, A=data.accounts||{};
  Object.keys(A).forEach(function(k){var acc=A[k];if(!acc)return;['challenge','funded'].forEach(function(ph){
    ((acc[ph]&&acc[ph].days)||[]).forEach(function(x){if(x&&x.sw&&typeof x.sw==='object')return;var j=par[String(x.date||'').slice(0,10)];if(!j)return;j.v+=parseFloat(x.pl)||0;j.s++;j.cpt[k]=1});
  })});
  var T=(Tall||[]).filter(function(t){return t.date>=de&&t.date<=a});
  T.forEach(function(t){var j=par[t.date];if(j){j.t++;if(t.net>0)j.g++}});
  jours.forEach(function(j){j.n=Object.keys(j.cpt).length});
  var act=jours.filter(function(j){return j.s||j.t}), best=null, pire=null;
  act.forEach(function(j){if(!best||j.v>best.v)best=j;if(!pire||j.v<pire.v)pire=j});
  var b={};T.forEach(function(t){var k=Math.floor(t.pSec/900)*900, o=b[k]=b[k]||{k:k,net:0,n:0,g:0};o.net+=t.net;o.n++;if(t.net>0)o.g++});
  var tr=null;Object.keys(b).forEach(function(k){var o=b[k];if(o.net>0&&(!tr||o.net>tr.net))tr=o});
  var g=T.filter(function(t){return t.net>0}).length;
  return {de:de,a:a,jours:jours,pnl:st2Sum(jours,function(j){return j.v}),act:act.length,best:best,pire:pire,tranche:tr,
    trades:T.length,gagnes:g,taux:T.length?g/T.length*100:null};
}
function st2Sem(d){
  rapSem=Math.min(0,rapSem+d);
  st2BlocMaj('st2-semaine',st2SemaineBloc);
  var b=document.querySelector('#st2-semaine [aria-label="Semaine '+(d<0?'précédente':'suivante')+'"]');
  if(b&&!b.disabled)b.focus();else{b=document.querySelector('#st2-semaine [aria-label="Semaine précédente"]');if(b)b.focus()}
}
function st2SemaineBloc(D){
  var data=D.data, auj=D.auj, mob=st2Mobile();
  // La largeur d'une case : sous 90 px, le net s'écrit en court (+$1.2k).
  var lw=st2Larg()-(mob?28:52)-(mob?24:34), se7=innerWidth>1180?(lw-18)*1.3/2.3:lw, etroit=mob||(se7-20-36)/7<90;
  var R=st2SemCalc(data,rapSem,D.Tall), P=st2SemCalc(data,rapSem-1,D.Tall), vide=!R.act;
  var d0=new Date(R.de+'T12:00:00'), d1=new Date(R.a+'T12:00:00');
  var per='Du lundi '+d0.getDate()+(d0.getMonth()!==d1.getMonth()?' '+A2_MOIS_L[d0.getMonth()]+(d0.getFullYear()!==d1.getFullYear()?' '+d0.getFullYear():''):'')
    +' au dimanche '+d1.getDate()+' '+A2_MOIS_L[d1.getMonth()]+(d1.getFullYear()!==+auj.slice(0,4)?' '+d1.getFullYear():'');
  var droite='<div class="st2-se-nav"><button type="button" class="a2-btn st2-rond" aria-label="Semaine précédente" onclick="st2Sem(-1)">‹</button>'
    +'<button type="button" class="a2-btn st2-rond" aria-label="Semaine suivante" onclick="st2Sem(1)"'+(rapSem>=0?' disabled':'')+'>›</button></div>'
    +(rapSem<0?'<button type="button" class="a2-lien st2-lien" onclick="st2Sem('+(-rapSem)+')">Cette semaine</button>':'')
    // (en démo, rien ne se partage dans la Communauté : le rapport n'a pas de « Partager »)
    +(D.monde==='demo'?'':vide?'<span class="st2-part-w" data-tip="Rien à partager pour cette semaine"><button type="button" class="a2-btn st2-part" aria-label="Partager dans la Communauté" disabled>'+st2Ico('partage')+'<span>Partager</span></button></span>'
      :'<button type="button" class="a2-btn st2-part" aria-label="Partager dans la Communauté" data-tip="Partager le rapport dans la Communauté" onclick="rapPartager()">'+st2Ico('partage')+'<span>Partager</span></button>');
  // La bande des 7 jours : le même graphique divergent que l'horloge (zéro net, graduations).
  var cols=[], labs='';
  R.jours.forEach(function(j,i){
    var rien=!j.s&&!j.t, fut=j.iso>auj, dd=new Date(j.iso+'T12:00:00'), jl=ST2_JOURS[dd.getDay()];
    var tip='<div class="a2-tt-h"><b class="'+st2Sgn(j.v)+'">'+(rien?'Rien':st2M(j.v,true))+'</b></div><div>'+st2Cap(jl)+' '+st2Jour(j.iso)+'</div><em>'
      +(rien?(fut?'À venir':'Aucune séance'):a2Plur(j.n,'compte')+(j.t?' · '+a2Plur(j.t,'trade')+' · '+Math.round(j.g/j.t*100)+'\u00a0% gagnés':' · pas de relevé'))+'</em>';
    var cl=(j.iso===auj?'auj':'')+(i>=5&&rien?' we':'');
    cols.push({v:j.v,n:rien?0:1,cls:cl.trim(),tip:tip,aria:st2Cap(jl)+' '+st2Jour(j.iso)+(rien?', rien':', '+st2M(j.v,true)),attrs:fut?'':' role="button" data-kal="'+j.iso+'"'});
    labs+='<div class="st2-jw'+(j.iso===auj?' auj':'')+(rien?' rien':'')+'"><span class="st2-jw-l">'+st2Cap(jl.slice(0,3))+'<i> '+dd.getDate()+'</i></span>'
      +'<b class="'+(rien?'':st2Sgn(j.v))+'">'+(rien?'—':(etroit?st2Ks(j.v):st2M(j.v,true)))+'</b></div>';
  });
  var cases=st2DivHTML(cols,{aria:'P&L des 7 jours de la semaine',cls:'st2-se-gr',pas:40})+'<div class="st2-dg-x st2-jws">'+labs+'</div>';
  var corps='<div class="st2-se-c'+(vide?' vide':'')+'"><div class="st2-se7">'+cases+'</div>', lec;
  var lecSr='';
  if(vide){corps+='<div class="a2-vide st2-vide-c">'+st2Ico('cal')+'<b>Aucune séance cette semaine</b><span>Les flèches parcourent les semaines d’avant.</span></div>';lec=per+' : aucune séance.'}
  else{
    var dl=st2DeltaR(R.pnl,P.act?P.pnl:null,1,50,ST2_RD.usd);
    var bp=R.best&&R.pire&&R.best!==R.pire;
    var jc=function(j){var d=new Date(j.iso+'T12:00:00');return ST2_JOURS[d.getDay()].slice(0,3)+'. '+d.getDate()};
    var tr=R.tranche;
    var cel=st2Cel;
    // En vue, la semaine ; ce qu'elle a donné est dit juste dessous (le P&L, son écart) : lu par un lecteur d'écran.
    lec=per;
    lecSr=': <b class="'+st2Sgn(R.pnl)+'">'+st2M(R.pnl,true)+'</b> sur '+a2Plur(R.act,'journée')+(P.act?', '+(R.pnl>=P.pnl?'mieux':'moins bien')+' que la semaine d’avant ('+st2M(P.pnl,true)+')':'')+'.';
    corps+='<dl class="st2-ks st2-se-k">'
      +cel('se-p','cal','P&amp;L de la semaine','<b class="'+st2Sgn(R.pnl)+'">'+st2M(R.pnl,true)+'</b>',
        st2DeltaHTML(dl,ST2_F.usd)+'<span class="st2-av"> face à la semaine d’avant ('+(P.act?st2M(P.pnl,true):'rien')+')</span>',a2Plur(R.act,'journée')+' tradée'+(R.act>1?'s':''),'',
        '<div class="a2-tt-h"><b class="'+st2Sgn(R.pnl)+'">'+st2M(R.pnl,true)+'</b></div><div>'+a2Plur(R.act,'journée')+' cette semaine, tous comptes additionnés.</div><em>Semaine d’avant : '+(P.act?st2M(P.pnl,true):'rien')+'</em>')
      +cel('se-b','force','Meilleure / pire journée','<b class="'+st2Sgn(R.best.v)+'">'+st2M(R.best.v,true)+'</b>'+(bp?' <i class="st2-sep">/</i> <b class="'+st2Sgn(R.pire.v)+'">'+st2M(R.pire.v,true)+'</b>':''),
        '',jc(R.best)+(bp?' · '+jc(R.pire):''),'',
        '<div class="a2-tt-h"><b>Meilleure et pire journée</b></div><div>Meilleure : '+st2M(R.best.v,true)+' le '+st2Jour(R.best.iso)+'</div>'+(bp?'<div>Pire : '+st2M(R.pire.v,true)+' le '+st2Jour(R.pire.iso)+'</div>':''))
      +cel('se-t','horloge','La tranche qui a payé','<b class="st2-or-t">'+(tr?st2H(tr.k)+' – '+st2H(tr.k+900):'—')+'</b>','',
        tr?st2M(tr.net,true)+' sur ce quart d’heure · '+a2Plur(tr.n,'trade')+', '+st2Pct(tr.g/tr.n*100)+' gagnés':(R.trades?'aucune tranche gagnante':'aucun trade importé'),'',
        '<div class="a2-tt-h"><b>La tranche qui a payé</b></div><div>Le quart d’heure (heure de Paris) au meilleur net de la semaine.</div><em>La semaine : '+a2Plur(R.trades,'trade')+(R.taux!=null?', '+st2Pct(R.taux)+' gagnés':'')+(P.taux!=null?' ('+st2Pct(P.taux)+' la semaine d’avant)':'')+'</em>')
      +'</dl>';
  }
  corps+='</div>';
  return st2BlocHTML({id:'st2-semaine',ico:'cal',titre:'Le rapport de la semaine',droite:droite,lec:lec,lecSr:lecSr,
    lecX:'Quelle que soit la période choisie en haut : toujours une semaine, du lundi au dimanche.',corps:corps,cls:'st2-sem-b'});
}

/* ─── 9. Rubrique « Où est mon edge ? » ─── */
function st2RubEdge(D){
  var mode=ST2.edge||(D.T.length?'trade':'journee');if(mode==='trade'&&!D.T.length)mode='journee';
  var rail=D.T.length?'<div class="a2-rail st2-edm" role="tablist" aria-label="Unité de l’edge" data-carre data-st2-rail>'+[['trade','Par trade'],['journee','Par journée']].map(function(x){
    var on=mode===x[0];return '<button type="button" role="tab" aria-selected="'+on+'"'+(on?' class="on"':'')+' onclick="st2EdgeMode(\''+x[0]+'\')">'+x[1]+'</button>'}).join('')+'</div>':'';
  if(D.periodeVide)return st2Rub(D,'edge',rail,st2VideRub(D,'Rien '+D.B.sur));
  var blocs=st2EquationBloc(D,mode);
  if(D.T.length)blocs+='<div class="st2-duo">'+st2LsBloc(D)+st2InstrBloc(D)+'</div>'+st2FraisBloc(D);
  else blocs+=st2SansTradesHTML(D,'long ou short, instrument, frais, et ton edge trade par trade');
  return st2Rub(D,'edge',rail,'<div class="st2-blocs">'+blocs+'</div>');
}
/* Une jauge : un rail neutre, une capsule pleine, le repère d'équilibre en orange, les bornes dessous. */
function st2JaugeHTML(o){
  // o : {lib, ico, i (rang), ton ('up'|'dn'|'eq'), val, sub, dl, tip, f (0..1), cran (0..1 : l'équilibre, en orange),
  //      mi (0..1 : un repère neutre), centre (−1..1 : la capsule part du milieu), duo ([record vert, record rouge]),
  //      bornes ([gauche, droite]), lab (le texte du repère)}
  var ton=o.ton||'up', jf={up:'st2-jf-v',dn:'st2-jf-r',eq:'st2-jf-o'}[ton]||'st2-jf-v', cl=function(x){return Math.max(0,Math.min(1,x))}, bar='', rep=null;
  if(o.duo){
    var sG=o.duo[0]||0, sP=o.duo[1]||0;
    bar=sG+sP?'<div class="st2-ja-r duo">'+(sG?'<i class="st2-ja-f st2-jf-v" style="flex-grow:'+sG+'"></i>':'')+(sP?'<i class="st2-ja-f st2-jf-r" style="flex-grow:'+sP+'"></i>':'')+'</div>'
      :'<div class="st2-ja-r"></div>';
  }else if(o.centre!=null){
    var q=cl(Math.abs(o.centre))*50;rep=.5;
    bar='<div class="st2-ja-r centre">'+(q>0?'<i class="st2-ja-f '+jf+(o.centre<0?' st2-jf-gch" style="right:50%':' st2-jf-dte" style="left:50%')+';width:'+q.toFixed(2)+'%"></i>':'')+'<i class="st2-ja-mi"></i></div>';
  }else{
    var cr=o.cran!=null&&isFinite(o.cran)?cl(o.cran):null, mi=o.mi!=null?cl(o.mi):null;rep=cr!=null?cr:mi;
    bar='<div class="st2-ja-r"><i class="st2-ja-f '+jf+'" style="width:'+(cl(o.f||0)*100).toFixed(2)+'%"></i>'
      +(mi!=null?'<i class="st2-ja-mi" style="left:'+(mi*100).toFixed(2)+'%"></i>':'')
      +(cr!=null?'<i class="st2-ja-cr" style="left:'+(cr*100).toFixed(2)+'%"></i>':'')+'</div>';
  }
  // Les bornes ; le texte du repère se pose dessous, et la borne qu'il toucherait s'efface.
  var e='';
  if(o.bornes){
    var m=rep!=null&&o.lab?rep:null;
    e='<div class="st2-ja-e">'+(m==null||m>.22?'<span class="g">'+o.bornes[0]+'</span>':'')
      +(m!=null?'<span class="m'+(o.cran!=null?' st2-je-cr':'')+'" style="left:'+(Math.max(.08,Math.min(.92,m))*100).toFixed(2)+'%">'+o.lab+'</span>':'')
      +(m==null||m<.78?'<span class="d">'+o.bornes[1]+'</span>':'')+'</div>';
  }
  return '<div class="st2-ja t-'+ton+'" style="--i:'+(o.i||0)+'"'+st2Tip(o.tip)+' tabindex="0">'
    +'<div class="st2-ja-h"><span class="st2-ja-l">'+(o.ico?st2Ico(o.ico):'')+'<span>'+o.lib+'</span></span>'+(o.dl?'<span class="st2-dl">'+st2Nw(o.dl)+'</span>':'')+'</div>'
    +'<b class="st2-ja-v">'+o.val+'</b><span class="st2-ja-s">'+st2Nw(o.sub||'')+'</span>'
    +'<div class="st2-ja-g" aria-hidden="true">'+bar+e+'</div></div>';
}
/* 9.1 L'équation de ton edge : espérance = réussite × gain moyen − échec × perte moyenne. Ce qui a bougé ;
   l'équilibre (la réussite qu'il faut avec ton ratio, le ratio qu'il faut avec ta réussite) ; le profit factor. */
function st2EquationBloc(D,mode){
  var tr=mode==='trade', u=tr?'T':'J', Bt=st2Base(D,u), E=Bt.E, c=Bt.c, c0=Bt.c0, B=D.B, uL=tr?'trade':'journée', uLs=tr?'trades':'journées';
  var min=ST2_SEUIL[tr?'trade':'journee'][0];
  if(!E.n)return st2BlocHTML({id:'st2-b-equation',ico:'esper',titre:'L’équation de ton edge',lec:'Aucun'+(tr?'':'e')+' '+uL+' '+B.sur+'.'});
  var dJ=function(cle,sens,pl,rd,fmt){if(Bt.tout&&!c)return '';var d=st2DeltaR(c?c[cle]:null,c0?c0[cle]:null,sens,pl,rd,Bt.court);return st2DeltaHTML(d,fmt)};
  var es=E.esper||0, tP=E.tauxP||0;
  var terme=function(lab,val,cls,dl,tip){return '<div class="st2-eq-t"'+st2Tip(tip)+' tabindex="0"><em>'+lab+'</em><b class="'+(cls||'')+'">'+val+'</b><span class="st2-dl">'+(dl?st2Nw(dl):'&nbsp;')+'</span></div>'};
  var eq='<div class="st2-eqn" role="group" aria-label="'+a2E('Espérance : '+st2Pct(E.taux)+' × '+st2M(E.moyG)+' − '+st2Pct(tP)+' × '+st2M(E.moyP)+' = '+st2M(es,true)+' par '+uL)+'">'
    +terme(tr?'Réussite':'Journées vertes',st2Pct(E.taux),'',dJ('taux',1,2,ST2_RD.pct,ST2_F.pct),'<div class="a2-tt-h"><b>'+(tr?'Réussite':'Journées vertes')+'</b></div><div>'+E.g+' gagnant'+(tr?'':'e')+(E.g>1?'s':'')+' sur '+a2Plur(E.n,uL)+'.</div>')
    +'<i class="st2-eq-o" aria-hidden="true">×</i>'
    +terme('Gain moyen',st2M(E.moyG),'st2-up',dJ('moyG',1,5,ST2_RD.usd,ST2_F.usd),'<div class="a2-tt-h"><b>Gain moyen</b></div><div>Ce que rapporte en moyenne un'+(tr?'':'e')+' '+uL+' gagnant'+(tr?'':'e')+'.</div>')
    +'<i class="st2-eq-o" aria-hidden="true">−</i>'
    +terme(tr?'Échec':'Journées rouges',st2Pct(tP),'',dJ('tauxP',-1,2,ST2_RD.pct,ST2_F.pct),'<div class="a2-tt-h"><b>'+(tr?'Échec':'Journées rouges')+'</b></div><div>'+E.p+' perdant'+(tr?'':'e')+(E.p>1?'s':'')+' sur '+a2Plur(E.n,uL)+(E.n-E.g-E.p?' ('+(E.n-E.g-E.p)+' à zéro, d’aucun côté)':'')+'.</div>')
    +'<i class="st2-eq-o" aria-hidden="true">×</i>'
    +terme('Perte moyenne',st2M(E.moyP),'st2-dn',dJ('moyP',-1,5,ST2_RD.usd,ST2_F.usd),'<div class="a2-tt-h"><b>Perte moyenne</b></div><div>Ce que coûte en moyenne un'+(tr?'':'e')+' '+uL+' perdant'+(tr?'':'e')+'. Plus bas, c’est mieux.</div>')
    +'<i class="st2-eq-o eg" aria-hidden="true">=</i>'
    +'<div class="st2-eq-t st2-eq-r"'+st2Tip('<div class="a2-tt-h"><b>Espérance</b></div><div>Ce que vaut un'+(tr?'':'e')+' '+uL+' en moyenne : le net divisé par le nombre de '+uLs+'.</div>')+' tabindex="0"><em>Espérance</em><b class="'+st2Sgn(es)+'">'+st2M(es,true)+'</b><span class="st2-dl">'+(dJ('esper',1,tr?1:5,ST2_RD.usd,ST2_F.usd)||'&nbsp;')+'</span></div>'
    +'</div>';
  // La lecture : la réussite face à l'équilibre, puis le levier qui a le plus bougé.
  // En vue : la marge face à l'équilibre (ou ce qui manque) ; le raisonnement, et le levier qui a le plus bougé, dans la
  // bulle du titre (la forme simplifiée).
  var lec, lecX=[];
  if(E.n<min)lec='Trop peu de '+uLs+' pour conclure ('+E.n+') : il en faut '+min+'.';
  else if(E.ratio===Infinity)lec='Aucun'+(tr?'':'e')+' '+uL+' perdant'+(tr?'':'e')+' '+B.sur+' : tout ce qui est gagné reste.';
  else if(!E.g)lec='Aucun'+(tr?'':'e')+' '+uL+' gagnant'+(tr?'':'e')+' '+B.sur+'.';
  else{var mg=Math.round(E.taux)-Math.round(E.seuil);
    lec=mg>0?'<b class="st2-up">'+mg+' point'+(mg>1?'s':'')+' de marge</b> au-dessus de l’équilibre ('+st2Pct(E.seuil)+').'
      :mg===0?'<b class="st2-eq">Pile à l’équilibre</b> ('+st2Pct(E.seuil)+').'
      :'<b class="st2-dn">Il te manque '+(-mg)+' point'+(-mg>1?'s':'')+'</b> pour être à l’équilibre ('+st2Pct(E.seuil)+').';
    lecX.push('Avec un gain moyen '+(E.ratio>=1?st2Nb(E.ratio,1)+' fois plus grand':'plus petit')+' que ta perte moyenne'+(E.ratio<1?' ('+st2Nb(E.ratio,2)+' fois)':'')+', il te faut '+st2Pct(E.seuil)+' de '+(tr?'trades gagnants':'journées vertes')+' pour être à l’équilibre ; tu es à '+st2Pct(E.taux)+'.')}
  var lev='';
  if(c&&c0&&!Bt.court&&c.n>=min){
    var L=[{n:'ta réussite',v:c.taux,v0:c0.taux,s:1,f:st2Pct,abs:function(d){return Math.abs(Math.round(d))+' point'+(Math.abs(Math.round(d))>1?'s':'')}},
      {n:'ton gain moyen',v:c.moyG,v0:c0.moyG,s:1,f:function(x){return st2M(x)},abs:function(d){return st2M(Math.abs(d))}},
      {n:'ta perte moyenne',v:c.moyP,v0:c0.moyP,s:-1,f:function(x){return st2M(x)},abs:function(d){return st2M(Math.abs(d))}}]
      .filter(function(x){return x.v0!=null&&x.v!=null&&(x.v0||x.v)}).map(function(x){x.rel=Math.abs(x.v-x.v0)/Math.max(Math.abs(x.v0),1e-6);return x}).sort(function(a,b){return b.rel-a.rel});
    var x=L[0];
    if(x&&x.rel>=.05)lecX.push('Le levier qui a le plus bougé '+(Bt.tout?'sur tes 30 derniers jours':'face '+B.prec.aux)+' : '+x.n+', de '+x.f(x.v0)+' à '+x.f(x.v)+' — '
      +((x.v-x.v0)*x.s>0?'<b>c’est mieux</b>.':'<b>c’est moins bien</b>.'));
  }
  // Les trois jauges de l'équilibre.
  var g=[];
  g.push(st2JaugeHTML({lib:tr?'Réussite':'Journées vertes',ico:'cible',ton:E.marge!=null&&E.marge<0?'dn':'up',f:(E.taux||0)/100,cran:E.seuil!=null?E.seuil/100:null,
    bornes:['0\u00a0%','100\u00a0%'],lab:E.seuil!=null&&isFinite(E.seuil)?st2Pct(E.seuil):'',
    val:'<span class="st2-compte" data-v="'+(E.taux||0).toFixed(2)+'" data-f="pct">'+st2Pct(E.taux)+'</span>',
    sub:E.seuil!=null?'équilibre à '+st2Pct(E.seuil):'sans perte, pas d’équilibre à tenir',
    tip:'<div class="a2-tt-h"><b>Réussite · '+st2Pct(E.taux)+'</b></div><div>'+(E.ratio!=null&&isFinite(E.ratio)?'Avec ton ratio de '+st2Nb(E.ratio,1)+', un'+(tr?'':'e')+' '+uL+' gagnant'+(tr?'':'e')+' sur '+st2Nb(1+E.ratio,1)+' suffit à couvrir les pertes : équilibre à '+st2Pct(E.seuil)+' (le cran orange).':E.ratio===Infinity?'Aucune perte : tout taux de réussite est au-dessus de l’équilibre.':'Aucun gain : l’équilibre n’est pas atteignable.')+'</div>'}));
  var ra=E.ratio, raF=ra===Infinity?1:ra==null?0:Math.min(1,ra/3);
  g.push(st2JaugeHTML({lib:'Gain / perte moyens',ico:'ratio',ton:ra!=null&&(ra===Infinity||(E.ratioEq!=null&&ra>=E.ratioEq))?'up':'dn',f:raF,cran:E.ratioEq!=null?Math.min(1,E.ratioEq/3):null,
    bornes:['0','3 et plus'],lab:E.ratioEq!=null?st2Nb(E.ratioEq,2):'',
    val:ra!=null&&isFinite(ra)?'<span class="st2-compte" data-v="'+ra.toFixed(3)+'" data-f="x">'+st2Pf(ra)+'</span>':st2Pf(ra),
    sub:E.ratioEq!=null?'il faut '+st2Nb(E.ratioEq,2)+' avec ta réussite':'gain moyen / perte moyenne',
    tip:'<div class="a2-tt-h"><b>Ratio · '+st2Pf(ra)+'</b></div><div>Un'+(tr?'':'e')+' '+uL+' gagnant'+(tr?'':'e')+' rapporte en moyenne '+st2M(E.moyG)+', un'+(tr?'':'e')+' perdant'+(tr?'':'e')+' coûte '+st2M(E.moyP)+'.'+(E.ratioEq!=null?' Avec ta réussite de '+st2Pct(E.taux)+', il faut un ratio de '+st2Nb(E.ratioEq,2)+' pour être à l’équilibre (le cran orange).':'')+'</div>'}));
  var pf=E.pf, pfF=pf===Infinity?1:pf==null?0:Math.min(1,pf/3);
  g.push(st2JaugeHTML({lib:'Profit factor',ico:'balance',ton:pf==null?'dn':pf===Infinity||pf>=1.5?'up':pf>=1?'eq':'dn',f:pfF,cran:1/3,
    bornes:['0','3 et plus'],lab:'1',
    val:pf!=null&&isFinite(pf)?'<span class="st2-compte" data-v="'+pf.toFixed(3)+'" data-f="x">'+st2Pf(pf)+'</span>':st2Pf(pf),
    sub:st2M(E.SG)+' gagnés · '+st2M(E.SP)+' perdus',
    tip:'<div class="a2-tt-h"><b>Profit factor par '+uL+' · '+st2Pf(pf)+'</b></div><div>Les gains divisés par les pertes. Sous 1, tu perds ; au-delà de 1,5, c’est solide.</div>'}));
  g=g.map(function(x,i){return x.replace('style="--i:0"','style="--i:'+i+'"')});
  var det=E.top3!=null?'<p class="st2-mini-p">'+(tr?'Tes 3 meilleurs trades':'Tes 3 meilleures journées')+' font '+st2Pct(E.top3)+' de tes gains ; '+a2Plur(E.n80,uL)+(E.n80>1?' font':' fait')+' 80\u00a0% des gains.'+(E.n-E.g-E.p?' '+a2Plur(E.n-E.g-E.p,uL)+' à zéro ne compte'+(E.n-E.g-E.p>1?'nt':'')+' ni d’un côté ni de l’autre.':'')+'</p>':'';
  return st2BlocHTML({id:'st2-b-equation',ico:'esper',titre:'L’équation de ton edge',ech:st2EchHTML(E.n,tr?'trade':'journée'),lec:lec,lecX:lecX,
    corps:eq+lev+'<div class="st2-jas">'+g.join('')+'</div>',det:det,detLab:'Ce qui fait tes gains'});
}
/* 9.2 Long ou short */
function st2LsBloc(D){
  var T=D.T, lL=T.filter(function(t){return t.sens==='L'}), lS=T.filter(function(t){return t.sens!=='L'});
  var oL=st2Lot(lL), oS=st2Lot(lS), pcL=T.length?lL.length/T.length*100:0, min=ST2_SEUIL.trade[0];
  // la couleur ne reste qu'aux montants
  var mLS=function(v){return '<b class="'+st2Sgn(v)+'">'+st2M(v,true)+'</b>'};
  // (la forme simplifiée : le verdict en vue ; les deux montants sont dans les colonnes juste dessous)
  var lecSr='', lec=(oL.n<min||oS.n<min)&&!(oL.n>=min&&!oS.n)&&!(oS.n>=min&&!oL.n)?'Trop peu de '+(oL.n<oS.n?'longs':'shorts')+' pour comparer ('+Math.min(oL.n,oS.n)+') : tu trades surtout '+(oL.n>=oS.n?'à l’achat':'à la vente')+'.'
    :oL.net>0&&oS.net<=0?(lecSr=mLS(oL.net)+' à l’achat, contre '+mLS(oS.net)+' à la vente.','Tu gagnes <b>à l’achat</b>.')
    :oS.net>0&&oL.net<=0?(lecSr=mLS(oS.net)+' à la vente, contre '+mLS(oL.net)+' à l’achat.','Tu gagnes <b>à la vente</b>.')
    :(lecSr=mLS(oL.net)+' à l’achat, '+mLS(oS.net)+' à la vente.',oL.net>0?'<b>Tu gagnes des deux côtés</b>.':'<b>Tu perds des deux côtés</b>.');
  var colLS=function(o,l,cls){return '<div class="st2-ls-c '+cls+'"'+st2Tip(st2LotTip(l,o))+' tabindex="0"><em><i></i>'+l+'</em><b class="'+st2Sgn(o.net)+'">'+(o.n?st2M(o.net,true):'—')+'</b><span>'+(o.n?st2Pct(o.taux)+' gagnés · '+st2M(o.esper,true)+' par trade':'aucun trade')+'</span></div>'};
  var corps='<div class="st2-ls-b" role="img" aria-label="'+Math.round(pcL)+'\u00a0% de longs"><i class="l" style="width:'+pcL.toFixed(1)+'%"></i><i class="s" style="width:'+(100-pcL).toFixed(1)+'%"></i></div>'
    +'<div class="st2-ls">'+colLS(oL,'Longs · '+lL.length,'l')+colLS(oS,'Shorts · '+lS.length,'s')+'</div>';
  return st2BlocHTML({id:'st2-b-ls',ico:'balance',titre:'Long ou short',lec:lec,lecSr:lecSr,corps:corps,ech:st2EchHTML(T.length,'trade')});
}
/* 9.3 Par instrument (et ses points moyens) */
function st2InstrBloc(D){
  var T=D.T, parR={};T.forEach(function(t){var r=t.rac||'?';(parR[r]=parR[r]||[]).push(t)});
  var racs=Object.keys(parR).sort(function(a,b){return parR[b].length-parR[a].length});
  var pts=function(l){var g=l.filter(function(t){return t.net>0}), p=l.filter(function(t){return t.net<0});
    return {g:g.length?st2Sum(g,tvPoints)/g.length:null,p:p.length?st2Sum(p,tvPoints)/p.length:null}};
  if(racs.length<2){
    var r=racs[0], P=pts(parR[r]||[]);
    return st2BlocHTML({id:'st2-b-instr',ico:'instr',titre:'Ton instrument',
      lec:'Un seul instrument '+D.B.sur+' : <span class="st2-rac" data-casse="non">'+a2E(r||'?')+'</span> ('+a2Plur((parR[r]||[]).length,'trade')+').',
      corps:'<dl class="st2-mini"><div><dt>Points moyens d’un gagnant</dt><dd class="st2-up">'+(P.g!=null?st2Pts(P.g):'—')+'</dd><span>en points bruts</span></div><div><dt>Points moyens d’un perdant</dt><dd class="st2-dn">'+(P.p!=null?st2Pts(P.p):'—')+'</dd><span>en points bruts</span></div></dl>'});
  }
  var Lr=racs.slice(0,5).map(function(r){return {r:r,l:parR[r]}});
  if(racs.length>5){var au=[];racs.slice(5).forEach(function(r){au=au.concat(parR[r])});Lr.push({r:'Autres',l:au,autres:1})}
  var bestR=null;Lr.forEach(function(x){x.o=st2Lot(x.l);if(!x.autres&&x.o.n>=ST2_SEUIL.trade[0]&&(!bestR||x.o.net>bestR.o.net))bestR=x});
  var lec=bestR&&bestR.o.net>0?'Ton meilleur terrain : <b>le '+a2E(bestR.r)+'</b> (<b class="st2-up">'+st2M(bestR.o.net,true)+'</b>).':'Aucun instrument n’est dans le vert '+D.B.sur+'.';
  var em=function(o){return a2Plur(o.n,'trade')+' · '+st2Pct(o.taux)};
  return st2BlocHTML({id:'st2-b-instr',ico:'instr',titre:'Par instrument <small>net total</small>',lec:lec,
    corps:st2DvHTML(Lr.map(function(x){var P=pts(x.l);
      return {lib:x.autres?'Autres':'<span class="st2-rac" data-casse="non">'+a2E(x.r)+'</span>',em:em(x.o),v:x.o.net,peu:x.o.n<ST2_SEUIL.trade[0],
        tip:st2LotTip(x.autres?'Autres instruments':x.r,x.o)+(x.autres?'':'<div>Points moyens : '+(P.g!=null?st2Pts(P.g):'—')+' gagnant / '+(P.p!=null?st2Pts(P.p):'—')+' perdant</div>')}}))});
}
/* 9.4 Les frais : du brut au net, sur toutes les copies (l'argent réel) */
function st2FraisBloc(D){
  var R=D.R, RT=D.RT, cv=D.cov;if(!R||!RT)return '';
  var pc=R.brut>0?R.frais/R.brut*100:null;
  var lec=pc!=null?'Les frais prennent <b class="'+(pc>=20?'st2-dn':'st2-eq')+'">'+st2Pct(pc)+'</b> de ton brut : '+st2M(D.T.length?R.frais/D.T.length:0)+' par trade, '+st2M(RT.contrats?R.frais/R.contrats:0)+' par contrat.'
    :'Ton brut est '+(R.brut<0?'négatif':'nul')+' : les frais ('+st2M(R.frais)+') s’ajoutent à la perte.';
  var cas='<div class="st2-cas"><div class="st2-cas-n">'
    +'<div'+st2Tip('<div class="a2-tt-h"><b>Brut</b></div><div>Le P&amp;L Tradovate avant frais, compte par compte.</div>')+' tabindex="0"><em>Brut</em><b class="'+st2Sgn(R.brut)+'">'+st2M(R.brut,true)+'</b></div><i aria-hidden="true">→</i>'
    +'<div'+st2Tip('<div class="a2-tt-h"><b>Frais</b></div><div>Commissions au barème de chaque firme : '+st2M(R.frais)+' pour tes '+a2Plur(D.T.length,'trade')+(D.Tc.length>D.T.length?' (les '+D.Tc.length+' copies sur les comptes linkés comprises)':'')+'.</div>')+' tabindex="0"><em>Frais</em><b class="st2-dn">'+st2M(-R.frais)+'</b>'
      +'<span>'+(R.brut>0?Math.round(R.frais/R.brut*100)+'\u00a0% du brut · ':'')+st2M(D.T.length?R.frais/D.T.length:0)+' par trade</span></div><i aria-hidden="true">→</i>'
    +'<div class="net"'+st2Tip('<div class="a2-tt-h"><b class="'+st2Sgn(R.net)+'">Net · '+st2M(R.net,true)+'</b></div><div>Ce qui reste sur les comptes, '+a2Plur(R.n,'trade')+' (copies comprises).</div>')+' tabindex="0"><em>Net</em><b class="'+st2Sgn(R.net)+'">'+st2M(R.net,true)+'</b></div></div>';
  if(R.brut>0){var fp=Math.min(100,R.frais/R.brut*100), np=Math.max(0,100-fp);
    cas+='<div class="st2-cas-b" role="img" aria-label="'+a2E('Net '+Math.round(np)+'\u00a0% du brut, frais '+Math.round(fp)+'\u00a0%')+'"><i class="n" style="width:'+np.toFixed(1)+'%"></i><i class="f" style="width:'+fp.toFixed(1)+'%"></i></div>'}
  cas+='</div>';
  // Le détail : les chiffres de tes trades (sur les décisions).
  var tb=null, tp=null;D.T.forEach(function(t){if(!tb||t.net>tb.net)tb=t;if(!tp||t.net<tp.net)tp=t});
  var tipT=function(t,ti){return t?'<div class="a2-tt-h">'+a2Logo(t.firme)+'<b class="'+st2Sgn(t.net)+'">'+ti+' · '+st2M(t.net,true)+'</b></div><div>'+st2Jour(t.date)+' · '+a2E(t.nom)+'</div><em>'+st2H(t.pSec)+' (Paris) · '+(t.sens==='L'?'long':'short')+' '+t.qty+' '+a2E(t.rac||'')+' · '+st2Duree(t.sec||0)+'</em>':''};
  // Le libellé dans un seul span : « Points moyens · MNQ » ne prend pas l'écart des éléments du dt (flex).
  var tu=function(dt,dd,sp,tip){return '<div'+st2Tip(tip)+' tabindex="0"><dt><span>'+dt+'</span></dt><dd>'+dd+'</dd><span>'+sp+'</span></div>'};
  var det='<dl class="st2-mini st2-k9">'
    +tu('Journées tradées',String(RT.jours),'avec au moins un trade','<div class="a2-tt-h"><b>Journées tradées</b></div><div>Les dates distinctes de tes trades.</div>')
    +tu('Contrats',st2Nb(RT.contrats,0),'sur '+a2Plur(RT.n,'trade'),'<div class="a2-tt-h"><b>Contrats</b></div><div>La somme des tailles de chaque décision.</div>')
    +tu('Clip moyen',st2Nb(RT.moyClip,1),'contrats par trade','<div class="a2-tt-h"><b>Clip moyen</b></div><div>Contrats / trades : '+st2Nb(RT.contrats,0)+' / '+RT.n+'.</div>')
    +tu('Durée moyenne',st2Duree(RT.moySec),'par trade','<div class="a2-tt-h"><b>Durée moyenne</b></div><div>Le temps moyen en position, de l’entrée à la sortie.</div>')
    +tu('Meilleur trade','<b class="'+st2Sgn(RT.best)+'">'+st2M(RT.best,true)+'</b>',tb?st2Jour(tb.date):'—',tipT(tb,'Meilleur trade'))
    +tu('Pire trade','<b class="'+st2Sgn(RT.pire)+'">'+st2M(RT.pire,true)+'</b>',tp?st2Jour(tp.date):'—',tipT(tp,'Pire trade'))
    +tu('Séries','<span class="st2-up">'+RT.serieG+'</span> / <span class="st2-dn">'+RT.serieP+'</span>','gagnants / perdants d’affilée','<div class="a2-tt-h"><b>Séries</b></div><div>Ta plus longue série de trades gagnants, puis perdants.</div>')
    +'</dl><em class="st2-note">'+a2Plur(cv.nT,'trade')+' sur '+a2Plur(cv.jReleve,'journée')+' · relevés Tradovate. '+cv.seancesReleve+' séance'+(cv.seancesReleve>1?'s':'')+' sur '+cv.seances+' '+(cv.seancesReleve>1?'ont':'a')+' un relevé. Les montants se lisent sur l’argent réel de chaque compte ; les comportements, une fois par décision.</em>';
  return st2BlocHTML({id:'st2-b-frais',ico:'cascade',titre:'Du brut au net',lec:lec,corps:cas,det:det,detLab:'Tes trades en chiffres'});
}

/* ─── 10. Rubrique « Quand je gagne, quand je perds ? » ─── */
var ST2_TZ={'America/Chicago':'Chicago','America/New_York':'New York','UTC':'UTC'};
function st2Horl(v){ST2.horl=v;st2Garder();st2BlocMaj('st2-b-horloge',st2HorlogeBloc)}
function st2RubQuand(D){
  var tz=D.tz!=='Europe/Paris'?'<span class="st2-court st2-tz"'+st2Tip('<div class="a2-tt-h"><b>Heure de Paris</b></div><div>Ton relevé Tradovate est en heure de '+(ST2_TZ[D.tz]||D.tz)+' : les heures sont converties à l’heure de Paris.</div>')+' tabindex="0">relevé en heure de '+(ST2_TZ[D.tz]||D.tz)+'</span>':'';
  if(D.periodeVide||!D.J.length)return st2Rub(D,'quand',tz,st2VideRub(D,'Rien '+D.B.sur));
  var an=st2AnnoncesBloc(D);
  var blocs=(D.T.length?st2HorlogeBloc(D)+st2HorDscBloc(D):st2SansTradesHTML(D,'l’horloge de tes gains (heure de Paris), ta règle d’arrêt, tes horaires de la Discipline'))
    +'<div class="st2-duo'+(an?'':' seul')+'">'+st2JoursBloc(D)+an+'</div>';
  return st2Rub(D,'quand',tz,'<div class="st2-blocs">'+blocs+'</div>');
}
/* Le graphique divergent (horloge, jours de la semaine) : une échelle « ronde » qui garde
   toujours de l'air des deux côtés du zéro, des graduations discrètes avec leur montant court,
   une ligne du zéro nette, des barres à l'échelle (3 px au moins pour un montant non nul),
   arrondies du côté opposé au zéro. La meilleure colonne porte un liseré, la pire un liseré rouge. */
function st2Echelle(mx,mn){
  var span=(mx+mn)||1, raw=span/5, mag=Math.pow(10,Math.floor(Math.log10(raw))), step=mag*10;
  [1,2,2.5,5,10].some(function(k){if(k*mag>=raw){step=k*mag;return true}return false});
  var hi=mx>0?Math.ceil(mx/step-1e-9)*step:step*.35, lo=mn>0?-Math.ceil(mn/step-1e-9)*step:-step*.35;
  var ticks=[];for(var v=Math.ceil(lo/step-1e-9)*step;v<=hi+1e-9;v+=step)ticks.push(Math.round(v*100)/100);
  return {hi:hi,lo:lo,step:step,ticks:ticks,P:function(x){return ((hi-x)/(hi-lo)*100)}};
}
function st2Yk(v){return v===0?'$0':(v>0?'+':'−')+a2K(v)}
function st2DivHTML(cols,o){
  var mx=0, mn=0;cols.forEach(function(c){if(c.v>mx)mx=c.v;if(-c.v>mn)mn=-c.v});
  var E=st2Echelle(mx,mn), z=E.P(0);
  var y='', g='';
  E.ticks.forEach(function(v){var t=E.P(v).toFixed(2);
    y+='<span'+(v===0?' class="z"':'')+' style="top:'+t+'%">'+st2Yk(v)+'</span>';
    if(v!==0)g+='<i class="st2-dg-g" style="top:'+t+'%"></i>'});
  var cs=cols.map(function(c,i){
    if(!c.n)return '<div class="st2-dg-c vide'+(c.cls?' '+c.cls:'')+'"'+(c.tip?st2Tip(c.tip)+' tabindex="0"':'')+(c.aria?' aria-label="'+a2E(c.aria)+'"':'')+(c.attrs||'')+'></div>';
    var h=Math.abs(c.v)/(E.hi-E.lo)*100, pos=c.v>=0;
    var bar=c.v?'<i class="'+(pos?'p':'n')+(c.cls?' '+c.cls:'')+'" style="'+(pos?'bottom:'+(100-z).toFixed(2)+'%':'top:'+z.toFixed(2)+'%')+';height:max(3px,'+h.toFixed(2)+'%);--d:'+Math.min(600,i*(o.pas||12))+'ms"></i>'
      :'<i class="zz'+(c.cls?' '+c.cls:'')+'"></i>';
    return '<div class="st2-dg-c'+(c.cls?' '+c.cls:'')+'"'+(c.tip?st2Tip(c.tip):'')+' tabindex="0"'+(c.aria?' aria-label="'+a2E(c.aria)+'"':'')+(c.attrs||'')+'>'+bar+'</div>';
  }).join('');
  return '<div class="st2-dg st2-puits'+(o.cls?' '+o.cls:'')+'" data-carre role="img" aria-label="'+a2E(o.aria||'')+'" style="--z:'+z.toFixed(2)+'%">'
    +'<div class="st2-dg-y" aria-hidden="true">'+y+'</div>'
    +'<div class="st2-dg-p">'+g+(o.fond||'')+'<i class="st2-dg-0" style="top:'+z.toFixed(2)+'%"></i><div class="st2-dg-cs">'+cs+'</div>'+(o.sur||'')+'</div></div>';
}
/* 10.1 L'horloge de tes gains (heure de Paris), la règle d'arrêt et ton premier trade. */
function st2HorlogeBloc(D){
  var T=D.T, mob=st2Mobile(), Q=(mob||ST2.horl==='60')?3600:900;
  var rail=mob?'':'<div class="a2-rail st2-horl" role="tablist" aria-label="Taille des tranches" data-carre data-st2-rail>'+[['15','15 min'],['60','1 h']].map(function(x){
    var on=(Q===900)===(x[0]==='15');return '<button type="button" role="tab" aria-selected="'+on+'"'+(on?' class="on"':'')+' onclick="st2Horl(\''+x[0]+'\')">'+x[1]+'</button>'}).join('')+'</div>';
  var b={};T.forEach(function(t){var k=Math.floor(t.pSec/Q)*Q, o=b[k]=b[k]||{k:k,net:0,n:0,g:0};o.net+=t.net;o.n++;if(t.net>0)o.g++});
  var ks=Object.keys(b).map(Number).sort(function(x,y){return x-y});
  // L'axe commence et finit sur une heure pleine : chaque heure a sa graduation.
  var k0=Math.floor(ks[0]/3600)*3600, fin=Math.ceil((ks[ks.length-1]+Q)/3600)*3600, L=[];
  if(fin<=k0)fin=k0+3600;
  for(var k=k0;k<fin;k+=Q)L.push(b[k]||{k:k,net:0,n:0,g:0});
  var pleins=L.filter(function(x){return x.n}), best=null, pire=null;
  pleins.forEach(function(x){if(!best||x.net>best.net)best=x;if(!pire||x.net<pire.net)pire=x});
  if(pire&&pire.net>=0)pire=null;
  if(best&&!(best.net>0))best=null;
  var lib=function(x){return st2H(x.k)+' – '+st2H(x.k+Q)};
  var X=function(sec){return ((sec-k0)/(fin-k0)*100).toFixed(2)+'%'};
  var cols=L.map(function(x){
    if(!x.n)return {n:0};
    return {v:x.net,n:x.n,cls:x===best?'top':x===pire?'pire':'',aria:lib(x)+', '+st2M(x.net,true),
      tip:'<div class="a2-tt-h"><b>'+lib(x)+'</b></div><div>'+a2Plur(x.n,'trade')+' · '+Math.round(x.g/x.n*100)+'\u00a0% gagnés · <b class="'+st2Sgn(x.net)+'">'+st2M(x.net,true)+'</b></div><em>Espérance '+st2M(x.net/x.n,true)+' par trade · heure de Paris</em>'};
  });
  // Les heures (et les demi-heures en 15 min, quand la place le permet)
  var pw=Math.max(200,st2Larg()-(mob?28:48)-2-72-(mob?24:34)), nh=(fin-k0)/3600, pas=1;
  while(pw/(nh/pas)<34&&pas<4)pas++;
  var demi=Q===900&&pas===1&&pw/(nh*2)>=46;
  var ax='', fond='';
  for(var hh=k0;hh<=fin;hh+=1800){
    var plein=hh%3600===0, h=Math.round(hh/3600);
    if(plein&&(h%pas===0||hh===k0)){ax+='<span style="left:'+X(hh)+'">'+st2H(hh).replace(':00','h')+'</span>';fond+='<i class="st2-dg-v" style="left:'+X(hh)+'"></i>'}
    else if(!plein&&demi){ax+='<span class="mi" style="left:'+X(hh)+'">'+st2H(hh).replace(':','h')+'</span>';fond+='<i class="st2-dg-v mi" style="left:'+X(hh)+'"></i>'}
  }
  var A=st2Arret(T,900), stop='';
  if(A&&A.ok&&A.k>k0&&A.k<fin)stop='<i class="st2-ho-stop" style="left:'+X(A.k)+'"></i><span class="st2-ho-stp" style="left:'+X(A.k)+'">Stop à '+st2H(A.k)+'</span>';
  var aria='P&L par tranche '+(Q===900?'de 15 minutes':'d’une heure')+' (heure de Paris)'+(best?', meilleure '+lib(best)+', '+st2M(best.net,true):'');
  var gr=st2DivHTML(cols,{aria:aria,cls:'st2-ho-gr',fond:fond,sur:stop,pas:10})
    +'<div class="st2-dg-x st2-ho-ax" aria-hidden="true">'+ax+'</div>';
  // La lecture : la meilleure et la pire tranche, la règle d'arrêt.
  // L'heure d'une tranche reste blanche (ce n'est pas un montant) ; son net prend le vert ou le rouge.
  var tl=function(x){return x?'<b class="'+st2Sgn(x.net)+'">'+st2M(x.net,true)+'</b> · '+a2Plur(x.n,'trade')+' · '+Math.round(x.g/x.n*100)+'\u00a0% gagnés':'—'};
  var lec=(best?'Ta meilleure tranche : <b>'+lib(best)+'</b> (<b class="st2-up">'+st2M(best.net,true)+'</b>)':'Aucune tranche dans le vert')+(pire?' ; la pire : <b>'+lib(pire)+'</b> (<b class="st2-dn">'+st2M(pire.net,true)+'</b>)':'')+'.';
  var lecX=A&&A.ok?'Arrêter d’ouvrir après '+st2H(A.k)+' aurait donné '+st2M(A.v,true)+' au lieu de '+st2M(A.total,true)+'.':'';
  var par=st2ParSeance(T), prem=[], dern=[];
  Object.keys(par).forEach(function(k2){var l=par[k2];prem.push(l[0].pSec);var z=l[l.length-1];dern.push((z.pSec+(Number(z.sec)||0))%86400)});
  var mP=st2Med(prem), mD=st2Med(dern), cel=st2Cel;
  var tipA='<div class="a2-tt-h"><b>La règle d’arrêt</b></div><div>L’heure (de Paris) après laquelle ne plus ouvrir de position aurait le plus rapporté, '+D.B.sur+'.'
      +(A&&A.raison==='rouge'?' Aucune heure d’arrêt ne te met dans le vert : au mieux '+st2M(A.v,true)+' en t’arrêtant à '+st2H(A.k)+', au lieu de '+st2M(A.total,true)+'.'
        :A&&A.raison==='tot'?' S’arrêter à '+st2H(A.k)+' laisserait de côté plus de la moitié de tes trades : ce n’est plus une règle d’arrêt.':'')+'</div>'
      +(A?'<em>'+a2Plur(A.apres,'trade')+' après '+st2H(A.k)+' : '+st2M(A.netApres,true)+'</em>':'');
  var det='<dl class="st2-ks st2-ho-k">'
    +cel('','force','Ta meilleure tranche','<b class="st2-or-t">'+(best?lib(best):'—')+'</b>','',best?tl(best):'aucune tranche gagnante','',
      best?st2LotTip(lib(best),{n:best.n,net:best.net,taux:best.g/best.n*100,esper:best.net/best.n}):'')
    +cel('','fuite','Ta pire tranche','<b>'+(pire?lib(pire):'—')+'</b>','',pire?tl(pire):'aucune tranche perdante','',
      pire?st2LotTip(lib(pire),{n:pire.n,net:pire.net,taux:pire.g/pire.n*100,esper:pire.net/pire.n}):'')
    +cel('','bouclier','La règle d’arrêt',!A?'<b>Aucune</b>':'<b'+(A.ok?' class="st2-or-t"':'')+'>Stop à '+st2H(A.k)+'</b>','',
      !A?'t’arrêter plus tôt ne t’aurait rien fait gagner'
        :A.ok?st2M(A.v,true)+' au lieu de '+st2M(A.total,true)
        :A.raison==='rouge'?st2M(A.v,true)+' au lieu de '+st2M(A.total,true)+' · encore dans le rouge'
        :st2M(A.v,true)+' au lieu de '+st2M(A.total,true)+', mais '+A.apres+' trades sur '+T.length+' viennent après','',tipA)
    +cel('','horloge','Ton premier trade','<b>'+(mP!=null?st2H(mP):'—')+'</b>','',mD!=null?'fini vers '+st2H(mD):'—','',
      '<div class="a2-tt-h"><b>Ton premier trade</b></div><div>L’heure médiane (de Paris) de ton premier trade, séance par séance ('+a2Plur(prem.length,'séance')+').</div>'+(mD!=null?'<em>Ton dernier trade se ferme vers '+st2H(mD)+'.</em>':''))
    +'</dl>';
  return st2BlocHTML({id:'st2-b-horloge',ico:'horloge',titre:'L’horloge de tes gains',droite:rail,ech:st2EchHTML(T.length,'trade'),lec:lec,lecX:lecX,corps:gr,det:det,detLab:'Tranches, règle d’arrêt, premier trade'});
}
/* 10.2 Tes horaires de la Discipline : les trades pris dans tes fenêtres, et ceux pris dehors. */
function st2HorDscBloc(D){
  var H=st2HorDsc(D), btn='<button type="button" class="a2-btn" onclick="switchView(\'risk\');setTimeout(function(){if(typeof dscCfgOuvrir===\'function\')dscCfgOuvrir()},80)">'+st2Ico('bouclier')+'Régler mes horaires</button>';
  if(!H.n)return st2BlocHTML({id:'st2-b-hor',ico:'bouclier',titre:'Tes horaires de la Discipline',
    lec:'Aucun horaire réglé dans ta Discipline : tes '+a2Plur(D.T.length,'trade')+' ne se comparent à aucune fenêtre.',lecX:'Une session, ou tes propres horaires, compte par compte.',corps:'<div class="st2-bl-pied">'+btn+'</div>'});
  var pc=H.ins.length/H.n*100, oI=H.oI, oH=H.oH;
  // (la forme simplifiée : la part en vue ; dedans et dehors sont dans les deux colonnes juste dessous)
  var lecSr='', lec=!H.hors.length?'<b>Tous tes trades</b> sont pris dans tes horaires ('+a2Plur(H.n,'trade')+').'
    :'<b class="'+(pc>=90?'st2-up':pc>=70?'st2-eq':'st2-dn')+'">'+st2Pct(pc)+'</b> de tes trades sont pris dans tes horaires.';
  if(H.hors.length)lecSr='Hors horaires : '+a2Plur(oH.n,'trade')+', <b class="'+st2Sgn(oH.net)+'">'+st2M(oH.net,true)+'</b>, contre '+st2M(oI.net,true)+' dedans.';
  var col=function(o,l,cls){return '<div class="st2-ls-c '+cls+'"'+st2Tip(st2LotTip(l,o))+' tabindex="0"><em><i></i>'+l+'</em><b class="'+st2Sgn(o.net)+'">'+(o.n?st2M(o.net,true):'—')+'</b><span>'+(o.n?st2Pct(o.taux)+' gagnés · '+st2M(o.esper,true)+' par trade':'aucun trade')+'</span></div>'};
  var corps='<div class="st2-ls-b st2-hd-b" role="img" aria-label="'+Math.round(pc)+'\u00a0% des trades dans tes horaires"><i class="l" style="width:'+pc.toFixed(1)+'%"></i><i class="s" style="width:'+(100-pc).toFixed(1)+'%"></i></div>'
    +'<div class="st2-ls">'+col(oI,'Dans tes horaires · '+oI.n,'l')+col(oH,'Hors horaires · '+oH.n,'s')+'</div>';
  var det='<p class="st2-mini-p">Fenêtres lues (heure de Paris) : '+H.fens.map(a2E).join(' · ')+'.'+(H.sans?' '+a2Plur(H.sans,'trade')+' sur des comptes sans horaire ne compte'+(H.sans>1?'nt':'')+' pas ici.':'')+'</p><div class="st2-bl-pied">'+btn+'</div>';
  return st2BlocHTML({id:'st2-b-hor',ico:'bouclier',titre:'Tes horaires de la Discipline',ech:st2EchHTML(H.n,'trade'),lec:lec,lecSr:lecSr,corps:corps,det:det});
}
/* 10.3 Les jours de la semaine */
function st2JoursBloc(D){
  var S=D.S, col=st2JoursLots(D), mob=st2Mobile(), best=null, pire=null;
  col.forEach(function(o){if(o.n&&o.net>0&&(!best||o.net>best.net))best=o;if(o.n&&o.net<0&&(!pire||o.net<pire.net))pire=o});
  var cols=col.map(function(o){
    var jl=ST2_JOURS[o.w], jal=(S.jalJour&&S.jalJour[o.w])||{crame:0,valide:0,payout:0};
    var bj=null,pj=null;o.l.forEach(function(j){if(!bj||j.v>bj.v)bj=j;if(!pj||j.v<pj.v)pj=j});
    var tip='<div class="a2-tt-h"><b>'+st2Cap(jl)+(o.w===1?' (et dimanche)':'')+'</b>'+(o.n?' <b class="'+st2Sgn(o.net)+'">'+st2M(o.net,true)+'</b>':'')+'</div>'
      +(o.n?'<div>'+a2Plur(o.n,'journée')+' · '+st2Pct(o.taux)+' vertes · espérance '+st2M(o.esper,true)+' par journée</div><div>Meilleure '+st2M(bj.v,true)+' · pire '+st2M(pj.v,true)+'</div>':'<div>Aucune journée.</div>')
      +'<em>'+(jal.crame?a2Plur(jal.crame,'compte cramé','comptes cramés')+' · ':'')+(jal.valide?a2Plur(jal.valide,'validation')+' · ':'')+(jal.payout?a2Plur(jal.payout,'payout')+' · ':'')+(o.w===1?'Les séances du dimanche se rangent avec le lundi.':'Tous comptes additionnés.')+'</em>';
    return {v:o.net,n:o.n,cls:o===best?'top':o===pire?'pire':'',tip:tip,aria:st2Cap(jl)+', '+(o.n?st2M(o.net,true):'aucune journée')};
  });
  var labs=col.map(function(o){
    return '<div class="st2-jw'+(o===best?' best':'')+(o===pire?' pire':'')+'"><span class="st2-jw-l">'+st2Cap(ST2_JOURS[o.w].slice(0,3))+'</span>'
      +'<b class="'+st2Sgn(o.net)+'">'+(o.n?(mob?st2Ks(o.net):st2M(o.net,true)):'—')+'</b>'
      // (la part de vertes et le nombre de journées : dans la bulle de la colonne, et lus par un lecteur d'écran)
      +'<em class="st2-sr">'+(o.n?st2Pct(o.taux)+' vertes, '+a2Plur(o.n,'journée'):'aucune journée')+'</em></div>';
  }).join('');
  var ph=best?'Ton meilleur jour : <b>le '+ST2_JOURS[best.w]+'</b> (<b class="st2-up">'+st2M(best.net,true)+'</b>).':'Aucun jour de la semaine n’est dans le vert.';
  if(pire)ph+=' Le '+ST2_JOURS[pire.w]+' te coûte <b class="st2-dn">'+st2M(-pire.net)+'</b>.';
  return st2BlocHTML({id:'st2-b-jours',ico:'cal',titre:'Les jours de la semaine',ech:st2EchHTML(D.J.length,'journée'),lec:ph,
    corps:st2DivHTML(cols,{aria:'Net par jour de la semaine',cls:'st2-jw-gr',pas:60})+'<div class="st2-dg-x st2-jws">'+labs+'</div>'});
}
/* 10.4 Les jours d'annonce, face aux jours calmes */
function st2AnnoncesBloc(D){
  if(typeof macroDe!=='function')return '';
  var ann=[], calme=[], parT={}, mil=D.S.milJour||{};
  D.J.forEach(function(j){var m=macroDe(j.iso);if(m===null)return;(m.length?ann:calme).push(j);m.forEach(function(t){(parT[t]=parT[t]||[]).push(j)})});
  if(!ann.length)return '';
  var bloc=function(l,titre,cls){
    var o=st2Lot(l,function(j){return j.v}), cr=l.filter(function(j){return mil[j.iso]&&mil[j.iso].crame&&mil[j.iso].crame.length}).length;
    var crT=!l.length?'aucune journée':cr?cr+' journée'+(cr>1?'s':'')+' sur '+l.length+' avec un compte cramé':'aucun compte cramé';
    return '<div class="st2-an-c '+cls+'"'+st2Tip(st2LotTip(titre,o,'journée')+'<em>'+st2Cap(crT)+'</em>')+' tabindex="0"><em>'+titre+'</em><b class="'+st2Sgn(o.esper)+'">'+(l.length?st2M(o.esper,true):'—')+'</b><span>par journée · '+st2Pct(o.taux)+' vertes</span>'
      +'<span class="st2-sr">'+crT+'</span></div>';
  };
  var oA=st2Lot(ann,function(j){return j.v}), oC=st2Lot(calme,function(j){return j.v});
  // Le verbe suit les signes : une journée qui perd ne « réussit » pas.
  // (la forme simplifiée : le verdict en vue ; les deux montants sont dans les deux colonnes juste dessous)
  var a=oA.esper, c=oC.esper, ph, phSr='';
  if(!calme.length)ph='Seules des journées d’annonce '+D.B.sur+'.';
  else if(a>=c){ph=a>=0?'Les jours d’annonce <b>te réussissent</b>.':'Les jours d’annonce te coûtent moins.';
    phSr=a>=0?st2M(a,true)+' par journée, contre '+st2M(c,true)+' les jours calmes.':st2M(-a)+' par journée, contre '+st2M(-c)+' les jours calmes.'}
  else if(a<0){ph='Les jours d’annonce te coûtent <b class="st2-dn">'+st2M(-a)+'</b> par journée.';
    phSr=c<0?'Contre '+st2M(-c)+' les jours calmes.':'Les jours calmes rapportent '+st2M(c,true)+'.'}
  else{ph='Les jours d’annonce rapportent moins.';phSr=st2M(a,true)+' par journée, contre '+st2M(c,true)+' les jours calmes.'}
  var pills=(typeof MACRO_TYPES!=='undefined'?MACRO_TYPES:[]).filter(function(t){return parT[t.id]}).map(function(t){
    var o=st2Lot(parT[t.id],function(j){return j.v});
    return '<span class="st2-mac"'+st2Tip(st2LotTip(t.l+' · '+t.sub,o,'journée'))+' tabindex="0" data-casse="non"><b>'+t.l+'</b><i class="'+st2Sgn(o.net)+'">'+st2M(o.net,true)+'</i><em>'+o.n+' j</em></span>';
  }).join('');
  return st2BlocHTML({id:'st2-b-annonces',ico:'annonce',titre:'Les jours d’annonce',ech:st2EchHTML(ann.length,'journée',10),lec:ph,lecSr:phSr,
    corps:'<div class="st2-an2">'+bloc(ann,'Jours d’annonce','a')+bloc(calme,'Jours calmes','c')+'</div><div class="st2-macs">'+pills+'</div>',
    det:'<em class="st2-note">Calendrier des annonces (CPI, PPI, NFP, FOMC) tenu jusqu’au 31 décembre 2026 ; les journées hors calendrier ne comptent pas ici.</em>'});
}

/* ─── 11. Rubrique « Mes erreurs qui coûtent » ─── */
function st2RubErreurs(D){
  if(D.periodeVide)return st2Rub(D,'erreurs','',st2VideRub(D,'Rien '+D.B.sur));
  var g=[];
  if(D.T.length)g.push(st2NbBloc(D));
  g.push(st2PerteBloc(D));
  if(D.T.length){g.push(st2DureeBloc(D));g.push(st2TailleBloc(D))}
  g.push(st2DllBloc(D));
  g.push(st2DiscBloc(D));
  var no=st2NoteBloc(D);if(no)g.push(no);
  var pa=st2ParalBloc(D);if(pa)g.push(pa);
  var blocs=st2ListeBloc(D)+(D.T.length?'':st2SansTradesHTML(D,'le nombre de trades par séance, la revanche, les perdants qu’on laisse courir, la taille'))
    +'<div class="st2-grille">'+g.join('')+'</div>';
  return st2Rub(D,'erreurs','','<div class="st2-blocs">'+blocs+'</div>');
}
/* 11.1 Le classement : chaque erreur chiffrée, de la plus chère à la moins chère (pondérée par son échantillon),
   avec sa preuve, son geste, sa règle ; puis ce qui marche, à garder. */
function st2CtsBascule(){ST2.cts=ST2.cts?0:1;st2Garder();st2BlocMaj('st2-b-liste',st2ListeBloc)}
function st2ListeBloc(D){
  var K=D.cts||{fuites:[],forces:[],pistes:[],tous:[]}, L=K.fuites.concat(K.pistes), idx=function(c){return K.tous.indexOf(c)}, lim=ST2.cts?L.length:4;
  var ligne=function(c,r){
    var f=c.fig||{v:c.type==='fuite'?st2M(-(c.impact||0)):st2M(c.impact||0,true)};
    var cls=st2CtCls(f);
    // (la forme simplifiée : le titre, le geste, le chiffre et les actions en vue ; la preuve dans la bulle du titre)
    return '<li class="st2-err-l '+c.type+'"><span class="st2-err-n" aria-hidden="true">'+(c.type==='force'?st2Ico('force'):r)+'</span>'
      +'<div class="st2-err-c"><b class="st2-err-t st2-tt-t"'+st2Tip('<div class="a2-tt-h"><b>'+a2E(c.titre)+'</b></div><div>'+a2E(c.preuve)+'</div>')+' tabindex="0">'+st2Nw(a2E(c.titre))+'</b><span class="st2-err-p st2-sr">'+st2Nw(a2E(c.preuve))+'</span>'
      +(c.action?'<span class="st2-err-a">À faire : '+st2Nw(a2E(st2Min(c.action.replace(/\.$/,''))))+'</span>':'')+'</div>'
      +'<div class="st2-err-v"><b class="'+cls+'">'+f.v+'</b>'+(f.u?'<em>'+a2E(f.u)+'</em>':'')+'</div>'
      +'<div class="st2-err-b">'+st2CtFiable(c)+st2CtBouton(c,idx(c),true)+st2CtLien(c)+'</div></li>';
  };
  var lec, lecX='', corps='';
  if(!L.length){
    lec=D.T.length>=ST2_SEUIL.trade[1]?'<b>Aucune erreur chiffrée</b> '+D.B.sur+' : aucun réflexe ne te coûte assez pour être signalé.'
      :'Aucune erreur chiffrée pour l’instant : un constat demande assez de cas (souvent 10 à 15 trades, ou 4 journées) pour être écrit.';
  }else{
    // Le mode d'emploi du classement : dans la bulle du titre (la liste se lit d'elle-même).
    lec='';lecX='Classées de la plus chère à la moins chère, chacune avec sa preuve et le geste qui la vise. Une erreur lue sur moins de 30 cas reste « à confirmer ».';
    corps='<ol class="st2-err">'+L.slice(0,lim).map(function(c,i){return ligne(c,i+1)}).join('')+'</ol>'
      +(L.length>4?'<div class="st2-err-pied"><button type="button" class="a2-lien st2-lien" aria-expanded="'+(ST2.cts?'true':'false')+'" onclick="st2CtsBascule()">'+(ST2.cts?'Replier':'Voir les '+(L.length-4)+' autre'+(L.length-4>1?'s':''))+'</button></div>':'');
  }
  if(K.forces.length)corps+='<h4 class="st2-err-h">Ce qui marche, à garder</h4><ol class="st2-err forces">'+K.forces.slice(0,3).map(function(c){return ligne(c,'')}).join('')+'</ol>';
  return st2BlocHTML({id:'st2-b-liste',ico:'fuite',titre:'Le classement de tes erreurs'+(L.length?' <span class="a2-n">'+L.length+'</span>':''),lec:lec,lecX:lecX,corps:corps,cls:'st2-b-liste'});
}
/* 11.2 Combien de trades par séance : le sur-trading (selon le nombre de trades), le rang du trade. */
function st2NbBloc(D){
  var S=st2Surtrading(D), T=D.T, lec;
  if(S.ok.length<2)lec='Pas encore assez de séances pour comparer ('+a2Plur(S.n,'séance')+' : il en faut '+S.min+' par groupe).';
  else if(S.best&&S.pire&&S.best!==S.pire&&S.pire.esper<0&&S.pire.de>S.best.de)
    lec=S.best.esper>0.005?'Tes séances de '+S.best.lib+' rapportent <b class="st2-up">'+st2M(S.best.esper,true)+'</b> en moyenne ; celles de '+S.pire.lib.toLowerCase()+' coûtent <b class="st2-dn">'+st2M(-S.pire.esper)+'</b>.'
      :'Tes séances de '+S.pire.lib.toLowerCase()+' coûtent <b class="st2-dn">'+st2M(-S.pire.esper)+'</b> en moyenne, celles de '+S.best.lib+' '+(S.best.esper<-0.005?st2M(-S.best.esper):'rien')+'.';
  else if(S.ok.every(function(o){return o.esper>0}))lec='<b>Ton résultat tient</b> quel que soit le nombre de trades de la séance.';
  else if(S.ok.every(function(o){return o.esper<0}))lec='<b>Tes séances perdent</b> en moyenne, quel que soit leur nombre de trades.';
  else lec='Tes meilleures séances comptent '+S.best.lib+' ('+st2M(S.best.esper,true)+' en moyenne).';
  var lecX='En moyenne, '+st2Nb(S.moy,1)+' trades par séance.';
  var bR=[1,2,3,4,5].map(function(r){var l=T.filter(function(t){return r<5?t.rang===r:t.rang>=5});var o=st2Lot(l);o.r=r;return o}).filter(function(o){return o.n});
  var em=function(o){return a2Plur(o.n,'trade')+' · '+st2Pct(o.taux)};
  var cR=null;((D.cts&&D.cts.tous)||[]).forEach(function(c){if(c.id==='rang')cR=c});
  var ph2=cR?'À partir de ton '+st2Rangs(cR.k)+' trade, tu perds <b class="st2-dn">'+st2M(-st2Lot(T.filter(function(t){return t.rang>=cR.k})).net)+'</b>.'
    :bR.every(function(o){return o.esper>0})?'Ton espérance reste positive quel que soit le rang du trade.':'';
  var corps='<div class="st2-duo2"><div class="st2-sub"><h4>Selon le nombre de trades de la séance <small>par séance</small></h4>'
      +st2DvHTML(S.G.map(function(o){return {lib:o.lib,em:a2Plur(o.n,'séance')+' · '+st2Pct(o.taux)+' vertes',v:o.esper,val:st2Mt(o.esper),u:'/séance',peu:o.n<S.min,
        tip:st2LotTip('Séances de '+o.lib.toLowerCase(),o,'séance')}}))+'</div>'
    +'<div class="st2-sub"><h4>Selon le rang du trade <small>par trade</small></h4>'+(ph2?'<p class="st2-lec st2-lec2">'+st2Nw(ph2)+'</p>':'')
      +st2DvHTML(bR.map(function(o){var lib=o.r<5?st2Rangs(o.r)+' trade':'5e et plus';
        return {lib:lib,em:em(o),v:o.esper,val:st2Mt(o.esper),u:'/trade',peu:o.n<ST2_SEUIL.trade[0],tip:st2LotTip(lib,o)+'<em>La barre montre l’espérance par trade.</em>'}}))+'</div></div>';
  return st2BlocHTML({id:'st2-b-nb',ico:'nombre',titre:'Combien de trades par séance ?',ech:st2EchHTML(S.n,'séance'),lec:lec,lecX:lecX,corps:corps,cls:'large'});
}
/* 11.3 Après une perte : la revanche (moins de 2 min), à froid, après un gain ; le lendemain d'une journée rouge. */
function st2PerteBloc(D){
  var T=D.T, S=D.S, par=(D.mq&&D.mq.par)||st2ParSeance(T), chaud=[], froid=[], apG=[];
  Object.keys(par).forEach(function(k){var l=par[k];l.forEach(function(t,i){if(!i)return;var pr=l[i-1];if(pr.net<0){(t.rev?chaud:froid).push(t)}else if(pr.net>0)apG.push(t)})});
  var bP=[['Juste après une perte',chaud,'moins de 2 min après un perdant'],['Après une perte, à froid',froid,'2 min ou plus après un perdant'],['Après un gain',apG,'le trade suivant un gagnant']]
    .filter(function(x){return x[1].length}).map(function(x){var o=st2Lot(x[1]);return {lib:x[0],em:a2Plur(o.n,'trade')+' · '+st2Pct(o.taux),v:o.esper,val:st2Mt(o.esper),u:'/trade',peu:o.n<5,tip:st2LotTip(x[0],o)+'<em>'+x[2]+' · espérance par trade</em>'}});
  var ap=S.chrono&&S.chrono.apres, apr='';
  if(ap&&(ap.perte.n||ap.gain.n))apr='<p class="st2-mp-x">La journée après une journée rouge : <b class="'+st2Sgn(ap.perte.n?ap.perte.som:0)+'">'+(ap.perte.n?st2M(ap.perte.som/ap.perte.n,true):'—')+'</b> en moyenne ('+ap.perte.n+') · après une verte : <b class="'+st2Sgn(ap.gain.n?ap.gain.som:0)+'">'+(ap.gain.n?st2M(ap.gain.som/ap.gain.n,true):'—')+'</b> ('+ap.gain.n+')</p>';
  var oc=st2Lot(chaud), lec, lecX='';
  if(!T.length)lec=ap&&ap.perte.n>=3?'Le lendemain d’une journée rouge, tu fais '+st2M(ap.perte.som/ap.perte.n,true)+' en moyenne'+(ap.gain.n?', contre '+st2M(ap.gain.som/ap.gain.n,true)+' après une verte':'')+'.':'Pas encore assez de journées pour lire ce qui suit une perte.';
  else if(!chaud.length)lec='<b>Aucun trade de revanche</b> : jamais d’entrée moins de 2 minutes après un perdant.';
  else{lec=a2Plur(chaud.length,'trade')+' de revanche : <b class="'+st2Sgn(oc.net)+'">'+st2M(oc.net,true)+'</b>, '+st2Pct(oc.taux)+' gagnés'+(oc.net<0?' — c’est la revanche qui coûte.':'.');
    lecX='Un trade de revanche : pris moins de 2 minutes après un perdant.'}
  return st2BlocHTML({id:'st2-b-perte',ico:'fuite',titre:'Après une perte',ech:T.length?st2EchHTML(chaud.length+froid.length,'trade',20):'',lec:lec,lecX:lecX,corps:(bP.length?st2DvHTML(bP):'')+apr});
}
/* 11.4 Couper les gagnants, laisser courir les perdants ? (durées médianes, espérance selon la durée) */
function st2DureeBloc(D){
  var Du=st2Durees(D), min=ST2_SEUIL.trade[0], lec, lecSr='';
  if(Du.g<min||Du.p<min)lec='Trop peu de '+(Du.g<Du.p?'gagnants':'perdants')+' pour comparer les durées ('+Math.min(Du.g,Du.p)+') : il en faut '+min+'.';
  else{
    // (la forme simplifiée : le verdict en vue ; les deux durées sont sur les barres juste dessous)
    lecSr=st2Duree(Du.mg)+' pour un gagnant, '+st2Duree(Du.mp)+' pour un perdant.';
    lec=Du.ratio>=1.3?'Tu gardes tes perdants <b class="st2-dn">'+st2Nb(Du.ratio,1)+'× plus longtemps</b> que tes gagnants : tu laisses courir ce qui perd.'
      :Du.ratio<=0.77?'<b>Tu coupes vite ce qui perd</b>.'
      :'Gagnants et perdants durent à peu près autant.';
  }
  var mx=Math.max(Du.mg||0,Du.mp||0,1);
  var hb=Du.mg!=null||Du.mp!=null?'<div class="st2-hb" role="img" aria-label="'+a2E('Durée médiane : '+(Du.mg!=null?st2Duree(Du.mg):'—')+' pour un gagnant, '+(Du.mp!=null?st2Duree(Du.mp):'—')+' pour un perdant')+'">'
    +'<div class="st2-hb-l"><span>Gagnant</span><span class="st2-hb-p"><i class="g" style="width:'+((Du.mg||0)/mx*100).toFixed(1)+'%"></i></span><b>'+(Du.mg!=null?st2Duree(Du.mg):'—')+'</b></div>'
    +'<div class="st2-hb-l"><span>Perdant</span><span class="st2-hb-p"><i class="p" style="width:'+((Du.mp||0)/mx*100).toFixed(1)+'%"></i></span><b>'+(Du.mp!=null?st2Duree(Du.mp):'—')+'</b></div></div>':'';
  var corps=hb+'<h4 class="st2-sub-h">Ce que vaut un trade selon sa durée <small>par trade</small></h4>'
    +st2DvHTML(Du.B.map(function(o){return {lib:o.lib,em:a2Plur(o.n,'trade')+' · '+st2Pct(o.taux),v:o.esper,val:st2Mt(o.esper),u:'/trade',peu:o.n<min,tip:st2LotTip(o.lib,o)+'<em>La barre montre l’espérance par trade.</em>'}}));
  return st2BlocHTML({id:'st2-b-duree',ico:'horloge',titre:'Tes perdants durent-ils plus longtemps ?',ech:st2EchHTML(Math.min(Du.g,Du.p),'trade'),lec:lec,lecSr:lecSr,corps:corps});
}
/* 11.5 La taille : le résultat selon le nombre de contrats ; la taille qui grossit juste après une perte. */
function st2TailleBloc(D){
  var TG=st2Tailles(D), min=ST2_SEUIL.trade[0], ok=TG.G.filter(function(o){return o.n>=min}), best=null, pire=null, lec;
  ok.forEach(function(o){if(!best||o.esper>best.esper)best=o;if(!pire||o.esper<pire.esper)pire=o});
  if(TG.G.length<2)lec='Une seule taille '+D.B.sur+' : '+(TG.G[0]?TG.G[0].lib+' ('+a2Plur(TG.G[0].n,'trade')+')':'—')+'.';
  else if(ok.length<2)lec='Trop peu de trades par taille pour comparer (il en faut '+min+' par taille).';
  else if(pire&&best&&pire!==best&&pire.esper<0&&pire.de>best.de)lec='Plus gros, tu perds : à '+pire.lib+', <b class="st2-dn">'+st2M(pire.esper,true)+'</b> par trade ('+st2Pct(pire.taux)+' gagnés), contre '+st2M(best.esper,true)+' à '+best.lib+'.';
  else if(ok.every(function(o){return o.esper>0}))lec='<b>Ton résultat tient</b> quelle que soit ta taille.';
  else lec='Ta meilleure taille : <b class="st2-up">'+best.lib+'</b> ('+st2M(best.esper,true)+' par trade, '+st2Pct(best.taux)+' gagnés).';
  var gr=TG.apres?(TG.gros.length?'Après une perte, tu as grossi ta taille <b class="'+(TG.oG.net<0?'st2-dn':'st2-eq')+'">'+TG.gros.length+' fois sur '+TG.apres+'</b> : '+st2M(TG.oG.net,true)+' sur ces trades.'
    :'<b>Après une perte, tu n’as jamais grossi ta taille</b> ('+a2Plur(TG.apres,'trade')+' pris après un perdant).'):'';
  var corps=(gr?'<p class="st2-lec st2-lec2">'+st2Nw(gr)+'</p>':'')
    +st2DvHTML(TG.G.map(function(o){return {lib:o.lib,em:a2Plur(o.n,'trade')+' · '+st2Pct(o.taux),v:o.esper,val:st2Mt(o.esper),u:'/trade',peu:o.n<min,
      tip:st2LotTip(o.lib,o)+(o.parCtr!=null?'<div>Par contrat : '+st2M(o.parCtr,true)+'</div>':'')+'<em>La barre montre l’espérance par trade.</em>'}}));
  return st2BlocHTML({id:'st2-b-taille',ico:'taille',titre:'Ta taille de position',ech:st2EchHTML(D.T.length,'trade'),lec:lec,corps:corps});
}
/* 11.6 La perte max du jour : chaque séance d'un compte qui en a une, la part de la limite prise
   (au pire point réalisé de la journée). */
function st2DllBloc(D){
  var DL=st2Dll(D), B=D.B;
  if(!DL.comptes)return st2BlocHTML({id:'st2-b-dll',ico:'stop',titre:'Ta perte max du jour',lec:'Aucune perte max du jour réglée sur tes comptes : rien à mesurer ici.',lecX:'Elle se règle à la création du compte (ou dans ses règles).'});
  if(!DL.L.length)return st2BlocHTML({id:'st2-b-dll',ico:'stop',titre:'Ta perte max du jour',lec:'Aucune séance '+B.sur+' sur un compte qui a une perte max du jour.'});
  var n=DL.L.length, np=DL.proche.length, nd=DL.dep.length, P=DL.pire, lec;
  if(!np&&!nd)lec='<b>Jamais au-delà de 80\u00a0%</b> de ta perte max du jour, sur '+a2Plur(n,'séance')+(P&&P.u>0?' ; ta pire séance en a pris '+st2Pct(P.u*100)+'.':'.');
  else lec='Sur '+a2Plur(n,'séance')+', '+(np?'tu as frôlé ta perte max du jour <b class="st2-eq">'+np+' fois</b> (plus de 80\u00a0%)':'')+(np&&nd?' et ':'')+(nd?'tu l’as atteinte ou dépassée <b class="st2-dn">'+nd+' fois</b>':'')+'.';
  // Le ruban : une barre par séance, à la part de la limite prise ; les repères à 80 % et 100 %.
  var bars=DL.L.map(function(o){
    var u=Math.max(0,o.u), h=Math.min(1.2,u)/1.2*100, cl=u>=1?'p':u>=.8?'o':'n';
    return '<i class="'+cl+'" style="--h:'+Math.max(u>0?3:0,h).toFixed(1)+'%"'+st2Tip('<div class="a2-tt-h"><b class="'+(u>=1?'st2-dn':'')+'">'+st2Pct(u*100)+' de la limite</b></div><div>'+st2Jour(o.iso)+' · '+a2E(o.nom)+'</div><em>Résultat '+st2M(o.pl,true)+(o.intra?' · pire point '+st2M(o.bas,true):'')+' · limite '+st2M(o.dll)+'</em>')+' tabindex="0" aria-label="'+a2E(st2Jour(o.iso)+', '+o.nom+', '+st2Pct(u*100)+' de la perte max du jour')+'"></i>';
  }).join('');
  var corps='<div class="st2-dll" data-carre><div class="st2-dll-z"><i class="st2-dll-r r80" style="bottom:'+(80/1.2).toFixed(2)+'%"><em>80\u00a0%</em></i><i class="st2-dll-r r100" style="bottom:'+(100/1.2).toFixed(2)+'%"><em>100\u00a0%</em></i>'
    +'<div class="st2-dll-b'+(n>60?' dense':'')+'">'+bars+'</div></div></div>';
  var L=DL.proche.concat(DL.dep).sort(function(a,b){return b.u-a.u}).slice(0,8);
  var det=(L.length?'<ol class="st2-dll-l">'+L.map(function(o){return '<li><b>'+st2JourCourt(o.iso)+'</b><span>'+a2E(o.nom)+'</span><em class="'+(o.u>=1?'st2-dn':'st2-eq')+'">'+st2Pct(o.u*100)+'</em><span>'+st2M(o.intra?o.bas:o.pl,true)+' sur '+st2M(o.dll)+'</span></li>'}).join('')+'</ol>':'')
    +'<em class="st2-note">Sur le résultat réalisé : les trades fermés, dans l’ordre de la séance (une position encore ouverte a pu aller plus loin). Chaque compte avec sa propre limite.</em>';
  return st2BlocHTML({id:'st2-b-dll',ico:'stop',titre:'Ta perte max du jour',ech:st2EchHTML(n,'séance'),lec:lec,corps:corps,det:det});
}
/* 11.7 Quand tu tiens tes règles (le bilan du soir de la Discipline) */
function st2DiscBloc(D){
  var DS=st2DscJours(D), pj={parfait:[],tenu:[],sans:[]};
  D.J.forEach(function(j){pj[DS[j.iso]||'sans'].push(j)});
  var btn='<div class="st2-bl-pied"><button type="button" class="a2-btn" onclick="switchView(\'risk\')">'+st2Ico('bouclier')+'Ouvrir la Discipline</button></div>';
  // (la forme simplifiée : la note sur les dates, et le conseil, dans la bulle du titre)
  var dates='La date de la séance est celle du relevé ; le bilan est daté à Paris.';
  if(pj.parfait.length+pj.tenu.length<3)return st2BlocHTML({id:'st2-b-disc',ico:'bouclier',titre:'Quand tu tiens tes règles',
    lec:'Trop peu de bilans du soir pour comparer ('+(pj.parfait.length+pj.tenu.length)+' sur '+a2Plur(D.J.length,'journée')+').',
    lecX:['Coche ta Discipline chaque soir, et tes journées parfaites se compareront aux autres.',dates],corps:btn});
  var lj=[['Journées parfaites',pj.parfait,'toutes les cases cochées, ou « Respecté »'],['Bilan fait, pas parfaites',pj.tenu,'un bilan, mais des cases manquent'],['Sans bilan',pj.sans,'aucun bilan du soir']]
    .filter(function(x){return x[1].length}).map(function(x){var o=st2Lot(x[1],function(j){return j.v});
      return {lib:x[0],em:a2Plur(o.n,'journée')+' · '+st2Pct(o.taux)+' vertes',v:o.esper,val:st2Mt(o.esper),u:'/journée',peu:o.n<3,tip:st2LotTip(x[0],o,'journée')+'<em>'+x[2]+'</em>'}});
  var oPa=st2Lot(pj.parfait,function(j){return j.v}), oNo=st2Lot(pj.tenu.concat(pj.sans),function(j){return j.v});
  var phD=pj.parfait.length&&oNo.n?(oPa.esper>oNo.esper?'Tes journées parfaites '+(oPa.esper<0&&oNo.esper<0?'te coûtent <b class="st2-up">'+st2M(oPa.esper-oNo.esper)+'</b> de moins':'rapportent <b class="st2-up">'+st2M(oPa.esper-oNo.esper)+'</b> de plus')+' en moyenne ('+st2M(oPa.esper,true)+' contre '+st2M(oNo.esper,true)+').':'Tes journées parfaites ne font pas mieux que les autres '+D.B.sur+'.'):'Ce que vaut une journée selon ton bilan du soir.';
  return st2BlocHTML({id:'st2-b-disc',ico:'bouclier',titre:'Quand tu tiens tes règles',ech:st2EchHTML(pj.parfait.length+pj.tenu.length,'journée'),lec:phD,lecX:dates,corps:st2DvHTML(lj)+btn});
}
/* 11.8 Ta note dit-elle vrai ? */
function st2NoteBloc(D){
  var S=D.S;if(!(S.noteN>=5&&S.notes))return '';
  var tr=[[0,3,'Notées 1 à 3'],[3,6,'Notées 4 à 6'],[6,10,'Notées 7 à 10']].map(function(x){
    var l=S.notes.slice(x[0],x[1]), n=st2Sum(l,function(o){return o.n}), net=st2Sum(l,function(o){return o.net}), pos=st2Sum(l,function(o){return o.pos});
    return {lib:x[2],n:n,net:net,taux:n?pos/n*100:null,esper:n?net/n:0}}).filter(function(x){return x.n});
  var aN=(S.apresNote||[]).filter(function(x){return x.n}).map(function(x){return {lib:'Après '+x.l,em:a2Plur(x.n,'séance'),v:x.som/x.n,val:st2Mt(x.som/x.n),u:'/séance',peu:x.n<3,
    tip:'<div class="a2-tt-h"><b>La séance d’après</b></div><div>Après '+x.sub+' (note '+x.l+') : '+st2M(x.som/x.n,true)+' en moyenne.</div><em>'+a2Plur(x.n,'séance')+' · '+x.pos+' verte'+(x.pos>1?'s':'')+'</em>'}});
  var hi=tr[tr.length-1], lo=tr[0];
  // (la forme simplifiée : le verdict en vue ; les deux montants sont sur les lignes juste dessous)
  var cmpN=st2M(hi.esper,true)+' par séance pour les mieux notées, contre '+st2M(lo.esper,true)+' pour les moins bien notées.';
  var phN=tr.length>=2?(hi.esper>lo.esper?'<b>Oui</b> : tes séances bien notées '+(hi.esper>=0&&lo.esper>=0?'rapportent plus':hi.esper<0?'perdent moins':'sont dans le vert, les mal notées dans le rouge')+'.':'<b>Pas vraiment</b> : tes séances bien notées ne font pas mieux.'):'Ce que vaut une séance selon la note que tu lui donnes.';
  return st2BlocHTML({id:'st2-b-note',lecSr:tr.length>=2?cmpN:'',ico:'note',titre:'Ta note dit-elle vrai ?',ech:st2EchHTML(S.noteN,'séance'),lec:phN,
    corps:st2DvHTML(tr.map(function(x){return {lib:x.lib,em:a2Plur(x.n,'séance')+' · '+st2Pct(x.taux)+' vertes',v:x.esper,val:st2Mt(x.esper),u:'/séance',peu:x.n<3,
      tip:'<div class="a2-tt-h"><b>'+x.lib+'</b></div><div>'+a2Plur(x.n,'séance')+' · '+st2Pct(x.taux)+' vertes · net <b class="'+st2Sgn(x.net)+'">'+st2M(x.net,true)+'</b></div><em>Espérance '+st2M(x.esper,true)+' par séance</em>'}}))
      +(aN.length?'<p class="st2-mp-x">Et la séance d’après :</p>'+st2DvHTML(aN):'')});
}
/* 11.9 Plusieurs comptes le même jour : te disperser coûte-t-il ? */
function st2ParalBloc(D){
  var S=D.S;if(!(D.J.some(function(j){return j.n>=2})&&S.paral))return '';
  var L=S.paral.filter(function(x){return x.n}), un=L[0], plus=L.slice(1), oP=plus.length?{n:st2Sum(plus,function(x){return x.n}),som:st2Sum(plus,function(x){return x.som})}:null;
  var lec=un&&oP&&un.n>=3&&oP.n>=3?(oP.som/oP.n<un.som/un.n?'Quand tu mènes plusieurs comptes le même jour, une journée vaut <b class="st2-dn">'+st2M(oP.som/oP.n,true)+'</b> en moyenne, contre '+st2M(un.som/un.n,true)+' avec un seul.'
      :'Mener plusieurs comptes le même jour <b>ne te coûte pas plus</b> : '+st2M(oP.som/oP.n,true)+' par journée, contre '+st2M(un.som/un.n,true)+' avec un seul.')
    :'Ce que rapporte une journée selon le nombre de comptes menés.';
  return st2BlocHTML({id:'st2-b-paral',ico:'pile',titre:'Plusieurs comptes le même jour',lec:lec,
    corps:st2DvHTML(L.map(function(x){
      return {lib:x.l,em:a2Plur(x.n,'journée')+' · '+Math.round(x.pos/x.n*100)+'\u00a0% vertes',v:x.som/x.n,val:st2Mt(x.som/x.n),u:'/journée',peu:x.n<3,
        tip:'<div class="a2-tt-h"><b>'+x.l+'</b></div><div>'+a2Plur(x.n,'journée')+' · net <b class="'+st2Sgn(x.som)+'">'+st2M(x.som,true)+'</b></div><em>'+st2M(x.som/x.n,true)+' par journée · '+Math.round(x.pos/x.n*100)+'\u00a0% vertes</em>'}}))});
}

/* ─── 12. Rubrique « Mes comptes et prop firms » ─── */
function st2Issues(data,B,I){
  var A=data.accounts||{}, out=[], auj=todayISO();
  var dans=function(iso){iso=String(iso||'').slice(0,10);return !!iso&&iso<=auj&&(!B.de||(iso>=B.de&&iso<=B.a))};
  Object.keys(A).forEach(function(k){
    var a=A[k];if(!a)return;
    var ph=typeof dscPhaseDe==='function'?dscPhaseDe(a):(a.phase||'challenge'), net=0, nS=0, conc=!B.de;
    ['challenge','funded'].forEach(function(p){var pd=a[p];if(!pd)return;
      (pd.days||[]).forEach(function(x){var iso=String(x.date||'').slice(0,10), pl=parseFloat(x.pl)||0;
        if(B.de?dans(iso):(iso||pl||x.status)){net+=pl;nS++}});
      if(!conc&&typeof payoutsListe==='function')payoutsListe(pd).forEach(function(x){if(dans(x.date))conc=true});
    });
    if(!conc&&(nS||dans(a.createdAt)||dans(a.passedAt)||dans(a.blownAt)||(a.payoutSorti&&dans(a.payoutAt))))conc=true;
    if(!conc)return;
    var nm=typeof nomCompte==='function'?nomCompte(a):k;
    var ix=I[String(k).toLowerCase()]||I[String(nm).toLowerCase()]||{};
    var o={cle:k,ph:ph,nom:nm,firme:a.propFirm&&a.propFirm!=='—'?a.propFirm:'',net:net,nS:nS,taille:Number(a.size)||0,val:false,cram:false,paye:false,cours:false,nPay:0,mPay:0};
    if(ph==='challenge'){o.val=!!(ix.val||a.state==='passed');o.cram=!!((ix.cram||a.state==='blown')&&!o.val)}
    else{var pl=typeof payoutsListe==='function'?payoutsListe(a.funded):[];o.paye=!!(ix.paye||pl.length>0);o.cram=!o.paye&&a.state==='blown';
      o.nPay=ix.nPay||pl.length;o.mPay=ix.mPay||st2Sum(pl,function(x){return x.montant});
      // Le registre peut nommer le compte par sa clé plutôt que par son nom : on le relit des deux façons.
      if(o.paye&&!o.nPay){var cles=[String(k).toLowerCase(),String(nm).toLowerCase()];
        ((data.accounting&&data.accounting.payouts)||[]).forEach(function(r){if(Number(r.amount)>0&&cles.indexOf(String(r.account||'').trim().toLowerCase())>=0){o.nPay++;o.mPay+=Number(r.brut)||Number(r.amount)||0}})}}
    o.cours=!o.val&&!o.cram&&!o.paye;
    out.push(o);
  });
  return out;
}
function st2Firmes(data,B,S,I){
  var C=st2Issues(data,B,I), G={};
  C.forEach(function(o){
    var g=o.firme?firmGroupOf(o.firme):'—';
    var f=G[g]=G[g]||{cle:g,nom:o.firme||'',n:0,val:0,cram:0,cramC:0,cramF:0,cours:0,paye:0,net:0,nS:0,comptes:[]};
    f.n++;f.net+=o.net;f.nS+=o.nS;f.comptes.push(o);
    if(o.val)f.val++;if(o.paye)f.paye++;if(o.cours)f.cours++;if(o.cram){f.cram++;if(o.ph==='challenge')f.cramC++;else f.cramF++}
  });
  ((S&&S.argent&&S.argent.firmes)||[]).forEach(function(r){
    var g=r.nom&&r.nom!=='Sans prop firm'?firmGroupOf(r.nom):'—', f=G[g];
    if(f){f.dep=(f.dep||0)+r.dep;f.pay=(f.pay||0)+r.pay;f.arg=true}
  });
  var L=Object.keys(G).map(function(k){return G[k]});
  L.forEach(function(f){f.reu=(f.val+f.cramC)?f.val/(f.val+f.cramC)*100:null;if(f.arg){f.netR=f.pay-f.dep;f.roi=f.dep>0?f.pay/f.dep:null}});
  L.sort(function(a,b){return b.net-a.net});
  return {comptes:C,firmes:L};
}
function st2FirmesPlus(){ST2.firmes=ST2.firmes?0:1;st2Garder();st2BlocMaj('st2-b-firmes',st2FirmesBloc)}
/* Un anneau d'issue : l'anneau d'Activité d'Apple (apAnneau). Trois états : dès qu'un compte est terminé, deux parts
   (réussis en vert, cramés en rouge) et le pourcentage au centre ; « en cours » (la piste seule, le nombre au centre,
   sans pointillés) ; aucun compte de la phase (la piste seule, le mot au centre, estompé). */
function st2AnneauHTML(o){
  var p=o.den?o.num/o.den*100:null, etat=p!=null?'pct':o.cours?'cours':'aucun';
  var anneau, aria, op={ep:12,cls:'st2-ring-g',anim:st2Anime('comptes')};
  if(etat==='pct'){
    op.c='<b class="st2-compte" data-v="'+p.toFixed(2)+'" data-f="pct">'+st2Pct(p)+'</b>';
    anneau=st2Anneau([{v:o.num,t:'pos'},{v:o.den-o.num,t:'neg'}],op);
    aria=st2Pct(p);
  }else if(etat==='cours'){
    op.c='<b class="st2-ring-n">'+o.cours+'</b><small>en cours</small>';
    anneau=st2Anneau(0,op);
    aria='aucun terminé, '+o.cours+' en cours';
  }else{
    // « Aucun challenge » sur deux lignes : le mot tient dans le disque.
    var m=String(o.aucun).split(' ');
    op.c='<small class="st2-ring-0">'+a2E(m[0])+'</small>'+(m.length>1?'<small class="st2-ring-0">'+a2E(m.slice(1).join(' '))+'</small>':'');
    anneau=st2Anneau(0,op);
    aria=o.aucun;
  }
  return '<div class="st2-ring '+o.cls+' '+etat+'"'+st2Tip(o.tip)+' tabindex="0" role="img" aria-label="'+a2E(o.lib+' : '+aria)+'">'
    +anneau+'<span class="st2-ring-l">'+o.lib+'</span><em>'+o.sub+'</em></div>';
}
function st2RubComptes(D){
  var B=D.B, F=D.F||{comptes:[],firmes:[]}, C=F.comptes, dm=D.monde==='demo';
  // (en démo, pas d'argent : pas de lien vers la comptabilité)
  var droite=dm?'':'<button type="button" class="a2-btn" onclick="switchView(\'compta-global\')">Comptabilité'+a2Ico('fleche')+'</button>';
  var blocs='';
  if(!C.length){
    var aucun=!Object.keys(D.data.accounts||{}).length;
    blocs='<div class="a2-vide st2-vide-r">'+st2Ico('compte')+'<b>'+(aucun?(dm?'Aucun compte démo':'Aucun compte suivi'):'Aucun compte '+B.sur)+'</b><span>'+(aucun?(dm?'Ajoute un compte démo pour suivre ton entraînement.':'Ajoute ton premier challenge pour suivre ce qu’il devient.'):'Aucun compte n’a été ouvert, tradé ou tranché sur cette période.')+'</span>'
      +(aucun?'<div class="st2-vide-b"><button type="button" class="a2-btn st2-or" onclick="openPhase(\''+(dm?'demo':'challenge')+'\');setTimeout(addAccount,60)">'+a2Ico('plus')+'Ajouter un compte</button></div>':'<div class="st2-vide-b"><button type="button" class="a2-btn" data-per="tout">Depuis le début</button></div>')+'</div>';
    blocs+=st2ConstBloc(D);
  }else blocs=st2IssuesBloc(D)+st2ConstBloc(D)+'<div class="st2-duo">'+st2VieBloc(D)+st2TaillesBloc(D)+'</div>'+st2FirmesBloc(D);
  return st2Rub(D,'comptes',droite,'<div class="st2-blocs">'+blocs+'</div>');
}
/* 12.1 Les issues : challenges validés, financés payés, Live payés */
function st2IssuesBloc(D){
  var B=D.B, C=D.F.comptes, mob=st2Mobile();
  var ch=C.filter(function(o){return o.ph==='challenge'}), fi=C.filter(function(o){return o.ph==='funded'}), li=C.filter(function(o){return o.ph==='live'});
  var cnt=function(l,f){return l.filter(function(o){return o[f]}).length};
  var vC=cnt(ch,'val'), cC=cnt(ch,'cram'), oC=cnt(ch,'cours');
  // En démo : tes comptes démo seulement (des challenges d'entraînement) ; ni financé, ni payout.
  if(D.monde==='demo'){
    var anD=st2AnneauHTML({cls:'or',lib:'Validés en démo',num:vC,den:vC+cC,cours:oC,aucun:'Aucun compte démo',
      sub:ch.length?(vC+cC?vC+' validé'+(vC>1?'s':'')+' · '+cC+' cramé'+(cC>1?'s':'')+(oC?' · '+oC+' en cours':''):'Aucun terminé · '+oC+' en cours'):'Aucun compte démo'+(mob?'':' '+B.sur),
      tip:'<div class="a2-tt-h"><b>Validés en démo</b></div><div>'+(vC+cC?'Validés sur les comptes démo terminés (validés + cramés) : '+vC+' / '+(vC+cC)+'.':'Aucun compte démo terminé '+B.sur+' : le taux viendra avec la première issue.')+'</div><em>'+a2Plur(oC,'compte démo','comptes démo')+' en cours, hors du taux.</em>'});
    var lecD=vC+cC?'<b class="'+(vC/(vC+cC)>=.5?'st2-up':'st2-dn')+'">'+st2Pct(vC/(vC+cC)*100)+'</b> de tes comptes démo terminés sont validés ('+vC+' sur '+(vC+cC)+').':'Aucun compte démo terminé '+B.sur+(oC?' ; '+a2Plur(oC,'compte démo','comptes démo')+' en cours':'')+'.';
    return st2BlocHTML({id:'st2-b-issues',ico:'compte',titre:'Ce que deviennent tes comptes démo',lec:lecD,corps:'<div class="st2-rings">'+anD+'</div>',cls:'large'});
  }
  var ann=[st2AnneauHTML({cls:'or',lib:'Challenges validés',num:vC,den:vC+cC,cours:oC,aucun:'Aucun challenge',
    sub:ch.length?(vC+cC?vC+' validé'+(vC>1?'s':'')+' · '+cC+' cramé'+(cC>1?'s':'')+(oC?' · '+oC+' en cours':''):'Aucun terminé · '+oC+' en cours'):'Aucun challenge'+(mob?'':' '+B.sur),
    tip:'<div class="a2-tt-h"><b>Challenges validés</b></div><div>'+(vC+cC?'Validés sur les challenges terminés (validés + cramés) : '+vC+' / '+(vC+cC)+'.':'Aucun challenge terminé '+B.sur+' : le taux viendra avec la première issue.')+'</div><em>'+a2Plur(oC,'challenge')+' en cours, hors du taux.</em>'})];
  // Un financé (ou un Live) est terminé dès qu'il a versé un payout, ou s'il a cramé sans en verser.
  var fin=function(l,lib,cls,u,aucun){var p=cnt(l,'paye'), cr=cnt(l,'cram'), co=cnt(l,'cours'), nP=st2Sum(l,function(o){return o.nPay||0}), mP=st2Sum(l,function(o){return o.mPay||0});
    return st2AnneauHTML({cls:cls,lib:lib,num:p,den:p+cr,cours:co,aucun:aucun,
      sub:l.length?(p+cr?a2Plur(nP,'payout')+' · '+st2M(mP)+' demandé'+(nP>1?'s':'')+(co?' · '+co+' en cours':''):'Aucun terminé · '+co+' en cours'):aucun+(mob?'':' '+B.sur),
      tip:'<div class="a2-tt-h"><b>'+lib+'</b></div><div>'+(p+cr?p+' '+u+' payé'+(p>1?'s':'')+' sur '+(p+cr)+' terminé'+(p+cr>1?'s':'')+' (payés ou cramés sans payout).':'Aucun '+u+' terminé '+B.sur+'.')+'</div>'+(nP?'<div>'+a2Plur(nP,'payout')+' : '+st2M(mP)+' demandé'+(nP>1?'s':'')+', retirés des comptes (avant la part de la firme).</div>':'')+'<em>'+cr+' cramé'+(cr>1?'s':'')+' sans payout · '+co+' en cours, hors du taux</em>'})};
  ann.push(fin(fi,'Financés payés','fi','financé','Aucun financé'));
  if(li.length)ann.push(fin(li,'Live payés','li','compte Live','Aucun Live'));
  var lec=vC+cC?'<b class="'+(vC/(vC+cC)>=.5?'st2-up':'st2-dn')+'">'+st2Pct(vC/(vC+cC)*100)+'</b> de tes challenges terminés sont validés ('+vC+' sur '+(vC+cC)+').':'Aucun challenge terminé '+B.sur+(oC?' ; '+a2Plur(oC,'challenge')+' en cours':'')+'.';
  var pF=cnt(fi.concat(li),'paye'), crF=cnt(fi.concat(li),'cram');
  if(pF+crF)lec+=' '+pF+' financé'+(pF>1?'s':'')+' sur '+(pF+crF)+' terminé'+(pF+crF>1?'s':'')+' '+(pF>1?'ont':'a')+' payé.';
  return st2BlocHTML({id:'st2-b-issues',ico:'compte',titre:'Ce que deviennent tes comptes',lec:lec,corps:'<div class="st2-rings">'+ann.join('')+'</div>',cls:'large'});
}
/* 12.2 La règle de constance des comptes en cours (selon la firme) */
function st2ConstBloc(D){
  var A=D.data.accounts||{}, L=st2Constance(D), actifs=((D.F&&D.F.comptes)||[]).filter(function(o){var a=A[o.cle];return a&&(a.state||'active')==='active'}).length, lim=6;
  var titre='La règle de constance';
  if(!L.length)return st2BlocHTML({id:'st2-b-const',ico:'part',titre:titre,lec:actifs?'Aucun compte en cours n’a encore de gain à juger.':'Aucun compte en cours '+D.B.sur+'.',
    lecX:actifs?'Il faut au moins deux journées tradées et un gain sur le compte.':''});
  var dessus=L.filter(function(o){return o.dessus}), connus=L.filter(function(o){return o.regle&&o.regle.v}), lec, lecX='';
  if(dessus.length)lec='<b>'+(dessus.length>1?dessus.length+' comptes en cours sont':'Un compte en cours est')+' au-dessus de la règle de constance</b> de '+(dessus.length>1?'leur':'sa')+' firme : '+dessus.slice(0,3).map(function(o){return a2E(o.nom)}).join(', ')+(dessus.length>3?'…':'')+'.';
  else if(connus.length)lec='<b>Tes comptes en cours respectent la règle de constance</b> de leur firme'+(connus.length<L.length?' (là où elle est connue)':'')+'.';
  else{lec='Ta meilleure journée face au gain de chaque compte en cours.';lecX='La règle dépend de la firme : souvent 30, 40 ou 50\u00a0%.'}
  var ligne=function(o){
    var r=o.regle, v=r&&r.v, part=o.part, f=Math.min(100,part);
    var marks=v?'<i class="st2-cs-r" style="left:'+Math.min(100,v).toFixed(1)+'%"></i>':r&&r.aucune?'':[30,40,50].map(function(x){return '<i class="st2-cs-u" style="left:'+x+'%"></i>'}).join('');
    var txt;
    if(v&&o.dessus)txt='Règle '+a2E(r.firme)+' : '+st2Pct(v)+'. Il te faudrait '+st2M(o.besoin)+' de gain au total (encore '+st2M(o.besoin-o.tot)+') sans journée plus grosse que '+st2M(o.best)+'.';
    else if(v)txt='Règle '+a2E(r.firme)+' : '+st2Pct(v)+' — '+Math.round(v-part)+' point'+(Math.round(v-part)>1?'s':'')+' de marge.';
    else if(r&&r.aucune)txt='Pas de règle de constance chez '+a2E(r.firme)+(r.formule?' pour la formule '+a2E(r.formule):'')+'.';
    else txt=part<30?'Sous 30\u00a0% : la plupart des règles passent.':part<=50?'Entre 30 et 50\u00a0% : selon la firme.':'Au-delà de 50\u00a0% : la plupart des règles bloquent.';
    var tip='<div class="a2-tt-h">'+a2Logo(o.firme)+'<b>'+a2E(o.nom)+'</b></div><div>Meilleure journée '+st2M(o.best,true)+' le '+st2Jour(o.bestIso)+', sur un gain de '+st2M(o.tot,true)+' ('+a2Plur(o.n,'journée')+(o.depuis?' depuis le payout du '+st2JourCourt(o.depuis):'')+').</div>'
      +(r&&r.txt?'<em>Comparateur : '+a2E(r.txt)+(r.formule?' · '+a2E(r.formule):'')+'</em>':'<em>Règle non reliée au comparateur : selon la firme.</em>');
    return '<div class="st2-cs'+(o.dessus?' dessus':'')+'"'+st2Tip(tip)+' tabindex="0">'+(o.firme?(fLogo(o.firme,'st2-lg')||'<span class="jd-flogo st2-lg vide"></span>'):'<span class="jd-flogo st2-lg vide"></span>')
      +'<span class="st2-cs-n"><b>'+a2E(o.nom)+'</b><em>'+(D.monde==='demo'?'Démo':{challenge:'Challenge',funded:'Financé',live:'Live'}[o.ph]||'')+' · '+a2Plur(o.n,'journée')+'</em></span>'
      +'<span class="st2-cs-g"><span class="st2-cs-p"><i class="'+(o.dessus?'p':v?'g':part>50?'p':part>30?'o':'g')+'" style="width:'+f.toFixed(1)+'%"></i>'+marks+'</span><em>'+txt+'</em></span>'
      +'<b class="st2-cs-v '+(o.dessus?'st2-dn':v?'st2-up':'')+'">'+st2Pct(part)+'</b></div>';
  };
  var corps='<div class="st2-css">'+L.slice(0,lim).map(ligne).join('')+'</div>'+(L.length>lim?'<p class="st2-mini-p">Et '+a2Plur(L.length-lim,'autre compte','autres comptes')+' en cours.</p>':'');
  var det='<em class="st2-note">La part de ta meilleure journée dans le gain du compte : depuis son ouverture pour un challenge, depuis le dernier payout pour un financé. La règle vient du comparateur quand le compte y est relié (sa formule et sa taille) ; sinon, elle dépend de la firme. Une lecture, pas une prédiction.</em>';
  return st2BlocHTML({id:'st2-b-const',ico:'part',titre:titre+' <small>comptes en cours</small>',lec:lec,lecX:lecX,corps:corps,det:det,cls:'large'});
}
/* 12.3 Combien de temps tient un compte */
function st2VieBloc(D){
  // (en démo : des comptes démo, ni challenge ni financé)
  var dm=D.monde==='demo', B=D.B, S=D.S, cr=S.cramage||{}, dv=(dm?[['challenge','Compte démo']]:[['challenge','Challenge'],['funded','Financé']]).map(function(x){var st=cr[x[0]]&&cr[x[0]].seances;return {ph:x[0],lib:x[1],st:st}});
  if(!dv.some(function(x){return x.st}))return st2BlocHTML({id:'st2-b-vie',ico:'cal',titre:'Combien de temps tient un compte',lec:'Aucun compte tombé '+B.sur+' : rien à mesurer.'});
  var h=dv.filter(function(x){return x.st}).map(function(x){
    var s=x.st, mx=Math.max(s.max,1)*1.08, X=function(v){return (v/mx*100).toFixed(1)};
    // La plage : une capsule d'au moins 6 % de la piste, centrée sur ses valeurs (des comptes tombés tous à la même
    // séance donnent une capsule courte autour d'elle, jamais un point).
    var pl0=+X(s.min), plW=Math.max(0,+X(s.max)-pl0);
    if(plW<6){pl0=Math.max(0,Math.min(94,pl0+plW/2-3));plW=6}
    var pos='';
    if(x.ph==='challenge'&&S.position&&S.position.n){var pc=Math.max(0,Math.min(100,S.position.pctMoy));
      pos='<p class="st2-vie-p">En moyenne, un '+(dm?'compte démo':'challenge')+' tombe à <b>'+Math.round(pc)+'\u00a0%</b> de son objectif</p>'
        // la piste d'Apple, au gris neutre (ni un gain ni une perte)
        +(typeof apProg==='function'?apProg(pc/100,{t:'neu',h:8,cls:'st2-pos-pg'}):'<span class="st2-pos-pg"><i style="width:'+pc.toFixed(1)+'%"></i></span>')+(S.position.verdict?'<em class="st2-note">Le plus souvent '+S.position.verdict+'.</em>':'')}
    return '<div class="st2-vie-c"'+st2Tip('<div class="a2-tt-h"><b>'+x.lib+' : durée de vie</b></div><div>Médiane '+st2Nb(s.med,s.med%1?1:0)+' · moyenne '+st2Nb(s.moy,1)+' séances, de '+s.min+' à '+s.max+'.</div><em>'+a2Plur(s.n,'compte tombé','comptes tombés')+' '+B.sur+' · l’encoche marque la médiane</em>')+' tabindex="0"><h4>'+x.lib+'</h4>'
      +'<p class="st2-mp-c">Médiane : <b>'+st2Nb(s.med,s.med%1?1:0)+' séance'+(s.med>1?'s':'')+'</b>'+(s.min!==s.max?' (de '+s.min+' à '+s.max+')':'')+' · '+a2Plur(s.n,'compte tombé','comptes tombés')+'</p>'
      // la plage des comptes tombés en capsule rouge pleine sur sa piste, la médiane en encoche (la moyenne : dans la bulle)
      +'<span class="st2-plage" aria-hidden="true"><i class="r" style="left:'+pl0.toFixed(1)+'%;width:'+plW.toFixed(1)+'%"></i><i class="md" style="left:'+X(s.med)+'%"></i></span>'
      +'<span class="st2-plage-ax"><span>0</span><span>'+Math.round(mx)+' séances</span></span>'+pos+'</div>';
  }).join('');
  var c0=dv.filter(function(x){return x.st})[0].st;
  return st2BlocHTML({id:'st2-b-vie',ico:'cal',titre:'Combien de temps tient un compte',lec:'Un '+dv.filter(function(x){return x.st})[0].lib.toLowerCase()+' qui tombe a tenu <b>'+st2Nb(c0.med,c0.med%1?1:0)+' séance'+(c0.med>1?'s':'')+'</b> (médiane).',
    corps:'<div class="st2-vie">'+h+'</div>'+dv.filter(function(x){return !x.st}).map(function(x){return '<p class="st2-vie-0">'+st2Ico('compte')+'Aucun '+x.lib.toLowerCase()+' tombé '+B.sur+'.</p>'}).join('')});
}
/* 12.4 Par prop firm */
function st2FirmesBloc(D){
  var S=D.S, F=D.F||{comptes:[],firmes:[]}, mob=st2Mobile(), L=F.firmes, A=S.argent||{}, lim=ST2.firmes?L.length:6;
  if(D.monde==='demo')return st2FirmesDemoBloc(D);
  var ligne=function(f){
    var nom=f.cle==='—'?'Sans prop firm':a2Firme(f.nom), seg=[['v',f.val],['pa',f.paye],['c',f.cram],['o',f.cours]], tot=f.n||1;
    var bar='<span class="st2-pf-bar" aria-hidden="true">'+seg.filter(function(s){return s[1]}).map(function(s){return '<i class="'+s[0]+'" style="width:'+(s[1]/tot*100).toFixed(1)+'%"></i>'}).join('')+'</span>';
    var det=[f.val?f.val+' ✓':'',f.cramC?f.cramC+' ✕ challenge':'',f.cramF?f.cramF+' ✕ financé':'',f.paye?f.paye+' payé'+(f.paye>1?'s':''):'',f.cours?f.cours+' en cours':''].filter(Boolean).join(' · ');
    var tip='<div class="a2-tt-h">'+a2Logo(f.nom)+'<b>'+(f.cle==='—'?'Sans prop firm':a2Firme(f.nom))+'</b></div><div>'+a2Plur(f.n,'compte')+' · '+det+'</div>'
      +'<div>Trading : '+st2M(f.net,true)+' sur '+a2Plur(f.nS,'séance')+(f.reu!=null?' · '+st2Pct(f.reu)+' des challenges terminés validés ('+f.val+' / '+(f.val+f.cramC)+')':'')+'</div>'
      +'<em>'+(f.arg?'Argent réel : '+st2M(f.pay)+' encaissés, '+st2M(f.dep)+' dépensés':'Aucune ligne de comptabilité')+'</em>';
    return '<div class="st2-pf-r"'+st2Tip(tip)+' tabindex="0">'+(f.cle==='—'?'<span class="jd-flogo st2-lg vide"></span>':(fLogo(f.nom,'st2-lg')||'<span class="jd-flogo st2-lg vide"></span>'))
      +'<span class="st2-pf-n"><b>'+nom+'</b><em>'+a2Plur(f.n,'compte')+(f.reu!=null?' · '+st2Pct(f.reu)+' validés':'')+'</em></span>'
      +'<span class="st2-pf-b">'+bar+'<em>'+det+'</em></span>'
      +'<span class="st2-pf-t"><b class="'+st2Sgn(f.net)+'">'+(mob?st2Ks(f.net):st2M(f.net,true))+'</b><em>trading</em></span>'
      +'<span class="st2-pf-a"><b class="'+(f.arg?st2Sgn(f.netR):'')+'">'+(f.arg?(mob?st2Ks(f.netR):st2M(f.netR,true)):'—')+'</b><em>'+(f.arg?'réel'+(!(f.pay>0)?' · rien encaissé':f.roi!=null?' · '+st2X(f.roi):''):'réel<span class="st2-sr"> : aucune dépense ni payout</span>')+'</em></span></div>';
  };
  var best=null;L.forEach(function(f){if(f.arg&&(!best||f.netR>best.netR))best=f});
  var lec='Argent réel '+D.B.sur+' : dépensé <b>'+st2M(A.dep||0)+'</b>, encaissé <b>'+st2M(A.pay||0)+'</b>, net <b class="'+st2Sgn(A.net||0)+'">'+st2M(A.net||0,true)+'</b>.'
    +(best&&best.netR>0?' Ta meilleure firme : '+(best.cle==='—'?'sans prop firm':a2Firme(best.nom))+' ('+st2M(best.netR,true)+').':'');
  return st2BlocHTML({id:'st2-b-firmes',ico:'pile',titre:'Par prop firm',lec:lec,cls:'large',
    corps:'<div class="st2-pfs"><div class="st2-pf-leg" aria-hidden="true"><span class="v">validés</span><span class="pa">payés</span><span class="c">cramés</span><span class="o">en cours</span></div>'
      // une liste groupée d'Apple : un seul bloc arrondi, des lignes séparées par un filet
      +'<div class="st2-pf-l">'+L.slice(0,lim).map(ligne).join('')+'</div>'
      +(L.length>6?'<button type="button" class="a2-lien st2-lien st2-pf-plus" onclick="st2FirmesPlus()">'+(ST2.firmes?'Replier':'+ '+(L.length-6)+' autre'+(L.length-6>1?'s':''))+'</button>':'')+'</div>'});
}
/* 12.4 bis Par prop firm, en démo : tes comptes démo rangés par la firme dont ils suivent les règles (« Sans prop firm » :
   un compte libre). Pas d'argent réel : leur trading et ce qu'ils deviennent (validés, cramés, en cours). */
function st2FirmesDemoBloc(D){
  var F=D.F||{comptes:[],firmes:[]}, mob=st2Mobile(), L=F.firmes, lim=ST2.firmes?L.length:6;
  var ligne=function(f){
    var nom=f.cle==='—'?'Sans prop firm':a2Firme(f.nom), seg=[['v',f.val],['c',f.cram],['o',f.cours]], tot=f.n||1;
    var bar='<span class="st2-pf-bar" aria-hidden="true">'+seg.filter(function(s){return s[1]}).map(function(s){return '<i class="'+s[0]+'" style="width:'+(s[1]/tot*100).toFixed(1)+'%"></i>'}).join('')+'</span>';
    var det=[f.val?f.val+' ✓':'',f.cram?f.cram+' ✕':'',f.cours?f.cours+' en cours':''].filter(Boolean).join(' · ');
    var tip='<div class="a2-tt-h">'+(f.cle==='—'?'':a2Logo(f.nom))+'<b>'+nom+'</b></div><div>'+a2Plur(f.n,'compte démo','comptes démo')+(det?' · '+det:'')+'</div>'
      +'<div>Trading : '+st2M(f.net,true)+' sur '+a2Plur(f.nS,'séance')+(f.reu!=null?' · '+st2Pct(f.reu)+' des comptes démo terminés validés ('+f.val+' / '+(f.val+f.cramC)+')':'')+'</div>'
      +'<em>'+(f.cle==='—'?'Des comptes libres, sans les règles d’une firme.':'Aux règles de la firme, pour t’entraîner.')+'</em>';
    return '<div class="st2-pf-r"'+st2Tip(tip)+' tabindex="0">'+(f.cle==='—'?'<span class="jd-flogo st2-lg vide"></span>':(fLogo(f.nom,'st2-lg')||'<span class="jd-flogo st2-lg vide"></span>'))
      +'<span class="st2-pf-n"><b>'+nom+'</b><em>'+a2Plur(f.n,'compte')+(f.reu!=null?' · '+st2Pct(f.reu)+' validés':'')+'</em></span>'
      +'<span class="st2-pf-b">'+bar+'<em>'+det+'</em></span>'
      +'<span class="st2-pf-t"><b class="'+st2Sgn(f.net)+'">'+(mob?st2Ks(f.net):st2M(f.net,true))+'</b><em>trading</em></span></div>';
  };
  var best=null;L.forEach(function(f){if(f.nS&&(!best||f.net>best.net))best=f});
  var lec=L.length<2?(L.length?'Tes comptes démo suivent '+(L[0].cle==='—'?'aucune prop firm : des comptes libres':'les règles de <b>'+a2Firme(L[0].nom)+'</b>')+'.':'')
    :best?'Ta meilleure firme en démo : <b>'+(best.cle==='—'?'sans prop firm':a2Firme(best.nom))+'</b> (<b class="'+st2Sgn(best.net)+'">'+st2M(best.net,true)+'</b> de trading).':'';
  return st2BlocHTML({id:'st2-b-firmes',ico:'pile',titre:'Par prop firm',lec:lec,lecSr:lec?'':'Tes comptes démo, prop firm par prop firm.',
    lecX:'Un compte démo suit les règles d’une prop firm (sa formule et sa taille du comparateur), ou aucune : un compte libre. Pas d’argent réel en démo.',cls:'large',
    corps:'<div class="st2-pfs"><div class="st2-pf-leg" aria-hidden="true"><span class="v">validés</span><span class="c">cramés</span><span class="o">en cours</span></div>'
      +'<div class="st2-pf-l st2-pf-dm">'+L.slice(0,lim).map(ligne).join('')+'</div>'
      +(L.length>6?'<button type="button" class="a2-lien st2-lien st2-pf-plus" onclick="st2FirmesPlus()">'+(ST2.firmes?'Replier':'+ '+(L.length-6)+' autre'+(L.length-6>1?'s':''))+'</button>':'')+'</div>'});
}
/* 12.5 Par taille */
function st2TaillesBloc(D){
  // (en démo : des comptes démo, sans financé)
  var C=D.F.comptes, TA={}, dm=D.monde==='demo', uV=dm?['compte démo validé','comptes démo validés']:['challenge validé','challenges validés'], uC=dm?['compte démo cramé','comptes démo cramés']:['challenge cramé','challenges cramés'], uT=dm?' des comptes démo terminés validés':' des challenges terminés validés';
  C.forEach(function(o){if(!o.taille)return;var t=TA[o.taille]=TA[o.taille]||{taille:o.taille,n:0,val:0,cramC:0,cramF:0,paye:0,cours:0,nS:0,net:0};
    t.n++;t.nS+=o.nS;t.net+=o.net;if(o.val)t.val++;if(o.paye)t.paye++;if(o.cours)t.cours++;if(o.cram){if(o.ph==='challenge')t.cramC++;else t.cramF++}});
  var T=Object.keys(TA).map(function(k){return TA[k]}).sort(function(a,b){return a.taille-b.taille});
  if(!T.length)return st2BlocHTML({id:'st2-b-tailles',ico:'taille',titre:'Par taille de compte',lec:'Aucune taille renseignée sur tes comptes.'});
  var lb=function(t){return t.taille>=1000?Math.round(t.taille/1000)+'K':String(t.taille)}, best=null;
  T.forEach(function(t){if(t.val+t.cramC>=2&&(!best||t.val/(t.val+t.cramC)>best.val/(best.val+best.cramC)))best=t});
  // (sans meilleure taille, la phrase ne fait que décrire le bloc : lue par un lecteur d'écran seulement)
  var lec=best?'Ta meilleure taille : <b>'+lb(best)+'</b> ('+st2Pct(best.val/(best.val+best.cramC)*100)+uT+').':'';
  return st2BlocHTML({id:'st2-b-tailles',ico:'taille',titre:'Par taille de compte',lec:lec,lecSr:best?'':'Les comptes de la période, rangés par taille.',corps:'<div class="st2-ta-l">'+T.map(function(t){
    var taux=t.val+t.cramC?t.val/(t.val+t.cramC)*100:null;
    var bits=[t.val?t.val+' ✓':'',t.cramC?t.cramC+' ✕':'',t.paye?t.paye+' payé'+(t.paye>1?'s':''):'',t.cours?t.cours+' en cours':''].filter(Boolean).join(' · ');
    var tip='<div class="a2-tt-h"><b>Comptes de '+lb(t)+'</b></div><div>'+a2Plur(t.n,'compte')+' · '+[t.val?a2Plur(t.val,uV[0],uV[1]):'',t.cramC?a2Plur(t.cramC,uC[0],uC[1]):'',
      t.paye?a2Plur(t.paye,'financé payé','financés payés'):'',t.cramF?a2Plur(t.cramF,'financé cramé','financés cramés')+' sans payout':'',t.cours?t.cours+' en cours':''].filter(Boolean).join(' · ')+'</div>'
      +(taux!=null?'<div>'+st2Pct(taux)+uT+'.</div>':'')+'<em>'+a2Plur(t.nS,'séance')+' · trading '+st2M(t.net,true)+'</em>';
    return '<span class="st2-ta"'+st2Tip(tip)+' tabindex="0" data-casse="non"><b>'+lb(t)+'</b>'+(taux!=null?'<i>'+st2Pct(taux)+'</i>':'')+(bits?'<span>'+bits+'</span>':'')+'<em class="'+st2Sgn(t.net)+'">'+st2M(t.net,true)+'</em></span>';
  }).join('')+'</div>'});
}

/* ─── 13. La page vierge ───
   Un compte neuf : le pupitre attend ses journées (une courbe et un code-barres fantômes, en gris d'Apple comme un
   contenu qui se charge : rien de vert ni de rouge, rien de chiffré), les trois gestes qui l'allument, et les deux
   actions. */
function st2ViergeHTML(D){
  var dm=D.monde==='demo', seg=st2MondeSeg();
  var et=dm?[['compte','Ajoute un compte démo','Aux règles d’une prop firm, ou libre : ton simulateur.'],['import','Importe le relevé d’une séance','Le CSV Tradovate, sur la fiche du compte démo.'],['bouclier','Tiens ton bilan du soir','Tes règles cochées dans Discipline.']]
    :[['compte','Ajoute un compte','Un challenge, un financé ou un compte Live.'],['import','Importe le relevé d’une séance','Le CSV Tradovate, sur la fiche du compte.'],['bouclier','Tiens ton bilan du soir','Tes règles cochées dans Discipline.']];
  // Le fantôme : une courbe et un code-barres gris, rien de chiffré (le gris d'Apple d'un contenu qui se charge).
  var H=[18,-10,26,8,-16,30,12,-6,22,36,-12,16,28,-8,40,20,-14,34,46,26], cum=0, pts=H.map(function(v,i){cum+=v;return [(i+.5)/H.length*600,cum]});
  var mx=Math.max.apply(null,pts.map(function(p){return p[1]}).concat([0])), mn=Math.min.apply(null,pts.map(function(p){return p[1]}).concat([0]));
  var Y=function(v){return 150-(v-mn)/((mx-mn)||1)*130};
  var d='M0 '+Y(0).toFixed(1)+pts.map(function(p){return ' L'+p[0].toFixed(1)+' '+Y(p[1]).toFixed(1)}).join('');
  var fant='<div class="st2-sc fant" aria-hidden="true"><svg viewBox="0 0 600 160" preserveAspectRatio="none" aria-hidden="true"><line class="z" x1="0" x2="600" y1="'+Y(0).toFixed(1)+'" y2="'+Y(0).toFixed(1)+'" vector-effect="non-scaling-stroke"/>'
    +'<path class="gh" d="'+d+'" vector-effect="non-scaling-stroke"/></svg></div>'
    +'<div class="st2-cb fant" aria-hidden="true">'+H.map(function(v,i){return '<i class="'+(v>0?'g':'p')+'" style="--h:'+(Math.abs(v)/46*100).toFixed(0)+'%;--q:'+i+'"></i>'}).join('')+'</div>';
  // (le sélecteur « Réel · Démo » reste là : une page vierge dans un monde, l'autre a peut-être déjà ses séances ; « Le
  // marché » aussi : il se lit sans aucune séance)
  return '<section class="st2-salle st2-vierge t-nul" id="st2-vierge" aria-labelledby="st2-vierge-t" data-carre>'
    +'<span class="st2-s-mot" aria-hidden="true">'+(dm?'Démo':'Stats')+'</span>'
    +'<div class="st2-s-c"><div class="st2-s-g st2-vi-d">'
      +'<div class="st2-s-lab'+(seg?' st2-vi-m':'')+'"><h1 class="st2-t">Statistiques</h1>'+(typeof stmVueSegHTML==='function'?stmVueSegHTML():'')+seg+'</div>'
      +'<h2 id="st2-vierge-t">'+(dm?'Tes statistiques démo naîtront de tes séances démo':'Tes statistiques naîtront de tes séances')+'</h2>'
      +'<p>'+(dm?'Saisis une séance ou importe un CSV Tradovate sur la fiche d’un compte démo : ton résultat, ton edge, tes horaires et tes erreurs à l’entraînement se liront ici, sans jamais se mêler à tes comptes réels.'
        :'Ajoute une séance ou importe un CSV Tradovate sur la fiche d’un compte : ton résultat, ton edge, tes horaires et tes erreurs se liront ici, rubrique par rubrique.')+'</p>'
      +'<ol class="st2-vi-e">'+et.map(function(e,i){return '<li style="--q:'+i+'"><span class="st2-tv-i">'+st2Ico(e[0])+'</span><div><b>'+(i+1)+'. '+e[1]+'</b><span>'+e[2]+'</span></div></li>'}).join('')+'</ol>'
      +'<div class="st2-vi-b"><button type="button" class="a2-btn st2-or" onclick="openPhase(\''+(dm?'demo':'challenge')+'\');setTimeout(addAccount,60)">'+a2Ico('plus')+(dm?'Ajouter un compte démo':'Ajouter un compte')+'</button>'
      +'<button type="button" class="a2-btn" onclick="switchView(\'risk\')">'+st2Ico('bouclier')+'Ouvrir la Discipline</button></div></div>'
    +'<div class="st2-s-d st2-vi-f">'+fant+'<p class="st2-vi-l">Ici, ta courbe et le code-barres de tes journées.</p></div></div></section>';
}

/* ─── Les aides des blocs ─── */
/* La largeur de l'hôte (pour régler ce qui dépend de la place : jalons, montants des cases). */
function st2Larg(){if(window._st2Larg)return window._st2Larg;var h=document.getElementById('st2');return (h&&h.clientWidth)||Math.min(1200,innerWidth)}
/* Un montant court, signé (cases étroites, mobile). */
function st2Ks(v){v=Number(v)||0;var a=Math.abs(v);return (v<0?'−':v>0?'+':'')+(a>0&&a<10?a2M(st2R(a)):a2K(v))}
function st2Mt(v){return st2Mobile()?st2Ks(v):st2M(v,true)}
function st2LotTip(titre,o,u){
  u=u||'trade';
  return '<div class="a2-tt-h"><b>'+titre+'</b></div><div>'+a2Plur(o.n,u)+' · '+st2Pct(o.taux)+' '+(u==='trade'?'gagnés':'vert'+(u==='séance'||u==='journée'?'es':'s'))+'</div>'
    +'<div>Net <b class="'+st2Sgn(o.net)+'">'+st2M(o.net,true)+'</b> · espérance '+st2M(o.esper||0,true)+' par '+u+'</div>';
}
/* Les lignes divergentes : deux pistes pleines qui se touchent au zéro (un espace de 3 px), la perte remplit celle
   de gauche en rouge, le gain celle de droite en vert ; un zéro est un petit trait orange. Une ligne sous son seuil
   d'échantillon (peu) reste grise : elle se lit, elle ne conclut pas. */
function st2DvHTML(L){
  var mx=Math.max.apply(null,L.map(function(x){return Math.abs(x.v||0)}).concat([1e-9]));
  return '<div class="st2-dvs">'+L.map(function(x,i){
    var v=x.v||0, w=(Math.abs(v)/mx*100).toFixed(2), d=';--d:'+(i*50)+'ms', c=x.peu?'n':v>0?'g':'p';
    // La forme simplifiée : le libellé, la barre et la valeur en vue ; l'échantillon (« 6 séances · 17 % vertes »), que
    // la bulle de la ligne dit déjà, est lu par un lecteur d'écran — « trop peu » reste en vue.
    var em=x.em?(x.tip?'<em class="st2-sr">'+x.em+'</em>'+(x.peu?'<em>trop peu</em>':''):'<em>'+x.em+(x.peu?' · trop peu':'')+'</em>'):(x.peu?'<em>trop peu</em>':'');
    return '<div class="st2-dv'+(x.peu?' peu':'')+'"'+(x.tip?st2Tip(x.tip+(x.peu?'<em>Trop peu de cas pour conclure : à confirmer.</em>':''))+' tabindex="0"':'')+'><span class="st2-dv-l"><span>'+x.lib+'</span>'+em+'</span>'
      +'<span class="st2-dv-p" aria-hidden="true"><span class="cg">'+(v<0?'<i class="'+c+'" style="width:'+w+'%'+d+'"></i>':'')+'</span>'
      +'<span class="cd">'+(v>0?'<i class="'+c+'" style="width:'+w+'%'+d+'"></i>':v===0?'<i class="z"></i>':'')+'</span></span>'
      +'<b class="'+(x.peu?'':st2Sgn(v))+'">'+(x.val!=null?x.val:st2Mt(v))+(x.u?'<small>'+x.u+'</small>':'')+'</b></div>';
  }).join('')+'</div>';
}
/* Un montant ne se coupe jamais après son signe (ni après la flèche d'un écart : « ▲ +$12 » reste d'un bloc, sa
   couleur avec lui). */
function st2Nw(h){return String(h).replace(/((?:[▲▼] ?)?[−+]?\$[\d,.]+k?)/g,'<span class="st2-nw">$1</span>')}
