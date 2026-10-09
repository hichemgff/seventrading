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

/* La note Minotor d'une firme : la moyenne des notes de ses formules d'évaluation. */
function cpfNoteFirme(f){var n=cpfE(f).map(function(p){return p.note}).filter(function(x){return x!=null&&x!==''}).map(Number);return n.length?Math.round(n.reduce(function(a,b){return a+b},0)/n.length*10)/10:null}
function cpfCouleur(f){return window.jdFirmeCouleur?jdFirmeCouleur(f.nom):'#D4AF37'}
var CPF_GFILTRES=[['tout','Toutes'],['promo','Promo en cours'],['eod','Drawdown EOD'],['sansact','Sans activation'],['direct','Comptes directs']];
/* La bibliothèque des guides : une carte par firme, à sa couleur, avec ce qu'elle fait de mieux. */
function cpfGuidesHTML(){
  var tests={tout:function(){return true},promo:function(f){return !!cpfPromoFirme(f)},eod:function(f){return cpfStats(f).dd.indexOf('EOD')>=0},
    sansact:function(f){var L=cpfLignesE(f);return L.length&&L.every(function(x){return !(Number(x.l.activation)>0)})},direct:function(f){return cpfE(f).some(function(p){return p.type==='direct'})}};
  var T=cpfFirmes(), F=T.filter(tests[cpf.gf]||tests.tout);
  var cle={nom:function(f){return f.nom.toLowerCase()},prix:function(f){var m=cpfStats(f).min;return m?m.prix:1e9},note:function(f){var n=cpfNoteFirme(f);return n==null?99:-n}}[cpf.gt]||function(f){return f.nom};
  F=F.slice().sort(function(a,b){var x=cle(a),y=cle(b);return x<y?-1:x>y?1:0});
  return '<div class="cpx-gl" data-casse="non">'
    +'<div class="cpx-hero cpx-gl-hero"><div class="cpx-hero-t"><span class="cpx-eye">Guides Minotor</span><h1>Chaque prop firm, lue <em>à la loupe</em>.</h1>'
      +'<p>Formules, drawdown, constance, payouts, frais et pays exclus : '+T.length+' guides tirés des fiches que nous tenons à jour.</p></div></div>'
    +'<div class="cpx-gl-bar"><div class="cpx-chips">'+CPF_GFILTRES.map(function(x){var n=T.filter(tests[x[0]]).length;
        return '<button type="button" class="cpx-ch'+(cpf.gf===x[0]?' on':'')+'" aria-pressed="'+(cpf.gf===x[0])+'" onclick="cpf.gf=\''+x[0]+'\';renderComparateur()">'+esc(x[1])+'<i>'+n+'</i></button>'}).join('')+'</div>'
      +'<div class="cpx-vues txt" role="group" aria-label="Trier les guides">'+[['nom','A → Z'],['prix','Prix d’entrée'],['note','Note']].map(function(x){
        return '<button type="button" class="'+(cpf.gt===x[0]?'on':'')+'" aria-pressed="'+(cpf.gt===x[0])+'" onclick="cpf.gt=\''+x[0]+'\';renderComparateur()">'+x[1]+'</button>'}).join('')+'</div></div>'
    +'<div class="cpx-gl-g">'+F.map(function(f){
      var s=cpfStats(f), pr=cpfPromoFirme(f), nE=cpfE(f).length, A=cpfPourContreAuto(f), g=f.guide||{}, pour=(g.pour&&g.pour[0])||A.pour[0]||'', note=cpfNoteFirme(f), m=cpfStatsMembres(f);
      return '<button type="button" class="cpx-gc" style="--fc:'+esc(cpfCouleur(f))+'" onclick="cpfAller(\'guide\',\''+cpfJs(f.id)+'\')">'
        +(f.logo?'<img class="cpx-gc-wm" src="'+esc(f.logo)+'" alt="" aria-hidden="true" loading="lazy">':'')
        +'<div class="cpx-gc-h">'+cpfLogo(f,'md')+(pr?'<em class="cpx-gc-p">'+esc(String(pr.remises[0]||'Promo').replace(/^-/,'').replace(/^(\d+)\s*%/,'−$1 %'))+'</em>':'')+'</div>'
        +'<h3>'+esc(f.nom)+'</h3><small class="cpx-gc-o">'+cpfDrapeau(f.pays)+esc((f.paysNom||'')+(f.annee?' · depuis '+f.annee:''))+'</small>'
        +(pour?'<p class="cpx-gc-v">'+cpxIc('ok')+esc(pour)+'</p>':'')
        +'<div class="cpx-gc-s"><span><i>Dès</i><b>'+(s.min?cpfUSD(s.min.prix,s.min.prix%1?2:0):'—')+'</b></span>'
          +'<span><i>Formules</i><b>'+nE+'</b></span>'
          +'<span><i>'+(m?'Réussite membres':note!=null?'Note Minotor':'Trustpilot')+'</i><b>'+(m?m.reussite+' %':note!=null?String(note).replace('.',',')+'<small>/10</small>':(f.trust&&f.trust.note?String(f.trust.note).replace('.',','):'—'))+'</b></span></div>'
        +'<div class="cpx-gc-f"><span class="cpx-gc-dd">'+s.dd.map(function(d){return '<i class="cpf-ddt dd-'+d.toLowerCase()+'">'+d+'</i>'}).join('')+'</span><span class="cpx-lien">Lire le guide '+cpxIc('fleche')+'</span></div>'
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
/* ─── La page ───
   Un bandeau à la couleur de la firme (logo, note Minotor, code promo), l'essentiel en six
   chiffres, une navigation qui suit la lecture, puis dix sections aux titres sobres. */
function cpfGuideHTML(f){
  var g=f.guide||{}, s=cpfStats(f), pr=cpfPromoFirme(f), t=f.trust||{}, E=cpfE(f), note=cpfNoteFirme(f);
  var etoiles=t.note?'<span class="cpf-stars" style="--n:'+(t.note/5*100).toFixed(0)+'%" aria-hidden="true">★★★★★</span>':'';
  var dd=s.dd.length>1?'Au choix':(s.dd[0]||'—');
  var freq=cpfUniq([].concat.apply([],cpfFi(f).map(function(p){return p.tailles.map(function(l){return l.frequence})})))[0]||'';
  var C=2*Math.PI*44, anneau=note!=null?'<div class="cpx-gn"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44" class="tr"/><circle cx="50" cy="50" r="44" class="fi" stroke-dasharray="'+C.toFixed(1)+'" stroke-dashoffset="'+(C*(1-note/10)).toFixed(1)+'"/></svg><b>'+String(note).replace('.',',')+'<small>/10</small></b><span>Note Minotor</span></div>':'';
  return '<div class="cpf-g cpx-gp" data-casse="non" style="--fc:'+esc(cpfCouleur(f))+'">'
  +'<div class="cpx-gh">'+(f.logo?'<img class="cpx-gh-wm" src="'+esc(f.logo)+'" alt="" aria-hidden="true">':'')
    +'<button type="button" class="cpf-back" onclick="cpfAller(\'guides\')">← Tous les guides</button>'
    +'<div class="cpx-gh-in"><div class="cpx-gh-l">'
      +'<div class="cpx-gh-id">'+cpfLogo(f,'lg')+'<div><span class="cpx-eye">Guide Minotor</span><h1>'+esc(f.nom)+'</h1>'
        +'<p class="cpf-g-by">'+(f.majLe?'Mis à jour le '+esc(cpfDateFr(f.majLe)):'Fiche Minotor')+'</p></div></div>'
      +'<div class="cpf-g-meta"><span class="cpf-tag">'+cpfDrapeau(f.pays)+' '+esc(f.paysNom||'')+(f.annee?' · depuis '+f.annee:'')+'</span>'
        +(cpfStatsMembres(f)?'<span class="cpf-tag cpf-tag-m" data-tip="Réussite des évaluations chez les membres Minotor">'+cpfStatsMembres(f).reussite+' % de réussite chez les membres</span>':'')
        +(t.note?'<a class="cpf-tp" href="'+esc(cpfUrl(t.url)||'#')+'" target="_blank" rel="noopener"><b>'+String(t.note).replace('.',',')+'</b>'+etoiles+'<span>'+(t.avis?cpfMille(t.avis)+' avis Trustpilot':'Trustpilot')+'</span></a>':'')+'</div>'
      +'<p class="cpf-g-acc">'+(g.accroche?esc(g.accroche):esc(f.nom)+' en clair : '+E.length+' formule'+(E.length>1?'s':'')+', drawdown '+esc(s.dd.join(' / ')||'—')+(s.split?', profit split '+esc(cpfSplitCourt(s.split)):'')+'. Tout ce qu’il faut savoir avant d’acheter.')+'</p>'
      +'<div class="cpf-g-cta">'
        +(cpfUrl(f.lien||f.site)?'<a class="cpf-btn light" href="'+esc(cpfUrl(f.lien||f.site))+'" target="_blank" rel="noopener" onclick="cpfCompter&&cpfCompter(\'site\',\''+cpfJs(f.id)+'\')">Voir '+esc(f.nom)+' ↗</a>':'')
        +'<button type="button" class="cpf-btn ghost" onclick="cpfComparerFirme(\''+cpfJs(f.id)+'\')">Ses comptes dans le comparateur</button>'
        +(cpfUrl(f.faq)?'<a class="cpf-btn ghost" href="'+esc(cpfUrl(f.faq))+'" target="_blank" rel="noopener">FAQ officielle ↗</a>':'')
      +'</div></div>'
      +'<aside class="cpx-gh-r">'+anneau
        +'<div class="cpx-gpromo cpf-g-card-h">'+(pr
          ?'<span class="cpf-lbl">Code promo</span>'+(pr.code?cpfCode(pr.code,pr.remises[0]):'<b class="cpf-sanscode">'+(pr.cache?'Code à venir':'Remise sans code')+'</b>')
            +'<p><b>'+esc(pr.remises.join(' / '))+'</b> sur '+esc(pr.tout?'toute la gamme':cpfListe(pr.plans))+(pr.fin?' · jusqu’au '+esc(pr.fin):'')+'</p>'
          :'<span class="cpf-lbl">Code promo</span><p class="cpf-mu">Pas de code officiel en ce moment.</p>')+'</div>'
      +'</aside></div></div>'
  +'<div class="cpx-ess">'
    +'<div><span>Prix d’entrée</span><b class="vert">'+(s.min?cpfUSD(s.min.prix,s.min.prix%1?2:0):'—')+'</b><small>'+(s.min?esc(s.min.p.nom+' '+cpfK(s.min.l.t)):'')+'</small></div>'
    +'<div><span>Drawdown</span><b>'+esc(dd)+'</b><small>'+esc(s.dd.map(function(d){return CPF_DD[d]||d}).join(' ou '))+'</small></div>'
    +'<div><span>Profit split</span><b>'+esc(cpfSplitCourt(s.split)||'—')+'</b><small>'+esc(s.splits.length>1?s.splits.length+' variantes selon la formule':'en compte financé')+'</small></div>'
    +'<div><span>Formules</span><b>'+E.length+'</b><small>'+esc(E.length<=3?E.map(function(p){return p.nom}).join(' · '):E.slice(0,2).map(function(p){return p.nom}).join(' · ')+'…')+'</small></div>'
    +'<div><span>Payouts</span><b class="petit">'+esc(freq||'—')+'</b><small>la règle la plus courante</small></div>'
    +'<div><span>Comptes max</span><b class="petit">'+esc(f.comptesMax||'—')+'</b><small>en même temps</small></div>'
  +'</div>'
  +'<nav class="cpf-g-toc cpx-nav" aria-label="Sommaire"><div class="cpx-nav-l">'
    +CPF_SECTIONS.map(function(x){return '<a href="#cpf-s-'+x[0]+'" data-s="'+x[0]+'" onclick="event.preventDefault();cpfAncre(\''+x[0]+'\')">'+x[1]+'</a>'}).join('')
    +'</div><div class="cpf-g-prog"><i></i></div></nav>'
  +'<div class="cpf-g-content">'
    +cpfSecPresentation(f)+cpfSecEvals(f)+cpfSecRegles(f)+cpfSecStyles(f)+cpfSecPlateformes(f)
    +cpfSecCommissions(f)+cpfSecFinance(f)+cpfSecVerdict(f)+cpfSecSavoir(f)+cpfSecFaq(f)
    +'<p class="cpf-g-src">'+esc(f.source||'')+' Les règles des prop firms changent souvent : vérifie toujours sur le site officiel avant d’acheter.</p>'
  +'</div></div>';
}
/* Une section : son icône, son titre (un nom, pas une question) et ce qu'on y trouve. */
var cpfSecF=null;
function cpfSec(id,n,titre,corps){
  var sous=(CPF_SOUS[id]||'').replace('{f}',cpfSecF?cpfSecF.nom:'');
  return '<section class="cpf-s cpx-s" id="cpf-s-'+id+'"><header class="cpx-s-h"><i class="cpx-s-ic" aria-hidden="true"><svg viewBox="0 0 24 24">'+(CPF_SIC[id]||'')+'</svg></i>'
    +'<div><h2>'+esc(CPF_SECTIONS[n-1][1])+'</h2>'+(sous?'<p>'+esc(sous)+'</p>':'')+'</div></header>'+corps+'</section>';
}
function cpfTexte(t){return String(t||'').split(/\n{2,}/).map(function(p){return '<p>'+esc(p).replace(/\n/g,'<br>')+'</p>'}).join('')}

function cpfSecPresentation(f){
  cpfSecF=f;
  var g=f.guide||{}, flux=cpfUniq([].concat.apply([],cpfLignesE(f).map(function(x){return x.l.plateformes||[]}))).map(function(p){return cpfPlateforme(p).nom});
  return cpfSec('presentation',1,'',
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
  var E=cpfE(f); if(!E.length)return cpfSec('evaluations',2,'','<p class="cpf-mu">Aucune formule renseignée.</p>');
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
  return cpfSec('evaluations',2,'',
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
  return cpfSec('regles',3,'',
    '<h3>Le drawdown</h3>'+dd+cartes
    +'<h3>La constance</h3><p>La constance limite la part d’une seule journée dans le profit total : au-delà, il faut continuer à trader pour diluer cette journée.</p>'+anneaux
    +'<h3>Les news</h3>'+(newsH||'<p class="cpf-mu">Non renseigné.</p>')
    +'<h3>Les horaires</h3><p>'+(f.flat?'Toutes les positions doivent être clôturées avant <b>'+esc(f.flat)+'</b> (heure de Paris), du lundi au vendredi. Aucune position ne passe le week-end.':'Positions à clôturer avant la fermeture du marché.')+'</p>'
    +'<h3>Le nombre de comptes</h3><div class="cpf-chipline"><span>Comptes simultanés</span><b>'+esc(f.comptesMax||'—')+'</b></div>');
}
function cpfSecStyles(f){
  var S=f.styles||[]; if(!S.length)return cpfSec('styles',4,'','<p class="cpf-mu">Non renseigné.</p>');
  return cpfSec('styles',4,'',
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
  return cpfSec('plateformes',5,'',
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
  return cpfSec('commissions',6,'',
    (C.length?'<p>Commission par contrat pour un aller-retour complet (ouverture et fermeture), frais d’exchange inclus.</p><div class="cpf-comm">'+C.map(function(c){
      return '<div><span>'+esc(c.c)+'</span><b>'+cpfUSD(c.p,2)+'</b>'+(c.s?'<small>'+esc(c.s)+'</small>':'')+'<i style="width:'+((c.p||0)/mx*100).toFixed(0)+'%"></i></div>'}).join('')+'</div>'
      :'<p class="cpf-mu">Commissions non renseignées.</p>')
    +'<h3>Les contrats autorisés</h3>'+lim);
}
function cpfSecFinance(f){
  var F=cpfFi(f); if(!F.length)return cpfSec('finance',7,'','<p class="cpf-mu">Non renseigné.</p>');
  var L=cpfLignesE(f), act=L.every(function(x){return !(Number(x.l.activation)>0)});
  var T=cpfOngletsPlans(f,F,'gFin','finance'), p=F[T.i], l=p.tailles[0]||{};
  var etapes='<div class="cpf-steps">'+[['Évaluation','Atteindre l’objectif'],['Activation',act?'Aucun frais':'Frais selon la formule'],['Trading','Compte financé'],['Payout',l.frequence||'Selon la formule']].map(function(x,i){
    return '<div><i>'+(i+1)+'</i><b>'+esc(x[0])+'</b><span>'+esc(x[1])+'</span></div>'}).join('<em>›</em>')+'</div>';
  var durci=l.ddType==='TRAIL'&&L.some(function(x){return x.l.ddType==='EOD'});
  var tuiles=[['Fréquence',l.frequence],['Buffer / jours',l.buffer],['Payout cap',l.cap],['Drawdown financé',(CPF_DD[l.ddType]||l.ddType||'')+(l.dd?' · '+cpfUSD(l.dd):'')],
    ['Profit split',l.split],['Cohérence',l.coherence],['DLL financé',l.dll],['Sizing',l.sizing],['News',l.news],['Modèle',CPF_MODELES[l.modele]||l.modele]];
  return cpfSec('finance',7,'',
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
  return cpfSec('verdict',8,'',
    '<div class="cpf-pc"><div class="ok"><b>Points forts</b><ul>'+pour.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul></div>'
    +'<div class="bad"><b>Points faibles</b><ul>'+(contre.length?contre.map(function(x){return '<li>'+esc(x)+'</li>'}).join(''):'<li>Rien de bloquant relevé dans les données.</li>')+'</ul></div></div>'
    +cpfMembresHTML(f)
    +'<h3>Pour qui</h3>'+qui
    +'<h3>Nos notes, formule par formule</h3>'+(notes.length?'<div class="cpf-notes">'+notes.map(function(p,i){
      return '<div>'+cpfAnneau(p.note,'lg')+'<span><b>'+esc(p.nom)+(i===0&&notes.length>1?' <em>Notre préféré</em>':'')+'</b>'+(p.avis?'<p>'+esc(p.avis)+'</p>':'')+'<i class="'+(p.note>=8?'haut':p.note>=6?'moyen':'bas')+'" style="width:'+(p.note*10)+'%"></i></span></div>'}).join('')+'</div>'
      :'<p class="cpf-mu">Les notes Minotor de ces formules arrivent bientôt.</p>'));
}
function cpfSecSavoir(f){
  var g=f.guide||{}, pr=cpfPromoFirme(f), P=f.paysInterdits||[];
  return cpfSec('savoir',9,'',
    '<h3>Promotions</h3>'+(pr?'<div class="cpf-alert info"><b>Promo en cours</b><p>'+esc(pr.remises.join(' / '))+' sur '+esc(pr.tout?'toute la gamme':cpfListe(pr.plans))+(pr.code?' avec le code '+esc(pr.codes.join(', ')):pr.cache?' (code à venir)':' (sans code)')+(pr.fin?', jusqu’au '+esc(pr.fin):'')+'.</p></div>':'<p class="cpf-mu">Pas de promo officielle en ce moment.</p>')
    +((f.support||[]).length?'<h3>Support</h3><div class="cpf-sup">'+f.support.map(function(s){return '<a href="'+esc(cpfUrl(s.u)||'#')+'" target="_blank" rel="noopener"><b>'+esc(s.l)+'</b><span>↗</span></a>'}).join('')+'</div>':'')
    +(f.inactivite?'<h3>Inactivité</h3><p>'+esc(f.inactivite)+'.</p>':'')
    +((g.majs||[]).length?'<h3>Mises à jour récentes</h3><ul class="cpf-ul">'+g.majs.map(function(m){return '<li><b>'+esc(m.d?cpfDateFr(m.d):'')+'</b> '+esc(m.t)+'</li>'}).join('')+'</ul>':'')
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
