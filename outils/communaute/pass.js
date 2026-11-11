/* ══════════════════════════════════════════════════════════════════════
   LE PASS : LA PAGE (outils/communaute/pass.js, avec pass.css ; préfixe ps, état PSU)
   La sixième rubrique de la Communauté, « Minotor Pass » (« Le Pass » jusqu'au 7 novembre 2026, et sa capsule dans la barre de la
   Communauté en plein écran) :
   · en tête, ta carte de trader (la bannière, le cadre, le sceau du niveau, le titre, la citation ; à télécharger, à
     partager) et la saison : le niveau dans son emblème, l'alpha vers le niveau suivant, la ligue, l'alpha du jour et
     de la semaine, les fils d'Ariane, les Mint’or, et « Tout réclamer » (la seule action principale) ;
   · huit onglets : Saison (la piste à deux voies, de 1 à 100, ta récolte d'alpha et les grandes récompenses), Défis (du jour, de
     la semaine, du mois, les travaux de la saison, les premiers pas), Coffres (la rangée, le coffre choisi et tout ce qu'il peut
     contenir, sa vitrine 3D, l'ouvrir, l'acheter ; une clé secrète, pass-cles.js), Néo-Agora (la vitrine
     du jour et le marché des traders, pass-marche.js), Trésor (porter, vendre ; l'aperçu en grand), Ma carte (pass-carte.js : ce
     que portent ta carte et ton profil), Succès (les échelles, tes insignes) et Grand Livre (l'alpha jour par jour, tes
     mouvements) ;
   · à la première ouverture après une fin de saison, la feuille « La saison 1 se referme » (ce qui t'a été remis).
   Rien de natif, aucun title ; les chiffres comptent à l'arrivée, rien ne bouge en mouvement réduit ; pas de confettis.
   ══════════════════════════════════════════════════════════════════════ */
var PSU={onglet:'saison',col:'cadre',ag:'tout',tic:0,ouv:null,pisteX:null,arr:true,ppOuv:false,rar:'tout',miens:false,vu:''};
// Onze onglets depuis le 7 novembre 2026 : Quêtes, Oracle et Codex après les Défis.
var PS_ONGLETS=[['saison','Saison','piste'],['defis','Défis','defis'],['quetes','Quêtes','quetes'],['oracle','Oracle','oracle'],['codex','Codex','codex'],['coffres','Coffres','coffre'],['agora','Néo-Agora','agora'],['collection','Trésor','collection'],['carte','Ma carte','profil'],['succes','Succès','trophee'],['activite','Grand Livre','activite']];
/* Cinq onglets depuis le 7 novembre 2026 (l'utilisateur : « ça fait très amateur… il faut drastiquement améliorer ») : les onze pages
   d'avant (PS_ONGLETS, PSU.onglet, leurs adresses) se rangent dans cinq groupes, chacun sa barre de pages quand il en a plusieurs.
   Saison · Défis (les tâches, les quêtes et le boss, l'Oracle) · Collection (le Codex, le Trésor) · Boutique (les coffres, la
   Néo-Agora) · Profil (Ma carte, les succès, le Grand Livre). Un groupe rouvre sa dernière page (PSU.sous). */
var PS_GROUPES=[['saison','Saison','piste',['saison']],['defis','Défis','defis',['defis','quetes','oracle']],['collection','Collection','collection',['codex','collection']],
  ['boutique','Boutique','agora',['coffres','agora']],['profil','Profil','profil',['carte','succes','activite']]];
var PS_PAGE_NOM={defis:'Tâches',quetes:'Quêtes',oracle:'Oracle',codex:'Codex',collection:'Trésor',coffres:'Coffres',agora:'Néo-Agora',carte:'Ma carte',succes:'Succès',activite:'Grand Livre'};
function psGroupeDe(o){return PS_GROUPES.find(function(G){return G[3].indexOf(o)>=0})||PS_GROUPES[0]}
// L'ordre de toutes les pages, de gauche à droite : le sens du glissé quand on change d'onglet (et du geste au doigt).
function psPageRang(o){var i=0,r=0;PS_GROUPES.forEach(function(G){G[3].forEach(function(p){if(p===o)r=i;i++})});return r}
function psPagesTout(){return PS_GROUPES.reduce(function(a,G){return a.concat(G[3])},[])}
function psTabId(){return 'ps-t-'+psGroupeDe(PSU.onglet)[0]}
// Ouvrir un groupe : sa dernière page vue, sinon la première.
function psGroupe(g){
  var G=PS_GROUPES.find(function(x){return x[0]===g});if(!G)return;
  var o=PSU.sous&&PSU.sous[g];if(!o||G[3].indexOf(o)<0||!PS_ONGLETS.some(function(x){return x[0]===o}))o=G[3][0];
  // toucher l'onglet déjà ouvert : sa première page (comme une barre d'onglets d'iOS)
  if(psGroupeDe(PSU.onglet)[0]===g&&G[3].length>1)o=G[3][0];
  psOnglet(o);
}
var PS_SF={soleil:'sun_max',discipline:'checkmark_shield',etoile:'star_fill',equation:'function',journal:'square_pencil',verifie:'checkmark_seal',
  payout:'money_dollar_circle',chal:'flag',plume:'square_pencil',bulle:'chat_bubble',coeur:'heart_fill',sondage:'chart_bar',suivre:'person_badge_plus',
  abonne:'person_2',trophee:'rosette',coffre:'archivebox',collection:'square_stack_3d_up',profil:'person_crop_circle',photo:'camera',cadre:'person_crop_circle',
  agora:'building_columns',piste:'sparkles',defis:'scope',activite:'list_bullet',verrou:'lock',coche:'checkmark',droite:'chevron_right',gauche:'chevron_left',
  partager:'square_arrow_up',telecharger:'arrow_down_to_line',temps:'timer',flamme:'flame',podium:'chart_bar',eclat:'sparkles',fil:'link',croix:'xmark',
  relique:'shield_lefthalf_fill',calendrier:'calendar',
  // le Minotor Pass, 7 novembre 2026 : les quêtes, l'Oracle, le Codex, Learning, le trading, les salles de marché
  quetes:'compass',oracle:'eye',codex:'book',livre:'book',lumiere:'lightbulb',stats:'chart_bar',mt:'desktopcomputer',salle:'dot_radiowaves_left_right',
  info:'info_circle'};
/* Le Cyclope (Polyphème, le boss du NFP) : un seul œil, rond, grand ouvert — pas l'« œil barré » d'avant, qui veut dire « masquer ».
   Dessiné sur la grille 56 × 56 des symboles d'Apple (le blanc d'un œil, l'iris, la pupille, un reflet, le sourcil du géant). */
var PS_CYCLOPE='M28 15C14.6 15 5.2 25.6 3 29.5c-.4.7-.4 1.5 0 2.2C5.2 35.6 14.6 46 28 46s22.8-10.4 25-14.3c.4-.7.4-1.5 0-2.2C50.8 25.6 41.4 15 28 15Zm0 3.5c10.9 0 19 8.1 21.4 12.1C47 34.6 38.9 42.5 28 42.5S9 34.6 6.6 30.6C9 26.6 17.1 18.5 28 18.5Z'
  +'M28 21a9.5 9.5 0 1 0 0 19 9.5 9.5 0 1 0 0-19Zm0 5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 1 1 0-9Z'
  +'M26 27.4a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 1 0 0-3.4Z'
  +'M11.4 9.6c-.9.2-1.4 1-1.2 1.9.2.9 1 1.4 1.9 1.2 5.3-1.1 10.5-1.6 15.9-1.6s10.6.5 15.9 1.6c.9.2 1.7-.3 1.9-1.2.2-.9-.3-1.7-1.2-1.9-5.5-1.2-11-1.8-16.6-1.8s-11.1.6-16.6 1.8Z';
/* La pièce des Mint’or : la pièce du Labyrinthe (9 novembre 2026 : « Refais-moi les Mint'or, j'aime pas du tout, fais-moi quelque
   chose d'exceptionnel »). D'après les statères de Cnossos (le Minotaure d'un côté, le labyrinthe de l'autre) : un flan d'or frappé au
   marteau, un peu irrégulier, le coin frappé un peu de côté ; à l'avers la tête du Minotaure de face, ses cornes balayées dessinent le
   « M » de Minotor, la légende MINT’OR en capitales de Cinzel et un grènetis ; au revers (la 3D, pass-3d.js) le labyrinthe carré de
   Cnossos et, en son cœur, une bougie qui monte. Deux symboles dans la page (psMintDefs) : #ps-mintor, la pièce entière (44 à 64 px :
   les aperçus de la piste) et #ps-mintor-p, la petite (14 à 30 px : un disque d'or, son liseré et la silhouette de la tête
   cornue) ; psI('drachme') pose les deux, la feuille de style montre la bonne selon la place (pass.css, « la pièce des Mint’or »).
   Les tracés (la tête, la légende) servent aussi aux canevas de la 3D (ps3Delta). PS_MINT_M reste : le monogramme de la malle d'Hermès. */
var PS_MINT_M='M16.5 19.5C19.5 20.5 22 23 22 27.5V43M22 27.5L32 39L42 27.5M42 43V27.5C42 23 44.5 20.5 47.5 19.5';
var PS_MINT={
  // la tête du Minotaure, sur la grille de 64 de la pièce : la moitié gauche en courbes de Bézier depuis le creux du front (v), la
  // corne qui monte et se recourbe, l'oreille, la joue, le mufle ; la droite en miroir (psMintTete)
  v:[32,29.2],
  g:[[30.8,27.2,29.6,25.4,28,23.8],[26.4,22.2,23.6,21.2,21.4,19.8],[19.4,18.4,18.4,15.4,17.6,11.4],[16.2,13.6,14.8,16.6,14.6,19.4],
    [14.4,22.4,16.2,25.2,18.6,26.6],[19.4,27,20,27.4,20.2,27.8],[20,30.2,20.2,33,21.2,35.6],[22.2,38,23,39.6,23,41.8],
    [23,44,23.4,46,25.2,47.2],[27,48.4,29.4,48.6,32,48.6]],
  oreille:'M20.2 27.8C17.4 27.2 14.6 28 12.4 29.8C14.6 31.8 17.8 32.4 20.4 31.6Z',
  oeil:'M22.9 33.1C24.6 32.3 27 32.9 28.5 34.6C26.6 35.5 24.1 35.1 22.9 33.1Z',
  sourcil:'M22.2 31.3C24.6 30.7 27.6 31.4 29.4 33.4',
  narine:'M27 44.6C28.8 44.2 29.8 45.6 29.2 46.8C28.4 47.4 26.8 46.6 27 44.6Z',
  mufle:'M23.2 41.6C27.4 40 36.6 40 40.8 41.6',
  anneaux:'M15 23C17 22.4 19.6 21.6 22.2 20.4M14.7 19.8C16.4 19.6 18.4 19.2 20.2 18.4',
  meches:'M29.2 30.6c.8 1.3 2 1.5 2.8.4M34.8 30.6c-.8 1.3-2 1.5-2.8.4M30.4 33.2c.6.9 1.1 1 1.6.4M33.6 33.2c-.6.9-1.1 1-1.6.4',
  // l'arête polie : la lumière court sur le bord des cornes et le V du front — le « M »
  arete:'M17.2 13.4C17.8 16.4 18.8 18.4 21 19.8C23.6 21.6 27 22.4 28.8 24.8C30 26.4 31 28 32 29.8C33 28 34 26.4 35.2 24.8C37 22.4 40.4 21.6 43 19.8C45.2 18.4 46.2 16.4 46.8 13.4',
  // le coin frappé un peu de côté : son centre, le grènetis, la légende (un arc du bas, les lettres debout)
  c:[32.4,31.7], gr:26, lg:24.4, lh:4,
  // MINT’OR en Cinzel (900) : les contours de la police (capitale = 100, pied à 0, y vers le bas) et leur chasse
  gl:{
    M:['M115 -102 116 -83 69 -13Q69 -13 68 -11Q66 -8 65 -4Q63 0 63 3H62L54 -11ZM12 -10V0H-4V-1Q-3 -1 -2 -1Q-1 -1 -1 -1Q3 -1 6 -4Q9 -6 9 -10ZM20 -8Q20 -8 20 -8Q20 -8 20 -7Q20 -5 22 -3Q23 -1 26 -1H28V0H19V-8ZM22 -102H23L29 -84L19 0H8ZM23 -102 73 -33 62 3 19 -57ZM116 -102 131 0H100L93 -52L115 -102ZM126 -10H129Q130 -6 133 -4Q136 -1 140 -1Q140 -1 141 -1Q142 -1 142 -1V0H126ZM99 -8H100V0H91V-1H94Q96 -1 98 -3Q99 -5 99 -7Q99 -8 99 -8Q99 -8 99 -8Z',138.3],
    I:['M45 -100V0H15V-100ZM16 -10V0H4V-1Q4 -1 5 -1Q6 -1 6 -1Q10 -1 12 -4Q15 -7 15 -10ZM16 -90H15Q15 -93 12 -96Q10 -99 6 -99Q6 -99 5 -99Q4 -99 4 -99V-100H16ZM44 -10H45Q45 -7 47 -4Q50 -1 54 -1Q54 -1 55 -1Q55 -1 56 -1V0H44ZM44 -90V-100H56V-99Q55 -99 55 -99Q54 -99 54 -99Q50 -99 47 -96Q45 -93 45 -90Z',59.7],
    N:['M14 -102 110 -16 112 2 16 -84ZM15 -10V0H3V-1Q3 -1 4 -1Q5 -1 6 -1Q9 -1 12 -4Q14 -7 14 -10ZM44 -10Q44 -7 46 -4Q49 -1 52 -1Q53 -1 54 -1Q55 -1 55 -1V0H43V-10ZM14 -102 44 -71 44 0H14V-84Q14 -93 13 -97Q12 -102 12 -102ZM112 -100V-16Q112 -10 112 -6Q113 -2 113 0Q113 2 113 2H112L82 -31V-100ZM123 -100V-99Q123 -99 122 -99Q120 -99 120 -99Q117 -99 114 -96Q112 -94 112 -90H111V-100ZM71 -100H83V-90H82Q82 -94 80 -96Q77 -99 73 -99Q73 -99 72 -99Q71 -99 71 -99Z',125.9],
    T:['M65 -100V0H35V-100ZM98 -100V-93H1V-100ZM98 -93V-73L97 -73V-74Q97 -83 92 -88Q87 -93 79 -93V-93ZM98 -103V-99L81 -100Q84 -100 88 -101Q91 -101 94 -102Q97 -102 98 -103ZM36 -10V0H24V-1Q24 -1 25 -1Q26 -1 26 -1Q30 -1 32 -4Q35 -7 35 -10ZM64 -10H65Q65 -7 67 -4Q70 -1 74 -1Q74 -1 75 -1Q76 -1 76 -1V0H64ZM21 -93V-93Q13 -93 8 -88Q3 -83 3 -74V-73L1 -73V-93ZM1 -103Q3 -102 6 -102Q9 -101 12 -101Q16 -100 19 -100L1 -99Z',99.7],
    '’':['M10 -119Q14 -121 18 -121Q23 -121 26 -119Q30 -117 32 -112Q36 -106 35 -98Q34 -91 30 -86Q26 -80 20 -77Q14 -74 6 -75L6 -77Q9 -79 11 -82Q13 -84 13 -88Q13 -93 9 -97Q6 -100 5 -105Q5 -109 6 -113Q7 -117 10 -119Z',39.7],
    O:['M64 -102Q83 -102 96 -96Q109 -90 117 -78Q124 -66 124 -50Q124 -34 117 -22Q109 -10 96 -4Q83 2 64 2Q46 2 33 -4Q19 -10 12 -22Q5 -34 5 -50Q5 -66 12 -78Q19 -90 33 -96Q46 -102 64 -102ZM64 -5Q73 -5 79 -10Q86 -16 89 -26Q92 -36 92 -50Q92 -64 89 -74Q86 -84 79 -90Q73 -95 64 -95Q56 -95 49 -90Q43 -84 40 -74Q37 -64 37 -50Q37 -36 40 -26Q43 -16 49 -10Q56 -5 64 -5Z',129.3],
    R:['M44 -100H61Q67 -100 74 -99Q81 -98 86 -95Q92 -92 95 -87Q99 -81 99 -73Q99 -68 97 -62Q95 -56 90 -52Q85 -47 76 -46Q82 -44 86 -40Q91 -36 93 -32Q94 -31 95 -29Q96 -27 98 -24Q99 -21 101 -18Q103 -15 105 -12Q109 -8 111 -6Q114 -3 116 -2Q119 -2 122 -1V0H104Q96 0 88 -1Q81 -2 75 -5Q69 -9 65 -16Q63 -19 62 -21Q61 -24 61 -26Q60 -29 60 -31Q59 -33 59 -35Q58 -37 58 -39Q56 -44 54 -46Q52 -48 50 -49V-50Q51 -50 51 -50Q52 -50 52 -50Q56 -50 60 -52Q63 -54 65 -58Q67 -62 68 -68Q68 -69 68 -70Q68 -72 68 -74Q67 -84 63 -88Q58 -93 52 -93Q51 -93 50 -93Q49 -93 47 -93Q46 -93 45 -93Q45 -93 45 -94Q44 -96 44 -98Q44 -100 44 -100ZM45 -100V0H16V-100ZM16 -10V0H5V-1Q5 -1 6 -1Q7 -1 7 -1Q11 -1 13 -4Q16 -7 16 -10ZM16 -90H16Q16 -93 13 -96Q11 -99 7 -99Q7 -99 6 -99Q5 -99 5 -99V-100H16ZM45 -10H45Q45 -7 48 -4Q51 -1 55 -1Q55 -1 56 -1Q56 -1 56 -1V0H45Z',113.3]
  }
};
// Le flan frappé au marteau : un disque un peu irrégulier (le rayon selon l'angle), un bord un peu écrasé en bas à droite.
function psMintFlanR(t){return 1+.011*Math.sin(2*t+.7)+.008*Math.sin(3*t+2.1)+.006*Math.sin(5*t+.3)-.012*Math.pow(Math.max(0,Math.cos(t-.62)),8)}
function psMintFlan(R,n,cx,cy){
  var P=[], i, s;for(i=0;i<n;i++){var t=i/n*Math.PI*2, r=R*psMintFlanR(t);P.push([cx+r*Math.cos(t),cy+r*Math.sin(t)])}
  // une courbe lisse par ces points (Catmull-Rom en Bézier)
  s='M'+P[0][0].toFixed(2)+' '+P[0][1].toFixed(2);
  for(i=0;i<n;i++){var a=P[(i-1+n)%n], b=P[i], c=P[(i+1)%n], d=P[(i+2)%n];
    s+='C'+[b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6,c[0]-(d[0]-b[0])/6,c[1]-(d[1]-b[1])/6,c[0],c[1]].map(function(v){return v.toFixed(2)}).join(' ')}
  return s+'Z';
}
// La tête entière (la moitié gauche, puis la droite en miroir, à rebours).
function psMintTete(){
  if(PS_MINT.d)return PS_MINT.d;
  var g=PS_MINT.g, v=PS_MINT.v, s='M'+v.join(' '), i, c, p, m=function(x){return +(64-x).toFixed(2)};
  for(i=0;i<g.length;i++)s+='C'+g[i].join(' ');
  for(i=g.length-1;i>=0;i--){c=g[i];p=i?g[i-1].slice(4):v;s+='C'+[m(c[2]),c[3],m(c[0]),c[1],m(p[0]),p[1]].join(' ')}
  return (PS_MINT.d=s+'Z');
}
// Les lettres de la légende sur l'arc du bas (de gauche à droite, le pied vers le bord) : [tracé, x, y, angle en degrés, échelle, chasse].
function psMintLettres(){
  if(PS_MINT.lt)return PS_MINT.lt;
  var txt='MINT’OR', esp=9, R=PS_MINT.lg, k=PS_MINT.lh/100, c=PS_MINT.c, L=0, i, a, out=[];
  for(i=0;i<txt.length;i++)L+=PS_MINT.gl[txt[i]][1]+(i<txt.length-1?esp:0);
  a=Math.PI/2+L*k/R/2;
  for(i=0;i<txt.length;i++){var G=PS_MINT.gl[txt[i]], w=G[1]*k, am=a-w/2/R;
    out.push([G[0],c[0]+R*Math.cos(am),c[1]+R*Math.sin(am),(am-Math.PI/2)*180/Math.PI,k,G[1]]);
    a-=(w+esp*k)/R}
  return (PS_MINT.lt=out);
}
function psMintSym(d){return '<path d="'+d+'"/><path d="'+d+'" transform="matrix(-1 0 0 1 64 0)"/>'}
function psMintLegende(dx,dy){
  return psMintLettres().map(function(l){return '<path d="'+l[0]+'" transform="translate('+(l[1]+(dx||0)).toFixed(2)+' '+(l[2]+(dy||0)).toFixed(2)+') rotate('+l[3].toFixed(2)+') scale('+l[4]+') translate('+(-l[5]/2)+' 0)"/>'}).join('');
}
// La pièce entière (32 px et plus). o : les identifiants des dégradés (l'or du flan, le champ, le relief).
function psMintCorps(o){
  var c=PS_MINT.c, g='', i, t, tete=psMintTete(), flan=psMintFlan(31.2,28,32,32);
  for(i=0;i<52;i++){t=i/52*Math.PI*2;g+='<circle cx="'+(c[0]+PS_MINT.gr*Math.cos(t)).toFixed(2)+'" cy="'+(c[1]+PS_MINT.gr*Math.sin(t)).toFixed(2)+'" r=".78"/>'}
  return '<path d="'+flan+'" fill="url(#'+o.or+')"/>'
    // l'arête du flan : sombre au bord, la lumière en haut à gauche
    +'<path d="'+flan+'" fill="none" stroke="#2B1A04" stroke-width="1.1" stroke-opacity=".85"/>'
    +'<path d="'+psMintFlan(29.6,28,32,32)+'" fill="none" stroke="#5A3A0A" stroke-width=".7" stroke-opacity=".55"/>'
    +'<path d="M7.4 20.6A27 27 0 0 1 22.6 6.4" fill="none" stroke="#FFF7DC" stroke-width=".9" stroke-linecap="round" stroke-opacity=".85"/>'
    // le champ frappé, un peu plus sombre et mat ; le grènetis et la légende en relief (leur ombre, puis l'or)
    +'<circle cx="'+c[0]+'" cy="'+c[1]+'" r="27.2" fill="url(#'+o.ch+')"/>'
    +'<g fill="#3A2507" fill-opacity=".55" transform="translate(.35 .45)">'+g+'</g><g fill="url(#'+o.tt+')">'+g+'</g>'
    +'<g fill="#3A2507" fill-opacity=".6">'+psMintLegende(.3,.4)+'</g><g fill="url(#'+o.tt+')">'+psMintLegende()+'</g>'
    // la tête : son ombre portée, le relief et son contour de patine, puis ce qui est gravé
    +'<g fill="#2A1803" fill-opacity=".6" transform="translate(.7 .9)"><path d="'+tete+'"/>'+psMintSym(PS_MINT.oreille)+'</g>'
    +'<g fill="url(#'+o.tt+')" stroke="#3A2507" stroke-width=".55" stroke-linejoin="round">'+psMintSym(PS_MINT.oreille)+'<path d="'+tete+'"/></g>'
    +'<g fill="#3A2507">'+psMintSym(PS_MINT.oeil)+psMintSym(PS_MINT.narine)+'</g>'
    +'<g fill="none" stroke="#3A2507" stroke-width=".55" stroke-linecap="round" stroke-opacity=".85">'+psMintSym(PS_MINT.anneaux)+psMintSym(PS_MINT.sourcil)+'<path d="'+PS_MINT.mufle+'"/><path d="'+PS_MINT.meches+'"/></g>'
    +'<path d="'+PS_MINT.arete+'" fill="none" stroke="#FFFBEA" stroke-width=".7" stroke-linecap="round" stroke-linejoin="round" stroke-opacity=".85" transform="translate(0 .6)"/>';
}
// La petite (14 à 30 px) : le disque d'or, son liseré, la lumière sur le bord et la silhouette de la tête cornue — rien de plus.
function psMintCorpsP(o){
  return '<circle cx="32" cy="32" r="31.4" fill="url(#'+o.or+')"/>'
    +'<circle cx="32" cy="32" r="31" fill="none" stroke="#3A2306" stroke-width="1" stroke-opacity=".9"/>'
    +'<circle cx="32" cy="32" r="27.3" fill="none" stroke="#3A2306" stroke-width="2.2"/>'
    +'<path d="M8.6 21.4A25.6 25.6 0 0 1 21.4 8.6" fill="none" stroke="#FFF6D6" stroke-width="1.6" stroke-linecap="round" stroke-opacity=".8"/>'
    +'<g fill="#3A2306">'+psMintSym(PS_MINT.oreille)+'<path d="'+psMintTete()+'"/></g>';
}
function psMintGrad(p){
  return '<linearGradient id="'+p+'or" x1=".15" y1=".05" x2=".85" y2=".95"><stop offset="0" stop-color="#FFF2C4"/><stop offset=".28" stop-color="#F0CB6A"/><stop offset=".58" stop-color="#C38E2C"/><stop offset=".82" stop-color="#8A5C16"/><stop offset="1" stop-color="#5A3A0A"/></linearGradient>'
    +'<radialGradient id="'+p+'ch" cx=".42" cy=".36" r=".7"><stop offset="0" stop-color="#E4BA5C"/><stop offset=".6" stop-color="#B27F25"/><stop offset="1" stop-color="#7C5313"/></radialGradient>'
    +'<linearGradient id="'+p+'tt" x1=".2" y1="0" x2=".75" y2="1"><stop offset="0" stop-color="#FFF8DC"/><stop offset=".35" stop-color="#F8DC8C"/><stop offset=".7" stop-color="#D9A540"/><stop offset="1" stop-color="#A36F1E"/></linearGradient>';
}
function psMintIds(p){return {or:p+'or',ch:p+'ch',tt:p+'tt'}}
function psMintDefs(){
  if(typeof document==='undefined'||!document.body||document.getElementById('ps-mint-defs'))return;
  var s=document.createElementNS('http://www.w3.org/2000/svg','svg');
  s.setAttribute('id','ps-mint-defs');s.setAttribute('aria-hidden','true');s.setAttribute('focusable','false');s.setAttribute('style','position:absolute;width:0;height:0;overflow:hidden');
  // 11 novembre 2026 (« pour les Mint’or, mets le logo de Minotor tout simplement ») : la pièce dessinée laisse la place au logo
  // de Minotor, le taureau d'or (#jd-seal), dans les deux symboles — tout ce qui montre des Mint’or passe par eux.
  s.innerHTML='<symbol id="ps-mintor" viewBox="0 0 64 64">'+psMintLogo()+'</symbol><symbol id="ps-mintor-p" viewBox="0 0 64 64">'+psMintLogo()+'</symbol>';
  document.body.appendChild(s);
}
// seul : une image autonome (sa taille w choisit la petite sous 32 px) ; sinon les deux symboles de la page.
// Le logo de Minotor (le taureau d'or de #jd-seal, son image) : dans la page, un renvoi au symbole ; seul, l'image elle-même.
function psMintLogoSrc(){try{var i=document.querySelector('#jd-seal image');return i?(i.getAttribute('href')||i.getAttribute('xlink:href')||''):''}catch(e){return ''}}
function psMintLogo(seul){
  if(!seul&&typeof document!=='undefined'&&document.getElementById('jd-seal'))return '<use href="#jd-seal" x="0" y="0" width="64" height="64"/>';
  var h=psMintLogoSrc();
  return h?'<image href="'+h+'" x="0" y="0" width="64" height="64" preserveAspectRatio="xMidYMid meet"/>':'<g>'+psMintCorpsP(psMintIds('m'))+'</g>';
}
function psMintSVG(seul,w){
  if(seul)return '<svg xmlns="http://www.w3.org/2000/svg"'+(w?' width="'+w+'" height="'+w+'"':'')+' viewBox="0 0 64 64"><defs>'+psMintGrad('m')+'</defs>'+psMintLogo(true)+'</svg>';
  psMintDefs();
  return '<use class="ps-mint-p" href="#ps-mintor-p"/><use class="ps-mint-g" href="#ps-mintor"/>';
}
function psI(n,cls){
  if(n==='cyclope')return '<svg class="ps-ic'+(cls?' '+cls:'')+'" viewBox="0 0 56 56" aria-hidden="true"><path fill-rule="evenodd" d="'+PS_CYCLOPE+'"/></svg>';
  if(n==='arobase')return '<svg class="ps-ic ps-ic-tr'+(cls?' '+cls:'')+'" viewBox="0 0 24 24" aria-hidden="true"><path d="M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0zm0 0v1.5a2.5 2.5 0 0 0 5 0V12a9 9 0 1 0-3.5 7.1"/></svg>';
  // la pièce des Mint’or (« drachme » : l'identifiant d'avant reste) : la petite et la grande, la feuille de style choisit
  if(n==='drachme')return '<svg class="ps-ic ps-dr-ic'+(cls?' '+cls:'')+'" viewBox="0 0 64 64" aria-hidden="true">'+psMintSVG()+'</svg>';
  var s=PS_SF[n];
  // un nom de symbole d'Apple donné tel quel (les quêtes, le boss de la semaine : pass-mythes.js)
  if(!s&&typeof JD_SF!=='undefined'&&JD_SF[n])s=n;
  if(s&&typeof jdSF==='function')return jdSF(s,'ps-ic'+(cls?' '+cls:''));
  return typeof cmI==='function'?cmI(n):'';
}
function psCalmeU(){return document.documentElement.classList.contains('v2-calme')||!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}
function psPl(n,s,p){return psNb(n)+' '+(Math.abs(n)>1?(p||s+'s'):s)}
function psDr(n,cls){return '<span class="ps-dr'+(cls?' '+cls:'')+'">'+psI('drachme')+'<b>'+psNb(n)+'</b></span>'}
function psGl(n){return '<span class="ps-gl"><b>+'+psNb(n)+'</b> alpha</span>'}
function psRecHTML(R){
  if(!R)return '';
  var out=[];
  if(R.g)out.push(psGl(R.g));
  if(R.dr)out.push(psDr(R.dr,'p'));
  if(R.co)out.push('<span class="ps-rch">'+psI('coffre')+esc(PS_COFFRES[R.co].nom)+'</span>');
  if(R.o)out.push('<span class="ps-rch"><i class="ps-rd" style="--c:'+psRareC(R.o)+'"></i>'+esc(psObjet(R.o).nom)+'</span>');
  return out.join('');
}
// Une durée jusqu'à minuit (heure de l'appareil, ramenée à Paris par todayISO).
function psRebours(iso){
  var t=new Date(iso+'T00:00:00').getTime()-Date.now();
  try{var off=psOffParis();t=new Date(iso+'T00:00:00').getTime()-off-Date.now()}catch(e){}
  t=Math.max(0,Math.round(t/1000));var j=Math.floor(t/86400),h=Math.floor(t%86400/3600),m=Math.floor(t%3600/60),s=t%60;
  return j>0?j+' j '+h+' h':psPad(h)+':'+psPad(m)+':'+psPad(s);
}
// Le décalage entre l'heure de Paris et celle de l'appareil (ms à retrancher à une heure « de Paris » lue en local).
function psOffParis(){
  if(PSU.off!=null&&Date.now()-PSU.offT<36e5)return PSU.off;
  var d=new Date(), p=new Date(d.toLocaleString('en-US',{timeZone:'Europe/Paris'}));PSU.off=p.getTime()-d.getTime();PSU.offT=Date.now();return PSU.off;
}

/* ═══ LA PAGE ═══ */
function psRendre(h){
  if(!h)return;
  if(typeof sfIndexer==='function')try{sfIndexer()}catch(e){}
  psSymboles();
  // les insignes des périodes finies (la semaine, le mois, la saison d'avant), avant de dessiner
  try{psInsignesVerifier(true)}catch(e){console.error('pass, insignes :',e)}
  // les tâches faites, les quêtes et le boss de la semaine se cochent d'abord (psTachesAuto, pass-donnees.js)
  try{if(typeof psTachesAuto==='function')psTachesAuto()}catch(e){console.error('pass, tâches :',e)}
  var C=psCalc();
  if(!C){h.innerHTML='<div class="ps ps-vide" data-casse="non"><p>Connecte-toi pour ouvrir ton Minotor Pass.</p></div>';return}
  var neuf=!document.getElementById('ps');
  h.innerHTML='<div class="ps'+(neuf&&PSU.arr&&!psCalmeU()?' ps-arrive':'')+'" id="ps" data-casse="non" data-lx="non" data-o="'+PSU.onglet+'">'
    +'<section class="ps-salle" id="ps-salle" aria-label="Ton Minotor Pass">'+psHeroHTML(C)+'</section>'
    // La barre collante : ta plaque (quand le pupitre est parti) au-dessus des onglets.
    +'<div class="ps-barre" id="ps-barre">'
      +'<div class="ps-plq" id="ps-plq" role="region" aria-label="Ta plaque de trader" hidden inert>'+psPlaqueHTML(C)+'</div>'
      +'<nav class="ps-tabs" id="ps-tabs" role="tablist" aria-label="Minotor Pass" onkeydown="psTabsTouche(event)">'+psTabsHTML()+'</nav>'
    +'</div>'
    +'<div class="ps-corps" id="ps-corps" role="tabpanel" aria-labelledby="'+psCorpsLab()+'">'+psCorpsHTML(C)+'</div>'
  +'</div>';
  psApres(neuf);
  PSU.arr=false;
  // l'arrivée se joue une fois (la barre d'alpha, l'anneau de ton niveau sur la piste) : un dessin d'après ne la rejoue pas
  clearTimeout(PSU.tArr);PSU.tArr=setTimeout(function(){var e=document.getElementById('ps');if(e)e.classList.remove('ps-arrive')},2600);
  // ce qui est à l'écran maintenant : les animations ne joueront que ce qui change ensuite (psMajVue)
  psVuNoter(C);
  // une saison s'est refermée : son bilan, une seule fois
  try{psFinPeutOuvrir()}catch(e){console.error('pass, fin de saison :',e)}
}
function psApres(neuf){
  psCmxH();
  psIndPoser(document.getElementById('ps-tabs'),false);psIndPoser(document.getElementById('ps-sous'),false);
  psTabsCaler();psSegCaler();psInfoAppliquer();psGesteBrancher();
  document.documentElement.classList.add('ps-ici');
  if(typeof pscApres==='function')pscApres();
  psPlqSuivre();
  psPisteCaler(neuf);
  psCofApres();
  psCompteurs(neuf);
  psTicDemarrer();
  psChipMaj();
}

/* ═══ LA BARRE COLLANTE : sous la barre de la Communauté, jamais dessous ═══
   Bug du 31 octobre 2026 : en plein écran, les onglets collants du Pass passaient sous la barre de la Communauté (--cmx-h n'était
   défini nulle part). La hauteur de ce qui est collé en haut de l'écran (la barre de la Communauté en plein écran ; sinon la barre
   de l'app et sa bande défilante) est posée sur #ps : --cmx-h ; --ps-pile dit où finit la barre du Pass (plaque et onglets). */
function psBarreHaut(){
  var m=0;
  [document.getElementById('cmx-barre'),document.querySelector('body>.hud-bar'),document.querySelector('.v2-tick')].forEach(function(b){
    if(!b)return;var cs=getComputedStyle(b);
    if(cs.display==='none'||cs.visibility==='hidden'||(cs.position!=='sticky'&&cs.position!=='fixed'))return;
    var t=parseFloat(cs.top);if(!isFinite(t))return;
    var r=b.getBoundingClientRect();if(!r.height)return;
    m=Math.max(m,t+r.height);
  });
  return Math.max(0,Math.round(m));
}
// Rend true quand la hauteur a changé (la plaque recale alors son observateur).
function psCmxH(){
  var ps=document.getElementById('ps');if(!ps)return false;
  var v=psBarreHaut(), tabs=document.getElementById('ps-tabs');
  ps.style.setProperty('--cmx-h',v+'px');
  var place=parseFloat(getComputedStyle(ps).getPropertyValue('--ps-plq-place'))||0;
  ps.style.setProperty('--ps-pile',Math.round(v+8+place+(tabs?tabs.offsetHeight:42))+'px');
  var cle=v+'|'+place, ch=PSU.cmxCle!==cle;PSU.cmxCle=cle;PSU.cmxH=v;
  if(!PSU.cmxEcoute){PSU.cmxEcoute=1;
    var f=function(){clearTimeout(PSU.tCmx);PSU.tCmx=setTimeout(function(){if(document.getElementById('ps')&&psCmxH())psPlqSuivre()},90)};
    window.addEventListener('resize',f,{passive:true});window.addEventListener('orientationchange',f)}
  return ch;
}

/* ═══ TA PLAQUE DE TRADER (comme celle du Prop Pass de Lucid, au langage de Minotor) ═══
   Quand le pupitre est passé sous la barre, ta plaque se colle au-dessus des onglets : ta photo dans son cadre, ton pseudo, ton
   niveau et ta ligue, l'alpha vers le niveau suivant, tes Mint’or, la fin de la saison (une date, jamais un décompte) et, s'il
   reste des récompenses, « Tout réclamer » — la seule capsule d'or à l'écran (celle du pupitre est alors partie). Elle se pose
   dans la place gardée au-dessus des onglets collés : rien d'autre ne bouge. */
function psPlaqueHTML(C){
  var N=C.N, L=C.L, R=psAReclamer(), moi=typeof sfMoi==='function'?sfMoi():'', P=C.P;
  var nom=(typeof socProfil==='function'&&socProfil().pseudo)||(typeof sf!=='undefined'&&sf.noms&&sf.noms[moi])||'Toi';
  var av=typeof cmAv==='function'?cmAv(moi,nom,'s',false):'';
  var xp=N.max?'Niveau maximal · '+psNb(N.g)+' alpha':psNb(N.g)+' alpha · niveau '+(N.n+1)+' dans '+psNb(N.reste);
  return '<span class="ps-plq-av" aria-hidden="true">'+av+'</span>'
    +'<b class="ps-plq-ps'+psPolCls(moi)+'">'+esc(nom)+'</b>'
    +'<span class="ps-plq-lv"><i style="--c:'+L.c+'" aria-hidden="true"></i><span aria-hidden="true">Niv. '+N.n+'</span><em aria-hidden="true"> · '+L.nom+'</em><span class="cm-sr">Niveau '+N.n+', ligue '+L.nom+'</span></span>'
    +'<span class="ps-plq-xp" role="img" aria-label="'+esc(xp)+'" style="--c:'+L.c+'"><i style="--p:'+N.p.toFixed(4)+'"></i></span>'
    +'<b class="ps-plq-g" aria-hidden="true"><span data-ps-g="'+N.g+'">'+psNb(N.g)+'</span> α</b>'
    +'<span class="ps-plq-dr">'+psI('drachme')+'<b data-ps-dr="'+P.dr+'">'+psNb(P.dr)+'</b><span class="cm-sr"> Mint’or</span></span>'
    +'<span class="ps-plq-fin">Saison '+C.S.n+' · jusqu’au '+esc(psDateCourte(C.S.a))+'</span>'
    +(R.n?'<button type="button" class="ps-b ps-or ps-plq-tout" id="ps-plq-tout" onclick="psPlqTout()" aria-label="'+esc('Tout réclamer : '+psPl(R.n,'récompense'))+'" data-tip="'+esc(PS_RIEN_SE_PERD)+'">'
      +psI('eclat')+'<span>Tout réclamer</span><em> · '+psNb(R.n)+'</em></button>':'');
}
var PS_RIEN_SE_PERD='Rien ne se perd : ce que tu n’as pas réclamé t’est remis à la fin de la saison';
// « Tout réclamer » de la plaque : le même geste que celui du pupitre ; le focus reste dans la barre quand la capsule s'en va.
function psPlqTout(){
  psToutClic();
  var b=document.getElementById('ps-plq-tout');
  if(!b){var t=document.getElementById(psTabId());if(t)t.focus({preventScroll:true})}
}
// La plaque paraît quand les onglets se collent (le pupitre est passé sous la barre) et s'en va quand il revient.
/* 7 novembre 2026 : « collée » se lit à chaque défilement (une image au plus par défilement), là où est la barre — avant, un
   observateur l'estimait d'après le pupitre, et au téléphone les onglets se collaient sans l'étagère : le pupitre et « Tout
   réclamer » transparaissaient au-dessus d'eux. */
function psPlqSuivre(){
  if(PSU.plqIO){try{PSU.plqIO.disconnect()}catch(e){}PSU.plqIO=null}
  if(!PSU.plqDef){PSU.plqDef=1;window.addEventListener('scroll',function(){if(PSU.plqRaf)return;PSU.plqRaf=requestAnimationFrame(function(){PSU.plqRaf=0;psPlqEtat()})},{passive:true})}
  psPlqEtat();
}
function psPlqEtat(){
  var ps=document.getElementById('ps'), b=document.getElementById('ps-barre');if(!ps||!b||!b.offsetHeight)return;
  var top=parseFloat(getComputedStyle(b).top)||0, colle=window.scrollY>0&&b.getBoundingClientRect().top<=top+.5;
  if(colle!==ps.classList.contains('colle'))psPlqMontrer(colle);
}
function psPlqMontrer(on){
  var ps=document.getElementById('ps'), q=document.getElementById('ps-plq');if(!ps||!q)return;
  clearTimeout(PSU.tPlq);
  if(on){
    q.classList.remove('part');
    if(q.hidden){q.hidden=false;q.inert=false;q.removeAttribute('inert')}
    ps.classList.add('colle');return;
  }
  ps.classList.remove('colle');
  if(q.hidden)return;
  // le focus ne reste pas dans une plaque qui s'en va
  if(q.contains(document.activeElement)){var t=document.getElementById(psTabId());if(t)t.focus({preventScroll:true})}
  var cache=function(){q.hidden=true;q.inert=true;q.setAttribute('inert','');q.classList.remove('part')};
  if(psCalmeU())return cache();
  q.classList.add('part');PSU.tPlq=setTimeout(cache,170);
}
// Le dernier jour d'une saison, en court : « 31 janv. 2027 ».
function psDateCourte(iso){var d=new Date(iso+'T12:00:00');return (d.getDate()===1?'1er':d.getDate())+' '+d.toLocaleDateString('fr-FR',{month:'short'})+' '+d.getFullYear()}
function psDateLongue(iso){var d=new Date(iso+'T12:00:00');return (d.getDate()===1?'1er':d.getDate())+' '+d.toLocaleDateString('fr-FR',{month:'long'})+' '+d.getFullYear()}
function psOnglet(t){
  if(!PS_ONGLETS.some(function(x){return x[0]===t}))t='saison';
  var avant=PSU.onglet, G=psGroupeDe(t);
  PSU.onglet=t;PSU.sous=PSU.sous||{};PSU.sous[G[0]]=t;
  if(typeof currentView!=='undefined'&&currentView==='commu'&&soc.onglet==='pass'&&document.getElementById('ps')){
    var C=psCalc(), p=document.getElementById('ps');p.dataset.o=t;p.dataset.g=G[0];
    var change=avant!==t, memeGr=psGroupeDe(avant)[0]===G[0];
    // les onglets se redessinent : le focus, s'il y était, passe à l'onglet choisi (la barre des cinq, ou celle des pages)
    var a=document.activeElement, dansTabs=!!(a&&a.closest&&a.closest('#ps-tabs')), dansSous=!!(a&&a.closest&&a.closest('#ps-sous'));
    // un bouton du corps qui redessine son onglet (un filtre du trésor, « Seulement les miens ») garde le focus
    var fCorps=!dansSous&&a&&a.closest&&a.closest('#ps-corps')?a.id:'';
    psTabsMaj(change&&!memeGr);
    var c=document.getElementById('ps-corps'), hc=psCorpsHTML(C);c.setAttribute('aria-labelledby',psCorpsLab());c.innerHTML=hc;c.dataset.h=hc;
    psIndPoser(document.getElementById('ps-sous'),change&&memeGr);
    // Le contenu glisse dans le sens du geste (la page d'après vient de la droite, celle d'avant de la gauche) ; un filtre qui
    // redessine la même page ne bouge pas. Rien en mouvement réduit.
    if(change){
      c.classList.remove('ps-gl-d','ps-gl-g','ps-change');
      if(!psCalmeU()){void c.offsetWidth;c.classList.add(psPageRang(t)>psPageRang(avant)?'ps-gl-d':'ps-gl-g');
        clearTimeout(PSU.tGl);PSU.tGl=setTimeout(function(){c.classList.remove('ps-gl-d','ps-gl-g')},460)}
      // la barre collée en haut : la nouvelle page commence sous elle (pas au milieu de sa hauteur)
      if(p.classList.contains('colle')){var y=c.getBoundingClientRect().top+window.scrollY-(parseFloat(getComputedStyle(p).getPropertyValue('--ps-pile'))||0)-10;if(window.scrollY>y)window.scrollTo(0,Math.max(0,y))}
    }
    psPisteCaler(true);psTicMaj();psCofApres();psSegCaler();psInfoAppliquer();
    if(typeof pscApres==='function')pscApres();
    var b=dansTabs?document.getElementById(psTabId()):dansSous?document.getElementById('ps-s-'+t):null;if(b)b.focus({preventScroll:true});
    if(fCorps){var fe=document.getElementById(fCorps);if(fe)fe.focus({preventScroll:true})}
    return;
  }
  if(typeof socOnglet==='function')socOnglet('pass');
}
// Ouvrir le Pass depuis ailleurs (la capsule de la barre, une notification, la palette).
function psOuvrir(t){
  // Déjà sur le Pass (la Communauté en plein écran ne redessine pas une rubrique déjà ouverte) : l'onglet demandé, sur place.
  if(t&&typeof currentView!=='undefined'&&currentView==='commu'&&typeof soc!=='undefined'&&soc.onglet==='pass'&&document.getElementById('ps')){
    psOnglet(t);try{psFinPeutOuvrir()}catch(e){}return;
  }
  if(t)PSU.onglet=t;
  if(typeof switchView==='function'&&typeof currentView!=='undefined'&&currentView!=='commu')switchView('commu');
  if(typeof socOnglet==='function')socOnglet('pass');
}
/* Les pastilles (7 novembre 2026 : « les pastilles rouges qui s'empilent ») : une seule par onglet, et seulement quand un geste
   attend — une récompense à réclamer, un coffre à ouvrir, une offre à voir. Plus de compteur de nouveautés (l'Oracle du jour, les
   cartes pas encore vues : « Nouvelle » reste sur la carte elle-même). L'onglet ouvert n'en porte pas : la page le montre. */
var PS_BADGE_DIT={saison:['récompense à réclamer','récompenses à réclamer'],defis:['récompense à réclamer','récompenses à réclamer'],
  coffres:['coffre à ouvrir','coffres à ouvrir'],agora:['offre à voir','offres à voir'],succes:['palier à réclamer','paliers à réclamer']};
function psBadges(){
  var R=psAReclamer(), P=psEtat(), n={saison:R.piste||0,defis:R.def||0,succes:R.suc||0};
  n.coffres=P?Object.keys(P.co).reduce(function(a,k){return a+(Number(P.co[k])||0)},0):0;
  // le marché des traders (pass-marche.js) : les offres reçues, et tes offres acceptées
  if(typeof psmBadge==='function')try{n.agora=psmBadge()||0}catch(e){}
  return n;
}
function psBadgeLib(pages,n){
  return pages.filter(function(o){return n[o]}).map(function(o){var D=PS_BADGE_DIT[o];return n[o]+' '+(n[o]>1?D[1]:D[0])}).join(', ');
}
function psTn(b){return b?'<em class="ps-tn" aria-hidden="true">'+(b>9?'9+':b)+'</em>':''}
function psTabsHTML(){
  var n=psBadges(), g=psGroupeDe(PSU.onglet)[0];
  return '<span class="ps-tabs-ind" aria-hidden="true"></span>'+PS_GROUPES.map(function(G){
    var on=G[0]===g, b=on?0:G[3].reduce(function(a,o){return a+(n[o]||0)},0), lib=b?psBadgeLib(G[3],n):'';
    return '<button type="button" role="tab" id="ps-t-'+G[0]+'" aria-selected="'+on+'" tabindex="'+(on?0:-1)+'" class="'+(on?'on':'')+'" aria-controls="ps-corps" onclick="psGroupe(\''+G[0]+'\')"'
      +(lib?' aria-label="'+esc(G[1]+', '+lib)+'"':'')+'>'+psI(G[2])+'<span>'+G[1]+'</span>'+psTn(b)+'</button>';
  }).join('');
}
// La barre des pages d'un groupe (Tâches · Quêtes · Oracle…) : le même sélecteur, plus petit, sous les cinq onglets.
function psSousHTML(G){
  var n=psBadges();
  return '<nav class="ps-sous" id="ps-sous" role="tablist" aria-label="'+esc(G[1])+'" onkeydown="psSousTouche(event)"><span class="ps-tabs-ind" aria-hidden="true"></span>'
    +G[3].filter(function(o){return PS_ONGLETS.some(function(x){return x[0]===o})}).map(function(o){
      var on=o===PSU.onglet, b=on?0:(n[o]||0), lib=b?psBadgeLib([o],n):'';
      return '<button type="button" role="tab" id="ps-s-'+o+'" aria-selected="'+on+'" tabindex="'+(on?0:-1)+'" class="'+(on?'on':'')+'" aria-controls="ps-corps" onclick="psOnglet(\''+o+'\')"'
        +(lib?' aria-label="'+esc(PS_PAGE_NOM[o]+', '+lib)+'"':'')+'><span>'+PS_PAGE_NOM[o]+'</span>'+psTn(b)+'</button>'}).join('')+'</nav>';
}
function psCorpsLab(){var G=psGroupeDe(PSU.onglet);return G[3].length>1?'ps-s-'+PSU.onglet:'ps-t-'+G[0]}
// Les cinq onglets redessinés seulement s'ils changent ; le pouce glisse jusqu'à l'onglet choisi (un ressort d'Apple).
function psTabsMaj(anim){
  var t=document.getElementById('ps-tabs');if(!t)return;
  var h=psTabsHTML();if(t.dataset.h!==h){t.innerHTML=h;t.dataset.h=h}
  psIndPoser(t,anim);psTabsCaler();
}
/* Le pouce d'un sélecteur (les cinq onglets, les pages d'un groupe) : une pastille sous les boutons, qui glisse d'un onglet à
   l'autre avec un ressort court (CSS), au lieu de sauter. Sa place d'avant est gardée (PSU.ind) : le sélecteur redessiné part de là. */
function psIndPoser(nav,anim){
  if(!nav)return;var ind=nav.querySelector('.ps-tabs-ind'), on=nav.querySelector('[role=tab][aria-selected="true"]');if(!ind)return;
  PSU.ind=PSU.ind||{};
  // dessiné caché (la Communauté pas encore à l'écran) ou la largeur qui change : il se replace quand la barre prend sa taille
  if(!nav._psRO&&typeof ResizeObserver==='function'){nav._psRO=new ResizeObserver(function(){var w=nav.offsetWidth;if(w!==nav._psW)psIndPoser(nav,false)});nav._psRO.observe(nav)}
  nav._psW=nav.offsetWidth;
  if(!on||!on.offsetWidth){ind.style.opacity='0';return}
  var x=on.offsetLeft, w=on.offsetWidth, av=PSU.ind[nav.id], va=!!(anim&&av&&!psCalmeU()&&(av.x!==x||av.w!==w));
  ind.style.transition='none';
  if(va){ind.style.width=av.w+'px';ind.style.transform='translateX('+av.x+'px)';void ind.offsetWidth;ind.style.transition=''}
  ind.style.width=w+'px';ind.style.transform='translateX('+x+'px)';ind.style.opacity='1';
  if(!va){void ind.offsetWidth;ind.style.transition=''}
  PSU.ind[nav.id]={x:x,w:w};
  if(va){on.classList.remove('ps-t-vient');void on.offsetWidth;on.classList.add('ps-t-vient')}
}
// Les onglets tiennent sur la largeur (cinq) ; à défaut, l'onglet ouvert revient en vue au milieu de sa bande, sans faire défiler la
// page (pas de scrollIntoView).
function psTabsCaler(){
  var t=document.getElementById('ps-tabs');psBandeCaler(t,t&&t.querySelector('[aria-selected="true"]'));
}
function psBandeCaler(t,b){
  if(!t||!b||t.scrollWidth<=t.clientWidth+1)return;
  var rt=t.getBoundingClientRect(), rb=b.getBoundingClientRect();
  if(rb.left>=rt.left+2&&rb.right<=rt.right-2)return;
  t.scrollLeft+=rb.left-rt.left-(t.clientWidth-rb.width)/2;
}
// De même pour les choix qui défilent dans un onglet (le genre et la rareté du trésor, la sous-navigation de la Néo-Agora…) : le choix
// coché revient en vue (« Trouver d'autres avatars › » ouvre le trésor sur les avatars, au bout de la bande au téléphone).
function psSegCaler(){
  document.querySelectorAll('#ps-corps .ps-seg').forEach(function(g){psBandeCaler(g,g.querySelector('[aria-checked="true"],[aria-selected="true"]'))});
}
function psTabsTouche(e){
  var L=[].slice.call(document.querySelectorAll('#ps-tabs [role=tab]')), i=L.indexOf(document.activeElement);if(i<0)return;
  var j=e.key==='ArrowRight'?i+1:e.key==='ArrowLeft'?i-1:e.key==='Home'?0:e.key==='End'?L.length-1:-1;
  if(j<0)return;e.preventDefault();j=(j+L.length)%L.length;if(j===i)return;L[j].focus();psGroupe(L[j].id.slice(5));
}
function psSousTouche(e){
  var L=[].slice.call(document.querySelectorAll('#ps-sous [role=tab]')), i=L.indexOf(document.activeElement);if(i<0)return;
  var j=e.key==='ArrowRight'?i+1:e.key==='ArrowLeft'?i-1:e.key==='Home'?0:e.key==='End'?L.length-1:-1;
  if(j<0)return;e.preventDefault();j=(j+L.length)%L.length;if(j===i)return;L[j].focus();psOnglet(L[j].id.slice(5));
}
/* Au doigt, un glissé franc sur le contenu passe à la page voisine (dans l'ordre des onglets), comme les pages d'une appli d'iOS :
   jamais depuis ce qui défile lui-même en largeur (la piste, les rangées, les bandes de choix), un champ, la vitrine 3D, ni depuis
   le bord de l'écran (le geste retour du téléphone). */
function psGesteBrancher(){
  if(PSU.geste)return;PSU.geste=1;
  var x0=0,y0=0,t0=0,ok=false;
  document.addEventListener('touchstart',function(e){
    ok=false;var c=e.target&&e.target.closest&&e.target.closest('#ps-corps');if(!c||e.touches.length!==1)return;
    var t=e.touches[0];if(t.clientX<28||t.clientX>window.innerWidth-28)return;
    for(var a=e.target;a&&a!==c;a=a.parentElement){
      if(a.matches&&a.matches('input,textarea,select,canvas,[contenteditable],.ps-cofd-v'))return;
      var s=getComputedStyle(a);if((s.overflowX==='auto'||s.overflowX==='scroll')&&a.scrollWidth>a.clientWidth+2)return}
    x0=t.clientX;y0=t.clientY;t0=Date.now();ok=true;
  },{passive:true});
  document.addEventListener('touchend',function(e){
    if(!ok)return;ok=false;var t=e.changedTouches&&e.changedTouches[0];if(!t)return;var dx=t.clientX-x0, dy=t.clientY-y0;
    if(Date.now()-t0>650||Math.abs(dx)<72||Math.abs(dx)<Math.abs(dy)*2.2)return;
    var h=document.documentElement.classList;if(!document.getElementById('ps')||h.contains('ps-ouv-on')||h.contains('pcd-on')||h.contains('ps-fin-on'))return;
    var L=psPagesTout().filter(function(o){return PS_ONGLETS.some(function(x){return x[0]===o})}), i=L.indexOf(PSU.onglet), j=i+(dx<0?1:-1);
    if(i<0||j<0||j>=L.length)return;
    psOnglet(L[j]);
  },{passive:true});
  window.addEventListener('resize',function(){clearTimeout(PSU.tInd);PSU.tInd=setTimeout(function(){psIndPoser(document.getElementById('ps-tabs'),false);psIndPoser(document.getElementById('ps-sous'),false)},120)},{passive:true});
}

/* ═══ EN TÊTE : ta carte de trader et ta saison ═══ */
function psHeroHTML(C){
  var S=C.S, N=C.N, L=C.L, Ls=psLigueSuiv(N.n), R=psAReclamer(), moi=typeof sfMoi==='function'?sfMoi():'';
  var rang=psRangSemaine(C);
  return '<b class="ps-mot" aria-hidden="true" style="--n:'+S.mot.length+'">'+esc(S.mot)+'</b>'
    +'<div class="ps-h-g">'+psCarteDe(moi,'ps-tc-moi')
      +'<div class="ps-tc-act"><button type="button" class="ps-b" onclick="psCartePartager()">'+psI('partager')+'<span>Partager ma carte</span></button>'
      +'<button type="button" class="ps-b ps-rond" aria-label="Télécharger ma carte en image" data-tip="Télécharger ma carte en image" onclick="psCarteTelecharger()">'+psI('telecharger')+'</button></div></div>'
    +'<div class="ps-h-d">'
      // la saison : « encore N jours » et sa date de fin (une date, jamais un compte à rebours)
      +'<span class="ps-sur ps-sur-s">'+psI('piste')+'<span>Saison '+S.n+' · '+esc(S.nom)+'</span><time data-ps-fin="saison" datetime="'+S.a+'">'+esc(psJoursTxt(S))+' · jusqu’au '+esc(psDateLongue(S.a))+'</time></span>'
      +'<div class="ps-niv">'
        +'<span class="ps-em l-'+L.id+'" aria-hidden="true"><b data-ps-n="'+N.n+'">'+N.n+'</b></span>'
        +'<span class="ps-niv-t"><h2>Niveau <span data-ps-n="'+N.n+'">'+N.n+'</span></h2>'
          +'<span class="ps-lg"><i style="--c:'+L.c+'"></i>Ligue '+L.nom+(Ls?'<em> · ligue '+Ls.nom+' au niveau '+Ls.de+'</em>':'')+'</span>'
          +psArianeHTML(C)+'</span>'
      +'</div>'
      +'<div class="ps-xp" style="--c:'+L.c+'"><span class="ps-xp-l"><b data-ps-n="'+N.g+'">'+psNb(N.g)+'</b> alpha de la saison</span>'
        +'<span class="ps-xp-r">'+(N.max?'Niveau maximal':psNb(N.reste)+' avant le niveau '+(N.n+1))+'</span>'
        +'<span class="ps-xp-p" role="progressbar" aria-label="Vers le niveau '+(N.n+1)+'" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+Math.round(N.p*100)+'"><i style="--p:'+N.p.toFixed(4)+'"></i></span></div>'
      +'<div class="ps-ks">'
        +psK('soleil','Aujourd’hui','+'+psNb(C.jour.g),'L’alpha gagné aujourd’hui')
        +psK('flamme','Cette semaine','+'+psNb(C.sem.g),(rang?'Tu es '+rang.txt+' de la semaine dans le Classement de l’alpha':'L’alpha de la semaine, depuis lundi'),rang?'psRangVoir()':'')
        +psK('fil','Fils d’Ariane',psNb(C.fils),'Tes bilans de Discipline de la saison : la voie d’Ariane les demande')
        +'<span class="ps-k ps-k-dr" data-tip="Les Mint’or : la monnaie du Minotor Pass, pour les coffres et la Néo-Agora">'+psI('drachme')+'<span><b data-ps-dr="'+C.P.dr+'">'+psNb(C.P.dr)+'</b><em>Mint’or</em></span></span>'
      +'</div>'
      +(R.n?'<div class="ps-rec"><span class="ps-rec-t"><b>'+psPl(R.n,'récompense')+'</b> '+(R.n>1?'t’attendent':'t’attend')+'</span>'
          +'<button type="button" class="ps-b ps-or" onclick="psToutClic()" data-tip="'+esc(PS_RIEN_SE_PERD)+'">'+psI('eclat')+'<span>Tout réclamer</span></button></div>'
        :'<div class="ps-rec vide"><span class="ps-rec-t">'+psI('coche')+'Tout est réclamé · la prochaine récompense au niveau '+Math.min(PS_NMAX,N.n+1)+'</span></div>')
    +'</div>';
}
function psK(ic,l,v,tip,clic){
  return '<'+(clic?'button type="button" onclick="'+clic+'"':'span')+' class="ps-k" data-tip="'+esc(tip)+'">'+psI(ic)+'<span><b>'+v+'</b><em>'+esc(l)+'</em></span></'+(clic?'button':'span')+'>';
}
function psJoursTxt(S){var n=psJoursRestants(S);return n>1?'encore '+n+' jours':n===1?'dernier jour':'terminée'}
/* La voie d'Ariane ouverte (l'équivalent du « Premium unlocked » de Lucid, gagné par la Discipline, jamais payé) : le plus haut
   niveau dont la récompense d'Ariane est à portée de tes bilans de la saison (psFilRequis : 3 bilans pour 5 niveaux). */
function psArianeJusqua(fils){
  fils=Math.max(0,Math.floor(Number(fils)||0));
  for(var n=PS_NMAX;n>=1;n--)if(psFilRequis(n)<=fils)return n;
  return 0;
}
function psArianeHTML(C){
  var n=psArianeJusqua(C.fils);
  var t=n>=PS_NMAX?'Voie d’Ariane ouverte jusqu’au bout':n>0?'Voie d’Ariane ouverte jusqu’au niveau '+n:'La voie d’Ariane s’ouvre au premier bilan de Discipline';
  var tip='Tes bilans de Discipline ouvrent la voie d’Ariane : 3 bilans pour 5 niveaux';
  return '<span class="ps-ar'+(n?' ouv':'')+'" data-n="'+n+'" data-tip="'+esc(tip)+'">'+psI('fil')+'<span>'+esc(t)+'</span><span class="cm-sr"> · '+esc(tip)+'</span></span>';
}
// Ta place dans le Classement de l'alpha, cette semaine (des profils publics de la saison).
function psRangSemaine(C){
  var L=(typeof soc!=='undefined'&&soc.public)||[];if(!L.length)return null;
  var moi=sfMoi(), mien=C.sem.g, mieux=0, n=0;
  L.forEach(function(u){if(!u||u.uid===moi||u.prive||!u.visible||!u.pass)return;var p=psLirePublic(u.pass);if(!p)return;n++;if(p.w>mien)mieux++});
  if(!n||!mien)return null;var r=mieux+1;
  return {r:r,txt:r===1?'1er':r+'e'};
}
function psRangVoir(){soc.clBoard='gloire';soc.periode='semaine';if(typeof CC!=='undefined')CC.clTout=false;if(typeof socOnglet==='function')socOnglet('classement')}

/* ═══ LE CORPS : un onglet à la fois ═══ */
function psCorpsHTML(C){
  var G=psGroupeDe(PSU.onglet);
  return (G[3].length>1?psSousHTML(G):'')+psPageHTML(C);
}
function psPageHTML(C){
  var t=PSU.onglet;
  if(t==='defis')return psDefisHTML(C);
  if(t==='quetes'&&typeof pqtQuetesHTML==='function')return pqtQuetesHTML(C);
  if(t==='oracle'&&typeof porOracleHTML==='function')return porOracleHTML(C);
  if(t==='codex'&&typeof pcdCodexHTML==='function')return pcdCodexHTML(C);
  if(t==='coffres')return psCoffresHTML(C);
  if(t==='agora')return psAgoraHTML(C);
  if(t==='collection')return psCollectionHTML(C);
  if(t==='carte'&&typeof pscCarteHTML==='function')return pscCarteHTML(C);
  if(t==='succes')return psSuccesHTML(C);
  if(t==='activite')return psActiviteHTML(C);
  return psSaisonHTML(C);
}
/* Une plaque : son titre, une réponse ou un chiffre en vue, et l'explication derrière un ⓘ (7 novembre 2026, comme les
   Statistiques : « les longues phrases d'explication derrière un ⓘ »). `sous` : un texte court reste en vue ; un texte long passe
   derrière le ⓘ ; « 10 objets sur 111 · ce que tu portes… » garde « 10 objets sur 111 » en vue et met le reste derrière ; ou
   {r: la réponse en vue, i: l'explication}. Le ⓘ est un bouton qui déplie l'explication sous le titre (au doigt comme à la
   souris, et pour un lecteur d'écran : aria-expanded) ; ce qui est déplié le reste pendant la visite (PSU.info). */
var PS_SOUS_MAX=52;
function psSousCoupe(sous){
  if(!sous)return {r:'',i:''};
  if(typeof sous==='object')return {r:sous.r||'',i:sous.i||''};
  var s=String(sous), brut=s.replace(/<[^>]+>/g,'');
  if(brut.length<=PS_SOUS_MAX)return {r:s,i:''};
  var k=s.indexOf(' · ');
  if(k>0&&k<=44&&/\d/.test(s.slice(0,k))&&!/</.test(s.slice(0,k))){var reste=s.slice(k+3);return {r:s.slice(0,k),i:reste.charAt(0).toUpperCase()+reste.slice(1)}}
  return {r:'',i:s};
}
function psCle(t){return String(t).replace(/<[^>]+>/g,'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40)||'sec'}
function psSec(t,sous,corps,cls,act){
  var S=psSousCoupe(sous), k=psCle(t);
  var info=S.i?'<button type="button" class="ps-info" aria-expanded="false" aria-controls="ps-i-'+k+'" data-k="'+k+'" aria-label="'+esc('Comment ça marche : '+String(t).replace(/<[^>]+>/g,''))+'" onclick="psInfo(this)">'+psI('info')+'</button>':'';
  return '<section class="ps-sec'+(cls?' '+cls:'')+'"><header class="ps-sec-h"><h3>'+t+info+'</h3>'+(S.r?'<p>'+S.r+'</p>':'')+(act||'')+'</header>'
    +(S.i?'<p class="ps-info-p" id="ps-i-'+k+'" hidden>'+S.i+'</p>':'')+corps+'</section>';
}
function psInfo(b){
  var k=b.getAttribute('data-k'), p=document.getElementById('ps-i-'+k);if(!p)return;
  PSU.info=PSU.info||{};var on=b.getAttribute('aria-expanded')!=='true';PSU.info[k]=on;
  b.setAttribute('aria-expanded',String(on));p.hidden=!on;
  if(on&&!psCalmeU()){p.classList.remove('vient');void p.offsetWidth;p.classList.add('vient')}
}
// Après chaque dessin : ce qui était déplié le reste.
function psInfoAppliquer(){
  if(!PSU.info)return;
  document.querySelectorAll('#ps .ps-info').forEach(function(b){var k=b.getAttribute('data-k');if(!PSU.info[k])return;var p=document.getElementById('ps-i-'+k);if(p){p.hidden=false;b.setAttribute('aria-expanded','true')}});
}

/* ── Saison : la piste ── */
function psSaisonHTML(C){
  var cols='';
  for(var n=1;n<=PS_NMAX;n++)cols+=psColHTML(C,n);
  var p=Math.max(0,Math.min(1,(C.N.n-1+C.N.p)/(PS_NMAX-1)));
  var piste='<div class="ps-pw">'
    +'<div class="ps-pl" aria-hidden="true"><span class="ps-pl-v a">'+psI('piste')+'<b>Voie du trader</b><em>Chaque niveau</em></span>'
      +'<span class="ps-pl-v b">'+psI('fil')+'<b>Voie d’Ariane</b><em>'+psPl(C.fils,'fil')+' d’Ariane</em></span></div>'
    +'<div class="ps-pv"><button type="button" class="ps-b ps-rond ps-pg" aria-label="Niveaux précédents" onclick="psPisteDefiler(-1)">'+psI('gauche')+'</button>'
      +'<div class="ps-piste" id="ps-piste" role="list" tabindex="0" aria-label="La piste de la saison, du niveau 1 au niveau 100" onscroll="psPisteBords(this)" onkeydown="psPisteTouche(event)" style="--p:'+p.toFixed(4)+'">'
        +'<span class="ps-rail" aria-hidden="true"><i></i></span>'+cols+'</div>'
      +'<button type="button" class="ps-b ps-rond ps-pd" aria-label="Niveaux suivants" onclick="psPisteDefiler(1)">'+psI('droite')+'</button></div>'
    +'<div class="ps-p-bas"><button type="button" class="ps-lien" onclick="psPisteCaler(true,true)">'+psI('piste')+'Revenir à mon niveau</button>'
      +'<span class="ps-p-note">'+psI('fil')+'La voie d’Ariane demande des bilans de Discipline dans la saison : '+psFilRequis(10)+' pour le niveau 10, '+psFilRequis(50)+' pour le 50.</span></div>'
  +'</div>';
  var D=psDefis(), jf=D?D.jour.filter(function(e){return e.pris||e.fait}).length:0;
  // la piste d'abord (la saison, c'est elle), puis ce qui se fait aujourd'hui : la récolte, puis l'Oracle, l'histoire et le boss
  return psSec('La piste de la saison',{r:C.N.max?'Niveau maximal':'Niveau '+C.N.n+' · le '+(C.N.n+1)+' dans '+psNb(C.N.reste)+' α',
      i:'Monte de niveau avec ton alpha : chaque niveau a sa récompense, et la voie d’Ariane la sienne.'},piste,'ps-sec-piste')
    +psSec('Ta récolte d’alpha',{r:D?jf+' sur '+D.jour.length+' faites aujourd’hui':'',i:'Les tâches du jour et tes premiers pas : tout ce que tu fais ici compte dans ta saison. '+PS_RK_NOTE},psRecolteHTML(C),'ps-sec-rk')
    +psHubHTML(C)
    +psSec('Les grandes récompenses','Seulement sur la piste de la saison '+esc(C.S.nom)+'.',psGrandesHTML(C),'ps-sec-gr')
    +psSec('D’où vient ton alpha','Ton vrai alpha, c’est ta discipline. Le tableau des tâches compte aussi ton trading et tes payouts, sur tes comptes réels : jamais un montant, jamais la démo.',psSourcesHTML(),'ps-sec-src');
}
/* « Aujourd'hui dans le Minotor Pass » (7 novembre 2026) : l'Oracle de Delphes du jour, « Ce jour dans l'histoire des marchés », le boss
   de la semaine, puis le chapitre de la saison — de quoi revenir chaque jour. */
function psHubHTML(C){
  var t=[];
  try{if(typeof porTuileHTML==='function')t.push(porTuileHTML())}catch(e){console.error('oracle :',e)}
  try{if(typeof pcdCeJour==='function'){var H=pcdCeJour();if(H)t.push('<div class="ps-hub-t ps-hub-hj">'+pcdCeJourHTML(H,C.P,true)+'</div>')}}catch(e){console.error('ce jour :',e)}
  try{if(typeof pqtTuileHTML==='function')t.push(pqtTuileHTML(C))}catch(e){console.error('boss :',e)}
  if(!t.length)return '';
  return psSec('Aujourd’hui dans le Minotor Pass','L’Oracle de Delphes, l’histoire des marchés de ce jour et le monstre de la semaine.',
    '<div class="ps-hub">'+t.join('')+'</div>'+(typeof pqtChapitreHTML==='function'?pqtChapitreHTML(C):''),'ps-sec-hub');
}
/* Une colonne de la piste en grand : la voie du trader en haut, l'épine au milieu (le nœud du niveau, à la couleur de la ligue du
   niveau une fois passé ; sous chaque niveau à venir, l'alpha de la saison qu'il demande), la voie d'Ariane en bas. */
function psColHTML(C,n){
  var etat=n<C.N.n?'passe':n===C.N.n?'ici':'loin', s=psSeuil(n);
  var seuil=n>C.N.n?'<em class="ps-nd-s" aria-hidden="true">'+psNb(s)+' α</em><span class="cm-sr">'+psNb(s)+' alpha de la saison pour le niveau '+n+'</span>':'';
  return '<div class="ps-col '+etat+' l-'+psLigue(n).id+'" role="listitem" data-n="'+n+'" aria-label="Niveau '+n+'">'
    +psCaseHTML(C,n,'a')
    // ton niveau : son nœud est un anneau d'Activité (l'alpha vers le niveau suivant, à la couleur de la ligue) qui se trace à l'arrivée
    +'<span class="ps-ep"><span class="ps-nd" aria-hidden="true"'+(etat==='ici'?' style="--p:'+(C.N.max?1:C.N.p).toFixed(3)+'"':'')+'>'+(n<C.N.n?psI('coche'):'<b>'+n+'</b>')+'</span>'+seuil+'</span>'
    +psCaseHTML(C,n,'b')+'</div>';
}
// Le visuel d'un coffre (la piste, les coffres, les récompenses, les messages, le Grand Livre) : son portrait en 3D (pass-3d.js,
// fait une fois par visite quand l'onglet Coffres s'ouvre), sinon le dessin d'avant. La pièce des Mint’or de même (psDeltaVisuel).
function psCoffreVisuel(t,taille){
  var u=typeof ps3PortraitUrl==='function'&&PS_COFFRES[t]?ps3PortraitUrl(t):'';
  if(u)return '<img class="ps-co ps-co-'+t+' ps-co-3d'+(taille?' t-'+taille:'')+'" src="'+u+'" alt="" aria-hidden="true" draggable="false">';
  return psCoffreSVG(t,taille);
}
function psDeltaVisuel(){
  var u=typeof ps3PortraitUrl==='function'?ps3PortraitUrl('delta'):'';
  return u?'<img class="ps-dr-3d" src="'+u+'" alt="" aria-hidden="true" draggable="false">':psI('drachme');
}
function psCaseHTML(C,n,v){
  var R=psRecompense(n,v), e=psCase(C,n,v), o=R.o?psObjet(R.o):null;
  var ap=o?psApercuHTML(R.o,'m'):R.co?psCoffreVisuel(R.co,'m'):'<span class="ps-ap-dr">'+psDeltaVisuel()+'</span>';
  var lib=o?o.nom:R.co?PS_COFFRES[R.co].nom:psNb(R.dr)+' Mint’or';
  var genre=o?(PS_TYPE_NOM[o.t]||''):R.co?'Coffre':'Mint’or';
  var sous=o?'<span class="ps-cr"><i class="ps-rd" style="--c:'+PS_RARE[o.r].c+'"></i>'+PS_RARE[o.r].nom+'</span>':'';
  var pied=e==='fait'?'<span class="ps-cs fait">'+psI('coche')+'Réclamé</span>'
    :e==='pret'?'<button type="button" class="ps-b ps-recl" onclick="psReclamerClic('+n+',\''+v+'\',this)">Réclamer</button>'
    :e==='ariane'?'<span class="ps-cs ar" data-tip="'+esc('La voie d’Ariane demande '+psFilRequis(n)+' bilans de Discipline dans la saison ; tu en as '+C.fils)+'">'+psI('fil')+C.fils+' / '+psFilRequis(n)+'</span>'
    :'<span class="ps-cs vr">'+psI('verrou')+'Niveau '+n+'</span>';
  return '<div class="ps-rc '+v+' e-'+e+(o?' r-'+o.r:R.co?' k-co':' k-dr')+'" data-k="c:'+v+':'+n+'" data-f="'+(e==='fait'?1:0)+'" aria-label="'+esc((v==='b'?'Voie d’Ariane':'Voie du trader')+', niveau '+n+' : '+lib+' — '+{fait:'réclamé',pret:'à réclamer',ariane:'il manque des bilans de Discipline',verrou:'pas encore atteint'}[e])+'">'
    +'<span class="ps-rc-ap">'+ap+'</span><span class="ps-rc-k">'+esc(genre)+'</span><span class="ps-rc-l">'+esc(lib)+'</span>'+sous+pied+'</div>';
}
/* ── Ta récolte d'alpha (l'« Aura Farm » de Lucid) : les trois défis du jour, puis deux premiers pas qui restent ; chacun se
   réclame ici ou mène là où il se fait. ── */
function psRecolteHTML(C){
  var D=psDefis();if(!D)return '';
  var L=D.jour.map(function(e){return {e:e,q:'jour'}});
  var pp=D.pp.filter(function(e){return !e.pris});
  pp.sort(function(a,b){return (b.fait?1:0)-(a.fait?1:0)});
  var rows=L.map(function(z){return psTacheHTML(z.e,'jour',false,D)}).join('')+psMoissonHTML(D.jour,D.jourToutPris,PS_DEF_R.jourTout,'La moisson du jour')
    +pp.slice(0,2).map(function(e){return psTacheHTML(e,'pp',false,D)}).join('');
  // l'explication passe derrière le ⓘ de la plaque (psSaisonHTML) : ici, les tâches et le lien
  return '<ul class="ps-rk-l">'+rows+'</ul>'
    +'<div class="ps-rk-pied"><button type="button" class="ps-lien" onclick="psOnglet(\'defis\')">Tout le tableau des tâches'+psI('droite')+'</button></div>';
}
var PS_RK_NOTE='Elles se cochent toutes seules : ce que Minotor lit dans tes données compte quand tu ouvres l’app, tes gestes dans la Communauté tout de suite. Comptes réels seulement, jamais un montant.';
/* Une tâche du tableau (une ligne de la récolte d'alpha, ou d'une colonne du tableau) : le rond coché tout seul, le titre (barré une
   fois faite), ce qui en est (« Fait · ajouté à ton alpha », « 2 / 10 »…), l'alpha qu'elle donne à droite, et le geste qui reste —
   « Réclamer » si elle n'a pas encore été cochée (le secours), « Y aller » si elle reste à faire. */
function psTacheHTML(e,quand,court,D){
  var x=e.x, pp=quand==='pp', classique=quand==='mois'&&D&&D.mois&&e.x===D.mois.x;
  var R=pp?{dr:x.dr}:classique?PS_DEF_R.mois:psDefR(x,quand==='mois'?'moisL':quand);
  var etat=e.pris?(pp?'Fait · tes Mint’or sont arrivés':'Fait · ajouté à ton alpha'):e.fait?'Fait · à réclamer':e.manque?'Une règle enfreinte cette semaine : la tâche revient lundi':e.attente?'Pas encore':(x.q>1?psNb(e.v)+' / '+psNb(e.q):'À faire');
  var cle=classique?'':x.id;
  var act=e.pris?'':e.fait?'<button type="button" class="ps-b ps-recl" onclick="psRkClic(\''+quand+'\',\''+cle+'\')" aria-label="'+esc('Réclamer : '+x.t)+'">Réclamer</button>'
    :x.aller?'<button type="button" class="ps-lien'+(court?' ps-rk-va':'')+'" onclick="psAller(\''+x.aller+'\')" aria-label="'+esc('Y aller : '+x.t)+'">'+(court?'':'Y aller')+psI('droite')+'</button>':'';
  var g=pp?psDr(x.dr,'p'):(court?'<span class="ps-gl" data-tip="'+esc(psNb(R.g||0)+' alpha'+(R.dr?' et '+psNb(R.dr)+' Mint’or':'')+(R.co?' · '+PS_COFFRES[R.co].nom:''))+'"><b>+'+psNb(R.g||0)+'</b> α</span>':psRecHTML(R));
  var bar=!e.fait&&!e.pris&&x.q>1&&!e.manque?'<span class="ps-pg" aria-hidden="true"><i style="--p:'+Math.min(1,e.v/e.q).toFixed(3)+'"></i></span>':'';
  // data-k / data-f : la tâche et si elle est faite — ce qui vient de se cocher s'anime au dessin suivant (psVuAnimer)
  return '<li class="ps-rk'+(e.fait?' fait':'')+(e.pris?' pris':'')+(court?' ptk-r':'')+'" data-k="t:'+quand+':'+(cle||'mois')+'" data-f="'+(e.pris?2:e.fait?1:0)+'"><span class="ps-rk-o" aria-hidden="true">'+(e.fait||e.pris?psI('coche'):'')+'</span>'
    +'<span class="ps-rk-t"><b><span class="ps-rk-x">'+esc(x.t)+'</span></b><em>'+esc(etat)+'</em>'+bar+'</span>'
    +'<span class="ps-rk-r">'+g+'</span>'+act+'</li>';
}
// La moisson d'une colonne (toutes ses tâches faites) : son coffre, son alpha, sa carte du Codex.
function psMoissonHTML(L,pris,R,lib,court){
  var n=L.filter(function(e){return e.pris}).length, tout=n===L.length;
  var rec=(R.co?'<span class="ps-rch">'+psCoffreVisuel(R.co,'xs')+esc(PS_COFFRES[R.co].nom)+'</span>':'')+(R.g?psGl(R.g):'')+(R.cx?'<span class="ps-rch">'+psI('collection')+'Une carte '+esc(PS_RARE[PCD_RK[R.cx]].nom)+'</span>':'');
  return '<li class="ps-rk ps-mois'+(tout?' fait':'')+(pris?' pris':'')+(court?' ptk-r':'')+'" data-k="m:'+psCle(lib)+'" data-f="'+(pris?2:tout?1:0)+'"><span class="ps-rk-o" aria-hidden="true">'+(pris||tout?psI('coche'):'')+'</span>'
    +'<span class="ps-rk-t"><b><span class="ps-rk-x">'+esc(lib)+'</span></b><em>'+(pris?'Reçue · toutes les tâches faites':n+' sur '+L.length+' tâches · toutes faites, la moisson est à toi')+'</em></span>'
    +'<span class="ps-rk-r">'+rec+'</span></li>';
}
function psGrandesHTML(C){
  var L=[];
  Object.keys(PS_PISTE_A).forEach(function(n){if(PS_PISTE_A[n].o)L.push({n:+n,v:'a',o:PS_PISTE_A[n].o})});
  Object.keys(PS_PISTE_B).forEach(function(n){if(PS_PISTE_B[n].o)L.push({n:+n,v:'b',o:PS_PISTE_B[n].o})});
  L.sort(function(a,b){return PS_RARE[psObjet(b.o).r].rang-PS_RARE[psObjet(a.o).r].rang||a.n-b.n});
  return '<div class="ps-gr">'+L.slice(0,8).map(function(x){
    var o=psObjet(x.o), e=psCase(C,x.n,x.v), a=C.P.inv[x.o];
    return '<button type="button" class="ps-grc r-'+o.r+(a?' a':'')+'" onclick="psPisteAller('+x.n+')" aria-label="'+esc(o.nom+', '+PS_RARE[o.r].nom+', niveau '+x.n+(x.v==='b'?' de la voie d’Ariane':'')+(a?' : à toi':''))+'">'
      +'<span class="ps-grc-ap">'+(o.t==='titre'||o.t==='citation'?'<span class="ps-ap-sym'+(o.t==='citation'?' ps-ap-q':'')+'" style="--c:'+PS_RARE[o.r].c+'" aria-hidden="true">'+(o.t==='citation'?'“':psI('trophee'))+'</span>':psApercuHTML(x.o,'m'))+'</span>'
      +'<span class="ps-grc-t"><span class="ps-cr"><i class="ps-rd" style="--c:'+PS_RARE[o.r].c+'"></i>'+PS_RARE[o.r].nom+' · '+PS_TYPE_NOM[o.t]+'</span><b>'+esc(o.nom)+'</b>'
        +'<em>'+(a?psI('coche')+'À toi':e==='pret'?'À réclamer':(x.v==='b'?'Voie d’Ariane · ':'')+'Niveau '+x.n)+'</em></span></button>';
  }).join('')+'</div>';
}
function psSourcesHTML(){
  return '<ul class="ps-src">'+Object.keys(PS_SRC).filter(function(k){return k!=='b'&&k!=='tk'&&(k!=='sv'||(typeof psSynchro==='function'&&psSynchro()))}).map(function(k){var S=PS_SRC[k];
    return '<li><span class="ps-tu">'+psI(S.ic)+'</span><span class="ps-src-l">'+esc(S.l)+'</span><span class="ps-src-v"><b>+'+S.g+'</b>'+(S.max<1e8&&S.max>S.g?'<em>jusqu’à '+S.max+' par jour</em>':'')+'</span></li>'}).join('')+'</ul>';
}
function psPisteCaler(neuf,doux){
  var el=document.getElementById('ps-piste');if(!el)return;
  if(!neuf&&PSU.pisteX!=null){el.scrollLeft=PSU.pisteX;psPisteBords(el);return}
  var C=psCalc(), c=el.querySelector('.ps-col[data-n="'+C.N.n+'"]');if(!c)return;
  var x=Math.max(0,c.offsetLeft-el.clientWidth*.3);
  if(doux&&!psCalmeU())el.scrollTo({left:x,behavior:'smooth'});else el.scrollLeft=x;
  psPisteBords(el);
}
function psPisteBords(el){PSU.pisteX=el.scrollLeft;el.classList.toggle('a-g',el.scrollLeft>4);el.classList.toggle('a-d',el.scrollLeft<el.scrollWidth-el.clientWidth-4)}
function psPisteDefiler(s){var el=document.getElementById('ps-piste');if(el)el.scrollBy({left:s*el.clientWidth*.8,behavior:psCalmeU()?'auto':'smooth'})}
function psPisteAller(n){
  PSU.onglet='saison';psOnglet('saison');
  var el=document.getElementById('ps-piste'), c=el&&el.querySelector('.ps-col[data-n="'+n+'"]');if(!c)return;
  el.scrollTo({left:Math.max(0,c.offsetLeft-el.clientWidth*.4),behavior:psCalmeU()?'auto':'smooth'});
  c.classList.remove('vise');void c.offsetWidth;c.classList.add('vise');
  el.scrollIntoView({block:'nearest',behavior:psCalmeU()?'auto':'smooth'});
}
function psPisteTouche(e){
  var el=document.getElementById('ps-piste');
  // Début et Fin : la piste entière d'un geste (la piste elle-même a le focus : elle défile au clavier).
  if((e.key==='Home'||e.key==='End')&&el&&e.target===el){e.preventDefault();el.scrollTo({left:e.key==='Home'?0:el.scrollWidth,behavior:psCalmeU()?'auto':'smooth'});return}
  if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;
  var L=[].slice.call(document.querySelectorAll('#ps-piste button.ps-recl'));
  if(!L.length){psPisteDefiler(e.key==='ArrowRight'?1:-1);e.preventDefault();return}
  var i=L.indexOf(document.activeElement), j=i<0?0:i+(e.key==='ArrowRight'?1:-1);
  if(j>=0&&j<L.length){e.preventDefault();L[j].focus();L[j].scrollIntoView({block:'nearest',inline:'center',behavior:psCalmeU()?'auto':'smooth'})}
}

/* ── Défis ── */
function psDefisHTML(C){
  var D=psDefis();if(!D)return '';
  var row=function(e,quand){
    var x=e.x, R=quand==='sem'?PS_DEF_R.sem:quand==='mois'?PS_DEF_R.mois:PS_DEF_R.jour;
    var act=e.pris?'<span class="ps-cs fait">'+psI('coche')+'Réclamé</span>'
      :e.fait?'<button type="button" class="ps-b ps-recl" onclick="psDefiClic(\''+quand+'\',\''+x.id+'\',this)">Réclamer</button>'
      :'<button type="button" class="ps-lien" onclick="psAller(\''+x.aller+'\')">Y aller'+psI('droite')+'</button>';
    return '<li class="ps-df'+(e.fait?' fait':'')+(e.pris?' pris':'')+'"><span class="ps-tu">'+psI(x.ic)+'</span>'
      +'<span class="ps-df-t"><b>'+esc(x.t)+'</b><span class="ps-df-p"><span class="ps-pg'+(e.fait?' ok':'')+'"><i style="--p:'+(e.v/e.q).toFixed(3)+'"></i></span><em>'+e.v+' / '+e.q+'</em></span></span>'
      +'<span class="ps-df-r">'+psRecHTML(R)+'</span>'+act+'</li>';
  };
  var bonus=function(tout,pris,co,txt){return '<li class="ps-df bonus'+(tout?' fait':'')+'"><span class="ps-tu">'+psCoffreVisuel(co,'xs')+'</span><span class="ps-df-t"><b>'+txt+'</b><em>'+esc(PS_COFFRES[co].nom)+' en plus</em></span><span class="ps-df-r"></span>'
    +(pris?'<span class="ps-cs fait">'+psI('coche')+'Reçu</span>':tout?'<span class="ps-cs fait">'+psI('coche')+'Avec le dernier</span>':'<span class="ps-cs vr">'+psI('verrou')+'Les trois</span>')+'</li>'};
  var M=D.mois, part=psDefiMoisParticipants(M);
  var mois='<div class="ps-mo'+(M.fait?' fait':'')+'"><span class="ps-mo-an">'+(typeof apAnneau==='function'?apAnneau(M.v/M.q,{t:M.fait?'pos':'neu',ep:9,w:112,c:'<b class="ps-an-n">'+M.v+'<em>/'+M.q+'</em></b>',lib:M.v+' sur '+M.q}):'<b class="ps-an-n">'+M.v+'<em>/'+M.q+'</em></b>')+'</span>'
    +'<span class="ps-mo-t"><span class="ps-sur">'+psI('flamme')+'Le défi '+esc(psMoisNom(C.mois.k))+'</span><b>'+esc(M.x.t)+'</b><em>'+esc(M.x.d)+'</em>'
      +'<span class="ps-mo-r">'+psRecHTML(PS_DEF_R.mois)+'</span>'
      +(part?'<span class="ps-mo-pa">'+psI('abonne')+esc(part)+'</span>':'')+'</span>'
    +'<span class="ps-mo-a">'+(M.pris?'<span class="ps-cs fait">'+psI('coche')+'Réclamé</span>':M.fait?'<button type="button" class="ps-b ps-recl" onclick="psDefiClic(\'mois\',\'\',this)">Réclamer</button>'
      :'<button type="button" class="ps-lien" onclick="psAller(\''+M.x.aller+'\')">Y aller'+psI('droite')+'</button>')+'</span></div>';
  var ppFaits=D.pp.filter(function(e){return e.pris}).length, ppTout=ppFaits===D.pp.length;
  var pp=D.pp.map(function(e){var x=e.x;
    return '<li class="ps-df'+(e.fait?' fait':'')+(e.pris?' pris':'')+'" data-k="pp:'+x.id+'" data-f="'+(e.pris?1:0)+'"><span class="ps-tu">'+psI(x.ic)+'</span><span class="ps-df-t"><b>'+esc(x.t)+'</b></span><span class="ps-df-r">'+psDr(x.dr,'p')+'</span>'
      +(e.pris?'<span class="ps-cs fait">'+psI('coche')+'Réclamé</span>':e.fait?'<button type="button" class="ps-b ps-recl" onclick="psDefiClic(\'pp\',\''+x.id+'\',this)">Réclamer</button>'
        :'<button type="button" class="ps-lien" onclick="psAller(\''+x.aller+'\')">Y aller'+psI('droite')+'</button>')+'</li>'}).join('');
  var Smois=new Date(D.finMois+'T12:00:00').toLocaleDateString('fr-FR',{day:'numeric',month:'long'}).replace(/^1 /,'1er ');
  var col=function(id,nom,quand,L,tout,R,lib,fin,clef){
    return '<section class="ptk-col" aria-labelledby="ptk-'+id+'"><header><h4 id="ptk-'+id+'">'+nom+'</h4><p>'+quand+'</p></header>'
      +'<ul class="ps-rk-l">'+L.map(function(e){return psTacheHTML(e,clef,true,D)}).join('')+psMoissonHTML(L,tout,R,lib,true)+'</ul></section>';
  };
  var tab='<div class="ptk-g">'
    +col('j','Aujourd’hui','Remise à zéro à minuit, heure de Paris · <time data-ps-fin="'+D.finJour+'">'+psRebours(D.finJour)+'</time>',D.jour,D.jourToutPris,PS_DEF_R.jourTout,'La moisson du jour','','jour')
    +col('s','Cette semaine','Remise à zéro lundi à minuit, heure de Paris',D.sem,D.semToutPris,PS_DEF_R.semTout,'La moisson de la semaine','','sem')
    +col('m','Ce mois','Remise à zéro le '+esc(Smois)+' à minuit',[D.mois].concat(D.moisL),D.moisToutPris,PS_DEF_R.moisTout,'La moisson du mois','','mois')
    +col('a','Cette saison','Jusqu’au '+esc(psDateCourte(C.S.a))+' · '+esc(C.S.nom),D.sai,D.saiToutPris,PS_DEF_R.saiTout,'La moisson de la saison','','sai')
  +'</div>';
  var jf=D.jour.filter(function(e){return e.pris||e.fait}).length;
  return psSec('Le tableau des tâches',{r:'Aujourd’hui : '+jf+' sur '+D.jour.length,i:'Les mêmes pour toute la Communauté. Elles se cochent toutes seules quand c’est fait : l’alpha arrive aussitôt. Ton trading compte sur tes comptes réels, jamais la démo, et jamais un montant ne s’affiche.'},tab,'ps-sec-tk')
    +psSec('Le défi du mois','Comme un défi du mois sur Strava : toute la Communauté y est inscrite.',mois,'ps-sec-mo',
      '<span class="ps-fin">'+psI('temps')+'<time data-ps-fin="'+D.finMois+'">'+psRebours(D.finMois)+'</time></span>')
    +psTravauxHTML(C)
    +psSec('Premiers pas',ppTout?'Tous faits. Bienvenue dans la Communauté.':ppFaits+' sur '+D.pp.length+' faits.',
      '<ul class="ps-dfl ps-pp'+(ppTout&&!PSU.ppOuv?' plie':'')+'">'+pp+'</ul>'+(ppTout?'<button type="button" class="ps-lien" aria-expanded="'+!!PSU.ppOuv+'" onclick="PSU.ppOuv=!PSU.ppOuv;psOnglet(\'defis\')">'+(PSU.ppOuv?'Replier':'Les revoir')+'</button>':''),'ps-sec-df');
}
/* Les travaux de la saison : douze, comme Héraclès, comptés sur toute la saison, puis le treizième (les douze faits) et son
   titre Primordial. Une ligne : le symbole, le travail et ce qu'il demande, où il en est, ce qu'il donne, le geste. */
function psTravauxHTML(C){
  var L=psTravauxDe(C);if(!L)return '';
  var S=C.S, douze=L.filter(function(e){return !e.treize}), faits=douze.filter(function(e){return e.fait}).length;
  var ligne=function(e){
    var x=e.x, R=x.r, t13=!!e.treize;
    // le marché des traders fermé : « Le marchand d'Hermès » attend son ouverture (aucun « Y aller » vers une page fermée)
    var act=e.pris?'<span class="ps-cs fait">'+psI('coche')+'Réclamé</span>'
      :e.fait?'<button type="button" class="ps-b ps-recl" onclick="psTravailClic(\''+x.id+'\')" aria-label="'+esc('Réclamer : '+x.t)+'">Réclamer</button>'
      :e.attend?'<span class="ps-cs ps-trv-att">'+psI('temps')+'Le marché ouvre bientôt</span>'
      :x.aller?'<button type="button" class="ps-lien" onclick="psAller(\''+x.aller+'\')" aria-label="'+esc('Y aller : '+x.t)+'">Y aller'+psI('droite')+'</button>':'';
    return '<li class="ps-df ps-trv'+(e.fait?' fait':'')+(e.pris?' pris':'')+(e.attend?' attend':'')+(t13?' t13':'')+'" data-tr="'+x.id+'" data-k="tr:'+x.id+'" data-f="'+(e.pris?1:0)+'">'
      +'<span class="ps-tu'+(t13?' g':'')+'">'+psI(x.ic)+'</span>'
      +'<span class="ps-df-t"><b>'+esc(x.t)+'</b><em>'+esc(e.d||x.d)+'</em>'
        +'<span class="ps-df-p"><span class="ps-pg'+(e.fait?' ok':'')+'" role="img" aria-label="'+esc(psNb(e.v)+' sur '+psNb(e.q))+'"><i style="--p:'+Math.min(1,e.v/e.q).toFixed(3)+'"></i></span><em aria-hidden="true">'+psNb(e.v)+' / '+psNb(e.q)+'</em></span></span>'
      +'<span class="ps-df-r">'+psRecHTML(R)+'</span>'+act+'</li>';
  };
  var sous='Douze travaux, comme Héraclès : ils comptent sur toute la saison '+esc(S.nom)+'.';
  return psSec('Les travaux de la saison',sous,
    '<ol class="ps-dfl ps-trl">'+douze.map(ligne).join('')+'</ol>'
    +'<ol class="ps-dfl ps-trl ps-tr13" aria-label="Le treizième travail">'+ligne(L[L.length-1])+'</ol>',
    'ps-sec-df ps-sec-tr',
    '<span class="ps-fin">'+psI('trophee')+'<span>'+faits+' sur '+douze.length+' · jusqu’au '+esc(psDateCourte(S.a))+'</span></span>');
}
function psTravailClic(id){
  var r=psTravailReclamer(id);if(!r)return;
  var x=PS_TRAVAUX.concat([PS_TRAVAIL_13]).find(function(z){return z.id===id});
  psToast({t:'Travail de la saison : '+(x?x.t:''),b:esc(psResultatTxt(r)),ap:psI(x?x.ic:'trophee')});
  psFocusSuivant();
}
function psMoisNom(mk){var x=new Date(mk+'-01T12:00:00');var m=x.toLocaleDateString('fr-FR',{month:'long'});return (/^[aeiouyéèêàâôîœ]/i.test(m)?'d’':'de ')+m}
// Ceux qui y participent (leur profil public le dit) et ceux qui l'ont fini.
function psDefiMoisParticipants(M){
  var L=(typeof soc!=='undefined'&&soc.public)||[];if(!L.length)return '';
  var mk=psAuj().slice(0,7), n=0, f=0, moi=sfMoi();
  L.forEach(function(u){if(!u||u.prive||u.uid===moi||!u.pass||!u.pass.dm||u.pass.dm.k!==mk)return;var v=Number(u.pass.dm.v)||0;if(v>0){n++;if(v>=(Number(u.pass.dm.q)||M.q))f++}});
  if(M.v>0){n++;if(M.fait)f++}
  return n?psPl(n,'trader')+' en route'+(f?' · '+f+' l’'+(f>1?'ont':'a')+' déjà fini':''):'';
}

/* ── Coffres ── */
/* Le dessin d'un coffre (sans WebGL, et avant que les portraits 3D soient faits ; 8 novembre 2026 : les mêmes objets que la 3D) : vu de
   face, son dessus et son flanc droit — la malle d'Hermès (la toile monogrammée, le cuir noir, le bronze), le Trésor de Ploutos (le
   temple de marbre et d'argent, sa frise de bougies, la corne d'abondance du fronton ; 9 novembre 2026), la mallette de Midas (la laque noire, la moitié d'or, la main), la
   caisse blindée du Minotaure (le titane, le labyrinthe de lumière, l'écusson, les cornes). Le corps (.ps-co-c) et le couvercle
   (.ps-co-l, que l'ouverture sans 3D soulève) ; des formes simples, nettes de 28 à 180 px. */
function psCoffreSVG(t,taille){
  var k=t+'-'+(taille||'m'), id=function(n){return 'psg-'+n+'-'+k}, u=function(n){return 'url(#'+id(n)+')'};
  var lg=function(n,s,v){return '<linearGradient id="'+id(n)+'" x1="0" y1="0" x2="'+(v?0:1)+'" y2="1">'+s.map(function(q){return '<stop offset="'+q[0]+'" stop-color="'+q[1]+'"/>'}).join('')+'</linearGradient>'};
  var or=[[0,'#FFE7A6'],[.45,'#D9A646'],[1,'#8A6017']], d='', c='', l='';
  if(t==='argent'){
    // le Trésor de Ploutos (9 novembre 2026) : le socle de marbre (le premier degré noir et son bandeau des cotes), quatre colonnes
    // d'argent, la cella de marbre noir et sa porte d'argent, l'architrave et la frise niellée de bougies ; le toit d'argent et son fronton
    // (le couvercle), la corne d'abondance et les pièces de Mint'or dans le tympan noir, l'acrotère
    d=lg('m',[[0,'#F6F4F0'],[1,'#D3D1CC']],1)+lg('n',[[0,'#2A2A2F'],[1,'#08080A']],1)+lg('o',or)
      +lg('a',[[0,'#7E848C'],[.28,'#F4F6F8'],[.52,'#B9BEC6'],[.78,'#E9ECEF'],[1,'#7A8088']])+lg('r',[[0,'#EEF0F3'],[1,'#9EA4AC']],1);
    var col=function(x,y,h){return '<rect x="'+x+'" y="'+y+'" width="7" height="'+h+'" fill="'+u('a')+'"/><path d="M'+(x+2.3)+' '+y+'v'+h+'M'+(x+4.7)+' '+y+'v'+h+'" stroke="#6E747C" stroke-width=".5"/>'
      +'<rect x="'+(x-1.6)+'" y="'+(y-2.2)+'" width="10.2" height="2.4" rx=".6" fill="#E9ECEF"/><circle cx="'+(x-.8)+'" cy="'+(y-.6)+'" r="1.3" fill="#C3C8CF" stroke="#5E646C" stroke-width=".45"/><circle cx="'+(x+7.8)+'" cy="'+(y-.6)+'" r="1.3" fill="#C3C8CF" stroke="#5E646C" stroke-width=".45"/>'
      +'<rect x="'+(x-1)+'" y="'+(y+h-1.2)+'" width="9" height="1.6" rx=".5" fill="#D6DAE0"/>'};
    var fr='';for(var i=0;i<9;i++){var fx=15+i*9.6;fr+='<path d="M'+fx+' 41.6v3.6M'+(fx+.9)+' 41.6v3.6" stroke="#1B1D21" stroke-width=".55"/><rect x="'+(fx+2.6)+'" y="43.4" width="1.3" height="1.4" fill="none" stroke="#1B1D21" stroke-width=".45"/><rect x="'+(fx+4.7)+'" y="42.6" width="1.3" height="1.4" fill="#1B1D21"/><rect x="'+(fx+6.8)+'" y="41.9" width="1.3" height="1.6" fill="none" stroke="#1B1D21" stroke-width=".45"/>'}
    c='<path d="M104 86 L114 78 V85 L104 93Z" fill="#0B0B0D"/><rect x="6" y="86" width="98" height="7" fill="'+u('n')+'"/>'
      +'<path d="M9 89.5H101" stroke="#C9CDD3" stroke-width=".8" stroke-dasharray="4 1.4 1.4 1.4"/><path d="M6 86.2H104 L114 78.2" fill="none" stroke="#E9ECEF" stroke-width=".7"/>'
      +'<path d="M101 82 L110.5 74.4 V78.4 L101 86Z" fill="#B9B7B2"/><rect x="9" y="82" width="92" height="4" fill="'+u('m')+'"/>'
      +'<path d="M98 78 L107 70.8 V74.8 L98 82Z" fill="#AFADA8"/><path d="M12 78 L21 70.8 H107 L98 78Z" fill="#E4E2DD"/><rect x="12" y="78" width="86" height="4" fill="'+u('m')+'"/>'
      +'<path d="M15.5 76.6 L22 71.6 H104 L97.5 76.6Z" fill="none" stroke="#2B2D31" stroke-width=".5" stroke-dasharray="1.2 .8"/>'
      +col(98.5,47.5,23.5)
      +'<path d="M86.5 48 L93 43 V71 L86.5 76Z" fill="#050506"/><rect x="29.5" y="48" width="57" height="28" fill="'+u('n')+'"/>'
      +'<path d="M36 55 q6 5 3 12 M71 52 q-4 9 4 16 M80 60 q-3 3 -1 8" fill="none" stroke="#8E8F96" stroke-width=".5" opacity=".7"/>'
      +'<rect x="48" y="58" width="20" height="18" fill="#DDE0E5"/><rect x="49.4" y="59.4" width="8" height="16.6" fill="'+u('r')+'"/><rect x="58.6" y="59.4" width="8" height="16.6" fill="'+u('r')+'"/>'
      +'<path d="M50.6 60.8h5.6v6.4h-5.6zM59.8 60.8h5.6v6.4h-5.6zM50.6 68.6h5.6v6.2h-5.6zM59.8 68.6h5.6v6.2h-5.6z" fill="none" stroke="#1B1D21" stroke-width=".5"/>'
      +col(14,54,24)+col(89,54,24)
      +'<path d="M100 40.5 L110 32.5 V43 L100 51Z" fill="#B9B7B2"/><rect x="10" y="46" width="90" height="5" fill="'+u('m')+'"/><rect x="10" y="40.5" width="90" height="5.5" fill="'+u('a')+'"/>'+fr
      +'<path d="M10 46H100" stroke="#E9ECEF" stroke-width=".6"/>';
    l='<path d="M103 36 L113 28 V32.5 L103 40.5Z" fill="#B9B7B2"/><rect x="7" y="36" width="96" height="4.5" fill="'+u('m')+'"/><path d="M7 40.4H103" stroke="#E9ECEF" stroke-width=".6"/>'
      +'<path d="M55 14 L65 6 L113 28 L103 36Z" fill="'+u('r')+'"/>'
      +'<path d="M57 12.4 L105 34.4 M59 10.8 L107 32.8 M61 9.2 L109 31.2 M63 7.6 L111 29.6" stroke="#7E848C" stroke-width=".55"/><path d="M55 14 L65 6" stroke="#F4F6F8" stroke-width="1.3"/>'
      +'<path d="M7 36 L55 14 L103 36Z" fill="'+u('m')+'"/><path d="M16.5 34.6 L55 17.6 L93.5 34.6Z" fill="'+u('n')+'"/>'
      +'<path d="M30.8 31.2 q-2.4 -1.4 .2 -3 q2.2 -.8 3 1.6 q8.6 2.4 19.6 -5.2 l3.6 4.2 q-12.8 8.2 -26.4 2.4z" fill="'+u('a')+'" stroke="#E9ECEF" stroke-width=".35"/>'
      +'<path d="M40 31.2 q-1 -2.4 .6 -4.4 M47 29.4 q-1 -2.6 .8 -4.6" fill="none" stroke="#6E747C" stroke-width=".45"/>'
      +'<ellipse cx="55.4" cy="26.7" rx="1.6" ry="2.9" transform="rotate(-40 55.4 26.7)" fill="#0B0B0D" stroke="'+u('o')+'" stroke-width=".9"/>'
      +[[59,25.6],[62.6,27.2],[66,29],[69.4,30.7],[72.8,32.2],[76.6,33.2],[80.6,33.6],[84.4,33.7],[70.4,33.6],[64.4,32.6],[88,33.8]].map(function(q){return '<circle cx="'+q[0]+'" cy="'+q[1]+'" r="1.45" fill="'+u('o')+'" stroke="#3a2a0c" stroke-width=".35"/>'}).join('')
      +'<path d="M52.6 13.6 c-2.4 -1.6 -2.4 -4.6 -.6 -5.2 c.4 -1.6 2 -2.6 3 -1.4 c1 -1.2 2.6 -.2 3 1.4 c1.8 .6 1.8 3.6 -.6 5.2z" fill="#E9ECEF" stroke="#7E848C" stroke-width=".35"/>';
  }else if(t==='or'){
    d=lg('o',or)+lg('n',[[0,'#34343A'],[.5,'#0E0E10'],[1,'#030304']],1)+'<clipPath id="'+id('c')+'"><rect x="9" y="54" width="90" height="38" rx="9"/></clipPath><clipPath id="'+id('k')+'"><rect x="9" y="40" width="90" height="17" rx="7"/></clipPath>';
    c='<path d="M99 58 L109 50 V84 L99 92Z" fill="#B8862E"/><rect x="9" y="54" width="90" height="38" rx="9" fill="'+u('n')+'"/>'
      +'<path clip-path="url(#'+id('c')+')" d="M54 54 C49 60 57 66 51 72 C46 78 55 84 50 92 H100 V54Z" fill="'+u('o')+'"/>'
      +'<path d="M50 66 q-7 3 -14 1 M51 80 q-9 -1 -15 5 M36 67 q-5 2 -8 -1" fill="none" stroke="#E2B04C" stroke-width="1" stroke-linecap="round"/>'
      +'<g fill="none" stroke-linecap="round"><path d="M44 79v-6 M46.6 78v-8 M49.2 78v-8.6 M51.8 78.6v-7 M53.4 82 l3 -2.6" stroke="#050505" stroke-width="3.6"/><path d="M44 79v-6 M46.6 78v-8 M49.2 78v-8.6 M51.8 78.6v-7 M53.4 82 l3 -2.6" stroke="'+u('o')+'" stroke-width="2"/></g>'
      +'<ellipse cx="48.6" cy="82" rx="5.2" ry="4.6" fill="'+u('o')+'" stroke="#050505" stroke-width=".8"/>'
      +'<rect x="21" y="53" width="7" height="8" rx="1.4" fill="'+u('o')+'"/><rect x="80" y="53" width="7" height="8" rx="1.4" fill="'+u('o')+'"/><rect x="51" y="55" width="6" height="4" rx="1" fill="'+u('o')+'"/>';
    l='<path d="M99 42 L109 34 V50 L99 58Z" fill="#C99A3C"/><path d="M9 42 L19 34 H109 L99 42Z" fill="#17171A"/><path d="M54 42 C52 39 58 37 56 34 H109 L99 42Z" fill="#E6BA5A"/>'
      +'<rect x="9" y="40" width="90" height="17" rx="7" fill="'+u('n')+'"/><path clip-path="url(#'+id('k')+')" d="M53 40 C49 45 56 50 52 57 H100 V40Z" fill="'+u('o')+'"/>'
      +'<path d="M50 45 q-9 1 -16 -2 M34 43 q-4 3 -9 2" fill="none" stroke="#E2B04C" stroke-width="1" stroke-linecap="round"/>'
      +'<path d="M49 38.5 q0 -8 11 -8 q11 0 11 8" fill="none" stroke="'+u('o')+'" stroke-width="2.8" stroke-linecap="round"/>'
      +'<rect x="21.5" y="52" width="6" height="5" rx="1" fill="'+u('o')+'"/><rect x="80.5" y="52" width="6" height="5" rx="1" fill="'+u('o')+'"/>';
  }else if(t==='minotaure'){
    var p='#FF4FB0';
    d=lg('t',[[0,'#4A4C53'],[.5,'#202227'],[1,'#0B0C0E']],1)+lg('o',or)+lg('h',[[0,'#8C8C94'],[.35,'#3A3A40'],[1,'#0E0E10']]);
    c='<path d="M102 58 L112 50 V84 L102 92Z" fill="#17181B"/><path d="M13 54 H96 L102 60 V86 L96 92 H13 L7 86 V60Z" fill="'+u('t')+'"/>'
      +'<rect x="19" y="58" width="71" height="31" rx="2" fill="#0B0C0E"/>'
      +'<path d="M54.5 87 H21 V60 H88 V87 H58.5 M54.5 84 H24 V63 H85 V84 H58.5 M54.5 81 H27 V66 H82 V81 H58.5 M54.5 87 V81 M58.5 87 V81" fill="none" stroke="'+p+'" stroke-width=".9"/>'
      +'<rect x="38" y="68.5" width="33" height="10" rx="1.4" fill="'+u('o')+'"/><rect x="39.6" y="70" width="29.8" height="7" rx="1" fill="#070708"/><rect x="43" y="72.9" width="23" height="1.3" rx=".6" fill="'+p+'"/>'
      +'<path d="M9 61 V85 M100 61 V85" stroke="'+p+'" stroke-width="1.3"/><rect x="11" y="55" width="6" height="6" rx="1" fill="#55575E"/><rect x="92" y="55" width="6" height="6" rx="1" fill="#55575E"/>'
      +'<circle cx="14" cy="58" r="1" fill="#E2B04C"/><circle cx="95" cy="58" r="1" fill="#E2B04C"/>';
    l='<path d="M20 39 C6 34 1 19 11 5 C14 19 22 27 35 31Z" fill="'+u('h')+'" stroke="#9A9AA2" stroke-width=".6"/><path d="M94 39 C108 34 113 19 103 5 C100 19 92 27 79 31Z" fill="'+u('h')+'" stroke="#9A9AA2" stroke-width=".6"/>'
      +'<path d="M22.5 35.6 l8.4 -4.2 M91.5 35.6 l-8.4 -4.2" stroke="'+u('o')+'" stroke-width="2.4"/>'
      +'<path d="M102 46 L112 38 V50 L102 58Z" fill="#1A1B1F"/><path d="M13 40 L23 32 H106 L96 40Z" fill="#33353B"/><path d="M96 40 L106 32 L112 38 L102 46Z" fill="#26282D"/>'
      +'<path d="M7 46 L13 40 H96 L102 46 V55 H7Z" fill="'+u('t')+'"/><rect x="17" y="48.6" width="75" height="1.4" fill="'+p+'"/><path d="M40 36 H80" stroke="'+p+'" stroke-width=".9"/>';
  }else{
    var br='#C69A5B', cu='#1A1716';
    d=lg('t',[[0,'#D8CBAE'],[1,'#B6A47F']],1)
      +'<pattern id="'+id('p')+'" width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="translate(2 1)"><path d="M1 5V1.2L3 3.4L5 1.2V5" stroke="#5A3E24" stroke-width="1.1" fill="none" stroke-linejoin="round"/><circle cx="8.4" cy="8.4" r=".95" fill="#5A3E24"/></pattern>';
    c='<path d="M98 52 L109 43 V83 L98 92Z" fill="#9C8B6A"/><path d="M98 52 L109 43 V83 L98 92Z" fill="'+u('p')+'" opacity=".6"/>'
      +'<rect x="10" y="52" width="88" height="40" fill="'+u('t')+'"/><rect x="10" y="52" width="88" height="40" fill="'+u('p')+'"/>'
      +'<path d="M10 66H98 M10 79H98 M98 66 L109 57 M98 79 L109 70" stroke="'+cu+'" stroke-width="2.4"/>'
      +'<path d="M10 52H98V92H10Z M98 52 L109 43 V83 L98 92" fill="none" stroke="'+cu+'" stroke-width="3" stroke-linejoin="round"/>'
      +'<rect x="47" y="54" width="14" height="11" rx="1.5" fill="'+br+'"/><circle cx="54" cy="58.6" r="1.4" fill="#141210"/><rect x="53.4" y="59" width="1.2" height="3" fill="#141210"/>'
      +'<rect x="25" y="52.5" width="7" height="6" rx="1" fill="'+br+'"/><rect x="76" y="52.5" width="7" height="6" rx="1" fill="'+br+'"/>'
      +'<path d="M7 89h7v6h-7z M94 89h7v6h-7z M7 49h7v6h-7z M94 49h7v6h-7z" fill="'+br+'"/>';
    l='<path d="M98 36 L109 27 V43 L98 52Z" fill="#9C8B6A"/><path d="M10 36 L21 27 H109 L98 36Z" fill="#E6DBC2"/><path d="M10 36 L21 27 H109 L98 36Z" fill="'+u('p')+'" opacity=".5"/>'
      +'<rect x="10" y="36" width="88" height="16" fill="'+u('t')+'"/><rect x="10" y="36" width="88" height="16" fill="'+u('p')+'"/>'
      +'<path d="M10 36H98V52H10Z M10 36 L21 27 H109 L98 36 M98 52 L109 43 V27" fill="none" stroke="'+cu+'" stroke-width="3" stroke-linejoin="round"/>'
      +'<path d="M50 32 q0 -6 9 -6 q9 0 9 6" fill="none" stroke="'+cu+'" stroke-width="2.6" stroke-linecap="round"/><path d="M48 31.5h4 M66 31.5h4" stroke="'+br+'" stroke-width="2"/>'
      +'<path d="M7 33h7v6h-7z M94 33h7v6h-7z M106 24h6v6h-6z" fill="'+br+'"/><rect x="26" y="47" width="5" height="5" rx="1" fill="'+br+'"/><rect x="77" y="47" width="5" height="5" rx="1" fill="'+br+'"/>';
  }
  return '<svg class="ps-co ps-co-'+t+(taille?' t-'+taille:'')+'" viewBox="0 0 120 100" aria-hidden="true"><defs>'+d+'</defs><g class="ps-co-c">'+c+'</g><g class="ps-co-l">'+l+'</g></svg>';
}
/* ── Coffres (le lot 2 du Pass inspiré du Prop Pass de Lucid, 31 octobre 2026) : la rangée des quatre coffres (un sélecteur au
   clavier), « Une clé secrète ? » (pass-cles.js), puis le panneau du coffre choisi — la vitrine en 3D qu'on fait tourner à la
   main (pass-3d.js ; rien ne tourne seul), son dieu, sa phrase, « Ouvrir » et « Acheter » — et TOUT ce qu'il peut contenir :
   la chance de chaque rareté et de chaque objet (là où Lucid montre des « ? », Minotor montre tout). ── */
var PS_COF_DIEU={
  bronze:{d:'Hermès',r:'le dieu du commerce',p:'Le coffre du desk : des objets de tous les jours, pour commencer ta collection.'},
  argent:{d:'Ploutos',r:'le dieu de la richesse',p:'La richesse qui dure : plus de chances de tomber sur un Titan.'},
  or:{d:'Midas',r:'le roi qui changeait tout en or',p:'Tout ce qu’il touche devient rare : jamais un Mortel.'},
  minotaure:{d:'Le Minotaure',r:'le gardien du Labyrinthe',p:'Le cœur du Labyrinthe : le seul coffre qui peut donner un Primordial.'}
};
var PS_RAR_ORDRE=['commun','peucommun','rare','epique','legendaire','mythique'];
// Le coffre montré : celui que tu as choisi, sinon le premier que tu possèdes, sinon celui d'Hermès.
function psCofCourant(P){
  if(PSU.cof&&PS_COFFRES[PSU.cof])return PSU.cof;
  var t=PS_COFFRES_ORDRE.find(function(k){return Number(P.co[k])>0})||'bronze';
  PSU.cof=t;return t;
}
// Une chance en pour cent, à la française (« 70 % », « 2,8 % », « 0,42 % »).
function psPct(v){
  var d=v>=10?1:v>=1?1:2, x=Number(v.toFixed(d));
  return x.toLocaleString('fr-FR',{maximumFractionDigits:d})+' %';
}
// Ce qu'un coffre peut contenir : par rareté, sa chance, ses objets (la liste même du tirage, psCoffrePool) et la chance de chacun.
function psCofContenu(t){
  var K=PS_COFFRES[t];if(!K)return [];
  return PS_RAR_ORDRE.filter(function(r){return K.tir[r]>0}).map(function(r){
    var ty=function(o){var i=PS_TYPES.findIndex(function(x){return x[0]===o.t});return i<0?99:i};
    var L=psCoffrePool(r).slice().sort(function(a,b){var A=psObjet(a),B=psObjet(b);return (ty(A)-ty(B))||A.nom.localeCompare(B.nom,'fr')});
    return {r:r,p:K.tir[r],L:L,c:L.length?K.tir[r]/L.length:0};
  });
}
// L'aperçu d'un objet dans « Ce qu'il peut contenir » : l'objet en petit ; un titre ou une citation, leur symbole (comme les grandes
// récompenses : le texte entier se lit sous la tuile).
function psCofApHTML(id){
  var o=psObjet(id);if(!o)return '';
  if(o.t==='titre'||o.t==='citation')return '<span class="ps-ap-sym'+(o.t==='citation'?' ps-ap-q':'')+'" style="--c:'+PS_RARE[o.r].c+'">'+(o.t==='citation'?'“':psI('trophee'))+'</span>';
  return psApercuHTML(id,'s')||'<span class="ps-ap-sym" style="--c:'+PS_RARE[o.r].c+'">'+psI('eclat')+'</span>';
}
function psCoffreCarteHTML(t,P,cur){
  var K=PS_COFFRES[t], n=Number(P.co[t])||0, on=t===cur;
  return '<button type="button" role="radio" id="ps-cofc-'+t+'" class="ps-cofc c-'+t+(on?' on':'')+(n?' a':'')+'" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" onclick="psCofChoisir(\''+t+'\')"'
    +' aria-label="'+esc(K.nom+', '+psNb(K.prix)+' Mint’or'+(n?', '+psPl(n,'à ouvrir','à ouvrir'):''))+'">'
    +'<span class="ps-cofc-px" aria-hidden="true">'+psDr(K.prix)+'</span>'
    +(n?'<em class="ps-cof-n" aria-hidden="true">×'+n+'</em>':'')
    +'<span class="ps-cofc-v" aria-hidden="true">'+psCoffreVisuel(t,'m')+'</span>'
    +'<b class="ps-cofc-t" aria-hidden="true">'+esc(K.nom)+'</b>'
    +'<span class="ps-cofc-s" aria-hidden="true">'+esc(PS_COF_DIEU[t].d)+'</span></button>';
}
function psCofDetailHTML(C,t){
  var P=C.P, K=PS_COFFRES[t], D=PS_COF_DIEU[t], n=Number(P.co[t])||0, peut=P.dr>=K.prix, Z=psCofContenu(t);
  var tot=Z.reduce(function(a,z){return a+z.p},0);
  var rars='<ul class="ps-cofd-rar" aria-label="'+esc('Les chances de chaque rareté, '+psPct(tot)+' en tout')+'">'+Z.map(function(z){var R=PS_RARE[z.r];
    return '<li class="r-'+z.r+'" data-p="'+z.p+'"><i class="ps-rd" style="--c:'+R.c+'"></i><span class="ps-cofd-rn">'+R.nom+'</span>'
      +'<span class="ps-cofd-bar" aria-hidden="true"><i style="width:'+z.p+'%"></i></span><b>'+psPct(z.p)+'</b></li>'}).join('')+'</ul>';
  var objets=Z.map(function(z){var R=PS_RARE[z.r], nb=z.L.filter(function(id){return psPossede(P,id)}).length;
    return '<section class="ps-cofd-g r-'+z.r+'" aria-label="'+esc(R.nom+' : '+psPct(z.p)+', '+psPl(z.L.length,'objet')+', '+psPct(z.c)+' chacun')+'">'
      +'<h5><i class="ps-rd" style="--c:'+R.c+'"></i>'+R.nom+'<span>'+psPct(z.p)+' · '+psPl(z.L.length,'objet')+' · '+psPct(z.c)+' chacun</span>'+(nb?'<em>'+nb+' à toi</em>':'')+'</h5>'
      +'<ul class="ps-cofd-o">'+z.L.map(function(id){var o=psObjet(id), a=psPossede(P,id);
        return '<li class="ps-cofo t-'+o.t+(a?' a':'')+'" data-o="'+id+'" data-c="'+z.c+'" aria-label="'+esc(o.nom+', '+(PS_TYPE_NOM[o.t]||'')+', '+psPct(z.c)+(a?', à toi':', pas encore à toi'))+'">'
          +'<span class="ps-cofo-ap" aria-hidden="true">'+psCofApHTML(id)+'</span>'
          +'<span class="ps-cofo-t" aria-hidden="true"><b>'+esc(o.nom)+'</b><em>'+esc(PS_TYPE_NOM[o.t]||'')+' · '+psPct(z.c)+'</em></span>'
          +'<span class="ps-cofo-e" aria-hidden="true">'+(a?psI('coche')+'À toi':psI('verrou'))+'</span></li>'}).join('')+'</ul></section>'}).join('');
  // la vitrine n'est qu'un dessin tant que la 3D n'y est pas : c'est elle (pass-3d.js, V.montrer) qui la rend focalisable, la dit
  // « en 3D » et la décrit par son aide ; sans 3D possible (three injoignable, pas de WebGL), l'aide n'est même pas écrite
  var lib='Le '+K.nom.replace(/^Coffre /,'coffre '), sans3d=typeof PS3!=='undefined'&&(PS3.ko||PS3.gl===false);
  return '<div class="ps-cofd c-'+t+'" id="ps-cofd">'
    +'<div class="ps-cofd-a">'
      +'<div class="ps-cofd-v" id="ps-cofd-v" data-t="'+t+'" role="img" aria-label="'+esc(lib)+'" data-l2d="'+esc(lib)+'" data-l3d="'+esc(lib+' en 3D')+'"'+(sans3d?'':' data-aide="ps-cofd-aide"')+'>'
        +'<span class="ps-cofd-r" aria-hidden="true">'+psCoffreVisuel(t,'l')+'</span></div>'
      +(sans3d?'':'<p class="ps-cofd-aide" id="ps-cofd-aide">'+psI('gauche')+'Glisse, ou utilise ← et →, pour le faire tourner'+psI('droite')+'</p>')
      +'<span class="ps-sur">'+esc(D.d+' · '+D.r)+'</span>'
      +'<h3 class="ps-cofd-t" aria-live="polite">'+esc(K.nom)+'</h3>'
      +'<p class="ps-cofd-p">'+esc(D.p)+'</p>'
      +'<div class="ps-cofd-b">'
        +(n?'<button type="button" class="ps-b ps-recl" id="ps-cofd-ouv" onclick="psOuvrirClic(\''+t+'\',this)">Ouvrir · ×'+n+'</button>':'')
        +'<button type="button" class="ps-b'+(peut?'':' off')+'" id="ps-cofd-ach" onclick="psAcheterCoffreClic(\''+t+'\',this)"'+(peut?'':' aria-disabled="true" data-tip="'+esc('Il te manque '+psNb(K.prix-P.dr)+' Mint’or')+'"')+'>Acheter · '+psDr(K.prix)+'</button>'
      +'</div>'
    +'</div>'
    +'<div class="ps-cofd-c">'
      +'<h4>Ce qu’il peut contenir</h4>'+rars+objets
      +'<p class="ps-cofd-n">Un objet que tu as déjà se change en Mint’or (40 % de son prix).</p>'
    +'</div>'
  +'</div>';
}
function psCoffresHTML(C){
  var P=C.P, cur=psCofCourant(P);
  var rangee='<div class="ps-cofr" id="ps-cofr" role="radiogroup" aria-label="Choisir un coffre" onkeydown="psCofTouche(event)">'+PS_COFFRES_ORDRE.map(function(t){return psCoffreCarteHTML(t,P,cur)}).join('')+'</div>';
  var cle=typeof pskFormHTML==='function'?pskFormHTML():'';
  return psSec('Tes coffres','Chacun cache un objet forgé dans le Labyrinthe. Choisis-en un : tu vois tout ce qu’il peut contenir.',
      '<div class="ps-cof-haut'+(cle?'':' sans-cle')+'">'+rangee+cle+'</div>'+psCofDetailHTML(C,cur),'ps-sec-cof',
      '<span class="ps-fin">'+psDr(P.dr)+'</span>')
    +psSec('Où les gagner','',
      '<ul class="ps-src"><li><span class="ps-tu">'+psI('piste')+'</span><span class="ps-src-l">La piste de la saison</span><span class="ps-src-v"><em>Hermès, Ploutos, Midas, Minotaure</em></span></li>'
      +'<li><span class="ps-tu">'+psI('defis')+'</span><span class="ps-src-l">Les trois défis du jour, de la semaine ; le défi du mois</span><span class="ps-src-v"><em>Hermès, Ploutos, Midas</em></span></li>'
      +'<li><span class="ps-tu">'+psI('drachme')+'</span><span class="ps-src-l">Avec tes Mint’or</span><span class="ps-src-v"><em>de 300 à 5 000</em></span></li>'
      +'<li><span class="ps-tu">'+psI('verrou')+'</span><span class="ps-src-l">Une clé secrète, d’un live ou d’un concours</span><span class="ps-src-v"><em>dans « Une clé secrète ? »</em></span></li></ul>','ps-sec-src')
    +(typeof pskAdminHTML==='function'?pskAdminHTML():'');
}
// Choisir un coffre : la rangée et le panneau suivent (la vitrine change de coffre) ; le focus reste sur la rangée.
function psCofChoisir(t,focus){
  if(!PS_COFFRES[t])return;
  PSU.cof=t;
  var C=psCalc();if(!C)return;
  var r=document.getElementById('ps-cofr'), d=document.getElementById('ps-cofd');
  if(!r||!d){psMajVue();return}
  r.querySelectorAll('[role=radio]').forEach(function(b){var on=b.id==='ps-cofc-'+t;b.setAttribute('aria-checked',on);b.tabIndex=on?0:-1;b.classList.toggle('on',on)});
  var x=document.createElement('div');x.innerHTML=psCofDetailHTML(C,t);d.parentNode.replaceChild(x.firstChild,d);
  var c=document.getElementById('ps-corps');if(c)c.dataset.h=psCorpsHTML(C);
  psCofApres();
  if(focus){var b=document.getElementById('ps-cofc-'+t);if(b){b.focus({preventScroll:true});psCofVoir(b)}}
}
// Au téléphone, la rangée défile : le coffre choisi vient dans l'écran.
function psCofVoir(b){var r=b.parentNode;if(!r||r.scrollWidth<=r.clientWidth+2)return;var x=b.offsetLeft-(r.clientWidth-b.offsetWidth)/2;r.scrollTo({left:Math.max(0,x),behavior:psCalmeU()?'auto':'smooth'})}
function psCofTouche(e){
  var L=[].slice.call(document.querySelectorAll('#ps-cofr [role=radio]')), i=L.indexOf(document.activeElement);if(i<0)return;
  var j=e.key==='ArrowRight'||e.key==='ArrowDown'?i+1:e.key==='ArrowLeft'||e.key==='ArrowUp'?i-1:e.key==='Home'?0:e.key==='End'?L.length-1:-1;
  if(j<0)return;e.preventDefault();j=(j+L.length)%L.length;psCofChoisir(L[j].id.replace('ps-cofc-',''),true);
}
/* Après chaque dessin de l'onglet : la vitrine 3D se monte dans le panneau (le même rendu suit le panneau quand la page se
   redessine ; un autre coffre en refait la scène) ; three se charge s'il ne l'est pas, les portraits se font ensuite. Ailleurs
   que dans l'onglet des coffres, la vitrine et son rendu s'en vont. */
function psCofApres(){
  if(PSU.onglet!=='coffres'||!document.getElementById('ps')){psCofQuitter();return}
  var h=document.getElementById('ps-cofd-v');if(!h)return;
  var t=h.dataset.t, V=typeof PS3!=='undefined'?PS3.vit:null;
  if(typeof ps3Vitrine==='function'&&PS3.pret){
    if(V&&V.t===t&&!V.mort)V.montrer(h);else ps3Vitrine(h,t);
    psPortraitsLancer();
  }else{
    if(V)psCofQuitter();
    if(typeof ps3Prechauffer!=='function'||PSU.cofCh||(typeof PS3!=='undefined'&&PS3.ko))return;
    var ch=ps3Prechauffer();
    if(ch){PSU.cofCh=1;ch.then(function(){PSU.cofCh=0;if(PS3.pret)psCofApres()},function(){PSU.cofCh=0})}
  }
}
function psCofQuitter(){if(typeof ps3VitrineFin==='function'&&typeof PS3!=='undefined'&&(PS3.vit||PS3.vr))ps3VitrineFin()}
// Les portraits 3D des coffres (pass-3d.js) : faits une fois, au calme ; la page les pose dès qu'ils sont là.
function psPortraitsLancer(){
  if(typeof ps3Portraits!=='function'||PSU.portr)return;
  PSU.portr=1;
  setTimeout(function(){
    // l'onglet quitté entre-temps : rien ne se fait (la prochaine visite de l'onglet reprendra)
    if(PSU.onglet!=='coffres'||!document.getElementById('ps-cofd-v')){PSU.portr=0;return}
    if(!ps3Portraits(psPortraitsPoser,function(){PSU.portr=0}))PSU.portr=0;
  },400);
}
/* Les portraits faits : posés à la place des dessins, sans redessiner la page — la clé qu'on écrit et le coffre qu'on fait tourner
   continuent (relecture du lot 2 : la page redessinée à leur arrivée refaisait le champ, le curseur revenait au début, et coupait le
   geste sur la vitrine). Les empreintes des blocs (dataset.h) suivent la même substitution : le prochain dessin ne refait que ce
   qui a vraiment changé. */
function psPortraitsPoser(){
  var p=document.getElementById('ps');if(!p||typeof ps3PortraitUrl!=='function')return;
  var paires=[], dU=ps3PortraitUrl('delta');
  PS_COFFRES_ORDRE.forEach(function(t){if(ps3PortraitUrl(t))['xs','s','m','l'].forEach(function(ta){paires.push([psCoffreSVG(t,ta),psCoffreVisuel(t,ta)])})});
  if(dU)paires.push(['<span class="ps-ap-dr">'+psI('drachme')+'</span>','<span class="ps-ap-dr">'+psDeltaVisuel()+'</span>']);
  if(!paires.length)return;
  p.querySelectorAll('svg.ps-co').forEach(function(s){
    var c=s.getAttribute('class')||'', m=/(?:^|\s)ps-co-(\w+)(?:\s|$)/.exec(c), ta=/(?:^|\s)t-(\w+)(?:\s|$)/.exec(c);
    if(!m||!PS_COFFRES[m[1]]||!ps3PortraitUrl(m[1])||s.closest('.ps-ouv'))return;
    var x=document.createElement('div');x.innerHTML=psCoffreVisuel(m[1],ta?ta[1]:undefined);
    if(x.firstChild)s.parentNode.replaceChild(x.firstChild,s);
  });
  if(dU)p.querySelectorAll('.ps-ap-dr').forEach(function(z){if(!z.querySelector('img'))z.innerHTML=psDeltaVisuel()});
  ['ps-salle','ps-plq','ps-corps'].forEach(function(id){var z=document.getElementById(id);if(!z||!z.dataset.h)return;
    var h=z.dataset.h;paires.forEach(function(q){if(h.indexOf(q[0])>=0)h=h.split(q[0]).join(q[1])});z.dataset.h=h});
}
/* ── L'Agora ── */
var PS_AG_F=[['tout','Tout'],['cadre','Cadres'],['banniere','Bannières'],['titre','Titres'],['citation','Citations'],['cert','Certificats'],['avatar','Avatars'],['police','Typographies']];
function psAgoraHTML(C){
  var A=psAgora(), P=C.P, U=psObjet(A.une), aU=!!P.inv[A.une];
  var une='<div class="ps-une r-'+U.r+'"><span class="ps-une-ap">'+psApercuHTML(A.une,'l')+'</span>'
    +'<span class="ps-une-t"><span class="ps-sur">'+psI('eclat')+'À la une aujourd’hui</span>'
      +'<span class="ps-cr"><i class="ps-rd" style="--c:'+PS_RARE[U.r].c+'"></i>'+PS_RARE[U.r].nom+' · '+PS_TYPE_NOM[U.t]+'</span><b>'+esc(U.nom)+'</b>'
      +'<span class="ps-px"><s>'+psNb(PS_RARE[U.r].prix)+'</s>'+psDr(A.uneP)+'<em>−20 %</em></span>'
      +psAchatBtn(A.une,A.uneP,aU,P)+'</span></div>';
  var L=A.items.filter(function(id){return PSU.ag==='tout'||psObjet(id).t===PSU.ag});
  var seg='<div class="ps-seg" role="radiogroup" aria-label="Filtrer la Néo-Agora" onkeydown="psSegTouche(event)">'+PS_AG_F.map(function(x){var on=PSU.ag===x[0];
    return '<button type="button" role="radio" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" class="'+(on?'on':'')+'" onclick="PSU.ag=\''+x[0]+'\';psOnglet(\'agora\')">'+x[1]+'</button>'}).join('')+'</div>';
  var grille='<div class="ps-ag">'+(L.length?L.map(function(id){var o=psObjet(id), a=!!P.inv[id], px=psPrixAgora(id);
    return '<div class="ps-agc r-'+o.r+(a?' a':'')+'"><span class="ps-agc-ap">'+psApercuHTML(id,'m')+'</span>'
      +'<span class="ps-cr"><i class="ps-rd" style="--c:'+PS_RARE[o.r].c+'"></i>'+PS_RARE[o.r].nom+' · '+PS_TYPE_NOM[o.t]+'</span><b>'+esc(o.nom)+'</b>'
      +psAchatBtn(id,px,a,P)+'</div>'}).join(''):'<p class="ps-vide-t">Rien de ce genre aujourd’hui : la vitrine change à minuit.</p>')+'</div>';
  return psSec('La Néo-Agora','Le marché des dieux : la vitrine change chaque jour à minuit, la même pour toute la Communauté.',une,'ps-sec-une',
      '<span class="ps-fin">'+psI('temps')+'Nouvelle vitrine dans <time data-ps-fin="'+A.fin+'">'+psRebours(A.fin)+'</time></span>')
    +psSec('Dans la vitrine','',seg+grille,'ps-sec-ag','<span class="ps-fin">'+psDr(P.dr)+'</span>');
}
function psAchatBtn(id,px,a,P){
  if(a||psPossede(P,id))return '<span class="ps-cs fait">'+psI('coche')+'À toi</span>';
  var peut=P.dr>=px;
  return '<button type="button" class="ps-b'+(peut?'':' off')+'" onclick="psAcheterClic(\''+id+'\',this)"'+(peut?'':' aria-disabled="true" data-tip="'+esc('Il te manque '+psNb(px-P.dr)+' Mint’or')+'"')+'>Acheter · '+psDr(px)+'</button>';
}
function psSegTouche(e){
  var g=e.currentTarget, L=[].slice.call(g.querySelectorAll('[role=radio]')), i=L.indexOf(document.activeElement);if(i<0)return;
  var j=e.key==='ArrowRight'?i+1:e.key==='ArrowLeft'?i-1:e.key==='Home'?0:e.key==='End'?L.length-1:-1;if(j<0)return;
  e.preventDefault();j=(j+L.length)%L.length;var id=g.id, lab=g.getAttribute('aria-label');L[j].click();
  requestAnimationFrame(function(){var g2=id?document.getElementById(id):[].slice.call(document.querySelectorAll('#ps [role=radiogroup]')).find(function(x){return x.getAttribute('aria-label')===lab});var b=g2&&g2.querySelectorAll('[role=radio]')[j];if(b)b.focus()});
}

/* ── Le trésor (la collection), en grand : par genre et par rareté, « Seulement les miens » ; la vignette d'un objet le montre en
   grand dans la colonne « Aperçu » (pscApercuPanneau, pass-carte.js : en situation, l'habillage sur ton vrai certificat) — au
   téléphone et jusqu'à 980 px, dans une feuille du bas ; porter, retirer et vendre restent des boutons à part. ── */
var PS_RAR_F=[['tout','Toutes']].concat(Object.keys(PS_RARE).map(function(r){return [r,PS_RARE[r].nom]}));
// « Sans » : ce qu'on porte quand on ne porte rien de ce genre (pas pour l'habillage ni la typographie : leur base est un objet).
var PS_SANS={cadre:'Sans cadre',banniere:'La bannière de départ',titre:'Sans titre',citation:'Sans citation',avatar:'Ta photo'};
// Ce que porte P dans un emplacement : sans typographie choisie, celle du système.
function psPorte(P,f){return (P.eq&&P.eq[f])||(f==='p'?'p-systeme':'')}
function psCollectionHTML(C){
  var P=C.P, moi=sfMoi();
  if(!PS_TYPES.some(function(x){return x[0]===PSU.col}))PSU.col='cadre';
  if(!PS_RAR_F.some(function(x){return x[0]===PSU.rar}))PSU.rar='tout';
  var seg='<div class="ps-seg" id="ps-col-seg" role="radiogroup" aria-label="Le genre d’objet" onkeydown="psSegTouche(event)">'+PS_TYPES.map(function(x){var on=PSU.col===x[0];
    var tous=Object.keys(PS_OBJ).filter(function(id){return PS_OBJ[id].t===x[0]}), a=tous.filter(function(id){return psPossede(P,id)}).length;
    return '<button type="button" role="radio" id="ps-col-t-'+x[0]+'" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" class="'+(on?'on':'')+'" onclick="PSU.col=\''+x[0]+'\';PSU.vu=\'\';psOnglet(\'collection\')">'+x[2]+'<em>'+a+'/'+tous.length+'</em></button>'}).join('')+'</div>';
  var rar='<div class="ps-seg ps-seg-r" id="ps-col-rar" role="radiogroup" aria-label="La rareté" onkeydown="psSegTouche(event)">'+PS_RAR_F.map(function(x){var on=PSU.rar===x[0];
    return '<button type="button" role="radio" id="ps-col-r-'+x[0]+'" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" class="'+(on?'on':'')+'" onclick="PSU.rar=\''+x[0]+'\';psOnglet(\'collection\')">'
      +(x[0]!=='tout'?'<i class="ps-rd" style="--c:'+PS_RARE[x[0]].c+'" aria-hidden="true"></i>':'')+x[1]+'</button>'}).join('')+'</div>';
  var sw='<button type="button" class="ps-sw" id="ps-col-miens" role="switch" aria-checked="'+!!PSU.miens+'" onclick="psMiensClic()"><span class="ps-sw-l">Seulement les miens</span><span class="ps-sw-t" aria-hidden="true"><i></i></span></button>';
  var f=psFente(PSU.col), porte=psPorte(P,f);
  // un objet déposé au marché des traders (pass-marche.js) reste à toi tant qu'il n'est pas vendu : « En vente », pas un cadenas
  var depot=function(id){return !P.inv[id]&&typeof psmDepot==='function'?psmDepot(P,id):null};
  var tous=Object.keys(PS_OBJ).filter(function(id){return PS_OBJ[id].t===PSU.col});
  var ids=tous.filter(function(id){return (PSU.rar==='tout'||PS_OBJ[id].r===PSU.rar)&&(!PSU.miens||P.inv[id]||depot(id))})
    .sort(function(a,b){return (P.inv[b]?1:0)-(P.inv[a]?1:0)||PS_RARE[PS_OBJ[b].r].rang-PS_RARE[PS_OBJ[a].r].rang});  // les tiens d’abord, les plus rares en tête (7 novembre 2026)
  // l'objet montré en grand : celui qu'on a choisi, sinon celui qu'on porte, sinon le premier de la grille
  var vu=PSU.vu&&PS_OBJ[PSU.vu]&&PS_OBJ[PSU.vu].t===PSU.col?PSU.vu:(porte&&PS_OBJ[porte]&&PS_OBJ[porte].t===PSU.col?porte:(ids[0]||tous[0]||''));
  PSU.vu=vu;
  var sl=PS_SANS[PSU.col], sans=sl&&PSU.rar==='tout'?'<div class="ps-ob sans'+(!P.eq[f]?' porte':'')+'"><span class="ps-ob-ap">'
      +(PSU.col==='cadre'?'<span class="ps-ap ps-ap-cadre t-m">'+psAvMoi('l')+'</span>':PSU.col==='avatar'?'<span class="ps-ap ps-ap-cadre t-m">'+psAvNu(moi,psPseudoMoi(),'l')+'</span>':'<span class="ps-ap-vide">'+psI('croix')+'</span>')+'</span>'
    +'<b>'+sl+'</b>'
    +(!P.eq[f]?'<span class="ps-cs fait">'+psI('coche')+'Porté</span>':'<button type="button" class="ps-b" onclick="psRetirerClic(\''+PSU.col+'\')">Choisir</button>')+'</div>':'';
  var grille=ids.length||sans?'<div class="ps-obs">'+sans+ids.map(function(id){var o=PS_OBJ[id], a=!!P.inv[id], on=porte===id, dep=depot(id);
    return '<div class="ps-ob r-'+o.r+(a||dep?' a':' non')+(dep?' dep':'')+(on?' porte':'')+(id===vu?' vu':'')+'" data-id="'+id+'">'
      +'<button type="button" class="ps-ob-ap" id="ps-ob-v-'+id+'" aria-pressed="'+(id===vu)+'" aria-label="'+esc('Voir '+o.nom+' en grand')+'" onclick="pscVoir(\''+id+'\',this)">'+psApercuHTML(id,'m')+(a?'':dep?'<span class="ps-ob-v">'+psI('agora')+'</span>':'<span class="ps-ob-v">'+psI('verrou')+'</span>')+'</button>'
      +'<span class="ps-cr"><i class="ps-rd" style="--c:'+PS_RARE[o.r].c+'"></i>'+PS_RARE[o.r].nom+'</span><b>'+esc(o.nom)+'</b>'
      +(dep?'<span class="ps-ob-a"><em class="ps-ob-src">En vente · '+psDr(dep.px)+'</em><button type="button" class="ps-lien" onclick="psmPage(\'ventes\')">Mes ventes</button></span>':'')
      +(dep?'':a?(on?'<span class="ps-cs fait">'+psI('coche')+'Porté</span>':'<span class="ps-ob-a"><button type="button" class="ps-b" onclick="psPorterClic(\''+id+'\',this)">Porter</button>'
          +(!o.depart?'<button type="button" class="ps-lien" onclick="psVendreClic(\''+id+'\')" aria-label="Vendre '+esc(o.nom)+' pour '+psRemb(id)+' Mint’or">Vendre · '+psNb(psRemb(id))+'</button>':'')+'</span>')
        :'<em class="ps-ob-src">'+esc(psObjSource(id))+'</em>')+'</div>'}).join('')+'</div>'
    :'<p class="ps-vide-t ps-tr-vide">'+(PSU.miens?'Tu n’as encore aucun objet de ce genre'+(PSU.rar!=='tout'?' de cette rareté':'')+' : les coffres et la Néo-Agora en ont.':'Aucun objet de cette rareté dans ce genre.')+'</p>';
  var tot=Object.keys(PS_OBJ).length, aT=Object.keys(PS_OBJ).filter(function(id){return psPossede(P,id)}).length;
  return '<div class="ps-col-g"><div class="ps-col-m">'
      +psSec('Ton trésor',psPl(aT,'objet')+' sur '+tot+' · ce que tu portes se voit partout dans la Communauté.',seg+'<div class="ps-tr-f">'+rar+sw+'</div>'+grille,'ps-sec-col')
    +'</div><aside class="ps-col-c psc-apc" id="psc-apc" aria-label="Aperçu">'+(typeof pscApercuPanneau==='function'?pscApercuPanneau(vu):'')+'</aside></div>';
}
// « Seulement les miens » : la grille se redessine, le focus reste sur l'interrupteur.
function psMiensClic(){PSU.miens=!PSU.miens;psOnglet('collection')}

/* ── Les succès ── */
function psSuccesHTML(C){
  var L=psSucces()||[], tot=L.length*5, pris=L.reduce(function(a,e){return a+e.pris},0), att=L.reduce(function(a,e){return a+e.atteint},0);
  var proche=L.filter(function(e){return e.suiv}).sort(function(a,b){return b.p-a.p});
  var nx=proche[0];
  var med=function(e){return '<span class="ps-meds" aria-hidden="true">'+PS_PALIERS.map(function(r,i){return '<i class="'+(i<e.pris?'pris':i<e.atteint?'pret':'')+'">'+r+'</i>'}).join('')+'</span>'};
  var next=nx?'<div class="ps-nx"><span class="ps-nx-an">'+(typeof apAnneau==='function'?apAnneau(nx.p,{t:'neu',ep:8,w:96,c:'<span class="ps-tu g">'+psI(nx.s.ic)+'</span>',lib:Math.round(nx.p*100)+' %'}):'<span class="ps-tu g">'+psI(nx.s.ic)+'</span>')+'</span>'
    +'<span class="ps-nx-t"><span class="ps-sur">'+psI('eclat')+'Le prochain</span><b>'+esc(nx.s.t)+' '+PS_PALIERS[nx.atteint]+'</b>'
      +'<em>'+psNb(nx.v)+' / '+psNb(nx.suiv)+' '+esc(nx.s.u[1])+'</em><span class="ps-mo-r">'+psRecHTML({dr:PS_SUC_R.dr[nx.atteint],co:PS_SUC_R.co[nx.atteint]||''})+'</span></span></div>':'';
  var aussi=proche.slice(1,4).map(function(e){return '<li class="ps-df"><span class="ps-tu">'+psI(e.s.ic)+'</span><span class="ps-df-t"><b>'+esc(e.s.t+' '+PS_PALIERS[e.atteint])+'</b><span class="ps-df-p"><span class="ps-pg"><i style="--p:'+e.p.toFixed(3)+'"></i></span><em>'+psNb(e.v)+' / '+psNb(e.suiv)+'</em></span></span></li>'}).join('');
  var grille='<div class="ps-sucs">'+L.map(function(e){var s=e.s;
    return '<div class="ps-suc'+(e.pret?' pret':'')+(e.atteint===5?' fini':'')+'" data-k="s:'+s.id+'" data-f="'+e.pris+'"><span class="ps-tu">'+psI(s.ic)+'</span>'
      +'<span class="ps-suc-t"><b>'+esc(s.t)+'</b><em>'+psNb(e.v)+' '+esc(e.v>1?s.u[1]:s.u[0])+'</em></span>'+med(e)
      +(e.suiv?'<span class="ps-pg"><i style="--p:'+e.p.toFixed(3)+'"></i></span><span class="ps-suc-n">Palier '+PS_PALIERS[e.atteint]+' à '+psNb(e.suiv)+'</span>':'<span class="ps-suc-n">'+psI('coche')+'Les cinq paliers</span>')
      +(e.pret?'<button type="button" class="ps-b ps-recl" onclick="psSucClic(\''+s.id+'\',this)">Réclamer '+PS_PALIERS[e.pris]+'</button>':'')
    +'</div>'}).join('')+'</div>';
  return '<div class="ps-suc-h"><div class="ps-suc-tot"><b>'+att+'<em> / '+tot+'</em></b><span>paliers atteints</span><span class="ps-pg"><i style="--p:'+(att/tot).toFixed(3)+'"></i></span>'
      +'<em class="ps-suc-tn">'+(att>pris?psPl(att-pris,'palier')+' à réclamer':'Tout est réclamé')+'</em></div>'+next
      +(aussi?'<div class="ps-aussi"><h4>Presque</h4><ul class="ps-dfl">'+aussi+'</ul></div>':'')+'</div>'
    +psInsignesHTML(C)
    +psSec('Tous les succès','Sur toute ton histoire : chaque palier donne des Mint’or, et un coffre dès le palier III.',grille,'ps-sec-suc');
}

/* ── Les insignes du Classement de l'alpha : une place tenue à la fin d'une semaine, d'un mois, d'une saison ; la relique de la
   ligue où finit une saison. Un médaillon gris, son symbole, le point de sa rareté (de sa ligue, pour une relique). ── */
function psInsMedHTML(id,cls){
  var I=typeof psInsInfo==='function'?psInsInfo(id):null;if(!I)return '';
  var met=typeof psInsMetal==='function'?psInsMetal(I):'';if(met&&typeof psCosRegle==='function')psCosRegle('im-'+met);
  return '<span class="ps-ins-m'+(cls?' '+cls:'')+(met?' ps-im-'+met:'')+(I.k==='lg'?' lg':'')+'" aria-hidden="true">'+psI(I.ic)+'<i class="ps-rd" style="--c:'+I.c+'"></i></span>';
}
// En petit (une ligne du Classement) : le médaillon et sa bulle.
function psInsIcoHTML(id){var I=typeof psInsInfo==='function'?psInsInfo(id):null;return I?'<span class="ps-ins-i" data-tip="'+esc(I.nom)+'">'+psInsMedHTML(id,'mini')+'</span>':''}
function psInsignesHTML(C){
  var L=psInsListe(C.P,60);
  var sous='Une place tenue dans le Classement de l’alpha à la fin d’une semaine, d’un mois ou d’une saison, et la relique de ta ligue à chaque fin de saison.';
  if(!L.length)return psSec('Tes insignes',sous,'<p class="ps-ins-vide">'+psInsMedHTML('w1:'+psDec(psLundi(psAuj()),-7),'vide')+'<span>Termine une semaine dans le top 10 du Classement de l’alpha pour gagner ton premier insigne.</span></p>','ps-sec-ins');
  return psSec('Tes insignes',sous,'<ul class="ps-ins-g">'+L.map(function(id){var I=psInsInfo(id);
    return '<li class="ps-ins" data-ins="'+esc(id)+'">'+psInsMedHTML(id)+'<span class="ps-ins-t"><b>'+esc(I.titre)+'</b><em>'+esc(I.per)+'</em></span></li>'}).join('')+'</ul>','ps-sec-ins',
    '<span class="ps-fin">'+psI('trophee')+'<span>'+psPl(L.length,'insigne')+'</span></span>');
}

/* ── L'activité (le Grand Livre) ── */
// Les mouvements déjà écrits gardent leur libellé d'origine : il se refait ici avec les noms d'aujourd'hui (les objets et
// les coffres par leur identifiant ; les anciens noms des coffres, des succès et des voies, ceux du mythe d'avant le
// 29 octobre 2026 et ceux du marché des 29 et 30 octobre, se traduisent).
var PS_TX_ANCIENS=[[/Coffre de bronze|Lot micro/g,'Coffre d’Hermès'],[/Coffre d’argent|Lot mini/g,'Coffre de Ploutos'],[/Coffre d’or|Lot standard/g,'Coffre de Midas'],
  [/Bloc institutionnel/g,'Coffre du Minotaure'],[/premier lot/g,'premier coffre'],[/ à l’Agora| à la Bourse/g,' à la Néo-Agora'],
  [/voie financée/g,'voie d’Ariane'],[/voie évaluation/g,'voie du trader']];
var PS_TX_SUC={'Main de fer':'L’Égide','L’oracle':'L’Oracle quant','Le plan de trading':'L’Oracle quant','La tablette':'Les tablettes de Cnossos',
  'Le journal':'Les tablettes de Cnossos','Vérifié':'L’œil d’Argus','La toison d’or':'Le toucher de Midas','Payday':'Le toucher de Midas',
  'Thésée':'Les Travaux d’Héraclès','Financé':'Les Travaux d’Héraclès','La plume':'La voix d’Hermès','L’analyste':'La voix d’Hermès',
  'L’agora':'Le Symposium','Le desk':'Le Symposium','Le meneur':'Le Colosse de Rhodes','Le leader':'Le Colosse de Rhodes','Le mentor':'Mentor',
  'Le fidèle':'Pénélope','Toujours à l’ouverture':'Pénélope','Chasseur de trésors':'L’Argonaute','Les exécutions':'L’Argonaute',
  'Le collectionneur':'Le trésor de Crésus','Le portefeuille':'Le trésor de Crésus','La constance':'Le fil d’Ariane'};
// Les ambiances ont quitté le Pass (8 novembre 2026 : « Enlève les ambiances, ça sert à rien ») : les mouvements qui en parlaient (portée,
// achetée, vendue, au marché) ne se montrent plus ; un coffre ou une récompense qui en avait donné une garde sa ligne, sans son nom.
var PS_TX_OBJET=['porte','vente','achat','mk-vente','mk-vendu','mk-achat','mk-retour'];
function psTxRetire(t){return !!(t&&t.o&&PS_TX_OBJET.indexOf(t.k)>=0&&typeof psRetire==='function'&&psRetire(t.o))}
function psTxLib(t){
  var o=t.o&&psObjet(t.o), K=t.co&&PS_COFFRES[t.co];
  if(t.k==='depart2')return 'De nouveaux objets de départ : un avatar, une typographie';
  if(t.k==='porte'&&o)return o.nom+' porté';
  if(t.k==='vente'&&o)return o.nom+' vendu';
  if(t.k==='achat')return o?o.nom+' acheté à la Néo-Agora':K?K.nom+' acheté':String(t.l||'');
  if(t.k==='coffre'&&K)return K.nom+' ouvert';
  if(t.k==='insigne'&&t.ins&&typeof psInsNom==='function'&&psInsNom(t.ins))return 'Insigne : '+psInsNom(t.ins);
  if(t.k==='fin'&&t.sn)return t.n?'Remis à la fin de la saison '+t.sn:'La saison '+t.sn+' se referme';
  var l=String(t.l||'');PS_TX_ANCIENS.forEach(function(x){l=l.replace(x[0],x[1])});
  return l.replace(/^Succès : (.+) (I|II|III|IV|V)$/,function(m,n,p){return 'Succès : '+(PS_TX_SUC[n]||n)+' '+p});
}
function psActiviteHTML(C){
  var J=Object.keys(C.jours).sort().reverse().slice(0,30);
  var jours=J.length?'<ol class="ps-act">'+J.map(function(iso){
    var x=C.jours[iso], d=new Date(iso+'T12:00:00');
    var page='<span class="ap-date" aria-hidden="true"><em>'+d.toLocaleDateString('fr-FR',{weekday:'short'}).replace('.','')+'</em><b>'+d.getDate()+'</b><i>'+d.toLocaleDateString('fr-FR',{month:'short'}).replace('.','')+'</i></span>';
    var det=Object.keys(x.det).sort(function(a,b){return x.det[b].g-x.det[a].g}).map(function(k){var S=PS_SRC[k];return '<span class="ps-act-c">'+psI(S.ic)+esc(S.l)+(x.det[k].n>1&&k!=='b'?' ×'+x.det[k].n:'')+'<b>+'+psNb(x.det[k].g)+'</b></span>'}).join('');
    return '<li>'+page+'<span class="ps-act-t"><b>+'+psNb(x.g)+' alpha</b><span class="ps-act-l">'+det+'</span></span></li>';
  }).join('')+'</ol>':'<p class="ps-vide-t">Ton alpha de la saison s’écrira ici, jour après jour.</p>';
  // les 40 derniers mouvements, puis les fins de saison plus anciennes (leur « Revoir le bilan » reste, psTx les garde)
  var tx=C.P.tx.slice(0,40).concat(C.P.tx.slice(40).filter(function(t){return !!t&&t.k==='fin'})).filter(function(t){return !psTxRetire(t)}).map(function(t){
    var fin=t.k==='fin', ins=t.k==='insigne'&&t.ins&&psInsInfo(t.ins);
    var ic=ins?psInsMedHTML(t.ins,'mini'):fin?psI('eclat'):t.co?psCoffreVisuel(t.co,'xs'):t.o?'<i class="ps-rd g" style="--c:'+psRareC(t.o)+'"></i>':psI(t.dr<0?'agora':'eclat');
    var v=(t.dr?'<b class="'+(t.dr<0?'moins':'')+'">'+(t.dr>0?'+':'−')+psNb(Math.abs(t.dr))+'</b>'+psI('drachme'):'')+(t.g?'<b>+'+psNb(t.g)+' alpha</b>':'');
    // la fin de saison : ce qui a été remis, en une ligne (« 12 récompenses · 2 coffres · 1 objet »), et le bilan à revoir
    // (la feuille ne s'ouvre d'office qu'une fois : « Partager mon bilan de saison » reste ici)
    var cc=t.c&&typeof pcdCarte==='function'?pcdCarte(t.c):null;
    var sous=fin?psFinTxSous(t):(t.o&&psObjet(t.o)?(t.db?'Déjà à toi : ':'')+psObjet(t.o).nom+' · '+psRareNom(t.o):'')+(cc?(t.o?' · ':'')+'Carte du Codex : '+cc.nom:'');
    var bil=fin&&psSaisonId(t.s)&&C.P.sai&&C.P.sai[t.s]&&C.P.sai[t.s].fin&&typeof C.P.sai[t.s].fin==='object';
    return '<li'+(fin?' class="fin"':'')+'><span class="ps-tu">'+ic+'</span><span class="ps-tx-t"><b>'+esc(psTxLib(t))+'</b><em>'+esc(sous)+(t.ts&&typeof sfTemps==='function'?(sous?' · ':'')+esc(sfTemps(t.ts)):'')+'</em>'
      +(bil?'<button type="button" class="ps-lien ps-tx-bil" onclick="psFinRevoir(\''+t.s+'\')" aria-label="'+esc('Revoir le bilan de la saison '+psSaisonId(t.s).n)+'">Revoir le bilan'+psI('droite')+'</button>':'')
      +'</span><span class="ps-tx-v">'+v+'</span></li>';
  }).join('');
  return psSec('Ton alpha, jour par jour','La saison '+esc(C.S.nom)+', du plus récent.',jours,'ps-sec-act')
    +psSec('Tes mouvements','Le Grand Livre : les récompenses, les coffres, la Néo-Agora.',tx?'<ul class="ps-tx">'+tx+'</ul>':'<p class="ps-vide-t">Rien encore.</p>','ps-sec-tx');
}

/* ═══ LES GESTES ═══ */
function psToast(o){
  var el=document.getElementById('ps-toast');
  if(!el){el=document.createElement('div');el.id='ps-toast';el.className='ps-toast';el.setAttribute('role','status');el.setAttribute('aria-live','polite');el.setAttribute('data-casse','non');el.setAttribute('data-lx','non');document.body.appendChild(el)}
  // o.pile : ce qui arrive, en pastilles qui se posent l'une après l'autre, vite (« Tout réclamer ») ; le texte, pour un lecteur d'écran
  var pile=o.pile&&o.pile.length?'<span class="ps-toast-pile" aria-hidden="true">'+o.pile.slice(0,8).map(function(x,i){return '<span class="ps-tp" style="--i:'+i+'">'+x+'</span>'}).join('')
    +(o.pile.length>8?'<span class="ps-tp" style="--i:8">+'+(o.pile.length-8)+'</span>':'')+'</span>':'';
  el.innerHTML=(o.ap?'<span class="ps-toast-ap">'+o.ap+'</span>':'')+'<span class="ps-toast-t"><b>'+esc(o.t||'')+'</b>'+(o.b?'<span'+(pile?' class="cm-sr"':'')+'>'+o.b+'</span>':'')+pile+'</span>';
  el.classList.toggle('a-pile',!!pile);
  el.classList.remove('on');void el.offsetWidth;el.classList.add('on');
  clearTimeout(el._t);el._t=setTimeout(function(){el.classList.remove('on')},o.ms||2800);
}
function psResultatTxt(r){
  if(!r)return '';
  var p=[];if(r.g)p.push('+'+psNb(r.g)+' alpha');if(r.dr)p.push('+'+psNb(r.dr)+' Mint’or'+(r.doublon?' (déjà à toi)':''));
  if(r.co)p.push(PS_COFFRES[r.co].nom);if(r.o)p.push(psObjet(r.o).nom);
  if(r.bonus){var b=psResultatTxt(r.bonus);if(b)p.push(b)}
  return p.join(' · ');
}
function psApresGeste(focusSel){
  var av=psCalc().N.n;
  psMajVue(true);
  if(focusSel){var f=document.querySelector(focusSel);if(f)f.focus({preventScroll:true})}
  return av;
}
function psFocusSuivant(){var b=document.querySelector('#ps-corps button.ps-recl');if(b)b.focus({preventScroll:true});else{var t=document.getElementById(psTabId());if(t)t.focus({preventScroll:true})}}
function psReclamerClic(n,v){
  var r=psReclamer(n,v);if(!r)return;
  psToast({t:'Niveau '+n+(v==='b'?' · voie d’Ariane':''),b:esc(psResultatTxt(r)),ap:r.o?psApercuHTML(r.o,'s'):r.co?psCoffreVisuel(r.co,'s'):psI('drachme')});
  psFocusSuivant();
}
// Ce qui vient de se cocher tout seul (des tâches, une étape de quête, un boss) : un message, seulement quand le Pass est à l'écran.
function psTachesDire(B,Q){
  if(!document.getElementById('ps'))return;
  var L=(B||[]).concat(Q||[]);if(!L.length)return;
  var g=0,dr=0,c=0;L.forEach(function(x){var r=x.r||x;g+=r.g||0;dr+=r.dr||0;if(r.carte)c++;if(r.bonus){g+=r.bonus.g||0;dr+=r.bonus.dr||0;if(r.bonus.carte)c++}});
  var p=[];if(g)p.push('+'+psNb(g)+' alpha');if(dr)p.push('+'+psNb(dr)+' Mint’or');if(c)p.push(c>1?c+' cartes du Codex':'une carte du Codex');
  var t=L.length===1?(L[0].t||'Tâche faite'):psPl(L.length,'tâche')+' cochées toutes seules';
  psToast({t:t,b:esc(p.join(' · ')),ap:psI('coche'),ms:3600});
}
function psDefiClic(q,id){
  var r=psDefiReclamer(q,id);if(!r)return;
  psToast({t:'Défi relevé',b:esc(psResultatTxt(r)),ap:psI('defis')});
  psFocusSuivant();
}
// Réclamer depuis la récolte d'alpha : le focus reste dans la récolte (le suivant à réclamer, sinon « Tous les défis »).
function psRkClic(q,id){
  var r=psDefiReclamer(q,id);if(!r)return;
  psToast({t:q==='pp'?'Premier pas':'Défi relevé',b:esc(psResultatTxt(r)),ap:psI('defis')});
  var b=document.querySelector('#ps-corps .ps-rk-l button.ps-recl')||document.querySelector('#ps-corps .ps-rk-pied .ps-lien');
  if(b)b.focus({preventScroll:true});else psFocusSuivant();
}
function psSucClic(id){
  var r=psSucReclamer(id);if(!r)return;
  var s=PS_SUC.find(function(x){return x.id===id});
  psToast({t:'Succès : '+(s?s.t:''),b:esc(psResultatTxt(r)),ap:psI(s?s.ic:'trophee')});
  psFocusSuivant();
}
function psToutClic(){
  var av=psCalc().N.n;PSU.toutT=Date.now();var B=psToutReclamer();if(!B||!B.n)return;
  var p=[];if(B.g)p.push('+'+psNb(B.g)+' alpha');if(B.dr)p.push('+'+psNb(B.dr)+' Mint’or');
  Object.keys(B.co).forEach(function(k){p.push(B.co[k]+' × '+PS_COFFRES[k].nom)});
  if(B.o.length)p.push(psPl(B.o.length,'objet'));
  // les récompenses se posent l'une après l'autre, vite : l'alpha, les Mint’or, chaque coffre, chaque objet
  var pile=[];
  if(B.g)pile.push('<b>+'+psNb(B.g)+'</b> α');
  if(B.dr)pile.push(psI('drachme')+'<b>+'+psNb(B.dr)+'</b>');
  Object.keys(B.co).forEach(function(k){pile.push(psCoffreVisuel(k,'xs')+'<b>'+(B.co[k]>1?B.co[k]+' × ':'')+esc(PS_COFFRES[k].nom)+'</b>')});
  B.o.forEach(function(id){var o=psObjet(id);if(o)pile.push('<i class="ps-rd" style="--c:'+PS_RARE[o.r].c+'"></i><b>'+esc(o.nom)+'</b>')});
  psToast({t:psPl(B.n,'récompense')+' '+(B.n>1?'réclamées':'réclamée'),b:esc(p.join(' · ')),ap:psI('eclat'),ms:3600+Math.min(8,pile.length)*80,pile:pile});
  var ap=psCalc().N.n;if(ap>av)setTimeout(function(){psToast({t:'Niveau '+ap,b:'Ton alpha t’a fait monter : '+(ap-av>1?(ap-av)+' niveaux':'un niveau')+' de plus.',ap:'<span class="ps-em l-'+psLigue(ap).id+' t-s"><b>'+ap+'</b></span>'})},3700);
}
function psAcheterCoffreClic(t,b){
  if(b&&b.getAttribute('aria-disabled')==='true')return;
  var r=psCoffreAcheter(t);if(r.err)return;
  psToast({t:PS_COFFRES[t].nom,b:'Dans tes coffres : ouvre-le quand tu veux.',ap:psCoffreVisuel(t,'s')});
}
function psAcheterClic(id,b){
  if(b&&b.getAttribute('aria-disabled')==='true')return;
  var r=psAcheter(id);if(r.err)return;
  var o=psObjet(id);
  psToast({t:o.nom,b:'À toi · porte-le depuis ton trésor.',ap:psApercuHTML(id,'s')});
}
var PS_PORTE_MSG={avatar:'Ton avatar remplace ta photo partout dans la Communauté.',police:'Ton pseudo prend cette typographie : ta carte, ta plaque, le podium, ton profil.',
  cert:'Tes prochains certificats la portent ; ceux déjà publiés gardent leur habillage.'};
function psPorterClic(id){if(psEquiper(id)){var o=psObjet(id);psToast({t:o.nom,b:PS_PORTE_MSG[o.t]||'Tu le portes maintenant, partout dans la Communauté.',ap:psApercuHTML(id,'s')})}}
function psRetirerClic(type){psRetirer(type)}
async function psVendreClic(id){
  var o=psObjet(id);if(!o)return;
  var ok=typeof jdConfirmer==='function'?await jdConfirmer({titre:'Vendre '+o.nom+' ?',texte:'Tu reçois '+psNb(psRemb(id))+' Mint’or. Pour le retrouver, il faudra le regagner.',ok:'Vendre',annuler:'Garder'}):true;
  if(!ok)return;
  var r=psVendre(id);
  if(r.err==='porte'){if(typeof jdAlerte==='function')jdAlerte({titre:'Tu le portes',texte:'Choisis un autre objet avant de vendre celui-ci.',type:'info'});return}
  if(r.ok)psToast({t:o.nom+' vendu',b:'+'+psNb(r.dr)+' Mint’or',ap:psI('drachme')});
}
// Aller faire un défi.
function psAller(k){
  var h=function(t){if(typeof socOnglet==='function')socOnglet(t)};
  if(k==='eq'){if(typeof ouvrirRituel==='function')ouvrirRituel();return}
  if(k==='dsc'){if(typeof switchView==='function')switchView('risk');return}
  if(k==='pub'){if(typeof cmxPublier==='function'&&typeof CMX!=='undefined'&&CMX.on)cmxPublier();else{h('fil');setTimeout(function(){var t=document.getElementById('sf-ta');if(t)t.focus()},120)}return}
  if(k==='fil'||k==='explorer'){h(k);return}
  if(k==='presence'){h('classement');if(typeof ccPresOuvrir==='function')setTimeout(ccPresOuvrir,80);return}
  if(k==='photo'){if(typeof spEditer==='function')spEditer();else if(typeof openSettings==='function')openSettings();return}
  if(k==='cert'){if(typeof switchView==='function')switchView('payout');return}
  if(k==='tvx'){if(typeof openSettings==='function')openSettings();return}
  if(k==='coffres'||k==='collection'||k==='agora'||k==='defis'||k==='carte'||k==='oracle'||k==='codex'||k==='quetes'){psOnglet(k);return}
  // le tableau des tâches (7 novembre 2026) : le Mode Trading, Learning, « Ce jour dans l'histoire », les revues, la salle des traders,
  // les salles de marché (dans le Fil), les défis entre amis
  if(k==='mt'){if(typeof mtOuvrir==='function')mtOuvrir();return}
  if(k==='lec'||k==='mem'||k==='quiz'){if(typeof LRN!=='undefined')LRN.onglet=k==='lec'?'accueil':'ent';if(typeof switchView==='function')switchView('learning');return}
  if(k==='histoire'){if(typeof pcdCeJourLire==='function')pcdCeJourLire();return}
  if(k==='revues'){if(typeof cmvFiltre==='function'){soc.onglet='fil';cmvFiltre('rv')}else h('fil');return}
  if(k==='traders'||k==='salles'){h(k==='traders'?'traders':'fil');return}
  if(k==='amis'){if(typeof lgVoir==='function')lgVoir('defis');return}
  // « Le marchand d'Hermès » : le marché des traders lui-même (pass-marche.js), sinon la Néo-Agora
  if(k==='marche'){if(typeof psmPage==='function'&&typeof PSM_ON!=='undefined'&&PSM_ON)psmPage('marche');else psOnglet('agora');return}
}

/* ═══ OUVRIR UN COFFRE ═══
   En 3D (pass-3d.js ; refaite le 8 novembre 2026 d'après le storyboard validé, note communaute-pass-ouverture) : le faisceau,
   l'impact sur le socle gravé du labyrinthe, les ondes, l'éclair d'Hélios, les stèles, le nom du coffre en lumière, la rareté qui
   monte de palier en palier, la sphère qui remplit l'écran ; la carte de l'objet paraît sur un champ de sa couleur (--p3-rev), le
   texte et les boutons à la fin (--p3-txt). « Passer » (la capsule, un clic, Entrée, Espace) va droit à la sphère. Un doublon : la
   pièce des Mint’or, la carte plus petite, « Déjà à toi ». Sans WebGL ou sans three : l'ouverture d'avant en CSS (le coffre se
   pose, son couvercle se lève, l'objet monte et se retourne), habillée du même champ ; en mouvement réduit, la carte sur son champ,
   le nom du coffre et la rareté posés, tout de suite. Ni confettis, ni son. Échap ferme. */
function psOuvrirClic(t,b){
  var r=psCoffreOuvrir(t);if(!r)return;
  // une carte du Codex qui se retournait (gagnée juste avant, ou celle de ce coffre) s'efface : l'ouverture la montre
  if(typeof psRvTaire==='function')psRvTaire();
  PSU.ouvAvant=b||document.activeElement;
  var ov=document.getElementById('ps-ouv');
  if(!ov){ov=document.createElement('div');ov.id='ps-ouv';ov.className='ps-ouv';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-labelledby','ps-ouv-t');ov.setAttribute('data-casse','non');ov.setAttribute('data-lx','non');document.body.appendChild(ov);
    ov.addEventListener('mousedown',function(e){
      if(e.target.closest&&e.target.closest('.ps-ouv-a,.ps-ouv-passer'))return;
      if(psOuvPasser())return;
      if(e.target===ov||e.target.classList.contains('ps3-cv'))psOuvFermer();
    })}
  var o=psObjet(r.o), R=PS_RARE[o.r], P=psEtat(), reste=Number(P.co[t])||0, porter=!r.doublon&&o.t!=='cert', calme=psCalmeU();
  var NL=typeof ps3NomLignes==='function'?ps3NomLignes(PS_COFFRES[t].nom):['',PS_COFFRES[t].nom.toUpperCase()];
  ov.style.setProperty('--rc',R.c);
  // le champ de la couleur (du centre vers le noir) et la rareté en géant, floue ; la capsule « Passer » (la 3D seulement)
  ov.innerHTML='<div class="ps-ouv-champ" aria-hidden="true"><span class="ps-ouv-geant">'+esc(R.nom.toUpperCase())+'</span></div>'
    +'<button type="button" class="ps-ouv-passer" onclick="psOuvPasser()" hidden>Passer</button>'
    +'<div class="ps-ouv-b r-'+o.r+'">'
    +'<p class="ps-ouv-nom" aria-hidden="true">'+(NL[0]?'<span>'+esc(NL[0])+'</span>':'')+'<b>'+esc(NL[1])+'</b></p>'
    +'<div class="ps-ouv-sc" aria-hidden="true"><span class="ps-ouv-lum"></span><span class="ps-ouv-cof">'+psCoffreSVG(t,'l')+'</span>'
      +'<span class="ps-ouv-obj"><span class="ps-ouv-dos"><svg viewBox="0 0 120 120"><use href="#jd-seal"/></svg></span><span class="ps-ouv-face">'+psApercuHTML(r.o,'l')+'</span></span></div>'
    +'<div class="ps-ouv-t"><span class="ps-cr"><i class="ps-rd" style="--c:'+R.c+'"></i>'+R.nom+' · '+PS_TYPE_NOM[o.t]+'</span>'
      +'<h2 id="ps-ouv-t">'+esc(o.nom)+'</h2>'
      +'<p>'+(r.doublon?'<b>Déjà à toi</b> · +'+psNb(r.dr)+' Mint’or':'<b>Nouveau</b> dans ton trésor.')+'</p>'
      // et une carte du Codex (pass-album.js)
      +(r.carte&&typeof pcdCarte==='function'&&pcdCarte(r.carte)?'<p class="ps-ouv-cx">'+pcdMedHTML(pcdCarte(r.carte),'s')+'<span>Et une carte du Codex : <b>'+esc(pcdCarte(r.carte).nom)+'</b>'+(r.carteDb?' — déjà à toi, elle devient des Mint’or':'')+'</span></p>':'')+'</div>'
    +'<div class="ps-ouv-a">'
      +(porter?'<button type="button" class="ps-b ps-or" onclick="psPorterClic(\''+r.o+'\');psOuvFermer()">Le porter</button>':'')
      +(reste?'<button type="button" class="ps-b" onclick="psOuvFermer(true);psOuvrirClic(\''+t+'\')">Ouvrir un autre · '+reste+'</button>':'')
      +'<button type="button" class="ps-b" onclick="psOuvFermer()">Fermer</button></div>'
  +'</div>';
  document.documentElement.classList.add('ps-ouv-on');
  var to=document.getElementById('ps-toast');if(to)to.classList.remove('on');
  ov.classList.remove('on','joue','p3d','p3d-vite','p3d-att','calme','dbl');ov.classList.toggle('dbl',!!r.doublon);ov.classList.toggle('calme',calme);
  void ov.offsetWidth;ov.classList.add('on');psOuvChamp(ov);
  var cle=PSU.ouvN=(PSU.ouvN||0)+1;
  var lancer=function(){
    if(PSU.ouvN!==cle||!ov.classList.contains('on'))return;
    ov.classList.remove('p3d-att');
    // la scène 3D se cale sur la mise en page de la 3D (le nom du coffre est alors dans la scène, pas dans la page)
    var A=null;if(!psCalmeU()&&typeof ps3Jouer==='function'){ov.classList.add('p3d');A=ps3Jouer(ov,t,o,R,r);if(!A)ov.classList.remove('p3d')}
    if(A){ov.style.setProperty('--p3-rev',A.rev.toFixed(2)+'s');ov.style.setProperty('--p3-txt',A.txt.toFixed(2)+'s');var pa=ov.querySelector('.ps-ouv-passer');if(pa)pa.hidden=false}
    psOuvChamp(ov);
    if(!psCalmeU())ov.classList.add('joue');
    psOuvFocus(psCalmeU()?0:A?A.txt*1000+200:1500);
  };
  // three se charge encore (la première ouverture) : la fenêtre attend 1,2 s au plus, puis l'ouverture d'avant.
  var ch=!psCalmeU()&&typeof ps3Prechauffer==='function'&&!PS3.pret?ps3Prechauffer():null;
  if(ch){ov.classList.add('p3d-att');var fait=false, go=function(){if(fait)return;fait=true;lancer()};ch.then(go,go);setTimeout(go,1200)}
  else lancer();
  var vif=document.getElementById('ps-vif');if(!vif){vif=document.createElement('div');vif.id='ps-vif';vif.className='cm-sr';vif.setAttribute('aria-live','polite');document.body.appendChild(vif)}
  vif.textContent=PS_COFFRES[t].nom+' ouvert : '+o.nom+', '+R.nom+(r.doublon?', déjà à toi, '+r.dr+' Mint’or':', nouveau')+(r.carte&&typeof pcdCarte==='function'&&pcdCarte(r.carte)?'. Et une carte du Codex : '+pcdCarte(r.carte).nom:'');
}
// Le centre du champ de couleur : à la hauteur de la carte.
function psOuvChamp(ov){var ob=ov&&ov.querySelector('.ps-ouv-obj');if(!ob)return;var R=ob.getBoundingClientRect();if(R.height)ov.style.setProperty('--ch-y',((R.top+R.height/2)/(window.innerHeight||1)*100).toFixed(1)+'%')}
// Le texte posé : le focus va au premier bouton (aussi depuis « Passer », qui s'en va).
function psOuvFocus(ms){
  var ov=document.getElementById('ps-ouv');clearTimeout(PSU.ouvF);
  PSU.ouvF=setTimeout(function(){if(!ov||!ov.classList.contains('on'))return;var pa=ov.querySelector('.ps-ouv-passer'), sur=!!pa&&document.activeElement===pa;if(pa)pa.hidden=true;
    var f=ov.querySelector('.ps-ouv-a .ps-b');if(f&&(sur||!ov.contains(document.activeElement)))f.focus({preventScroll:true})},ms);
}
// « Passer » (la capsule, un clic, Entrée ou Espace pendant la scène 3D) : droit à la sphère, puis la carte.
function psOuvPasser(){
  var ov=document.getElementById('ps-ouv');if(!ov||!ov.classList.contains('p3d')||typeof ps3Passer!=='function')return false;
  var v=ps3Passer();if(!v)return false;if(v.rien)return true;
  ov.classList.add('p3d-vite');var pa=ov.querySelector('.ps-ouv-passer');if(pa&&document.activeElement!==pa)pa.hidden=true;psOuvFocus(v.txt*1000+200);
  return true;
}
function psOuvFermer(enchaine){
  var ov=document.getElementById('ps-ouv');if(!ov)return;
  if(typeof ps3Arreter==='function')ps3Arreter();
  clearTimeout(PSU.ouvF);PSU.ouvN=(PSU.ouvN||0)+1;
  ov.classList.remove('on','joue','p3d','p3d-vite','p3d-att','calme');
  if(!enchaine){document.documentElement.classList.remove('ps-ouv-on');var b=PSU.ouvAvant;if(b&&b.isConnected)b.focus({preventScroll:true});else psFocusSuivant()}
}
document.addEventListener('keydown',function(e){
  var ov=document.getElementById('ps-ouv');
  if(!ov||!ov.classList.contains('on'))return;
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();psOuvFermer();return}
  if((e.key==='Enter'||e.key===' ')&&!ov.contains(document.activeElement)&&psOuvPasser()){e.preventDefault();return}
  if(e.key==='Tab'){var L=[].slice.call(ov.querySelectorAll('button:not([hidden])'));if(!L.length)return;var i=L.indexOf(document.activeElement);
    if(e.shiftKey&&i<=0){e.preventDefault();L[L.length-1].focus()}else if(!e.shiftKey&&i===L.length-1){e.preventDefault();L[0].focus()}}
},true);

/* ═══ LA FIN DE SAISON : « LA SAISON 1 SE REFERME » ═══
   Au changement de saison, ce qui restait à réclamer t'a été remis d'office (psFinale, pass-donnees.js). À la première ouverture
   du Pass ensuite, une feuille le montre, une seule fois (P.sai[saison].fin.vu) : la saison, ton niveau final dans son emblème,
   ta ligue, ton alpha, ta place si on la sait, tes fils d'Ariane, ce qui t'a été remis, tes insignes de la saison, ce qui
   commence ; « Partager mon bilan de saison » (une image 1 080 × 1 350, jamais un montant) et « Commencer la saison 2 » (la
   capsule d'or de la fenêtre). Une fenêtre (dialog modal), le focus gardé, Échap la ferme. Ni confettis, ni son. */
function psFinTxSous(t){
  var p=[];if(t.n)p.push(psPl(t.n,'récompense'));
  var co=0;Object.keys(t.cos||{}).forEach(function(k){co+=Number(t.cos[k])||0});if(co)p.push(psPl(co,'coffre'));
  var o=Array.isArray(t.os)?t.os.length:0;if(o)p.push(psPl(o,'objet'));
  return p.length?p.join(' · '):'Tout était déjà réclamé';
}
// La saison finie la plus récente, si son bilan n'a pas encore été montré. Seulement elle : après une absence, le bilan d'une
// saison plus ancienne ne vient pas après coup (il se revoit au Grand Livre, « Revoir le bilan »).
function psFinEnAttente(P){
  P=P||(psPeut()?psEtat():null);if(!P||!P.sai)return null;
  var S=psSaison(), A=null;
  Object.keys(P.sai).forEach(function(id){var x=P.sai[id], f=x&&x.fin;if(!f||typeof f!=='object')return;var s=psSaisonId(id);if(!s||s.a>=S.de)return;if(!A||s.n>A.n)A=s});
  return A&&!P.sai[A.id].fin.vu?A:null;
}
// Les insignes d'une saison : la relique de sa ligue finale, sa place.
function psFinInsignes(P,A){var re=new RegExp('^(s(1|3|10)|lg:[a-z]+):'+A.id+'$');return psInsListe(P,60).filter(function(id){return re.test(id)}).sort(function(a,b){return a.charAt(0)===b.charAt(0)?0:a.charAt(0)==='s'?-1:1})}
function psFinHTML(A,P){
  // ce qui commence : la saison en cours (après une absence d'une saison entière ou plus, ce n'est pas celle qui suivait)
  var f=P.sai[A.id].fin, n=psEntier(f.n,PS_NMAX)||1, L=psLigue(n), B=f.rem||{}, S2=psSaison();
  var place=f.r>0&&f.nb>0?'<li><b>'+(f.r===1?'1er':f.r+'e')+'</b><em>sur '+psPl(f.nb,'trader')+'</em></li>':'';
  var rch=[];
  if(B.g)rch.push(psGl(B.g));if(B.dr)rch.push(psDr(B.dr,'p'));
  Object.keys(B.co||{}).forEach(function(k){if(PS_COFFRES[k])rch.push('<span class="ps-rch">'+psI('coffre')+(B.co[k]>1?B.co[k]+' × ':'')+esc(PS_COFFRES[k].nom)+'</span>')});
  (B.o||[]).slice(0,6).forEach(function(id){var o=psObjet(id);if(o)rch.push('<span class="ps-rch"><i class="ps-rd" style="--c:'+PS_RARE[o.r].c+'"></i>'+esc(o.nom)+'</span>')});
  var rem=B.n?'<p class="ps-fs-p" id="ps-fs-d">Ce que tu n’avais pas réclamé t’a été remis : '+psPl(B.n,'récompense')+'.</p><div class="ps-fs-rch">'+rch.join('')+'</div>'
    :'<p class="ps-fs-p" id="ps-fs-d">Tu avais tout réclamé : rien n’attendait.</p>';
  var ins=psFinInsignes(P,A);
  var insH=ins.length?'<section class="ps-fs-sec" aria-labelledby="ps-fs-ins"><h3 id="ps-fs-ins">'+(ins.length>1?'Tes insignes de la saison':'Ton insigne de la saison')+'</h3><ul class="ps-ins-g">'
    +ins.map(function(id){var I=psInsInfo(id);return '<li class="ps-ins">'+psInsMedHTML(id)+'<span class="ps-ins-t"><b>'+esc(I.titre)+'</b><em>'+esc(I.per)+'</em></span></li>'}).join('')+'</ul></section>':'';
  return '<div class="ps-fs-b">'
    +'<span class="ps-sur">'+psI('piste')+'<span>Saison '+A.n+' · '+esc(A.nom)+'</span></span>'
    +'<h2 id="ps-fs-t">La saison '+A.n+' se referme</h2>'
    +'<div class="ps-fs-niv"><span class="ps-em l-'+L.id+'" aria-hidden="true"><b>'+n+'</b></span>'
      +'<span class="ps-fs-niv-t"><b>Niveau '+n+'</b><span class="ps-lg"><i style="--c:'+L.c+'"></i>Ligue '+esc(L.nom)+'</span></span></div>'
    +'<ul class="ps-fs-k"><li><b>'+psNb(f.g)+'</b><em>alpha de la saison</em></li>'+place+'<li><b>'+psNb(f.f)+'</b><em>'+(f.f>1?'fils d’Ariane':'fil d’Ariane')+'</em></li></ul>'
    +'<section class="ps-fs-sec" aria-labelledby="ps-fs-rien"><h3 id="ps-fs-rien">Rien ne se perd</h3>'+rem+'</section>'
    +insH
    +'<p class="ps-fs-suiv">'+psI('eclat')+'<span>Ce qui commence : <b>Saison '+S2.n+' · '+esc(S2.nom)+'</b>, du '+esc(psDateLongue(S2.de).replace(/ \d{4}$/,''))+' au '+esc(psDateLongue(S2.a))+'</span></p>'
    +'<div class="ps-fs-a"><button type="button" class="ps-b" onclick="psSaisonPartager(\''+A.id+'\')">'+psI('partager')+'<span>Partager mon bilan de saison</span></button>'
      +'<button type="button" class="ps-b ps-or" onclick="psFinFermer(true)">Commencer la saison '+S2.n+'</button></div>'
  +'</div>';
}
function psFinOuvrir(A){
  var P=psEtat();if(!A||!P||!P.sai[A.id]||!P.sai[A.id].fin)return false;
  var ov=document.getElementById('ps-fin');
  if(!ov){ov=document.createElement('div');ov.id='ps-fin';ov.className='ps-fs';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-labelledby','ps-fs-t');ov.setAttribute('aria-describedby','ps-fs-d');
    ov.setAttribute('data-casse','non');ov.setAttribute('data-lx','non');document.body.appendChild(ov);
    ov.addEventListener('mousedown',function(e){if(e.target===ov)psFinFermer()})}
  PSU.finAvant=document.activeElement;PSU.finS=A.id;
  ov.innerHTML=psFinHTML(A,P);
  // montrée une fois d'office (revue ensuite depuis le Grand Livre : rien à réécrire)
  if(!P.sai[A.id].fin.vu){P.sai[A.id].fin.vu=Date.now();psSauver()}
  document.documentElement.classList.add('ps-fin-on');
  // une bulle de la cloche arrivée juste avant ne reste pas par-dessus la feuille (elle reste dans la cloche ; d'autres n'arrivent
  // pas tant qu'elle est ouverte : notifBullesPossibles, plus bas)
  try{document.querySelectorAll('#ntf-banc .ntf-bul').forEach(function(b){if(typeof ntfBulleFermer==='function')ntfBulleFermer(b);else b.remove()})}catch(e){}
  ov.classList.remove('on');void ov.offsetWidth;ov.classList.add('on');
  var b=ov.querySelector('.ps-fs-a .ps-or');if(b)b.focus({preventScroll:true});
  return true;
}
function psFinFermer(commencer){
  var ov=document.getElementById('ps-fin');if(!ov||!ov.classList.contains('on'))return;
  ov.classList.remove('on');document.documentElement.classList.remove('ps-fin-on');
  if(commencer&&document.getElementById('ps')){
    psOnglet('saison');window.scrollTo({top:0,behavior:psCalmeU()?'auto':'smooth'});
    var t=document.getElementById('ps-t-saison');if(t)t.focus({preventScroll:true});return;
  }
  var b=PSU.finAvant;if(b&&b.isConnected&&b!==document.body)b.focus({preventScroll:true});else{var t2=document.getElementById(psTabId());if(t2)t2.focus({preventScroll:true})}
}
// « Revoir le bilan » (la ligne de la fin de saison au Grand Livre) : la même feuille, autant de fois qu'on veut.
function psFinRevoir(sid){var A=psSaisonId(sid), o=document.getElementById('ps-ouv');if(!A||(o&&o.classList.contains('on')))return false;return psFinOuvrir(A)}
// À l'ouverture du Pass : le bilan d'une saison finie, s'il n'a pas encore été montré (et rien d'autre par-dessus).
function psFinPeutOuvrir(){
  var o=document.getElementById('ps-ouv'), f=document.getElementById('ps-fin');
  if((o&&o.classList.contains('on'))||(f&&f.classList.contains('on')))return false;
  var A=psFinEnAttente();return A?psFinOuvrir(A):false;
}
document.addEventListener('keydown',function(e){
  var ov=document.getElementById('ps-fin');
  if(!ov||!ov.classList.contains('on'))return;
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();psFinFermer();return}
  if(e.key==='Tab'){var L=[].slice.call(ov.querySelectorAll('button'));if(!L.length)return;var i=L.indexOf(document.activeElement);
    if(e.shiftKey&&i<=0){e.preventDefault();L[L.length-1].focus()}else if(!e.shiftKey&&(i===L.length-1||i<0)){e.preventDefault();L[0].focus()}}
},true);

/* Le bilan de saison en image (1 080 × 1 350) : la bannière que tu portes, la saison, ton niveau dans son emblème,
   ta ligue, ton pseudo, ton alpha, ta place si on la sait, tes fils d'Ariane, tes insignes de la saison ; minotortrading.com.
   Jamais un montant. */
function psFsEmbleme(x,cx,cy,r,L,n){
  x.save();x.beginPath();for(var i=0;i<6;i++){var a=Math.PI/6+i*Math.PI/3;x[i?'lineTo':'moveTo'](cx+r*Math.cos(a),cy+r*Math.sin(a))}x.closePath();
  var g=x.createLinearGradient(cx-r,cy-r,cx+r,cy+r);g.addColorStop(0,'#FFFFFF');g.addColorStop(.35,L.c);g.addColorStop(1,'#1C1C1E');x.fillStyle=g;x.fill();
  x.lineWidth=8;x.strokeStyle='#000';x.stroke();
  x.fillStyle='#0b0b0d';x.font='800 '+Math.round(r*(n>=100?.62:.8))+'px -apple-system, Inter, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(String(n),cx,cy+r*.04);
  x.restore();
}
function psFsSymbole(x,nom,cx,cy,t,c){
  var s=typeof PS_SF!=='undefined'&&PS_SF[nom], d=s&&typeof JD_SF!=='undefined'&&JD_SF[s];if(!d||typeof Path2D!=='function')return;
  x.save();x.translate(cx-t/2,cy-t/2);x.scale(t/56,t/56);x.fillStyle=c||'#FFFFFF';x.fill(new Path2D(d));x.restore();
}
async function psSaisonImage(sid){
  var P=psEtat(), A=psSaisonId(sid), f=P&&A&&P.sai[A.id]&&P.sai[A.id].fin;if(!f)return null;
  if(typeof vcPolices==='function')try{await vcPolices()}catch(e){}
  var moi=typeof sfMoi==='function'?sfMoi():'', eq=psEqPublic(P), nom=(typeof socProfil==='function'&&socProfil().pseudo)||(typeof sf!=='undefined'&&sf.noms&&sf.noms[moi])||'Trader';
  var n=psEntier(f.n,PS_NMAX)||1, L=psLigue(n);
  var W=1080,H=1350,cv=document.createElement('canvas');cv.width=W;cv.height=H;var x=cv.getContext('2d');
  // le fond : la bannière portée (les ambiances, qui pouvaient la remplacer, ont quitté le Pass le 8 novembre 2026)
  var B=PS_BAN_CV[eq.b]||PS_BAN_CV['b-nuit'];
  var g=x.createLinearGradient(0,0,W*.4,H);g.addColorStop(0,B.f[0]);g.addColorStop(1,B.f[1]);x.fillStyle=g;x.fillRect(0,0,W,H);
  g=x.createRadialGradient(W*.5,H*.36,10,W*.5,H*.36,W*.9);g.addColorStop(0,B.l);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,W,H);
  var seal=document.querySelector('#jd-seal image'), bull=typeof vcImage==='function'?await vcImage(seal?seal.getAttribute('href'):''):null;
  psCvMotif(x,B.m,W,H,bull);
  g=x.createLinearGradient(0,H*.5,0,H);g.addColorStop(0,'rgba(0,0,0,.15)');g.addColorStop(1,'rgba(0,0,0,.78)');x.fillStyle=g;x.fillRect(0,0,W,H);
  // la marque, la saison
  x.textBaseline='alphabetic';
  if(bull)x.drawImage(bull,80,78,68,68);
  x.fillStyle='#FFFFFF';x.font='600 30px -apple-system, Inter, sans-serif';x.textAlign='left';x.fillText('MINOTOR',164,118);
  x.fillStyle='rgba(243,220,138,.85)';x.font='600 14px -apple-system, Inter, sans-serif';x.fillText('TRADING',166,142);
  x.textAlign='right';x.fillStyle='rgba(255,255,255,.7)';x.font='600 22px -apple-system, Inter, sans-serif';x.fillText('Bilan de saison',W-80,118);
  var cx=W/2;x.textAlign='center';
  x.fillStyle='rgba(235,235,245,.7)';x.font='650 28px -apple-system, Inter, sans-serif';x.fillText('SAISON '+A.n+' · '+A.nom.toUpperCase(),cx,262);
  x.fillStyle='#FFFFFF';x.font='800 68px -apple-system, "SF Pro Display", Inter, sans-serif';x.fillText('La saison '+A.n+' se referme',cx,346);
  // l'emblème du niveau final
  psFsEmbleme(x,cx,560,124,L,n);
  // le pseudo, le niveau, la ligue
  x.textBaseline='alphabetic';x.textAlign='center';x.fillStyle='#FFFFFF';x.font='800 64px -apple-system, Inter, sans-serif';
  var t=nom;while(x.measureText(t).width>W-200&&t.length>3)t=t.slice(0,-1);x.fillText(t,cx,782);
  x.font='650 30px -apple-system, Inter, sans-serif';x.fillStyle=L.c;x.fillText('NIVEAU '+n+' · LIGUE '+L.nom.toUpperCase(),cx,834);
  // les chiffres : l'alpha, la place (si on la sait), les fils d'Ariane — jamais un montant
  var K=[[psNb(f.g),'alpha de la saison']];if(f.r>0&&f.nb>0)K.push([f.r===1?'1er':f.r+'e','sur '+psPl(f.nb,'trader')]);K.push([psNb(f.f),(f.f>1?'fils d’Ariane':'fil d’Ariane')]);
  var col=W/(K.length+1);
  K.forEach(function(k,i){var kx=col*(i+1);x.fillStyle='#FFFFFF';x.font='800 64px -apple-system, Inter, sans-serif';x.fillText(k[0],kx,960);x.fillStyle='rgba(235,235,245,.62)';x.font='600 24px -apple-system, Inter, sans-serif';x.fillText(k[1],kx,1000)});
  // les insignes de la saison
  var I=psFinInsignes(P,A).slice(0,4);
  if(I.length){var pas=W/(I.length+1);I.forEach(function(id,i){var In=psInsInfo(id), ix=pas*(i+1), iy=1112;
    x.fillStyle='#2C2C2E';x.beginPath();x.arc(ix,iy,46,0,Math.PI*2);x.fill();
    psFsSymbole(x,In.ic,ix,iy,44,'#FFFFFF');
    x.fillStyle=In.c;x.strokeStyle='#1C1C1E';x.lineWidth=4;x.beginPath();x.arc(ix+33,iy+33,10,0,Math.PI*2);x.fill();x.stroke();
    x.fillStyle='rgba(235,235,245,.78)';x.font='600 20px -apple-system, Inter, sans-serif';var lb=In.titre;while(x.measureText(lb).width>pas-24&&lb.length>4)lb=lb.slice(0,-2)+'…';x.fillText(lb,ix,iy+84)})}
  x.font='600 22px -apple-system, Inter, sans-serif';x.fillStyle='rgba(255,255,255,.55)';x.fillText('minotortrading.com',cx,H-64);
  x.textAlign='left';
  return cv;
}
async function psSaisonPartager(sid){
  var cv=await psSaisonImage(sid);if(!cv)return;
  var A=psSaisonId(sid), nomF='Minotor-bilan-saison-'+(A?A.n:'')+'.png';
  cv.toBlob(async function(b){
    if(!b)return;var fi=new File([b],nomF,{type:'image/png'});
    try{if(navigator.canShare&&navigator.canShare({files:[fi]})){await navigator.share({files:[fi],title:'Mon bilan de saison',text:'Mon bilan de la saison '+(A?A.n:'')+' · minotortrading.com'});return}}catch(e){if(e&&e.name==='AbortError')return}
    var u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=nomF;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},4000);
  },'image/png');
}

/* ═══ LA VUE QUI SUIT : la page, la capsule de la barre, la pastille de la rubrique ═══ */
function psMajVue(){
  psChipMaj();
  psTabBadge();
  if(typeof currentView==='undefined'||currentView!=='commu'||typeof soc==='undefined'||soc.onglet!=='pass')return;
  var p=document.getElementById('ps');if(!p)return;
  // Une saisie en cours (rien ici) ou une fenêtre ouverte : on attend.
  var C=psCalc();if(!C)return;
  // ce qui est à l'écran avant le dessin (chaque tâche, case, travail, palier : fait ou non) — ce qui vient de changer s'anime après
  var lu=psVuLire();
  var y=window.scrollY, foc=document.activeElement, fid=foc&&foc.id, sel=null;
  // un champ où l'on écrit (la clé, les champs de l'admin) : refait, il reprend aussi son curseur (sinon il revenait au début)
  try{if(foc&&typeof foc.selectionStart==='number')sel=[foc.selectionStart,foc.selectionEnd,foc.selectionDirection||'none']}catch(e){}
  var s=document.getElementById('ps-salle');if(s){var h=psHeroHTML(C);if(s.dataset.h!==h){s.innerHTML=h;s.dataset.h=h}}
  var q=document.getElementById('ps-plq');if(q){var hq=psPlaqueHTML(C);if(q.dataset.h!==hq){q.innerHTML=hq;q.dataset.h=hq}}
  psTabsMaj(false);
  var c=document.getElementById('ps-corps');if(c){var hc=psCorpsHTML(C);if(c.dataset.h!==hc){c.innerHTML=hc;c.dataset.h=hc;psPisteCaler(false);psCofApres();psSegCaler();psIndPoser(document.getElementById('ps-sous'),false);psInfoAppliquer()}}
  if(typeof pscApres==='function')pscApres();
  psCompteurs(false);
  if(fid){var f=document.getElementById(fid);if(f&&f!==document.activeElement){f.focus({preventScroll:true});if(sel&&f.setSelectionRange)try{f.setSelectionRange(sel[0],sel[1],sel[2])}catch(e){}}}
  if(Math.abs(window.scrollY-y)>2)window.scrollTo(0,y);
  try{psVuAnimer(lu,C)}catch(e){console.error('pass, animations :',e)}
  // une saison qui se referme pendant que le Pass est à l'écran (minuit) : son bilan, une seule fois
  try{psFinPeutOuvrir()}catch(e){}
}
// Les chiffres qui comptent à l'arrivée (l'alpha de la saison) ; ensuite, ce qui change défile (psVuAnimer).
function psCompteurs(neuf){
  if(psCalmeU()||!neuf)return;
  document.querySelectorAll('#ps .ps-xp [data-ps-n]').forEach(function(el){psCompterEl(el,0,Number(el.dataset.psN)||0)});
}
// Un nombre qui défile de `de` à `a` (une courbe qui ralentit à l'arrivée, sans dépasser : un solde ne rebondit pas).
function psCompterEl(el,de,a,D){
  if(el._psR)cancelAnimationFrame(el._psR);
  var t0=performance.now();D=D||900;
  (function f(t){var k=Math.min(1,(t-t0)/D),e=1-Math.pow(1-k,3);el.textContent=psNb(Math.round(de+(a-de)*e));if(k<1)el._psR=requestAnimationFrame(f);else el._psR=0})(t0);
}

/* ═══ LE MOUVEMENT DES RÉCOMPENSES (7 novembre 2026) ═══
   « Il faut drastiquement améliorer les graphismes et les animations… ça fait très amateur » : au style d'Apple — des ressorts doux
   et courts, jamais criards ; ni confettis, ni son, ni vibration, ni reflet holographique ; rien en mouvement réduit.
   · une tâche faite : son rond se remplit, son titre se barre en se dessinant, « +40 α » file vers le solde de l'en-tête (la plaque
     collée, sinon le pupitre) et le compteur défile jusqu'au nouveau total ;
   · « Tout réclamer » : les lignes se cochent l'une après l'autre, vite, et ce qui arrive se pose en pastilles une à une ;
   · les Mint’or gagnés ou dépensés : le compteur défile ;
   · un niveau gagné : la barre se remplit jusqu'au bout et repart, l'emblème monte et prend son nouveau chiffre, la piste se remplit
     de niveau en niveau ;
   · une carte du Codex gagnée : elle se retourne (son dos frappé du taureau, puis sa face), puis rejoint l'album (l'onglet
     Collection).
   Tout part d'une comparaison : ce que montrait la page avant un dessin (psVuLire, PSU.vu0) et ce qu'elle montre après. */
function psVuLire(){
  var m={};document.querySelectorAll('#ps [data-k]').forEach(function(el){m[el.getAttribute('data-k')]=Number(el.getAttribute('data-f'))||0});return m;
}
function psVuNoter(C){
  C=C||psCalc();if(!C)return;
  PSU.vu0={g:C.N.g,n:C.N.n,p:C.N.p,dr:Number(C.P.dr)||0,cx:Object.keys((C.P&&C.P.cx)||{})};
}
function psVisible(el){if(!el)return false;var r=el.getBoundingClientRect();return r.width>0&&r.height>0&&r.bottom>0&&r.top<window.innerHeight}
// Où file ce qui arrive : la plaque collée en haut, sinon le pupitre s'il est à l'écran, sinon la capsule du Pass de la barre.
function psCible(k){
  var ps=document.getElementById('ps');
  var L=k==='dr'?['#ps-plq [data-ps-dr]','#ps-salle .ps-k-dr [data-ps-dr]','#cmx-b-pass .ps-chip-t']:['#ps-plq [data-ps-g]','#ps-salle .ps-xp-l [data-ps-n]','#cmx-b-pass .ps-chip-an'];
  if(!(ps&&ps.classList.contains('colle')))L=L.slice(1);
  for(var i=0;i<L.length;i++){var el=document.querySelector(L[i]);if(psVisible(el))return el}
  return null;
}
function psVuAnimer(lu,C){
  var v0=PSU.vu0;psVuNoter(C);var v1=PSU.vu0;
  if(!v0||psCalmeU()||!document.getElementById('ps'))return;
  var h=document.documentElement.classList, ouv=h.contains('ps-ouv-on'), now=performance.now();
  // une ligne qui s'animait et que la page vient de redessiner reprend là où elle en était (--ps-dt), sans repartir du début
  PSU.anims=PSU.anims||{};
  Object.keys(PSU.anims).forEach(function(k){var A=PSU.anims[k], dt=now-A.t;if(dt>1500){delete PSU.anims[k];return}
    var el=document.querySelector('#ps [data-k="'+k+'"]');if(el&&!el.classList.contains('ps-vient')){el.style.setProperty('--ps-i',A.i);el.style.setProperty('--ps-dt',Math.round(dt)+'ms');el.classList.add('ps-vient')}});
  // 1. ce qui vient de se faire : le rond se remplit, le titre se barre (CSS .ps-vient), l'une après l'autre
  var neufs=[];
  document.querySelectorAll('#ps [data-k]').forEach(function(el){var k=el.getAttribute('data-k'), f=Number(el.getAttribute('data-f'))||0;if(k in lu&&f>lu[k]&&psVisible(el))neufs.push(el)});
  neufs.slice(0,24).forEach(function(el,i){el.style.setProperty('--ps-i',i);el.style.removeProperty('--ps-dt');el.classList.remove('ps-vient');void el.offsetWidth;el.classList.add('ps-vient');PSU.anims[el.getAttribute('data-k')]={t:now,i:i}});
  // 2. ce qui file vers le solde : l'alpha (les tâches), sinon les Mint’or (la piste, les premiers pas, les succès)
  var dg=v1.g-v0.g, ddr=v1.dr-v0.dr, quoi=dg>0?'g':ddr>0?'dr':'', cible=quoi?psCible(quoi):null, arr=0;
  if(cible&&neufs.length&&!ouv){
    neufs.slice(0,6).forEach(function(el,i){
      var src=el.querySelector('.ps-rk-r .ps-gl,.ps-rk-r,.ps-df-r,.ps-rc-ap,.ps-suc-t')||el;
      var g=el.querySelector('.ps-rk-r .ps-gl b');
      var lib=quoi==='g'?(g?g.textContent:(i?'':'+'+psNb(dg)))+' α':'+'+psNb(i?0:ddr)+' Mint’or';
      if(quoi==='dr'&&i)lib='';
      arr=Math.max(arr,psVoler(src,cible,140+i*90,lib,quoi));
    });
  }
  // 3. les compteurs défilent jusqu'au nouveau total (quand ce qui file arrive)
  var t=arr||0;
  if(dg)['#ps-plq [data-ps-g]','#ps-salle .ps-xp-l [data-ps-n]'].forEach(function(s){var el=document.querySelector(s);if(el)psRouler(el,v0.g,v1.g,t)});
  if(ddr)document.querySelectorAll('#ps [data-ps-dr]').forEach(function(el){psRouler(el,v0.dr,v1.dr,quoi==='dr'?t:(t?t+120:0))});
  // 4. un niveau gagné
  if(v1.n>v0.n)setTimeout(function(){psNiveauMonte(v0,v1)},t?t+80:60);
  // 5. les cartes du Codex gagnées (pas pendant l'ouverture d'un coffre ni la fiche d'une carte : elles la montrent déjà)
  var nv=v1.cx.filter(function(id){return v0.cx.indexOf(id)<0});
  if(nv.length&&!ouv&&!h.contains('pcd-on')&&!h.contains('ps-fin-on'))setTimeout(function(){psCartesReveler(nv)},t?t+200:180);
}
// Un nombre qui défile, quand ce qui file l'atteint ; il se gonfle un instant à l'arrivée (un ressort d'Apple).
function psRouler(el,de,a,delai){
  if(!el||de===a)return;
  el.textContent=psNb(de);
  setTimeout(function(){
    if(!el.isConnected)return;
    psCompterEl(el,de,a,Math.min(1100,520+Math.abs(a-de)*.6));
    el.classList.remove('ps-recoit');void el.offsetWidth;el.classList.add('ps-recoit');
  },delai||0);
}
// Une pastille (« +40 α ») qui file d'une ligne vers le solde, en arc ; rend l'instant de son arrivée (ms).
function psVoler(src,cible,delai,lib,quoi){
  if(!lib||!src||!cible||typeof src.getBoundingClientRect!=='function')return 0;
  var a=src.getBoundingClientRect(), b=cible.getBoundingClientRect();
  var v=document.createElement('span');v.className='ps-vol'+(quoi==='dr'?' dr':'');v.setAttribute('aria-hidden','true');v.setAttribute('data-casse','non');v.setAttribute('data-lx','non');
  v.innerHTML=quoi==='dr'?psI('drachme')+'<b>'+esc(lib.replace(/ Mint’or$/,''))+'</b>':'<b>'+esc(lib.replace(/ α$/,''))+'</b> α';
  document.body.appendChild(v);
  var w=v.offsetWidth, hh=v.offsetHeight, x0=a.left+a.width/2-w/2, y0=a.top+a.height/2-hh/2, dx=b.left+b.width/2-w/2-x0, dy=b.top+b.height/2-hh/2-y0;
  v.style.left=x0+'px';v.style.top=y0+'px';
  var D=Math.round(560+Math.min(260,Math.hypot(dx,dy)*.25));
  if(typeof v.animate!=='function'){v.remove();return 0}
  var an=v.animate([
    {transform:'translate(0,0) scale(.6)',opacity:0},
    {transform:'translate(0,-10px) scale(1.08)',opacity:1,offset:.16},
    {transform:'translate('+dx*.45+'px,'+(dy*.45-36)+'px) scale(.92)',opacity:1,offset:.55},
    {transform:'translate('+dx+'px,'+dy+'px) scale(.5)',opacity:.15}
  ],{duration:D,delay:delai,easing:'cubic-bezier(.45,.05,.25,1)',fill:'both'});
  an.onfinish=function(){v.remove()};
  setTimeout(function(){if(v.isConnected)v.remove()},delai+D+400);
  return delai+D;
}
// Un niveau gagné : la barre va au bout puis repart du début vers le nouvel alpha, l'emblème monte et prend son nouveau chiffre ; sur
// la piste, l'épine se remplit de niveau en niveau jusqu'au tien, qui s'allume.
function psNiveauMonte(v0,v1){
  if(psCalmeU()||!document.getElementById('ps'))return;
  ['#ps-salle .ps-xp-p>i','#ps-plq .ps-plq-xp>i'].forEach(function(s){var el=document.querySelector(s);if(!el||typeof el.animate!=='function')return;
    var p0=Math.max(0,Math.min(1,v0.p)), p1=Math.max(0,Math.min(1,v1.p));
    el.animate([{transform:'scaleX('+Math.max(.02,p0/Math.max(.02,p1))+')'},{transform:'scaleX('+(1/Math.max(.02,p1))+')',offset:.42},{transform:'scaleX(0)',offset:.43},{transform:'scaleX(1)'}],
      {duration:1150,easing:'cubic-bezier(.3,.7,.2,1)'});
  });
  document.querySelectorAll('#ps-salle .ps-niv .ps-em, #ps-salle .ps-niv h2 [data-ps-n]').forEach(function(el){
    el.classList.remove('ps-monte');void el.offsetWidth;el.classList.add('ps-monte');
  });
  var pi=document.getElementById('ps-piste');
  if(pi){
    var L=[];for(var n=Math.max(1,v0.n);n<=v1.n;n++){var c=pi.querySelector('.ps-col[data-n="'+n+'"]');if(c)L.push(c)}
    L.forEach(function(c,i){c.style.setProperty('--ps-i',i);c.classList.remove('ps-monte');void c.offsetWidth;c.classList.add('ps-monte')});
    if(psVisible(pi))psPisteCaler(true,true);
  }
  // le message (« Tout réclamer » a le sien, après ce qu'il pose)
  // (le message d'une tâche ou d'un défi d'abord : celui du niveau attend qu'il s'en aille)
  if(Date.now()-(PSU.toutT||0)>6000){var Lg=psLigue(v1.n), t0=Date.now();
    (function dire(){var el=document.getElementById('ps-toast');
      if(el&&el.classList.contains('on')&&Date.now()-t0<6000){setTimeout(dire,300);return}
      psToast({t:'Niveau '+v1.n,b:esc((v1.n-v0.n>1?(v1.n-v0.n)+' niveaux de plus':'Un niveau de plus')+' · ligue '+Lg.nom+(Lg.id!==psLigue(v0.n).id?' : nouvelle ligue':'')),ap:'<span class="ps-em l-'+Lg.id+' t-s"><b>'+v1.n+'</b></span>'})})();
  }
}
/* Une carte du Codex gagnée : elle se retourne au milieu de l'écran, puis file vers l'onglet Collection (l'album). Rien ne s'arrête :
   la carte ne prend pas la main (elle ne se touche pas), un lecteur d'écran l'entend ; trois au plus d'affilée, puis un message. */
// Pas pendant l'ouverture d'un coffre, la fiche d'une carte ni la fin de saison, qui montrent déjà la carte (9 novembre 2026 : la carte
// tirée par un coffre était vue par la page juste avant que la fenêtre de l'ouverture se pose, et se retournait par-dessus le coffre).
function psRvCouvert(){var h=document.documentElement.classList;return h.contains('ps-ouv-on')||h.contains('pcd-on')||h.contains('ps-fin-on')}
function psRvTaire(){PSU.rvFile=[];document.querySelectorAll('.ps-rv').forEach(function(e){e.remove()})}
function psCartesReveler(ids){
  if(psCalmeU()||typeof pcdCarte!=='function'||psRvCouvert())return;
  PSU.rvFile=(PSU.rvFile||[]).concat(ids.filter(function(id){return pcdCarte(id)}));
  if(!PSU.rvEn)psCarteSuivante();
}
function psCarteSuivante(){
  var F=PSU.rvFile||[];
  if(!F.length||!document.getElementById('ps')||psRvCouvert()){PSU.rvEn=0;PSU.rvFile=[];PSU.rvN=0;return}
  if((PSU.rvN||0)>=3){var n=F.length;PSU.rvFile=[];PSU.rvEn=0;PSU.rvN=0;psToast({t:n>1?n+' autres cartes dans ton Codex':'Une autre carte dans ton Codex',b:'Elles t’attendent dans la Collection.',ap:psI('collection')});return}
  var id=F.shift(), c=pcdCarte(id);PSU.rvEn=1;PSU.rvN=(PSU.rvN||0)+1;
  var R=pcdRare(c), ov=document.createElement('div');ov.className='ps-rv r-'+c.rk;ov.setAttribute('aria-hidden','true');ov.setAttribute('data-casse','non');ov.setAttribute('data-lx','non');
  ov.innerHTML='<div class="ps-rv-c" style="--c:'+R.c+'">'
    +'<div class="ps-rv-dos"><span class="ps-rv-sceau"><svg viewBox="0 0 120 120"><use href="#jd-seal"/></svg></span><b>Le Codex</b></div>'
    +'<div class="ps-rv-face">'+pcdMedHTML(c,'rv')+'<span class="ps-cr"><i class="ps-rd" style="--c:'+R.c+'"></i>'+esc(R.nom)+'</span><b>'+esc(c.nom)+'</b><em>'+esc(c.sous)+'</em></div>'
  +'</div>';
  document.body.appendChild(ov);
  var sr=document.getElementById('ps-rv-sr');
  if(!sr){sr=document.createElement('div');sr.id='ps-rv-sr';sr.className='cm-sr';sr.setAttribute('role','status');sr.setAttribute('aria-live','polite');document.body.appendChild(sr)}
  sr.textContent='Nouvelle carte dans ton Codex : '+c.nom+', '+R.nom+'.';
  var carte=ov.firstChild;
  // l'entrée et le retournement (CSS) ; la plus rare se tient un peu plus longtemps
  requestAnimationFrame(function(){ov.classList.add('on')});
  var tien=1500+R.rang*90;
  setTimeout(function(){
    // vers l'onglet Collection (l'album), en se faisant toute petite
    var tab=document.getElementById('ps-t-collection'), r=carte.getBoundingClientRect(), b=tab&&psVisible(tab)?tab.getBoundingClientRect():null;
    var dx=b?b.left+b.width/2-(r.left+r.width/2):0, dy=b?b.top+b.height/2-(r.top+r.height/2):-80;
    if(typeof carte.animate==='function'){
      carte.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:'translate('+dx+'px,'+dy+'px) scale(.1)',opacity:.1}],{duration:520,easing:'cubic-bezier(.55,0,.75,.2)',fill:'forwards'});
      ov.animate([{opacity:1},{opacity:0}],{duration:520,fill:'forwards'});
    }
    setTimeout(function(){
      ov.remove();
      if(tab&&tab.isConnected){tab.classList.remove('ps-recoit');void tab.offsetWidth;tab.classList.add('ps-recoit')}
      setTimeout(psCarteSuivante,140);
    },530);
  },tien);
}
function psTicDemarrer(){if(PSU.tic)return;PSU.tic=setInterval(psTicMaj,1000)}
function psTicMaj(){
  if(typeof currentView==='undefined'||currentView!=='commu'||soc.onglet!=='pass'||!document.getElementById('ps')){clearInterval(PSU.tic);PSU.tic=0;psCofQuitter();document.documentElement.classList.remove('ps-ici');return}
  document.querySelectorAll('#ps time[data-ps-fin]').forEach(function(el){var k=el.dataset.psFin;if(k==='saison')return;el.textContent=psRebours(k)});
  // minuit : les défis et la vitrine changent
  if(PSU.jour&&PSU.jour!==psAuj()){PSU.jour=psAuj();PS.memo=null;psMajVue()}PSU.jour=psAuj();
  // toutes les 30 s, ce qui a été fait ailleurs (un bilan, une séance relevée) se coche
  PSU.ticN=(PSU.ticN||0)+1;if(PSU.ticN%30===0&&typeof psTachesBientot==='function')psTachesBientot();
}
// La capsule du Pass dans la barre de la Communauté (plein écran) : le sceau, l'alpha vers le niveau suivant, ce qui attend.
function psChipMaj(){
  var b=document.getElementById('cmx-b-pass');if(!b||!psPeut())return;
  var C=psCalc();if(!C)return;var R=psAReclamer();
  // Ton niveau dans l'anneau de l'alpha, et tes Mint’or (comme l'en-tête du Prop Pass) ; le nombre à réclamer est sur l'onglet.
  var h='<span class="ps-chip-an" style="--p:'+C.N.p.toFixed(3)+';--c:'+C.L.c+'" aria-hidden="true"><b>'+C.N.n+'</b></span><span class="ps-chip-t">'+psI('drachme')+'<b>'+psNb(C.P.dr)+'</b></span>'+(R.n?'<i class="ps-chip-p" aria-hidden="true"></i>':'');
  if(b.dataset.h!==h){b.innerHTML=h;b.dataset.h=h}
  b.setAttribute('aria-label','Minotor Pass : niveau '+C.N.n+', ligue '+C.L.nom+', '+psPl(C.P.dr,'Mint’or','Mint’or')+(R.n?', '+psPl(R.n,'récompense')+' à réclamer':''));
  b.setAttribute('data-tip','Minotor Pass · niveau '+C.N.n+' · '+psPl(C.P.dr,'Mint’or','Mint’or'));
  b.classList.toggle('on',typeof soc!=='undefined'&&soc.onglet==='pass');
}
function psTabBadge(){
  var b=document.querySelector('#cm-tabs button[data-t="pass"]');if(!b||!psPeut())return;
  var R=psAReclamer(), em=b.querySelector('.cm-tab-n');
  // le Pass ouvert : sa pastille se tait (ses onglets et « Tout réclamer » le disent déjà ; elles ne s'empilent pas)
  var ici=typeof soc!=='undefined'&&soc.onglet==='pass';
  if(em){em.textContent=R.n?(R.n>9?'9+':String(R.n)):'';em.hidden=!R.n||ici}
  b.setAttribute('aria-label','Minotor Pass'+(R.n?', '+psPl(R.n,'récompense')+' à réclamer':''));
}

/* ═══ L'ENTRÉE DANS LA COMMUNAUTÉ ═══ */
(function(){
  // La capsule dans la barre de la Communauté en plein écran (avant la recherche).
  if(typeof cmxMonter==='function'){var bM=cmxMonter;cmxMonter=function(){
    var r=bM.apply(this,arguments);
    try{var d=document.querySelector('#cmx-barre .cmx-d'), q=document.getElementById('cmx-b-rech');
      if(d&&!document.getElementById('cmx-b-pass')){var b=document.createElement('button');b.type='button';b.id='cmx-b-pass';b.className='cmx-pass';b.setAttribute('data-tip','Minotor Pass');b.onclick=function(){psOuvrir()};d.insertBefore(b,q||d.firstChild);psChipMaj()}}catch(e){}
    return r}}
  // La pastille de la rubrique et la capsule suivent chaque rendu de la Communauté.
  if(typeof cmTabsMaj==='function'){var bT=cmTabsMaj;cmTabsMaj=function(){var r=bT.apply(this,arguments);try{psTabBadge();psChipMaj()}catch(e){}return r}}
  // La Communauté entre en plein écran ou en sort (sa barre remplace celle de l'app) : la barre du Pass se recale dessous.
  ['cmxEntrer','cmxSortir'].forEach(function(f){var b=window[f];if(typeof b!=='function')return;
    window[f]=function(){var r=b.apply(this,arguments);try{if(document.getElementById('ps')&&psCmxH())psPlqSuivre()}catch(e){}return r}});
  // Une notification du Pass (le niveau qui monte, un insigne gagné) : ce qu'elle dit, où elle mène.
  if(typeof ntfContenu==='function'){var bC=ntfContenu;ntfContenu=function(x){
    if(x&&x.t==='pass'&&x.quoi==='insigne'){var I=typeof psInsInfo==='function'?psInsInfo(x.ins):null;
      // la relique de la ligue finale n'est pas une place du Classement : elle dit la fin de la saison
      if(I&&I.k==='lg')return {t:'Fin de saison',b:'La saison '+esc(I.per.replace(/^Saison /,''))+' se referme : ta <b>'+esc(I.titre.charAt(0).toLowerCase()+I.titre.slice(1))+'</b> et ton bilan de saison t’attendent dans le Minotor Pass.',a:['pass','saison']};
      return {t:'Insigne',b:'<b>'+esc(I?I.nom:'Un insigne')+'</b> dans le Classement de l’alpha. Ton insigne t’attend dans le Minotor Pass, avec tes succès.',a:['pass','succes']}}
    if(x&&x.t==='pass'){var L=psLigue(x.n||1);return {t:'Niveau '+(x.n||''),b:'Tu passes au <b>niveau '+(x.n||'')+'</b> de la saison '+esc(psSaison().nom)+' (ligue '+L.nom+'). Tes récompenses t’attendent dans le Minotor Pass.',a:['pass']}}
    return bC.apply(this,arguments)}}
  // La feuille de fin de saison ouverte : aucune bulle par-dessus (elle ne couvre pas son haut ; la notification reste dans la
  // cloche), comme pour les autres fenêtres de l'app.
  if(typeof notifBullesPossibles==='function'){var bNB=notifBullesPossibles;notifBullesPossibles=function(){if(document.documentElement.classList.contains('ps-fin-on'))return false;return bNB.apply(this,arguments)}}
  // Échap pendant qu'une fenêtre du Pass s'ouvre (l'ouverture d'un coffre, la feuille de fin de saison) : c'est elle qui se ferme,
  // jamais la Communauté en plein écran. Son clavier (plein.js, sur window, avant celui du Pass) ne voyait pas encore une fenêtre
  // à l'opacité de son premier fondu : il quittait la Communauté et laissait la fenêtre ouverte, la page figée, sur une vue cachée.
  if(typeof cmxCouvert==='function'){var bCv=cmxCouvert;cmxCouvert=function(){var h=document.documentElement.classList;if(h.contains('ps-ouv-on')||h.contains('ps-fin-on'))return true;return bCv.apply(this,arguments)}}
  if(typeof notifAller==='function'){var bA=notifAller;notifAller=function(type,id){if(type==='pass'){if(typeof notifFermer==='function')notifFermer();
    psOuvrir(id&&PS_ONGLETS.some(function(o){return o[0]===id})?id:'saison');return}return bA.apply(this,arguments)}}
  // Mon profil (la Communauté) : la carte de trader, à côté de l'Aperçu.
})();
