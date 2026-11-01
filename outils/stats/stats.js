/* ─── Les statistiques : « le cockpit », une seule page qui défile, au style d'Apple ───
   Choix de l'utilisateur : « refonte des statistiques, pas en termes de design mais d'ergonomie et de visibilité,
   c'est trop fouillis, et des statistiques hyper pertinentes pour le trading ». La matière est celle du site au style
   d'Apple (iOS 26 / macOS 26, choix de l'utilisateur du 13 octobre 2026) ; c'est l'ordre de lecture qui compte. La
   refonte du 31 octobre 2026 (« plus digeste, plus intuitive, plus compréhensible […] exceptionnelle ») range la page
   dans l'ordre des questions d'un trader de prop firm : où j'en suis, mes jours, mes comptes, mon argent, puis pourquoi.
   Un seul hôte, #st2, dessiné par st2Rendre (appelé par renderStats) :
     0. L'en-tête (header.st2-tete, il ne colle pas) : le titre, « Mes trades · Le marché » (outils/stats/marche-page.js),
        « Réel · Démo » ; puis la barre collée (.st2-dock) : la période (elle pilote toute la page), « Un mois », et le
        sommaire (L'essentiel, la carte des séances, les cinq rubriques) dans le sélecteur segmenté d'Apple : un clic mène
        à sa partie, et le pouce suit la lecture (choix de l'utilisateur, 25 octobre 2026 : « il faut appuyer sur des
        flèches pour aller à l'étape suivante, j'aime pas du tout » — plus d'onglets).
     1. L'essentiel, toujours en haut : le pupitre (#st2-verdict.st2-salle, le verre sombre du site et le mot géant de
        la période, le seul de la page, posé en bas de sa colonne de gauche) — le P&L de tes séances, son écart à la
        période jumelle, le verdict, « Dans ta poche » (l'argent réel, un clic y mène), la couverture, la courbe du cumul
        (la plus grosse baisse marquée) et le code-barres des journées — puis quatre chiffres clés ; puis le mot du coach
        (#st2-faire) : à faire à ta prochaine séance, à garder.
     2. La carte des séances (#st2-carte, la carte thermique d'avant le cockpit, revenue à la demande de l'utilisateur :
        « c'était la meilleure chose des statistiques ») : les chiffres de tes jours, une ligne par semaine, une case par
        jour, « Par jour de la semaine », la légende, ta semaine (rapSem : « Partager » publie la semaine montrée) et ta
        régularité.
     3. Les cinq rubriques l'une sous l'autre, une question chacune, ouverte par sa réponse en une phrase ; des blocs
        (.st2-bloc) qui commencent eux aussi par leur conclusion ; le détail se déplie.
          Comptes — « Où en sont mes comptes ? » : tes comptes un par un (leur P&L, leur fiche), ce qu'ils deviennent
            (anneaux d'Activité, depuis le début quand la période n'a rien tranché) et ta perte max du jour, par prop firm
            (le P&L de trading et l'argent réel, le seul bloc de la page), la règle de constance, la durée de vie, par taille ;
          Argent réel — « Qu'est-ce qui arrive vraiment dans ma poche ? » (outils/stats/argent.js, pas en vue Démo) :
            quatre chiffres qui se rejoignent (sur tes comptes, payouts reçus, dépenses, dans ta poche), tes payouts, jour
            après jour (recalé sur la période), où va ton argent ;
          Edge — « Ma façon de trader gagne-t-elle ? » : l'équation écrite en mots et ce qu'il faudrait pour ne plus perdre,
            long ou short, l'instrument, du brut au net (le rapprochement, le meilleur et le pire trade) ;
          Horaires — « Quand je gagne, quand je perds ? » : l'horloge (heure de Paris) et la règle d'arrêt, tes
            horaires de la Discipline tenus ou non, les jours d'annonce ;
          Erreurs — « Quelles erreurs me coûtent ? » : le classement chiffré (« Ajouter à ma Discipline »), le nombre
            de trades par séance et la place du trade, après une perte, les perdants qu'on laisse courir, la taille, la
            discipline, la note, plusieurs comptes le même jour.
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

/* ─── Les deux signes (refonte, étape 5 — cahier §4.4) ───
   Le souligné en pointillés (.st2-def) dit « une définition derrière ce mot » ; le ⓘ (st2Pq, posé dans le span.st2-tt-t qui
   porte la bulle) dit « une explication derrière ce titre ». ST2_DEF : chaque terme du jargon qui reste en vue — t, le terme
   (en gras dans sa bulle) ; d, sa définition en une phrase (160 caractères au plus) ; lx, sa fiche du dictionnaire
   (lexique.js ; '' sans fiche) ; f, ses formes en vue (une expression, sans tenir compte de la casse : st2Souligner). Le
   terme se souligne une fois par partie, jamais dans un bouton, une pastille, un titre ni ce qui ne se lit pas. */
var ST2_DEF={
  moyenne:{t:'Un trade en moyenne',d:'Ton P&amp;L divisé par ton nombre de trades : ce que vaut un trade, en moyenne (l’espérance).',lx:'esperance',f:'un trade en moyenne'},
  moyennej:{t:'Un jour en moyenne',d:'Ton P&amp;L divisé par ton nombre de jours tradés : ce que vaut un jour, en moyenne (l’espérance).',lx:'esperance',f:'un jour en moyenne'},
  pf:{t:'Profit factor',d:'Tes gains divisés par tes pertes. Au-dessus de 1, tu gagnes plus que tu ne perds.',lx:'profit-factor',f:'profit factor'},
  gagnants:{t:'Trades gagnants',d:'La part de tes trades qui finissent en gain (le taux de réussite).',lx:'win-rate',f:'trades gagnants'},
  pournepasperdre:{t:'Pour ne pas perdre',d:'Avec ton gain moyen et ta perte moyenne, la part de gagnants qui te met à $0.',lx:'ratio-gain-perte',f:'pour ne (?:pas|plus) perdre'},
  baisse:{t:'Plus grosse baisse',d:'De ton plus haut au creux qui suit, tous comptes, jour par jour. Ce n’est pas le drawdown d’un compte : il se lit dans sa fiche.',lx:'drawdown-perf',f:'plus grosse baisse'},
  jourvert:{t:'Jours verts',d:'Une date qui finit en gain, tous tes comptes additionnés.',lx:'journee-verte',f:'jours? verts?'},
  seance:{t:'Séance',d:'Un compte, un jour — ce que tu saisis dans « Saisir ma séance ».',lx:'',f:'séances?'},
  trade:{t:'Trade relevé',d:'Une entrée et sa sortie, relevées par ton CSV Tradovate ; copié sur des comptes linkés, il compte une fois et son argent additionne chaque compte.',lx:'comptes-lies',f:'trades? relevés?'},
  edge:{t:'Edge',d:'Ton avantage, ce que ta façon de trader gagne à la longue, par trade.',lx:'esperance',f:'edge'},
  brut:{t:'Brut, frais',d:'Le brut : avant les commissions ; le net : ce qui reste.',lx:'pnl-net',f:'brut'},
  long:{t:'Long',d:'Un trade à l’achat.',lx:'long',f:'longs?(?=\\s*·)'},
  short:{t:'Short',d:'Un trade à la vente.',lx:'short',f:'shorts?(?=\\s*·)'},
  revanche:{t:'Revanche',d:'Un trade pris moins de 2 minutes après un trade perdant.',lx:'revenge-trading',f:'revanche'},
  // (finition de la refonte, 1er novembre 2026) la base de la revanche, que le coach et le classement nomment
  froid:{t:'À froid',d:'Un trade pris 2 minutes ou plus après un trade perdant : le temps de souffler.',lx:'',f:'à froid'},
  dll:{t:'Perte max du jour',d:'La perte que ta firme t’autorise en un jour, compte par compte.',lx:'dll',f:'perte max du jour'},
  constance:{t:'Règle de constance',d:'La règle de ta firme : ton meilleur jour ne doit pas peser plus d’une part de ton gain.',lx:'regle-constance',f:'règle de constance'},
  payout:{t:'Payout',d:'L’argent que ta firme te verse depuis un compte financé.',lx:'payout',f:'payouts?'},
  garde:{t:'Gardé par les firmes',d:'La part de tes payouts que la firme garde (le partage des profits).',lx:'profit-split',f:'gardé par les firmes'},
  roi:{t:'Pour $1 dépensé',d:'Ce que tes payouts te rendent pour chaque dollar mis dans tes comptes.',lx:'roi',f:'pour\\s\\$1\\sdépensé'},
  poche:{t:'Dans ta poche',d:'Tes payouts reçus moins tes dépenses : l’argent vraiment sorti des comptes.',lx:'',f:'dans ta poche'},
  pnl:{t:'P&amp;L de trading',d:'Le résultat de tes séances sur tes comptes ; il ne sort qu’au payout.',lx:'pnl',f:'P&L de trading'},
  parfait:{t:'Jours parfaits',d:'Un jour où le bilan de ta Discipline a toutes ses cases cochées.',lx:'discipline',f:'jours? parfaits?'},
  taille:{t:'Taille de position',d:'Le nombre de contrats d’un trade.',lx:'sizing',f:'taille de position|ta taille'},
  serie:{t:'D’affilée',d:'Des jours (ou des trades) gagnants ou perdants à la suite.',lx:'serie',f:'d[’\']affilée'},
  fiable:{t:'Solide · À confirmer',d:'Solide : assez de cas et un écart net pour s’y fier. À confirmer : trop peu de cas pour s’y fier, à revoir. À surveiller : un écart pas encore net.',lx:'echantillon',f:'solide|à confirmer|à surveiller'},
  valides:{t:'Challenges validés',d:'La part de tes challenges terminés qui sont validés.',lx:'taux-validation',f:'challenges validés'},
  // (refonte, étape 10 — cahier §4.4 : aucune bulle sans signe) les libellés dont la bulle est une définition — une tuile, un
  // maillon, une puce —, sans forme f : la passe ne les cherche pas ailleurs, seul leur libellé se souligne (st2Cel(…, def),
  // st2Def(id, lab, true) et st2DefTip)
  lies:{t:'Comptes linkés',d:'Des comptes qui reçoivent les mêmes trades, copiés de l’un à l’autre.',lx:'comptes-lies',f:''},
  depenses:{t:'Dépenses',d:'Ce que tu mets de ta poche dans tes comptes : achats, resets, activations, abonnements.',lx:'',f:''},
  rythme:{t:'Rythme',d:'Le temps habituel entre deux payouts : l’écart médian entre leurs dates.',lx:'',f:''},
  frais:{t:'Frais',d:'Les commissions de tes trades, au barème de chaque firme : ce que coûte chaque contrat tradé.',lx:'frais',f:''},
  sansreleve:{t:'Séances sans relevé',d:'Des séances saisies sans CSV Tradovate : leur P&amp;L compte tel que tu l’as saisi.',lx:'',f:''},
  contrats:{t:'Contrats',d:'La somme des tailles de tes trades : un trade de 2 contrats en compte 2.',lx:'sizing',f:''},
  duree:{t:'Durée moyenne',d:'Le temps moyen en position, de l’entrée à la sortie.',lx:'',f:''},
  arret:{t:'La règle d’arrêt',d:'L’heure (de Paris) après laquelle tes trades perdent nettement, quand ceux d’avant gagnent.',lx:'',f:''},
  cpi:{t:'CPI',d:'L’inflation à la consommation aux États-Unis, publiée chaque mois.',lx:'cpi',f:''},
  ppi:{t:'PPI',d:'Les prix à la production aux États-Unis, publiés chaque mois.',lx:'ppi',f:''},
  nfp:{t:'NFP',d:'Les créations d’emplois aux États-Unis, publiées le premier vendredi du mois.',lx:'nfp',f:''},
  fomc:{t:'FOMC',d:'La réunion de la Fed qui décide de ses taux, et son compte rendu trois semaines plus tard.',lx:'fomc',f:''},
  // (le Swing, étape 9 du cahier : sa tuile en R)
  r:{t:'R',d:'1 R = ce que tu risquais à l’entrée, de ton prix d’entrée à ton stop. +0,8 R : une position te rapporte en moyenne 0,8 fois ce risque.',lx:'r-multiple',f:''}
};
/* Le nom d'un terme en texte (pour un aria-label) ; sa ligne de définition dans une bulle (st2-tt-d : « <b>Terme</b> : … »
   quand le titre de la bulle est un autre mot) ; sa fiche du dictionnaire, si elle existe. */
function st2DefNom(id){var x=ST2_DEF[id];return x?x.t.replace(/&amp;/g,'&'):''}
function st2DefLigne(id,nu){var x=ST2_DEF[id];if(!x)return '';
  return '<div class="st2-tt-d">'+(nu?x.d:/^[^:]{1,16} : /.test(x.d)?'<b>'+x.t+'</b>. '+x.d:'<b>'+x.t+'</b> : '+st2Min(x.d))+'</div>'}
function st2DefFiche(id){var x=ST2_DEF[id];return x&&x.lx&&(typeof dicoTerme!=='function'||dicoTerme(x.lx))?x.lx:''}
/* Un terme souligné. lab : sur un élément qui a déjà sa bulle (une tuile, une colonne, une ligne de liste), seul le libellé
   prend le souligné, sans rôle ni tabindex (l'élément entier est la cible ; sa bulle donne la définition d'abord). Sinon, un
   span autonome : tabindex=0, role=button, « Profit factor : définition », sa bulle (le terme en gras, sa définition). */
function st2Def(id,html,lab){
  if(!ST2_DEF[id])return html;
  if(lab)return '<span class="st2-def" data-def="'+id+'">'+html+'</span>';
  return '<span class="st2-def" tabindex="0" role="button" aria-label="'+a2E(st2DefNom(id)+' : définition')+'" data-def="'+id+'"'
    +st2Tip('<div class="a2-tt-h"><b>'+ST2_DEF[id].t+'</b></div>'+st2DefLigne(id,true))+'>'+html+'</span>';
}
/* La première fiche d'une cible (l'élément qui porte la bulle) : son propre terme, sinon le premier terme souligné qui en a une. */
function st2DefCible(el){
  if(!el)return '';
  var l=[].slice.call(el.querySelectorAll('.st2-def[data-def]'));if(el.hasAttribute&&el.hasAttribute('data-def'))l.unshift(el);
  for(var i=0;i<l.length;i++){var f=st2DefFiche(l[i].getAttribute('data-def'));if(f)return f}
  return '';
}
/* La passe des soulignés (st2Souligner), après chaque rendu : dans chaque partie de la page, la première fois qu'un terme de
   ST2_DEF se lit en vue (dans l'ordre de lecture), il se souligne — un span autonome dans une réponse ou une conclusion ; le
   libellé seul dans un élément qui a déjà sa bulle, dont la bulle reçoit la définition (sa bulle passe alors par la règle des
   280 caractères : trop longue, l'occurrence suivante est prise). Ce qu'un rang ou un détail cache est lu à part, après ce qui
   est en vue : un terme déjà souligné en vue ne l'est pas une seconde fois dans un rang ouvert. Jamais dans un titre, un
   bouton, une pastille, une capsule, ce qui ne se lit pas (aria-hidden, .st2-sr) ni dans une cible d'explication (ⓘ). */
var ST2_PARTS=['st2-verdict','st2-faire','st2-carte','st2-comptes','st2-argent','st2-edge','st2-quand','st2-erreurs'];
// (le mot du coach compte dans « L'essentiel », comme pour le sommaire : un terme souligné au pupitre ne l'est pas une seconde fois)
var ST2_DEF_AVEC={'st2-faire':'st2-verdict'};
var ST2_DEF_HORS='h1,h2,h3,h4,h5,h6,button,a,nav,svg,input,textarea,[role="button"],[role="tab"],[role="tooltip"],[aria-hidden="true"],'
  +'.st2-sr,.ap-badge,.st2-court,.st2-fi,.st2-hj,.st2-hg,.st2-sc,.st2-cb,.st2-s-mot,.st2-tt-t,.st2-def,.st2-pq-s';
var ST2_DEF_MAX=280, ST2_DEF_RE=null, ST2_DEF_IDS=null;
function st2DefRe(){
  if(ST2_DEF_RE)return ST2_DEF_RE;
  ST2_DEF_IDS=Object.keys(ST2_DEF).filter(function(k){return ST2_DEF[k].f});
  ST2_DEF_RE=new RegExp('(?<![\\p{L}])(?:'+ST2_DEF_IDS.map(function(k){return '('+ST2_DEF[k].f+')'}).join('|')+')(?![\\p{L}])','giu');
  return ST2_DEF_RE;
}
function st2TipLong(html){var d=document.createElement('div');d.innerHTML=html;return d.textContent.replace(/\s+/g,' ').trim().length}
/* La définition d'un terme fondue dans la bulle d'une cible : juste sous son titre (la définition d'abord, puis la lecture). */
function st2DefFondre(cible,id){
  var k=+cible.getAttribute('data-st'), h=ST2_TIPS[k];if(h==null||!ST2_DEF[id])return false;
  var x=ST2_DEF[id], n;
  if(/^<div class="a2-tt-h">/.test(h)&&(n=h.indexOf('</div>'))>0){
    var tete=h.slice(0,n+6), nu=st2TitreTxt(tete).toLowerCase().indexOf(st2DefNom(id).toLowerCase())===0;
    n=tete+st2DefLigne(id,nu)+h.slice(n+6);
  }else n='<div class="a2-tt-h"><b>'+x.t+'</b></div>'+st2DefLigne(id,true)+h;
  if(st2TipLong(n)>ST2_DEF_MAX)return false;
  ST2_TIPS[k]=n;return true;
}
function st2Souligner(racine){
  if(!racine)return;
  var parts=racine.id==='st2'?ST2_PARTS.map(function(i){return document.getElementById(i)}).filter(Boolean)
    :[racine.closest(ST2_PARTS.map(function(i){return '#'+i}).join(','))||racine];
  parts.forEach(function(P){
    var z=racine.id==='st2'?P:racine, vu={}, av=ST2_DEF_AVEC[P.id]&&document.getElementById(ST2_DEF_AVEC[P.id]);
    // ce qui est déjà souligné en vue dans la partie (les tuiles, la couverture, un bloc qu'on ne redessine pas)
    [P,av].forEach(function(Q){if(Q)Q.querySelectorAll('.st2-def[data-def]').forEach(function(e){if(!e.closest('[hidden]'))vu[e.getAttribute('data-def')]=1})});
    var zc=z.closest('[hidden]');
    if(zc&&P.contains(zc)){zc.querySelectorAll('.st2-def[data-def]').forEach(function(e){vu[e.getAttribute('data-def')]=1});st2SoulignerZone(z,vu,false);return}
    st2SoulignerZone(z,vu,true);
    // puis chaque partie cachée (un rang fermé, un détail), lue avec ce qui est en vue
    z.querySelectorAll('[hidden]').forEach(function(c){
      var q=c.parentElement&&c.parentElement.closest('[hidden]');if(q&&z.contains(q))return;
      var v2=Object.assign({},vu);c.querySelectorAll('.st2-def[data-def]').forEach(function(e){v2[e.getAttribute('data-def')]=1});
      st2SoulignerZone(c,v2,false)});
  });
}
function st2SoulignerZone(z,vu,sansCache){
  var re=st2DefRe(), L=[];
  var w=document.createTreeWalker(z,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT,{acceptNode:function(n){
    if(n.nodeType===1)return n.matches(ST2_DEF_HORS)||(sansCache&&n.hasAttribute('hidden'))?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_SKIP;
    return n.data.trim()?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT}});
  var n;while((n=w.nextNode()))L.push(n);
  L.forEach(function(t){
    re.lastIndex=0;var m, txt=t.data, coup=[];
    while((m=re.exec(txt))){
      var i=-1;for(var g=1;g<m.length;g++)if(m[g]!==undefined){i=g-1;break}
      var id=ST2_DEF_IDS[i];if(!id||vu[id])continue;
      coup.push({s:m.index,e:m.index+m[0].length,id:id});vu[id]=1;
    }
    if(!coup.length)return;
    var cible=t.parentElement.closest('[data-st]');if(cible&&!z.contains(cible)&&cible!==z)cible=null;
    // dans une cible qui a déjà sa bulle : le libellé seul, si la bulle reçoit la définition sans dépasser 280 caractères
    if(cible)coup=coup.filter(function(c){if(st2DefFondre(cible,c.id))return true;delete vu[c.id];return false});
    if(!coup.length)return;
    var f=document.createDocumentFragment(), a=0;
    coup.forEach(function(c){
      if(c.s>a)f.appendChild(document.createTextNode(txt.slice(a,c.s)));
      var s=document.createElement('span');s.className='st2-def st2-def-a';s.setAttribute('data-def',c.id);s.textContent=txt.slice(c.s,c.e);
      if(!cible){s.tabIndex=0;s.setAttribute('role','button');s.setAttribute('aria-label',st2DefNom(c.id)+' : définition');
        ST2_TIPS.push('<div class="a2-tt-h"><b>'+ST2_DEF[c.id].t+'</b></div>'+st2DefLigne(c.id,true));s.setAttribute('data-st',String(ST2_TIPS.length-1))}
      f.appendChild(s);a=c.e;
    });
    if(a<txt.length)f.appendChild(document.createTextNode(txt.slice(a)));
    t.parentNode.replaceChild(f,t);
  });
}

/* ─── Les rubriques : une question chacune (refonte, étape 2 : Tes comptes remontent juste après la carte ; « Résultat »
   se fond dans le pupitre et la carte) ─── */
var ST2_RUBS=[
  {id:'comptes',tab:'Comptes',q:'Où en sont mes comptes ?',ico:'compte'},
  // L'argent réel (outils/stats/argent.js, 25 octobre 2026) : les payouts reçus moins les dépenses ; jamais en vue Démo.
  {id:'argent',tab:'Argent réel',court:'Argent',q:'Qu’est-ce qui arrive vraiment dans ma poche ?',ico:'argent'},
  {id:'edge',tab:'Edge',q:'Ma façon de trader gagne-t-elle ?',ico:'cible'},
  {id:'quand',tab:'Horaires',q:'Quand je gagne, quand je perds ?',ico:'horloge'},
  {id:'erreurs',tab:'Erreurs',q:'Quelles erreurs me coûtent ?',ico:'fuite'}];
function st2RubDe(id){for(var i=0;i<ST2_RUBS.length;i++)if(ST2_RUBS[i].id===id)return ST2_RUBS[i];return null}
/* ─── Le sommaire de la page : l'essentiel, la carte des séances, puis les cinq rubriques, l'une sous l'autre ─── */
var ST2_SOMM=[{id:'verdict',tab:'L’essentiel',court:'Essentiel',ico:'bilan',cible:'st2-verdict'},{id:'carte',tab:'Carte des séances',court:'Carte',ico:'cal',cible:'st2-carte'}]
  .concat(ST2_RUBS.map(function(r){return {id:r.id,tab:r.tab,court:r.court||r.tab,ico:r.ico,cible:'st2-'+r.id}}));
/* Les parties que la page montre : en vue Démo, pas d'argent réel. */
function st2SommVu(D){return ST2_SOMM.filter(function(s){return (s.id!=='argent'||!(D&&D.monde==='demo'))&&!(D&&D.periodeVide&&ST2_VIDE_SANS.indexOf(s.id)>=0)})}
/* (finition, 1er novembre 2026) Une période vide n'a qu'un état vide, au pupitre : ces parties ne se dessinent pas (Comptes et
   Argent réel restent, ils lisent aussi ce qui s'est passé depuis le début). */
var ST2_VIDE_SANS=['carte','edge','quand','erreurs'];
function st2SommDe(id){for(var i=0;i<ST2_SOMM.length;i++)if(ST2_SOMM[i].id===id)return ST2_SOMM[i];return null}
/* La partie de la page où se trouve un élément (le mot du coach est dans « L'essentiel »). */
function st2SommDeEl(el){
  if(!el)return null;
  if(el.closest&&el.closest('#st2-faire'))return 'verdict';
  for(var i=ST2_SOMM.length-1;i>=0;i--){var c=document.getElementById(ST2_SOMM[i].cible);if(c&&(c===el||c.contains(el)))return ST2_SOMM[i].id}
  return null;
}
var ST2_COUR='verdict', ST2_NAVV=0;
// (refonte, étape 7) La rangée collée du téléphone : le dernier défilement qui a compté (ST2_DKY), et le défilement doux d'un
// clic du sommaire, qui la garde en vue jusqu'à l'arrivée (ST2_DKNAV : {y, t}).
var ST2_DKY=0, ST2_DKNAV=null;

/* ─── Les seuils d'échantillon : en dessous du premier, aucune conclusion ; en dessous du second, « à confirmer » ─── */
var ST2_SEUIL={trade:[10,30],journee:[5,20],seance:[5,20]};

/* ─── L'état d'affichage, gardé dans localStorage['jd-st2'] ─── */
// (refonte, étape 6 : portee et porteeD, le filtre des comptes du réel et de la démo — 'tout' par défaut)
var ST2={per:'',horl:'60',firmes:0,cts:0,det:{},carteTout:0,cptTout:0,portee:'tout',porteeD:'tout'};
var ST2_LU=false;
(function(){
  try{
    var s=localStorage.getItem('jd-st2');
    if(s){var o=JSON.parse(s);if(o&&typeof o==='object'){Object.keys(ST2).forEach(function(k){if(o[k]!=null)ST2[k]=o[k]});ST2_LU=true}}
  }catch(e){}
  if(!ST2.det||typeof ST2.det!=='object')ST2.det={};
  if(typeof ST2.portee!=='string'||!ST2.portee)ST2.portee='tout';if(typeof ST2.porteeD!=='string'||!ST2.porteeD)ST2.porteeD='tout';
  if(!ST2_LU){
    // Premier passage : le mois qu'on regardait sur l'ancienne page, s'il y en avait un.
    try{var m=localStorage.getItem('jd-stats-mois')||'';if(/^\d{4}-\d{2}$/.test(m))ST2.per=m}catch(e){}
  }
})();
function st2Garder(){
  ST2_LU=true;
  try{localStorage.setItem('jd-st2',JSON.stringify({per:ST2.per,horl:ST2.horl,firmes:ST2.firmes,cts:ST2.cts,det:ST2.det,carteTout:ST2.carteTout,cptTout:ST2.cptTout,portee:ST2.portee,porteeD:ST2.porteeD}))}catch(e){}
}
function st2Calme(){return document.documentElement.classList.contains('v2-calme')||!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}
function st2Mobile(){return !!(window.matchMedia&&matchMedia('(max-width:640px)').matches)}

/* ─── Les formats ─── */
function st2Nb(v,d){return Number(v).toLocaleString('fr-FR',{minimumFractionDigits:d,maximumFractionDigits:d}).replace(/^[-−]/,'−')}
/* (finition, 1er novembre 2026) Un nombre et son nom, le millier séparé (« 4 811 trades ») ; a2Plur ne le sépare pas. */
function st2Plur(n,m,p){return (Math.abs(n)>=1000?st2Nb(n,0):String(n))+' '+(n>1?(p||m+'s'):m)}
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
    // (finition, 1er novembre 2026 : « au 1er », jamais « au 1 »)
    var Dq1=Dq===1?'1er':Dq;
    B={code:code,de:iso(Y,M,1),a:auj,lib:A2_MOIS_L[M-1]+' (au '+Dq1+')',titre:'ce mois',court:'Ce mois',coeur:'Ce mois',
      sur:'en '+A2_MOIS_L[M-1]+' (au '+Dq1+')',dela:de_(A2_MOIS_L[M-1])+' (au '+Dq1+')',pl:false,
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
function st2Sc(per,monde,flt){
  // (refonte, étape 6) le filtre des comptes : per.dans et per.ligne (st2PorteeFiltre) ; sans lui, statsCalc d'avant
  var o=Object.assign({},per||{},{monde:monde});if(flt){o.dans=flt.dans;o.ligne=flt.ligne}
  var S=statsCalc(o);
  if(monde!=='demo'||!S)return S;
  S.argent={firmes:[],dep:0,pay:0,nDep:0,nPay:0,net:0,roi:null,coutMoy:0,payMoy:0,couvre:null};
  Object.keys(S.milJour||{}).forEach(function(k){var m=S.milJour[k];m.payout=[];if(!m.crame.length&&!m.valide.length)delete S.milJour[k]});
  Object.keys(S.milSem||{}).forEach(function(k){S.milSem[k].payout=0});
  (S.jalJour||[]).forEach(function(j){j.payout=0});
  return S;
}

/* ─── 2.0 bis Le filtre des comptes, des prop firms et des phases (refonte, étape 6 — cahier §6) ───
   La portée de la page : 'tout', 'ph:challenge', 'ph:funded' (financé hors Live), 'ph:live', 'f:<groupe de firme>' (firmGroupOf ;
   '—' sans prop firm), 'c:<clé du compte>' — ST2.portee en réel, ST2.porteeD en démo (par prop firm et par compte, sans phase,
   comme la portée démo du Calendrier). Une phase se lit séance par séance, comme kalDansPortee : une séance compte selon le bloc
   où elle est (Live = le bloc financé d'un compte live) — les séances de challenge d'un compte devenu financé comptent dans
   « Challenges » ; pour une question de compte (bloc null : ses issues, ses payouts), sa phase d'aujourd'hui. Une firme et un
   compte se lisent compte par compte. Un seul prédicat, partout où la page lit des séances, des trades ou des comptes : statsCalc
   (per.dans, per.ligne), D.Tc, st2Issues, st2Dll, st2Constance, st2SemCalc, st2Rapproche, st2SeancesSaisies, st2Arg
   (staFiltreComptes). Le filtre n'est pas un écran : pas d'adresse. « Ajouter à ma Discipline » reste global. */
function st2FirmeCle(a){return a&&a.propFirm&&a.propFirm!=='—'?firmGroupOf(a.propFirm):'—'}
function st2BlocPh(a,bloc){return bloc==='funded'?(a&&a.live?'live':'funded'):'challenge'}
function st2DansPortee(cle,a,bloc,p){
  if(!p||p==='tout')return true;
  if(!a)return false;
  if(p.indexOf('c:')===0)return p.slice(2)===cle;
  if(p.indexOf('f:')===0)return st2FirmeCle(a)===p.slice(2);
  if(p.indexOf('ph:')===0)return st2BlocPh(a,bloc==null?((a.phase||'challenge')==='funded'?'funded':'challenge'):bloc)===p.slice(3);
  return true;
}
function st2PorteeK(monde){return monde==='demo'?'porteeD':'portee'}
/* Les phases : leur clé, leur nom, ce qu'elles lisent (une phase se lit séance par séance). */
var ST2_PH=[['challenge','Challenges','tes séances de challenge'],['funded','Financés','tes séances sur un compte financé'],['live','Live','tes séances sur un compte Live']];
/* Les choix possibles du monde lu (data : sa vue, st2Vue) : tous ; les phases qui ont au moins un compte ou une séance (pas en
   démo) ; les prop firms, s'il y en a au moins deux ; chaque compte. */
function st2PorteeCles(data,monde){
  var A=data.accounts||{}, ks={tout:1}, fir={}, ph={}, sw=typeof jdMode==='function'&&jdMode()==='swing';
  var tenue=function(x){return !!x&&!(x.sw&&typeof x.sw==='object'&&!sw)&&!!(String(x.date||'').slice(0,10)||parseFloat(x.pl)||x.status)};
  Object.keys(A).forEach(function(k){var a=A[k];if(!a||typeof a!=='object')return;
    ks['c:'+k]=1;fir[st2FirmeCle(a)]=1;
    if(monde==='demo')return;
    ph[st2BlocPh(a,(a.phase||'challenge')==='funded'?'funded':'challenge')]=1;
    ['challenge','funded'].forEach(function(b){var L=a[b]&&a[b].days;if(Array.isArray(L)&&L.some(tenue))ph[st2BlocPh(a,b)]=1});
  });
  if(Object.keys(fir).length>=2)Object.keys(fir).forEach(function(g){ks['f:'+g]=1});
  Object.keys(ph).forEach(function(x){ks['ph:'+x]=1});
  return ks;
}
/* La portée en vigueur : un compte supprimé, une firme ou une phase sans compte reviennent à « Tous tes comptes ». */
function st2Portee(data,monde){
  var k=st2PorteeK(monde), p=String(ST2[k]||'tout');
  if(p!=='tout'&&!st2PorteeCles(data,monde)[p]){ST2[k]=p='tout';st2Garder()}
  return p;
}
/* Les deux prédicats de statsCalc pour une portée (null : tous tes comptes). */
function st2PorteeFiltre(data,p){
  if(!p||p==='tout')return null;
  var f=typeof staFiltreComptes==='function'?staFiltreComptes(data,p,null).f:null;
  return {dans:function(cle,a,bloc){return st2DansPortee(cle,a,bloc,p)},ligne:function(r){return f?!!f(r):true}};
}
/* Le nom d'un choix (le bouton, la pastille du pupitre) : « Tous tes comptes », « Challenges », « Apex · 5 comptes »,
   « Apex 50K #6 ». */
function st2PorteeLib(data,monde,p){
  var A=data.accounts||{};
  if(!p||p==='tout')return monde==='demo'?'Tous tes comptes démo':'Tous tes comptes';
  if(p.indexOf('ph:')===0){var x=ST2_PH.filter(function(y){return 'ph:'+y[0]===p})[0];return x?x[1]:'Tous tes comptes'}
  if(p.indexOf('c:')===0)return st2Nom(data,p.slice(2));
  var F=st2PorteeFirme(data,p.slice(2));
  return F.nom+' · '+a2Plur(F.n,'compte');
}
/* Une prop firm de la liste (g : son groupe, firmGroupOf) : son nom et son nombre de comptes dans le monde lu. */
function st2PorteeFirme(data,g){
  var A=data.accounts||{}, n=0, nom='';
  Object.keys(A).forEach(function(k){var a=A[k];if(a&&typeof a==='object'&&st2FirmeCle(a)===g){n++;if(!nom&&a.propFirm&&a.propFirm!=='—')nom=a.propFirm}});
  return {nom:g==='—'?'Sans prop firm':a2FirmeTxt(nom||g),n:n};
}
/* Le symbole d'un choix : le logo de sa firme (une firme, un compte), sinon une tuile grise d'Apple au symbole blanc. */
function st2PorteeIco(data,p,cls){
  var A=data.accounts||{}, tuile=function(n){return '<span class="st2-cf-i'+(cls?' '+cls:'')+'" aria-hidden="true">'+st2Ico(n)+'</span>'};
  if(!p||p==='tout')return tuile('pile');
  if(p.indexOf('ph:')===0)return tuile({challenge:'cible',funded:'argent',live:'trade'}[p.slice(3)]||'pile');
  var f='';
  if(p.indexOf('c:')===0){var a=A[p.slice(2)];f=a&&a.propFirm&&a.propFirm!=='—'?a.propFirm:''}
  else if(p.slice(2)!=='—')Object.keys(A).some(function(k){var a=A[k];if(a&&typeof a==='object'&&st2FirmeCle(a)===p.slice(2)&&a.propFirm&&a.propFirm!=='—'){f=a.propFirm;return true}});
  return (f&&typeof fLogo==='function'?fLogo(f,'st2-cf-lg'+(cls?' '+cls:'')):'')||tuile('compte');
}
/* Les choix de la liste, rangés (tous ; par phase ; par prop firm ; un compte, rangés par phase), chacun avec son nombre et son
   P&L de la période (D.B, les séances de st2SeanceCompte : celles du pupitre et de « Tes comptes, un par un »). */
function st2PorteeOptions(D){
  var data=D.data, A=data.accounts||{}, B=D.B, auj=D.auj, dm=D.monde==='demo', ks=st2PorteeCles(data,D.monde), S={};
  Object.keys(A).forEach(function(k){var a=A[k];if(!a||typeof a!=='object')return;var o=S[k]={challenge:{n:0,net:0},funded:{n:0,net:0}};
    ['challenge','funded'].forEach(function(b){((a[b]&&a[b].days)||[]).forEach(function(x){if(st2SeanceCompte(x,B,auj)){o[b].n++;o[b].net+=parseFloat(x.pl)||0}})})});
  var som=function(p){var n=0,net=0;Object.keys(S).forEach(function(k){['challenge','funded'].forEach(function(b){var s=S[k][b];if(s.n&&st2DansPortee(k,A[k],b,p)){n+=s.n;net+=s.net}})});return {n:n,net:net}};
  var mt=function(o){return '<b class="'+st2Sgn(o.net)+'">'+st2M(o.net,true)+'</b>'}, rien='aucune séance '+a2E(B.sur);
  var nC=function(p){return Object.keys(S).filter(function(k){return st2DansPortee(k,A[k],null,p)}).length};
  var L=[], t=som('tout');
  L.push({k:'tout',g:'',lib:st2PorteeLib(data,D.monde,'tout'),sub:a2Plur(nC('tout'),'compte')+' · '+(t.n?mt(t):rien),net:t.net,n:t.n});
  if(!dm)ST2_PH.forEach(function(x){
    var p='ph:'+x[0];if(!ks[p])return;var o=som(p);
    L.push({k:p,g:'Par phase',lib:x[1],sub:o.n?a2Plur(o.n,'séance')+' · '+mt(o):rien,net:o.net,n:o.n,quoi:x[2]})});
  var F=Object.keys(ks).filter(function(p){return p.indexOf('f:')===0}).map(function(p){var o=som(p), Fi=st2PorteeFirme(data,p.slice(2));
    return {k:p,g:'Par prop firm',lib:Fi.nom,sub:a2Plur(Fi.n,'compte')+' · '+(o.n?mt(o):rien),net:o.net,n:o.n}});
  F.sort(function(x,y){return (x.k==='f:—')-(y.k==='f:—')||String(x.lib).localeCompare(String(y.lib),'fr')});
  L=L.concat(F);
  var rg=function(a){return dm?0:{challenge:0,funded:1,live:2}[st2BlocPh(a,(a.phase||'challenge')==='funded'?'funded':'challenge')]};
  var fin=function(a){return (a.state||'active')==='active'?0:1};
  var C=Object.keys(S).sort(function(x,y){return rg(A[x])-rg(A[y])||fin(A[x])-fin(A[y])||String(st2Nom(data,x)).localeCompare(String(st2Nom(data,y)),'fr')});
  var SG=['Challenges','Financés','Live'];
  C.forEach(function(k){var a=A[k], o={n:S[k].challenge.n+S[k].funded.n,net:S[k].challenge.net+S[k].funded.net};
    var et=a.state==='passed'?'validé':a.state==='blown'?'cramé':'';
    L.push({k:'c:'+k,g:'Un compte',sg:dm?'':SG[rg(a)],lib:st2Nom(data,k),sub:(o.n?a2Plur(o.n,'séance')+' · '+mt(o):rien)+(et?' · '+et:''),net:o.net,n:o.n,etat:et})});
  return L;
}
/* Le bouton des comptes (#st2-cf, le dessin du filtre du Swing) : le symbole du choix, son nom, un chevron ; il ouvre la liste.
   À l'ordinateur dans la rangée A de la barre collée, au téléphone dans l'en-tête, sur toute la largeur. */
function st2CfHTML(D){
  var lib=st2PorteeLib(D.data,D.monde,D.P);
  return '<button type="button" class="st2-cf" id="st2-cf" data-cf aria-haspopup="listbox" aria-expanded="false" aria-label="'+a2E('Comptes : '+lib+'. Choisir les comptes de tes statistiques')+'">'
    +st2PorteeIco(D.data,D.P)+'<span class="st2-cf-l" data-casse="non">'+a2E(lib)+'</span><i class="st2-cf-ch" aria-hidden="true"></i></button>';
}
/* La liste (#st2-cf-pop : pas #st2-pop, la fenêtre « Un mois » porte déjà .st2-pop) : une liste maison d'Apple (role=listbox),
   posée sous le bouton qui l'ouvre à l'ordinateur, en feuille au bas de l'écran au téléphone ; ↑ ↓ Début Fin, Entrée, Échap (le
   focus revient au bouton), Tab et un clic dehors la ferment ; 320 px au plus, elle défile dans sa hauteur. */
function st2CfOuvrir(btn){
  if(document.getElementById('st2-cf-pop')){st2CfFermer();return}
  var D=window._st2D;if(!D||!btn)return;
  if(typeof st2MoisFermer==='function')st2MoisFermer(true);
  st2FeuilleFermer(true);
  var L=st2AvecCache(function(){return st2PorteeOptions(D)}), html='', g=null, sg=null;
  L.forEach(function(o){
    if(o.g!==g){g=o.g;sg=null;if(g)html+='<div class="st2-cf-g" role="presentation">'+g+'</div>'}
    if(o.sg&&o.sg!==sg){sg=o.sg;html+='<div class="st2-cf-sg" role="presentation">'+sg+'</div>'}
    var on=o.k===D.P, txt=document.createElement('div');txt.innerHTML=o.sub;
    html+='<button type="button" role="option" class="st2-cf-o" aria-selected="'+on+'" data-k="'+a2E(o.k)+'" tabindex="-1"'
      +' aria-label="'+a2E(o.lib+(o.quoi?', '+o.quoi:'')+' : '+txt.textContent)+'">'+st2PorteeIco(D.data,o.k)
      +'<span class="st2-cf-t"><b data-casse="non">'+a2E(o.lib)+'</b><em>'+o.sub+'</em></span><i class="st2-cf-ok" aria-hidden="true">'+(on&&typeof jdSF==='function'?jdSF('checkmark'):'')+'</i></button>';
  });
  var pop=document.createElement('div');
  pop.id='st2-cf-pop';pop.className='st2-cf-pop jd-cf-pop';pop.setAttribute('role','listbox');pop.setAttribute('aria-label','Les comptes de tes statistiques');pop.setAttribute('data-casse','non');
  pop.innerHTML=html;
  document.body.appendChild(pop);
  pop._btn=btn;btn.setAttribute('aria-expanded','true');
  if(!st2Mobile()){
    var r=btn.getBoundingClientRect(), w=pop.offsetWidth;
    pop.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left))+'px';pop.style.top=(r.bottom+8)+'px';
    pop.style.maxHeight=Math.max(200,Math.min(320,innerHeight-r.bottom-24))+'px';
    // un défilement de la page (la molette, hors de la liste) la ferme : elle ne flotte pas loin de son bouton
    var defile=function(e){if(e.target&&e.target.nodeType===1&&pop.contains(e.target))return;st2CfFermer(true)};
    setTimeout(function(){if(pop.isConnected){window.addEventListener('scroll',defile,true);window.addEventListener('wheel',defile,{capture:true,passive:true});pop._defile=defile}},0);
  }
  pop.addEventListener('click',function(e){var b=e.target.closest('.st2-cf-o');if(b)st2CfChoisir(b.getAttribute('data-k'),{depuis:btn})});
  pop.addEventListener('keydown',function(e){
    var l=[].slice.call(pop.querySelectorAll('.st2-cf-o')), i=l.indexOf(document.activeElement);
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();st2CfFermer();return}
    // (Tab : la liste se ferme et le focus revient au bouton ; la tabulation repart de lui, vers l'élément suivant ou précédent)
    if(e.key==='Tab'){st2CfFermer();return}
    var j=e.key==='ArrowDown'?i+1:e.key==='ArrowUp'?i-1:e.key==='Home'?0:e.key==='End'?l.length-1:null;
    if(j!=null&&l.length){e.preventDefault();l[Math.max(0,Math.min(l.length-1,j))].focus()}
  });
  var dehors=function(e){if(!pop.contains(e.target)&&e.target!==btn&&!btn.contains(e.target))st2CfFermer(true)};
  setTimeout(function(){if(pop.isConnected)document.addEventListener('pointerdown',dehors,true)},0);
  pop._dehors=dehors;
  var f=pop.querySelector('.st2-cf-o[aria-selected="true"]')||pop.querySelector('.st2-cf-o');if(f)f.focus({preventScroll:true});
  if(f&&f.scrollIntoView)try{f.scrollIntoView({block:'nearest'})}catch(e){}
}
function st2CfFermer(sansFocus){
  var pop=document.getElementById('st2-cf-pop');if(!pop)return;
  if(pop._dehors)document.removeEventListener('pointerdown',pop._dehors,true);
  if(pop._defile){window.removeEventListener('scroll',pop._defile,true);window.removeEventListener('wheel',pop._defile,{capture:true})}
  var b=pop._btn;pop.remove();
  if(b&&b.isConnected){b.setAttribute('aria-expanded','false');if(!sansFocus)b.focus({preventScroll:true})}
}
/* Choisir : la page se redessine comme pour un changement de période (les tracés rejouent), puis le focus revient au bouton
   (o.depuis : celui qui a ouvert la liste, s'il existe encore ; o.haut : la page remonte en haut, depuis « un par un »). */
function st2CfChoisir(k,o){
  o=o||{};var D=window._st2D;if(!D)return;
  st2CfFermer(true);
  var cle=st2PorteeK(D.monde), pil=!!(o.depuis&&o.depuis.classList&&o.depuis.classList.contains('st2-cf-pil'));
  if(String(ST2[cle]||'tout')!==k){ST2[cle]=k;st2Garder();window.stEntree=2;renderStats()}
  if(o.haut)window.scrollTo(0,0);
  var b=(pil&&!o.haut&&document.querySelector('#st2 .st2-cf-pil'))||document.getElementById('st2-cf');if(b)b.focus({preventScroll:true});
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
        // (blk : le bloc d'où vient la copie, 'challenge' ou 'funded' — le filtre des comptes lit une phase séance par séance)
        var c=Object.assign({},t,{taux:tx,net:net,frais:frais,cle:k,ph:ph0,blk:ph,nom:nom,firme:acc.propFirm||'',rac:sgRacine(t.sym),
          s0:coachSec(t.t0),s1:coachSec(t.t1),pSec:P.s,pDate:P.d});
        Tc.push(c);
        var dk=st2DecCle(c,G);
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
/* La clé d'une décision : le groupe linké (ou le compte), puis l'identifiant du trade ou son empreinte. t : une copie,
   avec la clé de son compte (t.cle) et la racine de son symbole (t.rac), posées par st2Trades. */
function st2DecCle(t,G){return ((G&&G[t.cle])||t.cle)+'|'+(t.id||[t.date,t.t0,t.t1,t.rac,t.sens,t.ent,t.sor,t.qty].join('|'))}
/* Le groupe linké de chaque compte (lkListe), comme st2Trades le lit. */
function st2Groupes(data){var G={};(typeof lkListe==='function'?lkListe(data):[]).forEach(function(g){((g&&g.comptes)||[]).forEach(function(k){G[k]=g.id})});return G}
/* Les décisions de « Mes trades » : un objet léger par trade (un trade copié sur des comptes linkés compte une fois),
   dont l'argent additionne toutes ses copies (net, brut, frais), net1 l'argent de la première copie et n1 la part d'un
   compte (net / copies). La mémoire de st2Trades n'est jamais touchée : ces objets sont neufs à chaque rendu (st2Marquer y
   pose le rang et la revanche). Tc : des copies triées (st2Trades). */
function st2Decisions(Tc,G){
  var T=[], vus={};
  for(var i=0;i<Tc.length;i++){
    var c=Tc[i], k=st2DecCle(c,G), d=vus[k], net=Number(c.net)||0, br=Number(c.brut)||0, fr=Number(c.frais)||0;
    if(d){d.copies++;d.net+=net;d.brut+=br;d.frais+=fr;continue}
    // (t0 et t1 : l'heure du relevé, l'empreinte d'un trade sans identifiant — st2DecCle)
    d=vus[k]={id:c.id,cle:c.cle,nom:c.nom,firme:c.firme,ph:c.ph,rac:c.rac,sens:c.sens,date:c.date,t0:c.t0,t1:c.t1,pDate:c.pDate,s0:c.s0,s1:c.s1,
      pSec:c.pSec,sec:c.sec,ent:c.ent,sor:c.sor,qty:c.qty,net:net,brut:br,frais:fr,net1:net,copies:1,n1:net,_sk:c.cle+'|'+c.date};
    T.push(d);
  }
  for(var j=0;j<T.length;j++){var x=T[j];if(x.copies>1){x.net=Math.round(x.net*100)/100;x.n1=x.net/x.copies}}
  return T;
}
/* Le nombre de décisions de copies (sans créer d'objets : sous un filtre, D.nTall). */
function st2NbDecisions(Tc,G){var vus={}, n=0;for(var i=0;i<Tc.length;i++){var k=st2DecCle(Tc[i],G);if(!vus[k]){vus[k]=1;n++}}return n}
/* Les jours et le nombre de séances de tous les comptes du monde lu, comptés comme statsCalc sans filtre (data : la vue du
   monde) : sous un filtre des comptes, la période par défaut et la page vierge se lisent sur tous tes comptes. */
function st2JoursTous(data){
  var A=data.accounts||{}, sansSw=!(typeof jdMode==='function'&&jdMode()==='swing'), par={}, n=0;
  Object.keys(A).forEach(function(k){var a=A[k];if(!a||typeof a!=='object')return;['challenge','funded'].forEach(function(b){var L=a[b]&&a[b].days;if(!Array.isArray(L))return;
    L.forEach(function(j){if(!j||(sansSw&&j.sw&&typeof j.sw==='object'))return;
      var iso=String(j.date||'').slice(0,10), pl=parseFloat(j.pl)||0;if(!(iso||pl!==0||(j.status||'')!==''))return;n++;
      if(iso&&!isNaN(new Date(iso+'T00:00:00')))par[iso]=1})})});
  return {parJour:par,seances:n};
}
/* Les chiffres des trades (le détail de « Du brut au net ») : sur les décisions, leur net (toutes les copies) et leur
   taille (celle d'une copie). */
function st2ChiffresTrades(T){
  var R={n:T.length,net:0,jours:0,contrats:0,sec:0,moySec:0,moyClip:0,best:null,pire:null,serieG:0,serieP:0}, j={}, sg=0, sp=0;
  T.forEach(function(t){var v=Number(t.net)||0;R.net+=v;R.contrats+=Number(t.qty)||0;R.sec+=Number(t.sec)||0;j[t.date]=1;
    if(v>0){sg++;sp=0}else if(v<0){sp++;sg=0}else{sg=0;sp=0}
    if(sg>R.serieG)R.serieG=sg;if(sp>R.serieP)R.serieP=sp;
    if(R.best===null||v>R.best)R.best=v;if(R.pire===null||v<R.pire)R.pire=v});
  R.jours=Object.keys(j).length;R.moySec=R.n?R.sec/R.n:0;R.moyClip=R.n?R.contrats/R.n:0;
  return R;
}
/* La règle de comptage d'une séance d'un compte, la même que statsCalc (et donc que le P&L du pupitre) : datée, jusqu'à
   aujourd'hui, dans la période, jamais une séance swing en Scalping. Rend sa date, ou '' si elle ne compte pas. */
function st2SeanceCompte(x,B,auj){
  if(!x||(x.sw&&typeof x.sw==='object'&&!(typeof jdMode==='function'&&jdMode()==='swing')))return '';
  var iso=String(x.date||'').slice(0,10);
  if(!iso||iso>auj||(B&&B.de&&(iso<B.de||iso>B.a))||isNaN(new Date(iso+'T00:00:00')))return '';
  return iso;
}
/* Les séances saisies de la période : un compte, un jour (ce que le trader saisit), avec son P&L, sa note et son groupe
   linké (blk). Ta note et « Plusieurs comptes le même jour » s'y lisent. */
function st2SeancesSaisies(D){
  if(D._ss)return D._ss;
  var A=(D.data&&D.data.accounts)||{}, G=D.G||{}, par={}, L=[];
  // (refonte, étape 6) les seules séances du filtre des comptes, bloc par bloc
  Object.keys(A).forEach(function(k){var a=A[k];if(!a)return;['challenge','funded'].forEach(function(ph){if(!st2DansPortee(k,a,ph,D.P))return;((a[ph]&&a[ph].days)||[]).forEach(function(x){
    var iso=st2SeanceCompte(x,D.B,D.auj);if(!iso)return;
    var pl=parseFloat(x.pl)||0, sc=Number(x.score)||0;if(!pl&&!(sc>0)&&!x.status)return;
    var c=k+'|'+iso, o=par[c];if(!o){o=par[c]={cle:k,iso:iso,pl:0,sc:0,blk:G[k]||k};L.push(o)}
    o.pl+=pl;if(sc>0)o.sc=sc;
  })})});
  L.sort(function(a,b){return a.iso<b.iso?-1:a.iso>b.iso?1:0});
  return D._ss=L;
}
/* Le rapprochement : le P&L de la période (tes séances, le pupitre) = tes trades relevés (toutes les copies) + l'écart
   entre tes séances et leurs relevés + les séances sans relevé (lues dans les jours des comptes, pas dans parJour qui ne
   garde qu'une marque de présence). */
function st2Rapproche(D){
  var tr=0, cop={}, par={}, A=(D.data&&D.data.accounts)||{};
  D.Tc.forEach(function(t){tr+=Number(t.net)||0;cop[t.cle+'|'+t.date]=1});
  // (refonte, étape 6) les seules séances du filtre des comptes, bloc par bloc (D.Tc est déjà filtré)
  Object.keys(A).forEach(function(k){var a=A[k];if(!a)return;['challenge','funded'].forEach(function(ph){if(!st2DansPortee(k,a,ph,D.P))return;((a[ph]&&a[ph].days)||[]).forEach(function(x){
    var iso=st2SeanceCompte(x,D.B,D.auj);if(!iso||cop[k+'|'+iso])return;
    par[k+'|'+iso]=(par[k+'|'+iso]||0)+(parseFloat(x.pl)||0);
  })})});
  var n=0, net=0;Object.keys(par).forEach(function(c){if(Math.abs(par[c])>=0.005){n++;net+=par[c]}});
  var r2=function(v){return Math.round(v*100)/100}, ref=D.EJ?D.EJ.net:0;
  tr=r2(tr);net=r2(net);
  return {ref:ref,trades:tr,sansReleve:{n:n,net:net},ecart:r2(ref-tr-net)};
}

/* ─── 2.4 Les conclusions qui tiennent ───
   Une conclusion de cause compare un groupe (a : les trades de revanche, les lundis…) à sa base (b : les autres trades
   après une perte, les autres jours…), valeur par valeur. Elle ne s'écrit que si l'écart est net — z au-delà d'un seuil
   corrigé du nombre de groupes regardés (Bonferroni à 5 %, st2ZSeuil) —, assez grand (l'écart minimal), sur assez de cas
   (10 trades sur 5 séances au moins, ou 8 jours, 8 séances, dans chaque groupe) et qu'il tient sans le cas le plus éloigné
   de la base. Des décisions copiées sur des comptes linkés se testent aussi sur la part d'un compte (n1) : le niveau le
   plus faible reste (un écart qui ne vient que du nombre de copies ne fait jamais une cause). Sans base (b = null), le
   groupe se compare à zéro. o : {k (parmi combien de groupes), u ('trade', 'jour', 'seance', 'contrat'), v (la valeur
   d'un cas), min}. Niveaux : 'solide' (30 cas de chaque côté et z au-delà du seuil + 0,5), 'confirmer', 'surveiller'
   (|z| ≥ 1 sans le seuil), null. */
function st2ZSeuil(k){k=Math.max(1,Math.round(Number(k)||1));return k<=1?2:k<=3?2.4:k<=5?2.6:k<=10?2.8:k<=24?3.1:k<=48?3.3:3.5}
var ST2_NIV={surveiller:1,confirmer:2,solide:3};
function st2Passe(R){return !!R&&(R.niveau==='solide'||R.niveau==='confirmer')}
function st2Tient(a,b,o){
  o=o||{};
  var u=o.u||'trade', parT=u==='trade'||u==='contrat';
  var R=st2Tient0(a,b,o,u,parT,o.v||function(x){return typeof x==='number'?x:Number(x&&x.net)||0});
  if(R.niveau&&parT&&!o.v){
    var cop=function(l){return (l||[]).some(function(x){return x&&typeof x==='object'&&x.copies>1})};
    if(cop(a)||cop(b)){
      var R1=st2Tient0(a,b,o,u,parT,function(x){return typeof x==='number'?x:Number(x.n1!=null?x.n1:x.net)||0});
      R.z1=R1.z;if(!R1.niveau||ST2_NIV[R1.niveau]<ST2_NIV[R.niveau])R.niveau=R1.niveau;
    }
  }
  return R;
}
function st2Tient0(a,b,o,u,parT,val){
  // (des boucles simples : le moteur passe une trentaine de fois par rendu sur des milliers de trades)
  var A=a||[], Bl=b||null, na=A.length, nb=Bl?Bl.length:0, i, x, va=new Array(na), vb=Bl?new Array(nb):null, sa=0, sb=0, abs=0;
  for(i=0;i<na;i++){x=val(A[i]);va[i]=x;sa+=x;abs+=x<0?-x:x}
  for(i=0;i<nb;i++){x=val(Bl[i]);vb[i]=x;sb+=x;abs+=x<0?-x:x}
  var ma=na?sa/na:0, mb=nb?sb/nb:0, d=ma-mb, qa=0, qb=0;
  for(i=0;i<na;i++){x=va[i]-ma;qa+=x*x}
  for(i=0;i<nb;i++){x=vb[i]-mb;qb+=x*x}
  var se=Math.max(0.01,Math.sqrt((na>1?qa/(na-1):0)/Math.max(na,1)+(Bl&&nb>1?qb/(nb-1)/nb:0))), z=d/se, seuil=st2ZSeuil(o.k);
  var gap=Math.max(u==='trade'?1:u==='contrat'?0.5:10,na+nb?0.1*abs/(na+nb):0);
  // Les séances distinctes d'un groupe de trades (les trades d'une même séance ne sont pas indépendants) : 5 suffisent.
  var sc=function(l){if(!parT||!l)return Infinity;var s={},n=0,obj=false,k,y;
    for(var j=0;j<l.length;j++){y=l[j];if(y&&typeof y==='object'&&y.date!=null){obj=true;k=y._sk||(y.cle||'')+'|'+y.date;if(!s[k]){s[k]=1;if(++n>=5)return n}}}return obj?n:Infinity};
  var min=o.min||(parT?10:8), ses=na>=min&&(!Bl||nb>=min)?Math.min(sc(A),Bl?sc(Bl):Infinity):0;
  var ech=na>=min&&(!Bl||nb>=min)&&ses>=5, ecart=Math.abs(d)>=gap-1e-9, rob=false;
  if(na>1){var fi=0, far=-1, e;for(i=0;i<na;i++){e=Math.abs(va[i]-mb);if(e>far){far=e;fi=i}}
    var d2=(sa-va[fi])/(na-1)-mb;rob=d2!==0&&(d2>0)===(d>0)&&Math.abs(d2)>=gap-1e-9}
  var niveau=null, az=Math.abs(z);
  if(ech&&ecart&&rob)niveau=az>=seuil+0.5&&na>=30&&(!Bl||nb>=30)?'solide':az>=seuil?'confirmer':az>=1?'surveiller':null;
  return {na:na,nb:nb,ma:ma,mb:mb,d:d,se:se,z:z,seuil:seuil,niveau:niveau,gap:gap,ech:ech,ecart:ecart,rob:rob};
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

/* ─── 2.6 Les deltas : l'état (« mieux », « moins », « égal ») suit le sens ; la couleur suit l'argent (st2DeltaHTML) ─── */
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
/* Un écart, une seule règle (refonte, étape 4 — cahier §8) : la flèche dit le sens du chiffre (▲ il a monté, ▼ il a
   baissé), jamais un jugement. mode 'argent' : un écart en dollars prend la couleur de l'argent, selon son signe (vert +,
   rouge −) — jamais vert avec un −, ni rouge avec un + ; un coût s'écrit en négatif, donc un coût qui grossit donne ▼ rouge.
   mode 'neutre' : un écart sans dollar (points, profit factor, ratio, nombre) est gris (st2-ng) ; son sens se lit au
   libellé. Sans mode : 'argent' pour ST2_F.usd, sinon 'neutre' (argent.js et sw-stats.js passent ST2_F.usd pour leurs
   dollars : la règle les suit). */
function st2DeltaHTML(Dl,fmt,mode){
  if(Dl&&Dl.etat==='vide')return '<i class="st2-eg">—</i>';
  if(Dl&&Dl.etat==='court')return '<i class="st2-nv">trop court</i>';
  if(!Dl||Dl.etat==='nouveau')return '<i class="st2-nv">nouveau</i>';
  if(Dl.etat==='egal')return '<i class="st2-eg">= stable</i>';
  var fl=Dl.d>0?'▲':'▼', v=Math.abs(Dl.d)===Infinity?'∞':(fmt?fmt(Dl.d):String(Dl.d));
  mode=mode||(fmt===ST2_F.usd?'argent':'neutre');
  return '<i class="'+(mode==='argent'?(Dl.d>0?'st2-up':'st2-dn'):'st2-ng')+'">'+fl+' '+v+'</i>';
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
  // kc : le nombre d'heures essayées (le seuil d'une règle d'arrêt en tient compte : st2ZSeuil).
  return {k:best.k,v:best.v,total:total,gain:best.v-total,avant:avant,apres:apres.length,netApres:st2Sum(apres,function(t){return t.net}),ok:!raison,raison:raison,kc:ks.length-1};
}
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
  // (refonte, étape 6) Le filtre des comptes : la portée du monde lu (D.P) et les deux prédicats de statsCalc.
  var P=st2Portee(data,monde), flt=st2PorteeFiltre(data,P);
  // statsCalc tourne au plus trois fois : toute l'histoire, la période, la période d'avant. (Sous un filtre, la période par
  // défaut se choisit sur tous tes comptes : changer de filtre ne change pas de période.)
  var JT=flt?st2JoursTous(data):null;
  var auj=todayISO(), Sall=st2Sc(null,monde,flt), B=st2Bornes(st2PerEff(JT||Sall)), D={B:B,auj:auj,data:data,monde:monde,P:P};
  D.tz=typeof sgFuseau==='function'?sgFuseau():'Europe/Paris';
  D.Sall=Sall;
  D.S=B.de?st2Sc({de:B.de,a:B.a},monde,flt):Sall;
  D.S0=B.prec?st2Sc(B.prec,monde,flt):null;
  var tous=st2Trades(data,monde), G=st2Groupes(data), A=data.accounts||{};
  D.G=G;
  var dans=function(t,de,a){return t.date<=auj&&(!de||(t.date>=de&&t.date<=a))};
  // Les copies (l'argent) et les décisions (un trade compte une fois, son argent additionne ses copies) : des objets neufs,
  // la mémoire de st2Trades n'est jamais modifiée. Sous un filtre, les copies retenues (le bloc de chacune : blk) — un groupe
  // linké choisi en partie ne garde que l'argent de ses copies retenues.
  var Tp=P==='tout'?tous.Tc:tous.Tc.filter(function(t){return st2DansPortee(t.cle,A[t.cle],t.blk,P)});
  D.Tc=Tp.filter(function(t){return dans(t,B.de,B.a)});
  D.T=st2Decisions(D.Tc,G);
  D.T0=B.prec?st2Decisions(Tp.filter(function(t){return dans(t,B.prec.de,B.prec.a)}),G):[];
  // Toute l'histoire (le rapport de la semaine) : calculée à la demande, une fois par rendu.
  var Tall=null;D.nTall=P==='tout'?tous.T.length:st2NbDecisions(Tp,G);D.TcAll=Tp;
  Object.defineProperty(D,'Tall',{enumerable:true,configurable:true,get:function(){return Tall||(Tall=st2Decisions(Tp,G))}});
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
      ET:st2Edge(t30.map(function(t){return t.net})),ET0:t60.length?st2Edge(t60.map(function(t){return t.net})):null,
      J:j30,J0:j60,T:t30,T0:t60};
  }
  // La période d'avant est-elle trop courte pour qu'un écart veuille dire quelque chose ?
  // (moins de 5 journées : aucun écart n'est calculé, ni dans le pupitre ni dans l'edge)
  var J0n=B.code==='tout'?(D.tend.EJ.n&&D.tend.EJ0?D.tend.EJ0.n:0):(D.EJ.n&&D.EJ0?D.EJ0.n:0);
  D.court0=J0n>0&&J0n<5;
  // L'argent des trades (les copies, tvStats) ; leurs chiffres (les décisions, sur leur net) ; le rapprochement avec le P&L.
  D.R=D.Tc.length?tvStats(D.Tc,tvTauxDeChacun):null;
  D.RT=D.T.length?st2ChiffresTrades(D.T):null;
  D.rap=st2Rapproche(D);
  var sr={};D.Tc.forEach(function(t){sr[t.cle+'|'+t.date]=1});
  D.cov={journees:D.J.length,seances:D.S.seances,comptes:D.S.comptes,jReleve:D.J.filter(function(j){return j.t>0}).length,
    nT:D.T.length,copies:D.Tc.length-D.T.length,seancesReleve:Object.keys(sr).length,nT0:D.T0.length};
  D.I=typeof cpIndexComptes==='function'?cpIndexComptes(data):{};
  D.F=st2Firmes(data,B,D.S,D.I,P);
  // Les comptes depuis le début (la réponse de Tes comptes, quand la période n'a aucun compte terminé).
  D.Fall=B.de?st2Firmes(data,{de:'',a:''},Sall,D.I,P):D.F;
  // (la page vierge se lit sur tous tes comptes : un filtre sans séance, c'est une période vide, avec « Tous tes comptes »)
  D.vierge=!Object.keys(data.accounts||{}).length||((JT?JT.seances:D.Sall.seances)===0&&tous.T.length===0);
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

/* ─── 2.7 Les séances (un compte à une date) : nombre de trades, net, pire point réalisé ───
   Des comptes linkés tradés ensemble font une séance pour tes habitudes ; l'argent d'une séance est celui d'un compte
   (net1, la première copie), comme le dit le mot « séance ». */
function st2Seances(D){
  if(D._sc)return D._sc;
  var par=(D.mq&&D.mq.par)||st2ParSeance(D.T), L=[];
  Object.keys(par).forEach(function(k){
    var l=par[k], cum=0, bas=0;
    l.forEach(function(t){cum+=t.net1!=null?t.net1:t.net;if(cum<bas)bas=cum});
    L.push({k:k,cle:l[0].cle,date:l[0].date,n:l.length,net:cum,bas:bas});
  });
  L.sort(function(a,b){return a.date<b.date?-1:a.date>b.date?1:0});
  return D._sc=L;
}
/* Le sur-trading : ce que rapporte une séance selon son nombre de trades. */
var ST2_NT=[[1,1,'1 trade'],[2,3,'2 à 3 trades'],[4,6,'4 à 6 trades'],[7,10,'7 à 10 trades'],[11,1e9,'Plus de 10 trades']];
function st2Surtrading(D){
  if(D._st)return D._st;
  var SC=st2Seances(D), min=8;
  var G=ST2_NT.map(function(x){var l=SC.filter(function(s){return s.n>=x[0]&&s.n<=x[1]});var o=st2Lot(l,function(s){return s.net});o.lib=x[2];o.de=x[0];
    o.v=l.map(function(s){return s.net});return o}).filter(function(o){return o.n});
  var ok=G.filter(function(o){return o.n>=min}), best=null, pire=null;
  ok.forEach(function(o){if(!best||o.esper>best.esper)best=o;if(!pire||o.esper<pire.esper)pire=o});
  // La pire tranche face à la meilleure, choisies parmi toutes les paires de tranches valides (2 tranches : 1 paire ; 3 : 3…).
  var R=best&&pire&&best!==pire?st2Tient(pire.v,best.v,{k:ok.length*(ok.length-1)/2,u:'seance'}):null;
  return D._st={G:G,ok:ok,best:best,pire:pire,R:R,n:SC.length,moy:SC.length?st2Sum(SC,function(s){return s.n})/SC.length:0,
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
  if(D._tg)return D._tg;
  var T=D.T, q=function(t){return Math.max(1,Math.round(Number(t.qty)||0))}, vus={};
  T.forEach(function(t){vus[q(t)]=1});
  var ks=Object.keys(vus).map(Number).sort(function(a,b){return a-b});
  var groupes=ks.length<=5?ks.map(function(k){return [k,k,k+' contrat'+(k>1?'s':'')]})
    :[[1,1,'1 contrat'],[2,2,'2 contrats'],[3,4,'3 à 4 contrats'],[5,9,'5 à 9 contrats'],[10,1e9,'10 contrats et plus']];
  // Par contrat : l'argent d'un compte (net1, la première copie) divisé par la taille (celle d'une copie).
  var n1=function(t){return t.net1!=null?t.net1:t.net};
  var G=groupes.map(function(x){var l=T.filter(function(t){var v=q(t);return v>=x[0]&&v<=x[1]});var o=st2Lot(l);o.lib=x[2];o.de=x[0];
    o.ctr=st2Sum(l,q);o.parCtr=o.ctr?st2Sum(l,n1)/o.ctr:null;return o}).filter(function(o){return o.n});
  // Après une perte, dans la même séance : la taille suivante est-elle plus grosse ? (egal : la même taille, ou moins)
  var par=(D.mq&&D.mq.par)||{}, apres=0, gros=[], egal=[];
  Object.keys(par).forEach(function(k){var l=par[k];l.forEach(function(t,i){if(!i)return;var pr=l[i-1];if(pr.net<0){apres++;(q(t)>q(pr)?gros:egal).push(t)}})});
  return D._tg={G:G,apres:apres,gros:gros,egal:egal,oG:st2Lot(gros),med:st2Med(T.map(q)),q:q,vc:function(t){return n1(t)/q(t)}};
}
/* La perte max du jour (dailyLoss du compte) : chaque séance d'un compte qui en a une, son résultat et son
   pire point réalisé dans la journée (les trades fermés, dans l'ordre), rapportés à la limite. */
function st2Dll(D){
  if(D._dll)return D._dll;
  var A=D.data.accounts||{}, B=D.B, auj=D.auj, out=[], parCD={}, nC=0;
  D.Tc.forEach(function(t){var k=t.cle+'|'+t.date;(parCD[k]=parCD[k]||[]).push(t)});
  // (refonte, étape 6) les comptes et les séances du filtre des comptes, bloc par bloc
  var P=D.P, dansB=function(k,a,ph){return st2DansPortee(k,a,ph,P)};
  Object.keys(A).forEach(function(k){
    var a=A[k];if(!a)return;var dll=Math.abs(Number(a.dailyLoss)||0);if(!(dll>0))return;
    if(!dansB(k,a,null)&&!dansB(k,a,'challenge')&&!dansB(k,a,'funded'))return;nC++;
    ['challenge','funded'].forEach(function(ph){if(!dansB(k,a,ph))return;((a[ph]&&a[ph].days)||[]).forEach(function(x){
      // (la règle de comptage du P&L : datée, jusqu'à aujourd'hui, dans la période, jamais une séance swing en Scalping)
      var iso=st2SeanceCompte(x,B,auj);if(!iso)return;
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
    // (refonte, étape 6) le bloc d'aujourd'hui du compte, s'il est dans le filtre des comptes
    if(!st2DansPortee(k,a,ph,D.P))return;
    if(ph==='funded'&&typeof payoutsListe==='function'){try{payoutsListe(pd).forEach(function(x){var d=String(x.date||'').slice(0,10);if(d>depuis)depuis=d})}catch(e){}}
    var par={};
    (pd.days||[]).forEach(function(x){var iso=String(x&&x.date||'').slice(0,10);if(!iso||iso>D.auj||(depuis&&iso<=depuis))return;par[iso]=(par[iso]||0)+(parseFloat(x.pl)||0)});
    var J=Object.keys(par).map(function(iso){return {iso:iso,v:par[iso]}}).filter(function(j){return j.v!==0});
    var tot=st2Sum(J,function(j){return j.v}), best=null;J.forEach(function(j){if(!best||j.v>best.v)best=j});
    if(!(tot>0)||!best||!(best.v>0)||J.length<2)return;
    // (finition, 1er novembre 2026) une règle inconnue se lit à 50 % : au-delà, la plupart des firmes bloquent le payout
    var r=st2RegleConstance(a,ph), part=best.v/tot*100, seuil=r&&r.v?r.v:r&&r.aucune?null:50;
    out.push({cle:k,nom:st2Nom(D.data,k),ph:typeof dscPhaseDe==='function'?dscPhaseDe(a):ph,firme:a.propFirm||'',n:J.length,
      tot:tot,best:best.v,bestIso:best.iso,part:part,regle:r,depuis:depuis,seuil:seuil,
      dessus:seuil!=null&&part>seuil+1e-9,besoin:r&&r.v?best.v/(r.v/100):null});
  });
  // (au-dessus d'abord, puis le plus au-dessus de sa règle — 50 % quand elle n'est pas connue —, puis la plus grosse part)
  var ex=function(o){return o.part-(o.seuil==null?50:o.seuil)};
  out.sort(function(a,b){return (b.dessus-a.dessus)||(ex(b)-ex(a))||(b.part-a.part)});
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
   Chaque détecteur compare un groupe à sa base (st2Tient) : un constat n'entre au classement, dans « À faire » (une fuite)
   ou « À garder » (une force) qu'au niveau « solide » ou « à confirmer » ; « à surveiller », une fuite reste dans sa liste à
   part, sans règle. Sinon rien : la lecture du bloc décrit ce qui s'est passé, sans verbe de cause (D.lec garde chaque
   comparaison pour les blocs). Les faits (frais, concentration, perte max du jour, durées) gardent leur critère, solides à
   30 cas. Le chiffre d'une erreur : ce que ses trades ont coûté quand la règle les supprime (Σ a : après le k-ième trade,
   après l'heure d'arrêt, hors des horaires), sinon son excès sur la base ((ma − mb) × na, par contrat × ses contrats).
   Rien n'est prédit. */
function st2Coach(D){
  var out={fuites:[],forces:[],pistes:[],surv:[],tous:[]}, L=D.lec={};
  if(D.vierge||D.periodeVide)return out;
  var T=D.T, lib=D.B.sur, C=[];
  var net=function(l){return st2Sum(l,function(t){return t.net})}, moy=function(l){return l.length?net(l)/l.length:0};
  var seancesDe=function(l){var s={};l.forEach(function(t){s[t._sk||t.cle+'|'+t.date]=1});return Object.keys(s).length};
  var pl=a2Plur;
  // Un constat : son niveau le range (st2Tient) ; un fait sans base est solide à 30 cas, à confirmer en dessous.
  var mk=function(o,R){
    o.R=R||null;o.niveau=R?R.niveau:(o.niveau||(o.n>=30?'solide':'confirmer'));o.fiable=o.niveau==='solide';
    if(st2Passe(o)||(o.niveau==='surveiller'&&o.type==='fuite'))C.push(o);
  };
  try{
    if(T.length){
      var par=(D.mq&&D.mq.par)||st2ParSeance(T), rev=[], froid=[], suite=[], apres=[], apG=[], vite=[], lent=[];
      Object.keys(par).forEach(function(k){var l=par[k];l.forEach(function(t,i){if(!i)return;suite.push(t);var pr=l[i-1], gap=t.s0-pr.s1;
        if(pr.net<0){apres.push(t);(t.rev?rev:froid).push(t)}else if(pr.net>0)apG.push(t);
        (gap>=0&&gap<120?vite:lent).push(t)})});
      // Ta façon de trader, face à zéro (le mot du coach quand aucune habitude ne passe : « ton edge perd nettement »).
      L.edge=st2Tient(T,null,{k:1});
      // 1. La revanche : face aux autres trades pris après une perte (à froid) ; trop peu à froid, tous les trades sauf le
      //    premier de chaque séance. (Finition, 1er novembre 2026 : elle doit aussi faire pire que tes trades pris après un gain,
      //    quand il y en a assez — sinon ce n'est pas la perte qui coûte. Alors, si tes trades pris moins de 2 minutes après le
      //    précédent, quel qu'il soit, perdent nettement face aux autres, le constat devient celui-là ; sinon la revanche reste
      //    « À surveiller ».)
      var aFroid=froid.length>=10, baseR=aFroid?froid:suite.filter(function(t){return !t.rev});
      var Rr=rev.length&&baseR.length?st2Tient(rev,baseR,{k:1}):null, Rg=null, Rv=null;
      var nSes=function(l){var s={};l.forEach(function(t){s[t._sk||t.cle+'|'+t.date]=1});return Object.keys(s).length};
      if(Rr&&st2Passe(Rr)&&Rr.ma<0&&Rr.ma<Rr.mb&&apG.length>=10&&nSes(apG)>=5){
        Rg=st2Tient(rev,apG,{k:1});
        if(!(st2Passe(Rg)&&Rg.ma<Rg.mb))Rv=vite.length&&lent.length?st2Tient(vite,lent,{k:1}):null;
      }
      L.revanche={rev:rev,froid:froid,base:baseR,aFroid:aFroid,R:Rr,Rg:Rg,apG:apG,Rv:Rv};
      if(Rv&&st2Passe(Rv)&&Rv.ma<0&&Rv.ma<Rv.mb){
        // les trades rapides, quel que soit le trade d'avant : la règle « deux minutes » les retarde, elle ne les supprime pas
        var exV=(Rv.ma-Rv.mb)*Rv.na, cmpV=st2M(Rv.ma,true)+' par trade pris moins de 2 min après le précédent, contre '+st2M(Rv.mb,true)+' pour les autres ; après une perte comme après un gain, '+pl(Rv.na,'trade');
        L.revanche.vite=true;
        mk({id:'vite',type:'fuite',titre:'Tes trades pris moins de 2 minutes après le précédent',impact:-exV,n:Rv.na,u:'trade',preuve:cmpV+' · '+lib,sous:cmpV+'.',ech:pl(Rv.na,'trade')+' rapides',
          action:'Après chaque trade, attends deux minutes.',regle:'Après chaque trade, 2 minutes sans trader',rub:'erreurs',bloc:'st2-b-perte',ur:'trade',
          fig:{v:st2M(exV),u:'perdus en plus face aux trades lents'}},Rv);
      }else if(Rr&&Rr.ma<0&&Rr.ma<Rr.mb){
        var exR=(Rr.ma-Rr.mb)*Rr.na, cmpR=st2M(Rr.ma,true)+' par trade de revanche contre '+st2M(Rr.mb,true)+(aFroid?' à froid':' pour tes autres trades')+', '+pl(Rr.na,'trade');
        // (pas pire que tes trades pris après un gain : l'écart à froid ne suffit plus, la revanche reste « À surveiller »)
        var RrN=Rg&&!(st2Passe(Rg)&&Rg.ma<Rg.mb)?Object.assign({},Rr,{niveau:Rr.niveau?'surveiller':null}):Rg&&st2Passe(Rg)&&ST2_NIV[Rg.niveau]<ST2_NIV[Rr.niveau]?Object.assign({},Rr,{niveau:Rg.niveau}):Rr;
        if(RrN!==Rr&&RrN.niveau==='surveiller')cmpR+=' ; mais après un gain, '+st2M(Rg.mb,true)+' par trade';
        mk({id:'revanche',type:'fuite',titre:'Tes trades de revanche',impact:-exR,n:Rr.na,u:'trade',preuve:cmpR+' · '+lib,sous:cmpR+'.',ech:pl(Rr.na,'trade')+' de revanche',
          action:'Après un trade perdant, lâche l’écran deux minutes.',regle:'Après un trade perdant, 2 minutes sans trader',rub:'erreurs',bloc:'st2-b-perte',ur:'trade',
          base:aFroid?'tes trades à froid':'tes autres trades',fig:{v:st2M(exR),u:aFroid?'perdus en plus face à tes trades à froid':'perdus en plus face à tes autres trades'}},RrN);
      }
      if(!rev.length&&apres.length>=10)
        mk({id:'revanche0',type:'force',titre:'Aucun trade de revanche',impact:0,n:apres.length,u:'trade',
          preuve:'Jamais d’entrée moins de 2 min après un perdant, sur '+pl(apres.length,'trade')+' pris après une perte · '+lib,
          action:'',regle:null,rub:'erreurs',bloc:'st2-b-perte',fig:{v:'0',u:'revanche sur '+pl(apres.length,'trade')+' pris après une perte'},ech:pl(apres.length,'trade')+' après une perte'});
      // 2. La place du trade dans la séance : les trades après le k-ième face aux k premiers (k = 1 à 5 : cinq essais), quand
      //    les k premiers gagnent et la suite perd ; le k qui coûte le plus.
      var rk=null, rkS=null, k1=null;
      for(var k=1;k<=5;k++){
        var aK=T.filter(function(t){return t.rang>k}), bK=T.filter(function(t){return t.rang<=k});
        if(!aK.length)break;
        // (le test n'a de sens que si les k premiers gagnent et la suite perd : le reste se lit sans lui, sauf le 1er trade)
        if(k>1&&!(moy(bK)>0&&moy(aK)<0))continue;
        var RK=st2Tient(aK,bK,{k:5}), xK={k:k,s:net(aK),a:aK,b:bK,R:RK};
        if(k===1)k1=xK;
        if(!(RK.mb>0&&RK.ma<0))continue;
        if(st2Passe(RK)){if(!rk||xK.s<rk.s)rk=xK}else if(RK.niveau==='surveiller'&&(!rkS||xK.s<rkS.s))rkS=xK;
      }
      L.rang={k1:k1,passe:rk,surv:rkS};
      var rr=rk||rkS;
      if(rr){
        var nsK=seancesDe(rr.a), cmpK=(rr.k===1?'Ton 1er trade de chaque séance':'Tes '+rr.k+' premiers trades de chaque séance')+' : '+st2M(rr.R.mb,true)+' par trade ; à partir du '+st2Rangs(rr.k+1)+' : '+st2M(rr.R.ma,true)+' par trade ('+pl(rr.R.na,'trade')+', '+pl(nsK,'séance')+')';
        mk({id:'rang',type:'fuite',k:rr.k+1,titre:'Tes trades après le '+st2Rangs(rr.k)+' de la séance',impact:-rr.s,n:rr.R.na,u:'trade',preuve:cmpK+' · '+lib,sous:cmpK+'.',
          ech:pl(rr.R.na,'trade')+' et '+pl(nsK,'séance'),action:'Arrête-toi à '+pl(rr.k,'trade')+' par séance.',regle:rr.k+' trade'+(rr.k>1?'s':'')+' maximum par séance',
          rub:'erreurs',bloc:'st2-b-nb',ur:'trade',fig:{v:st2M(rr.s),u:'sur tes trades après le '+st2Rangs(rr.k)}},rr.R);
      }
      // 3. La taille, par contrat (l'argent d'un compte divisé par la taille) : au-delà de la taille médiane face aux autres ;
      //    après une perte, une taille plus grosse face à la même taille (ou moins).
      var TG=st2Tailles(D), ctrs=function(l){return st2Sum(l,TG.q)}, med=TG.med;
      if(med!=null){
        var gros=T.filter(function(t){return TG.q(t)>med}), pet=T.filter(function(t){return TG.q(t)<=med}), mt=st2Nb(med,med%1?1:0)+' contrat'+(med>1?'s':'');
        var Rt=gros.length&&pet.length?st2Tient(gros,pet,{k:1,u:'contrat',v:TG.vc}):null;
        L.taille={gros:gros,pet:pet,R:Rt,mt:mt};
        if(Rt&&Rt.ma<0&&Rt.ma<Rt.mb){
          var exT=(Rt.ma-Rt.mb)*ctrs(gros), cmpT='Au-delà de '+mt+' : '+st2M(Rt.ma,true)+' par contrat, contre '+st2M(Rt.mb,true)+' jusqu’à '+mt+' ('+pl(gros.length,'trade')+')';
          mk({id:'taille',type:'fuite',titre:'Tes trades au-delà de '+mt,impact:-exT,n:gros.length,u:'trade',preuve:cmpT+' · '+lib,sous:cmpT+'.',ech:pl(gros.length,'trade'),
            action:'Reste à '+mt+' par trade.',regle:mt+' maximum par trade',rub:'erreurs',bloc:'st2-b-taille',ur:'contrat',fig:{v:st2M(exT),u:'perdus en plus qu’à '+mt+' ou moins'}},Rt);
        }
      }
      var Rg=TG.gros.length&&TG.egal.length?st2Tient(TG.gros,TG.egal,{k:1,u:'contrat',v:TG.vc}):null;
      L.grossit={R:Rg};
      if(Rg&&Rg.ma<0&&Rg.ma<Rg.mb){
        var exG=(Rg.ma-Rg.mb)*ctrs(TG.gros), cmpG='Après une perte, plus gros : '+st2M(Rg.ma,true)+' par contrat, contre '+st2M(Rg.mb,true)+' à la même taille ou moins ('+pl(TG.gros.length,'trade')+')';
        mk({id:'grossit',type:'fuite',titre:'Ta taille qui grossit après une perte',impact:-exG,n:TG.gros.length,u:'trade',preuve:cmpG+' · '+lib,sous:cmpG+'.',ech:pl(TG.gros.length,'trade')+' plus gros après une perte',
          action:'Après une perte, garde la même taille.',regle:'Après une perte, jamais une taille plus grosse',rub:'erreurs',bloc:'st2-b-taille',ur:'contrat',fig:{v:st2M(exG),u:'perdus en plus qu’à la même taille'}},Rg);
      }
      // 4. Le sens : un côté face à l'autre, 15 trades au moins de chaque côté, des signes opposés.
      var cL=T.filter(function(t){return t.sens==='L'}), cS=T.filter(function(t){return t.sens!=='L'}), nomS=function(s){return s==='L'?'longs':'shorts'};
      L.sens={L:null,S:null};
      if(cL.length>=15&&cS.length>=15)['L','S'].forEach(function(s){
        var a=s==='L'?cL:cS, b=s==='L'?cS:cL, o=s==='L'?'S':'L', R=st2Tient(a,b,{k:1,min:15}), ex=(R.ma-R.mb)*R.na;L.sens[s]=R;
        var cmp='Tes '+nomS(s)+' : '+st2M(R.ma,true)+' par trade, contre '+st2M(R.mb,true)+' en '+nomS(o)+' ('+pl(R.na,'trade')+')';
        if(R.ma<0&&0<R.mb)
          mk({id:'sens',type:'fuite',titre:'Tes '+nomS(s),impact:-ex,n:R.na,u:'trade',preuve:cmp+' · '+lib,sous:cmp+'.',ech:pl(R.na,'trade'),
            action:s==='S'?'Revois ton plan à la vente.':'Revois ton plan à l’achat.',regle:null,rub:'edge',bloc:'st2-b-ls',ur:'trade',fig:{v:st2M(ex),u:'perdus en plus face à tes '+nomS(o)}},R);
        if(R.ma>0&&0>R.mb)
          mk({id:'sens+',type:'force',titre:'Tes '+nomS(s),impact:ex,n:R.na,u:'trade',preuve:cmp+' · '+lib,sous:cmp+'.',ech:pl(R.na,'trade'),
            action:'',regle:null,rub:'edge',bloc:'st2-b-ls',fig:{v:st2M(ex,true),u:'de mieux que tes '+nomS(o)}},R);
      });
      // 5. L'instrument, face à tes autres instruments : jamais celui qui fait plus de 80 % de tes trades (son résultat est
      //    celui de ton trading) ; k = 1 avec deux instruments (la même comparaison dans les deux sens), sinon le nombre
      //    d'instruments d'au moins 10 trades.
      var parR={};T.forEach(function(t){var r=t.rac||'?';(parR[r]=parR[r]||[]).push(t)});
      var racs=Object.keys(parR), kI=racs.length===2?1:Math.max(1,racs.filter(function(r){return parR[r].length>=10}).length);
      var ins={racs:racs,parR:parR,pire:null,mieux:null,surv:null};L.instr=ins;
      if(racs.length>=2)racs.forEach(function(r){
        var a=parR[r], b=T.filter(function(t){return (t.rac||'?')!==r});if(b.length<15||a.length>0.8*T.length)return;
        var R=st2Tient(a,b,{k:kI}), x={r:r,R:R,ex:(R.ma-R.mb)*R.na};
        if(R.ma<0&&R.ma<R.mb){if(st2Passe(R)){if(!ins.pire||x.ex<ins.pire.ex)ins.pire=x}else if(R.niveau==='surveiller'&&(!ins.surv||x.ex<ins.surv.ex))ins.surv=x}
        if(R.ma>0&&R.ma>R.mb&&st2Passe(R)&&(!ins.mieux||x.ex>ins.mieux.ex))ins.mieux=x;
      });
      var pI=ins.pire||ins.surv;
      if(pI){
        var mieuxI=racs.filter(function(r){return r!==pI.r&&net(parR[r])>0}).sort(function(x,y){return net(parR[y])-net(parR[x])});
        var cmpI='Sur le '+pI.r+' : '+st2M(pI.R.ma,true)+' par trade, contre '+st2M(pI.R.mb,true)+' sur tes autres instruments ('+pl(pI.R.na,'trade')+')';
        mk({id:'contrat',type:'fuite',titre:'Tes trades sur le '+pI.r,impact:-pI.ex,n:pI.R.na,u:'trade',preuve:cmpI+' · '+lib,sous:cmpI+'.',ech:pl(pI.R.na,'trade'),
          action:pI.R.mb>0&&mieuxI.length?'Concentre-toi sur le '+mieuxI[0]+'.':'Revois ton plan sur le '+pI.r+'.',regle:null,rub:'edge',bloc:'st2-b-instr',
          ur:'trade',fig:{v:st2M(pI.ex),u:'perdus en plus face aux autres'}},pI.R);
      }
      // 6. La durée (une piste) : la médiane d'un perdant 1,5 fois celle d'un gagnant, 20 gagnants et 20 perdants au moins.
      var gs=T.filter(function(t){return t.net>0}).map(function(t){return Number(t.sec)||0}), ps=T.filter(function(t){return t.net<0}).map(function(t){return Number(t.sec)||0});
      var mg=st2Med(gs), mp=st2Med(ps);
      if(gs.length>=20&&ps.length>=20&&mg>0&&mp>=1.5*mg)
        mk({id:'duree',type:'piste',titre:'Tu gardes tes perdants '+st2Nb(mp/mg,1)+'× plus longtemps',impact:null,n:Math.min(gs.length,ps.length),u:'trade',
          preuve:'Médiane '+st2Duree(Math.round(mp))+' pour un perdant, '+st2Duree(Math.round(mg))+' pour un gagnant · '+lib,
          action:'Pose ton stop dès l’entrée et ne le recule jamais.',regle:'Stop posé dès l’entrée, jamais reculé',rub:'erreurs',bloc:'st2-b-duree',
          fig:{v:'×'+st2Nb(mp/mg,1),cls:'st2-or-t',u:'plus longtemps pour un perdant'},ech:pl(ps.length,'perdant')+', '+pl(gs.length,'gagnant')});
      // 7. Les heures (de Paris) : la meilleure fenêtre d'une heure (une force ; k = les fenêtres essayées, une par quart d'heure
      //    de départ qui a 15 trades) ; la règle d'arrêt (une fuite ; k = les heures d'arrêt essayées).
      var b15={};T.forEach(function(t){var q=Math.floor(t.pSec/900)*900;(b15[q]=b15[q]||[]).push(t)});
      var fenC=[];Object.keys(b15).map(Number).forEach(function(q){var l2=[];for(var j=0;j<4;j++)if(b15[q+j*900])l2=l2.concat(b15[q+j*900]);if(l2.length>=15)fenC.push({q:q,l:l2})});
      var fen=null, sT=net(T);
      fenC.forEach(function(c){var s=net(c.l), nr=T.length-c.l.length;
        // (une force : la fenêtre gagne, et plus que le reste du temps — sinon, pas de test)
        if(!nr||!(s>0&&s/c.l.length>(sT-s)/nr))return;
        var b=T.filter(function(t){return !(t.pSec>=c.q&&t.pSec<c.q+3600)}), R=st2Tient(c.l,b,{k:fenC.length});
        if(R.ma>0&&R.ma>R.mb&&st2Passe(R)&&(!fen||s>fen.s))fen={q:c.q,l:c.l,R:R,s:s}});
      L.fenetre=fen;
      if(fen){
        var hF=st2H(fen.q)+' et '+st2H(fen.q+3600), cmpF='Entre '+hF+' : '+st2M(fen.R.ma,true)+' par trade ('+pl(fen.R.na,'trade')+'), contre '+st2M(fen.R.mb,true)+' le reste du temps';
        mk({id:'fenetre+',type:'force',titre:'Entre '+hF,impact:fen.s,q:fen.q,n:fen.R.na,u:'trade',preuve:cmpF+' · heure de Paris · '+lib,sous:cmpF+'.',ech:pl(fen.R.na,'trade'),
          action:'',regle:null,rub:'quand',bloc:'st2-b-horloge',fig:{v:st2M(fen.s,true),u:'sur tes trades entre '+hF}},fen.R);
      }
      var Aa=st2Arret(T,900), aA=[], bA=[], Ra=null;
      if(Aa){aA=T.filter(function(t){return t.pSec>=Aa.k});bA=T.filter(function(t){return t.pSec<Aa.k});Ra=aA.length&&bA.length?st2Tient(aA,bA,{k:Aa.kc}):null}
      L.arret={A:Aa,R:Ra,ok:!!(Ra&&Ra.mb>0&&Ra.ma<0&&st2Passe(Ra))};
      if(Ra&&Ra.mb>0&&Ra.ma<0){
        var sA=net(aA), hA=st2H(Aa.k), cmpA='Avant '+hA+' : '+st2M(Ra.mb,true)+' par trade ; après : '+st2M(Ra.ma,true)+' par trade ('+pl(Ra.na,'trade')+')';
        mk({id:'arret',type:'fuite',titre:'Tes trades ouverts après '+hA,impact:-sA,n:Ra.na,u:'trade',preuve:cmpA+' · heure de Paris · '+lib,sous:cmpA+'.',ech:pl(Ra.na,'trade')+' après '+hA,
          action:'Ne plus ouvrir de position après '+hA+'.',regle:'Pas de nouvelle position après '+hA,rub:'quand',bloc:'st2-b-horloge',ur:'trade',fig:{v:st2M(sA),u:'sur tes trades après '+hA}},Ra);
      }
      // 8. Hors de tes horaires de la Discipline, face aux trades pris dedans.
      var HD=st2HorDsc(D), Rh=HD.hors.length&&HD.ins.length?st2Tient(HD.hors,HD.ins,{k:1}):null;
      L.hors=Rh;
      if(Rh&&Rh.ma<0&&Rh.ma<Rh.mb){
        var sH=net(HD.hors), cmpH='Hors de tes horaires : '+st2M(Rh.ma,true)+' par trade, contre '+st2M(Rh.mb,true)+' dans tes horaires ('+pl(Rh.na,'trade')+')';
        mk({id:'hors',type:'fuite',titre:'Tes trades hors de tes horaires',impact:-sH,n:Rh.na,u:'trade',preuve:cmpH+' · '+lib,sous:cmpH+'.',ech:pl(Rh.na,'trade')+' hors horaires',
          action:'Ne trade que dans tes horaires.',regle:null,rub:'quand',bloc:'st2-b-hor',ur:'trade',fig:{v:st2M(sH),u:'sur tes trades hors horaires'}},Rh);
      }
    }
    // 9. Les frais (une piste) : 20 % du brut ou plus, sur 30 trades au moins.
    if(D.R&&D.R.brut>0&&T.length>=30&&D.R.frais>=0.2*D.R.brut)
      mk({id:'frais',type:'piste',titre:'Les frais prennent '+Math.round(D.R.frais/D.R.brut*100)+' % de ton brut',impact:null,n:T.length,u:'trade',
        preuve:st2M(D.R.frais)+' de frais sur '+st2M(D.R.brut)+' de brut · '+pl(T.length,'trade')+' · '+lib,
        action:'Moins de trades, ou des trades qui vont plus loin.',regle:null,rub:'edge',bloc:'st2-b-frais',
        fig:{v:Math.round(D.R.frais/D.R.brut*100)+' %',cls:'st2-or-t',u:'du brut part en frais'},sous:st2M(D.R.frais)+' de frais sur la période.',ech:pl(T.length,'trade')});
    // 10. La concentration (tes 3 meilleurs jours font la moitié de tes gains) n'est plus un constat (finition, 1er novembre
    //     2026 — cahier §5.2, point 17) : un fait, dit dans « Ta régularité » à partir de 8 jours verts, hors du classement et
    //     du coach (sur 3 jours verts, « 100 % de tes gains » n'est pas une erreur).
    // 11. La perte max du jour (un fait) : frôlée au moins deux fois, sur 5 séances au moins.
    var DL=st2Dll(D), dl=DL.proche.concat(DL.dep);
    if(DL.L.length>=5&&dl.length>=2){
      var nDl=st2Sum(dl,function(o){return o.pl});
      mk({id:'dll',type:'fuite',titre:'Ta perte max du jour, frôlée '+dl.length+' fois',impact:Math.max(0,-nDl),n:DL.L.length,u:'séance',
        preuve:dl.length+' séances sur '+DL.L.length+' à plus de 80 % de la perte max du jour du compte'+(DL.dep.length?', dont '+DL.dep.length+' au-delà':'')+' · '+lib,
        action:'Arrête ta séance avant 80 % de ta perte max du jour.',regle:'Arrêter la séance à 80 % de la perte max du jour',rub:'comptes',bloc:'st2-b-dll',
        fig:{v:st2M(nDl),u:'sur ces '+pl(dl.length,'séance')},ech:pl(DL.L.length,'séance')});
    }
    if(D.J.length){
      // 12. Le jour de la semaine (le dimanche rangé au lundi), face aux autres jours ; k = les jours de la semaine présents.
      var parJ={};D.J.forEach(function(j){var w=new Date(j.iso+'T12:00:00').getDay();if(w===0)w=1;(parJ[w]=parJ[w]||[]).push(j.v)});
      var ws=Object.keys(parJ), jr={pire:null,mieux:null,surv:null};L.jour=jr;
      ws.forEach(function(w){var a=parJ[w];if(a.length<8)return;var b=[];ws.forEach(function(w2){if(w2!==w)b=b.concat(parJ[w2])});if(!b.length)return;
        var R=st2Tient(a,b,{k:ws.length,u:'jour'}), x={w:+w,R:R,ex:(R.ma-R.mb)*R.na};
        if(R.ma<0&&R.ma<R.mb){if(st2Passe(R)){if(!jr.pire||x.ex<jr.pire.ex)jr.pire=x}else if(R.niveau==='surveiller'&&(!jr.surv||x.ex<jr.surv.ex))jr.surv=x}
        if(R.ma>0&&R.ma>R.mb&&st2Passe(R)&&(!jr.mieux||x.ex>jr.mieux.ex))jr.mieux=x});
      var pJ=jr.pire||jr.surv;
      if(pJ){
        var nj=ST2_JOURS[pJ.w], cmpJ='Le '+nj+', ton jour moyen est à '+st2M(pJ.R.ma,true)+', contre '+st2M(pJ.R.mb,true)+' les autres jours ('+pl(pJ.R.na,nj)+')';
        mk({id:'jour',type:'fuite',titre:'Tes '+nj+'s',impact:-pJ.ex,n:pJ.R.na,u:'jour',preuve:cmpJ+' · '+lib,sous:cmpJ+'.',ech:pl(pJ.R.na,nj),
          action:'Le '+nj+', trade en demi-taille.',regle:'Le '+nj+' : demi-taille',rub:'carte',bloc:'st2-carte',ur:'jour',fig:{v:st2M(pJ.ex),u:'perdus en plus face à tes autres jours'}},pJ.R);
      }
      if(jr.mieux){
        var nm=ST2_JOURS[jr.mieux.w], R2=jr.mieux.R, cmpM='Le '+nm+', ton jour moyen est à '+st2M(R2.ma,true)+', contre '+st2M(R2.mb,true)+' les autres jours ('+pl(R2.na,nm)+')';
        mk({id:'jour+',type:'force',titre:'Tes '+nm+'s',impact:jr.mieux.ex,n:R2.na,u:'jour',preuve:cmpM+' · '+lib,sous:cmpM+'.',ech:pl(R2.na,nm),
          action:'',regle:null,rub:'carte',bloc:'st2-carte',fig:{v:st2M(jr.mieux.ex,true),u:'de mieux que tes autres jours'}},R2);
      }
      // 13. Les jours d'annonce, face aux jours calmes (8 au moins de chaque).
      if(typeof macroDe==='function'){
        var ann=[], calme=[];D.J.forEach(function(j){var m=macroDe(j.iso);if(m===null)return;(m.length?ann:calme).push(j.v)});
        var Rn=ann.length&&calme.length?st2Tient(ann,calme,{k:1,u:'jour'}):null;
        L.annonce={ann:ann,calme:calme,R:Rn};
        if(Rn&&Rn.ma<0&&Rn.ma<Rn.mb){
          var exN=(Rn.ma-Rn.mb)*Rn.na, cmpN='Les jours d’annonce : '+st2M(Rn.ma,true)+' par jour, contre '+st2M(Rn.mb,true)+' les jours calmes ('+pl(Rn.na,'jour')+' d’annonce)';
          mk({id:'annonce',type:'fuite',titre:'Tes jours d’annonce',impact:-exN,n:Rn.na,u:'jour',preuve:cmpN+' · '+lib,sous:cmpN+'.',ech:pl(Rn.na,'jour')+' d’annonce',
            action:'Les jours d’annonce, trade en demi-taille.',regle:'Les jours d’annonce, demi-taille',rub:'quand',bloc:'st2-b-annonces',ur:'jour',fig:{v:st2M(exN),u:'perdus en plus face aux jours calmes'}},Rn);
        }
      }
      // 14. Le lendemain d'un jour rouge, face au lendemain d'un jour vert (le jour tradé suivant).
      var lr=[], lv=[];for(var i=1;i<D.J.length;i++){var pv=D.J[i-1].v;if(pv<0)lr.push(D.J[i].v);else if(pv>0)lv.push(D.J[i].v)}
      var Rl=lr.length&&lv.length?st2Tient(lr,lv,{k:1,u:'jour'}):null;
      L.lendemain={r:lr,v:lv,R:Rl};
      if(Rl&&Rl.ma<0&&Rl.ma<Rl.mb){
        var exL=(Rl.ma-Rl.mb)*Rl.na, cmpL='Le lendemain d’un jour rouge, ton jour moyen est à '+st2M(Rl.ma,true)+', contre '+st2M(Rl.mb,true)+' après un jour vert ('+pl(Rl.na,'lendemain')+')';
        mk({id:'lendemain',type:'fuite',titre:'Tes lendemains de jour rouge',impact:-exL,n:Rl.na,u:'jour',preuve:cmpL+' · '+lib,sous:cmpL+'.',ech:pl(Rl.na,'lendemain'),
          action:'Le lendemain d’un jour rouge, trade en demi-taille.',regle:'Le lendemain d’un jour rouge, demi-taille',rub:'erreurs',bloc:'st2-b-perte',ur:'jour',fig:{v:st2M(exL),u:'perdus en plus qu’après un jour vert'}},Rl);
      }
      // 15. Les jours parfaits de la Discipline, face aux autres jours tradés (une force).
      if(typeof dscScoreDe==='function'){
        var DS=st2DscJours(D), pa=[], no=[];D.J.forEach(function(j){(DS[j.iso]==='parfait'?pa:no).push(j.v)});
        var Rp=pa.length&&no.length?st2Tient(pa,no,{k:1,u:'jour'}):null;
        L.parfait={pa:pa,no:no,R:Rp};
        if(Rp&&Rp.ma>Rp.mb){
          var dP=Rp.ma-Rp.mb, cmpP=st2M(Rp.ma,true)+' par jour parfait, contre '+st2M(Rp.mb,true)+' les autres jours ('+pl(Rp.na,'jour parfait','jours parfaits')+')';
          mk({id:'parfait',type:'force',titre:'Tes jours parfaits font '+st2M(dP)+' de mieux que les autres',impact:dP*Rp.na,n:Rp.na,u:'jour',preuve:cmpP+' · '+lib,sous:cmpP+'.',
            ech:pl(Rp.na,'jour parfait','jours parfaits'),action:'',regle:null,rub:'erreurs',bloc:'st2-b-disc',fig:{v:st2M(dP,true),u:'par jour, face à tes autres jours'}},Rp);
        }
      }
    }
  }catch(e){console.error('st2Coach:',e)}
  // Le rang dans le classement : le chiffre, pondéré par l'échantillon (|chiffre| × min(1, n / 30)) ; « À faire » prend le premier.
  var poids=function(o){return Math.abs(o.impact||0)*Math.min(1,o.n/30)}, tri=function(a,b){return poids(b)-poids(a)};
  var ok=C.filter(st2Passe);
  out.fuites=ok.filter(function(o){return o.type==='fuite'}).sort(tri);
  // Une seule force par famille (sens+, jour+…) : la plus forte.
  var vusF={};
  out.forces=ok.filter(function(o){return o.type==='force'}).sort(tri).filter(function(o){if(vusF[o.id])return false;vusF[o.id]=1;return true});
  out.pistes=ok.filter(function(o){return o.type==='piste'});
  out.surv=C.filter(function(o){return o.niveau==='surveiller'}).sort(tri);
  out.tous=out.fuites.concat(out.forces,out.pistes,out.surv);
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
function st2Rangs(n){return n===1?'1er':n+'e'}
/* La règle est-elle déjà dans la Discipline ? */
function st2RegleDeja(label){
  if(!label)return false;
  // (refonte, étape 4 : la règle de la perte max du jour a changé de mots — celle d'avant, déjà ajoutée, compte toujours)
  var anc={'arrêter la séance à 80 % de la perte max du jour':'couper la journée à 80 % de la perte max du jour'};
  try{var L=typeof dscRegles==='function'?dscRegles():[];var x=String(label).trim().toLowerCase(), y=anc[x]||x;
    return (L||[]).some(function(r){var l=r&&String(r.label||'').trim().toLowerCase();return l===x||l===y})}catch(e){return false}
}
/* « Ajouter à ma Discipline » : une fenêtre maison, puis la règle rejoint le bilan du soir. */
async function st2Regle(i,btn){
  var D=window._st2D;if(!D||st2Lecture())return;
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
  // (refonte, étape 6) La liste des comptes ouverte se ferme : ses P&L sont ceux du rendu d'avant (un monde qui change, une saisie).
  // (étape 7) Les feuilles du téléphone aussi.
  st2CfFermer(true);st2FeuilleFermer(true);
  // (étape 7) L'hôte de « Mes trades » porte st2-mt : swsStyles recopie pour #sws chaque règle qui nomme #st2, et #sws ne porte
  // jamais cette classe — les règles « #st2.st2-mt … » (la typographie du téléphone) ne changent donc jamais le Swing.
  h.classList.add('st2-mt');
  var fc=st2FocusCle(h);
  window._st2Larg=h.clientWidth||0;
  ST2_TIPS=[];window._st2Sc=null;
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
    // (refonte, étape 6 : ce qui se calcule en dessinant — la perte max du jour, la constance, l'argent réel… — lit aussi le filtre
    // des comptes, qui lit la firme de chaque compte : firmGroupOf mémorisé le temps du dessin, comme pour st2Donnees)
    h.innerHTML=st2AvecCache(function(){return st2BarreHTML(D,mob)+st2VerdictHTML(D)+st2FaireHTML(D)+(D.periodeVide?'':st2CarteSecHTML(D))
      +ST2_RUBS.filter(function(r){return !(D.periodeVide&&ST2_VIDE_SANS.indexOf(r.id)>=0)}).map(function(r){return st2RubHTML(D,r.id)}).join('')});
    if(typeof staLier==='function')staLier(h);
  }
  // (refonte, étape 5) les termes du jargon en vue se soulignent, une fois par partie
  st2Souligner(h);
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
  // (refonte, étape 7) les deux boutons de la rangée collée du téléphone
  if(a.hasAttribute('data-dk'))return {sel:'[data-dk="'+a.getAttribute('data-dk')+'"]'};
  if(a.hasAttribute('data-nav'))return {sel:'.st2-nav [data-nav="'+a.getAttribute('data-nav')+'"]'};
  if(a.hasAttribute('data-cs'))return {sel:'[data-cs="'+a.getAttribute('data-cs')+'"]'};
  if(a.hasAttribute('data-det'))return {sel:'[data-det="'+a.getAttribute('data-det')+'"]'};
  if(a.hasAttribute('data-rang'))return {sel:'[data-rang="'+a.getAttribute('data-rang')+'"]'};
  // (refonte, étape 6) le bouton des comptes, la pastille du pupitre, une ligne de « un par un »
  if(a.id==='st2-cf')return {sel:'#st2-cf'};
  if(a.classList.contains('st2-cf-pil'))return {sel:'.st2-cf-pil'};
  if(a.hasAttribute('data-cpt')){var cv=String(a.getAttribute('data-cpt'));return {sel:'[data-cpt="'+(window.CSS&&CSS.escape?CSS.escape(cv):cv.replace(/["\\]/g,'\\$&'))+'"]'}}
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
    // (chaque partie dit sa réponse courte dans son libellé accessible : l'essentiel et la carte aussi)
    var on=s.id===ST2_COUR, V=st2RubVerdict(D,s.id);
    h+='<button type="button" data-nav="'+s.id+'" aria-controls="'+s.cible+'"'+(on?' class="on" aria-current="true"':'')
      +' aria-label="'+a2E(s.tab+(V&&V.court?' : '+V.court:''))+'">'+st2Ico(s.ico)+'<span class="st2-nav-l">'+s.tab+'</span><span class="st2-nav-c" aria-hidden="true">'+s.court+'</span></button>';
  });
  return h;
}
/* La hauteur que la barre collée prend en haut de l'écran (une rubrique ouverte s'arrête dessous). Au téléphone, effacée pour la
   lecture (refonte, étape 7), elle ne compte plus : le bas de la bande du site. */
function st2DockBas(){
  var d=document.querySelector('#st2 .st2-dock');if(!d)return 150;
  var t=parseFloat(getComputedStyle(d).top)||0;
  return d.classList.contains('st2-cache')?t:t+d.offsetHeight;
}
/* Le nom de la partie lue dans la rangée collée : son nom (« Carte des séances ») ; sous 390 px, son nom court (« Carte », le
   sommaire du téléphone du cahier) — à côté de « Depuis le début », il serait coupé. */
function st2DkNom(so){return (window.innerWidth||1000)<390?so.court:so.tab}
/* Le libellé accessible du bouton du sommaire, au téléphone : la partie lue et sa réponse courte. */
function st2DkSommLab(so){
  var D=window._st2D, V=D&&so?st2RubVerdict(D,so.id):null;
  return 'Sommaire des statistiques. Partie lue : '+so.tab+(V&&V.court?' ('+V.court+')':'');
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
  var h=document.getElementById('st2');if(!h||!h.offsetParent||!h.querySelector('.st2-nav,.st2-dk-somm'))return;
  if(performance.now()<ST2_NAVV)return;
  // (la place de chaque partie sans son glissement d'entrée, comme st2Aller : juste après un rendu, une plaque qui n'a pas encore
  // paru est encore décalée de quelques pixels)
  var bas=st2DockBas()+56, cur=ST2_SOMM[0].id, der=null, y0=window.scrollY;
  ST2_SOMM.forEach(function(S){var e=document.getElementById(S.cible);if(!e)return;der=S.id;if(st2DocY(e)-y0<=bas)cur=S.id});
  if(der&&window.scrollY>40&&innerHeight+window.scrollY>=document.documentElement.scrollHeight-6)cur=der;
  if(cur!==ST2_COUR){ST2_COUR=cur;st2NavMarquer(cur)}
}
/* La place d'un élément dans la page, sans ses décalages d'entrée (translate, transform) : la mise en page seule. */
function st2DocY(el){var y=0;while(el){y+=el.offsetTop||0;el=el.offsetParent}return y}
function st2Aller(id){
  var s=document.getElementById(id);if(!s)return;
  // (refonte, étape 7) Au téléphone, la rangée collée effacée revient d'abord (la cible se pose sous elle) et reste le temps du
  // défilement doux (ST2_DKNAV, lu par st2DockEfface).
  var dk=document.querySelector('#st2 .st2-dk2');if(dk)dk.classList.remove('st2-cache');
  // Le sommaire montre tout de suite la partie visée (le défilement doux ne le fait pas passer par celles d'entre deux).
  var so=st2SommDeEl(s);if(so){ST2_COUR=so;st2NavMarquer(so);ST2_NAVV=performance.now()+(st2Calme()?60:1100);setTimeout(st2Suivre,st2Calme()?80:1150)}
  // Une plaque pas encore parue est encore décalée de son entrée : elle paraît d'emblée, à sa place.
  var pl=s.closest('.st2-pl');if(pl&&pl.classList.contains('st2-rv')&&!pl.classList.contains('vu')){pl.classList.add('deja');st2Voir(pl)}
  // Les blocs qui entrent glissent encore de quelques pixels : on vise leur place finale.
  var y=Math.max(0,st2DocY(s)-st2DockBas()-14);
  y=Math.round(Math.min(y,Math.max(0,document.documentElement.scrollHeight-innerHeight)));
  ST2_DKY=window.scrollY;ST2_DKNAV=Math.abs(window.scrollY-y)>2?{y:y,t:performance.now()}:null;
  window.scrollTo({top:y,behavior:st2Calme()?'auto':'smooth'});
}
function st2Flash(id){
  var s=document.getElementById(id);if(!s)return;
  // (un rang replié s'ouvre d'abord : la preuve est dans son corps)
  st2RangOuvrir(id);
  st2Aller(id);s.classList.remove('st2-flash');void s.offsetWidth;s.classList.add('st2-flash');
  setTimeout(function(){s.classList.remove('st2-flash')},1300);
}
/* La pastille glisse sous l'onglet choisi ; le rail défile pour le garder en vue. Au téléphone (refonte, étape 7), le bouton du
   sommaire de la rangée collée dit la partie lue (son symbole, son nom). */
function st2NavMarquer(id){
  var sb=document.querySelector('#st2 .st2-dk-somm');
  if(sb){var so=st2SommDe(id)||ST2_SOMM[0], l=sb.querySelector('.st2-dk-l'), nm=st2DkNom(so);
    if(l&&l.textContent!==nm){l.textContent=nm;var ic=sb.querySelector('.st2-dk-i');if(ic)ic.innerHTML=st2Ico(so.ico);sb.setAttribute('aria-label',st2DkSommLab(so))}}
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
  st2Souligner(document.getElementById(id));
  if(h){st2Lier(h);if(typeof staLier==='function')staLier(h);requestAnimationFrame(function(){st2RailCentrer(h);st2OmbresTout(h)});st2FocusRendre(h,fc)}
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
/* Changer de période : les tracés seulement. */
function st2Per(code){ST2.per=code;st2Garder();st2MoisFermer(true);window.stEntree=2;renderStats()}
/* Une rubrique se redessine sur place (un réglage qui la change toute) : le focus suit. */
function st2RubMaj(id){
  id=st2RubDe(id)?id:'edge';
  var h=document.getElementById('st2'), D=window._st2D, p=document.getElementById('st2-'+id);if(!h||!D||!p)return;
  var fc=st2FocusCle(h);ST2_MODE=0;ST2_VU['st2-'+id]=1;
  p.outerHTML=st2RubHTML(D,id);
  st2Souligner(document.getElementById('st2-'+id));
  st2Lier(h);st2Reveler(h);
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
  st2DockEfface(d);
}
/* (refonte, étape 7 — cahier §7.1) Au téléphone, la rangée collée s'efface pour la lecture : quand la page descend de plus de
   8 px au-delà de 200 px sous son haut, elle glisse hors de vue (.st2-cache) ; elle revient dès qu'on remonte, en haut de page,
   au toucher d'un bouton du sommaire (st2Aller la garde jusqu'à l'arrivée) et tant qu'une feuille est ouverte. En mouvement
   réduit, elle reste en place. */
function st2DockEfface(d){
  var y=window.scrollY;
  if(!d||!d.classList.contains('st2-dk2')||!d.querySelector('.st2-dk-r')){if(d)d.classList.remove('st2-cache');ST2_DKY=y;return}
  if(ST2_DKNAV){d.classList.remove('st2-cache');ST2_DKY=y;if(Math.abs(y-ST2_DKNAV.y)<=2||performance.now()-ST2_DKNAV.t>=4000)ST2_DKNAV=null;return}
  if(st2Calme()||y<200||document.querySelector('#st2-fe,#st2-cf-pop,.st2-pop')){d.classList.remove('st2-cache');ST2_DKY=y;return}
  var dy=y-ST2_DKY;
  if(dy>8){d.classList.add('st2-cache');ST2_DKY=y}else if(dy<-8){d.classList.remove('st2-cache');ST2_DKY=y}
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
  // (refonte, étape 5 — cahier §4.4) La bulle d'un terme qui a sa fiche du dictionnaire dit comment l'ouvrir, selon le
  // geste qui l'a montrée : un clic sur le mot (la souris), toucher encore (le doigt), Entrée (le clavier).
  function indice(el,g){
    if(!st2DefCible(el))return '';
    return '<em class="st2-tt-k">'+(g==='doigt'?'Touche encore : sa fiche du dictionnaire':g==='clavier'?'Entrée : sa fiche du dictionnaire':'Clic sur le mot : sa fiche du dictionnaire')+'</em>';
  }
  function montre(el,g){cur=el;tip.innerHTML=(ST2_TIPS[+el.getAttribute('data-st')]||'')+indice(el,g);tip.classList.add('on')}
  function cache(){cur=null;tip.classList.remove('on')}
  // La fiche du dictionnaire d'une cible (son terme, ou le premier terme souligné qui a une fiche) ; le focus y revient.
  // (finition, 1er novembre 2026) le focus qui revient de la fiche ne rouvre pas la bulle (h._st2Retour)
  function fiche(el){var id=st2DefCible(el);if(!id||typeof dicoOuvrir!=='function')return false;cache();h._st2Retour=el;dicoOuvrir(id,el);return true}
  // À la souris (pointermove et non mousemove : un toucher envoie aussi des mousemove d'émulation, qui déplaceraient la bulle
  // posée au-dessus de l'élément).
  h.addEventListener('pointermove',function(e){
    if(e.pointerType!=='mouse')return;
    if(e.target.closest&&e.target.closest('.st2-co-gr:not(.st2-co-bars),.st2-sc,.sta-gr'))return; // le viseur s'en occupe
    var el=e.target.closest&&e.target.closest('[data-st]');
    if(!el||!h.contains(el)){if(cur)cache();return}
    if(el!==cur)montre(el,'souris');
    place(e);
  });
  h.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse')cache()});
  // Au doigt : la bulle s'ouvre au-dessus de l'élément (pas sous la main) et reste ouverte — plus aucune minuterie (refonte,
  // étape 5) : elle se ferme au toucher ailleurs, au défilement ou à Échap. Toucher encore le même élément ouvre sa fiche du
  // dictionnaire (un terme) ou le jour (la carte, le code-barres), au clic qui suit. Le focus qui suit le toucher ne la
  // replace pas.
  h.addEventListener('pointerdown',function(e){
    h._st2Doigt=0;
    if(e.pointerType==='mouse')return;
    h._st2Doigt=Date.now();
    if(e.target.closest&&e.target.closest('.st2-co-gr:not(.st2-co-bars),.st2-sc,.sta-gr'))return;
    var el=e.target.closest&&e.target.closest('[data-st]');
    h._st2Deja=!!(el&&cur===el&&tip.classList.contains('on'));
    // (le bouton des comptes, sa pastille et une ligne de « un par un » agissent au premier toucher : pas de bulle)
    if(!el||!h.contains(el)||(el.closest('button')&&!el.closest('button').disabled&&el.closest('button').hasAttribute('onclick'))||el.hasAttribute('data-cf')||el.hasAttribute('data-cpt')){cache();return}
    if(h._st2Deja)return;
    montre(el,'doigt');
    if(el.hasAttribute('data-kal'))tip.insertAdjacentHTML('beforeend','<em class="st2-tt-k">Touche encore pour ouvrir le jour</em>');
    // (refonte, étape 7 — cahier §7.6) au-dessus de l'élément, dessous quand la rangée collée (ou la bande du site) ne lui laisse
    // pas la place ; au téléphone, à 16 px des bords au moins
    var r=el.getBoundingClientRect(), tr=tip.getBoundingClientRect(), m=innerWidth<=640?16:8, haut=Math.max(8,st2DockBas()+8);
    var x=Math.min(innerWidth-tr.width-m,Math.max(m,r.left+r.width/2-tr.width/2)), y=r.top-tr.height-10;
    if(y<haut)y=Math.min(innerHeight-tr.height-8,r.bottom+10);
    tip.style.transform='translate('+x+'px,'+y+'px)';
  });
  // Toucher ailleurs (hors de la page des statistiques) ferme la bulle ; Échap aussi, d'où qu'on soit.
  document.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse'&&tip.classList.contains('on')&&!h.contains(e.target))cache()},true);
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&tip.classList.contains('on'))cache()},true);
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
    // (finition) ni au retour de la fiche du dictionnaire, ni juste après un geste du pointeur (le clic qui ferme la fiche)
    if(h._st2Retour===el){h._st2Retour=null;return}
    if(!h._st2Clav&&h._st2Ptr&&Date.now()-h._st2Ptr<1000)return;
    montre(el,'clavier');placeSous(el);
  });
  h.addEventListener('focusout',function(e){if(cur&&e.target.closest&&e.target.closest('[data-st]')===cur)cache()});
  // Un défilement qui emporte l'élément ferme la bulle ; celui d'un rail qui se recentre, non. L'élément qui a le
  // focus clavier (la page défile pour le montrer) garde sa bulle, qui le suit. La bulle d'un viseur (la courbe, sans
  // élément) se ferme quand la page défile, sauf au clavier.
  document.addEventListener('scroll',function(e){var t=e.target, doc=t===document||t===document.documentElement;
    if(!cur){if(doc&&tip.classList.contains('on')&&!(h._st2Clav&&h.contains(document.activeElement)))tip.classList.remove('on');return}
    if(!(doc||!t.contains||t.contains(cur)))return;
    if(h._st2Clav&&cur===document.activeElement&&cur.isConnected){var r=cur.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight){placeSous(cur);return}}
    cache()},true);
  // Le clavier ou le pointeur : le dernier qui a servi.
  document.addEventListener('keydown',function(){h._st2Clav=1;h._st2Doigt=0},true);
  document.addEventListener('pointerdown',function(){h._st2Clav=0;h._st2Ptr=Date.now()},true);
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
    // (refonte, étape 5) La fiche du dictionnaire d'un terme : au doigt, le second toucher du même élément ; à la souris, un
    // clic sur le mot souligné (ou la pastille qui porte le terme). Le premier toucher n'a montré que la bulle.
    var dc=e.target.closest&&e.target.closest('[data-st]');
    if(dc&&h.contains(dc)&&!dc.hasAttribute('data-kal')&&dc.tagName!=='BUTTON'&&st2DefCible(dc)){
      if(h._st2Doigt&&Date.now()-h._st2Doigt<1500){if(h._st2Deja){fiche(dc);return}}
      else if(e.target.closest('[data-def]')){fiche(dc);return}
    }
    // Un rang replié fermé s'ouvre d'un clic n'importe où (hors du ⓘ, de la pastille et de ce qui se clique déjà).
    var rg=e.target.closest&&e.target.closest('.st2-repli:not(.ouv)');
    if(rg&&h.contains(rg)&&!e.target.closest('button,a,[tabindex],[data-st]')){cache();st2RangBascule(rg.id);return}
    var b=e.target.closest&&e.target.closest('[data-nav],[data-aller],[data-kal],[data-per],[data-rub],[data-det],[data-carte],[data-sem],[data-fiche],[data-rang],[data-cf],[data-cf-k],[data-cpt],[data-dk]');if(!b||!h.contains(b))return;
    if(b.hasAttribute('data-rang')){cache();st2RangBascule(b.getAttribute('data-rang'));return}
    // (refonte, étape 7) au téléphone, la rangée collée : la partie lue ouvre la feuille du sommaire, la période celle des périodes
    if(b.hasAttribute('data-dk')){cache();st2FeuilleOuvrir(b,b.getAttribute('data-dk'));return}
    // (refonte, étape 6) le filtre des comptes : le bouton (ou la pastille du pupitre) ouvre la liste ; « Tous tes comptes » d'une
    // période vide ; une ligne de « un par un » filtre son compte et remonte en haut de page (cochée, elle rend tous tes comptes)
    if(b.hasAttribute('data-cf')){cache();st2CfOuvrir(b);return}
    if(b.hasAttribute('data-cf-k')){cache();st2CfChoisir(b.getAttribute('data-cf-k'));return}
    if(b.hasAttribute('data-cpt')){cache();var kc=b.getAttribute('data-cpt'), D0=window._st2D;st2CfChoisir(D0&&D0.P==='c:'+kc?'tout':'c:'+kc,{haut:true});return}
    if(b.hasAttribute('data-nav')){cache();var S=st2SommDe(b.getAttribute('data-nav'));if(S)st2Aller(S.cible);return}
    if(b.hasAttribute('data-carte')){st2CarteTout();return}
    // le total d'une semaine de la carte : « Ta semaine » la montre ; « Fiche » : la fiche du compte
    if(b.hasAttribute('data-sem')){cache();st2SemChoisir(b.getAttribute('data-sem'));return}
    if(b.hasAttribute('data-fiche')){cache();st2Fiche(b.getAttribute('data-fiche'));return}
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
    // (refonte, étape 6) ↓ ou ↑ sur le bouton des comptes ouvre aussi sa liste
    if((e.key==='ArrowDown'||e.key==='ArrowUp')&&e.target&&e.target.hasAttribute&&e.target.hasAttribute('data-cf')&&!document.getElementById('st2-cf-pop')){e.preventDefault();st2CfOuvrir(e.target);return}
    // (étape 7) de même, ↓ ou ↑ sur un bouton de la rangée collée du téléphone ouvre sa feuille
    if((e.key==='ArrowDown'||e.key==='ArrowUp')&&e.target&&e.target.hasAttribute&&e.target.hasAttribute('data-dk')&&!document.getElementById('st2-fe')){e.preventDefault();st2FeuilleOuvrir(e.target,e.target.getAttribute('data-dk'));return}
    if(e.key!=='Enter'&&e.key!==' ')return;
    // (refonte, étape 5) Au clavier : Entrée sur ce qui porte un terme ouvre sa fiche du dictionnaire (Espace aussi, sur un
    // terme autonome, role=button) ; la carte et les boutons gardent leur rôle.
    var t=e.target;
    if(t&&t.matches&&t.matches('[data-st]')&&!t.hasAttribute('data-kal')&&t.tagName!=='BUTTON'&&(e.key==='Enter'||t.getAttribute('role')==='button')&&st2DefCible(t)){e.preventDefault();fiche(t);return}
    var b=e.target.closest&&e.target.closest('[role=button][data-kal]');if(!b)return;
    e.preventDefault();if(typeof kalDepuisAccueil==='function')kalDepuisAccueil(b.getAttribute('data-kal'),st2Monde());
  });
}

/* ─── 4. L'en-tête et la barre collée ───
   L'en-tête (header.st2-tete, il ne colle pas) : le titre, « Mes trades · Le marché », « Réel · Démo » (seulement pour qui a
   un compte démo). La barre collée (.st2-dock) : la période, « Un mois », et le sommaire. À l'ordinateur (refonte, étape 2),
   l'en-tête a sa ligne (.st2-tete-d) et le dock ses deux rangées (.st2-dk2 : la période, .st2-dk-a, puis le sommaire) — des
   classes que le Swing n'émet pas (swsStyles recopie pour #sws chaque règle qui nomme #st2). La pastille « À jour » n'est
   plus : la couverture du pupitre dit déjà ce que la page a lu, sa bulle dit « Recalculé à chaque saisie ». */
var ST2_PERS=[['30j','30 jours'],['mois','Ce mois'],['3m','3 mois'],['an','Cette année'],['tout','Depuis le début']];
function st2BarreHTML(D,mob){
  var B=D.B;
  var pers=ST2_PERS;
  var mois=/^\d{4}-\d{2}$/.test(B.code);
  var rail='<div class="a2-rail st2-per" role="tablist" aria-label="Période">'
    +pers.map(function(p){var on=B.code===p[0];return '<button type="button" role="tab" aria-selected="'+on+'"'+(on?' class="on"':'')+' data-per="'+p[0]+'">'+p[1]+'</button>'}).join('')
    +(mois?'<button type="button" role="tab" aria-selected="true" class="on st2-mpil">'+B.court+'</button><button type="button" class="st2-mx" aria-label="Revenir aux 30 derniers jours" data-per="30j">×</button>':'')
    +'<button type="button" class="st2-un" aria-haspopup="dialog" aria-expanded="false" onclick="st2MoisOuvrir(this)">Un mois <span aria-hidden="true">▾</span></button>'
    +'</div>';
  var nav='<nav class="st2-nav" aria-label="Sommaire des statistiques" data-carre><div class="st2-nav-in" data-carre>'+st2NavHTML(D)+'</div></nav>';
  var seg=st2MondeSeg(), vue=typeof stmVueSegHTML==='function'?stmVueSegHTML():'', h1='<h1 class="st2-t">Statistiques</h1>';
  var rr='<div class="st2-b-r" data-carre data-st2-rail>'+rail+'</div>';
  // Le dock colle exactement sous la bande défilante ; son voile (::before) couvre la bande, l'espace de 8 px et les coins
  // de la barre, puis s'efface en fondu sous elle (classe st2-colle, st2Colle). Au téléphone, les rubriques suivent la
  // période, sur une seconde rangée.
  // (refonte, étape 6) Le bouton des comptes (#st2-cf) : à l'ordinateur, en tête de la rangée A de la barre collée ; au
  // téléphone, dans l'en-tête, sur toute la largeur.
  var cf=st2CfHTML(D);
  // (refonte, étape 7 — cahier §2.1, §7.1) Au téléphone, plus aucun rail : une seule rangée collée de 48 px (56 avec ses marges),
  // la partie lue ▾ (la feuille du sommaire) et la période ▾ (la feuille des périodes) ; elle s'efface quand on lit vers le bas
  // (st2DockEfface). Le reste de l'en-tête défile avec la page.
  if(mob){var so=st2SommDe(ST2_COUR)||ST2_SOMM[0];
    return '<header class="st2-tete'+(seg?' st2-tete-m':'')+'"><div class="st2-b-g"><div class="st2-b-t">'+h1+vue+'</div></div>'+seg+cf+'</header>'
      +'<div class="st2-dock st2-dk2"><div class="st2-barre st2-dk-r" data-carre>'
      +'<button type="button" class="st2-dk-b st2-dk-somm" data-dk="somm" aria-haspopup="listbox" aria-expanded="false" aria-label="'+a2E(st2DkSommLab(so))+'">'
      +'<span class="st2-dk-i" aria-hidden="true">'+st2Ico(so.ico)+'</span><span class="st2-dk-l">'+st2DkNom(so)+'</span><i class="st2-cf-ch" aria-hidden="true"></i></button>'
      +'<button type="button" class="st2-dk-b st2-dk-per" data-dk="per" aria-haspopup="listbox" aria-expanded="false" aria-label="'+a2E('Période : '+B.court+'. Choisir la période')+'">'
      +'<span class="st2-dk-l">'+B.court+'</span><i class="st2-cf-ch" aria-hidden="true"></i></button></div></div>'}
  return '<header class="st2-tete st2-tete-d">'+h1+vue+seg+'</header>'
    +'<div class="st2-dock st2-dk2"><div class="st2-barre" data-carre><div class="st2-dk-a">'+cf+rr+'</div>'+nav+'</div></div>';
}
/* Le sélecteur « Réel · Démo » de la page (outils/demo/demo.js) : rien pour un membre sans compte démo. */
function st2MondeSeg(){return typeof jdMondeSegHTML==='function'?jdMondeSegHTML('stats',{cls:'st2-monde'}):''}
/* La pastille « Démo » du pupitre : la page lit tes comptes démo (une capsule grise d'Apple, sa bulle dit pourquoi). */
function st2DemoPil(D){
  if(!D||D.monde!=='demo')return '';
  return '<span class="st2-court ap-badge dmo-pil"'+st2Tip('<div class="a2-tt-h"><b>Démo</b></div><div>Tes comptes démo seulement : ton entraînement, sans argent réel. Tes comptes réels se lisent en « Réel ».</div>')+' tabindex="0">Démo</span>';
}
/* La pastille du filtre des comptes dans l'étiquette du pupitre (« Apex · 5 comptes », refonte, étape 6) : un clic ouvre la liste ;
   sa bulle dit ce que lit la page. Rien avec « Tous tes comptes ». */
function st2CfPil(D){
  if(!D||!D.P||D.P==='tout')return '';
  var lib=st2PorteeLib(D.data,D.monde,D.P), ph=ST2_PH.filter(function(x){return 'ph:'+x[0]===D.P})[0];
  var tip='<div class="a2-tt-h"><b>'+a2E(lib)+'</b></div><div>'+(ph?'La page lit '+ph[2]+(ph[0]==='challenge'?' : celles d’un compte devenu financé y comptent aussi.':'.')
    :'La page lit ces comptes seulement'+(D.monde==='demo'?'.':' ; « Ajouter à ma Discipline » vaut pour tous tes comptes.'))+'</div><em>Un clic : choisir d’autres comptes</em>';
  // (le bouton porte la pastille d'Apple : une capsule de 22 px, une cible de 40 px au doigt)
  return '<button type="button" class="st2-cf-pil" data-cf aria-haspopup="listbox" aria-expanded="false"'+st2Tip(tip)
    +' aria-label="'+a2E('Comptes : '+lib+'. Choisir les comptes de tes statistiques')+'"><span class="st2-court ap-badge" data-casse="non">'+a2E(lib)+'</span></button>';
}
/* Une période vide sous un filtre des comptes : un troisième choix, « Tous tes comptes » (cahier §6.3). */
function st2CfToutHTML(D){return D&&D.P&&D.P!=='tout'?'<button type="button" class="a2-btn" data-cf-k="tout">'+(D.monde==='demo'?'Tous tes comptes démo':'Tous tes comptes')+'</button>':''}
/* ─── Les feuilles du téléphone (refonte, étape 7 — cahier §7.2) ───
   La rangée collée ouvre deux feuilles au bas de l'écran, la liste maison d'Apple (.jd-cf-pop, role=listbox) de celle des comptes :
   le sommaire (une ligne par partie : son symbole, son nom, sa réponse courte, une coche sur la partie lue ; un toucher y mène) et
   la période (les cinq périodes et leurs dates, puis « Un mois… », qui ouvre la grille des mois, elle aussi en feuille). ↑ ↓ Début
   Fin, Entrée, Échap (le focus revient au bouton), Tab ; un toucher dehors et tout nouveau rendu les ferment. */
function st2FeArgent(t){return a2E(t).replace(/([+−]\$[\d,.]+k?)/g,function(m){return '<b class="'+(m.charAt(0)==='+'?'st2-up':'st2-dn')+'">'+m+'</b>'})}
function st2FeOk(on){return '<i class="st2-cf-ok" aria-hidden="true">'+(on&&typeof jdSF==='function'?jdSF('checkmark'):'')+'</i>'}
function st2SommFeuille(D){
  return '<div class="st2-cf-g" role="presentation">Aller à</div>'+st2SommVu(D).map(function(s){
    var on=s.id===ST2_COUR, V=st2RubVerdict(D,s.id), c=V&&V.court?V.court:'';
    return '<button type="button" role="option" class="st2-cf-o" aria-selected="'+on+'" data-nav="'+s.id+'" tabindex="-1" aria-label="'+a2E(s.tab+(c?' : '+c:''))+'">'
      +'<span class="st2-cf-i" aria-hidden="true">'+st2Ico(s.ico)+'</span><span class="st2-cf-t"><b>'+s.tab+'</b>'+(c?'<em>'+st2FeArgent(c)+'</em>':'')+'</span>'+st2FeOk(on)+'</button>';
  }).join('');
}
function st2PerFeuille(D){
  var B=D.B, mois=/^\d{4}-\d{2}$/.test(B.code);
  // (les dates de chaque période ; « Depuis le début » part de ta première séance)
  var j0=Object.keys((D.Sall&&D.Sall.parJour)||{}).filter(function(k){return k<=D.auj}).sort()[0];
  var dates=function(b){return b.code==='tout'?(j0?'depuis le '+st2Jour(j0):'toute ton histoire'):st2JourCourt(b.de)+' → '+st2JourCourt(b.a)};
  return '<div class="st2-cf-g" role="presentation">Période</div>'+ST2_PERS.map(function(p){var on=B.code===p[0], b=st2Bornes(p[0]), dt=dates(b);
    return '<button type="button" role="option" class="st2-cf-o" aria-selected="'+on+'" data-per="'+p[0]+'" tabindex="-1" aria-label="'+a2E(p[1]+' : '+dt)+'">'
      +'<span class="st2-cf-t"><b>'+p[1]+'</b><em>'+a2E(dt)+'</em></span>'+st2FeOk(on)+'</button>'}).join('')
    +'<button type="button" role="option" class="st2-cf-o" aria-selected="'+mois+'" data-mois tabindex="-1" aria-haspopup="dialog" aria-label="'+a2E('Un mois'+(mois?' : '+B.lib:'')+'. Choisir un mois')+'">'
      +'<span class="st2-cf-t"><b>Un mois…</b><em>'+(mois?a2E(st2Cap(B.lib))+' · un autre mois':'Choisir un mois dans la grille')+'</em></span>'+st2FeOk(mois)+'</button>';
}
function st2FeuilleOuvrir(btn,quoi){
  var deja=document.getElementById('st2-fe');
  if(deja){var q0=deja._quoi;st2FeuilleFermer(q0!==quoi);if(q0===quoi)return}
  var D=window._st2D;if(!D||!btn)return;
  st2CfFermer(true);st2MoisFermer(true);
  var pop=document.createElement('div');
  pop.id='st2-fe';pop.className='st2-cf-pop st2-fe jd-cf-pop';pop._quoi=quoi;
  pop.setAttribute('role','listbox');pop.setAttribute('aria-label',quoi==='somm'?'Sommaire des statistiques':'Période des statistiques');pop.setAttribute('data-casse','non');
  pop.innerHTML=st2AvecCache(function(){return quoi==='somm'?st2SommFeuille(D):st2PerFeuille(D)});
  document.body.appendChild(pop);
  pop._btn=btn;btn.setAttribute('aria-expanded','true');
  pop.addEventListener('click',function(e){var o=e.target.closest('.st2-cf-o');if(o)st2FeuilleChoisir(o)});
  pop.addEventListener('keydown',function(e){
    var l=[].slice.call(pop.querySelectorAll('.st2-cf-o')), i=l.indexOf(document.activeElement);
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();st2FeuilleFermer();return}
    if(e.key==='Tab'){st2FeuilleFermer();return}
    var j=e.key==='ArrowDown'?i+1:e.key==='ArrowUp'?i-1:e.key==='Home'?0:e.key==='End'?l.length-1:null;
    if(j!=null&&l.length){e.preventDefault();l[Math.max(0,Math.min(l.length-1,j))].focus()}
  });
  var dehors=function(e){if(!pop.contains(e.target)&&e.target!==btn&&!btn.contains(e.target))st2FeuilleFermer(true)};
  setTimeout(function(){if(pop.isConnected)document.addEventListener('pointerdown',dehors,true)},0);
  pop._dehors=dehors;
  var f=pop.querySelector('.st2-cf-o[aria-selected="true"]')||pop.querySelector('.st2-cf-o');if(f)f.focus({preventScroll:true});
  if(f&&f.scrollIntoView)try{f.scrollIntoView({block:'nearest'})}catch(e){}
}
function st2FeuilleFermer(sansFocus){
  var pop=document.getElementById('st2-fe');if(!pop)return;
  if(pop._dehors)document.removeEventListener('pointerdown',pop._dehors,true);
  var b=pop._btn;pop.remove();
  if(b&&b.isConnected){b.setAttribute('aria-expanded','false');if(!sansFocus)b.focus({preventScroll:true})}
}
/* Une ligne choisie : une partie (la page y descend, la rangée collée revient), une période, ou « Un mois… » (la grille). */
function st2FeuilleChoisir(o){
  var pop=document.getElementById('st2-fe'), btn=pop&&pop._btn;
  st2FeuilleFermer(true);
  if(o.hasAttribute('data-nav')){var S=st2SommDe(o.getAttribute('data-nav'));if(btn&&btn.isConnected)btn.focus({preventScroll:true});if(S)st2Aller(S.cible);return}
  if(o.hasAttribute('data-mois')){var b=document.querySelector('#st2 .st2-dk-per')||btn;if(b){b.focus({preventScroll:true});st2MoisOuvrir(b)}return}
  if(o.hasAttribute('data-per')){st2Per(o.getAttribute('data-per'));var nb=document.querySelector('#st2 .st2-dk-per');if(nb)nb.focus({preventScroll:true})}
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
    // (au téléphone, le focus revient au bouton de la période de la rangée collée — refonte, étape 7)
    st2Per(b.getAttribute('data-k'));var pl=document.querySelector('#st2 .st2-mpil')||document.querySelector('#st2 .st2-dk-per');if(pl)pl.focus({preventScroll:true})});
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
  setTimeout(function(){if(pop.isConnected)document.addEventListener('pointerdown',dehors,true)},0);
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
  return '<span class="st2-court st2-ech ap-badge"'+st2Tip('<div class="a2-tt-h"><b>À confirmer</b></div><div>Lu sur '+st2Plur(n,u)+' : il en faut '+sur+' pour s’y fier.</div>')+' tabindex="0">'+st2Plur(n,u)+' · à confirmer</span>';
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
/* Les libellés des quatre chiffres clés : le pupitre et la bulle du verdict les nomment de la même façon. */
function st2KLab(u){return {esp:u==='T'?'Un trade en moyenne':'Un jour en moyenne',pf:'Profit factor',reu:u==='T'?'Trades gagnants':'Jours verts',rec:'Plus grosse baisse'}}
/* Le verdict de l'essentiel : il se juge sur les chiffres posés sous lui — le P&L (N face à N0, tous comptes, jour par
   jour), le chiffre 1 (un trade en moyenne, dans l'unité des tuiles : le trade dès qu'il y a des relevés, sinon le jour)
   et le nombre de trades (n, n0, dans la couverture). L'écart du P&L est un fait (max($50, 5 %)) ; « mieux par trade » est
   une affirmation : elle exige st2Tient entre les valeurs de la période et celles de la jumelle (un seul groupe), sinon
   « à peu près autant ». Sans jumelle (ou moins de 5 jours avant), le verdict dit ce que la période a fait. En « Depuis le
   début » : la même table sur tes 30 derniers jours face aux 30 d'avant. Rend {titre, phrase, bouge, cls, ligne, rien}. */
function st2Verdict(D){return D._vd||(D._vd=st2Verdict0(D))}
function st2Verdict0(D){
  var B=D.B, tout=B.code==='tout', u=st2Unite(D), tr=u==='T', Bt=st2Base(D,u), c=Bt.c, c0=Bt.c0, K=st2KLab(u);
  var EJ=tout?(D.tend&&D.tend.EJ):D.EJ, EJ0=tout?(D.tend&&D.tend.EJ0):D.EJ0;
  var r={titre:'',phrase:'',bouge:'',cls:'tient',ligne:'',rien:''};
  var bilan=function(E){return st2M(E.net,true)+' en '+a2Plur(E.n,'jour tradé','jours tradés')+', '+E.g+' vert'+(E.g>1?'s':'')+'.'};
  var sens=function(E){return E.net>0.005?'Tu gagnes.':E.net<-0.005?'Tu perds.':'À l’équilibre.'};
  // Depuis le début, sans séance ces 30 derniers jours : le bilan de toute l'histoire.
  if(tout&&!(EJ&&EJ.n)){r.titre=sens(D.EJ);r.phrase=bilan(D.EJ)+' Aucune séance ces 30 derniers jours.';return r}
  if(tout)r.ligne='Sur tes 30 derniers jours';
  // Rien à comparer : pas de jumelle, ou moins de 5 jours avant.
  var n0j=EJ0&&EJ0.n?EJ0.n:0;
  if(n0j<5){r.cls='premiere';r.titre=sens(EJ);r.phrase=bilan(EJ);r.rien=n0j?'Rien à comparer : '+a2Plur(n0j,'jour')+' avant':'Rien à comparer';return r}
  var dN=st2DeltaR(EJ.net,EJ0.net,1,50,ST2_RD.usd), eN=dN.etat==='mieux'||dN.etat==='moins'?dN.etat:'egal';
  var Nr=st2R(EJ.net), N0r=st2R(EJ0.net), Dd=st2M(Math.abs(Nr-N0r));
  var e=c?c.esper:0, e0=c0?c0.esper:0, X=st2M(e,true), Y=st2M(e0,true), n=c?c.n:0, n0=c0?c0.n:0, cmp='('+X+' contre '+Y+')';
  var Un=tr?'Un trade':'Un jour', un=tr?'un trade':'un jour', Chq=tr?'Chaque trade':'Chaque jour', pl=function(k){return a2Plur(k,tr?'trade':'jour')};
  var pris=tr?'tu as pris '+n+' trades contre '+n0:'tu as tradé '+n+' jours contre '+n0;
  // L'écart par trade : les trades (ou les jours) de la période face à ceux de la jumelle.
  var imp=tr&&n0<ST2_SEUIL.trade[0], eE='egal';
  if(!imp&&c&&c0){
    var V=tr?(tout?D.tend.T:D.T):(tout?D.tend.J:D.J).map(function(j){return j.v}), V0=tr?(tout?D.tend.T0:D.T0):(tout?D.tend.J0:D.J0).map(function(j){return j.v});
    r.Re=st2Tient(V,V0,{k:1,u:tr?'trade':'jour'});if(st2Passe(r.Re))eE=r.Re.d>0?'mieux':'moins';
  }
  r.dN=eN;r.dE=imp?'impossible':eE;
  var vb=function(x){return x>=0?'te rapporte':'te coûte'};
  var plus=function(x){return x>=0?'te rapporte plus':'te coûte moins'}, moins=function(x){return x>=0?'te rapporte moins':'te coûte plus'};
  // (finition, 1er novembre 2026) Sans écart net (st2Tient), la phrase ne dit plus « à peu près autant » quand la tuile 1 montre
  // une flèche : elle dit le sens, et qu'il ne suffit pas encore (la flèche de la tuile passe en gris, « pas encore net »).
  var dT=c&&c0?st2DeltaR(e,e0,1,tr?1:5,ST2_RD.usd).etat:'egal';
  var peu=function(f){return f(e).replace(/ (plus|moins)$/,' un peu $1')+' qu’avant '+cmp+', pas encore assez pour le dire'};
  var autant=function(){return dT==='mieux'?peu(plus):dT==='moins'?peu(moins):vb(e)+' à peu près autant qu’avant '+cmp};
  if(imp){
    r.titre=eN==='mieux'?'Tu progresses.':eN==='moins'?'Tu recules.':'Tu tiens ton niveau.';
    r.phrase=(eN==='egal'?'Ton P&L tient':'Ton P&L '+(Nr>N0r?'monte':'baisse')+' de '+Dd)+' ; avant, trop peu de trades relevés ('+n0+') pour comparer un trade.';
  }else if(eN==='egal'){
    r.titre='Tu tiens ton niveau.';
    r.phrase=eE==='egal'?'Ton P&L tient, et '+un+' '+autant()+'.'
      :'Ton P&L tient ; '+un+' '+(eE==='mieux'?plus(e):moins(e))+' qu’avant ('+X+' contre '+Y+', '+pl(n)+').';
  }else if(eE==='egal'){
    r.titre=eN==='mieux'?'Tu progresses.':'Tu recules.';
    r.phrase='Ton P&L '+(eN==='mieux'?'monte':'baisse')+' de '+Dd+' : '+pris+', et '+un+' '+autant()+'.';
  }else if(eN===eE){
    r.titre=eN==='mieux'?'Tu progresses.':'Tu recules.';
    r.phrase=Un+' '+(eE==='mieux'?plus(e):moins(e))+' qu’avant ('+X+' contre '+Y+', '+pl(n)+').';
  }else if(eN==='moins'){
    r.titre='Mieux par '+(tr?'trade':'jour')+', moins bien au total.';
    r.phrase=Chq+' '+plus(e)+' '+cmp+', mais '+(tr?'tu en as pris '+n+' contre '+n0:'tu as tradé '+n+' jours contre '+n0)+'.';
  }else{
    r.titre='Mieux au total, moins bien par '+(tr?'trade':'jour')+'.';
    r.phrase=e<0&&n<n0?'Tu perds moins parce que tu trades moins ('+(tr?n+' trades contre '+n0:n+' jours contre '+n0)+') ; '+st2Min(Chq)+' '+moins(e)+' '+cmp+'.'
      :'Ton P&L monte parce que '+pris+' ; '+st2Min(Chq)+' '+moins(e).replace(/^te /,'')+' '+cmp+'.';
  }
  r.cls=r.titre==='Tu progresses.'?'progresse':r.titre==='Tu recules.'?'recule':'tient';
  // Ce qui a le plus bougé parmi les autres chiffres clés, aux valeurs exactes des tuiles.
  var L=[];
  if(c&&c0&&!Bt.court){
    if(c.pf!=null&&c0.pf!=null&&isFinite(c.pf)&&isFinite(c0.pf)){var dP=st2DeltaR(c.pf,c0.pf,1,0.1,ST2_RD.x);if(dP.etat==='mieux'||dP.etat==='moins')L.push({rel:Math.abs(c.pf-c0.pf)/Math.max(Math.abs(c0.pf),1e-6),t:K.pf+' : de '+st2Pf(c0.pf)+' à '+st2Pf(c.pf)+'.'})}
    if(c.taux!=null&&c0.taux!=null){var dT=st2DeltaR(c.taux,c0.taux,1,2,ST2_RD.pct);if(dT.etat==='mieux'||dT.etat==='moins')L.push({rel:Math.abs(c.taux-c0.taux)/Math.max(Math.abs(c0.taux),1e-6),t:K.reu+' : de '+st2Pct(c0.taux)+' à '+st2Pct(c.taux)+'.'})}
  }
  if(EJ&&EJ0&&!D.court0){var dD=st2DeltaR(-EJ.dd,-EJ0.dd,1,50,ST2_RD.usd);if(dD.etat==='mieux'||dD.etat==='moins')L.push({rel:Math.abs(EJ.dd-EJ0.dd)/Math.max(EJ0.dd,1e-6),t:K.rec+' : de '+(EJ0.dd?st2M(-EJ0.dd):'$0')+' à '+(EJ.dd?st2M(-EJ.dd):'$0')+'.'})}
  L.sort(function(a,b){return b.rel-a.rel});
  if(L.length)r.bouge=L[0].t;
  return r;
}
function st2VerdictHTML(D){
  var B=D.B, J=D.J, E=D.EJ, E0=D.EJ0, tout=B.code==='tout', ton=ST2_TON;
  var court=!!D.court0, V=D.periodeVide?null:st2Verdict(D);
  // Une seule pastille d'échantillon : « Historique court », ou « Rien à comparer » (la jumelle n'a pas 5 jours).
  var past='';
  // (refonte, étape 4 : sous 10 trades relevés aussi — les écarts des chiffres clés se taisent alors, la pastille dit pourquoi)
  var nTr=D.T.length, cTr=nTr&&nTr<ST2_SEUIL.trade[0];
  if((J.length&&J.length<5)||cTr)past=st2Pastille('Historique court',(J.length<5?a2Plur(J.length,'jour tradé','jours tradés'):a2Plur(nTr,'trade relevé','trades relevés'))+' seulement '+B.sur+'.','Le verdict dit ce que la période a fait ; les écarts se liront à '+(J.length<5?'5 jours':ST2_SEUIL.trade[0]+' trades')+'.');
  else if(V&&V.rien){var n0p=tout?(D.tend&&D.tend.EJ0?D.tend.EJ0.n:0):(E0?E0.n:0);
    past=st2Pastille(V.rien,(tout?'Tes 30 jours d’avant':st2Cap(B.prec.lib))+' : '+(n0p?a2Plur(n0p,'jour tradé','jours tradés')+', pas de quoi comparer.':'aucun jour tradé.'),'Le verdict dit ce que la période a fait.')}
  // Le mot géant de la période (le seul de la page) : en bas de la colonne de gauche, coupé par le bord du haut du pupitre
  // (derrière la courbe, il se lisait comme un graphique) ; --n, son nombre de lettres, règle sa taille (classe .bas : le
  // Swing garde sa place) ; au téléphone, il se cache (la période est déjà dans l'étiquette).
  var mot=st2MotPer(B), fond='<span class="st2-s-mot bas" aria-hidden="true" style="--n:'+Math.max(4,mot.length)+'">'+a2E(mot)+'</span>';
  // (l'étiquette nomme le P&L de référence : « P&L de trading · 30 derniers jours »)
  // (refonte, étape 6 : la pastille du filtre des comptes, « Apex · 5 comptes » ; un clic ouvre la liste)
  var lab='<div class="st2-s-lab"><span>P&amp;L de trading · '+(tout?'depuis le début':a2E(B.titre))+'</span>'+st2DemoPil(D)+st2CfPil(D)+past+'</div>';
  // La couverture, en une ligne : les jours, les séances et les comptes, les trades relevés (et ceux de la jumelle). Sa bulle
  // dit ce que compte chaque mot, et que la page se recalcule à chaque saisie, à l'heure de Paris (la pastille « À jour »
  // de la barre n'est plus).
  var cv=D.cov, avT=!tout&&B.prec&&cv.nT0?'<em class="st2-cov-av"> ('+(cv.nT0>=1000?st2Nb(cv.nT0,0):cv.nT0)+' avant)</em>':'';
  // (refonte, étape 5) Ses mots du jargon, « séances » et « trades relevés », se soulignent : la couverture a déjà sa bulle,
  // qui les définit (en court : la bulle tient en 280 caractères).
  var covTip=st2Tip('<div class="a2-tt-h"><b>Ce que lit la page</b></div><div>Un jour tradé : une date, tous tes comptes additionnés.</div>'
    +'<div class="st2-tt-d"><b>Séance</b> : un compte, un jour.</div><div class="st2-tt-d"><b>Trade relevé</b> : une entrée et sa sortie, lues dans ton CSV Tradovate ; copié sur des comptes linkés, il compte une fois.</div>'
    +'<em>Recalculé à chaque saisie · heures de Paris</em>');
  // (finition, 1er novembre 2026 : « (44 avant) » collé aux trades qu'il compte, puis « · sur 57 séances » ; chaque morceau dans un
  // seul span, qui passe à la ligne comme une phrase — au téléphone, plus de colonnes « trades / relevés | sur 57 / séances »)
  var cov='<p class="st2-cov st2-tt-t"'+covTip+' tabindex="0"><span>'+st2Ico('cal')+'<span class="st2-cov-t">'+st2Plur(cv.journees,'jour tradé','jours tradés')+'</span></span><span>'+st2Ico('pile')+'<span class="st2-cov-t">'+st2Plur(cv.seances,st2Def('seance','séance',true),st2Def('seance','séances',true))+' sur '+st2Plur(cv.comptes,'compte')+'</span></span>'
    +(cv.nT?'<span>'+st2Ico('trade')+'<span class="st2-cov-t">'+st2Plur(cv.nT,st2Def('trade','trade relevé',true),st2Def('trade','trades relevés',true))+avT+(cv.seancesReleve<cv.seances?' · sur '+st2Plur(cv.seancesReleve,'séance'):'')+'</span></span>':'')
    +(cv.copies>0?'<span class="st2-cop"'+st2Tip('<div class="a2-tt-h"><b>Comptes linkés</b></div>'+st2DefLigne('lies',true)+'<div>'+a2Plur(cv.copies,'copie')+' sur tes comptes linkés : l’argent additionne chaque compte ; tes habitudes comptent chaque trade une fois.</div>')+' tabindex="0">'+st2Ico('lien')+st2Def('lies','comptes linkés',true)+'</span>':'')
    +'</p>';
  // « Dans ta poche » (refonte, étape 2) : l'argent réel de la période, posé à côté du P&L de tes séances ; un clic mène à
  // « Ton argent réel ». Ni en Démo, ni sans comptabilité, ni sur une période sans payout ni dépense (Ton argent réel
  // répond alors « depuis le début »).
  var Ag=st2Arg(D), poche=Ag&&!Ag.vide&&Ag.n?'<button type="button" class="st2-poche" data-aller="st2-argent" aria-label="'+a2E('Dans ta poche : '+st2M(Ag.net,true)+' '+B.sur+'. Voir ton argent réel')+'">'
    +'<span>Dans ta poche</span><b class="'+st2Sgn(Ag.net)+'">'+st2M(Ag.net,true)+'</b>'+a2Ico('fleche')+'</button>':'';
  if(D.periodeVide){
    return '<section class="st2-salle t-nul vide" id="st2-verdict" aria-labelledby="st2-verdict-q st2-verdict-t" data-carre><span class="st2-sr" id="st2-verdict-q">Où j’en suis ?</span>'
      +'<div class="st2-s-c">'+fond+'<div class="st2-s-g">'+lab+'<div class="st2-net nul">$0</div>'
      +'<h2 id="st2-verdict-t" class="st2-ve-v premiere">Rien '+B.sur+'</h2>'
      +'<div class="a2-vide st2-vide-p"><span>Aucune séance ni aucun trade sur cette période'+(D.P&&D.P!=='tout'?', pour « '+a2E(st2PorteeLib(D.data,D.monde,D.P))+' »':'')+'.</span>'
      +'<div class="st2-vide-b">'+st2PerVides(B)+st2CfToutHTML(D)+'</div></div>'
      +poche+cov+'</div>'
      +'<div class="st2-s-d"><div class="st2-sc vide"><span>'+st2Ico('courbe')+'Aucun jour tradé '+B.sur+'</span></div><div class="st2-cb vide" aria-hidden="true"></div></div></div></section>';
  }
  var txt=V.titre, cls=V.cls, phr=(V.phrase+(V.bouge?' '+V.bouge:'')).trim();
  // Le net en grand et son écart à la jumelle (en « Depuis le début » : tes 30 derniers jours).
  var net='<div class="st2-net st2-compte '+st2Sens(E.net)+'" data-v="'+E.net.toFixed(2)+'" data-f="usds">'+st2M(E.net,true)+'</div>';
  var chip;
  if(tout)chip=D.tend&&D.tend.EJ.n?'<span class="st2-s-cmp neutre">30 derniers jours : <b class="'+st2Sgn(D.tend.EJ.net)+'">'+st2M(D.tend.EJ.net,true)+'</b></span>':'';
  else if(!(E0&&E0.n))chip='<span class="st2-s-cmp neutre">Rien sur '+B.prec.lib+'</span>';
  else if(court)chip='<span class="st2-s-cmp neutre">'+st2Cap(B.prec.lib)+' : '+a2Plur(E0.n,'jour','jours')+' seulement</span>';
  else{var dN=st2DeltaR(E.net,E0.net,1,50,ST2_RD.usd);
    chip='<span class="st2-s-cmp '+(dN.etat==='mieux'||dN.etat==='moins'?dN.etat:'egal')+'"'+st2Tip('<div class="a2-tt-h"><b>Face '+B.prec.aux+'</b></div><div>'+st2Cap(B.prec.lib)+' : '+st2M(E0.net,true)+' en '+a2Plur(E0.n,'jour tradé','jours tradés')+'.</div>')+' tabindex="0">'
      +st2DeltaHTML(dN,ST2_F.usd)+' <small>'+st2PqLab('face '+B.prec.aux+' ('+st2M(E0.net,true)+')')+'</small></span>'}
  // (finition, 1er novembre 2026) une seule pastille : celle de l'étiquette dit déjà qu'il n'y a rien à comparer
  if(past&&!tout&&(!(E0&&E0.n)||court))chip='';
  // La courbe, le code-barres, l'axe.
  var de=tout?(J.length?J[0].iso:D.auj):B.de, a=tout?(J.length?J[J.length-1].iso:D.auj):B.a;
  var Sr=st2Serie(J,de,a), G=(!tout&&B.prec&&D.J0&&D.J0.length)?st2Serie(D.J0,B.prec.de,B.prec.a):null;
  D._sr=Sr;
  var anD=String(Sr.de).slice(0,4)!==String(Sr.a).slice(0,4), jd=anD?st2Jour:st2JourCourt;
  var axe='<div class="st2-s-ax" aria-hidden="true"><span>'+jd(Sr.de)+'</span>'+(Sr.unite!=='jour'?'<em>1 barre = 1 '+Sr.unite+'</em>':'')+'<span>'+jd(Sr.a)+'</span></div>';
  var courbe=st2SalleCourbeHTML(D,Sr,G);
  // La légende : la période cumulée, sa jumelle et où elle a fini, la plus grosse baisse quand elle est marquée.
  // (« t-pos » et non « pos » : la classe courte « .pos » du site colorerait tout le texte de la légende)
  var leg='<div class="st2-sc-leg" aria-hidden="true"><span class="l t-'+ton+'"><i></i>'+(tout?'Toute ton histoire, cumulée':a2E(st2Cap(B.lib))+', cumulé'+(B.pl?'s':''))+'</span>'
    +(G&&G.cols.some(function(o){return o.n})?'<span class="g"><i></i>'+st2Cap(B.prec.lib)+' · '+st2M(G.cols[G.cols.length-1].cum,true)+'</span>':'')
    +(D._recM?'<span class="recz"><i></i>Plus grosse baisse</span>':'')+'</div>';
  // La forme simplifiée : en vue, le titre du verdict ; sa phrase (les chiffres des tuiles qu'il compare, puis ce qui a le
  // plus bougé) dans sa bulle, et lue par un lecteur d'écran.
  var vTip=phr?st2Tip('<div class="a2-tt-h"><b>'+a2E(txt)+'</b></div><div>'+a2E(phr)+'</div>'):'';
  // (la question de l'essentiel, lue par un lecteur d'écran avec sa réponse, le titre du verdict — cahier §2.2)
  return '<section class="st2-salle t-'+ton+'" id="st2-verdict" aria-labelledby="st2-verdict-q st2-verdict-t" data-carre><span class="st2-sr" id="st2-verdict-q">Où j’en suis ?</span>'
    +'<div class="st2-s-c">'+fond+'<div class="st2-s-g">'+lab+net+chip
      +(V.ligne?'<p class="st2-ve-l">'+V.ligne+'</p>':'')
      // (le verdict et « Dans ta poche » côte à côte : le P&L de tes séances juge la période, ta poche dit l'argent réel)
      +'<div class="st2-ve-r"><h2 id="st2-verdict-t" class="st2-ve-v '+cls+'">'+(vTip?'<span class="st2-tt-t"'+vTip+' tabindex="0">'+txt+st2Pq()+'</span>':txt)+'</h2>'+poche+'</div>'
      +(phr?'<p class="st2-ve-p st2-sr">'+st2Nw(a2E(phr))+'</p>':'')+cov+'</div>'
    +'<div class="st2-s-d">'+leg+courbe+st2CodeHTML(D,Sr)+axe+'</div></div>'
    +st2KsHTML(D)+'</section>';
}
/* La courbe du pupitre : le cumul, colonne après colonne, vert au-dessus de zéro, rouge en dessous ; la
   période jumelle en fantôme, ramenée à la même position relative ; viseur et bulle (st2SalleViseur). La plus grosse
   baisse y est marquée (reprise de « Ta courbe », refonte, étape 2) : un filet gris au niveau du sommet, du sommet au
   creux, puis un trait rouge plein jusqu'au creux — jour par jour, celle du chiffre « Plus grosse baisse » (st2Recul) ;
   par semaine ou par mois, celle de la courbe dessinée. */
function st2SalleCourbeHTML(D,Sr,G){
  var C=Sr.cols, K=C.length, B=D.B, W=600, H=160;
  D._recM=false;
  var pts=[];C.forEach(function(o,i){if(o.n>0)pts.push({i:i,o:o})});
  if(!pts.length)return '<div class="st2-sc vide"><span>'+st2Ico('courbe')+'Aucun jour tradé '+B.sur+'</span></div>';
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
  // La plus grosse baisse : d'où (le sommet, ou le départ de la courbe à zéro) à où (le creux).
  var rb=null;
  if(Sr.unite==='jour'){
    var P=st2Recul(D).pire, ix={};C.forEach(function(o,i){ix[o.k]=i});
    if(P&&P.mt>0.005&&ix[P.bas]!=null&&(P.deI<0||ix[P.de]!=null))rb={xa:P.deI<0?0:X(ix[P.de]),xb:X(ix[P.bas]),ya:Y(P.pic),yb:Y(P.pic-P.mt)};
  }else{
    var pic=0, px=0, mt=0;
    pts.forEach(function(x){var v=x.o.cum;if(v>=pic){pic=v;px=X(x.i)}else if(pic-v>mt){mt=pic-v;rb={xa:px,xb:X(x.i),ya:Y(pic),yb:Y(v)}}});
  }
  // (finition, 1er novembre 2026) La plus grosse baisse se montre comme une plage — du jour du sommet au jour du creux, du niveau
  // du sommet à celui du creux, un fond gris plein derrière la courbe — et son montant écrit sous le creux : une barre verticale
  // posée le dernier jour se lisait comme une chute d'un jour. Classes que seul « Mes trades » émet (le Swing garde les siennes).
  var rec='', recL='';
  if(rb&&rb.xb-rb.xa>1&&rb.yb-rb.ya>1){
    D._recM=true;
    rec='<rect class="st2-sc-recz" x="'+rb.xa.toFixed(1)+'" y="'+rb.ya.toFixed(1)+'" width="'+(rb.xb-rb.xa).toFixed(1)+'" height="'+(rb.yb-rb.ya).toFixed(1)+'"/>'
      +'<path class="st2-sc-rech" d="M'+rb.xa.toFixed(1)+' '+rb.ya.toFixed(1)+' H'+rb.xb.toFixed(1)+'" vector-effect="non-scaling-stroke"/>';
    // (à droite du creux, la courbe remonte : rien n'y croise le montant ; à gauche, avant le sommet, elle peut être plus basse — le
    // montant ne passe à gauche que tout près du bord droit)
    var mtR=Sr.unite==='jour'?st2Recul(D).pire.mt:(rb.ya-rb.yb)/H*sp*-1, xr=rb.xb/W*100, dr=xr>(st2Mobile()?80:86);
    // (son montant n'est pas répété quand il est celui du P&L : la baisse court alors du premier jour à aujourd'hui ; ni quand la
    // courbe est par semaine ou par mois — sa baisse n'est pas celle, jour par jour, de la tuile « Plus grosse baisse » : deux
    // montants sous le même nom)
    if(Sr.unite==='jour'&&Math.abs(Math.abs(mtR)+D.EJ.net)>=1)recL='<span class="st2-sc-rec'+(dr?' g':'')+'" aria-hidden="true" style="left:'+xr.toFixed(2)+'%;top:'+(rb.yb/H*100).toFixed(2)+'%">'+st2M(-Math.abs(mtR))+'</span>';
  }
  var svg='<svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" aria-hidden="true" data-carre>'
    +'<defs><clipPath id="'+U+'h">'+dec.g+'</clipPath><clipPath id="'+U+'b">'+dec.p+'</clipPath></defs>'
    +'<line class="z" x1="0" x2="'+W+'" y1="'+y0.toFixed(1)+'" y2="'+y0.toFixed(1)+'" vector-effect="non-scaling-stroke"/>'+gh+rec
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
  var aria='Ton P&L cumulé sur '+a2Plur(D.J.length,'jour tradé','jours tradés')+', '+st2M(D.EJ.net,true)+' : flèches pour passer d’'+(Sr.unite==='mois'?'un mois':'un'+(Sr.unite==='semaine'?'e semaine':' jour'))+' à l’autre';
  return '<div class="st2-sc" tabindex="0" role="img" aria-label="'+a2E(aria)+'" data-carre>'+svg+recL+'<i class="st2-sc-x" aria-hidden="true"></i>'+dots+'<i class="st2-sc-v" aria-hidden="true"></i></div>';
}
/* Le code-barres des journées : une barre par colonne, au-dessus de zéro si elle gagne, en dessous si elle
   perd, un trait orange pour une journée à zéro, rien un jour sans séance. Un clic ouvre le jour. */
function st2CodeHTML(D,Sr){
  var C=Sr.cols, u=Sr.unite, mx=Math.max.apply(null,C.map(function(o){return Math.abs(o.v)}).concat([1e-9]));
  var html=C.map(function(o,i){
    if(!o.n)return '<i class="v" data-iso="'+o.k+'" style="--q:'+i+'"></i>';
    var cl=o.v>0.005?'g':o.v<-0.005?'p':'z', h=cl==='z'?0:Math.max(8,Math.abs(o.v)/mx*100);
    var titre=st2ColLib(o,u);
    var lignes=(u==='jour'?a2Plur(o.c||1,'compte'):a2Plur(o.n,'jour tradé','jours tradés'))+(o.t?' · '+a2Plur(o.t,'trade'):'');
    var tip=st2Tip('<div class="a2-tt-h"><b class="'+st2Sgn(o.v)+'">'+st2M(o.v,true)+'</b></div><div>'+titre+'</div><em>'+lignes+' · cumulé '+st2M(o.cum,true)+'</em>');
    return '<i class="'+cl+'" data-iso="'+o.k+'" style="--h:'+h.toFixed(1)+'%;--q:'+i+'" tabindex="0"'+tip+(u==='jour'?' role="button" data-kal="'+o.iso+'"':'')+' aria-label="'+a2E(titre+', '+st2M(o.v,true))+'"></i>';
  }).join('');
  return '<div class="st2-cb'+(C.length>70?' dense':'')+'" role="group" aria-label="'+a2E('Le code-barres : une barre par '+u+', au-dessus de zéro quand elle gagne, en dessous quand elle perd')+'" data-carre>'+html+'</div>';
}
/* Un chiffre clé : son libellé à icône, sa valeur, l'écart avec la jumelle, sa lecture en une phrase
   (« ce que ça veut dire pour toi »). Le même pour le pupitre et pour les rubriques. */
function st2Cel(cls,ico,lab,val,dl,sub,viz,tip,lec,cache,etq,def){
  // cache : la lecture en une phrase passe dans la bulle du chiffre (en tête, sous son titre) et reste lue par un
  // lecteur d'écran — la forme simplifiée : en vue, le libellé, la valeur et son écart.
  // etq (refonte, étape 4 — cahier §4.3) : sub est l'étiquette du chiffre, un nom en mots simples posé juste sous sa
  // valeur, avant son écart (span.st2-k-s.st2-k-e, que seul « Mes trades » émet ; sans etq, rien ne bouge).
  // def (refonte, étape 5 — cahier §4.4) : le terme du libellé, un id de ST2_DEF (ou une liste : le premier souligne le
  // libellé, les suivants ajoutent leur définition — l'appelant souligne leur mot) ; la bulle du chiffre devient celle de la
  // définition : le terme en gras (son titre), sa définition, puis la lecture pour ce trader. Le Swing n'en passe pas.
  var defs=def?[].concat(def).filter(function(x){return ST2_DEF[x]}):[];
  if((lec&&cache)||defs.length){var i=tip?tip.indexOf('</div>'):-1, tete=tip&&/^<div class="a2-tt-h">/.test(tip)&&i>0;
    var nt=tete?st2TitreTxt(tip.slice(0,i+6)).toLowerCase():'';
    var lt=defs.map(function(x,j){return st2DefLigne(x,j===0&&tete&&nt.indexOf(st2DefNom(x).toLowerCase())===0)}).join('')+(lec&&cache?'<div class="st2-tt-l">'+lec+'</div>':'');
    tip=tete?tip.slice(0,i+6)+lt+tip.slice(i+6):lt+(tip||'');
    if(defs.length&&st2TipLong(tip)>ST2_DEF_MAX){var d0=document.createElement('div'), garde=(tete?1:0)+defs.length+(lec&&cache?1:0);d0.innerHTML=tip;
      while(d0.children.length>garde&&st2TipLong(d0.innerHTML)>ST2_DEF_MAX)d0.removeChild(d0.lastElementChild);tip=d0.innerHTML}}
  var s=sub?'<span class="st2-k-s'+(etq?' st2-k-e':'')+'">'+st2Nw(sub)+'</span>':'';
  return '<div class="st2-k'+(cls?' st2-kc-'+cls:'')+'"'+(tip?st2Tip(tip):'')+' tabindex="0"><dt>'+(ico?st2Ico(ico):'')+'<span'+(defs.length?' class="st2-def" data-def="'+defs[0]+'"':'')+'>'+lab+'</span></dt><dd>'+val+'</dd>'
    +(etq?s:'')+(dl?'<div class="st2-dl">'+st2Nw(dl)+'</div>':'')+(etq?'':s)+(lec?'<p class="st2-k-l'+(cache?' st2-sr':'')+'">'+st2Nw(lec)+'</p>':'')+(viz||'')+'</div>';
}
/* Les quatre chiffres clés de l'essentiel (refonte, étape 4 : leurs noms en mots simples, cahier §4.2 et §4.3) : un trade en
   moyenne, le profit factor, les trades gagnants, la plus grosse baisse — par trade dès qu'il y a des relevés, sinon par jour.
   Chacun porte, sous sa valeur, une étiquette en mots simples (32 caractères au plus : « ce que te coûte un trade », « $0.53
   gagnés pour $1 perdu », « 51 % pour ne pas perdre », « il reste $2,814 à reprendre »), puis son écart (§8 : en dollars, la
   couleur de l'argent ; sans dollar, gris) et « avant : … » ; sa lecture passe dans sa bulle et reste lue par un lecteur
   d'écran. Sous l'échantillon minimal (10 trades, 5 jours) ou face à une période d'avant trop courte, l'écart se tait (la
   pastille du pupitre suffit ; la bulle le dit) ; sans période d'avant, « rien avant ». */
function st2KsHTML(D){
  var u=st2Unite(D), Bt=st2Base(D,u), E=Bt.E, c=Bt.c, c0=Bt.c0, tout=Bt.tout, court=Bt.court, B=D.B;
  var uL=u==='T'?'trade':'jour', uLs=u==='T'?'trades':'jours', un=u==='T'?'un trade':'un jour', Un=st2Cap(un);
  var min=ST2_SEUIL[u==='T'?'trade':'journee'][0], peu=E.n<min;
  // La ligne de l'écart : la période contre sa jumelle (« ▲ +$2.52 · avant : −$7.91 ») ; en « Depuis le début », tes 30
  // derniers jours. Chaque chiffre se compare à la même base que lui (Bx) : la plus grosse baisse, lue sur les jours, se
  // compare aux jours d'avant. pe : la période elle-même est sous l'échantillon minimal (l'écart se tait). tais[cle] : l'écart
  // se tait face à une période d'avant trop courte — la bulle le dit (« Avant : 2 jours seulement… »).
  var tais={};
  // (finition, 1er novembre 2026) L'écart de la tuile 1 suit le verdict : une flèche que st2Tient ne juge pas nette reste
  // grise, « pas encore net » (avant, « ▲ +$2.05 » en vert sous « Tu recules. »).
  var Vd=D.periodeVide?null:st2Verdict(D), Re=Vd&&Vd.Re;
  var ligne=function(cle,sens,pl,rd,fmt,f,Bx,pe){
    var X=Bx||Bt, xc=X.c, xc0=X.c0, cur=xc?xc[cle]:null, prev=xc0?xc0[cle]:null;
    if(cle==='dd'){cur=xc?-xc.dd:null;prev=xc0?-xc0.dd:null}
    var d=st2DeltaR(cur,prev,sens,pl,rd,X.court), tait=pe||d.etat==='court'||d.etat==='vide';
    tais[cle]=!pe&&tait;
    var gris=cle==='esper'&&Re&&!st2Passe(Re)&&(d.etat==='mieux'||d.etat==='moins');
    var dh=gris?st2DeltaHTML(d,fmt,'neutre')+'<span class="st2-av"> · pas encore net</span>':st2DeltaHTML(d,fmt);
    if(!tout){if(tait)return '';if(d.etat==='nouveau')return '<span class="st2-av">rien avant</span>';
      return dh+'<span class="st2-av"> · avant\u00a0:\u00a0'+f(xc0)+'</span>'}
    return '<span class="st2-dl-p">30 derniers jours :</span> '+(xc?'<b>'+f(xc)+'</b>'+(d.etat==='nouveau'?'<span class="st2-av"> · rien avant</span>':tait?'':' '+dh):'aucun jour tradé');
  };
  // (refonte, étape 5 — cahier §4.4) La bulle d'un chiffre : son terme, sa définition, sa lecture ; la période d'avant
  // seulement quand l'écart se tait (en vue, « avant : … » la dit déjà) ou en « Depuis le début » (ce que compare la ligne).
  var avant=function(cle,X,v){var x0=X.c0;
    if(tout)return '<em>Depuis le début. La ligne du dessous : tes 30 derniers jours, comparés aux 30 d’avant.</em>';
    if(!tais[cle])return '';
    return '<em>'+(x0?'Avant : '+a2Plur(x0.n,v[0],v[1])+' seulement, trop peu pour comparer.':'Rien sur '+(B.prec?B.prec.lib:'la période d’avant')+'.')+'</em>'};
  var cel=st2Cel, KL=st2KLab(u), vT=[uL,uLs];
  // 1. Un trade en moyenne (ou un jour) : ce que te coûte ou te rapporte un trade.
  var es=E.esper||0;
  var lec1=!E.n?'Aucun '+uL+' sur la période.':peu?'Trop peu de '+uLs+' pour conclure ('+E.n+') : il en faut '+min+'.'
    :es>0.005?Un+' te rapporte <b class="st2-up">'+st2M(es)+'</b> en moyenne, sur '+a2Plur(E.n,uL)+'.'
    :es<-0.005?Un+' te coûte <b class="st2-dn">'+st2M(-es)+'</b> en moyenne, sur '+a2Plur(E.n,uL)+'.':'Tes '+uLs+' s’annulent, sur '+a2Plur(E.n,uL)+'.';
  var e1=es>0.005?'ce que te rapporte '+un:es<-0.005?'ce que te coûte '+un:'ce que vaut '+un;
  var l1=ligne('esper',1,u==='T'?1:5,ST2_RD.usd,ST2_F.usd,function(x){return st2M(x.esper,true)},null,peu);
  var k1=cel('esp','esper',KL.esp,E.esper==null?'<b>—</b>':'<b class="st2-compte '+st2Sgn(es)+'" data-v="'+es.toFixed(2)+'" data-f="usds">'+st2M(es,true)+'</b>',
    l1,e1,'','<div class="a2-tt-h"><b>'+KL.esp+'</b></div>'+avant('esper',Bt,vT),lec1,true,true,u==='T'?'moyenne':'moyennej');
  // 2. Le profit factor : ce que tu gagnes pour $1 perdu.
  var pf=E.pf, pfC=pf==null?'':pf===Infinity||pf>1.0001?'st2-up':pf<0.9999?'st2-dn':'st2-eq';
  // (finition : l'étiquette lit la valeur telle qu'elle s'affiche — « 0,53 » et « $0.52 » ne cohabitent plus)
  var pfN=pf!=null&&isFinite(pf)?Number(st2Pf(pf).replace(/[\s\u202f\u00a0]/g,'').replace(',','.').replace('−','-')):pf;
  var aConf=peu?', sur '+a2Plur(E.n,uL)+' : à confirmer.':'.';
  var lec2=pf==null?'Rien à mesurer sur la période.':pf===Infinity?'Aucune perte sur la période : rien à mettre en face des gains'+aConf
    :pf===0?'Aucun gain sur la période'+aConf:'Pour $1 perdu, tu '+(pf<1?'ne gagnes que':'gagnes')+' <b>'+st2M(pfN)+'</b>'+aConf;
  var e2=pf==null?'rien à mesurer':pf===Infinity?'aucune perte':pf===0?'aucun gain':st2M(pfN)+' gagnés pour $1 perdu';
  var l2=ligne('pf',1,0.1,ST2_RD.x,ST2_F.nb,function(x){return st2Pf(x.pf)},null,peu);
  var k2=cel('pf','balance',KL.pf,pf!=null&&isFinite(pf)?'<b class="st2-compte '+pfC+'" data-v="'+pf.toFixed(6)+'" data-f="x">'+st2Pf(pf)+'</b>':'<b class="'+pfC+'">'+st2Pf(pf)+'</b>',
    l2,e2,'','<div class="a2-tt-h"><b>Profit factor</b></div>'+avant('pf',Bt,vT)+(E.n?'<div>'+st2M(E.SG)+' gagnés, '+st2M(E.SP)+' perdus, sur '+a2Plur(E.n,uL)+'.</div>':''),lec2,true,true,'pf');
  // 3. Les trades gagnants (ou les jours verts), et la part qu'il en faut pour ne pas perdre avec tes montants.
  var tx=E.taux||0, mg=E.seuil!=null?Math.round(E.taux)-Math.round(E.seuil):null, sOk=E.seuil!=null&&isFinite(E.seuil)&&E.ratio!==Infinity;
  var lec3=!E.n?'':E.ratio===Infinity?'Aucune perte : tu ne peux pas perdre avec ces montants'+aConf
    :!E.g?(u==='T'?'Aucun trade gagnant':'Aucun jour vert')+' sur la période'+aConf
    :peu?'Avec tes montants, il en faut '+st2Pct(E.seuil)+' pour ne pas perdre'+aConf
    :mg>=0?(mg?'<b>'+mg+' point'+(mg>1?'s':'')+'</b> au-dessus : il en faut '+st2Pct(E.seuil)+' pour ne pas perdre.':'Pile ce qu’il te faut : '+st2Pct(E.seuil)+' pour ne pas perdre.')
    :'Il t’en manque <b>'+(-mg)+' point'+(-mg>1?'s':'')+'</b> : il en faut '+st2Pct(E.seuil)+' pour ne pas perdre.';
  // (l'étiquette « 51 % pour ne pas perdre » : son terme souligné, sa définition dans la bulle de la tuile)
  var e3=!E.n?'rien à mesurer':E.ratio===Infinity?'aucune perte':!E.g?(u==='T'?'aucun trade gagnant':'aucun jour vert'):sOk?st2Pct(E.seuil)+' '+st2Def('pournepasperdre','pour ne pas perdre',true):'rien à mesurer';
  // L'anneau d'Activité (apAnneau) : les gagnants en vert, les perdants en rouge, ceux à zéro en orange — des parts
  // séparées, sans cran ; le chiffre au centre reste blanc (un pourcentage n'est pas de l'argent, cahier §8).
  var z3=Math.max(0,E.n-E.g-E.p);
  var an3=E.n?st2Anneau([{v:E.g,t:'pos'},{v:E.p,t:'neg'},{v:z3,t:'ora'}],{ep:15,cls:'st2-k-an',anim:st2Anime('')}):'';
  var v3='<b class="st2-compte" data-v="'+tx.toFixed(2)+'" data-f="pct">'+st2Pct(E.taux)+'</b>';
  var parts3=(u==='T'?a2Plur(E.g,'gagnant')+', '+a2Plur(E.p,'perdant'):st2VertesTxt(E))+(z3?', '+z3+' à zéro':'');
  var l3=ligne('taux',1,2,ST2_RD.pct,ST2_F.pct,function(x){return st2Pct(x.taux)},null,peu);
  var k3=cel('reu','cible',KL.reu,an3?'<span class="st2-k-r">'+an3+'<span class="st2-k-rv">'+v3+'</span></span>':v3,
    l3,e3,'','<div class="a2-tt-h"><b>'+KL.reu+' · '+st2Pct(E.taux)+'</b></div>'+avant('taux',Bt,vT)+(E.n?'<div>'+st2Cap(parts3)+'.</div>':''),lec3,true,true,
    [u==='T'?'gagnants':'jourvert'].concat(sOk&&E.g?['pournepasperdre']:[]));
  // 4. La plus grosse baisse (les jours, tous comptes additionnés) : de ton plus haut au creux qui suit ; son écart se lit
  // face aux jours d'avant (la même base qu'elle). Dans sa bulle : d'où à où, les jours passés sous ton plus haut, le sommet
  // (ce qu'il reste à reprendre, ou en combien de jours elle s'est reprise, est l'étiquette en vue).
  var R=st2Recul(D), P=R.pire, ddE=D.EJ.dd, BJ=st2Base(D,'J');
  var lec4=!P?'Aucune baisse '+B.sur+' : chaque jour a fini au plus haut.'
    :(P.deI<0?'Du début de la période':'Du '+st2JourA(P.de))+' au '+st2JourA(P.bas)+' ; '+a2Plur(R.sous,'jour')+' sous ton plus haut ('+(P.deI<0?'$0 au départ':st2M(P.pic,true)+' le '+st2JourA(P.de))+').';
  // (finition : quand la baisse court du 1er jour à aujourd'hui — elle égale le P&L —, « depuis le 1er jour, sans rebond », et
  // pas d'écart qui redirait celui du P&L quand la période d'avant a fini, elle aussi, à son plus bas)
  var sansRebond=!!P&&P.deI<0&&P.finI<0&&Math.abs(P.mt+D.EJ.net)<1;
  var e4=!P?'aucune baisse':P.finI>=0?'reprise en '+a2Plur(P.remontee,'jour'):sansRebond?'depuis le 1er jour, sans rebond':'il reste '+st2M(P.manque)+' à reprendre';
  var l4=ligne('dd',1,50,ST2_RD.usd,ST2_F.usd,function(x){return x.dd?st2M(-x.dd):'$0'},BJ,D.EJ.n<ST2_SEUIL.journee[0]);
  var av4=avant('dd',BJ,['jour tradé','jours tradés']);
  if(sansRebond&&!tout&&D.EJ0&&D.EJ0.n&&Math.abs(D.EJ0.dd+D.EJ0.net)<1){l4='';
    av4='<em>Sur '+(B.prec?B.prec.lib:'la période d’avant')+' aussi, la baisse a couru du 1er au dernier jour ('+st2M(-D.EJ0.dd)+') : son écart est celui de ton P&amp;L.</em>'}
  var k4=cel('rec','recul',KL.rec,ddE?'<b class="st2-compte st2-dn" data-v="'+(-ddE).toFixed(2)+'" data-f="usd">'+st2M(-ddE)+'</b>':'<b>$0</b>',
    l4,e4,'','<div class="a2-tt-h"><b>'+KL.rec+'</b></div>'+av4,lec4,true,true,'baisse');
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
    t.innerHTML='<div class="a2-tt-h"><b>'+a2E(q.lab)+'</b></div><div>Cumulé <b class="'+st2Sgn(q.cum)+'">'+st2M(q.cum,true)+'</b></div>'
      +'<div>'+(V.unite==='jour'?'Ce jour ':V.unite==='mois'?'Ce mois ':'Cette '+V.unite+' ')+st2M(q.v,true)+(V.unite==='jour'&&q.c?' ('+a2Plur(q.c,'compte')+')':' ('+a2Plur(q.n,'jour tradé','jours tradés')+')')+'</div>'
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
/* (finition, 1er novembre 2026) Le chiffre d'une habitude « À surveiller » : son écart par trade (par jour, par contrat) face à
   sa base — jamais un total, qui se lirait comme un coût établi et dépasserait parfois l'erreur la plus chère. */
function st2FigSurv(c){
  var R=c&&c.R;if(!R||R.ma==null||R.mb==null||!isFinite(R.ma-R.mb))return c.fig;
  var d=R.ma-R.mb;return {v:st2M(d,true),u:(d<0?'perdus en plus par ':'de mieux par ')+(c.ur||c.u||'trade')};
}
function st2CtCls(f){var v=String(f.v);return f.cls||(/^\+\$/.test(v)?'st2-up':/^[−-]\$/.test(v)?'st2-dn':'st2-or-t')}
/* La forme simplifiée : le chiffre reste en vue ; ce qui l'explique (sa sous-ligne, d'où il vient — plus, en HTML)
   passe dans sa bulle et reste lu par un lecteur d'écran. */
function st2CtFig(c,plus,pq){
  // pq (refonte, étape 5) : le ⓘ de l'explication dans le chiffre qui porte la bulle (« Mes trades » ; le Swing, à son étape 9)
  var f=c.fig;
  if(!f){if(c.impact==null||(c.type!=='fuite'&&!(c.impact>0)))return '';
    f={v:c.type==='fuite'?st2M(-c.impact):st2M(c.impact,true)}}
  var cls=st2CtCls(f), L=(c.sous?[a2E(c.sous)]:[]).concat(plus||[]).filter(Boolean);
  var tip=L.length?st2Tip('<div class="a2-tt-h"><b class="'+cls+'">'+f.v+'</b>'+(f.u?'<span>'+a2E(f.u)+'</span>':'')+'</div>'+L.map(function(x){return '<div>'+x+'</div>'}).join('')):'';
  return '<div class="st2-ct-m"><b class="'+cls+(tip?' st2-tt-t':'')+'"'+tip+(tip?' tabindex="0"':'')+'>'+f.v+(tip&&pq?st2Pq():'')+'</b>'+(f.u?'<span>'+a2E(f.u)+'</span>':'')+'</div>'
    +(c.sous?'<p class="st2-ct-s st2-sr">'+st2Nw(a2E(c.sous))+'</p>':'');
}
/* « Solide · 170 trades » / « À confirmer · 14 jours » / « À surveiller · 12 trades » : le niveau du constat (st2Tient) et
   son nombre de cas avec leur unité, en pastille d'Apple (grise, sans matière certificat). */
function st2CtFiable(c){
  var niv=c.niveau||(c.fiable?'solide':'confirmer'), nb=st2Plur(c.n,c.u||'cas');
  var lab=niv==='solide'?'Solide':niv==='surveiller'?'À surveiller':'À confirmer';
  var tip=niv==='solide'?'Lu sur '+nb+', avec un écart net : assez pour s’y fier.'
    :niv==='surveiller'?'Lu sur '+nb+' : l’écart n’est pas encore net. À revoir avec plus de séances.'
    :'Lu sur '+nb+' : l’écart est net, sur peu de cas. À revoir avec plus de séances.';
  // (refonte, étape 5) sa bulle donne aussi ce que veut dire chaque niveau, et sa fiche du dictionnaire (l'échantillon)
  return '<span class="st2-fi ap-badge'+(niv==='solide'?' ok':'')+'" data-def="fiable"'+st2Tip('<div class="a2-tt-h"><b>'+lab+'</b></div><div>'+tip+'</div>'+st2DefLigne('fiable',true))+' tabindex="0">'+lab+' · '+nb+'</span>';
}
/* « Ajouter à ma Discipline » : l'or seulement pour l'action principale (la carte « À faire ») ; dans le classement
   des erreurs, la même action en lien discret (« Ajouter cette règle »). */
/* (finition, 1er novembre 2026) La vue lecture seule d'un admin (adminOuvrirCompte) : les actions qui écrivent sont grisées, leur
   bulle le dit, et elles n'écrivent rien. */
function st2Lecture(){try{return typeof adminVueActive==='function'&&!!adminVueActive()}catch(e){return false}}
function st2CtBouton(c,i,petit){
  if(!c.regle)return '';
  if(st2Lecture())return '<button type="button" class="'+(petit?'a2-lien st2-ct-mini':'a2-btn st2-or')+' st2-lect" aria-disabled="true"'+st2Tip('<div class="a2-tt-h"><b>Vue lecture seule</b></div><div>Tu lis les statistiques d’un membre : rien ne s’ajoute à sa Discipline.</div>')+'>'+(petit?a2Ico('plus')+'Ajouter cette règle':'Ajouter à ma Discipline')+'</button>';
  if(st2RegleDeja(c.regle))return '<button type="button" class="'+(petit?'a2-lien st2-deja st2-ct-mini':'a2-btn st2-deja')+'" disabled>✓ Dans tes règles</button>';
  return petit?'<button type="button" class="a2-lien st2-ct-mini" onclick="st2Regle('+i+',this)">'+a2Ico('plus')+'Ajouter cette règle</button>'
    :'<button type="button" class="a2-btn st2-or" onclick="st2Regle('+i+',this)">Ajouter à ma Discipline</button>';
}
function st2Min(t){t=String(t||'');return t.charAt(0).toLowerCase()+t.slice(1)}
/* Le lien d'un constat vers sa preuve : sa rubrique, son bloc. */
function st2CtLien(c,lab){return c&&c.rub?'<button type="button" class="a2-lien st2-ct-lien" data-rub="'+c.rub+'" data-aller="'+(c.bloc||'')+'">'+(lab||'Voir la preuve')+a2Ico('fleche')+'</button>':''}
/* Le mot du coach. « À faire à ta prochaine séance » : seulement pour une erreur qui passe (st2Tient) — son niveau, le
   geste, le chiffre et ce à quoi il se compare, la règle, « Ajouter à ma Discipline » (la seule action dorée), « Voir la
   preuve ». Sinon, sans action dorée, dans cet ordre : ta façon de trader perd nettement ; une habitude à surveiller ;
   aucun relevé ; un historique trop court (une piste « 12 sur 30 », un seuil d'échantillon, pas un compte à rebours) ;
   rien ne se détache. « À garder » : seulement une force qui passe ; sans elle, la carte disparaît. */
function st2FaireHTML(D){
  if(D.vierge||D.periodeVide)return '';
  var K=D.cts||{fuites:[],forces:[],pistes:[],surv:[],tous:[]}, f=K.fuites[0], fo=K.forces[0], sv=(K.surv||[])[0], L=D.lec||{}, idx=function(c){return K.tous.indexOf(c)};
  var faire='<article class="st2-ct faire"><div class="st2-ct-t"><span class="st2-ct-i" aria-hidden="true">'+st2Ico('faire')+'</span><em>À faire à ta prochaine séance</em>'+(f?st2CtFiable(f):'')+'</div>';
  if(f){
    // En vue : le geste, son chiffre, la règle, les actions ; ce que le chiffre compare et d'où vient le geste passent dans
    // la bulle du chiffre et restent lus par un lecteur d'écran.
    var src='Elle vise ton erreur la plus chère : '+a2E(st2Min(f.titre))+' ('+a2E(f.ech||a2Plur(f.n,'cas'))+').';
    // (finition : la pastille « Règle : … » redisait le geste ; la règle elle-même se lit dans la fenêtre d'« Ajouter à ma
    // Discipline » et pour un lecteur d'écran)
    faire+='<div class="st2-ct-f"><b>'+st2Nw(a2E(f.action||f.titre))+'</b>'+st2CtFig(f,[src],true)+(f.regle?'<span class="st2-sr">Règle proposée : '+a2E(f.regle)+'.</span>':'')+'</div>'
      +'<p class="st2-ct-src st2-sr"><span class="st2-ct-src-l">Elle vise ton erreur la plus chère</span> : '+st2Nw(a2E(st2Min(f.titre)))+' ('+a2E(f.ech||a2Plur(f.n,'cas'))+').</p>'
      +'<div class="st2-ct-b">'+st2CtBouton(f,idx(f))+st2CtLien(f,'Voir la preuve')+'</div>';
  }else{
    var E=L.edge, nT=D.T.length, msg='', plus='', lien='';
    if(E&&E.na>=30&&E.ma<0&&st2Passe(E)){
      msg='Aucune habitude ne coûte plus que tes autres trades : c’est l’ensemble de ta façon de trader qui perd ('+st2M(E.ma,true)+' par trade).';
      lien=st2CtLien({rub:'edge',bloc:'st2-b-equation'},'Voir ton edge');
    }else if(sv){
      msg='À surveiller : '+st2Min(sv.titre);
      var fs=st2FigSurv(sv);
      plus=st2CtFig({fig:{v:fs.v,u:fs.u+' · pas encore net',cls:fs.cls},sous:sv.sous,type:sv.type},[],true)+st2CtFiable(sv);
      lien=st2CtLien(sv,'Voir la preuve');
    }else if(!D.nTall){
      msg='Tes habitudes se lisent dans tes relevés Tradovate.';
      lien='<button type="button" class="a2-btn" onclick="openPhase(\''+(D.monde==='demo'?'demo':'challenge')+'\')">'+(D.monde==='demo'?'Ouvrir mes comptes démo':'Ouvrir mes comptes')+a2Ico('fleche')+'</button>';
      plus='<span>Le CSV d’une séance s’importe sur la fiche d’un compte.</span>';
    }else if(nT?nT<30:D.J.length<20){
      var nn=nT||D.J.length, lim=nT?30:20;
      msg='Tes habitudes se liront à '+lim+(nT?' trades':' jours')+'.';
      plus=(typeof apProg==='function'?apProg(nn/lim,{t:'neu',h:8,cls:'st2-ct-pg'}):'')+'<span>'+nn+' sur '+lim+'</span>';
    }else if(E&&E.ma<0)msg='Aucune habitude ne se détache ; à '+st2M(E.ma,true)+' par trade, il faut plus de trades pour trancher.';
    else msg='Aucune habitude ne te coûte nettement plus que les autres. Garde les mêmes réflexes.';
    faire+='<div class="st2-ct-f"><b>'+st2Nw(a2E(msg))+'</b>'+plus+'</div>'+(lien?'<div class="st2-ct-b">'+lien+'</div>':'');
  }
  faire+='</article>';
  // À garder : la force n°1 (son niveau, son chiffre et ce à quoi il se compare, « Voir la preuve ») ; sa preuve dans la bulle
  // du chiffre et lue par un lecteur d'écran.
  var garder=fo?'<article class="st2-ct force"><div class="st2-ct-t"><span class="st2-ct-i" aria-hidden="true">'+st2Ico('force')+'</span><em>À garder</em>'+st2CtFiable(fo)+'</div>'
      +'<h3>'+st2Nw(a2E(fo.titre))+'</h3>'+st2CtFig(fo,[a2E(fo.preuve)],true)+'<p class="st2-ct-p st2-sr">'+st2Nw(a2E(fo.preuve))+'</p>'
      +'<div class="st2-ct-b">'+st2CtLien(fo,'Voir la preuve')+'</div></article>':'';
  return '<section class="st2-faire" id="st2-faire" aria-labelledby="st2-faire-t"><h2 class="st2-sr" id="st2-faire-t">Le mot du coach : que faire à ma prochaine séance ?</h2><div class="st2-faire-g'+(fo?'':' st2-faire-1')+'">'+faire+garder+'</div></section>';
}

/* ─── 7. Les rubriques : une question, sa réponse en une phrase, des blocs qui commencent par leur conclusion ─── */
/* La réponse d'une rubrique : son ton (le point de l'onglet), sa phrase (l'en-tête), sa forme courte (l'onglet). */
function st2RubVerdict(D,id){
  D._rv=D._rv||{};if(D._rv[id])return D._rv[id];
  var B=D.B, r={ton:'vide',rep:'Rien '+B.sur+'.',court:'rien sur la période'}, cnt=function(l,f){return l.filter(function(o){return o[f]}).length}, Lq=D.lec||{};
  if(id==='argent'){var Ag=st2Arg(D);return D._rv[id]=Ag?staVerdict(Ag,{pre:'st2'}):r}
  if(id==='comptes'){
    // Ce que deviennent tes comptes : depuis le début (le taux de réussite des challenges ne se cache plus derrière une
    // période sans compte terminé), et la période. Aucun montant : le P&L est posé dessous.
    var dm=D.monde==='demo', uC=dm?['compte démo','comptes démo']:['challenge','challenges'];
    var iss=function(C,per){
      var ch=C.filter(function(o){return o.ph==='challenge'}), fi=C.filter(function(o){return o.ph!=='challenge'});
      var vC=cnt(ch,'val'), cC=cnt(ch,'cram'), pF=cnt(fi,'paye'), crF=cnt(fi,'cram'), P=[];
      if(vC+cC)P.push('<b>'+vC+' '+(vC>1?uC[1]:uC[0])+' validé'+(vC>1?'s':'')+' sur '+(vC+cC)+(per?' terminé'+(vC+cC>1?'s':'')+'</b>':'</b> ('+st2Pct(vC/(vC+cC)*100)+')'));
      if(pF+crF)P.push('<b>'+pF+' financé'+(pF>1?'s':'')+' payé'+(pF>1?'s':'')+(per&&!crF?'':' sur '+(pF+crF))+'</b>');
      return {P:P,fin:vC+cC+pF+crF,taux:vC+cC?vC/(vC+cC):pF+crF?pF/(pF+crF):null,court:vC+cC?vC+' sur '+(vC+cC)+' '+uC[1]+' validés':pF+' sur '+(pF+crF)+' financés payés',
        co:cnt(C,'cours'),tr:C.filter(function(o){return o.nS>0}).length,n:C.length};
    };
    var Pp=iss((D.F&&D.F.comptes)||[],true), Pa=iss((D.Fall&&D.Fall.comptes)||[],false), tout=B.code==='tout';
    var debut=Pa.fin?'Depuis le début : '+Pa.P.join(', ')+'.':'';
    var per=!Pp.n?st2Cap(B.sur)+' : aucun compte tradé.':Pp.fin?st2Cap(B.sur)+' : '+Pp.P.join(' ; ')+'.'
      :st2Cap(B.sur)+' : '+a2Plur(Pp.tr,'compte tradé','comptes tradés')+', aucun terminé.';
    if(tout)r.rep=Pa.fin?debut+(Pa.co?' '+st2Cap(a2Plur(Pa.co,'compte'))+' en cours.':''):Pa.n?'Depuis le début : aucun compte terminé, '+a2Plur(Pa.co,'compte')+' en cours.':'Aucun compte suivi.';
    else r.rep=Pp.fin?per+(debut?' '+debut:''):(debut?debut+' ':'')+per;
    var X=Pp.fin?Pp:Pa.fin?Pa:null;
    r.ton=X?(X.taux>=.5?'pos':'neg'):'vide';r.court=X?X.court:Pp.n?a2Plur(Pp.co,'compte')+' en cours':'aucun compte';
    // (finition, 1er novembre 2026) le compte au-dessus de sa règle de constance (ou de 50 % quand la règle n'est pas connue :
    // la plupart des firmes bloquent alors le payout) est nommé, avec sa part
    var cst=st2Constance(D).filter(function(o){return o.dessus}).sort(function(a,b){return (b.part-b.seuil)-(a.part-a.seuil)});
    if(cst.length){var c0=cst[0], cn='<b data-casse="non">'+a2E(c0.nom)+'</b> ('+st2Pct(c0.part)+')';
      r.rep+=cst.length>1?' '+cst.length+' comptes en cours sont au-dessus de la règle de constance, dont '+cn+'.':' '+cn.replace(' (',' est au-dessus de la règle de constance (')+'.'}
    return D._rv[id]=r;
  }
  if(D.periodeVide)return D._rv[id]=r;
  if(id==='verdict'){
    // L'essentiel : le titre du verdict et le P&L de tes séances (le libellé du sommaire, la feuille du téléphone).
    var Vd=st2Verdict(D), nE=D.EJ.net;
    return D._rv[id]={ton:st2Ton(nE),rep:'<b>'+a2E(Vd.titre)+'</b> '+a2E(Vd.phrase),court:st2M(nE,true)+' · '+st2Min(Vd.titre).replace(/\.$/,'')};
  }
  if(id==='carte'){
    // Comment se passent mes jours ? La meilleure et la pire semaine (le total de chaque semaine est posé dans la carte, la
    // réponse ne redit pas les chiffres du dessus : jours verts, jour moyen) ; le jour de la semaine seulement s'il passe.
    var C=st2CarteDonnees(D);
    if(!C||!D.J.length)return D._rv[id]={ton:'vide',rep:'Aucun jour tradé '+B.sur+'.',court:'aucun jour tradé'};
    var sl=function(x){return 'semaine du '+st2JourCourt(x.lundi)}, bS=C.best&&C.best.net>0.005?C.best:null, pS=C.pire&&C.pire.net<-0.005&&C.pire!==C.best?C.pire:null;
    var semN=C.L.filter(function(x){return x.n}), nSem=semN.length, rc='', egal=semN.every(function(x){return Math.abs(x.net)<1});
    if(nSem===1){var u=C.best||C.pire;rc='Une seule semaine tradée '+B.sur+' : <b class="'+st2Sgn(u.net)+'">'+st2M(u.net,true)+'</b> ('+sl(u)+').'}
    else{
      if(bS)rc='Ta meilleure semaine : <b class="st2-up">'+st2M(bS.net,true)+'</b> ('+sl(bS)+')';
      if(pS)rc+=(rc?' ; ta pire : ':'Ta pire semaine : ')+'<b class="st2-dn">'+st2M(pS.net,true)+'</b> ('+sl(pS)+')';
      // (finition : comparer les montants, pas les objets — des semaines égales ne sont pas « à l'équilibre »)
      if(!rc)rc=egal?'Tes semaines finissent à l’équilibre'
        :'Tes '+semN.length+' semaines font <b class="'+st2Sgn(semN[0].net)+'">'+st2M(semN[0].net,true)+'</b> chacune';
      rc+='.';
    }
    var jb=D.lec&&D.lec.jour&&D.lec.jour.mieux;
    if(jb)rc+=' Ton meilleur jour de la semaine : <b>le '+ST2_JOURS[jb.w]+'</b>.';
    return D._rv[id]={ton:st2Ton(D.EJ.net),rep:rc,court:bS?'meilleure semaine '+st2M(bS.net,true):pS?'pire semaine '+st2M(pS.net,true):egal?'semaines à l’équilibre':st2M(semN[0].net,true)+' par semaine'};
  }
  if(id==='edge'){
    // Ma façon de trader gagne-t-elle ? Un trade en moyenne (le profit factor est au pupitre : la réponse ne le redit pas).
    var u=st2Unite(D), E2=u==='T'?D.ET:D.EJ, min=ST2_SEUIL[u==='T'?'trade':'journee'][0], es=E2.esper||0;
    if(!E2.n)return D._rv[id]=r;
    if(u==='J')r={ton:es>0.005?'pos':es<-0.005?'neg':'nul',rep:(es>0.005?'Un jour tradé te rapporte <b class="st2-up">'+st2M(es)+'</b> en moyenne.':es<-0.005?'Un jour tradé te coûte <b class="st2-dn">'+st2M(-es)+'</b> en moyenne.':'Tes jours tradés s’équilibrent.')
      +' Importe tes relevés Tradovate pour le lire trade par trade.',court:es>0.005?'un jour rapporte '+st2M(es):es<-0.005?'un jour coûte '+st2M(-es):'à l’équilibre'};
    else if(E2.n<min)r={ton:'vide',rep:'Sur '+a2Plur(E2.n,'trade')+', un trade '+(es>0.005?'te rapporte '+st2M(es):es<-0.005?'te coûte '+st2M(-es):'ne rapporte rien')+' en moyenne : trop peu de trades pour juger.',court:'trop tôt pour juger'};
    else if(es>0.005)r={ton:'pos',rep:'<b>Oui</b> : un trade te rapporte <b class="st2-up">'+st2M(es)+'</b> en moyenne.',court:'oui, '+st2M(es,true)+' par trade'};
    else if(es<-0.005)r={ton:'neg',rep:'<b>Pas encore</b> : un trade te coûte <b class="st2-dn">'+st2M(-es)+'</b> en moyenne.',court:'pas encore, '+st2M(es,true)+' par trade'};
    else r={ton:'nul',rep:'<b>À l’équilibre</b> : tes trades s’annulent.',court:'à l’équilibre'};
    return D._rv[id]=r;
  }
  if(id==='quand'){
    if(D.T.length){
      // Une règle d'arrêt ou une fenêtre qui passent ; sinon la meilleure et la pire heure (d'au moins 10 trades), une description.
      var ar=Lq.arret&&Lq.arret.ok?Lq.arret:null, fen=Lq.fenetre, H=st2Heures(D,3600,ST2_SEUIL.trade[0]), rep='', hh=function(k){return st2H(k)+' – '+st2H(k+3600)};
      if(ar)rep='Avant <b>'+st2H(ar.A.k)+'</b>, tes trades gagnent (<b class="st2-up">'+st2M(ar.R.mb,true)+'</b> par trade) ; après, ils perdent (<b class="st2-dn">'+st2M(ar.R.ma,true)+'</b>).';
      else if(fen)rep='Entre <b>'+st2H(fen.q)+' et '+st2H(fen.q+3600)+'</b>, tes trades gagnent : <b class="st2-up">'+st2M(fen.R.ma,true)+'</b> par trade ('+a2Plur(fen.R.na,'trade')+'), contre '+st2M(fen.R.mb,true)+' le reste du temps.';
      else{
        // (finition, 1er novembre 2026) la règle des 10 trades est dite ; la meilleure et la pire heure sont la conclusion du bloc
        // « Heure par heure », au grain choisi
        var V10=H.L.filter(function(o){return o.n>=ST2_SEUIL.trade[0]}), vv=V10.filter(function(o){return o.net>0.005});
        var lh=function(l){var t=l.slice(0,3).map(function(o){return '<b>'+hh(o.k)+'</b>'});return (t.length>1?t.slice(0,-1).join(', ')+' et '+t[t.length-1]:t[0])+(l.length>3?'…':'')};
        if(!V10.length)rep=D.T.length<ST2_SEUIL.trade[0]?'Trop peu de trades pour lire tes horaires ('+D.T.length+').':'Aucune heure n’a encore '+ST2_SEUIL.trade[0]+' trades : trop tôt pour comparer tes heures.';
        else if(!vv.length)rep=V10.length>1?'Aucune de tes '+V10.length+' heures d’au moins '+ST2_SEUIL.trade[0]+' trades ne finit dans le vert.':'Ta seule heure d’au moins '+ST2_SEUIL.trade[0]+' trades, '+lh(V10)+', ne finit pas dans le vert.';
        else if(vv.length===V10.length)rep=V10.length>1?'Tes '+V10.length+' heures d’au moins '+ST2_SEUIL.trade[0]+' trades finissent dans le vert.':'Ta seule heure d’au moins '+ST2_SEUIL.trade[0]+' trades, '+lh(V10)+', finit dans le vert.';
        else rep=(vv.length>1?vv.length+' de tes ':'Une seule de tes ')+V10.length+' heures d’au moins '+ST2_SEUIL.trade[0]+' trades '+(vv.length>1?'finissent':'finit')+' dans le vert : '+lh(vv)+'.';
        var tonH=V10.length?(vv.length?'pos':'neg'):'vide', courtH=!V10.length?'trop tôt pour comparer':vv.length?(vv.length>1?vv.length+' heures dans le vert':'une heure dans le vert : '+st2H(vv[0].k)):'aucune heure dans le vert';
      }
      r={ton:ar||fen?'pos':tonH,rep:rep,court:ar?'arrêt à '+st2H(ar.A.k):fen?'fenêtre '+st2H(fen.q):courtH};
    }else if(D.J.length){
      // Sans relevé : un jour de la semaine n'est nommé que s'il se détache vraiment (st2Tient).
      var jr=Lq.jour||{}, bw=jr.mieux, pw=jr.pire;
      r={ton:bw?'pos':pw?'neg':'vide',rep:(bw?'Ton meilleur jour de la semaine : <b>le '+ST2_JOURS[bw.w]+'</b>.':'')+(pw?(bw?' ':'')+'Le '+ST2_JOURS[pw.w]+', ton jour moyen est à <b class="st2-dn">'+st2M(pw.R.ma,true)+'</b>, contre '+st2M(pw.R.mb,true)+' les autres jours.':'')
        +(bw||pw?'':'Aucun jour de la semaine ne se détache nettement.')+' Les heures viendront avec tes relevés Tradovate.',court:bw?'meilleur jour : '+ST2_JOURS[bw.w]:pw?'le '+ST2_JOURS[pw.w]+' se détache':'rien ne se détache'};
    }
    return D._rv[id]=r;
  }
  if(id==='erreurs'){
    var K2=D.cts, f=K2.fuites[0], nf=K2.fuites.length+((K2.pistes||[]).length);
    // (« N autres sont classées ci-dessous » redit le nombre du classement : lu par un lecteur d'écran seulement)
    if(f)r={ton:'neg',rep:'Ton erreur la plus chère : <b>'+a2E(st2Min(f.titre))+'</b>'+(f.fig&&/\$/.test(f.fig.v)?' (<b class="'+st2CtCls(f.fig)+'">'+f.fig.v+'</b>)':'')+'.'
      +(nf>1?'<span class="st2-sr"> '+(nf-1===1?'Une autre est classée':(nf-1)+' autres sont classées')+' ci-dessous.</span>':''),court:'la plus chère : '+st2Min(f.titre)};
    else if(!D.T.length)r={ton:'vide',rep:'Tes erreurs se liront dans tes relevés Tradovate ; en attendant, ta discipline et ta note de séance.',court:'pas encore lisibles'};
    else if(D.T.length<ST2_SEUIL.trade[1])r={ton:'vide',rep:'Tes erreurs se liront à '+ST2_SEUIL.trade[1]+' trades ('+D.T.length+' pour l’instant).',court:'pas encore lisibles'};
    else r={ton:'pos',rep:'Aucune habitude ne te coûte nettement plus que tes autres trades '+B.sur+'.',court:'aucune erreur nette'};
    return D._rv[id]=r;
  }
  return D._rv[id]=r;
}
/* Le net par heure (ou par quart d'heure) de Paris ; la meilleure et la pire tranche d'au moins min trades (5 par défaut). */
function st2Heures(D,Q,min){
  min=min||5;
  var b={};D.T.forEach(function(t){var k=Math.floor(t.pSec/Q)*Q, o=b[k]=b[k]||{k:k,net:0,n:0,g:0};o.net+=t.net;o.n++;if(t.net>0)o.g++});
  var L=Object.keys(b).map(function(k){return b[k]}).sort(function(x,y){return x.k-y.k}), best=null, pire=null;
  L.forEach(function(o){if(o.n<min)return;if(o.net>0&&(!best||o.net>best.net))best=o;if(o.net<0&&(!pire||o.net<pire.net))pire=o});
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
  return st2RubComptes(D);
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
  var bulle=X.length?st2Tip('<div class="a2-tt-h"><b>'+st2TitreTxt(o.titre)+'</b></div>'+X.map(function(x){return '<div>'+x+'</div>'}).join('')):'';
  var lec=o.lec?st2Nw(o.lec)+(sr?'<span class="st2-sr"> '+st2Nw(sr)+'</span>':''):sr?st2Nw(sr):'';
  if(o.replie)return st2RangHTML(o,bulle,lec);
  var tt=bulle?' class="st2-tt-t"'+bulle+' tabindex="0"':'';
  // (refonte, étape 5) le ⓘ, dans le span qui porte la bulle : une explication derrière ce titre
  return '<article class="st2-enc st2-bloc'+(o.cls?' '+o.cls:'')+'" id="'+o.id+'" aria-labelledby="'+o.id+'-t">'
    +'<div class="st2-bl-h"><h3 id="'+o.id+'-t">'+(o.ico?st2Ico(o.ico):'')+'<span'+tt+'>'+o.titre+(bulle?st2Pq():'')+'</span></h3>'+(o.ech||'')+(o.droite?'<div class="st2-bl-d">'+o.droite+'</div>':'')+'</div>'
    +(lec?'<p class="st2-lec'+(o.lec?'':' st2-sr')+'">'+lec+'</p>':'')
    +(o.corps||'')
    +(o.det?st2DetHTML(o.id.replace(/^st2-b-/,''),o.detLab,o.det):'')
    +'</article>';
}
/* Le rang replié (refonte, étape 3 : le niveau 3, « Pourquoi ? », et les lectures secondaires du niveau 2) : la question en
   bouton (son icône, son titre, un chevron ; aria-expanded, aria-controls vers le corps), le ⓘ de l'explication et la pastille
   d'échantillon à côté du bouton (jamais dedans), la réponse en une ligne, en vue (p.st2-lec, un enfant direct de l'article),
   puis le corps — le graphique et le détail — caché tant que le rang est fermé : il reste dans la page (rien n'est perdu ; un
   lecteur d'écran lit la réponse et ce qui l'explique). Fermé par défaut ; ouvert, il est gardé dans ST2.det sous son id
   entier (« st2-b-nb » : les détails gardent leurs clés courtes). Le bouton, ou un clic n'importe où sur le rang fermé, l'ouvre
   (st2RangBascule) ; « Voir la preuve » l'ouvre avant de l'allumer (st2Flash → st2RangOuvrir). */
/* (refonte, étape 10 — cahier §4.4 : aucune bulle sans signe visible) Le ⓘ d'un libellé : une tuile, une ligne, une colonne dont
   la bulle explique le chiffre (sa date entière, son échantillon, son calcul) le porte juste après son nom, au dessin de celui
   des titres (gris, aria-hidden) ; le souligné reste aux définitions (ST2_DEF). Seul « Mes trades » l'émet (st2-pq-i). */
function st2PqI(){return st2Pq().replace(/st2-pq"/,'st2-pq st2-pq-i"')}
/* Le ⓘ collé au dernier mot de son libellé (un texte sans balise) : il ne part jamais seul à la ligne (.st2-pq-nw). */
function st2PqLab(t){t=String(t);if(t.indexOf('<')>=0)return t+st2PqI();var i=t.lastIndexOf(' ');
  return (i>0?t.slice(0,i+1):'')+'<span class="st2-pq-nw">'+(i>0?t.slice(i+1):t)+st2PqI()+'</span>'}
/* La bulle d'une cible dont le libellé se souligne (st2Def(id, lab, true)) : son titre, la définition, puis la lecture — comme
   st2Cel(…, def) le fait pour une tuile. */
function st2DefTip(id,tip){
  if(!ST2_DEF[id])return tip;var i=tip?tip.indexOf('</div>'):-1;
  if(!(i>0&&/^<div class="a2-tt-h">/.test(tip)))return '<div class="a2-tt-h"><b>'+ST2_DEF[id].t+'</b></div>'+st2DefLigne(id,true)+(tip||'');
  var tete=tip.slice(0,i+6);
  return tete+st2DefLigne(id,st2TitreTxt(tete).toLowerCase().indexOf(st2DefNom(id).toLowerCase())===0)+tip.slice(i+6);
}
function st2Pq(){var s=typeof jdSF==='function'?jdSF('info_circle','st2-pq'):'';return s||'<svg class="st2-pq" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.6v.2"/></svg>'}
function st2RangHTML(o,bulle,lec){
  var ouv=!!ST2.det[o.id], c=o.id+'-c', t=st2TitreTxt(o.titre);
  var pq=bulle?'<span class="st2-tt-t st2-pq-s"'+bulle+' tabindex="0" role="img" aria-label="'+a2E(t+' : explication')+'">'+st2Pq()+'</span>':'';
  return '<article class="st2-enc st2-bloc st2-repli'+(ouv?' ouv':'')+(o.cls?' '+o.cls:'')+'" id="'+o.id+'" aria-labelledby="'+o.id+'-t">'
    +'<div class="st2-bl-h"><h3 id="'+o.id+'-t"><button type="button" class="st2-rg-b" data-rang="'+o.id+'" aria-expanded="'+ouv+'" aria-controls="'+c+'">'
      +(o.ico?st2Ico(o.ico):'')+'<span class="st2-rg-t">'+o.titre+'</span><i class="st2-rg-ch" aria-hidden="true"></i></button></h3>'+pq+(o.ech||'')+'</div>'
    +(lec?'<p class="st2-lec'+(o.lec?'':' st2-sr')+'">'+lec+'</p>':'')
    +'<div class="st2-rg-c" id="'+c+'"'+(ouv?'':' hidden')+'>'+(o.droite?'<div class="st2-bl-d st2-rg-d">'+o.droite+'</div>':'')+(o.corps||'')
      +(o.det?'<div class="st2-rg-det">'+o.det+'</div>':'')+'</div>'
    +'</article>';
}
/* Les rangs repliés d'une partie, deux par rangée dès 1 100 px (un rang ouvert reste dans sa colonne). */
function st2RangsHTML(L){L=(L||[]).filter(Boolean);return L.length?'<div class="st2-rgs">'+L.join('')+'</div>':''}
/* Une lecture sans rien à mesurer ne se dessine pas (§9.1 du cahier) : la partie se termine par une seule ligne grise qui la
   nomme (« Pas encore de lecture : combien de temps tient un compte (aucun compte tombé), … »). Une lecture vide qui a déjà un
   geste le garde dans cette ligne (« Régler mes horaires »). V : la liste que remplissent les blocs (st2Vide). */
function st2Vide(V,nom,pq,geste){if(V)V.push({nom:nom,pq:pq||'',geste:geste||''});return ''}
function st2VidesHTML(V){
  V=(V||[]).filter(Boolean);if(!V.length)return '';
  var g=V.map(function(v){return v.geste}).filter(Boolean).join('');
  return '<div class="st2-vides"><p>Pas encore de lecture : '+V.map(function(v){return v.nom+(v.pq?' ('+v.pq+')':'')}).join(', ')+'.</p>'+(g?'<div class="st2-vides-b">'+g+'</div>':'')+'</div>';
}
/* Ouvrir ou fermer un rang : le bouton, son corps, la classe .ouv ; l'état gardé dans ST2.det. Ouvert à la main, le corps
   paraît en fondu (rien en mouvement réduit). */
function st2RangPoser(a,o,anime){
  var b=a.querySelector(':scope>.st2-bl-h .st2-rg-b'), c=a.querySelector(':scope>.st2-rg-c');
  if(b)b.setAttribute('aria-expanded',String(o));if(c)c.hidden=!o;a.classList.toggle('ouv',o);
  a.classList.remove('st2-rg-in');
  if(o&&anime&&!st2Calme()){void a.offsetWidth;a.classList.add('st2-rg-in');clearTimeout(a._st2rg);a._st2rg=setTimeout(function(){a.classList.remove('st2-rg-in')},700)}
}
function st2RangBascule(id){
  var a=document.getElementById(id);if(!a||!a.classList.contains('st2-repli'))return;
  var o=!a.classList.contains('ouv');
  if(o)ST2.det[id]=1;else delete ST2.det[id];st2Garder();
  st2RangPoser(a,o,true);
}
function st2RangOuvrir(id){
  var a=document.getElementById(id);if(!a||!a.classList.contains('st2-repli')||a.classList.contains('ouv'))return false;
  ST2.det[id]=1;st2Garder();st2RangPoser(a,true,false);return true;
}
function st2DetHTML(id,lab,html){
  var o=!!ST2.det[id];lab=lab||'Voir le détail';
  return '<div class="st2-det-w"><button type="button" class="a2-lien st2-det-b" data-det="'+id+'" data-lab="'+a2E(lab)+'" aria-expanded="'+o+'" aria-controls="st2-d-'+id+'"><span>'+(o?'Masquer le détail':lab)+'</span><i class="st2-det-ch" aria-hidden="true"></i></button>'
    +'<div class="st2-det" id="st2-d-'+id+'"'+(o?'':' hidden')+'>'+html+'</div></div>';
}
/* Une rubrique sans rien à lire sur la période : la raison, et les deux périodes qui ont des données. */
function st2VideRub(D,txt,sous){
  return '<div class="a2-vide st2-vide-r">'+st2Ico('cal')+'<b>'+txt+'</b>'+(sous?'<span>'+sous+'</span>':'')
    +'<div class="st2-vide-b">'+st2PerVides(D.B)+st2CfToutHTML(D)+'</div></div>';
}
/* (finition, 1er novembre 2026) Les périodes qu'une partie vide propose : jamais celle où l'on est déjà. */
function st2PerVides(B){
  return [['30j','Les 30 derniers jours'],['tout','Depuis le début']].filter(function(x){return x[0]!==(B&&B.code)}).map(function(x){
    return '<button type="button" class="a2-btn" data-per="'+x[0]+'">'+x[1]+'</button>'}).join('');
}
/* Les relevés manquent : ce qu'ils allumeraient ici. */
function st2SansTradesHTML(D,quoi){
  var hist=D.nTall>0;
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
function st2CarteDonnees(D){return D._cd!==undefined?D._cd:(D._cd=st2CarteDonnees0(D))}
function st2CarteDonnees0(D){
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
/* La carte des séances, complétée (refonte, étape 2) : ses chiffres en tête (repris de « Résultat » : jours verts, jour moyen
   — seulement avec des relevés : sans eux, le pupitre lit déjà les jours —, meilleur et pire jour), la grille (le total de
   chaque semaine est un bouton qui la montre dans « Ta semaine »), « Par jour de la semaine » (le net de chaque colonne et ses
   jours verts et rouges : la redite exacte du bloc « Les jours de la semaine » d'Horaires, qui n'est plus), la légende (les
   neuf pastilles et leurs bornes en clair, le point des jalons expliqué une fois), ta semaine et ta régularité. Sa question :
   « Comment se passent mes jours ? » ; sa réponse, les semaines (st2RubVerdict). */
function st2CarteSecHTML(D){
  var titre='Ta carte des séances', B=D.B, o={ico:'cal',ton:'vide',sur:'Comment se passent mes jours ?',surVu:true};
  if(D.periodeVide||!D.J.length)return st2SecHTML('carte',titre,'Aucun jour tradé '+B.sur+'.','',st2VideRub(D,'Aucun jour tradé '+B.sur),'st2-carteq',o);
  var C=st2CarteDonnees(D);
  if(!C)return st2SecHTML('carte',titre,'Aucun jour tradé '+B.sur+'.','','','st2-carteq',o);
  var V=st2RubVerdict(D,'carte'), E=D.EJ, J=D.J, nS=C.L.length, montre=ST2.carteTout||nS<=30?C.L:C.L.slice(-26), cache=nS-montre.length;
  var mob=st2Mobile(), nc=C.cols.length, dernier=null, sem=st2SemLundi(D);
  // Les chiffres de tes jours (dans l'unité du pupitre : avec des relevés, il lit les trades, la carte lit les jours).
  var best=null, pire=null;J.forEach(function(j){if(!best||j.v>best.v)best=j;if(!pire||j.v<pire.v)pire=j});
  var cel=st2Cel, ks=[], z0=E.n-E.g-E.p;
  if(st2Unite(D)==='T'){
    ks.push(cel('','cal','Jours verts','<b>'+E.g+'</b><small>sur '+E.n+'</small>','',a2Plur(E.p,'rouge','rouges')+(z0?' · '+z0+' à zéro':''),'',
      '<div class="a2-tt-h"><b>Jours verts</b></div><div>'+E.g+' sur '+a2Plur(E.n,'jour tradé','jours tradés')+' ('+st2Pct(E.taux)+').</div>','',false,false,'jourvert'));
    ks.push(cel('','moy','Jour moyen','<b class="'+st2Sgn(E.esper)+'">'+st2M(E.esper,true)+'</b>','','ton P&amp;L divisé par '+a2Plur(E.n,'jour'),'',
      '<div class="a2-tt-h"><b>Jour moyen</b></div><div>'+st2M(E.net,true)+' '+B.sur+', en '+a2Plur(E.n,'jour tradé','jours tradés')+'.</div>','',false,false,'moyennej'));
  }
  ks.push(cel('','force',st2PqLab('Meilleur jour'),'<b class="'+st2Sgn(best.v)+'">'+st2M(best.v,true)+'</b>','',st2JourA(best.iso),'',
    '<div class="a2-tt-h"><b>Meilleur jour</b></div><div>'+st2M(best.v,true)+' le '+st2Jour(best.iso)+', tous tes comptes additionnés.</div>'));
  ks.push(cel('','fuite',st2PqLab('Pire jour'),'<b class="'+st2Sgn(pire.v)+'">'+st2M(pire.v,true)+'</b>','',st2JourA(pire.iso),'',
    '<div class="a2-tt-h"><b>Pire jour</b></div><div>'+st2M(pire.v,true)+' le '+st2Jour(pire.iso)+', tous tes comptes additionnés.</div>'));
  montre.forEach(function(r){C.cols.forEach(function(w){var c=r.j[w];if((c.x||c.m)&&!c.hors)dernier=c.iso})});
  var lib=function(c){
    var d=new Date(c.iso+'T12:00:00'), t=st2Cap(ST2_JOURS[d.getDay()])+' '+st2Jj(d)+' '+A2_MOIS_L[d.getMonth()];
    var bits=[];
    if(c.x){bits.push(st2M(c.x.v,true));if(c.ps)bits.push(a2Plur(c.ps,'séance'));if(c.x.t)bits.push(a2Plur(c.x.t,'trade'))}
    else bits.push('aucune séance');
    if(c.m){if(c.m.payout.length)bits.push(a2Plur(c.m.payout.length,'payout'));if(c.m.valide.length)bits.push(a2Plur(c.m.valide.length,'validé','validés'));if(c.m.crame.length)bits.push(a2Plur(c.m.crame.length,'cramé','cramés'))}
    return t+' · '+bits.join(' · ');
  };
  // (refonte, étape 6) Une case ouvre le jour dans le calendrier avec sa portée à lui (rien ne change KAL.portee) : sous un filtre
  // des comptes, sa bulle le dit.
  var kalNote='';
  if(D.P&&D.P!=='tout'){var kp='tout';try{kp=typeof kalPorteeDe==='function'?kalPorteeDe(D.monde,(D.data&&D.data.accounts)||{}):'tout'}catch(e){kp='tout'}
    kalNote=' '+(kp==='tout'?'Le calendrier montre tous tes comptes.':'Le calendrier garde sa propre portée.')}
  var tip=function(c){
    var d=new Date(c.iso+'T12:00:00'), h='<div class="a2-tt-h"><b>'+st2Cap(ST2_JOURS[d.getDay()])+' '+st2Jj(d)+' '+A2_MOIS_L[d.getMonth()]+'</b></div>';
    if(c.x)h+='<div class="st2-tt-v '+st2Sgn(c.x.v)+'">'+st2M(c.x.v,true)+'</div><div>'+(c.ps?a2Plur(c.ps,'séance'):'')+(c.x.t?(c.ps?' · ':'')+a2Plur(c.x.t,'trade'):'')+(c.x.n>1?' · '+a2Plur(c.x.n,'compte'):'')+'</div>';
    else h+='<div>Aucune séance ce jour-là.</div>';
    if(c.m){
      if(c.m.payout.length)h+='<div class="st2-tt-j">Payout : '+c.m.payout.map(a2E).join(', ')+'</div>';
      if(c.m.valide.length)h+='<div class="st2-tt-j">Validé : '+c.m.valide.map(a2E).join(', ')+'</div>';
      if(c.m.crame.length)h+='<div class="st2-tt-j">Cramé : '+c.m.crame.map(a2E).join(', ')+'</div>';
    }
    if(c.x)h+='<em>Un clic ouvre le jour dans le calendrier.'+kalNote+'</em>';
    return h;
  };
  var cel1=function(c,ri,ci){
    if(c.hors)return '<span class="st2-hc hors" aria-hidden="true"></span>';
    if(!c.x&&!c.m)return '<span class="st2-hc vide" aria-hidden="true"></span>';
    var cl=c.x?(c.x.v>0.005?'g'+C.pal(c.x.v):c.x.v<-0.005?'p'+C.pal(c.x.v):'z'):'vide', jl=c.m?(c.m.payout.length?'pay':c.m.valide.length?'val':'cra'):'';
    return '<button type="button" class="st2-hc '+cl+(jl?' jal '+jl:'')+'" data-cs="'+c.iso+'" data-r="'+ri+'" data-c="'+ci+'"'+(c.x?' data-kal="'+c.iso+'"':'')
      +' tabindex="'+(c.iso===dernier?0:-1)+'" aria-label="'+a2E(lib(c))+'"'+st2Tip(tip(c))+'>'
      +(c.x?'<b>'+st2Ks(c.x.v)+'</b>':'')+(jl?'<i aria-hidden="true"></i>':'')+'</button>';
  };
  // Le total d'une semaine : un bouton (dans la navigation de la grille au clavier) qui la montre dans « Ta semaine ».
  var semB=function(r,ri){
    if(!r.n)return '<b>—</b>';
    var on=r.lundi===sem;
    return '<button type="button" class="st2-hsem'+(on?' on':'')+'" data-sem="'+r.lundi+'" data-cs="sem-'+r.lundi+'" data-r="'+ri+'" data-c="'+nc+'" tabindex="-1" aria-pressed="'+on+'"'
      +' aria-label="'+a2E('Semaine du '+st2JourCourt(r.lundi)+' : '+st2M(r.net,true)+'. La montrer dans « Ta semaine »')+'"><b class="'+st2Sgn(r.net)+'">'+(mob?st2Ks(r.net):st2M(r.net,true))+'</b></button>';
  };
  var g='<div class="st2-hg" role="grid" aria-label="Carte des séances, une ligne par semaine" aria-rowcount="'+(montre.length+2)+'" style="--c:'+nc+'">';
  g+='<div class="st2-hr st2-hth" role="row"><span role="columnheader" class="st2-hh0"><span class="st2-sr">Semaine du</span></span>'+C.cols.map(function(w){return '<span role="columnheader" class="st2-hh" aria-label="'+ST2_JOURS[w]+'">'+(mob?ST2_JC[w]:st2Cap(ST2_JOURS[w]).slice(0,3)+'.')+'</span>'}).join('')+'<span role="columnheader" class="st2-hh st2-hhs">La semaine</span></div>';
  var moisAv=null;
  montre.forEach(function(r,ri){
    // Le mois : le nom du mois de la semaine (son jeudi), quand il change.
    var jeu=st2Dec(r.lundi,3), mj=jeu.slice(0,7);
    if(mj!==moisAv){g+='<div class="st2-hmo" role="row"><span role="rowheader">'+st2Cap(A2_MOIS_L[+mj.slice(5,7)-1])+' '+mj.slice(0,4)+'</span></div>';moisAv=mj}
    var d=new Date(r.lundi+'T12:00:00'), jl=r.jal;
    var pills=(jl.payout?'<i class="st2-hj pay">'+a2Plur(jl.payout,'payout')+'</i>':'')+(jl.valide?'<i class="st2-hj val">'+jl.valide+' validé'+(jl.valide>1?'s':'')+'</i>':'')+(jl.crame?'<i class="st2-hj cra">'+jl.crame+' cramé'+(jl.crame>1?'s':'')+'</i>':'');
    g+='<div class="st2-hr'+(r.n&&r.lundi===sem?' on':'')+'" role="row"'+(r.n?' data-sem-r="'+r.lundi+'"':'')+'><span class="st2-hw" role="rowheader">'+st2Jj(d)+' '+A2_MOIS[d.getMonth()]+'</span>'
      +C.cols.map(function(w,ci){return '<span role="gridcell" class="st2-hcc">'+cel1(r.j[w],ri,ci)+'</span>'}).join('')
      +'<span role="gridcell" class="st2-hn">'+semB(r,ri)+(pills?'<span class="st2-hjs">'+pills+'</span>':'')+'</span></div>';
  });
  // « Par jour de la semaine » : le net de chaque colonne et, dessous, ses jours verts et rouges (au téléphone, le net seul :
  // le compte dans la bulle).
  var tot=0;C.pied.forEach(function(x){tot+=x.net});
  g+='<div class="st2-hmo st2-hpt" role="row"><span role="rowheader">Par jour de la semaine</span></div>';
  g+='<div class="st2-hr st2-hp" role="row"><span class="st2-hw" role="rowheader"><span class="st2-sr">Par jour de la semaine</span></span>'
    +C.pied.map(function(x){var z=x.n-x.g-x.p, cpt=a2Plur(x.g,'vert','verts')+' · '+a2Plur(x.p,'rouge','rouges');
      return '<span role="gridcell" class="st2-hpc"'+st2Tip('<div class="a2-tt-h"><b>Le '+ST2_JOURS[x.w]+'</b></div><div class="st2-tt-v '+st2Sgn(x.net)+'">'+(x.n?st2M(x.net,true):'—')+'</div><div>'
        +(x.n?a2Plur(x.n,'jour tradé','jours tradés')+' : '+cpt+(z?', '+z+' à zéro':'')+'.':'Aucun jour tradé.')+'</div>')+' tabindex="0">'
        +'<b class="'+st2Sgn(x.net)+'">'+(x.n?(mob?st2Ks(x.net):st2M(x.net,true)):'—')+'</b>'+(x.n?'<small>'+cpt+'</small>':'')+'</span>'}).join('')
    +'<span role="gridcell" class="st2-hn st2-hnt"><b class="'+st2Sgn(tot)+'">'+(mob?st2Ks(tot):st2M(tot,true))+'</b></span></div>';
  g+='</div>';
  // La légende : les neuf pastilles et, dessous, leurs bornes en clair ; le point des jalons, une fois, s'il y en a.
  // (finition, 1er novembre 2026 : au téléphone, trois bornes — les sept se chevauchaient, « −$213−$156 −$93 »)
  var S0=C.seuils, bornes=mob?[-S0[2],0,S0[2]]:[-S0[2],-S0[1],-S0[0],0,S0[0],S0[1],S0[2]], pos=mob?[1,4.5,8]:[1,2,3,4.5,6,7,8];
  var jal=montre.some(function(r){return C.cols.some(function(w){var c=r.j[w];return !!c.m&&!c.hors})});
  var leg='<div class="st2-hleg" aria-hidden="true"><div class="st2-hleg-c"><div class="st2-hleg-p">'+[4,3,2,1].map(function(i){return '<i class="st2-hc p'+i+'"></i>'}).join('')+'<i class="st2-hc z"></i>'
      +[1,2,3,4].map(function(i){return '<i class="st2-hc g'+i+'"></i>'}).join('')+'</div>'
    +'<div class="st2-hleg-b">'+bornes.map(function(v,i){return '<span style="left:'+(pos[i]/9*100).toFixed(2)+'%">'+(v?st2Ks(v):'0')+'</span>'}).join('')+'</div></div>'
    +(jal?'<span class="st2-hleg-j"><i class="st2-hleg-pt"></i>'+(D.monde==='demo'?'un compte validé ou cramé ce jour-là':'un payout, un compte validé ou cramé ce jour-là')+'</span>':'')+'</div>';
  var plus=nS>30?'<button type="button" class="a2-lien st2-hplus" data-carte aria-expanded="'+!!ST2.carteTout+'"><span>'+(ST2.carteTout?'Montrer les 26 dernières semaines':'Voir les '+cache+' semaines d’avant')+'</span><i class="st2-det-ch" aria-hidden="true"></i></button>':'';
  // (Ta régularité : un rang replié — refonte, étape 3)
  var Vd=[], rg=st2ReguBloc(D,Vd);
  var corps=st2RubKs(ks)+'<div class="st2-carte">'+(ST2.carteTout?'':plus)+g+(ST2.carteTout?plus:'')+leg+'</div>'
    +'<div class="st2-blocs">'+st2SemaineBloc(D)+st2RangsHTML([rg])+st2VidesHTML(Vd)+'</div>';
  o.ton=V.ton;
  return st2SecHTML('carte',titre,V.rep,'',corps,'st2-carteq',o);
}
function st2CarteTout(){
  ST2.carteTout=ST2.carteTout?0:1;st2Garder();
  var s=document.getElementById('st2-carte'), D=window._st2D;if(!s||!D)return;
  ST2_MODE=0;ST2_VU['st2-carte']=1;
  s.outerHTML=st2CarteSecHTML(D);
  st2Souligner(document.getElementById('st2-carte'));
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

/* ─── 8. Rubrique « Qu’est-ce qui arrive vraiment dans ma poche ? » : l'argent réel (outils/stats/argent.js) ───
   Les payouts reçus moins les dépenses de la comptabilité, sur la période et sa jumelle. Pas en vue Démo (un compte démo
   n'a pas d'argent) ; pour un membre qui a le swing, tout sauf les lignes du seul swing. */
function st2Arg(D){
  if(D._arg!==undefined)return D._arg;
  if(D.monde==='demo'||typeof staDonnees!=='function')return D._arg=null;
  var f0=staFiltreMode(D.data,'scalping');
  // (refonte, étape 6) Le filtre des comptes : les lignes qui nomment ses comptes (staFiltreComptes) ; « Sur tes comptes » reste le
  // P&L du pupitre. Une comptabilité qui a des lignes, aucune pour ces comptes : rien sur la période, pas « comptabilité vide ».
  var Fc=D.P&&D.P!=='tout'&&typeof staFiltreComptes==='function'?staFiltreComptes(D.data,D.P,f0):null;
  if(!Fc)return D._arg=staDonnees(D.data,D.B,D.auj,{f:f0,trading:D.EJ.net,quoi:'séances'});
  var A=staDonnees(D.data,D.B,D.auj,{f:Fc.f,part:Fc.part,trading:D.EJ.net,quoi:'séances'});
  var ac=D.data.accounting||{}, ok=function(r){var i=staIso(r);return staOk(i)&&i<=D.auj&&(!f0||f0(r))};
  if(A.vide&&((Array.isArray(ac.payouts)?ac.payouts:[]).some(function(r){return ok(r)&&!(r&&r.attente)})||(Array.isArray(ac.expenses)?ac.expenses:[]).some(ok)))A.vide=false;
  // Les lignes de la période qui ne nomment aucun compte, que le filtre écarte : la ligne grise sous les quatre chiffres.
  var dans=function(r){var i=staIso(r);return (!D.B.de||i>=D.B.de)&&i<=(D.B.a||D.auj)};
  A.horsFiltre=(Array.isArray(ac.payouts)?ac.payouts:[]).filter(function(r){return ok(r)&&!(r&&r.attente)&&dans(r)&&Fc.sans(r)}).length
    +(Array.isArray(ac.expenses)?ac.expenses:[]).filter(function(r){return ok(r)&&dans(r)&&Fc.sans(r)}).length;
  return D._arg=A;
}
function st2RubArgent(D){
  var A=st2Arg(D);if(!A)return '';
  var droite='<button type="button" class="a2-btn" onclick="switchView(\'compta-global\')">Comptabilité'+a2Ico('fleche')+'</button>';
  return st2Rub(D,'argent',droite,staCorps(A,{pre:'st2'}));
}
function st2VertesTxt(E){return a2Plur(E.g,'verte','vertes')+', '+a2Plur(E.p,'rouge','rouges')}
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
/* Les dates de l'axe. Le premier repère porte la date du début (le zéro est posé un pas avant) ;
   l'année s'ajoute quand l'axe chevauche deux années. */
function st2AxeDates(de,a,ancre){
  var n0=st2Num(de), n1=Math.max(st2Num(a),n0+1), N=st2Mobile()?3:5, out='', an=String(ancre||de).slice(0,4)!==String(a).slice(0,4);
  for(var i=0;i<N;i++){var d=i===0&&ancre?ancre:st2Dec(de,Math.round((n1-n0)*i/(N-1)));out+='<span>'+(an?st2Jour(d):st2JourCourt(d))+'</span>'}
  return out;
}
/* Une semaine, du lundi au dimanche (rapLundi, rapIso : index.html) : ses jours, son P&L, son meilleur et son pire jour, son
   meilleur quart d'heure. dec : en semaines depuis la semaine en cours. */
function st2SemCalc(data,dec,Tall,P){
  var L=rapLundi(dec), jours=[], par={};
  for(var i=0;i<7;i++){var d=new Date(L);d.setDate(L.getDate()+i);var j={iso:rapIso(d),w:i,v:0,s:0,n:0,t:0,g:0,cpt:{}};jours.push(j);par[j.iso]=j}
  var de=jours[0].iso, a=jours[6].iso, A=data.accounts||{};
  // (refonte, étape 6 : P, le filtre des comptes — ses séances, bloc par bloc ; Tall : ses trades)
  Object.keys(A).forEach(function(k){var acc=A[k];if(!acc)return;['challenge','funded'].forEach(function(ph){if(!st2DansPortee(k,acc,ph,P))return;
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
/* Ta régularité (dans la carte, refonte, étape 2) : où tombe un jour ordinaire (la moitié de tes jours entre le quart du bas
   et le quart du haut), la médiane en mots, les séries, ce que pèsent tes meilleurs jours ; le jour moyen et l'écart-type dans
   la bulle du titre. La bande des quartiles et ses traits ne sont plus : illisibles sans mode d'emploi. */
function st2ReguBloc(D,V){
  var J=D.J, E=D.EJ, n=J.length, min=ST2_SEUIL.journee[0];
  // (refonte, étape 3 : un rang replié de la carte ; sans assez de jours, il ne se dessine pas et la ligne grise le nomme)
  if(n<min)return st2Vide(V,'ta régularité',a2Plur(n,'jour tradé','jours tradés')+', il en faut '+min);
  var Q=st2Quart(J.map(function(j){return j.v})), rd=function(v){return '<b class="'+st2Sgn(Math.round(v))+'">'+st2M(Math.round(v),true)+'</b>'};
  var lec='La moitié de tes jours finit entre '+rd(Q.q1)+' et '+rd(Q.q3)+'.';
  var sc=E.serieCours, enC=sc>0?a2Plur(sc,'vert','verts'):sc<0?a2Plur(-sc,'rouge','rouges'):'à l’équilibre';
  var L=['Un jour sur deux fait mieux que <b class="'+st2Sgn(Q.med)+'">'+st2M(Q.med,true)+'</b>.',
    'Jours verts d’affilée : <b>'+E.serieG+'</b> au plus · rouges : <b>'+E.serieP+'</b> au plus · en ce moment : '+enC+'.'];
  // (finition : la part de tes meilleurs jours, un fait, seulement à partir de 8 jours verts — sur 3, elle vaut 100 %)
  if(E.top3!=null&&E.g>=8)L.push('Tes 3 meilleurs jours font <b>'+st2Pct(E.top3)+'</b> de tes gains.');
  return st2BlocHTML({id:'st2-b-regu',ico:'regu',titre:'Ta régularité',lec:lec,ech:st2EchHTML(n,'jour'),replie:true,
    lecX:['Un jour : toutes tes séances d’une date, tous tes comptes additionnés. Ton jour moyen : '+st2M(Q.moy,true)+' ; d’un jour à l’autre, l’écart-type est de '+st2M(Q.sd)+'.'],
    corps:'<ul class="st2-rg-l">'+L.map(function(x){return '<li>'+st2Nw(x)+'</li>'}).join('')+'</ul>'});
}
/* Ta semaine (repris du rapport de la semaine, refonte, étape 2) : une bande sous la carte — la semaine montrée (par défaut
   la dernière de la période qui a une séance, jamais une semaine vide ; elle suit la période), son P&L face à la semaine
   d'avant, son meilleur et son pire jour, son meilleur quart d'heure, « Partager » (rapPartager publie la semaine montrée :
   elle pose rapSem, le décalage d'index.html) et ‹ › (les semaines de la période qui ont une séance). Le total d'une semaine,
   dans la carte, la montre aussi. Les barres jour par jour du rapport ne sont plus : la ligne de la semaine, dans la carte,
   les montre déjà, et ses cases ouvrent le calendrier. */
var ST2_SEM=null;
function st2SemCle(D){return D.monde+'|'+D.B.code+'|'+(D.B.de||'')+'|'+(D.B.a||'')}
function st2SemListe(D){var C=st2CarteDonnees(D);return C?C.L.filter(function(r){return r.n>0}).map(function(r){return r.lundi}):[]}
function st2SemLundi(D){
  var L=st2SemListe(D);if(!L.length)return null;
  if(ST2_SEM&&ST2_SEM.cle===st2SemCle(D)&&L.indexOf(ST2_SEM.lundi)>=0)return ST2_SEM.lundi;
  return L[L.length-1];
}
/* Le décalage de rapSem : en semaines depuis la semaine en cours (rapLundi(0)). */
function st2SemDec(lundi){return Math.round((st2Num(lundi)-st2Num(rapIso(rapLundi(0))))/7)}
function st2Sem(d){
  var D=window._st2D;if(!D)return;
  var L=st2SemListe(D), i=L.indexOf(st2SemLundi(D))+d;if(i<0||i>=L.length)return;
  st2SemChoisir(L[i],d<0?'Semaine précédente':'Semaine suivante');
}
/* Montrer une semaine : seule la bande se redessine ; dans la carte, sa ligne s'éclaire. */
function st2SemChoisir(lundi,lab){
  var D=window._st2D;if(!D||!lundi)return;
  ST2_SEM={cle:st2SemCle(D),lundi:lundi};
  st2BlocMaj('st2-semaine',st2SemaineBloc);
  document.querySelectorAll('#st2-carte [data-sem-r]').forEach(function(r){r.classList.toggle('on',r.getAttribute('data-sem-r')===lundi)});
  document.querySelectorAll('#st2-carte [data-sem]').forEach(function(b){var on=b.getAttribute('data-sem')===lundi;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))});
  if(lab){var b=document.querySelector('#st2-semaine [aria-label="'+lab+'"]');if(!b||b.disabled)b=document.querySelector('#st2-semaine .st2-se-nav button:not([disabled])');if(b)b.focus({preventScroll:true})}
}
function st2SemaineBloc(D){
  var lundi=st2SemLundi(D);if(!lundi)return '';
  var data=D.data, auj=D.auj, L=st2SemListe(D), i=L.indexOf(lundi), dec=st2SemDec(lundi);
  // « Partager » publie la semaine montrée : rapPartager lit rapSem.
  rapSem=dec;
  // (les décisions des deux semaines lues, pas celles de toute l'histoire)
  var de2=st2Dec(lundi,-7), a2=st2Dec(lundi,6), Tw=D.TcAll?st2Decisions(D.TcAll.filter(function(t){return t.date>=de2&&t.date<=a2}),D.G):D.Tall;
  var R=st2SemCalc(data,dec,Tw,D.P), P=st2SemCalc(data,dec-1,Tw,D.P);
  var d0=new Date(R.de+'T12:00:00'), d1=new Date(R.a+'T12:00:00');
  var per='Du lundi '+st2Jj(d0)+(d0.getMonth()!==d1.getMonth()?' '+A2_MOIS_L[d0.getMonth()]+(d0.getFullYear()!==d1.getFullYear()?' '+d0.getFullYear():''):'')
    +' au dimanche '+st2Jj(d1)+' '+A2_MOIS_L[d1.getMonth()]+(d1.getFullYear()!==+auj.slice(0,4)?' '+d1.getFullYear():'');
  var nav='<div class="st2-se-nav"><button type="button" class="a2-btn st2-rond" aria-label="Semaine précédente" onclick="st2Sem(-1)"'+(i<=0?' disabled':'')+'>‹</button>'
    +'<button type="button" class="a2-btn st2-rond" aria-label="Semaine suivante" onclick="st2Sem(1)"'+(i>=L.length-1?' disabled':'')+'>›</button></div>';
  // (en démo, rien ne se partage dans la Communauté : pas de « Partager » ; sous un filtre des comptes non plus — ce qui se
  // publie est toujours la semaine entière, rapCalc, refonte, étape 6)
  // (finition : ni dans la vue lecture seule d'un admin)
  var part=D.monde==='demo'||(D.P&&D.P!=='tout')||st2Lecture()?'':'<button type="button" class="a2-btn st2-part" aria-label="Partager cette semaine dans la Communauté" onclick="rapPartager()">'+st2Ico('partage')+'<span>Partager</span></button>';
  var lec='Semaine du '+st2JourCourt(lundi), lecSr='', corps;
  if(!R.act){corps='<p class="st2-mini-p">Aucune séance cette semaine.</p>'}
  else{
    var dl=st2DeltaR(R.pnl,P.act?P.pnl:null,1,50,ST2_RD.usd), bp=R.best&&R.pire&&R.best!==R.pire, tr=R.tranche;
    var jc=function(j){var d=new Date(j.iso+'T12:00:00');return ST2_JOURS[d.getDay()].slice(0,3)+'.'};
    var jl=function(j){var d=new Date(j.iso+'T12:00:00');return ST2_JOURS[d.getDay()]+' '+st2Jour(j.iso)};
    var mt=function(v){return '<b class="'+st2Sgn(v)+'">'+st2M(v,true)+'</b>'};
    var cel=st2Cel;
    // En vue, la semaine ; ce qu'elle a donné est dit juste dessous (son P&L, son écart) : lu par un lecteur d'écran.
    lecSr=' : '+mt(R.pnl)+' sur '+a2Plur(R.act,'jour tradé','jours tradés')+(P.act?' ; la semaine d’avant : '+st2M(P.pnl,true):'')+'.';
    corps='<dl class="st2-ks st2-se-k2">'
      +cel('se-p','cal',st2PqLab('P&amp;L de la semaine'),mt(R.pnl),
        P.act?st2DeltaHTML(dl,ST2_F.usd)+'<span class="st2-av"> face à la semaine d’avant ('+st2M(P.pnl,true)+')</span>':'<span class="st2-av">rien la semaine d’avant</span>',a2Plur(R.act,'jour tradé','jours tradés'),'',
        '<div class="a2-tt-h"><b class="'+st2Sgn(R.pnl)+'">'+st2M(R.pnl,true)+'</b></div><div>'+a2Plur(R.act,'jour tradé','jours tradés')+' cette semaine, tous tes comptes additionnés.</div><em>La semaine d’avant : '+(P.act?st2M(P.pnl,true):'rien')+'</em>','',false,true)
      +cel('se-b','force',st2PqLab('Meilleur jour · pire'),mt(R.best.v)+(bp?' <i class="st2-sep">·</i> '+mt(R.pire.v):''),'',jc(R.best)+(bp?' · '+jc(R.pire):''),'',
        '<div class="a2-tt-h"><b>Meilleur jour · pire</b></div><div>Le meilleur : '+st2M(R.best.v,true)+', '+jl(R.best)+'.</div>'+(bp?'<div>Le pire : '+st2M(R.pire.v,true)+', '+jl(R.pire)+'.</div>':''))
      +(!R.trades?'':cel('se-t','horloge',st2PqLab('Ton meilleur quart d’heure'),'<b class="st2-or-t">'+(tr?st2H(tr.k)+' – '+st2H(tr.k+900):'—')+'</b>','',
        tr?mt(tr.net):(R.trades?'aucun quart d’heure gagnant':'aucun trade relevé'),'',
        '<div class="a2-tt-h"><b>Ton meilleur quart d’heure</b></div><div>Le quart d’heure (heure de Paris) au meilleur net de la semaine'+(tr?' : '+st2M(tr.net,true)+' sur '+a2Plur(tr.n,'trade')+', '+st2Pct(tr.g/tr.n*100)+' gagnants':'')+'.</div><em>La semaine : '+a2Plur(R.trades,'trade')+(R.taux!=null?', '+st2Pct(R.taux)+' gagnants':'')+'</em>'))
      +'</dl>';
  }
  return st2BlocHTML({id:'st2-semaine',ico:'cal',titre:'Ta semaine',droite:nav+part,lec:lec,lecSr:lecSr,
    lecX:per+'. Elle suit la période choisie en haut : ‹ › parcourent ses semaines qui ont une séance, et le total d’une semaine, dans la carte, la montre aussi.'+(part?' « Partager » publie cette semaine-là dans la Communauté.':''),
    corps:corps,cls:'st2-sem-b'});
}
/* ─── 9. Rubrique « Ma façon de trader gagne-t-elle ? » ───
   L'edge se lit par trade dès qu'il y a des relevés, sinon par jour (st2Unite) : le sélecteur « Par trade · Par journée »
   n'est plus (refonte, étape 2 : il changeait la base des mêmes chiffres). */
function st2RubEdge(D){
  if(D.periodeVide)return st2Rub(D,'edge','',st2VideRub(D,'Rien '+D.B.sur));
  var blocs=st2EquationBloc(D);
  if(D.T.length)blocs+='<div class="st2-duo">'+st2LsBloc(D)+st2InstrBloc(D)+'</div>'+st2FraisBloc(D);
  else blocs+=st2SansTradesHTML(D,'long ou short, instrument, frais, et ton edge trade par trade');
  return st2Rub(D,'edge','','<div class="st2-blocs">'+blocs+'</div>');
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
  // (finition, 1er novembre 2026) o.blanc : la valeur reste blanche (un pourcentage, un ratio ne sont pas de l'argent), la barre
  // garde sa couleur
  return '<div class="st2-ja t-'+ton+(o.blanc?' st2-ja-b':'')+'" style="--i:'+(o.i||0)+'"'+st2Tip(o.tip)+' tabindex="0">'
    +'<div class="st2-ja-h"><span class="st2-ja-l">'+(o.ico?st2Ico(o.ico):'')+'<span>'+o.lib+'</span></span>'+(o.dl?'<span class="st2-dl">'+st2Nw(o.dl)+'</span>':'')+'</div>'
    +'<b class="st2-ja-v">'+o.val+'</b><span class="st2-ja-s">'+st2Nw(o.sub||'')+'</span>'
    +'<div class="st2-ja-g" aria-hidden="true">'+bar+e+'</div></div>';
}
/* 9.1 L'équation de ton edge, écrite en mots (refonte, étape 2) : « 50 % de trades gagnants × gain moyen $18.67 − 50 % de
   trades perdants × perte moyenne $29.76 = −$5.39 par trade » ; sous chaque produit, son apport en dollars (l'apport perdant se
   déduit des deux autres tels qu'ils s'affichent : la ligne tombe juste). Sa conclusion : les deux leviers — ce qu'il faudrait
   pour ne plus perdre (la part de gagnants qu'il faut avec ces montants, ou le gain moyen qu'il faut avec cette part) — ou, un
   edge positif, sa marge. Le ratio gain / perte et le levier qui a le plus bougé : dans la bulle du titre. Plus de jauges : la
   réussite et le profit factor sont au pupitre, le ratio dans les leviers (st2JaugeHTML reste : le Swing s'en sert). */
function st2EquationBloc(D){
  var tr=st2Unite(D)==='T', u=tr?'T':'J', Bt=st2Base(D,u), E=Bt.E, c=Bt.c, c0=Bt.c0, B=D.B, uL=tr?'trade':'jour';
  var titre='L’équation de ton edge';
  if(!E.n)return st2BlocHTML({id:'st2-b-equation',ico:'esper',titre:titre,lec:'Aucun '+uL+' '+B.sur+'.'});
  var es=E.esper||0, tP=E.tauxP||0, gN=tr?'trades gagnants':'jours verts', pN=tr?'trades perdants':'jours rouges', nG=tr?'gagnants':'jours verts';
  // Un montant tel qu'il s'affiche (les centimes sous 100 $, comme st2M) ; l'apport perdant garde ses centimes s'il en a.
  var mE=function(v){v=Math.abs(v);var ct=Math.round(v*100)%100!==0;return '$'+v.toLocaleString('en-US',{minimumFractionDigits:ct?2:0,maximumFractionDigits:ct?2:0})};
  var aG=st2R(E.taux/100*E.moyG), eR=st2R(es), aP=Math.max(0,Math.round((aG-eR)*100)/100);
  var prod=function(cls,pc,lab,mlab,m,mcls,ap,apCls,tip){
    return '<div class="st2-eqm-p '+cls+'"'+st2Tip(tip)+' tabindex="0"><span class="st2-eqm-t"><b>'+pc+'</b> de '+lab+' <i aria-hidden="true">×</i> '+mlab+' <span class="st2-pq-nw"><b class="'+mcls+'">'+m+'</b>'+st2PqI()+'</span></span>'
      +'<em class="'+apCls+'">'+ap+'</em></div>';
  };
  var z=E.n-E.g-E.p;
  // (finition, 1er novembre 2026) les parts à une décimale : « 36 % × $25.52 = +$9.12 » ne tombait pas juste à l'œil (35,7 %)
  var p1=function(v){return st2Nb(v,1).replace(/,0$/,'')+'\u00a0%'};
  var eq='<div class="st2-eqm" role="group" aria-label="'+a2E(p1(E.taux)+' de '+gN+' × gain moyen '+st2M(E.moyG)+' − '+p1(tP)+' de '+pN+' × perte moyenne '+st2M(E.moyP)+' = '+st2M(es,true)+' par '+uL)+'">'
    +prod('g',p1(E.taux),gN,'gain moyen',st2M(E.moyG),'st2-up','+'+mE(aG),aG>0?'st2-up':'',
      '<div class="a2-tt-h"><b>'+st2Cap(gN)+'</b></div><div>'+E.g+' sur '+a2Plur(E.n,uL)+', '+st2M(E.moyG)+' en moyenne : ils apportent +'+mE(aG)+' par '+uL+'.</div>')
    +'<i class="st2-eqm-o st2-eqm-moins" aria-hidden="true">−</i>'
    +prod('p',p1(tP),pN,'perte moyenne',st2M(E.moyP),'st2-dn','−'+mE(aP),aP>0?'st2-dn':'',
      '<div class="a2-tt-h"><b>'+st2Cap(pN)+'</b></div><div>'+E.p+' sur '+a2Plur(E.n,uL)+', '+st2M(E.moyP)+' en moyenne : ils retirent '+mE(aP)+' par '+uL+'.'+(z?' '+a2Plur(z,uL)+' à zéro ne compte'+(z>1?'nt':'')+' ni d’un côté ni de l’autre.':'')+'</div>')
    +'<i class="st2-eqm-o st2-eqm-egal" aria-hidden="true">=</i>'
    // (refonte, étape 7 — cahier §7.4) au téléphone, l'équation posée comme une addition écrite : la dernière ligne dit « un trade en
    // moyenne » à gauche (.st2-eqm-rl), son montant à droite ; à l'ordinateur, « = −$8.11 par trade » sur la ligne
    +'<div class="st2-eqm-r"'+st2Tip('<div class="a2-tt-h"><b>'+(tr?'Un trade':'Un jour')+' en moyenne</b></div><div>Ton P&amp;L divisé par le nombre de '+(tr?'trades':'jours tradés')+' : le premier chiffre de l’essentiel.</div>')+' tabindex="0">'
      +'<span class="st2-eqm-rl">'+(tr?'un trade':'un jour')+' en moyenne</span><b class="'+st2Sgn(es)+'">'+st2M(es,true)+'</b><span class="st2-eqm-ru">par '+uL+'</span></div>'
    +'</div>';
  // La conclusion : les deux leviers (ou la marge) ; le ratio et le levier qui a le plus bougé, dans la bulle du titre.
  var lec, lecX=[], mg=E.seuil!=null&&isFinite(E.seuil)?Math.round(E.taux)-Math.round(E.seuil):null;
  if(E.ratio===Infinity)lec='Aucun'+(tr?' trade perdant':' jour rouge')+' '+B.sur+' : tout ce qui est gagné reste.';
  else if(!E.g)lec='Aucun'+(tr?' trade gagnant':' jour vert')+' '+B.sur+'.';
  // (finition : la part de gagnants à la décimale de l'équation juste dessous — « avec 49,5 % de gagnants », pas « 49 % »)
  else if(es<-0.005)lec='Pour ne plus perdre : <b>'+st2Pct(E.seuil)+'</b> de '+gN+' avec ces montants, ou un gain moyen de <b>'+st2M(E.moyP*E.p/E.g)+'</b> avec '+p1(E.taux)+' de '+nG+'.';
  else if(es>0.005)lec=mg>0?'Ta marge : <b>'+mg+' point'+(mg>1?'s':'')+'</b> au-dessus des '+st2Pct(E.seuil)+' qu’il te faut.':'Tu gagnes avec '+p1(E.taux)+' de '+gN+' : il t’en faut '+st2Pct(E.seuil)+'.';
  else lec='Pile ce qu’il te faut : '+p1(E.taux)+' de '+gN+', il en faut '+st2Pct(E.seuil)+' pour ne pas perdre.';
  if(E.ratio!=null&&isFinite(E.ratio))lecX.push('Ton gain moyen fait '+st2Nb(E.ratio,2)+' fois ta perte moyenne (ton ratio gain / perte) : avec ces montants, il te faut '+st2Pct(E.seuil)+' de '+gN+' pour ne pas perdre ; tu es à '+st2Pct(E.taux)+'.');
  var min=ST2_SEUIL[tr?'trade':'journee'][0];
  if(c&&c0&&!Bt.court&&c.n>=min){
    var L=[{n:tr?'ta part de trades gagnants':'ta part de jours verts',v:c.taux,v0:c0.taux,s:1,f:st2Pct},
      {n:'ton gain moyen',v:c.moyG,v0:c0.moyG,s:1,f:function(x){return st2M(x)}},
      {n:'ta perte moyenne',v:c.moyP,v0:c0.moyP,s:-1,f:function(x){return st2M(x)}}]
      .filter(function(x){return x.v0!=null&&x.v!=null&&(x.v0||x.v)}).map(function(x){x.rel=Math.abs(x.v-x.v0)/Math.max(Math.abs(x.v0),1e-6);return x}).sort(function(a,b){return b.rel-a.rel});
    var x=L[0];
    if(x&&x.rel>=.05)lecX.push('Le levier qui a le plus bougé '+(Bt.tout?'sur tes 30 derniers jours':'face '+B.prec.aux)+' : '+x.n+', de '+x.f(x.v0)+' à '+x.f(x.v)+'.');
  }
  return st2BlocHTML({id:'st2-b-equation',ico:'esper',titre:titre,ech:st2EchHTML(E.n,tr?'trade':'jour'),lec:lec,lecX:lecX,corps:eq});
}
/* 9.2 Long ou short : chaque côté face à l'autre (st2Tient, 15 trades de chaque côté, des signes opposés). */
function st2LsBloc(D){
  var T=D.T, lL=T.filter(function(t){return t.sens==='L'}), lS=T.filter(function(t){return t.sens!=='L'});
  var oL=st2Lot(lL), oS=st2Lot(lS), pcL=T.length?lL.length/T.length*100:0, min=ST2_SEUIL.trade[0], S=(D.lec&&D.lec.sens)||{};
  // la couleur ne reste qu'aux montants
  var mLS=function(v){return '<b class="'+st2Sgn(v)+'">'+st2M(v,true)+'</b>'};
  var perd=function(R){return R&&st2Passe(R)&&R.ma<0&&R.mb>0};
  // (la forme simplifiée : le sens en vue ; les deux montants sont dans les colonnes juste dessous)
  var lecSr=mLS(oL.net)+' à l’achat, '+mLS(oS.net)+' à la vente.', lec;
  if((oL.n<min||oS.n<min)&&!(oL.n>=min&&!oS.n)&&!(oS.n>=min&&!oL.n)){lecSr='';lec='Trop peu de '+(oL.n<oS.n?'longs':'shorts')+' pour comparer ('+Math.min(oL.n,oS.n)+') : tu trades surtout '+(oL.n>=oS.n?'à l’achat':'à la vente')+'.'}
  else if(perd(S.S))lec='Tes shorts te coûtent <b>'+st2M(S.S.mb-S.S.ma)+' de plus</b> par trade que tes longs.';
  else if(perd(S.L))lec='Tes longs te coûtent <b>'+st2M(S.L.mb-S.L.ma)+' de plus</b> par trade que tes shorts.';
  else if(oL.n&&oS.n&&oL.net>0&&oS.net>0)lec='<b>Tu gagnes des deux côtés</b>.';
  else if(oL.n&&oS.n&&oL.net<0&&oS.net<0)lec='<b>Tu perds des deux côtés</b>.';
  else if(oL.n&&oS.n)lec=(oL.esper>oS.esper?'Tes longs font mieux que tes shorts':'Tes shorts font mieux que tes longs')+', sans écart net.';
  else lec='Tu trades seulement '+(oL.n?'à l’achat':'à la vente')+'.';
  // (finition : un montant ne se coupe jamais après son signe, « −$7.38 par trade » reste d'un bloc)
  var colLS=function(o,l,cls){return '<div class="st2-ls-c '+cls+'"'+st2Tip(st2LotTip(l,o))+' tabindex="0"><em><i></i>'+l+'</em><b class="'+st2Sgn(o.net)+'">'+(o.n?st2M(o.net,true):'—')+'</b><span>'+(o.n?st2Nw(st2Pct(o.taux)+' gagnants · '+st2M(o.esper,true))+'\u00a0par trade':'aucun trade')+'</span></div>'};
  var corps='<div class="st2-ls-b" role="img" aria-label="'+Math.round(pcL)+' % de longs"><i class="l" style="width:'+pcL.toFixed(1)+'%"></i><i class="s" style="width:'+(100-pcL).toFixed(1)+'%"></i></div>'
    +'<div class="st2-ls">'+colLS(oL,'Longs · '+a2Plur(lL.length,'trade'),'l')+colLS(oS,'Shorts · '+a2Plur(lS.length,'trade'),'s')+'</div>'+st2TotalTradesHTML(D);
  return st2BlocHTML({id:'st2-b-ls',ico:'balance',titre:'À l’achat ou à la vente ?',lec:lec,lecSr:lecSr,corps:corps,ech:st2EchHTML(T.length,'trade')});
}
/* La dernière ligne d'un découpage des trades relevés (long et short, les instruments, les heures) : leur total, toutes
   les copies comprises, quand il diffère du P&L de la période (des séances sans relevé, une séance qui diffère de son relevé). */
function st2TotalTradesHTML(D){
  var R=D.rap;if(!R||Math.abs(R.trades-R.ref)<1)return '';
  return '<p class="st2-tot"'+st2Tip('<div class="a2-tt-h"><b>Tes trades relevés · '+st2M(R.trades,true)+'</b></div><div>Ce découpage additionne tes trades relevés, toutes les copies comprises. Le P&amp;L de la période ('+st2M(R.ref,true)+') ajoute '+(R.sansReleve.n?a2Plur(R.sansReleve.n,'séance')+' sans relevé':'l’écart entre tes séances et leurs relevés')+' : voir « Du brut au net ».</div>')+' tabindex="0">'
    +st2Nw('= <b class="'+st2Sgn(R.trades)+'">'+st2M(R.trades,true)+'</b>')+st2PqLab(' sur tes trades relevés')+'</p>';
}
/* 9.3 Par instrument (et ses points moyens) : un instrument face aux autres (st2Tient) ; jamais celui qui fait plus de 80 %
   de tes trades (son résultat est celui de ton trading). */
function st2InstrBloc(D){
  var T=D.T, parR={};T.forEach(function(t){var r=t.rac||'?';(parR[r]=parR[r]||[]).push(t)});
  var racs=Object.keys(parR).sort(function(a,b){return parR[b].length-parR[a].length}), I=(D.lec&&D.lec.instr)||{};
  var pts=function(l){var g=l.filter(function(t){return t.net>0}), p=l.filter(function(t){return t.net<0});
    return {g:g.length?st2Sum(g,tvPoints)/g.length:null,p:p.length?st2Sum(p,tvPoints)/p.length:null}};
  if(racs.length<2){
    var r=racs[0], P=pts(parR[r]||[]);
    return st2BlocHTML({id:'st2-b-instr',ico:'instr',titre:'Ton instrument',
      lec:'Un seul instrument '+D.B.sur+' : <span class="st2-rac" data-casse="non">'+a2E(r||'?')+'</span> ('+a2Plur((parR[r]||[]).length,'trade')+').',
      corps:'<dl class="st2-mini"><div><dt>Points moyens d’un gagnant</dt><dd>'+(P.g!=null?st2Pts(P.g):'—')+'</dd><span>en points bruts</span></div><div><dt>Points moyens d’un perdant</dt><dd>'+(P.p!=null?st2Pts(P.p):'—')+'</dd><span>en points bruts</span></div></dl>'});
  }
  var Lr=racs.slice(0,5).map(function(r){return {r:r,l:parR[r]}});
  if(racs.length>5){var au=[];racs.slice(5).forEach(function(r){au=au.concat(parR[r])});Lr.push({r:'Autres',l:au,autres:1})}
  Lr.forEach(function(x){x.o=st2Lot(x.l)});
  var top=racs[0], pcTop=T.length?parR[top].length/T.length*100:0, rac=function(r){return '<b class="st2-rac" data-casse="non">'+a2E(r)+'</b>'}, lec;
  if(I.pire)lec='Sur le '+rac(I.pire.r)+', un trade te coûte <b>'+st2M(I.pire.R.mb-I.pire.R.ma)+' de plus</b> que sur tes autres instruments.';
  else if(I.mieux)lec='Ton meilleur terrain : le '+rac(I.mieux.r)+' ('+st2M(I.mieux.R.ma-I.mieux.R.mb)+' de mieux par trade que sur tes autres instruments).';
  else if(pcTop>=80)lec='Tu trades surtout le '+rac(top)+' ('+st2Pct(pcTop)+') : son résultat est celui de ton trading.';
  else if(racs.every(function(r){return st2Lot(parR[r]).net<0}))lec=racs.length===2?'Tu perds sur tes deux instruments : l’instrument n’y est pour rien.':'Tu perds sur tous tes instruments : l’instrument n’y est pour rien.';
  else lec='Aucun instrument ne fait nettement mieux que les autres.';
  var em=function(o){return a2Plur(o.n,'trade')+' · '+st2Pct(o.taux)};
  return st2BlocHTML({id:'st2-b-instr',ico:'instr',titre:'Par instrument',lec:lec,
    corps:st2DvHTML(Lr.map(function(x){var P=pts(x.l);
      return {lib:x.autres?'Autres':'<span class="st2-rac" data-casse="non">'+a2E(x.r)+'</span>',em:em(x.o),v:x.o.net,nb:x.o.n,peu:x.o.n<ST2_SEUIL.trade[0],
        tip:st2LotTip(x.autres?'Autres instruments':x.r,x.o)+(x.autres?'':'<div>Points moyens : '+(P.g!=null?st2Pts(P.g):'—')+' gagnant / '+(P.p!=null?st2Pts(P.p):'—')+' perdant</div>')}}))+st2TotalTradesHTML(D)});
}
/* 9.4 Du brut au net : le rapprochement, en une chaîne — Brut → Frais → Tes trades relevés → (l'écart entre tes séances et
   leurs relevés) → Séances sans relevé → P&L de la période (le gros chiffre du pupitre). Les maillons nuls ne se montrent pas. */
function st2FraisBloc(D){
  var R=D.R, RT=D.RT, cv=D.cov, X=D.rap;if(!R||!RT||!X)return '';
  var pc=R.brut>0?R.frais/R.brut*100:null;
  var lec=pc!=null?'Les frais prennent <b>'+st2Pct(pc)+'</b> de ton brut : '+st2M(D.T.length?R.frais/D.T.length:0)+' par trade, '+st2M(RT.contrats?R.frais/R.contrats:0)+' par contrat.'
    :'Ton brut est '+(R.brut<0?'négatif':'nul')+' : les frais ('+st2M(R.frais)+') s’ajoutent à la perte.';
  // (finition, 1er novembre 2026) chaque maillon porte son signe (data-op : « + », « = » aux totaux) : au téléphone, la chaîne se
  // pose en addition, une ligne par maillon ; à l'ordinateur, les flèches
  var m=function(cls,lab,v,tip,sous,op){return '<div'+(cls?' class="'+cls+'"':'')+' data-op="'+(op||'')+'"'+st2Tip(tip)+' tabindex="0"><em>'+lab+'</em><b class="'+st2Sgn(v)+'">'+st2M(v,true)+'</b>'+(sous?'<span>'+st2Nw(sous)+'</span>':'')+'</div>'};
  var fl='<i aria-hidden="true">→</i>', ch=[];
  ch.push(m('',st2Def('brut','Brut',true)+' (avant frais)',R.brut,st2DefTip('brut','<div class="a2-tt-h"><b>Brut</b></div><div>Le P&amp;L Tradovate avant frais, compte par compte.</div>')));
  ch.push(m('',st2Def('frais','Frais',true),-R.frais,st2DefTip('frais','<div class="a2-tt-h"><b>Frais</b></div><div>'+st2M(R.frais)+' pour tes '+a2Plur(D.T.length,'trade')+(D.Tc.length>D.T.length?' (les '+D.Tc.length+' copies sur les comptes linkés comprises)':'')+'.</div>'),
    (R.brut>0?Math.round(R.frais/R.brut*100)+' % du brut · ':'')+st2M(D.T.length?R.frais/D.T.length:0)+' par trade','+'));
  var seul=Math.abs(X.ecart)<1&&!X.sansReleve.n;
  ch.push(m((seul?'net ':'')+'tot','Tes trades relevés',X.trades,'<div class="a2-tt-h"><b class="'+st2Sgn(X.trades)+'">Tes trades relevés · '+st2M(X.trades,true)+'</b></div><div>Ce qui reste sur tes comptes après les frais : '+a2Plur(D.T.length,'trade')+(D.Tc.length>D.T.length?', '+D.Tc.length+' copies':'')+'.</div>','','='));
  // (finition) l'écart porte son ⓘ ; quand il annule les frais, il dit pourquoi : tes P&L saisis à la main ne les comptent pas
  var ecF=Math.abs(X.ecart-R.frais)<1&&R.frais>=1;
  if(Math.abs(X.ecart)>=1)ch.push(m('',st2PqLab('Écart entre tes séances et tes relevés'),X.ecart,'<div class="a2-tt-h"><b>Écart entre tes séances et tes relevés</b></div><div>'+(ecF?'Il vaut tes frais : les P&amp;L de tes séances, saisis à la main, ne comptent pas les frais que retiennent tes relevés.':'Un P&amp;L saisi à la main qui diffère de son relevé, ou un relevé sans séance.')+'</div>',ecF?'tes P&amp;L saisis ne comptent pas les frais':'','+'));
  if(X.sansReleve.n)ch.push(m('',st2Def('sansreleve','Séances sans relevé',true)+' ('+X.sansReleve.n+')',X.sansReleve.net,st2DefTip('sansreleve','<div class="a2-tt-h"><b>Séances sans relevé</b></div><div>'+a2Plur(X.sansReleve.n,'séance')+' '+D.B.sur+'.</div>'),'','+'));
  if(!seul)ch.push(m('net tot',st2Def('pnl','P&amp;L de la période',true),X.ref,st2DefTip('pnl','<div class="a2-tt-h"><b class="'+st2Sgn(X.ref)+'">P&amp;L de la période · '+st2M(X.ref,true)+'</b></div><div>Tes séances, tous comptes additionnés : le gros chiffre de l’essentiel.</div>'),'','='));
  var cas='<div class="st2-cas"><div class="st2-cas-n">'+ch.join(fl)+'</div>';
  if(seul)cas+='<p class="st2-cas-eq">= P&amp;L de la période</p>';
  if(R.brut>0){var fp=Math.min(100,R.frais/R.brut*100), np=Math.max(0,100-fp);
    cas+='<div class="st2-cas-b" role="img" aria-label="'+a2E('Net '+Math.round(np)+' % du brut, frais '+Math.round(fp)+' %')+'"><i class="n" style="width:'+np.toFixed(1)+'%"></i><i class="f" style="width:'+fp.toFixed(1)+'%"></i></div>'}
  cas+='</div>';
  // Le meilleur et le pire trade, en vue sous la chaîne (repris de « Tes trades en chiffres », refonte, étape 2) ; le reste
  // dans le détail, avec la dispersion de tes trades et ce qui fait tes gains (le détail de l'équation d'avant).
  var tb=null, tp=null;D.T.forEach(function(t){if(!tb||t.net>tb.net)tb=t;if(!tp||t.net<tp.net)tp=t});
  var tipT=function(t,ti){return t?'<div class="a2-tt-h">'+a2Logo(t.firme)+'<b class="'+st2Sgn(t.net)+'">'+ti+' · '+st2M(t.net,true)+'</b></div><div>'+st2Jour(t.date)+' · '+a2E(t.nom)+(t.copies>1?' · '+t.copies+' comptes linkés':'')+'</div><em>'+st2H(t.pSec)+' (Paris) · '+(t.sens==='L'?'long':'short')+' '+t.qty+' '+a2E(t.rac||'')+' · '+st2Duree(t.sec||0)+'</em>':''};
  // Le libellé dans un seul span : « Points moyens · MNQ » ne prend pas l'écart des éléments du dt (flex).
  var tu=function(dt,dd,sp,tip){return '<div'+(tip?st2Tip(tip)+' tabindex="0"':' data-lx="non"')+'><dt><span>'+dt+'</span></dt><dd>'+dd+'</dd><span>'+sp+'</span></div>'};
  var ou=function(t){return t?st2JourA(t.date)+(t.rac?' · <span data-casse="non">'+a2E(t.rac)+'</span>':''):'—'};
  cas+='<dl class="st2-mini st2-fr-bp">'
    +tu(st2PqLab('Meilleur trade'),'<b class="'+st2Sgn(RT.best)+'">'+st2M(RT.best,true)+'</b>',ou(tb),tipT(tb,'Meilleur trade'))
    +tu(st2PqLab('Pire trade'),'<b class="'+st2Sgn(RT.pire)+'">'+st2M(RT.pire,true)+'</b>',ou(tp),tipT(tp,'Pire trade'))+'</dl>';
  var Qt=st2Quart(D.T.map(function(t){return t.net})), ET=D.ET, rd=function(v){return '<b class="'+st2Sgn(Math.round(v))+'">'+st2M(Math.round(v),true)+'</b>'};
  var det='<dl class="st2-mini st2-k9">'
    +tu('Jours tradés',String(RT.jours),'avec au moins un trade relevé','')
    +tu(st2Def('contrats','Contrats',true),st2Nb(RT.contrats,0),'sur '+a2Plur(RT.n,'trade'),st2DefTip('contrats','<div class="a2-tt-h"><b>Contrats</b></div>'))
    +tu(st2Def('taille','Contrats par trade',true),st2Nb(RT.moyClip,1),'en moyenne',st2DefTip('taille','<div class="a2-tt-h"><b>Contrats par trade</b></div><div>'+st2Nb(RT.contrats,0)+' contrats pour '+a2Plur(RT.n,'trade')+'.</div>'))
    +tu(st2Def('duree','Durée moyenne',true),st2Duree(RT.moySec),'par trade',st2DefTip('duree','<div class="a2-tt-h"><b>Durée moyenne</b></div>'))
    +tu('Séries',RT.serieG+' / '+RT.serieP,'gagnants / perdants d’affilée','<div class="a2-tt-h"><b>Séries</b></div><div>Ta plus longue série de trades gagnants, puis perdants.</div>')
    +'</dl>'
    +(Qt?'<p class="st2-mini-p">'+st2Nw('La moitié de tes trades finit entre '+rd(Qt.q1)+' et '+rd(Qt.q3)+'.'+(ET.top3!=null&&ET.g>=4?' Tes 3 meilleurs trades font <b>'+st2Pct(ET.top3)+'</b> de tes gains ; '+a2Plur(ET.n80,'trade')+(ET.n80>1?' font':' fait')+' 80 % de tes gains.':''))+'</p>':'')
    +'<em class="st2-note">'+a2Plur(cv.nT,'trade')+' sur '+a2Plur(cv.jReleve,'jour tradé','jours tradés')+' · relevés Tradovate. '+cv.seancesReleve+' séance'+(cv.seancesReleve>1?'s':'')+' sur '+cv.seances+' '+(cv.seancesReleve>1?'ont':'a')+' un relevé. Un trade copié sur des comptes linkés compte une fois ; son argent additionne chaque compte.</em>';
  return st2BlocHTML({id:'st2-b-frais',ico:'cascade',titre:'Du brut au net',lec:lec,corps:cas,det:det,detLab:'Tes trades en chiffres'});
}

/* ─── 10. Rubrique « Quand je gagne, quand je perds ? » (les jours d'annonce à côté de tes horaires) ─── */
var ST2_TZ={'America/Chicago':'Chicago','America/New_York':'New York','UTC':'UTC'};
function st2Horl(v){ST2.horl=v;st2Garder();st2BlocMaj('st2-b-horloge',st2HorlogeBloc)}
function st2RubQuand(D){
  var tz=D.tz!=='Europe/Paris'?'<span class="st2-court st2-tz"'+st2Tip('<div class="a2-tt-h"><b>Heure de Paris</b></div><div>Ton relevé Tradovate est en heure de '+(ST2_TZ[D.tz]||D.tz)+' : les heures sont converties à l’heure de Paris.</div>')+' tabindex="0">'+st2PqLab('heures de Paris')+'</span>':'';
  if(D.periodeVide||!D.J.length)return st2Rub(D,'quand',tz,st2VideRub(D,'Rien '+D.B.sur));
  // (les jours de la semaine : la rangée « Par jour de la semaine » de la carte, refonte, étape 2 — les mêmes nets)
  // (refonte, étape 3 : les jours d'annonce en rang replié, à côté de tes horaires dès 1 100 px ; ce qui n'a rien à mesurer ne
  // se dessine pas, la ligne grise du bas le nomme)
  var V=[], ho=D.T.length?st2HorDscBloc(D,V):'', an=st2AnnoncesBloc(D,V), duo=ho&&an?'<div class="st2-duo st2-duo-rg">'+ho+an+'</div>':ho+st2RangsHTML([an]);
  // (finition, 1er novembre 2026) sans relevé, le bloc qui le dit est dans Edge : ici, la ligne grise
  if(!D.T.length)st2Vide(V,'ton P&amp;L heure par heure et ta règle d’arrêt','aucun trade relevé');
  var blocs=D.T.length?st2HorlogeBloc(D)+duo:duo;
  return st2Rub(D,'quand',tz,'<div class="st2-blocs">'+blocs+st2VidesHTML(V)+'</div>');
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
/* 10.1 Heure par heure (heure de Paris) : le P&L par heure, ou par quart d'heure (par heure pour un état neuf, ST2.horl), la
   règle d'arrêt et ton premier trade. Sa conclusion dit tes quarts d'heure (la réponse d'Horaires dit déjà tes heures). */
function st2HorlogeBloc(D){
  // (refonte, étape 7 — cahier §7.2) Au téléphone aussi, « Par heure · Par quart d’heure » : deux boutons sur toute la largeur, jamais
  // un rail qui défile (.st2-horl-2, sans data-st2-rail).
  var T=D.T, mob=st2Mobile(), Q=ST2.horl!=='15'?3600:900;
  var rail='<div class="a2-rail st2-horl'+(mob?' st2-horl-2':'')+'" role="tablist" aria-label="Le pas du graphique" data-carre'+(mob?'':' data-st2-rail')+'>'+[['60','Par heure'],['15','Par quart d’heure']].map(function(x){
    var on=(Q===900)===(x[0]==='15');return '<button type="button" role="tab" aria-selected="'+on+'"'+(on?' class="on"':'')+' onclick="st2Horl(\''+x[0]+'\')">'+x[1]+'</button>'}).join('')+'</div>';
  var b={};T.forEach(function(t){var k=Math.floor(t.pSec/Q)*Q, o=b[k]=b[k]||{k:k,net:0,n:0,g:0};o.net+=t.net;o.n++;if(t.net>0)o.g++});
  // Les quarts d'heure (la conclusion et le détail), quel que soit le pas du graphique.
  var b15={};T.forEach(function(t){var k=Math.floor(t.pSec/900)*900, o=b15[k]=b15[k]||{k:k,net:0,n:0,g:0};o.net+=t.net;o.n++;if(t.net>0)o.g++});
  var q15=null, p15=null;Object.keys(b15).forEach(function(k){var x=b15[k];if(!q15||x.net>q15.net)q15=x;if(!p15||x.net<p15.net)p15=x});
  if(q15&&!(q15.net>0))q15=null;if(p15&&p15.net>=0)p15=null;
  var lq=function(x){return st2H(x.k)+' – '+st2H(x.k+900)};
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
      tip:'<div class="a2-tt-h"><b>'+lib(x)+'</b></div><div>'+a2Plur(x.n,'trade')+' · '+Math.round(x.g/x.n*100)+'\u00a0% gagnants · <b class="'+st2Sgn(x.net)+'">'+st2M(x.net,true)+'</b></div><em>'+st2M(x.net/x.n,true)+' par trade en moyenne · heure de Paris</em>'};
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
  // La règle d'arrêt seulement si elle passe (st2Coach : avant l'heure, tes trades gagnent ; après, ils perdent nettement).
  var LA=(D.lec&&D.lec.arret)||{}, A=LA.A||null, okA=!!LA.ok, stop='';
  if(okA&&A.k>k0&&A.k<fin)stop='<i class="st2-ho-stop" style="left:'+X(A.k)+'"></i><span class="st2-ho-stp" style="left:'+X(A.k)+'">Stop à '+st2H(A.k)+'</span>';
  var aria='P&L '+(Q===900?'par quart d’heure':'par heure')+' (heure de Paris)'+(best?', '+(Q===900?'le meilleur quart d’heure ':'la meilleure heure ')+lib(best)+', '+st2M(best.net,true):'');
  var gr=st2DivHTML(cols,{aria:aria,cls:'st2-ho-gr',fond:fond,sur:stop,pas:10})
    +'<div class="st2-dg-x st2-ho-ax" aria-hidden="true">'+ax+'</div>';
  // La lecture : ton meilleur et ton pire quart d'heure (la réponse d'Horaires dit tes heures), la règle d'arrêt.
  // L'heure reste blanche (ce n'est pas un montant) ; son net prend le vert ou le rouge.
  var tl=function(x){return x?'<b class="'+st2Sgn(x.net)+'">'+st2M(x.net,true)+'</b> · '+a2Plur(x.n,'trade')+' · '+Math.round(x.g/x.n*100)+'\u00a0% gagnants':'—'};
  // (finition, 1er novembre 2026) la conclusion suit le grain choisi : par heure, la meilleure et la pire heure (parmi celles d'au
  // moins 10 trades, la règle de la réponse, dite ici) ; par quart d'heure, le meilleur et le pire quart d'heure
  var lec, m10=ST2_SEUIL.trade[0];
  if(Q===900)lec=(q15?'Ton meilleur quart d’heure : <b>'+lq(q15)+'</b> (<b class="st2-up">'+st2M(q15.net,true)+'</b>, '+a2Plur(q15.n,'trade')+')':'Aucun quart d’heure dans le vert')
    +(p15?' ; le pire : <b>'+lq(p15)+'</b> (<b class="st2-dn">'+st2M(p15.net,true)+'</b>, '+a2Plur(p15.n,'trade')+')':'')+'.';
  else{var H10=pleins.filter(function(x){return x.n>=m10}), bH=null, pH=null;
    H10.forEach(function(x){if(x.net>0.005&&(!bH||x.net>bH.net))bH=x;if(x.net<-0.005&&(!pH||x.net<pH.net))pH=x});
    lec=!H10.length?'Aucune heure n’a encore '+m10+' trades : trop tôt pour en nommer une.'
      :'Parmi tes heures d’au moins '+m10+' trades, '+(bH?'la meilleure : <b>'+lib(bH)+'</b> (<b class="st2-up">'+st2M(bH.net,true)+'</b>)':'aucune ne finit dans le vert')
        +(pH?' ; la pire : <b>'+lib(pH)+'</b> (<b class="st2-dn">'+st2M(pH.net,true)+'</b>)':'')+'.'}
  var lecX=okA?'Arrêter d’ouvrir après '+st2H(A.k)+' aurait donné '+st2M(A.v,true)+' au lieu de '+st2M(A.total,true)+' : avant, '+st2M(LA.R.mb,true)+' par trade ; après, '+st2M(LA.R.ma,true)+'.':'';
  var par=st2ParSeance(T), prem=[], dern=[];
  Object.keys(par).forEach(function(k2){var l=par[k2];prem.push(l[0].pSec);var z=l[l.length-1];dern.push((z.pSec+(Number(z.sec)||0))%86400)});
  var mP=st2Med(prem), mD=st2Med(dern), cel=st2Cel;
  var tipA='<div class="a2-tt-h"><b>La règle d’arrêt</b></div>'
      +(A&&!okA?'<div>Aucune heure ne sépare nettement tes gains de tes pertes : au mieux, t’arrêter à '+st2H(A.k)+' aurait donné '+st2M(A.v,true)+' au lieu de '+st2M(A.total,true)+'.</div>':'')
      +(A?'<em>'+a2Plur(A.apres,'trade')+' après '+st2H(A.k)+' : '+st2M(A.netApres,true)+'</em>':'');
  var det='<dl class="st2-ks st2-ho-k">'
    +cel('','force',st2PqLab('Ton meilleur quart d’heure'),'<b class="st2-or-t">'+(q15?lq(q15):'—')+'</b>','',q15?tl(q15):'aucun quart d’heure gagnant','',
      q15?st2LotTip(lq(q15),{n:q15.n,net:q15.net,taux:q15.g/q15.n*100,esper:q15.net/q15.n}):'')
    +cel('','fuite',st2PqLab('Ton pire quart d’heure'),'<b>'+(p15?lq(p15):'—')+'</b>','',p15?tl(p15):'aucun quart d’heure perdant','',
      p15?st2LotTip(lq(p15),{n:p15.n,net:p15.net,taux:p15.g/p15.n*100,esper:p15.net/p15.n}):'')
    +cel('','bouclier','La règle d’arrêt',!okA?'<b>Aucune</b>':'<b class="st2-or-t">Stop à '+st2H(A.k)+'</b>','',
      !A?'t’arrêter plus tôt ne t’aurait rien fait gagner'
        :okA?st2M(A.v,true)+' au lieu de '+st2M(A.total,true)
        :'aucune heure ne sépare nettement tes gains de tes pertes','',tipA,'',false,false,'arret')
    +cel('','horloge',st2PqLab('Ton premier trade'),'<b>'+(mP!=null?st2H(mP):'—')+'</b>','',mD!=null?'fini vers '+st2H(mD):'—','',
      '<div class="a2-tt-h"><b>Ton premier trade</b></div><div>L’heure médiane (de Paris) de ton premier trade, séance par séance ('+a2Plur(prem.length,'séance')+').</div>'+(mD!=null?'<em>Ton dernier trade se ferme vers '+st2H(mD)+'.</em>':''))
    +'</dl>';
  return st2BlocHTML({id:'st2-b-horloge',ico:'horloge',titre:'Heure par heure',droite:rail,ech:st2EchHTML(T.length,'trade'),lec:lec,lecX:lecX,corps:gr,det:det,detLab:'Le détail heure par heure'});
}
/* 10.2 Tes horaires de la Discipline : les trades pris dans tes fenêtres, et ceux pris dehors (face à face : st2Tient). */
function st2HorDscBloc(D,V){
  var H=st2HorDsc(D), btn='<button type="button" class="a2-btn" onclick="switchView(\'risk\');setTimeout(function(){if(typeof dscCfgOuvrir===\'function\')dscCfgOuvrir()},80)">'+st2Ico('bouclier')+'Régler mes horaires</button>';
  // (refonte, étape 3 : sans horaire, rien à comparer — la ligne grise d'Horaires la nomme et garde « Régler mes horaires »)
  if(!H.n)return st2Vide(V,'tes horaires de la Discipline','aucun horaire réglé',btn);
  var pc=H.ins.length/H.n*100, oI=H.oI, oH=H.oH, Rh=(D.lec||{}).hors;
  // (la forme simplifiée : la part et le sens en vue ; dedans et dehors sont dans les deux colonnes juste dessous)
  var lecSr='', lec=!H.hors.length?'<b>Tous tes trades</b> sont pris dans tes horaires ('+a2Plur(H.n,'trade')+').':'<b>'+st2Pct(pc)+'</b> de tes trades sont pris dans tes horaires.';
  if(H.hors.length&&H.ins.length){
    lec+=Rh&&st2Passe(Rh)&&Rh.ma<0&&Rh.ma<Rh.mb?' Hors de tes horaires, un trade te coûte <b>'+st2M(Rh.mb-Rh.ma)+' de plus</b> que dans tes horaires.'
      :oH.esper<oI.esper?' Hors de tes horaires, un trade '+(oH.esper<0?(oI.esper<0?'perd plus que dedans':'perd, quand il gagne dedans'):'gagne moins que dedans')+' ; sur '+st2Plur(oH.n,'trade')+', l’écart n’est pas encore net.'
      :oH.esper<0&&oI.esper<0?' Dans tes horaires ou en dehors, tu perds autant.'
      :oH.esper>0&&oI.esper>0?' Dans tes horaires ou en dehors, tu gagnes.':' Hors de tes horaires, tes trades ne font pas pire que dedans.';
    lecSr=st2M(oI.esper,true)+' par trade dans tes horaires, '+st2M(oH.esper,true)+' en dehors.';
  }
  var col=function(o,l,cls){return '<div class="st2-ls-c '+cls+'" data-lx="non"><em><i></i>'+l+'</em><b class="'+st2Sgn(o.net)+'">'+(o.n?st2M(o.net,true):'—')+'</b><span>'+(o.n?st2Nw(st2Pct(o.taux)+' gagnants · '+st2M(o.esper,true))+'\u00a0par trade':'aucun trade')+'</span></div>'};
  var corps='<div class="st2-ls-b st2-hd-b" role="img" aria-label="'+Math.round(pc)+' % des trades dans tes horaires"><i class="l" style="width:'+pc.toFixed(1)+'%"></i><i class="s" style="width:'+(100-pc).toFixed(1)+'%"></i></div>'
    +'<div class="st2-ls">'+col(oI,'Dans tes horaires · '+a2Plur(oI.n,'trade'),'l')+col(oH,'Hors de tes horaires · '+a2Plur(oH.n,'trade'),'s')+'</div>';
  var det='<p class="st2-mini-p">Fenêtres lues (heure de Paris) : '+H.fens.map(a2E).join(' · ')+'.'+(H.sans?' '+a2Plur(H.sans,'trade')+' sur des comptes sans horaire ne compte'+(H.sans>1?'nt':'')+' pas ici.':'')+'</p><div class="st2-bl-pied">'+btn+'</div>';
  return st2BlocHTML({id:'st2-b-hor',ico:'bouclier',titre:'Tes horaires de la Discipline',ech:st2EchHTML(H.n,'trade'),lec:lec,lecSr:lecSr,corps:corps,det:det});
}

/* 10.4 Les jours d'annonce, face aux jours calmes (st2Tient, 8 jours au moins de chaque côté). */
function st2AnnoncesBloc(D,V){
  if(typeof macroDe!=='function')return '';
  var ann=[], calme=[], parT={}, mil=D.S.milJour||{}, Rn=((D.lec||{}).annonce||{}).R;
  D.J.forEach(function(j){var m=macroDe(j.iso);if(m===null)return;(m.length?ann:calme).push(j);m.forEach(function(t){(parT[t]=parT[t]||[]).push(j)})});
  if(!ann.length)return st2Vide(V,'les jours d’annonce','aucun '+D.B.sur);
  var bloc=function(l,titre,cls){
    var o=st2Lot(l,function(j){return j.v}), cr=l.filter(function(j){return mil[j.iso]&&mil[j.iso].crame&&mil[j.iso].crame.length}).length;
    var crT=!l.length?'aucun jour':cr?a2Plur(cr,'jour')+' sur '+l.length+' avec un compte cramé':'aucun compte cramé';
    return '<div class="st2-an-c '+cls+'"'+st2Tip(st2LotTip(titre,o,'jour')+'<em>'+st2Cap(crT)+'</em>')+' tabindex="0"><em>'+titre+'</em><b class="'+st2Sgn(o.esper)+'">'+(l.length?st2M(o.esper,true):'—')+'</b><span>par jour · '+(l.length?o.g+' vert'+(o.g>1?'s':'')+' sur '+o.n:'aucun jour')+'</span>'
      +'<span class="st2-sr">'+crT+'</span></div>';
  };
  var oA=st2Lot(ann,function(j){return j.v}), oC=st2Lot(calme,function(j){return j.v}), ph;
  // Une cause (« te coûtent ») seulement si l'écart tient ; sinon la phrase décrit ce qui s'est passé.
  if(!calme.length)ph='Seuls des jours d’annonce '+D.B.sur+'.';
  else if(Rn&&st2Passe(Rn)&&Rn.ma<Rn.mb&&Rn.ma<0)ph='Les jours d’annonce te coûtent <b>'+st2M(Rn.mb-Rn.ma)+' de plus</b> que les jours calmes ('+st2M(Rn.ma,true)+' contre '+st2M(Rn.mb,true)+' par jour, '+a2Plur(Rn.na,'jour')+').';
  else if(Rn&&st2Passe(Rn)&&Rn.ma>Rn.mb)ph='Les jours d’annonce font <b>'+st2M(Rn.ma-Rn.mb)+' de mieux</b> que les jours calmes ('+st2M(Rn.ma,true)+' contre '+st2M(Rn.mb,true)+' par jour, '+a2Plur(Rn.na,'jour')+').';
  else ph='Sur tes '+a2Plur(ann.length,'jour')+' d’annonce : '+st2M(oA.esper,true)+' par jour ; les jours calmes : '+st2M(oC.esper,true)+'.';
  var pills=(typeof MACRO_TYPES!=='undefined'?MACRO_TYPES:[]).filter(function(t){return parT[t.id]}).map(function(t){
    var o=st2Lot(parT[t.id],function(j){return j.v});
    var dd=ST2_DEF[String(t.id).toLowerCase()]?String(t.id).toLowerCase():'', tl=st2LotTip(t.l+' · '+t.sub,o,'jour');
    if(dd)tl=st2DefTip(dd,'<div class="a2-tt-h"><b>'+t.l+'</b></div>'+tl.slice(tl.indexOf('</div>')+6));
    return '<span class="st2-mac"'+st2Tip(tl)+' tabindex="0" data-casse="non"><b>'+(dd?st2Def(dd,t.l,true):t.l)+'</b><i class="'+st2Sgn(o.net)+'">'+st2M(o.net,true)+'</i><em>'+a2Plur(o.n,'jour')+'</em></span>';
  }).join('');
  return st2BlocHTML({id:'st2-b-annonces',ico:'annonce',titre:'Les jours d’annonce',ech:st2EchHTML(ann.length,'jour',10),lec:ph,replie:true,
    corps:'<div class="st2-an2">'+bloc(ann,'Jours d’annonce','a')+bloc(calme,'Jours calmes','c')+'</div><div class="st2-macs">'+pills+'</div>',
    det:'<em class="st2-note">Calendrier des annonces (CPI, PPI, NFP, FOMC) tenu jusqu’au 31 décembre 2026 ; les jours hors calendrier ne comptent pas ici.</em>'});
}

/* ─── 11. Rubrique « Quelles erreurs me coûtent ? » ─── */
function st2RubErreurs(D){
  if(D.periodeVide)return st2Rub(D,'erreurs','',st2VideRub(D,'Rien '+D.B.sur));
  // (refonte, étape 3 : les sept lectures en rangs repliés, deux par rangée dès 1 100 px — la question et la réponse en vue, la
  // preuve se déplie ; ce qui n'a rien à mesurer ne se dessine pas, la ligne grise du bas le nomme)
  var V=[], g=[];
  if(D.T.length)g.push(st2NbBloc(D));
  g.push(st2PerteBloc(D,V));
  if(D.T.length){g.push(st2DureeBloc(D));g.push(st2TailleBloc(D))}
  // (ta perte max du jour : une règle de compte, dans Tes comptes — refonte, étape 2)
  g.push(st2DiscBloc(D,V));
  g.push(st2NoteBloc(D,V));
  g.push(st2ParalBloc(D,V));
  if(!D.T.length)st2Vide(V,'le nombre de trades par séance, la revanche, tes perdants qui durent, ta taille','aucun trade relevé');
  var blocs=st2ListeBloc(D)+st2RangsHTML(g)+st2VidesHTML(V);
  return st2Rub(D,'erreurs','','<div class="st2-blocs">'+blocs+'</div>');
}
/* 11.1 Le classement : chaque erreur chiffrée, de la plus chère à la moins chère (pondérée par son échantillon),
   avec sa preuve, son geste, sa règle ; puis ce qui marche, à garder. */
function st2CtsBascule(){ST2.cts=ST2.cts?0:1;st2Garder();st2BlocMaj('st2-b-liste',st2ListeBloc)}
function st2ListeBloc(D){
  var K=D.cts||{fuites:[],forces:[],pistes:[],surv:[],tous:[]}, L=K.fuites.concat(K.pistes), SV=(K.surv||[]).slice(0,3), idx=function(c){return K.tous.indexOf(c)}, lim=ST2.cts?L.length:4;
  // Une ligne : le rang, le titre, le geste, le chiffre et ce à quoi il se compare, le niveau, « Ajouter cette règle », « Voir
  // la preuve » ; la preuve (les deux moyennes comparées) dans la bulle du titre. « À surveiller » : en gris, sans règle.
  var ligne=function(c,r,surv){
    var f=surv?st2FigSurv(c):c.fig||{v:c.type==='fuite'?st2M(-(c.impact||0)):st2M(c.impact||0,true)};
    var cls=surv?'':st2CtCls(f);
    return '<li class="st2-err-l '+c.type+(surv?' surv':'')+'"><span class="st2-err-n" aria-hidden="true">'+(c.type==='force'?st2Ico('force'):surv?'·':r)+'</span>'
      +'<div class="st2-err-c"><b class="st2-err-t st2-tt-t"'+st2Tip('<div class="a2-tt-h"><b>'+a2E(c.titre)+'</b></div><div>'+a2E(c.preuve)+'</div>')+' tabindex="0">'+st2Nw(a2E(c.titre))+st2Pq()+'</b><span class="st2-err-p st2-sr">'+st2Nw(a2E(c.preuve))+'</span>'
      +(c.action&&!surv?'<span class="st2-err-a">À faire : '+st2Nw(a2E(st2Min(c.action.replace(/\.$/,''))))+'</span>':'')+'</div>'
      +'<div class="st2-err-v"><b class="'+cls+'">'+f.v+'</b>'+(f.u?'<em>'+a2E(f.u+(surv?' · pas encore net':''))+'</em>':'')+'</div>'
      +'<div class="st2-err-b">'+st2CtFiable(c)+(surv?'':st2CtBouton(c,idx(c),true))+st2CtLien(c)+'</div></li>';
  };
  var lec, lecX='', corps='';
  if(!L.length){
    lec=D.T.length>=ST2_SEUIL.trade[1]||!D.T.length&&D.J.length>=20?'<b>Aucune habitude ne te coûte nettement plus</b> que tes autres trades '+D.B.sur+'.'
      :'Aucune erreur nette pour l’instant : une erreur demande assez de cas (10 trades sur 5 séances, ou 8 jours) et un écart qui tient.';
  }else{
    // Le mode d'emploi du classement : dans la bulle du titre (la liste se lit d'elle-même).
    lec='';lecX='Classées de la plus chère à la moins chère, chacune avec sa preuve et le geste qui la vise. Seules y entrent les erreurs dont l’écart tient : « Solide » sur 30 cas au moins, « À confirmer » en dessous.';
    corps='<ol class="st2-err">'+L.slice(0,lim).map(function(c,i){return ligne(c,i+1)}).join('')+'</ol>'
      +(L.length>4?'<div class="st2-err-pied"><button type="button" class="a2-lien st2-lien" aria-expanded="'+(ST2.cts?'true':'false')+'" onclick="st2CtsBascule()">'+(ST2.cts?'Replier':'Voir les '+(L.length-4)+' autre'+(L.length-4>1?'s':''))+'</button></div>':'');
  }
  if(SV.length)corps+='<h4 class="st2-err-h">À surveiller · pas encore net</h4><ol class="st2-err surv">'+SV.map(function(c){return ligne(c,'',true)}).join('')+'</ol>';
  if(K.forces.length)corps+='<h4 class="st2-err-h">Ce qui marche, à garder</h4><ol class="st2-err forces">'+K.forces.slice(0,3).map(function(c){return ligne(c,'')}).join('')+'</ol>';
  return st2BlocHTML({id:'st2-b-liste',ico:'fuite',titre:'Tes erreurs, de la plus chère à la moins chère'+(L.length?' <span class="a2-n">'+L.length+'</span>':''),lec:lec,lecX:lecX,corps:corps,cls:'st2-b-liste'});
}
/* 11.2 Combien de trades par séance : le sur-trading (la pire tranche face à la meilleure, st2Tient), la place du trade. */
function st2NbBloc(D){
  var S=st2Surtrading(D), T=D.T, R=S.R, Lr=(D.lec&&D.lec.rang)||{}, lec, moy='';
  if(S.ok.length<2)lec='Pas encore assez de séances pour comparer ('+a2Plur(S.n,'séance')+' : il en faut '+S.min+' par groupe).';
  else if(R&&st2Passe(R)&&R.ma<R.mb){lec='Tes séances de '+S.pire.lib.toLowerCase()+' coûtent <b>'+st2M(R.mb-R.ma)+' de plus</b> que celles de '+S.best.lib.toLowerCase()+'.';
    moy=st2Cap(S.pire.lib.toLowerCase())+' : '+st2M(R.ma,true)+' par séance ; '+S.best.lib.toLowerCase()+' : '+st2M(R.mb,true)+'.'}
  else if(S.ok.every(function(o){return o.esper<0})){var vs=S.ok.map(function(o){return o.esper});
    lec='Tes séances perdent quel que soit leur nombre de trades (de '+st2M(Math.max.apply(null,vs),true)+' à '+st2M(Math.min.apply(null,vs),true)+' par séance).'}
  else if(S.ok.every(function(o){return o.esper>0}))lec='<b>Ton résultat tient</b> quel que soit le nombre de trades de la séance.';
  else lec='Le nombre de trades d’une séance ne change pas nettement son résultat.';
  var lecX=(moy?moy+' ':'')+'En moyenne, '+st2Nb(S.moy,1)+' trades par séance. Une séance : un compte, un jour ; des comptes linkés tradés ensemble font une séance, et son argent est celui d’un compte.';
  var bR=[1,2,3,4,5].map(function(r){var l=T.filter(function(t){return r<5?t.rang===r:t.rang>=5});var o=st2Lot(l);o.r=r;return o}).filter(function(o){return o.n});
  var em=function(o){return a2Plur(o.n,'trade')+' · '+st2Pct(o.taux)};
  // La place du trade : une règle d'arrêt seulement si les premiers trades gagnent et que la suite perd nettement.
  var pa=Lr.passe, k1=Lr.k1;
  var ph2=pa?(pa.k===1?'Ton 1er trade de chaque séance gagne':'Tes '+pa.k+' premiers trades de chaque séance gagnent')+' ('+st2M(pa.R.mb,true)+' par trade) ; à partir du '+st2Rangs(pa.k+1)+', tu perds ('+st2M(pa.R.ma,true)+' par trade, '+a2Plur(pa.R.na,'trade')+').'
    :k1&&k1.R.nb&&k1.R.mb<0?'Tu perds dès ton 1er trade ('+st2M(k1.R.mb,true)+' par trade) : t’arrêter plus tôt limiterait la perte sans la changer en gain.'
    :bR.length&&bR.every(function(o){return o.esper>0})?'Tes trades gagnent, quelle que soit leur place dans la séance.'
    :bR.length>1?'Selon sa place dans la séance, un trade ne fait pas nettement mieux ni moins bien.':'';
  var corps='<div class="st2-duo2"><div class="st2-sub"><h4>Selon le nombre de trades de la séance</h4>'
      +st2DvHTML(S.G.map(function(o){return {lib:o.lib,em:a2Plur(o.n,'séance')+' · '+st2Pct(o.taux)+' vertes',v:o.esper,val:st2Mt(o.esper),u:'\u00a0par séance',nb:o.n,peu:o.n<S.min,
        tip:st2LotTip('Séances de '+o.lib.toLowerCase(),o,'séance')}}))+'</div>'
    +'<div class="st2-sub"><h4>Selon la place du trade dans la séance (1er, 2e…)</h4>'+(ph2?'<p class="st2-lec st2-lec2">'+st2Nw(ph2)+'</p>':'')
      +st2DvHTML(bR.map(function(o){var lib=o.r<5?st2Rangs(o.r)+' trade':'5e et plus';
        return {lib:lib,em:em(o),v:o.esper,val:st2Mt(o.esper),u:'\u00a0par trade',nb:o.n,peu:o.n<ST2_SEUIL.trade[0],tip:st2LotTip(lib,o)+'<em>La barre montre ce que vaut un trade, en moyenne.</em>'}}))+'</div></div>';
  return st2BlocHTML({id:'st2-b-nb',ico:'nombre',titre:'Combien de trades par séance ?',ech:st2EchHTML(S.n,'séance'),lec:lec,lecX:lecX,corps:corps,replie:true});
}
/* 11.3 Après une perte : la revanche (moins de 2 min) face aux autres trades pris après une perte (st2Tient), à froid, après
   un gain ; le lendemain d'un jour rouge face au lendemain d'un jour vert. */
function st2PerteBloc(D,V){
  var T=D.T, par=(D.mq&&D.mq.par)||st2ParSeance(T), chaud=[], froid=[], apG=[], Lv=(D.lec&&D.lec.revanche)||{}, Ld=(D.lec&&D.lec.lendemain)||{};
  Object.keys(par).forEach(function(k){var l=par[k];l.forEach(function(t,i){if(!i)return;var pr=l[i-1];if(pr.net<0){(t.rev?chaud:froid).push(t)}else if(pr.net>0)apG.push(t)})});
  var bP=[['Juste après une perte (moins de 2 min)',chaud,'moins de 2 min après un perdant'],['Après une perte, à froid (2 min ou plus)',froid,'2 min ou plus après un perdant'],['Après un gain',apG,'le trade suivant un gagnant']]
    .filter(function(x){return x[1].length}).map(function(x){var o=st2Lot(x[1]);return {lib:x[0],em:a2Plur(o.n,'trade')+' · '+st2Pct(o.taux),v:o.esper,val:st2Mt(o.esper),u:'\u00a0par trade',nb:o.n,peu:o.n<ST2_SEUIL.trade[0],tip:st2LotTip(x[0],o)+'<em>'+x[2]+'</em>'}});
  // Le lendemain d'un jour rouge : une cause seulement si l'écart tient ; sinon les deux moyennes, décrites.
  var lr=Ld.r||[], lv=Ld.v||[], mo=function(l){return l.length?st2Sum(l)/l.length:0}, Rl=Ld.R, apr='';
  if(lr.length||lv.length)apr='<p class="st2-mp-x">'+(Rl&&st2Passe(Rl)&&Rl.ma<0&&Rl.ma<Rl.mb?'Le lendemain d’un jour rouge, ton jour moyen est à <b class="st2-dn">'+st2M(Rl.ma,true)+'</b>, contre '+st2M(Rl.mb,true)+' après un jour vert ('+a2Plur(lr.length,'lendemain')+').'
    :'Le lendemain d’un jour rouge : <b class="'+st2Sgn(mo(lr))+'">'+(lr.length?st2M(mo(lr),true):'—')+'</b> en moyenne ('+a2Plur(lr.length,'jour')+') · d’un jour vert : <b class="'+st2Sgn(mo(lv))+'">'+(lv.length?st2M(mo(lv),true):'—')+'</b> ('+a2Plur(lv.length,'jour')+')')+'</p>';
  var R=Lv.R, face=Lv.aFroid?' à froid':' pour tes autres trades', lec, lecX='';
  if(!T.length)lec=lr.length>=3?'Le lendemain d’un jour rouge, tu fais '+st2M(mo(lr),true)+' en moyenne'+(lv.length?', contre '+st2M(mo(lv),true)+' après un jour vert':'')+'.':'Pas encore assez de jours pour lire ce qui suit une perte.';
  else if(!chaud.length)lec='<b>Aucun trade de revanche</b> : jamais d’entrée moins de 2 minutes après un perdant.';
  else{
    // (finition, 1er novembre 2026) la revanche doit aussi faire pire que tes trades pris après un gain (st2Coach) : sinon elle
    // reste à surveiller, ou le constat devient celui de tes trades rapides, quel que soit le trade d'avant
    var Rg=Lv.Rg, Rv=Lv.Rv, net=R&&st2Passe(R)&&R.ma<0&&R.ma<R.mb, gain=net&&Rg&&!(st2Passe(Rg)&&Rg.ma<Rg.mb);
    lec=!R?a2Plur(chaud.length,'trade')+' de revanche : '+st2M(st2Lot(chaud).net,true)+'.'
      :Lv.vite?'Tes trades pris moins de 2 minutes après le précédent coûtent <b>'+st2M(Rv.mb-Rv.ma)+' de plus</b>, après une perte comme après un gain.'
      :gain?'Tes trades de revanche font pire que tes trades à froid, mais pas qu’après un gain : l’écart n’est pas encore net.'
      :net?'Tes trades de revanche te coûtent <b>'+st2M(R.mb-R.ma)+' de plus</b> que tes '+(Lv.aFroid?'trades à froid':'autres trades')+'.'
      :R.ma>=R.mb?'Juste après une perte, tes trades ne font pas pire que les autres : '+st2M(R.ma,true)+' contre '+st2M(R.mb,true)+face+'.'
      :'Juste après une perte : '+st2M(R.ma,true)+' par trade, contre '+st2M(R.mb,true)+face+' ; l’écart n’est pas net.';
    lecX=(Lv.vite?st2M(Rv.ma,true)+' par trade pris moins de 2 minutes après le précédent, contre '+st2M(Rv.mb,true)+' pour les autres ('+a2Plur(Rv.na,'trade')+'). '
      :net?st2M(R.ma,true)+' par trade de revanche, contre '+st2M(R.mb,true)+' pour tes '+(Lv.aFroid?'trades à froid (2 min ou plus après un perdant)':'autres trades')+(Rg?' et '+st2M(Rg.mb,true)+' après un gain':'')+' ('+a2Plur(R.na,'trade de revanche','trades de revanche')+'). ':'')
      +'Un trade de revanche : pris moins de 2 minutes après un perdant.';
  }
  // (refonte, étape 3 : sans trade ni lendemain à lire, rien à dessiner — la ligne grise d'Erreurs la nomme)
  if(!T.length&&!apr)return st2Vide(V,'après une perte','pas encore assez de jours');
  return st2BlocHTML({id:'st2-b-perte',ico:'fuite',titre:'Après une perte',ech:T.length?st2EchHTML(chaud.length+froid.length,'trade',20):'',lec:lec,lecX:lecX,replie:true,corps:(bP.length?st2DvHTML(bP):'')+apr});
}
/* 11.4 Couper les gagnants, laisser courir les perdants ? (durées médianes, espérance selon la durée) */
function st2DureeBloc(D){
  var Du=st2Durees(D), min=ST2_SEUIL.trade[0], lec, lecSr='';
  if(Du.g<min||Du.p<min)lec='Trop peu de '+(Du.g<Du.p?'gagnants':'perdants')+' pour comparer les durées ('+Math.min(Du.g,Du.p)+') : il en faut '+min+'.';
  else{
    // (la forme simplifiée : le verdict en vue ; les deux durées sont sur les barres juste dessous)
    lecSr=st2Duree(Du.mg)+' pour un gagnant, '+st2Duree(Du.mp)+' pour un perdant.';
    lec=Du.ratio>=1.3?'Tu gardes tes perdants <b>'+st2Nb(Du.ratio,1)+'× plus longtemps</b> que tes gagnants : tu laisses courir ce qui perd.'
      :Du.ratio<=0.77?'<b>Tu coupes vite ce qui perd</b>.'
      :'Gagnants et perdants durent à peu près autant.';
  }
  var mx=Math.max(Du.mg||0,Du.mp||0,1);
  var hb=Du.mg!=null||Du.mp!=null?'<div class="st2-hb" role="img" aria-label="'+a2E('Durée médiane : '+(Du.mg!=null?st2Duree(Du.mg):'—')+' pour un gagnant, '+(Du.mp!=null?st2Duree(Du.mp):'—')+' pour un perdant')+'">'
    +'<div class="st2-hb-l"><span>Gagnant</span><span class="st2-hb-p"><i class="g" style="width:'+((Du.mg||0)/mx*100).toFixed(1)+'%"></i></span><b>'+(Du.mg!=null?st2Duree(Du.mg):'—')+'</b></div>'
    +'<div class="st2-hb-l"><span>Perdant</span><span class="st2-hb-p"><i class="p" style="width:'+((Du.mp||0)/mx*100).toFixed(1)+'%"></i></span><b>'+(Du.mp!=null?st2Duree(Du.mp):'—')+'</b></div></div>':'';
  var corps=hb+'<h4 class="st2-sub-h">Ce que vaut un trade selon sa durée</h4>'
    +st2DvHTML(Du.B.map(function(o){return {lib:o.lib,em:a2Plur(o.n,'trade')+' · '+st2Pct(o.taux),v:o.esper,val:st2Mt(o.esper),u:'\u00a0par trade',nb:o.n,peu:o.n<min,tip:st2LotTip(o.lib,o)+'<em>La barre montre ce que vaut un trade, en moyenne.</em>'}}));
  return st2BlocHTML({id:'st2-b-duree',ico:'horloge',titre:'Tes perdants durent-ils plus longtemps ?',ech:st2EchHTML(Math.min(Du.g,Du.p),'trade'),lec:lec,lecSr:lecSr,corps:corps,replie:true});
}
/* 11.5 La taille, par contrat (l'argent d'un compte divisé par la taille : un trade plus gros n'est pas jugé sur un argent
   plus gros) ; la taille qui grossit juste après une perte. Jamais « ta meilleure taille ». */
function st2TailleBloc(D){
  var TG=st2Tailles(D), min=ST2_SEUIL.trade[0], ok=TG.G.filter(function(o){return o.n>=min}), Lt=(D.lec&&D.lec.taille)||{}, Rt=Lt.R, Rg=((D.lec||{}).grossit||{}).R, lec, ecT='';
  if(TG.G.length<2)lec='Une seule taille '+D.B.sur+' : '+(TG.G[0]?TG.G[0].lib+' ('+a2Plur(TG.G[0].n,'trade')+')':'—')+'.';
  else if(Rt&&st2Passe(Rt)&&Rt.ma<0&&Rt.ma<Rt.mb)lec='Au-delà de '+Lt.mt+', chaque contrat te coûte <b>'+st2M(Rt.mb-Rt.ma)+' de plus</b>.';
  else if(ok.length<2)lec='Trop peu de trades par taille pour comparer (il en faut '+min+' par taille).';
  else{var vs=ok.map(function(o){return o.parCtr}).filter(function(v){return v!=null});
    lec='Par contrat, ta taille ne change pas nettement ton résultat.';ecT='De '+st2M(Math.max.apply(null,vs),true)+' à '+st2M(Math.min.apply(null,vs),true)+' par contrat selon la taille.'}
  var gr=TG.apres?(TG.gros.length?(Rg&&st2Passe(Rg)&&Rg.ma<0&&Rg.ma<Rg.mb?'Après une perte, quand tu grossis ta taille, chaque contrat te coûte <b>'+st2M(Rg.mb-Rg.ma)+' de plus</b> ('+TG.gros.length+' fois sur '+TG.apres+').'
      :'Après une perte, tu as grossi ta taille <b>'+TG.gros.length+' fois sur '+TG.apres+'</b> : '+st2M(TG.oG.net,true)+' sur ces trades.')
    :'<b>Après une perte, tu n’as jamais grossi ta taille</b> ('+a2Plur(TG.apres,'trade')+' pris après un perdant).'):'';
  var corps=(gr?'<p class="st2-lec st2-lec2">'+st2Nw(gr)+'</p>':'')
    +st2DvHTML(TG.G.map(function(o){return {lib:o.lib,em:a2Plur(o.n,'trade')+' · '+st2Pct(o.taux),v:o.parCtr||0,val:st2Mt(o.parCtr||0),u:'\u00a0par contrat',nb:o.n,peu:o.n<min,
      tip:st2LotTip(o.lib,o)+'<div>Par contrat : '+st2M(o.parCtr||0,true)+' (l’argent d’un compte)</div><em>La barre montre ce que rapporte un contrat.</em>'}}));
  return st2BlocHTML({id:'st2-b-taille',ico:'taille',titre:'Ta taille de position',ech:st2EchHTML(D.T.length,'trade'),lec:lec,replie:true,lecX:(ecT?ecT+' ':'')+'Par contrat : ce que rapporte un contrat sur un compte, quelle que soit la taille du trade.',corps:corps});
}
/* 11.6 La perte max du jour : chaque séance d'un compte qui en a une, la part de la limite prise
   (au pire point réalisé de la journée). */
function st2DllBloc(D,V){
  var DL=st2Dll(D), B=D.B;
  // (refonte, étape 3 : rien à mesurer, rien à dessiner — la ligne grise de Tes comptes la nomme)
  if(!DL.comptes)return st2Vide(V,'ta perte max du jour','aucune réglée sur tes comptes');
  if(!DL.L.length)return st2Vide(V,'ta perte max du jour','aucune séance sur un compte qui en a une');
  var n=DL.L.length, np=DL.proche.length, nd=DL.dep.length, P=DL.pire, lec;
  if(!np&&!nd)lec='<b>Jamais au-delà de 80\u00a0%</b> de ta perte max du jour, sur '+a2Plur(n,'séance')+(P&&P.u>0?' ; ta pire séance en a pris '+st2Pct(P.u*100)+'.':'.');
  else lec='Sur '+a2Plur(n,'séance')+', '+(np?'tu as frôlé ta perte max du jour <b>'+np+' fois</b> (plus de 80\u00a0%)':'')+(np&&nd?' et ':'')+(nd?'tu l’as atteinte ou dépassée <b>'+nd+' fois</b>':'')+'.';
  // Le ruban : une barre par séance, à la part de la limite prise ; les repères à 80 % et 100 %.
  var bars=DL.L.map(function(o){
    var u=Math.max(0,o.u), h=Math.min(1.2,u)/1.2*100, cl=u>=1?'p':u>=.8?'o':'n';
    return '<i class="'+cl+'" style="--h:'+Math.max(u>0?3:0,h).toFixed(1)+'%"'+st2Tip('<div class="a2-tt-h"><b class="'+(u>=1?'st2-dn':'')+'">'+st2Pct(u*100)+' de la limite</b></div><div>'+st2Jour(o.iso)+' · '+a2E(o.nom)+'</div><em>Résultat '+st2M(o.pl,true)+(o.intra?' · pire point '+st2M(o.bas,true):'')+' · limite '+st2M(o.dll)+'</em>')+' tabindex="0" aria-label="'+a2E(st2Jour(o.iso)+', '+o.nom+', '+st2Pct(u*100)+' de la perte max du jour')+'"></i>';
  }).join('');
  var corps='<div class="st2-dll" data-carre><div class="st2-dll-z"><i class="st2-dll-r r80" style="bottom:'+(80/1.2).toFixed(2)+'%"><em>80\u00a0%</em></i><i class="st2-dll-r r100" style="bottom:'+(100/1.2).toFixed(2)+'%"><em>100\u00a0%</em></i>'
    +'<div class="st2-dll-b'+(n>60?' dense':'')+'">'+bars+'</div></div></div>';
  var L=DL.proche.concat(DL.dep).sort(function(a,b){return b.u-a.u}).slice(0,8);
  var det=(L.length?'<ol class="st2-dll-l">'+L.map(function(o){return '<li><b>'+st2JourCourt(o.iso)+'</b><span>'+a2E(o.nom)+'</span><em>'+st2Pct(o.u*100)+'</em><span>'+st2M(o.intra?o.bas:o.pl,true)+' sur '+st2M(o.dll)+'</span></li>'}).join('')+'</ol>':'')
    +'<em class="st2-note">Sur le résultat réalisé : les trades fermés, dans l’ordre de la séance (une position encore ouverte a pu aller plus loin). Chaque compte avec sa propre limite.</em>';
  return st2BlocHTML({id:'st2-b-dll',ico:'stop',titre:'Ta perte max du jour',ech:st2EchHTML(n,'séance'),lec:lec,corps:corps,det:det});
}
/* 11.7 Quand tu tiens tes règles (le bilan du soir de la Discipline) : les jours parfaits face aux autres jours tradés. */
function st2DiscBloc(D,V){
  var DS=st2DscJours(D), pj={parfait:[],tenu:[],sans:[]}, Rp=((D.lec||{}).parfait||{}).R;
  D.J.forEach(function(j){pj[DS[j.iso]||'sans'].push(j)});
  var btn='<div class="st2-bl-pied"><button type="button" class="a2-btn" onclick="switchView(\'risk\')">'+st2Ico('bouclier')+'Ouvrir la Discipline</button></div>';
  // (la forme simplifiée : la note sur les dates, et le conseil, dans la bulle du titre)
  var dates='La date de la séance est celle du relevé ; le bilan est daté à Paris.';
  // (refonte, étape 3 : trop peu de bilans pour comparer — rien à dessiner, la ligne grise d'Erreurs la nomme et garde son geste)
  var nb=pj.parfait.length+pj.tenu.length;
  if(nb<3)return st2Vide(V,'quand tu tiens tes règles',(nb?a2Plur(nb,'bilan du soir','bilans du soir'):'aucun bilan du soir')+', il en faut 3',
    '<button type="button" class="a2-btn" onclick="switchView(\'risk\')">'+st2Ico('bouclier')+'Ouvrir la Discipline</button>');
  var lj=[['Jours parfaits',pj.parfait,'toutes les cases cochées, ou « Respecté »'],['Bilan fait, pas parfait',pj.tenu,'un bilan, mais des cases manquent'],['Sans bilan',pj.sans,'aucun bilan du soir']]
    .filter(function(x){return x[1].length}).map(function(x){var o=st2Lot(x[1],function(j){return j.v});
      return {lib:x[0],em:a2Plur(o.n,'jour')+' · '+st2Pct(o.taux)+' verts',v:o.esper,val:st2Mt(o.esper),u:'\u00a0par jour',nb:o.n,peu:o.n<8,tip:st2LotTip(x[0],o,'jour')+'<em>'+x[2]+'</em>'}});
  var oPa=st2Lot(pj.parfait,function(j){return j.v}), oNo=st2Lot(pj.tenu.concat(pj.sans),function(j){return j.v});
  var phD=!pj.parfait.length?'Aucun jour parfait '+D.B.sur+' : rien à comparer à tes autres jours.':!oNo.n?'Tous tes jours tradés sont parfaits : rien à comparer.'
    :Rp&&st2Passe(Rp)&&Rp.ma>Rp.mb?'Tes jours parfaits font <b>'+st2M(Rp.ma-Rp.mb)+' de mieux</b> que les autres.'
    :a2Plur(pj.parfait.length,'jour parfait','jours parfaits')+', sur tes '+a2Plur(D.J.length,'jour tradé','jours tradés')+' : '+st2M(oPa.esper,true)+' en moyenne ; les autres jours '+st2M(oNo.esper,true)+'.';
  var moy=Rp&&st2Passe(Rp)&&Rp.ma>Rp.mb?st2M(Rp.ma,true)+' par jour parfait, contre '+st2M(Rp.mb,true)+' les autres jours ('+a2Plur(Rp.na,'jour parfait','jours parfaits')+').':'';
  return st2BlocHTML({id:'st2-b-disc',ico:'bouclier',titre:'Quand tu tiens tes règles',ech:st2EchHTML(nb,'jour'),lec:phD,lecX:[moy,dates],corps:st2DvHTML(lj)+btn,replie:true});
}
/* 11.8 Ta note dit-elle vrai ? Les séances notées 7 à 10 face à celles notées 1 à 3 (st2Tient, 8 séances de chaque côté).
   La note se donne après la séance : la phrase dit « font », jamais « grâce à ». */
function st2NoteBloc(D,V){
  var S=D.S, SS=st2SeancesSaisies(D).filter(function(s){return s.sc>=1&&s.sc<=10});
  if(SS.length<5)return st2Vide(V,'ta note',(SS.length?a2Plur(SS.length,'séance notée','séances notées'):'aucune séance notée')+', il en faut 5');
  var tr=[[1,3,'Notées 1 à 3'],[4,6,'Notées 4 à 6'],[7,10,'Notées 7 à 10']].map(function(x){
    var l=SS.filter(function(s){var n=Math.round(s.sc);return n>=x[0]&&n<=x[1]}), o=st2Lot(l,function(s){return s.pl});o.lib=x[2];o.v=l.map(function(s){return s.pl});return o}).filter(function(x){return x.n});
  var aN=(S.apresNote||[]).filter(function(x){return x.n}).map(function(x){return {lib:'Après une note de '+x.l,em:a2Plur(x.n,'séance'),v:x.som/x.n,val:st2Mt(x.som/x.n),u:'\u00a0par séance',nb:x.n,peu:x.n<3,
    tip:'<div class="a2-tt-h"><b>La séance d’après</b></div><div>Après '+x.sub+' (note '+x.l+') : '+st2M(x.som/x.n,true)+' en moyenne.</div><em>'+a2Plur(x.n,'séance')+' · '+x.pos+' verte'+(x.pos>1?'s':'')+'</em>'}});
  var hi=tr[tr.length-1], lo=tr[0], phN, moyN='';
  // (finition, 1er novembre 2026) une vraie réponse quand il manque un côté à comparer
  var aLo=tr.some(function(x){return x.lib==='Notées 1 à 3'}), aHi=tr.some(function(x){return x.lib==='Notées 7 à 10'});
  if(!aLo||!aHi)phN=!aLo&&!aHi?'Tes séances notées le sont toutes de 4 à 6 : rien à comparer.':!aLo?'Aucune séance notée 1 à 3 : rien à comparer à tes séances bien notées.':'Aucune séance notée 7 à 10 : rien à comparer à tes séances mal notées.';
  else{var R=st2Tient(hi.v,lo.v,{k:1,u:'seance'});
    phN=st2Passe(R)?(R.d>0?'<b>Oui</b> : tes séances notées 7 à 10 font <b>'+st2M(R.d)+' de mieux</b> que celles notées 1 à 3.':'<b>Non</b> : tes séances notées 7 à 10 font <b>'+st2M(-R.d)+' de moins</b> que celles notées 1 à 3.')
      :'Pas d’écart net entre tes séances bien et mal notées.';
    moyN=st2M(hi.esper,true)+' par séance notée 7 à 10, contre '+st2M(lo.esper,true)+' notée 1 à 3.'}
  return st2BlocHTML({id:'st2-b-note',ico:'note',titre:'Ta note dit-elle vrai ?',ech:st2EchHTML(SS.length,'séance'),lec:phN,lecX:moyN,replie:true,
    corps:st2DvHTML(tr.map(function(x){return {lib:x.lib,em:a2Plur(x.n,'séance')+' · '+st2Pct(x.taux)+' vertes',v:x.esper,val:st2Mt(x.esper),u:'\u00a0par séance',nb:x.n,peu:x.n<8,
      tip:'<div class="a2-tt-h"><b>'+x.lib+'</b></div><div>'+a2Plur(x.n,'séance')+' · '+st2Pct(x.taux)+' vertes · net <b class="'+st2Sgn(x.net)+'">'+st2M(x.net,true)+'</b></div><em>'+st2M(x.esper,true)+' par séance en moyenne</em>'}}))
      +(aN.length?'<p class="st2-mp-x">La séance d’après :</p>'+st2DvHTML(aN):'')});
}
/* 11.9 Plusieurs comptes le même jour : comparé par séance (un compte, un jour ; les séances d'un même groupe linké, le même
   jour, comptent pour une, leur moyenne) — l'argent en jeu d'un jour à quatre comptes n'est pas celui d'un jour à un compte. */
function st2ParalBloc(D,V){
  var SS=st2SeancesSaisies(D), parJ={};
  SS.forEach(function(s){var j=parJ[s.iso]=parJ[s.iso]||{};(j[s.blk]=j[s.blk]||[]).push(s.pl)});
  var lots=[[],[],[],[]], un=[], plus=[];
  Object.keys(parJ).forEach(function(iso){var j=parJ[iso], ks=Object.keys(j), n=ks.length;
    ks.forEach(function(b){var v=st2Sum(j[b])/j[b].length;lots[Math.min(n,4)-1].push(v);(n>1?plus:un).push(v)})});
  if(!plus.length){var nc={};SS.forEach(function(s){nc[s.blk]=1});return Object.keys(nc).length>1?st2Vide(V,'plusieurs comptes le même jour','jamais deux le même jour'):''}
  var noms=['Un seul compte','Deux comptes','Trois comptes','Quatre comptes et plus'];
  var L=lots.map(function(l,i){var o=st2Lot(l,function(v){return v});o.lib=noms[i];return o}).filter(function(o){return o.n});
  var R=un.length?st2Tient(plus,un,{k:1,u:'seance'}):null, lec;
  if(!R)lec='Tu mènes toujours plusieurs comptes le même jour.';
  else if(st2Passe(R))lec='Quand tu mènes plusieurs comptes, une séance te '+(R.d<0?'coûte <b>'+st2M(-R.d)+' de plus</b>':'rapporte <b>'+st2M(R.d)+' de plus</b>')+'.';
  else lec='Une séance vaut à peu près autant, que tu mènes un compte ou plusieurs.';
  return st2BlocHTML({id:'st2-b-paral',ico:'pile',titre:'Plusieurs comptes le même jour',lec:lec,replie:true,
    lecX:(R?st2M(R.ma,true)+' par séance un jour à plusieurs comptes, contre '+st2M(R.mb,true)+' un jour à un compte. ':'')+'Comparé séance par séance : un compte, un jour. Des comptes linkés tradés ensemble comptent pour un seul.',
    corps:st2DvHTML(L.map(function(x){
      return {lib:x.lib,em:a2Plur(x.n,'séance')+' · '+Math.round(x.g/x.n*100)+' % vertes',v:x.esper,val:st2Mt(x.esper),u:'\u00a0par séance',nb:x.n,peu:x.n<8,
        tip:'<div class="a2-tt-h"><b>'+x.lib+'</b></div><div>'+a2Plur(x.n,'séance')+' · net <b class="'+st2Sgn(x.net)+'">'+st2M(x.net,true)+'</b></div><em>'+st2M(x.esper,true)+' par séance · '+Math.round(x.g/x.n*100)+' % vertes</em>'}}))});
}

/* ─── 12. Les comptes : les issues, les prop firms (leurs calculs) ─── */
function st2Issues(data,B,I,P){
  var A=data.accounts||{}, out=[], auj=todayISO();
  var dans=function(iso){iso=String(iso||'').slice(0,10);return !!iso&&iso<=auj&&(!B.de||(iso>=B.de&&iso<=B.a))};
  Object.keys(A).forEach(function(k){
    var a=A[k];if(!a)return;
    // (refonte, étape 6) Le filtre des comptes : ses séances bloc par bloc ; le compte lui-même (sa phase d'aujourd'hui).
    var cOK=st2DansPortee(k,a,null,P);
    var ph=typeof dscPhaseDe==='function'?dscPhaseDe(a):(a.phase||'challenge'), net=0, nS=0, conc=!B.de&&cOK;
    ['challenge','funded'].forEach(function(p){var pd=a[p];if(!pd||!st2DansPortee(k,a,p,P))return;
      // Les mêmes séances que le P&L de la période (st2SeanceCompte) : la somme des comptes rejoint le pupitre.
      (pd.days||[]).forEach(function(x){if(st2SeanceCompte(x,B,auj)){net+=parseFloat(x.pl)||0;nS++}});
      if(!conc&&typeof payoutsListe==='function')payoutsListe(pd).forEach(function(x){if(dans(x.date))conc=true});
    });
    if(!conc&&(nS||(cOK&&(dans(a.createdAt)||dans(a.passedAt)||dans(a.blownAt)||(a.payoutSorti&&dans(a.payoutAt))))))conc=true;
    if(!conc)return;
    var nm=typeof nomCompte==='function'?nomCompte(a):k;
    var ix=I[String(k).toLowerCase()]||I[String(nm).toLowerCase()]||{};
    var o={cle:k,ph:ph,nom:nm,firme:a.propFirm&&a.propFirm!=='—'?a.propFirm:'',net:net,nS:nS,taille:Number(a.size)||0,val:false,cram:false,paye:false,cours:false,nPay:0,mPay:0};
    if(ph==='challenge'){o.val=!!(ix.val||a.state==='passed');o.cram=!!((ix.cram||a.state==='blown')&&!o.val)}
    else{var pl=typeof payoutsListe==='function'?payoutsListe(a.funded):[];o.paye=!!(ix.paye||pl.length>0);o.cram=!o.paye&&a.state==='blown';
      o.nPay=ix.nPay||pl.length;o.mPay=ix.mPay||st2Sum(pl,function(x){return x.montant});
      // Le registre peut nommer le compte par sa clé plutôt que par son nom : on le relit des deux façons.
      var cles=[String(k).toLowerCase(),String(nm).toLowerCase()], lig=((data.accounting&&data.accounting.payouts)||[]).filter(function(r){return r&&Number(r.amount)>0&&cles.indexOf(String(r.account||'').trim().toLowerCase())>=0});
      if(o.paye&&!o.nPay)lig.forEach(function(r){o.nPay++;o.mPay+=Number(r.brut)||Number(r.amount)||0});
      // (finition, 1er novembre 2026) ceux de la période, que les anneaux comptent quand ils lisent la période (avant : tous)
      var plP=pl.filter(function(x){return dans(x.date)});
      if(pl.length){o.nPayP=plP.length;o.mPayP=st2Sum(plP,function(x){return x.montant})}
      else{var ligP=lig.filter(function(r){return dans(r.date)});o.nPayP=ligP.length;o.mPayP=st2Sum(ligP,function(r){return Number(r.brut)||Number(r.amount)||0})}}
    o.cours=!o.val&&!o.cram&&!o.paye;
    out.push(o);
  });
  return out;
}
function st2Firmes(data,B,S,I,P){
  var C=st2Issues(data,B,I,P), G={};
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
/* ─── 12. Rubrique « Où en sont mes comptes ? » (refonte, étape 2 : elle remonte juste après la carte) ───
   Tes comptes un par un ; ce qu'ils deviennent et ta perte max du jour (une règle de compte, venue des Erreurs), côte à côte ;
   par prop firm (le P&L de trading et l'argent réel : le seul bloc « Par prop firm » de la page) ; la règle de constance ;
   combien de temps tient un compte et par taille, côte à côte. */
function st2RubComptes(D){
  var B=D.B, F=D.F||{comptes:[],firmes:[]}, C=F.comptes, dm=D.monde==='demo', Fa=(D.Fall&&D.Fall.comptes)||[];
  // (en démo, pas d'argent : pas de lien vers la comptabilité)
  var droite=dm?'':'<button type="button" class="a2-btn" onclick="switchView(\'compta-global\')">Comptabilité'+a2Ico('fleche')+'</button>';
  var blocs='';
  if(!C.length){
    var aucun=!Object.keys(D.data.accounts||{}).length;
    blocs='<div class="a2-vide st2-vide-r">'+st2Ico('compte')+'<b>'+(aucun?(dm?'Aucun compte démo':'Aucun compte suivi'):'Aucun compte '+B.sur)+'</b><span>'+(aucun?(dm?'Ajoute un compte démo pour suivre ton entraînement.':'Ajoute ton premier challenge pour suivre ce qu’il devient.'):'Aucun compte n’a été ouvert, tradé, validé ou cramé sur cette période.')+'</span>'
      +(aucun?'<div class="st2-vide-b"><button type="button" class="a2-btn st2-or" onclick="openPhase(\''+(dm?'demo':'challenge')+'\');setTimeout(addAccount,60)">'+a2Ico('plus')+'Ajouter un compte</button></div>':'<div class="st2-vide-b"><button type="button" class="a2-btn" data-per="tout">Depuis le début</button></div>')+'</div>';
    // (une période sans compte : ce que sont devenus tes comptes, depuis le début ; l'argent de tes prop firms, s'il y en a)
    if(Fa.length)blocs+=st2IssuesBloc(D);
    blocs+=st2FirmesBloc(D);
  }else{
    // (refonte, étape 3) La règle de constance en vue seulement si un compte la frôle ; sinon, avec la durée de vie et les tailles,
    // des rangs repliés ; ce qui n'a rien à mesurer ne se dessine pas, la ligne grise du bas le nomme.
    var V=[], dl=st2DllBloc(D,V), co=st2ConstBloc(D,V), rg=co.indexOf(' st2-repli')>=0;
    blocs=st2ParCompteBloc(D)+(dl?'<div class="st2-duo">'+st2IssuesBloc(D)+dl+'</div>':st2IssuesBloc(D))+st2FirmesBloc(D)+(rg?'':co)
      +st2RangsHTML([rg?co:'',st2VieBloc(D,V),st2TaillesBloc(D,V)])+st2VidesHTML(V);
  }
  return st2Rub(D,'comptes',droite,'<div class="st2-blocs">'+blocs+'</div>');
}
/* 12.0 Tes comptes, un par un (refonte, étape 2) : une liste groupée d'Apple, par phase (Challenges · Financés · Live ; en
   Démo, sans phase), du meilleur P&L au moins bon — le logo de la firme, le nom du compte, sa firme et sa taille, ses séances,
   son P&L de la période (les mêmes séances que le pupitre, st2SeanceCompte : leur somme est le P&L de tes séances), son état en
   pastille et « Fiche » (la fiche du compte). Huit lignes, puis « Voir les N autres comptes » (ST2.cptTout). */
function st2CptTout(){ST2.cptTout=ST2.cptTout?0:1;st2Garder();st2BlocMaj('st2-b-parcompte',st2ParCompteBloc)}
function st2Fiche(k){
  var d=getUserData(), a=d&&d.accounts&&d.accounts[k];if(!a)return;
  if(typeof applyPhase==='function')applyPhase(typeof jdSectionDe==='function'?jdSectionDe(a):(a.phase||'challenge'));
  if(typeof openAccountPage==='function')openAccountPage(k);
}
function st2ParCompteBloc(D){
  var C=((D.F&&D.F.comptes)||[]).slice(), dm=D.monde==='demo', lim=8, B=D.B;
  if(!C.length)return '';
  var rg=function(o){return dm?0:o.ph==='challenge'?0:o.ph==='live'?2:1};
  C.sort(function(a,b){return rg(a)-rg(b)||b.net-a.net||String(a.nom).localeCompare(String(b.nom))});
  var PH=dm?[['','']]:[['challenge','Challenges'],['funded','Financés'],['live','Live']];
  // La conclusion (finition, 1er novembre 2026) : le meilleur compte et le plus en perte, en comparant les montants — des comptes
  // qui font tous le même P&L (deux comptes linkés) le disent, « à l'équilibre » seulement sous $1.
  var tr=C.filter(function(o){return o.nS>0}), best=null, pire=null, lec, bb=null, pp=null;
  tr.forEach(function(o){if(!best||o.net>best.net)best=o;if(!pire||o.net<pire.net)pire=o});
  var nm=function(o){return '<b data-casse="non">'+a2E(o.nom)+'</b> (<b class="'+st2Sgn(o.net)+'">'+st2M(o.net,true)+'</b>)'};
  if(!tr.length)lec='Aucune séance sur tes comptes '+B.sur+'.';
  else if(tr.length===1)lec='Un seul compte tradé '+B.sur+' : '+nm(best)+'.';
  else if(tr.every(function(o){return Math.abs(o.net-tr[0].net)<0.5}))lec=Math.abs(tr[0].net)<1?'Tes comptes finissent à l’équilibre.'
    :'Tes '+tr.length+' comptes font <b class="'+st2Sgn(tr[0].net)+'">'+st2M(tr[0].net,true)+'</b> chacun.';
  else{
    bb=best.net>0.005?best:null;pp=pire.net<-0.005?pire:null;
    lec=bb?'Ton meilleur compte : '+nm(bb):'';
    if(pp)lec+=(lec?' ; le plus en perte : ':'Le plus en perte : ')+nm(pp);
    lec=lec?lec+'.':'Tes comptes finissent à l’équilibre.';
  }
  // Les lignes en vue : les 3 premières de chaque phase, le compte cité par la conclusion, puis les suivantes jusqu'à huit (les
  // financés ne disparaissent plus derrière des dizaines de challenges) ; « Voir les N autres comptes » montre tout.
  var plie=C;
  if(C.length>lim){var pris={}, nP=0, prend=function(o){if(o&&!pris[o.cle]){pris[o.cle]=1;nP++}};
    PH.forEach(function(p){C.filter(function(o){return dm||o.ph===p[0]}).slice(0,3).forEach(prend)});
    prend(bb);prend(pp);
    for(var i=0;i<C.length&&nP<lim;i++)prend(C[i]);
    plie=C.filter(function(o){return pris[o.cle]})}
  var vus=ST2.cptTout?C:plie;
  // Deux comptes du même nom (deux comptes linkés, un nom saisi deux fois) : leur groupe linké et leur numéro les distinguent.
  var gN={}, nN={}, iN={};
  try{(typeof lkListe==='function'?lkListe(D.data):[]).forEach(function(g){(g&&g.comptes||[]).forEach(function(k){gN[k]=g.nom||''})})}catch(e){}
  C.forEach(function(o){var k=String(o.nom).toLowerCase();nN[k]=(nN[k]||0)+1});
  var dist=function(o){var k=String(o.nom).toLowerCase();if(nN[k]<2)return '';iN[k]=iN[k]||[];if(iN[k].indexOf(o.cle)<0)iN[k].push(o.cle);
    return (gN[o.cle]?'linké « '+gN[o.cle]+' » · ':'')+'n° '+(iN[k].indexOf(o.cle)+1)};
  var etat=function(o){return o.val?'validé':o.cram?'cramé':o.paye?'payé':'en cours'};
  var tai=function(o){return o.taille?(o.taille>=1000?Math.round(o.taille/1000)+'K':String(o.taille)):''};
  // (refonte, étape 6 — cahier §6.6) Une ligne : un bouton qui applique le filtre de ce compte et remonte en haut de page (sa
  // bulle et son libellé : « Voir les statistiques de ce compte » ; cochée sous ce filtre, elle rend tous tes comptes), puis
  // « Fiche », à côté (jamais un bouton dans un autre).
  var mob=st2Mobile();
  var ligne=function(o){
    var fT=o.firme?a2FirmeTxt(o.firme):(dm?'Compte libre':'Sans prop firm'), t=tai(o), seances=a2Plur(o.nS,'séance');
    var sub=fT+(t?' · '+t:'')+' · '+seances, ds=dist(o);if(ds)sub+=' · '+ds;
    // (refonte, étape 7) Au téléphone, la sous-ligne ne redit pas ce que le nom du compte dit déjà (« Apex 50K » : ni la firme ni la
    // taille) : elle tient sur une ligne à côté de « Fiche ». Le libellé accessible garde tout.
    var vu=sub;
    if(mob){var nm=String(o.nom||'').toLowerCase(), redit=function(x){x=String(x||'').toLowerCase().trim();return !!x&&nm.indexOf(x)>=0};
      vu=[o.firme&&(redit(o.firme)||redit(fT))?'':fT,t&&redit(t)?'':t,seances,ds].filter(Boolean).join(' · ')}
    var on=D.P==='c:'+o.cle, quoi=on?'Revenir à tous tes comptes':'Voir les statistiques de ce compte';
    return '<li class="st2-pc-r'+(on?' on':'')+'"><button type="button" class="st2-pc-b" data-cpt="'+a2E(o.cle)+'" aria-pressed="'+on+'"'
      +st2Tip('<div class="a2-tt-h"><b>'+a2E(o.nom)+'</b></div><div>'+quoi+'.</div>')
      +' aria-label="'+a2E(o.nom+', '+sub+', '+(o.nS?st2M(o.net,true):'aucune séance')+', '+etat(o)+'. '+quoi)+'">'
      +(o.firme?(fLogo(o.firme,'st2-lg')||'<span class="jd-flogo st2-lg vide"></span>'):'<span class="jd-flogo st2-lg vide"></span>')
      +'<span class="st2-pc-n"><b data-casse="non">'+a2E(o.nom)+'</b><em>'+a2E(vu)+'</em></span>'
      +'<b class="st2-pc-v '+st2Sgn(o.net)+'">'+(o.nS?st2M(o.net,true):'—')+'</b>'
      +'<span class="st2-pc-e ap-badge">'+etat(o)+'</span>'
      +(on?'<i class="st2-pc-ok" aria-hidden="true">'+(typeof jdSF==='function'?jdSF('checkmark'):'')+'</i>':'')+'</button>'
      +'<button type="button" class="a2-btn st2-pc-f" data-fiche="'+a2E(o.cle)+'" aria-label="'+a2E('Ouvrir la fiche de '+o.nom)+'">Fiche</button></li>';
  };
  var h='';
  PH.forEach(function(p){
    var de=function(o){return dm||o.ph===p[0]}, l=vus.filter(de);if(!l.length)return;
    h+='<div class="st2-pc-g">'+(p[1]?'<h4 class="st2-pc-h">'+p[1]+' <span class="a2-n">'+C.filter(de).length+'</span></h4>':'')+'<ul class="st2-pc-l">'+l.map(ligne).join('')+'</ul></div>';
  });
  var n=C.length-plie.length;
  var plus=n>0?'<div class="st2-pc-pied"><button type="button" class="a2-lien st2-lien" aria-expanded="'+(ST2.cptTout?'true':'false')+'" onclick="st2CptTout()">'
    +(ST2.cptTout?'Replier':n===1?'Voir l’autre compte':'Voir les '+n+' autres comptes')+'</button></div>':'';
  return st2BlocHTML({id:'st2-b-parcompte',ico:'compte',titre:'Tes comptes, un par un',lec:lec,cls:'st2-b-pc',
    lecX:['Le P&amp;L de chaque compte '+B.sur+', lu dans ses séances comme le pupitre : additionnés, ils font ton P&amp;L de trading ('+st2M(D.EJ.net,true)+').','Un clic sur une ligne : les statistiques de ce compte ; « Fiche » ouvre le compte.'],
    corps:'<div class="st2-pcs">'+h+'</div>'+plus});
}
/* 12.1 Les issues : challenges validés, financés payés, Live payés. Une période qui n'a tranché aucun compte : les anneaux
   lisent toute ton histoire (D.Fall — le taux de réussite de tes challenges ne se cache plus derrière 30 jours sans issue),
   avec la pastille « Depuis le début », et une ligne dit la période. */
function st2IssuesBloc(D){
  var B=D.B, mob=st2Mobile(), tout=B.code==='tout';
  var fini=function(l){return l.some(function(o){return o.val||o.cram||o.paye})};
  var Cp=(D.F&&D.F.comptes)||[], Fa=(D.Fall&&D.Fall.comptes)||[], depuis=!tout&&!fini(Cp)&&Fa.length>0;
  var C=depuis?Fa:Cp, sur=depuis?'depuis le début':B.sur;
  var ch=C.filter(function(o){return o.ph==='challenge'}), fi=C.filter(function(o){return o.ph==='funded'}), li=C.filter(function(o){return o.ph==='live'});
  var cnt=function(l,f){return l.filter(function(o){return o[f]}).length};
  var vC=cnt(ch,'val'), cC=cnt(ch,'cram'), oC=cnt(ch,'cours');
  var pil=depuis?st2Pastille('Depuis le début','Aucun compte terminé '+B.sur+' : les anneaux lisent tous tes comptes, depuis le début.','La réponse de Comptes dit la période.'):'';
  // (finition, 1er novembre 2026) la ligne de la période (« aucun terminé, 5 en cours ») redisait la réponse de Comptes : elle
  // n'est plus ; la conclusion du bloc aussi (lue par un lecteur d'écran)
  var per='';
  // En démo : tes comptes démo seulement (des challenges d'entraînement) ; ni financé, ni payout.
  if(D.monde==='demo'){
    var anD=st2AnneauHTML({cls:'or',lib:'Validés en démo',num:vC,den:vC+cC,cours:oC,aucun:'Aucun compte démo',
      sub:ch.length?(vC+cC?vC+' validé'+(vC>1?'s':'')+' · '+cC+' cramé'+(cC>1?'s':'')+(oC?' · '+oC+' en cours':''):'Aucun terminé · '+oC+' en cours'):'Aucun compte démo'+(mob?'':' '+sur),
      tip:'<div class="a2-tt-h"><b>Validés en démo</b></div><div>'+(vC+cC?'Validés sur les comptes démo terminés (validés + cramés) : '+vC+' / '+(vC+cC)+'.':'Aucun compte démo terminé '+sur+' : le taux viendra avec la première issue.')+'</div><em>'+a2Plur(oC,'compte démo','comptes démo')+' en cours, hors du taux.</em>'});
    var lecD=(depuis?'Depuis le début, ':'')+(vC+cC?'<b>'+st2Pct(vC/(vC+cC)*100)+'</b> de tes comptes démo terminés sont validés ('+vC+' sur '+(vC+cC)+').':'aucun compte démo terminé'+(depuis?'':' '+sur)+(oC?' ; '+a2Plur(oC,'compte démo','comptes démo')+' en cours':'')+'.');
    return st2BlocHTML({id:'st2-b-issues',ico:'compte',titre:'Ce que deviennent tes comptes démo',ech:pil,lecSr:st2Cap(lecD),
      lecX:'Un compte démo est terminé quand il est validé ou cramé ; ceux en cours restent hors du taux.',corps:'<div class="st2-rings">'+anD+'</div>'+per,cls:'large'});
  }
  var ann=[st2AnneauHTML({cls:'or',lib:'Challenges validés',num:vC,den:vC+cC,cours:oC,aucun:'Aucun challenge',
    sub:ch.length?(vC+cC?vC+' validé'+(vC>1?'s':'')+' · '+cC+' cramé'+(cC>1?'s':'')+(oC?' · '+oC+' en cours':''):'Aucun terminé · '+oC+' en cours'):'Aucun challenge'+(mob?'':' '+sur),
    tip:'<div class="a2-tt-h"><b>Challenges validés</b></div><div>'+(vC+cC?'Validés sur les challenges terminés (validés + cramés) : '+vC+' / '+(vC+cC)+'.':'Aucun challenge terminé '+sur+' : le taux viendra avec la première issue.')+'</div><em>'+a2Plur(oC,'challenge')+' en cours, hors du taux.</em>'})];
  // Un financé (ou un Live) est terminé dès qu'il a versé un payout, ou s'il a cramé sans en verser.
  var fin=function(l,lib,cls,u,aucun){var p=cnt(l,'paye'), cr=cnt(l,'cram'), co=cnt(l,'cours'), nP=st2Sum(l,function(o){return o.nPayP||0}), mP=st2Sum(l,function(o){return o.mPayP||0});
    return st2AnneauHTML({cls:cls,lib:lib,num:p,den:p+cr,cours:co,aucun:aucun,
      sub:l.length?(p+cr?a2Plur(nP,'payout')+' · '+st2M(mP)+' demandé'+(nP>1?'s':'')+(co?' · '+co+' en cours':''):'Aucun terminé · '+co+' en cours'):aucun+(mob?'':' '+sur),
      tip:'<div class="a2-tt-h"><b>'+lib+'</b></div><div>'+(p+cr?p+' '+(p>1?u.replace(/^(\S+)/,'$1s'):u)+' payé'+(p>1?'s':'')+' sur '+(p+cr)+' terminé'+(p+cr>1?'s':'')+' (payés ou cramés sans payout).':'Aucun '+u+' terminé '+sur+'.')+'</div>'+(nP?'<div>'+a2Plur(nP,'payout')+' : '+st2M(mP)+' demandé'+(nP>1?'s':'')+', retirés des comptes (avant la part de la firme).</div>':'')+'<em>'+cr+' cramé'+(cr>1?'s':'')+' sans payout · '+co+' en cours, hors du taux</em>'})};
  ann.push(fin(fi,'Financés payés','fi','financé','Aucun financé'));
  if(li.length)ann.push(fin(li,'Live payés','li','compte Live','Aucun Live'));
  var lec=(depuis?'Depuis le début, ':'')+(vC+cC?'<b>'+st2Pct(vC/(vC+cC)*100)+'</b> de tes challenges terminés sont validés ('+vC+' sur '+(vC+cC)+').':'aucun challenge terminé'+(depuis?'':' '+sur)+(oC?' ; '+a2Plur(oC,'challenge')+' en cours':'')+'.');
  var pF=cnt(fi.concat(li),'paye'), crF=cnt(fi.concat(li),'cram');
  if(pF+crF)lec+=' '+pF+' financé'+(pF>1?'s':'')+' sur '+(pF+crF)+' terminé'+(pF+crF>1?'s':'')+' '+(pF>1?'ont':'a')+' payé.';
  if(!depuis){var ec=st2PayEcart(D,fi.concat(li));if(ec)per+='<p class="st2-iss-per">'+ec+'</p>'}
  // (finition) ce qui explique les anneaux — comment un compte se termine — dans la bulle du titre (son ⓘ)
  return st2BlocHTML({id:'st2-b-issues',ico:'compte',titre:'Ce que deviennent tes comptes',ech:pil,lecSr:st2Cap(lec),
    lecX:'Un challenge est terminé quand il est validé ou cramé ; un financé, dès son premier payout, ou s’il crame sans en verser. Les comptes en cours restent hors du taux.',
    corps:'<div class="st2-rings">'+ann.join('')+'</div>'+per,cls:'large'});
}
/* (finition, 1er novembre 2026) Les payouts des anneaux (inscrits sur tes comptes) face à ceux d'Argent réel (reçus dans ta
   comptabilité), sur la même période : quand les deux nombres diffèrent, une ligne dit pourquoi — des payouts du swing (ils se
   lisent dans « Mes positions »), qui attendent d'arriver, qui manquent à ta comptabilité, ou des lignes qui ne nomment aucun
   de ces comptes. Rend la phrase, ou ''. */
function st2PayEcart(D,l){
  var A=st2Arg(D);if(!A||A.vide)return '';
  var B=D.B, auj=D.auj, data=D.data, Ac=data.accounts||{}, pay=(data.accounting&&data.accounting.payouts)||[];
  var dans=function(i){i=String(i||'').slice(0,10);return !!i&&i<=auj&&(!B.de||(i>=B.de&&i<=B.a))};
  var f0=typeof staFiltreMode==='function'?staFiltreMode(data,'scalping'):null;
  var nC=0, vus=0, sw=0, att=0, manque=0, lus=[];
  l.forEach(function(o){
    var a=Ac[o.cle];if(!a||!o.nPayP)return;
    var cles=[String(o.cle).toLowerCase(),String(o.nom||'').toLowerCase()];
    var nomme=function(r){if(r.cle&&String(r.cle).toLowerCase()===cles[0])return true;var ns=Array.isArray(r.comptes)&&r.comptes.length?r.comptes:[r.account];
      return ns.some(function(n){return cles.indexOf(String(n==null?'':n).trim().toLowerCase())>=0})};
    var lig=pay.filter(function(r){return r&&Number(r.amount)>0&&dans(r.date)&&nomme(r)});
    nC+=o.nPayP;manque+=Math.max(0,o.nPayP-lig.length);
    lig.forEach(function(r){if(lus.indexOf(r)>=0)return;lus.push(r);if(f0&&!f0(r))sw++;else if(r.attente)att++;else vus++});
  });
  var nA=A.nP||0;if(nC===nA)return '';
  var autres=Math.max(0,nA-vus), P=[];
  if(sw)P.push(sw>1?sw+' sont des payouts du swing, dans « Mes positions »':'1 est un payout du swing, dans « Mes positions »');
  if(att)P.push(att+' '+(att>1?'attendent':'attend')+' encore d’arriver');
  if(manque)P.push(manque+' '+(manque>1?'manquent':'manque')+' à ta comptabilité');
  if(autres)P.push(autres+' de ta comptabilité '+(autres>1?'ne nomment':'ne nomme')+' aucun de ces comptes');
  if(!P.length)return '';
  return st2Plur(nC,'payout')+' sur ces comptes, '+nA+' dans ton argent réel : '+P.join(' ; ')+'.'+(manque?' <button type="button" class="a2-lien st2-lien" onclick="switchView(\'compta-global\')">Ouvrir la comptabilité</button>':'');
}
/* 12.2 La règle de constance des comptes en cours (selon la firme) */
/* (refonte, étape 3) En vue seulement quand un compte en cours est au-dessus de sa règle ou à moins de 5 points ; sinon un rang
   replié (« Aucun compte en cours au-dessus de sa règle. ») ; sans aucun gain à juger, rien à dessiner : la ligne grise. */
function st2ConstAlerte(L){return L.some(function(o){return o.dessus||(o.regle&&o.regle.v&&o.regle.v-o.part<5)})}
function st2ConstBloc(D,V){
  var A=D.data.accounts||{}, L=st2Constance(D), actifs=((D.F&&D.F.comptes)||[]).filter(function(o){var a=A[o.cle];return a&&(a.state||'active')==='active'}).length, lim=6;
  var titre='La règle de constance';
  if(!L.length)return st2Vide(V,'la règle de constance',actifs?'aucun gain à juger':'aucun compte en cours');
  var dessus=L.filter(function(o){return o.dessus}), connus=L.filter(function(o){return o.regle&&o.regle.v}), alerte=st2ConstAlerte(L), lec, lecX='';
  // (refonte, étape 3 : les mots du cahier — « Ton meilleur jour pèse 34 % de ton gain (règle Apex : 30 %) », le compte le plus près de
  // sa règle, ou le plus au-dessus)
  // (finition, 1er novembre 2026) le compte est nommé, et sans règle connue, le repère de 50 % est dit ; plus de « au plus »
  if(alerte){var pr=L.filter(function(o){return o.seuil!=null}).sort(function(a,b){return (b.part-b.seuil)-(a.part-a.seuil)})[0]||dessus[0], n=dessus.filter(function(o){return o!==pr}).length;
    lec='Sur <b data-casse="non">'+a2E(pr.nom)+'</b>, ton meilleur jour pèse <b>'+st2Pct(pr.part)+'</b> de ton gain'
      +(pr.regle&&pr.regle.v?' (règle '+a2E(pr.regle.firme)+' : '+st2Pct(pr.regle.v)+')':pr.dessus?' : au-delà de 50\u00a0%, la plupart des firmes bloquent le payout':'')+'.'
      +(n?' '+(n>1?n+' autres comptes en cours sont':'Un autre compte en cours est')+' au-dessus de sa règle.':'')}
  else if(connus.length)lec='Aucun compte en cours au-dessus de sa règle.';
  else{var top=L.reduce(function(m,o){return !m||o.part>m.part?o:m},null);
    lec='Sur <b data-casse="non">'+a2E(top.nom)+'</b>, ton meilleur jour pèse <b>'+st2Pct(top.part)+'</b> de ton gain : '+(top.part<30?'sous 30\u00a0%, la plupart des règles passent.':'selon la firme, la règle est souvent de 30, 40 ou 50\u00a0%.');
    lecX='La règle dépend de la firme : souvent 30, 40 ou 50\u00a0%.'}
  var ligne=function(o){
    var r=o.regle, v=r&&r.v, part=o.part, f=Math.min(100,part);
    var marks=v?'<i class="st2-cs-r" style="left:'+Math.min(100,v).toFixed(1)+'%"></i>':r&&r.aucune?'':[30,40,50].map(function(x){return '<i class="st2-cs-u" style="left:'+x+'%"></i>'}).join('');
    var txt;
    if(v&&o.dessus)txt='Règle '+a2E(r.firme)+' : '+st2Pct(v)+'. Il te faudrait '+st2M(o.besoin)+' de gain au total (encore '+st2M(o.besoin-o.tot)+') sans jour plus gros que '+st2M(o.best)+'.';
    else if(v)txt='Règle '+a2E(r.firme)+' : '+st2Pct(v)+' — '+Math.round(v-part)+' point'+(Math.round(v-part)>1?'s':'')+' de marge.';
    else if(r&&r.aucune)txt='Pas de règle de constance chez '+a2E(r.firme)+(r.formule?' pour la formule '+a2E(r.formule):'')+'.';
    else txt=part<30?'Sous 30\u00a0% : la plupart des règles passent.':part<=50?'Entre 30 et 50\u00a0% : selon la firme.':'Au-delà de 50\u00a0% : la plupart des règles bloquent.';
    var tip='<div class="a2-tt-h">'+a2Logo(o.firme)+'<b>'+a2E(o.nom)+'</b></div><div>Meilleur jour '+st2M(o.best,true)+' le '+st2Jour(o.bestIso)+', sur un gain de '+st2M(o.tot,true)+' ('+a2Plur(o.n,'séance')+(o.depuis?' depuis le payout du '+st2JourCourt(o.depuis):'')+').</div>'
      +(r&&r.txt?'<em>Comparateur : '+a2E(r.txt)+(r.formule?' · '+a2E(r.formule):'')+'</em>':'<em>Règle non reliée au comparateur : selon la firme.</em>');
    return '<div class="st2-cs'+(o.dessus?' dessus':'')+'"'+st2Tip(tip)+' tabindex="0">'+(o.firme?(fLogo(o.firme,'st2-lg')||'<span class="jd-flogo st2-lg vide"></span>'):'<span class="jd-flogo st2-lg vide"></span>')
      +'<span class="st2-cs-n"><b>'+a2E(o.nom)+'</b><em>'+(D.monde==='demo'?'Démo':{challenge:'Challenge',funded:'Financé',live:'Live'}[o.ph]||'')+' · '+a2Plur(o.n,'séance')+'</em></span>'
      +'<span class="st2-cs-g"><span class="st2-cs-p"><i class="'+(o.dessus?'p':v?'g':part>50?'p':part>30?'o':'g')+'" style="width:'+f.toFixed(1)+'%"></i>'+marks+'</span><em>'+txt+'</em></span>'
      +'<b class="st2-cs-v">'+st2Pct(part)+'</b></div>';
  };
  var corps='<div class="st2-css">'+L.slice(0,lim).map(ligne).join('')+'</div>'+(L.length>lim?'<p class="st2-mini-p">Et '+a2Plur(L.length-lim,'autre compte','autres comptes')+' en cours.</p>':'');
  var det='<em class="st2-note">La part de ton meilleur jour dans le gain du compte : depuis son ouverture pour un challenge, depuis le dernier payout pour un financé. La règle vient du comparateur quand le compte y est relié (sa formule et sa taille) ; sinon, elle dépend de la firme. Une lecture, pas une prédiction.</em>';
  return st2BlocHTML({id:'st2-b-const',ico:'part',titre:titre+' <small>comptes en cours</small>',lec:lec,lecX:lecX,corps:corps,det:det,cls:alerte?'large':'',replie:!alerte});
}
/* 12.3 Combien de temps tient un compte */
function st2VieBloc(D,V){
  // (en démo : des comptes démo, ni challenge ni financé)
  var dm=D.monde==='demo', B=D.B, S=D.S, ph=dm?[['challenge','Compte démo']]:[['challenge','Challenge'],['funded','Financé']];
  var lire=function(S0){var cr=(S0&&S0.cramage)||{};return ph.map(function(x){var st=cr[x[0]]&&cr[x[0]].seances;return {ph:x[0],lib:x[1],st:st}})};
  var dv=lire(S), sur=B.sur, dX='';
  // (finition, 1er novembre 2026) sans compte tombé sur la période, la lecture porte sur toute l'histoire, comme les anneaux
  // (avant : « aucun compte tombé » sous des anneaux qui en montraient 26) ; sa réponse le dit (« Depuis le début, … »), son ⓘ
  // dit pourquoi
  if(!dv.some(function(x){return x.st})&&B.de&&D.Sall){var dv0=lire(D.Sall);
    if(dv0.some(function(x){return x.st})){dv=dv0;S=D.Sall;sur='depuis le début';
      dX=st2Cap(B.sur)+', pas un compte n’est tombé : la lecture porte sur tous tes comptes, depuis le début, comme les anneaux de « Ce que deviennent tes comptes ».'}}
  if(!dv.some(function(x){return x.st}))return st2Vide(V,'combien de temps tient un compte',(dm?'aucun compte démo tombé':'aucun compte tombé')+(B.de?' depuis le début':''));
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
    return '<div class="st2-vie-c"'+st2Tip('<div class="a2-tt-h"><b>'+x.lib+' : durée de vie</b></div><div>Médiane '+st2Nb(s.med,s.med%1?1:0)+' · moyenne '+st2Nb(s.moy,1)+' séances, de '+s.min+' à '+s.max+'.</div><em>'+a2Plur(s.n,'compte tombé','comptes tombés')+' '+sur+' · l’encoche marque la médiane</em>')+' tabindex="0"><h4>'+st2PqLab(x.lib)+'</h4>'
      +'<p class="st2-mp-c">Un sur deux en <b>'+st2Nb(s.med,s.med%1?1:0)+' séance'+(s.med>1?'s':'')+'</b> ou moins'+(s.min!==s.max?' (de '+s.min+' à '+s.max+')':'')+' · '+a2Plur(s.n,'compte tombé','comptes tombés')+'</p>'
      // la plage des comptes tombés en capsule rouge pleine sur sa piste, la médiane en encoche (la moyenne : dans la bulle)
      +'<span class="st2-plage" aria-hidden="true"><i class="r" style="left:'+pl0.toFixed(1)+'%;width:'+plW.toFixed(1)+'%"></i><i class="md" style="left:'+X(s.med)+'%"></i></span>'
      +'<span class="st2-plage-ax"><span>0</span><span>'+Math.round(mx)+' séances</span></span>'+pos+'</div>';
  }).join('');
  var c0=dv.filter(function(x){return x.st})[0].st;
  return st2BlocHTML({id:'st2-b-vie',ico:'cal',titre:'Combien de temps tient un compte',replie:true,lecX:dX,
    lec:(dX?'Depuis le début, un ':'Un ')+dv.filter(function(x){return x.st})[0].lib.toLowerCase()+' sur deux tombe en <b>'+st2Nb(c0.med,c0.med%1?1:0)+' séance'+(c0.med>1?'s':'')+'</b> ou moins.',
    corps:'<div class="st2-vie">'+h+'</div>'+dv.filter(function(x){return !x.st}).map(function(x){return '<p class="st2-vie-0">'+st2Ico('compte')+'Aucun '+x.lib.toLowerCase()+' tombé '+sur+'.</p>'}).join('')});
}
/* 12.4 Par prop firm (refonte, étape 2 : le seul bloc « Par prop firm » de la page — celui d'Argent réel s'y fond) : une
   ligne par firme — son logo, ses comptes et ce qu'ils sont devenus — et deux colonnes : le P&L de trading (les mêmes séances
   que le pupitre) et l'argent réel (reçu − dépensé, les chiffres de la comptabilité : st2Arg, ceux de « Ton argent réel »), avec
   « $7.19 reçus pour $1 dépensé ». Une firme qui n'a que de l'argent sur la période a sa ligne aussi. Six firmes, puis « Les N
   autres prop firms ». */
function st2FirmesBloc(D){
  if(D.monde==='demo')return st2FirmesDemoBloc(D);
  var F=D.F||{comptes:[],firmes:[]}, A=st2Arg(D), mob=st2Mobile(), B=D.B;
  var L=F.firmes.map(function(f){return {cle:f.cle,nom:f.nom,f:f,a:null}}), ix={};
  L.forEach(function(x){ix[x.cle]=x});
  ((A&&!A.vide&&A.firmes)||[]).forEach(function(r){
    var nm=String(r.nom||'').trim(), k=!nm||nm==='—'||/^sans prop firm$/i.test(nm)?'—':firmGroupOf(nm), x=ix[k];
    if(!x){x=ix[k]={cle:k,nom:k==='—'?'':nm,f:null,a:null};L.push(x)}
    if(!x.a)x.a={pay:0,dep:0,nP:0,nD:0};
    x.a.pay+=Number(r.pay)||0;x.a.dep+=Number(r.dep)||0;x.a.nP+=r.nP||0;x.a.nD+=r.nD||0;
  });
  L.forEach(function(x){if(x.a)x.a.net=x.a.pay-x.a.dep});
  if(!L.length)return '';
  var lim=ST2.firmes?L.length:6;
  var ligne=function(x){
    var f=x.f, a=x.a, nom=x.cle==='—'?'Sans prop firm':a2Firme(x.nom);
    var det=f?[a2Plur(f.n,'compte'),f.val?a2Plur(f.val,'validé','validés'):'',f.paye?a2Plur(f.paye,'payé','payés'):'',f.cram?a2Plur(f.cram,'cramé','cramés'):'',f.cours?f.cours+' en cours':''].filter(Boolean).join(' · ')
      :'aucun compte tradé';
    var pour=a&&a.dep>0&&a.pay>0?st2M(a.pay/a.dep)+' reçus pour $1 dépensé':a&&a.dep>0?'aucun payout':a&&a.pay>0?'aucune dépense':'';
    // (refonte, étape 5) sa bulle ne redit pas ce que la ligne montre (ses comptes) : la place d'une définition (280 caractères)
    var tip='<div class="a2-tt-h">'+(x.cle==='—'?'':a2Logo(x.nom))+'<b>'+nom+'</b></div>'
      +(f?'<div>P&amp;L de trading : '+st2M(f.net,true)+' sur '+a2Plur(f.nS,'séance')+(f.reu!=null?' · '+st2Pct(f.reu)+' des challenges terminés validés ('+f.val+' / '+(f.val+f.cramC)+')':'')+'</div>':'')
      +'<em>'+(a?'Argent réel : '+st2M(a.pay)+' reçus, '+st2M(a.dep)+' dépensés':'Aucune dépense ni payout '+B.sur)+'</em>';
    return '<div class="st2-pf2-r"'+st2Tip(tip)+' tabindex="0">'+(x.cle==='—'?'<span class="jd-flogo st2-lg vide"></span>':(fLogo(x.nom,'st2-lg')||'<span class="jd-flogo st2-lg vide"></span>'))
      +'<span class="st2-pf2-n"><b>'+st2PqLab(nom)+'</b><em>'+det+'</em></span>'
      +'<span class="st2-pf2-t"><b class="'+(f&&f.nS?st2Sgn(f.net):'')+'">'+(f&&f.nS?(mob?st2Ks(f.net):st2M(f.net,true)):'—')+'</b><em class="st2-pf2-c">P&amp;L de trading</em></span>'
      +'<span class="st2-pf2-a"><b class="'+(a?st2Sgn(a.net):'')+'">'+(a?(mob?st2Ks(a.net):st2M(a.net,true)):'—')+'</b><em>'+(a?'<span class="st2-pf2-c">argent réel · </span>'+pour:'<span class="st2-pf2-c">argent réel · </span>aucune dépense ni payout')+'</em></span></div>';
  };
  var best=null;L.forEach(function(x){if(x.a&&(!best||x.a.net>best.a.net))best=x});
  var bt=null;L.forEach(function(x){if(x.f&&x.f.nS&&(!bt||x.f.net>bt.f.net))bt=x});
  var nf=function(x){return x.cle==='—'?'sans prop firm':a2Firme(x.nom)};
  var lec=best&&best.a.net>0.005?'Ta meilleure firme en argent réel : <b>'+nf(best)+'</b> (<b class="st2-up">'+st2M(best.a.net,true)+'</b>).'
    :best?'Aucune firme ne t’a encore rendu plus qu’elle ne t’a coûté '+B.sur+'.'
    :bt&&bt.f.net>0.005?'Ta meilleure firme en P&amp;L de trading : <b>'+nf(bt)+'</b> (<b class="st2-up">'+st2M(bt.f.net,true)+'</b>).':'';
  var n=L.length-6;
  return st2BlocHTML({id:'st2-b-firmes',ico:'pile',titre:'Par prop firm',lec:lec,lecSr:lec?'':'Tes comptes, prop firm par prop firm.',cls:'large',
    lecX:['Deux colonnes : le P&amp;L de trading de tes séances (il reste sur tes comptes) et l’argent réel, ce qui est vraiment entré dans ta poche et ce qui en est sorti, d’après ta comptabilité.'],
    corps:'<div class="st2-pf2s"><div class="st2-pf2-h" aria-hidden="true"><span>Prop firm</span><span>P&amp;L de trading</span><span>Argent réel</span></div>'
      // une liste groupée d'Apple : un seul bloc arrondi, des lignes séparées par un filet
      +'<div class="st2-pf2-l">'+L.slice(0,lim).map(ligne).join('')+'</div>'
      +(n>0?'<button type="button" class="a2-lien st2-lien st2-pf-plus" aria-expanded="'+(ST2.firmes?'true':'false')+'" onclick="st2FirmesPlus()">'+(ST2.firmes?'Replier':n===1?'L’autre prop firm':'Les '+n+' autres prop firms')+'</button>':'')+'</div>'});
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
      +'<span class="st2-pf-n"><b>'+st2PqLab(nom)+'</b><em>'+a2Plur(f.n,'compte')+(f.reu!=null?' · '+st2Pct(f.reu)+' validés':'')+'</em></span>'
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
function st2TaillesBloc(D,V){
  // (en démo : des comptes démo, sans financé)
  var C=D.F.comptes, TA={}, dm=D.monde==='demo', dX='', uV=dm?['compte démo validé','comptes démo validés']:['challenge validé','challenges validés'], uC=dm?['compte démo cramé','comptes démo cramés']:['challenge cramé','challenges cramés'], uT=dm?' des comptes démo terminés validés':' des challenges terminés validés';
  C.forEach(function(o){if(!o.taille)return;var t=TA[o.taille]=TA[o.taille]||{taille:o.taille,n:0,val:0,cramC:0,cramF:0,paye:0,cours:0,nS:0,net:0};
    t.n++;t.nS+=o.nS;t.net+=o.net;if(o.val)t.val++;if(o.paye)t.paye++;if(o.cours)t.cours++;if(o.cram){if(o.ph==='challenge')t.cramC++;else t.cramF++}});
  var T=Object.keys(TA).map(function(k){return TA[k]}).sort(function(a,b){return a.taille-b.taille});
  var lb=function(t){return t.taille>=1000?Math.round(t.taille/1000)+'K':String(t.taille)}, best=null;
  // (finition, 1er novembre 2026) une seule taille sur la période : toute l'histoire ; la réponse le dit (« Depuis le début, … »),
  // son ⓘ dit pourquoi
  if(T.length<2&&D.B.de&&D.Fall&&D.Fall!==D.F){var TA0={};
    D.Fall.comptes.forEach(function(o){if(!o.taille)return;var t=TA0[o.taille]=TA0[o.taille]||{taille:o.taille,n:0,val:0,cramC:0,cramF:0,paye:0,cours:0,nS:0,net:0};
      t.n++;t.nS+=o.nS;t.net+=o.net;if(o.val)t.val++;if(o.paye)t.paye++;if(o.cours)t.cours++;if(o.cram){if(o.ph==='challenge')t.cramC++;else t.cramF++}});
    var T0=Object.keys(TA0).map(function(k){return TA0[k]}).sort(function(a,b){return a.taille-b.taille});
    if(T0.length>=2){dX=(T.length?'Une seule taille de compte ':'Aucune taille de compte ')+D.B.sur+' : la lecture porte sur tous tes comptes, depuis le début.';T=T0}}
  // (refonte, étape 3 : sans taille, ou une seule, rien à comparer — la ligne grise de Tes comptes la nomme)
  if(!T.length)return st2Vide(V,'tes comptes par taille','aucune taille renseignée');
  if(T.length<2)return st2Vide(V,'tes comptes par taille','une seule taille'+(D.B.de?' depuis le début':''));
  T.forEach(function(t){if(t.val+t.cramC>=2&&(!best||t.val/(t.val+t.cramC)>best.val/(best.val+best.cramC)))best=t});
  // (une taille de compte, pas une taille de position : « ta meilleure taille » ne s'écrit plus nulle part ; sans taille plus
  // validée que les autres, la réponse — en vue : un rang replié — décrit le P&L de la plus haute et de la plus basse)
  var tr=T.filter(function(t){return t.nS>0}).sort(function(a,b){return b.net-a.net}), mt=function(t){return '<b class="'+st2Sgn(t.net)+'">'+st2M(t.net,true)+'</b>'};
  var lec=best?'Le plus validé : tes comptes de <b>'+lb(best)+'</b> ('+st2Pct(best.val/(best.val+best.cramC)*100)+uT+').'
    :tr.length>=2?'Tes comptes de <b>'+lb(tr[0])+'</b> : '+mt(tr[0])+' ; ceux de <b>'+lb(tr[tr.length-1])+'</b> : '+mt(tr[tr.length-1])+'.'
    :'Tes comptes ont '+T.length+' tailles : '+T.map(lb).join(', ')+'.';
  if(dX)lec='Depuis le début, '+lec.charAt(0).toLowerCase()+lec.slice(1);
  return st2BlocHTML({id:'st2-b-tailles',ico:'taille',titre:'Par taille de compte',lecX:dX,lec:lec,replie:true,corps:'<div class="st2-ta-l">'+T.map(function(t){
    var taux=t.val+t.cramC?t.val/(t.val+t.cramC)*100:null;
    var bits=[t.val?t.val+' ✓':'',t.cramC?t.cramC+' ✕':'',t.paye?t.paye+' payé'+(t.paye>1?'s':''):'',t.cours?t.cours+' en cours':''].filter(Boolean).join(' · ');
    var tip='<div class="a2-tt-h"><b>Comptes de '+lb(t)+'</b></div><div>'+a2Plur(t.n,'compte')+' · '+[t.val?a2Plur(t.val,uV[0],uV[1]):'',t.cramC?a2Plur(t.cramC,uC[0],uC[1]):'',
      t.paye?a2Plur(t.paye,'financé payé','financés payés'):'',t.cramF?a2Plur(t.cramF,'financé cramé','financés cramés')+' sans payout':'',t.cours?t.cours+' en cours':''].filter(Boolean).join(' · ')+'</div>'
      +(taux!=null?'<div>'+st2Pct(taux)+uT+'.</div>':'')+'<em>'+a2Plur(t.nS,'séance')+' · trading '+st2M(t.net,true)+'</em>';
    return '<span class="st2-ta"'+st2Tip(tip)+' tabindex="0" data-casse="non"><b>'+st2PqLab(lb(t))+'</b>'+(taux!=null?'<i>'+st2Pct(taux)+'</i>':'')+(bits?'<span>'+bits+'</span>':'')+'<em class="'+st2Sgn(t.net)+'">'+st2M(t.net,true)+'</em></span>';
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
    // (finition, 1er novembre 2026) le mot géant à la place de celui du pupitre (.bas), plus derrière le dessin
    +'<div class="st2-s-c"><span class="st2-s-mot bas" aria-hidden="true" style="--n:5">'+(dm?'Démo':'Stats')+'</span><div class="st2-s-g st2-vi-d">'
      +'<div class="st2-s-lab'+(seg?' st2-vi-m':'')+'"><h1 class="st2-t">Statistiques</h1>'+(typeof stmVueSegHTML==='function'?stmVueSegHTML():'')+seg+'</div>'
      +'<h2 id="st2-vierge-t">'+(dm?'Tes statistiques démo naîtront de tes séances démo':'Tes statistiques naîtront de tes séances')+'</h2>'
      +'<p>'+(dm?'Saisis une séance ou importe un CSV Tradovate sur la fiche d’un compte démo : ton résultat, ton edge, tes horaires et tes erreurs à l’entraînement se liront ici, sans jamais se mêler à tes comptes réels.'
        :'Ajoute une séance ou importe un CSV Tradovate sur la fiche d’un compte : ton résultat, ton edge, tes horaires et tes erreurs se liront ici, rubrique par rubrique.')+'</p>'
      +'<ol class="st2-vi-e">'+et.map(function(e,i){return '<li style="--q:'+i+'"><span class="st2-tv-i">'+st2Ico(e[0])+'</span><div><b>'+(i+1)+'. '+e[1]+'</b><span>'+e[2]+'</span></div></li>'}).join('')+'</ol>'
      +'<div class="st2-vi-b"><button type="button" class="a2-btn st2-or" onclick="openPhase(\''+(dm?'demo':'challenge')+'\');setTimeout(addAccount,60)">'+a2Ico('plus')+(dm?'Ajouter un compte démo':'Ajouter un compte')+'</button>'
      +'<button type="button" class="a2-btn" onclick="switchView(\'risk\')">'+st2Ico('bouclier')+'Ouvrir la Discipline</button></div></div>'
    +'<div class="st2-s-d st2-vi-f">'+fant+'<p class="st2-vi-l">Ici, ta courbe et le code-barres de tes jours.</p></div></div></section>';
}

/* ─── Les aides des blocs ─── */
/* La largeur de l'hôte (pour régler ce qui dépend de la place : jalons, montants des cases). */
function st2Larg(){if(window._st2Larg)return window._st2Larg;var h=document.getElementById('st2');return (h&&h.clientWidth)||Math.min(1200,innerWidth)}
/* Un montant court, signé (cases étroites, mobile). */
function st2Ks(v){v=Number(v)||0;var a=Math.abs(v);return (v<0?'−':v>0?'+':'')+(a>0&&a<10?a2M(st2R(a)):a2K(v))}
/* (finition, 1er novembre 2026) au téléphone aussi, la précision des phrases : les centimes sous $100, le dollar sous $1 000 ; le
   « k » seulement au-delà (« −$13 par trade » côtoyait « $13.08 de plus ») */
function st2Mt(v){return st2Mobile()&&Math.abs(Number(v)||0)>=999.5?st2Ks(v):st2M(v,true)}
function st2LotTip(titre,o,u){
  u=u||'trade';
  return '<div class="a2-tt-h"><b>'+titre+'</b></div><div>'+a2Plur(o.n,u)+' · '+st2Pct(o.taux)+' '+(u==='trade'?'gagnants':'vert'+(u==='séance'||u==='journée'?'es':'s'))+'</div>'
    +'<div>P&amp;L <b class="'+st2Sgn(o.net)+'">'+st2M(o.net,true)+'</b> · '+st2M(o.esper||0,true)+' par '+u+' en moyenne</div>';
}
/* Les lignes divergentes : deux pistes pleines qui se touchent au zéro (un espace de 3 px), la perte remplit celle
   de gauche en rouge, le gain celle de droite en vert ; un zéro est un petit trait orange. Une ligne sous son seuil
   d'échantillon (peu) reste grise : elle se lit, elle ne conclut pas. */
function st2DvHTML(L){
  var mx=Math.max.apply(null,L.map(function(x){return Math.abs(x.v||0)}).concat([1e-9]));
  return '<div class="st2-dvs">'+L.map(function(x,i){
    var v=x.v||0, w=(Math.abs(v)/mx*100).toFixed(2), d=';--d:'+(i*50)+'ms', c=x.peu?'n':v>0?'g':'p';
    // La forme simplifiée : le libellé, la barre et la valeur en vue ; l'échantillon (« 6 séances · 17 % vertes »), que
    // la bulle de la ligne dit déjà, est lu par un lecteur d'écran — « trop peu » reste en vue, avec son nombre de cas quand
    // la ligne le donne (x.nb : « trop peu (4) », refonte, étape 4 ; le Swing ne le donne pas).
    var tp='trop peu'+(x.nb!=null?' ('+x.nb+')':'');
    var em=x.em?(x.tip?'<em class="st2-sr">'+x.em+'</em>'+(x.peu?'<em>'+tp+'</em>':''):'<em>'+x.em+(x.peu?' · '+tp:'')+'</em>'):(x.peu?'<em>'+tp+'</em>':'');
    return '<div class="st2-dv'+(x.peu?' peu':'')+'"'+(x.tip?st2Tip(x.tip+(x.peu?'<em>Trop peu de cas pour conclure : à confirmer.</em>':''))+' tabindex="0"':'')+'><span class="st2-dv-l"><span>'+x.lib+'</span>'+em+'</span>'
      +'<span class="st2-dv-p" aria-hidden="true"><span class="cg">'+(v<0?'<i class="'+c+'" style="width:'+w+'%'+d+'"></i>':'')+'</span>'
      +'<span class="cd">'+(v>0?'<i class="'+c+'" style="width:'+w+'%'+d+'"></i>':v===0?'<i class="z"></i>':'')+'</span></span>'
      +'<b class="'+(x.peu?'':st2Sgn(v))+'">'+(x.val!=null?x.val:st2Mt(v))+(x.u?'<small>'+x.u+'</small>':'')+'</b></div>';
  }).join('')+'</div>';
}
/* Un montant ne se coupe jamais après son signe (ni après la flèche d'un écart : « ▲ +$12 » reste d'un bloc, sa
   couleur avec lui). */
function st2Nw(h){return String(h).replace(/((?:[▲▼] ?)?[−+]?\$[\d,.]+k?)/g,'<span class="st2-nw">$1</span>')}
