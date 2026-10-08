/* ══════════════════════════════════════════════════════════════════
   COMPTABILITÉ — la page refaite (vue globale et mois par mois)
   Une seule mise en page pour les deux vues : en tête le bilan net et la
   rentabilité, quatre tuiles (payouts, dépenses, réussite, part des firmes),
   le graphique des flux, une carte par prop firm (un clic filtre le
   journal), puis le journal : dépenses ou payouts, du plus récent au plus
   ancien, rangés par mois, recherche, export CSV. Les lignes restent celles
   des registres d'index.html (expensesTableHTML, payoutsTableHTML, editRow).
   Injecté par outils/comparateur/injecte.py.
   ══════════════════════════════════════════════════════════════════ */
var CP={
  g:{per:'tout',ong:'dep',firme:'',q:'',n:25},
  m:{ong:'dep',firme:'',q:'',n:25}
};
(function(){
  try{
    var s=JSON.parse(localStorage.getItem('jd-cpta')||'{}');
    if(s.gper)CP.g.per=String(s.gper);
    if(s.gong==='pay')CP.g.ong='pay';
    if(s.mong==='pay')CP.m.ong='pay';
  }catch(_){}
})();
function cpSauver(){
  try{localStorage.setItem('jd-cpta',JSON.stringify({gper:CP.g.per,gong:CP.g.ong,mong:CP.m.ong}))}catch(_){}
}

/* Les montants de la page : sans centimes au-delà de 100 $. */
function cpM(v,signe){
  var n=Number(v)||0, a=Math.abs(n);
  var t='$'+a.toLocaleString('en-US',a>=100?{maximumFractionDigits:0}:{minimumFractionDigits:2,maximumFractionDigits:2});
  return (n<0?'−':(signe&&n>0?'+':''))+t;
}
function cpNb(v,d){return (Number(v)||0).toLocaleString('fr-FR',{minimumFractionDigits:d||0,maximumFractionDigits:d||0})}
/* Une dépense d'activation de financé n'est pas un compte acheté. */
function cpAchat(e){return !/^activation/i.test(String(e.comment||'').trim())}
function cpCle(nom){var k=typeof firmKey==='function'?firmKey(nom):String(nom||'').toUpperCase();return k||'_'}
function cpPlur(n,s,p){return n+' '+(n>1?(p||s+'s'):s)}
function cpMoisCourt(k){
  var d=new Date(k+'-01T00:00:00');
  return isNaN(d)?k:d.toLocaleDateString('fr-FR',{month:'short'}).replace('.','');
}

/* Les lignes de la période affichée. */
function cpLignes(kind){
  var a=acctData();
  var garde;
  if(kind==='m'){
    garde=function(r){return monthKey(r.date)===currentMonth};
  }else{
    var per=CP.g.per;
    if(per==='12'){
      var t=todayISO().slice(0,7), y=+t.slice(0,4), m=+t.slice(5,7)-11;
      if(m<1){m+=12;y--}
      var dep=y+'-'+String(m).padStart(2,'0');
      garde=function(r){var k=monthKey(r.date);return k>=dep&&k<=t};
    }else if(/^\d{4}$/.test(per)){
      garde=function(r){return String(r.date||'').slice(0,4)===per};
    }else garde=function(){return true};
  }
  // Les lignes d'un même lot restent côte à côte.
  var tri=function(x,y){return (y.date||'').localeCompare(x.date||'')||cpGroupeCle(x).localeCompare(cpGroupeCle(y))};
  return {exp:a.expenses.filter(garde).sort(tri), pay:a.payouts.filter(garde).sort(tri)};
}

/* Ce qu'est devenu le compte d'une ligne d'achat : on le lit sur le compte
   lui-même quand la ligne le nomme (validé, cramé, en cours, payé), sinon sur
   les cases « Validé » et « Payout » de la ligne. */
function cpIndexComptes(data){
  var A=data.accounts||{}, I={}, enfant={}, payes={};
  // Un financé nommé par une ligne du registre des payouts a payé.
  ((data.accounting&&data.accounting.payouts)||[]).forEach(function(r){if(Number(r.amount)>0&&r.account)payes[String(r.account).trim().toLowerCase()]=1});
  var aPaye=function(n,f){
    if(!f)return false;
    if(typeof payoutsTotal==='function'&&payoutsTotal(f.funded)>0)return true;
    return !!(payes[n.toLowerCase()]||(typeof nomCompte==='function'&&payes[String(nomCompte(f)).toLowerCase()]));
  };
  Object.keys(A).forEach(function(n){var a=A[n];if(a&&a.sourceChallengeName)enfant[a.sourceChallengeName]=n});
  Object.keys(A).forEach(function(n){
    var a=A[n];if(!a)return;
    var f=a.phase==='funded'?a:(enfant[n]&&A[enfant[n]]);
    var o={
      val:a.state==='passed'||a.phase==='funded'||!!enfant[n],
      cram:(a.phase||'challenge')!=='funded'&&a.state==='blown'&&!enfant[n],
      paye:aPaye(a.phase==='funded'?n:(enfant[n]||''),f)
    };
    o.cours=!o.val&&!o.cram;
    I[n.toLowerCase()]=o;
    var nm=typeof nomCompte==='function'?String(nomCompte(a)).toLowerCase():'';
    if(nm&&!I[nm])I[nm]=o;
  });
  return I;
}
function cpIssue(I,e){
  var o=I[String(e.account||'').trim().toLowerCase()];
  if(!o)return {val:!!e.validated,paye:!!e.paidOut,cours:false,cram:false};
  return {val:o.val||!!e.validated,paye:o.paye||!!e.paidOut,cours:o.cours&&!e.validated,cram:o.cram&&!e.validated};
}
/* Les chiffres d'une période. */
function cpStats(exp,pay){
  var data=getUserData()||{}, I=cpIndexComptes(data);
  var S={spent:0,payout:0,achats:0,val:0,paid:0,cours:0,cram:0,nPay:pay.length,demande:0,approx:false,firmes:{}};
  var F=function(nom){
    var k=cpCle(nom);
    return S.firmes[k]||(S.firmes[k]={cle:k,nom:String(nom||'').trim(),spent:0,payout:0,achats:0,val:0,paid:0,nPay:0});
  };
  exp.forEach(function(e){
    var f=F(e.propfirm), v=Number(e.price)||0;
    S.spent+=v; f.spent+=v;
    if(cpAchat(e)){
      var x=cpIssue(I,e);
      S.achats++;f.achats++;
      if(x.val){S.val++;f.val++}
      if(x.paye){S.paid++;f.paid++}
      if(x.cours){S.cours++;f.cours=(f.cours||0)+1}
      if(x.cram)S.cram++;
    }
  });
  pay.forEach(function(p){
    var f=F(p.propfirm), v=Number(p.amount)||0;
    S.payout+=v; f.payout+=v; f.nPay++;
    var b=Number(p.brut)||0;
    if(!(b>0)){b=(data.accounting&&typeof cptaBrutEstime==='function'?cptaBrutEstime(data,p):0)||v;S.approx=true}
    S.demande+=b;
  });
  S.net=S.payout-S.spent;
  S.frais=Math.max(0,S.demande-S.payout);
  S.liste=Object.keys(S.firmes).map(function(k){return S.firmes[k]})
    .sort(function(a,b){return (b.payout-b.spent)-(a.payout-a.spent)||b.spent-a.spent});
  return S;
}

/* Le net cumulé, mois par mois (vue globale) ou jour par jour (un mois). */
function cpCumul(kind,exp,pay){
  var pts=[];
  if(kind==='m'){
    var y=+currentMonth.slice(0,4), m=+currentMonth.slice(5,7), nb=new Date(y,m,0).getDate();
    var auj=todayISO(), fin=currentMonth===auj.slice(0,7)?+auj.slice(8,10):(currentMonth>auj.slice(0,7)?0:nb);
    var c=0;
    for(var d=1;d<=fin;d++){
      var k=currentMonth+'-'+String(d).padStart(2,'0');
      pay.forEach(function(r){if(r.date===k)c+=Number(r.amount)||0});
      exp.forEach(function(r){if(r.date===k)c-=Number(r.price)||0});
      pts.push(c);
    }
    return pts;
  }
  var cles=[...new Set(exp.concat(pay).map(function(r){return monthKey(r.date)}).filter(Boolean))].sort();
  if(!cles.length)return pts;
  var k2=cles[0], c2=0;
  while(k2<=cles[cles.length-1]){
    pay.forEach(function(r){if(monthKey(r.date)===k2)c2+=Number(r.amount)||0});
    exp.forEach(function(r){if(monthKey(r.date)===k2)c2-=Number(r.price)||0});
    pts.push(c2); k2=nextMonthKey(k2);
  }
  return pts;
}
function cpCourbe(pts){
  if(pts.length<2)return '';
  var W=320,H=64,lo=Math.min(0,...pts),hi=Math.max(0,...pts),sp=(hi-lo)||1;
  var x=function(i){return 2+(W-4)*i/(pts.length-1)}, y=function(v){return 4+(H-8)*(1-(v-lo)/sp)};
  var P=pts.map(function(v,i){return [x(i),y(v)]});
  var d=typeof chLisse==='function'?chLisse(P):'M'+P.map(function(p){return p[0].toFixed(1)+','+p[1].toFixed(1)}).join(' L');
  var z=y(0), fin=pts[pts.length-1], col=fin>=0?'var(--cp-in)':'var(--cp-out)';
  return '<svg class="cp-courbe" viewBox="0 0 '+W+' '+H+'" aria-hidden="true">'
    +'<defs><linearGradient id="cp-cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D4AF37" stop-opacity=".32"/><stop offset="1" stop-color="#D4AF37" stop-opacity="0"/></linearGradient></defs>'
    +'<line x1="2" x2="'+(W-2)+'" y1="'+z.toFixed(1)+'" y2="'+z.toFixed(1)+'" class="cp-courbe-z"/>'
    +'<path d="'+d+' L'+x(pts.length-1).toFixed(1)+','+z.toFixed(1)+' L2,'+z.toFixed(1)+' Z" fill="url(#cp-cg)"/>'
    +'<path d="'+d+'" class="cp-courbe-l"/>'
    +'<circle cx="'+x(pts.length-1).toFixed(1)+'" cy="'+y(fin).toFixed(1)+'" r="3.5" style="fill:'+col+'"/>'
    +'</svg>';
}
function cpAnneau(p){
  var v=Math.max(0,Math.min(100,p||0));
  return '<svg class="cp-anneau" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="15.9155" class="f"/>'
    +(v>0?'<circle cx="20" cy="20" r="15.9155" class="v" stroke-dasharray="'+v.toFixed(2)+' '+(100-v).toFixed(2)+'" stroke-dashoffset="25"/>':'')
    +'</svg>';
}
var CP_ICO={
  in:'<path d="M12 4v12M6.5 10.5L12 16l5.5-5.5"/><path d="M5 20h14"/>',
  out:'<path d="M12 16V4M6.5 9.5L12 4l5.5 5.5"/><path d="M5 20h14"/>',
  cible:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".6"/>',
  part:'<path d="M12 3v9l7.8 4.5"/><circle cx="12" cy="12" r="9"/>',
  q:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  csv:'<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5"/><path d="M5 19h14"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  g:'<path d="M15 6l-6 6 6 6"/>', d:'<path d="M9 6l6 6-6 6"/>'
};
function cpIco(k){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+(CP_ICO[k]||'')+'</svg>'}

/* ─── La page ─── */
function cptaVue(kind){
  var host=document.getElementById(kind==='m'?'cp-m':'cp-g');
  if(!host)return;
  var st=CP[kind], L=cpLignes(kind), S=cpStats(L.exp,L.pay);
  var a=acctData(), vide=!a.expenses.length&&!a.payouts.length;
  var anime=!!window.cpEntree; window.cpEntree=0;

  // ── En-tête : titre, période, ajouts.
  var titre, sous, choix='';
  if(kind==='m'){
    titre=monthLabel(currentMonth);
    sous=cpPlur(L.exp.length,'dépense')+' · '+cpPlur(L.pay.length,'payout');
    choix='<div class="cp-nav" role="group" aria-label="Mois">'
      +'<button type="button" class="cp-rond" onclick="cpMois(-1)" aria-label="Mois précédent" data-tip="Mois précédent">'+cpIco('g')+'</button>'
      +'<button type="button" class="cp-auj'+(currentMonth===todayISO().slice(0,7)?' on':'')+'" onclick="selectMonth(todayISO().slice(0,7))">Ce mois-ci</button>'
      +'<button type="button" class="cp-rond" onclick="cpMois(1)" aria-label="Mois suivant" data-tip="Mois suivant">'+cpIco('d')+'</button></div>';
  }else{
    var ans=[...new Set(a.expenses.concat(a.payouts).map(function(r){return String(r.date||'').slice(0,4)}).filter(function(x){return /^\d{4}$/.test(x)}))].sort().reverse();
    if(st.per!=='tout'&&st.per!=='12'&&ans.indexOf(st.per)<0)st.per='tout';
    var opts=[['tout','Tout'],['12','12 mois']].concat(ans.map(function(y){return [y,y]}));
    titre='Vue globale';
    sous=st.per==='tout'?'Toutes périodes':st.per==='12'?'Les 12 derniers mois':'Année '+st.per;
    choix='<div class="cp-rail" role="group" aria-label="Période">'+opts.map(function(o){
      return '<button type="button" class="'+(st.per===o[0]?'on':'')+'" aria-pressed="'+(st.per===o[0])+'" onclick="cpPeriode(\''+o[0]+'\')">'+o[1]+'</button>'}).join('')+'</div>';
  }
  var tete='<header class="cp-tete"><div class="cp-tete-t"><div class="cp-sur">Comptabilité</div>'
    +'<h1 class="cp-titre">'+esc(titre)+'</h1><p class="cp-sous">'+esc(sous)+'</p></div>'
    +'<div class="cp-tete-a">'+choix
    +'<button type="button" class="cp-btn" onclick="cpaOuvrir(\'factures\',\''+kind+'\',CP[\''+kind+'\'].ong===\'pay\'?\'pay\':\'dep\')" data-tip="PDF, photos, mails ou tableau Excel">'+cpIco('csv')+'Importer</button>'
    +'<button type="button" class="cp-btn" onclick="cpaOuvrir(\'rapide\',\''+kind+'\',\'dep\')">'+cpIco('plus')+'Dépense</button>'
    +'<button type="button" class="cp-btn cp-or" onclick="cpaOuvrir(\'rapide\',\''+kind+'\',\'pay\')">'+cpIco('plus')+'Payout</button></div></header>';

  // ── Le rail des mois (vue mensuelle) : une colonne par mois, payouts en haut, dépenses en bas.
  var rail='';
  if(kind==='m')rail=cpRailMois();

  // ── Le bilan.
  var pos=S.net>=0, roi=S.spent>0?S.payout/S.spent:0;
  var maxB=Math.max(S.payout,S.spent,1);
  var etat;
  if(!S.spent&&!S.payout)etat='<span class="cp-etat">Rien sur cette période</span>';
  else if(pos)etat='<span class="cp-etat ok">'+(S.spent?'Rentable · seuil dépassé de '+cpM(S.net):'Rentable')+'</span>';
  else etat='<span class="cp-etat ko">Encore '+cpM(-S.net)+' pour rentrer dans tes frais · '+Math.round(S.payout/S.spent*100)+' %</span>';
  var compare='';
  if(kind==='m'){
    var prev=(function(){var y=+currentMonth.slice(0,4),m=+currentMonth.slice(5,7)-1;if(m<1){m=12;y--}return y+'-'+String(m).padStart(2,'0')})();
    var aa=acctData(), np=aa.payouts.filter(function(r){return monthKey(r.date)===prev}).reduce(function(s,r){return s+(Number(r.amount)||0)},0)
      -aa.expenses.filter(function(r){return monthKey(r.date)===prev}).reduce(function(s,r){return s+(Number(r.price)||0)},0);
    var dlt=S.net-np;
    if(np||S.net)compare='<span class="cp-cmp '+(dlt>=0?'ok':'ko')+'">'+(dlt>=0?'▲ ':'▼ ')+cpM(Math.abs(dlt))+' <small>vs '+esc(monthLabel(prev).split(' ')[0].toLowerCase())+'</small></span>';
  }
  var courbe=cpCourbe(cpCumul(kind,L.exp,L.pay));
  var bilan='<div class="cp-bilan '+(pos?'pos':'neg')+'">'
    +'<div class="cp-lab">Bilan net '+compare+'</div>'
    +'<div class="cp-net" data-cpv="'+S.net+'" data-signe="1">'+cpM(S.net,true)+'</div>'
    +'<div class="cp-roi">'+(S.spent>0?'Pour 1 $ investi, <b>'+cpNb(roi,2)+' $</b> encaissés':'Payouts reçus moins dépenses')+'</div>'
    +'<div class="cp-bal">'
      +'<div class="cp-bal-l"><span>Encaissé</span><div class="cp-bal-t"><i class="in" style="width:'+(S.payout/maxB*100).toFixed(1)+'%"></i></div><b>'+cpM(S.payout)+'</b></div>'
      +'<div class="cp-bal-l"><span>Dépensé</span><div class="cp-bal-t"><i class="out" style="width:'+(S.spent/maxB*100).toFixed(1)+'%"></i></div><b>'+cpM(S.spent)+'</b></div>'
    +'</div>'+etat
    +(courbe?'<div class="cp-courbe-w"><span>Net cumulé</span>'+courbe+'</div>':'')
    +'</div>';

  // ── Les tuiles.
  var fini=S.achats-S.cours, pv=fini>0?Math.round(S.val/fini*100):0, pp=S.val?Math.round(S.paid/S.val*100):0;
  var pf=S.demande>0?Math.round(S.frais/S.demande*100):0;
  var tuile=function(cls,ico,lab,val,num,sub,extra){
    return '<div class="cp-tu '+cls+'"><div class="cp-tu-h"><span class="cp-tu-i">'+cpIco(ico)+'</span>'+lab+'</div>'
      +'<div class="cp-tu-v"'+(num!=null?' data-cpv="'+num+'"':'')+'>'+val+'</div><div class="cp-tu-s">'+sub+'</div>'+(extra||'')+'</div>';
  };
  var tuiles='<div class="cp-tuiles">'
    +tuile('in','in','Payouts reçus',cpM(S.payout),S.payout,S.nPay?cpPlur(S.nPay,'versement')+' · moy. '+cpM(S.payout/S.nPay):'Aucun versement')
    +tuile('out','out','Dépenses',cpM(S.spent),S.spent,S.achats?cpPlur(S.achats,'compte acheté','comptes achetés')+' · moy. '+cpM(S.spent/Math.max(1,L.exp.length)):(L.exp.length?cpPlur(L.exp.length,'ligne'):'Aucune dépense'))
    +'<div class="cp-tu reu"><div class="cp-tu-h"><span class="cp-tu-i">'+cpIco('cible')+'</span>Réussite</div>'
      +'<div class="cp-reu" data-tip="Évaluations validées sur les comptes terminés (hors comptes en cours)"><div class="cp-reu-a">'+cpAnneau(pv)+'<b>'+(fini>0?pv+' %':'—')+'</b></div>'
      +'<div class="cp-reu-t"><span><b>'+S.val+'</b> / '+fini+' éval validées</span>'
      +(S.cours?'<span><b>'+S.cours+'</b> en cours</span>':'')
      +'<span><b>'+S.paid+'</b> / '+S.val+' financés payés'+(S.val?' · '+pp+' %':'')+'</span></div></div></div>'
    +'<div class="cp-tu part"'+(S.approx?' data-tip="Le demandé non saisi est estimé avec le profit split du comparateur"':'')+'><div class="cp-tu-h"><span class="cp-tu-i">'+cpIco('part')+'</span>Part des firmes</div>'
      +'<div class="cp-tu-v">'+(S.approx&&S.frais?'≈ ':'')+cpM(S.frais)+'</div>'
      +'<div class="cp-tu-s">'+(S.nPay?(pf?pf+' % du demandé · ':'')+'demandé '+cpM(S.demande)+', reçu '+cpM(S.payout):'Profit split et frais de retrait')+'</div>'
      +(S.demande>0?'<div class="cp-split"><i style="width:'+(100-pf)+'%"></i></div>':'')+'</div>'
    +'</div>';

  // ── Le graphique.
  var gid=kind==='m'?'m-chart':'g-chart';
  var graphe='<section class="chart-card cp-graphe"><div class="cp-st"><h2>'+(kind==='m'?'Jour par jour':'Mois par mois')+'</h2></div><div id="'+gid+'"></div></section>';

  // ── Les prop firms.
  var maxF=Math.max(1,...S.liste.map(function(f){return Math.max(f.payout,f.spent)}));
  var firmes=S.liste.length?'<div class="cp-firmes">'+S.liste.map(function(f){
    var n=f.payout-f.spent, on=st.firme===f.cle, nom=f.nom||'Sans prop firm';
    return '<button type="button" class="cp-f '+(n>=0?'pos':'neg')+(on?' on':'')+'" aria-pressed="'+on+'" onclick="cpFirme(\''+kind+'\',\''+esc(f.cle)+'\')">'
      +'<span class="cp-f-h">'+(fLogo(nom)||'<span class="jd-flogo vide"></span>')+'<b>'+esc(nom)+'</b><span class="cp-f-n">'+cpM(n,true)+'</span></span>'
      +'<span class="cp-f-b"><i class="in" style="width:'+(f.payout/maxF*100).toFixed(1)+'%"></i></span>'
      +'<span class="cp-f-b"><i class="out" style="width:'+(f.spent/maxF*100).toFixed(1)+'%"></i></span>'
      +'<span class="cp-f-m"><span class="in">'+cpM(f.payout)+' reçus</span><span class="out">'+cpM(f.spent)+' dépensés</span></span>'
      +'<span class="cp-f-p">'
        +(f.achats?'<span>'+cpPlur(f.achats,'compte')+'</span>'+(f.achats-(f.cours||0)>0?'<span>'+Math.round(f.val/(f.achats-(f.cours||0))*100)+' % validés</span>':''):'')
        +(f.nPay?'<span>'+cpPlur(f.nPay,'payout')+'</span>':'')
        +(f.spent>0&&f.payout>0?'<span class="cp-x">×'+cpNb(f.payout/f.spent,1)+'</span>':'')
      +'</span></button>';
  }).join('')+'</div>'
    :'<div class="cp-vide">Tes prop firms apparaîtront ici dès la première dépense ou le premier payout.</div>';
  var secF='<section class="cp-sec"><div class="cp-st"><h2>Par prop firm</h2><span>'+(st.firme?'Le journal ne montre que cette firme · un clic pour tout revoir':'Un clic sur une firme filtre le journal')+'</span></div>'+firmes+'</section>';

  // ── Le journal.
  var journal='<section class="cp-journal" id="cp-j-'+kind+'">'
    +'<div class="cp-j-tete"><div class="cp-st"><h2>Journal</h2></div>'
    +'<div class="cp-j-outils"><div class="cp-seg" role="tablist" data-slot="seg"></div>'
    +'<label class="cp-q">'+cpIco('q')+'<input type="search" value="'+esc(st.q)+'" placeholder="Rechercher une firme, un compte, une note…" aria-label="Rechercher dans le journal" oninput="cpChercher(\''+kind+'\',this.value)"/></label>'
    +'<span data-slot="puce"></span>'
    +'<button type="button" class="cp-btn sm" onclick="cpCsv(\''+kind+'\')" data-tip="Télécharger ce journal (CSV)">'+cpIco('csv')+'CSV</button>'
    +'<button type="button" class="cp-btn sm cp-or" data-slot="ajout"></button></div></div>'
    +(kind==='g'?'<div class="import-bar" id="import-bar"></div>':'')
    +'<div data-slot="corps"></div></section>';

  var sans=typeof cpaComptesSansAchat==='function'?cpaComptesSansAchat().length:0;
  var avis=(!vide&&sans)?'<button type="button" class="cp-avis" onclick="cpaOuvrir(\'comptes\',\''+kind+'\',\'dep\')"><span class="cp-avis-i">'+cpIco('plus')+'</span><span><b>'+cpPlur(sans,'compte')+' sans ligne d\'achat</b> — '+(sans>1?'ils manquent':'il manque')+' dans tes dépenses. Les ajouter en un clic, au prix du comparateur.</span><em>Voir</em></button>':'';
  host.innerHTML=tete+rail+(vide&&kind==='g'?cpBienvenue(sans):avis)+'<section class="cp-hero">'+bilan+tuiles+'</section>'+graphe+secF+journal;

  if(kind==='m')renderMonthChart(L.exp,L.pay);
  else renderChart(L.exp.slice().reverse(),L.pay.slice().reverse(),'g-chart');
  cpJournal(kind);
  if(kind==='m'){var r=host.querySelector('.cp-mo.on');if(r&&r.parentNode)r.parentNode.scrollLeft=r.offsetLeft-r.parentNode.clientWidth/2+r.offsetWidth/2}
  if(anime)cpCompter(host);
}

function cpBienvenue(sans){
  var b=function(o,ico,t,d){return '<button type="button" class="cp-bv-c" onclick="cpaOuvrir(\''+o+'\',\'g\',\'dep\')"><span class="cp-tu-i">'+cpIco(ico)+'</span><b>'+t+'</b><span>'+d+'</span></button>'};
  return '<div class="cp-bienvenue"><b>Ta comptabilité démarre ici.</b><span>Tu arrives en cours d\'année ? Pas besoin de tout saisir ligne par ligne.</span>'
    +'<div class="cp-bv">'
    +(sans?b('comptes','plus','Depuis mes comptes',cpPlur(sans,'compte')+' déjà créé'+(sans>1?'s':'')+', au prix du comparateur'):'')
    +b('factures','csv','Mes factures','Dépose tes PDF, photos ou mails : ils sont lus pour toi')
    +b('coller','in','Mon tableau','Colle tes lignes d\'Excel, Sheets ou Notion')
    +b('rapide','plus','Saisie rapide','5 × Apex 50K le même jour ? Une seule saisie')
    +'</div></div>';
}

/* Les lignes qui se regroupent dans le journal : un lot, ou des achats
   identiques (même jour, même firme, même prix, même note). */
function cpGroupeCle(r){
  if(r.lot)return 'L'+r.lot;
  if(r.price==null)return '';
  return 'A'+(r.date||'')+'|'+cpCle(r.propfirm)+'|'+(Number(r.price)||0)+'|'+String(r.comment||'').trim().toLowerCase();
}
var CP_LOTS={}, CP_LOTS_OUV={};
function cpLotEntete(rows,lk,cols,montant){
  CP_LOTS[lk]=rows.map(function(r){return r.id});
  var r=rows[0], tot=rows.reduce(function(s,x){return s+montant(x)},0), ouv=cpLotEntete.ouvert(lk);
  var pu=Number(r.price)||0, meme=rows.every(function(x){return (Number(x.price)||0)===pu});
  var titre=String(r.comment||'').trim()||(r.propfirm||'Dépense');
  var d=r.date?new Date(r.date+'T00:00:00').toLocaleDateString('fr-FR',{day:'numeric',month:'short'}):'';
  var comptes=rows.filter(function(x){return x.account}).length;
  return '<tr class="cp-lot-h'+(ouv?' ouvert':'')+'" data-lot="'+lk+'"><td colspan="'+cols+'"><div class="cp-lot">'
    +'<button type="button" class="cp-lot-ch" onclick="cpLotBasculer(\''+lk+'\')" aria-expanded="'+ouv+'" aria-label="Déplier le lot">'
      +'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button>'
    +'<span class="cp-lot-d">'+esc(d)+'</span>'
    +(fLogo(r.propfirm)||'<span class="jd-flogo vide"></span>')
    +'<span class="cp-lot-t"><b>'+esc(titre)+'</b><small>'+esc(r.propfirm||'')+(comptes?' · '+comptes+' compte'+(comptes>1?'s':'')+' nommé'+(comptes>1?'s':''):'')+'</small></span>'
    +'<span class="cp-lot-n">×'+rows.length+'</span>'
    +'<label class="cp-lot-pu" data-tip="Prix de chaque achat du lot"><span class="jd-usd"><input class="cell-in num" type="number" step="0.01" value="'+(meme?pu:'')+'" placeholder="'+(meme?'':'variable')+'" onchange="cpLotPrix(\''+lk+'\',this.value)" aria-label="Prix unitaire du lot"/></span></label>'
    +'<b class="cp-lot-tot">'+money(tot)+'</b>'
    +'<button type="button" class="row-del" onclick="cpLotSupprimer(\''+lk+'\')" data-tip="Supprimer le lot" aria-label="Supprimer le lot">×</button>'
    +'</div></td></tr>';
}
cpLotEntete.cle=function(k){var h=5381;for(var i=0;i<k.length;i++)h=((h<<5)+h+k.charCodeAt(i))>>>0;return 'k'+h.toString(36)};
cpLotEntete.ouvert=function(lk){return !!CP_LOTS_OUV[lk]};
function cpLotBasculer(lk){
  CP_LOTS_OUV[lk]=!CP_LOTS_OUV[lk];
  document.querySelectorAll('tr[data-lotk="'+lk+'"]').forEach(function(tr){tr.classList.toggle('cp-cache',!CP_LOTS_OUV[lk])});
  document.querySelectorAll('tr.cp-lot-h[data-lot="'+lk+'"]').forEach(function(tr){
    tr.classList.toggle('ouvert',!!CP_LOTS_OUV[lk]);
    var b=tr.querySelector('.cp-lot-ch');if(b)b.setAttribute('aria-expanded',String(!!CP_LOTS_OUV[lk]));
  });
}
function cpLotPrix(lk,v){
  var ids=CP_LOTS[lk]||[], p=Math.round((parseFloat(String(v).replace(',','.'))||0)*100)/100;
  acctData().expenses.forEach(function(e){if(ids.indexOf(e.id)>=0)e.price=p});
  persist(); afterRowChange();
}
function cpLotSupprimer(lk){
  var ids=CP_LOTS[lk]||[];
  cpfDialogue({titre:'Supprimer ce lot ?',texte:'Les '+ids.length+' dépenses du lot seront effacées de ta comptabilité.',ok:'Supprimer',danger:true})
    .then(function(r){
      if(!r)return;
      var a=acctData();a.expenses=a.expenses.filter(function(e){return ids.indexOf(e.id)<0});
      persist(); afterRowChange();
    });
}

function cpRailMois(){
  var a=acctData(), auj=todayISO().slice(0,7);
  var set=new Set(a.expenses.concat(a.payouts).map(function(r){return monthKey(r.date)}).filter(function(k){return /^\d{4}-\d{2}$/.test(k)}));
  set.add(auj); set.add(currentMonth);
  var cles=[...set].sort();
  // Des mois contigus, du premier au dernier : un trou se voit.
  var tous=[], k=cles[0];
  while(k<=cles[cles.length-1]&&tous.length<240){tous.push(k);k=nextMonthKey(k)}
  var v=tous.map(function(m){
    var p=a.payouts.filter(function(r){return monthKey(r.date)===m}).reduce(function(s,r){return s+(Number(r.amount)||0)},0);
    var d=a.expenses.filter(function(r){return monthKey(r.date)===m}).reduce(function(s,r){return s+(Number(r.price)||0)},0);
    return {m:m,p:p,d:d};
  });
  var mx=Math.max(1,...v.map(function(x){return Math.max(x.p,x.d)}));
  return '<nav class="cp-mois" aria-label="Choisir un mois"><div class="cp-mois-r">'+v.map(function(x,i){
    var n=x.p-x.d, an=x.m.slice(5)==='01'||i===0;
    return '<button type="button" class="cp-mo'+(x.m===currentMonth?' on':'')+(x.m===auj?' auj':'')+'" onclick="selectMonth(\''+x.m+'\')" '
      +'data-tip="'+esc(monthLabel(x.m))+' · '+(x.p||x.d?esc(cpM(n,true)):'vide')+'" aria-label="'+esc(monthLabel(x.m))+'">'
      +'<span class="cp-mo-g"><i class="in" style="height:'+(x.p/mx*100).toFixed(1)+'%"></i></span>'
      +'<span class="cp-mo-g bas"><i class="out" style="height:'+(x.d/mx*100).toFixed(1)+'%"></i></span>'
      +'<span class="cp-mo-l">'+esc(cpMoisCourt(x.m))+'</span>'
      +'<span class="cp-mo-y">'+(an?x.m.slice(0,4):'&nbsp;')+'</span></button>';
  }).join('')+'</div></nav>';
}

/* Le journal seul : la recherche le redessine sans toucher au reste. */
function cpJournal(kind){
  var host=document.getElementById('cp-j-'+kind);
  if(!host)return;
  var st=CP[kind], L=cpLignes(kind);
  var q=String(st.q||'').trim().toLowerCase();
  var filtre=function(r){
    if(st.firme&&cpCle(r.propfirm)!==st.firme)return false;
    if(!q)return true;
    return [r.propfirm,r.account,r.comment,r.date,r.price,r.amount,r.brut].some(function(v){return String(v==null?'':v).toLowerCase().indexOf(q)>=0});
  };
  var exp=L.exp.filter(filtre), pay=L.pay.filter(filtre);
  var seg=host.querySelector('[data-slot=seg]');
  seg.innerHTML=[['dep','Dépenses',exp.length],['pay','Payouts',pay.length]].map(function(o){
    return '<button type="button" role="tab" class="'+o[0]+(st.ong===o[0]?' on':'')+'" aria-selected="'+(st.ong===o[0])+'" onclick="cpOnglet(\''+kind+'\',\''+o[0]+'\')">'+o[1]+'<em>'+o[2]+'</em></button>';
  }).join('');
  var puce=host.querySelector('[data-slot=puce]');
  if(st.firme){
    var nom=(L.exp.concat(L.pay).find(function(r){return cpCle(r.propfirm)===st.firme})||{}).propfirm||'Sans prop firm';
    puce.innerHTML='<button type="button" class="cp-puce" onclick="cpFirme(\''+kind+'\',\'\')" data-tip="Retirer le filtre">'+fLogo(nom,'sm')+esc(nom)+'<span aria-hidden="true">×</span></button>';
  }else puce.innerHTML='';
  var aj=host.querySelector('[data-slot=ajout]');
  aj.innerHTML=cpIco('plus')+'Ligne';
  aj.setAttribute('data-tip',st.ong==='pay'?'Un payout vide, à remplir ici':'Une dépense vide, à remplir ici');
  aj.setAttribute('onclick',"cpAjouter('"+kind+"','"+st.ong+"')");

  var liste=st.ong==='pay'?pay:exp;
  var total=liste.reduce(function(s,r){return s+(Number(st.ong==='pay'?r.amount:r.price)||0)},0);
  var filtreOn=!!(q||st.firme);
  var vide=filtreOn?'Aucune ligne ne correspond':(st.ong==='pay'?'Aucun payout sur cette période — clique sur « + Payout »':'Aucune dépense sur cette période — clique sur « + Dépense »');
  var o={mois:kind==='g',limite:st.n,grouper:st.ong!=='pay'};
  var id=kind==='m'?(st.ong==='pay'?'tbl-m-payouts':'tbl-m-expenses'):(st.ong==='pay'?'tbl-payouts':'tbl-expenses');
  var tbl=st.ong==='pay'?payoutsTableHTML(liste,total,vide,o):expensesTableHTML(liste,total,vide,o);
  var reste=(o.unites||liste.length)-st.n;
  var pied=reste>0?'<div class="cp-j-pied"><span>'+st.n+' lignes sur '+(o.unites||liste.length)+'</span>'
      +'<button type="button" class="cp-btn sm" onclick="cpPlus(\''+kind+'\',25)">Afficher '+Math.min(25,reste)+' de plus</button>'
      +'<button type="button" class="cp-btn sm" onclick="cpPlus(\''+kind+'\',0)">Tout afficher</button></div>':'';
  host.querySelector('[data-slot=corps]').innerHTML='<div class="ledger-scroll"><table class="tbl cp-tbl '+st.ong+'" id="'+id+'">'+tbl+'</table></div>'+pied;
}

/* ─── Les gestes ─── */
function cpRendre(kind){if(kind==='m')renderMonthly();else renderGlobal()}
function cpPeriode(p){CP.g.per=p;CP.g.n=25;cpSauver();renderGlobal()}
function cpMois(d){
  var y=+currentMonth.slice(0,4), m=+currentMonth.slice(5,7)+d;
  if(m<1){m=12;y--}if(m>12){m=1;y++}
  selectMonth(y+'-'+String(m).padStart(2,'0'));
}
function cpOnglet(kind,o){CP[kind].ong=o;CP[kind].n=25;cpSauver();cpJournal(kind)}
function cpFirme(kind,cle){
  var st=CP[kind];
  st.firme=st.firme===cle?'':cle; st.n=25;
  cpRendre(kind);
  if(st.firme){var j=document.getElementById('cp-j-'+kind);if(j)j.scrollIntoView({behavior:document.documentElement.classList.contains('v2-calme')?'auto':'smooth',block:'start'})}
}
var cpQT=0;
function cpChercher(kind,v){
  CP[kind].q=v; CP[kind].n=25;
  clearTimeout(cpQT); cpQT=setTimeout(function(){cpJournal(kind)},120);
}
function cpPlus(kind,n){CP[kind].n=n?CP[kind].n+n:1e6;cpJournal(kind)}
function cpAjouter(kind,type){
  var st=CP[kind];
  st.ong=type; st.q=''; cpSauver();
  var nom='';
  if(st.firme){
    var L=cpLignes(kind);
    nom=(L.exp.concat(L.pay).find(function(r){return cpCle(r.propfirm)===st.firme})||{}).propfirm||'';
  }
  var row=type==='pay'
    ?{id:uid(),date:newRowDate(),propfirm:nom,account:'',amount:0,comment:''}
    :{id:uid(),date:newRowDate(),propfirm:nom,account:'',price:0,validated:false,paidOut:false,comment:''};
  // Une ligne datée hors de la période choisie disparaîtrait aussitôt : on revient à « Tout ».
  if(kind==='g'&&CP.g.per!=='tout'&&CP.g.per!=='12'&&String(row.date).slice(0,4)!==CP.g.per)CP.g.per='tout';
  (type==='pay'?acctData().payouts:acctData().expenses).push(row);
  persist(); cpRendre(kind);
  var tr=document.querySelector('#cp-j-'+kind+' tr[data-id="'+row.id+'"]');
  if(tr){
    tr.classList.add('cp-neuf');
    tr.scrollIntoView({behavior:'auto',block:'center'});
    var champ=tr.querySelector('td:nth-child(2) input')||tr.querySelector('input');
    if(champ)try{champ.focus({preventScroll:true})}catch(_){}
  }
}

/* Le journal affiché, en CSV (séparateur « ; », lisible par Excel en français). */
function cpCsv(kind){
  var st=CP[kind], L=cpLignes(kind), q=String(st.q||'').trim().toLowerCase();
  var f=function(r){
    if(st.firme&&cpCle(r.propfirm)!==st.firme)return false;
    return !q||[r.propfirm,r.account,r.comment,r.date].some(function(v){return String(v||'').toLowerCase().indexOf(q)>=0});
  };
  var c=function(v){v=String(v==null?'':v);return /[;"\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
  var n=function(v){return (Number(v)||0).toFixed(2).replace('.',',')};
  var lignes;
  if(st.ong==='pay')lignes=[['Date','Prop firm','Compte','Demandé ($)','Reçu ($)','Frais ($)','Commentaire']].concat(L.pay.filter(f).map(function(r){
    var b=Number(r.brut)||0;return [r.date,r.propfirm,r.account,b?n(b):'',n(r.amount),b?n(b-(Number(r.amount)||0)):'',r.comment]}));
  else lignes=[['Date','Prop firm','Compte','Prix ($)','Validé','Payout','Commentaire']].concat(L.exp.filter(f).map(function(r){
    return [r.date,r.propfirm,r.account,n(r.price),r.validated?'oui':'non',r.paidOut?'oui':'non',r.comment]}));
  var txt='﻿'+lignes.map(function(l){return l.map(c).join(';')}).join('\r\n');
  var per=kind==='m'?currentMonth:(CP.g.per==='tout'?'tout':CP.g.per==='12'?'12-mois':CP.g.per);
  var lien=document.createElement('a');
  lien.href=URL.createObjectURL(new Blob([txt],{type:'text/csv;charset=utf-8'}));
  lien.download='minotor-'+(st.ong==='pay'?'payouts':'depenses')+'-'+per+'.csv';
  document.body.appendChild(lien); lien.click();
  setTimeout(function(){URL.revokeObjectURL(lien.href);lien.remove()},500);
}

/* Les chiffres montent à leur valeur en arrivant sur la page. */
function cpCompter(host){
  var R=document.documentElement;
  if(R.classList.contains('v2-calme')||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches))return;
  var els=Array.prototype.slice.call(host.querySelectorAll('[data-cpv]'));
  var t0=performance.now(), D=900;
  els.forEach(function(el){el._cpFin=el.textContent});
  (function pas(t){
    var k=Math.min(1,(t-t0)/D), e=1-Math.pow(1-k,3);
    els.forEach(function(el){
      if(!el.isConnected)return;
      el.textContent=k<1?cpM((+el.dataset.cpv)*e,!!el.dataset.signe):el._cpFin;
    });
    if(k<1)requestAnimationFrame(pas);
  })(t0);
}
