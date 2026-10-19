/* ═══ MINOTOR — LA VISITE GUIDÉE EN MODE SWING (outils/swing/sw-tour.js) ═══
   Demande de l'utilisateur (18 octobre 2026) : « finaliser toutes les sections pour le swing ». En mode Swing, la visite
   guidée (outils/tutoriel/tutoriel.js : le projecteur, la bulle, le clavier, le téléphone) fait le tour du Swing ; en mode
   Scalping, elle reste celle d'avant, étape pour étape.
   - Ses étapes (swuEtapes) : la bienvenue, la bascule (#jdm), le menu (« Ma semaine »), puis le cockpit — ta semaine
     (#sw-salle), ton plan (#sw-plan), tes positions (#sw-pos), le stress test (#sw-stress), les 30 prochains jours (#sw-cal),
     où swinguer (#sw-regles) —, Mes comptes en swing (#cpt-salle), la Discipline, les Statistiques, le Calendrier, la
     Comptabilité, la Communauté (chacune visée par le premier bloc de sa vue, #view-…>.container : leur intérieur change
     avec le mode), la recherche ⌘K, la fin (« Ouvrir une position », « Poser mon plan de la semaine », « Régler ma
     Discipline »). Leurs petites scènes (swuIllu) : au style d'Apple, le vert pour un gain, le rouge pour une perte.
   - Son état est à part : data.tutoriel.sw, à la même forme que celui du Scalping (data.tutoriel : etat, etape, vues…).
     Le temps d'un appel au module de la visite, l'un prend la place de l'autre (swuAvec), puis tout est remis.
   - Mon profil (« Visite guidée du Swing »), la palette ⌘K et l'aide « ? » ouvrent la visite du mode affiché (tuOuvrir) ; le
     rappel discret (tuRappel) suit le mode : en Swing, une visite du Swing en pause, remise à plus tard ou jamais faite se
     rappelle une fois.
   Rien de natif ; le clavier et le téléphone sont ceux de la visite. */

var SWU={dedans:0};
if(typeof TU_IC!=='undefined'){
  TU_IC.lune='<path d="M19.5 14.6A7.8 7.8 0 0 1 9.4 4.5 7.8 7.8 0 1 0 19.5 14.6z"/>';
  TU_IC.couches='<path d="M12 3l9 4.5-9 4.5-9-4.5z"/><path d="M3 12l9 4.5 9-4.5M3 16.5L12 21l9-4.5"/>';
}
function swuModeSwing(){return typeof jdMode==='function'&&jdMode()==='swing'}
// La visite à l'écran (ou celle qu'on ouvre) est-elle celle du Swing ?
function swuVisiteSw(){return SWU.dedans>0||(typeof TU!=='undefined'&&TU.on?!!TU.sw:swuModeSwing())}

/* ─── L'état à part : data.tutoriel.sw ─── */
// Le module de la visite lit et écrit data.tutoriel : le temps d'un appel (synchrone), la visite du Swing y est posée, puis
// ce qu'il a écrit retourne dans data.tutoriel.sw et l'état du Scalping revient. saveUserData n'écrit que 400 ms plus tard,
// sur les données remises en place.
function swuAvec(fn,self,args){
  var d=typeof getUserData==='function'?getUserData():null;
  if(!d||typeof d!=='object'||SWU.dedans)return fn.apply(self,args);
  var avait=Object.prototype.hasOwnProperty.call(d,'tutoriel'), avant=d.tutoriel;
  var reel=avant&&typeof avant==='object'?avant:null;
  d.tutoriel=reel&&reel.sw&&typeof reel.sw==='object'?reel.sw:undefined;
  SWU.dedans++;
  try{return fn.apply(self,args)}
  finally{
    SWU.dedans--;
    var sw=d.tutoriel;
    if(sw&&typeof sw==='object'){var T=reel||{v:1};T.sw=sw;d.tutoriel=T}
    else if(avait)d.tutoriel=avant;else delete d.tutoriel;
  }
}
// Poser des champs dans l'état du Swing (sans la visite ouverte) : le rappel, « Explorer par moi-même » de l'onboarding.
function swuEtatPoser(o){
  var d=typeof getUserData==='function'?getUserData():null; if(!d)return;
  var T=Object.assign({v:1},d.tutoriel&&typeof d.tutoriel==='object'?d.tutoriel:{});
  T.sw=Object.assign({v:1},T.sw&&typeof T.sw==='object'?T.sw:{},o||{},{maj:new Date().toISOString()});
  d.tutoriel=T;
  window.jdSauverMuet=1;try{saveUserData(d)}catch(_){}finally{window.jdSauverMuet=0}
}

/* ─── Les étapes ─── */
function swuNbComptes(){
  var d=getUserData()||{},A=d.accounts||{};
  return Object.keys(A).filter(function(k){var a=A[k];return a&&(a.state||'active')==='active'&&(typeof jdCompteDuMode!=='function'||jdCompteDuMode(k,'swing',d))});
}
// La phase où montrer Mes comptes : celle qui a des comptes en swing (les réels d'abord ; « Démo » pour qui n'a en swing que
// des comptes démo, que « Challenges » ne montre pas).
function swuPhase(){
  var d=getUserData()||{},A=d.accounts||{},T=swuNbComptes().map(function(k){return A[k]}),L=T.filter(function(a){return !a.demo});
  if(L.some(function(a){return (a.phase||'challenge')==='challenge'}))return 'challenge';
  if(L.some(function(a){return a.phase==='funded'&&!a.live}))return 'funded';
  if(L.some(function(a){return a.live}))return 'live';
  if(T.some(function(a){return a.demo}))return 'demo';
  return 'challenge';
}
// Le premier bloc d'une vue : sa page change avec le mode, sa place non.
function swuHote(v){
  return function(){
    var c=document.querySelector('#view-'+v+'>.container')||document.getElementById('view-'+v);
    if(!c)return null;
    var L=[].slice.call(c.children).filter(function(x){return tuVisible(x)&&x.getBoundingClientRect().height>=40});
    return L[0]||c;
  };
}
function swuEtapes(){
  var M=tuMobile(), mod=tuMod(), n=swuNbComptes().length;
  return [
    {id:'intro',ch:'Visite du Swing',illu:'sw-intro',centre:true,
      titre:'Bienvenue dans ton cockpit Swing',
      texte:'Deux minutes pour faire le tour du mode Swing : ta semaine, ton plan, tes positions, le stress test et tes comptes. Arrête-toi quand tu veux, la visite reprendra là.'},
    {id:'bascule',ch:'Les deux modes',illu:'sw-bascule',cible:'#jdm',pos:'bas',
      titre:'La minute ou la semaine',
      texte:'Cette bascule passe du Scalping au Swing, et inversement : deux tableaux de bord, tes comptes de chaque côté. Le Scalping reste tel que tu le connais.'},
    {id:'menu',ch:'Le menu',illu:'sw-menu',menu:true,cible:function(){return tuGroupe('Ma semaine')},pos:'droite',
      titre:'Ta semaine, dans le menu',
      liste:[['calendrier','Plan de la semaine','ta forme, six voyants, ton feu et ta taille'],['couches','Mes positions','entrée, stop, cibles et thèse, position par position'],
        ['ecran','Mode Trading','les annonces et les niveaux, pendant la séance'],['bouclier','Discipline','ta checklist du soir, version swing']]},
    {id:'semaine',ch:'Ton cockpit',illu:'sw-semaine',vue:'home',cible:'#sw-salle',nav:'#sidebar .nav-item[data-view="home"]',pos:'bas',
      titre:'Ta semaine',
      texte:'Ce que tes positions ouvertes gagnent ou perdent, ton risque au stop, le réalisé de la semaine et du mois. Dessous, la semaine en bougies et la porte du week-end.'},
    {id:'plan',ch:'Ton cockpit',illu:'sw-plan',vue:'home',cible:'#sw-plan',nav:'#sidebar .nav-item[data-view="equation"]',pos:'bas',
      titre:'Ton plan de la semaine',
      texte:'Ta forme d’abord, puis six voyants : la volatilité, le calendrier, le week-end, tes comptes, les règles des firmes et la tendance. Le feu dit ta taille ; «\u00a0Poser mon plan\u00a0» le garde pour la semaine.'},
    {id:'positions',ch:'Ton cockpit',illu:'sw-pos',vue:'home',cible:'#sw-pos',nav:'#sidebar .nav-item[data-view="positions"]',pos:'bas',
      titre:'Tes positions',
      texte:'Une carte par position : stop, entrée, cibles et cours sur une même échelle, le latent et le R, puis ce qui l’attend — la règle de ta firme, la prochaine annonce, le rollover.'},
    {id:'stress',ch:'Ton cockpit',illu:'sw-stress',vue:'home',cible:'#sw-stress',pos:'bas',
      titre:'Le stress test',
      texte:'Et si le marché bougeait d’un coup ? Le curseur part d’un week-end sur dix, du côté qui te coûte : le drawdown de chacun de tes comptes avant et après, les stops sautés ou tenus.'},
    {id:'calendrier',ch:'Ton cockpit',illu:'sw-cal',vue:'home',cible:'#sw-cal',pos:'bas',
      titre:'Les 30 prochains jours',
      texte:'Les annonces fortes, la Fed, les résultats des poids lourds, les échéances d’options, le rollover des indices et les jours fériés : ce qui peut toucher une position gardée plusieurs jours.'},
    {id:'regles',ch:'Ton cockpit',illu:'sw-regles',vue:'home',cible:'#sw-regles',pos:'bas',
      titre:'Où swinguer',
      texte:'Chaque compte et ce que sa formule dit de la nuit, d’après le comparateur : gardée, ou à plat à quelle heure. Ta firme laisse passer la nuit sur ton compte ? «\u00a0Ce compte l’autorise\u00a0», et sa règle ne signale plus rien.'},
    {id:'comptes',ch:'Mes comptes',illu:'sw-comptes',vue:'dashboard',phase:swuPhase(),pos:'bas',
      cible:function(){var s=document.getElementById('cpt-salle');if(tuVisible(s))return s;return [].slice.call(document.querySelectorAll('#view-dashboard .account-card')).filter(tuVisible)[0]||null},
      repli:'#view-dashboard .section-title button[onclick="addAccount()"]',
      nav:function(){return document.querySelector('#sidebar .nav-item[data-phase="'+swuPhase()+'"]')},
      titre:n?'Tes comptes en swing':'Tes comptes, en swing',
      texte:'Chaque compte se trade en Scalping, en Swing ou dans les deux : tu le règles compte par compte. Une position clôturée compte dans son solde ; sa carte montre le latent et le risque au stop. Tes comptes pour t’entraîner ont leur section, « Démo », à part de ton argent réel.'},
    {id:'discipline',ch:'Ma semaine',illu:'sw-disc',vue:'risk',cible:swuHote('risk'),nav:'#sidebar .nav-item[data-view="risk"]',pos:'bas',
      titre:'Ta Discipline, version swing',
      texte:'Ta checklist du soir en mode Swing : le plan de la semaine, le stop posé à l’entrée, les nuits et les week-ends, ton mental. «\u00a0Configurer\u00a0» ouvre la bibliothèque du swing.'},
    {id:'stats',ch:'Ma progression',illu:'sw-stats',vue:'stats',cible:swuHote('stats'),nav:'#sidebar .nav-item[data-view="stats"]',pos:'bas',
      titre:'Tes statistiques',
      texte:'Tes positions clôturées en chiffres : la réussite, le R moyen, ce qui te rapporte et ce qui te coûte.'},
    {id:'kal',ch:'Ma progression',illu:'sw-kal',vue:'calendar',cible:swuHote('calendar'),nav:'#sidebar .nav-item[data-view="calendar"]',pos:'bas',
      titre:'Ton mois, jour par jour',
      texte:'Chaque position clôturée au jour de sa sortie, en vert ou en rouge, avec les annonces qui comptent. Un clic ouvre la journée.'},
    {id:'compta',ch:'Mon argent',illu:'sw-compta',vue:'compta-global',cible:swuHote('compta-global'),nav:'#sidebar .nav-item[data-view="compta-global"]',pos:'bas',
      titre:'Une seule comptabilité',
      texte:'Tes achats et tes payouts au dollar près, dans une seule comptabilité filtrée par mode : Tout, Scalping ou Swing. Une ligne suit le compte qu’elle nomme.'},
    {id:'commu',ch:'Communauté',illu:'sw-commu',vue:'commu',pos:'bas',
      cible:function(){var s=document.getElementById('cm-seuil');return tuVisible(s)?s:swuHote('commu')()},nav:'#sidebar .nav-item[data-view="commu"]',
      titre:'La Communauté',
      texte:'Le Fil, Explorer, le classement des payouts et la comparaison des séances : la même Communauté en Swing et en Scalping, et jamais un montant hors d’une séance que tu publies.'},
    {id:'recherche',ch:'La barre du haut',illu:'recherche',cible:'.hud-bar .hud-act',pos:'bas',
      titre:'Tout chercher',
      texte:'«\u00a0Plan de la semaine\u00a0», «\u00a0Ouvrir une position\u00a0», «\u00a0Le stress test\u00a0» : en mode Swing, la palette les connaît.'+(M?'':' <kbd>'+mod+'</kbd> <kbd>K</kbd> l’ouvre de partout.')},
    {id:'fin',ch:'C’est fini',illu:'sw-fin',centre:true,
      titre:'Bonne semaine.',
      texte:'Revois la visite quand tu veux : Mon profil → Préférences, la palette'+(M?'':' <kbd>'+mod+'</kbd> <kbd>K</kbd>')+' ou l’aide <kbd>?</kbd>. En mode Scalping, c’est la visite du Scalping.'}
  ];
}

/* ─── La fin : de quoi commencer ─── */
function swuFinHTML(){
  var L=[['plus','Ouvrir une position','sw-position'],['calendrier','Poser mon plan de la semaine','sw-plan'],['bouclier','Régler ma Discipline','discipline']];
  return '<div class="tu-go-l">'+L.map(function(x){return '<button type="button" class="tu-puce" data-tu="aller" data-v="'+x[2]+'">'+tuIco(x[0])+x[1]+'</button>'}).join('')+'</div>';
}
function swuAllerA(v){
  tuFermer('termine',true);
  setTimeout(function(){
    try{
      if(v==='sw-plan'){if(typeof swAller==='function')swAller('plan')}
      else{if(typeof swAller==='function')swAller('pos');setTimeout(function(){if(typeof swPosOuvrir==='function')swPosOuvrir()},260)}
    }catch(e){console.error('visite :',e)}
  },tuCalme()?0:320);
}

/* ─── Les petites scènes du Swing (même grille que celles de la visite : 320 × 96) ─── */
function swuSemaineN(){
  var iso=typeof todayISO==='function'?todayISO():new Date().toISOString().slice(0,10);
  try{if(typeof swSemaine==='function')return swSemaine(iso).n}catch(_){}
  return 42;
}
function swuIllu(k){
  var S=function(c){return '<svg class="tu-sv tu-sv-'+k+'" viewBox="0 0 320 96" aria-hidden="true">'+c+'</svg>'};
  if(k==='sw-intro')return '<div class="tu-i-logo swu"><span class="tu-i-seau"></span><b style="--i:0">Ta semaine</b><b style="--i:1">Tes positions</b><b style="--i:2">Tes week-ends</b></div>';
  if(k==='sw-fin')return '<div class="tu-i-logo fin swu"><span class="tu-i-seau"></span><svg viewBox="0 0 100 100" class="tu-i-ann"><circle cx="50" cy="50" r="44"/><circle class="p" cx="50" cy="50" r="44" pathLength="100"/></svg></div>';
  if(k==='sw-bascule')return S('<rect class="swu-rail" x="60" y="16" width="200" height="36" rx="18"/><rect class="swu-pouce" x="62" y="18" width="97" height="32" rx="16"/>'
    +'<text class="swu-seg" x="110.5" y="38.5" text-anchor="middle">Scalping</text><text class="swu-seg on" x="209.5" y="38.5" text-anchor="middle">Swing</text>'
    +'<text class="lab" x="110.5" y="72" text-anchor="middle">la minute</text><text class="lab f" x="209.5" y="72" text-anchor="middle">la semaine</text>');
  if(k==='sw-menu'){var g='',w=[54,46,58,44];for(var i=0;i<4;i++)g+='<rect class="swu-ic" x="126" y="'+(32+i*13)+'" width="7" height="7" rx="2"/><rect class="l" x="139" y="'+(33+i*13)+'" width="'+w[i]+'" height="5" rx="2.5"/>';
    return S('<rect class="pan" x="112" y="12" width="96" height="74" rx="12"/><rect class="swu-sel" x="119" y="41.5" width="82" height="13" rx="6.5"/>'
      +'<rect class="l d" x="124" y="21" width="34" height="5" rx="2.5"/>'+g)}
  if(k==='sw-semaine'){
    var C=[[160,1,56,40,36,60],[180,0,42,52,38,56],[200,1,50,32,26,54],[220,1,36,26,20,40],[240,0,24,30,18,34]],b='';
    C.forEach(function(c,i){var hi=Math.min(c[2],c[3]),lo=Math.max(c[2],c[3]);
      b+='<g class="swu-bg" style="--i:'+i+'"><path class="swu-mc '+(c[1]?'v':'r')+'" d="M'+c[0]+' '+c[4]+'V'+c[5]+'"/><rect class="swu-co '+(c[1]?'v':'r')+'" x="'+(c[0]-5)+'" y="'+hi+'" width="10" height="'+(lo-hi)+'" rx="2"/></g>'});
    return S('<text class="swu-mot" x="78" y="56">S'+swuSemaineN()+'</text><path class="axe" d="M148 64H252"/>'+b
      +'<rect class="swu-auj" x="231" y="13" width="18" height="54" rx="6"/>'
      +['L','M','M','J','V'].map(function(j,i){return '<text class="lab" x="'+(160+i*20)+'" y="80" text-anchor="middle">'+j+'</text>'}).join(''))}
  if(k==='sw-plan')return S('<rect class="swu-feu" x="96" y="15" width="28" height="66" rx="14"/><circle class="swu-l" cx="110" cy="29" r="8"/><circle class="swu-l" cx="110" cy="48" r="8"/><circle class="swu-l v" cx="110" cy="67" r="8"/>'
    +'<text class="pt" x="140" y="36">Feu vert</text><text class="lab" x="140" y="52">Taille normale · 8/10</text>'
    +['v','v','o','v','g','v'].map(function(c,i){return '<circle class="swu-vo '+c+'" style="--i:'+i+'" cx="'+(144+i*15)+'" cy="68" r="4.5"/>'}).join(''));
  if(k==='sw-pos')return S('<path class="swu-ech" d="M60 58H262"/><path class="swu-gain" d="M140 58H198"/>'
    +'<rect class="swu-tk r" x="78" y="50" width="4" height="16" rx="2"/><rect class="swu-tk" x="138" y="50" width="4" height="16" rx="2"/><rect class="swu-tk g" x="238" y="50" width="4" height="16" rx="2"/>'
    +'<path class="swu-lien" d="M198 44V58"/><g class="swu-px"><rect x="172" y="22" width="52" height="22" rx="11"/><text x="198" y="37.5" text-anchor="middle">+1,2 R</text></g>'
    +'<text class="lab" x="80" y="80" text-anchor="middle">Stop</text><text class="lab" x="140" y="80" text-anchor="middle">Entrée</text><text class="lab" x="240" y="80" text-anchor="middle">Cible</text>');
  if(k==='sw-stress')return S('<text class="lab f" x="118" y="24" text-anchor="middle">−1,8 %</text>'
    +'<path class="swu-ech" d="M60 36H260"/><path class="swu-perte g" d="M118 36H160"/><circle class="swu-pouce-c" cx="118" cy="36" r="8"/><path class="swu-zero" d="M160 29V43"/>'
    +'<text class="lab" x="92" y="60" text-anchor="end">Avant</text><rect class="swu-piste" x="100" y="53" width="160" height="9" rx="4.5"/><rect class="swu-dd" x="100" y="53" width="130" height="9" rx="4.5"/>'
    +'<text class="lab" x="92" y="78" text-anchor="end">Après</text><rect class="swu-piste" x="100" y="71" width="160" height="9" rx="4.5"/><rect class="swu-dd" x="100" y="71" width="74" height="9" rx="4.5"/><rect class="swu-perte d" x="174" y="71" width="56" height="9" rx="2"/>');
  if(k==='sw-cal'){var c='',ev={1:'b',7:'b',8:'o',12:'b'};
    for(var z=0;z<15;z++){var x=104+(z%5)*24,y=14+Math.floor(z/5)*22;c+='<rect class="swu-cs" style="--i:'+z+'" x="'+x+'" y="'+y+'" width="20" height="17" rx="4.5"/>'+(ev[z]?'<circle class="swu-ev '+ev[z]+'" cx="'+(x+10)+'" cy="'+(y+8.5)+'" r="2.6"/>':'')}
    return S(c+'<rect class="swu-auj" x="125.5" y="12.5" width="23" height="20" rx="6"/>')}
  if(k==='sw-regles')return S('<rect class="swu-logo" x="72" y="16" width="24" height="24" rx="7"/><rect class="l" x="104" y="20" width="76" height="5" rx="2.5"/><rect class="l d" x="104" y="31" width="50" height="4" rx="2"/>'
    +'<rect class="swu-sw on" x="212" y="18" width="38" height="22" rx="11"/><circle class="swu-sw-p" cx="239" cy="29" r="9"/>'
    +'<rect class="swu-logo" x="72" y="56" width="24" height="24" rx="7"/><rect class="l" x="104" y="60" width="64" height="5" rx="2.5"/><text class="swu-flat" x="104" y="78">À plat à 22:59</text>'
    +'<rect class="swu-sw" x="212" y="58" width="38" height="22" rx="11"/><circle class="swu-sw-p" cx="223" cy="69" r="9"/>');
  if(k==='sw-comptes')return S('<rect class="pan" x="96" y="12" width="128" height="72" rx="12"/><circle class="swu-md-f" cx="124" cy="38" r="13"/><circle class="swu-md" cx="124" cy="38" r="13" pathLength="100"/>'
    +'<rect class="l" x="146" y="27" width="56" height="5" rx="2.5"/><text class="pt v" x="146" y="49">+$1,240</text>'
    +'<polyline class="swu-cb" points="108,74 126,69 142,71 160,62 176,64"/><polyline class="swu-lat" points="176,64 194,58 210,60"/>');
  if(k==='sw-disc'){var r='';for(var j=0;j<3;j++)r+='<g class="swu-ck'+(j<2?' on':'')+'" style="--i:'+j+'"><circle cx="112" cy="'+(24+j*24)+'" r="8"/>'+(j<2?'<path pathLength="20" d="M108 '+(24+j*24)+'l3 3 5.5-6"/>':'')+'</g><rect class="l" x="128" y="'+(21+j*24)+'" width="'+[92,76,104][j]+'" height="5" rx="2.5"/>';return S(r)}
  // La réussite dans l'anneau d'Activité (apAnneau, le composant du site : gagnées en vert, perdues en rouge), les
  // positions en barres pleines autour de zéro.
  if(k==='sw-stats'){var H=[[18,1],[10,0],[24,1],[8,1],[14,0],[16,1]],br='';
    H.forEach(function(h,i){br+='<rect class="swu-r '+(h[1]?'v':'r')+'" style="--i:'+i+'" x="'+(5+i*15)+'" y="'+(h[1]?28-h[0]:28)+'" width="9" height="'+h[0]+'" rx="2"/>'});
    var an=typeof apAnneau==='function'?apAnneau([{v:58,t:'pos'},{v:42,t:'neg'}],{ep:13,c:'<b>58 %</b>'}):'';
    return '<div class="swu-st tu-sv-sw-stats" aria-hidden="true">'+an+'<svg class="tu-sv swu-st-b" viewBox="0 0 94 56"><path class="axe" d="M0 28H94"/>'+br+'</svg></div>'}
  if(k==='sw-kal'){var m=[1,1,0,2,1,0,0,1,2,1,1,0,1,1,1,2,0,1,1,1,0],cs='';
    for(var q=0;q<21;q++){var x2=100+(q%7)*18,y2=12+Math.floor(q/7)*24;cs+='<rect class="swu-kc '+['v','vide','r'][m[q]]+'" style="--i:'+q+'" x="'+x2+'" y="'+y2+'" width="14" height="18" rx="4"/>'}
    return S(cs)}
  if(k==='sw-compta')return S('<rect class="swu-rail" x="70" y="10" width="180" height="28" rx="14"/><rect class="swu-pouce f" x="190" y="12" width="58" height="24" rx="12"/>'
    +'<text class="swu-seg" x="100" y="28.5" text-anchor="middle">Tout</text><text class="swu-seg" x="159" y="28.5" text-anchor="middle">Scalping</text><text class="swu-seg on" x="219" y="28.5" text-anchor="middle">Swing</text>'
    +'<path class="axe" d="M110 68H210"/><rect class="swu-r v b1" x="128" y="48" width="22" height="20" rx="3"/><rect class="swu-r r b2" x="170" y="68" width="22" height="12" rx="3"/>');
  if(k==='sw-commu')return S('<circle class="swu-av a" cx="124" cy="34" r="14"/><circle class="swu-av b" cx="160" cy="30" r="16"/><circle class="swu-av c" cx="196" cy="34" r="14"/>'
    +[0,1,2,3,4,5,6].map(function(i){return '<rect class="swu-kc '+(i===2?'vide':i===5?'r':'v')+'" style="--i:'+i+'" x="'+(108+i*15)+'" y="64" width="11" height="11" rx="3"/>'}).join(''));
  return '';
}

/* ─── Le rappel discret, en mode Swing ─── */
function swuRappel(){
  var d=getUserData(); if(!d||!d.onboarded||TU.on)return;
  var T=d.tutoriel&&typeof d.tutoriel==='object'?d.tutoriel:{}, S=T.sw&&typeof T.sw==='object'?T.sw:null;
  // Une visite du Swing jamais faite se propose comme une visite remise à plus tard : le Swing arrive souvent après
  // l'onboarding. Une fois.
  if(S&&(S.rappel||!(S.etat==='interrompu'||S.etat==='plus-tard')))return;
  if(document.querySelector('#ob.on'))return;
  var E=tuEtat(), rep=!!S&&S.etat==='interrompu'&&E.etape>0;
  var x=document.getElementById('tu-rappel');
  if(!x){x=document.createElement('div');x.id='tu-rappel';x.setAttribute('role','complementary');x.setAttribute('aria-label','Visite guidée');x.setAttribute('data-casse','non');document.body.appendChild(x)}
  x.innerHTML='<span class="tu-r-i">'+tuIco('lune')+'</span><span class="tu-r-t"><b>'+(rep?'Ta visite du Swing est en pause':'La visite du mode Swing t’attend')+'</b><em>'+(rep?tuEsc(E.ch)+' · '+(E.etape+1)+' / '+E.total:'Ta semaine, tes positions, tes comptes en deux minutes')+'</em></span>'
    +'<button type="button" class="tu-r-go">'+(rep?'Reprendre':'Commencer')+'</button><button type="button" class="tu-r-x" aria-label="Ne plus me le proposer">'+tuIco('croix')+'</button>';
  x.querySelector('.tu-r-go').onclick=function(){x.classList.remove('on');tuOuvrir({reprendre:rep})};
  x.querySelector('.tu-r-x').onclick=function(){x.classList.remove('on')};
  swuEtatPoser({rappel:new Date().toISOString()});
  requestAnimationFrame(function(){x.classList.add('on')});
  setTimeout(function(){x.classList.remove('on')},14000);
}

/* ─── Mon profil → Préférences ─── */
function swuProfilHTML(){
  var E=tuEtat(), pause=E.etat==='interrompu'&&E.etape>0, jamais=!E.etat;
  return '<div class="pf-pref"><div><b>Visite guidée du Swing</b><span>'+(pause?'En pause à «\u00a0'+tuEsc(E.ch)+'\u00a0» ('+(E.etape+1)+' / '+E.total+'). Reprends-la, ou recommence depuis le début.'
      :'Le tour du mode Swing en deux minutes : ta semaine, ton plan, tes positions, le stress test et tes comptes. En mode Scalping, la visite du Scalping.')+'</span></div>'
    +'<button type="button" class="settings-btn" id="pf-visite" onclick="closeSettings();setTimeout(function(){tuOuvrir()},120)">'+(typeof pfIco==='function'?pfIco('visite'):'')+(pause?'Reprendre la visite':jamais?'Faire la visite':'Revoir la visite')+'</button></div>';
}
// Le mode change depuis Mon profil : la ligne de la visite suit.
function swuProfilMaj(){
  var b=document.getElementById('pf-visite'), l=b&&b.closest('.pf-pref');
  if(l&&typeof profilVisiteHTML==='function')l.outerHTML=profilVisiteHTML();
}

/* ─── Les enveloppes du module de la visite ─── */
(function(){
  if(typeof tuEtapes==='function'){var te=tuEtapes;tuEtapes=function(){return swuVisiteSw()?swuEtapes():te.apply(this,arguments)}}
  if(typeof tuOuvrir==='function'){
    var to=tuOuvrir;
    tuOuvrir=function(o){
      if(typeof TU==='undefined'||TU.on)return;
      var sw=swuModeSwing();
      TU.sw=sw;
      if(!sw)return to.apply(this,arguments);
      var r=swuAvec(to,this,arguments);
      // Une visite reprise tout de suite (le rappel) suit aussi sa cible quand la page défile.
      if(TU.on&&typeof tuSuivre==='function')tuSuivre();
      return r;
    };
    window.tuOuvrir=tuOuvrir;
  }
  if(typeof tuSauver==='function'){var ts=tuSauver;tuSauver=function(){return TU.sw?swuAvec(ts,this,arguments):ts.apply(this,arguments)}}
  if(typeof tuFermer==='function'){var tf=tuFermer;tuFermer=function(){var r=tf.apply(this,arguments);if(!TU.on)TU.sw=false;return r}}
  if(typeof tuEtat==='function'){
    var tt=tuEtat;
    tuEtat=function(){
      if(SWU.dedans||!swuModeSwing())return tt.apply(this,arguments);
      var r=swuAvec(tt,this,arguments);if(r)r.sw=true;return r;
    };
    window.tuEtat=tuEtat;
  }
  if(typeof tuRappel==='function'){var tr=tuRappel;tuRappel=function(){return swuModeSwing()?swuRappel():tr.apply(this,arguments)};window.tuRappel=tuRappel}
  if(typeof tuIllu==='function'){var ti=tuIllu;tuIllu=function(k){return /^sw-/.test(String(k||''))?swuIllu(k):ti.apply(this,arguments)}}
  if(typeof tuRaccourcisFinHTML==='function'){var rf=tuRaccourcisFinHTML;tuRaccourcisFinHTML=function(){return TU.sw?swuFinHTML():rf.apply(this,arguments)}}
  if(typeof tuAllerA==='function'){var aa=tuAllerA;tuAllerA=function(v){if(v!=='sw-position'&&v!=='sw-plan')return aa.apply(this,arguments);swuAllerA(v)}}
  if(typeof profilVisiteHTML==='function'){var pv=profilVisiteHTML;profilVisiteHTML=function(){return swuModeSwing()&&typeof tuOuvrir==='function'?swuProfilHTML():pv.apply(this,arguments)}}
  if(typeof jdModeProfil==='function'){var jp=jdModeProfil;jdModeProfil=function(){var r=jp.apply(this,arguments);try{swuProfilMaj()}catch(_){}return r}}
})();
