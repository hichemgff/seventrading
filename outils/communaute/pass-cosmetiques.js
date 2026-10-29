/* ══════════════════════════════════════════════════════════════════════
   LE PASS : LES OBJETS ET LA CARTE DE TRADER (outils/communaute/pass-cosmetiques.js)
   Ce qu'on gagne sur la piste, dans les lots et à la Bourse, et qu'on porte dans la Communauté — un univers de trading
   depuis le 29 octobre 2026 (demande de l'utilisateur : « adapter ça au trading… orienté trading et finance ») :
   · les cadres, autour de la photo, partout où elle paraît (le Fil, les commentaires, le profil, le Classement, Explorer) ;
   · les bannières, le fond de la carte de trader et de l'en-tête du profil (le carnet d'ordres, le ruban de cotes, les
     bougies japonaises, la volatilité, le palais Brongniart, le Taureau…) ;
   · les titres, sous le pseudo (le profil, le Classement, la carte) ; les citations, sur le profil et la carte ;
   · les habillages de certificat : la matière des certificats de payout et de challenge validé que le trader dessine
     (le labyrinthe, la lentille et la lueur ; le montant reste vert, le record reste en or).
   Six notations (PS_RARE : BB, BBB, A, AA, AAA, le cygne noir) ; excl = seulement sur la piste de la saison ; depart = donnés
   au départ. Les identifiants d'autrefois restent (ils sont dans les inventaires) : seuls les noms changent. Le sceau du
   niveau (une capsule grise, le point à la couleur de la ligue, le niveau) suit le pseudo dans le Fil et le Classement.
   ══════════════════════════════════════════════════════════════════════ */
var PS_OBJ={
  // Les cadres
  'c-verre':{t:'cadre',nom:'Verre',r:'commun',depart:1},
  'c-ardoise':{t:'cadre',nom:'Graphite',r:'commun',excl:'A10'},
  'c-nuit':{t:'cadre',nom:'Session de nuit',r:'commun'},
  'c-acier':{t:'cadre',nom:'Acier',r:'peucommun',excl:'A40'},
  'c-marbre':{t:'cadre',nom:'Marbre de la Bourse',r:'peucommun'},
  'c-bronze':{t:'cadre',nom:'Taureau de bronze',r:'peucommun'},
  'c-egee':{t:'cadre',nom:'Bleu liquidité',r:'rare',excl:'A80'},
  'c-meandre':{t:'cadre',nom:'Ruban de cotes',r:'rare'},
  'c-fil':{t:'cadre',nom:'Ligne de tendance',r:'rare',excl:'B10'},
  'c-aurore':{t:'cadre',nom:'Pré-ouverture',r:'epique'},
  'c-pourpre':{t:'cadre',nom:'Volatilité',r:'epique'},
  'c-obsidienne':{t:'cadre',nom:'Dark pool',r:'epique'},
  'c-labyrinthe':{t:'cadre',nom:'Carnet d’ordres',r:'legendaire',excl:'A50'},
  'c-or':{t:'cadre',nom:'Lingot',r:'legendaire'},
  'c-minotaure':{t:'cadre',nom:'Bull market',r:'mythique',excl:'A100'},
  'c-olympe':{t:'cadre',nom:'All-time high',r:'mythique'},
  // Les bannières
  'b-nuit':{t:'banniere',nom:'Session de nuit',r:'commun',depart:1},
  'b-ardoise':{t:'banniere',nom:'Graphite',r:'commun'},
  'b-sable':{t:'banniere',nom:'Or noir',r:'commun'},
  'b-marbre':{t:'banniere',nom:'Palais Brongniart',r:'peucommun',excl:'A70'},
  'b-aube':{t:'banniere',nom:'Ouverture de Londres',r:'peucommun'},
  'b-egee':{t:'banniere',nom:'Liquidité',r:'rare'},
  'b-bougies':{t:'banniere',nom:'Bougies japonaises',r:'rare'},
  'b-labyrinthe':{t:'banniere',nom:'Carnet d’ordres',r:'epique',excl:'A25'},
  'b-meandre':{t:'banniere',nom:'Ruban de cotes',r:'epique',excl:'B30'},
  'b-aurore':{t:'banniere',nom:'Pré-ouverture',r:'epique'},
  'b-pourpre':{t:'banniere',nom:'Volatilité',r:'legendaire'},
  'b-or':{t:'banniere',nom:'Réserve d’or',r:'legendaire',excl:'B70'},
  'b-minotaure':{t:'banniere',nom:'Le Taureau',r:'mythique',excl:'B100'},
  'b-olympe':{t:'banniere',nom:'All-time high',r:'mythique'},
  // Les titres
  't-apprenti':{t:'titre',nom:'Trader en évaluation',r:'commun',depart:1},
  't-hoplite':{t:'titre',nom:'Scalpeur',r:'commun',excl:'A30'},
  't-scalpeur':{t:'titre',nom:'Scalpeur de l’ouverture',r:'peucommun'},
  't-veilleur':{t:'titre',nom:'Veilleur des annonces',r:'peucommun'},
  't-stoique':{t:'titre',nom:'Stoïque',r:'peucommun'},
  't-argonaute':{t:'titre',nom:'Swing trader',r:'rare'},
  't-gardien':{t:'titre',nom:'Gardien du plan',r:'rare'},
  't-stratege':{t:'titre',nom:'Stratège',r:'rare',excl:'A90'},
  't-patient':{t:'titre',nom:'Sniper',r:'rare'},
  't-discipline':{t:'titre',nom:'Main de fer',r:'epique'},
  't-oracle':{t:'titre',nom:'Lecteur de tape',r:'epique'},
  't-thesee':{t:'titre',nom:'Trader financé',r:'legendaire',excl:'B50'},
  't-maitre':{t:'titre',nom:'Maître du risque',r:'legendaire',excl:'A75'},
  't-heros':{t:'titre',nom:'Pilier du desk',r:'legendaire'},
  't-minotaure':{t:'titre',nom:'Market maker',r:'mythique'},
  // Les citations
  'q-plan':{t:'citation',nom:'Le plan d’abord, le trade ensuite.',r:'commun',depart:1},
  'q-trade':{t:'citation',nom:'Un trade à la fois.',r:'commun',excl:'A20'},
  'q-stop':{t:'citation',nom:'Mon stop est ma liberté.',r:'commun'},
  'q-ego':{t:'citation',nom:'Le marché se moque de mon ego.',r:'peucommun',excl:'A60'},
  'q-patience':{t:'citation',nom:'La patience paie mieux que l’impulsion.',r:'peucommun'},
  'q-fil':{t:'citation',nom:'Je tiens mon plan.',r:'rare'},
  'q-calme':{t:'citation',nom:'Le calme est ma meilleure position.',r:'rare'},
  'q-process':{t:'citation',nom:'Je juge mon process, pas mon P&L.',r:'epique'},
  'q-temps':{t:'citation',nom:'Le temps est l’allié du discipliné.',r:'epique'},
  'q-labyrinthe':{t:'citation',nom:'Le marché sera encore là demain.',r:'legendaire',excl:'B90'},
  // Les habillages de certificat
  'k-labyrinthe':{t:'cert',nom:'Labyrinthe vert',r:'commun',depart:1},
  'k-bronze':{t:'cert',nom:'Taureau de bronze',r:'peucommun'},
  'k-marbre':{t:'cert',nom:'Marbre de la Bourse',r:'rare'},
  'k-egee':{t:'cert',nom:'Bleu liquidité',r:'rare'},
  'k-obsidienne':{t:'cert',nom:'Dark pool',r:'epique'},
  'k-pourpre':{t:'cert',nom:'Volatilité',r:'epique',excl:'B40'},
  'k-minotaure':{t:'cert',nom:'Bull market',r:'legendaire'}
};
var PS_TYPE_NOM={cadre:'Cadre',banniere:'Bannière',titre:'Titre',citation:'Citation',cert:'Certificat'};
// D'où vient un objet de la saison (la piste) ; les autres : les lots et la Bourse.
function psObjSource(id){
  var o=psObjet(id);if(!o)return '';
  if(o.depart)return 'Donné au départ';
  if(o.excl){var v=o.excl.charAt(0),n=o.excl.slice(1);return 'Piste de la saison · niveau '+n+(v==='B'?', voie financée':'')}
  if(o.r==='mythique')return 'Bloc institutionnel';
  return 'Lots et Bourse';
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
// Les bannières en image : le fond, la lueur, le motif (le carnet d'ordres, le ruban de cotes, les bougies, la volatilité,
// la courbe d'un plus haut historique, le taureau).
var PS_BAN_CV={
  'b-nuit':{f:['#141833','#07080f'],l:'rgba(110,123,255,.35)'},
  'b-ardoise':{f:['#2C2C2E','#0E0E10'],l:'rgba(255,255,255,.08)'},
  'b-sable':{f:['#3a2c1c','#120d08'],l:'rgba(240,205,150,.32)'},
  'b-marbre':{f:['#4a4844','#1f1e1c'],l:'rgba(255,255,255,.2)',m:'veines'},
  'b-aube':{f:['#1a1430','#a8603f'],l:'rgba(242,184,128,.35)'},
  'b-egee':{f:['#06294f','#021428'],l:'rgba(143,208,255,.35)',m:'vagues'},
  'b-bougies':{f:['#1c1c1f','#0a0a0c'],l:'rgba(255,255,255,.08)',m:'bougies'},
  'b-labyrinthe':{f:['#17120a','#050403'],l:'rgba(231,194,90,.28)',m:'carnet'},
  'b-meandre':{f:['#1d1709','#070604'],l:'rgba(231,194,90,.26)',m:'ruban'},
  'b-aurore':{f:['#2a145a','#d9734a'],l:'rgba(242,192,122,.35)'},
  'b-pourpre':{f:['#3D1060','#12041F'],l:'rgba(226,166,255,.32)',m:'zigzag'},
  'b-or':{f:['#3a2a08','#c9971f'],l:'rgba(255,240,184,.45)'},
  'b-minotaure':{f:['#4a0f33','#120309'],l:'rgba(255,79,176,.4)',m:'taureau'},
  'b-olympe':{f:['#25324a','#0b1120'],l:'rgba(255,255,255,.4)',m:'ath'}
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

/* ═══ CE QUE PORTE UN TRADER ═══ */
function psEqDe(uid){var p=typeof psDe==='function'?psDe(uid):null;return (p&&p.eq)||{}}
function psCadreDe(uid){var c=psEqDe(uid).c;return c&&PS_OBJ[c]&&PS_OBJ[c].t==='cadre'?c:''}
function psRareC(id){var o=psObjet(id);return o&&PS_RARE[o.r]?PS_RARE[o.r].c:'#8E8E93'}
function psRareNom(id){var o=psObjet(id);return o&&PS_RARE[o.r]?PS_RARE[o.r].nom:''}
// Le sceau du niveau : une capsule grise, le point à la couleur de la ligue, le niveau.
function psSceauHTML(n,cls){
  n=n|0;if(!n)return '';
  var L=psLigue(n);
  return '<span class="ps-lv'+(cls?' '+cls:'')+'" role="img" aria-label="Niveau '+n+', ligue '+L.nom+'" data-tip="Niveau '+n+' · ligue '+L.nom+'"><i style="--c:'+L.c+'" aria-hidden="true"></i><b aria-hidden="true">'+n+'</b></span>';
}
function psSceauDe(uid,cls){var p=typeof psDe==='function'?psDe(uid):null;return p&&p.n?psSceauHTML(p.n,cls):''}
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

/* ═══ L'APERÇU D'UN OBJET (le portefeuille, la Bourse, la piste, un lot exécuté) ═══ */
function psAvMoi(cls){
  var moi=typeof sfMoi==='function'?sfMoi():'';
  var P=typeof socProfil==='function'?socProfil():{};
  try{if(typeof sfIndexer==='function'&&!(sf.noms&&sf.noms[moi]))sfIndexer()}catch(e){}
  return psAvBrut(moi,P.pseudo||'Moi',cls||'l');
}
// L'avatar sans le cadre qu'il porte (pour poser celui qu'on montre).
function psAvBrut(uid,nom,t){var f=PS.cmAv0||(typeof cmAv==='function'?cmAv:null);return f?f(uid,nom,t,false):''}
function psApercuHTML(id,taille){
  var o=psObjet(id);if(!o)return '';
  var t=taille||'m', cls='ps-ap ps-ap-'+o.t+' t-'+t;
  if(o.t==='cadre')return '<span class="'+cls+'" aria-hidden="true">'+psCadrerForce(psAvMoi(t==='s'?'m':'l'),id)+'</span>';
  if(o.t==='banniere')return '<span class="'+cls+' ps-ban ps-'+id+'" aria-hidden="true">'+psBanX(id)+'<span class="ps-ap-ban-av">'+psAvMoi('s')+'</span></span>';
  if(o.t==='titre')return '<span class="'+cls+'" aria-hidden="true"><span class="ps-titre" data-r="'+o.r+'"><i style="--c:'+PS_RARE[o.r].c+'"></i>'+esc(o.nom)+'</span></span>';
  if(o.t==='citation')return '<span class="'+cls+'" aria-hidden="true"><q class="ps-cit">'+esc(o.nom)+'</q></span>';
  if(o.t==='cert'){var S=PS_SKIN[id]||{c:'#30D158',l:'48,209,88'};
    return '<span class="'+cls+'" aria-hidden="true" style="--kc:'+S.c+';--kl:'+S.l+'"><span class="ps-ap-k"><svg viewBox="0 0 100 100" class="ps-ap-lab"><use href="#ps-lab"/></svg><span class="ps-ap-k-v"><svg viewBox="0 0 120 120"><use href="#jd-seal"/></svg></span><b>$</b></span></span>'}
  return '';
}
function psCadrerForce(h,id){return h.replace('class="','class="ps-cad ps-'+id+' ')}
// Le taureau en filigrane de la bannière de la ligue Blue chip.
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

/* ═══ LA CARTE DE TRADER : une fiche de cotation ═══
   o : {uid, pseudo, n, l, g, d, h, eq, k:[[libellé, valeur]], moi, cls}. La bannière en fond ; en tête le symbole de
   cotation du trader (« $EYNISS ») et la marque ; la photo dans son cadre et l'emblème du niveau, le pseudo, le titre, la
   ligue ; le cours (ses points de la saison) et sa variation du jour, la courbe de ses 30 derniers jours ; le niveau
   suivant ; quatre chiffres (jamais un montant) ; la citation. */
// Le symbole de cotation d'un trader : son pseudo en capitales, sans accents ni signes, six caractères au plus.
function psTicker(nom){var t=String(nom||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6);return t||'MNT'}
// La variation du jour d'un cours : « +120 · +10,3 % » (les points ne descendent jamais : au pire, inchangé).
function psVarTxt(g,d){
  d=Math.max(0,Number(d)||0);if(!d)return 'Inchangé';
  var av=Math.max(0,(Number(g)||0)-d);
  return '+'+psNb(d)+(av>0?' · +'+(d/av*100).toLocaleString('fr-FR',{maximumFractionDigits:d/av>=.1?0:1})+' %':'');
}
// La courbe des 30 derniers jours (h : les points gagnés chaque jour, du plus ancien à aujourd'hui ; g : le cours du jour),
// en trait plein, sans aire ; le point du jour au bout.
function psSparkSVG(h,g,cls){
  if(!Array.isArray(h)||!h.length)return '';
  var tot=h.reduce(function(a,v){return a+(Number(v)||0)},0), c=Math.max(0,(Number(g)||0)-tot), L=[c];
  h.forEach(function(v){c+=Number(v)||0;L.push(c)});
  var mn=L[0], mx=L[L.length-1], W=120, H=32, n=L.length-1;
  var y=function(v){return mx>mn?H-3-(v-mn)/(mx-mn)*(H-8):H/2};
  var pts=L.map(function(v,i){return (i/n*W).toFixed(1)+','+y(v).toFixed(1)}).join(' ');
  return '<svg class="ps-sp'+(cls?' '+cls:'')+'" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" aria-hidden="true">'
    +'<polyline points="'+pts+'" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>'
    +'<circle cx="'+W+'" cy="'+y(L[n]).toFixed(1)+'" r="3" fill="currentColor"/></svg>';
}
function psCarteHTML(o){
  o=o||{};var eq=o.eq||{}, n=o.n|0, L=n?psLigue(n):null, ban=eq.b&&PS_OBJ[eq.b]?eq.b:'b-nuit', S=psSaison();
  var av=psAvBrut(o.uid,o.pseudo||'?','xl');
  if(eq.c&&PS_OBJ[eq.c])av=psCadrerForce(av,eq.c);
  var N=o.N||(o.g!=null?psNiveau(o.g):null), tq=eq.t&&PS_OBJ[eq.t], qq=eq.q&&PS_OBJ[eq.q], d=Math.max(0,Number(o.d)||0), tk=psTicker(o.pseudo);
  return '<div class="ps-tc ps-ban ps-'+ban+(o.cls?' '+o.cls:'')+'" data-carre data-lx="non" data-casse="non">'
    +psBanX(ban)
    +'<div class="ps-tc-top"><span class="ps-tc-tk" aria-label="'+esc('Symbole de cotation : '+tk)+'">$'+esc(tk)+'</span>'
      +'<span class="ps-tc-m" aria-hidden="true"><svg viewBox="0 0 120 120"><use href="#jd-seal"/></svg>MINOTOR</span></div>'
    +'<div class="ps-tc-h">'
      +'<span class="ps-tc-av">'+av+(n?'<span class="ps-tc-em l-'+L.id+'" aria-hidden="true"><b>'+n+'</b></span>':'')+'</span>'
      +'<span class="ps-tc-id"><b class="ps-tc-ps">'+esc(o.pseudo||'Trader')+'</b>'
        +(tq?'<span class="ps-titre" data-r="'+tq.r+'"><i style="--c:'+PS_RARE[tq.r].c+'"></i>'+esc(tq.nom)+'</span>':'')
        +(n?'<span class="ps-tc-lg"><i style="--c:'+L.c+'"></i>Ligue '+L.nom+' · Niveau '+n+'</span>':'<span class="ps-tc-lg">Pas encore coté cette saison</span>')+'</span>'
    +'</div>'
    +(N?'<div class="ps-tc-xp">'
        +'<span class="ps-tc-px" aria-label="'+esc('Cours de la saison '+S.nom+' : '+psNb(N.g)+' points, '+psVarTxt(N.g,d).replace('+','plus ')+' aujourd’hui')+'"><b>'+psNb(N.g)+'</b><em>pts</em></span>'
        +'<span class="ps-tc-var'+(d>0?' hausse':'')+'" aria-hidden="true">'+(d>0?'▲ ':'')+psVarTxt(N.g,d)+'</span>'
        +(o.h&&o.h.length?'<span class="ps-tc-sp" aria-hidden="true">'+psSparkSVG(o.h,N.g)+'<em>30 jours</em></span>':'')
        +'<span class="ps-tc-xp-p" role="img" aria-label="'+(N.max?'Niveau maximal':'Niveau '+(N.n+1)+' dans '+psNb(N.reste)+' points')+'"><i style="--p:'+N.p.toFixed(3)+'"></i></span>'
        +'<span class="ps-tc-xp-t">'+esc(S.nom)+'</span><span class="ps-tc-xp-s">'+(N.max?'Niveau maximal':'Niveau '+(N.n+1)+' dans '+psNb(N.reste)+' pts')+'</span></div>':'')
    +((o.k||[]).length?'<div class="ps-tc-k">'+o.k.map(function(x){return '<span><b>'+esc(String(x[1]))+'</b><em>'+esc(x[0])+'</em></span>'}).join('')+'</div>':'')
    +(qq?'<q class="ps-cit ps-tc-q">'+esc(qq.nom)+'</q>':'')
  +'</div>';
}
function psNb(n){return Math.round(Number(n)||0).toLocaleString('fr-FR')}
// La carte d'un trader, d'après ce qu'on sait de lui (soi : le calcul d'ici ; les autres : leur profil public).
function psCarteDe(uid,cls){
  var p=typeof psDe==='function'?psDe(uid):null, u=((typeof soc!=='undefined'&&soc.public)||[]).find(function(x){return x&&x.uid===uid})||{};
  var nom=(typeof sf!=='undefined'&&sf.noms&&sf.noms[uid])||u.pseudo||'Trader';
  var st=u.stats||{}, k=[];
  if(p&&p.moi&&typeof psCalc==='function'){
    var C=psCalc(), d=getUserData()||{}, s=typeof socStats==='function'?socStats(d):{};st=s;
    k=[['Payouts certifiés',s.nPay||0],['Challenges validés',s.val||0],['Bilans tenus',C.fils],['Séances vérifiées',C.D.vie.verif]];
    return psCarteHTML({uid:uid,pseudo:nom,n:C.N.n,N:C.N,d:C.jour.g,h:psHist30(C),eq:p.eq,k:k,moi:1,cls:cls});
  }
  var sv=0;Object.keys(st.jours||{}).forEach(function(i){if(Number((st.jours[i]||{}).sv)>0)sv++});
  k=[['Payouts certifiés',Number(st.nPay)||0],['Challenges validés',Number(st.val)||0],['Bilans tenus',p?p.f||0:0],['Séances vérifiées',sv]];
  return psCarteHTML({uid:uid,pseudo:nom,n:p?p.n:0,g:p&&p.n?p.g:null,d:p?p.d:0,h:p&&p.n?p.h:null,eq:p?p.eq:{},k:k,cls:cls});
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
  // le voile du bas, pour lire
  g=x.createLinearGradient(0,H*.42,0,H);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.72)');x.fillStyle=g;x.fillRect(0,0,W,H);
  // la marque
  if(bull)x.drawImage(bull,80,78,68,68);
  x.fillStyle='#FFFFFF';x.font='600 30px -apple-system, Inter, sans-serif';x.textBaseline='alphabetic';x.fillText('MINOTOR',164,118);
  x.fillStyle='rgba(243,220,138,.85)';x.font='600 14px -apple-system, Inter, sans-serif';x.fillText('TRADING',166,142);
  // le symbole de cotation, la saison
  x.textAlign='right';x.fillStyle='#FFFFFF';x.font='800 40px ui-monospace, "SF Mono", Menlo, monospace';x.fillText('$'+psTicker(nom),W-80,120);
  x.fillStyle='rgba(255,255,255,.62)';x.font='600 22px -apple-system, Inter, sans-serif';x.fillText('Saison '+S.n+' · '+S.nom,W-80,154);x.textAlign='left';
  // la photo et son cadre
  var cx=W/2, cy=470, R=170;
  var Cc=PS_CADRE_CV[eq.c];
  if(Cc&&x.createConicGradient){var cg=x.createConicGradient(0,cx,cy);Cc.concat([Cc[0]]).forEach(function(c,i,a){cg.addColorStop(i/(a.length-1),c)});x.fillStyle=cg;x.beginPath();x.arc(cx,cy,R+16,0,Math.PI*2);x.fill()}
  else{x.fillStyle='rgba(255,255,255,.18)';x.beginPath();x.arc(cx,cy,R+6,0,Math.PI*2);x.fill()}
  x.fillStyle='#000';x.beginPath();x.arc(cx,cy,R+5,0,Math.PI*2);x.fill();
  var src=typeof sf!=='undefined'&&sf.av&&sf.av[uid], img=src&&typeof vcImage==='function'?await vcImage(src):null;
  x.save();x.beginPath();x.arc(cx,cy,R,0,Math.PI*2);x.clip();
  if(img)x.drawImage(img,cx-R,cy-R,2*R,2*R);
  else{var h=typeof sfHue==='function'?sfHue(uid):40;var gg=x.createLinearGradient(cx-R,cy-R,cx+R,cy+R);gg.addColorStop(0,'hsl('+h+',70%,55%)');gg.addColorStop(1,'hsl('+(h+40)+',60%,22%)');x.fillStyle=gg;x.fillRect(cx-R,cy-R,2*R,2*R);
    x.fillStyle='#fff';x.font='700 120px -apple-system, Inter, sans-serif';x.textAlign='center';x.fillText((typeof sfIni==='function'?sfIni(nom):nom.slice(0,2)).toUpperCase(),cx,cy+42);x.textAlign='left'}
  x.restore();
  // l'emblème du niveau
  if(L){var ex=cx+R*.78, ey=cy+R*.78;psCvEmbleme(x,ex,ey,54,L,p.n)}
  // le pseudo, le titre, la ligue
  x.textAlign='center';x.fillStyle='#FFFFFF';x.font='800 76px -apple-system, Inter, sans-serif';
  var t=nom;while(x.measureText(t).width>W-160&&t.length>3)t=t.slice(0,-1);x.fillText(t,cx,cy+R+128);
  var tq=eq.t&&PS_OBJ[eq.t];
  if(tq){x.font='600 34px -apple-system, Inter, sans-serif';x.fillStyle='rgba(235,235,245,.78)';x.fillText(tq.nom,cx,cy+R+180)}
  if(L){x.font='600 26px -apple-system, Inter, sans-serif';x.fillStyle=L.c;x.fillText('LIGUE '+L.nom.toUpperCase()+' · NIVEAU '+p.n,cx,cy+R+(tq?228:180))}
  // le cours (les points de la saison), sa variation du jour et la courbe des 30 jours ; puis le niveau suivant
  if(N){
    var d=C?C.jour.g:Math.max(0,Number(p.d)||0), hh=C?psHist30(C):p.h;
    x.textAlign='left';x.font='800 72px -apple-system, "SF Pro Display", Inter, sans-serif';x.fillStyle='#FFFFFF';
    var px=psNb(N.g), wpx=x.measureText(px).width;x.font='600 30px -apple-system, Inter, sans-serif';var wpt=x.measureText(' pts').width;
    var vt=(d>0?'▲ ':'')+psVarTxt(N.g,d)+(d>0?' aujourd’hui':'');var wv=x.measureText(vt).width+36, tw=wpx+wpt+28+wv, x0=cx-tw/2;
    x.font='800 72px -apple-system, "SF Pro Display", Inter, sans-serif';x.fillText(px,x0,958);
    x.font='600 30px -apple-system, Inter, sans-serif';x.fillStyle='rgba(235,235,245,.7)';x.fillText(' pts',x0+wpx,958);
    var vx=x0+wpx+wpt+28;x.fillStyle=d>0?'#30D158':'#3A3A3C';psCvRR(x,vx,918,wv,48,24);x.fill();
    x.fillStyle=d>0?'#0b0b0d':'#FFFFFF';x.font='700 26px -apple-system, Inter, sans-serif';x.fillText(vt,vx+18,951);
    if(Array.isArray(hh)&&hh.length){
      var tot=hh.reduce(function(a,v){return a+(Number(v)||0)},0), c0=Math.max(0,N.g-tot), Lc=[c0];hh.forEach(function(v){c0+=Number(v)||0;Lc.push(c0)});
      var mn=Lc[0], mx=Lc[Lc.length-1], sx=140, sw=W-280, sy=995, sh=60;
      x.strokeStyle='rgba(255,255,255,.92)';x.lineWidth=5;x.lineJoin='round';x.lineCap='round';x.beginPath();
      Lc.forEach(function(v,i){var X=sx+i/(Lc.length-1)*sw, Y=mx>mn?sy+sh-(v-mn)/(mx-mn)*sh:sy+sh/2;x[i?'lineTo':'moveTo'](X,Y)});x.stroke();
    }
    var bx=140,by=1088,bw=W-280;x.fillStyle='#2C2C2E';psCvRR(x,bx,by,bw,14,7);x.fill();x.fillStyle=L?L.c:'#FFFFFF';psCvRR(x,bx,by,Math.max(14,bw*N.p),14,7);x.fill();
    x.textAlign='center';x.font='600 24px -apple-system, Inter, sans-serif';x.fillStyle='rgba(235,235,245,.7)';x.fillText(N.max?'Niveau maximal':'Niveau '+(N.n+1)+' dans '+psNb(N.reste)+' pts',cx,by+50);
  }
  // la citation
  var qq=eq.q&&PS_OBJ[eq.q];
  if(qq){x.textAlign='center';x.font='italic 500 40px "Cormorant Garamond", Georgia, serif';x.fillStyle='rgba(255,255,255,.88)';x.fillText('« '+qq.nom+' »',cx,1210)}
  x.textAlign='center';x.font='600 22px -apple-system, Inter, sans-serif';x.fillStyle='rgba(255,255,255,.55)';x.fillText('minotortrading.com',cx,H-60);
  x.textAlign='left';
  return cv;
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
  // le carnet d'ordres : des barres de profondeur de part et d'autre du prix
  if(m==='carnet'){x.fillStyle='rgba(231,194,90,.16)';for(var ry=40,ri=0;ry<H;ry+=34,ri++){var lw=80+((ri*97)%420);x.fillRect(ri%2?W-lw:0,ry,lw,20)}}
  // le ruban de cotes : des lignes de cotes qui défilent
  else if(m==='ruban'){x.fillStyle='rgba(231,194,90,.18)';for(var ty=30,ti=0;ty<H;ty+=46,ti++)for(var tx=(ti%3)*-40;tx<W;tx+=120){x.fillRect(tx,ty,58,10);x.fillRect(tx+66,ty,22,10)}}
  // la volatilité : une ligne qui zigzague
  else if(m==='zigzag'){x.strokeStyle='rgba(226,166,255,.2)';x.lineWidth=4;for(var zy=120;zy<H;zy+=220){x.beginPath();for(var zx=0,zi=0;zx<=W+60;zx+=60,zi++)x[zi?'lineTo':'moveTo'](zx,zy+((zi*53)%5-2)*26);x.stroke()}}
  // un plus haut historique : une courbe qui monte jusqu'au coin
  else if(m==='ath'){x.strokeStyle='rgba(255,255,255,.22)';x.lineWidth=5;x.beginPath();for(var ax=0;ax<=W;ax+=36){var ay=H*.88-Math.pow(ax/W,1.6)*H*.7+((ax/36)%3-1)*18;x[ax?'lineTo':'moveTo'](ax,ay)}x.stroke()}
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

/* ═══ LES CROCHETS : le cadre sur chaque photo, le sceau après chaque pseudo, l'habillage des certificats ═══ */
(function(){
  if(typeof cmAv==='function'){var bA=cmAv;PS.cmAv0=bA;cmAv=function(uid){var h=bA.apply(this,arguments);try{return psCadrer(h,uid)}catch(e){return h}}}
  if(typeof sfAvatar==='function'){var bS=sfAvatar;sfAvatar=function(uid){var h=bS.apply(this,arguments);try{return psCadrer(h,uid)}catch(e){return h}}}
  // Le pseudo d'une publication, d'un commentaire : le sceau du niveau juste après.
  if(typeof cmNomLien==='function'){var bN=cmNomLien;cmNomLien=function(uid){var h=bN.apply(this,arguments);try{return h+psSceauDe(uid,'mini')}catch(e){return h}}}
  // L'habillage des certificats que le trader dessine (pas le record : il reste en or).
  if(typeof vcTon==='function'){var bT=vcTon;vcTon=function(C){
    var P=bT.apply(this,arguments);
    try{
      if(!C||C.record||typeof psEtat!=='function'||!psPeut())return P;
      var k=(psEtat().eq||{}).k, S=k&&k!=='k-labyrinthe'&&psEtat().inv[k]?PS_SKIN[k]:null;if(!S)return P;
      var a=function(o){return 'rgba('+S.l+','+o+')'};
      return Object.assign({},P,{fond:S.fond,l1:[a(.2),a(.05),a(0)],l2:[a(.07),a(0)],tuile:a(.45),mur:function(){return S.c},lueurMur:a(.85),verre:S.verre,bord:a(.15),
        story:a(.16),skin:k});
    }catch(e){return P}
  }}
})();
