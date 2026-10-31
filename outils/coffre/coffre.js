/* ─── Le coffre-fort (vue « payout », nouveau design) ───
   Un seul hôte, #vt-host, dessiné par vtRendre (appelé par renderVault) :
     1. Le trésor : le cadran du coffre (les 12 derniers mois en aiguilles d'or,
        l'objectif en anneau), les 12 derniers mois en grand, mois par mois, et
        la bande des instruments ; puis la vitrine (un certificat par payout,
        avec son sceau de preuve).
     2. Les compartiments : une ligne par prop firm (total, part du trésor,
        justifiés) qui s'ouvre sur ses payouts et leurs preuves.
     3. Les justificatifs : les documents du coffre, en liste rangée par mois
        (aperçu, firme, montant, date, état), et la fiche de chacun (vtFiche).
   Au style d'Apple (choix de l'utilisateur, 13 octobre 2026) : le vert ne dit qu'un gain, les barres et les pistes sont
   pleines, les tuiles d'icône grises portent un symbole façon SF Symbols, plus de liseré, de roue qui tourne, de numéro
   en filigrane ni de frise (outils/apple/apple-ui.js : apProg, apBarres, apAnneau). La porte du coffre et la vitrine des
   certificats ne bougent pas (choix de l'utilisateur).
   Les fonctions d'autrefois restent : handleVaultFiles, editDoc, delDoc,
   docToPayout, vaultGet/vaultPut. Les chiffres viennent de a2Donnees
   (accueil.js) : les mêmes que le trésor du tableau de bord. */

var VT_TIPS=[];
var VT_IC2={moy:'<path d="M4 18h16M4 12h16M4 6h16" opacity=".35"/><path d="M4 12h16"/>',etoile:'<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',
  dernier:'<path d="M12 4v10M7.5 9.5L12 14l4.5-4.5"/><path d="M5 19h14"/>',horloge:'<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>',
  roi:'<path d="M4 17l5-5 4 4 7-8"/><path d="M15 8h5v5"/>'};
function vtTip(html){VT_TIPS.push(html);return ' data-vt="'+(VT_TIPS.length-1)+'"'}
var VT_TH={};          // vignettes déjà faites (id → url)
var VT_PDF='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
var VT_PDF_W='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
function vtCle(f){if(typeof jdFirmeCle==='function')return jdFirmeCle(f);return String(typeof a2FirmeTxt==='function'?a2FirmeTxt(f):f||'').toUpperCase().replace(/[^A-Z0-9]/g,'')}
/* Un symbole façon SF Symbols (outils/apple/symboles.js), sinon le tracé d'autrefois (vtIco). */
function vtSym(sf,n){return typeof jdSF==='function'&&typeof JD_SF==='object'&&JD_SF&&JD_SF[sf]?jdSF(sf):vtIco(n||sf)}
/* « 3 août » : le jour et le mois, sans l'année. */
function vtJM(iso){var d=new Date(String(iso).slice(0,10)+'T12:00:00');return isNaN(d)?'':d.getDate()+' '+A2_MOIS[d.getMonth()]}
/* Le rythme des payouts (choix de l'utilisateur : la frise de points reliés « pas Apple ») : le chiffre dit l'écart moyen,
   dessous les écarts entre les derniers payouts (10 au plus), du plus ancien au plus récent, en barres pleines grises —
   un écart n'est ni un gain ni une perte. Partagé avec le trésor de l'accueil. */
function vtRythmeHTML(pays,auj){
  var L=(pays||[]).filter(function(p){return p&&/^\d{4}-\d{2}-\d{2}/.test(p.date||'')}).slice(-11);
  if(L.length<2||typeof apBarres!=='function')return '';
  var j=function(d){return new Date(String(d).slice(0,10)+'T12:00:00').getTime()}, E=[];
  for(var i=1;i<L.length;i++){
    var n=Math.max(0,Math.round((j(L[i].date)-j(L[i-1].date))/864e5));
    E.push({v:Math.max(n,.35),t:'neu',tip:(n?n+' j':'Le même jour')+' · du '+vtJM(L[i-1].date)+' au '+vtJM(L[i].date)});
  }
  return '<span class="vt-ry">'+apBarres(E,{w:132,h:24,gap:3,max:9,r:2,gauche:true,lib:'Écarts entre les '+L.length+' derniers payouts'})+'</span>';
}
/* Une piste d'Apple (apProg) au pied d'une tuile : la part faite, pleine, sur une capsule opaque. */
function vtPisteHTML(p,t){return typeof apProg==='function'?'<span class="vt-pg" aria-hidden="true">'+apProg(p,{t:t||'neu',h:6})+'</span>':''}
/* Pour 1 $ investi : la piste (vert : rentabilisé, rouge : pas encore) et le repère gris du seuil de rentabilité (1 $). */
function vtRoiHTML(roi){
  if(!(roi>0)||typeof apProg!=='function')return '';
  var mx=Math.max(2,roi*1.15);
  return '<span class="vt-pg" aria-hidden="true">'+apProg(Math.min(roi,mx)/mx,{t:roi>=1?'pos':'neg',h:6})+'<u style="left:'+(1/mx*100).toFixed(1)+'%"></u></span>';
}
function vtIco(n){
  if(VT_IC2[n])return '<svg viewBox="0 0 24 24" aria-hidden="true">'+VT_IC2[n]+'</svg>';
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
  vtLier(h);
  vtVignettes(docs||[]);
  // L'arrivée s'anime quand on vient sur la page (pas à chaque modification d'un document).
  var maintenant=Date.now();
  if(maintenant-(window.VT_DER||0)>4000){
    h.classList.remove('vt-entree');void h.offsetWidth;h.classList.add('vt-entree');
    clearTimeout(h._ent);h._ent=setTimeout(function(){h.classList.remove('vt-entree')},2600);
    vtCompter(h);
  }
  window.VT_DER=maintenant;
}

/* ─── 1. Le trésor ─── */
function vtTresorHTML(D){
  var pays=D.pays, auj=D.auj, tot=D.tot;
  var tete='<header class="vt-h"><div><h2>Le trésor</h2><p>Chaque dollar sorti des prop firms, mois par mois.</p></div>'
    +'<div class="vt-h-act"><button type="button" class="vt-b or" onclick="cpaOuvrir(\'rapide\',\'g\',\'pay\')">'+vtSym('plus')+'Payout</button></div></header>';
  if(!pays.length)return '<section class="vt-s vt-tresor">'+tete
    +'<div class="vt-vide"><span class="vt-vi">'+vtSym('lock_shield','cle')+'</span><b>Le coffre attend son premier payout</b>'
    +'<span>Signale-le depuis la carte d’un compte financé (« $ Payout sorti ») ou ajoute-le ici : il prendra place dans le cadran, la vitrine et le compartiment de sa prop firm.</span></div></section>';

  var fin=auj.slice(0,7), mois=[];
  for(var i=11;i>=0;i--)mois.push(vtMoinsMois(fin,i));
  var parMois={};mois.forEach(function(k){parMois[k]={s:0,n:0}});
  pays.forEach(function(p){var o=parMois[p.date.slice(0,7)];if(o){o.s+=p.v;o.n++}});
  var an=mois.reduce(function(s,k){return s+parMois[k].s},0);
  var maxM=Math.max.apply(null,mois.map(function(k){return parMois[k].s}).concat([1]));
  var topK=mois.reduce(function(b,k){return !b||parMois[k].s>parMois[b].s?k:b},null);

  var cadran=vtCadranHTML(D,vtTip);

  // ── Les chiffres ──
  var gros=pays.reduce(function(b,p){return !b||p.v>b.v?p:b},null), der=pays[pays.length-1];
  var ilya=Math.round((new Date(auj+'T12:00:00')-new Date(der.date+'T12:00:00'))/864e5);
  var ceMois=parMois[fin].s, avant=parMois[vtMoinsMois(fin,1)].s;
  var ecarts=[];for(var j=1;j<pays.length;j++)ecarts.push((new Date(pays[j].date+'T12:00:00')-new Date(pays[j-1].date+'T12:00:00'))/864e5);
  var rythme=ecarts.length?Math.round(ecarts.reduce(function(s,x){return s+x},0)/ecarts.length):0;
  var roi=D.deps>0?tot/D.deps:0;
  var frais=D.firmes.reduce(function(s,o){return s+o.frais},0);
  var just=pays.filter(function(p){return p.doc}).length;
  // Une tuile : la tuile d'icône grise et son symbole, le libellé, le chiffre, la précision, puis la piste ou les barres.
  var tuile=function(cls,sf,ic,dt,dd,sub,tip,extra){return '<div class="vt-k'+(cls?' '+cls:'')+'" data-carre'+(tip?vtTip(tip):'')+'><dt><span class="vt-k-i">'+vtSym(sf,ic)+'</span>'+dt+'</dt><dd>'+dd+'</dd>'+(sub?'<span>'+sub+'</span>':'')+(extra||'')+'</div>'};
  var chiffres='<dl class="vt-ks">'
    +tuile('','sum','moy','Moyenne','<b class="vt-compte" data-v="'+(tot/pays.length).toFixed(2)+'">'+a2M(tot/pays.length)+'</b>','par payout')
    +tuile('record','star','etoile','Record',a2M(gros.v),a2Firme(gros.f)+' · '+a2Jour(gros.date),'<div class="a2-tt-h">'+a2Logo(gros.f)+'<b>'+a2M(gros.v)+'</b></div><div>'+a2E(gros.c||'Payout')+'</div><em>'+vtJourLong(gros.date)+'</em>')
    +tuile('','calendar_today','dernier','Le dernier',a2M(der.v),(ilya<=0?'aujourd’hui':ilya===1?'hier':'il y a '+ilya+' jours'))
    +tuile('rythme','hourglass','horloge','Rythme',rythme?'tous les '+rythme+' j':'—',rythme?'entre deux payouts':'dès le 2ᵉ payout','',vtRythmeHTML(pays,auj))
    +tuile('roi '+(roi>=1?'ok':'ko'),'money_dollar_circle','roi','Pour 1 $ investi',roi>0?(Math.round(roi*10)/10).toLocaleString('fr-FR')+' $':'—',frais>0?'firmes : '+a2M(frais)+' retenus':'payouts ÷ dépenses',
      frais>0?'Payouts ÷ dépenses. Les prop firms ont gardé '+a2M(frais)+' sur les payouts demandés (profit split et frais).':'',vtRoiHTML(roi))
    +tuile('preuve','checkmark_seal','sceau','Justifiés',just+' / '+pays.length,just===pays.length?'tous ont leur preuve':a2Plur(pays.length-just,'preuve')+' à ranger',
      'Un payout est justifié quand un document du coffre lui est relié, ou qu’un certificat de la même prop firm porte le même montant.',
      vtPisteHTML(pays.length?just/pays.length:0,'neu'))
    +'</dl>';

  // ── Le haut du pupitre : les 12 mois en grand, ce mois-ci, mois par mois ──
  var dlt=ceMois-avant;
  var grand='<div class="vt-tr-g"><span class="vt-tr-lab">Les 12 derniers mois</span>'
    +'<b class="vt-tr-n vt-compte" data-v="'+an.toFixed(2)+'">'+a2M(an)+'</b>'
    +'<span class="vt-tr-s">'+a2Plur(mois.reduce(function(s,k){return s+parMois[k].n},0),'payout')+' · ce mois-ci <b>'+a2M(ceMois)+'</b>'
      +(avant||ceMois?' <i class="'+(dlt>=0?'up':'dn')+'">'+(dlt>=0?'▲ ':'▼ ')+a2M(Math.abs(dlt))+'</i> <small>vs mois dernier</small>':'')+'</span></div>';
  var courbe=vtMoisHTML(pays,auj);

  // Le mot géant reste, une fois par page, dans ce pupitre du haut ; plus de sol, de halo ni de faisceau.
  return '<section class="vt-s vt-tresor vt-salle" data-carre>'
    +'<span class="vt-s-mot" aria-hidden="true">Coffre</span>'+tete
    +'<div class="vt-tr-c">'+cadran+'<div class="vt-tr-d">'+grand+courbe+'</div></div>'+chiffres+'</section>';
}
/* Le cadran du coffre, partagé avec le tableau de bord (tipFn = vtTip ou a2Tip). */
function vtCadranHTML(D,tipFn){
  var pays=D.pays, auj=D.auj, tot=pays.reduce(function(s,p){return s+p.v},0), fin=auj.slice(0,7), mois=[];
  for(var i=11;i>=0;i--)mois.push(vtMoinsMois(fin,i));
  var parMois={};mois.forEach(function(k){parMois[k]={s:0,n:0}});
  pays.forEach(function(p){var o=parMois[p.date.slice(0,7)];if(o){o.s+=p.v;o.n++}});
  var maxM=Math.max.apply(null,mois.map(function(k){return parMois[k].s}).concat([1]));
  var topK=mois.reduce(function(b,k){return !b||parMois[k].s>parMois[b].s?k:b},null);
  // ── Le cadran : une porte de coffre vivante ──
  // Douze segments d'or (un par mois, plus clairs quand le mois a rapporté), une bague de
  // crans qui tourne lentement, un reflet qui fait le tour, l'objectif en anneau, le total au cœur.
  // La porte du coffre : les mois en lingots d'or autour (la hauteur suit le montant), un liseré moleté, la porte
  // métallique et ses huit verrous, le disque à combinaison qui tourne avant de s'arrêter, l'objectif en anneau.
  var C=180, deg=Math.PI/180, RB0=121, HB=33, RP=112, RB=84;
  var U='vtc'+(window.VT_UID=(window.VT_UID||0)+1), ref=function(n){return 'url(#'+U+n+')'};
  var pt=function(r,a){return [(C+r*Math.sin(a*deg)).toFixed(2),(C-r*Math.cos(a*deg)).toFixed(2)]};
  var arc=function(r,a0,a1){var p0=pt(r,a0),p1=pt(r,a1);return 'M'+p0[0]+' '+p0[1]+' A'+r+' '+r+' 0 '+(a1-a0>180?1:0)+' 1 '+p1[0]+' '+p1[1]};
  var segs=mois.map(function(k,i){
    var a0=i*30+3, a1=i*30+27, o=parMois[k], y=+k.slice(0,4), mm=+k.slice(5,7)-1, ratio=o.s/maxM;
    // Un éventail de cinq aiguilles d'or par mois : plus longues au centre, leur longueur suit le montant.
    var L=o.s>0?7+ratio*(HB-5):0, fan='', base='';
    [-9,-4.5,0,4.5,9].forEach(function(d,q){
      var a=i*30+15+d, f=[.66,.86,1,.86,.66][q], b0=pt(RB0,a), b1=pt(RB0+2.5,a);
      base+='<line x1="'+b0[0]+'" y1="'+b0[1]+'" x2="'+b1[0]+'" y2="'+b1[1]+'"/>';
      if(L>0){var e=pt(RB0+L*f,a);fan+='<path d="M'+b0[0]+' '+b0[1]+'L'+e[0]+' '+e[1]+'" class="vt-sg-v" stroke="'+ref('or')+'" pathLength="1" style="--q:'+q+'"/>'}
    });
    var lab=pt(170,i*30+15), tip=pt(RB0+L+5,i*30+15);
    var cls=(o.s>0?' plein':'')+(k===fin?' auj':'')+(k===topK&&o.s>0?' top':'');
    var tip2=tipFn('<div class="a2-tt-h"><b>'+A2_MOIS_L[mm]+' '+y+'</b></div><div>'+(o.n?a2Plur(o.n,'payout')+' · '+a2M(o.s):'Aucun payout')+'</div>'+(k===topK&&o.s>0?'<em>Ton meilleur mois</em>':''));
    return '<g class="vt-sg'+cls+'"'+tip2+' style="--i:'+i+';--o:'+(o.s>0?(.6+.4*ratio).toFixed(2):0)+'">'
      +'<g class="vt-sg-f">'+base+'</g>'+fan
      +(L>0?'<circle cx="'+tip[0]+'" cy="'+tip[1]+'" r="1.7" class="vt-sg-pt"/>':'')
      +'<path d="'+arc(RB0+HB/2,a0-3,a1+3)+'" class="vt-sg-z"/>'
      +(k===fin?'<rect x="'+(+lab[0]-16)+'" y="'+(+lab[1]-8)+'" width="32" height="16" rx="8" class="vt-sg-cap"/>':'')
      +'<text x="'+lab[0]+'" y="'+lab[1]+'" class="vt-sg-l">'+A2_MOIS[mm].replace('.','').slice(0,4)+'</text></g>';
  }).join('');
  var mol='';for(var t=0;t<120;t++){var a=t*3,q1=pt(RB0+HB+6,a),q2=pt(RB0+HB+(t%10===0?11:8.5),a);mol+='<line x1="'+q1[0]+'" y1="'+q1[1]+'" x2="'+q2[0]+'" y2="'+q2[1]+'"'+(t%10===0?' class="g"':'')+'/>'}
  var verrous='';for(var v=0;v<8;v++)verrous+='<g transform="rotate('+(v*45+22.5)+' '+C+' '+C+')"><rect x="'+(C-5)+'" y="'+(C-RP-6)+'" width="10" height="16" rx="3" class="vt-cf-vb" style="--v:'+v+'"/></g>';
  var comb='';for(var c=0;c<100;c++){var aa=c*3.6,l1=pt(RB+12,aa),l2=pt(RB+12-(c%10===0?7:c%5===0?5:3),aa);comb+='<line x1="'+l1[0]+'" y1="'+l1[1]+'" x2="'+l2[0]+'" y2="'+l2[1]+'"'+(c%10===0?' class="g"':'')+'/>'}
  var crans=comb;
  var but=Number(D.HM.payout)||0, pct=but>0?Math.min(1,tot/but):0;
  var iAuj=11, marque=pt(RB0+HB+16,iAuj*30+15);
  var cadran='<div class="vt-cf vt-cf2" data-carre>'
    +'<svg viewBox="0 0 360 360" class="vt-cf-svg" aria-label="Payouts des 12 derniers mois">'
      +'<defs>'
        +'<radialGradient id="'+U+'fond" cx="42%" cy="34%" r="70%"><stop offset="0" stop-color="#34302a"/><stop offset=".55" stop-color="#1a1815"/><stop offset="1" stop-color="#0c0b0a"/></radialGradient>'
        +'<radialGradient id="'+U+'coeur" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#1d1b18"/><stop offset="1" stop-color="#0b0a09"/></radialGradient>'
        +'<linearGradient id="'+U+'or" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF3C4"/><stop offset=".45" stop-color="#E7C25A"/><stop offset="1" stop-color="#9C7419"/></linearGradient>'
        +'<linearGradient id="'+U+'bord" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6E3A1"/><stop offset=".5" stop-color="#6b5014"/><stop offset="1" stop-color="#E7C25A"/></linearGradient>'
        +'<linearGradient id="'+U+'reflet" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#FFF6D6" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>'
      +'</defs>'
      +'<circle cx="'+C+'" cy="'+C+'" r="'+(RB0+HB+3)+'" class="vt-cf-bague"/>'
      +'<g class="vt-cf-mol">'+mol+'</g>'
      +'<g class="vt-sgs">'+segs+'</g>'
      +'<g class="vt-cf-tour"><path d="'+arc(RB0+HB/2,-22,22)+'" class="vt-cf-reflet" stroke="'+ref('reflet')+'"/></g>'
      +'<line x1="'+pt(RB0+HB+1,iAuj*30+15).join('" y1="')+'" x2="'+pt(RB0+HB+6,iAuj*30+15).join('" y2="')+'" class="vt-cf-aig"/>'
      +'<circle cx="'+pt(RB0+HB+1,iAuj*30+15)[0]+'" cy="'+pt(RB0+HB+1,iAuj*30+15)[1]+'" r="2.4" class="vt-cf-aig-p"/>'
      // la porte
      +'<circle cx="'+C+'" cy="'+C+'" r="'+(RP+5)+'" class="vt-cf-ombre"/>'
      +'<g class="vt-cf-verrous">'+verrous+'</g>'
      +'<circle cx="'+C+'" cy="'+C+'" r="'+RP+'" fill="'+ref('fond')+'" stroke="'+ref('bord')+'" stroke-width="2.4"/>'
      +'<circle cx="'+C+'" cy="'+C+'" r="'+(RP-7)+'" class="vt-cf-bague in"/>'
      +'<g class="vt-cf-rivets">'+[0,1,2,3,4,5,6,7,8,9,10,11].map(function(r){var q=pt(RP-14,r*30);return '<circle cx="'+q[0]+'" cy="'+q[1]+'" r="1.8"/>'}).join('')+'</g>'
      +'<g class="vt-cf-brosse">'+[96,90,84,78,72,66,60,54,48,42,36,30].map(function(r){return '<circle cx="'+C+'" cy="'+C+'" r="'+(r+8)+'"/>'}).join('')+'</g>'
      +'<g class="vt-cf-crans">'+crans+'</g>'
      +'<path d="M'+(C-4)+' '+(C-RB-21)+'L'+C+' '+(C-RB-14)+'L'+(C+4)+' '+(C-RB-21)+'Z" class="vt-cf-index"/>'
      +(but>0?'<circle cx="'+C+'" cy="'+C+'" r="'+RB+'" class="vt-cf-ob-f"/><circle cx="'+C+'" cy="'+C+'" r="'+RB+'" class="vt-cf-ob-v" pathLength="100" style="--p:'+(pct*100).toFixed(2)+'" transform="rotate(-90 '+C+' '+C+')"/>':'')
      +'<circle cx="'+C+'" cy="'+C+'" r="'+(RB-6)+'" fill="'+ref('coeur')+'" class="vt-cf-coeur"/>'
    +'</svg>'
    +'<div class="vt-cf-c"><em>Le coffre</em><b class="vt-compte" data-v="'+tot.toFixed(2)+'">'+a2M(tot)+'</b><span>'+a2Plur(pays.length,'payout')+' encaissé'+(pays.length>1?'s':'')+'</span>'
      +(but>0?'<button type="button" class="a2-cf-but" onclick="a2Objectif()" data-tip="Changer l’objectif de payout">'+Math.round(pct*100)+' % de '+a2K(but)+'</button>'
        :'<button type="button" class="a2-cf-but vide" onclick="a2Objectif()">'+vtIco('cible')+'Fixer un objectif</button>')
    +'</div></div>';

  return cadran;
}
/* ─── Mois par mois : les 12 derniers mois en barres pleines (un payout est un gain : vert), au style du rail de la
   comptabilité. Le meilleur mois n'est plus encadré (choix de l'utilisateur : « faut changer ») : son montant passe en
   gras et une petite étiquette grise le dit (.vt-mb.max) ; la ligne de zéro est un filet plein, d'un bout à l'autre. ─── */
function vtMoisHTML(pays,auj){
  var fin=auj.slice(0,7), mois=[];for(var i=11;i>=0;i--)mois.push(vtMoinsMois(fin,i));
  var pm={};mois.forEach(function(k){pm[k]={s:0,n:0}});
  pays.forEach(function(p){var o=pm[p.date.slice(0,7)];if(o){o.s+=p.v;o.n++}});
  var mx=Math.max.apply(null,mois.map(function(k){return pm[k].s}).concat([1]));
  var top=mois.reduce(function(b,k){return !b||pm[k].s>pm[b].s?k:b},null);
  var an=mois.reduce(function(s,k){return s+pm[k].s},0), actifs=mois.filter(function(k){return pm[k].s>0}).length;
  var col=mois.map(function(k,i){
    var o=pm[k], mm=+k.slice(5,7)-1, y=k.slice(0,4), h=o.s>0?Math.max(6,o.s/mx*100):0, max=k===top&&o.s>0;
    // l'étiquette du meilleur mois ne sort jamais du rail : collée à gauche au début, à droite à la fin
    var bord=i<=1?' g':i>=10?' d':'';
    return '<button type="button" class="vt-mb'+(k===fin?' auj':'')+(max?' max':'')+(o.s>0?'':' vide')+'" style="--i:'+i+'" onclick="selectMonth(\''+k+'\');switchView(\'compta-mensuel\')"'
      +vtTip('<div class="a2-tt-h"><b>'+A2_MOIS_L[mm]+' '+y+'</b></div><div>'+(o.n?a2Plur(o.n,'payout')+' · '+a2M(o.s):'Aucun payout')+'</div>'+(max?'<em>Ton meilleur mois</em>':'')+'<em>Clique pour ouvrir le mois dans la comptabilité</em>')+'>'
      +'<span class="vt-mb-t">'+(max?'<em class="'+bord.trim()+'">Meilleur</em>':'')+'</span>'
      +'<span class="vt-mb-v">'+(o.s>0?a2K(o.s):'')+'</span>'
      +'<span class="vt-mb-g">'+(h?'<i style="height:'+h.toFixed(1)+'%"></i>':'')+'</span>'
      +'<span class="vt-mb-l">'+A2_MOIS[mm].replace('.','')+'</span>'
      +'<span class="vt-mb-y">'+(mm===0||i===0?y:'')+'</span></button>';
  }).join('');
  return '<div class="vt-mois"><div class="vt-mois-h"><b>Mois par mois</b><span>'+actifs+' mois payé'+(actifs>1?'s':'')+' sur 12</span><em>'+a2M(an)+'</em></div>'
    +'<div class="vt-mois-r">'+col+'</div></div>';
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
        +(doc?'<button type="button" class="vt-sceau" onclick="event.stopPropagation();vtOuvrir(\''+a2E(doc.id)+'\')" aria-label="Voir la preuve" data-tip="Voir la preuve">'+vtSym('checkmark_seal','sceau')+'</button>'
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
        +'<span class="vt-sceau ok" aria-hidden="true">'+vtSym('checkmark_seal','sceau')+'</span>'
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

/* ─── 2. Les compartiments : une carte par prop firm, cousine des certificats de la vitrine ───
   Choix de l'utilisateur (30 octobre 2026 : « en card c'est mieux », la liste « casse le design de la section » ; « que ça se
   marie bien avec le reste de la section » ; puis « vasy avec la 1 » — la famille 1 de la planche « Les cartes du coffre »,
   « les cousines de la vitrine ») : la forme des certificats de la vitrine (le cadre intérieur, l'en-tête logo + nom, le grand
   montant), dans un verre gris neutre — la matière certificat (lueur et liseré verts) reste aux certificats. Une carte par
   firme : le logo, le nom, « 46 % du trésor », le total en vert, « N payouts · dernier le … », puis **une lentille par payout**
   (les 12 derniers — ou 11 et « +N » —, du plus ancien au plus récent ; pleine, au sceau, quand sa preuve est rangée — la lentille de la vitrine),
   « J / N » et le chevron. Un clic ouvre la carte sur toute la largeur (une seule ouverte, aucune au départ) : record,
   moyenne et comptes payés, le lien vers son journal de la comptabilité (ce qu'elle a coûté), puis ses payouts du plus récent
   au plus ancien — la date, le compte, le montant en blanc, la preuve : la lentille (clic = visionneuse) ou « Ajouter la
   preuve » (vtPreuve) ; six d'abord, puis « Voir les N autres ». Avant : la liste (28-30 octobre), et avant elle des cartes
   qui « faisaient tache » (trop de chiffres, ceux de la comptabilité répétés, un mini-graphique sans repères). Dépensé, net et
   ×ROI restent à la comptabilité. */
var VT_CP={ouvert:null,tout:{}}, VT_CP_N=6, VT_CP_L=12;
function vtCpJour(iso,auj){return String(iso).slice(0,4)===String(auj).slice(0,4)?vtJM(iso):a2Jour(iso)}
function vtFirmesHTML(D){
  if(!D.firmes.length)return '';
  var ouv=VT_CP.ouvert;
  var nJ=D.pays.filter(function(p){return p.doc}).length;
  var cartes=D.firmes.map(function(o,i){
    var ouvert=ouv===o.k, tout=!!VT_CP.tout[o.k], der=o.pays[o.pays.length-1];
    var rec=o.pays.reduce(function(b,p){return !b||p.v>b.v?p:b},null);
    var part=D.tot?Math.round(o.s/D.tot*100):0, nC=Object.keys(o.comptes).length, id='vt-cl-'+o.k;
    // une ligne de lentilles au plus : les 12 derniers payouts, ou les 11 derniers et « +N »
    var nl=o.n>VT_CP_L?VT_CP_L-1:o.n;
    var lent=o.pays.slice(-nl).map(function(p){return '<i class="vt-ln'+(p.doc?' j':'')+'">'+(p.doc?vtSym('checkmark'):'')+'</i>'}).join('')
      +(o.n>nl?'<em>+'+(o.n-nl)+'</em>':'');
    var pays=o.pays.slice().reverse().map(function(p){
      return '<li class="vt-cl-p"><time>'+vtCpJour(p.date,D.auj)+'</time>'
        +'<span class="vt-cl-c">'+(p.c?'<span>'+a2E(p.c)+'</span>':'')+'</span>'
        +'<b>'+a2M(p.v)+'</b>'
        +'<span class="vt-cl-pv">'+(p.doc
          ?'<em>Preuve rangée</em><button type="button" class="vt-sceau" onclick="vtOuvrir(\''+a2E(p.doc.id)+'\')" aria-label="Voir la preuve" data-tip="Voir la preuve">'+vtSym('checkmark_seal','sceau')+'</button>'
          :'<button type="button" class="vt-cl-aj" onclick="vtPreuve(\''+a2E(p.id)+'\')" aria-label="Ajouter la preuve">'+vtIco('trombone')+'<span>Ajouter la preuve</span></button>')
        +'</span></li>';
    }).join('');
    var badge=function(h){return '<span class="ap-badge">'+h+'</span>'};
    return '<div class="vt-cl-f'+(ouvert?' ouvert':'')+(tout?' tout':'')+'" style="--r:'+i+'" data-k="'+a2E(o.k)+'" data-f="'+a2E(o.f)+'">'
      +'<button type="button" class="vt-cl-r" aria-expanded="'+ouvert+'" aria-controls="'+a2E(id)+'" onclick="vtCpOuvrir(this)">'
        +'<span class="vt-cl-h">'+(typeof fLogo==='function'?fLogo(o.f,'vt-cp-lg'):'')
          +'<span class="vt-cl-n"><b>'+a2Firme(o.f)+'</b></span><em>'+part+' % du trésor</em></span>'
        +'<b class="vt-cl-t vt-compte" data-v="'+o.s.toFixed(2)+'">'+a2M(o.s)+'</b>'
        +'<span class="vt-cl-s">'+a2Plur(o.n,'payout')+' · dernier le '+vtCpJour(der.date,D.auj)+'</span>'
        +'<span class="vt-cl-b"><span class="vt-cl-ls" role="img" aria-label="'+o.just+' payout'+(o.just>1?'s':'')+' sur '+o.n+' avec sa preuve">'+lent+'</span>'
          +'<span class="vt-cl-j"><b>'+o.just+'</b> / '+o.n+'</span><span class="vt-cl-ch">'+vtSym('chevron_down')+'</span></span>'
      +'</button>'
      +'<div class="vt-cl-d" id="'+a2E(id)+'">'
        +'<div class="vt-cl-cs">'+badge('Record <b>'+a2M(rec.v)+'</b>')+badge('Moyenne <b>'+a2M(o.s/o.n)+'</b>')
          +(nC?badge('<b>'+nC+'</b> '+(nC>1?'comptes payés':'compte payé')):'')
          +'<button type="button" class="vt-cl-lien" onclick="vtCpCompta(this)">Ce qu’elle t’a coûté : voir dans la Comptabilité ›</button></div>'
        +'<ul class="vt-cl-ps">'+pays+'</ul>'
        +(o.n>VT_CP_N?'<button type="button" class="vt-cl-lien vt-cl-plus" onclick="vtCpTout(this)">'+(tout?'Voir moins':'Voir les '+(o.n-VT_CP_N)+' autres payouts')+'</button>':'')
      +'</div></div>';
  }).join('');
  return '<section class="vt-s vt-cps"><header class="vt-h"><div><h2>Les compartiments</h2><p>Un coffre par prop firm : ce qu’elle t’a versé, et une lentille par payout — pleine quand sa preuve est rangée.</p></div>'
    +'<span class="ap-badge vt-cl-tj">'+nJ+' sur '+D.pays.length+' justifié'+(nJ>1?'s':'')+'</span></header>'
    +'<div class="vt-cl">'+cartes+'</div></section>';
}
/* Ouvrir ou fermer un compartiment (un seul ouvert à la fois), sans redessiner la page ; le choix tient jusqu'au rechargement. */
function vtCpOuvrir(b){
  var f=b.closest('.vt-cl-f'), o=!f.classList.contains('ouvert');
  f.parentNode.querySelectorAll('.vt-cl-f.ouvert').forEach(function(x){
    if(x===f)return;x.classList.remove('ouvert');x.querySelector('.vt-cl-r').setAttribute('aria-expanded','false')});
  f.classList.toggle('ouvert',o);b.setAttribute('aria-expanded',String(o));
  VT_CP.ouvert=o?f.getAttribute('data-k'):null;
  // ouverte, la carte prend toute la largeur (et peut changer de rang) : elle reste sous les yeux
  if(o&&f.scrollIntoView)f.scrollIntoView({block:'nearest',behavior:document.documentElement.classList.contains('v2-calme')?'auto':'smooth'});
}
function vtCpTout(b){
  var f=b.closest('.vt-cl-f'), t=!f.classList.contains('tout');
  f.classList.toggle('tout',t);VT_CP.tout[f.getAttribute('data-k')]=t;
  b.textContent=t?'Voir moins':'Voir les '+(f.querySelectorAll('.vt-cl-p').length-VT_CP_N)+' autres payouts';
}
/* Ce que la firme a coûté : son journal dans la comptabilité (cpFirme). */
function vtCpCompta(b){
  var f=b.closest('.vt-cl-f').getAttribute('data-f');
  switchView('compta-global');
  if(typeof cpFirme!=='function'||typeof CP==='undefined'||typeof cpCle!=='function')return;
  if(CP.vue==='j')CP.g.firme='';
  cpFirme('g',typeof cpFirmeCle==='function'?cpFirmeCle(f):cpCle(f));
}

/* ─── 3. Les justificatifs : une carte par document, cousine des certificats de la vitrine ───
   Choix de l'utilisateur (30 octobre 2026 : « en card », la famille 1 de la planche « Les cartes du coffre » ; avant, le
   dossier en liste du 29 octobre, et avant lui une carte par mois avec des champs du navigateur) : le filtre Tous / Preuves /
   Factures / À compléter (VT_DF, gardé dans jd-vt-df) ; une grille de cartes au verre gris neutre, la tuile de dépôt en tête
   (la seule bordure en pointillés) ; chaque carte : l'aperçu (PDF rendus par pdf.js), le logo et la firme, l'état en petite
   mention (« Preuve », « Facture », « Justificatif », en orange « À compléter » ou « Sans payout » ; la phrase entière en
   bulle), le montant en blanc, la date et, pour une preuve, la lentille de la vitrine. Un clic ouvre la fiche (vtFiche) :
   « Voir en grand » y mène à la visionneuse. */
var VT_DF='tous';
try{VT_DF=localStorage.getItem('jd-vt-df')||'tous'}catch(_){}
if(['tous','preuve','fac','reste'].indexOf(VT_DF)<0)VT_DF='tous';
function vtDocsTri(data){return (data.vault||[]).slice().sort(function(a,b){return String(b.date||'').localeCompare(String(a.date||''))})}
/* Changer de filtre ne redessine que les justificatifs (le reste de la page ne rejoue pas son arrivée). */
function vtDfOnglet(k){
  VT_DF=k;try{localStorage.setItem('jd-vt-df',k)}catch(_){}
  var s=document.querySelector('#vt-host .vt-docs'), data=getUserData()||{};
  if(!s){renderVault();return}
  var docs=vtDocsTri(data);
  s.outerHTML=vtDocsHTML(vtDonnees(data),docs);vtVignettes(docs);
  var b=document.querySelector('#vt-host .vt-docs .vt-seg [aria-checked="true"]');if(b)b.focus();
}
/* Un sélecteur segmenté : ← → Début Fin passent d'un choix à l'autre. */
function vtSegCle(e){
  var l=Array.prototype.slice.call(e.currentTarget.querySelectorAll('button')), i=l.indexOf(document.activeElement);
  if(i<0)return;
  var j={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:l.length-1}[e.key];
  if(j===undefined)return;
  e.preventDefault();j=(j+l.length)%l.length;l[j].focus();l[j].click();
}
function vtDocFmt(d){
  if(d.type==='application/pdf'||/\.pdf$/i.test(d.name||''))return 'PDF';
  var t=String(d.type||'').split('/')[1]||String(d.name||'').split('.').pop()||'';
  return t.replace(/^jpeg$/i,'jpg').toUpperCase().slice(0,5);
}
function vtDocEtat(d,p,auj){
  if(d.doc==='facture')return {k:'fac',t:'Facture'};
  if(p)return {k:'preuve',t:'Preuve<u> du payout</u> du '+vtCpJour(p.date,auj)};
  if(d.payout==='aucun')return {k:'libre',t:'Justificatif'};
  var m=[];if(!d.propfirm)m.push('la firme');if(!(Number(d.amount)>0))m.push('le montant');
  // <u> : la précision, cachée au téléphone (« Preuve du 11 sept. », « À compléter · 3 oct. »)
  return {k:'reste',t:m.length?'À compléter<u> : '+m.join(' et ')+'</u>':'Aucun payout à ce montant'};
}
function vtDocsHTML(D,docs){
  var total=docs.filter(function(d){return d.doc!=='facture'}).reduce(function(s,d){return s+(Number(d.amount)||0)},0);
  var bytes=docs.reduce(function(s,d){return s+(d.size||0)},0);
  var etat={};docs.forEach(function(d){etat[d.id]=vtDocEtat(d,D.preuveDe[d.id],D.auj)});
  var f=VT_DF, nb=function(k){return docs.filter(function(d){return k==='tous'||etat[d.id].k===k}).length};
  var seg=docs.length?'<div class="vt-seg" role="radiogroup" aria-label="Filtrer les justificatifs" onkeydown="vtSegCle(event)">'
    +[['tous','Tous'],['preuve','Preuves'],['fac','Factures'],['reste','À compléter']].map(function(t){var on=f===t[0];
      return '<button type="button" role="radio" aria-checked="'+on+'"'+(on?' class="on"':'')+' tabindex="'+(on?0:-1)+'" onclick="vtDfOnglet(\''+t[0]+'\')">'+t[1]+'<i>'+nb(t[0])+'</i></button>'}).join('')
    +'</div>':'';
  // La tuile de dépôt (la seule bordure en pointillés permise), en tête de la grille ; elle ouvre le choix des fichiers.
  var depot='<button type="button" class="vt-depot" onclick="document.getElementById(\'vault-file\').click()">'
    +'<span class="vt-depot-ic">'+vtSym('tray_arrow_down','depot')+'</span><b><span class="o">Déposer</span><span class="t">Ajouter</span></b>'
    +'<span><span class="o">un certificat, un virement ou une facture — ou glisse-le n’importe où sur la page</span><span class="t">photo, capture ou PDF</span></span></button>';
  var cartes=function(l){return l.map(function(d){
    var e=etat[d.id], id=a2E(d.id), fmt=vtDocFmt(d), pdf=fmt==='PDF', plein=e.t.replace(/<\/?u>/g,'');
    var court=e.k==='preuve'?'Preuve':e.k==='fac'?'Facture':e.k==='libre'?'Justificatif':/^À compléter/.test(plein)?'À compléter':'Sans payout';
    var m=Number(d.amount)>0?a2M(Number(d.amount)):'—', j=d.date?vtCpJour(d.date,D.auj):'';
    return '<button type="button" class="vt-doc" data-id="'+id+'" data-etat="'+e.k+'" onclick="vtFiche(\''+id+'\',this)" aria-label="'
        +a2E((d.propfirm?a2FirmeTxt(d.propfirm):'Prop firm à préciser')+', '+m+(j?', '+j:'')+' — '+plein+'. Ouvrir la fiche')+'">'
      +'<span class="vt-dth" id="vt-th-'+id+'">'+(VT_TH[d.id]?'<img src="'+VT_TH[d.id]+'" alt=""/>':'<span class="vt-th-ph">'+(pdf?vtSym('doc_text','pdf'):vtSym('photo','image'))+'</span>')
        +(pdf?'<em class="vt-dpdf">PDF</em>':'')+'</span>'
      +'<span class="vt-dh">'+(d.propfirm&&typeof fLogo==='function'?fLogo(d.propfirm,'vt-lg'):'')
        +'<span class="vt-dfi'+(d.propfirm?'':' vide')+'">'+(d.propfirm?a2Firme(d.propfirm):'Prop firm à préciser')+'</span>'
        +'<em class="vt-det '+e.k+'" data-tip="'+a2E(plein)+'">'+court+'</em></span>'
      +'<b class="vt-dmt">'+m+'</b>'
      +'<span class="vt-df"><time>'+j+'</time>'+(e.k==='preuve'?'<span class="vt-sceau" aria-hidden="true">'+vtSym('checkmark_seal','sceau')+'</span>':'')+'</span>'
      +'</button>';
  }).join('')};
  var vus=docs.filter(function(d){return f==='tous'||etat[d.id].k===f});
  var vide='';
  if(!docs.length)vide='<div class="vt-dvide"><b>Aucun document pour l’instant</b><span>Range ici tes certificats de payout, tes preuves de virement et tes factures : chacun se relie tout seul au payout de la même firme et du même montant.</span></div>';
  else if(!vus.length)vide='<div class="vt-dvide"><b>'+(f==='reste'?'Rien à compléter':f==='fac'?'Aucune facture':'Aucune preuve pour l’instant')+'</b><span>'
    +(f==='reste'?'Chaque document a sa firme, son montant et son payout.':'Les documents rangés ici apparaîtront dans ce filtre.')+'</span></div>';
  return '<section class="vt-s vt-docs"><header class="vt-h"><div><h2>Les justificatifs</h2><p>'
    +(docs.length?a2Plur(docs.length,'document')+' · '+a2M(total)+' justifiés · '+vtTaille(bytes)+' sur cet appareil':'Les preuves de tes payouts, gardées sur cet appareil.')+'</p></div>'
    +seg+'</header><div class="vt-dg">'+depot+cartes(vus)+vide+'</div></section>';
}

/* ─── La fiche d'un document (la proposition D de la planche) : plus aucun champ du navigateur ───
   Le type en sélecteur segmenté ; la prop firm en pastilles (ses logos, les firmes de tes payouts et de tes dépenses ;
   « Autre » ouvre un champ texte) ; le montant dans un champ maison (1 745,50 comme 1,745.50) ; la date dans un petit
   calendrier maison (lundi en tête, un point vert les jours d'un payout de la firme, les flèches du clavier bougent le
   jour) ; « C'est la preuve de… » : les payouts de la firme, le même montant d'abord puis le plus proche en date (ceux
   qu'un autre document justifie déjà sont écartés), « Aucun payout » (d.payout = 'aucun' : le lien automatique ne le reprend
   plus) et, quand il manque, « Ce payout manque au registre : l'ajouter ». Tant qu'on ne touche pas au lien, il reste
   automatique. Supprimer (delDoc), Annuler, Enregistrer (la capsule teintée d'or, la seule action principale). Échap ou
   un clic à côté ferme sans enregistrer. */
var VT_FI=null;
function vtFiNombre(s){
  s=String(s||'').replace(/[\s$  ]/g,'');
  if(/^\d+,\d{1,2}$/.test(s)||/\.\d{3},\d{1,2}$/.test(s))s=s.replace(/\./g,'').replace(',','.');else s=s.replace(/,/g,'');
  var v=parseFloat(s);return isFinite(v)&&v>0?Math.round(v*100)/100:0;
}
function vtFiFirmes(data){
  var a=data.accounting||{}, n={}, nom={};
  var off=function(f){return typeof jdFirmeTexte==='function'?jdFirmeTexte(f):String(f||'').trim()};
  (a.payouts||[]).forEach(function(r){var k=vtCle(r.propfirm);if(k){n[k]=(n[k]||0)+2;nom[k]=nom[k]||off(r.propfirm)}});
  (a.expenses||[]).forEach(function(r){var k=vtCle(r.propfirm);if(k){n[k]=(n[k]||0)+1;nom[k]=nom[k]||off(r.propfirm)}});
  return Object.keys(n).sort(function(x,y){return n[y]-n[x]}).slice(0,10).map(function(k){return nom[k]});
}
async function vtFiche(id,source){
  var data=getUserData()||{}, d=(data.vault||[]).find(function(x){return x.id===id});
  if(!d)return;
  if(VT_FI)vtFiFermer();
  var D=vtDonnees(data), p=D.preuveDe[id], blob=null;
  try{blob=await vaultGet(id)}catch(e){}
  var date=/^\d{4}-\d{2}-\d{2}$/.test(d.date||'')?d.date:todayISO(), fmt=vtDocFmt(d);
  VT_FI={id:id,source:source||document.activeElement,D:D,type:d.doc==='facture'?'fac':'preuve',firme:d.propfirm||'',autre:false,
    montant:Number(d.amount)>0?(Math.round(Number(d.amount)*100)/100).toFixed(2):'',date:date,cal:date.slice(0,7),
    payout:d.payout||(p?p.id:''),auto:!d.payout,touche:false,url:blob?URL.createObjectURL(blob):'',firmes:vtFiFirmes(data)};
  var F=VT_FI;
  if(F.firme&&!F.firmes.some(function(x){return vtCle(x)===vtCle(F.firme)}))F.firmes.unshift(F.firme);
  var ap=fmt!=='PDF'&&F.url?'<img src="'+F.url+'" alt="Aperçu du document"/>':VT_TH[id]?'<img src="'+VT_TH[id]+'" alt="Aperçu du document"/>'
    :'<span class="vt-th-ph">'+vtSym(fmt==='PDF'?'doc_text':'photo',fmt==='PDF'?'pdf':'image')+'<em>'+fmt+'</em></span>';
  // data-lx="non" : pas de définitions au survol dans un formulaire
  var ov=document.createElement('div');ov.className='vt-fi';ov.setAttribute('data-casse','non');ov.setAttribute('data-lx','non');
  ov.innerHTML='<div class="vt-fi-p" role="dialog" aria-modal="true" aria-labelledby="vt-fi-t" tabindex="-1">'
    +'<header><div><h2 id="vt-fi-t">Le document</h2><p>'+a2E(d.name)+' · '+fmt+' · '+vtTaille(d.size)+(d.added?' · déposé le '+vtCpJour(d.added,D.auj):'')+'</p></div>'
      +'<button type="button" class="vt-vue-x" aria-label="Fermer" onclick="vtFiFermer()">'+vtSym('xmark','fermer')+'</button></header>'
    +'<div class="vt-fi-c">'
      +'<div class="vt-fi-g"><div class="vt-fi-ap">'+ap+'</div><div class="vt-fi-ga">'
        +'<button type="button" class="vt-fi-b" onclick="vtOuvrir(\''+a2E(id)+'\')">Voir en grand</button>'
        +(F.url?'<a class="vt-fi-b" href="'+F.url+'" download="'+a2E(d.name)+'">Télécharger</a>':'')+'</div></div>'
      +'<div class="vt-fi-d">'
        +'<div class="vt-seg large" id="vt-fi-ty" role="radiogroup" aria-label="Type du document" onkeydown="vtSegCle(event)"></div>'
        +'<div class="vt-fi-s"><span class="vt-fi-l" id="vt-fi-fl">Prop firm</span><div class="vt-fi-f" id="vt-fi-f" role="radiogroup" aria-labelledby="vt-fi-fl"></div></div>'
        +'<div class="vt-fi-md">'
          +'<div class="vt-fi-s"><label class="vt-fi-l" for="vt-fi-m" id="vt-fi-ml">Montant reçu</label>'
            +'<div class="vt-fi-in"><span>$</span><input id="vt-fi-m" type="text" inputmode="decimal" autocomplete="off" placeholder="0.00" value="'+a2E(F.montant)+'" oninput="vtFiSaisie(this.value)"/></div>'
            +'<span class="vt-fi-h" id="vt-fi-mh"></span></div>'
          +'<div class="vt-fi-s"><span class="vt-fi-l" id="vt-fi-dl">Date</span><div class="vt-fi-cal" id="vt-fi-cal"></div></div>'
        +'</div>'
        +'<div class="vt-fi-s" id="vt-fi-ls"></div>'
      +'</div></div>'
    +'<footer><button type="button" class="vt-fi-sup" onclick="vtFiSupprimer()">Supprimer<span> le document</span></button><span></span>'
      +'<button type="button" class="vt-fi-b" onclick="vtFiFermer()">Annuler</button>'
      +'<button type="button" class="vt-fi-b ok" onclick="vtFiEnregistrer()">Enregistrer</button></footer></div>';
  ov.addEventListener('click',function(e){if(e.target===ov)vtFiFermer()});
  F.touche_=function(e){
    if(document.querySelector('.vt-vue'))return;   // la visionneuse, ouverte par-dessus, se ferme d'abord
    if(e.key==='Escape'){e.stopPropagation();e.preventDefault();vtFiFermer();return}
    if(e.key==='Tab'){
      var l=Array.prototype.slice.call(ov.querySelectorAll('button:not([disabled]),a[href],input,[tabindex="0"]')).filter(function(x){return x.offsetParent!==null});
      if(!l.length)return;
      if(e.shiftKey&&document.activeElement===l[0]){e.preventDefault();l[l.length-1].focus()}
      else if(!e.shiftKey&&document.activeElement===l[l.length-1]){e.preventDefault();l[0].focus()}
    }
  };
  document.addEventListener('keydown',F.touche_,true);
  F.ov=ov;document.body.appendChild(ov);
  vtFiRendre();
  requestAnimationFrame(function(){ov.classList.add('on');ov.querySelector('.vt-fi-p').focus()});
}
function vtFiFermer(){
  var F=VT_FI;if(!F)return;VT_FI=null;
  document.removeEventListener('keydown',F.touche_,true);
  F.ov.classList.remove('on');setTimeout(function(){F.ov.remove();if(F.url)URL.revokeObjectURL(F.url)},200);
  if(F.source&&F.source.isConnected)F.source.focus();
}
function vtFiRendre(){vtFiType();vtFiFirmesHTML();vtFiCal();vtFiLiens()}
function vtFiType(){
  var F=VT_FI, el=document.getElementById('vt-fi-ty');if(!F||!el)return;
  el.innerHTML=[['preuve','Preuve d’un payout'],['fac','Facture']].map(function(t){var on=F.type===t[0];
    return '<button type="button" role="radio" aria-checked="'+on+'"'+(on?' class="on"':'')+' tabindex="'+(on?0:-1)+'" onclick="vtFiSet(\'type\',\''+t[0]+'\')">'+t[1]+'</button>'}).join('');
  var l=document.getElementById('vt-fi-ml'), h=document.getElementById('vt-fi-mh');
  if(l)l.textContent=F.type==='fac'?'Montant payé':'Montant reçu';
  if(h)h.textContent=F.type==='fac'?'Le montant de la facture, en dollars.':'Le montant écrit sur le document, en dollars : il sert à trouver le payout.';
}
function vtFiSet(k,v){
  var F=VT_FI;if(!F)return;F[k]=v;
  if(k==='type'){vtFiType();vtFiLiens();var b=document.querySelector('#vt-fi-ty [aria-checked="true"]');if(b)b.focus()}
}
function vtFiFirmesHTML(){
  var F=VT_FI, el=document.getElementById('vt-fi-f');if(!F||!el)return;
  var k=vtCle(F.firme), connue=F.firmes.some(function(x){return vtCle(x)===k});
  el.innerHTML=F.firmes.map(function(n,i){var on=!F.autre&&!!k&&vtCle(n)===k;
      return '<button type="button" role="radio" aria-checked="'+on+'" class="vt-fi-ch'+(on?' on':'')+'" onclick="vtFiFirme('+i+')">'+(typeof fLogo==='function'?fLogo(n,'vt-lg'):'')+'<span>'+a2Firme(n)+'</span></button>'}).join('')
    +'<button type="button" role="radio" aria-checked="'+F.autre+'" class="vt-fi-ch'+(F.autre?' on':'')+'" onclick="vtFiFirme(-1)"><span>Autre</span></button>'
    +(F.autre?'<div class="vt-fi-in vt-fi-autre"><input type="text" id="vt-fi-a" autocomplete="off" aria-label="Nom de la prop firm" placeholder="Nom de la prop firm" value="'+a2E(connue?'':F.firme)+'" oninput="vtFiAutre(this.value)"/></div>':'');
}
function vtFiFirme(i){
  var F=VT_FI;if(!F)return;
  if(i<0){F.autre=true;F.firme='';vtFiFirmesHTML();var a=document.getElementById('vt-fi-a');if(a)a.focus()}
  else{F.autre=false;F.firme=F.firmes[i];vtFiFirmesHTML()}
  vtFiCal();vtFiLiens();
}
function vtFiAutre(v){var F=VT_FI;if(!F)return;F.firme=String(v||'').trim();vtFiCal();vtFiLiens()}
function vtFiSaisie(v){var F=VT_FI;if(!F)return;F.montant=v;vtFiLiens()}
/* Le calendrier maison : lundi en tête, le jour choisi plein, aujourd'hui en gras, un point vert les jours d'un payout de la firme. */
function vtFiCal(){
  var F=VT_FI, el=document.getElementById('vt-fi-cal');if(!F||!el)return;
  var y=+F.cal.slice(0,4), m=+F.cal.slice(5,7)-1, dec=(new Date(y,m,1,12).getDay()+6)%7, nj=new Date(y,m+1,0,12).getDate();
  var k=vtCle(F.firme), auj=todayISO(), payes={};
  if(k)F.D.pays.forEach(function(p){if(p.k===k&&p.date.slice(0,7)===F.cal)payes[+p.date.slice(8,10)]=1});
  var jours='';for(var i=0;i<dec;i++)jours+='<span></span>';
  for(var j=1;j<=nj;j++){
    var iso=F.cal+'-'+String(j).padStart(2,'0'), on=iso===F.date;
    jours+='<button type="button" class="vt-fi-j'+(on?' on':'')+(iso===auj?' auj':'')+'" data-j="'+iso+'" tabindex="'+(on?0:-1)+'" aria-pressed="'+on+'" aria-label="'+j+' '+A2_MOIS_L[m]+' '+y+(payes[j]?', un payout':'')+'" onclick="vtFiJour(\''+iso+'\')">'+j+(payes[j]?'<i></i>':'')+'</button>';
  }
  if(F.date.slice(0,7)!==F.cal)jours=jours.replace('tabindex="-1"','tabindex="0"');
  var t=A2_MOIS_L[m]+' '+y;
  el.innerHTML='<div class="vt-fi-ct"><button type="button" aria-label="Mois précédent" onclick="vtFiMois(-1)">'+vtSym('chevron_left')+'</button>'
    +'<b aria-live="polite">'+t.charAt(0).toUpperCase()+t.slice(1)+'</b><button type="button" aria-label="Mois suivant" onclick="vtFiMois(1)">'+vtSym('chevron_right')+'</button></div>'
    +'<div class="vt-fi-cs" aria-hidden="true"><span>L</span><span>M</span><span>M</span><span>J</span><span>V</span><span>S</span><span>D</span></div>'
    +'<div class="vt-fi-cg" role="group" aria-labelledby="vt-fi-dl" onkeydown="vtFiCalCle(event)">'+jours+'</div>';
}
function vtFiMois(n){var F=VT_FI;if(!F)return;F.cal=vtMoinsMois(F.cal,-n);vtFiCal()}
function vtFiJour(iso){var F=VT_FI;if(!F)return;F.date=iso;F.cal=iso.slice(0,7);vtFiCal();vtFiLiens();var b=document.querySelector('#vt-fi-cal .vt-fi-j.on');if(b)b.focus()}
function vtFiCalCle(e){
  var F=VT_FI, n={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key];
  if(!F||n===undefined)return;
  e.preventDefault();
  var b=document.activeElement&&document.activeElement.getAttribute('data-j')||F.date, d=new Date(b+'T12:00:00');
  d.setDate(d.getDate()+n);
  vtFiJour(d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'));
}
/* « C'est la preuve de… » : les payouts de la firme, le même montant d'abord, puis le plus proche en date. */
function vtFiCandidats(){
  var F=VT_FI, k=vtCle(F.firme), v=vtFiNombre(F.montant), t=new Date(F.date+'T12:00:00').getTime();
  var meme=function(p){return v>0&&(Math.abs(p.v-v)<=Math.max(1,p.v*.02)||(p.brut>0&&Math.abs(p.brut-v)<=Math.max(1,p.brut*.02)))};
  var l=k?F.D.pays.filter(function(p){return p.k===k&&(!p.doc||p.doc.id===F.id)}).map(function(p){
    return {p:p,meme:meme(p),e:Math.abs(new Date(p.date+'T12:00:00').getTime()-t)}}).sort(function(a,b){return (b.meme-a.meme)||(a.e-b.e)}).slice(0,4):[];
  var sel=F.D.pays.find(function(p){return p.id===F.payout});
  if(sel&&!l.some(function(c){return c.p===sel}))l.unshift({p:sel,meme:meme(sel),e:0});
  return l;
}
function vtFiLiens(){
  var F=VT_FI, el=document.getElementById('vt-fi-ls');if(!F||!el)return;
  if(F.type==='fac'){el.innerHTML='<span class="vt-fi-l">Dans la comptabilité</span><p class="vt-fi-h">Une facture parle d’une dépense : elle ne justifie aucun payout.</p>';return}
  var c=vtFiCandidats();
  // tant qu'on n'a pas choisi, le lien reste automatique : le même montant, le plus proche en date
  if(!F.touche&&F.auto){var a=c.filter(function(x){return x.meme})[0];F.payout=a?a.p.id:''}
  var opt=function(val,txt,tag,on){return '<button type="button" role="radio" aria-checked="'+on+'" class="vt-fi-o'+(on?' on':'')+'" onclick="vtFiLien(\''+a2E(val)+'\')">'
    +'<span>'+txt+'</span>'+(tag?'<em>'+tag+'</em>':'')+'<i aria-hidden="true">'+vtSym('checkmark')+'</i></button>'};
  var rien=!F.payout||F.payout==='aucun';
  var html=c.map(function(x){var p=x.p;return opt(p.id,'Payout du '+vtCpJour(p.date,F.D.auj)+(p.c?' · '+a2E(p.c):'')+' · '+a2M(p.v),x.meme?'même montant':'',F.payout===p.id)}).join('')
    +opt('aucun',c.length?'Aucun de ces payouts':'Aucun payout pour l’instant','',rien);
  var v=vtFiNombre(F.montant), manque=!!vtCle(F.firme)&&v>0&&!c.some(function(x){return x.meme});
  el.innerHTML='<span class="vt-fi-l" id="vt-fi-ll">C’est la preuve de…</span>'
    +(vtCle(F.firme)?'':'<p class="vt-fi-h">Choisis la prop firm pour voir ses payouts.</p>')
    +'<div class="vt-fi-os" role="radiogroup" aria-labelledby="vt-fi-ll">'+html+'</div>'
    +(manque?'<button type="button" class="vt-fi-lien" onclick="vtFiAjouterPayout()">Ce payout de '+a2M(v)+' manque au registre : l’ajouter</button>':'');
}
function vtFiLien(v){var F=VT_FI;if(!F)return;F.touche=true;F.payout=v;vtFiLiens();var b=document.querySelector('#vt-fi-ls .vt-fi-o.on');if(b)b.focus()}
function vtFiAppliquer(d){
  var F=VT_FI;
  d.propfirm=String(F.firme||'').trim();d.amount=vtFiNombre(F.montant);d.date=F.date;
  if(F.type==='fac'){d.doc='facture';delete d.payout}
  else{delete d.doc;if(F.touche||!F.auto){if(F.payout)d.payout=F.payout;else delete d.payout}else delete d.payout}
}
async function vtFiEnregistrer(){
  var F=VT_FI;if(!F)return;
  var data=ensureAccountingShape(getUserData()), d=data.vault.find(function(x){return x.id===F.id});
  if(d)vtFiAppliquer(d);
  vtFiFermer();
  if(!d)return;
  await saveUserData(data);renderVault();
}
/* Le payout manque au registre : il y entre (comme « → Registre » d'autrefois, docToPayout) et le document s'y relie. */
async function vtFiAjouterPayout(){
  var F=VT_FI;if(!F)return;
  var data=ensureAccountingShape(getUserData()), d=data.vault.find(function(x){return x.id===F.id});
  if(!d){vtFiFermer();return}
  var pid=uid();
  data.accounting.payouts.push({id:pid,date:F.date,propfirm:String(F.firme||'').trim(),account:d.account||'',amount:vtFiNombre(F.montant),comment:'Justificatif : '+d.name});
  F.touche=true;F.payout=pid;vtFiAppliquer(d);
  vtFiFermer();
  await saveUserData(data);renderVault();   // la ligne le dit : « Preuve du payout du … »
}
function vtFiSupprimer(){var F=VT_FI;if(!F)return;var id=F.id;vtFiFermer();delDoc(id)}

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
    +'<header>'+(d&&d.propfirm&&typeof fLogo==='function'?fLogo(d.propfirm,'vt-lg'):'<span class="vt-vue-i">'+(pdf?vtSym('doc_text','pdf'):vtSym('photo','image'))+'</span>')
      +'<div><b>'+a2E(d?d.name:'Document')+'</b><span>'+(d?[d.propfirm?a2FirmeTxt(d.propfirm):'',Number(d.amount)?a2M(d.amount):'',d.date?vtJourLong(d.date):''].filter(Boolean).map(a2E).join(' · '):'')+'</span></div>'
      +'<a class="vt-b" href="'+url+'" download="'+a2E(d?d.name:'document')+'">'+vtSym('arrow_down_to_line','telecharger')+'Télécharger</a>'
      +'<button type="button" class="vt-vue-x" aria-label="Fermer">'+vtSym('xmark','fermer')+'</button></header>'
    +'<div class="vt-vue-c">'+(pdf?'<iframe src="'+url+'" title="'+a2E(d?d.name:'PDF')+'"></iframe>':'<img src="'+url+'" alt="'+a2E(d?d.name:'')+'"/>')+'</div></div>';
  var fermer=function(){document.removeEventListener('keydown',touche,true);ov.classList.remove('on');setTimeout(function(){ov.remove();URL.revokeObjectURL(url)},220)};
  var touche=function(e){if(e.key==='Escape'){e.stopPropagation();fermer()}};
  ov.addEventListener('click',function(e){if(e.target===ov||e.target.closest('.vt-vue-x'))fermer()});
  document.addEventListener('keydown',touche,true);
  document.body.appendChild(ov);
  requestAnimationFrame(function(){ov.classList.add('on');var x=ov.querySelector('.vt-vue-x');if(x)x.focus()});
}

/* Les certificats de la vitrine suivent la souris (leur reflet) ; plus de halo dans le pupitre ni de compartiment qui
   s'incline (le style d'Apple : aucun décor qui suit la souris). Appelé aussi par l'accueil (acc2Rendre). */
function vtLier(h){
  if(document.documentElement.classList.contains('v2-calme')||!(window.matchMedia&&matchMedia('(pointer:fine)').matches))return;
  h.querySelectorAll('.vt-vits .vt-ce').forEach(function(c){
    var f=[10,14];
    c.onpointermove=function(e){var q=c.getBoundingClientRect(), px=(e.clientX-q.left)/q.width, py=(e.clientY-q.top)/q.height;
      c.style.setProperty('--px',(px*100).toFixed(1)+'%');c.style.setProperty('--py',(py*100).toFixed(1)+'%');
      c.style.setProperty('--rx',((.5-py)*f[0]).toFixed(2)+'deg');c.style.setProperty('--ry',((px-.5)*f[1]).toFixed(2)+'deg')};
    c.onpointerleave=function(){c.style.removeProperty('--rx');c.style.removeProperty('--ry')};
  });
}
/* Les montants du cœur du coffre montent de 0 à leur valeur. */
function vtCompter(h){
  var calme=document.documentElement.classList.contains('v2-calme')||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
  h.querySelectorAll('.vt-compte').forEach(function(el){
    var v=Number(el.getAttribute('data-v'))||0;if(calme||!v)return;
    var t0=performance.now(), d=1400;
    var pas=function(t){var k=Math.min(1,(t-t0)/d), e=1-Math.pow(1-k,4);el.textContent=a2M(k<1?Math.round(v*e):v);if(k<1&&el.isConnected)requestAnimationFrame(pas)};
    el.textContent=a2M(0);requestAnimationFrame(pas);
  });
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
