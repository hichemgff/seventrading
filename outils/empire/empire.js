/* ═══ MINOTOR — LA PAGE DE L'EMPIRE (vue « empire », hôte #emp) ═══
   Refaite à la demande de l'utilisateur (« dans le style des autres sections ») : la salle de contrôle de la
   comptabilité, du calendrier, du coffre et des comptes. Avec le nouveau design, renderEmpire dessine #emp
   (data-casse="non") ; l'ancien thème garde la carte d'autrefois (mapx*, #emp-host).
   - Le pupitre (.emp-salle) : mot « Empire » géant en contour, sol qui défile, halo qui suit la souris, point
     « en direct » ; le niveau et le titre (le plus haut personnage débloqué), la barre d'XP vers le niveau
     suivant, l’âge de l’empire (empAge, la règle de mapxAge), l'action principale « Entrer dans l'empire en 3D » (m3Ouvrir) ;
     à droite la ligne d'horizon (un édifice par compte, de ton premier compte au dernier : chantier qui monte
     avec l'objectif, validé, financé, payé, live, ruine) ; en bas cinq instruments à filets.
   - Les plaques : « Ce qui se construit » (chantiers, validés, financés, ruines), « Tes terres » (une carte par
     prop firm), « À débloquer » (personnages et d'où vient ton XP), « Les missions du jour » (habitudes, lues
     dans les données, jamais le risque), « La chronique » (les derniers événements de l'empire).
   Les faits, le niveau, l'or, les personnages et les missions viennent du monde (outils/monde/ : mdFaits,
   mdNiveau, mdOr, MD_SKINS, mdmListe) quand il est chargé ; sans lui, la page tient debout sans eux.
   Toute l'histoire : statsCalc() sans argument, mapxDonnees() pour les terres et la chronique. */
var EMP={chron:false,terres:false,der:0};
var EMP_ICO={
  couronne:'<path d="M3 18l1.5-10 5 4.5L12 5l2.5 7.5 5-4.5L21 18z"/><path d="M3 21h18"/>',
  cube:'<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>',
  chantier:'<path d="M4 21V9l8-5 8 5v12"/><path d="M9 21v-6h6v6"/><path d="M4 13h16" stroke-dasharray="2 2"/>',
  drapeau:'<path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/>',
  edifice:'<path d="M4 21h16M6 21V10M10 21V10M14 21V10M18 21V10"/><path d="M3 10l9-6 9 6z"/>',
  ruine:'<path d="M4 21h16"/><path d="M6 21v-7l2-2v9M12 21v-4M16 21v-9l2 3v6"/><path d="M9 8l2-3 2 2"/>',
  coffre:'<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="12" cy="12" r="3"/><path d="M7 19v1.5M17 19v1.5"/>',
  carte:'<path d="M9 4L3 6.5v13L9 17l6 2.5 6-2.5v-13L15 6.5z"/><path d="M9 4v13M15 6.5v13"/>',
  etoile:'<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',
  cible:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8"/>',
  bouclier:'<path d="M12 3l8 3v6c0 4.6-3.4 8.3-8 9-4.6-.7-8-4.4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  ok:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  note:'<path d="M5 4h10l4 4v12H5z"/><path d="M15 4v4h4M8 12h8M8 16h5"/>',
  lune:'<path d="M19 14.5A7.5 7.5 0 019.5 5a7.5 7.5 0 109.5 9.5z"/>',
  calendrier:'<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  payout:'<circle cx="12" cy="12" r="8.5"/><path d="M14.5 9.2c-.5-.8-1.4-1.2-2.5-1.2-1.5 0-2.5.8-2.5 1.9 0 2.6 5 1.4 5 4.1 0 1.1-1.1 2-2.6 2-1.2 0-2.2-.5-2.7-1.4M12 6.5V8M12 16v1.5"/>',
  seance:'<path d="M4 17l5-5 4 3 7-8"/><path d="M15 7h5v5"/>',
  piece:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5"/>',
  personnage:'<circle cx="12" cy="7.5" r="3.5"/><path d="M5 21c0-4 3.1-7 7-7s7 3 7 7"/>',
  cadenas:'<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 018 0v3"/>',
  fleche:'<path d="M5 12h14M13 6l6 6-6 6"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  plume:'<path d="M20 4c-6 0-11 4.5-12 11l-3 5"/><path d="M8 15c4 0 8-2 10-7"/>',
  live:'<circle cx="12" cy="12" r="2.5"/><path d="M7.8 7.8a6 6 0 000 8.4M16.2 7.8a6 6 0 010 8.4M5 5a10 10 0 000 14M19 5a10 10 0 010 14"/>'
};
function empIco(k,c){return '<svg class="emp-ic'+(c?' '+c:'')+'" viewBox="0 0 24 24" aria-hidden="true">'+(EMP_ICO[k]||EMP_ICO.etoile)+'</svg>'}
function empV2(){return document.documentElement.classList.contains('v2')}
function empCalme(){return document.documentElement.classList.contains('v2-calme')||!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}
function empE(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function empN(v){return Math.abs(Math.round(Number(v)||0)).toLocaleString('en-US')}
function empM(v){return (v<0?'−':'')+'$'+empN(v)}
function empS(v){return (v>0?'+':v<0?'−':'')+'$'+empN(v)}
function empNb(v){return Math.round(Number(v)||0).toLocaleString('fr-FR')}
function empPl(n,s,p){return n+' '+(n>1?(p||s+'s'):s)}
function empDate(iso,an){
  var d=new Date(String(iso||'').slice(0,10)+'T00:00:00');
  return isNaN(d)?'':d.toLocaleDateString('fr-FR',an?{day:'numeric',month:'short',year:'numeric'}:{day:'numeric',month:'short'});
}
function empHash(t){var h=2166136261;t=String(t);for(var i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function empJour(v){var s=String(v||'').slice(0,10);return /^\d{4}-\d{2}-\d{2}$/.test(s)?s:''}

/* ══ 1. Les données ══ */
function empDonnees(){
  var data=ensureRiskShape(ensureAccountingShape(getUserData()||{}));
  var A=data.accounts||{}, auj=typeof todayISO==='function'?todayISO():new Date().toISOString().slice(0,10);
  // Les terres, la chronique et les payouts du registre rattachés à leur compte (un payout noté sous le nom du
  // challenge revient au financé qui en est né) : mapxDonnees, la lecture de la carte d'autrefois.
  var M=null;try{M=typeof mapxDonnees==='function'?mapxDonnees():null}catch(_){M=null}
  var C=Object.keys(A).map(function(n){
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
    return {n:n,a:a,ph:ph,k:k,st:st,live:!!E.live,paye:ph==='funded'&&(nP>0||!!a.payoutSorti||!!(mc&&mc.drapeau)),nom:E.nom||n,firme:E.firme||'',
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
   sombre ; cinq dernières journées en hausse continue = âge d'or ; sinon âge stable. */
function empAge(S){
  var age={titre:'Âge stable',cls:'stable',txt:'Le territoire tient sa ligne, ni conquête ni recul notable.'};
  if(!S||!S.equity)return age;
  var dd=S.equity.dd;
  if(dd&&!dd.resorbe&&dd.mt>0&&S.equity.sommet>0&&dd.mt/S.equity.sommet>=.15)
    return {titre:'Âge sombre',cls:'sombre',txt:'Un recul de '+empM(dd.mt)+' depuis le sommet, toujours ouvert.'};
  var c=S.equity.courbe||[];
  if(c.length>=5){
    var r=c.slice(-5), g=r[r.length-1].v-r[0].v;
    if(g>0&&r.every(function(pt,i){return i===0||pt.v>=r[i-1].v-1e-6}))return {titre:'Âge d’or',cls:'or',txt:'Cinq dernières journées en hausse continue : '+empS(g)+'.'};
  }
  return age;
}
function empTitre(D){
  if(D.skins){var t=null;D.skins.forEach(function(s){if(s.ok)t=s});if(t)return t.nom}
  return '';
}

/* ══ 2. Le pupitre ══ */
function empHorizonHTML(D){
  var L=D.C.slice(-140);
  if(!L.length)return '<div class="emp-hz vide"><span>'+empIco('edifice')+'Chaque compte y bâtira son édifice : un chantier d’abord, qui monte avec ton objectif.</span></div>';
  var max=Math.max.apply(null,L.map(function(c){return c.size||0}).concat([1])), dense=L.length>48;
  var LIB={chantier:'Chantier',valide:'Challenge validé',finance:'Financé',live:'Compte live',ruine:'Ruine'};
  var bats=L.map(function(c,i){
    // La hauteur suit la taille du compte, à quelques étages près (tirés de son nom : la même à chaque visite).
    var va=empHash(c.n)%9-4;
    var h=c.k==='ruine'?16+Math.round(10*Math.sqrt((c.size||max*.4)/max)):Math.max(30,Math.min(100,34+Math.round(66*Math.sqrt((c.size||max*.4)/max))+va));
    var tip=c.nom+' · '+(c.paye?(c.live?'Live · ':'Financé · ')+empPl(c.nPay||1,'payout'):LIB[c.k])
      +(c.k==='chantier'?' · '+Math.round(c.pct)+' % de l’objectif':c.k==='ruine'&&c.issue?' · tombé le '+empDate(c.issue,true):'');
    return '<i class="emp-bat k-'+c.k+(c.paye?' paye':'')+(dense&&i%2?' arr':'')+'" style="--h:'+h+'%;--p:'+Math.round(c.pct)+'%;--n:'+i+'" data-cpt="'+empE(c.n)+'" data-tip="'+empE(tip)+'"></i>';
  }).join('');
  var leg=[['chantier','Chantiers',D.par.chantier.length],['valide','Validés',D.par.valide.length],['finance','Financés',D.par.finance.length],
    ['paye','Ont payé',D.payes.length],['live','Live',D.par.live.length],['ruine','Ruines',D.par.ruine.length]].filter(function(x){return x[2]>0});
  // Beaucoup de comptes : deux rangées qui se chevauchent (une sur deux en retrait), comme une ville vue de loin.
  return '<div class="emp-hz'+(dense?' dense':'')+'" role="img" aria-label="La ligne d’horizon de ton empire : '+empPl(L.length,'édifice')+'"><div class="emp-hz-b" style="--nb:'+L.length+'">'+bats+'</div><div class="emp-hz-sol"></div></div>'
    +'<div class="emp-hz-leg">'+leg.map(function(x){return '<span class="k-'+x[0]+'"><i></i>'+x[1]+' <b>'+x[2]+'</b></span>'}).join('')
    +(D.C.length>L.length?'<span class="emp-hz-plus">les '+L.length+' derniers sur '+D.C.length+'</span>':'')+'</div>';
}
function empAnneau(p,cls){
  var c=2*Math.PI*15;
  return '<svg class="emp-an'+(cls?' '+cls:'')+'" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15" class="f"/>'
    +(p>0?'<circle cx="18" cy="18" r="15" class="v" stroke-dasharray="'+(c*Math.min(100,p)/100).toFixed(1)+' '+c.toFixed(1)+'" transform="rotate(-90 18 18)"/>':'')+'</svg>';
}
function empSalleHTML(D){
  var N=D.niv, titre=empTitre(D), age=D.age, vide=D.vide;
  var gauche='<div class="emp-s-g">'
    +'<div class="emp-s-lab"><i class="emp-live"></i>Ton empire'+(age&&!vide?'<em class="emp-age a-'+empE(age.cls)+'">'+empE(age.titre)+'</em>':'')+'</div>'
    +(N?'<div class="emp-niv"><span>Niveau</span><b data-v="'+N.n+'" data-f="n">'+N.n+'</b>'+(titre?'<em>'+empE(titre)+'</em>':'')+'</div>'
      +'<div class="emp-xp" style="--x:'+(Math.max(0,Math.min(1,N.p))*100).toFixed(1)+'%"><div class="emp-xp-t"><i></i></div>'
      +'<div class="emp-xp-l"><b>'+empNb(N.xp)+' XP</b><span>encore '+empNb(N.reste)+' XP avant le niveau '+(N.n+1)+'</span></div></div>'
      :'<div class="emp-niv sans"><b>L’empire</b></div>')
    +'<p class="emp-s-sous">'+(vide?'Ton empire commence avec ton premier compte. Chaque compte y devient un édifice : il se bâtit, il tient, il paie — ou il tombe.'
      :(age?empE(age.txt)+' ':'')+'Au cœur de l’empire du Minotaure, chaque compte est un édifice et chaque payout rentre au Trésor.')+'</p>'
    +'<div class="emp-s-act">'
      +(vide?'<button type="button" class="emp-b1" onclick="openPhase(\'challenge\');setTimeout(addAccount,60)">'+empIco('plus')+'<span>Ajouter un compte</span></button>'
        +'<button type="button" class="emp-b2 emp-3d" onclick="m3Ouvrir()">'+empIco('cube')+'<span>Entrer dans l’empire en 3D</span></button>'
      :'<button type="button" class="emp-b1 emp-3d" onclick="m3Ouvrir()">'+empIco('cube')+'<span>Entrer dans l’empire en 3D</span></button>'
        +'<button type="button" class="emp-b2" onclick="openPhase(\'challenge\')">'+empIco('edifice')+'<span>Mes comptes</span></button>')
    +'</div></div>';
  var droite='<div class="emp-s-d"><div class="emp-s-lab">La ligne d’horizon<em>'+(D.C.length?'de ton premier compte au dernier':'')+'</em></div>'+empHorizonHTML(D)+'</div>';
  var ks='';
  if(!vide){
    var S=D.S||{}, debout=D.C.length-D.par.ruine.length, chT=D.par.valide.length+D.C.filter(function(c){return c.ph==='challenge'&&c.k==='ruine'}).length;
    var taux=chT?D.par.valide.length/chT*100:null;
    var roi=D.dep>0?D.pay/D.dep:null;
    var serie=D.F?D.F.serie:null;
    ks='<div class="emp-ks" data-carre>'
      +'<div class="emp-k"><span class="emp-k-h">'+empIco('edifice')+'Édifices</span><b data-v="'+D.C.length+'" data-f="n">'+D.C.length+'</b><em>'+debout+' debout · '+empPl(D.par.ruine.length,'ruine')+'</em></div>'
      +'<div class="emp-k"><span class="emp-k-h">'+empIco('payout')+'Payouts</span><b class="'+(D.pay>0?'hausse':'')+'" data-v="'+Math.round(D.pay)+'" data-f="m">'+empM(D.pay)+'</b><em>'+empPl(D.nbPay,'payout')+(roi!=null?' · '+(Math.round(roi*100)/100).toString().replace('.',',')+'\u00a0$ pour\u00a01\u00a0$ investi':'')+'</em></div>'
      +'<div class="emp-k"><span class="emp-k-h">'+empIco('seance')+'Séances</span><b data-v="'+(S.seances||0)+'" data-f="n">'+empNb(S.seances||0)+'</b><em>'+(serie!=null?'record : '+empPl(serie,'journée verte','journées vertes')+' d’affilée':'toute ton histoire')+'</em></div>'
      +'<div class="emp-k an"><span class="emp-k-h">'+empIco('drapeau')+'Conquête</span><div class="emp-k-an">'+empAnneau(taux||0,taux==null?'nul':taux>=50?'g':'')+'<b>'+(taux==null?'—':Math.round(taux)+' %')+'</b></div><em>'+(chT?D.par.valide.length+' validés sur '+chT+' challenges terminés':'aucun challenge terminé')+'</em></div>'
      +(D.or?'<div class="emp-k"><span class="emp-k-h">'+empIco('piece')+'Or de l’empire</span><b data-v="'+D.or.solde+'" data-f="n">'+empNb(D.or.solde)+'</b><em>'+empNb(D.or.payouts)+' de tes payouts · '+empNb(D.or.missions)+' des missions</em></div>'
        :'<div class="emp-k"><span class="emp-k-h">'+empIco('coffre')+'Net réel</span><b class="'+(D.net>0?'hausse':D.net<0?'baisse':'')+'" data-v="'+Math.round(D.net)+'" data-f="s">'+empS(D.net)+'</b><em>payouts − dépenses</em></div>')
      +'</div>';
  }
  return '<section class="emp-salle'+(vide?' vide':'')+'" id="emp-salle"><div class="emp-s-fond" aria-hidden="true"><div class="sol"></div><div class="halo"></div><div class="rayon"></div></div>'
    +'<i class="emp-s-mot" aria-hidden="true">Empire</i><div class="emp-s-haut">'+gauche+droite+'</div>'+ks+'</section>';
}

/* ══ 3. Les plaques ══ */
function empPlaque(id,mot,ico,titre,sous,corps,droite){
  return '<section class="emp-pl" id="'+id+'"><div class="emp-pl-dec" aria-hidden="true">'+(mot?'<i class="mot">'+empE(mot)+'</i>':'')+'<div class="sol"></div></div>'
    +'<header class="emp-pl-h"><span class="emp-pl-i">'+empIco(ico)+'</span><div class="emp-pl-t"><h2>'+titre+'</h2>'+(sous?'<em>'+sous+'</em>':'')+'</div>'+(droite||'')+'</header>'+corps+'</section>';
}
// Le logo de la firme (comparateur) ; une firme inconnue garde sa case, avec une icône.
function empLogo(firme,ico){var l='';try{l=firme&&typeof fLogo==='function'?fLogo(firme,'emp-lg'):''}catch(_){l=''}
  return l||'<span class="emp-lg vide">'+empIco(ico)+'</span>'}
function empLigneCpt(c,droite,barre){
  return '<button type="button" class="emp-li" data-cpt="'+empE(c.n)+'">'+empLogo(c.firme,'edifice')
    +'<span class="emp-li-t"><b>'+empE(c.nom)+'</b>'+(barre!=null?'<i class="emp-li-b"><i style="--w:'+Math.max(2,Math.min(100,barre)).toFixed(1)+'%"></i></i>':'')+'</span>'
    +'<span class="emp-li-d">'+droite+'</span></button>';
}
function empCiteHTML(D){
  if(!D.C.length)return '';
  var P=D.par, plus=function(L,n){return L.length>n?'<span class="emp-col-plus">et '+(L.length-n)+' autre'+(L.length-n>1?'s':'')+'</span>':''};
  var ch=P.chantier.slice().sort(function(a,b){return b.pct-a.pct});
  var va=P.valide.slice().sort(function(a,b){return (b.issue||'')<(a.issue||'')?-1:1});
  var fi=P.finance.concat(P.live).sort(function(a,b){return (b.po-a.po)||(b.total-a.total)});
  var ru=P.ruine.slice().sort(function(a,b){return (b.issue||'')<(a.issue||'')?-1:1});
  var chT=P.valide.length+P.ruine.filter(function(c){return c.ph==='challenge'}).length;
  var col=function(cls,ico,titre,n,sous,lignes,vide){
    return '<div class="emp-col '+cls+'"><div class="emp-col-h"><span class="emp-col-i">'+empIco(ico)+'</span><b>'+titre+'</b><strong data-v="'+n+'" data-f="n">'+n+'</strong></div>'
      +'<p class="emp-col-s">'+sous+'</p><div class="emp-col-l">'+(lignes||'<span class="emp-col-v">'+vide+'</span>')+'</div></div>';
  };
  var corps='<div class="emp-cite">'
    +col('k-chantier','chantier','Chantiers',ch.length,ch.length?'Tes challenges en cours, du plus avancé au moins avancé':'Aucun challenge en cours',
      ch.slice(0,4).map(function(c){return empLigneCpt(c,'<b>'+Math.round(c.pct)+' %</b>',c.pct)}).join('')+plus(ch,4),'Un nouveau challenge ouvrira un chantier.')
    +col('k-valide','drapeau','Validés',va.length,chT?Math.round(va.length/chT*100)+' % de tes challenges terminés':'Pas encore de challenge terminé',
      va.slice(0,4).map(function(c){return empLigneCpt(c,c.issue?'<em>'+empDate(c.issue)+'</em>':'')}).join('')+plus(va,4),'Le premier validé plantera ton drapeau.')
    +col('k-finance','edifice','Financés',fi.length,D.fin.length?empPl(D.payes.length,'financé a payé','financés ont payé')+' sur '+D.fin.length:'Aucun compte financé pour l’instant',
      fi.slice(0,4).map(function(c){return empLigneCpt(c,c.nPay?'<b class="hausse">'+empM(c.po)+'</b>':'<em>'+(c.live?'Live':'en cours')+'</em>')}).join('')+plus(fi,4),'Un challenge validé deviendra un financé.')
    +col('k-ruine','ruine','Ruines',ru.length,ru.length?(ru[0].issue?'La dernière est tombée le '+empDate(ru[0].issue,true):'Les comptes cramés'):'Aucun compte tombé',
      ru.slice(0,4).map(function(c){return empLigneCpt(c,'<em>'+empE(c.raison?c.raison.slice(0,18).trim()+(c.raison.length>18?'…':''):(c.issue?empDate(c.issue):'cramé'))+'</em>')}).join('')+plus(ru,4),'Aucune ruine : tiens bon.')
    +'</div>';
  return empPlaque('emp-cite','Cité','edifice','Ce qui se construit',empPl(D.C.length,'édifice')+' dans ton empire · un clic ouvre le compte',corps);
}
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
  var cartes=vus.map(function(t,i){
    var ton=t.net>0?'t-pos':t.net<0?'t-neg':'t-nul';
    return '<article class="emp-te '+ton+'" style="--n:'+i+'"><i class="emp-te-rg" aria-hidden="true">'+(i<9?'0':'')+(i+1)+'</i>'
      +'<div class="emp-te-h">'+empLogo(t.cle?t.nom:'','carte')
        +'<div><b>'+empE(t.nom)+'</b><em>'+empPl(t.nb,'compte')+' · '+t.debout+' debout · '+empPl(t.nbPay,'payout')+'</em></div></div>'
      +'<b class="emp-te-net '+(t.net>0?'hausse':t.net<0?'baisse':'')+'" data-v="'+Math.round(t.net)+'" data-f="s">'+empS(t.net)+'</b>'
      +'<div class="emp-te-bal" data-tip="'+empE(empM(t.dep)+' dépensés · '+empM(t.pay)+' reçus')+'"><i class="d" style="--w:'+(t.dep/max*50).toFixed(1)+'%"></i><i class="r" style="--w:'+(t.pay/max*50).toFixed(1)+'%"></i></div>'
      +'<div class="emp-te-p"><span class="baisse">'+empM(t.dep)+' dépensés</span><span class="hausse">'+empM(t.pay)+' reçus</span></div>'
      +'<div class="emp-te-f">'+(t.fin?'<span>'+Math.round(t.val/t.fin*100)+' % validés</span>':'<span>aucun challenge terminé</span>')+(t.dep>0?'<span>×'+(Math.round(t.pay/t.dep*10)/10).toString().replace('.',',')+'</span>':'')+'</div>'
      +'</article>';
  }).join('');
  var b=T.length>6?'<button type="button" class="emp-b2 emp-b-pt" data-emp="terres">'+(EMP.terres?'Replier':'Voir les '+T.length+' terres')+'</button>':'';
  return empPlaque('emp-terres','Terres','carte','Tes terres','Une terre par prop firm · ce qu’elle t’a coûté, ce qu’elle t’a rendu','<div class="emp-te-g">'+cartes+'</div>'+(b?'<div class="emp-pl-pied">'+b+'</div>':''));
}
function empDeblocHTML(D){
  if(!D.skins&&!D.niv)return '';
  var corps='<div class="emp-db">';
  if(D.skins){
    var ok=D.skins.filter(function(s){return s.ok}), non=D.skins.filter(function(s){return !s.ok});
    var proch=non.map(function(s){var p=s.prog?Math.max(0,Math.min(1,s.prog[0]/s.prog[1])):0;return {s:s,p:p}}).sort(function(a,b){return b.p-a.p}).slice(0,3);
    corps+='<div class="emp-db-c"><div class="emp-lab">Tes personnages<em>'+ok.length+' sur '+D.skins.length+' débloqués</em></div>'
      +'<div class="emp-db-pas">'+D.skins.map(function(s){return '<span class="'+(s.ok?'ok':'')+'" data-tip="'+empE(s.nom+' · '+(s.ok?'débloqué':s.quoi))+'">'+empIco(s.ok?'personnage':'cadenas')+'</span>'}).join('')+'</div>'
      +(proch.length?'<div class="emp-lab sous">Les prochains</div>'+proch.map(function(x){
        var s=x.s, pr=s.prog;
        return '<div class="emp-db-l"><span class="emp-db-i">'+empIco('cadenas')+'</span><div class="emp-db-t"><b>'+empE(s.nom)+'</b><em>'+empE(s.quoi)+'</em>'
          +'<i class="emp-db-b"><i style="--w:'+(x.p*100).toFixed(1)+'%"></i></i></div><span class="emp-db-v">'+(pr?empNb(Math.min(pr[0],pr[1]))+' / '+empNb(pr[1]):'')+'</span></div>'}).join('')
        :'<p class="emp-db-tout">Tous les personnages sont à toi. Le Minotaure t’attend dans l’empire.</p>')
      +'</div>';
  }
  if(D.niv&&D.F&&typeof mdNiveau==='function'){
    // D'où vient ton XP : la part de chaque fait (le niveau sans lui), lue sur mdNiveau lui-même.
    var F=D.F, x0=D.niv.xp, sans=function(o){var G={};Object.keys(F).forEach(function(k){G[k]=F[k]});Object.keys(o).forEach(function(k){G[k]=o[k]});try{return Math.max(0,x0-mdNiveau(G).xp)}catch(_){return 0}};
    var P=[['seance','Séances tradées',sans({seances:0})],['drapeau','Challenges validés',sans({val:0})],['edifice','Comptes financés',sans({fin:0})],
      ['live','Comptes live',sans({live:0})],['payout','Payouts',sans({nbPay:0,pay:0})],['etoile','Meilleure série verte',sans({serie:0})],['cible','Missions',sans({xpM:0})]].filter(function(p){return p[2]>0});
    var mx=Math.max.apply(null,P.map(function(p){return p[2]}).concat([1]));
    corps+='<div class="emp-db-c"><div class="emp-lab">D’où vient ton XP<em>'+empNb(x0)+' XP au total</em></div>'
      +(P.length?P.sort(function(a,b){return b[2]-a[2]}).map(function(p){return '<div class="emp-xpl"><span>'+empIco(p[0])+p[1]+'</span><i class="emp-xpl-b"><i style="--w:'+(p[2]/mx*100).toFixed(1)+'%"></i></i><b>'+empNb(p[2])+'</b></div>'}).join('')
        :'<p class="emp-db-tout">Chaque séance, chaque challenge validé, chaque payout et chaque mission te fait monter de niveau.</p>')
      +'<p class="emp-db-n">Niveau '+(D.niv.n+1)+' dans '+empNb(D.niv.reste)+' XP.</p></div>';
  }
  corps+='</div>';
  return empPlaque('emp-deb','Héros','personnage','À débloquer','Tes personnages et ton niveau suivent ton vrai parcours',corps);
}
function empMissionsHTML(D){
  if(!D.mis||!D.mis.length)return '';
  var J=D.mis.filter(function(q){return q.d.p==='jour'}), W=D.mis.filter(function(q){return q.d.p==='semaine'});
  var compte=J.filter(function(q){return q.compte}), faites=compte.filter(function(q){return q.fait||q.e.ok}).length;
  var ligne=function(q){
    var e=q.e||{}, pr=e.prog, fait=q.fait||e.ok, etat;
    if(q.fait)etat='<span class="emp-mi-e ok">'+empIco('ok')+'Faite</span>';
    else if(e.ok)etat='<span class="emp-mi-e ok" data-tip="L’XP et l’or se reçoivent en entrant dans l’empire">'+empIco('ok')+'Remplie</span>';
    else if(e.sans)etat='<span class="emp-mi-e">Pas de séance</span>';
    else if(e.rate)etat='<span class="emp-mi-e rate">Pas cette fois</span>';
    else etat=pr?'<span class="emp-mi-e">'+pr[0]+' / '+pr[1]+'</span>':'';
    var aller=!fait&&!e.sans&&!e.rate&&q.d.aller?'<button type="button" class="emp-b2 emp-mi-go" data-aller="'+empE(q.d.aller)+'">Y aller'+empIco('fleche')+'</button>':'';
    return '<div class="emp-mi'+(fait?' fait':'')+(e.sans?' sans':'')+'"><span class="emp-mi-i">'+empIco(EMP_ICO[q.d.ico]?q.d.ico:'cible')+'</span>'
      +'<div class="emp-mi-t"><b>'+empE(q.d.nom)+(q.d.bonus?' <i>bonus</i>':'')+'</b><em>'+empE(q.d.quoi)+'</em>'
      +(pr&&!fait?'<i class="emp-db-b"><i style="--w:'+Math.min(100,pr[0]/pr[1]*100).toFixed(1)+'%"></i></i>':'')+'<span class="emp-mi-g">+'+q.d.xp+' XP · +'+q.d.or+' or</span></div>'
      +'<div class="emp-mi-d">'+etat+aller+'</div></div>';
  };
  var droite='<div class="emp-mi-score">'+empAnneau(compte.length?faites/compte.length*100:0,faites&&faites===compte.length?'g':'')+'<span><b>'+faites+' / '+compte.length+'</b><em>aujourd’hui</em></span></div>';
  var corps='<div class="emp-mis"><div><div class="emp-lab">Aujourd’hui<em>tes habitudes de trader</em></div>'+J.map(ligne).join('')+'</div>'
    +'<div><div class="emp-lab">Cette semaine<em>du lundi au dimanche</em></div>'+W.map(ligne).join('')+'</div></div>'
    +'<p class="emp-pl-note">Les missions récompensent tes habitudes, jamais le risque : rien ne te demande de trader plus.'+(D.misMonde?' '+empPl(D.misMonde,'autre mission t’attend','autres missions t’attendent')+' dans l’empire aujourd’hui.':'')+'</p>';
  return empPlaque('emp-mis','Missions','cible','Les missions du jour','De l’XP et de l’or pour ton empire',corps,droite);
}
function empChroniqueHTML(D){
  var M=D.M;if(!M||!M.evts||!M.evts.length)return '';
  var LIB={'c-actif':['chantier','Chantier ouvert',''],'f-actif':['edifice','Financé ouvert','g'],'c-valide':['drapeau','Challenge validé','g'],
    'c-crame':['ruine','Compte tombé','r'],'f-crame':['ruine','Financé tombé','r'],'f-payout':['payout','Payout','g']};
  var E=M.evts.slice().reverse(), vus=E.slice(0,EMP.chron?60:8);
  var nomDeC=function(ev){if(ev.c){try{return typeof nomDe==='function'?nomDe(ev.c.cle)||ev.c.nom:ev.c.nom}catch(_){return ev.c.nom}}
    return ev.terr!=null&&M.terrs[ev.terr]?(ev.terr?M.terrs[ev.terr].nom:'Sans prop firm'):'Le Trésor'};
  // La frise : les douze derniers mois, ce qui s'est bâti (vert) et ce qui est tombé (rouge).
  var mois=[], auj=new Date(D.auj+'T12:00:00');
  for(var i=11;i>=0;i--){var d=new Date(auj.getFullYear(),auj.getMonth()-i,1);mois.push({k:d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2),l:d.toLocaleDateString('fr-FR',{month:'short'}).replace('.',''),g:0,r:0})}
  M.evts.forEach(function(ev){var m=mois.find(function(x){return x.k===String(ev.date).slice(0,7)});if(!m)return;var t=(LIB[ev.k]||[])[2];if(t==='g')m.g++;else if(t==='r')m.r++});
  var mx=Math.max.apply(null,mois.map(function(m){return Math.max(m.g,m.r)}).concat([1]));
  var frise='<div class="emp-fr" data-carre aria-hidden="true">'+mois.map(function(m,i){return '<div class="emp-fr-m" style="--n:'+i+'" data-tip="'+empE(m.l+' : '+m.g+' victoire'+(m.g>1?'s':'')+' · '+m.r+' chute'+(m.r>1?'s':''))+'">'
    +'<span class="g"><i style="--h:'+(m.g/mx*100).toFixed(1)+'%"></i></span><span class="r"><i style="--h:'+(m.r/mx*100).toFixed(1)+'%"></i></span><em>'+m.l+'</em></div>'}).join('')+'</div>';
  var tg=mois.reduce(function(s2,m){return s2+m.g},0), tr=mois.reduce(function(s2,m){return s2+m.r},0);
  frise='<div class="emp-fr-w">'+frise+'<div class="emp-fr-leg"><span class="g"><i></i>'+empPl(tg,'victoire')+'<em>validés, financés ouverts, payouts</em></span>'
    +'<span class="r"><i></i>'+empPl(tr,'chute')+'<em>comptes tombés</em></span><span class="emp-fr-sur">sur les 12 derniers mois</span></div></div>';
  var liste='<ol class="emp-ch">'+vus.map(function(ev,i){
    var L=LIB[ev.k]||['etoile','Événement',''], cpt=ev.c&&ev.c.cle;
    var t='<span class="emp-ch-i '+L[2]+'">'+empIco(L[0])+'</span><span class="emp-ch-t"><b>'+L[1]+(ev.k==='f-payout'&&ev.montant?' <span class="hausse">'+empM(ev.montant)+'</span>':'')+'</b><em>'+empE(nomDeC(ev))+'</em></span><time>'+empDate(ev.date,true)+'</time>';
    return '<li style="--n:'+Math.min(i,12)+'">'+(cpt?'<button type="button" class="emp-ch-l" data-cpt="'+empE(cpt)+'">'+t+'</button>':'<div class="emp-ch-l">'+t+'</div>')+'</li>'}).join('')+'</ol>';
  var b=E.length>8?'<button type="button" class="emp-b2 emp-b-pt" data-emp="chron">'+(EMP.chron?'Replier':'Toute la chronique ('+E.length+')')+'</button>':'';
  return empPlaque('emp-chron','Chronique','plume','La chronique','Ce qui s’est passé dans ton empire, du plus récent au plus ancien',
    '<div class="emp-chg">'+frise+liste+'</div>'+(b?'<div class="emp-pl-pied">'+b+'</div>':''));
}
function empPremiersPasHTML(){
  var E=[['chantier','Ouvre un compte','Un challenge devient un chantier sur la ligne d’horizon : il monte avec ton objectif.'],
    ['drapeau','Valide-le','Le chantier devient un édifice et ton drapeau flotte sur la terre de sa prop firm.'],
    ['payout','Encaisse un payout','Chaque payout rentre au Trésor et fait monter ton niveau.'],
    ['bouclier','Tiens tes règles','L’équation, la Discipline et le bilan du soir remplissent tes missions.']];
  return empPlaque('emp-pas','','etoile','Comment l’empire grandit','Quatre gestes, et la cité se bâtit toute seule',
    '<div class="emp-pas">'+E.map(function(e,i){return '<div class="emp-pa" style="--n:'+i+'"><span class="emp-pa-n">0'+(i+1)+'</span><span class="emp-pl-i">'+empIco(e[0])+'</span><b>'+e[1]+'</b><em>'+e[2]+'</em></div>'}).join('')+'</div>');
}

/* ══ 4. Le rendu ══ */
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
  var D=empDonnees();
  h.innerHTML='<header class="emp-tete"><span>Ma progression</span><h1>Empire</h1><p>Ton parcours de trader, bâti pierre par pierre : chaque compte, chaque payout, chaque règle tenue.</p></header>'
    +empSalleHTML(D)
    +(D.vide?empPremiersPasHTML()+empDeblocHTML(D):empCiteHTML(D)+empMissionsHTML(D)+empTerresHTML(D)+empDeblocHTML(D)+empChroniqueHTML(D));
  empLier(h);
  var entree=!!window.empEntree;window.empEntree=false;
  if(entree&&!empCalme())empAnimer(h);
  else{clearTimeout(h._empT);h.classList.remove('emp-entree')}
  EMP.der=Date.now();
}
function empLier(h){
  var s=document.getElementById('emp-salle');
  if(s)s.onpointermove=function(e){var r=s.getBoundingClientRect();s.style.setProperty('--mx',((e.clientX-r.left)/r.width).toFixed(3));s.style.setProperty('--my',((e.clientY-r.top)/r.height).toFixed(3))};
  h.onclick=function(e){
    var b=e.target.closest('[data-cpt],[data-emp],[data-aller]');if(!b||!h.contains(b))return;
    if(b.dataset.cpt!=null)return empOuvrir(b.dataset.cpt);
    if(b.dataset.aller)return empAller(b.dataset.aller);
    if(b.dataset.emp==='chron'){EMP.chron=!EMP.chron;empRendre();var c=document.getElementById('emp-chron');if(c&&!EMP.chron)c.scrollIntoView({block:'nearest'})}
    else if(b.dataset.emp==='terres'){EMP.terres=!EMP.terres;empRendre()}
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
/* L'arrivée : mot qui se resserre, sol qui se pose, édifices qui montent, barres qui poussent, chiffres qui comptent. */
function empAnimer(h){
  h.classList.remove('emp-entree');void h.offsetWidth;h.classList.add('emp-entree');
  clearTimeout(h._empT);h._empT=setTimeout(function(){h.classList.remove('emp-entree')},3200);
  var H=window.innerHeight;
  h.querySelectorAll('[data-v]').forEach(function(el,i){var r=el.getBoundingClientRect();if(r.top<H+60)empCompter(el,Math.min(i,10)*50+150)});
}
function empCompter(el,delai){
  var v=+el.dataset.v||0;if(Math.abs(v)<2)return;
  var f=el.dataset.f, fin=el.textContent, t0=0, Du=1100;
  var fmt=function(x){return f==='m'?empM(x):f==='s'?empS(x):empNb(x)};
  el.textContent=fmt(0);
  setTimeout(function(){requestAnimationFrame(function pas(t){
    if(!el.isConnected)return;
    if(!t0)t0=t;var k=Math.min(1,(t-t0)/Du), e=1-Math.pow(1-k,4);
    el.textContent=k<1?fmt(v*e):fin;
    if(k<1)requestAnimationFrame(pas);
  })},delai||0);
}

/* ══ 5. Le branchement : renderEmpire est remplacé dans le nouveau design ; l'ancien thème garde la carte. ══ */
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
})();
