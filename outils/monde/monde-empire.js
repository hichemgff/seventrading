/* ══════════════════════════════════════════════════════════════════════
   Le monde Minotor — ton empire raconté (outils/monde/), au fil du mythe (le challenge est ton Labyrinthe, la Discipline
   ton fil d'Ariane). Choix de l'utilisateur : « donner du sens au jeu ».
   - Le GUIDE d'arrivée (la première fois, puis à revoir depuis « Ton empire » ou les commandes) : six étapes, la caméra
     vole vers ce qu'elles racontent — Cnossos et le Labyrinthe, une île = une prop firm, un édifice = un compte (chantier =
     challenge en cours, étendard vert = validé, temple doré = financé payé, tholos de porphyre = live, colonnes tombées =
     cramé), une trière = un payout, le mémorial, puis les Travaux, l'or et les Jeux. Gardé dans users/{uid}.monde.guide.
   - Le panneau « Ton empire » (bouton de la barre du haut) : quatre onglets — Empire (tes comptes île par île, avec « Y
     aller » qui t'amène devant l'édifice et « Fiche »), Les Travaux (monde-missions.js), Embellir (monde-deco.js) et Les
     Jeux (monde-defis.js).
   ══════════════════════════════════════════════════════════════════════ */
var MDE_ONGLETS=[['empire','Empire','empire'],['missions','Les Travaux','mission'],['embellir','Embellir','pinceau'],['defis','Les Jeux','chrono']];
function mdEmpireOuvrir(ong){
  var S=MD;if(!S)return;
  ong=ong||S.empOng||'empire';S.empOng=ong;
  var p=document.getElementById('md-pan');if(!p)return;
  var dispo=MDE_ONGLETS.filter(function(o){return o[0]==='empire'||o[0]==='missions'&&typeof mdmPanneauHTML==='function'||o[0]==='embellir'&&typeof mddPanneauHTML==='function'||o[0]==='defis'&&typeof mdfPanneauHTML==='function'});
  var corps='';
  try{corps=ong==='missions'?mdmPanneauHTML(S):ong==='embellir'?mddPanneauHTML(S):ong==='defis'?mdfPanneauHTML(S):mdEmpireHTML(S)}catch(e){console.warn('empire :',e);corps='<p class="md-vide">Ce panneau n’a pas pu s’afficher.</p>'}
  var N=S.niv;
  p.className='md-pan md-pan-l on';
  p.innerHTML='<header><div><b>Ton empire</b><em>Niveau '+N.n+' · '+N.xp+' XP · '+mdOr(S).solde+' or</em></div><button type="button" class="md-rond" onclick="mdPanFermer()" aria-label="Fermer">'+mdIco('fermer')+'</button></header>'
    +'<div class="md-em-tabs" role="tablist">'+dispo.map(function(o){return '<button type="button" role="tab" aria-selected="'+(o[0]===ong)+'" class="'+(o[0]===ong?'on':'')+'" onclick="mdEmpireOuvrir(\''+o[0]+'\')">'+mdIco(o[2])+'<span>'+o[1]+'</span></button>'}).join('')+'</div>'
    +'<div class="md-em-b" data-ong="'+ong+'">'+corps+'</div>';
}
/* L'onglet « Empire » : les chiffres, puis tes comptes île par île. */
var MDE_ETATS={'c-actif':['Chantier','c'],'c-valide':['Validé','v'],'c-crame':['Ruine','r'],'f-actif':['Financé','v'],'f-payout':['Financé · payé','o'],'f-crame':['Ruine','r']};
function mdEmpireHTML(S){
  var F=S.F, B=S.batis||[], actifs=B.filter(function(b){return b.k==='c-actif'||b.k==='f-actif'||b.k==='f-payout'}).length, tomb=B.filter(function(b){return /crame/.test(b.k)}).length;
  var pay=(S.D.payouts||[]).reduce(function(s,p){return s+p.montant},0);
  var parIle={};B.forEach(function(b,i){var id=b.ile&&!b.ile.hub?b.ile.id:'_hub';(parIle[id]=parIle[id]||[]).push(i)});
  var iles=S.W.iles.filter(function(il){return parIle[il.id]}).sort(function(a,b){return parIle[b.id].length-parIle[a.id].length});
  var ligne=function(i){var b=B[i], e=MDE_ETATS[b.k]||['',''], et=e[0], cl=e[1];
    if(b.c.live&&!/crame/.test(b.k)){et='Live'+(b.e.nbP?' · payé':'');cl='li'}
    if(b.k==='c-actif')et='Chantier · '+Math.round(Math.max(0,Math.min(1,b.c.prog||0))*100)+' %';
    if(b.e.nbP&&b.c.phase==='funded')et+=' ×'+b.e.nbP;
    return '<div class="md-eb"><span class="md-eb-e '+cl+'">'+mdE(et)+'</span><span class="md-eb-n"><b>'+mdE(b.c.nom)+'</b><em>'+mdE(mdEmpirePhrase(b))+'</em></span>'
      +'<button type="button" class="md-rond" onclick="mdEmpireAller('+i+')" data-tip="Y aller" aria-label="Y aller">'+mdIco('pin')+'</button>'
      +'<button type="button" class="md-rond" onclick="mdOuvrirCompte(MD.batis['+i+'])" data-tip="Ouvrir la fiche" aria-label="Ouvrir la fiche">'+mdIco('fleche')+'</button></div>'};
  var groupes=iles.map(function(il){
    return '<section class="md-em-s"><header>'+(typeof fLogo==='function'?fLogo(il.nom,'md-em-lg'):'')+'<b>'+mdE(il.nom)+'</b><em>'+parIle[il.id].length+' édifice'+(parIle[il.id].length>1?'s':'')+'</em>'
      +'<button type="button" class="md-btn md-em-go" onclick="mdEmpireIle(\''+il.id+'\')">'+mdIco('marche')+'Y aller</button></header>'+parIle[il.id].map(ligne).join('')+'</section>'}).join('')
    +(parIle._hub?'<section class="md-em-s"><header><span class="md-ile-or md-em-lg" aria-hidden="true"></span><b>À Cnossos</b><em>Firme à préciser</em></header>'+parIle._hub.map(ligne).join('')+'</section>':'');
  return '<div class="md-faits"><span><b>'+actifs+'</b>en cours</span><span><b>'+F.val+'</b>validés</span><span><b>'+F.nbPay+'</b>payouts</span><span><b>'+tomb+'</b>tombés</span></div>'
    +'<div class="md-em-legende"><b>Comment lire ton empire</b><span><i class="c"></i>Chantier : un challenge en cours, ses colonnes montent avec ta progression</span><span><i class="v"></i>Étendard vert : un challenge validé</span><span><i class="o"></i>Temple doré : un financé qui a payé</span><span><i class="li"></i>Tholos de porphyre : un compte live</span><span><i class="r"></i>Colonnes tombées : un compte cramé, compté au mémorial</span><span><i class="y"></i>Une trière au large par payout : '+mdM(pay)+' gardés par le Minotaure</span></div>'
    +'<button type="button" class="md-btn md-em-guide" onclick="mdGuideOuvrir()">'+mdIco('livre')+'Revoir le guide</button>'
    +(groupes||'<p class="md-vide">Ajoute tes comptes dans « Mes comptes » : chacun deviendra un édifice sur l’île de sa prop firm.</p>');
}
function mdEmpirePhrase(b){
  var c=b.c;
  if(/crame/.test(b.k))return 'Tombé'+(c.crameLe?' le '+mdmJourCourt(c.crameLe):'');
  if(b.k==='c-valide')return 'Validé'+(c.valideLe?' le '+mdmJourCourt(c.valideLe):'');
  if(b.k==='c-actif')return (c.taille?mdM(c.taille)+' · ':'')+'challenge en cours';
  return (c.taille?mdM(c.taille)+' · ':'')+(c.live?'live':'financé')+(b.e.nbP?' · '+b.e.nbP+' payout'+(b.e.nbP>1?'s':''):'');
}
/* « Y aller » : à pied, devant la façade de l'édifice, face à lui. */
function mdEmpireAller(i){
  var S=MD;if(!S)return;var b=S.batis[i];if(!b)return;var L=b.lot, d=(L.d||10)/2+4.5;
  var x=L.x+(L.fx||0)*d, z=L.z+(L.fz||1)*d;
  mdMode('marche');mdTeleporter(S,x,z,Math.atan2(L.x-x,L.z-z));S.camPitch=.22;S.camDist=9;mdPanFermer();
  mdInvite(S,'<b>'+mdE(b.c.nom)+'</b><span>'+mdE(mdEmpirePhrase(b))+'</span><button type="button" class="md-btn" onclick="mdOuvrirCompte(MD.batis['+i+'])">Ouvrir la fiche</button>');
  clearTimeout(S.empInvT);S.empInvT=setTimeout(function(){if(MD===S&&!S.proche)mdInvite(S,null)},6000);
}
function mdEmpireIle(id){var S=MD;if(!S)return;var i=S.W.iles.findIndex(function(il){return il.id===id});if(i<0)return;mdMode('marche');mdAllerIle(i);mdPanFermer()}

/* ── Le guide d'arrivée ── */
function mdGuideEtapes(S){
  var W=S.W, B=S.batis||[], E=[];
  var parIle={};B.forEach(function(b){if(b.ile&&!b.ile.hub)parIle[b.ile.id]=(parIle[b.ile.id]||0)+1});
  var ileP=W.iles.slice().sort(function(a,b){return (parIle[b.id]||0)-(parIle[a.id]||0)})[0]||W.iles[0];
  E.push({t:'Bienvenue dans ton empire',x:'Ce monde est construit avec ton vrai parcours de trader : chaque compte, chaque payout, chaque règle tenue s’y voit. Au centre, Cnossos et le Labyrinthe du Minotaure, gardé par ses lions et ses dieux de marbre et de bronze ; autour, les îles.',
    v:{tx:0,tz:0,d:1150,pitch:.92,yaw:.6}});
  if(ileP)E.push({t:'Une île, une prop firm',x:'Chaque île porte les couleurs d’une firme du comparateur : ses propylées au bout du pont, son temple et son logo au fronton, ses bannières. Tes comptes s’installent sur l’île de leur firme.',
    v:{tx:ileP.urb.cx,tz:ileP.urb.cz,d:320,pitch:.62,yaw:ileP.vers+Math.PI/2},lg:ileP.nom});
  var b=B.find(function(x){return x.k==='c-actif'})||B[0];
  E.push({t:'Tes comptes deviennent des édifices',x:b?'Un challenge, c’est ton Labyrinthe : en cours, c’est un chantier dont les colonnes montent avec ta progression ; validé, le temple est achevé et porte un étendard vert ; un financé qui paie se couvre d’or ; un live est une tholos de porphyre ; un compte cramé laisse ses colonnes tombées.':'Ajoute tes comptes dans « Mes comptes » : un challenge en cours devient un chantier dont les colonnes montent avec ta progression, un compte validé un temple achevé, un financé qui paie se couvre d’or.',
    v:b?{tx:b.x,tz:b.z,d:95,pitch:.48,yaw:Math.atan2(b.lot.fx||0,b.lot.fz||1)}:{tx:W.iles[0].urb.cx,tz:W.iles[0].urb.cz,d:160,pitch:.55,yaw:.4},legende:true});
  var N=(S.navires||[]).find(function(n){return n.or})||(S.navires||[]).find(function(n){return n.quai});
  if(N)E.push({t:'Tes payouts, ce sont tes trières',x:'Une trière aux ornements d’or croise au large de Cnossos pour chaque payout ; au cœur du Labyrinthe, le Minotaure garde le trésor. Au port, tu peux prendre la barre d’une galère.',
    v:{tx:N.n.position.x,tz:N.n.position.z,d:140,pitch:.4,yaw:N.n.rotation.y+1.2}});
  var M=(W.memoriaux||[]).find(function(m){return m.x!=null});
  if(M)E.push({t:'Le mémorial',x:'Les comptes tombés ne disparaissent pas : le mémorial de la place les compte. Ils font partie du chemin.',v:{tx:M.x,tz:M.z,d:70,pitch:.42,yaw:.8}});
  E.push({t:'Les Travaux, l’or et les Jeux',x:'Ta Discipline est ton fil d’Ariane : le jour où ton bilan est fait, un fil rouge te guide dans le Labyrinthe jusqu’au Minotaure. Chaque jour, les Travaux récompensent tes bonnes habitudes — poser ton équation, tenir ta Discipline, respecter ta perte max — jamais le risque. Ils rapportent de l’XP et de l’or pour embellir ta cité ; les Jeux t’opposent aux autres traders.',
    v:{tx:0,tz:0,d:420,pitch:.7,yaw:2.2},fin:true});
  return E;
}
function mdGuideOuvrir(){
  var S=MD;if(!S)return;mdPanFermer();
  if(S.vh&&S.vh.moi)mdvhSortir(S,true);if(S.barre)mdBarreQuitter(S,true);
  S.guide={i:0,E:mdGuideEtapes(S)};
  mdMode('ciel');mdGuideMontrer(S);
}
function mdGuideMontrer(S){
  var G=S.guide;if(!G)return;var e=G.E[G.i], el=document.getElementById('md-guide');
  if(!el){el=document.createElement('div');el.id='md-guide';el.className='md-guide';el.setAttribute('role','dialog');el.setAttribute('aria-label','Le guide de ton empire');S.el.appendChild(el)}
  S.vol=Object.assign({},e.v);mdInvite(S,null);
  var leg=e.legende?'<div class="md-em-legende court"><span><i class="c"></i>Chantier</span><span><i class="v"></i>Validé</span><span><i class="o"></i>Payé</span><span><i class="li"></i>Live</span><span><i class="r"></i>Ruine</span></div>':'';
  el.innerHTML='<div class="md-guide-p">'+G.E.map(function(_,k){return '<i class="'+(k===G.i?'on':k<G.i?'vu':'')+'"></i>'}).join('')+'</div>'
    +'<b>'+(e.lg&&typeof fLogo==='function'?fLogo(e.lg,'md-em-lg'):'')+mdE(e.t)+'</b><p>'+mdE(e.x)+'</p>'+leg
    +'<div class="md-guide-b">'+(e.fin?'':'<button type="button" class="md-btn md-guide-pas" onclick="mdGuideFermer()">Passer</button>')
      +(G.i>0?'<button type="button" class="md-btn" onclick="mdGuideAller(-1)">Précédent</button>':'')
      +'<button type="button" class="md-btn md-guide-go" onclick="'+(e.fin?'mdGuideFermer()':'mdGuideAller(1)')+'">'+(e.fin?'C’est parti':'Suivant')+mdIco('fleche')+'</button></div>';
  el.classList.add('on');S.el.classList.add('md-guide-on');
  var go=el.querySelector('.md-guide-go');if(go)setTimeout(function(){try{go.focus({preventScroll:true})}catch(_){}},60);
}
function mdGuideAller(d){var S=MD;if(!S||!S.guide)return;S.guide.i=Math.max(0,Math.min(S.guide.E.length-1,S.guide.i+d));mdGuideMontrer(S)}
function mdGuideFermer(){
  var S=MD;if(!S)return;var el=document.getElementById('md-guide');if(el)el.classList.remove('on');S.el.classList.remove('md-guide-on');
  var etait=!!S.guide;S.guide=null;S.vol=null;
  if(!((getUserData()||{}).monde||{}).guide)mdMondeSauver({guide:1});
  if(etait){mdMode('marche');if(typeof mdmTracker==='function')mdmTracker(S)}
}

/* ── Les crochets : le bouton de la barre du haut, le guide la première fois, Échap et les flèches pendant le guide. ── */
MD_CROCHETS.pret.push(function(S){
  var act=S.el.querySelector('.md-actions');
  if(act&&!document.getElementById('md-b-empire')){var b=document.createElement('button');b.type='button';b.className='md-rond md-rond-em';b.id='md-b-empire';b.setAttribute('data-tip','Ton empire : comptes, Travaux, embellir, Jeux');b.setAttribute('aria-label','Ton empire');
    b.onclick=function(){mdEmpireOuvrir()};b.innerHTML=mdIco('empire');var ref=document.getElementById('md-b-vh')||document.getElementById('md-b-joueurs');act.insertBefore(b,ref)}
  // (« Revoir le guide » dans les commandes)
  var aide=document.getElementById('md-aide');if(aide&&!aide.querySelector('.md-aide-g')){var g=document.createElement('button');g.type='button';g.className='md-btn md-aide-g';g.innerHTML=mdIco('livre')+'Revoir le guide';g.onclick=function(){aide.classList.remove('on');mdGuideOuvrir()};var cr=aide.querySelector('.md-aide-cr');aide.insertBefore(g,cr)}
  if(!((getUserData()||{}).monde||{}).guide&&!window.mdSansGuide){var inv=document.getElementById('md-invite');if(inv)inv.classList.remove('on','info');setTimeout(function(){if(MD===S&&!S.guide)mdGuideOuvrir()},900)}
});
MD_CROCHETS.echap.push(function(S){if(S.guide){mdGuideFermer();return true}var p=document.getElementById('md-pan');if(p&&p.classList.contains('on')){mdPanFermer();return true}});
MD_CROCHETS.touche.push(function(S,k){if(!S.guide)return false;if(k==='arrowright'||k==='enter'){var e=S.guide.E[S.guide.i];if(e.fin)mdGuideFermer();else mdGuideAller(1);return true}if(k==='arrowleft'){mdGuideAller(-1);return true}return k!=='escape'});
