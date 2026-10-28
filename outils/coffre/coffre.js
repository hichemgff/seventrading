/* ─── Le coffre-fort (vue « payout », nouveau design) ───
   Un seul hôte, #vt-host, dessiné par vtRendre (appelé par renderVault) :
     1. Le trésor : le cadran du coffre (les 12 derniers mois en aiguilles d'or,
        l'objectif en anneau), les 12 derniers mois en grand, mois par mois, et
        la bande des instruments ; puis la vitrine (un certificat par payout,
        avec son sceau de preuve).
     2. Les compartiments : une ligne par prop firm (total, part du trésor,
        justifiés) qui s'ouvre sur ses payouts et leurs preuves.
     3. Les justificatifs : les documents du coffre, rangés par mois, en
        cartes (aperçu, firme, montant, date, payout relié).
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
function vtCle(f){return String(typeof a2FirmeTxt==='function'?a2FirmeTxt(f):f||'').toUpperCase().replace(/[^A-Z0-9]/g,'')}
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

/* ─── 2. Les compartiments : une liste, une ligne par prop firm, qui s'ouvre sur ses payouts ───
   Choix de l'utilisateur (28 octobre 2026, la proposition A de la planche « Les compartiments du coffre » : « va sur la
   liste c'est mieux » ; les cartes d'avant « faisaient tache » : trop de chiffres, ceux de la comptabilité répétés, un
   mini-graphique sans repères, du vert partout) : une seule plaque au gris d'Apple ; une ligne par firme — le logo, le nom,
   « N payouts · dernier le … », la part du trésor (le chiffre et sa piste grise), les justifiés (le sceau, blanc quand
   tout l'est), le total en vert, le chevron. Un clic ouvre son compartiment (un seul ouvert à la fois, le premier au
   départ) : record, moyenne et comptes payés en pastilles grises, le lien vers son journal de la comptabilité (ce qu'elle
   a coûté), puis ses payouts du plus récent au plus ancien — la date, le compte, le montant en blanc, et la preuve : la
   lentille de la vitrine (clic = visionneuse) ou « Ajouter la preuve » (vtPreuve) ; six d'abord, puis « Voir les N
   autres ». Dépensé, net et ×ROI restent à la comptabilité. */
var VT_CP={ouvert:undefined,tout:{}}, VT_CP_N=6;
function vtCpJour(iso,auj){return String(iso).slice(0,4)===String(auj).slice(0,4)?vtJM(iso):a2Jour(iso)}
function vtFirmesHTML(D){
  if(!D.firmes.length)return '';
  var ouv=VT_CP.ouvert===undefined?D.firmes[0].k:VT_CP.ouvert;
  var nJ=D.pays.filter(function(p){return p.doc}).length;
  var lignes=D.firmes.map(function(o,i){
    var ouvert=ouv===o.k, tout=!!VT_CP.tout[o.k], der=o.pays[o.pays.length-1];
    var rec=o.pays.reduce(function(b,p){return !b||p.v>b.v?p:b},null);
    var part=D.tot?o.s/D.tot:0, nC=Object.keys(o.comptes).length, id='vt-cl-'+o.k;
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
        +(typeof fLogo==='function'?fLogo(o.f,'vt-cp-lg'):'')
        +'<span class="vt-cl-n"><b>'+a2Firme(o.f)+'</b><span>'+a2Plur(o.n,'payout')+'<i class="vt-cl-s1"> · dernier le '+vtCpJour(der.date,D.auj)+'</i>'
          +'<i class="vt-cl-s2"> · '+(o.just===o.n?'tout est justifié':o.just+' / '+o.n+' justifié'+(o.just>1?'s':''))+'</i></span></span>'
        +'<span class="vt-cl-pt"><span>'+Math.round(part*100)+' % du trésor</span>'+(typeof apProg==='function'?apProg(part,{t:'neu',h:4}):'')+'</span>'
        +'<span class="vt-cl-j'+(o.just===o.n?' tout':'')+'">'+vtSym('checkmark_seal','sceau')
          +(o.just===o.n?'Tout est justifié':o.just+' / '+o.n+' justifié'+(o.just>1?'s':''))+'</span>'
        +'<b class="vt-cl-t vt-compte" data-v="'+o.s.toFixed(2)+'">'+a2M(o.s)+'</b>'
        +'<span class="vt-cl-ch">'+vtSym('chevron_right')+'</span>'
      +'</button>'
      +'<div class="vt-cl-d" id="'+a2E(id)+'">'
        +'<div class="vt-cl-cs">'+badge('Record <b>'+a2M(rec.v)+'</b>')+badge('Moyenne <b>'+a2M(o.s/o.n)+'</b>')
          +(nC?badge('<b>'+nC+'</b> '+(nC>1?'comptes payés':'compte payé')):'')
          +'<button type="button" class="vt-cl-lien" onclick="vtCpCompta(this)">Ce qu’elle t’a coûté : voir dans la Comptabilité ›</button></div>'
        +'<ul class="vt-cl-ps">'+pays+'</ul>'
        +(o.n>VT_CP_N?'<button type="button" class="vt-cl-lien vt-cl-plus" onclick="vtCpTout(this)">'+(tout?'Voir moins':'Voir les '+(o.n-VT_CP_N)+' autres payouts')+'</button>':'')
      +'</div></div>';
  }).join('');
  return '<section class="vt-s vt-cps"><header class="vt-h"><div><h2>Les compartiments</h2><p>Un coffre par prop firm : ses payouts, et la preuve de chacun.</p></div>'
    +'<span class="ap-badge vt-cl-tj">'+nJ+' sur '+D.pays.length+' justifié'+(nJ>1?'s':'')+'</span></header>'
    +'<div class="vt-cl">'+lignes+'</div></section>';
}
/* Ouvrir ou fermer un compartiment (un seul ouvert à la fois), sans redessiner la page ; le choix tient jusqu'au rechargement. */
function vtCpOuvrir(b){
  var f=b.closest('.vt-cl-f'), o=!f.classList.contains('ouvert');
  f.parentNode.querySelectorAll('.vt-cl-f.ouvert').forEach(function(x){
    if(x===f)return;x.classList.remove('ouvert');x.querySelector('.vt-cl-r').setAttribute('aria-expanded','false')});
  f.classList.toggle('ouvert',o);b.setAttribute('aria-expanded',String(o));
  VT_CP.ouvert=o?f.getAttribute('data-k'):null;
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
  cpFirme('g',cpCle(f));
}

/* ─── 3. Les justificatifs ─── */
function vtDocsHTML(D,docs){
  var total=docs.filter(function(d){return d.doc!=='facture'}).reduce(function(s,d){return s+(Number(d.amount)||0)},0);
  var bytes=docs.reduce(function(s,d){return s+(d.size||0)},0);
  // La zone de dépôt (la seule bordure en pointillés permise) ; plus de fente animée (choix de l'utilisateur : rien qui tourne en boucle).
  var ajout='<button type="button" class="vt-depot" onclick="document.getElementById(\'vault-file\').click()">'
    +'<span class="vt-depot-ic">'+vtSym('tray_arrow_down','depot')+'</span><b>Déposer un document</b><span>Glisse tes certificats et preuves de virement n’importe où sur la page, ou clique ici.</span><em>Images et PDF · 10 Mo par fichier</em></button>';
  var groupes={}, ordre=[];
  docs.forEach(function(d){var k=String(d.date||d.added||'').slice(0,7)||'?';if(!groupes[k]){groupes[k]=[];ordre.push(k)}groupes[k].push(d)});
  var cartes=function(l){return l.map(function(d){
    var p=D.preuveDe[d.id], pdf=d.type==='application/pdf'||/\.pdf$/i.test(d.name||''), fac=d.doc==='facture';
    var id=a2E(d.id);
    return '<article class="vt-doc'+(fac?' fac':'')+'" data-id="'+id+'">'
      +'<div class="vt-th" id="vt-th-'+id+'" onclick="vtOuvrir(\''+id+'\')">'
        +(VT_TH[d.id]?'<img src="'+VT_TH[d.id]+'" alt=""/>':'<span class="vt-th-ph">'+(pdf?vtSym('doc_text','pdf'):vtSym('photo','image'))+'<em>'+(pdf?'PDF':'Image')+'</em></span>')
        +'<span class="vt-ty'+(fac?' fac':p?' preuve':'')+'">'+(fac?'Facture':p?vtSym('checkmark_seal','sceau')+'Preuve':'Justificatif')+'</span>'
        +'<div class="vt-acts" onclick="event.stopPropagation()">'
          +'<button type="button" onclick="vtOuvrir(\''+id+'\')" aria-label="Ouvrir" data-tip="Ouvrir">'+vtSym('eye','oeil')+'</button>'
          +(fac?'':'<button type="button" onclick="docToPayout(\''+id+'\')" aria-label="Créer la ligne dans le registre" data-tip="Créer la ligne dans le registre des payouts">'+vtSym('list_bullet','registre')+'</button>')
          +'<button type="button" class="ko" onclick="delDoc(\''+id+'\')" aria-label="Supprimer" data-tip="Supprimer">'+vtSym('trash','poub')+'</button>'
        +'</div></div>'
      +'<div class="vt-db">'
        +'<div class="vt-df"><span class="vt-dlg">'+(d.propfirm&&typeof fLogo==='function'?fLogo(d.propfirm,'vt-lg'):'')+'</span>'
          +'<input class="vt-in" list="propfirm-list" value="'+a2E(d.propfirm)+'" placeholder="Prop firm" aria-label="Prop firm" onchange="editDoc(\''+id+'\',\'propfirm\',this.value,this)"/></div>'
        +'<div class="vt-dm"><label class="vt-amt"><span>$</span><input class="vt-in num" type="number" step="0.01" value="'+(Number(d.amount)||'')+'" placeholder="0" aria-label="Montant" onchange="editDoc(\''+id+'\',\'amount\',this.value,this)"/></label>'
          +'<input class="vt-in vt-date" type="date" value="'+a2E(d.date)+'" aria-label="Date" onchange="editDoc(\''+id+'\',\'date\',this.value,this)"/></div>'
        +'<div class="vt-dn"><span>'+a2E(d.name)+'</span><em>'+vtTaille(d.size)+'</em></div>'
        +(p?'<div class="vt-lien">'+vtSym('checkmark_seal','sceau')+'<span>Payout du '+a2Jour(p.date)+(p.c?' · '+a2E(p.c):'')+'</span></div>':'')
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
    +'<div class="vt-h-act"><button type="button" class="vt-b" onclick="document.getElementById(\'vault-file\').click()">'+vtSym('tray_arrow_down','depot')+'Ajouter</button></div></header>'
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
