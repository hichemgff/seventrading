/* ═══ GUIDES : une page par firme, construite depuis ses données ═══
   Tout ce qui est chiffré (prix, drawdowns, constance, payouts, commissions,
   pays) se lit dans la fiche de la firme. Les textes (présentation, points
   forts et faibles, à qui elle s'adresse, FAQ, mises à jour) se règlent dans
   l'admin ; tant qu'ils sont vides, la page écrit une version factuelle
   tirée des données. */
var CPF_SECTIONS=[
  ['presentation','Présentation'],['evaluations','Évaluations'],['regles','Règles de trading'],
  ['styles','Styles autorisés'],['plateformes','Plateformes'],['commissions','Commissions'],
  ['finance','Compte financé'],['verdict','Verdict'],['savoir','Bon à savoir'],['faq','FAQ']
];
var CPF_DD_TXT={
  EOD:'Le drawdown ne se recalcule qu’à la clôture de la séance : un gain latent en cours de journée ne remonte pas le seuil de liquidation, seul le résultat de fin de journée compte.',
  TRAIL:'Le seuil suit ton plus haut en temps réel pendant la séance, gains latents compris. Un trade qui monte puis revient fait monter le seuil pour de bon : c’est le type le plus exigeant.',
  STATIC:'Le seuil de liquidation reste fixe au niveau de départ : il ne monte jamais, quels que soient tes gains.',
  INTRADAY:'Le seuil suit ton plus haut intraday, comme un trailing, puis se fige selon les règles de la formule.'
};
var CPF_ETATS={ok:['OK','ok'],surveille:['Surveillé','warn'],condition:['Conditionné','warn'],interdit:['Interdit','bad']};

function cpfSplitCourt(t){return (String(t||'').match(/^\d+\s*\/\s*\d+|^\d+\s*%/)||[t||''])[0]}
function cpfMille(n){return Number(n).toLocaleString('fr-FR').replace(/\s/g,' ')}
function cpfE(f){return (f.evals||[]).filter(function(p){return (p.tailles||[]).length})}
function cpfFi(f){return (f.finances||[]).filter(function(p){return (p.tailles||[]).length})}
function cpfLignesE(f){var r=[];cpfE(f).forEach(function(p){p.tailles.forEach(function(l){r.push({p:p,l:l,prix:cpfPrix(l)})})});return r}
function cpfUniq(a){var s=[];a.forEach(function(x){if(x!=null&&x!==''&&s.indexOf(x)<0)s.push(x)});return s}
function cpfListe(a){a=a.filter(Boolean);return a.length<2?(a[0]||''):a.slice(0,-1).join(', ')+' et '+a[a.length-1]}
function cpfPays(f){
  var n=f.paysNom||'', fem=/^(France|Allemagne|Suisse|Belgique)$/.test(n), plur=/^(États-Unis|Émirats)/.test(n);
  return n?(plur?'aux ':fem?'en ':/^[AEIOUÉ]/.test(n)?'en ':'au ')+n:'';
}
function cpfPromoFirme(f){
  var L=cpfLignesE(f).filter(function(x){return cpfPromoActive(x.l)});
  if(!L.length)return null;
  var codes=cpfUniq(L.map(function(x){return x.l.code})), rem=cpfUniq(L.map(function(x){return x.l.remise}));
  var plans=cpfUniq(L.map(function(x){return x.p.nom}));
  var fin=cpfUniq(L.map(function(x){return x.l.fin})).sort()[0]||'';
  return {code:codes[0]||'',cache:L.some(function(x){return !x.l.code&&x.l.codeCache}),codes:codes,remises:rem,plans:plans,fin:fin,tout:plans.length===cpfE(f).length};
}
function cpfStats(f){
  var L=cpfLignesE(f).filter(function(x){return x.prix!=null});
  var min=L.reduce(function(m,x){return !m||x.prix<m.prix?x:m},null);
  var tailles=cpfUniq(cpfLignesE(f).map(function(x){return x.l.t})).sort(function(a,b){return a-b});
  var dd=cpfUniq(cpfLignesE(f).map(function(x){return x.l.ddType}));
  var splits=[];cpfFi(f).forEach(function(p){p.tailles.forEach(function(l){splits.push(l.split)})});
  var cpt={};splits.forEach(function(s){cpt[s]=(cpt[s]||0)+1});
  var split=Object.keys(cpt).sort(function(a,b){return cpt[b]-cpt[a]})[0]||'';
  return {min:min,tailles:tailles,dd:dd,split:split,splits:cpfUniq(splits)};
}

function cpfGuidesHTML(){
  var F=cpfFirmes();
  return '<div class="cpf-gl" data-casse="non"><div class="cpf-gl-h"><h2>Guides prop firms</h2><p>Les règles de chaque firme, décryptées depuis ses données : formules, drawdown, constance, payouts, commissions et pays exclus.</p></div>'
    +'<div class="cpf-gl-g">'+F.map(function(f){
      var s=cpfStats(f), pr=cpfPromoFirme(f), nE=cpfE(f).length;
      return '<button type="button" class="cpf-gcard" onclick="cpfAller(\'guide\',\''+cpfJs(f.id)+'\')">'
        +'<div class="cpf-gcard-h">'+cpfLogo(f,'md')+'<span><b data-tip="'+esc(f.nom)+'">'+esc(f.nom)+'</b>'
          +'<small data-tip="'+esc((f.paysNom||'')+(f.annee?' · '+f.annee:''))+'">'+cpfDrapeau(f.pays)+'<i>'+esc(f.paysNom||'')+(f.annee?' · '+f.annee:'')+'</i></small></span></div>'
        +'<div class="cpf-gcard-s"><span><i>Dès</i><b>'+(s.min?cpfUSD(s.min.prix,s.min.prix%1?2:0):'—')+'</b></span><span><i>Formules</i><b>'+nE+'</b></span><span><i>'+(cpfStatsMembres(f)?'Réussite membres':'Trustpilot')+'</i><b>'+(cpfStatsMembres(f)?cpfStatsMembres(f).reussite+' %':(f.trust&&f.trust.note?String(f.trust.note).replace('.',','):'—'))+'</b></span></div>'
        +'<div class="cpf-gcard-f">'+(pr?'<em class="cpf-gcard-p">-'+esc(String(pr.remises[0]||'Promo').replace(/^-/,''))+'</em>':'')+s.dd.map(function(d){return '<i class="cpf-ddt dd-'+d.toLowerCase()+'">'+d+'</i>'}).join('')+'<span>Le guide →</span></div>'
      +'</button>';
    }).join('')+'</div></div>';
}

/* ─── Les textes par défaut, tirés des données ─── */
function cpfIntroAuto(f){
  var s=cpfStats(f), E=cpfE(f), direct=E.some(function(p){return p.type==='direct'});
  var noms=E.map(function(p){return p.nom});
  var t1=esc(f.nom)+' est une prop firm futures basée '+esc(cpfPays(f))+(f.annee?', lancée en '+f.annee:'')+'. '
    +'Elle propose '+E.length+' formule'+(E.length>1?'s':'')+(noms.length<=5?' ('+esc(cpfListe(noms))+')':'')
    +(s.tailles.length?', en comptes de '+cpfK(s.tailles[0])+(s.tailles.length>1?' à '+cpfK(s.tailles[s.tailles.length-1]):''):'')
    +(direct?', dont des comptes directs, sans évaluation':'')+'.';
  var dd=s.dd.map(function(d){return {EOD:'EOD (fin de journée)',TRAIL:'trailing intraday',STATIC:'statique',INTRADAY:'intraday'}[d]||d});
  var t2='Côté drawdown : '+esc(cpfListe(dd))+'.'+(s.split?' En financé, le profit split le plus courant est '+esc(s.split)+'.':'')
    +(s.min?' Le compte le moins cher démarre à '+cpfUSD(s.min.prix,s.min.prix%1?2:0)+' ('+esc(s.min.p.nom)+' '+cpfK(s.min.l.t)+').':'');
  return '<p>'+t1+'</p><p>'+t2+'</p>';
}
function cpfPourContreAuto(f){
  var P=[],C=[], L=cpfLignesE(f), s=cpfStats(f), F=[];
  cpfFi(f).forEach(function(p){p.tailles.forEach(function(l){F.push({p:p,l:l})})});
  var sty=function(rx){return (f.styles||[]).find(function(x){return rx.test(x.l)})};
  if(L.length&&L.every(function(x){return !(Number(x.l.activation)>0)}))P.push('Aucun frais d’activation pour passer en compte financé');
  else{var a=cpfUniq(L.filter(function(x){return Number(x.l.activation)>0}).map(function(x){return x.l.activation}));if(a.length)C.push('Frais d’activation de '+cpfListe(a.map(function(v){return cpfUSD(v)}))+' sur certaines formules')}
  var sc=cpfUniq(L.filter(function(x){return cpfConstanceCat(x.l)==='aucune'}).map(function(x){return x.p.nom}));
  if(sc.length)P.push('Pas de règle de constance en évaluation'+(sc.length<cpfE(f).length?' sur '+cpfListe(sc):''));
  var st=cpfUniq(L.filter(function(x){return cpfConstanceCat(x.l)==='stricte'}).map(function(x){return x.l.constance+' %'}));
  if(st.length)C.push('Constance stricte en évaluation ('+cpfListe(st)+')');
  if(L.some(function(x){return x.l.jours!=null&&x.l.jours<=1}))P.push('Évaluation validable dès 1 jour de trading');
  var q=cpfUniq(F.filter(function(x){return /quotidien|dès 1 jour|same-day|jour même/i.test(x.l.frequence)}).map(function(x){return x.p.nom}));
  if(q.length)P.push('Payouts quotidiens possibles'+(q.length<cpfFi(f).length?' sur '+cpfListe(q):''));
  if(F.some(function(x){return cpfSplitNum(x.l.split)>=90}))P.push('Profit split de 90 % ou plus');
  else if(F.length&&F.every(function(x){return cpfSplitCat(x.l.split)==='80'}))C.push('Profit split plafonné à 80/20');
  if(s.min&&s.min.prix<=60)P.push('Prix d’entrée bas : dès '+cpfUSD(s.min.prix,s.min.prix%1?2:0));
  if(F.some(function(x){return /buffer/i.test(x.l.buffer)&&!/^aucun/i.test(x.l.buffer)}))C.push('Un buffer à constituer avant certains retraits');
  if(L.some(function(x){return x.l.ddType==='TRAIL'})&&!L.some(function(x){return x.l.ddType!=='TRAIL'}))C.push('Drawdown trailing intraday sur toutes les formules');
  if(F.some(function(x){return x.l.ddType==='TRAIL'})&&L.some(function(x){return x.l.ddType==='EOD'}))C.push('Certaines formules passent en trailing intraday une fois financées');
  var n=sty(/news/i); if(n&&n.s==='ok')P.push('News économiques autorisées'); else if(n&&n.s==='interdit')C.push('Trading des news interdit');
  var b=sty(/bots|algo/i); if(b&&b.s==='interdit')C.push('Bots et algos interdits'); else if(b&&b.s==='ok')P.push('Bots et algos autorisés');
  if(L.some(function(x){return x.l.dll})&&!L.some(function(x){return !x.l.dll}))C.push('Daily Loss Limit sur toutes les formules');
  var t=f.trust||{};
  if(t.note>=4.5)P.push('Très bien notée sur Trustpilot ('+String(t.note).replace('.',',')+'/5'+(t.avis?', '+cpfMille(t.avis)+' avis':'')+')');
  else if(t.note&&t.note<4)C.push('Note Trustpilot moyenne ('+String(t.note).replace('.',',')+'/5)');
  if((f.paysInterdits||[]).length>=80)C.push('Beaucoup de pays exclus ('+f.paysInterdits.length+')');
  return {pour:P.slice(0,6),contre:C.slice(0,6)};
}
function cpfPourQuiAuto(f){
  var L=cpfLignesE(f), R=[], sty=function(rx){return (f.styles||[]).find(function(x){return rx.test(x.l)})};
  if(L.some(function(x){return x.l.ddType==='EOD'&&cpfConstanceCat(x.l)==='aucune'}))R.push('Aux débutants qui veulent un drawdown de fin de journée sans règle de constance');
  if(L.some(function(x){return x.l.jours!=null&&x.l.jours<=2}))R.push('À ceux qui veulent valider leur évaluation vite');
  var sc=sty(/^scalping/i); if(sc&&sc.s==='ok')R.push('Aux scalpeurs ('+(f.scalping||'scalping autorisé').toLowerCase()+')');
  var n=sty(/news/i); if(n&&n.s==='ok')R.push('Aux traders de news');
  var s=cpfStats(f); if(s.min&&s.min.prix<=80)R.push('Aux petits budgets : un premier compte dès '+cpfUSD(s.min.prix,s.min.prix%1?2:0));
  if(cpfE(f).some(function(p){return p.type==='direct'}))R.push('À ceux qui préfèrent un compte direct, sans évaluation');
  var q=cpfUniq([].concat.apply([],cpfFi(f).map(function(p){return p.tailles.filter(function(l){return /quotidien|dès 1 jour|same-day|jour même/i.test(l.frequence)}).map(function(){return p.nom})})));
  if(q.length)R.push('À ceux qui veulent retirer vite : payouts quotidiens sur '+cpfListe(q));
  var dd=cpfUniq(L.map(function(x){return x.l.ddType}));
  if(dd.length>1)R.push('À ceux qui veulent choisir leur type de drawdown ('+dd.join(' ou ')+')');
  if(!R.length)R.push('À tous les profils : compare les formules ci-dessus pour trouver la tienne');
  return R;
}
function cpfFaqAuto(f){
  var s=cpfStats(f), E=cpfE(f), pr=cpfPromoFirme(f), Q=[];
  Q.push(['Quel drawdown utilise '+f.nom+' ?',E.map(function(p){return p.nom+' : '+cpfUniq(p.tailles.map(function(l){return CPF_DD[l.ddType]||l.ddType})).join(', ')}).join(' · ')+'.']);
  if(s.splits.length)Q.push(['Quel est le profit split chez '+f.nom+' ?',cpfFi(f).map(function(p){return p.nom+' : '+cpfUniq(p.tailles.map(function(l){return l.split})).join(' / ')}).join(' · ')+'.']);
  if(s.min){var mx=cpfLignesE(f).reduce(function(m,x){return x.prix!=null&&x.prix>m?x.prix:m},0);
    Q.push(['Combien coûte une évaluation '+f.nom+' ?','De '+cpfUSD(s.min.prix,s.min.prix%1?2:0)+' à '+cpfUSD(mx,mx%1?2:0)+' selon la formule et la taille du compte, hors frais d’activation.'])}
  if(f.comptesMax)Q.push(['Combien de comptes peut-on avoir chez '+f.nom+' ?',f.comptesMax+'.']);
  var sc=(f.styles||[]).find(function(x){return /^scalping/i.test(x.l)});
  if(sc)Q.push(['Le scalping est-il autorisé chez '+f.nom+' ?',(CPF_ETATS[sc.s]||[sc.t])[0]+(f.scalping?' : '+f.scalping:'')+'.']);
  Q.push(['Y a-t-il un code promo '+f.nom+' ?',pr?(pr.code?'Oui : le code '+pr.code:pr.cache?'Oui, une remise est en cours ; son code arrive bientôt sur Minotor':'Oui, une remise sans code')+(pr.remises.length?' ('+pr.remises.join(', ')+')':'')+' sur '+cpfListe(pr.plans)+(pr.fin?', jusqu’au '+pr.fin:'')+'.':'Pas de code officiel en ce moment.']);
  return Q;
}

/* ─── La page ─── */
function cpfGuideHTML(f){
  var g=f.guide||{}, s=cpfStats(f), pr=cpfPromoFirme(f), t=f.trust||{}, E=cpfE(f);
  var etoiles=t.note?'<span class="cpf-stars" style="--n:'+(t.note/5*100).toFixed(0)+'%" aria-hidden="true">★★★★★</span>':'';
  var dd=s.dd.length>1?'Au choix':(s.dd[0]||'—');
  var h='<div class="cpf-g" data-casse="non">'
  +'<div class="cpf-g-hero"><div class="cpf-g-hl">'
    +'<button type="button" class="cpf-back" onclick="cpfAller(\'guides\')">← Guides prop firms</button>'
    +'<h1>'+esc(f.nom)+'</h1>'
    +'<p class="cpf-g-by">Fiche Minotor'+(f.majLe?' · Mis à jour le '+esc(cpfDateFr(f.majLe)):'')+'</p>'
    +'<div class="cpf-g-meta"><span class="cpf-tag">'+cpfDrapeau(f.pays)+' '+esc(f.paysNom||'')+(f.annee?' · '+f.annee:'')+'</span>'
      +(cpfStatsMembres(f)?'<span class="cpf-tag cpf-tag-m" data-tip="Réussite des évaluations chez les membres Minotor">'+cpfStatsMembres(f).reussite+' % de réussite chez les membres</span>':'')
      +(t.note?'<a class="cpf-tp" href="'+esc(cpfUrl(t.url)||'#')+'" target="_blank" rel="noopener"><b>'+String(t.note).replace('.',',')+'</b>'+etoiles+'<span>'+(t.avis?cpfMille(t.avis)+' avis Trustpilot':'Trustpilot')+'</span></a>':'')+'</div>'
    +'<p class="cpf-g-acc">'+(g.accroche?esc(g.accroche):'Toutes les règles de '+esc(f.nom)+' décryptées en français : '+E.length+' formule'+(E.length>1?'s':'')+', drawdown '+esc(s.dd.join(' / ')||'—')+(s.split?', profit split '+esc(cpfSplitCourt(s.split)):'')+'.')+'</p>'
    +'<div class="cpf-g-cta">'
      +(cpfUrl(f.lien||f.site)?'<a class="cpf-btn light" href="'+esc(cpfUrl(f.lien||f.site))+'" target="_blank" rel="noopener" onclick="cpfCompter&&cpfCompter(\'site\',\''+cpfJs(f.id)+'\')">Voir '+esc(f.nom)+' ↗</a>':'')
      +'<button type="button" class="cpf-btn ghost" onclick="cpfComparerFirme(\''+cpfJs(f.id)+'\')">Comparer les prix</button>'
      +(cpfUrl(f.faq)?'<a class="cpf-btn ghost" href="'+esc(cpfUrl(f.faq))+'" target="_blank" rel="noopener">FAQ officielle ↗</a>':'')
    +'</div></div>'
    +'<div class="cpf-g-card">'
      +'<div class="cpf-g-card-h">'+cpfLogo(f,'lg')+'<div>'+(pr
        ?'<span class="cpf-lbl">Code promo</span>'+(pr.code?cpfCode(pr.code,pr.remises[0]):'<b class="cpf-sanscode">'+(pr.cache?'Code à venir':'Remise sans code')+'</b>')
          +'<p><b>'+esc(pr.remises.join(' / '))+'</b> de réduction sur '+esc(pr.tout?'toute la gamme':cpfListe(pr.plans))+(pr.fin?' · jusqu’au '+esc(pr.fin):'')+'</p>'
        :'<span class="cpf-lbl">Code promo</span><p class="cpf-mu">Pas de code officiel en ce moment.</p>')+'</div></div>'
      +'<div class="cpf-g-tiles">'
        +'<div><span>Prix d’entrée</span><b class="vert">'+(s.min?cpfUSD(s.min.prix,s.min.prix%1?2:0):'—')+'</b><small>'+(s.min?esc(s.min.p.nom+' '+cpfK(s.min.l.t))+(cpfPromoActive(s.min.l)&&s.min.l.code?', code '+esc(s.min.l.code):''):'')+'</small></div>'
        +'<div><span>Drawdown</span><b>'+esc(dd)+'</b><small>'+esc(s.dd.map(function(d){return CPF_DD[d]||d}).join(' ou '))+'</small></div>'
        +'<div><span>Profit split</span><b>'+esc(cpfSplitCourt(s.split)||'—')+'</b><small>'+esc(s.splits.length>1?s.splits.length+' variantes selon la formule':'')+'</small></div>'
        +'<div><span>Formules</span><b>'+E.length+'</b><small>'+esc(E.length<=4?E.map(function(p){return p.nom}).join(' · '):E.slice(0,3).map(function(p){return p.nom}).join(' · ')+'…')+'</small></div>'
      +'</div></div>'
  +'</div>'
  +'<div class="cpf-g-body"><aside class="cpf-g-toc" aria-label="Sommaire"><b>Sommaire</b><nav>'
    +CPF_SECTIONS.map(function(x,i){return '<a href="#cpf-s-'+x[0]+'" data-s="'+x[0]+'" onclick="event.preventDefault();cpfAncre(\''+x[0]+'\')"><i>'+('0'+(i+1)).slice(-2)+'</i>'+x[1]+'</a>'}).join('')
    +'</nav><div class="cpf-g-prog"><i></i></div></aside>'
  +'<div class="cpf-g-content">'
    +cpfSecPresentation(f)+cpfSecEvals(f)+cpfSecRegles(f)+cpfSecStyles(f)+cpfSecPlateformes(f)
    +cpfSecCommissions(f)+cpfSecFinance(f)+cpfSecVerdict(f)+cpfSecSavoir(f)+cpfSecFaq(f)
    +'<p class="cpf-g-src">'+esc(f.source||'')+' Les règles des prop firms changent souvent : vérifie toujours sur le site officiel avant d’acheter.</p>'
  +'</div></div></div>';
  return h;
}
function cpfSec(id,n,titre,corps){
  return '<section class="cpf-s" id="cpf-s-'+id+'"><div class="cpf-s-n">'+('0'+n).slice(-2)+' · '+esc(CPF_SECTIONS[n-1][1])+'</div><h2>'+titre+'</h2>'+corps+'</section>';
}
function cpfNomG(f){return '<span class="cpf-or">'+esc(f.nom)+'</span>'}
function cpfTexte(t){return String(t||'').split(/\n{2,}/).map(function(p){return '<p>'+esc(p).replace(/\n/g,'<br>')+'</p>'}).join('')}

function cpfSecPresentation(f){
  var g=f.guide||{}, flux=cpfUniq([].concat.apply([],cpfLignesE(f).map(function(x){return x.l.plateformes||[]}))).map(function(p){return cpfPlateforme(p).nom});
  return cpfSec('presentation',1,'Qu’est-ce que '+cpfNomG(f)+' ?',
    (g.intro?cpfTexte(g.intro):cpfIntroAuto(f))
    +'<div class="cpf-tiles4">'
      +'<div><span>Flux de données</span><b>'+esc(flux.join(', ')||'—')+'</b></div>'
      +'<div><span>Année de création</span><b>'+(f.annee||'—')+'</b></div>'
      +'<div><span>Siège</span><b>'+esc(f.paysNom||'—')+' '+cpfDrapeau(f.pays)+'</b></div>'
      +'<div><span>Comptes max</span><b>'+esc(f.comptesMax||'—')+'</b></div>'
    +'</div>');
}
function cpfOngletsPlans(f,plans,cle,fn){
  var i=Math.min(cpf[cle][f.id]||0,plans.length-1);
  return {i:i,html:plans.length>1?'<div class="cpf-ptabs" role="tablist">'+plans.map(function(p,k){
    return '<button type="button" role="tab" aria-selected="'+(k===i)+'" class="'+(k===i?'on':'')+'" onclick="cpf.'+cle+'[\''+cpfJs(f.id)+'\']='+k+';cpfGuideMaj(\''+fn+'\')"><i class="cpf-pdot c'+(k%6)+'"></i>'+esc(p.nom)+'</button>';
  }).join('')+'</div>':''};
}
function cpfGuideMaj(sec){
  // Dans l'aperçu de l'admin, la fiche affichée est la copie de travail, pas la fiche en ligne.
  var ap=document.querySelector('.cpf-apercu'), f=ap&&typeof cpfAdm!=='undefined'&&cpfAdm.edit?cpfAdm.edit:cpfFirme(cpf.guide);
  var el=(ap||document).querySelector('#cpf-s-'+sec); if(!f||!el)return;
  var tmp=document.createElement('div');
  tmp.innerHTML=sec==='evaluations'?cpfSecEvals(f):cpfSecFinance(f);
  el.replaceWith(tmp.firstChild);
}
function cpfSecEvals(f){
  var E=cpfE(f); if(!E.length)return cpfSec('evaluations',2,'Quels comptes propose '+cpfNomG(f)+' ?','<p class="cpf-mu">Aucune formule renseignée.</p>');
  var all=cpfLignesE(f).map(function(x){return x.prix}).filter(function(x){return x!=null}), gmin=Math.min.apply(null,all), gmax=Math.max.apply(null,all);
  var bars='<div class="cpf-ranges">'+E.map(function(p,k){
    var v=p.tailles.map(cpfPrix).filter(function(x){return x!=null}); if(!v.length)return '';
    var a=Math.min.apply(null,v), b=Math.max.apply(null,v), span=gmax-gmin||1;
    return '<div class="cpf-range"><span><i class="cpf-pdot c'+(k%6)+'"></i>'+esc(p.nom)+'</span><div class="cpf-range-t"><i class="c'+(k%6)+'" style="left:'+((a-gmin)/span*100).toFixed(1)+'%;width:'+Math.max(2,(b-a)/span*100).toFixed(1)+'%"></i></div><b>'+cpfUSD(a)+' – '+cpfUSD(b)+'</b></div>';
  }).join('')+'</div>';
  var T=cpfOngletsPlans(f,E,'gPlan','evaluations'), p=E[T.i], l0=p.tailles[0]||{};
  var cons=l0.constance==null||l0.constance>=100?'aucune règle de constance':'une constance de '+l0.constance+' %';
  var desc=p.avis?esc(p.avis):'La formule <b>'+esc(p.nom)+'</b> utilise un drawdown <b>'+esc((CPF_DD[l0.ddType]||l0.ddType||'').toLowerCase())+'</b>, avec '+cons
    +(l0.jours!=null?' et '+l0.jours+' jour'+(l0.jours>1?'s':'')+' minimum':'')+'. '
    +(Number(l0.activation)>0?'Activation à '+cpfUSD(l0.activation)+' une fois l’évaluation réussie.':'Aucun frais d’activation.')
    +(p.type==='direct'?' Compte direct : pas d’évaluation à passer.':'');
  var promo=p.tailles.some(cpfPromoActive);
  return cpfSec('evaluations',2,'Quels comptes propose '+cpfNomG(f)+' ?',
    '<p>'+E.length+' formule'+(E.length>1?'s':'')+' : elles diffèrent par le type de drawdown, la constance, les limites de contrats et le prix.</p>'
    +bars+T.html
    +'<h3>Comptes '+esc(p.nom)+'</h3><p>'+desc+'</p>'
    +'<div class="cpf-gt"><table><thead><tr><th>Taille</th><th>Constance</th><th>Contrats max</th><th>Drawdown '+esc(l0.ddType||'')+'</th><th>Objectif</th><th>DLL</th><th>Activation</th><th>Prix'+(promo?' avec code':'')+'</th></tr></thead><tbody>'
    +p.tailles.map(function(l){
      return '<tr><td><b>'+cpfK(l.t)+'</b></td><td>'+(l.constance==null||l.constance>=100?'Aucune':l.constance+' %')+(l.jours!=null?' / '+l.jours+' j min':'')+'</td><td>'+esc(l.sizing||'—')+'</td><td>'+cpfUSD(l.dd)+'</td><td>'+cpfUSD(l.objectif)+'</td><td>'+(l.dll?cpfUSD(l.dll):'—')+'</td><td>'+(Number(l.activation)>0?cpfUSD(l.activation):'0 $')+'</td><td>'+cpfPrixHTML(l)+'</td></tr>';
    }).join('')+'</tbody></table></div>');
}
function cpfSecRegles(f){
  var E=cpfE(f), s=cpfStats(f), F=[];
  cpfFi(f).forEach(function(p){p.tailles.forEach(function(l){F.push(l)})});
  var dd='<p>'+esc(f.nom)+' utilise '+(s.dd.length>1?s.dd.length+' types de drawdown en évaluation, selon la formule :':'un drawdown '+esc((CPF_DD[s.dd[0]]||'').toLowerCase())+' en évaluation :')+'</p><ul class="cpf-ul">'
    +s.dd.map(function(d){return '<li><b>'+esc(CPF_DD[d]||d)+'</b> : '+esc(CPF_DD_TXT[d]||'')+'</li>'}).join('')+'</ul>';
  var cartes='<div class="cpf-ddg">'+E.slice(0,6).map(function(p,k){
    var mx=Math.max.apply(null,p.tailles.map(function(l){return Math.max(l.dd||0,l.objectif||0)}))||1;
    return '<div class="cpf-ddc"><b><i class="cpf-pdot c'+(k%6)+'"></i>'+esc(p.nom)+'<em>objectif vs DD</em></b>'+p.tailles.map(function(l){
      var r=l.dd&&l.objectif?(l.objectif/l.dd):null;
      return '<div class="cpf-ddr"><span>'+cpfK(l.t)+(r?'<em>1 : '+(r%1?r.toFixed(1).replace('.',','):r)+'</em>':'')+'</span>'
        +'<div><i class="r" style="width:'+((l.dd||0)/mx*100).toFixed(0)+'%"></i><small>'+cpfUSD(l.dd)+'</small></div>'
        +'<div><i class="g" style="width:'+((l.objectif||0)/mx*100).toFixed(0)+'%"></i><small>'+(l.objectif!=null?cpfUSD(l.objectif):'—')+'</small></div></div>';
    }).join('')+'</div>';
  }).join('')+'</div><p class="cpf-note">Le ratio 1 : 1,5 signifie que l’objectif vaut 1,5 fois le drawdown : plus il est élevé, plus la marge d’erreur est réduite.</p>';
  var anneaux='<div class="cpf-rings">'+E.slice(0,6).map(function(p,k){
    var l=p.tailles[0]||{}, c=l.constance, aucune=c==null||c>=100;
    var C=2*Math.PI*26, o=aucune?C:C*(1-c/100);
    return '<div class="cpf-rc"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="26" class="tr"/><circle cx="32" cy="32" r="26" class="fi c'+(k%6)+'" stroke-dasharray="'+C.toFixed(1)+'" stroke-dashoffset="'+o.toFixed(1)+'"/></svg>'
      +'<b>'+(aucune?'—':c+'%')+'</b><span>'+esc(p.nom)+'</span><small>'+(aucune?'Aucune constance':(l.jours!=null?l.jours+' jours min':''))+'</small></div>';
  }).join('')+'</div>';
  var news=(f.styles||[]).find(function(x){return /news/i.test(x.l)}), fnews=cpfUniq(F.map(function(l){return l.news}));
  var newsH=(news?'<div class="cpf-alert '+(CPF_ETATS[news.s]||['','warn'])[1]+'"><b>'+esc(news.l)+' : '+esc(news.t||(CPF_ETATS[news.s]||[''])[0])+'</b>'+(news.d?'<p>'+esc(news.d)+'</p>':'')+'</div>':'')
    +(fnews.length?'<p>En compte financé : '+esc(fnews.join(' · '))+'.</p>':'');
  return cpfSec('regles',3,'Quelles sont les règles de trading chez '+cpfNomG(f)+' ?',
    '<h3>Quel drawdown applique '+esc(f.nom)+' ?</h3>'+dd+cartes
    +'<h3>Y a-t-il une règle de constance ?</h3><p>La constance limite la part d’une seule journée dans le profit total : au-delà, il faut continuer à trader pour diluer cette journée.</p>'+anneaux
    +'<h3>Peut-on trader les news ?</h3>'+(newsH||'<p class="cpf-mu">Non renseigné.</p>')
    +'<h3>Quels sont les horaires ?</h3><p>'+(f.flat?'Toutes les positions doivent être clôturées avant <b>'+esc(f.flat)+'</b> (heure de Paris), du lundi au vendredi. Aucune position ne passe le week-end.':'Positions à clôturer avant la fermeture du marché.')+'</p>'
    +'<h3>Combien de comptes peut-on avoir ?</h3><div class="cpf-chipline"><span>Comptes simultanés</span><b>'+esc(f.comptesMax||'—')+'</b></div>');
}
function cpfSecStyles(f){
  var S=f.styles||[]; if(!S.length)return cpfSec('styles',4,'Quels styles de trading sont autorisés ?','<p class="cpf-mu">Non renseigné.</p>');
  return cpfSec('styles',4,'Quels styles de trading sont <span class="cpf-or">autorisés</span> chez '+esc(f.nom)+' ?',
    S.map(function(x){
      var e=CPF_ETATS[x.s]||['?','warn'], d=x.d||(/^scalping/i.test(x.l)&&f.scalping?f.scalping+'.':'');
      return '<div class="cpf-style"><div><b>'+esc(x.l)+'</b><span class="cpf-pill '+e[1]+'">'+esc(x.t||e[0])+'</span></div>'+(d?'<p>'+esc(d)+'</p>':'')+'</div>';
    }).join('')
    +'<h3>Récapitulatif</h3><div class="cpf-recap">'+S.map(function(x){var e=CPF_ETATS[x.s]||['?','warn'];
      return '<div class="'+e[1]+'"><i>'+(e[1]==='ok'?'✓':e[1]==='bad'?'×':'!')+'</i><span>'+esc(x.l)+'<small>'+esc(x.t||e[0])+'</small></span></div>'}).join('')+'</div>');
}
function cpfSecPlateformes(f){
  var L=cpfLignesE(f), flux=cpfUniq([].concat.apply([],L.map(function(x){return x.l.plateformes||[]})));
  var lic=cpfUniq(L.map(function(x){return x.l.licence}));
  return cpfSec('plateformes',5,'Quelles <span class="cpf-or">plateformes</span> propose '+esc(f.nom)+' ?',
    '<h3>Flux de données</h3><div class="cpf-pgrid">'+flux.map(function(id){var p=cpfPlateforme(id);
      return '<div>'+cpfPlatLogos([id])+'<b>'+esc(p.nom)+'</b><span class="cpf-pill info">Flux de données</span></div>'}).join('')+'</div>'
    +'<h3>Plateformes fournies</h3>'+(lic.length?'<div class="cpf-pgrid lic">'+lic.map(function(t){return '<div><b>'+esc(t)+'</b><span class="cpf-pill ok">Licence gratuite</span></div>'}).join('')+'</div>':'<p class="cpf-mu">Aucune licence de plateforme fournie.</p>'));
}
function cpfSecCommissions(f){
  var C=f.commissions||[], L=cpfLignesE(f);
  var mx=C.reduce(function(m,c){return Math.max(m,c.p||0)},0)||1;
  var tailles=cpfUniq(L.map(function(x){return x.l.t})).sort(function(a,b){return a-b});
  var lim='<div class="cpf-gt"><table><thead><tr><th>Taille</th><th>Contrats max en évaluation</th></tr></thead><tbody>'+tailles.map(function(t){
    return '<tr><td><b>'+cpfK(t)+'</b></td><td>'+esc(cpfUniq(L.filter(function(x){return x.l.t===t}).map(function(x){return x.l.sizing})).join(' · ')||'—')+'</td></tr>'}).join('')+'</tbody></table></div>';
  return cpfSec('commissions',6,'Quelles <span class="cpf-or">commissions</span> chez '+esc(f.nom)+' ?',
    (C.length?'<p>Commission par contrat pour un aller-retour complet (ouverture et fermeture), frais d’exchange inclus.</p><div class="cpf-comm">'+C.map(function(c){
      return '<div><span>'+esc(c.c)+'</span><b>'+cpfUSD(c.p,2)+'</b>'+(c.s?'<small>'+esc(c.s)+'</small>':'')+'<i style="width:'+((c.p||0)/mx*100).toFixed(0)+'%"></i></div>'}).join('')+'</div>'
      :'<p class="cpf-mu">Commissions non renseignées.</p>')
    +'<h3>Combien de contrats peut-on trader ?</h3>'+lim);
}
function cpfSecFinance(f){
  var F=cpfFi(f); if(!F.length)return cpfSec('finance',7,'Comment fonctionnent les payouts ?','<p class="cpf-mu">Non renseigné.</p>');
  var L=cpfLignesE(f), act=L.every(function(x){return !(Number(x.l.activation)>0)});
  var T=cpfOngletsPlans(f,F,'gFin','finance'), p=F[T.i], l=p.tailles[0]||{};
  var etapes='<div class="cpf-steps">'+[['Évaluation','Atteindre l’objectif'],['Activation',act?'Aucun frais':'Frais selon la formule'],['Trading','Compte financé'],['Payout',l.frequence||'Selon la formule']].map(function(x,i){
    return '<div><i>'+(i+1)+'</i><b>'+esc(x[0])+'</b><span>'+esc(x[1])+'</span></div>'}).join('<em>›</em>')+'</div>';
  var durci=l.ddType==='TRAIL'&&L.some(function(x){return x.l.ddType==='EOD'});
  var tuiles=[['Fréquence',l.frequence],['Buffer / jours',l.buffer],['Payout cap',l.cap],['Drawdown financé',(CPF_DD[l.ddType]||l.ddType||'')+(l.dd?' · '+cpfUSD(l.dd):'')],
    ['Profit split',l.split],['Cohérence',l.coherence],['DLL financé',l.dll],['Sizing',l.sizing],['News',l.news],['Modèle',CPF_MODELES[l.modele]||l.modele]];
  return cpfSec('finance',7,'Comment fonctionnent les <span class="cpf-or">payouts</span> chez '+esc(f.nom)+' ?',
    etapes+T.html
    +'<h3>'+esc(p.nom)+' en financé</h3>'
    +'<div class="cpf-ftiles">'+tuiles.filter(function(x){return x[1]}).map(function(x){return '<div><span>'+esc(x[0])+'</span><b>'+esc(x[1])+'</b></div>'}).join('')+'</div>'
    +(durci?'<div class="cpf-alert bad"><b>Drawdown trailing intraday en financé</b><p>Même si l’évaluation se passe en EOD, ce compte financé applique un drawdown qui suit le plus haut en temps réel.</p></div>':'')
    +(p.tailles.length>1?'<div class="cpf-gt"><table><thead><tr><th>Taille</th><th>Drawdown</th><th>Cohérence</th><th>Profit split</th><th>Payout cap</th><th>Buffer</th></tr></thead><tbody>'+p.tailles.map(function(x){
      return '<tr><td><b>'+cpfK(x.t)+'</b></td><td>'+esc(x.ddType||'')+' '+cpfUSD(x.dd)+'</td><td>'+esc(x.coherence||'—')+'</td><td>'+esc(x.split||'—')+'</td><td>'+esc(x.cap||'—')+'</td><td>'+esc(x.buffer||'—')+'</td></tr>'}).join('')+'</tbody></table></div>':''));
}
/* Ce que vivent les membres Minotor sur cette firme (publié par l'admin, firmes/_stats). */
function cpfStatsMembres(f){var S=cpf.stats&&cpf.stats.firmes;return S&&S[f.id]||null}
function cpfMembresHTML(f){
  var m=cpfStatsMembres(f); if(!m)return '';
  return '<h3>Chez les membres Minotor</h3><div class="cpf-tiles4 cpf-membres">'
    +'<div><span>Réussite des évaluations</span><b class="vert">'+m.reussite+' %</b><small>sur '+m.evals+' évaluation'+(m.evals>1?'s terminées':' terminée')+'</small></div>'
    +'<div><span>Comptes suivis</span><b>'+m.comptes+'</b><small>par '+m.membres+' membre'+(m.membres>1?'s':'')+'</small></div>'
    +'<div><span>Payout moyen</span><b>'+(m.payMoy!=null?cpfUSD(m.payMoy):'—')+'</b><small>'+(m.nPay?m.nPay+(m.nPay>1?' payouts déclarés':' payout déclaré'):'pas encore de payout')+'</small></div>'
    +'<div><span>Temps pour passer</span><b>'+(m.jPasse!=null?m.jPasse+' j':'—')+'</b><small>en moyenne</small></div></div>'
    +'<p class="cpf-note">Calculé sur les comptes que les membres suivent dans Minotor, sans aucune donnée personnelle'+(cpf.stats.le?', mis à jour le '+esc(cpfDateFr(cpf.stats.le)):'')+'.</p>';
}
function cpfSecVerdict(f){
  var g=f.guide||{}, A=cpfPourContreAuto(f);
  var pour=(g.pour&&g.pour.length)?g.pour:A.pour, contre=(g.contre&&g.contre.length)?g.contre:A.contre;
  var qui=g.pourQui?cpfTexte(g.pourQui):'<ul class="cpf-ul">'+cpfPourQuiAuto(f).map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul>';
  var notes=cpfE(f).filter(function(p){return p.note!=null&&p.note!==''}).sort(function(a,b){return b.note-a.note});
  return cpfSec('verdict',8,'Avis '+esc(f.nom)+' : notre <span class="cpf-or">verdict</span>',
    '<div class="cpf-pc"><div class="ok"><b>Points forts</b><ul>'+pour.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul></div>'
    +'<div class="bad"><b>Points faibles</b><ul>'+(contre.length?contre.map(function(x){return '<li>'+esc(x)+'</li>'}).join(''):'<li>Rien de bloquant relevé dans les données.</li>')+'</ul></div></div>'
    +cpfMembresHTML(f)
    +'<h3>À qui s’adresse '+esc(f.nom)+' ?</h3>'+qui
    +'<h3>Notre note & avis</h3>'+(notes.length?'<div class="cpf-notes">'+notes.map(function(p,i){
      return '<div>'+cpfAnneau(p.note,'lg')+'<span><b>'+esc(p.nom)+(i===0&&notes.length>1?' <em>Notre préféré</em>':'')+'</b>'+(p.avis?'<p>'+esc(p.avis)+'</p>':'')+'<i class="'+(p.note>=8?'haut':p.note>=6?'moyen':'bas')+'" style="width:'+(p.note*10)+'%"></i></span></div>'}).join('')+'</div>'
      :'<p class="cpf-mu">Les notes Minotor de ces formules arrivent bientôt.</p>'));
}
function cpfSecSavoir(f){
  var g=f.guide||{}, pr=cpfPromoFirme(f), P=f.paysInterdits||[];
  return cpfSec('savoir',9,'Ce qu’il faut <span class="cpf-or">savoir</span> avant de s’inscrire chez '+esc(f.nom),
    '<h3>Promotions</h3>'+(pr?'<div class="cpf-alert info"><b>Promo en cours</b><p>'+esc(pr.remises.join(' / '))+' sur '+esc(pr.tout?'toute la gamme':cpfListe(pr.plans))+(pr.code?' avec le code '+esc(pr.codes.join(', ')):pr.cache?' (code à venir)':' (sans code)')+(pr.fin?', jusqu’au '+esc(pr.fin):'')+'.</p></div>':'<p class="cpf-mu">Pas de promo officielle en ce moment.</p>')
    +((f.support||[]).length?'<h3>Support</h3><div class="cpf-sup">'+f.support.map(function(s){return '<a href="'+esc(cpfUrl(s.u)||'#')+'" target="_blank" rel="noopener"><b>'+esc(s.l)+'</b><span>↗</span></a>'}).join('')+'</div>':'')
    +(f.inactivite?'<h3>Que se passe-t-il en cas d’inactivité ?</h3><p>'+esc(f.inactivite)+'.</p>':'')
    +((g.majs||[]).length?'<h3>Mises à jour récentes</h3><ul class="cpf-ul">'+g.majs.map(function(m){return '<li><b>'+esc(m.d?cpfDateFr(m.d):'')+'</b> '+esc(m.t)+'</li>'}).join('')+'</ul>':'')
    +'<h3>Quels pays sont exclus ?</h3>'+(P.length?'<p>'+esc(f.nom)+' n’accepte pas les traders de '+P.length+' pays et régions. Tape le tien pour vérifier :</p>'
      +'<label class="cpf-search cpf-pays-s"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5 14 14"/></svg><input type="text" enterkeyhint="search" autocomplete="off" spellcheck="false" placeholder="Chercher un pays…" oninput="cpfPaysFiltre(this.value)"><i id="cpf-pays-n">'+P.length+' pays</i></label>'
      +'<ul class="cpf-pays" id="cpf-pays">'+P.map(function(x){return '<li>'+(cpfDrapeau(cpfCodePays(x))||'<i class="cpf-flag vide"></i>')+'<span>'+esc(x)+'</span></li>'}).join('')+'</ul>'
      :'<p class="cpf-mu">Liste non renseignée : vérifie sur le site officiel.</p>'));
}
function cpfPaysFiltre(q){
  q=String(q||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
  var n=0;document.querySelectorAll('#cpf-pays li').forEach(function(li){
    var ok=!q||li.textContent.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').indexOf(q)>=0;li.style.display=ok?'':'none';if(ok)n++});
  var e=document.getElementById('cpf-pays-n');if(e)e.textContent=n+' pays';
}
function cpfSecFaq(f){
  var g=f.guide||{}, Q=(g.faq||[]).map(function(x){return [x.q,x.r]}).concat(cpfFaqAuto(f));
  return cpfSec('faq',10,'Foire aux questions '+cpfNomG(f),
    '<div class="cpf-faq">'+Q.map(function(x){return '<details><summary>'+esc(x[0])+'<i aria-hidden="true">+</i></summary><p>'+esc(x[1])+'</p></details>'}).join('')+'</div>');
}

/* ─── Sommaire : ancre et suivi de lecture ─── */
function cpfAncre(id){
  var el=document.getElementById('cpf-s-'+id); if(!el)return;
  window.scrollTo({top:el.getBoundingClientRect().top+window.scrollY-90,behavior:'smooth'});
}
function cpfComparerFirme(id){
  cpf.onglet='eval'; cpf.f.eval={firmes:[id]}; cpf.preset=''; cpf.q=''; cpfAller('liste');
}
function cpfGuideSuivi(){
  if(typeof currentView==='undefined'||currentView!=='comparateur'||cpf.vue!=='guide')return;
  var act='', S=document.querySelectorAll('#cpf-host .cpf-s');
  S.forEach(function(s){if(s.getBoundingClientRect().top<160)act=s.id.slice(6)});
  if(!act&&S[0])act=S[0].id.slice(6);
  document.querySelectorAll('#cpf-host .cpf-g-toc a').forEach(function(a){a.classList.toggle('on',a.dataset.s===act)});
  var c=document.querySelector('#cpf-host .cpf-g-content'), bar=document.querySelector('#cpf-host .cpf-g-prog i');
  if(c&&bar){var r=c.getBoundingClientRect(), t=Math.min(1,Math.max(0,(160-r.top)/Math.max(1,r.height-innerHeight*.6)));bar.style.width=(t*100).toFixed(1)+'%'}
}
function cpfGuideApres(){cpfGuideSuivi()}
window.addEventListener('scroll',function(){if(cpf.vue==='guide')requestAnimationFrame(cpfGuideSuivi)},{passive:true});
