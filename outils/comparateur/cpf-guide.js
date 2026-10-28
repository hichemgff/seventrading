/* ═══ GUIDES : une page par firme, construite depuis ses données ═══
   Tout ce qui est chiffré (prix, drawdowns, constance, payouts, commissions,
   pays) se lit dans la fiche de la firme. Les textes (présentation, points
   forts et faibles, à qui elle s'adresse, FAQ, mises à jour) se règlent dans
   l'admin ; tant qu'ils sont vides, la page écrit une version factuelle
   tirée des données. */
var CPF_SECTIONS=[
  ['presentation','En bref'],['evaluations','Les formules'],['regles','Les règles'],
  ['styles','Styles de trading'],['plateformes','Plateformes'],['commissions','Frais et contrats'],
  ['finance','Le compte financé'],['verdict','Notre avis'],['savoir','Bon à savoir'],['faq','Questions']
];
// Un texte des données qui finit une phrase : son point, s'il ne l'a pas déjà (« 1:1. » ne devient pas « 1:1.. »).
function cpfPt(t){t=String(t||'').trim();return /[.!?…]$/.test(t)?t:t+'.'}
/* Sous chaque titre de section, une phrase qui dit ce qu'on y trouve ; et son icône au trait. */
var CPF_SOUS={
  presentation:'Qui est {f}, d’où elle vient et ce qu’elle propose.',evaluations:'Chaque formule, taille par taille, aux prix d’aujourd’hui.',
  regles:'Drawdown, constance, news, horaires : ce qui peut te coûter le compte.',styles:'Ce que tu as le droit de faire, et ce qui est surveillé.',
  plateformes:'Où tu trades, et ce qui t’est fourni.',commissions:'Ce que coûte un aller-retour, et combien de contrats tu peux prendre.',
  finance:'Du compte validé au premier payout.',verdict:'Points forts, points faibles et nos notes.',
  savoir:'Promos, support, inactivité et pays exclus.',faq:'Les réponses courtes aux questions qu’on nous pose.'
};
var CPF_SIC={
  presentation:'<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/>',evaluations:'<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M4 10h16M9 5v14"/>',
  regles:'<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/>',styles:'<path d="M4 17l5-5 4 4 7-8"/><path d="M15 8h5v5"/>',
  plateformes:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',commissions:'<circle cx="12" cy="12" r="8.5"/><path d="M14.5 9.5c-.6-.9-1.5-1.3-2.5-1.3-1.5 0-2.6.8-2.6 1.9 0 2.7 5.2 1.3 5.2 4 0 1.1-1.1 1.9-2.6 1.9-1.1 0-2-.4-2.6-1.3M12 6.5v1.7M12 15.8v1.7"/>',
  finance:'<path d="M4 19h16M6 16V10M10 16V7M14 16v-4M18 16V5"/>',verdict:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  savoir:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',faq:'<path d="M5 5h14v10H9l-4 4z"/><path d="M10 9.5a2 2 0 1 1 2.8 1.8c-.5.2-.8.7-.8 1.2M12 14h.01"/>'
};
var CPF_DD_TXT={
  EOD:'Le drawdown ne se recalcule qu’à la clôture de la séance : un gain latent en cours de journée ne remonte pas le seuil de liquidation, seul le résultat de fin de journée compte.',
  TRAIL:'Le seuil suit ton plus haut en temps réel pendant la séance, gains latents compris. Un trade qui monte puis revient fait monter le seuil pour de bon : c’est le type le plus exigeant.',
  BALANCE:'Le seuil suit ton plus haut solde clôturé : il monte quand tu fermes un trade à un nouveau plus haut, jamais avec un gain latent. Il ne redescend pas et, chez la plupart des firmes, il se fige au solde de départ une fois ce gain atteint. C’est le trailing de la plupart des prop firms de forex (« balance-based »).',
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

/* Le score Minotor d'une firme, en chiffre entier : la moyenne des scores de ses formules d'évaluation (cpfScoreFirme de
   cpf.js) ; celui d'une formule, la moyenne de ses tailles. */
function cpfNoteFirme(f){var v=typeof cpfScoreFirme==='function'?cpfScoreFirme(f):null;return v==null?null:Math.round(v)}
function cpfNoteFormule(f,p){var v=typeof cpfScoreFormule==='function'?cpfScoreFormule(f,p):null;return v==null?null:Math.round(v)}
function cpfCouleur(f){return window.jdFirmeCouleur?jdFirmeCouleur(f.nom):'#D4AF37'}
var CPF_GFILTRES=[['tout','Toutes'],['promo','Promo en cours'],['eod','Drawdown EOD'],['sansact','Sans activation'],['direct','Comptes directs']];
// Les filtres de la bibliothèque : le marché d'abord (futures, forex et CFD, crypto : ceux des firmes du comparateur du mode).
function cpfGFiltres(){var M=cpfMarchesDe(cpfFirmesMode());return M.length>1?[['tout','Toutes']].concat(CPF_MARCHES.filter(function(x){return M.indexOf(x[0])>=0})).concat(CPF_GFILTRES.slice(1)):CPF_GFILTRES}
/* La bibliothèque des guides : une carte par firme, à sa couleur, avec ce qu'elle fait de mieux. */
function cpfGuidesHTML(){
  var tests={tout:function(){return true},promo:function(f){return !!cpfPromoFirme(f)},eod:function(f){return cpfStats(f).dd.indexOf('EOD')>=0},
    sansact:function(f){var L=cpfLignesE(f);return L.length&&L.every(function(x){return !(Number(x.l.activation)>0)})},direct:function(f){return cpfE(f).some(function(p){return p.type==='direct'})},
    futures:function(f){return cpfFutures(f)},forex:function(f){return cpfForex(f)},crypto:function(f){return cpfCrypto(f)}};
  // Seulement les firmes du comparateur du mode : en Swing, celles qui gardent la nuit ; en Scalping, toutes (sauf le swing seul).
  if(typeof cpfSwingInit==='function')cpfSwingInit();
  var GF=cpfGFiltres();if(!GF.some(function(x){return x[0]===cpf.gf}))cpf.gf='tout';
  var T=cpfFirmesMode(), F=T.filter(tests[cpf.gf]||tests.tout);
  var cle={pop:function(f){return -cpfPop(f)},nom:function(f){return f.nom.toLowerCase()},prix:function(f){var m=cpfStats(f).min;return m?m.prix:1e9},note:function(f){var n=cpfScoreFirme(f);return n==null?99:-n}}[cpf.gt]||function(f){return f.nom};
  F=F.slice().sort(function(a,b){var x=cle(a),y=cle(b);return x<y?-1:x>y?1:0});
  return '<div class="cpx-gl" data-casse="non">'
    +'<div class="cpx-hero cpx-gl-hero"><div class="cpx-hero-t"><span class="cpx-eye">Guides Minotor</span><h1>Chaque prop firm, lue <em>à la loupe</em>.</h1>'
      +'<p>'+(cpf.swing?'Les prop firms qui gardent ta position la nuit, en futures, en forex et en crypto : ':'Formules, drawdown, constance, payouts, frais et pays exclus : ')+T.length+' guides tirés des fiches que nous tenons à jour.</p></div></div>'
    +'<div class="cpx-gl-bar"><div class="cpx-chips">'+GF.map(function(x){var n=T.filter(tests[x[0]]).length;
        return '<button type="button" class="cpx-ch'+(cpf.gf===x[0]?' on':'')+'" aria-pressed="'+(cpf.gf===x[0])+'" onclick="cpf.gf=\''+x[0]+'\';renderComparateur()">'+esc(x[1])+'<i>'+n+'</i></button>'}).join('')+'</div>'
      +'<div class="cpx-vues txt" role="group" aria-label="Trier les guides">'+[['note','Score Minotor'],['pop','Popularité'],['nom','A → Z'],['prix','Prix d’entrée']].map(function(x){
        return '<button type="button" class="'+(cpf.gt===x[0]?'on':'')+'" aria-pressed="'+(cpf.gt===x[0])+'" onclick="cpf.gt=\''+x[0]+'\';renderComparateur()">'+x[1]+'</button>'}).join('')+'</div></div>'
    +'<div class="cpx-gl-g">'+F.map(function(f){
      var s=cpfStats(f), pr=cpfPromoFirme(f), nE=cpfE(f).length, A=cpfPourContreAuto(f), g=cpfGuideTxt(f), pour=(g.pour&&g.pour[0])||A.pour[0]||'', note=cpfNoteFirme(f), m=cpfStatsMembres(f);
      return '<button type="button" class="cpx-gc" style="--fc:'+esc(cpfCouleur(f))+'" onclick="cpfAller(\'guide\',\''+cpfJs(f.id)+'\')">'
        +(f.logo?'<img class="cpx-gc-wm" src="'+esc(f.logo)+'" alt="" aria-hidden="true" loading="lazy">':'')
        +'<div class="cpx-gc-h">'+cpfLogo(f,'md')+(pr?'<em class="cpx-gc-p">'+esc(String(pr.remises[0]||'Promo').replace(/^-/,'').replace(/^(\d+)\s*%/,'−$1 %'))+'</em>':'')+'</div>'
        +'<h3>'+esc(f.nom)+'</h3><small class="cpx-gc-o">'+cpfDrapeau(f.pays)+esc((f.paysNom||'')+(f.annee?' · depuis '+f.annee:''))+'</small>'
        +(pour?'<p class="cpx-gc-v">'+cpxIc('ok')+esc(pour)+'</p>':'')
        +'<div class="cpx-gc-s"><span><i>Dès</i><b>'+(s.min?cpfUSD(s.min.prix,s.min.prix%1?2:0):'—')+'</b></span>'
          +'<span><i>Formules</i><b>'+nE+'</b></span>'
          +'<span><i>'+(m?'Réussite membres':note!=null?'Score Minotor':'Trustpilot')+'</i><b>'+(m?m.reussite+' %':note!=null?String(note).replace('.',',')+'<small>/10</small>':(f.trust&&f.trust.note?String(f.trust.note).replace('.',','):'—'))+'</b></span></div>'
        +'<div class="cpx-gc-f"><span class="cpx-gc-dd">'+s.dd.map(function(d){return '<i class="cpf-ddt dd-'+d.toLowerCase()+'">'+d+'</i>'}).join('')+'</span><span class="cpx-lien">Lire le guide '+cpxIc('fleche')+'</span></div>'
      +'</button>';
    }).join('')+'</div></div>';
}

/* ─── Les textes par défaut, tirés des données ─── */
function cpfIntroAuto(f){
  var s=cpfStats(f), E=cpfE(f), direct=E.some(function(p){return p.type==='direct'});
  var noms=E.map(function(p){return p.nom});
  var t1=esc(f.nom)+' est une prop firm '+({forex:'de forex et de CFD',crypto:'de crypto'}[cpfMarcheDe(f)]||'de futures')+' basée '+esc(cpfPays(f))+(f.annee?', lancée en '+f.annee:'')+'. '
    +'Elle propose '+E.length+' formule'+(E.length>1?'s':'')+(noms.length<=5?' ('+esc(cpfListe(noms))+')':'')
    +(s.tailles.length?', en comptes de '+cpfK(s.tailles[0])+(s.tailles.length>1?' à '+cpfK(s.tailles[s.tailles.length-1]):''):'')
    +(direct?', dont des comptes directs, sans évaluation':'')+'.';
  var dd=s.dd.map(function(d){return {EOD:'EOD (fin de journée)',TRAIL:'trailing intraday',BALANCE:'trailing sur le solde',STATIC:'statique',INTRADAY:'intraday'}[d]||d});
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
  if(L.some(function(x){return x.l.ddType==='BALANCE'})&&!L.some(function(x){return x.l.ddType!=='BALANCE'}))C.push('Drawdown trailing sur le solde sur toutes les formules : chaque trade clôturé à un nouveau plus haut le remonte');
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
  if(sc)Q.push(['Le scalping est-il autorisé chez '+f.nom+' ?',cpfPt((CPF_ETATS[sc.s]||[sc.t])[0]+(f.scalping?' : '+f.scalping:''))]);
  Q.push(['Y a-t-il un code promo '+f.nom+' ?',pr?(pr.code?'Oui : le code '+pr.code:pr.cache?'Oui, une remise est en cours ; son code arrive bientôt sur Minotor':'Oui, une remise sans code')+(pr.remises.length?' ('+pr.remises.join(', ')+')':'')+' sur '+cpfListe(pr.plans)+(pr.fin?', jusqu’au '+pr.fin:'')+'.':'Pas de code officiel en ce moment.']);
  return Q;
}

/* ─── La page ───
   Un bandeau vivant à la couleur de la firme (aurore, logo cerclé, score Minotor en anneau,
   ticket du code promo), l'essentiel en six tuiles à icône dont les chiffres montent, une
   navigation qui suit la lecture, puis dix sections qui apparaissent au défilement, chacune
   avec ses graphiques : cartes des formules, tuiles par taille, drawdown dessiné, horloge de
   clôture, frise du financé, notes en anneaux… Rien ne bouge en mouvement réduit. */
var CPX_PC=['#1D7443','#A58BFF','#F0B44C','#5B9DFF','#FF6FB1','#4FD1E8'];
var CPX_GI={
  prix:'<circle cx="12" cy="12" r="8.5"/><path d="M14.5 9.5c-.6-.9-1.5-1.3-2.5-1.3-1.5 0-2.6.8-2.6 1.9 0 2.7 5.2 1.3 5.2 4 0 1.1-1.1 1.9-2.6 1.9-1.1 0-2-.4-2.6-1.3M12 6.5v1.7M12 15.8v1.7"/>',
  dd:'<path d="M3 6l5 5 4-3 5 6 4-3"/><path d="M3 19h18" stroke-dasharray="2 3"/>',
  split:'<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5V12l6 6"/>',
  formules:'<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  payout:'<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 9.5v5M18 9.5v5"/>',
  comptes:'<rect x="4" y="7" width="13" height="11" rx="2"/><path d="M8 4h10a2 2 0 0 1 2 2v9"/>',
  flux:'<path d="M4 12h3l2-6 4 12 2-6h5"/>',
  annee:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  siege:'<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
  tailles:'<path d="M4 18h16M6 18v-4M10 18V9M14 18v-6M18 18V5"/>',
  horloge:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>',
  news:'<path d="M5 5h11v14H6a1 1 0 0 1-1-1z"/><path d="M16 9h3v9a1 1 0 0 1-2 0M8 9h5M8 12.5h5M8 16h3"/>',
  ok:'<path d="M5 12.5l4.5 4.5L19 7.5"/>', x:'<path d="M7 7l10 10M17 7L7 17"/>', warn:'<path d="M12 7v6M12 16.5h.01"/>',
  eval:'<path d="M12 3l2.4 5 5.6.8-4 3.9.9 5.5L12 15.6 7.1 18.2l.9-5.5-4-3.9 5.6-.8z"/>',
  act:'<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  trade:'<path d="M4 17l5-5 4 4 7-8"/><path d="M15 8h5v5"/>',
  pour:'<circle cx="12" cy="8" r="3.5"/><path d="M5 20c.8-3.8 3.6-6 7-6s6.2 2.2 7 6"/>',
  promo:'<path d="M4 12V5a1 1 0 0 1 1-1h7l8 8-8 8z"/><circle cx="8.5" cy="8.5" r="1.3"/>',
  aide:'<circle cx="12" cy="12" r="8.5"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.5M12 16.5h.01"/>',
  monde:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.6 3.6 5.4 3.6 8.5s-1.1 5.9-3.6 8.5c-2.5-2.6-3.6-5.4-3.6-8.5s1.1-5.9 3.6-8.5z"/>',
  sommeil:'<path d="M19 14.5A7.5 7.5 0 1 1 9.5 5a6 6 0 0 0 9.5 9.5z"/>',
  lune:'<path d="M19 14.5A7.5 7.5 0 1 1 9.5 5a6 6 0 0 0 9.5 9.5z"/>', cal:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>'
};
function cpxGI(k,cls){return '<svg class="cpx-gi '+(cls||'')+'" viewBox="0 0 24 24" aria-hidden="true">'+(CPX_GI[k]||'')+'</svg>'}
/* Un chiffre qui monte de 0 à sa valeur quand il paraît (data-cpt). */
function cpxCpt(v,usd,dec){
  if(v==null||isNaN(v))return '—';
  dec=dec==null?(usd&&v%1?2:0):dec;
  return '<span class="cpx-cpt" data-cpt="'+v+'" data-u="'+(usd?1:0)+'" data-d="'+dec+'">'+(usd?cpfUSD(v,dec):cpxNbD(v,dec))+'</span>';
}
function cpxNbD(v,d){return Number(v).toLocaleString('fr-FR',{minimumFractionDigits:d||0,maximumFractionDigits:d||0})}
/* Un anneau qui se remplit (part de 0 à 1). */
function cpxAnneauSVG(part,r,cls){
  var C=2*Math.PI*r, o=C*(1-Math.max(0,Math.min(1,part)));
  return '<svg viewBox="0 0 '+(2*r+12)+' '+(2*r+12)+'" class="'+(cls||'')+'" aria-hidden="true"><circle cx="'+(r+6)+'" cy="'+(r+6)+'" r="'+r+'" class="tr"/>'
    +'<circle cx="'+(r+6)+'" cy="'+(r+6)+'" r="'+r+'" class="fi cpx-ar" style="--c0:'+C.toFixed(1)+'" stroke-dasharray="'+C.toFixed(1)+'" stroke-dashoffset="'+o.toFixed(1)+'"/></svg>';
}
function cpxPrixCourt(v){return v==null?'—':cpfUSD(v,v%1?2:0)}

function cpfGuideHTML(f){
  var g=f.guide||{}, s=cpfStats(f), pr=cpfPromoFirme(f), t=f.trust||{}, E=cpfE(f), note=cpfNoteFirme(f), fc=cpfCouleur(f);
  var etoiles=t.note?'<span class="cpf-stars" style="--n:'+(t.note/5*100).toFixed(0)+'%" aria-hidden="true">★★★★★</span>':'';
  var dd=s.dd.length>1?'Au choix':(s.dd[0]||'—');
  var freq=cpfUniq([].concat.apply([],cpfFi(f).map(function(p){return p.tailles.map(function(l){return l.frequence})})))[0]||'';
  var nbT=cpfLignesE(f).length;
  var anneau=note!=null?'<div class="cpx-gn">'+cpxAnneauSVG(note/10,46)+'<b>'+cpxCpt(note,false,0)+'<small>/10</small></b><span>Score Minotor</span></div>':'';
  var rem=pr?String(pr.remises[0]||'').replace(/^-/,'').replace(/^(\d+)\s*%/,'−$1 %'):'';
  var ticket='<div class="cpx-tk cpf-g-card-h'+(pr?'':' vide')+'">'+(pr
      ?'<div class="cpx-tk-g"><span class="cpf-lbl">Code promo</span><strong>'+esc(rem||'Promo')+'</strong><small>'+esc(pr.tout?'sur toute la gamme':'sur '+cpfListe(pr.plans))+'</small></div>'
        +'<div class="cpx-tk-d">'+(pr.code?cpfCode(pr.code,pr.remises[0]):'<b class="cpf-sanscode">'+(pr.cache?'Code à venir':'Remise sans code')+'</b>')+(pr.fin?'<small>jusqu’au '+esc(pr.fin)+'</small>':'')+'</div>'
      :'<div class="cpx-tk-g"><span class="cpf-lbl">Code promo</span><small>Pas de code officiel en ce moment.</small></div>')+'</div>';
  var tuile=function(ic,lib,val,sous,cls){return '<div><i class="cpx-ess-i">'+cpxGI(ic)+'</i><span>'+lib+'</span><b class="'+(cls||'')+'">'+val+'</b><small>'+sous+'</small></div>'};
  return '<div class="cpf-g cpx-gp" data-casse="non" style="--fc:'+esc(fc)+'">'
  +'<div class="cpx-gh cpx-rv">'
    +'<div class="cpx-gh-fx" aria-hidden="true"><i class="a1"></i><i class="a2"></i><i class="a3"></i><span class="cpx-gh-gr"></span></div>'
    +(f.logo?'<img class="cpx-gh-wm" src="'+esc(f.logo)+'" alt="" aria-hidden="true">':'')
    +'<button type="button" class="cpf-back" onclick="cpfAller(\'guides\')">← Tous les guides</button>'
    +'<div class="cpx-gh-in"><div class="cpx-gh-l">'
      +'<div class="cpx-gh-id"><span class="cpx-gh-logo"><i aria-hidden="true"></i>'+cpfLogo(f,'lg')+'</span><div><span class="cpx-eye">Guide Minotor</span><h1 data-carre>'+esc(f.nom)+'</h1>'
        +'<p class="cpf-g-by">'+(f.majLe?'Mis à jour le '+esc(cpfDateFr(f.majLe)):'Fiche Minotor')+'</p></div></div>'
      +'<div class="cpf-g-meta"><span class="cpf-tag">'+cpfDrapeau(f.pays)+' '+esc(f.paysNom||'')+(f.annee?' · depuis '+f.annee:'')+'</span>'
        +(cpfStatsMembres(f)?'<span class="cpf-tag cpf-tag-m" data-tip="Réussite des évaluations chez les membres Minotor">'+cpfStatsMembres(f).reussite+' % de réussite chez les membres</span>':'')
        +(t.note?'<a class="cpf-tp" href="'+esc(cpfUrl(t.url)||'#')+'" target="_blank" rel="noopener"><b>'+String(t.note).replace('.',',')+'</b>'+etoiles+'<span>'+(t.avis?cpfMille(t.avis)+' avis Trustpilot':'Trustpilot')+'</span></a>':'')+'</div>'
      +'<p class="cpf-g-acc">'+(g.accroche?esc(g.accroche):esc(f.nom)+' en clair : '+E.length+' formule'+(E.length>1?'s':'')+', '+nbT+' comptes, drawdown '+esc(s.dd.join(' / ')||'—')+(s.split?', profit split '+esc(cpfSplitCourt(s.split)):'')+'. Tout ce qu’il faut savoir avant d’acheter.')+'</p>'
      +'<div class="cpf-g-cta">'
        +(cpfUrl(f.lien||f.site)?'<a class="cpf-btn light" href="'+esc(cpfUrl(f.lien||f.site))+'" target="_blank" rel="noopener" onclick="cpfCompter&&cpfCompter(\'site\',\''+cpfJs(f.id)+'\')">Voir '+esc(f.nom)+' ↗</a>':'')
        +(cpfFirmeDuMode(f)?'<button type="button" class="cpf-btn ghost" onclick="cpfComparerFirme(\''+cpfJs(f.id)+'\')">Ses comptes dans le comparateur</button>':'')
        +(cpfUrl(f.faq)?'<a class="cpf-btn ghost" href="'+esc(cpfUrl(f.faq))+'" target="_blank" rel="noopener">FAQ officielle ↗</a>':'')
      +'</div></div>'
      +'<aside class="cpx-gh-r">'+anneau+ticket+'</aside></div></div>'
  +'<div class="cpx-ess cpx-rv cpx-st">'
    +tuile('prix','Prix d’entrée',s.min?cpxCpt(s.min.prix,true):'—',s.min?esc(s.min.p.nom+' '+cpfK(s.min.l.t)):'','vert')
    +tuile('dd','Drawdown',esc(dd),esc(s.dd.map(function(d){return CPF_DD[d]||d}).join(' ou ')))
    +tuile('split','Profit split',esc(cpfSplitCourt(s.split)||'—'),esc(s.splits.length>1?s.splits.length+' variantes selon la formule':'en compte financé'))
    +tuile('formules','Formules',cpxCpt(E.length),esc(E.length<=3?E.map(function(p){return p.nom}).join(' · '):E.slice(0,2).map(function(p){return p.nom}).join(' · ')+'…'))
    +tuile('payout','Payouts',esc(freq||'—'),'la règle la plus courante','petit')
    +tuile('comptes','Comptes max',esc(f.comptesMax||'—'),'en même temps','petit')
  +'</div>'
  +'<nav class="cpf-g-toc cpx-nav" aria-label="Sommaire"><div class="cpx-nav-l">'
    +CPF_SECTIONS.map(function(x){return '<a href="#cpf-s-'+x[0]+'" data-s="'+x[0]+'" onclick="event.preventDefault();cpfAncre(\''+x[0]+'\')"><svg viewBox="0 0 24 24" aria-hidden="true">'+(CPF_SIC[x[0]]||'')+'</svg>'+x[1]+'</a>'}).join('')
    +'</div><div class="cpf-g-prog"><i></i></div></nav>'
  +'<div class="cpf-g-content">'
    +cpfSecPresentation(f)+cpfSecEvals(f)+cpfSecRegles(f)+cpfSecStyles(f)+cpfSecPlateformes(f)
    +cpfSecCommissions(f)+cpfSecFinance(f)+cpfSecVerdict(f)+cpfSecSavoir(f)+cpfSecFaq(f)
    +'<p class="cpf-g-src">'+esc(f.source||'')+' Les règles des prop firms changent souvent : vérifie toujours sur le site officiel avant d’acheter.</p>'
  +'</div></div>';
}
/* Une section : son numéro, son icône, son titre (un nom, pas une question) et ce qu'on y trouve. */
var cpfSecF=null;
var CPF_SOUS_FX={plateformes:'Où tu trades.',commissions:'Ce que coûte un lot, et le levier.'};
var CPF_SOUS_CX={plateformes:'Où tu trades.',commissions:'Ce que coûte un trade, et le levier.'};
function cpfSec(id,n,titre,corps){
  var sous=((cpfSecF&&cpfForex(cpfSecF)&&CPF_SOUS_FX[id])||(cpfSecF&&cpfCrypto(cpfSecF)&&CPF_SOUS_CX[id])||CPF_SOUS[id]||'').replace('{f}',cpfSecF?cpfSecF.nom:'');
  return '<section class="cpf-s cpx-s cpx-rv" id="cpf-s-'+id+'"><header class="cpx-s-h"><i class="cpx-s-ic" aria-hidden="true"><svg viewBox="0 0 24 24">'+(CPF_SIC[id]||'')+'</svg></i>'
    +'<div><h2>'+esc(CPF_SECTIONS[n-1][1])+'</h2>'+(sous?'<p>'+esc(sous)+'</p>':'')+'</div><span class="cpx-s-n" aria-hidden="true">'+(n<10?'0':'')+n+'</span></header>'+corps+'</section>';
}
/* Les textes du guide : en mode Scalping, ceux qu'une firme écrit pour le scalping (f.guide.scalping) passent devant les siens,
   champ par champ (une firme pensée pour le swing ne se lit pas pareil pour un scalpeur). */
function cpfGuideTxt(f){
  var g=f&&f.guide||{}, sc=!cpf.swing&&g.scalping;
  if(!sc)return g;
  var o=Object.assign({},g);
  if(String(sc.intro||'').trim())o.intro=sc.intro;
  if(sc.pour&&sc.pour.length)o.pour=sc.pour;
  if(sc.contre&&sc.contre.length)o.contre=sc.contre;
  if(String(sc.pourQui||'').trim())o.pourQui=sc.pourQui;
  return o;
}
function cpfSecPresentation(f){
  cpfSecF=f;
  var g=cpfGuideTxt(f), s=cpfStats(f), flux=cpfUniq([].concat.apply([],cpfLignesE(f).map(function(x){return x.l.plateformes||[]})));
  var age=f.annee?Math.max(0,new Date().getFullYear()-f.annee):null;
  var ligne=function(ic,lib,val){return '<div class="cpx-id-r"><i>'+cpxGI(ic)+'</i><span>'+lib+'</span><b>'+val+'</b></div>'};
  return cpfSec('presentation',1,'',
    '<div class="cpx-bref"><div class="cpx-bref-t">'+(g.intro?cpfTexte(g.intro):cpfIntroAuto(f))
      +(s.tailles.length?'<div class="cpx-bref-tl"><span>Les tailles de compte</span><div class="cpx-st">'+s.tailles.map(function(t){return '<i class="cpx-t">'+cpfK(t)+'</i>'}).join('')+'</div></div>':'')+'</div>'
    +'<aside class="cpx-id"><div class="cpx-id-h">'+cpfLogo(f,'md')+'<span><b>'+esc(f.nom)+'</b><small>Carte d’identité</small></span></div>'
      +ligne('annee','Création',f.annee?f.annee+(age?' <small>· '+age+' an'+(age>1?'s':'')+'</small>':''):'—')
      +ligne('siege','Siège',esc(f.paysNom||'—')+' '+cpfDrapeau(f.pays))
      +ligne('comptes','Comptes max',esc(f.comptesMax||'—'))
      +'<div class="cpx-id-r col"><i>'+cpxGI('flux')+'</i><span>'+(!cpfFutures(f)?'Plateformes':'Flux de données')+'</span><div class="cpx-id-pl">'+(flux.length?flux.map(function(id){var p=cpfPlateforme(id);
        return '<em>'+(p.logo?'<img src="'+esc(p.logo)+'" alt="">':'')+esc(p.nom)+'</em>'}).join(''):'—')+'</div></div>'
    +'</aside></div>');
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
  var n=tmp.firstChild; n.classList.add('deja'); el.replaceWith(n);
  // Les barres et les anneaux de la formule choisie se dessinent de nouveau
  requestAnimationFrame(function(){requestAnimationFrame(function(){cpxVoir(n)})});
}
/* Les formules : une carte par formule (elle choisit la formule détaillée), puis une tuile
   par taille avec ses barres objectif / drawdown, et le tableau complet replié. */
function cpfSecEvals(f){
  var E=cpfE(f); if(!E.length)return cpfSec('evaluations',2,'','<p class="cpf-mu">Aucune formule renseignée.</p>');
  var all=cpfLignesE(f).map(function(x){return x.prix}).filter(function(x){return x!=null}), gmin=Math.min.apply(null,all), gmax=Math.max.apply(null,all), span=gmax-gmin||1;
  var i=Math.min(cpf.gPlan[f.id]||0,E.length-1), p=E[i], l0=p.tailles[0]||{};
  var cartes='<div class="cpx-fm cpx-st" role="tablist">'+E.map(function(q,k){
    var v=q.tailles.map(cpfPrix).filter(function(x){return x!=null}), a=v.length?Math.min.apply(null,v):null, b=v.length?Math.max.apply(null,v):null, m=q.tailles[0]||{};
    var cons=m.constance==null||m.constance>=100?'Sans constance':'Constance '+m.constance+' %';
    return '<button type="button" role="tab" aria-selected="'+(k===i)+'" class="cpx-fm-c'+(k===i?' on':'')+'" style="--pc:'+CPX_PC[k%6]+'" onclick="cpf.gPlan[\''+cpfJs(f.id)+'\']='+k+';cpfGuideMaj(\'evaluations\')">'
      +'<span class="cpx-fm-h"><i class="cpf-pdot c'+(k%6)+'"></i><b>'+esc(q.nom)+'</b>'+(q.type==='direct'?'<em class="cpf-direct">Direct</em>':'')+(cpfNoteFormule(f,q)!=null?'<span class="cpx-fm-n">'+cpfNoteFormule(f,q)+'<small>/10</small></span>':'')+'</span>'
      +'<span class="cpx-fm-p"><small>dès</small><strong>'+(a!=null?cpxCpt(a,true):'—')+'</strong>'+(b!=null&&b!==a?'<small>à '+cpxPrixCourt(b)+'</small>':'')+'</span>'
      +'<span class="cpx-fm-r" aria-hidden="true"><i class="cpx-bw" style="left:'+(a!=null?(a-gmin)/span*100:0).toFixed(1)+'%;width:'+(a!=null?Math.max(3,(b-a)/span*100):0).toFixed(1)+'%"></i></span>'
      +'<span class="cpx-fm-t"><i class="cpf-ddt dd-'+esc(String(m.ddType||'').toLowerCase())+'">'+esc(m.ddType||'')+'</i><span>'+esc(cons)+'</span><span>'+(Number(m.activation)>0?'Activation '+cpfUSD(m.activation):'Sans activation')+'</span></span>'
    +'</button>';
  }).join('')+'</div>';
  var cons=l0.constance==null||l0.constance>=100?'aucune règle de constance':'une constance de '+l0.constance+' %';
  var desc=p.avis?esc(p.avis):'La formule <b>'+esc(p.nom)+'</b> utilise un drawdown <b>'+esc((CPF_DD[l0.ddType]||l0.ddType||'').toLowerCase())+'</b>, avec '+cons
    +(l0.jours!=null?' et '+l0.jours+' jour'+(l0.jours>1?'s':'')+' minimum':'')+'. '
    +(Number(l0.activation)>0?'Activation à '+cpfUSD(l0.activation)+' une fois l’évaluation réussie.':'Aucun frais d’activation.')
    +(p.type==='direct'?' Compte direct : pas d’évaluation à passer.':'');
  var mx=Math.max.apply(null,p.tailles.map(function(l){return Math.max(l.dd||0,l.objectif||0)}))||1, promo=p.tailles.some(cpfPromoActive);
  var tuiles='<div class="cpx-tl cpx-st">'+p.tailles.map(function(l){
    var px=cpfPrix(l), r=l.dd&&l.objectif?l.objectif/l.dd:null, rem=cpxRemise(l);
    return '<div class="cpx-tl-c"><div class="cpx-tl-h"><i class="cpx-t">'+cpfK(l.t)+'</i><span><strong>'+(px!=null?cpxCpt(px,true,2):'—')+'</strong>'
        +'<small>'+(cpfPromoActive(l)&&l.prix!=null?'<s>'+cpfUSD(l.prix)+'</s>':'prix public')+(rem>0?'<em>−'+rem+' %</em>':'')+'</small></span></div>'
      +'<div class="cpx-tl-b"><span>'+(cpfObjectifs(l).length>1?'Objectifs':'Objectif')+'<b>'+cpfObjTxt(l)+'</b></span><i class="g"><u class="cpx-bw" style="width:'+((l.objectif||0)/mx*100).toFixed(0)+'%"></u></i></div>'
      +'<div class="cpx-tl-b"><span>Drawdown<b>'+(l.dd!=null?cpfUSD(l.dd):'—')+'</b></span><i class="r"><u class="cpx-bw" style="width:'+((l.dd||0)/mx*100).toFixed(0)+'%"></u></i></div>'
      +'<div class="cpx-tl-f">'+(r?'<span><b>'+cpxNb(r)+'×</b> le DD</span>':'')+'<span>'+esc(l.sizing||'—')+'</span><span>'+(l.dll?'DLL '+cpfUSD(l.dll):'Sans DLL')+'</span></div>'
    +'</div>';
  }).join('')+'</div>';
  var table='<details class="cpx-det"><summary>Le tableau complet<i aria-hidden="true"></i></summary><div class="cpf-gt"><table><thead><tr><th>Taille</th><th>Constance</th><th>Contrats max</th><th>Drawdown '+esc(l0.ddType||'')+'</th><th>Objectif</th><th>DLL</th><th>Activation</th><th>Prix'+(promo?' avec code':'')+'</th></tr></thead><tbody>'
    +p.tailles.map(function(l){
      return '<tr><td><b>'+cpfK(l.t)+'</b></td><td>'+(l.constance==null||l.constance>=100?'Aucune':l.constance+' %')+(l.jours!=null?' / '+l.jours+' j min':'')+'</td><td>'+esc(l.sizing||'—')+'</td><td>'+cpfUSD(l.dd)+'</td><td>'+cpfObjTxt(l)+'</td><td>'+(l.dll?cpfUSD(l.dll):'—')+'</td><td>'+(Number(l.activation)>0?cpfUSD(l.activation):'0 $')+'</td><td>'+cpfPrixHTML(l)+'</td></tr>';
    }).join('')+'</tbody></table></div></details>';
  return cpfSec('evaluations',2,'',
    '<p>'+E.length+' formule'+(E.length>1?'s':'')+(E.length>1?' : choisis-en une pour voir ses comptes, taille par taille.':'.')+'</p>'
    +cartes+'<h3 style="--pc:'+CPX_PC[i%6]+'">Comptes '+esc(p.nom)+'</h3><p>'+desc+'</p>'+tuiles+table);
}
/* Le drawdown dessiné : un solde sur quatre séances et le seuil de liquidation qui le suit
   (ou pas) selon le type. */
var CPX_SOLDE=[100,101.5,103,102,104,106,105,104.5,105.5,105, 105,107,109,108,106,105,104,105.5,106,106.5, 106.5,105,103,104,102.5,103.5,105,107,108,109, 109,111,110,112,113,111.5,110,111,112.5,113];
function cpxDDGraphe(type){
  var S=CPX_SOLDE, n=S.length, dd=8, W=320, H=132, lo=89, hi=115;
  var X=function(i){return 8+i*(W-16)/(n-1)}, Y=function(v){return 10+(hi-v)/(hi-lo)*(H-22)};
  var seuil=[], pic=S[0], clo=S[0], fige=false, fer=[];
  S.forEach(function(v,i){
    if(type==='STATIC')seuil.push(S[0]-dd);
    else if(type==='EOD'){seuil.push(clo-dd);if(i%10===9)clo=Math.max(clo,v)}
    // sur le solde : un trade se ferme tous les trois points (et à la fin de chaque séance) ; le seuil monte au plus haut des
    // soldes clôturés, jamais avec l'équité en cours, et se fige au solde de départ
    else if(type==='BALANCE'){var f=i%3===2||i%10===9;if(f){fer.push(i);clo=Math.max(clo,v)}seuil.push(Math.min(clo-dd,S[0]))}
    else{pic=Math.max(pic,v);var s=pic-dd;if(type==='INTRADAY'&&s>=S[0]){fige=true}seuil.push(type==='INTRADAY'&&fige?Math.min(s,S[0]):s)}
  });
  var ligne=function(A){return A.map(function(v,i){return (i?'L':'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1)}).join(' ')};
  var marche='M'+X(0).toFixed(1)+' '+Y(seuil[0]).toFixed(1);
  if(type==='EOD'||type==='BALANCE')seuil.forEach(function(v,i){if(i&&v!==seuil[i-1])marche+=' L'+X(i).toFixed(1)+' '+Y(seuil[i-1]).toFixed(1)+' L'+X(i).toFixed(1)+' '+Y(v).toFixed(1)});
  var pS=type==='EOD'||type==='BALANCE'?marche+' L'+X(n-1).toFixed(1)+' '+Y(seuil[n-1]).toFixed(1):ligne(seuil);
  var fermes=fer.map(function(i){return '<circle cx="'+X(i).toFixed(1)+'" cy="'+Y(S[i]).toFixed(1)+'" r="2.2" class="clo"/>'}).join('');
  var aire=ligne(S)+' L'+X(n-1).toFixed(1)+' '+(H-2)+' L'+X(0).toFixed(1)+' '+(H-2)+' Z';
  var jours='';for(var j=1;j<4;j++)jours+='<line x1="'+X(j*10-.5).toFixed(1)+'" x2="'+X(j*10-.5).toFixed(1)+'" y1="6" y2="'+(H-2)+'" class="j"/>';
  var id='cpxdd'+type+Math.random().toString(36).slice(2,6);
  return '<svg class="cpx-ddv" viewBox="0 0 '+W+' '+H+'" aria-hidden="true"><defs><linearGradient id="'+id+'" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#F3DC8A" stop-opacity=".28"/><stop offset="1" stop-color="#F3DC8A" stop-opacity="0"/></linearGradient></defs>'
    +jours+'<path d="'+aire+'" fill="url(#'+id+')" class="aire"/><path d="'+ligne(S)+'" class="solde" pathLength="1"/><path d="'+pS+'" class="seuil" pathLength="1"/>'+fermes
    +'<circle cx="'+X(n-1).toFixed(1)+'" cy="'+Y(S[n-1]).toFixed(1)+'" r="3.5" class="pt"/></svg>';
}
function cpfSecRegles(f){
  var E=cpfE(f), s=cpfStats(f), F=[];
  cpfFi(f).forEach(function(p){p.tailles.forEach(function(l){F.push(l)})});
  var types='<div class="cpx-ddt cpx-st">'+s.dd.map(function(d){
    return '<div class="cpx-ddt-c"><div class="cpx-ddt-h"><i class="cpf-ddt dd-'+esc(d.toLowerCase())+'">'+esc(d)+'</i><b>'+esc(CPF_DD[d]||d)+'</b></div>'+cpxDDGraphe(d)
      +'<div class="cpx-ddt-l"><span class="s">Ton solde</span><span class="l">Seuil de liquidation</span>'+(d==='EOD'?'<span class="j">Clôture de séance</span>':d==='BALANCE'?'<span class="c">Trade clôturé</span>':'')+'</div><p>'+esc(CPF_DD_TXT[d]||'')+'</p></div>';
  }).join('')+'</div>';
  var cartes='<div class="cpf-ddg cpx-st">'+E.slice(0,6).map(function(p,k){
    var mx=Math.max.apply(null,p.tailles.map(function(l){return Math.max(l.dd||0,l.objectif||0)}))||1;
    return '<div class="cpf-ddc" style="--pc:'+CPX_PC[k%6]+'"><b><i class="cpf-pdot c'+(k%6)+'"></i>'+esc(p.nom)+'</b>'+p.tailles.map(function(l){
      var r=l.dd&&l.objectif?(l.objectif/l.dd):null;
      return '<div class="cpf-ddr"><span>'+cpfK(l.t)+(r?'<em>×'+cpxNb(r)+'</em>':'')+'</span>'
        +'<div><i class="r cpx-bw" style="width:'+((l.dd||0)/mx*100).toFixed(0)+'%"></i><small>'+cpfUSD(l.dd)+'</small></div>'
        +'<div><i class="g cpx-bw" style="width:'+((l.objectif||0)/mx*100).toFixed(0)+'%"></i><small>'+cpfObjTxt(l)+'</small></div></div>';
    }).join('')+'</div>';
  }).join('')+'</div><div class="cpx-leg"><span class="r">Drawdown</span><span class="g">Objectif</span><span>× = l’objectif rapporté au drawdown : plus il est haut, moins tu as droit à l’erreur.</span></div>';
  var anneaux='<div class="cpf-rings cpx-st">'+E.slice(0,6).map(function(p,k){
    var l=p.tailles[0]||{}, c=l.constance, aucune=c==null||c>=100;
    return '<div class="cpf-rc'+(aucune?' libre':'')+'" style="--pc:'+CPX_PC[k%6]+'">'+cpxAnneauSVG(aucune?1:c/100,26)
      +'<b>'+(aucune?cpxGI('ok'):cpxCpt(c)+'%')+'</b><span>'+esc(p.nom)+'</span><small>'+(aucune?'Aucune constance':(l.jours!=null?l.jours+' jours min':'Constance'))+'</small></div>';
  }).join('')+'</div>';
  var news=(f.styles||[]).find(function(x){return /news/i.test(x.l)}), fnews=cpfUniq(F.map(function(l){return l.news}));
  var ne=news?(CPF_ETATS[news.s]||['','warn']):null;
  var m=String(f.flat||'').match(/(\d{1,2})\s*[h:]\s*(\d{2})?/), hh=m?+m[1]:null, mm=m&&m[2]?+m[2]:0;
  var horloge=hh!=null?'<svg class="cpx-hor" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="27" class="c"/>'
      +[0,1,2,3,4,5,6,7,8,9,10,11].map(function(k){var a=k*Math.PI/6;return '<line x1="'+(32+Math.sin(a)*22).toFixed(1)+'" y1="'+(32-Math.cos(a)*22).toFixed(1)+'" x2="'+(32+Math.sin(a)*25).toFixed(1)+'" y2="'+(32-Math.cos(a)*25).toFixed(1)+'" class="g"/>'}).join('')
      +'<line x1="32" y1="32" x2="32" y2="17" class="h" style="--a:'+((hh%12)*30+mm/2)+'deg"/><line x1="32" y1="32" x2="32" y2="11" class="m" style="--a:'+(mm*6)+'deg"/><circle cx="32" cy="32" r="2.5" class="p"/></svg>':cpxGI('horloge','gros');
  var infos='<div class="cpx-inf cpx-st">'
    +'<div class="cpx-inf-c '+(ne?ne[1]:fnews.length?(cpfNewsCat(fnews[0])==='ok'?'ok':'warn'):'')+'"><i class="cpx-inf-i">'+cpxGI('news')+'</i><span>Les news</span><b>'+esc(news?(news.t||ne[0]):fnews.length?fnews[0]:'Non renseigné')+'</b>'
      +'<p>'+esc(news&&news.d?news.d:(news&&fnews.length?'En financé : '+fnews.join(' · ')+'.':fnews.length?'La règle en compte financé'+(fnews.length>1?' (selon la formule : '+fnews.slice(1).join(' · ')+').':'.'):'Vérifie la règle sur le site de la firme.'))+'</p></div>'
    +'<div class="cpx-inf-c"><i class="cpx-inf-h">'+horloge+'</i><span>Clôture des positions</span><b>'+cpxClotureTitre(f)+'</b><p>'+esc(cpxClotureTexte(f))+'</p></div>'
    +'<div class="cpx-inf-c"><i class="cpx-inf-i">'+cpxGI('comptes')+'</i><span>Comptes en même temps</span><b>'+esc(f.comptesMax||'—')+'</b><p>Le nombre de comptes que tu peux mener de front chez '+esc(f.nom)+'.</p></div>'
  +'</div>';
  return cpfSec('regles',3,'',
    '<h3>Le drawdown</h3><p>'+esc(f.nom)+' utilise '+(s.dd.length>1?s.dd.length+' types de drawdown en évaluation, selon la formule. Voici comment chacun suit ton solde :':'un drawdown '+esc((CPF_DD[s.dd[0]]||'').toLowerCase())+' en évaluation. Voici comment il suit ton solde :')+'</p>'+types
    +'<h3>Objectif et drawdown, taille par taille</h3>'+cartes
    +'<h3>La constance</h3><p>La constance limite la part d’une seule journée dans le profit total : au-delà, il faut continuer à trader pour diluer cette journée.</p>'+anneaux
    +(cpf.swing?'<h3>La nuit et le week-end</h3>'+cpxSwingGuideHTML(f):'')
    +'<h3>News, horaires et comptes</h3>'+infos);
}
/* La clôture des positions : l'heure de la firme (celle de Paris aujourd'hui), sauf pour les formules qui gardent la nuit. */
function cpxSwingPlans(f){var L=[];cpfE(f).concat(cpfFi(f)).forEach(function(p){var s=cpfSwing(p);if(s&&L.indexOf(p.nom.replace(/\s*·.*$/,''))<0&&s.nuit)L.push(p.nom.replace(/\s*·.*$/,''))});return L}
function cpxClotureTitre(f){
  var h=cpfFlat(f), tout=cpfE(f).length&&cpfE(f).every(function(p){return !!cpfSwing(p)}), we=cpfE(f).every(function(p){var s=cpfSwing(p);return s&&s.weekend});
  if(tout&&we)return 'Pas d’heure';
  return h?h.paris.replace(':','h'):'À la fermeture';
}
function cpxClotureTexte(f){
  var h=cpfFlat(f), sw=cpxSwingPlans(f), E=cpfE(f), tout=E.length&&E.every(function(p){return !!cpfSwing(p)}), we=E.every(function(p){var s=cpfSwing(p);return s&&s.weekend});
  if(tout&&we)return 'Toutes ses formules gardent ta position la nuit et le week-end.';
  var weL=E.filter(function(p){var s=cpfSwing(p);return s&&s.weekend}).map(function(p){return p.nom});
  if(tout&&weL.length)return 'Heure de Paris, le vendredi : ses formules gardent la nuit en semaine ; le week-end, seulement '+cpfListe(weL)+'.';
  if(tout)return 'Heure de Paris, le vendredi : ses formules gardent la nuit en semaine, jamais le week-end.';
  if(sw.length)return 'Heure de Paris, du lundi au vendredi, sauf '+cpfListe(sw)+' : la nuit'+(E.some(function(p){var s=cpfSwing(p);return s&&s.weekend})?' et le week-end':'')+' y sont permis.';
  return h?'Heure de Paris ('+h.ny+' à New York), du lundi au vendredi. Rien ne passe la nuit ni le week-end.':'Positions à clôturer avant la fermeture du marché.';
}
/* Le bloc du guide : chaque formule qui garde la nuit (la nuit, le week-end, la taille permise, la règle officielle), ou
   l'heure à laquelle tout se ferme ; et ce que la firme dit en plus (son live). */
function cpxSwingGuideHTML(f){
  var P=cpfE(f).filter(function(p){return !!cpfSwing(p)}), src=cpfUrl(f.swingSrc), h=cpfFlat(f);
  var lien=function(u){u=cpfUrl(u);return u?'<a class="cpx-sw-src" href="'+esc(u)+'" target="_blank" rel="noopener">La règle officielle ↗</a>':''};
  var e=function(ok,ic,lib){return '<span class="'+(ok?'ok':'non')+'">'+cpxGI(ic)+'<b>'+lib+'</b><i>'+(ok?'Permis':'Non')+'</i></span>'};
  if(!P.length)return '<div class="cpx-swg non cpx-st"><div class="cpx-swg-c">'+e(false,'lune','La nuit')+e(false,'cal','Le week-end')
      +'<p>'+esc('Tout se ferme chaque soir'+(h?' à '+h.paris+' (heure de Paris, '+h.ny+' à New York)':'')+' : pas de swing chez '+f.nom+'.')+'</p>'
      +(f.swingNote?'<p class="mu">'+esc(f.swingNote)+'</p>':'')+lien(src)+'</div></div>';
  var hors=cpfE(f).filter(function(p){return !cpfSwing(p)}).map(function(p){return p.nom});
  return '<div class="cpx-swg cpx-st">'+P.map(function(p){var s=cpfSwing(p);
      return '<div class="cpx-swg-c"><h4>'+esc(p.nom)+'</h4>'+e(s.nuit,'lune','La nuit')+e(s.weekend,'cal','Le week-end')
        +(s.limite?'<p><b>Taille la nuit</b> '+esc(s.limite)+'</p>':'')+(s.note?'<p class="mu">'+esc(s.note)+'</p>':'')+lien(s.src||src)+'</div>'}).join('')
    +'</div>'
    +(hors.length?'<p class="cpx-swg-n">'+esc(cpfListe(hors)+(hors.length>1?' se ferment':' se ferme')+' chaque soir'+(h?' à '+h.paris+' (heure de Paris)':'')+'.')+'</p>':'')
    +(f.swingNote?'<p class="cpx-swg-n">'+esc(f.swingNote)+'</p>':'');
}
function cpfSecStyles(f){
  var sw=cpfE(f).filter(function(p){return !!cpfSwing(p)}), toutes=sw.length&&sw.length===cpfE(f).length;
  var S=(cpf.swing?[{l:'Swing (garder la nuit)',s:toutes?'ok':sw.length?'condition':'interdit',t:toutes?'OK':sw.length?cpfListe(sw.map(function(p){return p.nom}))+' seulement':'Interdit',
    d:sw.length?cpfSwingDit(cpfSwing(sw[0])):(cpfFlat(f)?'Tout se ferme chaque soir à '+cpfFlat(f).paris+' (heure de Paris).':'Tout se ferme chaque soir.')}]:[]).concat(f.styles||[]);
  var n={ok:0,warn:0,bad:0};S.forEach(function(x){n[(CPF_ETATS[x.s]||['','warn'])[1]]++});
  return cpfSec('styles',4,'',
    '<div class="cpx-sty-r"><span class="ok"><b>'+n.ok+'</b> autorisé'+(n.ok>1?'s':'')+'</span><span class="warn"><b>'+n.warn+'</b> sous condition</span><span class="bad"><b>'+n.bad+'</b> interdit'+(n.bad>1?'s':'')+'</span>'
      +'<i aria-hidden="true"><u class="ok cpx-bw" style="width:'+(n.ok/S.length*100).toFixed(1)+'%"></u><u class="warn cpx-bw" style="width:'+(n.warn/S.length*100).toFixed(1)+'%"></u><u class="bad cpx-bw" style="width:'+(n.bad/S.length*100).toFixed(1)+'%"></u></i></div>'
    +'<div class="cpx-sty cpx-st">'+S.map(function(x){
      var e=CPF_ETATS[x.s]||['?','warn'], d=x.d||(/^scalping/i.test(x.l)&&f.scalping?f.scalping+'.':'');
      return '<div class="cpx-sty-c '+e[1]+'"><i class="cpx-sty-i">'+cpxGI(e[1]==='ok'?'ok':e[1]==='bad'?'x':'warn')+'</i><div><b>'+esc(x.l)+'</b><span class="cpf-pill '+e[1]+'">'+esc(x.t||e[0])+'</span>'+(d?'<p>'+esc(d)+'</p>':'')+'</div></div>';
    }).join('')+'</div>');
}
function cpfSecPlateformes(f){
  var L=cpfLignesE(f), flux=cpfUniq([].concat.apply([],L.map(function(x){return x.l.plateformes||[]})));
  var lic=cpfUniq(L.map(function(x){return x.l.licence}));
  if(!cpfFutures(f))return cpfSec('plateformes',5,'',
    '<h3>Plateformes de trading</h3>'+(flux.length?'<div class="cpx-pf cpx-st">'+flux.map(function(id){var p=cpfPlateforme(id);
      return '<div><span class="cpx-pf-l">'+(p.logo?'<img src="'+esc(p.logo)+'" alt="">':'<b>'+esc(p.nom.slice(0,2))+'</b>')+'</span><b>'+esc(p.nom)+'</b><small>Au choix</small></div>'}).join('')+'</div>':'<p class="cpf-mu">Non renseigné.</p>')
    +(f.instruments?'<h3>Ce qu’on y trade</h3><p>'+esc(cpfPt(f.instruments))+'</p>':''));
  return cpfSec('plateformes',5,'',
    '<h3>Flux de données</h3><div class="cpx-pf cpx-st">'+flux.map(function(id){var p=cpfPlateforme(id);
      return '<div><span class="cpx-pf-l">'+(p.logo?'<img src="'+esc(p.logo)+'" alt="">':'<b>'+esc(p.nom.slice(0,2))+'</b>')+'</span><b>'+esc(p.nom)+'</b><small>Flux de données</small></div>'}).join('')+'</div>'
    +'<h3>Plateformes fournies</h3>'+(lic.length?'<div class="cpx-pf lic cpx-st">'+lic.map(function(t){return '<div><span class="cpx-pf-l">'+cpxGI('ok')+'</span><b>'+esc(t)+'</b><small>Licence gratuite</small></div>'}).join('')+'</div>':'<p class="cpf-mu">Aucune licence de plateforme fournie.</p>'));
}
function cpfSecCommissions(f){
  var C=f.commissions||[], L=cpfLignesE(f);
  if(!cpfFutures(f)){var mx2=C.reduce(function(m,c){return Math.max(m,c.p||0)},0)||1;
    return cpfSec('commissions',6,'',
      (C.length?'<p>'+(cpfCrypto(f)?'Les frais d’un trade, en pourcentage de la valeur de la position, pour un aller-retour complet (ceux de l’exchange ou de la plateforme).'
        :'Commission par lot standard (100 000 unités sur le forex), pour un aller-retour complet.')+'</p><div class="cpf-comm cpx-st">'+C.map(function(c){
        // un montant par lot, aucune (le spread seulement), un pourcentage de la valeur, ou un taux que la firme ne publie pas
        var v=Number(c.p)>0?cpxCpt(c.p,true,2):(c.p===0||c.p==='0')?'Aucune':c.pct!=null&&c.pct!==''?esc(String(c.pct).replace('.',','))+' %':'Non publié';
        return '<div><span>'+esc(c.c)+'</span><b>'+v+'</b>'+(c.s?'<small>'+esc(c.s)+'</small>':'')+'<i class="cpx-bw" style="width:'+((Number(c.p)||0)/mx2*100).toFixed(0)+'%"></i></div>'}).join('')+'</div>'
        :'<p class="cpf-mu">Commissions non renseignées.</p>')
      +'<h3>Le levier</h3><p>'+esc(cpfPt(f.levier||'Non renseigné'))+'</p>')}
  var mx=C.reduce(function(m,c){return Math.max(m,c.p||0)},0)||1;
  var tailles=cpfUniq(L.map(function(x){return x.l.t})).sort(function(a,b){return a-b});
  var mini=function(t){var v=cpfUniq(L.filter(function(x){return x.l.t===t}).map(function(x){return x.l.sizing}));var n=Math.max.apply(null,v.map(function(z){var m=String(z||'').match(/(\d+)\s*mini/i);return m?+m[1]:0}).concat([0]));return {txt:v.join(' · ')||'—',n:n}};
  var M=tailles.map(mini), mm=Math.max.apply(null,M.map(function(x){return x.n}).concat([1]));
  var lim='<div class="cpx-ctr cpx-st">'+tailles.map(function(t,k){var x=M[k];
    return '<div><i class="cpx-t">'+cpfK(t)+'</i><span class="cpx-ctr-b"><u class="cpx-bw" style="width:'+(x.n?Math.max(6,x.n/mm*100):0).toFixed(0)+'%"></u></span><b>'+(x.n?cpxCpt(x.n)+' <small>minis</small>':'')+'</b><small>'+esc(x.txt)+'</small></div>'}).join('')+'</div>';
  return cpfSec('commissions',6,'',
    (C.length?'<p>Commission par contrat pour un aller-retour complet (ouverture et fermeture), frais d’exchange inclus.</p><div class="cpf-comm cpx-st">'+C.map(function(c){
      return '<div><span>'+esc(c.c)+'</span><b>'+cpxCpt(c.p,true,2)+'</b>'+(c.s?'<small>'+esc(c.s)+'</small>':'')+'<i class="cpx-bw" style="width:'+((c.p||0)/mx*100).toFixed(0)+'%"></i></div>'}).join('')+'</div>'
      :'<p class="cpf-mu">Commissions non renseignées.</p>')
    +'<h3>Les contrats autorisés en évaluation</h3>'+lim);
}
function cpfSecFinance(f){
  var F=cpfFi(f); if(!F.length)return cpfSec('finance',7,'','<p class="cpf-mu">Non renseigné.</p>');
  var L=cpfLignesE(f), act=L.every(function(x){return !(Number(x.l.activation)>0)});
  var T=cpfOngletsPlans(f,F,'gFin','finance'), p=F[T.i], l=p.tailles[0]||{};
  var etapes='<div class="cpx-fr"><i class="cpx-fr-l" aria-hidden="true"><u class="cpx-bw"></u></i>'+[['eval','Évaluation','Atteindre l’objectif'],['act','Activation',act?'Aucun frais':'Frais selon la formule'],['trade','Trading','Compte financé'],['payout','Payout',l.frequence||'Selon la formule']].map(function(x,i){
    return '<div style="--i:'+i+'"><i class="cpx-fr-n">'+cpxGI(x[0])+'<em>'+(i+1)+'</em></i><b>'+esc(x[1])+'</b><span>'+esc(x[2])+'</span></div>'}).join('')+'</div>';
  var durci=l.ddType==='TRAIL'&&L.some(function(x){return x.l.ddType==='EOD'});
  var tuiles=[['split','Profit split',l.split],['payout','Fréquence',l.frequence],['prix','Payout cap',l.cap],['act','Buffer / jours',l.buffer],['dd','Drawdown financé',(CPF_DD[l.ddType]||l.ddType||'')+(l.dd?' · '+cpfUSD(l.dd):'')],
    ['formules','Cohérence',l.coherence],['warn','DLL financé',l.dll],['tailles','Sizing',l.sizing],['news','News',l.news],['eval','Modèle',CPF_MODELES[l.modele]||l.modele]];
  return cpfSec('finance',7,'',
    etapes+T.html
    +'<h3>'+esc(p.nom)+' en financé</h3>'
    +'<div class="cpf-ftiles cpx-st">'+tuiles.filter(function(x){return x[2]}).map(function(x){return '<div><i>'+cpxGI(x[0])+'</i><span>'+esc(x[1])+'</span><b>'+esc(x[2])+'</b></div>'}).join('')+'</div>'
    +(durci?'<div class="cpf-alert bad"><b>Drawdown trailing intraday en financé</b><p>Même si l’évaluation se passe en EOD, ce compte financé applique un drawdown qui suit le plus haut en temps réel.</p></div>':'')
    +(p.tailles.length>1?'<details class="cpx-det"><summary>Toutes les tailles en financé<i aria-hidden="true"></i></summary><div class="cpf-gt"><table><thead><tr><th>Taille</th><th>Drawdown</th><th>Cohérence</th><th>Profit split</th><th>Payout cap</th><th>Buffer</th></tr></thead><tbody>'+p.tailles.map(function(x){
      return '<tr><td><b>'+cpfK(x.t)+'</b></td><td>'+esc(x.ddType||'')+' '+cpfUSD(x.dd)+'</td><td>'+esc(x.coherence||'—')+'</td><td>'+esc(x.split||'—')+'</td><td>'+esc(x.cap||'—')+'</td><td>'+esc(x.buffer||'—')+'</td></tr>'}).join('')+'</tbody></table></div></details>':''));
}
/* Ce que vivent les membres Minotor sur cette firme (publié par l'admin, firmes/_stats). */
function cpfStatsMembres(f){var S=cpf.stats&&cpf.stats.firmes;return S&&S[f.id]||null}
function cpfMembresHTML(f){
  var m=cpfStatsMembres(f); if(!m)return '';
  return '<h3>Chez les membres Minotor</h3><div class="cpf-tiles4 cpf-membres cpx-st">'
    +'<div><span>Réussite des évaluations</span><b class="vert">'+cpxCpt(m.reussite)+' %</b><small>sur '+m.evals+' évaluation'+(m.evals>1?'s terminées':' terminée')+'</small></div>'
    +'<div><span>Comptes suivis</span><b>'+cpxCpt(m.comptes)+'</b><small>par '+m.membres+' membre'+(m.membres>1?'s':'')+'</small></div>'
    +'<div><span>Payout moyen</span><b>'+(m.payMoy!=null?cpxCpt(m.payMoy,true,0):'—')+'</b><small>'+(m.nPay?m.nPay+(m.nPay>1?' payouts déclarés':' payout déclaré'):'pas encore de payout')+'</small></div>'
    +'<div><span>Temps pour passer</span><b>'+(m.jPasse!=null?m.jPasse+' j':'—')+'</b><small>en moyenne</small></div></div>'
    +'<p class="cpf-note">Calculé sur les comptes que les membres suivent dans Minotor, sans aucune donnée personnelle'+(cpf.stats.le?', mis à jour le '+esc(cpfDateFr(cpf.stats.le)):'')+'.</p>';
}
function cpfSecVerdict(f){
  var g=cpfGuideTxt(f), A=cpfPourContreAuto(f);
  var pour=(g.pour&&g.pour.length)?g.pour:A.pour, contre=(g.contre&&g.contre.length)?g.contre:A.contre;
  var qui=g.pourQui?cpfTexte(g.pourQui):'<div class="cpx-qui cpx-st">'+cpfPourQuiAuto(f).map(function(x){return '<div><i>'+cpxGI('pour')+'</i><span>'+esc(x)+'</span></div>'}).join('')+'</div>';
  // le score Minotor de chaque formule (cpfNoteFormule), du meilleur au moins bon ; l'avis écrit dans l'admin reste dessous
  var notes=cpfE(f).map(function(p){return {nom:p.nom,avis:p.avis,s:cpfScoreFormule(f,p)}}).filter(function(p){return p.s!=null})
    .sort(function(a,b){return b.s-a.s}).map(function(p){p.note=Math.round(p.s);return p});
  return cpfSec('verdict',8,'',
    '<div class="cpf-pc cpx-st"><div class="ok"><b><i>'+cpxGI('ok')+'</i>Points forts</b><ul>'+pour.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul></div>'
    +'<div class="bad"><b><i>'+cpxGI('x')+'</i>Points faibles</b><ul>'+(contre.length?contre.map(function(x){return '<li>'+esc(x)+'</li>'}).join(''):'<li>Rien de bloquant relevé dans les données.</li>')+'</ul></div></div>'
    +cpfMembresHTML(f)
    +'<h3>Pour qui</h3>'+qui
    +'<h3>Nos scores, formule par formule</h3>'+(notes.length?'<div class="cpf-notes cpx-st">'+notes.map(function(p,i){
      var c=p.note>=8?'haut':p.note>=6?'moyen':'bas';
      return '<div class="'+c+'"><span class="cpx-nt">'+cpxAnneauSVG(p.note/10,22)+'<b>'+String(p.note).replace('.',',')+'</b></span><span><b>'+esc(p.nom)+(i===0&&notes.length>1?' <em>Notre préféré</em>':'')+'</b>'+(p.avis?'<p>'+esc(p.avis)+'</p>':'')+'<i class="'+c+' cpx-bw" style="width:'+(p.note*10)+'%"></i></span></div>'}).join('')+'</div>'
      :'<p class="cpf-mu">Les scores Minotor de ces formules arrivent bientôt.</p>'));
}
function cpfSecSavoir(f){
  var g=f.guide||{}, pr=cpfPromoFirme(f), P=f.paysInterdits||[];
  var rem=pr?String(pr.remises[0]||'').replace(/^-/,'').replace(/^(\d+)\s*%/,'−$1 %'):'';
  return cpfSec('savoir',9,'',
    '<div class="cpx-sv cpx-st">'
      +'<div class="cpx-sv-c promo'+(pr?'':' vide')+'"><i class="cpx-inf-i">'+cpxGI('promo')+'</i><span>Promotion</span>'+(pr?'<b>'+esc(rem||'Promo')+' <small>'+esc(pr.tout?'sur toute la gamme':'sur '+cpfListe(pr.plans))+'</small></b>'
          +'<div class="cpx-sv-code">'+(pr.code?cpfCode(pr.code,pr.remises[0]):'<span class="cpf-sanscode">'+(pr.cache?'Code à venir':'Sans code')+'</span>')+(pr.fin?'<small>jusqu’au '+esc(pr.fin)+'</small>':'')+'</div>'
        :'<b>Aucune</b><p>Pas de promo officielle en ce moment.</p>')+'</div>'
      +(f.inactivite?'<div class="cpx-sv-c"><i class="cpx-inf-i">'+cpxGI('sommeil')+'</i><span>Inactivité</span><p>'+esc(cpfPt(f.inactivite))+'</p></div>':'')
      +((f.support||[]).length?'<div class="cpx-sv-c"><i class="cpx-inf-i">'+cpxGI('aide')+'</i><span>Support</span><div class="cpf-sup">'+f.support.map(function(s){return '<a href="'+esc(cpfUrl(s.u)||'#')+'" target="_blank" rel="noopener"><b>'+esc(s.l)+'</b><span>↗</span></a>'}).join('')+'</div></div>':'')
    +'</div>'
    +((g.majs||[]).length?'<h3>Mises à jour récentes</h3><div class="cpx-maj">'+g.majs.map(function(m){return '<div><i></i><b>'+esc(m.d?cpfDateFr(m.d):'')+'</b><span>'+esc(m.t)+'</span></div>'}).join('')+'</div>':'')
    +'<h3>Pays exclus</h3>'+(P.length?'<p>'+esc(f.nom)+' n’accepte pas les traders de '+P.length+' pays et régions. Tape le tien pour vérifier :</p>'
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
  return cpfSec('faq',10,'',
    '<div class="cpf-faq cpx-st">'+Q.map(function(x){return '<details><summary>'+esc(x[0])+'<i aria-hidden="true">+</i></summary><p>'+esc(x[1])+'</p></details>'}).join('')+'</div>');
}

/* ─── Les animations : chaque bloc paraît quand il entre dans l'écran ─── */
var CPX_IO=null;
function cpxCalme(){return document.documentElement.classList.contains('v2-calme')||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}
function cpxVoir(el){
  if(!el||el.classList.contains('vu'))return;
  el.querySelectorAll('.cpx-st').forEach(function(s){Array.prototype.forEach.call(s.children,function(c,i){c.style.setProperty('--i',Math.min(i,14))})});
  el.classList.add('vu');
  el.querySelectorAll('.cpx-cpt').forEach(cpxCompter);
}
function cpxCompter(e){
  var v=+e.dataset.cpt, u=e.dataset.u==='1', d=+e.dataset.d||0, fin=e.innerHTML, t0=0, dur=1100;
  if(!(v>0)||cpxCalme())return;
  var f=function(x){return u?cpfUSD(x,d):cpxNbD(x,d)};
  e.textContent=f(0);
  var pas=function(t){if(!t0)t0=t;var k=Math.min(1,(t-t0)/dur),q=1-Math.pow(1-k,3);e.textContent=f(v*q);if(k<1)requestAnimationFrame(pas);else e.innerHTML=fin};
  setTimeout(function(){requestAnimationFrame(pas)},220);
}
function cpxGuideAnim(){
  var gp=document.querySelector('#cpf-host .cpx-gp'); if(!gp)return;
  if(CPX_IO){CPX_IO.disconnect();CPX_IO=null}
  if(cpxCalme()||!('IntersectionObserver' in window))return;
  gp.classList.add('cpx-anim');
  CPX_IO=new IntersectionObserver(function(L){L.forEach(function(x){if(x.isIntersecting){cpxVoir(x.target);CPX_IO.unobserve(x.target)}})},{rootMargin:'0px 0px -8% 0px',threshold:.06});
  gp.querySelectorAll('.cpx-rv').forEach(function(el){CPX_IO.observe(el)});
  // Le bandeau et l'essentiel paraissent tout de suite, l'un après l'autre
  requestAnimationFrame(function(){requestAnimationFrame(function(){cpxVoir(gp.querySelector('.cpx-gh'));setTimeout(function(){cpxVoir(gp.querySelector('.cpx-ess'))},260)})});
}
/* Le bandeau suit la souris : l'aurore et le logo bougent un peu. */
document.addEventListener('pointermove',function(e){
  if(typeof cpf==='undefined'||cpf.vue!=='guide'||e.pointerType!=='mouse')return;
  var h=document.querySelector('#cpf-host .cpx-anim .cpx-gh'); if(!h)return;
  var r=h.getBoundingClientRect(); if(e.clientY>r.bottom||e.clientY<r.top)return;
  h.style.setProperty('--mx',((e.clientX-r.left)/r.width-.5).toFixed(3));h.style.setProperty('--my',((e.clientY-r.top)/r.height-.5).toFixed(3));
},{passive:true});

function cpfTexte(t){return String(t||'').split(/\n{2,}/).map(function(p){return '<p>'+esc(p).replace(/\n/g,'<br>')+'</p>'}).join('')}

/* ─── Sommaire : ancre et suivi de lecture ─── */
function cpfAncre(id){
  var el=document.getElementById('cpf-s-'+id); if(!el)return;
  if(typeof cpxVoir==='function')cpxVoir(el);
  window.scrollTo({top:el.getBoundingClientRect().top+window.scrollY-90,behavior:'smooth'});
}
function cpfComparerFirme(id){
  cpf.onglet='eval'; cpf.f.eval={firmes:[id]}; cpf.preset=''; cpf.q=''; cpf.marche=''; cpfAller('liste');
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
function cpfGuideApres(){cpfGuideSuivi();cpxGuideAnim()}
window.addEventListener('scroll',function(){if(cpf.vue==='guide')requestAnimationFrame(cpfGuideSuivi)},{passive:true});
