/* ══════════════════════════════════════════════════════════════════
   COMPTABILITÉ — LE BILAN POUR LE COMPTABLE
   Au style d'Apple (choix de l'utilisateur, 16 octobre 2026, sur la planche « La comptabilité, réorganisée » : « le bilan
   tel que montré ») : la fenêtre prend les listes des Réglages d'iOS (la période, le nom, le taux, les sections, la note)
   et montre le document en vraies pages A4 qu'on feuillette (« Page 1 sur 3 »), sur un papier blanc qui s'imprime bien :
   l'icône de l'app, la police d'Apple, des chiffres verts ou rouges seulement, des barres pleines, des tableaux légers
   comme dans Numbers — plus de bandeau noir, de filets d'or ni de cartes à liseré. Le contenu ne change pas : synthèse
   en $ et en €, mois par mois, par prop firm, dépenses par nature, détail des dépenses et des payouts, justificatifs du
   coffre-fort, note. Les pages sont composées ici (cpbPaginer : chaque morceau mesuré, un tableau coupé entre deux
   lignes et ses en-têtes repris, un titre jamais seul en bas d'une page) ; « Enregistrer en PDF » imprime ces mêmes pages
   (l'impression du navigateur : un texte net et sélectionnable, « page N sur M » au pied de chacune) et les lignes se
   téléchargent en CSV pour un tableur.
   Injecté par outils/comparateur/injecte.py.
   ══════════════════════════════════════════════════════════════════ */
var CPB={per:'',de:'',a:'',taux:0,nom:'',note:'',sec:{mois:true,firmes:true,nature:true,dep:true,pay:true,docs:true},ouvert:false,pg:0,nPg:1,avant:null,obs:null,verrou:0};
var CPB_SECS=[['mois','calendar','Mois par mois'],['firmes','building_2','Par prop firm'],['nature','chart_bar','Dépenses par nature'],
  ['dep','cart','Détail des dépenses'],['pay','money_dollar_circle','Détail des payouts'],['docs','archivebox','Justificatifs du coffre-fort']];
function cpbSf(n,c){return typeof jdSF==='function'?jdSF(n,c):''}
/* Le compte d'une ligne par son nom (jamais l'identifiant interne d'un compte suivi), comme dans le journal. */
function cpbFirme(f){var t=String(f==null?'':f).trim();if(!t)return '';return typeof cpFirmeNom==='function'?cpFirmeNom(t):t}
function cpbCompte(v){return typeof cpjCompte==='function'?cpjCompte(v):String(v==null?'':v).trim()}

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
  if(e&&(e.rembourse||Number(e.price)<0))return 'Remboursements';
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
  // Un payout en attente (demandé, pas encore arrivé) n'est pas encore un revenu : il est dit à part, hors du résultat.
  var exp=a.expenses.filter(dans).sort(tri), pay=a.payouts.filter(function(r){return dans(r)&&!r.attente}).sort(tri);
  var att=a.payouts.filter(function(r){return dans(r)&&r.attente}).sort(tri);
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
  return {B:B,exp:exp,pay:pay,att:att,S:S,mois:mois,nat:nat,docs:docs,brut:brut,approx:approx};
}

/* ─── La fenêtre : les réglages à gauche (listes des Réglages d'iOS), l'aperçu des pages à droite ─── */
function cpbOuvrir(){
  if(!CPB.per){var ans=cpbAns();CPB.per=ans.indexOf(todayISO().slice(0,4))>=0?todayISO().slice(0,4):(ans[0]||'tout')}
  if(!CPB.taux)CPB.taux=typeof B30_TAUX_DEFAUT!=='undefined'?B30_TAUX_DEFAUT:1.13345;
  if(!CPB.nom){var pr=((getUserData()||{}).profil)||{};CPB.nom=[pr.prenom,pr.nom].filter(Boolean).join(' ')||pr.pseudo||''}
  var ov=document.getElementById('cpb');
  if(!ov){
    ov=document.createElement('div');ov.id='cpb';ov.className='cpb-ov';ov.setAttribute('data-casse','non');ov.setAttribute('data-lx','non');
    ov.addEventListener('mousedown',function(e){if(e.target===ov)cpbFermer()});
    document.body.appendChild(ov);
  }
  CPB.avant=document.activeElement;CPB.ouvert=true;CPB.pg=0;
  ov.classList.add('on');document.documentElement.classList.add('cpa-bloque');
  cpbRendre();
  var t=document.getElementById('cpb-t');if(t)try{t.focus({preventScroll:true})}catch(_){}
  // une page mesurée avec une police de secours n'aurait pas la bonne hauteur : les polices arrivées, l'aperçu se recompose
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){if(CPB.ouvert)cpbApercu()});
}
function cpbFermer(){
  var ov=document.getElementById('cpb');if(ov)ov.classList.remove('on');
  document.documentElement.classList.remove('cpa-bloque');CPB.ouvert=false;
  if(CPB.obs){CPB.obs.disconnect();CPB.obs=null}
  var a=CPB.avant;CPB.avant=null;if(a&&a.isConnected)try{a.focus({preventScroll:true})}catch(_){}
}
document.addEventListener('keydown',function(e){
  if(!CPB.ouvert)return;
  if(e.key==='Escape'&&!document.querySelector('.jd-cal,.jd-cf-pop.on')){e.preventDefault();cpbFermer();return}
  if(e.key==='Tab'){
    // le focus reste dans la fenêtre
    var d=document.querySelector('#cpb .cpb');if(!d)return;
    var B=[].slice.call(d.querySelectorAll('button:not([disabled]),input,textarea,[tabindex="0"]')).filter(function(x){return x.offsetParent!==null});
    if(!B.length)return;
    var i=B.indexOf(document.activeElement);
    if(e.shiftKey&&i<=0){e.preventDefault();B[B.length-1].focus()}
    else if(!e.shiftKey&&(i<0||i===B.length-1)){e.preventDefault();B[0].focus()}
  }
});
function cpbLi(sf,lab,ctl,id){
  return '<div class="cpb-li"><span class="cpb-tu" aria-hidden="true">'+cpbSf(sf)+'</span><label class="cpb-li-l" for="'+id+'">'+lab+'</label><span class="cpb-li-v">'+ctl+'</span></div>';
}
function cpbRendre(){
  var ov=document.getElementById('cpb');if(!ov)return;
  var ans=cpbAns(), opts=ans.map(function(y){return [y,y]}).concat([['12','12 mois'],['tout','Tout'],['perso','Choisir']]);
  ov.innerHTML='<div class="cpb" role="dialog" aria-modal="true" aria-labelledby="cpb-t">'
    +'<aside class="cpb-reg" aria-label="Réglages du bilan"><div class="cpb-reg-c">'
      +'<header class="cpb-reg-h"><h2 id="cpb-t" tabindex="-1">Bilan pour ton comptable</h2><p>Un document en dollars et en euros, à enregistrer en PDF.</p></header>'
      +'<div class="cpb-gr-t" id="cpb-per-t">Période</div>'
      +'<div class="cpb-seg" role="radiogroup" aria-labelledby="cpb-per-t" onkeydown="cpbSegTouche(event)">'+opts.map(function(o){var on=CPB.per===o[0];
        return '<button type="button" role="radio" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'"'+(on?' class="on"':'')+' data-v="'+o[0]+'" onclick="cpbPeriode(\''+o[0]+'\')">'+o[1]+'</button>'}).join('')+'</div>'
      +(CPB.per==='perso'?'<div class="cpb-gr cpb-gr-mois">'
        +cpbLi('calendar','Du mois','<input id="cpb-de" type="month" value="'+esc(CPB.de)+'" onchange="cpbChamp(\'de\',this.value)"/>','cpb-de')
        +cpbLi('calendar','Au mois','<input id="cpb-a" type="month" value="'+esc(CPB.a)+'" onchange="cpbChamp(\'a\',this.value)"/>','cpb-a')+'</div>':'')
      +'<div class="cpb-gr-t">Sur le document</div><div class="cpb-gr">'
        +cpbLi('person_crop_circle','Nom','<input id="cpb-nom" value="'+esc(CPB.nom)+'" placeholder="Prénom Nom" autocomplete="name" spellcheck="false" oninput="cpbChamp(\'nom\',this.value)"/>','cpb-nom')
        +cpbLi('money_euro_circle','Taux','<span class="cpb-taux"><span aria-hidden="true">1 € =</span><input id="cpb-taux" type="number" step="0.00001" min="0.01" inputmode="decimal" value="'+CPB.taux+'" onchange="cpbChamp(\'taux\',this.value)"/><span aria-hidden="true">$</span></span>','cpb-taux')
      +'</div><p class="cpb-gr-p">Un seul taux, indicatif : ton comptable peut appliquer celui du jour de chaque opération.</p>'
      +'<div class="cpb-gr-t">Sections</div><div class="cpb-gr">'+CPB_SECS.map(function(s){var on=!!CPB.sec[s[0]];
        return '<button type="button" class="cpb-li cpb-sec" role="switch" aria-checked="'+on+'" data-sec="'+s[0]+'" onclick="cpbSection(\''+s[0]+'\')">'
          +'<span class="cpb-tu" aria-hidden="true">'+cpbSf(s[1])+'</span><span class="cpb-li-l">'+s[2]+'</span><span class="cpa-int" aria-hidden="true" aria-checked="'+on+'"><i></i></span></button>'}).join('')+'</div>'
      +'<div class="cpb-gr-t"><label for="cpb-note">Note pour ton comptable</label></div>'
      +'<textarea id="cpb-note" class="cpb-note" rows="3" placeholder="Statut, régime fiscal, précisions…" oninput="cpbChamp(\'note\',this.value)">'+esc(CPB.note)+'</textarea>'
    +'</div>'
    +'<div class="cpb-act">'
      +'<button type="button" class="cp-btn cpb-csv" onclick="cpbCsv()" data-tip="Les lignes de la période, pour un tableur">'+cpbSf('arrow_down_to_line')+'Lignes en CSV</button>'
      +'<button type="button" class="cp-btn cp-or cpb-go" onclick="cpbImprimer()" aria-describedby="cpb-go-d" data-tip="L’impression s’ouvre : choisis « Enregistrer au format PDF »">'+cpbSf('doc_text')+'Enregistrer en PDF</button>'
      +'<span class="cpb-sr" id="cpb-go-d">L’impression s’ouvre : choisis « Enregistrer au format PDF » comme imprimante.</span>'
    +'</div></aside>'
    +'<section class="cpb-apercu" aria-label="Aperçu du document">'
      +'<div class="cpb-ap-h"><div class="cpb-pgr" role="group" aria-label="Pages du document"><span id="cpb-pgr-t" aria-live="polite">Page 1 sur 1</span>'
        +'<button type="button" class="cp-rond" id="cpb-pgr-p" onclick="cpbPage(-1)" aria-label="Page précédente" data-tip="Page précédente">'+(cpbSf('chevron_left')||'‹')+'</button>'
        +'<button type="button" class="cp-rond" id="cpb-pgr-n" onclick="cpbPage(1)" aria-label="Page suivante" data-tip="Page suivante">'+(cpbSf('chevron_right')||'›')+'</button></div>'
        +'<button type="button" class="cp-rond cpb-x" onclick="cpbFermer()" aria-label="Fermer le bilan" data-tip="Fermer">'+(cpbSf('xmark')||'×')+'</button></div>'
      +'<div class="cpb-pages" id="cpb-pages"></div>'
    +'</section></div>';
  cpbApercu();
}
/* La période : la liste se redessine, le choix garde la main. */
function cpbPeriode(v){
  if(CPB.per===v)return;
  CPB.per=v;
  if(v==='perso'&&!CPB.de){var t=todayISO().slice(0,7);CPB.de=t.slice(0,4)+'-01';CPB.a=t}
  CPB.pg=0;
  var c=document.querySelector('#cpb .cpb-reg-c'), y=c?c.scrollTop:0;
  cpbRendre();
  var c2=document.querySelector('#cpb .cpb-reg-c');if(c2)c2.scrollTop=y;
  var b=document.querySelector('#cpb .cpb-seg [data-v="'+v+'"]');if(b)try{b.focus({preventScroll:true})}catch(_){}
}
function cpbSegTouche(e){
  var B=[].slice.call(e.currentTarget.querySelectorAll('button')), i=B.findIndex(function(b){return b.getAttribute('aria-checked')==='true'}), n=i;
  if(e.key==='ArrowRight'||e.key==='ArrowDown')n=Math.min(B.length-1,i+1);
  else if(e.key==='ArrowLeft'||e.key==='ArrowUp')n=Math.max(0,i-1);
  else if(e.key==='Home')n=0;else if(e.key==='End')n=B.length-1;else return;
  e.preventDefault();if(n!==i&&B[n])cpbPeriode(B[n].dataset.v);
}
function cpbChamp(k,v){
  if(k==='per'){cpbPeriode(v);return}
  if(k==='taux'){v=parseFloat(String(v).replace(',','.'));if(!(v>0))v=CPB.taux;var t=document.getElementById('cpb-taux');if(t&&+t.value!==v)t.value=v}
  CPB[k]=v;
  // le nom et la note se tapent : le nom change tout de suite dans l'en-tête, la page se recompose quand on s'arrête
  if(k==='nom'){var b=document.querySelector('#cpb-pages .cpb-did b');if(b)b.textContent=v||'—'}
  if(k==='nom'||k==='note'){cpbApercuBientot();return}
  cpbApercu();
}
function cpbSection(k){
  CPB.sec[k]=!CPB.sec[k];
  var b=document.querySelector('#cpb .cpb-sec[data-sec="'+k+'"]'), on=String(!!CPB.sec[k]);
  if(b){b.setAttribute('aria-checked',on);var s=b.querySelector('.cpa-int');if(s)s.setAttribute('aria-checked',on)}
  cpbApercu();
}

/* ─── L'aperçu : les pages, à l'échelle de la colonne, et « Page N sur M » qui suit la lecture ─── */
function cpbApercu(){
  var host=document.getElementById('cpb-pages');if(!host)return;
  var ap=host.closest('.cpb-apercu'), y=ap?ap.scrollTop:0;
  CPB.nPg=cpbPaginer(host,{apercu:true});
  if(CPB.pg>CPB.nPg-1)CPB.pg=CPB.nPg-1;
  cpbEchelle();
  if(ap)ap.scrollTop=y;
  cpbPagerMaj();cpbSuivre();
}
var cpbT=0;
function cpbApercuBientot(){clearTimeout(cpbT);cpbT=setTimeout(function(){if(CPB.ouvert)cpbApercu()},300)}
function cpbEchelle(){
  var host=document.getElementById('cpb-pages'), ap=host&&host.closest('.cpb-apercu');if(!ap)return;
  var cs=getComputedStyle(host), pad=(parseFloat(cs.paddingLeft)||0)+(parseFloat(cs.paddingRight)||0);
  host.style.setProperty('--cpb-k',Math.max(.3,Math.min(1,(ap.clientWidth-pad)/794)).toFixed(4));
}
window.addEventListener('resize',function(){if(CPB.ouvert)cpbEchelle()});
function cpbPagerMaj(){
  var t=document.getElementById('cpb-pgr-t');if(t)t.textContent='Page '+(CPB.pg+1)+' sur '+CPB.nPg;
  var p=document.getElementById('cpb-pgr-p'), n=document.getElementById('cpb-pgr-n');
  if(p)p.disabled=CPB.pg<=0;if(n)n.disabled=CPB.pg>=CPB.nPg-1;
}
function cpbPage(d){
  var i=Math.max(0,Math.min(CPB.nPg-1,CPB.pg+d)), pg=document.querySelector('#cpb-pages .cpb-pgw[data-pg="'+i+'"]');if(!pg)return;
  CPB.pg=i;CPB.verrou=Date.now();cpbPagerMaj();
  var calme=document.documentElement.classList.contains('v2-calme')||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
  pg.scrollIntoView({block:'start',behavior:calme?'auto':'smooth'});
  if(i===0||i===CPB.nPg-1){var b=document.getElementById(i===0?'cpb-pgr-n':'cpb-pgr-p');if(b&&document.activeElement&&document.activeElement.disabled)try{b.focus({preventScroll:true})}catch(_){}}
}
/* La page la plus visible donne son numéro (après un clic sur ‹ ›, le défilement doux ne le fait pas clignoter). */
function cpbSuivre(){
  if(CPB.obs){CPB.obs.disconnect();CPB.obs=null}
  if(!('IntersectionObserver' in window))return;
  var host=document.getElementById('cpb-pages');if(!host)return;
  var vis={};
  CPB.obs=new IntersectionObserver(function(E){
    E.forEach(function(e){vis[e.target.dataset.pg]=e.isIntersecting?e.intersectionRatio:0});
    if(CPB.verrou&&Date.now()-CPB.verrou<800)return;
    var best=-1,bv=0;Object.keys(vis).forEach(function(k){if(vis[k]>bv){bv=vis[k];best=+k}});
    if(best>=0&&best!==CPB.pg){CPB.pg=best;cpbPagerMaj()}
  },{threshold:[0,.15,.3,.5,.7,.85,1]});
  host.querySelectorAll('.cpb-pgw').forEach(function(p){CPB.obs.observe(p)});
}

/* ─── Les pages A4 : chaque morceau du document est mesuré, puis posé page par page ───
   Un morceau : un titre (« h », jamais seul en bas d'une page : il part avec le début de ce qui le suit), un bloc (« b »,
   d'un seul tenant) ou un tableau (« tab », coupé entre deux lignes : ses en-têtes reviennent, « suite » sur la page
   d'après, jamais moins de deux lignes en bas d'une page ni une seule en haut de la suivante, le total avec la dernière). */
function cpbPiedHTML(i,n){
  return '<footer class="cpb-pg-p"><span>Établi avec Minotor Trading à partir des montants déclarés par le trader.</span><span>minotortrading.com · page '+i+' sur '+n+'</span></footer>';
}
function cpbPieceHTML(p,mt,part){
  var st=' style="margin-top:'+(mt||0)+'px"';
  if(p.t!=='tab')return '<div class="cpb-pc'+(p.t==='h'?' cpb-pc-h':'')+(p.cls?' '+p.cls:'')+'"'+st+'>'+p.h+'</div>';
  var de=part?part.de:0, a=part?part.a:p.rows.length, fin=part?part.fin:true, suite=!!(part&&part.de>0&&p.titre);
  return '<div class="cpb-pc cpb-pc-t"'+st+'>'+(suite?'<div class="cpb-suite">'+esc(p.titre)+' · suite</div>':'')
    +'<table class="cpb-tb'+(p.cls?' '+p.cls:'')+'">'+(p.th?'<thead>'+p.th+'</thead>':'')+'<tbody>'+p.rows.slice(de,a).join('')+'</tbody>'
    +(fin&&p.tf?'<tfoot>'+p.tf+'</tfoot>':'')+'</table></div>';
}
function cpbMesurer(P){
  var m=document.createElement('div');m.className='cpb-mesure';m.setAttribute('aria-hidden','true');m.setAttribute('data-lx','non');m.setAttribute('data-casse','non');
  m.innerHTML='<section class="cpb-pg cpb-doc"><div class="cpb-pg-c"></div>'+cpbPiedHTML(1,1)+'</section>'
    +'<section class="cpb-pg cpb-doc libre"><div class="cpb-pg-c">'+P.map(function(p){return cpbPieceHTML(p,0)}).join('')+'<div class="cpb-suite">Suite</div></div></section>';
  document.body.appendChild(m);
  var cap=m.querySelector('.cpb-pg:not(.libre) .cpb-pg-c').clientHeight, E=m.querySelectorAll('.cpb-pg.libre .cpb-pc');
  P.forEach(function(p,i){
    var e=E[i];p.H=e.offsetHeight;
    if(p.t==='tab'){var tb=e.querySelector('table');p.hT=tb.tHead?tb.tHead.offsetHeight:0;p.hF=tb.tFoot?tb.tFoot.offsetHeight:0;
      p.hR=[].map.call(tb.tBodies[0].rows,function(r){return r.offsetHeight})}
  });
  var hS=m.querySelector('.cpb-pg.libre .cpb-pg-c>.cpb-suite').offsetHeight;
  m.remove();
  return {cap:cap,hS:hS};
}
function cpbPaginer(host,o){
  var D=cpbDonnees(), P=cpbPieces(D), M=cpbMesurer(P), cap=M.cap-6, hS=M.hS;
  var somme=function(L,a,b){var s=0;for(var i=a;i<b;i++)s+=L[i];return s};
  var pages=[[]], used=0;
  var vide=function(){return !pages[pages.length-1].length};
  var neuve=function(){pages.push([]);used=0};
  var poser=function(p,h,part){var mt=vide()?0:p.mt;pages[pages.length-1].push(cpbPieceHTML(p,mt,part));used+=mt+h};
  // la place que demande le début de ce qui suit un titre
  var debut=function(q){if(!q)return 0;if(q.t!=='tab')return q.mt+q.H;var n=Math.min(2,q.hR.length);return q.mt+q.hT+somme(q.hR,0,n)+(q.hR.length<=2?q.hF:0)+2};
  for(var i=0;i<P.length;i++){
    var p=P[i];
    if(p.t==='h'){if(!vide()&&used+p.mt+p.H+debut(P[i+1])>cap)neuve();poser(p,p.H);continue}
    if(p.t!=='tab'||!p.hR.length){if(!vide()&&used+p.mt+p.H>cap)neuve();poser(p,p.H);continue}
    var n=p.hR.length, k=0;
    while(k<n){
      var mt=vide()?0:p.mt, suite=k>0&&p.titre?hS:0, dispo=cap-used-mt-p.hT-suite-2, s=0, j=k;
      while(j<n){var h=p.hR[j]+(j===n-1?p.hF:0);if(s+h>dispo)break;s+=p.hR[j];j++}
      if(!vide()&&(j===k||(j-k<2&&n-k>1))){neuve();continue}
      if(j===k)j=k+1;
      if(j<n&&n-j===1&&j-k>2)j--;
      var fin=j===n;
      poser(p,p.hT+suite+somme(p.hR,k,j)+(fin?p.hF:0)+2,{de:k,a:j,fin:fin});
      k=j;if(k<n)neuve();
    }
  }
  if(pages.length>1&&vide())pages.pop();
  // Dans l'aperçu, chaque page est réduite à la largeur de la colonne par une mise à l'échelle (transform), dans une
  // enveloppe à sa taille réduite : la page garde exactement la mise en page mesurée (un zoom la recomposerait).
  var N=pages.length, env=!!(o&&o.apercu);
  host.innerHTML=pages.map(function(pg,ix){
    var h='<section class="cpb-pg cpb-doc" data-pg="'+ix+'" aria-label="Page '+(ix+1)+' sur '+N+'"><div class="cpb-pg-c">'+pg.join('')+'</div>'+cpbPiedHTML(ix+1,N)+'</section>';
    return env?'<div class="cpb-pgw" data-pg="'+ix+'">'+h+'</div>':h}).join('');
  return N;
}
/* Le document entier (toutes ses pages), pour qui le veut d'un bloc. */
function cpbDocHTML(){var t=document.createElement('div');cpbPaginer(t);return t.innerHTML}

/* ─── Le contenu du document, en morceaux ─── */
function cpbBarre(x,w,h,base,r){
  // une barre pleine posée sur la ligne de base, seulement les coins du haut arrondis
  if(h<=0)return '';r=Math.min(r,w/2,h);
  return 'M'+x.toFixed(1)+' '+base+'V'+(base-h+r).toFixed(1)+'Q'+x.toFixed(1)+' '+(base-h).toFixed(1)+' '+(x+r).toFixed(1)+' '+(base-h).toFixed(1)
    +'H'+(x+w-r).toFixed(1)+'Q'+(x+w).toFixed(1)+' '+(base-h).toFixed(1)+' '+(x+w).toFixed(1)+' '+(base-h+r).toFixed(1)+'V'+base+'Z';
}
function cpbGrapheHTML(M){
  var mx=Math.max(1,...M.map(function(m){return Math.max(m.p,m.d)})), W=690, H=110, n=M.length, pas=W/n;
  var bw=Math.max(2,Math.min(16,pas*.32)), eti=n<=14?1:Math.ceil(n/12), pIn='', pOut='', t='';
  M.forEach(function(m,i){
    var x=(i+.5)*pas, hp=m.p>0?Math.max(1.5,m.p/mx*H):0, hd=m.d>0?Math.max(1.5,m.d/mx*H):0;
    pIn+=cpbBarre(x-bw-1,bw,hp,H,2.5);pOut+=cpbBarre(x+1,bw,hd,H,2.5);
    if(i%eti===0)t+='<text x="'+x.toFixed(1)+'" y="'+(H+14)+'" text-anchor="middle">'+esc(cpMoisCourt(m.k))+'</text>';
  });
  return '<figure class="cpb-gf"><svg viewBox="0 -4 '+W+' '+(H+20)+'" role="img" aria-label="Payouts reçus et dépenses, mois par mois">'
    +'<line x1="0" x2="'+W+'" y1="'+H+'" y2="'+H+'" class="axe"/><path d="'+pIn+'" class="in"/><path d="'+pOut+'" class="out"/>'+t+'</svg>'
    +'<figcaption><span><i class="in"></i>Payouts reçus</span><span><i class="out"></i>Dépenses</span></figcaption></figure>';
}
function cpbLogo(nom){
  var l=typeof fLogo==='function'?String(fLogo(nom||'','sm')||''):'';
  return (l||'<span class="jd-flogo vide"></span>').replace(' loading="lazy"','');
}
function cpbPieces(D){
  var S=D.S||{payout:0,spent:0,net:0,achats:0,val:0,paid:0,liste:[]}, B=D.B, P=[];
  var mail=(typeof currentUser!=='undefined'&&currentUser&&currentUser.email)||'';
  var der=function(){return P.length?P[P.length-1].t:''};
  var titre=function(t,sous){P.push({t:'h',mt:26,h:'<h5 class="cpb-h">'+t+(sous?'<small>'+sous+'</small>':'')+'</h5>'})};
  var bloc=function(h,cls,mt){P.push({t:'b',mt:mt==null?(der()==='h'?10:12):mt,h:h,cls:cls||''})};
  var tab=function(cls,th,rows,tf,nom){P.push({t:'tab',mt:der()==='h'?10:12,cls:cls,th:th,rows:rows,tf:tf||'',titre:nom||''})};
  var n=function(v){return '<td class="n">'+v+'</td>'};
  var ton=function(v){return v>0?' p':v<0?' r':''};
  // L'en-tête : l'icône de l'app, la marque, la période ; puis pour qui, quand, en quelle devise.
  P.push({t:'b',mt:0,cls:'cpb-pc-tete',h:'<header class="cpb-dt"><span class="cpb-dt-ic"><svg viewBox="0 0 120 120" aria-hidden="true"><use href="#jd-seal"/></svg></span>'
    +'<div class="cpb-marque"><b>MINOTOR</b><span><i></i>'+'TRADING'.split('').map(function(c){return '<em>'+c+'</em>'}).join('')+'<i></i></span></div>'
    +'<div class="cpb-dt-d"><small>Bilan de trading · prop firms</small><b>'+esc(B.lib)+'</b><em>Du '+cpbDateLongue(B.de)+' au '+cpbDateLongue(B.a)+'</em></div></header>'
    +'<div class="cpb-did"><div><small>Établi pour</small><b>'+esc(CPB.nom||'—')+'</b>'+(mail?'<em>'+esc(mail)+'</em>':'')+'</div>'
    +'<div><small>Établi le</small><b>'+cpbDateLongue(todayISO())+'</b></div>'
    +'<div><small>Devise</small><b>Dollars US · 1 € = '+String(CPB.taux).replace('.',',')+' $</b></div></div>'});
  // La synthèse
  titre('Synthèse');
  bloc('<div class="cpb-syn"><div class="net"><small>Résultat net</small><b class="cpb-net'+ton(S.net)+'">'+(S.net>0?'+':'')+cpbUsd(S.net)+'</b><em>≈ '+cpbEur(S.net)+'</em></div>'
    +'<div><small>Payouts reçus</small><b class="cpb-in'+(S.payout>0?' p':'')+'">'+cpbUsd(S.payout)+'</b><em>'+cpPlur(D.pay.length,'versement')+' · ≈ '+cpbEur(S.payout)+'</em></div>'
    +'<div><small>Dépenses</small><b class="cpb-out'+(S.spent>0?' r':'')+'">'+cpbUsd(S.spent)+'</b><em>'+cpPlur(D.exp.length,'opération')+' · ≈ '+cpbEur(S.spent)+'</em></div></div>'
    +(S.spent>0?'<div class="cpb-roi"><span>Pour 1 $ dépensé</span><i style="--p:'+Math.min(100,S.payout/S.spent*100).toFixed(1)+'%"></i><b>'+cpbNb(S.payout/S.spent)+' $ reçus</b></div>':''));
  tab('mini','',[
    '<tr><td>Montant demandé aux prop firms (avant profit split et frais)</td>'+n((D.approx?'≈ ':'')+cpbUsd(D.brut))+'</tr>',
    '<tr><td>Part conservée par les prop firms et frais de retrait</td>'+n((D.approx?'≈ ':'')+cpbUsd(Math.max(0,D.brut-S.payout)))+'</tr>',
    '<tr><td>Comptes d’évaluation achetés · validés · ayant versé un payout</td>'+n(S.achats+' · '+S.val+' · '+S.paid)+'</tr>'],'','Synthèse');
  if(D.approx)bloc('<p class="cpb-nt">≈ : le montant demandé n’a pas été saisi pour tous les payouts ; il est estimé d’après le profit split de la formule.</p>','',6);
  if(D.att.length){var mA=D.att.reduce(function(s,r){return s+(Number(r.amount)||0)},0);
    bloc('<p class="cpb-nt">En attente de réception : '+cpPlur(D.att.length,'payout demandé','payouts demandés')+' pour '+cpbUsd(mA)+' (≈ '+cpbEur(mA)+'), pas encore arrivé'+(D.att.length>1?'s':'')+' sur le compte bancaire à la date du document : hors du résultat.</p>','',6)}
  // Mois par mois
  if(CPB.sec.mois&&D.mois.length){
    titre('Mois par mois');
    if(D.mois.length>1)bloc(cpbGrapheHTML(D.mois));
    tab('','<tr><th>Mois</th><th class="n">Payouts</th><th class="n">Dépenses</th><th class="n">Net</th><th class="n">Net cumulé</th><th class="n">Net en €</th></tr>',
      D.mois.map(function(m){return '<tr><td>'+esc(monthLabel(m.k))+'</td>'+n(m.p?cpbUsd(m.p):'—')+n(m.d?cpbUsd(m.d):'—')
        +'<td class="n'+(m.net<0?' r':'')+'">'+cpbUsd(m.net)+'</td>'+n(cpbUsd(m.cum))+n(cpbEur(m.net))+'</tr>'}),
      '<tr><td>Total</td>'+n(cpbUsd(S.payout))+n(cpbUsd(S.spent))+'<td class="n'+(S.net<0?' r':'')+'">'+cpbUsd(S.net)+'</td><td></td>'+n(cpbEur(S.net))+'</tr>','Mois par mois');
  }
  // Par prop firm
  if(CPB.sec.firmes&&S.liste.length){
    titre('Par prop firm');
    tab('','<tr><th>Prop firm</th><th class="n">Comptes</th><th class="n">Dépenses</th><th class="n">Payouts</th><th class="n">Net</th><th class="n">Net en €</th></tr>',
      S.liste.map(function(f){var v=f.payout-f.spent;
        return '<tr><td><span class="cpb-f">'+cpbLogo(f.nom)+'<span>'+esc(f.nom||'Sans prop firm')+'</span></span></td>'+n(f.achats)+n(cpbUsd(f.spent))+n(cpbUsd(f.payout))
          +'<td class="n'+ton(v)+'">'+(v>0?'+':'')+cpbUsd(v)+'</td>'+n(cpbEur(v))+'</tr>'}),
      '<tr><td>Total</td>'+n(S.achats)+n(cpbUsd(S.spent))+n(cpbUsd(S.payout))+'<td class="n">'+(S.net>0?'+':'')+cpbUsd(S.net)+'</td>'+n(cpbEur(S.net))+'</tr>','Par prop firm');
  }
  // Dépenses par nature
  var natK=Object.keys(D.nat);
  if(CPB.sec.nature&&natK.length){
    titre('Dépenses par nature');
    tab('nat','<tr><th>Nature</th><th class="n">Opérations</th><th class="n">Montant</th><th class="n">En €</th><th>Part</th></tr>',
      natK.sort(function(x,y){return D.nat[y].m-D.nat[x].m}).map(function(k){var v=D.nat[k], pc=S.spent>0&&v.m>0?v.m/S.spent*100:0;
        // les remboursements se déduisent des dépenses : pas de part
        return '<tr><td>'+esc(k)+'</td>'+n(v.n)+n(cpbUsd(v.m))+n(cpbEur(v.m))+(v.m<0?'<td class="cpb-part">en déduction</td>':'<td class="cpb-part"><i style="--p:'+pc.toFixed(1)+'%"></i>'+Math.round(pc)+' %</td>')+'</tr>'}),'','Dépenses par nature');
  }
  // Le détail des dépenses
  if(CPB.sec.dep){
    titre('Détail des dépenses',cpPlur(D.exp.length,'ligne'));
    if(D.exp.length)tab('det dep','<tr><th>Date</th><th>Prop firm</th><th>Compte</th><th>Libellé</th><th class="n">Montant</th><th class="n">En €</th></tr>',
      D.exp.map(function(r){return '<tr><td>'+cpbDateCourte(r.date)+'</td><td>'+esc(cpbFirme(r.propfirm)||'—')+'</td><td>'+esc(cpbCompte(r.account)||'—')+'</td><td>'+esc(r.comment||cpbNature(r))+'</td>'
        +n(cpbUsd(r.price))+n(cpbEur(r.price))+'</tr>'}),
      '<tr><td colspan="4">Total des dépenses</td>'+n(cpbUsd(S.spent))+n(cpbEur(S.spent))+'</tr>','Détail des dépenses');
    else bloc('<p class="cpb-vide">Aucune dépense sur la période.</p>');
  }
  // Le détail des payouts
  if(CPB.sec.pay){
    titre('Détail des payouts',cpPlur(D.pay.length,'ligne'));
    if(D.pay.length)tab('det pay','<tr><th>Date</th><th>Prop firm</th><th>Compte</th><th class="n">Demandé</th><th class="n">Frais et part firme</th><th class="n">Reçu</th><th class="n">Reçu en €</th></tr>',
      D.pay.map(function(r){var b=Number(r.brut)||0, v=Number(r.amount)||0, c=cpbCompte(r.account)||(Array.isArray(r.comptes)?r.comptes.join(', '):'');
        return '<tr><td>'+cpbDateCourte(r.date)+'</td><td>'+esc(cpbFirme(r.propfirm)||'—')+'</td><td>'+esc(c||'—')+'</td>'+n(b?cpbUsd(b):'—')+n(b?cpbUsd(b-v):'—')+n(cpbUsd(v))+n(cpbEur(v))+'</tr>'}),
      '<tr><td colspan="5">Total reçu</td>'+n(cpbUsd(S.payout))+n(cpbEur(S.payout))+'</tr>','Détail des payouts');
    else bloc('<p class="cpb-vide">Aucun payout sur la période.</p>');
  }
  // Les justificatifs du coffre-fort
  if(CPB.sec.docs){
    titre('Justificatifs','coffre-fort');
    if(D.docs.length){
      tab('det docs','<tr><th>Date</th><th>Document</th><th>Prop firm</th><th>Nature</th><th class="n">Montant</th></tr>',
        D.docs.map(function(v){return '<tr><td>'+cpbDateCourte(v.date)+'</td><td>'+esc(v.name||'—')+'</td><td>'+esc(cpbFirme(v.propfirm)||'—')+'</td><td>'+(v.doc==='facture'?'Facture d’achat':'Preuve de payout')+'</td>'
          +n(Number(v.amount)>0?cpbUsd(v.amount):'—')+'</tr>'}),'','Justificatifs');
      bloc('<p class="cpb-nt">Les fichiers sont conservés sur l’appareil du trader (coffre-fort Minotor) et peuvent être fournis sur demande.</p>','',6);
    }else bloc('<p class="cpb-vide">Aucun justificatif enregistré sur la période.</p>');
  }
  // La note
  var note=String(CPB.note||'').trim();
  if(note){titre('Note');note.split(/\n+/).forEach(function(l,i){bloc('<p class="cpb-texte">'+esc(l)+'</p>','',i?6:10)})}
  return P;
}

/* Le PDF : l'impression du navigateur, sur les seules pages du document (composées à nouveau, les polices arrivées). */
function cpbImpressionPreparer(){
  var vieux=document.getElementById('cpb-print');if(vieux)vieux.remove();
  var d=document.createElement('div');d.id='cpb-print';d.setAttribute('data-casse','non');d.setAttribute('data-lx','non');
  document.body.appendChild(d);
  var n=cpbPaginer(d);
  document.documentElement.classList.add('cpb-imprime');
  return n;
}
function cpbImpressionFin(){document.documentElement.classList.remove('cpb-imprime');var x=document.getElementById('cpb-print');if(x)x.remove()}
function cpbImprimer(){
  cpbImpressionPreparer();
  var titre=document.title;
  document.title='Bilan Minotor — '+cpbBornes().lib+(CPB.nom?' — '+CPB.nom:'');
  var fin=function(){cpbImpressionFin();document.title=titre;window.removeEventListener('afterprint',fin)};
  window.addEventListener('afterprint',fin);
  setTimeout(function(){try{window.print()}catch(_){}setTimeout(function(){if(document.documentElement.classList.contains('cpb-imprime')&&!matchMedia('print').matches)fin()},1500)},60);
}
function cpbCsv(){
  var D=cpbDonnees(), c=function(v){v=String(v==null?'':v);return /[;"\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
  var n=function(v){return (Number(v)||0).toFixed(2).replace('.',',')}, eu=function(v){return ((Number(v)||0)/(CPB.taux||1.13345)).toFixed(2).replace('.',',')};
  var L=[['Type','Date','Prop firm','Compte','Libellé','Demandé ($)','Montant ($)','Montant (€)']];
  D.exp.forEach(function(r){L.push(['Dépense',r.date,cpbFirme(r.propfirm),cpbCompte(r.account),r.comment||cpbNature(r),'',n(-(Number(r.price)||0)),eu(-(Number(r.price)||0))])});
  D.pay.forEach(function(r){L.push(['Payout',r.date,cpbFirme(r.propfirm),cpbCompte(r.account)||(Array.isArray(r.comptes)?r.comptes.join(', '):''),r.comment,Number(r.brut)>0?n(r.brut):'',n(r.amount),eu(r.amount)])});
  L.sort(function(x,y){return x===L[0]?-1:y===L[0]?1:String(x[1]).localeCompare(String(y[1]))});
  var txt='﻿'+L.map(function(l){return l.map(c).join(';')}).join('\r\n');
  var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'text/csv;charset=utf-8'}));
  a.download='bilan-minotor-'+(CPB.per==='perso'?CPB.de+'_'+CPB.a:CPB.per)+'.csv';
  document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500);
}
