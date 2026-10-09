/* ══════════════════════════════════════════════════════════════════
   COMPTABILITÉ — LE BILAN POUR LE COMPTABLE
   Un document A4 aux couleurs de la maison (bandeau noir et or, puis papier
   clair qui s'imprime bien) : synthèse en $ et en €, mois par mois, par prop
   firm, dépenses par nature, détail des dépenses et des payouts, justificatifs
   du coffre-fort, note. Aperçu dans la page, « Enregistrer en PDF » passe par
   l'impression du navigateur (texte net et sélectionnable), et les lignes se
   téléchargent en CSV pour un tableur.
   Injecté par outils/comparateur/injecte.py.
   ══════════════════════════════════════════════════════════════════ */
var CPB={per:'',de:'',a:'',taux:0,nom:'',note:'',sec:{mois:true,firmes:true,nature:true,dep:true,pay:true,docs:true},ouvert:false};

function cpbAns(){
  var a=acctData();
  return [...new Set(a.expenses.concat(a.payouts).map(function(r){return String(r.date||'').slice(0,4)}).filter(function(x){return /^\d{4}$/.test(x)}))].sort().reverse();
}
/* La période : une année, les 12 derniers mois, tout, ou de tel mois à tel mois. */
function cpbBornes(){
  var t=todayISO(), per=CPB.per;
  if(/^\d{4}$/.test(per)){var fin=per+'-12-31';return {de:per+'-01-01',a:fin>t?t:fin,lib:'Année '+per}}
  if(per==='12'){
    var y=+t.slice(0,4),m=+t.slice(5,7)-11;if(m<1){m+=12;y--}
    var de=y+'-'+String(m).padStart(2,'0')+'-01';
    return {de:de,a:t,lib:'Les 12 derniers mois'};
  }
  if(per==='perso'){
    var d=/^\d{4}-\d{2}$/.test(CPB.de)?CPB.de:t.slice(0,7), f=/^\d{4}-\d{2}$/.test(CPB.a)?CPB.a:t.slice(0,7);
    if(f<d){var x=d;d=f;f=x}
    var fy=+f.slice(0,4),fm=+f.slice(5,7);
    return {de:d+'-01',a:f+'-'+String(new Date(fy,fm,0).getDate()).padStart(2,'0'),lib:monthLabel(d)+(f!==d?' → '+monthLabel(f):'')};
  }
  var a=acctData(), dates=a.expenses.concat(a.payouts).map(function(r){return r.date}).filter(Boolean).sort();
  return {de:dates[0]||t,a:dates[dates.length-1]||t,lib:'Toutes périodes'};
}
function cpbDateLongue(iso){
  var d=new Date(String(iso).slice(0,10)+'T00:00:00');
  return isNaN(d)?'—':d.toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'}).replace(/^1 /,'1er ');
}
function cpbDateCourte(iso){
  var d=new Date(String(iso).slice(0,10)+'T00:00:00');
  return isNaN(d)?'—':d.toLocaleDateString('fr-FR',{day:'2-digit',month:'2-digit',year:'numeric'});
}
// L'espace fine des milliers (U+202F) manque à certaines polices d'impression : espace insécable.
function cpbNb(n){return Math.abs(n).toLocaleString('fr-FR',{minimumFractionDigits:2,maximumFractionDigits:2}).replace(/[\u202f\u00a0 ]/g,'\u00a0')}
function cpbUsd(v){var n=Number(v)||0;return (n<0?'−':'')+cpbNb(n)+'\u00a0$'}
function cpbEur(v){var n=(Number(v)||0)/(CPB.taux||1.13345);return (n<0?'−':'')+cpbNb(n)+'\u00a0€'}
/* La nature d'une dépense, d'après son libellé. */
function cpbNature(e){
  var c=typeof cpaSansAccent==='function'?cpaSansAccent(String(e.comment||'')).toLowerCase():String(e.comment||'').toLowerCase();
  if(/activation/.test(c))return 'Activations de comptes financés';
  if(/reset|reinitialisation/.test(c))return 'Resets';
  if(/abonnement|subscription|mensuel|monthly/.test(c))return 'Abonnements';
  if(/data|plateforme|platform|licence|license|ninjatrader|tradovate|rithmic/.test(c))return 'Plateformes et données';
  return 'Achats d\'évaluations';
}
function cpbDonnees(){
  var B=cpbBornes(), a=acctData(), data=getUserData()||{};
  var dans=function(r){var d=String(r.date||'').slice(0,10);return d>=B.de&&d<=B.a};
  var tri=function(x,y){return (x.date||'').localeCompare(y.date||'')};
  var exp=a.expenses.filter(dans).sort(tri), pay=a.payouts.filter(dans).sort(tri);
  var S=typeof cpStats==='function'?cpStats(exp,pay):null;
  // Mois par mois, du premier au dernier mois de la période.
  var mois=[], k=B.de.slice(0,7), cum=0;
  while(k<=B.a.slice(0,7)&&mois.length<240){
    var p=pay.filter(function(r){return monthKey(r.date)===k}).reduce(function(s,r){return s+(Number(r.amount)||0)},0);
    var d=exp.filter(function(r){return monthKey(r.date)===k}).reduce(function(s,r){return s+(Number(r.price)||0)},0);
    cum+=p-d; mois.push({k:k,p:p,d:d,net:p-d,cum:cum}); k=nextMonthKey(k);
  }
  var nat={};
  exp.forEach(function(e){var n=cpbNature(e);nat[n]=nat[n]||{n:0,m:0};nat[n].n++;nat[n].m+=Number(e.price)||0});
  var docs=(data.vault||[]).filter(function(v){var d=String(v.date||'').slice(0,10);return d>=B.de&&d<=B.a}).sort(tri);
  var brut=0,approx=false;
  pay.forEach(function(r){var b=Number(r.brut)||0;if(!(b>0)){b=(typeof cptaBrutEstime==='function'?cptaBrutEstime(data,r):0)||Number(r.amount)||0;approx=true}brut+=b});
  return {B:B,exp:exp,pay:pay,S:S,mois:mois,nat:nat,docs:docs,brut:brut,approx:approx};
}

/* ─── La fenêtre : réglages à gauche, aperçu à droite ─── */
function cpbOuvrir(){
  if(!CPB.per){var ans=cpbAns();CPB.per=ans.indexOf(todayISO().slice(0,4))>=0?todayISO().slice(0,4):(ans[0]||'tout')}
  if(!CPB.taux)CPB.taux=typeof B30_TAUX_DEFAUT!=='undefined'?B30_TAUX_DEFAUT:1.13345;
  if(!CPB.nom){var pr=((getUserData()||{}).profil)||{};CPB.nom=[pr.prenom,pr.nom].filter(Boolean).join(' ')||pr.pseudo||''}
  var ov=document.getElementById('cpb');
  if(!ov){
    ov=document.createElement('div');ov.id='cpb';ov.className='cpb-ov';ov.setAttribute('data-casse','non');
    ov.addEventListener('mousedown',function(e){if(e.target===ov)cpbFermer()});
    document.body.appendChild(ov);
  }
  CPB.ouvert=true;ov.classList.add('on');document.documentElement.classList.add('cpa-bloque');
  cpbRendre();
}
function cpbFermer(){
  var ov=document.getElementById('cpb');if(ov)ov.classList.remove('on');
  document.documentElement.classList.remove('cpa-bloque');CPB.ouvert=false;
}
document.addEventListener('keydown',function(e){
  if(CPB.ouvert&&e.key==='Escape'&&!document.querySelector('.jd-cal,.jd-cf-pop.on')){e.preventDefault();cpbFermer()}
});
function cpbRendre(){
  var ov=document.getElementById('cpb');if(!ov)return;
  var ans=cpbAns(), opts=ans.map(function(y){return [y,y]}).concat([['12','12 mois'],['tout','Tout'],['perso','Choisir']]);
  var sec=[['mois','Mois par mois'],['firmes','Par prop firm'],['nature','Dépenses par nature'],['dep','Détail des dépenses'],['pay','Détail des payouts'],['docs','Justificatifs du coffre-fort']];
  ov.innerHTML='<div class="cpb" role="dialog" aria-modal="true" aria-label="Bilan pour le comptable">'
    +'<aside class="cpb-reg">'
      +'<div class="cpb-reg-h"><div class="cpa-sur">Comptabilité</div><h2>Bilan pour ton comptable</h2><p>Un document propre, en dollars et en euros, à enregistrer en PDF ou à imprimer.</p></div>'
      +'<div class="cpb-bloc"><div class="cpa-lab">Période</div><div class="cpa-chips">'+opts.map(function(o){
        return '<button type="button" class="cpa-chip'+(CPB.per===o[0]?' on':'')+'" onclick="cpbChamp(\'per\',\''+o[0]+'\')">'+o[1]+'</button>'}).join('')+'</div>'
        +(CPB.per==='perso'?'<div class="cpa-ligne"><label class="cpa-champ"><span>Du mois</span><input type="month" value="'+esc(CPB.de)+'" onchange="cpbChamp(\'de\',this.value)"/></label><label class="cpa-champ"><span>Au mois</span><input type="month" value="'+esc(CPB.a)+'" onchange="cpbChamp(\'a\',this.value)"/></label></div>':'')
      +'</div>'
      +'<div class="cpb-bloc"><label class="cpa-champ"><span>Nom sur le document</span><input value="'+esc(CPB.nom)+'" placeholder="Prénom Nom" onchange="cpbChamp(\'nom\',this.value)"/></label></div>'
      +'<div class="cpb-bloc"><label class="cpa-champ"><span>Taux de conversion <i>1 € = … $</i></span><input type="number" step="0.00001" inputmode="decimal" value="'+CPB.taux+'" onchange="cpbChamp(\'taux\',this.value)"/></label>'
        +'<p class="cpa-aide-mini">Taux indicatif unique ; ton comptable peut appliquer le taux du jour de chaque opération.</p></div>'
      +'<div class="cpb-bloc"><div class="cpa-lab">Sections</div><div class="cpb-secs">'+sec.map(function(s){
        return '<button type="button" class="cpb-sec" role="switch" aria-checked="'+!!CPB.sec[s[0]]+'" onclick="cpbSection(\''+s[0]+'\')"><span class="cpa-int" aria-hidden="true"><i></i></span>'+s[1]+'</button>'}).join('')+'</div></div>'
      +'<div class="cpb-bloc"><label class="cpa-champ"><span>Note pour ton comptable <i>facultatif</i></span><textarea rows="3" placeholder="Statut, régime fiscal, précisions…" onchange="cpbChamp(\'note\',this.value)">'+esc(CPB.note)+'</textarea></label></div>'
      +'<div class="cpb-act">'
        +'<button type="button" class="cp-btn cp-or cpb-go" onclick="cpbImprimer()"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7.5 10.5L12 15l4.5-4.5"/><path d="M5 19h14"/></svg>Enregistrer en PDF</button>'
        +'<button type="button" class="cp-btn" onclick="cpbCsv()">Lignes en CSV</button>'
      +'</div>'
      +'<p class="cpa-aide-mini">« Enregistrer en PDF » ouvre l\'impression : choisis « Enregistrer au format PDF » comme imprimante.</p>'
    +'</aside>'
    +'<section class="cpb-apercu"><button type="button" class="cpa-x cpb-x" onclick="cpbFermer()" aria-label="Fermer">×</button><div class="cpb-pages" id="cpb-pages">'+cpbDocHTML()+'</div></section>'
    +'</div>';
}
function cpbChamp(k,v){
  if(k==='taux')v=parseFloat(String(v).replace(',','.'))||CPB.taux;
  CPB[k]=v;
  if(k==='per'&&v==='perso'&&!CPB.de){var t=todayISO().slice(0,7);CPB.de=t.slice(0,4)+'-01';CPB.a=t}
  if(k==='nom'||k==='note'||k==='taux'){var p=document.getElementById('cpb-pages');if(p)p.innerHTML=cpbDocHTML();return}
  cpbRendre();
}
function cpbSection(k){CPB.sec[k]=!CPB.sec[k];cpbRendre()}

/* ─── Le document ─── */
function cpbDocHTML(){
  var D=cpbDonnees(), S=D.S||{payout:0,spent:0,net:0,achats:0,val:0,paid:0,liste:[]}, B=D.B;
  var mail=(typeof currentUser!=='undefined'&&currentUser&&currentUser.email)||'';
  var logo='<svg class="cpb-logo" viewBox="0 0 120 120" aria-hidden="true"><use href="#jd-seal"/></svg>';
  var kpi=function(cls,lab,usd,sous){return '<div class="cpb-k '+cls+'"><span>'+lab+'</span><b>'+cpbUsd(usd)+'</b><em>≈ '+cpbEur(usd)+'</em>'+(sous?'<small>'+sous+'</small>':'')+'</div>'};
  var h='<article class="cpb-doc">'
    +'<header class="cpb-tete">'+logo+'<div class="cpb-marque"><b>MINOTOR</b><span>'+'TRADING'.split('').map(function(c){return '<i>'+c+'</i>'}).join('')+'</span></div>'
      +'<div class="cpb-tete-d"><span>Bilan de trading · prop firms</span><b>'+esc(B.lib)+'</b><em>Du '+cpbDateLongue(B.de)+' au '+cpbDateLongue(B.a)+'</em></div></header>'
    +'<div class="cpb-id"><div><span>Établi pour</span><b>'+esc(CPB.nom||'—')+'</b>'+(mail?'<em>'+esc(mail)+'</em>':'')+'</div>'
      +'<div><span>Établi le</span><b>'+cpbDateLongue(todayISO())+'</b><em>Montants en dollars US · équivalent en euros au taux de 1 € = '+String(CPB.taux).replace('.',',')+' $</em></div></div>'
    +'<section class="cpb-s"><h3>Synthèse</h3><div class="cpb-kpis">'
      +kpi('in','Payouts reçus',S.payout,cpPlur(D.pay.length,'versement'))
      +kpi('out','Dépenses',S.spent,cpPlur(D.exp.length,'opération'))
      +kpi('net '+(S.net>=0?'pos':'neg'),'Résultat net',S.net,S.spent>0?'Rapport payouts / dépenses : '+cpNb(S.payout/S.spent,2):'')
    +'</div>'
    +'<table class="cpb-t mini"><tbody>'
      +'<tr><td>Montant demandé aux prop firms (avant profit split et frais)</td><td class="n">'+(D.approx?'≈ ':'')+cpbUsd(D.brut)+'</td></tr>'
      +'<tr><td>Part conservée par les prop firms et frais de retrait</td><td class="n">'+(D.approx?'≈ ':'')+cpbUsd(Math.max(0,D.brut-S.payout))+'</td></tr>'
      +'<tr><td>Comptes d\'évaluation achetés · validés · ayant versé un payout</td><td class="n">'+S.achats+' · '+S.val+' · '+S.paid+'</td></tr>'
    +'</tbody></table>'
    +(D.approx?'<p class="cpb-note">≈ : le montant demandé n\'a pas été saisi pour tous les payouts ; il est estimé d\'après le profit split de la formule.</p>':'')
    +'</section>';
  if(CPB.sec.mois&&D.mois.length){
    var mx=Math.max(1,...D.mois.map(function(m){return Math.max(m.p,m.d)}));
    var W=640,Hh=120,bw=Math.min(18,(W/D.mois.length)*0.3);
    var bars=D.mois.map(function(m,i){
      var x=(i+0.5)*W/D.mois.length;
      return '<rect x="'+(x-bw-1).toFixed(1)+'" y="'+(Hh-m.p/mx*Hh).toFixed(1)+'" width="'+bw.toFixed(1)+'" height="'+(m.p/mx*Hh).toFixed(1)+'" rx="2" class="in"/>'
        +'<rect x="'+(x+1).toFixed(1)+'" y="'+(Hh-m.d/mx*Hh).toFixed(1)+'" width="'+bw.toFixed(1)+'" height="'+(m.d/mx*Hh).toFixed(1)+'" rx="2" class="out"/>'
        +'<text x="'+x.toFixed(1)+'" y="'+(Hh+14)+'" text-anchor="middle">'+esc(cpMoisCourt(m.k))+'</text>';
    }).join('');
    h+='<section class="cpb-s"><h3>Mois par mois</h3>'
      +(D.mois.length>1?'<figure class="cpb-graphe"><svg viewBox="0 -6 '+W+' '+(Hh+24)+'" role="img" aria-label="Payouts et dépenses par mois"><line x1="0" x2="'+W+'" y1="'+Hh+'" y2="'+Hh+'" class="axe"/>'+bars+'</svg>'
        +'<figcaption><i class="in"></i>Payouts reçus<i class="out"></i>Dépenses</figcaption></figure>':'')
      +'<table class="cpb-t"><thead><tr><th>Mois</th><th class="n">Payouts</th><th class="n">Dépenses</th><th class="n">Net</th><th class="n">Net cumulé</th><th class="n">Net en €</th></tr></thead><tbody>'
      +D.mois.map(function(m){return '<tr><td>'+esc(monthLabel(m.k))+'</td><td class="n">'+(m.p?cpbUsd(m.p):'—')+'</td><td class="n">'+(m.d?cpbUsd(m.d):'—')+'</td><td class="n '+(m.net<0?'neg':'')+'">'+cpbUsd(m.net)+'</td><td class="n">'+cpbUsd(m.cum)+'</td><td class="n">'+cpbEur(m.net)+'</td></tr>'}).join('')
      +'</tbody><tfoot><tr><td>Total</td><td class="n">'+cpbUsd(S.payout)+'</td><td class="n">'+cpbUsd(S.spent)+'</td><td class="n">'+cpbUsd(S.net)+'</td><td></td><td class="n">'+cpbEur(S.net)+'</td></tr></tfoot></table></section>';
  }
  if(CPB.sec.firmes&&S.liste.length){
    h+='<section class="cpb-s"><h3>Par prop firm</h3><table class="cpb-t"><thead><tr><th>Prop firm</th><th class="n">Comptes</th><th class="n">Dépenses</th><th class="n">Payouts</th><th class="n">Net</th><th class="n">Net en €</th></tr></thead><tbody>'
      +S.liste.map(function(f){var n=f.payout-f.spent;return '<tr><td><span class="cpb-f">'+(fLogo(f.nom||'')||'')+esc(f.nom||'Sans prop firm')+'</span></td><td class="n">'+f.achats+'</td><td class="n">'+cpbUsd(f.spent)+'</td><td class="n">'+cpbUsd(f.payout)+'</td><td class="n '+(n<0?'neg':'')+'">'+cpbUsd(n)+'</td><td class="n">'+cpbEur(n)+'</td></tr>'}).join('')
      +'</tbody></table></section>';
  }
  var natK=Object.keys(D.nat);
  if(CPB.sec.nature&&natK.length){
    h+='<section class="cpb-s"><h3>Dépenses par nature</h3><table class="cpb-t"><thead><tr><th>Nature</th><th class="n">Opérations</th><th class="n">Montant</th><th class="n">En €</th><th class="n">Part</th></tr></thead><tbody>'
      +natK.sort(function(x,y){return D.nat[y].m-D.nat[x].m}).map(function(k){var v=D.nat[k];return '<tr><td>'+esc(k)+'</td><td class="n">'+v.n+'</td><td class="n">'+cpbUsd(v.m)+'</td><td class="n">'+cpbEur(v.m)+'</td><td class="n"><span class="cpb-part"><i style="width:'+(S.spent?v.m/S.spent*100:0).toFixed(1)+'%"></i></span>'+(S.spent?Math.round(v.m/S.spent*100):0)+' %</td></tr>'}).join('')
      +'</tbody></table></section>';
  }
  if(CPB.sec.dep){
    h+='<section class="cpb-s cpb-saut"><h3>Détail des dépenses <small>'+cpPlur(D.exp.length,'ligne')+'</small></h3>'+(D.exp.length?'<table class="cpb-t det"><thead><tr><th>Date</th><th>Prop firm</th><th>Compte</th><th>Libellé</th><th class="n">Montant</th><th class="n">En €</th></tr></thead><tbody>'
      +D.exp.map(function(r){return '<tr><td>'+cpbDateCourte(r.date)+'</td><td>'+esc(r.propfirm||'—')+'</td><td>'+esc(r.account||'—')+'</td><td>'+esc(r.comment||cpbNature(r))+'</td><td class="n">'+cpbUsd(r.price)+'</td><td class="n">'+cpbEur(r.price)+'</td></tr>'}).join('')
      +'</tbody><tfoot><tr><td colspan="4">Total des dépenses</td><td class="n">'+cpbUsd(S.spent)+'</td><td class="n">'+cpbEur(S.spent)+'</td></tr></tfoot></table>':'<p class="cpb-vide">Aucune dépense sur la période.</p>')+'</section>';
  }
  if(CPB.sec.pay){
    h+='<section class="cpb-s"><h3>Détail des payouts <small>'+cpPlur(D.pay.length,'ligne')+'</small></h3>'+(D.pay.length?'<table class="cpb-t det"><thead><tr><th>Date</th><th>Prop firm</th><th>Compte</th><th class="n">Demandé</th><th class="n">Frais et part firme</th><th class="n">Reçu</th><th class="n">Reçu en €</th></tr></thead><tbody>'
      +D.pay.map(function(r){var b=Number(r.brut)||0,n=Number(r.amount)||0;return '<tr><td>'+cpbDateCourte(r.date)+'</td><td>'+esc(r.propfirm||'—')+'</td><td>'+esc(r.account||'—')+'</td><td class="n">'+(b?cpbUsd(b):'—')+'</td><td class="n">'+(b?cpbUsd(b-n):'—')+'</td><td class="n">'+cpbUsd(n)+'</td><td class="n">'+cpbEur(n)+'</td></tr>'}).join('')
      +'</tbody><tfoot><tr><td colspan="5">Total reçu</td><td class="n">'+cpbUsd(S.payout)+'</td><td class="n">'+cpbEur(S.payout)+'</td></tr></tfoot></table>':'<p class="cpb-vide">Aucun payout sur la période.</p>')+'</section>';
  }
  if(CPB.sec.docs){
    h+='<section class="cpb-s"><h3>Justificatifs <small>coffre-fort</small></h3>'+(D.docs.length?'<table class="cpb-t det"><thead><tr><th>Date</th><th>Document</th><th>Prop firm</th><th>Nature</th><th class="n">Montant</th></tr></thead><tbody>'
      +D.docs.map(function(v){return '<tr><td>'+cpbDateCourte(v.date)+'</td><td>'+esc(v.name||'—')+'</td><td>'+esc(v.propfirm||'—')+'</td><td>'+(v.doc==='facture'?'Facture d\'achat':'Preuve de payout')+'</td><td class="n">'+(Number(v.amount)>0?cpbUsd(v.amount):'—')+'</td></tr>'}).join('')
      +'</tbody></table><p class="cpb-note">Les fichiers sont conservés sur l\'appareil du trader (coffre-fort Minotor) et peuvent être fournis sur demande.</p>':'<p class="cpb-vide">Aucun justificatif enregistré sur la période.</p>')+'</section>';
  }
  if(String(CPB.note||'').trim())h+='<section class="cpb-s"><h3>Note</h3><p class="cpb-texte">'+esc(CPB.note).replace(/\n/g,'<br>')+'</p></section>';
  h+='<footer class="cpb-pied"><span>Document établi avec Minotor Trading à partir des montants déclarés par le trader.</span><span>minotortrading.com</span></footer></article>';
  return h;
}

/* Le PDF : l'impression du navigateur, sur le seul document. */
function cpbImprimer(){
  var vieux=document.getElementById('cpb-print');if(vieux)vieux.remove();
  var d=document.createElement('div');d.id='cpb-print';d.setAttribute('data-casse','non');d.innerHTML=cpbDocHTML();
  document.body.appendChild(d);
  var titre=document.title;
  document.title='Bilan Minotor — '+cpbBornes().lib+(CPB.nom?' — '+CPB.nom:'');
  document.documentElement.classList.add('cpb-imprime');
  var fin=function(){document.documentElement.classList.remove('cpb-imprime');document.title=titre;var x=document.getElementById('cpb-print');if(x)x.remove();window.removeEventListener('afterprint',fin)};
  window.addEventListener('afterprint',fin);
  setTimeout(function(){try{window.print()}catch(_){}setTimeout(function(){if(document.documentElement.classList.contains('cpb-imprime')&&!matchMedia('print').matches)fin()},1500)},60);
}
function cpbCsv(){
  var D=cpbDonnees(), c=function(v){v=String(v==null?'':v);return /[;"\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
  var n=function(v){return (Number(v)||0).toFixed(2).replace('.',',')}, eu=function(v){return ((Number(v)||0)/(CPB.taux||1.13345)).toFixed(2).replace('.',',')};
  var L=[['Type','Date','Prop firm','Compte','Libellé','Demandé ($)','Montant ($)','Montant (€)']];
  D.exp.forEach(function(r){L.push(['Dépense',r.date,r.propfirm,r.account,r.comment||cpbNature(r),'',n(-(Number(r.price)||0)),eu(-(Number(r.price)||0))])});
  D.pay.forEach(function(r){L.push(['Payout',r.date,r.propfirm,r.account,r.comment,Number(r.brut)>0?n(r.brut):'',n(r.amount),eu(r.amount)])});
  L.sort(function(x,y){return x===L[0]?-1:y===L[0]?1:String(x[1]).localeCompare(String(y[1]))});
  var txt='﻿'+L.map(function(l){return l.map(c).join(';')}).join('\r\n');
  var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'text/csv;charset=utf-8'}));
  a.download='bilan-minotor-'+(CPB.per==='perso'?CPB.de+'_'+CPB.a:CPB.per)+'.csv';
  document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500);
}
