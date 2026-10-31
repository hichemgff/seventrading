/* ═══ MINOTOR — LES CYCLES (outils/cycles/cycles.js et cycles.css) ═══
   La page « Cycles » (vue sim), au style d'Apple (iOS 26 / macOS 26 ; choix de l'utilisateur, 13 octobre 2026).
   La page digeste (choix de l'utilisateur, 31 octobre 2026 : « la partie cycle est pas mal mais rends-la plus simple
   d'utilisation et plus digeste ») : rien n'est retiré, tout est réorganisé, en deux chapitres — Ton cycle → les prop firms
   (composer), puis Ta cagnotte → Tous tes cycles (financer, étaler). Avec le nouveau design, renderSim dessine ici :
   - l'en-tête de la page, puis la barre collante #cy2-dock (posée dans #sim-hero, qui s'efface en display:contents pour
     qu'elle colle sur toute la page) : le sommaire « Ton cycle · Prop firms · Ta cagnotte · Tous tes cycles » (le pouce gris
     suit la lecture, un clic y mène ; comme celui des Statistiques ; le nom de chaque partie est son libellé vu) et le total
     du cycle (rangé tant que le grand total du pupitre se voit ; son montant seul à 900 px et moins) ;
   - le pupitre #cy2-salle : les cycles en sélecteur segmenté (les mêmes .cyc-tabs .cyc-t qu'avant : glisser-déposer,
     Alt+← →, Renommer, Supprimer ; chaque pastille garde son seul montant), la réponse d'abord — ce que coûte le cycle en
     grand, ≈ en euros et la durée des abonnements − / + à côté, « N comptes chez M prop firms », l'économie des codes —,
     « Qui le paie » (ta cagnotte, ta poche : outils/cycles/reinvest.js, rvCouvHTML) et « Où va l'argent » (une barre pleine
     et grise, une puce par firme : son logo et sa part) ; puis « L'addition », une ligne repliable qui montre un ticket qui
     tombe juste (prix public − codes promo = comptes, + remise, resets, activations, TVA = total) ; le nom du cycle en mot
     géant, le seul de la page ;
   - le panier #cy2-pan (une ligne de verre par achat), « Scinder ou fusionner » (reinvest.js, replié) ;
   - les prop firms (#sim-cartes) : « Tes prop firms » ouvertes (celles du cycle, celles où tu as des comptes, celles du plan
     proposé ; pour un membre neuf, les trois mieux notées), « Les autres prop firms » repliées derrière une bande, une
     recherche — toutes les cartes restent dans la page (le groupe replié n'est que hidden), et les groupes ne bougent pas
     pendant la visite (rien ne saute sous le doigt) ;
   - #sim-recap : la cagnotte, le grand livre, le plan proposé et « Où réinvestir » (reinvest.js), puis « Tous tes cycles »
     (une ligne par cycle, et sous chaque tranche son état, « C'est acheté » et « Clore »).
   Les lignes repliables (« L'addition », « Les autres prop firms ») sont de vrais boutons (aria-expanded, aria-controls, le
   contenu hidden) et restent ouvertes ou fermées sur l'appareil (localStorage jd-cy2). Aucune phrase d'explication en vue
   (la forme simplifiée du 16 octobre 2026) : ce qui explique va dans une bulle (data-tip) et reste lu par un lecteur d'écran
   (.cy2-sr) ; ce qui porte une bulle d'explication a le curseur d'aide (.cy2-tt).
   Les données et les gestes ne changent pas : panierCalc, simQte, simPick, simSetMois, simSetResets, simSetActives,
   simCycle…, cpfPfSync à chaque affichage (ensureSimShape), l'ordre du comparateur (simGroupes). Le module Swing
   (outils/swing/sw-firmes.js) enveloppe cy2CartesHTML(D) et cy2CarteHTML(g,i,C,PARC) : leurs noms, leurs signatures et
   les chaînes qu'il cherche dans une carte ne changent pas.
   L'ancien thème garde son rendu (.sim-v1, renderSim d'origine). Préfixe cy2-, état CY2.
   Test : outils/tests/cycles.mjs (et cycdrag, pftout, pfcpf, reinvest). */
var CY2={entree:false,actif:'',tot:{},sig:{},vus:{},io:null,ancre:null,focus:null,rendu:0,
  visite:0,cour:'cycle',q:'',qDit:'',tes:null,prefs:{},vu:{},navJusqua:0,parties:null};
/* Les parties de la page, dans l'ordre : [clé, cible, nom long, nom court (téléphone)]. « Tous tes cycles » n'existe qu'avec
   deux cycles ou plus. Pas d'adresse nouvelle après le # : les parties d'une seule page n'en ont pas (comme le sommaire des
   Statistiques). */
var CY2_PARTIES=[['cycle','cy2-salle','Ton cycle','Cycle'],['firmes','cy2-pf-h','Prop firms','Firmes'],['cagnotte','rv','Ta cagnotte','Cagnotte'],['tous','cy2-plan','Tous tes cycles','Tous']];
// Les lignes repliables gardées sur l'appareil : « L'addition » (add) et « Les autres prop firms » (autres).
(function(){try{var j=JSON.parse(localStorage.getItem('jd-cy2')||'{}');['add','autres'].forEach(function(k){if(typeof j[k]==='boolean')CY2.prefs[k]=j[k]})}catch(e){}})();

function cy2V2(){return document.documentElement.classList.contains('v2')}
function cy2Calme(){return document.documentElement.classList.contains('v2-calme')||!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}
function cy2E(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
// Une chaîne posée entre apostrophes dans un onclick="…" : échappée pour le code, puis pour l'attribut.
function cy2Js(s){return cy2E(String(s==null?'':s).replace(/\\/g,'\\\\').replace(/'/g,"\\'"))}
function cy2K(t){return '$'+Math.round((Number(t)||0)/1000)+'K'}
function cy2Pl(n,s,p){return n+' '+(n>1?(p||s+'s'):s)}
function cy2Pct(v){return Math.round(v)+'\u00A0%'}
function cy2Coul(nom){try{return window.jdFirmeCouleur?jdFirmeCouleur(nom):'#9AA0AA'}catch(e){return '#9AA0AA'}}
/* La couleur d'une firme (--fc) ne va plus sur une bordure, un liseré, une lueur ni une barre (le style Apple : une
   couleur d'identité, au plus dans une tuile d'icône). Elle ne sert qu'à la tuile du sigle d'une firme sans logo (--ft) ;
   une firme verte ou rouge (Take Profit Trader, Lucid…) y prend le gris d'Apple : le vert dit un gain, le rouge une perte. */
function cy2TeinteHex(hex){
  var m=/^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(String(hex||''));
  var r=m?parseInt(m[1],16):161, g=m?parseInt(m[2],16):161, b=m?parseInt(m[3],16):166;
  var R=r/255,G=g/255,B=b/255, mx=Math.max(R,G,B), mn=Math.min(R,G,B), l=(mx+mn)/2, d=mx-mn, s=d?d/(1-Math.abs(2*l-1)):0, h=0;
  if(d){h=mx===R?((G-B)/d)%6:mx===G?(B-R)/d+2:(R-G)/d+4;h*=60;if(h<0)h+=360}
  var vr=s>.3&&((h>=95&&h<=170)||h>=338||h<=14), fc=m?'#'+m[1]+m[2]+m[3]:'#A1A1A6';
  return '--fc:'+fc+';--ft:'+(vr||!m?'#3A3A3C':fc);
}
function cy2Teinte(nom){return cy2TeinteHex(cy2Coul(nom))}
function cy2Sigle(nom){try{return window.jdFirmeSigle?jdFirmeSigle(nom):String(nom||'?').slice(0,2).toUpperCase()}catch(e){return '?'}}
// Un texte sans accents ni majuscules (la recherche).
function cy2Norm(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim()}

/* Les icônes au trait (le style Apple leur donne leur symbole façon SF Symbols : apple-icones.js) */
var CY2_IC={
  panier:'<path d="M3 5h2.2l2.1 10.2a1.5 1.5 0 0 0 1.5 1.2h8.3a1.5 1.5 0 0 0 1.5-1.1L20.5 8H6.1"/><circle cx="9.5" cy="20" r="1.3"/><circle cx="17" cy="20" r="1.3"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',moins:'<path d="M5 12h14"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',
  crayon:'<path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/>',
  poubelle:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  bas:'<path d="M12 5v14M6 13l6 6 6-6"/>',
  lien:'<path d="M14 5h5v5M19 5l-8 8"/><path d="M18 14v4a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h4"/>',
  firme:'<path d="M4 21V9l8-5 8 5v12"/><path d="M9.5 21v-6h5v6M3 21h18"/>',
  comptes:'<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3 10h18M7 15h4"/>',
  remise:'<path d="M20.4 13.4l-7 7a2 2 0 0 1-2.8 0L3.5 13.3V3.5h9.8l7.1 7.1a2 2 0 0 1 0 2.8z"/><circle cx="8.2" cy="8.2" r="1.4"/>',
  reset:'<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v4h4"/>',
  eclair:'<path d="M13 2.5L5 13.5h6l-1 8 8-11h-6z"/>',
  recu:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  calendrier:'<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  plan:'<path d="M5 20V12M10 20V6M15 20v-9M20 20V9M3 20.5h18"/>',
  cycle:'<path d="M19.5 10.5A7.5 7.5 0 0 0 6 7.2L4.5 8.6"/><path d="M4.5 4.5v4.1h4.1"/><path d="M4.5 13.5A7.5 7.5 0 0 0 18 16.8l1.5-1.4"/><path d="M19.5 19.5v-4.1h-4.1"/>',
  tailles:'<rect x="3.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.8"/><path d="M17 14v6M14 17h6"/>',
  addition:'<rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8 7.5h8M8 12h2M12 12h4M8 16h2M12 16h4"/>',
  balance:'<path d="M12 4v16M7 20h10M5 8h14M5 8l-2.5 6a2.5 2.5 0 0 0 5 0zM19 8l-2.5 6a2.5 2.5 0 0 0 5 0z"/>',
  code:'<path d="M20.4 13.4l-7 7a2 2 0 0 1-2.8 0L3.5 13.3V3.5h9.8l7.1 7.1a2 2 0 0 1 0 2.8z"/><path d="M8 8.2h.01"/>',
  // « Le comparateur » : deux flèches qui se croisent (le symbole arrow_right_arrow_left du style Apple)
  comparer:'<path d="M4 7.5h14.5M15 4l3.5 3.5L15 11"/><path d="M20 16.5H5.5M9 13l-3.5 3.5L9 20"/>',
  // le bouton menu d'iOS : deux petits chevrons, l'un vers le haut, l'autre vers le bas
  menu:'<path d="M8.5 9.5L12 6l3.5 3.5M8.5 14.5L12 18l3.5-3.5"/>',
  // la loupe de la recherche, le chevron d'une ligne repliable
  loupe:'<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>',
  chevron:'<path d="M6 9l6 6 6-6"/>'
};
function cy2Ico(k,cls){return '<svg class="cy2-ic'+(cls?' '+cls:'')+'" viewBox="0 0 24 24" aria-hidden="true">'+(CY2_IC[k]||'')+'</svg>'}

/* Le logo d'une firme (registre du comparateur) ; sans logo, son sigle à sa couleur. */
function cy2LogoNom(nom,cls){
  var L=typeof fLogo==='function'?fLogo(nom,cls):'';
  return L||'<span class="jd-flogo '+cls+' cy2-sig" style="'+cy2Teinte(nom)+'">'+cy2E(cy2Sigle(nom))+'</span>';
}

/* La firme d'une gamme du catalogue : celle de sa formule au comparateur, sinon la firme canonique de son nom (jdFirmeCanon
   d'index.html : « Lucid » du catalogue d'origine se lit « Lucid Trading », comme sa carte) ; une firme inconnue, son nom. */
function cy2Firme(f){
  var c=f&&f.cpf, F=c&&c.f&&typeof cpfFirme==='function'?cpfFirme(c.f):null, nom=String((f&&f.nom)||'').trim()||'?';
  if(F)return {cle:typeof firmKey==='function'?firmKey(F.id):F.id,nom:String(F.nom||'').trim()||nom};
  var C=typeof jdFirmeCanon==='function'?jdFirmeCanon(nom):null;
  return C&&C.id?{cle:C.cle,nom:C.nom}:{cle:'n:'+nom,nom:nom};
}
/* ── Ce que la page lit ── */
function cy2ParFirme(K){
  var m={}, l=[];
  K.lignes.forEach(function(x){
    var Fi=cy2Firme(x.f), n=Fi.cle;
    if(!m[n]){m[n]={nom:Fi.nom,comptes:0,total:0,gammes:[],lignes:[]};l.push(m[n])}
    var F=m[n];F.comptes+=x.l.n;F.total+=x.total;F.lignes.push(x);
    if(x.f.gamme&&F.gammes.indexOf(x.f.gamme)<0)F.gammes.push(x.f.gamme);
  });
  return l.sort(function(a,b){return b.total-a.total||b.comptes-a.comptes||a.nom.localeCompare(b.nom)});
}
function cy2Donnees(){
  var C=panierCalc(), data=C.data, L=data.cycles.liste;
  // Le taux de Before 30 s'il est réglé, sans toucher à son espace ; sinon 1 € = 1,13345 $.
  var taux=Number(((data.before30)||{}).taux)||B30_TAUX_DEFAUT;
  var eco=0, nRes=0, nAct=0, nActivables=0, pack=false;
  C.lignes.forEach(function(x){
    var p=Number(x.o.plein)||0; if(p>x.pu)eco+=(p-x.pu)*x.l.n*x.mois;
    // Un reset ou une activation ne se compte que si la taille en a un prix (sinon rien ne se paie).
    if(Number(x.o.reset)>0)nRes+=(Number(x.l.resets)||0)*x.l.n;
    if(Number(x.o.activation)>0){nActivables+=x.l.n;nAct+=Number(x.l.actives)||0}
    if(x.pack)pack=true;
  });
  var plan=L.length>1?L.map(function(c){var K=c.id===C.P.id?C:panierCalc(c);return {c:c,K:K,F:cy2ParFirme(K)}}):[];
  return {C:C,data:data,L:L,taux:taux,recur:C.lignes.some(function(x){return x.f.recurrent}),F:cy2ParFirme(C),plan:plan,
    eco:eco,nRes:nRes,nAct:nAct,nActivables:nActivables,pack:pack,
    nFormules:C.lignes.filter(function(x){return x.f.recurrent}).length};
}

/* ── Les boutons de la page ── */
function cy2QteHTML(cle,n,moins,plus,lab,cls,max,tipPlus){
  return '<div class="cy2-q'+(cls?' '+cls:'')+'" role="group" aria-label="'+cy2E(lab)+'">'
    +'<button type="button" class="m" aria-label="Un de moins" onclick="'+moins+'"'+(n>0?'':' disabled')+' data-cy="'+cy2E(cle)+':m">'+cy2Ico('moins')+'</button>'
    +'<b>'+n+'</b>'
    +'<button type="button" class="p" aria-label="Un de plus" onclick="'+plus+'"'+(max!=null&&n>=max?' disabled':'')+(tipPlus?' data-tip="'+cy2E(tipPlus)+'"':'')+' data-cy="'+cy2E(cle)+':p">'+cy2Ico('plus')+'</button></div>';
}
/* « Ajouter des comptes », « Voir les prop firms » : le titre des prop firms, sous la barre collante (sans donner le focus à la
   recherche : au téléphone, le clavier s'ouvrirait). */
function cy2AllerFirmes(){cy2Aller('cy2-pf-h')}
/* Vider le panier : une fenêtre de la maison d'abord (la ligne d'origine vidait sans demander). */
async function cy2Vider(){
  var C=panierCalc(); if(!C.lignes.length)return;
  if(typeof jdConfirmer==='function'&&!await jdConfirmer({titre:'Vider « '+C.P.nom+' » ?',
    texte:cy2Pl(C.lignes.length,'ligne')+' · '+cy2Pl(C.comptes,'compte')+' · '+simFmt(C.net)+' quittent ce cycle. Les autres cycles ne bougent pas.',
    ok:'Vider le panier',danger:true}))return;
  simVider();
}
/* Une ligne repliable : un vrai bouton (aria-expanded, aria-controls), sa tuile d'icône grise, son titre, ce qu'elle cache en
   chiffres (em) et son chevron ; ce qui l'explique dans sa bulle et pour un lecteur d'écran (aria-describedby). */
function cy2DisHTML(o){
  var d=o.tip?o.ctrl+'-d':'';
  return '<button type="button" class="cy2-dis'+(o.cls?' '+o.cls:'')+'" id="'+o.ctrl+'-b" aria-expanded="'+!!o.ouvert+'" aria-controls="'+o.ctrl+'"'
      +(d?' aria-describedby="'+d+'" data-tip="'+cy2E(o.tip)+'"':'')+' onclick="'+o.clic+'" data-cy="'+cy2E(o.cy)+'">'
      +'<span class="cy2-dis-i" aria-hidden="true">'+o.ico+'</span>'
      +'<span class="cy2-dis-t"><b>'+cy2E(o.titre)+'</b>'+(o.em?'<em>'+o.em+'</em>':'')+'</span>'
      +(o.apres||'')+cy2Ico('chevron','cy2-dis-ch')
    +'</button>'+(d?'<span class="cy2-sr" id="'+d+'">'+cy2E(o.tip)+'</span>':'');
}
// Ouverte ou fermée : le choix gardé sur l'appareil, sinon l'état par défaut.
function cy2Ouvert(cle,defaut){return typeof CY2.prefs[cle]==='boolean'?CY2.prefs[cle]:!!defaut}
function cy2Dis(cle){
  var ouvert=!CY2.vu[cle];
  CY2.prefs[cle]=ouvert;
  try{localStorage.setItem('jd-cy2',JSON.stringify({add:CY2.prefs.add,autres:CY2.prefs.autres}))}catch(e){}
  renderSim();
  if(ouvert)cy2Deplie(cle==='add'?'cy2-add':'cy2-pf-autres');
}
// Le contenu qui vient de s'ouvrir paraît en douceur (rien en mouvement réduit).
function cy2Deplie(id){
  if(cy2Calme())return;var e=document.getElementById(id);if(!e||e.hidden)return;
  e.classList.remove('cy2-ouvre');void e.offsetWidth;e.classList.add('cy2-ouvre');
  clearTimeout(e._cy2O);e._cy2O=setTimeout(function(){e.classList.remove('cy2-ouvre')},700);
}

/* ══ L'en-tête de la page ══ */
function cy2TeteHTML(D){
  var dit='Compose tes vagues d’achats, une à une : les prix viennent du comparateur et se mettent à jour tout seuls, abonnements, resets et activations compris.';
  return '<header class="cy2-tete"><div class="cy2-tete-t"><span class="cy2-sur">Prop firms</span><h1 class="cy2-tt" data-tip="'+cy2E(dit)+'">Cycles</h1>'
    +'<p class="cy2-sr">'+dit+'</p></div>'
    +'<div class="cy2-tete-a"><button type="button" class="cy2-b2" onclick="switchView(\'comparateur\')">'+cy2Ico('comparer')+'<span>Le comparateur</span></button></div></header>';
}

/* ══ La barre collante : le sommaire et le total du cycle ══
   La partie lue est marquée après chaque rendu (cy2SommMarquer) : elle n'est pas écrite dans le HTML, qui ne change donc pas
   quand on défile. */
function cy2DockHTML(D){
  var P=CY2_PARTIES.filter(function(p){return p[0]!=='tous'||D.L.length>1});
  CY2.parties=P;
  var C=D.C, vide=!C.lignes.length, nom=String(C.P.nom||'Cycle');
  var lab=nom+' : '+(vide?'vide':cy2Pl(C.comptes,'compte')+', '+simFmt(C.net))+' — revenir au cycle';
  return '<div class="cy2-dock" id="cy2-dock" data-casse="non"><div class="cy2-dock-b">'
    +'<nav class="cy2-somm" aria-label="Les parties de la page"><i class="cy2-somm-pil" aria-hidden="true"></i>'
      // le nom de chaque partie est le libellé qu'on voit (le long, ou le court au téléphone : display:none retire l'autre)
      +P.map(function(p){return '<button type="button" data-nav="'+p[0]+'" aria-controls="'+p[1]+'" onclick="cy2Aller(\''+p[1]+'\')" data-cy="nav:'+p[0]+'">'
        +'<span class="cy2-somm-l">'+cy2E(p[2])+'</span><span class="cy2-somm-c">'+cy2E(p[3])+'</span></button>'}).join('')
    +'</nav>'
    +'<button type="button" class="cy2-dock-tot" onclick="cy2Aller(\'cy2-salle\')" data-cy="dock:tot" aria-label="'+cy2E(lab)+'">'
      +'<b>'+cy2E(nom)+'</b>'+(vide?'':'<em>'+cy2Pl(C.comptes,'compte')+'</em>')
      +'<span class="cy2-dock-v" data-v="'+(vide?'0':C.net.toFixed(2))+'">'+(vide?'vide':simFmt(C.net))+'</span></button>'
  +'</div></div>';
}

/* ══ Le pupitre ══ */
function cy2PastillesHTML(D){
  var L=D.L, act=D.data.cycles.actif;
  return '<div class="cyc-bar">'
    +'<span class="cyc-lbl">Cycles</span>'
    +'<div class="cyc-tabs" role="group" aria-label="Les cycles">'
    +L.map(function(c){
      var K=c.id===D.C.P.id?D.C:panierCalc(c), on=c.id===act;
      // le nombre de comptes du cycle affiché est dans la barre collante et dans le pupitre : la pastille garde son montant
      return '<button type="button" class="cyc-t'+(on?' on':'')+'" aria-pressed="'+on+'" data-cid="'+cy2E(c.id)+'" '
        +'onclick="simCycleAller(\''+cy2Js(c.id)+'\')" data-tip="Glisser pour déplacer · Alt+← → au clavier">'
        +'<b>'+cy2E(c.nom)+'</b>'
        +'<em>'+(K.comptes?simFmt(K.net):'vide')+'</em>'
      +'</button>';
    }).join('')
    +'</div>'
    +'<span class="cyc-act">'
      +'<button type="button" class="cyc-add" onclick="simCycleAjouter()" data-tip="Composer une nouvelle vague d’achats">+ Cycle</button>'
      +'<button type="button" class="cyc-ic" aria-label="Renommer" data-tip="Renommer ce cycle" onclick="simCycleRenommer(\''+cy2Js(act)+'\')">'+cy2Ico('crayon')+'</button>'
      +(L.length>1?'<button type="button" class="cyc-ic ko" aria-label="Supprimer" data-tip="Supprimer ce cycle" onclick="simCycleSupprimer(\''+cy2Js(act)+'\')">'+cy2Ico('poubelle')+'</button>':'')
    +'</span></div>';
}
/* Où va l'argent : la barre de tout le cycle partagée par firme (des segments pleins et gris, séparés : un coût n'est ni un
   gain ni une perte), puis une puce par firme — son logo, son nom, sa part ; le détail (comptes, montant) dans sa bulle et
   pour un lecteur d'écran. Six firmes au plus, au-delà cinq et « +N autres firmes ». */
function cy2CompoHTML(D){
  var C=D.C, F=D.F, tot=C.net||1;
  var vis=F.length>6?F.slice(0,5):F, reste=F.slice(vis.length);
  var spec='<div class="cy2-spec" aria-hidden="true">'+F.map(function(f,i){
    return '<i data-k="'+cy2E(f.nom)+'" style="flex:'+Math.max(.012,f.total/tot).toFixed(4)+';--k:'+i+'"></i>'}).join('')+'</div>';
  var dit=function(f){return f.nom+' · '+cy2Pl(f.comptes,'compte')+' · '+simFmt(f.total)+' · '+cy2Pct(f.total/tot*100)+' du cycle'};
  var puce=function(f,i){var t=dit(f);
    return '<span class="cy2-co-c" data-k="'+cy2E(f.nom)+'" data-v="'+f.total.toFixed(2)+'" data-tip="'+cy2E(t)+'" style="--k:'+i+'">'
      +'<span class="cy2-co-lo" aria-hidden="true">'+cy2LogoNom(f.nom,'cy2-lg')+'</span>'
      +'<span class="cy2-co-n" aria-hidden="true">'+cy2E(f.nom)+'</span><b aria-hidden="true">'+cy2Pct(f.total/tot*100)+'</b>'
      +'<span class="cy2-sr">'+cy2E(t)+'</span></span>'};
  var r=reste.reduce(function(a,f){return {total:a.total+f.total,comptes:a.comptes+f.comptes}},{total:0,comptes:0});
  var tR=reste.map(dit).join(' ; ');
  return '<div class="cy2-co">'
    +'<span class="cy2-lab">Où va l’argent<em>'+cy2Pl(F.length,'prop firm')+'</em></span>'
    +spec
    +'<div class="cy2-co-lg">'+vis.map(puce).join('')
      +(reste.length?'<span class="cy2-co-c autres" data-v="'+r.total.toFixed(2)+'" data-tip="'+cy2E(tR)+'" style="--k:'+vis.length+'">'
        +'<span class="cy2-co-lo" aria-hidden="true"><span class="jd-flogo cy2-lg cy2-sig">+'+reste.length+'</span></span>'
        +'<span class="cy2-co-n" aria-hidden="true">'+cy2Pl(reste.length,'autre firme','autres firmes')+'</span><b aria-hidden="true">'+cy2Pct(r.total/tot*100)+'</b>'
        +'<span class="cy2-sr">'+cy2E(tR)+'</span></span>':'')
    +'</div></div>';
}
/* L'addition : un ticket qui tombe juste — les comptes (au prix public, moins les codes promo), la remise, les resets, les
   activations, la TVA, le total ; chaque montant porte sa valeur (data-v). Ce qui vaut zéro tient en une ligne grise. */
function cy2AdditionHTML(D){
  var C=D.C, R=[], zero=[];
  var ligne=function(dt,dd,v,o){o=o||{};
    return '<div class="cy2-add-r'+(o.cls?' '+o.cls:'')+'"><dt>'+dt+(o.sous?'<span class="cy2-add-s">'+o.sous+'</span>':'')+(o.viz||'')+'</dt>'
      +'<dd data-v="'+(Number(v)||0).toFixed(2)+'">'+dd+'</dd></div>'};
  var sous=[];
  if(D.eco>=1)sous.push('au prix public '+simFmt(C.brut+D.eco)+' · codes promo <b class="cy2-add-eco">−'+simFmt(D.eco)+'</b>');
  if(D.nFormules)sous.push('dont '+cy2Pl(D.nFormules,'ligne')+' au mois');
  R.push(ligne(cy2E(cy2Pl(C.comptes,'compte'))+(D.pack?' · tarif de pack':''),simFmt(C.brut),C.brut,{sous:sous.join(' · ')}));
  if(C.remise>0)R.push(ligne('Remise','−'+simFmt(C.remise),-C.remise));
  if(!(C.remise>0)&&!(D.eco>=1))zero.push('aucun code promo');
  if(D.nRes)R.push(ligne('Resets · '+D.nRes+' prévu'+(D.nRes>1?'s':''),simFmt(C.resets),C.resets));else zero.push('aucun reset prévu');
  if(D.nActivables)R.push(ligne('Activations · '+D.nAct+' sur '+D.nActivables,C.activ?simFmt(C.activ):'—',C.activ,
    {viz:typeof apProg==='function'?apProg(D.nAct/D.nActivables,{t:'neu',h:6,cls:'cy2-add-pg'}):''}));
  else zero.push('sans frais d’activation');
  if(C.tva>0){R.push(ligne('Hors taxes',simFmt(C.ht),C.ht,{cls:'ht'}));R.push(ligne('TVA',simFmt(C.tva),C.tva))}else zero.push('sans TVA');
  if(!D.recur)zero.push('achat unique, sans abonnement');
  R.push(ligne('Total'+(D.recur?' · sur '+cy2Pl(C.P.mois,'mois','mois'):''),simFmt(C.net),C.net,{cls:'t'}));
  var z=zero.join(' · ');
  return '<dl class="cy2-add-l">'+R.join('')+'</dl>'+(z?'<p class="cy2-add-n">'+cy2E(z.charAt(0).toUpperCase()+z.slice(1))+'</p>':'');
}
function cy2SalleHTML(D){
  var C=D.C, P=C.P, vide=!C.lignes.length;
  // le nom du cycle en mot géant : sa taille suit sa longueur (--n), il tient toujours dans le pupitre
  var nomM=String(P.nom||'Panier'), mot='<i class="cy2-s-mot" aria-hidden="true" style="--n:'+Math.max(4,nomM.length)+'">'+cy2E(nomM)+'</i>';
  var rail='<div class="cy2-s-rail">'+cy2PastillesHTML(D)+'</div>';
  var lab='<span class="cy2-s-lab">'+cy2E(P.nom)+(vide?' · vide':' · ce qu’il te coûte')+(C.tva?'<em>TTC</em>':'')+'</span>';
  if(vide){
    var pas=[['firme','Choisis une prop firm','et sa formule, plus bas : les prix sont ceux du comparateur.'],
      ['tailles','Une taille, puis +','chaque + ajoute un compte de cette taille au cycle.'],
      ['addition','L’addition se fait seule','abonnements, resets, activations et TVA compris, en dollars et en euros.']];
    return '<section class="cy2-salle t-vide" id="cy2-salle" data-casse="non" aria-label="'+cy2E('Ton cycle : '+P.nom)+'">'+mot+rail
      +'<div class="cy2-s-haut">'
        +'<div class="cy2-s-g">'+lab
          +'<b class="cy2-s-titre">Ton panier est vide</b>'
          +'<span class="cy2-s-sous">Choisis une prop firm plus bas, une taille, puis monte la quantité avec + : le total de ce cycle se compose sous tes yeux.</span>'
          +'<span class="cy2-s-act"><button type="button" class="cy2-b1" onclick="cy2AllerFirmes()" data-cy="aller">'+cy2Ico('bas')+'<span>Voir les prop firms</span></button></span>'
        +'</div>'
        +'<div class="cy2-s-d">'
          +'<div class="cy2-pas">'+pas.map(function(e,i){return '<div class="cy2-pa" style="--k:'+i+'"><span class="cy2-pa-i">'+cy2Ico(e[0])+'</span><b>'+e[1]+'</b><em>'+e[2]+'</em></div>'}).join('')+'</div>'
        +'</div>'
      +'</div></section>';
  }
  // ≈ en euros, et la durée des abonnements à côté (un cycle qui en a)
  var mois=D.recur?'<span class="cy2-s-sur">· sur</span>'
      +'<span class="cy2-q petit cy2-q-mois" role="group" aria-label="Durée des abonnements" data-tip="Durée des abonnements">'
        +'<button type="button" class="m" aria-label="Un mois de moins" onclick="simSetMois('+(P.mois-1)+')"'+(P.mois>1?'':' disabled')+' data-cy="mois:m">'+cy2Ico('moins')+'</button>'
        +'<b>'+cy2Pl(P.mois,'mois','mois')+'</b>'
        +'<button type="button" class="p" aria-label="Un mois de plus" onclick="simSetMois('+(P.mois+1)+')"'+(P.mois<24?'':' disabled')+' data-cy="mois:p">'+cy2Ico('plus')+'</button></span>':'';
  var g='<div class="cy2-s-g">'+lab
    +'<b class="cy2-s-tot" data-v="'+C.net.toFixed(2)+'">'+simFmt(C.net)+'</b>'
    +'<span class="cy2-s-eur"><span>≈ '+eurC(C.net/D.taux)+'</span>'+mois+'</span>'
    +'<span class="cy2-s-sous"><b>'+C.comptes+'</b> compte'+(C.comptes>1?'s':'')+' chez <b>'+D.F.length+'</b> prop firm'+(D.F.length>1?'s':'')+'</span>'
    +(D.eco>=1?'<span class="cy2-s-eco">'+cy2Ico('code')+'<span><b>'+simFmt(D.eco)+'</b> économisés grâce aux codes promo</span></span>':'')
    +'<span class="cy2-s-act"><button type="button" class="cy2-b1" onclick="cy2AllerFirmes()" data-cy="aller">'+cy2Ico('plus')+'<span>Ajouter des comptes</span></button></span>'
  +'</div>';
  // à droite : qui le paie (la cagnotte, ta poche : reinvest.js), puis où va l'argent
  var d='<div class="cy2-s-d">'+(typeof rvCouvHTML==='function'?rvCouvHTML(D):'')+cy2CompoHTML(D)+'</div>';
  // L'addition, repliée (les postes qui ne valent pas zéro, en chiffres de rien : leur nom)
  var ouvert=cy2Ouvert('add',false);CY2.vu.add=ouvert;
  var postes=['Comptes'];
  if(D.eco>=1)postes.push('codes promo');if(C.remise>0)postes.push('remise');if(C.resets>0)postes.push('resets');
  if(C.activ>0)postes.push('activations');if(C.tva>0)postes.push('TVA');
  var add=cy2DisHTML({cy:'dis:add',ctrl:'cy2-add',cls:'plat',ico:cy2Ico('addition'),titre:'L’addition',em:cy2E(postes.join(', ')),ouvert:ouvert,clic:"cy2Dis('add')"})
    +'<div class="cy2-add" id="cy2-add" role="region" aria-labelledby="cy2-add-b"'+(ouvert?'':' hidden')+'>'+cy2AdditionHTML(D)+'</div>';
  return '<section class="cy2-salle" id="cy2-salle" data-casse="non" aria-label="'+cy2E('Ton cycle : '+P.nom)+'">'+mot+rail
    +'<div class="cy2-s-haut">'+g+d+'</div>'
    +add
  +'</section>';
}

/* ══ Le panier ══ */
function cy2LigneHTML(x,i,C){
  var k=cy2Js(x.l.firm), o=cy2Js(x.l.offre), cle='li:'+x.l.firm+':'+x.l.offre;
  var det=[simFmt(x.pu)+(x.f.recurrent?'/mois':'')+' le compte'];
  if(x.pack)det.push('tarif de pack');
  if(x.f.recurrent&&x.mois>1)det.push(x.mois+' mois');
  if(x.remise)det.push('−'+simFmt(x.remise));
  if(x.resets)det.push(simFmt(x.resets)+' de resets');
  if(x.activ)det.push(simFmt(x.activ)+' d’activation');
  if(x.tva)det.push('TVA '+simFmt(x.tva));
  var part=C.net>0?x.total/C.net*100:0;
  // sa part du cycle : la piste d'Apple, grise (un coût n'est ni un gain ni une perte)
  var piste=typeof apProg==='function'?apProg(part/100,{t:'neu',h:6}):'<span></span>';
  var fN=cy2Firme(x.f).nom;   // la firme sous son nom officiel, comme sa carte
  return '<div class="cy2-li" style="'+cy2Teinte(x.f.nom)+';--k:'+i+'" data-cy-l="'+cy2E(x.l.firm+'|'+x.l.offre)+'">'
    +'<span class="cy2-li-lg">'+cy2LogoNom(x.f.nom,'cy2-lg')+'</span>'
    +'<div class="cy2-li-n"><b>'+cy2E(fN)+'</b><span>'+(x.f.gamme?cy2E(x.f.gamme)+' · ':'')+cy2K(x.o.taille)+'</span></div>'
    +'<div class="cy2-li-pa" aria-hidden="true">'+piste+'<em>'+cy2Pct(part)+' du cycle</em></div>'
    +cy2QteHTML(cle,x.l.n,'simQte(\''+k+'\',\''+o+'\',-1)','simQte(\''+k+'\',\''+o+'\',1)','Comptes '+fN+' '+cy2K(x.o.taille),'')
    +'<div class="cy2-li-p"><b>'+simFmt(x.total)+'</b><span>'+det.join(' · ')+'</span></div>'
    +'<button type="button" class="cy2-x" aria-label="Retirer '+cy2E(fN+' '+cy2K(x.o.taille))+' du panier" data-tip="Retirer du panier" '
      +'onclick="simQte(\''+k+'\',\''+o+'\',-99)" data-cy="'+cy2E(cle)+':x">'+cy2Ico('x')+'</button>'
  +'</div>';
}
function cy2PanHTML(D){
  var C=D.C; if(!C.lignes.length)return '';
  return '<section class="cy2-pan" id="cy2-pan" data-casse="non">'
    +'<header class="cy2-st"><span class="cy2-st-i">'+cy2Ico('panier')+'</span>'
      +'<div class="cy2-st-t"><h2>Dans le panier</h2><em>'+cy2E(C.P.nom)+' · '+cy2Pl(C.lignes.length,'ligne')+' · '+cy2Pl(C.comptes,'compte')+'</em></div>'
      +'<button type="button" class="cy2-b2 danger" onclick="cy2Vider()" data-cy="vider">'+cy2Ico('poubelle')+'<span>Vider le panier</span></button></header>'
    +'<div class="cy2-lis">'+C.lignes.map(function(x,i){return cy2LigneHTML(x,i,C)}).join('')+'</div>'
  +'</section>';
}

/* ══ Les prop firms ══ */
// Le titre, et la recherche (une capsule comme celle du comparateur : un champ texte, la loupe, × pour effacer, Échap aussi).
function cy2TeteFirmesHTML(D){
  var n=simGroupes(D.C.cat).length, q=CY2.q||'';
  return '<header class="cy2-st cy2-st-pf" id="cy2-pf-h"><span class="cy2-st-i">'+cy2Ico('firme')+'</span>'
    +'<div class="cy2-st-t"><h2 class="cy2-tt" data-tip="Ce que tu détiens déjà chez chacune, puis ce que tu composes · prix du comparateur">Les prop firms</h2>'
      +'<em>'+cy2Pl(n,'firme')+'<span class="cy2-sr"> · ce que tu détiens déjà chez chacune, puis ce que tu composes · prix du comparateur</span></em></div>'
    +'<div class="cy2-cherche" role="search">'+cy2Ico('loupe','cy2-cherche-i')
      +'<input type="text" role="searchbox" data-cy="pf:q" placeholder="Rechercher une prop firm" aria-label="Rechercher une prop firm" aria-controls="sim-cartes" '
        +'autocomplete="off" spellcheck="false" enterkeyhint="search" value="'+cy2E(q)+'" oninput="cy2Cherche(this.value)" onkeydown="cy2ChercheTouche(event)">'
      +'<button type="button" class="cy2-cherche-x" aria-label="Effacer la recherche" data-cy="pf:qx" onclick="cy2ChercheEffacer()"'+(q?'':' hidden')+'>'+cy2Ico('x')+'</button>'
    +'</div></header>';
}
/* Le code officiel de la taille choisie (verre doré, un clic le copie) ; « Code à venir » quand la remise
   relevée n'a pas encore de code public. */
function cy2CodeHTML(f,o){
  if(!o||!f.cpf||typeof cpfPfPlan!=='function')return '';
  var r=cpfPfPlan(f.cpf); if(!r)return '';
  var t=(r.p.tailles||[]).find(function(x){return +x.t===o.taille});
  if(!t||typeof cpfPromoActive!=='function'||!cpfPromoActive(t))return '';
  if(!t.code)return '<span class="cy2-avenir">'+cy2Ico('code')+(t.codeCache?'Code à venir':'Remise sans code')+(t.remise?' · −'+cy2E(String(t.remise).replace('%','\u00A0%')):'')+'</span>';
  return (typeof cpfCode==='function'?cpfCode(t.code,t.remise?'−'+t.remise+' déjà déduit':'',t):'')
    +(t.remise?'<span class="cy2-rem">−'+cy2E(String(t.remise).replace('%','\u00A0%'))+' déjà déduit</span>':'');
}
function cy2CarteHTML(g,i,C,PARC){
  var pc=PARC.de(g.nom);
  var S=simSelOf(g), f=S.f, o=f.offres.find(function(x){return x.id===S.o});
  var ligne=C.P.lignes.find(function(x){return x.firm===S.k&&x.offre===S.o});
  var n=ligne?ligne.n:0, x=C.lignes.find(function(y){return y.l===ligne});
  var siennes=C.lignes.filter(function(y){return g.gammes.some(function(gg){return gg.k===y.l.firm})});
  var totalF=siennes.reduce(function(a,y){return a+y.total},0), nF=siennes.reduce(function(a,y){return a+y.l.n},0);
  var pu=o?((n>=SIM_PACK&&Number(o.prix5)>0)?Number(o.prix5):Number(o.prix)):0;
  var nomJ=cy2Js(g.nom), kJ=cy2Js(S.k), oJ=cy2Js(S.o);
  var site=(typeof cpfPfSite==='function'&&cpfPfSite(g.nom,g.gammes))||(typeof pfSite==='function'?pfSite(g.nom):'');
  // D'où vient le prix : la formule du comparateur (le code, s'il y en a un, a sa pastille juste au-dessus), sinon la
  // note saisie d'une gamme déliée.
  var plan=f.cpf&&typeof cpfPfPlan==='function'?cpfPfPlan(f.cpf):null, code=cy2CodeHTML(f,o);
  var note=plan?'Prix du comparateur : formule '+plan.p.nom+' chez '+plan.f.nom+(code?'':', prix public')+'.':f.note;
  var logo=typeof cpfPfLogoHTML==='function'?cpfPfLogoHTML(g.nom,g.gammes,'cy2-f-lg'):'';
  var type=f.recurrent?'Abonnement mensuel':'Achat unique';
  // Ce que tu détiens déjà chez elle (le carnet de comptes, pas le panier).
  var actifs=pc?pc.actifs:0;
  var chips=pc&&pc.total?[pc.phases.challenge?['c',cy2Pl(pc.phases.challenge,'challenge')]:null,pc.phases.funded?['f',pc.phases.funded+' financé'+(pc.phases.funded>1?'s':'')]:null,
    pc.passes?['p',pc.passes+' validé'+(pc.passes>1?'s':'')]:null,pc.crames?['x',pc.crames+' cramé'+(pc.crames>1?'s':'')]:null].filter(Boolean):[];
  var spec=function(l,v){return '<div><dt>'+l+'</dt><dd>'+v+'</dd></div>'};
  // Les formules : un rail jusqu'à trois noms courts, une liste maison au-delà (même place, même hauteur).
  var liste=g.gammes.length>3||g.gammes.reduce(function(a,gg){return a+String(gg.f.gamme||'').length},0)>30;
  var gam=liste
    ?'<div class="cy2-f-gam liste"><select class="cy2-sel" aria-label="Type de compte" onchange="simPick(\''+nomJ+'\',this.value,null)">'+g.gammes.map(function(gg){
        return '<option value="'+cy2E(gg.k)+'"'+(gg.k===S.k?' selected':'')+'>'+cy2E(gg.f.gamme||'Gamme unique')+'</option>'}).join('')+'</select>'
      +'<em>'+cy2Pl(g.gammes.length,'formule')+'</em>'+cy2Ico('menu','cy2-f-chev')+'</div>'
    :'<div class="cy2-f-gam'+(g.gammes.length>1?'':' seule')+'" role="group" aria-label="Formule">'+g.gammes.map(function(gg){
        var on=gg.k===S.k;
        return '<button type="button" class="'+(on?'on':'')+'" aria-pressed="'+on+'" onclick="simPick(\''+nomJ+'\',\''+cy2Js(gg.k)+'\',null)" data-cy="gam:'+cy2E(gg.k)+'">'+cy2E(gg.f.gamme||'Gamme unique')+'</button>'}).join('')+'</div>';
  var tailles=f.offres.length?'<div class="cy2-tls" role="group" aria-label="Tailles">'+f.offres.map(function(of,j){
      var li=C.P.lignes.find(function(y){return y.firm===S.k&&y.offre===of.id}), on=of.id===S.o;
      return '<button type="button" class="cy2-tl'+(on?' on':'')+(li&&li.n?' pris':'')+'" style="--k:'+j+'" aria-pressed="'+on+'" '
        +'onclick="simPick(\''+nomJ+'\',\''+kJ+'\',\''+cy2Js(of.id)+'\')" data-cy="tl:'+cy2E(S.k+':'+of.id)+'" '
        +'aria-label="'+cy2E(cy2K(of.taille)+' · '+simFmt(Number(of.prix)||0)+(f.recurrent?' par mois':'')+(li&&li.n?' · '+cy2Pl(li.n,'compte')+' au panier':''))+'">'
        +'<b>'+cy2K(of.taille)+'</b><span class="px">'+simFmt(Number(of.prix)||0)+(f.recurrent?'<small>/mois</small>':'')+'</span>'
        +(li&&li.n?'<i class="cy2-tl-n" aria-hidden="true">'+li.n+'</i>':'')+'</button>';
    }).join('')+'</div>':'';
  var offre=o
    ?'<div class="cy2-f-of">'
        +'<div class="cy2-f-prix">'
          +'<div class="cy2-f-pu"><b class="px'+(note?' cy2-tt':'')+'"'+(note?' data-tip="'+cy2E(note)+'"':'')+'>'+simFmt(pu)+'</b>'+(Number(o.plein)>pu?'<s>'+simFmt(o.plein)+'</s>':'')
            +'<em>'+(f.recurrent?'par mois · par compte':'par compte')+(pu!==Number(o.prix)?' · tarif de pack':'')+'</em>'
            +(note?'<span class="cy2-f-note cy2-sr">'+cy2E(note)+'</span>':'')+'</div>'
          +cy2QteHTML('q:'+S.k+':'+S.o,n,'simQte(\''+kJ+'\',\''+oJ+'\',-1)','simQte(\''+kJ+'\',\''+oJ+'\',1)','Comptes '+g.nom+' '+cy2K(o.taille),'grand',null,n?'':'Ajoute un compte de cette taille au cycle')
        +'</div>'
        +'<p class="cy2-f-calc'+(n?'':' vide cy2-sr')+'">'+(n?n+' × '+simFmt(pu)+(x&&x.mois>1?' × '+x.mois+' mois':'')+(x&&(x.resets||x.activ)?' + options':'')+(x&&x.tva?' + TVA':'')+' = <b>'+simFmt(x?x.total:0)+'</b>':'Monte la quantité pour ajouter cette taille au cycle')+'</p>'
        +'<dl class="cy2-f-sp" data-carre>'
          +spec('Objectif',Number(o.objectif)?simFmt(o.objectif):'—')+spec('Perte max',Number(o.perteMax)?simFmt(o.perteMax):'—')
          +spec('Reset',Number(o.reset)?simFmt(o.reset):'—')+(Number(o.activation)?spec('Activation',simFmt(o.activation)):'')
        +'</dl>'
        +(n&&(Number(o.reset)>0||Number(o.activation)>0)
          ?'<div class="cy2-f-opt">'
            +(Number(o.reset)>0?'<div class="cy2-f-o"><span>Resets par compte</span>'+cy2QteHTML('rs:'+ligne.id,ligne.resets||0,'simSetResets(\''+cy2Js(ligne.id)+'\','+((ligne.resets||0)-1)+')','simSetResets(\''+cy2Js(ligne.id)+'\','+((ligne.resets||0)+1)+')','Resets par compte','petit')+'</div>':'')
            +(Number(o.activation)>0?'<div class="cy2-f-o"><span>Comptes activés</span>'+cy2QteHTML('ac:'+ligne.id,ligne.actives||0,'simSetActives(\''+cy2Js(ligne.id)+'\','+((ligne.actives||0)-1)+')','simSetActives(\''+cy2Js(ligne.id)+'\','+((ligne.actives||0)+1)+')','Comptes activés','petit',n)+'</div>':'')
          +'</div>':'')
      +'</div>'
    :'<div class="cy2-f-vide">Aucune taille enregistrée pour cette formule</div>';
  // data-cy-g : les noms de ses formules, pour la recherche
  return '<article class="cy2-f cpx-rv'+(siennes.length?' on':'')+'" data-casse="non" data-cy-f="'+cy2E(g.nom)+'" data-cy-g="'+cy2E(g.gammes.map(function(gg){return gg.f.gamme||''}).filter(Boolean).join(' · '))+'" style="'+cy2Teinte(g.nom)+';--r:'+i+'">'
    +'<header class="cy2-f-h">'
      +(logo||'<span class="cy2-f-lg sig">'+cy2E(cy2Sigle(g.nom))+'</span>')
      +'<div class="cy2-f-t'+(g.nom.length>17?' long':'')+'"><b>'+cy2E(g.nom)+'</b><span>'+type+'</span></div>'
      +(site?'<a class="cy2-f-site" href="'+cy2E(site)+'" target="_blank" rel="noopener noreferrer" data-tip="Ouvrir le site de '+cy2E(g.nom)+'" aria-label="Le site de '+cy2E(g.nom)+'">'+cy2Ico('lien')+'</a>':'')
    +'</header>'
    +'<div class="cy2-f-parc"><span class="cy2-f-n'+(actifs?'':' zero')+'"><b>'+actifs+'</b> compte'+(actifs>1?'s':'')+' en cours</span>'
      +'<span class="cy2-f-chips">'+(chips.length?chips.map(function(p){return '<i class="'+p[0]+'">'+p[1]+'</i>'}).join(''):'<i class="cy2-sr">Aucun compte chez elle</i>')+'</span></div>'
    +gam+tailles+offre
    +((code||(note&&!o))?'<div class="cy2-f-info">'+(note&&!o?'<p class="cy2-f-note">'+cy2E(note)+'</p>':'')+(code?'<div class="cy2-f-code">'+code+'</div>':'')+'</div>':'')
    +'<footer class="cy2-f-pied'+(siennes.length?'':' vide')+'">'
      +'<span class="cy2-f-pan">'+(siennes.length
        ?'<em>Dans ce cycle</em>'+siennes.map(function(y){return '<i>'+y.l.n+' × '+cy2K(y.o.taille)+(y.f.gamme&&g.gammes.length>1?' <u>'+cy2E(y.f.gamme)+'</u>':'')+'</i>'}).join('')
        :'<em>Rien chez '+cy2E(g.nom)+' dans ce cycle</em>')+'</span>'
      +'<b>'+(siennes.length?simFmt(totalF):'—')+'</b></footer>'
  +'</article>';
}
/* Tes prop firms : celles du cycle affiché, celles où le membre a des comptes réels et celles du plan proposé ; un membre neuf,
   les trois mieux notées du comparateur. L'ensemble est FIGÉ pendant la visite (sa clé : la visite, le cycle affiché, le mode
   du tableau) : une firme ne saute jamais d'un groupe à l'autre sous le doigt. */
function cy2TesDe(D,G,PARC){
  var mode=typeof jdMode==='function'?jdMode():'', cle=CY2.visite+'|'+D.C.P.id+'|'+mode;
  if(CY2.tes&&CY2.tes.cle===cle)return CY2.tes;
  var X=null;try{X=typeof rvCalc==='function'?rvCalc(D):null}catch(e){}
  var noms={}, n=0, mieux=false;
  G.forEach(function(g){
    var ks=g.gammes.map(function(x){return x.k});
    var dansCycle=D.C.lignes.some(function(x){return ks.indexOf(x.l.firm)>=0});
    var pc=PARC&&PARC.de?PARC.de(g.nom):null;
    // le plan proposé, seulement quand il propose des tranches : sans cagnotte, il garde une firme en vue (P.choix) sans rien
    // proposer — un membre neuf voit alors « Les mieux notées », pas une firme sortie d'un plan qui n'est pas à l'écran
    var plan=!!(X&&X.P&&X.P.tranches.length&&X.P.choix.some(function(c){return ks.indexOf(c.x.k)>=0}));
    if(dansCycle||(pc&&pc.total>0)||plan){noms[g.nom]=1;n++}
  });
  if(!n){
    G.map(function(g){var F=null;try{F=typeof cpfPfTrouver==='function'?cpfPfTrouver(g.nom):null}catch(e){}
        return {nom:g.nom,n:F&&typeof cpfNoteFirme==='function'?(Number(cpfNoteFirme(F))||0):0}})
      .filter(function(z){return z.n>0}).sort(function(a,b){return b.n-a.n||a.nom.localeCompare(b.nom)}).slice(0,3)
      .forEach(function(z){noms[z.nom]=1;n++;mieux=true});
  }
  return CY2.tes={cle:cle,noms:noms,mieux:mieux};
}
/* Les cartes des prop firms : celles du comparateur du mode (demande de l'utilisateur, 19 octobre 2026 : le Swing et le
   Scalping ne se mêlent pas). Une gamme reliée au comparateur suit sa formule (cpfDuMode : en Swing, celles qui gardent la
   nuit, futures, forex et crypto ; en Scalping, sans les programmes du swing seul, et le forex et la crypto seulement chez qui
   y a un compte, cyMarcheVu) ; une gamme saisie à la main suit sa firme. Le panier, lui, garde tout ce qu'il contient.
   Deux groupes (31 octobre 2026) : « Tes prop firms » ouvertes, « Les autres prop firms » repliées derrière une bande ; chacun
   dans l'ordre de simGroupes. Toutes les cartes restent dans la page (le groupe replié est seulement hidden). */
function cy2CartesHTML(D){
  var C=D.C, PARC=simParc();
  var G=simGroupes(C.cat).map(function(g){
    var Gm=g.gammes.filter(function(x){return cyGammeDuMode(x.f)});
    return Gm.length===g.gammes.length?g:Gm.length?{nom:g.nom,gammes:Gm}:null;
  }).filter(Boolean);
  var T=cy2TesDe(D,G,PARC), tes=[], autres=[], nomsA=[];
  G.forEach(function(g,i){var h=cy2CarteHTML(g,i,C,PARC);if(T.noms[g.nom])tes.push(h);else{autres.push(h);nomsA.push(g.nom)}});
  var ouvert=cy2Ouvert('autres',!tes.length);CY2.vu.autres=ouvert;
  var tipT=T.mieux?'Les trois meilleurs scores Minotor du comparateur, en attendant tes propres comptes'
    :'Celles de ce cycle, celles où tu as des comptes et celles du plan proposé';
  var ap=nomsA.slice(0,6).map(function(nom){return '<span class="cy2-pf-alo">'+cy2LogoNom(nom,'cy2-lg')+'</span>'}).join('');
  return (tes.length
      ?'<div class="cy2-pf-gt" id="cy2-pf-gt"><b class="cy2-tt" data-tip="'+cy2E(tipT)+'">'+(T.mieux?'Les mieux notées':'Tes prop firms')+'</b><em>'+cy2Pl(tes.length,'firme')+'</em><span class="cy2-sr">'+cy2E(tipT)+'</span></div>'
        +'<div class="cy2-pf-g" id="cy2-pf-tes">'+tes.join('')+'</div>'
      :'')
    +(autres.length
      ?cy2DisHTML({cy:'pf:autres',ctrl:'cy2-pf-autres',cls:'bande cy2-pf-tg',ico:cy2Ico('firme'),titre:tes.length?'Les autres prop firms':'Toutes les prop firms',
          em:cy2E(cy2Pl(autres.length,'firme')),ouvert:ouvert,clic:"cy2Dis('autres')",apres:ap?'<span class="cy2-pf-ap" aria-hidden="true">'+ap+'</span>':''})
        +'<div class="cy2-pf-gt autres" id="cy2-pf-gta" hidden><b>'+(tes.length?'Les autres prop firms':'Toutes les prop firms')+'</b><em></em></div>'
        +'<div class="cy2-pf-g" id="cy2-pf-autres"'+(ouvert?'':' hidden')+'>'+autres.join('')+'</div>'
      :'')
    +'<p class="cy2-pf-rien" hidden><span>Aucune prop firm ne s’appelle « <b class="cy2-pf-rien-q"></b> »</span>'
      +'<button type="button" class="cy2-b2" onclick="cy2VersComparateur()" data-cy="pf:cpf">'+cy2Ico('comparer')+'<span>Le comparateur</span></button></p>';
}

// Une gamme du catalogue a-t-elle sa place dans le mode du tableau de bord ? (plan : sa formule du comparateur, déjà lue)
// En Scalping, le forex et la crypto seulement pour un membre qui a un compte chez une firme de ce marché (cpfMarchesMembre).
function cyMarcheVu(f){
  if(!f||typeof cpfMarcheDe!=='function'||cpfMarcheDe(f)==='futures')return true;
  if(typeof cpfModeTableau==='function'&&cpfModeTableau()==='swing')return true;
  return typeof cpfMarchesMembre!=='function'||!!cpfMarchesMembre()[cpfMarcheDe(f)];
}
function cyGammeDuMode(g,plan){
  if(typeof cpfDuMode!=='function'||!g)return true;
  var r=plan!==undefined?plan:(g.cpf&&typeof cpfPfPlan==='function'?cpfPfPlan(g.cpf):null);
  if(r)return cpfDuMode(r.f,r.p)&&cyMarcheVu(r.f);
  // Une gamme qui n'est pas reliée à une formule : là où sa firme a des comptes (une firme inconnue du comparateur, partout)
  var F=typeof cpfPfTrouver==='function'?cpfPfTrouver(g.nom):null;
  return !F||typeof cpfFirmeDuMode!=='function'||(cpfFirmeDuMode(F)&&cyMarcheVu(F));
}

/* ── La recherche : le nom de la firme et de ses formules, sans accents ni majuscules ; rien n'est redessiné ── */
function cy2Cherche(v){CY2.q=String(v||'');cy2Filtrer()}
function cy2ChercheEffacer(){
  CY2.q='';var i=document.querySelector('#cy2-pf-h .cy2-cherche input');if(i)i.value='';
  cy2Filtrer();if(i)try{i.focus({preventScroll:true})}catch(e){}
}
function cy2ChercheTouche(e){
  if(e.key!=='Escape')return;
  var i=e.target;if(!i||!i.value)return;
  e.preventDefault();e.stopPropagation();cy2ChercheEffacer();
}
function cy2VersComparateur(){
  try{if(typeof cpf==='object'&&cpf&&CY2.q.trim())cpf.q=CY2.q.trim()}catch(e){}
  switchView('comparateur');
}
/* Les cartes qui répondent : pendant une recherche, les deux groupes montrent leurs cartes trouvées (le repli est ignoré), un
   groupe sans résultat se tait ; rien → « Aucune prop firm… » et le comparateur. Appelée après chaque rendu. */
function cy2Filtrer(){
  var host=document.getElementById('sim-cartes');if(!host||!host.querySelector('.cy2-f'))return;
  var q=cy2Norm(CY2.q), mots=q?q.split(' '):[];
  var gT=document.getElementById('cy2-pf-tes'), gA=document.getElementById('cy2-pf-autres'), tg=document.getElementById('cy2-pf-autres-b'),
    tT=document.getElementById('cy2-pf-gt'), tA=document.getElementById('cy2-pf-gta'), rien=host.querySelector('.cy2-pf-rien');
  var n=0, nT=0, nA=0;
  host.querySelectorAll('.cy2-f').forEach(function(c){
    var hay=cy2Norm((c.getAttribute('data-cy-f')||'')+' '+(c.getAttribute('data-cy-g')||''));
    var ok=!mots.length||mots.every(function(m){return hay.indexOf(m)>=0});
    if(c.hidden===ok)c.hidden=!ok;
    if(ok){n++;if(gT&&gT.contains(c))nT++;else nA++}
  });
  var cherche=mots.length>0, set=function(e,h){if(e&&e.hidden!==h)e.hidden=h};
  // le titre de « Tes prop firms » compte ce qui répond pendant une recherche (comme celui des autres), ses firmes sinon
  var emT=tT&&tT.querySelector('em'), tT_=cherche?nT+' trouvée'+(nT>1?'s':''):cy2Pl(gT?gT.querySelectorAll('.cy2-f').length:0,'firme');
  if(emT&&emT.textContent!==tT_)emT.textContent=tT_;
  if(cherche){
    set(gT,!nT);set(tT,!nT);set(gA,!nA);set(tg,true);
    set(tA,!nA||!gT);if(tA&&!tA.hidden){var em=tA.querySelector('em');if(em)em.textContent=nA+' trouvée'+(nA>1?'s':'')}
  }else{
    set(gT,false);set(tT,false);set(tg,false);set(tA,true);set(gA,!CY2.vu.autres);
  }
  if(rien){set(rien,!(cherche&&!n));if(!rien.hidden){var b=rien.querySelector('.cy2-pf-rien-q');if(b)b.textContent=CY2.q.trim()}}
  set(document.querySelector('#cy2-pf-h .cy2-cherche-x'),!CY2.q);
  // le nombre de résultats, dit à un lecteur d'écran (une fois la frappe posée)
  if(CY2.qDit!==q){CY2.qDit=q;clearTimeout(CY2.qT);
    if(q)CY2.qT=setTimeout(function(){cy2Annoncer(n?cy2Pl(n,'prop firm'):'Aucune prop firm','cy2-pf-n')},350)}
}

/* ══ Tous tes cycles (deux cycles ou plus) ══
   Une ligne par cycle — l'ouvrir, ses firmes, ses comptes, sa remise, sa piste, son total — et, sous chaque tranche, son état
   (reinvest.js, rvTrancheLigneHTML : sa date, « À lancer »…, « C'est acheté », « Clore »). Le seul tableau des cycles. */
function cy2PlanHTML(D){
  if(!D.plan.length)return '';
  var X=null;try{X=typeof rvCalc==='function'?rvCalc(D):null}catch(e){}
  var tot=0, cpt=0, mx=0;
  D.plan.forEach(function(x){tot+=x.K.net;cpt+=x.K.comptes;mx=Math.max(mx,x.K.net)});
  var lignes=D.plan.map(function(x,i){
    var on=x.c.id===D.C.P.id, o=X&&X.T?X.T.liste.find(function(z){return z.c.id===x.c.id}):null;
    var logos=x.F.slice(0,5).map(function(f){return '<span class="cy2-pl-fi" style="'+cy2Teinte(f.nom)+'">'+cy2LogoNom(f.nom,'cy2-lg')+'<i>×'+f.comptes+'</i></span>'}).join('')
      +(x.F.length>5?'<span class="cy2-pl-plus">+'+(x.F.length-5)+'</span>':'');
    return '<div class="cy2-pl-r'+(on?' on':'')+(o?' tr':'')+'" style="--k:'+i+'">'
      +'<button type="button" class="cy2-pl-go" onclick="cy2Ouvrir(\''+cy2Js(x.c.id)+'\')" aria-pressed="'+on+'" data-cy="pl:'+cy2E(x.c.id)+'"><b>'+cy2E(x.c.nom)+'</b><em>'+(on?'Affiché':'Ouvrir')+'</em></button>'
      +'<span class="cy2-pl-f">'+(logos||'<em>aucun compte</em>')+'</span>'
      +'<span class="cy2-pl-n">'+cy2Pl(x.K.comptes,'compte')+'</span>'
      +'<span class="cy2-pl-rm">'+(x.K.remise?'−'+simFmt(x.K.remise):'—')+'</span>'
      // ce que le cycle coûte face au plus cher : la piste d'Apple, grise
      +(typeof apProg==='function'?apProg(mx>0?x.K.net/mx:0,{t:'neu',h:6,cls:'cy2-pl-b'}):'<span class="cy2-pl-b"></span>')
      +'<b class="cy2-pl-v">'+simFmt(x.K.net)+'</b>'
      +(o&&typeof rvTrancheLigneHTML==='function'?rvTrancheLigneHTML(o,X):'')
    +'</div>';
  }).join('');
  var tip='Chaque cycle garde ses comptes de son côté : seule cette liste les additionne. Une tranche est un cycle créé par le plan proposé, payé par ta cagnotte.';
  return '<section class="cy2-pl cpx-rv" id="cy2-plan" data-casse="non" aria-labelledby="cy2-plan-t">'
    +'<header class="cy2-st"><span class="cy2-st-i">'+cy2Ico('plan')+'</span><div class="cy2-st-t"><h2 class="cy2-tt" id="cy2-plan-t" data-tip="'+cy2E(tip)+'">Tous tes cycles</h2>'
      +'<em class="cy2-sr">'+cy2E(tip)+'</em></div></header>'
    +'<div class="cy2-pl-th" aria-hidden="true"><span>Cycle</span><span>Ce qu’il contient</span><span>Comptes</span><span>Remise</span><span></span><span>Total</span></div>'
    +'<div class="cy2-pl-l">'+lignes+'</div>'
    +'<footer class="cy2-pl-t"><span>Total</span><em>'+cy2Pl(D.plan.length,'cycle')+' · '+cy2Pl(cpt,'compte')+'</em><b>'+simFmt(tot)+'</b></footer>'
  +'</section>';
}
// Ouvrir un cycle depuis « Tous tes cycles » : il s'affiche, et la page remonte à son pupitre.
function cy2Ouvrir(id){
  var d=getUserData()||{}, deja=!!(d.cycles&&d.cycles.actif===id);
  Promise.resolve(deja?null:simCycleAller(id)).then(function(){cy2Aller('cy2-salle')});
}

/* ══ Le rendu ══ */
function cy2Poser(el,cle,h){
  if(!el)return false;
  if(CY2.sig[cle]===h&&(h===''||el.firstChild))return false;
  el.innerHTML=h;CY2.sig[cle]=h;return true;
}
// Le geste qu'on vient de faire : sa clé (pour lui rendre le focus, et le curseur d'un champ) et sa place à l'écran (pour que
// la page ne saute pas quand le panier, au-dessus, gagne ou perd une ligne).
function cy2Repere(){
  var a=document.activeElement, cle=a&&a.getAttribute&&a.getAttribute('data-cy'), sel=null;
  if(cle&&a.tagName==='INPUT'){try{sel=[a.selectionStart,a.selectionEnd]}catch(e){}}
  var r=CY2.ancre&&Date.now()-CY2.ancre.t<4000?CY2.ancre:null;
  return {focus:cle||null,el:a,sel:sel,ancre:r};
}
function cy2Rendre(){
  var vue=document.getElementById('view-sim'), hero=document.getElementById('sim-hero'), cartes=document.getElementById('sim-cartes'), recap=document.getElementById('sim-recap');
  if(!vue||!hero||!cartes)return;
  var entree=CY2.entree;CY2.entree=false;
  // une visite : le sommaire repart du cycle, la recherche est vide, « Tes prop firms » se recalculent
  if(entree){CY2.visite++;CY2.cour='cycle';CY2.q='';CY2.qDit=''}
  var D=cy2Donnees();
  var rep=cy2Repere();
  vue.classList.add('cy2-on');
  cy2Regions(vue);
  var c1=document.getElementById('sim-cycles'), c2=document.getElementById('sim-panier');
  if(c1&&c1.innerHTML)c1.innerHTML='';if(c2&&c2.innerHTML)c2.innerHTML='';
  var avant=CY2.actif, change=!!avant&&avant!==D.C.P.id&&D.L.some(function(c){return c.id===avant});
  var totAvant=CY2.tot[D.C.P.id];
  // Le premier chapitre (#sim-hero) : l'en-tête, la barre collante, le cycle, le panier, « Scinder ou fusionner », le titre
  // des prop firms ; les cartes ; le second chapitre (#sim-recap) : la cagnotte, le plan, « Où réinvestir », tous tes cycles.
  var rvT=typeof rvTranchesHTML==='function'?rvTranchesHTML(D):'', rvH=typeof rvHautHTML==='function'?rvHautHTML(D):'';
  var maj={
    hero:cy2Poser(hero,'hero',cy2TeteHTML(D)+cy2DockHTML(D)+cy2SalleHTML(D)+cy2PanHTML(D)+rvT+cy2TeteFirmesHTML(D)),
    cartes:cy2Poser(cartes,'cartes',cy2CartesHTML(D)),
    recap:cy2Poser(recap,'recap',rvH+cy2PlanHTML(D))
  };
  if(maj.hero)cy2LierSalle(hero);
  if(maj.recap&&recap&&typeof rvLier==='function')rvLier(recap,entree);
  cy2Filtrer();
  cy2Reveler(entree);
  var calme=cy2Calme(), dit=function(){return D.C.P.nom+' : '+(D.C.comptes?cy2Pl(D.C.comptes,'compte')+', '+simFmt(D.C.net):'vide')};
  if(!entree&&(change||(totAvant!=null&&Math.abs(totAvant-D.C.net)>.004)))cy2Annoncer(dit());
  if(!calme&&maj.hero){
    if(entree)cy2Animer(vue,'cy2-anim',2800,hero,null);
    else if(change){
      var L=D.L.map(function(c){return c.id}), dir=L.indexOf(D.C.P.id)>L.indexOf(avant)?'d':'g';
      cy2Animer(vue,'cy2-tourne cy2-tourne-'+dir,1100,hero,CY2.tot[avant]);
    }else if(totAvant!=null&&Math.abs(totAvant-D.C.net)>.004){
      var t=hero.querySelector('.cy2-s-tot');if(t)cy2Compter(t,totAvant,D.C.net,520,0);
      var dv=hero.querySelector('.cy2-dock-v');if(dv&&totAvant>0&&D.C.net>0)cy2Compter(dv,totAvant,D.C.net,520,0);
      var tb=hero.querySelector('.cy2-dock-tot');if(tb){tb.classList.remove('flash');void tb.offsetWidth;tb.classList.add('flash')}
      cy2Flash(rep.ancre);
    }
  }
  CY2.actif=D.C.P.id;CY2.tot[D.C.P.id]=D.C.net;CY2.rendu=Date.now();
  // Le focus revient au même geste (et au même endroit du texte dans la recherche), la page reste où elle était.
  if(rep.focus){var b=vue.querySelector('[data-cy="'+rep.focus.replace(/"/g,'\\"')+'"]');
    if(b&&!b.disabled&&b!==rep.el){try{b.focus({preventScroll:true})}catch(e){}if(rep.sel&&b.setSelectionRange)try{b.setSelectionRange(rep.sel[0],rep.sel[1])}catch(e){}}
    else if(b&&b.disabled){var q=b.closest('.cy2-q');var o=q&&q.querySelector('button:not([disabled])');if(o)try{o.focus({preventScroll:true})}catch(e){}}}
  if(rep.ancre&&(maj.hero||maj.cartes||maj.recap)){
    var e=vue.querySelector('[data-cy="'+rep.ancre.cle.replace(/"/g,'\\"')+'"]')||(rep.ancre.f?vue.querySelector('[data-cy-f="'+rep.ancre.f.replace(/"/g,'\\"')+'"]'):null);
    if(e){var dy=cy2Haut(e)-rep.ancre.top;if(Math.abs(dy)>1)window.scrollBy(0,dy)}
  }
  CY2.ancre=null;
  // La barre : le pouce sur la partie lue, posé sans glisser ; la barre collée ou non.
  cy2SommMarquer(CY2.cour,true);cy2Suivre();
}
// La place d'un élément à l'écran (offsetTop ignore les transformations des animations d'arrivée).
function cy2Haut(el){var y=0;for(var e=el;e;e=e.offsetParent)y+=e.offsetTop;return y-(window.scrollY||0)}
// Le geste sous le doigt ou la souris, retenu juste avant le clic (pas dans la barre collante : elle ne bouge pas avec la page).
function cy2Viser(t){
  if(!t||t.closest('#cy2-dock')){CY2.ancre=null;return}
  var f=t.closest('[data-cy-f]');
  CY2.ancre={cle:t.getAttribute('data-cy'),top:cy2Haut(t),f:f?f.getAttribute('data-cy-f'):'',t:Date.now()};
}
document.addEventListener('pointerdown',function(e){
  var t=e.target&&e.target.closest&&e.target.closest('#view-sim [data-cy]');
  if(!t){CY2.ancre=null;return}
  cy2Viser(t);
},true);
document.addEventListener('keydown',function(e){
  if(e.key!=='Enter'&&e.key!==' ')return;
  var t=document.activeElement;if(!t||!t.closest||!t.closest('#view-sim [data-cy]'))return;
  cy2Viser(t);
},true);

/* ══ La barre collante : aller à une partie, suivre la lecture ══ */
// La place d'un élément dans la page, sans ses décalages d'entrée : la mise en page seule.
function cy2DocY(el){var y=0;while(el){y+=el.offsetTop||0;el=el.offsetParent}return y}
// Ce que la barre collée occupe en haut de l'écran (une partie visée s'arrête dessous).
function cy2DockBas(){var d=document.getElementById('cy2-dock');if(!d||!d.offsetParent)return 120;return (parseFloat(getComputedStyle(d).top)||0)+d.offsetHeight}
function cy2Aller(id){
  var s=document.getElementById(id);if(!s)return;
  var p=(CY2.parties||CY2_PARTIES).find(function(x){return x[1]===id});
  // le sommaire montre tout de suite la partie visée (le défilement doux ne le fait pas passer par celles d'entre deux)
  if(p){CY2.cour=p[0];cy2SommMarquer(p[0]);CY2.navJusqua=performance.now()+(cy2Calme()?60:1100);setTimeout(cy2Suivre,cy2Calme()?80:1150)}
  // une plaque pas encore parue paraît d'emblée, à sa place
  var pl=s.classList.contains('cpx-rv')?s:s.closest('.cpx-rv');
  if(pl&&!pl.classList.contains('vu')){pl.classList.add('vu','deja');CY2.vus[pl.getAttribute('data-cy-f')||pl.id]=1}
  window.scrollTo({top:Math.max(0,cy2DocY(s)-cy2DockBas()-14),behavior:cy2Calme()?'auto':'smooth'});
}
/* La partie qu'on lit : la dernière dont le haut est passé sous la barre (en bas de la page, la dernière) ; la barre collée
   garde son voile (.cy2-colle). */
function cy2Suivre(){
  if(typeof currentView!=='undefined'&&currentView!=='sim')return;
  var dock=document.getElementById('cy2-dock');if(!dock||!dock.offsetParent)return;
  var rd=dock.getBoundingClientRect(), top=parseFloat(getComputedStyle(dock).top)||0, colle=(window.scrollY||0)>2&&rd.top<=top+1;
  if(dock.classList.contains('cy2-colle')!==colle)dock.classList.toggle('cy2-colle',colle);
  // le total de la barre se range tant que le grand total du pupitre se voit (sous la barre, ou plus bas que l'écran, il revient)
  var gt=document.querySelector('#cy2-salle .cy2-s-tot,#cy2-salle .cy2-s-titre'), rg=gt&&gt.getBoundingClientRect(), vu=!!rg&&rg.height>0&&rg.bottom>rd.bottom&&rg.top<innerHeight;
  if(dock.classList.contains('cy2-tot-vu')!==vu)dock.classList.toggle('cy2-tot-vu',vu);
  if(performance.now()<CY2.navJusqua)return;
  var bas=cy2DockBas()+56, P=CY2.parties||CY2_PARTIES, cur=P[0][0], der=null;
  P.forEach(function(S){var e=document.getElementById(S[1]);if(!e)return;der=S[0];if(e.getBoundingClientRect().top<=bas)cur=S[0]});
  if(der&&window.scrollY>40&&innerHeight+window.scrollY>=document.documentElement.scrollHeight-6)cur=der;
  if(cur!==CY2.cour){CY2.cour=cur;cy2SommMarquer(cur)}
}
/* Le pouce glisse sous la partie lue (aria-current) ; la première pose est immédiate ; au téléphone, le rail défile pour
   la garder en vue. */
function cy2SommMarquer(id,imm){
  var nav=document.querySelector('#cy2-dock .cy2-somm');if(!nav)return;
  var on=nav.querySelector('[data-nav="'+id+'"]')||nav.querySelector('[data-nav]'), pil=nav.querySelector('.cy2-somm-pil');
  nav.querySelectorAll('[data-nav]').forEach(function(b){var k=b===on;b.classList.toggle('on',k);if(k)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')});
  if(!pil||!on||!on.offsetWidth)return;
  if(imm)pil.classList.remove('pret');
  pil.style.width=on.offsetWidth+'px';pil.style.transform='translateX('+on.offsetLeft+'px)';pil.style.opacity='1';
  if(!pil.classList.contains('pret')&&!cy2Calme())requestAnimationFrame(function(){requestAnimationFrame(function(){if(pil.isConnected)pil.classList.add('pret')})});
  if(nav.scrollWidth>nav.clientWidth+1){var c=on.offsetLeft-(nav.clientWidth-on.offsetWidth)/2;
    if(Math.abs(nav.scrollLeft-c)>2)nav.scrollTo({left:Math.max(0,c),behavior:cy2Calme()||!pil.classList.contains('pret')?'auto':'smooth'})}
}
(function(){
  var raf=0, suivre=function(){if(raf)return;raf=requestAnimationFrame(function(){raf=0;try{cy2Suivre()}catch(e){}})};
  window.addEventListener('scroll',suivre,{passive:true});
  window.addEventListener('resize',function(){try{cy2SommMarquer(CY2.cour,true)}catch(e){}suivre()},{passive:true});
})();

/* ══ Ce qu'entend un lecteur d'écran : deux régions polies, posées une fois hors des hôtes redessinés ══ */
function cy2Regions(vue){
  if(!vue)return;
  ['cy2-annonce','cy2-pf-n'].forEach(function(id){if(document.getElementById(id))return;
    var a=document.createElement('div');a.id=id;a.className='cy2-sr';a.setAttribute('role','status');a.setAttribute('aria-live','polite');a.setAttribute('aria-atomic','true');vue.appendChild(a)});
}
function cy2Annoncer(t,id){
  var a=document.getElementById(id||'cy2-annonce');if(!a)return;
  clearTimeout(a._cy2T);a.textContent='';a._cy2T=setTimeout(function(){a.textContent=t},60);
}

/* Les liens du pupitre : une puce de « Où va l'argent » allume son segment (les autres segments passent à leur teinte sombre,
   jamais d'opacité). Plus de halo qui suit la souris (le style Apple). */
function cy2LierSalle(hero){
  var s=hero.querySelector('#cy2-salle');if(!s)return;
  var allume=function(k,on){s.querySelectorAll('.cy2-spec i,.cy2-co-c').forEach(function(e){if(e.getAttribute('data-k')===k)e.classList.toggle('lie',on)})};
  s.querySelectorAll('.cy2-co-c[data-k],.cy2-spec i[data-k]').forEach(function(e){
    e.addEventListener('pointerenter',function(){s.classList.add('vise');allume(e.getAttribute('data-k'),true)});
    e.addEventListener('pointerleave',function(){s.classList.remove('vise');allume(e.getAttribute('data-k'),false)});
  });
  // Le cycle affiché reste en vue dans le rail quand les pastilles débordent (au téléphone).
  var tabs=s.querySelector('.cyc-tabs'), on=tabs&&tabs.querySelector('.cyc-t.on');
  if(tabs&&on&&tabs.scrollWidth>tabs.clientWidth+2)tabs.scrollLeft=Math.max(0,on.offsetLeft-(tabs.clientWidth-on.offsetWidth)/2);
}
/* Les plaques paraissent quand on les voit (IntersectionObserver → .vu) ; celles déjà vues ne rejouent pas.
   Le crochet .cpx-rv est celui des guides du comparateur : les tests de la maison font paraître .cpx-rv. */
function cy2Reveler(entree){
  var L=document.querySelectorAll('#view-sim .cy2-f.cpx-rv,#view-sim .cy2-pl.cpx-rv,#view-sim .rv-pl.cpx-rv,#view-sim .rv-salle.cpx-rv');
  var calme=cy2Calme()||!('IntersectionObserver' in window);
  if(!CY2.io&&!calme)CY2.io=new IntersectionObserver(function(es){
    var vus=es.filter(function(x){return x.isIntersecting}).map(function(x){return x.target});
    vus.sort(function(a,b){var p=a.getBoundingClientRect(),q=b.getBoundingClientRect();return p.top-q.top||p.left-q.left});
    vus.forEach(function(el,i){CY2.io.unobserve(el);cy2Voir(el,i*80)});
  },{rootMargin:'0px 0px -6% 0px',threshold:.06});
  var H=window.innerHeight, rang=0;
  L.forEach(function(el){
    if(el.classList.contains('vu'))return;
    var k=el.getAttribute('data-cy-f')||el.id;
    if(calme||CY2.vus[k]&&!entree){el.classList.add('vu','deja');CY2.vus[k]=1;return}
    var r=el.getBoundingClientRect();
    if(entree&&r.top<H&&r.bottom>0){cy2Voir(el,380+(rang++)*80);return}
    if(r.top<H*0.94&&r.bottom>0){cy2Voir(el,(rang++)*60);return}
    CY2.io.observe(el);
  });
}
function cy2Voir(el,delai){
  var k=el.getAttribute('data-cy-f')||el.id;CY2.vus[k]=1;
  el.style.setProperty('--d',Math.round(delai||0)+'ms');
  // .vu fait paraître ; .cy2-a joue l'arrivée (un test qui ne pose que .vu voit la plaque tout de suite).
  el.classList.add('vu','cy2-a');
  clearTimeout(el._cy2T);el._cy2T=setTimeout(function(){if(el.isConnected){el.classList.remove('cy2-a');el.classList.add('fini')}},(delai||0)+1700);
  // la cagnotte compte jusqu'à sa valeur quand elle paraît (reinvest.js)
  if(typeof rvVu==='function')try{rvVu(el,delai||0)}catch(e){}
}
/* L'arrivée (entrée sur la page) et le changement de cycle (le pupitre glisse dans le sens du cycle choisi) : le mouvement
   d'Apple — les barres poussent, les pistes se remplissent, les chiffres comptent, le panier arrive en fondu. */
function cy2Animer(vue,cls,duree,hero,de){
  var C=cls.split(' ');
  vue.classList.remove('cy2-anim','cy2-tourne','cy2-tourne-d','cy2-tourne-g');void vue.offsetWidth;
  C.forEach(function(c){vue.classList.add(c)});
  clearTimeout(vue._cy2A);vue._cy2A=setTimeout(function(){C.forEach(function(c){vue.classList.remove(c)})},duree);
  hero.querySelectorAll('.cy2-s-tot,.cy2-dock-v').forEach(function(t){
    var v=+t.getAttribute('data-v')||0;if(!(v>0))return;
    cy2Compter(t,de!=null?de:0,v,de!=null?650:1150,de!=null?60:180)});
}
function cy2Compter(el,de,a,D,delai){
  var fin=el.textContent, t0=0, moins=/^−/.test(fin);
  if(!isFinite(de)||!isFinite(a))return;
  var f=function(v){return (moins?'−':'')+simFmt(v)};
  el.textContent=f(de);
  clearTimeout(el._cy2C);
  el._cy2C=setTimeout(function(){requestAnimationFrame(function pas(t){
    if(!el.isConnected)return;
    if(!t0)t0=t;var k=Math.min(1,(t-t0)/D), e=1-Math.pow(1-k,3);
    el.textContent=k<1?f(de+(a-de)*e):fin;
    if(k<1)requestAnimationFrame(pas);
  })},delai||0);
}
/* Une quantité qui change : ce qu'elle touche s'allume un instant — la ligne du panier, ou le pied de la carte
   de la firme (ce qu'elle pèse dans le cycle). */
function cy2Flash(ancre){
  if(!ancre||!ancre.cle)return;
  var el=null, m=/^li:([^:]+):([^:]+)/.exec(ancre.cle);
  if(ancre.f)el=document.querySelector('#view-sim .cy2-f[data-cy-f="'+ancre.f.replace(/"/g,'\\"')+'"] .cy2-f-pied');
  else if(m)el=document.querySelector('#view-sim .cy2-li[data-cy-l="'+(m[1]+'|'+m[2]).replace(/"/g,'\\"')+'"]');
  if(!el)return;
  el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash');
  clearTimeout(el._cy2F);el._cy2F=setTimeout(function(){el.classList.remove('flash')},950);
}
/* Revenir à l'ancien thème : la page d'origine reprend ses blocs (#sim-hero n'est plus en display:contents). */
function cy2Nettoyer(){
  var vue=document.getElementById('view-sim');if(vue)vue.classList.remove('cy2-on','cy2-anim','cy2-tourne','cy2-tourne-d','cy2-tourne-g');
  CY2.sig={};CY2.actif='';CY2.cour='cycle';CY2.q='';CY2.qDit='';CY2.tes=null;
}

/* ══ Le branchement ══
   renderSim est remplacé dans le nouveau design ; l'ancien thème garde le sien. La suppression d'un cycle
   garde sa fenêtre maison (jdConfirmer) ; le cas « un seul cycle » passe par jdAlerte, avec un vrai titre. */
(function(){
  var oR=window.renderSim, oS=window.switchView, oD=window.simCycleSupprimer;
  if(typeof oR==='function')window.renderSim=function(){
    if(!cy2V2()){cy2Nettoyer();return oR.apply(this,arguments)}
    try{return cy2Rendre()}catch(e){console.warn('cycles',e);cy2Nettoyer();return oR.apply(this,arguments)}
  };
  if(typeof oS==='function')window.switchView=function(v){
    if(v==='sim'&&(typeof currentView==='undefined'||currentView!=='sim'))CY2.entree=true;
    return oS.apply(this,arguments);
  };
  if(typeof oD==='function')window.simCycleSupprimer=async function(id){
    var d=ensureSimShape(getUserData()||{});
    if(d.cycles.liste.length<2){
      if(typeof jdAlerte==='function')jdAlerte({titre:'Il faut au moins un cycle',texte:'Celui-ci se vide plutôt qu’il ne se supprime : « Vider le panier » le remet à zéro.',type:'info'});
      return;
    }
    return oD.apply(this,arguments);
  };
})();
