/* ═══ MINOTOR — LES STATISTIQUES EN MODE SWING (outils/swing/sw-stats.js) ═══
   Demande de l'utilisateur (18 octobre 2026) : « finaliser toutes les sections pour le swing » — « chaque détail du
   dashboard swing doit être adapté au swing ». En mode Swing, la page Statistiques devient celle de tes positions : un hôte
   à part, #sws (data-casse="non"), dessiné à la place de #st2, qui est caché et jamais détruit : repasser en Scalping
   redessine #st2 tel quel (renderStats est enveloppé : en Scalping, rien ne change).
   Le modèle d'ergonomie est celui des Statistiques du scalping (outils/stats/stats.js), et sa matière aussi : les mêmes
   classes (st2-…), leurs règles reprises pour #sws (swsStyles : chaque règle de la page qui vise #st2 est recopiée pour
   #sws, juste avant sa feuille — elle ne change rien ailleurs et suit d'elle-même ce que stats.css deviendra).
     0. La barre collante : « Statistiques » et la pastille « Swing », la période (30 jours · Ce mois · 3 mois · Cette année
        · Depuis le début ; sur la date de clôture), le filtre des comptes (une liste maison : tous tes comptes, un compte,
        les positions hors compte), le sommaire des rubriques (l'argent réel compris, sauf en démo).
     1. L'essentiel (le pupitre, le mot géant de la période) : le net réalisé qui compte et son écart à la période jumelle,
        la courbe du cumul position après position (la jumelle en tirets gris), une barre pleine par position ; quatre
        chiffres clés : l'espérance en R, le profit factor, la réussite face à l'équilibre (l'anneau d'Activité), le plus
        gros recul et les positions qu'il a fallu pour le rattraper.
     2. Le mot du coach : « À faire à ta prochaine position » (la fuite la plus chère des constats, son chiffre, « Ajouter à
        ma Discipline » — la règle du swing qui va avec, mode:'swing') et « À garder » (la force n° 1).
     3. Cinq rubriques, une ouverte à la fois : Résultat (la courbe, la distribution des R, la régularité semaine par
        semaine), Edge (l'équation en R, long ou short, par actif, par jour d'entrée, par sortie), Tenue (selon la tenue,
        les week-ends, les perdantes qui durent), Exécution (le stop au départ, les stops déplacés, à la main ou au plan, la
        thèse écrite, laisser courir), Comptes (par compte et par prop firm : positions, net, R moyen, réussite, frais).
   L'argent est la somme des comptes d'une position (une position copiée sur deux comptes compte deux fois en dollars, une
   fois en R et en réussite) ; une position hors compte compte avec son brut. Les chiffres viennent du socle commun
   (swgFermees, swgBilan : outils/swing/sw-commun.js), les mêmes que la fiche d'un compte. Seuil d'échantillon : sous 10
   positions, « à confirmer » ; une ligne de moins de 3 positions reste grise. Jamais une prédiction, jamais un conseil
   d'achat ou de vente : des lectures de ton historique. Rien ne bouge en mouvement réduit.
   La refonte des Statistiques (étape 9 du cahier, 31 octobre 2026 : « plus digeste, plus intuitive et plus compréhensible »)
   donne au Swing ce que « Mes trades » a reçu, par ses propres retouches : le R expliqué (« Une position en moyenne · +0,8 R »,
   « 0,8 fois ton risque de départ », sa définition), les mots de tout le monde (P&L réalisé, plus grosse baisse, « N % pour ne
   pas perdre », « sem. du 21 sept. »), le verdict lu sur les chiffres posés sous lui (swsVerdict, la règle de st2Verdict), les
   deux signes (le souligné en pointillés d'une définition, le ⓘ d'une explication) et les bulles sans minuterie au doigt, la
   barre d'une seule rangée au téléphone (classes sws-dk…), et un coach qui ne dit « te coûte » qu'avec un écart qui tient
   (st2Tient) quand il oppose un groupe à un autre (le sens, l'actif, le jour d'entrée). */

/* ══════════ 1. L'état, les seuils, les rubriques ══════════ */
/* Les comptes démo (18 octobre 2026) : la page lit un monde, celui du sélecteur « Réel · Démo » des Statistiques
   (jdMondeVue('stats'), outils/demo/demo.js, le même qu'en mode Scalping) — les positions de tes comptes démo (swgFermees(d,
   {monde:'demo'}) : la part de leurs comptes démo), le filtre des comptes ne propose que les comptes de ce monde (son choix
   gardé à part : SWS.kD) ; une position hors compte Minotor est du réel. Sans compte démo : la page d'avant. */
var SWS={per:'',k:'tous',kD:'tous',rub:'gain',pas:'pos',det:{}};
var SWS_TIPS=[], SWS_MODE=0, SWS_VU={}, SWS_CSS=0;
var SWS_SEUIL=10, SWS_LIGNE=3, SWS_COURT=3;
var SWS_RUBS=[
  // (finition, 1er novembre 2026) « Est-ce que je gagne ? » redisait le pupitre : la partie dit comment se passent tes positions,
  // semaine par semaine (comme la carte des séances de « Mes trades »)
  {id:'gain',tab:'Résultat',q:'Comment se passent mes positions ?',ico:'courbe'},
  // L'argent réel (outils/stats/argent.js, 25 octobre 2026) : les payouts reçus moins les dépenses du swing ; jamais en démo.
  {id:'argent',tab:'Argent réel',court:'Argent',q:'Est-ce que le trading me rapporte vraiment ?',ico:'argent'},
  {id:'edge',tab:'Edge',q:'Où est mon edge ?',ico:'cible'},
  {id:'tenue',tab:'Tenue',q:'Combien de temps je garde ?',ico:'horloge'},
  {id:'exec',tab:'Exécution',q:'Est-ce que je tiens mon plan ?',ico:'bouclier'},
  {id:'comptes',tab:'Comptes',q:'Mes comptes et prop firms',ico:'compte'}];
// Les règles du swing que le coach propose (les mêmes libellés que la bibliothèque de la Discipline, DSC_BIBLIO_SWING).
var SWS_REGLES={stop:'Stop posé à l’entrée',courir:'Laisser courir jusqu’au plan',micro:'Pas de micro-gestion',we:'Exposition du week-end choisie',plan:'Plan écrit avant d’entrer'};
var SWS_PERS=[['30j','30 jours'],['mois','Ce mois'],['3m','3 mois'],['an','Cette année'],['tout','Depuis le début']];
var SWS_MOTIF={cible:'À la cible',stop:'Au stop',invalid:'Thèse invalidée',main:'À la main'};
var SWS_TENUES=[[0,0,'Le jour même'],[1,2,'1 à 2 nuits'],[3,5,'3 à 5 nuits'],[6,10,'6 à 10 nuits'],[11,1e9,'Plus de 10 nuits']];
// Tes positions, en R (cahier §11.2) : six colonnes nommées en clair ; lib : l'étiquette en vue (deux lignes au plus), nom :
// le nom dans une phrase et pour un lecteur d'écran.
var SWS_BINS=[
  {lib:'−1 R ou pire',sous:'stop touché',nom:'−1 R ou pire (stop touché)',t:'p',ok:function(r){return r<=-1+1e-9},tip:'le stop de départ touché, ou pire (un gap)'},
  {lib:'entre −1 et 0',nom:'entre −1 et 0 R',t:'p',ok:function(r){return r>-1+1e-9&&r<=1e-9},tip:'coupées avant le stop, ou au point mort'},
  {lib:'jusqu’à 1 R',nom:'jusqu’à 1 R',t:'g',ok:function(r){return r>1e-9&&r<1-1e-9},tip:'un gain plus petit que le risque pris'},
  {lib:'1 à 2 R',nom:'1 à 2 R',t:'g',ok:function(r){return r>=1-1e-9&&r<2-1e-9},tip:'un gain d’une à deux fois le risque pris'},
  {lib:'2 à 3 R',nom:'2 à 3 R',t:'g',ok:function(r){return r>=2-1e-9&&r<3-1e-9},tip:'un gain de deux à trois fois le risque pris'},
  {lib:'3 R et plus',nom:'3 R et plus',t:'g',ok:function(r){return r>=3-1e-9},tip:'les positions qui ont couru'}];
// Les symboles façon SF Symbols propres à la page (les autres viennent de st2Ico).
var SWS_SF={lune:'moon',sablier:'hourglass',dist:'chart_bar',jour:'calendar',sortie:'flag',bouge:'slider_horizontal_3',these:'doc_text',
  courir:'arrow_up_right',firme:'building_columns',main:'hand_thumbsup',actif:'chart_bar_alt_fill',swing:'moon',regu:'waveform',ls:'arrow_up_arrow_down',hors:'person_crop_circle'};
/* Les définitions du Swing (cahier §4.4 et §11.2). Elles rejoignent la table de « Mes trades » (ST2_DEF : st2Cel, st2DefLigne,
   st2DefCible les lisent), sans forme (f '') : la passe des soulignés de « Mes trades » ne les cherche pas. Leurs formes en vue,
   pour la passe du Swing (swsSouligner), sont dans SWS_DEF_F, écrites avec leurs majuscules (« R » ne se cherche qu'en capitale).
   Une définition : une phrase, 160 caractères au plus, sans deux-points en tête (sa bulle écrit « Terme : définition »). */
(function(){
  if(typeof ST2_DEF!=='object'||!ST2_DEF)return;
  var D={
    swpnl:{t:'P&amp;L réalisé',d:'Le résultat de tes positions clôturées, frais de la firme compris ; il ne sort de tes comptes qu’au payout.',lx:'pnl-realise'},
    swgag:{t:'Positions gagnantes',d:'La part de tes positions qui finissent en gain, frais compris.',lx:'win-rate'},
    swpnpp:{t:'Pour ne pas perdre',d:'Avec ton gain moyen et ta perte moyenne en R, la part de gagnantes qui te met à 0 R.',lx:'ratio-gain-perte'},
    swbaisse:{t:'Plus grosse baisse',d:'De ton plus haut au creux qui suit, position après position, sur les comptes choisis. Ce n’est pas le drawdown d’un compte : il se lit dans sa fiche.',lx:'drawdown-perf'},
    swedge:{t:'Edge',d:'Ton avantage, ce que ta façon de swinguer gagne à la longue, par position.',lx:'esperance'},
    swlong:{t:'Long',d:'Une position à l’achat.',lx:'long'},
    swshort:{t:'Short',d:'Une position à la vente.',lx:'short'},
    these:{t:'Thèse',d:'Pourquoi tu entres, ce que tu vois et ce que tu attends, écrit avant d’entrer.',lx:'these-invalidation'},
    invalid:{t:'Invalidation',d:'Ce qui te ferait sortir, ce qui prouverait que ta thèse est fausse ; elle place ton stop.',lx:'these-invalidation'},
    tenue:{t:'Tenue',d:'Combien de temps tu gardes une position, en nuits entre ton entrée et ta sortie.',lx:''},
    pointmort:{t:'Point mort',d:'Le stop remonté à ton prix d’entrée, la position ne peut plus perdre (hors frais et gap).',lx:'break-even'}
  };
  Object.keys(D).forEach(function(k){if(!ST2_DEF[k]){D[k].f='';ST2_DEF[k]=D[k]}});
})();
// (« R » se souligne avec le nombre qui le précède : « +1,3 R », « 2 R » — le chiffre entier, jamais une lettre seule)
var SWS_DEF_F={r:'(?:[+−-]?\\d+(?:,\\d+)?\\s)?R',swpnl:'P&L réalisé',pf:'[Pp]rofit factor',swgag:'[Pp]ositions gagnantes',swpnpp:'pour ne pas perdre',swbaisse:'[Pp]lus grosse baisse',
  swedge:'[Ee]dge',swlong:'[Ll]ongs?(?=\\s*·)',swshort:'[Ss]horts?(?=\\s*·)',these:'[Tt]hèses?',invalid:'[Ii]nvalidations?',tenue:'[Tt]enues?',
  pointmort:'point mort',payout:'[Pp]ayouts?',poche:'[Dd]ans ta poche'};
(function(){
  try{
    var s=localStorage.getItem('jd-sws');
    if(s){var o=JSON.parse(s);if(o&&typeof o==='object')Object.keys(SWS).forEach(function(k){if(o[k]!=null)SWS[k]=o[k]})}
  }catch(e){}
  if(!swsRubDe(SWS.rub))SWS.rub='gain';
  if(!SWS.det||typeof SWS.det!=='object')SWS.det={};
  if(['pos','sem','mois'].indexOf(SWS.pas)<0)SWS.pas='pos';
})();
function swsGarder(){try{localStorage.setItem('jd-sws',JSON.stringify({per:SWS.per,k:SWS.k,kD:SWS.kD,rub:SWS.rub,pas:SWS.pas,det:SWS.det}))}catch(e){}}
function swsMonde(){return typeof jdMondeVue==='function'?jdMondeVue('stats'):'reel'}
function swsRubDe(id){for(var i=0;i<SWS_RUBS.length;i++)if(SWS_RUBS[i].id===id)return SWS_RUBS[i];return null}
// Le sommaire de la page : l'essentiel puis les six rubriques (l'argent réel compris, sauf en démo), l'une sous l'autre (plus d'onglets : toute la page se lit en
// défilant, comme les statistiques du mode Scalping).
var SWS_SOMM=[{id:'verdict',tab:'L’essentiel',court:'Essentiel',ico:'bilan',cible:'sws-verdict'}]
  .concat(SWS_RUBS.map(function(r){return {id:r.id,tab:r.tab,court:r.court||r.tab,ico:r.ico,cible:'sws-'+r.id}}));
// Les parties que la page montre : en vue Démo, pas d'argent réel.
function swsSommVu(D){return SWS_SOMM.filter(function(s){return s.id!=='argent'||!(D&&D.monde==='demo')})}
function swsRubsVu(D){return SWS_RUBS.filter(function(r){return r.id!=='argent'||!(D&&D.monde==='demo')})}
function swsSommDe(id){for(var i=0;i<SWS_SOMM.length;i++)if(SWS_SOMM[i].id===id)return SWS_SOMM[i];return null}
function swsSommDeEl(el){
  if(!el)return null;
  if(el.closest&&el.closest('#sws-faire'))return 'verdict';
  for(var i=SWS_SOMM.length-1;i>=0;i--){var c=document.getElementById(SWS_SOMM[i].cible);if(c&&(c===el||c.contains(el)))return SWS_SOMM[i].id}
  return null;
}
var SWS_COUR='verdict', SWS_NAVV=0;

/* ══════════ 2. Les petits outils ══════════ */
// Les bulles : la page a les siennes (data-st, SWS_TIPS) ; le temps d'un rendu, les aides de stats.js (st2Cel, st2DvHTML,
// st2DivHTML, st2JaugeHTML…) écrivent dans SWS_TIPS.
function swsTip(html){SWS_TIPS.push(html);return ' data-st="'+(SWS_TIPS.length-1)+'"'}
function swsAvecTips(fn){var o=window.st2Tip;window.st2Tip=swsTip;try{return fn()}finally{window.st2Tip=o}}
function swsActif(){return typeof jdMode==='function'&&jdMode()==='swing'}
function swsCalme(){return document.documentElement.classList.contains('v2-calme')||!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}
function swsMobile(){return !!(window.matchMedia&&matchMedia('(max-width:640px)').matches)}
function swsSomme(l,f){var s=0;for(var i=0;i<l.length;i++)s+=f?f(l[i]):l[i];return s}
function swsMoy(l){return l.length?swsSomme(l)/l.length:null}
function swsIco(n){if(SWS_SF[n]&&typeof jdSF==='function'){var s=jdSF(SWS_SF[n]);if(s)return s}return st2Ico(n)}
/* La passe des soulignés du Swing (cahier §4.4 ; le geste et le dessin de st2Souligner, sur les bulles du Swing, SWS_TIPS) : dans
   chaque partie de la page (le mot du coach compte dans « L'essentiel »), la première fois qu'un terme se lit en vue, dans l'ordre
   de lecture — un span autonome dans une réponse ou une conclusion (role=button, tabindex=0, « Thèse : définition », sa bulle),
   ou le libellé d'un élément qui a déjà sa bulle, dont la bulle reçoit la définition sous son titre (280 caractères au plus, sinon
   l'occurrence suivante). Ce qu'un détail replié cache se lit après ce qui est en vue. Jamais dans un titre, un bouton, une
   pastille, un graphique ni ce qui ne se lit pas (ST2_DEF_HORS, et les graphiques du Swing). */
var SWS_PARTS=['sws-verdict','sws-faire','sws-gain','sws-argent','sws-edge','sws-tenue','sws-exec','sws-comptes'], SWS_DEF_AVEC={'sws-faire':'sws-verdict'};
var SWS_DEF_RE=null, SWS_DEF_IDS=null;
function swsDefRe(){
  if(SWS_DEF_RE)return SWS_DEF_RE;
  SWS_DEF_IDS=Object.keys(SWS_DEF_F).filter(function(k){return ST2_DEF[k]});
  SWS_DEF_RE=new RegExp('(?<![\\p{L}])(?:'+SWS_DEF_IDS.map(function(k){return '('+SWS_DEF_F[k]+')'}).join('|')+')(?![\\p{L}])','gu');
  return SWS_DEF_RE;
}
// (.st2-compte : un chiffre qui monte à l'arrivée réécrit son texte, un souligné n'y tiendrait pas)
function swsDefHors(){return (typeof ST2_DEF_HORS==='string'?ST2_DEF_HORS+',':'')+'.sws-hist,.st2-dg,.st2-dg-x,.st2-co-gr,.st2-hb,.st2-ls-b,.st2-ja-r,.st2-compte'}
// La bulle d'une cible reçoit la définition d'un terme, juste sous son titre (la définition d'abord, puis la lecture).
function swsDefFondre(cible,id){
  var k=+cible.getAttribute('data-st'), h=SWS_TIPS[k], x=ST2_DEF[id], n;if(h==null||!x)return false;
  if(/^<div class="a2-tt-h">/.test(h)&&(n=h.indexOf('</div>'))>0){
    var tete=h.slice(0,n+6), tt=st2TitreTxt(tete), nm=st2DefNom(id), nu=tt.toLowerCase()===nm.toLowerCase()||(tt.toLowerCase().indexOf(nm.toLowerCase())===0&&!/\p{L}/u.test(tt.charAt(nm.length)));
    n=tete+st2DefLigne(id,nu)+h.slice(n+6);
  }else n='<div class="a2-tt-h"><b>'+x.t+'</b></div>'+st2DefLigne(id,true)+h;
  if(st2TipLong(n)>ST2_DEF_MAX)return false;
  SWS_TIPS[k]=n;return true;
}
function swsSouligner(racine){
  if(!racine||typeof ST2_DEF!=='object')return;
  var tout=racine.id==='sws', sel=SWS_PARTS.map(function(i){return '#'+i}).join(',');
  var parts=tout?SWS_PARTS.map(function(i){return document.getElementById(i)}).filter(Boolean):[racine.closest(sel)||racine];
  parts.forEach(function(P){
    var z=tout?P:racine, vu={}, av=SWS_DEF_AVEC[P.id]&&document.getElementById(SWS_DEF_AVEC[P.id]);
    // ce qui est déjà souligné en vue (les tuiles, un bloc qu'on ne redessine pas)
    [P,av].forEach(function(Q){if(Q)Q.querySelectorAll('.st2-def[data-def]').forEach(function(e){if(!e.closest('[hidden]'))vu[e.getAttribute('data-def')]=1})});
    var zc=z.closest('[hidden]');
    if(zc&&P.contains(zc)){zc.querySelectorAll('.st2-def[data-def]').forEach(function(e){vu[e.getAttribute('data-def')]=1});swsSoulignerZone(z,vu,false);return}
    swsSoulignerZone(z,vu,true);
    z.querySelectorAll('[hidden]').forEach(function(c){
      var q=c.parentElement&&c.parentElement.closest('[hidden]');if(q&&z.contains(q))return;
      var v2=Object.assign({},vu);c.querySelectorAll('.st2-def[data-def]').forEach(function(e){v2[e.getAttribute('data-def')]=1});
      swsSoulignerZone(c,v2,false)});
  });
}
function swsSoulignerZone(z,vu,sansCache){
  var re=swsDefRe(), hors=swsDefHors(), L=[];
  var w=document.createTreeWalker(z,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT,{acceptNode:function(n){
    if(n.nodeType===1)return n.matches(hors)||(sansCache&&n.hasAttribute('hidden'))?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_SKIP;
    return n.data.trim()?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT}});
  var n;while((n=w.nextNode()))L.push(n);
  L.forEach(function(t){
    re.lastIndex=0;var m, txt=t.data, coup=[];
    while((m=re.exec(txt))){
      var i=-1;for(var g=1;g<m.length;g++)if(m[g]!==undefined){i=g-1;break}
      var id=SWS_DEF_IDS[i];if(!id||vu[id])continue;
      coup.push({s:m.index,e:m.index+m[0].length,id:id});vu[id]=1;
    }
    if(!coup.length)return;
    var cible=t.parentElement.closest('[data-st]');if(cible&&!z.contains(cible)&&cible!==z)cible=null;
    if(cible)coup=coup.filter(function(c){if(swsDefFondre(cible,c.id))return true;delete vu[c.id];return false});
    if(!coup.length)return;
    var f=document.createDocumentFragment(), a=0;
    coup.forEach(function(c){
      if(c.s>a)f.appendChild(document.createTextNode(txt.slice(a,c.s)));
      var s=document.createElement('span');s.className='st2-def st2-def-a';s.setAttribute('data-def',c.id);s.textContent=txt.slice(c.s,c.e);
      if(!cible){s.tabIndex=0;s.setAttribute('role','button');s.setAttribute('aria-label',st2DefNom(c.id)+' : définition');
        SWS_TIPS.push('<div class="a2-tt-h"><b>'+ST2_DEF[c.id].t+'</b></div>'+st2DefLigne(c.id,true));s.setAttribute('data-st',String(SWS_TIPS.length-1))}
      f.appendChild(s);a=c.e;
    });
    if(a<txt.length)f.appendChild(document.createTextNode(txt.slice(a)));
    t.parentNode.replaceChild(f,t);
  });
}
// Un multiple de R : « +1,6 R », « −1 R », deux décimales sous 0,1 R.
function swsR(v){
  if(v==null||!isFinite(v))return '—';
  var a=Math.abs(v), d=a>0&&a<0.095?2:1, r=+a.toFixed(d);
  if(!r)return '0 R';
  return (v<0?'−':'+')+r.toLocaleString('fr-FR',{minimumFractionDigits:r%1?d:0,maximumFractionDigits:d})+' R';
}
function swsRa(v){return v==null||!isFinite(v)?'—':swsR(Math.abs(v)).replace(/^[+−]/,'')}
function swsRCls(v){return v==null||!isFinite(v)?'':v>0.005?'st2-up':v<-0.005?'st2-dn':''}
// Les nuits : une tenue (« 9 nuits », « le jour même »), une tenue moyenne (« 5,3 nuits »).
function swsNuits(n){if(n==null||!isFinite(n))return '—';if(n<1)return 'le jour même';var r=Math.round(n*10)/10;return st2Nb(r,r%1?1:0)+' nuit'+(r>1?'s':'')}
function swsPf(L){var g=0,p=0;L.forEach(function(x){if(x.net>0)g+=x.net;else p-=x.net});return p>0?g/p:(g>0?Infinity:null)}
// Un lot de positions : nombre, net, gagnantes, R moyen, frais.
function swsLot(L){
  var n=L.length,net=0,g=0,p=0,fr=0,R=[];
  L.forEach(function(x){net+=x.net;fr+=x.frais||0;if(x.net>0)g++;else if(x.net<0)p++;if(swNum(x.R))R.push(x.R)});
  return {n:n,net:Math.round(net*100)/100,g:g,p:p,taux:n?g/n*100:null,Rm:R.length?swsSomme(R)/R.length:null,nR:R.length,frais:Math.round(fr*100)/100,esper:n?net/n:null,pf:swsPf(L)};
}
function swsLotTip(titre,o){
  return '<div class="a2-tt-h"><b>'+titre+'</b></div><div>'+a2Plur(o.n,'position')+' · '+st2Pct(o.taux)+' gagnantes</div>'
    +'<div>Net <b class="'+st2Sgn(o.net)+'">'+st2M(o.net,true)+'</b> · '+(o.Rm!=null?swsR(o.Rm)+' par position':'sans R')+'</div>';
}
/* Une conclusion de cause (cahier §5.1 et §11.2) : un groupe de positions face à sa base, sur le net d'une position (st2Tient de
   « Mes trades » : 10 positions au moins de chaque côté, 30 pour « Solide » ; k = parmi combien de groupes celui-ci a été choisi ;
   l'écart minimal d'une position, comme d'un jour, max($10 ; 10 %) ; et l'écart qui tient sans la position la plus éloignée).
   Une position copiée sur plusieurs comptes : le test se refait sur la part d'un compte (son net divisé par ses comptes) et le
   niveau le plus faible reste (un écart qui ne viendrait que du nombre de comptes ne fait jamais une cause). */
function swsTient(a,b,k){
  var o=function(v){return {k:k||1,u:'position',min:SWS_SEUIL,v:v}};
  var R=st2Tient(a,b,o(function(x){return x.net}));
  if(R.niveau&&a.concat(b||[]).some(function(x){return x.comptes&&x.comptes.length>1})){
    var R1=st2Tient(a,b,o(function(x){return x.net/Math.max(1,x.comptes.length)}));
    if(!R1.niveau||(ST2_NIV[R1.niveau]||0)<(ST2_NIV[R.niveau]||0))R.niveau=R1.niveau;
  }
  return R;
}
// Les R d'un groupe face à ceux d'un autre (le verdict : la période face à sa jumelle) : st2Tient sur les R multipliés par 100 (son
// écart minimal, $10 hors trade, vaut alors 0,1 R) ; les moyennes rendues en R.
function swsTientR(a,b,k){
  var R=st2Tient(a,b,{k:k||1,u:'position',min:SWS_SEUIL,v:function(x){return x.R*100}});
  ['ma','mb','d','se','gap'].forEach(function(c){if(R[c]!=null)R[c]/=100});
  return R;
}
function swsPhase(a){return typeof dscPhaseDe==='function'?dscPhaseDe(a):((a.phase||'challenge')==='funded'?(a.live?'live':'funded'):'challenge')}
var SWS_PH={challenge:'Challenge',funded:'Financé',live:'Live'};
function swsNom(d,k){var A=(d&&d.accounts)||{};return A[k]&&typeof nomCompte==='function'?nomCompte(A[k]):String(k||'')}
// Le libellé d'une position : « MNQ · Long ×2 ».
function swsPosLib(x){return x.nom+' · '+(x.sens==='short'?'Short':'Long')+(x.qty>1?' ×'+x.qty:'')}
function swsPosTip(x,plus){
  var p=x.p, f=p.ferme||{};
  return '<div class="a2-tt-h"><b>'+a2E(swsPosLib(x))+'</b></div>'
    +'<div>'+(x.de?st2JourA(x.de)+' → ':'')+st2JourA(x.iso)+' · '+swsNuits(x.nuits)+(f.motif?' · '+(SW_MOTIFS[f.motif]||f.motif):'')+'</div>'
    +'<div>Net <b class="'+st2Sgn(x.net)+'">'+st2M(x.net,true)+'</b>'+(swNum(x.R)?' · '+swsR(x.R):'')+(x.frais?' · frais '+st2M(x.frais):'')+'</div>'
    +(plus||'')+'<em>'+(x.hors?'Hors compte Minotor':a2E(x.comptes.map(function(k){return swsNom(window._swsD&&window._swsD.d,k)}).join(', ')))+'</em>';
}

/* ══════════ 3. Les données ══════════ */
// Les positions clôturées d'un filtre ('tous', 'hors' ou la clé d'un compte), de la plus ancienne à la plus récente.
function swsListe(d,k,de,a,monde){
  var o={de:de||null,a:a||null,monde:monde||'reel'};
  if(k&&k!=='tous'&&k!=='hors')o.k=k;
  var L=swgFermees(d,o);
  if(k==='hors')L=L.filter(function(x){return x.hors});
  return L.slice().sort(function(x,y){return (x.iso+' '+x.h).localeCompare(y.iso+' '+y.h)||String(x.id).localeCompare(String(y.id))});
}
function swsDans(L,de,a){return L.filter(function(x){return (!de||x.iso>=de)&&(!a||x.iso<=a)})}
// La période en vigueur : 30 jours, ou toute l'histoire si rien n'est clôturé ces 30 derniers jours.
function swsPerEff(L){
  if(SWS.per)return SWS.per;
  var auj=todayISO(), de=st2Dec(auj,-29);
  if(L.length&&!L.some(function(x){return x.iso>=de&&x.iso<=auj}))return 'tout';
  return '30j';
}
// Les choix du filtre : tous tes comptes ; tes comptes en swing (et ceux qui portent une position), rangés par phase ;
// les positions hors compte. Chacun dit ses positions de la période.
function swsOptions(d,Lp,Ltous,monde){
  var A=d.accounts||{}, po={}, cnt={}, net={}, hn=0, hc=0;
  try{po=typeof swcPortes==='function'?swcPortes(d):{}}catch(e){po={}}
  Lp.forEach(function(x){x.parC.forEach(function(c){cnt[c.k]=(cnt[c.k]||0)+1;net[c.k]=(net[c.k]||0)+c.net});if(x.hors){hc++;hn+=x.net}});
  // (les seuls comptes du monde lu)
  var ks=Object.keys(A).filter(function(k){var a=A[k];if(!a||typeof a!=='object')return false;
    if(typeof jdMondeOk==='function'&&!jdMondeOk(a,monde||'reel'))return false;
    if(po[k]||cnt[k])return true;try{return typeof jdCompteDuMode==='function'&&jdCompteDuMode(k,'swing',d,po)}catch(e){return false}});
  var ord={challenge:0,funded:1,live:2};
  ks.sort(function(x,y){return (ord[swsPhase(A[x])]-ord[swsPhase(A[y])])||String(swsNom(d,x)).localeCompare(String(swsNom(d,y)),'fr')});
  var L=[{k:'tous',lib:monde==='demo'?'Tous tes comptes démo':'Tous tes comptes',n:Lp.length,net:swsSomme(Lp,function(x){return x.net})}];
  ks.forEach(function(k){var a=A[k];L.push({k:k,lib:swsNom(d,k),firme:a.propFirm||'',ph:swsPhase(a),n:cnt[k]||0,net:net[k]||0,etat:a.state||'active'})});
  if(Ltous.some(function(x){return x.hors}))L.push({k:'hors',lib:'Hors compte Minotor',n:hc,net:hn});
  return L;
}
// Le plus gros recul du cumul des nets, position après position : du sommet au creux, puis les positions pour le rattraper.
function swsRecul(L){
  var pic=0,picI=-1,cum=0,cour=null,pire=null;
  L.forEach(function(x,i){
    cum+=x.net;
    if(cum>=pic-0.005){if(cour){cour.finI=i;cour.fin=x;if(!pire||cour.mt>pire.mt)pire=cour;cour=null}if(cum>pic)pic=cum;picI=i}
    else{var b=pic-cum;if(!cour)cour={mt:b,deI:picI,de:picI>=0?L[picI]:null,basI:i,bas:x,finI:-1,fin:null,pic:pic};else if(b>cour.mt){cour.mt=b;cour.basI=i;cour.bas=x}}
  });
  var ouvert=cour;if(cour&&(!pire||cour.mt>pire.mt))pire=cour;
  if(pire){pire.descente=pire.basI-pire.deI;pire.remontee=pire.finI>=0?pire.finI-pire.basI:null;pire.manque=pire.finI>=0?0:Math.max(0,pire.pic-cum)}
  return {pire:pire,ouvert:ouvert,sommet:pic,fin:cum};
}
// Les chiffres d'une liste : ceux du socle commun (swgBilan), le recul, et les parts en R (l'équation de l'edge).
function swsStat(L){
  if(!L)return null;
  var b=swgBilan(L), r=swsRecul(L), Rs=L.map(function(x){return x.R}).filter(swNum);
  b.L=L;b.rec=r;b.dd=r.pire?r.pire.mt:0;
  if(b.pf==null&&b.gains>0)b.pf=Infinity;
  b.taux=b.reussite!=null?b.reussite*100:null;
  b.nRG=Rs.filter(function(v){return v>0}).length;b.nRP=Rs.filter(function(v){return v<0}).length;
  b.pG=Rs.length?b.nRG/Rs.length*100:null;b.pP=Rs.length?b.nRP/Rs.length*100:null;
  b.eq=b.equilibre!=null?b.equilibre*100:null;
  b.esper=b.n?b.net/b.n:null;
  return b;
}
function swsDonnees(d){
  d=d||(typeof getUserData==='function'?getUserData():null)||{};
  var auj=todayISO(), monde=swsMonde(), D={d:d,auj:auj,monde:monde}, A=d.accounts||{};
  var tous=swsListe(d,'tous',null,null,monde);
  D.vierge=!tous.length;
  // Le filtre des comptes du monde lu (la démo garde le sien : SWS.kD) ; un compte de l'autre monde revient à « tous ».
  var fk=monde==='demo'?'kD':'k', k=SWS[fk];
  if(k!=='tous'&&k!=='hors'&&(!A[k]||(typeof jdMondeOk==='function'&&!jdMondeOk(A[k],monde)))){if(A[k])k='tous';else SWS[fk]=k='tous'}
  if(k==='hors'&&!tous.some(function(x){return x.hors}))SWS[fk]=k='tous';
  var Lk=k==='tous'?tous:swsListe(d,k,null,null,monde);
  var B=st2Bornes(swsPerEff(Lk));
  D.B=B;D.k=k;D.Lk=Lk;
  D.L=swsDans(Lk,B.de,B.a);
  D.L0=B.prec?swsDans(Lk,B.prec.de,B.prec.a):null;
  D.opts=swsOptions(d,swsDans(tous,B.de,B.a),tous,monde);
  D.S=swsStat(D.L);D.S0=D.L0&&D.L0.length?swsStat(D.L0):null;
  // La base d'une comparaison : la période contre sa jumelle ; « Depuis le début », tes 30 derniers jours contre les 30 d'avant.
  if(B.code==='tout'){
    var t30=swsDans(Lk,st2Dec(auj,-29),auj), t60=swsDans(Lk,st2Dec(auj,-59),st2Dec(auj,-30));
    D.c=t30.length?swsStat(t30):null;D.c0=t60.length?swsStat(t60):null;
  }else{D.c=D.L.length?D.S:null;D.c0=D.S0}
  D.court=!!(D.c&&D.c0&&D.c0.n<SWS_COURT);
  D.periodeVide=!D.vierge&&!D.L.length;
  var cs={};D.L.forEach(function(x){x.parC.forEach(function(c){cs[c.k]=1})});
  D.nC=Object.keys(cs).length;D.nH=D.L.filter(function(x){return x.hors}).length;
  D.copies=D.L.filter(function(x){return x.comptes.length>1}).length;
  D.cts=swsCoach(D);
  return D;
}
// Le nom du filtre en vigueur, dans une phrase.
function swsFiltreTxt(D){
  if(D.k==='tous')return D.monde==='demo'?'tous tes comptes démo':'tous tes comptes';
  if(D.k==='hors')return 'hors compte Minotor';
  return swsNom(D.d,D.k);
}
// Les gagnantes sorties à la main avant leur première cible : ce qu'il restait jusqu'à la cible, en R et en dollars (sur
// les comptes du filtre).
function swsCourir(D){
  var out=[], R=0, usd=0;
  D.L.forEach(function(x){
    var p=x.p, f=p.ferme||{}, m=String(f.motif||'');
    if(!(x.net>0)||(m&&m!=='main'))return;
    var dir=p.sens==='short'?-1:1, e=+p.entree, px=+f.prix;
    var c=(p.cibles||[]).map(Number).filter(function(v){return swNum(v)&&(v-e)*dir>0});
    if(!c.length||!swNum(px))return;
    var c1=dir>0?Math.min.apply(null,c):Math.max.apply(null,c), reste=(c1-px)*dir;
    if(!(reste>0))return;
    var r0=swR0(p), I=swInst(p), nC=x.hors?1:Math.max(1,x.comptes.length), u=reste*I.pv*(+p.qty||1)*nC;
    var rr=r0?reste/r0:null;
    out.push({x:x,usd:Math.round(u*100)/100,R:rr,c1:c1,Rc:r0?(c1-e)*dir/r0:null});
    usd+=u;if(rr!=null)R+=rr;
  });
  return {L:out,usd:Math.round(usd*100)/100,R:R};
}
// Le jour d'entrée (le dimanche soir, la réouverture des futures, se range avec le lundi).
function swsJourE(x){if(!x.de)return null;var w=swWd(x.de);return w===0?1:w===6?5:w}
var SWS_JOURS=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];

/* ══════════ 4. Le moteur des constats (le coach) ══════════
   Chaque détecteur renvoie un constat chiffré ou rien : une fuite (elle coûte des dollars), une force, une piste (un
   écart en R, sans montant). Un constat sait où se lit son détail (rub, bloc) ; il est « solide » à 10 positions. */
function swsCoach(D){
  var out={fuites:[],forces:[],pistes:[],tous:[]};
  if(D.vierge||D.periodeVide)return out;
  var L=D.L, lib=D.B.sur, C=[], lot=swsLot;
  // (fiable : « Solide » — un constat qui compare deux groupes le tient de son niveau, st2Tient ; u : l'unité de son nombre de cas)
  var mk=function(o){if(o.fiable==null)o.fiable=o.niveau?o.niveau==='solide':o.n>=SWS_SEUIL;if(!o.u)o.u='position';C.push(o)};
  var pl=function(n,m,p){return a2Plur(n,m,p)};
  var ge=function(n){return n>1?'s':''};
  try{
    // Le stop au départ
    var S=L.filter(function(x){return x.sansStop}), oS=lot(S), oA=lot(L.filter(function(x){return !x.sansStop}));
    if(S.length>=2&&oS.net<0)
      mk({id:'sansstop',type:'fuite',titre:'Sans stop au départ, tu perds '+st2M(-oS.net),impact:-oS.net,
        preuve:pl(S.length,'position')+' ouverte'+ge(S.length)+' sans stop · '+st2Pct(oS.taux)+' gagnantes · '+lib,
        action:'Pose ton stop dans la plateforme dès l’entrée.',regle:SWS_REGLES.stop,rub:'exec',bloc:'sws-b-stop',n:S.length,
        fig:{v:st2M(oS.net),u:'sans stop au départ'},sous:'Avec un stop : '+st2M(oA.net,true),ech:pl(S.length,'position')});
    else if(S.length)
      mk({id:'sansstop',type:'piste',titre:pl(S.length,'position')+' sans stop au départ',impact:null,
        preuve:'Sans stop, une position n’a ni risque connu ni R · '+lib,action:'Pose ton stop dans la plateforme dès l’entrée.',regle:SWS_REGLES.stop,
        rub:'exec',bloc:'sws-b-stop',n:S.length,fig:{v:String(S.length),u:'sans stop au départ'},ech:pl(S.length,'position')});
    else if(L.length>=SWS_SEUIL)
      mk({id:'stop+',type:'force',titre:'Un stop à chacune de tes '+L.length+' positions',impact:0,preuve:'Toutes ouvertes avec leur stop · '+lib,
        action:'',regle:null,rub:'exec',bloc:'sws-b-stop',n:L.length,fig:{v:'100 %',u:'avec un stop au départ'},ech:pl(L.length,'position')});
    // Laisser courir
    var W=swsCourir(D);
    if(W.L.length>=2)
      mk({id:'courir',type:'fuite',titre:'Tu coupes tes gagnantes avant la cible : '+st2M(W.usd)+' laissés',impact:W.usd,
        preuve:pl(W.L.length,'gagnante')+' sortie'+ge(W.L.length)+' à la main avant la première cible · il restait '+swsRa(W.R)+' · '+lib,
        action:'Laisse courir jusqu’à ta cible, ou écris pourquoi tu sors.',regle:SWS_REGLES.courir,rub:'exec',bloc:'sws-b-courir',n:W.L.length,
        fig:{v:st2M(W.usd),u:'laissés avant la cible'},sous:'Soit '+swsRa(W.R)+' jusqu’à la cible',ech:pl(W.L.length,'gagnante'),u:'gagnante'});
    // Les comparaisons d'un groupe à sa base, fixées d'avance (k = 1) : le stop déplacé face au stop qui ne bouge pas, les
    // positions gardées un week-end face aux autres, le plan écrit face à son absence (cahier §11.2 : « les comparaisons qui opposent
    // un groupe à un autre ») — une fuite (ma < 0 et ma < mb) ou une force (ma > 0 et ma > mb), seulement si l'écart tient
    // (swsTient : 10 positions au moins de chaque côté) ; le chiffre, l'excès sur la base ; les deux moyennes dans sa bulle.
    var duel=function(a,b,o){
      if(a.length<SWS_SEUIL||b.length<SWS_SEUIL)return;
      var T=swsTient(a,b,1);if(!st2Passe(T))return;
      var ex=(T.ma-T.mb)*a.length, moy=st2M(T.ma,true)+' par position '+o.ga+', contre '+st2M(T.mb,true)+' '+o.gb+' ('+a.length+' et '+b.length+' positions).';
      var c={rub:o.rub,bloc:o.bloc,n:a.length,niveau:T.niveau,preuve:moy.replace(/\.$/,'')+' · '+lib,sous:moy,ech:pl(a.length,'position')};
      if(o.fuite&&T.ma<0&&T.ma<T.mb)mk(Object.assign({id:o.id,type:'fuite',titre:o.fuite(st2M(T.mb-T.ma)),impact:-ex,action:o.action,regle:o.regle||null,fig:{v:st2M(ex),u:o.u}},c));
      if(o.force&&T.ma>0&&T.ma>T.mb)mk(Object.assign({id:o.id+'+',type:'force',titre:o.force(st2M(T.ma-T.mb)),impact:ex,action:'',regle:null,fig:{v:st2M(ex,true),u:o.u}},c));
    };
    var M=L.filter(function(x){return x.bouge>0}), O=L.filter(function(x){return !x.bouge});
    duel(M,O,{id:'bouge',ga:'au stop déplacé',gb:'quand il ne bouge pas',u:'de plus qu’un stop jamais déplacé',rub:'exec',bloc:'sws-b-bouge',
      regle:SWS_REGLES.micro,action:'Ne déplace ton stop que selon ton plan.',fuite:function(v){return 'Tes stops déplacés te coûtent '+v+' de plus par position'}});
    var Wk=L.filter(function(x){return x.we>0}), Nw=L.filter(function(x){return !(x.we>0)});
    duel(Wk,Nw,{id:'we',ga:'gardée un week-end',gb:'sans week-end',u:'de plus que sans week-end',rub:'tenue',bloc:'sws-b-we',
      regle:SWS_REGLES.we,action:'Ne garde le week-end que ce que tu as décidé de garder.',fuite:function(v){return 'Les week-ends te coûtent '+v+' de plus par position'},
      force:function(v){return 'Tes positions gardées un week-end rapportent '+v+' de plus'}});
    var Bo=L.filter(function(x){return x.these&&x.invalid}), No=L.filter(function(x){return !(x.these&&x.invalid)});
    duel(No,Bo,{id:'plan',ga:'sans plan écrit',gb:'avec',u:'de plus qu’avec un plan écrit',rub:'exec',bloc:'sws-b-these',
      regle:SWS_REGLES.plan,action:'Écris ta thèse et ton invalidation avant d’entrer.',fuite:function(v){return 'Sans plan écrit, une position te coûte '+v+' de plus'}});
    duel(Bo,No,{id:'plan',ga:'avec ton plan écrit',gb:'sans',u:'de plus que sans plan écrit',rub:'exec',bloc:'sws-b-these',
      force:function(v){return 'Ton plan écrit te rapporte '+v+' de plus par position'}});
    // Les comparaisons d'un groupe à un autre (le sens, l'actif, le jour d'entrée ; cahier §5.2 et §11.2) : une cause (« te
    // coûte », « te rapporte ») seulement si l'écart tient (swsTient : 10 positions au moins de chaque côté, 30 pour « Solide »,
    // k = parmi combien de groupes celui-ci a été choisi) ; leurs deux moyennes vont dans la bulle du chiffre. Le chiffre :
    // l'excès sur la base, (ma − mb) × na — la position se prendrait quand même, autrement.
    // Long ou short (n° 15 du cahier) : un côté face à l'autre, k = 1, des signes opposés.
    var Lo=L.filter(function(x){return x.sens!=='short'}), Sh=L.filter(function(x){return x.sens==='short'});
    if(Lo.length>=SWS_SEUIL&&Sh.length>=SWS_SEUIL)
      [['long',Lo,Sh,'longs','shorts','à l’achat','à la vente'],['short',Sh,Lo,'shorts','longs','à la vente','à l’achat']].forEach(function(t){
        var T=swsTient(t[1],t[2],1);if(!st2Passe(T))return;
        var ex=(T.ma-T.mb)*t[1].length, moy=st2M(T.ma,true)+' par position '+t[5]+', contre '+st2M(T.mb,true)+' '+t[6]+' ('+t[1].length+' et '+t[2].length+' positions).';
        if(T.ma<0&&T.mb>0)
          mk({id:'sens',type:'fuite',titre:'Tes '+t[3]+' te coûtent '+st2M(T.mb-T.ma)+' de plus par position que tes '+t[4],impact:-ex,niveau:T.niveau,
            preuve:moy.replace(/\.$/,'')+' · '+lib,action:t[0]==='short'?'Revois ton plan à la vente.':'Revois ton plan à l’achat.',regle:null,rub:'edge',bloc:'sws-b-ls',n:t[1].length,
            fig:{v:st2M(ex),u:'de plus que tes '+t[4]},sous:moy,ech:pl(t[1].length,'position')});
        if(T.ma>0&&T.mb<0)
          mk({id:'sens+',type:'force',titre:'Tes '+t[3]+' te rapportent '+st2M(T.ma-T.mb)+' de plus par position que tes '+t[4],impact:ex,niveau:T.niveau,
            preuve:moy.replace(/\.$/,'')+' · '+lib,action:'',regle:null,rub:'edge',bloc:'sws-b-ls',n:t[1].length,
            fig:{v:st2M(ex,true),u:'de plus que tes '+t[4]},sous:moy,ech:pl(t[1].length,'position')});
      });
    // L'actif (n° 3) : un actif face à tous les autres ; k = 1 avec deux actifs, sinon le nombre d'actifs d'au moins 10 positions ;
    // le groupe fait 80 % des positions au plus (au-delà, son résultat est celui de ton swing).
    var par={};L.forEach(function(x){(par[x.nom]=par[x.nom]||[]).push(x)});
    var ks=Object.keys(par), art=function(k){return par[k][0].fut?'Le '+k:k}, du=function(k){return par[k][0].fut?'le '+k:k};
    if(ks.length>=2){
      var kA=ks.length===2?1:Math.max(1,ks.filter(function(k){return par[k].length>=SWS_SEUIL}).length), pire=null, mieux=null;
      ks.forEach(function(k){
        var a=par[k], b=L.filter(function(x){return x.nom!==k});
        if(a.length<SWS_SEUIL||b.length<SWS_SEUIL||a.length>0.8*L.length)return;
        var T=swsTient(a,b,kA);if(!st2Passe(T))return;
        var ex=(T.ma-T.mb)*a.length, o={k:k,T:T,ex:ex,n:a.length,nb:b.length};
        if(T.ma<0&&T.ma<T.mb&&(!pire||ex<pire.ex))pire=o;
        if(T.ma>0&&T.ma>T.mb&&(!mieux||ex>mieux.ex))mieux=o;
      });
      var moyA=function(o){return 'Sur '+du(o.k)+' : '+st2M(o.T.ma,true)+' par position, contre '+st2M(o.T.mb,true)+' sur tes autres actifs ('+o.n+' et '+o.nb+' positions).'};
      if(pire){var bo=null;ks.forEach(function(k){if(k===pire.k)return;var o=lot(par[k]);if(o.net>0&&(!bo||o.net>bo.net))bo={k:k,net:o.net}});
        mk({id:'actif',type:'fuite',titre:'Sur '+du(pire.k)+', une position te coûte '+st2M(pire.T.mb-pire.T.ma)+' de plus que sur tes autres actifs',impact:-pire.ex,niveau:pire.T.niveau,
          preuve:moyA(pire).replace(/\.$/,'')+' · '+lib,action:pire.T.mb>0&&bo?'Concentre-toi sur '+du(bo.k)+'.':'Revois ton plan sur '+du(pire.k)+'.',regle:null,
          rub:'edge',bloc:'sws-b-actif',n:pire.n,fig:{v:st2M(pire.ex),u:'de plus que tes autres actifs'},sous:moyA(pire),ech:pl(pire.n,'position')})}
      if(mieux)mk({id:'actif+',type:'force',titre:art(mieux.k)+' te rapporte '+st2M(mieux.T.ma-mieux.T.mb)+' de plus par position que tes autres actifs',impact:mieux.ex,niveau:mieux.T.niveau,ak:mieux.k,adv:mieux.T.ma-mieux.T.mb,
        preuve:moyA(mieux).replace(/\.$/,'')+' · '+lib,action:'',regle:null,rub:'edge',bloc:'sws-b-actif',n:mieux.n,
        fig:{v:st2M(mieux.ex,true),u:'de plus que tes autres actifs'},sous:moyA(mieux),ech:pl(mieux.n,'position')});
    }
    // Le jour d'entrée (n° 6) : les positions ouvertes un jour de la semaine face aux autres ; k = le nombre de jours présents.
    var J={};L.forEach(function(x){var w=swsJourE(x);if(w!=null)(J[w]=J[w]||[]).push(x)});
    var ws=Object.keys(J), kJ=Math.max(1,ws.length), jP=null, jM=null;
    ws.forEach(function(w){
      var a=J[w], b=L.filter(function(x){var v=swsJourE(x);return v!=null&&v!==+w});
      if(a.length<SWS_SEUIL||b.length<SWS_SEUIL)return;
      var T=swsTient(a,b,kJ);if(!st2Passe(T))return;
      var ex=(T.ma-T.mb)*a.length, o={w:+w,T:T,ex:ex,n:a.length,nb:b.length};
      if(T.ma<0&&T.ma<T.mb&&(!jP||ex<jP.ex))jP=o;
      if(T.ma>0&&T.ma>T.mb&&(!jM||ex>jM.ex))jM=o;
    });
    var moyJ=function(o){return 'Le '+SWS_JOURS[o.w]+' : '+st2M(o.T.ma,true)+' par position, contre '+st2M(o.T.mb,true)+' les autres jours ('+o.n+' et '+o.nb+' positions).'};
    if(jP)mk({id:'jour',type:'fuite',titre:'Tes entrées du '+SWS_JOURS[jP.w]+' te coûtent '+st2M(jP.T.mb-jP.T.ma)+' de plus par position que les autres jours',impact:-jP.ex,niveau:jP.T.niveau,
      preuve:moyJ(jP).replace(/\.$/,'')+' · '+lib,action:'Le '+SWS_JOURS[jP.w]+', entre en demi-taille.',regle:null,
      rub:'edge',bloc:'sws-b-jour',n:jP.n,fig:{v:st2M(jP.ex),u:'de plus que tes autres entrées'},sous:moyJ(jP),ech:pl(jP.n,'position')});
    if(jM)mk({id:'jour+',type:'force',titre:'Tes entrées du '+SWS_JOURS[jM.w]+' te rapportent '+st2M(jM.T.ma-jM.T.mb)+' de plus par position que les autres jours',impact:jM.ex,niveau:jM.T.niveau,
      preuve:moyJ(jM).replace(/\.$/,'')+' · '+lib,action:'',regle:null,rub:'edge',bloc:'sws-b-jour',n:jM.n,
      fig:{v:st2M(jM.ex,true),u:'de plus que tes autres entrées'},sous:moyJ(jM),ech:pl(jM.n,'position')});
    // Les sorties à la cible
    var Cb=L.filter(function(x){return x.motif==='cible'}), oC=lot(Cb);
    if(Cb.length>=3&&oC.Rm!=null&&oC.Rm>0)
      mk({id:'cible+',type:'force',titre:'Tes sorties à la cible : '+swsR(oC.Rm)+' par position',impact:oC.net,
        preuve:pl(Cb.length,'position')+' sortie'+ge(Cb.length)+' à la cible · net '+st2M(oC.net,true)+' · '+lib,action:'',regle:null,
        rub:'edge',bloc:'sws-b-sortie',n:Cb.length,fig:{v:st2M(oC.net,true),u:'à la cible'},sous:swsR(oC.Rm)+' par position',ech:pl(Cb.length,'position')});
    // Les perdantes qu'on garde
    var Gn=L.filter(function(x){return x.net>0&&swNum(x.nuits)}).map(function(x){return x.nuits}), Pn=L.filter(function(x){return x.net<0&&swNum(x.nuits)}).map(function(x){return x.nuits});
    if(Gn.length>=3&&Pn.length>=3){
      var mg=st2Med(Gn), mp=st2Med(Pn);
      if(mp-mg>=1&&mp>=1.5*Math.max(mg,1))
        mk({id:'duree',type:'piste',titre:mg>=1?'Tu gardes tes perdantes '+st2Nb(mp/mg,1)+'× plus longtemps':'Tu gardes tes perdantes plus longtemps que tes gagnantes',impact:null,
          preuve:'Médiane : '+swsNuits(mp)+' pour une perdante, '+swsNuits(mg)+' pour une gagnante · '+lib,action:'Respecte ton stop : une perdante ne se garde pas en espérant.',
          regle:SWS_REGLES.stop,rub:'tenue',bloc:'sws-b-duree',n:Pn.length,u:'perdante',fiable:Math.min(Gn.length,Pn.length)>=SWS_SEUIL,fig:{v:swsNuits(mp),u:'pour une perdante'},sous:swsNuits(mg)+' pour une gagnante',ech:pl(Pn.length,'perdante')});
      else if(mg-mp>=1&&mp<=mg*0.67)
        mk({id:'duree+',type:'force',titre:'Tu coupes vite ce qui perd',impact:0,
          preuve:'Médiane : '+swsNuits(mp)+' pour une perdante, '+swsNuits(mg)+' pour une gagnante · '+lib,action:'',regle:null,
          rub:'tenue',bloc:'sws-b-duree',n:Pn.length,u:'perdante',fiable:Math.min(Gn.length,Pn.length)>=SWS_SEUIL,fig:{v:swsNuits(mp),u:'pour une perdante'},sous:swsNuits(mg)+' pour une gagnante',ech:pl(Pn.length,'perdante')});
    }
  }catch(e){console.error('swsCoach:',e)}
  var poids=function(o){return (o.impact||0)*Math.min(1,o.n/SWS_SEUIL)};
  out.fuites=C.filter(function(o){return o.type==='fuite'}).sort(function(a,b){return poids(b)-poids(a)});
  var vus={};
  out.forces=C.filter(function(o){return o.type==='force'}).sort(function(a,b){return poids(b)-poids(a)}).filter(function(o){if(vus[o.id])return false;vus[o.id]=1;return true});
  out.pistes=C.filter(function(o){return o.type==='piste'});
  out.tous=out.fuites.concat(out.forces,out.pistes);
  return out;
}
/* La conclusion d'un bloc qui oppose deux groupes (cahier §1.3 et §11.2 : une cause seulement si l'écart tient) : le constat du
   coach quand il le tient ; sinon, sous 10 positions d'un côté, « trop peu pour trancher » ; sinon st2Tient (swsTient) le dit
   — un écart net s'écrit (ses moyennes restent à la liste et au lecteur d'écran), sinon « l'écart n'est pas net ». o : {ids (les
   constats du coach), na, nb (les noms des deux groupes, au pluriel), mieux, moins (la phrase d'un écart net), egal}. */
function swsDuelLec(D,a,b,o){
  var c=null;(o.ids||[]).forEach(function(id){c=c||swsConstat(D,id)});
  if(c)return st2Pt(a2E(c.titre));
  if(a.length<SWS_SEUIL||b.length<SWS_SEUIL){var pa=a.length<=b.length;return 'Trop peu de positions pour trancher ('+(pa?a.length+' '+o.na:b.length+' '+o.nb)+').'}
  var T=swsTient(a,b,1);
  if(st2Passe(T))return (T.d<0?o.moins:o.mieux)+'.';
  return o.egal+' : l’écart n’est pas net.';
}
// Le constat retenu d'un id (le coach l'a tenu), ou null.
function swsConstat(D,id){var l=(D.cts&&D.cts.tous)||[];for(var i=0;i<l.length;i++)if(l[i].id===id)return l[i];return null}
// Ce que propose « À faire » : la fuite la plus chère, sinon la première piste qui a sa règle.
function swsAFaire(D){var K=D.cts;return K.fuites[0]||K.pistes.filter(function(c){return c.regle})[0]||null}

/* ══════════ 5. L'hôte, les styles, le rendu ══════════ */
function swsHote(){
  var st=document.getElementById('st2');if(!st||!st.parentNode)return null;
  var h=document.getElementById('sws');
  if(!h){h=document.createElement('div');h.id='sws';h.className='sws';h.setAttribute('data-casse','non');st.parentNode.insertBefore(h,st.nextSibling)}
  return h;
}
// #st2 et #sws : un seul des deux se montre ; #st2 garde son contenu.
function swsMontrer(sw){
  var st=document.getElementById('st2'), h=document.getElementById('sws');
  if(st)st.hidden=!!sw;
  if(h)h.hidden=!sw;
}
/* La matière de la page : chaque règle qui vise #st2 (stats.css, et ce que vert.css, apple.css ou les boutons d'or lui
   imposent) est recopiée pour #sws, dans une feuille posée juste avant la sienne. Placée avant l'originale, la copie ne
   change rien pour le reste de la page (l'originale passe après elle) ; pour #sws, elle tient le même rang. Une fois.
   La copie se fait sur le texte des feuilles, pas sur le CSSOM : une propriété raccourcie écrite avec var() puis
   reprise par une de ses longues (« background:var(--vb-f)!important;background-image:none!important ») ne se relit
   pas dans le CSSOM (elle y disparaît : la barre des longs devenait transparente). */
function swsStyles(){
  if(SWS_CSS)return;SWS_CSS=1;
  try{
    [].slice.call(document.querySelectorAll('style:not([data-sws])')).forEach(function(own){
      var src=own.textContent||'';if(src.indexOf('#st2')<0||!own.parentNode)return;
      var t=swsCloner(src);if(!t)return;
      var st=document.createElement('style');st.setAttribute('data-sws','');st.textContent=t;
      own.parentNode.insertBefore(st,own);
    });
  }catch(e){console.error('stats swing, styles :',e)}
}
// Un petit lecteur de CSS : les règles (et celles des @media, @container, @supports) dont le sélecteur nomme #st2,
// leur sélecteur réécrit pour #sws, leur déclaration recopiée telle quelle. Les commentaires et les chaînes sont sautés.
// Il saute d'un caractère qui compte au suivant (une expression régulière) : quelques millisecondes pour 2 Mo.
function swsCloner(t){
  var i=0, n=t.length, re=/#st2(?![\w-])/, SEL=/[{};()"']|\/\*/g, BLOC=/[{}"']|\/\*/g, BLANC=/\s*/y;
  var apres=function(j,c){ // la fin d'un commentaire ou d'une chaîne qui commence en j
    if(c==='/*'){var e=t.indexOf('*/',j+2);return e<0?n:e+2}
    var k=j+1;while(k<n&&t[k]!==c){if(t[k]==='\\')k++;k++}return k+1;
  };
  var avant=function(){ // jusqu'à « { », « ; » ou « } » hors des parenthèses
    var s=i, par=0, m, e=t.indexOf('{',i);
    // le cas courant : un sélecteur sans « ; », « } », chaîne ni commentaire avant son « { »
    if(e>=0){var x=t.slice(s,e);if(!/[;}"']|\/\*/.test(x)){i=e;return x}}
    SEL.lastIndex=i;
    while((m=SEL.exec(t))){var c=m[0];
      if(c==='/*'||c==='"'||c==="'"){SEL.lastIndex=apres(m.index,c);continue}
      if(c==='(')par++;else if(c===')')par--;
      else if(par<=0){i=m.index;return t.slice(s,i)}
    }
    i=n;return t.slice(s);
  };
  var corps=function(){ // à « { » : le texte du bloc (blocs intérieurs compris), puis on passe après « } »
    var s=i+1, prof=1, m, e=t.indexOf('}',s);
    // le cas courant : une déclaration sans bloc intérieur, chaîne ni commentaire
    if(e>=0){var x=t.slice(s,e);if(!/[{"']|\/\*/.test(x)){i=e+1;return x}}
    BLOC.lastIndex=s;
    while((m=BLOC.exec(t))){var c=m[0];
      if(c==='/*'||c==='"'||c==="'"){BLOC.lastIndex=apres(m.index,c);continue}
      if(c==='{')prof++;else{prof--;if(!prof){i=m.index+1;return t.slice(s,m.index)}}
    }
    i=n;return t.slice(s);
  };
  var blanc=function(){ // les espaces et les commentaires
    for(;;){BLANC.lastIndex=i;BLANC.exec(t);i=BLANC.lastIndex;
      if(t.charCodeAt(i)===47&&t.charCodeAt(i+1)===42){i=apres(i,'/*');continue}
      return}
  };
  var liste=function(){
    var out='';
    for(;;){
      blanc();
      if(i>=n||t[i]==='}')return out;
      var sel=avant().trim();
      if(i>=n)return out;
      if(t[i]===';'){i++;continue}
      if(t[i]==='}')return out;
      if(/^@(media|supports|container|layer)\b/i.test(sel)){
        i++;var a=liste();if(t[i]==='}')i++;
        if(a)out+=sel+'{\n'+a+'}\n';
      }else if(sel.charAt(0)==='@')corps();
      else{var b=corps();if(re.test(sel))out+=sel.replace(/#st2(?![\w-])/g,'#sws')+'{'+b+'}\n'}
    }
  };
  return liste();
}
/* SWS_MODE : 1 = l'arrivée (tout se joue), 2 = la période ou le filtre change (les tracés rejouent), 0 = un redessin (rien
   ne bouge). SWS_VU garde les plaques déjà parues pendant la visite. */
function swsRendre(d){
  var h=swsHote();if(!h)return;
  swsMontrer(true);
  swsStyles();
  var fc=swsFocusCle(h);
  window._swsLarg=h.clientWidth||0;
  SWS_TIPS=[];window._swsSc=null;window._swsVis=null;
  SWS_MODE=+window.stEntree||0;window.stEntree=0;
  if(SWS_MODE===1)SWS_VU={};
  swsPopFermer(true);
  var D=swsDonnees(d||getUserData()||{});
  window._swsD=D;
  var ton=D.vierge||D.periodeVide?'nul':st2Ton(D.S.net);
  h.classList.remove('t-pos','t-neg','t-nul');h.classList.add('t-'+ton);
  h.innerHTML=swsAvecTips(function(){
    if(D.vierge)return swsViergeHTML(D);
    var mob=swsMobile();
    return swsBarreHTML(D,mob)+swsVerdictHTML(D)+swsFaireHTML(D)
      +swsRubsVu(D).map(function(r){return swsRubHTML(D,r.id)}).join('');
  });
  // (les deux signes : le souligné en pointillés d'une définition, une fois par terme et par partie)
  if(!D.vierge)swsSouligner(h);
  swsBrancher(h);
  swsLier(h);
  if(typeof staLier==='function')staLier(h);
  swsReveler(h);
  requestAnimationFrame(function(){swsColle();SWS_NAVV=0;swsNavMarquer(SWS_COUR);swsSuivre();swsRailCentrer(h);swsOmbresTout(h)});
  swsFocusRendre(h,fc);
  swsArrivee(h);
  SWS_MODE=0;
}
// Le focus clavier survit au rendu : sa période, son onglet, son action, sa place dans son bloc.
function swsFocusCle(h){
  var a=document.activeElement;if(!a||!h.contains(a)||a===h)return null;
  var att=['data-per','data-pas','data-det','data-sws-act'];
  for(var i=0;i<att.length;i++)if(a.hasAttribute(att[i]))return {sel:'['+att[i]+'="'+a.getAttribute(att[i])+'"]'};
  if(a.id)return {sel:'#'+a.id};
  if(a.hasAttribute('data-nav'))return {sel:'.st2-nav [data-nav="'+a.getAttribute('data-nav')+'"]'};
  var sec=a.closest('[id^="sws-"]');
  if(sec){var l=[].slice.call(sec.querySelectorAll('[tabindex="0"],button')), j=l.indexOf(a);if(j>=0)return {sec:sec.id,i:j}}
  return null;
}
function swsFocusRendre(h,c){
  if(!c)return;var el=null;
  try{if(c.sel)el=h.querySelector(c.sel);else{var s=document.getElementById(c.sec);if(s){var l=s.querySelectorAll('[tabindex="0"],button');el=l[Math.min(c.i,l.length-1)]}}}catch(e){}
  if(el&&el.focus)el.focus({preventScroll:true});
}
// Au téléphone, les rails qui défilent montrent leur choix (au milieu).
function swsRailCentrer(h){
  if(!swsMobile())return;
  h.querySelectorAll('[data-st2-rail]').forEach(function(r){
    if(r.scrollWidth<=r.clientWidth+1)return;
    var on=r.querySelector('[aria-checked="true"],.on');if(!on)return;
    var rr=r.getBoundingClientRect(), ro=on.getBoundingClientRect();
    r.scrollLeft=Math.max(0,r.scrollLeft+(ro.left-rr.left)-(r.clientWidth-ro.width)/2);
  });
}
function swsPer(code){if(SWS.per===code&&SWS.per)return;SWS.per=code;swsGarder();window.stEntree=2;renderStats()}
function swsFiltre(k){var fk=swsMonde()==='demo'?'kD':'k';if(SWS[fk]===k)return;SWS[fk]=k;swsGarder();window.stEntree=2;renderStats()}
function swsPas(v){
  if(SWS.pas===v)return;SWS.pas=v;swsGarder();
  var D=window._swsD, s=document.getElementById('sws-b-courbe');if(!D||!s)return;
  var h=document.getElementById('sws'), fc=h?swsFocusCle(h):null;
  window._swsVis=null;
  s.outerHTML=swsAvecTips(function(){return swsCourbeBloc(D)});
  swsSouligner(document.getElementById('sws-b-courbe'));
  if(h){swsLier(h);swsFocusRendre(h,fc)}
}
// Aller à une rubrique (le sommaire, « Voir le détail » d'une erreur) : la page y défile ; o.bloc = un bloc à montrer, qui
// s'allume. Toutes les rubriques sont dans la page, l'une sous l'autre.
function swsOnglet(id,o){
  o=o||{};
  if(o.bloc&&document.getElementById(o.bloc)){swsFlash(o.bloc);return}
  var S=swsSommDe(id);if(S)swsAller(S.cible);
}
// La partie qu'on lit : la dernière dont le haut est passé sous la barre collée (en bas de la page, la dernière).
function swsSuivre(){
  var h=document.getElementById('sws');if(!h||!h.offsetParent||!h.querySelector('.st2-nav,.sws-dk-somm'))return;
  if(performance.now()<SWS_NAVV)return;
  var bas=swsDockBas()+56, cur=SWS_SOMM[0].id, der=null;
  SWS_SOMM.forEach(function(S){var e=document.getElementById(S.cible);if(!e)return;der=S.id;if(e.getBoundingClientRect().top<=bas)cur=S.id});
  if(der&&window.scrollY>40&&innerHeight+window.scrollY>=document.documentElement.scrollHeight-6)cur=der;
  if(cur!==SWS_COUR){SWS_COUR=cur;swsNavMarquer(cur)}
}
function swsDocY(el){var y=0;while(el){y+=el.offsetTop||0;el=el.offsetParent}return y}
// Le bas de la barre collée (au téléphone, sa rangée effacée pour la lecture ne compte plus).
function swsDockBas(){var d=document.querySelector('#sws .st2-dock');if(!d)return 150;var t=parseFloat(getComputedStyle(d).top)||0;return d.classList.contains('sws-cache')?t:t+d.offsetHeight}
/* Au téléphone (cahier §7.1, la forme de « Mes trades » et du marché), la rangée collée s'efface quand on lit vers le bas (8 px
   au-delà de 200 px), revient dès qu'on remonte, en haut de page, quand une feuille est ouverte et quand le sommaire mène à une
   partie (elle reste pendant tout le défilement doux : SWS_DK.navY) ; en mouvement réduit, elle reste. */
var SWS_DK={yAv:0,navY:null,navT:0};
function swsDockSuivre(){
  var d=document.querySelector('#sws .sws-dk2'), y=window.scrollY;
  if(!d){SWS_DK.yAv=y;return}
  if(SWS_DK.navY!=null){d.classList.remove('sws-cache');SWS_DK.yAv=y;if(Math.abs(y-SWS_DK.navY)<=2||performance.now()-SWS_DK.navT>=4000)SWS_DK.navY=null;return}
  if(swsCalme()||y<200||document.getElementById('sws-pop')){d.classList.remove('sws-cache');SWS_DK.yAv=y;return}
  var dy=y-SWS_DK.yAv;
  if(dy>8){d.classList.add('sws-cache');SWS_DK.yAv=y}else if(dy<-8){d.classList.remove('sws-cache');SWS_DK.yAv=y}
}
function swsAller(id){
  var s=document.getElementById(id);if(!s)return;
  var so=swsSommDeEl(s);if(so){SWS_COUR=so;swsNavMarquer(so);SWS_NAVV=performance.now()+(swsCalme()?60:1100);setTimeout(swsSuivre,swsCalme()?80:1150)}
  var pl=s.closest('.st2-pl');if(pl&&pl.classList.contains('st2-rv')&&!pl.classList.contains('vu')){pl.classList.add('deja');swsVoir(pl)}
  // (au téléphone, la rangée collée revient et reste là pendant le défilement doux)
  var d=document.querySelector('#sws .sws-dk2');if(d)d.classList.remove('sws-cache');
  var y=Math.max(0,swsDocY(s)-swsDockBas()-14);
  if(d){SWS_DK.navY=Math.round(Math.min(y,Math.max(0,document.documentElement.scrollHeight-innerHeight)));SWS_DK.navT=performance.now();SWS_DK.yAv=window.scrollY}
  window.scrollTo({top:y,behavior:swsCalme()?'auto':'smooth'});
}
function swsFlash(id){
  var s=document.getElementById(id);if(!s)return;
  swsAller(id);s.classList.remove('st2-flash');void s.offsetWidth;s.classList.add('st2-flash');
  setTimeout(function(){s.classList.remove('st2-flash')},1300);
}
function swsDetBascule(b){
  var id=b.getAttribute('data-det'), z=document.getElementById('sws-d-'+id);if(!z)return;
  var o=z.hidden;z.hidden=!o;b.setAttribute('aria-expanded',String(o));
  var t=b.querySelector('span');if(t)t.textContent=o?'Masquer le détail':(b.getAttribute('data-lab')||'Voir le détail');
  if(o)SWS.det[id]=1;else delete SWS.det[id];swsGarder();
}
// La pastille glisse sous l'onglet choisi ; au téléphone, le bouton du sommaire dit la partie lue.
function swsNavMarquer(id){
  var sb=document.querySelector('#sws .sws-dk-somm');
  if(sb){var so=swsSommDe(id)||SWS_SOMM[0], l=sb.querySelector('.sws-dk-l'), ic=sb.querySelector('.sws-dk-i');
    if(l&&l.textContent!==so.tab){l.textContent=so.tab;if(ic)ic.innerHTML=st2Ico(so.ico);sb.setAttribute('aria-label','Sommaire : '+so.tab+'. Aller à une autre partie')}}
  document.querySelectorAll('#sws .st2-nav').forEach(function(nav){
    var on=nav.querySelector('[data-nav="'+id+'"]'), pil=nav.querySelector('.st2-nav-pil'), r=nav.querySelector('.st2-nav-in');
    nav.querySelectorAll('[data-nav]').forEach(function(b){var k=b===on;b.classList.toggle('on',k);if(k)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')});
    if(!pil||!on)return;
    pil.style.width=on.offsetWidth+'px';pil.style.transform='translateX('+on.offsetLeft+'px)';pil.style.opacity='1';
    if(!pil.classList.contains('pret'))requestAnimationFrame(function(){pil.classList.add('pret')});
    if(r&&r.scrollWidth>r.clientWidth+1){var c=on.offsetLeft-(r.clientWidth-on.offsetWidth)/2;
      if(Math.abs(r.scrollLeft-c)>2)r.scrollTo({left:Math.max(0,c),behavior:swsCalme()||!pil.classList.contains('pret')?'auto':'smooth'})}
  });
}
function swsOmbres(r){var x=r.scrollLeft;r.classList.toggle('st2-fg',x>2);r.classList.toggle('st2-fd',x+r.clientWidth<r.scrollWidth-2)}
function swsOmbresTout(h){h.querySelectorAll('[data-st2-rail],.st2-nav-in').forEach(swsOmbres)}
// La barre collée : son voile n'apparaît que lorsqu'elle tient sous la bande défilante.
function swsColle(){
  var h=document.getElementById('sws');if(!h||!h.offsetParent)return;
  var d=h.querySelector('.st2-dock');if(!d){h.classList.remove('st2-colle');return}
  var t=parseFloat(getComputedStyle(d).top)||0;
  h.classList.toggle('st2-colle',window.scrollY>0&&d.getBoundingClientRect().top<=t+1);
  var s=h.querySelector('.st2-salle');if(s)h.classList.toggle('st2-loin',s.getBoundingClientRect().bottom<0);
}
function swsArrivee(h){
  var e=SWS_MODE;
  if(swsCalme()){clearTimeout(h._swse);h.classList.remove('st2-entree','st2-trace');return}
  var s=h.querySelector('.st2-salle');
  if(e===1){h.classList.remove('st2-trace');void h.offsetWidth;h.classList.add('st2-entree');clearTimeout(h._swse);h._swse=setTimeout(function(){h.classList.remove('st2-entree')},2800);if(s)swsCompter(s)}
  else if(e===2){h.classList.remove('st2-entree');void h.offsetWidth;h.classList.add('st2-trace');clearTimeout(h._swse);h._swse=setTimeout(function(){h.classList.remove('st2-trace')},1800);if(s)swsCompter(s)}
  else h.classList.remove('st2-entree','st2-trace');
}
// Les chiffres qui montent : montants, pourcentages, rapports, multiples de R.
function swsFmt(v,f){return f==='r'?swsR(v):st2Fmt(v,f)}
function swsCompter(el){
  if(swsCalme())return;
  el.querySelectorAll('.st2-compte[data-v]').forEach(function(x){
    var v=Number(x.getAttribute('data-v')), f=x.getAttribute('data-f')||'usd';if(!isFinite(v)||!v)return;
    var t0=performance.now(), du=1400;
    var pas=function(t){var k=Math.max(0,Math.min(1,(t-t0)/du)), e=1-Math.pow(1-k,4);
      x.textContent=swsFmt(k<1?(f==='x'||f==='r'?v*e:Math.round(v*e)):v,f);if(k<1&&x.isConnected)requestAnimationFrame(pas)};
    x.textContent=swsFmt(0,f);requestAnimationFrame(pas);
  });
}
// Les plaques paraissent quand on les voit, puis ce qu'elles contiennent s'anime une fois.
function swsPlCls(id){
  if(swsCalme())return ' vu fini';
  if(SWS_VU['sws-'+id])return SWS_MODE===2?' vu':' vu fini';
  return ' st2-rv';
}
function swsReveler(h){
  if(window._swsrv){try{window._swsrv.disconnect()}catch(e){}window._swsrv=null}
  h.querySelectorAll('.st2-pl.vu:not(.fini)').forEach(function(p){clearTimeout(p._swsf);p._swsf=setTimeout(function(){p.classList.add('fini')},1800)});
  var l=[].slice.call(h.querySelectorAll('.st2-pl.st2-rv:not(.vu)'));if(!l.length)return;
  if(swsCalme()||!('IntersectionObserver' in window)){l.forEach(function(p){SWS_VU[p.id]=1;p.classList.add('vu','fini')});return}
  var io=new IntersectionObserver(function(es){es.forEach(function(x){if(!x.isIntersecting)return;io.unobserve(x.target);swsVoir(x.target)})},{rootMargin:'0px 0px -6% 0px',threshold:.03});
  l.forEach(function(p){io.observe(p)});
  window._swsrv=io;
}
function swsVoir(p){
  if(!p||p.classList.contains('vu'))return;
  SWS_VU[p.id]=1;p.classList.add('vu');
  if(!swsCalme())swsCompter(p);
  clearTimeout(p._swsf);p._swsf=setTimeout(function(){p.classList.add('fini')},3200);
}
function swsLier(h){swsSalleViseur(h);swsViseurs(h)}

/* Les bulles (cahier §4.4 et §11.2 : le geste de st2Brancher, une seule bulle #sws-tt) — à la souris, le survol (pointermove de la
   souris seulement : les mousemove d'émulation d'un toucher ne déplacent pas la bulle posée) et un clic sur un mot souligné, qui
   ouvre sa fiche du dictionnaire ; au doigt, plus aucune minuterie : la bulle s'ouvre au-dessus de l'élément et reste ouverte
   jusqu'au toucher ailleurs (dans la page ou hors d'elle), au défilement ou à Échap ; toucher encore le même élément ouvre sa
   fiche ; au clavier, le focus ouvre la bulle, Entrée ouvre la fiche (Espace aussi sur un terme seul), Échap la ferme. La bulle
   d'un terme qui a sa fiche le dit selon le geste. */
function swsBrancher(h){
  if(h._swsb)return;h._swsb=1;
  var tip=document.getElementById('sws-tt');
  if(!tip){tip=document.createElement('div');tip.id='sws-tt';tip.className='a2-tt';tip.setAttribute('role','tooltip');tip.setAttribute('data-casse','non');document.body.appendChild(tip)}
  var cur=null;
  var place=function(e){var r=tip.getBoundingClientRect(), x=e.clientX+14, y=e.clientY-r.height-12;
    if(x+r.width>innerWidth-8)x=e.clientX-r.width-14;if(y<8)y=e.clientY+18;tip.style.transform='translate('+Math.max(8,x)+'px,'+y+'px)'};
  var indice=function(el,g){if(!st2DefCible(el))return '';
    return '<em class="st2-tt-k">'+(g==='doigt'?'Touche encore : sa fiche du dictionnaire':g==='clavier'?'Entrée : sa fiche du dictionnaire':'Clic sur le mot : sa fiche du dictionnaire')+'</em>'};
  var montre=function(el,g){cur=el;tip.innerHTML=(SWS_TIPS[+el.getAttribute('data-st')]||'')+indice(el,g);tip.classList.add('on')};
  var cache=function(){cur=null;tip.classList.remove('on')};
  // La fiche du dictionnaire d'une cible (son terme, ou le premier terme souligné qui en a une) ; le focus y revient.
  // (finition, 1er novembre 2026) le focus qui revient de la fiche ne rouvre pas la bulle (h._swsRetour)
  var fiche=function(el){var id=st2DefCible(el);if(!id||typeof dicoOuvrir!=='function')return false;cache();h._swsRetour=el;dicoOuvrir(id,el);return true};
  var graphe=function(t){return t.closest&&t.closest('.st2-co-gr:not(.st2-co-bars),.st2-sc,.sta-gr')};
  h._swsCache=cache;
  h.addEventListener('pointermove',function(e){
    if(e.pointerType!=='mouse'||graphe(e.target))return; // (le viseur des courbes s'en occupe)
    var el=e.target.closest&&e.target.closest('[data-st]');
    if(!el||!h.contains(el)){if(cur)cache();return}
    if(el!==cur)montre(el,'souris');place(e);
  });
  h.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse')cache()});
  // Au doigt : au-dessus de l'élément (pas sous la main) ; le second toucher du même élément ouvre sa fiche (au clic qui suit).
  h.addEventListener('pointerdown',function(e){
    h._swsDoigt=0;if(e.pointerType==='mouse')return;h._swsDoigt=Date.now();
    if(graphe(e.target))return;
    var el=e.target.closest&&e.target.closest('[data-st]');
    h._swsDeja=!!(el&&cur===el&&tip.classList.contains('on'));
    if(!el||!h.contains(el)||(el.closest('button')&&!el.closest('button').disabled)){cache();return}
    if(h._swsDeja)return;
    montre(el,'doigt');
    var r=el.getBoundingClientRect(), tr=tip.getBoundingClientRect();
    var x=Math.min(innerWidth-tr.width-8,Math.max(8,r.left+r.width/2-tr.width/2)), y=r.top-tr.height-10;
    if(y<8)y=Math.min(innerHeight-tr.height-8,r.bottom+10);
    tip.style.transform='translate('+x+'px,'+y+'px)';
  });
  // Toucher ailleurs (hors de la page) ferme la bulle ; Échap aussi, d'où qu'on soit.
  document.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse'&&tip.classList.contains('on')&&!h.contains(e.target))cache()},true);
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&tip.classList.contains('on'))cache()},true);
  // Au clavier : la bulle sous l'élément (au-dessus s'il n'y a pas la place).
  var placeSous=function(el){var r=el.getBoundingClientRect(), tr=tip.getBoundingClientRect();
    var x=Math.min(innerWidth-tr.width-8,Math.max(8,r.left+r.width/2-tr.width/2)), y=r.bottom+8;
    if(y+tr.height>innerHeight-8)y=Math.max(8,r.top-tr.height-8);tip.style.transform='translate('+x+'px,'+y+'px)'};
  h.addEventListener('focusin',function(e){
    if(h._swsDoigt&&Date.now()-h._swsDoigt<800)return;
    var el=e.target.closest&&e.target.closest('[data-st]');if(!el)return;
    if(h._swsRetour===el){h._swsRetour=null;return}
    if(!h._swsClav&&h._swsPtr&&Date.now()-h._swsPtr<1000)return;
    montre(el,'clavier');placeSous(el);
  });
  h.addEventListener('focusout',function(e){if(cur&&e.target.closest&&e.target.closest('[data-st]')===cur)cache()});
  // Un défilement qui emporte l'élément ferme la bulle ; l'élément qui a le focus clavier garde la sienne, qui le suit ; la bulle
  // d'un viseur (la courbe) se ferme quand la page défile, sauf au clavier.
  document.addEventListener('scroll',function(e){var t=e.target, doc=t===document||t===document.documentElement;
    if(!cur){if(doc&&tip.classList.contains('on')&&!(h._swsClav&&h.contains(document.activeElement)))tip.classList.remove('on');return}
    if(!(doc||!t.contains||t.contains(cur)))return;
    if(h._swsClav&&cur===document.activeElement&&cur.isConnected){var r=cur.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight){placeSous(cur);return}}
    cache()},true);
  // Le clavier ou le pointeur : le dernier qui a servi (une touche efface le « dernier toucher »).
  document.addEventListener('keydown',function(){h._swsClav=1;h._swsDoigt=0},true);
  document.addEventListener('pointerdown',function(){h._swsClav=0;h._swsPtr=Date.now()},true);
  h.addEventListener('scroll',function(e){var t=e.target;if(t&&t.nodeType===1&&t.matches('[data-st2-rail],.st2-nav-in'))swsOmbres(t)},true);
  // (une liste ouverte se ferme quand la largeur change ; pas quand seule la hauteur bouge — au téléphone, la barre d'adresse qui
  // se replie en défilant dans une feuille)
  var largeur=innerWidth;
  window.addEventListener('resize',function(){var x=document.getElementById('sws');if(x&&x.offsetParent){swsOmbresTout(x);swsNavMarquer(SWS_COUR);if(innerWidth!==largeur)swsPopFermer(true)}largeur=innerWidth},{passive:true});
  var rq=0;
  window.addEventListener('scroll',function(){if(rq)return;rq=requestAnimationFrame(function(){rq=0;var x=document.getElementById('sws');if(!x||!x.offsetParent)return;swsColle();swsSuivre();swsDockSuivre()})},{passive:true});
  // Le clavier : les groupes radio (la flèche choisit) ; Entrée sur ce qui porte un terme ouvre sa fiche (Espace aussi, sur un terme
  // seul, role=button).
  h.addEventListener('keydown',function(e){
    var t=e.target;
    if((e.key==='Enter'||e.key===' ')&&t&&t.matches&&t.matches('[data-st]')&&t.tagName!=='BUTTON'&&(e.key==='Enter'||t.getAttribute('role')==='button')&&st2DefCible(t)){e.preventDefault();fiche(t);return}
    var r=t.closest&&t.closest('[role=radiogroup] [role=radio]');
    if(r&&h.contains(r)){
      var L=[].slice.call(r.parentNode.querySelectorAll('[role=radio]')), k=L.indexOf(r);
      var q=e.key==='ArrowRight'||e.key==='ArrowDown'?k+1:e.key==='ArrowLeft'||e.key==='ArrowUp'?k-1:e.key==='Home'?0:e.key==='End'?L.length-1:null;
      // le focus suit le choix (le rendu qui suit le rend au bouton choisi)
      if(q==null)return;e.preventDefault();q=Math.max(0,Math.min(L.length-1,q));if(q!==k){L[q].focus({preventScroll:true});L[q].click()}
    }
  });
  // Les clics : la fiche d'un terme, la période, le filtre, le sommaire, les liens vers un bloc, les détails, les actions.
  h.addEventListener('click',function(e){
    // La fiche du dictionnaire : au doigt, le second toucher du même élément ; à la souris, un clic sur le mot souligné (ou la
    // pastille qui porte le terme). Le premier toucher n'a montré que la bulle.
    var dc=e.target.closest&&e.target.closest('[data-st]');
    if(dc&&h.contains(dc)&&dc.tagName!=='BUTTON'&&st2DefCible(dc)){
      if(h._swsDoigt&&Date.now()-h._swsDoigt<1500){if(h._swsDeja){fiche(dc);return}}
      else if(e.target.closest('[data-def]')){fiche(dc);return}
    }
    var b=e.target.closest&&e.target.closest('[data-per],[data-pas],[data-nav],[data-rub],[data-aller],[data-det],[data-sws-act]');if(!b||!h.contains(b))return;
    if(b.disabled)return;
    if(b.hasAttribute('data-per')){swsPer(b.getAttribute('data-per'));return}
    if(b.hasAttribute('data-pas')){swsPas(b.getAttribute('data-pas'));return}
    if(b.hasAttribute('data-det')){swsDetBascule(b);return}
    if(b.hasAttribute('data-nav')){cache();swsOnglet(b.getAttribute('data-nav'));return}
    if(b.hasAttribute('data-rub')){cache();swsOnglet(b.getAttribute('data-rub'),{bloc:b.getAttribute('data-aller')||''});return}
    if(b.hasAttribute('data-aller')){swsFlash(b.getAttribute('data-aller'));return}
    var a=b.getAttribute('data-sws-act');
    if(a==='filtre'){cache();swsPopOuvrir(b);return}
    if(a==='somm'||a==='per'){cache();swsPopOuvrir(b,a);return}
    if(a==='regle'){swsRegle(+b.getAttribute('data-i'),b);return}
    if(a==='ouvrir'){swsOuvrirPosition();return}
    if(a==='cockpit'){if(typeof switchView==='function')switchView('home');return}
    if(a==='tous'){swsFiltre('tous');return}
  });
}
// « Ouvrir une position » : le carnet du cockpit, puis la feuille.
function swsOuvrirPosition(){
  if(typeof swAller==='function')swAller('pos');
  setTimeout(function(){if(typeof swPosOuvrir==='function')swPosOuvrir()},260);
}

/* ══════════ 6. La barre de pilotage ══════════
   À l'ordinateur : le titre et « Mes positions · Le marché », « Réel · Démo », la période et le filtre des comptes, puis le
   sommaire collé qui suit la lecture. Au téléphone (cahier §2.1, §7.1 et §11.2 : la forme de « Mes trades », par des classes du
   Swing) : l'en-tête (le titre, « Mes positions · Le marché », « Réel · Démo », « Tous tes comptes ▾ ») défile avec la page ;
   une seule rangée collée (.sws-dk2 : la partie lue ▾ et la période ▾, chacune sa feuille au bas de l'écran) s'efface quand on
   lit vers le bas (swsDockSuivre). Plus aucun rail qui défile à l'horizontale dans la barre. */
function swsPerNom(D){for(var i=0;i<SWS_PERS.length;i++)if(SWS_PERS[i][0]===D.B.code)return SWS_PERS[i][1];return SWS_PERS[0][1]}
function swsBarreHTML(D,mob){
  var n=D.L.length;
  var cov0=(n?a2Plur(n,'position')+' clôturée'+(n>1?'s':''):'Aucune position clôturée')+' · '+a2E(swsFiltreTxt(D))+' · sur la date de clôture';
  var tipM=swsTip('<div class="a2-tt-h"><b>Mode Swing</b></div><div>Les statistiques de tes positions, sur leur date de clôture. Tes séances de scalping se lisent en mode Scalping.</div><em>'+cov0+'</em>');
  // « Mes positions · Le marché » (outils/stats/marche-page.js) : la bulle du mode Swing passe sur « Mes positions » (la
  // pastille « Swing » laisse sa place pour que la période tienne sur la ligne).
  var vue=typeof stmVueSegHTML==='function'?stmVueSegHTML().replace('data-stm-vue="trades"','data-stm-vue="trades"'+tipM):'';
  var tete='<div class="st2-b-g"><div class="st2-b-t"><h1 class="st2-t">Statistiques</h1>'+(vue||'<span class="st2-ajour ap-badge sws-mode"'+tipM
    +' tabindex="0">'+swsIco('swing')+'<span>Swing</span></span>')+'</div><p class="st2-cov0 st2-sr">'+cov0+'</p></div>';
  var filtre=swsFiltreBtnHTML(D);
  // Le sélecteur « Réel · Démo » (seulement pour qui a un compte démo) : devant la période ; au téléphone, dans l'en-tête.
  var seg=swsMondeSeg();
  if(mob){
    var so=swsSommDe(SWS_COUR)||SWS_SOMM[0], pn=swsPerNom(D);
    return '<header class="st2-tete sws-tete">'+tete+seg+filtre+'</header>'
      +'<div class="st2-dock sws-dk2"><div class="st2-barre sws-dk-r" data-carre>'
      +'<button type="button" class="sws-dk-b sws-dk-somm" data-sws-act="somm" aria-haspopup="listbox" aria-expanded="false" aria-label="'+a2E('Sommaire : '+so.tab+'. Aller à une autre partie')+'">'
      +'<span class="sws-dk-i" aria-hidden="true">'+st2Ico(so.ico)+'</span><span class="sws-dk-l">'+so.tab+'</span><i class="sws-cf-ch" aria-hidden="true"></i></button>'
      +'<button type="button" class="sws-dk-b sws-dk-per" data-sws-act="per" aria-haspopup="listbox" aria-expanded="false" aria-label="'+a2E('Période : '+pn+'. Changer de période')+'">'
      +'<span class="sws-dk-l">'+pn+'</span><i class="sws-cf-ch" aria-hidden="true"></i></button></div></div>';
  }
  var rail='<div class="a2-rail st2-per sws-per" role="radiogroup" aria-label="Période">'+SWS_PERS.map(function(p){var on=D.B.code===p[0];
    return '<button type="button" role="radio" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'"'+(on?' class="on"':'')+' data-per="'+p[0]+'">'+p[1]+'</button>'}).join('')+'</div>';
  var nav='<nav class="st2-nav" aria-label="Sommaire des statistiques swing" data-carre><div class="st2-nav-in" data-carre>'+swsNavHTML(D)+'</div></nav>';
  return '<div class="st2-dock"><div class="st2-barre" data-carre><div class="st2-b1">'+tete+'<div class="sws-b2">'+seg+'<div class="st2-b-r" data-carre data-st2-rail>'+rail+'</div>'+filtre+'</div></div>'+nav+'</div></div>';
}
function swsMondeSeg(){return typeof jdMondeSegHTML==='function'?jdMondeSegHTML('stats',{cls:'sws-monde'}):''}
function swsNavHTML(D){
  var h='<i class="st2-nav-pil" aria-hidden="true"></i>';
  swsSommVu(D).forEach(function(s){
    var on=s.id===SWS_COUR, V=swsRubDe(s.id)?swsRubVerdict(D,s.id):null;
    h+='<button type="button" data-nav="'+s.id+'" aria-controls="'+s.cible+'"'+(on?' class="on" aria-current="true"':'')
      +' aria-label="'+a2E(s.tab+(V?' : '+V.court:''))+'">'+st2Ico(s.ico)+'<span class="st2-nav-l">'+s.tab+'</span><span class="st2-nav-c" aria-hidden="true">'+s.court+'</span></button>';
  });
  return h;
}
// La réponse courte de l'essentiel, dans la feuille du sommaire (« +$7,960 · tu progresses »).
function swsVerdictCourt(D){return D.periodeVide||D.vierge?'rien sur la période':st2M(D.S.net,true)+' · '+st2Min(swsVerdict(D).titre).replace(/\.$/,'')}
// Le filtre des comptes : un bouton, puis une liste maison (listbox).
function swsFiltreLogo(o,cls){
  if(o.k==='tous')return '<span class="sws-po-i'+(cls?' '+cls:'')+'" aria-hidden="true">'+swsIco('swing')+'</span>';
  if(o.k==='hors')return '<span class="sws-po-i'+(cls?' '+cls:'')+'" aria-hidden="true">'+swsIco('hors')+'</span>';
  return (o.firme&&typeof fLogo==='function'?fLogo(o.firme,'sws-po-lg'+(cls?' '+cls:'')):'')||'<span class="sws-po-i'+(cls?' '+cls:'')+'" aria-hidden="true">'+st2Ico('compte')+'</span>';
}
function swsFiltreBtnHTML(D){
  var o=D.opts.filter(function(x){return x.k===D.k})[0]||D.opts[0];
  return '<button type="button" class="sws-cf" id="sws-cf" data-sws-act="filtre" aria-haspopup="listbox" aria-expanded="false" aria-label="'+a2E('Comptes : '+o.lib+'. Choisir les comptes')+'">'
    +swsFiltreLogo(o)+'<span class="sws-cf-l">'+a2E(o.lib)+'</span><i class="sws-cf-ch" aria-hidden="true"></i></button>';
}
/* Les listes maison (.jd-cf-pop, role=listbox ; au téléphone, des feuilles au bas de l'écran) : les comptes (le filtre), et, au
   téléphone, le sommaire (chaque partie, sa réponse courte, une coche sur la partie lue) et la période. */
function swsPopOuvrir(btn,quoi){
  quoi=quoi||'comptes';
  var deja=document.getElementById('sws-pop');if(deja){var q0=deja._quoi;swsPopFermer();if(q0===quoi)return}
  var D=window._swsD;if(!D)return;
  var ok=typeof jdSF==='function'?jdSF('checkmark'):'', html='';
  if(quoi==='somm'){
    html='<div class="sws-po-g" role="presentation">Aller à</div>'+swsSommVu(D).map(function(s){
      var on=s.id===SWS_COUR, V=s.id==='verdict'?swsVerdictCourt(D):swsRubDe(s.id)?swsRubVerdict(D,s.id).court:'';
      return '<button type="button" role="option" class="sws-po sws-po-s" aria-selected="'+on+'" data-nav="'+s.id+'" tabindex="-1"><span class="sws-po-i" aria-hidden="true">'+st2Ico(s.ico)+'</span>'
        +'<span class="sws-po-t"><b>'+s.tab+'</b>'+(V?'<em>'+a2E(V)+'</em>':'')+'</span><i class="sws-po-ok" aria-hidden="true">'+(on?ok:'')+'</i></button>'}).join('');
  }else if(quoi==='per'){
    html='<div class="sws-po-g" role="presentation">Période</div>'+SWS_PERS.map(function(p){var on=D.B.code===p[0];
      return '<button type="button" role="option" class="sws-po sws-po-p" aria-selected="'+on+'" data-per="'+p[0]+'" tabindex="-1"><span class="sws-po-t"><b>'+p[1]+'</b></span><i class="sws-po-ok" aria-hidden="true">'+(on?ok:'')+'</i></button>'}).join('');
  }else{
    var grp={challenge:'Challenges',funded:'Financés',live:'Live'}, der='';
    D.opts.forEach(function(o){
      var g=o.k==='tous'||o.k==='hors'?'':o.ph;
      if(g&&g!==der){html+='<div class="sws-po-g" role="presentation">'+grp[g]+'</div>';der=g}
      if(o.k==='hors'&&der!=='hors'){html+='<div class="sws-po-g" role="presentation">Ailleurs</div>';der='hors'}
      var on=o.k===D.k, sub=o.n?a2Plur(o.n,'position')+' · <b class="'+st2Sgn(o.net)+'">'+st2M(o.net,true)+'</b>':'aucune position '+a2E(D.B.sur);
      if(o.etat==='blown')sub+=' · cramé';else if(o.etat==='passed')sub+=' · validé';
      html+='<button type="button" role="option" class="sws-po" aria-selected="'+on+'" data-k="'+a2E(o.k)+'" tabindex="-1">'+swsFiltreLogo(o)
        +'<span class="sws-po-t"><b>'+a2E(o.lib)+'</b><em>'+sub+'</em></span><i class="sws-po-ok" aria-hidden="true">'+(on?ok:'')+'</i></button>';
    });
  }
  var pop=document.createElement('div');
  pop.id='sws-pop';pop.className='sws-pop jd-cf-pop'+(quoi!=='comptes'?' sws-pop-'+quoi:'');pop.setAttribute('role','listbox');pop._quoi=quoi;
  pop.setAttribute('aria-label',quoi==='somm'?'Sommaire des statistiques swing':quoi==='per'?'Période':'Les comptes de tes statistiques');pop.setAttribute('data-casse','non');
  pop.innerHTML=html;
  document.body.appendChild(pop);
  pop._btn=btn;btn.setAttribute('aria-expanded','true');
  if(!swsMobile()){
    var r=btn.getBoundingClientRect(), w=pop.offsetWidth;
    pop.style.left=Math.max(8,Math.min(innerWidth-w-8,r.right-w))+'px';pop.style.top=(r.bottom+8)+'px';
    pop.style.maxHeight=Math.max(220,innerHeight-r.bottom-24)+'px';
  }
  pop.addEventListener('click',function(e){var b=e.target.closest('.sws-po');if(b)swsPopChoix(b)});
  pop.addEventListener('keydown',function(e){
    var l=[].slice.call(pop.querySelectorAll('.sws-po')), i=l.indexOf(document.activeElement);
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();swsPopFermer();return}
    if(e.key==='Tab'){swsPopFermer(true);return}
    var j=e.key==='ArrowDown'?i+1:e.key==='ArrowUp'?i-1:e.key==='Home'?0:e.key==='End'?l.length-1:null;
    if(j!=null&&l.length){e.preventDefault();l[Math.max(0,Math.min(l.length-1,j))].focus()}
  });
  var dehors=function(e){if(!pop.contains(e.target)&&e.target!==btn&&!btn.contains(e.target))swsPopFermer(true)};
  setTimeout(function(){document.addEventListener('pointerdown',dehors,true)},0);
  pop._dehors=dehors;
  var f=pop.querySelector('.sws-po[aria-selected="true"]')||pop.querySelector('.sws-po');if(f)f.focus({preventScroll:true});
}
function swsPopFermer(sansFocus){
  var pop=document.getElementById('sws-pop');if(!pop)return;
  if(pop._dehors)document.removeEventListener('pointerdown',pop._dehors,true);
  var b=pop._btn;pop.remove();
  if(b&&b.isConnected){b.setAttribute('aria-expanded','false');if(!sansFocus)b.focus()}
}
// Une ligne choisie : une partie (le sommaire y mène), une période, un compte. Le focus revient à son bouton.
function swsPopChoix(b){
  if(b.hasAttribute('data-nav')){swsPopFermer(true);var S=swsSommDe(b.getAttribute('data-nav'));if(S)swsAller(S.cible);
    var sb=document.querySelector('#sws .sws-dk-somm');if(sb)sb.focus({preventScroll:true});return}
  if(b.hasAttribute('data-per')){swsPopFermer(true);swsPer(b.getAttribute('data-per'));
    var pb=document.querySelector('#sws .sws-dk-per');if(pb)pb.focus({preventScroll:true});return}
  swsPopChoisir(b.getAttribute('data-k'));
}
function swsPopChoisir(k){
  swsPopFermer(true);
  swsFiltre(k);
  var b=document.getElementById('sws-cf');if(b)b.focus({preventScroll:true});
}

/* ══════════ 7. L'essentiel : le pupitre ══════════ */
/* Le verdict (cahier §3.4 et §11.2 : la règle de st2Verdict, en positions) se juge sur les chiffres posés sous lui — le P&L
   réalisé (N face à N0 : un fait, max($50, 5 %)), le chiffre 1, « Une position en moyenne » en R (une affirmation : « mieux /
   moins bien par position » seulement si l'écart des R tient, swsTientR) et le nombre de positions (la couverture, « (N avant) »).
   Sans jumelle (ou moins de 3 positions avant), il dit ce que la période a fait ; quand la jumelle a moins de 10 positions avec
   un R, une position ne se compare pas. En « Depuis le début » : la même table sur tes 30 derniers jours face aux 30 d'avant.
   Sa phrase (aux valeurs des tuiles) et ce qui a le plus bougé vont dans la bulle du titre (ⓘ). Rend {titre, phrase, bouge, cls,
   ligne, rien}. */
function swsVerdict(D){return D._vd||(D._vd=swsVerdict0(D))}
function swsVerdict0(D){
  var B=D.B, tout=B.code==='tout', S=D.S, c=D.c, c0=D.c0;
  var r={titre:'',phrase:'',bouge:'',cls:'tient',ligne:'',rien:''};
  var bilan=function(E){return st2M(E.net,true)+' en '+a2Plur(E.n,'position')+', '+a2Plur(E.nG,'gagnante')+'.'};
  var sens=function(E){return E.net>0.005?'Tu gagnes.':E.net<-0.005?'Tu perds.':'À l’équilibre.'};
  // Depuis le début, sans position ces 30 derniers jours : le bilan de toute l'histoire.
  if(tout&&!c){r.titre=sens(S);r.phrase=bilan(S)+' Aucune position clôturée ces 30 derniers jours.';return r}
  if(tout)r.ligne='Sur tes 30 derniers jours';
  var n0=c0?c0.n:0;
  if(n0<SWS_COURT){r.cls='premiere';r.titre=sens(c);r.phrase=bilan(c);r.rien=n0?'Rien à comparer : '+a2Plur(n0,'position')+' avant':'Rien à comparer';return r}
  var dN=st2DeltaR(c.net,c0.net,1,50,ST2_RD.usd), eN=dN.etat==='mieux'||dN.etat==='moins'?dN.etat:'egal';
  var Nr=st2R(c.net), N0r=st2R(c0.net), Dd=st2M(Math.abs(Nr-N0r));
  var e=c.esp, e0=c0.esp, X=swsR(e), Y=swsR(e0), n=c.n, nR0=c0.nR||0, cmp='('+X+' contre '+Y+')';
  // L'écart par position : les R de la période face à ceux de la jumelle (10 positions avec un R de chaque côté).
  var imp=e==null||e0==null||nR0<SWS_SEUIL, eE='egal';
  if(!imp){
    r.Re=swsTientR(c.L.filter(function(x){return swNum(x.R)}),c0.L.filter(function(x){return swNum(x.R)}),1);
    if(st2Passe(r.Re))eE=r.Re.d>0?'mieux':'moins';
  }
  r.dN=eN;r.dE=imp?'impossible':eE;
  var vb=function(x){return x>=0?'te rapporte':'te coûte'};
  var plus=function(x){return x>=0?'te rapporte plus':'te coûte moins'}, moins=function(x){return x>=0?'te rapporte moins':'te coûte plus'};
  var pris='tu as clôturé '+n+' positions contre '+n0;
  if(imp){
    r.titre=eN==='mieux'?'Tu progresses.':eN==='moins'?'Tu recules.':'Tu tiens ton niveau.';
    r.phrase=(eN==='egal'?'Ton P&L tient':'Ton P&L '+(Nr>N0r?'monte':'baisse')+' de '+Dd)+' ; avant, trop peu de positions avec un stop ('+nR0+') pour comparer une position.';
  }else if(eN==='egal'){
    r.titre='Tu tiens ton niveau.';
    r.phrase=eE==='egal'?'Ton P&L tient, et une position '+vb(e)+' à peu près autant qu’avant '+cmp+'.'
      :'Ton P&L tient ; une position '+(eE==='mieux'?plus(e):moins(e))+' qu’avant ('+X+' contre '+Y+', '+a2Plur(n,'position')+').';
  }else if(eE==='egal'){
    r.titre=eN==='mieux'?'Tu progresses.':'Tu recules.';
    r.phrase='Ton P&L '+(eN==='mieux'?'monte':'baisse')+' de '+Dd+' : '+pris+', et une position '+vb(e)+' à peu près autant qu’avant '+cmp+'.';
  }else if(eN===eE){
    r.titre=eN==='mieux'?'Tu progresses.':'Tu recules.';
    r.phrase='Une position '+(eE==='mieux'?plus(e):moins(e))+' qu’avant ('+X+' contre '+Y+', '+a2Plur(n,'position')+').';
  }else if(eN==='moins'){
    r.titre='Mieux par position, moins bien au total.';
    r.phrase='Chaque position '+plus(e)+' '+cmp+', mais tu en as clôturé '+n+' contre '+n0+'.';
  }else{
    r.titre='Mieux au total, moins bien par position.';
    r.phrase=e<0&&n<n0?'Tu perds moins parce que tu clôtures moins de positions ('+n+' contre '+n0+') ; chaque position '+moins(e)+' '+cmp+'.'
      :'Ton P&L monte parce que '+pris+' ; chaque position '+moins(e).replace(/^te /,'')+' '+cmp+'.';
  }
  r.cls=r.titre==='Tu progresses.'?'progresse':r.titre==='Tu recules.'?'recule':'tient';
  // Ce qui a le plus bougé parmi les autres chiffres clés, à leurs noms et à leurs valeurs (les tuiles comparent 10 positions au
  // moins de chaque côté).
  var L=[];
  if(c.n>=SWS_SEUIL&&c0.n>=SWS_SEUIL){
    if(c.pf!=null&&c0.pf!=null&&isFinite(c.pf)&&isFinite(c0.pf)){var dP=st2DeltaR(c.pf,c0.pf,1,0.1,ST2_RD.x);if(dP.etat==='mieux'||dP.etat==='moins')L.push({rel:Math.abs(c.pf-c0.pf)/Math.max(Math.abs(c0.pf),1e-6),t:'Profit factor : de '+st2Pf(c0.pf)+' à '+st2Pf(c.pf)+'.'})}
    if(c.taux!=null&&c0.taux!=null){var dT=st2DeltaR(c.taux,c0.taux,1,2,ST2_RD.pct);if(dT.etat==='mieux'||dT.etat==='moins')L.push({rel:Math.abs(c.taux-c0.taux)/Math.max(Math.abs(c0.taux),1e-6),t:'Positions gagnantes : de '+st2Pct(c0.taux)+' à '+st2Pct(c.taux)+'.'})}
    var dD=st2DeltaR(-c.dd,-c0.dd,1,50,ST2_RD.usd);if(dD.etat==='mieux'||dD.etat==='moins')L.push({rel:Math.abs(c.dd-c0.dd)/Math.max(c0.dd,1e-6),t:'Plus grosse baisse : de '+(c0.dd?st2M(-c0.dd):'$0')+' à '+(c.dd?st2M(-c.dd):'$0')+'.'});
  }
  L.sort(function(a,b){return b.rel-a.rel});
  if(L.length)r.bouge=L[0].t;
  return r;
}
function swsVerdictHTML(D){
  var B=D.B, L=D.L, S=D.S, tout=B.code==='tout', ton=D.periodeVide?'nul':st2Ton(S.net), c=D.c, c0=D.c0, n=L.length;
  // (finition, 1er novembre 2026) le mot géant prend la place de celui de « Mes trades » (.bas : en bas de la colonne de gauche,
  // coupé par le bord, caché au téléphone) — derrière la courbe, il se lisait comme un graphique
  var motP=st2MotPer(B), fond='<span class="st2-s-mot bas" aria-hidden="true" style="--n:'+Math.max(4,motP.length)+'">'+a2E(motP)+'</span>';
  var V=D.periodeVide?null:swsVerdict(D);
  // Une seule pastille d'échantillon (cahier §2.2) : « Historique court » (moins de 10 positions : les écarts se taisent), ou
  // « Rien à comparer » (la jumelle a moins de 3 positions).
  var past='';
  if(n&&n<SWS_SEUIL)past=st2Pastille('Historique court',a2Plur(n,'position')+' seulement '+B.sur+'.','Le verdict dit ce que la période a fait ; les écarts se liront à '+SWS_SEUIL+' positions.');
  else if(V&&V.rien)past=st2Pastille(V.rien,(tout?'Tes 30 jours d’avant':st2Cap(B.prec.lib))+' : '+(c0&&c0.n?a2Plur(c0.n,'position')+', pas de quoi comparer.':'aucune position.'),'Le verdict dit ce que la période a fait.');
  var lab='<div class="st2-s-lab"><span>P&amp;L réalisé · '+(tout?'depuis le début':a2E(B.titre))+'</span>'
    +(D.monde==='demo'?'<span class="st2-court ap-badge dmo-pil"'+swsTip('<div class="a2-tt-h"><b>Démo</b></div><div>Les positions de tes comptes démo seulement : ton entraînement, sans argent réel. Tes comptes réels se lisent en « Réel ».</div>')+' tabindex="0">Démo</span>':'')+past+'</div>';
  // La couverture : les positions clôturées et celles d'avant (le verdict se comprend sans ouvrir sa bulle), les comptes.
  var avT=!tout&&B.prec&&c0&&c0.n?'<em class="st2-cov-av"> ('+c0.n+' avant)</em>':'';
  var cov='<p class="st2-cov"><span>'+st2Ico('pile')+a2Plur(n,'position')+' clôturée'+(n>1?'s':'')+avT+'</span>'
    +'<span>'+st2Ico('compte')+(D.k==='tous'?a2Plur(D.nC,'compte')+(D.nH?' · '+D.nH+' hors compte':''):a2E(swsFiltreTxt(D)))+'</span>'
    +(D.copies?'<span class="st2-cop"'+swsTip('<div class="a2-tt-h"><b>Sur plusieurs comptes</b></div><div>'+a2Plur(D.copies,'position')+' copiée'+(D.copies>1?'s':'')+' sur plusieurs comptes : l’argent additionne chaque compte ; le R et les gagnantes comptent chaque position une fois.</div>')+' tabindex="0">'+st2Ico('lien')+'sur plusieurs comptes</span>':'')+'</p>';
  if(D.periodeVide){
    var sansK=D.k!=='tous'&&!D.Lk.length;
    return '<section class="st2-salle t-nul vide" id="sws-verdict" aria-labelledby="sws-verdict-q sws-verdict-t" data-carre><span class="st2-sr" id="sws-verdict-q">Où j’en suis ?</span>'
      +'<div class="st2-s-c">'+fond+'<div class="st2-s-g">'+lab+'<div class="st2-net nul">$0</div>'
      +'<h2 id="sws-verdict-t" class="st2-ve-v premiere">'+(sansK?'Aucune position clôturée · '+a2E(swsFiltreTxt(D)):'Rien '+B.sur)+'</h2>'
      +'<div class="a2-vide st2-vide-p"><span>'+(sansK?'Ce filtre n’a encore aucune position clôturée.':'Aucune position clôturée sur cette période.')+'</span>'
      +'<div class="st2-vide-b">'+(sansK?'<button type="button" class="a2-btn" data-sws-act="tous">Tous tes comptes</button>':'<button type="button" class="a2-btn" data-per="tout">Depuis le début</button>'+(B.code!=='30j'?'<button type="button" class="a2-btn" data-per="30j">Les 30 derniers jours</button>':''))+'</div></div>'
      +'</div><div class="st2-s-d"><div class="st2-sc vide"><span>'+st2Ico('courbe')+'Aucune position clôturée '+B.sur+'</span></div><div class="st2-cb vide" aria-hidden="true"></div></div></div></section>';
  }
  var txt=V.titre, cls=V.cls, phr=(V.phrase+(V.bouge?' '+V.bouge:'')).trim();
  var net='<div class="st2-net st2-compte '+st2Sens(S.net)+'" data-v="'+S.net.toFixed(2)+'" data-f="usds">'+st2M(S.net,true)+'</div>';
  // L'écart à la jumelle et sa valeur (« ▲ +$6,628 face aux 30 jours d'avant (+$1,332) ») ; en « Depuis le début », tes 30
  // derniers jours.
  var chip;
  if(tout)chip=c?'<span class="st2-s-cmp neutre">30 derniers jours : <b class="'+st2Sgn(c.net)+'">'+st2M(c.net,true)+'</b></span>':'';
  else if(!c0)chip='<span class="st2-s-cmp neutre">Rien sur '+B.prec.lib+'</span>';
  else if(D.court)chip='<span class="st2-s-cmp neutre">'+st2Cap(B.prec.lib)+' : '+a2Plur(c0.n,'position')+' seulement</span>';
  else{var dN=st2DeltaR(S.net,c0.net,1,50,ST2_RD.usd);
    chip='<span class="st2-s-cmp '+(dN.etat==='mieux'||dN.etat==='moins'?dN.etat:'egal')+'"'+swsTip('<div class="a2-tt-h"><b>Face '+B.prec.aux+'</b></div><div>'+st2Cap(B.prec.lib)+' : '+st2M(c0.net,true)+' en '+a2Plur(c0.n,'position')+'.</div>')+' tabindex="0">'
      +st2DeltaHTML(dN,ST2_F.usd)+' <small>'+st2PqLab('face '+B.prec.aux+' ('+st2M(c0.net,true)+')')+'</small></span>'}
  var G=!tout&&D.L0&&D.L0.length?D.L0:null;
  var anD=String(L[0].iso).slice(0,4)!==String(L[n-1].iso).slice(0,4), jd=anD?st2Jour:st2JourCourt;
  var axe='<div class="st2-s-ax" aria-hidden="true"><span>'+jd(L[0].iso)+'</span><em>1 barre = 1 position</em><span>'+jd(L[n-1].iso)+'</span></div>';
  var leg='<div class="st2-sc-leg" aria-hidden="true"><span class="l t-'+ton+'"><i></i>'+(tout?'Toute ton histoire, cumulée':a2E(st2Cap(B.lib))+', cumulé'+(B.pl?'s':''))+'</span>'
    +(G?'<span class="g"><i></i>'+st2Cap(B.prec.lib)+' · '+st2M(swsSomme(G,function(x){return x.net}),true)+'</span>':'')+'</div>';
  // La forme simplifiée : le titre du verdict en vue, son ⓘ ; sa phrase dans sa bulle et lue par un lecteur d'écran.
  var vTip=phr?swsTip('<div class="a2-tt-h"><b>'+a2E(txt)+'</b></div><div>'+a2E(phr)+'</div>'):'';
  return '<section class="st2-salle t-'+ton+'" id="sws-verdict" aria-labelledby="sws-verdict-q sws-verdict-t" data-carre><span class="st2-sr" id="sws-verdict-q">Où j’en suis ?</span>'
    +'<div class="st2-s-c">'+fond+'<div class="st2-s-g">'+lab+net+chip
      +(V.ligne?'<p class="st2-ve-l">'+V.ligne+'</p>':'')
      +'<h2 id="sws-verdict-t" class="st2-ve-v '+cls+'">'+(vTip?'<span class="st2-tt-t"'+vTip+' tabindex="0">'+txt+st2Pq()+'</span>':txt)+'</h2>'
      +(phr?'<p class="st2-ve-p st2-sr">'+st2Nw(a2E(phr))+'</p>':'')+cov+'</div>'
    +'<div class="st2-s-d">'+leg+swsSalleCourbeHTML(D,G)+swsCodeHTML(D)+axe+'</div></div>'
    +swsKsHTML(D)+'</section>';
}
// La courbe du pupitre : le cumul des nets, position après position ; la jumelle en fantôme, à la même place relative.
function swsSalleCourbeHTML(D,G){
  var L=D.L, K=L.length, W=600, H=160;
  var X=function(i){return (i+.5)/K*W};
  var cum=0, pts=L.map(function(x,i){cum+=x.net;return {i:i,x:x,cum:cum}});
  var gv=[];if(G){var K0=G.length, c0=0;G.forEach(function(x,j){c0+=x.net;gv.push({r:(j+.5)/K0,v:c0})})}
  var vals=[0].concat(pts.map(function(q){return q.cum}),gv.map(function(g){return g.v}));
  var lo=Math.min.apply(null,vals), hi=Math.max.apply(null,vals), sp=(hi-lo)||1;lo-=sp*.1;hi+=sp*.14;sp=hi-lo;
  var Y=function(v){return (hi-v)/sp*H}, y0=Y(0);
  var d='M0 '+y0.toFixed(1)+pts.map(function(q){return ' L'+X(q.i).toFixed(1)+' '+Y(q.cum).toFixed(1)}).join('');
  var dec=jdDecoupeSigne([[0,0]].concat(pts.map(function(q){return [X(q.i),q.cum]})),y0,-40,H+40,5);
  var U='swss'+(window.SWS_UID=(window.SWS_UID||0)+1);
  var gh=gv.length?'<path class="gh" d="M0 '+y0.toFixed(1)+gv.map(function(g){return ' L'+(g.r*W).toFixed(1)+' '+Y(g.v).toFixed(1)}).join('')+'" vector-effect="non-scaling-stroke"/>':'';
  var svg='<svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" aria-hidden="true" data-carre>'
    +'<defs><clipPath id="'+U+'h">'+dec.g+'</clipPath><clipPath id="'+U+'b">'+dec.p+'</clipPath></defs>'
    +'<line class="z" x1="0" x2="'+W+'" y1="'+y0.toFixed(1)+'" y2="'+y0.toFixed(1)+'" vector-effect="non-scaling-stroke"/>'+gh
    +(dec.g?'<path class="ligne g" d="'+d+'" clip-path="url(#'+U+'h)" pathLength="1" vector-effect="non-scaling-stroke"/>':'')
    +(dec.p?'<path class="ligne p" d="'+d+'" clip-path="url(#'+U+'b)" pathLength="1" vector-effect="non-scaling-stroke"/>':'')+'</svg>';
  var vis=pts.map(function(q){
    var r=(q.i+.5)/K, g=null;for(var j=0;j<gv.length;j++){if(gv[j].r<=r+1e-9)g=gv[j].v;else break}
    if(gv.length&&g==null)g=0;
    return {x:r,y:Y(q.cum)/H,k:q.x.id,p:q.x,cum:q.cum,n:q.i+1,g:g};
  });
  window._swsSc={pts:vis,prec:G?D.B.prec.lib:''};
  var tous=pts.length<=46, dots='';
  pts.forEach(function(q,k){if(!tous&&k!==pts.length-1)return;
    dots+='<i class="st2-sc-pt '+st2Sens(q.cum)+' cache" data-iso="'+a2E(q.x.id)+'" style="left:'+((q.i+.5)/K*100).toFixed(2)+'%;top:'+(Y(q.cum)/H*100).toFixed(2)+'%;--q:'+k+'"></i>'});
  var aria='Ton P&L réalisé cumulé sur '+a2Plur(K,'position')+', '+st2M(D.S.net,true)+' : flèches pour passer d’une position à l’autre';
  return '<div class="st2-sc" tabindex="0" role="img" aria-label="'+a2E(aria)+'" data-carre>'+svg+'<i class="st2-sc-x" aria-hidden="true"></i>'+dots+'<i class="st2-sc-v" aria-hidden="true"></i></div>';
}
// Une barre pleine par position : au-dessus de zéro si elle gagne, en dessous si elle perd, un trait orange à zéro.
function swsCodeHTML(D){
  var L=D.L, mx=Math.max.apply(null,L.map(function(x){return Math.abs(x.net)}).concat([1e-9]));
  var html=L.map(function(x,i){
    var cl=x.net>0.005?'g':x.net<-0.005?'p':'z', h=cl==='z'?0:Math.max(8,Math.abs(x.net)/mx*100);
    return '<i class="'+cl+'" data-iso="'+a2E(x.id)+'" style="--h:'+h.toFixed(1)+'%;--q:'+i+'" tabindex="0"'+swsTip(swsPosTip(x))+' aria-label="'+a2E(swsPosLib(x)+', clôturée le '+st2Jour(x.iso)+', '+st2M(x.net,true))+'"></i>';
  }).join('');
  return '<div class="st2-cb'+(L.length>70?' dense':'')+'" role="group" aria-label="'+a2E('Une barre par position : au-dessus de zéro quand elle gagne, en dessous quand elle perd')+'" data-carre>'+html+'</div>';
}
/* Les quatre chiffres clés (cahier §2.2, §4.3, §11.2, aux mots du Swing) : une position en moyenne (en R : « +0,8 R », et en
   mots, « 0,8 fois ton risque de départ » ; sa définition, R), le profit factor (« $6.38 gagnés pour $1 perdu »), les positions
   gagnantes (l'anneau d'Activité, le pourcentage en blanc ; « 37 % pour ne pas perdre »), la plus grosse baisse (« reprise en 1
   position », « il reste $X à reprendre »). Chacun : son libellé souligné (sa bulle : la définition, puis la lecture pour ce
   trader), sa valeur, son étiquette en mots simples (32 caractères au plus), son écart et « avant : … » (§8 : en dollars et en R,
   la couleur de l'argent ; sans dollar, gris). Sous 10 positions, ou face à une période d'avant de moins de 10 positions, l'écart
   se tait (la pastille du pupitre dit pourquoi, la bulle aussi) ; sans période d'avant, « rien avant ». */
function swsKsHTML(D){
  var S=D.S, c=D.c, c0=D.c0, B=D.B, tout=B.code==='tout', peu=S.n<SWS_SEUIL, courtK=!!(c&&c0&&c0.n<SWS_SEUIL), tais={};
  var ligne=function(cle,sens,pl,rd,fmt,f,mode){
    var cur=c?c[cle]:null, prev=c0?c0[cle]:null;
    if(cle==='dd'){cur=c?-c.dd:null;prev=c0?-c0.dd:null}
    var d=st2DeltaR(cur,prev,sens,pl,rd,courtK), tait=peu||d.etat==='court'||d.etat==='vide';
    tais[cle]=!peu&&tait;
    if(!tout){if(tait)return '';if(d.etat==='nouveau')return '<span class="st2-av">rien avant</span>';
      return st2DeltaHTML(d,fmt,mode)+'<span class="st2-av"> · avant : '+f(c0)+'</span>'}
    return '<span class="st2-dl-p">30 derniers jours :</span> '+(c?'<b>'+f(c)+'</b>'+(d.etat==='nouveau'?'<span class="st2-av"> · rien avant</span>':tait?'':' '+st2DeltaHTML(d,fmt,mode)):'aucune position');
  };
  // La bulle d'un chiffre : la période d'avant seulement quand l'écart se tait (en vue, « avant : … » la dit déjà) ou en « Depuis
  // le début » (ce que compare la ligne du dessous).
  var avant=function(cle){
    if(tout)return '<em>Depuis le début. La ligne du dessous : tes 30 derniers jours, comparés aux 30 d’avant.</em>';
    if(!tais[cle])return '';
    return '<em>'+(c0?'Avant : '+a2Plur(c0.n,'position')+' seulement, trop peu pour comparer.':'Rien sur '+(B.prec?B.prec.lib:'la période d’avant')+'.')+'</em>'};
  var aConf=peu?', sur '+a2Plur(S.n,'position')+' : à confirmer.':'.';
  var fR=function(d){return (d>0?'+':'−')+swsRa(d)}, rd1=function(v){return Math.round(v*10)/10};
  // 1. Une position en moyenne (le R moyen) : le chiffre du verdict
  var es=S.esp, sansR=S.n-S.nR, num=es==null?'':swsRa(es).replace(/\sR$/,'');
  var lec1=es==null?'Aucune position avec un stop au départ : pas de R à moyenner.'
    :es>0.005?'Une position te rapporte <b class="st2-up">'+swsR(es)+'</b> en moyenne, sur '+a2Plur(S.nR,'position')+(peu?' : à confirmer.':'.')
    :es<-0.005?'Une position te coûte <b class="st2-dn">'+swsRa(es)+'</b> en moyenne, sur '+a2Plur(S.nR,'position')+(peu?' : à confirmer.':'.')
    :'Tes positions s’équilibrent en R, sur '+a2Plur(S.nR,'position')+(peu?' : à confirmer.':'.');
  var e1=es==null?'pas de R à moyenner':es>0.005?num+' fois ton risque de départ':es<-0.005?'perte de '+num+' fois ton risque':'ni gain ni perte, en R';
  var l1=ligne('esp',1,0.1,rd1,fR,function(x){return swsR(x.esp)},'argent');
  var k1=st2Cel('esp','esper','Une position en moyenne',es==null?'<b>—</b>':'<b class="st2-compte '+swsRCls(es)+'" data-v="'+es.toFixed(3)+'" data-f="r">'+swsR(es)+'</b>',
    l1,e1,'','<div class="a2-tt-h"><b>Une position en moyenne</b></div>'+avant('esp')+(sansR?'<div>'+a2Plur(sansR,'position')+' sans stop au départ n’'+(sansR>1?'ont':'a')+' pas de R.</div>':''),lec1,true,true,'r');
  // 2. Le profit factor : ce que tu gagnes pour $1 perdu
  var pf=S.pf, pfC=pf==null?'':pf===Infinity||pf>1.0001?'st2-up':pf<0.9999?'st2-dn':'st2-eq';
  // (finition : l'étiquette lit la valeur telle qu'elle s'affiche, comme « Mes trades »)
  var pfN=pf!=null&&isFinite(pf)?Number(st2Pf(pf).replace(/[\s\u202f\u00a0]/g,'').replace(',','.').replace('−','-')):pf;
  var lec2=pf==null?'Rien à mesurer sur la période.':pf===Infinity?'Aucune position perdante : rien à mettre en face des gains'+aConf
    :pf===0?'Aucune position gagnante'+aConf:'Pour $1 perdu, tu '+(pf<1?'ne gagnes que':'gagnes')+' <b>'+st2M(pfN)+'</b>'+aConf;
  var e2=pf==null?'rien à mesurer':pf===Infinity?'aucune perte':pf===0?'aucun gain':st2M(pfN)+' gagnés pour $1 perdu';
  var l2=ligne('pf',1,0.1,ST2_RD.x,ST2_F.nb,function(x){return st2Pf(x.pf)});
  var k2=st2Cel('pf','balance','Profit factor',pf!=null&&isFinite(pf)?'<b class="st2-compte '+pfC+'" data-v="'+pf.toFixed(6)+'" data-f="x">'+st2Pf(pf)+'</b>':'<b class="'+pfC+'">'+st2Pf(pf)+'</b>',
    l2,e2,'','<div class="a2-tt-h"><b>Profit factor</b></div>'+avant('pf')+(S.n?'<div>'+st2M(S.gains)+' gagnés, '+st2M(Math.abs(S.pertes))+' perdus, sur '+a2Plur(S.n,'position')+'.</div>':''),lec2,true,true,'pf');
  // 3. Les positions gagnantes, et la part qu'il en faut pour ne pas perdre avec ton gain et ta perte moyens en R
  var tx=S.taux||0, eq=S.eq, sOk=eq!=null&&isFinite(eq), mg=sOk?Math.round(tx)-Math.round(eq):null;
  var lec3=!S.n?'':!S.nG?'Aucune position gagnante sur la période'+aConf
    :!sOk?(S.pR==null?'Aucune perte en R : tu ne peux pas perdre avec ces montants'+aConf:'Rien à lire sans gain en R.')
    :peu?'Il en faut '+st2Pct(eq)+' pour ne pas perdre'+aConf
    :mg>=0?(mg?'<b>'+mg+' point'+(mg>1?'s':'')+'</b> au-dessus : il en faut '+st2Pct(eq)+' pour ne pas perdre.':'Pile ce qu’il te faut : '+st2Pct(eq)+' pour ne pas perdre.')
    :'Il t’en manque <b>'+(-mg)+' point'+(-mg>1?'s':'')+'</b> : il en faut '+st2Pct(eq)+' pour ne pas perdre.';
  var e3=!S.n?'rien à mesurer':!S.nG?'aucune position gagnante':sOk?st2Pct(eq)+' '+st2Def('swpnpp','pour ne pas perdre',true):S.pR==null?'aucune perte en R':'rien à mesurer';
  var z3=Math.max(0,S.n-S.nG-S.nP);
  var an3=S.n?st2Anneau([{v:S.nG,t:'pos'},{v:S.nP,t:'neg'},{v:z3,t:'ora'}],{ep:15,cls:'st2-k-an',anim:!swsCalme()&&SWS_MODE!==0}):'';
  var v3='<b class="st2-compte" data-v="'+tx.toFixed(2)+'" data-f="pct">'+st2Pct(S.taux)+'</b>';
  var l3=ligne('taux',1,2,ST2_RD.pct,ST2_F.pct,function(x){return st2Pct(x.taux)});
  var k3=st2Cel('reu','cible','Positions gagnantes',an3?'<span class="st2-k-r">'+an3+'<span class="st2-k-rv">'+v3+'</span></span>':v3,
    l3,e3,'','<div class="a2-tt-h"><b>Positions gagnantes · '+st2Pct(S.taux)+'</b></div>'+avant('taux')+(S.n?'<div>'+a2Plur(S.nG,'gagnante')+', '+a2Plur(S.nP,'perdante')+(z3?', '+z3+' à zéro':'')+'.</div>':''),lec3,true,true,
    ['swgag'].concat(sOk&&S.nG?['swpnpp']:[]));
  // 4. La plus grosse baisse : du plus haut du cumul de tes positions au creux qui suit, et ce qu'il a fallu pour la reprendre
  var P=S.rec.pire;
  var lec4=!P?'Aucune baisse '+B.sur+' : chaque position a fini au plus haut.'
    :(P.deI<0?'Du début de la période':'Après ta position du '+st2JourA(P.de.iso))+' jusqu’au '+st2JourA(P.bas.iso)+(P.finI>=0?', reprise en '+a2Plur(P.remontee,'position')+'.':'.');
  var e4=!P?'aucune baisse':P.finI>=0?'reprise en '+a2Plur(P.remontee,'position'):'il reste '+st2M(P.manque)+' à reprendre';
  var l4=ligne('dd',1,50,ST2_RD.usd,ST2_F.usd,function(x){return x.dd?st2M(-x.dd):'$0'});
  var k4=st2Cel('rec','recul','Plus grosse baisse',S.dd?'<b class="st2-compte st2-dn" data-v="'+(-S.dd).toFixed(2)+'" data-f="usd">'+st2M(-S.dd)+'</b>':'<b>$0</b>',
    l4,e4,'','<div class="a2-tt-h"><b>Plus grosse baisse</b></div>'+avant('dd'),lec4,true,true,'swbaisse');
  return '<dl class="st2-ks st2-ks4">'+k1+k2+k3+k4+'</dl>';
}
// Le viseur du pupitre : la position la plus proche, son cumul, la jumelle au même moment ; la barre survolée allume le
// même point. Flèches, Début, Fin au clavier.
function swsSalleViseur(h){
  var s=h.querySelector('#sws-verdict'), c=s&&s.querySelector('.st2-sc:not(.vide):not(.fant)'), V=window._swsSc;if(!c||!V||!V.pts.length)return;
  var P=V.pts, x=c.querySelector('.st2-sc-x'), pt=c.querySelector('.st2-sc-v'), cur=-1, lie='';
  var tip=function(){return document.getElementById('sws-tt')};
  var allume=function(k){if(lie===k)return;if(lie)s.querySelectorAll('[data-iso="'+lie+'"]').forEach(function(e){e.classList.remove('lie')});lie=k||'';
    if(k)s.querySelectorAll('[data-iso="'+k+'"]').forEach(function(e){e.classList.add('lie')});s.classList.toggle('lie-on',!!k)};
  var pose=function(i){var q=P[i];cur=i;c.classList.add('vise');x.style.left=(q.x*100)+'%';pt.style.left=(q.x*100)+'%';pt.style.top=(q.y*100)+'%';
    pt.className='st2-sc-v '+st2Sens(q.cum);allume(q.k)};
  var bulle=function(i,cx,cy){
    var q=P[i], t=tip();if(!t)return;var r=c.getBoundingClientRect(), p=q.p;
    t.innerHTML='<div class="a2-tt-h"><b>'+a2E(swsPosLib(p))+'</b></div><div>Position '+q.n+' · clôturée le '+st2JourA(p.iso)+'</div>'
      +'<div>Cumulé <b class="'+st2Sgn(q.cum)+'">'+st2M(q.cum,true)+'</b></div><div>Cette position '+st2M(p.net,true)+(swNum(p.R)?' · '+swsR(p.R):'')+'</div>'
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
  var idx={};P.forEach(function(q,i){idx[q.k]=i});
  s.querySelectorAll('.st2-cb i[data-iso]').forEach(function(b){
    var i=idx[b.getAttribute('data-iso')];if(i==null)return;
    b.onpointerenter=function(){pose(i)};b.onpointerleave=function(){c.classList.remove('vise');allume('')};
    b.onfocus=function(){pose(i)};b.onblur=function(){c.classList.remove('vise');allume('')};
  });
}

/* ══════════ 8. Le mot du coach : à faire, à garder ══════════ */
/* « Solide · 16 positions » / « À confirmer · 2 gagnantes » (cahier §4.2 : le nombre de cas et son unité) : la pastille de
   « Mes trades » (st2CtFiable), aux mots du Swing ; sa bulle dit ce que veut dire chaque niveau et ouvre la fiche « Échantillon ». */
function swsCtFiable(c){
  var niv=c.niveau||(c.fiable?'solide':'confirmer'), nb=a2Plur(c.n,c.u||'position');
  var lab=niv==='solide'?'Solide':niv==='surveiller'?'À surveiller':'À confirmer';
  var tip=c.niveau?(niv==='solide'?'Lu sur '+nb+', avec un écart net : assez pour s’y fier.':'Lu sur '+nb+' : l’écart est net, sur peu de cas. À revoir avec plus de positions.')
    :(niv==='solide'?'Lu sur '+nb+' : assez pour s’y fier.':'Lu sur '+nb+' : il en faut '+SWS_SEUIL+' pour s’y fier.');
  return '<span class="st2-fi ap-badge'+(niv==='solide'?' ok':'')+'" data-def="fiable"'+swsTip('<div class="a2-tt-h"><b>'+lab+'</b></div><div>'+tip+'</div>'+st2DefLigne('fiable',true))+' tabindex="0">'+lab+' · '+nb+'</span>';
}
function swsCtBouton(c,i){
  if(!c.regle)return '';
  if(st2RegleDeja(c.regle))return '<button type="button" class="a2-btn st2-deja" disabled>✓ Dans tes règles</button>';
  return '<button type="button" class="a2-btn st2-or" data-sws-act="regle" data-i="'+i+'">Ajouter à ma Discipline</button>';
}
function swsCtLien(c,lab){return c&&c.rub?'<button type="button" class="a2-lien st2-ct-lien" data-rub="'+c.rub+'" data-aller="'+(c.bloc||'')+'">'+(lab||'Voir la preuve')+a2Ico('fleche')+'</button>':''}
/* Le mot du coach (cahier §2.3, aux mots du Swing) : « À faire » avec sa pastille (le niveau et le nombre de cas), le geste, le
   chiffre et ce à quoi il se compare (ses deux moyennes et d'où vient le geste dans sa bulle, signalée par le ⓘ), la règle,
   « Ajouter à ma Discipline » (la seule action dorée) et « Voir la preuve ». Sans constat : « Aucune habitude ne te coûte
   nettement plus que les autres », sans action dorée. « À garder » seulement avec une force ; sans elle, « À faire » prend
   toute la largeur (plus de « Pas encore de force nette »). */
function swsFaireHTML(D){
  if(D.vierge||D.periodeVide)return '';
  var K=D.cts, f=swsAFaire(D), fo=K.forces[0], idx=function(c){return K.tous.indexOf(c)};
  var faire='<article class="st2-ct faire"><div class="st2-ct-t"><span class="st2-ct-i" aria-hidden="true">'+st2Ico('faire')+'</span><em>À faire à ta prochaine position</em>'+(f?swsCtFiable(f):'')+'</div>';
  if(f){
    var src=(f.type==='fuite'?'Elle vise ce qui te coûte le plus : ':'Elle vise ce que tes positions montrent : ')+a2E(st2Min(f.titre))+' ('+a2E(f.ech||a2Plur(f.n,'position'))+').';
    faire+='<div class="st2-ct-f"><b>'+st2Nw(a2E(f.action||f.titre))+'</b>'+st2CtFig(f,[src],true)+(f.regle?'<span class="st2-ct-r">'+st2Ico('bouclier')+'<span>Règle : '+a2E(f.regle)+'</span></span>':'')+'</div>'
      +'<p class="st2-ct-src st2-sr">'+src+'</p>'
      +'<div class="st2-ct-b">'+swsCtBouton(f,idx(f))+swsCtLien(f)+'</div>';
  }else{
    faire+='<div class="st2-ct-f"><b>Aucune habitude ne te coûte nettement plus que les autres '+D.B.sur+'.</b><span>Garde les mêmes réflexes à ta prochaine position : ton stop, ton plan écrit, ta cible.</span></div>'
      +'<div class="st2-ct-b">'+swsCtLien({rub:'exec',bloc:''},'Ton exécution')+'</div>';
  }
  faire+='</article>';
  var garder=fo?'<article class="st2-ct force"><div class="st2-ct-t"><span class="st2-ct-i" aria-hidden="true">'+st2Ico('force')+'</span><em>À garder</em>'+swsCtFiable(fo)+'</div>'
      +'<h3>'+st2Nw(a2E(fo.titre))+'</h3>'+st2CtFig(fo,[a2E(fo.preuve)],true)+'<p class="st2-ct-p st2-sr">'+st2Nw(a2E(fo.preuve))+'</p>'
      +'<div class="st2-ct-b">'+swsCtLien(fo)+'</div></article>':'';
  return '<section class="st2-faire" id="sws-faire" aria-labelledby="sws-faire-t"><h2 class="st2-sr" id="sws-faire-t">Le mot du coach : que faire à ta prochaine position ?</h2><div class="st2-faire-g'+(fo?'':' st2-faire-1')+'">'+faire+garder+'</div></section>';
}
// La règle de la bibliothèque du swing (son texte), sinon une phrase.
function swsRegleDesc(label){
  var out='';
  try{(typeof DSC_BIBLIO_SWING!=='undefined'?DSC_BIBLIO_SWING:[]).forEach(function(g){(g[2]||[]).forEach(function(p){if(p[0]===label)out=p[1]})})}catch(e){}
  return out||'Proposée par tes statistiques swing.';
}
// « Ajouter à ma Discipline » : une fenêtre maison, puis la règle du swing rejoint le bilan du soir (mode:'swing'), une fois.
async function swsRegle(i,btn){
  var D=window._swsD;if(!D)return;
  var c=D.cts.tous[i];if(!c||!c.regle)return;
  if(window._swsRegleEnCours||(btn&&btn.disabled))return;
  if(st2RegleDeja(c.regle))return;
  window._swsRegleEnCours=1;if(btn)btn.disabled=true;
  var oui=false;
  try{oui=await jdConfirmer({titre:'Ajouter cette règle à ta Discipline ?',texte:'« '+c.regle+' » apparaîtra chaque soir dans ton bilan, en mode Swing.',ok:'Ajouter'})}
  finally{window._swsRegleEnCours=0}
  if(!oui||st2RegleDeja(c.regle)){if(btn&&btn.isConnected)btn.disabled=false;return}
  var d=getUserData(), R=ensureRiskShape(d).risk, L=dscRegles();
  if(!Array.isArray(R.regles))R.regles=L;
  R.regles.push({id:dscId(),label:c.regle,desc:swsRegleDesc(c.regle),accounts:[],jours:[],mode:'swing'});
  // saveUserData redessine la page ouverte (st2Planifier → renderStats → swsRendre) : « ✓ Dans tes règles ». Un seul
  // rendu par cadre : l'appel de plus ne fait rien quand saveUserData l'a déjà demandé.
  await saveUserData(d);
  if(typeof st2Planifier==='function')st2Planifier();
  jdAlerte({titre:'Règle ajoutée',texte:'Tu la retrouveras dans Discipline, dans ton bilan du soir du mode Swing.',type:'ok'});
}

/* ══════════ 9. Les rubriques ══════════ */
function swsRubVerdict(D,id){
  D._rv=D._rv||{};if(D._rv[id])return D._rv[id];
  var B=D.B, S=D.S, n=D.L.length, r={ton:'vide',rep:'Rien '+B.sur+'.',court:'rien sur la période'};
  if(id==='argent'){var Ag=swsArg(D);return D._rv[id]=Ag?staVerdict(Ag):r}
  if(D.periodeVide)return D._rv[id]=r;
  var conf=n<SWS_SEUIL?' (à confirmer)':'';
  if(id==='gain'){
    // (finition, 1er novembre 2026) « Oui : +$7,960 sur 9 positions » redisait le pupitre : la réponse nomme ta meilleure et ta pire
    // semaine (ou mois), comme la carte des séances de « Mes trades »
    var Z=n>=2?swsSemLots(D):null, sl=function(o){return Z.mois?Z.libC(o).toLowerCase():Z.libC(o).replace(/^Semaine/,'semaine')};
    var uS=Z&&Z.mois?['Ton meilleur mois','ton pire']:['Ta meilleure semaine','ta pire'];
    if(!Z||Z.act.length<2)r={ton:st2Ton(S.net),rep:a2Plur(n,'position')+' clôturée'+(n>1?'s':'')+' '+B.sur+(Z&&Z.act.length===1?', sur une seule '+(Z.mois?'période':'semaine'):'')+'.',court:a2Plur(n,'position')};
    else{var rp='';
      if(Z.best)rp=uS[0]+' : <b class="st2-up">'+st2M(Z.best.net,true)+'</b> ('+sl(Z.best)+')';
      if(Z.pire)rp+=(rp?' ; '+uS[1]+' : ':st2Cap(uS[1])+(Z.mois?' mois':' semaine')+' : ')+'<b class="st2-dn">'+st2M(Z.pire.net,true)+'</b> ('+sl(Z.pire)+')';
      r={ton:st2Ton(S.net),rep:(rp||'Tes '+(Z.mois?'mois':'semaines')+' finissent à l’équilibre')+'.',court:Z.best?(Z.mois?'meilleur mois ':'meilleure semaine ')+st2M(Z.best.net,true):Z.pire?(Z.mois?'pire mois ':'pire semaine ')+st2M(Z.pire.net,true):'à l’équilibre'};
    }
  }
  else if(id==='edge'){
    if(S.esp==null)r={ton:'vide',rep:'Aucune position avec un stop au départ : ton edge en R ne se lit pas encore.',court:'pas de R à lire'};
    else if(n<3)r={ton:'vide',rep:'Trop peu de positions pour juger ton edge ('+n+') : il en faut 3 au moins, 10 pour s’y fier.',court:'trop tôt pour juger'};
    else if(S.esp>0.005)r={ton:'pos',rep:'<b>Ton edge est positif</b> : <b class="st2-up">'+swsR(S.esp)+'</b> par position sur '+a2Plur(n,'position')+', profit factor '+st2Pf(S.pf)+'.'+conf,court:'positif, '+swsR(S.esp)+' par position'+conf};
    else if(S.esp<-0.005)r={ton:'neg',rep:'<b>Ton edge est négatif</b> : <b class="st2-dn">'+swsR(S.esp)+'</b> par position sur '+a2Plur(n,'position')+', profit factor '+st2Pf(S.pf)+'.'+conf,court:'négatif, '+swsR(S.esp)+' par position'+conf};
    else r={ton:'nul',rep:'<b>Ton edge est nul</b> : tes positions s’équilibrent en R ('+a2Plur(n,'position')+').',court:'nul'};
  }
  else if(id==='tenue'){
    var T=swsTenues(D), best=null;T.forEach(function(o){if(o.n>=SWS_LIGNE&&o.Rm!=null&&(!best||o.Rm>best.Rm))best=o});
    var moy=S.nuits;
    r={ton:best&&best.Rm>0?'pos':best&&best.Rm<0?'neg':'vide',
      rep:'Tenue moyenne : <b>'+swsNuits(moy)+'</b>.'+(best?' Tes meilleures positions : <b>'+best.lib.toLowerCase()+'</b> (<b class="'+swsRCls(best.Rm)+'">'+swsR(best.Rm)+'</b> par position).':' Trop peu de positions par tenue pour comparer.'),
      court:'tenue moyenne '+swsNuits(moy)};
  }
  else if(id==='exec'){
    var plan=D.L.filter(function(x){return x.motif==='cible'||x.motif==='stop'||x.motif==='invalid'}).length;
    var f=D.cts.fuites.filter(function(c){return c.rub==='exec'})[0]||D.cts.pistes.filter(function(c){return c.rub==='exec'})[0];
    r={ton:f?'neg':'pos',rep:'<b>'+plan+' sur '+n+'</b> position'+(n>1?'s':'')+' sortie'+(n>1?'s':'')+' selon ton plan (cible, stop ou thèse invalidée).'+(f?' À travailler : <b>'+a2E(st2Min(f.titre))+'</b>.':' Rien ne s’écarte de ton plan au point de coûter.'),
      court:plan+' sur '+n+' au plan'};
  }
  else if(id==='comptes'){
    var C=swsParCompte(D), best2=null;C.forEach(function(o){if(!o.hors&&(!best2||o.net>best2.net))best2=o});
    var nF={};C.forEach(function(o){if(o.firme)nF[firmGroupOf(o.firme)]=1});
    r={ton:best2&&best2.net>0?'pos':best2&&best2.net<0?'neg':'vide',
      rep:(best2?'Ton meilleur compte en swing : <b>'+a2E(best2.lib)+'</b> (<b class="'+st2Sgn(best2.net)+'">'+st2M(best2.net,true)+'</b>).':'Aucune position sur un compte Minotor '+B.sur+'.')
        +' '+a2Plur(C.filter(function(o){return !o.hors}).length,'compte')+', '+a2Plur(Object.keys(nF).length,'prop firm')+(D.nH?', '+a2Plur(D.nH,'position')+' hors compte':'')+'.',
      court:best2?'meilleur : '+best2.lib:'aucun compte'};
  }
  return D._rv[id]=r;
}
/* L'argent réel du swing (outils/stats/argent.js) : les lignes du swing de la comptabilité (le compte choisi dans le
   filtre : ses lignes, sa part d'un payout groupé ; « Hors compte Minotor » : les lignes qui ne nomment aucun compte).
   Pas en vue Démo. */
function swsArg(D){
  if(D._arg!==undefined)return D._arg;
  if(D.monde==='demo'||typeof staDonnees!=='function')return D._arg=null;
  var fc=staFiltreCompte(D.d,D.k,staFiltreMode(D.d,'swing'));
  return D._arg=staDonnees(D.d,D.B,D.auj,{f:fc.f,part:fc.part,trading:D.S?D.S.net:0,quoi:'positions'});
}
function swsRubArgent(D){
  var A=swsArg(D);if(!A)return '';
  var droite='<button type="button" class="a2-btn" onclick="switchView(\'compta-global\')">Comptabilité'+a2Ico('fleche')+'</button>';
  return swsRub(D,'argent',droite,staCorps(A,{pre:'sws',bloc:swsBlocHTML,det:swsDetHTML}));
}
function swsRubHTML(D,id){
  if(id==='argent')return swsRubArgent(D);
  if(id==='edge')return swsRubEdge(D);
  if(id==='tenue')return swsRubTenue(D);
  if(id==='exec')return swsRubExec(D);
  if(id==='comptes')return swsRubComptes(D);
  return swsRubGain(D);
}
function swsSecHTML(id,titre,p,droite,corps,cls,o){
  o=o||{};
  return '<section class="st2-pl st2-s st2-'+id+(cls?' '+cls:'')+' t-'+(o.ton||'nul')+swsPlCls(id)+'" id="sws-'+id+'" aria-labelledby="sws-'+id+'-t">'
    +'<header class="st2-pl-h"><span class="st2-pl-i" aria-hidden="true">'+st2Ico(o.ico||'courbe')+'</span><div class="st2-pl-t">'+(o.sur?'<em class="st2-pl-sur st2-sr">'+o.sur+'</em>':'')+'<h2 id="sws-'+id+'-t">'+titre+'</h2>'
    +(p?'<p class="st2-rep">'+st2Nw(p)+'</p>':'')+'</div>'+(droite?'<div class="st2-pl-d">'+droite+'</div>':'')+'</header>'+corps+'</section>';
}
function swsRub(D,id,droite,corps){
  var R=swsRubDe(id), V=swsRubVerdict(D,id), Lv=swsRubsVu(D), i=Lv.indexOf(R);
  return swsSecHTML(id,R.q,V.rep,droite,corps,'st2-rubq',{ico:R.ico,ton:V.ton,sur:'Rubrique '+(i+1)+' sur '+Lv.length+' · '+R.tab});
}
// Un bloc : sa question, son échantillon, sa conclusion en peu de mots (ce qui l'explique : dans la bulle du titre, signalée par
// le ⓘ — cahier §4.4 —, et lu par un lecteur d'écran), le graphique, le détail qui se déplie.
function swsBlocHTML(o){
  var X=[].concat(o.lecX||[]).filter(Boolean), Sr=[].concat(o.lecSr||[]).filter(Boolean), sr=Sr.concat(X).join(' ');
  var tt=X.length?' class="st2-tt-t"'+swsTip('<div class="a2-tt-h"><b>'+st2TitreTxt(o.titre)+'</b></div>'+X.map(function(x){return '<div>'+x+'</div>'}).join(''))+' tabindex="0"':'';
  var lec=o.lec?st2Nw(o.lec)+(sr?'<span class="st2-sr"> '+st2Nw(sr)+'</span>':''):sr?st2Nw(sr):'';
  return '<article class="st2-enc st2-bloc'+(o.cls?' '+o.cls:'')+'" id="'+o.id+'" aria-labelledby="'+o.id+'-t">'
    +'<div class="st2-bl-h"><h3 id="'+o.id+'-t">'+(o.ico?swsIco(o.ico):'')+'<span'+tt+'>'+o.titre+(X.length?st2Pq():'')+'</span></h3>'+(o.ech||'')+(o.droite?'<div class="st2-bl-d">'+o.droite+'</div>':'')+'</div>'
    +(lec?'<p class="st2-lec'+(o.lec?'':' st2-sr')+'">'+lec+'</p>':'')
    +(o.corps||'')
    +(o.det?swsDetHTML(o.id.replace(/^sws-b-/,''),o.detLab,o.det):'')
    +'</article>';
}
function swsDetHTML(id,lab,html){
  var o=!!SWS.det[id];lab=lab||'Voir le détail';
  return '<div class="st2-det-w"><button type="button" class="a2-lien st2-det-b" data-det="'+id+'" data-lab="'+a2E(lab)+'" aria-expanded="'+o+'" aria-controls="sws-d-'+id+'"><span>'+(o?'Masquer le détail':lab)+'</span><i class="st2-det-ch" aria-hidden="true"></i></button>'
    +'<div class="st2-det" id="sws-d-'+id+'"'+(o?'':' hidden')+'>'+html+'</div></div>';
}
function swsEch(n){return st2EchHTML(n,'position',SWS_SEUIL)}
function swsVideRub(D,txt,sous){
  return '<div class="a2-vide st2-vide-r">'+st2Ico('cal')+'<b>'+txt+'</b>'+(sous?'<span>'+sous+'</span>':'')
    +'<div class="st2-vide-b"><button type="button" class="a2-btn" data-per="tout">Depuis le début</button>'+(D.k!=='tous'?'<button type="button" class="a2-btn" data-sws-act="tous">Tous tes comptes</button>':'')+'</div></div>';
}
// Deux colonnes côte à côte (long ou short, au plan ou à la main…) : la barre de leur répartition, puis chacune.
function swsDuoHTML(a,b,aria,fmt){
  var n=a.o.n+b.o.n, pc=n?a.o.n/n*100:0;
  var col=function(x,cls){var o=x.o, big=fmt==='r'?'<b class="'+(o.n?swsRCls(o.Rm):'')+'">'+(o.n?swsR(o.Rm):'—')+'</b>':'<b class="'+st2Sgn(o.net)+'">'+(o.n?st2M(o.net,true):'—')+'</b>';
    var sub=o.n?(fmt==='r'?'net '+st2M(o.net,true)+' · '+st2Pct(o.taux)+' gagnantes':st2Pct(o.taux)+' gagnantes · '+swsR(o.Rm)+' par position'):'aucune position';
    // (refonte, étape 10 — cahier §4.4) sa bulle redisait la colonne (le nombre, la part de gagnantes, le net, le R) : plus de bulle
    return '<div class="st2-ls-c '+cls+'" data-lx="non"><em><i></i>'+x.lib+' · '+o.n+'</em>'+big+'<span>'+sub+'</span></div>'};
  return '<div class="st2-ls-b" role="img" aria-label="'+a2E(aria.replace('{p}',Math.round(pc)+' %'))+'"><i class="l" style="width:'+pc.toFixed(1)+'%"></i><i class="s" style="width:'+(100-pc).toFixed(1)+'%"></i></div>'
    +'<div class="st2-ls">'+col(a,'l')+col(b,'s')+'</div>';
}

/* ─── 9.1 Résultat — « Est-ce que je gagne ? » ─── */
function swsRubGain(D){
  if(D.periodeVide)return swsRub(D,'gain','',swsVideRub(D,'Aucune position clôturée '+D.B.sur));
  var S=D.S, L=D.L, best=S.meilleure, pire=S.pire;
  var nets=L.map(function(x){return x.net}), med=st2Med(nets);
  var ks=st2RubKs([
    st2Cel('','cible','Positions gagnantes','<b>'+S.nG+'</b><small>sur '+S.n+'</small>','',st2Pct(S.taux)+(S.nP?' · '+a2Plur(S.nP,'perdante'):''),'',
      '<div class="a2-tt-h"><b>Positions gagnantes</b></div><div>Une gagnante : un net positif, frais de la firme compris.</div>'),
    // (en dollars : « Une position en moyenne » du pupitre se lit en R)
    st2Cel('','moy',st2PqLab('P&amp;L moyen par position'),'<b class="'+st2Sgn(S.esper)+'">'+st2M(S.esper,true)+'</b>','','une sur deux fait plus de '+st2M(med,true),'',
      '<div class="a2-tt-h"><b>P&amp;L moyen par position</b></div><div>Ton P&amp;L réalisé divisé par ton nombre de positions. En dessous, la médiane : elle ne se laisse pas tirer par une grosse position.</div>'),
    st2Cel('','force',st2PqLab('Meilleure position'),'<b class="'+st2Sgn(best.net)+'">'+st2M(best.net,true)+'</b>','',a2E(best.nom)+' · '+st2JourA(best.iso),'',swsPosTip(best)),
    st2Cel('','fuite',st2PqLab('Pire position'),'<b class="'+st2Sgn(pire.net)+'">'+st2M(pire.net,true)+'</b>','',a2E(pire.nom)+' · '+st2JourA(pire.iso),'',swsPosTip(pire))]);
  return swsRub(D,'gain','',ks+'<div class="st2-blocs">'+swsCourbeBloc(D)+'<div class="st2-duo">'+swsDistBloc(D)+swsReguBloc(D)+'</div></div>');
}
// La courbe : le cumul position après position, ou les barres par semaine, par mois.
function swsCourbeBloc(D){
  var L=D.L;
  var rail='<div class="a2-rail st2-pas" role="radiogroup" aria-label="Pas de la courbe" data-carre data-st2-rail>'+[['pos','Par position'],['sem','Par semaine'],['mois','Par mois']].map(function(x){
    var on=SWS.pas===x[0];return '<button type="button" role="radio" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'"'+(on?' class="on"':'')+' data-pas="'+x[0]+'">'+x[1]+'</button>'}).join('')+'</div>';
  if(L.length<2)return swsBlocHTML({id:'sws-b-courbe',ico:'courbe',titre:'Ta courbe',droite:rail,cls:'st2-b-courbe',
    corps:'<div class="a2-vide st2-vide-c">'+st2Ico('courbe')+'<b>Il faut deux positions clôturées pour tracer une courbe</b><span>Chaque clôture ajoute un point à ta courbe.</span></div>'});
  var R=D.S.rec, fin=R.fin, p, px='';
  if(R.sommet>0&&fin<R.sommet-0.005)p='Ton sommet : <b class="st2-up">'+st2M(R.sommet,true)+'</b> ; tu finis '+(D.B.code==='tout'?'aujourd’hui':'la période')+' à '+st2M(fin,true)+', soit '+st2M(R.sommet-fin)+' dessous.';
  else if(R.sommet>0)p='<b>Tu es à ton sommet</b> : <b class="st2-up">'+st2M(fin,true)+'</b>.';
  else p='Ta courbe n’a pas encore dépassé zéro '+D.B.sur+'.';
  if(SWS.pas!=='pos'){px=SWS.pas==='sem'?'Chaque barre est une semaine (du lundi au dimanche), selon la date de clôture.':'Chaque barre est un mois, selon la date de clôture.';p=''}
  var corps=SWS.pas==='pos'?swsCumulHTML(D):swsBarresHTML(D,SWS.pas);
  return swsBlocHTML({id:'sws-b-courbe',ico:'courbe',titre:'Ta courbe',droite:rail,lec:p,lecX:px,corps:corps,cls:'st2-b-courbe'});
}
function swsCumulHTML(D){
  var L=D.L, n=L.length, W=1000, H=300, mob=swsMobile();
  var P=[{i:0,v:0}], c=0;L.forEach(function(x,i){c+=x.net;P.push({i:i+1,v:c,x:x})});
  var vals=P.map(function(q){return q.v}), mn=Math.min.apply(null,vals), mx=Math.max.apply(null,vals), pad=(mx-mn||1)*.1;mn-=pad;mx+=pad;
  var X=function(i){return i/n*W}, Y=function(v){return H-(v-mn)/(mx-mn)*H}, y0=Y(0);
  var line=P.map(function(q,k){return (k?'L':'M')+X(q.i).toFixed(1)+' '+Y(q.v).toFixed(1)}).join(' ');
  var dec=jdDecoupeSigne(P.map(function(q){return [X(q.i),q.v]}),y0,-20,H+20,5);
  var U='swsk'+(window.SWS_UID=(window.SWS_UID||0)+1);
  var R=D.S.rec, pr=R.pire, creux='', lab='';
  if(pr){var xa=X(pr.deI+1), xb=X(pr.basI+1), ya=Y(pr.pic), yb=Y(pr.pic-pr.mt);
    if(xb-xa>1&&yb-ya>1)creux='<path class="st2-co-rec-h" d="M'+xa.toFixed(1)+' '+ya.toFixed(1)+' H'+xb.toFixed(1)+'" vector-effect="non-scaling-stroke"/><path class="st2-co-rec" d="M'+xb.toFixed(1)+' '+ya.toFixed(1)+' V'+yb.toFixed(1)+'" vector-effect="non-scaling-stroke"/>';
    var xl=X(pr.basI+1);lab+='<span class="st2-co-acc'+(xl>W*.88?' fin':xl<W*.08?' deb':'')+'" style="left:'+(xl/W*100).toFixed(2)+'%;top:'+(((ya+yb)/2)/H*100).toFixed(2)+'%">'+st2M(-pr.mt)+'</span>'}
  var iS=-1,vS=0;P.forEach(function(q){if(q.v>vS+0.005){vS=q.v;iS=q.i}});
  if(iS>0){var xs=X(iS);lab+='<span class="st2-co-som'+(xs>W*.85?' fin':xs<W*.15?' deb':'')+'" style="left:'+(xs/W*100).toFixed(2)+'%;top:'+(Y(vS)/H*100).toFixed(2)+'%">Sommet '+st2M(vS)+'</span>'}
  var gr=st2GrilleHTML(st2Grad(mn,mx,mob?3:4),Y,H,W);
  var svg='<svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" aria-hidden="true" data-carre>'
    +'<defs><clipPath id="'+U+'h">'+dec.g+'</clipPath><clipPath id="'+U+'b">'+dec.p+'</clipPath></defs>'
    +gr.gl+'<line x1="0" x2="'+W+'" y1="'+y0.toFixed(1)+'" y2="'+y0.toFixed(1)+'" class="st2-co-0" vector-effect="non-scaling-stroke"/>'+creux
    +(dec.g?'<path d="'+line+'" class="st2-co-l hausse" clip-path="url(#'+U+'h)" vector-effect="non-scaling-stroke" pathLength="1"/>':'')
    +(dec.p?'<path d="'+line+'" class="st2-co-l baisse" clip-path="url(#'+U+'b)" vector-effect="non-scaling-stroke" pathLength="1"/>':'')+'</svg>';
  window._swsVis={pts:P.slice(1).map(function(q){return {x:q.i/n,y:Y(q.v)/H,p:q.x,cum:q.v,n:q.i}})};
  var N=Math.min(mob?3:5,n), ax='';
  for(var i=0;i<N;i++){var k=Math.round((n-1)*i/Math.max(1,N-1));ax+='<span>'+st2JourCourt(L[k].iso)+'</span>'}
  var leg='<div class="st2-co-leg" aria-hidden="true"><span class="l '+st2Sens(D.S.net)+'"><i></i>Ton P&amp;L réalisé, position après position</span>'+(pr?'<span class="r"><i></i>Plus grosse baisse</span>':'')+'</div>';
  var aria='Ton P&L réalisé cumulé sur '+a2Plur(n,'position')+', '+st2M(D.S.net,true)+(vS>0?', sommet '+st2M(vS,true):'');
  return '<div class="st2-co-gr" data-carre tabindex="0" role="img" aria-label="'+a2E(aria)+'">'+gr.gy
    +'<div class="st2-co-z">'+svg+'<div class="st2-co-lab">'+lab+'</div><div class="st2-vis" aria-hidden="true"><i class="l"></i><i class="p"></i></div></div></div>'
    +'<div class="st2-ax">'+ax+'</div>'+leg;
}
function swsBarresHTML(D,pas){
  var L=D.L, pan={}, ordre=[];
  L.forEach(function(x){var k=pas==='sem'?swLundi(x.iso):x.iso.slice(0,7);if(!pan[k]){pan[k]={k:k,v:0,n:0,L:[]};ordre.push(k)}pan[k].v+=x.net;pan[k].n++;pan[k].L.push(x)});
  var B=ordre.sort().map(function(k){return pan[k]}), W=1000, H=300, mob=swsMobile();
  var hi=Math.max.apply(null,B.map(function(x){return Math.max(0,x.v)}).concat([0])), lo=Math.min.apply(null,B.map(function(x){return Math.min(0,x.v)}).concat([0]));
  if(hi-lo===0)hi=1;
  var pad=(hi-lo)*.08, mx=hi+(hi>0?pad:0), mn=lo-(lo<0?pad:0);
  var Y=function(v){return H-(v-mn)/(mx-mn)*H}, y0=Y(0), n=B.length, bw=W/n, w=Math.max(1.5,Math.min(bw*.62,56));
  var lib=function(x){return pas==='sem'?'Semaine du '+st2JourCourt(x.k):st2Cap(A2_MOIS_L[+x.k.slice(5,7)-1])+' '+x.k.slice(0,4)};
  var bars=B.map(function(x,i){
    var hh=Math.max(2,Math.abs(Y(x.v)-y0)), y=x.v>=0?y0-hh:y0, cx=i*bw+(bw-w)/2, o=swsLot(x.L);
    var tip=swsTip('<div class="a2-tt-h"><b class="'+st2Sgn(x.v)+'">'+st2M(x.v,true)+'</b></div><div>'+lib(x)+'</div><em>'+a2Plur(x.n,'position')+' · '+st2Pct(o.taux)+' gagnantes · '+swsR(o.Rm)+' par position</em>');
    return '<rect class="'+(x.v>0.005?'p':x.v<-0.005?'n':'z')+'" x="'+cx.toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+w.toFixed(1)+'" height="'+hh.toFixed(1)+'" rx="2.5" style="--d:'+Math.min(600,i*12)+'ms"'+tip+' tabindex="0" aria-label="'+a2E(lib(x)+', '+st2M(x.v,true))+'" vector-effect="non-scaling-stroke"/>';
  }).join('');
  var ax='', N=Math.min(mob?3:6,n);
  for(var i=0;i<N;i++){var x=B[Math.round((n-1)*i/Math.max(1,N-1))];ax+='<span>'+(pas==='mois'?A2_MOIS[+x.k.slice(5,7)-1]+' '+x.k.slice(2,4):st2JourCourt(x.k))+'</span>'}
  var gr=st2GrilleHTML(st2Grad(mn,mx,mob?3:4),Y,H,W);
  return '<div class="st2-co-gr st2-co-bars" data-carre role="img" aria-label="'+a2E('Net par '+(pas==='sem'?'semaine':'mois'))+'">'+gr.gy+'<div class="st2-co-z"><svg class="st2-bars" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" data-carre>'
    +gr.gl+'<line x1="0" x2="'+W+'" y1="'+y0.toFixed(1)+'" y2="'+y0.toFixed(1)+'" class="st2-co-0" vector-effect="non-scaling-stroke"/>'+bars+'</svg></div></div>'
    +'<div class="st2-ax">'+ax+'</div>';
}
// Le viseur de la courbe : la position la plus proche, son cumul.
function swsViseurs(h){
  var g=h.querySelector('#sws-b-courbe .st2-co-gr:not(.st2-co-bars)');if(!g||!window._swsVis||g._swsv)return;
  var V=window._swsVis, P=V.pts;if(!P.length)return;
  g._swsv=1;
  var vis=g.querySelector('.st2-vis'), l=vis.querySelector('.l'), pt=vis.querySelector('.p'), cur=-1;
  var tip=function(){return document.getElementById('sws-tt')};
  var zone=g.querySelector('.st2-co-z')||g;
  var montre=function(i,cx,cy){
    if(i<0||i>=P.length)return;cur=i;var q=P[i], r=zone.getBoundingClientRect();
    vis.classList.add('on');l.style.left=(q.x*100)+'%';pt.style.left=(q.x*100)+'%';pt.style.top=(q.y*100)+'%';pt.className='p '+st2Sens(q.cum);
    var t=tip();if(!t)return;
    t.innerHTML='<div class="a2-tt-h"><b>'+a2E(swsPosLib(q.p))+'</b></div><div>Position '+q.n+' · '+st2Jour(q.p.iso)+'</div><div>Cumulé <b class="'+st2Sgn(q.cum)+'">'+st2M(q.cum,true)+'</b></div>'
      +'<div>Cette position '+st2M(q.p.net,true)+(swNum(q.p.R)?' · '+swsR(q.p.R):'')+'</div>';
    t.classList.add('on');
    var tr=t.getBoundingClientRect(), x=(cx!=null?cx:r.left+q.x*r.width)+14, y=(cy!=null?cy:r.top+q.y*r.height)-tr.height-12;
    if(x+tr.width>innerWidth-8)x=x-tr.width-28;if(y<8)y=(cy!=null?cy:r.top+q.y*r.height)+18;
    t.style.transform='translate('+Math.max(8,x)+'px,'+y+'px)';
  };
  var proche=function(cx){var r=zone.getBoundingClientRect(), f=(cx-r.left)/r.width, b=0, bd=9;P.forEach(function(q,i){var d=Math.abs(q.x-f);if(d<bd){bd=d;b=i}});return b};
  var cache=function(){vis.classList.remove('on');var t=tip();if(t)t.classList.remove('on');cur=-1};
  g.addEventListener('pointermove',function(e){montre(proche(e.clientX),e.clientX,e.clientY)});
  g.addEventListener('pointerdown',function(e){montre(proche(e.clientX),e.clientX,e.clientY)});
  g.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse')cache()});
  g.addEventListener('blur',cache);
  g.addEventListener('keydown',function(e){if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;e.preventDefault();var i=cur<0?P.length-1:cur+(e.key==='ArrowRight'?1:-1);montre(Math.max(0,Math.min(P.length-1,i)))});
  g.addEventListener('focus',function(){montre(cur<0?P.length-1:cur)});
}
// Tes positions, en R (cahier §11.2 : « La distribution des R » nommée en clair) : combien de positions dans chaque colonne, de
// « −1 R ou pire (stop touché) » à « 3 R et plus ».
function swsDist(L){
  var R=L.filter(function(x){return swNum(x.R)});
  return SWS_BINS.map(function(b){var l=R.filter(function(x){return b.ok(x.R)}), o=swsLot(l);o.lib=b.lib;o.sous=b.sous||'';o.nom=b.nom;o.t=b.t;o.tip=b.tip;o.L=l;return o});
}
function swsDistBloc(D){
  var L=D.L, R=L.filter(function(x){return swNum(x.R)}), n=R.length, sans=L.length-n;
  if(!n)return swsBlocHTML({id:'sws-b-dist',ico:'dist',titre:'Tes positions, en R',lec:'Aucune position avec un stop au départ : pas de R à ranger.'});
  var Bn=swsDist(L), mx=Math.max.apply(null,Bn.map(function(o){return o.n}).concat([1]));
  var med=st2Med(R.map(function(x){return x.R})), grands=R.filter(function(x){return x.R>=2-1e-9}).length, stop=Bn[0].n;
  var lec='La moitié de tes positions font plus de <b class="'+swsRCls(med)+'">'+swsR(med)+'</b>'+(grands?' ; <b>'+grands+'</b> '+(grands>1?'font':'fait')+' 2 R ou plus':'')
    +(stop?' ; '+stop+' '+(stop>1?'ont':'a')+' touché −1 R ou pire':'')+'.';
  var cols=Bn.map(function(o,i){
    var h=o.n?Math.max(6,o.n/mx*82):0;
    var tip=swsTip('<div class="a2-tt-h"><b>'+o.nom+' · '+a2Plur(o.n,'position')+'</b></div><div>'+st2Cap(o.tip)+'.</div>'+(o.n?'<div>Net <b class="'+st2Sgn(o.net)+'">'+st2M(o.net,true)+'</b> · '+a2E(o.L.slice(0,6).map(function(x){return x.nom}).join(', '))+(o.n>6?'…':'')+'</div>':''));
    return '<div class="sws-hi-c t-'+o.t+(o.n?'':' vide')+'"'+tip+' tabindex="0" aria-label="'+a2E(o.nom+' : '+a2Plur(o.n,'position'))+'" style="--d:'+(i*60)+'ms">'
      +'<span class="sws-hi-z"><b>'+o.n+'</b>'+(o.n?'<i style="height:'+h.toFixed(1)+'%"></i>':'')+'</span><span class="sws-hi-l">'+o.lib+(o.sous?' <small>('+o.sous+')</small>':'')+'</span></div>';
  }).join('');
  var corps='<div class="sws-hist" role="group" aria-label="'+a2E('Tes positions en R : '+a2Plur(n,'position'))+'" data-carre>'+cols+'</div>'
    +(sans?'<p class="st2-mini-p sws-note">'+a2Plur(sans,'position')+' sans stop au départ n’'+(sans>1?'ont':'a')+' pas de R : hors de ces colonnes.</p>':'');
  return swsBlocHTML({id:'sws-b-dist',ico:'dist',titre:'Tes positions, en R',ech:swsEch(n),lec:lec,
    lecX:'Le R d’une position : son résultat divisé par ce qu’elle risquait au départ, de l’entrée au stop de départ. −1 R, c’est le stop de départ touché ; +2 R, deux fois le risque gagné.',corps:corps});
}
// Ta régularité, semaine par semaine (mois par mois au-delà de 30 semaines) : le net de chaque semaine de clôture. Elle tient lieu
// de carte des séances (cahier §11.3 : une position dure des jours, une grille jour par jour serait presque vide) ; chaque semaine
// se nomme par son lundi, « sem. du 21 sept. » (plus de « S39 »).
/* Tes semaines (ou tes mois, au-delà de 30 semaines) : leurs positions, leur net, la meilleure et la pire — la régularité les
   dessine, la réponse de la partie les nomme (finition, 1er novembre 2026). */
function swsSemLots(D){
  if(D._sem)return D._sem;
  var L=D.L, B=D.B, auj=D.auj;
  var de=swLundi(B.de&&B.de>L[0].iso?B.de:L[0].iso), fin=swLundi(B.a&&B.a<auj?B.a:(L[L.length-1].iso>auj?L[L.length-1].iso:auj));
  var nw=Math.round(swEcart(de,fin)/7)+1, mois=nw>30, par={}, cles=[];
  if(mois){var k=de.slice(0,7);while(k<=fin.slice(0,7)&&cles.length<60){cles.push(k);var y=+k.slice(0,4),m=+k.slice(5,7);k=m===12?(y+1)+'-01':y+'-'+String(m+1).padStart(2,'0')}}
  else{var w=de;while(w<=fin&&cles.length<40){cles.push(w);w=swPlus(w,7)}}
  L.forEach(function(x){var k=mois?x.iso.slice(0,7):swLundi(x.iso);(par[k]=par[k]||[]).push(x)});
  var lot=cles.map(function(k){var o=swsLot(par[k]||[]);o.k=k;return o});
  var act=lot.filter(function(o){return o.n}), vertes=act.filter(function(o){return o.net>0}).length, best=null, pire=null;
  act.forEach(function(o){if(!best||o.net>best.net)best=o;if(!pire||o.net<pire.net)pire=o});
  if(pire&&pire.net>=0)pire=null;if(best&&!(best.net>0))best=null;
  var libC=function(o){return mois?st2Cap(A2_MOIS_L[+o.k.slice(5,7)-1])+' '+o.k.slice(0,4):'Semaine du '+st2JourCourt(o.k)};
  return D._sem={lot:lot,act:act,vertes:vertes,best:best,pire:pire,mois:mois,libC:libC};
}
function swsReguBloc(D){
  var L=D.L, B=D.B, auj=D.auj;
  if(L.length<2)return swsBlocHTML({id:'sws-b-regu',ico:'regu',titre:'Ta régularité, semaine par semaine',lec:'Il faut au moins deux positions clôturées pour lire ta régularité.'});
  var Z=swsSemLots(D), lot=Z.lot, act=Z.act, vertes=Z.vertes, best=Z.best, pire=Z.pire, mois=Z.mois, libC=Z.libC;
  var court=function(o){return mois?A2_MOIS[+o.k.slice(5,7)-1].replace('.',''):'<span class="sws-wk-s">sem. du</span> '+st2JourCourt(o.k)};
  var cols=lot.map(function(o){
    if(!o.n)return {n:0,tip:'<div class="a2-tt-h"><b>'+libC(o)+'</b></div><div>Aucune clôture.</div>',aria:libC(o)+', aucune clôture'};
    return {v:o.net,n:o.n,cls:o===best?'top':o===pire?'pire':'',aria:libC(o)+', '+st2M(o.net,true),
      tip:'<div class="a2-tt-h"><b>'+libC(o)+'</b> <b class="'+st2Sgn(o.net)+'">'+st2M(o.net,true)+'</b></div><div>'+a2Plur(o.n,'position')+' · '+st2Pct(o.taux)+' gagnantes · '+swsR(o.Rm)+' par position</div>'};
  });
  // Beaucoup de colonnes : une étiquette sur deux (ou trois…) — « sem. du 21 sept. » sur deux lignes tient dans 50 px ; au-delà de
  // 7 colonnes (5 au téléphone), les montants passent dans les bulles des colonnes (ils se chevaucheraient).
  var mob=swsMobile(), nC=lot.length, plafond=mob?5:(mois?13:9), pasL=Math.max(1,Math.ceil(nC/plafond)), avecV=nC<=(mob?5:7), serre=nC>7;
  var labs=lot.map(function(o,i){var vu=i%pasL===0;
    return '<div class="st2-jw'+(vu&&o===best?' best':'')+(vu&&o===pire?' pire':'')+(o.n?'':' rien')+'"><span class="st2-jw-l"'+(vu?'':' aria-hidden="true"')+'>'+(vu?court(o):'&nbsp;')+'</span>'
      +(avecV?'<b class="'+(o.n?st2Sgn(o.net):'')+'">'+(o.n?st2Ks(o.net):'—')+'</b>':'')+'</div>'}).join('');
  var u=mois?'mois':'semaine', us=mois?'mois':'semaines';
  var lec='<b>'+vertes+' '+(vertes>1?(mois?'mois verts':'semaines vertes'):(mois?'mois vert':'semaine verte'))+'</b> sur '+act.length+'.';
  return swsBlocHTML({id:'sws-b-regu',ico:'regu',titre:'Ta régularité, '+(mois?'mois par mois':'semaine par semaine'),ech:swsEch(L.length),lec:lec,
    lecX:['Chaque colonne est '+(mois?'un mois':'une semaine, du lundi au dimanche')+', selon la date de clôture de tes positions'+(act.length<cols.length?' ; '+(cols.length-act.length)+' '+(cols.length-act.length>1?us:u)+' sans clôture':'')+'.',
      'Une position dure des jours : ta régularité se lit '+(mois?'mois par mois':'semaine par semaine')+' plutôt que jour par jour.'],
    corps:st2DivHTML(cols,{aria:'Net par '+u,cls:'sws-wk-gr',pas:40})+'<div class="st2-dg-x st2-jws sws-wks'+(serre?' sws-serre':'')+(mois?' sws-mois':'')+'">'+labs+'</div>'});
}

/* ─── 9.2 Edge — « Où est mon edge ? » ─── */
function swsRubEdge(D){
  if(D.periodeVide)return swsRub(D,'edge','',swsVideRub(D,'Aucune position clôturée '+D.B.sur));
  return swsRub(D,'edge','','<div class="st2-blocs">'+swsEquationBloc(D)+'<div class="st2-duo">'+swsLsBloc(D)+swsActifBloc(D)+'</div><div class="st2-duo">'+swsJourBloc(D)+swsSortieBloc(D)+'</div></div>');
}
// L'équation de ton edge, en R : gagnantes × gain moyen − perdantes × perte moyenne = une position en moyenne. Ses écarts se
// taisent comme ceux des chiffres clés (sous 10 positions, ou face à une période d'avant de moins de 10) ; sa conclusion dit ta
// marge, ou les deux leviers pour ne plus perdre (cahier §2.7, en R) ; ce qui l'explique est dans la bulle du titre.
function swsEquationBloc(D){
  var S=D.S, c=D.c, c0=D.c0, tout=D.B.code==='tout', n=S.n, tait=n<SWS_SEUIL||!!(c&&c0&&c0.n<SWS_SEUIL);
  if(!S.nR)return swsBlocHTML({id:'sws-b-equation',ico:'esper',titre:'L’équation de ton edge',lec:'Aucune position avec un stop au départ : ton edge en R ne se lit pas encore.'});
  // (mode, cahier §8 : 'neutre' pour les termes de l'équation — la perte moyenne s'y écrit en positif —, 'argent' pour son résultat)
  var dJ=function(cle,sens,pl,rd,fmt,mode){if((tout&&!c)||tait)return '';var d=st2DeltaR(c?c[cle]:null,c0?c0[cle]:null,sens,pl,rd,D.court);return st2DeltaHTML(d,fmt,mode)};
  var fR=function(d){return (d>0?'+':'−')+swsRa(d)}, rd1=function(v){return Math.round(v*10)/10};
  var terme=function(lab,val,cls,dl,tip){return '<div class="st2-eq-t"'+swsTip(tip)+' tabindex="0"><em>'+st2PqLab(lab)+'</em><b class="'+(cls||'')+'">'+val+'</b><span class="st2-dl">'+(dl?st2Nw(dl):'&nbsp;')+'</span></div>'};
  var z=S.nR-S.nRG-S.nRP;
  var eq='<div class="st2-eqn" role="group" aria-label="'+a2E('Une position en moyenne : '+st2Pct(S.pG)+' × '+swsRa(S.gR)+' − '+st2Pct(S.pP)+' × '+swsRa(S.pR)+' = '+swsR(S.esp))+'">'
    +terme('Au-dessus de 0 R',st2Pct(S.pG),'',dJ('pG',1,2,ST2_RD.pct,ST2_F.pct,'neutre'),'<div class="a2-tt-h"><b>Au-dessus de 0 R</b></div><div>'+S.nRG+' position'+(S.nRG>1?'s':'')+' sur '+S.nR+' finissent au-dessus de leur prix d’entrée.</div>')
    +'<i class="st2-eq-o" aria-hidden="true">×</i>'
    +terme('Gain moyen',S.gR!=null?swsRa(S.gR):'—','st2-up',dJ('gR',1,0.1,rd1,fR,'neutre'),'<div class="a2-tt-h"><b>Gain moyen</b></div><div>Ce que rapporte en moyenne une position gagnante, en multiples de son risque de départ.</div>')
    +'<i class="st2-eq-o" aria-hidden="true">−</i>'
    +terme('Sous 0 R',st2Pct(S.pP),'',dJ('pP',-1,2,ST2_RD.pct,ST2_F.pct,'neutre'),'<div class="a2-tt-h"><b>Sous 0 R</b></div><div>'+S.nRP+' position'+(S.nRP>1?'s':'')+' sur '+S.nR+(z?' ('+z+' à 0 R, d’aucun côté)':'')+'.</div>')
    +'<i class="st2-eq-o" aria-hidden="true">×</i>'
    +terme('Perte moyenne',S.pR!=null?swsRa(S.pR):'—','st2-dn',dJ('pR',-1,0.1,rd1,fR,'neutre'),'<div class="a2-tt-h"><b>Perte moyenne</b></div><div>Ce que coûte en moyenne une position perdante, en multiples de son risque de départ. Plus bas, c’est mieux : 1 R, c’est le stop de départ.</div>')
    +'<i class="st2-eq-o eg" aria-hidden="true">=</i>'
    +'<div class="st2-eq-t st2-eq-r"'+swsTip('<div class="a2-tt-h"><b>Une position en moyenne</b></div><div>La moyenne des R de tes positions : ce que vaut une position, en multiples de ce qu’elle risquait.</div>')+' tabindex="0"><em>'+st2PqLab('Une position en moyenne')+'</em><b class="'+swsRCls(S.esp)+'">'+swsR(S.esp)+'</b><span class="st2-dl">'+(dJ('esp',1,0.1,rd1,fR,'argent')||'&nbsp;')+'</span></div>'
    +'</div>';
  var lec, lecX=[], r=S.taux!=null?S.taux/100:null;
  if(S.eq==null)lec=S.pR==null?'Aucune position sous 0 R '+D.B.sur+' : tout ce qui est gagné reste.':'Aucune position au-dessus de 0 R '+D.B.sur+'.';
  else{var mg=Math.round(S.taux)-Math.round(S.eq), gNeed=r>0&&r<1?S.pR*(1-r)/r:null;
    lec=mg>0?'Ta marge : <b>'+mg+' point'+(mg>1?'s':'')+'</b> au-dessus des '+st2Pct(S.eq)+' de gagnantes qu’il te faut pour ne pas perdre.'
      :mg===0?'Pile ce qu’il te faut : <b>'+st2Pct(S.eq)+'</b> de gagnantes pour ne pas perdre.'
      :'Pour ne plus perdre : <b>'+st2Pct(S.eq)+'</b> de gagnantes avec ces R'+(gNeed!=null?', ou un gain moyen de <b>'+swsRa(gNeed)+'</b> avec '+st2Pct(S.taux)+' de gagnantes':'')+'.';
    lecX.push('Avec un gain moyen de '+swsRa(S.gR)+' pour une perte moyenne de '+swsRa(S.pR)+', il te faut '+st2Pct(S.eq)+' de positions gagnantes pour ne pas perdre ; tu es à '+st2Pct(S.taux)+'.')}
  if(S.nR<n)lecX.push(a2Plur(n-S.nR,'position')+' sans stop au départ n’'+(n-S.nR>1?'ont':'a')+' pas de R : hors de l’équation.');
  var ra=S.gR!=null&&S.pR?S.gR/S.pR:(S.gR!=null?Infinity:null), raEq=r>0&&r<1?(1-r)/r:null;
  var g=[];
  g.push(st2JaugeHTML({blanc:true,lib:'Positions gagnantes',ico:'cible',ton:S.eq!=null&&S.taux<S.eq?'dn':'up',f:(S.taux||0)/100,cran:S.eq!=null?S.eq/100:null,
    bornes:['0 %','100 %'],lab:S.eq!=null?st2Pct(S.eq):'',val:st2Pct(S.taux),sub:S.eq!=null?st2Pct(S.eq)+' pour ne pas perdre':'aucune perte à compenser',
    tip:'<div class="a2-tt-h"><b>Positions gagnantes · '+st2Pct(S.taux)+'</b></div><div>'+(S.eq!=null?'Pour ne pas perdre (le cran orange) : 1 ÷ (1 + '+swsRa(S.gR)+' ÷ '+swsRa(S.pR)+') = '+st2Pct(S.eq)+'.':'Sans perte en R, aucune part de gagnantes à tenir.')+'</div>'}));
  g.push(st2JaugeHTML({blanc:true,lib:st2PqLab('Gain / perte moyens en R'),ico:'ratio',ton:ra!=null&&(ra===Infinity||(raEq!=null&&ra>=raEq))?'up':'dn',f:ra===Infinity?1:ra==null?0:Math.min(1,ra/3),cran:raEq!=null?Math.min(1,raEq/3):null,
    bornes:['0','3 et plus'],lab:raEq!=null?st2Nb(raEq,2):'',val:st2Pf(ra),sub:raEq!=null?'il en faut '+st2Nb(raEq,2)+' avec tes gagnantes':'gain moyen ÷ perte moyenne',
    tip:'<div class="a2-tt-h"><b>Gain / perte moyens · '+st2Pf(ra)+'</b></div><div>Une gagnante rapporte en moyenne '+swsRa(S.gR)+', une perdante coûte '+swsRa(S.pR)+'.'+(raEq!=null?' Avec '+st2Pct(S.taux)+' de gagnantes, il en faut '+st2Nb(raEq,2)+' pour ne pas perdre (le cran orange).':'')+'</div>'}));
  var pf=S.pf;
  g.push(st2JaugeHTML({lib:st2PqLab('Profit factor'),ico:'balance',ton:pf==null?'dn':pf===Infinity||pf>=1.5?'up':pf>=1?'eq':'dn',f:pf===Infinity?1:pf==null?0:Math.min(1,pf/3),cran:1/3,
    bornes:['0','3 et plus'],lab:'1',val:st2Pf(pf),sub:st2M(S.gains)+' gagnés · '+st2M(Math.abs(S.pertes))+' perdus',
    tip:'<div class="a2-tt-h"><b>Profit factor · '+st2Pf(pf)+'</b></div><div>Les gains divisés par les pertes, en dollars. Sous 1, tu perds ; au-delà de 1,5, c’est solide.</div>'}));
  g=g.map(function(x,i){return x.replace('style="--i:0"','style="--i:'+i+'"')});
  return swsBlocHTML({id:'sws-b-equation',ico:'esper',titre:'L’équation de ton edge <small>en R</small>',ech:swsEch(n),lec:lec,lecX:lecX,corps:eq+'<div class="st2-jas">'+g.join('')+'</div>'});
}
function swsLsBloc(D){
  var L=D.L, Lo=L.filter(function(x){return x.sens!=='short'}), Sh=L.filter(function(x){return x.sens==='short'}), oL=swsLot(Lo), oS=swsLot(Sh);
  var mLS=function(v){return '<b class="'+st2Sgn(v)+'">'+st2M(v,true)+'</b>'}, lecSr='', lec;
  if((oL.n<SWS_LIGNE||oS.n<SWS_LIGNE)&&oL.n&&oS.n)lec='Trop peu de '+(oL.n<oS.n?'longs':'shorts')+' pour comparer ('+Math.min(oL.n,oS.n)+') : tu swingues surtout '+(oL.n>=oS.n?'à l’achat':'à la vente')+'.';
  else if(!oS.n)lec='Que des positions à l’achat '+D.B.sur+'.';
  else if(!oL.n)lec='Que des positions à la vente '+D.B.sur+'.';
  else if(oL.net>0&&oS.net<=0){lec='Tu gagnes <b>à l’achat</b>.';lecSr=mLS(oL.net)+' à l’achat, contre '+mLS(oS.net)+' à la vente.'}
  else if(oS.net>0&&oL.net<=0){lec='Tu gagnes <b>à la vente</b>.';lecSr=mLS(oS.net)+' à la vente, contre '+mLS(oL.net)+' à l’achat.'}
  else{lec=oL.net>0?'<b>Tu gagnes des deux côtés</b>.':'<b>Tu perds des deux côtés</b>.';lecSr=mLS(oL.net)+' à l’achat, '+mLS(oS.net)+' à la vente.'}
  // (une cause seulement quand le coach la tient : st2Tient, 10 positions de chaque côté)
  var cS=swsConstat(D,'sens')||swsConstat(D,'sens+');
  if(cS){lec=st2Pt(a2E(cS.titre));lecSr=a2E(cS.sous||'')}
  return swsBlocHTML({id:'sws-b-ls',ico:'ls',titre:'Long ou short',ech:swsEch(L.length),lec:lec,lecSr:lecSr,
    corps:swsDuoHTML({lib:'Longs',o:oL},{lib:'Shorts',o:oS},'{p} de positions à l’achat')});
}
function swsActifBloc(D){
  var par={};D.L.forEach(function(x){(par[x.nom]=par[x.nom]||[]).push(x)});
  var ks=Object.keys(par).sort(function(a,b){return par[b].length-par[a].length||String(a).localeCompare(b)});
  var Lr=ks.map(function(k){var o=swsLot(par[k]);o.k=k;o.fut=par[k][0].fut;return o}), best=null, pire=null, n=D.L.length;
  Lr.forEach(function(o){if(o.n>=SWS_LIGNE&&(!best||o.net>best.net))best=o;if(o.n>=SWS_LIGNE&&(!pire||o.net<pire.net))pire=o});
  // (cahier §5.2, n° 3 : une cause — « te coûte », « ton meilleur terrain » — seulement quand le coach la tient ; sinon la phrase
  // décrit : l'actif qui fait l'essentiel de ton swing, ou ce que fait chacun)
  var du=function(o){return (o.fut?'le ':'')+a2E(o.k)}, cA=swsConstat(D,'actif'), cA2=swsConstat(D,'actif+'), top=Lr[0], lec;
  if(ks.length<2)lec='Un seul actif '+D.B.sur+' : <span class="st2-rac" data-casse="non">'+a2E(ks[0]||'—')+'</span>.';
  else if(cA)lec=st2Pt(a2E(cA.titre));
  else if(cA2)lec='Ton meilleur terrain : <b>'+du({k:cA2.ak,fut:par[cA2.ak]&&par[cA2.ak][0].fut})+'</b> (<b class="st2-up">'+st2M(cA2.adv,true)+'</b> par position face à tes autres actifs).';
  else if(top&&top.n>0.8*n)lec='Tu swingues surtout <b>'+du(top)+'</b> ('+st2Pct(top.n/n*100)+') : son résultat est celui de ton swing.';
  else if(Lr.every(function(o){return o.net<0}))lec='Tu perds sur '+(ks.length===2?'tes deux actifs':'tous tes actifs')+' : l’actif n’y est pour rien.';
  else lec=best&&best.net>0?st2Cap(du(best))+' fait le plus : <b class="st2-up">'+st2M(best.net,true)+'</b>'+(pire&&pire!==best&&pire.net<0?' ; '+du(pire)+' perd <b class="st2-dn">'+st2M(-pire.net)+'</b>':'')+'.'
    :'Aucun actif n’est dans le vert '+D.B.sur+' (sur 3 positions au moins).';
  return swsBlocHTML({id:'sws-b-actif',ico:'actif',titre:'Par actif <small>net total</small>',lec:lec,
    corps:st2DvHTML(Lr.map(function(o){return {lib:'<span class="st2-rac" data-casse="non">'+a2E(o.k)+'</span>',em:a2Plur(o.n,'position')+' · '+swsR(o.Rm),v:o.net,peu:o.n<SWS_LIGNE,tip:swsLotTip(a2E(o.k),o)}}))});
}
function swsJourBloc(D){
  var J={};D.L.forEach(function(x){var w=swsJourE(x);if(w!=null)(J[w]=J[w]||[]).push(x)});
  var col=[1,2,3,4,5].map(function(w){var o=swsLot(J[w]||[]);o.w=w;return o}), best=null, pire=null, mob=swsMobile();
  col.forEach(function(o){if(o.n&&o.net>0&&(!best||o.net>best.net))best=o;if(o.n&&o.net<0&&(!pire||o.net<pire.net))pire=o});
  var cols=col.map(function(o){
    var jl=SWS_JOURS[o.w];
    return {v:o.net,n:o.n,cls:o===best?'top':o===pire?'pire':'',aria:st2Cap(jl)+', '+(o.n?st2M(o.net,true):'aucune entrée'),
      tip:'<div class="a2-tt-h"><b>Entrées du '+jl+'</b>'+(o.n?' <b class="'+st2Sgn(o.net)+'">'+st2M(o.net,true)+'</b>':'')+'</div>'+(o.n?'<div>'+a2Plur(o.n,'position')+' · '+st2Pct(o.taux)+' gagnantes · '+swsR(o.Rm)+' par position</div>':'<div>Aucune position ouverte ce jour-là.</div>')+(o.w===1?'<em>Les entrées du dimanche soir se rangent avec le lundi.</em>':'')};
  });
  var labs=col.map(function(o){return '<div class="st2-jw'+(o===best?' best':'')+(o===pire?' pire':'')+(o.n?'':' rien')+'"><span class="st2-jw-l">'+st2Cap(SWS_JOURS[o.w].slice(0,3))+'</span><b class="'+(o.n?st2Sgn(o.net):'')+'">'+(o.n?(mob?st2Ks(o.net):st2M(o.net,true)):'—')+'</b>'
    +'<em class="st2-sr">'+(o.n?a2Plur(o.n,'position')+', '+swsR(o.Rm):'aucune entrée')+'</em></div>'}).join('');
  // (cahier §5.2, n° 6 : « te coûte » seulement quand le coach le tient ; sinon la phrase décrit les jours)
  var cJ=swsConstat(D,'jour')||swsConstat(D,'jour+'), lec;
  if(cJ)lec=st2Pt(a2E(cJ.titre));
  else{lec=best?'Le <b>'+SWS_JOURS[best.w]+'</b> fait le plus : <b class="st2-up">'+st2M(best.net,true)+'</b>':'Aucun jour d’entrée n’est dans le vert';
    lec+=pire?' ; le '+SWS_JOURS[pire.w]+' perd <b class="st2-dn">'+st2M(-pire.net)+'</b>.':'.'}
  return swsBlocHTML({id:'sws-b-jour',ico:'jour',titre:'Par jour d’entrée',ech:swsEch(D.L.length),lec:lec,lecX:'Le jour où la position a été ouverte (heure de Paris), son net à la clôture.',
    corps:st2DivHTML(cols,{aria:'Net par jour d’entrée',cls:'st2-jw-gr',pas:60})+'<div class="st2-dg-x st2-jws">'+labs+'</div>'});
}
function swsSortieBloc(D){
  var par={};D.L.forEach(function(x){var m=SWS_MOTIF[x.motif]?x.motif:'';(par[m]=par[m]||[]).push(x)});
  var ord=['cible','stop','invalid','main',''].filter(function(m){return par[m]});
  var Lr=ord.map(function(m){var o=swsLot(par[m]);o.m=m;o.lib=m?SWS_MOTIF[m]:'Sans motif';return o}), best=null;
  Lr.forEach(function(o){if(o.n>=SWS_LIGNE&&o.Rm!=null&&(!best||o.Rm>best.Rm))best=o});
  var c=Lr.filter(function(o){return o.m==='cible'})[0], s=Lr.filter(function(o){return o.m==='stop'})[0];
  var lec=c&&s?'À la cible, <b class="'+swsRCls(c.Rm)+'">'+swsR(c.Rm)+'</b> par position ; au stop, <b class="'+swsRCls(s.Rm)+'">'+swsR(s.Rm)+'</b>.'
    :best?'Ta meilleure sortie : <b>'+best.lib.toLowerCase()+'</b> (<b class="'+swsRCls(best.Rm)+'">'+swsR(best.Rm)+'</b> par position).':'Tes sorties, de la cible au stop.';
  return swsBlocHTML({id:'sws-b-sortie',ico:'sortie',titre:'Par sortie <small>R moyen par position</small>',lec:lec,
    lecX:'Le motif choisi à la clôture : la cible atteinte, le stop touché, la thèse invalidée, ou une sortie à la main.',
    corps:st2DvHTML(Lr.map(function(o){return {lib:o.lib,em:a2Plur(o.n,'position')+' · '+st2M(o.net,true),v:o.Rm||0,val:swsR(o.Rm),peu:o.n<SWS_LIGNE||o.Rm==null,tip:swsLotTip(o.lib,o)}}))});
}

/* ─── 9.3 Tenue — « Combien de temps je garde ? » ─── */
function swsTenues(D){
  return SWS_TENUES.map(function(t){var l=D.L.filter(function(x){return swNum(x.nuits)&&x.nuits>=t[0]&&x.nuits<=t[1]}), o=swsLot(l);o.lib=t[2];o.de=t[0];return o}).filter(function(o){return o.n});
}
function swsRubTenue(D){
  if(D.periodeVide)return swsRub(D,'tenue','',swsVideRub(D,'Aucune position clôturée '+D.B.sur));
  return swsRub(D,'tenue','','<div class="st2-blocs">'+swsTenueBloc(D)+'<div class="st2-duo">'+swsWeBloc(D)+swsDureeBloc(D)+'</div></div>');
}
function swsTenueBloc(D){
  var T=swsTenues(D), ok=T.filter(function(o){return o.n>=SWS_LIGNE&&o.Rm!=null}), best=null, pire=null, lec;
  ok.forEach(function(o){if(!best||o.Rm>best.Rm)best=o;if(!pire||o.Rm<pire.Rm)pire=o});
  if(ok.length<2)lec='Trop peu de positions par tenue pour comparer (il en faut '+SWS_LIGNE+' par tenue).';
  else lec='Tes meilleures positions : <b>'+best.lib.toLowerCase()+'</b> (<b class="'+swsRCls(best.Rm)+'">'+swsR(best.Rm)+'</b> par position)'+(pire&&pire!==best?' ; '+pire.lib.toLowerCase()+' : <b class="'+swsRCls(pire.Rm)+'">'+swsR(pire.Rm)+'</b>':'')+'.';
  return swsBlocHTML({id:'sws-b-tenue',ico:'sablier',titre:'Le résultat selon la tenue <small>R moyen par position</small>',ech:swsEch(D.L.length),lec:lec,
    lecX:'La tenue : les nuits entre l’entrée et la sortie (une position ouverte et fermée le même jour : le jour même).',
    corps:st2DvHTML(T.map(function(o){return {lib:o.lib,em:a2Plur(o.n,'position')+' · '+st2M(o.net,true),v:o.Rm||0,val:swsR(o.Rm),peu:o.n<SWS_LIGNE||o.Rm==null,tip:swsLotTip(o.lib,o)}})),cls:'large'});
}
function swsWeBloc(D){
  var Wk=D.L.filter(function(x){return x.we>0}), Nw=D.L.filter(function(x){return !(x.we>0)}), oW=swsLot(Wk), oN=swsLot(Nw), lec, lecSr='';
  if(!Wk.length)lec='Aucune position gardée un week-end '+D.B.sur+'.';
  else if(!Nw.length)lec='Toutes tes positions ont passé au moins un week-end.';
  else{lec=swsDuelLec(D,Wk,Nw,{ids:['we','we+'],na:'gardées un week-end',nb:'sans week-end',mieux:'Tes positions gardées un week-end <b>font mieux</b>',
      moins:'Tes positions gardées un week-end <b>font moins bien</b>',egal:'Gardées un week-end ou non'});
    lecSr=swsR(oW.Rm)+' par position gardée un week-end, contre '+swsR(oN.Rm)+' sans week-end.'}
  var nwe=swsSomme(Wk,function(x){return x.we});
  return swsBlocHTML({id:'sws-b-we',ico:'lune',titre:'Les week-ends',ech:swsEch(D.L.length),lec:lec,lecSr:lecSr,
    lecX:Wk.length?a2Plur(nwe,'week-end')+' traversé'+(nwe>1?'s':'')+' par '+a2Plur(Wk.length,'position')+' : le marché ferme le vendredi soir et rouvre le dimanche soir (le gap).':'',
    corps:swsDuoHTML({lib:'Gardées un week-end',o:oW},{lib:'Sans week-end',o:oN},'{p} de positions gardées un week-end','r')});
}
function swsDureeBloc(D){
  var G=D.L.filter(function(x){return x.net>0&&swNum(x.nuits)}).map(function(x){return x.nuits}), P=D.L.filter(function(x){return x.net<0&&swNum(x.nuits)}).map(function(x){return x.nuits});
  var mg=st2Med(G), mp=st2Med(P), lec, lecSr='';
  if(G.length<SWS_LIGNE||P.length<SWS_LIGNE)lec='Trop peu de '+(G.length<P.length?'gagnantes':'perdantes')+' pour comparer ('+Math.min(G.length,P.length)+') : il en faut '+SWS_LIGNE+'.';
  else{lecSr=swsNuits(mg)+' pour une gagnante, '+swsNuits(mp)+' pour une perdante (médianes).';
    lec=mp-mg>=1&&mp>=1.5*Math.max(mg,1)?'Tu gardes tes perdantes <b class="st2-dn">plus longtemps</b> que tes gagnantes : tu laisses courir ce qui perd.'
      :mg-mp>=1?'<b>Tu coupes vite ce qui perd</b>, et tu laisses courir ce qui gagne.':'Gagnantes et perdantes durent à peu près autant.'}
  var mx=Math.max(mg||0,mp||0,1);
  var hb='<div class="st2-hb" role="img" aria-label="'+a2E('Tenue médiane : '+swsNuits(mg)+' pour une gagnante, '+swsNuits(mp)+' pour une perdante')+'">'
    +'<div class="st2-hb-l"><span>Gagnante</span><span class="st2-hb-p"><i class="g" style="width:'+((mg||0)/mx*100).toFixed(1)+'%"></i></span><b>'+(mg!=null?swsNuits(mg):'—')+'</b></div>'
    +'<div class="st2-hb-l"><span>Perdante</span><span class="st2-hb-p"><i class="p" style="width:'+((mp||0)/mx*100).toFixed(1)+'%"></i></span><b>'+(mp!=null?swsNuits(mp):'—')+'</b></div></div>';
  return swsBlocHTML({id:'sws-b-duree',ico:'horloge',titre:'Tes perdantes durent-elles plus longtemps ?',ech:swsEch(Math.min(G.length,P.length)),lec:lec,lecSr:lecSr,
    lecX:'La tenue médiane : la moitié des positions durent moins, l’autre moitié plus.',corps:hb});
}

/* ─── 9.4 Exécution — « Est-ce que je tiens mon plan ? » ─── */
function swsRubExec(D){
  if(D.periodeVide)return swsRub(D,'exec','',swsVideRub(D,'Aucune position clôturée '+D.B.sur));
  return swsRub(D,'exec','','<div class="st2-blocs"><div class="st2-duo">'+swsStopBloc(D)+swsBougeBloc(D)+'</div><div class="st2-duo">'+swsMainBloc(D)+swsTheseBloc(D)+'</div>'+swsCourirBloc(D)+'</div>');
}
function swsStopBloc(D){
  var S=D.L.filter(function(x){return x.sansStop}), A=D.L.filter(function(x){return !x.sansStop}), oS=swsLot(S), oA=swsLot(A), lec, lecSr='';
  if(!S.length)lec='<b>Toutes tes positions avaient un stop au départ</b> ('+A.length+' sur '+D.L.length+').';
  else{lec='<b class="st2-dn">'+a2Plur(S.length,'position')+' sans stop</b> au départ.';lecSr='Leur net : '+st2M(oS.net,true)+', contre '+st2M(oA.net,true)+' avec un stop.'}
  return swsBlocHTML({id:'sws-b-stop',ico:'bouclier',titre:'Ton stop au départ',lec:lec,lecSr:lecSr,
    lecX:'Le stop de départ, celui posé à l’ouverture : il fixe le risque de la position, et son R.',
    corps:swsDuoHTML({lib:'Avec un stop',o:oA},{lib:'Sans stop',o:oS},'{p} de positions ouvertes avec un stop')});
}
// Les stops déplacés : combien, dont au point mort, et leur résultat face aux stops jamais déplacés.
function swsAuPointMort(x){var p=x.p, e=+p.entree;return (Array.isArray(p.stops)?p.stops:[]).some(function(s){return Math.abs(+s.v-e)<1e-9})||(x.bouge>0&&Math.abs(+p.stop-e)<1e-9)}
function swsBougeBloc(D){
  var M=D.L.filter(function(x){return x.bouge>0}), O=D.L.filter(function(x){return !x.bouge}), oM=swsLot(M), oO=swsLot(O), pm=M.filter(swsAuPointMort).length, lec, lecSr='';
  if(!M.length)lec='<b>Tu n’as déplacé aucun stop</b> '+D.B.sur+'.';
  else{lec=a2Plur(M.length,'position')+' au stop déplacé'+(pm?', dont <b>'+pm+' au point mort</b>':'')+'.';
    lecSr='Stop déplacé : '+swsR(oM.Rm)+' par position ; stop jamais déplacé : '+swsR(oO.Rm)+'.'}
  var det=M.length?'<div class="sws-lst">'+M.map(function(x){var p=x.p, s0=swNum(+p.stop0)?+p.stop0:null;
    return '<div class="sws-li"'+swsTip(swsPosTip(x))+' tabindex="0"><span class="sws-li-t"><b>'+st2PqLab(a2E(swsPosLib(x)))+'</b><em>'+st2JourA(x.iso)+' · stop '+(s0!=null?swPx(s0,p.sym):'—')+' → '+swPx(+p.stop,p.sym)+(swsAuPointMort(x)?' (point mort)':'')+'</em></span>'
      +'<b class="'+swsRCls(x.R)+'">'+swsR(x.R)+'</b><b class="'+st2Sgn(x.net)+'">'+st2M(x.net,true)+'</b></div>'}).join('')+'</div>':'';
  return swsBlocHTML({id:'sws-b-bouge',ico:'bouge',titre:'Tes stops déplacés',lec:lec,lecSr:lecSr,
    lecX:'Un stop déplacé : remonté au point mort, rapproché ou éloigné après l’entrée (l’historique de la position). Le R se lit toujours sur le stop de départ.',
    corps:swsDuoHTML({lib:'Stop déplacé',o:oM},{lib:'Jamais déplacé',o:oO},'{p} de positions au stop déplacé','r'),det:det,detLab:'Les positions au stop déplacé'});
}
function swsMainBloc(D){
  var P=D.L.filter(function(x){return x.motif==='cible'||x.motif==='stop'||x.motif==='invalid'}), M=D.L.filter(function(x){return x.motif==='main'}), oP=swsLot(P), oM=swsLot(M), lec, lecSr='';
  if(!M.length)lec='<b>Aucune sortie à la main</b> '+D.B.sur+' : tes positions sortent à la cible, au stop ou sur leur invalidation.';
  else if(!P.length)lec='Toutes tes sorties sont à la main '+D.B.sur+'.';
  else{lec=swsDuelLec(D,M,P,{na:'sorties à la main',nb:'sorties au plan',mieux:'Tes sorties à la main <b>font mieux</b> que ton plan',
      moins:'Tes sorties à la main <b>font moins bien</b> que ton plan',egal:'À la main ou au plan'});
    lecSr='À la main : '+swsR(oM.Rm)+' par position ; au plan : '+swsR(oP.Rm)+'.'}
  return swsBlocHTML({id:'sws-b-main',ico:'main',titre:'À la main ou au plan',ech:swsEch(D.L.length),lec:lec,lecSr:lecSr,
    lecX:'Au plan : une sortie à la cible, au stop ou sur l’invalidation de la thèse. À la main : tout le reste.',
    corps:swsDuoHTML({lib:'Au plan',o:oP},{lib:'À la main',o:oM},'{p} de sorties au plan','r')});
}
function swsTheseBloc(D){
  var G=[['les deux','Thèse et invalidation',function(x){return x.these&&x.invalid}],['these','La thèse seule',function(x){return x.these&&!x.invalid}],
    ['inv','L’invalidation seule',function(x){return !x.these&&x.invalid}],['rien','Rien d’écrit',function(x){return !x.these&&!x.invalid}]];
  var Lr=G.map(function(g){var o=swsLot(D.L.filter(g[2]));o.lib=g[1];o.k=g[0];return o}).filter(function(o){return o.n});
  var b=Lr.filter(function(o){return o.k==='les deux'})[0], r=Lr.filter(function(o){return o.k!=='les deux'}), oR=swsLot(D.L.filter(function(x){return !(x.these&&x.invalid)}));
  var lec=!b?'<b>Aucune position avec sa thèse et son invalidation écrites</b> '+D.B.sur+'.'
    :!r.length?'<b>Toutes tes positions ont leur thèse et leur invalidation écrites</b>.'
    :swsDuelLec(D,D.L.filter(function(x){return x.these&&x.invalid}),D.L.filter(function(x){return !(x.these&&x.invalid)}),{ids:['plan','plan+'],na:'avec ton plan écrit',nb:'sans plan écrit',
      mieux:'Ton plan écrit <b>fait mieux</b>',moins:'Ton plan écrit <b>fait moins bien</b>',egal:'Avec ou sans plan écrit'});
  return swsBlocHTML({id:'sws-b-these',ico:'these',titre:'Ta thèse et ton invalidation <small>R moyen par position</small>',lec:lec,
    lecX:'La thèse : pourquoi tu entres. L’invalidation : ce qui te ferait sortir. Toutes deux s’écrivent dans la feuille de la position.',
    corps:st2DvHTML(Lr.map(function(o){return {lib:o.lib,em:a2Plur(o.n,'position')+' · '+st2M(o.net,true),v:o.Rm||0,val:swsR(o.Rm),peu:o.n<SWS_LIGNE||o.Rm==null,tip:swsLotTip(o.lib,o)}}))});
}
// Laisser courir : les gagnantes sorties à la main avant leur première cible, et ce qu'il restait jusqu'à elle.
function swsCourirBloc(D){
  var W=swsCourir(D), gag=D.L.filter(function(x){return x.net>0}).length, lec, lecSr='';
  if(!W.L.length)lec=gag?'<b>Aucune gagnante coupée à la main avant sa cible</b> '+D.B.sur+'.':'Aucune position gagnante '+D.B.sur+'.';
  else{lec='<b>'+a2Plur(W.L.length,'gagnante')+' sortie'+(W.L.length>1?'s':'')+' à la main</b> avant la première cible : il restait <b>'+swsRa(W.R)+'</b> jusqu’à elle (environ '+st2M(W.usd)+').'}
  var corps=W.L.length?'<div class="sws-lst sws-lc">'+W.L.map(function(o){var x=o.x, p=x.p, f=Math.max(0,Math.min(1,o.Rc?x.R/o.Rc:0));
    return '<div class="sws-li"'+swsTip(swsPosTip(x,'<div>Première cible '+swPx(o.c1,p.sym)+(o.Rc!=null?' ('+swsR(o.Rc)+')':'')+' · il restait '+swsRa(o.R)+', environ '+st2M(o.usd)+'</div>'))+' tabindex="0">'
      +'<span class="sws-li-t"><b>'+st2PqLab(a2E(swsPosLib(x)))+'</b><em>'+st2JourA(x.iso)+' · sortie '+swsR(x.R)+(o.Rc!=null?' sur '+swsRa(o.Rc)+' visés':'')+'</em></span>'
      +'<span class="sws-li-p" aria-hidden="true">'+(typeof apProg==='function'?apProg(f,{t:'pos',h:8}):'')+'</span>'
      +'<b class="sws-li-v">'+swsRa(o.R)+'</b><em class="sws-li-e">'+st2M(o.usd)+' laissés</em></div>'}).join('')+'</div>':'';
  return swsBlocHTML({id:'sws-b-courir',ico:'courir',titre:'Laisser courir',lec:lec,lecSr:lecSr,
    lecX:'Une gagnante sortie à la main avant sa première cible : ce qu’il restait jusqu’à la cible, en R et en dollars, sur les comptes du filtre. Une sortie sur invalidation suit le plan : elle n’y est pas.',
    corps:corps,cls:'large'});
}

/* ─── 9.5 Comptes — « Mes comptes et prop firms » ─── */
function swsParCompte(D){
  var A=D.d.accounts||{}, par={}, hors=null;
  D.L.forEach(function(x){
    if(x.hors){hors=hors||{hors:true,k:'hors',lib:'Hors compte Minotor',firme:'',L:[],net:0,frais:0,g:0,R:[]};hors.L.push(x);hors.net+=x.net;if(x.net>0)hors.g++;if(swNum(x.R))hors.R.push(x.R);return}
    x.parC.forEach(function(c){var o=par[c.k]||(par[c.k]={k:c.k,lib:swsNom(D.d,c.k),firme:(A[c.k]&&A[c.k].propFirm)||'',ph:A[c.k]?swsPhase(A[c.k]):'challenge',L:[],net:0,frais:0,g:0,p:0,R:[]});
      o.L.push(x);o.net+=c.net;o.frais+=c.frais;if(c.net>0)o.g++;else if(c.net<0)o.p++;if(swNum(x.R))o.R.push(x.R)});
  });
  var L=Object.keys(par).map(function(k){var o=par[k];o.n=o.L.length;o.Rm=o.R.length?swsMoy(o.R):null;o.taux=o.n?o.g/o.n*100:null;return o}).sort(function(a,b){return b.net-a.net});
  if(hors){hors.n=hors.L.length;hors.p=hors.L.filter(function(x){return x.net<0}).length;hors.Rm=hors.R.length?swsMoy(hors.R):null;hors.taux=hors.n?hors.g/hors.n*100:null;L.push(hors)}
  return L;
}
function swsRubComptes(D){
  if(D.periodeVide)return swsRub(D,'comptes','',swsVideRub(D,'Aucune position clôturée '+D.B.sur));
  var C=swsParCompte(D);
  var blocs=swsComptesBloc(D,C)+(C.some(function(o){return !o.hors})?swsFirmesBloc(D,C):'');
  return swsRub(D,'comptes','','<div class="st2-blocs">'+blocs+'</div>');
}
function swsLigneCompte(o,mx,firme){
  var mob=swsMobile(), z=o.n-o.g-o.p, seg=[['pa',o.g],['c',o.p],['z',z]];
  var bar='<span class="st2-pf-bar" aria-hidden="true">'+seg.filter(function(s){return s[1]>0}).map(function(s){return '<i class="'+s[0]+'" style="width:'+(s[1]/o.n*100).toFixed(1)+'%"></i>'}).join('')+'</span>';
  var logo=o.hors?'<span class="sws-po-i st2-lg" aria-hidden="true">'+swsIco('hors')+'</span>':((o.firme&&typeof fLogo==='function'?fLogo(o.firme,'st2-lg'):'')||'<span class="jd-flogo st2-lg vide"></span>');
  var sous=firme?a2Plur(o.nC||0,'compte')+' · '+a2Plur(o.n,'position'):(o.hors?a2Plur(o.n,'position')+' · sans frais de firme':(SWS_PH[o.ph]||'')+' · '+a2Plur(o.n,'position'));
  var tip='<div class="a2-tt-h">'+(o.firme?a2Logo(o.firme):'')+'<b>'+a2E(o.lib)+'</b></div><div>'+a2Plur(o.n,'position')+' · '+st2Pct(o.taux)+' gagnantes · '+swsR(o.Rm)+' par position</div>'
    +'<div>Net <b class="'+st2Sgn(o.net)+'">'+st2M(o.net,true)+'</b>'+(o.hors?'':' · frais payés '+st2M(o.frais))+'</div>'+(o.hors?'<em>Une position hors compte compte avec son brut.</em>':'<em>Le net de chaque position sur ce compte, frais de la firme compris.</em>');
  return '<div class="st2-pf-r sws-cr"'+swsTip(tip)+' tabindex="0">'+logo
    +'<span class="st2-pf-n"><b>'+st2PqLab(a2E(o.lib))+'</b><em>'+sous+'</em></span>'
    +'<span class="st2-pf-b">'+bar+'<em>'+st2Pct(o.taux)+' gagnantes · '+swsR(o.Rm)+' par position</em></span>'
    +'<span class="st2-pf-t"><b class="'+st2Sgn(o.net)+'">'+(mob?st2Ks(o.net):st2M(o.net,true))+'</b><em>net</em></span>'
    +'<span class="st2-pf-a"><b>'+(o.hors?'—':st2M(o.frais))+'</b><em>frais payés</em></span></div>';
}
function swsComptesBloc(D,C){
  var A=C.filter(function(o){return !o.hors}), best=null;A.forEach(function(o){if(!best||o.net>best.net)best=o});
  var fr=swsSomme(A,function(o){return o.frais});
  var lec=best?'Ton meilleur compte : <b>'+a2E(best.lib)+'</b> (<b class="'+st2Sgn(best.net)+'">'+st2M(best.net,true)+'</b>).':'Aucune position sur un compte Minotor '+D.B.sur+' : seulement hors compte.';
  return swsBlocHTML({id:'sws-b-comptes',ico:'compte',titre:'Par compte',lec:lec,lecSr:A.length?'Frais payés en tout : '+st2M(fr)+'.':'',
    lecX:'Une position copiée sur plusieurs comptes compte sur chacun : son net dans le compte, frais de la firme compris (le barème du comparateur).',cls:'large',
    corps:'<div class="st2-pfs"><div class="st2-pf-leg" aria-hidden="true"><span class="pa">gagnantes</span><span class="c">perdantes</span><span class="z">à zéro</span></div>'
      +'<div class="st2-pf-l">'+C.map(function(o){return swsLigneCompte(o)}).join('')+'</div></div>'});
}
function swsFirmesBloc(D,C){
  var F={};
  C.forEach(function(o){if(o.hors)return;var g=o.firme?firmGroupOf(o.firme):'—';
    var f=F[g]||(F[g]={k:g,lib:o.firme?a2FirmeTxt(o.firme):'Sans prop firm',firme:o.firme,nC:0,ids:{},net:0,frais:0,R:{},g:0,p:0});
    f.nC++;f.net+=o.net;f.frais+=o.frais;o.L.forEach(function(x){if(!f.ids[x.id]){f.ids[x.id]=x}})});
  var L=Object.keys(F).map(function(k){var f=F[k], ps=Object.keys(f.ids).map(function(i){return f.ids[i]});
    f.n=ps.length;f.g=ps.filter(function(x){return x.net>0}).length;f.p=ps.filter(function(x){return x.net<0}).length;
    var R=ps.map(function(x){return x.R}).filter(swNum);f.Rm=R.length?swsMoy(R):null;f.taux=f.n?f.g/f.n*100:null;return f}).sort(function(a,b){return b.net-a.net});
  var best=L[0];
  var lec=L.length<2?'Une seule prop firm '+D.B.sur+' : <b>'+a2E(best.lib)+'</b>.':'Ta meilleure firme en trading : <b>'+a2E(best.lib)+'</b> (<b class="'+st2Sgn(best.net)+'">'+st2M(best.net,true)+'</b>).';
  return swsBlocHTML({id:'sws-b-firmes',ico:'firme',titre:'Par prop firm',lec:lec,cls:'large',
    lecX:'Une position se compte une fois par firme pour la réussite et le R ; son net additionne les comptes de la firme.',
    corps:'<div class="st2-pfs"><div class="st2-pf-l">'+L.map(function(f){return swsLigneCompte(f,0,true)}).join('')+'</div></div>'});
}

/* ══════════ 10. La page vierge : aucune position clôturée ══════════ */
function swsViergeHTML(D){
  var et=[['plus','Ouvre une position','Son actif, son sens, son stop de départ et ses cibles, sur tes comptes.'],['bouclier','Clôture-la','À la cible, au stop, sur son invalidation ou à la main : son net entre dans le solde du compte.'],['courbe','Lis-toi ici','Ton résultat, ton edge en R, ta tenue, ton exécution et tes comptes, rubrique par rubrique.']];
  var H=[18,-10,26,8,-16,30,12,-6,22,36,-12,16,28,-8,40,20], cum=0, pts=H.map(function(v,i){cum+=v;return [(i+.5)/H.length*600,cum]});
  var mx=Math.max.apply(null,pts.map(function(p){return p[1]}).concat([0])), mn=Math.min.apply(null,pts.map(function(p){return p[1]}).concat([0]));
  var Y=function(v){return 150-(v-mn)/((mx-mn)||1)*130};
  var d='M0 '+Y(0).toFixed(1)+pts.map(function(p){return ' L'+p[0].toFixed(1)+' '+Y(p[1]).toFixed(1)}).join('');
  var fant='<div class="st2-sc fant" aria-hidden="true"><svg viewBox="0 0 600 160" preserveAspectRatio="none" aria-hidden="true"><line class="z" x1="0" x2="600" y1="'+Y(0).toFixed(1)+'" y2="'+Y(0).toFixed(1)+'" vector-effect="non-scaling-stroke"/>'
    +'<path class="gh" d="'+d+'" vector-effect="non-scaling-stroke"/></svg></div>'
    +'<div class="st2-cb fant" aria-hidden="true">'+H.map(function(v,i){return '<i class="'+(v>0?'g':'p')+'" style="--h:'+(Math.abs(v)/40*100).toFixed(0)+'%;--q:'+i+'"></i>'}).join('')+'</div>';
  // (le sélecteur « Réel · Démo » reste là : un monde sans position, l'autre en a peut-être)
  var dm=D.monde==='demo', seg=swsMondeSeg();
  return '<section class="st2-salle st2-vierge t-nul" id="sws-vierge" aria-labelledby="sws-vierge-t" data-carre>'
    +'<div class="st2-s-c"><span class="st2-s-mot bas" aria-hidden="true" style="--n:5">'+(dm?'Démo':'Swing')+'</span><div class="st2-s-g st2-vi-d">'
      +'<div class="st2-s-lab'+(seg?' st2-vi-m':'')+'"><h1 class="st2-t">Statistiques · Swing</h1>'+(typeof stmVueSegHTML==='function'?stmVueSegHTML():'')+seg+'</div>'
      +'<h2 id="sws-vierge-t">'+(dm?'Tes statistiques démo naîtront de tes positions démo':'Tes statistiques naîtront de tes positions')+'</h2>'
      +'<p>'+(dm?'Ouvre une position sur un compte démo, avec son stop et ses cibles, puis clôture-la : ton résultat, ton edge en R, ta tenue et ton exécution à l’entraînement se liront ici, sans jamais se mêler à tes comptes réels.'
        :'Ouvre une position avec son stop et ses cibles, puis clôture-la : ton résultat, ton edge en R, ta tenue, ton exécution et tes comptes se liront ici.')+'</p>'
      +'<ol class="st2-vi-e">'+et.map(function(e,i){return '<li style="--q:'+i+'"><span class="st2-tv-i">'+(e[0]==='plus'?a2Ico('plus'):st2Ico(e[0]))+'</span><div><b>'+(i+1)+'. '+e[1]+'</b><span>'+e[2]+'</span></div></li>'}).join('')+'</ol>'
      +'<div class="st2-vi-b"><button type="button" class="a2-btn st2-or" data-sws-act="ouvrir">'+a2Ico('plus')+'Ouvrir une position</button>'
      +'<button type="button" class="a2-btn" data-sws-act="cockpit">'+swsIco('swing')+'Le cockpit swing</button></div></div>'
    +'<div class="st2-s-d st2-vi-f">'+fant+'<p class="st2-vi-l">Ici, ta courbe et une barre par position clôturée.</p></div></div></section>';
}

/* ══════════ 11. Les branchements ══════════
   renderStats (index.html) : en mode Swing, la page des positions ; sinon, #sws se cache et #st2 se redessine tel quel.
   switchView : la liste des comptes se ferme quand on quitte la page.
   La bascule Scalping · Swing posée sur la page (jdModeChoisir sans « aller ») écrit le mode : saveUserData redessine la
   page ouverte (st2Planifier → renderStats), dans le nouveau mode. Rester sur la page quand on bascule depuis la barre
   du haut demande mode.js (jdModePageSur / jdModePageRendre : renderStats()). */
(function(){
  if(typeof renderStats==='function'){
    var rs=renderStats;
    renderStats=function(){
      if(swsActif()){try{swsRendre(typeof getUserData==='function'?getUserData():null)}catch(e){console.error('stats swing:',e)}return}
      swsMontrer(false);swsPopFermer(true);
      var t=document.getElementById('sws-tt');if(t)t.classList.remove('on');
      return rs.apply(this,arguments);
    };
  }
  if(typeof switchView==='function'){
    var sv=switchView;
    switchView=function(v){
      if(v!=='stats'){swsPopFermer(true);var t=document.getElementById('sws-tt');if(t)t.classList.remove('on')}
      return sv.apply(this,arguments);
    };
  }
})();
