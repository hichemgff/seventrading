/* ══════════════════════════════════════════════════════════════════
   LES NEWS EXPLIQUÉES : LE SENS MESURÉ ET LE MARCHÉ QUI TRANCHE (news-affiche.js, injecté juste après news.js)
   Demande de l'utilisateur, 31 octobre 2026 : « il faut améliorer CONSIDÉRABLEMENT les explications concernant les news,
   beaucoup d'erreurs […] », puis « je n'utiliserai pas l'API de Claude pour les news, mais améliore ça quand même, trouve
   un moyen ». Sans IA ni service payant, deux garde-fous posés sur l'affichage — le moteur (mtNxLire, mtNxLireEvt,
   mtNxLecture) ne change pas :
   · Le sens mesuré : un verdict (▲ ▼ ● ◆) ne s'affiche que pour les genres de titres où le moteur a été mesuré juste sur
     un jeu scellé — 200 titres et annonces écrits et étiquetés à l'aveugle par une équipe indépendante, jamais utilisés pour
     régler le moteur (outils/tests/mt-news-scelle.json) : au moins 15 cas, au moins 95 % de lectures acceptables, aucun sens
     à l'envers (MT_NX_A.regle, posée sur MT_NX_A.mesure ; outils/tests/mtnewsaff.mjs refait la mesure à chaque lancement et
     échoue si une catégorie ouverte passe sous la règle). La catégorie : la nature du titre telle que le moteur la voit
     (mtNxANature), puis la nature × la fiabilité de la lecture (sûre, probable, incertaine). Le jeu scellé suppose le
     contexte de la Fed inconnu : un chiffre dont le contexte a décidé le sens (« selon le contexte de la Fed ») n'a jamais
     été mesuré et ne tranche pas. Ailleurs, la pastille dit « Non tranché » (⇕ gris) : c'est la lecture de Minotor qui
     n'est pas assez sûre, jamais le titre qui serait ambigu ; la plaque dit ce qui a été mesuré pour ce genre de titre et
     donne les deux lectures (« S'il est lu… »).
   · Le marché tranche : la réaction du NQ dans le quart d'heure qui suit le titre (une seule série de bougies de 5 min
     en mémoire, celle que lit déjà la réaction observée — api/serie, MTNX.rx — sert à tout le fil). Elle est nette
     au-delà de max(0,20 %, 2,5 × l'écart habituel d'une bougie × √3), l'écart habituel étant le plus grand de celui des
     trois heures d'avant et de celui de la même heure de New York les jours d'avant (mesuré sur le NQ du 14 au 19 octobre
     2026 : 3 % des quarts d'heure ordinaires paraissent « nets », 5 % pendant la séance de Wall Street). La fenêtre part du
     début de la bougie du titre, ou de la suivante s'il tombe après sa 3e minute. Elle ne prête jamais à un titre le
     mouvement d'une autre nouvelle : une grande annonce américaine ou de la Fed tombée entre un quart d'heure avant et la
     fin de la fenêtre, une annonce d'une grande banque centrale étrangère ou un autre titre urgent (ou un chiffre, des
     résultats importants, une décision de taux étrangère) du fil entre 5 minutes avant et la fin — jamais une ligne de la
     même publication (le rapport sur l'emploi, le PIB, l'ISM, le PCE : MT_NX_A.publi) — : la plaque dit alors « Impossible
     d'isoler ce titre », sans marque ni lecture retenue. Rien pendant les 3 premières minutes, rien après 24 h, rien quand
     le marché était fermé ou que la source se tait. Une lecture du marché, toujours « plutôt », jamais un conseil.
   Les fonctions d'affichage de news.js sont enveloppées, chacune appelle l'ancienne une seule fois : mtNxPilHTML (le fil,
   le briefing, le titre en grand, le compte à rebours, « Ce qu'en dit le fil »), mtNxMetaHTML (la marque du marché),
   mtNxContenu et mtNxHTML (la plaque), mtNxDire (le lecteur d'écran), mtNxMaj (le fil se redessine quand la série
   arrive). Une lecture de l'IA (inactive : aucune clé) garde son sens : elle n'a jamais été mesurée.
   ══════════════════════════════════════════════════════════════════ */
var MT_NX_A={
  // La règle d'affichage : une nature (toutes fiabilités) ou une « nature|fiabilité » → le sens s'affiche. Posée sur la
  // mesure du jeu scellé (plus bas) ; mtnewsaff.mjs vérifie à chaque lancement qu'elle tient avec le moteur du moment.
  regle:{chiffre:true,annonce:true,'chiffre|haute':true},
  juste:.95,minCas:15,
  // La mesure figée du jeu scellé (31 octobre 2026, moteur fusionné ; outils/tests/mt-news-neufs.json) : [lectures
  // acceptables, cas, sens à l'envers], par nature et par nature|fiabilité. 197 cas : 3 des 200, identiques à des cas de
  // la batterie de réglage écrits avant, n'en font pas partie. « etranger » (chiffres et annonces hors des États-Unis) et
  // « etranger-prose » (un titre que le moteur dit hors des États-Unis) sont deux natures : réunies, elles passaient la
  // règle sans qu'aucune n'ait ses 15 cas (relecture finale du 31 octobre).
  mesure:{
    annonce:[15,15,0],'annonce|haute':[11,11,0],'annonce|moyenne':[4,4,0],
    bruit:[4,5,0],'bruit|basse':[4,5,0],
    'budget-ia':[4,5,0],'budget-ia|basse':[0,1,0],'budget-ia|moyenne':[4,4,0],
    chiffre:[26,26,0],'chiffre|basse':[1,1,0],'chiffre|haute':[15,15,0],'chiffre|moyenne':[10,10,0],
    commerce:[12,12,0],'commerce|basse':[1,1,0],'commerce|moyenne':[11,11,0],
    entreprises:[6,8,0],'entreprises|basse':[3,4,0],'entreprises|moyenne':[3,4,0],
    'etranger-prose':[6,6,0],'etranger-prose|basse':[2,2,0],'etranger-prose|moyenne':[4,4,0],
    fed:[32,35,0],'fed|basse':[9,9,0],'fed|haute':[2,2,0],'fed|moyenne':[21,24,0],
    'fed-decision':[10,12,0],'fed-decision|basse':[1,3,0],'fed-decision|haute':[2,2,0],'fed-decision|moyenne':[7,7,0],
    geo:[7,8,0],'geo|basse':[1,1,0],'geo|moyenne':[6,7,0],
    macro:[9,12,0],'macro|basse':[6,9,0],'macro|moyenne':[3,3,0],
    marche:[10,11,0],'marche|basse':[1,1,0],'marche|moyenne':[9,10,0],
    resultats:[14,18,0],'resultats|haute':[12,16,0],'resultats|moyenne':[2,2,0]},
  // Le nom de chaque nature (la plaque, les bulles).
  noms:{chiffre:'Chiffres américains publiés',annonce:'Annonces du calendrier','fed-decision':'Décisions et communiqués de la Fed',fed:'Propos de la Fed',
    resultats:'Résultats d’entreprise chiffrés',entreprises:'Nouvelles d’entreprise',etranger:'Chiffres et annonces d’autres pays','etranger-prose':'Nouvelles de l’étranger',
    commerce:'Commerce et droits de douane',geo:'Géopolitique',macro:'Économie américaine en prose',marche:'Le marché (taux, dollar, pétrole, crédit)','budget-ia':'Budget, régulation et IA',bruit:'Autres titres'},
  // Ce que dit la carte « Non tranché », par nature (court, dans les mots d'un desk).
  sous:{fed:'Minotor ne tranche pas le ton de la Fed : sa lecture n’y est pas assez sûre.',
    'fed-decision':'Minotor ne tranche pas : c’est souvent le message qui accompagne la décision qui compte.',
    resultats:'Minotor ne tranche pas : la prévision et la réaction de l’action décident d’habitude.',
    macro:'Minotor ne tranche pas un chiffre écrit en prose : sa lecture n’y est pas assez sûre.',
    marche:'Ce titre décrit le marché : Minotor ne tranche pas.',
    etranger:'Minotor ne tranche pas un chiffre ou une annonce d’un autre pays : sa lecture n’y est pas assez sûre.',
    'etranger-prose':'Minotor ne tranche pas une nouvelle de l’étranger : sa lecture n’y est pas assez sûre.',
    defaut:'Minotor ne tranche pas le sens de ce genre de titre : sa lecture n’y est pas assez sûre.'},
  // La réaction habituelle d'une décision d'une banque centrale étrangère (pas « peu d'effet direct » seulement : une banque
  // centrale qui surprend peut secouer le Nasdaq).
  etrBc:'D’habitude, une décision attendue d’une banque centrale étrangère bouge peu le Nasdaq ; une surprise peut le secouer par les changes et les taux, comme la Banque du Japon à l’été 2024.',
  lib:'Non tranché',
  // Les communiqués et comptes rendus de la Fed (le nom que leur donne mtNxQui).
  inst:/^(?:Le communiqué de la Fed|Le compte rendu de la Fed|Les projections de la Fed|Le Livre beige de la Fed)$/,
  // Le marché qui tranche : la série (NQ), le pas des bougies, la fenêtre (3 bougies = 15 min), le seuil, l'attente ;
  // debut : un titre tombé après la 3e minute de sa bougie compte depuis la suivante ; avant / avantT : jusqu'où, avant le
  // titre, une grande annonce / un autre titre urgent se mêlent à sa lecture ; meme : la même publication (2 min).
  rx:{sym:'NQ=F',nom:'NQ',pas:3e5,fen:3,mult:2.5,plancher:.2,attente:18e4,age:864e5,recent:36,min:12,recharge:12e4,debut:18e4,avant:9e5,avantT:3e5,meme:12e4},
  // La publication d'un indicateur (la clé de MT_NX_IND) quand un même communiqué mêle des familles : le rapport sur l'emploi
  // (NFP, chômage, salaire horaire), le PIB et son prix, l'ISM et ses prix payés, le PCE avec les dépenses et les revenus, le
  // Michigan et ses anticipations d'inflation. Ailleurs, la famille de l'indicateur suffit (le CPI et le CPI sous-jacent).
  publi:{nfp:'emploi',nfp_comp:'emploi',chomage:'emploi',salaires:'emploi',gdp:'pib',gdp_prix:'pib',ism_manu:'ism',ism_serv:'ism',ism_prix:'ism',
    pce:'pce',pce_core:'pce',depenses:'pce',revenus:'pce',umich:'michigan',umich_inf:'michigan'},
  // Les grandes banques centrales étrangères (la devise, le nom), et ce qui dit une de leurs décisions de taux (le calendrier, un
  // chiffre du fil) — pas un taux de chômage ni un taux immobilier.
  banques:{JPY:[/\bBoJ\b|\bBank of Japan\b/i,'la Banque du Japon'],EUR:[/\bECB\b|\bEuropean Central Bank\b/i,'la BCE'],GBP:[/\bBoE\b|\bBank of England\b/i,'la Banque d’Angleterre'],
    CHF:[/\bSNB\b|\bSwiss National Bank\b/i,'la Banque nationale suisse'],CAD:[/\bBoC\b|\bBank of Canada\b/i,'la Banque du Canada'],AUD:[/\bRBA\b|\bReserve Bank of Australia\b/i,'la Banque de réserve d’Australie'],
    NZD:[/\bRBNZ\b|\bReserve Bank of New Zealand\b/i,'la Banque de réserve de Nouvelle-Zélande'],CNY:[/\bPBoC\b|\bPeople'?s Bank of China\b/i,'la Banque populaire de Chine']},
  bc:/\b(?:policy|cash|bank|refinancing|deposit(?: facility)?|overnight|lending|interest) rates?\b|\brate (?:decision|statement)\b|\bmonetary policy\b|\bpress conference\b|\bpolicy assessment\b|\boutlook report\b/i,
  bcNon:/unemployment|jobless|participation|mortgage/i,
  // ⇕ gris : « monte ou baisse », le glyphe de « Selon le chiffre / le ton » de la plaque.
  glyphe:'<path d="M6 1.4l3.2 3.9H2.8zM6 10.6L2.8 6.7h6.4z"/>',
  // Les deux lectures d'un titre non tranché, par thème : ce qui le rendrait plutôt favorable, puis plutôt défavorable.
  deux:{
    fed:['S’il est lu « colombe »','S’il est lu « faucon »'],
    taux:['Si les rendements baissent','S’ils montent'],
    inflation:['Si l’inflation ralentit','Si elle résiste ou repart'],
    emploi:['Si l’emploi se détend sans casser','S’il casse'],
    croissance:['Si l’économie tient sans surchauffer','Si elle ralentit nettement'],
    douane:['Si les droits de douane reculent','S’ils montent ou s’étendent'],
    chine:['Si les tensions avec la Chine retombent','Si elles montent'],
    geo:['Si la tension retombe','Si elle monte'],
    lourds:['Si c’est une bonne nouvelle pour {S}','Si c’est une mauvaise nouvelle'],
    semis:['Si c’est une bonne nouvelle pour les puces','Si c’est une mauvaise nouvelle'],
    resultats:['Si les résultats battent les attentes','S’ils déçoivent'],
    petrole:['Si le pétrole recule','S’il monte'],
    dollar:['Si le dollar recule','S’il se renforce'],
    budget:['Si le risque est écarté','S’il se confirme'],
    credit:['Si les craintes retombent','Si les tensions se propagent'],
    ia:['Si les dépenses d’IA accélèrent','Si elles ralentissent']
  },
  // Des résultats chiffrés : le trimestre est connu, c'est l'accueil qui tranche.
  pub:['Si le marché salue la publication','S’il la sanctionne'],
  // Un chiffre d'activité lu selon le contexte de la Fed : plus fort que prévu, ou plus faible.
  pen:{fort:['S’il rassure sur l’économie','S’il fait craindre l’inflation'],faible:['S’il éloigne une hausse de taux','S’il fait craindre un ralentissement']}
};

/* ══════════ Le sens mesuré ══════════ */
// La nature d'une lecture, telle que le moteur la voit (les relectures du 31 octobre : ne plus mêler un chiffre américain,
// des résultats, une décision de la Fed, un chiffre étranger, ni un chiffre étranger et un titre en prose hors des États-Unis).
function mtNxANature(A){
  if(!A)return 'bruit';
  var L=A.lec||{},th=A.theme,us=A.pays==='USD';
  if(A.kind==='cal')return us?'annonce':'etranger';
  if(L.type==='chiffre')return us?'chiffre':'etranger';
  if(L.type==='resultats')return 'resultats';
  if(L.type==='decision'||MT_NX_A.inst.test(A.qui||''))return 'fed-decision';
  if(th==='fed')return 'fed';
  if(L.capex||th==='budget'||th==='ia')return 'budget-ia';
  if(L.horsUS&&th!=='douane'&&th!=='geo')return 'etranger-prose';
  if(th==='douane'||th==='chine')return 'commerce';
  if(th==='geo')return 'geo';
  if(/^(?:inflation|emploi|croissance|immobilier)$/.test(th))return 'macro';
  if(/^(?:lourds|semis|resultats)$/.test(th))return 'entreprises';
  if(L.type==='adj'||/^(?:marche|taux|dollar|credit|petrole)$/.test(th))return 'marche';
  return 'bruit';
}
// La fiabilité, la clé de mtNxFiab : haute (« Lecture sûre »), moyenne (« probable »), basse (« incertaine ») ; « contexte »
// quand le contexte de la Fed a décidé le sens (jamais mesuré : le jeu scellé suppose ce contexte inconnu).
function mtNxAFiab(A){var c=A&&A.lec&&A.lec.conf;return c==='haute'||c==='moyenne'?c:'basse'}
function mtNxACat(A){var L=A&&A.lec||{};return mtNxANature(A)+'|'+(L.pen?'contexte':mtNxAFiab(A))}
// Le sens s'affiche-t-il ? Un scénario ({verdict} seul : le compte à rebours), une annonce avant son chiffre (« Selon le
// chiffre ») ou de la Fed (« Selon le ton ») et une lecture de l'IA gardent le leur.
function mtNxASensVu(A){
  if(!A||!A.lec||A.src==='ia'||(A.kind==='cal'&&!A.res))return true;
  var c=mtNxACat(A),k=c.split('|');
  return !!MT_NX_A.regle[c]||(k[1]!=='contexte'&&!!MT_NX_A.regle[k[0]]);
}
function mtNxAIncertain(A){return !!A&&!mtNxASensVu(A)}
function mtNxAContexte(A){var L=A&&A.lec||{},N=mtNxANature(A);return !!L.pen&&(N==='chiffre'||N==='annonce')}
function mtNxAGlyphe(){return '<svg class="" viewBox="0 0 12 12" aria-hidden="true">'+MT_NX_A.glyphe+'</svg>'}
function mtNxAMin(s){s=String(s||'');return s.charAt(0).toLowerCase()+s.slice(1)}
// Ce qui a été mesuré : « 28 bien lus sur 29 titres d'essai, aucun à l'envers » (la nature entière).
function mtNxAFait(k,long){
  var m=MT_NX_A.mesure[k],bien=function(n){return n+' bien lu'+(n>1?'s':'')},sur=function(n){return n+' titre'+(n>1?'s':'')+' d’essai'};
  if(!m||!m[1])return 'jamais mesuré sur des titres d’essai';
  return long?'sur '+sur(m[1])+', écrits à l’aveugle et jamais utilisés pour régler le moteur, '+bien(m[0])+(m[2]?', '+m[2]+' à l’envers':', aucun à l’envers')
    :bien(m[0])+' sur '+sur(m[1])+(m[2]?', '+m[2]+' à l’envers':'');
}
// La ligne visible de la carte « Non tranché » : le genre de titre et ce qui a été mesuré.
function mtNxAFaitTxt(A){
  if(mtNxAContexte(A))return 'Chiffre d’activité lu selon le contexte de la Fed · jamais mesuré sur des titres d’essai';
  var N=mtNxANature(A);return (MT_NX_A.noms[N]||MT_NX_A.noms.bruit)+' · '+mtNxAFait(N);
}
// Pourquoi Minotor ne tranche pas, en une incise (la bulle de la pastille, le lecteur d'écran).
function mtNxAPourquoi(A){
  if(mtNxAContexte(A))return 'un chiffre d’activité lu selon le contexte de la Fed, jamais mesuré';
  return mtNxAMin(MT_NX_A.noms[mtNxANature(A)]||MT_NX_A.noms.bruit)+' : sa lecture n’y est pas assez sûre';
}
// La règle, dite avec ce qui a été mesuré (la bulle de la ligne de la carte).
function mtNxARegleTxt(){
  var R=MT_NX_A.regle,L=Object.keys(R).filter(function(k){return R[k]&&k.indexOf('|')<0}).map(function(k){var m=MT_NX_A.mesure[k]||[0,0];
    return mtNxAMin(MT_NX_A.noms[k]||k)+' ('+m[0]+' sur '+m[1]+')'});
  return 'Minotor ne tranche le sens que pour les genres de titres où, sur au moins '+MT_NX_A.minCas+' titres d’essai écrits à l’aveugle et jamais utilisés pour régler son moteur, sa lecture a été acceptable au moins '
    +Math.round(MT_NX_A.juste*100)+' fois sur 100 sans un seul sens à l’envers'+(L.length?' : '+(typeof mtEt==='function'?mtEt(L):L.join(', ')):'')+'. Ailleurs, il ne tranche pas : le titre, ses deux lectures et la réaction du marché disent le reste.';
}

/* ══════════ Le marché tranche : le NQ dans le quart d'heure qui suit ══════════ */
// L'instant d'une lecture : un titre du fil, ou une annonce passée dont le chiffre est tombé (ou une annonce de la Fed passée).
function mtNxAT0(A){if(!A)return 0;if(A.kind==='cal'){var e=A.e;return e&&e.ts&&(A.res||A.selonTon)&&e.ts<=Date.now()?e.ts:0}return A.d||0}
// La minute du jour à New York (le décalage horaire gardé par heure : il ne change qu'à 2 h, heure de New York, deux fois l'an).
function mtNxANy(ms){
  var h=Math.floor(ms/36e5),C=MTNX.aNy||(MTNX.aNy={}),o=C[h];
  if(o==null){o=-300;
    try{var p={};(MTNX.aNyF||(MTNX.aNyF=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'})))
      .formatToParts(new Date(h*36e5)).forEach(function(x){p[x.type]=x.value});
      o=Math.round((Date.UTC(+p.year,+p.month-1,+p.day,(+p.hour)%24,+p.minute)-h*36e5)/6e4)}catch(_){}
    C[h]=o}
  return ((Math.floor(ms/6e4)+o)%1440+1440)%1440;
}
// L'écart habituel d'une bougie (en %, robuste : 1,4826 × la médiane des écarts) : le plus grand de celui des trois heures
// d'avant et de celui de la même heure de New York (± 30 min) les jours d'avant — l'ouverture de Wall Street, une heure
// d'annonces, y compris la semaine où New York change d'heure.
function mtNxASigma(B,i){
  var R=MT_NX_A.rx,ec=function(j){var o=B[j][1],c=B[j][4];return o>0&&isFinite(c)?Math.abs((c-o)/o*100):null};
  var med=function(L){L=L.filter(function(x){return x!=null}).sort(function(a,b){return a-b});var n=L.length;return n<R.min?null:1.4826*(n%2?L[(n-1)/2]:(L[n/2-1]+L[n/2])/2)};
  var a=[],h=[],t=B[i][0],m0=mtNxANy(t),j,d;
  for(j=Math.max(0,i-R.recent);j<i;j++)a.push(ec(j));
  for(j=0;j<i;j++){if(B[j][0]>t-432e5)break;d=Math.abs(mtNxANy(B[j][0])-m0);if(Math.min(d,1440-d)<=30)h.push(ec(j))}
  var s=[med(a),med(h)].filter(function(x){return x!=null});
  return s.length?Math.max.apply(null,s):null;
}
// La série du NQ : demandée seulement quand une lecture en a besoin — pas de série, ou une série qui s'arrête avant la fin du
// quart d'heure du titre —, toutes les deux minutes au plus (la réaction observée la redemande à sa façon) ; marché fermé,
// une série déjà là suffit.
function mtNxACharger(now,t0){
  var R=MT_NX_A.rx,c=MTNX.rx[R.sym],b=c&&c.d&&c.d.b,r=t0%R.pas,fin=t0-r+(r>=R.debut?R.pas:0)+R.fen*R.pas;
  if(typeof mtNxRxCharger!=='function'||typeof mtGet!=='function')return;
  if(c&&(c.enCours||now-c.t<R.recharge))return;
  if(b&&b.length&&b[b.length-1][0]>=fin)return;
  var M=typeof mtMarche==='function'?mtMarche(now):null;
  if(c&&c.d&&M&&(M.etat==='ferme'||M.etat==='pause'))return;
  mtNxRxCharger(R.sym);
}
/* La lecture du marché seule : {t0, deb, fin (la fenêtre), pct, seuil, sigma, n (bougies lues), complet (le quart d'heure
   est passé), net, sens} ; null trop tôt (3 premières minutes), trop tard (24 h), sans bougie à l'instant du titre (marché
   fermé) ou sans série. Une même série et un même instant donnent la même lecture : gardée avec la série. */
function mtNxAMarche(A){
  var R=MT_NX_A.rx,t0=mtNxAT0(A),now=Date.now();
  if(!t0||t0>now||now-t0<R.attente||now-t0>R.age)return null;
  mtNxACharger(now,t0);
  var c=MTNX.rx[R.sym];if(!c||!c.d||!Array.isArray(c.d.b)||!c.d.b.length)return null;
  var B=c.d.b,i=-1,j;
  for(j=B.length-1;j>=0;j--)if(B[j][0]<=t0){if(t0<B[j][0]+R.pas)i=j;break}
  if(i<0)return null;
  // Tombé après la 3e minute de sa bougie : la fenêtre part de la suivante (pas trois minutes d'avant le titre).
  if(t0-B[i][0]>=R.debut){if(i+1<B.length&&B[i+1][0]===B[i][0]+R.pas)i++;else return null}
  var deb=B[i][0],fin=deb+R.fen*R.pas,z=i;
  while(z+1<B.length&&B[z+1][0]===B[z][0]+R.pas&&B[z+1][0]<fin)z++;
  var complet=z<B.length-1||B[B.length-1][0]>=fin||(+c.d.maj||0)>=fin;
  var o0=B[i][1],cl=B[z][4];if(!(o0>0)||!isFinite(cl))return null;
  var M=c.d.aTr||(c.d.aTr={});if(M[t0])return M[t0];
  var s=mtNxASigma(B,i);if(s==null)return null;
  var pct=(cl-o0)/o0*100,seuil=Math.max(R.plancher,R.mult*s*Math.sqrt(R.fen));
  return (M[t0]={t0:t0,deb:deb,fin:fin,pct:pct,seuil:seuil,sigma:s,n:z-i+1,complet:complet,net:Math.abs(pct)>=seuil,sens:pct>0?'favorable':'defavorable',nom:R.nom});
}
// La publication d'un indicateur : MT_NX_A.publi (le rapport sur l'emploi, le PIB, l'ISM, le PCE, le Michigan), sinon sa famille ;
// le PCE ou les dépenses d'un trimestre (« QoQ ») tombent avec le PIB.
function mtNxAPub(I,t){
  if(!I)return '';var p=MT_NX_A.publi[I.k];
  if(/^(?:pce|pce_core|depenses)$/.test(I.k)&&/\bq\/?q\b|\bqoq\b|quarter|annuali[sz]ed/i.test(t||''))p='pib';
  return p?'pub-'+p:I.fam||'';
}
// La banque centrale étrangère d'un titre → {dev, n} ou null : celle d'une décision de taux (le calendrier, un chiffre du fil :
// la banque nommée, sinon celle du pays) ; nomme : celle que le titre nomme, quoi qu'il dise (la famille d'un titre en prose).
function mtNxABanque(titre,pays,nomme){
  var t=String(titre||''),B=MT_NX_A.banques,dec=MT_NX_A.bc.test(t)&&!MT_NX_A.bcNon.test(t),k;
  if(pays==='USD'||!(dec||nomme))return null;
  for(k in B)if(B[k][0].test(t))return {dev:k,n:B[k][1]};
  return dec&&B[pays]?{dev:pays,n:B[pays][1]}:null;
}
// La famille d'une publication (deux lignes d'une même publication ne se mêlent pas : le CPI du fil et celui du calendrier,
// le CPI et le CPI sous-jacent, le NFP, le chômage et le salaire horaire, la décision de la Fed et son communiqué, la décision
// d'une banque centrale étrangère et les titres d'ailleurs qui la nomment — pas un titre de la Fed qui parle de la BCE).
function mtNxAFam(A){
  if(!A)return '';var L=A.lec||{},t=A.kind==='cal'?(A.e&&A.e.titre)||'':A.t||'';
  if(L.type==='decision'||MT_NX_A.inst.test(A.qui||''))return 'fed';
  var Bq=A.pays!=='USD'&&(A.kind==='cal'||L.type==='chiffre'||L.horsUS)?mtNxABanque(t,A.pays,true):null;if(Bq)return 'bc-'+Bq.dev;
  return A.ind&&(L.type==='chiffre'||A.kind==='cal')?mtNxAPub(A.ind,t):'';
}
/* Une autre nouvelle mêlée à la fenêtre du titre : une grande annonce américaine (impact fort, ou une annonce de la Fed)
   tombée entre un quart d'heure avant le titre et la fin de la fenêtre ; une annonce d'une grande banque centrale étrangère
   (impact fort : sa décision, son communiqué, sa conférence) ou un autre titre urgent du fil (ou un chiffre, des résultats
   importants, la décision de taux d'une banque centrale étrangère) entre 5 minutes avant et la fin. Pas la même nouvelle : la même annonce,
   la même publication (la même publication ou famille à 2 minutes près, la même banque centrale dans toute la fenêtre), le même
   orateur (son discours au calendrier, ses autres titres). → {ts, avec} ou null. */
function mtNxAMelee(A,X){
  var R=MT_NX_A.rx,t0=X.t0,b=X.fin,now=Date.now(),fam=mtNxAFam(A),q=A.qui&&!MT_NX_A.inst.test(A.qui)?A.qui:'',chair=!!(A.lec&&A.lec.chair),best=null;
  var meme=function(ts,f){return !!fam&&f===fam&&(/^bc-/.test(f)||Math.abs(ts-t0)<=R.meme)};
  var prendre=function(ts,txt){if(!best||Math.abs(ts-t0)<Math.abs(best.ts-t0))best={ts:ts,avec:txt}};
  var E=[];try{E=typeof mtCalEvts==='function'?mtCalEvts()||[]:[]}catch(_){E=[]}
  E.forEach(function(e){
    if(!e||!e.ts||e.ts>=b||e.ts>now)return;
    if(A.kind==='cal'&&A.e&&e.id===A.e.id)return;
    var us=e.pays==='USD',Bq=!us&&e.impact==='High'?mtNxABanque(e.titre,e.pays):null;if(!us&&!Bq)return;
    // Une grande annonce américaine compte un quart d'heure avant le titre, une banque centrale étrangère 5 minutes (la BCE de
    // 14:15 ne se mêle pas aux chiffres américains de 14:30) ; rien à la fin de la fenêtre (sa conférence de 14:45 non plus).
    if(e.ts<t0-(us?R.avant:R.avantT))return;
    var I=us&&typeof mtNxInd==='function'?mtNxInd(e.titre):null,fed=!!I&&I.fam==='fed';
    if(us&&!(e.impact==='High'||(fed&&e.impact==='Medium')))return;
    if(meme(e.ts,Bq?'bc-'+Bq.dev:I?mtNxAPub(I,e.titre):''))return;
    if(fed&&q&&(e.titre||'').toLowerCase().indexOf(q.toLowerCase())>=0)return;
    if(fed&&chair&&/press conf|chair|powell|warsh/i.test(e.titre||''))return;
    prendre(e.ts,(I&&I.type!=='fed_evt'?'l’annonce « '+I.n+' »':I&&I.k==='fed_discours'?'un discours de la Fed':I?'une annonce de la Fed':'l’annonce « '+(typeof mtNomCourt==='function'?mtNomCourt(e):e.titre)+' »')+' de '+mtHM(e.ts));
  });
  ((typeof MT==='object'&&MT.fil&&MT.fil.titres)||[]).forEach(function(t){
    if(!t||!t.d||t.d<t0-R.avantT||t.d>=b||t.d>now||(A.kind!=='cal'&&t.id===A.id))return;
    var B2=typeof mtNxAnalyse==='function'?mtNxAnalyse(t):null;if(!B2)return;var L2=B2.lec||{};
    // La décision de taux d'une banque centrale étrangère compte même sans ligne rouge (un chiffre étranger n'a pas de niveau).
    var Bq2=L2.type==='chiffre'&&B2.pays!=='USD'?mtNxABanque(t.t,B2.pays):null;
    // Tout autre titre important ou urgent (plus seulement un chiffre ou des résultats) : les jours de rafales, le mouvement n'est
    // pas à lui seul (8 novembre 2026).
    if(!Bq2&&B2.niv!=='urgent'&&B2.niv!=='important')return;
    if(q&&B2.qui===q)return;
    if(meme(t.d,mtNxAFam(B2)))return;
    var T=MT_NX_TH[B2.theme];
    prendre(t.d,Bq2?'la décision de taux de '+Bq2.n+' de '+mtHM(t.d):L2.type==='chiffre'&&B2.ind?'le chiffre « '+B2.ind.n+' » de '+mtHM(t.d)
      :'un titre '+(B2.niv==='urgent'?'urgent':'important')+' de '+mtHM(t.d)+(T&&B2.theme!=='autre'?' ('+mtNxAMin(T.n)+')':''));
  });
  return best;
}
// La lecture du marché pour un titre : celle de sa fenêtre, et ce qui s'y mêle quand elle est nette.
function mtNxATranche(A){
  // Seulement un titre qui compte (important, urgent, un chiffre, des résultats ; une annonce) : un titre anodin ne se voit jamais
  // prêter le mouvement du marché (8 novembre 2026 : « beaucoup d'erreurs quand tu mets favorable ou défavorable »).
  if(!mtNxACompte(A))return null;
  var X=mtNxAMarche(A);if(!X)return null;
  if(X.net){var m=mtNxAMelee(A,X);if(m)return Object.assign({},X,{melee:m})}
  return X;
}
function mtNxACompte(A){var L=A&&A.lec||{};return !!A&&(A.kind==='cal'||A.niv==='urgent'||A.niv==='important'||L.type==='chiffre'||L.type==='resultats')}
// Le marché a-t-il tranché ce titre ? Net, et rien d'autre ne s'y mêle.
function mtNxALu(X){return !!X&&!!X.net&&!X.melee}
// « dans le quart d'heure après 14:32 » (le quart d'heure passé), « depuis 14:32 » (il court encore) ; l'heure ne part jamais
// seule à la ligne (espace insécable).
function mtNxAQuand(X){return (X.complet?'dans le quart d’heure après ':'depuis ')+mtHM(X.t0)}
function mtNxAPct(x){return typeof mtPct==='function'?mtPct(x):(x>0?'+':x<0?'−':'')+Math.abs(x).toFixed(2).replace('.',',')+' %'}
function mtNxASeuilTxt(X){return Math.round(X.seuil*100)/100+''}
// « Le marché l'a lu : plutôt défavorable · NQ −0,60 % dans le quart d'heure après 15:35 » (la marque, le lecteur d'écran).
function mtNxALuTxt(X){return 'Le marché l’a lu : '+MT_NX_V[X.sens].n.toLowerCase()+' · '+X.nom+' '+mtNxAPct(X.pct)+' '+mtNxAQuand(X)}
// La marque du fil : « ▲ Marché », discrète, après la pastille « Non tranché » ; sa réaction en entier pour le lecteur d'écran.
function mtNxAMarqueHTML(X){
  var V=MT_NX_V[X.sens],t=mtNxALuTxt(X);
  return '<span class="mt-nx-a-mk '+V.cls+'" data-tip="'+esc(t)+'">'+mtNxGlyphe(X.sens)
    +'<span class="mt-sr">'+esc(t.replace(' · ',', '))+'</span><span aria-hidden="true">Marché</span></span>';
}
// La ligne en tête de la plaque.
function mtNxATrHTML(A,O){
  var X=O.tr,pc='<em class="'+(X.pct>0?'hausse':X.pct<0?'baisse':'')+'">'+esc(mtNxAPct(X.pct))+'</em>',ce=A.kind==='cal'?'cette annonce':'ce titre';
  var tip=esc('Le NQ, du début de la bougie de 5 min du titre (de la suivante quand il tombe en fin de bougie) à '+(X.complet?'la fin du quart d’heure':'son dernier cours')
    +', comparé à son bruit habituel à cette heure (seuil : ±'+mtNxASeuilTxt(X).replace('.',',')+' %)'+(X.melee?'':' : d’autres nouvelles ont pu compter')+'. Une lecture du marché, pas un conseil d’achat ou de vente.');
  if(!X.net)return X.complet?'<p class="mt-nx-a-tr neu" data-a="egal" data-tip="'+tip+'"><span class="mt-nx-a-g" aria-hidden="true">'+mtNxGlyphe('neutre')+'</span>'
    +'<span><b>Le marché n’a pas tranché</b> · '+esc(X.nom)+' '+pc+' '+esc(mtNxAQuand(X))+', dans son bruit habituel</span></p>':'';
  if(X.melee)return '<p class="mt-nx-a-tr neu" data-a="melee" data-tip="'+tip+'"><span class="mt-nx-a-g" aria-hidden="true">'+mtNxGlyphe('neutre')+'</span>'
    +'<span><b>Impossible d’isoler '+ce+'</b> · le marché a bougé avec '+esc(X.melee.avec)+' · '+esc(X.nom)+' '+pc+' '+esc(mtNxAQuand(X))+'</span></p>';
  var V=MT_NX_V[X.sens],inv=!O.inc&&((A.verdict==='favorable'&&X.sens==='defavorable')||(A.verdict==='defavorable'&&X.sens==='favorable'));
  return '<p class="mt-nx-a-tr '+V.cls+(inv?' inv':'')+'" data-a="'+(inv?'inverse':'net')+'" data-tip="'+tip+'"><span class="mt-nx-a-g" aria-hidden="true">'+mtNxGlyphe(X.sens)+'</span>'
    +'<span><b>'+(inv?'Le marché l’a lu à l’inverse':'Le marché l’a lu')+' : '+esc(V.n.toLowerCase())+'</b> · '+esc(X.nom)+' '+pc+' '+esc(mtNxAQuand(X))+'</span></p>';
}

/* ══════════ La plaque d'un titre non tranché ══════════ */
// Ce qui s'est passé, sans le ton : le sujet seul (le texte de news.js quand il ne dit que le sujet).
function mtNxASujet(A){
  var L=A.lec||{},X=MT_NX_TX[A.theme]||MT_NX_TX.autre,t=A.t||'',fp=/^(?:the\s+)?fed'?s\s+([A-Z][\w'’-]+)\b/i.exec(t),q=A.qui||(fp?fp[1]:''),fed=L.fedPre||(!A.qui&&!!fp);
  var hors=L.horsUS?' (le titre ne nomme pas les États-Unis).':'.';
  var neutre=function(){var B=Object.assign({},A,{verdict:'neutre',ton:'',themeTon:'',lec:{type:L.type,seule:L.seule,capex:L.capex,chair:L.chair,res:L.res,geo:L.geo,reserves:L.reserves}});
    try{return typeof X.sens==='function'?X.sens(B):X.sens||''}catch(_){return ''}};
  switch(A.theme){
    case 'fed':
      if(L.pression)return (A.qui||'Un responsable politique')+' parle de la Fed et de ses taux : ce n’est pas la Fed qui parle, et c’est elle qui décide.';
      if(L.nomme)return 'Une nomination à la Fed : le marché la lit selon le profil du candidat, plutôt « colombe » ou plutôt « faucon ».';
      if(L.indep||L.indepNon)return 'L’indépendance de la Fed est au cœur de ce titre : le renvoi d’un de ses membres, évoqué, menacé ou écarté.';
      if(L.dec)return 'La Fed '+MT_NX_DEC[L.dec]+' ses taux ; le message qui accompagne la décision compte autant qu’elle.';
      if(L.paris)return 'Le marché revoit ses paris sur la Fed.';
      if(MT_NX_A.inst.test(A.qui||''))return A.qui+' : ce qu’elle dit de la suite de sa politique.';
      if(/dot plot|projections/i.test(t))return 'Les projections de la Fed (le « dot plot ») sont au cœur de ce titre.';
      if(MT_NX_QT.test(t))return 'La réduction du bilan de la Fed (le « QT ») est au cœur de ce titre.';
      // Les sujets abordés, sans le ton (8 novembre 2026 : « être plus précis ») : « Waller, de la Fed, parle d'une baisse de taux en
      // décembre et du marché du travail. »
      var su=mtNxAFedSujets(t),pres=L.chair||/^powell$/i.test(q||''),mb=fed||/^(?:jefferson|waller|bowman|barr|cook|miran|logan|hammack|daly|kashkari|musalem|goolsbee|bostic|harker|barkin|schmid|collins|williams|paulson|kugler)$/i.test(q||'');
      if(su)return (pres?q+' (président de la Fed)':q&&mb?q+', de la Fed,':q?q:'La Fed')+(q&&!mb&&!pres?' parle de la Fed : ':' parle ')+su+'.';
      return L.chair?q+' (président de la Fed) s’exprime sur la suite de sa politique.':q&&fed?q+', de la Fed, s’exprime sur la suite de sa politique.':q?q+' s’exprime sur la politique de la Fed.':'Un titre sur la Fed et la suite de sa politique.';
    case 'inflation':return 'Une nouvelle sur l’inflation et les prix'+hors;
    case 'emploi':return 'Une nouvelle sur le marché du travail'+hors;
    case 'croissance':return 'Une nouvelle sur l’activité ou la consommation'+hors;
    case 'douane':var dd=mtNxADouaneSujet(A);if(dd)return dd;
      return A.qui&&MT_NX_GOUV.test(A.qui)?A.qui+' parle de droits de douane et de commerce.':'Une nouvelle sur les droits de douane et le commerce'+hors;
    case 'chine':return L.reserves&&typeof mtNxReservesSens==='function'?mtNxReservesSens(A):'Une nouvelle sur la Chine ou sur ses échanges avec Washington.';
    case 'semis':return 'Une nouvelle sur les semi-conducteurs.';
    case 'petrole':return 'Une nouvelle sur le pétrole.';
    case 'marche':return !L.seule&&MT_NX_VIX.test(t)?'Le VIX, l’indice de la peur, est au cœur de ce titre.':neutre();
    case 'budget':return 'Une nouvelle sur le budget américain : le financement de l’État fédéral, le plafond de la dette ou la note des États-Unis.';
    case 'credit':return 'Une nouvelle sur les banques ou le crédit.';
    case 'ia':return L.capex?neutre():'Une nouvelle sur l’intelligence artificielle.';
    // La géopolitique : l'événement lu, sans le ton (une attaque, une alerte, une fin d'alerte, un démenti… ; 8 novembre 2026).
    case 'geo':if(L.geo&&typeof mtNxGeoSens==='function'){var gs=mtNxGeoSens(A);if(gs)return gs}break;
  }
  return neutre();
}
// Les sujets d'un propos de la Fed, sans son ton : « d’une baisse de taux en décembre, de l’inflation et du marché du travail ».
var MT_NX_A_MOIS={january:'janvier',february:'février',march:'mars',april:'avril',may:'mai',june:'juin',july:'juillet',august:'août',september:'septembre',october:'octobre',november:'novembre',december:'décembre'};
function mtNxAFedSujets(t){
  t=String(t||'');var S=[],m=/\b(january|february|march|april|june|july|september|october|november|december)\b/i.exec(t),mois=m?' en '+MT_NX_A_MOIS[m[1].toLowerCase()]:'';
  var ax=/\b(?:hik(?:e|es|ed|ing)|rais(?:e|es|ed|ing) rates|rate (?:increase|rise)s?|tighten\w*)\b/i.test(t),bx=/\b(?:cuts?|cutting|eas(?:e|ing)|lower(?:ing)? rates|rate reductions?|reductions?)\b/i.test(t);
  if(bx&&!ax)S.push('d’une baisse de taux'+mois);else if(ax&&!bx)S.push('d’une hausse de taux'+mois);else if(ax&&bx)S.push('de la direction des taux'+mois);
  else if(/\b(?:hold|pause|steady|unchanged|on hold|wait)\b/i.test(t))S.push('d’une pause dans les taux'+mois);
  if(/\binflation|\bprices?\b|\bpce\b|\bcpi\b/i.test(t))S.push('de l’inflation');
  if(/\blabou?r market|\bjobs?\b|employment|unemployment|payrolls|hiring/i.test(t))S.push('du marché du travail');
  if(/\btariffs?\b/i.test(t))S.push('des droits de douane');
  if(/\bbalance sheet|\bqt\b|quantitative/i.test(t))S.push('du bilan de la Fed');
  if(/\bneutral rate|\br-star\b/i.test(t))S.push('du taux neutre');
  if(/\b(?:economy|growth|gdp|recession)\b/i.test(t))S.push('de l’économie');
  if(/\bpolicy\b/i.test(t)&&!S.length)S.push('de sa politique monétaire');
  if(!S.length)return '';
  return S.length===1?S[0]:S.slice(0,-1).join(', ')+' et '+S[S.length-1];
}
// Des droits de douane, dits précisément sans leur sens : qui, quel taux, sur quoi, d'où, quand (« Trump annonce des droits de
// douane de 100 % sur la Chine, à partir du 1er novembre. »).
var MT_NX_A_PAYS=[['china|chinese','la Chine'],['eu|european union','l’Union européenne'],['europe|european','l’Europe'],['canada|canadian','le Canada'],['mexico|mexican','le Mexique'],
  ['japan|japanese','le Japon'],['india|indian','l’Inde'],['brazil|brazilian','le Brésil'],['vietnam|vietnamese','le Viêt Nam'],['south korea|korean|korea','la Corée du Sud'],['taiwan|taiwanese','Taïwan'],
  ['switzerland|swiss','la Suisse'],['uk|britain|british','le Royaume-Uni']];
var MT_NX_A_PROD=[['chips?|semiconductors?','les puces'],['autos?|cars|auto parts|vehicles','l’automobile'],['steel','l’acier'],['aluminum|aluminium','l’aluminium'],['copper','le cuivre'],
  ['pharmaceuticals?|drugs|medicines','les médicaments'],['lumber|timber','le bois'],['furniture','les meubles'],['movies|films','les films'],['trucks','les camions']];
function mtNxAOrigine(p){return /^l’/.test(p)?'de '+p:/^le /.test(p)?'du '+p.slice(3):/^la /.test(p)?'de '+p:'de '+p}
function mtNxADouaneSujet(A){
  var t=String(A.t||''),L=A.lec||{};if(L.horsUS)return '';
  var tx=/(\d{1,3}(?:\.\d+)?)\s?%/.exec(t),cib='',prod='',dt=/\b(?:starting|from|effective|as of|beginning|on)\s+((?:january|february|march|april|may|june|july|august|september|october|november|december)\s+\d{1,2}|\d{1,2}\s+(?:january|february|march|april|may|june|july|august|september|october|november|december))\b/i.exec(t);
  MT_NX_A_PAYS.some(function(x){if(new RegExp('\\b(?:'+x[0]+')\\b','i').test(t)){cib=x[1];return true}return false});
  MT_NX_A_PROD.some(function(x){if(new RegExp('\\b(?:'+x[0]+')\\b','i').test(t)){prod=x[1];return true}return false});
  if(!tx&&!cib&&!prod)return '';
  var qui=A.qui&&MT_NX_GOUV.test(A.qui)?A.qui:/\b(?:white house|administration)\b/i.test(t)?'La Maison-Blanche':'Les États-Unis',pl=qui==='Les États-Unis';
  var verbe=/\b(?:lift|lifts|lifted|remove|removes|removed|cut|cuts|lower|lowers|lowered|pause|pauses|paused|suspend|suspends|suspended|exempt\w*|delay\w*|scrap\w*|drop|drops|dropped)\b/i.test(t)?(pl?'reviennent sur':'revient sur')
    :/\b(?:consider\w*|weigh\w*|mull\w*|threaten\w*|could|may|might|plan\w*|propos\w*)\b/i.test(t)?(pl?'envisagent':'envisage')
    :/\b(?:will impose|imposes?|imposed|announces?|announced|signs?|signed|raises?|raised|hikes?|hiked|to raise|to impose|set to)\b/i.test(t)?(pl?'annoncent':'annonce'):(pl?'évoquent':'évoque');
  var d=dt?dt[1].replace(/^(\w+)\s+(\d+)$/,function(_,m,j){return (j==='1'?'1er':j)+' '+(MT_NX_A_MOIS[m.toLowerCase()]||m)}).replace(/^(\d+)\s+(\w+)$/,function(_,j,m){return (j==='1'?'1er':j)+' '+(MT_NX_A_MOIS[m.toLowerCase()]||m)}):'';
  return qui+' '+verbe+' des droits de douane'+(tx?' de '+tx[1].replace('.',',')+' %':'')+(prod?' sur '+prod+(cib?' '+mtNxAOrigine(cib):''):cib?' sur '+cib:'')+(d?', à partir du '+d:'')+'.';
}
// Les deux lectures : [{t, v:'favorable', x}, {t, v:'defavorable', x}], les réactions habituelles de news.js (MT_NX_TX) lues
// sans le ton du titre ; aucune pour un titre sans lien avec le Nasdaq, un titre qui décrit le marché lui-même, une pression
// politique ou des investissements (déjà à double tranchant). Des résultats chiffrés : salués ou sanctionnés.
function mtNxALectures(A){
  var L=A.lec||{},X=MT_NX_TX[A.theme],T=MT_NX_A.deux[A.theme];
  if(!X||!T||L.pression||L.capex)return null;
  if(L.type==='resultats')T=MT_NX_A.pub;
  var ef={},ed={};
  if(A.theme==='fed'){
    if(L.indep||L.indepNon){T=['Si la menace sur son indépendance s’éloigne','Si son indépendance est mise en cause'];ef={indepNon:true};ed={indep:true}}
    else if(L.paris){T=['Si les paris sur une baisse de taux montent','S’ils reculent'];ef={paris:true};ed={paris:true}}
    else if(L.nomme)T=['Si le candidat est jugé « colombe »','S’il est jugé « faucon »'];
  }
  var tx=function(v,plus){var B=Object.assign({},A,{verdict:v,ton:v,themeTon:'',lec:Object.assign({type:'theme'},plus)}),f=X.nq&&X.nq[v];
    try{return typeof f==='function'?f(B):f||''}catch(_){return ''}};
  var a=tx('favorable',ef),b=tx('defavorable',ed);
  if(!a||!b||a===b)return null;
  return [{t:T[0].replace('{S}',A.soc||'l’entreprise'),v:'favorable',x:a},{t:T[1],v:'defavorable',x:b}];
}
// Les deux lectures d'un chiffre d'activité lu selon le contexte de la Fed : ce qu'il fait quand le marché craint surtout
// l'inflation, ou surtout un ralentissement (les textes de news.js, MT_NX_PEN).
function mtNxALecturesCtx(A){
  var f=!!(A.lec&&A.lec.fort),P=MT_NX_A.pen[f?'fort':'faible'],a=MT_NX_PEN[f?'croissance+f':'inflation-f'],b=MT_NX_PEN[f?'inflation+d':'croissance-d'];
  return a&&b?[{t:P[0],v:'favorable',x:a},{t:P[1],v:'defavorable',x:b}]:null;
}
// Ce que devient la lecture en mots d'un titre non tranché : le sujet seul, les deux lectures à la place de la réaction
// habituelle, aucun mécanisme (il suivait le sens), seulement les nuances qui ne lisent pas un sens (pas « la tournure dit
// l'inverse de ses mots-clés », « une barre à franchir » : c'est la lecture que Minotor ne tranche pas).
function mtNxADeuxSens(A,O){
  var N=mtNxANature(A),L=A.lec||{},X=MT_NX_TX[A.theme]||MT_NX_TX.autre,lu=mtNxALu(O.tr),D;
  O.mc=null;O.forces=null;
  O.nu=(O.nu||[]).filter(function(x){return !/^Le marché réagit à l’inverse de l’habitude|garder les taux inchangés|^La tournure compte|^La condition est exigeante/.test(x)});
  var suite=lu?' ; ici, il a retenu la lecture marquée.'
    :'. D’habitude, il tranche dans le quart d’heure : Minotor le dit en haut de l’explication quand sa réaction est nette et que rien d’autre ne s’y mêle.';
  if(mtNxAContexte(A)){
    // Le contexte de la Fed : ses probabilités restent, son penchant (jamais mesuré) part.
    if(A.R&&A.R.txt)O.nu=O.nu.map(function(x){return x===A.R.txt?A.R.txt.split(' : ')[0]+'.':x});
    D=mtNxALecturesCtx(A);
    O.scen=D?D.map(function(d){return Object.assign({},d,{on:lu&&d.v===O.tr.sens})}):null;
    O.nq='Selon ce que le marché craint le plus, ce chiffre pèse sur le Nasdaq ou le soutient'+suite;
    return O;
  }
  if(N!=='resultats'&&N!=='etranger')O.sens=mtNxASujet(A);   // des résultats : leurs chiffres ; d'un autre pays : le texte du moteur, sans ton
  // Un chiffre ou une annonce d'un autre pays : pas les deux lectures d'un thème américain ; une décision de sa banque centrale
  // peut secouer le Nasdaq (le moteur dit « peu d'effet direct »).
  if(N==='etranger'){O.scen=null;if(mtNxABanque(A.kind==='cal'?A.e&&A.e.titre:A.t,A.pays))O.nq=MT_NX_A.etrBc;return O}
  D=mtNxALectures(A);
  var neu=function(){var f=X.nq&&X.nq.neutre;try{return typeof f==='function'?f(A):f||''}catch(_){return ''}};
  if(D){O.scen=D.map(function(d){return Object.assign({},d,{on:lu&&d.v===O.tr.sens})});
    O.nq='Selon la façon dont le marché le lit'+suite+(L.horsUS?' Le titre ne nomme pas les États-Unis.':'')}
  else{O.scen=null;
    O.nq=A.theme==='marche'?'Ce titre décrit le marché lui-même, sans toujours dire pourquoi : les titres juste avant, dans le fil, le disent souvent.'
      :(L.capex||A.theme==='immobilier')&&X.nq.double?(typeof X.nq.double==='function'?X.nq.double(A):X.nq.double)
      :L.pression?neu()
      :'Minotor n’y voit pas de lien direct avec le Nasdaq : d’habitude, peu d’effet, sauf si la suite le relie à la Fed, aux taux ou aux grandes valeurs.'}
  return O;
}
// Un sens affiché et un quart d'heure qui l'a suivi : la plaque ne se contredit pas (« Le marché l'a lu » en tête, plus
// « réagit à l'inverse de l'habitude » plus bas) — ce qui s'est passé depuis se dit comme tel.
function mtNxAAccord(A,O){
  var X=O.tr;
  if(!X||!X.complet||!mtNxALu(X)||(A.verdict!=='favorable'&&A.verdict!=='defavorable')||X.sens!==A.verdict)return O;
  O.nu=(O.nu||[]).map(function(x){return /^Le marché réagit à l’inverse de l’habitude/.test(x)?'Depuis, le marché est reparti dans l’autre sens.':x});
  return O;
}
// La carte du verdict d'un titre non tranché (à la place de celle de news.js ; l'ampleur habituelle reste) : pourquoi, en
// clair, et ce qui a été mesuré pour ce genre de titre (lisible au doigt et au clavier, pas seulement au survol).
function mtNxACarteHTML(A,O,carte){
  var amp=(/<div class="mt-nx-va">[\s\S]*?<\/div>/.exec(carte)||[''])[0],N=mtNxANature(A),L=A.lec||{},X=O.tr;
  var sous=mtNxALu(X)?'Minotor ne tranche pas ; le marché, lui, a tranché.'
    :X&&X.net&&X.melee?'Minotor ne tranche pas, et le marché a bougé avec d’autres nouvelles.'
    :mtNxAContexte(A)?'Selon ce que le marché craint le plus, ce chiffre pèse sur le Nasdaq ou le soutient.'
    :N==='etranger'?MT_NX_A.sous.etranger
    :A.theme==='autre'&&!O.scen?'Minotor n’y voit pas de lien direct avec le Nasdaq.'
    :L.pression?'Ce n’est pas la Fed qui parle : son effet se lit dans la suite.'
    :MT_NX_A.sous[N]||MT_NX_A.sous.defaut;
  return '<div class="mt-nx-vd inc" id="mt-nx-vd"><span class="mt-nx-vg" aria-hidden="true"><svg viewBox="0 0 12 12">'+MT_NX_A.glyphe+'</svg></span>'
    +'<div class="mt-nx-vt"><em>Pour le Nasdaq</em><b>'+esc(MT_NX_A.lib)+'</b><span>'+esc(sous)+'</span><span class="mt-nx-cf" data-tip="'+esc(mtNxARegleTxt())+'">'+esc(mtNxAFaitTxt(A))+'</span></div>'+amp+'</div>';
}
// La fin d'un élément (la balise fermante qui équilibre celle de l'indice i) dans du HTML de la plaque.
function mtNxAFin(h,i,tag){
  var re=new RegExp('<(/?)'+tag+'\\b[^>]*>','g'),n=0,m;re.lastIndex=i;
  while((m=re.exec(h))){n+=m[1]?-1:1;if(!n)return m.index+m[0].length}
  return -1;
}

/* ══════════ Les enveloppes (chacune appelle l'ancienne une seule fois) ══════════ */
var mtNxAPil0=mtNxPilHTML,mtNxAMeta0=mtNxMetaHTML,mtNxAContenu0=mtNxContenu,mtNxAHTML0=mtNxHTML,mtNxADire0=mtNxDire,mtNxAMaj0=mtNxMaj;
// La pastille : « Non tranché » hors des catégories mesurées justes ; sinon celle de news.js.
mtNxPilHTML=function(A,o){
  if(!mtNxAIncertain(A))return mtNxAPil0(A,o);
  o=o||{};var T=MT_NX_TH[A.theme];
  var tip='Pour le Nasdaq : non tranché par Minotor ('+mtNxAPourquoi(A)+')'+(A.ampleur?' · ampleur habituelle '+A.ampleur:'')+(T&&A.theme!=='autre'?' · '+T.n:'')+(o.clic?' · un clic sur le titre pour comprendre':'');
  return '<span class="mt-nx-v inc"'+(o.sansTip?'':' data-tip="'+esc(tip)+'"')+'>'+mtNxAGlyphe()
    +(o.sansSr?'':'<span class="mt-sr">Pour le Nasdaq : </span>')+'<span>'+esc(MT_NX_A.lib)+'</span></span>';
};
// Sous un titre du fil : la marque du marché après la pastille « Non tranché », une fois sa réaction nette et seule.
mtNxMetaHTML=function(A){
  var h=mtNxAMeta0(A),i=h?h.indexOf('<span class="mt-nx-v inc"'):-1;
  if(i<0||!mtNxAIncertain(A))return h;
  var X=mtNxATranche(A);if(!mtNxALu(X))return h;
  var j=mtNxAFin(h,i,'span');
  return j>0?h.slice(0,j)+mtNxAMarqueHTML(X)+h.slice(j):h;
};
// Le contenu de la plaque : la lecture du marché, les deux lectures d'un titre non tranché, l'accord d'un sens affiché.
mtNxContenu=function(A){
  var O=mtNxAContenu0(A);
  O.tr=mtNxATranche(A);O.inc=mtNxAIncertain(A);
  if(O.inc)mtNxADeuxSens(A,O);else mtNxAAccord(A,O);
  MTNX.aO=O;
  return O;
};
// La plaque : la ligne du marché en tête du verdict, la carte « Non tranché » ; d'un sens affiché, la bulle de sa fiabilité
// dit ce qui a été mesuré pour ce genre de titre.
mtNxHTML=function(A){
  MTNX.aO=null;
  var h=mtNxAHTML0(A),O=MTNX.aO;
  if(!O)return h;
  var d=h.indexOf('<div class="mt-nx-vd'),f=d>=0?mtNxAFin(h,d,'div'):-1;
  if(d<0||f<0)return h;
  var carte=h.slice(d,f);
  if(O.inc)carte=mtNxACarteHTML(A,O,carte);
  else if(A&&A.lec&&A.src!=='ia'&&!(A.kind==='cal'&&!A.res)){var N=mtNxANature(A);
    carte=carte.replace('<span class="mt-nx-cf">','<span class="mt-nx-cf" data-tip="'+esc((MT_NX_A.noms[N]||N)+' : '+mtNxAFait(N,true)+'.')+'">')}
  h=h.slice(0,d)+(O.tr?mtNxATrHTML(A,O):'')+carte+h.slice(f);
  if(O.inc&&mtNxALu(O.tr))h=h.replace('<span class="mt-nx-ici">C’est le cas</span>','<span class="mt-nx-ici">Lu ainsi par le marché</span>');
  return h;
};
// Le lecteur d'écran : « Explication : non tranché par Minotor pour le Nasdaq (…) ; le marché l'a lu… ».
mtNxDire=function(A){
  var s=mtNxADire0(A);
  if(!mtNxAIncertain(A))return s;
  var X=mtNxATranche(A);
  return 'Explication : non tranché par Minotor pour le Nasdaq ('+mtNxAPourquoi(A)+')'+(mtNxALu(X)?' ; '+mtNxAMin(mtNxALuTxt(X).replace(' · ',', ')):'')+'.';
};
// Quand la série du NQ arrive (ou change), le fil se redessine : ses marques suivent.
mtNxMaj=function(){
  mtNxAMaj0();
  var c=MTNX.rx[MT_NX_A.rx.sym],t=c&&c.d?c.t:0;
  if(t&&t!==MTNX.aVu){MTNX.aVu=t;if(typeof MT==='object'&&MT.ouvert&&typeof mtRendreBloc==='function')mtRendreBloc('fil')}
};
