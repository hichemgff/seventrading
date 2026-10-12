/* ─── L'accueil, sous le bandeau « Bonjour » (qui, lui, ne bouge pas) ───
   Un seul hôte, #acc2, dessiné par acc2Rendre (appelé par renderHome) :
     1. Le trésor : le coffre (cadran : total au centre, les 12 derniers mois
        en aiguilles d'or, l'objectif de payout en anneau), les chiffres, la
        vitrine (un certificat par payout, à faire défiler), la part des firmes.
     2. Tes comptes : une carte par compte (jauge vers l'objectif, P&L,
        drawdown restant ou payouts), filtre par phase ; en tête, le taux de
        validation et la part des financés payés.
     3. Tes séances : les 30 dernières, tous comptes confondus.
     4. Le mois en grand : le calendrier lui-même (kalAccueil).
     5. Tes objectifs de la semaine et du mois, seulement s'il y en a : un pupitre (une plaque
        par période) et une carte-instrument par objectif (a2ObjectifsHTML, plus bas).
   */

var A2_MOIS=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
var A2_MOIS_L=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
function a2E(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
/* $45,089 ; des centimes seulement sous 1 000 $ quand il y en a. */
function a2M(v,signe){
  v=Number(v)||0;var a=Math.abs(v), c=a<1000&&Math.round(a*100)%100!==0;
  var s='$'+a.toLocaleString('en-US',{minimumFractionDigits:c?2:0,maximumFractionDigits:c?2:0});
  return (v<0?'−':signe&&v>0?'+':'')+s;
}
function a2K(v){v=Math.abs(Number(v)||0);return v>=10000?'$'+Math.round(v/1000)+'k':v>=1000?'$'+(Math.round(v/100)/10)+'k':'$'+Math.round(v)}
function a2Plur(n,m,p){return n+' '+(n>1?(p||m+'s'):m)}
function a2Jour(iso){var d=new Date(String(iso).slice(0,10)+'T12:00:00');return isNaN(d)?'':d.getDate()+' '+A2_MOIS[d.getMonth()]+' '+d.getFullYear()}
function a2Logo(f){return typeof fLogo==='function'&&f?fLogo(f,'a2-lg'):''}
function a2Firme(f){return a2E(a2FirmeTxt(f))}
function a2FirmeTxt(f){
  if(!f)return '—';
  if(typeof jdNomFirme!=='function')return String(f);
  var d=document.createElement('div');d.innerHTML=String(jdNomFirme(f));return (d.textContent||String(f)).trim();
}
function a2Auj(){return typeof todayISO==='function'?todayISO():new Date().toISOString().slice(0,10)}
var A2_ICO={
  cal:'<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  moy:'<path d="M4 18h16"/><path d="M7 14l3-3 3 2 4-5"/>',
  eclair:'<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',
  roi:'<circle cx="12" cy="12" r="8.5"/><path d="M14.5 9.5c-.6-.9-1.5-1.3-2.5-1.3-1.5 0-2.6.8-2.6 1.9 0 2.7 5.2 1.3 5.2 4 0 1.1-1.1 1.9-2.6 1.9-1.1 0-2-.4-2.6-1.3M12 6.5v1.7M12 15.8v1.7"/>',
  or:'<path d="M4 15.5l2.6-6h10.8l2.6 6z"/><path d="M8.2 9.5l1.5-3.5h4.6l1.5 3.5"/><path d="M3 15.5h18v3H3z"/>',
  cible:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8" fill="currentColor"/>',
  fleche:'<path d="M9 6l6 6-6 6"/>',
  crayon:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
  flamme:'<path d="M12 3c1 4 5 5.5 5 10a5 5 0 01-10 0c0-2.5 1.5-3.5 2-5 1 1.5 1.5 2 3 2-1-2-1-4 0-7z"/>',
  plus:'<path d="M12 5v14M5 12h14"/>'
};
function a2Ico(n){return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+A2_ICO[n]+'</svg>'}

/* Les infos que lisent les bulles : une par élément survolable. */
var A2_TIPS=[];
function a2Tip(html){A2_TIPS.push(html);return ' data-a2="'+(A2_TIPS.length-1)+'"'}

function acc2Rendre(data){
  var h=document.getElementById('acc2');
  if(!h)return;
  data=data||getUserData()||{};
  A2_TIPS=[];
  var D=a2Donnees(data);
  h.innerHTML=a2TresorHTML(D)+a2ComptesHTML(D)+a2SeancesHTML(D)+a2MoisHTML()+a2ObjectifsHTML(data);
  if(typeof vtLier==='function')vtLier(h);
  a2LierCartes(h);
  // Le calendrier du mois, celui du calendrier lui-même en petit.
  try{if(typeof renderHomeCal==='function')renderHomeCal()}catch(e){console.error('kalAccueil:',e)}
  try{a2oLier(h)}catch(e){console.error('objectifs de l’accueil:',e)}
  a2Brancher(h);
  if(!h._vu){h._vu=1;h.classList.add('a2-entree');setTimeout(function(){h.classList.remove('a2-entree')},2600);if(typeof vtCompter==='function')vtCompter(h);a2Compter(h)}
}

/* ─── Les chiffres ─── */
function a2Donnees(data){
  var A=data.accounts||{}, acc=data.accounting||{}, auj=a2Auj();
  var pays=(acc.payouts||[]).filter(function(p){return Number(p.amount)>0}).map(function(p){
    return {id:p.id,date:String(p.date||'').slice(0,10),v:Number(p.amount)||0,f:p.propfirm||'',c:p.account||''}
  }).sort(function(a,b){return a.date<b.date?-1:a.date>b.date?1:0});
  var nomLisible=function(c){var k=String(c||'').trim();if(!k)return '';
    if(A[k])return typeof nomCompte==='function'?nomCompte(A[k]):k;
    var kl=k.toLowerCase(), t=Object.keys(A).find(function(n){return n.toLowerCase()===kl});
    return t&&typeof nomCompte==='function'?nomCompte(A[t]):k};
  pays.forEach(function(p){p.c=nomLisible(p.c)});
  var nbPay={};
  pays.forEach(function(p){var k=String(p.c||'').toLowerCase();if(k)nbPay[k]=(nbPay[k]||0)+1});
  var deps=(acc.expenses||[]).reduce(function(s,e){return s+(Number(e.price)||0)},0);
  var I=typeof cpIndexComptes==='function'?cpIndexComptes(data):{};
  var comptes=Object.keys(A).map(function(n){
    var a=A[n]||{}, ph=a.phase||'challenge', pd=a[ph]||{}, days=Array.isArray(pd.days)?pd.days:[];
    var pl=days.reduce(function(s,d){return s+(parseFloat(d.pl)||0)},0);
    var cible=typeof objectifGlobal==='function'?objectifGlobal(pd,ph):0;
    var dd=null;try{dd=typeof ddEtat==='function'?ddEtat(a,ph):null}catch(_){}
    var nPay=typeof payoutsListe==='function'&&ph==='funded'?payoutsListe(pd).length:0;
    var o=I[n.toLowerCase()]||{};
    var nm=typeof nomCompte==='function'?nomCompte(a):(a.displayName||n);
    if(ph==='funded'&&!nPay)nPay=o.nPay||nbPay[String(nm).toLowerCase()]||nbPay[n.toLowerCase()]||0;
    var mPay=typeof payoutsListe==='function'&&ph==='funded'?payoutsListe(pd).reduce(function(t,x){return t+(Number(x.montant)||0)},0):0;
    if(ph==='funded'&&!mPay)mPay=o.mPay||0;
    var nSe=days.filter(function(d){return String(d.date||'').trim()||(parseFloat(d.pl)||0)}).length;
    // Le chemin du compte : le P&L cumulé séance après séance (la petite courbe de la carte).
    var cum=0, serie=days.filter(function(d){return String(d.date||'').trim()||(parseFloat(d.pl)||0)}).slice()
      .sort(function(x,y){return String(x.date||'')<String(y.date||'')?-1:String(x.date||'')>String(y.date||'')?1:0})
      .map(function(d){cum+=parseFloat(d.pl)||0;return cum});
    // Un financé suit son cycle : buffer, puis payout n°N (fundedCycle de la carte).
    var cyc=ph==='funded'&&typeof fundedCycle==='function'?fundedCycle(a,pd,pl):null;
    if(cyc){cible=cyc.cible-(Number(a.size)||0)}
    return {cle:n,a:a,nom:nm,ph:ph,live:ph==='funded'&&!!a.live,
      etat:a.state||'active',pl:pl,cible:cible,pct:cyc?cyc.pct:(cible>0?pl/cible*100:0),cyc:cyc,dd:dd,nPay:nPay,mPay:mPay,nSe:nSe,serie:serie,nG:days.filter(function(d){return (parseFloat(d.pl)||0)>0}).length,ix:o,f:a.propFirm||'',taille:Number(a.size)||0};
  });
  // Les séances, tous comptes confondus, par date.
  var parJour={};
  comptes.forEach(function(c){
    var pd=c.a[c.ph]||{}, tr={};
    ((pd.tv&&pd.tv.trades)||[]).forEach(function(t){tr[t.date]=(tr[t.date]||0)+1});
    (pd.days||[]).forEach(function(d){
      var iso=String(d.date||'').slice(0,10);
      if(!/^\d{4}-\d{2}-\d{2}$/.test(iso)||iso>auj)return;
      var v=parseFloat(d.pl)||0;
      if(!v&&!tr[iso])return;
      var j=parJour[iso]||(parJour[iso]={iso:iso,v:0,n:0,t:0});
      j.v+=v;j.n++;j.t+=tr[iso]||0;tr[iso]=0;
    });
  });
  var seances=Object.keys(parJour).sort().map(function(k){return parJour[k]});
  return {data:data,pays:pays,deps:deps,comptes:comptes,seances:seances,auj:auj,
    HM:data.homeMilestones||{}};
}

/* ─── 1. Le trésor ─── */
function a2TresorHTML(D){
  var pays=D.pays, auj=D.auj, tot=pays.reduce(function(s,p){return s+p.v},0);
  if(!pays.length)return '<section class="a2-s a2-tresor" aria-labelledby="a2-tr-t">'
    +'<header class="a2-h"><div><h2 id="a2-tr-t">Le trésor</h2><p>Ton coffre et la vitrine de tes payouts.</p></div></header>'
    +'<div class="a2-vide">'+a2Ico('or')+'<b>Le coffre attend son premier payout</b><span>Signale-le depuis la carte d’un compte financé (« $ Payout sorti ») ou dans la comptabilité.</span></div></section>';
  // Les 12 derniers mois, du plus ancien au mois en cours.
  var fin=auj.slice(0,7);
  var moins=function(ym,n){var y=+ym.slice(0,4),m=+ym.slice(5,7)-1-n;y+=Math.floor(m/12);m=((m%12)+12)%12;return y+'-'+String(m+1).padStart(2,'0')};
  var mois=[];for(var i=11;i>=0;i--)mois.push(moins(fin,i));
  var parMois={};mois.forEach(function(k){parMois[k]={s:0,n:0}});
  pays.forEach(function(p){var o=parMois[p.date.slice(0,7)];if(o){o.s+=p.v;o.n++}});
  var an=mois.reduce(function(s,k){return s+parMois[k].s},0);
  var maxM=Math.max.apply(null,mois.map(function(k){return parMois[k].s}).concat([1]));
  var topK=mois.reduce(function(b,k){return !b||parMois[k].s>parMois[b].s?k:b},null);

  // ── Le cadran du coffre ──
  var C=170, R0=86, L=42, deg=Math.PI/180;
  var pt=function(r,a){return [(C+r*Math.sin(a*deg)).toFixed(1),(C-r*Math.cos(a*deg)).toFixed(1)]};
  var crans='';
  for(var t=0;t<120;t++){var a=t*3, lg=t%10===0?7:3, p1=pt(R0-4,a), p2=pt(R0-4-lg,a);
    crans+='<line x1="'+p1[0]+'" y1="'+p1[1]+'" x2="'+p2[0]+'" y2="'+p2[1]+'" class="'+(t%10===0?'g':'')+'"/>'}
  var aiguilles=mois.map(function(k,i){
    var a=i*30+15, o=parMois[k], y=+k.slice(0,4), mm=+k.slice(5,7)-1;
    var len=o.s>0?Math.max(7,o.s/maxM*L):0, p1=pt(R0+8,a), p2=pt(R0+8+len,a), pl=pt(R0+L+26,a);
    var cls=(k===fin?' auj':'')+(k===topK&&o.s>0?' top':'');
    var tip=a2Tip('<div class="a2-tt-h"><b>'+A2_MOIS_L[mm]+' '+y+'</b></div><div>'+(o.n?a2Plur(o.n,'payout')+' · '+a2M(o.s):'Aucun payout')+'</div>'+(k===topK&&o.s>0?'<em>Ton meilleur mois</em>':''));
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
  var cadran='<div class="a2-coffre" data-carre>'
    +'<svg viewBox="0 0 340 340" class="a2-cf-svg" aria-label="Payouts des 12 derniers mois">'
      +'<defs><radialGradient id="a2-cf-g" cx="50%" cy="38%" r="65%"><stop offset="0" stop-color="#2a2414"/><stop offset=".65" stop-color="#141210"/><stop offset="1" stop-color="#0b0a09"/></radialGradient>'
      +'<linearGradient id="a2-cf-or" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF3C4"/><stop offset=".45" stop-color="#E7C25A"/><stop offset="1" stop-color="#9C7419"/></linearGradient>'
      +'<linearGradient id="a2-cf-bord" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F3DC8A" stop-opacity=".9"/><stop offset=".5" stop-color="#8a6a1c" stop-opacity=".5"/><stop offset="1" stop-color="#F3DC8A" stop-opacity=".55"/></linearGradient></defs>'
      +'<circle cx="'+C+'" cy="'+C+'" r="'+(R0+8+L/2)+'" class="a2-cf-piste" style="stroke-width:'+(L+10)+'px"/>'
      +'<circle cx="'+C+'" cy="'+C+'" r="'+R0+'" fill="url(#a2-cf-g)" stroke="url(#a2-cf-bord)" stroke-width="2"/>'
      +'<circle cx="'+C+'" cy="'+C+'" r="'+(R0+L+14)+'" class="a2-cf-bez"/>'+'<g class="a2-cf-crans">'+crans+'</g>'+objectif+aiguilles
    +'</svg>'
    +'<div class="a2-cf-c"><em>Le coffre</em><b>'+a2M(tot)+'</b><span>'+a2Plur(pays.length,'payout')+'</span>'
      +(but>0?'<button type="button" class="a2-cf-but" onclick="a2Objectif()" data-tip="Changer l’objectif de payout">'+Math.round(pct*100)+' % de '+a2K(but)+'</button>'
        :'<button type="button" class="a2-cf-but vide" onclick="a2Objectif()">'+a2Ico('cible')+'Fixer un objectif</button>')
    +'</div></div>';

  // Le cadran vivant du coffre-fort (coffre.js), s'il est chargé.
  if(typeof vtCadranHTML==='function')cadran=vtCadranHTML(D,a2Tip);

  // ── Les chiffres ──
  var gros=pays.reduce(function(b,p){return !b||p.v>b.v?p:b},null), der=pays[pays.length-1];
  var ilya=Math.round((new Date(auj+'T12:00:00')-new Date(der.date+'T12:00:00'))/864e5);
  var roi=D.deps>0?tot/D.deps:0;
  // Quatre tuiles vivantes : une icône, une couleur, un petit graphique chacune (choix de l'utilisateur : « trop plat »).
  var mois12=[];for(var mi=11;mi>=0;mi--){var dm=new Date(auj+'T12:00:00');dm.setDate(1);dm.setMonth(dm.getMonth()-mi);var km=dm.getFullYear()+'-'+String(dm.getMonth()+1).padStart(2,'0');
    mois12.push(pays.filter(function(p){return String(p.date).slice(0,7)===km}).reduce(function(x,p){return x+p.v},0))}
  var mxM=Math.max.apply(null,mois12)||1, moy=tot/pays.length, pctG=function(v){return Math.max(4,Math.min(100,v/(gros?gros.v:1)*100)).toFixed(1)};
  // La bande d'instruments du coffre-fort (même dessin que le trésor du coffre : coffre.css, .vt-ks / .vt-k).
  var ecarts=[];for(var ej=1;ej<pays.length;ej++)ecarts.push((new Date(pays[ej].date+'T12:00:00')-new Date(pays[ej-1].date+'T12:00:00'))/864e5);
  var rythme=ecarts.length?Math.round(ecarts.reduce(function(x,e){return x+e},0)/ecarts.length):0, ecL=ecarts.slice(-10), ecMx=Math.max(1,...ecL);
  var roiMx=Math.max(2,roi*1.15);
  var ic=function(n){return typeof vtIco==='function'?vtIco(n):a2Ico(n)};
  var tuile=function(cls,icn,dt,dd,sub,extra){return '<div class="vt-k'+(cls?' '+cls:'')+'" data-carre><dt><span class="vt-k-i">'+ic(icn)+'</span>'+dt+'</dt><dd>'+dd+'</dd>'+(sub?'<span>'+sub+'</span>':'')+(extra||'')+'</div>'};
  var cpt=function(v){return '<b class="vt-compte" data-v="'+v+'">'+a2M(v)+'</b>'};
  var chiffres='<dl class="vt-ks">'
    +tuile('','moy','Moyenne',cpt(moy),'par payout')
    +tuile('rec','etoile','Record',a2M(gros?gros.v:0),gros?a2Firme(gros.f)+' · '+a2Jour(gros.date):'')
    +tuile('','dernier','Le dernier',cpt(der.v),(ilya<=0?'aujourd’hui':ilya===1?'hier':'il y a '+ilya+' jours'))
    +tuile('rythme','horloge','Rythme',rythme?'tous les '+rythme+' j':'—',rythme?'entre deux payouts':'dès le 2ᵉ payout',
      ecL.length?'<span class="vt-ry" aria-hidden="true">'+ecL.map(function(e,q){return '<i style="--h:'+Math.max(10,e/ecMx*100).toFixed(0)+'%;--q:'+q+'"></i>'}).join('')+'</span>':'')
    +tuile('roi '+(roi>=1?'ok':'ko'),'roi','Pour 1 $ investi',roi>0?(Math.round(roi*10)/10).toLocaleString('fr-FR')+' $':'—',roi>0?(roi>=1?'rentabilisé':'pas encore rentabilisé'):'payouts ÷ dépenses',
      roi>0?'<span class="vt-jg" aria-hidden="true"><i style="--l:'+(Math.min(roi,roiMx)/roiMx*100).toFixed(1)+'%"></i><u style="left:'+(1/roiMx*100).toFixed(1)+'%"></u></span>':'')
    +'</dl>';
  var ceMois=mois12[11], avant=mois12[10], dlt=ceMois-avant;
  var grand='<div class="vt-tr-g"><span class="vt-tr-lab"><i class="vt-live"></i>Les 12 derniers mois</span>'
    +'<b class="vt-tr-n vt-compte" data-v="'+an.toFixed(2)+'">'+a2M(an)+'</b>'
    +'<span class="vt-tr-s">'+a2Plur(pays.length,'payout')+' · ce mois-ci <b>'+a2M(ceMois)+'</b>'
      +(avant||ceMois?' <i class="'+(dlt>=0?'up':'dn')+'">'+(dlt>=0?'▲ ':'▼ ')+a2M(Math.abs(dlt))+'</i> <small>vs mois dernier</small>':'')+'</span></div>';

  // ── La vitrine : un certificat par payout, du plus récent au plus ancien ──
  var rang={};pays.slice().sort(function(a,b){return b.v-a.v}).forEach(function(p,i){rang[p.id||p.date+p.v]=i+1});
  var MAXV=40, liste=pays.slice().reverse().slice(0,MAXV);
  var certifs=liste.map(function(p,i){
    var n=pays.length-i, rec=gros&&p===gros;
    return '<article class="a2-ce'+(rec?' rec':'')+'" style="--d:'+(i*45)+'ms"'
      +(typeof vcOuvrir==='function'&&p.id?' role="button" tabindex="0" onclick="vcOuvrir(\'pay\',\''+a2E(p.id)+'\')" onkeydown="if(event.key===\'Enter\')this.click()"':'')
      +a2Tip('<div class="a2-tt-h">'+a2Logo(p.f)+'<b>'+a2M(p.v)+'</b></div><div>'+a2E(p.c||'Payout')+' · '+a2Firme(p.f)+'</div><em>'+a2Jour(p.date)+' · '+(rang[p.id||p.date+p.v]===1?'le plus gros':rang[p.id||p.date+p.v]+'ᵉ plus gros')+' sur '+pays.length+'</em>')+'>'
      +'<header>'+a2Logo(p.f)+'<span class="a2-ce-f">'+a2Firme(p.f)+'</span>'+(rec?'<i>Record</i>':'<em>N° '+n+'</em>')+'</header>'
      +'<b>'+a2M(p.v)+'</b>'
      +'<footer><span>'+a2E(p.c||'—')+'</span><time>'+a2Jour(p.date)+'</time></footer></article>';
  }).join('');
  var plus=pays.length>MAXV?'<button type="button" class="a2-ce plus" onclick="switchView(\'compta-global\')">+ '+(pays.length-MAXV)+'<span>dans la comptabilité</span></button>':'';

  // La part de chaque prop firm a été retirée (choix de l'utilisateur) : elle vit dans les compartiments du coffre-fort.

  return '<section class="a2-s a2-tresor vt-salle" aria-labelledby="a2-tr-t" data-carre>'
    +'<span class="vt-s-fond" aria-hidden="true"><i class="sol"></i><i class="halo"></i><i class="rayon"></i></span>'
    +'<span class="vt-s-mot" aria-hidden="true">Coffre</span>'
    +'<header class="a2-h"><div><h2 id="a2-tr-t">Le trésor</h2><p>Ton coffre mois par mois, et la vitrine de chaque payout encaissé.</p></div>'
      +'<div class="a2-h-d"><button type="button" class="a2-btn" onclick="switchView(\'payout\')">Ouvrir le coffre-fort'+a2Ico('fleche')+'</button></div></header>'
    +'<div class="a2-tr-c">'+cadran
      +'<div class="a2-tr-d">'+grand
        +'<div class="a2-vit"><div class="a2-vit-h"><b>La vitrine</b><span>'+a2Plur(pays.length,'certificat')+'</span>'
          +'<span class="a2-vit-nav"><button type="button" aria-label="Précédents" onclick="a2Vitrine(-1)">'+a2Ico('fleche')+'</button><button type="button" aria-label="Suivants" onclick="a2Vitrine(1)">'+a2Ico('fleche')+'</button></span></div>'
          +'<div class="a2-vit-r" data-carre>'+certifs+plus+'</div></div>'
      +'</div>'
    +'</div>'+chiffres+'</section>';
}
/* Les montants signés des cartes (séances) comptent de 0 à leur valeur. */
function a2Compter(h){
  if(document.documentElement.classList.contains('v2-calme')||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches))return;
  h.querySelectorAll('.a2-nb[data-v]').forEach(function(el){
    var v=Number(el.getAttribute('data-v'))||0, fin=el.textContent, t0=0;if(!v)return;
    var pas=function(t){if(!t0)t0=t;var q=Math.min(1,(t-t0)/1100), e=1-Math.pow(1-q,4);el.textContent=q<1?a2M(Math.round(v*e),true):fin;if(q<1&&el.isConnected)requestAnimationFrame(pas)};
    el.textContent=a2M(0,true);requestAnimationFrame(pas);
  });
}
function a2Vitrine(s){var r=document.querySelector('#acc2 .a2-vit-r');if(r)r.scrollBy({left:s*Math.max(220,r.clientWidth*.8),behavior:'smooth'})}
async function a2Objectif(){
  var d=getUserData()||{}, HM=d.homeMilestones||{};
  var v=await jdDemander({titre:'Objectif de payout',texte:'Le total encaissé que tu vises, tous comptes confondus. L’anneau du trésor suit ta progression.',
    etiquette:'Montant en dollars',valeur:HM.payout?String(HM.payout):'',ph:'50000',type:'number',ok:'Enregistrer'});
  if(v===null)return;
  var n=Math.max(0,parseFloat(String(v).replace(/[^\d.,]/g,'').replace(',','.'))||0);
  if(typeof setHomeMilestone==='function')setHomeMilestone('payout',n);
}

/* ─── 3. Tes comptes ───
   Une carte par compte en cours : jauge en arc vers l'objectif (or pour un
   challenge, turquoise pour un financé, violet pour un live), P&L, puis le
   drawdown restant ou les payouts. Un filtre par phase au lieu de colonnes ;
   une carte « Ajouter un compte » complète la grille quand elle est courte. */
var A2_PH={challenge:['Challenge','ch'],funded:['Financé','fi'],live:['Live','li']};
var A2F='tous';
try{A2F=localStorage.getItem('jd-acc2-f')||'tous'}catch(_){}
function a2Filtre(f){A2F=f;try{localStorage.setItem('jd-acc2-f',f)}catch(_){}acc2Rendre()}
function a2CarteHTML(c,i){
  var k=c.live?'live':c.ph, P=A2_PH[k], fait=c.cyc?c.cyc.etape==='dispo':c.cible>0&&c.pl>=c.cible;
  var p=Math.max(0,Math.min(100,c.pct));
  var dd=c.dd&&isFinite(c.dd.room)?c.dd.room:null, ddp=dd!=null&&c.dd.base>0?Math.max(0,Math.min(100,dd/c.dd.base*100)):null;
  var cle=String(c.cle).replace(/\\/g,'\\\\').replace(/'/g,"\\'");
  // Le cadran : une lunette de 48 crans qui s'allument jusqu'à l'avancement, l'anneau complet de
  // l'objectif (choix de l'utilisateur : plus de demi-cercle), son point de tête, et le drawdown
  // restant en fin anneau intérieur.
  var N=48, on=Math.round(p/100*N), crans='';
  for(var t=0;t<N;t++){
    var an=(t/N)*Math.PI*2-Math.PI/2, maj=t%12===0, r1=76, r2=maj?67:70;
    crans+='<line class="'+(t<on?'on':'')+(maj?' maj':'')+'" style="--k:'+t+'" x1="'+(80+r1*Math.cos(an)).toFixed(2)+'" y1="'+(80+r1*Math.sin(an)).toFixed(2)+'" x2="'+(80+r2*Math.cos(an)).toFixed(2)+'" y2="'+(80+r2*Math.sin(an)).toFixed(2)+'"/>';
  }
  var ap=(p/100)*Math.PI*2-Math.PI/2;
  var jauge='<svg class="a2-ja a2-an" viewBox="0 0 160 160" aria-hidden="true">'
    +'<g class="cr">'+crans+'</g>'
    +'<circle cx="80" cy="80" r="60" class="f" pathLength="100"/>'
    +(p>0?'<circle cx="80" cy="80" r="60" class="v" pathLength="100" stroke-dasharray="'+p.toFixed(1)+' 100" transform="rotate(-90 80 80)"/>':'')
    +(p>0?'<circle class="pt" cx="'+(80+60*Math.cos(ap)).toFixed(2)+'" cy="'+(80+60*Math.sin(ap)).toFixed(2)+'" r="4.2"/>':'')
    +(ddp!=null?'<circle cx="80" cy="80" r="51" class="ddf" pathLength="100"/><circle cx="80" cy="80" r="51" class="ddv'+(ddp<25?' alerte':'')+'" pathLength="100" stroke-dasharray="'+ddp.toFixed(1)+' 100" transform="rotate(-90 80 80)"/>':'')
    +'</svg>';
  // La courbe du compte, séance après séance, partie de zéro.
  var sk='', S=[0].concat(c.serie||[]);
  if(S.length>2){
    var mx=Math.max.apply(null,S), mn=Math.min.apply(null,S), et=(mx-mn)||1, W=200, H=34;
    var y=function(v){return (3+(H-6)*(mx-v)/et).toFixed(1)}, x=function(n){return (n/(S.length-1)*W).toFixed(1)};
    var d=S.map(function(v,n){return (n?'L':'M')+x(n)+' '+y(v)}).join(' ');
    sk='<svg class="a2-ca-sk" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" aria-hidden="true">'
      +(mn<0&&mx>0?'<line class="z" x1="0" x2="'+W+'" y1="'+y(0)+'" y2="'+y(0)+'"/>':'')
      +'<path d="'+d+'" pathLength="1"/></svg>';
  }else sk='<span class="a2-ca-sk vide">'+(c.nSe?'Une séance':'Pas encore de séance')+'</span>';
  var bas=[];
  if(c.ph==='funded')bas.push('<span class="a2-ca-k"><em>Payouts</em><b class="'+(c.nPay?'or':'')+'">'+(c.nPay?'×'+c.nPay+(c.mPay?' · '+a2K(c.mPay):''):'Aucun')+'</b></span>');
  else if(c.cible>0)bas.push('<span class="a2-ca-k"><em>Reste</em><b class="'+(fait?'or':'')+'">'+(fait?'Atteint':a2M(c.cible-c.pl))+'</b></span>');
  if(dd!=null)bas.push('<span class="a2-ca-k'+(ddp<25?' alerte':'')+'"><em>Drawdown</em><b>'+a2M(dd)+'</b>'+(ddp!=null?'<i class="a2-ca-dd"><i style="width:'+ddp.toFixed(1)+'%"></i></i>':'')+'</span>');
  else{var tg=c.nSe?c.nG/c.nSe*100:0;bas.push('<span class="a2-ca-k'+(c.nSe&&tg<50?' alerte':'')+'"><em>Gagnantes</em><b>'+(c.nSe?Math.round(tg)+' %':'—')+'</b>'+(c.nSe?'<i class="a2-ca-dd"><i style="width:'+tg.toFixed(1)+'%"></i></i>':'')+'</span>')}
  bas.push('<span class="a2-ca-k"><em>Séances</em><b>'+c.nSe+'</b></span>');
  var sous=c.cyc?(c.cyc.etape==='dispo'?'✓ Payout n°'+c.cyc.n+' prêt':Math.round(c.pct)+' % '+(c.cyc.etape==='buffer'?'du buffer':'du payout n°'+c.cyc.n)):c.cible>0?(fait?'✓ Objectif atteint':Math.round(c.pct)+' % de '+a2K(c.cible)):'Sans objectif';
  return '<button type="button" class="a2-ca '+P[1]+(fait?' fait':'')+(c.pl<0?' neg':'')+'" style="--d:'+(i*60)+'ms" onclick="openPhase(\''+k+'\');openAccountPage(\''+cle+'\')"'
    +a2Tip('<div class="a2-tt-h">'+a2Logo(c.f)+'<b>'+a2E(c.nom)+'</b></div><div>P&amp;L '+a2M(c.pl,true)+(c.cible>0?' sur '+a2M(c.cible)+' visés':'')+'</div>'
      +(dd!=null?'<div>Drawdown restant '+a2M(dd)+' sur '+a2M(c.dd.base)+'</div>':'')+'<em>Ouvrir la fiche</em>')+'>'
    +'<span class="a2-ca-dec" aria-hidden="true"><i class="a2-ca-mot">'+(c.taille?a2K(c.taille).replace('k','K').replace('$',''):P[0])+'</i><i class="a2-ca-spot"></i></span>'
    +'<span class="a2-ca-h">'+a2Logo(c.f)+'<span class="a2-ca-n"><b>'+a2E(c.nom)+'</b><em>'+a2Firme(c.f)+(c.taille?' · '+a2K(c.taille).replace('k','K'):'')+'</em></span><i class="a2-ca-ph">'+P[0]+'</i></span>'
    +'<span class="a2-ca-g">'+jauge+'<span class="a2-ca-c"><b class="a2-nb" data-v="'+Math.round(c.pl)+'">'+a2M(c.pl,true)+'</b><em>'+sous+'</em></span></span>'
    +sk
    +'<span class="a2-ca-b">'+bas.join('')+'</span></button>';
}
/* Les cartes des comptes s'inclinent vers la souris, un projecteur les suit. */
function a2LierCartes(h){
  if(document.documentElement.classList.contains('v2-calme')||!(window.matchMedia&&matchMedia('(pointer:fine)').matches))return;
  h.querySelectorAll('.a2-ca:not(.plus):not(.ajout)').forEach(function(c){
    c.onpointermove=function(e){var q=c.getBoundingClientRect(), px=(e.clientX-q.left)/q.width, py=(e.clientY-q.top)/q.height;
      c.style.setProperty('--px',(px*100).toFixed(1)+'%');c.style.setProperty('--py',(py*100).toFixed(1)+'%');
      c.style.setProperty('--rx',((.5-py)*7).toFixed(2)+'deg');c.style.setProperty('--ry',((px-.5)*9).toFixed(2)+'deg')};
    c.onpointerleave=function(){c.style.removeProperty('--rx');c.style.removeProperty('--ry')};
  });
}
function a2ComptesHTML(D){
  var act=D.comptes.filter(function(c){return c.etat==='active'});
  var nb={challenge:0,funded:0,live:0};act.forEach(function(c){nb[c.live?'live':c.ph]++});
  if(A2F!=='tous'&&!nb[A2F])A2F='tous';
  var l=act.filter(function(c){return A2F==='tous'||(c.live?'live':c.ph)===A2F})
    .sort(function(a,b){var o={challenge:0,funded:1,live:2};return (A2F==='tous'?o[a.live?'live':a.ph]-o[b.live?'live':b.ph]:0)||b.pct-a.pct||b.pl-a.pl});
  var MAX=7, cartes=l.slice(0,MAX).map(a2CarteHTML).join('');
  if(l.length>MAX)cartes+='<button type="button" class="a2-ca plus" onclick="openPhase(\''+(A2F==='tous'?'challenge':A2F)+'\')"><b>+ '+(l.length-MAX)+'</b><span>Voir tous les comptes'+a2Ico('fleche')+'</span></button>';
  else if(l.length<4)cartes+='<button type="button" class="a2-ca ajout" onclick="openPhase(\''+(A2F==='tous'?'challenge':A2F)+'\');setTimeout(function(){addAccount()},60)"><span class="a2-ca-plus">'+a2Ico('plus')+'</span><b>Ajouter un compte</b><span>Challenge, financé ou live, depuis le comparateur</span></button>';
  var rail='<div class="a2-rail" role="tablist" aria-label="Phase">'
    +[['tous','Tous',act.length],['challenge','Challenges',nb.challenge],['funded','Financés',nb.funded],['live','Live',nb.live]].filter(function(x){return x[0]==='tous'||x[2]}).map(function(x){
      return '<button type="button" role="tab" aria-selected="'+(A2F===x[0])+'" class="'+(A2F===x[0]?'on':'')+'" onclick="a2Filtre(\''+x[0]+'\')">'+x[1]+'<i>'+x[2]+'</i></button>'}).join('')+'</div>';
  // Deux taux qui disent comment tes comptes finissent (sur les comptes suivis).
  var ch=D.comptes.filter(function(c){return c.ph==='challenge'}), fi=D.comptes.filter(function(c){return c.ph==='funded'});
  var val=ch.filter(function(c){return c.ix.val||c.etat==='passed'}).length, cram=ch.filter(function(c){return c.ix.cram||(c.etat==='blown'&&!c.ix.val)}).length;
  var paye=fi.filter(function(c){return c.ix.paye||c.nPay>0}).length;
  var taux=(val+cram?'<span class="a2-taux"'+a2Tip('<div class="a2-tt-h"><b>Taux de validation</b></div><div>'+val+' validés sur '+(val+cram)+' challenges terminés</div><em>'+a2Plur(cram,'cramé')+'</em>')+'><b>'+Math.round(val/(val+cram)*100)+' %</b>validés</span>':'')
    +(fi.length?'<span class="a2-taux"'+a2Tip('<div class="a2-tt-h"><b>Financés payés</b></div><div>'+paye+' financés sur '+fi.length+' ont versé au moins un payout</div>')+'><b>'+Math.round(paye/fi.length*100)+' %</b>financés payés</span>':'');
  return '<section class="a2-s a2-comptes" aria-labelledby="a2-cp-t">'
    +'<header class="a2-h"><div><h2 id="a2-cp-t">Tes comptes en cours <span class="a2-n">'+act.length+'</span></h2><p>Chaque jauge montre le chemin vers l’objectif. Un clic ouvre la fiche.</p></div>'
      +'<div class="a2-h-d">'+taux+'</div></header>'
    +(act.length>1&&(nb.challenge?1:0)+(nb.funded?1:0)+(nb.live?1:0)>1?'<div class="a2-cp-f">'+rail+'</div>':'')
    +'<div class="a2-cas" data-carre>'+cartes+'</div></section>';
}

/* ─── 4. Tes séances ─── */
function a2SeancesHTML(D){
  var S=D.seances.slice(-30);
  var g=S.filter(function(s){return s.v>0}).length, n=S.length;
  var serie=0,signe=0;
  for(var i=S.length-1;i>=0;i--){var sg=S[i].v>0?1:S[i].v<0?-1:0;if(!sg)break;if(!signe)signe=sg;if(sg!==signe)break;serie++}
  var best=S.reduce(function(b,s){return !b||s.v>b.v?s:b},null), pire=S.reduce(function(b,s){return !b||s.v<b.v?s:b},null);
  var tot=S.reduce(function(a,s){return a+s.v},0);
  var graphe='';
  if(n){
    var W=600,H=170;
    // La ligne zéro se place selon la part des gains et des pertes : tout vert, elle est en bas.
    var mp=Math.max(0,Math.max.apply(null,S.map(function(s){return s.v}))), mn=Math.max(0,-Math.min.apply(null,S.map(function(s){return s.v})));
    var tt=(mp+mn)||1, y0=10+(H-20)*mp/tt, ech=(H-20)/tt;
    var pas=W/30, bw=Math.max(4,pas-4), x0=W-n*pas;
    var barres=S.map(function(s,i){
      var hh=Math.max(1.5,Math.abs(s.v)*ech), x=x0+i*pas+(pas-bw)/2, y=s.v>=0?y0-hh:y0;
      return '<rect class="'+(s.v>=0?'p':'n')+'" x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+bw.toFixed(1)+'" height="'+hh.toFixed(1)+'" rx="2.5"'
        +a2Tip('<div class="a2-tt-h"><b class="'+(s.v>=0?'pos':'neg')+'">'+a2M(s.v,true)+'</b></div><div>'+a2Jour(s.iso)+'</div><em>'+a2Plur(s.n,'compte')+(s.t?' · '+a2Plur(s.t,'trade'):'')+'</em>')
        +' style="--d:'+(i*22)+'ms"/>';
    }).join('');
    graphe='<svg class="a2-se-svg" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" role="img" aria-label="P&amp;L des '+n+' dernières séances">'
      +'<line x1="0" x2="'+W+'" y1="'+y0.toFixed(1)+'" y2="'+y0.toFixed(1)+'" class="a2-se-0"/>'+barres+'</svg>'
      +'<div class="a2-se-ax"><span>'+a2Jour(S[0].iso)+'</span><span>'+a2Jour(S[n-1].iso)+'</span></div>';
  }
  var R=30,C=2*Math.PI*R, tg=n?g/n:0;
  // Cinq cartes vivantes (choix de l'utilisateur : « plus design, avec des cartes et des animations ») : une icône
  // teintée, une couleur par sens, un chiffre qui compte, un petit graphique chacune. Couleurs pleines.
  var cum=0, pts=S.map(function(x){cum+=x.v;return cum}), lo=Math.min(0,...pts), hi=Math.max(0,...pts), sp=(hi-lo)||1;
  var spark=n>1?'<svg class="a2-sk" viewBox="0 0 100 28" preserveAspectRatio="none" aria-hidden="true"><path d="'+pts.map(function(v,k){return (k?'L':'M')+(k/(n-1)*100).toFixed(1)+' '+(26-(v-lo)/sp*24).toFixed(1)}).join(' ')+'" pathLength="1"/></svg>':'';
  var mxv=Math.max(1,...S.map(function(x){return Math.abs(x.v)}));
  var carte=function(cls,ic,lib,val,vis,sous){return '<div class="a2-tk a2-st '+cls+'"><i class="a2-tk-i">'+a2Ico(ic)+'</i><dt>'+lib+'</dt><dd>'+val+'</dd>'+vis+(sous?'<span>'+sous+'</span>':'')+'</div>'};
  var cpt=function(v){return '<b class="a2-nb" data-v="'+v+'">'+a2M(v,true)+'</b>'};
  var stats=n?'<dl class="a2-se-tks">'
      +'<div class="a2-tk a2-st reu'+(tg>=.5?' vert':' rouge')+'"><i class="a2-tk-i">'+a2Ico('cible')+'</i><dt>Gagnantes</dt>'
        +'<dd class="a2-st-r"><svg viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="'+R+'" class="f"/><circle cx="36" cy="36" r="'+R+'" class="v" stroke-dasharray="'+(C*tg).toFixed(1)+' '+C.toFixed(1)+'" transform="rotate(-90 36 36)"/></svg><b>'+Math.round(tg*100)+' %</b></dd>'
        +'<span>'+g+' sur '+a2Plur(n,'séance')+'</span></div>'
      +carte(tot<0?'rouge':'vert','roi','Net',cpt(tot),spark,'sur '+a2Plur(n,'séance'))
      +carte(signe<0?'rouge':'vert','flamme','Série en cours',serie?a2Plur(serie,signe>0?'verte':'rouge'):'—','<span class="a2-se-pips" aria-hidden="true">'+S.slice(-14).map(function(x,k){return '<i class="'+(x.v>0?'p':x.v<0?'n':'')+'" style="--k:'+k+'"></i>'}).join('')+'</span>','')
      +carte('vert','eclair','Meilleure',cpt(best.v),'<i class="a2-tk-j"><u style="--w:'+(Math.abs(best.v)/mxv*100).toFixed(1)+'%"></u></i>',a2Jour(best.iso))
      +carte(pire.v<0?'rouge':'vert','cal','Pire',cpt(pire.v),'<i class="a2-tk-j"><u style="--w:'+(Math.abs(pire.v)/mxv*100).toFixed(1)+'%"></u></i>',a2Jour(pire.iso))
    +'</dl>':'';
  var derniers=n?'<div class="a2-se-l"><h3>Les dernières</h3>'+S.slice(-5).reverse().map(function(s){
      return '<div class="a2-se-r '+(s.v<0?'neg':'pos')+'"><span class="a2-se-d">'+a2Jour(s.iso)+'</span><span class="a2-se-m">'+a2Plur(s.n,'compte')+(s.t?' · '+a2Plur(s.t,'trade'):'')+'</span>'
        +'<span class="a2-se-v '+(s.v<0?'neg':'pos')+'">'+a2M(s.v,true)+'</span></div>'}).join('')+'</div>':'';
  return '<section class="a2-s a2-seances" aria-labelledby="a2-se-t">'
    +'<header class="a2-h"><div><h2 id="a2-se-t">Tes séances</h2><p>Les 30 dernières, tous comptes confondus.</p></div></header>'
    +(n?stats+'<div class="a2-se-c"><div class="a2-se-gr" data-carre>'+graphe+'</div>'+derniers+'</div>'
      :'<div class="a2-vide">'+a2Ico('cible')+'<b>Pas encore de séance</b><span>Importe un CSV Tradovate sur la fiche d’un compte, ou ajoute une séance à la main.</span></div>')
    +'</section>';
}

/* ─── 5. Le mois, en grand : le calendrier lui-même (kalAccueil) ─── */
function a2MoisHTML(){
  return '<section class="a2-s a2-mois-s" aria-label="Le calendrier du mois"><div class="kal kal-acc" id="kal-home" data-casse="non"></div></section>';
}

/* ─── 6. Tes objectifs : la semaine et le mois en cours, seulement s'il y en a ───
   Le langage du reste de l'accueil (choix de l'utilisateur : « un truc exceptionnel ») :
   - un pupitre (sol en perspective, halo qui suit la souris, mot géant en contour) avec une
     plaque par période : son cadran — 48 crans qui s'allument jusqu'à l'avancement (objBilan),
     l'anneau intérieur du temps écoulé —, son état, ses séances en crans et sa série de
     périodes gagnées (objSerie, les huit dernières en pastilles) ;
   - une carte par objectif en instrument de bord : logo de la firme ou icône de la mesure,
     cadran avec le repère du rythme, valeur / cible qui comptent, état en pastille (objEtat),
     courbe du cumul jour par jour avec la ligne du rythme et la cible, bande de deux
     instruments (ce qui reste, ce que ça demande par séance ou le rythme actuel).
   Vert = gagné ou en avance, rouge = en retard ou manqué, argent = en cours. Pas d'or.
   Un clic ouvre l'objectif dans la page Objectifs (objAller : la carte s'y allume).
   Les mesures sont celles de la page (objectifs.js, et goalValue / goalSeries d'index.html) :
   l'accueil ne recalcule rien, les deux ne peuvent pas diverger.
   L'arrivée s'anime quand on voit le bloc (il vit en bas de l'accueil) : à chaque venue sur
   l'accueil (window.a2oEntree, posé par switchView), pas à chaque enregistrement. */
var A2O={vu:0,obs:null,ro:null};
function a2oIco(k){return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+((typeof OBJ_ICO!=='undefined'&&OBJ_ICO[k])||A2_ICO[k]||'')+'</svg>'}
function a2oCalme(){return document.documentElement.classList.contains('v2-calme')||!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}
function a2oJour(iso){return iso?objJour(iso,{weekday:'short',day:'numeric'}):'—'}
// L'état d'un objectif en trois couleurs : ok / av (vert), re / mal (rouge), cours (argent) ; p = ordre d'affichage.
function a2oEtat(E){
  var st=E.st;
  if(st==='atteint')return {c:'ok',l:objStLib(E)||'Atteint',p:4};
  if(st==='tenu')return {c:'ok',l:'Plafond tenu',p:4};
  if(st==='depasse')return {c:'mal',l:'Plafond dépassé',p:0};
  if(st==='manque')return {c:'mal',l:'Manqué',p:0};
  if(st==='retard')return {c:'re',l:E.bas?'Au-dessus du rythme':'En retard sur le rythme',p:0};
  if(st==='avance')return !E.bas&&E.val>E.att+1e-9?{c:'av',l:'En avance sur le rythme',p:3}:{c:'cours',l:E.bas?'Dans les clous':'Dans le rythme',p:2};
  if(st==='acible')return {c:'cours',l:'Cible à fixer',p:1};
  return {c:'cours',l:'À venir',p:2};
}
// Une période en cours : ses objectifs (ceux d'autrefois, sans période ni sens, lus comme la page les lira),
// leurs états — ceux qui demandent un geste d'abord —, son bilan, sa série et son état d'ensemble.
function a2oPeriode(per,data){
  var k=objCleAuj(per), L=[];
  (data.goals||[]).forEach(function(g){
    if(!g||g.period!==per||(g.periodKey||k)!==k)return;
    L.push(g.periodKey&&g.dir?g:Object.assign({},g,{periodKey:k,dir:g.dir||goalSrc(g.source).dir}));
  });
  var P={per:per,k:k,sem:per==='week',n:L.length,R:periodRange(per,k),jours:periodDays(per,k)};
  if(!P.n)return P;
  var b=P.b=objBilan(per,k,L);
  P.E=b.E.map(function(E,i){E.et=a2oEtat(E);E.i=i;return E}).sort(function(x,y){return x.et.p-y.et.p||x.i-y.i});
  P.serie=objSerie(per,data.goals);
  var tous=P.E.every(function(E){return E.et.c==='ok'||E.et.c==='av'});
  P.et=b.etat==='reussi'?{c:'ok',l:P.sem?'Semaine gagnée':'Mois gagné'}
    :b.passe?(b.ok?{c:'cours',l:P.sem?'Partielle':'Partiel'}:{c:'mal',l:P.sem?'Manquée':'Manqué'})
    :b.retard+b.mal?{c:'re',l:'À rattraper'}
    :tous?{c:'av',l:'En avance'}:{c:'cours',l:'En bonne voie'};
  return P;
}
/* Un cadran : 48 crans qui s'allument jusqu'à l'avancement, l'anneau et son point de tête ; pour une
   période, l'anneau intérieur du temps écoulé ; pour un objectif, le repère du rythme sur l'anneau. */
function a2oCadran(prog,o){
  o=o||{};prog=Math.max(0,Math.min(1,Number(prog)||0));
  var N=48, on=Math.round(prog*N), crans='', pi=Math.PI;
  var pt=function(r,q){var a=q*pi*2-pi/2;return [(80+r*Math.cos(a)).toFixed(2),(80+r*Math.sin(a)).toFixed(2)]};
  for(var t=0;t<N;t++){var maj=t%12===0, p1=pt(76,t/N), p2=pt(maj?67:70,t/N);
    crans+='<line class="'+(t<on?'on':'')+(maj?' maj':'')+'" style="--k:'+t+'" x1="'+p1[0]+'" y1="'+p1[1]+'" x2="'+p2[0]+'" y2="'+p2[1]+'"/>'}
  var p=prog*100, tete=pt(60,prog), s='<svg class="a2o-an" viewBox="0 0 160 160" aria-hidden="true"><g class="cr">'+crans+'</g>'
    +'<circle cx="80" cy="80" r="60" class="f"/>'
    +(p>0?'<circle cx="80" cy="80" r="60" class="v" pathLength="100" stroke-dasharray="'+p.toFixed(1)+' 100" transform="rotate(-90 80 80)"/>'
      +'<circle class="pt" cx="'+tete[0]+'" cy="'+tete[1]+'" r="4.2"/>':'');
  if(o.temps!=null){var tm=Math.max(0,Math.min(1,o.temps)), tp=pt(50,tm);
    s+='<circle cx="80" cy="80" r="50" class="tf"/>'
      +(tm>0?'<circle cx="80" cy="80" r="50" class="tv" pathLength="100" stroke-dasharray="'+(tm*100).toFixed(1)+' 100" transform="rotate(-90 80 80)"/>':'')
      +'<circle class="tp" cx="'+tp[0]+'" cy="'+tp[1]+'" r="2.6"/>'}
  if(o.rep!=null){var r1=pt(53,o.rep), r2=pt(67,o.rep);s+='<line class="rp" x1="'+r1[0]+'" y1="'+r1[1]+'" x2="'+r2[0]+'" y2="'+r2[1]+'"/>'}
  return s+'</svg>';
}
function a2ObjectifsHTML(data){
  if(typeof objEtat!=='function'||typeof periodKey!=='function')return '';
  data=data||getUserData()||{};
  var Wk=a2oPeriode('week',data), Mo=a2oPeriode('month',data), n=Wk.n+Mo.n;
  if(!n)return '';
  var som=function(c){return (Wk.b?Wk.b[c]:0)+(Mo.b?Mo.b[c]:0)}, ok=som('ok'), ret=som('retard'), mal=som('mal');
  var tousE=(Wk.E||[]).concat(Mo.E||[]), dep=tousE.filter(function(x){return x.st==='depasse'}).length, man=mal-dep;
  var att=ok+' atteint'+(ok>1?'s':'')+' sur '+n;
  var phrase=ok===n?'Tout est atteint : '+(Wk.n&&Mo.n?'ta semaine et ton mois sont gagnés.':Wk.n?'ta semaine est gagnée.':'ton mois est gagné.')
    :!ret&&!mal?'Tu tiens le cap : '+att+', aucun en retard.'
    :att+(ret?' · '+ret+' en retard sur le rythme':'')+(man?' · '+man+' manqué'+(man>1?'s':''):'')+(dep?' · '+a2Plur(dep,'plafond dépassé','plafonds dépassés'):'')+'.';
  // Le sol prend la couleur de l'ensemble : vert si tout est gagné ou en avance, rouge s'il y a du retard.
  var E=tousE;
  var t=E.some(function(x){return x.et.c==='re'||x.et.c==='mal'})?'242,85,90':E.every(function(x){return x.et.c==='ok'||x.et.c==='av'})?'75,224,138':'255,255,255';
  return '<section class="a2-s a2o" aria-labelledby="a2-ob-t" data-carre style="--t:'+t+'">'
    +'<div class="a2o-haut a2o-u">'
      +'<span class="a2o-fond" aria-hidden="true"><i class="sol"></i><i class="halo"></i><i class="rayon"></i></span>'
      +'<span class="a2o-mot" aria-hidden="true">Objectifs</span>'
      +'<header class="a2-h"><div><h2 id="a2-ob-t">Tes objectifs <span class="a2-n">'+n+'</span></h2><p>'+a2E(phrase)+'</p></div>'
        +'<div class="a2-h-d"><button type="button" class="a2-btn a2o-tout" onclick="a2oTout()">Tout voir'+a2Ico('fleche')+'</button></div></header>'
      +'<div class="a2o-pup">'+a2oPlaqueHTML(Wk,data)+a2oPlaqueHTML(Mo,data)+'</div>'
    +'</div>'
    +a2oGroupeHTML(Wk)+a2oGroupeHTML(Mo)
  +'</section>';
}
/* La plaque d'une période : son cadran, son état, ses séances en crans, sa série. */
function a2oPlaqueHTML(P,data){
  var sem=P.sem, per=P.per, k=P.k, auj=a2Auj(), J=P.jours;
  var nom=sem?'Cette semaine':'Ce mois-ci';
  var d0=new Date(P.R.from+'T12:00:00'), d1=new Date(P.R.to+'T12:00:00');
  var chip=sem?'S'+isoWeekNo(k):A2_MOIS_L[d0.getMonth()].charAt(0).toUpperCase()+A2_MOIS_L[d0.getMonth()].slice(1);
  var dates=sem?'Du '+d0.getDate()+(d0.getMonth()===d1.getMonth()?'':' '+A2_MOIS[d0.getMonth()])+' au '+d1.getDate()+' '+A2_MOIS[d1.getMonth()]
    :'Du 1er au '+d1.getDate()+' '+A2_MOIS[d1.getMonth()];
  if(!P.n){
    return '<button type="button" class="a2o-p vide" onclick="a2oPeriodeOuvrir(\''+per+'\')" aria-label="'+a2E(nom+' : aucun objectif. Fixer le cap dans Objectifs.')+'">'
      +'<span class="a2o-p-g">'+a2oCadran(0)+'<span class="a2o-p-c"><span class="a2o-vi">'+a2oIco('cible')+'</span></span></span>'
      +'<span class="a2o-p-d"><span class="a2o-p-t"><span class="a2o-p-tn"><b>'+nom+'</b><i class="a2o-chip">'+chip+'</i></span></span><span class="a2o-p-s">'+dates+'</span>'
        +'<span class="a2o-p-v">Rien de fixé '+(sem?'cette semaine':'ce mois-ci')+' : trois suggestions t’attendent, tirées de ce que tu fais vraiment.</span>'
        +'<span class="a2o-go">Fixer le cap '+(sem?'de la semaine':'du mois')+a2Ico('fleche')+'</span></span></button>';
  }
  var b=P.b, et=P.et, pct=Math.round(b.prog*100), atteints=b.ok+'/'+b.n+' atteint'+(b.ok>1?'s':'');
  var avant=J.filter(function(d){return d<auj}).length, reste=J.filter(function(d){return d>=auj}).length, tot=J.length;
  var temps=b.passe?1:tot?avant/tot:0;
  // Les séances de la période : passées, aujourd'hui, à venir (un mois marque le début de chaque semaine).
  var crans=J.map(function(d,i){
    var c=(b.passe||d<auj?'p':d===auj?'a':'')+(!sem&&i&&new Date(d+'T12:00:00').getDay()===1?' s':'');
    return '<i'+(c?' class="'+c.trim()+'"':'')+' style="--q:'+i+'"></i>';
  }).join('');
  var lettres=sem?'<span class="a2o-cr-j">'+J.map(function(d){return '<b'+(d===auj&&!b.passe?' class="a"':'')+'>'+['D','L','M','M','J','V','S'][new Date(d+'T12:00:00').getDay()]+'</b>'}).join('')+'</span>':'';
  var crL=b.passe?(sem?'semaine close':'mois clos'):!reste?'plus de séance':reste===1&&J.indexOf(auj)>=0?'dernière séance aujourd’hui':reste+' restante'+(reste>1?'s':'')+' sur '+tot;
  // La série : les périodes gagnées d'affilée, et les huit dernières en pastilles (la dernière est celle-ci).
  var pips='';
  for(var i=7;i>=0;i--){var e=i?objBilan(per,objDecale(per,k,-i),data.goals).etat:(b.etat==='reussi'?'reussi':b.passe?b.etat:'encours');
    pips+='<i class="'+e+'" style="--q:'+(7-i)+'"></i>'}
  var sL=P.serie?a2Plur(P.serie,sem?'semaine gagnée':'mois gagné',sem?'semaines gagnées':'mois gagnés'):'à allumer';
  var tip=a2Tip('<div class="a2-tt-h"><b>'+nom+'</b></div><div>Avancement moyen de '+a2Plur(b.n,'objectif')+' : '+pct+' %, '+b.ok+' atteint'+(b.ok>1?'s':'')+'.</div>'
    +'<div>Anneau intérieur : le temps, '+a2Plur(avant,'séance passée','séances passées')+' sur '+tot+'.</div>'
    +'<em>La série compte les '+(sem?'semaines':'mois')+' où tout a été atteint, d’affilée. Un clic ouvre '+(sem?'la semaine':'le mois')+'.</em>');
  return '<button type="button" class="a2o-p '+et.c+(P.serie?' chaud':'')+'" onclick="a2oPeriodeOuvrir(\''+per+'\')"'+tip
      +' aria-label="'+a2E(nom+' : '+pct+' %, '+a2Plur(b.ok,'objectif atteint','objectifs atteints')+' sur '+b.n+', '+et.l.toLowerCase()+'. Ouvrir dans Objectifs.')+'">'
    +'<span class="a2o-p-g">'+a2oCadran(b.prog,{temps:temps})
      +'<span class="a2o-p-c"><b><span class="a2o-nb" data-v="'+pct+'">'+pct+'</span><i>%</i></b><em>'+atteints+'</em></span></span>'
    +'<span class="a2o-p-d">'
      +'<span class="a2o-p-t"><span class="a2o-p-tn"><b>'+nom+'</b><i class="a2o-chip">'+chip+'</i></span><span class="a2o-st '+et.c+'">'+(et.c==='ok'?a2oIco('ok'):'')+et.l+'</span></span>'
      +'<span class="a2o-p-s">'+dates+'<i class="a2o-p-at"> · '+atteints+'</i></span>'
      +'<span class="a2o-k"><span class="a2o-k-h"><em>Séances</em><b>'+crL+'</b></span><span class="a2o-cr'+(sem?' sem':'')+'">'+crans+'</span>'+lettres+'</span>'
      +'<span class="a2o-k"><span class="a2o-k-h"><em>Série</em><b>'+sL+'</b></span><span class="a2o-se">'+a2oIco('flamme')+pips+'</span></span>'
    +'</span></button>';
}
/* Les objectifs d'une période : une carte chacun (7 au plus), puis « Ajouter » quand la rangée est courte. */
function a2oGroupeHTML(P){
  if(!P.n)return '';
  var per=P.per, MAX=7, l=P.E.slice(0,MAX);
  var cartes=l.map(function(E,i){return a2oCarteHTML(E,i,P)}).join('');
  if(P.E.length>MAX)cartes+='<button type="button" class="a2o-c plus a2o-u" onclick="a2oPeriodeOuvrir(\''+per+'\')"><b>+ '+(P.E.length-MAX)+'</b><span>Voir tous les objectifs'+a2Ico('fleche')+'</span></button>';
  else if(l.length<4&&!P.b.passe)cartes+='<button type="button" class="a2o-c ajout a2o-u" onclick="a2oAjouter(\''+per+'\')"><span class="a2o-plus">'+a2Ico('plus')+'</span><b>Ajouter un objectif</b><span>'+(P.sem?'À ta semaine':'À ton mois')+', depuis la bibliothèque</span></button>';
  return '<div class="a2o-g" data-per="'+per+'"><h3 class="a2o-gt"><b>'+(P.sem?'Cette semaine':'Ce mois-ci')+'</b><span class="a2-n">'+P.n+'</span><i aria-hidden="true"></i></h3>'
    +'<div class="a2o-cs" data-carre>'+cartes+'</div></div>';
}
/* Une carte : la mesure, le cadran et le repère du rythme, la valeur, l'état, la courbe, la bande. */
function a2oCarteHTML(E,i,P){
  var g=E.g, src=E.src, et=E.et, f=function(v){return objF(src,v)}, tgt=E.tgt;
  var fn=g.firm?objFirmeNom(g.firm):'', lg=fn&&typeof fLogo==='function'?fLogo(fn,'a2-lg'):'';
  var logo=lg?'<span class="a2o-lg">'+lg+'</span>':'<span class="a2o-lg ic">'+a2oIco(OBJ_SRC_ICO[g.source]||'drapeau')+'</span>';
  var pct=tgt>0?E.val/tgt:0, nom=g.label||src.name;
  // Le repère du rythme : là où il faudrait en être aujourd'hui (pour un plafond, ce qu'il autorise à ce jour).
  var rep=null;
  if(tgt>0&&src.kind!=='stock'&&!E.passe&&!E.futur&&!E.ok&&!E.mal&&E.tot){rep=E.bas?Math.min(1,(E.avant+1)/E.tot):E.avant/E.tot;if(!(rep>0))rep=null}
  var dit=function(a,b){var n=function(x){return String(x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')};return n(a).indexOf(n(b))>=0};
  var portee=[dit(nom,src.name)?'':src.name,fn,Number(g.size)?'$'+(g.size/1000)+'K':''].filter(Boolean).join(' · ')||(E.bas?'Plafond':'Objectif')+(P.sem?' de la semaine':' du mois');
  var mot=P.sem?'S'+isoWeekNo(P.k):A2_MOIS[+P.k.slice(5,7)-1].replace('.','').toUpperCase();
  var dollars=src.unit==='$', parS=src.unit==='$'||src.kind==='log';
  var tip=a2Tip('<div class="a2-tt-h">'+lg+'<b>'+a2E(nom)+'</b></div>'
    +'<div>'+a2E(src.name+(fn?' chez '+fn:'')+(Number(g.size)?' en $'+(g.size/1000)+'K':''))+(src.kind==='stock'?', comptés à l’instant':src.kind==='log'?', saisis à la main':', cumulés '+(P.sem?'sur la semaine':'sur le mois'))+'.</div>'
    +(rep!=null?'<div>Le repère du rythme : '+(parS?(E.bas?'au plus ':'')+objFr(src,E.att)+' à ce jour':'là où tu devrais en être aujourd’hui')+'.</div>':'')
    +'<em>Ouvrir dans Objectifs</em>');
  var aria=nom+' : '+f(E.val)+(tgt>0?(E.bas?', plafond ':' sur ')+f(tgt):'')+', '+et.l.toLowerCase()+'. Ouvrir dans Objectifs.';
  return '<button type="button" class="a2o-c a2o-u '+et.c+'" data-goal="'+a2E(g.id)+'" onclick="a2oOuvrir(\''+P.per+'\',\''+P.k+'\',this.dataset.goal)"'+tip+' aria-label="'+a2E(aria)+'">'
    +'<span class="a2o-c-dec" aria-hidden="true"><i class="a2o-c-mot">'+a2E(mot)+'</i><i class="a2o-c-spot"></i></span>'
    +'<span class="a2o-c-h">'+logo+'<span class="a2o-c-n"><b>'+a2E(nom)+'</b><em>'+a2E(portee)+'</em></span></span>'
    +'<span class="a2o-c-e"><span class="a2o-st '+et.c+'">'+(et.c==='ok'?a2oIco('ok'):'')+a2E(et.l)+'</span><i class="a2o-pc">'+(tgt>0?Math.max(0,Math.round(pct*100))+' %':'—')+'</i></span>'
    +'<span class="a2o-c-g">'+a2oCadran(pct,{rep:rep})
      +'<span class="a2o-c-c"><b class="a2o-nb'+(f(E.val).length>7?' long':'')+(E.val<0?' neg':'')+'" data-v="'+(Number(E.val)||0)+'"'+(dollars?' data-f="$"':'')+'>'+f(E.val)+'</b><em>'+(tgt>0?(E.bas?'plafond ':'sur ')+f(tgt):'cible à fixer')+'</em></span></span>'
    +a2oCourbeHTML(E)
    +a2oBandeHTML(E)
  +'</button>';
}
/* La courbe : le cumul jour par jour depuis zéro, la ligne du rythme, la cible, aujourd'hui marqué.
   Une mesure comptée à l'instant (financés, comptes en cours) n'a pas de cumul : des crans. */
function a2oCourbeHTML(E){
  var g=E.g, src=E.src, tgt=E.tgt;
  if(src.kind==='stock'){
    var nS=tgt>0&&tgt<=16?tgt:0, seg='';
    if(nS)for(var s=0;s<nS;s++)seg+='<i class="'+(s<E.val?'on':'')+'" style="--q:'+s+'"></i>';
    else seg='<u style="--w:'+(tgt>0?Math.min(100,E.val/tgt*100):0).toFixed(1)+'%"></u>';
    return '<span class="a2o-sk stock"><span class="a2o-seg'+(nS?'':' barre')+'">'+seg+'</span><em>Compté à l’instant</em></span>';
  }
  var S=goalSeries(g), keys=Object.keys(S).sort(), n=keys.length, auj=a2Auj();
  if(!n)return '<span class="a2o-sk vide">Pas de séance sur la période</span>';
  var cum=[], c=0;keys.forEach(function(k){c+=Number(S[k])||0;cum.push(c)});
  var vis=keys.filter(function(k){return k<=auj}).length, W=200, H=36, mx=Math.max(tgt,0), mn=0;
  cum.slice(0,vis).forEach(function(v){if(v>mx)mx=v;if(v<mn)mn=v});
  if(mx===mn)mx=mn+1;
  mx+=(mx-mn)*.08;
  var y=function(v){return 3+(H-6)*(mx-v)/(mx-mn)}, x=function(j){return (j+1)/n*W};
  var pts=[[0,y(0)]];for(var j=0;j<vis;j++)pts.push([x(j),y(cum[j])]);
  var d=pts.map(function(q,m){return (m?'L':'M')+q[0].toFixed(1)+' '+q[1].toFixed(1)}).join(' ');
  var ia=keys.indexOf(auj), der=pts[pts.length-1];
  return '<span class="a2o-sk"><svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" aria-hidden="true">'
      +(mn<0?'<line class="z" x1="0" x2="'+W+'" y1="'+y(0).toFixed(1)+'" y2="'+y(0).toFixed(1)+'"/>':'')
      +(tgt>0?'<line class="cb" x1="0" x2="'+W+'" y1="'+y(tgt).toFixed(1)+'" y2="'+y(tgt).toFixed(1)+'"/>'
        +'<line class="ry" x1="0" y1="'+y(0).toFixed(1)+'" x2="'+W+'" y2="'+y(tgt).toFixed(1)+'"/>':'')
      +(ia>=0&&!E.passe?'<line class="aj" x1="'+x(ia).toFixed(1)+'" x2="'+x(ia).toFixed(1)+'" y1="0" y2="'+H+'"/>':'')
      +(vis?'<path d="'+d+'" pathLength="1"/>':'')
    +'</svg>'+(vis?'<i class="a2o-pt" style="left:'+(der[0]/W*100).toFixed(2)+'%;top:'+(der[1]/H*100).toFixed(2)+'%"></i>':'')+'</span>';
}
// Le jour où le cumul a franchi la cible.
function a2oAtteintLe(E){
  var S=goalSeries(E.g), c=0, k=Object.keys(S).sort();
  for(var i=0;i<k.length;i++){c+=Number(S[k[i]])||0;if(c>=E.tgt)return a2oJour(k[i])}
  return '';
}
/* La bande : ce qui reste (la marge d'un plafond, ce qui dépasse la cible), puis ce que ça demande par séance,
   sinon le rythme actuel prolongé, le jour où c'est fait, ou l'échéance. */
function a2oBandeHTML(E){
  var src=E.src, f=function(v){return objF(src,v)}, tgt=E.tgt, rest=tgt-E.val, K=[], fin=E.jours[E.jours.length-1];
  if(!(tgt>0))K.push(['Cible','à fixer','']);
  else if(E.bas)K.push(E.val>tgt?['Dépassé de',f(E.val-tgt),'mal']:['Marge',f(rest),E.passe?'ok':'']);
  else K.push(E.val>=tgt?(E.val>tgt?['Au-delà','+'+f(E.val-tgt),'ok']:['Cible','atteinte','ok']):['Reste',f(rest),E.passe?'mal':'']);
  var enCours=tgt>0&&!E.passe&&!E.futur;
  if(src.kind==='stock')K.push(['Échéance',a2oJour(fin),'']);
  else if(E.ok&&!E.bas){var le=a2oAtteintLe(E);K.push(le?['Atteint le',le,'ok']:['Échéance',a2oJour(fin),''])}
  // « Par séance » : un montant, ou une saisie libre d'au moins 1 (jamais « 0,8 par séance »).
  else if(enCours&&objParSeance(src)&&E.reste>0&&rest>0&&(src.unit==='$'||rest/E.reste>=1))K.push([E.bas?'Au plus par séance':'Par séance',objFr(src,rest/E.reste),'']);
  else if(enCours&&E.avant>0&&E.val!==0&&E.st!=='depasse'){var pj=E.val/E.avant*E.tot;K.push(['Au rythme actuel',objFr(src,pj),(E.bas?pj<=tgt:pj>=tgt)?'ok':'mal'])}
  else K.push(['Échéance',a2oJour(fin),'']);
  return '<span class="a2o-c-b">'+K.map(function(x){return '<span class="a2o-ck'+(x[2]?' '+x[2]:'')+'"><em>'+x[0]+'</em><b>'+x[1]+'</b></span>'}).join('')+'</span>';
}
/* Les gestes : la page Objectifs sur la période (la carte de l'objectif s'y allume), la bibliothèque. */
function a2oOuvrir(per,k,id){if(typeof objAller==='function')objAller(per,k,id);else switchView('goals')}
function a2oPeriodeOuvrir(per){a2oOuvrir(per,objCleAuj(per))}
function a2oTout(){
  var d=getUserData()||{}, k=objCleAuj('week');
  a2oPeriodeOuvrir((d.goals||[]).some(function(g){return g&&g.period==='week'&&(g.periodKey||k)===k})?'week':'month');
}
function a2oAjouter(per){a2oPeriodeOuvrir(per);setTimeout(function(){if(typeof objCfgOuvrir==='function')objCfgOuvrir({per:per,ong:'biblio'})},80)}
/* Redessine le bloc seul (le reste de l'accueil ne bouge pas). */
function renderHomeGoals(){
  var h=document.getElementById('acc2');if(!h)return;
  var s=h.querySelector('.a2o'), html=a2ObjectifsHTML(getUserData()||{});
  if(s){if(html)s.outerHTML=html;else s.remove()}else if(html)h.insertAdjacentHTML('beforeend',html);
  a2oLier(h);
}
/* Le pupitre suit la souris ; les cartes s'inclinent vers elle, avec un projecteur. L'arrivée : chaque
   morceau (le pupitre, chaque carte) s'anime quand il paraît à l'écran — ce qui est déjà visible tout de
   suite, le reste en attendant le défilement. Rien en mouvement réduit. */
function a2oLier(h){
  var s=h&&h.querySelector('.a2o'), anime=!!window.a2oEntree||!A2O.vu;
  window.a2oEntree=0;A2O.vu=1;
  if(A2O.obs){A2O.obs.disconnect();A2O.obs=null}
  if(A2O.ro){A2O.ro.disconnect();A2O.ro=null}
  if(!s)return;
  a2oAjoutRegler(s);
  if(window.ResizeObserver){var lg=s.clientWidth;A2O.ro=new ResizeObserver(function(){if(s.clientWidth!==lg){lg=s.clientWidth;a2oAjoutRegler(s)}});A2O.ro.observe(s)}
  var calme=a2oCalme();
  if(!calme&&window.matchMedia&&matchMedia('(pointer:fine)').matches){
    var haut=s.querySelector('.a2o-haut');
    if(haut)haut.onpointermove=function(e){var q=haut.getBoundingClientRect();haut.style.setProperty('--mx',((e.clientX-q.left)/q.width).toFixed(3));haut.style.setProperty('--my',((e.clientY-q.top)/q.height).toFixed(3))};
    s.querySelectorAll('.a2o-c:not(.plus):not(.ajout)').forEach(function(c){
      c.onpointermove=function(e){var q=c.getBoundingClientRect(), px=(e.clientX-q.left)/q.width, py=(e.clientY-q.top)/q.height;
        c.style.setProperty('--px',(px*100).toFixed(1)+'%');c.style.setProperty('--py',(py*100).toFixed(1)+'%');
        c.style.setProperty('--rx',((.5-py)*7).toFixed(2)+'deg');c.style.setProperty('--ry',((px-.5)*9).toFixed(2)+'deg')};
      c.onpointerleave=function(){c.style.removeProperty('--rx');c.style.removeProperty('--ry')};
    });
  }
  if(!anime||calme||!('IntersectionObserver' in window))return;
  var U=[].slice.call(s.querySelectorAll('.a2o-u')), H=innerHeight, att=[], n=0;
  var jouer=function(u,i){u.style.setProperty('--a2o-d',(i*80)+'ms');u.classList.remove('a2o-att');u.classList.add('a2o-in');a2oCompter(u,i*80)};
  U.forEach(function(u){var r=u.getBoundingClientRect();if(!r.height||r.bottom<=0)return;if(r.top<H-30)jouer(u,n++);else{u.classList.add('a2o-att');att.push(u)}});
  if(!att.length)return;
  A2O.obs=new IntersectionObserver(function(es,ob){var k=0;es.forEach(function(en){if(!en.isIntersecting)return;ob.unobserve(en.target);jouer(en.target,k++)})},{threshold:0,rootMargin:'0px 0px -30px 0px'});
  att.forEach(function(u){A2O.obs.observe(u)});
}
/* « Ajouter un objectif » complète une rangée de cartes, il n'en ouvre jamais une à lui seul (ni au téléphone,
   où chaque carte a sa rangée : « Tout voir » y mène). */
function a2oAjoutRegler(s){
  s.querySelectorAll('.a2o-cs').forEach(function(g){
    var aj=g.querySelector('.a2o-c.ajout');if(!aj)return;
    var cols=getComputedStyle(g).gridTemplateColumns.split(' ').filter(Boolean).length||1;
    aj.classList.toggle('a2o-sans',g.querySelectorAll('.a2o-c:not(.ajout)').length%cols===0);
  });
}
/* Les chiffres montent de 0 à leur valeur (le texte final est celui du rendu). */
function a2oCompter(u,del){
  u.querySelectorAll('.a2o-nb[data-v]').forEach(function(el){
    var v=Number(el.getAttribute('data-v'))||0, fin=el.textContent, dol=el.getAttribute('data-f')==='$', t0=0;
    if(!v)return;
    var ecrit=function(x){el.textContent=dol?objM(x):x.toLocaleString('fr-FR')};
    var pas=function(t){if(!t0)t0=t;var q=Math.min(1,(t-t0)/1100), e=1-Math.pow(1-q,4);if(q<1)ecrit(Math.round(v*e));else el.textContent=fin;if(q<1&&el.isConnected)requestAnimationFrame(pas)};
    ecrit(0);setTimeout(function(){requestAnimationFrame(pas)},del||0);
  });
}

/* ─── Les bulles ─── */
function a2Brancher(h){
  if(h._a2b)return;h._a2b=1;
  var tip=document.createElement('div');tip.className='a2-tt';tip.setAttribute('role','tooltip');tip.setAttribute('data-casse','non');document.body.appendChild(tip);
  var cur=null;
  function place(e){
    var r=tip.getBoundingClientRect(), x=e.clientX+14, y=e.clientY-r.height-12;
    if(x+r.width>innerWidth-8)x=e.clientX-r.width-14;
    if(y<8)y=e.clientY+18;
    tip.style.transform='translate('+Math.max(8,x)+'px,'+y+'px)';
  }
  h.addEventListener('mousemove',function(e){
    var el=e.target.closest&&e.target.closest('[data-a2]');
    if(!el||!h.contains(el)){if(cur){cur=null;tip.classList.remove('on')}return}
    if(el!==cur){cur=el;tip.innerHTML=A2_TIPS[+el.getAttribute('data-a2')]||'';tip.classList.add('on')}
    place(e);
  });
  h.addEventListener('mouseleave',function(){cur=null;tip.classList.remove('on')});
  // Au doigt, pas de survol : un toucher montre la bulle au-dessus de l'élément, un autre la retire.
  var minuteur=0;
  h.addEventListener('pointerdown',function(e){
    if(e.pointerType==='mouse')return;
    var el=e.target.closest&&e.target.closest('[data-a2]');
    if(!el||!h.contains(el)||el.closest('button')){cur=null;tip.classList.remove('on');return}
    cur=el;tip.innerHTML=A2_TIPS[+el.getAttribute('data-a2')]||'';tip.classList.add('on');
    var r=el.getBoundingClientRect();place({clientX:Math.min(innerWidth-20,r.left+r.width/2),clientY:r.top});
    clearTimeout(minuteur);minuteur=setTimeout(function(){if(cur===el){cur=null;tip.classList.remove('on')}},3200);
  });
  document.addEventListener('scroll',function(){if(cur){cur=null;tip.classList.remove('on')}},true);
}

/* ─── La phrase du jour, dans le bandeau « Bonjour » ───
   De la motivation pour la vie en général, pas seulement pour le trading :
   des citations (auteur vérifiable, sinon elles n'y sont pas) et des phrases
   sans auteur. Une par jour de Paris, la même toute la journée, dans un ordre
   mélangé ; toutes passent avant qu'une revienne. */
var A2_PHRASES=[
  ['La seule façon de faire du bon travail, c’est d’aimer ce que vous faites.','Steve Jobs'],
  ['Votre temps est limité, ne le gâchez pas à vivre la vie de quelqu’un d’autre.','Steve Jobs'],
  ['Restez affamés, restez fous.','Steve Jobs'],
  ['Ce n’est pas parce que les choses sont difficiles que nous n’osons pas, c’est parce que nous n’osons pas qu’elles sont difficiles.','Sénèque'],
  ['Il n’y a pas de vent favorable pour celui qui ne sait pas où il va.','Sénèque'],
  ['La vie, c’est comme une bicyclette : il faut avancer pour ne pas perdre l’équilibre.','Albert Einstein'],
  ['Le génie, c’est un pour cent d’inspiration et quatre-vingt-dix-neuf pour cent de transpiration.','Thomas Edison'],
  ['Tu rates cent pour cent des tirs que tu ne tentes pas.','Wayne Gretzky'],
  ['J’ai échoué encore et encore dans ma vie. Et c’est pour ça que je réussis.','Michael Jordan'],
  ['Le meilleur moment pour planter un arbre, c’était il y a vingt ans. Le deuxième meilleur moment, c’est maintenant.','Proverbe chinois'],
  ['Un voyage de mille lieues commence toujours par un premier pas.','Lao Tseu'],
  ['La discipline est le pont entre les objectifs et leur accomplissement.','Jim Rohn'],
  ['Ce qui ne me tue pas me rend plus fort.','Friedrich Nietzsche'],
  ['Deviens qui tu es.','Friedrich Nietzsche'],
  ['Le travail bat le talent quand le talent ne travaille pas.','Tim Notke'],
  ['Agis comme s’il était impossible d’échouer.','Dorothea Brande'],
  ['Vise la lune : même si tu la manques, tu atterriras parmi les étoiles.','Les Brown'],
  ['Ce n’est pas la montagne que nous conquérons, mais nous-mêmes.','Edmund Hillary'],
  ['La chance ne sourit qu’aux esprits préparés.','Louis Pasteur'],
  ['Le pessimiste se plaint du vent, l’optimiste espère qu’il va changer, le réaliste ajuste ses voiles.','William Arthur Ward'],
  ['Rêve comme si tu allais vivre éternellement, vis comme si tu allais mourir aujourd’hui.','James Dean'],
  ['Le seul endroit où le succès vient avant le travail, c’est le dictionnaire.','Vidal Sassoon'],
  ['Il n’est pas nécessaire d’espérer pour entreprendre, ni de réussir pour persévérer.','Guillaume d’Orange'],
  ['Exige beaucoup de toi-même et attends peu des autres.','Confucius'],
  ['Le bonheur n’est pas quelque chose de tout fait. Il vient de tes propres actions.','Dalaï-Lama'],
  ['Fais ce que tu peux, avec ce que tu as, là où tu es.','Theodore Roosevelt'],
  ['Le plus grand risque, c’est de ne prendre aucun risque.','Mark Zuckerberg'],
  ['La persévérance rend l’impossible possible, le possible probable et le probable certain.','Robert Half'],
  ['Le talent gagne des matchs, mais l’esprit d’équipe et l’intelligence gagnent des championnats.','Michael Jordan'],
  ['L’avenir appartient à ceux qui se lèvent tôt.','Proverbe'],
  ['Petit à petit, l’oiseau fait son nid.','Proverbe'],
  ['La victoire appartient au plus persévérant.','Napoléon Bonaparte'],
  ['On ne voit bien qu’avec le cœur. L’essentiel est invisible pour les yeux.','Antoine de Saint-Exupéry'],
  ['Le succès, c’est la somme de petits efforts répétés jour après jour.','Robert Collier'],
  ['Ne compte pas les jours, fais que les jours comptent.','Mohamed Ali'],
  ['Je déteste chaque minute d’entraînement, mais je me dis : ne lâche pas, souffre maintenant et vis le reste de ta vie en champion.','Mohamed Ali'],
  ['Celui qui n’a jamais commis d’erreur n’a jamais tenté quelque chose de nouveau.',''],
  ['La créativité, c’est l’intelligence qui s’amuse.',''],
  ['Quoi que tu rêves d’entreprendre, commence-le. L’audace a du génie, de la puissance et de la magie.',''],
  ['Ils ne savaient pas que c’était impossible, alors ils l’ont fait.',''],
  ['Tu es plus courageux que tu ne le crois, plus fort que tu n’en as l’air et plus intelligent que tu ne le penses.',''],
  ['Aujourd’hui est une page blanche. Écris-la bien.',''],
  ['Ce que tu fais chaque jour compte plus que ce que tu fais de temps en temps.',''],
  ['Commence là où tu es. Utilise ce que tu as. Fais ce que tu peux.',''],
  ['Les grandes choses ne naissent jamais dans la zone de confort.',''],
  ['La motivation te fait démarrer, l’habitude te fait continuer.',''],
  ['Un jour ou jour un. C’est toi qui décides.',''],
  ['Sois fier de chaque pas, même petit : il t’emmène quelque part.',''],
  ['Ton futur toi te remerciera pour ce que tu fais aujourd’hui.',''],
  ['Tomber fait partie du chemin. Rester à terre, non.',''],
  ['La constance transforme l’ordinaire en extraordinaire.',''],
  ['Ne cherche pas le moment parfait. Prends le moment et rends-le parfait.',''],
  ['Le doute tue plus de rêves que l’échec.',''],
  ['Fais-le avec passion, ou pas du tout.',''],
  ['La seule personne à dépasser, c’est celle que tu étais hier.',''],
  ['Ce qui est difficile aujourd’hui sera ta force demain.',''],
  ['Rien ne change si tu ne changes rien.',''],
  ['Les rêves ne marchent que si toi tu marches.',''],
  ['Prends soin de ton énergie : c’est elle qui construit tout le reste.',''],
  ['Le calme est une force, pas une faiblesse.',''],
  ['Un pas en avant, même petit, reste un pas en avant.',''],
  ['Travaille en silence, laisse les résultats faire du bruit.',''],
  ['Ta patience d’aujourd’hui est ta liberté de demain.',''],
  ['La réussite n’est pas une ligne droite. Garde le cap.',''],
  ['Crois en toi assez fort pour que les autres finissent par y croire aussi.',''],
  ['Les excuses ne construisent rien. Les efforts, si.',''],
  ['Chaque matin, tu as deux choix : continuer à rêver ou te lever pour réaliser tes rêves.',''],
  ['Sois exigeant avec toi-même, et bienveillant aussi.',''],
  ['Le chemin compte autant que la destination.',''],
  ['Mieux vaut fait que parfait.',''],
  ['Il n’y a pas d’ascenseur vers le succès. Il faut prendre les escaliers.',''],
  ['L’échec est une leçon, pas une identité.',''],
  ['Ce que tu répètes, tu le deviens.',''],
  ['Garde la tête haute et les objectifs encore plus haut.',''],
  ['Une bonne journée commence par une décision : celle de bien la vivre.',''],
  ['Ton rythme n’a pas à ressembler à celui des autres.',''],
  ['Les petites victoires sont toujours des victoires.',''],
  ['Ose. Le pire qui puisse arriver, c’est d’apprendre quelque chose.',''],
  ['Fais aujourd’hui ce que les autres ne veulent pas faire, et tu vivras demain ce que les autres ne peuvent pas vivre.',''],
  ['Reste concentré sur ce que tu peux contrôler.',''],
  ['La gratitude transforme ce que tu as en suffisance.',''],
  ['Le courage, ce n’est pas l’absence de peur, c’est d’avancer malgré elle.',''],
  ['Chaque effort compte, même ceux que personne ne voit.',''],
  ['Si tu veux quelque chose que tu n’as jamais eu, fais quelque chose que tu n’as jamais fait.',''],
  ['Ne lâche rien : les plus belles choses arrivent souvent juste après l’envie d’abandonner.',''],
  ['Construis la vie dont tu n’auras pas besoin de t’évader.',''],
  ['Ton attitude décide de ton altitude.',''],
  ['Le meilleur investissement, c’est celui que tu fais en toi.','']
];
function a2PhraseDuJour(iso){
  iso=iso||(typeof todayISO==='function'?todayISO():new Date().toISOString().slice(0,10));
  var j=Math.floor(Date.UTC(+iso.slice(0,4),+iso.slice(5,7)-1,+iso.slice(8,10))/864e5), N=A2_PHRASES.length, k=37;
  while(a2Pgcd(k,N)!==1)k++;
  return A2_PHRASES[((j*k)%N+N)%N];
}
function a2Pgcd(a,b){while(b){var t=b;b=a%b;a=t}return a}
function a2Phrase(){
  var e=document.getElementById('home-quote');if(!e)return;
  var P=a2PhraseDuJour(), t=P[0], au=P[1];
  if(e.dataset.t===t)return;
  e.dataset.t=t;
  e.innerHTML='<span class="hq-g" aria-hidden="true">“</span>'
    +'<blockquote class="hq-t"><p>'+a2E(t)+'</p></blockquote>'
    +'<div class="hq-a"><i aria-hidden="true"></i>'+(au?'<cite>'+a2E(au)+'</cite>':'<span>Phrase du jour</span>')+'</div>';
  e.classList.remove('hq-in');void e.offsetWidth;e.classList.add('hq-in');
}
