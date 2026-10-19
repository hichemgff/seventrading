/* ══════════════════════════════════════════════════════════════════════
   Le monde Minotor — les missions (outils/monde/). Choix de l'utilisateur : « donner du sens au jeu ».
   Chaque jour, des missions récompensent les bonnes habitudes du trader — poser son équation du risque, tenir sa
   Discipline, respecter sa perte max, noter sa séance, écrire le mot du jour — et JAMAIS la prise de risque : rien ne
   demande de trader, de gagner ni de prendre plus de positions ; une mission « si tu trades » ne compte que les jours
   tradés (sinon elle ne compte pas du tout). Chaque semaine, de plus grandes (dont une vraie journée de repos), et deux
   missions du monde par jour, les mêmes pour tous. Elles rapportent de l'expérience (le niveau) et de l'or (embellir sa
   ville : monde-deco.js), annoncés par un simple bandeau (pas de son, pas de confettis).
   Les habitudes sont lues dans les données (on ne déclare rien) ; « Y aller » ouvre l'équation, la Discipline ou le
   calendrier. Données : users/{uid}.monde.mis = {j (jour de Paris), f {id: 1} (faites ce jour-là), s (semaine), fs,
   c (compteurs du jour : port, iles, km, nage, barre, gestes, tresor, defi)}, monde.xp (XP des missions), monde.or (or
   gagné par les missions). L'or des payouts : 1 pour 25 $ reçus.
   ══════════════════════════════════════════════════════════════════════ */
Object.assign(MD_ICO,{
  empire:'<path d="M4 20h16M5 20V9l3 2 4-6 4 6 3-2v11"/><path d="M10 20v-4h4v4"/>',
  mission:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
  ok:'<path d="M5 12.5l4.2 4.2L19 7"/>',
  piece:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v9M9.5 9.5c0-1.1 1.1-2 2.5-2s2.5.9 2.5 2-1.1 1.6-2.5 2-2.5.9-2.5 2 1.1 2 2.5 2 2.5-.9 2.5-2"/>',
  bouclier:'<path d="M12 3l7 3v5c0 4.6-3 8.3-7 10-4-1.7-7-5.4-7-10V6z"/><path d="M9 12l2 2 4-4"/>',
  cible:'<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v4M12 16.5v4M3.5 12h4M16.5 12h4"/>',
  note:'<path d="M5 4h10l4 4v12H5z"/><path d="M15 4v4h4M8 12h8M8 16h6"/>',
  lune:'<path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z"/>',
  calendrier:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 9.5h16M8.5 3v4M15.5 3v4"/>',
  payout:'<path d="M3 7h18v10H3z"/><circle cx="12" cy="12" r="2.6"/><path d="M6 10v4M18 10v4"/>',
  portique:'<path d="M4 20V6M20 20V6M3 6h18M7 9h10v4H7z"/>',
  vague:'<path d="M3 15c2 0 2-2 4.5-2s2.5 2 4.5 2 2-2 4.5-2 2.5 2 4.5 2M3 19c2 0 2-2 4.5-2s2.5 2 4.5 2 2-2 4.5-2 2.5 2 4.5 2"/><circle cx="14" cy="7" r="2"/>',
  barre:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.9 2.9M15.5 15.5l2.9 2.9M18.4 5.6l-2.9 2.9M8.5 15.5l-2.9 2.9"/>',
  ile:'<path d="M3 18c3 0 4-1.5 9-1.5S18 18 21 18"/><path d="M12 16.5V9M12 9c-2-2.5-5-2.5-7-1M12 9c2-2.5 5-2.5 7-1M12 9c-1-2.4-.5-4.5 1.5-5.5"/>',
  chrono:'<circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5V9.5M10 2.5h4M18.5 6.5l1.5-1.5"/>',
  pinceau:'<path d="M14.5 4.5l5 5-8.5 8.5-5-5z"/><path d="M6 13l-2.5 5.5L9 16"/>',
  drapeau:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  livre:'<path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2z"/><path d="M4 19V5M8 7h7"/>',
  tresor:'<path d="M4 10l8-5 8 5M5 10h14v9H5zM9 19v-6h6v6"/>',
  labyrinthe:'<circle cx="12" cy="12" r="9"/><path d="M12 3v4M12 6.5a5.5 5.5 0 105.5 5.5M12 9a3 3 0 103 3"/><circle cx="12" cy="12" r=".8" fill="currentColor"/>'
});

/* ── Les dates (heure de Paris) ── */
function mdmAuj(){try{if(typeof todayISO==='function')return todayISO()}catch(_){}return new Date().toISOString().slice(0,10)}
function mdmIso(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
/* La semaine du lundi au dimanche : sa clé (« 2026-S41 ») et ses sept jours. */
function mdmSemaine(iso){
  var d=new Date(iso+'T12:00:00'), wd=(d.getDay()+6)%7, lun=new Date(d);lun.setDate(d.getDate()-wd);
  var jours=[];for(var i=0;i<7;i++){var x=new Date(lun);x.setDate(lun.getDate()+i);jours.push(mdmIso(x))}
  var jeu=new Date(lun);jeu.setDate(lun.getDate()+3);var j4=new Date(jeu.getFullYear(),0,4), n=1+Math.round(((jeu-j4)/864e5-3+((j4.getDay()+6)%7))/7);
  return {cle:jeu.getFullYear()+'-S'+(n<10?'0':'')+n,jours:jours};
}

/* ── Ce qu'on lit dans les données du trader ── (ses comptes réels : la séance d'un compte démo, ou un compte démo cramé,
   ne compte jamais dans les Travaux — outils/demo/) */
function mdmContexte(data){
  data=data||getUserData()||{};
  var j=mdmAuj(), sem=mdmSemaine(j), A0=data.accounts||{}, A={}, risk=(data.risk&&data.risk.days)||{};
  Object.keys(A0).forEach(function(n){if(!estDemo(A0[n]))A[n]=A0[n]});
  var tenu=function(iso){try{return typeof dscScoreDe==='function'&&typeof dscTenu==='function'?dscTenu(dscScoreDe(iso)):!!risk[iso]}catch(_){return false}};
  var parfait=function(iso){try{return typeof dscParfait==='function'&&dscParfait(dscScoreDe(iso))}catch(_){return false}};
  // Les séances du jour, compte par compte (avec sa perte max du jour quand elle est saisie).
  var seances=[];
  Object.keys(A).forEach(function(n){var a=A[n]||{};if(a.state==='blown'&&String(a.blownAt||'').slice(0,10)!==j)return;
    ['challenge','funded'].forEach(function(ph){((a[ph]||{}).days||[]).forEach(function(d){
      if(String(d&&d.date||'').slice(0,10)!==j)return;var pl=parseFloat(d.pl);if(!(pl||pl===0)||(!pl&&!d.ajoutee&&!(d.tv&&d.tv.length)))return;
      seances.push({cpt:n,pl:pl||0,dll:Math.abs(parseFloat(a.dailyLoss)||0),note:d.score!=null&&String(d.score).trim()!==''})})});
  });
  var crame=Object.keys(A).some(function(n){var a=A[n]||{};return a.state==='blown'&&String(a.blownAt||'').slice(0,10)===j});
  var rit=data.rituals||{}, cal=data.calNotes||{}, pays=((data.accounting||{}).payouts||[]).filter(function(p){return Number(p.amount)>0});
  return {data:data,j:j,sem:sem,rit:rit,cal:cal,risk:risk,tenu:tenu,parfait:parfait,seances:seances,crame:crame,pays:pays};
}

/* ── Les missions ── p : jour, semaine, monde ; si : « si tu trades » (ne compte que les jours tradés). ── */
var MDM_DEF=[
  {id:'eq',p:'jour',ico:'cible',nom:'Consulte l’oracle',quoi:'Pose ton équation du risque avant le premier graphique : le feu, la taille, tes comptes.',xp:40,or:15,aller:'eq',
    lire:function(C){return {ok:!!(C.rit[C.j]&&C.rit[C.j].posee)}}},
  {id:'dsc',p:'jour',ico:'bouclier',nom:'Suis le fil d’Ariane',quoi:'Fais ton bilan de Discipline : coche ce que tu as tenu aujourd’hui.',xp:40,or:15,aller:'dsc',
    lire:function(C){return {ok:C.tenu(C.j)}}},
  {id:'regles',p:'jour',ico:'ok',nom:'Ne lâche jamais le fil',quoi:'Tiens toutes tes règles : un bilan du soir sans case vide.',xp:50,or:20,aller:'dsc',
    lire:function(C){return {ok:C.parfait(C.j)}}},
  {id:'perte',p:'jour',si:true,ico:'bouclier',nom:'Hors de portée du Minotaure',quoi:'Si tu trades : aucune séance au-delà de la perte max de son compte, aucun compte cramé.',xp:50,or:20,aller:'cal',
    lire:function(C){var S=C.seances;if(!S.length)return {sans:true};var ok=!C.crame&&S.every(function(x){return !(x.dll>0)||x.pl>=-x.dll});return {ok:ok,rate:!ok}}},
  {id:'noter',p:'jour',si:true,ico:'note',nom:'Grave ta séance',quoi:'Si tu trades : une note sur 10 pour chaque séance du jour.',xp:30,or:10,aller:'cal',
    lire:function(C){var S=C.seances;if(!S.length)return {sans:true};var n=S.filter(function(x){return x.note}).length;return {ok:n===S.length,prog:[n,S.length]}}},
  {id:'mot',p:'jour',ico:'note',nom:'Écris sur la tablette',quoi:'Le mot du jour, dans ton calendrier ou ta Discipline : ce que tu retiens.',xp:30,or:10,aller:'cal',
    lire:function(C){var c=C.cal[C.j], r=C.risk[C.j];return {ok:!!(c&&String(c.txt||'').trim())||!!(r&&String(r.conclusion||'').trim())}}},
  {id:'eq3',p:'semaine',ico:'cible',nom:'Trois oracles',quoi:'Pose ton équation trois matins cette semaine.',xp:120,or:50,aller:'eq',
    lire:function(C){var n=C.sem.jours.filter(function(d){return C.rit[d]&&C.rit[d].posee}).length;return {ok:n>=3,prog:[Math.min(n,3),3]}}},
  {id:'dsc4',p:'semaine',ico:'bouclier',nom:'Quatre soirs au fil',quoi:'Tiens ta Discipline quatre jours cette semaine.',xp:120,or:50,aller:'dsc',
    lire:function(C){var n=C.sem.jours.filter(function(d){return C.tenu(d)}).length;return {ok:n>=4,prog:[Math.min(n,4),4]}}},
  {id:'repos',p:'semaine',ico:'lune',nom:'Le repos du héros',quoi:'Marque un jour « Repos » dans ton calendrier : se reposer fait partie du métier.',xp:60,or:30,aller:'cal',
    lire:function(C){return {ok:C.sem.jours.some(function(d){return C.cal[d]&&C.cal[d].tag==='repos'})}}},
  {id:'revue',p:'semaine',ico:'calendrier',nom:'Le conseil des sages',quoi:'Fais ta revue de la semaine : marque un jour « Revue » dans ton calendrier.',xp:80,or:40,aller:'cal',
    lire:function(C){return {ok:C.sem.jours.some(function(d){return C.cal[d]&&C.cal[d].tag==='revue'})}}},
  {id:'payout',p:'semaine',bonus:true,ico:'payout',nom:'La toison d’or',quoi:'En bonus : un payout reçu cette semaine.',xp:150,or:80,aller:'compta',
    lire:function(C){return {ok:C.pays.some(function(p){return C.sem.jours.indexOf(String(p.date||'').slice(0,10))>=0})}}},
  // Dans le monde : deux par jour, tirées du jour (les mêmes pour tout le monde).
  {id:'w-port',p:'monde',ico:'portique',nom:'Passe trois propylées',quoi:'L’entrée de trois îles, au bout de leur pont.',xp:20,or:10,cible:3,cpt:'port'},
  {id:'w-km',p:'monde',ico:'cheval',nom:'Chevauche 2 km',quoi:'À cheval ou en char, sur les voies de l’archipel.',xp:20,or:10,cible:2000,cpt:'km',unite:'m'},
  {id:'w-nage',p:'monde',ico:'vague',nom:'Nage 150 m',quoi:'Entre dans la mer depuis une plage, ou saute d’un ponton.',xp:20,or:10,cible:150,cpt:'nage',unite:'m'},
  {id:'w-barre',p:'monde',ico:'barre',nom:'Prends la barre d’une galère',quoi:'Au port de Cnossos.',xp:20,or:10,cible:1,cpt:'barre'},
  {id:'w-iles',p:'monde',ico:'ile',nom:'Visite 3 îles',quoi:'Trois quartiers de prop firms.',xp:20,or:10,cible:3,cpt:'iles'},
  {id:'w-geste',p:'monde',ico:'salut',nom:'Salue, applaudis et danse',quoi:'Les trois gestes (touches 1, 2, 3).',xp:15,or:8,cible:3,cpt:'gestes'},
  {id:'w-tresor',p:'monde',ico:'tresor',nom:'Fais le tour du Labyrinthe',quoi:'Sur l’agora de Cnossos, tout autour de ses murs.',xp:15,or:8,cible:4,cpt:'tresor'},
  {id:'w-lab',p:'monde',ico:'labyrinthe',nom:'Traverse le Labyrinthe',quoi:'De l’entrée jusqu’au Minotaure, sans perdre le fil.',xp:30,or:15,cible:1,cpt:'lab'},
  {id:'w-defi',p:'monde',ico:'chrono',nom:'Dispute une épreuve des Jeux',quoi:'Une course de l’onglet Les Jeux.',xp:30,or:15,cible:1,cpt:'defi'}
];
function mdmDef(id){return MDM_DEF.find(function(m){return m.id===id})}
/* Les deux missions du monde du jour (les mêmes pour tous). */
function mdmDuMonde(j){
  var L=MDM_DEF.filter(function(m){return m.p==='monde'}), h=mdHash('missions|'+j), a=h%L.length, b=(a+1+((h>>>8)%(L.length-1)))%L.length;
  return [L[a],L[b]];
}

/* ── L'état des missions (remis à zéro chaque jour, chaque semaine) ── */
function mdmEtat(){
  var d=getUserData()||{}, m=d.monde||{}, mis=Object.assign({},m.mis||{}), j=mdmAuj(), s=mdmSemaine(j).cle;
  if(mis.j!==j){mis.j=j;mis.f={};mis.c={}}
  if(mis.s!==s){mis.s=s;mis.fs={}}
  mis.f=mis.f||{};mis.fs=mis.fs||{};mis.c=mis.c||{};
  return mis;
}
/* La liste du moment : [{d (définition), e (état lu), fait (récompense déjà reçue), compte (dans le total)}]. */
function mdmListe(S){
  var C=mdmContexte(), mis=S.mis||(S.mis=mdmEtat()), out=[];
  MDM_DEF.forEach(function(d){if(d.p==='monde')return;
    var e={};try{e=d.lire(C)||{}}catch(_){}
    var fait=!!(d.p==='jour'?mis.f[d.id]:mis.fs[d.id]);
    out.push({d:d,e:e,fait:fait,compte:!e.sans&&!d.bonus});
  });
  mdmDuMonde(C.j).forEach(function(d){var v=mdmCompteur(mis,d);out.push({d:d,e:{ok:v>=d.cible,prog:[Math.min(v,d.cible),d.cible]},fait:!!mis.f[d.id],compte:true})});
  return out;
}
function mdmCompteur(mis,d){var c=mis.c[d.cpt];return Array.isArray(c)?c.length:(Number(c)||0)}

/* ── L'or : 1 pour 25 $ de payouts reçus, plus celui des missions ; moins ce que coûtent les embellissements. ── */
function mdOr(S){
  var m=(getUserData()||{}).monde||{}, F=S&&S.F||mdFaits(), pay=Math.floor((F.pay||0)/25), mi=Math.max(0,Math.floor(Number(m.or)||0));
  var dep=(m.deco||[]).reduce(function(s,x){var it=typeof MDD_CAT!=='undefined'&&MDD_CAT[x.t];return s+(it?it.prix:0)},0);
  return {payouts:pay,missions:mi,depense:dep,solde:Math.max(0,pay+mi-dep)};
}

/* ── Vérifier : chaque mission tout juste remplie rapporte son XP et son or (une fois). ── */
function mdmVerifier(S,muet){
  if(!S)return;
  var L=mdmListe(S), mis=S.mis, gain=[];
  L.forEach(function(q){if(q.fait||!q.e.ok)return;
    if(q.d.p==='semaine')mis.fs[q.d.id]=1;else mis.f[q.d.id]=1;
    q.fait=true;gain.push(q.d)});
  if(gain.length){
    var d=getUserData()||{}, m=d.monde||{}, xp=(Number(m.xp)||0), or=(Number(m.or)||0), n0=S.niv.n;
    gain.forEach(function(g){xp+=g.xp;or+=g.or});
    mdMondeSauver({mis:mdmCopie(mis),xp:xp,or:or});
    S.F.xpM=xp;S.niv=mdNiveau(S.F);
    if(!muet)gain.forEach(function(g){mdmToast(S,'ok','Travail accompli',g.nom,'+'+g.xp+' XP · +'+g.or+' or')});
    if(S.niv.n>n0&&!muet)mdmToast(S,'niv','Niveau '+S.niv.n,'Ton empire grandit','Encore '+S.niv.reste+' XP pour le suivant');
    mdmMoiMaj(S);
  }
  mdmTracker(S);
  return gain;
}
function mdmCopie(o){return JSON.parse(JSON.stringify(o))}
/* La carte du joueur (en bas à gauche) : le niveau et l'or. */
function mdmMoiMaj(S){
  var b=document.querySelector('#md .md-moi');if(!b)return;var N=S.niv;
  var n=b.querySelector('.md-niv b');if(n)n.textContent=N.n;
  var c=b.querySelector('.md-niv .v');if(c)c.setAttribute('stroke-dasharray',(N.p*106.8).toFixed(1)+' 106.8');
  var t=b.querySelector('.md-moi-t em');if(t)t.innerHTML='Niveau '+N.n+' · '+mdE(S.skin.nom)+' <span class="md-moi-or">'+mdIco('piece')+mdOr(S).solde+'</span>';
}

/* ── Les bandeaux (un à la fois, sans bruit) ── */
function mdmToast(S,ty,titre,txt,gain){
  var q=S.toasts||(S.toasts=[]);q.push({ty:ty,titre:titre,txt:txt,gain:gain});if(q.length===1)mdmToastSuivant(S);
}
function mdmToastSuivant(S){
  var q=S.toasts, el=document.getElementById('md-toast');if(!q||!q.length||!el)return;
  var o=q[0];
  el.className='md-toast '+o.ty;
  el.innerHTML='<span class="md-toast-i">'+mdIco(o.ty==='niv'?'empire':o.ty==='defi'?'chrono':o.ty==='info'?'aide':'ok')+'</span><span class="md-toast-t"><b>'+mdE(o.titre)+'</b><em>'+mdE(o.txt)+'</em></span>'+(o.gain?'<span class="md-toast-g">'+mdE(o.gain)+'</span>':'');
  requestAnimationFrame(function(){el.classList.add('on')});
  clearTimeout(S.toastT);
  S.toastT=setTimeout(function(){el.classList.remove('on');setTimeout(function(){if(MD!==S)return;q.shift();mdmToastSuivant(S)},350)},3400);
}

/* ── Le suivi des missions, en haut à gauche ── */
function mdmTracker(S){
  var el=document.getElementById('md-mis');if(!el||!S)return;
  var L=mdmListe(S), jour=L.filter(function(q){return q.d.p!=='semaine'}), comptees=jour.filter(function(q){return q.compte}), faites=comptees.filter(function(q){return q.fait}).length;
  var ouvert=mdmOuvert();
  el.classList.toggle('ferme',!ouvert);
  el.innerHTML='<button type="button" class="md-mis-h" onclick="mdmBascule()" aria-expanded="'+ouvert+'">'+mdIco('mission')+'<b>Les Travaux du jour</b><span class="md-mis-n'+(faites===comptees.length&&comptees.length?' tout':'')+'">'+faites+'/'+comptees.length+'</span>'+mdIco('fleche')+'</button>'
    +'<div class="md-mis-l">'+jour.map(function(q){
      var pr=q.e.prog&&!q.fait&&q.d.p==='monde'?mdmProgTxt(q):'';
      return '<button type="button" class="md-mis-r'+(q.fait?' fait':'')+(q.e.sans?' sans':'')+(q.e.rate&&!q.fait?' rate':'')+'" onclick="mdEmpireOuvrir(\'missions\')">'
        +'<i>'+(q.fait?mdIco('ok'):'')+'</i><span>'+mdE(q.d.nom)+(q.e.sans?'<em>si tu trades aujourd’hui</em>':pr?'<em>'+pr+'</em>':'')+'</span></button>'}).join('')+'</div>';
}
function mdmProgTxt(q){var p=q.e.prog;if(!p)return '';return q.d.unite==='m'?(p[0]>=1000||p[1]>=1000?(p[0]/1000).toFixed(1).replace('.',',')+' / '+(p[1]/1000).toFixed(0)+' km':Math.round(p[0])+' / '+p[1]+' m'):p[0]+' / '+p[1]}
function mdmOuvert(){try{var v=localStorage.getItem('jd-monde-mis');if(v)return v==='1'}catch(_){}return !(window.matchMedia&&matchMedia('(max-width:720px)').matches)}
function mdmBascule(){var o=!mdmOuvert();try{localStorage.setItem('jd-monde-mis',o?'1':'0')}catch(_){}if(MD)mdmTracker(MD)}

/* ── Le panneau « Missions » (onglet du panneau de l'empire) ── */
function mdmPanneauHTML(S){
  var L=mdmListe(S), O=mdOr(S);
  var bloc=function(titre,sous,items){if(!items.length)return '';
    return '<section class="md-em-s"><header><b>'+titre+'</b><em>'+sous+'</em></header>'+items.map(function(q){
      var e=q.e, pr=e.prog, pct=pr?Math.min(100,pr[0]/pr[1]*100):(q.fait||e.ok?100:0);
      var etat=q.fait?'<span class="md-mi-e ok">'+mdIco('ok')+'Faite</span>':e.sans?'<span class="md-mi-e">Pas de séance</span>':e.rate?'<span class="md-mi-e rate">Pas cette fois</span>':pr?'<span class="md-mi-e">'+mdmProgTxt(q)+'</span>':'';
      var aller=!q.fait&&!e.sans&&q.d.aller?'<button type="button" class="md-btn md-mi-go" onclick="mdmAller(\''+q.d.aller+'\')">Y aller'+mdIco('fleche')+'</button>':'';
      return '<div class="md-mi'+(q.fait?' fait':'')+(e.sans?' sans':'')+'"><span class="md-mi-i">'+mdIco(q.d.ico)+'</span><div class="md-mi-t"><b>'+mdE(q.d.nom)+(q.d.bonus?' <i>bonus</i>':'')+'</b><em>'+mdE(q.d.quoi)+'</em>'
        +(pr&&!q.fait?'<span class="md-sk-p"><i style="width:'+pct.toFixed(1)+'%"></i></span>':'')+'<span class="md-mi-g">+'+q.d.xp+' XP · +'+q.d.or+' or</span></div><div class="md-mi-d">'+etat+aller+'</div></div>'}).join('')+'</section>'};
  var sem=mdmSemaine(mdmAuj());
  return '<div class="md-em-or">'+mdIco('piece')+'<div><b>'+O.solde+' or</b><em>'+O.payouts+' de tes payouts · '+O.missions+' des missions'+(O.depense?' · '+O.depense+' dépensés':'')+'</em></div></div>'
    +'<p class="md-em-p">Comme Héraclès, tu as tes Travaux : ils récompensent tes habitudes, jamais le risque — rien ne te demande de trader plus. Un jour sans séance, les Travaux « si tu trades » ne comptent pas.</p>'
    +bloc('Les Travaux du jour','Tes habitudes de trader',L.filter(function(q){return q.d.p==='jour'}))
    +bloc('Dans le monde','Deux par jour, les mêmes pour tous',L.filter(function(q){return q.d.p==='monde'}))
    +bloc('Cette semaine','Du lundi '+mdmJourCourt(sem.jours[0])+' au dimanche '+mdmJourCourt(sem.jours[6]),L.filter(function(q){return q.d.p==='semaine'}));
}
function mdmJourCourt(iso){var d=new Date(iso+'T12:00:00');return d.getDate()+' '+['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'][d.getMonth()]}
/* « Y aller » : on quitte le monde pour l'équation, la Discipline, le calendrier ou la comptabilité. */
function mdmAller(k){
  var j=mdmAuj();mdFermer();
  setTimeout(function(){try{
    if(k==='eq'&&typeof ouvrirRituel==='function')ouvrirRituel();
    else if(k==='dsc'&&typeof openRiskDay==='function')openRiskDay(j);
    else if(k==='cal'&&typeof kalDepuisAccueil==='function')kalDepuisAccueil(j);
    else if(k==='compta'&&typeof switchView==='function')switchView('compta-global');
  }catch(e){console.warn('missions :',e)}},420);
}

/* ── Les compteurs du monde, à chaque image ── */
function mdmFrame(S,dt){
  var mis=S.mis;if(!mis)return;var c=mis.c, P=S.p, V=S.vh&&S.vh.moi, B=S.barre, pv=S.mdmPrec||(S.mdmPrec={}), sale=false;
  var x=B?B.x:V?V.x:P.x, z=B?B.z:V?V.z:P.z;
  var tele=S.teleT&&S.t-S.teleT<.2;
  if(V&&pv.vx!=null&&!tele){var d=Math.hypot(V.x-pv.vx,V.z-pv.vz);if(d<6&&d>.002){c.km=(c.km||0)+d;sale=true}}
  if(P.nage&&!B&&!V&&pv.x!=null&&!tele){var d2=Math.hypot(P.x-pv.x,P.z-pv.z);if(d2<3&&d2>.002){c.nage=(c.nage||0)+d2;sale=true}}
  if(B&&!pv.b){c.barre=(c.barre||0)+1;sale=true}
  if(S.geste&&S.geste!==pv.g){var G=c.gestes=c.gestes||[];if(G.indexOf(S.geste)<0){G.push(S.geste);sale=true}}
  // Les portiques : on passe entre les piliers.
  var E=S.enseignes;if(E&&!tele&&pv.x!=null)E.portiques.forEach(function(q){
    var s1=(x-q.x)*q.ux+(z-q.z)*q.uz, s0=(pv.px-q.x)*q.ux+(pv.pz-q.z)*q.uz, o=Math.abs(-(x-q.x)*q.uz+(z-q.z)*q.ux);
    if(o<5.2&&s0*s1<=0&&Math.abs(s1-s0)<8){var L=c.port=c.port||[];if(L.indexOf(q.ile)<0){L.push(q.ile);sale=true}}});
  // Les îles, le tour et la traversée du Labyrinthe : deux fois par seconde.
  if((S.mdmT=(S.mdmT||0)-dt)<=0){S.mdmT=.5;
    var il=mdIleDe(S.W,x,z);if(il&&!il.hub){var I=c.iles=c.iles||[];if(I.indexOf(il.id)<0){I.push(il.id);sale=true}}
    var r=Math.hypot(x,z);
    // (le Labyrinthe : on n'atteint la salle du Minotaure qu'en suivant le seul chemin)
    if(il&&il.hub&&r<4.6&&!B&&!(c.lab>0)&&P.y<S.W.hub.urb.placeH+2){c.lab=1;sale=true}
    if(il&&il.hub&&r>27.6&&r<36){var q4=Math.floor(((Math.atan2(z,x)+Math.PI)/(Math.PI*2))*4)%4, T4=c.tresor=Array.isArray(c.tresor)?c.tresor:[];if(T4.indexOf(q4)<0){T4.push(q4);sale=true}}
  }
  pv.x=P.x;pv.z=P.z;pv.vx=V?V.x:null;pv.vz=V?V.z:null;pv.b=!!B;pv.g=S.geste;pv.px=x;pv.pz=z;
  if(sale){S.mdmSale=true;var dm=mdmDuMonde(mis.j);if(dm.some(function(d){return !mis.f[d.id]&&mdmCompteur(mis,d)>=d.cible}))mdmVerifier(S);else if((S.mdmTk=(S.mdmTk||0)+1)%20===0)mdmTracker(S)}
  // Les compteurs sont gardés toutes les 20 s s'ils ont bougé.
  if(S.mdmSale&&(S.mdmSv=(S.mdmSv||0)+dt)>20){S.mdmSv=0;S.mdmSale=false;mdMondeSauver({mis:mdmCopie(mis)})}
}

/* ── Les crochets ── */
MD_CROCHETS.pret.push(function(S){
  var el=S.el;
  if(!document.getElementById('md-mis')){var m=document.createElement('div');m.id='md-mis';m.className='md-mis';el.appendChild(m)}
  if(!document.getElementById('md-toast')){var t=document.createElement('div');t.id='md-toast';t.className='md-toast';t.setAttribute('role','status');t.setAttribute('aria-live','polite');el.appendChild(t)}
  S.mis=mdmEtat();
  // (les missions remplies hors du monde depuis la dernière visite sont annoncées à l'arrivée)
  setTimeout(function(){if(MD===S){mdmVerifier(S);mdmMoiMaj(S)}},1800);
  mdmTracker(S);mdmMoiMaj(S);
});
MD_CROCHETS.image.push(function(S,dt){mdmFrame(S,dt)});
MD_CROCHETS.fermer.push(function(S){if(S.mis&&S.mdmSale)mdMondeSauver({mis:mdmCopie(S.mis)});clearTimeout(S.toastT)});
