/* ══════════════════════════════════════════════════════════════════════
   LE PASS : LES OBJETS ET LA CARTE DE TRADER (outils/communaute/pass-cosmetiques.js)
   Ce qu'on gagne sur la piste, dans les coffres et à la Néo-Agora, et qu'on porte dans la Communauté (mythologie × trading × futur) :
   · les cadres, autour de la photo, partout où elle paraît (le Fil, les commentaires, le profil, le Classement, Explorer) ;
   · les bannières, le fond de la carte de trader et de l'en-tête du profil ;
   · les titres, sous le pseudo (le profil, le Classement, la carte) ; les citations, sur le profil et la carte ;
   · les habillages de certificat : la matière des certificats de payout et de challenge validé que le trader dessine
     (le labyrinthe, la lentille et la lueur ; le montant reste vert, le record reste en or) ;
   · (lot 3, 31 octobre 2026) les avatars, à la place de la photo partout dans la Communauté ; les typographies, celle du pseudo de
     la carte, de la plaque, du podium et de l'en-tête du profil (jamais le Fil) ; les ambiances, la teinte de la carte, du haut de
     ton Pass, de ta plaque et de tes images partagées (jamais le vert, le rouge ni l'or de l'action).
   Six raretés (PS_RARE : Mortel, Héroïque, Titan, Olympien, Divin, Primordial) ; excl = seulement sur la piste de la saison ; depart = donnés au départ. Le sceau du niveau
   (une capsule grise, le point à la couleur de la ligue, le niveau) suit le pseudo dans le Fil et le Classement.
   ══════════════════════════════════════════════════════════════════════ */
var PS_OBJ={
  // Les cadres
  'c-verre':{t:'cadre',nom:'Verre holographique',r:'commun',depart:1},
  'c-ardoise':{t:'cadre',nom:'Ardoise d’hoplite',r:'commun',excl:'A10'},
  'c-nuit':{t:'cadre',nom:'Nyx, session de nuit',r:'commun'},
  'c-acier':{t:'cadre',nom:'Acier d’Héphaïstos',r:'peucommun',excl:'A40'},
  'c-marbre':{t:'cadre',nom:'Marbre du parquet',r:'peucommun'},
  'c-bronze':{t:'cadre',nom:'Taureau de bronze',r:'peucommun'},
  'c-egee':{t:'cadre',nom:'Égée liquide',r:'rare',excl:'A80'},
  'c-meandre':{t:'cadre',nom:'Méandre de néon',r:'rare'},
  'c-fil':{t:'cadre',nom:'Fil d’or optique',r:'rare',excl:'B10'},
  'c-aurore':{t:'cadre',nom:'Éos, pré-ouverture',r:'epique'},
  'c-pourpre':{t:'cadre',nom:'Pourpre de Tyr',r:'epique'},
  'c-obsidienne':{t:'cadre',nom:'Obsidienne dark pool',r:'epique'},
  'c-labyrinthe':{t:'cadre',nom:'Labyrinthe quantique',r:'legendaire',excl:'A50'},
  'c-or':{t:'cadre',nom:'Lingot de Mycènes',r:'legendaire'},
  'c-minotaure':{t:'cadre',nom:'Cyber-Minotaure',r:'mythique',excl:'A100'},
  'c-olympe':{t:'cadre',nom:'Olympe Exchange',r:'mythique'},
  // Les bannières
  'b-nuit':{t:'banniere',nom:'Nuit sur le Nasdaq',r:'commun',depart:1},
  'b-ardoise':{t:'banniere',nom:'Ardoise du desk',r:'commun'},
  'b-sable':{t:'banniere',nom:'Crète 3000',r:'commun'},
  'b-marbre':{t:'banniere',nom:'Marbre du parquet',r:'peucommun',excl:'A70'},
  'b-aube':{t:'banniere',nom:'Pré-marché sur l’Égée',r:'peucommun'},
  'b-egee':{t:'banniere',nom:'Égée de liquidité',r:'rare'},
  'b-bougies':{t:'banniere',nom:'Les bougies de Delphes',r:'rare'},
  'b-labyrinthe':{t:'banniere',nom:'Labyrinthe du carnet',r:'epique',excl:'A25'},
  'b-meandre':{t:'banniere',nom:'Méandre de néon',r:'epique',excl:'B30'},
  'b-aurore':{t:'banniere',nom:'Éos, l’ouverture',r:'epique'},
  'b-pourpre':{t:'banniere',nom:'Comptoir de Tyr',r:'legendaire'},
  'b-or':{t:'banniere',nom:'Feuille d’or de Midas',r:'legendaire',excl:'B70'},
  'b-minotaure':{t:'banniere',nom:'Minotaure haussier',r:'mythique',excl:'B100'},
  'b-olympe':{t:'banniere',nom:'Olympe orbital',r:'mythique'},
  // Les titres
  't-apprenti':{t:'titre',nom:'Apprenti du Labyrinthe',r:'commun',depart:1},
  't-hoplite':{t:'titre',nom:'Hoplite du carnet',r:'commun',excl:'A30'},
  't-scalpeur':{t:'titre',nom:'Scalpeur d’Éos',r:'peucommun'},
  't-veilleur':{t:'titre',nom:'Sentinelle des annonces',r:'peucommun'},
  't-stoique':{t:'titre',nom:'Stoïque',r:'peucommun'},
  't-argonaute':{t:'titre',nom:'Argonaute du Nasdaq',r:'rare'},
  't-gardien':{t:'titre',nom:'Gardien du fil',r:'rare'},
  't-stratege':{t:'titre',nom:'Stratège quant',r:'rare',excl:'A90'},
  't-patient':{t:'titre',nom:'Patience d’Ulysse',r:'rare'},
  't-discipline':{t:'titre',nom:'Main d’Héphaïstos',r:'epique'},
  't-oracle':{t:'titre',nom:'Oracle de l’order flow',r:'epique'},
  't-thesee':{t:'titre',nom:'Thésée, tueur de drawdown',r:'legendaire',excl:'B50'},
  't-maitre':{t:'titre',nom:'Maître du Labyrinthe',r:'legendaire',excl:'A75'},
  't-heros':{t:'titre',nom:'Héros de la Néo-Agora',r:'legendaire'},
  't-minotaure':{t:'titre',nom:'Minotaure de Wall Street',r:'mythique'},
  // Les citations
  'q-plan':{t:'citation',nom:'Le plan d’abord, le trade ensuite.',r:'commun',depart:1},
  'q-trade':{t:'citation',nom:'Un trade à la fois.',r:'commun',excl:'A20'},
  'q-stop':{t:'citation',nom:'Mon stop est ma liberté.',r:'commun'},
  'q-ego':{t:'citation',nom:'Le marché se moque de l’ego des dieux.',r:'peucommun',excl:'A60'},
  'q-patience':{t:'citation',nom:'Ulysse a attendu dix ans. J’attends mon setup.',r:'peucommun'},
  'q-fil':{t:'citation',nom:'Je tiens le fil.',r:'rare'},
  'q-calme':{t:'citation',nom:'Icare n’avait pas de stop.',r:'rare'},
  'q-process':{t:'citation',nom:'Je juge mon process, pas mon P&L.',r:'epique'},
  'q-temps':{t:'citation',nom:'Chronos travaille pour le discipliné.',r:'epique'},
  'q-labyrinthe':{t:'citation',nom:'Chaque labyrinthe a une sortie : mon plan.',r:'legendaire',excl:'B90'},
  // Les habillages de certificat
  'k-labyrinthe':{t:'cert',nom:'Labyrinthe vert',r:'commun',depart:1},
  'k-bronze':{t:'cert',nom:'Taureau de bronze',r:'peucommun'},
  'k-marbre':{t:'cert',nom:'Marbre du parquet',r:'rare'},
  'k-egee':{t:'cert',nom:'Égée liquide',r:'rare'},
  'k-obsidienne':{t:'cert',nom:'Obsidienne dark pool',r:'epique'},
  'k-pourpre':{t:'cert',nom:'Pourpre de Tyr',r:'epique',excl:'B40'},
  'k-minotaure':{t:'cert',nom:'Cyber-Minotaure',r:'legendaire'},
  // Les avatars (lot 3, 31 octobre 2026) : un fond et un glyphe, à la place de la photo partout dans la Communauté
  'a-taureau':{t:'avatar',nom:'Taureau de Minotor',r:'commun',depart:1},
  'a-sablier':{t:'avatar',nom:'Sablier de Chronos',r:'commun'},
  'a-flamme':{t:'avatar',nom:'Feu de Prométhée',r:'commun'},
  'a-lune':{t:'avatar',nom:'Lune d’Artémis',r:'peucommun'},
  'a-soleil':{t:'avatar',nom:'Soleil d’Apollon',r:'peucommun'},
  'a-boussole':{t:'avatar',nom:'Boussole d’Ulysse',r:'peucommun'},
  'a-oeil':{t:'avatar',nom:'Œil d’Argus',r:'rare'},
  'a-foudre':{t:'avatar',nom:'Foudre de Zeus',r:'rare'},
  'a-egide':{t:'avatar',nom:'L’Égide',r:'epique'},
  'a-marteau':{t:'avatar',nom:'Marteau d’Héphaïstos',r:'epique'},
  'a-oracle':{t:'avatar',nom:'Oracle de Delphes',r:'legendaire'},
  'a-cyber':{t:'avatar',nom:'Cyber-Minotaure',r:'mythique'},
  // Les typographies : la police du pseudo (la carte, la plaque, le podium, l'en-tête du profil ; jamais le Fil)
  'p-systeme':{t:'police',nom:'Système',r:'commun',depart:1},
  'p-hoplite':{t:'police',nom:'Hoplite',r:'commun'},
  'p-terminal':{t:'police',nom:'Terminal',r:'peucommun'},
  'p-inscription':{t:'police',nom:'Inscription',r:'peucommun'},
  'p-quantique':{t:'police',nom:'Quantique',r:'rare'},
  'p-neon':{t:'police',nom:'Néon de Cnossos',r:'rare'},
  'p-olympe':{t:'police',nom:'Olympe',r:'epique'},
  'p-oracle':{t:'police',nom:'Oracle',r:'legendaire'},
  'p-cyber':{t:'police',nom:'Cyber-Minotaure',r:'mythique'},
  // Les ambiances : la teinte de ta carte, du haut de ton Pass, de ta plaque et de tes images partagées
  'm-olympe':{t:'ambiance',nom:'Nuit de l’Olympe',r:'commun',depart:1},
  'm-eos':{t:'ambiance',nom:'Aube d’Éos',r:'commun'},
  'm-egee':{t:'ambiance',nom:'Égée profonde',r:'peucommun'},
  'm-marbre':{t:'ambiance',nom:'Marbre du Parthénon',r:'peucommun'},
  'm-forge':{t:'ambiance',nom:'Forge d’Héphaïstos',r:'rare'},
  'm-tyr':{t:'ambiance',nom:'Pourpre de Tyr',r:'rare'},
  'm-midas':{t:'ambiance',nom:'Or de Midas',r:'epique'},
  'm-cnossos':{t:'ambiance',nom:'Néon de Cnossos',r:'legendaire'}
};
var PS_TYPE_NOM={cadre:'Cadre',banniere:'Bannière',titre:'Titre',citation:'Citation',cert:'Certificat',avatar:'Avatar',police:'Typographie',ambiance:'Ambiance'};
// D'où vient un objet de la saison (la piste) ; les autres : les coffres et la Néo-Agora.
function psObjSource(id){
  var o=psObjet(id);if(!o)return '';
  if(o.depart)return 'Donné au départ';
  if(o.excl==='T13')return 'Le treizième travail de la saison';
  if(o.excl){var v=o.excl.charAt(0),n=o.excl.slice(1);return 'Piste de la saison · niveau '+n+(v==='B'?', voie d’Ariane':'')}
  if(o.r==='mythique')return 'Coffre du Minotaure';
  return 'Coffres et Néo-Agora';
}
// Les couleurs d'un cadre (le dessin de la carte de trader en image).
var PS_CADRE_CV={
  'c-verre':['#FFFFFF','#9a9aa0','#FFFFFF'],'c-ardoise':['#C7C7CC','#636366','#AEAEB2'],'c-nuit':['#6E7BFF','#1B235E','#4F5BD5'],
  'c-acier':['#F2F2F7','#636366','#E5E5EA','#48484A'],'c-marbre':['#FBFAF7','#CFCAC0','#FFFFFF','#B9B3A8'],'c-bronze':['#F0B985','#8A5428','#E2A26C','#6B3F1C'],
  'c-egee':['#8FD0FF','#0A5CC2','#C9E8FF','#0B4FA8'],'c-meandre':['#EBDDB0','#2A2418','#EBDDB0','#2A2418'],'c-fil':['#F6E3A0','#B9892C','#F6E3A0','#B9892C'],
  'c-aurore':['#FF9F6B','#FFD6A8','#C77DFF','#7A6BFF'],'c-pourpre':['#E2A6FF','#5B1E8C','#C77DFF','#3D1060'],'c-obsidienne':['#636366','#000000','#AEAEB2','#0b0b0d'],
  'c-labyrinthe':['#F3DC8A','#3A2A08','#E7C25A','#2A1E06'],'c-or':['#FFF3C2','#C9971F','#FFE38A','#8A6512'],'c-minotaure':['#FF4FB0','#FFC93C','#FF8AD0','#7A1F52'],
  'c-olympe':['#FFFFFF','#BDE3FF','#FFE38A','#E2A6FF']
};
// Les bannières en image : le fond, la lueur, le motif (lignes du labyrinthe, méandre, bougies, taureau).
var PS_BAN_CV={
  'b-nuit':{f:['#141833','#07080f'],l:'rgba(110,123,255,.35)'},
  'b-ardoise':{f:['#2C2C2E','#0E0E10'],l:'rgba(255,255,255,.08)'},
  'b-sable':{f:['#3a2c1c','#120d08'],l:'rgba(240,205,150,.32)'},
  'b-marbre':{f:['#4a4844','#1f1e1c'],l:'rgba(255,255,255,.2)',m:'veines'},
  'b-aube':{f:['#1a1430','#a8603f'],l:'rgba(242,184,128,.35)'},
  'b-egee':{f:['#06294f','#021428'],l:'rgba(143,208,255,.35)',m:'vagues'},
  'b-bougies':{f:['#1c1c1f','#0a0a0c'],l:'rgba(255,255,255,.08)',m:'bougies'},
  'b-labyrinthe':{f:['#17120a','#050403'],l:'rgba(231,194,90,.28)',m:'labyrinthe'},
  'b-meandre':{f:['#1d1709','#070604'],l:'rgba(231,194,90,.26)',m:'meandre'},
  'b-aurore':{f:['#2a145a','#d9734a'],l:'rgba(242,192,122,.35)'},
  'b-pourpre':{f:['#3D1060','#12041F'],l:'rgba(226,166,255,.32)',m:'meandre'},
  'b-or':{f:['#3a2a08','#c9971f'],l:'rgba(255,240,184,.45)'},
  'b-minotaure':{f:['#4a0f33','#120309'],l:'rgba(255,79,176,.4)',m:'taureau'},
  'b-olympe':{f:['#25324a','#0b1120'],l:'rgba(255,255,255,.4)',m:'nuages'}
};
// Les habillages de certificat : la matière (le labyrinthe, la lentille, la lueur) ; le montant reste vert, le record en or.
var PS_SKIN={
  'k-bronze':{c:'#D39360',l:'211,147,96',verre:['#2a1a0c','#080503','#120b05'],fond:'#0a0806'},
  'k-marbre':{c:'#ECE8DE',l:'236,232,222',verre:['#26262a','#060607','#0f0f11'],fond:'#0a0a0b'},
  'k-egee':{c:'#5AB0FF',l:'90,176,255',verre:['#0b2140','#020610','#06101f'],fond:'#05080d'},
  'k-obsidienne':{c:'#AEAEB2',l:'174,174,178',verre:['#1e1e21','#020203','#0a0a0b'],fond:'#040405'},
  'k-pourpre':{c:'#C77DFF',l:'199,125,255',verre:['#25103a','#06020b','#100519'],fond:'#08050c'},
  'k-minotaure':{c:'#FF6FC0',l:'255,111,192',verre:['#3a0f2a','#0a0207','#160510'],fond:'#0a0508',or:'#FFC93C'}
};
/* Les avatars : leur glyphe (un symbole de jdSF en blanc ; le sceau pour le taureau) et, pour l'image de la carte, les couleurs
   de leur fond (le même dégradé que pass.css, .ps-a-…). g:'sceau' = le taureau de Minotor (son image), grille = la grille néon. */
var PS_AV={
  'a-taureau':{g:'sceau',cv:['#56565D','#1C1C1E','#08080A']},
  'a-sablier':{g:'hourglass',cv:['#E2C08A','#9C6E33','#3E2A12']},
  'a-flamme':{g:'flame',cv:['#FFB067','#D9582A','#4E160A']},
  'a-lune':{g:'moon',cv:['#9AA6D6','#3B4677','#121730']},
  'a-soleil':{g:'sun_max',cv:['#FFE9A6','#EFAE38','#8A4F10']},
  'a-boussole':{g:'compass',cv:['#74C8FF','#1E6FD0','#0A2753']},
  'a-oeil':{g:'eye',cv:['#6F98FF','#3B2A9E','#150A36']},
  'a-foudre':{g:'bolt',cv:['#A3ACFF','#4B55D9','#121845']},
  'a-egide':{g:'shield_lefthalf_fill',cv:['#FFE7A0','#C99A2E','#4E370C']},
  'a-marteau':{g:'hammer',cv:['#FFA474','#8A3A14','#250C04']},
  'a-oracle':{g:'wand_stars',cv:['#EBC6FF','#9B4DDB','#260D44']},
  'a-cyber':{g:'sceau',grille:1,cv:['#3A0B4E','#12031F','#050109']}
};
/* Les typographies (Google Fonts, chargées à la demande : psPoliceCharger) : la famille, la graisse, l'italique, et k, le
   facteur de taille (une police large, Monoton ou Orbitron, se fait plus petite pour garder la même place). */
var PS_POL={
  'p-systeme':{fam:'',w:800,k:1},
  'p-hoplite':{fam:'Oswald',w:600,k:1.06,q:'Oswald:wght@600'},
  'p-terminal':{fam:'JetBrains Mono',w:700,k:.86,q:'JetBrains+Mono:wght@700'},
  'p-inscription':{fam:'Cinzel',w:700,k:.9,q:'Cinzel:wght@700'},
  'p-quantique':{fam:'Space Grotesk',w:700,k:1,q:'Space+Grotesk:wght@700'},
  'p-neon':{fam:'Orbitron',w:700,k:.8,q:'Orbitron:wght@700'},
  'p-olympe':{fam:'Playfair Display',w:800,i:1,k:1.04,q:'Playfair+Display:ital,wght@1,800'},
  'p-oracle':{fam:'Cinzel Decorative',w:700,k:.82,q:'Cinzel+Decorative:wght@700'},
  'p-cyber':{fam:'Monoton',w:400,k:.8,q:'Monoton'}
};
/* Les ambiances (en triplets r,g,b : le mode clair ne les retouche pas) : a l'accent (la barre d'alpha et le filet de la carte),
   l la lueur de la nappe, n1 et n2 la nappe. Jamais le vert ni le rouge d'Apple, jamais l'or de l'action principale. */
var PS_AMB={
  'm-olympe':{a:'175,192,255',l:'120,140,255',n1:'27,35,64',n2:'10,13,24'},
  'm-eos':{a:'255,179,138',l:'255,150,120',n1:'74,36,72',n2:'22,12,26'},
  'm-egee':{a:'90,176,255',l:'64,150,255',n1:'6,41,79',n2:'2,20,40'},
  'm-marbre':{a:'232,220,196',l:'236,232,222',n1:'74,72,68',n2:'31,30,28'},
  'm-forge':{a:'255,170,112',l:'255,124,48',n1:'58,26,8',n2:'18,8,4'},
  'm-tyr':{a:'199,125,255',l:'176,96,255',n1:'61,16,96',n2:'18,4,31'},
  'm-midas':{a:'236,230,212',l:'196,160,120',n1:'58,42,8',n2:'18,13,3'},   // or blanc et vieil or sourd : jamais l'or de l'action
  'm-cnossos':{a:'77,163,255',l:'255,79,216',l2:'77,163,255',n1:'10,26,92',n2:'42,8,56'}
};

/* ═══ CE QUE PORTE UN TRADER ═══ */
function psEqDe(uid){var p=typeof psDe==='function'?psDe(uid):null;return (p&&p.eq)||{}}
function psCadreDe(uid){var c=psEqDe(uid).c;return c&&PS_OBJ[c]&&PS_OBJ[c].t==='cadre'?c:''}
function psRareC(id){var o=psObjet(id);return o&&PS_RARE[o.r]?PS_RARE[o.r].c:'#8E8E93'}
function psRareNom(id){var o=psObjet(id);return o&&PS_RARE[o.r]?PS_RARE[o.r].nom:''}
// L'avatar, la typographie et l'ambiance que porte un trader (un objet du bon genre, sinon rien).
function psEqT(uid,f,t){var id=psEqDe(uid)[f], o=psObjet(id);return o&&o.t===t?id:''}
function psAvDe(uid){var a=psEqT(uid,'a','avatar');return a&&PS_AV[a]?a:''}
function psPolDe(uid){var p=psEqT(uid,'p','police');return p&&PS_POL[p]&&PS_POL[p].fam?p:''}
function psAmbDe(uid){var m=psEqT(uid,'m','ambiance');return m&&PS_AMB[m]?m:''}
/* La typographie d'un pseudo : sa classe (et sa police chargée à la demande). Seulement la carte de trader, la plaque, le podium et
   l'en-tête du profil (par le sceau, data-pol) ; jamais le Fil. */
function psPolClsId(id){if(!id||!PS_POL[id]||!PS_POL[id].fam)return '';psPoliceCharger(id);return ' ps-pol ps-'+id}
function psPolCls(uid){return psPolClsId(psPolDe(uid))}
// L'ambiance d'un trader : la classe qui pose ses couleurs (--amb-a, --amb-l, --amb-n1, --amb-n2).
function psAmbClsId(id){return id&&PS_AMB[id]?' ps-amb ps-'+id:''}
function psAmbCls(uid){return psAmbClsId(psAmbDe(uid))}
/* Google Fonts, à la demande : une seule balise par police (display=swap : le pseudo s'écrit tout de suite dans la police du
   système, puis la sienne) ; la promesse dit quand elle est prête (l'image de la carte l'attend). Hors ligne : le système. */
var PS_POL_URL='https://fonts.googleapis.com/css2?family=';
function psPoliceCharger(id){
  var F=PS_POL[id];if(!F||!F.q)return Promise.resolve(false);
  PS.polCh=PS.polCh||{};if(PS.polCh[id])return PS.polCh[id];
  var l=document.querySelector('link[data-ps-pol="'+id+'"]');
  if(!l){l=document.createElement('link');l.rel='stylesheet';l.href=PS_POL_URL+F.q+'&display=swap';l.setAttribute('data-ps-pol',id);document.head.appendChild(l)}
  var pret=new Promise(function(ok){var fait=false, f=function(){if(!fait){fait=true;ok()}};l.addEventListener('load',f);l.addEventListener('error',f);setTimeout(f,5000)});
  return PS.polCh[id]=pret.then(function(){
    if(!document.fonts||!document.fonts.load)return false;
    return Promise.race([document.fonts.load((F.i?'italic ':'')+F.w+' 40px "'+F.fam+'"'),new Promise(function(ok){setTimeout(ok,4000)})]).then(function(){return true},function(){return false});
  });
}
// Le glyphe d'un avatar : un symbole blanc de jdSF, ou le sceau de Minotor (le taureau).
function psAvGlyphe(id){
  var A=PS_AV[id];if(!A)return '';
  if(A.g==='sceau')return '<svg class="ps-avt-s" viewBox="0 0 120 120" aria-hidden="true" focusable="false"><use href="#jd-seal"/></svg>';
  return typeof jdSF==='function'?jdSF(A.g,'ps-avt-g'):'';
}
/* Un avatar à la place de la photo : la balise d'origine (une image ou les initiales) devient une pastille aux mêmes classes et aux
   mêmes attributs (son clic, aria-hidden…), son fond et son glyphe ; un cadre se pose ensuite dessus (psCadrer). */
function psAvatarForce(h,id){
  if(!h||!PS_AV[id])return h;
  var m=/^<(img|span)\b([^>]*?)\s*\/?>/.exec(h);if(!m)return h;
  var at=m[2], cls=(/\bclass="([^"]*)"/.exec(at)||[0,''])[1];
  at=at.replace(/\s(?:class|src|alt)="[^"]*"/g,'');
  var fin=m[0].length;
  if(m[1]==='span'){var i=h.indexOf('</span>',fin);fin=i<0?h.length:i+7}
  if(!/(^|\s)jd-av(\s|$)/.test(cls))cls+=' jd-av';
  return '<span class="'+cls.trim()+' ps-avt ps-'+id+'"'+at+'>'+psAvGlyphe(id)+'</span>'+h.slice(fin);
}
function psAvatarAppliquer(h,uid){if(!h||!uid)return h;var a=psAvDe(uid);return a?psAvatarForce(h,a):h}
// Une photo de la Communauté habillée de ce que porte le trader : son avatar, puis son cadre (un seul calcul de ce qu'il porte).
function psHabiller(h,uid){
  if(!h||!uid)return h;
  var eq=psEqDe(uid), oa=psObjet(eq.a), oc=psObjet(eq.c);
  if(oa&&oa.t==='avatar'&&PS_AV[eq.a])h=psAvatarForce(h,eq.a);
  if(oc&&oc.t==='cadre')h=psCadrerForce(h,eq.c);
  return h;
}
// Le sceau du niveau : une capsule grise, le point à la couleur de la ligue, le niveau ; data-pol = la typographie du trader, que
// l'en-tête de son profil reprend pour son pseudo (pass.css : .cm-ig-l1 h2:has(>[data-pol])).
function psSceauHTML(n,cls,pol){
  n=n|0;if(!n)return '';
  var L=psLigue(n);
  return '<span class="ps-lv'+(cls?' '+cls:'')+'" role="img" aria-label="Niveau '+n+', ligue '+L.nom+'" data-tip="Niveau '+n+' · ligue '+L.nom+'"'+(pol?' data-pol="'+pol+'"':'')+'><i style="--c:'+L.c+'" aria-hidden="true"></i><b aria-hidden="true">'+n+'</b></span>';
}
function psSceauDe(uid,cls){
  // le sceau d'un pseudo du Fil ou d'un commentaire (cls 'mini') ne porte pas la typographie : elle n'y paraît jamais
  var p=typeof psDe==='function'?psDe(uid):null, pol=cls?'':psPolDe(uid);
  if(pol)psPoliceCharger(pol);
  if(p&&p.n)return psSceauHTML(p.n,cls,pol);
  // pas encore de niveau cette saison : la typographie suit quand même (un repère caché)
  return pol?'<i class="ps-pol-m" data-pol="'+pol+'" hidden></i>':'';
}
function psTitreDe(uid,cls){
  var t=psEqDe(uid).t, o=t&&PS_OBJ[t];if(!o||o.t!=='titre')return '';
  return '<span class="ps-titre'+(cls?' '+cls:'')+'" data-r="'+o.r+'"><i style="--c:'+PS_RARE[o.r].c+'" aria-hidden="true"></i>'+esc(o.nom)+'</span>';
}
function psCitationDe(uid,cls){
  var q=psEqDe(uid).q, o=q&&PS_OBJ[q];if(!o||o.t!=='citation')return '';
  return '<q class="ps-cit'+(cls?' '+cls:'')+'">'+esc(o.nom)+'</q>';
}
function psBanDe(uid){var b=psEqDe(uid).b;return b&&PS_OBJ[b]&&PS_OBJ[b].t==='banniere'?b:''}
// Le cadre posé sur un avatar (une image ou les initiales) : sa classe, que pass.css dessine.
function psCadrer(h,uid){
  if(!h||!uid)return h;
  var c=psCadreDe(uid);if(!c)return h;
  return h.replace('class="','class="ps-cad ps-'+c+' ');
}

/* ═══ L'APERÇU D'UN OBJET (le trésor, la Néo-Agora, la piste, un coffre ouvert) ═══ */
function psAvMoi(cls){
  var moi=typeof sfMoi==='function'?sfMoi():'';
  var P=typeof socProfil==='function'?socProfil():{};
  try{if(typeof sfIndexer==='function'&&!(sf.noms&&sf.noms[moi]))sfIndexer()}catch(e){}
  return psAvBrut(moi,P.pseudo||'Moi',cls||'l');
}
// L'avatar sans le cadre qu'il porte (pour poser celui qu'on montre) ; l'avatar du Pass qu'il porte, oui : il remplace sa photo.
function psAvBrut(uid,nom,t){return psAvatarAppliquer(psAvNu(uid,nom,t),uid)}
// La photo nue, ni avatar ni cadre (la carte pose elle-même ce qu'elle montre).
function psAvNu(uid,nom,t){var f=PS.cmAv0||(typeof cmAv==='function'?cmAv:null);return f?f(uid,nom,t,false):''}
function psPseudoMoi(){var P=typeof socProfil==='function'?socProfil():{};return P.pseudo||'Ton pseudo'}
function psApercuHTML(id,taille){
  var o=psObjet(id);if(!o)return '';
  var t=taille||'m', cls='ps-ap ps-ap-'+o.t+' t-'+t;
  if(o.t==='cadre')return '<span class="'+cls+'" aria-hidden="true">'+psCadrerForce(psAvMoi(t==='s'?'m':'l'),id)+'</span>';
  if(o.t==='avatar'){var moi=typeof sfMoi==='function'?sfMoi():'';return '<span class="'+cls+'" aria-hidden="true">'+psAvatarForce(psAvNu(moi,psPseudoMoi(),t==='s'?'m':'l'),id)+'</span>'}
  if(o.t==='police')return '<span class="'+cls+'" aria-hidden="true"><b class="ps-ap-pol'+(PS_POL[id]&&PS_POL[id].fam?psPolClsId(id):' ps-pol ps-p-systeme')+'">'+esc(psPseudoMoi())+'</b><em>Aa · 123</em></span>';
  if(o.t==='ambiance')return '<span class="'+cls+psAmbClsId(id)+'" aria-hidden="true"><i class="ps-ap-amb-n"></i><i class="ps-ap-amb-b"><i></i></i></span>';
  if(o.t==='banniere')return '<span class="'+cls+' ps-ban ps-'+id+'" aria-hidden="true">'+psBanX(id)+'<span class="ps-ap-ban-av">'+psAvMoi('s')+'</span></span>';
  if(o.t==='titre')return '<span class="'+cls+'" aria-hidden="true"><span class="ps-titre" data-r="'+o.r+'"><i style="--c:'+PS_RARE[o.r].c+'"></i>'+esc(o.nom)+'</span></span>';
  if(o.t==='citation')return '<span class="'+cls+'" aria-hidden="true"><q class="ps-cit">'+esc(o.nom)+'</q></span>';
  if(o.t==='cert'){var S=PS_SKIN[id]||{c:'#30D158',l:'48,209,88'};
    return '<span class="'+cls+'" aria-hidden="true" style="--kc:'+S.c+';--kl:'+S.l+'"><span class="ps-ap-k"><svg viewBox="0 0 100 100" class="ps-ap-lab"><use href="#ps-lab"/></svg><span class="ps-ap-k-v"><svg viewBox="0 0 120 120"><use href="#jd-seal"/></svg></span><b>$</b></span></span>'}
  return '';
}
function psCadrerForce(h,id){return h.replace('class="','class="ps-cad ps-'+id+' ')}
// Le taureau en filigrane de la bannière du Minotaure.
function psBanX(id){return id==='b-minotaure'?'<span class="ps-ban-x" aria-hidden="true"><svg viewBox="0 0 120 120"><use href="#jd-seal"/></svg></span>':''}
// Le labyrinthe crétois des aperçus de certificat (un symbole SVG posé une fois dans la page).
function psSymboles(){
  if(document.getElementById('ps-sym'))return;
  var s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.id='ps-sym';s.setAttribute('aria-hidden','true');s.style.cssText='position:absolute;width:0;height:0;overflow:hidden';
  var d='';
  if(typeof VC_LAB!=='undefined'&&typeof vcLabPoint==='function'){
    VC_LAB.forEach(function(L){d+=L.map(function(p,i){var q=vcLabPoint(p[0],p[1],5.81);return (i?'L':'M')+(50+q[0]*3.6).toFixed(1)+' '+(50-q[1]*3.6).toFixed(1)}).join(' ')+' '});
  }
  s.innerHTML='<symbol id="ps-lab" viewBox="0 0 100 100"><path d="'+d+'" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></symbol>';
  document.body.appendChild(s);
}

/* ═══ LA CARTE DE TRADER ═══
   o : {uid, pseudo, n, l, g, eq, k:[[libellé, valeur]], moi, cls}. La bannière en fond, la photo (ou l'avatar) dans son cadre et
   le sceau du niveau, le pseudo dans sa typographie, le titre, la ligue et la saison ; l'alpha vers le niveau suivant ; ses quatre
   chiffres ; ses insignes ; la citation. L'ambiance (eq.m) donne l'accent de la barre d'alpha et du filet (rien d'autre). */
function psCarteHTML(o){
  o=o||{};var eq=o.eq||{}, n=o.n|0, L=n?psLigue(n):null, ban=eq.b&&PS_OBJ[eq.b]?eq.b:'b-nuit', S=psSaison();
  var av=psAvNu(o.uid,o.pseudo||'?','xl');
  if(eq.a&&PS_AV[eq.a])av=psAvatarForce(av,eq.a);
  if(eq.c&&PS_OBJ[eq.c])av=psCadrerForce(av,eq.c);
  var N=o.N||(o.g!=null?psNiveau(o.g):null), tq=eq.t&&PS_OBJ[eq.t], qq=eq.q&&PS_OBJ[eq.q];
  var pol=eq.p&&PS_POL[eq.p]&&PS_POL[eq.p].fam?psPolClsId(eq.p):'', amb=eq.m&&PS_AMB[eq.m]?psAmbClsId(eq.m):'';
  var K=o.k||[], ins=Array.isArray(eq.in)?eq.in.filter(function(x){return typeof psInsOk!=='function'||psInsOk(x)}).slice(0,3):[];
  return '<div class="ps-tc ps-ban ps-'+ban+amb+(o.cls?' '+o.cls:'')+'" data-carre data-lx="non" data-casse="non">'
    +psBanX(ban)
    +'<div class="ps-tc-h">'
      +'<span class="ps-tc-av">'+av+(n?'<span class="ps-tc-em l-'+L.id+'" aria-hidden="true"><b>'+n+'</b></span>':'')+'</span>'
      +'<span class="ps-tc-id"><b class="ps-tc-ps'+pol+'">'+esc(o.pseudo||'Trader')+'</b>'
        +(tq?'<span class="ps-titre" data-r="'+tq.r+'"><i style="--c:'+PS_RARE[tq.r].c+'"></i>'+esc(tq.nom)+'</span>':'')
        +(n?'<span class="ps-tc-lg"><i style="--c:'+L.c+'"></i>Ligue '+L.nom+' · Niveau '+n+'</span>':'<span class="ps-tc-lg">Pas encore dans la saison</span>')+'</span>'
    +'</div>'
    +(N?'<div class="ps-tc-xp"><span class="ps-tc-xp-t"><b>'+psNb(N.g)+'</b> alpha · '+esc(S.nom)+'</span>'
      +'<span class="ps-tc-xp-p" role="img" aria-label="'+(N.max?'Niveau maximal':'Niveau '+(N.n+1)+' dans '+psNb(N.reste)+' alpha')+'"><i style="--p:'+N.p.toFixed(3)+'"></i></span>'
      +'<span class="ps-tc-xp-s">'+(N.max?'Niveau maximal':'Niveau '+(N.n+1)+' dans '+psNb(N.reste))+'</span></div>':'')
    +(K.length?'<div class="ps-tc-k" style="--n:'+K.length+'">'+K.map(function(x){return '<span><b>'+esc(String(x[1]))+'</b><em>'+esc(x[0])+'</em></span>'}).join('')+'</div>':'')
    +(ins.length?'<div class="ps-tc-in" role="list" aria-label="Insignes">'+ins.map(psInsMiniHTML).join('')+'</div>':'')
    +(qq?'<q class="ps-cit ps-tc-q">'+esc(qq.nom)+'</q>':'')
    +'<span class="ps-tc-m" aria-hidden="true"><svg viewBox="0 0 120 120"><use href="#jd-seal"/></svg>MINOTOR</span>'
  +'</div>';
}
function psNb(n){return Math.round(Number(n)||0).toLocaleString('fr-FR')}
/* Un insigne du Classement de l'alpha (w1:2026-10-19, m3:2026-10, s10:S1, lg:or:S1) : son nom, et son médaillon sur la carte (un
   disque gris, le symbole blanc, le point à la couleur de la place : or, argent, bronze — ou celle de la ligue). */
function psInsNom(id){
  var m=/^(w|m|s)(1|3|10):(.+)$/.exec(String(id||'')), g=/^lg:([a-z]+):S(\d+)$/.exec(String(id||''));
  if(g){var L=(typeof PS_LIGUES!=='undefined'?PS_LIGUES:[]).find(function(x){return x.id===g[1]});return 'Ligue '+(L?L.nom:g[1])+' · saison '+g[2]}
  if(!m)return 'Insigne';
  var place=m[2]==='1'?'Champion':m[2]==='3'?'Podium':'Top 10', q=m[3];
  if(m[1]==='w'){var d=new Date(q+'T12:00:00');return place+' de la semaine du '+(isNaN(d)?q:(d.getDate()===1?'1er':d.getDate())+' '+d.toLocaleDateString('fr-FR',{month:'short'}))}
  if(m[1]==='m'){var x=new Date(q+'-01T12:00:00');return place+' du mois '+(isNaN(x)?q:(typeof psMoisNom==='function'?psMoisNom(q):'de '+x.toLocaleDateString('fr-FR',{month:'long'}))+' '+q.slice(0,4))}
  return place+' de la saison '+q.replace(/^S/,'');
}
function psInsCouleur(id){
  var g=/^lg:([a-z]+):/.exec(String(id||''));if(g){var L=(typeof PS_LIGUES!=='undefined'?PS_LIGUES:[]).find(function(x){return x.id===g[1]});return L?L.c:'#8E8E93'}
  var m=/^[wms](1|3|10):/.exec(String(id||''));return !m?'#8E8E93':m[1]==='1'?'#E7C25A':m[1]==='3'?'#C7CCD6':'#C98A55';
}
function psInsMiniHTML(id,nu){
  var nom=psInsNom(id);
  return '<span class="ps-tc-ins"'+(nu?' aria-hidden="true"':' role="listitem" aria-label="'+esc(nom)+'" data-tip="'+esc(nom)+'"')+'>'+(typeof jdSF==='function'?jdSF('rosette','ps-tc-ins-g'):'')+'<i style="--c:'+psInsCouleur(id)+'" aria-hidden="true"></i></span>';
}
/* « Mes quatre chiffres » (eq.ch, quatre au plus, parmi PS_CHIFFRES ; ceux de départ sinon) et leur valeur : pour soi, le calcul
   d'ici ; pour un autre, son profil public (stats) et son Pass publié (k, f, ins). Jamais un montant. */
function psChiffresCles(eq){
  var ch=eq&&Array.isArray(eq.ch)?eq.ch.filter(function(k,i,a){return psChOk(k)&&a.indexOf(k)===i}).slice(0,4):[];
  return ch.length?ch:PS_CHIFFRES_DEF.slice();
}
// socStats (le profil public) se calcule une fois par état du Pass : la carte se redessine souvent (un survol de « Ma carte »).
function psStatsMoi(){
  var C=typeof psCalc==='function'?psCalc():null;
  if(PS.stC&&PS.stC===C&&PS.st)return PS.st;
  PS.stC=C;return PS.st=typeof socStats==='function'?(socStats(getUserData()||{})||{}):{};
}
function psChiffresVal(uid,p,st){
  if(p&&p.moi&&typeof psCalc==='function'){
    var C=psCalc(), P=C.P, s=psStatsMoi(), K=psChiffresK(P,C.S);
    return {pay:s.nPay||0,chal:s.val||0,fil:C.fils,sv:C.D.vie.verif,dj:K.dj,su:K.su,no:K.no,ins:psInsListe(P,999).length};
  }
  st=st||{};var sv=0;Object.keys(st.jours||{}).forEach(function(i){if(Number((st.jours[i]||{}).sv)>0)sv++});
  var k=(p&&p.k)||{};
  return {pay:Number(st.nPay)||0,chal:Number(st.val)||0,fil:p?p.f||0:0,sv:sv,dj:k.dj||0,su:k.su||0,no:k.no||0,ins:p&&Array.isArray(p.ins)?p.ins.length:0};
}
/* La carte d'un trader, d'après ce qu'on sait de lui (soi : le calcul d'ici ; les autres : leur profil public).
   sur : {f, id} — montrer un objet sans le porter (l'aperçu du trésor, le survol de « Ma carte ») ; id vide = sans. */
function psCarteDe(uid,cls,sur){
  var p=typeof psDe==='function'?psDe(uid):null, u=((typeof soc!=='undefined'&&soc.public)||[]).find(function(x){return x&&x.uid===uid})||{};
  var nom=(typeof sf!=='undefined'&&sf.noms&&sf.noms[uid])||u.pseudo||'Trader';
  var eq=Object.assign({},(p&&p.eq)||{});
  if(sur&&sur.f){if(sur.id)eq[sur.f]=sur.id;else delete eq[sur.f]}
  var V=psChiffresVal(uid,p,u.stats), k=psChiffresCles(eq).map(function(c){return [PS_CHIFFRES[c],V[c]||0]});
  if(p&&p.moi&&typeof psCalc==='function'){
    var C=psCalc();
    return psCarteHTML({uid:uid,pseudo:nom,n:C.N.n,N:C.N,eq:eq,k:k,moi:1,cls:cls});
  }
  return psCarteHTML({uid:uid,pseudo:nom,n:p?p.n:0,g:p&&p.n?p.g:null,eq:eq,k:k,cls:cls});
}

/* ═══ LA CARTE EN IMAGE (1080 × 1350) : la télécharger, la partager ═══ */
async function psCarteImage(uid){
  uid=uid||(typeof sfMoi==='function'?sfMoi():'');
  if(typeof vcPolices==='function')try{await vcPolices()}catch(e){}
  var p=psDe(uid)||{n:0,eq:{}}, eq=p.eq||{}, nom=(sf.noms&&sf.noms[uid])||'Trader', C=p.moi&&typeof psCalc==='function'?psCalc():null;
  var N=C?C.N:(p.n?psNiveau(p.g||psSeuil(p.n)):null), L=p.n?psLigue(p.n):null, S=psSaison();
  var W=1080,H=1350,cv=document.createElement('canvas');cv.width=W;cv.height=H;var x=cv.getContext('2d');
  var B=PS_BAN_CV[eq.b]||PS_BAN_CV['b-nuit'];
  // le fond : la bannière
  var g=x.createLinearGradient(0,0,W*.4,H);g.addColorStop(0,B.f[0]);g.addColorStop(1,B.f[1]);x.fillStyle=g;x.fillRect(0,0,W,H);
  g=x.createRadialGradient(W*.82,H*.08,10,W*.82,H*.08,W*.95);g.addColorStop(0,B.l);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,W,H);
  var seal=document.querySelector('#jd-seal image'), bull=typeof vcImage==='function'?await vcImage(seal?seal.getAttribute('href'):''):null;
  psCvMotif(x,B.m,W,H,bull);
  // l'ambiance : sa nappe sur la bannière (et son accent sur la barre d'alpha, plus bas)
  var M=eq.m&&PS_AMB[eq.m];
  if(M){g=x.createRadialGradient(W*.12,H*.04,10,W*.12,H*.04,W*1.05);g.addColorStop(0,'rgba('+M.l+',.42)');g.addColorStop(.55,'rgba('+M.n1+',.28)');g.addColorStop(1,'rgba('+M.n2+',0)');x.fillStyle=g;x.fillRect(0,0,W,H);
    if(M.l2){g=x.createRadialGradient(W*.92,H*.5,10,W*.92,H*.5,W*.8);g.addColorStop(0,'rgba('+M.l2+',.3)');g.addColorStop(1,'rgba('+M.l2+',0)');x.fillStyle=g;x.fillRect(0,0,W,H)}}
  // la typographie du pseudo (chargée avant de dessiner)
  var F=eq.p&&PS_POL[eq.p]&&PS_POL[eq.p].fam?PS_POL[eq.p]:null;
  if(F)try{await psPoliceCharger(eq.p)}catch(e){}
  // le voile du bas, pour lire
  g=x.createLinearGradient(0,H*.42,0,H);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.72)');x.fillStyle=g;x.fillRect(0,0,W,H);
  // la marque
  if(bull)x.drawImage(bull,80,78,68,68);
  x.fillStyle='#FFFFFF';x.font='600 30px -apple-system, Inter, sans-serif';x.textBaseline='alphabetic';x.fillText('MINOTOR',164,118);
  x.fillStyle='rgba(243,220,138,.85)';x.font='600 14px -apple-system, Inter, sans-serif';x.fillText('TRADING',166,142);
  x.textAlign='right';x.fillStyle='rgba(255,255,255,.7)';x.font='600 22px -apple-system, Inter, sans-serif';x.fillText('Saison '+S.n+' · '+S.nom,W-80,118);x.textAlign='left';
  // la photo et son cadre
  var cx=W/2, cy=470, R=170;
  var Cc=PS_CADRE_CV[eq.c];
  if(Cc&&x.createConicGradient){var cg=x.createConicGradient(0,cx,cy);Cc.concat([Cc[0]]).forEach(function(c,i,a){cg.addColorStop(i/(a.length-1),c)});x.fillStyle=cg;x.beginPath();x.arc(cx,cy,R+16,0,Math.PI*2);x.fill()}
  else{x.fillStyle='rgba(255,255,255,.18)';x.beginPath();x.arc(cx,cy,R+6,0,Math.PI*2);x.fill()}
  x.fillStyle='#000';x.beginPath();x.arc(cx,cy,R+5,0,Math.PI*2);x.fill();
  var A=eq.a&&PS_AV[eq.a];
  var src=!A&&typeof sf!=='undefined'&&sf.av&&sf.av[uid], img=src&&typeof vcImage==='function'?await vcImage(src):null;
  x.save();x.beginPath();x.arc(cx,cy,R,0,Math.PI*2);x.clip();
  if(A)psCvAvatar(x,A,cx,cy,R,bull);
  else if(img)x.drawImage(img,cx-R,cy-R,2*R,2*R);
  else{var h=typeof sfHue==='function'?sfHue(uid):40;var gg=x.createLinearGradient(cx-R,cy-R,cx+R,cy+R);gg.addColorStop(0,'hsl('+h+',70%,55%)');gg.addColorStop(1,'hsl('+(h+40)+',60%,22%)');x.fillStyle=gg;x.fillRect(cx-R,cy-R,2*R,2*R);
    x.fillStyle='#fff';x.font='700 120px -apple-system, Inter, sans-serif';x.textAlign='center';x.fillText((typeof sfIni==='function'?sfIni(nom):nom.slice(0,2)).toUpperCase(),cx,cy+42);x.textAlign='left'}
  x.restore();
  // l'emblème du niveau
  if(L){var ex=cx+R*.78, ey=cy+R*.78;psCvEmbleme(x,ex,ey,54,L,p.n)}
  // le pseudo, le titre, la ligue
  x.textAlign='center';x.fillStyle='#FFFFFF';x.font=F?(F.i?'italic ':'')+F.w+' '+Math.round(76*F.k)+'px "'+F.fam+'", -apple-system, Inter, sans-serif':'800 76px -apple-system, Inter, sans-serif';
  var t=nom;while(x.measureText(t).width>W-160&&t.length>3)t=t.slice(0,-1);x.fillText(t,cx,cy+R+128);
  var tq=eq.t&&PS_OBJ[eq.t];
  if(tq){x.font='600 34px -apple-system, Inter, sans-serif';x.fillStyle='rgba(235,235,245,.78)';x.fillText(tq.nom,cx,cy+R+180)}
  if(L){x.font='600 26px -apple-system, Inter, sans-serif';x.fillStyle=L.c;x.fillText('Ligue '+L.nom.toUpperCase()+' · NIVEAU '+p.n,cx,cy+R+(tq?228:180))}
  // l'alpha vers le niveau suivant
  if(N){var bx=140,by=1010,bw=W-280;x.fillStyle='#2C2C2E';psCvRR(x,bx,by,bw,16,8);x.fill();x.fillStyle=M?'rgb('+M.a+')':'#FFFFFF';psCvRR(x,bx,by,Math.max(16,bw*N.p),16,8);x.fill();
    x.font='600 24px -apple-system, Inter, sans-serif';x.fillStyle='rgba(235,235,245,.7)';x.fillText(psNb(N.g)+' alpha · '+(N.max?'niveau maximal':'niveau '+(N.n+1)+' dans '+psNb(N.reste)),cx,by+56)}
  // la citation
  var qq=eq.q&&PS_OBJ[eq.q];
  if(qq){x.font='italic 500 40px "Cormorant Garamond", Georgia, serif';x.fillStyle='rgba(255,255,255,.88)';x.fillText('« '+qq.nom+' »',cx,1170)}
  x.font='600 22px -apple-system, Inter, sans-serif';x.fillStyle='rgba(255,255,255,.55)';x.fillText('minotortrading.com',cx,H-70);
  x.textAlign='left';
  return cv;
}
// Un avatar dans l'image (le cercle est déjà découpé) : son fond, sa grille néon s'il en a une, son glyphe blanc (ou le taureau).
function psCvAvatar(x,A,cx,cy,R,bull){
  var g=x.createLinearGradient(cx-R,cy-R,cx+R*.6,cy+R);g.addColorStop(0,A.cv[0]);g.addColorStop(.55,A.cv[1]);g.addColorStop(1,A.cv[2]);
  x.fillStyle=g;x.fillRect(cx-R,cy-R,2*R,2*R);
  if(A.grille){x.save();x.lineWidth=2;
    for(var i=-R;i<=R;i+=R/5){x.strokeStyle='rgba(255,79,216,.45)';x.beginPath();x.moveTo(cx+i,cy-R);x.lineTo(cx+i,cy+R);x.stroke();
      x.strokeStyle='rgba(77,163,255,.4)';x.beginPath();x.moveTo(cx-R,cy+i);x.lineTo(cx+R,cy+i);x.stroke()}x.restore()}
  if(A.g==='sceau'){if(bull){var s=R*1.42;x.drawImage(bull,cx-s/2,cy-s/2,s,s)}return}
  var d=typeof JD_SF!=='undefined'&&JD_SF[A.g];if(!d||typeof Path2D!=='function')return;
  var t=R*1.08;x.save();x.translate(cx-t/2,cy-t/2);x.scale(t/56,t/56);x.fillStyle='#FFFFFF';x.fill(new Path2D(d));x.restore();
}
function psCvRR(x,a,b,w,h,r){x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()}
function psCvEmbleme(x,cx,cy,r,L,n){
  x.save();x.beginPath();for(var i=0;i<6;i++){var a=Math.PI/6+i*Math.PI/3;x[i?'lineTo':'moveTo'](cx+r*Math.cos(a),cy+r*Math.sin(a))}x.closePath();
  var g=x.createLinearGradient(cx-r,cy-r,cx+r,cy+r);g.addColorStop(0,'#FFFFFF');g.addColorStop(.35,L.c);g.addColorStop(1,'#1C1C1E');x.fillStyle=g;x.fill();
  x.lineWidth=5;x.strokeStyle='#000';x.stroke();
  x.fillStyle='#0b0b0d';x.font='800 '+(n>=100?36:44)+'px -apple-system, Inter, sans-serif';x.textAlign='center';x.fillText(String(n),cx,cy+15);x.restore();
}
function psCvMotif(x,m,W,H,bull){
  if(!m)return;x.save();
  if(m==='labyrinthe'||m==='meandre'){x.strokeStyle='rgba(231,194,90,.22)';x.lineWidth=3;var s=m==='meandre'?60:96;
    for(var yy=0;yy<H;yy+=s)for(var xx=0;xx<W;xx+=s){x.beginPath();if(m==='meandre'){x.moveTo(xx,yy+s-8);x.lineTo(xx+s-8,yy+s-8);x.lineTo(xx+s-8,yy+8);x.lineTo(xx+12,yy+8);x.lineTo(xx+12,yy+s-24);x.lineTo(xx+s-24,yy+s-24);x.lineTo(xx+s-24,yy+24)}
      else{x.strokeRect(xx+8,yy+8,s-16,s-16);x.strokeRect(xx+24,yy+24,s-48,s-48);x.moveTo(xx+s/2,yy+8);x.lineTo(xx+s/2,yy+24)}x.stroke()}}
  else if(m==='bougies'){for(var i=0;i<26;i++){var bx=i*44+10, h=60+((i*37)%90), by=150+((i*53)%300);x.fillStyle='rgba(142,142,147,.22)';x.fillRect(bx,by,16,h);x.fillRect(bx+7,by-24,2,h+48)}}
  else if(m==='vagues'){x.strokeStyle='rgba(143,208,255,.14)';x.lineWidth=2;for(var r=40;r<W*1.4;r+=26){x.beginPath();x.arc(W/2,H*1.15,r,Math.PI,2*Math.PI);x.stroke()}}
  else if(m==='veines'){x.strokeStyle='rgba(255,255,255,.12)';x.lineWidth=2;for(var k=0;k<7;k++){x.beginPath();x.moveTo(-50,k*200);x.bezierCurveTo(300,k*200+120,700,k*200-140,W+50,k*200+60);x.stroke()}}
  else if(m==='nuages'){for(var c=0;c<9;c++){var gx=x.createRadialGradient((c*173)%W,(c*251)%H*.6,10,(c*173)%W,(c*251)%H*.6,220);gx.addColorStop(0,'rgba(255,255,255,.14)');gx.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gx;x.fillRect(0,0,W,H)}}
  else if(m==='taureau'&&bull){x.globalAlpha=.16;x.drawImage(bull,W*.18,H*.06,W*.64,W*.64)}
  x.restore();
}
async function psCarteTelecharger(uid){
  var cv=await psCarteImage(uid);
  cv.toBlob(function(b){if(!b)return;var u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download='Minotor-carte-de-trader.png';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},4000)},'image/png');
}
async function psCartePartager(uid){
  var cv=await psCarteImage(uid);
  cv.toBlob(async function(b){
    if(!b)return;var f=new File([b],'Minotor-carte-de-trader.png',{type:'image/png'});
    try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'Ma carte de trader',text:'Ma carte de trader Minotor · minotortrading.com'});return}}catch(e){if(e&&e.name==='AbortError')return}
    psCarteTelecharger(uid);
  },'image/png');
}

// « Modifier le profil » : la photo qu'on change, pas l'avatar du Pass ; une ligne dit que l'avatar la remplace dans la Communauté.
function psEditPhoto(){
  var moi=typeof sfMoi==='function'?sfMoi():'', a=psAvDe(moi), el=document.querySelector('#sf-prof .cm-e-photo .cm-ro');
  if(!el||!a)return;
  el.innerHTML=psCadrer(psAvNu(moi,psPseudoMoi(),''),moi);
  var t=document.querySelector('#sf-prof .cm-e-photo span');
  if(t&&!t.querySelector('.ps-e-av'))t.insertAdjacentHTML('beforeend','<em class="ps-e-av">Dans la Communauté, ton avatar du Pass ('+esc(psObjet(a).nom)+') la remplace : tu le changes dans « Ma carte ».</em>');
}
/* ═══ LES CROCHETS : l'avatar et le cadre sur chaque photo, le sceau après chaque pseudo, l'habillage des certificats ═══ */
(function(){
  // L'avatar du Pass remplace la photo (puis le cadre se pose dessus), partout où cmAv et sfAvatar la dessinent.
  if(typeof cmAv==='function'){var bA=cmAv;PS.cmAv0=bA;cmAv=function(uid){var h=bA.apply(this,arguments);try{return psHabiller(h,uid)}catch(e){return h}}}
  if(typeof sfAvatar==='function'){var bS=sfAvatar;sfAvatar=function(uid){var h=bS.apply(this,arguments);try{return psHabiller(h,uid)}catch(e){return h}}}
  // « Modifier le profil » montre ta vraie photo (celle que tu changes), et dit que ton avatar la remplace dans la Communauté.
  if(typeof spEditer==='function'){var bE=spEditer;spEditer=function(){var r=bE.apply(this,arguments);try{psEditPhoto()}catch(e){}return r}}
  // Le pseudo d'une publication, d'un commentaire : le sceau du niveau juste après.
  if(typeof cmNomLien==='function'){var bN=cmNomLien;cmNomLien=function(uid){var h=bN.apply(this,arguments);try{return h+psSceauDe(uid,'mini')}catch(e){return h}}}
  // L'habillage des certificats que le trader dessine (pas le record : il reste en or). L'aperçu du trésor passe le sien dans
  // C.psK (le vrai certificat dessiné avec cet habillage, même sans le posséder) : un certificat dessiné ailleurs au même moment
  // garde celui que le trader porte.
  if(typeof vcTon==='function'){var bT=vcTon;vcTon=function(C){
    var P=bT.apply(this,arguments);
    try{
      if(!C||C.record||typeof psEtat!=='function'||!psPeut())return P;
      var ap=C.psK&&PS_OBJ[C.psK]&&PS_OBJ[C.psK].t==='cert'?C.psK:'';
      var k=ap||(psEtat().eq||{}).k, S=k&&k!=='k-labyrinthe'&&(ap||psEtat().inv[k])?PS_SKIN[k]:null;if(!S)return P;
      var a=function(o){return 'rgba('+S.l+','+o+')'};
      return Object.assign({},P,{fond:S.fond,l1:[a(.2),a(.05),a(0)],l2:[a(.07),a(0)],tuile:a(.45),mur:function(){return S.c},lueurMur:a(.85),verre:S.verre,bord:a(.15),
        story:a(.16),skin:k});
    }catch(e){return P}
  }}
})();
