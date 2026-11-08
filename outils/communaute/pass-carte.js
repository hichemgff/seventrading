/* ══════════════════════════════════════════════════════════════════════
   LE PASS : « MA CARTE » ET L'APERÇU EN GRAND DU TRÉSOR (outils/communaute/pass-carte.js, avec pass.css ; préfixe psc, état PSC)
   Lot 3 du Pass inspiré du Prop Pass de Lucid (31 octobre 2026), au langage de Minotor :
   · l'onglet « Ma carte » (entre Trésor et Succès) : à gauche une liste groupée d'iOS en dix sections — le pseudo (réglé dans
     « Ta présence »), l'avatar, le cadre, la bannière, la typographie, le titre, la citation, l'ambiance, « Mes quatre chiffres »
     et les insignes ; une section dépliée montre ce que tu possèdes en rangée (survoler ou parcourir au clavier le montre sur ta
     carte sans le porter, un clic ou Entrée le porte) ; à droite ta carte en grand, collée sous la barre du Pass ;
   · l'aperçu en grand du Trésor (pscApercuPanneau) : l'objet en situation — un cadre sur ta photo et dans une ligne du Fil ; une
     bannière, un titre, une citation, un avatar, une typographie ou une ambiance sur ta carte entière ; un habillage sur TON VRAI
     certificat (vcDessiner : ton dernier payout, sinon ton dernier challenge validé, sinon un exemple marqué « Exemple ») — puis
     son nom, sa rareté, d'où il vient et ses gestes (porter, retirer, vendre à la Néo-Agora ; le marché des traders s'il est là).
   Rien de natif, aucun title ; rien ne bouge en mouvement réduit ; une seule capsule d'or (« Tout réclamer », ailleurs).
   ══════════════════════════════════════════════════════════════════════ */
var PSC={ouv:'a',sv:null,cv:{},cvL:[],tCv:0};
// Les dix sections de « Ma carte » : l'emplacement de ce qu'on porte (eq), le libellé, le genre d'objet, le symbole.
var PSC_SEC=[
  {f:'pseudo',l:'Pseudo',ic:'tag'},
  {f:'a',l:'Avatar',t:'avatar',ic:'profil',plus:'avatars'},
  {f:'c',l:'Cadre',t:'cadre',ic:'photo',plus:'cadres'},
  {f:'b',l:'Bannière',t:'banniere',ic:'banniere',plus:'bannières'},
  {f:'p',l:'Typographie',t:'police',ic:'aa',plus:'typographies'},
  {f:'t',l:'Titre',t:'titre',ic:'titre',plus:'titres'},
  {f:'q',l:'Citation',t:'citation',ic:'citation',plus:'citations'},
  {f:'m',l:'Ambiance',t:'ambiance',ic:'eclat',plus:'ambiances'},
  {f:'ch',l:'Mes quatre chiffres',ic:'chiffres'},
  {f:'in',l:'Insignes',ic:'trophee'}
];
// Ce que dit « Sans » quand on le choisit.
var PSC_SANS_MSG={avatar:'Ta photo revient partout dans la Communauté.',cadre:'Ta photo n’a plus de cadre.',titre:'Plus de titre sous ton pseudo.',
  citation:'Plus de citation sur ta carte.',ambiance:'Ta carte reprend ses couleurs.',banniere:'Ta carte reprend la bannière de départ.',police:'Ton pseudo reprend la police du système.'};
function pscI(n){
  if(n==='aa')return '<svg class="ps-ic" viewBox="0 0 24 24" aria-hidden="true"><text x="12" y="17" text-anchor="middle" font-size="14" font-weight="700" font-family="-apple-system,Inter,sans-serif">Aa</text></svg>';
  if(n==='citation')return '<svg class="ps-ic" viewBox="0 0 24 24" aria-hidden="true"><text x="12" y="23" text-anchor="middle" font-size="26" font-weight="700" font-family="Georgia,serif">“</text></svg>';
  var m={tag:'tag',profil:'person_crop_circle',photo:'photo',banniere:'photo_on_rectangle',titre:'bookmark',eclat:'sparkles',chiffres:'chart_bar',trophee:'rosette'}[n];
  return m&&typeof jdSF==='function'?jdSF(m,'ps-ic'):psI(n);
}
function pscSec(f){return PSC_SEC.find(function(x){return x.f===f})||null}

/* ═══ L'ONGLET « MA CARTE » ═══ */
function pscCarteHTML(C){
  var P=C.P, moi=sfMoi();
  var liste='<ul class="psc-list" aria-label="Ce que porte ta carte">'+PSC_SEC.map(function(s){return pscRowHTML(s,P)}).join('')+'</ul>';
  return '<div class="psc-g" id="psc">'
    +'<div class="psc-l">'+psSec('Ma carte','Ce que voient les autres traders : ton profil, le Classement, tes images. '+pscConsigne(),liste,'psc-sec')+'</div>'
    +'<aside class="psc-c" aria-label="Ta carte de trader"><div class="psc-carte" id="psc-carte">'+psCarteDe(moi,'psc-tc')+'</div>'
      +'<div class="ps-tc-act"><button type="button" class="ps-b" onclick="psCartePartager()">'+psI('partager')+'<span>Partager ma carte</span></button>'
      +'<button type="button" class="ps-b ps-rond" aria-label="Télécharger ma carte en image" data-tip="Télécharger ma carte en image" onclick="psCarteTelecharger()">'+psI('telecharger')+'</button></div>'
      +'<p class="psc-c-n">Ton avatar remplace ta photo partout dans la Communauté ; ta typographie, ton pseudo sur ta carte, ta plaque, le podium et ton profil.</p></aside>'
  +'</div>';
}
// La consigne : à la souris, survoler montre et un clic porte ; au doigt (rien ne se survole), toucher porte et la carte le montre
// (jusqu'à 980 px, elle est en haut).
function pscConsigne(){
  var mm=function(q){return !!(window.matchMedia&&matchMedia(q).matches)};
  return mm('(hover:none)')?'Touche un objet pour le porter : ta carte'+(mm('(max-width:980px)')?', en haut,':'')+' le montre.'
    :'Survole un objet pour le voir sur ta carte, un clic pour le porter.';
}
// L'aperçu d'une ambiance : la carte dans sa nappe (celle du haut de ton Pass), pas seulement l'accent de sa barre.
function pscAmbEnv(h,id){if(!(id&&typeof PS_AMB!=='undefined'&&PS_AMB[id]))return h;if(typeof psCosRegle==='function')psCosRegle('amb-'+id);return '<div class="psc-ap-amb ps-'+id+'">'+h+'</div>'}
// La valeur d'une section : ce que tu portes (ou « Sans »).
function pscValeur(s,P){
  if(s.f==='pseudo'){var S=typeof socProfil==='function'?socProfil():{};return S.pseudo||'À choisir'}
  if(s.f==='ch')return psChiffresCles(P.eq).map(function(k){return PS_CHIFFRES[k]}).join(' · ');
  if(s.f==='in'){var t=psInsListe(P,999), n=pscInsPortes(P).length;return !t.length?'Pas encore d’insigne':n?psPl(n,'insigne')+' sur ta carte':'Aucun sur ta carte'}
  var o=psObjet(psPorte(P,s.f));
  return o&&o.t===s.t?o.nom:(PS_SANS[s.t]||'—');
}
function pscInsPortes(P){var t=psInsListe(P,999);return (Array.isArray(P.eq.in)?P.eq.in:[]).filter(function(x,i,a){return t.indexOf(x)>=0&&a.indexOf(x)===i}).slice(0,3)}
function pscRowHTML(s,P){
  var v=pscValeur(s,P);
  if(s.f==='pseudo')return '<li class="psc-it" data-f="pseudo"><button type="button" class="psc-row" id="psc-r-pseudo" onclick="psAller(\'presence\')">'
    +'<span class="ps-tu">'+pscI(s.ic)+'</span><span class="psc-row-l">'+s.l+'<em>Modifier dans Ta présence</em></span><span class="psc-row-v">'+esc(v)+'</span>'+psI('droite','psc-chev')+'</button></li>';
  var ouv=PSC.ouv===s.f;
  return '<li class="psc-it'+(ouv?' ouv':'')+'" data-f="'+s.f+'"><button type="button" class="psc-row" id="psc-r-'+s.f+'" aria-expanded="'+ouv+'" aria-controls="psc-o-'+s.f+'" onclick="pscPlier(\''+s.f+'\')">'
    +'<span class="ps-tu">'+pscI(s.ic)+'</span><span class="psc-row-l">'+s.l+'</span><span class="psc-row-v">'+esc(v)+'</span>'+psI('droite','psc-chev')+'</button>'
    +(ouv?'<div class="psc-o" id="psc-o-'+s.f+'">'+(s.f==='ch'?pscChiffresHTML(P):s.f==='in'?pscInsignesHTML(P):pscOptsHTML(s,P))+'</div>':'')+'</li>';
}
/* Une section d'objets dépliée : « Sans » (s'il a un sens), puis ce que tu possèdes de ce genre, du plus rare au moins rare ; une
   rangée qui défile, en radiogroup (← → Début Fin ; le focus et le survol montrent l'objet sur ta carte, un clic ou Entrée le porte). */
function pscOptsHTML(s,P){
  var mes=Object.keys(PS_OBJ).filter(function(id){return PS_OBJ[id].t===s.t&&P.inv[id]})
    .sort(function(a,b){return PS_RARE[PS_OBJ[b].r].rang-PS_RARE[PS_OBJ[a].r].rang||(PS_OBJ[a].nom<PS_OBJ[b].nom?-1:1)});
  var cur=psPorte(P,s.f)||(s.t==='banniere'?'b-nuit':'');
  var L=(PS_SANS[s.t]&&s.t!=='banniere'?['']:[]).concat(mes);
  if(L.indexOf(cur)<0)cur=L[0]||'';
  var moi=sfMoi();
  var ops=L.map(function(id){
    var o=id?PS_OBJ[id]:null, on=id===cur, nom=o?o.nom:PS_SANS[s.t];
    var ap=o?psApercuHTML(id,'s'):(s.t==='avatar'?'<span class="ps-ap ps-ap-cadre t-s">'+psAvNu(moi,psPseudoMoi(),'m')+'</span>':s.t==='cadre'?'<span class="ps-ap ps-ap-cadre t-s">'+psAvMoi('m')+'</span>':'<span class="ps-ap-vide">'+psI('croix')+'</span>');
    return '<button type="button" role="radio" class="psc-op'+(on?' on':'')+(o?' r-'+o.r:' sans')+'" id="psc-op-'+s.f+'-'+(id||'sans')+'" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" data-id="'+id+'"'
      +' onclick="pscPorter(\''+s.f+'\',\''+id+'\')" onmouseenter="pscSurvol(\''+s.f+'\',\''+id+'\')" onfocus="pscSurvol(\''+s.f+'\',\''+id+'\')">'
      +'<span class="psc-op-ap">'+ap+'</span><b>'+esc(nom)+'</b>'
      +(o?'<span class="ps-cr"><i class="ps-rd" style="--c:'+PS_RARE[o.r].c+'" aria-hidden="true"></i>'+PS_RARE[o.r].nom+'</span>':'<span class="ps-cr">'+(s.t==='avatar'?'Sans avatar':'Rien de porté')+'</span>')
      +(on?'<span class="psc-op-ok" aria-hidden="true">'+psI('coche')+'</span>':'')+'</button>';
  }).join('');
  return '<div class="psc-opts"><div class="psc-rg" role="radiogroup" aria-label="'+esc('Choisir : '+s.l.toLowerCase())+'" onkeydown="pscOptTouche(event)" onmouseleave="pscSurvol()" onfocusout="pscSortie(event)">'+ops+'</div>'
    +'<button type="button" class="ps-lien psc-plus" onclick="pscTrouver(\''+s.t+'\')">'+esc('Trouver d’autres '+s.plus)+psI('droite')+'</button></div>'
    +(mes.length<=1?'<p class="psc-note">Les coffres, la Néo-Agora et la piste de la saison en donnent d’autres.</p>':'');
}
// « Mes quatre chiffres » : huit bascules (sept sans la synchro Tradovate : « Séances vérifiées » n'est qu'à qui l'a, psChVu),
// quatre au plus (dans l'ordre où tu les choisis), une au moins ; jamais un montant.
function pscChiffresHTML(P){
  var ch=psChiffresCles(P.eq), V=psChiffresVal(sfMoi(),psDe(sfMoi()),null);
  return '<div class="psc-ch" role="group" aria-label="Mes quatre chiffres : quatre au plus">'+Object.keys(PS_CHIFFRES).filter(psChVu).map(function(k){
    var i=ch.indexOf(k), on=i>=0, plein=ch.length>=4, seul=on&&ch.length===1, off=(!on&&plein)||seul;
    return '<button type="button" class="psc-chb'+(on?' on':'')+'" id="psc-ch-'+k+'" aria-pressed="'+on+'"'+(off?' aria-disabled="true" data-tip="'+(seul?'Garde au moins un chiffre':'Quatre au plus : retire-en un d’abord')+'"':'')
      +' onclick="pscChiffre(\''+k+'\')"><span class="psc-chb-o" aria-hidden="true">'+(on?i+1:'')+'</span><span class="psc-chb-t"><b>'+esc(PS_CHIFFRES[k])+'</b><em>'+psNb(V[k]||0)+'</em></span></button>';
  }).join('')+'</div><p class="psc-note">Quatre au plus, dans l’ordre où tu les choisis : ils s’affichent sur ta carte, chez toi comme chez les autres.</p>';
}
// Les insignes du Classement de l'alpha que tu as gagnés : trois au plus sur ta carte.
function pscInsignesHTML(P){
  var mes=psInsListe(P,999), on=pscInsPortes(P);
  if(!mes.length)return '<p class="psc-vide">'+psI('trophee')+'<span>Termine une semaine dans le top 10 du Classement de l’alpha pour gagner ton premier insigne.</span></p>';
  return '<div class="psc-ch psc-ins" role="group" aria-label="Tes insignes : trois au plus sur ta carte">'+mes.map(function(id,x){
    var i=on.indexOf(id), b=i>=0, off=!b&&on.length>=3, I=psInsInfo(id);
    return '<button type="button" class="psc-chb'+(b?' on':'')+'" id="psc-in-'+x+'" data-ins="'+esc(id)+'" aria-pressed="'+b+'"'+(off?' aria-disabled="true" data-tip="Trois au plus : retire-en un d’abord"':'')
      +' aria-label="'+esc(psInsNom(id))+'" onclick="pscInsigne(this.dataset.ins)">'+psInsMiniHTML(id,1)+'<span class="psc-chb-t"><b>'+esc(I.titre)+'</b><em>'+esc(I.per)+'</em></span></button>';
  }).join('')+'</div>';
}

/* ═══ LES GESTES DE « MA CARTE » ═══ */
// Le corps redessiné sur place (sans le fondu d'un changement d'onglet), le focus remis.
function pscCorps(foc){
  var c=document.getElementById('ps-corps');if(!c||PSU.onglet!=='carte')return;
  var h=psCorpsHTML(psCalc());c.innerHTML=h;c.dataset.h=h;pscApres();
  if(foc){var e=document.getElementById(foc);if(e)e.focus({preventScroll:true})}
}
function pscPlier(f){PSC.ouv=PSC.ouv===f?'':f;PSC.sv=null;pscCorps('psc-r-'+f)}
// Montrer un objet sur ta carte sans le porter (le survol, le focus) ; rien = ce que tu portes.
function pscSurvol(f,id){
  var sv=f?{f:f,id:id||''}:null;
  // ce que tu portes déjà n'est pas un aperçu
  if(sv){var s0=pscSec(f), P=psEtat(), cur=s0&&s0.t?(psPorte(P,f)||(s0.t==='banniere'?'b-nuit':'')):'';if(s0&&s0.t&&cur===sv.id)sv=null}
  var k=sv?sv.f+'|'+sv.id:'';
  if((PSC.sv?PSC.sv.f+'|'+PSC.sv.id:'')===k)return;
  PSC.sv=sv;
  var el=document.getElementById('psc-carte');if(!el)return;
  var o=sv&&sv.id?psObjet(sv.id):null, s=sv?pscSec(sv.f):null;
  el.innerHTML=pscAmbEnv(psCarteDe(sfMoi(),'psc-tc'+(sv?' psc-sv':''),sv),sv&&sv.f==='m'?sv.id:'')
    +(sv?'<span class="psc-sv-n">'+esc('Aperçu · '+(o?o.nom:(s&&PS_SANS[s.t])||'Sans')+' · un clic pour le porter')+'</span>':'');
}
function pscSortie(e){var g=e.currentTarget;if(!e.relatedTarget||!g.contains(e.relatedTarget))pscSurvol()}
function pscOptTouche(e){
  var g=e.currentTarget, L=[].slice.call(g.querySelectorAll('[role=radio]')), i=L.indexOf(document.activeElement);if(i<0)return;
  var k=e.key, j=k==='ArrowRight'||k==='ArrowDown'?i+1:k==='ArrowLeft'||k==='ArrowUp'?i-1:k==='Home'?0:k==='End'?L.length-1:-99;
  if(j===-99)return;e.preventDefault();j=Math.max(0,Math.min(L.length-1,j));
  L.forEach(function(b,x){b.tabIndex=x===j?0:-1});L[j].focus();
  try{L[j].scrollIntoView({block:'nearest',inline:'nearest',behavior:psCalmeU()?'auto':'smooth'})}catch(_){}
}
// Porter (ou « Sans ») : partout tout de suite ; un message le dit.
function pscPorter(f,id){
  var s=pscSec(f);if(!s||!s.t)return;
  PSC.sv=null;
  if(!id){
    var P=psEtat();if(!P.eq[f])return;
    psRetirer(s.t);psToast({t:PS_SANS[s.t]||'Retiré',b:PSC_SANS_MSG[s.t]||'',ap:psI('coche')});pscMontrer();return;
  }
  var o=psObjet(id);if(!o)return;
  // ce que tu portes déjà, même sans l'avoir choisi (Système, la bannière de départ) : rien ne s'écrit, rien ne se publie
  var cur=psPorte(psEtat(),f)||(s.t==='banniere'?'b-nuit':'');if(cur===id)return;
  if(psEquiper(id)){psToast({t:o.nom,b:(typeof PS_PORTE_MSG!=='undefined'&&PS_PORTE_MSG[o.t])||'Tu le portes maintenant, partout dans la Communauté.',ap:psApercuHTML(id,'s')});pscMontrer()}
}
// Jusqu'à 980 px, ta carte est en haut, souvent hors de vue quand tu choisis : elle revient sous la barre du Pass pour te montrer
// ce que tu portes (#psc-carte garde la place de la barre : scroll-margin-top).
function pscMontrer(){
  if(!(window.matchMedia&&matchMedia('(max-width:980px)').matches))return;
  var c=document.getElementById('psc-carte');if(!c)return;
  try{c.scrollIntoView({block:'nearest',behavior:psCalmeU()?'auto':'smooth'})}catch(_){}
}
function pscChiffre(k){
  if(!psPeut()||!psChVu(k))return;
  var P=psEtat(), ch=psChiffresCles(P.eq).slice(), i=ch.indexOf(k);
  if(i>=0){if(ch.length<=1)return;ch.splice(i,1)}else{if(ch.length>=4)return;ch.push(k)}
  P.eq.ch=ch;psChange(true);
}
function pscInsigne(id){
  if(!psPeut())return;
  var P=psEtat(), on=pscInsPortes(P), i=on.indexOf(id);
  if(psInsListe(P,999).indexOf(id)<0)return;
  if(i>=0)on.splice(i,1);else{if(on.length>=3)return;on.push(id)}
  P.eq.in=on;psChange(true);
}
// « Trouver d'autres … » : le marché des traders filtré sur ce genre (pass-marche.js), sinon le trésor de ce genre (tous ses objets,
// où les trouver). Depuis la feuille du bas (le téléphone), elle se ferme d'abord.
function pscTrouver(t){
  if(typeof spFermer==='function'&&document.querySelector('#sf-prof.on .psc-sheet'))spFermer(true);
  if(typeof psmTrouver==='function'&&psmTrouver(t))return;
  PSU.col=t;PSU.rar='tout';PSU.miens=false;PSU.vu='';psOnglet('collection');
  var b=document.getElementById('ps-s-collection')||document.getElementById('ps-t-collection');if(b)b.focus({preventScroll:true});
}

/* ═══ L'APERÇU EN GRAND DU TRÉSOR ═══
   s : '' (la colonne) ou 'sh' (la feuille du téléphone) — des identifiants à part. */
function pscApercuPanneau(id,s){
  var o=psObjet(id);if(!o)return '<p class="ps-vide-t">Choisis un objet pour le voir en grand.</p>';
  s=s||'';var P=psEtat(), moi=sfMoi(), a=!!P.inv[id], f=psFente(o.t), on=psPorte(P,f)===id, R=PS_RARE[o.r], x=s?'-'+s:'';
  var dep=!a&&typeof psmDepot==='function'?psmDepot(P,id):null;
  var sc;
  if(o.t==='cadre')sc='<div class="psc-ap-cadre"><span class="psc-ap-ph">'+psCadrerForce(psAvMoi('xl'),id)+'</span>'
    +'<span class="psc-ap-pub" aria-hidden="true">'+psCadrerForce(psAvMoi('m'),id)+'<span class="psc-ap-pub-t"><b>'+esc(psPseudoMoi())+'</b>'+psSceauDe(moi,'mini')+'<em>à l’instant · Séance</em></span></span>'
    +'<span class="psc-ap-li" aria-hidden="true"><i></i><i></i></span></div>';
  else if(o.t==='cert')sc='<div class="psc-ap-cert att" data-k="'+id+'" role="img" aria-label="'+esc('Ton certificat avec l’habillage '+o.nom)+'"><span class="psc-ap-att">Le certificat se dessine…</span></div>'
    +'<p class="psc-ap-src"></p><p class="psc-ap-n">Pour tes prochains certificats : ceux déjà publiés gardent leur habillage.</p>';
  else sc='<div class="psc-ap-tc">'+pscAmbEnv(psCarteDe(moi,'psc-tc-ap',{f:f,id:id}),o.t==='ambiance'?id:'')+'</div>';
  var G=[];
  if(a){
    if(on){G.push('<span class="ps-cs fait">'+psI('coche')+'Porté</span>');
      var base=(o.t==='cert'&&id==='k-labyrinthe')||(o.t==='police'&&id==='p-systeme');
      if(!base)G.push('<button type="button" class="ps-b" id="psc-ap-g1'+x+'" onclick="pscRetirer(\''+o.t+'\')">Retirer</button>')}
    else G.push('<button type="button" class="ps-b" id="psc-ap-g1'+x+'" onclick="psPorterClic(\''+id+'\')">Porter</button>');
    if(!o.depart&&!on)G.push('<button type="button" class="ps-b" id="psc-ap-ven'+x+'" onclick="pscVendre(\''+id+'\',\''+s+'\')" aria-label="'+esc('Vendre '+o.nom+' à la Néo-Agora pour '+psRemb(id)+' Mint’or')+'">Vendre à la Néo-Agora · '+psDr(psRemb(id))+'</button>');
    // le marché des traders (pass-marche.js) : un objet échangeable, pas porté, tant que le marché est ouvert (PSM_ON)
    if(typeof psmPeutVendre==='function'&&typeof psmVendreOuvrir==='function'&&psmPeutVendre(id)&&!on)G.push('<button type="button" class="ps-b" id="psc-ap-mk'+x+'" onclick="pscMettreEnVente(\''+id+'\')">Mettre en vente au marché</button>');
  }else if(dep){
    // déposé au marché des traders : il revient dans ton trésor si tu le retires (ou au bout de 7 jours)
    G.push('<span class="psc-ap-ou"><b>En vente au marché des traders · '+psDr(dep.px)+'</b><em>Il revient dans ton trésor si tu le retires, ou au bout de 7 jours.</em></span>');
    G.push('<button type="button" class="ps-lien" id="psc-ap-mv'+x+'" onclick="pscVentes()">Mes ventes'+psI('droite')+'</button>');
  }else{
    var A=psAgora(), vit=A.une===id||A.items.indexOf(id)>=0;
    G.push('<span class="psc-ap-ou"><b>Où le trouver</b><em>'+esc(psObjSource(id))+'</em></span>');
    if(vit)G.push('<button type="button" class="ps-lien" id="psc-ap-ag'+x+'" onclick="pscAgora()">À la Néo-Agora aujourd’hui · '+psDr(psPrixAgora(id))+psI('droite')+'</button>');
    if(typeof psmAnnoncesDe==='function'){var M=null;try{M=psmAnnoncesDe(id)}catch(e){}
      if(M&&M.n)G.push('<button type="button" class="ps-lien" id="psc-ap-mv'+x+'" onclick="pscTrouver(\''+o.t+'\')">'+esc(psPl(M.n,'annonce')+' au marché dès')+' '+psDr(M.min)+psI('droite')+'</button>')}
  }
  return '<div class="psc-ap" data-id="'+id+'"><span class="ps-sur">'+psI('eclat')+'Aperçu</span>'+sc
    +'<div class="psc-ap-t"><span class="ps-cr"><i class="ps-rd" style="--c:'+R.c+'" aria-hidden="true"></i>'+R.nom+' · '+esc(PS_TYPE_NOM[o.t]||'')+'</span>'
      +'<h3 id="psc-ap-h'+x+'">'+esc(o.nom)+'</h3><em>'+(a?(on?'Tu le portes':'À toi')+' · '+esc(psObjSource(id)):dep?'À toi · en vente au marché':'Pas encore à toi')+'</em></div>'
    +'<div class="psc-ap-a">'+G.join('')+'</div></div>';
}
// Vendre depuis l'aperçu : le bouton s'en va avec l'objet ; le focus va au titre de l'aperçu (sinon à la vignette), jamais au corps
// de la page. Gardé (« Garder ») : le bouton est toujours là, le focus y est revenu.
async function pscVendre(id,s){
  var x=s?'-'+s:'';
  await psVendreClic(id);
  if(document.getElementById('psc-ap-ven'+x))return;
  var L=[document.getElementById('psc-ap-h'+x),document.getElementById('ps-ob-v-'+id)];
  for(var i=0;i<L.length;i++){var h=L[i];if(!h||!h.getClientRects().length)continue;
    if(h.tagName==='H3')h.tabIndex=-1;h.focus({preventScroll:true});if(document.activeElement===h)return}
}
function pscRetirer(t){psRetirer(t);psToast({t:PS_SANS[t]||'Retiré',b:PSC_SANS_MSG[t]||'Ton habillage de départ revient.',ap:psI('coche')})}
function pscMettreEnVente(id){if(typeof spFermer==='function'&&document.querySelector('#sf-prof.on .psc-sheet'))spFermer(true);if(typeof psmVendreOuvrir==='function')psmVendreOuvrir(id)}
function pscVentes(){if(typeof spFermer==='function'&&document.querySelector('#sf-prof.on .psc-sheet'))spFermer(true);if(typeof psmPage==='function')psmPage('ventes')}
function pscAgora(){if(typeof spFermer==='function'&&document.querySelector('#sf-prof.on .psc-sheet'))spFermer(true);psOnglet('agora')}
// Une vignette du trésor : l'objet en grand dans la colonne ; au téléphone (et jusqu'à 980 px), dans une feuille du bas.
function pscVoir(id,btn){
  if(!psObjet(id))return;
  PSU.vu=id;
  document.querySelectorAll('#ps .ps-ob[data-id]').forEach(function(c){var on=c.dataset.id===id;c.classList.toggle('vu',on);var b=c.querySelector('button.ps-ob-ap');if(b)b.setAttribute('aria-pressed',on)});
  if(window.matchMedia&&matchMedia('(max-width:980px)').matches){pscFeuille(id);return}
  var ap=document.getElementById('psc-apc');if(ap){ap.innerHTML=pscApercuPanneau(id);pscApres()}
  // un lecteur d'écran entend ce qui s'ouvre en grand (une région vivante qui reste dans la page)
  var o=psObjet(id), v=document.getElementById('psc-vif');
  if(!v){v=document.createElement('div');v.id='psc-vif';v.className='cm-sr';v.setAttribute('role','status');v.setAttribute('aria-live','polite');document.body.appendChild(v)}
  v.textContent='Aperçu : '+o.nom+', '+PS_RARE[o.r].nom+' · '+(PS_TYPE_NOM[o.t]||'')+(psEtat().inv[id]?', à toi':', pas encore à toi');
}
function pscFeuille(id){
  if(typeof cmCalqueOuvrir!=='function'||!psObjet(id))return;
  cmCalqueOuvrir('<div class="cm-ov-fond" onclick="spFermer()"></div>'
    +'<div class="cm-sheet psc-sheet" role="dialog" aria-modal="true" aria-labelledby="psc-ap-h-sh" tabindex="-1" data-casse="non" data-lx="non">'
      +'<header class="cm-sheet-h"><h3>Aperçu</h3><button type="button" class="cm-rond" onclick="spFermer()" aria-label="Fermer">'+(typeof cmI==='function'?cmI('croix'):psI('croix'))+'</button></header>'
      +'<div class="cm-sheet-b" id="psc-sh-b">'+pscApercuPanneau(id,'sh')+'</div></div>','Aperçu');
  pscApres();
}
// La feuille ouverte suit ce qui change (porter, vendre…) ; le focus reste où il était.
function pscFeuilleMaj(){
  var b=document.getElementById('psc-sh-b');if(!b||!PSU.vu)return;
  var h=pscApercuPanneau(PSU.vu,'sh');if(b.dataset.h===h)return;
  var f=document.activeElement&&b.contains(document.activeElement)?document.activeElement.id:'';
  b.innerHTML=h;b.dataset.h=h;
  if(f){var e=document.getElementById(f);if(e)e.focus({preventScroll:true});else{var s=b.closest('.cm-sheet');if(s)s.focus({preventScroll:true})}}
}

/* ═══ L'APERÇU DU VRAI CERTIFICAT ═══
   vcDessiner (coffre/certificat.js) dessine le certificat de ton dernier payout, sinon de ton dernier challenge validé, sinon un
   exemple (marqué « Exemple » sur l'image et dans le panneau) — record:false (l'or du record cacherait l'habillage), l'habillage
   passé dans C.psK (l'enveloppe de vcTon l'autorise même sans le posséder). 150 ms d'attente entre deux dessins ; les quatre derniers
   gardés. */
function pscCertSource(){
  var d=getUserData()||{};
  try{var D=typeof a2Donnees==='function'?a2Donnees(d):null, L=(D&&D.pays)||[];
    for(var i=L.length-1;i>=0;i--){var C=typeof vcDonnees==='function'?vcDonnees('pay',L[i].id):null;if(C)return {C:C,cle:'pay:'+L[i].id,lib:'Ton dernier payout'}}}catch(e){}
  try{var V=typeof vcChallenges==='function'?vcChallenges(d):[];
    for(var j=0;j<V.length;j++){var C2=vcDonnees('chal',V[j].id);if(C2)return {C:C2,cle:'chal:'+V[j].id,lib:'Ton dernier challenge validé'}}}catch(e){}
  var auj=psAuj(), j2=typeof vcJour==='function'?vcJour(auj):auj;
  return {ex:1,cle:'ex',lib:'Exemple',C:{type:'pay',id:'exemple',record:false,titre:'PAYOUT',sous:'CERTIFICAT',label:'Exemple de payout',montant:2500,firme:'Exemple',compte:'Exemple',date:auj,
    lignes:[['Prop firm','Exemple'],['Compte','Exemple'],['Date',j2],['Payout','Exemple'],['Au total','Exemple'],['Cumul chez elle','Exemple']],serie:'MT-EXEMPLE'}};
}
function pscCertPoser(k){
  var S=pscCertSource(), X=PSC.cv[k+'|'+S.cle], fait=false;
  document.querySelectorAll('.psc-ap-cert[data-k="'+k+'"]').forEach(function(h){
    if(!h.getClientRects().length)return;
    if(!X){h.classList.add('att');return}
    if(h.querySelector('canvas')===X.cv){fait=true;return}
    h.classList.remove('att');h.innerHTML='';h.appendChild(X.cv);
    if(X.ex)h.insertAdjacentHTML('beforeend','<span class="psc-ex">Exemple</span>');
    var cap=h.nextElementSibling;
    if(cap&&cap.classList.contains('psc-ap-src'))cap.textContent=X.ex?'Un exemple : ton premier payout ou ton premier challenge validé prendra sa place.':X.lib+', avec cet habillage.';
    fait=true;
  });
  return fait||!!X;
}
function pscCertDessiner(k){
  clearTimeout(PSC.tCv);
  PSC.tCv=setTimeout(async function(){
    if(!document.querySelector('.psc-ap-cert[data-k="'+k+'"]'))return;
    var S=pscCertSource(), cle=k+'|'+S.cle;
    if(!PSC.cv[cle]){
      if(typeof vcDessiner!=='function')return;
      var C=Object.assign({},S.C,{record:false,psK:k});
      var cv=null;try{cv=await vcDessiner(C)}catch(e){console.warn('pass, aperçu du certificat :',e&&e.message);return}
      if(!cv)return;
      cv.className='psc-cv';cv.setAttribute('aria-hidden','true');
      PSC.cv[cle]={cv:cv,ex:!!S.ex,lib:S.lib};PSC.cvL.push(cle);
      while(PSC.cvL.length>4){var v=PSC.cvL.shift();if(v!==cle)delete PSC.cv[v]}
    }
    pscCertPoser(k);
  },150);
}
// Après chaque dessin du Pass (ou de la feuille) : les certificats à poser, la feuille qui suit, son retour de focus.
function pscApres(){
  var sh=document.querySelector('#sf-prof.on .psc-sheet');
  if(sh){pscFeuilleMaj();var v=PSU.vu&&document.getElementById('ps-ob-v-'+PSU.vu);if(v&&typeof CM!=='undefined')CM.feuilleRetour=v}
  document.querySelectorAll('.psc-ap-cert[data-k]').forEach(function(h){
    if(!h.getClientRects().length)return;
    var k=h.dataset.k;if(!pscCertPoser(k))pscCertDessiner(k);
  });
}
