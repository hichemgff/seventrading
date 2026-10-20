/* ═══ MINOTOR — LA FICHE D'UN COMPTE, en salle de contrôle (outils/comptes/fiche.js) ═══
   Le haut de la fiche devient un pupitre (choix de l'utilisateur : la fiche refaite avec les cartes,
   style instrument de bord + salle de contrôle), passé au style d'Apple (13 octobre 2026) : le nom, l'état (ou le
   mode boss), l'action utile et le menu ⋯ ; la médaille des cartes en grand (200 px, sans le taureau : le cadran à
   graduations « n'a plus de sens »), le solde qui compte, les trois instruments de la carte ; « le parcours »
   (départ → mode boss → objectif, ou buffer → payout n°N) en piste d'Apple avec « Tu es ici » ; puis la bande des
   chiffres de séance (#modal-kpi, mêmes libellés qu'avant). Les sections qui suivent (progression, paramètres, reste
   à faire, drawdown ou retraits, règles, carnet, séances) gardent leur code et prennent la matière de la maison
   (detail.js). */
var CPT_FIC={vue:''};
function cptSerieVerte(E){
  var m=0,c=0;E.jours.forEach(function(d){var v=parseFloat(d.pl)||0;if(v>0){c++;if(c>m)m=c}else c=0});
  var cours=0;for(var i=E.jours.length-1;i>=0;i--){if((parseFloat(E.jours[i].pl)||0)>0)cours++;else break}
  return {max:m,cours:cours};
}
/* Le parcours : les étapes du compte sur la piste d'Apple (apProg : capsule opaque, la part faite pleine — en vert,
   en gris pour un compte cramé), des repères gris aux étapes intermédiaires, « Tu es ici » en pastille au-dessus ;
   une étape atteinte a son ✓ (plus de pastille verte à liseré ni de curseur qui pulse). */
function cptParcoursHTML(E){
  var C=E.cyc, N=[], f=E.pct, moiV=null;
  // Un payout chaque jour dès le premier (le live PRO+ de Take Profit Trader) : pas de palier à atteindre — la piste est le
  // drawdown, du seuil de liquidation à la base pleine ; chaque payout le grignote.
  if(C&&C.jour1&&E.dd){
    var D=E.dd;
    f=D.room/D.base*100;moiV=cptM(D.room);
    N=[{at:0,l:'Seuil',v:cptM(D.seuil)},{at:100,l:'Drawdown plein',v:cptM(D.base)}];
  }else if(C){
    if(C.B>0){
      var T=C.need, b=T>0?C.B/T*100:0;
      f=T>0?Math.max(0,Math.min(100,C.gain/T*100)):0;
      N=[{at:0,l:E.nPay?'Après le payout n°'+(C.n-1):'Départ',v:cptM(E.size)},{at:b,l:'Buffer',v:'+'+cptM(C.B),ok:C.gain>=C.B},
        {at:100,l:'Payout n°'+C.n,v:'+'+cptM(T),ok:C.gain>=T}];
    }else{
      f=C.pct;
      N=[{at:0,l:E.nPay?'Après le payout n°'+(C.n-1):'Départ',v:cptM(E.size)},{at:100,l:'Payout n°'+C.n,v:'+'+cptM(C.need),ok:C.etape==='dispo'}];
    }
  }else{
    if(E.st==='passed')f=100;
    N=[{at:0,l:'Départ',v:cptM(E.size)},{at:50,l:'Mode boss',v:E.cible>0?cptM(E.size+E.cible/2):'—',ok:E.pct>=50||E.st==='passed'},
      {at:100,l:'Objectif',v:E.cible>0?cptM(E.cibleBal):'à fixer',ok:E.fait||E.st==='passed'}];
  }
  f=Math.max(0,Math.min(100,f||0));
  var moi=E.st==='blown'?'Tombé ici':E.st==='passed'?'Validé':moiV!=null?'Il te reste':(f>=100?'Arrivé':'Tu es ici');
  // près d'un bout, la pastille s'aligne sur lui (elle ne sort jamais du pupitre)
  var al=f<14?' g':f>86?' d':'';
  return '<div class="cpt-pc cpt-'+E.st+'" style="--f:'+f.toFixed(1)+'">'
    +'<span class="cpt-pc-moi ap-badge'+al+'" style="--at:'+f.toFixed(1)+'"><em>'+moi+'</em><b>'+(moiV!=null?moiV:Math.round(f)+' %')+'</b></span>'
    +apProg(f/100,{t:E.st==='blown'?'neu':moiV!=null?(f<25?'neg':f<50?'ora':'neu'):'pos',h:6,cls:'cpt-pc-p',lib:moiV!=null?'Drawdown restant : '+moiV+', '+Math.round(f)+' % de la base':Math.round(f)+' % du parcours'})
    +N.map(function(n,i){return (i&&i<N.length-1?'<i class="cpt-pc-t" style="--at:'+n.at.toFixed(1)+'" aria-hidden="true"></i>':'')
      +'<span class="cpt-pc-n'+(n.ok?' ok':'')+(i===0?' g':i===N.length-1?' d':'')+'" style="--at:'+n.at.toFixed(1)+'"><em>'+(n.ok&&i?'✓ ':'')+cptE(n.l)+'</em><b>'+n.v+'</b></span>'}).join('')
    +'</div>';
}
/* Aucune étiquette du parcours n'en chevauche une autre (bug du 20 octobre 2026 : sur un Apex 100K PA en mode boss, « Buffer »,
   à 86 % de la piste, s'écrivait sur « Payout n°3 »). Mesuré dans la page — la largeur de la piste et de chaque étiquette — :
   les deux bouts restent sous la piste, à leur place ; une étape du milieu reste sous son repère si elle y tient (au besoin un
   peu décalée, son repère toujours sous elle), sinon passe au-dessus de la piste, à son repère, sans toucher « Tu es ici » ;
   sinon elle se range sous la piste juste avant sa voisine, le texte calé du côté de son repère ; en dernier recours, une
   rangée plus bas (un téléphone de 320 px). La piste et « Tu es ici » ne bougent jamais. Refait quand une largeur change (la
   fenêtre, la colonne, une police qui arrive : cptPcSuivre). */
var CPT_PC={ro:null,suivis:[]}, CPT_PC_ECART=12, CPT_PC_MOI=10, CPT_PC_BORD=8;
// Une largeur au sous-pixel près (offsetWidth arrondit : une étiquette posée au bout dépassait d'un demi-pixel), sans les
// transformations des ancêtres (une vue qui arrive en grandissant).
function cptPcLarg(e){
  var s=getComputedStyle(e), v=parseFloat(s.width)||0;
  if(s.boxSizing!=='border-box')['paddingLeft','paddingRight','borderLeftWidth','borderRightWidth'].forEach(function(k){v+=parseFloat(s[k])||0});
  return v;
}
function cptPcPlacer(pc){
  if(!pc||!pc.isConnected||!pc.offsetWidth)return;
  var W=cptPcLarg(pc), ns=[].slice.call(pc.querySelectorAll(':scope>.cpt-pc-n')), n=ns.length;
  if(!W||n<2)return;
  // l'état d'avant effacé : le calcul ne dépend jamais de lui
  pc.classList.remove('r2');pc.style.removeProperty('--rg');
  ns.forEach(function(e){e.classList.remove('pl','haut','r2','vg','vd');e.style.removeProperty('--x');e.style.removeProperty('--rg')});
  var w=ns.map(cptPcLarg);
  if(w.indexOf(0)>=0)return;
  var G=CPT_PC_ECART, at=function(e){return Math.max(0,Math.min(100,parseFloat(e.style.getPropertyValue('--at'))||0))/100*W};
  // chaque place prise : [gauche, droite, écart à garder, rang de l'étape]
  var libre=function(L,R,occ){return occ.every(function(o){return R+o[2]<=o[0]||L>=o[1]+o[2]})};
  // le texte calé du côté de son repère quand il n'est pas sous son milieu (comme les deux bouts)
  var cote=function(x,L,wi){return x<L+wi/3?'vg':x>L+wi*2/3?'vd':''};
  var poser=function(e,L,cls){e.classList.add('pl');cls.split(' ').forEach(function(c){if(c)e.classList.add(c)});e.style.setProperty('--x',L.toFixed(2)+'px')};
  // les rangées de plus sous la piste (le dernier recours) : la place libre la plus proche de la voulue, sinon la rangée d'après
  var sec=[], rangee=function(e,i,Lp,wi){
    for(var r=0;;r++){
      var occ=sec[r]||(sec[r]=[]), best=null;
      [Lp].concat(occ.map(function(o){return o[0]-o[2]-wi}),occ.map(function(o){return o[1]+o[2]})).forEach(function(L){
        L=Math.max(0,Math.min(W-wi,L));if(libre(L,L+wi,occ)&&(best==null||Math.abs(L-Lp)<Math.abs(best-Lp)))best=L});
      if(best!=null){occ.push([best,best+wi,G,i]);e.classList.add('r2');e.style.setProperty('--rg',r+1);return best}
    }
  };
  // les deux bouts sous la piste, à leur place ; une piste trop courte pour eux deux envoie la fin une rangée plus bas
  var bas=[[0,w[0],G,0]], haut=[];
  if(W-w[n-1]>=w[0]+G)bas.push([W-w[n-1],W,G,n-1]);
  else rangee(ns[n-1],n-1,W-w[n-1],w[n-1]);
  // « Tu es ici » à sa place d'arrivée (fiche.css), sans attendre son glissé
  var moi=pc.querySelector(':scope>.cpt-pc-moi');
  if(moi&&moi.offsetWidth){var xm=Math.max(0,Math.min(W,at(moi))), wm=cptPcLarg(moi),
    Lm=moi.classList.contains('g')?xm-14:moi.classList.contains('d')?xm+14-wm:xm-wm/2;haut.push([Lm,Lm+wm,CPT_PC_MOI,-1])}
  for(var i=1;i<n-1;i++){
    var e=ns[i], x=at(e), wi=w[i], L0=Math.max(0,Math.min(W-wi,x-wi/2)), lo=0, hi=W, Lb=null, fait=false;
    // sous la piste, entre ses voisines (et toujours dans l'ordre des étapes)
    bas.forEach(function(o){if(o[3]<i)lo=Math.max(lo,o[1]+o[2]);else hi=Math.min(hi,o[0]-o[2])});
    if(hi-lo>=wi)Lb=Math.max(lo,Math.min(hi-wi,L0));
    if(Lb!=null&&x>=Lb-.5&&x<=Lb+wi+.5){poser(e,Lb,cote(x,Lb,wi));bas.push([Lb,Lb+wi,G,i]);continue}
    // au-dessus de la piste, à son repère (centrée, ou le repère près d'un de ses bords)
    [[L0,''],[x-CPT_PC_BORD,'vg'],[x+CPT_PC_BORD-wi,'vd']].some(function(c){
      var L=Math.max(0,Math.min(W-wi,c[0]));
      if(x<L-.5||x>L+wi+.5||!libre(L,L+wi,haut))return false;
      poser(e,L,'haut '+(c[1]||cote(x,L,wi)));haut.push([L,L+wi,G,i]);return fait=true});
    if(fait)continue;
    // sous la piste, juste avant (ou après) sa voisine, le texte calé du côté de son repère
    if(Lb!=null){poser(e,Lb,x>Lb+wi?'vd':'vg');bas.push([Lb,Lb+wi,G,i]);continue}
    // en dernier recours, une rangée de plus, au plus près de son repère
    var L2=rangee(e,i,L0,wi);poser(e,L2,cote(x,L2,wi));
  }
  if(sec.length){pc.classList.add('r2');pc.style.setProperty('--rg',sec.length)}
}
/* Après chaque dessin du pupitre (la fiche, ses cours en mode Swing) : les parcours posés, et suivis — la piste, ses étiquettes
   et « Tu es ici » — tant qu'ils sont dans la page. */
function cptPcSuivre(racine){
  var L=[].slice.call((racine||document).querySelectorAll('.cpt-pc'));
  if(CPT_PC.ro)CPT_PC.suivis=CPT_PC.suivis.filter(function(e){if(e.isConnected)return true;CPT_PC.ro.unobserve(e);return false});
  L.forEach(function(pc){
    cptPcPlacer(pc);
    if(!('ResizeObserver' in window))return;
    if(!CPT_PC.ro)CPT_PC.ro=new ResizeObserver(function(es){
      var vus=[];es.forEach(function(x){var pc=x.target.closest('.cpt-pc');if(pc&&vus.indexOf(pc)<0)vus.push(pc)});vus.forEach(cptPcPlacer)});
    [pc].concat([].slice.call(pc.querySelectorAll(':scope>.cpt-pc-n,:scope>.cpt-pc-moi'))).forEach(function(e){
      if(CPT_PC.suivis.indexOf(e)<0){CPT_PC.ro.observe(e);CPT_PC.suivis.push(e)}});
  });
}
/* La règle du challenge (demande de l'utilisateur : « la consistance… sur les challenges aussi ; sur certaines prop firms
   on a des jours minimum à trader ») : l'objectif, les jours de trading et la constance de la firme, en pastilles d'Apple
   (✓ quand c'est tenu). Seulement quand la firme demande plus que l'objectif. */
function cptRegleChHTML(E){
  if(E.cyc)return cptRegleFiHTML(E);
  var CH=E.ch;if(!CH||E.st!=='active'||!CH.R||!(CH.R.jMin>1||CH.R.c>0))return '';
  var R=CH.R, chip=function(ok,txt,tip){return '<span class="ap-badge cpt-rg-c'+(ok?' ok':'')+'"'+(tip?' data-tip="'+cptE(tip)+'"':'')+'>'+(ok?'✓ ':'')+cptE(txt)+'</span>'};
  var l=CH.conds.map(function(c){
    if(c.k==='objectif')return chip(c.ok,'Objectif '+cptM(c.req));
    if(c.k==='jours')return cptJoursChipHTML(c);
    if(c.k==='constance')return chip(c.ok,'Constance '+Math.round(c.c*100)+' %'+(c.ok?'':' · encore '+cptM(c.besoin)),
      'Ta meilleure journée ('+cptM(c.best)+') ne doit pas dépasser '+Math.round(c.c*100)+' % du profit'+(CH.eff>CH.T?' : l’objectif passe à '+cptM(CH.eff):''));
    return '';
  });
  return '<div class="cpt-fh-rg"><span class="cpt-fh-lab">La règle de '+cptE(E.firme||'la firme')+(R.formule?' · '+cptE(R.formule):'')+(R.approx?' (la plus clémente de ses formules)':'')+'</span>'
    +'<div class="cpt-rg-l">'+l.join('')+'</div></div>';
}
/* Une condition de jours en pastille : son nom, une case par jour exigé (cptJoursHTML, une bulle par case) et le compte. */
function cptJoursChipHTML(c){
  return '<span class="ap-badge cpt-rg-c cpt-rg-j'+(c.ok?' ok':'')+'"><span>'+(c.ok?'✓ ':'')+cptE(cptJoursLib(c))+'</span>'+cptJoursHTML(c,{detail:true})
    +'<b>'+Math.min(c.fait,c.req)+'/'+c.req+'</b></span>';
}
/* Pour un financé : les jours qu'exige la firme avant le prochain payout (jours de trading, jours gagnants au minimum), en
   cases, sous le parcours — comme la règle d'un challenge. Rien quand la firme ne demande pas de jours. */
function cptRegleFiHTML(E){
  var C=E.cyc;if(!C||E.st!=='active')return '';
  var L=(C.conds||[]).filter(function(c){return (c.k==='jours'||c.k==='gagnants')&&c.req>0});
  if(!L.length)return '';
  var R=C.R||{};
  return '<div class="cpt-fh-rg"><span class="cpt-fh-lab">Pour le payout n°'+C.n+' · la règle de '+cptE(E.firme||'la firme')+(R.formule?' · '+cptE(R.formule):'')+'</span>'
    +'<div class="cpt-rg-l">'+L.map(cptJoursChipHTML).join('')+'</div></div>';
}
function cptFaitHTML(lab,val,sub,cls){
  return '<span class="cpt-ff'+(cls?' '+cls:'')+'"><em>'+lab+'</em><b>'+val+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</span>';
}
/* L'action principale d'un compte en cours : saisir la séance du jour (la feuille de seance.js). Demande d'un client :
   il cherchait où rentrer ses trades et devait descendre tout en bas de la fiche. */
// L'action principale de la fiche, quel que soit l'état du compte (remarque de l'utilisateur, 15 octobre 2026 : un challenge
// validé ou un compte cramé n'avait plus le bouton ; on y saisit encore la séance qui l'a validé ou cramé).
function cptSaisirHTML(E,cls){
  if(typeof sjOuvrir!=='function')return '';
  return '<button type="button" class="sj-cta'+cls+'" aria-haspopup="dialog" onclick="event.stopPropagation();sjOuvrir()">'+cptIco('plus')+'<span>Saisir ma séance</span></button>';
}
function cptFicheHeroHTML(E){
  var n=cptJs(E.n), a=E.a, C=E.cyc;
  var phase=E.demo?'Démo':E.ph==='funded'?(E.live?'Live':'Financé'):'Challenge';
  var plS=cptPctSolde(E), pv=cptPlCadran(E);
  var sv=cptSerieVerte(E), der=E.der, dv=der?parseFloat(der.pl)||0:0;
  // Les trois faits : le chiffre en vert ou en rouge seulement quand c'est un gain ou une perte (la dernière séance,
  // le retirable) ; une série, un nombre de payouts restent en blanc.
  var f=[];
  f.push(cptFaitHTML('Dernière séance',der?cptS(dv):'—',der&&der.date?cptDate(der.date,true):(der?'':'aucune encore'),der?(dv>0?'v':dv<0?'r':''):''));
  if(E.st==='active')f.push(cptFaitHTML('Série verte',sv.cours?sv.cours+' en cours':String(sv.max),sv.cours?'record '+sv.max:(sv.max?'record':'aucune encore')));
  else f.push(cptFaitHTML('Meilleure série',String(sv.max),sv.max>1?'vertes d’affilée':sv.max?'une séance verte':'aucune'));   // court : la colonne est étroite
  if(C)f.push(cptFaitHTML(E.nPay?'Payouts':'Retirable',E.nPay?'×'+E.nPay:cptM(C.libre),E.nPay?cptM(E.poP)+' retirés':cptRetSous(E),!E.nPay&&C.libre>0?'v':''));
  else if(E.dd)f.push(cptFaitHTML('Drawdown restant',cptM(E.dd.room),'sur '+cptM(E.dd.base)+' · '+(typeof ddTypeNom==='function'?ddTypeNom(E.dd.type):E.dd.type),E.dd.room/E.dd.base<.25?'r':''));
  else f.push(cptFaitHTML('Gagnantes',E.nSe?Math.round(E.nG/E.nSe*100)+' %':'—',E.nSe?E.nG+' sur '+E.nSe:'aucune encore'));
  // Le mot de la taille en géant : le seul de la page (permis dans le pupitre du haut), immobile ; plus de sol, de
  // halo ni de faisceau, plus de liseré.
  return '<span class="cpt-fh-dec" aria-hidden="true"><i class="mot">'+cptE(E.size?cptK(E.size).replace('$',''):phase)+'</i></span>'
    +'<div class="cpt-fh-tete">'
      +'<div class="cpt-fh-id">'+cptLogo(E.firme,'xl',E.demo)+'<span><b>'+cptE(E.nom)+'</b><em>'+cptE(E.firme||(E.demo?'Compte libre':'Prop firm à renseigner'))+(E.size?' · '+cptK(E.size):'')+' · '+phase+'</em></span></div>'
      +'<div class="cpt-fh-bd">'+cptBandeHTML(E)+'</div>'
      +'<div class="cpt-fh-act">'+cptSaisirHTML(E,'')+cptActionHTML(E,true)
        +'<button type="button" class="cpt-mb" aria-label="Actions du compte" aria-haspopup="menu" aria-expanded="false" onclick="event.stopPropagation();cptMenu(this,\''+n+'\',\'fiche\')">'+CPT_POINTS+'</button></div>'
    +'</div>'
    // Au téléphone, l'action principale passe sous l'en-tête, sur toute la largeur (seance.css).
    +cptSaisirHTML(E,' sj-cta-m')
    +'<div class="cpt-fh-corps">'
      +'<div class="cpt-fh-g">'+cptMedailleHTML(E,E.n,'xl')+'</div>'
      +'<div class="cpt-fh-c">'
        +'<span class="cpt-fh-lab">Solde du compte</span>'
        +'<b class="cpt-fh-solde" data-v="'+Math.round(E.solde)+'">'+cptM(E.solde)+'</b>'
        // le grand chiffre de la carte (P&L du challenge, gain encore dans le compte d'un financé), sous le solde
        +'<span class="cpt-fh-pl"><b class="cpt-pl '+(pv>0?'hausse':pv<0?'baisse':'')+'" data-v="'+Math.round(pv)+'" data-tip="'+(C?'Gain encore dans le compte':'P&amp;L du challenge')+'">'+cptS(pv)+'</b><i>'+(plS>0?'+':plS<0?'−':'')+Math.abs(plS).toFixed(2).replace('.',',')+' %</i>'
          +'<i>départ '+cptM(E.size)+'</i>'+(E.poP>0?'<i>'+cptM(E.poP)+' retirés</i>':'')+(E.deb>0?'<i>'+cptM(E.deb)+' payés avec le solde</i>':'')+(E.po>0?'<i>P&amp;L des séances '+cptS(E.total)+'</i>':'')+'</span>'
        +'<div class="cpt-fh-ks" data-carre>'+cptKsCellules(E).join('')+'</div>'
      +'</div>'
      +'<div class="cpt-fh-d">'
        +'<span class="cpt-fh-lab">'+(C&&C.jour1&&E.dd?'Ton drawdown · chaque payout le grignote':'Le parcours')+'</span>'
        +cptParcoursHTML(E)
        // (l'épuration : la rangée des faits — dernière séance, série, retirable — redisait les séances et les instruments)
        +cptRegleChHTML(E)
      +'</div>'
    +'</div>';
}
/* La bande des chiffres de séance : les mêmes libellés qu'avant (Séances, Moyenne par séance…). */
function cptFicheKpiHTML(E){
  var pls=E.jours.map(function(d){return parseFloat(d.pl)||0});
  var best=pls.length?Math.max.apply(null,pls):0, pire=pls.length?Math.min.apply(null,pls):0;
  var moy=pls.length?pls.reduce(function(a,b){return a+b},0)/pls.length:0;
  var neg=pls.filter(function(v){return v<0}).length, C=E.cyc;
  var k=function(lab,val,sub,cls){return '<div class="kpi'+(cls?' '+cls:'')+'"><div class="kpi-lbl">'+lab+'</div><div class="kpi-val">'+val+'</div><div class="kpi-sub">'+sub+'</div></div>'};
  // (un ✓ dit qu'une étape est atteinte : en blanc, le vert reste aux gains)
  var dern;
  if(C)dern=C.etape==='dispo'?k('Payout n°'+C.n,'✓ Disponible','retirable '+cptM(C.libre))
    :k(C.etape==='buffer'?'Avant le buffer':'Avant le payout n°'+C.n,cptM(E.reste),'cible '+cptM(E.cibleBal));
  else if(E.st==='blown')dern=k('Objectif',E.cible>0?cptM(E.cible):'—',E.cible>0?'non atteint · '+Math.round(E.pct)+' % faits':'—');
  else dern=E.fait||E.st==='passed'?k('Objectif','✓ Atteint','objectif '+cptM(E.cible))
    :k('Reste à faire',E.cible>0?cptM(E.reste):'—',E.cible>0?'sur un objectif de '+cptM(E.cible):'objectif à fixer plus bas');
  return k('Séances',String(E.nSe),E.nG+' positive'+(E.nG>1?'s':'')+' · '+neg+' négative'+(neg>1?'s':''))
    +k('Moyenne par séance',pls.length?cptS(moy):'—',pls.length?'sur '+pls.length+' séance'+(pls.length>1?'s':''):'aucune séance saisie',moy>0?'v':moy<0?'r':'')
    +k('Meilleure séance',pls.length?cptS(best):'—',pls.length?'le plus gros gain':'—',best>0?'v':'')
    +k('Pire séance',pls.length?cptS(pire):'—',pls.length?(pire<0?'la plus grosse perte':'aucune perte'):'—',pire<0?'r':'')
    +dern;
}
/* Le rendu, à la place de ficheHero (même contrat : le haut, la bande, puis le graphique). */
function cptFicheRendre(pd,cible){
  var data=getUserData(), nom=currentAccount;
  if(!data||!nom||!data.accounts[nom])return false;
  var E=cptEtat(nom,data,currentPhase);
  var h=document.getElementById('modal-hero'), k=document.getElementById('modal-kpi');
  if(!h||!k)return false;
  // Le mode Swing (outils/swing/sw-fiche.js) : le pupitre du swing, puis ses plaques (swdApres, plus bas).
  var sw=typeof cptSwing==='function'&&cptSwing()&&typeof swdHeroHTML==='function';
  if(sw)E.X=swcEtat(nom,data);
  h.className='fc-hero cpt-fh '+E.ton+(E.boss?' boss boss-'+E.boss:'')+(E.fait&&E.st==='active'?' fait':'')+' cpt-'+E.st+(sw?' swd-fh':'');
  h.setAttribute('data-casse','non');h.setAttribute('data-carre','');
  h.innerHTML=sw?swdHeroHTML(E):cptFicheHeroHTML(E);
  // Ce que les séances montrent (veille.js) : l'objectif atteint, le drawdown touché — en tête du pupitre, en un clic.
  if(!sw&&typeof cvlBandeauHTML==='function'){var cvl=cvlBandeauHTML(nom);if(cvl)h.insertAdjacentHTML('afterbegin',cvl)}
  // Un payout que la synchro Tradovate a vu sortir du solde (outils/tradovate/payout.js) : « L'enregistrer », en un clic.
  if(!sw&&typeof tvpBandeauHTML==='function'){var tvp=tvpBandeauHTML(nom);if(tvp)h.insertAdjacentHTML('afterbegin',tvp)}
  if(sw)h.dataset.swdSig=h.innerHTML;
  // (après la signature du swing : les places mesurées du parcours ne comptent pas comme un changement du pupitre)
  cptPcSuivre(h);
  k.className='kpi-grid fc-kpi cpt-fk';
  k.setAttribute('data-carre','');
  k.innerHTML=cptFicheKpiHTML(E);
  var cle=nom+'|'+currentPhase, neuf=CPT_FIC.vue!==cle;CPT_FIC.vue=cle;
  if(neuf&&!cptCalme()){
    h.classList.add('cpt-entree');k.classList.add('cpt-entree');
    setTimeout(function(){h.classList.remove('cpt-entree');k.classList.remove('cpt-entree')},2400);
    // openAccountPage redessine la fiche juste après openModal : les chiffres comptent sur la dernière.
    setTimeout(function(){var h2=document.getElementById('modal-hero');if(!h2)return;
      h2.querySelectorAll('.cpt-fh-solde[data-v],.cpt-pl[data-v]').forEach(function(x,i){cptCompter(x,i*120+90)});
      h2.querySelectorAll('.cpt-md-n[data-v]').forEach(function(x){cptCompterN(x,200)})},40);
  }
  try{cptResteViz(E)}catch(e){console.warn('reste',e)}
  try{cptCalRendre(E)}catch(e){console.warn('calendrier',e)}
  // La suite de la fiche (detail.js) : sommaire, courbe du compte, ordre des sections.
  if(typeof cpdRendre==='function'){try{cpdRendre(E)}catch(e){console.warn('fiche',e)}}
  else try{ficheChart(pd,pd.days||[],cible)}catch(e){console.warn('ficheChart',e)}
  if(typeof swdApres==='function'){try{swdApres(E)}catch(e){console.warn('fiche swing',e)}}
  return true;
}
/* Après une action lancée depuis la fiche (menu ⋯, action utile) : la fiche suit l'état du compte,
   ou se ferme si le compte a été supprimé. */
function cptFicheSuivre(){
  var d=getUserData(), n=currentAccount;
  if(!d||!n)return;
  if(!d.accounts[n]){setTimeout(function(){if(currentAccount===n&&!getUserData().accounts[n])closeAccountPage()},0);return}
  var a=d.accounts[n];
  if((a.phase||'challenge')!==currentPhase)return;
  try{updateModalSummary()}catch(_){}
  try{renderAccountLife(a,n)}catch(_){}
}
/* La matière des sections : titres à icône, libellés en français (une fois par ouverture). */
var CPT_FIC_IC={'Progression des séances':'courbe','Paramètres du compte':'reglages','Réglages du compte':'reglages','Séances':'liste'};
CPT_IC.reglages='<path d="M3 4.5h6.2M12.2 4.5H13M3 11.5h1.4M7.4 11.5H13"/><circle cx="10.7" cy="4.5" r="1.5"/><circle cx="5.9" cy="11.5" r="1.5"/>';
function cptFicheHabiller(){
  var b=document.getElementById('modal-hero');b=b&&b.closest('.modal-body');if(!b)return;
  b.querySelectorAll(':scope > .section-title').forEach(function(t){
    if(t.querySelector('.cpt-st-i'))return;
    var txt=(t.firstChild&&t.firstChild.nodeType===3?t.firstChild.textContent:t.textContent).trim();
    var ic=CPT_FIC_IC[txt]||'fiche';
    t.insertAdjacentHTML('afterbegin','<span class="cpt-st-i" aria-hidden="true">'+cptIco(ic)+'</span>');
    t.classList.add('cpt-st');
  });
  var r=b.querySelector('.acc-rules-title');if(r&&r.textContent!=='Règles du compte')r.textContent='Règles du compte';
  var ra=b.querySelector('.acc-rules-add');if(ra&&!ra.querySelector('.cpt-ic'))ra.innerHTML=cptIco('plus')+'<span>Ajouter une règle</span>';
  var m=b.querySelector('#modal-remaining .mr-tag');if(m)m.textContent='Reste à faire';
  var s=b.querySelector('.modal-summary .summary-label');if(s)s.textContent='Total réalisé';
  var bl=b.querySelector('#modal-buffer-config .target-config-label');if(bl)bl.textContent='Buffer et payout (Apex)';
  var bs=b.querySelector('#modal-buffer-sub');if(bs)bs.textContent='Buffer = le filet de sécurité · Payout = buffer + retrait souhaité';
}
/* « Prochain payout » d'un financé : la même course que le cycle (buffer + payout visé, sur le gain
   encore dans le compte), sinon il disait « atteint » quand le cycle disait « Payout dans $539 ». */
function cptJaugeTitre(h){
  return String(h||'').replace('<div class="section-title">Prochain payout</div>',
    '<div class="section-title cpt-st"><span class="cpt-st-i" aria-hidden="true">'+cptIco('coffre')+'</span>Prochain payout</div>');
}
(function(){
  var oH=window.ficheHero, oO=window.openModal;
  if(typeof oH==='function')window.ficheHero=function(pd,total,cible,pct){
    if(!cptV2()){var h=document.getElementById('modal-hero');if(h&&h.classList.contains('cpt-fh'))h.className='fc-hero';var k=document.getElementById('modal-kpi');if(k)k.className='kpi-grid fc-kpi';return oH.apply(this,arguments)}
    try{if(cptFicheRendre(pd,cible))return}catch(e){console.warn('fiche',e)}
    return oH.apply(this,arguments);
  };
  var oJ=window.jaugeHTML;
  if(typeof oJ==='function')window.jaugeHTML=function(nom,ph,cible,total){
    if(!cptV2())return oJ.apply(this,arguments);
    try{
      var a=(getUserData().accounts||{})[nom];
      // (l'épuration : le prochain payout vit dans la plaque « Payouts » de detail.js)
      if(ph==='funded'&&a&&typeof cpdProchainHTML==='function')return '';
      if(ph==='funded'&&a){var C=fundedCycle(a,a.funded||{days:[]},null);
        if(typeof cpdJaugeHTML==='function')return cpdJaugeHTML(nom,ph,C.need,C.gain);
        return cptJaugeTitre(oJ.call(this,nom,ph,C.need,C.gain))}
    }catch(e){console.warn('jauge',e)}
    return cptJaugeTitre(oJ.apply(this,arguments));
  };
  if(typeof oO==='function')window.openModal=function(){
    var r=oO.apply(this,arguments);
    try{if(cptV2())cptFicheHabiller()}catch(e){console.warn('fiche',e)}
    return r;
  };
})();

/* ══ La fiche s'anime (choix de l'utilisateur : « le détail, beaucoup visuel, avec des animations ») ══
   Chaque bloc paraît quand on le voit (IntersectionObserver → .vu), et ce qu'il contient ne s'anime
   qu'à ce moment-là : barres qui poussent, anneaux qui se tracent, chiffres qui comptent, tuiles en
   cascade. Un bloc déjà vu pendant cette ouverture de la fiche ne rejoue pas quand il est redessiné
   (une saisie dans une séance ne fait pas tout clignoter). Rien en mouvement réduit. */
CPT_FIC.vus={};
CPT_IC.couches='<path d="M8 2.6l5.4 2.9L8 8.4 2.6 5.5z"/><path d="M2.6 8.2L8 11.1l5.4-2.9"/><path d="M2.6 10.9L8 13.8l5.4-2.9"/>';
CPT_IC.bouclier='<path d="M8 2.2l4.8 1.8v3.7c0 3-2 5.2-4.8 6.1-2.8-.9-4.8-3.1-4.8-6.1V4z"/><path d="M8 5.6v3.2M8 10.6v.1"/>';
CPT_IC.regle='<rect x="2.6" y="2.6" width="10.8" height="10.8" rx="2.4"/><path d="M5.4 8.1l1.8 1.8 3.5-3.8"/>';
function cptRvCle(e){
  if(e.classList.contains('day-card'))return 'j:'+(e.id||'');
  if(e.id)return '#'+e.id;
  if(e.parentNode&&e.parentNode.id==='acc-dd')return 'dd:'+Array.prototype.indexOf.call(e.parentNode.children,e);
  return e.className.split(' ')[0];
}
var CPT_RV=null;
function cptFicheRv(){
  var b=document.getElementById('modal-hero');b=b&&b.closest('.modal-body');if(!b)return;
  var l=b.querySelectorAll(':scope>#cpd-courbe,:scope>#cpt-fcal,:scope>#cpd-vie,:scope>.cfg-grid,#modal-remaining,#acc-dd>*,.acc-rules-section,#acc-jauge>.jg,#acc-jauge>.cpd,#tv-sec,#modal-days>.day-card,#modal-days>.fc-vide,.modal-summary');
  var calme=cptCalme()||!('IntersectionObserver' in window)||!cptV2();
  if(!CPT_RV&&!calme)CPT_RV=new IntersectionObserver(function(es){es.forEach(function(x){if(!x.isIntersecting)return;CPT_RV.unobserve(x.target);cptVoir(x.target)})},{rootMargin:'0px 0px -6% 0px',threshold:.06});
  var rang=0;
  l.forEach(function(e){
    if(e.classList.contains('cpt-rv'))return;
    e.classList.add('cpt-rv');
    var k=cptRvCle(e);
    if(calme||CPT_FIC.vus[k]){e.classList.add('vu','deja');return}
    // Les séances arrivent en cascade, celles qu'on voit ensemble l'une après l'autre.
    if(e.classList.contains('day-card'))e.style.setProperty('--rv',(rang++%8));
    CPT_RV.observe(e);
  });
}
function cptVoir(e){
  CPT_FIC.vus[cptRvCle(e)]=1;
  e.classList.add('vu');
  // Les plaques de detail.js : une fois l'arrivée jouée, un nouveau dessin (saisie, largeur) ne la rejoue pas.
  if(e.classList.contains('cpd'))setTimeout(function(){e.classList.add('fini')},3400);
  e.querySelectorAll('.mr-val,.dd-v,#modal-total').forEach(function(x,i){cptCompterTexte(x,180+i*90)});
  // L'anneau du prochain payout se trace quand on le voit.
  e.querySelectorAll('.jg-v[data-off]').forEach(function(c){
    var plein=parseFloat(c.style.strokeDasharray)||0;if(!plein)return;
    c.style.transition='none';c.style.strokeDashoffset=String(plein);void c.getBoundingClientRect();c.style.transition='';
    setTimeout(function(){c.style.strokeDashoffset=c.getAttribute('data-off')},120);
  });
}
// Un nombre dans un texte (« $3,000 », « +$876 », « −$1,200 ») monte de zéro jusqu'à lui.
function cptCompterTexte(el,delai){
  var fin=el.textContent, m=fin.match(/\d[\d,]*(\.\d+)?/);
  if(!m)return;
  var brut=m[0], cible=parseFloat(brut.replace(/,/g,''));
  if(!isFinite(cible)||cible<2)return;
  var dec=(brut.split('.')[1]||'').length, sep=brut.indexOf(',')>=0, t0=0, D=1000, ecrit=null;
  var fmt=function(v){var s=v.toFixed(dec);if(sep)s=s.replace(/\B(?=(\d{3})+(?!\d))/g,',');return s};
  el.textContent=fin.replace(brut,fmt(0));ecrit=el.textContent;
  setTimeout(function(){requestAnimationFrame(function pas(t){
    if(!el.isConnected||el.textContent!==ecrit)return;
    if(!t0)t0=t;var k=Math.min(1,(t-t0)/D), q=1-Math.pow(1-k,4);
    el.textContent=k<1?fin.replace(brut,fmt(cible*q)):fin;ecrit=el.textContent;
    if(k<1)requestAnimationFrame(pas);
  })},delai||0);
}
/* Le reste à faire en image : la barre de ce qui est fait, et pour un financé la même course que
   le cycle (sinon le panneau disait « atteint » quand le cycle disait « Payout dans $539 »). */
function cptResteViz(E){
  var h=document.getElementById('modal-remaining');if(!h)return;
  var v=h.querySelector('.cpt-mr-viz');
  if(!v){v=document.createElement('div');v.className='cpt-mr-viz';v.setAttribute('data-carre','');var g=h.querySelector('.modal-remaining-grid');h.insertBefore(v,g?g.nextSibling:null)}
  var C=E.cyc, tot, fait, pct;
  if(C){
    tot=C.need;fait=C.gain;pct=tot>0?Math.max(0,Math.min(100,fait/tot*100)):0;
    var $=function(id){return document.getElementById(id)};
    if($('mr-total'))$('mr-total').textContent=cptM(tot);
    if($('mr-done')){$('mr-done').textContent=cptS(fait);$('mr-done').style.color=fait>=0?'#30d158':'#ff453a'}
    if($('mr-left'))$('mr-left').textContent=fait>=tot?'✓ ATTEINT':cptM(tot-fait);
    h.querySelectorAll('.mr-cell.highlight').forEach(function(c){c.classList.toggle('reached',fait>=tot)});
    var hint=document.getElementById('mr-hint');
    if(hint)hint.textContent='Jusqu’au payout n°'+C.n+(C.B>0?', buffer compris':'')+' · sur le gain encore dans le compte';
  }else{tot=E.cible;fait=E.total;pct=E.pct;var hint2=document.getElementById('mr-hint');if(hint2)hint2.textContent='Recalcul automatique selon tes P&L saisis'}
  var rep=C&&C.B>0&&tot>0?C.B/tot*100:(C?null:50);
  v.innerHTML='<span class="cpt-mr-l"><b>'+Math.round(pct)+' %</b> fait'+(pct>=100?'':' · '+Math.round(100-pct)+' % à faire')+'</span>'
    +'<span class="cpt-mr-t'+(fait<0?' neg':'')+'"><i class="cpt-mr-f" style="--w:'+pct.toFixed(1)+'%"></i>'
      +(rep!=null?'<i class="cpt-mr-rep" style="--at:'+rep.toFixed(1)+'%" data-tip="'+(C?'Buffer':'Mode boss (50 %)')+'"></i>':'')+'</span>';
}
/* Les règles du compte : une icône selon leur nature. */
function cptReglesHabiller(){
  document.querySelectorAll('#acc-rules-grid .acc-rule').forEach(function(r,i){
    if(r.querySelector('.cpt-rl-i'))return;
    var k=r.classList.contains('clip')?'couches':r.classList.contains('danger')?'bouclier':'regle';
    r.insertAdjacentHTML('afterbegin','<span class="cpt-rl-i" aria-hidden="true">'+cptIco(k)+'</span>');
    r.style.setProperty('--k',i);
    var x=r.querySelector('.acc-rule-del[title]');if(x){x.setAttribute('data-tip','Supprimer la règle');x.setAttribute('aria-label','Supprimer la règle');x.removeAttribute('title')}
  });
}
/* Les séances : une barre de chaleur derrière chaque ligne, à la mesure de son P&L. */
function cptSeancesHabiller(){
  var d=getUserData(), a=d&&currentAccount&&d.accounts[currentAccount], pd=a&&a[currentPhase];if(!pd)return;
  var mx=1;(pd.days||[]).forEach(function(j){mx=Math.max(mx,Math.abs(parseFloat(j.pl)||0))});
  (pd.days||[]).forEach(function(j,i){
    var c=document.getElementById('dc-'+i);if(!c)return;
    var s=c.querySelector('.dc-sum');if(!s)return;
    var v=parseFloat(j.pl)||0, m=s.querySelector('.cpt-dc-mag');
    if(!m){m=document.createElement('i');m.className='cpt-dc-mag';m.setAttribute('aria-hidden','true');s.insertBefore(m,s.firstChild)}
    m.className='cpt-dc-mag '+(v>0?'g':v<0?'p':'z');m.style.setProperty('--mag',(Math.abs(v)/mx*100).toFixed(1)+'%');
  });
}
(function(){
  var oR=window.renderDays, oA=window.renderAccountRules, oU=window.updateModalSummary, oP=window.openAccountPage;
  if(typeof oR==='function')window.renderDays=function(){var r=oR.apply(this,arguments);try{if(cptV2()){cptSeancesHabiller();cptFicheRv()}}catch(e){console.warn('séances',e)}return r};
  if(typeof oA==='function')window.renderAccountRules=function(){var r=oA.apply(this,arguments);try{if(cptV2())cptReglesHabiller()}catch(e){}return r};
  if(typeof oU==='function')window.updateModalSummary=function(){var r=oU.apply(this,arguments);try{if(cptV2()){cptFicheRv();cptSeancesHabiller()}}catch(e){console.warn('fiche',e)}return r};
  // Une nouvelle ouverture de fiche rejoue l'arrivée de chaque bloc.
  if(typeof oP==='function')window.openAccountPage=function(){
    CPT_FIC.vus={};
    var b=document.getElementById('modal-hero');b=b&&b.closest('.modal-body');
    if(b)b.querySelectorAll('.cpt-rv').forEach(function(e){e.classList.remove('cpt-rv','vu','deja');if(CPT_RV)CPT_RV.unobserve(e)});
    var r=oP.apply(this,arguments);
    try{if(cptV2())setTimeout(cptFicheRv,30)}catch(e){}
    return r;
  };
})();

/* ── Les séances au calendrier (dessin : cpdCalHTML de detail.js, mois par mois) ── */
function cptAllerSeance(i){
  var c=document.getElementById('dc-'+i);if(!c)return;
  c.classList.remove('cpd-jx');
  if(!c.classList.contains('open')&&typeof jourBascule==='function')jourBascule(i);
  c.scrollIntoView({block:'center',behavior:cptCalme()?'auto':'smooth'});
  c.classList.remove('cpt-eclaire');void c.offsetWidth;c.classList.add('cpt-eclaire');
  setTimeout(function(){c.classList.remove('cpt-eclaire')},1600);
}
function cptCalRendre(E){
  var cc=document.querySelector('#modal-hero')&&document.querySelector('#modal-hero').closest('.modal-body');
  if(!cc)return;
  var h=document.getElementById('cpt-fcal');
  if(!h){h=document.createElement('section');h.id='cpt-fcal';h.className='cpd cpd-cal';h.setAttribute('data-casse','non');h.setAttribute('data-carre','');
    var av=document.getElementById('cpd-courbe')||cc.querySelector(':scope>.chart-card');if(!av)return;av.parentNode.insertBefore(h,av.nextSibling)}
  var html=cpdCalHTML(E,h.clientWidth||cc.clientWidth||1000);
  h.style.display=html?'':'none';
  if(h.dataset.sig!==html){h.innerHTML=html;h.dataset.sig=html}
}

/* ══ La barre du haut de la fiche (choix de l'utilisateur : « ça fait tache, upgrade le design ») ══
   Le logo de la firme, le nom du compte, sa phase en pastille grise (la phase n'est plus une couleur) — « Validé »
   en vert, « Cramé » en rouge à côté —, la firme et la taille ; puis la vie du compte en frise — Créé le → Passé le
   → Cramé le (mêmes champs date et même setAccountDate qu'avant), points et traits gris —, la durée, et
   « Dupliquer » en bouton de verre. Le titre se lit « Nom — Phase » (le fil d'Ariane de la barre haute le reprend :
   des séparateurs pour les lecteurs, invisibles à l'écran). L'ancien thème garde la barre d'origine. */
(function(){
  var orig=window.renderAccountLife;
  if(typeof orig!=='function')return;
  function jours(a,b){return Math.max(0,Math.round((new Date(b)-new Date(a))/86400000))}
  window.renderAccountLife=function(acc,name){
    if(!cptV2())return orig.apply(this,arguments);
    var host=document.getElementById('acc-life'), bar=host&&host.closest('.acc-page-bar');
    if(!host||!bar)return orig.apply(this,arguments);
    bar.classList.add('cpt-bar2');
    var ph=typeof estDemo==='function'&&estDemo(acc)?['Démo','dmo']:currentPhase==='challenge'?['Challenge','ch']:(typeof estLive==='function'&&estLive(acc)?['Live','li']:['Financé','fi']);
    // l'identité : logo, nom (le titre commence toujours par le nom), phase, firme · taille
    var t=document.getElementById('acc-page-title');
    if(t){
      var dm=typeof estDemo==='function'&&estDemo(acc), firme=acc.propFirm&&acc.propFirm!=='—'?String(acc.propFirm):(dm?'Compte libre':'Prop firm à renseigner'), sep=function(s){return '<span class="cpt-bar-sr">'+s+'</span>'};
      t.innerHTML='<span class="cpt-bar-lg">'+cptLogo(acc.propFirm&&acc.propFirm!=='—'?acc.propFirm:'','',dm)+'</span><span class="cpt-bar-id"><b>'+cptE(nomCompte(acc))+'</b>'+sep(' — ')
        +'<small>'+cptBadge(ph[0],'','cpt-bar-ph '+ph[1])
        +(acc.state==='blown'?sep(' · ')+cptBadge('Cramé','neg','cpt-bar-st'):acc.state==='passed'?sep(' · ')+cptBadge('Validé','pos','cpt-bar-st'):'')
        +(String(nomCompte(acc)).toLowerCase().indexOf(String(firme).toLowerCase())===0?'':sep(' · ')+'<span class="cpt-bar-f">'+cptE(firme)+(acc.size?' · $'+Math.round(acc.size/1000)+'K':'')+'</span>')+'</small></span>';
    }
    // la vie du compte en frise
    var E=[['createdAt','Créé le','new'],['passedAt','Passé le','ok'],['blownAt','Cramé le','ko']];
    var html='<div class="cpt-vie" data-carre role="group" aria-label="La vie du compte">'+E.map(function(e,k){
      var v=String(acc[e[0]]||'').slice(0,10), on=!!v;
      return (k?'<i class="cpt-vie-l'+(on?' on '+e[2]:'')+'" aria-hidden="true"></i>':'')
        +'<label class="cpt-vie-e '+e[2]+(on?' on':'')+'"><span class="cpt-vie-p" aria-hidden="true"></span>'
        +'<span class="cpt-vie-t">'+e[1]+'</span>'
        +'<input type="date" class="life-in d-'+e[2]+'" value="'+cptE(v)+'" aria-label="'+e[1]+'" '
        +'onchange="setAccountDate(\''+cptE(name)+'\',\''+e[0]+'\',this.value,this)"/></label>';
    }).join('');
    var fin=acc.passedAt||acc.blownAt, dur=acc.createdAt?jours(acc.createdAt,fin||new Date().toISOString().slice(0,10)):null;
    html+=(dur!=null?'<span class="cpt-vie-d"><span class="cpt-vie-t">'+(fin?'Durée':'En cours depuis')+'</span><span class="cpt-vie-n"><b>'+dur+'</b> jour'+(dur>1?'s':'')+'</span></span>':'')+'</div>';
    // (l'épuration : la frise descend dans « Le compte », plaque #cpd-vie ; la barre ne garde que l'identité et Dupliquer)
    var vie=document.querySelector('#cpd-vie .cpd-vie-c');
    if(vie){vie.innerHTML=html;host.innerHTML='';bar.classList.add('cpt-bar-vie0')}
    else{host.innerHTML=html;bar.classList.remove('cpt-bar-vie0')}
    // Dupliquer : icône, bulle maison
    var dup=bar.querySelector('.acc-dup');
    if(dup&&!dup.dataset.cpt){dup.dataset.cpt='1';dup.removeAttribute('title');dup.setAttribute('data-tip','Créer un ou plusieurs comptes identiques');dup.innerHTML=cptIco('copie')+'<span>Dupliquer</span>'}
    var bk=bar.querySelector('.acc-back:not(.acc-dup)');
    if(bk&&!bk.dataset.cpt){bk.dataset.cpt='1';bk.innerHTML='<svg class="cpt-ic" viewBox="0 0 16 16" aria-hidden="true"><path d="M9.8 3.4L5.2 8l4.6 4.6"/></svg><span>Retour</span>'}
  };
})();
