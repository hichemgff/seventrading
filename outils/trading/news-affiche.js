/* ══════════════════════════════════════════════════════════════════
   LES NEWS EXPLIQUÉES : LE SENS CALIBRÉ ET LE MARCHÉ QUI TRANCHE (news-affiche.js, injecté juste après news.js)
   Demande de l'utilisateur, 31 octobre 2026 : « il faut améliorer CONSIDÉRABLEMENT les explications concernant les news,
   beaucoup d'erreurs […] », puis « je n'utiliserai pas l'API de Claude pour les news, mais améliore ça quand même, trouve
   un moyen ». Sans IA ni service payant, deux garde-fous posés sur l'affichage — le moteur (mtNxLire, mtNxLireEvt,
   mtNxLecture) ne change pas :
   · Le sens calibré : un verdict (▲ ▼ ● ◆) ne s'affiche que dans les catégories — sa nature (un chiffre, une annonce,
     des résultats chiffrés ou une décision de la Fed lue par sa formule / un message de la Fed / un titre en prose) et sa
     fiabilité (sûre, probable, incertaine) — où le moteur est juste au moins 95 % du temps sur des titres NEUFS, et sur
     au moins 10 cas. Ailleurs, la pastille dit « Sens incertain » (⇕ gris, ni le ● neutre ni le ◆ double tranchant) et la
     plaque donne les deux lectures. La mesure (outils/tests/mt-news-neufs.json, 31 octobre 2026 : 150 titres et annonces
     de l'équipe rouge, écrits et étiquetés avant de passer dans le moteur de la production) : chiffres et annonces, sûre
     20 sur 20, probable 16 sur 16 — leur sens reste ; titres en prose, sûre 4 sur 9, probable 41 sur 57, incertaine 22
     sur 47 — « Sens incertain » ; messages de la Fed, un seul cas neuf — fermé tant qu'il n'est pas mesuré. Sur la
     batterie (mt-news-cas.json, écrite pour régler le moteur), tout est juste : elle ne dit rien de sa fiabilité.
   · Le marché tranche : la réaction du NQ dans le quart d'heure qui suit le titre (une seule série de bougies de 5 min
     en mémoire, celle que lit déjà la réaction observée — api/serie, MTNX.rx — sert à tout le fil). Elle est nette
     au-delà de max(0,20 %, 2,5 × l'écart habituel d'une bougie × √3), l'écart habituel étant le plus grand de celui des
     trois heures d'avant et de celui de la même heure les jours d'avant (mesuré sur le NQ du 14 au 19 octobre 2026 :
     ainsi, 3 % des quarts d'heure ordinaires paraissent « nets », 5 % pendant la séance de Wall Street ; le seuil de
     départ envisagé, 2 × l'écart d'une bougie, en aurait vu 18 % et 33 %). Rien pendant les 3 premières minutes, rien
     après 24 h, rien quand le marché était fermé à l'instant du titre ou que la source se tait. La plaque le dit en tête
     (« Le marché l'a lu : ▲ plutôt favorable · NQ +0,42 % dans le quart d'heure après 14:32 », « … à l'inverse »,
     « Le marché n'a pas tranché ») ; dans le fil, un titre au sens incertain reçoit une petite marque (« ▲ Marché »).
     Une lecture du marché, toujours « plutôt », jamais un conseil.
   Les fonctions d'affichage de news.js sont enveloppées, chacune appelle l'ancienne une seule fois : mtNxPilHTML (le fil,
   le briefing, le titre en grand, le compte à rebours, « Ce qu'en dit le fil »), mtNxMetaHTML (la marque du marché),
   mtNxContenu et mtNxHTML (la plaque), mtNxDire (le lecteur d'écran), mtNxMaj (le fil se redessine quand la série
   arrive). Une lecture de l'IA (inactive : aucune clé) garde son sens : elle n'a jamais été mesurée.
   ══════════════════════════════════════════════════════════════════ */
var MT_NX_A={
  // La règle d'affichage, « nature|fiabilité » → le sens s'affiche (voir la mesure plus haut, et mtnewsaff.mjs qui la refait).
  regle:{'chiffre|haute':true,'chiffre|moyenne':true},
  juste:.95,minCas:10,
  // Le marché qui tranche : la série (NQ), le pas des bougies, la fenêtre (3 bougies = 15 min), le seuil, l'attente.
  rx:{sym:'NQ=F',nom:'NQ',pas:3e5,fen:3,mult:2.5,plancher:.2,attente:18e4,age:864e5,recent:36,min:12,recharge:12e4},
  // ⇕ gris : « monte ou baisse », le glyphe de « Selon le chiffre / le ton » de la plaque.
  glyphe:'<path d="M6 1.4l3.2 3.9H2.8zM6 10.6L2.8 6.7h6.4z"/>',
  // Les deux lectures d'un titre au sens incertain, par thème : ce qui le rendrait plutôt favorable, puis plutôt défavorable.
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
  // La bulle de la fiabilité : pourquoi Minotor ne tranche pas.
  pourquoi:'Sur des titres neufs, le moteur de Minotor se trompe trop souvent de sens sur ce genre de titre (une tournure, une négation, un mot-clé trompeur) : il ne tranche le sens que là où il est juste au moins 95 fois sur 100 — les chiffres, les annonces, les résultats chiffrés et les décisions de la Fed.'
};

/* ══════════ Le sens calibré ══════════ */
// La nature d'une lecture, comme la mesure la range : « chiffre » (un chiffre publié, une annonce du calendrier, des
// résultats chiffrés, une décision de la Fed lue par sa formule — « comme prévu », « contre toute attente »), « fed » (un
// message de la Fed : communiqué, compte rendu, projections, une décision suivie d'un message) ou « prose ».
function mtNxANature(A){
  if(!A)return 'prose';
  if(A.kind==='cal')return 'chiffre';
  var L=A.lec||{};
  if(L.type==='chiffre'||L.type==='resultats')return 'chiffre';
  if(L.type==='decision'){var f=L.dec==='baisse'?'favorable':L.dec==='hausse'?'defavorable':'';
    return (L.deja&&A.verdict==='neutre')||(L.surp&&f&&A.verdict===f)?'chiffre':'fed'}
  if(/^(?:Le communiqué de la Fed|Le compte rendu de la Fed|Les projections de la Fed|Le Livre beige de la Fed)$/.test(A.qui||''))return 'fed';
  return 'prose';
}
// La fiabilité, la clé de mtNxFiab : haute (« Lecture sûre »), moyenne (« probable »), basse (« incertaine »).
function mtNxAFiab(A){var c=A&&A.lec&&A.lec.conf;return c==='haute'||c==='moyenne'?c:'basse'}
function mtNxACat(A){return mtNxANature(A)+'|'+mtNxAFiab(A)}
// Le sens s'affiche-t-il ? Une pastille de scénario ({verdict} seul, le compte à rebours) et une lecture de l'IA gardent le leur.
function mtNxASensVu(A){return !A||!A.lec||A.src==='ia'||!!MT_NX_A.regle[mtNxACat(A)]}
function mtNxAIncertain(A){return !!A&&!mtNxASensVu(A)}
function mtNxAGlyphe(){return '<svg class="" viewBox="0 0 12 12" aria-hidden="true">'+MT_NX_A.glyphe+'</svg>'}

/* ══════════ Le marché tranche : le NQ dans le quart d'heure qui suit ══════════ */
// L'instant d'une lecture : un titre du fil, ou une annonce passée dont le chiffre est tombé (ou une annonce de la Fed passée).
function mtNxAT0(A){if(!A)return 0;if(A.kind==='cal'){var e=A.e;return e&&e.ts&&(A.res||A.selonTon)&&e.ts<=Date.now()?e.ts:0}return A.d||0}
// L'écart habituel d'une bougie (en %, robuste : 1,4826 × la médiane des écarts) : le plus grand de celui des trois heures
// d'avant et de celui de la même heure (± 30 min) les jours d'avant — l'ouverture de Wall Street, une heure d'annonces.
function mtNxASigma(B,i){
  var R=MT_NX_A.rx,ec=function(j){var o=B[j][1],c=B[j][4];return o>0&&isFinite(c)?Math.abs((c-o)/o*100):null};
  var med=function(L){L=L.filter(function(x){return x!=null}).sort(function(a,b){return a-b});var n=L.length;return n<R.min?null:1.4826*(n%2?L[(n-1)/2]:(L[n/2-1]+L[n/2])/2)};
  var a=[],h=[],t=B[i][0],j;
  for(j=Math.max(0,i-R.recent);j<i;j++)a.push(ec(j));
  for(j=0;j<i;j++){if(B[j][0]>t-432e5)break;var d=(t-B[j][0])%864e5;if(d<=18e5||d>=864e5-18e5)h.push(ec(j))}
  var s=[med(a),med(h)].filter(function(x){return x!=null});
  return s.length?Math.max.apply(null,s):null;
}
// La série du NQ : demandée seulement quand une lecture en a besoin — pas de série, ou une série qui s'arrête avant la fin du
// quart d'heure du titre —, toutes les deux minutes au plus (la réaction observée la redemande à sa façon) ; marché fermé,
// une série déjà là suffit.
function mtNxACharger(now,t0){
  var R=MT_NX_A.rx,c=MTNX.rx[R.sym],b=c&&c.d&&c.d.b;
  if(typeof mtNxRxCharger!=='function'||typeof mtGet!=='function')return;
  if(c&&(c.enCours||now-c.t<R.recharge))return;
  if(b&&b.length&&b[b.length-1][0]>=t0+R.fen*R.pas)return;
  var M=typeof mtMarche==='function'?mtMarche(now):null;
  if(c&&c.d&&M&&(M.etat==='ferme'||M.etat==='pause'))return;
  mtNxRxCharger(R.sym);
}
/* La lecture du marché : {t0, pct, seuil, sigma, n (bougies lues), complet (le quart d'heure est passé), net, sens} ;
   null trop tôt (3 premières minutes), trop tard (24 h), sans bougie à l'instant du titre (marché fermé) ou sans série. */
function mtNxATranche(A){
  var R=MT_NX_A.rx,t0=mtNxAT0(A),now=Date.now();
  if(!t0||t0>now||now-t0<R.attente||now-t0>R.age)return null;
  mtNxACharger(now,t0);
  var c=MTNX.rx[R.sym];if(!c||!c.d||!Array.isArray(c.d.b)||!c.d.b.length)return null;
  var B=c.d.b,i=-1,j;
  for(j=B.length-1;j>=0;j--)if(B[j][0]<=t0){if(t0<B[j][0]+R.pas)i=j;break}
  if(i<0)return null;
  var fin=B[i][0]+R.fen*R.pas,z=i;
  while(z+1<B.length&&B[z+1][0]===B[z][0]+R.pas&&B[z+1][0]<fin)z++;
  var complet=z<B.length-1||B[B.length-1][0]>=fin||(+c.d.maj||0)>=fin;
  var o0=B[i][1],cl=B[z][4];if(!(o0>0)||!isFinite(cl))return null;
  // Une même série et un même instant donnent la même lecture : gardée avec la série (le fil se redessine toutes les 30 s).
  var M=c.d.aTr||(c.d.aTr={});if(M[t0])return M[t0];
  var s=mtNxASigma(B,i);if(s==null)return null;
  var pct=(cl-o0)/o0*100,seuil=Math.max(R.plancher,R.mult*s*Math.sqrt(R.fen));
  return (M[t0]={t0:t0,pct:pct,seuil:seuil,sigma:s,n:z-i+1,complet:complet,net:Math.abs(pct)>=seuil,sens:pct>0?'favorable':'defavorable',nom:R.nom});
}
// « dans le quart d'heure après 14:32 » (le quart d'heure passé), « depuis 14:32 » (il court encore) ; l'heure ne part jamais
// seule à la ligne (espace insécable).
function mtNxAQuand(X){return (X.complet?'dans le quart d’heure après\u00a0':'depuis\u00a0')+mtHM(X.t0)}
function mtNxAPct(x){return typeof mtPct==='function'?mtPct(x):(x>0?'+':x<0?'−':'')+Math.abs(x).toFixed(2).replace('.',',')+' %'}
function mtNxASeuilTxt(X){return Math.round(X.seuil*100)/100+''}
// La marque du fil : « ▲ Marché », discrète, après la pastille « Sens incertain ».
function mtNxAMarqueHTML(X){
  var V=MT_NX_V[X.sens],t='Le marché l’a lu : '+V.n.toLowerCase();
  return '<span class="mt-nx-a-mk '+V.cls+'" data-tip="'+esc(t+' · '+X.nom+' '+mtNxAPct(X.pct)+' '+mtNxAQuand(X))+'">'+mtNxGlyphe(X.sens)
    +'<span class="mt-sr">'+esc(t)+'</span><span aria-hidden="true">Marché</span></span>';
}
// La ligne en tête de la plaque.
function mtNxATrHTML(A,O){
  var X=O.tr,pc='<em class="'+(X.pct>0?'hausse':X.pct<0?'baisse':'')+'">'+esc(mtNxAPct(X.pct))+'</em>';
  var tip=esc('Le NQ, du début de la bougie de 5 min du titre à '+(X.complet?'la fin du quart d’heure':'son dernier cours')+', comparé à son bruit habituel à cette heure (seuil : ±'
    +mtNxASeuilTxt(X).replace('.',',')+' %) : d’autres nouvelles ont pu compter. Une lecture du marché, pas un conseil d’achat ou de vente.');
  if(!X.net)return X.complet?'<p class="mt-nx-a-tr neu" data-a="egal" data-tip="'+tip+'"><span class="mt-nx-a-g" aria-hidden="true">'+mtNxGlyphe('neutre')+'</span>'
    +'<span><b>Le marché n’a pas tranché</b> · '+esc(X.nom)+' '+pc+' '+esc(mtNxAQuand(X))+', dans son bruit habituel</span></p>':'';
  var V=MT_NX_V[X.sens],inv=!O.inc&&((A.verdict==='favorable'&&X.sens==='defavorable')||(A.verdict==='defavorable'&&X.sens==='favorable'));
  return '<p class="mt-nx-a-tr '+V.cls+(inv?' inv':'')+'" data-a="'+(inv?'inverse':'net')+'" data-tip="'+tip+'"><span class="mt-nx-a-g" aria-hidden="true">'+mtNxGlyphe(X.sens)+'</span>'
    +'<span><b>'+(inv?'Le marché l’a lu à l’inverse':'Le marché l’a lu')+' : '+esc(V.n.toLowerCase())+'</b> · '+esc(X.nom)+' '+pc+' '+esc(mtNxAQuand(X))+'</span></p>';
}

/* ══════════ La plaque d'un titre au sens incertain ══════════ */
// Ce qui s'est passé, sans le ton : le sujet seul (le texte de news.js quand il ne dit que le sujet).
function mtNxASujet(A){
  var L=A.lec||{},X=MT_NX_TX[A.theme]||MT_NX_TX.autre,t=A.t||'',fp=/^(?:the\s+)?fed'?s\s+([A-Z][\w'’-]+)\b/i.exec(t),q=A.qui||(fp?fp[1]:''),fed=L.fedPre||(!A.qui&&!!fp);
  var hors=L.horsUS?' (le titre ne nomme pas les États-Unis).':'.';
  var neutre=function(){var B=Object.assign({},A,{verdict:'neutre',ton:'',themeTon:'',lec:{type:L.type,seule:L.seule,capex:L.capex,chair:L.chair}});
    try{return typeof X.sens==='function'?X.sens(B):X.sens||''}catch(_){return ''}};
  switch(A.theme){
    case 'fed':
      if(L.pression)return (A.qui||'Un responsable politique')+' parle de la Fed et de ses taux : ce n’est pas la Fed qui parle, et c’est elle qui décide.';
      if(L.nomme)return 'Une nomination à la Fed : le marché la lit selon le profil du candidat, plutôt « colombe » ou plutôt « faucon ».';
      if(L.indep||L.indepNon)return 'L’indépendance de la Fed est au cœur de ce titre : le renvoi d’un de ses membres, évoqué, menacé ou écarté.';
      if(L.dec)return 'La Fed '+MT_NX_DEC[L.dec]+' ses taux ; le message qui accompagne la décision compte autant qu’elle.';
      if(L.paris)return 'Le marché revoit ses paris sur la Fed.';
      if(/dot plot|projections/i.test(t))return 'Les projections de la Fed (le « dot plot ») sont au cœur de ce titre.';
      if(MT_NX_QT.test(t))return 'La réduction du bilan de la Fed (le « QT ») est au cœur de ce titre.';
      return L.chair?q+' (président de la Fed) s’exprime sur la suite de sa politique.':q&&fed?q+', de la Fed, s’exprime sur la suite de sa politique.':q?q+' s’exprime sur la politique de la Fed.':'Un titre sur la Fed et la suite de sa politique.';
    case 'inflation':return 'Une nouvelle sur l’inflation et les prix'+hors;
    case 'emploi':return 'Une nouvelle sur le marché du travail'+hors;
    case 'croissance':return 'Une nouvelle sur l’activité ou la consommation'+hors;
    case 'douane':return A.qui&&MT_NX_GOUV.test(A.qui)?A.qui+' parle de droits de douane et de commerce.':'Une nouvelle sur les droits de douane et le commerce'+hors;
    case 'chine':return 'Une nouvelle sur la Chine ou sur ses échanges avec Washington.';
    case 'semis':return 'Une nouvelle sur les semi-conducteurs.';
    case 'petrole':return 'Une nouvelle sur le pétrole.';
    case 'marche':return !L.seule&&MT_NX_VIX.test(t)?'Le VIX, l’indice de la peur, est au cœur de ce titre.':neutre();
    case 'budget':return 'Une nouvelle sur le budget américain : le financement de l’État fédéral, le plafond de la dette ou la note des États-Unis.';
    case 'credit':return 'Une nouvelle sur les banques ou le crédit.';
    case 'ia':return L.capex?neutre():'Une nouvelle sur l’intelligence artificielle.';
  }
  return neutre();
}
// Les deux lectures : [{t, v:'favorable', x}, {t, v:'defavorable', x}], les réactions habituelles de news.js (MT_NX_TX) lues
// sans le ton du titre ; aucune pour un titre sans lien avec le Nasdaq, un titre qui décrit le marché lui-même, une pression
// politique ou des investissements (déjà à double tranchant). « Hors des États-Unis » n'est jamais affirmé (le moteur le
// devine à l'absence d'un mot américain : « Commerce opens Section 232 investigation… » est bien américain) : le titre « ne
// les nomme pas ».
function mtNxALectures(A){
  var L=A.lec||{},X=MT_NX_TX[A.theme],T=MT_NX_A.deux[A.theme];
  if(!X||!T||L.pression||L.capex)return null;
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
// Ce que devient la lecture en mots d'un titre au sens incertain : le sujet seul, les deux lectures à la place de la réaction
// habituelle, aucun mécanisme (il suivait le sens), les nuances qui ne parlent pas d'un sens.
function mtNxADeuxSens(A,O){
  var N=mtNxANature(A),L=A.lec||{},X=MT_NX_TX[A.theme]||MT_NX_TX.autre,lu=O.tr&&O.tr.net;
  O.mc=null;O.forces=null;
  O.nu=(O.nu||[]).filter(function(x){return !/^Le marché réagit à l’inverse de l’habitude|garder les taux inchangés/.test(x)});
  if(N==='chiffre')return O;   // un chiffre sans prévision ni indicateur connu : ses textes ne parlent d'aucun sens
  O.sens=mtNxASujet(A);
  var D=mtNxALectures(A),neu=function(){var f=X.nq&&X.nq.neutre;try{return typeof f==='function'?f(A):f||''}catch(_){return ''}};
  if(D){O.scen=D.map(function(d){return Object.assign({},d,{on:!!lu&&d.v===O.tr.sens})});
    O.nq=(lu?'Le titre seul peut se lire dans les deux sens ; le marché a retenu la lecture marquée.'
      :'Ce titre peut se lire dans les deux sens. D’habitude, le marché tranche dans le quart d’heure qui suit : Minotor le dit en haut de l’explication dès que sa réaction est nette.')
      +(L.horsUS?' Le titre ne nomme pas les États-Unis : une nouvelle d’un autre pays bouge d’habitude peu le Nasdaq.':'')}
  else{O.scen=null;
    O.nq=A.theme==='marche'?'Ce titre décrit le marché lui-même, sans toujours dire pourquoi : les titres juste avant, dans le fil, le disent souvent.'
      :(L.capex||A.theme==='immobilier')&&X.nq.double?(typeof X.nq.double==='function'?X.nq.double(A):X.nq.double)
      :L.pression?neu()
      :'Minotor n’y voit pas de lien direct avec le Nasdaq : d’habitude, peu d’effet, sauf si la suite le relie à la Fed, aux taux ou aux grandes valeurs.'}
  return O;
}
// La carte du verdict d'un titre au sens incertain (à la place de celle de news.js ; l'ampleur habituelle reste).
function mtNxACarteHTML(A,O,carte){
  var amp=(/<div class="mt-nx-va">[\s\S]*?<\/div>/.exec(carte)||[''])[0],N=mtNxANature(A),L=A.lec||{},lu=O.tr&&O.tr.net;
  var sous=lu?'Le titre seul peut se lire dans les deux sens ; le marché, lui, a tranché.'
    :N==='chiffre'?'Sans prévision ou sans indicateur connu, la surprise ne se mesure pas.'
    :A.theme==='autre'?'Minotor n’y voit pas de lien direct avec le Nasdaq.'
    :L.pression?'Ce n’est pas la Fed qui parle : son effet se lit dans la suite.'
    :'Ce titre peut se lire dans les deux sens.';
  var cf=N==='prose'?'Titre en prose : Minotor n’en tranche pas le sens':N==='fed'?'Message de la Fed : Minotor n’en tranche pas le sens':'Lecture incertaine';
  return '<div class="mt-nx-vd inc" id="mt-nx-vd"><span class="mt-nx-vg" aria-hidden="true"><svg viewBox="0 0 12 12">'+MT_NX_A.glyphe+'</svg></span>'
    +'<div class="mt-nx-vt"><em>Pour le Nasdaq</em><b>Sens incertain</b><span>'+esc(sous)+'</span><span class="mt-nx-cf" data-tip="'+esc(MT_NX_A.pourquoi)+'">'+esc(cf)+'</span></div>'+amp+'</div>';
}
// La fin d'un élément (la balise fermante qui équilibre celle de l'indice i) dans du HTML de la plaque.
function mtNxAFin(h,i,tag){
  var re=new RegExp('<(/?)'+tag+'\\b[^>]*>','g'),n=0,m;re.lastIndex=i;
  while((m=re.exec(h))){n+=m[1]?-1:1;if(!n)return m.index+m[0].length}
  return -1;
}

/* ══════════ Les enveloppes (chacune appelle l'ancienne une seule fois) ══════════ */
var mtNxAPil0=mtNxPilHTML,mtNxAMeta0=mtNxMetaHTML,mtNxAContenu0=mtNxContenu,mtNxAHTML0=mtNxHTML,mtNxADire0=mtNxDire,mtNxAMaj0=mtNxMaj;
// La pastille : « Sens incertain » hors des catégories mesurées justes ; sinon celle de news.js.
mtNxPilHTML=function(A,o){
  if(!mtNxAIncertain(A))return mtNxAPil0(A,o);
  o=o||{};
  var h=mtNxAPil0({verdict:'neutre',ampleur:A.ampleur,theme:A.theme},o),g=mtNxAGlyphe();
  var r=h.replace(/^<span class="mt-nx-v neu"/,'<span class="mt-nx-v inc"').replace(/<svg[^>]*>[\s\S]*?<\/svg>/,g).replace(/<span>[^<]*<\/span><\/span>$/,'<span>Sens incertain</span></span>')
    .replace('Pour le Nasdaq : neutre','Pour le Nasdaq : sens incertain, ce titre peut se lire dans les deux sens');
  if(/^<span class="mt-nx-v inc"/.test(r)&&r.indexOf('<span>Sens incertain</span>')>0&&r.indexOf(MT_NX_A.glyphe)>0)return r;
  var T=MT_NX_TH[A.theme];
  return '<span class="mt-nx-v inc"'+(o.sansTip?'':' data-tip="'+esc('Pour le Nasdaq : sens incertain, ce titre peut se lire dans les deux sens'+(T&&A.theme!=='autre'?' · '+T.n:''))+'"')+'>'+g
    +(o.sansSr?'':'<span class="mt-sr">Pour le Nasdaq : </span>')+'<span>Sens incertain</span></span>';
};
// Sous un titre du fil : la marque du marché après la pastille « Sens incertain », une fois sa réaction nette.
mtNxMetaHTML=function(A){
  var h=mtNxAMeta0(A),i=h?h.indexOf('<span class="mt-nx-v inc"'):-1;
  if(i<0||!mtNxAIncertain(A))return h;
  var X=mtNxATranche(A);if(!X||!X.net)return h;
  var j=mtNxAFin(h,i,'span');
  return j>0?h.slice(0,j)+mtNxAMarqueHTML(X)+h.slice(j):h;
};
// Le contenu de la plaque : la lecture du marché, et les deux lectures d'un titre au sens incertain.
mtNxContenu=function(A){
  var O=mtNxAContenu0(A);
  O.tr=mtNxATranche(A);O.inc=mtNxAIncertain(A);
  if(O.inc)mtNxADeuxSens(A,O);
  MTNX.aO=O;
  return O;
};
// La plaque : la ligne du marché en tête du verdict, la carte « Sens incertain ».
mtNxHTML=function(A){
  MTNX.aO=null;
  var h=mtNxAHTML0(A),O=MTNX.aO;
  if(!O)return h;
  var d=h.indexOf('<div class="mt-nx-vd'),f=d>=0?mtNxAFin(h,d,'div'):-1;
  if(d<0||f<0)return h;
  var carte=h.slice(d,f);
  if(O.inc)carte=mtNxACarteHTML(A,O,carte);
  h=h.slice(0,d)+(O.tr?mtNxATrHTML(A,O):'')+carte+h.slice(f);
  if(O.inc&&O.tr&&O.tr.net)h=h.replace('<span class="mt-nx-ici">C’est le cas</span>','<span class="mt-nx-ici">Lu ainsi par le marché</span>');
  return h;
};
// Le lecteur d'écran : « Explication : sens incertain pour le Nasdaq… ».
mtNxDire=function(A){
  var s=mtNxADire0(A);
  if(!mtNxAIncertain(A))return s;
  var X=mtNxATranche(A);
  return 'Explication : sens incertain pour le Nasdaq, ce titre peut se lire dans les deux sens'+(X&&X.net?' ; le marché l’a lu '+MT_NX_V[X.sens].n.toLowerCase():'')+'.';
};
// Quand la série du NQ arrive (ou change), le fil se redessine : ses marques suivent.
mtNxMaj=function(){
  mtNxAMaj0();
  var c=MTNX.rx[MT_NX_A.rx.sym],t=c&&c.d?c.t:0;
  if(t&&t!==MTNX.aVu){MTNX.aVu=t;if(typeof MT==='object'&&MT.ouvert&&typeof mtRendreBloc==='function')mtRendreBloc('fil')}
};
