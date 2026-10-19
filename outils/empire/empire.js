/* ═══ MINOTOR — LA PAGE DE L'EMPIRE (vue « empire », hôte #emp) ═══
   Refaite au style d'Apple, iOS 26 et macOS 26 (choix de l'utilisateur, 13 octobre 2026 : « Empire, faut me refaire toute
   la page », puis « c'est pas dans l'esprit du site ») : les pièces du socle (outils/apple/apple-ui.js et la fin
   d'apple.css : l'anneau d'Activité apAnneau, la piste apProg, la liste groupée des Réglages .ap-gr, la pastille .ap-badge,
   la page de calendrier .ap-date), le verre sombre du site et les symboles façon SF Symbols. Le vert ne dit qu'un gain
   (un payout, un net positif, un compte validé ou qui a payé), le rouge une perte ou une ruine ; tout le reste est blanc ou
   gris. Plus de pupitre (sol, halo, faisceau, mot géant), de matière certificat, de liseré ni de chiffre en filigrane.
   Avec le nouveau design, renderEmpire dessine #emp (data-casse="non") ; l'ancien thème garde la carte d'autrefois
   (mapx*, #emp-host).
   - L'en-tête : le grand titre et sa phrase.
   - La carte héros (#emp-salle) : le niveau dans l'anneau d'XP (mdNiveau), le titre (le plus haut personnage débloqué de
     MD_SKINS), l'XP et ce qu'il reste avant le niveau suivant, l'âge de l'empire (empAge, la règle de mapxAge), l'action
     principale « Entrer dans l'empire en 3D » (m3Ouvrir → mdOuvrir, la capsule teintée d'or) et « Mes comptes » (la
     capsule de verre) ; un compte neuf : « Ajouter un compte ».
   - Les chiffres clés en tuiles neutres : édifices, payouts (en vert : un gain), séances (statsCalc() sans argument),
     conquête (validés sur challenges terminés, l'anneau partagé validés / tombés), or de l'empire (mdOr) — sinon le net réel.
   - « Ce qui se construit » (#emp-cite) : la ligne d'horizon — une barre pleine par compte, du premier au dernier, haute
     comme la taille du compte (le chantier gris qui monte avec son objectif, le financé en cours gris clair, le validé ou le
     financé qui a payé en vert, la ruine rouge et basse) —, puis quatre listes : chantiers, validés, financés, ruines.
   - « Les missions du jour » (#emp-mis) : habitudes du jour et de la semaine (mdmListe), leur état, « Y aller ».
   - « Tes terres » (#emp-terres) : une ligne par prop firm (mapxDonnees) — logo, comptes, dépensé face à reçu, le net.
   - « À débloquer » (#emp-deb) : les personnages, les trois plus proches, d'où vient ton XP (la part de chaque fait, lue sur
     mdNiveau lui-même).
   - « La chronique » (#emp-chron) : les douze derniers mois en barres (victoires au-dessus, chutes en dessous) et les
     événements, chacun sur sa page de calendrier.
   Les faits, le niveau, l'or, les personnages et les missions viennent du monde (outils/monde/ : mdFaits, mdNiveau, mdOr,
   MD_SKINS, mdmListe) quand il est chargé ; sans lui, la page tient debout sans eux. Toute l'histoire : statsCalc() sans
   argument, mapxDonnees() pour les terres et la chronique. Un clic sur un compte ouvre sa fiche. */
var EMP={chron:false,terres:false,ouv:{},cap:0,nC:0,der:0};
/* Les symboles façon SF Symbols (JD_SF, outils/apple/symboles.js). Quelques tracés sont dessinés sur une grille de 48 ou
   50 et non de 56 : leur cadre est recentré ici (sinon ils penchent vers le coin du haut). */
// Les symboles tombent tous à leur place sur la grille 56 × 56 (symboles.py applique les translate de Framework7) :
// plus de recentrage à faire ici. EMP_SFX reste pour un symbole qui en aurait besoin.
var EMP_SFX={};
function empSF(n,c){var d=typeof JD_SF==='object'&&JD_SF&&JD_SF[n];if(!d)return '';
  return '<svg class="jd-sf emp-sf'+(c?' '+c:'')+'" viewBox="'+(EMP_SFX[n]||'0 0 56 56')+'" aria-hidden="true" focusable="false"><path fill="currentColor" d="'+d+'"/></svg>'}
// Le symbole de chaque mission, de chaque personnage, de chaque source d'XP.
var EMP_MIS={eq:'function',eq3:'function',dsc:'checkmark_shield',dsc4:'checkmark_shield',regles:'checkmark_circle',perte:'shield_lefthalf_fill',
  noter:'star',mot:'square_pencil',repos:'bed_double',revue:'calendar',payout:'money_dollar_circle'};
var EMP_PERSO={recrue:'person_crop_circle',apprenti:'chart_bar',conquerant:'flag',finance:'building_2',premier:'money_dollar_circle',serie5:'flame',
  marchand:'bag',serie10:'bolt',live:'dot_radiowaves_left_right',chevalier:'checkmark_shield',roi:'rosette',minotaure:'star_fill'};
function empV2(){return document.documentElement.classList.contains('v2')}
function empCalme(){return document.documentElement.classList.contains('v2-calme')||!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}
function empE(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function empN(v){return Math.abs(Math.round(Number(v)||0)).toLocaleString('en-US')}
function empM(v){return (v<0?'−':'')+'$'+empN(v)}
function empS(v){return (v>0?'+':v<0?'−':'')+'$'+empN(v)}
function empNb(v){return Math.round(Number(v)||0).toLocaleString('fr-FR')}
function empPl(n,s,p){return n+' '+(n>1?(p||s+'s'):s)}
function empTon(v){return v>0?'hausse':v<0?'baisse':'nul'}
function empD(iso){var d=new Date(String(iso||'').slice(0,10)+'T12:00:00');return isNaN(d)?null:d}
function empDate(iso,an){var d=empD(iso);return d?d.toLocaleDateString('fr-FR',an?{day:'numeric',month:'short',year:'numeric'}:{day:'numeric',month:'short'}):''}
function empJour(v){var s=String(v||'').slice(0,10);return /^\d{4}-\d{2}-\d{2}$/.test(s)?s:''}
/* La page de calendrier d'Apple (.ap-date) : le jour de la semaine, le quantième, le mois. */
function empPage(iso){var d=empD(iso);if(!d)return '<span class="ap-date" aria-hidden="true"><i>—</i><b>·</b><em></em></span>';
  // (en capitales dans le texte : la couche v2 annule partout text-transform)
  var j=d.toLocaleDateString('fr-FR',{weekday:'short'}).replace('.','').toUpperCase();
  return '<span class="ap-date" aria-hidden="true"><i>'+empE(j)+'</i><b>'+d.getDate()+'</b><em>'+empE(d.toLocaleDateString('fr-FR',{month:'short'}))+'</em></span>'}

/* ══ 1. Les données ══ */
function empDonnees(){
  var data=ensureRiskShape(ensureAccountingShape(getUserData()||{}));
  var A=data.accounts||{}, auj=typeof todayISO==='function'?todayISO():new Date().toISOString().slice(0,10);
  // Les terres, la chronique et les payouts du registre rattachés à leur compte (un payout noté sous le nom du
  // challenge revient au financé qui en est né) : mapxDonnees, la lecture de la carte d'autrefois.
  var M=null;try{M=typeof mapxDonnees==='function'?mapxDonnees():null}catch(_){M=null}
  // Jamais un compte démo (outils/demo/) : l'Empire ne bâtit que le réel (mapxDonnees et mdFaits les écartent aussi).
  var C=Object.keys(A).filter(function(n){return !estDemo(A[n])}).map(function(n){
    var a=A[n]||{}, ph=a.phase==='funded'?'funded':'challenge', E=null;
    try{if(typeof cptEtat==='function')E=cptEtat(n,data,ph)}catch(_){E=null}
    if(!E){
      var pd=a[ph]||{days:[]}, days=pd.days||[], tot=days.reduce(function(s,d){return s+(parseFloat(d&&d.pl)||0)},0), cib=0;
      try{cib=ph==='challenge'?objectifGlobal(pd,'challenge'):0}catch(_){}
      var lp=[];try{lp=payoutsListe(pd)||[]}catch(_){}
      E={st:a.state==='passed'||a.state==='blown'?a.state:'active',live:ph==='funded'&&!!a.live,total:tot,pct:cib>0?Math.max(0,Math.min(100,tot/cib*100)):0,
        nPay:lp.length,po:lp.reduce(function(s,p){return s+(Number(p.montant||p.amount)||0)},0),nom:typeof nomCompte==='function'?nomCompte(a):n,
        firme:a.propFirm&&a.propFirm!=='—'?String(a.propFirm):'',nSe:days.length};
    }
    var st=E.st||'active', k=st==='blown'?'ruine':ph==='challenge'?(st==='passed'?'valide':'chantier'):(E.live?'live':'finance');
    // Les payouts : ceux du registre (le reçu, comme la comptabilité), sinon les retraits du compte.
    var mc=M&&M.parCle&&M.parCle[n], rp=mc&&mc.phase==='funded'?mc.payouts||[]:[];
    var nP=Math.max(E.nPay||0,rp.length), po=rp.length?rp.reduce(function(s2,p){return s2+(Number(p.montant)||0)},0):Number(E.po)||0;
    var paye=ph==='funded'&&(nP>0||!!a.payoutSorti||!!(mc&&mc.drapeau));
    // L'état sur la ligne d'horizon : chantier, financé en cours, validé ou payé, ruine.
    var s=k==='ruine'?'r':k==='chantier'?'c':k==='valide'||paye?'v':'f';
    return {n:n,a:a,ph:ph,k:k,s:s,st:st,live:!!E.live,paye:paye,nom:E.nom||n,firme:E.firme||'',
      size:Number(a.size)||0,pct:Number(E.pct)||0,total:Number(E.total)||0,nPay:nP,po:po,nSe:E.nSe||0,
      ne:empJour(a.createdAt),issue:empJour(st==='blown'?a.blownAt:a.passedAt),raison:String(a.blownReason||'').trim()};
  });
  C.sort(function(x,y){return (x.ne||'9')<(y.ne||'9')?-1:(x.ne||'9')>(y.ne||'9')?1:0});
  var pays=((data.accounting||{}).payouts||[]).filter(function(p){return Number(p.amount)>0});
  var deps=((data.accounting||{}).expenses||[]).filter(function(e){return Number(e.price)>0});
  var D={data:data,auj:auj,C:C,
    pay:pays.reduce(function(s,p){return s+Number(p.amount)},0),nbPay:pays.length,
    dep:deps.reduce(function(s,e){return s+Number(e.price)},0)};
  D.net=D.pay-D.dep;
  D.par={chantier:[],valide:[],finance:[],live:[],ruine:[]};
  C.forEach(function(c){D.par[c.k].push(c)});
  D.payes=C.filter(function(c){return c.paye});
  D.fin=C.filter(function(c){return c.ph==='funded'});
  D.vide=!C.length&&!pays.length&&!deps.length;
  // Toute l'histoire : statsCalc sans argument (séances, série, courbe).
  try{D.S=statsCalc()}catch(_){D.S=null}
  D.age=empAge(D.S);
  D.M=M;
  // Le monde, quand il est chargé : faits, niveau, or, personnages, missions.
  D.F=null;D.niv=null;D.or=null;
  try{if(typeof mdFaits==='function'){D.F=mdFaits(data);if(typeof mdNiveau==='function')D.niv=mdNiveau(D.F)}}catch(_){D.F=null;D.niv=null}
  try{if(D.F&&typeof mdOr==='function')D.or=mdOr({F:D.F})}catch(_){D.or=null}
  D.skins=null;
  try{if(D.F&&typeof MD_SKINS!=='undefined'&&Array.isArray(MD_SKINS))D.skins=MD_SKINS.map(function(s){
    var ok=false,pr=null;try{ok=!!s.ok(D.F)}catch(_){}try{pr=s.prog?s.prog(D.F):null}catch(_){}
    return {id:s.id,nom:s.nom,quoi:s.quoi,ok:ok,prog:pr}})}catch(_){D.skins=null}
  D.mis=null;
  try{if(typeof mdmListe==='function'&&typeof mdmEtat==='function')D.mis=mdmListe({mis:mdmEtat()}).filter(function(q){return q.d.p==='jour'||q.d.p==='semaine'})}catch(_){D.mis=null}
  D.misMonde=0;
  try{if(typeof mdmDuMonde==='function')D.misMonde=mdmDuMonde(auj).length}catch(_){}
  return D;
}
/* L'âge de l'empire (la règle de mapxAge, lue sur le même statsCalc) : un recul ouvert de 15 % du sommet = âge
   sombre ; cinq dernières journées en hausse continue = âge d'or ; sinon âge stable. Le montant seul prend sa couleur. */
function empAge(S){
  var age={titre:'Âge stable',cls:'stable',txt:'Le territoire tient sa ligne, ni conquête ni recul notable.'};
  age.html=empE(age.txt);
  if(!S||!S.equity)return age;
  var dd=S.equity.dd;
  if(dd&&!dd.resorbe&&dd.mt>0&&S.equity.sommet>0&&dd.mt/S.equity.sommet>=.15)
    return {titre:'Âge sombre',cls:'sombre',txt:'Un recul de '+empM(dd.mt)+' depuis le sommet, toujours ouvert.',
      html:'Un recul de <b class="baisse">'+empM(dd.mt)+'</b> depuis le sommet, toujours ouvert.'};
  var c=S.equity.courbe||[];
  if(c.length>=5){
    var r=c.slice(-5), g=r[r.length-1].v-r[0].v;
    if(g>0&&r.every(function(pt,i){return i===0||pt.v>=r[i-1].v-1e-6}))
      return {titre:'Âge d’or',cls:'or',txt:'Cinq dernières journées en hausse continue : '+empS(g)+'.',
        html:'Cinq dernières journées en hausse continue : <b class="hausse">'+empS(g)+'</b>.'};
  }
  return age;
}
function empTitre(D){
  if(D.skins){var t=null;D.skins.forEach(function(s){if(s.ok)t=s});if(t)return t.nom}
  return '';
}
/* Le logo de la firme (comparateur), comme l'icône d'une app ; une firme inconnue : la tuile grise et son symbole. */
function empLogo(firme,sym){var l='';try{l=firme&&typeof fLogo==='function'?fLogo(firme,'emp-lg'):''}catch(_){l=''}
  return l||'<span class="ap-tu">'+empSF(sym||'building_2')+'</span>'}

/* ══ 2. Les pièces de la page ══ */
function empSec(id,titre,sous,corps,droite){
  return '<section class="emp-sec" id="'+id+'"><header class="emp-sec-h"><div class="emp-sec-t"><h2>'+titre+'</h2>'+(sous?'<p>'+sous+'</p>':'')+'</div>'
    +(droite||'')+'</header>'+corps+'</section>';
}
/* Une liste groupée des Réglages d'iOS : son titre (et un chiffre à droite), le bloc, sa note. */
function empGr(o){
  return '<div class="ap-gr emp-gr'+(o.cls?' '+o.cls:'')+'"'+(o.id?' id="'+o.id+'"':'')+'><div class="ap-gr-t"><span>'+o.titre+'</span>'
    +(o.droite!=null&&o.droite!==''?'<em class="emp-gr-n">'+o.droite+'</em>':'')+'</div>'
    +'<div class="ap-gr-b'+(o.bcls?' '+o.bcls:'')+'">'+o.corps+'</div>'+(o.pied?'<p class="ap-gr-p">'+o.pied+'</p>':'')+'</div>';
}
/* Une ligne qui ouvre un compte : le logo, le nom, la précision, la valeur, le chevron. */
function empLi(c,sous,val,cls){
  return '<button type="button" class="ap-li emp-li'+(cls?' '+cls:'')+'" data-cpt="'+empE(c.n)+'">'+empLogo(c.firme,'building_2')
    +'<span class="ap-li-t"><b>'+empE(c.nom)+'</b>'+(sous?'<em>'+sous+'</em>':'')+'</span>'
    +(val?'<span class="ap-li-v">'+val+'</span>':'')+empSF('chevron_right','ap-li-ch')+'</button>';
}
/* La dernière ligne d'une liste repliée : « Afficher les N autres », puis « Réduire ». */
function empPlus(cle,ouvert,lib){
  return '<button type="button" class="ap-li emp-plus" data-emp="'+cle+'" aria-expanded="'+(ouvert?'true':'false')+'"><span class="ap-li-t"><b>'+(ouvert?'Réduire':lib)+'</b></span>'
    +empSF(ouvert?'chevron_up':'chevron_down','ap-li-ch')+'</button>';
}

/* ══ 3. L'en-tête, la carte héros et les chiffres clés ══ */
function empTeteHTML(){
  return '<header class="emp-tete"><h1>Empire</h1><p>Ton parcours de trader, bâti pierre par pierre : chaque compte est un édifice, chaque payout rentre au Trésor.</p></header>';
}
function empHeroHTML(D){
  var N=D.niv, titre=empTitre(D), vide=D.vide, age=D.age;
  var an=N?apAnneau(Math.max(0,Math.min(1,N.p)),{t:'neu',ep:9,w:132,cls:'emp-an',anim:D.anim,
      c:'<span class="emp-niv"><em>Niveau</em><b data-v="'+N.n+'" data-f="n">'+N.n+'</b></span>',
      lib:'Niveau '+N.n+' : '+Math.round(Math.max(0,Math.min(1,N.p))*100)+' % du chemin vers le niveau '+(N.n+1)})
    :'<span class="emp-hero-ic">'+empSF('building_columns')+'</span>';
  var t='<div class="emp-hero-t"><p class="emp-titre">'+empE(titre||'Ton empire')+'</p>'
    +(N?'<p class="emp-xp"><b>'+empNb(N.xp)+' XP</b><span class="emp-xp-s" aria-hidden="true">·</span><span>encore '+empNb(N.reste)+' XP avant le niveau '+(N.n+1)+'</span></p>':'')+'</div>'
    +(vide?'<p class="emp-hero-p">Ton empire commence avec ton premier compte : chaque compte y devient un édifice — il se bâtit, il tient, il paie ou il tombe.</p>'
      :'<p class="emp-age"><span class="ap-badge">'+empE(age.titre)+'</span><span>'+age.html+'</span></p>');
  var act='<div class="emp-hero-act">'+(vide
      ?'<button type="button" class="emp-b1" onclick="openPhase(\'challenge\');setTimeout(addAccount,60)">'+empSF('plus')+'<span>Ajouter un compte</span></button>'
        +'<button type="button" class="emp-b2 emp-3d" onclick="m3Ouvrir()">'+empSF('cube')+'<span>Entrer dans l’empire en 3D</span></button>'
      :'<button type="button" class="emp-b1 emp-3d" onclick="m3Ouvrir()">'+empSF('cube')+'<span>Entrer dans l’empire en 3D</span></button>'
        +'<button type="button" class="emp-b2" onclick="openPhase(\'challenge\')">'+empSF('creditcard')+'<span>Mes comptes</span></button>')+'</div>';
  return '<section class="emp-hero'+(vide?' vide':'')+'" id="emp-salle" aria-label="Ton niveau dans l’empire"><div class="emp-hero-an">'+an+'</div>'+t+act+'</section>';
}
function empChiffresHTML(D){
  if(D.vide)return '';
  var S=D.S||{}, debout=D.C.length-D.par.ruine.length;
  var chR=D.C.filter(function(c){return c.ph==='challenge'&&c.k==='ruine'}).length, chV=D.par.valide.length, chT=chV+chR;
  var taux=chT?chV/chT*100:null, roi=D.dep>0?D.pay/D.dep:null, serie=D.F?D.F.serie:null;
  var k=function(i,sym,lib,val,sous,o){o=o||{};
    return '<div class="emp-k" style="--n:'+i+'"><span class="emp-k-h">'+empSF(sym)+'<span>'+lib+'</span></span>'
      +'<div class="emp-k-m"><b class="emp-k-v'+(o.cls?' '+o.cls:'')+'"'+(o.v!=null?' data-v="'+o.v+'" data-f="'+o.f+'"':'')+'>'+val+'</b>'+(o.an||'')+'</div>'
      +'<em>'+sous+'</em></div>'};
  var anC=apAnneau(chT?[{v:chV,t:'pos'},{v:chR,t:'neg'}]:0,{w:44,ep:14,anim:D.anim,cls:'emp-k-an',
    lib:chT?chV+' challenges validés, '+chR+' tombés':'Aucun challenge terminé'});
  return '<div class="emp-ks">'
    +k(0,'building_2','Édifices',empNb(D.C.length),debout+' debout · '+empPl(D.par.ruine.length,'ruine'),{v:D.C.length,f:'n'})
    +k(1,'money_dollar_circle','Payouts',empM(D.pay),empPl(D.nbPay,'payout')+(roi!=null?' · '+(Math.round(roi*100)/100).toString().replace('.',',')+' $ pour 1 $ investi':''),
      {v:Math.round(D.pay),f:'m',cls:D.pay>0?'hausse':''})
    +k(2,'chart_bar','Séances',empNb(S.seances||0),serie!=null?'record : '+empPl(serie,'journée verte','journées vertes')+' d’affilée':'toute ton histoire',{v:S.seances||0,f:'n'})
    +k(3,'flag','Conquête',taux==null?'—':Math.round(taux)+' %',chT?chV+' validés sur '+chT+' challenges terminés':'aucun challenge terminé',{an:anC,v:taux==null?null:Math.round(taux),f:'p'})
    +(D.or?k(4,'bag','Or de l’empire',empNb(D.or.solde),empNb(D.or.payouts)+' de tes payouts · '+empNb(D.or.missions)+' des missions',{v:D.or.solde,f:'n'})
      :k(4,'lock_shield','Net réel',empS(D.net),'payouts − dépenses',{v:Math.round(D.net),f:'s',cls:empTon(D.net)}))
    +'</div>';
}

/* ══ 4. Ce qui se construit : la ligne d'horizon et les quatre listes ══ */
/* Combien de barres tiennent dans la largeur : 3 px au moins, 2 px entre deux (les barres d'Apple), 140 au plus. */
function empCap(h){
  var w=h&&h.clientWidth||0;if(!w)return 140;
  var interieur=w-(w<560?34:42);
  return Math.max(12,Math.min(140,Math.floor((interieur+2)/5)));
}
function empHorizonHTML(D){
  var L=D.C.slice(-(EMP.cap||140));if(!L.length)return '';
  var max=Math.max.apply(null,L.map(function(c){return c.size||0}).concat([1])), n={c:0,f:0,v:0,r:0};
  var bats=L.map(function(c,i){
    n[c.s]++;
    // La hauteur : la taille du compte (une ruine reste basse : l'édifice est tombé).
    var r=Math.sqrt((c.size||max*.4)/max), h=c.s==='r'?Math.round(12+14*r):Math.round(34+66*r);
    var tip=c.nom+' · '+(c.s==='c'?'en chantier · '+Math.round(c.pct)+' % de l’objectif'
      :c.s==='r'?(c.issue?'tombé le '+empDate(c.issue,true):'tombé')
      :c.k==='valide'?'challenge validé'+(c.issue?' le '+empDate(c.issue,true):'')
      :(c.live?'live':'financé')+' · '+(c.nPay?empPl(c.nPay,'payout')+' · '+empM(c.po):c.paye?'a payé':'aucun payout pour l’instant'));
    return '<i class="emp-bat s-'+c.s+'" style="--h:'+h+'%;--n:'+i+(c.s==='c'?';--p:'+Math.round(Math.max(0,Math.min(100,c.pct)))+'%':'')+'" data-cpt="'+empE(c.n)+'" data-tip="'+empE(tip)+'"></i>';
  }).join('');
  var leg=[['c','En chantier'],['f','Financés en cours'],['v','Validés ou payés'],['r','Ruines']].filter(function(x){return n[x[0]]})
    .map(function(x){return '<span><i class="s-'+x[0]+'" aria-hidden="true"></i>'+x[1]+'<b>'+n[x[0]]+'</b></span>'}).join('');
  var lib='Ta ligne d’horizon : '+empPl(L.length,'édifice')+', '+n.c+' en chantier, '+n.f+' financés en cours, '+n.v+' validés ou payés, '+empPl(n.r,'ruine')+'.';
  return empGr({titre:'Ta ligne d’horizon',droite:D.C.length>L.length?'les '+L.length+' derniers sur '+D.C.length:'de ton premier compte au dernier',bcls:'emp-hz-b',
    corps:'<div class="emp-hz" data-carre role="img" aria-label="'+empE(lib)+'">'+bats+'</div><div class="emp-hz-leg">'+leg+'<span class="emp-hz-n">hauteur : la taille du compte</span></div>'});
}
function empCiteHTML(D){
  if(!D.C.length)return '';
  var P=D.par, MAX=4;
  var ch=P.chantier.slice().sort(function(a,b){return b.pct-a.pct});
  var va=P.valide.slice().sort(function(a,b){return (b.issue||'')<(a.issue||'')?-1:1});
  var fi=P.finance.concat(P.live).sort(function(a,b){return (b.po-a.po)||(b.total-a.total)});
  var ru=P.ruine.slice().sort(function(a,b){return (b.issue||'')<(a.issue||'')?-1:1});
  var chT=P.valide.length+P.ruine.filter(function(c){return c.ph==='challenge'}).length;
  var liste=function(cle,titre,L,ligne,pied,vide){
    var ouv=!!EMP.ouv[cle], vus=ouv?L:L.slice(0,MAX);
    var corps=vus.map(ligne).join('')+(L.length>MAX?empPlus('l-'+cle,ouv,'Afficher '+(L.length-MAX>1?'les '+(L.length-MAX)+' autres':'l’autre')):'');
    return empGr({id:'emp-l-'+cle,cls:'k-'+cle,titre:titre,droite:L.length,
      corps:corps||'<div class="ap-li emp-vide"><span class="ap-li-t"><em>'+vide+'</em></span></div>',bcls:corps?'':'sans-tuile',pied:L.length?pied:''});
  };
  var corps=empHorizonHTML(D)+'<div class="emp-cite-g">'
    +liste('chantier','Chantiers',ch,function(c){
      var neg=c.total<0;
      return empLi(c,apProg(Math.max(0,Math.min(100,c.pct))/100,{t:'neu',h:5,cls:'emp-li-pg',tip:Math.round(c.pct)+' % de l’objectif'}),
        neg?'<b class="baisse">'+empS(c.total)+'</b>':'<b>'+Math.round(c.pct)+' %</b>','emp-li-ch')},
      'Tes challenges en cours, du plus avancé au moins avancé.','Un nouveau challenge ouvrira un chantier.')
    +liste('valide','Validés',va,function(c){
      return empLi(c,c.issue?'Validé le '+empDate(c.issue,true):'Challenge validé',c.total?'<b class="'+empTon(c.total)+'">'+empS(c.total)+'</b>':'')},
      chT?Math.round(P.valide.length/chT*100)+' % de tes challenges terminés.':'','Le premier validé plantera ton drapeau.')
    +liste('finance','Financés',fi,function(c){
      return empLi(c,(c.live?'Live':'Financé')+' · '+(c.nPay?empPl(c.nPay,'payout'):c.paye?'a payé':'aucun payout pour l’instant'),
        c.nPay?'<b class="hausse">'+empM(c.po)+'</b>':'')},
      D.fin.length?empPl(D.payes.length,'financé a payé','financés ont payé')+' sur '+D.fin.length+'.':'','Un challenge validé deviendra un financé.')
    +liste('ruine','Ruines',ru,function(c){
      return empLi(c,empE(c.raison||(c.issue?'Tombé le '+empDate(c.issue,true):'Compte cramé')),c.issue?'<span class="emp-li-d">'+empDate(c.issue)+'</span>':'')},
      ru.length&&ru[0].issue?'La dernière est tombée le '+empDate(ru[0].issue,true)+'.':'','Aucune ruine : tiens bon.')
    +'</div>';
  return empSec('emp-cite','Ce qui se construit',empPl(D.C.length,'édifice')+' dans ton empire · un clic ouvre le compte',corps);
}

/* ══ 5. Les missions du jour ══ */
function empMissionsHTML(D){
  if(!D.mis||!D.mis.length)return '';
  var J=D.mis.filter(function(q){return q.d.p==='jour'}), W=D.mis.filter(function(q){return q.d.p==='semaine'});
  var compte=J.filter(function(q){return q.compte}), faites=compte.filter(function(q){return q.fait||q.e.ok}).length;
  // Une mission à faire est une ligne d'iOS entière : un toucher y mène (« Y aller › ») ; une mission faite, ou qui
  // ne compte pas aujourd'hui, dit son état dans une pastille.
  var ligne=function(q){
    var e=q.e||{}, pr=e.prog, fait=q.fait||e.ok, va=!fait&&!e.sans&&!e.rate&&q.d.aller;
    var etat=q.fait?'<span class="ap-badge emp-mi-e">'+empSF('checkmark')+'Faite</span>'
      :e.ok?'<span class="ap-badge emp-mi-e" data-tip="L’XP et l’or se reçoivent en entrant dans l’empire">'+empSF('checkmark')+'Remplie</span>'
      :e.sans?'<span class="ap-badge emp-mi-e">Pas de séance</span>'
      :e.rate?'<span class="ap-badge emp-mi-e">Pas cette fois</span>':'';
    var corps='<span class="ap-tu">'+empSF(fait?'checkmark_circle_fill':EMP_MIS[q.d.id]||'scope')+'</span>'
      +'<span class="ap-li-t"><b>'+empE(q.d.nom)+(q.d.bonus?' <span class="ap-badge">bonus</span>':'')+'</b><em>'+empE(q.d.quoi)+'</em>'
      +(pr&&!fait?'<span class="emp-mi-pr">'+apProg(Math.min(1,pr[0]/pr[1]),{t:'neu',h:4,cls:'emp-mi-pg'})+'<i>'+pr[0]+' / '+pr[1]+'</i></span>':'')
      +'<small>+'+q.d.xp+' XP · +'+q.d.or+' or</small></span>';
    if(va)return '<button type="button" class="ap-li emp-mi" data-aller="'+empE(q.d.aller)+'">'+corps+'<span class="ap-li-v emp-mi-go">Y aller</span>'+empSF('chevron_right','ap-li-ch')+'</button>';
    return '<div class="ap-li emp-mi'+(fait?' fait':'')+(e.sans?' sans':'')+'">'+corps+(etat?'<span class="ap-li-v">'+etat+'</span>':'')+'</div>';
  };
  var tout=compte.length&&faites===compte.length;
  var droite='<div class="emp-mi-score">'+apAnneau(compte.length?faites/compte.length:0,{t:tout?'pos':'neu',w:44,ep:14,anim:D.anim,
      lib:faites+' sur '+compte.length+' missions du jour faites'})
    +'<span><b>'+faites+' / '+compte.length+'</b><em>aujourd’hui</em></span></div>';
  var corps='<div class="emp-mis">'+empGr({titre:'Aujourd’hui',droite:'tes habitudes de trader',corps:J.map(ligne).join('')})
    +empGr({titre:'Cette semaine',droite:'du lundi au dimanche',corps:W.map(ligne).join('')})+'</div>'
    +'<p class="emp-note">Les missions récompensent tes habitudes, jamais le risque : rien ne te demande de trader plus.'
    +(D.misMonde?' '+empPl(D.misMonde,'autre mission t’attend','autres missions t’attendent')+' dans l’empire aujourd’hui.':'')+'</p>';
  return empSec('emp-mis','Les missions du jour','De l’XP et de l’or pour ton empire',corps,droite);
}

/* ══ 6. Tes terres : une ligne par prop firm ══ */
function empTerresHTML(D){
  var M=D.M;if(!M||!M.terrs)return '';
  var T=Object.keys(M.terrs).map(function(k){
    var t=M.terrs[k], cs=t.comptes||[];
    var val=cs.filter(function(c){return c.phase==='challenge'&&c.etat==='passed'}).length, cr=cs.filter(function(c){return c.phase==='challenge'&&c.etat==='blown'}).length;
    var pay=(t.payouts||[]).reduce(function(s,p){return s+p.montant},0), dep=(t.depenses||[]).reduce(function(s,e){return s+e.montant},0);
    return {cle:k,nom:k?t.nom:'Sans prop firm',nb:cs.length,val:val,fin:val+cr,nbPay:(t.payouts||[]).length,pay:pay,dep:dep,net:pay-dep,
      debout:cs.filter(function(c){return c.etat!=='blown'}).length};
  }).filter(function(t){return t.nb||t.pay||t.dep});
  if(!T.length)return '';
  T.sort(function(a,b){return (b.net-a.net)||(b.nb-a.nb)});
  var max=Math.max.apply(null,T.map(function(t){return Math.max(t.pay,t.dep)}).concat([1]));
  var vus=EMP.terres?T:T.slice(0,6);
  var lignes=vus.map(function(t){
    // Ce qu'elle a rendu (vert) au-dessus de ce qu'elle a coûté (rouge), à la même échelle pour toutes les terres.
    var barre=function(cls,lib,v){return '<span class="emp-te-l"><em>'+lib+'</em><span class="emp-te-p">'+(v>0?'<i class="'+cls+'" style="--w:'+(v/max*100).toFixed(1)+'%"></i>':'')+'</span><b>'+empM(v)+'</b></span>'};
    var roi=t.dep>0?' · ×'+(Math.round(t.pay/t.dep*10)/10).toString().replace('.',','):'';
    return '<div class="ap-li emp-te">'+empLogo(t.cle?t.nom:'','map')
      +'<span class="ap-li-t"><b>'+empE(t.nom)+'</b><em>'+empPl(t.nb,'compte')+'<span class="emp-te-db"> · '+t.debout+' debout</span> · '+empPl(t.nbPay,'payout')+'</em></span>'
      +'<span class="emp-te-bal">'+barre('r','Reçu',t.pay)+barre('d','Dépensé',t.dep)+'</span>'
      +'<span class="ap-li-v emp-te-v"><b class="'+empTon(t.net)+'" data-v="'+Math.round(t.net)+'" data-f="s">'+empS(t.net)+'</b>'
        +'<em>'+(t.fin?Math.round(t.val/t.fin*100)+' % validés':'aucun challenge terminé')+roi+'</em></span></div>';
  }).join('');
  if(T.length>6)lignes+=empPlus('terres',EMP.terres,'Voir les '+T.length+' terres');
  return empSec('emp-terres','Tes terres','Une terre par prop firm : ce qu’elle t’a coûté, ce qu’elle t’a rendu',
    empGr({titre:'Par prop firm',droite:'du meilleur net au moins bon',corps:lignes}));
}

/* ══ 7. À débloquer : les personnages et d'où vient ton XP ══ */
function empDeblocHTML(D){
  if(!D.skins&&!D.niv)return '';
  var g='', d='';
  if(D.skins){
    var ok=D.skins.filter(function(s){return s.ok}), non=D.skins.filter(function(s){return !s.ok});
    var proch=non.map(function(s){var p=s.prog?Math.max(0,Math.min(1,s.prog[0]/s.prog[1])):0;return {s:s,p:p}}).sort(function(a,b){return b.p-a.p}).slice(0,3);
    g=empGr({titre:'Tes personnages',droite:ok.length+' sur '+D.skins.length+' débloqués',bcls:'emp-db-pas',
        corps:D.skins.map(function(s){return '<span class="emp-pe'+(s.ok?' ok':'')+'" data-tip="'+empE(s.nom+' · '+(s.ok?'débloqué':s.quoi))+'">'
          +'<span class="emp-pe-i">'+empSF(s.ok?EMP_PERSO[s.id]||'person_crop_circle':'lock')+'</span><em>'+empE(s.nom)+'</em></span>'}).join('')})
      +(proch.length?empGr({titre:'Les prochains',corps:proch.map(function(x){
          var s=x.s, pr=s.prog;
          return '<div class="ap-li emp-db-l"><span class="ap-tu">'+empSF('lock')+'</span><span class="ap-li-t"><b>'+empE(s.nom)+'</b><em>'+empE(s.quoi)+'</em>'
            +apProg(x.p,{t:'neu',h:4,cls:'emp-db-pg'})+'</span><span class="ap-li-v">'+(pr?empNb(Math.min(pr[0],pr[1]))+' / '+empNb(pr[1]):'')+'</span></div>'}).join('')})
        :empGr({titre:'Les prochains',bcls:'sans-tuile',corps:'<div class="ap-li emp-vide"><span class="ap-li-t"><em>Tous les personnages sont à toi. Le Minotaure t’attend dans l’empire.</em></span></div>'}));
  }
  if(D.niv&&D.F&&typeof mdNiveau==='function'){
    // D'où vient ton XP : la part de chaque fait (le niveau sans lui), lue sur mdNiveau lui-même.
    var F=D.F, x0=D.niv.xp, sans=function(o){var G={};Object.keys(F).forEach(function(k){G[k]=F[k]});Object.keys(o).forEach(function(k){G[k]=o[k]});try{return Math.max(0,x0-mdNiveau(G).xp)}catch(_){return 0}};
    var P=[['chart_bar','Séances tradées',sans({seances:0})],['flag','Challenges validés',sans({val:0})],['building_2','Comptes financés',sans({fin:0})],
      ['dot_radiowaves_left_right','Comptes live',sans({live:0})],['money_dollar_circle','Payouts',sans({nbPay:0,pay:0})],['flame','Meilleure série verte',sans({serie:0})],['scope','Missions',sans({xpM:0})]]
      .filter(function(p){return p[2]>0}).sort(function(a,b){return b[2]-a[2]});
    var mx=Math.max.apply(null,P.map(function(p){return p[2]}).concat([1]));
    d=empGr({titre:'D’où vient ton XP',droite:empNb(x0)+' XP au total',bcls:P.length?'':'sans-tuile',pied:'Niveau '+(D.niv.n+1)+' dans '+empNb(D.niv.reste)+' XP.',
      corps:P.length?P.map(function(p){return '<div class="ap-li emp-xpl"><span class="ap-tu">'+empSF(p[0])+'</span><span class="ap-li-t"><b>'+p[1]+'</b>'
          +apProg(p[2]/mx,{t:'neu',h:4,cls:'emp-db-pg'})+'</span><span class="ap-li-v">'+empNb(p[2])+' XP</span></div>'}).join('')
        :'<div class="ap-li emp-vide"><span class="ap-li-t"><em>Chaque séance, chaque challenge validé, chaque payout et chaque mission te fait monter de niveau.</em></span></div>'});
  }
  return empSec('emp-deb','À débloquer','Tes personnages et ton niveau suivent ton vrai parcours',
    '<div class="emp-db">'+(g?'<div class="emp-db-c">'+g+'</div>':'')+(d?'<div class="emp-db-c">'+d+'</div>':'')+'</div>');
}

/* ══ 8. La chronique : les douze derniers mois, puis les événements ══ */
function empChroniqueHTML(D){
  var M=D.M;if(!M||!M.evts||!M.evts.length)return '';
  var LIB={'c-actif':['Chantier ouvert',''],'f-actif':['Financé ouvert','g'],'c-valide':['Challenge validé','g'],
    'c-crame':['Compte tombé','r'],'f-crame':['Financé tombé','r'],'f-payout':['Payout','g']};
  var E=M.evts.slice().reverse(), vus=E.slice(0,EMP.chron?60:8), an=String(D.auj).slice(0,4);
  var nomDeC=function(ev){if(ev.c){try{return typeof nomDe==='function'?nomDe(ev.c.cle)||ev.c.nom:ev.c.nom}catch(_){return ev.c.nom}}
    return ev.terr!=null&&M.terrs[ev.terr]?(ev.terr?M.terrs[ev.terr].nom:'Sans prop firm'):'Le Trésor'};
  // Les douze derniers mois : ce qui s'est bâti (au-dessus, en vert) et ce qui est tombé (en dessous, en rouge).
  var mois=[], auj=new Date(D.auj+'T12:00:00');
  for(var i=11;i>=0;i--){var dm=new Date(auj.getFullYear(),auj.getMonth()-i,1);mois.push({k:dm.getFullYear()+'-'+('0'+(dm.getMonth()+1)).slice(-2),l:dm.toLocaleDateString('fr-FR',{month:'short'}).replace('.',''),g:0,r:0})}
  M.evts.forEach(function(ev){var m=mois.find(function(x){return x.k===String(ev.date).slice(0,7)});if(!m)return;var t=(LIB[ev.k]||[])[1];if(t==='g')m.g++;else if(t==='r')m.r++});
  var mg=Math.max.apply(null,mois.map(function(m){return m.g})), mr=Math.max.apply(null,mois.map(function(m){return m.r}));
  var tg=mois.reduce(function(s2,m){return s2+m.g},0), tr=mois.reduce(function(s2,m){return s2+m.r},0);
  // Une même échelle au-dessus et en dessous de la ligne de zéro : chaque moitié est haute comme son plus grand mois.
  var lignes='grid-template-rows:'+Math.max(mg,.0001)+'fr '+mr+'fr 22px';
  var frise=tg+tr?'<div class="emp-fr" data-carre role="img" aria-label="'+empE('Sur les 12 derniers mois : '+empPl(tg,'victoire')+', '+empPl(tr,'chute')+'.')+'">'
    +mois.map(function(m,i){return '<div class="emp-fr-m" style="--n:'+i+';'+lignes+'" data-tip="'+empE(m.l+' : '+empPl(m.g,'victoire')+' · '+empPl(m.r,'chute'))+'">'
      +'<span class="g">'+(m.g?'<i style="--h:'+(m.g/mg*100).toFixed(1)+'%"></i>':'')+'</span>'
      +'<span class="r">'+(m.r?'<i style="--h:'+(m.r/mr*100).toFixed(1)+'%"></i>':'')+'</span><em>'+m.l+'</em></div>'}).join('')+'</div>'
    +'<div class="emp-fr-leg"><span><i class="g" aria-hidden="true"></i><b>'+empPl(tg,'victoire')+'</b><em>validés, financés ouverts, payouts</em></span>'
    +'<span><i class="r" aria-hidden="true"></i><b>'+empPl(tr,'chute')+'</b><em>comptes tombés</em></span></div>'
    :'<p class="emp-fr-vide">Rien ne s’est passé dans ton empire ces douze derniers mois.</p>';
  // Les temps forts : le premier édifice, le meilleur mois, le plus gros payout, le mois le plus dur.
  var nomMois=function(k){var d=new Date(k+'-01T12:00:00');return isNaN(d)?k:d.toLocaleDateString('fr-FR',{month:'long',year:'numeric'})};
  var forts=[], c0=D.C.filter(function(c){return c.ne})[0];
  if(c0)forts.push(['hammer','Le premier édifice',empE(c0.nom),empDate(c0.ne,true),c0.n]);
  var mb=null, md=null;mois.forEach(function(m){if(m.g&&(!mb||m.g>mb.g))mb=m;if(m.r&&(!md||m.r>md.r))md=m});
  if(mb)forts.push(['chart_bar','Le meilleur mois',empPl(mb.g,'victoire'),nomMois(mb.k)]);
  var pg=null;(M.payouts||[]).forEach(function(p){if(p.montant>0&&(!pg||p.montant>pg.montant))pg=p});
  if(pg)forts.push(['money_dollar_circle','Le plus gros payout',empE(pg.compte?pg.compte.nom:pg.terr!=null&&M.terrs[pg.terr]?M.terrs[pg.terr].nom:'Le Trésor')+(pg.date?' · '+empDate(pg.date,true):''),
    '<b class="hausse">+'+empM(pg.montant)+'</b>',pg.compte&&pg.compte.cle]);
  if(md)forts.push(['exclamationmark_triangle','Le mois le plus dur',empPl(md.r,'chute'),nomMois(md.k)]);
  var fortsHTML=forts.length?empGr({titre:'Les temps forts',corps:forts.map(function(f){
    var t='<span class="ap-tu">'+empSF(f[0])+'</span><span class="ap-li-t"><b>'+f[1]+'</b><em>'+f[2]+'</em></span><span class="ap-li-v">'+f[3]+'</span>';
    return f[4]?'<button type="button" class="ap-li emp-fo" data-cpt="'+empE(f[4])+'">'+t+empSF('chevron_right','ap-li-ch')+'</button>':'<div class="ap-li emp-fo">'+t+'</div>'}).join('')}):'';
  var liste='<ol class="emp-ch">'+vus.map(function(ev){
    var L=LIB[ev.k]||['Événement',''], cpt=ev.c&&ev.c.cle, y=String(ev.date||'').slice(0,4);
    var sous=empE(nomDeC(ev))+(y&&y!==an?' · '+y:'');
    var val=ev.k==='f-payout'&&ev.montant?'<span class="ap-li-v"><b class="hausse">+'+empM(ev.montant)+'</b></span>':'';
    var t=empPage(ev.date)+'<span class="ap-li-t"><b>'+L[0]+'</b><em>'+sous+'</em></span>'+val;
    return '<li>'+(cpt?'<button type="button" class="ap-li emp-ch-l" data-cpt="'+empE(cpt)+'" aria-label="'+empE(L[0]+(val?' de '+empM(ev.montant):'')+', '+nomDeC(ev)+', '+empDate(ev.date,true))+'">'+t+empSF('chevron_right','ap-li-ch')+'</button>'
      :'<div class="ap-li emp-ch-l">'+t+'</div>')+'</li>'}).join('')+'</ol>'
    +(E.length>8?empPlus('chron',EMP.chron,'Toute la chronique ('+E.length+')'):'');
  return empSec('emp-chron','La chronique','Ce qui s’est passé dans ton empire, du plus récent au plus ancien',
    '<div class="emp-chg"><div class="emp-chg-c">'+empGr({titre:'Les 12 derniers mois',droite:'victoires et chutes',bcls:'emp-fr-b',corps:frise})+fortsHTML+'</div>'
    +empGr({titre:'Les derniers événements',droite:EMP.chron&&E.length>60?'les 60 plus récents sur '+E.length:empPl(E.length,'événement'),corps:liste})+'</div>');
}
/* Le compte neuf : comment l'empire grandit, en quatre gestes. */
function empPremiersPasHTML(){
  var E=[['hammer','Ouvre un compte','Un challenge devient un chantier sur ta ligne d’horizon : il monte avec ton objectif.'],
    ['flag','Valide-le','Le chantier devient un édifice, et la terre de sa prop firm s’agrandit.'],
    ['money_dollar_circle','Encaisse un payout','Chaque payout rentre au Trésor et fait monter ton niveau.'],
    ['checkmark_shield','Tiens tes règles','L’équation, la Discipline et le bilan du soir remplissent tes missions.']];
  return empSec('emp-pas','Comment l’empire grandit','Quatre gestes, et la cité se bâtit toute seule',
    empGr({titre:'Tes premiers pas',corps:E.map(function(e){return '<div class="ap-li emp-pa"><span class="ap-tu">'+empSF(e[0])+'</span><span class="ap-li-t"><b>'+e[1]+'</b><em>'+e[2]+'</em></span></div>'}).join('')}));
}

/* ══ 9. Le rendu ══ */
function empRendre(){
  var h=document.getElementById('emp');
  if(!h){var v=document.querySelector('#view-empire .container');if(!v)return;h=document.createElement('div');h.id='emp';h.setAttribute('data-casse','non');v.appendChild(h)}
  // La carte d'autrefois ne tourne pas derrière.
  try{if(typeof mapxStop==='function')mapxStop()}catch(_){}
  try{if(typeof mapxCeremonieFin==='function')mapxCeremonieFin()}catch(_){}
  var oh=document.getElementById('emp-host');if(oh&&oh.firstChild)oh.innerHTML='';
  var orph=document.querySelector('body > #mapx-scene');if(orph)orph.remove();
  document.body.classList.remove('mapx-verrou');
  if(typeof MAPX!=='undefined')MAPX=null;
  var entree=!!window.empEntree&&!empCalme();window.empEntree=false;
  EMP.cap=empCap(h);
  var D=empDonnees();D.anim=entree;EMP.nC=D.C.length;
  clearTimeout(h._empT);h.classList.toggle('emp-entree',entree);
  // (la typographie française : une espace insécable avant « : », « ? », « ! » et dans les guillemets)
  h.innerHTML=(empTeteHTML()+empHeroHTML(D)+empChiffresHTML(D)
    +(D.vide?empPremiersPasHTML()+empDeblocHTML(D):empCiteHTML(D)+empMissionsHTML(D)+empTerresHTML(D)+empDeblocHTML(D)+empChroniqueHTML(D)))
    .replace(/ ([:?!»])/g,' $1').replace(/« /g,'« ');
  empLier(h);
  if(entree)empAnimer(h);
  EMP.der=Date.now();
}
function empLier(h){
  h.onclick=function(e){
    var b=e.target.closest('[data-cpt],[data-emp],[data-aller]');if(!b||!h.contains(b))return;
    if(b.dataset.cpt!=null)return empOuvrir(b.dataset.cpt);
    if(b.dataset.aller)return empAller(b.dataset.aller);
    var k=b.dataset.emp;if(!k)return;
    if(k==='chron')EMP.chron=!EMP.chron;
    else if(k==='terres')EMP.terres=!EMP.terres;
    else if(k.indexOf('l-')===0)EMP.ouv[k.slice(2)]=!EMP.ouv[k.slice(2)];
    else return;
    // Replier ramène la liste à l'écran ; le focus revient sur la même ligne (le clavier ne se perd pas).
    var ouvert=b.getAttribute('aria-expanded')==='true';
    empRendre();
    var nb=h.querySelector('[data-emp="'+k+'"]');
    if(nb){try{nb.focus({preventScroll:true})}catch(_){}if(ouvert){var gr=nb.closest('.ap-gr');if(gr&&gr.getBoundingClientRect().top<0)gr.scrollIntoView({block:'start'})}}
  };
}
function empOuvrir(n){
  var d=getUserData()||{}, a=(d.accounts||{})[n];if(!a)return;
  var ph=a.phase==='funded'?(a.live?'live':'funded'):'challenge';
  try{openPhase(ph)}catch(_){}
  try{openAccountPage(n)}catch(e){console.warn('empire',e)}
}
function empAller(k){
  var j=typeof todayISO==='function'?todayISO():'';
  try{
    if(k==='eq'&&typeof ouvrirRituel==='function')ouvrirRituel();
    else if(k==='dsc'&&typeof openRiskDay==='function')openRiskDay(j);
    else if(k==='cal'&&typeof kalDepuisAccueil==='function')kalDepuisAccueil(j);
    else if(k==='compta'&&typeof switchView==='function')switchView('compta-global');
  }catch(e){console.warn('empire',e)}
}
/* L'arrivée, à la manière d'Apple : les cartes montent en fondu, les anneaux se tracent, les pistes se remplissent, les
   édifices poussent, les chiffres comptent. Seulement en entrant dans la page ; rien en mouvement réduit. */
function empAnimer(h){
  h._empT=setTimeout(function(){h.classList.remove('emp-entree')},2600);
  var H=window.innerHeight;
  h.querySelectorAll('[data-v]').forEach(function(el,i){var r=el.getBoundingClientRect();if(r.top<H+60)empCompter(el,Math.min(i,10)*45+120)});
}
function empCompter(el,delai){
  var v=+el.dataset.v||0;if(Math.abs(v)<2)return;
  var f=el.dataset.f, fin=el.textContent, t0=0, Du=1000;
  var fmt=function(x){return f==='m'?empM(x):f==='s'?empS(x):f==='p'?Math.round(x)+' %':empNb(x)};
  el.textContent=fmt(0);
  setTimeout(function(){requestAnimationFrame(function pas(t){
    if(!el.isConnected)return;
    if(!t0)t0=t;var k=Math.min(1,(t-t0)/Du), e=1-Math.pow(1-k,4);
    el.textContent=k<1?fmt(v*e):fin;
    if(k<1)requestAnimationFrame(pas);
  })},delai||0);
}

/* ══ 10. Le branchement : renderEmpire est remplacé dans le nouveau design ; l'ancien thème garde la carte. ══ */
(function(){
  var oR=window.renderEmpire, oS=window.switchView;
  if(typeof oR==='function')window.renderEmpire=function(){
    var h=document.getElementById('emp');
    if(!empV2()){if(h)h.innerHTML='';return oR.apply(this,arguments)}
    try{return empRendre()}catch(e){console.warn('empire',e);if(h)h.innerHTML='';return oR.apply(this,arguments)}
  };
  if(typeof oS==='function')window.switchView=function(v){
    if(v==='empire'&&(typeof currentView==='undefined'||currentView!=='empire'))window.empEntree=true;
    return oS.apply(this,arguments);
  };
  // Changer de design redessine la page : jdV2Maj est déclaré plus bas dans la page (couche v2), on l'enveloppe
  // une fois tous les scripts lus.
  var lier=function(){var oM=window.jdV2Maj;if(typeof oM!=='function'||oM._emp)return;
    var f=function(){var r=oM.apply(this,arguments);try{if(typeof currentView!=='undefined'&&currentView==='empire')renderEmpire()}catch(_){}return r};
    f._emp=1;window.jdV2Maj=f};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',lier);else lier();
  // En sortant du monde, la page se remet à jour (missions remplies, XP et or gagnés là-bas).
  try{if(typeof MD_CROCHETS==='object'&&MD_CROCHETS&&Array.isArray(MD_CROCHETS.fermer))MD_CROCHETS.fermer.push(function(){
    setTimeout(function(){try{if(empV2()&&typeof currentView!=='undefined'&&currentView==='empire')empRendre()}catch(_){}},60)})}catch(_){}
  // La ligne d'horizon suit la largeur : si elle n'en montre plus le même nombre, la page se redessine.
  var rzT=0;addEventListener('resize',function(){clearTimeout(rzT);rzT=setTimeout(function(){
    try{if(!empV2()||typeof currentView==='undefined'||currentView!=='empire')return;
      var h=document.getElementById('emp');if(!h||!h.firstChild)return;
      var c=empCap(h);if(c!==EMP.cap&&EMP.nC>Math.min(c,EMP.cap))empRendre()}catch(_){}},220)});
})();
