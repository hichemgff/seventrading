/* ══════════════════════════════════════════════════════════════════
   OBJECTIFS — la semaine et le mois (vue « goals », hôte #obj)
   Au style d'Apple (choix de l'utilisateur, 13 octobre 2026 : « le rond il faut le changer, je veux pas de
   transparent sur les bougies ou barres de progression », « La mieux tenue / Celle qui te résiste… ça fait
   pas Apple ») :
   - le pupitre (.obj-salle) : verre sombre du site, le mot géant de la page (« Semaine 42 », « Octobre »,
     le seul de la page, immobile) ; la période (Semaine / Mois en sélecteur segmenté, ‹ ›, calendrier maison,
     « Cette semaine »), « en cours » en pastille grise, le titre selon l'état, l'anneau d'Activité de la
     période (apAnneau : l'avancement moyen, au ton de la période — vert réussie ou dans le rythme, orange à
     rattraper, rouge manquée, gris à venir —, le chiffre blanc au centre), le temps de la période en
     séances (capsules grises pleines), « Configurer » (la capsule teintée d'or) et « + Objectif » ; à droite
     les 16 dernières semaines (12 mois) en barres pleines aux coins arrondis ; dessous quatre instruments
     (atteints, en bonne voie, en retard, série) avec leurs pistes pleines (apProg) ;
   - une carte par objectif (.obj-carte), le verre sombre du site sans liseré : l'état en pastille (.ap-badge),
     logo de la firme ou symbole de la mesure, portée, l'anneau de l'objectif, la valeur, la courbe du cumul
     jour par jour (trait plein, rythme et cible en filets gris, viseur et bulle), trois instruments, le
     détail par prop firm en pistes pleines, la saisie séance par séance ;
   - deux plaques (.obj-pl) qui paraissent au défilement : l'historique en cases grises (la couleur dans le
     chiffre et la piste pleine), la mesure par mesure (pistes pleines ; « La mieux tenue » et « Celle qui te
     résiste » en cartes neutres, le chiffre seul en couleur).
   Couleurs : le vert seulement pour ce qui est atteint ou en avance, l'orange pour le retard et le partiel,
   le rouge pour le manqué, le gris d'Apple pour le reste ; l'or n'a que l'action principale. Plus de crans,
   de lueur, de mot géant ni de matière certificat dans les cartes. Rien ne bouge en mouvement réduit.
   « Configurer » / « + Objectif » (objCfgOuvrir) : la fenêtre de verre du centre d'ajout (classes
   cpa-*) — bibliothèque, réglages, mes objectifs, et à droite l'aperçu avec la valeur de la période.
   Les données restent celles d'autrefois : data.goals = [{id, period, periodKey, label, source, firm,
   size, dir, target, current, log}] ; les mesures viennent de goalValue / goalSeries / goalPace.
   Les comptes démo (outils/demo/, dm-obj.js) : le sélecteur « Réel · Démo » du pupitre (objMonde) ; un objectif de la vue
   « Démo » porte demo:true et ne mesure que les comptes démo ; chaque vue ne montre que ses objectifs.
   ══════════════════════════════════════════════════════════════════ */
var OBJ={per:null,vu:null,cfg:null,uid:0,vus:{}};
var OBJ_ICO={
  drapeau:'<path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/>',
  coffre:'<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="12" cy="12" r="3"/><path d="M12 9v-.5M12 15.5V15M7 19v1.5M17 19v1.5"/>',
  courbe:'<path d="M4 17l5-5 4 3 7-8"/><path d="M15 7h5v5"/>',
  recu:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
  panier:'<path d="M5 8h14l-1.5 11h-11z"/><path d="M9 8V6a3 3 0 016 0v2"/>',
  medaille:'<circle cx="12" cy="14.5" r="5.5"/><path d="M8.5 9.8L6 3h4l2 4 2-4h4l-2.5 6.8"/><path d="M12 12.5v4"/>',
  flamme:'<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 01-10 0c0-2.2 1-3.7 2.3-4.8.2 1.6 1 2.6 2 3 .1-3.2-.3-5.6.7-8.2z"/>',
  carte:'<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3 10h18M7 15h4"/>',
  pile:'<path d="M4 8l8-4 8 4-8 4-8-4z"/><path d="M4 12l8 4 8-4M4 16l8 4 8-4"/>',
  bouclier:'<path d="M12 3l8 3v6c0 4.6-3.4 8.3-8 9-4.6-.7-8-4.4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  plume:'<path d="M20 4c-6 0-11 4.5-12 11l-3 5"/><path d="M8 15c4 0 8-2 10-7"/>',
  crayon:'<path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3"/>',
  reglage:'<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2.2"/><circle cx="10" cy="17" r="2.2"/>',
  plus:'<path d="M12 5v14M5 12h14"/>', moins:'<path d="M5 12h14"/>',
  ok:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  x:'<path d="M7 7l10 10M17 7L7 17"/>',
  livre:'<path d="M4 5.5A2.5 2.5 0 016.5 3H20v15H6.5A2.5 2.5 0 004 20.5v-15z"/><path d="M4 20.5A2.5 2.5 0 016.5 18H20v3H6.5"/>',
  cible:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8"/>',
  horloge:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  etoile:'<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',
  calendrier:'<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  reprendre:'<path d="M4 12a8 8 0 0113.7-5.6L20 9"/><path d="M20 4v5h-5"/><path d="M20 12a8 8 0 01-13.7 5.6L4 15"/><path d="M4 20v-5h5"/>',
  lune:'<path d="M19 14.5A7.5 7.5 0 019.5 5a7.5 7.5 0 109.5 9.5z"/>',
  grille:'<rect x="4" y="4" width="7" height="7" rx="1.8"/><rect x="13" y="4" width="7" height="7" rx="1.8"/><rect x="4" y="13" width="7" height="7" rx="1.8"/><rect x="13" y="13" width="7" height="7" rx="1.8"/>',
  rythme:'<path d="M3 12h4l2.5-6 4 12 2.5-6H21"/>',
  barres:'<path d="M5 20V12M10 20V6M15 20v-9M20 20V4"/>',
  gauche:'<path d="M15 6l-6 6 6 6"/>', droite:'<path d="M9 6l6 6-6 6"/>'
};
function objIco(k){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+(OBJ_ICO[k]||'')+'</svg>'}
var OBJ_SRC_ICO={payout:'coffre',net:'courbe',expense:'recu',bought:'panier',passed:'medaille',blown:'flamme',funded:'carte',active:'pile',discipline:'bouclier',noted:'plume',manual:'crayon'};
// D'où vient le chiffre d'une carte (le pied de la carte).
var OBJ_SRC_LU={payout:'Lu dans ta comptabilité',net:'Lu dans ta comptabilité',expense:'Lu dans ta comptabilité',bought:'Lu dans ta comptabilité',
  passed:'Lu sur tes comptes',blown:'Lu sur tes comptes',funded:'Compté sur tes comptes',active:'Compté sur tes comptes',
  discipline:'Lu dans ta Discipline',noted:'Lu dans ta Discipline',manual:'Saisi à la main, séance par séance'};
/* La bibliothèque : [source, sens, titre, ce que ça compte]. Rangée par catégories. */
var OBJ_BIBLIO=[
  ['Argent','coffre',[
    ['payout','up','Payouts encaissés','Ce que tes prop firms t’ont versé sur la période.'],
    ['net','up','Net réel','Payouts moins dépenses : ce qui te reste vraiment.'],
    ['expense','down','Dépenses maximum','Un budget d’achats, de resets et d’activations à ne pas dépasser.'],
    ['bought','down','Comptes achetés maximum','Pas plus de comptes achetés que prévu.']]],
  ['Comptes','carte',[
    ['passed','up','Challenges validés','Les évaluations passées sur la période.'],
    ['funded','up','Financés ouverts','Tes comptes financés actifs, comptés à l’instant.'],
    ['blown','down','Comptes cramés maximum','Pas plus de comptes perdus que la limite.'],
    ['active','up','Comptes en cours','Tes comptes actifs, comptés à l’instant.']]],
  ['Discipline','bouclier',[
    ['discipline','up','Journées 100 % respectées','Les bilans du soir où toutes les cases sont cochées.'],
    ['noted','up','Journées notées','Un bilan du soir tenu, chaque jour tradé.']]],
  ['Libre','plume',[
    ['manual','up','Ton propre objectif','Tu le nommes, tu fixes la cible et tu saisis ta progression jour par jour.']]]
];
var OBJ_MOIS=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];

/* ── Petits outils ── */
function objPer(){return OBJ.per==='month'?'month':'week'}
function objPlur(n,s,p){return n+' '+(Math.abs(n)>1?(p||s+'s'):s)}
function objM(v){
  v=Number(v)||0;var a=Math.abs(v), c=a<1000&&Math.round(a*100)%100!==0;
  return (v<0?'−':'')+'$'+a.toLocaleString('en-US',{minimumFractionDigits:c?2:0,maximumFractionDigits:c?2:0});
}
function objF(src,v){return src.unit==='$'?objM(v):(Math.round((Number(v)||0)*100)/100).toLocaleString('fr-FR')}
// Un montant de rythme ou de moyenne : à l'unité au-delà de 20 $ (« $197 par séance », pas « $196.88 »).
function objFr(src,v){return objF(src,src.unit==='$'&&Math.abs(v)>=20?Math.round(v):Math.round(v*100)/100)}
function objCleAuj(per){return per==='week'?mondayOf(parisNow()):todayISO().slice(0,7)}
function objDecale(per,k,n){
  if(per==='week'){var d=new Date(k+'T00:00:00');d.setDate(d.getDate()+7*n);return isoDay(d)}
  var y=+k.slice(0,4), m=+k.slice(5,7)-1+n;
  y+=Math.floor(m/12);m=((m%12)+12)%12;
  return y+'-'+String(m+1).padStart(2,'0');
}
function objJour(iso,o){return new Date(iso+'T00:00:00').toLocaleDateString('fr-FR',o||{day:'numeric',month:'short'})}
// « la semaine du 5 au 9 oct. » / « octobre 2026 »
function objLib(per,k,court){
  if(per==='month'){var l=monthLabel(k);return court?l:l.charAt(0).toLowerCase()+l.slice(1)}
  var d=new Date(k+'T00:00:00'), e=new Date(d);e.setDate(e.getDate()+4);
  var md=d.getMonth()===e.getMonth();
  return (court?'Semaine du ':'la semaine du ')+d.getDate()+(md?'':' '+OBJ_MOIS[d.getMonth()])+' au '+e.getDate()+' '+OBJ_MOIS[e.getMonth()]+(court?' '+e.getFullYear():'');
}
// « Semaine du » à part : au téléphone, la période se lit « 12 au 16 oct. » (le texte reste entier pour les lecteurs d'écran).
function objLibPre(t){var m=/^(Semaine du )/.exec(t);return m?'<span class="pre">'+esc(m[1])+'</span>'+esc(t.slice(m[1].length)):esc(t)}
function objNomPer(per,k){
  var a=objCleAuj(per);
  if(k===a)return per==='week'?'cette semaine':'ce mois-ci';
  if(k===objDecale(per,a,-1))return per==='week'?'la semaine dernière':'le mois dernier';
  if(k===objDecale(per,a,1))return per==='week'?'la semaine prochaine':'le mois prochain';
  return objLib(per,k);
}
// L'étiquette courte d'une période : « S42 » ou « oct. ».
function objEtiq(per,c){return per==='week'?'S'+isoWeekNo(c):OBJ_MOIS[+c.slice(5,7)-1]}
// Le mot géant du pupitre : « Semaine 42 » ou « Octobre ».
function objMot(per,k){return per==='week'?'Semaine '+isoWeekNo(k):monthLabel(k).split(' ')[0]}
function objFirmeCle(key){return key&&typeof firmGroupOf==='function'?(firmGroupOf(key)||key):(key||'')}
function objFirmeNom(key){var k=objFirmeCle(key), f=(typeof goalFirms==='function'?goalFirms():[]).find(function(x){return x.key===k});return (f&&f.name)||(typeof jdFirmeTexte==='function'&&key?jdFirmeTexte(key):'')||key||''}
function objDonnees(){return ensureRiskShape(ensureAccountingShape(getUserData()||{}))}
/* Le monde affiché (outils/demo/) : le réel, ou les comptes démo — le sélecteur « Réel · Démo » du pupitre, qui ne se montre
   qu'à un membre qui a un compte démo (sinon, toujours le réel : la page est celle d'avant). Un objectif créé en vue « Démo »
   porte demo:true et ne mesure que les comptes démo (goalSeries, goalValue) ; chaque vue ne montre que ses objectifs. */
function objMonde(){return typeof jdMondeVue==='function'?jdMondeVue('obj'):'reel'}
function objDuMonde(g){return (objMonde()==='demo')===!!(g&&g.demo)}
function objCompteDuMonde(a){return typeof jdMondeOk!=='function'||jdMondeOk(a,objMonde())}
// Une mesure sans objectif (une moyenne, la valeur d'une mesure de la bibliothèque) : dans le monde affiché.
function objSonde(per,k,source,dir){var g={period:per,periodKey:k,source:source,firm:'',size:0,dir:dir||'up',target:0,log:{}};if(objMonde()==='demo')g.demo=true;return g}
function objDe(per,k,L){return (L||objDonnees().goals||[]).filter(function(g){return g.period===per&&g.periodKey===k&&objDuMonde(g)})}
function objToast(t){if(typeof dscToast==='function')dscToast(t)}
function objCalme(){return document.documentElement.classList.contains('v2-calme')||!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}
/* L'anneau d'Activité d'Apple (apAnneau, outils/apple/apple-ui.js) : un trait épais aux bouts ronds, départ à midi, piste
   opaque, couleur pleine. Le ton suit l'état (objTonAn) : 'pos' atteint, en avance ou dans le rythme ; 'ora' en retard ou
   partiel ; 'neg' manqué ou plafond dépassé ; 'neu' à venir ou sans cible. Plus de crans, de graduations, de bouton au bout
   de l'arc, de repère du rythme ni d'anneau intérieur de dépassement : le rythme se dit en mots et sur la piste du temps,
   le dépassement dans la pastille d'état (« Atteint · +23 % »). Il se trace à l'arrivée sur la page et au changement de
   période (OBJ._an, posé par objRendre), pas à chaque enregistrement. */
function objTonAn(c){return c==='ok'||c==='voie'?'pos':c==='retard'?'ora':c==='mal'?'neg':'neu'}
function objAn(p,o){
  o=o||{};
  var anim=o.anim!=null?o.anim:OBJ._an!=null?OBJ._an:undefined;
  if(typeof apAnneau==='function')return apAnneau(p,{t:o.t,ep:o.ep,w:o.w,c:o.c,cls:o.cls,tip:o.tip,lib:o.lib,anim:anim});
  var v=Math.max(0,Math.min(1,+p||0)), ep=o.ep||12, r=50-ep/2;
  return '<span class="ap-an ap-fixe'+(o.cls?' '+o.cls:'')+'"'+(o.w?' style="--ap-an-w:'+o.w+'px"':'')+'><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="ap-an-p" cx="50" cy="50" r="'+r+'" stroke-width="'+ep+'"/>'
    +(v>0?'<circle class="ap-an-v ap-t-'+(o.t||'neu')+'" cx="50" cy="50" r="'+r+'" stroke-width="'+ep+'" pathLength="100" stroke-dasharray="'+(v*100).toFixed(2)+' 100"/>':'')+'</svg>'
    +(o.c?'<span class="ap-an-c">'+o.c+'</span>':'')+'</span>';
}
// La piste de progression d'Apple (apProg) : une capsule opaque, la part faite en couleur pleine.
function objPg(p,t,cls,h){
  if(typeof apProg==='function')return apProg(p,{t:t,cls:cls,h:h});
  var v=Math.max(0,Math.min(1,+p||0));return '<span class="ap-pg ap-t-'+(t||'neu')+' '+(cls||'')+'" style="--p:'+(v*100).toFixed(2)+'%'+(h?';--ap-pg-h:'+h+'px':'')+'">'+(v>0?'<i></i>':'')+'</span>';
}
// L'état d'une carte en pastille d'Apple : le texte au ton de l'état (vert, orange, rouge), gris sinon.
function objBadge(lib,c,cls){
  var t=objTonAn(c);
  return '<span class="ap-badge'+(t!=='neu'?' ap-t-'+t:'')+(cls?' '+cls:'')+'">'+esc(lib)+'</span>';
}

/* ── Où en est un objectif ──
   st : atteint · avance (dans ou devant le rythme) · retard · manque (période close) ·
        tenu (plafond tenu, période close) · depasse (plafond dépassé) · avenir · acible (sans cible).
   prog (0 → 1) nourrit l'anneau de la période : un plafond tenu compte la part de la période déjà
   passée sans le franchir. */
function objEtat(g){
  var src=goalSrc(g.source), tgt=Math.max(0,Number(g.target)||0), val=goalValue(g);
  var R=periodRange(g.period,g.periodKey), auj=todayISO();
  var jours=periodDays(g.period,g.periodKey), tot=jours.length||1;
  var avant=jours.filter(function(d){return d<auj}).length, reste=jours.filter(function(d){return d>=auj}).length;
  var passe=auj>R.to, futur=auj<R.from, bas=g.dir==='down', st, prog=0, att=0;
  if(!(tgt>0))st='acible';
  else if(!bas){
    prog=Math.min(1,Math.max(0,val/tgt));
    if(val>=tgt){st='atteint';prog=1}
    else if(passe)st='manque';
    else if(futur)st='avenir';
    else{att=tgt*avant/tot;st=val>=att-1e-9?'avance':'retard'}
  }else{
    if(val>tgt)st='depasse';
    else if(passe){st='tenu';prog=1}
    else if(futur)st='avenir';
    else{att=tgt*(avant+1)/tot;st=val<=att+1e-9?'avance':'retard';prog=avant/tot}
  }
  return {g:g,src:src,val:val,tgt:tgt,st:st,prog:prog,pct:tgt>0?val/tgt*100:0,att:att,
    passe:passe,futur:futur,bas:bas,tot:jours.length,avant:avant,reste:reste,R:R,jours:jours,
    ok:st==='atteint'||st==='tenu',mal:st==='manque'||st==='depasse'};
}
var OBJ_ST={atteint:'Atteint',avance:'',retard:'En retard sur le rythme',manque:'Manqué',tenu:'Plafond tenu',depasse:'Plafond dépassé',avenir:'À venir',acible:'Cible à fixer'};
function objStLib(E){
  if(E.st==='avance')return E.bas?'Dans les clous':(E.val>E.att+1e-9?'En avance sur le rythme':'Dans le rythme');
  if(E.st==='retard'&&E.bas)return 'Au-dessus du rythme';
  if(E.st==='atteint'&&E.val>E.tgt&&E.tgt>0)return 'Atteint · +'+Math.round((E.val/E.tgt-1)*100)+' %';
  return OBJ_ST[E.st]||'';
}
function objStCls(E){return E.ok?'ok':E.mal?'mal':E.st==='retard'?'retard':E.st==='avance'?'voie':'neutre'}
// La période entière : réussie, partielle, manquée, en cours, à venir, ou sans objectif.
function objBilan(per,k,L){
  var l=objDe(per,k,L), E=l.map(objEtat), n=E.length, R=periodRange(per,k), auj=todayISO();
  var b={n:n,E:E,ok:0,voie:0,retard:0,mal:0,prog:0};
  E.forEach(function(e){if(e.ok)b.ok++;else if(e.mal)b.mal++;else if(e.st==='retard')b.retard++;else if(e.st==='avance')b.voie++;b.prog+=e.prog});
  b.prog=n?b.prog/n:0;
  b.passe=auj>R.to;b.futur=auj<R.from;
  b.etat=!n?'vide':b.ok===n?'reussi':b.passe?(b.ok?'partiel':'manque'):b.futur?'avenir':'encours';
  return b;
}
// Le ton d'une période (pupitre, code-barres) : réussie ou dans le rythme en vert, à rattraper ou partielle
// en orange, manquée en rouge, vide ou à venir en neutre.
function objTonPer(b){
  if(!b.n||b.etat==='avenir')return 'neutre';
  if(b.etat==='reussi')return 'ok';
  if(b.etat==='manque')return 'mal';
  if(b.etat==='partiel')return 'retard';
  return b.retard||b.mal?'retard':'voie';
}
// Les périodes réussies d'affilée : une période sans objectif ne casse pas la série, celle en cours ne compte que gagnée.
function objSerie(per,L){
  var k=objCleAuj(per), n=0, b=objBilan(per,k,L);
  if(b.etat==='reussi')n++;
  for(var i=1;i<=80;i++){
    k=objDecale(per,k,-1);b=objBilan(per,k,L);
    if(!b.n)continue;
    if(b.etat==='reussi')n++;else break;
  }
  return n;
}
// Les 16 dernières semaines (12 derniers mois) ; la suivante n'apparaît que si elle est préparée,
// à la place de la plus ancienne.
function objHistoire(per,L){
  var auj=objCleAuj(per), N=per==='week'?16:12, suiv=objBilan(per,objDecale(per,auj,1),L).n?1:0, H=[];
  for(var i=N-1-suiv;i>=-suiv;i--){var c=objDecale(per,auj,-i);H.push({k:c,b:objBilan(per,c,L)})}
  return H;
}
function objTipPer(per,c,b){
  var sem=per==='week', e=b.etat;
  var mot=e==='reussi'?(sem?'gagnée':'gagné'):e==='partiel'?(sem?'partielle':'partiel'):e==='manque'?(sem?'manquée':'manqué'):e==='encours'?'en cours':e==='avenir'?'à venir':'';
  return (sem?objLib(per,c,true):monthLabel(c))+' · '+(b.n?b.ok+' / '+b.n+' atteint'+(b.ok>1?'s':'')+(mot?' · '+mot:''):'aucun objectif');
}
// La moyenne d'une mesure sur les six dernières périodes closes (toutes firmes, toutes tailles).
function objMoyenne(source,per){
  var k=objCleAuj(per), s=0, act=0;
  for(var i=1;i<=6;i++){
    var v=goalValue(objSonde(per,objDecale(per,k,-i),source,'up'));
    s+=v;if(v)act++;
  }
  return {moy:s/6,act:act};
}
function objArrondi(v,dollars){
  v=Math.abs(v);
  if(!dollars)return Math.max(1,Math.round(v));
  var p=v<200?10:v<1000?50:v<5000?100:500;
  return Math.max(p,Math.round(v/p)*p);
}
function objPas(src,t){return src.unit!=='$'?1:t<500?25:t<2000?50:t<10000?100:500}
// La cible proposée d'après l'historique, et la phrase qui la justifie.
function objPropose(source,per,dir){
  var src=goalSrc(source), sem=per==='week', d=objDonnees(), A=Object.values(d.accounts||{}).filter(objCompteDuMonde);
  var actifs=A.filter(function(a){return (a.state||'active')==='active'});
  var M=src.kind==='flow'?objMoyenne(source,per):{moy:0,act:0}, m=M.moy, p=sem?'par semaine':'par mois';
  var t, pq;
  if(source==='payout'){t=m>0?objArrondi(m*1.15,true):(sem?500:1500);pq=m>0?'Ta moyenne : '+objM(Math.round(m))+' '+p+' sur les 6 dernières.':'Un premier palier pour tes financés.'}
  else if(source==='net'){t=m>0?objArrondi(m*1.1,true):(sem?250:1000);pq=m>0?'Ton net moyen : '+objM(Math.round(m))+' '+p+'.':m<0?'Ton net moyen est de '+objM(Math.round(m))+' '+p+' : repasse au-dessus.':'Garde plus que ce que tu dépenses.'}
  else if(source==='expense'){t=m>0?objArrondi(m*0.85,true):(sem?150:500);pq=m>0?'Tu dépenses '+objM(Math.round(m))+' '+p+' en moyenne : vise un peu moins.':'Un budget clair avant d’acheter.'}
  else if(source==='bought'){t=m>0?Math.max(1,Math.round(m*0.8)):(sem?2:6);pq=m>0?'Tu achètes '+(Math.round(m*10)/10).toLocaleString('fr-FR')+' compte(s) '+p+' en moyenne.':'Achète moins, trade mieux.'}
  else if(source==='passed'){t=Math.max(1,Math.ceil(m*1.2));pq=m>0?'Tu valides '+(Math.round(m*10)/10).toLocaleString('fr-FR')+' challenge(s) '+p+' en moyenne.':actifs.length?'Tu as '+objPlur(actifs.filter(function(a){return (a.phase||'challenge')==='challenge'}).length,'challenge')+' en cours.':'Un challenge validé, c’est un financé de plus.'}
  else if(source==='blown'){t=Math.max(1,Math.round(m*0.7));pq=m>0?'Tu crames '+(Math.round(m*10)/10).toLocaleString('fr-FR')+' compte(s) '+p+' en moyenne.':'Protège ce que tu as déjà.'}
  else if(source==='funded'||source==='active'){var n=actifs.filter(function(a){return source==='active'||(a.phase||'')==='funded'}).length;t=n+1;pq='Tu en as '+n+' en ce moment.'}
  else if(source==='discipline'){t=sem?4:15;pq=(riskData().regles||[]).length?'Tes règles de Discipline, tenues jusqu’au bout.':'Pose d’abord tes règles dans Discipline.'}
  else if(source==='noted'){t=sem?5:20;pq='Ton bilan du soir, chaque jour tradé.'}
  else{t=10;pq='Tu saisis ta progression jour par jour.'}
  return {t:t,pq:pq,moy:m,act:M.act};
}
// Trois objectifs suggérés pour une période vide, d'après ce que le membre fait vraiment.
function objSuggestions(per){
  var d=objDonnees(), A=Object.values(d.accounts||{}), act=A.filter(function(a){return (a.state||'active')==='active'});
  var fin=act.some(function(a){return (a.phase||'')==='funded'})||(d.accounting.payouts||[]).length>0;
  var ch=act.some(function(a){return (a.phase||'challenge')==='challenge'});
  var dep=(d.accounting.expenses||[]).length>0, reg=(riskData().regles||[]).length>0;
  var l=[];
  if(fin)l.push(['payout','up']);
  if(dep)l.push(['expense','down']);
  if(ch)l.push(['passed','up']);
  if(reg)l.push(['discipline','up']);
  [['payout','up'],['passed','up'],['noted','up'],['net','up']].forEach(function(x){if(!l.some(function(y){return y[0]===x[0]}))l.push(x)});
  return l.slice(0,3).map(function(x){
    var b=objBiblioDe(x[0],x[1]), P=objPropose(x[0],per,x[1]);
    return {source:x[0],dir:x[1],label:b?b[2]:goalSrc(x[0]).name,target:P.t,pq:P.pq};
  });
}
function objBiblioDe(source,dir){
  var r=null;OBJ_BIBLIO.forEach(function(c){c[2].forEach(function(x){if(x[0]===source&&(!dir||x[1]===dir)&&!r)r=x})});
  return r;
}
function objNouveau(per,k,source,dir,label,target){
  var g={id:uid(),period:per,periodKey:k,label:label||goalSrc(source).name,source:source,firm:'',size:0,dir:dir||goalSrc(source).dir,
    target:Number(target)||0,current:0,log:{}};
  if(objMonde()==='demo')g.demo=true;   // un objectif de la vue « Démo » : il ne mesure que les comptes démo
  return g;
}
// Les objectifs de la période d'avant qui ne sont pas encore dans celle-ci (même mesure, portée, sens).
function objSig(g){return [g.source,objFirmeCle(g.firm),Number(g.size)||0,g.dir||'up',g.source==='manual'?String(g.label||'').trim().toLowerCase():''].join('|')}
function objAReprendre(per,k,L){
  var ici=objDe(per,k,L).map(objSig);
  return objDe(per,objDecale(per,k,-1),L).filter(function(g){return ici.indexOf(objSig(g))<0});
}

/* ── La page ── */
// haut : true, venu d'une case de l'historique (en bas de page) : on remonte au pupitre ; ou l'id d'un objectif (venu
// d'une carte de l'accueil) : sa carte vient au milieu de l'écran et s'allume (objViser).
function objAller(per,k,haut){
  OBJ.per=per;OBJ.vise=typeof haut==='string'?haut:null;
  if(per==='week')selWeek=(k===mondayOf(parisNow()))?null:k;else selMonth=(k===todayISO().slice(0,7))?null:k;
  if(typeof currentView!=='undefined'&&currentView==='goals'){renderGoals();if(haut===true)objVersHaut()}else switchView('goals');
}
function objVersHaut(){
  var s=document.querySelector('#obj .obj-salle');if(!s)return;
  var t=s.getBoundingClientRect().top;
  if(t<70)window.scrollTo({top:Math.max(0,window.scrollY+t-118),behavior:objCalme()?'auto':'smooth'});
}
function objViser(h){
  var id=OBJ.vise;OBJ.vise=null;if(!id)return;
  var c=[].filter.call(h.querySelectorAll('.obj-carte[data-goal]'),function(e){return e.dataset.goal===id})[0];
  if(!c)return;
  var calme=document.documentElement.classList.contains('v2-calme')||!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
  setTimeout(function(){
    if(!c.isConnected)return;
    c.scrollIntoView({block:'center',behavior:calme?'auto':'smooth'});
    c.classList.remove('vise');void c.offsetWidth;c.classList.add('vise');
    clearTimeout(c._vise);c._vise=setTimeout(function(){c.classList.remove('vise')},3200);
  },calme?0:140);
}
function objMode(per){OBJ.per=per;renderGoals()}
function objDecaler(n){var per=objPer();objAller(per,objDecale(per,periodKey(per),n))}
// Semaine / Mois : un groupe de choix maison ; les flèches, Début et Fin passent à l'autre.
function objRailTouche(e){
  var k=e.key;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].indexOf(k)<0)return;
  e.preventDefault();
  var per=objPer(), nv=k==='Home'?'week':k==='End'?'month':(per==='week'?'month':'week');
  if(nv!==per)objMode(nv);
  var b=document.querySelector('#obj .obj-rail [data-per="'+nv+'"]');if(b)try{b.focus({preventScroll:true})}catch(_){}
}
function objRendre(){
  var h=document.getElementById('obj'); if(!h)return;
  var d=objDonnees(), per=objPer(), k=periodKey(per), auj=objCleAuj(per), R=periodRange(per,k);
  var b=objBilan(per,k,d.goals), E=b.E, sem=per==='week';
  var serie=objSerie(per,d.goals), H=objHistoire(per,d.goals);
  // L'arrivée se joue en entrant sur la page et en changeant de période ; pas à chaque enregistrement.
  var cle=per+k, prec=OBJ.vu, entree=!!window.objEntree||!h.firstChild, dir=0;
  window.objEntree=0;
  if(prec&&prec!==cle&&prec.indexOf(per)===0)dir=k>prec.slice(per.length)?1:-1;
  var anim=entree||prec!==cle;OBJ.vu=cle;
  if(entree)OBJ.vus={};
  // Les anneaux et les pistes se tracent à l'arrivée et au changement de période, pas à chaque enregistrement.
  OBJ._an=anim&&!objCalme();
  // Le focus clavier revient sur son bouton après le nouveau dessin.
  var ae=document.activeElement, foc=ae&&h.contains(ae)&&ae.getAttribute('data-focus');
  var reprise=objAReprendre(per,k,d.goals);
  var corps;
  if(b.n){
    var nb={ok:b.ok,voie:b.voie,retard:b.retard,mal:b.mal};
    var puces=[nb.ok?'<em class="ap-badge ap-t-pos t-ok">'+objPlur(nb.ok,'atteint')+'</em>':'',nb.voie?'<em class="ap-badge t-voie">'+nb.voie+' en bonne voie</em>':'',
      nb.retard?'<em class="ap-badge ap-t-ora t-retard">'+nb.retard+' en retard</em>':'',nb.mal?'<em class="ap-badge ap-t-neg t-mal">'+nb.mal+' '+(b.passe?(nb.mal>1?'manqués':'manqué'):(nb.mal>1?'perdus':'perdu'))+'</em>':''].join('');
    corps='<div class="obj-sec-h"><h2>'+(b.passe?'Tes objectifs de '+esc(objLib(per,k)):b.futur?'Ce qui t’attend '+esc(objNomPer(per,k)):'Tes objectifs '+esc(sem?'de la semaine':'du mois'))+'<em>'+b.n+'</em></h2><span class="obj-sec-e">'+puces+'</span></div>'
      +'<section class="obj-grille" aria-label="Tes objectifs">'+E.map(function(e,i){return objCarteHTML(e,i)}).join('')
      +(b.passe?'':'<button type="button" class="obj-plus" onclick="objCfgOuvrir({ong:\'biblio\'})" style="--i:'+E.length+'">'
        +'<span class="obj-plus-c" aria-hidden="true">'+objIco('plus')+'</span><b>Ajouter un objectif</b><small>Depuis la bibliothèque, en deux clics</small></button>')
    +'</section>';
  }else corps=objVideHTML(per,k,b,reprise);
  try{h.innerHTML=objSalleHTML(per,k,b,E,serie,H,reprise)+corps+objBasHTML(per,k,d.goals,H)}finally{OBJ._an=null}
  if(foc){var n=h.querySelector('[data-focus="'+foc+'"]');if(n)try{n.focus({preventScroll:true})}catch(_){}}
  objLier(h);
  objAnimer(h,anim,dir);
  objRv(h);
  if(OBJ.vise)objViser(h);
}
/* Le pupitre : la période, le titre, le cadran, le temps, les actions ; le code-barres ; les instruments. */
function objSalleHTML(per,k,b,E,serie,H,reprise){
  var sem=per==='week', auj=objCleAuj(per), maint=k===auj, R=periodRange(per,k), ton=objTonPer(b);
  var titre, sous;
  if(!b.n)titre=b.passe?'Aucun objectif '+(sem?'cette semaine-là':'ce mois-là'):b.futur?'Prépare '+objNomPer(per,k):'Fixe le cap de '+(sem?'ta semaine':'ton mois');
  else if(b.etat==='reussi')titre=sem?'Semaine gagnée. Tous tes objectifs sont atteints.':'Mois gagné. Tous tes objectifs sont atteints.';
  else if(b.futur)titre='Ce qui t’attend '+objNomPer(per,k);
  else if(b.passe)titre=b.ok?'Le bilan de '+objLib(per,k):(sem?'Semaine manquée. On repart.':'Mois manqué. On repart.');
  else if(!b.retard&&!b.mal)titre='Tu tiens le cap. Continue.';
  else titre=sem?'Ta semaine se joue maintenant.':'Ton mois se joue maintenant.';
  if(b.n){
    var det=[b.ok?objPlur(b.ok,'atteint'):'',b.voie?b.voie+' dans le rythme':'',b.retard?b.retard+' à rattraper':'',b.mal?b.mal+' '+(b.passe?'manqué'+(b.mal>1?'s':''):'perdu'+(b.mal>1?'s':'')):''].filter(Boolean);
    sous=objPlur(b.n,'objectif')+(b.futur?' · commence le '+objJour(R.from,{weekday:'long',day:'numeric',month:'long'}):det.length?' · '+det.join(', '):'');
  }else sous=b.passe?'Rien n’était fixé pour '+objLib(per,k)+'.':'Un objectif clair par '+(sem?'semaine':'mois')+', mesuré tout seul depuis tes comptes, tes registres et ta Discipline.';
  var pct=Math.round(b.prog*100), cls=' t-'+ton+(b.n?'':' vide');
  // L'état de la période, en pastille d'Apple au ton de l'état (sans icône ni point).
  var etiq=!b.n?'':b.etat==='reussi'?'<em class="obj-v ok ap-badge ap-t-pos">'+(sem?'Semaine gagnée':'Mois gagné')+'</em>'
    :b.passe?'<em class="obj-v '+(b.ok?'partiel ap-badge ap-t-ora':'mal ap-badge ap-t-neg')+'">'+(b.ok?'Partiel':'Manqué')+'</em>'
    :b.futur?'<em class="obj-v neutre ap-badge">À venir</em>'
    :'<em class="obj-v '+(b.retard||b.mal?'retard ap-badge ap-t-ora':'voie ap-badge ap-t-pos')+'">'+(b.retard||b.mal?'À rattraper':'En bonne voie')+'</em>';
  var jours=periodDays(per,k), aujJ=todayISO(), avant=jours.filter(function(x){return x<aujJ}).length;
  var rythme=b.n&&!b.passe&&!b.futur&&jours.length?avant/jours.length:null;
  var centre='<span class="obj-an-c"><b><span'+(b.n&&pct>=2?' data-objv="'+pct+'" data-objf="p"':'')+'>'+(b.n?pct:'—')+'</span>'+(b.n?'<i>%</i>':'')+'</b>'
      +'<span>'+(b.n?b.ok+' / '+b.n+' atteint'+(b.ok>1?'s':''):'aucun objectif')+'</span>'+etiq+'</span>';
  var cad='<div class="obj-cad'+cls+'" data-tip="'+esc(b.n?'L’avancement moyen de tes '+b.n+' objectifs'+(rythme!=null?' · '+Math.round(rythme*100)+' % de la période est passée':''):'Aucun objectif sur cette période')+'">'
    +objAn(b.n?b.prog:0,{t:b.n?objTonAn(ton):'neu',ep:9,cls:'obj-cad-an',c:centre})+'</div>';
  var picker=sem?'<input type="date" id="gl-week-pick" value="'+k+'" onchange="pickPeriod(\'week\',this.value);OBJ.per=\'week\'" aria-label="Aller à la semaine de cette date"/>'
    :'<input type="month" id="gl-month-pick" value="'+k+'" onchange="pickPeriod(\'month\',this.value);OBJ.per=\'month\'" aria-label="Aller à ce mois"/>';
  var lib=objLib(per,k,true), an=sem?lib.slice(-5):'';
  var tete='<div class="obj-s-tete">'
    +'<span class="obj-s-lab">Objectifs</span>'+(maint?'<span class="obj-maint ap-badge">en cours</span>':'')
    +'<div class="obj-rail" role="radiogroup" aria-label="Période" onkeydown="objRailTouche(event)">'
      +'<button type="button" role="radio" aria-checked="'+sem+'" tabindex="'+(sem?0:-1)+'" class="'+(sem?'on':'')+'" data-per="week" data-focus="per-week" onclick="objMode(\'week\')">Semaine</button>'
      +'<button type="button" role="radio" aria-checked="'+(!sem)+'" tabindex="'+(sem?-1:0)+'" class="'+(!sem?'on':'')+'" data-per="month" data-focus="per-month" onclick="objMode(\'month\')">Mois</button></div>'
    // Réel · Démo (outils/demo/) : seulement pour un membre qui a un compte démo.
    +(typeof jdMondeSegHTML==='function'?jdMondeSegHTML('obj',{cls:'obj-monde'}):'')
    +'<div class="obj-nav"><button type="button" class="obj-nb" data-focus="prec" onclick="objDecaler(-1)" aria-label="'+(sem?'Semaine précédente':'Mois précédent')+'" data-tip="'+(sem?'Semaine précédente':'Mois précédent')+'">'+objIco('gauche')+'</button>'
      +'<time id="gl-'+per+'-lbl">'+(an?objLibPre(lib.slice(0,-5))+'<span class="an">'+esc(an)+'</span>':esc(lib))+'</time>'
      +'<button type="button" class="obj-nb" data-focus="suiv" onclick="objDecaler(1)" aria-label="'+(sem?'Semaine suivante':'Mois suivant')+'" data-tip="'+(sem?'Semaine suivante':'Mois suivant')+'">'+objIco('droite')+'</button>'
      +'<label class="obj-pick" data-tip="'+(sem?'Aller à la semaine d’une date':'Aller à un mois')+'">'+objIco('calendrier')+picker+'</label>'
      +(maint?'':'<button type="button" class="obj-auj" data-focus="auj" onclick="objAller(\''+per+'\',\''+auj+'\')">'+(sem?'Cette semaine':'Ce mois')+'</button>')+'</div>'
  +'</div>';
  var dore=b.n?' dore':'';
  var act='<div class="obj-act"><button type="button" class="obj-btn'+dore+'" onclick="objCfgOuvrir()">'+objIco('reglage')+'Configurer</button>'
    +'<button type="button" class="obj-btn" onclick="objCfgOuvrir({ong:\'biblio\'})">'+objIco('plus')+'Objectif</button>'
    +(b.n&&reprise.length&&!b.passe?'<button type="button" class="obj-btn fin" onclick="objReprendre()" data-tip="'+esc(reprise.map(function(g){return g.label}).join(' · '))+'">'+objIco('reprendre')+'Reprendre '+(sem?'la semaine d’avant':'le mois d’avant')+'</button>':'')+'</div>';
  var txt='<div class="obj-s-t"><h1>'+esc(titre)+'</h1><p>'+esc(sous)+'</p>'+objTempsHTML(per,k,b)+act+'</div>';
  // Le mot géant se pose derrière le code-barres (comme celui du calendrier) : à sa place à toutes les largeurs.
  return '<section class="obj-salle t-'+ton+'" data-carre aria-label="'+esc('Objectifs de '+objNomPer(per,k))+'">'
    +'<div class="obj-s-haut">'+tete+cad+txt+'<div class="obj-s-d"><i class="obj-s-mot" aria-hidden="true">'+esc(objMot(per,k))+'</i>'+objCodeHTML(per,k,H)+'</div></div>'
    +objKpisHTML(per,b,E,serie,H)
  +'</section>';
}
// Le temps de la période : une case par séance (passées, aujourd'hui, à venir).
function objTempsHTML(per,k,b){
  var jours=periodDays(per,k), aujJ=todayISO(), n=jours.length;
  if(!n)return '';
  var idx=jours.indexOf(aujJ), apres=jours.filter(function(x){return x>aujJ}).length;
  var segs=jours.map(function(x,i){return '<i class="'+(x<aujJ?'p':x===aujJ?'a':'')+'" style="--q:'+i+'"></i>'}).join('');
  var lab=b.passe?'Période close · '+objPlur(n,'séance')
    :b.futur?'Commence '+objJour(jours[0],{weekday:'long',day:'numeric',month:'long'})+' · '+objPlur(n,'séance')
    :idx<0&&!apres?'Plus aucune séance d’ici la fin '+(per==='week'?'de la semaine':'du mois')
    :(idx>=0?'Séance '+(idx+1)+' sur '+n:'Hors séance')+' · '+objPlur(apres,'séance')+' à venir';
  return '<div class="obj-temps'+(n>7?' mois':'')+'"><span class="obj-temps-b" aria-hidden="true">'+segs+'</span><em>'+esc(lab)+'</em></div>';
}
/* Les barres du pupitre : une barre pleine aux coins arrondis par période, sa hauteur dit la part des objectifs
   atteints (ou l'avancement de celle en cours) ; la couleur, l'état — gagnée en vert, partielle en orange, manquée en
   rouge, en cours en gris ; sans objectif, un petit trait gris (jamais une barre vide en contour). Un clic ouvre la période. */
function objCodeHTML(per,k,H){
  var sem=per==='week', auj=objCleAuj(per), won=0, clos=0;
  H.forEach(function(x){if(x.b.passe&&x.b.n){clos++;if(x.b.etat==='reussi')won++}});
  var bars=H.map(function(x,i){
    var b=x.b, e=b.etat, ht=!b.n?0:b.passe?Math.max(10,b.ok/b.n*100):b.futur?16:Math.max(8,b.prog*100);
    var t=e==='encours'?(b.retard||b.mal?' r':' v'):'', tip=objTipPer(per,x.k,b);
    return '<button type="button" class="obj-cb-b k-'+e+t+(x.k===k?' sel':'')+(x.k===auj?' auj':'')+'" style="--h:'+ht.toFixed(0)+'%;--q:'+i+'" data-c="'+x.k+'" onclick="objAller(\''+per+'\',this.dataset.c,1)" data-tip="'+esc(tip)+'" aria-label="'+esc(tip)+'">'
      +'<span class="obj-cb-t"><i></i></span><em>'+objEtiq(per,x.k)+'</em></button>';
  }).join('');
  return '<div class="obj-cb-h"><span class="obj-s-lab">'+objIco('barres')+(sem?'Tes 16 dernières semaines':'Tes 12 derniers mois')+'</span>'
      +'<em>'+(clos?'<b>'+won+'</b> '+(sem?(won>1?'gagnées':'gagnée'):(won>1?'gagnés':'gagné'))+' sur '+clos:'aucune période close')+'</em></div>'
    +'<div class="obj-cb'+(sem?'':' mois')+'">'+bars+'</div>'
    +objLegHTML(sem,false);
}
// La légende des barres et de l'historique : de petites barres pleines (plus de carrés en contour), un trait gris pour « sans objectif ».
function objLegHTML(sem,hist){
  var it=function(c,t){return '<span><i class="obj-lg l-'+c+'"></i>'+t+'</span>'};
  return '<div class="'+(hist?'obj-leg':'obj-cb-leg')+'" aria-hidden="true">'+it('reussi',sem?'gagnée':'gagné')+it('partiel',sem?'partielle':'partiel')
    +it('manque',sem?'manquée':'manqué')+it('encours','en cours')+it('vide','sans objectif')+'</div>';
}
/* Les quatre instruments du pupitre. */
function objKHTML(ic,lab,val,sub,cls,extra,tip){
  return '<div class="obj-k'+(cls?' '+cls:'')+'"'+(tip?' data-tip="'+esc(tip)+'"':'')+'><span class="obj-k-h"><span class="obj-k-i">'+objIco(ic)+'</span>'+lab+'</span>'
    +'<b>'+val+'</b><small>'+sub+'</small>'+(extra||'')+'</div>';
}
function objKpisHTML(per,b,E,serie,H){
  var sem=per==='week', n=b.n;
  // Une petite barre pleine par objectif : atteint en vert, dans le rythme en gris, en retard en orange, manqué en rouge.
  var puces=n?'<span class="obj-k-p" aria-hidden="true">'+E.map(function(e){return '<i class="k-'+objStCls(e)+'"></i>'}).join('')+'</span>':'';
  var jauge=function(v,t){return objPg(v,t,'obj-k-j')};
  var bon=b.ok+b.voie, mauvais=b.retard+b.mal;
  var hist=H.filter(function(x){return !x.b.futur}).slice(-8);
  var serieP='<span class="obj-k-p s" aria-hidden="true">'+hist.map(function(x){var e=x.b.etat;return '<i class="k-'+(e==='reussi'?'ok':e==='partiel'?'retard':e==='manque'?'mal':e==='encours'?'voie':'vide')+'"></i>'}).join('')+'</span>';
  return '<div class="obj-kpis" data-carre>'
    +objKHTML('etoile','Atteints',n?b.ok+' / '+n:'—',n?(b.ok===n?'tout est fait':'objectifs réussis'):'rien de fixé',n&&b.ok===n?'v':'',puces)
    +objKHTML('cible','En bonne voie',n?String(b.voie):'—',b.passe?'période close':'dans le rythme','',n?jauge(bon/n,'pos'):'',n?'Atteints ou dans le rythme : '+bon+' sur '+n:'')
    +objKHTML('horloge',b.passe?'Manqués':'En retard',n?String(mauvais):'—',b.mal&&!b.passe?'dont '+objPlur(b.mal,'plafond')+' dépassé'+(b.mal>1?'s':''):b.passe?'pas atteints':'à rattraper',mauvais?(b.passe||b.mal?'r':'o'):'',n?jauge(mauvais/n,b.passe||b.mal?'neg':'ora'):'')
    +objKHTML('flamme','Série',String(serie),serie?(sem?(serie>1?'semaines gagnées':'semaine gagnée'):(serie>1?'mois gagnés':'mois gagné'))+' d’affilée':'gagne '+(sem?'celle-ci':'celui-ci')+' pour l’allumer',serie?'v':'',serieP,
      'Les '+(sem?'semaines':'mois')+' où tous tes objectifs ont été atteints, d’affilée. Sans objectif, la série ne casse pas.')
  +'</div>';
}
/* Une carte-instrument : l'état, la mesure, la portée, le cadran, la courbe jour par jour, trois instruments. */
function objCarteHTML(E,i,o){
  o=o||{};
  var g=E.g, src=E.src, f=function(v){return objF(src,v)}, ap=!!o.apercu;
  var fn=g.firm?objFirmeNom(g.firm):'', lg=g.firm?fLogo(fn):'';
  var logo=lg?'<span class="obj-c-logo">'+lg+'</span>':'<span class="obj-c-logo ic">'+objIco(OBJ_SRC_ICO[g.source]||'drapeau')+'</span>';
  var port=[];
  if(g.firm)port.push('<span class="obj-tag">'+esc(fn)+'</span>');
  if(Number(g.size))port.push('<span class="obj-tag">$'+(g.size/1000)+'K</span>');
  port.push('<span class="obj-tag sens">'+(E.bas?'au plus':'au moins')+'</span>');
  var c=objStCls(E), lib=objStLib(E), id=esc(g.id);
  var ij=E.jours.indexOf(todayISO());
  var temps=E.passe?'Période close':E.futur?'Dès le '+objJour(E.R.from,{weekday:'short',day:'numeric',month:'short'}):src.kind==='stock'?'À l’instant':ij>=0?'Séance '+(ij+1)+'/'+E.tot:objPlur(E.reste,'séance')+' à venir';
  var bande='<div class="obj-c-bd">'+objBadge(lib,c,'obj-st '+c)+'<em>'+esc(temps)+'</em>'
    +(ap?'':'<button type="button" class="obj-c-x" data-g="'+id+'" onclick="event.stopPropagation();objSupprimer(this.dataset.g)" data-tip="Supprimer l’objectif" aria-label="Supprimer l’objectif '+esc(g.label||src.name)+'">'+objIco('x')+'</button>')+'</div>';
  // L'anneau : l'avancement (la consommation d'un plafond), plein au-delà de la cible ; le dépassement se lit dans la
  // pastille d'état et au centre (« 123 % »), le rythme dans la pastille et sur la courbe.
  var vt=f(E.val), lc=vt.length>8?' l9':vt.length>6?' l7':'';
  var cad='<div class="obj-c-g">'+objAn(E.tgt>0?Math.min(1,E.pct/100):0,{t:objTonAn(c),ep:9,cls:'obj-c-an',anim:ap?false:undefined,
      c:'<span class="obj-c-v"><b class="'+lc.trim()+'"'+(!ap&&Math.abs(E.val)>=2?' data-objv="'+E.val+'" data-objf="'+(src.unit==='$'?'m':'n')+'"':'')+'>'+vt+'</b>'
      +'<span>'+(E.bas?'plafond ':'sur ')+(E.tgt>0?f(E.tgt):'—')+'</span>'
      +(E.tgt>0?'<em>'+Math.round(E.pct)+' %</em>':'')+'</span>'})+'</div>';
  var split='';
  if(!ap&&src.firm&&!g.firm&&typeof goalSplit==='function'){
    var parts=goalSplit(g);
    if(parts.length>1){
      var mx=0;parts.forEach(function(r){if(Math.abs(r.val)>mx)mx=Math.abs(r.val)});
      split='<div class="obj-split"><span class="obj-lab">Par prop firm</span>'+parts.slice(0,3).map(function(r){
        var neg=r.val<0||g.dir==='down';
        return '<div><span>'+(fLogo(r.name,'sm')||'')+'<em>'+esc(r.name)+'</em></span>'+objPg(mx?Math.abs(r.val)/mx:0,neg?'neg':'pos','obj-split-b')+'<strong>'+f(r.val)+'</strong></div>';
      }).join('')+(parts.length>3?'<small>+ '+objPlur(parts.length-3,'autre firme','autres firmes')+'</small>':'')+'</div>';
    }
  }
  var jours=src.kind==='log'&&!ap?objJoursHTML(E):'';
  return '<article class="obj-carte '+c+(ap?' apercu':'')+'" style="--i:'+(i||0)+'" data-goal="'+id+'"'+(ap?'':' onclick="objCarteClic(event,this.dataset.goal)"')+'>'
    +bande
    +'<header>'+logo+'<div class="obj-c-t"><b>'+esc(g.label||src.name)+'</b><small>'+esc(src.name)+'</small></div></header>'
    +'<div class="obj-tags">'+port.join('')+'</div>'
    +cad
    +objCourbeHTML(E)
    +objCksHTML(E)
    +split+jours
    +(ap?'':'<footer><span>'+objIco(OBJ_SRC_ICO[g.source]||'drapeau')+esc(OBJ_SRC_LU[g.source]||'')+'</span>'
      +'<button type="button" class="obj-lien" data-g="'+id+'" onclick="event.stopPropagation();objCfgOuvrir({id:this.dataset.g})">'+objIco('reglage')+'Régler</button></footer>')
  +'</article>';
}
// Les trois instruments d'une carte : ce qui reste, ce que ça demande par séance, où mène le rythme actuel.
function objCksHTML(E){
  var src=E.src, f=function(v){return objF(src,v)}, rest=E.tgt-E.val, k=[];
  var cell=function(lab,val,sub,cls,tip){return '<span class="obj-ck'+(cls?' '+cls:'')+'"'+(tip?' data-tip="'+esc(tip)+'"':'')+'><em>'+lab+'</em><b>'+val+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</span>'};
  if(!(E.tgt>0))k.push(cell('Cible','—','à fixer'));
  else if(E.bas){
    if(E.val>E.tgt)k.push(cell('Dépassé de',f(E.val-E.tgt),'au-dessus','r'));
    else k.push(cell('Marge',f(rest),E.passe?'plafond tenu':'avant le plafond',E.passe?'v':''));
  }else{
    if(E.val>=E.tgt)k.push(cell('Au-delà',E.val>E.tgt?'+'+f(E.val-E.tgt):'✓',E.val>E.tgt?'de la cible':'cible atteinte','v'));
    else if(E.passe)k.push(cell('Manqué de',f(rest),'à la clôture','r'));
    else k.push(cell('Reste',f(rest),'avant la cible'));
  }
  var actif=E.tgt>0&&!E.passe&&!E.futur&&E.reste>0&&objParSeance(src)&&(E.bas?E.val<=E.tgt:E.val<E.tgt);
  if(actif)k.push(cell(E.bas?'Au plus':'Par séance',objFr(src,rest/E.reste),'sur '+objPlur(E.reste,'séance')));
  else if(src.kind==='stock')k.push(cell('Mesure','À l’instant','pas cumulée'));
  else k.push(cell('Séances',(E.passe?E.tot:Math.min(E.avant,E.tot))+' / '+E.tot,E.passe?'période close':E.futur?'à venir':'passées'));
  var pj=null;
  if(src.kind!=='stock'&&E.tgt>0&&!E.passe&&!E.futur&&E.avant>0&&E.val!==0&&!E.ok&&E.st!=='depasse')pj=E.val/E.avant*E.tot;
  if(pj!=null){var bon=E.bas?pj<=E.tgt:pj>=E.tgt;
    k.push(cell('Au rythme',src.unit==='$'?objFr(src,pj):(Math.round(pj*10)/10).toLocaleString('fr-FR'),'en fin de '+(E.g.period==='week'?'semaine':'mois'),bon?'v':'r','La moyenne de tes séances passées, prolongée jusqu’à la fin de la période.'))}
  else k.push(cell('Avancement',E.tgt>0?Math.round(E.pct)+' %':'—',E.bas?'du plafond':'de la cible',E.ok?'v':E.mal?'r':''));
  return '<div class="obj-cks">'+k.join('')+'</div>';
}
// « par séance » n'a de sens que pour un montant ou une saisie libre (pas « 0,4 challenge par séance »).
function objParSeance(src){return src.kind!=='stock'&&(src.unit==='$'||src.kind==='log')}
function objCarteClic(e,id){
  if(e.target.closest('button,a,input,label'))return;
  objCfgOuvrir({id:id});
}
/* La courbe : le cumul jour par jour en trait plein (au ton de l'état, ni aire ni points), la ligne du rythme et la cible
   (ou le plafond) en filets gris, aujourd'hui ; au survol, un viseur, le point du jour et sa bulle (objCourbeLier). */
function objCourbeHTML(E){
  var g=E.g, src=E.src;
  if(src.kind==='stock'){
    var p=E.tgt>0?Math.min(1,E.val/E.tgt):0;
    return '<div class="obj-courbe stock"><span class="obj-lab">En ce moment<em>'+objF(src,E.val)+' sur '+(E.tgt>0?objF(src,E.tgt):'—')+'</em></span>'
      +objPg(p,objTonAn(objStCls(E)),'obj-jauge',8)+'<span>Compté à l’instant, pas cumulé sur la période.</span></div>';
  }
  var s=goalSeries(g), keys=Object.keys(s).sort(), n=keys.length, auj=todayISO();
  if(!n)return '';
  var cum=[], c=0;
  keys.forEach(function(k){c+=Number(s[k])||0;cum.push(c)});
  var vis=keys.filter(function(k){return k<=auj}).length;
  var W=300,H=92,pt=10,pb=6, mx=Math.max(E.tgt,0), mn=0;
  cum.slice(0,vis).forEach(function(v){if(v>mx)mx=v;if(v<mn)mn=v});
  if(mx===mn)mx=mn+1;
  mx+=(mx-mn)*.1;
  var y=function(v){return pt+(H-pt-pb)*(1-(v-mn)/(mx-mn))}, x=function(i){return (i+1)/n*W};
  var pts=[[0,y(0)]];for(var i=0;i<vis;i++)pts.push([x(i),y(cum[i])]);
  var ligne=pts.map(function(q,j){return (j?'L':'M')+q[0].toFixed(1)+' '+q[1].toFixed(1)}).join(' ');
  var cls=objStCls(E);
  var yc=E.tgt>0?y(E.tgt):null;
  var cible=yc!=null?'<line class="cb'+(E.bas?' pl':'')+'" x1="0" x2="'+W+'" y1="'+yc.toFixed(1)+'" y2="'+yc.toFixed(1)+'"/>':'';
  var ideal=E.tgt>0&&!E.futur?'<line class="id" x1="0" y1="'+y(0).toFixed(1)+'" x2="'+W+'" y2="'+yc.toFixed(1)+'"/>':'';
  var ia=keys.indexOf(auj), mq=ia>=0&&!E.passe?'<line class="auj" x1="'+x(ia).toFixed(1)+'" x2="'+x(ia).toFixed(1)+'" y1="0" y2="'+H+'"/>':'';
  // Le viseur lit tous les jours passés (pas de point dessiné : le trait suffit, le point du jour paraît au survol).
  var data=[];
  for(var j=0;j<vis;j++){
    var lx=x(j)/W*100, ly=y(cum[j])/H*100;
    data.push(lx.toFixed(2)+'|'+ly.toFixed(2)+'|'+objJour(keys[j],{weekday:'short',day:'numeric',month:'short'})+'|'+(Number(s[keys[j]])||0)+'|'+cum[j]);
  }
  var lab=yc!=null?'<span class="obj-cv-lab'+(E.bas?' pl':'')+'" style="top:'+(yc/H*100).toFixed(2)+'%">'+(E.bas?'Plafond ':'Cible ')+objF(src,E.tgt)+'</span>':'';
  return '<div class="obj-courbe '+cls+'"'+(data.length?' data-pts="'+esc(data.join(';'))+'" data-u="'+(src.unit==='$'?'$':'')+'" data-t="'+E.tgt+'"':'')+'>'
    +'<div class="obj-cv"><svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" aria-hidden="true">'
      +'<line class="z" x1="0" x2="'+W+'" y1="'+y(0).toFixed(1)+'" y2="'+y(0).toFixed(1)+'"/>'
      +ideal+cible+mq
      +(vis?'<path class="li" d="'+ligne+'" pathLength="1"/>':'')
    +'</svg>'+lab
    +(data.length?'<i class="obj-cv-x" aria-hidden="true"></i><span class="obj-cv-tip" aria-hidden="true"></span>':'')+'</div>'
    +'<div class="obj-ech"><span>'+esc(objJour(keys[0]))+'</span>'+(vis&&!E.futur?'<em><i></i>le rythme</em>':'<em>pas encore commencé</em>')+'<span>'+esc(objJour(keys[n-1]))+'</span></div>'
  +'</div>';
}
function objCourbeLier(c){
  var P=(c.getAttribute('data-pts')||'').split(';').filter(Boolean).map(function(z){var q=z.split('|');return {x:+q[0],y:+q[1],j:q[2],v:+q[3],c:+q[4]}});
  if(!P.length)return;
  var cv=c.querySelector('.obj-cv'), vx=c.querySelector('.obj-cv-x'), tip=c.querySelector('.obj-cv-tip'), u=c.getAttribute('data-u'), tgt=+c.getAttribute('data-t')||0;
  if(!cv||!vx||!tip)return;
  var fmt=function(v){return u==='$'?objM(v):(Math.round(v*100)/100).toLocaleString('fr-FR')};
  cv.onpointermove=function(e){
    var q=cv.getBoundingClientRect(), r=(e.clientX-q.left)/q.width*100, b=P[0];
    P.forEach(function(p){if(Math.abs(p.x-r)<Math.abs(b.x-r))b=p});
    c.classList.add('vise');vx.style.left=b.x+'%';vx.style.setProperty('--py',b.y+'%');
    tip.innerHTML='<small>'+esc(b.j)+'</small><b>'+(b.v>0?'+':'')+fmt(b.v)+'</b><em>cumul '+fmt(b.c)+(tgt>0?' · '+Math.round(b.c/tgt*100)+' %':'')+'</em>';
    tip.style.left=b.x+'%';tip.style.top=b.y+'%';tip.classList.toggle('g',b.x>60);tip.classList.toggle('d',b.x<22);
  };
  cv.onpointerleave=function(){c.classList.remove('vise')};
}
// Saisie manuelle : une pastille par séance ; un clic ouvre la fenêtre de saisie.
function objJoursHTML(E){
  var g=E.g, auj=todayISO(), s=goalSeries(g), mois=E.jours.length>7;
  return '<div class="obj-jours'+(mois?' mois':'')+'">'+E.jours.map(function(k){
    var v=s[k]||0, fut=k>auj;
    return '<button type="button" class="'+(v?'plein':fut?'fut':'')+(k===auj?' auj':'')+'" data-g="'+esc(g.id)+'" data-k="'+k+'" onclick="event.stopPropagation();objSaisir(this.dataset.g,this.dataset.k)"'
      +' data-tip="'+esc(objJour(k,{weekday:'long',day:'numeric',month:'short'})+(v?' · '+objF(E.src,v):fut?' · à venir':' · rien saisi'))+'" aria-label="Saisir le '+esc(objJour(k,{weekday:'long',day:'numeric',month:'long'}))+'">'
      +'<em>'+(mois?Number(k.slice(8)):objJour(k,{weekday:'narrow'}))+'</em>'+(mois?'':'<b>'+(v?objF(E.src,v):'·')+'</b>')+'</button>';
  }).join('')+'</div>';
}
async function objSaisir(id,iso){
  var d=objDonnees(), g=d.goals.find(function(x){return x.id===id}); if(!g)return;
  var cur=(g.log&&g.log[iso])||'';
  var v=await jdDemander({titre:'Ta progression du '+objJour(iso,{weekday:'long',day:'numeric',month:'long'}),texte:g.label||'Ton objectif',
    etiquette:'Valeur du jour',valeur:cur===''?'':String(cur).replace('.',','),ph:'0',type:'number',ok:'Enregistrer'});
  if(v==null)return;
  await setGoalDay(id,iso,String(v).replace(/\s/g,'').replace(',','.'));
  objToast('Progression enregistrée');
}
async function objSupprimer(id){
  var d=objDonnees(), g=d.goals.find(function(x){return x.id===id}); if(!g)return;
  var ok=await jdConfirmer({titre:'Supprimer « '+(g.label||goalSrc(g.source).name)+' » ?',
    texte:'L’objectif quitte '+objNomPer(g.period,g.periodKey)+'. Tes données (registres, comptes, Discipline) ne bougent pas.',ok:'Supprimer',danger:true});
  if(!ok)return;
  d.goals=d.goals.filter(function(x){return x.id!==id});
  await saveUserData(d);renderGoals();
  objToast('Objectif supprimé');
}
async function objReprendre(){
  var d=objDonnees(), per=objPer(), k=periodKey(per), l=objAReprendre(per,k,d.goals);
  if(!l.length)return;
  l.forEach(function(g){d.goals.push(Object.assign({},g,{id:uid(),periodKey:k,current:0,log:{}}))});
  await saveUserData(d);renderGoals();
  objToast(objPlur(l.length,'objectif repris','objectifs repris'));
}
/* Une plaque : le verre sombre du site, sans liseré ni mot géant ; elle paraît au défilement (objRv). */
function objPlHTML(o){
  return '<section class="obj-pl'+(o.cls?' '+o.cls:'')+'"'+(o.id?' id="'+o.id+'"':'')+'>'
    +'<header class="obj-pl-h"><span class="obj-pl-i">'+objIco(o.ico)+'</span><div class="obj-pl-t"><h2>'+o.titre+'</h2>'+(o.sous?'<em>'+o.sous+'</em>':'')+'</div>'+(o.droite||'')+'</header>'
    +o.corps+'</section>';
}
// Une période vide : trois objectifs suggérés, la bibliothèque, ou ceux d'avant.
function objVideHTML(per,k,b,reprise){
  var sem=per==='week';
  if(b.passe){
    return '<section class="obj-pl obj-vide passe">'
      +'<span class="obj-vide-i">'+objIco('lune')+'</span><b>Rien n’était fixé pour '+esc(objLib(per,k))+'</b>'
      +'<span>Les objectifs se fixent période par période. Reviens à '+(sem?'cette semaine':'ce mois')+' pour fixer le cap.</span>'
      +'<div class="obj-vide-a"><button type="button" class="obj-btn" onclick="objAller(\''+per+'\',\''+objCleAuj(per)+'\')">'+objIco('calendrier')+(sem?'Cette semaine':'Ce mois')+'</button></div></section>';
  }
  var S=objSuggestions(per);OBJ.sug=S;
  var cartes='<div class="obj-sug">'+S.map(function(s,i){
    var src=goalSrc(s.source);
    return '<article class="obj-s" style="--i:'+i+'">'
      +'<span class="obj-s-g obj-c-logo ic" aria-hidden="true">'+objIco(OBJ_SRC_ICO[s.source]||'drapeau')+'</span>'
      +'<b>'+esc(s.label)+'</b><div class="obj-s-v"><em>'+(s.dir==='down'?'au plus':'au moins')+'</em><strong>'+objF(src,s.target)+'</strong><small>'+(sem?'sur la semaine':'sur le mois')+'</small></div>'
      +'<p>'+esc(s.pq)+'</p>'
      +'<button type="button" class="obj-btn sm" onclick="objSuggerer('+i+')">'+objIco('plus')+'Ajouter</button></article>';
  }).join('')+'</div>';
  var actions='<div class="obj-vide-a"><button type="button" class="obj-btn dore" onclick="objSuggerer(-1)">'+objIco('ok')+'Ajouter les trois</button>'
    +'<button type="button" class="obj-btn" onclick="objCfgOuvrir({ong:\'biblio\'})">'+objIco('livre')+'Ouvrir la bibliothèque</button>'
    +(reprise.length?'<button type="button" class="obj-btn" onclick="objReprendre()">'+objIco('reprendre')+'Reprendre '+(sem?'ceux de la semaine d’avant':'ceux du mois d’avant')+' ('+reprise.length+')</button>':'')+'</div>';
  return objPlHTML({id:'obj-depart',cls:'obj-vide',ico:'cible',titre:'Trois objectifs pour bien démarrer',
    sous:'Tirés de ce que tu fais vraiment : un clic les ajoute à '+esc(objNomPer(per,k).replace(/\.$/,''))+'. Tu pourras régler chaque cible.',corps:cartes+actions});
}
async function objSuggerer(i){
  var S=OBJ.sug||[], per=objPer(), k=periodKey(per), d=objDonnees();
  var l=i<0?S:[S[i]].filter(Boolean);
  l.forEach(function(s){d.goals.push(objNouveau(per,k,s.source,s.dir,s.label,s.target))});
  await saveUserData(d);renderGoals();
  objToast(l.length>1?objPlur(l.length,'objectif ajouté','objectifs ajoutés'):'Objectif ajouté');
}
// Le bas : l'historique en cases grises (la couleur dans le chiffre et la piste pleine), et la mesure par mesure.
function objBasHTML(per,k,L,H){
  var sem=per==='week', auj=objCleAuj(per), st={reussi:0,partiel:0,manque:0,tenus:0};
  H=H||objHistoire(per,L);
  var TON={reussi:'pos',partiel:'ora',manque:'neg'};
  var cases=H.map(function(x,i){
    var c=x.k, b=x.b;
    if(b.passe&&b.n){st.tenus++;if(st[b.etat]!=null)st[b.etat]++}
    var lab=objEtiq(per,c), sub=sem?objJour(c):(c.slice(5,7)==='01'||i===0?c.slice(0,4):'');
    var tip=objTipPer(per,c,b), part=b.n?(b.passe?b.ok/b.n:b.prog):0;
    return '<button type="button" class="obj-h '+b.etat+(b.etat==='encours'&&(b.retard||b.mal)?' r':'')+(c===k?' sel':'')+(c===auj?' auj':'')+'" style="--n:'+i+'" data-c="'+c+'" onclick="objAller(\''+per+'\',this.dataset.c,1)" data-tip="'+esc(tip)+'" aria-label="'+esc(tip)+'">'
      +'<b>'+lab+'</b><small>'+esc(sub)+'</small>'+objPg(part,TON[b.etat]||'neu','obj-h-b',5)+'<em>'+(b.n?b.ok+'/'+b.n:'—')+'</em></button>';
  }).join('');
  // Mesure par mesure : sur les périodes closes, de la plus difficile à la mieux tenue ; les dernières fois en pastilles.
  var M={}, aujJ=todayISO();
  (L||[]).forEach(function(g){
    var R=periodRange(g.period,g.periodKey); if(aujJ<=R.to||!(Number(g.target)>0)||!objDuMonde(g))return;
    var e=objEtat(g), libre=g.source==='manual', c=g.source+'|'+(g.dir||'up')+(libre?'|'+String(g.label||'').trim().toLowerCase():'');
    var o=M[c]=M[c]||{lab:libre&&String(g.label||'').trim()?String(g.label).trim():(objBiblioDe(g.source,g.dir)||[0,0,goalSrc(g.source).name])[2],src:g.source,n:0,ok:0,fois:[]};
    o.n++;if(e.ok)o.ok++;o.fois.push({k:g.periodKey,ok:e.ok});
  });
  var mes=Object.keys(M).map(function(c){var o=M[c];o.pct=Math.round(o.ok/o.n*100);return o}).sort(function(a,b){return a.pct-b.pct||b.n-a.n}).slice(0,6);
  var resume=st.tenus?objPlur(st.reussi,sem?'semaine gagnée':'mois gagné',sem?'semaines gagnées':'mois gagnés')+' sur '+st.tenus+' avec objectifs':'Pas encore de période close avec objectifs';
  var cpt=function(cls,t,n,s,p){return '<span class="ap-badge '+cls+'"><b class="ap-t-'+(n?t:'neu')+'">'+n+'</b>'+(n>1?p:s)+'</span>'};
  var droite='<div class="obj-pl-n" aria-hidden="true">'+cpt('k-reussi','pos',st.reussi,sem?'gagnée':'gagné',sem?'gagnées':'gagnés')+cpt('k-partiel','ora',st.partiel,sem?'partielle':'partiel',sem?'partielles':'partiels')+cpt('k-manque','neg',st.manque,sem?'manquée':'manqué',sem?'manquées':'manqués')+'</div>';
  var hist=objPlHTML({id:'obj-hist',ico:'grille',titre:sem?'Tes 16 dernières semaines':'Tes 12 derniers mois',sous:esc(resume)+' · un clic ouvre la période',droite:droite,
    corps:'<div class="obj-hist'+(sem?'':' mois')+'">'+cases+'</div>'+objLegHTML(sem,true)});
  var MT={haut:'pos',mi:'ora',bas:'neg'};
  var liste=mes.length?'<ul class="obj-mm">'+mes.map(function(o,j){
    var c=o.pct>=75?'haut':o.pct>=40?'mi':'bas', fois=o.fois.sort(function(a,b){return a.k<b.k?-1:1}).slice(-8);
    return '<li class="'+c+'" style="--n:'+j+'"><span>'+objIco(OBJ_SRC_ICO[o.src]||'drapeau')+esc(o.lab)+'</span>'+objPg(o.pct/100,MT[c],'obj-mm-pg',6)+'<em>'+o.pct+' %</em><small>'+o.ok+'/'+o.n+'</small>'
      +'<span class="obj-mm-p" aria-hidden="true">'+fois.map(function(x){return '<i class="'+(x.ok?'k-ok':'k-mal')+'"></i>'}).join('')+'</span></li>';
  }).join('')+'</ul>'
    :'<p class="obj-rien">Quand tes premières '+(sem?'semaines':'périodes')+' avec objectifs seront closes, tu verras ici ce que tu tiens… et ce qui te résiste.</p>';
  // En pied : ce que tu tiens le mieux, et ce qui te résiste (dès deux mesures).
  if(mes.length>1){
    var t=function(o,lab){var c=o.pct>=75?'haut':o.pct>=40?'mi':'bas';
      return '<span class="'+c+'"><em>'+lab+'</em><b>'+objIco(OBJ_SRC_ICO[o.src]||'drapeau')+'<span class="nm">'+esc(o.lab)+'</span></b><strong>'+o.pct+' %</strong><small>'+o.ok+' sur '+o.n+'</small></span>'};
    liste+='<div class="obj-mm-b">'+t(mes[mes.length-1],'La mieux tenue')+t(mes[0],'Celle qui te résiste')+'</div>';
  }
  var mm=objPlHTML({id:'obj-mes',ico:'cible',titre:'Mesure par mesure',sous:'Périodes closes · de la plus difficile à la mieux tenue',corps:liste});
  return '<div class="obj-bas">'+hist+mm+'</div>';
}

/* ── Les gestes : le viseur des courbes ; survoler une barre allume sa case dans l'historique (et l'inverse) ──
   (plus de halo qui suit la souris ni de projecteur sur les cartes : aucun décor, choix de l'utilisateur) */
function objLier(h){
  h.querySelectorAll('.obj-courbe[data-pts]').forEach(objCourbeLier);
  var cour=null, allume=function(c){if(c===cour)return;if(cour)h.querySelectorAll('[data-c="'+cour+'"]').forEach(function(e){e.classList.remove('lie')});cour=c;
    if(c)h.querySelectorAll('[data-c="'+c+'"]').forEach(function(e){e.classList.add('lie')})};
  h.querySelectorAll('.obj-cb-b[data-c],.obj-h[data-c]').forEach(function(b){b.onpointerenter=function(){allume(b.getAttribute('data-c'))};b.onpointerleave=function(){allume(null)}});
}
/* L'arrivée, au mouvement d'Apple : le pupitre et les cartes montent en douceur, les anneaux se tracent, les pistes se
   remplissent, les barres poussent, les courbes se tracent, les chiffres comptent ; changer de période tourne la page
   dans son sens. Rien en mouvement réduit. */
function objAnimer(h,anime,dir){
  h.classList.remove('obj-entree','obj-glisse-d','obj-glisse-g');
  if(!anime||objCalme())return;
  void h.offsetWidth;
  h.classList.add('obj-entree');if(dir)h.classList.add(dir>0?'obj-glisse-d':'obj-glisse-g');
  clearTimeout(h._objT);h._objT=setTimeout(function(){h.classList.remove('obj-entree','obj-glisse-d','obj-glisse-g')},2800);
  objCompter(h);
}
// Les chiffres montent à leur valeur (moins d'une seconde) ; le texte final est celui du rendu.
function objCompter(h){
  var els=[].slice.call(h.querySelectorAll('[data-objv]'));if(!els.length)return;
  var t0=0, D=850;
  els.forEach(function(el){el._objFin=el.textContent});
  var fmt=function(el,v){var f=el.getAttribute('data-objf');
    if(f==='m')return objM(Math.abs(v)>=20?Math.round(v):Math.round(v*100)/100);
    if(f==='p')return String(Math.round(v));
    return (Math.round(v*100)/100).toLocaleString('fr-FR')};
  els.forEach(function(el){el.textContent=fmt(el,0)});
  requestAnimationFrame(function pas(t){
    if(!t0)t0=t;var k=Math.min(1,(t-t0)/D), e=1-Math.pow(1-k,3);
    els.forEach(function(el){if(el.isConnected)el.textContent=k<1?fmt(el,+el.getAttribute('data-objv')*e):el._objFin});
    if(k<1)requestAnimationFrame(pas);
  });
}
/* Les plaques paraissent au défilement (IntersectionObserver → .vu, puis .fini) ; une plaque déjà vue
   pendant cette visite ne rejoue pas quand la page se redessine. */
var OBJ_RV=null;
function objRv(h){
  var l=h.querySelectorAll('.obj-pl');
  if(objCalme()||!('IntersectionObserver' in window)){l.forEach(function(e){e.classList.add('vu','fini')});return}
  if(!OBJ_RV)OBJ_RV=new IntersectionObserver(function(es){es.forEach(function(x){if(!x.isIntersecting)return;OBJ_RV.unobserve(x.target);objVoir(x.target)})},{rootMargin:'0px 0px -6% 0px',threshold:.05});
  else OBJ_RV.disconnect();   // les plaques du dessin d'avant ne sont plus dans la page
  l.forEach(function(e){
    if(OBJ.vus[e.id||'pl']){e.classList.add('vu','fini');return}
    OBJ_RV.observe(e);
  });
}
function objVoir(e){
  OBJ.vus[e.id||'pl']=1;e.classList.add('vu');
  setTimeout(function(){e.classList.add('fini')},3200);
}
/* L'arrivée sur la page (le menu, le calendrier, la palette) : posée avant le rendu. */
(function(){
  var oS=window.switchView;
  if(typeof oS==='function')window.switchView=function(v){
    if(v==='goals'&&(typeof currentView==='undefined'||currentView!=='goals'))window.objEntree=1;
    return oS.apply(this,arguments);
  };
})();

/* ══════════ Configurer : la fenêtre de verre ══════════ */
function objCopie(o){return JSON.parse(JSON.stringify(o))}
function objCfgOuvrir(o){
  o=o||{};
  var d=objDonnees(), B=objCopie(d.goals||[]), g=o.id?B.find(function(x){return x.id===o.id}):null;
  var per=g?g.period:(o.per||objPer()), k=g?g.periodKey:periodKey(per);
  var ong=g?'regler':(o.ong||(objDe(per,k,B).length?'liste':'biblio'));
  OBJ.cfg={per:per,k:k,ong:ong,B:B,sel:g?g.id:null,sale:false};
  var ov=document.getElementById('obj-cfg');
  if(!ov){
    ov=document.createElement('div');ov.id='obj-cfg';ov.className='cpa-ov obj-ov';ov.setAttribute('data-casse','non');
    ov.addEventListener('mousedown',function(e){if(e.target===ov)objCfgFermer()});
    document.body.appendChild(ov);
  }
  ov.classList.add('on');
  document.documentElement.classList.add('cpa-bloque');
  objCfgRendre();
  var c=ov.querySelector('.cpa');if(c)try{c.focus({preventScroll:true})}catch(_){}
}
document.addEventListener('keydown',function(e){
  if(!OBJ.cfg||e.key!=='Escape')return;
  if(document.querySelector('.cpf-dlg.active,.jd-cf-pop.on,.jd-cal.on,.jda-ov'))return;
  e.preventDefault();objCfgFermer();
});
function objCfgFermer(force){
  if(!OBJ.cfg)return;
  if(!force&&OBJ.cfg.sale){
    jdConfirmer({titre:'Fermer sans enregistrer ?',texte:'Tes changements d’objectifs seront perdus.',ok:'Fermer',annuler:'Rester',danger:true})
      .then(function(r){if(r)objCfgFermer(true)});
    return;
  }
  var ov=document.getElementById('obj-cfg');
  if(ov)ov.classList.remove('on');
  if(!(typeof CPA!=='undefined'&&CPA.ouvert)&&!(typeof DSC!=='undefined'&&DSC.cfg))document.documentElement.classList.remove('cpa-bloque');
  OBJ.cfg=null;
}
function objCfgSale(){if(OBJ.cfg)OBJ.cfg.sale=true}
function objCfgListe(){var C=OBJ.cfg;return objDe(C.per,C.k,C.B)}
function objCfgSel(){var C=OBJ.cfg;return C.sel?C.B.find(function(g){return g.id===C.sel}):null}
function objCfgRendre(){
  var ov=document.getElementById('obj-cfg'), C=OBJ.cfg; if(!ov||!C)return;
  var sem=C.per==='week', L=objCfgListe(), sel=objCfgSel();
  if(C.ong==='regler'&&!sel)C.ong=L.length?'liste':'biblio';
  var tabs=[['biblio','Bibliothèque','livre'],['liste','Mes objectifs','drapeau'],['regler','Réglages','reglage']];
  var g=ov.querySelector('[data-slot=g]'), haut=g?g.scrollTop:0, memeOng=OBJ._ong===C.ong;OBJ._ong=C.ong;
  ov.innerHTML='<div class="cpa obj-c" role="dialog" aria-modal="true" aria-label="Configurer mes objectifs" tabindex="-1">'
    +'<header class="cpa-h"><div><div class="cpa-sur">Objectifs</div>'
    +'<div class="cpa-titre"><h2>'+(C.ong==='regler'&&sel&&C.nouv===sel.id?'Nouvel objectif':'Configurer mes objectifs')+'</h2>'
    +'<div class="obj-c-mode" role="group" aria-label="Semaine ou mois"><button type="button" class="'+(sem?'on':'')+'" aria-pressed="'+sem+'" onclick="objCfgPer(\'week\')">Semaine</button>'
      +'<button type="button" class="'+(!sem?'on':'')+'" aria-pressed="'+(!sem)+'" onclick="objCfgPer(\'month\')">Mois</button></div></div>'
    +'<div class="obj-c-per"><button type="button" class="obj-c-nb" onclick="objCfgDecaler(-1)" aria-label="Période précédente">‹</button>'
      +'<span>Pour <b>'+esc(objLib(C.per,C.k))+'</b>'+(C.k===objCleAuj(C.per)?' · en cours':'')+'</span>'
      +'<button type="button" class="obj-c-nb" onclick="objCfgDecaler(1)" aria-label="Période suivante">›</button></div></div>'
    +'<button type="button" class="cpa-x" onclick="objCfgFermer()" aria-label="Fermer">×</button></header>'
    +'<nav class="cpa-tabs" role="tablist">'+tabs.map(function(t){
      var dis=t[0]==='regler'&&!sel;
      return '<button type="button" role="tab" aria-selected="'+(C.ong===t[0])+'" class="'+(C.ong===t[0]?'on':'')+(dis?' obj-off':'')+'" onclick="objCfgOnglet(\''+t[0]+'\')"'+(dis?' aria-disabled="true" data-tip="Choisis d’abord un objectif"':'')+'>'
        +objIco(t[2])+'<span>'+t[1]+'</span>'+(t[0]==='liste'&&L.length?'<em>'+L.length+'</em>':'')+'</button>'}).join('')+'</nav>'
    +'<div class="cpa-corps"><section class="cpa-g" data-slot="g"></section><aside class="cpa-lot obj-ap" data-slot="ap"></aside></div></div>';
  objCfgGauche(); objCfgApercu();
  // Sur un téléphone, le rail des onglets défile : l'onglet choisi reste en vue.
  var on=ov.querySelector('.cpa-tabs button.on'), rail=on&&on.parentNode;
  if(on&&rail.scrollWidth>rail.clientWidth)rail.scrollLeft=Math.max(0,on.offsetLeft+on.offsetWidth-rail.clientWidth+12);
  if(memeOng){var g2=ov.querySelector('[data-slot=g]');if(g2)g2.scrollTop=haut}
}
function objCfgPer(per){
  var C=OBJ.cfg; if(C.per===per)return;
  C.per=per;C.k=periodKey(per);
  var s=objCfgSel(); if(s&&(s.period!==per||s.periodKey!==C.k))C.sel=null;
  objCfgRendre();
}
function objCfgDecaler(n){
  var C=OBJ.cfg;C.k=objDecale(C.per,C.k,n);
  var s=objCfgSel(); if(s&&s.periodKey!==C.k)C.sel=null;
  objCfgRendre();
}
function objCfgOnglet(o){
  var C=OBJ.cfg;
  if(o==='regler'&&!objCfgSel()){objToast('Choisis d’abord un objectif');return}
  C.ong=o;objCfgRendre();
}
function objCfgGauche(){
  var h=document.querySelector('#obj-cfg [data-slot=g]'), C=OBJ.cfg; if(!h)return;
  h.innerHTML=C.ong==='biblio'?objCfgBiblioHTML():C.ong==='liste'?objCfgListeHTML():objCfgReglerHTML();
}
function objCfgBiblioHTML(){
  var C=OBJ.cfg, sem=C.per==='week', L=objCfgListe();
  return '<p class="obj-c-intro">Des objectifs qui se mesurent tout seuls, depuis tes registres, tes comptes et ta Discipline. Un clic en ajoute un à <b>'+esc(objLib(C.per,C.k))+'</b>, avec une cible tirée de ton historique : tu la régleras ensuite.</p>'
    +OBJ_BIBLIO.map(function(cat,ci){
      return '<div class="obj-bc"><div class="cpa-lab">'+objIco(cat[1])+cat[0]+'</div><div class="obj-bg">'+cat[2].map(function(x,xi){
        var src=goalSrc(x[0]), P=objPropose(x[0],C.per,x[1]);
        var deja=x[0]!=='manual'&&L.find(function(g){return g.source===x[0]&&(g.dir||'up')===x[1]&&!g.firm&&!Number(g.size)});
        var cur=goalValue(objSonde(C.per,C.k,x[0],x[1]));
        return '<button type="button" class="obj-b'+(deja?' deja':'')+'" onclick="objCfgBiblio('+ci+','+xi+')">'
          +'<span class="obj-b-i">'+objIco(OBJ_SRC_ICO[x[0]])+'</span>'
          +'<b>'+esc(x[2])+'</b><span>'+esc(x[3])+'</span>'
          +(x[0]==='manual'?'':'<small>'+(src.kind==='stock'?'En ce moment':(C.k===objCleAuj(C.per)?(sem?'Cette semaine':'Ce mois-ci'):'Sur la période'))+' : <i>'+objF(src,cur)+'</i> · cible proposée <i>'+(x[1]==='down'?'≤ ':'≥ ')+objF(src,P.t)+'</i></small>')
          +'<em>'+(deja?objIco('reglage')+'Déjà là · régler':objIco('plus')+'Ajouter')+'</em></button>';
      }).join('')+'</div></div>';
    }).join('');
}
function objCfgBiblio(ci,xi){
  var x=OBJ_BIBLIO[ci]&&OBJ_BIBLIO[ci][2][xi], C=OBJ.cfg; if(!x)return;
  var deja=x[0]!=='manual'&&objCfgListe().find(function(g){return g.source===x[0]&&(g.dir||'up')===x[1]&&!g.firm&&!Number(g.size)});
  if(deja){C.sel=deja.id;C.ong='regler';objCfgRendre();return}
  var g=objNouveau(C.per,C.k,x[0],x[1],x[0]==='manual'?'Mon objectif':x[2],objPropose(x[0],C.per,x[1]).t);
  C.B.push(g);C.sel=g.id;C.nouv=g.id;C.ong='regler';objCfgSale();
  objCfgRendre();
  objToast('Objectif ajouté : règle sa cible');
  var n=document.getElementById('obj-f-cible');if(n&&!matchMedia('(pointer:coarse)').matches)try{n.focus({preventScroll:true});n.select()}catch(_){}
}
function objCfgListeHTML(){
  var C=OBJ.cfg, L=objCfgListe(), sem=C.per==='week', rep=objAReprendre(C.per,C.k,C.B);
  var liste=L.length?'<div class="obj-l">'+L.map(function(g){
    var E=objEtat(g), src=E.src, fn=g.firm?objFirmeNom(g.firm):'';
    var port=[src.name]; if(fn)port.push(fn); if(Number(g.size))port.push('$'+(g.size/1000)+'K');
    return '<div class="obj-li '+objStCls(E)+(C.sel===g.id?' sel':'')+'">'
      +'<span class="obj-c-logo ic">'+(fn&&fLogo(fn)?fLogo(fn):objIco(OBJ_SRC_ICO[g.source]||'drapeau'))+'</span>'
      +'<button type="button" class="obj-li-t" data-g="'+esc(g.id)+'" onclick="objCfgChoisir(this.dataset.g)"><b>'+esc(g.label||src.name)+'</b><small>'+esc(port.join(' · '))+'</small>'
        +objPg(Math.min(1,E.pct/100),objTonAn(objStCls(E)),'obj-li-b',5)+'</button>'
      +'<span class="obj-li-v"><b>'+objF(src,E.val)+'</b><small>'+(E.bas?'≤ ':'≥ ')+(E.tgt>0?objF(src,E.tgt):'—')+'</small></span>'
      +'<button type="button" class="obj-li-a" data-g="'+esc(g.id)+'" onclick="objCfgChoisir(this.dataset.g)" data-tip="Régler" aria-label="Régler '+esc(g.label)+'">'+objIco('crayon')+'</button>'
      +'<button type="button" class="obj-li-a x" data-g="'+esc(g.id)+'" onclick="objCfgRetirer(this.dataset.g)" data-tip="Retirer" aria-label="Retirer '+esc(g.label)+'">×</button>'
    +'</div>';
  }).join('')+'</div>'
    :'<div class="obj-c-vide">'+objIco('drapeau')+'<b>Aucun objectif pour '+esc(objLib(C.per,C.k))+'</b><span>Pioche dans la bibliothèque : chaque objectif se mesure tout seul.</span>'
      +'<button type="button" class="cp-btn sm" onclick="objCfgOnglet(\'biblio\')">'+objIco('livre')+'Ouvrir la bibliothèque</button></div>';
  return '<div class="cpa-lab">'+objIco('drapeau')+'Tes objectifs de '+esc(objLib(C.per,C.k))+'</div>'+liste
    +'<div class="obj-c-a">'+(L.length?'<button type="button" class="cp-btn sm" onclick="objCfgOnglet(\'biblio\')">'+objIco('plus')+'Ajouter depuis la bibliothèque</button>':'')
      +(rep.length?'<button type="button" class="cp-btn sm" onclick="objCfgReprendre()">'+objIco('reprendre')+'Reprendre '+(sem?'ceux de la semaine d’avant':'ceux du mois d’avant')+' ('+rep.length+')</button>':'')+'</div>'
    +'<p class="obj-c-aide">Un objectif vaut pour une seule '+(sem?'semaine':'période')+' : « Reprendre » recopie ceux d’avant, avec les mêmes cibles. Rien n’est enregistré avant « Enregistrer ».</p>';
}
function objCfgChoisir(id){var C=OBJ.cfg;C.sel=id;C.ong='regler';objCfgRendre()}
function objCfgRetirer(id){
  var C=OBJ.cfg;C.B=C.B.filter(function(g){return g.id!==id});
  if(C.sel===id)C.sel=null;
  objCfgSale();objCfgRendre();objToast('Objectif retiré');
}
function objCfgReprendre(){
  var C=OBJ.cfg, l=objAReprendre(C.per,C.k,C.B);
  l.forEach(function(g){C.B.push(Object.assign(objCopie(g),{id:uid(),periodKey:C.k,current:0,log:{}}))});
  if(l.length){objCfgSale();objCfgRendre();objToast(objPlur(l.length,'objectif repris','objectifs repris'))}
}
// Les prop firms proposées : celles du membre d'abord (logos), puis les autres du catalogue.
function objCfgFirmes(){
  var d=objDonnees(), vus={}, out=[];
  var all=typeof goalFirms==='function'?goalFirms():[];
  // Celles du monde affiché : en vue « Démo », les firmes des comptes démo (la comptabilité est réelle).
  var raw=[];Object.values(d.accounts||{}).forEach(function(a){if(a.propFirm&&objCompteDuMonde(a))raw.push(a.propFirm)});
  if(objMonde()!=='demo'){
    (d.accounting.payouts||[]).forEach(function(r){if(r.propfirm)raw.push(r.propfirm)});
    (d.accounting.expenses||[]).forEach(function(r){if(r.propfirm)raw.push(r.propfirm)});
  }
  raw.forEach(function(v){var k=firmGroupOf(v);if(k&&!vus[k]){vus[k]=1;var f=all.find(function(x){return x.key===k});out.push({key:k,name:(f&&f.name)||String(v).trim(),mien:true})}});
  all.forEach(function(f){if(!vus[f.key]&&f.name){vus[f.key]=1;out.push({key:f.key,name:f.name,mien:false})}});
  return out;
}
function objCfgReglerHTML(){
  var C=OBJ.cfg, g=objCfgSel(); if(!g)return '';
  var src=goalSrc(g.source), E=objEtat(g), id=esc(g.id);
  var mesures=OBJ_BIBLIO.map(function(cat){
    var vus={};
    return '<div class="obj-mes"><span>'+cat[0]+'</span><div class="cpa-chips">'+cat[2].filter(function(x){if(vus[x[0]])return false;vus[x[0]]=1;return true}).map(function(x){
      var on=g.source===x[0];
      return '<button type="button" class="cpa-chip'+(on?' on':'')+'" aria-pressed="'+on+'" onclick="objCfgMesure(\''+x[0]+'\')">'+objIco(OBJ_SRC_ICO[x[0]])+esc(goalSrc(x[0]).name.replace(' (payouts − dép.)',''))+'</button>';
    }).join('')+'</div></div>';
  }).join('');
  var F=objCfgFirmes(), mien=F.filter(function(f){return f.mien}), autres=F.filter(function(f){return !f.mien});
  var firmes=src.firm?'<div class="cpa-bloc"><div class="cpa-lab">Prop firm <i class="cpa-lab-i">'+(g.firm?'seulement '+esc(objFirmeNom(g.firm)):'toutes tes firmes')+'</i></div><div class="cpa-chips obj-fi">'
      +'<button type="button" class="cpa-chip'+(!g.firm?' on':'')+'" aria-pressed="'+(!g.firm)+'" onclick="objCfgChamp(\'firm\',\'\')">'+objIco('grille')+'Toutes</button>'
      +mien.map(function(f){var on=objFirmeCle(g.firm)===f.key;return '<button type="button" class="cpa-chip'+(on?' on':'')+'" aria-pressed="'+on+'" data-f="'+esc(f.key)+'" onclick="objCfgChamp(\'firm\',this.dataset.f)">'+fLogo(f.name,'sm')+esc(f.name)+'</button>'}).join('')
      +'</div>'+(autres.length?'<div class="obj-autres"><select data-jd-firme aria-label="Une autre prop firm" onchange="if(this.value)objCfgChamp(\'firm\',this.value)"><option value="">Une autre prop firm…</option>'
        +autres.map(function(f){return '<option value="'+esc(f.key)+'"'+(objFirmeCle(g.firm)===f.key?' selected':'')+'>'+esc(f.name)+'</option>'}).join('')+'</select></div>':'')+'</div>':'';
  var tailles=src.size?'<div class="cpa-bloc"><div class="cpa-lab">Taille du compte</div><div class="cpa-chips">'
      +'<button type="button" class="cpa-chip'+(!Number(g.size)?' on':'')+'" aria-pressed="'+(!Number(g.size))+'" onclick="objCfgChamp(\'size\',0)">Toutes</button>'
      +goalSizes(g.demo?'demo':'reel').map(function(n){var on=Number(g.size)===n;return '<button type="button" class="cpa-chip'+(on?' on':'')+'" aria-pressed="'+on+'" onclick="objCfgChamp(\'size\','+n+')">$'+(n/1000)+'K</button>'}).join('')+'</div></div>':'';
  var P=objPropose(g.source,g.period,g.dir), t=Number(g.target)||0;
  return '<div class="cpa-bloc"><label class="cpa-champ"><span>Nom de l’objectif</span><input id="obj-f-nom" maxlength="80" value="'+esc(g.label||'')+'" placeholder="'+esc(src.name)+'" oninput="objCfgNom(this.value)" aria-label="Nom de l’objectif"/></label></div>'
    +'<div class="cpa-bloc"><div class="cpa-lab">Ce qu’on mesure</div>'+mesures+'</div>'
    +'<div class="cpa-bloc obj-sens"><div class="cpa-lab">Le sens</div><div class="obj-seg" role="group" aria-label="Sens de l’objectif">'
      +'<button type="button" class="'+(g.dir!=='down'?'on':'')+'" aria-pressed="'+(g.dir!=='down')+'" onclick="objCfgChamp(\'dir\',\'up\')">'+objIco('courbe')+'Atteindre au moins</button>'
      +'<button type="button" class="'+(g.dir==='down'?'on':'')+'" aria-pressed="'+(g.dir==='down')+'" onclick="objCfgChamp(\'dir\',\'down\')">'+objIco('bouclier')+'Ne pas dépasser</button></div></div>'
    +firmes+tailles
    +'<div class="cpa-bloc"><div class="cpa-lab">La cible <i class="cpa-lab-i">'+(g.dir==='down'?'le plafond à ne pas franchir':'le chiffre à atteindre')+'</i></div>'
      +'<div class="obj-cible"><div class="cpa-qte"><button type="button" onclick="objCfgPas(-1)" aria-label="Baisser la cible">'+objIco('moins')+'</button>'
        +'<label class="'+(src.unit==='$'?'jd-usd':'')+'"><input id="obj-f-cible" type="number" min="0" step="any" inputmode="decimal" value="'+(t||'')+'" placeholder="0" onchange="objCfgCible(this.value)" aria-label="Cible"/></label>'
        +'<button type="button" onclick="objCfgPas(1)" aria-label="Monter la cible">'+objIco('plus')+'</button></div>'
        +(P.t&&P.t!==t?'<button type="button" class="obj-prop" onclick="objCfgCible('+P.t+')" data-tip="'+esc(P.pq)+'">'+objIco('etoile')+'Proposé : '+objF(src,P.t)+'</button>':'')+'</div>'
      +'<p class="obj-c-aide">'+esc(P.pq)+'</p></div>'
    +'<p class="obj-hint">'+objIco('livre')+'<span>'+esc(typeof goalHint==='function'?goalHint(g,src,g.firm?objFirmeNom(g.firm):''):'')+'</span></p>'
    +'<div class="obj-c-a"><button type="button" class="cp-btn sm obj-danger" onclick="objCfgRetirer(\''+id+'\')">×&nbsp;Retirer cet objectif</button></div>';
}
function objCfgNom(v){var g=objCfgSel();if(!g)return;g.label=String(v||'').slice(0,80);objCfgSale();objCfgApercu()}
function objCfgMesure(s){
  var g=objCfgSel(); if(!g||g.source===s)return;
  var anc=goalSrc(g.source), b0=objBiblioDe(g.source,g.dir), src=goalSrc(s);
  // Le nom suit la mesure tant qu'il n'a pas été réécrit.
  var auto=!g.label||g.label===anc.name||(b0&&g.label===b0[2])||g.label==='Mon objectif'||/^Objectif (de la semaine|du mois)$/.test(g.label);
  g.source=s;g.dir=src.dir;
  if(!src.firm)g.firm='';
  if(!src.size)g.size=0;
  if(src.kind==='log'&&!g.log)g.log={};
  var b=objBiblioDe(s,g.dir);
  if(auto)g.label=s==='manual'?'Mon objectif':(b?b[2]:src.name);
  g.target=objPropose(s,g.period,g.dir).t;
  objCfgSale();objCfgRendre();
}
function objCfgChamp(k,v){
  var g=objCfgSel(); if(!g)return;
  if(k==='size')v=Number(v)||0;
  if(k==='dir'&&g.dir!==v){
    var b0=objBiblioDe(g.source,g.dir), b1=objBiblioDe(g.source,v);
    if(b0&&g.label===b0[2])g.label=b1?b1[2]:goalSrc(g.source).name;
  }
  g[k]=v;objCfgSale();objCfgRendre();
}
function objCfgCible(v){
  var g=objCfgSel(); if(!g)return;
  var n=parseFloat(String(v).replace(/\s/g,'').replace(',','.'));
  g.target=n>0?Math.round(n*100)/100:0;objCfgSale();
  var i=document.getElementById('obj-f-cible');if(i&&document.activeElement!==i)i.value=g.target||'';
  objCfgRendre();
}
function objCfgPas(s){
  var g=objCfgSel(); if(!g)return;
  var src=goalSrc(g.source), t=Number(g.target)||0, p=objPas(src,s>0?t:Math.max(0,t-1));
  var n=s>0?Math.floor(t/p)*p+p:Math.ceil(t/p)*p-p;
  g.target=Math.max(0,n);objCfgSale();objCfgRendre();
}
// À droite : l'objectif tel qu'il sera sur la page, avec la valeur de la période ; puis la période entière.
function objCfgApercu(){
  var h=document.querySelector('#obj-cfg [data-slot=ap]'), C=OBJ.cfg; if(!h)return;
  var g=objCfgSel(), L=objCfgListe(), sem=C.per==='week', haut;
  if(g){
    var E=objEtat(g), src=E.src, f=function(v){return objF(src,v)};
    var ph=E.tgt>0?(E.futur?'La période n’a pas commencé : tu partiras de '+f(E.val)+'.'
      :'Sur '+objLib(g.period,g.periodKey)+', tu en es à '+f(E.val)+(src.kind==='stock'?' en ce moment':'')+(E.bas
        ?(E.val>E.tgt?', au-dessus de ton plafond de '+f(E.tgt)+'.':' : il te reste '+f(E.tgt-E.val)+' de marge.')
        :(E.val>=E.tgt?' : la cible de '+f(E.tgt)+' est atteinte.':' : il te reste '+f(E.tgt-E.val)+(E.reste&&!E.passe&&objParSeance(src)?', soit '+objFr(src,(E.tgt-E.val)/E.reste)+' par séance.':'.'))))
      :'Fixe une cible : l’aperçu te dira où tu en es.';
    haut='<div class="obj-ap-c">'+objCarteHTML(E,0,{apercu:true})+'<p class="obj-ap-p">'+esc(ph)+'</p></div>';
  }else haut='<div class="cpa-lot-vide">'+objIco('cible')+'<b>Choisis un objectif</b><span>Pioche-le dans la bibliothèque : il s’affiche ici tel qu’il sera sur ta page, avec ta valeur actuelle.</span></div>';
  var resume=L.length?'<div class="obj-ap-l"><div class="obj-ap-lh">'+(sem?'Ta semaine':'Ton mois')+'<em>'+L.length+'</em></div>'+L.map(function(x){
    var E=objEtat(x);
    return '<button type="button" class="obj-ap-i '+objStCls(E)+(x.id===C.sel?' on':'')+'" data-g="'+esc(x.id)+'" onclick="objCfgChoisir(this.dataset.g)">'
      +objAn(E.tgt>0?Math.min(1,E.pct/100):0,{t:objTonAn(objStCls(E)),ep:18,w:20,anim:false,cls:'obj-ap-an'})+'<span>'+esc(x.label||E.src.name)+'</span><small>'+objF(E.src,E.val)+' / '+(E.tgt>0?objF(E.src,E.tgt):'—')+'</small></button>';
  }).join('')+'</div>':'';
  h.innerHTML='<header class="cpa-lot-h"><div><h3>Aperçu</h3><span>'+esc(objLib(C.per,C.k,true))+'</span></div></header>'
    +'<div class="obj-ap-s">'+haut+resume+'</div>'
    +'<footer class="cpa-lot-p"><button type="button" class="cp-btn cp-or cpa-go" onclick="objCfgEnregistrer()">'+objIco('ok')+'Enregistrer mes objectifs</button></footer>';
}
async function objCfgEnregistrer(){
  var C=OBJ.cfg; if(!C)return;
  var d=objDonnees();
  d.goals=C.B.map(function(g){if(!String(g.label||'').trim())g.label=goalSrc(g.source).name;return g});
  // La page suit la période réglée dans la fenêtre.
  OBJ.per=C.per;
  if(C.per==='week')selWeek=C.k===mondayOf(parisNow())?null:C.k;else selMonth=C.k===todayISO().slice(0,7)?null:C.k;
  await saveUserData(d);
  objCfgFermer(true);
  if(typeof currentView!=='undefined'&&currentView==='goals')renderGoals();
  else{var nb=document.getElementById('nav-goals');if(nb)renderGoals()}
  objToast('Objectifs enregistrés');
}
