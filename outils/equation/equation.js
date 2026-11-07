/* ══════════════════════════════════════════════════════════════════
   L'ÉQUATION DU RISQUE — le tableau de bord d'avant séance (#eq), v2 « le fond »
   Les douze paramètres (RISK_PARAMS : noms et trois niveaux, du pire au meilleur) se
   remplissent seuls — niveau, valeur et surtout le pourquoi : les chiffres lus, la
   source, l'heure de la donnée — et restent modifiables d'un clic ; une valeur changée
   à la main n'est plus jamais écrasée (« Ta saisie ↺ » rend l'automatique).
   Ta forme (16 octobre 2026) d'abord : le seul paramètre que personne ne lit pour toi (en forme, pas au
   top, pas en état). Elle ne compte pas de points : elle passe avant le feu (eqFeuForme).
   Huit paramètres sont notés (0, 1 ou 2 : un score ramené sur 20) ; dynamique et matelas ne
   se notent pas : ce sont des conditions d'entrée, non négociables ; la branche de l'arbre
   non plus : c'est un conseil, compte par compte (quelle branche attendre aujourd'hui) ; ni la
   tendance au carnet : une indication sur le marché, sans niveau (une fiche v3 la notait).
   Quatre paramètres se lisent compte par compte (amplitude, heure, clip size, branche) :
   la tuile prend le plus faible des comptes visés, et chaque compte a son propre feu.
   Le moteur (eqCalc*) : des fonctions pures, testées directement. « La semaine
   précédente, les deux derniers jours comptant plus » = les cinq dernières séances
   terminées avant le jour de l'équation, pondérées 1, 1, 1, P, P (P : réglage expert).
   Le marché de référence est celui de la stratégie du trader (EQ_MARCHES : Nasdaq,
   S&P 500, Dow, Russell 2000, pétrole, or) ; s'il manque, son micro, puis un indice voisin.
   Le feu se calcule d'abord sans le clip (qui en dépend, comme le conseil de branche), puis avec.
   Une lecture des données, jamais une prédiction, et jamais un conseil d'achat ou de vente :
   la stratégie est contrarienne, la tendance se lit sans sens.
   « Ta stratégie » (data.eqProfil) : cinq questions en langage de trader — le marché,
   l'amplitude de base, les heures, l'arbre, les annonces — posées à la première ouverture ;
   les seuils (EQ_STRAT_DEF) en découlent en coulisse (eqStratDe). Les deux admins gardent
   les seuils un par un sous « Réglages experts » (surcharges : data.eqStrat).
   La branche de l'arbre : Tn = entrer en contrarien après la n-ième séquence amplitude →
   dynamique → matelas ; plus tard = plus sûr. Le conseil = la branche à attendre aujourd'hui.
   L'amplitude : le seuil d'un compte = ta base × la semaine × son type × son avancement.
   L'écran (16 octobre 2026, « une image vaut mille mots ») : le haut (le feu en trois lampes, la
   taille, le score dans l'anneau, « Valider mon plan » et « Refaire mon équation », et depuis le 31
   octobre 2026 ton plan en quatre réponses, puis « Ton plan, compte par compte »), puis un voyant par paramètre, rangés en cinq familles (EQ_FAM : toi, le marché,
   le moment, tes comptes, à chaque entrée ; la couleur d'une famille ne va qu'à ses tuiles
   d'icône, jamais à un état) dans un seul ordre (EQ_ORDRE) ; tes comptes aujourd'hui, l'avis,
   l'historique. Un voyant ouvre sa fiche par-dessus la page (eqVoir : l'instrument « Lu pour
   toi », les trois niveaux, les comptes, le détail) ; le chemin (eqMode('pas')) pose une
   question par écran, ta forme d'abord, et finit sur ton feu.
   Sources : api/equation (NQ en séances et en 5 min, VXN, VIX, pétrole, semis, taux,
   dollar, nuit asiatique, MSCI AC Far East, poids lourds, Fed, fed funds), api/agenda
   (l'agenda, sinon MACRO_CAL), api/fil (titres, chiffres tombés : mtResultat), et
   ce que le trader a déjà dans l'app (séances, carnets, Discipline, comptes). Repli :
   api/marche (cotes, niveaux), comme autrefois.
   Données : data.eqProfil = {v:1, marche, ampMin (la base, en unités de prix du marché),
   heures:{sessions:[…], perso:[{de, a}…]} (l'ancienne forme {type, de, a} se relit),
   arbre:{challenge, funded, live} (1 à 4), annonces, maj, passe?} ; data.eqStrat (surcharges des
   admins, avec _marche) ; data.rituals[iso] = {v:5, marche, eq:{id:texte, avis}, accs, n:{id:{niv,
   val, note, auto, man, nivMan, src, pq}}, cpt:{nom:{amplitude:{val, man, c}, clipsize:{val, man,
   c}, branche:{c, au}}}, avisAuto, posee, poseeDsc, score (sur 20), feu}. Les horaires vont dans
   la Discipline (data.risk.comptes[nom].horaires). Les fiches d'avant restent lisibles et gardent
   leur score : sans v (douze paramètres, sur 24 ; leur sens du jour compris), v:2 (dix
   paramètres sur 20, la branche notée {t, man, c} ou {niv}), v:3 (neuf, la tendance au carnet
   notée), v:4 (huit, sans ta forme : son feu ne l'attend pas). Points d'entrée : ouvrirRituel(jour),
   fermerRituel().
   ══════════════════════════════════════════════════════════════════ */
var EQ={ouvert:false,k:null,f:null,mode:'tab',pas:0,auto:{},ctx:null,preFeu:null,tNote:null,tToast:null,vu:null,timer:null,
  ouv:{},plus:{},grOuv:{},notes:{},hAjout:null,hAjoutG:null,strat:false,avisEd:false,navOn:null,navLock:null,hautVu:true,finVu:null,guide:false,io:null,ioH:null,flash:null,
  cfg:null,mk:null,voir:null,cjOuv:false,lots:{},depOuv:false,depPlus:false,
  src:{marche:{e:'',t:0,m:null},mk:{},agenda:{e:'',t:0,evts:null},fil:{e:'',t:0,titres:null},cotes:{e:'',t:0,c:null},niveaux:{e:'',t:0,n:null}}};
var EQ_LOCK=['dynamique','matelas'];
var EQ_CPT=['amplitude','heure','clipsize','branche'];
/* Les paramètres notés : huit ; la branche est un conseil, la tendance au carnet une indication. Les fiches v3 en notaient
   neuf (la tendance comprise), les v2 dix (la branche aussi). Ta forme (v5, 16 octobre 2026 ; choix de l'utilisateur : « il
   manque une donnée à choisir dans l'équation, c'est la fatigue, malade ») ne s'additionne pas : elle passe avant le feu
   (eqFeuForme) — en forme, le feu ne change pas ; pas au top, il ne dépasse pas la prudence ; pas en état, c'est le stop. */
var EQ_NOTES=['amplitude','retracement','jour','heure','volatilite','clipsize','position','macro'];
var EQ_NOTES_V3=['amplitude','retracement','jour','heure','volatilite','carnet','clipsize','position','macro'];
var EQ_NOTES_V2=['amplitude','retracement','jour','heure','volatilite','carnet','clipsize','position','branche','macro'];
// Les conseils : lus compte par compte, ni notés ni non négociables.
var EQ_CONSEIL=['branche'];
// Les indications (choix de l'utilisateur, 14 octobre 2026 : « la tendance au carnet est seulement une indication, pas un
// souci potentiel ») : une lecture du marché, sans niveau, ni dans le score ni dans le feu.
var EQ_INDIC=['carnet'];
// Ces listes (comme EQ_LOCK et les familles) suivent la stratégie de la fiche affichée (eqStAppliquer, strategies.js) ; une
// fiche d'avant les stratégies garde celles d'origine.
var EQ_CONSEIL_ORIG=EQ_CONSEIL.slice(),EQ_INDIC_ORIG=EQ_INDIC.slice();
var EQ_FEUX={
  vert:{nom:'Feu vert',taille:'Taille normale',court:'Vert',
    phrase:'Les conditions sont réunies : tu trades ton plan, à ta taille habituelle.'},
  prudence:{nom:'Prudence',taille:'Demi-taille',court:'Prudence',
    phrase:'Des points faibles : divise ta taille par deux et ne prends que tes setups les plus clairs.'},
  stop:{nom:'Stop',taille:'On ne trade pas',court:'Stop',
    phrase:'Trop de voyants au rouge : aujourd’hui, la meilleure position est de ne pas en avoir.'}
};
var EQ_META={
  forme:{i:'coeur',src:'Toi'},
  amplitude:{i:'amplitude',src:'Marché'},dynamique:{i:'eclair'},matelas:{i:'matelas'},
  retracement:{i:'retour',src:'Marché'},jour:{i:'calendrier',src:'Tes séances'},heure:{i:'horloge',src:'Tes horaires'},
  volatilite:{i:'vague',src:'Volatilité · ATR'},carnet:{i:'carnet',src:'Marché'},clipsize:{i:'pile',src:'Tes comptes'},
  position:{i:'cible',src:'Marché'},branche:{i:'branche',src:'Tes comptes'},macro:{i:'globe',src:'Agenda · marchés'}
};
var EQ_LOCK_TXT={
  dynamique:{regle:'Pas de dynamique, pas d’entrée.',exige:'Exigée à chaque entrée',dsc:'Dynamique présente à chaque entrée',
    dit:'Elle se lit au moment d’entrer, sur le graphique : un mouvement rapide, pas une dérive.'},
  matelas:{regle:'Pas de matelas, pas d’entrée.',exige:'Exigé à chaque entrée',dsc:'Matelas présent à chaque entrée',
    dit:'La correction du vendeur qui forme le matelas : sans elle, on n’entre pas.'}
};
var EQ_ICO={
  amplitude:'<path d="M3 12h3l3-7 4 14 3-7h5"/>',eclair:'<path d="M13 3L5 13.5h6L10 21l8-10.5h-6z"/>',
  matelas:'<path d="M3 16h18M5 16v-4a3 3 0 013-3h8a3 3 0 013 3v4"/><path d="M5 19v-3M19 19v-3"/>',
  retour:'<path d="M4 17c3-9 9-12 16-9"/><path d="M15 4l5 4-4.5 4"/>',
  calendrier:'<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  horloge:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  vague:'<path d="M3 12c2.5-5 4.5-5 7 0s4.5 5 7 0 3-3 4-2"/>',
  carnet:'<path d="M6 4h12v16H6z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  pile:'<path d="M4 8l8-4 8 4-8 4-8-4z"/><path d="M4 12l8 4 8-4M4 16l8 4 8-4"/>',
  cible:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8"/>',
  branche:'<path d="M12 21V9"/><path d="M12 13l-5-4M12 10l5-4"/><circle cx="7" cy="8" r="1.6"/><circle cx="17" cy="5" r="1.6"/><circle cx="12" cy="7" r="1.6"/>',
  globe:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.6 2.6 14.4 0 17M12 3.5c-2.6 2.6-2.6 14.4 0 17"/>',
  equation:'<path d="M5 8h6M8 5v6M13 8h6M5 16h6M13 15h6M13 18h6"/>',
  x:'<path d="M6 6l12 12M18 6L6 18"/>',ok:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  auto:'<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/><circle cx="12" cy="12" r="3"/>',
  retablir:'<path d="M4 12a8 8 0 108-8 8.2 8.2 0 00-5.7 2.3L4 8.5"/><path d="M4 4v4.5h4.5"/>',
  pas:'<path d="M5 6h14M5 12h9M5 18h5"/><path d="M17 15l3 3-3 3"/>',grille:'<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  plume:'<path d="M20 4c-6 0-11 4.5-12 11l-3 5"/><path d="M8 15c4 0 8-2 10-7"/>',lien:'<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>',
  bouclier:'<path d="M12 3l8 3v6c0 4.6-3.4 8.3-8 9-4.6-.7-8-4.4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  moins:'<path d="M5 12h14"/>',plus:'<path d="M12 5v14M5 12h14"/>',fleche:'<path d="M5 12h14M13 6l6 6-6 6"/>',retourG:'<path d="M19 12H5M11 6l-6 6 6 6"/>',
  histo:'<path d="M4 19h16M6 16V10M10 16V7M14 16v-4M18 16V5"/>',
  cadenas:'<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 018 0v2.5"/><path d="M12 14.5v2.5"/>',
  reglage:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  chevron:'<path d="M6 9l6 6 6-6"/>',alerte:'<path d="M12 3.5l9 16H3z"/><path d="M12 10v4.5M12 17.5v.3"/>',
  hausse:'<path d="M5 17l6-6 4 4 5-7"/><path d="M15 8h5v5"/>',baisse:'<path d="M5 7l6 6 4-4 5 7"/><path d="M15 16h5v-5"/>',plat:'<path d="M4 12h16M15 7l5 5-5 5"/>',
  bougies:'<path d="M7 3.5v17M17 3.5v17"/><rect x="4.5" y="7" width="5" height="8.5" rx="1.2"/><rect x="14.5" y="9.5" width="5" height="6.5" rx="1.2"/>',
  sablier:'<path d="M6.5 3.5h11M6.5 20.5h11"/><path d="M8 3.5c0 4.6 8 5.4 8 8.5s-8 3.9-8 8.5M16 3.5c0 4.6-8 5.4-8 8.5s8 3.9 8 8.5"/>',
  portefeuille:'<rect x="3.5" y="6.5" width="17" height="13" rx="3"/><path d="M3.5 10.5h17M15.5 15h2"/><path d="M6.5 6.5V5.6a1.5 1.5 0 011.9-1.4l8.6 2.3"/>',
  info:'<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8v.4"/>',
  cloche:'<path d="M6 16.5V11a6 6 0 0112 0v5.5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 004 0"/>',
  pause:'<rect x="6.5" y="5" width="3.6" height="14" rx="1.2"/><rect x="13.9" y="5" width="3.6" height="14" rx="1.2"/>',
  crayon:'<path d="M4 20h4L19.5 8.5l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
  boussole:'<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  lune:'<path d="M19.5 14.6A8 8 0 019.4 4.5a8 8 0 1010.1 10.1z"/>',
  coeur:'<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0112 7.2a4.3 4.3 0 017.5 2.6C19.5 15.4 12 20 12 20z"/>',
  refaire:'<path d="M20 12a8 8 0 01-13.7 5.6"/><path d="M4 12a8 8 0 0113.7-5.6"/><path d="M17.5 3v3.6h-3.6M6.5 21v-3.6h3.6"/>',
  chemin:'<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h6a3 3 0 000-6h-4a3 3 0 010-6h6"/>'
};
/* Ta forme (16 octobre 2026) : le seul paramètre que personne ne lit pour toi. Du pire au meilleur, comme RISK_PARAMS. Elle
   ne compte pas de points : elle passe avant le feu. En forme, le feu ne change pas ; pas au top, il ne dépasse pas la
   prudence (demi-taille) ; pas en état, il passe au stop (aucune entrée). */
var EQ_FORME_P={id:'forme',name:'Ta forme',hint:'Comment tu te sens aujourd’hui : reposé, fatigué, malade… Seul toi peux le dire.',
  opts:['Pas en état','Pas au top','En forme']};
var EQ_FORME_DIT=[['malade, épuisé, contrarié','Stop : aucune entrée aujourd’hui'],['fatigué, stressé, mal dormi','le feu ne dépasse pas Prudence : demi-taille au plus'],['reposé, concentré','le feu ne change pas']];
/* ══════════ Les familles : cinq sections, chacune sa couleur d'identité ══════════
   Une couleur de famille ne dit jamais un état : le vert, l'ambre et le rouge restent ceux du niveau et
   du feu (l'or, celui de l'action principale), et pas de turquoise ; elle ne va qu'aux tuiles d'icône.
   Teintes vérifiées (OKLab, CIEDE2000) : au moins 19 d'écart entre deux familles, 20 face au rouge et au
   cyan ; contraste d'au moins 6,8:1 sur le fond des tuiles. L'ordre des familles est celui de toute la
   page : les voyants, le sommaire, la fiche (‹ ›), le chemin et l'avis. */
/* Toi (16 octobre 2026) : la pêche abricot #FFB89C — la planche montrait un havane, trop près de l'ambre « à surveiller » et de
   l'or ; une pêche plus rose (#FFB4A2, teinte 12°) se lisait comme un rouge clair. Celle-ci (teinte 17°) reste à 20 au moins
   (CIEDE2000) de toutes les familles et de tous les états — 20,1 de l'ambre, 23,8 du rouge —, 7,1:1 sur sa tuile. */
var EQ_FAM=[
  {id:'toi',nom:'Toi',court:'Toi',c:'#FFB89C',i:'coeur',ids:['forme'],
    dit:'Ta forme du jour : seul toi peux la dire, et elle passe avant tout le reste.'},
  {id:'marche',nom:'Le marché',court:'Marché',c:'#4D9DFF',i:'bougies',ids:['amplitude','retracement','volatilite','carnet','position'],
    dit:'Ce que fait le Nasdaq : l’ampleur des mouvements, les retours, la peur, la tendance et le prix.'},
  {id:'moment',nom:'Le moment',court:'Moment',c:'#A98BFF',i:'sablier',ids:['jour','macro','heure'],
    dit:'Quand tu trades : ton jour de la semaine, l’agenda macro et tes heures.'},
  {id:'comptes',nom:'Tes comptes',court:'Comptes',c:'#F26BC9',i:'portefeuille',ids:['clipsize','branche'],
    dit:'Ce que tu engages, compte par compte : ta taille, et la branche à attendre.'},
  {id:'entree',nom:'À chaque entrée',court:'Entrée',c:'#C5CBD5',i:'cadenas',ids:['dynamique','matelas'],lock:true,
    dit:'Non négociables et non notés : ils se lisent sur le graphique, au moment d’entrer.'}
];
var EQ_ORDRE=[],EQ_FAM_DE={};
EQ_FAM.forEach(function(F){F.ids.forEach(function(id){EQ_ORDRE.push(id);EQ_FAM_DE[id]=F})});
function eqFam(id){return EQ_FAM_DE[id]||EQ_FAM[0]}
// La phrase d'une famille : celle du marché nomme le marché de ta stratégie.
function eqFamDit(F){return F.id==='marche'?'Ce que fait '+eqMk().de+' : l’ampleur des mouvements, les retours, la peur, la tendance et le prix.':F.dit}
function eqIco(k){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+(EQ_ICO[k]||'')+'</svg>'}
function eqE(s){return typeof esc==='function'?esc(s):String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function eqAuj(){return typeof todayISO==='function'?todayISO():new Date().toISOString().slice(0,10)}
function eqDecale(iso,n){var d=new Date(iso+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
// La journée de l'équation, dite depuis aujourd'hui : « aujourd’hui », « demain », « hier », sinon « ce jour-là ».
function eqCeJour(k){var a=eqAuj();k=k||EQ.k;return k===a?'aujourd’hui':k===eqDecale(a,1)?'demain':k===eqDecale(a,-1)?'hier':'ce jour-là'}
// « de » devant un nom, élidé devant une voyelle ou un h : « Taille normale d’Apex EOD 50K », « de Tradeday 50K #1 ».
function eqDe(n){n=String(n==null?'':n);return (/^[aeiouhàâäéèêëîïôöùûüœæ]/i.test(n)?'d’':'de ')+n}
function eqDow(iso){return new Date(String(iso).slice(0,10)+'T12:00:00Z').getUTCDay()}
function eqDate(iso,o){return new Date(iso+'T12:00:00Z').toLocaleDateString('fr-FR',Object.assign({timeZone:'UTC'},o||{weekday:'long',day:'numeric',month:'long'}))}
function eqPlur(n,s,p){return n+' '+(n>1?(p||s+'s'):s)}
function eqNum(v,d){return Number(v).toLocaleString('fr-FR',{minimumFractionDigits:d||0,maximumFractionDigits:d||0})}
// Un prix : sans décimales au-delà de 10 000 (le Nasdaq, le Dow), sinon au centime (l'ES au quart de point, le pétrole, l'or).
function eqPx(v){return Number(v).toLocaleString('fr-FR',{maximumFractionDigits:Math.abs(v)>=10000?0:2})}
function eqPx2(v){return Number(v).toLocaleString('fr-FR',{minimumFractionDigits:0,maximumFractionDigits:2})}
function eqSig(v,d){var r=Number(v);return (r>0?'+':r<0?'−':'')+eqNum(Math.abs(r),d||0)}
function eqPctS(v,d){return v==null||!isFinite(v)?'—':eqSig(v,d==null?1:d)+' %'}
function eqUsd(v){var r=Math.round(v);return (r>0?'+':r<0?'−':'')+'$'+Math.abs(r).toLocaleString('en-US')}
function eqNorm(t){return String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim()}
function eqCalme(){return document.documentElement.classList.contains('v2-calme')||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}
var EQ_FMT={};
function eqParts(ms,tz){
  var f=EQ_FMT[tz]||(EQ_FMT[tz]=new Intl.DateTimeFormat('en-US',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',weekday:'short'}));
  var p={};f.formatToParts(new Date(ms)).forEach(function(x){p[x.type]=x.value});
  return {iso:p.year+'-'+p.month+'-'+p.day,h:(+p.hour)%24,mi:+p.minute,wd:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(p.weekday)};
}
function eqHM(ms){var p=eqParts(ms,'Europe/Paris');return (p.h<10?'0':'')+p.h+':'+(p.mi<10?'0':'')+p.mi}
function eqMn(hm){var p=String(hm).split(':');return (+p[0])*60+(+p[1]||0)}
function eqHm(m){m=((Math.round(m)%1440)+1440)%1440;var h=Math.floor(m/60),mi=m%60;return (h<10?'0':'')+h+':'+(mi<10?'0':'')+mi}
/* Les paramètres tels que l'équation les montre : RISK_PARAMS (index.html, aussi le journal du jour
   d'une séance), avec deux retouches propres à l'équation — la branche (un conseil aujourd'hui, sans note ;
   une fiche v2 la notait sur le conseil : trop tôt, un cran tôt, bonne branche) et la tendance, lue sans sens.
   Une fiche d'avant (sur 24) garde les mots d'autrefois : c'est avec eux que ses textes se relisent (eqLire). */
var EQ_PAR_V2={
  branche:{opts:['Trop tôt','Un cran tôt','Bonne branche'],hint:'Le moment où tu entres en contrarien : après la 1re, 2e, 3e ou 4e séquence amplitude, dynamique, matelas. Plus tard = plus sûr.'},
  carnet:{hint:'La tendance des deux derniers jours, lue sans sens (ta stratégie est contrarienne) : marché équilibré, tendance nette ou à sens unique.'}
};
var EQ_PAR={};
function eqP(id,f){
  if(id==='forme')return EQ_FORME_P;
  f=f||EQ.f;
  var p=RISK_PARAMS.find(function(x){return x.id===id});
  // Une règle d'entrée d'une stratégie, ou une lecture que la stratégie range autrement (strategies.js) : ses mots.
  if(!p)return typeof eqStPar==='function'?eqStPar(id,f)||undefined:undefined;
  var ps=typeof eqStPar==='function'&&!eqAncienne(f)?eqStPar(id,f,p):null;if(ps)return ps;
  if(!EQ_PAR_V2[id])return p;
  if(f&&eqAncienne(f))return p;
  return EQ_PAR[id]||(EQ_PAR[id]=Object.assign({},p,EQ_PAR_V2[id]));
}
function eqNomCompte(n){return typeof nomDe==='function'?nomDe(n):n}
function eqPhase(a){return (a.phase||'challenge')==='funded'?(typeof estLive==='function'&&estLive(a)?'live':'funded'):'challenge'}
/* La section d'un compte dans les listes (« Reporter sur », les lignes par compte, tes comptes aujourd'hui, l'avis) : un compte
   démo forme la sienne, « Démo », après les comptes réels (outils/demo/) ; ses calculs restent ceux d'un challenge (eqPhase). */
function eqSect(a){return typeof estDemo==='function'&&estDemo(a)?'demo':eqPhase(a)}
function eqDemoK(n){var a=((getUserData()||{}).accounts||{})[n];return typeof estDemo==='function'&&estDemo(a)}
function eqDemoPil(){return typeof jdDemoPil==='function'?jdDemoPil():''}
var EQ_PH={challenge:'Challenge',funded:'Financé',live:'Live',demo:'Démo'};
var EQ_PH_MIN={challenge:'challenge',funded:'financé',live:'live',demo:'démo'};
var EQ_JN=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
function eqMaj1(s){s=String(s||'');return s.charAt(0).toUpperCase()+s.slice(1)}
// Un nom dans une phrase : sa première lettre en minuscule, les sigles gardés (« Déplacement et FVG » → « déplacement et FVG » ;
// « VWAP touchée » reste tel quel).
function eqMin1(s){s=String(s||'');return /^[A-ZÀ-Ý]{2}/.test(s)?s:s.charAt(0).toLowerCase()+s.slice(1)}

/* ── L'heure : New York et Paris, sans Intl par barre ──
   Le décalage d'un fuseau est lu une fois par jour (à midi UTC) et gardé : les changements
   d'heure tombent un dimanche, marché fermé. */
var EQ_OFF={};
function eqOff(tz,ms){
  var j=Math.floor(ms/864e5),c=tz+'|'+j;
  if(EQ_OFF[c]==null){var mid=j*864e5+432e5,p=eqParts(mid,tz);EQ_OFF[c]=Math.round((Date.UTC(+p.iso.slice(0,4),+p.iso.slice(5,7)-1,+p.iso.slice(8,10),p.h,p.mi)-mid)/60000)}
  return EQ_OFF[c];
}
// Une barre (secondes) à New York : date et minutes depuis minuit.
function eqNyDe(s){var ms=s*1000,x=new Date(ms+eqOff('America/New_York',ms)*60000);return {d:x.toISOString().slice(0,10),m:x.getUTCHours()*60+x.getUTCMinutes()}}
// L'instant (ms) d'une heure locale d'un fuseau, un jour donné.
function eqUtcDe(iso,min,tz){var mid=Date.UTC(+iso.slice(0,4),+iso.slice(5,7)-1,+iso.slice(8,10),12);return mid-432e5+min*60000-eqOff(tz,mid)*60000}
function eqParisMin(ms){var x=new Date(ms+eqOff('Europe/Paris',ms)*60000);return x.getUTCHours()*60+x.getUTCMinutes()}
// Une heure de New York, ce jour-là, en heure de Paris (minutes).
function eqNyVersParis(iso,minNy){return eqParisMin(eqUtcDe(iso,minNy,'America/New_York'))}

/* ══════════ Les marchés de ta stratégie ══════════
   Les six de l'onboarding, chacun avec son micro. Pour chacun :
   — le contrat de Yahoo (y), ses indices de volatilité dans l'ordre de préférence (vol : le sien, puis le VIX
     pour les indices boursiers ; le RVX n'est plus servi par Yahoo, le Russell 2000 lit alors le VIX) ;
   — l'amplitude de base conseillée (amp, en unités de prix), à la même échelle que les 60 pts du NQ : la même
     part du range quotidien moyen. Relevé du 9 octobre 2026 (ATR sur 250 séances, rapport au NQ) : ES 0,176,
     YM 1,25, RTY 0,10, CL 0,0082, GC 0,24 → 10,6 pts, 75 pts, 6,1 pts, 0,49 $, 14 pts ; ramenés à un chiffre rond
     du marché : ES 10 (de 9,4 à 11,6 selon la fenêtre, de 60 séances à deux ans), YM 75, RTY 6, CL 0,50 $ (50 ticks),
     l'or 12 (après une année hors norme, pris sur deux ans : 11,6). Le pas du réglage (pas), ses bornes, l'unité
     qui parle à un trader de ce marché (u et mult : des points ; des ticks pour le pétrole) et la valeur d'un
     point par contrat et en micro (usd, usdM) ;
   — le tick, le pas d'arrondi du seuil (seuilPas), les seuils en points absolus ramenés à ce marché : le repli
     minimal compté (retPb, 5 pts sur le NQ) et l'écart des chiffres ronds de « Où on se situe » (rond, 100 pts) ;
   — sa séance principale à New York (ouv, clo : 9 h 30 → 16 h pour les indices, 9 h → 14 h 30 pour le pétrole,
     8 h 20 → 13 h 30 pour l'or) : la séance des calculs, l'ouverture des heures conseillées et du prime time ;
   — le poids, dans le contexte macro, de ce qui est propre au Nasdaq (poids lourds, semi-conducteurs) et du
     pétrole : 1 = comme pour le Nasdaq, 0 = ne compte pas (le pétrole pour le pétrole lui-même ; la tech pour
     le pétrole et l'or). Entre les deux, il faut un mouvement plus fort pour peser (seuil ÷ poids) : la part
     des huit poids lourds dans l'indice (S&P ≈ 3/4 de celle du Nasdaq, Dow ≈ 1/3, Russell : aucun, l'humeur
     seulement), la place des semi-conducteurs, et l'or qui ne lit le pétrole qu'à moitié (l'inflation).
   Les valeurs du NQ sont celles d'avant la stratégie. */
var EQ_MARCHES=[
  {id:'NQ',micro:'MNQ',nom:'Nasdaq 100',de:'le Nasdaq',y:'NQ=F',vol:['VXN','VIX'],amp:60,pas:5,min:10,max:400,u:'pts',mult:1,dec:0,usd:20,usdM:2,
    tick:.25,seuilPas:5,retPb:5,rond:100,rondPas:25,ouv:570,clo:960,poids:{carte:1,semis:1,petrole:1},ouvNom:'Ouverture US',seanceNom:'Toute la séance US'},
  {id:'ES',micro:'MES',nom:'S&P 500',de:'le S&P 500',y:'ES=F',vol:['VIX','VXN'],amp:10,pas:1,min:2,max:80,u:'pts',mult:1,dec:2,usd:50,usdM:5,
    tick:.25,seuilPas:1,retPb:1,rond:25,rondPas:5,ouv:570,clo:960,poids:{carte:.75,semis:.5,petrole:1},ouvNom:'Ouverture US',seanceNom:'Toute la séance US',fil:/\b(s&p|spx|spy)\b/i},
  {id:'YM',micro:'MYM',nom:'Dow Jones',de:'le Dow Jones',y:'YM=F',vol:['VXD','VIX'],amp:75,pas:5,min:10,max:500,u:'pts',mult:1,dec:0,usd:5,usdM:.5,
    tick:1,seuilPas:5,retPb:6,rond:100,rondPas:25,ouv:570,clo:960,poids:{carte:.35,semis:.2,petrole:1},ouvNom:'Ouverture US',seanceNom:'Toute la séance US',fil:/\b(dow|djia|industrials?)\b/i},
  {id:'RTY',micro:'M2K',nom:'Russell 2000',de:'le Russell 2000',y:'RTY=F',vol:['RVX','VIX'],amp:6,pas:1,min:1,max:50,u:'pts',mult:1,dec:1,usd:50,usdM:5,
    tick:.1,seuilPas:1,retPb:.5,rond:10,rondPas:2.5,ouv:570,clo:960,poids:{carte:.25,semis:.25,petrole:1},ouvNom:'Ouverture US',seanceNom:'Toute la séance US',fil:/\b(russell|small.?caps?|regional banks?)\b/i},
  {id:'CL',micro:'MCL',nom:'Pétrole brut',de:'le pétrole',y:'CL=F',vol:['OVX'],amp:.5,pas:.05,min:.05,max:3,u:'ticks',mult:100,dec:0,usd:1000,usdM:100,
    tick:.01,seuilPas:.05,retPb:.04,rond:1,rondPas:.25,ouv:540,clo:870,poids:{carte:0,semis:0,petrole:0},ouvNom:'Ouverture du pétrole',seanceNom:'Toute la séance de New York',
    forts:/crude oil inventories/i,fil:/\b(brent|wti|eia|inventor|barrels?|refiner|hormuz|iran|saudi|russia)/i},
  {id:'GC',micro:'MGC',nom:'Or',de:'l’or',y:'GC=F',vol:['GVZ'],amp:12,pas:1,min:1,max:100,u:'pts',mult:1,dec:1,usd:100,usdM:10,
    tick:.1,seuilPas:1,retPb:1,rond:25,rondPas:5,ouv:500,clo:810,poids:{carte:0,semis:0,petrole:.5},ouvNom:'Ouverture de l’or',seanceNom:'Toute la séance de New York',
    fil:/\b(gold|bullion|silver|safe.?haven|central banks?|dollar)/i}
];
/* Les seuils de volatilité de chaque indice, à son échelle : extrême et endormi aux mêmes rangs que le VXN 30 / 16
   et le VIX 26 / 13 sur cinq ans de clôtures (86,5 % et 3,5 % des séances) : VXD 22,5 / 11,5, OVX 54 / 27, GVZ 25 / 12 ;
   RVX 34 / 17 (estimé : le RVX vaut d'ordinaire 1,3 fois le VIX). */
var EQ_VOLX={
  VXN:{ext:30,end:16,de:'Nasdaq 100'},VIX:{ext:26,end:13,de:'S&P 500'},VXD:{ext:22.5,end:11.5,de:'Dow Jones'},
  RVX:{ext:34,end:17,de:'Russell 2000'},OVX:{ext:54,end:27,de:'pétrole'},GVZ:{ext:25,end:12,de:'or'}
};
function eqMarche(id){var x=String(id||'').toUpperCase();return EQ_MARCHES.find(function(m){return m.id===x})||EQ_MARCHES[0]}
// Le marché d'un symbole de Yahoo (NQ=F, MNQ=F, ES=F…).
var EQ_MICROS={MNQ:'NQ',MES:'ES',MYM:'YM',M2K:'RTY',MCL:'CL',MGC:'GC'};
function eqMarcheDuSym(sym){var r=String(sym||'').toUpperCase().replace(/=F$/,'');return eqMarche(EQ_MICROS[r]||r)}
function eqMarcheConnu(id){var x=String(id||'').toUpperCase();x=EQ_MICROS[x]||x;return EQ_MARCHES.some(function(m){return m.id===x})?x:null}
// Le marché affiché : celui des données lues (le marché de ta stratégie, ou son repli), sinon celui de ta stratégie.
function eqMk(){return EQ.mk||eqMarche(eqStrat().marche)}
/* Une distance ou une taille dans l'unité du marché : « 65 pts », « 50 ticks », « 1,5 pt ». o = {signe, nu (sans
   l'unité), d (décimales)}. */
function eqPts(v,mk,o){
  mk=mk||eqMk();o=o||{};
  var x=Number(v)*mk.mult,d=o.d!=null?o.d:mk.dec,a=Math.abs(x),s=a.toLocaleString('fr-FR',{maximumFractionDigits:d});
  if(o.signe)s=(x>0?'+':x<0&&s!=='0'?'−':'')+s;
  if(o.nu)return s;
  var un=Number(a.toFixed(d))<2;
  return s+' '+(mk.u==='ticks'?(un?'tick':'ticks'):(un?'pt':'pts'));
}
function eqUnite(mk){mk=mk||eqMk();return mk.u==='ticks'?'ticks':'pts'}
// Ce que vaut un mouvement, en dollars, sur un contrat et sur un micro.

/* ══════════ « Ta stratégie » : cinq réponses, puis tous les seuils en coulisse ══════════
   data.eqProfil : le marché, l'amplitude de base, les heures, l'arbre (la branche de chaque type de compte) et
   les annonces. Les seuils (EQ_STRAT_DEF) gardent les valeurs d'avant la stratégie ; seuls le marché (les seuils en
   points absolus, la volatilité), l'amplitude de base, les heures, l'arbre et les annonces les ajustent
   (eqStratDe). Les deux admins les règlent un par un (« Réglages experts ») : des surcharges dans data.eqStrat,
   avec le marché pour lequel elles ont été posées (_marche). */
var EQ_ANN={
  coupe:{news:90,nom:'Je coupe autour',court:'je coupe autour',dit:'Flat avant et après : l’annonce pèse 90 min après sa sortie, et l’avis te dit de quand à quand rester flat.',av:-5,ap:15},
  reduis:{news:60,nom:'Je réduis ma taille',court:'je réduis ma taille',dit:'Taille réduite autour de l’annonce : elle pèse 60 min après sa sortie, et l’avis te rappelle de quand à quand réduire.',av:-15,ap:15},
  trade:{news:15,nom:'Je les trade',court:'je les trade',dit:'Elle ne pèse que 15 min et ton jour ne perd plus de cran pour elle ; l’avis te rappelle la prudence au moment où elle tombe.',av:-2,ap:2}
};
// Les sessions de tes heures (cochées une à une) ; tes tranches à toi s'y ajoutent.
var EQ_SESSIONS=['ouverture','seance','europe','asie'];
/* Une fenêtre de New York qu'une stratégie conseille (« ny|10:00|11:00 » : la Silver Bullet ; « ny|08:25|09:30 » : les chiffres
   de 8 h 30) : une session comme les autres, ramenée chaque jour à l'heure de Paris (les changements d'heure suivis). */
function eqSessNy(id){return /^ny\|([01]\d|2[0-3]):[0-5]\d\|([01]\d|2[0-3]):[0-5]\d$/.test(String(id||''))}
function eqSessOk(id){return EQ_SESSIONS.indexOf(id)>=0||eqSessNy(id)}
function eqSessRang(id){var i=EQ_SESSIONS.indexOf(id);return i>=0?i:10}
var EQ_TYPES=['challenge','funded','live'];
var EQ_ARBRE_DEF={challenge:1,funded:2,live:3};
function eqHMok(v){return /^([01]\d|2[0-3]):[0-5]\d$/.test(String(v||''))}
function eqArbreNet(a){var o={};EQ_TYPES.forEach(function(t){var v=Math.round(Number(a&&a[t]));o[t]=v>=1&&v<=4?v:EQ_ARBRE_DEF[t]});return o}
/* Tes heures : {sessions:[…], perso:[{de, a}…]} — des sessions (l'ouverture du marché et ses 120 premières minutes,
   toute la séance, la session européenne, la session asiatique de la Discipline) et des tranches à toi, autant qu'il
   en faut. L'ancienne forme {type, de, a} (une seule réponse) se relit. Au moins une session ou une tranche : sinon,
   l'ouverture. */
function eqHeuresNet(h){
  h=h||{};var S=[],T=[];
  if(!Array.isArray(h.sessions)&&!Array.isArray(h.perso)){
    if(h.type==='perso'){var de=eqHMok(h.de)?h.de:'15:30',a=eqHMok(h.a)?h.a:'17:30';if(de===a)a=eqHm(eqMn(de)+120);T.push({de:de,a:a})}
    else if(EQ_SESSIONS.indexOf(h.type)>=0)S.push(h.type);
  }else{
    (h.sessions||[]).forEach(function(x){if(eqSessOk(x)&&S.indexOf(x)<0)S.push(x)});
    (h.perso||[]).forEach(function(x){if(x&&eqHMok(x.de)&&eqHMok(x.a)&&x.de!==x.a&&!T.some(function(y){return y.de===x.de&&y.a===x.a}))T.push({de:x.de,a:x.a})});
  }
  S.sort(function(a,b){return eqSessRang(a)-eqSessRang(b)||(a<b?-1:a>b?1:0)});
  if(!S.length&&!T.length)S=['ouverture'];
  return {sessions:S,perso:T};
}
// La session asiatique, comme dans la Discipline (DSC_SESSIONS : Session Asian, 00:00 → 09:00, heure de Paris).
function eqAsie(){
  var D=typeof DSC_SESSIONS!=='undefined'&&Array.isArray(DSC_SESSIONS)?DSC_SESSIONS.filter(function(x){return /asia/i.test(x[0])})[0]:null;
  return D&&eqHMok(D[1])&&eqHMok(D[2])?{nom:D[0],de:eqMn(D[1]),a:eqMn(D[2]),dit:D[3]||''}:{nom:'Session Asian',de:0,a:540,dit:'Tokyo, Hong Kong et Sydney, pendant la nuit.'};
}
// Une session, un jour donné (minutes de Paris, a > de) : l'ouverture et la clôture suivent les changements d'heure de New York.
function eqSessionTr(id,mk,k){
  mk=mk||EQ_MARCHES[0];k=k||eqAuj();var o=eqNyVersParis(k,mk.ouv),c=eqNyVersParis(k,mk.clo),w;
  if(id==='seance')w={de:o,a:c,nom:mk.seanceNom};
  else if(id==='europe')w={de:540,a:o,nom:'Session européenne'};
  else if(id==='asie'){var A=eqAsie();w={de:A.de,a:A.a,nom:A.nom}}
  else if(eqSessNy(id)){var q=id.split('|');w={de:eqNyVersParis(k,eqMn(q[1])),a:eqNyVersParis(k,eqMn(q[2])),nom:typeof eqNyNom==='function'?eqNyNom(id):'New York '+q[1]+' → '+q[2]}}
  else w={de:o,a:o+120,nom:mk.ouvNom};
  if(!(w.a>w.de))w.a+=1440;
  w.id=id;w.t=eqHm(w.de)+' → '+eqHm(w.a);return w;
}
/* La réunion de tranches (minutes de Paris, a > de, a au-delà de 1440 pour une tranche qui passe minuit) : celles qui
   se chevauchent ne font qu'une (deux tranches bout à bout restent deux : chacune garde son prime time) ; la dernière
   de la journée avale le début du lendemain qu'elle recouvre. Rangées par heure de début. */
function eqUnion(T){
  var S=(T||[]).map(function(x){var de=((x.de%1440)+1440)%1440,len=Math.min(1440,x.a-x.de);return len>0?{de:de,a:de+len}:null}).filter(Boolean);
  S.sort(function(p,q){return p.de-q.de||q.a-p.a});
  var U=[];S.forEach(function(x){var l=U[U.length-1];if(l&&x.de<l.a)l.a=Math.max(l.a,x.a);else U.push({de:x.de,a:x.a})});
  while(U.length>1){var l=U[U.length-1],f=U[0];if(l.a-1440>f.de){l.a=Math.max(l.a,f.a+1440);U.shift()}else break}
  U.forEach(function(u){if(u.a-u.de>1440)u.a=u.de+1440;u.t=eqHm(u.de)+' → '+eqHm(u.a)});
  return U.sort(function(p,q){return p.de-q.de});
}
// Les premières minutes de chaque tranche : le prime time par défaut.
function eqPrimes(L,duree){return (L||[]).map(function(w){var a=Math.min(w.a,w.de+(duree>0?duree:120));return {de:w.de,a:a,t:eqHm(w.de)+' → '+eqHm(a)}})}
// Une minute de la journée (0 à 1439) dans l'une des tranches (une tranche qui passe minuit comprise).
function eqDans(m,L){return (L||[]).some(function(w){var a=w.a>w.de?w.a:w.a+1440;return (m>=w.de&&m<a)||(m+1440>=w.de&&m+1440<a)})}
// Une tranche sur la frise de la journée : un ou deux morceaux dans [0, 1440].
function eqSegs(w){var de=((w.de%1440)+1440)%1440,a=de+Math.min(1440,(w.a>w.de?w.a:w.a+1440)-w.de);return a<=1440?[[de,a]]:[[de,1440],[0,a-1440]]}
// Le nom de tes heures : « Ouverture US », « Ouverture US + Session Asian · 2 tranches à toi », « Tes horaires ».
function eqHeuresNom(h,mk,k){
  h=eqHeuresNet(h);var n=h.sessions.map(function(id){return eqSessionTr(id,mk,k).nom}).join(' + '),p=h.perso.length;
  return n?n+(p?' · '+eqPlur(p,'tranche')+' à toi':''):p===1?'Tes horaires':eqPlur(p,'tranche')+' à toi';
}
/* La fenêtre de tes heures, un jour donné : les tranches de chaque session cochée et les tiennes (T), leur réunion (L),
   son nom et ses heures (« 00:00 → 09:00 · 15:30 → 17:30 »). */
function eqHeuresFen(h,mk,k){
  h=eqHeuresNet(h);mk=mk||EQ_MARCHES[0];k=k||eqAuj();
  var T=h.sessions.map(function(id){return eqSessionTr(id,mk,k)}).concat(h.perso.map(function(x){var de=eqMn(x.de),a=eqMn(x.a);return {de:de,a:a>de?a:a+1440,nom:'Tes horaires',perso:true,t:x.de+' → '+x.a}}));
  var L=eqUnion(T);
  return {T:T,L:L,nom:eqHeuresNom(h,mk,k),t:L.map(function(w){return w.t}).join(' · '),sessions:h.sessions,perso:h.perso};
}
// Le marché conseillé : le premier marché choisi à l'onboarding, sinon le Nasdaq.
function eqMarcheConseille(d){
  var L=d&&d.setup&&Array.isArray(d.setup.instruments)?d.setup.instruments:[];
  for(var i=0;i<L.length;i++){var x=eqMarcheConnu(L[i]);if(x)return eqMarche(x)}
  return EQ_MARCHES[0];
}
function eqProfil(d){d=d||getUserData()||{};var P=d.eqProfil;return P&&typeof P==='object'&&P.v?P:null}
/* Le contrat que tu trades (choix de l'utilisateur, 14 octobre 2026 : « il faut demander si c'est du micro Nasdaq ou du mini ») :
   le mini (NQ) ou le micro (MNQ, dix fois plus petit), demandé à la question 1 de Ta stratégie, et dans la tuile du clip size
   tant que ce n'est pas dit. Le clip size se dit dans ce contrat ; le plus petit contrat du micro n'est jamais « trop gros ».
   null = pas encore dit (on parle alors de « contrats »). */
function eqContrat(P){P=P===undefined?eqProfilEff():P;return P&&(P.contrat==='micro'||P.contrat==='mini')?P.contrat:null}
function eqEstMicro(rac){return EQ_MARCHES.some(function(M){return M.micro===rac})}
// « 1 micro », « 3 micros », « 2 minis » ; pas encore dit : « 1 contrat ». eqClipMot : le mot seul, accordé.
function eqClipU(n,ct){ct=ct===undefined?eqContrat():ct;return eqPlur(n,ct==='micro'?'micro':ct==='mini'?'mini':'contrat')}
function eqClipMot(n,ct){return eqClipU(n,ct).replace(/^\S+\s/,'')}
// Le conseil en mots : un jour de stop, « aucune entrée » (pas « 0 contrat »).
function eqClipConseil(c,ct){return c===0?'aucune entrée':eqClipU(c,ct)}
// Ce que vaut un contrat du marché : « 20 $ le point », « 10 $ le tick » (pétrole, or).
function eqCtVaut(M,ct){var u=ct==='micro'?M.usdM:M.usd;return M.u==='ticks'||M.id==='GC'?eqNum(u*M.tick,2).replace(/,00$/,'')+' $ le tick':eqNum(u,2).replace(/,00$/,'')+' $ le point'}
// Ce que vaut une taille entière (n contrats du contrat de ta stratégie) : « 2 $ le point » pour 1 MNQ, « 30 $ le tick » pour 3 CL.
function eqClipVautTxt(n,M,ct){var u=(ct==='micro'?M.usdM:M.usd)*n;return M.u==='ticks'||M.id==='GC'?eqNum(u*M.tick,2).replace(/,00$/,'')+' $ le tick':eqNum(u,2).replace(/,00$/,'')+' $ le point'}
/* Ta taille normale (31 octobre 2026, « Ton point de départ ») : data.eqProfil.taille = {[compte]: {n (1 à 999), ct (le contrat
   où elle a été dite : 'micro' | 'mini' | null)}} — ta taille un jour sans prudence, réglée une fois ; elle passe avant le clip du
   compte et les carnets, jamais avant la Discipline. Dite dans un autre contrat que celui d'aujourd'hui, elle y est ramenée (un mini =
   dix micros). 0 : rien de dit. */
function eqTailleNormale(nom,P){
  P=P||eqProfilEff();var T=P&&P.taille&&typeof P.taille==='object'?P.taille:null,x=T&&T[nom],n=x&&Math.round(Number(x.n));
  if(!(n>=1))return 0;var ct=eqContrat(P);
  if(x.ct&&ct&&x.ct!==ct)n=ct==='mini'?Math.max(1,Math.round(n/10)):n*10;
  return Math.min(999,n);
}
// La stratégie conseillée (celle que « Passer » garde) : un ancien minimum d'amplitude réglé à la main est repris comme base.
function eqProfilDefaut(d){
  d=d||getUserData()||{};var M=eqMarcheConseille(d),a=M.amp,s=d.eqStrat;
  if(M.id==='NQ'&&s&&typeof s==='object'&&!s._marche&&Number(s.ampMin)>0)a=eqBorne(Number(s.ampMin),M.min,M.max);
  return {v:1,marche:M.id,ampMin:a,heures:{sessions:['ouverture'],perso:[]},arbre:Object.assign({},EQ_ARBRE_DEF),annonces:'reduis'};
}
function eqProfilEff(d){return eqProfil(d)||eqProfilDefaut(d)}
function eqAdmin(){try{return typeof adminAutorise==='function'&&!!adminAutorise()}catch(_){return false}}

// Dans l'ordre des familles (le marché, le moment, tes comptes), entre la semaine de référence et le feu.
var EQ_STRAT_G=[
  ['semaine','La semaine de référence','calendrier'],['amplitude','Amplitude','amplitude'],['retracement','Retracement','retour'],
  ['volatilite','Volatilité','vague'],['carnet','Tendance au carnet','carnet'],['position','Où on se situe','cible'],
  ['jour','Jour','calendrier'],['heure','Heure','horloge'],['macro','Contexte macro','globe'],
  ['clipsize','Clip size','pile'],['branche','Branche de l’arbre','branche'],['feu','Le feu','equation']
];
/* Les seuils. abs : en points absolus (les valeurs sont celles du NQ ; le marché de ta stratégie les ramène à son
   échelle, dans son unité) ; vol : à l'échelle de l'indice de volatilité du marché ({V} = son nom) ; si : le réglage
   ne vaut que pour certains marchés. */
var EQ_STRAT_DEF=[
  {k:'poids',g:'semaine',l:'Poids des deux derniers jours',d:'La semaine passée = les cinq dernières séances terminées ; les deux plus récentes comptent ce poids, les trois autres une fois.',v:2,pas:.5,min:1,max:5,u:'×'},
  {k:'ampMin',g:'amplitude',l:'Ton amplitude de base',d:'La base de chaque seuil (ta réponse à la question 2) : chaque compte l’ajuste chaque matin à la semaine passée, à son type et à son avancement.',v:60,pas:5,min:5,max:500,u:'pts',abs:true},
  {k:'fChal',g:'amplitude',l:'Facteur challenge',d:'Le type de compte : un challenge part de ta base.',v:1,pas:.05,min:.5,max:3,u:'×'},
  {k:'fFin',g:'amplitude',l:'Facteur financé',d:'Un financé demande plus de sécurité : on attend un peu plus d’amplitude.',v:1.1,pas:.05,min:.5,max:3,u:'×'},
  {k:'fLive',g:'amplitude',l:'Facteur live',d:'Encore plus de sécurité sur un compte live.',v:1.2,pas:.05,min:.5,max:3,u:'×'},
  {k:'ampDd1',g:'amplitude',l:'Drawdown entamé',d:'Drawdown restant sous le premier cran de l’arbre (« Un cran plus tard sous », Branche de l’arbre) : plus le compte doit être protégé, plus il attend un grand mouvement.',v:1.15,pas:.05,min:1,max:2,u:'×'},
  {k:'ampDd2',g:'amplitude',l:'Drawdown critique',d:'Drawdown restant sous le second cran de l’arbre (« Deux crans plus tard sous ») : à la place du facteur précédent.',v:1.3,pas:.05,min:1,max:2.5,u:'×'},
  {k:'ampAcquis',g:'amplitude',l:'Acquis à protéger',d:'Challenge à « Protéger l’acquis » de son objectif (Branche de l’arbre), financé ou live au palier de payout.',v:1.15,pas:.05,min:1,max:2,u:'×'},
  {k:'ampAise',g:'amplitude',l:'Compte bien à l’aise',d:'Loin de tout danger, un compte peut se contenter d’un mouvement un peu plus petit.',v:.9,pas:.05,min:.5,max:1,u:'×'},
  {k:'ampAiseDd',g:'amplitude',l:'À l’aise : drawdown restant d’au moins',d:'Un challenge ou un financé n’est à l’aise qu’avec un drawdown presque intact (s’il est renseigné).',v:90,pas:5,min:50,max:100,u:'%'},
  {k:'ampAiseObj',g:'amplitude',l:'À l’aise : challenge sous',d:'Part de l’objectif déjà faite : un challenge qui démarre n’a encore rien à protéger.',v:25,pas:5,min:0,max:100,u:'%'},
  {k:'ampAiseBuf',g:'amplitude',l:'À l’aise : financé au-delà de son buffer de',d:'Gain au-dessus du buffer, en part du buffer, avant que le payout soit disponible (financé ou live avec un buffer).',v:50,pas:5,min:0,max:500,u:'%'},
  {k:'ampPlancher',g:'amplitude',l:'Jamais sous',d:'Part de ta base sous laquelle un seuil ne descend jamais, même une semaine calme sur un compte à l’aise.',v:80,pas:5,min:30,max:100,u:'%'},
  {k:'ampPlafond',g:'amplitude',l:'Jamais au-delà de',d:'Part de ta base que les facteurs, même cumulés, ne dépassent pas.',v:200,pas:10,min:100,max:400,u:'%'},
  {k:'ampFranche',g:'amplitude',l:'Franche à partir de',d:'Mouvements d’au moins le seuil par séance (dans ta fenêtre), en moyenne pondérée sur la semaine.',v:4,pas:.5,min:.5,max:40,u:'par séance'},
  {k:'ampLimite',g:'amplitude',l:'Limite à partir de',d:'En dessous : insuffisante.',v:2,pas:.5,min:.5,max:40,u:'par séance'},
  {k:'ampRatioF',g:'amplitude',l:'Sans barres de 5 min : franche à',d:'Quand les barres manquent, on lit ATR pondéré × volatilité ÷ seuil.',v:5,pas:.5,min:1,max:30,u:'×'},
  {k:'ampRatioL',g:'amplitude',l:'Sans barres de 5 min : limite à',d:'En dessous : insuffisante.',v:3.5,pas:.5,min:1,max:30,u:'×'},
  {k:'retNet',g:'retracement',l:'Net à partir de',d:'Retour médian après un mouvement (part du mouvement reprise), avec un marché qui ne file pas droit.',v:45,pas:1,min:1,max:100,u:'%'},
  {k:'retAucun',g:'retracement',l:'Aucun sous',d:'Un retour médian plus court : pas de contrepartie.',v:25,pas:1,min:0,max:100,u:'%'},
  {k:'effNet',g:'retracement',l:'Efficacité maximale pour « net »',d:'Efficacité = |clôture − ouverture| ÷ chemin parcouru. Au-dessus, le marché file trop droit pour un retour franc.',v:.35,pas:.01,min:0,max:1,u:''},
  {k:'effDir',g:'retracement',l:'Marché directionnel à partir de',d:'À ce niveau d’efficacité, le retracement est « aucun ».',v:.45,pas:.01,min:0,max:1,u:''},
  {k:'effRot',g:'retracement',l:'Marché en rotation jusqu’à',d:'En dessous, la contrepartie est là : le marché va et vient.',v:.25,pas:.01,min:0,max:1,u:''},
  {k:'retPb',g:'retracement',l:'Repli minimal compté',d:'Un repli plus petit n’est pas un retour (sauf celui en cours à la fin de la fenêtre).',v:5,pas:1,min:1,max:100,u:'pts',abs:true},
  {k:'retEch',g:'retracement',l:'Échantillon minimal',d:'Moins de retours mesurés : le niveau suit la séance la plus récente, marqué « échantillon court ».',v:4,pas:1,min:1,max:50,u:'retours'},
  {k:'jourMin',g:'jour',l:'Séances minimum',d:'Il faut au moins ce nombre de séances ce jour de la semaine pour lire une tendance.',v:3,pas:1,min:1,max:30,u:'séances'},
  {k:'jourFav',g:'jour',l:'Favorable à partir de',d:'Part de séances gagnantes ce jour-là, avec un P&L moyen positif.',v:55,pas:1,min:0,max:100,u:'%'},
  {k:'jourDef',g:'jour',l:'Défavorable jusqu’à',d:'Part de séances gagnantes, avec un P&L moyen négatif.',v:45,pas:1,min:0,max:100,u:'%'},
  {k:'cramN',g:'jour',l:'Cramages concentrés à partir de',d:'Nombre de comptes cramés ce jour de la semaine…',v:2,pas:1,min:1,max:30,u:'comptes'},
  {k:'cramPart',g:'jour',l:'… et part de tous tes cramages',d:'Au-delà des deux, ce jour perd un cran.',v:35,pas:1,min:0,max:100,u:'%'},
  {k:'compPart',g:'jour',l:'Séances compliquées à partir de',d:'Part des séances de ce jour-là qui ont mal tourné : un cran de moins.',v:40,pas:1,min:0,max:100,u:'%'},
  {k:'compDll',g:'jour',l:'Séance compliquée : une perte de',d:'Part de la perte max du jour du compte (ou un bilan de Discipline « non respecté »).',v:60,pas:5,min:5,max:100,u:'%'},
  {k:'compMoy',g:'jour',l:'Sans perte max du jour : une perte de',d:'Multiple de ton P&L moyen par séance, en valeur absolue.',v:2,pas:.5,min:.5,max:10,u:'×'},
  {k:'heurePrime',g:'heure',l:'Prime time à partir de',d:'Part de ta fenêtre passée sur des heures où tu gagnes (hors zone : sur des heures où tu perds).',v:60,pas:5,min:5,max:100,u:'%'},
  {k:'heureTr',g:'heure',l:'Trades minimum',d:'En dessous, les premières minutes de chaque tranche de tes heures (Ta stratégie) font office de prime time.',v:20,pas:5,min:1,max:500,u:'trades'},
  {k:'primeDuree',g:'heure',l:'Prime time par défaut',d:'Les premières minutes de chaque tranche de tes heures, sans assez de trades (15:30 → 17:30 à Paris pour 120, sur l’ouverture US).',v:120,pas:15,min:15,max:390,u:'min'},
  {k:'volExt',g:'volatilite',l:'{V} extrême à partir de',d:'On aime la volatilité, mais au-delà, on lève le pied sur la taille.',v:30,pas:.5,min:3,max:150,u:'',vol:true},
  {k:'volEnd',g:'volatilite',l:'{V} endormi sous',d:'Sous ce niveau (et une semaine calme), le marché manque de mouvement : modérée.',v:16,pas:.5,min:1,max:150,u:'',vol:true},
  {k:'vixExt',g:'volatilite',l:'VIX extrême (sans {V})',d:'Le même seuil, quand l’indice de ton marché manque.',v:26,pas:.5,min:5,max:100,u:'',si:function(M){return M.vol[1]==='VIX'}},
  {k:'vixEnd',g:'volatilite',l:'VIX endormi (sans {V})',d:'Le même seuil, quand l’indice de ton marché manque.',v:13,pas:.5,min:1,max:100,u:'',si:function(M){return M.vol[1]==='VIX'}},
  {k:'raExt',g:'volatilite',l:'ATR de la semaine : extrême à',d:'ATR pondéré ÷ ATR des 20 dernières séances.',v:1.6,pas:.05,min:1,max:5,u:'×'},
  {k:'raEnd',g:'volatilite',l:'ATR de la semaine : endormi sous',d:'Avec une volatilité implicite endormie : modérée.',v:.9,pas:.05,min:.1,max:2,u:'×'},
  {k:'tendSeuil',g:'carnet',l:'Tendance nette à partir de',d:'Moyenne de la variation et de la pente des deux derniers jours, en ATR. En dessous, le marché est équilibré. Une indication : la tendance n’entre ni dans la note ni dans le feu.',v:.35,pas:.05,min:.05,max:3,u:''},
  {k:'tendFort',g:'carnet',l:'Tendance à sens unique à partir de',d:'Au-delà, la tendance est à sens unique.',v:.7,pas:.05,min:.1,max:5,u:''},
  {k:'clipFin',g:'clipsize',l:'Facteur financé',d:'Ta taille de base sur un financé est multipliée par ce facteur.',v:.8,pas:.05,min:.1,max:2,u:'×'},
  {k:'clipLive',g:'clipsize',l:'Facteur live',d:'Et par celui-ci sur un compte live.',v:.6,pas:.05,min:.1,max:2,u:'×'},
  {k:'clipDd',g:'clipsize',l:'Drawdown restant critique sous',d:'Part du drawdown qu’il reste : en dessous, la taille est réduite.',v:35,pas:5,min:0,max:100,u:'%'},
  {k:'clipObj',g:'clipsize',l:'Challenge presque validé à',d:'Part de l’objectif déjà faite : on protège ce qui est fait.',v:80,pas:5,min:0,max:100,u:'%'},
  {k:'clipAv',g:'clipsize',l:'Facteur dans ces deux cas',d:'Multiplie la taille conseillée.',v:.5,pas:.05,min:.1,max:1,u:'×'},
  {k:'clipPrud',g:'clipsize',l:'Facteur un jour de prudence',d:'Feu « prudence » : demi-taille.',v:.5,pas:.05,min:.1,max:1,u:'×'},
  {k:'clipExt',g:'clipsize',l:'Facteur par volatilité extrême',d:'Un tiers de moins par défaut ; il se cumule avec la prudence.',v:.67,pas:.01,min:.1,max:1,u:'×'},
  {k:'posProx',g:'position',l:'Près d’un niveau majeur',d:'Distance en part de l’ATR pondéré : plus haut ou plus bas de la veille, de la nuit, de la semaine.',v:.08,pas:.01,min:.01,max:1,u:'× ATR'},
  {k:'posMilBas',g:'position',l:'Milieu de range : de',d:'Position dans le range de la veille (loin des niveaux majeurs).',v:35,pas:1,min:0,max:100,u:'%'},
  {k:'posMilHaut',g:'position',l:'Milieu de range : à',d:'Au-delà, zone correcte.',v:65,pas:1,min:0,max:100,u:'%'},
  {k:'posRond',g:'position',l:'Chiffres ronds tous les',d:'Les niveaux ronds du prix, montrés avec les autres sur l’échelle des niveaux.',v:100,pas:25,min:1,max:1000,u:'pts',abs:true},
  {k:'brDd1',g:'branche',l:'Un cran plus tard sous',d:'Drawdown restant sous lequel un compte entre une séquence plus tard que son arbre.',v:50,pas:5,min:0,max:100,u:'%'},
  {k:'brDd2',g:'branche',l:'Deux crans plus tard sous',d:'Drawdown restant critique : deux séquences plus tard.',v:25,pas:5,min:0,max:100,u:'%'},
  {k:'brObj',g:'branche',l:'Protéger l’acquis à partir de',d:'Avancement d’un challenge qui le fait entrer un cran plus tard (un financé ou un live au palier de payout aussi).',v:80,pas:5,min:0,max:100,u:'%'},
  {k:'mxNews',g:'macro',l:'Une annonce tombée compte encore',d:'Une annonce à fort impact reste « news majeure » ce temps après sa sortie (90, 60 ou 15 min selon ta réponse aux annonces).',v:60,pas:5,min:0,max:600,u:'min'},
  {k:'mxPetrole',g:'macro',l:'Pétrole agité à ±',d:'Variation du jour du pétrole qui pèse sur le contexte.',v:3,pas:.5,min:.5,max:20,u:'%'},
  {k:'mxAsie',g:'macro',l:'Asie en baisse à −',d:'Moyenne pondérée de la nuit asiatique (Japon, Chine-HK, Taïwan, Corée).',v:1.5,pas:.5,min:.5,max:20,u:'%'},
  {k:'mxSox',g:'macro',l:'Semi-conducteurs en baisse à −',d:'Variation du SOX à la dernière séance américaine.',v:2,pas:.5,min:.5,max:20,u:'%'},
  {k:'mxTaux',g:'macro',l:'10 ans en hausse à +',d:'Un 10 ans qui monte pèse sur les actions.',v:8,pas:1,min:1,max:100,u:'pb'},
  {k:'mxLourds',g:'macro',l:'Poids lourds en baisse à −',d:'Moyenne pondérée des huit poids lourds du Nasdaq.',v:1,pas:.25,min:.25,max:20,u:'%'},
  {k:'mxPesants',g:'macro',l:'Contexte agité à partir de',d:'Nombre de composantes nettement pesantes pour passer en « calme relatif ».',v:2,pas:1,min:1,max:6,u:'composantes'},
  {k:'feuVert',g:'feu',l:'Feu vert à partir de',d:'Score ramené sur 20 (neuf paramètres notés 0, 1 ou 2), lu sur sa valeur exacte.',v:15,pas:1,min:1,max:20,u:'/ 20'},
  {k:'feuStop',g:'feu',l:'Stop sous',d:'Entre les deux : prudence, demi-taille.',v:10,pas:1,min:0,max:20,u:'/ 20'},
  {k:'feuRV',g:'feu',l:'Rouges qui empêchent le vert',d:'Ce nombre de paramètres au rouge interdit le feu vert.',v:3,pas:1,min:1,max:10,u:'rouges'},
  {k:'feuRS',g:'feu',l:'Rouges qui font le stop',d:'Ce nombre de paramètres au rouge, et c’est stop.',v:5,pas:1,min:1,max:10,u:'rouges'}
];
var EQ_ABS=EQ_STRAT_DEF.filter(function(x){return x.abs}).map(function(x){return x.k});
// Un seuil, ramené au marché : son pas, ses bornes et son unité (un seuil en points absolus suit l'échelle du marché).
function eqDefM(x,M){
  M=M||EQ_MARCHES[0];
  var t=M.tick,k=M.amp/60,arr=function(v){return Math.round(v/t)*t};
  if(x.k==='ampMin')return {pas:M.pas,min:M.min,max:M.max,u:eqUnite(M),mult:M.mult};
  if(x.k==='posRond')return {pas:M.rondPas,min:M.rondPas,max:M.rond*10,u:eqUnite(M),mult:M.mult};
  if(x.abs)return {pas:Math.max(t,arr(x.pas*k)),min:Math.max(t,arr(x.min*k)),max:arr(x.max*k),u:eqUnite(M),mult:M.mult};
  return {pas:x.pas,min:x.min,max:x.max,u:x.u,mult:1};
}
function eqDefLab(x,M){return String(x.l).replace('{V}',(M||EQ_MARCHES[0]).vol[0])}
// Les valeurs d'avant la stratégie (celles du Nasdaq), et ce que la stratégie y ajoute (marché, arbre, heures, annonces).
function eqStratDefaut(){
  var o={};EQ_STRAT_DEF.forEach(function(x){o[x.k]=x.v});
  o.marche='NQ';o.volCle='VXN';o.annonces='reduis';o.arbre=Object.assign({},EQ_ARBRE_DEF);o.heures={sessions:['ouverture'],perso:[]};
  return o;
}
/* Les seuils d'une stratégie : les valeurs d'avant → le marché (seuils en points absolus, indice de volatilité) →
   les réponses (amplitude de base, heures, arbre, annonces) → les surcharges d'un admin (surch : data.eqStrat).
   Une surcharge en points absolus ou à l'échelle d'un indice de volatilité ne vaut que pour le marché où elle a été
   posée. */
function eqStratDe(P,surch){
  var o=eqStratDefaut(),M=eqMarche(P&&P.marche),VX=EQ_VOLX[M.vol[0]]||EQ_VOLX.VXN;
  o.marche=M.id;o.volCle=M.vol[0];o.ampMin=M.amp;o.retPb=M.retPb;o.posRond=M.rond;o.volExt=VX.ext;o.volEnd=VX.end;
  if(P){
    var a=Number(P.ampMin);if(a>0)o.ampMin=eqBorne(a,M.min,M.max);
    o.annonces=EQ_ANN[P.annonces]?P.annonces:'reduis';o.mxNews=EQ_ANN[o.annonces].news;
    o.arbre=eqArbreNet(P.arbre);o.heures=eqHeuresNet(P.heures);
  }
  o.prof=Object.assign({},o);
  if(surch&&typeof surch==='object'){
    var meme=(surch._marche||'NQ')===M.id,ren={volExt:'vxnExt',volEnd:'vxnEnd'};
    EQ_STRAT_DEF.forEach(function(x){
      if((x.abs||x.vol)&&!meme)return;
      var s=surch[x.k];if((s==null||s==='')&&ren[x.k]&&M.id==='NQ')s=surch[ren[x.k]];
      var v=s!=null&&s!==''?Number(s):NaN,b=eqDefM(x,M);
      if(isFinite(v))o[x.k]=eqBorne(v,b.min,b.max);
    });
  }
  return o;
}
function eqStrat(){var d=getUserData()||{};return eqStratDe(eqProfilEff(d),eqAdmin()?d.eqStrat:null)}
// Des réglages partiels (un test, un appel direct) complétés par les valeurs d'avant (le Nasdaq).
function eqS(S){
  var o=eqStratDefaut();
  if(S)Object.keys(S).forEach(function(k){var x=S[k];if(x==null)return;if(typeof x==='object'||typeof x==='string')o[k]=x;else{var v=Number(x);if(isFinite(v))o[k]=v}});
  return o;
}

/* ══════════ Le moteur : des fonctions pures (données et réglages en entrée, lecture en sortie) ══════════
   Elles ne lisent ni l'écran ni les données du trader : le test les appelle directement. */
function eqBorne(v,a,b){return Math.max(a,Math.min(b,v))}
// Les poids d'une suite chronologique de n séances : 1 partout, P pour les deux dernières.
function eqPoids(n,P){var w=[];for(var i=0;i<n;i++)w.push(i>=n-2?P:1);return w}
function eqMoyPond(v,w){var s=0,t=0;for(var i=0;i<v.length;i++){if(v[i]==null||!isFinite(v[i]))continue;s+=v[i]*w[i];t+=w[i]}return t>0?s/t:null}
function eqMedPond(E){
  E=(E||[]).filter(function(x){return x&&isFinite(x.v)&&x.w>0}).sort(function(a,b){return a.v-b.v});
  if(!E.length)return null;
  var tot=E.reduce(function(s,x){return s+x.w},0),c=0;
  for(var i=0;i<E.length;i++){c+=E[i].w;if(c>=tot/2-1e-9)return E[i].v}
  return E[E.length-1].v;
}
function eqHB(B){var h=-Infinity,l=Infinity;B.forEach(function(b){if(b[2]>h)h=b[2];if(b[3]<l)l=b[3]});return B.length?{h:h,b:l}:null}
/* Les séances des barres de 5 minutes, par journée de marché (date de New York ; la nuit qui
   commence à 18 h appartient au lendemain) : la séance principale du marché (mk : ouv → clo, heure de
   New York ; 9:30 → 16:00 pour les indices) et les 24 h. */
function eqCalcSeances(m5,mk){
  var S={},ouv=mk&&mk.ouv!=null?mk.ouv:570,clo=mk&&mk.clo!=null?mk.clo:960;
  (m5||[]).forEach(function(b){
    if(!b||!(b[2]>=b[3]))return;
    var n=eqNyDe(b[0]),jm=eqNyDe(b[0]+21600).d,o=S[jm]||(S[jm]={d:jm,rth:[],j24:[]});
    o.j24.push(b);
    if(n.d===jm&&n.m>=ouv&&n.m<clo)o.rth.push(b);
  });
  return S;
}
// Les n dernières séances terminées strictement avant le jour k (la séance du jour n'est pas finie : clo, sa clôture à New York).
function eqSeancesAvant(SE,k,now,n,clo){
  var N=eqNyDe(now/1000);clo=clo!=null?clo:960;
  return Object.keys(SE||{}).filter(function(d){
    var s=SE[d];if(d>=k||s.rth.length<12)return false;
    return !(d>N.d||(d===N.d&&N.m<clo));
  }).sort().slice(-(n||5));
}
/* L'ATR : vrai range de chaque séance (max(h − l, |h − c₋₁|, |l − c₋₁|)) ; pondéré sur les cinq
   dernières séances terminées (1, 1, 1, P, P), simple sur les vingt dernières. */
function eqCalcAtr(d1,k,now,P){
  var N=eqNyDe(now/1000);
  var B=(d1||[]).filter(function(b){return b&&b[0]<k&&(b[0]<N.d||(b[0]===N.d&&N.m>=1020))});
  var T=[];
  for(var i=1;i<B.length;i++){var h=B[i][2],l=B[i][3],c=B[i-1][4];T.push({d:B[i][0],v:Math.max(h-l,Math.abs(h-c),Math.abs(l-c)),o:B[i][1],h:h,l:l,c:B[i][4]})}
  if(T.length<5)return null;
  var t5=T.slice(-5),w=eqPoids(5,P==null?2:P),pond=eqMoyPond(t5.map(function(x){return x.v}),w);
  var t20=T.slice(-20),a20=t20.reduce(function(s,x){return s+x.v},0)/t20.length;
  t5.forEach(function(x,j){x.w=w[j]});
  return {pond:pond,a20:a20,rA:a20>0?pond/a20:1,t5:t5,n20:t20.length,deux:(t5[3].v+t5[4].v)/2};
}
/* La volatilité implicite : l'indice du marché (ordre : VXN puis VIX pour le Nasdaq, VIX pour le S&P,
   OVX pour le pétrole…) du moment — ou, pour un jour passé, sa clôture de la veille —, sa moyenne sur
   20 séances et sa pente sur cinq. */
function eqCalcVxn(vol,k,now,ordre){
  var cle=null;(ordre||['VXN','VIX']).some(function(c){if(vol&&vol[c]&&vol[c].p>0){cle=c;return true}return false});if(!cle)return null;
  var V=vol[cle],N=eqNyDe(now/1000);
  var C=(V.d1||[]).filter(function(x){return x&&x[1]>0&&x[0]<k&&(x[0]<N.d||(x[0]===N.d&&N.m>=975))});
  var v=k>=N.d?V.p:(C.length?C[C.length-1][1]:null);
  if(!(v>0))return null;
  var c20=C.slice(-20),moy=c20.length?c20.reduce(function(s,x){return s+x[1]},0)/c20.length:null;
  var c6=C.slice(-6),pente=c6.length===6?(c6[5][1]-c6[0][1])/c6[0][1]:null;
  return {cle:cle,v:v,moy:moy,rV:moy>0?v/moy:1,serie:c20,pente:pente,repli:!V.d1};
}
/* La semaine passée face à la normale : l'ATR pondéré ÷ l'ATR 20 jours et l'indice de volatilité ÷ sa moyenne
   20 jours (moyenne géométrique des deux, ou celui qui est là), bornée de 0,85 à 1,3. */
function eqFacteurSemaine(rA,rV){
  var L=[rA,rV].filter(function(x){return x>0&&isFinite(x)});if(!L.length)return 1;
  return eqBorne(Math.exp(L.reduce(function(a,x){return a+Math.log(x)},0)/L.length),.85,1.3);
}
function eqSemaineMot(f){return f<.95?'calme':f>1.1?'agitée':'normale'}
// Un facteur, au plus deux décimales et sans zéro inutile : « 1,2 », « 1,15 », « 0,9 », « 1 ».
function eqFx(v){return Number(v).toLocaleString('fr-FR',{maximumFractionDigits:2})}
/* L'avancement d'un compte, sur la même logique de protection que l'arbre : drawdown restant sous brDd1 %
   (× ampDd1) ou sous brDd2 % (× ampDd2) ; challenge à brObj % de son objectif, financé ou live au palier de payout
   (× ampAcquis) ; vraiment à l'aise (× ampAise) : drawdown restant d'au moins ampAiseDd % et challenge sous
   ampAiseObj % de l'objectif, ou financé / live au-delà de son buffer d'au moins ampAiseBuf % (payout pas encore
   disponible ; le drawdown, s'il est renseigné, presque intact). Les facteurs se multiplient.
   o = {type, ddPct, objPct, palier, cyc:{etape, B, gain}, S} → {f, L:[{t, f}], aise} */
function eqCalcAvancement(o){
  var S=eqS(o&&o.S),f=1,L=[],dd=o?o.ddPct:null,aise=false;if(!o)return {f:1,L:L,aise:false};
  if(dd!=null){var pc=Math.round(dd*100);
    if(dd<S.brDd2/100){f*=S.ampDd2;L.push({k:'dd',t:'drawdown '+pc+' %',f:S.ampDd2})}
    else if(dd<S.brDd1/100){f*=S.ampDd1;L.push({k:'dd',t:'drawdown '+pc+' %',f:S.ampDd1})}}
  if(o.type==='challenge'&&o.objPct!=null&&o.objPct>=S.brObj/100){f*=S.ampAcquis;L.push({k:'obj',t:'objectif à '+Math.round(o.objPct*100)+' %',f:S.ampAcquis})}
  if(o.type!=='challenge'&&o.palier){f*=S.ampAcquis;L.push({k:'palier',t:'palier de payout',f:S.ampAcquis})}
  if(o.type==='challenge')aise=dd!=null&&dd>=S.ampAiseDd/100&&o.objPct!=null&&o.objPct<S.ampAiseObj/100;
  else{var c=o.cyc;aise=!o.palier&&!!c&&c.B>0&&c.etape!=='dispo'&&c.gain>=c.B*(1+S.ampAiseBuf/100)&&(dd==null||dd>=S.ampAiseDd/100)}
  if(aise){f*=S.ampAise;L.push({k:'aise',t:'à l’aise',f:S.ampAise})}
  return {f:f,L:L,aise:aise};
}
/* Le seuil d'amplitude d'un compte : ta base × la semaine × son type × son avancement, arrondi au pas du marché
   (5 pts sur le NQ, 1 pt sur l'ES, 5 ticks sur le pétrole), jamais sous ampPlancher % de la base ni au-delà de
   ampPlafond %. ech : la base ramenée au marché des données quand elles viennent d'un repli (0,25 pour le NQ lu
   sur l'ES) ; pas : celui du marché des données. o = {rA, rV, type, av (eqCalcAvancement), S, ech, pas} */
function eqCalcSeuil(o){
  var S=eqS(o.S),ech=o.ech||1,fSem=eqFacteurSemaine(o.rA,o.rV),fT=o.type==='live'?S.fLive:o.type==='funded'?S.fFin:S.fChal;
  var M=eqMarche(S.marche),pas=o.pas>0?o.pas:ech===.25&&M.id==='NQ'?1:M.seuilPas,Av=o.av||{f:1,L:[]};
  var base=S.ampMin*ech,fTot=fSem*fT*Av.f,lo=S.ampPlancher/100,hi=Math.max(lo,S.ampPlafond/100),fB=eqBorne(fTot,lo,hi);
  var v=eqArr(base*fB,pas);
  if(v<base*lo-1e-9)v=eqArr(Math.ceil(base*lo/pas-1e-9)*pas,pas);
  return {v:v,base:base,fSem:fSem,fT:fT,fAv:Av.f,av:Av,fTot:fTot,lo:lo,hi:hi,plancher:fTot<lo,plafond:fTot>hi,
    fVol:eqBorne(o.rV>0?o.rV:1,.85,1.3)};
}
// Le calcul en mots : « base 100 × live 1,2 × drawdown 40 % 1,15 × semaine calme 0,9 → 125 pts » (le type s'il compte,
// l'avancement, puis la semaine).
function eqSeuilTxt(x,type,mk,o){
  o=o||{};var p=['base '+eqPts(x.base,mk,{nu:true})];
  if(Math.abs(x.fT-1)>1e-9)p.push(EQ_PH_MIN[type]+' '+eqFx(x.fT));
  (x.av&&x.av.L||[]).forEach(function(a){p.push(a.t+' '+eqFx(a.f))});
  p.push('semaine '+eqSemaineMot(x.fSem)+' '+eqFx(x.fSem));
  return p.join(' × ')+(x.plancher?' (jamais sous '+eqNum(x.lo*100)+' % de ta base)':x.plafond?' (au plus '+eqNum(x.hi*100)+' % de ta base)':'')+(o.sans?'':' → '+eqPts(x.v,mk));
}
// Un arrondi au pas, sans les queues de virgule (0,1 + 0,2).
function eqArr(v,pas){var r=Math.round(v/pas)*pas,d=Math.max(0,Math.min(6,Math.ceil(-Math.log10(pas))+1));return Number(r.toFixed(d))}
/* Une fenêtre du trader ({de, a} en minutes de Paris, ou {ny:true} en heure de New York) ramenée
   aux instants de la séance d ; puis les barres de la séance qui y tombent (sans fenêtre : la séance US). */
function eqFenUtc(d,w){
  if(w.ny)return [eqUtcDe(d,w.de,'America/New_York'),eqUtcDe(d,w.a,'America/New_York')];
  return [eqUtcDe(d,w.de,'Europe/Paris'),eqUtcDe(d,w.a>w.de?w.a:w.a+1440,'Europe/Paris')];
}
function eqBarresFen(SE,d,fen){
  var s=SE&&SE[d];if(!s)return [];
  if(!fen||!fen.length)return s.rth;
  var I=fen.map(function(w){return eqFenUtc(d,w)});
  return s.j24.filter(function(b){var t=b[0]*1000;for(var i=0;i<I.length;i++)if(t>=I[i][0]&&t<I[i][1])return true;return false});
}
/* Les mouvements d'au moins « seuil » points : zigzag sur les plus hauts / plus bas des barres,
   un retournement = le seuil. Rend la taille de chaque jambe. */
function eqCalcZigzag(B,seuil){
  var legs=[],dir=0,hi=-Infinity,lo=Infinity,hiI=-1,loI=-1,piv=0,ext=0;
  for(var i=0;i<(B||[]).length;i++){
    var h=B[i][2],l=B[i][3];
    if(dir===0){
      if(h>hi){hi=h;hiI=i}
      if(l<lo){lo=l;loI=i}
      if(hi-lo>=seuil){if(hiI>=loI){dir=1;piv=lo;ext=hi}else{dir=-1;piv=hi;ext=lo}}
    }else if(dir===1){
      if(h>ext)ext=h;
      else if(ext-l>=seuil){legs.push(ext-piv);piv=ext;ext=l;dir=-1}
    }else{
      if(l<ext)ext=l;
      else if(h-ext>=seuil){legs.push(piv-ext);piv=ext;ext=h;dir=1}
    }
  }
  if(dir!==0&&Math.abs(ext-piv)>=seuil)legs.push(Math.abs(ext-piv));
  return legs;
}
/* Le retour après un mouvement : à la hausse, ancre = plus bas courant ; dès que le marché a monté
   du seuil, le mouvement est ouvert (H = plus haut) et l'on suit le repli (pb). Un nouveau plus
   haut après un repli d'au moins « minPb » points enregistre pb ÷ (H − L) ; un repli d'au moins le
   seuil (retournement complet) aussi, et l'on repart ; en fin de fenêtre, le repli en cours compte,
   même petit (un marché qui ne revient pas = pas de retour). À la baisse, le symétrique. */
function eqCalcRetours(B,seuil,minPb){
  minPb=minPb==null?5:minPb;
  var up=[],dn=[],ech=function(pb,mv){return {pct:mv>0?Math.min(1,pb/mv):0,pts:pb}};
  if(!B||!B.length)return {up:up,dn:dn};
  var L=B[0][3],ouv=false,H=0,pb=0,i,h,l;
  for(i=0;i<B.length;i++){
    h=B[i][2];l=B[i][3];
    if(!ouv){if(l<L)L=l;if(h-L>=seuil){ouv=true;H=h;pb=0}continue}
    if(h>H){if(pb>=minPb)up.push(ech(pb,H-L));H=h;pb=0;continue}
    pb=Math.max(pb,H-l);
    if(pb>=seuil){up.push(ech(pb,H-L));ouv=false;L=l;pb=0}
  }
  if(ouv)up.push(ech(pb,H-L));
  var Hh=B[0][2],ouvB=false,Lo=0,rb=0;
  for(i=0;i<B.length;i++){
    h=B[i][2];l=B[i][3];
    if(!ouvB){if(h>Hh)Hh=h;if(Hh-l>=seuil){ouvB=true;Lo=l;rb=0}continue}
    if(l<Lo){if(rb>=minPb)dn.push(ech(rb,Hh-Lo));Lo=l;rb=0;continue}
    rb=Math.max(rb,h-Lo);
    if(rb>=seuil){dn.push(ech(rb,Hh-Lo));ouvB=false;Hh=h;rb=0}
  }
  if(ouvB)dn.push(ech(rb,Hh-Lo));
  return {up:up,dn:dn};
}
// L'efficacité d'une séance : |clôture − ouverture| ÷ chemin parcouru (0 = va-et-vient, 1 = tout droit).
function eqCalcEfficacite(B){
  if(!B||B.length<2)return null;
  var s=Math.abs(B[0][4]-B[0][1]);
  for(var i=1;i<B.length;i++)s+=Math.abs(B[i][4]-B[i-1][4]);
  return s>0?Math.abs(B[B.length-1][4]-B[0][1])/s:0;
}
/* Amplitude, compte par compte : son seuil (ta base × la semaine × son type × son avancement, ou celui tapé par le
   trader), puis le nombre de mouvements d'au moins ce seuil par séance dans sa fenêtre, en moyenne pondérée.
   o = {SE, L5, atr, rV, ech, pas, comptes:[{nom, type, fen, saisie, ddPct, objPct, palier, cyc}], S} */
function eqCalcAmplitude(o){
  var S=eqS(o.S),L=o.L5||[],w=eqPoids(L.length,S.poids),R=[];
  if(!o.atr||!(o.atr.pond>0))return null;
  (o.comptes&&o.comptes.length?o.comptes:[{nom:null,type:'challenge',fen:null}]).forEach(function(c){
    var av=eqCalcAvancement({type:c.type,ddPct:c.ddPct,objPct:c.objPct,palier:c.palier,cyc:c.cyc,S:S});
    var sa=eqCalcSeuil({rA:o.atr.rA,rV:o.rV,type:c.type,av:av,S:S,ech:o.ech,pas:o.pas}),man=c.saisie>0,seuil=man?c.saisie:sa.v;
    var mv=L.map(function(d){var B=eqBarresFen(o.SE,d,c.fen);return B.length>=3?eqCalcZigzag(B,seuil).length:null});
    var nb=mv.filter(function(x){return x!=null}).length,moy=nb?eqMoyPond(mv,w):null,niv,ratio=null;
    if(moy!=null)niv=moy>=S.ampFranche?2:moy>=S.ampLimite?1:0;
    else{ratio=o.atr.pond*sa.fVol/seuil;niv=ratio>=S.ampRatioF?2:ratio>=S.ampRatioL?1:0}
    R.push({nom:c.nom,type:c.type,auto:sa.v,seuil:seuil,man:man,sous:man&&seuil<sa.v-1e-9,mv:mv,moy:moy,ratio:ratio,niv:niv,x:sa,fSem:sa.fSem,fT:sa.fT,fAv:sa.fAv});
  });
  return {niv:Math.min.apply(null,R.map(function(r){return r.niv})),comptes:R,w:w,dates:L};
}
/* Retracement : sur les cinq séances (fenêtre du trader), avec le seuil d'amplitude du challenge.
   o = {SE, L5, seuil, fen, S} */
function eqCalcRetracement(o){
  var S=eqS(o.S),L=o.L5||[],w=eqPoids(L.length,S.poids),H=[],Bs=[],effs=[];
  if(!L.length||!(o.seuil>0))return null;
  L.forEach(function(d,i){
    var bars=eqBarresFen(o.SE,d,o.fen);
    if(bars.length<3){effs.push(null);return}
    var r=eqCalcRetours(bars,o.seuil,S.retPb);
    r.up.forEach(function(x){H.push({v:x.pct,p:x.pts,w:w[i],i:i})});
    r.dn.forEach(function(x){Bs.push({v:x.pct,p:x.pts,w:w[i],i:i})});
    effs.push(eqCalcEfficacite(bars));
  });
  var eff=eqMoyPond(effs,w),tous=H.concat(Bs),n=tous.length,court=n<S.retEch,med,effN=eff;
  if(!court)med=eqMedPond(tous);
  else{
    var j=L.length-1;while(j>=0&&effs[j]==null)j--;
    var rec=tous.filter(function(x){return x.i===j});
    med=rec.length?eqMedPond(rec):(n?eqMedPond(tous):null);
    if(j>=0)effN=effs[j];
  }
  var niv=null;
  if(med==null){if(effN!=null)niv=effN>=S.effDir?0:1}
  else niv=med>=S.retNet/100&&effN<=S.effNet?2:(med<S.retAucun/100||effN>=S.effDir)?0:1;
  var pts=function(E){return eqMedPond(E.map(function(x){return {v:x.p,w:x.w}}))};
  return {niv:niv,haut:{pct:eqMedPond(H),pts:pts(H),n:H.length},bas:{pct:eqMedPond(Bs),pts:pts(Bs),n:Bs.length},
    med:med,eff:eff,effN:effN,effs:effs,court:court,n:n,dates:L,w:w,
    lecture:eff==null?'':eff<=S.effRot?'rotation':eff>=S.effDir?'directionnel':'mixte'};
}
/* Volatilité : extrême (l'indice du marché au-delà de son seuil, ou semaine 1,6 fois plus large que
   d'habitude), modérée (marché endormi : indice bas et semaine calme), sinon idéale. Chaque indice a ses
   seuils, à son échelle : celui du marché de la stratégie (volExt, volEnd), le VIX en repli (vixExt,
   vixEnd), les autres à leurs valeurs (EQ_VOLX). o = {vx, atr, S} */
function eqVolSeuils(cle,S){
  S=eqS(S);if(!cle)return [S.volExt,S.volEnd];
  if(cle===S.volCle)return [S.volExt,S.volEnd];
  if(cle==='VIX')return [S.vixExt,S.vixEnd];
  var X=EQ_VOLX[cle]||EQ_VOLX.VXN;return [X.ext,X.end];
}
function eqCalcVolatilite(o){
  var S=eqS(o.S),vx=o.vx,a=o.atr;if(!vx&&!a)return null;
  var se=eqVolSeuils(vx&&vx.cle,S),ext=se[0],end=se[1],rA=a?a.rA:null,regime;
  if((vx&&vx.v>=ext)||(rA!=null&&rA>=S.raExt))regime='extreme';
  else if((!vx||vx.v<end)&&(rA==null||rA<S.raEnd))regime='endormi';
  else regime='ideale';
  return {niv:regime==='extreme'?0:regime==='endormi'?1:2,regime:regime,vx:vx,rA:rA,atr:a,ext:ext,end:end,
    deux:a&&a.pond>0?a.deux/a.pond:null,pente:vx?vx.pente:null};
}
/* La tendance des deux derniers jours (24 h) : variation nette et pente (régression des clôtures),
   rapportées à l'ATR pondéré ; la structure (plus hauts et plus bas) sur les séances quotidiennes.
   Elle se lit sans sens (jamais un conseil d'achat ou de vente) : la stratégie est contrarienne. Un
   marché équilibré (|score| < tendSeuil) = pour moi, la contrepartie est là ; une tendance nette =
   neutre ; une tendance forte à sens unique (|score| ≥ tendFort) = contre moi, elle déborde le
   contrarien. o = {SE, d1, L2, atr, S} */
function eqCalcTendance(o){
  var S=eqS(o.S),L=o.L2||[];if(L.length<2||!(o.atr>0))return null;
  var B=[];L.forEach(function(d){var s=o.SE&&o.SE[d];if(s)B=B.concat(s.j24)});
  if(B.length<10)return null;
  var o0=B[0][1],c1=B[B.length-1][4],vr=c1-o0,n=B.length,mx=(n-1)/2,my=0,i;
  for(i=0;i<n;i++)my+=B[i][4];my/=n;
  var sxy=0,sxx=0;for(i=0;i<n;i++){sxy+=(i-mx)*(B[i][4]-my);sxx+=(i-mx)*(i-mx)}
  var pente=sxx>0?sxy/sxx:0,varN=vr/o.atr,penteN=pente*(n-1)/o.atr,score=(varN+penteN)/2;
  var t=score>=S.tendSeuil?'hausse':score<=-S.tendSeuil?'baisse':'neutre';
  var D=(o.d1||[]).filter(function(b){return b[0]===L[0]||b[0]===L[1]}),st='';
  if(D.length===2){var hh=D[1][2]>D[0][2],hl=D[1][3]>D[0][3];st=hh&&hl?'montante':!hh&&!hl?'descendante':'mixte'}
  var fort=Math.abs(score)>=S.tendFort,niv=t==='neutre'?2:fort?0:1;
  var pas=Math.max(1,Math.ceil(n/160)),serie=[];for(i=0;i<n;i+=pas)serie.push(B[i][4]);serie.push(c1);
  var n0=o.SE[L[0]]?o.SE[L[0]].j24.length:0;
  return {niv:niv,tendance:t,fort:fort&&t!=='neutre',score:score,var:vr,pct:o0?vr/o0*100:0,varN:varN,penteN:penteN,structure:st,
    serie:serie,coupe:Math.round(n0/pas),o:o0,c:c1,dates:L};
}
function eqArt(x,prep){
  var e=x.g==='e',f=x.g==='f';
  if(prep==='au-dessus')return 'au-dessus '+(e?'de l’':f?'de la ':'du ')+x.nom;
  return prep+' '+(e?'l’':f?'la ':'le ')+x.nom;
}
/* Où on se situe : le prix du moment face aux niveaux (veille, nuit, ouverture, semaine, chiffres
   ronds). Près d'un niveau majeur = extrême de zone ; au milieu du range de la veille, loin des
   niveaux = milieu de range ; sinon zone correcte. o = {SE, L5, now, prix, atr, repli, S} */
function eqCalcPosition(o){
  var S=eqS(o.S),p=o.prix;if(!(p>0))return null;
  // Le marché des prix lus (o.mk, sinon celui de la stratégie) : son ouverture, ses chiffres ronds, son tick.
  var MK=o.mk||eqMarche(S.marche),rond=MK.id===S.marche?S.posRond:MK.rond,ouv=MK.ouv;
  var V=null,NU=null,OU=null,SEM=null,L=o.L5||[];
  if(o.repli){V=o.repli.veille||null;NU=o.repli.nuit||null;OU=o.repli.ouverture||null}
  else if(o.SE){
    var dv=L[L.length-1],r=dv&&o.SE[dv]&&o.SE[dv].rth;
    if(r&&r.length){var hb=eqHB(r);V={h:hb.h,b:hb.b,c:r[r.length-1][4],o:r[0][1],d:dv}}
    var N=eqNyDe(o.now/1000),jm=eqNyDe(o.now/1000+21600).d,s=o.SE[jm];
    if(s){
      var nb=s.j24.filter(function(b){var x=eqNyDe(b[0]);return b[0]*1000<=o.now&&(x.d<jm||x.m<ouv)});
      if(nb.length)NU=eqHB(nb);
      if(N.d===jm&&N.m>=ouv&&s.rth.length)OU=s.rth[0][1];
    }
    var tout=[];L.forEach(function(d){if(o.SE[d])tout=tout.concat(o.SE[d].j24)});
    if(tout.length)SEM=eqHB(tout);
  }
  if(!V||!(V.h>V.b))return null;
  var atr=o.atr>0?o.atr:V.h-V.b,lv=[];
  // g : le genre du nom (m, f, e = élidé) pour accorder « sous le », « au-dessus de la »…
  var add=function(k,nom,v,maj,g){if(v>0)lv.push({k:k,nom:nom,v:v,maj:!!maj,g:g||'m'})};
  add('pdh','plus haut de la veille',V.h,1);add('pdl','plus bas de la veille',V.b,1);add('pdc','clôture de la veille',V.c,0,'f');
  if(NU){add('onh','plus haut de la nuit',NU.h,1);add('onl','plus bas de la nuit',NU.b,1)}
  if(OU)add('ouv','ouverture du jour',OU,0,'e');
  if(SEM){add('sh','plus haut de la semaine',SEM.h,1);add('sl','plus bas de la semaine',SEM.b,1)}
  var r1=eqArr(Math.floor(p/rond+1e-9)*rond,MK.tick),r2=eqArr(Math.ceil(p/rond-1e-9)*rond,MK.tick);
  add('r1','chiffre rond',r1);if(r2!==r1)add('r2','chiffre rond',r2);
  var maj=lv.filter(function(x){return x.maj}).sort(function(a,b){return Math.abs(p-a.v)-Math.abs(p-b.v)});
  var proche=maj[0]||null,dist=proche?Math.abs(p-proche.v):Infinity,pct=(p-V.b)/(V.h-V.b);
  var niv=dist<=S.posProx*atr?2:pct>=S.posMilBas/100&&pct<=S.posMilHaut/100?0:1;
  // La phrase : le niveau le plus proche, la clôture, la place dans le range d'hier.
  var tous=lv.slice().sort(function(a,b){return Math.abs(p-a.v)-Math.abs(p-b.v)}),pr=tous[0],ph=[];
  var rel=function(x){var dd=p-x.v;return Math.abs(dd)<2*MK.tick?eqArt(x,'sur')+' ('+eqPx(x.v)+')':eqPts(Math.abs(dd),MK)+' '+eqArt(x,dd<0?'sous':'au-dessus')+' ('+eqPx(x.v)+')'};
  if(pr)ph.push(rel(pr));
  if(!pr||pr.k!=='pdc')ph.push((p>=V.c?'au-dessus':'en dessous')+' de la clôture ('+eqPx(V.c)+')');
  if(ph.length)ph[0]=ph[0].charAt(0).toLowerCase()+ph[0].slice(1);
  var zone=pct>1?'Au-dessus du range d’hier.':pct<0?'Sous le range d’hier.':pct>=.65?'Dans le haut du range d’hier ('+Math.round(pct*100)+' %).'
    :pct<=.35?'Dans le bas du range d’hier ('+Math.round(pct*100)+' %).':'Au milieu du range d’hier ('+Math.round(pct*100)+' %).';
  return {niv:niv,prix:p,niveaux:lv,proche:proche,dist:dist,pct:pct,atr:atr,veille:V,nuit:NU,ouv:OU,sem:SEM,mk:MK,rond:rond,
    phrase:ph.join(', ')+'. '+zone,rel:ph,zone:zone};
}
/* Le jour : les statistiques du trader ce jour de la semaine (journées, tous comptes additionnés),
   les cramages et les séances compliquées, et les annonces à fort impact (un cran de moins, sauf pour
   qui les trade : S.annonces = 'trade').
   o = {J:{iso:P&L}, cram:[iso], comp:{iso:1}, k, annonces:[{titre, ts, fort, hm}], S} */
function eqCalcJour(o){
  var S=eqS(o.S),k=o.k,dw=eqDow(k),par=[0,1,2,3,4,5,6].map(function(){return {n:0,s:0,g:0,c:0,cr:0}});
  Object.keys(o.J||{}).forEach(function(iso){if(iso>=k)return;var x=par[eqDow(iso)],v=o.J[iso];x.n++;x.s+=v;if(v>0)x.g++;if(o.comp&&o.comp[iso])x.c++});
  var crTot=0;(o.cram||[]).forEach(function(iso){iso=String(iso||'').slice(0,10);if(!/^\d{4}-\d{2}-\d{2}$/.test(iso)||iso>=k)return;crTot++;par[eqDow(iso)].cr++});
  var x=par[dw],forts=(o.annonces||[]).filter(function(e){return e.fort}),nom=EQ_JN[dw];
  if(dw===0||dw===6)return {niv:0,weekend:true,par:par,dw:dw,x:x,forts:[],alertes:[],nom:nom,crTot:crTot};
  var peu=x.n<S.jourMin,m=x.n?x.s/x.n:0,g=x.n?x.g/x.n:0,base;
  if(peu)base=1;else base=m>0&&g>=S.jourFav/100?2:m<0&&g<=S.jourDef/100?0:1;
  var cram=x.cr>=S.cramN&&crTot>0&&x.cr/crTot>=S.cramPart/100,comp=!peu&&x.c/x.n>=S.compPart/100;
  var newsCran=forts.length&&S.annonces!=='trade'?1:0,niv=Math.max(0,base-(cram||comp?1:0)-newsCran),al=[];
  if(cram)al.push({t:'Le '+nom+' concentre '+x.cr+' de tes '+crTot+' cramages',g:'r'});
  if(comp)al.push({t:eqPlur(x.c,'séance compliquée','séances compliquées')+' sur '+x.n+' le '+nom,g:'a'});
  forts.forEach(function(e){al.push({t:String(e.titre).replace(/\s+m\/m$/i,'')+' à '+(e.hm||''),g:'r'})});
  return {niv:niv,base:base,par:par,dw:dw,x:x,m:m,g:g,peu:peu,cram:cram,comp:comp,crTot:crTot,forts:forts,newsCran:newsCran,alertes:al,nom:nom};
}
/* L'heure d'un compte : ses fenêtres (minutes de Paris) face à ses statistiques par tranche d'une
   heure (alignées sur :30, l'ouverture de Wall Street) ; sans assez de trades, les premières minutes de
   chaque tranche de tes heures font office de prime time, et une fenêtre hors des sessions européenne et
   américaine (hors de tes heures déclarées aussi) est hors zone. o = {fen, defaut:[{de, a}], prime:[{de, a}]
   (ou [de, a]), zone:[{de, a}], trades:[{m, net}], annonces:[{titre, m, fort}], news:{min}, S} */
function eqTranche(m){return Math.floor((((m-30)%1440)+1440)%1440/60)}
function eqTranches(x,def){return Array.isArray(x)&&x.length?(typeof x[0]==='number'?[{de:x[0],a:x[1]}]:x):def}
function eqCalcHeure(o){
  var S=eqS(o.S),T=o.trades||[],B={};
  T.forEach(function(t){if(t.m==null||!isFinite(t.net))return;var b=eqTranche(t.m),x=B[b]||(B[b]={b:b,n:0,s:0,g:0});x.n++;x.s+=t.net;if(t.net>0)x.g++});
  var assez=T.length>=S.heureTr,W=o.fen&&o.fen.length?o.fen:(o.defaut||[{de:930,a:1320}]);
  var pr=eqTranches(o.prime,[{de:930,a:930+S.primeDuree}]),zone=eqTranches(o.zone,[{de:540,a:1320}]);
  var tot=0,pos=0,neg=0,pri=0,hors=0;
  W.forEach(function(w){var a=w.a>w.de?w.a:w.a+1440;for(var m=w.de;m<a;m++){var mm=m%1440;tot++;
    if(assez){var x=B[eqTranche(mm)];if(x&&x.s>0)pos++;else if(x&&x.s<0)neg++}
    else{if(eqDans(mm,pr))pri++;if(!eqDans(mm,zone))hors++}}});
  var niv=null;
  if(tot)niv=assez?(pos/tot>=S.heurePrime/100?2:neg/tot>=S.heurePrime/100?0:1):(pri/tot>=S.heurePrime/100?2:hors/tot>=S.heurePrime/100?0:1);
  var L=Object.keys(B).map(function(b){return B[b]}).filter(function(x){return x.n>=3});
  var best=L.filter(function(x){return x.s>0}).sort(function(a,b){return b.s-a.s}).slice(0,2);
  var pire=L.filter(function(x){return x.s<0}).sort(function(a,b){return a.s-b.s})[0]||null;
  var marge=o.news&&o.news.min>0?o.news.min:0;
  var dans=(o.annonces||[]).filter(function(e){return e.fort&&e.m!=null&&W.some(function(w){var a=w.a>w.de?w.a:w.a+1440;return [e.m,e.m+1440].some(function(m){return m+marge>=w.de&&m-marge<a})})});
  return {niv:niv,B:B,assez:assez,n:T.length,best:best,pire:pire,W:W,defaut:!(o.fen&&o.fen.length),prime:pr,dans:dans,marge:marge,
    cover:{tot:tot,pos:pos,neg:neg,pri:pri,hors:hors}};
}
/* Le clip size conseillé d'un compte : base × type × avancement × journée, arrondi à l'entier
   inférieur, au moins 1 (0 un jour de stop). o = {type, base, ddPct, objPct, preFeu, regime, saisie, S} */
function eqCalcClip(o){
  var S=eqS(o.S),base=o.base>0?o.base:1;
  var fT=o.type==='live'?S.clipLive:o.type==='funded'?S.clipFin:1;
  var ddBas=o.ddPct!=null&&o.ddPct<S.clipDd/100,objHaut=o.type==='challenge'&&o.objPct!=null&&o.objPct>=S.clipObj/100;
  var fAv=ddBas||objHaut?S.clipAv:1,fJ=(o.preFeu==='prudence'?S.clipPrud:1)*(o.regime==='extreme'?S.clipExt:1);
  var brut=base*fT*fAv*fJ,conseil=o.preFeu==='stop'?0:Math.max(1,Math.floor(brut+1e-9));
  var man=o.saisie!=null&&o.saisie>=0,clip=man?o.saisie:conseil,niv;
  // Un jour de stop, toute taille est de trop… sauf le plus petit contrat du micro : il reste « standard » (choix de
  // l'utilisateur : le contrat minimal n'est jamais trop gros).
  if(conseil===0)niv=clip>0?(o.micro&&clip<=1?1:0):2;
  else niv=clip<=conseil?2:(clip-conseil<=1||(clip-conseil)/conseil<=.25)?1:0;
  // Moins d'un mini conseillé : en micro, ce serait n micros (dix micros par mini).
  var enMicro=!o.micro&&conseil>0&&brut<1?Math.max(1,Math.floor(brut*10+1e-9)):null;
  return {conseil:conseil,clip:clip,man:man,niv:niv,base:base,brut:brut,enMicro:enMicro,fT:fT,fAv:fAv,fJ:fJ,ddBas:ddBas,objHaut:objHaut,auDela:clip>conseil,micro:!!o.micro};
}
/* La branche de l'arbre : Tn = entrer en contrarien après la n-ième séquence amplitude → dynamique →
   matelas ; plus tard = plus sûr. Un conseil, pas une note : la branche à attendre aujourd'hui, pour un compte =
   l'arbre de ta stratégie pour son type (o.base, sinon S.arbre), un cran plus tard sous brDd1 % de drawdown
   restant (deux sous brDd2 %), un cran de plus pour protéger l'acquis (challenge à brObj % de l'objectif,
   financé ou live au palier de payout), un cran de plus un jour de prudence ou de volatilité extrême ;
   au-delà de T4 : « T4 ou au-delà » ; un jour de stop : aucune entrée.
   o = {type, base, ddPct, objPct, palier, preFeu, regime, S} */
function eqCalcBranche(o){
  var S=eqS(o.S),R=[],arb=eqArbreNet(S.arbre),base=o.base>=1&&o.base<=4?Math.round(o.base):arb[o.type]||arb.challenge,t=base;
  R.push('ton arbre : T'+base+' en '+(EQ_PH_MIN[o.type]||'challenge'));
  if(o.ddPct==null)R.push('drawdown non renseigné');
  else{var pc=Math.round(o.ddPct*100);
    if(o.ddPct<S.brDd2/100){t+=2;R.push('drawdown restant '+pc+' %, sous '+S.brDd2+' % : deux crans plus tard')}
    else if(o.ddPct<S.brDd1/100){t+=1;R.push('drawdown restant '+pc+' %, sous '+S.brDd1+' % : un cran plus tard')}
    else R.push('drawdown restant '+pc+' %')}
  if(o.type==='challenge'&&o.objPct!=null){
    if(o.objPct>=S.brObj/100){t++;R.push('challenge à '+Math.round(o.objPct*100)+' % de l’objectif : protège l’acquis, un cran plus tard')}
    else R.push('challenge à '+Math.round(o.objPct*100)+' % de l’objectif')}
  if(o.type!=='challenge'&&o.palier){t++;R.push('au palier de payout : protège l’acquis, un cran plus tard')}
  if(o.preFeu==='prudence'||o.regime==='extreme'){t++;R.push((o.preFeu==='prudence'?'journée en prudence':'volatilité extrême')+' : un cran plus tard')}
  var stop=o.preFeu==='stop';if(stop)R.push('journée au stop : aucune entrée');
  // En court, pour la ligne d'un compte : l'arbre, puis ce qui le fait entrer plus tard.
  var K=['arbre T'+base];
  if(o.ddPct!=null&&o.ddPct<S.brDd1/100)K.push('drawdown '+Math.round(o.ddPct*100)+' % : +'+(o.ddPct<S.brDd2/100?2:1));
  if(o.type==='challenge'&&o.objPct!=null&&o.objPct>=S.brObj/100)K.push('objectif à '+Math.round(o.objPct*100)+' % : +1');
  if(o.type!=='challenge'&&o.palier)K.push('palier de payout : +1');
  if(o.preFeu==='prudence'||o.regime==='extreme')K.push((o.preFeu==='prudence'?'prudence':'volatilité extrême')+' : +1');
  if(stop)K.push('journée au stop');
  return {conseil:stop?0:Math.min(4,t),brut:t,au:!stop&&t>4,stop:stop,base:base,raisons:R,court:K};
}
// Une branche d'autrefois (fiche v2 : cpt.branche = {t} ou {niv} : 2 = T1, 1 = T2 – T3, 0 = T4 et au-delà) relue en T1 à T4.
function eqBrT(x){if(!x)return null;var t=Math.round(Number(x.t));if(t>=1&&t<=4)return t;return x.niv===2?1:x.niv===1?2:x.niv===0?4:null}
// Le conseil en mots : « T2 », « T4 ou au-delà », « aucune entrée » ; « Attends T2 » ; en court : « T2 », « T4+ », « aucune ».
function eqBrConseil(R){return R.stop?'aucune entrée':R.au?'T4 ou au-delà':'T'+R.conseil}
function eqBrAttends(R){return R.stop?'Aucune entrée':'Attends '+eqBrConseil(R)}
function eqBrCourt(R){return R.stop?'aucune':R.au?'T4+':'T'+R.conseil}
/* Le contexte macro : les annonces du jour (et leur chiffre), le pétrole, la carte du Nasdaq (huit
   poids lourds), l'Asie, les semi-conducteurs, la Fed et les taux, le fil. News majeure = une
   annonce à fort impact aujourd'hui (pas encore tombée, ou tombée depuis peu) ; calme relatif = au
   moins deux composantes nettement pesantes ; sinon dégagé.
   Selon le marché de la stratégie (EQ_MARCHES[].poids) : une composante qui est le marché lui-même ne compte
   pas (le pétrole pour le pétrole), ce qui est propre au Nasdaq (poids lourds, semi-conducteurs) pèse moins
   ailleurs — il faut un mouvement plus fort (seuil ÷ poids) — ou pas du tout (pétrole, or).
   o = {mac, nq:{prix, pc}, sym, annonces:[{titre, ts, fort, hm, res}], fil:[{t, d}], k, now, auj, S} */
var EQ_POIDS_NQ={NVDA:9,MSFT:8,AAPL:8,AMZN:5,META:4,GOOGL:4,AVGO:4,TSLA:3};
var EQ_NOMS_NQ={NVDA:'Nvidia',MSFT:'Microsoft',AAPL:'Apple',AMZN:'Amazon',META:'Meta',GOOGL:'Alphabet',AVGO:'Broadcom',TSLA:'Tesla'};
var EQ_ASIE={N225:['Nikkei',.35],HSI:['Hang Seng',.25],TWII:['Taïwan',.2],KS11:['Kospi',.2]};
var EQ_FIL_RE=/\b(fed|fomc|powell|rate|rates|yield|treasur|tariff|chip|chips|semiconductor|nvidia|oil|opec|crude|inflation|cpi|ppi|payroll|jobs|recession|china|nasdaq|trump)/i;
function eqCalcMacro(o){
  var S=eqS(o.S),mac=o.mac||{},C=[],now=o.now||Date.now(),dcourt=function(iso){return iso?eqDate(iso,{day:'numeric',month:'short'}):''};
  var MK=eqMarche(S.marche),W=MK.poids,sym=o.sym||MK.id;
  // Un seuil de composante, pour ce marché : divisé par son poids (0 : elle ne compte pas).
  var seuilW=function(v,w){return w>0?v/w:Infinity},noteW=function(w,v,u){return w>0&&w<1?' · pour '+MK.de+', pèse à partir de '+v+(u||' %'):''};
  // 1. Les annonces du jour
  var A=(o.annonces||[]).slice().sort(function(a,b){return a.ts-b.ts}),forts=A.filter(function(e){return e.fort});
  var actives=forts.filter(function(e){return !o.auj||e.ts>now-S.mxNews*60000});
  var an={id:'annonces',nom:'Annonces du jour',ico:'calendrier',indispo:o.annonces==null,liste:A.map(function(e){
    var tombe=o.auj?e.ts<=now:false;return {hm:e.hm,titre:e.titre,fort:e.fort,tombe:tombe,res:e.res||null}})};
  if(an.indispo){an.val='—';an.txt='Agenda indisponible.'}
  else if(!A.length){an.val='Rien';an.txt='Pas d’annonce américaine d’impact moyen ou fort.';an.sens='pos'}
  else{an.val=forts.length?forts.map(function(e){return e.hm}).filter(function(v,i,a){return a.indexOf(v)===i}).join(', '):eqPlur(A.length,'annonce');
    var nomE=function(e){return String(e.titre).replace(/\s+m\/m$/i,'')};
    an.txt=eqGrouper((forts.length?forts:A).slice(0,4),function(e){return e.hm}).sort(function(a,b){return a.L[0].ts-b.L[0].ts}).map(function(g){
      var e=g.L[0],r=e.res&&o.auj&&e.ts<=now?' : '+e.res.actuel+(e.res.prevu?' (attendu '+e.res.prevu+')':'')+(e.res.ecart==='haut'?' → au-dessus':e.res.ecart==='bas'?' → en dessous':e.res.ecart==='egal'?' → conforme':''):'';
      return eqEt(g.L.map(nomE))+' à '+g.v+r}).join(' · ');
    an.sens=actives.length?'neg':'';an.pesant=false}
  C.push(an);
  // 2. Le pétrole
  var cl=mac.CL,pet={id:'petrole',nom:'Pétrole',ico:'vague',poids:W.petrole};
  if(W.petrole<=0)pet=null;
  else if(cl&&cl.pct!=null){
    var d1=cl.d1||[],r5=d1.length>=6&&d1[d1.length-6][1]>0?(cl.p-d1[d1.length-6][1])/d1[d1.length-6][1]*100:null;
    pet.val=eqPctS(cl.pct);pet.chiffre=cl.pct;
    pet.txt=eqPx2(cl.p)+' $ · '+eqPctS(cl.pct)+' sur la séance'+(r5!=null?', '+eqPctS(r5)+' sur 5 séances':'')+(cl.pct>=2?' : pression sur l’inflation':cl.pct<=-2?' : détend l’inflation':' : stable');
    pet.sens=cl.pct>=2?'neg':cl.pct<=-2?'pos':'';pet.pesant=Math.abs(cl.pct)>=seuilW(S.mxPetrole,W.petrole);pet.court='pétrole '+(Math.abs(cl.pct)<1?'stable':eqPctS(cl.pct));
    pet.txt+=noteW(W.petrole,'±'+eqNum(seuilW(S.mxPetrole,W.petrole),1));
    pet.sous=eqPx2(cl.p)+' $'+(r5!=null?' · 5 séances '+eqPctS(r5):'')+(cl.pct>=2?' · inflation':'');
  }else{pet.indispo=true;pet.val='—';pet.txt='Pétrole indisponible.'}
  if(pet)C.push(pet);
  // 3. La carte du Nasdaq : les huit poids lourds (poids approximatifs dans le Nasdaq 100)
  var Lo=mac.lourds||{},cles=Object.keys(EQ_POIDS_NQ).filter(function(s){return Lo[s]&&Lo[s].pct!=null}),car={id:'carte',nom:MK.id==='NQ'?'La carte du Nasdaq':'Les poids lourds de la tech',court2:'Poids lourds',ico:'grille',poids:W.carte};
  if(W.carte<=0)car=null;
  else if(cles.length){
    var sp=0,sw=0,hausse=0;cles.forEach(function(s){sp+=Lo[s].pct*EQ_POIDS_NQ[s];sw+=EQ_POIDS_NQ[s];if(Lo[s].pct>0)hausse++});
    var wm=sp/sw,tri=cles.slice().sort(function(a,b){return Lo[b].pct-Lo[a].pct}),fort=tri[0],faible=tri[tri.length-1];
    var nqv=o.nq&&o.nq.prix>0&&o.nq.pc>0?(o.nq.prix-o.nq.pc)/o.nq.pc*100:null;
    car.val=eqPctS(wm,2);car.chiffre=wm;
    car.txt=hausse+' sur '+cles.length+' montent · '+EQ_NOMS_NQ[fort]+' '+eqPctS(Lo[fort].pct)+', '+EQ_NOMS_NQ[faible]+' '+eqPctS(Lo[faible].pct)+(nqv!=null?' · '+sym+' '+eqPctS(nqv,2)+' depuis la clôture':'')+' (moyenne pondérée, poids approximatifs)'
      +noteW(W.carte,'−'+eqNum(seuilW(S.mxLourds,W.carte),2));
    car.sens=wm>=.3?'pos':wm<=-.3?'neg':'';car.pesant=wm<=-seuilW(S.mxLourds,W.carte);car.court='poids lourds '+eqPctS(wm);
    car.sous=hausse+' sur '+cles.length+' montent'+(nqv!=null?' · '+sym+' '+eqPctS(nqv,2):'');
    car.lourds=tri.map(function(s){return {s:s,nom:EQ_NOMS_NQ[s],pct:Lo[s].pct,w:EQ_POIDS_NQ[s]}});
  }else{car.indispo=true;car.val='—';car.txt='Poids lourds indisponibles.'}
  if(car)C.push(car);
  // 4. L'Asie : le MSCI AC Far East (publié une fois par jour) et la nuit asiatique
  var As=mac.asie||{},asi={id:'asie',nom:'L’Asie',court2:'Asie',ico:'globe'},sa=0,swa=0,parts=[];
  Object.keys(EQ_ASIE).forEach(function(s){var x=As[s];if(!x||x.pct==null)return;
    var vieux=x.d&&o.k&&x.d<eqDecale(o.k,-4);if(vieux)return;
    sa+=x.pct*EQ_ASIE[s][1];swa+=EQ_ASIE[s][1];parts.push(EQ_ASIE[s][0]+' '+eqPctS(x.pct)+(x.d&&o.k&&x.d!==o.k?' ('+dcourt(x.d)+')':''))});
  var ms=As.MSCI;
  if(swa||ms){
    var wa=swa?sa/swa:null;
    asi.val=wa!=null?eqPctS(wa):eqPctS(ms.pct);asi.chiffre=wa!=null?wa:ms.pct;
    asi.txt=(parts.length?'La nuit : '+parts.join(', '):'')+(ms&&ms.pct!=null?(parts.length?' · ':'')+'MSCI AC Far East '+eqPctS(ms.pct)+(ms.maj?' (publié le '+eqDate(new Date(ms.maj*1000).toISOString().slice(0,10),{day:'numeric',month:'long'})+')':''):'');
    asi.sens=asi.chiffre>=.5?'pos':asi.chiffre<=-.5?'neg':'';asi.pesant=asi.chiffre<=-S.mxAsie;asi.court='Asie '+eqPctS(asi.chiffre);
    asi.sous=(swa?'la nuit (pondérée)':'')+(ms&&ms.pct!=null?(swa?' · ':'')+'MSCI '+eqPctS(ms.pct):'');
  }else{asi.indispo=true;asi.val='—';asi.txt='Asie indisponible.'}
  C.push(asi);
  // 5. Les semi-conducteurs
  var sox=mac.SOX,tw=As.TWII,sem={id:'semis',nom:'Les semi-conducteurs',court2:'Semis',ico:'pile',poids:W.semis};
  if(W.semis<=0)sem=null;
  else if(sox&&sox.pct!=null){
    sem.val=eqPctS(sox.pct);sem.chiffre=sox.pct;
    sem.txt='SOX '+eqPctS(sox.pct)+' (dernière séance US)'+(tw&&tw.pct!=null?' · Taïwan (TSMC) '+eqPctS(tw.pct)+(tw.d&&o.k&&tw.d!==o.k?' ('+dcourt(tw.d)+')':' cette nuit'):'');
    sem.sens=sox.pct>=.5?'pos':sox.pct<=-.5?'neg':'';sem.pesant=sox.pct<=-seuilW(S.mxSox,W.semis);sem.court='semis '+eqPctS(sox.pct);
    sem.txt+=noteW(W.semis,'−'+eqNum(seuilW(S.mxSox,W.semis),1));
    sem.sous='SOX'+(tw&&tw.pct!=null?' · Taïwan '+eqPctS(tw.pct):'');
  }else{sem.indispo=true;sem.val='—';sem.txt='SOX indisponible.'}
  if(sem)C.push(sem);
  // 6. La Fed et les taux : la fourchette, ce que le marché attend (fed funds), le 10 ans, le dollar
  var fed=mac.fed,zq=mac.zq||[],tnx=mac.TNX,dxy=mac.DXY,tx={id:'taux',nom:'La Fed et les taux',court2:'Fed et taux',ico:'bouclier'},tp=[];
  if(fed||tnx||zq.length){
    var mil=fed?(fed.bas+fed.haut)/2:null;
    if(fed)tp.push('fourchette '+eqNum(fed.bas,2)+' – '+eqNum(fed.haut,2)+' %');
    if(mil!=null&&zq.length){var z=zq[zq.length-1],dz=z.taux-mil,moisNom=eqDate(z.mois+'-15',{month:'long',year:'numeric'});
      tx.attente=dz;tp.push(Math.abs(dz)<.1?'le marché n’attend pas de changement d’ici '+moisNom:'le marché attend une '+(dz>0?'hausse':'baisse')+' de '+eqNum(Math.abs(dz),2)+' pt d’ici '+moisNom)}
    var bp=tnx&&tnx.pc>0?(tnx.p-tnx.pc)*100:null;
    if(tnx)tp.push('10 ans '+eqNum(tnx.p,2)+' %'+(bp!=null?' ('+eqSig(bp)+' pb)':''));
    if(dxy&&dxy.pct!=null)tp.push('dollar '+eqPctS(dxy.pct,2));
    tx.val=fed?eqNum(fed.bas,2)+' – '+eqNum(fed.haut,2)+' %':tnx?'10 ans '+eqNum(tnx.p,2)+' %':'—';
    tx.txt=eqMaj1(tp.join(' · '));tx.bp=bp;tx.zq=zq;tx.mil=mil;
    tx.sens=bp!=null&&bp>=4?'neg':bp!=null&&bp<=-4?'pos':'';tx.pesant=bp!=null&&bp>=S.mxTaux;tx.court=bp!=null?'10 ans '+eqSig(bp)+' pb':'';
    tx.sous=(tx.attente!=null?(Math.abs(tx.attente)<.1?'statu quo attendu':(tx.attente>0?'hausse':'baisse')+' attendue '+eqSig(tx.attente,2)+' pt'):'')+(tnx?(tx.attente!=null?' · ':'')+'10 ans '+(bp!=null?eqSig(bp)+' pb':eqNum(tnx.p,2)+' %'):'');
  }else{tx.indispo=true;tx.val='—';tx.txt='Taux indisponibles.'}
  C.push(tx);
  // 7. Le fil : les titres importants du jour
  var fil={id:'fil',nom:'Le fil',ico:'carnet'};
  if(o.fil){
    var deb=o.auj?now-14*3600e3:eqUtcDe(o.k,0,'Europe/Paris'),fin=o.auj?now:deb+864e5;
    fil.titres=o.fil.filter(function(t){return t.d>=deb&&t.d<=fin&&(EQ_FIL_RE.test(t.t)||!!(MK.fil&&MK.fil.test(t.t)))}).sort(function(a,b){return b.d-a.d}).slice(0,3);
    fil.val=fil.titres.length?eqPlur(fil.titres.length,'titre'):'Calme';fil.sous=fil.titres.length?eqHM(fil.titres[0].d)+' '+fil.titres[0].t:'rien de marquant';fil.txt=fil.titres.length?fil.titres.map(function(t){return eqHM(t.d)+' '+t.t}).join(' · '):'Rien de marquant dans le fil.';fil.sens='';
  }else{fil.indispo=true;fil.val='—';fil.txt='Fil indisponible.'}
  C.push(fil);
  var pes=C.filter(function(c){return c.pesant}),niv=actives.length?0:pes.length>=S.mxPesants?1:2;
  var porteurs=C.filter(function(c){return !c.pesant&&c.court&&!c.indispo}).map(function(c){return c.court});
  var nomN=['News majeure','Calme relatif','Dégagé'][niv];
  var resume=nomN+' : '+(actives.length?eqGrouper(actives,function(e){return e.hm}).sort(function(a,b){return a.L[0].ts-b.L[0].ts}).slice(0,2).map(function(g){return eqEt(g.L.map(function(e){return String(e.titre).replace(/\s+m\/m$/i,'')}))+' à '+g.v}).join(', ')+(porteurs.length||pes.length?' ; ':''):'')
    +(niv===1?'contexte agité ('+pes.map(function(c){return c.court}).join(', ')+')'+(porteurs.length?' ; '+porteurs.slice(0,2).join(', '):'')
      :(porteurs.slice(0,4).join(', ')+(pes.length?(porteurs.length?' ; ':'')+'seul'+(pes.length>1?'s':'')+' '+pes.map(function(c){return c.court}).join(', ')+' pèse'+(pes.length>1?'nt':''):'')));
  return {niv:niv,C:C,pes:pes,actives:actives,resume:resume.replace(/ : $/,'').replace(/ ; $/,'')};
}
// Le feu d'un score (sur max points) : vert, prudence ou stop (seuils de « Ta stratégie », ramenés à 20).
function eqCalcFeu(s,r,max,S){S=eqS(S);var x=s*20/(max||20);if(r>=S.feuRS||x<S.feuStop)return 'stop';if(x>=S.feuVert&&r<S.feuRV)return 'vert';return 'prudence'}
/* Le feu du jour : celui des paramètres notés (huit, ramenés sur 20 — les seuils jouent sur la valeur exacte),
   jamais plus clément que celui des sept qui ne dépendent pas du feu (sans le clip) — suivre un conseil de
   0 contrat ne rend pas la journée plus sûre. niv = {id: niveau} ; ids : les paramètres notés (EQ_NOTES ;
   une fiche v3 : EQ_NOTES_V3, la tendance comprise ; v2 : EQ_NOTES_V2, la branche aussi) ; null tant qu'il en manque. */
var EQ_RANG={stop:0,prudence:1,vert:2};
function eqPire(a,b){return a==null?b:b==null?a:EQ_RANG[a]<=EQ_RANG[b]?a:b}
// Ta forme plafonne le feu : pas au top (1), jamais mieux que la prudence ; pas en état (0), le stop.
function eqFeuForme(feu,fo){if(feu==null||fo==null)return feu;return fo===0?'stop':fo===1?eqPire(feu,'prudence'):feu}
/* Le feu et ce qui l'a fait : brut (le score des paramètres notés), jour (jamais plus clément que la journée sans le clip),
   feu (après ta forme, quand la fiche la demande : avecForme ; niv.forme dit alors ta forme). null tant qu'il manque un
   paramètre — ta forme comprise. */
function eqFeuParts(niv,S,ids,avecForme){
  ids=ids||EQ_NOTES;var s=0,r=0,s8=0,r8=0,nb=0,n8=0;
  ids.forEach(function(id){var v=niv[id];if(v==null)return;nb++;s+=v;if(v===0)r++;if(id!=='clipsize'&&id!=='branche'){n8++;s8+=v;if(v===0)r8++}});
  if(nb<ids.length||avecForme&&niv.forme==null)return null;
  var brut=eqCalcFeu(s,r,ids.length*2,S),jour=eqPire(brut,eqCalcFeu(s8,r8,n8*2,S)),fo=avecForme?niv.forme:null;
  return {brut:brut,jour:jour,feu:eqFeuForme(jour,fo),fo:fo};
}
function eqCalcFeuJour(niv,S,ids,avecForme){var x=eqFeuParts(niv,S,ids,avecForme);return x?x.feu:null}
// Les fiches d'avant : douze paramètres, sur 24.
function eqFeu24(s,r){if(r>=6||s<12)return 'stop';if(s>=18&&r<3)return 'vert';return 'prudence'}

/* ══════════ Les données ══════════ */
function eqData(){var d=ensureAccountingShape(getUserData()||{});if(!d.rituals||typeof d.rituals!=='object')d.rituals={};return d}
function eqActifs(){
  var A=(getUserData()||{}).accounts||{},rang={challenge:0,funded:1,live:2,demo:3};
  return Object.keys(A).filter(function(n){return A[n]&&(A[n].state||'active')==='active'}).sort(function(x,y){
    return (rang[eqSect(A[x])]-rang[eqSect(A[y])])||String(eqNomCompte(x)).localeCompare(String(eqNomCompte(y)),'fr',{numeric:true});
  });
}
// Les comptes actifs réels (jamais un compte démo) : ceux que le plan vise d'office la première fois.
function eqReelsActifs(){var A=(getUserData()||{}).accounts||{};return eqActifs().filter(function(n){return !(typeof estDemo==='function'&&estDemo(A[n]))})}
// La fiche d'un jour : celle qui est enregistrée, sinon un brouillon (rien n'est écrit tant qu'on ne touche à rien).
// Un brouillon reprend les comptes de la dernière équation, s'ils sont toujours actifs.
function eqFicheDe(k){
  var d=eqData(),f=d.rituals[k];
  if(f){
    if(!f.eq||typeof f.eq!=='object')f.eq={};
    if(!Array.isArray(f.accs))f.accs=[];
    if(!f.n||typeof f.n!=='object')f.n={};
    if(!f.cpt||typeof f.cpt!=='object')f.cpt={};
    // Une fiche v2, v3 ou v4 du jour (ou d'un jour à venir) suit déjà les règles d'aujourd'hui ; un jour passé garde sa
    // notation et son score.
    if((f.v===2||f.v===3||f.v===4)&&k>=eqAuj())eqFicheMaj(f);
    // Aujourd'hui (et après), la fiche suit la stratégie choisie ; un jour passé garde la sienne.
    if(k>=eqAuj()&&eqAvecForme(f)&&typeof eqStSuivre==='function')eqStSuivre(f);
    return f;
  }
  var act=eqActifs(),der=Object.keys(d.rituals).filter(function(x){return x<k&&(d.rituals[x].accs||[]).length}).sort().pop();
  var accs=der?d.rituals[der].accs.filter(function(n){return act.indexOf(n)>=0}):[];
  // La première fois (pas d'équation d'avant, ou plus aucun de ses comptes actif) : le plan vise d'office tous tes comptes
  // actifs réels, jamais un compte démo (31 octobre 2026) ; tu en retires dans « Reporter sur ». Rien ne part sur les séances
  // avant « Valider mon plan » (eqEcrire ne reporte qu'une fiche validée).
  if(!accs.length)accs=eqReelsActifs();
  var nf={v:5,eq:{},accs:accs,n:{},cpt:{},_neuf:true};
  if(typeof eqStSnap==='function')nf.st=eqStSnap(eqStActive());
  return nf;
}
// Les règles d'aujourd'hui : la branche devient un conseil (v3), puis la tendance au carnet une indication (v4), puis ta
// forme passe avant le feu (v5, rien à effacer) ; leur ancien niveau s'efface, leur note reste.
function eqFicheMaj(f){
  if(f.v===2){
    f.v=3;var nb=f.n&&f.n.branche;if(nb)['niv','val','man','auto','src','nivMan'].forEach(function(x){delete nb[x]});
    Object.keys(f.cpt||{}).forEach(function(nom){var b=f.cpt[nom]&&f.cpt[nom].branche;if(b){delete b.t;delete b.man;delete b.niv;delete b.val}});
  }
  if(f.v===3){f.v=4;var nc=f.n&&f.n.carnet;if(nc)['niv','man','auto','src','nivMan'].forEach(function(x){delete nc[x]})}
  if(f.v===4)f.v=5;
}
// Une fiche écrite avant la v2 (sans v) : douze paramètres, sur 24.
function eqAncienne(f){return !!f&&!f._neuf&&!(f.v>=2)&&(Object.keys(f.eq||{}).some(function(k){return k!=='avis'})||Object.keys(f.n||{}).length>0)}
// Une fiche v2 : dix paramètres notés, la branche comprise (elle garde son score).
function eqFicheV2(f){return !!f&&!f._neuf&&f.v===2}
// Une fiche v3 : neuf paramètres notés, la tendance au carnet comprise (elle garde son score).
function eqFicheV3(f){return !!f&&!f._neuf&&f.v===3}
// Une fiche v4 : huit paramètres notés, sans ta forme (elle garde son feu).
function eqFicheV4(f){return !!f&&!f._neuf&&f.v===4}
// La stratégie d'une fiche du jour (v5, strategies.js) : ses paramètres notés, ses indications, ses conseils.
function eqStDeFiche(f){return f&&f.st&&Array.isArray(f.st.notes)&&eqAvecForme(f)?f.st:null}
function eqNotes(f){var s=eqStDeFiche(f);if(s)return s.notes;return eqAncienne(f)?RISK_PARAMS.map(function(p){return p.id}):eqFicheV2(f)?EQ_NOTES_V2:eqFicheV3(f)?EQ_NOTES_V3:EQ_NOTES}
// Ta forme passe avant le feu sur une fiche d'aujourd'hui (v5) ; une fiche d'avant n'en avait pas.
function eqAvecForme(f){return !!f&&!eqAncienne(f)&&!eqFicheV2(f)&&!eqFicheV3(f)&&!eqFicheV4(f)}
// Les paramètres qui ne dépendent pas du feu (sans le clip ni la branche) : ils donnent la journée, qui règle le clip et la
// branche. Une fiche d'avant la v3, comme une v4 : les huit d'alors.
function eqNotesJour(f){var s=eqStDeFiche(f);return (s?s.notes:eqFicheV3(f)?EQ_NOTES_V3:EQ_NOTES).filter(function(id){return id!=='clipsize'&&id!=='branche'})}
// Un conseil (la branche) : ni noté ni non négociable — sauf sur une fiche v2, où il était noté.
function eqEstConseil(id,f){var s=eqStDeFiche(f);if(s)return s.conseil.indexOf(id)>=0;return EQ_CONSEIL_ORIG.indexOf(id)>=0&&!eqAncienne(f)&&!eqFicheV2(f)}
// Une indication (la tendance au carnet) : ni notée ni conseillée — sauf sur une fiche v3 ou d'avant, où elle était notée.
function eqEstIndic(id,f){var s=eqStDeFiche(f);if(s)return s.indic.indexOf(id)>=0;return EQ_INDIC_ORIG.indexOf(id)>=0&&!eqAncienne(f)&&!eqFicheV2(f)&&!eqFicheV3(f)}
// Un score affiché : ramené sur 20 (arrondi), les fiches d'avant sur 24.
function eqSur20(sc){return sc.v1?{s:sc.s,max:sc.max}:{s:Math.round(sc.s*20/(sc.max||20)),max:20}}
// Les comptes que l'équation regarde : ceux visés (les comptes démo après les réels), sinon tes comptes actifs réels (ceux
// d'un brouillon), sinon tous tes comptes actifs (qui n'a que des comptes démo).
function eqCibles(){var f=EQ.f,act=eqActifs(),s=(f&&f.accs||[]).filter(function(n){return act.indexOf(n)>=0});
  if(s.length>1&&typeof dmopReelsDabord==='function')s=dmopReelsDabord(s);
  if(s.length)return s;var r=eqReelsActifs();return r.length?r:act}
// Les comptes où le plan part quand tu le valides (et où il est reporté ensuite) : les comptes visés encore actifs.
function eqVises(){var f=EQ.f,act=eqActifs();return (f&&f.accs||[]).filter(function(n){return act.indexOf(n)>=0})}
/* Le monde de l'historique que l'équation lit (le Jour, l'Heure, la taille habituelle des carnets) : le réel, sauf quand elle ne
   regarde que des comptes démo — l'entraînement se lit alors sur l'entraînement ; un compte démo ne se mêle jamais à l'historique
   réel (outils/demo/). Pour qui n'a que des comptes démo, la démo. null : tout (sans le module des comptes démo). */
function eqMonde(){return typeof dmopMonde==='function'?dmopMonde(eqCibles()):null}
function eqCptVal(id,nom){var c=EQ.f&&EQ.f.cpt&&EQ.f.cpt[nom];return c&&c[id]||null}

/* Un texte d'autrefois (« Franche · 42 pts — ma note », ou un texte libre) relu en niveau, valeur et note. */
function eqLire(p,txt){
  txt=String(txt||'').trim(); if(!txt)return null;
  var o={niv:null,val:null,note:''},reste=txt,i;
  for(i=0;i<p.opts.length;i++){
    var o2=p.opts[i];
    if(eqNorm(txt).indexOf(eqNorm(o2))===0&&(txt.length===o2.length||/^[\s·—\-,:]/.test(txt.slice(o2.length)))){o.niv=i;reste=txt.slice(o2.length);break}
  }
  if(o.niv==null){o.note=txt;return o}
  var m=/^\s*(?:·\s*([^—]*?))?\s*(?:—\s*([\s\S]*))?$/.exec(reste);
  if(m){
    var v=(m[1]||'').trim();
    if(v){
      var u=p.unit?new RegExp('\\s*'+p.unit.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'$'):null,num=v.replace(u||/$^/,'').replace(/\s/g,'').replace(',','.');
      o.val=p.unit&&/^(amplitude|dynamique|matelas|clipsize)$/.test(p.id)&&/^-?\d+(\.\d+)?$/.test(num)?+num:v;
    }
    o.note=(m[2]||'').trim();
  }else o.note=reste.replace(/^[\s·—\-,:]+/,'');
  return o;
}
// Le marché d'une fiche : celui qu'elle a enregistré ; une fiche d'avant la stratégie lisait le Nasdaq.
function eqMkFiche(f){f=f||EQ.f;if(f&&f.marche)return eqMarche(f.marche);if(f&&!f._neuf&&(f.v===2||eqAncienne(f)))return EQ_MARCHES[0];return eqMk()}
function eqValTxt(p,v,mk){
  if(v==null||v==='')return '';
  if(typeof v==='number'&&p.id==='amplitude')return eqPts(v,mk||eqMkFiche());
  // Le clip size dans le contrat de ta stratégie : « 1 micro », « 3 minis » (sinon « contrats »).
  if(typeof v==='number')return eqNum(v,v%1?1:0)+(p.unit?' '+(p.unit==='contrats'?eqClipMot(Math.abs(v)):p.unit):'');
  return String(v);
}
function eqTexte(p,s){
  var t=[];
  if(s.niv!=null)t.push(p.opts[s.niv]);
  var v=eqValTxt(p,s.val); if(v)t.push(v);
  var txt=t.join(' · ');
  if(s.note)txt+=(txt?' — ':'')+s.note;
  return txt;
}
/* L'état d'un paramètre : ce que le trader a réglé ; sinon l'automatique (aujourd'hui, il suit les
   sources ; un autre jour, ce qui a été enregistré reste) ; sinon un texte d'autrefois relu.
   Dynamique et matelas (v2) : pas de niveau, une condition d'entrée. */
function eqEtat(id,f){
  f=f||EQ.f; var p=eqP(id,f),n=f.n[id],A=f===EQ.f?EQ.auto[id]:null,v1=eqAncienne(f);
  var note=n&&n.note||'';
  if(EQ_LOCK.indexOf(id)>=0&&!v1)return {niv:null,val:null,note:note,lock:true};
  if(eqEstConseil(id,f))return {niv:null,val:A&&A.val!=null?A.val:null,note:note,conseil:true,auto:A,src:A&&A.src};
  if(eqEstIndic(id,f))return {niv:null,val:A&&A.val!=null?A.val:n&&n.val!=null?n.val:null,note:note,conseil:true,indic:true,auto:A,src:A&&A.src,pq:n&&n.pq};
  if(n&&n.man)return {niv:n.niv!=null?n.niv:null,val:n.val,note:note,man:true,auto:A};
  // Les textes ne se relisent que sur une fiche d'avant : sur une fiche v2, les niveaux font foi.
  var L=!n&&v1?eqLire(p,f.eq[id]):null;
  if(L&&L.niv!=null)return {niv:L.niv,val:L.val,note:L.note,ancien:true,auto:A};
  if(L&&!note)note=L.note;   // un texte libre d'autrefois : il devient la note
  if(A&&A.niv!=null&&(EQ.k===eqAuj()||!n||n.niv==null))return {niv:A.niv,val:A.val,note:note,estAuto:true,auto:A,src:A.src};
  if(n&&(n.niv!=null||n.val!=null))return {niv:n.niv!=null?n.niv:null,val:n.val,note:note,estAuto:!!n.auto,src:n.src,auto:A,pq:n.pq};
  if(L)return {niv:null,val:null,note:note,ancien:true,auto:A};
  return {niv:null,val:A&&A.val!=null?A.val:null,note:note,auto:A,valAuto:!!(A&&A.val!=null)};
}
function eqScore(f){
  f=f||EQ.f;var ids=eqNotes(f),v1=eqAncienne(f),avF=eqAvecForme(f),s=0,nb=0,r=0,a=0,v=0,au=0,niv={};
  ids.forEach(function(id){var e=eqEtat(id,f);niv[id]=e.niv;if(e.niv==null)return;nb++;s+=e.niv;if(e.niv===0)r++;else if(e.niv===1)a++;else v++;if(e.estAuto)au++});
  // Ta forme ne compte pas de points : elle se dit (n et nb la comptent dans ce qu'il reste à régler) et passe avant le feu.
  var fo=avF?eqEtat('forme',f).niv:null;if(avF)niv.forme=fo;
  var complet=nb===ids.length&&(!avF||fo!=null),St=eqStrat(),max=ids.length*2,fp=complet&&!v1?eqFeuParts(niv,St,ids,avF):null,feu=complet?(v1?eqFeu24(s,r):fp.feu):null;
  // L'affichage : ramené sur 20 et arrondi (aff) ; le feu se décide sur la valeur exacte (s20). retenu : la journée sans le
  // clip est plus sévère que le score ; parForme : ta forme a baissé le feu.
  var o={s:s,nb:nb+(avF&&fo!=null?1:0),n:ids.length+(avF?1:0),nNotes:ids.length,nbNotes:nb,max:max,rouges:r,ambres:a,verts:v,autos:au,complet:complet,v1:v1,feu:feu,s20:v1?null:s*20/max,
    retenu:!!(fp&&fp.jour!==fp.brut),parForme:!!(fp&&fp.feu!==fp.jour),forme:avF?fo:undefined,avecForme:avF,
    manque:(avF&&fo==null?['forme']:[]).concat(ids.filter(function(id){return niv[id]==null}))};
  var z=eqSur20(o);o.aff=z.s;o.affMax=z.max;
  return o;
}
// Le score d'une fiche enregistrée (historique) : ses niveaux, ou ses textes d'autrefois relus.
function eqScoreFiche(f){
  var v1=eqAncienne(f),ids=eqNotes(f),s=0,nb=0,r=0,rouges=[];
  var nv={};
  ids.forEach(function(id){
    var n=f.n&&f.n[id],niv=n&&n.niv!=null?n.niv:null;
    if(niv==null&&v1){var L=eqLire(eqP(id,f),(f.eq||{})[id]);if(L&&L.niv!=null)niv=L.niv}
    nv[id]=niv;
    if(niv==null)return; nb++; s+=niv; if(niv===0){r++;rouges.push(id)}
  });
  var avF=eqAvecForme(f);if(avF)nv.forme=f.n&&f.n.forme&&f.n.forme.niv!=null?f.n.forme.niv:null;
  var max=ids.length*2,complet=nb===ids.length&&(!avF||nv.forme!=null);
  var o={s:s,nb:nb,n:ids.length,max:max,rouges:r,ids:rouges,v1:v1,forme:avF?nv.forme:undefined,
    feu:complet?(v1?eqFeu24(s,r):eqCalcFeuJour(nv,eqStrat(),ids,avF)):null};
  var z=eqSur20(o);o.aff=z.s;o.affMax=z.max;
  return o;
}
// Le niveau d'un paramètre pour un compte : la main du trader sur la tuile, sinon la lecture du compte, sinon le commun.
function eqNivCompte(id,nom){
  var e=eqEtat(id);
  if(EQ_CPT.indexOf(id)<0||e.man||e.ancien)return e.niv;
  var A=EQ.auto[id],c=A&&A.cpt&&A.cpt[nom];
  return c&&c.niv!=null?c.niv:e.niv;
}
function eqFeuCompte(nom){
  var ids=eqAncienne(EQ.f)?EQ_NOTES:eqNotes(EQ.f),avF=eqAvecForme(EQ.f),niv={};ids.forEach(function(id){niv[id]=eqNivCompte(id,nom)});
  if(avF)niv.forme=eqEtat('forme').niv;
  return eqCalcFeuJour(niv,eqStrat(),ids,avF);
}

/* ══════════ L'automatique : ce que le trader a dans l'app, plus les sources ══════════ */
// cles : ces comptes-là ; sinon les comptes du monde m (le réel, la démo ; rien : tous).
function eqMondeOk(a,m){return !m||typeof jdMondeOk!=='function'||jdMondeOk(a,m)}
function eqJournees(cles,m){
  var A=(getUserData()||{}).accounts||{},J={};
  (cles||Object.keys(A).filter(function(n){return eqMondeOk(A[n],m)})).forEach(function(n){var a=A[n];if(!a)return;['challenge','funded'].forEach(function(ph){
    ((a[ph]&&a[ph].days)||[]).forEach(function(d){
      if(!d||!/^\d{4}-\d{2}-\d{2}$/.test(String(d.date||'')))return;
      if(d.sw&&typeof d.sw==='object')return;   // une séance swing (des positions clôturées) : pas une journée de scalping
      var v=parseFloat(d.pl); if(!isFinite(v)||v===0)return;
      J[d.date]=(J[d.date]||0)+v;
    });
  })});
  return J;
}
/* Les trades des carnets (heure de Paris) : toutes les copies (par compte : Tc, tous les comptes, car un compte lit les siens) et
   les décisions (une par trade) du monde m (T ; T0 : de tous les comptes). */
function eqTradesTous(m){
  var r={Tc:[],T:[],T0:[]};
  try{if(typeof st2Trades==='function'){var x=st2Trades(getUserData(),'tout');r.Tc=x.Tc||[];r.T0=x.T||[]}}catch(_){}
  var A=(getUserData()||{}).accounts||{};
  r.T=m?r.T0.filter(function(t){return eqMondeOk(A[t.cle],m)}):r.T0;
  return r;
}
function eqTradesDe(cles){
  var T=eqTradesTous().T0;
  if(cles){var x=T.filter(function(t){return cles.indexOf(t.cle)>=0});if(x.length)return x}
  return T;
}
function eqHabituel(T,ct){var Q={};T.forEach(function(t){var q=Number(t.qty)||0,mi=eqEstMicro(t.rac);
    // Un trade en mini compté dans tes micros (× 10), un trade en micro dans tes minis (÷ 10, au moins 1).
    if(ct==='micro'&&!mi&&t.rac)q*=10;else if(ct==='mini'&&mi)q=Math.max(1,q/10);
    q=Math.round(q);if(q>0)Q[q]=(Q[q]||0)+1});
  var q=Object.keys(Q).map(Number).sort(function(a,b){return Q[b]-Q[a]||a-b})[0];return q?{q:q,part:Q[q]/T.length}:null}
var EQ_CLIP_RE=/^(\d+) contrats? au maximum$/i;
function eqReglesJour(dw){return (typeof dscRegles==='function'?dscRegles():[]).filter(function(r){return !(r.accounts||[]).length&&!(Array.isArray(r.jours)&&r.jours.length&&r.jours.indexOf(dw)<0)})}
// Ce qu'un compte apporte à l'équation : type, fenêtres, drawdown, avancement, taille de base, règles de la firme.
function eqInfoCompte(nom,k,TT){
  var d=getUserData()||{},acc=(d.accounts||{})[nom];if(!acc)return null;
  var type=eqPhase(acc),ph=(acc.phase||'challenge')==='funded'?'funded':'challenge',pd=acc[ph]||{};
  var R=typeof riskData==='function'?riskData():{comptes:{}},F=R.comptes&&R.comptes[nom],dw=eqDow(k);
  var FJ=F&&typeof ficheJourEff==='function'?ficheJourEff(F,dw):null,hor=FJ&&typeof ficheHoraires==='function'?ficheHoraires(FJ):[];
  var exc=!!(F&&F.parJour&&F.parJour[dw]),fen=hor.map(function(w){return {de:eqMn(w.de),a:eqMn(w.a),t:w.de+' → '+w.a,de0:w.de,a0:w.a}}),fenSrc=fen.length?'compte':'';
  if(!fen.length){
    eqReglesJour(dw).forEach(function(r){
      var m=/^Trader uniquement de (\d{2}:\d{2}) à (\d{2}:\d{2})$/.exec(String(r.label).trim())||/^Trader uniquement en .*\((\d{2}:\d{2}) → (\d{2}:\d{2})\)$/.exec(String(r.label).trim());
      if(m)fen.push({de:eqMn(m[1]),a:eqMn(m[2]),t:m[1]+' → '+m[2],regle:true});
    });
    if(fen.length)fenSrc='regle';
  }
  var E=null;try{E=typeof ddEtat==='function'?ddEtat(acc,ph):null}catch(_){E=null}
  var ddPct=E&&E.base>0?Math.max(0,E.room/E.base):null;
  var tot=(pd.days||[]).reduce(function(s,x){return s+(parseFloat(x&&x.pl)||0)},0),obj=0;
  try{obj=typeof objectifGlobal==='function'?objectifGlobal(pd,ph):0}catch(_){obj=0}
  var objPct=type==='challenge'&&obj>0?tot/obj:null,palier=false,cyc=null;
  if(type!=='challenge'&&typeof fundedCycle==='function'){try{cyc=fundedCycle(acc,acc.funded);palier=cyc.etape==='dispo'&&!cyc.jour1}catch(_){cyc=null;palier=false}}
  // La taille de base : la Discipline (le compte, sinon « N contrats au maximum »), le compte, le carnet.
  var base=0,baseSrc='',hab=null,mes=(TT.Tc||[]).filter(function(t){return t.cle===nom});
  if(FJ&&Number(FJ.clip)>0){base=Number(FJ.clip);baseSrc='Ta discipline'}
  if(!base)eqReglesJour(dw).some(function(r){var m=EQ_CLIP_RE.exec(String(r.label).trim());if(m){base=+m[1];baseSrc='Ta discipline';return true}return false});
  // Ta taille normale (Ton point de départ, gardée dans Ta stratégie) : avant le clip du compte et les carnets.
  if(!base){var tn=eqTailleNormale(nom,eqProfilEff(d));if(tn){base=tn;baseSrc='Ta stratégie'}}
  if(!base&&Number(acc.clipSize)>0){base=Number(acc.clipSize);baseSrc='Ton compte'}
  var ct=eqContrat(eqProfilEff(d));
  if(!base){hab=eqHabituel(mes,ct);if(hab){base=hab.q;baseSrc='Ton carnet'}}
  if(!base){hab=eqHabituel(TT.T||[],ct);if(hab){base=hab.q;baseSrc='Tes carnets'}}
  if(!base){base=1;baseSrc='Par défaut'}
  var news=null;try{news=typeof mtNewsDe==='function'?mtNewsDe(acc):null}catch(_){news=null}
  return {nom:nom,acc:acc,type:type,sect:eqSect(acc),ph:ph,fen:fen,fenSrc:fenSrc,exc:exc,E:E,ddPct:ddPct,tot:tot,obj:obj,objPct:objPct,palier:palier,cyc:cyc,
    base:base,baseSrc:baseSrc,news:news,dll:Number(acc.dailyLoss)>0?Number(acc.dailyLoss):0,mes:mes,firme:acc.propFirm||''};
}
// Les annonces américaines du jour k (heure de Paris) : l'agenda (api/agenda), sinon le calendrier de Minotor.
var EQ_MACRO_NOMS={CPI:'CPI',PPI:'PPI',NFP:'Emplois non agricoles (NFP)',FOMC:'Décision de la Fed (FOMC)'};
function eqNyMs(iso,min){return typeof mtNyMs==='function'?mtNyMs(iso,min):eqUtcDe(iso,min,'America/New_York')}
// Pour le pétrole, les stocks de brut (EIA, impact moyen dans l'agenda) comptent comme une annonce forte.
function eqAnnoncesDe(k,mk){
  var S=EQ.src.agenda,L=null,src='',fer=false,couvert=false,fortRe=mk&&mk.forts;
  if(S.e==='ok'&&S.evts&&S.evts.length){
    var us=S.evts.filter(function(e){return e.pays==='USD'||e.pays==='All'});
    var d0=eqParts(S.evts[0].ts,'America/New_York').iso,lun=eqDecale(d0,-eqDow(d0)),dim=eqDecale(lun,6);
    if(k>=lun&&k<=dim){
      couvert=true;src='Calendrier Minotor';
      fer=us.some(function(e){return e.impact==='Holiday'&&e.pays==='USD'&&eqParts(e.ts,'America/New_York').iso===k});
      L=us.filter(function(e){return e.impact!=='Holiday'&&e.pays==='USD'&&eqParts(e.ts,'Europe/Paris').iso===k})
        .map(function(e){return {id:e.id,ts:e.ts,titre:e.titre,fort:e.impact==='High'||!!(fortRe&&fortRe.test(e.titre)),haut:e.impact==='High',prevu:e.prevu||'',prec:e.prec||''}});
    }
  }
  if(!couvert){
    var M=typeof macroDe==='function'?macroDe(k):null;
    if(M==null)return {L:null,src:'',fer:false,hors:true};
    src='Calendrier Minotor';
    L=M.map(function(t){return {id:'mc'+k+t,ts:eqNyMs(k,t==='FOMC'?840:510),titre:EQ_MACRO_NOMS[t]||t,fort:true,haut:true,cal:true}});
  }
  L.sort(function(a,b){return a.ts-b.ts});
  var vus={};L=L.filter(function(e){var c=e.ts+'|'+e.titre;if(vus[c])return false;vus[c]=1;return true});
  L.forEach(function(e){e.hm=eqHM(e.ts);e.m=eqParisMin(e.ts);
    if(typeof mtResultat==='function'&&e.ts<=Date.now()&&!e.cal){try{e.res=mtResultat(e)}catch(_){e.res=null}}});
  return {L:L,src:src,fer:fer};
}
var EQ_SE=null;
function eqSeancesCache(m5,mk){var id=mk?mk.id:'NQ';if(EQ_SE&&EQ_SE.m5===m5&&EQ_SE.id===id)return EQ_SE.SE;var SE=eqCalcSeances(m5,mk);EQ_SE={m5:m5,id:id,SE:SE};return SE}
/* Le contexte d'un calcul : le jour, les réglages, le marché (séances, ATR, volatilité implicite), les comptes
   visés, les annonces. Le marché lu est celui de ta stratégie (MX) ; si la source a dû se replier sur un autre
   contrat (MY : le micro, un indice voisin), la base d'amplitude y est ramenée (ech : 0,25 du NQ à l'ES comme
   autrefois, sinon le rapport des bases conseillées) et le seuil s'arrondit au pas de MY. Des données d'un
   autre marché que celui de ta stratégie (relevées avant que tu en changes) ne sont pas lues. */
function eqContexte(){
  var k=EQ.k,now=Date.now(),auj=k===eqAuj(),S=eqStrat(),MX=eqMarche(S.marche),src=EQ.src.marche;
  var M=src.m&&src.e!=='err'&&(!src.ref||src.ref===MX.id)?src.m:null;
  var nq=M&&M.nq,MY=nq?eqMarcheDuSym(nq.sym):M&&M.repli?eqMarcheDuSym(M.repli.sym):MX;
  var ech=MY.id===MX.id?1:MX.id==='NQ'&&MY.id==='ES'?.25:MY.amp/MX.amp;
  EQ.mk=MY;
  var SE=nq&&nq.m5?eqSeancesCache(nq.m5,MY):{};
  var L5=eqSeancesAvant(SE,k,now,5,MY.clo),atr=nq&&nq.d1?eqCalcAtr(nq.d1,k,now,S.poids):null,vx=M&&M.vol?eqCalcVxn(M.vol,k,now,MX.vol):null;
  var monde=eqMonde(),TT=eqTradesTous(monde),cibles=eqCibles();
  return {k:k,now:now,auj:auj,demain:k>eqAuj(),S:S,M:M,nq:nq,SE:SE,L5:L5,atr:atr,vx:vx,rV:vx?vx.rV:1,ech:ech,pas:ech===.25?1:MY.seuilPas,monde:monde,
    sym:MY.id,mk:MY,MX:MX,TT:TT,infos:cibles.map(function(n){return eqInfoCompte(n,k,TT)}).filter(Boolean),an:eqAnnoncesDe(k,MX),
    heures:eqHeuresFen(S.heures,MX,k),repli:M&&M.repli?M.repli:null};
}
// L'heure de la donnée de marché : « 08:31 », ou le jour quand elle date (son retard ne se dit plus, 29 octobre 2026).
function eqHeureDonnee(C){
  var nq=C.nq||C.repli;if(!nq||!nq.maj)return '';
  var ms=nq.maj*1000,j=eqParts(ms,'Europe/Paris').iso;
  return (j!==eqAuj()?eqDate(j,{weekday:'long'})+' ':'')+eqHM(ms);
}
/* Chaque paramètre automatique : {niv, val, src, tip, pq (le pourquoi, en texte), cle:{v, s} (la valeur
   clé et sa légende), det (le détail en HTML), t (l'heure de la donnée), cpt (par compte)}. */
function eqCalculerAutos(){
  // La fiche d'aujourd'hui suit la stratégie choisie ; les familles suivent la fiche affichée (strategies.js).
  var st=null;
  if(typeof eqStAppliquer==='function'){if(EQ.f&&EQ.k>=eqAuj()&&eqAvecForme(EQ.f))eqStSuivre(EQ.f);st=eqStAppliquer(EQ.f)}
  var A={},C=eqContexte();
  EQ.ctx=C;EQ.auto=A;
  [['amplitude',eqAutoAmplitude],['retracement',eqAutoRetracement],['volatilite',eqAutoVolatilite],['carnet',eqAutoTendance],
   ['position',eqAutoPosition],['jour',eqAutoJour],['heure',eqAutoHeure],['macro',eqAutoMacro]].forEach(function(x){
    try{var r=x[1](C);if(r)A[x[0]]=r}catch(e){console.warn('Équation : '+x[0],e)}
  });
  // Une lecture que la stratégie range autrement (un retracement net contre une cassure…) : son niveau suit l'ordre de la
  // stratégie (nivO garde le niveau d'origine ; A.R, la lecture elle-même, ne change pas).
  if(st&&st.ord)Object.keys(st.ord).forEach(function(id){var x=A[id],o=st.ord[id];if(x&&x.niv!=null){x.nivO=x.niv;x.niv=o.indexOf(x.niv)}});
  // Le feu sans le clip ni la branche, qui en dépendent : il donne la journée (prudence, stop).
  EQ.preFeu=eqPreFeu();
  // La branche : seulement pour une stratégie qui entre par séquences (l'arbre T1 → T4).
  [['clipsize',eqAutoClip],['branche',eqAutoBranche]].filter(function(x){return x[0]!=='branche'||!st||st.arbre}).forEach(function(x){
    try{var r=x[1](C);if(r)A[x[0]]=r}catch(e){console.warn('Équation : '+x[0],e)}
  });
}
// La journée (sans le clip ni la branche), puis ta forme si tu l'as dite : pas au top, le clip passe à la demi-taille et la
// branche recule d'un cran ; pas en état, aucune entrée.
function eqPreFeu(){
  var ids=eqNotesJour(EQ.f),s=0,r=0,nb=0;
  ids.forEach(function(id){var e=eqEtat(id);if(e.niv==null)return;nb++;s+=e.niv;if(e.niv===0)r++});
  if(nb<ids.length)return null;
  return eqFeuForme(eqCalcFeu(s,r,ids.length*2,eqStrat()),eqAvecForme(EQ.f)?eqEtat('forme').niv:null);
}
// Le régime de volatilité, lu sur la lecture elle-même (une stratégie peut ranger ses niveaux autrement).
function eqRegime(){var e=eqEtat('volatilite'),c=typeof eqStCanon==='function'?eqStCanon('volatilite',e.niv):e.niv;return c===0?'extreme':c===1?'endormi':c===2?'ideale':null}
// La fenêtre d'un compte : la sienne (Discipline), sinon les heures de ta stratégie.
function eqFenDef(){var C=EQ.ctx;if(C&&C.heures)return C.heures;var S=eqStrat();return eqHeuresFen(S.heures,eqMarche(S.marche),EQ.k||eqAuj())}
function eqFenTxt(i){return i.fen.length?i.fen.map(function(w){return w.t}).join(' · '):eqFenDef().t}
/* Beaucoup de comptes : jamais plus de trois noms dans une phrase (« A, B, C et 5 autres ») ; des
   comptes au même conseil réunis (« 1 contrat pour tes 36 comptes », « T1 seulement : A, B »). */
function eqEt(n){return n.length<2?n.join(''):n.slice(0,-1).join(', ')+' et '+n[n.length-1]}
function eqNoms(L,max){max=max||3;var n=L.map(function(x){return eqNomCompte(typeof x==='string'?x:x.nom)});return n.length<=max?eqEt(n):n.slice(0,max).join(', ')+' et '+eqPlur(n.length-max,'autre')}
function eqGrouper(L,f){var G={},o=[];L.forEach(function(x){var k=f(x);if(!G[k]){G[k]={v:k,L:[]};o.push(G[k])}G[k].L.push(x)});return o.sort(function(a,b){return b.L.length-a.L.length})}
// Quatre noms au plus dans toute la phrase : au-delà, le nombre de comptes.
function eqParConseil(L,f){
  var G=eqGrouper(L,f),tot=L.length,reste=4;
  if(G.length===1)return eqMaj1(G[0].v)+' pour '+(tot===1?'ton compte':'tes '+tot+' comptes');
  return G.map(function(g,i){var n=g.L.length,v=i?g.v:eqMaj1(g.v);
    if(n<=3&&n<=reste){reste-=n;return v+' : '+eqNoms(g.L)}
    return v+' pour '+(n>1?n+' comptes':'un compte')}).join(' · ');
}
function eqLabelDates(L){return L.map(function(d){return eqDate(d,{weekday:'short',day:'numeric'})})}

function eqAutoAmplitude(C){
  if(!C.atr)return null;
  var P=function(v,o){return eqPts(v,C.mk,o)},PN=function(v){return eqPts(v,C.mk,{nu:true})};
  var cpts=C.infos.map(function(i){var x=eqCptVal('amplitude',i.nom);
    return {nom:i.nom,type:i.type,fen:i.fen.length?i.fen:null,saisie:x&&x.man?x.val:null,ddPct:i.ddPct,objPct:i.objPct,palier:i.palier,cyc:i.cyc}});
  var R=eqCalcAmplitude({SE:C.SE,L5:C.L5,atr:C.atr,rV:C.rV,ech:C.ech,pas:C.pas,comptes:cpts,S:C.S});if(!R)return null;
  var cpt={},faible=null;
  R.comptes.forEach(function(r){if(r.nom)cpt[r.nom]=r;if(!faible||r.niv<faible.niv)faible=r});
  var seuils=R.comptes.map(function(r){return r.seuil}),mn=Math.min.apply(null,seuils),mx=Math.max.apply(null,seuils),x0=R.comptes[0].x;
  // La semaine : la volatilité de la semaine passée face à la normale.
  var semL='ATR pondéré '+P(C.atr.pond)+', '+eqNum(C.atr.rA,2)+'× l’ATR 20 jours'+(C.vx?' ; '+C.vx.cle+' '+eqNum(C.vx.v,2)+(C.vx.moy?', '+eqNum(C.vx.v/C.vx.moy,2)+'× sa moyenne':''):' ; volatilité implicite indisponible');
  var un=R.comptes.length===1,r0=R.comptes[0];
  var pq=(un?eqMaj1(eqSeuilTxt(r0.x,r0.type,C.mk))+(r0.man?' (ta saisie : '+P(r0.seuil)+')':'')+'. Semaine : '+semL+'.'
      :'Ta base '+P(x0.base)+' × semaine '+eqSemaineMot(x0.fSem)+' '+eqFx(x0.fSem)+' ('+semL+'), puis le type et l’avancement de chaque compte : '
        +eqParConseil(C.infos,function(i){return P(cpt[i.nom].seuil)})+'.')
    +(faible&&faible.moy!=null?' La semaine passée : '+eqNum(faible.moy,1)+' mouvement'+(faible.moy>=2?'s':'')+' de '+P(faible.seuil)+' et plus par séance'+(faible.nom&&!un&&R.comptes.length<=4?' ('+eqNomCompte(faible.nom)+')':'')+'.'
      :faible&&faible.ratio!=null?' Sans barres de 5 minutes : ATR × volatilité = '+eqNum(faible.ratio,1)+' fois le seuil.':'');
  var mxTr=Math.max.apply(null,C.atr.t5.map(function(x){return x.v}).concat([1e-9])),lb=eqLabelDates(C.atr.t5.map(function(x){return x.d}));
  var Ga=eqGrouper(R.comptes.filter(function(r){return r.nom}),function(r){return eqSeuilTxt(r.x,r.type,C.mk)+'|'+(r.man?r.seuil:'')});
  var det='<div class="eq-g-tit">Les cinq séances · vrai range (ATR)</div><div class="eq-gb5">'+C.atr.t5.map(function(x,i){
      var mv=faible&&faible.mv&&C.L5.indexOf(x.d)>=0?faible.mv[C.L5.indexOf(x.d)]:null;
      return '<div class="eq-gb'+(x.w>1?' plein':'')+'" data-tip="'+eqE(lb[i]+' : vrai range '+P(x.v)+(x.w>1?', compte ×'+eqNum(x.w,1):'')+(mv!=null?' · '+eqPlur(mv,'mouvement')+' de '+P(faible.seuil)+' et plus':''))+'">'
        +'<em>'+PN(x.v)+'</em><i style="height:'+Math.max(6,x.v/mxTr*100).toFixed(1)+'%"></i><span>'+eqE(lb[i])+'</span><small>'+(mv!=null?eqPlur(mv,'mouv.','mouv.'):'—')+'</small></div>'}).join('')+'</div>'
    +(Ga.length?'<div class="eq-g-tit">Le seuil'+(Ga.length>1||R.comptes.length>1?', compte par compte':'')+'</div><ul class="eq-ch">'+Ga.slice(0,8).map(function(g){var r=g.L[0];
        return '<li><b>'+eqE(eqNoms(g.L.map(function(x){return x.nom})))+'</b><span>'+eqE(eqSeuilTxt(r.x,r.type,C.mk))+'</span>'+(r.man?'<em class="'+(r.sous?'a':'v')+'">ta saisie : '+eqE(P(r.seuil))+'</em>':'')+'</li>'}).join('')
      +(Ga.length>8?'<li class="suite">+ '+eqPlur(Ga.slice(8).reduce(function(x,g){return x+g.L.length},0),'autre compte')+'</li>':'')+'</ul>':'')
    +'<p class="eq-d-p">'+eqE(semL)+' → semaine '+eqSemaineMot(x0.fSem)+' × '+eqFx(x0.fSem)+' (bornée de 0,85 à 1,3). Puis le type (challenge × '+eqFx(C.S.fChal)+', financé × '+eqFx(C.S.fFin)+', live × '+eqFx(C.S.fLive)+') et l’avancement : drawdown restant sous '+C.S.brDd1+' % × '+eqFx(C.S.ampDd1)+', sous '+C.S.brDd2+' % × '+eqFx(C.S.ampDd2)
      +' ; challenge à '+C.S.brObj+' % de l’objectif ou palier de payout × '+eqFx(C.S.ampAcquis)+' ; bien à l’aise × '+eqFx(C.S.ampAise)+'. Jamais sous '+eqNum(C.S.ampPlancher)+' % de ta base. Les deux barres pleines comptent '+(C.S.poids===2?'double':'×'+eqNum(C.S.poids,1))+' ; sous chaque barre, les mouvements de '+P(faible?faible.seuil:mn)+' et plus dans ta fenêtre.'
    +(C.ech!==1?' Données '+C.sym+' (repli) : ta base y vaut '+P(C.S.ampMin*C.ech)+'.':'')+'</p>';
  return {niv:R.niv,val:faible?faible.seuil:mn,src:'Marché '+C.sym,t:C.nq&&C.nq.maj?C.nq.maj*1000:0,cpt:cpt,R:R,
    cle:{v:mn===mx?P(mn):PN(mn)+' → '+P(mx),s:'à attendre avant d’entrer'},pq:pq,det:det,
    tip:'Seuil = ta base ('+P(C.S.ampMin*C.ech)+', Ta stratégie) × la semaine (sa volatilité face à la normale, de 0,85 à 1,3) × le type de compte × son avancement (plus il doit être protégé, plus il attend un grand mouvement ; bien à l’aise, un peu moins), jamais sous '+eqNum(C.S.ampPlancher)+' % de ta base. Niveau : mouvements d’au moins le seuil par séance dans ta fenêtre — '+C.S.ampFranche+' et plus = franche, '+C.S.ampLimite+' à '+C.S.ampFranche+' = limite, moins = insuffisante.'};
}
// La fenêtre commune des comptes visés (pour le retracement) : leurs fenêtres réunies, sinon la séance US.
function eqFenCommune(C){var F=[],vu={};C.infos.forEach(function(i){i.fen.forEach(function(w){var c=w.de+'|'+w.a;if(!vu[c]){vu[c]=1;F.push(w)}})});return C.infos.length&&C.infos.every(function(i){return i.fen.length})?F:null}
function eqAutoRetracement(C){
  if(!C.atr||!C.L5.length)return null;
  var P=function(v){return eqPts(v,C.mk)};
  // Des données d'un autre contrat (repli) : son propre repli minimal compté.
  var S=C.mk.id===C.MX.id?C.S:Object.assign({},C.S,{retPb:C.mk.retPb});
  var seuil=eqCalcSeuil({rA:C.atr.rA,rV:C.rV,type:'challenge',S:C.S,ech:C.ech,pas:C.pas}).v,fen=eqFenCommune(C);
  var R=eqCalcRetracement({SE:C.SE,L5:C.L5,seuil:seuil,fen:fen,S:S});if(!R||R.niv==null)return null;
  var lect=R.lecture==='rotation'?'marché en rotation : la contrepartie est là':R.lecture==='directionnel'?'marché directionnel : les retours sont courts':'marché mixte';
  var pq='La semaine passée (mouvements de '+P(seuil)+' et plus), quand le marché montait, il redescendait de '+(R.haut.pct==null?'—':Math.round(R.haut.pct*100)+' %'+(R.haut.pts!=null?' ('+P(R.haut.pts)+')':''))
    +' ; quand il baissait, il remontait de '+(R.bas.pct==null?'—':Math.round(R.bas.pct*100)+' %'+(R.bas.pts!=null?' ('+P(R.bas.pts)+')':''))+'. Efficacité '+(R.eff!=null?eqNum(R.eff,2):'—')+' : '+lect+'.'+(R.court?' Échantillon court ('+eqPlur(R.n,'retour')+') : la séance la plus récente fait foi.':'');
  var jg=function(x,lab){var p=x.pct==null?0:Math.round(x.pct*100);return '<div class="eq-jg"><span>'+lab+'</span><i><b class="'+(p>=C.S.retNet?'v':p<C.S.retAucun?'r':'a')+'" style="width:'+Math.max(x.pct==null?0:2,p)+'%"></b><u style="left:'+C.S.retNet+'%"></u></i><em>'+(x.pct==null?'—':p+' %')+'<small>'+(x.pts!=null?P(x.pts)+' · ':'')+eqPlur(x.n,'retour')+'</small></em></div>'};
  var lb=eqLabelDates(R.dates);
  var det='<div class="eq-g-tit">Le retour après un mouvement (médiane pondérée)</div>'+jg(R.haut,'↑ puis ↓')+jg(R.bas,'↓ puis ↑')
    +'<div class="eq-g-tit">L’efficacité de chaque séance</div><div class="eq-ef5">'+R.effs.map(function(e,i){
      var c=e==null?'':e<=C.S.effRot?'rot':e>=C.S.effDir?'dir':'mix';
      return '<span class="'+c+'" data-tip="'+eqE(lb[i]+' : efficacité '+(e==null?'—':eqNum(e,2))+(c==='rot'?' (rotation)':c==='dir'?' (directionnel)':''))+'"><b>'+(e==null?'—':eqNum(e,2))+'</b><em>'+eqE(lb[i])+'</em></span>'}).join('')+'</div>'
    +'<p class="eq-d-p">Efficacité = |clôture − ouverture| ÷ chemin parcouru : '+eqNum(C.S.effRot,2)+' et moins = rotation, '+eqNum(C.S.effDir,2)+' et plus = directionnel. Le repère sur les jauges : '+C.S.retNet+' % (net).</p>';
  var vh=R.haut.pct==null?'—':Math.round(R.haut.pct*100)+' %',vb=R.bas.pct==null?'—':Math.round(R.bas.pct*100)+' %';
  return {niv:R.niv,val:'↑↓ '+vh+' · ↓↑ '+vb,src:'Marché '+C.sym,t:C.nq&&C.nq.maj?C.nq.maj*1000:0,R:R,seuil:seuil,
    cle:{v:'<span class="eq-cv-f">↑↓</span>'+vh+'<span class="eq-cv-f">↓↑</span>'+vb,html:true,s:'retour après une montée · après une baisse'},pq:pq,det:det,
    tip:'Net : retour médian ≥ '+C.S.retNet+' % et efficacité ≤ '+eqNum(C.S.effNet,2)+' ; aucun : retour < '+C.S.retAucun+' % ou efficacité ≥ '+eqNum(C.S.effDir,2)+' ; sinon partiel. Sur la semaine pondérée, dans ta fenêtre.'};
}
function eqAutoVolatilite(C){
  var R=eqCalcVolatilite({vx:C.vx,atr:C.atr,S:C.S});if(!R)return null;
  var vx=R.vx,a=R.atr,reg={extreme:'extrême',endormi:'modérée (marché endormi)',ideale:'idéale'}[R.regime];
  var pq=(vx?vx.cle+' '+eqNum(vx.v,2)+(vx.moy?' (moyenne 20 jours '+eqNum(vx.moy,2)+')':''):'Volatilité implicite indisponible')
    +(a?' · ATR de la semaine '+eqNum(a.rA,2)+'× la normale':'')+' → '+reg+'.'
    +(R.deux!=null?' Les deux derniers jours se sont '+(R.deux>1.1?'élargis':R.deux<.9?'resserrés':'tenus dans la norme')+' ('+eqPts(a.deux,C.mk)+' contre '+eqPts(a.pond,C.mk,{nu:true})+').':'')
    +(R.pente!=null?' Sur cinq séances, la peur '+(R.pente>=.08?'monte':R.pente<=-.08?'retombe':'reste stable')+' ('+eqPctS(R.pente*100,0)+').':'')
    +(R.regime==='extreme'?' Volatilité extrême : sois moins agressif en taille (clip conseillé réduit).':'');
  var det='';
  if(vx&&vx.serie&&vx.serie.length>2){
    var V=vx.serie.map(function(x){return x[1]}).concat([vx.v]),mn=Math.min.apply(null,V.concat([vx.moy||V[0]])),mx=Math.max.apply(null,V.concat([vx.moy||V[0]])),pad=(mx-mn)*.15||1;
    det+='<div class="eq-g-tit">'+vx.cle+' · 20 dernières clôtures et maintenant</div>'+eqCourbe(V,{min:mn-pad,max:mx+pad,ref:vx.moy,cls:R.regime==='extreme'?'r':'n',fin:true,h:76,refTxt:'moy. '+eqNum(vx.moy,1)});
  }
  if(a){var m=Math.max(a.pond,a.a20,a.deux);
    det+='<div class="eq-g-tit">L’ATR</div><div class="eq-hb">'+[['Pondéré (semaine)',a.pond,'p'],['20 jours',a.a20,''],['Deux derniers jours',a.deux,'']].map(function(x){
      return '<div class="'+x[2]+'"><span>'+x[0]+'</span><i><b style="width:'+(x[1]/m*100).toFixed(1)+'%"></b></i><em>'+eqPts(x[1],C.mk)+'</em></div>'}).join('')+'</div>';}
  var ix=vx?vx.cle:C.MX.vol[0];
  det+='<p class="eq-d-p">'+ix+' : sous '+eqNum(R.end,1)+' (et une semaine calme, ATR < '+eqNum(C.S.raEnd,2)+'×) = modérée ; à partir de '+eqNum(R.ext,1)+' (ou ATR ≥ '+eqNum(C.S.raExt,2)+'×) = extrême ; entre les deux = idéale.</p>';
  return {niv:R.niv,val:vx?vx.cle+' '+eqNum(vx.v,2):'ATR '+eqNum(a.rA,2)+'×',src:vx?vx.cle+' · '+((EQ_VOLX[vx.cle]||{}).de||''):'ATR '+C.sym,t:C.nq&&C.nq.maj?C.nq.maj*1000:0,R:R,
    cle:{v:vx?vx.cle+' '+eqNum(vx.v,2):'ATR '+eqNum(a.rA,2)+'×',s:(vx&&vx.moy?'moyenne 20 j '+eqNum(vx.moy,2):'')+(a?(vx&&vx.moy?' · ':'')+'ATR '+eqNum(a.rA,2)+'× la normale':'')},pq:pq,det:det,
    tip:'Extrême : '+ix+' ≥ '+eqNum(R.ext,1)+' ou ATR de la semaine ≥ '+eqNum(C.S.raExt,2)+'× ; modérée : marché endormi ; sinon idéale (on aime la volatilité). En extrême, le clip conseillé perd un tiers.'};
}
function eqAutoTendance(C){
  var L2=C.L5.slice(-2);if(L2.length<2||!C.atr)return null;
  var R=eqCalcTendance({SE:C.SE,d1:C.nq&&C.nq.d1,L2:L2,atr:C.atr.pond,S:C.S});if(!R)return null;
  var nomT={hausse:'haussière',baisse:'baissière',neutre:'neutre'}[R.tendance],st=R.structure==='montante'?'plus hauts et plus bas montants':R.structure==='descendante'?'plus hauts et plus bas descendants':R.structure==='mixte'?'structure mixte':'';
  // Lue sans sens : la stratégie est contrarienne (jamais d'achat ni de vente conseillés). Une indication (fiche v4) : ce que
  // fait le marché, sans « pour » ni « contre » ; une fiche v3 la notait encore.
  var ind=eqEstIndic('carnet',EQ.f);
  // Notée par une autre stratégie que celle d'origine (une cassure, une tendance…) : ce que la lecture vaut pour elle.
  var so=typeof eqStFiche==='function'?eqStFiche(EQ.f):null,autre=!ind&&so&&so.id!=='minotor',pour=function(c){return autre?eqStPour('carnet',c):['contre toi','neutre','pour toi'][c]};
  var lect=ind?' '+(R.tendance==='neutre'?'Marché équilibré':R.fort?'À sens unique':'Tendance nette, sans excès')+' : une indication, hors de la note.'
    :autre?' '+(R.tendance==='neutre'?'Marché équilibré':R.fort?'À sens unique':'Tendance nette')+' : '+pour(R.niv)+' ('+so.nom+').'
    :R.tendance==='neutre'?' Marché équilibré : la contrepartie est là pour un contrarien.'
    :R.fort?' Tendance à sens unique : elle déborde un contrarien.':' Tendance nette, sans excès : neutre pour un contrarien.';
  var pq='Les deux derniers jours : '+eqPctS(R.pct)+' ('+eqPts(R.var,C.mk,{signe:true})+', '+eqNum(Math.abs(R.varN),2)+' ATR) ; tendance '+nomT+(st?', '+st:'')+'.'+lect;
  var det='<div class="eq-g-tit">Les deux dernières séances (24 h, clôtures de 5 min)</div>'+eqCourbe(R.serie,{coupe:R.coupe,cls:'n',fin:true,h:86,labels:eqLabelDates(L2)})
    +'<p class="eq-d-p">Score '+eqSig(R.score,2)+' (variation '+eqNum(R.varN,2)+' ATR, pente '+eqNum(R.penteN,2)+' ATR), lu sans sens : sous ±'+eqNum(C.S.tendSeuil,2)+', marché équilibré'+(ind?'':' ('+pour(2)+')')+' ; à partir de ±'+eqNum(C.S.tendSeuil,2)+', tendance nette'+(ind?'':' ('+pour(1)+')')+' ; à partir de ±'+eqNum(C.S.tendFort,2)+', à sens unique'+(ind?'. Une indication sur le marché : elle n’entre ni dans la note ni dans le feu.':' ('+pour(0)+').')+'</p>';
  return {niv:R.niv,val:eqMaj1(nomT),src:'Marché '+C.sym,t:C.nq&&C.nq.maj?C.nq.maj*1000:0,R:R,
    cle:{v:'<span class="eq-cv-i">'+eqIco(R.tendance==='hausse'?'hausse':R.tendance==='baisse'?'baisse':'plat')+'</span>'+eqMaj1(nomT),html:true,s:eqPctS(R.pct)+' · '+eqPts(R.var,C.mk,{signe:true})+' en deux jours'},pq:pq,det:det,
    tip:ind?'La tendance des deux derniers jours (variation et pente, en ATR), lue sans sens : une indication sur le marché, hors de la note et du feu. Sous ±'+eqNum(C.S.tendSeuil,2)+' : marché équilibré ; au-delà : tendance nette ; à partir de ±'+eqNum(C.S.tendFort,2)+' : à sens unique.'
      :autre?'La tendance des deux derniers jours (variation et pente, en ATR), lue sans sens, pour '+so.nom+'. Sous ±'+eqNum(C.S.tendSeuil,2)+' : marché équilibré, '+pour(2)+' ; au-delà : tendance nette, '+pour(1)+' ; à partir de ±'+eqNum(C.S.tendFort,2)+' : à sens unique, '+pour(0)+'.'
      :'La tendance des deux derniers jours (variation et pente, en ATR), lue sans sens : ta stratégie est contrarienne. Sous ±'+eqNum(C.S.tendSeuil,2)+' : marché équilibré, pour toi ; au-delà : tendance nette, neutre ; à partir de ±'+eqNum(C.S.tendFort,2)+' : à sens unique, contre toi.'};
}
function eqAutoPosition(C){
  if(!C.auj)return null;
  var nq=C.nq||(C.repli&&{prix:C.repli.prix,maj:C.repli.maj});
  var R=eqCalcPosition({SE:C.repli?null:C.SE,L5:C.L5,now:C.now,prix:nq&&nq.prix,atr:C.atr?C.atr.pond:0,repli:C.repli,S:C.S,mk:C.mk});if(!R)return null;
  var P=function(v,o){return eqPts(v,C.mk,o)};
  var pq=C.sym+' '+eqPx2(R.prix)+' : '+R.phrase+(R.proche&&R.niv===2?' À '+P(R.dist)+' du '+R.proche.nom+' : un extrême de zone.':'');
  var hd=eqHeureDonnee(C);
  // L'échelle : les niveaux du plus haut au plus bas (les niveaux égaux au tick près réunis), le prix à sa place, la distance de chacun.
  var G=eqGrouper(R.niveaux,function(x){return String(Math.round(x.v/C.mk.tick))}).map(function(g){
    var noms=g.L.map(function(x){return x.nom}),maj=g.L.some(function(x){return x.maj}),pro=R.proche&&g.L.some(function(x){return x.k===R.proche.k});
    return {v:g.L[0].v,nom:eqMaj1(noms[0])+(noms.length>1?' · '+noms.slice(1).join(' · '):''),maj:maj,pro:pro}}).sort(function(a,b){return b.v-a.v});
  var lignes=[],pose=false;
  G.forEach(function(x){
    if(!pose&&x.v<R.prix){pose=true;lignes.push('<li class="prix"><i></i><span>'+C.sym+' maintenant</span><b>'+eqPx2(R.prix)+'</b><em></em></li>')}
    var d=x.v-R.prix;lignes.push('<li class="'+(x.maj?'maj':'')+(x.pro?' proche':'')+'"><i></i><span>'+eqE(x.nom)+'</span><b>'+eqPx(x.v)+'</b><em>'+P(d,{signe:true,nu:true})+'</em></li>');
  });
  if(!pose)lignes.push('<li class="prix"><i></i><span>'+C.sym+' maintenant</span><b>'+eqPx2(R.prix)+'</b><em></em></li>');
  var det='<div class="eq-g-tit">Les niveaux, du plus haut au plus bas (écart au prix, en '+(C.mk.u==='ticks'?'ticks':'points')+')</div><ul class="eq-ech">'+lignes.join('')+'</ul>'
    +'<p class="eq-d-p">'+(hd?'Donnée de '+eqE(hd)+'. ':'')+'Les niveaux majeurs (en blanc) : plus haut et plus bas de la veille, de la nuit, de la semaine ; les chiffres ronds tous les '+P(R.rond)+'. À moins de '+P(C.S.posProx*R.atr)+' ('+eqNum(C.S.posProx,2)+' ATR) de l’un d’eux = extrême de zone ; entre '+C.S.posMilBas+' et '+C.S.posMilHaut+' % du range de la veille = milieu de range.</p>';
  return {niv:R.niv,val:C.sym+' '+eqPx(R.prix)+' · '+Math.round(R.pct*100)+' % du range',src:'Marché '+C.sym,t:nq&&nq.maj?nq.maj*1000:0,R:R,
    cle:{v:C.sym+' '+eqPx2(R.prix),s:R.proche?P(Math.abs(R.prix-R.proche.v))+' '+eqArt(R.proche,R.prix<R.proche.v?'sous':'au-dessus'):''},pq:pq,det:det,
    tip:'Le prix du moment face aux niveaux de la veille, de la nuit et de la semaine. Indication à confirmer sur ton graphique.'};
}
function eqAutoJour(C){
  // L'historique du monde de l'équation (le réel ; la démo quand elle ne regarde que des comptes démo) : séances, cramages.
  var A0=(getUserData()||{}).accounts||{},A={};Object.keys(A0).forEach(function(n){if(eqMondeOk(A0[n],C.monde))A[n]=A0[n]});
  var J=eqJournees(null,C.monde),cram=[],comp={},dm=C.monde==='demo';
  Object.keys(A).forEach(function(n){var a=A[n];if(a&&a.blownAt&&/^\d{4}-\d{2}-\d{2}/.test(String(a.blownAt)))cram.push(String(a.blownAt).slice(0,10))});
  // Les séances compliquées : une perte d'au moins 60 % de la perte max du jour (sinon deux fois le P&L moyen), ou un bilan « non respecté ».
  var tous=[];Object.keys(A).forEach(function(n){var a=A[n];if(!a)return;['challenge','funded'].forEach(function(ph){((a[ph]&&a[ph].days)||[]).forEach(function(d){var v=parseFloat(d&&d.pl);if(d&&!(d.sw&&typeof d.sw==='object')&&/^\d{4}-\d{2}-\d{2}$/.test(String(d.date||''))&&isFinite(v)&&v!==0)tous.push({a:a,d:d.date,v:v})})})});
  var moyAbs=tous.length?Math.abs(tous.reduce(function(s,x){return s+x.v},0)/tous.length):0;
  tous.forEach(function(x){var dll=Number(x.a.dailyLoss)>0?Number(x.a.dailyLoss):0;if(dll?x.v<=-dll*C.S.compDll/100:(moyAbs>0&&x.v<=-C.S.compMoy*moyAbs))comp[x.d]=1});
  try{var RD=riskData().days||{};Object.keys(RD).forEach(function(iso){if(RD[iso]&&RD[iso].verdict==='ko'&&J[iso]!=null)comp[iso]=1})}catch(_){}
  var R=eqCalcJour({J:J,cram:cram,comp:comp,k:C.k,annonces:(C.an.L||[]),S:C.S}),nom=R.nom,x=R.x;
  var crans=[];if(R.cram||R.comp)crans.push(R.cram?'ce jour concentre tes cramages':'trop de séances compliquées ce jour-là');if(R.newsCran)crans.push('annonce à fort impact');
  var pq=R.weekend?'Le week-end, les futures sont fermés (sauf la reprise du dimanche soir).'
    :(R.peu?'Pas encore assez de séances le '+nom+' ('+x.n+') pour en tirer une tendance : neutre.'
      :'Le '+nom+' : '+eqPlur(x.n,'séance')+', '+Math.round(R.g*100)+' % gagnantes, en moyenne '+eqUsd(R.m)+'.')
    +(crans.length?' Un cran de moins : '+crans.join(', ')+'.':'')
    +(!R.weekend&&!R.forts.length&&C.an.L?' Pas d’annonce à fort impact ce jour-là.':'')
    +(R.forts.length?' '+R.forts.map(function(e){return String(e.titre).replace(/\s+m\/m$/i,'')+' à '+e.hm}).join(', ')+(R.newsCran?'':' : tu trades les annonces, pas de cran de moins')+'.':'');
  var ouv=[1,2,3,4,5],mxm=Math.max.apply(null,ouv.map(function(i){var q=R.par[i];return q.n?Math.abs(q.s/q.n):0}).concat([1]));
  var det='<div class="eq-g-tit">Ton P&L moyen par jour de la semaine</div><div class="eq-sem">'+ouv.map(function(i){
      var q=R.par[i],m=q.n?q.s/q.n:0,h=Math.round(Math.abs(m)/mxm*100);
      return '<span class="'+(i===R.dw?'on ':'')+(m>0?'pos':m<0?'neg':'')+'" data-tip="'+eqE(eqMaj1(EQ_JN[i])+' : '+(q.n?eqPlur(q.n,'séance')+', en moyenne '+eqUsd(m)+(q.cr?' · '+eqPlur(q.cr,'compte cramé','comptes cramés'):'')+(q.c?' · '+eqPlur(q.c,'séance compliquée','séances compliquées'):''):'pas de séance'))+'">'
        +'<em class="eq-sem-v">'+(q.n?eqUsd(m):'—')+'</em><i style="height:'+Math.max(q.n?5:0,h)+'%"></i><em>'+EQ_JN[i].slice(0,3)+(q.cr?'<u>'+'•'.repeat(Math.min(4,q.cr))+'</u>':'')+'</em></span>'}).join('')+'</div>'
    +'<p class="eq-d-p">Un point rouge sous un jour = un compte cramé ce jour-là. Favorable : P&L moyen positif et '+C.S.jourFav+' % de séances gagnantes ; défavorable : P&L moyen négatif et '+C.S.jourDef+' % ou moins.</p>';
  return {niv:R.niv,val:R.weekend?'Week-end':eqMaj1(nom),src:R.weekend?'Calendrier':dm?'Tes séances démo':'Tes séances',R:R,alertes:R.alertes,
    cle:{v:eqMaj1(nom),s:R.weekend?'marché fermé':R.peu?eqPlur(x.n,'séance')+' ce jour-là':eqUsd(R.m)+' en moyenne · '+Math.round(R.g*100)+' % gagnantes'},pq:pq,det:det,
    tip:'Lu sur tes journées '+(dm?'démo, celles de ton entraînement':typeof jdADemo==='function'&&jdADemo()?'(tes comptes réels additionnés : jamais tes comptes démo)':'(tous comptes additionnés)')+' de ce jour de la semaine ; un cran de moins si ce jour concentre tes cramages ou tes séances compliquées, un autre s’il y a une annonce à fort impact'+(C.S.annonces==='trade'?' (sauf pour toi : tu trades les annonces)':'')+'.'};
}
/* Les heures : la fenêtre de chaque compte (sa Discipline), sinon les heures de ta stratégie (C.heures : la réunion de
   tes sessions et de tes tranches) ; sans assez de trades, les premières minutes de chaque tranche (primeDuree) font
   office de prime time, et tes heures déclarées ne sont jamais « hors zone ». */
function eqAutoHeure(C){
  var T=C.TT.T||[],tous=T.map(function(t){return {m:t.pSec!=null?Math.floor(t.pSec/60):null,net:Number(t.net)||0}});
  var H=C.heures,defaut=H.L,prime=eqPrimes(H.L,C.S.primeDuree),zone=[{de:540,a:1320}].concat(H.L);
  var ouvP=eqNyVersParis(C.k,C.MX.ouv),cloP=eqNyVersParis(C.k,C.MX.clo);
  var an=(C.an.L||[]),cpt={},faible=null,infos=C.infos.length?C.infos:[null];
  infos.forEach(function(i){
    var mes=i?i.mes.map(function(t){return {m:t.pSec!=null?Math.floor(t.pSec/60):null,net:Number(t.net)||0}}):[];
    var src=mes.length>=C.S.heureTr?'compte':'tous',T2=src==='compte'?mes:tous;
    var R=eqCalcHeure({fen:i&&i.fen.length?i.fen:null,defaut:defaut,prime:prime,zone:zone,trades:T2,annonces:an,news:i&&i.news,S:C.S});
    R.srcT=src;R.info=i;
    if(i)cpt[i.nom]=R;
    if(R.niv!=null&&(!faible||R.niv<faible.niv))faible=R;
  });
  if(!faible)return null;
  var b=faible.best,p=faible.pire,ft=function(x){return eqHm(x.b*60+30)+'–'+eqHm(x.b*60+90)};
  var sans=C.infos.filter(function(i){return !i.fen.length});
  var pq=(faible.info&&!faible.info.fen.length?'Pas d’horaire dans ta Discipline'+(C.infos.length<2?'':sans.length===C.infos.length?' pour tes '+sans.length+' comptes':' pour '+(sans.length>3?sans.length+' comptes':eqNoms(sans)))+' : tes heures, '+eqMin1(H.nom)+' ('+H.t+'). ':'')
    +(faible.assez?(b.length?'Tes meilleures heures : '+b.map(function(x){return ft(x)+' ('+eqUsd(x.s)+', '+Math.round(x.g/x.n*100)+' %)'}).join(', '):'Pas d’heure nettement gagnante')+(p?' ; évite '+ft(p)+' ('+eqUsd(p.s)+')':'')+'.'
      :'Moins de '+C.S.heureTr+' trades lus : les '+C.S.primeDuree+' premières minutes de '+(prime.length>1?'chaque tranche de ':'')+'tes heures ('+prime.map(function(w){return w.t}).join(', ')+') comptent comme prime time.')
    +(faible.dans.length?' '+faible.dans.map(function(e){return String(e.titre).replace(/\s+m\/m$/i,'')+' à '+e.hm}).join(', ')+' pendant ta fenêtre.':'');
  // Le P&L par tranche d'une heure, et les fenêtres sur la journée.
  var BB=Object.keys(faible.B).map(function(k){return faible.B[k]}).sort(function(a,b){return ((a.b+16)%24)-((b.b+16)%24)});
  var mxs=Math.max.apply(null,BB.map(function(x){return Math.abs(x.s)}).concat([1]));
  var x=function(m){return (m/1440*100).toFixed(2)};
  var det=(BB.length?'<div class="eq-g-tit">Ton P&L par heure (heure de Paris, '+eqPlur(faible.n,'trade')+(faible.srcT==='compte'?' de ce compte':'')+')</div><div class="eq-hp">'+BB.map(function(q){
      return '<span class="'+(q.s>0?'pos':q.s<0?'neg':'')+'" data-tip="'+eqE(ft(q)+' : '+eqUsd(q.s)+' sur '+eqPlur(q.n,'trade')+', '+Math.round(q.g/q.n*100)+' % gagnants')+'"><i style="height:'+Math.max(4,Math.abs(q.s)/mxs*100).toFixed(1)+'%"></i><em>'+eqHm(q.b*60+30).slice(0,2)+'h30</em></span>'}).join('')+'</div>':'')
    +'<div class="eq-g-tit">Ta journée</div><div class="eq-frise" role="img" aria-label="Sessions et fenêtres, heure de Paris">'
      +'<i class="s-as" style="left:0;width:'+x(540)+'%"></i><i class="s-eu" style="left:'+x(540)+'%;width:'+x(Math.max(0,ouvP-540))+'%"></i><i class="s-us" style="left:'+x(ouvP)+'%;width:'+x(Math.max(0,cloP-ouvP))+'%"></i>'
      +faible.W.map(function(w){return eqSegs(w).map(function(g){return '<u style="left:'+x(g[0])+'%;width:'+(x(g[1])-x(g[0]))+'%"></u>'}).join('')}).join('')
      +an.filter(function(e){return e.fort}).map(function(e){return '<em style="left:'+x(e.m)+'%" data-tip="'+eqE(e.hm+' '+e.titre)+'"></em>'}).join('')
      +(C.auj?'<b style="left:'+x(eqParisMin(C.now))+'%"></b>':'')+'</div>'
    +'<div class="eq-frise-e">'+[0,540,ouvP,cloP].map(function(m){return '<span style="left:'+x(m)+'%">'+eqHm(m)+'</span>'}).join('')+'</div>'
    +'<p class="eq-d-p">Prime time : au moins '+C.S.heurePrime+' % de ta fenêtre sur des heures où tu gagnes ; hors zone : sur des heures où tu perds. Un point rouge = une annonce à fort impact.</p>';
  var fen=faible.info?eqFenTxt(faible.info):H.t;
  return {niv:faible.niv,val:fen,src:faible.assez?(C.monde==='demo'?'Tes carnets démo':'Tes carnets'):'Tes horaires',cpt:cpt,F:faible,prime:prime,defaut:defaut,
    cle:{v:fen,s:C.infos.length>1?'la fenêtre la plus faible ('+eqNomCompte(faible.info.nom)+')':faible.info&&faible.info.fen.length?'ta fenêtre':'tes heures (Ta stratégie)'},pq:pq,det:det,
    tip:'Heure de Paris. Tes fenêtres (ta Discipline, sinon les heures de ta stratégie) face à ton P&L par tranche d’une heure ; sans '+C.S.heureTr+' trades lus, les '+C.S.primeDuree+' premières minutes de tes heures font office de prime time.'};
}
function eqAutoMacro(C){
  var an=C.an,fil=EQ.src.fil.titres||(typeof MT!=='undefined'&&MT.fil&&MT.fil.titres)||null;
  var mac=C.auj||C.demain?(C.M&&C.M.macro)||{}:{},nq=C.auj&&C.nq?{prix:C.nq.prix,pc:C.nq.pc}:null;
  if(an.hors&&!Object.keys(mac).length)return {niv:null,src:'',pq:'Hors du calendrier tenu : à toi de juger le contexte.',det:'',cle:{v:'—',s:''}};
  var R=eqCalcMacro({mac:mac,nq:nq,sym:C.sym,annonces:an.L,fil:C.auj?fil:null,k:C.k,now:C.now,auj:C.auj,S:C.S});
  if(!C.auj&&!C.demain)R.C=R.C.filter(function(c){return c.id==='annonces'});
  /* Les règles news de tes firmes autour d'une annonce : seulement pour une annonce à fort impact de l'agenda (une
     annonce forte pour ton marché seulement, comme les stocks de pétrole pour le CL, n'en déclenche pas). */
  var reglesDe=function(e){
    var rg=[];if(!e||!e.haut)return {L:rg,G:[],txt:''};
    C.infos.forEach(function(i){var nw=i.news;if(!nw)return;
      var t=nw.min?'flat de '+eqHM(e.ts-nw.min*60e3)+' à '+eqHM(e.ts+nw.min*60e3)+' (±'+nw.min+' min)':nw.interdit?nw.txt.replace(/\s*\([^)]*\)\s*/g,' ').trim():'';
      if(t)rg.push({nom:i.nom,t:t})});
    var Gr=eqGrouper(rg,function(x){return x.t}),reste=4;
    return {L:rg,G:Gr,txt:Gr.map(function(g){var n=g.L.length;if(n<=3&&n<=reste){reste-=n;return eqNoms(g.L)+' '+g.v}return (n>1?n+' comptes':'un compte')+' '+g.v}).join(' ; ')};
  };
  var R0=reglesDe((an.L||[]).filter(function(x){return x.fort&&x.haut})[0]),regles=R0.L,reglesTxt=R0.txt,Gr=R0.G;
  R.regles=regles;R.reglesTxt=reglesTxt;
  var forts=(an.L||[]).filter(function(e){return e.fort});
  /* Ce que tu fais autour de chaque annonce forte (réunies par heure), d'après ta stratégie : tu coupes (flat de 5 min
     avant à 15 min après, élargi aux règles news de tes firmes), tu réduis (de 15 min avant à 15 min après) ou tu la
     trades (prudence au moment où elle tombe). */
  var ANN=EQ_ANN[C.S.annonces]||EQ_ANN.reduis,mxF=Math.max.apply(null,[0].concat(C.infos.map(function(i){return i.news&&i.news.min||0})));
  R.plans=eqGrouper(forts,function(e){return e.hm}).sort(function(a,b){return a.L[0].ts-b.L[0].ts}).map(function(g){
    var e=g.L[0],av=ANN.av,ap=ANN.ap,pl=g.L.length>1,h=g.L.filter(function(x){return x.haut})[0],rg=reglesDe(h);
    if(C.S.annonces==='coupe'&&h){av=Math.min(av,-mxF);ap=Math.max(ap,mxF)}
    var de=eqHM(e.ts+av*60e3),a=eqHM(e.ts+ap*60e3);
    return {nom:eqEt(g.L.map(function(x){return String(x.titre).replace(/\s+m\/m$/i,'')})),hm:e.hm,ts:e.ts,regles:rg.txt,
      t:C.S.annonces==='coupe'?'tu coupes autour, flat de '+de+' à '+a:C.S.annonces==='trade'?'tu '+(pl?'les':'la')+' trades, prudence au moment où '+(pl?'elles tombent':'elle tombe'):'taille réduite de '+de+' à '+a};
  });
  // « 14:30 CPI, Core CPI » : les annonces fortes réunies par heure.
  var court=eqGrouper(forts,function(e){return e.hm}).sort(function(a,b){return a.L[0].ts-b.L[0].ts}).slice(0,2).map(function(g){
    return g.v+' '+g.L.slice(0,2).map(function(e){return String(e.titre).replace(/\s+m\/m$/i,'')}).join(', ')+(g.L.length>2?' +'+(g.L.length-2):'')}).join(' · ');
  var det='';
  var A=an.L||[];
  if(A.length)det+='<div class="eq-g-tit">Les annonces du jour (heure de Paris)</div><ul class="eq-ev">'+A.slice(0,8).map(function(e){
      var g=typeof mtGlose==='function'?mtGlose(e.titre):'',r=e.res&&C.auj&&e.ts<=C.now?e.res:null;
      return '<li class="'+(e.fort?'fort':'moyen')+(C.auj&&e.ts<=C.now?' tombe':'')+'"><time>'+e.hm+'</time><span>'+eqE(e.titre)+(g&&g!==e.titre?'<small>'+eqE(g)+'</small>':'')
        +(r?'<small class="res '+(r.ecart||'')+'">'+eqE(r.actuel)+(r.prevu?' · attendu '+eqE(r.prevu):'')+(r.ecart==='haut'?' → au-dessus':r.ecart==='bas'?' → en dessous':r.ecart==='egal'?' → conforme':'')+'</small>':'')+'</span></li>'}).join('')
      +(A.length>8?'<li class="suite">+ '+(A.length-8)+' autres</li>':'')+'</ul>';
  if(regles.length)det+='<ul class="eq-regl">'+Gr.map(function(g){return '<li><b>'+eqE(eqNoms(g.L))+'</b><span>'+eqE(g.v)+'</span></li>'}).join('')+'</ul>';
  var tx=R.C.find(function(c){return c.id==='taux'});
  if(tx&&tx.zq&&tx.zq.length>1&&tx.mil!=null){
    var Z=tx.zq.map(function(z){return z.taux}),mn=Math.min.apply(null,Z.concat([tx.mil]))-.05,mx=Math.max.apply(null,Z.concat([tx.mil]))+.05;
    det+='<div class="eq-g-tit">Ce que le marché attend des taux (contrats fed funds)</div>'+eqCourbe(Z,{min:mn,max:mx,ref:tx.mil,refTxt:'milieu '+eqNum(tx.mil,3)+' %',cls:tx.attente>.1?'r':tx.attente<-.1?'v':'n',pts:true,h:70,labels:tx.zq.map(function(z){return eqDate(z.mois+'-15',{month:'short'})})});
  }
  var car=R.C.find(function(c){return c.id==='carte'});
  if(car&&car.lourds)det+='<div class="eq-g-tit">Les poids lourds (poids approximatifs)</div><div class="eq-lo">'+car.lourds.map(function(l){
      return '<span class="'+(l.pct>0?'pos':l.pct<0?'neg':'')+'" style="flex-grow:'+l.w+'"><b>'+eqE(l.nom)+'</b><em>'+eqPctS(l.pct)+'</em></span>'}).join('')+'</div>';
  var fl=R.C.find(function(c){return c.id==='fil'});
  if(fl&&fl.titres&&fl.titres.length)det+='<div class="eq-g-tit">Le fil Minotor</div><ul class="eq-fil">'+fl.titres.map(function(t){return '<li><time>'+eqHM(t.d)+'</time><span>'+eqE(t.t)+'</span></li>'}).join('')+'</ul>';
  var srcs=[];if(an.src)srcs.push(an.src);if(Object.keys(mac).length)srcs.push('marchés');
  return {niv:R.niv,val:R.niv===2?(an.fer?'Jour férié aux États-Unis':'Aucune annonce majeure'):court||R.resume.replace(/^[^:]*: /,''),src:srcs.join(' · ')||'Agenda',R:R,court:court,
    cle:{v:court||['Rien de majeur','Contexte agité','Dégagé'][R.niv===0?0:R.niv===1?1:2],s:R.resume.replace(/^[^:]*: /,'')},
    pq:(an.L==null?'Agenda indisponible : à toi de vérifier les annonces du jour.':(R.C[0].txt.replace(/\.$/,'')+'.'+(R.actives.length?' Une annonce à fort impact aujourd’hui : news majeure.':R.pes.length>=C.S.mxPesants?' Plusieurs composantes pèsent : contexte agité.':'')))
      +(regles.length?' Règles news : '+reglesTxt+'.':''),det:det,
    tip:'News majeure : une annonce américaine à fort impact aujourd’hui (pas encore tombée, ou depuis moins de '+C.S.mxNews+' min). Calme relatif : au moins '+C.S.mxPesants+' composantes nettement pesantes. Sinon dégagé.'};
}
function eqAutoClip(C){
  if(!C.infos.length)return null;
  var regime=eqRegime(),cpt={},faible=null,pre=EQ.preFeu,ct=eqContrat(),M=C.mk||eqMk();
  C.infos.forEach(function(i){
    var x=eqCptVal('clipsize',i.nom),R=eqCalcClip({type:i.type,base:i.base,ddPct:i.ddPct,objPct:i.objPct,preFeu:pre,regime:regime,saisie:x&&x.man?x.val:null,micro:ct==='micro',S:C.S});
    R.info=i;cpt[i.nom]=R;if(!faible||R.niv<faible.niv)faible=R;
  });
  var vals=C.infos.map(function(i){return cpt[i.nom].clip}),mn=Math.min.apply(null,vals),mx=Math.max.apply(null,vals);
  var ch=function(R){var i=R.info,p=['base '+R.base+' ('+(i.baseSrc==='Ta stratégie'?'ta taille normale':i.baseSrc.toLowerCase())+')'];
    if(R.fT!==1)p.push(EQ_PH_MIN[i.type]+' × '+eqNum(R.fT,2));
    if(i.ddPct!=null)p.push('drawdown restant '+Math.round(i.ddPct*100)+' %'+(R.ddBas?' × '+eqNum(R.fAv,2):''));
    if(R.objHaut)p.push('objectif à '+Math.round(i.objPct*100)+' % × '+eqNum(R.fAv,2));
    if(pre==='prudence')p.push('prudence × '+eqNum(C.S.clipPrud,2));
    if(regime==='extreme')p.push('volatilité extrême × '+eqNum(C.S.clipExt,2));
    if(pre==='stop')p.push('journée au stop');
    return p.join(' · ')+' → '+eqClipConseil(R.conseil,ct)+(R.enMicro&&ct==='mini'?' (moins d’un mini : en micro, '+R.enMicro+' '+M.micro+')':'')};
  // Le calcul de chaque compte, en mots (la bulle de sa case dans « Ton plan, compte par compte »).
  C.infos.forEach(function(i){cpt[i.nom].calc=eqMaj1(ch(cpt[i.nom]))});
  var pq=(pre==null?'Feu du jour pas encore connu : le conseil ne compte ni la prudence ni le stop. ':'')
    +(C.infos.length===1?eqMaj1(ch(faible))+'.':'Conseil : '+eqMin1(eqParConseil(C.infos,function(i){return eqClipConseil(cpt[i.nom].conseil,ct)}))+(pre==='stop'?' (journée au stop)':'')+'.')
    +(ct==='micro'&&pre==='stop'?' 1 '+M.micro+', le plus petit contrat, reste « standard ».':'')
    +(regime==='extreme'?' Volatilité extrême : sois moins agressif en taille.':'');
  var Gc=eqGrouper(C.infos,function(i){var R=cpt[i.nom];return eqMaj1(ch(R))+'|'+(R.man?R.clip+'|'+R.niv:'')});
  var det='<div class="eq-g-tit">Le calcul'+(C.infos.length>1?', par conseil':'')+'</div><ul class="eq-ch">'+Gc.slice(0,8).map(function(g){var R=cpt[g.L[0].nom];
      return '<li><b>'+eqE(eqNoms(g.L))+'</b><span>'+eqE(g.v.split('|')[0])+'</span>'+(R.man?'<em class="'+(R.niv===0?'r':R.niv===1?'a':'v')+'">ta saisie : '+eqClipU(R.clip,ct)+'</em>':'')+'</li>'}).join('')
    +(Gc.length>8?'<li class="suite">+ '+eqPlur(Gc.slice(8).reduce(function(x,g){return x+g.L.length},0),'autre compte')+'</li>':'')+'</ul>'
    +'<p class="eq-d-p">Base : la taille de ta Discipline, sinon ta taille normale (Ta stratégie), sinon celle du compte, sinon ton clip habituel. Financé × '+eqNum(C.S.clipFin,2)+', live × '+eqNum(C.S.clipLive,2)+' ; drawdown restant sous '+C.S.clipDd+' % ou challenge à '+C.S.clipObj+' % de l’objectif × '+eqNum(C.S.clipAv,2)+' ; prudence × '+eqNum(C.S.clipPrud,2)+', volatilité extrême × '+eqNum(C.S.clipExt,2)+'. Au conseil ou en dessous = prudent ; un contrat (ou 25 %) de plus = standard ; au-delà = trop gros.'
      +(ct==='micro'?' Tu trades le micro ('+M.micro+', '+eqCtVaut(M,'micro')+') : le plus petit contrat n’est jamais trop gros, même un jour de stop.':ct==='mini'?' Tu trades le mini ('+M.id+', '+eqCtVaut(M,'mini')+') : quand le conseil tombe sous un mini, il se dit aussi en micros ('+M.micro+', dix fois plus petit).':' Ton contrat (mini ou micro) n’est pas encore dit : dis-le dans la tuile ou dans Mes réglages.')+'</p>';
  return {niv:faible.niv,val:faible.clip,src:'Tes comptes',cpt:cpt,
    cle:{v:mx===0?'Aucune entrée':(mn===mx?eqNum(mn):eqNum(mn)+' → '+eqNum(mx))+' '+eqClipMot(mx,ct),s:mx===0&&pre==='stop'?'journée au stop':'ta taille du jour'+(ct?' · en '+(ct==='micro'?M.micro:M.id):'')},pq:pq,det:det,ct:ct,
    tip:'Conseil = base (ta Discipline, sinon ta taille normale, sinon le compte, sinon ton clip habituel) × type de compte × avancement × journée, arrondi à l’entier inférieur (au moins 1 ; un jour de stop, aucune entrée). Saisis ta taille du jour : le niveau suit. En micro, le plus petit contrat n’est jamais trop gros.'};
}
/* La branche, compte par compte : un conseil — la branche à attendre aujourd'hui, d'après l'arbre de ta stratégie,
   l'état du compte et la journée (pré-feu, volatilité). Ni choix ni niveau. */
function eqAutoBranche(C){
  if(!C.infos.length)return null;
  var regime=eqRegime(),cpt={},pre=EQ.preFeu,arb=eqArbreNet(C.S.arbre);
  C.infos.forEach(function(i){
    var R=eqCalcBranche({type:i.type,base:arb[i.type],ddPct:i.ddPct,objPct:i.objPct,palier:i.palier,preFeu:pre,regime:regime,S:C.S});
    // La branche choisie par le trader (choix de l'utilisateur : « les branches doivent être modifiables ») : 1 à 4, 5 = au-delà
    // de T4 ; le conseil reste dans R.cons et se dit à côté. Un jour de stop aussi (choix de l'utilisateur, 14 octobre 2026 :
    // « je ne comprends pas pourquoi je ne peux pas rentrer des branches manuellement ») : le conseil reste « aucune entrée ».
    var x=eqCptVal('branche',i.nom),tm=x&&x.man?Math.round(+x.t):0;
    if(tm>=1&&tm<=5){R.cons={conseil:R.stop?0:R.conseil,au:!R.stop&&R.au,brut:R.brut,stop:R.stop};R.man=true;R.stop=false;R.brut=tm;R.conseil=Math.min(4,tm);R.au=tm>4;
      R.court=['ta saisie · conseil '+(R.cons.stop?'aucune entrée':R.cons.au?'T4+':'T'+R.cons.conseil)].concat(R.court)}
    R.info=i;cpt[i.nom]=R;
  });
  var L=C.infos.map(function(i){return cpt[i.nom]}),stop=L.every(function(R){return R.stop});
  var vals=L.filter(function(R){return !R.stop}).map(function(R){return R.brut>4?5:R.conseil}),mn=Math.min.apply(null,vals.concat([9])),mx=Math.max.apply(null,vals.concat([0]));
  var tx=function(t){return t>4?'T4+':'T'+t};
  var pq=C.infos.length===1?eqMaj1(L[0].raisons.join(', '))+' → '+eqMin1(eqBrAttends(L[0]))+(L[0].man?' (ta saisie)':'')+'.'
    :(function(mixte){var t=eqParConseil(C.infos,function(i){var R=cpt[i.nom];return R.stop?'aucune entrée':(mixte?'attends ':'')+eqBrConseil(R)});
      return (/^(Aucune entrée|Attends)/.test(t)?t:'Attends '+t)+'.'})(L.some(function(R){return R.stop})&&L.some(function(R){return !R.stop}));
  if(L.some(function(R){return R.stop}))pq+=' Journée au stop : le conseil est de ne pas entrer ; − pour choisir quand même ta branche.';
  if(!stop)pq+=' Plus tard = plus sûr : entre en contrarien après cette séquence, pas avant.';
  var Gb=eqGrouper(C.infos,function(i){var R=cpt[i.nom];return eqMaj1(R.raisons.join(', '))+' → '+eqMin1(eqBrAttends(R))});
  // L'illustration : la branche à attendre pour chaque type de compte visé, sur la séquence qui se répète.
  var parT={};C.infos.forEach(function(i){var R=cpt[i.nom];if(!R.stop&&parT[i.type]==null)parT[i.type]=R.conseil});
  var det=(Object.keys(parT).length?'<div class="eq-g-tit">La branche à attendre, sur ta séquence (amplitude → dynamique → matelas)</div>'+eqArbreHTML(parT,{court:true}):'')
    +'<div class="eq-g-tit">Le conseil'+(C.infos.length>1?', par situation':'')+'</div><ul class="eq-ch">'+Gb.slice(0,8).map(function(g){
      return '<li><b>'+eqE(eqNoms(g.L))+'</b><span>'+eqE(g.v)+'</span></li>'}).join('')
    +(Gb.length>8?'<li class="suite">+ '+eqPlur(Gb.slice(8).reduce(function(x,g){return x+g.L.length},0),'autre compte')+'</li>':'')+'</ul>'
    +'<p class="eq-d-p">Tn = entrer en contrarien après la n-ième séquence amplitude → dynamique → matelas : plus tard = plus sûr. Ton arbre : challenge T'+arb.challenge+', financé T'+arb.funded+', live T'+arb.live+' (Ta stratégie). Drawdown restant sous '+C.S.brDd1+' % : un cran plus tard ; sous '+C.S.brDd2+' % : deux. Challenge à '+C.S.brObj+' % de l’objectif ou palier de payout : un cran plus tard. Prudence ou volatilité extrême : un cran plus tard. Au-delà de T4 : T4 ou au-delà ; stop : aucune entrée. Un conseil : la branche ne se note pas.</p>';
  var cle=stop?'Aucune entrée':mn===mx?'Attends '+tx(mn):'Attends '+tx(mn)+' → '+tx(mx);
  return {niv:null,val:cle,src:'Tes comptes',cpt:cpt,
    cle:{v:cle,s:stop?'journée au stop':L.some(function(R){return R.man&&R.cons&&R.cons.stop})?'ta saisie · journée au stop':C.infos.length>1&&mn!==mx?'selon le compte, aujourd’hui':'la branche à attendre aujourd’hui'},pq:pq,det:det,
    tip:'Un conseil, pas une note (modifiable compte par compte, − / +) : la branche à attendre aujourd’hui, compte par compte — ton arbre (Ta stratégie), l’état du compte (drawdown, objectif, palier) et la journée (prudence, volatilité extrême). Tn = entrer en contrarien après la n-ième séquence amplitude, dynamique, matelas : plus tard = plus sûr.'};
}
/* L'arbre en image : la séquence amplitude → dynamique → matelas qui se répète (quatre fois), le marché qui revient
   ensuite ; T1 à T4 à la fin de chaque séquence ; l'entrée en contrarien (une flèche contre le mouvement) là où
   chaque type de compte entre. sel = {challenge:t, funded:t, live:t} ; o = {court (sans légende), anim}. */
var EQ_ARB_PTS=[[16,132],[46,100],[56,111],[78,108],[108,76],[118,87],[140,84],[170,52],[180,63],[202,60],[232,28],[242,39],[264,36],[304,70],[344,94]];
function eqArbreHTML(sel,o){
  o=o||{};sel=sel||{};
  var P=EQ_ARB_PTS,d=P.map(function(p,i){return (i?'L':'M')+p[0]+' '+p[1]}).join(' ');
  var fin=function(n){return P[3*n]},haut=function(n){return P[3*n-2]};
  var mats='',labs='',mk='',chips='';
  for(var n=1;n<=4;n++){
    var h=haut(n),f=fin(n),on=EQ_TYPES.some(function(t){return sel[t]===n});
    mats+='<rect class="eq-ar-m" x="'+(h[0]+2)+'" y="'+(Math.min(h[1],f[1])-3)+'" width="'+(f[0]-h[0]+4)+'" height="'+(Math.abs(P[3*n-1][1]-h[1])+9)+'" rx="5" style="--n:'+n+'"/>';
    labs+='<text class="eq-ar-t'+(on?' on':'')+'" x="'+f[0]+'" y="'+(f[1]-13)+'" style="--n:'+n+'">T'+n+'</text>';
    if(on)mk+='<g class="eq-ar-e" style="--n:'+n+'" transform="translate('+f[0]+' '+f[1]+')"><circle r="6.5"/><path d="M-2.6 -1.4 L0 1.6 L2.6 -1.4"/></g>';
  }
  // Les types qui entrent à la même séquence s'empilent sous le point d'entrée.
  var parN={};EQ_TYPES.forEach(function(t){var n=sel[t];if(n>=1&&n<=4)(parN[n]=parN[n]||[]).push(t)});
  Object.keys(parN).forEach(function(n){var f=fin(+n);parN[n].forEach(function(t,j){
    chips+='<span class="eq-ar-c '+t+'" style="left:'+(f[0]/360*100).toFixed(2)+'%;top:calc('+((f[1]+10)/150*100).toFixed(2)+'% + '+(j*22)+'px);--n:'+n+'">'+EQ_PH[t]+'</span>'})});
  return '<div class="eq-arbre'+(o.anim?' anim':'')+(o.court?' court':'')+'" role="img" aria-label="'+eqE('La séquence amplitude, dynamique, matelas, quatre fois ; l’entrée en contrarien : '+EQ_TYPES.filter(function(t){return sel[t]}).map(function(t){return EQ_PH[t].toLowerCase()+' en T'+sel[t]}).join(', '))+'">'
    +'<svg viewBox="0 0 360 150" aria-hidden="true"><g class="eq-ar-ms">'+mats+'</g><path class="eq-ar-p" d="'+d+'" pathLength="100"/>'+labs+mk+'</svg>'+chips+'</div>'
    +(o.court?'':'<p class="eq-ar-leg"><span>'+eqIco('amplitude')+'amplitude</span><i>→</i><span>'+eqIco('eclair')+'dynamique</span><i>→</i><span>'+eqIco('matelas')+'matelas</span><em>= une séquence</em></p>');
}
/* ══════════ L'avis : proposé d'après tout ce qui précède, modifiable ══════════
   En texte, une ligne par point (eq.avis : ce qu'enregistre la fiche et que « Modifier » réécrit) ; à l'écran, en images
   (eqAvisHTML : le verdict, ta lecture du jour, tes comptes, ta journée). Une fois réécrit par le trader, il n'est plus
   remplacé et s'affiche en tête, tel quel. */
function eqAvisAuto(f){return f.avisAuto===true||(f.avisAuto!==false&&!String(f.eq.avis||'').trim())}
function eqLigneParam(id){
  var e=eqEtat(id),A=EQ.auto[id],p=eqP(id),niv=e.niv!=null?p.opts[e.niv]:'à régler';
  if(e.man||!A||!A.R)return p.name+' : '+niv+(e.man?' (ta saisie)':'')+'.';
  var R=A.R,S=EQ.ctx.S;
  if(id==='amplitude'){var Ls=R.comptes,f=Ls.reduce(function(a,b){return !a||b.niv<a.niv?b:a},null);
    return 'Amplitude : '+niv.toLowerCase()+', attendre '+A.cle.v.replace('→','à')+(f&&f.moy!=null?' ; la semaine passée, '+eqNum(f.moy,1)+' mouvements de '+eqPts(f.seuil,EQ.ctx.mk)+' et plus par séance':'')+'.'}
  if(id==='retracement')return 'Retracement : '+niv.toLowerCase()+' — après une montée, retour de '+(R.haut.pct==null?'—':Math.round(R.haut.pct*100)+' %'+(R.haut.pts!=null?' ('+eqPts(R.haut.pts,EQ.ctx.mk)+')':''))+' ; après une baisse, '+(R.bas.pct==null?'—':Math.round(R.bas.pct*100)+' %'+(R.bas.pts!=null?' ('+eqPts(R.bas.pts,EQ.ctx.mk)+')':''))+(R.lecture?', marché '+(R.lecture==='rotation'?'en rotation':R.lecture==='directionnel'?'directionnel':'mixte'):'')+'.';
  if(id==='volatilite')return 'Volatilité : '+niv.toLowerCase()+(R.vx?' — '+R.vx.cle+' '+eqNum(R.vx.v,2)+(R.vx.moy?' (moyenne '+eqNum(R.vx.moy,2)+')':''):'')+(R.rA!=null?', ATR '+eqNum(R.rA,2)+'× la normale':'')+'.';
  if(id==='carnet'&&e.indic)return 'Tendance sur deux jours : '+{hausse:'haussière',baisse:'baissière',neutre:'neutre'}[R.tendance]+' ('+eqPctS(R.pct)+', '+eqPts(R.var,EQ.ctx.mk,{signe:true})+')'+(R.tendance==='neutre'?', marché équilibré':R.fort?', à sens unique':'')+' — une indication, hors de la note.';
  if(id==='carnet')return 'Tendance sur deux jours : '+{hausse:'haussière',baisse:'baissière',neutre:'neutre'}[R.tendance]+' ('+eqPctS(R.pct)+', '+eqPts(R.var,EQ.ctx.mk,{signe:true})+') — '+niv.toLowerCase()+(R.tendance==='neutre'?', marché équilibré':R.fort?', à sens unique':'')+'.';
  if(id==='position'){var z=R.zone.replace(/\.\s*$/,'');return 'Où on se situe : '+niv.toLowerCase()+' — '+EQ.ctx.sym+' '+eqPx2(R.prix)+', '+R.rel.join(', ')+' ; '+z.charAt(0).toLowerCase()+z.slice(1)+'.'}
  if(id==='macro'){var rs=R.resume.replace(/^[^:]*:\s*/,'');return 'Macro : '+niv.toLowerCase()+(rs&&rs!==R.resume?' — '+rs:'')+'.'}
  return p.name+' : '+niv+'.';
}
// Les puces d'un compte dans l'avis : son clip, sa branche, son seuil, sa fenêtre.
function eqPuces(nom){
  var t=[],c=EQ.auto.clipsize&&EQ.auto.clipsize.cpt&&EQ.auto.clipsize.cpt[nom],b=EQ.auto.branche&&EQ.auto.branche.cpt&&EQ.auto.branche.cpt[nom];
  var am=EQ.auto.amplitude&&EQ.auto.amplitude.cpt&&EQ.auto.amplitude.cpt[nom],h=EQ.auto.heure&&EQ.auto.heure.cpt&&EQ.auto.heure.cpt[nom];
  if(c)t.push(eqClipU(c.clip));
  if(b)t.push(b.stop?'aucune entrée':'attends '+eqBrConseil(b));
  if(am)t.push('attendre '+eqPts(am.seuil));
  if(h&&h.info)t.push(eqFenTxt(h.info));
  return t;
}
function eqFeuTxt(F){return F?'feu '+EQ_FEUX[F].court.toLowerCase():'feu à venir'}
function eqLigneCompte(nom){
  var a=((getUserData()||{}).accounts||{})[nom];if(!a)return '';
  return eqNomCompte(nom)+' ('+EQ_PH_MIN[eqSect(a)]+') : '+eqPuces(nom).concat([eqFeuTxt(eqFeuCompte(nom))]).join(' · ');
}
var EQ_PH_PL={challenge:'challenges',funded:'financés',live:'comptes live',demo:'comptes démo'};
// Les comptes visés, réunis par conseil identique (type, clip, branche, seuil, fenêtre, feu) : du plus grand groupe au plus petit.
function eqGroupesAvis(){
  var I=(EQ.ctx&&EQ.ctx.infos)||[];
  // La section (sect) entre dans le conseil : un compte démo ne se range jamais avec un compte réel ; ses groupes après les leurs.
  var X=I.map(function(i){var F=eqFeuCompte(i.nom),p=eqPuces(i.nom),s=i.sect||i.type;return {nom:i.nom,type:i.type,sect:s,p:p,feu:F,cle:s+'|'+p.join('·')+'|'+F}});
  var G=eqGrouper(X,function(x){return x.cle}).map(function(g){var x=g.L[0];return {type:x.type,sect:x.sect,demo:x.sect==='demo',L:g.L.map(function(y){return y.nom}),p:x.p,feu:x.feu}});
  return {X:X,G:G.filter(function(g){return !g.demo}).concat(G.filter(function(g){return g.demo}))};
}
// Des comptes au même conseil qui sont tous ceux d'un groupe linké : le nom du groupe.
function eqLabelGroupe(g){
  if(g.L.length===1)return eqNomCompte(g.L[0]);
  var lk=eqGroupesLk((EQ.ctx&&EQ.ctx.infos)||[]).find(function(x){return x.m.length===g.L.length&&x.m.every(function(n){return g.L.indexOf(n)>=0})});
  return (lk?lk.nom+' · ':'')+g.L.length+' '+EQ_PH_PL[g.sect||g.type];
}
function eqAlertes(o){
  var L=[],C=EQ.ctx||{},S=C.S||eqStrat(),A=EQ.auto;o=o||{};
  var J=A.jour&&A.jour.R;if(J&&J.alertes)J.alertes.filter(function(x){return !/ à \d\d:\d\d$/.test(x.t)}).forEach(function(x){L.push(x.t+'.')});
  var M=A.macro&&A.macro.R,an=(C.an&&C.an.L||[]).filter(function(e){return e.fort});
  // Chaque annonce forte (réunies par heure) : ce que tu fais (ta réponse aux annonces), puis les règles news de tes firmes
  // (pas dans « Ta journée » de l'avis en images, qui les montre à part, avec leur heure).
  if(o.sansPlans&&M&&M.plans){}
  else if(M&&M.plans)M.plans.forEach(function(x){L.push(x.nom+' à '+x.hm+' : '+x.t+(x.regles?' ; '+x.regles:'')+'.')});
  else an.forEach(function(e){L.push(String(e.titre).replace(/\s+m\/m$/i,'')+' à '+e.hm+(M&&M.reglesTxt?' : '+M.reglesTxt:'')+'.')});
  if(eqRegime()==='extreme')L.push('Volatilité extrême : taille réduite (× '+eqNum(S.clipExt,2)+').');
  var I=C.infos||[],cp=function(id,i){return A[id]&&A[id].cpt&&A[id].cpt[i.nom]};
  var clipAu=I.filter(function(i){var c=cp('clipsize',i);return c&&c.auDela}),ampSous=I.filter(function(i){var m=cp('amplitude',i);return m&&m.man&&m.sous});
  if(clipAu.length>3)L.push('Clip au-delà du conseil sur '+clipAu.length+' comptes : '+eqNoms(clipAu)+'.');
  else clipAu.forEach(function(i){var c=cp('clipsize',i);L.push(eqNomCompte(i.nom)+' : '+eqClipU(c.clip)+', au-delà du conseil ('+(c.conseil===0?'aucune entrée':c.conseil)+').')});
  if(ampSous.length>3)L.push('Seuil d’amplitude tapé plus bas que le conseil sur '+ampSous.length+' comptes : '+eqNoms(ampSous)+'.');
  else ampSous.forEach(function(i){var m=cp('amplitude',i);L.push(eqNomCompte(i.nom)+' : '+eqPts(m.seuil)+', plus bas que son conseil ('+eqPts(m.auto,null,{nu:true})+').')});
  return L;
}
function eqAvisPropose(){
  var S=eqScore();if(!S.complet)return '';
  var F=EQ_FEUX[S.feu],L=[F.nom+' · '+S.aff+'/'+S.affMax+' — '+F.taille.toLowerCase()+'.'];
  var stA=typeof eqStFiche==='function'?eqStFiche(EQ.f):null;if(stA&&stA.id!=='minotor')L.push('Ta stratégie : '+stA.nom+'.');
  if(!EQ.ctx)return L[0];
  // Ta forme d'abord : ce qu'elle fait au feu.
  var fo=eqAvecForme(EQ.f)?eqEtat('forme'):null;
  if(fo&&fo.niv!=null){L.push('Toi');L.push('· Ta forme : '+EQ_FORME_P.opts[fo.niv].toLowerCase()+(fo.niv<2?' — '+EQ_FORME_DIT[fo.niv][1]:'')+'.')}
  var m=['amplitude','retracement','volatilite','carnet','position','macro'].filter(function(id){if(typeof eqStVu==='function'&&!eqStVu(id))return false;var e=eqEtat(id);return e.niv!=null||e.indic&&EQ.auto[id]&&EQ.auto[id].R}).map(function(id){return '· '+eqLigneParam(id)});
  if(m.length){L.push('Le marché');L=L.concat(m)}
  var GA=eqGroupesAvis();
  if(GA.X.length){
    L.push('Tes comptes');
    if(GA.X.length<=4)GA.X.forEach(function(x){L.push('· '+eqLigneCompte(x.nom))});
    else{
      GA.G.slice(0,4).forEach(function(g){L.push('· '+(g.L.length===1?eqLigneCompte(g.L[0]):eqLabelGroupe(g)+' : '+g.p.concat([eqFeuTxt(g.feu)]).join(' · ')))});
      var reste=GA.G.slice(4).reduce(function(x,g){return x+g.L.length},0);
      if(reste)L.push('· Et '+eqPlur(reste,'autre compte')+', au conseil propre : le détail est dans Ma stratégie.');
    }
  }
  var a=eqAlertes();L.push('Alertes');L=L.concat(a.length?a.map(function(x){return '· '+x}):['· Rien à signaler.']);
  // Le rappel : les règles d'entrée de la stratégie (dynamique et matelas pour celle d'origine).
  var rap=[];if(EQ_LOCK.length)rap.push('· '+eqMaj1(eqEt(EQ_LOCK.map(function(x){return eqMin1(eqP(x).name)})))+' à chaque entrée, sinon pas d’entrée.');
  if(S.feu==='stop')rap.push('· Aujourd’hui, je ne trade pas.');
  if(rap.length){L.push('Rappel');L=L.concat(rap)}
  return L.join('\n');
}
// « Voir compte par compte » de l'avis en images (eqAvvComptesHTML) : le détail de chaque compte, ou ses groupes par conseil.
function eqAvisComptesBascule(){EQ.avCpt=!EQ.avCpt;eqRendre()}

/* ══════════ L'écriture ══════════
   Chaque geste écrit : la fiche entre dans data.rituals, l'automatique du moment y est gardé
   (auto:true, et son pourquoi), le texte de chaque paramètre est recomposé, puis reporté sur
   les comptes visés — le texte de chaque compte pour les paramètres lus compte par compte. */
function eqEcrire(){
  var f=EQ.f,k=EQ.k,d=eqData(); if(!f)return;
  var v1=eqAncienne(f);
  // Une fiche v2, v3 ou v4 d'un jour passé garde sa notation (la branche, la tendance notées ; sans ta forme) et donc son
  // score et son feu ; aujourd'hui et après, la v5 : la branche est un conseil, la tendance une indication, ta forme se dit.
  if(!v1&&!((f.v===2||f.v===3||f.v===4)&&k<eqAuj()))eqFicheMaj(f);
  if(!f.cpt||typeof f.cpt!=='object')f.cpt={};
  // Ta forme s'écrit avec les autres (« Pas au top »), mais ne se reporte pas sur les séances.
  RISK_PARAMS.concat([EQ_FORME_P]).forEach(function(p){
    // Ce que la stratégie de la fiche ne regarde pas (une lecture ignorée, la branche sans arbre) ne s'écrit pas.
    if(!v1&&typeof eqStVu==='function'&&!eqStVu(p.id,f)&&EQ_LOCK.indexOf(p.id)<0){delete f.eq[p.id];return}
    var e=eqEtat(p.id);
    if(e.lock){var n0=f.n[p.id];f.eq[p.id]=EQ_LOCK_TXT[p.id].exige+(n0&&n0.note?' — '+n0.note:'');return}
    // Un conseil (la branche) : son texte du jour (« Attends T2 »), et sa note ; pas de niveau.
    if(e.conseil){
      var A0=EQ.auto[p.id],n1=f.n[p.id],tc=A0&&A0.val?String(A0.val):'';
      if(n1&&n1.note)tc+=(tc?' — ':'')+n1.note;
      if(tc)f.eq[p.id]=tc;else delete f.eq[p.id];
      if(A0&&A0.pq&&k===eqAuj())(f.n[p.id]||(f.n[p.id]={})).pq=String(A0.pq).slice(0,600);
      // Une indication garde aussi sa lecture (« Baissière ») : la relire un jour passé, sans les sources.
      if(e.indic&&A0&&A0.val&&k===eqAuj())(f.n[p.id]||(f.n[p.id]={})).val=String(A0.val);
      return;
    }
    if(e.ancien)return;
    if(e.niv==null&&!e.note&&!(e.man&&e.val!=null))return;
    var n=f.n[p.id]||(f.n[p.id]={}),A=EQ.auto[p.id];
    if(!n.man){n.niv=e.niv;n.val=e.val;if(e.estAuto){n.auto=true;n.src=e.src}else{delete n.auto}}
    if(!n.note&&e.note)n.note=e.note;
    if(A&&A.pq&&k===eqAuj())n.pq=String(A.pq).slice(0,600);
    var t=eqTexte(p,{niv:n.niv,val:n.val,note:n.note||''});
    if(t)f.eq[p.id]=t; else delete f.eq[p.id];
  });
  // Les règles d'entrée d'une stratégie (hors des douze paramètres) : « Obligatoire à chaque entrée », et leur note.
  if(!v1)EQ_LOCK.forEach(function(id){if(RISK_PARAMS.some(function(p){return p.id===id}))return;var T=EQ_LOCK_TXT[id],n0=f.n[id];if(T)f.eq[id]=T.exige+(n0&&n0.note?' — '+n0.note:'')});
  // Les valeurs de chaque compte : la saisie du trader et le conseil du moment.
  EQ_CPT.forEach(function(id){
    var A=EQ.auto[id];if(!A||!A.cpt||id==='heure')return;
    Object.keys(A.cpt).forEach(function(nom){
      var r=A.cpt[nom],c=f.cpt[nom]||(f.cpt[nom]={}),x=c[id]||(c[id]={});
      if(id==='amplitude'){x.c=r.auto;if(!x.man)x.val=r.seuil}
      if(id==='clipsize'){x.c=r.conseil;if(!x.man)x.val=r.clip}
      // La branche : le conseil seulement (une fiche v2 garde la branche qu'elle avait).
      if(id==='branche'){if(f.v===2)return;var o=r.cons||r;x.c=(r.cons?r.cons.stop:r.stop)?0:o.conseil;if(o.au)x.au=true;else delete x.au;if(!x.man){delete x.t;delete x.man}delete x.niv;delete x.val}
    });
  });
  if(!v1)f.marche=eqStrat().marche;
  if(eqAvisAuto(f)){var a=eqAvisPropose();if(a){f.eq.avis=a;f.avisAuto=true}else if(f.avisAuto===true)delete f.eq.avis}
  var S=eqScore();
  if(S.complet){f.score=S.v1?S.s:S.aff;f.feu=S.feu}else{delete f.score;delete f.feu}
  if(f._neuf){delete f._neuf;d.rituals[k]=f}
  // Le report sur les séances des comptes visés part avec « Valider mon plan » (31 octobre 2026 : rien ne part sans ce geste) ;
  // une fois validé, chaque réglage s'y reporte de lui-même.
  if(f.posee)eqReporter(f,k,d);
  Object.keys(d.rituals).forEach(function(x){var r=d.rituals[x];if(r&&r!==f&&!Object.keys(r.eq||{}).length&&!(r.accs||[]).length)delete d.rituals[x]});
  saveUserData(d);
}
/* La séance d'un compte qui porte cette date : celle qui l'a déjà, sinon une nouvelle (comme autrefois).
   Jamais le samedi ni le dimanche : il n'y a pas de séance le week-end, le report n'y va que dans
   une séance déjà là (jourWeekend). */
function eqJourDuCompte(acc,k){
  var ph=acc.phase||'challenge',pd=acc[ph]; if(!pd)return null;
  if(!Array.isArray(pd.days))pd.days=[];
  // (jamais une séance swing : elle ne porte que le résultat des positions clôturées ce jour-là)
  var i=pd.days.findIndex(function(x){return !x.sw&&String(x.date||'').slice(0,10)===k});
  if(i>=0)return pd.days[i];
  if(typeof jourWeekend==='function'&&jourWeekend(k))return null;
  i=pd.days.findIndex(function(x){return !x.sw&&!String(x.date||'').trim()});
  if(i>=0){pd.days[i].date=k;return pd.days[i]}
  pd.days.push(Object.assign(typeof emptyDay==='function'?emptyDay():{pl:0,notes:'',date:''},{date:k}));
  return pd.days[pd.days.length-1];
}
// Le texte d'un paramètre lu compte par compte, pour ce compte (« Franche · 65 pts », « Prudent · 3 contrats »…).
function eqTexteCompte(id,nom){
  var p=eqP(id),f=EQ.f,n=f.n[id]||{},A=EQ.auto[id],r=A&&A.cpt&&A.cpt[nom];
  if(!r)return f.eq[id]||'';
  var niv=n.man&&n.niv!=null?n.niv:r.niv,note=n.note||'',val;
  if(id==='amplitude')val=r.seuil;
  else if(id==='clipsize'){if(r.clip===0)return 'Aucune entrée'+(r.conseil===0&&EQ.preFeu==='stop'?' · journée au stop':'')+(note?' — '+note:'');val=r.clip}
  else if(id==='heure')val=r.info?(eqFenTxt(r.info)==='Séance US'?eqHm(r.W[0].de)+' → '+eqHm(r.W[0].a):eqFenTxt(r.info)):null;
  else if(id==='branche'){
    // « Attends T2 » : la branche à attendre aujourd'hui (un conseil).
    return (r.stop?'Aucune entrée · journée au stop':eqBrAttends(r)+(r.man&&r.cons&&r.cons.stop?' · ta saisie, journée au stop':''))+(note?' — '+note:'');
  }
  return eqTexte(p,{niv:niv,val:val,note:note});
}
// Une case vide de l'équation n'efface jamais une note saisie à la main sur la séance.
function eqReporter(f,k,d){
  var n=0,ids=RISK_PARAMS.map(function(p){return p.id}).concat(['avis']),v2=!eqAncienne(f);
  (f.accs||[]).forEach(function(nom){
    var acc=d.accounts&&d.accounts[nom]; if(!acc)return;
    var j=eqJourDuCompte(acc,k); if(!j)return;
    if(!j.risk)j.risk={};
    ids.forEach(function(id){
      var t=v2&&f===EQ.f&&EQ_CPT.indexOf(id)>=0?eqTexteCompte(id,nom):f.eq[id];
      if(String(t||'').trim())j.risk[id]=t;
    });
    n++;
  });
  return n;
}
/* La Discipline : « Équation du risque remplie » cochée pour ce jour (règle générale, ou celle d'un compte visé). */
function eqCocherDiscipline(k,accs){
  if(k>eqAuj()||typeof riskItems!=='function')return 0;
  var it=riskItems(k).filter(function(x){return eqNorm(x.label).indexOf('equation du risque')>=0&&(!x.compte||accs.indexOf(x.compte)>=0)});
  if(!it.length)return 0;
  var d=riskDay(k); d.checks=d.checks||{};
  it.forEach(function(x){d.checks[x.key]=true});
  var tous=riskItems(k),fait=tous.filter(function(x){return d.checks[x.key]}).length;
  if(tous.length&&typeof dscVerdictAuto==='function'){d.verdict=dscVerdictAuto(Math.round(fait/tous.length*100));d.vAuto=true}
  return it.length;
}

/* ══════════ Ton plan face au réel ══════════
   Une idée de la synchro Tradovate, choisie par l'utilisateur (18 octobre 2026 : « l'Équation du risque compare aussi ton
   plan au réel : Plan tenu : taille ✓, horaires ✓, 1 trade hors fenêtre ») — ce que l'équation de ce jour-là t'a dit, face
   à tes trades (les carnets : relevé ou synchro Tradovate, heure de Paris ; une position compte pour un trade,
   dsvPositions de verif.js), compte par compte :
   - la taille : ta taille du jour (ta saisie, sinon le conseil), dans le contrat de ta stratégie (un mini vaut dix micros) ;
     une journée au stop (le feu, ou ta taille à « aucune entrée ») : aucune entrée ;
   - les horaires : ta fenêtre (celle de ta Discipline, sinon les heures de ta stratégie) et l'heure d'entrée de chaque trade ;
   - les annonces fortes : tu coupes autour — à plat de 5 min avant à 15 min après (élargi à la règle news de ta firme) ;
     tu réduis — la moitié de ta taille au plus, de 15 min avant à 15 min après ; tu les trades — rien à lire.
   Les comptes visés par l'équation (sinon ceux qui ont tradé). Rien n'est écrit : la lecture se refait à chaque dessin.
   null : pas d'équation ce jour-là, ou pas de trade au carnet. */
var EQ_PR_MOT={tenu:'Plan tenu',partiel:'Plan tenu en partie',pas:'Plan pas tenu'};
var EQ_PR_RANG={pas:0,partiel:1,tenu:2};
function eqPlanReel(k){
  if(typeof dsvTrades!=='function'||typeof dsvPositions!=='function'||typeof dsvHM!=='function')return null;
  var d=getUserData()||{},f=(d.rituals||{})[k];
  if(!f||typeof f!=='object'||!(f.feu||f.cpt||Number(f.posee)>0))return null;
  var T=dsvTrades(k),K=Object.keys(T).filter(function(n){return T[n]&&T[n].length});if(!K.length)return null;
  var accs=Array.isArray(f.accs)&&f.accs.length?f.accs:null,vises=accs?K.filter(function(n){return accs.indexOf(n)>=0}):K;
  if(!vises.length)return null;
  var S=eqStrat(),MX=eqMarche(S.marche),ct=eqContrat(eqProfilEff(d)),H=eqHeuresFen(S.heures,MX,k),A=EQ_ANN[S.annonces]?S.annonces:'reduis';
  var vit=EQ.ouvert&&EQ.k===k&&EQ.auto&&EQ.auto.clipsize&&EQ.auto.clipsize.cpt||null;
  var ann=null;if(A!=='trade'&&typeof dsvAnnonces==='function'){try{ann=dsvAnnonces(k)}catch(_){ann=null}}
  // Une taille dans le contrat de ta stratégie : « 3 micros », « 2 minis » (des micros pris pour un plan en minis : leur nombre).
  var fq=function(q){if(ct==='mini'&&Math.abs(q-Math.round(q))>1e-6)return eqPlur(Math.round(q*10),'micro');return eqClipU(Math.round(q*100)/100,ct)};
  var nomAn=function(e){return String(e.titre||'').replace(/\s+m\/m$/i,'')};
  var cpt={},L=[];
  vises.forEach(function(n){
    var X=T[n].map(function(x){var rac=typeof sgRacine==='function'?sgRacine(x.t&&x.t.sym):'',mi=rac&&eqEstMicro(rac),q=x.q;
      if(ct==='micro'&&rac&&!mi)q*=10;else if(ct==='mini'&&mi)q=q/10;
      return {t:x.t,s:x.s,e:x.e,q:q}});
    var P=dsvPositions(X);if(!P.length)return;
    // (le plan qui compte est celui qui a été posé, écrit dans la fiche ; la lecture du moment seulement s'il n'y est pas)
    var it=[],c=f.cpt&&f.cpt[n]&&f.cpt[n].clipsize,cv=c&&c.val!=null&&c.val!==''&&isFinite(+c.val)?+c.val:vit&&vit[n]?vit[n].clip:null;
    var stop=f.feu==='stop'||cv===0,mx=Math.max.apply(null,P.map(function(p){return p.max}));
    if(stop){
      it.push({id:'taille',ok:false,txt:'journée au stop · '+eqPlur(P.length,'trade'),
        tip:'Ton plan disait : aucune entrée'+(f.feu==='stop'?' (feu au stop)':'')+'. '+eqPlur(P.length,'trade')+' quand même, de '+dsvHM(P[0].s)+' à '+dsvHM(P[P.length-1].s)+' (heure de Paris).'});
    }else if(cv>0){
      var br=P.filter(function(p){return p.max>cv+1e-6});
      it.push(br.length?{id:'taille',ok:false,txt:fq(br[0].max)+' à '+dsvHM(br[0].tmax)+(br.length>1?' · et '+eqPlur(br.length-1,'autre fois','autres fois'):''),
          tip:'Ta taille du jour : '+eqClipU(cv,ct)+' au plus'+(c&&c.man?' (ta saisie)':'')+'. Au-delà : '+br.map(function(p){return fq(p.max)+' à '+dsvHM(p.tmax)}).join(', ')+' (heure de Paris).'}
        :{id:'taille',ok:true,txt:'taille',tip:'Ta plus grosse position : '+fq(mx)+' — ta taille du jour : '+eqClipU(cv,ct)+' au plus'+(c&&c.man?' (ta saisie)':'')+'.'});
    }
    var I=null;try{I=eqInfoCompte(n,k,{Tc:[],T:[]})}catch(_){I=null}
    var Wd=I&&I.fen&&I.fen.length?I.fen:null,W=Wd||H.L||[],src=Wd?'ta Discipline':'les heures de ta stratégie';
    if(!stop&&W.length){
      var wt=W.map(function(w){return w.t}).join(' · '),dehors=function(p){return p.ent.filter(function(z){return !eqDans(Math.floor(z.s/60)%1440,W)})};
      var hors=P.filter(function(p){return dehors(p).length});
      it.push(hors.length?{id:'heure',ok:false,txt:hors.length===1?'1 trade hors fenêtre':hors.length+' trades hors fenêtre',
          tip:'Ta fenêtre ('+src+') : '+wt+', heure de Paris. Hors fenêtre : '+hors.map(function(p){return dsvHM(dehors(p)[0].s)}).join(', ')+'.'}
        :{id:'heure',ok:true,txt:'horaires',tip:'Toutes tes entrées dans ta fenêtre ('+src+') : '+wt+', heure de Paris.'});
    }
    if(!stop&&A!=='trade'&&ann&&ann.length&&(A==='coupe'||cv>0)){
      var E=EQ_ANN[A],nw=I&&I.news&&I.news.min||0,av=A==='coupe'?Math.min(E.av,-nw):E.av,ap=A==='coupe'?Math.max(E.ap,nw):E.ap;
      var moit=cv>0?Math.max(1,Math.floor(cv/2)):null,pb=[];
      ann.forEach(function(e){var de=e.s+av*60,a=e.s+ap*60;
        P.forEach(function(p){if(p.s<=a&&p.e>=de&&(A==='coupe'||p.max>moit+1e-6))pb.push({e:e,p:p,de:de,a:a})})});
      var quoi=ann.length===1?nomAn(ann[0])+' ('+dsvHM(ann[0].s)+')':'tes '+ann.length+' annonces fortes';
      var plage=ann.map(function(e){return nomAn(e)+' : '+dsvHM(e.s+av*60)+' → '+dsvHM(e.s+ap*60)}).join(' · ');
      if(A==='coupe')it.push(pb.length?{id:'annonces',ok:false,txt:'position ouverte pendant '+nomAn(pb[0].e),
          tip:'Tu coupes autour des annonces fortes, à plat '+plage+' (heure de Paris). Position ouverte : '+pb.map(function(z){return dsvHM(z.p.s)+' → '+dsvHM(z.p.e)+' ('+nomAn(z.e)+')'}).join(', ')+'.'}
        :{id:'annonces',ok:true,txt:'à plat pendant '+(ann.length===1?nomAn(ann[0]):'les annonces'),tip:'Tu coupes autour des annonces fortes : à plat '+plage+' (heure de Paris), c’est tenu pour '+quoi+'.'});
      else it.push(pb.length?{id:'annonces',ok:false,txt:fq(pb[0].p.max)+' pendant '+nomAn(pb[0].e),
          tip:'Tu réduis ta taille autour des annonces fortes : '+eqClipU(moit,ct)+' au plus, '+plage+' (heure de Paris). Pris : '+pb.map(function(z){return fq(z.p.max)+' à '+dsvHM(z.p.tmax)+' ('+nomAn(z.e)+')'}).join(', ')+'.'}
        :{id:'annonces',ok:true,txt:'taille réduite pendant '+(ann.length===1?nomAn(ann[0]):'les annonces'),tip:'Tu réduis ta taille autour des annonces fortes : '+eqClipU(moit,ct)+' au plus, '+plage+' (heure de Paris) — c’est tenu.'});
    }
    if(!it.length)return;
    var okn=it.filter(function(x){return x.ok}).length,r={k:n,n:P.length,it:it,etat:okn===it.length?'tenu':okn?'partiel':'pas'};
    cpt[n]=r;L.push(r);
  });
  if(!L.length)return null;
  return {k:k,auj:k===eqAuj(),cpt:cpt,L:L,tenus:L.filter(function(r){return r.etat==='tenu'}).length};
}
// Le moins tenu de plusieurs comptes (un groupe linké : ses comptes tradent les mêmes trades).
function eqPlanPire(L){return (L||[]).filter(Boolean).reduce(function(m,r){return !m||EQ_PR_RANG[r.etat]<EQ_PR_RANG[m.etat]?r:m},null)}
/* La ligne : « Plan tenu » (le vert d'une règle tenue), « Plan tenu en partie » (orange), « Plan pas tenu » (rouge), puis
   chaque point, tenu (une coche verte) ou pas (une croix rouge), le détail dans sa bulle. */
function eqPlanReelLigne(r,auj,o){
  if(!r)return '';o=o||{};
  var prov=auj?' Pour l’instant : la séance n’est peut-être pas finie.':'';
  return '<p class="eq-pr '+r.etat+(o.cls?' '+o.cls:'')+'"><b>'+EQ_PR_MOT[r.etat]+(o.selon?' · selon le compte':'')+'</b>'
    +r.it.map(function(x){return '<span class="eq-pr-i '+(x.ok?'ok':'ko')+'" tabindex="0" data-tip="'+eqE(x.tip+prov)+'">'+eqIco(x.ok?'ok':'x')+'<span>'+eqE(x.txt)+'</span>'
      +'<span class="eq-sr">'+(x.ok?' : tenu':' : pas tenu')+'</span></span>'}).join('')+'</p>';
}

/* ══════════ Les sources (fonctions Vercel) ══════════
   En local et dans les tests, elles n'existent pas : chaque source tombe proprement
   (« indisponible ») et l'équation se règle à la main. Les données du Mode Trading (MT)
   sont reprises quand elles sont fraîches, et partagées dans l'autre sens. Le marché se
   relit toutes les deux minutes tant que l'équation du jour est ouverte. */
function eqGet(u){
  var c=typeof AbortController!=='undefined'?new AbortController():null,t=setTimeout(function(){if(c)c.abort()},9000);
  return fetch(u,{cache:'no-store',signal:c?c.signal:undefined}).then(function(r){clearTimeout(t);if(!r.ok)throw new Error('statut '+r.status);return r.json()})
    .catch(function(e){clearTimeout(t);throw e});
}
function eqSources(force){
  var S=EQ.src,mt=typeof MT!=='undefined'?MT:null,now=Date.now();
  var suite=function(){if(!EQ.ouvert)return;eqCalculerAutos();eqRendre()};
  if(mt&&mt.agenda&&mt.agenda.evts&&!mt.agenda.err&&now-mt.agenda.t<30*60e3){S.agenda={e:'ok',t:mt.agenda.t,evts:mt.agenda.evts}}
  else if(S.agenda.e!=='ok'||now-S.agenda.t>30*60e3){
    S.agenda.e='attente';
    eqGet('/api/agenda').then(function(j){if(!j||!Array.isArray(j.evts))throw new Error('vide');S.agenda={e:'ok',t:Date.now(),evts:j.evts};
      if(mt&&mt.agenda){mt.agenda.evts=j.evts;mt.agenda.err=false;mt.agenda.t=Date.now()}})
      .catch(function(){S.agenda.e='err'}).then(suite);
  }
  if(mt&&mt.fil&&mt.fil.titres&&!mt.fil.err&&now-mt.fil.t<2*60e3){S.fil={e:'ok',t:mt.fil.t,titres:mt.fil.titres}}
  else if(force||S.fil.e!=='ok'||now-S.fil.t>2*60e3){
    if(S.fil.e!=='ok')S.fil.e='attente';
    eqGet('/api/fil').then(function(j){var L=j&&j.titres;if(!Array.isArray(L)||!L.length)throw new Error('vide');S.fil={e:'ok',t:Date.now(),titres:L};
      if(mt&&mt.fil&&!mt.fil.titres){mt.fil.titres=L;mt.fil.err=false;mt.fil.t=Date.now()}})
      .catch(function(){if(S.fil.e!=='ok')S.fil.e='err'}).then(suite);
  }
  // Le marché : celui de ta stratégie (ou celui que tu es en train de choisir), une entrée de cache par marché.
  var ref=eqRefVoulu(),SM=eqSrcMarche(ref);
  if(force||SM.e!=='ok'||now-SM.t>110e3){
    if(SM.e!=='ok')SM.e='attente';
    eqGet('/api/equation'+(ref==='NQ'?'':'?ref='+encodeURIComponent(ref))).then(function(j){if(!j||(!j.nq&&!j.vol&&!j.macro))throw new Error('vide');SM.e='ok';SM.t=Date.now();SM.m=j})
      .catch(function(){if(SM.e==='ok'&&SM.m&&!SM.m.repli)return;return eqRepli(SM,ref)})
      .then(suite);
  }
}
// Le marché des données voulues : celui de la stratégie en cours de réglage (l'aperçu de l'amplitude), sinon le tien.
function eqRefVoulu(){return EQ.cfg&&EQ.cfg.P?eqMarche(EQ.cfg.P.marche).id:eqMarche(eqStrat().marche).id}
// L'entrée de cache d'un marché : EQ.src.marche est celle du marché lu ; les autres attendent dans EQ.src.mk.
function eqSrcMarche(ref){
  var S=EQ.src,cur=S.marche;
  if(!cur.ref)cur.ref=ref;
  if(cur.ref!==ref){S.mk[cur.ref]=cur;S.marche=S.mk[ref]||{e:'',t:0,m:null,ref:ref};S.marche.ref=ref}
  return S.marche;
}
/* Le repli : les cotes et les niveaux du Mode Trading (volatilité et position seulement) — le Nasdaq et le S&P
   y ont leurs niveaux, les indices boursiers leur VXN ou leur VIX ; le pétrole et l'or n'y ont rien. */
function eqRepli(SM,ref){
  var S=EQ.src,mt=typeof MT!=='undefined'?MT:null,now=Date.now();
  SM=SM||S.marche;ref=ref||SM.ref||'NQ';var MX=eqMarche(ref),indice=MX.vol.indexOf('VIX')>=0;
  var cotes=mt&&mt.cotes&&mt.cotes.c&&!mt.cotes.err&&now-mt.cotes.t<2*60e3?Promise.resolve({cotes:mt.cotes.c}):eqGet('/api/marche?q=cotes');
  var niv=mt&&mt.niveaux&&mt.niveaux.n&&!mt.niveaux.err&&now-mt.niveaux.t<3*60e3?Promise.resolve({niveaux:mt.niveaux.n}):eqGet('/api/marche?q=niveaux');
  return Promise.all([cotes.catch(function(){return null}),niv.catch(function(){return null})]).then(function(r){
    var c=r[0]&&r[0].cotes,n=r[1]&&r[1].niveaux,M={repli:null,manque:['equation']};
    if(c&&indice){var vol={};MX.vol.forEach(function(k){if(c[k]&&c[k].p>0)vol[k]={p:c[k].p,pc:c[k].pc}});if(Object.keys(vol).length)M.vol=vol}
    var ordre=MX.id==='ES'?['ES','NQ']:MX.id==='NQ'?['NQ','ES']:[],z=null;
    ordre.some(function(k){if(n&&n[k]&&n[k].veille){z=[k,n[k]];return true}return false});
    if(z)M.repli={sym:z[0]+'=F',prix:z[1].prix,maj:z[1].maj,veille:{h:z[1].veille.h,b:z[1].veille.b,c:z[1].veille.c,o:z[1].veille.o},nuit:z[1].nuit,ouverture:z[1].ouverture};
    if(!M.vol&&!M.repli){SM.e='err';SM.t=Date.now();SM.m=null;return}
    SM.e='repli';SM.t=Date.now();SM.m=M;
  });
}

/* ══════════ Ouvrir, fermer ══════════ */
function eqOuvrir(jour){
  var k=/^\d{4}-\d{2}-\d{2}$/.test(String(jour||''))?jour:eqAuj();
  var el=document.getElementById('eq');
  if(!el){
    // Une section de la page, plus une fenêtre qui couvre tout (7 novembre 2026) : la barre du haut et le menu restent utilisables.
    el=document.createElement('div');el.id='eq';el.setAttribute('data-casse','non');el.setAttribute('role','region');
    el.setAttribute('aria-label','Ma stratégie');
    document.body.appendChild(el);
    // Le sommaire : le défilement suit la lecture ; après un clic sur une pastille, elle reste allumée
    // jusqu'au prochain geste du trader (molette, doigt, clic, clavier).
    el.addEventListener('scroll',eqDefile,{passive:true});
    ['wheel','touchstart','pointerdown','keydown'].forEach(function(t){el.addEventListener(t,function(e){if(!(e.target&&e.target.closest&&e.target.closest('.eq-nv')))EQ.navLock=null},{passive:true})});
  }
  // Le focus reviendra à ce qui a ouvert l'équation (le menu, la palette, le Mode Trading).
  if(!EQ.ouvert){var ae=document.activeElement;EQ.avant=ae&&ae!==document.body&&!el.contains(ae)?ae:null}
  EQ.k=k;EQ.f=eqFicheDe(k);EQ.mode='tab';EQ.pas=0;EQ.ouvert=true;EQ.vu=null;EQ.strat=false;EQ.avisEd=false;EQ.hAjout=null;EQ.cfg=null;
  EQ.navOn=null;EQ.navLock=null;EQ.hautVu=true;EQ.finVu=null;EQ.notes={};EQ.flash=null;EQ.nivOuv=null;EQ.voir=null;EQ.chRev=false;EQ.cjOuv=false;EQ.repVoir=false;EQ.vueR=null;EQ.scTab=0;EQ.voirRetour=null;
  EQ.lots={};EQ.depOuv=false;EQ.depPlus=false;
  // « Comment ça marche » s'ouvre de lui-même une fois (eqProfil.aide), aux membres qui avaient déjà une stratégie aussi : il
  // présente la refonte. La première fois, il attend la fin des questions de « Mes réglages ».
  var P0=eqProfil();EQ.guide=!P0||!P0.aide;EQ.chIntro=false;
  // Chaque jour, tant que le plan du jour n'est pas validé : ta préparation, pas à pas (eqProfil.guidage ; les tests la coupent par
  // window.JD_GUIDE_JOUR = false, base.mjs). Elle tient lieu de « Comment ça marche » : l'explication attend la page.
  if(P0&&eqGuidageOn(P0)&&k===eqAuj()&&!EQ.f.posee&&window.JD_GUIDE_JOUR!==false){EQ.mode='pas';EQ.pas=0;EQ.chIntro=true;EQ.guide=false}
  document.documentElement.classList.add('eq-actif');eqNavActif(true);
  el.classList.add('on');el.classList.toggle('entree',!eqCalme());
  // La première fois (pas encore de stratégie) : les cinq questions d'abord.
  if(!eqProfil())eqCfgPrepare(0,true);
  eqCalculerAutos();eqRendre();el.scrollTop=0;
  eqSources();
  clearInterval(EQ.timer);EQ.timer=setInterval(function(){if(EQ.ouvert&&EQ.k===eqAuj())eqSources(true)},120000);
  if(EQ.cfg)eqCfgFocus();
  else if(EQ.chIntro){eqChFocus();eqChAnnonce()}
  else setTimeout(function(){var b=document.querySelector('#eq .eq-x');if(b&&EQ.ouvert)try{b.focus({preventScroll:true})}catch(_){}},60);
}
function eqFermer(){
  if(!EQ.ouvert)return;
  clearTimeout(EQ.tNote);clearInterval(EQ.timer);EQ.timer=null;
  if(EQ.f&&EQ.sale){eqEcrire()}
  EQ.ouvert=false;EQ.sale=false;EQ.strat=false;EQ.cfg=null;EQ.voir=null;EQ.mode='tab';EQ.chRev=false;EQ.voirRetour=null;EQ.vueR=null;
  [EQ.io,EQ.ioH].forEach(function(o){if(o)try{o.disconnect()}catch(_){}});EQ.io=EQ.ioH=null;
  var el=document.getElementById('eq');if(el){el.classList.remove('on','entree')}
  document.documentElement.classList.remove('eq-actif');eqNavActif(false);
  try{
    if(typeof currentView!=='undefined'){
      if(currentView==='account'&&typeof renderDays==='function')renderDays();
      if(currentView==='dashboard'&&typeof renderAccounts==='function')renderAccounts();
      if(currentView==='risk'&&typeof dscRendre==='function')dscRendre();
      // Statistiques → Le marché : la partie « Pour ta stratégie » suit ce que le trader vient de régler.
      if(currentView==='stats'&&typeof stsApresStrategie==='function')stsApresStrategie();
    }
    if(typeof dscMajNav==='function')dscMajNav();
  }catch(_){}
  var b=EQ.avant;EQ.avant=null;if(b&&b.isConnected&&b.offsetParent)try{b.focus({preventScroll:true})}catch(_){}
}
window.ouvrirRituel=function(jour){eqOuvrir(jour)};
// Ma stratégie dans la page (7 novembre 2026 : « elle ne doit pas être en plein écran ») : tant qu'elle est ouverte, le menu
// l'allume (et le fil d'Ariane de la barre dit « Ma stratégie ») ; fermée, l'entrée de la vue d'en dessous revient.
function eqNavActif(on){
  try{
    var v=typeof currentView!=='undefined'?currentView:'', nv=v==='compta-mensuel'?'compta-global':v, ph=typeof phaseVue==='function'?phaseVue():'';
    document.querySelectorAll('.nav-item').forEach(function(n){
      n.classList.toggle('active',on?n.dataset.view==='equation':(n.dataset.view===nv&&(!n.dataset.phase||n.dataset.phase===ph)))});
    if(typeof window.jdNavMaj==='function')window.jdNavMaj();
  }catch(_){}
}
// Le menu (ou tout autre chemin vers une vue) mène ailleurs : la section se ferme d'abord (ce qui n'est pas enregistré l'est).
(function(){var sv=window.switchView;if(typeof sv==='function')window.switchView=function(){if(EQ.ouvert)eqFermer();return sv.apply(this,arguments)}})();
// Le Mode Trading ouvert par le menu, l'accueil, la palette ou une notification pendant que la section est dans la page : elle se
// ferme d'abord (bug du 7 novembre 2026 : assistant.css la posait par-dessus le Mode Trading, dans son cadre de page). Ouverte
// depuis le Mode Trading lui-même (mtEquation), elle reste par-dessus lui, en plein écran. Enveloppé une fois tout chargé : les
// modules du Mode Trading enveloppent aussi mtOuvrir.
document.addEventListener('DOMContentLoaded',function(){
  var mo=window.mtOuvrir;if(typeof mo!=='function')return;
  window.mtOuvrir=function(){if(EQ.ouvert&&!document.documentElement.classList.contains('mt-actif'))eqFermer();return mo.apply(this,arguments)};
});
window.fermerRituel=function(){eqFermer()};
function eqAller(iso){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(String(iso||'')))return;
  clearTimeout(EQ.tNote);
  if(EQ.sale&&EQ.f)eqEcrire();
  EQ.sale=false;EQ.k=iso;EQ.f=eqFicheDe(iso);EQ.vu=null;EQ.avisEd=false;EQ.hAjout=null;EQ.notes={};EQ.voir=null;EQ.repVoir=false;
  EQ.navOn=null;EQ.navLock=null;EQ.hautVu=true;EQ.finVu=null;
  var el=document.getElementById('eq');if(el)el.scrollTop=0;
  eqCalculerAutos();eqRendre();
}
function eqDecaler(n){eqAller(eqDecale(EQ.k,n))}

/* ══════════ Le rendu ══════════
   La tête collante (la barre, puis le sommaire), le haut (le feu en trois lampes, la taille, ce qui compte pour la séance,
   le score, « Valider mon plan » et « Refaire mon équation »), ton plan compte par compte, « Pourquoi ce feu », les voyants
   rangés par famille — la couleur d'une famille ne va qu'à son icône ; le niveau se lit sur la pastille d'état de chaque
   voyant —, l'avis, puis
   l'historique. Par-dessus : la fiche d'un voyant (EQ.voir) ou le chemin (EQ.mode 'pas'), l'équation derrière inerte.
   Sur téléphone (860 px et moins), la journée passe de la barre au début de la page. */
var EQ_MQ=window.matchMedia?matchMedia('(max-width:860px)'):null;
function eqMob(){return !!(EQ_MQ&&EQ_MQ.matches)}
if(EQ_MQ){var eqMqSuit=function(){if(EQ.ouvert)eqRendre()};if(EQ_MQ.addEventListener)EQ_MQ.addEventListener('change',eqMqSuit);else if(EQ_MQ.addListener)EQ_MQ.addListener(eqMqSuit)}
/* Une valeur tapée, puis Tab ou un clic ailleurs (31 octobre 2026) : le change part pendant que le focus s'en va — le navigateur
   l'a déjà rendu à <body>. Rendre à cet instant remplacerait le contrôle qui prend le focus ou le clic : le focus tombait sur
   <body>, le clic sur un autre − / + était perdu. La saisie s'écrit donc tout de suite (eqCptSet, eqTailleSet…), le rendu attend
   la fin du geste : la souris relevée, son clic passé (pointerup) ; sinon la fin de la tâche — Tab : le focus est arrivé (eqRendre
   le retrouve par son data-f) ; un doigt : son clic part avec le mousedown. Entrée garde le focus dans le champ : rendu aussitôt. */
var EQ_GESTE={chg:null,bas:false};
document.addEventListener('change',function(e){if(!EQ.ouvert)return;var c=e.target;EQ_GESTE.chg=c;setTimeout(function(){if(EQ_GESTE.chg===c)EQ_GESTE.chg=null},0)},true);
document.addEventListener('change',function(e){if(EQ_GESTE.chg===e.target)EQ_GESTE.chg=null});
document.addEventListener('pointerdown',function(e){EQ_GESTE.bas=e.button===0&&e.pointerType!=='touch'},true);
function eqGesteFin(){if(!EQ_GESTE.bas)return;EQ_GESTE.bas=false;if(EQ.rDiff)setTimeout(eqRendreDiff,0)}
['pointerup','pointercancel','keydown'].forEach(function(t){document.addEventListener(t,eqGesteFin,true)});
window.addEventListener('blur',eqGesteFin);
function eqRendreTenu(el,quoi){
  var c=EQ_GESTE.chg;if(!c||!el||c===document.activeElement||!el.contains(c)||(c.tagName!=='INPUT'&&c.tagName!=='TEXTAREA'))return false;
  if(EQ.rDiff!=='tout')EQ.rDiff=quoi;
  if(!EQ_GESTE.bas)setTimeout(eqRendreDiff,0);
  return true;
}
function eqRendreDiff(){var q=EQ.rDiff;if(!q)return;EQ.rDiff=null;if(q==='cfg')eqCfgMaj();else eqRendre()}
function eqRendre(){
  var el=document.getElementById('eq');if(!el||!EQ.ouvert)return;
  if(eqRendreTenu(el,'tout'))return;
  EQ.rDiff=null;
  // Le focus revient à son équivalent (data-f) après le rendu.
  var a=document.activeElement,fo=a&&el.contains(a)?a.getAttribute('data-f'):null,sel=null;
  if(fo&&(a.tagName==='TEXTAREA'||a.tagName==='INPUT'))try{sel=[a.selectionStart,a.selectionEnd]}catch(_){}
  var sc=el.scrollTop,sp=el.querySelector('.eq-st-c'),ss=sp?sp.scrollTop:0,rl=el.querySelector('.eq-nav-r,.eq-chn-r'),rs=rl?rl.scrollLeft:0,mob=eqMob();
  var cz=el.querySelector('#eq-cfg'),cs=cz?cz.scrollTop:0,tz=el.querySelector('#eq-toast'),vz=el.querySelector('#eq-vif');
  var pas=EQ.mode==='pas',voir=!!EQ.voir&&!pas,ine=EQ.cfg?' inert':'';
  // Le chemin et la fiche d'un voyant sont des pages de l'équation (choix de l'utilisateur, 16 octobre 2026 : « je pense que
  // c'était mieux en pleine page » ; en fenêtre, elles « sautaient » d'une étape à l'autre) : la barre du haut reste, une barre
  // des étapes dessous, l'action au même endroit en bas. Une vue nouvelle (une autre étape, une autre fiche, le retour au tableau)
  // part de son haut — le tableau retrouve l'endroit où on l'avait laissé — et paraît en fondu, sans rien déplacer ; un nouveau
  // rendu de la même vue ne bouge rien. Seule « Ta stratégie » passe encore par-dessus : l'équation derrière est inerte.
  var vue=pas?'pas:'+EQ.pas:voir?'voir:'+EQ.voir:'tab',neuve=vue!==EQ.vueR,fondu=neuve&&EQ.vueR!=null&&!eqCalme();
  // Rien ne saute sous le doigt (refonte du 7 novembre 2026) : un réglage du plan peut changer ce qui joue aujourd'hui, plus haut
  // dans la page ; la commande touchée reste à la même place de l'écran (la page se décale d'autant).
  // (la commande elle-même, sinon une voisine de sa ligne : un ↺ disparaît une fois cliqué)
  var anc=null;if(fo&&!neuve){var ae0=el.querySelector('[data-f="'+fo+'"]');if(ae0){var zn=ae0.closest('.eq-pl-r,.eq-cp,.eq-dep-l,.eq-rp')||ae0;
    anc=[fo].concat([].map.call(zn.querySelectorAll('[data-f]'),function(x){return x.getAttribute('data-f')})).map(function(k){var x=el.querySelector('[data-f="'+k+'"]');return x?{k:k,y:x.getBoundingClientRect().top}:null}).filter(Boolean)}}
  if(neuve&&EQ.vueR==='tab')EQ.scTab=sc;
  el.className='on'+(el.classList.contains('entree')&&EQ.vu===null&&!EQ.cfg?' entree':'')+(pas?' pas':'')+(voir?' voir':'')+(EQ.cfg?' cfg':'');
  var page=pas?eqCheminHTML(fondu,ine):voir?eqVfHTML(fondu,ine)
    // Les trois étapes (ta forme, ton feu, ton plan compte par compte), puis « Pourquoi ce feu » et les voyants, l'avis, l'historique.
    :'<main class="eq-main'+(fondu?' neuf':'')+'"'+ine+'>'+(mob?'<div class="eq-jour-m">'+eqJourHTML()+'</div>'+eqDefautHTML(true):'')+eqGuideHTML()+eqEtape1HTML()+eqHautHTML()+eqComptesJourHTML()+eqVosHTML()+eqAvisHTML()+eqHistHTML()+'</main>';
  el.innerHTML='<div class="eq-tete"'+ine+'>'+eqBarreHTML(mob)+(pas?eqChNavHTML():voir?eqVfNavHTML():eqNavHTML())+'</div>'
    +page+(EQ.cfg?eqCfgHTML():'')+(EQ.strat&&eqAdmin()?eqStratHTML():'');
  // Le message en cours (« Ta stratégie est enregistrée »…) et ce qu'entend un lecteur d'écran survivent au nouveau rendu.
  if(!tz){tz=document.createElement('div');tz.className='eq-toast';tz.id='eq-toast';tz.setAttribute('role','status')}
  if(!vz){vz=document.createElement('p');vz.className='eq-sr';vz.id='eq-vif';vz.setAttribute('aria-live','polite')}
  el.appendChild(tz);el.appendChild(vz);
  EQ.vu=EQ.k;EQ.flash=null;
  el.scrollTop=neuve?(vue==='tab'?(EQ.scTab||0):0):sc;
  EQ.vueR=vue;
  var cz2=el.querySelector('#eq-cfg');if(cz2)cz2.scrollTop=cs;
  var sp2=el.querySelector('.eq-st-c');if(sp2)sp2.scrollTop=ss;
  var rl2=el.querySelector('.eq-nav-r,.eq-chn-r');if(rl2){rl2.scrollLeft=rs;eqRailOmbres(rl2);if(neuve&&rl2.classList.contains('eq-chn-r'))eqChnCentrer(rl2)}
  if(fo){var b=el.querySelector('[data-f="'+fo+'"]');if(b&&!b.closest('[inert]')){try{b.focus({preventScroll:true});if(sel&&b.setSelectionRange)b.setSelectionRange(sel[0],sel[1])}catch(_){}}}
  if(anc)anc.some(function(a){var x=el.querySelector('[data-f="'+a.k+'"]');if(!x)return false;var dy=x.getBoundingClientRect().top-a.y;if(Math.abs(dy)>1)el.scrollTop+=dy;return true});
  eqNavSuivre();
}
// Ce qu'annonce un lecteur d'écran (l'étape du chemin) : une région vivante qui survit aux rendus.
function eqDire(t){var v=document.getElementById('eq-vif');if(v){v.textContent='';setTimeout(function(){v.textContent=t},20)}}
// La journée : ‹ date › et « Aujourd'hui » (dans la barre ; au début de la page sur téléphone).
function eqJourHTML(){
  var k=EQ.k,auj=eqAuj(),t=k===auj?'Aujourd’hui':k===eqDecale(auj,1)?'Demain':k===eqDecale(auj,-1)?'Hier':'';
  return '<div class="eq-jour" role="group" aria-label="La journée">'
    +'<button type="button" class="eq-rond" data-f="j-prec" onclick="eqDecaler(-1)" aria-label="Jour précédent">‹</button>'
    +'<label class="eq-date"><span>'+(t?'<em>'+t+'</em>':'')+'<i class="eq-dl">'+eqE(eqDate(k,{weekday:'long',day:'numeric',month:'long'}))+'</i><i class="eq-dc" aria-hidden="true">'+eqE(eqDate(k,{weekday:'short',day:'numeric',month:'short'}))+'</i></span>'
      +'<input type="date" value="'+k+'" onchange="eqAller(this.value)" aria-label="Choisir la journée"/></label>'
    +'<button type="button" class="eq-rond" data-f="j-suiv" onclick="eqDecaler(1)" aria-label="Jour suivant">›</button>'
    +(k!==auj?'<button type="button" class="eq-pil" data-f="j-auj" onclick="eqAller(eqAuj())">Aujourd’hui</button>':'')+'</div>';
}
// La pastille discrète d'une stratégie passée à la première ouverture : « Stratégie par défaut · Régler ».
function eqDefautHTML(m){
  var P=eqProfil();if(!P||!P.passe)return '';
  return '<button type="button" class="eq-defaut'+(m?' m':'')+'" data-f="defaut" onclick="eqCfgOuvrir(0,true)" data-tip="Tu as gardé la stratégie conseillée : règle-la en cinq questions">'
    +'<i aria-hidden="true"></i><span>Stratégie par défaut</span><b>Régler</b></button>';
}
function eqBarreHTML(mob){
  var now=eqParts(Date.now(),'Europe/Paris');
  return '<header class="eq-top">'
    // Le taureau de Minotor, comme dans la barre du Mode Trading (remarque de l'utilisateur, 15 octobre 2026 : « pourquoi dans la
    // page équation du risque le logo disparaît », puis « fais comme ce que t'as fait sur Mode Trading »).
    +'<div class="eq-marque"><svg class="eq-sceau" viewBox="0 0 120 120" aria-hidden="true"><use href="#jd-seal"/></svg><div><b>Ma stratégie</b><small>Avant la séance · Paris '+(now.h<10?'0':'')+now.h+':'+(now.mi<10?'0':'')+now.mi+'</small></div></div>'
    +(mob?'':eqJourHTML())
    +'<div class="eq-act">'+(mob?'':eqDefautHTML())
      // La refonte du 7 novembre 2026 (« compliquée à utiliser… pas compréhensible pour tout le monde ») : plus de bascule
      // Tableau / Le chemin dans la barre (le pas à pas est dans la page : « Me guider point par point ») ; « Comment ça marche »
      // ouvre l'explication en tête de page ; « Ta stratégie » devient « Mes réglages » (dans « Ma stratégie », deux fois le même
      // mot ne disait pas ce que faisait le bouton).
      +'<button type="button" class="eq-pil eq-aide-b'+(EQ.guide&&EQ.mode!=='pas'&&!EQ.voir?' on':'')+'" data-f="aide-b" onclick="eqGuideBascule()" aria-expanded="'+!!(EQ.guide&&EQ.mode!=='pas'&&!EQ.voir)+'" aria-controls="eq-guide" aria-label="Comment ça marche" data-tip="Comment ça marche : les trois étapes et les mots à connaître">'+eqIco('info')+'<span>Comment ça marche</span></button>'
      +'<button type="button" class="eq-pil eq-strat-b'+(EQ.cfg?' on':'')+'" onclick="eqStratOuvrir()" aria-haspopup="dialog" aria-label="'+eqE('Mes réglages (stratégie '+eqStActive().nom+') : ta stratégie, ton marché, tes heures, tes annonces')+'" data-tip="'+eqE('Mes réglages · '+eqStActive().nom+' · marché, amplitude, heures, annonces')+'">'+eqIco('reglage')+'<span>Mes réglages</span></button>'
      +'<button type="button" class="eq-rond eq-x" onclick="eqFermer()" aria-label="Fermer Ma stratégie (Échap)" data-tip="Fermer (Échap)">'+eqIco('x')+'</button></div>'
  +'</header>';
}

/* ── Le sommaire : le feu (retour en haut), l'avis, une pastille par famille à sa couleur avec son
   sous-score et ses niveaux, l'historique. Un clic fait défiler jusqu'à la section ; la section lue
   s'allume (IntersectionObserver sur #eq, qui défile). Quand le haut est passé, « Valider mon plan »
   reste à portée, à droite. Sur téléphone, un rail qui défile. ── */
// Le sous-score d'une famille : ses paramètres notés seulement (« Tes comptes » : le clip ; la branche est un conseil).
function eqFamScore(F,f){
  f=f||EQ.f;if(F.lock&&!eqAncienne(f))return null;
  var notes=eqNotes(f),ids=F.ids.filter(function(id){return notes.indexOf(id)>=0});if(!ids.length)return null;
  var s=0,nb=0,L=ids.map(function(id){var e=eqEtat(id,f);if(e.niv!=null){s+=e.niv;nb++}return e.niv});
  return {s:s,max:ids.length*2,nb:nb,n:ids.length,L:L,complet:nb===ids.length};
}
function eqLvHTML(L){return '<span class="eq-lv" aria-hidden="true">'+L.map(function(v){return '<i class="'+(v==null?'vide':'n'+v)+'"></i>'}).join('')+'</span>'}
function eqScoreTxt(F,sc){
  if(F.id==='toi'){var e=eqEtat('forme');return 'Toi : '+(e.niv==null?'ta forme est à dire':'ta forme, '+EQ_FORME_P.opts[e.niv].toLowerCase())+' — elle passe avant le feu, sans points'}
  return sc?F.nom+' : '+sc.s+' sur '+sc.max+(sc.complet?'':', '+eqPlur(sc.n-sc.nb,'paramètre')+' à régler')+(F.ids.some(function(id){return eqEstConseil(id,EQ.f)})?' (la branche est un conseil, non notée)':'')+eqIndicTxt(F.ids.filter(function(id){return eqEstIndic(id,EQ.f)})):F.nom+' : non notés, exigés à chaque entrée'}
// Les indications d'une famille, en mots : « (la tendance au carnet est une indication, non notée) » ; plusieurs (une stratégie
// qui ne note pas où on se situe…) : « (tendance au carnet et où on se situe : des indications, non notées) ».
function eqIndicTxt(L){
  if(!L.length)return '';if(L.length===1&&L[0]==='carnet')return ' (la tendance au carnet est une indication, non notée)';
  return ' ('+eqEt(L.map(function(id){return eqMin1(eqP(id).name)}))+(L.length>1?' : des indications, non notées)':' : une indication, non notée)');
}
/* Le rail des étapes (refonte du 7 novembre 2026) : 1 Ta forme, 2 Ton feu, 3 Ton plan — chacune dit où elle en est (✓ dite,
   le feu à sa couleur, ✓ validé) —, puis « Pourquoi ce feu » (le score quand le feu est allumé), l'avis et l'historique. Un clic
   y mène. Tant que le bas de l'étape « Ton plan » n'est pas à l'écran, « Valider mon plan » reste à portée, à droite. */
function eqNavPremier(){return eqAvecForme(EQ.f)?'eq-e1':'eq-haut-s'}
function eqNavHTML(){
  var S=eqScore(),on=EQ.navOn||eqNavPremier(),F=S.feu?EQ_FEUX[S.feu]:null,f=EQ.f,bas=EQ.finVu===false,fo=S.avecForme?eqEtat('forme'):null,n=0;
  var pil=function(id,cls,st,inner,lab,tip){var a=on===id;
    return '<button type="button" class="eq-nv'+(cls?' '+cls:'')+(a?' on':'')+'" data-aller="'+id+'" data-f="nv-'+id+'"'+(st?' style="'+st+'"':'')+(a?' aria-current="true"':'')
      +' aria-label="'+eqE(lab)+'"'+(tip?' data-tip="'+eqE(tip)+'"':'')+' onclick="eqSection(this.dataset.aller)">'+inner+'</button>'};
  var num=function(){n++;return '<i class="eq-nv-n" aria-hidden="true">'+n+'</i>'},ok='<i class="eq-nv-ok" aria-hidden="true">'+eqIco('ok')+'</i>';
  var h='';
  if(fo)h+=pil('eq-e1','et'+(fo.niv!=null?' fait':''),'',num()+'<span>Ta forme</span>'+(fo.niv!=null?ok:''),'Étape '+n+' : ta forme'+(fo.niv!=null?', '+EQ_FORME_P.opts[fo.niv].toLowerCase():', à dire'));
  h+=pil('eq-haut-s','et feu '+(S.feu||'vide'),'',num()+'<span>Ton feu</span><i class="eq-nv-f"></i>'+(F?'<span class="eq-nv-fl">'+F.court+'</span>':''),'Étape '+n+' : ton feu'+(F?', '+F.nom:', pas encore allumé'));
  h+=pil('eq-cj-s','et'+(f.posee?' fait':''),'',num()+'<span>Ton plan</span>'+(f.posee?ok:''),'Étape '+n+' : ton plan, compte par compte'+(f.posee?', validé':''));
  h+=pil('eq-vos-s','pq','',eqIco('grille')+'<span>Pourquoi ce feu</span>'+(S.complet&&F?'<b>'+S.aff+'<small>/'+S.affMax+'</small></b>':''),'Pourquoi ce feu : le détail des points lus'+(S.complet&&F?', '+S.aff+' sur '+S.affMax:''));
  h+=pil('eq-avis-s','avis','',eqIco('plume')+'<span>L’avis</span>','L’avis du jour');
  h+=pil('eq-hist-s','hist','',eqIco('histo')+'<span>Historique</span>','Tes journées passées');
  return '<nav class="eq-nav" aria-label="Les étapes de Ma stratégie"><div class="eq-nav-r" onscroll="eqRailOmbres(this)">'+h+'</div>'
    +(f.posee?'':'<div class="eq-nav-d'+(bas?' on':'')+'" aria-hidden="'+(!bas)+'"><button type="button" class="eq-nav-go" onclick="eqPoser()" tabindex="'+(bas?0:-1)+'">'+eqIco('ok')+'<span>Valider mon plan</span></button></div>')+'</nav>';
}
function eqSection(id){
  var el=document.getElementById('eq');if(!el)return;
  // Depuis le chemin ou une fiche (des pages à part), le tableau revient d'abord.
  if(EQ.mode==='pas'||EQ.voir){EQ.mode='tab';EQ.voir=null;EQ.voirRetour=null;eqRendre()}
  var s=document.getElementById(id);if(!s)return;
  EQ.navOn=id;EQ.navLock=id;eqNavMaj();
  var doux=eqCalme()?'auto':'smooth';
  // (la première étape, sur ordinateur : le haut de la page ; au téléphone, la journée au-dessus reste au-dessus, l'étape vient sous la barre)
  if(id===eqNavPremier()&&!eqMob()&&!document.getElementById('eq-guide'))try{el.scrollTo({top:0,behavior:doux})}catch(_){el.scrollTop=0}
  else s.scrollIntoView({block:'start',behavior:doux});
  // Le focus passe au titre de la section (au clavier, on continue dans la section ; un lecteur d'écran l'annonce).
  var h=s.querySelector('.eq-et-h h2,.eq-titre,.eq-av-h b,h2');
  if(h){h.setAttribute('tabindex','-1');try{h.focus({preventScroll:true})}catch(_){}}
}
// La pastille de la section lue s'allume, sans redessiner la page ; sur le rail qui défile, elle vient au centre.
function eqNavMaj(){
  var el=document.getElementById('eq');if(!el)return;
  el.querySelectorAll('.eq-nv').forEach(function(b){var a=b.getAttribute('data-aller')===EQ.navOn;b.classList.toggle('on',a);if(a)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')});
  var r=el.querySelector('.eq-nav-r'),b=r&&r.querySelector('.eq-nv.on');
  if(r&&b&&r.scrollWidth>r.clientWidth+1){var x=Math.max(0,b.offsetLeft-(r.clientWidth-b.offsetWidth)/2);try{r.scrollTo({left:x,behavior:eqCalme()?'auto':'smooth'})}catch(_){r.scrollLeft=x}}
  var d=el.querySelector('.eq-nav-d');
  if(d){var bas=EQ.finVu===false;d.classList.toggle('on',bas);d.setAttribute('aria-hidden',String(!bas));var g=d.querySelector('button');if(g)g.tabIndex=bas?0:-1}
}
// Le rail du sommaire : un fondu au bord qui cache encore des pastilles.
function eqRailOmbres(r){if(!r)return;var x=r.scrollLeft,m=r.scrollWidth-r.clientWidth;r.classList.toggle('fg',x>2);r.classList.toggle('fd',m-x>2)}
function eqNavSuivre(){
  var el=document.getElementById('eq');if(!el)return;
  [EQ.io,EQ.ioH].forEach(function(o){if(o)try{o.disconnect()}catch(_){}});EQ.io=EQ.ioH=null;
  if(!('IntersectionObserver' in window)||EQ.mode==='pas'||EQ.voir)return;
  var t=el.querySelector('.eq-tete'),hh=t?t.offsetHeight:110;
  // La section lue : la plus haute de celles qui touchent la bande de lecture (sous la tête, jusqu'à 45 % de l'écran) ;
  // « Ton plan, compte par compte » fait partie du plan du jour : il allume le feu (data-nav="eq-haut-s").
  var secs=[].slice.call(el.querySelectorAll('.eq-main [data-nav]')),vus=new Map();
  EQ.io=new IntersectionObserver(function(es){
    es.forEach(function(e){vus.set(e.target,e.isIntersecting)});
    // Après un clic sur une pastille, le défilement doux ne rallume rien en chemin.
    if(EQ.navLock)return;
    var vu=null;secs.some(function(s){if(vus.get(s)){vu=s.getAttribute('data-nav');return true}return false});
    if(vu&&vu!==EQ.navOn){EQ.navOn=vu;eqNavMaj()}
  },{root:el,rootMargin:'-'+(hh+12)+'px 0px -55% 0px'});
  secs.forEach(function(s){EQ.io.observe(s)});
  // « Valider mon plan » au bas de l'étape « Ton plan » : tant qu'il n'est pas à l'écran, sa copie reste dans le rail.
  var fin=document.getElementById('eq-fin');
  if(fin){
    EQ.ioH=new IntersectionObserver(function(es){var v=es[es.length-1].isIntersecting;if(v!==EQ.finVu){EQ.finVu=v;eqNavMaj()}},{root:el,rootMargin:'-'+hh+'px 0px 0px 0px'});
    EQ.ioH.observe(fin);
  }else if(EQ.finVu!==true){EQ.finVu=true;eqNavMaj()}
}
// En bas de page, l'historique (la dernière section) s'allume même s'il n'atteint pas la bande de lecture ; tout en haut, le feu.
function eqDefile(){
  var el=document.getElementById('eq');if(!el||!EQ.ouvert||EQ.mode==='pas'||EQ.voir||EQ.navLock)return;
  var id=el.scrollTop<8?eqNavPremier():el.scrollTop+el.clientHeight>=el.scrollHeight-4?'eq-hist-s':null;
  if(id&&id!==EQ.navOn){EQ.navOn=id;eqNavMaj()}
}

/* ══════════ L'écran « les voyants » (16 octobre 2026) ══════════
   Choix de l'utilisateur sur la planche « L'équation du risque, en images » (« vasy avec ta recommandation ») : en haut le
   feu (trois lampes, comme un vrai feu), la taille et ce qui compte pour la séance (ta taille au plus, la branche à attendre,
   l'annonce et ce que tu fais autour), le score dans l'anneau d'Activité, « Valider mon plan » (autrefois « Poser
   l'équation ») et « Refaire mon équation » ; puis un voyant par paramètre, rangés par famille — chacun tient en trois choses : son symbole, une pastille d'état (vert,
   orange, rouge ; gris pour ce qui ne se note pas) et un mot. Un clic ouvre sa fiche : l'instrument du cockpit (ce que Minotor
   a lu, en image), les trois niveaux, les réglages compte par compte, le pourquoi et les graphiques. Puis « Tes comptes
   aujourd'hui », l'avis et l'historique. « Refaire mon équation » fait reprendre le chemin, une question par écran. */
var EQ_AN={v:['#30D158','#123F1F'],a:['#F5A524','#4A3412'],r:['#FF453A','#4A1815'],x:['#8E8E93','#2C2C2E']};
var EQ_EC={0:'r',1:'a',2:'v'};

/* ── Les instruments du cockpit : chaque paramètre en image, d'après la même lecture que son niveau ── */
// Ta forme en pile de téléphone : quatre crans en vert (en forme), deux en orange (pas au top), un en rouge (pas en état).
function eqBattHTML(n,w){
  var k=n==null?0:n===2?4:n===1?2:1,col=n==null?'#48484A':n===2?'#30D158':n===1?'#F5A524':'#FF453A',s='';w=w||34;
  for(var i=0;i<4;i++)s+='<rect x="'+(4.1+i*6)+'" y="4" width="4.6" height="10" rx="1.3" fill="'+(i<k?col:'#3A3A3C')+'" stroke="none"/>';
  return '<svg class="eq-bat" viewBox="0 0 33 18" width="'+w+'" height="'+Math.round(w*18/33)+'" aria-hidden="true"><rect x="1" y="1" width="27.5" height="16" rx="4.2" fill="none" stroke="#8E8E93" stroke-width="1.6"/>'
    +'<rect x="29.6" y="6" width="2.6" height="6" rx="1.1" fill="#8E8E93" stroke="none"/>'+s+'</svg>';
}
// Une piste d'Apple (capsule opaque) remplie jusqu'à p (0 à 1), à la couleur d'un état, avec ses repères ([{p, t}]) et sa valeur.
function eqPisteHTML(p,e,reperes,val){
  p=Math.max(0,Math.min(1,p||0));
  return '<div class="eq-ins-p"><i class="f e-'+(e||'x')+'" style="width:'+(p*100).toFixed(1)+'%"></i>'
    +(reperes||[]).map(function(r){return '<u style="left:'+(Math.max(0,Math.min(1,r.p))*100).toFixed(1)+'%">'+(r.t?'<em>'+eqE(r.t)+'</em>':'')+'</u>'}).join('')
    +(val?'<b class="'+(p<.12?'g':p>.88?'d':'')+'" style="left:'+(p*100).toFixed(1)+'%">'+eqE(val)+'</b>':'')+'</div>';
}
// La journée de Paris, de 8 h à 22 h : des bandes (tes fenêtres, ton prime time) et des marques (annonces, maintenant).
function eqJourneeHTML(bandes,marques){
  var D=480,F=1320,x=function(m){return ((Math.max(D,Math.min(F,m))-D)/(F-D)*100)};
  var b=(bandes||[]).map(function(w){return eqSegs(w).map(function(g){if(g[1]<=D||g[0]>=F)return '';var l=x(g[0]);return '<i class="'+(w.c||'')+'" style="left:'+l.toFixed(2)+'%;width:'+(x(g[1])-l).toFixed(2)+'%"></i>'}).join('')}).join('');
  var m=(marques||[]).filter(function(k){return k.m>=D&&k.m<=F}).map(function(k){return '<u class="'+(k.c||'')+'" style="left:'+x(k.m).toFixed(2)+'%">'+(k.t?'<em>'+eqE(k.t)+'</em>':'')+'</u>'}).join('');
  return '<div class="eq-ins-j"><div class="eq-ins-jp">'+b+m+'</div><div class="eq-ins-je">'+[[480,'8:00'],[720,'12:00'],[960,'16:00'],[1320,'22:00']].map(function(h){return '<span style="left:'+x(h[0]).toFixed(2)+'%">'+h[1]+'</span>'}).join('')+'</div></div>';
}
// L'instrument d'un paramètre, et la phrase qui le lit (rien quand la donnée manque : la fiche le dit autrement).
function eqInstrHTML(id){try{return eqInstr(id)}catch(_){return ''}}
function eqInstr(id){
  var A=EQ.auto[id],e=eqEtat(id),C=EQ.ctx||{},S=C.S||eqStrat(),mk=C.mk||eqMk(),R=A&&A.R,h='',cap='',now=C.auj?eqParisMin(C.now||Date.now()):null;
  var ec=function(n){return n==null?'x':EQ_EC[n]};
  if(id==='forme'){
    h='<div class="eq-ins-bat">'+eqBattHTML(e.niv,64)+'<b>'+eqE(e.niv==null?'Pas encore dite':EQ_FORME_P.opts[e.niv])+'</b></div>';
    cap=e.niv==null?'Seul toi peux la dire.':eqMaj1(EQ_FORME_DIT[e.niv][0])+' : '+EQ_FORME_DIT[e.niv][1]+'.';
  }else if(id==='amplitude'&&R&&R.comptes&&R.comptes.length){
    var r=R.comptes.reduce(function(a,b){return !a||b.niv<a.niv?b:a},null),seuil=eqPts(r.seuil,mk),plus=R.comptes.length>1?' (le compte le plus exigeant)':'';
    if(r.moy!=null){var mx=Math.max(S.ampFranche*1.5,r.moy*1.15,6);
      h=eqPisteHTML(r.moy/mx,ec(r.niv),[{p:S.ampLimite/mx,t:'limite'},{p:S.ampFranche/mx,t:'franche'}],eqNum(r.moy,1)+' / séance');
      cap=eqNum(r.moy,1)+' mouvement'+(r.moy>=2?'s':'')+' de '+seuil+' et plus par séance, la semaine passée'+plus+'.'}
    else if(r.ratio!=null){var mx2=Math.max(S.ampRatioF*1.4,r.ratio*1.15);
      h=eqPisteHTML(r.ratio/mx2,ec(r.niv),[{p:S.ampRatioL/mx2,t:'limite'},{p:S.ampRatioF/mx2,t:'franche'}],eqNum(r.ratio,1)+'×');
      cap='Sans barres de 5 minutes : le range attendu vaut '+eqNum(r.ratio,1)+' fois ton seuil de '+seuil+plus+'.'}
  }else if(id==='retracement'&&R){
    var nv=function(c){var n=typeof eqStNiv==='function'?eqStNiv('retracement',c):c;return EQ_EC[n]};
    var jg=function(x,lab,rep){var p=x.pct;return '<div class="eq-ins-l"><span>'+lab+'</span>'+eqPisteHTML(p==null?0:p,p==null?'x':nv(p*100>=S.retNet?2:p*100<S.retAucun?0:1),
      [{p:S.retAucun/100,t:rep?S.retAucun+' %':''},{p:S.retNet/100,t:rep?S.retNet+' %':''}],p==null?'—':Math.round(p*100)+' %')+'</div>'};
    h=jg(R.haut,'↑ puis ↓',true)+jg(R.bas,'↓ puis ↑');
    cap='La part reprise après une montée, puis après une baisse (la semaine passée).';
  }else if(id==='volatilite'&&R){
    var vx=R.vx;
    if(vx){var lo=Math.min(R.end*.6,vx.v*.9),hi=Math.max(R.ext*1.25,vx.v*1.1),P=function(v){return Math.max(0,Math.min(100,(v-lo)/(hi-lo)*100))},pe=P(R.end),px=P(R.ext);
      h='<div class="eq-ins-z"><i class="z0" style="width:'+pe.toFixed(1)+'%"></i><i class="z1" style="left:'+pe.toFixed(1)+'%;width:'+(px-pe).toFixed(1)+'%"></i><i class="z2" style="left:'+px.toFixed(1)+'%;right:0"></i>'
        +'<b class="e-'+ec(e.niv)+'" style="left:'+P(vx.v).toFixed(1)+'%"><em>'+eqE(vx.cle+' '+eqNum(vx.v,1))+'</em></b></div>'
        +'<div class="eq-ins-ze"><span>endormi</span><span class="s" style="left:'+pe.toFixed(1)+'%">'+eqNum(R.end,1)+'</span><span class="s" style="left:'+px.toFixed(1)+'%">'+eqNum(R.ext,1)+'</span><span>extrême</span></div>';
      cap='La peur du marché ('+vx.cle+') : idéale entre '+eqNum(R.end,1)+' et '+eqNum(R.ext,1)+'.'+(R.rA!=null?' La semaine : '+eqNum(R.rA,2)+'× sa normale.':'')}
    else if(R.rA!=null){var a=R.rA,lo2=Math.min(S.raEnd*.7,a*.9),hi2=Math.max(S.raExt*1.2,a*1.1),P2=function(v){return (v-lo2)/(hi2-lo2)};
      h=eqPisteHTML(P2(a),ec(e.niv),[{p:P2(S.raEnd),t:eqNum(S.raEnd,1)+'×'},{p:P2(S.raExt),t:eqNum(S.raExt,1)+'×'}],eqNum(a,2)+'×');
      cap='Sans indice de volatilité : la semaine passée face à sa normale (ATR).'}
  }else if(id==='carnet'&&R&&R.serie&&R.serie.length>1){
    h=eqCourbe(R.serie,{coupe:R.coupe,cls:'n',fin:true,h:64,labels:eqLabelDates(R.dates||[])});
    cap=(A.cle&&A.cle.s?eqMaj1(A.cle.s):'Les deux dernières séances')+(e.indic?' · lue sans sens : une indication.':' · lue sans sens.');
  }else if(id==='position'&&R&&R.veille&&R.prix!=null){
    h=eqRangeHTML(R);cap='';
  }else if(id==='jour'&&R&&R.par&&!R.weekend){
    var ouv=[1,2,3,4,5],mxm=Math.max.apply(null,ouv.map(function(i){var q=R.par[i];return q&&q.n?Math.abs(q.s/q.n):0}).concat([1]));
    h='<div class="eq-ins-sem">'+ouv.map(function(i){var q=R.par[i]||{n:0,s:0},m=q.n?q.s/q.n:0,hh=Math.round(Math.abs(m)/mxm*100);
      return '<span class="'+(i===R.dw?'on ':'')+(m>0?'pos':m<0?'neg':'')+'" data-tip="'+eqE(eqMaj1(EQ_JN[i])+' : '+(q.n?eqPlur(q.n,'séance')+', en moyenne '+eqUsd(m):'pas de séance'))+'"><i style="height:'+Math.max(q.n?6:0,hh)+'%"></i><em>'+EQ_JN[i].charAt(0).toUpperCase()+'</em></span>'}).join('')+'</div>';
    cap=A.cle&&A.cle.s?eqMaj1(A.cle.s)+'.':'';
  }else if(id==='macro'&&R){
    var an=(C.an&&C.an.L)||[],fen=(C.heures&&C.heures.L)||[],forts=an.filter(function(x){return x.fort});
    var M=forts.slice(0,3).map(function(x,j){return {m:x.m,c:'fort',t:j?'':x.hm+' '+String(x.titre).replace(/\s+m\/m$/i,'').slice(0,16)}})
      .concat(an.filter(function(x){return !x.fort}).slice(0,6).map(function(x){return {m:x.m,c:'moyen'}}));
    if(now!=null)M.push({m:now,c:'now'});
    h=eqJourneeHTML(fen.map(function(w){return {de:w.de,a:w.a,c:'fen'}}),M);
    cap=forts.length?'Les annonces à fort impact du jour (en rouge) face à tes heures (en gris).':an.length?'Des annonces moyennes seulement, face à tes heures (en gris).':'Pas d’annonce ce jour-là.';
  }else if(id==='heure'&&A&&A.F){
    var W=A.F.W||[],pr=A.prime||[],M2=now!=null?[{m:now,c:'now'}]:[];
    ((C.an&&C.an.L)||[]).filter(function(x){return x.fort}).slice(0,3).forEach(function(x){M2.push({m:x.m,c:'fort'})});
    h=eqJourneeHTML(W.map(function(w){return {de:w.de,a:w.a,c:'fen'}}).concat(pr.map(function(w){return {de:w.de,a:w.a,c:'prime'}})),M2);
    cap='Ta fenêtre (en gris) et son prime time (en vert)'+(now!=null?' ; le trait : maintenant':'')+'.';
  }else if(id==='clipsize'&&A&&A.cpt){
    var L=Object.keys(A.cpt).map(function(n){return A.cpt[n]}),rc=L.reduce(function(a,b){return !a||b.niv<a.niv?b:a},null),ct=A.ct;
    if(rc){var tot=Math.min(12,Math.max(rc.base||1,rc.clip||0,rc.conseil||0,1)),sq='';
      for(var i=0;i<tot;i++)sq+='<i class="'+(i<rc.clip?(i<Math.max(rc.conseil,rc.micro?1:0)?'v':rc.niv===1?'a':'r'):'')+'"></i>';
      h='<div class="eq-ins-sq">'+sq+'</div>';
      cap=(rc.clip===0?'Aucune entrée':eqClipU(rc.clip,ct))+' · conseil '+eqClipConseil(rc.conseil,ct)+' · base '+rc.base+(L.length>1?' (le compte le plus serré)':'')+'.'}
  }else if(id==='branche'&&A&&A.cpt){
    var V={},L2=Object.keys(A.cpt).map(function(n){return A.cpt[n]}),stop=L2.every(function(r){return r.stop});
    L2.forEach(function(r){if(!r.stop)V[r.au?5:r.conseil]=1});
    h='<div class="eq-ins-br'+(stop?' stop':'')+'">'+[1,2,3,4,5].map(function(t){return '<span class="'+(V[t]?'on':'')+'"><i></i><em>'+(t>4?'T4+':'T'+t)+'</em></span>'}).join('')+'</div>';
    cap=stop?'Journée au stop : aucune entrée.':'La branche à attendre, compte par compte : plus tard = plus sûr.';
  }
  return h?'<figure class="eq-ins i-'+id+'" aria-hidden="true">'+h+(cap?'<figcaption>'+eqE(cap)+'</figcaption>':'')+'</figure>':'';
}

/* ── Le haut : le feu, la taille, ce qui compte pour la séance, le score ; « Poser », « Refaire » ── */
function eqFeu3HTML(feu,cls){
  var nom=feu?EQ_FEUX[feu].nom:'pas encore allumé';
  return '<div class="eq-feu3'+(cls?' '+cls:'')+'" role="img" aria-label="'+eqE('Le feu : '+nom)+'"><i class="r'+(feu==='stop'?' on':'')+'"></i><i class="a'+(feu==='prudence'?' on':'')+'"></i><i class="v'+(feu==='vert'?' on':'')+'"></i></div>';
}
// Le score dans l'anneau d'Activité, à la couleur du feu ; tant qu'il manque des paramètres, combien sont réglés, en gris.
function eqScoreAnneauHTML(S,w){
  w=w||132;var ep=Math.round(w*.11),r=(w-ep)/2-1,C=2*Math.PI*r,e=S.feu?{vert:'v',prudence:'a',stop:'r'}[S.feu]:'x',col=EQ_AN[e],c=w/2;
  var v=S.complet?(S.s20!=null?S.s20/20:S.s/(S.max||24)):(S.n?S.nb/S.n:0);
  return '<div class="eq-sa e-'+e+'" style="--w:'+w+'px" role="img" aria-label="'+eqE(S.complet?'Score : '+S.aff+' sur '+S.affMax:S.nb+' réglés sur '+S.n)+'">'
    +'<svg viewBox="0 0 '+w+' '+w+'" aria-hidden="true"><circle cx="'+c+'" cy="'+c+'" r="'+r.toFixed(1)+'" stroke="'+col[1]+'" stroke-width="'+ep+'" fill="none"/>'
    +(v>0?'<circle class="eq-sa-a" cx="'+c+'" cy="'+c+'" r="'+r.toFixed(1)+'" stroke="'+col[0]+'" stroke-width="'+ep+'" fill="none" stroke-linecap="round" transform="rotate(-90 '+c+' '+c+')" style="--len:'+C.toFixed(1)+';stroke-dasharray:'+(v>=1?C+1:C*v).toFixed(1)+' '+(C+20).toFixed(1)+'"/>':'')+'</svg>'
    +'<div class="eq-sa-c"><b>'+(S.complet?S.aff:S.nb)+'</b><small>sur '+(S.complet?S.affMax:S.n)+'</small></div></div>';
}
// Une annonce forte, en court : « à plat 14:25 → 14:45 », « taille réduite 14:15 → 14:45 », « prudence quand elle tombe ».
function eqAnnCourt(pl){
  var t=String(pl.t||''),m=/flat de (\d\d:\d\d) à (\d\d:\d\d)/.exec(t);if(m)return 'à plat '+m[1]+' → '+m[2];
  m=/taille réduite de (\d\d:\d\d) à (\d\d:\d\d)/.exec(t);if(m)return 'taille réduite '+m[1]+' → '+m[2];
  return 'prudence quand elle tombe';
}
/* ══════════ Ton plan du jour (31 octobre 2026) ══════════
   Demande de l'utilisateur : « rendre plus visible le fait de pouvoir modifier le clip size ainsi que les T2, T3… ; l'équation
   n'est pas assez bonne, il faut faire beaucoup mieux, plus intuitif, plus visible ». Le haut répond d'abord : le feu, puis
   quatre réponses qui se cliquent — ta taille, ton entrée (T1 → T4), ton amplitude, ta fenêtre et l'annonce du jour ; un clic
   mène à « Ton plan, compte par compte », juste dessous, où chaque compte se règle d'un geste (− / +, un champ, ↑ ↓). Les
   voyants viennent ensuite, sous « Pourquoi ce feu ». mode 'fin' : les mêmes réponses au bout du chemin (un clic revient au
   tableau, sur la bonne colonne). */
function eqReponsesHTML(S,mode){
  var A=EQ.auto,C=EQ.ctx||{},I=C.infos||[],ct=eqContrat(),M=C.mk||eqMk(),fin=mode==='fin',T=[],auj=EQ.k===eqAuj(),n=I.length;
  var aller=function(col){return fin?'eqPlanDepuisFin(\''+col+'\')':'eqPlanVoir(\''+col+'\')'};
  if(eqActifs().length&&n){
    // Ta taille : la plus petite (« 1 micro au plus »), sur combien de comptes, ce que vaut un point quand toutes sont égales.
    var c=A.clipsize;
    if(c&&c.cle){
      var R=I.map(function(i){return c.cpt[i.nom]}).filter(Boolean),stop=c.cle.v==='Aucune entrée',man=R.some(function(r){return r.man});
      var egal=R.length&&R.every(function(r){return r.clip===R[0].clip}),v=stop?'Aucune entrée':c.cle.v+' au plus';
      var s=stop?'journée au stop · + pour choisir quand même':!ct?'dis si tu trades le mini ou le micro'
        :(man?'ta saisie':'conseil du jour')+(n>1?' · '+eqPlur(n,'compte'):'')+(egal&&R[0].clip>0?' · '+eqClipVautTxt(R[0].clip,M,ct):'');
      T.push({k:'taille',i:'pile',t:'Ta taille',v:v,s:[s],go:'Régler',
        lab:'Ta taille : '+v+(stop?', journée au stop':', '+(man?'ta saisie':'conseil du jour')+(n>1?' sur '+eqPlur(n,'compte'):''))+(!stop&&!ct?'. Dis si tu trades le mini ou le micro':'')+'. Régler compte par compte.'});
    }
    // Ton entrée : la branche à attendre (seulement pour une stratégie qui entre par séquences), sur une piste T1 → T4.
    var b=A.branche;
    if(b&&b.cle){
      var B=I.map(function(i){return b.cpt[i.nom]}).filter(Boolean),on={},non=B.filter(function(r){return !r.stop});
      non.forEach(function(r){on[Math.min(4,r.conseil)]=1});
      var ts=non.map(function(r){return r.au?5:r.conseil}),un=ts.length&&ts.every(function(t){return t===ts[0]});
      var nth=function(t){return t===1?'1re':t+'e'},mn=Math.min.apply(null,ts),mx=Math.max.apply(null,ts);
      var quand=un?(ts[0]>4?'au-delà de la 4e séquence':'après la '+nth(ts[0])+' séquence'):mx>4?'à partir de la '+nth(mn)+' séquence, selon le compte':'de la '+nth(mn)+' à la '+nth(mx)+' séquence, selon le compte';
      var sb=!non.length?'journée au stop · − pour choisir quand même':quand+' · plus tard = plus sûr';
      T.push({k:'entree',i:'branche',t:'Quand entrer',v:b.cle.v,s:[sb],go:'Régler',br:on,
        lab:'Quand entrer : '+b.cle.v+', '+sb.replace(' · ',', ')+'. Tn : tu entres après la n-ième séquence amplitude, dynamique, matelas. Régler compte par compte.'});
    }
    // Ton amplitude : le seuil à attendre (« ≥ 65 pts », ou de 65 à 75 pts selon le compte).
    var am=A.amplitude;
    if(am&&am.cpt){
      var Sx=I.map(function(i){return am.cpt[i.nom]}).filter(Boolean).map(function(r){return r.seuil});
      if(Sx.length){var mn=Math.min.apply(null,Sx),mx=Math.max.apply(null,Sx),va=mn===mx?'≥ '+eqPts(mn,M):eqPts(mn,M,{nu:true})+' → '+eqPts(mx,M);
        T.push({k:'ampl',i:'amplitude',t:'Le mouvement à attendre',v:va,s:['ton amplitude : attends-le avant d’entrer'],go:'Régler',
          lab:'Le mouvement à attendre : '+va.replace('≥','au moins').replace('→','à')+', ton amplitude, avant d’entrer. Régler compte par compte.'})}
    }
  }
  // Ta fenêtre : la plus fréquente parmi les comptes (sinon tes heures), et la prochaine annonce forte, ce que tu fais autour.
  var F={},ordre=[];I.forEach(function(i){var t=eqFenTxt(i);if(F[t]==null){F[t]=0;ordre.push(t)}F[t]++});
  var fen=ordre.length?ordre.reduce(function(a,t){return F[t]>F[a]?t:a},ordre[0]):eqFenDef().t;
  var Mc=A.macro&&A.macro.R,pl=Mc&&Mc.plans&&Mc.plans.filter(function(x){return !auj||x.ts>Date.now()-15*60e3})[0];
  var s1=ordre.length>1?'selon le compte':'ta fenêtre de trading',s2=pl?pl.nom+' '+pl.hm+' · '+eqAnnCourt(pl):EQ.src.agenda.e==='ok'?'pas d’annonce forte '+eqCeJour():'';
  T.push({k:'fen',i:'horloge',t:'Tes heures',v:fen||'—',s:[s1].concat(s2?[s2]:[]),go:'Voir',vo:pl?'macro':'heure',
    lab:'Tes heures : '+(fen||'—')+', '+s1+(s2?'. '+(pl?pl.nom+' à '+pl.hm+' : '+eqAnnCourt(pl):s2):'')+'. Voir sa fiche.'});
  var vide=!eqActifs().length?'<div class="eq-rp vide"><b>Aucun compte actif</b><small>Ta taille et ton entrée se calculent compte par compte.</small></div>':'';
  var att=S&&S.avecForme&&S.forme==null&&!fin?'<p class="eq-rps-att">'+eqIco('coeur')+'Avant ta forme : ton plan peut encore se réduire.</p>':'';
  return '<div class="eq-rps'+(fin?' fin':'')+'" style="--n:'+(T.length+(vide?1:0))+'" role="group" aria-label="Ton plan, en '+(T.length+(vide?1:0))+' réponses">'+att+T.map(function(x){
      var br=x.br?'<span class="eq-rp-br" aria-hidden="true">'+[1,2,3,4].map(function(t){return '<i class="'+(x.br[t]?'on':'')+'">T'+t+'</i>'}).join('')+'</span>':'';
      var clic=x.vo?(fin?'EQ.scTab=0;eqMode(\'tab\');':'')+'eqVoir(\''+x.vo+'\')':aller(x.k);
      return '<button type="button" class="eq-rp" data-k="'+x.k+'" data-f="'+(fin?'rpf-':'rp-')+x.k+'" onclick="'+clic+'" aria-label="'+eqE(x.lab)+'">'
        // (« T2 → T4 », « 65 → 75 pts » ne se coupent jamais autour de la flèche : au téléphone, « Attends » passe seul à la ligne)
        +'<span class="eq-rp-t">'+eqIco(x.i)+eqE(x.t)+'</span><b class="eq-rp-v">'+eqE(x.v).replace(/ → /g,'&nbsp;→&nbsp;')+'</b>'+br
        +x.s.map(function(t,j){return '<small class="eq-rp-s'+(j?' an':'')+'">'+eqE(t)+'</small>'}).join('')
        +'<span class="eq-rp-go" aria-hidden="true">'+eqIco(x.vo?'fleche':'crayon')+x.go+'</span></button>'}).join('')+vide+'</div>';
}
// Un clic sur une réponse : « Ton plan, compte par compte » vient sous la barre, le focus sur la case de la première ligne ; la
// colonne s'éclaire un instant (pas en mouvement réduit). La pastille du feu reste allumée dans le sommaire. Au doigt, le focus
// va au premier − / + plutôt qu'au champ : le clavier du téléphone ne s'ouvre pas, le geste attendu est − / +.
function eqDoigt(){return !!(window.matchMedia&&matchMedia('(pointer:coarse)').matches)}
function eqPlanVoir(col){
  var s=document.getElementById('eq-cj-s');if(!s)return;
  try{s.scrollIntoView({block:'start',behavior:eqCalme()?'auto':'smooth'})}catch(_){s.scrollIntoView(true)}
  var c=s.querySelector('.eq-pl-r:not(.tous) [data-col="'+col+'"]'),b=c&&((!eqDoigt()&&c.querySelector('input'))||c.querySelector('button:not([disabled])'));
  if(b)try{b.focus({preventScroll:true})}catch(_){}
  EQ.navOn=EQ.navLock='eq-cj-s';eqNavMaj();
  if(!eqCalme()){var k='eq-pl-flash-'+col;s.classList.add(k);clearTimeout(EQ.tFlashPl);EQ.tFlashPl=setTimeout(function(){var x=document.getElementById('eq-cj-s');if(x)x.classList.remove(k)},1200)}
}
// Depuis le bout du chemin : le tableau revient (en haut), puis la colonne voulue.
function eqPlanDepuisFin(col){EQ.scTab=0;eqMode('tab');setTimeout(function(){eqPlanVoir(col)},30)}
/* La question de ta forme, en trois piles (en forme, pas au top, pas en état) : dans le haut tant qu'elle n'est pas dite, dans
   sa fiche et en tête du chemin (o = 'ch' : de grandes cartes, les touches 1 2 3). */
function eqFormeChoixHTML(o){
  var e=eqEtat('forme'),ch=o==='ch',fx=ch||o==='et',pre='fq'+(o?'-'+o:'');
  return '<div class="eq-fq'+(o?' '+o:'')+'" role="radiogroup" aria-labelledby="'+pre+'-t">'
    +'<p class="eq-fq-t" id="'+pre+'-t">Comment tu te sens aujourd’hui ?</p>'
    +[2,1,0].map(function(j,i){var on=e.niv===j;
      return '<button type="button" role="radio" aria-checked="'+on+'" class="eq-fq-b n'+j+(on?' on':'')+'" data-f="'+pre+'-'+j+'" onclick="eqNivChoisir(\'forme\','+j+')">'
        +eqBattHTML(j,ch?34:26)+'<span class="eq-fq-c"><b>'+eqE(EQ_FORME_P.opts[j])+'</b><small>'+eqE(EQ_FORME_DIT[j][0])+'</small>'
        +(fx?'<em class="e-'+EQ_EC[j]+'">'+(j===2?'Le feu ne change pas':j===1?'Le feu ne dépasse pas Prudence':'Stop : on ne trade pas')+'</em>':'')+'</span>'
        +(ch?'<kbd>'+(i+1)+'</kbd>':'')+'<i class="eq-fq-ok" aria-hidden="true">'+eqIco('ok')+'</i></button>'}).join('')+'</div>';
}
// « Comment c'est noté » : les trois feux et leurs seuils, le décompte et la règle, repliés sous un seul bouton (#eq-regle).
function eqRegleHTML(S){
  var f=EQ.f,St=eqStrat(),notes=eqNotes(f);
  var sv=S.v1?['moins de 12','12 à 17','18 et plus']:['moins de '+St.feuStop,St.feuStop+' à '+(St.feuVert-1),St.feuVert+' et plus'];
  var lampe=function(c,n,s){return '<div class="eq-lampe '+c+(S.feu===c?' on':'')+'"><i></i><span><b>'+n+'</b><small>'+s+'</small></span></div>'};
  var mot={12:'douze',10:'dix',9:'neuf',8:'huit',7:'sept',6:'six',5:'cinq',4:'quatre',3:'trois'}[S.nNotes]||String(S.nNotes),aForme=S.avecForme;
  // Ce qui ne se note pas, selon la stratégie de la fiche : ses règles d'entrée, la branche (si elle entre par séquences), ses indications.
  var stR=typeof eqStFiche==='function'?eqStFiche(f):null,orig=!stR||stR.id==='minotor',lockN=EQ_LOCK.map(function(x){return eqMin1(eqP(x).name)});
  var hors=orig?'Dynamique et matelas ne se notent pas : sans eux, pas d’entrée. La branche non plus : c’est un conseil, compte par compte — la branche à attendre aujourd’hui. '
      +(notes.indexOf('carnet')>=0?'':'Ni la tendance au carnet : une indication sur le marché, rien de plus. ')
    :(lockN.length?'Tes règles d’entrée ('+eqEt(lockN)+') ne se notent pas : sans elles, pas d’entrée. ':'')
      +(stR.conseil.indexOf('branche')>=0?'La branche non plus : c’est un conseil, compte par compte — la branche à attendre aujourd’hui. ':'')
      +(stR.indic.length?eqMaj1(eqEt(stR.indic.map(function(id){return eqMin1(eqP(id).name)})))+(stR.indic.length>1?' : des indications':' : une indication')+' sur le marché, hors de la note. ':'');
  var regle=S.v1?'Une lecture de tes réponses, jamais une prédiction : chaque paramètre vaut 0, 1 ou 2, sur 24.'
    :S.nNotes===10?'Une lecture des données et de tes réponses, jamais une prédiction : dix paramètres notés 0, 1 ou 2, sur 20 (la branche était notée alors). Dynamique et matelas ne se notent pas : sans eux, pas d’entrée. '
      +eqPlur(St.feuRV,'paramètre')+' au rouge empêchent le feu vert, '+St.feuRS+' font le stop.'
    :'Une lecture des données et de tes réponses, jamais une prédiction : '+mot+' paramètres notés 0, 1 ou 2, ramenés sur 20 (le feu se décide sur la valeur exacte : '+(S.s20!=null&&S.complet?eqNum(S.s20,1)+' ici, ':'')+'vert dès '+St.feuVert+', stop sous '+St.feuStop+'). '
      +(aForme?'Ta forme ne compte pas de points, elle passe avant le feu : en forme, il ne change pas ; pas au top, il ne dépasse pas la prudence ; pas en état, c’est le stop. ':'')
      +(orig?'':'Ta stratégie : '+stR.nom+'. ')+hors
      +eqPlur(St.feuRV,'paramètre')+' au rouge empêchent le feu vert, '+St.feuRS+' font le stop.';
  return '<div class="eq-regle" id="eq-regle"'+(EQ.regleOuv?'':' hidden')+'>'
      +'<div class="eq-feux" role="group" aria-label="Le feu, d’après ton score">'+lampe('stop','Stop',sv[0])+lampe('prudence','Prudence',sv[1])+lampe('vert','Feu vert',sv[2])+'</div>'
      +'<p class="eq-cpt"><span class="r">'+S.rouges+' au rouge</span><span class="a">'+S.ambres+' en ambre</span><span class="v">'+S.verts+' au vert</span>'
        +(S.autos?'<span class="au">'+eqIco('auto')+eqPlur(S.autos,'automatique')+'</span>':'')+'</p>'
      +'<p class="eq-regle-t">'+eqE(regle)+'</p></div>';
}
// Où va le plan quand tu le valides : « Il ira sur tes 6 comptes » (tous tes comptes réels), « Il ira sur 3 comptes », aucun compte
// visé ; et « Choisir mes comptes » (eqRepVoir : « Ton plan, compte par compte » déplie le choix des comptes).
function eqHdTexteHTML(){
  var v=eqVises(),n=v.length,act=eqActifs().length,R=eqReelsActifs(),tous=n>1&&n===R.length&&R.every(function(x){return v.indexOf(x)>=0});
  if(!act)return '<p class="eq-hd-t">'+eqE('Il reste gardé pour la journée.')+'</p>';
  var t=n?'Il ira sur '+(tous?'tes '+n+' comptes':n>1?n+' comptes':'ton compte')+' et dans ta Discipline.':'Aucun compte visé : il reste gardé pour la journée.';
  return '<p class="eq-hd-t"><span>'+eqE(t)+'</span><button type="button" class="eq-lien" data-f="h-rep" onclick="eqRepVoir()">'+eqIco('lien')+'Choisir mes comptes</button></p>';
}
/* ══════════ La refonte du 7 novembre 2026 : trois étapes ══════════
   Demande de l'utilisateur : « c'est compliquée à utiliser et peu pratique et surtout pas compréhensible pour tout le monde…
   il faut qu'un débutant puisse comprendre et l'utiliser facilement et un expérimenté également… simple et efficace mais
   complet » (pas le design). La page suit le geste du trader, dans l'ordre : 1 Ta forme (seul toi peux la dire), 2 Ton feu
   (le verdict, ce qu'il veut dire, ce qui joue aujourd'hui), 3 Ton plan (ses réponses, compte par compte, et « Valider mon
   plan » au bout) ; puis le détail (« Pourquoi ce feu »), l'avis et l'historique. Chaque étape a son numéro, qui passe à ✓
   quand elle est faite. */
function eqEtNums(){var a=eqAvecForme(EQ.f);return {forme:a?1:0,feu:a?2:1,plan:a?3:2}}
function eqEtHHTML(n,hid,titre,dit,fait,em,extra){
  return '<header class="eq-et-h"><span class="eq-et-n'+(fait?' fait':'')+'" aria-hidden="true">'+(fait?eqIco('ok'):n)+'</span>'
    +'<div class="eq-et-ht"><h2 id="'+hid+'" data-f="h-'+hid+'" tabindex="-1"><span class="eq-sr">Étape '+n+(fait?', faite':'')+' : </span>'+eqE(titre)+(em?' <em>'+em+'</em>':'')+'</h2>'
    +(dit?'<p>'+eqE(dit)+'</p>':'')+'</div>'+(extra||'')+'</header>';
}
// Étape 1 : ta forme, en trois piles ; ce que chacune fait au feu, dessous.
function eqEtape1HTML(){
  if(!eqAvecForme(EQ.f))return '';
  var e=eqEtat('forme'),fait=e.niv!=null;
  return '<section class="eq-et eq-e1'+(fait?' fait':'')+'" id="eq-e1" data-nav="eq-e1" aria-labelledby="eq-et1-h">'
    +eqEtHHTML(1,'eq-et1-h','Ta forme','Comment tu te sens aujourd’hui ? Seul toi peux le dire, et elle passe avant tout le reste.',fait)
    +eqFormeChoixHTML('et')+'</section>';
}
// Étape 2 : ton feu — les trois lampes, son nom, ce qu'il veut dire en une phrase, le score quand il est allumé ; puis ce qui
// joue aujourd'hui (contre toi, à surveiller, pour toi : un clic ouvre la fiche du point).
function eqHautHTML(){
  var S=eqScore(),f=EQ.f,F=S.feu?EQ_FEUX[S.feu]:null,k=EQ.k,auj=eqAuj(),N=eqEtNums();
  var sansForme=S.avecForme&&S.forme==null,autres=S.manque.filter(function(id){return id!=='forme'}).length;
  var sur=(k===auj?'':k===eqDecale(auj,1)?'Pour demain':'Pour le '+eqDate(k,{weekday:'long',day:'numeric',month:'long'}))+(S.v1?(k===auj?'':' · ')+'écrit avant la refonte (sur 24)':'');
  var titre=F?F.nom:autres?'Encore '+eqPlur(autres,'point')+' à lire':'Pas encore allumé';
  var taille=F?F.taille:autres?'Le feu s’allume quand tous les points notés sont lus.':'Il s’allume dès que tu as dit ta forme'+(N.forme?' (étape '+N.forme+')':'')+'.';
  var dit=F?F.phrase+(S.parForme?' Ta forme le limite aujourd’hui.':'')
    :S.autos?eqPlur(S.autos,'point')+' déjà lu'+(S.autos>1?'s':'')+' pour toi par Minotor.':'';
  var pas=autres?'<button type="button" class="eq-pas-go" data-f="h-chemin" onclick="eqMode(\'pas\')">'+eqIco('chemin')+'<span>Les régler point par point</span></button>':'';
  return '<section class="eq-haut eq-et eq-e2 '+(S.feu||'neutre')+(F?' fait':'')+'" id="eq-haut-s" data-nav="eq-haut-s" aria-labelledby="eq-et2-h">'
    +eqEtHHTML(N.feu,'eq-et2-h','Ton feu','Minotor a lu le marché, l’agenda et tes comptes : voici ce qu’il en tire.',!!F)
    +'<div class="eq-hv">'+eqFeu3HTML(S.feu)
      +'<div class="eq-hv-t">'+(sur?'<p class="eq-sur">'+eqE(sur)+'</p>':'')
        +'<p class="eq-titre" data-f="h-haut" tabindex="-1">'+eqE(titre)+'</p>'
        +'<p class="eq-taille2">'+eqE(taille)+'</p>'
        +(dit?'<p class="eq-dit">'+eqE(dit)+'</p>':'')
        +(S.parForme?'<p class="eq-retenu forme">'+eqIco('coeur')+'<span>Ta forme ('+eqE(EQ_FORME_P.opts[S.forme].toLowerCase())+') '+(S.forme===0?'met la journée au stop : aucune entrée.':'limite le feu à la prudence : demi-taille au plus.')+'</span></p>'
          :S.retenu?'<p class="eq-retenu">'+eqIco('alerte')+'<span>La journée seule (sans ton clip'+(S.nNotes===10?' ni ta branche':'')+') est '+(S.feu==='stop'?'au stop':'en prudence')+' : le feu ne peut pas être plus clément, même avec une petite taille.</span></p>':'')
        +pas
      +'</div>'+(S.complet&&F?'<div class="eq-hd">'+eqScoreAnneauHTML(S,96)+'</div>':'')+'</div>'
    +eqJoueHTML()
  +'</section>';
}
// Ce qui joue aujourd'hui : les points notés, rangés par ce qu'ils font (dans l'ordre de la page au sein de chaque groupe) —
// contre toi et à surveiller avec leur valeur, pour toi en pastilles. Un clic ouvre la fiche du point.
function eqJoueHTML(){
  var f=EQ.f,notes=eqNotes(f),G={r:[],a:[],v:[]};
  eqVoOrdre().filter(function(id){return notes.indexOf(id)>=0}).forEach(function(id){var e=eqEtat(id);if(e.niv!=null)G[EQ_EC[e.niv]].push(id)});
  if(!G.r.length&&!G.a.length&&!G.v.length)return '';
  var DIT={r:'contre toi',a:'à surveiller',v:'pour toi'};
  var chip=function(id,c){var e=eqEtat(id),p=eqP(id),A=e.auto,court=c==='v',val=p.opts[e.niv];
    if(id==='clipsize'&&A&&A.cle&&A.cle.v&&!e.ancien)val=A.cle.v;
    var det=court?'':eqVoDet(id,e);if(det&&eqNorm(det)===eqNorm(val))det='';
    return '<button type="button" class="eq-jq-c e-'+c+(court?' court':'')+'" data-id="'+id+'" data-f="jq-'+id+'" onclick="eqVoir(this.dataset.id)" aria-haspopup="dialog"'
      +' aria-label="'+eqE(p.name+' : '+val+(det?' ('+det+')':'')+' — '+DIT[c]+'. Ouvrir sa fiche')+'"'+(court?' data-tip="'+eqE(val)+'"':'')+'>'
      +'<span class="eq-jq-e" aria-hidden="true">'+(c==='v'?eqIco('ok'):c==='a'?'<b>!</b>':eqIco('x'))+'</span>'
      +'<span class="eq-jq-n"><b>'+eqE(p.name)+'</b>'+(court?'':'<small>'+eqE(val+(det?' · '+det:''))+'</small>')+'</span></button>'};
  var grp=function(c,t){return G[c].length?'<div class="eq-jq-g e-'+c+'"><p class="eq-jq-gt"><i aria-hidden="true"></i>'+t+'</p><div class="eq-jq-l">'+G[c].map(function(id){return chip(id,c)}).join('')+'</div></div>':''};
  return '<div class="eq-jq" role="group" aria-labelledby="eq-jq-t"><p class="eq-jq-t" id="eq-jq-t">Ce qui joue aujourd’hui</p><div class="eq-jq-gs">'
    +grp('r','Contre toi')+grp('a','À surveiller')+grp('v','Pour toi')+'</div></div>';
}
// Le bas de l'étape « Ton plan » : « Valider mon plan » (l'or), où il ira, et « Repartir de zéro » ; validé, son état.
function eqFinHTML(){
  var f=EQ.f;
  return '<footer class="eq-fin" id="eq-fin">'
    +(f.posee?eqPoseeHTML():'<button type="button" class="eq-go" data-f="go" onclick="eqPoser()">'+eqIco('ok')+'<span>Valider mon plan</span></button>'+eqHdTexteHTML())
    +'<button type="button" class="eq-refaire" data-f="refaire" onclick="eqRefaire()" data-tip="Efface tes réglages du jour et reprend point par point">'+eqIco('refaire')+'<span>Repartir de zéro</span></button></footer>';
}
/* ── « Comment ça marche » : en tête de page, ouvert de lui-même une fois (eqProfil.aide) et à la demande (la barre du haut) —
   les trois étapes, les trois feux et ce qu'ils veulent dire, puis les mots à connaître, ceux de ta stratégie seulement. ── */
function eqMotsListe(){
  var M=(EQ.ctx&&EQ.ctx.mk)||eqMk(),ordre=eqVoOrdre(),L=[];
  var a=function(t,d){L.push([t,d])};
  a('Le feu','Le résumé de ta journée : vert, prudence ou stop. Chaque point lu vaut 0, 1 ou 2 ; leur total, ramené sur 20, l’allume. Ta forme passe avant.');
  a('Micro, mini','Le contrat que tu trades. En '+M.id+', un mini vaut '+eqCtVaut(M,'mini')+', un micro '+eqCtVaut(M,'micro')+'. Ta taille = combien de contrats par trade.');
  if(EQ.auto.branche){var lk=EQ_LOCK.map(function(id){var p=eqP(id);return p?eqMin1(p.name):''}).filter(Boolean);
    a('Séquence, T1 → T4','Une séquence : un mouvement d’au moins ton amplitude'+(lk.length?', puis '+eqEt(lk):'')+'. « Attends T2 » : tu entres après la 2e séquence. Plus tard, plus sûr.')}
  if(ordre.indexOf('amplitude')>=0)a('Amplitude','La taille du mouvement à attendre avant d’entrer, en '+(M.u==='ticks'?'ticks':'points')+'. Minotor la lit sur les dernières séances.');
  EQ_LOCK.forEach(function(id){var p=eqP(id),T=EQ_LOCK_TXT[id];if(!p)return;a(p.name,T?T.dit+' '+T.regle:(String(p.hint||'').trim()+' Sans elle, pas d’entrée.').trim())});
  if(ordre.indexOf('retracement')>=0)a('Retracement','De combien le marché revient sur ses pas après un mouvement : « en rotation », il revient souvent ; « directionnel », il file sans revenir.');
  if(ordre.indexOf('volatilite')>=0)a('Volatilité','L’agitation du marché, lue sur l’indice de la peur'+(M.vol&&M.vol[0]?' ('+M.vol[0]+')':'')+' et l’ATR : ni trop calme, ni trop nerveux.');
  if(ordre.indexOf('heure')>=0)a('Prime time','Tes meilleures heures, lues dans tes séances passées.');
  if(ordre.indexOf('macro')>=0)a('Annonce forte, à plat','Un chiffre qui fait bouger le marché (CPI, emploi, Fed…). « À plat » : aucune position ouverte autour de son heure.');
  return L;
}
function eqGuideHTML(){
  if(!EQ.guide)return '';
  var N=eqEtNums(),et=[],Lm=eqMotsListe(),mo=EQ.motsOuv==null?!eqMob():!!EQ.motsOuv;
  if(N.forme)et.push(['Dis ta forme','En forme, pas au top ou pas en état : seul toi le sais, et elle passe avant tout.']);
  et.push(['Lis ton feu','']);
  et.push(['Valide ton plan','Ta taille, quand entrer et tes heures, compte par compte : Minotor les prépare, tu ajustes si tu veux. Validé, il part dans tes comptes et ta Discipline.']);
  var feux='<span class="eq-gd-feux"><span><i class="v"></i><b>Vert</b> ta taille normale</span><span><i class="a"></i><b>Prudence</b> demi-taille, tes setups les plus clairs</span><span><i class="r"></i><b>Stop</b> tu ne trades pas</span></span>';
  return '<section class="eq-guide" id="eq-guide" aria-labelledby="eq-gd-h">'
    +'<header class="eq-gd-h"><span class="eq-fv-i" aria-hidden="true">'+eqIco('info')+'</span><div><h2 id="eq-gd-h" data-f="h-guide" tabindex="-1">Comment ça marche</h2>'
      +'<p>Chaque jour avant de trader, Minotor lit le marché, l’agenda et tes comptes, et te prépare un plan. Toi, tu fais trois choses.</p></div>'
      +'<button type="button" class="eq-rond eq-gd-x" data-f="guide-x" onclick="eqGuideFin()" aria-label="Fermer l’explication" data-tip="Fermer">'+eqIco('x')+'</button></header>'
    +'<ol class="eq-gd-et">'+et.map(function(x,i){return '<li><span class="eq-et-n" aria-hidden="true">'+(i+1)+'</span><div><b>'+eqE(x[0])+'</b>'+(x[1]?'<small>'+eqE(x[1])+'</small>':feux)+'</div></li>'}).join('')+'</ol>'
    // Les mots à connaître : ouverts sur ordinateur, repliés au téléphone (la page reste courte), un clic les déplie.
    +'<h3 class="eq-gd-st"><button type="button" data-f="guide-mots" aria-expanded="'+mo+'" aria-controls="eq-gd-mots" onclick="eqMotsBascule()">Les mots à connaître <small>'+Lm.length+'</small>'+eqIco('chevron')+'</button></h3>'
    +'<dl class="eq-gd-mots" id="eq-gd-mots"'+(mo?'':' hidden')+'>'+(mo?Lm.map(function(m){return '<div><dt>'+eqE(m[0])+'</dt><dd>'+eqE(m[1])+'</dd></div>'}).join(''):'')+'</dl>'
    +'<div class="eq-gd-a"><button type="button" class="eq-pas-go" data-f="guide-ch" onclick="eqGuideFin(true)">'+eqIco('chemin')+'<span>Me guider point par point</span></button>'
      +'<button type="button" class="eq-pil" data-f="guide-ok" onclick="eqGuideFin()">'+eqIco('ok')+'Compris</button></div>'
  +'</section>';
}
function eqMotsBascule(){var mo=EQ.motsOuv==null?!eqMob():!!EQ.motsOuv;EQ.motsOuv=!mo;eqRendre()}
function eqGuideBascule(){
  EQ.guide=!EQ.guide;
  if(EQ.guide&&(EQ.mode==='pas'||EQ.voir)){EQ.mode='tab';EQ.voir=null;EQ.voirRetour=null;EQ.chRev=false;EQ.scTab=0}
  eqRendre();
  var el=document.getElementById('eq');
  if(EQ.guide&&el){try{el.scrollTo({top:0,behavior:'auto'})}catch(_){el.scrollTop=0}var h=document.getElementById('eq-gd-h');if(h)try{h.focus({preventScroll:true})}catch(_){}}
}
// « Compris » (ou ×) : l'explication ne revient plus d'elle-même ; « Me guider point par point » ouvre le pas à pas.
function eqGuideFin(chemin){
  EQ.guide=false;
  var d=eqData(),P=eqProfil(d);if(P&&!P.aide){P.aide=Date.now();d.eqProfil=P;saveUserData(d)}
  if(chemin){eqMode('pas');return}
  eqRendre();
  var h=document.querySelector('#eq .eq-et-h h2');if(h)try{h.focus({preventScroll:true})}catch(_){}
}
/* « Pourquoi ce feu » : la bande au-dessus des voyants — la stratégie de la fiche, « Comment c'est noté » (les trois feux, le
   décompte, la règle), « Régler pas à pas » tant que des paramètres attendent, les sources. Les voyants eux-mêmes ne changent pas. */
function eqVosBarreHTML(){
  var S=eqScore(),rOuv=!!EQ.regleOuv,b=function(c,ic,t){return '<span class="'+c+'"><i aria-hidden="true">'+ic+'</i>'+t+'</span>'};
  return '<div class="eq-vos-bar" id="eq-vos-bar"><div class="eq-vos-t"><h2 id="eq-vos-h" data-f="h-vos" tabindex="-1">Pourquoi ce feu</h2><span>Les points que Minotor a lus. Un clic ouvre la fiche d’un point.</span>'
      +'<p class="eq-vos-leg">'+b('v',eqIco('ok'),'pour toi')+b('a','<b>!</b>','à surveiller')+b('r',eqIco('x'),'contre toi')+b('h','<b>i</b>','hors de la note')+'</p></div>'
    +'<div class="eq-vos-a">'+(typeof eqStPastilleHTML==='function'&&!S.v1?eqStPastilleHTML():'')
      +'<button type="button" class="eq-info" data-f="h-info" aria-expanded="'+rOuv+'" aria-controls="eq-regle" onclick="eqRegleBascule()">'+eqIco('info')+'<span>Comment c’est noté</span>'+eqIco('chevron')+'</button>'
      +'<button type="button" class="eq-pas-go" data-f="vos-chemin" onclick="eqMode(\'pas\')">'+eqIco('chemin')+'<span>Me guider point par point</span></button></div>'
    +eqSourcesHTML()+eqRegleHTML(S)+'</div>';
}
function eqVosHTML(){return '<section class="eq-vos-s" id="eq-vos-s" data-nav="eq-vos-s" aria-labelledby="eq-vos-h">'+eqVosBarreHTML()+eqVoyantsHTML()+'</section>'}
function eqReportHTML(){
  var f=EQ.f,d=getUserData()||{},A=d.accounts||{},act=eqActifs(),v2=!eqAncienne(f);
  var tete='<div class="eq-rep-h"><b>'+eqIco('lien')+'Reporter sur</b><em>'+(f.accs.length?eqPlur(f.accs.length,'compte visé','comptes visés'):'aucun compte')+'</em></div>';
  if(!act.length)return '<div class="eq-rep">'+tete+'<p class="eq-rien">Aucun compte actif : ton plan reste gardé pour la journée.</p></div>';
  var pris=function(n){return f.accs.indexOf(n)>=0};
  // Les comptes démo forment leur section, « Démo », après les autres, avec leurs groupes linkés (jamais mêlés à un groupe réel) ;
  // hors de leur section (la liste repliée), un compte ou un groupe démo porte la pastille « Démo ».
  var G=eqLkGroupes(act),Gr=G.filter(function(g){return !g.demo}),Gd=G.filter(function(g){return g.demo});
  var par={};act.forEach(function(n){var ph=eqSect(A[n]);(par[ph]=par[ph]||[]).push(n)});
  var chipP=function(n,pil){var on=pris(n),F=on&&v2?eqFeuCompte(n):null;return '<button type="button" class="eq-chip'+(on?' on':'')+'" aria-pressed="'+on+'" data-n="'+eqE(n)+'" data-f="ch-'+eqE(n)+'" onclick="eqCompte(this.dataset.n)"'+(F?' data-tip="'+eqE('Son feu : '+EQ_FEUX[F].nom)+'"':'')+'>'
    +(fLogo(A[n].propFirm||'','sm')||'<i class="eq-chip-i">'+eqE(String(eqNomCompte(n)).slice(0,2))+'</i>')+'<span>'+eqE(eqNomCompte(n))+'</span>'+(F?'<i class="eq-chip-f '+F+'"></i>':'')+(pil&&eqDemoK(n)?eqDemoPil():'')+'</button>'};
  var chip=function(n){return chipP(n,true)},chipD=function(n){return chipP(n,false)};
  var gchip=function(g,pil){var tous=g.m.every(pris);
      return '<button type="button" class="eq-chip grp'+(tous?' on':'')+'" aria-pressed="'+tous+'" data-g="'+eqE(g.id)+'" onclick="eqGroupe(this.dataset.g)">'+eqIco('lien')+'<span>'+eqE(g.nom)+'</span><small>'+g.m.length+'</small>'+(pil&&g.demo?eqDemoPil():'')+'</button>'};
  // Au-delà de huit comptes actifs : les comptes visés seulement, la liste complète sur demande.
  var long=act.length>8,ouvert=!long||!!EQ.repOuvert,vises=f.accs.filter(function(n){return act.indexOf(n)>=0});
  if(vises.length>1&&typeof dmopReelsDabord==='function')vises=dmopReelsDabord(vises,null,d);
  var groupes=(ouvert?Gr:Gr.concat(Gd)).length?'<div class="eq-chips">'+(ouvert?Gr:Gr.concat(Gd)).map(function(g){return gchip(g,true)}).join('')+'</div>':'';
  var liste=['challenge','funded','live','demo'].filter(function(p){return par[p]}).map(function(p){
    var tous=par[p].every(pris);
    return '<div class="eq-rep-ph'+(p==='demo'?' demo':'')+'"><div class="eq-rep-pt">'+(p==='demo'?eqDemoPil():'<span class="eq-ph '+p+'">'+({challenge:'Challenges',funded:'Financés',live:'Live'}[p])+'</span>')
      +(par[p].length>1?'<button type="button" class="eq-lien" onclick="eqPhaseTout(\''+p+'\')">'+(tous?'Aucun':'Tous')+'</button>':'')+'</div>'
      +'<div class="eq-chips">'+(p==='demo'?Gd.map(function(g){return gchip(g,false)}).join(''):'')+par[p].map(p==='demo'?chipD:chip).join('')+'</div></div>'}).join('');
  // (Le libellé tient dans la colonne des anneaux : « Choisir mes comptes », le nombre de comptes actifs dans la bulle.)
  var bascule=long?'<button type="button" class="eq-rep-plus'+(ouvert?' on':'')+'" aria-expanded="'+ouvert+'" onclick="eqRepBascule()"'
    +(ouvert||vises.length?'':' data-tip="'+eqE(eqPlur(act.length,'compte actif','comptes actifs'))+'"')+'>'+eqIco(ouvert?'moins':'plus')
    +(ouvert?'Replier la liste':vises.length?'Changer de comptes':'Choisir mes comptes')+'</button>':'';
  return '<div class="eq-rep'+(long?' long':'')+(ouvert?' ouvert':'')+'">'+tete
    +(ouvert?groupes+liste:(vises.length?'<div class="eq-chips">'+vises.map(chip).join('')+'</div>':'')+groupes)
    +bascule+'</div>';
}
function eqRepBascule(){EQ.repOuvert=!EQ.repOuvert;eqRendre()}
function eqRegleBascule(){EQ.regleOuv=!EQ.regleOuv;eqRendre()}
// L'avis du jour : la carte du verdict, en colonnes à filets ; « Modifier » ouvre le texte (une ligne par point).
/* ── L'avis du jour, en images (remarque de l'utilisateur, 16 octobre 2026 : « ça n'a rien changé, je t'avais demandé de rendre
   ça plus visuel ») : le verdict (le feu en trois lampes, le score, ta taille en crans) ; ta lecture du jour (les paramètres
   notés en traits à la couleur de leur état, puis ce qui est contre toi et à surveiller en lignes, ce qui est pour toi en
   pastilles ; un clic ouvre la fiche) ; tes comptes (pour chacun, sa taille en carrés, la branche à attendre sur T1 → T4, son
   seuil d'amplitude, sa fenêtre sur la journée) ; ta journée (de 8 h à 22 h : tes heures, ton prime time, les annonces et ce que
   tu fais autour, maintenant), puis les alertes et le rappel. Le texte proposé reste celui qu'enregistre la fiche (« Modifier »
   le réécrit) ; un avis écrit par le trader s'affiche en tête, tel quel. ── */
function eqAvisHTML(){
  var f=EQ.f,S=eqScore(),auto=eqAvisAuto(f),avP=eqAvisPropose(),txt=auto?(avP||f.eq.avis||''):(f.eq.avis||'');
  var tag=!auto?(avP?'<button type="button" class="eq-lien" onclick="eqAvisReprendre()">'+eqIco('retablir')+'Reprendre la proposition</button>':'')
    :(avP?'<em class="eq-tag">'+eqIco('auto')+'Proposé d’après tes paramètres</em>':'');
  var corps=EQ.avisEd?'<textarea id="eq-avis" data-f="avis" rows="10" maxlength="3000" placeholder="Ta synthèse : ce que tu retiens, et ce que tu fais aujourd’hui. Une ligne par point." oninput="eqAvis(this.value)">'+eqE(txt)+'</textarea>'
    :'<div class="eq-av-z" id="eq-avis-z">'+eqAvisZoneHTML(S,auto,txt)+'</div>';
  return '<section class="eq-avis2 '+(S.feu||'neutre')+(EQ.avisEd?' ed':'')+'" id="eq-avis-s" data-nav="eq-avis-s" aria-label="L’avis du jour">'
    +'<header class="eq-av-h"><b data-f="h-avis" tabindex="-1">'+eqIco('plume')+'L’avis du jour</b><div class="eq-av-act">'+tag
      +(EQ.avisEd?'<button type="button" class="eq-pil" onclick="eqAvisEdition(false)">'+eqIco('ok')+'Terminé</button>'
        :'<button type="button" class="eq-pil" onclick="eqAvisEdition(true)">'+eqIco('plume')+(txt?'Modifier':'Écrire mon avis')+'</button>')+'</div></header>'
    +corps+'</section>';
}
// Le contenu de l'avis, en images : ce qui manque tant que tout n'est pas réglé ; ton avis écrit en tête ; le verdict, puis
// ta lecture, tes comptes et ta journée.
function eqAvisZoneHTML(S,auto,txt){
  return !S.complet&&auto?eqAvvAttenteHTML(S):(auto?'':eqAvvMotHTML(txt))+(S.complet?eqAvvVerdictHTML(S)+eqDecisionHTML({k:'-av'})+'<div class="eq-avv-g">'+eqAvvLectureHTML()+eqAvvComptesHTML()+eqAvvJourneeHTML(S)+'</div>':'');
}
function eqHmMin(t){var m=/^(\d\d?):(\d\d)/.exec(String(t||''));return m?+m[1]*60+ +m[2]:null}
// Pas encore d'avis : ce qui manque, en tuiles (un clic ouvre la fiche), et combien sont réglés.
function eqAvvAttenteHTML(S){
  var M=S.manque||[];
  return '<div class="eq-avv-att"><p>L’avis arrive quand '+(S.avecForme&&M.indexOf('forme')>=0?'ta forme et ':'')+'les paramètres notés sont réglés.</p>'
    +'<div class="eq-avv-pg">'+eqPisteHTML(S.n?S.nb/S.n:0,'x',[],S.nb+' / '+S.n+' réglés')+'</div>'
    +(M.length?'<div class="eq-avv-chs">'+M.map(function(id){var e=eqEtat(id),F=eqFam(id),Mt=EQ_META[id]||{};
      return '<button type="button" class="eq-avv-ch" data-id="'+id+'" onclick="eqVoir(this.dataset.id)"><span class="eq-avv-i" style="--eq-c:'+F.c+'">'+(id==='forme'?eqBattHTML(e.niv,16):eqIco(Mt.i||'cible'))+'</span>'+eqE(eqP(id).name)+'<em>à régler</em></button>'}).join('')+'</div>':'')+'</div>';
}
// L'avis écrit par le trader, tel quel, en tête.
function eqAvvMotHTML(txt){
  var L=String(txt||'').split(/\n/).map(function(l){return l.trim()}).filter(Boolean);
  return L.length?'<div class="eq-avv-mot"><h3>'+eqIco('plume')+'Ton avis</h3>'+L.map(function(l){return '<p>'+eqE(l.replace(/^·\s*/,''))+'</p>'}).join('')+'</div>':'';
}
// Le verdict : le feu en trois lampes, son nom et le score ; ta taille en quatre crans (taille normale : les quatre, demi-taille :
// deux, on ne trade pas : aucun) ; un jour de stop, la phrase qui le dit.
function eqAvvVerdictHTML(S){
  var F=S.feu?EQ_FEUX[S.feu]:null,n=S.feu==='vert'?4:S.feu==='prudence'?2:0;
  var cr='<span class="eq-avv-cr '+(S.feu||'')+'" aria-hidden="true">'+[0,1,2,3].map(function(i){return '<i'+(i<n?' class="on"':'')+'></i>'}).join('')+'</span>';
  return '<div class="eq-avv-v '+(S.feu||'')+'">'+eqFeu3HTML(S.feu,'ligne')
    +'<div class="eq-avv-vt"><p class="eq-av-tete '+(S.feu||'')+'">'+eqE(F?F.nom:'—')+' <span>'+S.aff+'/'+S.affMax+'</span></p>'
      +(S.parForme?'<small>'+eqIco('coeur')+'Ta forme le limite aujourd’hui</small>':'')+'</div>'
    +'<div class="eq-avv-ta" role="img" aria-label="'+eqE('Ta taille : '+(F?F.taille:'à venir'))+'"><small>Ta taille</small>'+cr+'<b>'+eqE(F?F.taille:'')+'</b></div>'
    +(S.feu==='stop'?'<p class="eq-avv-stop">'+eqIco('x')+'Aujourd’hui, je ne trade pas.</p>':'')+'</div>';
}
// Ta lecture du jour : les paramètres notés, en traits (dans l'ordre de la page), puis regroupés par état.
function eqAvvLectureHTML(){
  var f=EQ.f,notes=eqNotes(f),ordre=eqVoOrdre().filter(function(id){return notes.indexOf(id)>=0}),G={r:[],a:[],v:[],x:[]};
  ordre.forEach(function(id){var e=eqEtat(id);G[e.niv==null?'x':EQ_EC[e.niv]].push(id)});
  var ec=function(e){return e.niv==null?'x':EQ_EC[e.niv]};
  var tuile=function(id,e,w){var Fm=eqFam(id),M=EQ_META[id]||{};return '<span class="eq-avv-i" style="--eq-c:'+Fm.c+'">'+(id==='forme'?eqBattHTML(e.niv,w||16):eqIco(M.i||'cible'))+'</span>'};
  var tip=function(id){try{return eqLigneParam(id)}catch(_){return eqP(id).name}};
  var bar='<div class="eq-avv-bar" role="img" aria-label="'+eqE(ordre.map(function(id){var e=eqEtat(id);return eqP(id).name+' '+(e.niv==null?'à régler':eqP(id).opts[e.niv].toLowerCase())}).join(', '))+'">'
    +ordre.map(function(id){var e=eqEtat(id);return '<i class="e-'+ec(e)+'" data-tip="'+eqE(eqP(id).name+' · '+(e.niv==null?'à régler':eqP(id).opts[e.niv]))+'"></i>'}).join('')+'</div>';
  var cpt='<p class="eq-avv-nb">'+[['v','pour toi'],['a','à surveiller'],['r','contre toi'],['x','à régler']].filter(function(x){return G[x[0]].length})
    .map(function(x){return '<span class="e-'+x[0]+'"><i></i><b>'+G[x[0]].length+'</b> '+x[1]+'</span>'}).join('')+'</p>';
  var ligne=function(id){var e=eqEtat(id),p=eqP(id),det=eqVoDet(id,e);
    return '<button type="button" class="eq-avv-l e-'+ec(e)+'" data-id="'+id+'" onclick="eqVoir(this.dataset.id)" data-tip="'+eqE(tip(id))+'">'+tuile(id,e)
      +'<span class="eq-avv-n"><b>'+eqE(p.name)+'</b>'+(det?'<small>'+eqE(det)+'</small>':'')+'</span><em class="eq-avv-e e-'+ec(e)+'"><i></i>'+eqE(e.niv==null?'À régler':p.opts[e.niv])+'</em></button>'};
  var puce=function(id,mot,cls){var e=eqEtat(id);
    return '<button type="button" class="eq-avv-ch'+(cls?' '+cls:'')+'" data-id="'+id+'" onclick="eqVoir(this.dataset.id)" data-tip="'+eqE(tip(id))+'">'+tuile(id,e)+'<span>'+eqE(eqP(id).name)+'</span> <em>'+eqE(mot)+'</em></button>'};
  var grp=function(k,t,L,rang){return L.length?'<div class="eq-avv-gr '+k+'"><h4>'+t+'</h4>'+(rang?L.map(ligne).join(''):'<div class="eq-avv-chs">'+L.map(function(id){var e=eqEtat(id);return puce(id,eqP(id).opts[e.niv])}).join('')+'</div>')+'</div>':''};
  // Ta forme (avant le feu) et la tendance (une indication) : en tête, en pastilles.
  var fo=eqAvecForme(f)?eqEtat('forme'):null,ind=EQ_INDIC.filter(function(id){var e=eqEtat(id);return e.indic&&EQ.auto[id]&&EQ.auto[id].val});
  var avant=(fo&&fo.niv!=null?puce('forme',EQ_FORME_P.opts[fo.niv].toLowerCase(),'fo n'+fo.niv):'')+ind.map(function(id){return puce(id,String(EQ.auto[id].val)+' · indication','ind')}).join('');
  return '<section class="eq-avv-c lecture" aria-labelledby="eq-avv-h1"><h3 id="eq-avv-h1"><span class="eq-fv-i" style="--eq-c:'+eqFam('amplitude').c+'" aria-hidden="true">'+eqIco('amplitude')+'</span>Ta lecture du jour</h3>'
    +bar+cpt+(avant?'<div class="eq-avv-chs">'+avant+'</div>':'')
    +grp('r','Contre toi',G.r,true)+grp('a','À surveiller',G.a,true)+grp('x','À régler',G.x,true)+grp('v','Pour toi',G.v,false)
  +'</section>';
}
// Tes comptes : une carte par compte (au-delà de quatre, une par conseil identique), quatre pictogrammes.
function eqAvvComptesHTML(){
  var C=EQ.ctx||{},I=C.infos||[],A=EQ.auto,acc=(getUserData()||{}).accounts||{},mk=C.mk||eqMk();
  var tete='<h3 id="eq-avv-h2"><span class="eq-fv-i" style="--eq-c:'+eqFam('clipsize').c+'" aria-hidden="true">'+eqIco('portefeuille')+'</span>Tes comptes'+(I.length>1?' <em>'+I.length+'</em>':'')+'</h3>';
  if(!I.length)return '<section class="eq-avv-c comptes" aria-labelledby="eq-avv-h2">'+tete+'<p class="eq-avv-vide">Aucun compte visé.</p><button type="button" class="eq-pil" onclick="eqRepVoir()">'+eqIco('lien')+'Choisir mes comptes</button></section>';
  var GA=eqGroupesAvis(),n=GA.X.length,ouv=n>4&&!!EQ.avCpt;
  var items=n<=4||ouv?GA.X.map(function(x){return {L:[x.nom],type:x.type,demo:x.sect==='demo',feu:x.feu,lab:eqNomCompte(x.nom)}}):GA.G.slice(0,4).map(function(g){return {L:g.L,type:g.type,demo:g.demo,feu:g.feu,lab:eqLabelGroupe(g)}});
  var cpt=function(id,nom){return A[id]&&A[id].cpt&&A[id].cpt[nom]};
  var logos=function(L){return '<span class="eq-av-lg'+(L.length>1?' pile':'')+'">'+L.slice(0,3).map(function(nm){var a=acc[nm]||{};return '<i>'+(fLogo(a.propFirm||'','sm')||eqE(String(eqNomCompte(nm)).slice(0,2)))+'</i>'}).join('')+'</span>'};
  var carte=function(it){
    var nom=it.L[0],c=cpt('clipsize',nom),b=cpt('branche',nom),am=cpt('amplitude',nom),h=cpt('heure',nom),P=[];
    if(c){var tot=Math.min(8,Math.max(c.base||1,c.clip||0,c.conseil||0,1)),sq='';
      for(var k=0;k<tot;k++)sq+='<i class="'+(k<c.clip?(k<Math.max(c.conseil,c.micro?1:0)?'v':c.niv===1?'a':'r'):'')+'"></i>';
      P.push(['Taille','<span class="eq-avv-sq">'+sq+'</span>',c.clip===0?'Aucune entrée':eqClipU(c.clip,A.clipsize.ct),'Ta taille du jour'+(c.base?' (ta base : '+c.base+')':'')])}
    if(b){var bt=b.stop?0:b.au?5:b.conseil;
      P.push(['Branche','<span class="eq-avv-br'+(b.stop?' stop':'')+'">'+[1,2,3,4].map(function(t){return '<i class="'+(bt===t||(bt===5&&t===4)?'on':bt&&t<bt?'avant':'')+'">T'+t+(bt===5&&t===4?'+':'')+'</i>'}).join('')+'</span>',
        b.stop?'Aucune entrée':'Attends '+eqBrConseil(b),'La branche à attendre (un conseil)'])}
    if(am)P.push(['Seuil','<span class="eq-avv-am" aria-hidden="true">'+eqIco('amplitude')+'</span>','≥ '+eqPts(am.seuil,mk),'Ton seuil d’amplitude : attendre au moins ce mouvement']);
    if(h&&h.W){var now=C.auj?eqParisMin(C.now||Date.now()):null;
      P.push(['Heures',eqJourneeHTML(h.W.map(function(w){return {de:w.de,a:w.a,c:'fen'}}).concat((h.prime||[]).map(function(w){return {de:w.de,a:w.a,c:'prime'}})),now!=null?[{m:now,c:'now'}]:[]),
        h.info?eqFenTxt(h.info):eqFenDef().t,'Ta fenêtre (en gris) et ton prime time (en vert)'])}
    var F=it.feu;
    return '<div class="eq-avv-a">'
      +'<div class="eq-avv-ah">'+logos(it.L)+'<b>'+eqE(it.lab)+'</b>'+(it.demo?eqDemoPil():it.L.length===1?'<em class="eq-ph">'+EQ_PH[it.type]+'</em>':'')
        +'<i class="eq-avv-f '+(F||'')+'" role="img" aria-label="'+eqE(eqMaj1(eqFeuTxt(F)))+'" data-tip="'+eqE(eqMaj1(eqFeuTxt(F)))+'"></i></div>'
      +(P.length?'<div class="eq-avv-ps">'+P.map(function(x){return '<div class="eq-avv-p" data-tip="'+eqE(x[3])+'"><small>'+x[0]+'</small>'+x[1]+'<b>'+eqE(x[2])+'</b></div>'}).join('')+'</div>':'')
    +'</div>'};
  var reste=n>4&&!ouv?GA.G.slice(4).reduce(function(x,g){return x+g.L.length},0):0;
  return '<section class="eq-avv-c comptes" aria-labelledby="eq-avv-h2">'+tete+'<div class="eq-avv-as'+(ouv?' long':'')+'">'+items.map(carte).join('')+'</div>'
    +(reste?'<p class="eq-avv-vide">Et '+eqPlur(reste,'autre compte')+', au conseil propre.</p>':'')
    +(n>4?'<button type="button" class="eq-av-plus" aria-expanded="'+ouv+'" onclick="eqAvisComptesBascule()">'+eqIco(ouv?'moins':'plus')+(ouv?'Regrouper par conseil':'Voir compte par compte ('+n+')')+'</button>':'')
  +'</section>';
}
// Ta journée : de 8 h à 22 h (heure de Paris), tes heures et ton prime time, les annonces et ce que tu fais autour ; puis les
// alertes (une annonce forte par heure, avec l'heure en pastille) et le rappel des deux règles d'entrée.
function eqAvvJourneeHTML(S){
  var C=EQ.ctx||{},A=EQ.auto,M=A.macro&&A.macro.R,an=(C.an&&C.an.L)||[],now=C.auj?eqParisMin(C.now||Date.now()):null;
  var W=[];if(A.heure&&A.heure.cpt)Object.keys(A.heure.cpt).forEach(function(nm){(A.heure.cpt[nm].W||[]).forEach(function(w){W.push(w)})});
  if(!W.length)W=(C.heures&&C.heures.L)||[];
  var prime=(A.heure&&A.heure.prime)||[],plans=(M&&M.plans)||[];
  var B=W.map(function(w){return {de:w.de,a:w.a,c:'fen'}}).concat(prime.map(function(w){return {de:w.de,a:w.a,c:'prime'}}));
  plans.forEach(function(pl){var m=/(\d\d:\d\d) à (\d\d:\d\d)/.exec(pl.t);if(m)B.push({de:eqHmMin(m[1]),a:eqHmMin(m[2]),c:/flat/.test(pl.t)?'flat':'reduit'})});
  var Mk=an.filter(function(e){return !e.fort}).map(function(e){return {m:e.m,c:'moyen'}})
    .concat(plans.map(function(pl,j){return {m:eqHmMin(pl.hm),c:'fort',t:j<2?pl.hm+' '+String(pl.nom).slice(0,18):''}}));
  if(!plans.length)an.filter(function(e){return e.fort}).forEach(function(e){Mk.push({m:e.m,c:'fort'})});
  if(now!=null)Mk.push({m:now,c:'now'});
  var leg='<p class="eq-avv-leg"><span><i class="fen"></i>tes heures</span>'+(prime.length?'<span><i class="prime"></i>prime time</span>':'')
    +(B.some(function(x){return x.c==='flat'})?'<span><i class="flat"></i>à plat</span>':'')+(B.some(function(x){return x.c==='reduit'})?'<span><i class="reduit"></i>taille réduite</span>':'')
    +(Mk.some(function(x){return x.c==='fort'})?'<span><i class="fort"></i>annonce forte</span>':'')+'</p>';
  var autres=eqAlertes({sansPlans:true});
  var al=plans.map(function(pl){return '<li class="pl"><time>'+eqE(pl.hm)+'</time> <div><b>'+eqE(pl.nom)+'</b> <span>'+eqE(eqMaj1(eqAnnCourt(pl)))+'</span>'+(pl.regles?' <small>'+eqE(pl.regles)+'</small>':'')+'</div></li>'}).join('')
    +autres.map(function(t){return '<li class="al">'+eqIco('alerte')+'<div><span>'+eqE(t)+'</span></div></li>'}).join('');
  return '<section class="eq-avv-c journee" aria-labelledby="eq-avv-h3"><h3 id="eq-avv-h3"><span class="eq-fv-i" style="--eq-c:'+eqFam('heure').c+'" aria-hidden="true">'+eqIco('horloge')+'</span>Ta journée</h3>'
    +'<div class="eq-avv-jr" role="img" aria-label="'+eqE('Ta journée, heure de Paris : '+(W.length?W.map(function(w){return eqHm(w.de)+' → '+eqHm(w.a)}).join(', '):'tes heures')+(plans.length?' ; '+plans.map(function(pl){return pl.nom+' à '+pl.hm+', '+eqAnnCourt(pl)}).join(' ; '):''))+'">'+eqJourneeHTML(B,Mk)+'</div>'+leg
    +'<ul class="eq-avv-al">'+(al||'<li class="ok">'+eqIco('ok')+'<div><span>Rien à signaler.</span></div></li>')+'</ul>'
    // Les règles d'entrée de la stratégie (« Dynamique exigée », ou le nom d'une règle à toi) ; aucune : rien.
    +(EQ_LOCK.length?'<div class="eq-avv-rap"><h4>À chaque entrée</h4><div class="eq-avv-chs">'+EQ_LOCK.map(function(x){var T=EQ_LOCK_TXT[x]||{};return '<span class="eq-avv-lk">'+eqIco('cadenas')+eqE(T.mot?eqP(x).name:String(T.exige||'').replace(/ à chaque entrée$/,'').replace(/^Exigée?/,function(m){return eqP(x).name+' '+m.toLowerCase()}))+'</span>'}).join('')+'</div></div>':'')
  +'</section>';
}
// Les sources, chacune dans la famille qu'elle nourrit : le marché ; l'agenda et le fil (le moment) ; tes carnets et ta discipline (tes comptes).
function eqSourcesHTML(){
  var h=['marche','moment','comptes'].map(eqSrcHTML).join('').replace(/<\/?div[^>]*>/g,'');
  return h?'<div class="eq-srcs" aria-label="Les sources">'+h+'</div>':'';
}
function eqSrcHTML(fid){
  var S=EQ.src,k=EQ.k,auj=k===eqAuj(),C=EQ.ctx||{};
  var pil=function(st,nom,ok,tip){
    var c=st==='ok'?'ok':st==='err'?'err':st==='off'||st==='vide'?'off':'att',sm=c==='ok'?ok:c==='err'?'indisponible':st==='vide'?'aucun trade lu':st==='repli'?'en partie':st==='off'?'aujourd’hui seulement':'…';
    return '<span class="eq-src '+c+'" data-tip="'+eqE(tip)+'"><i></i>'+nom+(sm?'<small>'+sm+'</small>':'')+'</span>'};
  var T=(C.TT&&C.TT.T||[]).length,hd=eqHeureDonnee(C),L=[];
  if(fid==='marche'){var MX=C.MX||eqMarche(eqStrat().marche),mk=C.mk||MX;
    L.push(pil(S.marche.e==='ok'?'ok':S.marche.e==='repli'?'repli':S.marche.e==='err'?'err':'att','Marché',(C.sym||MX.id)+(hd?' · '+hd.replace(/\s*\(.*\)$/,''):''),S.marche.e==='repli'?'La source complète ne répond pas : volatilité et position seulement (cotes et niveaux du Mode Trading).'
      :eqMaj1(MX.nom)+' ('+MX.id+(mk.id!==MX.id?', lu sur le '+mk.id:'')+') en séances et en 5 minutes, '+MX.vol.join(', ')+', pétrole, semis, taux, Asie, poids lourds, Fed.'))}
  if(fid==='moment'){
    // La source en clair dans la bulle ; sur la pastille, l'heure de la lecture seulement.
    L.push(pil(S.agenda.e==='ok'?'ok':S.agenda.e==='err'?'err':'att','Agenda macro',S.agenda.t?eqHM(S.agenda.t):'',S.agenda.e==='err'?'Le calendrier complet ne répond pas : repli sur les grandes dates du calendrier Minotor (CPI, PPI, NFP, FOMC).':'Les annonces américaines de la semaine (calendrier Minotor)'+(S.agenda.t?', lues à '+eqHM(S.agenda.t):'')+'.'));
    L.push(pil(!auj?'off':S.fil.e==='ok'?'ok':S.fil.e==='err'?'err':'att','Le fil',S.fil.t?eqHM(S.fil.t):'','Les titres du jour et les chiffres qui tombent (le fil Minotor)'+(S.fil.t?', lus à '+eqHM(S.fil.t):'')+'.'));
  }
  if(fid==='comptes'){
    L.push(pil(T?'ok':'vide','Tes carnets',eqPlur(T,'trade'),'Tes trades importés (CSV Tradovate), '+eqPlur(T,'trade lu','trades lus')+' : tes heures, ton clip habituel.'));
    L.push(pil('ok','Ta discipline','','Tes horaires et ta taille maximale, réglés dans la Discipline (ou ici, compte par compte).'));
  }
  return L.length?'<div class="eq-srcs" aria-label="Les sources">'+L.join('')+'</div>':'';
}

/* ── Les voyants : une section par famille, un voyant par paramètre (son symbole, une pastille d'état, un mot) ── */
// Les familles montrées : « Toi » seulement quand la fiche note ta forme (une fiche d'avant le 16 octobre 2026 ne l'a pas).
function eqFamsVues(){var avF=eqAvecForme(EQ.f);return EQ_FAM.filter(function(F){return (F.id!=='toi'||avF)&&F.ids.length})}
function eqVoOrdre(){var L=[];eqFamsVues().forEach(function(F){L=L.concat(F.ids)});return L}
// La petite ligne d'un voyant : la valeur lue (le seuil, l'indice, la fenêtre…), ou ce que dit ta forme.
function eqVoDet(id,e){
  var A=e.auto;
  if(id==='forme')return e.niv==null?'seul toi peux le dire':EQ_FORME_DIT[e.niv][0];
  if(e.ancien)return e.val!=null?eqValTxt(eqP(id),e.val):'relu dans ton texte';
  if(e.man&&!(A&&A.cle))return 'ta saisie';
  if(!A||!A.cle)return e.niv==null?'à régler':'';
  if(id==='amplitude')return 'seuil '+A.cle.v;
  // Le retracement se lit à la nature du marché (son niveau en vient), les chiffres attendent sa fiche (31 octobre 2026).
  if(id==='retracement'){var L=A.R&&A.R.lecture;return L==='directionnel'?'marché directionnel':L==='rotation'?'marché en rotation':L==='mixte'?'marché mixte':String(A.val||'').replace(/^↑↓ /,'').replace(' · ↓↑ ',' · ')}
  // Le jour : ce qui lui enlève un cran se dit (« +$273 en moyenne · −1 : CPI ») ; sinon sa moyenne et sa réussite.
  if(id==='jour'){var J=A.R;if(J&&!J.weekend&&(J.newsCran||J.cram||J.comp)){
      var rs=[];if(J.newsCran&&J.forts&&J.forts.length)rs.push(String(J.forts[0].titre).replace(/\s+m\/m$/i,''));if(J.cram)rs.push('cramages');if(J.comp)rs.push('séances compliquées');
      return (J.peu?eqPlur(J.x.n,'séance')+' ce jour-là':eqUsd(J.m)+' en moyenne')+' · −'+((J.newsCran?1:0)+(J.cram||J.comp?1:0))+' : '+rs.join(', ')}
    return A.cle.s||''}
  if(id==='macro')return A.court||A.cle.v||'';
  if(id==='clipsize')return e.niv==null?'à régler':eqP(id).opts[e.niv].toLowerCase();
  return A.cle.html?String(A.val||''):A.cle.v||'';
}
function eqVoyantHTML(id){
  var p=eqP(id),e=eqEtat(id),A=e.auto,M=EQ_META[id]||{},dans=eqNotes(EQ.f).indexOf(id)>=0,etat,val,det,lab;
  if(e.lock){etat='l';val=EQ_LOCK_TXT[id]&&EQ_LOCK_TXT[id].mot||(id==='dynamique'?'Exigée':'Exigé');det='à chaque entrée';lab='non négociable, hors de la note'}
  else if(e.conseil){etat='i';val=e.indic?(A&&A.val)||e.val||'—':(A&&A.cle&&A.cle.v)||(A&&A.val)||'—';det=e.indic?'une indication':'un conseil';lab=(e.indic?'une indication':'un conseil')+', hors de la note'}
  else{etat=e.niv==null?'x':'n'+e.niv;det=eqVoDet(id,e);
    val=e.niv==null?(id==='forme'?'À dire':'À régler'):p.opts[e.niv];
    // Le clip size se lit à sa taille (« 1 micro »), son niveau dessous.
    if(id==='clipsize'&&A&&A.cle&&A.cle.v&&e.niv!=null&&!e.ancien){val=A.cle.v}
    lab=e.niv==null?'à régler':['contre toi','à surveiller','pour toi'][e.niv]+(dans?', '+eqPlur(e.niv,'point')+' sur 2':'')}
  var ic=id==='forme'?eqBattHTML(e.niv,22):eqIco(M.i||'cible');
  var bd=etat==='n2'?eqIco('ok'):etat==='n1'?'<b>!</b>':etat==='n0'?eqIco('x'):etat==='l'?eqIco('cadenas'):etat==='i'?'<b>i</b>':'';
  // « Nouveau » sur ta forme, tant que tu ne l'as jamais dite.
  var R=eqData().rituals||{},neuf=id==='forme'&&e.niv==null&&!Object.keys(R).some(function(x){var r=R[x];return r&&r.n&&r.n.forme&&r.n.forme.niv!=null});
  return '<button type="button" class="eq-vo e-'+etat+(EQ.flash===id?' allume':'')+'" id="eq-vo-'+id+'" data-id="'+id+'" data-f="vo-'+id+'" onclick="eqVoir(this.dataset.id)" aria-haspopup="dialog"'
      +' aria-label="'+eqE(p.name+' : '+val+(det?' ('+det+')':'')+' — '+lab+'. Ouvrir sa fiche')+'">'
    +(neuf?'<span class="eq-vo-neuf">Nouveau</span>':'')
    +'<span class="eq-vo-h"><span class="eq-vo-i">'+ic+'</span><span class="eq-vo-e">'+bd+'</span></span>'
    +'<span class="eq-vo-n">'+eqE(p.name)+'</span><b class="eq-vo-v">'+eqE(val)+'</b>'+(det?'<small class="eq-vo-d">'+eqE(det)+'</small>':'')+'</button>';
}
function eqFamVoHTML(F){
  var sc=eqFamScore(F),pts=F.id==='toi'?'avant le feu':sc?sc.s+'/'+sc.max+' point'+(sc.max>1?'s':''):F.lock?'hors de la note':'',dit=eqFamDit(F);
  return '<section class="eq-fv f-'+F.id+'" id="eq-f-'+F.id+'" style="--eq-c:'+F.c+';--n:'+F.ids.length+'" aria-labelledby="eq-fh-'+F.id+'">'
    +'<header class="eq-fv-h"><span class="eq-fv-i" aria-hidden="true" data-tip="'+eqE(dit)+'">'+eqIco(F.i)+'</span><h2 id="eq-fh-'+F.id+'" data-f="h-'+F.id+'" tabindex="-1">'+eqE(F.nom)+'</h2>'
      +(pts?'<em>'+eqE(pts)+'</em>':'')+'<p class="eq-sr">'+eqE(dit)+(sc||F.id==='toi'?' '+eqE(eqScoreTxt(F,sc))+'.':'')+'</p></header>'
    +'<div class="eq-vo-l">'+F.ids.map(eqVoyantHTML).join('')+'</div></section>';
}
function eqVoyantsHTML(){return '<div class="eq-vos">'+eqFamsVues().map(eqFamVoHTML).join('')+'</div>'}

/* ── Tes comptes aujourd'hui → « Ton plan, compte par compte » (31 octobre 2026) : juste sous le haut, une ligne par compte
   visé (un groupe linké en une ligne qui se déplie), et dans chaque ligne ses réglages du jour en vue — sa taille (− / + et un
   champ), son entrée T1 → T4 (− / +), son amplitude (− / + et un champ) — ; en vue seulement ce qui demande l'attention (« trop
   gros · conseil 1 micro », « conseil T2 »), le calcul dans la bulle de la case ; le point de son feu et ce qu'il a fait de son
   plan. « Tous tes comptes » règle tout d'un coup (− / + : un cran sur chacun ; une valeur tapée : la même pour tous). « Ton
   point de départ » règle durablement la taille normale et l'arbre ; « Reporter sur » choisit les comptes. ── */
var EQ_PL_COL={
  taille:{id:'clipsize',l:'Taille',th:'Taille du jour',tip:'Combien de contrats par trade aujourd’hui. Conseil = ta taille normale × le type de compte × son avancement × la journée.'},
  entree:{id:'branche',l:'Entrée',th:'Quand entrer (T1 → T4)',tip:'T2 : tu entres après la 2e séquence (amplitude → dynamique → matelas). Plus tard = plus sûr.'},
  ampl:{id:'amplitude',l:'Mouvement',th:'Mouvement à attendre',tip:'L’amplitude : le mouvement à attendre avant d’entrer.'}};
// Les colonnes du plan : la taille ; l'entrée pour une stratégie à arbre ; l'amplitude quand le marché est lu.
function eqPlCols(){var A=EQ.auto;return (A.clipsize?['taille']:[]).concat(A.branche?['entree']:[],A.amplitude?['ampl']:[])}
// Sous un réglage, seulement ce qui demande l'attention : une taille au-dessus du conseil, une saisie face à son conseil.
function eqPlIndice(id,r){
  if(!r)return '';var ct=EQ.auto.clipsize&&EQ.auto.clipsize.ct,mk=(EQ.ctx&&EQ.ctx.mk)||eqMk(),cs=function(c,t){return '<small class="eq-pl-cons '+c+'">'+eqE(t)+'</small>'};
  if(id==='clipsize'){var co=eqClipConseil(r.conseil,ct);
    if(r.niv===0)return cs('r','trop gros · conseil '+co);
    if(r.niv===1&&r.clip>r.conseil)return cs('a','au-dessus du conseil ('+co+')');
    return r.man?cs('n','conseil '+co):''}
  if(id==='branche')return r.man&&r.cons?cs('n',r.cons.stop?'conseil : aucune entrée':'conseil '+(r.cons.au?'T4 ou au-delà':'T'+r.cons.conseil)):'';
  if(id==='amplitude')return r.man?(r.sous?cs('a','plus bas que le conseil ('+eqPts(r.auto,mk)+')'):cs('n','conseil '+eqPts(r.auto,mk))):'';
  return '';
}
// Le calcul d'une case, pour sa bulle : la taille (base × type × avancement × journée), la branche (ses raisons), le seuil.
function eqPlCalc(id,r,info){
  if(!r)return '';var mk=(EQ.ctx&&EQ.ctx.mk)||eqMk();
  if(id==='clipsize')return (r.calc||'')+(r.man?' · ta saisie : '+eqClipU(r.clip,EQ.auto.clipsize.ct):'');
  if(id==='branche')return eqMaj1((r.raisons||[]).join(', '))+(r.man?' — ta saisie : '+eqMin1(eqBrAttends(r)):' → '+eqMin1(eqBrAttends(r)))+'. Plus tard = plus sûr.';
  if(id==='amplitude')return eqMaj1(eqSeuilTxt(r.x,info.type,mk))+(r.moy!=null?' · la semaine passée : '+eqNum(r.moy,1)+' mouvement'+(r.moy>=2?'s':'')+' de ce seuil par séance':'')+(r.man?' · ta saisie : '+eqPts(r.seuil,mk):'');
  return '';
}
// Une case du plan (le réglage d'un compte, ou d'un groupe linké : il aligne ses comptes).
function eqPlCaseHTML(c,info,q,g){
  var id=EQ_PL_COL[c].id,A=EQ.auto[id],X,tip,ind;
  if(g){X=eqGrCtl(id,g);tip=X.dit||'';ind=/^Ta saisie|les alignent/.test(tip)?'<small class="eq-pl-cons n">'+eqE(tip.replace(/^[^·]*·\s*/,''))+'</small>':''}
  else{var r=A&&A.cpt&&A.cpt[info.nom];X=eqCtlCompteHTML(id,info,q,'pl');tip=eqPlCalc(id,r,info);ind=eqPlIndice(id,r)}
  return '<div class="eq-pl-c" data-col="'+c+'"'+(tip?' data-tip="'+eqE(tip)+'"':'')+'><span class="eq-pl-l" aria-hidden="true">'+EQ_PL_COL[c].l+'</span>'
    +(X.ctl||'<span class="eq-pl-vide">—</span>')+ind+'</div>';
}
function eqPlFeuHTML(noms){
  var Fe=noms.map(eqFeuCompte).reduce(function(a,b){return eqPire(a,b)},null),ft=Fe?'Son feu : '+EQ_FEUX[Fe].nom:'Son feu : à venir';
  return '<i class="eq-cj-f '+(Fe||'')+'" role="img" aria-label="'+eqE(ft)+'" data-tip="'+eqE(ft)+'"></i>';
}
// Une ligne du plan : un compte (ses trois réglages), ou un groupe linké (ses réglages alignent ses comptes ; le nom déplie ses
// comptes dans la ligne même, chacun réglable à part).
function eqPlLigneHTML(u,cols,PR,lg){
  var acc=(getUserData()||{}).accounts||{},I=(EQ.ctx&&EQ.ctx.infos)||[];
  var noms=u.g?u.g.m:[u.i.nom],prs=PR?noms.map(function(n){return PR.cpt[n]}).filter(Boolean):[],pp=eqPlanPire(prs);
  var selon=pp&&prs.some(function(r){return r.etat!==pp.etat||r.it.map(function(x){return x.txt}).join('|')!==pp.it.map(function(x){return x.txt}).join('|')});
  var pr=pp?eqPlanReelLigne(pp,PR.auj,{selon:selon}):'';
  if(u.g){
    var g=u.g,gi=g.gi,ouv=!!EQ.grOuv[eqGrCle('plan',g.id)],reg='eq-plg-'+gi;
    var mb=ouv?'<div class="eq-pl-gm" id="'+reg+'" role="group" aria-label="'+eqE('Les '+noms.length+' comptes '+eqDe(g.nom))+'">'+noms.map(function(nom){var q=I.findIndex(function(i){return i.nom===nom});
        if(q<0)return '';var i=I[q],a=acc[nom]||{};
        return '<div class="eq-pl-r mb" role="group" aria-label="'+eqE(eqNomCompte(nom)+', '+(EQ_PH[i.sect]||''))+'"><span class="eq-cj-lg"><i>'+((typeof fLogo==='function'&&fLogo(a.propFirm||'','sm'))||eqE(String(eqNomCompte(nom)).slice(0,1)))+'</i></span>'
          +'<span class="eq-cj-n"><b>'+eqE(eqNomCompte(nom))+'</b><small>'+(i.sect==='demo'?eqDemoPil():eqE(EQ_PH[i.type]||''))+'</small></span>'
          +cols.map(function(c){return eqPlCaseHTML(c,i,q,null)}).join('')+eqPlFeuHTML([nom])+'</div>'}).join('')+'</div>'
      :'<div class="eq-pl-gm" id="'+reg+'" role="group" hidden></div>';
    return '<div class="eq-cj-r eq-pl-r grp'+(ouv?' ouvert':'')+'" role="group" aria-label="'+eqE(g.nom+', groupe linké de '+noms.length+(g.demo?' comptes démo':' comptes'))+'">'+lg(noms)
      +'<button type="button" class="eq-cj-n eq-pl-grb" data-f="plg-'+gi+'" data-g="'+eqE(g.id)+'" aria-expanded="'+ouv+'" aria-controls="'+reg+'" onclick="eqGrBascule(\'plan\',this.dataset.g)" aria-label="'+eqE(g.nom+' : '+(ouv?'replier':'voir')+' ses '+noms.length+' comptes')+'">'
        +'<b>'+eqE(g.nom)+'</b><small>'+eqIco('lien')+noms.length+' comptes linkés'+(u.demo?eqDemoPil():'')+eqIco('chevron')+'</small></button>'
      +cols.map(function(c){return eqPlCaseHTML(c,null,null,g)}).join('')+eqPlFeuHTML(noms)+pr+mb+'</div>';
  }
  var i=u.i,q=u.q;
  return '<div class="eq-cj-r eq-pl-r" role="group" aria-label="'+eqE(eqNomCompte(i.nom)+', '+(i.sect==='demo'?'compte démo':EQ_PH[i.type]||''))+'">'+lg(noms)
    +'<span class="eq-cj-n"><b>'+eqE(eqNomCompte(i.nom))+'</b><small>'+(u.demo?eqDemoPil():eqE(EQ_PH[i.type]||''))+'</small></span>'
    +cols.map(function(c){return eqPlCaseHTML(c,i,q,null)}).join('')+eqPlFeuHTML(noms)+pr+'</div>';
}
// La ligne « Tous tes comptes » (hors de la liste des comptes) : − / + décalent chaque compte d'un cran à partir de sa valeur (un
// live reste plus petit qu'un challenge) ; une valeur tapée pose la même pour tous ; ↺ rend son conseil à chacun.
function eqLotLigneHTML(cols,n){
  return '<div class="eq-pl-r tous" role="group" aria-label="Tous tes comptes"><span class="eq-cj-lg"><i>'+eqIco('portefeuille')+'</i></span>'
    +'<span class="eq-cj-n"><b>Tous tes comptes</b><small>− / + : un cran sur chacun · une valeur tapée : la même pour tous</small></span>'
    +cols.map(function(c){return '<div class="eq-pl-c" data-col="'+c+'"><span class="eq-pl-l" aria-hidden="true">'+EQ_PL_COL[c].l+'</span>'+eqLotCtlHTML(EQ_PL_COL[c].id,'tous','pl')+'</div>'}).join('')
    +'<i aria-hidden="true"></i></div>';
}
// La place de ↺ quand il n'y a rien à rendre : un bouton fantôme de la même taille, ni vu, ni lu, ni atteint au clavier.
var EQ_RV='<button type="button" class="eq-cp-rv" tabindex="-1" aria-hidden="true" disabled></button>';
/* Le réglage d'un lot de comptes (EQ.lots[cle] : 'tous' — tous les comptes du plan —, ou 'ch-j' — un groupe de conseil du
   chemin). Dans le chemin (pre 'ch'), pas de champ : Entrée y passe à l'étape suivante. */
function eqLotCtlHTML(id,cle,pre){
  var noms=EQ.lots[cle]||[],A=EQ.auto[id],R=noms.map(function(n){return A&&A.cpt&&A.cpt[n]}).filter(Boolean);if(!R.length)return '';
  var nb=R.length,ch=pre==='ch',C=EQ.ctx||{},df='lot-'+cle+'-',ce=eqE(cle),tous=cle==='tous';
  var qui=nb>1?(tous?'de tes ':'de ces ')+nb+' comptes':'de ce compte',chacun=nb>1?(tous?'sur chacun de tes ':'sur chacun de ces ')+nb+' comptes':'sur ce compte';
  var man=noms.some(function(n){var x=eqCptVal(id,n);return x&&x.man});
  var bt=function(t,d,lab,dis){return '<button type="button" data-f="'+df+t+(d<0?'-m':'-p')+'" data-l="'+ce+'" onclick="eqLotPas(\''+id+'\',this.dataset.l,'+d+')" aria-label="'+eqE(lab)+'" data-tip="'+eqE(lab)+'"'+(dis?' disabled':'')+'>'+eqIco(d<0?'moins':'plus')+'</button>'};
  // ↺ garde sa place quand il n'y a rien à rendre (EQ_RV) : un réglage sur un compte ne fait ni grandir la ligne Tous, ni
  // glisser les − / + d'un groupe du chemin (alignés à droite).
  var ret=function(t){return man?'<button type="button" class="eq-cp-r" data-f="'+df+t+'-r" data-l="'+ce+'" onclick="eqLotRetour(\''+id+'\',this.dataset.l)" aria-label="'+eqE('Revenir au conseil '+qui)+'" data-tip="Revenir au conseil de chacun">'+eqIco('retablir')+'</button>':EQ_RV};
  var cap=function(t){return '<span class="eq-pl-att">'+t+'</span>'};
  if(id==='clipsize'){
    var ct=A.ct,ctS=ct==='micro'?'micro':ct==='mini'?'mini':'contrat',V=R.map(function(r){return r.clip||0}),a=Math.min.apply(null,V),b=Math.max.apply(null,V),eg=a===b;
    var champ=ch?cap(eqE(eg?(a?eqClipU(a,ct):'aucune entrée'):a+'–'+eqClipU(b,ct)))
      :'<input type="text" inputmode="numeric" data-f="'+df+'cl" data-l="'+ce+'" data-k="lot" data-id="clipsize" value="'+(eg?a:'')+'" placeholder="'+(eg?'—':a+'–'+b)+'" onchange="eqLotVal(\'clipsize\',this.dataset.l,this.value)" onkeydown="eqFleche(event,this)"'
        +' aria-label="'+eqE('Taille du jour '+qui+', en '+eqClipMot(2,ct)+(eg?'':' ('+eqCeJour()+' de '+a+' à '+b+')'))+'"/>';
    return '<div class="eq-cp-v">'+bt('cl',-1,'Un '+ctS+' de moins '+chacun,b<=0)+champ+bt('cl',1,'Un '+ctS+' de plus '+chacun,a>=999)+(ch?'':'<span>'+eqClipMot(b,ct)+'</span>')+ret('cl')+'</div>';
  }
  if(id==='branche'){
    var non=R.filter(function(r){return !r.stop}),ts=non.map(function(r){return r.au?5:r.conseil}),tx=function(t){return t>4?'T4+':'T'+t};
    var mn=non.length?Math.min.apply(null,ts):0,mx=non.length?Math.max.apply(null,ts):0;
    // (« Attends » se tait dans la ligne Tous d'un petit téléphone : « Entrée » le dit déjà, et la ligne tient alors avec ↺)
    var lab=non.length?'<span class="eq-pl-attm">Attends </span><b>'+eqE(mn===mx?tx(mn):tx(mn)+' → '+tx(mx))+'</b>':'Aucune entrée';
    return '<div class="eq-cp-v eq-cp-br">'+bt('br',-1,(non.length?'Une séquence plus tôt ':'Choisir quand même une branche ')+chacun,non.length&&mx<=1)
      +'<span class="eq-pl-att'+(man?' man':'')+(non.length?'':' stop')+'">'+lab+'</span>'+bt('br',1,'Une séquence plus tard '+chacun,!non.length||mn>=5)+ret('br')+'</div>';
  }
  if(id==='amplitude'){
    var mk=C.mk||eqMk(),p=eqAmpPasDe(mk),un=mk.u==='ticks'?'ticks':'points',pd=eqPts(p,mk),PN=function(v){return eqPts(v,mk,{nu:true}).replace(/\s/g,'')};
    var Sx=R.map(function(r){return r.seuil||0}),sa=Math.min.apply(null,Sx),sb=Math.max.apply(null,Sx),eg2=sa===sb;
    var champ2=ch?cap(eqE(eg2?eqPts(sa,mk):PN(sa)+'–'+eqPts(sb,mk)))
      :'<input type="text" inputmode="decimal" data-f="'+df+'am" data-l="'+ce+'" data-k="lot" data-id="amplitude" value="'+(eg2?eqE(PN(sa)):'')+'" placeholder="'+(eg2?'—':eqE(PN(sa)+'–'+PN(sb)))+'" onchange="eqLotVal(\'amplitude\',this.dataset.l,this.value)" onkeydown="eqFleche(event,this)"'
        +' aria-label="'+eqE('Amplitude '+qui+', en '+un+(eg2?'':' ('+eqCeJour()+' de '+PN(sa)+' à '+PN(sb)+')'))+'"/>';
    return '<div class="eq-cp-v">'+bt('am',-1,'Moins '+pd+' '+chacun,sb<=p)+champ2+bt('am',1,'Plus '+pd+' '+chacun,false)+(ch?'':'<span>'+eqUnite(mk)+'</span>')+ret('am')+'</div>';
  }
  return '';
}
// La question du contrat (mini ou micro), tant qu'elle n'est pas dite : dans le plan et dans la fiche du clip size.
function eqCtQHTML(){
  var A=EQ.auto.clipsize;if(!A||A.ct)return '';var M=(EQ.ctx&&EQ.ctx.mk)||eqMk();
  return '<div class="eq-ct-q" role="group" aria-labelledby="eq-ct-qt"><span class="eq-ct-t" data-tip="Ta taille se dit alors dans ton contrat ; en micro, le plus petit contrat n’est jamais trop gros.">'+eqIco('pile')+'<b id="eq-ct-qt">Tu trades le mini ou le micro ?</b>'
      +'<small class="eq-sr">Ta taille se dit alors dans ton contrat ; en micro, le plus petit contrat n’est jamais trop gros.</small></span>'
    +'<span class="eq-ct-b"><button type="button" class="eq-pil" data-f="ct-mini" onclick="eqContratChoisir(\'mini\')"><b>'+eqE(M.id)+'</b>mini · '+eqE(eqCtVaut(M,'mini'))+'</button>'
      +'<button type="button" class="eq-pil" data-f="ct-micro" onclick="eqContratChoisir(\'micro\')"><b>'+eqE(M.micro)+'</b>micro · '+eqE(eqCtVaut(M,'micro'))+'</button></span></div>';
}
/* L'arbre en boutons radio (T1 à T4 par type de compte) : la question de Ta stratégie (pre '', clic eqCfgChoisir) et « Ton point
   de départ » (pre 'dep', clic eqArbreChoisir). ← → passent d'un choix à l'autre ; Espace ou Entrée choisit. */
function eqArbreChoixHTML(a,types,pre,clic){
  return types.map(function(t){
    return '<div class="eq-arb-l"><div class="eq-arb-n"><span class="eq-ph '+t+'">'+EQ_PH[t]+'</span><small>'+(a[t]===EQ_ARBRE_DEF[t]?'Conseillé':'Conseillé : T'+EQ_ARBRE_DEF[t])+'</small></div>'
      +'<div class="eq-arb-p" role="radiogroup" aria-label="'+eqE('Branche des comptes '+EQ_PH_MIN[t])+'">'+[1,2,3,4].map(function(n){var on=a[t]===n;
        return '<button type="button" role="radio" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" class="'+(on?'on':'')+(n===EQ_ARBRE_DEF[t]?' reco':'')+'" data-k="arbre-'+t+'" data-v="'+n+'" data-f="'+(pre?pre+'-':'')+'arb-'+t+'-'+n+'" onclick="'+clic+'(this.dataset.k,this.dataset.v)"'
          +' aria-label="'+eqE('T'+n+' : après la '+(n===1?'1re':n+'e')+' séquence')+'">T'+n+'</button>'}).join('')+'</div></div>'}).join('');
}
/* « Ton point de départ » (31 octobre 2026) : ce dont Minotor part chaque matin, réglé une fois et gardé dans Ta stratégie — ta
   taille normale, compte par compte (eqProfil.taille ; un compte dont la Discipline fixe la taille reste en lecture seule), et
   l'arbre (la séquence à attendre d'office, par type de compte présent). Les − / + du plan ne valent que pour sa journée. */
function eqDepartHTML(){
  var C=EQ.ctx||{},I=C.infos||[],d=getUserData()||{},P=eqProfilEff(d),Pv=eqProfil(d),T=Pv&&Pv.taille&&typeof Pv.taille==='object'?Pv.taille:{},ct=eqContrat(P),acc=d.accounts||{};
  var max=8,ouv=!!EQ.depPlus,L=ouv||I.length<=max?I:I.slice(0,max);
  var SRC={'Ta stratégie':'réglée ici','Ton compte':'ton compte','Ton carnet':'ton carnet','Tes carnets':'tes carnets','Par défaut':'par défaut'};
  var lignes=L.map(function(i){
    var q=I.indexOf(i),a=acc[i.nom]||{},ne=eqE(i.nom),nm=eqNomCompte(i.nom),n=Math.max(1,i.base||1);
    var tete='<span class="eq-cj-lg"><i>'+((typeof fLogo==='function'&&fLogo(a.propFirm||'','sm'))||eqE(String(nm).slice(0,1)))+'</i></span><span class="eq-cj-n"><b>'+eqE(nm)+'</b><small>'+(i.sect==='demo'?eqDemoPil():eqE(EQ_PH[i.type]||''))+'</small></span>';
    if(i.baseSrc==='Ta discipline')return '<div class="eq-dep-l ro" role="group" aria-label="'+eqE(nm)+'">'+tete+'<span class="eq-dep-ro" data-tip="Ta Discipline fixe sa taille : elle se règle dans la Discipline.">'+eqE(eqClipU(i.base,ct))+' · fixée par ta Discipline</span></div>';
    return '<div class="eq-dep-l" role="group" aria-label="'+eqE(nm)+'">'+tete+'<div class="eq-cp-v">'
        +'<button type="button" data-f="dep-tn-'+q+'-m" data-n="'+ne+'" onclick="eqTaillePas(this.dataset.n,-1)" aria-label="'+eqE('Taille normale '+eqDe(nm)+' : '+eqClipU(Math.max(1,n-1),ct))+'"'+(n<=1?' disabled':'')+'>'+eqIco('moins')+'</button>'
        +'<input type="text" inputmode="numeric" data-f="dep-tn-'+q+'" data-n="'+ne+'" data-k="dep" value="'+n+'" onchange="eqTailleVal(this.dataset.n,this.value)" onkeydown="eqFleche(event,this)" aria-label="'+eqE('Taille normale '+eqDe(nm)+', en '+eqClipMot(2,ct))+'"/>'
        +'<button type="button" data-f="dep-tn-'+q+'-p" data-n="'+ne+'" onclick="eqTaillePas(this.dataset.n,1)" aria-label="'+eqE('Taille normale '+eqDe(nm)+' : '+eqClipU(Math.min(999,n+1),ct))+'"'+(n>=999?' disabled':'')+'>'+eqIco('plus')+'</button>'
        +'<span>'+eqClipMot(n,ct)+'</span>'
        +(T[i.nom]?'<button type="button" class="eq-cp-r" data-f="dep-tn-'+q+'-r" data-n="'+ne+'" onclick="eqTailleSet(this.dataset.n,null)" aria-label="Revenir à la taille de ton compte" data-tip="Revenir à la taille de ton compte">'+eqIco('retablir')+'</button>':EQ_RV)+'</div>'
      +'<em class="eq-dep-src'+(i.baseSrc==='Ta stratégie'?' ici':'')+'">'+eqE(SRC[i.baseSrc]||eqBaseMot(i.baseSrc))+'</em></div>';
  }).join('');
  var plus=I.length>max?'<button type="button" class="eq-cp-plusl" data-f="dep-plus" aria-expanded="'+ouv+'" onclick="eqDepPlusBascule()">'+(ouv?eqIco('moins')+'Replier':eqIco('plus')+'+ '+eqPlur(I.length-max,'compte'))+'</button>':'';
  var arbre='';
  if(EQ.auto.branche){
    var types=EQ_TYPES.filter(function(t){return I.some(function(i){return i.type===t})}),manq=types.length<EQ_TYPES.length;
    arbre='<section class="eq-dep-s ar" aria-labelledby="eq-dep-ah"><h3 id="eq-dep-ah">Ton arbre</h3><p>La séquence à attendre d’office, par type de compte. La journée peut te faire entrer plus tard.</p>'
      +'<div class="eq-arb-ls">'+eqArbreChoixHTML(eqArbreNet(P.arbre),types,'dep','eqArbreChoisir')+'</div>'
      +(manq?'<button type="button" class="eq-lien" data-f="dep-strat" onclick="eqStratOuvrir()">'+eqIco('reglage')+'Les autres types : dans Mes réglages</button>':'')+'</section>';
  }
  return '<p class="eq-dep-t">'+eqIco('info')+'<span>Chaque matin, Minotor part de là, puis réduit selon le compte et la journée. Les − / + du plan ne valent que pour '+eqCeJour()+'.</span></p>'
    +'<div class="eq-dep-g'+(arbre?'':' seul')+'"><section class="eq-dep-s" aria-labelledby="eq-dep-th"><h3 id="eq-dep-th">Ta taille normale</h3><p>Ta taille sur un jour sans prudence, compte par compte.</p>'
      +'<div class="eq-dep-ls">'+(lignes||'<p class="eq-cp-vide">Aucun compte visé.</p>')+'</div>'+plus+'</section>'+arbre+'</div>'
    +'<p class="eq-dep-p">'+eqIco('ok')+'Gardé dans Mes réglages.</p>';
}
function eqDepartBascule(){EQ.depOuv=!EQ.depOuv;eqRendre()}
function eqDepPlusBascule(){EQ.depPlus=!EQ.depPlus;eqRendre()}
// Depuis la fiche d'un voyant ou le chemin : le tableau revient, « Ton point de départ » s'ouvre, le focus sur son premier réglage.
function eqDepartVoir(){
  if(EQ.k<eqAuj())return;
  EQ.voir=null;EQ.voirRetour=null;EQ.mode='tab';EQ.chRev=false;EQ.depOuv=true;eqRendre();
  var z=document.getElementById('eq-dep');if(!z)return;
  try{z.scrollIntoView({block:'start',behavior:'auto'})}catch(_){}
  var b=z.querySelector(eqDoigt()?'button:not([disabled])':'input:not([disabled]),button:not([disabled])');if(b)try{b.focus({preventScroll:true})}catch(_){}
}
function eqComptesJourHTML(){
  var C=EQ.ctx||{},I=C.infos||[],acc=(getUserData()||{}).accounts||{},A=EQ.auto,S=eqScore(),N=eqEtNums(),f=EQ.f,act=eqActifs().length;
  var dit=act?'Minotor l’a préparé d’après ta journée. Ajuste avec − et + si tu veux : ça ne vaut que pour '+eqCeJour()+'.':'';
  if(!act)return '<section class="eq-cj eq-pl eq-et eq-e3'+(f.posee?' fait':'')+'" id="eq-cj-s" data-nav="eq-cj-s" aria-labelledby="eq-fh-cj">'
    +eqEtHHTML(N.plan,'eq-fh-cj','Ton plan',dit,!!f.posee)
    +'<p class="eq-cj-vide">'+eqIco('info')+'<span>Aucun compte actif : ton plan reste gardé pour la journée.</span></p>'
    +(S.v1?'':eqReponsesHTML(S))+eqFinHTML()+'</section>';
  var PR=null;try{PR=eqPlanReel(EQ.k)}catch(_){PR=null}
  var U=eqUnites(I).map(function(u){return u.g?u:{i:u.info,q:u.q,demo:u.demo}});
  // Six lignes sur ordinateur, quatre au téléphone ; au-delà, « N autres ».
  var max=eqMob()?4:6,ouv=!!EQ.cjOuv,L=ouv||U.length<=max?U:U.slice(0,max),cols=eqPlCols(),auj=EQ.k>=eqAuj();
  EQ.lots.tous=I.map(function(i){return i.nom});
  var lg=function(noms){var vus={},F=[];noms.forEach(function(n){var fi=String((acc[n]||{}).propFirm||''),k=fi.toLowerCase();if(!vus[k]){vus[k]=1;F.push(fi)}});
    return '<span class="eq-cj-lg'+(F.length>1?' pile':'')+'">'+F.slice(0,3).map(function(fi){return '<i>'+((typeof fLogo==='function'&&fLogo(fi,'sm'))||eqE(fi.slice(0,1).toUpperCase()||'?'))+'</i>'}).join('')+'</span>'};
  var reste=U.length-L.length,rv=!!EQ.repVoir,n=eqVises().length,dv=!!EQ.depOuv&&auj;
  var th='<div class="eq-pl-th" aria-hidden="true"><span>Compte</span>'+cols.map(function(c){return '<span data-tip="'+eqE(EQ_PL_COL[c].tip)+'">'+eqE(EQ_PL_COL[c].th)+'</span>'}).join('')+'<span class="f">Feu</span></div>';
  var em=eqE(eqPlur(I.length,'compte'))+(PR?'<span class="eq-cj-pr"> · plan tenu sur '+PR.tenus+' / '+PR.L.length+(PR.auj?' pour l’instant':'')+'</span>':'')+(n?'':' · aucun visé');
  var actions='<span class="eq-pl-act">'
    +(auj?'<button type="button" class="eq-pl-dep'+(dv?' on':'')+'" data-f="pl-dep" aria-expanded="'+dv+'" aria-controls="eq-dep" onclick="eqDepartBascule()" data-tip="Ce dont Minotor part chaque matin : ta taille normale'+(A.branche?' et ton arbre':'')+'">'+eqIco('reglage')+'<span>Ton point de départ</span><small>taille normale'+(A.branche?' · arbre':'')+'</small>'+eqIco('chevron')+'</button>':'')
    +'<button type="button" class="eq-cj-rep'+(rv?' on':'')+'" data-f="cj-rep" aria-expanded="'+rv+'" aria-controls="eq-cj-rep" onclick="eqRepVoir(!EQ.repVoir)" data-tip="Les comptes qui reçoivent ton plan quand tu le valides">'+eqIco('lien')
      +'<span>'+(n?'Comptes visés · '+n:'Choisir mes comptes')+'</span>'+eqIco('chevron')+'</button></span>';
  return '<section class="eq-cj eq-pl eq-et eq-e3'+(f.posee?' fait':'')+'" id="eq-cj-s" data-nav="eq-cj-s" aria-labelledby="eq-fh-cj">'
    +eqEtHHTML(N.plan,'eq-fh-cj','Ton plan, compte par compte',dit,!!f.posee,em,actions)
    +(auj?'<div class="eq-dep" id="eq-dep" role="region" aria-label="Ton point de départ"'+(dv?'':' hidden')+'>'+(dv?eqDepartHTML():'')+'</div>':'')
    +'<div class="eq-cj-rp" id="eq-cj-rep"'+(rv?'':' hidden')+'>'+(rv?eqReportHTML():'')+'</div>'
    +eqCtQHTML()+(S.v1?'':eqReponsesHTML(S))
    +(I.length&&cols.length?'<div class="eq-pl-tab" style="--nc:'+cols.length+'">'+th+(U.length>1?eqLotLigneHTML(cols,I.length):'')
      +'<div class="eq-cj-l" id="eq-cj-l">'+L.map(function(u,i){return eqSepDemoHTML(U,i,'cj')+eqPlLigneHTML(u,cols,PR,lg)}).join('')+'</div></div>':'')
    +(U.length>max?'<button type="button" class="eq-cp-plusl" data-f="cj-plus" aria-expanded="'+ouv+'" aria-controls="eq-cj-l" onclick="eqCjBascule()">'+(ouv?eqIco('moins')+'Replier':eqIco('plus')+reste+(reste>1?' autres':' autre'))+'</button>':'')
    +eqFinHTML()
  +'</section>';
}
function eqCjBascule(){EQ.cjOuv=!EQ.cjOuv;eqRendre()}
// « Choisir mes comptes » (du haut, ou de « Ton plan, compte par compte ») : la liste des comptes à viser s'ouvre, la page y va.
function eqRepVoir(ouvrir){
  var depuisHaut=ouvrir===undefined;EQ.repVoir=depuisHaut?true:!!ouvrir;eqRendre();
  if(depuisHaut){var s=document.getElementById('eq-cj-s');if(s)s.scrollIntoView({block:'start',behavior:eqCalme()?'auto':'smooth'});
    var b=document.querySelector('#eq [data-f="cj-rep"]');if(b)try{b.focus({preventScroll:true})}catch(_){}}
}

/* ── La fiche d'un voyant, en pleine page (choix de l'utilisateur, 16 octobre 2026 : « je pense que c'était mieux en pleine
   page ») : sous la barre du haut, « ‹ L'équation » (« ‹ Le chemin » quand on vient du chemin), la famille et son rang, les
   voyants en traits à la couleur de leur état (un clic y va) et ‹ › (← →) d'un paramètre à l'autre. Échap (ou « ‹ ») ramène où
   on était — le tableau à l'endroit quitté, le focus sur le voyant ; le chemin, à son étape. ── */
function eqVoir(id){
  if(!id)return;
  EQ.voir=id;EQ.nivOuv=null;eqRendre();
  setTimeout(function(){var h=document.querySelector('#eq [data-f="vf-x"]');if(h&&EQ.voir===id)try{h.focus({preventScroll:true})}catch(_){}},30);
}
function eqVoirFermer(){
  var id=EQ.voir;if(!id)return;EQ.voir=null;EQ.hAjout=null;
  var r=EQ.voirRetour;EQ.voirRetour=null;
  if(r&&r.mode==='pas'){EQ.mode='pas';EQ.pas=r.pas;eqRendre();eqChFocus();return}
  eqRendre();
  var b=document.getElementById('eq-vo-'+id);if(b)try{b.focus({preventScroll:true})}catch(_){}
}
function eqVoirDe(d){
  var L=eqVoOrdre(),i=L.indexOf(EQ.voir),j=i+d;if(i<0||j<0||j>=L.length)return;
  EQ.voir=L[j];EQ.hAjout=null;eqRendre();
  var b=document.querySelector('#eq [data-f="'+(d<0?'vf-prec':'vf-suiv')+'"]');if(b&&!b.disabled)try{b.focus({preventScroll:true})}catch(_){}
}
function eqVoirAller(id){if(!id||id===EQ.voir)return;EQ.voir=id;EQ.hAjout=null;eqRendre()}
// La barre de la fiche : le retour, la famille et le rang, les voyants en traits, ‹ ›.
function eqVfNavHTML(){
  var id=EQ.voir,L=eqVoOrdre(),i=L.indexOf(id),F=eqFam(id),rang=F.ids.indexOf(id),ch=EQ.voirRetour&&EQ.voirRetour.mode==='pas';
  var G=eqFamsVues().map(function(Fm){return '<div class="eq-chn-g'+(Fm===F?' on':'')+'" style="--eq-c:'+Fm.c+';--n:'+Fm.ids.length+'"><span class="eq-chn-l"><i aria-hidden="true"></i>'+eqE(Fm.nom)+'</span><span class="eq-chn-s">'
    +Fm.ids.map(function(x){var e=eqEtat(x),st=e.lock?{c:'h',t:'non négociable'}:e.conseil?{c:'h',t:e.indic?'une indication':'un conseil'}:e.niv==null?{c:'',t:'à régler'}:{c:'e-'+EQ_EC[e.niv],t:eqP(x).opts[e.niv]};
      return '<button type="button" class="'+(x===id?'now ':'')+st.c+'" data-f="vfp-'+x+'" data-id="'+x+'" onclick="eqVoirAller(this.dataset.id)" aria-label="'+eqE(eqP(x).name+' — '+st.t)+'" data-tip="'+eqE(eqP(x).name+' · '+st.t)+'"'+(x===id?' aria-current="page"':'')+'></button>'}).join('')
    +'</span></div>'}).join('');
  return '<nav class="eq-chn eq-vfn" aria-label="Les voyants">'
    +'<button type="button" class="eq-pil eq-retour" data-f="vf-x" onclick="eqVoirFermer()" aria-label="'+(ch?'Revenir au pas à pas':'Revenir à Ma stratégie')+' (Échap)" data-tip="'+(ch?'Revenir au pas à pas':'Revenir à Ma stratégie')+' (Échap)">'+eqIco('retourG')+'<span>'+(ch?'Pas à pas':'Ma stratégie')+'</span></button>'
    +'<div class="eq-chn-r" onscroll="eqRailOmbres(this)">'+G+'</div>'
    +'<span class="eq-vf-fam"><span>'+eqE(F.nom)+'</span>'+(F.ids.length>1?'<small>'+(rang+1)+' sur '+F.ids.length+'</small>':'')+'</span>'
    +'<span class="eq-vf-nav"><button type="button" class="eq-rond" data-f="vf-prec" onclick="eqVoirDe(-1)" aria-label="Paramètre précédent" data-tip="Précédent (←)"'+(i>0?'':' disabled')+'>‹</button>'
    +'<button type="button" class="eq-rond" data-f="vf-suiv" onclick="eqVoirDe(1)" aria-label="Paramètre suivant" data-tip="Suivant (→)"'+(i<L.length-1?'':' disabled')+'>›</button></span></nav>';
}
function eqVfHTML(fondu,ine){
  var id=EQ.voir;if(!id)return '';
  var F=eqFam(id),p=eqP(id);
  return '<main class="eq-vfp'+(fondu?' neuf':'')+'" id="eq-vf" aria-label="'+eqE(p.name)+'"'+(ine||'')+'>'
    +'<div class="eq-vf" style="--eq-c:'+F.c+'">'+(F.lock?eqLockHTML(id,true):eqTuileHTML(id,0,true))+'</div></main>';
}
// Une règle de la Discipline (même libellé) est-elle déjà là ?
function eqDscDeja(label){
  try{var x=String(label).trim().toLowerCase();return (typeof dscRegles==='function'?dscRegles():[]).some(function(r){return r&&String(r.label||'').trim().toLowerCase()===x})}catch(_){return false}
}
function eqNoteH(id,note,nom){
  return '<input class="eq-note" data-f="note-'+id+'" maxlength="240" value="'+eqE(note||'')+'" placeholder="Une note…" oninput="eqNote(\''+id+'\',this.value)" aria-label="Note sur '+eqE(nom)+'"/>';
}
function eqNoteBtn(id,nom){return '<button type="button" class="eq-note-b" data-id="'+id+'" onclick="eqNoteOuvre(this.dataset.id)" aria-label="Ajouter une note sur '+eqE(nom)+'">'+eqIco('plume')+'<span>Note</span></button>'}
function eqLockHTML(id,page){
  var p=eqP(id),T=EQ_LOCK_TXT[id],e=eqEtat(id),n=EQ.f.n[id]||{},M=EQ_META[id]||{},deja=eqDscDeja(T.dsc),v1=eqAncienne(EQ.f),ouv=!!(n.note||EQ.notes[id]);
  // La règle en clair ; ce qu'elle veut dire (« elle se lit au moment d'entrer… ») dans la bulle de son icône. Une fiche
  // d'autrefois garde visible le niveau qu'elle avait.
  var vieux=v1&&e.niv!=null;
  return '<div class="eq-t eq-lock'+(EQ.flash===id?' allume':'')+'" id="eq-t-'+id+'">'
    +'<span class="eq-lock-i" aria-hidden="true" data-tip="'+eqE(T.dit)+'">'+eqIco(M.i||'cadenas')+'</span>'
    +'<div class="eq-lock-c"><div class="eq-lock-h"><b>'+eqE(p.name)+'</b><span class="eq-lock-r">'+eqE(T.regle)+'</span></div>'
      +'<p class="eq-lock-s'+(vieux?'':' eq-sr')+'">'+eqE(T.dit)+(vieux?' Autrefois : '+eqE(p.opts[e.niv])+'.':'')+'</p>'
      +'<div class="eq-lock-a"><span class="eq-lock-tag">'+eqIco('ok')+eqE(T.exige)+'</span>'
        +(deja?'<span class="eq-lock-dsc">'+eqIco('bouclier')+'Dans ta Discipline</span>':'<button type="button" class="eq-lien" data-id="'+id+'" onclick="eqDscAjouter(this.dataset.id)">'+eqIco('plus')+'Ajouter à ma Discipline</button>')
        +(ouv?'':eqNoteBtn(id,p.name))+'</div>'
      +(ouv?eqNoteH(id,n.note,p.name):'')
    +'</div>'
    // En pleine page : où elle se lit, sur ta séquence (amplitude → dynamique → matelas, quatre fois).
    +(page?'<div class="eq-lu eq-lock-v">'+(typeof eqStEntreeVueHTML==='function'?eqStEntreeVueHTML().replace('Où elles se lisent','Où elle se lit'):'<p class="eq-lu-t">Où elle se lit : à chaque séquence</p>'+eqArbreHTML((eqProfilEff()||{}).arbre||{},{}))+'</div>':'')
  +'</div>';
}
/* Le contenu de la fiche d'un voyant, la même anatomie pour tous : l'en-tête (l'icône à la couleur de la famille, le nom, la
   source ou ta saisie — sa bulle dit d'où vient la donnée et son heure), la valeur en grand et sa pastille d'état ; puis
   « Lu pour toi » : l'instrument du cockpit et sa phrase ; les trois niveaux en sélecteur segmenté d'Apple (un conseil, une
   indication : une pastille, sans choix ; ta forme : ses trois piles) ; ce qui lui est propre (les comptes et leurs
   réglages, la macro composante par composante) ; enfin « Note » et « Détail » (le pourquoi en entier, d'où vient la
   donnée et son heure, les graphiques). */
function eqSeg3HTML(id,e,pre){
  var p=eqP(id);
  return '<div class="eq-seg3" role="radiogroup" aria-label="'+eqE('Le niveau : '+p.name)+'">'+p.opts.map(function(o,j){var on=e.niv===j;
    return '<button type="button" role="radio" aria-checked="'+on+'" class="eq-s3 n'+j+(on?' on':'')+'" data-f="'+pre+'-'+id+'-'+j+'" onclick="eqNivChoisir(\''+id+'\','+j+')">'
      // Dans le chemin, de grandes cartes : la touche, le symbole de l'état, le niveau et ce qu'il veut dire.
      +(pre==='ch'?'<kbd>'+(j+1)+'</kbd><i>'+(j===2?eqIco('ok'):j===1?'<b>!</b>':eqIco('x'))+'</i><span>'+eqE(o)+'</span><small>'+['contre toi','à surveiller','pour toi'][j]+'</small>'
        :'<i></i><span>'+eqE(o)+'</span>')+'</button>'}).join('')+'</div>';
}
function eqLuTitre(id,e,A){
  var auj=EQ.k===eqAuj(),p=eqP(id);
  if(e.man&&!e.ancien)return 'Ta saisie'+(A&&A.niv!=null?' · Minotor lisait « '+p.opts[A.niv]+' »':'');
  if(A&&(e.estAuto||e.conseil))return 'Lu pour toi'+(A.t&&auj?' · '+eqHM(A.t):'');
  return 'Ce que Minotor voit';
}
function eqTuileHTML(id,i,page){
  var p=eqP(id),e=eqEtat(id),M=EQ_META[id]||{},A=e.auto,cpt=EQ_CPT.indexOf(id)>=0,auj=EQ.k===eqAuj();
  var mx=id==='macro'&&A&&A.R&&A.R.C&&A.R.C.length>1,ouv=!!EQ.ouv[id],noteOuv=!!(e.note||EQ.notes[id]),cons=!!e.conseil;
  var cls='eq-t t-'+id+(cons?' conseil'+(e.indic?' indic':''):e.niv==null?' vide':' n'+e.niv)+(e.estAuto?' est-auto':'')+(e.man?' man':'')+(ouv?' ouv':'')+(EQ.flash===id?' allume':'');
  // D'où vient la donnée, et de quand : dans la bulle du badge, et en tête du détail.
  var srcT=(e.estAuto||!A||!A.src?'':'lecture : '+A.src)+(A&&A.t&&auj?(e.estAuto||!A.src?'':' · ')+'donnée de '+eqHM(A.t):'');
  var srcN=e.src||M.src||'Auto';
  var badge=e.estAuto||cons&&A?'<em class="eq-badge auto ic" role="img" aria-label="'+eqE('Lu automatiquement : '+srcN)+'" data-tip="'+eqE('Lu automatiquement ('+srcN+'). '+((A&&A.tip)||'Rempli depuis sa source')+(srcT?' — '+srcT:''))+'">'+eqIco('auto')+'<span class="eq-sr">'+eqE(srcN)+'</span></em>'
    :e.man&&A&&A.niv!=null?'<button type="button" class="eq-badge main" data-id="'+id+'" data-f="retour-'+id+'" onclick="eqRetour(this.dataset.id)" data-tip="Revenir à la lecture automatique ('+eqE(p.opts[A.niv])+')'+(srcT?' — '+eqE(srcT):'')+'">'+eqIco('retablir')+'<span>Ta saisie</span></button>'
    :e.ancien&&e.niv!=null?'<em class="eq-badge" data-tip="Écrit avant la refonte : le niveau est relu dans ton texte">Relu</em>':'';
  // La valeur clé et le pourquoi : l'automatique du moment, sinon ce qui a été enregistré. Une fiche d'autrefois montre ce
  // qui a été écrit, pas la lecture du jour.
  var vieux=!!e.ancien,cle=!vieux&&A&&A.cle&&A.cle.v?A.cle:null,pq=!vieux&&A&&A.pq?A.pq:(e.pq||(EQ.f.n[id]&&EQ.f.n[id].pq)||'');
  if(!cle&&e.val!=null&&e.val!=='')cle={v:eqE(eqValTxt(p,e.val)),s:'',html:true};
  if(id==='forme')cle=null;
  var nivT=e.niv==null?(id==='forme'?'À dire':'À régler'):p.opts[e.niv];
  var etat=e.indic?'<span class="eq-etat conseil indic" data-tip="Une indication sur le marché, pas une note : elle n’entre ni dans le score ni dans le feu."><i></i>Indication</span>'
    :cons?'<span class="eq-etat conseil" data-tip="Un conseil, pas une note : il n’entre pas dans le score."><i></i>Conseil</span>'
    :'<span class="eq-etat '+(e.niv==null?'vide':'n'+e.niv)+'"><i></i>'+eqE(nivT)+'</span>';
  var cleH='<div class="eq-t-cle">'+(cle?'<div class="eq-cv"><b>'+(cle.html?cle.v:eqE(cle.v))+'</b>'+(cle.s?'<span>'+eqE(cle.s)+'</span>':'')+'</div>'
      :id==='forme'?'<div class="eq-cv"><b>'+eqE(nivT)+'</b><span>'+eqE(e.niv==null?'seul toi peux la dire':EQ_FORME_DIT[e.niv][1])+'</span></div>':'<div class="eq-cv nul"></div>')
    +(id==='forme'?'':etat)+'</div>';
  // « Lu pour toi » : l'instrument du cockpit, en image.
  var ins=id==='forme'?'':eqInstrHTML(id),lu=ins?'<div class="eq-lu"><p class="eq-lu-t">'+eqE(eqLuTitre(id,e,A))+'</p>'+ins+'</div>':'';
  // Les niveaux : ta forme en trois piles ; un paramètre noté en sélecteur segmenté ; « Retirer ton niveau » pour un niveau
  // tapé à la main sans lecture automatique (le second clic d'autrefois).
  var retirer=!vieux&&e.man&&e.niv!=null&&!(A&&A.niv!=null);
  var niv=id==='forme'?eqFormeChoixHTML('vf'):cons?'':'<div class="eq-t-niv">'+eqSeg3HTML(id,e,'vf')
    +(retirer?'<button type="button" class="eq-n-x" data-f="vf-'+id+'-x" onclick="eqNivChoisir(\''+id+'\',-1)">'+eqIco('retablir')+'<span>Retirer ton niveau</span></button>':'')+'</div>';
  // Sans lecture automatique : la consigne reste en vue ; sinon le pourquoi attend « Détail ».
  var pqVide=!pq&&id!=='forme'&&!(vieux||A&&A.niv==null)&&!ins?'<p class="eq-pq vide">'+(cpt?'Pas encore de lecture automatique : règle le niveau, compte par compte.':'Pas de lecture automatique pour ce jour : règle le niveau.')+'</p>':'';
  var propre=cpt?eqLignesHTML(id):mx?eqMacroHTML(A.R):'';
  var mxL=mx?'<div class="eq-g-tit">Le contexte, composante par composante</div><ul class="eq-ch">'+A.R.C.filter(function(c){return c.id!=='annonces'&&(c.txt||c.indispo)}).map(function(c){
      return '<li><b>'+eqE(c.nom)+'</b><span>'+eqE(c.indispo?'indisponible':c.txt)+'</span></li>'}).join('')+'</ul>':'';
  var aDet=!!(pq||(A&&A.det));
  var det=aDet?'<div class="eq-det" id="eq-det-'+id+'"'+(ouv?'':' hidden')+'>'+(pq?'<p class="eq-pq">'+eqE(pq)+'</p>':'')
      +(srcT?'<p class="eq-t-src">'+eqIco('auto')+'<span>'+eqE(srcT)+'</span></p>':'')+mxL+(id==='position'&&A&&A.R?eqRangeHTML(A.R):'')+(A&&A.det||'')+'</div>':'';
  var pied=noteOuv&&!aDet?'':'<div class="eq-t-pied"><span class="eq-t-act">'+(noteOuv?'':eqNoteBtn(id,p.name))
      +(aDet?'<button type="button" class="eq-det-b'+(ouv?' on':'')+'" aria-expanded="'+ouv+'" aria-controls="eq-det-'+id+'" data-id="'+id+'" data-f="det-'+id+'" onclick="eqDetail(this.dataset.id)">'+eqIco('histo')+'<span>Détail</span>'+eqIco('chevron')+'</button>':'')+'</span></div>';
  var tete='<header class="eq-t-h"><span class="eq-t-i" data-tip="'+eqE(p.hint)+'">'+(id==='forme'?eqBattHTML(e.niv,24):eqIco(M.i||'cible'))+'</span><div class="eq-t-n"><b id="eq-tn-'+id+'">'+eqE(p.name)+'</b><span class="eq-t-hint">'+eqE(p.hint)+'</span></div>'+badge+'</header>';
  // En pleine page : la question à gauche (le nom, la valeur, les niveaux), ce que Minotor voit à droite (ta forme : ce qu'elle
  // fait au feu) ; dessous, sur toute la largeur, les comptes, « Note » et « Détail ».
  var droite=id==='forme'?eqFormeEffetHTML():lu;
  // La fiche du clip size, en pleine page : les comptes d'abord (leur taille se règle là, − / +) ; la note de ta taille (Trop gros ·
  // Standard · Prudent), qui suit la taille, vient dessous — un seul réglage en tête (31 octobre 2026).
  var nivBas=page&&id==='clipsize'&&!cons&&niv?'<div class="eq-t-niv2"><p class="eq-g-tit">La note de ta taille</p><p class="eq-d-p">Calculée d’après ta taille face au conseil ; à corriger si besoin.</p>'+niv+'</div>':'';
  var haut=page?'<div class="eq-t-top'+(droite?'':' seul')+'"><div class="eq-t-a">'+tete+cleH+(nivBas?'':niv)+pqVide+'</div>'+(droite?'<div class="eq-t-b">'+droite+'</div>':'')+'</div>':tete+cleH+lu+niv+pqVide;
  return '<article class="'+cls+(page?' page':'')+'" id="eq-t-'+id+'" style="--i:'+i+'" aria-labelledby="eq-tn-'+id+'">'
    +haut+propre+nivBas+pied+det
    +(noteOuv?eqNoteH(id,e.note,p.name):'')
  +'</article>';
}
// Ce que ta forme fait au feu, en image : pour chaque réponse, les feux encore possibles (en forme : les trois ; pas au top :
// le rouge et l'ambre ; pas en état : le rouge seul) ; la réponse du jour éclairée.
function eqFormeEffetHTML(){
  var e=eqEtat('forme');
  return '<div class="eq-lu eq-fe"><p class="eq-lu-t">Ce que ta forme fait au feu</p><ul>'+[2,1,0].map(function(j){
    var on=e.niv===j,l=function(c,ok){return '<i class="'+c+(ok?' ok':'')+'"></i>'};
    return '<li class="n'+j+(on?' on':'')+'">'+eqBattHTML(j,30)+'<b>'+eqE(EQ_FORME_P.opts[j])+'</b>'
      +'<span class="eq-fe-l" aria-hidden="true">'+l('r',1)+l('a',j>0)+l('v',j>1)+'</span>'
      +'<small>'+(j===2?'Le feu ne change pas':j===1?'Prudence au plus · demi-taille':'Stop · aucune entrée')+'</small></li>'}).join('')+'</ul>'
    +'<p class="eq-pq">Elle passe avant le feu, sans points : seul toi peux la dire.</p></div>';
}
// Un niveau choisi (la fiche, le chemin, ta forme dans le haut) : le niveau déjà coché ne change rien. Choisie dans le haut,
// ta forme laisse la place au feu : le focus passe au titre.
function eqNivChoisir(id,j){
  var e=eqEtat(id),a=document.activeElement,fo=a&&a.getAttribute?a.getAttribute('data-f'):null;
  if(j<0)eqNiv(id,e.niv);
  else if(e.niv!==j)eqNiv(id,j);
  else return;
  if(fo&&!document.querySelector('#eq [data-f="'+fo+'"]')){var h=document.querySelector('#eq [data-f="h-haut"]');if(h)try{h.focus({preventScroll:true})}catch(_){}}
}
// Le range d'hier, la nuit et le prix, sur une barre (la tuile « Où on se situe »).
function eqRangeHTML(R){
  var V=R.veille,N=R.nuit,p=R.prix,lo=Math.min(V.b,N?N.b:V.b,p),hi=Math.max(V.h,N?N.h:V.h,p),pad=(hi-lo)*.06||1,L=lo-pad,H=hi+pad;
  var x=function(q){return ((q-L)/(H-L)*100).toFixed(2)};
  return '<div class="eq-rg" role="img" aria-label="Le prix dans le range de la veille"><div class="eq-rg-b">'
      +'<i class="veille" style="left:'+x(V.b)+'%;width:'+(x(V.h)-x(V.b)).toFixed(2)+'%"></i>'
      +(N?'<i class="nuit" style="left:'+x(N.b)+'%;width:'+Math.max(.8,x(N.h)-x(N.b)).toFixed(2)+'%"></i>':'')
      +'<u style="left:'+x(V.c)+'%"></u><b style="left:'+x(p)+'%"></b></div>'
    +'<div class="eq-rg-e"><span>Plus bas d’hier<b>'+eqPx(V.b)+'</b></span><span class="c">Clôture<b>'+eqPx(V.c)+'</b></span><span class="h">Plus haut d’hier<b>'+eqPx(V.h)+'</b></span></div>'
    +(N?'<p class="eq-rg-n"><i></i>La nuit : '+eqPx(N.b)+' → '+eqPx(N.h)+' ('+eqPts(N.h-N.b,EQ.ctx&&EQ.ctx.mk)+')</p>':'')+'</div>';
}
// La macro en composantes : flèche, chiffre et couleur (vert = porteur pour le Nasdaq, rouge = pesant, blanc = neutre).
function eqMacroHTML(R){
  return '<div class="eq-mx">'+R.C.filter(function(c){return c.id!=='annonces'}).map(function(c){
    var fl=c.indispo||c.chiffre==null?'':c.chiffre>0?'hausse':c.chiffre<0?'baisse':'plat';
    return '<div class="eq-mxc '+(c.indispo?'indispo':c.sens||'')+(c.pesant?' pesant':'')+'" data-tip="'+eqE(c.txt||'')+'"><span class="eq-mxc-i">'+eqIco(fl||c.ico||'globe')+'</span>'
      +'<div><b>'+eqE(c.court2||c.nom)+'</b><em>'+eqE(c.val||'—')+'</em><small'+(c.indispo?'':' class="eq-sr"')+'>'+eqE(c.indispo?'indisponible':c.sous||c.txt||'')+'</small></div></div>'}).join('')+'</div>';
}
// Les lignes par compte (amplitude, heure, clip size, branche) : logo, nom, phase, saisie, conseil, niveau. Un groupe
// linké (deux comptes visés au moins) passe d'abord, en une ligne qui règle tous ses comptes ; puis les comptes seuls.
// Trois lignes au plus ; au-delà, « + N comptes » (et combien sont au rouge parmi eux).
function eqLignesHTML(id){
  var C=EQ.ctx||{infos:[]},A=EQ.auto[id],I=C.infos||[];
  if(!I.length)return '<p class="eq-cp-vide">Aucun compte actif : choisis tes comptes dans « Reporter sur ».</p>';
  var U=eqUnites(I);
  // Le clip size et la branche, qui se règlent le plus : six comptes en vue (31 octobre 2026) ; les autres, trois.
  var max=id==='clipsize'||id==='branche'?6:3,ouv=!!EQ.plus[id],L=ouv||U.length<=max?U:U.slice(0,max);
  var h=L.map(function(u,i){return eqSepDemoHTML(U,i)+(u.g?eqGrLigneHTML(id,u.g):eqCpLigneHTML(id,u.info,u.q))}).join('');
  if(U.length>max){
    var cach=[];U.slice(max).forEach(function(u){cach=cach.concat(u.g?u.g.m:[u.info.nom])});
    var rouges=cach.filter(function(n){return eqNivCompte(id,n)===0}).length;
    h+='<button type="button" class="eq-cp-plusl" data-id="'+id+'" data-f="plus-'+id+'" onclick="eqPlusComptes(this.dataset.id)" aria-expanded="'+ouv+'">'+(ouv?eqIco('moins')+'Replier'
      :eqIco('plus')+'+ '+cach.length+' compte'+(cach.length>1?'s':'')+(rouges&&!ouv?'<em>dont '+rouges+' au rouge</em>':''))+'</button>';
  }
  var qct=id==='clipsize'?eqCtQHTML():'';
  // Ce qui vaut pour les jours suivants : ta taille normale et l'arbre (« Ton point de départ »).
  var dep=(id==='clipsize'||id==='branche')&&EQ.k>=eqAuj()?'<button type="button" class="eq-lien eq-vf-dep" data-f="vf-dep" onclick="eqDepartVoir()">'+eqIco('reglage')+'Ton point de départ : taille normale'+(EQ.auto.branche?' et arbre':'')+'</button>':'';
  // Les comptes seuls se rangent en colonnes sur une tuile large ; un groupe prend toute la largeur.
  var seuls=L.filter(function(u){return !u.g}).length;
  return qct+'<div class="eq-cps" style="--n:'+Math.max(1,Math.min(seuls,3))+'">'+h+'</div>'+dep;
}
// La ligne d'un compte (q = son rang parmi les comptes visés : les identifiants des champs en dépendent).
// La source de la taille de base d'un compte, en mots (« ta discipline », « ta taille normale », « ton carnet »…).
function eqBaseMot(src){return src==='Ta stratégie'?'ta taille normale':String(src||'').toLowerCase()}
/* Les réglages d'un compte (le seuil d'amplitude, la taille, la branche) : la fiche d'un voyant (pre '') et « Ton plan, compte par
   compte » (pre 'pl') — mêmes gestes ; les data-f restent uniques dans la page (après un rendu, le focus revient à son équivalent).
   ↑ ↓ dans un champ : un cran (eqFleche). → {ctl, dit (ce qu'en dit la ligne), fort (une saisie : en vue), al (une alerte)} */
function eqCtlCompteHTML(id,info,q,pre){
  var C=EQ.ctx||{infos:[]},A=EQ.auto[id],nom=info.nom,r=A&&A.cpt&&A.cpt[nom],ne=eqE(nom),pl=pre==='pl',f=function(s){return (pre?pre+'-':'')+s};
  var na=eqE(eqNomCompte(nom)),ctl='',dit='',fort=false,al='';
  var tip=function(t){return pl?' data-tip="'+eqE(t)+'"':''};
  if(id==='amplitude'){
    // Le seuil dans l'unité du marché (des ticks pour le pétrole) ; − / + d'un pas du marché.
    var x=eqCptVal('amplitude',nom),man=x&&x.man,v=r?r.seuil:(man?x.val:''),mk=C.mk||eqMk(),un=mk.u==='ticks'?'ticks':'points',pd=eqPts(eqAmpPasDe(mk),mk),p0=eqAmpPasDe(mk);
    var vm=r?Math.max(p0,eqArr(Math.round((r.seuil-p0)/p0)*p0,mk.tick)):null,vp=r?eqArr(Math.round((r.seuil+p0)/p0)*p0,mk.tick):null;
    ctl='<div class="eq-cp-v"><button type="button" data-f="'+f('am-'+q+'-m')+'" data-n="'+ne+'" onclick="eqAmpPas(this.dataset.n,-1)" aria-label="'+(pl&&vm!=null?eqE('Moins '+pd+' : '+eqPts(vm,mk)):'Moins '+eqE(pd))+'"'+tip('Moins '+pd)+'>'+eqIco('moins')+'</button>'
      +'<input type="text" inputmode="decimal" data-f="'+f('am-'+q)+'" data-n="'+ne+'" data-k="cpt" data-id="amplitude" value="'+eqE(v===''?'':eqPts(v,mk,{nu:true}).replace(/\s/g,''))+'" placeholder="—" onchange="eqAmpVal(this.dataset.n,this.value)" onkeydown="eqFleche(event,this)" aria-label="Seuil d’amplitude '+eqDe(na)+' en '+un+'"/>'
      +'<button type="button" data-f="'+f('am-'+q+'-p')+'" data-n="'+ne+'" onclick="eqAmpPas(this.dataset.n,1)" aria-label="'+(pl&&vp!=null?eqE('Plus '+pd+' : '+eqPts(vp,mk)):'Plus '+eqE(pd))+'"'+tip('Plus '+pd)+'>'+eqIco('plus')+'</button><span>'+eqUnite(mk)+'</span>'
      +(man?'<button type="button" class="eq-cp-r" data-f="'+f('am-'+q+'-r')+'" data-n="'+ne+'" onclick="eqCptRetour(\'amplitude\',this.dataset.n)" aria-label="Revenir au seuil conseillé" data-tip="Revenir au seuil conseillé'+(r?' ('+eqPts(r.auto,mk)+')':'')+'">'+eqIco('retablir')+'</button>':'')+'</div>';
    // Le calcul de son seuil (« base 60 × semaine normale 1,04 × live 1,2 »), ou ta saisie face au conseil.
    dit=r?(man?'Ta saisie · conseil '+eqPts(r.auto,mk)+(r.sous?', plus bas que le conseil':''):eqSeuilTxt(r.x,info.type,mk,{sans:true}))+(r.moy!=null?' · '+eqNum(r.moy,1)+' mouv./séance':''):'';
    fort=!!man;
  }else if(id==='clipsize'){
    var y=eqCptVal('clipsize',nom),manC=y&&y.man;
    var ctU=A&&A.ct,ctS=ctU==='micro'?'micro':ctU==='mini'?'mini':'contrat',c0=r?r.clip:0;
    ctl='<div class="eq-cp-v"><button type="button" data-f="'+f('cl-'+q+'-m')+'" data-n="'+ne+'" onclick="eqClipPas(this.dataset.n,-1)" aria-label="'+(pl&&r?eqE('Un '+ctS+' de moins : '+(c0>1?eqClipU(c0-1,ctU):'aucune entrée')):'Un '+ctS+' de moins')+'"'+(pl&&r&&c0<=0?' disabled':'')+tip('Un '+ctS+' de moins')+'>'+eqIco('moins')+'</button>'
      +'<input type="text" inputmode="numeric" data-f="'+f('cl-'+q)+'" data-n="'+ne+'" data-k="cpt" data-id="clipsize" value="'+eqE(r?r.clip:(manC?y.val:''))+'" placeholder="—" onchange="eqClipVal(this.dataset.n,this.value)" onkeydown="eqFleche(event,this)" aria-label="'+(pl?'Taille du jour '+eqDe(na)+', en '+eqE(eqClipMot(2,ctU)):'Clip size du jour '+eqDe(na))+'"/>'
      +'<button type="button" data-f="'+f('cl-'+q+'-p')+'" data-n="'+ne+'" onclick="eqClipPas(this.dataset.n,1)" aria-label="'+(pl&&r?eqE('Un '+ctS+' de plus : '+eqClipU(c0+1,ctU)):'Un '+ctS+' de plus')+'"'+tip('Un '+ctS+' de plus')+'>'+eqIco('plus')+'</button><span>'+eqClipMot(r?r.clip:1,ctU)+'</span>'
      +(manC?'<button type="button" class="eq-cp-r" data-f="'+f('cl-'+q+'-r')+'" data-n="'+ne+'" onclick="eqCptRetour(\'clipsize\',this.dataset.n)" aria-label="Revenir au conseil" data-tip="Revenir au conseil'+(r?' ('+r.conseil+')':'')+'">'+eqIco('retablir')+'</button>':'')+'</div>';
    fort=!!manC;
    dit=r?(manC?'Ta saisie · ':'')+'conseil '+eqClipConseil(r.conseil,ctU)+(r.enMicro&&ctU==='mini'?' (en micro : '+r.enMicro+')':'')+(r.micro&&r.conseil===0&&r.clip===1?' · le plus petit contrat':'')+' · base '+r.base+(info.baseSrc?' ('+eqBaseMot(info.baseSrc)+')':''):'';
  }else if(id==='branche'){
    // La branche à attendre aujourd'hui, pour ce compte : le conseil, modifiable d'un cran (− / +), ↺ le rend ; pas de note.
    // Dans le plan, en court (« Attends T2 », « Attends T4+ ») dans une capsule grise ; chaque bouton dit la branche visée.
    var bv=r?(r.au?5:r.conseil):0,txB=function(t){return t>4?'T4 ou au-delà':'T'+t},att=pl?'eq-pl-att':'eq-cp-att';
    var labM=pl&&r?(r.stop?'Choisir quand même une branche : '+txB(Math.max(1,Math.min(5,r.brut||1))):'Plus tôt : '+txB(Math.max(1,bv-1))):r&&r.stop?'Choisir quand même une branche':'Une branche plus tôt';
    var labP=pl&&r&&!r.stop?'Plus tard : '+txB(Math.min(5,bv+1)):'Une branche plus tard';
    // Un jour de stop : « Aucune entrée », et « − » pour choisir quand même sa branche (la plus tôt d'abord : celle qu'il
    // attendrait sans le stop).
    ctl=!r?'':r.stop?'<div class="eq-cp-v eq-cp-br"><button type="button" data-f="'+f('br-'+q+'-m')+'" data-n="'+ne+'" onclick="eqBrPas(this.dataset.n,-1)" aria-label="'+eqE(labM)+'" data-tip="Journée au stop : choisis quand même ta branche">'+eqIco('moins')+'</button>'
        +'<span class="'+att+' stop">Aucune entrée</span><button type="button" aria-label="Une branche plus tard" disabled>'+eqIco('plus')+'</button></div>'
      :'<div class="eq-cp-v eq-cp-br"><button type="button" data-f="'+f('br-'+q+'-m')+'" data-n="'+ne+'" onclick="eqBrPas(this.dataset.n,-1)" aria-label="'+eqE(labM)+'"'+(bv<=1?' disabled':'')+tip('Plus tôt')+'>'+eqIco('moins')+'</button>'
        +'<span class="'+att+(r.man?' man':'')+'">Attends <b>'+eqE(pl?eqBrCourt(r).replace(/^aucune$/,'—'):eqBrConseil(r))+'</b></span>'
        +'<button type="button" data-f="'+f('br-'+q+'-p')+'" data-n="'+ne+'" onclick="eqBrPas(this.dataset.n,1)" aria-label="'+eqE(labP)+'"'+(bv>=5?' disabled':'')+tip('Plus tard (plus sûr)')+'>'+eqIco('plus')+'</button>'
        +(r.man?'<button type="button" class="eq-cp-r" data-f="'+f('br-'+q+'-r')+'" data-n="'+ne+'" onclick="eqCptRetour(\'branche\',this.dataset.n)" aria-label="Revenir au conseil" data-tip="Revenir au conseil ('+eqE(r.cons.stop?'aucune entrée, journée au stop':r.cons.au?'T4 ou au-delà':'T'+r.cons.conseil)+')">'+eqIco('retablir')+'</button>':'')+'</div>';
    dit=r?r.court.join(' · '):'';fort=!!(r&&r.man);
  }
  return {ctl:ctl,dit:dit,fort:fort,al:al};
}
function eqCpLigneHTML(id,info,q){
  var acc=(getUserData()||{}).accounts||{};
  var nom=info.nom,a=acc[nom]||{},nv=eqNivCompte(id,nom);
  var tete='<div class="eq-cp-n"><span class="eq-cp-lg">'+(fLogo(a.propFirm||'','sm')||'<i>'+eqE(String(eqNomCompte(nom)).slice(0,2))+'</i>')+'</span><b>'+eqE(eqNomCompte(nom))+'</b>'+(info.sect==='demo'?eqDemoPil():'<em class="eq-ph '+info.type+'">'+EQ_PH[info.type]+'</em>')+'</div>';
  var ctl='',dit='',fort=false,al='',r=EQ.auto[id]&&EQ.auto[id].cpt&&EQ.auto[id].cpt[nom];
  if(id==='amplitude'||id==='clipsize'||id==='branche'){var X=eqCtlCompteHTML(id,info,q,'');ctl=X.ctl;dit=X.dit;fort=X.fort;al=X.al}
  else if(id==='heure'){
    var W=info.fen,ad=EQ.hAjout===nom;
    ctl='<div class="eq-cp-h">'+(W.length?W.map(function(w){return '<span class="eq-cp-w'+(w.regle?' regle':'')+'">'+eqE(w.t)+(w.regle||info.exc?'':'<button type="button" data-n="'+eqE(nom)+'" data-de="'+eqE(w.de0)+'" data-a="'+eqE(w.a0)+'" onclick="eqHeureSuppr(this.dataset.n,this.dataset.de,this.dataset.a)" aria-label="Retirer '+eqE(w.t)+'">×</button>')+'</span>'}).join('')
        :eqFenDef().L.map(function(w){return '<span class="eq-cp-w def">'+eqE(w.t)+'</span>'}).join(''))
      +(ad?'<span class="eq-cp-add"><input type="time" data-f="hd-'+q+'" id="eq-hd-'+q+'" aria-label="Début (heure de Paris)"/><em>→</em><input type="time" data-f="ha-'+q+'" id="eq-ha-'+q+'" aria-label="Fin (heure de Paris)"/>'
          +'<button type="button" class="eq-pil" data-n="'+eqE(nom)+'" data-q="'+q+'" onclick="eqHeureAjout(this.dataset.n,this.dataset.q)">'+eqIco('ok')+'Ajouter</button><button type="button" class="eq-cp-r" onclick="eqHeureAnnule()" aria-label="Annuler">'+eqIco('x')+'</button></span>'
        :(info.exc?'':'<button type="button" class="eq-cp-plus" data-n="'+eqE(nom)+'" onclick="eqHeureOuvre(this.dataset.n)" aria-label="Ajouter une fenêtre horaire">'+eqIco('plus')+'</button>'))+'</div>';
    var rr=r||{};
    dit=!W.length?'Pas d’horaire dans ta Discipline : tes heures ('+eqMin1(eqFenDef().nom)+')':info.fenSrc==='regle'?'Règle de ta Discipline, pour tous les comptes':info.exc?'Exception du '+EQ_JN[eqDow(EQ.k)]+' (Discipline)':'';
    if(rr.assez===false)dit+=(dit?' · ':'')+'peu de trades : le début de tes heures fait foi';
    else if(rr.srcT==='tous')dit+=(dit?' · ':'')+'d’après tous tes carnets';
    // Une annonce forte pendant la fenêtre reste en vue.
    if(rr.dans&&rr.dans.length)al=rr.dans.map(function(e){return String(e.titre).replace(/\s+m\/m$/i,'')+' à '+e.hm+' pendant ta fenêtre'+(rr.marge?' : flat de '+eqHm(e.m-rr.marge)+' à '+eqHm(e.m+rr.marge):'')}).join(' · ');
  }
  var nvT=eqEstConseil(id,EQ.f)?'Conseil':nv==null?'à régler':eqP(id).opts[nv];
  // Le calcul en bulle sur le nom (lu aussi par un lecteur d'écran) ; en vue, seulement ce qui demande l'attention.
  if(dit&&!fort)tete=tete.replace('<div class="eq-cp-n">','<div class="eq-cp-n" data-tip="'+eqE(dit)+'">');
  var sH=fort?(dit?'<small class="eq-cp-s">'+eqE(dit)+'</small>':''):dit||al?'<small class="eq-cp-s'+(al?' al':' eq-sr')+'">'+(dit?al?'<span class="eq-sr">'+eqE(dit)+' · </span>':eqE(dit):'')+(al?eqE(al):'')+'</small>':'';
  // Une ligne sur une ligne quand elle a la place ; en petite carte sinon (sa propre largeur décide).
  return '<div class="eq-cp'+(nv!=null?' n'+nv:'')+'"><div class="eq-cp-in">'+tete+ctl+'<i class="eq-cp-d'+(nv!=null?' n'+nv:'')+'" role="img" aria-label="'+eqE(nvT)+'" data-tip="'+eqE(nvT)+'"></i>'+sH+'</div></div>';
}
/* ── Les groupes linkés (data.liens) parmi les comptes visés, deux comptes au moins : amplitude, heure, clip size et branche
   s'y règlent pour tout le groupe d'un coup (choix de l'utilisateur, 14 octobre 2026 : « quand j'ai des comptes linkés,
   avoir la possibilité de changer des paramètres du risque pour un groupe directement »). Des comptes tradés ensemble
   (le même CSV va dans chacun) prennent la même valeur : − / + partent de la valeur commune — sinon de la plus prudente
   de ses comptes (la plus petite taille, le plus grand seuil, la branche la plus tardive) — et règlent tous ses comptes
   sur la même ; une valeur tapée de même ; ↺ rend à chacun son conseil. Ce sont des saisies par compte (la fiche du jour
   ne change pas de forme) : le report, l'avis et le Mode Trading les lisent comme avant. Ses comptes se déplient dessous,
   chacun réglable à part. gi = le rang du groupe (pour les identifiants). ── */
function eqGroupesLk(I){
  var d=getUserData()||{},L=[];
  var rang={};(I||[]).forEach(function(info,i){rang[info.nom]=i});
  // Chaque groupe dans son monde : un groupe qui mêlerait comptes réels et comptes démo se scinde (outils/demo/, dmopLiens).
  if(typeof dmopLiens==='function')L=dmopLiens(function(n){return rang[n]!=null},d).map(function(g){return {id:g.id,nom:g.nom,comptes:g.m,demo:g.demo}});
  else try{L=typeof lkListe==='function'?lkListe(d):(d.liens||[])}catch(_){L=[]}
  return L.map(function(l){
      var m=(l.comptes||[]).filter(function(n,i,t){return rang[n]!=null&&t.indexOf(n)===i}).sort(function(a,b){return rang[a]-rang[b]});
      return {id:String(l.id),nom:String(l.nom||'').trim()||'Groupe linké',m:m,demo:!!l.demo}})
    .filter(function(g){return g.m.length>=2}).sort(function(a,b){return rang[a.m[0]]-rang[b.m[0]]})
    .map(function(g,gi){g.gi=gi;return g});
}
/* Les lignes d'une liste par compte (eqLignesHTML, tes comptes aujourd'hui) : les groupes linkés, puis les comptes seuls ; les
   comptes démo à part, après les comptes réels (leur rangée commence par la pastille « Démo », eqSepDemoHTML). */
function eqUnites(I){
  var G=eqGroupesLk(I),dans={},U=[];
  G.forEach(function(g){g.m.forEach(function(n){dans[n]=1});U.push({g:g,demo:g.demo})});
  I.forEach(function(info,q){if(!dans[info.nom])U.push({info:info,q:q,demo:info.sect==='demo'})});
  return U.filter(function(u){return !u.demo}).concat(U.filter(function(u){return u.demo}));
}
// Avant la première ligne démo (quand des comptes réels la précèdent) : « Démo · tes comptes démo ».
function eqSepDemoHTML(U,i,cls){
  if(!U[i]||!U[i].demo||!i||U[i-1].demo)return '';
  var n=U.slice(i).reduce(function(x,u){return x+(u.g?u.g.m.length:1)},0);
  return '<p class="eq-sep-dm'+(cls?' '+cls:'')+'">'+eqDemoPil()+'<span>'+eqPlur(n,'compte démo','comptes démo')+' · ton entraînement</span></p>';
}
function eqGrDe(gid){return eqGroupesLk(EQ.ctx&&EQ.ctx.infos||[]).find(function(g){return g.id===gid})||null}
// Clip size et branche se partagent une rangée : un groupe s'y déplie (ou se replie) des deux côtés à la fois.
function eqGrCle(id,gid){return (id==='clipsize'||id==='branche'?'cb':id)+'|'+gid}
function eqGrBascule(id,gid){var k=eqGrCle(id,gid);EQ.grOuv[k]=!EQ.grOuv[k];eqRendre()}
function eqGrLigneHTML(id,g){
  var I=(EQ.ctx&&EQ.ctx.infos)||[],acc=(getUserData()||{}).accounts||{},n=g.m.length,gi=g.gi;
  var nvs=g.m.map(function(nom){return eqNivCompte(id,nom)}).filter(function(v){return v!=null}),nv=nvs.length?Math.min.apply(null,nvs):null;
  var ouv=!!EQ.grOuv[eqGrCle(id,g.id)],reg='eq-gm-'+id+'-'+gi;
  // L'en-tête : les logos (une fois par firme, trois au plus), le nom du groupe, le nombre de comptes ; un clic les déplie.
  var vus={},F=[];g.m.forEach(function(nom){var f=String((acc[nom]||{}).propFirm||''),k=f.toLowerCase();if(!vus[k]){vus[k]=1;F.push(f)}});
  var tete='<button type="button" class="eq-cp-n eq-gr-h" aria-expanded="'+ouv+'" aria-controls="'+reg+'" data-f="gh-'+id+'-'+gi+'" data-g="'+eqE(g.id)+'" onclick="eqGrBascule(\''+id+'\',this.dataset.g)"'
      +' aria-label="'+eqE(g.nom+', groupe linké de '+n+(g.demo?' comptes démo':' comptes')+' : '+(ouv?'replier':'voir')+' ses comptes')+'">'
    +'<span class="eq-cp-lg pile">'+F.slice(0,3).map(function(f){return '<i>'+(fLogo(f,'sm')||eqE(f.slice(0,2)||'?'))+'</i>'}).join('')+'</span>'
    +'<b>'+eqE(g.nom)+'</b>'+(g.demo?eqDemoPil():'')+'<em class="eq-gr-nb">'+eqIco('lien')+n+' comptes</em><span class="eq-gr-ch">'+eqIco('chevron')+'</span></button>';
  var x=eqGrCtl(id,g),nvT=eqEstConseil(id,EQ.f)?'Conseil':nv==null?'à régler':eqP(id).opts[nv]+(nvs.length>1?' (le plus faible du groupe)':''),xf=/^Ta saisie/.test(x.dit||'');
  if(x.dit&&!xf)tete=tete.replace('<button type="button" class="eq-cp-n eq-gr-h"','<button type="button" class="eq-cp-n eq-gr-h" data-tip="'+eqE(x.dit)+'"');
  var mb='<div class="eq-gr-m" id="'+reg+'" role="group" aria-label="'+eqE('Les '+n+' comptes '+eqDe(g.nom))+'"'+(ouv?'':' hidden')+'>'
    +(ouv?g.m.map(function(nom){var q=I.findIndex(function(i){return i.nom===nom});return q<0?'':eqCpLigneHTML(id,I[q],q)}).join(''):'')+'</div>';
  return '<div class="eq-cp grp'+(nv!=null?' n'+nv:'')+(ouv?' ouvert':'')+'"><div class="eq-cp-in">'+tete+x.ctl
    +'<i class="eq-cp-d'+(nv!=null?' n'+nv:'')+'" role="img" aria-label="'+eqE(nvT)+'" data-tip="'+eqE(nvT)+'"></i>'
    +(x.dit?'<small class="eq-cp-s'+(xf?'':' eq-sr')+'">'+eqE(x.dit)+'</small>':'')+'</div>'+mb+'</div>';
}
// Le réglage d'un groupe et sa phrase : la valeur commune (sinon l'écart, « 1–3 »), le conseil de ses comptes.
function eqGrCtl(id,g){
  var C=EQ.ctx||{},A=EQ.auto[id],I=C.infos||[],n=g.m.length,gi=g.gi,ge=eqE(g.id),pour=', pour les '+n+' comptes du groupe';
  var R=g.m.map(function(nom){return A&&A.cpt&&A.cpt[nom]||null}).filter(Boolean);
  var man=g.m.filter(function(nom){var x=eqCptVal(id,nom);return x&&x.man}).length;
  var qui=man===n?'Ta saisie pour ses '+n+' comptes':man?'Ta saisie sur '+man+' de ses '+n+' comptes':'Pour ses '+n+' comptes';
  var mn=function(L){return Math.min.apply(null,L)},mx=function(L){return Math.max.apply(null,L)};
  var bt=function(d,lab,dis){return '<button type="button" data-f="g'+gi+'-'+id+(d<0?'-m':'-p')+'" data-g="'+ge+'" onclick="eqGrPas(\''+id+'\',this.dataset.g,'+d+')" aria-label="'+eqE(lab+pour)+'"'+(dis?' disabled':'')+'>'+eqIco(d<0?'moins':'plus')+'</button>'};
  var ret=man?'<button type="button" class="eq-cp-r" data-f="g'+gi+'-'+id+'-r" data-g="'+ge+'" onclick="eqGrRetour(\''+id+'\',this.dataset.g)" aria-label="Revenir au conseil de chaque compte du groupe" data-tip="Revenir au conseil de chaque compte">'+eqIco('retablir')+'</button>':'';
  if(id==='heure')return eqGrHeureCtl(g);
  if(!R.length)return {ctl:'',dit:''};
  if(id==='clipsize'){
    var ct=A.ct,ctS=ct==='micro'?'micro':ct==='mini'?'mini':'contrat',V=R.map(function(r){return r.clip||0}),a=mn(V),b=mx(V),eg=a===b;
    var Cs=R.map(function(r){return r.conseil||0}),ca=mn(Cs),cb=mx(Cs);
    return {ctl:'<div class="eq-cp-v">'+bt(-1,'Un '+ctS+' de moins',eg&&a<=0)
        +'<input type="text" inputmode="numeric" data-f="g'+gi+'-cl" data-g="'+ge+'" data-k="grp" data-id="clipsize" value="'+(eg?a:'')+'" placeholder="'+(eg?'—':a+'–'+b)+'" onchange="eqGrVal(\'clipsize\',this.dataset.g,this.value)" onkeydown="eqFleche(event,this)" aria-label="'+eqE('Clip size du jour'+pour+(eg?'':', aujourd’hui de '+a+' à '+b))+'"/>'
        +bt(1,'Un '+ctS+' de plus',eg&&b>=999)+'<span>'+eqClipMot(b,ct)+'</span>'+ret+'</div>',
      dit:qui+' · '+(ca===cb?'conseil '+eqClipConseil(ca,ct):'conseils de '+ca+' à '+eqClipU(cb,ct))+(eg?'':' · − / + les alignent')};
  }
  if(id==='amplitude'){
    var mk=C.mk||eqMk(),un=mk.u==='ticks'?'ticks':'points',pd=eqPts(eqAmpPasDe(mk),mk),PN=function(v){return eqPts(v,mk,{nu:true}).replace(/\s/g,'')};
    var S=R.map(function(r){return r.seuil||0}),sa=mn(S),sb=mx(S),eg2=sa===sb,Au=R.map(function(r){return r.auto||0}),aa=mn(Au),ab=mx(Au);
    return {ctl:'<div class="eq-cp-v">'+bt(-1,'Moins '+pd,eg2&&sa<=eqAmpPasDe(mk))
        +'<input type="text" inputmode="decimal" data-f="g'+gi+'-am" data-g="'+ge+'" data-k="grp" data-id="amplitude" value="'+(eg2?eqE(PN(sa)):'')+'" placeholder="'+(eg2?'—':eqE(PN(sa)+'–'+PN(sb)))+'" onchange="eqGrVal(\'amplitude\',this.dataset.g,this.value)" onkeydown="eqFleche(event,this)" aria-label="'+eqE('Seuil d’amplitude en '+un+pour+(eg2?'':', aujourd’hui de '+PN(sa)+' à '+PN(sb)))+'"/>'
        +bt(1,'Plus '+pd)+'<span>'+eqUnite(mk)+'</span>'+ret+'</div>',
      dit:qui+' · '+(aa===ab?'conseil '+eqPts(aa,mk):'conseils de '+PN(aa)+' à '+eqPts(ab,mk))+(eg2?'':' · − / + les alignent')};
  }
  if(id==='branche'){
    var tx=function(t){return t>4?'T4+':'T'+t},tl=function(t){return t>4?'T4 ou au-delà':'T'+t};
    var B=R.map(function(r){return r.stop?0:r.au?5:r.conseil}),non=B.filter(function(v){return v>0}),tous=!non.length,ba=tous?0:mn(non),bb=tous?0:mx(non),eg3=non.length===B.length&&ba===bb;
    // Le conseil de chacun (le sien même quand une branche est choisie à la main) : « T2 », « T2 → T3 », ou aucune entrée.
    var K=R.map(function(r){var c=r.man&&r.cons?r.cons:r;return c.stop?0:c.au?5:c.conseil}),kn=K.filter(function(v){return v>0});
    var cons=!kn.length?'conseil : aucune entrée, journée au stop':(mn(kn)===mx(kn)?'conseil '+tl(mn(kn)):'conseils '+tx(mn(kn))+' → '+tx(mx(kn)))+(kn.length<K.length?' (aucune entrée pour '+(K.length-kn.length)+')':'');
    var ctl=tous?'<div class="eq-cp-v eq-cp-br">'+bt(-1,'Choisir quand même une branche')+'<span class="eq-cp-att stop">Aucune entrée</span><button type="button" aria-label="Une branche plus tard" disabled>'+eqIco('plus')+'</button>'+ret+'</div>'
      :'<div class="eq-cp-v eq-cp-br">'+bt(-1,'Une branche plus tôt',eg3&&ba<=1)+'<span class="eq-cp-att'+(man?' man':'')+'">Attends <b>'+eqE(ba===bb?tl(ba):tx(ba)+' → '+tx(bb))+'</b></span>'+bt(1,'Une branche plus tard',eg3&&bb>=5)+ret+'</div>';
    return {ctl:ctl,dit:qui+' · '+cons+(!tous&&non.length<B.length?' · '+(B.length-non.length)+' sans branche (journée au stop)':'')+(!tous&&!eg3?' · − / + les alignent':'')};
  }
  return {ctl:'',dit:''};
}
// Les fenêtres d'un groupe : les mêmes pour tous ses comptes (× les retire de chacun), sinon celles qu'ils ont en commun et
// « Selon le compte » ; « + » en ajoute une à chacun (dans ta Discipline).
function eqGrHeureCtl(g){
  var I=(EQ.ctx&&EQ.ctx.infos)||[],gi=g.gi,ge=eqE(g.id),n=g.m.length;
  var Ig=g.m.map(function(nom){return I.find(function(i){return i.nom===nom})}).filter(Boolean);if(!Ig.length)return {ctl:'',dit:''};
  var cle=function(i){return i.fenSrc+'|'+(i.exc?1:0)+'|'+i.fen.map(function(w){return w.t}).join(',')};
  var memes=Ig.every(function(i){return cle(i)===cle(Ig[0])}),aucun=Ig.every(function(i){return !i.fen.length}),tousExc=Ig.every(function(i){return i.exc});
  var chip=function(w,x){return '<span class="eq-cp-w'+(w.regle?' regle':'')+'">'+eqE(w.t)+(x?'<button type="button" data-g="'+ge+'" data-de="'+eqE(w.de0)+'" data-a="'+eqE(w.a0)+'" onclick="eqGrHeureSuppr(this.dataset.g,this.dataset.de,this.dataset.a)" aria-label="'+eqE('Retirer '+w.t+' des '+n+' comptes du groupe')+'">×</button>':'')+'</span>'};
  var W,src;
  if(aucun){W=eqFenDef().L.map(function(w){return '<span class="eq-cp-w def">'+eqE(w.t)+'</span>'}).join('');src='pas d’horaire dans ta Discipline : tes heures ('+eqMin1(eqFenDef().nom)+')'}
  else if(memes){var i0=Ig[0];W=i0.fen.map(function(w){return chip(w,!w.regle&&!i0.exc)}).join('');
    src=i0.fenSrc==='regle'?'règle de ta Discipline, pour tous les comptes':i0.exc?'exception du '+EQ_JN[eqDow(EQ.k)]+' (Discipline)':'tes horaires de la Discipline'}
  else{
    // Les fenêtres que tous ses comptes ont (et qu'on peut retirer), puis le reste, compte par compte, en bulle.
    var com=(Ig.find(function(i){return i.fen.length})||Ig[0]).fen.filter(function(w){return !w.regle&&Ig.every(function(i){return !i.exc&&i.fenSrc==='compte'&&i.fen.some(function(v){return v.t===w.t})})});
    var tip=Ig.map(function(i){return eqNomCompte(i.nom)+' : '+(i.fen.length?i.fen.map(function(w){return w.t}).join(', '):'tes heures')}).join(' · ');
    W=com.map(function(w){return chip(w,true)}).join('')+'<span class="eq-cp-w def" data-tip="'+eqE(tip)+'">Selon le compte</span>';
    src='horaires différents selon le compte'+(com.length?' (en commun : '+com.map(function(w){return w.t}).join(', ')+')':'');
  }
  var ad=EQ.hAjoutG===g.id;
  var add=ad?'<span class="eq-cp-add"><input type="time" data-f="ghd-'+gi+'" id="eq-hd-g'+gi+'" aria-label="Début (heure de Paris)"/><em>→</em><input type="time" data-f="gha-'+gi+'" id="eq-ha-g'+gi+'" aria-label="Fin (heure de Paris)"/>'
      +'<button type="button" class="eq-pil" data-g="'+ge+'" onclick="eqGrHeureAjout(this.dataset.g)">'+eqIco('ok')+'Ajouter</button><button type="button" class="eq-cp-r" onclick="eqHeureAnnule()" aria-label="Annuler">'+eqIco('x')+'</button></span>'
    :tousExc?'':'<button type="button" class="eq-cp-plus" data-f="g'+gi+'-h-p" data-g="'+ge+'" onclick="eqGrHeureOuvre(this.dataset.g)" aria-label="'+eqE('Ajouter une fenêtre horaire aux '+n+' comptes du groupe')+'">'+eqIco('plus')+'</button>';
  return {ctl:'<div class="eq-cp-h">'+W+add+'</div>',dit:'Pour ses '+n+' comptes · '+src};
}
// La réponse donnée dans la tuile : gardée dans ta stratégie (sans rien changer d'autre), l'équation se recalcule.
function eqContratChoisir(ct){
  var d=eqData(),P=eqProfil(d)||Object.assign(eqProfilDefaut(d),{passe:true}),M=eqMarche(P.marche);
  P.contrat=ct==='micro'?'micro':'mini';P.maj=new Date().toISOString();d.eqProfil=P;saveUserData(d);
  eqCalculerAutos();if(EQ.f&&!EQ.f._neuf)eqEcrire();eqRendre();
  eqToast('Ta taille se dit maintenant en '+(P.contrat==='micro'?'micros ('+M.micro+')':'minis ('+M.id+')')+' · à changer dans Mes réglages');
}
/* Une petite courbe (SVG) : valeurs, ligne de référence en pointillé, coupure entre deux séances,
   point final ; couleur pleine (v, r ou n). */
function eqCourbe(V,o){
  o=o||{};var w=320,h=o.h||70,n=V.length;if(n<2)return '';
  var mn=o.min!=null?o.min:Math.min.apply(null,V),mx=o.max!=null?o.max:Math.max.apply(null,V),sp=mx-mn||1;
  var X=function(i){return (6+i/(n-1)*(w-12)).toFixed(1)},Y=function(v){return (6+(1-(v-mn)/sp)*(h-12)).toFixed(1)};
  var d=V.map(function(v,i){return (i?'L':'M')+X(i)+' '+Y(v)}).join(' ');
  var s='<svg class="eq-cb '+(o.cls||'n')+'" viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none" role="img" aria-label="Courbe">';
  if(o.ref!=null)s+='<line class="ref" x1="0" x2="'+w+'" y1="'+Y(o.ref)+'" y2="'+Y(o.ref)+'"/>';
  if(o.coupe>0&&o.coupe<n)s+='<line class="cp" x1="'+X(o.coupe)+'" x2="'+X(o.coupe)+'" y1="0" y2="'+h+'"/>';
  s+='<path d="'+d+'"/>';
  if(o.pts)V.forEach(function(v,i){s+='<circle cx="'+X(i)+'" cy="'+Y(v)+'" r="2.6"/>'});
  if(o.fin)s+='<circle class="fin" cx="'+X(n-1)+'" cy="'+Y(V[n-1])+'" r="3.6"/>';
  s+='</svg>';
  var lab=o.labels&&o.labels.length?'<div class="eq-cb-l">'+o.labels.map(function(l){return '<span>'+eqE(l)+'</span>'}).join('')+'</div>':'';
  return '<div class="eq-cbw">'+s+(o.refTxt?'<em class="eq-cb-r">'+eqE(o.refTxt)+'</em>':'')+lab+'</div>';
}

/* ══════════ L'historique : les équations passées, leur feu, et ce que ces jours-là ont donné ══════════ */
function eqHisto(){
  // Une équation sans compte visé : le P&L du jour de tes comptes réels (de tes comptes démo pour qui n'a qu'eux) ; avec des
  // comptes visés, ceux de son monde — ses comptes réels, ses comptes démo quand elle ne visait qu'eux : jamais les deux additionnés.
  var d=eqData(),R=d.rituals,L=[],A=d.accounts||{},m=typeof dmopMonde==='function'?dmopMonde(null,d):null,dm=m&&typeof jdADemo==='function'&&jdADemo(d);
  Object.keys(R).sort().forEach(function(k){
    var f=R[k]; if(!f||!Object.keys(f.eq||{}).length)return;
    var cles=(f.accs||[]).length?f.accs:null;
    if(cles&&dm){var mf=dmopMonde(cles,d);cles=cles.filter(function(n){return !A[n]||eqMondeOk(A[n],mf)})}
    var sc=eqScoreFiche(f),J=eqJournees(cles,m),pnl=J[k];
    L.push({k:k,sc:sc,pnl:pnl==null?null:pnl,posee:!!f.posee});
  });
  return L;
}
function eqHistHTML(){
  var L=eqHisto(),auj=eqAuj(),par={};L.forEach(function(x){par[x.k]=x});
  var d0=new Date(auj+'T12:00:00Z'),lundi=eqDecale(auj,-((d0.getUTCDay()+6)%7)-28),cases='';
  for(var i=0;i<35;i++){
    var iso=eqDecale(lundi,i),x=par[iso],cls='eq-j',tip=eqDate(iso,{weekday:'long',day:'numeric',month:'long'});
    if(iso>auj)cls+=' futur';
    if(x){cls+=x.sc.feu?' '+x.sc.feu:' part';tip+=' · '+(x.sc.feu?EQ_FEUX[x.sc.feu].nom+' '+x.sc.aff+'/'+x.sc.affMax:x.sc.nb+'/'+x.sc.n+' réglés')+(x.pnl!=null?' · '+eqUsd(x.pnl):'')}
    else cls+=' vide';
    if(iso===EQ.k)cls+=' sel';
    if(iso===auj)cls+=' auj';
    cases+='<button type="button" class="'+cls+'" data-tip="'+eqE(tip)+'" onclick="eqAller(\''+iso+'\')"><span>'+Number(iso.slice(8))+'</span>'+(x&&x.pnl!=null?'<i class="'+(x.pnl>0?'pos':'neg')+'"></i>':'')+'</button>';
  }
  var lim=eqDecale(auj,-29),L30=L.filter(function(x){return x.k>=lim&&x.k<=auj});
  // Le jour même n'est pas fini : seules les journées passées entrent dans le lien feu ↔ P&L.
  var feux=['vert','prudence','stop'].map(function(c){
    var T=L.filter(function(x){return x.sc.feu===c&&x.k<auj}),J=T.filter(function(x){return x.pnl!=null}),s=J.reduce(function(a,x){return a+x.pnl},0),g=J.filter(function(x){return x.pnl>0}).length;
    return {c:c,n:T.length,j:J.length,m:J.length?s/J.length:null,g:J.length?Math.round(g/J.length*100):null,sans:T.length-J.length};
  });
  var mxm=Math.max.apply(null,feux.map(function(o){return o.m==null?0:Math.abs(o.m)}).concat([1]));
  var phrase='';
  var fv=feux[0],fp=feux[1],fs=feux[2];
  if(fv.j&&(fp.j||fs.j)){
    var autre=fp.j?fp:fs;
    phrase='Les jours au feu vert, tu fais en moyenne <b class="'+(fv.m>0?'pos':'neg')+'">'+eqUsd(fv.m)+'</b> ; les jours '+(autre.c==='prudence'?'en prudence':'au stop')+', <b class="'+(autre.m>0?'pos':'neg')+'">'+eqUsd(autre.m)+'</b>.';
  }else if(fv.j)phrase='Les jours au feu vert, tu fais en moyenne <b class="'+(fv.m>0?'pos':'neg')+'">'+eqUsd(fv.m)+'</b> ('+eqPlur(fv.j,'journée')+').';
  else phrase='Valide ton plan avant chaque séance : jour après jour, tu verras ici ce que chaque feu t’a rapporté.';
  // Une indication (la tendance) n'est jamais un risque, même notée au rouge sur une fiche v3 : hors de ce classement.
  var rouges={};L30.forEach(function(x){x.sc.ids.forEach(function(id){if(EQ_INDIC.indexOf(id)<0)rouges[id]=(rouges[id]||0)+1})});
  var top=Object.keys(rouges).sort(function(a,b){return rouges[b]-rouges[a]}).slice(0,5),mxr=top.length?rouges[top[0]]:1;
  // Le score moyen, ramené sur 20 (les fiches d'avant sont sur 24).
  var moy=L30.filter(function(x){return x.sc.feu}),sm=moy.length?moy.reduce(function(a,x){return a+x.sc.s*20/x.sc.max},0)/moy.length:null;
  return '<section class="eq-hist" id="eq-hist-s" data-nav="eq-hist-s" aria-labelledby="eq-fh-hist"><header class="eq-sec-h"><span class="eq-fam-i" aria-hidden="true" data-tip="Lu sur tes journées, jamais prédit.">'+eqIco('histo')+'</span><div><h2 id="eq-fh-hist" data-f="h-hist" tabindex="-1">Tes journées</h2><p class="eq-sr">Lu sur tes journées, jamais prédit.</p></div></header>'
    +'<div class="eq-hist-g">'
    +'<div class="eq-bloc"><header><b>'+eqIco('calendrier')+'Tes cinq dernières semaines</b><span class="eq-leg"><i class="stop"></i>Stop<i class="prudence"></i>Prudence<i class="vert"></i>Vert</span></header>'
      +'<div class="eq-cal">'+['L','M','M','J','V','S','D'].map(function(j){return '<em>'+j+'</em>'}).join('')+cases+'</div>'
      +'<p class="eq-bloc-p">'+(L30.length?eqPlur(L30.length,'plan')+' sur 30 jours'+(sm!=null?' · score moyen <b>'+eqNum(sm,1)+' / 20</b>':''):'Aucun plan ces 30 derniers jours.')+' · un point = P&L du jour.</p></div>'
    +'<div class="eq-bloc"><header><b>'+eqIco('histo')+'Ton feu et ton résultat</b></header>'
      +'<p class="eq-hist-ph">'+phrase+'</p>'
      +'<div class="eq-fr">'+feux.map(function(o){
        return '<div class="eq-fr-l '+o.c+'"><span class="eq-fr-n"><i></i>'+EQ_FEUX[o.c].nom+'</span>'
          +'<span class="eq-fr-b"><i class="'+(o.m>0?'pos':o.m<0?'neg':'')+'" style="width:'+(o.m==null?0:Math.max(3,Math.abs(o.m)/mxm*100)).toFixed(1)+'%"></i></span>'
          +'<b class="'+(o.m>0?'pos':o.m<0?'neg':'')+'">'+(o.m==null?'—':eqUsd(o.m))+'</b>'
          +'<small>'+(o.n?eqPlur(o.j,'journée tradée','journées tradées')+(o.g!=null?' · '+o.g+' % gagnantes':'')+(o.sans?' · '+o.sans+' sans trader':''):'aucun jour')+'</small></div>'}).join('')+'</div></div>'
    +'<div class="eq-bloc"><header><b>'+eqIco('cible')+'Le plus souvent au rouge</b><span>30 derniers jours</span></header>'
      +(top.length?'<ul class="eq-rr">'+top.map(function(id){var p=eqP(id),F=eqFam(id);return '<li style="--eq-c:'+F.c+'" data-tip="'+eqE(F.nom)+'"><span><i class="eq-rr-f"></i>'+eqE(p.name)+'</span><em>'+eqPlur(rouges[id],'fois','fois')+'</em><i><b style="width:'+(rouges[id]/mxr*100).toFixed(1)+'%"></b></i></li>'}).join('')+'</ul>'
        :'<p class="eq-bloc-p">Rien au rouge ces 30 derniers jours'+(L30.length?' : belles conditions.':'.')+'</p>')
    +'</div>'
    +'</div></section>';
}

/* ══════════ Le chemin : « Refaire mon équation », une question par écran ══════════
   Choix de l'utilisateur (16 octobre 2026, planche « L'équation du risque, en images ») : ta forme d'abord, puis chaque
   paramètre dans l'ordre de la page — ce que Minotor a lu pour toi, en image (l'instrument du cockpit) ; « C'est juste » le
   confirme, un autre niveau le change (1 2 3) — ; la dynamique et le matelas ensemble ; au bout, ton feu, « Poser
   l'équation » et « Revoir une étape ». Une fiche d'avant la refonte (douze paramètres notés) garde une étape par paramètre. */
var EQ_CH_DIT={
  forme:'Seul toi peux le dire : c’est la première question. Elle ne compte pas de points, elle passe avant le feu.',
  amplitude:'Le mouvement attendu aujourd’hui, face à ton seuil.',
  retracement:'Ce que le marché reprend après ses mouvements.',
  volatilite:'La peur du marché, face à ses repères.',
  carnet:'Le sens des deux dernières séances : une indication, hors de la note.',
  position:'Le prix face au range de la veille.',
  jour:'Ce que ce jour de la semaine t’a donné jusqu’ici.',
  macro:'Les annonces du jour, face à tes heures.',
  heure:'Tes heures de trading, face à ce qui te réussit.',
  clipsize:'Ta taille du jour, compte par compte : − et + la règlent, la note suit.',
  branche:'La séquence après laquelle tu entres (T1 → T4) : un conseil, hors de la note ; − et + la changent.',
  entree:'Ils se lisent sur le graphique, au moment d’entrer : non négociables, hors de la note.'
};
function eqCheminEtapes(){
  var L=[],v1=eqAncienne(EQ.f);
  eqFamsVues().forEach(function(F){if(F.lock&&!v1)L.push('entree');else L=L.concat(F.ids)});
  return L;
}
// L'état d'une étape (le trait de la progression, la liste « Revoir une étape ») : sa couleur et son mot.
function eqChEtat(x){
  if(x==='entree')return {c:'h',t:'non négociables'};
  var e=eqEtat(x);
  if(e.lock)return {c:'h',t:'non négociable'};
  if(e.conseil)return {c:'h',t:e.indic?'une indication':'un conseil'};
  return e.niv==null?{c:'',t:'à régler'}:{c:'e-'+EQ_EC[e.niv],t:eqP(x).opts[e.niv]+' · '+['contre toi','à surveiller','pour toi'][e.niv]};
}
function eqChNom(x){return x==='entree'?'À chaque entrée':eqP(x).name}
/* ══════════ La décision expliquée (7 novembre 2026) ══════════
   Demande de l'utilisateur : « il faut que chaque jour, ça guide pas à pas à travers les différentes étapes selon la stratégie
   mise en place, et l'avis du jour explique justement la décision finale ». eqDecision() : pourquoi ce feu (ta forme, le score
   face aux seuils de ta stratégie, ce qui pèse contre toi, ce qui est à surveiller, ce qui est pour toi, les indications), puis
   ce que tu fais aujourd'hui (ta taille, quand entrer, le mouvement à attendre, tes heures et l'annonce, les règles d'entrée de
   ta stratégie). Montrée au bout du pas à pas (« L'avis du jour ») et en tête de l'avis du jour de la page. */
function eqDecision(){
  var S=eqScore(),f=EQ.f;if(!S.complet||S.v1)return null;
  var St=eqStrat(),F=EQ_FEUX[S.feu],notes=eqNotes(f),ordre=eqVoOrdre(),G={r:[],a:[],v:[]},P=[],D=[];
  ordre.filter(function(id){return notes.indexOf(id)>=0}).forEach(function(id){var e=eqEtat(id);if(e.niv!=null)G[EQ_EC[e.niv]].push(id)});
  var val=function(id){var e=eqEtat(id),p=eqP(id),A=e.auto,v=p.opts[e.niv];if(id==='clipsize'&&A&&A.cle&&A.cle.v&&!e.ancien)v=A.cle.v;var d=eqVoDet(id,e);if(d&&eqNorm(d)===eqNorm(v))d='';return eqMin1(v)+(d?' — '+d:'')};
  // Ta forme, d'abord : elle passe avant le feu.
  if(S.avecForme&&S.forme!=null)P.push({c:EQ_EC[S.forme],i:'coeur',t:S.forme===2?'Tu es en forme : ta forme ne limite pas le feu.'
    :S.forme===1?'Tu n’es pas au top : ta forme bloque le feu à la prudence, au mieux.':'Tu n’es pas en état : ta forme met la journée au stop, quoi que dise le marché.'});
  // Le score face aux seuils de ta stratégie (la valeur exacte décide ; on montre l'arrondi).
  var n=S.nNotes,x=S.s20,r=S.rouges,sc='Les '+n+' points notés font '+S.aff+' sur 20',pr=function(k){return eqPlur(k,'point')+' au rouge'};
  P.push({c:'s',i:'histo',t:r>=St.feuRS?pr(r)+' : dès '+St.feuRS+', c’est le stop.'
    :x<St.feuStop?sc+' : sous '+St.feuStop+', c’est le stop.'
    :x>=St.feuVert&&r<St.feuRV?sc+' : dès '+St.feuVert+', c’est le feu vert.'
    :x>=St.feuVert?sc+', assez pour le feu vert, mais '+pr(r)+' l’empêche'+(r>1?'nt':'')+' (dès '+St.feuRV+').'
    :sc+' : entre '+St.feuStop+' et '+St.feuVert+', c’est la prudence.'});
  if(S.retenu)P.push({c:'a',i:'alerte',t:'Sans ta taille, la journée seule est '+(S.feu==='stop'?'au stop':'en prudence')+' : une petite taille ne la rend pas plus sûre.'});
  G.r.forEach(function(id){P.push({c:'r',id:id,t:eqP(id).name+' : '+val(id)+'.'})});
  G.a.forEach(function(id){P.push({c:'a',id:id,t:eqP(id).name+' : '+val(id)+'.'})});
  if(G.v.length)P.push({c:'v',t:'Pour toi : '+eqEt(G.v.map(function(id){return eqMin1(eqP(id).name)}))+'.'});
  EQ_INDIC.forEach(function(id){var e=eqEtat(id),A=EQ.auto[id];if(e.indic&&A&&A.val)P.push({c:'h',id:id,t:eqP(id).name+' : '+eqMin1(String(A.val))+' — une indication, sans compter.'})});
  // Ce que tu fais aujourd'hui.
  var C=EQ.ctx||{},I=(C.infos||[]).filter(function(i){return i.sect!=='demo'}),A=EQ.auto,M=C.mk||eqMk(),auj=EQ.k===eqAuj();
  if(S.feu==='stop'){D.push({i:'pile',t:'Aujourd’hui, tu ne trades pas : la meilleure position est de ne pas en avoir.'})}
  else{
    var c=A.clipsize;if(c&&c.cle&&c.cle.v&&c.cle.v!=='Aucune entrée')D.push({i:'pile',t:F.taille+' : '+c.cle.v+' au plus par trade, compte par compte.'});
    else D.push({i:'pile',t:F.taille+'.'});
    var b=A.branche;
    if(b&&b.cpt&&I.length){var T={},ord=[];I.forEach(function(i){var R=b.cpt[i.nom];if(!R||R.stop)return;var k=i.type;if(!T[k]){T[k]={};ord.push(k)}T[k][R.au?5:R.conseil]=1});
      var tx=function(k){var v=Object.keys(T[k]).map(Number).sort(),m=v[0],M2=v[v.length-1];return (m>4?'T4+':'T'+m+(M2!==m?(M2>4?' à T4+':' à T'+M2):''))};
      var nb={};I.forEach(function(i){nb[i.type]=(nb[i.type]||0)+1});
      var noms=function(k){var u=nb[k]>1,m={challenge:u?'tes challenges':'ton challenge',funded:u?'tes financés':'ton financé',live:u?'tes comptes live':'ton live'};return m[k]||k};
      if(ord.length)D.push({i:'branche',t:'Quand entrer : '+(ord.length===1&&Object.keys(T[ord[0]]).length===1&&tx(ord[0])!=='T4+'?tx(ord[0])+', après la '+(tx(ord[0])==='T1'?'1re':tx(ord[0]).slice(1)+'e')+' séquence':eqEt(ord.map(function(k){return tx(k)+' sur '+noms(k)})))+' — plus tard, plus sûr.'})}
    var am=A.amplitude;
    if(am&&am.cpt&&I.length){var Sx=I.map(function(i){return am.cpt[i.nom]}).filter(Boolean).map(function(R){return R.seuil});
      if(Sx.length){var mn=Math.min.apply(null,Sx),mx=Math.max.apply(null,Sx);D.push({i:'amplitude',t:'Le mouvement à attendre : au moins '+eqPts(mn,M)+(mx>mn?' (jusqu’à '+eqPts(mx,M)+' selon le compte)':'')+' avant d’entrer.'})}}
    var Fq={},fo=[];I.forEach(function(i){var t=eqFenTxt(i);if(Fq[t]==null){Fq[t]=0;fo.push(t)}Fq[t]++});
    var fen=fo.length?fo.reduce(function(a2,t){return Fq[t]>Fq[a2]?t:a2},fo[0]):eqFenDef().t;
    if(fen)D.push({i:'horloge',t:'Tes heures : '+fen+(fo.length>1?' (selon le compte)':'')+'.'});
    var Mc=A.macro&&A.macro.R,pl=Mc&&Mc.plans&&Mc.plans.filter(function(y){return !auj||y.ts>Date.now()-15*60e3})[0];
    if(pl)D.push({i:'globe',t:pl.nom+' à '+pl.hm+' : '+eqAnnCourt(pl)+'.'});
    var lk=EQ_LOCK.map(function(id){var p=eqP(id);return p?eqMin1(p.name):''}).filter(Boolean);
    if(lk.length)D.push({i:'cadenas',t:'À chaque entrée : '+eqEt(lk)+', sinon pas d’entrée.'});
  }
  return {S:S,F:F,P:P,D:D};
}
// La décision, en deux blocs : « Pourquoi ce feu » (une ligne par raison, la pastille de son état) et « Ce que tu fais aujourd'hui ».
// o.plan = 'cartes' : les quatre réponses du plan (au bout du pas à pas, chacune ramène au tableau) ; sinon des lignes.
// Une raison ouvre la fiche de son point ; depuis le pas à pas, « ‹ Pas à pas » y ramène.
function eqDcVoir(id){if(EQ.mode==='pas')eqChVoir(id);else eqVoir(id)}
function eqDecisionHTML(o){
  o=o||{};var X=eqDecision();if(!X)return '';
  var bd=function(c){return c==='v'?eqIco('ok'):c==='a'?'<b>!</b>':c==='r'?eqIco('x'):c==='h'?'<b>i</b>':''};
  var li=function(x){var ic=x.id?eqIco((EQ_META[x.id]||{}).i||'cible'):x.i?eqIco(x.i):'';
    var inner='<span class="eq-dc-e e-'+x.c+'" aria-hidden="true">'+bd(x.c)+'</span><span class="eq-dc-ic" aria-hidden="true">'+ic+'</span><span class="eq-dc-t">'+eqE(x.t)+'</span>';
    return x.id?'<li><button type="button" class="eq-dc-l" data-id="'+x.id+'" data-f="dc-'+x.id+(o.k||'')+'" onclick="eqDcVoir(this.dataset.id)" aria-label="'+eqE(x.t+' Ouvrir sa fiche.')+'">'+inner+'</button></li>':'<li><span class="eq-dc-l">'+inner+'</span></li>'};
  var plan=o.plan==='cartes'?eqReponsesHTML(X.S,'fin')+(X.D.filter(function(d){return d.i==='cadenas'}).map(function(d){return '<p class="eq-dc-r">'+eqIco('cadenas')+'<span>'+eqE(d.t)+'</span></p>'}).join(''))
    :'<ul class="eq-dc-d">'+X.D.map(function(d){return '<li><span class="eq-dc-ic" aria-hidden="true">'+eqIco(d.i)+'</span><span class="eq-dc-t">'+eqE(d.t)+'</span></li>'}).join('')+'</ul>';
  return '<div class="eq-dc'+(o.plan==='cartes'?' fin':'')+'">'
    +'<section class="eq-dc-b" aria-labelledby="eq-dc-h1'+(o.k||'')+'"><h3 id="eq-dc-h1'+(o.k||'')+'">Pourquoi ce feu</h3><ul class="eq-dc-p">'+X.P.map(li).join('')+'</ul></section>'
    +'<section class="eq-dc-b" aria-labelledby="eq-dc-h2'+(o.k||'')+'"><h3 id="eq-dc-h2'+(o.k||'')+'">Ce que tu fais '+eqE(eqCeJour())+'</h3>'+plan+'</section>'
  +'</div>';
}
/* ── Ta préparation du jour : chaque jour, tant que le plan n'est pas validé, « Ma stratégie » s'ouvre sur elle (eqProfil.guidage,
   true d'office ; « Me guider ainsi chaque jour » l'éteint). L'écran d'accueil dit ta stratégie et ses étapes, rangées par famille
   (celles que ta stratégie regarde : ses lectures notées, ses indications, ses règles d'entrée), puis « Commencer » mène à la
   première ; au bout, l'avis du jour explique la décision, et « Valider mon plan ». ── */
function eqGuidageOn(P){P=P===undefined?eqProfil():P;return !!P&&P.guidage!==false}
function eqGuidageBascule(){var d=eqData(),P=eqProfil(d);if(!P)return;P.guidage=!eqGuidageOn(P);d.eqProfil=P;saveUserData(d);eqRendre();
  eqToast(P.guidage?'Chaque jour, Ma stratégie te guidera pas à pas':'Ma stratégie s’ouvrira sur ta page ; le pas à pas reste à un clic')}
function eqChCommencer(){EQ.chIntro=false;EQ.pas=0;EQ.chRev=false;eqRendre();eqChFocus();eqChAnnonce()}
function eqChIntroHTML(){
  var L=eqCheminEtapes(),st=typeof eqStActive==='function'?eqStActive():null,k=EQ.k,auj=eqAuj(),on=eqGuidageOn();
  var lus=L.filter(function(x){if(x==='entree'||x==='forme')return false;var e=eqEtat(x);return e.estAuto||(e.conseil&&e.auto&&e.auto.val)}).length;
  var quand=k===auj?'d’aujourd’hui':k===eqDecale(auj,1)?'de demain':'du '+eqDate(k,{weekday:'long',day:'numeric',month:'long'});
  var fams=eqFamsVues().map(function(F){var ids=F.lock&&!eqAncienne(EQ.f)?['entree']:F.ids;
    var noms=ids.map(function(x){return x==='entree'?eqEt(EQ_LOCK.map(function(y){return eqMin1(eqP(y).name)})):eqChNom(x)});
    var j=L.indexOf(ids[0]);
    return '<li><button type="button" class="eq-chi-f" data-f="chi-'+F.id+'" onclick="EQ.chIntro=false;eqPasAller('+Math.max(0,j)+')"><span class="eq-fv-i" style="--eq-c:'+F.c+'" aria-hidden="true">'+eqIco(F.i)+'</span>'
      +'<span class="eq-chi-n"><b>'+eqE(F.nom)+'</b><small>'+eqE(F.id==='entree'?'Tes règles d’entrée : '+noms.join(', '):noms.join(', '))+'</small></span><em>'+eqPlur(ids.length,'étape')+'</em></button></li>'}).join('')
    +'<li><span class="eq-chi-f fin"><span class="eq-fv-i" aria-hidden="true">'+eqIco('plume')+'</span><span class="eq-chi-n"><b>L’avis du jour</b><small>La décision expliquée : pourquoi ce feu, ce que tu fais aujourd’hui. Puis tu valides ton plan.</small></span></span></li>';
  var q='<p class="eq-ch-sur"><span class="eq-fv-i" aria-hidden="true">'+eqIco('chemin')+'</span><span>Ta préparation '+eqE(quand)+'</span></p>'
    +'<h2 class="eq-ch-t" data-f="ch-h" tabindex="-1">On prépare ta séance, étape par étape</h2>'
    +'<p class="eq-ch-d">'+(st?'Ta stratégie : <b>'+eqE(st.nom)+'</b>. ':'')+'Minotor a déjà lu le marché, l’agenda et tes comptes'+(lus?' ('+eqPlur(lus,'lecture')+' prête'+(lus>1?'s':'')+')':'')+'. À chaque étape, tu vois ce qu’il a lu et tu confirmes ou tu ajustes. À la fin, l’avis du jour t’explique la décision.</p>'
    +'<button type="button" class="eq-sw" role="switch" aria-checked="'+on+'" data-f="chi-sw" onclick="eqGuidageBascule()"><span class="eq-sw-l"><b>Me guider ainsi chaque jour</b><small>'+(on?'Tant que ton plan n’est pas validé, Ma stratégie s’ouvre ici.':'Ma stratégie s’ouvre sur ta page ; le pas à pas reste à un clic.')+'</small></span><span class="eq-sw-t" aria-hidden="true"><i></i></span></button>';
  return {q:q,v:'<div class="eq-lu ch eq-chi"><p class="eq-lu-t">Les étapes de ta stratégie</p><ol class="eq-chi-l">'+fams+'</ol></div>'};
}
/* ── Le chemin, en pleine page (choix de l'utilisateur, 16 octobre 2026 : « c'était mieux en pleine page » ; en fenêtre, il
   « sautait » d'une étape à l'autre) : une question par écran. Sous la barre du haut, les étapes en traits rangés par famille
   (eqChNavHTML) ; à gauche la question — sa famille et son rang, ce qu'elle veut dire, ce que Minotor lit, les trois niveaux en
   grandes cartes (touches 1 2 3), les comptes —, à droite ce que Minotor voit, en image ; au téléphone, l'un sous l'autre. En
   bas, l'action au même endroit à chaque étape : « Précédent », et « C'est juste » (une lecture automatique), « Continuer » (un
   niveau choisi), « Passer » (laisser à régler) ou « Compris ». La fin : ton feu, les quatre réponses du plan, le bilan en
   images, « Valider mon plan », « Revoir une étape ». ── */
function eqChNavHTML(){
  var L=eqCheminEtapes(),N=L.length,i=EQ.chIntro?-1:Math.max(0,Math.min(N,EQ.pas)),fin=i>=N,G=[],cur=null;
  L.forEach(function(x,j){var F=eqFam(x==='entree'?'dynamique':x);if(!cur||cur.F!==F){cur={F:F,L:[]};G.push(cur)}cur.L.push(j)});
  var seg=function(j){var x=L[j],st=eqChEtat(x);
    return '<button type="button" class="'+(j===i?'now ':'')+st.c+'" data-f="chp-'+j+'" onclick="eqPasAller('+j+')" aria-label="'+eqE('Étape '+(j+1)+' : '+eqChNom(x)+' — '+st.t)+'" data-tip="'+eqE(eqChNom(x)+' · '+st.t)+'"'+(j===i?' aria-current="step"':'')+'></button>'};
  var h=G.map(function(g){return '<div class="eq-chn-g'+(g.L.indexOf(i)>=0?' on':'')+'" style="--eq-c:'+g.F.c+';--n:'+g.L.length+'"><span class="eq-chn-l"><i aria-hidden="true"></i>'+eqE(g.F.nom)+'</span><span class="eq-chn-s">'+g.L.map(seg).join('')+'</span></div>'}).join('')
    +'<div class="eq-chn-g fin'+(fin?' on':'')+'" style="--n:1"><span class="eq-chn-l">L’avis</span><span class="eq-chn-s"><button type="button" class="fin'+(fin?' now':'')+'" data-f="chp-fin" onclick="eqPasAller('+N+')" aria-label="L’avis du jour : la décision expliquée" data-tip="L’avis du jour"'+(fin?' aria-current="step"':'')+'></button></span></div>';
  return '<nav class="eq-chn" aria-label="Les étapes du chemin">'
    +'<button type="button" class="eq-pil eq-retour" data-f="ch-x" onclick="eqMode(\'tab\')" aria-label="Revenir à Ma stratégie (Échap)" data-tip="Revenir à Ma stratégie (Échap)">'+eqIco('retourG')+'<span>Ma stratégie</span></button>'
    +'<div class="eq-chn-r eq-ch-prog" onscroll="eqRailOmbres(this)">'+h+'</div>'
    +(fin?'':'<span class="eq-chn-n" aria-hidden="true">'+(i<0?'Ta préparation':'Étape '+(i+1)+' sur '+N)+'</span>')+'</nav>';
}
// Sur un rail qui défile (le téléphone), la famille de l'étape montrée vient au milieu.
function eqChnCentrer(r){
  var g=r&&r.querySelector('.eq-chn-g.on');if(!g||r.scrollWidth<=r.clientWidth+1)return;
  var x=Math.max(0,g.offsetLeft-(r.clientWidth-g.offsetWidth)/2);r.scrollLeft=x;eqRailOmbres(r);
}
function eqCheminHTML(fondu,ine){
  var L=eqCheminEtapes(),N=L.length,i=Math.max(0,Math.min(N,EQ.pas)),fin=i>=N&&!EQ.chIntro,id=fin||EQ.chIntro?null:L[i];
  var corps,pied,Fc=fin||EQ.chIntro?null:eqFam(id==='entree'?'dynamique':id);
  var tuile=function(x){var F2=eqFam(x==='entree'?'dynamique':x),M=EQ_META[x==='entree'?'dynamique':x]||{};
    return '<i style="--eq-c:'+F2.c+'">'+(x==='forme'?eqBattHTML(eqEtat('forme').niv,18):eqIco(x==='entree'?'cadenas':M.i||'cible'))+'</i>'};
  if(EQ.chIntro){
    var In=eqChIntroHTML();
    corps='<section class="eq-chp-q">'+In.q+'</section><aside class="eq-chp-v" aria-label="Les étapes de ta stratégie">'+In.v+'</aside>';
    pied='<span class="eq-chp-pg"><button type="button" class="eq-ch-b" data-f="chi-page" onclick="EQ.chIntro=false;EQ.scTab=0;eqMode(\'tab\')">'+eqIco('grille')+'<span>Voir la page</span></button></span>'
      +eqChTouchesHTML(0)
      +'<span class="eq-chp-pd"><button type="button" class="eq-ch-b or" data-f="chi-go" onclick="eqChCommencer()"><span>Commencer</span>'+eqIco('fleche')+'</button></span>';
  }else if(fin){
    var S=eqScore(),F=S.feu?EQ_FEUX[S.feu]:null,G={v:[],a:[],r:[],x:[],h:[]};
    L.forEach(function(x){if(x==='entree'){G.h.push(x);return}var e=eqEtat(x);if(e.lock||e.conseil)G.h.push(x);else G[e.niv==null?'x':EQ_EC[e.niv]].push(x)});
    var noms=function(T){var n=[];T.forEach(function(x){if(x==='entree')EQ_LOCK.forEach(function(y){n.push(eqMin1(eqP(y).name))});else n.push(eqMin1(eqChNom(x)))});return n.length>3?n.slice(0,2).join(', ')+' et '+(n.length-2)+' autres':eqEt(n)};
    // Le bilan : chaque groupe avec les symboles de ses paramètres, dans les tuiles de leur famille.
    var ligne=function(c,ic,lab,T,val){return T.length?'<li class="e-'+c+'"><span class="eq-ch-g">'+ic+'</span><b>'+lab+'</b><span class="eq-ch-ics" aria-hidden="true">'+T.map(tuile).join('')+'</span><span>'+eqE(val)+'</span></li>':''};
    corps='<section class="eq-chp-fin">'
      +'<div class="eq-ch-feu">'+eqFeu3HTML(S.feu)+'<div class="eq-ch-ft"><p class="eq-ch-sur">'+eqIco('plume')+'L’avis du jour</p><p class="eq-sur">'+(F?'La décision '+eqE(eqCeJour()==='aujourd’hui'?'du jour':eqCeJour()):'Ton feu')+'</p>'
        +'<h2 class="eq-titre '+(S.feu||'')+'" data-f="ch-h" tabindex="-1">'+eqE(F?F.nom:'Encore '+(S.n-S.nb)+' à régler')+'</h2>'
        +'<p class="eq-taille2">'+eqE(F?F.taille:'Le feu s’allume quand les paramètres notés sont réglés.')+'</p>'+(F?'<p class="eq-dit">'+eqE(F.phrase)+'</p>':'')+'</div>'+(F?eqScoreAnneauHTML(S,128):'')+'</div>'
      // La décision expliquée (7 novembre 2026) : pourquoi ce feu, puis ce que tu fais (les quatre réponses : un clic ramène au tableau).
      +(F&&!S.v1?eqDecisionHTML({plan:'cartes',k:'-ch'}):(S.v1?'':eqReponsesHTML(S,'fin')))
      +(F&&!S.v1?'':'<ul class="eq-ch-bil">'
        +ligne('v',eqIco('ok'),'Pour toi',G.v,G.v.length>3?eqPlur(G.v.length,'paramètre'):noms(G.v))
        +ligne('a','<b>!</b>','À surveiller',G.a,noms(G.a))
        +ligne('r',eqIco('x'),'Contre toi',G.r,noms(G.r))
        +ligne('x','','À régler',G.x,noms(G.x))
        +ligne('h',eqIco('cadenas'),'Hors de la note',G.h,noms(G.h))
      +'</ul>')
      +(EQ.chRev?'<div class="eq-ch-rev" role="list" aria-label="Revoir une étape">'+L.map(function(x,j){var st=eqChEtat(x);
          return '<button type="button" role="listitem" class="eq-ch-re" data-f="chr-'+j+'" onclick="eqPasAller('+j+')"><span class="eq-fv-i">'+tuile(x).replace(/^<i style="([^"]*)">/,'<span style="$1">').replace(/<\/i>$/,'</span>')+'</span>'
            +'<b>'+eqE(eqChNom(x))+'</b><span class="'+st.c+'">'+eqE(st.t)+'</span>'+eqIco('fleche')+'</button>'}).join('')+'</div>':'')
    +'</section>';
    pied='<span class="eq-chp-pg"><button type="button" class="eq-ch-b" data-f="ch-revoir" aria-expanded="'+!!EQ.chRev+'" onclick="eqChRevoir()">'+eqIco('chemin')+'<span>Revoir une étape</span></button></span>'
      +eqChTouchesHTML(0)
      +'<span class="eq-chp-pd">'+(EQ.f.posee?'<button type="button" class="eq-ch-b or" data-f="ch-voir" onclick="EQ.scTab=0;eqMode(\'tab\')">'+eqIco('ok')+'<span>Voir mon plan</span></button>'
        :'<button type="button" class="eq-ch-b or" data-f="ch-poser" onclick="eqChPoser()">'+eqIco('ok')+'<span>Valider mon plan</span></button>')+'</span>';
  }else{
    var e=id==='entree'?null:eqEtat(id),A=e&&e.auto,p=id==='entree'?null:eqP(id),note=!!(e&&!e.lock&&!e.conseil);
    var q='<p class="eq-ch-sur"><span class="eq-fv-i" aria-hidden="true">'+eqIco(Fc.i)+'</span><span>'+eqE(Fc.nom)+' · étape '+(i+1)+' sur '+N+'</span></p>';
    var titre=id==='forme'?'Comment tu te sens aujourd’hui ?':eqChNom(id);
    q+='<h2 class="eq-ch-t" data-f="ch-h" tabindex="-1">'+eqE(titre)+'</h2><p class="eq-ch-d">'+eqE(EQ_CH_DIT[id]||(p&&p.hint)||'')+'</p>';
    var v='';
    if(id==='forme'){q+=eqFormeChoixHTML('ch');v=eqFormeEffetHTML()}
    else if(id==='entree'){
      q+='<div class="eq-ch-lock">'+EQ_LOCK.map(function(x){var T=EQ_LOCK_TXT[x],deja=eqDscDeja(T.dsc);
        return '<div class="eq-ch-lk"><span class="eq-fv-i" aria-hidden="true">'+eqIco((EQ_META[x]||{}).i||'cadenas')+'</span><div><b>'+eqE(eqP(x).name)+'</b><span>'+eqE(T.regle)+'</span><small>'+eqE(T.dit)+'</small></div>'
          +(deja?'<em class="eq-lock-dsc">'+eqIco('bouclier')+'Dans ta Discipline</em>':'<button type="button" class="eq-lien" data-id="'+x+'" data-f="ch-dsc-'+x+'" onclick="eqDscAjouter(this.dataset.id)">'+eqIco('plus')+'Ajouter à ma Discipline</button>')+'</div>'}).join('')+'</div>';
      v='<div class="eq-lu ch eq-lock-v">'+(typeof eqStEntreeVueHTML==='function'?eqStEntreeVueHTML():'<p class="eq-lu-t">Où elles se lisent : à chaque séquence</p>'+eqArbreHTML((eqProfilEff()||{}).arbre||{},{}))+'</div>';
    }else{
      var ins=eqInstrHTML(id),pq=A&&A.pq?A.pq:(e.pq||'');
      var lit=note&&e.niv!=null?'<p class="eq-ch-lit">'+(e.man?'Ton niveau : ':'Minotor lit : ')+'<b class="e-'+EQ_EC[e.niv]+'">'+eqE(p.opts[e.niv])+'</b>'+(e.man&&A&&A.niv!=null&&A.niv!==e.niv?' <small>(Minotor lisait « '+eqE(p.opts[A.niv])+' »)</small>':'')+'</p>'
        :e.conseil&&A&&A.val?'<p class="eq-ch-lit">'+(e.indic?'L’indication : ':'Le conseil : ')+'<b>'+eqE(A.val)+'</b></p>':'';
      v='<div class="eq-lu ch">'+(ins?'<p class="eq-lu-t">'+eqE(eqLuTitre(id,e,A))+'</p>'+ins
        :pq?'<p class="eq-lu-t">'+eqE(eqLuTitre(id,e,A))+'</p><p class="eq-pq">'+eqE(pq)+'</p>':'<p class="eq-pq vide">Pas de lecture automatique pour ce jour : choisis le niveau.</p>')+'</div>';
      q+=lit;
      if(note)q+=eqSeg3HTML(id,e,'ch');
      if(EQ_CPT.indexOf(id)>=0&&A&&A.cpt&&(EQ.ctx.infos||[]).length){
        // Les comptes démo à part (leur ligne porte la pastille « Démo »), après les comptes réels.
        var Gc=eqGrouper(EQ.ctx.infos||[],function(info){return (info.sect==='demo'?'demo|':'')+(note?eqNivCompte(id,info.nom):'')+'|'+eqTexteCompte(id,info.nom)});
        Gc=Gc.filter(function(g){return g.L[0].sect!=='demo'}).concat(Gc.filter(function(g){return g.L[0].sect==='demo'})).slice(0,5);
        // La taille, la branche et l'amplitude se règlent ici même, groupe par groupe (− / + : un cran sur chacun de ses comptes ;
        // pas de champ : Entrée passe à l'étape suivante).
        var regl=id==='clipsize'||id==='branche'||id==='amplitude';
        q+='<ul class="eq-ch-cpt'+(regl?' regl':'')+'">'+Gc.map(function(g,j){var nv=note?eqNivCompte(id,g.L[0].nom):null,t=eqTexteCompte(id,g.L[0].nom),dm=g.L[0].sect==='demo';
          if(regl)EQ.lots['ch-'+j]=g.L.map(function(x){return x.nom});
          return '<li><i class="eq-cp-d'+(nv!=null?' n'+nv:'')+'"></i><b>'+eqE(g.L.length>3?g.L.length+(dm?' comptes démo':' comptes'):eqNoms(g.L))+(dm?' '+eqDemoPil():'')+'</b><span>'+eqE(t)+'</span>'
            +(regl?'<span class="eq-ch-ctl">'+eqLotCtlHTML(id,'ch-'+j,'ch')+'</span>':'')+'</li>'}).join('')+'</ul>'
          +'<p class="eq-ch-liens"><button type="button" class="eq-lien" data-f="ch-vo-'+id+'" onclick="eqChVoir(\''+id+'\')">'+eqIco('reglage')+'Régler compte par compte</button>'
          +((id==='clipsize'||id==='branche')&&EQ.k>=eqAuj()?'<button type="button" class="eq-lien" data-f="ch-dep" onclick="eqDepartVoir()">'+eqIco('reglage')+'Ton point de départ</button>':'')+'</p>';
      }
    }
    corps='<section class="eq-chp-q">'+q+'</section>'+(v?'<aside class="eq-chp-v" aria-label="Ce que Minotor voit">'+v+'</aside>':'');
    // L'action : « C'est juste » confirme une lecture automatique, « Continuer » un niveau choisi, « Passer » laisse à régler ;
    // un conseil, une indication et la dynamique / le matelas : « Compris ».
    var prim=!note?['Compris','or']:e.niv==null?['Passer','']:e.estAuto&&!e.man?['C’est juste','or']:['Continuer','or'];
    pied='<span class="eq-chp-pg"><button type="button" class="eq-ch-b" data-f="ch-prec" onclick="eqPasAller('+(i-1)+')"'+(i<=0?' disabled':'')+'>'+eqIco('retourG')+'<span>Précédent</span></button></span>'
      +eqChTouchesHTML(note?1:0)
      +'<span class="eq-chp-pd"><button type="button" class="eq-ch-b '+prim[1]+'" data-f="ch-suiv" onclick="eqPasAller('+(i+1)+')"><span>'+prim[0]+'</span>'+eqIco('fleche')+'</button></span>';
  }
  return '<main class="eq-chm eq-chp'+(fin?' fin':'')+(EQ.chIntro?' intro':'')+(fondu?' neuf':'')+'" aria-label="Pas à pas"'+(Fc?' style="--eq-c:'+Fc.c+'"':'')+(ine||'')+'>'
    +'<div class="eq-chp-in'+(fin?' fin':'')+(EQ.chIntro?' intro':'')+'">'+corps+'</div>'
    +'<footer class="eq-ch-p eq-chp-pied"><div class="eq-chp-pin">'+pied+'</div></footer>'
  +'</main>';
}
// Les touches, au milieu de la barre du bas (sur ordinateur seulement).
function eqChTouchesHTML(niv){
  return '<p class="eq-ch-k" aria-hidden="true">'+(niv===1?'<span><kbd>1</kbd><kbd>2</kbd><kbd>3</kbd>niveau</span>':'')+'<span><kbd>←</kbd><kbd>→</kbd>étapes</span><span><kbd>Échap</kbd>retour</span></p>';
}
// Le chemin s'ouvre sur le premier paramètre noté encore à régler (ta forme d'abord), sinon sur ton feu.
function eqMode(m){
  EQ.mode=m==='pas'?'pas':'tab';EQ.strat=false;EQ.voir=null;EQ.voirRetour=null;EQ.chRev=false;EQ.chIntro=false;
  if(EQ.mode==='pas'){var L=eqCheminEtapes(),j=L.findIndex(function(id){if(id==='entree')return false;var e=eqEtat(id);return !e.lock&&!e.conseil&&e.niv==null});EQ.pas=j<0?L.length:j}
  eqRendre();
  if(EQ.mode==='pas'){eqChFocus();eqChAnnonce()}
}
// i : la place dans le chemin (eqCheminEtapes) ; sa longueur = la fin du chemin.
function eqPasAller(i){var N=eqCheminEtapes().length;EQ.pas=Math.max(0,Math.min(N,i));EQ.chRev=false;EQ.chIntro=false;
  eqRendre();eqChFocus();eqChAnnonce()}
function eqChAnnonce(){var L=eqCheminEtapes(),i=EQ.pas;eqDire(EQ.chIntro?'Ta préparation du jour, étape par étape':i>=L.length?'L’avis du jour : la décision expliquée':'Étape '+(i+1)+' sur '+L.length+' : '+eqChNom(L[i]))}
function eqChFocus(){setTimeout(function(){if(EQ.mode!=='pas')return;var h=document.querySelector('#eq .eq-chp [data-f="ch-h"]');if(h&&!document.querySelector('#eq .eq-chp :focus'))try{h.focus({preventScroll:true})}catch(_){}},30)}
function eqChRevoir(){EQ.chRev=!EQ.chRev;eqRendre();if(EQ.chRev){var b=document.querySelector('#eq [data-f="chr-0"]');if(b)try{b.focus({preventScroll:true})}catch(_){}}}
// Poser depuis le bout du chemin : l'équation revient, posée.
function eqChPoser(){EQ.mode='tab';EQ.chRev=false;EQ.scTab=0;eqPoser();var h=document.querySelector('#eq [data-f="h-haut"]');if(h)try{h.focus({preventScroll:true})}catch(_){}}
// « Régler compte par compte » : la fiche du voyant, en pleine page ; « ‹ Le chemin » ramène à l'étape.
function eqChVoir(id){EQ.voirRetour={mode:'pas',pas:EQ.pas};EQ.mode='tab';EQ.chRev=false;eqVoir(id)}
/* ══════════ « Ta stratégie » : cinq questions, puis le récapitulatif ══════════
   La première fois qu'on ouvre l'équation (pas de data.eqProfil), la stratégie se règle d'abord, une question par
   écran, en langage de trader : le marché, l'amplitude de base, les heures, l'arbre, les annonces — le choix
   conseillé déjà posé et marqué « Conseillé », et ce que la réponse change dans l'équation. Puis le récapitulatif
   (« Modifier » par ligne) et « Enregistrer ma stratégie ». « Passer » garde la stratégie conseillée (et les réponses
   déjà données), marquée passe:true : elle ne revient plus d'elle-même, une pastille « Stratégie par défaut ·
   Régler » reste dans l'en-tête. Ensuite, « Ta stratégie » ouvre le récapitulatif ; les admins y ont en plus
   « Réglages experts ». Le brouillon (EQ.cfg.P) n'est écrit qu'à l'enregistrement.
   EQ.cfg = {etape (0 à 4, 5 = le récapitulatif), P (le brouillon), prem (première fois : rien d'enregistré), suite
   (les questions s'enchaînent : la première fois, ou « Régler » depuis la pastille), mod (la question modifiée seule
   depuis le récapitulatif : « Valider » / « Annuler » y ramènent), avant (le brouillon avant cette modification), orig
   (la stratégie enregistrée, pour savoir s'il y a des changements), anim}. */
/* Les questions : d'abord ta stratégie de trading (la bibliothèque, les tiennes, en créer une : strategies.js), puis le marché,
   l'amplitude, les heures, l'arbre (seulement pour une stratégie qui entre par séquences) et les annonces. EQ_CFG suit la
   stratégie du brouillon (eqCfgSync) ; EQ_CFG_RECAP = son nombre de questions (l'écran du récapitulatif). */
var EQ_CFG_TOUS=[
  {id:'strategie',nom:'Stratégie',ico:'livre',fam:'entree',q:'Quelle est ta stratégie ?'},
  {id:'marche',nom:'Marché',ico:'bougies',fam:'marche',q:'Quel marché trades-tu ?'},
  {id:'amplitude',nom:'Amplitude',ico:'amplitude',fam:'marche',q:'Quelle amplitude attends-tu ?'},
  {id:'heures',nom:'Heures',ico:'horloge',fam:'moment',q:'Quand trades-tu ?'},
  {id:'arbre',nom:'Arbre',ico:'branche',fam:'comptes',q:'Quand entres-tu en contrarien ?'},
  {id:'annonces',nom:'Annonces',ico:'cloche',fam:'moment',q:'Et les annonces à fort impact ?'}
];
var EQ_CFG=EQ_CFG_TOUS.slice();
var EQ_CFG_RECAP=EQ_CFG.length;
function eqCfgSync(P){
  var st=typeof eqStDef==='function'?eqStDef(P&&P.strat||'minotor'):null,arb=!st||!!st.arbre;
  EQ_CFG.length=0;EQ_CFG_TOUS.forEach(function(E){if(E.id!=='arbre'||arb)EQ_CFG.push(E)});EQ_CFG_RECAP=EQ_CFG.length;
}
function eqCfgIdx(id){return EQ_CFG.findIndex(function(E){return E.id===id})}
// La famille d'une question (la couleur de sa tuile) : la stratégie prend celle des règles d'entrée.
function eqCfgFam(E){return EQ_FAM.find(function(F){return F.id===E.fam})||EQ_FAM[1]}
var EQ_NB_MOT={4:'quatre',5:'cinq',6:'six',7:'sept'};
function eqCfgCopie(P){return JSON.parse(JSON.stringify(P||{}))}
function eqCfgSig(P){if(!P)return '';var x=eqCfgCopie(P);delete x.maj;delete x.passe;return JSON.stringify([x.marche,x.ampMin,eqHeuresNet(x.heures),eqArbreNet(x.arbre),x.annonces,x.contrat||null,x.strat||'minotor'])+(EQ.cfg&&EQ.cfg.persos?JSON.stringify(EQ.cfg.persos):'')}
// Ouvrir la stratégie : à une question (etape), ou au récapitulatif (EQ_CFG_RECAP). suite : les questions s'enchaînent.
function eqCfgPrepare(etape,suite){
  var d=getUserData()||{},P=eqProfil(d),Q=eqCfgCopie(P||eqProfilDefaut(d));
  if(!Q.strat||typeof eqStDef==='function'&&!eqStDef(Q.strat,d))Q.strat='minotor';
  EQ.strat=false;EQ.mode='tab';
  // La première fois : un écran d'accueil d'abord (ce que la page fait pour toi), puis les questions (31 octobre 2026).
  EQ.cfg={P:Q,prem:!P,intro:!P,suite:!P||!!suite,mod:null,avant:null,anim:true,persos:typeof eqStPersos==='function'?eqCfgCopie(eqStPersos(d)):[]};
  eqCfgSync(Q);
  EQ.cfg.etape=etape==null||etape>EQ_CFG_RECAP?(P?EQ_CFG_RECAP:0):etape;
  EQ.cfg.orig=P?eqCfgSig(Q):'';
  EQ.cfg.P.heures=eqHeuresNet(EQ.cfg.P.heures);EQ.cfg.P.arbre=eqArbreNet(EQ.cfg.P.arbre);if(!EQ_ANN[EQ.cfg.P.annonces])EQ.cfg.P.annonces='reduis';
}
function eqCfgOuvrir(etape,suite){
  eqCfgPrepare(etape,suite);
  eqRendre();eqCfgFocus();
  if(EQ.ouvert)eqSources();
}
function eqStratOuvrir(){eqCfgOuvrir(eqProfil()?99:0,!eqProfil())}
// Le focus va au titre de l'écran (un lecteur d'écran l'annonce ; Entrée continue).
function eqCfgFocus(){setTimeout(function(){var h=document.querySelector('#eq .eq-cfg h2');if(h&&EQ.cfg)try{h.focus({preventScroll:true})}catch(_){}},30)}
// Redessiner la stratégie seule (le tableau derrière ne bouge pas) ; le focus revient à son équivalent.
function eqCfgMaj(){
  var z=document.getElementById('eq-cfg');if(!z||!EQ.cfg){eqRendre();return}
  if(eqRendreTenu(document.getElementById('eq'),'cfg'))return;   // (une valeur tapée, puis Tab ou un clic : voir eqRendreTenu)
  if(EQ.rDiff==='cfg')EQ.rDiff=null;
  var a=document.activeElement,fo=a&&z.contains(a)?a.getAttribute('data-f'):null,sc=z.scrollTop;
  z.outerHTML=eqCfgHTML();
  var z2=document.getElementById('eq-cfg');if(z2)z2.scrollTop=sc;
  if(fo){var b=document.querySelector('#eq-cfg [data-f="'+fo+'"]');if(b)try{b.focus({preventScroll:true})}catch(_){}}
}
function eqCfgAller(etape){var c=EQ.cfg;if(!c)return;c.etape=Math.max(0,Math.min(EQ_CFG_RECAP,etape));c.anim=true;var z=document.getElementById('eq-cfg');if(z)z.scrollTop=0;eqCfgMaj();eqCfgFocus()}
function eqCfgSuivant(){
  var c=EQ.cfg;if(!c)return;
  // L'accueil de la première fois : « Régler en une minute » (ou Entrée) ouvre la première question.
  if(c.intro){c.intro=false;c.anim=true;var z0=document.getElementById('eq-cfg');if(z0)z0.scrollTop=0;eqCfgMaj();eqCfgFocus();return}
  if(c.cree){eqStCrSuivant();return}
  if(EQ_CFG[c.etape]&&EQ_CFG[c.etape].id==='heures'){var h=c.P.heures||{},pe=h.perso||[];
    if(pe.some(function(x){return !eqHMok(x.de)||!eqHMok(x.a)||x.de===x.a})){eqToast('Indique une heure de début et une heure de fin pour chaque tranche');return}
    if(!(h.sessions||[]).length&&!pe.length){eqToast('Garde au moins une session ou une tranche à toi');return}}
  if(c.etape>=EQ_CFG_RECAP){eqCfgEnregistrer();return}
  if(c.mod!=null||!c.suite){c.mod=null;c.avant=c.avantPersos=null;eqCfgAller(EQ_CFG_RECAP);return}
  eqCfgAller(c.etape+1);
}
// Retour : une question modifiée depuis le récapitulatif y revient telle qu'avant ; sinon d'un écran en arrière (au
// récapitulatif ouvert par « Ta stratégie », et au premier écran, la stratégie se ferme — la première fois, l'équation
// avec elle, sans rien enregistrer).
function eqCfgRetour(){
  var c=EQ.cfg;if(!c)return;
  // L'accueil : Échap ferme l'équation, sans rien écrire.
  if(c.intro){eqCfgFermer();return}
  if(c.cree){eqStCrRetour();return}
  if(c.mod!=null&&c.etape<EQ_CFG_RECAP){if(c.avant)c.P=c.avant;if(c.avantPersos)c.persos=c.avantPersos;c.avant=c.avantPersos=null;c.mod=null;eqCfgSync(c.P);eqCfgAller(EQ_CFG_RECAP);return}
  if(c.etape>=EQ_CFG_RECAP&&!c.suite){eqCfgFermer();return}
  if(c.etape>0){eqCfgAller(c.etape-1);return}
  // La première question de la première fois : retour à l'accueil.
  if(c.prem){c.intro=true;c.anim=true;eqCfgMaj();eqCfgFocus();return}
  eqCfgFermer();
}
// Fermer : la première fois, l'équation se ferme (rien d'enregistré) ; sinon, retour à l'équation (des changements → confirmation).
async function eqCfgFermer(){
  var c=EQ.cfg;if(!c||EQ._cfgEnCours)return;
  if(c.prem){EQ.cfg=null;eqFermer();return}
  if(eqCfgSig(c.P)!==c.orig&&typeof jdConfirmer==='function'){
    EQ._cfgEnCours=1;var ok=false;
    try{ok=await jdConfirmer({titre:'Abandonner les changements ?',texte:'Ta stratégie reste celle d’avant.',ok:'Abandonner',annuler:'Continuer',danger:true})}finally{EQ._cfgEnCours=0}
    if(!ok)return;
  }
  EQ.cfg=null;EQ.strat=false;eqSources();eqCalculerAutos();eqRendre();
  var b=document.querySelector('#eq .eq-strat-b');if(b)try{b.focus({preventScroll:true})}catch(_){}
}
function eqCfgModifier(i){var c=EQ.cfg;if(!c)return;c.avant=eqCfgCopie(c.P);c.avantPersos=eqCfgCopie(c.persos||[]);c.mod=i;eqCfgAller(i)}
// Les choix. Le marché change l'amplitude de base (ramenée à la même échelle) et les données lues.
function eqCfgChoisir(k,v){
  var c=EQ.cfg;if(!c)return;var P=c.P;
  // Ta stratégie de trading (strategies.js) : ses réglages conseillés se posent.
  if(k==='strat'){eqStChoisir(v);return}
  if(k==='marche'){
    var A=eqMarche(P.marche),B=eqMarche(v);
    // La base suit le marché : la conseillée (celle de ta stratégie) reste la conseillée ; une base à toi est ramenée à la même échelle.
    if(A.id!==B.id){var a0=Number(P.ampMin),rA=eqStAmpReco(Object.assign({},P,{marche:A.id})),rB=eqStAmpReco(Object.assign({},P,{marche:B.id}));
      P.ampMin=!(a0>0)||Math.abs(a0-rA)<1e-9?rB:eqArr(eqBorne(Math.round(a0/A.amp*B.amp/B.pas)*B.pas,B.min,B.max),B.tick)}
    P.marche=B.id;if(EQ.ouvert)eqSources();
  }else if(k==='heures'){
    var H=P.heures=P.heures&&Array.isArray(P.heures.sessions)?P.heures:eqHeuresNet(P.heures);
    if(v==='perso'){
      if(H.perso.length){if(!H.sessions.length){eqToast('Garde au moins une session ou une tranche à toi');eqCfgMaj();return}c.persoGarde=H.perso;H.perso=[]}
      else{H.perso=c.persoGarde&&c.persoGarde.length?c.persoGarde:[eqCfgTrancheDef(P,[])];c.persoGarde=null}
    }else if(eqSessOk(v)){
      var i=H.sessions.indexOf(v);
      if(i>=0){if(H.sessions.length===1&&!H.perso.length){eqToast('Garde au moins une session ou une tranche à toi');eqCfgMaj();return}H.sessions.splice(i,1)}
      else{H.sessions.push(v);H.sessions.sort(function(a,b){return eqSessRang(a)-eqSessRang(b)||(a<b?-1:a>b?1:0)})}
    }
  }
  else if(k==='annonces')P.annonces=EQ_ANN[v]?v:'reduis';
  else if(k==='contrat')P.contrat=v==='micro'?'micro':'mini';
  else if(/^arbre-/.test(k)){var t=k.slice(6);if(EQ_TYPES.indexOf(t)>=0)P.arbre[t]=eqBorne(Math.round(+v),1,4)}
  eqCfgMaj();
}
function eqCfgAmp(dir){var c=EQ.cfg;if(!c)return;var M=eqMarche(c.P.marche),v=Number(c.P.ampMin)>0?c.P.ampMin:eqStAmpReco(c.P);c.P.ampMin=eqArr(eqBorne(Math.round((v+dir*M.pas)/M.pas)*M.pas,M.min,M.max),M.tick);eqCfgMaj()}
function eqCfgAmpVal(v){var c=EQ.cfg;if(!c)return;var M=eqMarche(c.P.marche),x=parseFloat(String(v||'').replace(/\s/g,'').replace(',','.'));if(isFinite(x)&&x>0)c.P.ampMin=eqArr(eqBorne(x/M.mult,M.min,M.max),M.tick);eqCfgMaj()}
// Une tranche à toi : par défaut, l'ouverture du marché (la première), sinon l'heure qui suit la dernière.
function eqCfgTrancheDef(P,L){
  if(!L.length){var w=eqSessionTr('ouverture',eqMarche(P.marche),eqAuj());return {de:eqHm(w.de),a:eqHm(w.a)}}
  var d=eqMn(L[L.length-1].a);return {de:eqHm(d),a:eqHm(d+60)};
}
function eqCfgHeure(i,cote,v){var c=EQ.cfg;if(!c||!eqHMok(v))return;var x=c.P.heures.perso[i];if(!x)return;x[cote==='a'?'a':'de']=v;eqCfgMaj()}
function eqCfgTrancheAjouter(){
  var c=EQ.cfg;if(!c)return;var H=c.P.heures;H.perso.push(eqCfgTrancheDef(c.P,H.perso));eqCfgMaj();
  setTimeout(function(){var b=document.querySelector('#eq-cfg [data-f="h-de-'+(H.perso.length-1)+'"]');if(b)try{b.focus({preventScroll:true})}catch(_){}},30);
}
function eqCfgTrancheRetirer(i){
  var c=EQ.cfg;if(!c)return;var H=c.P.heures;
  if(H.perso.length===1&&!H.sessions.length){eqToast('Garde au moins une session ou une tranche à toi');return}
  H.perso.splice(i,1);eqCfgMaj();
  setTimeout(function(){var b=document.querySelector('#eq-cfg [data-f="'+(H.perso.length?'h-x-'+Math.max(0,i-1):'cc-heures-perso')+'"]');if(b)try{b.focus({preventScroll:true})}catch(_){}},30);
}
// Passer : la stratégie conseillée (avec les réponses déjà données), marquée passée.
function eqCfgPasser(){var c=EQ.cfg;if(!c)return;c.P.passe=true;eqCfgEnregistrer(true)}
function eqCfgEnregistrer(passe){
  var c=EQ.cfg;if(!c)return;
  var d=eqData(),P=eqCfgCopie(c.P),avant=eqProfil(d);
  P.v=1;P.marche=eqMarche(P.marche).id;P.heures=eqHeuresNet(P.heures);P.arbre=eqArbreNet(P.arbre);if(!EQ_ANN[P.annonces])P.annonces='reduis';
  var M=eqMarche(P.marche);P.ampMin=eqArr(eqBorne(Number(P.ampMin)>0?Number(P.ampMin):M.amp,M.min,M.max),M.tick);
  P.maj=new Date().toISOString();if(passe)P.passe=true;else delete P.passe;
  // Les stratégies à toi (créées, modifiées, supprimées dans le brouillon) ; la stratégie choisie doit exister.
  if(Array.isArray(c.persos)&&typeof eqStValide==='function'){var Lp=c.persos.filter(eqStValide).slice(0,12);if(Lp.length)d.eqStrategies=Lp;else delete d.eqStrategies}
  if(!P.strat||typeof eqStDefSauvee==='function'&&!eqStDefSauvee(P.strat,d))P.strat='minotor';
  d.eqProfil=P;saveUserData(d);
  EQ.cfg=null;EQ.strat=false;
  eqSources(!avant||avant.marche!==P.marche);eqCalculerAutos();if(EQ.f&&!EQ.f._neuf)eqEcrire();eqRendre();
  eqToast(passe?'Stratégie conseillée gardée · à régler quand tu veux':'Tes réglages sont enregistrés · ton plan les suit');
  setTimeout(function(){var b=document.querySelector('#eq .eq-x');if(b&&EQ.ouvert)try{b.focus({preventScroll:true})}catch(_){}},40);
}

/* Les réponses, en mots (le récapitulatif, les écrans). */
function eqCfgMarcheTxt(P){var M=eqMarche(P.marche),ct=eqContrat(P);return M.nom+' · '+(ct==='micro'?'en micro ('+M.micro+')':ct==='mini'?'en mini ('+M.id+')':M.id+' / '+M.micro)}
function eqCfgAmpTxt(P){var M=eqMarche(P.marche);return eqPts(P.ampMin,M)+(M.u==='ticks'?' ('+eqNum(P.ampMin,2)+' $ le baril)':M.id==='GC'?' ('+eqNum(P.ampMin,1)+' $ l’once)':'')}
// « Ouverture US · 15:30 → 17:30 » pour une seule réponse ; sinon « Ouverture US + Session Asian · 2 tranches à toi ».
function eqCfgHeuresTxt(P){var w=eqHeuresFen(P.heures,eqMarche(P.marche),eqAuj());return w.T.length===1?w.nom+' · '+w.t:w.nom}
function eqCfgArbreTxt(P){var a=eqArbreNet(P.arbre);return EQ_TYPES.map(function(t){return EQ_PH[t]+' T'+a[t]}).join(' · ')}
function eqCfgAnnTxt(P){return (EQ_ANN[P.annonces]||EQ_ANN.reduis).nom}
// Une carte à choisir (un seul choix par groupe, comme l'onboarding ; o.multi : une case qui se coche et se décoche
// seule, comme les heures) : coche verte, « Conseillé » en pastille neutre.
function eqCfgCarte(o){
  return '<button type="button" class="eq-cc'+(o.on?' on':'')+(o.multi?' case':'')+(o.cls?' '+o.cls:'')+'" role="'+(o.multi?'checkbox':'radio')+'" aria-checked="'+!!o.on+'" tabindex="'+(o.on||o.multi||o.tab?0:-1)+'" data-k="'+o.k+'" data-v="'+eqE(o.v)+'" data-f="cc-'+o.k+'-'+eqE(o.v)+'" onclick="eqCfgChoisir(this.dataset.k,this.dataset.v)">'
    +(o.ico?'<span class="eq-cc-i">'+o.ico+'</span>':'')
    +'<span class="eq-cc-t"><b>'+o.titre+'</b>'+(o.desc?'<span>'+o.desc+'</span>':'')+'</span>'
    +(o.plus||'')+(o.reco?'<em class="eq-reco">Conseillé</em>':'')+'<i class="eq-cc-ok" aria-hidden="true">'+eqIco('ok')+'</i></button>';
}
function eqCfgRadios(html,label,cls){return '<div class="eq-cg'+(cls?' '+cls:'')+'" role="radiogroup" aria-label="'+eqE(label)+'">'+html+'</div>'}

// 1. Le marché : les six de l'onboarding, avec leur micro, leur indice de volatilité et leur ouverture (heure de Paris).
function eqCfgE_marche(P){
  var reco=eqMarcheConseille(getUserData()||{}).id,k=eqAuj();
  return eqCfgRadios(EQ_MARCHES.map(function(M){
    return eqCfgCarte({k:'marche',v:M.id,on:P.marche===M.id,reco:M.id===reco,cls:'mk',
      titre:'<span class="eq-tk">'+M.id+'<small>'+M.micro+'</small></span>',desc:eqE(M.nom),
      plus:'<span class="eq-cc-m"><span>'+eqIco('vague')+eqE(M.vol[0])+'</span><span>'+eqIco('horloge')+'ouvre à '+eqHm(eqNyVersParis(k,M.ouv))+'</span></span>'})}).join(''),'Ton marché','g3')
    // Le contrat : le mini ou le micro (dix fois plus petit) ; ta taille du jour se dit et se calcule dans ce contrat.
    +'<p class="eq-cfg-sous" id="eq-cfg-ct">Et tu le trades en mini ou en micro ?</p>'
    +eqCfgRadios(['mini','micro'].map(function(ct){var M=eqMarche(P.marche);
      return eqCfgCarte({k:'contrat',v:ct,on:P.contrat===ct,tab:!P.contrat&&ct==='mini',cls:'ct',ico:eqIco('pile'),titre:'<span class="eq-tk">'+eqE(ct==='micro'?M.micro:M.id)+'<small>'+(ct==='micro'?'micro':'mini')+'</small></span>',
        desc:eqE(eqCtVaut(M,ct)+(ct==='micro'?' · dix fois plus petit : le plus petit contrat n’est jamais trop gros':' · le contrat standard'))})}).join(''),'Ton contrat','g2 ct');
}
// 2. L'amplitude de base : − / + au pas du marché, et le seuil du jour par type de compte (ta base × la semaine × le type ;
// chaque compte s'ajuste ensuite à son avancement).
function eqCfgApercu(P){
  var SM=EQ.src.marche,M=eqMarche(P.marche);
  if(SM.ref&&SM.ref!==M.id)return {e:'attente'};
  var D=SM.m,nq=D&&D.nq;
  if(!nq||!nq.d1)return {e:SM.e==='err'||SM.e==='repli'||(SM.e==='ok'&&!nq)?'off':'attente'};
  var MY=eqMarcheDuSym(nq.sym),k=eqAuj(),now=Date.now(),S=eqStratDe(P,null);
  var atr=eqCalcAtr(nq.d1,k,now,S.poids),vx=D.vol?eqCalcVxn(D.vol,k,now,M.vol):null;if(!atr)return {e:'off'};
  var ech=MY.id===M.id?1:M.id==='NQ'&&MY.id==='ES'?.25:MY.amp/M.amp;
  return {e:'ok',MY:MY,atr:atr,vx:vx,S:S,L:EQ_TYPES.map(function(t){var x=eqCalcSeuil({rA:atr.rA,rV:vx?vx.rV:null,type:t,S:S,ech:ech,pas:MY.seuilPas});return {t:t,v:x.v,x:x}})};
}
function eqCfgE_amplitude(P){
  // Le conseil : la base du marché × le facteur de ta stratégie (le scalping en attend moins, les annonces plus).
  var M=eqMarche(P.marche),R=eqStAmpReco(P),stA=eqStDef(P.strat)||EQ_STRATS[0],fa=stA.conseil&&Number(stA.conseil.amp)>0?Number(stA.conseil.amp):1;
  var v=Number(P.ampMin)>0?P.ampMin:R,A=eqCfgApercu(P),dif=Math.abs(v-R)>1e-9;
  var h='<div class="eq-amp">'
    +'<div class="eq-amp-v" role="group" aria-label="Ton amplitude de base">'
      +'<button type="button" class="eq-amp-b" data-f="amp-moins" onclick="eqCfgAmp(-1)" aria-label="Moins '+eqE(eqPts(M.pas,M))+'"'+(v<=M.min+1e-9?' disabled':'')+'>'+eqIco('moins')+'</button>'
      +'<label class="eq-amp-n"><input type="text" inputmode="decimal" data-f="amp-val" value="'+eqE(eqPts(v,M,{nu:true}).replace(/\s/g,''))+'" onchange="eqCfgAmpVal(this.value)" aria-label="Ton amplitude de base, en '+(M.u==='ticks'?'ticks':'points')+'"/><span>'+eqUnite(M)+'</span></label>'
      +'<button type="button" class="eq-amp-b" data-f="amp-plus" onclick="eqCfgAmp(1)" aria-label="Plus '+eqE(eqPts(M.pas,M))+'"'+(v>=M.max-1e-9?' disabled':'')+'>'+eqIco('plus')+'</button></div>'
    +'<p class="eq-amp-reco">'+(dif?'<em class="eq-reco">Conseillé : '+eqE(eqPts(R,M))+'</em><button type="button" class="eq-lien" data-f="amp-reco" onclick="EQ.cfg.P.ampMin='+R+';eqCfgMaj()">'+eqIco('retablir')+'Revenir au conseil</button>'
      :'<em class="eq-reco">Conseillé</em><span>'+(fa!==1?eqE('pour '+stA.nom+' : '+eqFx(fa)+' fois la base du marché ('+eqPts(M.amp,M)+')'):M.id==='NQ'?'la base de départ de Minotor':'à la même échelle que 60 pts sur le Nasdaq : la même part d’une journée de '+eqE(eqMin1(M.nom)))+'</span>')+'</p></div>';
  // Ce que ça donne aujourd'hui, par type de compte.
  var ap;
  if(A.e==='ok'){var S2=A.S,x0=A.L[0].x;
    ap='<div class="eq-amp-ap"><p class="eq-cfg-st">Aujourd’hui, pour un compte sans rien à protéger</p><div class="eq-amp-ts">'+A.L.map(function(y){
      return '<div class="eq-amp-t'+(y.x.plancher||y.x.plafond?' min':'')+'"><span class="eq-ph '+y.t+'">'+EQ_PH[y.t]+'</span><b>'+eqE(eqPts(y.v,A.MY))+'</b><small>'+eqE(eqSeuilTxt(y.x,y.t,A.MY,{sans:true}).replace(/^base [^×]+× /,''))+'</small></div>'}).join('')+'</div>'
    +'<p class="eq-cfg-n">La semaine passée : ATR pondéré '+eqE(eqPts(A.atr.pond,A.MY))+' ('+eqNum(A.atr.rA,2)+'× la normale)'+(A.vx?', '+A.vx.cle+' '+eqNum(A.vx.v,2)+(A.vx.moy?' ('+eqNum(A.vx.v/A.vx.moy,2)+'× sa moyenne)':''):'')+' → × '+eqFx(x0.fSem)+(A.MY.id!==M.id?' · données '+A.MY.id+' (repli)':'')+'. '
      +'Puis chaque compte s’ajuste à son avancement : × '+eqFx(S2.ampDd1)+' sous '+S2.brDd1+' % de drawdown restant (× '+eqFx(S2.ampDd2)+' sous '+S2.brDd2+' %), × '+eqFx(S2.ampAcquis)+' près de l’objectif ou au palier de payout, × '+eqFx(S2.ampAise)+' bien à l’aise ; jamais sous '+eqNum(S2.ampPlancher)+' % de ta base.</p></div>';
  }
  else ap='<div class="eq-amp-ap vide"><p class="eq-cfg-n">'+(A.e==='attente'?eqIco('sablier')+'Les données du jour arrivent : le seuil de chaque type de compte s’affichera ici.':eqIco('info')+'Pas de données de marché pour l’instant : tu verras le seuil du jour dans l’équation.')+'</p></div>';
  return h+ap;
}
// 3. Les heures (heure de Paris) : des sessions qui se cochent une à une (l'ouverture du marché et ses 120 premières
// minutes, toute la séance, la session européenne, la session asiatique) et tes tranches à toi, autant qu'il en faut.
function eqCfgE_heures(P){
  var M=eqMarche(P.marche),k=eqAuj(),h=P.heures&&Array.isArray(P.heures.sessions)?P.heures:eqHeuresNet(P.heures),pe=h.perso||[],A=eqAsie();
  var D={ouverture:['horloge','L’ouverture et les deux heures qui suivent.'],seance:['calendrier','De l’ouverture à la clôture de New York.'],
    europe:['globe','Francfort et Londres, jusqu’à l’ouverture.'],asie:['lune',A.dit||'Tokyo, Hong Kong et Sydney, pendant la nuit.']};
  // Les sessions conseillées par ta stratégie (« Conseillé ») ; une fenêtre de New York qu'elle conseille (la Silver Bullet, les
  // chiffres de 8 h 30) devient une case de plus, à l'heure de Paris du jour.
  var reco=((eqStConseil(P).heures||{}).sessions||['ouverture']),ny=reco.concat(h.sessions).filter(function(x,i,T){return eqSessNy(x)&&T.indexOf(x)===i});
  ny.forEach(function(id){var q=id.split('|');D[id]=['horloge','À New York : '+q[1]+' → '+q[2]+'.']});
  var cartes=EQ_SESSIONS.concat(ny).map(function(id){var w=eqSessionTr(id,M,k);
    return eqCfgCarte({k:'heures',v:id,on:h.sessions.indexOf(id)>=0,multi:true,reco:reco.indexOf(id)>=0,ico:eqIco(D[id][0]),titre:eqE(w.nom),desc:'<span class="eq-cc-h">'+eqE(w.t)+'</span>'+eqE(D[id][1])})}).join('')
    +eqCfgCarte({k:'heures',v:'perso',on:pe.length>0,multi:true,cls:'perso',ico:eqIco('crayon'),titre:'Tes horaires',
      desc:'<span class="eq-cc-h">'+(pe.length?eqE(pe.map(function(x){return x.de+' → '+x.a}).join(' · ')):'—')+'</span>'+(pe.length?eqE(eqPlur(pe.length,'tranche')+' à toi, avec tes sessions cochées.'):'Tes propres tranches, de … à …, autant qu’il en faut.')});
  var liste=pe.length?'<div class="eq-hp-perso" role="group" aria-label="Tes tranches (heure de Paris)">'+pe.map(function(x,i){
      return '<div class="eq-hp-l"><span>De</span><input type="time" data-f="h-de-'+i+'" value="'+eqE(x.de)+'" onchange="eqCfgHeure('+i+',\'de\',this.value)" aria-label="'+eqE('Début de la tranche '+(i+1)+' (heure de Paris)')+'"/>'
        +'<span>à</span><input type="time" data-f="h-a-'+i+'" value="'+eqE(x.a)+'" onchange="eqCfgHeure('+i+',\'a\',this.value)" aria-label="'+eqE('Fin de la tranche '+(i+1)+' (heure de Paris)')+'"/>'
        +'<button type="button" class="eq-rond eq-hp-x" data-f="h-x-'+i+'" onclick="eqCfgTrancheRetirer('+i+')" aria-label="'+eqE('Retirer la tranche '+x.de+' → '+x.a)+'">'+eqIco('x')+'</button></div>'}).join('')
    +'<button type="button" class="eq-pil eq-hp-plus" data-f="h-plus" onclick="eqCfgTrancheAjouter()">'+eqIco('plus')+'Ajouter une tranche</button></div>':'';
  // La frise : toutes les tranches (réunies) et le prime time de chacune.
  var W=eqHeuresFen(h,M,k),Pr=eqPrimes(W.L,eqStratDe(P,null).primeDuree),x=function(m){return (Math.max(0,Math.min(1440,m))/1440*100).toFixed(2)},ouv=eqNyVersParis(k,M.ouv),clo=eqNyVersParis(k,M.clo);
  var seg=function(L,tag){return L.map(function(w){return eqSegs(w).map(function(g){return '<'+tag+' style="left:'+x(g[0])+'%;width:'+Math.max(.6,x(g[1])-x(g[0])).toFixed(2)+'%"></'+tag+'>'}).join('')}).join('')};
  var prT=Pr.map(function(w){return w.t}).join(' · ');
  var frise='<div class="eq-cfg-frise" role="img" aria-label="'+eqE('Ta fenêtre '+W.t+', ton prime time par défaut '+prT+', heure de Paris')+'"><div class="eq-frise">'
      +'<i class="s-as" style="left:0;width:'+x(540)+'%"></i><i class="s-eu" style="left:'+x(540)+'%;width:'+Math.max(0,x(ouv)-x(540)).toFixed(2)+'%"></i><i class="s-us" style="left:'+x(ouv)+'%;width:'+Math.max(0,x(clo)-x(ouv)).toFixed(2)+'%"></i>'
      +seg(W.L,'u')+seg(Pr,'s')+'</div>'
    +'<div class="eq-frise-e">'+[0,540,ouv,clo].map(function(m){return '<span style="left:'+x(m)+'%">'+eqHm(m)+'</span>'}).join('')+'</div>'
    +'<p class="eq-cfg-leg"><span><i class="f"></i>Ta fenêtre '+eqE(W.t)+'</span><span><i class="p"></i>Prime time par défaut '+eqE(prT)+'</span></p></div>';
  var act=eqActifs(),avec=act.filter(function(n){var F=typeof riskData==='function'?riskData().comptes:null;return F&&F[n]&&Array.isArray(F[n].horaires)&&F[n].horaires.length});
  return '<div class="eq-cg g2 heures" role="group" aria-label="Tes heures : coche une ou plusieurs sessions, ou tes tranches">'+cartes+'</div>'+liste+frise
    +(avec.length?'<p class="eq-cfg-n">'+eqIco('info')+eqE(avec.length===act.length?'Tes '+eqPlur(act.length,'compte')+' actifs ont leurs horaires dans ta Discipline : ils les gardent.':eqPlur(avec.length,'compte')+' sur '+act.length+' ont leurs horaires dans ta Discipline : '+(avec.length>1?'ils les gardent':'il les garde')+'.')+'</p>':'');
}
// 4. L'arbre : la branche de chaque type de compte, et l'image de la séquence qui se répète.
function eqCfgE_arbre(P){
  var a=eqArbreNet(P.arbre);
  var lignes=eqArbreChoixHTML(a,EQ_TYPES,'','eqCfgChoisir');
  return '<div class="eq-arb">'+eqArbreHTML(a,{anim:!!(EQ.cfg&&EQ.cfg.anim)})+'</div><div class="eq-arb-ls">'+lignes+'</div>'
    +'<p class="eq-cfg-n">'+eqIco('info')+'Chaque matin, le conseil part de ton arbre et entre plus tard si la journée l’exige : un cran sous 50 % de drawdown restant (deux sous 25 %), un cran pour protéger un acquis (challenge à 80 % de l’objectif, palier de payout), un cran un jour de prudence ou de volatilité extrême.</p>';
}
// 5. Les annonces.
function eqCfgE_annonces(P){
  var ic={coupe:'pause',reduis:'pile',trade:'eclair'};
  return eqCfgRadios(['coupe','reduis','trade'].map(function(k){var A=EQ_ANN[k];
    return eqCfgCarte({k:'annonces',v:k,on:P.annonces===k,reco:k===(eqStConseil(P).annonces||'reduis'),ico:eqIco(ic[k]),titre:eqE(A.nom),desc:eqE(A.dit)})}).join(''),'Les annonces','g3 ann');
}
var EQ_CFG_DIT={
  strategie:'Elle décide de ce que Minotor regarde et de ce qui est pour toi : chaque stratégie a ses conditions de marché, ses règles d’entrée et ses heures. Choisis-en une connue, ou crée la tienne.',
  marche:'C’est le marché que Minotor lit partout : l’amplitude, le retracement, la volatilité, la tendance et où on se situe.',
  amplitude:'Ton amplitude de base. Chaque matin, chaque compte l’ajuste selon son type et son avancement — plus il doit être protégé, plus il attend un grand mouvement — et selon la volatilité de la semaine passée.',
  heures:'Heure de Paris. Coche une ou plusieurs sessions, ajoute tes tranches : réunies, elles font la fenêtre de tout compte qui n’a pas ses horaires dans ta Discipline ; les 120 premières minutes de chaque tranche font ton prime time quand tes carnets manquent de trades.',
  arbre:'Tn : tu entres en contrarien après la n-ième séquence amplitude → dynamique → matelas. Plus le compte est sûr, plus il entre tard.',
  annonces:'Les jours de CPI, de NFP ou de Fed : combien de temps l’annonce pèse dans ton plan, et ce que l’avis te rappelle.'
};
// Le récapitulatif : une ligne par réponse, « Modifier », et ce que chaque réponse règle.
function eqCfgRecap(P){
  var M=eqMarche(P.marche),w=eqHeuresFen(P.heures,M,eqAuj()),A=EQ_ANN[P.annonces]||EQ_ANN.reduis,adm=eqAdmin(),pr=eqPrimes(w.L,eqStratDe(P,null).primeDuree);
  var L0=eqStRecapLigne(P),lignes={
    strategie:[L0[0],L0[1]],
    marche:[eqCfgMarcheTxt(P),'Lu partout ; volatilité : '+M.vol[0]+(M.vol[1]?' (sinon '+M.vol[1]+')':'')+'.'+(eqContrat(P)?' Ta taille du jour se dit en '+(eqContrat(P)==='micro'?'micros ('+eqCtVaut(M,'micro')+')':'minis ('+eqCtVaut(M,'mini')+')')+'.':' Ton contrat (mini ou micro) n’est pas encore dit.')],
    amplitude:[eqCfgAmpTxt(P),'Ta base : chaque compte l’ajuste chaque matin à la semaine passée, à son type et à son avancement (jamais sous '+eqNum(eqStratDe(P,null).ampPlancher)+' %).'],
    heures:[eqCfgHeuresTxt(P),(w.T.length>1?'Ta fenêtre : '+w.t+'. ':'')+'Pour les comptes sans horaires dans ta Discipline ; prime time par défaut '+pr.map(function(x){return x.t}).join(', ')+'.'],
    arbre:[eqCfgArbreTxt(P),'Le conseil du jour part de là, et entre plus tard quand la journée l’exige.'],
    annonces:[eqCfgAnnTxt(P),'Une annonce forte pèse '+A.news+' min après sa sortie'+(P.annonces==='trade'?' ; ton jour ne perd pas de cran pour elle':'')+'.']
  };
  var sur=adm&&(getUserData()||{}).eqStrat;
  return '<ul class="eq-rec">'+EQ_CFG.map(function(E,i){var F=eqCfgFam(E);
    return '<li style="--eq-c:'+F.c+'"><span class="eq-rec-i">'+eqIco(E.ico)+'</span><div><em>'+eqE(E.nom)+'</em><b>'+eqE(lignes[E.id][0])+'</b><small>'+eqE(lignes[E.id][1])+'</small></div>'
      +'<button type="button" class="eq-pil" data-f="rec-'+E.id+'" onclick="eqCfgModifier('+i+')" aria-label="'+eqE('Modifier : '+E.nom)+'">'+eqIco('crayon')+'<span>Modifier</span></button></li>'}).join('')+'</ul>'
    +(adm?'<div class="eq-rec-x"><div><b>'+eqIco('reglage')+'Réglages experts</b><small>Les seuils un par un, tels que ta stratégie les règle'+(sur&&Object.keys(sur).filter(function(k){return k!=='_marche'}).length?' — des surcharges sont posées':'')+'. Réservé aux admins.</small></div>'
      +'<button type="button" class="eq-pil eq-rec-xb" data-f="rec-experts" onclick="eqExpertsOuvrir()">'+eqIco('reglage')+'<span>Réglages experts</span></button></div>':'');
}
/* L'accueil de la première fois (31 octobre 2026) : ce que Ma stratégie fait pour toi en trois lignes, puis « Régler en une
   minute » (les questions) ou « Commencer avec la stratégie conseillée » (Passer). Échap ferme sans rien écrire. */
function eqCfgIntroHTML(){
  var L=[[eqFeu3HTML(null,'mini'),'Ton feu du jour','Vert, prudence ou stop, et la taille qui va avec.'],
    [eqIco('pile'),'Ta taille et ton entrée','Le clip size et la branche T1 → T4, compte par compte, d’un geste.'],
    [eqIco('cloche'),'Tes heures et les annonces','À plat autour du CPI, du NFP ou de la Fed, si tu le veux.']];
  return '<ul class="eq-cfg-intro">'+L.map(function(x){return '<li><span class="eq-cfg-ii" aria-hidden="true">'+x[0]+'</span><span><b>'+eqE(x[1])+'</b><small>'+eqE(x[2])+'</small></span></li>'}).join('')+'</ul>';
}
function eqCfgHTML(){
  var c=EQ.cfg;if(!c)return '';
  // Créer (ou modifier) une stratégie à toi : ses trois écrans, dans la même fenêtre (strategies.js).
  if(c.cree)return eqStCreerHTML();
  if(c.intro){var an=c.anim&&!eqCalme();c.anim=false;
    return '<div class="eq-cfg intro'+(an?' entre':'')+'" id="eq-cfg" role="dialog" aria-modal="true" aria-labelledby="eq-cfg-h">'
      +'<header class="eq-cfg-top"><div class="eq-marque"><span class="eq-logo">'+eqIco('reglage')+'</span><div><b>Ta stratégie</b><small>Une minute, en langage de trader</small></div></div><span class="eq-cfg-prog" aria-hidden="true"></span>'
        +'<div class="eq-cfg-act"><button type="button" class="eq-rond eq-cfg-x" data-f="cfg-x" onclick="eqCfgFermer()" aria-label="Fermer Ma stratégie (Échap)">'+eqIco('x')+'</button></div></header>'
      +'<div class="eq-cfg-main"><section class="eq-cfg-sc in">'
        +'<p class="eq-cfg-sur"><span class="eq-cfg-si">'+eqIco('reglage')+'</span>Bienvenue dans Ma stratégie</p>'
        +'<h2 id="eq-cfg-h" tabindex="-1" data-f="cfg-h">Ton plan de risque, prêt chaque matin</h2>'
        +'<p class="eq-cfg-dit">Minotor lit le marché, tes comptes et les annonces, et te dit avant la séance ton feu, ta taille et quand entrer. Six réponses suffisent pour qu’il te ressemble.</p>'
        +'<div class="eq-cfg-corps">'+eqCfgIntroHTML()+'</div></section></div>'
      +'<footer class="eq-cfg-pied"><div></div>'
        +'<span class="eq-cfg-k"><span><kbd>Entrée</kbd>commencer</span><span><kbd>Échap</kbd>fermer</span></span>'
        +'<div class="eq-cfg-pd"><button type="button" class="eq-pil eq-cfg-passer" data-f="cfg-passer" onclick="eqCfgPasser()" data-tip="Garder la stratégie conseillée, à régler quand tu veux">Commencer avec la stratégie conseillée</button>'
          +'<button type="button" class="eq-pil or eq-cfg-go" data-f="cfg-go" onclick="eqCfgSuivant()"><span>Régler en une minute</span>'+eqIco('fleche')+'</button></div></footer>'
    +'</div>';
  }
  var P=c.P,e=c.etape,rec=e>=EQ_CFG_RECAP,E=rec?null:EQ_CFG[e],F=E?eqCfgFam(E):null,anim=c.anim&&!eqCalme(),nb=EQ_NB_MOT[EQ_CFG.length]||String(EQ_CFG.length);
  c.anim=false;
  var prog='<ol class="eq-cfg-prog" aria-label="Les questions">'+EQ_CFG.map(function(x,i){var Fx=eqCfgFam(x);
      return '<li class="'+(i<e?'fait':i===e?'cours':'')+'" style="--eq-c:'+Fx.c+'"><span>'+(i<e||rec?eqIco('ok'):'')+eqE(x.nom)+'</span><i></i></li>'}).join('')
    +'<li class="'+(rec?'cours':'')+' rec"><span>Récapitulatif</span><i></i></li></ol>';
  var corps=rec?eqCfgRecap(P):({strategie:eqCfgE_strategie,marche:eqCfgE_marche,amplitude:eqCfgE_amplitude,heures:eqCfgE_heures,arbre:eqCfgE_arbre,annonces:eqCfgE_annonces})[E.id](P);
  var sur=rec?(c.prem?'Avant ton premier plan':'Mes réglages'):'Question '+(e+1)+' sur '+EQ_CFG.length+' · '+E.nom;
  var titre=rec?(c.prem?'Tes réglages, en '+nb+' réponses':'Tes réglages'):E.q;
  var dit=rec?'Minotor en tire ses seuils, en coulisse. Tu peux changer chaque réponse quand tu veux.':EQ_CFG_DIT[E.id];
  // (la première question de la première fois revient à l'accueil)
  var mod=!rec&&c.mod!=null,avant=mod?'Annuler':rec?(c.suite?'Retour':''):e>0||c.prem?'Retour':'';
  var go=rec?'Enregistrer ma stratégie':mod||!c.suite?'Valider':e===EQ_CFG.length-1?'Voir le récapitulatif':'Continuer';
  return '<div class="eq-cfg'+(anim?' entre':'')+'" id="eq-cfg" role="dialog" aria-modal="true" aria-labelledby="eq-cfg-h">'
    +'<header class="eq-cfg-top"><div class="eq-marque"><span class="eq-logo">'+eqIco('reglage')+'</span><div><b>Mes réglages</b><small>'+(c.prem?eqMaj1(nb)+' questions, en langage de trader':'Tes réponses règlent ton plan de chaque jour')+'</small></div></div>'
      +prog
      +'<div class="eq-cfg-act">'+(c.prem||(c.suite&&eqProfil()&&eqProfil().passe)?'<button type="button" class="eq-pil eq-cfg-passer" data-f="cfg-passer" onclick="eqCfgPasser()" data-tip="Garder la stratégie conseillée, à régler quand tu veux">Passer</button>':'')
        +'<button type="button" class="eq-rond eq-cfg-x" data-f="cfg-x" onclick="eqCfgFermer()" aria-label="'+(c.prem?'Fermer Ma stratégie (Échap au premier écran)':'Revenir à Ma stratégie')+'">'+eqIco('x')+'</button></div></header>'
    +'<div class="eq-cfg-main"><section class="eq-cfg-sc'+(rec?' rec':'')+(E&&E.id==='strategie'?' st':'')+'"'+(F?' style="--eq-c:'+F.c+'"':'')+'>'
      +'<p class="eq-cfg-sur">'+(E?'<span class="eq-cfg-si">'+eqIco(E.ico)+'</span>':'<span class="eq-cfg-si">'+eqIco('reglage')+'</span>')+eqE(sur)+'</p>'
      +'<h2 id="eq-cfg-h" tabindex="-1" data-f="cfg-h">'+eqE(titre).replace(/(\S+-\S+)/g,'<span class="eq-nw">$1</span>')+'</h2><p class="eq-cfg-dit">'+eqE(dit)+'</p>'
      +'<div class="eq-cfg-corps">'+corps+'</div></section></div>'
    +'<footer class="eq-cfg-pied"><div>'+(avant?'<button type="button" class="eq-pil" data-f="cfg-retour" onclick="eqCfgRetour()">'+eqIco('retourG')+avant+'</button>':'')+'</div>'
      +'<span class="eq-cfg-k"><span><kbd>Entrée</kbd>'+(rec?'enregistrer':mod?'valider':'continuer')+'</span><span><kbd>Échap</kbd>'+(mod?'annuler':'revenir')+'</span></span>'
      +'<div class="eq-cfg-pd">'+(rec&&!c.prem&&!c.suite?'<button type="button" class="eq-pil" data-f="cfg-fermer" onclick="eqCfgFermer()">Fermer</button>':'')
        +'<button type="button" class="eq-pil or eq-cfg-go" data-f="cfg-go" onclick="eqCfgSuivant()">'+(rec?eqIco('ok')+'<span>'+go+'</span>':'<span>'+go+'</span>'+eqIco('fleche'))+'</button></div></footer>'
  +'</div>';
}

/* ══════════ « Réglages experts » : les seuils un par un (les deux admins) ══════════
   Les valeurs effectives (celles que ta stratégie règle, puis les surcharges) ; une surcharge s'écrit dans
   data.eqStrat (avec _marche : une surcharge en points absolus ou à l'échelle d'un indice de volatilité ne vaut que
   pour ce marché) ; revenir à la valeur de ta stratégie l'efface ; « Rétablir » les efface toutes. */
function eqStratHTML(){
  var d=getUserData()||{},P=eqProfilEff(d),M=eqMarche(P.marche),S=eqStrat(),B=S.prof||S;
  var vis=EQ_STRAT_DEF.filter(function(x){return !x.si||x.si(M)}),mod=vis.filter(function(x){return S[x.k]!==B[x.k]}).length;
  var dec=function(p){return (String(Number(p.toFixed(6))).split('.')[1]||'').length};
  var fmt=function(x,v){var b=eqDefM(x,M),m=b.mult||1;return eqNum(Number((v*m).toFixed(6)),dec(b.pas*m))};
  var un=function(x){var b=eqDefM(x,M);return b.u||''};
  return '<div class="eq-st" role="dialog" aria-modal="true" aria-label="Réglages experts"><div class="eq-st-fond" onclick="eqStratFermer()"></div>'
    +'<aside class="eq-st-p"><header class="eq-st-h"><div><b>'+eqIco('reglage')+'Réglages experts</b><small>Les seuils de Minotor, tels que ta stratégie les règle ('+eqE(M.nom)+'). '+(mod?eqPlur(mod,'surcharge','surcharges')+'.':'Aucune surcharge.')+'</small></div>'
      +'<button type="button" class="eq-rond eq-st-x" onclick="eqStratFermer()" aria-label="Fermer (Échap)">'+eqIco('x')+'</button></header>'
    +'<div class="eq-st-c">'+EQ_STRAT_G.map(function(g,gi){
      var L=vis.filter(function(x){return x.g===g[0]}),F=EQ_FAM_DE[g[0]]||null,Fp=gi?EQ_FAM_DE[EQ_STRAT_G[gi-1][0]]||null:null;
      if(!L.length)return '';
      // Un repère de famille au premier groupe de chacune (le marché, le moment, tes comptes).
      return (F&&F!==Fp?'<p class="eq-st-fam" style="--eq-c:'+F.c+'">'+eqIco(F.i)+eqE(F.nom)+'</p>':'')
        +'<section class="eq-st-g'+(F?' fam':'')+'"'+(F?' style="--eq-c:'+F.c+'"':'')+'><h3>'+eqIco(g[2])+eqE(g[1])+'</h3>'+L.map(function(x){var v=S[x.k],m=v!==B[x.k],lab=eqDefLab(x,M);
        return '<div class="eq-st-r'+(m?' mod':'')+'"><div class="eq-st-t"><b>'+eqE(lab)+'</b><span>'+eqE(x.d)+(m?' <em>Ta stratégie : '+fmt(x,B[x.k])+(un(x)?' '+eqE(un(x)):'')+'</em>':'')+'</span></div>'
          +'<div class="eq-st-v"><button type="button" data-k="'+x.k+'" onclick="eqStratPas(this.dataset.k,-1)" aria-label="Moins">'+eqIco('moins')+'</button>'
          +'<input type="text" inputmode="decimal" data-f="st-'+x.k+'" data-k="'+x.k+'" value="'+eqE(fmt(x,v).replace(/\s/g,''))+'" onchange="eqStratVal(this.dataset.k,this.value)" aria-label="'+eqE(lab)+'"/>'
          +'<button type="button" data-k="'+x.k+'" onclick="eqStratPas(this.dataset.k,1)" aria-label="Plus">'+eqIco('plus')+'</button>'+(un(x)?'<span>'+eqE(un(x))+'</span>':'')+'</div></div>'}).join('')+'</section>'}).join('')+'</div>'
    +'<footer class="eq-st-f"><button type="button" class="eq-pil" onclick="eqStratRetablir()"'+(mod?'':' disabled')+'>'+eqIco('retablir')+'Rétablir ta stratégie</button>'
      +'<button type="button" class="eq-pil or" onclick="eqStratFermer()">'+eqIco('ok')+'Terminé</button></footer></aside></div>';
}
function eqExpertsOuvrir(){if(!eqAdmin())return;EQ.strat=true;eqRendre();setTimeout(function(){var b=document.querySelector('#eq .eq-st-x');if(b)try{b.focus({preventScroll:true})}catch(_){}},30)}
function eqStratFermer(){EQ.strat=false;eqRendre();var b=document.querySelector('#eq .eq-rec-xb')||document.querySelector('#eq .eq-strat-b');if(b)try{b.focus({preventScroll:true})}catch(_){}}
// Une surcharge (valeur dans l'unité affichée : ticks pour le pétrole) ; la valeur de ta stratégie efface la surcharge.
function eqStratSet(k,v){
  if(!eqAdmin())return;
  var x=EQ_STRAT_DEF.find(function(y){return y.k===k});if(!x||!isFinite(v))return;
  var d=eqData(),M=eqMarche(eqProfilEff(d).marche),b=eqDefM(x,M),B=(eqStrat().prof||{})[k];
  v=eqBorne(Math.round(v*1e6)/1e6,b.min,b.max);if(x.abs)v=eqArr(v,M.tick);
  if(!d.eqStrat||typeof d.eqStrat!=='object')d.eqStrat={};
  var s=d.eqStrat;
  // Des surcharges posées pour un autre marché : celles en points absolus ou de volatilité n'ont plus de sens ici.
  if((s._marche||'NQ')!==M.id){EQ_STRAT_DEF.forEach(function(y){if(y.abs||y.vol)delete s[y.k]});delete s.vxnExt;delete s.vxnEnd}
  s._marche=M.id;
  if(B!=null&&Math.abs(v-B)<1e-9)delete s[k];else s[k]=v;
  if(!Object.keys(s).filter(function(q){return q!=='_marche'}).length)delete d.eqStrat;
  saveUserData(d);
  eqCalculerAutos();if(EQ.f&&!EQ.f._neuf)eqEcrire();eqRendre();
}
function eqStratVal(k,v){var x=EQ_STRAT_DEF.find(function(y){return y.k===k}),M=eqMarche(eqProfilEff().marche),m=x?eqDefM(x,M).mult||1:1,n=parseFloat(String(v||'').replace(/\s/g,'').replace(',','.'));if(isFinite(n))eqStratSet(k,n/m);else eqRendre()}
function eqStratPas(k,dir){var x=EQ_STRAT_DEF.find(function(y){return y.k===k});if(!x)return;var M=eqMarche(eqProfilEff().marche);eqStratSet(k,eqStrat()[k]+dir*eqDefM(x,M).pas)}
async function eqStratRetablir(){
  var ok=typeof jdConfirmer==='function'?await jdConfirmer({titre:'Revenir à ta stratégie ?',texte:'Toutes les surcharges s’effacent : les seuils reviennent à ceux que tes réponses règlent.',ok:'Rétablir'}):true;
  if(!ok)return;
  var d=eqData();delete d.eqStrat;saveUserData(d);
  eqCalculerAutos();if(EQ.f&&!EQ.f._neuf)eqEcrire();eqRendre();eqToast('Seuils de ta stratégie rétablis');
}

/* ══════════ Les gestes ══════════ */
function eqToucher(){EQ.sale=true;eqCalculerAutos();eqEcrire();EQ.sale=false}
function eqNiv(id,j){
  if(EQ_LOCK.indexOf(id)>=0&&!eqAncienne(EQ.f))return;
  if(eqEstConseil(id,EQ.f)||eqEstIndic(id,EQ.f))return;   // un conseil, une indication ne se notent pas
  var f=EQ.f,e=eqEtat(id),n=f.n[id]||(f.n[id]={});
  if(e.niv===j&&!e.estAuto){n.niv=null;n.man=true}   // un second clic le retire
  else{n.niv=j;n.man=true;n.nivMan=true;if(n.val==null&&e.val!=null)n.val=e.val}
  delete n.auto;
  eqToucher();EQ.flash=id;   // la tuile s'allume, dans la couleur de sa famille
  if(EQ.mode==='pas'&&n.niv!=null&&!eqCalme()){eqRendre();setTimeout(function(){var L=eqCheminEtapes();if(EQ.mode==='pas'&&EQ.pas<L.length&&L[EQ.pas]===id)eqPasAller(EQ.pas+1)},260)}
  else eqRendre();
}
function eqNote(id,v){
  var n=EQ.f.n[id]||(EQ.f.n[id]={}),e=eqEtat(id);
  if(n.niv==null&&!n.man&&e.niv!=null&&!e.estAuto&&!e.lock&&!e.conseil){n.niv=e.niv;n.val=e.val}
  n.note=String(v||'').slice(0,240);
  EQ.sale=true;clearTimeout(EQ.tNote);EQ.tNote=setTimeout(function(){if(EQ.ouvert){eqEcrire();EQ.sale=false;eqMajAvis()}},350);
}
// Rendre un paramètre à sa source.
function eqRetour(id){var n=EQ.f.n[id];if(n){if(n.note)EQ.f.n[id]={note:n.note};else delete EQ.f.n[id]}delete EQ.f.eq[id];eqToucher();eqRendre()}
// Un réglage par compte : la valeur tapée n'est plus recalculée ; ↺ la rend au conseil. eqCptSetTous : la même pour
// plusieurs comptes (ceux d'un groupe linké), en un seul calcul.
function eqCptSet(id,nom,o){eqCptSetTous(id,[nom],o)}
function eqCptSetTous(id,noms,o){
  var f=EQ.f;if(!f.cpt||typeof f.cpt!=='object')f.cpt={};
  noms.forEach(function(nom){var c=f.cpt[nom]||(f.cpt[nom]={});c[id]=Object.assign(c[id]||{},o,{man:true})});
  var n=f.n[id];if(n&&!n.man){delete n.niv;delete n.val}
  eqToucher();EQ.flash=id;eqRendre();eqDireReglage(id,noms);
}
// Chaque compte sa valeur (la ligne « Tous tes comptes », un groupe de conseil du chemin) : M = {compte: {val | t}}, en un calcul.
function eqCptSetChacun(id,M){
  var f=EQ.f,noms=Object.keys(M||{});if(!noms.length)return;if(!f.cpt||typeof f.cpt!=='object')f.cpt={};
  noms.forEach(function(nom){var c=f.cpt[nom]||(f.cpt[nom]={});c[id]=Object.assign(c[id]||{},M[nom],{man:true})});
  var n=f.n[id];if(n&&!n.man){delete n.niv;delete n.val}
  eqToucher();EQ.flash=id;eqRendre();eqDireReglage(id,noms);
}
// Ce qu'entend un lecteur d'écran après un réglage : le compte et sa nouvelle valeur, ou combien de comptes ont bougé.
function eqDireReglage(id,noms){
  if(noms.length===1)eqDire(eqNomCompte(noms[0])+' : '+eqTexteCompte(id,noms[0]));
  else eqDire(eqP(id).name+' : '+eqPlur(noms.length,'compte')+' réglés');
}
function eqCptOter(id,nom){var c=EQ.f.cpt&&EQ.f.cpt[nom];if(c&&c[id]){delete c[id].man;delete c[id].val;delete c[id].niv;delete c[id].t}}
function eqCptRetour(id,nom){eqCptOter(id,nom);var n=EQ.f.n[id];if(n&&!n.man){delete n.niv;delete n.val}eqToucher();eqRendre();eqDire(eqNomCompte(nom)+' : retour au conseil')}
/* Un lot de comptes (EQ.lots[cle]) d'un cran : chacun à partir de sa propre valeur — un live reste plus petit qu'un challenge
   (un groupe linké, lui, aligne ses comptes : eqGrPas). La taille : ± 1 contrat ; la branche : ± une séquence (un jour de stop,
   « − » donne à chacun la branche qu'il attendrait sans le stop) ; l'amplitude : ± le pas du marché. */
function eqLotPas(id,cle,d){
  var noms=EQ.lots[cle]||[],A=EQ.auto[id],M={};if(!noms.length||!A||!A.cpt)return;
  var mk=(EQ.ctx&&EQ.ctx.mk)||eqMk(),p=eqAmpPasDe(mk);
  noms.forEach(function(nom){var r=A.cpt[nom];if(!r)return;
    if(id==='clipsize'){var v=Math.max(0,Math.min(999,(r.clip||0)+d));if(v!==r.clip)M[nom]={val:v}}
    else if(id==='branche'){
      if(r.stop){if(d<0)M[nom]={t:Math.max(1,Math.min(5,r.brut||1))};return}
      var b=r.au?5:r.conseil,t=Math.max(1,Math.min(5,b+d));if(t!==b)M[nom]={t:t};
    }else if(id==='amplitude'){
      var s=r.seuil||0;if(!(s>0)&&d<0)return;
      var s2=Math.max(p,eqArr(Math.round((s+d*p)/p)*p,mk.tick));if(s2!==s)M[nom]={val:s2};
    }
  });
  if(!Object.keys(M).length){eqDire(d<0?'Déjà au plus bas':'Déjà au plus haut');return}
  eqCptSetChacun(id,M);
}
// Une valeur tapée pour un lot : la même pour tous ses comptes ; un champ vidé leur rend leur conseil.
function eqLotVal(id,cle,v){
  var noms=EQ.lots[cle]||[];if(!noms.length)return;
  if(String(v==null?'':v).trim()===''){eqLotRetour(id,cle);return}
  if(id==='clipsize'){var x=parseInt(String(v),10);if(!isFinite(x)||x<0){eqRendre();return}eqCptSetTous(id,noms,{val:Math.min(999,x)});return}
  if(id==='amplitude'){var mk=(EQ.ctx&&EQ.ctx.mk)||eqMk(),y=parseFloat(String(v).replace(/\s/g,'').replace(',','.'));if(!isFinite(y)||y<=0){eqRendre();return}
    eqCptSetTous(id,noms,{val:eqArr(Math.max(mk.tick,y/mk.mult),mk.tick)})}
}
function eqLotRetour(id,cle){
  var noms=EQ.lots[cle]||[];if(!noms.length)return;
  noms.forEach(function(n){eqCptOter(id,n)});
  var n=EQ.f.n[id];if(n&&!n.man){delete n.niv;delete n.val}
  eqToucher();eqRendre();eqDire(eqP(id).name+' : retour au conseil sur '+eqPlur(noms.length,'compte'));
}
// ↑ ↓ dans un champ (un compte, un groupe linké, un lot, ta taille normale) : un cran, comme − / + ; Entrée reste le change.
function eqFleche(e,el){
  if(!e||!el||(e.key!=='ArrowUp'&&e.key!=='ArrowDown')||e.altKey||e.metaKey||e.ctrlKey||e.shiftKey)return;
  e.preventDefault();var d=e.key==='ArrowUp'?1:-1,k=el.getAttribute('data-k'),id=el.getAttribute('data-id');
  if(k==='cpt'){if(id==='clipsize')eqClipPas(el.getAttribute('data-n'),d);else if(id==='amplitude')eqAmpPas(el.getAttribute('data-n'),d)}
  else if(k==='grp')eqGrPas(id,el.getAttribute('data-g'),d);
  else if(k==='lot')eqLotPas(id,el.getAttribute('data-l'),d);
  else if(k==='dep')eqTaillePas(el.getAttribute('data-n'),d);
}
/* Ton point de départ : écrit dans Ta stratégie (comme le contrat, eqContratChoisir) — l'équation se recalcule, la fiche du jour
   suit si elle est déjà écrite (un brouillon reste un brouillon). Une stratégie pas encore enregistrée : la conseillée, passée. */
function eqProfilEcrire(maj){
  var d=eqData(),P=eqProfil(d)||Object.assign(eqProfilDefaut(d),{passe:true});
  maj(P);P.maj=new Date().toISOString();d.eqProfil=P;saveUserData(d);
  eqCalculerAutos();if(EQ.f&&!EQ.f._neuf)eqEcrire();eqRendre();
  return P;
}
// Ta taille normale d'un compte (n de 1 à 999, dans le contrat de ta stratégie) ; null la retire (retour à la taille du compte).
function eqTailleSet(nom,n){
  var P0=eqProfil(),T0=P0&&P0.taille||{};if(n==null&&!T0[nom])return;
  var ct=null,v=n==null?null:Math.max(1,Math.min(999,Math.round(+n)));if(n!=null&&!isFinite(v))return;
  eqProfilEcrire(function(P){ct=eqContrat(P);var T=P.taille&&typeof P.taille==='object'?P.taille:{};
    if(v==null)delete T[nom];else T[nom]={n:v,ct:ct||null};
    if(Object.keys(T).length)P.taille=T;else delete P.taille});
  var t=v==null?'Retour à la taille de ton compte':'Taille normale '+eqDe(eqNomCompte(nom))+' : '+eqClipU(v,ct)+' · gardée dans Mes réglages';
  eqToast(t);eqDire(t);
}
function eqTaillePas(nom,d){
  var i=((EQ.ctx&&EQ.ctx.infos)||[]).find(function(x){return x.nom===nom}),cur=eqTailleNormale(nom)||(i&&i.base)||1;
  var v=Math.max(1,Math.min(999,cur+d));if(v===cur&&eqTailleNormale(nom))return;eqTailleSet(nom,v);
}
function eqTailleVal(nom,v){
  if(String(v==null?'':v).trim()===''){eqTailleSet(nom,null);eqRendre();return}
  var x=parseInt(String(v),10);if(!isFinite(x)||x<1){eqRendre();return}eqTailleSet(nom,x);
}
// L'arbre, réglé sur place : la branche d'office d'un type de compte (k : 'arbre-challenge'…, n : 1 à 4).
function eqArbreChoisir(k,v){
  var t=String(k||'').replace(/^arbre-/,''),n=eqBorne(Math.round(+v),1,4);if(EQ_TYPES.indexOf(t)<0||!isFinite(n))return;
  var P0=eqProfilEff();if(eqArbreNet(P0.arbre)[t]===n)return;
  eqProfilEcrire(function(P){var a=eqArbreNet(P.arbre);a[t]=n;P.arbre=a});
  var tx='Ton arbre : '+EQ_PH_MIN[t]+' en T'+n+' · gardé dans Mes réglages';eqToast(tx);eqDire(tx);
}
// Le seuil d'un compte : tapé dans l'unité du marché (ticks pour le pétrole), gardé en unités de prix, au tick près.
function eqAmpPasDe(mk){return (mk||eqMk()).pas}
function eqAmpVal(nom,v){var mk=(EQ.ctx&&EQ.ctx.mk)||eqMk(),x=parseFloat(String(v||'').replace(/\s/g,'').replace(',','.'));if(!isFinite(x)||x<=0){eqCptRetour('amplitude',nom);return}eqCptSet('amplitude',nom,{val:eqArr(Math.max(mk.tick,x/mk.mult),mk.tick)})}
function eqAmpPas(nom,dir){
  var mk=(EQ.ctx&&EQ.ctx.mk)||eqMk(),p=eqAmpPasDe(mk),r=EQ.auto.amplitude&&EQ.auto.amplitude.cpt&&EQ.auto.amplitude.cpt[nom],x=eqCptVal('amplitude',nom),v=x&&x.man?x.val:r?r.seuil:0;
  if(!(v>0)&&dir<0)return;
  eqCptSet('amplitude',nom,{val:Math.max(p,eqArr(Math.round(((v||0)+dir*p)/p)*p,mk.tick))});
}
function eqClipVal(nom,v){var x=parseInt(String(v||''),10);if(!isFinite(x)||x<0){eqCptRetour('clipsize',nom);return}eqCptSet('clipsize',nom,{val:Math.min(999,x)})}
// La branche d'un compte, d'un cran : de T1 à « T4 ou au-delà » (5).
function eqBrPas(nom,d){var r=EQ.auto.branche&&EQ.auto.branche.cpt&&EQ.auto.branche.cpt[nom];if(!r)return;
  // Un jour de stop, « − » donne la branche que le compte attendrait sans le stop ; plus tôt ensuite, d'un cran à la fois.
  if(r.stop){if(d<0)eqCptSet('branche',nom,{t:Math.max(1,Math.min(5,r.brut||1))});return}
  var v=Math.max(1,Math.min(5,(r.au?5:r.conseil)+d));eqCptSet('branche',nom,{t:v})}
function eqClipPas(nom,d){var r=EQ.auto.clipsize&&EQ.auto.clipsize.cpt&&EQ.auto.clipsize.cpt[nom],x=eqCptVal('clipsize',nom),v=x&&x.man?x.val:r?r.clip:0;eqCptSet('clipsize',nom,{val:Math.max(0,(v||0)+d)})}
// Un groupe linké, d'un cran : depuis la valeur commune de ses comptes, sinon la plus prudente (la plus petite taille, le
// plus grand seuil, la branche la plus tardive) ; tous ses comptes prennent la même.
function eqGrPas(id,gid,d){
  var g=eqGrDe(gid);if(!g)return;
  var A=EQ.auto[id],R=g.m.map(function(nom){return A&&A.cpt&&A.cpt[nom]}).filter(Boolean);if(!R.length)return;
  if(id==='clipsize'){var v=Math.min.apply(null,R.map(function(r){return r.clip||0}));eqCptSetTous(id,g.m,{val:Math.max(0,Math.min(999,v+d))});return}
  if(id==='amplitude'){
    var mk=(EQ.ctx&&EQ.ctx.mk)||eqMk(),p=eqAmpPasDe(mk),s=Math.max.apply(null,R.map(function(r){return r.seuil||0}));
    if(!(s>0)&&d<0)return;
    eqCptSetTous(id,g.m,{val:Math.max(p,eqArr(Math.round((s+d*p)/p)*p,mk.tick))});return;
  }
  if(id==='branche'){
    var non=R.filter(function(r){return !r.stop});
    // Un jour de stop, « − » donne au groupe la branche que le plus prudent de ses comptes attendrait sans le stop.
    if(!non.length){if(d<0)eqCptSetTous(id,g.m,{t:Math.max(1,Math.min(5,Math.max.apply(null,R.map(function(r){return r.brut||1}))))});return}
    var t=Math.max.apply(null,non.map(function(r){return r.au?5:r.conseil}));
    eqCptSetTous(id,g.m,{t:Math.max(1,Math.min(5,t+d))});
  }
}
// Une valeur tapée pour le groupe : la même pour tous ses comptes ; un champ vidé les rend à leur conseil.
function eqGrVal(id,gid,v){
  var g=eqGrDe(gid);if(!g)return;
  if(id==='clipsize'){var x=parseInt(String(v||''),10);if(!isFinite(x)||x<0){eqGrRetour(id,gid);return}eqCptSetTous(id,g.m,{val:Math.min(999,x)});return}
  if(id==='amplitude'){
    var mk=(EQ.ctx&&EQ.ctx.mk)||eqMk(),y=parseFloat(String(v||'').replace(/\s/g,'').replace(',','.'));
    if(!isFinite(y)||y<=0){eqGrRetour(id,gid);return}
    eqCptSetTous(id,g.m,{val:eqArr(Math.max(mk.tick,y/mk.mult),mk.tick)});
  }
}
function eqGrRetour(id,gid){
  var g=eqGrDe(gid);if(!g)return;
  g.m.forEach(function(nom){eqCptOter(id,nom)});
  var n=EQ.f.n[id];if(n&&!n.man){delete n.niv;delete n.val}
  eqToucher();eqRendre();
}
function eqDetail(id){EQ.ouv[id]=!EQ.ouv[id];eqRendre()}
// Clip size et branche se partagent une rangée (mêmes comptes, côte à côte) : déplier ou replier l'une fait de même pour
// l'autre — sinon la plus courte, étirée par sa voisine, montrait un grand vide.
function eqPlusComptes(id){var v=!EQ.plus[id];(id==='clipsize'||id==='branche'?['clipsize','branche']:[id]).forEach(function(x){EQ.plus[x]=v});eqRendre()}
// « Note » : le champ s'ouvre (une note écrite le garde ouvert), et prend le focus.
function eqNoteOuvre(id){EQ.notes[id]=1;eqRendre();var i=document.querySelector('#eq [data-f="note-'+id+'"]');if(i)try{i.focus({preventScroll:true})}catch(_){}}
// Les horaires d'un compte : écrits dans la Discipline (data.risk.comptes[nom].horaires) ; les exceptions par jour ne bougent pas.
function eqHeureOuvre(nom){EQ.hAjout=nom;EQ.hAjoutG=null;eqRendre();var I=EQ.ctx&&EQ.ctx.infos||[],q=I.findIndex(function(i){return i.nom===nom}),e=document.getElementById('eq-hd-'+q);if(e)try{e.focus({preventScroll:true})}catch(_){}}
function eqHeureAnnule(){EQ.hAjout=null;EQ.hAjoutG=null;eqRendre()}
function eqHhOK(v){return typeof hhmmOK==='function'?hhmmOK(v):/^([01]\d|2[0-3]):[0-5]\d$/.test(String(v||''))}
// Une fenêtre ajoutée à des comptes (un compte, ou ceux d'un groupe) : dans leur Discipline, sans doublon, rangée.
function eqFenAjouter(noms,de,a){
  noms.forEach(function(nom){
    var F=typeof compteFiche==='function'?compteFiche(nom):null;if(!F)return;
    if(!F.horaires.some(function(h){return h.de===de&&h.a===a}))F.horaires.push({de:de,a:a});
    F.horaires.sort(function(x,y){return String(x.de).localeCompare(String(y.de))});
  });
}
function eqHeureAjout(nom,q){
  var de=(document.getElementById('eq-hd-'+q)||{}).value||'',a=(document.getElementById('eq-ha-'+q)||{}).value||'';
  if(!eqHhOK(de)||!eqHhOK(a)||de===a){eqToast('Indique une heure de début et une heure de fin');return}
  if(typeof compteFiche!=='function')return;
  eqFenAjouter([nom],de,a);
  EQ.hAjout=null;eqToucher();eqRendre();eqToast('Horaires '+eqDe(eqNomCompte(nom))+' : '+de+' → '+a+' (aussi dans ta Discipline)');
}
function eqHeureSuppr(nom,de,a){
  var F=typeof compteFiche==='function'?compteFiche(nom):null;if(!F)return;
  F.horaires=F.horaires.filter(function(h){return !(h.de===de&&h.a===a)});
  eqToucher();eqRendre();
}
// Les mêmes, pour tous les comptes d'un groupe linké.
function eqGrHeureOuvre(gid){var g=eqGrDe(gid);if(!g)return;EQ.hAjoutG=gid;EQ.hAjout=null;eqRendre();var e=document.getElementById('eq-hd-g'+g.gi);if(e)try{e.focus({preventScroll:true})}catch(_){}}
function eqGrHeureAjout(gid){
  var g=eqGrDe(gid);if(!g)return;
  var de=(document.getElementById('eq-hd-g'+g.gi)||{}).value||'',a=(document.getElementById('eq-ha-g'+g.gi)||{}).value||'';
  if(!eqHhOK(de)||!eqHhOK(a)||de===a){eqToast('Indique une heure de début et une heure de fin');return}
  if(typeof compteFiche!=='function')return;
  eqFenAjouter(g.m,de,a);
  EQ.hAjoutG=null;eqToucher();eqRendre();eqToast('Horaires des '+g.m.length+' comptes '+eqDe(g.nom)+' : '+de+' → '+a+' (aussi dans ta Discipline)');
}
function eqGrHeureSuppr(gid,de,a){
  var g=eqGrDe(gid);if(!g||typeof compteFiche!=='function')return;
  g.m.forEach(function(nom){var F=compteFiche(nom);F.horaires=F.horaires.filter(function(h){return !(h.de===de&&h.a===a)})});
  eqToucher();eqRendre();
}
// Dynamique, matelas : la règle rejoint la Discipline (bilan du soir), après confirmation.
async function eqDscAjouter(id){
  var T=EQ_LOCK_TXT[id];if(!T||eqDscDeja(T.dsc)||EQ._dscEnCours)return;
  EQ._dscEnCours=1;var oui=false;
  try{oui=typeof jdConfirmer==='function'?await jdConfirmer({titre:'Ajouter cette règle à ta Discipline ?',texte:'« '+T.dsc+' » apparaîtra chaque soir dans ton bilan.',ok:'Ajouter'}):true}
  finally{EQ._dscEnCours=0}
  if(!oui||eqDscDeja(T.dsc))return;
  var d=getUserData(),R=ensureRiskShape(d).risk,L=dscRegles();
  if(!Array.isArray(R.regles))R.regles=L;
  R.regles.push({id:typeof dscId==='function'?dscId():'r'+Date.now().toString(36),label:T.dsc,desc:'Non négociable : '+T.regle.toLowerCase(),accounts:[],jours:[]});
  saveUserData(d);
  eqRendre();eqToast('Règle ajoutée à ta Discipline');
}
function eqAvis(v){
  var f=EQ.f;f.avisAuto=false;f.eq.avis=String(v||'').slice(0,3000);if(!f.eq.avis.trim())delete f.eq.avis;
  EQ.sale=true;clearTimeout(EQ.tNote);EQ.tNote=setTimeout(function(){if(EQ.ouvert){eqEcrire();EQ.sale=false}},350);
}
function eqAvisEdition(on){
  EQ.avisEd=!!on;
  if(!on&&EQ.sale){clearTimeout(EQ.tNote);eqEcrire();EQ.sale=false}
  eqRendre();
  if(on){var t=document.getElementById('eq-avis');if(t)try{t.focus({preventScroll:true})}catch(_){}}
}
function eqAvisReprendre(){EQ.f.avisAuto=true;EQ.avisEd=false;eqToucher();eqRendre()}
// L'avis proposé suit les paramètres sans redessiner la page (le focus reste dans la note).
function eqMajAvis(){
  if(!eqAvisAuto(EQ.f)||EQ.avisEd)return;
  var z=document.getElementById('eq-avis-z');if(z)z.innerHTML=eqAvisZoneHTML(eqScore(),true,'');
}
function eqCompte(n){var f=EQ.f,i=f.accs.indexOf(n);if(i>=0)f.accs.splice(i,1);else f.accs.push(n);eqToucher();eqRendre()}
/* Les groupes linkés parmi des comptes actifs (deux au moins) : {id, nom, m (ses comptes), demo}. Un groupe qui mêlerait des
   comptes réels et des comptes démo (une donnée d'autrefois) se scinde : un compte démo n'est jamais visé avec un compte réel. */
function eqLkGroupes(act){
  var d=getUserData()||{},dans=function(n){return act.indexOf(n)>=0};
  if(typeof dmopLiens==='function')return dmopLiens(dans,d).map(function(g){return {id:g.id,nom:(g.l&&g.l.nom)||'Groupe',m:g.m,demo:g.demo}}).filter(function(g){return g.m.length>=2});
  return (typeof lkListe==='function'?lkListe(d):(d.liens||[])).map(function(l){return {id:l.id,nom:l.nom||'Groupe',m:(l.comptes||[]).filter(dans)}}).filter(function(g){return g.m.length>=2});
}
function eqGroupe(id){
  var act=eqActifs(),g=eqLkGroupes(act).find(function(x){return String(x.id)===String(id)});if(!g)return;
  var m=g.m,f=EQ.f;
  if(m.every(function(n){return f.accs.indexOf(n)>=0}))f.accs=f.accs.filter(function(n){return m.indexOf(n)<0});
  else m.forEach(function(n){if(f.accs.indexOf(n)<0)f.accs.push(n)});
  eqToucher();eqRendre();
}
function eqPhaseTout(ph){
  var A=(getUserData()||{}).accounts||{},f=EQ.f,m=eqActifs().filter(function(n){return eqSect(A[n])===ph});
  if(m.every(function(n){return f.accs.indexOf(n)>=0}))f.accs=f.accs.filter(function(n){return m.indexOf(n)<0});
  else m.forEach(function(n){if(f.accs.indexOf(n)<0)f.accs.push(n)});
  eqToucher();eqRendre();
}
// Vers un paramètre : sa fiche (dans le chemin, son étape).
function eqVers(id){
  if(EQ.mode==='pas'){var L=eqCheminEtapes(),j=L.indexOf(id);if(j<0&&EQ_LOCK.indexOf(id)>=0)j=L.indexOf('entree');if(j>=0)eqPasAller(j);return}
  eqVoir(id);
}
/* « Valider mon plan » (le geste d'autrefois « Poser l'équation ») : tout est écrit (avec le pourquoi de chaque paramètre),
   reporté sur les comptes visés — ce qui est affiché est ce qui part —, et la règle « Équation du risque remplie » de la
   Discipline est cochée pour ce jour. La carte d'aide du plan ne revient plus (eqProfil.guide). */
function eqPoser(){
  var f=EQ.f,k=EQ.k;
  f.posee=Date.now();
  f.accs=eqVises();
  eqCalculerAutos();eqEcrire();
  var n=(f.accs||[]).length,c=eqCocherDiscipline(k,f.accs||[]);
  f.poseeDsc=c>0;
  var d=eqData(),P=eqProfil(d);if(P&&!P.guide)P.guide=Date.now();
  saveUserData(d);
  var S=eqScore();
  eqRendre();
  eqToast((S.feu?EQ_FEUX[S.feu].nom+' · ':'')+'Plan validé'+(n?' · reporté sur '+eqPlur(n,'compte'):'')+(c?' · Discipline cochée':''));
}
/* Un plan validé : son état (remarque de l'utilisateur, 15 octobre 2026 : « quand j'appuie sur le bouton poser à nouveau il se
   passe rien ») — tout réglage s'enregistre et se reporte sur les comptes visés à l'instant (eqToucher → eqEcrire → eqReporter) ;
   « Refaire mon équation » efface la fiche du jour et fait reprendre le chemin. */
function eqPoseeHTML(){
  var f=EQ.f,n=(f.accs||[]).length;
  return '<div class="eq-posee" role="status" data-tip="Tes changements s’enregistrent d’eux-mêmes."><span class="eq-posee-i">'+eqIco('ok')+'</span><span><b>Validé à '+eqHM(f.posee)+'</b>'
    +'<small>'+eqE((n?'Reporté sur '+eqPlur(n,'compte'):'Gardé pour la journée')+(f.poseeDsc?' · Discipline cochée':''))+'</small></span></div>';
}
// Ce que la fiche avait reporté sur la séance d'un compte s'efface (seulement s'il n'a pas été changé sur la séance) ; une
// séance que le report avait créée et qui ne porte plus rien s'efface aussi.
function eqDereporter(f,k,d){
  var ids=RISK_PARAMS.map(function(p){return p.id}).concat(['avis']),v2=!eqAncienne(f);
  (f.accs||[]).forEach(function(nom){
    var acc=d.accounts&&d.accounts[nom],ph=acc&&(acc.phase||'challenge'),pd=acc&&acc[ph];
    if(!pd||!Array.isArray(pd.days))return;
    var i=pd.days.findIndex(function(x){return x&&!x.sw&&String(x.date||'').slice(0,10)===k}),j=pd.days[i];if(!j||!j.risk)return;
    ids.forEach(function(id){
      var t=v2&&f===EQ.f&&EQ_CPT.indexOf(id)>=0?eqTexteCompte(id,nom):f.eq[id];
      if(String(t||'').trim()&&j.risk[id]===t)delete j.risk[id];
    });
    if(Object.keys(j.risk).some(function(x){return j.risk[x]}))return;
    delete j.risk;
    var tr=pd.tv&&pd.tv.trades,vide=typeof jourVide==='function'&&jourVide(Object.assign({},j,{date:''}))&&!(Number(j.payout)>0)&&!j.payoutCpta&&j.ddReste==null
      &&!(Array.isArray(tr)&&tr.some(function(x){return x&&x.date===k}));
    if(vide)pd.days.splice(i,1);
  });
}
// La case « Équation du risque » de la Discipline, cochée en posant, se décoche (le verdict automatique suit).
function eqDecocherDiscipline(k,accs){
  if(typeof riskItems!=='function'||typeof riskDay!=='function')return 0;
  var it=riskItems(k).filter(function(x){return eqNorm(x.label).indexOf('equation du risque')>=0&&(!x.compte||accs.indexOf(x.compte)>=0)});
  if(!it.length)return 0;
  var d=riskDay(k);if(!d.checks)return 0;
  it.forEach(function(x){delete d.checks[x.key]});
  var tous=riskItems(k),fait=tous.filter(function(x){return d.checks[x.key]}).length;
  if(d.vAuto&&tous.length&&typeof dscVerdictAuto==='function')d.verdict=dscVerdictAuto(Math.round(fait/tous.length*100));
  return it.length;
}
// La fiche du jour s'efface (et ce qu'elle avait reporté) ; une fiche neuve la remplace, les comptes visés restent choisis.
function eqEffacerFiche(f,k){
  clearTimeout(EQ.tNote);
  var d=eqData();
  eqDereporter(f,k,d);
  if(f.posee&&f.poseeDsc)eqDecocherDiscipline(k,f.accs||[]);
  if(d.rituals[k]===f||d.rituals[k])delete d.rituals[k];
  saveUserData(d);
  EQ.sale=false;EQ.f={v:5,eq:{},accs:(f.accs||[]).slice(),n:{},cpt:{},_neuf:true};
  EQ.vu=null;EQ.avisEd=false;EQ.hAjout=null;EQ.notes={};EQ.nivOuv=null;EQ.pas=0;EQ.voir=null;EQ.navOn=null;EQ.navLock=null;EQ.hautVu=true;EQ.finVu=null;
}
/* « Refaire mon équation » (choix de l'utilisateur, 16 octobre 2026 : « il faut que je puisse refaire le chemin de l'équation
   du risque ») : tes réglages du jour s'effacent, puis le chemin reprend, une question par écran — ta forme d'abord. Une
   équation pas encore commencée : le chemin, directement. */
async function eqRefaire(){
  var f=EQ.f,k=EQ.k;if(!f)return;
  if(!f._neuf){
    if(typeof jdConfirmer!=='function')return;
    // (rien n'a été reporté tant que le plan n'est pas validé)
    var n=f.posee?(f.accs||[]).length:0;
    var ok=await jdConfirmer({titre:'Repartir de zéro ?',
      texte:'Tes réglages du jour s’effacent (ta forme, tes niveaux, tes notes, tes réglages par compte et l’avis), puis tu reprends point par point, une question par écran. Minotor relit le marché pour toi.'
        +(n?' Ce qu’elle avait reporté sur '+(n>1?'tes '+n+' comptes':'ton compte')+' s’efface aussi'+(f.poseeDsc?', et la case « Équation du risque » de ta Discipline se décoche.':'.'):''),
      ok:'Repartir de zéro',annuler:'Annuler',danger:true});
    if(!ok||!EQ.ouvert||EQ.f!==f||EQ.k!==k)return;
    eqEffacerFiche(f,k);
    eqCalculerAutos();
  }
  EQ.voir=null;EQ.mode='pas';EQ.pas=0;eqRendre();eqChFocus();eqChAnnonce();
}
function eqToast(t){
  var e=document.getElementById('eq-toast');if(!e)return;
  e.textContent=t;e.classList.remove('on');void e.offsetWidth;e.classList.add('on');
  clearTimeout(EQ.tToast);EQ.tToast=setTimeout(function(){e.classList.remove('on')},2600);
}

/* ══════════ Le clavier ══════════
   Échap : les réglages experts se ferment, la stratégie revient d'un écran (au premier écran de la première
   fois, l'équation se ferme sans rien enregistrer), la plage horaire en cours s'annule, la fiche d'un voyant se ferme,
   le chemin revient au tableau, le tableau se ferme.
   Stratégie : Entrée continue (sur une carte : la choisit, puis continue ; dans un champ : le valide, puis
   continue), les flèches passent d'un choix à l'autre dans un groupe. La fiche d'un voyant : ← → d'un paramètre à
   l'autre (dans les trois niveaux : de l'un à l'autre). Le chemin : 1 2 3 règlent le niveau (ta forme : 1 en forme,
   2 pas au top, 3 pas en état), ← → (ou Entrée) passent d'une étape à l'autre. Les raccourcis de l'app attendent. */
document.addEventListener('keydown',function(e){
  if(!EQ.ouvert)return;
  // Une fenêtre de l'app, ou le compte à rebours du Mode Trading passé par-dessus l'équation, prend la touche d'abord.
  if(document.querySelector('.jda-ov,.jd-cf-pop.on,.jd-cal,.cpf-dlg.active,html.mt-cine-on #mt-cine'))return;
  var t=e.target,ecrit=t&&(t.tagName==='TEXTAREA'||(t.tagName==='INPUT'&&t.type!=='button'));
  var garde=function(){e.preventDefault();e.stopImmediatePropagation()};
  if(e.key==='Escape'){garde();if(EQ.strat)eqStratFermer();else if(EQ.cfg)eqCfgRetour();else if(EQ.hAjout)eqHeureAnnule();else if(EQ.voir&&EQ.mode!=='pas')eqVoirFermer();else if(EQ.mode==='pas')eqMode('tab');else eqFermer();return}
  if((e.metaKey||e.ctrlKey)&&(e.key==='k'||e.key==='K')){garde();return}
  if(EQ.strat){if(!ecrit&&e.key.length===1&&!e.metaKey&&!e.ctrlKey&&!e.altKey)e.stopImmediatePropagation();return}
  if(EQ.cfg){
    var mod=e.metaKey||e.ctrlKey||e.altKey,carte=t&&t.closest&&t.closest('#eq-cfg .eq-cc'),grp=t&&t.closest&&t.closest('#eq-cfg [role="radiogroup"]');
    var grpC=!grp&&t&&t.closest&&t.closest('#eq-cfg .eq-cg[role="group"]');
    // Créer ta stratégie : Entrée dans un champ passe au champ suivant (au dernier, à l'écran suivant).
    if(EQ.cfg.cree&&ecrit&&e.key==='Enter'&&!e.shiftKey&&!mod){garde();eqStCrEntree(t);return}
    if(e.key==='Enter'&&!e.shiftKey&&!mod){
      // Sur une carte à choix unique : la choisit, puis continue ; sur une case (les heures) : continue (Espace coche).
      if(carte){garde();if(!carte.classList.contains('on')&&!carte.classList.contains('case'))eqCfgChoisir(carte.dataset.k,carte.dataset.v);eqCfgSuivant();return}
      if(ecrit){garde();try{t.blur()}catch(_){}eqCfgSuivant();return}
      if(t&&t.closest&&t.closest('#eq-cfg button'))return;
      garde();eqCfgSuivant();return;
    }
    if(grp&&!mod&&/^Arrow(Left|Right|Up|Down)$/.test(e.key)&&!ecrit){
      var R=[].slice.call(grp.querySelectorAll('[role="radio"]')),i=R.indexOf(t.closest('[role="radio"]'));
      if(i>=0&&R.length){garde();var j=(i+(e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:1)+R.length)%R.length,nx=R[j];try{nx.focus({preventScroll:true})}catch(_){}nx.click();return}
    }
    // Des cases (les heures) : les flèches passent d'une case à l'autre, sans rien cocher.
    if(grpC&&!mod&&/^Arrow(Left|Right|Up|Down)$/.test(e.key)&&!ecrit){
      var Rc=[].slice.call(grpC.querySelectorAll('[role="checkbox"]')),ic=Rc.indexOf(t.closest('[role="checkbox"]'));
      if(ic>=0&&Rc.length){garde();var jc=(ic+(e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:1)+Rc.length)%Rc.length;try{Rc[jc].focus({preventScroll:true})}catch(_){}return}
    }
    if(!ecrit&&e.key.length===1&&e.key!==' '&&!mod)e.stopImmediatePropagation();
    return;
  }
  var mod=e.metaKey||e.ctrlKey||e.altKey,seg=t&&t.closest&&t.closest('#eq [role="radiogroup"]');
  // Dans les trois niveaux (ou les trois piles de ta forme) : ← → (↑ ↓) d'un choix à l'autre, sans rien changer.
  if(seg&&!mod&&!ecrit&&/^Arrow(Left|Right|Up|Down)$/.test(e.key)&&!(EQ.mode==='pas'&&/^Arrow(Left|Right)$/.test(e.key))){
    var B=[].slice.call(seg.querySelectorAll('[role="radio"]')),ib=B.indexOf(t.closest('[role="radio"]'));
    if(ib>=0){garde();var jb=(ib+(e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:1)+B.length)%B.length;try{B[jb].focus({preventScroll:true})}catch(_){}return}
  }
  // La fiche d'un voyant : ← → d'un paramètre à l'autre.
  if(EQ.voir&&EQ.mode!=='pas'&&!ecrit&&!mod&&(e.key==='ArrowLeft'||e.key==='ArrowRight')&&!(t.closest&&t.closest('.eq-cp-v'))){garde();eqVoirDe(e.key==='ArrowLeft'?-1:1);return}
  if(EQ.mode==='pas'&&EQ.chIntro){
    // L'accueil de ta préparation : → ou Entrée commencent (Entrée sur un bouton garde son rôle).
    if(!ecrit&&!mod&&(e.key==='ArrowRight'||(e.key==='Enter'&&!e.shiftKey&&!(t.closest&&t.closest('button'))))){garde();eqChCommencer();return}
    return;
  }
  if(EQ.mode==='pas'){
    var L=eqCheminEtapes(),i=EQ.pas,pid=L[i],ep=pid&&pid!=='entree'?eqEtat(pid):null,note=!!(ep&&!ep.lock&&!ep.conseil);
    if(ecrit){
      if(e.key==='Enter'&&!e.shiftKey&&t.tagName==='INPUT'){garde();eqPasAller(i+1)}
      return;
    }
    if(/^[123]$/.test(e.key)&&note&&!mod){garde();var k=+e.key;eqNivChoisir(pid,pid==='forme'?3-k:k-1);return}
    // Un − / + du chemin (un groupe de comptes) garde ← → pour lui : on ne change pas d'étape en le réglant.
    if(/^Arrow(Left|Right)$/.test(e.key)&&t.closest&&t.closest('.eq-cp-v'))return;
    if(e.key==='ArrowRight'||(e.key==='Enter'&&!e.shiftKey&&!(t.closest&&t.closest('button')))){garde();if(i>=L.length&&e.key==='Enter'){if(EQ.f.posee)eqMode('tab');else eqChPoser()}else eqPasAller(i+1);return}
    if(e.key==='ArrowLeft'){garde();eqPasAller(i-1);return}
  }
  if(!ecrit&&e.key.length===1&&e.key!==' '&&!e.metaKey&&!e.ctrlKey&&!e.altKey)e.stopImmediatePropagation();
},true);
