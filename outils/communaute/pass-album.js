/* ══════════════════════════════════════════════════════════════════════
   LE CODEX DU MINOTOR PASS : L'ALBUM (outils/communaute/pass-album.js ; préfixe pcd, état PCD_U)
   Les cartes de pass-codex.js et pass-codex-2.js (et l'héroïne de pass-mythes.js), à collectionner : l'onglet « Codex » du
   Minotor Pass (les familles, la rareté, « Seulement les miennes »), la fiche d'une carte (son mythe ou son histoire, la leçon de
   trading, ses liens vers Learning et le dictionnaire), « Ce jour dans l'histoire des marchés ». Une carte se gagne — jamais ne
   s'achète : les tâches (la moisson d'une colonne), les coffres, l'Oracle de Delphes, les quêtes, le boss de la semaine, « Ce jour
   dans l'histoire » ; une carte déjà à toi se change en Mint’or. Elle ne se vend pas au marché des traders (elle dit ce que tu as
   appris et tenu). users/{uid}.pass.cx = {carte: instant} ; cxNv : les dernières arrivées pas encore vues.
   ══════════════════════════════════════════════════════════════════════ */
var PCD={}, PCD_L=[], PCD_FAMI={}, PCD_U={g:'tout',f:'',r:'tout',miens:false,vu:''};
var PCD_DB=[0,10,25,60,150,400,1000];   // une carte en double : des Mint’or, selon sa rareté
(function(){
  PCD_FAM.forEach(function(f){PCD_FAMI[f[0]]={id:f[0],nom:f[1],sous:f[2],ic:f[3],g:f[4],n:0}});
  PCD_BRUT.forEach(function(x){
    if(!x||PCD[x[0]])return;
    var d=String(x[9]||''), n=d.charAt(0)==='n';if(n)d=d.slice(1);
    var c={id:x[0],f:x[1],r:Math.max(1,Math.min(6,x[2]|0)),nom:x[3],sous:x[4],ic:x[5],txt:x[6],lec:x[7],l:[],t:[],d:'',md:'',an:0,ne:n};
    c.rk=PCD_RK[c.r];
    String(x[8]||'').split(/\s+/).forEach(function(z){if(/^l:/.test(z))c.l.push(z.slice(2));else if(/^t:/.test(z))c.t.push(z.slice(2))});
    if(/^\d{4}-\d{2}-\d{2}$/.test(d)){c.d=d;c.md=d.slice(5);c.an=+d.slice(0,4)}else if(/^\d{4}$/.test(d))c.an=+d;
    PCD[c.id]=c;PCD_L.push(c);if(PCD_FAMI[c.f])PCD_FAMI[c.f].n++;
  });
})();
function pcdCarte(id){return typeof id==='string'&&Object.prototype.hasOwnProperty.call(PCD,id)?PCD[id]:null}
function pcdEtat(P){P=P||psEtat();if(!P)return null;if(!P.cx||typeof P.cx!=='object'||Array.isArray(P.cx))P.cx={};if(!Array.isArray(P.cxNv))P.cxNv=[];return P}
function pcdA(P,id){return !!(P&&P.cx&&Object.prototype.hasOwnProperty.call(P.cx,id)&&pcdCarte(id))}
function pcdNb(P,f){P=pcdEtat(P);var n=0;Object.keys(P.cx).forEach(function(id){var c=pcdCarte(id);if(c&&(!f||c.f===f))n++});return n}
function pcdRare(c){return PS_RARE[c.rk]||PS_RARE.commun}
// Le symbole d'une carte : un symbole d'Apple, sinon un caractère (une lettre grecque, une forme).
function pcdSym(c,cls){
  // le Minotaure : le sceau du taureau de Minotor (celui du dos des objets à l'ouverture d'un coffre)
  if(c.ic==='taureau')return '<span class="pcd-sym pcd-sym-t'+(cls?' '+cls:'')+'" aria-hidden="true"><svg viewBox="0 0 120 120"><use href="#jd-seal"/></svg></span>';
  // le Cyclope : son œil unique (pass.js, PS_CYCLOPE)
  if(c.ic==='cyclope'&&typeof psI==='function')return '<span class="pcd-sym'+(cls?' '+cls:'')+'" aria-hidden="true">'+psI('cyclope')+'</span>';
  if(typeof JD_SF!=='undefined'&&JD_SF[c.ic])return '<span class="pcd-sym'+(cls?' '+cls:'')+'" aria-hidden="true">'+jdSF(c.ic,'ps-ic')+'</span>';
  return '<span class="pcd-sym pcd-sym-c'+(cls?' '+cls:'')+'" aria-hidden="true">'+esc(c.ic||c.nom.charAt(0))+'</span>';
}
/* Le visuel d'une carte (et du boss de la semaine, qui montre la carte de son monstre) : LE SEUL point où il se dessine — l'album,
   la fiche, « Ce jour dans l'histoire », le boss, la carte qui se retourne quand on la gagne. Les œuvres des musées (en or sur noir,
   le cadre de la rareté) arrivent par psArtHTML(id, taille) — une autre partie du chantier, pass-art.* — : si elle existe et rend
   quelque chose, c'est l'œuvre ; sinon le médaillon d'aujourd'hui (le symbole blanc sur sa tuile grise, le point de la rareté).
   Les tailles : 's' (une tuile, 34 px), '' (l'album, 52), 'g' (« Ce jour », 60), 'xl' (la fiche, le boss, 96), 'rv' (la carte qui se
   retourne, 132) ; 'g gc' : une Divine ou une Primordiale de l'album (le médaillon de 'g', mais une carte entière pour les œuvres). */
function pcdMedHTML(c,cls){
  if(typeof psArtHTML==='function'){try{var a=psArtHTML(c.id,cls||'m');if(a)return a}catch(e){console.error('codex, œuvre :',e)}}
  return '<span class="pcd-med'+(cls?' '+cls:'')+'" style="--c:'+pcdRare(c).c+'">'+pcdSym(c)+'<i class="ps-rd" style="--c:'+pcdRare(c).c+'"></i></span>';
}
function pcdDateTxt(c){
  if(c.d){var x=new Date(c.d+'T12:00:00'), j=x.getDate();var t=(j===1?'1er':j)+' '+x.toLocaleDateString('fr-FR',{month:'long'})+' '+c.an;return c.ne?'Né le '+t:t}
  return c.an?String(c.an):'';
}

/* ── Gagner une carte ──
   R : un identifiant, ou {r: rareté (1 à 6)} — une carte tirée de cette rareté, d'abord parmi celles que tu n'as pas (trois fois sur
   quatre), jamais une carte datée (elles viennent de « Ce jour dans l'histoire », sauf o.dates). */
function pcdTirer(r,P,o){
  o=o||{};var L=PCD_L.filter(function(c){return c.r===r&&(o.dates||!c.md)});
  if(!L.length)L=PCD_L.filter(function(c){return c.r===r});if(!L.length)return null;
  var neuves=L.filter(function(c){return !pcdA(P,c.id)});
  if(neuves.length&&psHasard()<.75)L=neuves;
  return L[Math.floor(psHasard()*L.length)%L.length];
}
function pcdDonner(P,R,lib,o){
  o=o||{};P=pcdEtat(P);if(!P)return null;
  var c=typeof R==='string'?pcdCarte(R):(R&&R.r?pcdTirer(Math.max(1,Math.min(6,R.r|0)),P,R):null);if(!c)return null;
  var out={id:c.id};
  if(pcdA(P,c.id)){out.db=1;out.dr=PCD_DB[c.r];P.dr+=out.dr;P.tot.cxDb=(Number(P.tot.cxDb)||0)+1}
  else{
    P.cx[c.id]=Date.now();P.cxNv=[c.id].concat(P.cxNv.filter(function(x){return x!==c.id})).slice(0,40);
    var j=o.jour||psAuj(), J=P.j[j]=P.j[j]||{};J.cxg=(Number(J.cxg)||0)+1;P.tot.cxg=(Number(P.tot.cxg)||0)+1;
    out.neuve=1;try{pcdJalons(P)}catch(e){console.error('codex, jalons :',e)}
  }
  if(!o.sansTx)psTx(P,{k:'carte',c:c.id,l:(lib?lib+' · ':'')+'carte du Codex',dr:out.dr||0,db:out.db||0});
  return out;
}
// Les jalons du Codex : 50, 150, 300 cartes, tout le Codex, chaque famille entière — des insignes ; et quelques titres.
function pcdJalons(P){
  var n=pcdNb(P), tot=PCD_L.length, ins=function(id){if(typeof psInsDonner==='function')psInsDonner(P,id)};
  var titre=function(id,lib){if(psObjet(id)&&!psPossede(P,id))psDonner(P,{o:id},lib,'codex')};
  if(n>=50)ins('o:cx50');if(n>=150){ins('o:cx150');titre('t-c-150','Codex : 150 cartes')}
  if(n>=300)ins('o:cx300');if(n>=tot){ins('o:cxall');titre('t-c-all','Codex : toutes les cartes')}
  var g={myt:1,tra:1,cul:1};
  PCD_FAM.forEach(function(f){var k=pcdNb(P,f[0]);if(k>=PCD_FAMI[f[0]].n){ins('o:cx-'+f[0])}else g[f[4]]=0});
  if(g.myt)titre('t-c-myt','Codex : toute la mythologie');if(g.tra)titre('t-c-tra','Codex : les légendes et les événements');if(g.cul)titre('t-c-cul','Codex : toute la culture des traders');
}

/* ── Ce jour dans l'histoire des marchés ──
   L'événement de cette date (le jour et le mois, toutes années), sinon le plus proche à trois jours près (« Cette semaine dans
   l'histoire »), sinon le prochain à venir. Ouvrir l'histoire du jour la fait entrer dans ton Codex (une fois). */
function pcdCeJour(iso){
  iso=iso||psAuj();var md=iso.slice(5), auj=function(m){return PCD_L.filter(function(c){return c.md===m}).sort(function(a,b){return b.r-a.r||a.an-b.an})};
  var L=auj(md);if(L.length)return {c:L[0],autres:L.slice(1),exact:1,iso:iso};
  for(var k=1;k<=3;k++){var a=auj(psDec(iso,-k).slice(5)), b=auj(psDec(iso,k).slice(5));if(a.length)return {c:a[0],ecart:-k,iso:iso};if(b.length)return {c:b[0],ecart:k,iso:iso}}
  for(var k2=4;k2<=40;k2++){var n=auj(psDec(iso,k2).slice(5));if(n.length)return {c:n[0],bientot:k2,iso:iso}}
  return null;
}
function pcdCeJourLu(P,iso){P=pcdEtat(P);return !!(P&&P.hi&&P.hi[iso||psAuj()])}
function pcdCeJourLire(){
  if(!psPeut())return null;
  var P=pcdEtat(), iso=psAuj(), H=pcdCeJour(iso);if(!H)return null;
  if(!P.hi||typeof P.hi!=='object'||Array.isArray(P.hi))P.hi={};
  var r=null;
  if(!P.hi[iso]){
    P.hi[iso]=H.c.id;Object.keys(P.hi).sort().slice(0,-40).forEach(function(k){delete P.hi[k]});
    psCompter('his','his:'+iso);
    if(!H.bientot&&!pcdA(P,H.c.id))r=pcdDonner(P,H.c.id,'Ce jour dans l’histoire des marchés');
    psChange();
  }
  pcdFicheOuvrir(H.c.id,{hist:1});
  if(r&&r.neuve)psToast({t:H.c.nom,b:'Entre dans ton Codex · '+esc(pcdRare(H.c).nom),ap:pcdMedHTML(H.c,'s')});
  return r;
}
function pcdCeJourHTML(H,P,court){
  if(!H)return '';
  var c=H.c, a=pcdA(P,c.id), lu=pcdCeJourLu(P), date=new Date(H.iso+'T12:00:00');
  var quand=H.exact?'Ce jour dans l’histoire des marchés':H.bientot?'Bientôt dans l’histoire des marchés':'Cette semaine dans l’histoire des marchés';
  var dj=(date.getDate()===1?'1er':date.getDate())+' '+date.toLocaleDateString('fr-FR',{month:'long'});
  var etat=lu?(a?'Lue · dans ton Codex':'Lue'):H.bientot?'À venir':a?'Déjà dans ton Codex':'À lire aujourd’hui : la carte entre dans ton Codex';
  return '<div class="pcd-hj'+(court?' court':'')+'">'
    +'<span class="ps-sur">'+psI('calendrier')+esc(quand)+'<time datetime="'+H.iso+'">'+esc(dj)+'</time></span>'
    +'<div class="pcd-hj-c">'+pcdMedHTML(c,'g')
      +'<span class="pcd-hj-t"><em>'+esc(pcdDateTxt(c))+'</em><b>'+esc(c.nom)+'</b><span>'+esc(c.sous)+'</span></span></div>'
    +(court?'':'<p class="pcd-hj-x">'+esc(c.txt.split(/(?<=\.)\s/)[0])+'</p>')
    +'<div class="pcd-hj-a"><span class="ps-cs'+(lu||a?' fait':'')+'">'+(lu||a?psI('coche'):psI('calendrier'))+esc(etat)+'</span>'
      +'<button type="button" class="ps-b ps-recl" onclick="pcdCeJourLire()">'+(lu?'Relire l’histoire':'Lire l’histoire')+'</button></div>'
  +'</div>';
}

/* ── L'onglet « Codex » ── */
function pcdFiltre(P){
  var U=PCD_U;
  return PCD_L.filter(function(c){var F=PCD_FAMI[c.f];
    if(U.g!=='tout'&&F.g!==U.g)return false;if(U.f&&c.f!==U.f)return false;
    if(U.r!=='tout'&&c.rk!==U.r)return false;if(U.miens&&!pcdA(P,c.id))return false;return true})
    // la hiérarchie (7 novembre 2026 : « une carte légendaire ne ressemble pas à une commune ») : les plus rares d'abord, les tiennes
    // avant les autres à rareté égale ; l'album, la fiche et ‹ › suivent le même ordre
    .sort(function(a,b){return pcdRare(b).rang-pcdRare(a).rang||(pcdA(P,b.id)?1:0)-(pcdA(P,a.id)?1:0)});
}
function pcdCodexHTML(C){
  var P=pcdEtat(C.P), U=PCD_U, n=pcdNb(P), tot=PCD_L.length;
  // les familles du groupe choisi (la famille choisie n'appartient plus au groupe : elle s'efface)
  if(U.f&&U.g!=='tout'&&PCD_FAMI[U.f].g!==U.g)U.f='';
  var grp='<div class="ps-seg" id="pcd-g" role="radiogroup" aria-label="Le domaine du Codex" onkeydown="psSegTouche(event)">'+PCD_GRP.map(function(x){var on=U.g===x[0];
      var k=x[0]==='tout'?n:PCD_FAM.filter(function(f){return f[4]===x[0]}).reduce(function(s,f){return s+pcdNb(P,f[0])},0), t=x[0]==='tout'?tot:PCD_FAM.filter(function(f){return f[4]===x[0]}).reduce(function(s,f){return s+PCD_FAMI[f[0]].n},0);
      return '<button type="button" role="radio" id="pcd-g-'+x[0]+'" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" class="'+(on?'on':'')+'" onclick="pcdChoisir(\'g\',\''+x[0]+'\')">'+x[1]+' <em>'+k+'/'+t+'</em></button>'}).join('')+'</div>';
  var fams=PCD_FAM.filter(function(f){return U.g==='tout'||f[4]===U.g});
  var fam='<div class="ps-seg pcd-fam" id="pcd-fa" role="radiogroup" aria-label="La famille" onkeydown="psSegTouche(event)">'
    +[['','Toutes']].concat(fams.map(function(f){return [f[0],f[1]]})).map(function(x){var on=U.f===x[0];
      var k=x[0]?pcdNb(P,x[0])+'/'+PCD_FAMI[x[0]].n:'';
      return '<button type="button" role="radio" id="pcd-fa-'+(x[0]||'tout')+'" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" class="'+(on?'on':'')+'" onclick="pcdChoisir(\'f\',\''+x[0]+'\')">'+esc(x[1])+(k?' <em>'+k+'</em>':'')+'</button>'}).join('')+'</div>';
  var rar='<div class="ps-seg ps-seg-r" id="pcd-r" role="radiogroup" aria-label="La rareté" onkeydown="psSegTouche(event)">'+PS_RAR_F.map(function(x){var on=U.r===x[0];
      return '<button type="button" role="radio" id="pcd-r-'+x[0]+'" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'" class="'+(on?'on':'')+'" onclick="pcdChoisir(\'r\',\''+x[0]+'\')">'+(x[0]!=='tout'?'<i class="ps-rd" style="--c:'+PS_RARE[x[0]].c+'"></i>':'')+esc(x[1])+'</button>'}).join('')+'</div>';
  var sw='<button type="button" class="ps-sw" id="pcd-miens" role="switch" aria-checked="'+!!U.miens+'" onclick="PCD_U.miens=!PCD_U.miens;PCD_U.lim=60;pcdRedessiner(\'pcd-miens\')"><span class="ps-sw-t" aria-hidden="true"><i></i></span>Seulement les miennes</button>';
  var L=pcdFiltre(P), familles=!U.f&&U.r==='tout'&&!U.miens, lim=U.lim||60, grille;
  // sans famille ni filtre : les familles, comme les chapitres d'un album ; sinon les cartes, soixante à la fois
  if(familles)grille='<ul class="pcd-fams" role="list">'+fams.map(function(f){var k=pcdNb(P,f[0]), t=PCD_FAMI[f[0]].n;
      return '<li><button type="button" class="pcd-fm" id="pcd-fm-'+f[0]+'" onclick="pcdChoisir(\'f\',\''+f[0]+'\',\'pcd-fa-'+f[0]+'\')" aria-label="'+esc(f[1]+' : '+k+' cartes sur '+t)+'">'
        +'<span class="ps-tu g">'+psI(f[3])+'</span><span class="pcd-fm-t"><b>'+esc(f[1])+'</b><em>'+esc(f[2])+'</em>'
        +'<span class="pcd-fm-p"><span class="ps-pg'+(k>=t?' ok':'')+'" aria-hidden="true"><i style="--p:'+(t?k/t:0).toFixed(3)+'"></i></span><span>'+k+' / '+t+'</span></span></span>'+psI('droite')+'</button></li>'}).join('')+'</ul>';
  // la hiérarchie (7 novembre 2026, pcdFiltre) : les plus rares d’abord ; les Divines et Primordiales en grand (deux colonnes)
  if(!familles)grille=L.length?'<ul class="pcd-gr" role="list">'+L.slice(0,lim).map(function(c){return pcdTuileHTML(c,P)}).join('')+'</ul>'
      +(L.length>lim?'<button type="button" class="ps-b pcd-plus" id="pcd-plus" onclick="PCD_U.lim=(PCD_U.lim||60)+60;pcdRedessiner(\'pcd-plus\')">Afficher les '+Math.min(60,L.length-lim)+' suivantes · '+(L.length-lim)+' de plus</button>':'')
    :'<p class="ps-vide-t">Aucune carte ici pour l’instant. Les tâches, les coffres, l’Oracle, les quêtes et le boss de la semaine en donnent.</p>';
  var p=tot?n/tot:0;
  var tete='<div class="pcd-tete"><div class="pcd-tete-k"><b>'+psNb(n)+'</b><span>sur '+psNb(tot)+' cartes</span></div>'
    +'<span class="ps-pg pcd-pg" role="img" aria-label="'+esc(n+' cartes sur '+tot)+'"><i style="--p:'+p.toFixed(3)+'"></i></span>'
    +'<p class="pcd-tete-n">'+psI('collection')+'Les tâches (chaque moisson), les coffres, l’Oracle de Delphes, les quêtes, le boss de la semaine et « Ce jour dans l’histoire » donnent des cartes. Une carte en double se change en Mint’or.</p></div>';
  var H=pcdCeJour();
  return psSec('Le Codex','La mythologie grecque, les légendes du trading, les grands événements des marchés et la culture des traders : chaque carte, son histoire et sa leçon.',tete,'pcd-sec-t')
    +(H?psSec('Ce jour dans l’histoire des marchés','Chaque jour, l’événement des marchés de cette date — et sa carte.',pcdCeJourHTML(H,P),'pcd-sec-hj'):'')
    +psSec('L’album',familles?esc(fams.length+' familles · choisis-en une pour voir ses cartes'):esc(L.length+(L.length>1?' cartes':' carte'))+' · '+esc(L.filter(function(c){return pcdA(P,c.id)}).length+' à toi'),
      '<div class="pcd-filtres">'+grp+fam+'<div class="pcd-fl2">'+rar+sw+'</div></div>'+grille,'pcd-sec-al');
}
function pcdTuileHTML(c,P){
  var a=pcdA(P,c.id), nv=a&&P.cxNv.indexOf(c.id)>=0, F=PCD_FAMI[c.f], R=pcdRare(c), gr=R.rang>=5;
  // une Divine ou une Primordiale : en grand (deux colonnes), son sous-titre en plus ; une Olympienne un cran au-dessus des autres
  return '<li class="pcd-li'+(gr?' gr':R.rang===4?' ol':'')+'"><button type="button" class="pcd-c r-'+c.rk+(a?' a':' non')+(gr?' gr':'')+'" id="pcd-c-'+c.id+'" onclick="pcdFicheOuvrir(\''+c.id+'\')" aria-label="'+esc(c.nom+', '+R.nom+', '+F.nom+(a?'':' : pas encore dans ton Codex')+(nv?', nouvelle':''))+'">'
    +pcdMedHTML(c,gr?'g gc':'')+(a?'':'<span class="pcd-c-v" aria-hidden="true">'+psI('verrou')+'</span>')+(nv?'<em class="pcd-c-nv" aria-hidden="true">Nouvelle</em>':'')
    +'<span class="pcd-c-t"><b>'+esc(c.nom)+'</b>'+(gr?'<em>'+esc(c.sous)+'</em>':'')+'<span class="ps-cr"><i class="ps-rd" style="--c:'+R.c+'"></i>'+esc(R.nom)+(c.an?' · '+c.an:'')+'</span></span></button></li>';
}
function pcdChoisir(k,v,focus){
  if(k==='g'){PCD_U.g=v;PCD_U.f=''}else if(k==='f')PCD_U.f=v;else PCD_U.r=v;
  PCD_U.lim=60;
  pcdRedessiner(focus||('pcd-'+(k==='f'?'fa':k)+'-'+(v||'tout')));
}
// Un filtre redessine l'onglet et garde le focus sur ce qu'on a touché.
function pcdRedessiner(focusId){
  if(typeof psOnglet==='function')psOnglet('codex');
  var b=focusId&&document.getElementById(focusId);if(b)b.focus({preventScroll:true});
  if(typeof psSegCaler==='function')psSegCaler();
}

/* ── La fiche d'une carte (une fenêtre de verre, la page figée ; ‹ › et ← → d'une carte à l'autre de l'album filtré ; Échap) ── */
function pcdFicheHTML(c,P,o){
  var a=pcdA(P,c.id), F=PCD_FAMI[c.f], R=pcdRare(c), L=pcdFiltre(P), i=L.indexOf(c);
  var liens=c.l.map(function(id){var l=typeof lrnLecon==='function'?lrnLecon(id):null;return l?'<button type="button" class="pcd-lien" onclick="pcdLecon(\''+id+'\')">'+psI('livre')+'<span><em>Dans Learning</em><b>'+esc(l.t)+'</b></span>'+psI('droite')+'</button>':''}).join('')
    +c.t.map(function(id){var t=typeof dicoTerme==='function'?dicoTerme(id):null;return t?'<button type="button" class="pcd-lien" onclick="pcdTerme(\''+id+'\')">'+psI('livre')+'<span><em>Au dictionnaire</em><b>'+esc(t.t)+'</b></span>'+psI('droite')+'</button>':''}).join('');
  var src=c.md?'« Ce jour dans l’histoire des marchés » le '+pcdDateTxt(c).replace(/^Né le /,'').replace(/ \d{4}$/,'')+', le coffre du Minotaure, les quêtes':'Les tâches, les coffres, l’Oracle de Delphes, les quêtes, le boss de la semaine';
  var Q=typeof PQT_QUETES!=='undefined'?PQT_QUETES.filter(function(q){return q.c===c.id||q.e.some(function(e){return e[4]===c.id})}):[];
  if(Q.length)src='La quête « '+Q[0].nom+' »'+(src?' · '+src:'');
  return '<div class="ps-fs-b pcd-f-b r-'+c.rk+'" role="document">'
    +'<div class="pcd-f-h"><span class="ps-cr"><i class="ps-rd" style="--c:'+R.c+'"></i>'+esc(R.nom)+' · '+esc(F.nom)+'</span>'
      +'<span class="pcd-f-nav">'+(L.length>1&&i>=0?'<button type="button" class="ps-b ps-rond" aria-label="Carte précédente" onclick="pcdFicheVoisine(-1)">'+psI('gauche')+'</button><button type="button" class="ps-b ps-rond" aria-label="Carte suivante" onclick="pcdFicheVoisine(1)">'+psI('droite')+'</button>':'')
      +'<button type="button" class="ps-b ps-rond" aria-label="Fermer" onclick="pcdFicheFermer()">'+psI('croix')+'</button></span></div>'
    +'<div class="pcd-f-c">'+pcdMedHTML(c,'xl')+'<div class="pcd-f-t">'+(c.an?'<em>'+esc(pcdDateTxt(c))+'</em>':'')+'<h2 id="pcd-f-titre">'+esc(c.nom)+'</h2><p>'+esc(c.sous)+'</p></div></div>'
    +(a?'<p class="pcd-f-x" id="pcd-f-x">'+esc(c.txt)+'</p><div class="pcd-f-le"><span class="ps-sur">'+psI('lumiere')+'La leçon pour ton trading</span><p>'+esc(c.lec)+'</p></div>'
      :'<p class="pcd-f-x pcd-f-non" id="pcd-f-x">'+psI('verrou')+'Pas encore dans ton Codex : son histoire et sa leçon s’ouvrent quand tu la gagnes.</p><p class="pcd-f-src"><b>Où la trouver</b> '+esc(src)+'</p>')
    +(liens?'<div class="pcd-f-l">'+liens+'</div>':'')
    +(a?'<p class="pcd-f-a">'+psI('coche')+'Dans ton Codex depuis le '+esc(new Date(P.cx[c.id]).toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'}))+'</p>':'')
    +'<p class="pcd-f-note">Une carte se gagne, elle ne s’achète pas. Les faits de cette carte sont publics ; aucun conseil d’achat ou de vente.</p>'
  +'</div>';
}
function pcdFicheOuvrir(id,o){
  var c=pcdCarte(id), P=pcdEtat();if(!c||!P)return false;
  var ov=document.getElementById('pcd-f');
  if(!ov){ov=document.createElement('div');ov.id='pcd-f';ov.className='ps-fs pcd-f';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');
    ov.setAttribute('aria-labelledby','pcd-f-titre');ov.setAttribute('aria-describedby','pcd-f-x');ov.setAttribute('data-casse','non');ov.setAttribute('data-lx','non');document.body.appendChild(ov);
    ov.addEventListener('mousedown',function(e){if(e.target===ov)pcdFicheFermer()})}
  if(!ov.classList.contains('on'))PCD_U.avant=document.activeElement;
  PCD_U.vu=id;
  ov.innerHTML=pcdFicheHTML(c,P,o||{});
  // vue : elle n'est plus « Nouvelle »
  var k=P.cxNv.indexOf(id);if(k>=0){P.cxNv.splice(k,1);psSauver();try{if(typeof psTabsMaj==='function')psTabsMaj(false)}catch(e){}
    var t=document.querySelector('#pcd-c-'+id+' .pcd-c-nv');if(t)t.remove()}
  document.documentElement.classList.add('pcd-on');
  if(!ov.classList.contains('on')){ov.classList.remove('on');void ov.offsetWidth;ov.classList.add('on')}
  var f=ov.querySelector('.pcd-f-nav button:last-child');if(f)f.focus({preventScroll:true});
  return true;
}
function pcdFicheFermer(){
  var ov=document.getElementById('pcd-f');if(!ov||!ov.classList.contains('on'))return;
  ov.classList.remove('on');document.documentElement.classList.remove('pcd-on');
  var b=(PCD_U.vu&&document.getElementById('pcd-c-'+PCD_U.vu))||PCD_U.avant;
  if(b&&b.focus&&document.contains(b))b.focus({preventScroll:true});
}
function pcdFicheVoisine(s){
  var P=pcdEtat(), L=pcdFiltre(P), i=L.findIndex(function(c){return c.id===PCD_U.vu});if(i<0||L.length<2)return;
  var c=L[(i+s+L.length)%L.length];pcdFicheOuvrir(c.id);
  var b=document.querySelector('#pcd-f .pcd-f-nav button:'+(s<0?'first-child':'nth-child(2)'));if(b)b.focus({preventScroll:true});
}
function pcdLecon(id){pcdFicheFermer();if(typeof lrnOuvrir==='function'){if(typeof currentView!=='undefined'&&currentView!=='learning'&&typeof switchView==='function')switchView('learning');setTimeout(function(){lrnOuvrir(id)},120)}}
function pcdTerme(id){pcdFicheFermer();if(typeof dicoOuvrir==='function')dicoOuvrir(id)}
document.addEventListener('keydown',function(e){
  var ov=document.getElementById('pcd-f');
  if(!ov||!ov.classList.contains('on'))return;
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();pcdFicheFermer();return}
  if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&!(document.activeElement&&/INPUT|TEXTAREA/.test(document.activeElement.tagName))){e.preventDefault();pcdFicheVoisine(e.key==='ArrowLeft'?-1:1);return}
  if(e.key==='Tab'){var L=[].slice.call(ov.querySelectorAll('button'));if(!L.length)return;var i=L.indexOf(document.activeElement);
    if(e.shiftKey&&i<=0){e.preventDefault();L[L.length-1].focus()}else if(!e.shiftKey&&(i===L.length-1||i<0)){e.preventDefault();L[0].focus()}}
},true);
// La Communauté en plein écran : Échap ferme la fiche, jamais la Communauté (comme l'ouverture d'un coffre).
(function(){
  if(typeof cmxCouvert==='function'){var b=cmxCouvert;cmxCouvert=function(){if(document.documentElement.classList.contains('pcd-on'))return true;return b.apply(this,arguments)}}
})();

/* ── Une carte de plus à chaque coffre ouvert (en plus de l'objet) : Hermès une Mortelle ou Héroïque, Ploutos une Héroïque ou
   Titan, Midas une Titan ou Olympienne, le Minotaure une Olympienne et plus (et les cartes datées) ; dite au Grand Livre. ── */
var PCD_COF={bronze:[[1,70],[2,30]],argent:[[2,65],[3,35]],or:[[3,65],[4,35]],minotaure:[[4,60],[5,32],[6,8]]};
(function(){
  if(typeof psCoffreOuvrir!=='function')return;
  var b=psCoffreOuvrir;psCoffreOuvrir=function(t){
    var r=b.apply(this,arguments);
    try{if(r&&PCD_COF[t]&&psPeut()){var P=psEtat(), T=PCD_COF[t], x=psHasard()*100, rr=T[0][0];for(var i=0;i<T.length;i++){x-=T[i][1];if(x<0){rr=T[i][0];break}}
      var c=pcdDonner(P,{r:rr,dates:t==='minotaure'},PS_COFFRES[t].nom);if(c){r.carte=c.id;r.carteDb=c.db||0;psSauver()}}}catch(e){console.error('codex, coffre :',e)}
    return r};
})();
