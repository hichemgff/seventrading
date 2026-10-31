/* ══════════════════════════════════════════════════════════════════
   LA VISITE GUIDÉE (#tu) — juste après l'onboarding, puis à la demande
   (Mon profil → Préférences, la palette ⌘K, l'aide ?).
   Un projecteur sur l'élément expliqué : le reste s'assombrit, la découpe
   arrondie glisse d'un élément à l'autre (.tu-trou, son ombre fait le
   voile). Une bulle de verre : petite illustration animée, titre, texte
   court, progression, Précédent / Suivant, « Passer la visite ».
   La visite suit le menu tel qu'il est : Tableau de bord ; Mes comptes ;
   Ma journée ; Ma progression ; Mon argent ; Prop firms ; Learning ; Communauté —
   puis la barre du haut (recherche ⌘K, notifications, menu du compte), la
   bande défilante et les raccourcis. Elle ouvre une vue pour la montrer et
   ramène à la vue de départ. Sur téléphone, elle ouvre le menu latéral et
   la bulle se pose en bas de l'écran.
   Ce qui a été vu est gardé dans data.tutoriel ({etat, etape, vues…}) :
   une visite interrompue reprend où elle s'était arrêtée.
   Clavier : ← → (ou Entrée), Échap ; la bulle est un dialogue (focus
   gardé dedans), l'app derrière est inerte. Mouvement réduit : rien ne glisse.
   ══════════════════════════════════════════════════════════════════ */
var TU={on:false,i:0,L:[],el:null,raf:0,rect:null,dep:null,jeton:0,vus:{},apres:''};

/* ─── Les étapes ─── */
function tuMobile(){return innerWidth<760}
function tuMenuFixe(){return document.documentElement.classList.contains('v2')&&innerWidth>=1200}
function tuTactile(){return !!(window.matchMedia&&matchMedia('(pointer:coarse)').matches)&&!matchMedia('(pointer:fine)').matches}
// Visible = posé dans la page (une carte encore en train d'apparaître, à opacité nulle, compte déjà).
function tuVisible(el){if(!el||!el.isConnected)return false;var r=el.getBoundingClientRect();if(r.width<2||r.height<2)return false;var s=getComputedStyle(el);return s.display!=='none'&&s.visibility!=='hidden'}
/* Un titre du menu et ses entrées, jusqu'au séparateur suivant. */
function tuGroupe(nom){
  var side=document.getElementById('sidebar'); if(!side)return [];
  var g=[].slice.call(side.querySelectorAll('.nav-group')).filter(function(x){return x.textContent.replace(/[▾\s]+/g,' ').trim().toLowerCase().indexOf(nom.toLowerCase())>=0})[0];
  if(!g)return [];
  var out=[g],n=g.nextElementSibling;
  while(n&&!n.classList.contains('nav-sep')&&!n.classList.contains('nav-group')){if(n.classList.contains('nav-item')&&tuVisible(n))out.push(n);n=n.nextElementSibling}
  return out;
}
function tuNbComptes(){var A=((getUserData()||{}).accounts)||{};return Object.keys(A).filter(function(k){return (A[k].state||'active')==='active'}).length}
// La section où montrer une carte : les comptes réels d'abord ; « Démo » pour qui n'a que des comptes démo (un compte démo
// est un challenge marqué demo : « Challenges » ne le montre pas).
function tuPhaseComptes(){
  var A=((getUserData()||{}).accounts)||{}, act=Object.keys(A).map(function(k){return A[k]}).filter(function(a){return (a.state||'active')==='active'});
  var reel=act.filter(function(a){return !a.demo});
  if(reel.some(function(a){return (a.phase||'challenge')==='challenge'}))return 'challenge';
  if(reel.some(function(a){return a.phase==='funded'&&!a.live}))return 'funded';
  if(reel.some(function(a){return a.live}))return 'live';
  if(act.some(function(a){return a.demo}))return 'demo';
  return 'challenge';
}
function tuMod(){return /Mac|iPhone|iPad/.test(navigator.platform||'')?'⌘':'Ctrl'}
function tuEtapes(){
  var M=tuMobile(), mod=tuMod(), n=tuNbComptes();
  return [
    {id:'intro',ch:'Visite guidée',illu:'intro',centre:true,
      titre:'Bienvenue dans ton cockpit',
      texte:'Deux minutes pour faire le tour : le menu, chaque rubrique, la barre du haut et les raccourcis. Arrête-toi quand tu veux, la visite reprendra là.'},
    {id:'menu',ch:'Le menu',illu:'menu',menu:true,cible:function(){return document.getElementById('sidebar')},pos:'droite',
      titre:'Tout Minotor, en six rubriques',
      texte:'Tableau de bord, Mes comptes, Ma journée, Ma progression, Mon argent et Prop firms — puis Learning, la bibliothèque du trader, et la Communauté. '+(M?'Le bouton du menu, en haut à gauche, l’ouvre et le ferme.':'<kbd>'+mod+'</kbd> <kbd>B</kbd> le replie quand tu veux plus de place.')},
    {id:'accueil',ch:'Tableau de bord',illu:'accueil',vue:'home',cible:'#view-home .home-hero',nav:'#sidebar .nav-item[data-view="home"]',pos:'bas',
      titre:'Ton tableau de bord',
      texte:'Ton bénéfice net réel — tes payouts moins tes dépenses —, le trésor de tes payouts, tes comptes en cours, tes séances et ton mois. C’est ta page d’accueil.'},
    {id:'comptes',ch:'Mes comptes',illu:'comptes',menu:true,cible:function(){return tuGroupe('Mes comptes')},pos:'droite',
      titre:'Mes comptes',
      liste:[['cible','Challenges','tes évaluations : objectif, drawdown, séances'],['carte','Financés','tes comptes payés : buffer, payouts, cycle'],['live','Live','tes financés passés en réel'],
        ['demo','Démo','tes comptes pour t’entraîner, à part de ton argent réel']]},
    {id:'carte',ch:'Mes comptes',illu:'carte',vue:'dashboard',phase:tuPhaseComptes(),pos:'auto',
      cible:function(){var c=[].slice.call(document.querySelectorAll('#view-dashboard .account-card')).filter(tuVisible)[0];return c||(tuNbComptes()?null:document.querySelector('#view-dashboard .section-title button[onclick="addAccount()"]'))},
      repli:'#view-dashboard .section-title button[onclick="addAccount()"]',
      nav:function(){return document.querySelector('#sidebar .nav-item[data-phase="'+tuPhaseComptes()+'"]')},
      titre:n?'Une carte par compte':'Ton premier compte',
      texte:n?'Objectif, drawdown restant, séances et payouts d’un coup d’œil. Un clic ouvre sa fiche : carnet de trades, CSV Tradovate, graphique de chaque séance.'
        :'« Ajouter compte » part du comparateur : choisis la firme, la formule et la taille, objectif et drawdown se remplissent seuls.'},
    {id:'journee',ch:'Ma journée',illu:'journee',menu:true,cible:function(){return tuGroupe('Ma journée')},pos:'droite',
      titre:'Ta journée, du matin au soir',
      liste:[['soleil','Ma stratégie','le matin : ta stratégie, un feu, ta taille du jour'],['ecran','Mode Trading','pendant la séance : news, niveaux, tes règles'],['bouclier','Discipline','le soir : tu coches ce que tu as tenu']]},
    {id:'discipline',ch:'Ma journée',illu:'discipline',vue:'risk',cible:function(){return document.querySelector('#dsc .dsc-hero')||document.getElementById('dsc')},nav:'#sidebar .nav-item[data-view="risk"]',pos:'bas',
      titre:'Le bilan du soir',
      texte:'Tes règles, pour tous tes comptes ou compte par compte. Coche ce que tu as tenu : une série de jours parfaits se construit. « Configurer » pour en ajouter.'},
    {id:'progression',ch:'Ma progression',illu:'progression',menu:true,cible:function(){return tuGroupe('Ma progression')},pos:'droite',
      titre:'Ta progression',
      liste:[['stats','Statistiques','ton edge, tes meilleures heures, le mot du coach'],['calendrier','Calendrier','chaque journée en vert ou en rouge'],['drapeau','Objectifs','tes cibles de la semaine et du mois'],['couronne','Empire',typeof empDispo==='function'&&!empDispo()?'bientôt disponible':'tes prop firms en îles, tes comptes en cités']]},
    {id:'calendrier',ch:'Ma progression',illu:'calendrier',vue:'calendar',cible:function(){return document.querySelector('#kal .kal-salle')||document.querySelector('#kal .kal-grille')||document.getElementById('kal')},nav:'#sidebar .nav-item[data-view="calendar"]',pos:'bas',
      titre:'Ton mois, jour par jour',
      texte:'Le P&L de chaque séance en vert ou en rouge, tes payouts, tes dépenses et les annonces qui font bouger le marché. Un clic ouvre la journée.'},
    {id:'argent',ch:'Mon argent',illu:'argent',menu:true,cible:function(){return tuGroupe('Mon argent')},pos:'droite',
      titre:'Ton argent réel',
      liste:[['compta','Comptabilité','chaque achat, chaque payout, ton net ; aussi mois par mois'],['coffre','Coffre-fort','tes payouts, leurs preuves, tes certificats']]},
    {id:'compta',ch:'Mon argent',illu:'compta',vue:'compta-global',cible:function(){return document.querySelector('#cp-g .cp-salle')||document.querySelector('#cp-g .cp-hero')||document.getElementById('cp-g')},nav:'#sidebar .nav-item[data-view="compta-global"]',pos:'bas',
      titre:'Au dollar près',
      texte:'Dépensé, encaissé, net, en vue d’ensemble ou mois par mois. « Importer » lit une capture de ton historique, tes factures et tes reçus, « + Payout » enregistre un retrait, « Bilan » prépare le dossier de ton comptable.'},
    {id:'propfirms',ch:'Prop firms',illu:'firmes',menu:true,cible:function(){return tuGroupe('Prop firms')},pos:'droite',
      titre:'Les prop firms',
      liste:[['comparer','Comparateur','chaque offre, son prix avec code officiel, notre lecture'],['firme','Cycles','ton panier et tes cycles d’achat']]},
    {id:'comparateur',ch:'Prop firms',illu:'comparer',vue:'comparateur',pos:'bas',
      cible:function(){return document.querySelector('#view-comparateur .cpx-bar')||document.querySelector('#view-comparateur .cpx-cartes')||document.querySelector('#view-comparateur .container')},nav:'#sidebar .nav-item[data-view="comparateur"]',
      titre:'Le comparateur',
      texte:'Toutes les firmes, chaque formule et chaque taille au prix d’aujourd’hui, avec les codes officiels. « + Comparer » met jusqu’à quatre comptes face à face.'},
    {id:'commu',ch:'Communauté',illu:'commu',menu:true,cible:'#sidebar .nav-item[data-view="commu"]',pos:'droite',
      titre:'La Communauté',
      texte:'Le Fil, le classement — des couleurs et des jours, jamais un montant —, la comparaison des séances et les stories. Ton profil est public ou privé.'},
    {id:'pupitre',ch:'Communauté',illu:'pupitre',vue:'commu',pos:'bas',
      cible:function(){return document.getElementById('cm-seuil')||document.getElementById('cm')},nav:'#sidebar .nav-item[data-view="commu"]',
      titre:'Le pupitre en direct',
      texte:'Qui a tradé aujourd’hui, le moral du jour, les posts et les payouts de la semaine — des nombres, jamais un montant. Dessous, cinq rubriques : Le Fil, Explorer, Classement, Comparer les séances et Mon profil.'},
    {id:'recherche',ch:'La barre du haut',illu:'recherche',cible:'.hud-bar .hud-act',pos:'bas',
      titre:'Tout chercher',
      texte:'Une page, un compte, un mois, un geste : quelques lettres et Entrée.'+(M?'':' <kbd>'+mod+'</kbd> <kbd>K</kbd> l’ouvre de partout.')},
    {id:'notifs',ch:'La barre du haut',illu:'notifs',cible:'#hud-notif',pos:'bas',
      titre:'Tes notifications',
      texte:'Nouveaux abonnés, demandes, likes et commentaires sur tes posts. La pastille te dit ce qui est nouveau.'},
    {id:'moi',ch:'La barre du haut',illu:'moi',cible:'#hud-moi-b',pos:'bas',
      titre:'Ton compte',
      texte:'Mon profil — photo, pseudo, sécurité, préférences, et cette visite à revoir — puis la déconnexion.'},
    {id:'bande',ch:'La barre du haut',illu:'bande',pos:'bas',
      cible:function(){var t=document.querySelector('.v2-tick');return tuVisible(t)?t:null},
      titre:'La bande en direct',
      texte:function(){return tuVisible(document.querySelector('.v2-tick'))?'Ton net réel, puis chacun de tes comptes actifs avec sa courbe et son P&L, qui défilent sous la barre.'
        :'Dès ton premier compte, une bande défile sous la barre : ton net réel, puis chaque compte actif avec sa courbe et son P&L.'}},
    {id:'raccourcis',ch:'Les raccourcis',illu:'clavier',pos:'droite',menu:!M,centre:M,
      cible:function(){return M?null:document.querySelector('#sidebar .v2-nav-aide')},
      titre:'Va partout au clavier',
      texte:(M?'Sur un ordinateur : ':'')+'<kbd>?</kbd> ouvre l’aide. <kbd>G</kbd> puis une lettre t’emmène partout — <kbd>G</kbd> <kbd>C</kbd> les challenges, <kbd>G</kbd> <kbd>K</kbd> le calendrier, <kbd>G</kbd> <kbd>A</kbd> la comptabilité.'},
    {id:'fin',ch:'C’est fini',illu:'fin',centre:true,
      titre:'Tu es prêt.',
      texte:'Revois la visite quand tu veux : Mon profil → Préférences, la palette'+(M?'':' <kbd>'+mod+'</kbd> <kbd>K</kbd>')+' ou l’aide <kbd>?</kbd>.'}
  ];
}

/* ─── Les icônes au trait ─── */
var TU_IC={
  cible:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1.2"/>',
  carte:'<rect x="3" y="5.5" width="18" height="13" rx="3"/><path d="M3 10h18M15.5 15h2.5"/>',
  live:'<circle cx="12" cy="12" r="2"/><path d="M8.5 8.5a5 5 0 0 0 0 7M15.5 8.5a5 5 0 0 1 0 7M5.6 5.6a9 9 0 0 0 0 12.8M18.4 5.6a9 9 0 0 1 0 12.8"/>',
  soleil:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5V5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
  ecran:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4M7 12l3-3 2 2 4-4"/>',
  bouclier:'<path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.2-7.5 9.5-4.3-1.3-7.5-4.9-7.5-9.5V6z"/><path d="M9 12l2 2 4-4"/>',
  stats:'<path d="M4 20h16"/><rect x="6" y="11" width="3" height="7" rx="1"/><rect x="11" y="6" width="3" height="12" rx="1"/><rect x="16" y="13.5" width="3" height="4.5" rx="1"/>',
  calendrier:'<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  drapeau:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  couronne:'<path d="M4 18h16l-1.5-10-4.5 4-2-6-2 6-4.5-4z"/><path d="M5 21h14"/>',
  compta:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  mois:'<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4M8 14h.01M12 14h.01M16 14h.01"/>',
  coffre:'<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="12" cy="12" r="3.2"/><path d="M12 8.8V7.5M12 16.5v-1.3M8.8 12H7.5M16.5 12h-1.3"/>',
  comparer:'<path d="M5 8h13l-3.5-3.5M19 16H6l3.5 3.5"/>',
  firme:'<path d="M4 20h16M6 20V9l6-4 6 4v11"/><path d="M10 20v-5h4v5"/>',
  fleche:'<path d="M5 12h14M13 6l6 6-6 6"/>',
  retour:'<path d="M19 12H5M11 6l-6 6 6 6"/>',
  croix:'<path d="M7 7l10 10M17 7L7 17"/>',
  boussole:'<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  plus:'<circle cx="12" cy="12" r="8.5"/><path d="M12 8v8M8 12h8"/>',
  ok:'<path d="M5 12.5l4.2 4.2L19 7"/>',
  // La section « Démo » : le symbole de son entrée du menu (play_circle avec le style Apple).
  demo:'<circle cx="12" cy="12" r="8.5"/><path d="M10.2 8.6l5.2 3.4-5.2 3.4z"/>'
};
function tuIco(k,c){return '<svg class="tu-ic'+(c?' '+c:'')+'" viewBox="0 0 24 24" aria-hidden="true">'+(TU_IC[k]||'')+'</svg>'}
function tuEsc(s){return typeof esc==='function'?esc(s):String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function tuCalme(){return document.documentElement.classList.contains('v2-calme')||!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}

/* ─── Les illustrations : de petites scènes animées, une par étape ─── */
function tuIllu(k,vb){
  var S=function(c){return '<svg class="tu-sv tu-sv-'+k+'" viewBox="'+(vb||'0 0 320 96')+'" aria-hidden="true">'+c+'</svg>'};
  if(k==='intro'||k==='fin')return '<div class="tu-i-logo'+(k==='fin'?' fin':'')+'"><span class="tu-i-seau"></span>'
    +(k==='intro'?'<b style="--i:0">Tes comptes</b><b style="--i:1">Ta discipline</b><b style="--i:2">Ton argent</b>'
      :'<svg viewBox="0 0 100 100" class="tu-i-ann"><circle cx="50" cy="50" r="44"/><circle class="p" cx="50" cy="50" r="44" pathLength="100"/></svg>')+'</div>';
  if(k==='menu'){var g='';for(var i=0;i<6;i++)g+='<rect class="l" x="132" y="'+(12+i*13)+'" width="'+[40,52,46,58,44,50][i]+'" height="4" rx="2"/>';
    return S('<rect class="pan" x="116" y="4" width="88" height="88" rx="12"/><rect class="sel" x="124" y="8" width="72" height="12" rx="6"/>'+g)}
  if(k==='accueil')return S('<rect class="pan" x="40" y="10" width="240" height="76" rx="12"/><rect class="l" x="56" y="24" width="64" height="7" rx="3.5"/><rect class="l d" x="56" y="38" width="40" height="4" rx="2"/>'
    +'<text class="gros v" x="264" y="52" text-anchor="end">+$4,820</text><path class="trace v" pathLength="100" d="M56 74 C80 72 92 62 110 64 S140 54 158 56 S190 42 208 44 S240 30 264 26"/>');
  if(k==='comptes')return S('<g class="cf a"><rect class="pan" x="96" y="16" width="72" height="62" rx="10"/><circle class="anneau" cx="118" cy="40" r="11"/><rect class="l" x="108" y="62" width="44" height="4" rx="2"/></g>'
    +'<g class="cf b"><rect class="pan v" x="124" y="12" width="72" height="66" rx="10"/><circle class="anneau v" cx="146" cy="36" r="11"/><rect class="l" x="136" y="60" width="44" height="4" rx="2"/></g>'
    +'<g class="cf c"><rect class="pan vi" x="152" y="18" width="72" height="62" rx="10"/><circle class="anneau vi" cx="174" cy="42" r="11"/><rect class="l" x="164" y="64" width="44" height="4" rx="2"/></g>');
  if(k==='carte')return S('<rect class="pan" x="92" y="8" width="136" height="80" rx="12"/><circle class="fond" cx="128" cy="46" r="20"/><circle class="arc" cx="128" cy="46" r="20" pathLength="100"/>'
    +'<text class="moy" x="128" y="50" text-anchor="middle">72%</text><rect class="l" x="160" y="30" width="52" height="5" rx="2.5"/><text class="pt v" x="160" y="54">+$2,160</text><rect class="l d" x="160" y="64" width="36" height="4" rx="2"/>');
  if(k==='journee')return S('<path class="rail" d="M60 48H260"/><circle class="pt-r" cx="60" cy="48" r="5"/><circle class="pt-r" cx="160" cy="48" r="5"/><circle class="pt-r" cx="260" cy="48" r="5"/>'
    +'<circle class="mob" cx="60" cy="48" r="7"/><text class="lab" x="60" y="78" text-anchor="middle">Matin</text><text class="lab" x="160" y="78" text-anchor="middle">Séance</text><text class="lab" x="260" y="78" text-anchor="middle">Soir</text>'
    +'<text class="lab f" x="60" y="26" text-anchor="middle">Équation</text><text class="lab f" x="160" y="26" text-anchor="middle">Mode Trading</text><text class="lab f" x="260" y="26" text-anchor="middle">Discipline</text>');
  if(k==='discipline'){var r='';for(var j=0;j<3;j++)r+='<g class="ck" style="--i:'+j+'"><rect class="bx" x="98" y="'+(16+j*24)+'" width="16" height="16" rx="5"/><path class="cc" pathLength="20" d="M102 '+(24+j*24)+'l3 3 6-6"/><rect class="l" x="124" y="'+(21+j*24)+'" width="'+[96,80,104][j]+'" height="5" rx="2.5"/></g>';return S(r)}
  if(k==='progression'){var b='',h=[30,46,22,58,40,66,52];for(var q=0;q<7;q++)b+='<rect class="bar '+(q===2?'r':'v')+'" style="--i:'+q+'" x="'+(96+q*19)+'" y="'+(82-h[q])+'" width="12" height="'+h[q]+'" rx="3"/>';return S('<path class="axe" d="M88 82H232"/>'+b)}
  if(k==='calendrier'){var c='',m=[1,1,0,2,1,0,0,1,2,1,1,0,1,1,1,2,0,1,1,1,0];for(var z=0;z<21;z++){var x=104+(z%7)*16,y=14+Math.floor(z/7)*24;c+='<rect class="cs '+['v','vide','r'][m[z]]+'" style="--i:'+z+'" x="'+x+'" y="'+y+'" width="12" height="18" rx="3.5"/>'}return S(c)}
  if(k==='argent')return S('<rect class="bar v" x="120" y="16" width="26" height="34" rx="5"/><rect class="bar r" x="174" y="50" width="26" height="22" rx="5"/><path class="axe" d="M104 50H216"/>'
    +'<text class="lab" x="133" y="88" text-anchor="middle">Payouts</text><text class="lab" x="187" y="88" text-anchor="middle">Dépenses</text><text class="pt v" x="232" y="36">net</text>');
  if(k==='compta')return S('<rect class="pan" x="128" y="44" width="64" height="44" rx="10"/><rect class="fente" x="140" y="44" width="40" height="5" rx="2.5"/><g class="recu"><rect class="pap" x="144" y="6" width="32" height="40" rx="4"/><rect class="l" x="150" y="14" width="20" height="3" rx="1.5"/><rect class="l" x="150" y="22" width="14" height="3" rx="1.5"/><rect class="l" x="150" y="30" width="18" height="3" rx="1.5"/></g>');
  if(k==='firmes'){
    var F=[];try{F=typeof cpfFirmesMode==='function'?cpfFirmesMode():typeof cpfFirmes==='function'?cpfFirmes():[]}catch(_){}
    var lg=F.filter(function(f){return f.logo}).slice(0,8).map(function(f){return '<span class="tu-i-fl"><img src="'+tuEsc(f.logo)+'" alt=""></span>'}).join('');
    return '<div class="tu-i-firmes"><div class="tu-i-rail">'+lg+lg+'</div></div>';
  }
  if(k==='comparer')return S('<rect class="pan v" x="92" y="10" width="64" height="76" rx="10"/><rect class="pan" x="164" y="10" width="64" height="76" rx="10"/>'
    +'<rect class="l" x="102" y="22" width="34" height="5" rx="2.5"/><rect class="l" x="174" y="22" width="34" height="5" rx="2.5"/>'
    +'<rect class="jb v" x="102" y="40" width="44" height="6" rx="3"/><rect class="jb" x="174" y="40" width="30" height="6" rx="3"/><rect class="jb v" x="102" y="54" width="38" height="6" rx="3"/><rect class="jb" x="174" y="54" width="24" height="6" rx="3"/>'
    +'<circle class="badge" cx="150" cy="14" r="9"/><path class="cc" d="M146 14l3 3 5-5"/>');
  if(k==='commu')return S('<circle class="av a" cx="122" cy="40" r="15"/><circle class="av b" cx="160" cy="34" r="17"/><circle class="av c" cx="198" cy="40" r="15"/>'
    +'<g class="jours"><rect class="cs v" x="112" y="66" width="10" height="10" rx="3"/><rect class="cs v" x="126" y="66" width="10" height="10" rx="3"/><rect class="cs r" x="140" y="66" width="10" height="10" rx="3"/><rect class="cs v" x="154" y="66" width="10" height="10" rx="3"/><rect class="cs v" x="168" y="66" width="10" height="10" rx="3"/><rect class="cs vide" x="182" y="66" width="10" height="10" rx="3"/><rect class="cs v" x="196" y="66" width="10" height="10" rx="3"/></g>');
  if(k==='pupitre')return S('<rect class="pan" x="72" y="8" width="176" height="80" rx="12"/><circle class="pastille" cx="90" cy="24" r="4"/><rect class="l" x="100" y="21" width="44" height="5" rx="2.5"/>'
    +'<g class="avs"><circle class="av a" cx="98" cy="52" r="10"/><circle class="av b" cx="113" cy="52" r="10"/><circle class="av c" cx="128" cy="52" r="10"/></g>'
    +'<rect class="bar v moral" x="150" y="48" width="58" height="8" rx="4"/><rect class="bar r moral" x="211" y="48" width="25" height="8" rx="4"/>'
    +'<rect class="l d" x="88" y="72" width="62" height="5" rx="2.5"/><rect class="l d" x="160" y="72" width="76" height="5" rx="2.5"/>');
  if(k==='recherche')return '<div class="tu-i-rech"><span class="tu-i-champ"><i></i><b>Apex 50K</b><em></em></span><span class="tu-i-k"><kbd>'+tuMod()+'</kbd><kbd>K</kbd></span></div>';
  if(k==='notifs')return S('<g class="cloche"><path class="tr" d="M146 64h28M150 64V44a10 10 0 0 1 20 0v20M156 70a4 4 0 0 0 8 0"/></g><circle class="pastille" cx="172" cy="34" r="5"/>');
  if(k==='moi')return S('<circle class="av b" cx="132" cy="30" r="13"/><rect class="l" x="152" y="26" width="40" height="6" rx="3"/><g class="pop"><rect class="pan" x="116" y="50" width="96" height="40" rx="10"/><rect class="l" x="128" y="60" width="50" height="5" rx="2.5"/><rect class="l d" x="128" y="74" width="40" height="5" rx="2.5"/></g>');
  if(k==='bande'){var t='';for(var w=0;w<6;w++)t+='<g transform="translate('+(w*120)+',0)"><circle class="pt-r" cx="16" cy="48" r="7"/><rect class="l" x="30" y="45" width="34" height="5" rx="2.5"/><path class="tr '+(w%3===2?'r':'v')+'" d="M70 '+(w%3===2?'42 L78 46 L86 44 L94 52':'54 L78 50 L86 52 L94 42')+'"/></g>';return S('<g class="defile">'+t+'</g>')}
  if(k==='clavier')return '<div class="tu-i-cla"><kbd class="k1">G</kbd><span class="tu-i-plus">puis</span><kbd class="k2">C</kbd><span class="tu-i-fl2">'+tuIco('fleche')+'</span><b>Challenges</b></div>';
  return '';
}

/* ─── L'ouverture ─── */
function tuOuvrir(o){
  o=o||{};
  if(TU.on)return;
  // Une fenêtre ouverte (Mon profil, la palette, l'aide) se ferme d'abord.
  try{if(typeof closeSettings==='function'&&document.querySelector('#settings-overlay.active'))closeSettings()}catch(_){}
  document.querySelectorAll('.jdk.on,.v2-aide.on').forEach(function(x){x.classList.remove('on')});
  var d=getUserData()||{}, T=d.tutoriel||{};
  TU.L=tuEtapes();
  TU.vus={};(T.vues||[]).forEach(function(v){TU.vus[v]=1});
  TU.apres=o.apres||'';
  // La page de départ : sa vue, sa phase et sa section (« Live », « Démo » : des comptes de leur phase, montrés à part).
  TU.dep={vue:typeof currentView!=='undefined'?currentView:'home',phase:typeof currentPhase!=='undefined'?currentPhase:'challenge',live:typeof vueLive!=='undefined'&&!!vueLive,
    demo:typeof vueDemo!=='undefined'&&!!vueDemo,
    y:scrollY,sideOff:document.documentElement.classList.contains('v2-side-off'),sideOpen:!!(document.getElementById('sidebar')||{classList:{contains:function(){return false}}}).classList.contains('open')};
  var el=document.getElementById('tu');
  if(!el){el=document.createElement('div');el.id='tu';document.body.appendChild(el)}
  el.className='tu';el.setAttribute('data-casse','non');
  el.innerHTML='<div class="tu-bloc" aria-hidden="true"></div><div class="tu-trou" aria-hidden="true"></div><div class="tu-lien" aria-hidden="true"></div>'
    +'<div class="tu-bulle" role="dialog" aria-modal="true" aria-labelledby="tu-t" aria-describedby="tu-d" tabindex="-1" data-carre></div>'
    +'<div class="tu-sr" aria-live="polite" id="tu-annonce"></div>';
  TU.el=el;TU.on=true;TU.rect=null;TU.cibles=[];TU.ic=-1;TU.cle=null;
  document.documentElement.classList.add('tu-actif');
  tuInerte(true);
  el.classList.add('on');
  // Reprise : là où la visite s'était arrêtée, si on le veut.
  var k=TU.L.map(function(x){return x.id}).indexOf(T.etape);
  TU.reprise=(o.reprendre!==false&&T.etat==='interrompu'&&k>0&&k<TU.L.length-1)?k:0;
  if(o.reprendre===true&&TU.reprise){tuAller(TU.reprise,1);return}
  tuAller(0,1);
  tuSuivre();
}
/* L'app derrière la visite : ni focus, ni lecteur d'écran. */
function tuInerte(on){
  var L=document.querySelectorAll('body > .hud-bar, body > .v2-tick, body > #sidebar, body > .sidebar-scrim, body > .view');
  L.forEach(function(e){if(on){e.setAttribute('inert','');e.setAttribute('data-tu-inerte','1')}else if(e.getAttribute('data-tu-inerte')){e.removeAttribute('inert');e.removeAttribute('data-tu-inerte')}});
}

/* ─── Une étape ─── */
async function tuAller(i,dir){
  if(!TU.on)return;
  i=Math.max(0,Math.min(TU.L.length-1,i));
  var jeton=++TU.jeton;
  TU.i=i;
  var e=TU.L[i], el=TU.el, b=el.querySelector('.tu-bulle');
  b.classList.add('change');
  // La scène : la vue à montrer, le menu à ouvrir.
  await tuPreparer(e);
  if(jeton!==TU.jeton||!TU.on)return;
  var cibles=await tuAttendreCible(e);
  if(jeton!==TU.jeton||!TU.on)return;
  if(cibles.length&&!tuCalme())tuPoser(cibles);
  await tuCadrer(e,cibles);
  if(jeton!==TU.jeton||!TU.on)return;
  TU.cibles=cibles;TU.ic=i;
  b.innerHTML=tuBulleHTML(e,i);
  b.classList.toggle('centre',!cibles.length);
  b.setAttribute('data-etape',e.id);
  tuMesurer(true);
  b.classList.remove('change');
  if(!tuCalme()){b.classList.remove('entre');void b.offsetWidth;b.classList.add('entre')}
  setTimeout(function(){if(TU.on&&jeton===TU.jeton){try{b.focus({preventScroll:true})}catch(_){}}},40);
  var an=el.querySelector('#tu-annonce');if(an)an.textContent='Étape '+(i+1)+' sur '+TU.L.length+'. '+(e.titre||'');
  TU.vus[e.id]=1;
  tuSauver('en-cours');
}
function tuTexte(e){return typeof e.texte==='function'?e.texte():(e.texte||'')}
function tuBulleHTML(e,i){
  var N=TU.L.length, der=i===N-1, prem=i===0;
  var liste=e.liste?'<ul class="tu-liste">'+e.liste.map(function(x,j){return '<li style="--i:'+j+'"><span>'+tuIco(x[0])+'</span><b>'+tuEsc(x[1])+'</b><em>'+tuEsc(x[2])+'</em></li>'}).join('')+'</ul>':'';
  var act='';
  if(prem&&TU.reprise){
    var r=TU.L[TU.reprise];
    act='<button type="button" class="tu-btn" data-tu="recommencer">Recommencer</button><button type="button" class="tu-go" data-tu="reprendre">Reprendre · '+tuEsc(r.ch)+'<span class="tu-go-n">'+(TU.reprise+1)+'/'+N+'</span>'+tuIco('fleche')+'</button>';
  }else if(prem)act='<button type="button" class="tu-btn" data-tu="quitter">Plus tard</button><button type="button" class="tu-go" data-tu="suivant">C’est parti'+tuIco('fleche')+'</button>';
  else if(der)act='<button type="button" class="tu-btn" data-tu="precedent">'+tuIco('retour')+'<span>Précédent</span></button><button type="button" class="tu-go" data-tu="terminer">Terminer'+tuIco('ok')+'</button>';
  else act='<button type="button" class="tu-btn tu-prec" data-tu="precedent" aria-label="Étape précédente">'+tuIco('retour')+'<span>Précédent</span></button><button type="button" class="tu-go" data-tu="suivant">Suivant'+tuIco('fleche')+'</button>';
  var fin=der?tuRaccourcisFinHTML():'';
  var segs='';for(var k=0;k<N;k++)segs+='<i class="'+(k<i?'fait':k===i?'cours':'')+'"></i>';
  return '<div class="tu-illu">'+tuIllu(e.illu)+'</div>'
    +'<div class="tu-c"><p class="tu-sur"><span>'+tuEsc(e.ch)+'</span><em>'+(i+1)+' / '+N+'</em></p>'
      +'<h2 class="tu-h" id="tu-t">'+tuEsc(e.titre)+'</h2>'
      +'<div class="tu-d" id="tu-d">'+(tuTexte(e)?'<p>'+tuTexte(e)+'</p>':'')+liste+fin+'</div></div>'
    +'<div class="tu-prog" aria-hidden="true">'+segs+'</div>'
    +'<div class="tu-pied">'+(!der&&!prem?'<button type="button" class="tu-passer" data-tu="quitter">Passer la visite</button>':'<span></span>')+'<span class="tu-act">'+act+'</span></div>'
    +'<button type="button" class="tu-x" data-tu="quitter" aria-label="Fermer la visite">'+tuIco('croix')+'</button>'
    +'<i class="tu-fleche" aria-hidden="true"></i>';
}
/* La dernière bulle propose de quoi commencer, selon ce qui manque. */
function tuRaccourcisFinHTML(){
  var L=[];
  if(!tuNbComptes())L.push(['plus','Ajouter mon premier compte','compte']);
  L.push(['soleil','Ouvrir Ma stratégie','equation']);
  L.push(['comparer','Ouvrir le comparateur','comparateur']);
  L.push(['bouclier','Régler ma Discipline','discipline']);
  return '<div class="tu-go-l">'+L.slice(0,3).map(function(x){return '<button type="button" class="tu-puce" data-tu="aller" data-v="'+x[2]+'">'+tuIco(x[0])+x[1]+'</button>'}).join('')+'</div>';
}

/* Ce qu'une étape demande : une vue, le menu ouvert (ou fermé). */
async function tuPreparer(e){
  var side=document.getElementById('sidebar');
  if(e.vue){
    var phaseVoulue=e.phase||null;
    if(e.vue==='dashboard'){
      if(typeof applyPhase==='function'&&phaseVoulue)applyPhase(phaseVoulue);
      if(currentView!=='dashboard')switchView('dashboard');
    }else if(typeof currentView==='undefined'||currentView!==e.vue)switchView(e.vue);
    await tuAttendre(tuCalme()?60:260);
  }
  var veutMenu=!!e.menu||(!!e.nav&&tuMenuFixe());
  if(tuMenuFixe()){
    document.documentElement.classList.toggle('v2-side-off',false);
  }else if(side){
    var ouvert=side.classList.contains('open');
    if(e.menu&&!ouvert){if(typeof setSidebar==='function')setSidebar(true);await tuAttendre(tuCalme()?40:300)}
    else if(!e.menu&&ouvert){if(typeof setSidebar==='function')setSidebar(false);await tuAttendre(tuCalme()?40:240)}
  }
  return veutMenu;
}
function tuAttendre(ms){return new Promise(function(r){setTimeout(r,ms)})}
/* La cible peut arriver après le rendu d'une vue : on l'attend un peu. */
async function tuAttendreCible(e){
  if(e.centre||!e.cible)return [];
  // Une vue qui vient de s'ouvrir (ou le menu) peut dessiner sa cible un peu après ; ailleurs, c'est tout de suite.
  var essais=e.vue||e.menu?14:2;
  for(var t=0;t<essais;t++){
    var c=tuCibles(e);
    if(c.length)return c;
    await tuAttendre(90);
  }
  if(e.repli){var r=document.querySelector(e.repli);if(tuVisible(r))return [r]}
  return [];
}
function tuCibles(e){
  var c=typeof e.cible==='function'?e.cible():document.querySelector(e.cible);
  if(!c)return [];
  var L=Array.isArray(c)?c:[c];
  return L.filter(tuVisible);
}
/* Une vue qui arrive glisse en place pendant près d'une seconde (la vue, son hôte, son pupitre) : sous le voile,
   on la pose tout de suite, pour mesurer et cadrer sa vraie place. Les animations sans fin ne sont pas touchées. */
function tuPoser(L){
  var vus=[];
  L.forEach(function(el){
    for(var x=el;x&&x!==document.body&&x!==document.documentElement;x=x.parentElement){
      if(vus.indexOf(x)>=0)break;vus.push(x);
      (x.getAnimations?x.getAnimations():[]).forEach(function(a){
        try{var t=a.effect&&a.effect.getComputedTiming();if(a.playState!=='finished'&&t&&isFinite(t.endTime))a.finish()}catch(_){}
      });
    }
  });
}
/* Une cible encore cachée par l'apparition au défilement (.jd-rv sans .in : invisible et décalée de 22 px, sans
   animation en cours) : la visite la montre tout de suite, à sa vraie place. Sinon sa mesure dépend de l'instant où
   l'observateur la révèle — tard sur une machine chargée ou un téléphone lent, après le défilement : la carte était
   mesurée décalée et finissait 22 px trop haut, sous la bande défilante. */
function tuReveler(L){
  L.forEach(function(el){
    for(var x=el;x&&x!==document.body&&x!==document.documentElement;x=x.parentElement){
      if(!x.classList||!x.classList.contains('jd-rv')||x.classList.contains('in'))continue;
      x.classList.add('in');
      (x.getAnimations?x.getAnimations():[]).forEach(function(a){
        try{var t=a.effect&&a.effect.getComputedTiming();if(a.playState!=='finished'&&t&&isFinite(t.endTime))a.finish()}catch(_){}
      });
    }
  });
}
/* Faire entrer la cible dans l'écran : la page, ou le menu qui défile. */
async function tuCadrer(e,cibles){
  if(!cibles.length)return;
  tuReveler(cibles);
  await tuPosee(cibles);
  var side=document.getElementById('sidebar'), r=tuUnion(cibles), vh=innerHeight;
  var haut=tuHautSur(), bas=tuMobile()?Math.min(vh*.5,330)+28:24;
  if(side&&side.contains(cibles[0])&&cibles[0]!==side){
    var sr=side.getBoundingClientRect(), dispo=Math.min(sr.bottom,vh-bas)-Math.max(sr.top,haut);
    var dans=r.top>=Math.max(sr.top,haut)+8&&r.bottom<=Math.min(sr.bottom,vh-bas)-8;
    if(!dans){side.scrollTop+=r.top-(Math.max(sr.top,haut)+Math.max(12,(dispo-r.height)/3));await tuAttendre(60)}
    return;
  }
  if(cibles[0]===side)return;
  // Dans la barre du haut (ou la bande) : rien à faire défiler.
  if(cibles[0].closest&&cibles[0].closest('.hud-bar,.v2-tick'))return;
  var place=vh-haut-bas, dy=0;
  // Sur ordinateur, la bulle se pose sous la cible : on garde la place qu'il lui faut (sur un écran peu haut,
  // celle de la bulle sans illustration ; une cible plus grande encore monte tout en haut).
  var bulle=tuMobile()?0:(r.height+356+40<=vh-haut?356:260);
  if(!tuMobile()&&e.pos==='bas'){
    if(r.top<haut+4||r.bottom+bulle+34>vh)dy=r.top-haut-4;
  }else if(r.top<haut+8||r.bottom>vh-bas-8){
    dy=r.height<=place?r.top-haut-Math.max(12,(place-r.height)/3):r.top-haut-12;
  }
  if(Math.abs(dy)>2){
    window.scrollBy({top:dy,behavior:'auto'});
    await tuAttendre(tuCalme()?30:120);
    // L'apparition au défilement fait glisser une carte qui entre dans l'écran : une fois posée, elle ne doit pas
    // finir sous la barre du haut.
    await tuPosee(cibles);
    var r2=tuUnion(cibles);
    if(r2.top<haut+4&&r2.height<=vh-haut){window.scrollBy({top:r2.top-haut-12,behavior:'auto'});await tuAttendre(tuCalme()?30:60)}
  }
}
/* Une cible qui glisse encore (entrée animée d'une vue, apparition au défilement) : on attend qu'elle soit posée avant
   de la mesurer (seules les animations qui ont une fin, 1,2 s au plus). */
async function tuPosee(cibles){
  if(tuCalme())return;
  var anims=[];
  cibles.forEach(function(c){if(c&&c.getAnimations)c.getAnimations().forEach(function(a){var t=a.effect&&a.effect.getComputedTiming?a.effect.getComputedTiming():null;if(t&&isFinite(t.endTime))anims.push(a.finished.catch(function(){}))})});
  if(anims.length)await Promise.race([Promise.all(anims),tuAttendre(1200)]);
}
/* Le haut sûr : sous la barre (et la bande défilante). */
function tuHautSur(){
  var b=document.querySelector('.hud-bar'), t=document.querySelector('.v2-tick'), h=b?b.getBoundingClientRect().bottom:64;
  if(t&&tuVisible(t))h=Math.max(h,t.getBoundingClientRect().bottom);
  return h+8;
}
function tuUnion(L){
  var x1=1e9,y1=1e9,x2=-1e9,y2=-1e9;
  L.forEach(function(e){var r=e.getBoundingClientRect();x1=Math.min(x1,r.left);y1=Math.min(y1,r.top);x2=Math.max(x2,r.right);y2=Math.max(y2,r.bottom)});
  return {left:x1,top:y1,right:x2,bottom:y2,width:x2-x1,height:y2-y1};
}
function tuRayon(el){var s=getComputedStyle(el);return Math.max(parseFloat(s.borderTopLeftRadius)||0,parseFloat(s.borderBottomRightRadius)||0)}

/* ─── Le projecteur et la bulle, posés sur la cible ─── */
function tuMesurer(nouveau){
  if(!TU.on||!TU.el)return;
  var e=TU.L[TU.i], el=TU.el, trou=el.querySelector('.tu-trou'), lien=el.querySelector('.tu-lien'), b=el.querySelector('.tu-bulle');
  if(nouveau)b.classList.remove('compacte');
  var C=(TU.cibles||[]).filter(tuVisible);
  // La vue s'est redessinée (un enregistrement, des données arrivées) : la cible d'avant n'est plus dans la
  // page, le projecteur reprend la nouvelle — seulement une fois l'étape posée.
  if(!nouveau&&TU.ic===TU.i&&TU.cibles&&TU.cibles.length&&TU.cibles.some(function(x){return !x.isConnected})){
    var N=tuCibles(e);
    if(!N.length&&e.repli){var r=document.querySelector(e.repli);if(tuVisible(r))N=[r]}
    if(N.length){TU.cibles=N;C=N}
  }
  // Pendant un changement de vue, l'ancienne cible disparaît : le projecteur l'attend.
  if(!C.length&&(TU.cibles||[]).length&&!nouveau)return;
  var vw=innerWidth, vh=innerHeight, M=tuMobile();
  var R=null;
  if(C.length){
    var u=tuUnion(C), pad=C.length>1?8:(C[0].id==='sidebar'?4:7);
    var bas=M?(b.offsetHeight||300)+24:0;
    // Au téléphone, une grande cible que la bulle couperait : la bulle laisse d'abord son illustration.
    if(M&&nouveau&&u.bottom+pad>vh-4-bas){b.classList.add('compacte');bas=(b.offsetHeight||300)+24}
    R={left:Math.max(4,u.left-pad),top:Math.max(4,u.top-pad),right:Math.min(vw-4,u.right+pad),bottom:Math.min(vh-4-bas,u.bottom+pad)};
    R.width=Math.max(0,R.right-R.left);R.height=Math.max(0,R.bottom-R.top);
    R.r=Math.min(26,Math.max(10,(C.length===1?tuRayon(C[0]):12)+pad*.6));
    if(R.height<8){R.top=Math.min(R.top,vh-bas-40);R.height=Math.max(R.height,30)}
    // Une grande cible (un pupitre entier) : la bulle se pose dessous. Pas la place : elle laisse d'abord son
    // illustration (écran peu haut), puis le projecteur ne garde que le haut de la cible.
    if(!M&&e.pos==='bas'&&R.width>vw*.5){
      var bh=b.offsetHeight||340, lim=vh-bh-34;
      if(nouveau&&R.bottom>lim){b.classList.add('compacte');bh=b.offsetHeight||bh;lim=vh-bh-34}
      if(R.bottom>lim&&lim-R.top>=140){R.bottom=lim;R.height=R.bottom-R.top;R.coupe=true}
    }
  }
  var cle=R?[R.left,R.top,R.width,R.height].map(Math.round).join(','):'c';
  if(!nouveau&&cle===TU.cle)return;
  TU.cle=cle;TU.rect=R;
  trou.classList.toggle('glisse',!!nouveau&&!tuCalme());
  if(R){
    trou.style.cssText='left:'+R.left+'px;top:'+R.top+'px;width:'+R.width+'px;height:'+R.height+'px;border-radius:'+R.r+'px';
    trou.classList.remove('vide');
  }else{
    trou.style.cssText='left:'+(vw/2)+'px;top:'+(vh/2)+'px;width:0;height:0;border-radius:50%';
    trou.classList.add('vide');
  }
  if(nouveau&&R&&!tuCalme()){trou.classList.remove('ping');void trou.offsetWidth;trou.classList.add('ping')}
  // L'entrée du menu de la page montrée, éclairée à côté.
  var n=e.nav?(typeof e.nav==='function'?e.nav():document.querySelector(e.nav)):null;
  if(n&&tuVisible(n)&&tuMenuFixe()&&R){
    var nr=n.getBoundingClientRect();
    lien.style.cssText='left:'+(nr.left-3)+'px;top:'+(nr.top-3)+'px;width:'+(nr.width+6)+'px;height:'+(nr.height+6)+'px';
    lien.classList.add('on');
  }else lien.classList.remove('on');
  tuPlacer(R);
}
function tuPlacer(R){
  var b=TU.el.querySelector('.tu-bulle'), f=b.querySelector('.tu-fleche'), vw=innerWidth, vh=innerHeight, m=16, e=TU.L[TU.i];
  b.style.left=b.style.top=b.style.right=b.style.bottom='';
  if(tuMobile()){
    b.classList.add('feuille');b.classList.remove('h','b','g','d');
    if(f)f.style.display='none';
    if(!R)b.classList.add('milieu');else b.classList.remove('milieu');
    return;
  }
  b.classList.remove('feuille','milieu');
  var bw=b.offsetWidth, bh=b.offsetHeight;
  if(!R){b.style.left=Math.round((vw-bw)/2)+'px';b.style.top=Math.round(Math.max(m,(vh-bh)/2))+'px';if(f)f.style.display='none';b.classList.remove('h','b','g','d');return}
  var ecart=18, cx=R.left+R.width/2, cy=R.top+R.height/2;
  var cl=function(v,a,z){return Math.max(a,Math.min(z,v))};
  var poses={
    droite:{x:R.right+ecart,y:cl(cy-bh/2,m+60,vh-bh-m),ok:R.right+ecart+bw<=vw-m,c:'d'},
    gauche:{x:R.left-ecart-bw,y:cl(cy-bh/2,m+60,vh-bh-m),ok:R.left-ecart-bw>=m,c:'g'},
    bas:{x:cl(cx-bw/2,m,vw-bw-m),y:R.bottom+ecart,ok:R.bottom+ecart+bh<=vh-m,c:'b'},
    haut:{x:cl(cx-bw/2,m,vw-bw-m),y:R.top-ecart-bh,ok:R.top-ecart-bh>=m,c:'h'}
  };
  var ordre=e.pos==='droite'?['droite','bas','gauche','haut']:e.pos==='bas'?['bas','haut','droite','gauche']:['droite','bas','gauche','haut'];
  var p=null;for(var i=0;i<ordre.length;i++){if(poses[ordre[i]].ok){p=poses[ordre[i]];break}}
  if(!p){p={x:vw-bw-m-8,y:vh-bh-m-8,c:''}}
  b.style.left=Math.round(p.x)+'px';b.style.top=Math.round(p.y)+'px';
  b.classList.remove('h','b','g','d');if(p.c)b.classList.add(p.c);
  if(f){
    if(!p.c){f.style.display='none';return}
    f.style.display='';
    if(p.c==='d'||p.c==='g'){f.style.top=cl(cy-p.y,22,bh-22)+'px';f.style.left=''}
    else{f.style.left=cl(cx-p.x,22,bw-22)+'px';f.style.top=''}
  }
}
/* La cible bouge (défilement, rendu, fenêtre redimensionnée) : le projecteur la suit. */
function tuSuivre(){
  cancelAnimationFrame(TU.raf);
  var dernier=0;
  var tic=function(t){
    if(!TU.on)return;
    if(t-dernier>90){dernier=t;tuMesurer(false)}
    TU.raf=requestAnimationFrame(tic);
  };
  TU.raf=requestAnimationFrame(tic);
}

/* ─── Les gestes ─── */
function tuSuivant(){if(TU.i>=TU.L.length-1)tuFermer('termine');else tuAller(TU.i+1,1)}
function tuPrecedent(){if(TU.i>0)tuAller(TU.i-1,-1)}
function tuAllerA(v){
  tuFermer('termine',true);
  setTimeout(function(){
    try{
      if(v==='compte'){if(typeof switchView==='function')switchView('dashboard');if(typeof addAccount==='function')addAccount()}
      else if(v==='equation'){if(typeof ouvrirRituel==='function')ouvrirRituel()}
      else if(v==='comparateur'){switchView('comparateur')}
      else if(v==='discipline'){switchView('risk');if(typeof dscCfgOuvrir==='function')setTimeout(function(){dscCfgOuvrir('tous')},200)}
    }catch(e){console.error('visite :',e)}
  },tuCalme()?0:320);
}
document.addEventListener('click',function(e){
  if(!TU.on)return;
  var t=e.target.closest&&e.target.closest('#tu [data-tu]');
  if(!t){
    // Un clic à côté de la bulle ne fait rien : la bulle le rappelle d'un léger signe.
    if(e.target.closest&&e.target.closest('#tu .tu-bloc')){var b=TU.el.querySelector('.tu-bulle');if(b&&!tuCalme()){b.classList.remove('signe');void b.offsetWidth;b.classList.add('signe')}}
    return;
  }
  e.preventDefault();
  var a=t.getAttribute('data-tu');
  if(a==='suivant')tuSuivant();
  else if(a==='precedent')tuPrecedent();
  else if(a==='quitter')tuFermer(TU.i>0?'interrompu':'plus-tard');
  else if(a==='terminer')tuFermer('termine');
  else if(a==='reprendre'){var k=TU.reprise;TU.reprise=0;tuAller(k,1)}
  else if(a==='recommencer'){TU.reprise=0;TU.vus={};tuAller(1,1)}
  else if(a==='aller')tuAllerA(t.getAttribute('data-v'));
});
window.addEventListener('keydown',function(e){
  if(!TU.on)return;
  // Une fenêtre de l'app par-dessus garde ses touches.
  if(document.querySelector('.jda-ov'))return;
  var k=e.key, b=TU.el&&TU.el.querySelector('.tu-bulle');
  if((e.metaKey||e.ctrlKey)&&/^[kbde]$/i.test(k)){e.preventDefault();e.stopImmediatePropagation();return}
  if(k==='Escape'){e.preventDefault();e.stopImmediatePropagation();tuFermer(TU.i>0&&TU.i<TU.L.length-1?'interrompu':TU.i===0?'plus-tard':'termine');return}
  if(k==='ArrowRight'||k==='PageDown'){e.preventDefault();e.stopImmediatePropagation();if(!(TU.i===0&&TU.reprise))tuSuivant();return}
  if(k==='ArrowLeft'||k==='PageUp'){e.preventDefault();e.stopImmediatePropagation();tuPrecedent();return}
  if(k==='Enter'){
    var t=e.target;
    if(t&&t.closest&&t.closest('#tu button')&&!t.classList.contains('tu-go'))return;   // le bouton fait son geste
    e.preventDefault();e.stopImmediatePropagation();
    var go=b&&b.querySelector('.tu-go');if(go)go.click();
    return;
  }
  if(k==='Tab'&&b){
    // Le focus reste dans la bulle.
    var F=[].slice.call(b.querySelectorAll('button')).filter(function(x){return x.offsetParent});
    if(!F.length)return;
    var i=F.indexOf(document.activeElement);
    e.preventDefault();e.stopImmediatePropagation();
    var j=e.shiftKey?(i<=0?F.length-1:i-1):(i<0||i>=F.length-1?0:i+1);
    F[j].focus();
    return;
  }
  // Les raccourcis de l'app (?, G…) attendent la fin de la visite.
  if(!e.metaKey&&!e.ctrlKey&&!e.altKey&&k.length===1){e.stopImmediatePropagation()}
},true);
addEventListener('resize',function(){if(TU.on){TU.L=tuEtapes();tuMesurer(true)}});

/* ─── La fin (ou la pause) ─── */
function tuFermer(etat,sansRetour){
  if(!TU.on)return;
  TU.on=false;TU.jeton++;
  cancelAnimationFrame(TU.raf);
  tuSauver(etat);
  var el=TU.el, D=TU.dep||{};
  tuInerte(false);
  document.documentElement.classList.remove('tu-actif');
  el.classList.add('sort');
  setTimeout(function(){el.classList.remove('on','sort');el.innerHTML=''},tuCalme()?0:380);
  // Retour à la vue de départ, le menu comme il était.
  if(!sansRetour){
    try{
      if(D.vue==='dashboard'){if(typeof applyPhase==='function')applyPhase(D.demo?'demo':D.live?'live':D.phase);if(currentView!=='dashboard')switchView('dashboard')}
      else if(D.vue&&currentView!==D.vue&&['account','lien','riskday','parcours'].indexOf(D.vue)<0)switchView(D.vue);
      else if(D.vue&&['account','lien','riskday'].indexOf(D.vue)>=0)switchView('home');
      window.scrollTo(0,D.y||0);
    }catch(_){}
  }
  if(tuMenuFixe())document.documentElement.classList.toggle('v2-side-off',!!D.sideOff);
  else if(typeof setSidebar==='function')setSidebar(false);
  if(etat==='interrompu')tuToast('Visite en pause. Reprends-la depuis Mon profil, la palette ou l’aide.');
}
function tuSauver(etat){
  var d=getUserData(); if(!d)return;
  var T=Object.assign({v:1},d.tutoriel||{});
  var e=TU.L[TU.i];
  T.etat=etat;T.maj=new Date().toISOString();
  if(!T.debut)T.debut=T.maj;
  if(e&&etat!=='termine')T.etape=e.id;
  if(etat==='termine'){T.fin=T.maj;delete T.etape}
  T.vues=Object.keys(TU.vus||{});
  T.n=(T.n||0)+(etat==='termine'&&TU.i>=TU.L.length-1?1:0);
  d.tutoriel=T;
  window.jdSauverMuet=1;
  try{saveUserData(d)}catch(_){}finally{window.jdSauverMuet=0}
}
function tuToast(t){
  var x=document.getElementById('tu-toast');
  if(!x){x=document.createElement('div');x.id='tu-toast';x.setAttribute('role','status');document.body.appendChild(x)}
  x.innerHTML=tuIco('boussole')+'<span>'+tuEsc(t)+'</span>';
  x.classList.remove('on');void x.offsetWidth;x.classList.add('on');
  clearTimeout(TU.tToast);TU.tToast=setTimeout(function(){x.classList.remove('on')},4200);
}

/* ─── L'état, lu par Mon profil et la palette ─── */
function tuEtat(){
  var T=(getUserData()||{}).tutoriel||{}, L=tuEtapes(), k=L.map(function(x){return x.id}).indexOf(T.etape);
  return {etat:T.etat||'',etape:k,total:L.length,ch:k>=0?L[k].ch:'',fini:T.etat==='termine'};
}
/* Une visite laissée en pause (ou remise à plus tard) se rappelle une fois, discrètement. */
function tuRappel(){
  var d=getUserData(); if(!d||!d.onboarded||TU.on)return;
  var T=d.tutoriel||{};
  if(!(T.etat==='interrompu'||T.etat==='plus-tard')||T.rappel)return;
  if(document.querySelector('#ob.on'))return;
  var E=tuEtat();
  var x=document.getElementById('tu-rappel');
  if(!x){x=document.createElement('div');x.id='tu-rappel';x.setAttribute('role','complementary');x.setAttribute('aria-label','Visite guidée');x.setAttribute('data-casse','non');document.body.appendChild(x)}
  var rep=T.etat==='interrompu'&&E.etape>0;
  x.innerHTML='<span class="tu-r-i">'+tuIco('boussole')+'</span><span class="tu-r-t"><b>'+(rep?'Ta visite guidée est en pause':'La visite guidée t’attend')+'</b><em>'+(rep?E.ch+' · '+(E.etape+1)+' / '+E.total:'Le tour de l’app en deux minutes')+'</em></span>'
    +'<button type="button" class="tu-r-go">'+(rep?'Reprendre':'Commencer')+'</button><button type="button" class="tu-r-x" aria-label="Ne plus me le proposer">'+tuIco('croix')+'</button>';
  x.querySelector('.tu-r-go').onclick=function(){x.classList.remove('on');tuOuvrir({reprendre:rep})};
  x.querySelector('.tu-r-x').onclick=function(){x.classList.remove('on')};
  T.rappel=new Date().toISOString();d.tutoriel=T;
  window.jdSauverMuet=1;try{saveUserData(d)}catch(_){}finally{window.jdSauverMuet=0}
  requestAnimationFrame(function(){x.classList.add('on')});
  setTimeout(function(){x.classList.remove('on')},14000);
}
window.tuOuvrir=tuOuvrir;window.tuRappel=tuRappel;window.tuEtat=tuEtat;
