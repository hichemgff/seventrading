/* ─── Le coffre-fort (vue « payout », nouveau design) ───
   Un seul hôte, #vt-host, dessiné par vtRendre (appelé par renderVault) :
     1. Le trésor : le cadran du coffre (les 12 derniers mois en aiguilles d'or,
        l'objectif en anneau), les chiffres, la courbe du trésor cumulé et la
        vitrine (un certificat par payout, avec son sceau de preuve).
     2. Les compartiments : un coffre par prop firm — total, part du trésor,
        12 mois en barres, record, moyenne, dépensé chez elle, net, ×ROI,
        frais retenus, comptes payés, payouts justifiés.
     3. Les justificatifs : les documents du coffre, rangés par mois, en
        cartes (aperçu, firme, montant, date, payout relié).
   Les fonctions d'autrefois restent : handleVaultFiles, editDoc, delDoc,
   docToPayout, vaultGet/vaultPut. Les chiffres viennent de a2Donnees
   (accueil.js) : les mêmes que le trésor du tableau de bord. */

var VT_TIPS=[];
function vtTip(html){VT_TIPS.push(html);return ' data-vt="'+(VT_TIPS.length-1)+'"'}
var VT_TH={};          // vignettes déjà faites (id → url)
var VT_PDF='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
var VT_PDF_W='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
function vtCle(f){return String(typeof a2FirmeTxt==='function'?a2FirmeTxt(f):f||'').toUpperCase().replace(/[^A-Z0-9]/g,'')}
function vtIco(n){
  var I={
    oeil:'<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    registre:'<path d="M4 6h16M4 12h10M4 18h7"/><path d="M17 15l3 3-3 3"/>',
    poub:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    plus:'<path d="M12 5v14M5 12h14"/>',
    depot:'<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 15v4a1 1 0 001 1h14a1 1 0 001-1v-4"/>',
    sceau:'<path d="M12 3l2.4 1.8 3-.2.9 2.9 2.4 1.8-1 2.8 1 2.8-2.4 1.8-.9 2.9-3-.2L12 21l-2.4-1.8-3 .2-.9-2.9L3.3 14.7l1-2.8-1-2.8 2.4-1.8.9-2.9 3 .2z"/><path d="M8.5 12l2.3 2.3 4.7-4.6"/>',
    trombone:'<path d="M20 11.5l-8 8a5 5 0 01-7-7l8.5-8.5a3.3 3.3 0 014.7 4.7L9.7 17a1.7 1.7 0 01-2.4-2.4l7.6-7.6"/>',
    pdf:'<path d="M6 2h8l5 5v13a2 2 0 01-2 2H6a2 2 0 01-2-2V4a2 2 0 012-2z"/><path d="M14 2v5h5"/>',
    image:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.8"/><path d="M21 16l-5-5-9 9"/>',
    fermer:'<path d="M6 6l12 12M18 6L6 18"/>',
    telecharger:'<path d="M12 4v12M7 11l5 5 5-5"/><path d="M5 20h14"/>',
    cle:'<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3M14 9l2 2"/>',
    cible:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8" fill="currentColor"/>'
  };
  return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+(I[n]||'')+'</svg>';
}
function vtJourLong(iso){var d=new Date(String(iso).slice(0,10)+'T12:00:00');return isNaN(d)?'':d.getDate()+' '+A2_MOIS_L[d.getMonth()]+' '+d.getFullYear()}
function vtTaille(b){b=Number(b)||0;return b>1048576?(b/1048576).toFixed(1).replace('.',',')+' Mo':Math.max(1,Math.round(b/1024))+' Ko'}
function vtMoinsMois(ym,n){var y=+ym.slice(0,4),m=+ym.slice(5,7)-1-n;y+=Math.floor(m/12);m=((m%12)+12)%12;return y+'-'+String(m+1).padStart(2,'0')}

/* ─── Les données : payouts (comme le tableau de bord), preuves, firmes ─── */
function vtDonnees(data){
  var D=a2Donnees(data), acc=data.accounting||{};
  var rows={};(acc.payouts||[]).forEach(function(r){rows[r.id]=r});
  D.pays.forEach(function(p){var r=rows[p.id]||{};p.brut=Number(r.brut)||0;p.k=vtCle(p.f)});
  // Les preuves : un document relié (d.payout) d'abord, sinon un justificatif de la
  // même firme au même montant (2 % près), le plus proche en date.
  var docs=(data.vault||[]).filter(function(d){return d.doc!=='facture'});
  var pris={};
  D.pays.forEach(function(p){var d=docs.find(function(x){return x.payout===p.id});if(d){p.doc=d;pris[d.id]=p}});
  D.pays.forEach(function(p){
    if(p.doc)return;
    var best=null, ecart=1e9;
    docs.forEach(function(d){
      if(pris[d.id]||d.payout)return;
      if(!d.propfirm||vtCle(d.propfirm)!==p.k)return;
      var v=Number(d.amount)||0;
      if(!(Math.abs(v-p.v)<=Math.max(1,p.v*.02)||(p.brut&&Math.abs(v-p.brut)<=Math.max(1,p.brut*.02))))return;
      var e=Math.abs(new Date((d.date||p.date)+'T12:00:00')-new Date(p.date+'T12:00:00'));
      if(e<ecart){ecart=e;best=d}
    });
    if(best){p.doc=best;pris[best.id]=p}
  });
  D.preuveDe=pris;
  // Les compartiments : une prop firm par coffre.
  var F={};
  D.pays.forEach(function(p){
    var o=F[p.k]||(F[p.k]={k:p.k,f:p.f,s:0,n:0,pays:[],brut:0,frais:0,dep:0,comptes:{},just:0});
    o.s+=p.v;o.n++;o.pays.push(p);
    if(p.brut>p.v){o.brut+=p.brut;o.frais+=p.brut-p.v}
    if(p.c)o.comptes[p.c]=(o.comptes[p.c]||0)+1;
    if(p.doc)o.just++;
  });
  (acc.expenses||[]).forEach(function(e){var o=F[vtCle(e.propfirm)];if(o)o.dep+=Number(e.price)||0});
  D.firmes=Object.keys(F).map(function(k){return F[k]}).sort(function(a,b){return b.s-a.s});
  D.tot=D.pays.reduce(function(s,p){return s+p.v},0);
  return D;
}

function vtRendre(data,docs){
  var h=document.getElementById('vt-host');
  if(!h)return;
  data=data||getUserData()||{};
  VT_TIPS=[];
  var D=vtDonnees(data);
  h.innerHTML=vtTresorHTML(D)+vtVitrineHTML(D,data)+vtFirmesHTML(D)+vtDocsHTML(D,docs||[]);
  vtBrancher(h);
  vtVignettes(docs||[]);
  if(!h._vu){h._vu=1;h.classList.add('vt-entree');setTimeout(function(){h.classList.remove('vt-entree')},1600)}
}

/* ─── 1. Le trésor ─── */
function vtTresorHTML(D){
  var pays=D.pays, auj=D.auj, tot=D.tot;
  var tete='<header class="vt-h"><div><h2>Le trésor</h2><p>Chaque dollar sorti des prop firms, mois par mois.</p></div>'
    +'<div class="vt-h-act"><button type="button" class="vt-b or" onclick="cpaOuvrir(\'rapide\',\'g\',\'pay\')">'+vtIco('plus')+'Payout</button></div></header>';
  if(!pays.length)return '<section class="vt-s vt-tresor">'+tete
    +'<div class="vt-vide"><span class="vt-vi">'+vtIco('cle')+'</span><b>Le coffre attend son premier payout</b>'
    +'<span>Signale-le depuis la carte d’un compte financé (« $ Payout sorti ») ou ajoute-le ici : il prendra place dans le cadran, la vitrine et le compartiment de sa prop firm.</span></div></section>';

  var fin=auj.slice(0,7), mois=[];
  for(var i=11;i>=0;i--)mois.push(vtMoinsMois(fin,i));
  var parMois={};mois.forEach(function(k){parMois[k]={s:0,n:0}});
  pays.forEach(function(p){var o=parMois[p.date.slice(0,7)];if(o){o.s+=p.v;o.n++}});
  var an=mois.reduce(function(s,k){return s+parMois[k].s},0);
  var maxM=Math.max.apply(null,mois.map(function(k){return parMois[k].s}).concat([1]));
  var topK=mois.reduce(function(b,k){return !b||parMois[k].s>parMois[b].s?k:b},null);

  // ── Le cadran (le même que celui du tableau de bord, en plus grand) ──
  var C=170, R0=86, L=42, deg=Math.PI/180;
  var pt=function(r,a){return [(C+r*Math.sin(a*deg)).toFixed(1),(C-r*Math.cos(a*deg)).toFixed(1)]};
  var crans='';
  for(var t=0;t<120;t++){var a=t*3, lg=t%10===0?7:3, p1=pt(R0-4,a), p2=pt(R0-4-lg,a);
    crans+='<line x1="'+p1[0]+'" y1="'+p1[1]+'" x2="'+p2[0]+'" y2="'+p2[1]+'" class="'+(t%10===0?'g':'')+'"/>'}
  var aiguilles=mois.map(function(k,i){
    var a=i*30+15, o=parMois[k], y=+k.slice(0,4), mm=+k.slice(5,7)-1;
    var len=o.s>0?Math.max(7,o.s/maxM*L):0, p1=pt(R0+8,a), p2=pt(R0+8+len,a), pl=pt(R0+L+26,a);
    var cls=(k===fin?' auj':'')+(k===topK&&o.s>0?' top':'');
    var tip=vtTip('<div class="a2-tt-h"><b>'+A2_MOIS_L[mm]+' '+y+'</b></div><div>'+(o.n?a2Plur(o.n,'payout')+' · '+a2M(o.s):'Aucun payout')+'</div>'+(k===topK&&o.s>0?'<em>Ton meilleur mois</em>':''));
    return '<g class="a2-ai'+cls+'"'+tip+'>'
      +'<path d="M'+pt(R0+4,a-14).join(' ')+' A'+(R0+4)+' '+(R0+4)+' 0 0 1 '+pt(R0+4,a+14).join(' ')+' L'+pt(R0+L+38,a+14).join(' ')+' A'+(R0+L+38)+' '+(R0+L+38)+' 0 0 0 '+pt(R0+L+38,a-14).join(' ')+' Z" class="a2-ai-z"/>'
      +(len?'<line x1="'+p1[0]+'" y1="'+p1[1]+'" x2="'+p2[0]+'" y2="'+p2[1]+'" class="a2-ai-b" pathLength="1" style="--d:'+(i*60)+'ms"/>'
        :'<circle cx="'+pt(R0+11,a)[0]+'" cy="'+pt(R0+11,a)[1]+'" r="2" class="a2-ai-v"/>')
      +'<text x="'+pl[0]+'" y="'+pl[1]+'" class="a2-ai-l">'+A2_MOIS[mm].replace('.','').slice(0,4)+'</text></g>';
  }).join('');
  var but=Number(D.HM.payout)||0, pct=but>0?Math.min(1,tot/but):0, Rb=R0-16;
  var objectif=but>0
    ?'<circle cx="'+C+'" cy="'+C+'" r="'+Rb+'" class="a2-ob-f"/><circle cx="'+C+'" cy="'+C+'" r="'+Rb+'" class="a2-ob-v" pathLength="100" stroke-dasharray="'+(pct*100).toFixed(2)+' 100" transform="rotate(-90 '+C+' '+C+')"/>'
    :'';
  var cadran='<div class="a2-coffre vt-coffre" data-carre>'
    +'<svg viewBox="0 0 340 340" class="a2-cf-svg" aria-label="Payouts des 12 derniers mois">'
      +'<defs><radialGradient id="vt-cf-g" cx="50%" cy="38%" r="65%"><stop offset="0" stop-color="#2a2414"/><stop offset=".65" stop-color="#141210"/><stop offset="1" stop-color="#0b0a09"/></radialGradient>'
      +'<linearGradient id="vt-cf-or" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF3C4"/><stop offset=".45" stop-color="#E7C25A"/><stop offset="1" stop-color="#9C7419"/></linearGradient>'
      +'<linearGradient id="vt-cf-bord" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F3DC8A" stop-opacity=".9"/><stop offset=".5" stop-color="#8a6a1c" stop-opacity=".5"/><stop offset="1" stop-color="#F3DC8A" stop-opacity=".55"/></linearGradient></defs>'
      +'<circle cx="'+C+'" cy="'+C+'" r="'+(R0+8+L/2)+'" class="a2-cf-piste" style="stroke-width:'+(L+10)+'px"/>'
      +'<circle cx="'+C+'" cy="'+C+'" r="'+R0+'" fill="url(#vt-cf-g)" stroke="url(#vt-cf-bord)" stroke-width="2"/>'
      +'<circle cx="'+C+'" cy="'+C+'" r="'+(R0+L+14)+'" class="a2-cf-bez"/>'+'<g class="a2-cf-crans">'+crans+'</g>'+objectif+aiguilles
    +'</svg>'
    +'<div class="a2-cf-c"><em>Le coffre</em><b>'+a2M(tot)+'</b><span>'+a2Plur(pays.length,'payout')+'</span>'
      +(but>0?'<button type="button" class="a2-cf-but" onclick="a2Objectif()" data-tip="Changer l’objectif de payout">'+Math.round(pct*100)+' % de '+a2K(but)+'</button>'
        :'<button type="button" class="a2-cf-but vide" onclick="a2Objectif()">'+vtIco('cible')+'Fixer un objectif</button>')
    +'</div></div>';

  // ── Les chiffres ──
  var gros=pays.reduce(function(b,p){return !b||p.v>b.v?p:b},null), der=pays[pays.length-1];
  var ilya=Math.round((new Date(auj+'T12:00:00')-new Date(der.date+'T12:00:00'))/864e5);
  var ceMois=parMois[fin].s, avant=parMois[vtMoinsMois(fin,1)].s;
  var ecarts=[];for(var j=1;j<pays.length;j++)ecarts.push((new Date(pays[j].date+'T12:00:00')-new Date(pays[j-1].date+'T12:00:00'))/864e5);
  var rythme=ecarts.length?Math.round(ecarts.reduce(function(s,x){return s+x},0)/ecarts.length):0;
  var roi=D.deps>0?tot/D.deps:0;
  var frais=D.firmes.reduce(function(s,o){return s+o.frais},0);
  var just=pays.filter(function(p){return p.doc}).length;
  var tuile=function(cls,dt,dd,sub,tip){return '<div class="vt-k'+(cls?' '+cls:'')+'"'+(tip?vtTip(tip):'')+'><dt>'+dt+'</dt><dd>'+dd+'</dd>'+(sub?'<span>'+sub+'</span>':'')+'</div>'};
  var chiffres='<dl class="vt-ks">'
    +tuile('','12 derniers mois',a2M(an),a2Plur(mois.reduce(function(s,k){return s+parMois[k].n},0),'payout'))
    +tuile('','Ce mois-ci',a2M(ceMois),avant||ceMois?(ceMois>=avant?'<i class="up">▲ '+a2M(ceMois-avant)+'</i>':'<i class="dn">▼ '+a2M(avant-ceMois)+'</i>')+' sur le mois dernier':'rien encore ce mois')
    +tuile('','Moyenne',a2M(tot/pays.length),'par payout')
    +tuile('rec','Record',a2M(gros.v),a2Firme(gros.f)+' · '+a2Jour(gros.date),'<div class="a2-tt-h">'+a2Logo(gros.f)+'<b>'+a2M(gros.v)+'</b></div><div>'+a2E(gros.c||'Payout')+'</div><em>'+vtJourLong(gros.date)+'</em>')
    +tuile('','Le dernier',a2M(der.v),(ilya<=0?'aujourd’hui':ilya===1?'hier':'il y a '+ilya+' jours'))
    +(rythme?tuile('','Rythme','tous les '+rythme+' j','en moyenne entre deux payouts'):'')
    +(roi>0?tuile('roi','Pour 1 $ investi',(Math.round(roi*10)/10).toLocaleString('fr-FR')+' $','payouts ÷ dépenses'):'')
    +tuile('preuve','Justifiés',just+' / '+pays.length,just===pays.length?'tous ont leur preuve':a2Plur(pays.length-just,'preuve')+' à ranger',
      'Un payout est justifié quand un document du coffre lui est relié, ou qu’un certificat de la même prop firm porte le même montant.')
    +(frais>0?tuile('','Part des firmes',a2M(frais),'demandé − reçu','Ce que les prop firms ont gardé sur les payouts demandés (profit split et frais).'):'')
    +'</dl>';

  // ── La courbe du trésor : le cumul, payout après payout ──
  var cumul=0, t0=new Date(pays[0].date+'T12:00:00').getTime(), t1=new Date(auj+'T12:00:00').getTime();
  if(t1<=t0)t1=t0+864e5;
  var pts=pays.map(function(p){cumul+=p.v;return {x:(new Date(p.date+'T12:00:00').getTime()-t0)/(t1-t0),y:cumul,p:p}});
  var Y=function(v){return 100-(v/tot)*88-4};
  var chemin='M0 '+Y(0).toFixed(2), prec=0;
  pts.forEach(function(q){var x=(q.x*100).toFixed(2);chemin+=' L'+x+' '+Y(prec).toFixed(2)+' L'+x+' '+Y(q.y).toFixed(2);prec=q.y});
  chemin+=' L100 '+Y(prec).toFixed(2);
  var aire=chemin+' L100 100 L0 100 Z';
  var marques=pts.map(function(q,i){
    return '<i class="vt-cb-pt'+(q.p===gros?' rec':'')+'" style="left:'+(q.x*100).toFixed(2)+'%;top:'+Y(q.y).toFixed(2)+'%;--d:'+(i*30)+'ms"'
      +vtTip('<div class="a2-tt-h">'+a2Logo(q.p.f)+'<b>'+a2M(q.p.v)+'</b></div><div>'+a2Firme(q.p.f)+(q.p.c?' · '+a2E(q.p.c):'')+'</div><em>'+vtJourLong(q.p.date)+' · trésor à '+a2M(q.y)+'</em>')+'></i>';
  }).join('');
  // Sur une courte période, l'axe donne les jours ; sinon les mois (jamais deux fois la même étiquette).
  var court=(t1-t0)/864e5<75, vus={};
  var axe=[0,.5,1].map(function(f){var d=new Date(t0+(t1-t0)*f);
    var t=court?d.getDate()+' '+A2_MOIS[d.getMonth()]:A2_MOIS[d.getMonth()]+' '+d.getFullYear();
    if(vus[t])return '';vus[t]=1;
    return '<span style="left:'+(f*100)+'%">'+t+'</span>'}).join('');
  var courbe='<div class="vt-cb"><div class="vt-cb-h"><b>La courbe du trésor</b><span>du premier payout, le '+vtJourLong(pays[0].date)+', à aujourd’hui</span></div>'
    +'<div class="vt-cb-z" data-carre><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'
      +'<defs><linearGradient id="vt-cb-a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E7C25A" stop-opacity=".38"/><stop offset="1" stop-color="#E7C25A" stop-opacity="0"/></linearGradient></defs>'
      +'<path d="'+aire+'" fill="url(#vt-cb-a)"/><path d="'+chemin+'" class="vt-cb-l" vector-effect="non-scaling-stroke"/></svg>'
      +marques+'<div class="vt-cb-x">'+axe+'</div><div class="vt-cb-y"><span>'+a2K(tot)+'</span><span>'+a2K(tot/2)+'</span></div></div></div>';

  return '<section class="vt-s vt-tresor">'+tete
    +'<div class="vt-tr-c">'+cadran+'<div class="vt-tr-d">'+chiffres+courbe+'</div></div></section>';
}
/* ─── La vitrine des certificats : payouts et challenges validés ─── */
var VT_VIT='pay';
try{VT_VIT=localStorage.getItem('jd-vt-vit')==='chal'?'chal':'pay'}catch(_){}
function vtVitOnglet(o){VT_VIT=o;try{localStorage.setItem('jd-vt-vit',o)}catch(_){}renderVault()}
function vtVitrineHTML(D,data){
  var pays=D.pays, ch=typeof vcChallenges==='function'?vcChallenges(data):[];
  if(!pays.length&&!ch.length)return '';
  var ong=VT_VIT==='chal'&&ch.length||!pays.length?'chal':'pay';
  var gros=pays.reduce(function(b,p){return !b||p.v>b.v?p:b},null);
  var MAXV=40, cartes='';
  if(ong==='pay'){
    cartes=pays.slice().reverse().slice(0,MAXV).map(function(p,i){
      var n=pays.length-i, rec=p===gros, doc=p.doc;
      return '<article class="a2-ce vt-ce'+(rec?' rec':'')+(doc?' just':'')+'" style="--d:'+(i*45)+'ms" role="button" tabindex="0" onclick="vcOuvrir(\'pay\',\''+a2E(p.id)+'\')" onkeydown="if(event.key===\'Enter\')this.click()"'
        +vtTip('<div class="a2-tt-h">'+a2Logo(p.f)+'<b>'+a2M(p.v)+'</b></div><div>'+a2E(p.c||'Payout')+' · '+a2Firme(p.f)+'</div><em>'+vtJourLong(p.date)+' · '+(doc?'preuve : '+a2E(doc.name):'pas encore de preuve')+'</em><em>Clique pour le certificat à partager</em>')+'>'
        +'<header>'+a2Logo(p.f)+'<span class="a2-ce-f">'+a2Firme(p.f)+'</span>'+(rec?'<i>Record</i>':'<em>N° '+n+'</em>')+'</header>'
        +'<b>'+a2M(p.v)+'</b>'
        +'<footer><span>'+a2E(p.c||'—')+'</span><time>'+a2Jour(p.date)+'</time></footer>'
        +(doc?'<button type="button" class="vt-sceau" onclick="event.stopPropagation();vtOuvrir(\''+a2E(doc.id)+'\')" aria-label="Voir la preuve" data-tip="Voir la preuve">'+vtIco('sceau')+'</button>'
          :'<button type="button" class="vt-sceau vide" onclick="event.stopPropagation();vtPreuve(\''+a2E(p.id)+'\')" aria-label="Ajouter la preuve" data-tip="Ajouter la preuve de ce payout">'+vtIco('trombone')+'</button>')
        +'</article>';
    }).join('')+(pays.length>MAXV?'<button type="button" class="a2-ce plus" onclick="switchView(\'compta-global\')">+ '+(pays.length-MAXV)+'<span>dans la comptabilité</span></button>':'');
  }else{
    cartes=ch.slice(0,MAXV).map(function(c,i){
      return '<article class="a2-ce vt-ce chal" style="--d:'+(i*45)+'ms" role="button" tabindex="0" onclick="vcOuvrir(\'chal\',\''+a2E(c.id)+'\')" onkeydown="if(event.key===\'Enter\')this.click()"'
        +vtTip('<div class="a2-tt-h">'+a2Logo(c.f)+'<b>'+a2E(c.nom)+'</b></div><div>Validé'+(c.date?' le '+vtJourLong(c.date):'')+(c.nSe?' · '+a2Plur(c.nSe,'séance'):'')+'</div><em>Clique pour le certificat à partager</em>')+'>'
        +'<header>'+a2Logo(c.f)+'<span class="a2-ce-f">'+a2Firme(c.f)+'</span><i class="ok">Validé</i></header>'
        +'<b>'+(c.pl?a2M(c.pl):a2E(c.taille?a2K(c.taille):'✓'))+'</b>'
        +'<footer><span>'+a2E(c.nom)+'</span><time>'+(c.date?a2Jour(c.date):'')+'</time></footer>'
        +'<span class="vt-sceau ok" aria-hidden="true">'+vtIco('sceau')+'</span>'
        +'</article>';
    }).join('');
  }
  var tab=function(k,l,n){return '<button type="button" role="tab" aria-selected="'+(ong===k)+'" class="'+(ong===k?'on':'')+'"'+(n?'':' disabled')+' onclick="vtVitOnglet(\''+k+'\')">'+l+'<i>'+n+'</i></button>'};
  return '<section class="vt-s vt-vits"><header class="vt-h"><div><h2>La vitrine</h2><p>Un certificat pour chaque payout et chaque challenge validé : clique pour le télécharger ou le partager.</p></div>'
    +'<div class="vt-vit-nav"><button type="button" aria-label="Précédents" onclick="vtVitrine(-1)">'+a2Ico('fleche')+'</button><button type="button" aria-label="Suivants" onclick="vtVitrine(1)">'+a2Ico('fleche')+'</button></div></header>'
    +'<div class="vt-vit-tabs" role="tablist">'+tab('pay','Payouts',pays.length)+tab('chal','Challenges validés',ch.length)+'</div>'
    +'<div class="vt-vit-r" data-carre>'+cartes+'</div></section>';
}
function vtVitrine(s){var r=document.querySelector('#vt-host .vt-vit-r');if(r)r.scrollBy({left:s*Math.max(220,r.clientWidth*.8),behavior:'smooth'})}

/* ─── 2. Les compartiments : un coffre par prop firm ─── */
function vtFirmesHTML(D){
  if(!D.firmes.length)return '';
  var fin=D.auj.slice(0,7), mois=[];for(var i=11;i>=0;i--)mois.push(vtMoinsMois(fin,i));
  var cartes=D.firmes.map(function(o,i){
    var coul=window.jdFirmeCouleur?jdFirmeCouleur(a2FirmeTxt(o.f)):'#D4AF37';
    var pm={};o.pays.forEach(function(p){var k=p.date.slice(0,7);pm[k]=(pm[k]||0)+p.v});
    var mx=Math.max.apply(null,mois.map(function(k){return pm[k]||0}).concat([1]));
    var barres=mois.map(function(k){var v=pm[k]||0, mm=+k.slice(5,7)-1;
      return '<i style="--h:'+(v?Math.max(8,v/mx*100):0).toFixed(1)+'%"'+(v?'':' class="z"')+vtTip('<div class="a2-tt-h"><b>'+A2_MOIS_L[mm]+' '+k.slice(0,4)+'</b></div><div>'+(v?a2M(v):'Aucun payout')+'</div>')+'></i>'}).join('');
    var rec=o.pays.reduce(function(b,p){return !b||p.v>b.v?p:b},null), der=o.pays[o.pays.length-1];
    var net=o.s-o.dep, roi=o.dep>0?o.s/o.dep:0;
    var cpt=Object.keys(o.comptes).sort(function(a,b){return o.comptes[b]-o.comptes[a]});
    var part=D.tot?Math.round(o.s/D.tot*100):0;
    var ring=o.n?o.just/o.n:0;
    var k=function(dt,dd,cls){return '<div'+(cls?' class="'+cls+'"':'')+'><dt>'+dt+'</dt><dd>'+dd+'</dd></div>'};
    return '<article class="vt-cp" style="--fc:'+coul+';--d:'+(i*60)+'ms">'
      +'<div class="vt-cp-plaque"><span>Compartiment n° '+String(i+1).padStart(2,'0')+'</span><em'+vtTip('<div>'+part+' % de tout le trésor</div>')+'>'+part+' %</em></div>'
      +'<div class="vt-cp-id">'+(typeof fLogo==='function'?fLogo(o.f,'vt-cp-lg'):'')+'<div><b>'+a2Firme(o.f)+'</b><span>'+a2Plur(o.n,'payout')+' · dernier le '+a2Jour(der.date)+'</span></div></div>'
      +'<div class="vt-cp-tot"><b>'+a2M(o.s)+'</b><span>encaissés</span></div>'
      +'<div class="vt-cp-bar" data-carre role="img" aria-label="Payouts des 12 derniers mois">'+barres+'</div>'
      +'<dl class="vt-cp-k">'
        +k('Record',a2M(rec.v))
        +k('Moyenne',a2M(o.s/o.n))
        +k('Dépensé',o.dep?a2M(o.dep):'—')
        +k('Net',(net>=0?'+':'−')+a2M(Math.abs(net)),net>=0?'pos':'neg')
        +k('Pour 1 $ investi',roi?'×'+(Math.round(roi*10)/10).toLocaleString('fr-FR'):'—')
        +(o.frais?k('Part retenue',a2M(o.frais)):k('Comptes payés',String(cpt.length||'—')))
      +'</dl>'
      +'<footer class="vt-cp-f">'
        +'<div class="vt-cp-cpt">'+(cpt.length?cpt.slice(0,3).map(function(c){return '<span>'+a2E(c)+(o.comptes[c]>1?' <i>×'+o.comptes[c]+'</i>':'')+'</span>'}).join('')+(cpt.length>3?'<span class="plus">+'+(cpt.length-3)+'</span>':''):'<span class="vide">Compte non précisé</span>')+'</div>'
        +'<div class="vt-cp-j"'+vtTip('<div>'+o.just+' payout'+(o.just>1?'s':'')+' sur '+o.n+' avec sa preuve dans le coffre</div>')+'><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15" class="f"/>'+(ring>0?'<circle cx="18" cy="18" r="15" class="v" pathLength="100" stroke-dasharray="'+(ring*100).toFixed(1)+' 100" transform="rotate(-90 18 18)"/>':'')+'</svg><span>'+o.just+'/'+o.n+'</span></div>'
      +'</footer></article>';
  }).join('');
  return '<section class="vt-s vt-cps"><header class="vt-h"><div><h2>Les compartiments</h2><p>Un coffre par prop firm : ce qu’elle t’a versé, ce qu’elle t’a coûté, et ce qui est justifié.</p></div></header>'
    +'<div class="vt-cp-g">'+cartes+'</div></section>';
}

/* ─── 3. Les justificatifs ─── */
function vtDocsHTML(D,docs){
  var total=docs.filter(function(d){return d.doc!=='facture'}).reduce(function(s,d){return s+(Number(d.amount)||0)},0);
  var bytes=docs.reduce(function(s,d){return s+(d.size||0)},0);
  var ajout='<button type="button" class="vt-depot" onclick="document.getElementById(\'vault-file\').click()">'
    +'<span class="vt-depot-i">'+vtIco('depot')+'</span><b>Déposer un document</b><span>Glisse tes certificats et preuves de virement n’importe où sur la page, ou clique ici.</span><em>Images et PDF · 10 Mo par fichier</em></button>';
  var groupes={}, ordre=[];
  docs.forEach(function(d){var k=String(d.date||d.added||'').slice(0,7)||'?';if(!groupes[k]){groupes[k]=[];ordre.push(k)}groupes[k].push(d)});
  var cartes=function(l){return l.map(function(d){
    var p=D.preuveDe[d.id], pdf=d.type==='application/pdf'||/\.pdf$/i.test(d.name||''), fac=d.doc==='facture';
    var id=a2E(d.id);
    return '<article class="vt-doc'+(fac?' fac':'')+'" data-id="'+id+'">'
      +'<div class="vt-th" id="vt-th-'+id+'" onclick="vtOuvrir(\''+id+'\')">'
        +(VT_TH[d.id]?'<img src="'+VT_TH[d.id]+'" alt=""/>':'<span class="vt-th-ph">'+vtIco(pdf?'pdf':'image')+'<em>'+(pdf?'PDF':'Image')+'</em></span>')
        +'<span class="vt-ty'+(fac?' fac':p?' ok':'')+'">'+(fac?'Facture':p?vtIco('sceau')+'Preuve':'Justificatif')+'</span>'
        +'<div class="vt-acts" onclick="event.stopPropagation()">'
          +'<button type="button" onclick="vtOuvrir(\''+id+'\')" aria-label="Ouvrir" data-tip="Ouvrir">'+vtIco('oeil')+'</button>'
          +(fac?'':'<button type="button" onclick="docToPayout(\''+id+'\')" aria-label="Créer la ligne dans le registre" data-tip="Créer la ligne dans le registre des payouts">'+vtIco('registre')+'</button>')
          +'<button type="button" class="ko" onclick="delDoc(\''+id+'\')" aria-label="Supprimer" data-tip="Supprimer">'+vtIco('poub')+'</button>'
        +'</div></div>'
      +'<div class="vt-db">'
        +'<div class="vt-df"><span class="vt-dlg">'+(d.propfirm&&typeof fLogo==='function'?fLogo(d.propfirm,'vt-lg'):'')+'</span>'
          +'<input class="vt-in" list="propfirm-list" value="'+a2E(d.propfirm)+'" placeholder="Prop firm" aria-label="Prop firm" onchange="editDoc(\''+id+'\',\'propfirm\',this.value,this)"/></div>'
        +'<div class="vt-dm"><label class="vt-amt"><span>$</span><input class="vt-in num" type="number" step="0.01" value="'+(Number(d.amount)||'')+'" placeholder="0" aria-label="Montant" onchange="editDoc(\''+id+'\',\'amount\',this.value,this)"/></label>'
          +'<input class="vt-in vt-date" type="date" value="'+a2E(d.date)+'" aria-label="Date" onchange="editDoc(\''+id+'\',\'date\',this.value,this)"/></div>'
        +'<div class="vt-dn"><span>'+a2E(d.name)+'</span><em>'+vtTaille(d.size)+'</em></div>'
        +(p?'<div class="vt-lien">'+vtIco('sceau')+'<span>Payout du '+a2Jour(p.date)+(p.c?' · '+a2E(p.c):'')+'</span></div>':'')
      +'</div></article>';
  }).join('')};
  var corps=ordre.map(function(k,i){
    var l=groupes[k], s=l.filter(function(d){return d.doc!=='facture'}).reduce(function(a,d){return a+(Number(d.amount)||0)},0);
    var t=/^\d{4}-\d{2}$/.test(k)?A2_MOIS_L[+k.slice(5,7)-1]+' '+k.slice(0,4):'Sans date';
    return '<div class="vt-mo"><h3>'+t.charAt(0).toUpperCase()+t.slice(1)+'</h3><span>'+a2Plur(l.length,'document')+(s?' · '+a2M(s):'')+'</span></div>'
      +'<div class="vt-dg">'+(i===0?ajout:'')+cartes(l)+'</div>';
  }).join('');
  if(!docs.length)corps='<div class="vt-dg">'+ajout+'<div class="vt-dvide"><b>Aucun document pour l’instant</b><span>Range ici tes certificats de payout et tes preuves de virement : chacun se relie tout seul au payout de la même firme et du même montant.</span></div></div>';
  return '<section class="vt-s vt-docs"><header class="vt-h"><div><h2>Les justificatifs</h2><p>'
    +(docs.length?a2Plur(docs.length,'document')+' · '+a2M(total)+' justifiés · '+vtTaille(bytes)+' sur cet appareil':'Les preuves de tes payouts, gardées sur cet appareil.')+'</p></div>'
    +'<div class="vt-h-act"><button type="button" class="vt-b" onclick="document.getElementById(\'vault-file\').click()">'+vtIco('depot')+'Ajouter</button></div></header>'
    +corps+'</section>';
}

/* Les aperçus : les images tout de suite, la première page des PDF avec pdf.js. */
function vtScript(url){
  return new Promise(function(ok,ko){var s=document.createElement('script');s.src=url;s.async=true;s.crossOrigin='anonymous';s.onload=ok;s.onerror=function(){ko(new Error('pdf.js'))};document.head.appendChild(s)});
}
function vtPoser(id,url){VT_TH[id]=url;var el=document.getElementById('vt-th-'+id);if(el){var ph=el.querySelector('.vt-th-ph');if(ph)ph.outerHTML='<img src="'+url+'" alt=""/>'}}
function vtVignettes(docs){
  docs.forEach(async function(d){
    if(VT_TH[d.id])return;
    var pdf=d.type==='application/pdf'||/\.pdf$/i.test(d.name||'');
    if(!pdf&&!(d.type||'').startsWith('image/'))return;
    try{
      var blob=await vaultGet(d.id);if(!blob)return;
      if(!pdf){vtPoser(d.id,URL.createObjectURL(blob));return}
      if(!window.pdfjsLib){await vtScript(VT_PDF);window.pdfjsLib.GlobalWorkerOptions.workerSrc=VT_PDF_W}
      var doc=await window.pdfjsLib.getDocument({data:await blob.arrayBuffer()}).promise, page=await doc.getPage(1);
      var v0=page.getViewport({scale:1}), sc=520/v0.width, v=page.getViewport({scale:sc});
      var c=document.createElement('canvas');c.width=v.width;c.height=Math.min(v.height,v.width*.8);
      await page.render({canvasContext:c.getContext('2d'),viewport:v}).promise;
      vtPoser(d.id,c.toDataURL('image/jpeg',.82));
    }catch(e){}
  });
}

/* Ranger la preuve d'un payout de la vitrine : le document arrive relié. */
function vtPreuve(pid){
  var data=ensureAccountingShape(getUserData()), p=(data.accounting.payouts||[]).find(function(x){return x.id===pid});
  if(!p)return;
  var inp=document.createElement('input');inp.type='file';inp.accept='image/*,application/pdf';
  inp.onchange=async function(){
    var f=inp.files&&inp.files[0];if(!f)return;
    if(f.size>10*1024*1024){jdAlerte({titre:'Fichier trop lourd',texte:'« '+f.name+' » dépasse 10 Mo.',type:'err'});return}
    var id=uid();
    try{await vaultPut(id,f)}catch(e){jdAlerte({titre:'Stockage impossible',texte:e.message,type:'err'});return}
    var d=ensureAccountingShape(getUserData());
    d.vault.push({id:id,name:f.name,type:f.type,size:f.size,added:todayISO(),date:p.date||todayISO(),propfirm:p.propfirm||'',account:p.account||'',amount:Number(p.amount)||0,payout:pid});
    await saveUserData(d);
    renderVault();
  };
  inp.click();
}

/* La visionneuse maison. */
async function vtOuvrir(id){
  var data=getUserData()||{}, d=(data.vault||[]).find(function(x){return x.id===id});
  var blob=null;try{blob=await vaultGet(id)}catch(e){}
  if(!blob){jdAlerte({titre:'Fichier introuvable',texte:'Ce fichier n’est pas disponible sur cet appareil : il est gardé dans le navigateur où il a été déposé.',type:'info'});return}
  var url=URL.createObjectURL(blob), pdf=blob.type==='application/pdf'||/\.pdf$/i.test((d&&d.name)||'');
  var ov=document.createElement('div');ov.className='vt-vue';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('data-casse','non');
  ov.innerHTML='<div class="vt-vue-p">'
    +'<header>'+(d&&d.propfirm&&typeof fLogo==='function'?fLogo(d.propfirm,'vt-lg'):'<span class="vt-vue-i">'+vtIco(pdf?'pdf':'image')+'</span>')
      +'<div><b>'+a2E(d?d.name:'Document')+'</b><span>'+(d?[d.propfirm?a2FirmeTxt(d.propfirm):'',Number(d.amount)?a2M(d.amount):'',d.date?vtJourLong(d.date):''].filter(Boolean).map(a2E).join(' · '):'')+'</span></div>'
      +'<a class="vt-b" href="'+url+'" download="'+a2E(d?d.name:'document')+'">'+vtIco('telecharger')+'Télécharger</a>'
      +'<button type="button" class="vt-vue-x" aria-label="Fermer">'+vtIco('fermer')+'</button></header>'
    +'<div class="vt-vue-c">'+(pdf?'<iframe src="'+url+'" title="'+a2E(d?d.name:'PDF')+'"></iframe>':'<img src="'+url+'" alt="'+a2E(d?d.name:'')+'"/>')+'</div></div>';
  var fermer=function(){document.removeEventListener('keydown',touche,true);ov.classList.remove('on');setTimeout(function(){ov.remove();URL.revokeObjectURL(url)},220)};
  var touche=function(e){if(e.key==='Escape'){e.stopPropagation();fermer()}};
  ov.addEventListener('click',function(e){if(e.target===ov||e.target.closest('.vt-vue-x'))fermer()});
  document.addEventListener('keydown',touche,true);
  document.body.appendChild(ov);
  requestAnimationFrame(function(){ov.classList.add('on');var x=ov.querySelector('.vt-vue-x');if(x)x.focus()});
}

/* Bulles et dépôt de fichiers sur toute la page. */
function vtBrancher(h){
  if(h._vtb)return;h._vtb=1;
  var tip=document.createElement('div');tip.className='a2-tt';tip.setAttribute('role','tooltip');tip.setAttribute('data-casse','non');document.body.appendChild(tip);
  var cur=null;
  function place(e){
    var r=tip.getBoundingClientRect(), x=e.clientX+14, y=e.clientY-r.height-12;
    if(x+r.width>innerWidth-8)x=e.clientX-r.width-14;
    if(y<8)y=e.clientY+18;
    tip.style.transform='translate('+Math.max(8,x)+'px,'+y+'px)';
  }
  h.addEventListener('mousemove',function(e){
    var el=e.target.closest&&e.target.closest('[data-vt]');
    if(!el||!h.contains(el)||e.target.closest('button')){if(cur){cur=null;tip.classList.remove('on')}return}
    if(el!==cur){cur=el;tip.innerHTML=VT_TIPS[+el.getAttribute('data-vt')]||'';tip.classList.add('on')}
    place(e);
  });
  h.addEventListener('mouseleave',function(){cur=null;tip.classList.remove('on')});
  var minuteur=0;
  h.addEventListener('pointerdown',function(e){
    if(e.pointerType==='mouse')return;
    var el=e.target.closest&&e.target.closest('[data-vt]');
    if(!el||!h.contains(el)||e.target.closest('button,input')){cur=null;tip.classList.remove('on');return}
    cur=el;tip.innerHTML=VT_TIPS[+el.getAttribute('data-vt')]||'';tip.classList.add('on');
    var r=el.getBoundingClientRect();place({clientX:Math.min(innerWidth-20,r.left+r.width/2),clientY:r.top});
    clearTimeout(minuteur);minuteur=setTimeout(function(){if(cur===el){cur=null;tip.classList.remove('on')}},3200);
  });
  document.addEventListener('scroll',function(){if(cur){cur=null;tip.classList.remove('on')}},true);
  // Un fichier lâché n'importe où sur la vue entre dans le coffre.
  var vue=document.getElementById('view-payout')||h, n=0;
  var fichiers=function(e){var t=e.dataTransfer&&e.dataTransfer.types;return !!t&&Array.prototype.indexOf.call(t,'Files')>=0};
  vue.addEventListener('dragenter',function(e){if(!fichiers(e))return;n++;h.classList.add('vt-sur')});
  vue.addEventListener('dragover',function(e){if(!fichiers(e))return;e.preventDefault();e.dataTransfer.dropEffect='copy'});
  vue.addEventListener('dragleave',function(e){if(!fichiers(e))return;n=Math.max(0,n-1);if(!n)h.classList.remove('vt-sur')});
  vue.addEventListener('drop',function(e){
    if(!fichiers(e))return;
    e.preventDefault();n=0;h.classList.remove('vt-sur');
    if(e.target.closest&&e.target.closest('#drop'))return;   // l'ancienne zone a son propre dépôt
    var l=Array.prototype.slice.call(e.dataTransfer.files||[]).filter(function(f){return /^image\//.test(f.type)||f.type==='application/pdf'||/\.pdf$/i.test(f.name)});
    if(l.length)handleVaultFiles(l);
    else jdAlerte({titre:'Rien à ranger',texte:'Le coffre garde les images et les PDF (certificats, preuves de virement).',type:'info'});
  });
}
