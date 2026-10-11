/* ════════════════════════════════════════════════════════════════════
   BEFORE 30 — les écrans
   Chaque écran est une chaîne de HTML relue depuis les mouvements ; les
   gestes passent par data-a (clic) et data-ch (saisie), voir app.js.
   ════════════════════════════════════════════════════════════════════ */
'use strict';

function chipPocket(id,court){
  const p=pocket(id);
  return '<span class="chip" style="--c:'+(TEINTES[id]||'#888')+'"><i></i>'+esc(court&&id==='jedusor'?'Minotor':p.l)+'</span>';
}
function tete(sur,titre,sous,actions){
  return '<header class="tete"><div class="tete-t"><p class="sur">'+esc(sur)+'</p><h1>'+titre+'</h1>'
    +(sous?'<p class="tete-s">'+sous+'</p>':'')+'</div>'+(actions?'<div class="tete-a">'+actions+'</div>':'')+'</header>';
}
function sec(icone,titre,sous,droite){
  return '<div class="sec"><span class="sec-i">'+ico(icone)+'</span><div><h2>'+esc(titre)+'</h2>'+(sous?'<p>'+sous+'</p>':'')+'</div>'
    +(droite?'<div class="sec-d">'+droite+'</div>':'')+'</div>';
}
function inst(lab,valHTML,sous,cls){
  return '<div class="in'+(cls?' '+cls:'')+'"><span class="in-l">'+esc(lab)+'</span><span class="in-v">'+valHTML+'</span>'
    +(sous?'<span class="in-s">'+sous+'</span>':'')+'</div>';
}
const BTN_PAYOUT='<button class="btn prim" data-a="payout">'+ico('plus')+'Nouveau payout</button>';
function joursTxt(montant,F){
  const j=enJours(montant,F);
  if(j==null||j<0.1)return '';
  const t=j<1?j.toFixed(1).replace('.',','):Math.round(j);
  return '<em class="mvt-j" data-tip="Repousse l’objectif de '+t+' jour'+(j>=2?'s':'')+'">↻ '+t+' j</em>';
}
function ligneMvt(m,F,o){
  o=o||{};
  const v=Number(m.amount)||0;
  return '<div class="mvt'+(o.suppr?' ed':'')+'">'
    +(o.date===false?'':'<span class="mvt-d">'+esc(jourCourt(m.date))+'</span>')
    +(o.pocket===false?'':chipPocket(m.pocket,true))
    +'<span class="mvt-l">'+esc(m.label||'—')+(m.auto?'<span class="auto" data-tip="Réparti tout seul à la saisie du payout">auto</span>':'')
      +(F&&F.interne&&F.interne[m.id]?'<span class="auto int" data-tip="Virement entre tes pockets : ni une entrée ni une dépense">interne</span>':'')+'</span>'
    +(v<0?joursTxt(v,F):'')
    +'<span class="mvt-v '+(v>0?'hausse':v<0?'baisse':'')+'">'+(v>0?'+':'')+esc(eur(v))+'</span>'
    +(o.suppr?'<button class="btn-ic mini" data-a="mvt-suppr" data-id="'+esc(m.id)+'" aria-label="Supprimer la ligne" data-tip="Supprimer">'+ico('poubelle')+'</button>':'')
    +'</div>';
}

/* ═══ L'ACCUEIL — ce qu'il faut savoir en ouvrant la porte ═══ */
function compteARebours(R){
  const j=R.jours;
  if(j==null)return '';
  if(j<0)return '<div class="cd-u fin"><b>'+(-j)+'</b><span>jours dépassés</span></div>';
  const mois=Math.floor(j/30.44), rest=j-Math.round(mois*30.44), sem=Math.max(0,Math.floor(rest/7));
  return '<div class="cd-u"><b>'+nb(mois,'int')+'</b><span>mois</span></div>'
    +'<div class="cd-u"><b>'+nb(sem,'int')+'</b><span>semaine'+(sem>1?'s':'')+'</span></div>'
    +'<div class="cd-u total"><b>'+nb(j,'int')+'</b><span>jours au total</span></div>';
}
function vueAccueil(R,F){
  const B=R.B, mois=auj().slice(0,7);
  var entM=0, sorM=0, nM=0;
  B.moves.forEach(function(m){
    if(String(m.date||'').slice(0,7)!==mois)return;
    const v=Number(m.amount)||0; nM++;
    if(v>0)entM+=v; else sorM+=-v;
  });
  const netM=entM-sorM;
  const moisRest=R.jours!=null&&R.jours>0?Math.max(1,R.jours/30.44):null;
  const manque=Math.max(0,R.totalCible-R.totalSolde);
  const rythme=(R.totalCible&&moisRest)?manque/moisRest:null;
  const pct=R.totalCible>0?Math.max(0,Math.min(100,R.totalSolde/R.totalCible*100)):0;
  const etat=R.totalSolde>0?'pos':R.totalSolde<0?'neg':'nul';

  const pos=POCKETS.filter(function(p){return R.soldes[p.id]>0});
  const somme=pos.reduce(function(s,p){return s+R.soldes[p.id]},0);
  var h=tete(jourLong(auj()),'Ta route vers le '+esc(echeanceLongue(B)),
    'Le capital réel, ce qu’il représente en temps, et ce qu’il reste à faire.',
    '<button class="btn" data-a="import-choix">'+ico('import')+'Importer un relevé</button>'+BTN_PAYOUT);

  h+='<section class="salle '+etat+'" data-salle>'
    +'<div class="s-fond" aria-hidden="true"><i class="sol"></i><i class="halo"></i><i class="rayon"></i></div>'
    +'<div class="s-mot" aria-hidden="true">Avant 30</div>'
    +'<div class="s-g">'
      +'<div class="lab"><i class="live"></i>Capital réel · aujourd’hui</div>'
      +'<div class="s-cap">'+nb(R.totalSolde,'eurC')+'</div>'
      +(R.totalCible
        ?'<div class="s-prog"><div class="jauge"><i style="--p:'+pct.toFixed(2)+'%"></i>'
            +(R.tempsFait!=null?'<b class="jauge-t" style="--t:'+(R.tempsFait*100).toFixed(2)+'%" data-tip="Le temps déjà passé sur la route"></b>':'')+'</div>'
          +'<span><b>'+pctFr(pct)+'</b> de l’objectif de '+esc(eurC(R.totalCible))+' · '+esc(eurC(manque))+' restants</span></div>'
        :'<div class="s-prog"><span>Fixe une cible par pocket pour mesurer la route.</span><button class="btn mini" data-a="vue" data-v="pockets">Fixer mes cibles</button></div>')
      +'<div class="s-cd">'+compteARebours(R)+'</div>'
    +'</div>'
    +'<div class="s-d">'
      +'<div class="s-donut">'+donutPockets(R,236)
        +'<div class="s-donut-c">'+(R.totalCible?'<b>'+nb(pct,'pct')+'</b><span>de l’objectif</span>':'<b>'+nb(somme,'eurC')+'</b><span>réparti</span>')
        +(R.tempsFait!=null?'<em>'+Math.round(R.tempsFait*100)+' % du temps</em>':'')+'</div>'
      +'</div>'
      +'<div class="s-leg">'+POCKETS.map(function(p){
          const s=R.soldes[p.id], part=somme>0&&s>0?s/somme*100:0;
          return '<button class="s-leg-i" data-a="pocket" data-id="'+p.id+'" style="--c:'+TEINTES[p.id]+'"><i></i><span>'+esc(p.l)+'</span>'
            +'<b class="'+(s<0?'baisse':'')+'">'+esc(eurC(s))+'</b><em>'+(part?Math.round(part)+' % du capital':'—')+'</em></button>';
        }).join('')+'</div>'
    +'</div>'
  +'</section>';

  h+='<div class="instr">'
    +inst('Entrées du mois',nb(entM,'eurC','hausse'),esc(moisLabel(mois)))
    +inst('Sorties du mois',nb(sorM,'eurC','baisse'),nM+' mouvement'+(nM>1?'s':'')+' saisi'+(nM>1?'s':''))
    +inst('Net du mois',nb(netM,'eurS',netM>0?'hausse':netM<0?'baisse':''),netM>=0?'mis de côté ce mois-ci':'pris sur le capital')
    +inst('Rythme nécessaire',rythme!=null?nb(rythme,'eurC'):'<b class="nb">—</b>',rythme!=null?'par mois jusqu’au '+esc(echeanceCourte(B)):'Fixe une cible par pocket')
  +'</div>';

  // L'autonomie a sa place dès l'accueil : c'est la première chose à savoir.
  if(F.autonomie!=null){
    const tient=F.moisRest!=null&&F.autonomie>=F.moisRest;
    const part=F.moisRest>0?Math.max(2,Math.min(100,F.autonomie/F.moisRest*100)):100;
    h+='<button class="auto-b'+(tient?' ok':'')+'" data-a="vue" data-v="cap">'
      +'<span class="auto-i">'+ico('sablier')+'</span>'
      +'<span class="auto-t"><span>Autonomie sans aucune rentrée</span><b>'+esc(duree(F.autonomie))+'</b></span>'
      +'<span class="auto-j"><i style="--p:'+part.toFixed(1)+'%"></i></span>'
      +'<span class="auto-s">'+(F.moisRest!=null?(tient?'De quoi tenir jusqu’au '+esc(echeanceLongue(B)):'Il manque '+esc(duree(F.moisRest-F.autonomie))):'')+'</span>'
      +'<span class="auto-g">Le cap '+ico('fleche')+'</span></button>';
  }

  h+='<section class="carte cb-carte">'
    +'<div class="carte-h"><div><h3>La courbe du capital</h3><p>'+B.moves.length+' mouvement'+(B.moves.length>1?'s':'')+' depuis le début · entrées et sorties du jour en dessous</p></div>'
    +'<div class="leg"><span><i class="l-c"></i>Capital</span><span><i class="l-e"></i>Entrées</span><span><i class="l-s"></i>Sorties</span></div></div>'
    +courbeHTML(seriesJour(B.moves,90),{h:280,cible:R.totalCible||0,vide:'La courbe apparaîtra dès la première entrée'})
  +'</section>';

  const actifs=B.goals.filter(function(g){return g.portee==='horizon'||g.mois===mois});
  const derniers=B.moves.slice().sort(function(a,b){return String(b.date||'').localeCompare(String(a.date||''))}).slice(0,8);
  h+='<div class="duo">'
    +'<section class="carte"><div class="carte-h"><div><h3>Objectifs en cours</h3><p>Ce mois-ci et jusqu’au '+esc(echeanceLongue(B))+'</p></div>'
      +'<button class="btn mini" data-a="vue" data-v="objectifs">Tout voir '+ico('fleche')+'</button></div>'
      +(actifs.length?'<div class="obj-mini">'+actifs.slice(0,4).map(function(g){return objMini(g,R)}).join('')+'</div>'
        :'<div class="vide">Aucun objectif — pose-en un dans l’onglet Objectifs.</div>')
    +'</section>'
    +'<section class="carte"><div class="carte-h"><div><h3>Derniers mouvements</h3><p>Toutes pockets confondues</p></div>'
      +'<button class="btn mini" data-a="vue" data-v="calendrier">Le calendrier '+ico('fleche')+'</button></div>'
      +(derniers.length?'<div class="mvts">'+derniers.map(function(m){return ligneMvt(m,F)}).join('')+'</div>'
        :'<div class="vide">Aucun mouvement — saisis un payout ou ouvre une pocket.</div>')
    +'</section>'
  +'</div>';
  return h;
}
function objMini(g,R){
  const E2=objectifEtat(g,R), M=MESURES[g.mesure]||MESURES.epargne;
  const c=E2.over?'var(--r)':E2.done&&g.mesure!=='plafond'?'var(--v)':(g.scope!=='all'?TEINTES[g.scope]:'var(--b)');
  return '<button class="om" data-a="vue" data-v="objectifs">'
    +'<span class="om-an">'+anneau(g.mesure==='plafond'&&E2.cible?Math.min(100,E2.cur/E2.cible*100):E2.pct,{taille:46,ep:5,couleur:c})+'</span>'
    +'<span class="om-t"><b>'+esc(g.label||'Objectif')+'</b><span>'+esc(M.l)+' · '+esc(g.scope==='all'?'Toutes les pockets':pocket(g.scope).l)+'</span></span>'
    +'<span class="om-v"><b>'+esc(eurC(E2.cur))+'</b><span>/ '+(E2.cible?esc(eurC(E2.cible)):'—')+'</span></span>'
    +'</button>';
}

/* ═══ LES POCKETS — des bocaux de verre qui se remplissent ═══ */
function vuePockets(R){
  const B=R.B;
  const pct=R.totalCible>0?Math.max(0,Math.min(100,R.totalSolde/R.totalCible*100)):0;
  const reparti=B.moves.filter(function(m){return m.auto}).reduce(function(s,m){return s+(Number(m.amount)||0)},0);
  const maxPos=Math.max.apply(null,POCKETS.map(function(p){return R.soldes[p.id]}).concat([1]));
  var h=tete('Les cinq pockets','Où vit ton argent',
    'Chaque payout saisi se répartit tout seul selon tes parts. Ouvre une pocket pour son registre, sa courbe et l’import d’un relevé.',BTN_PAYOUT);
  h+='<div class="instr">'
    +inst('Capital cumulé',nb(R.totalSolde,'eurC'),'toutes pockets confondues')
    +inst('Venu des payouts',nb(reparti,'eurC'),'réparti automatiquement')
    +inst('Objectif total',R.totalCible?nb(R.totalCible,'eurC'):'<b class="nb">—</b>','somme des cibles par pocket')
    +'<div class="in in-an">'+anneau(pct,{taille:58,ep:6,couleur:pct>=100?'var(--v)':'var(--b)'})
      +'<div><span class="in-l">Progression</span><span class="in-v">'+(R.totalCible?nb(pct,'pct'):'<b class="nb">—</b>')+'</span>'
      +'<span class="in-s">'+(R.totalCible?esc(eurC(Math.max(0,R.totalCible-R.totalSolde)))+' restants':'Fixe une cible par pocket')+'</span></div></div>'
  +'</div>';

  h+='<div class="jars">'+POCKETS.map(function(p,i){
    const solde=R.soldes[p.id], cible=Number(B.pockets[p.id].target)||0;
    // Le liquide plafonne sous le bord : un bocal plein garde son nom lisible.
    const niv=Math.min(86,cible>0?Math.max(0,solde/cible*100):Math.max(0,solde/maxPos*70));
    const lect=cible>0?Math.round(Math.max(0,solde/cible*100))+' % de l’objectif':(R.totalSolde>0&&solde>0?Math.round(solde/R.totalSolde*100)+' % du capital':'Sans cible');
    return '<button class="jar'+(p.id==='jedusor'?' jar-or':'')+(solde<0?' neg':'')+(cible>0&&solde>=cible?' plein':'')+'" data-a="pocket" data-id="'+p.id+'" style="--c:'+TEINTES[p.id]+';--niv:'+niv.toFixed(1)+'%;--i:'+i+'" data-incline>'
      +'<span class="jar-liq" aria-hidden="true"><svg class="vague v1" viewBox="0 0 400 24" preserveAspectRatio="none"><path d="M0 12 C50 0 150 0 200 12 S350 24 400 12 V24 H0Z"/></svg>'
        +'<svg class="vague v2" viewBox="0 0 400 24" preserveAspectRatio="none"><path d="M0 12 C50 24 150 24 200 12 S350 0 400 12 V24 H0Z"/></svg><i></i></span>'
      +'<span class="jar-spot" aria-hidden="true"></span>'
      +'<span class="jar-h"><i></i><b>'+esc(p.l)+'</b>'+ico('fleche','jar-fl')+'</span>'
      +'<span class="jar-s">'+esc(p.sub)+'</span>'
      +'<span class="jar-v'+(solde<0?' baisse':'')+'">'+nb(solde,'eurC')+'</span>'
      +'<span class="jar-lec">'+lect+'</span>'
      +'<span class="jar-f"><span>Objectif <b>'+(cible?esc(eurC(cible)):'—')+'</b></span><span data-tip="Sa part de chaque payout · '+R.n[p.id]+' mouvement'+(R.n[p.id]>1?'s':'')+'"><b>'+(Number(B.pockets[p.id].pct)||0)+' %</b> · '+R.n[p.id]+' mvt'+(R.n[p.id]>1?'s':'')+'</span></span>'
      +'</button>';
  }).join('')+'</div>';

  // Les règles du partage : parts, cibles, échéance, taux.
  const ok=Math.abs(R.sommePct-100)<0.001;
  h+=sec('reglages','Les règles du partage','Ce que reçoit chaque pocket à chaque payout, et ce qu’elle vise.')
    +'<section class="carte regles">'
    +'<div class="split'+(ok?'':' ko')+'">'+POCKETS.map(function(p){
        const v=Number(B.pockets[p.id].pct)||0;
        return v>0?'<i style="--w:'+v+';--c:'+TEINTES[p.id]+'" data-tip="'+esc(p.l)+' · '+v+' %"></i>':'';
      }).join('')+(R.sommePct<100?'<i class="reste" style="--w:'+(100-R.sommePct)+'"></i>':'')+'</div>'
    +'<p class="split-l '+(ok?'ok':'ko')+'">'+(ok?ico('coche')+'Les parts font bien 100 %.':ico('attention')+'Les parts font '+nbFr(R.sommePct,1)+' % — elles devraient faire 100 %.')+'</p>'
    +'<div class="rg-t"><span>Pocket</span><span>Part d’un payout</span><span>Objectif</span></div>'
    +POCKETS.map(function(p){
      const pk=B.pockets[p.id];
      return '<div class="rg" style="--c:'+TEINTES[p.id]+'"><span class="rg-n"><i></i>'+esc(p.l)+'</span>'
        +'<span class="pas"><button class="btn-ic" data-a="pct" data-id="'+p.id+'" data-d="-5" aria-label="Moins 5 %">'+ico('moins')+'</button>'
          +'<span class="champ-u"><input class="champ num" inputmode="decimal" value="'+(pk.pct||0)+'" data-ch="pct" data-id="'+p.id+'" aria-label="Part de '+esc(p.l)+'"/><em>%</em></span>'
          +'<button class="btn-ic" data-a="pct" data-id="'+p.id+'" data-d="5" aria-label="Plus 5 %">'+ico('plus')+'</button></span>'
        +'<span class="champ-u"><input class="champ num" inputmode="decimal" value="'+(pk.target?nbFr(pk.target,2):'')+'" placeholder="—" data-ch="cible" data-id="'+p.id+'" aria-label="Objectif de '+esc(p.l)+'"/><em>€</em></span>'
        +'</div>';
    }).join('')
    +'<div class="rg-pied">'
      +'<label class="rg-c"><span>Échéance</span><button class="champ choix" data-a="echeance">'+ico('calendrier')+esc(jourLong(B.date))+'</button></label>'
      +'<label class="rg-c"><span>Taux de change, pour les payouts du trading</span><span class="champ-u large"><em class="pre">1 € =</em><input class="champ num" inputmode="decimal" value="'+nbFr(B.taux,5)+'" data-ch="taux" aria-label="Taux de change"/><em>$</em></span></label>'
    +'</div>'
    +'</section>';
  return h;
}

/* ═══ LE CAP — où l'on va, et combien de temps on tient ═══ */
function vueCap(R,F,P){
  const B=R.B;
  var h=tete('Le cap','Combien de temps je tiens',
    'Quand le revenu est irrégulier, ce qui compte n’est pas le solde mais le temps qu’il représente. Les virements entre tes pockets sont écartés : l’argent a changé de poche, il n’a pas quitté ton patrimoine.');
  const a=F.autonomie, tient=a!=null&&F.moisRest!=null&&a>=F.moisRest;
  const part=a!=null&&F.moisRest>0?Math.max(2,Math.min(100,a/F.moisRest*100)):0;
  h+='<section class="salle cap-s '+(a==null?'nul':tient?'pos':'neg')+'" data-salle>'
    +'<div class="s-fond" aria-hidden="true"><i class="sol"></i><i class="halo"></i></div>'
    +'<div class="s-mot" aria-hidden="true">Autonomie</div>'
    +'<div class="cap-g">'
      +'<div class="lab"><i class="live"></i>Autonomie</div>'
      +'<div class="cap-v">'+esc(duree(a))+'</div>'
      +'<p class="cap-p">'+(a==null?'Aucune sortie enregistrée — l’autonomie apparaîtra dès la première dépense.':'Sans la moindre rentrée, à '+esc(eurC(F.sortieM))+' par mois.')+'</p>'
    +'</div>'
    +(a!=null&&F.moisRest!=null
      ?'<div class="cap-d"><div class="cap-verdict '+(tient?'ok':'court')+'">'+ico(tient?'coche':'attention')
          +(tient?'Tu tiens jusqu’au '+esc(echeanceLongue(B))+' sans un seul payout':'Il manque '+esc(duree(F.moisRest-a))+' pour aller jusqu’au '+esc(echeanceLongue(B)))+'</div>'
        +'<div class="sab"><div class="sab-p"><i style="--p:'+part.toFixed(1)+'%"></i></div>'
          +'<div class="sab-l"><span>Aujourd’hui</span><span>'+esc(duree(F.moisRest))+' à couvrir</span><span>'+esc(echeanceCourte(B))+'</span></div></div></div>'
      :'')
  +'</section>';

  // Le train de vie.
  const comp=POCKETS.filter(function(p){return F.parPocket[p.id]>0}).sort(function(x,y){return F.parPocket[y.id]-F.parPocket[x.id]});
  h+=sec('courbe','Le train de vie','Moyenne des mois complets — le mois en cours est écarté pour ne pas tirer la moyenne vers le bas.')
    +'<div class="instr">'
      +inst('Sorties par mois',nb(F.sortieM,'eurC','baisse'),F.fiable?'moyenne sur '+F.fiable+' mois complet'+(F.fiable>1?'s':''):'mois en cours seulement')
      +inst('Entrées par mois',nb(F.entreeM,'eurC','hausse'),'hors virements entre pockets')
      +inst('Net mensuel',nb(F.netM,'eurS',F.netM>0?'hausse':F.netM<0?'baisse':''),F.netM>=0?'le capital monte':'le capital fond')
      +inst('Une journée coûte',nb(F.sortieM/30.44,'eurC'),'tout compris')
    +'</div>'
    +(comp.length?'<section class="carte compo"><div class="carte-h"><div><h3>D’où part l’argent chaque mois</h3></div></div>'
      +'<div class="split">'+comp.map(function(p){return '<i style="--w:'+(F.parPocket[p.id]/F.sortieM*100).toFixed(2)+';--c:'+TEINTES[p.id]+'"></i>'}).join('')+'</div>'
      +'<div class="compo-l">'+comp.map(function(p){
          return '<span style="--c:'+TEINTES[p.id]+'"><i></i>'+esc(p.l)+'<b>'+esc(eurC(F.parPocket[p.id]))+'</b><em>/mois · '+Math.round(F.parPocket[p.id]/F.sortieM*100)+' %</em></span>';
        }).join('')+'</div></section>':'');

  // L'atterrissage.
  const cible=R.totalCible, arr=F.arrivee, ec=(cible&&arr!=null)?arr-cible:null;
  h+=sec('cap','Où j’atterris le '+esc(echeanceLongue(B)),'Si le rythme des derniers mois se maintient. Une extrapolation est une hypothèse, pas une promesse.')
    +'<div class="instr">'
      +inst('Aujourd’hui',nb(R.totalSolde,'eurC'),'capital réel')
      +inst('Au '+echeanceCourte(B),arr==null?'<b class="nb">—</b>':nb(arr,'eurC',ec==null?'':ec>=0?'hausse':'baisse'),'à ce rythme')
      +inst('Objectif',cible?nb(cible,'eurC'):'<b class="nb">—</b>',cible?'somme des cibles':'Fixe une cible par pocket')
      +inst('Écart prévu',ec==null?'<b class="nb">—</b>':nb(ec,'eurS',ec>=0?'hausse':'baisse'),ec==null?'—':ec>=0?'objectif dépassé':'il manquera ça')
    +'</div>'
    +'<p class="hyp'+(F.fiable>=3?' ok':'')+'">'+ico(F.fiable>=3?'coche':'info')
      +(F.fiable>=3?'<span><b>Projection appuyée sur '+F.fiable+' mois complets.</b> Elle vaut ce que vaut la régularité de ces mois-là.</span>'
        :'<span><b>Projection indicative.</b> Elle ne s’appuie que sur '+(F.fiable?F.fiable+' mois complet'+(F.fiable>1?'s':''):'le mois en cours')+' — trop peu pour prédire la suite. Elle se fiabilisera d’elle-même.</span>')+'</p>'
    +'<section class="carte">'+trajectoireHTML(F,R)+'</section>';

  // Les paliers.
  h+=sec('palier','Les paliers, mois par mois','Le mécanisme d’un objectif de challenge, appliqué à ton capital : où il faut en être chaque mois, et l’écart avec ce qui a eu lieu.')
    +palierHTML(F);

  // Le pont avec Minotor Trading.
  h+=sec('pont','Ce que le trading finance','Le seul endroit où les deux espaces se parlent — la comptabilité de Minotor Trading est lue, jamais modifiée d’ici.')
    +pontHTML(F,P);
  return h;
}
function trajectoireHTML(F,R){
  if(!F.cles.length)return '<div class="vide">La trajectoire apparaîtra dès le premier mois saisi.</div>';
  const parMois={};
  R.B.moves.forEach(function(m){const k=String(m.date||'').slice(0,7);if(/^\d{4}-\d{2}$/.test(k))parMois[k]=(parMois[k]||0)+(Number(m.amount)||0)});
  const ks=Object.keys(parMois).sort();
  var c=0; const reel=ks.map(function(k){c+=parMois[k];return {k:k,v:c}});
  const proj=[];
  if(F.moisRest!=null&&F.moisRest>0){
    var k=ks[ks.length-1], cum=c;
    const fin=String(R.B.date).slice(0,7), n=(+fin.slice(0,4)-+k.slice(0,4))*12+(+fin.slice(5,7)-+k.slice(5,7));
    for(var i=0;i<n;i++){k=moisDecale(k,1);cum+=F.netM;proj.push({k:k,v:cum})}
  }
  const tous=reel.concat(proj), cible=R.totalCible;
  const vals=tous.map(function(p){return p.v}).concat(cible?[cible]:[]).concat([0]);
  const vMin=Math.min.apply(null,vals), vMax=Math.max.apply(null,vals), e=(vMax-vMin)||1;
  const W=1000,H=300,PT=22,PB=18;
  const x=function(i){return tous.length<2?W/2:i*W/(tous.length-1)};
  const y=function(v){return PT+(1-(v-vMin)/e)*(H-PT-PB)};
  const trace=function(pts,i0){return pts.map(function(p,i){return (i?'L':'M')+x(i0+i).toFixed(1)+' '+y(p.v).toFixed(1)}).join(' ')};
  const dern=reel[reel.length-1];
  var svg='<svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" aria-hidden="true">';
  ks.forEach(function(_,i){svg+='<line class="tr-g" x1="'+x(i).toFixed(1)+'" x2="'+x(i).toFixed(1)+'" y1="'+PT+'" y2="'+(H-PB)+'"/>'});
  if(cible)svg+='<line class="tr-cible" x1="0" x2="'+W+'" y1="'+y(cible).toFixed(1)+'" y2="'+y(cible).toFixed(1)+'"/>';
  svg+='<line class="tr-zero" x1="0" x2="'+W+'" y1="'+y(0).toFixed(1)+'" y2="'+y(0).toFixed(1)+'"/>';
  svg+='<path class="tr-aire" d="'+trace(reel,0)+' L'+x(reel.length-1).toFixed(1)+' '+y(Math.max(vMin,0)).toFixed(1)+' L0 '+y(Math.max(vMin,0)).toFixed(1)+'Z"/>';
  svg+='<path class="tr-reel" d="'+trace(reel,0)+'" pathLength="1"/>';
  if(proj.length)svg+='<path class="tr-proj" d="'+trace([dern].concat(proj),reel.length-1)+'"/>';
  svg+='</svg>';
  const pt=function(i,v,cls,txt){return '<i class="tr-pt '+cls+'" style="left:'+(x(i)/W*100).toFixed(2)+'%;top:'+(y(v)/H*100).toFixed(2)+'%"></i>'
    +(txt?'<span class="tr-et '+cls+'" style="left:'+(x(i)/W*100).toFixed(2)+'%;top:'+(y(v)/H*100).toFixed(2)+'%">'+txt+'</span>':'')};
  var h='<div class="carte-h"><div><h3>La trajectoire du capital</h3><p>Le trait plein est constaté, le pointillé est une hypothèse.</p></div>'
    +'<div class="leg"><span><i class="l-c"></i>Constaté</span><span><i class="l-p"></i>Si le rythme se maintient</span>'+(cible?'<span><i class="l-o"></i>Objectif</span>':'')+'</div></div>'
    +'<div class="tr"><div class="tr-z">'+svg
    +pt(reel.length-1,dern.v,'auj','<b>'+esc(eurC(dern.v))+'</b>aujourd’hui')
    +(proj.length?pt(tous.length-1,proj[proj.length-1].v,'fin','<b>'+esc(eurC(proj[proj.length-1].v))+'</b>'+esc(echeanceCourte(R.B))):'')
    +(cible?'<span class="tr-c" style="top:'+(y(cible)/H*100).toFixed(2)+'%">Objectif '+esc(eurC(cible))+'</span>':'')
    +'</div><div class="tr-x">'+tous.map(function(p,i){
        const lab=i===0||i===tous.length-1||i===reel.length-1||tous.length<=12||i%2===0;
        return '<span style="left:'+(x(i)/W*100).toFixed(2)+'%" class="'+(i>=reel.length?'proj':'')+'">'+(lab?esc(cap1(moisCourt(p.k))):'')+'</span>';
      }).join('')+'</div></div>';
  return h;
}
function palierHTML(F){
  const PA=paliers(F);
  if(!PA)return '<section class="carte"><div class="vide">Les paliers demandent une cible et au moins un mois saisi.</div></section>';
  const l=PA.lignes, iCour=l.findIndex(function(x){return x.encours||!x.passe});
  const debut=Math.max(0,(iCour<0?l.length:iCour)-3), vues=l.slice(debut);
  const max=Math.max.apply(null,vues.map(function(x){return Math.max(x.palier,x.atteint||0)}).concat([1]));
  return '<section class="carte pal">'
    +'<p class="pal-h">De <b>'+esc(moisLabel(PA.depart))+'</b> ('+esc(eurC(PA.capDepart))+') à <b>'+esc(eurC(PA.cible))+'</b> à l’échéance, soit <b>'+esc(eurC(PA.parMois))+' par mois</b>.'
      +(debut>0?' <em>'+debut+' mois plus anciens masqués.</em>':'')+'</p>'
    +'<div class="pal-t"><span>Mois</span><span>Palier · atteint</span><span>Écart</span></div>'
    +vues.map(function(x,i){
      const cl=x.atteint==null?'futur':(x.ecart>=0?'avance':'retard');
      return '<div class="pal-r '+cl+(x.encours?' now':'')+'" style="--i:'+i+'">'
        +'<span class="pal-m">'+esc(moisLabel(x.mois))+(x.encours?'<i>en cours</i>':'')+'</span>'
        +'<span class="pal-b"><span class="pal-bar"><i class="p" style="--w:'+(x.palier/max*100).toFixed(1)+'%"></i>'
          +(x.atteint!=null?'<i class="a" style="--w:'+(Math.max(0,x.atteint)/max*100).toFixed(1)+'%"></i>':'')+'</span>'
          +'<span class="pal-n">'+esc(eurC(x.palier))+'<em>'+(x.atteint==null?'à venir':esc(eurC(x.atteint)))+'</em></span></span>'
        +'<span class="pal-e">'+(x.ecart==null?'—':(x.ecart>=0?'+':'')+esc(eurC(x.ecart)))+'</span>'
      +'</div>';
    }).join('')
  +'</section>';
}
function pontHTML(F,P){
  if(!P.n)return '<section class="carte pont"><div class="vide">Aucun payout dans la comptabilité de Minotor Trading — le pont apparaîtra dès le premier encaissé.</div></section>';
  const max=Math.max.apply(null,P.six.map(function(s){return s.v}).concat([1]));
  return '<section class="carte pont">'
    +'<div class="instr nu">'
      +inst('Un payout moyen',nb(P.moyen,'eurC','or'),'sur '+P.n+' payout'+(P.n>1?'s':'')+' encaissé'+(P.n>1?'s':''))
      +inst('Il couvre',P.couvre==null?'<b class="nb">—</b>':'<b class="nb">'+Math.round(P.couvre)+' jours</b>','de ta vie, tout compris')
      +inst('Pour vivre, il faut',P.parMois==null?'<b class="nb">—</b>':'<b class="nb">'+(P.parMois<10?P.parMois.toFixed(1).replace('.',','):Math.round(P.parMois))+'</b>','payouts par mois')
      +inst('Financé ce mois',P.part==null?'<b class="nb">—</b>':nb(P.part,'pct',P.part>=100?'hausse':''),'de tes sorties du mois')
    +'</div>'
    +'<div class="pont-b">'
      +'<div class="pont-t">'
        +'<div><span>Payouts encaissés</span><b class="hausse">'+esc(eurC(P.totalPay))+'</b></div>'
        +'<div><span>Coût des comptes et resets</span><b class="baisse">'+esc(eurC(P.totalDep))+'</b><em>'+P.nDeps+' ligne'+(P.nDeps>1?'s':'')+'</em></div>'
        +'<div><span>Net dégagé par le trading</span><b class="'+(P.net>=0?'hausse':'baisse')+'">'+esc(eurC(P.net))+'</b></div>'
        +'<div><span>Soit, en journées de vie</span><b>'+(F.sortieM>0?Math.round(P.net/(F.sortieM/30.44))+' jours':'—')+'</b></div>'
      +'</div>'
      +'<div class="pont-six"><span class="in-l">Payouts des six derniers mois</span><div class="six-m">'+P.six.map(function(s,i){
          return '<span style="--h:'+(s.v/max*100).toFixed(1)+'%;--i:'+i+'" data-tip="'+esc(moisLabel(s.k))+' · '+esc(eurC(s.v))+'"><i></i><em>'+esc(cap1(moisCourt(s.k)))+'</em></span>';
        }).join('')+'</div></div>'
    +'</div>'
    +'<p class="hyp">'+ico('info')+'<span><b>Converti au taux de '+String(P.taux).replace('.',',')+' $ pour 1 €</b>, réglable dans Pockets → Les règles du partage.</span></p>'
  +'</section>';
}

/* ═══ LES OBJECTIFS ═══ */
function objCarte(g,R){
  const E2=objectifEtat(g,R), M=MESURES[g.mesure]||MESURES.epargne;
  const c=E2.over?'var(--r)':(E2.done&&g.mesure!=='plafond')?'var(--v)':(g.scope!=='all'?TEINTES[g.scope]:'var(--b)');
  const pctAff=g.mesure==='plafond'&&E2.cible?Math.min(100,E2.cur/E2.cible*100):E2.pct;
  return '<article class="obj'+(E2.over?' over':E2.done&&g.mesure!=='plafond'?' done':'')+'" style="--c:'+c+'">'
    +'<div class="obj-h"><input class="obj-n" value="'+esc(g.label||'')+'" placeholder="Nom de l’objectif" data-ch="obj" data-id="'+esc(g.id)+'" data-f="label" aria-label="Nom de l’objectif"/>'
      +'<button class="btn-ic mini" data-a="obj-suppr" data-id="'+esc(g.id)+'" aria-label="Supprimer l’objectif" data-tip="Supprimer">'+ico('poubelle')+'</button></div>'
    +'<div class="obj-c"><span class="obj-an">'+anneau(pctAff,{taille:96,ep:8,couleur:c})+'<b>'+Math.round(pctAff)+'<small>%</small></b></span>'
      +'<div class="obj-v"><b>'+nb(E2.cur,'eurC')+'</b><span>sur '+(E2.cible?esc(eurC(E2.cible)):'—')+'</span><em class="'+(E2.over?'baisse':E2.done?'hausse':'')+'">'+esc(E2.txt)+'</em></div></div>'
    +'<div class="obj-r">'
      +'<div class="seg" role="radiogroup" aria-label="Mesure">'+Object.keys(MESURES).map(function(k){
          return '<button class="seg-b'+(g.mesure===k?' on':'')+'" role="radio" aria-checked="'+(g.mesure===k)+'" data-a="obj-set" data-id="'+esc(g.id)+'" data-f="mesure" data-v="'+k+'" data-tip="'+esc(MESURES[k].l)+'">'+esc(MESURES[k].c)+'</button>';
        }).join('')+'</div>'
      +'<div class="obj-l">'
        +'<button class="champ choix" data-a="obj-pocket" data-id="'+esc(g.id)+'" aria-haspopup="listbox">'
          +(g.scope==='all'?'<i class="pt" style="--c:var(--b)"></i>Toutes les pockets':'<i class="pt" style="--c:'+TEINTES[g.scope]+'"></i>'+esc(pocket(g.scope).l))+ico('bas','fl')+'</button>'
        +'<span class="champ-u"><input class="champ num" inputmode="decimal" value="'+(g.target?nbFr(g.target,2):'')+'" placeholder="Montant" data-ch="obj" data-id="'+esc(g.id)+'" data-f="target" aria-label="Montant visé"/><em>€</em></span>'
        +(g.portee==='mois'
          ?'<button class="champ choix" data-a="obj-mois" data-id="'+esc(g.id)+'">'+ico('calendrier')+esc(moisLabel(g.mois))+'</button>'
          :'<span class="champ fixe">'+ico('calendrier')+'Jusqu’au '+esc(echeanceLongue(R.B))+'</span>')
      +'</div>'
      +'<p class="obj-s"><b>'+esc(M.l)+'</b> · '+esc(M.sub)+(g.mesure==='plafond'?' — le dépasser est l’échec':'')+'</p>'
    +'</div>'
  +'</article>';
}
function vueObjectifs(R,mois){
  const B=R.B, k=mois, isNow=k===auj().slice(0,7);
  const duMois=B.goals.filter(function(g){return g.portee==='mois'&&g.mois===k});
  const horizon=B.goals.filter(function(g){return g.portee==='horizon'});
  var h=tete('Objectifs','Ce que tu t’engages à tenir','Trois mesures : mettre de côté, ne pas dépasser, atteindre un solde. La valeur se relit toujours dans tes mouvements.');
  h+=sec('objectifs','Objectifs du mois','Ils valent pour un seul mois.',
      '<div class="per"><button class="btn-ic" data-a="obj-dec" data-d="-1" aria-label="Mois précédent">'+ico('gauche')+'</button>'
      +'<b>'+esc(moisLabel(k))+(isNow?'<i>en cours</i>':'')+'</b>'
      +'<button class="btn-ic" data-a="obj-dec" data-d="1" aria-label="Mois suivant">'+ico('droite')+'</button>'
      +(isNow?'':'<button class="btn mini" data-a="obj-auj">Ce mois</button>')+'</div>'
      +'<button class="btn prim" data-a="obj-ajout" data-p="mois">'+ico('plus')+'Objectif du mois</button>')
    +'<div class="objs">'+(duMois.length?duMois.map(function(g){return objCarte(g,R)}).join('')
      :'<div class="vide large">Aucun objectif sur '+esc(moisLabel(k))+'. <button class="btn mini" data-a="obj-ajout" data-p="mois">'+ico('plus')+'En poser un</button></div>')+'</div>';
  h+=sec('cap','Objectifs jusqu’au '+echeanceLongue(B),'Ceux-là ne se remettent jamais à zéro : ils se mesurent sur tout l’historique, jusqu’à l’échéance.',
      '<button class="btn" data-a="obj-ajout" data-p="horizon">'+ico('plus')+'Objectif d’horizon</button>')
    +'<div class="objs">'+(horizon.length?horizon.map(function(g){return objCarte(g,R)}).join('')
      :'<div class="vide large">Aucun objectif d’horizon — celui du capital au '+esc(echeanceLongue(B))+' a sa place ici.</div>')+'</div>';
  return h;
}

/* ═══ LE CALENDRIER — le mois de l'argent réel, jour par jour ═══ */
function vueCalendrier(R,k){
  const B=R.B, y=+k.slice(0,4), m=+k.slice(5,7), isNow=k===auj().slice(0,7);
  const parJour={};
  B.moves.forEach(function(mv){const d=String(mv.date||'').slice(0,10);if(d)(parJour[d]=parJour[d]||[]).push(mv)});
  const first=new Date(y,m-1,1), last=new Date(y,m,0);
  const start=new Date(first); start.setDate(start.getDate()-((first.getDay()+6)%7));
  // L'intensité de chaque case : son net face à la plus grosse journée du mois.
  var maxNet=1;
  for(var d=1;d<=last.getDate();d++){
    const l=parJour[k+'-'+String(d).padStart(2,'0')]||[];
    const net=l.reduce(function(s,mv){return s+(Number(mv.amount)||0)},0);
    maxNet=Math.max(maxNet,Math.abs(net));
  }
  var grille='', cur=new Date(start), r=0;
  var mEnt=0,mSor=0,mJours=0,mAuto=0,best={v:0,d:''},worst={v:0,d:''};
  while(cur<=last||((cur.getDay()+6)%7)!==0){
    grille+='<div class="cal-r"><span class="cal-sem">S'+semaineIso(isoDe(cur))+'</span>';
    for(var i=0;i<7;i++){
      const iso=isoDe(cur), inM=cur.getMonth()===m-1, l=parJour[iso]||[];
      var e=0,s=0,auto=false;
      l.forEach(function(mv){const v=Number(mv.amount)||0;if(v>0)e+=v;else s+=-v;if(mv.auto)auto=true});
      const net=e-s;
      if(inM&&l.length){mEnt+=e;mSor+=s;mJours++;if(auto)mAuto++;if(net>best.v)best={v:net,d:iso};if(net<worst.v)worst={v:net,d:iso}}
      const pts=[];l.forEach(function(mv){if(pts.indexOf(mv.pocket)<0)pts.push(mv.pocket)});
      grille+='<button class="cal-c'+(inM?'':' hors')+(iso===auj()?' auj':'')+(l.length?' a '+(net>0?'pos':net<0?'neg':'nul'):'')+'" '
        +'style="--int:'+(l.length?Math.min(1,Math.abs(net)/maxNet).toFixed(3):0)+';--r:'+r+';--k:'+i+'" data-a="jour" data-v="'+iso+'"'
        +' aria-label="'+esc(jourLong(iso))+(l.length?' · net '+esc(eurC(net)):'')+'">'
        +'<span class="cal-n">'+cur.getDate()+(auto?'<i class="cal-pay" data-tip="Payout réparti"></i>':'')+'</span>'
        +(l.length?'<span class="cal-t">'+(net>0?'+':'')+esc(eurC(net))+'</span>'
          +(e&&s?'<span class="cal-ln"><em class="hausse">+'+esc(eurC(e))+'</em><em class="baisse">−'+esc(eurC(s))+'</em></span>':'')
          +'<span class="cal-pts">'+pts.slice(0,5).map(function(p){return '<i style="--c:'+TEINTES[p]+'"></i>'}).join('')+'</span>':'')
        +'</button>';
      cur.setDate(cur.getDate()+1);
    }
    grille+='</div>'; r++;
    if(cur>last&&((cur.getDay()+6)%7)===0)break;
  }
  const net=mEnt-mSor;
  var h=tete('Calendrier','Le mois de l’argent réel','Chaque case porte ce qui est entré et sorti ce jour-là ; un clic ouvre la journée pour y ajouter une ligne à la bonne date.');
  h+='<div class="cal-bar"><div class="per"><button class="btn-ic" data-a="cal-dec" data-d="-1" aria-label="Mois précédent">'+ico('gauche')+'</button>'
    +'<b>'+esc(moisLabel(k))+(isNow?'<i>en cours</i>':'')+'</b>'
    +'<button class="btn-ic" data-a="cal-dec" data-d="1" aria-label="Mois suivant">'+ico('droite')+'</button>'
    +(isNow?'':'<button class="btn mini" data-a="cal-auj">Ce mois</button>')+'</div>'
    +'<div class="leg"><span><i class="l-e"></i>Journée positive</span><span><i class="l-s"></i>Journée négative</span><span><i class="l-pay"></i>Payout réparti</span></div></div>';
  h+='<section class="carte cal">'
    +'<div class="cal-h"><span></span>'+['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'].map(function(j){return '<span>'+j+'</span>'}).join('')+'</div>'
    +grille+'</section>';
  h+='<div class="instr six">'
    +inst('Jours avec mouvement','<b class="nb">'+mJours+'</b>','sur '+last.getDate())
    +inst('Entrées',nb(mEnt,'eurC','hausse'),'')
    +inst('Sorties',nb(mSor,'eurC','baisse'),'')
    +inst('Net du mois',nb(net,'eurS',net>0?'hausse':net<0?'baisse':''),'')
    +inst('Meilleure journée',best.v?nb(best.v,'eurS','hausse'):'<b class="nb">—</b>',best.d?esc(jourCourt(best.d)):'—')
    +inst('Pire journée',worst.v?nb(worst.v,'eurS','baisse'):'<b class="nb">—</b>',worst.d?esc(jourCourt(worst.d)):'—')
  +'</div>';
  return h;
}

/* ═══ LE DÉTAIL D'UNE POCKET ═══ */
function pocketCorps(R,F,id){
  const B=R.B, p=pocket(id), solde=R.soldes[id], cible=Number(B.pockets[id].target)||0;
  const lignes=B.moves.filter(function(m){return m.pocket===id}).sort(function(a,b){return String(b.date||'').localeCompare(String(a.date||''))});
  const pc=cible>0?Math.max(0,Math.min(100,solde/cible*100)):0;
  return '<div class="instr nu">'
      +'<div class="in in-an">'+anneau(pc,{taille:58,ep:6,couleur:'var(--pc)'})+'<div><span class="in-l">Solde</span><span class="in-v">'+nb(solde,'eurC',solde<0?'baisse':'')+'</span><span class="in-s">'+(cible?Math.round(pc)+' % de '+esc(eurC(cible)):'Aucune cible fixée')+'</span></div></div>'
      +inst('Entrées',nb(R.entrees[id],'eurC','hausse'),'total encaissé')
      +inst('Sorties',nb(R.sorties[id],'eurC','baisse'),'total dépensé')
      +inst('Part d’un payout','<b class="nb">'+(Number(B.pockets[id].pct)||0)+' %</b>',R.n[id]+' mouvement'+(R.n[id]>1?'s':''))
    +'</div>'
    +'<div class="carte cb-carte">'+courbeHTML(seriesJour(lignes,90),{h:200,couleur:'var(--pc)',cible:cible,vide:'Le graphique apparaîtra dès la première entrée ou sortie'})+'</div>'
    +'<div class="reg-h"><h3>Mouvements <span class="cpt">'+lignes.length+'</span></h3>'
      +'<button class="btn mini" data-a="import" data-id="'+id+'">'+ico('import')+'Importer un relevé</button>'
      +'<button class="btn mini prim" data-a="mvt-ajout" data-id="'+id+'">'+ico('plus')+'Ligne</button></div>'
    +(lignes.length?'<div class="reg">'+lignes.map(function(m){
        const v=Number(m.amount)||0;
        return '<div class="reg-r'+(F.interne[m.id]?' int':'')+'">'
          +'<button class="champ choix d" data-a="mvt-date" data-id="'+esc(m.id)+'">'+esc(jourCourt(m.date))+'</button>'
          +'<input class="champ" value="'+esc(m.label||'')+'" placeholder="Loyer, salaire, courses…" data-ch="mvt" data-id="'+esc(m.id)+'" data-f="label" aria-label="Libellé"/>'
          +'<span class="champ-u"><input class="champ num '+(v>0?'hausse':v<0?'baisse':'')+'" inputmode="decimal" value="'+nbFr(v,2)+'" data-ch="mvt" data-id="'+esc(m.id)+'" data-f="amount" aria-label="Montant"/><em>€</em></span>'
          +(m.auto?'<span class="auto" data-tip="Réparti tout seul à la saisie du payout">auto</span>':'<span></span>')
          +'<button class="btn-ic mini" data-a="mvt-suppr" data-id="'+esc(m.id)+'" aria-label="Supprimer la ligne" data-tip="Supprimer">'+ico('poubelle')+'</button>'
        +'</div>';
      }).join('')+'</div>'
      :'<div class="vide">Aucun mouvement — une entrée positive, une sortie négative.</div>');
}

/* ═══ UNE JOURNÉE ═══ */
function jourCorps(R,F,iso,ajout){
  const B=R.B, l=B.moves.filter(function(m){return String(m.date||'').slice(0,10)===iso});
  var e=0,s=0; l.forEach(function(m){const v=Number(m.amount)||0;if(v>0)e+=v;else s+=-v});
  const parP=POCKETS.map(function(p){
    const rows=l.filter(function(m){return m.pocket===p.id});
    if(!rows.length)return '';
    return '<div class="j-p" style="--c:'+TEINTES[p.id]+'"><h4><i></i>'+esc(p.l)+'</h4><div class="mvts">'
      +rows.map(function(m){return ligneMvt(m,F,{date:false,pocket:false,suppr:true})}).join('')+'</div></div>';
  }).join('');
  const A=ajout;
  return '<div class="instr nu trois">'
      +inst('Entrées',nb(e,'eurC','hausse'),'ce jour-là')
      +inst('Sorties',nb(s,'eurC','baisse'),'ce jour-là')
      +inst('Net',nb(e-s,'eurS',e-s>0?'hausse':e-s<0?'baisse':''),l.length+' ligne'+(l.length>1?'s':''))
    +'</div>'
    +(parP||'<div class="vide">Rien n’a bougé ce jour-là — ajoute une ligne ci-dessous.</div>')
    +'<div class="j-aj"><h3>Ajouter une ligne à cette date</h3>'
      +'<div class="chips" role="radiogroup" aria-label="Pocket">'+POCKETS.map(function(p){
          return '<button class="chip-b'+(A.pocket===p.id?' on':'')+'" role="radio" aria-checked="'+(A.pocket===p.id)+'" data-a="aj-pocket" data-v="'+p.id+'" style="--c:'+TEINTES[p.id]+'"><i></i>'+esc(p.l)+'</button>';
        }).join('')+'</div>'
      +'<div class="j-aj-l">'
        +'<div class="seg" role="radiogroup" aria-label="Sens"><button class="seg-b'+(A.sens<0?' on':'')+'" role="radio" aria-checked="'+(A.sens<0)+'" data-a="aj-sens" data-v="-1">Sortie</button>'
          +'<button class="seg-b'+(A.sens>0?' on':'')+'" role="radio" aria-checked="'+(A.sens>0)+'" data-a="aj-sens" data-v="1">Entrée</button></div>'
        +'<input class="champ" id="aj-l" placeholder="Courses, loyer, salaire…" aria-label="Libellé"/>'
        +'<span class="champ-u"><input class="champ num" id="aj-m" inputmode="decimal" placeholder="0" aria-label="Montant"/><em>€</em></span>'
        +'<button class="btn prim" data-a="aj-ok">'+ico('plus')+'Ajouter</button>'
      +'</div></div>';
}
