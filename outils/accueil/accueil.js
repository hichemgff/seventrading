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
   Les comptes démo (outils/demo/) : pour un membre qui en a, le sélecteur « Réel · Démo » en tête (a2MondeHTML). En vue
   « Démo » : pas de trésor (l'argent réel) ; tes comptes démo (a2Donnees(data,{monde:'demo'}), sans le filtre de phase,
   chacun s'ouvre dans la section Démo ; un compte libre, sans prop firm, a le symbole de la démo et « Compte libre », et
   son pion dit « sans objectif ») ; leurs séances ; les objectifs démo. En vue « Réel » : l'accueil d'avant, sans eux.
   Au style d'Apple (choix de l'utilisateur, 13 octobre 2026) : le vert ne dit qu'un gain, plus de point « en direct », de
   mot géant ailleurs que dans le trésor (le pupitre du haut), de liseré, de pion cerclé de couleur ni de décor qui suit la
   souris ; les anneaux, pistes et barres du socle (outils/apple/apple-ui.js : apAnneau, apProg, apBarres, apSpark).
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
// Le logo d'un compte : celui de sa firme ; un compte démo libre (son simulateur, sans prop firm, outils/demo/) a le
// symbole de la démo sur la tuile grise, comme dans Mes comptes (cptLogo), et « Compte libre » à la place de la firme.
function a2Libre(c){return !!(c&&c.demo&&(!c.f||String(c.f).trim()==='—'))}
function a2LogoC(c){return a2Libre(c)&&typeof cptLogo==='function'?cptLogo('','a2-lg',true):a2Logo(c&&c.f)}
function a2FirmeC(c){return a2Libre(c)?'Compte libre':a2Firme(c&&c.f)}
function a2Firme(f){return a2E(a2FirmeTxt(f))}
// Le nom d'une firme à l'écran : son nom officiel au comparateur (« Lucid » se lit « Lucid Trading », jdFirmeTexte d'index.html) ;
// un nom inconnu, tel qu'il est écrit.
function a2FirmeTxt(f){
  if(!f)return '—';
  if(typeof jdFirmeTexte==='function')return jdFirmeTexte(f)||String(f).trim();
  if(typeof jdNomFirme!=='function')return String(f);
  var d=document.createElement('div');d.innerHTML=String(jdNomFirme(f));return (d.textContent||String(f)).trim();
}
function a2Auj(){return typeof todayISO==='function'?todayISO():new Date().toISOString().slice(0,10)}
var A2_ICO={check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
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

/* Les comptes démo (outils/demo/) : pour un membre qui en a, le sélecteur « Réel · Démo » en tête (a2MondeHTML). En vue
   « Démo », le trésor (l'argent réel) ne se montre pas ; tes comptes, tes séances et tes objectifs sont ceux des comptes
   démo ; le mois suit la même vue (kalAccueil). Sans compte démo, l'accueil d'avant. */
function a2Monde(data){return typeof jdMondeVue==='function'?jdMondeVue('accueil',data):'reel'}
function a2MondeHTML(){
  var s=typeof jdMondeSegHTML==='function'?jdMondeSegHTML('accueil',{cls:'a2-monde-seg'}):'';
  return s?'<div class="a2-monde" data-casse="non">'+s+'</div>':'';
}
function acc2Rendre(data){
  var h=document.getElementById('acc2');
  if(!h)return;
  data=data||getUserData()||{};
  A2_TIPS=[];
  var dm=a2Monde(data)==='demo';
  var D=dm?a2Donnees(data,{monde:'demo'}):a2Donnees(data);
  h.innerHTML=a2MondeHTML()+(dm?'':a2TresorHTML(D))+a2ComptesHTML(D)+a2SeancesHTML(D)+a2MoisHTML()+a2ObjectifsHTML(data);
  if(typeof vtLier==='function')vtLier(h);
  if(typeof objCourbeLier==='function')h.querySelectorAll('#obj-acc .obj-courbe[data-pts]').forEach(function(c){try{objCourbeLier(c)}catch(e){}});
  // Le calendrier du mois, celui du calendrier lui-même en petit.
  try{if(typeof renderHomeCal==='function')renderHomeCal()}catch(e){console.error('kalAccueil:',e)}
  a2Brancher(h);
  if(!h._vu){h._vu=1;h.classList.add('a2-entree');setTimeout(function(){h.classList.remove('a2-entree')},2600);if(typeof vtCompter==='function')vtCompter(h);a2Compter(h)}
}

/* Un symbole façon SF Symbols (celui du coffre, vtSym), sinon le tracé d'autrefois. */
function a2Sym(sf,n){return typeof vtSym==='function'?vtSym(sf,n):a2Ico(A2_ICO[n]?n:'cible')}
/* ─── Les chiffres ─── */
/* o.monde : les comptes lus — le réel par défaut (le coffre, le certificat), les comptes démo en vue « Démo ». L'argent
   (payouts, dépenses) est toujours le réel : un compte démo n'en a pas. */
function a2Donnees(data,o){
  var A=data.accounts||{}, acc=data.accounting||{}, auj=a2Auj(), monde=(o&&o.monde)||'reel';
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
  var comptes=Object.keys(A).filter(function(n){return typeof jdMondeOk!=='function'||jdMondeOk(A[n],monde)}).map(function(n){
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
    // L'avancement, lu comme la carte du tableau de bord (cptEtat) : Apex sur tout son palier (pctTout), sinon l'étape.
    return {cle:n,a:a,nom:nm,ph:ph,live:ph==='funded'&&!!a.live,demo:typeof estDemo==='function'&&estDemo(a),
      etat:a.state||'active',pl:pl,cible:cible,pct:cyc?cyc.pct:(cible>0?pl/cible*100:0),cyc:cyc,dd:dd,nPay:nPay,mPay:mPay,nSe:nSe,serie:serie,nG:days.filter(function(d){return (parseFloat(d.pl)||0)>0}).length,ix:o,f:a.propFirm||'',taille:Number(a.size)||0};
  });
  // Les séances, tous comptes confondus, par date.
  var parJour={};
  comptes.forEach(function(c){
    var pd=c.a[c.ph]||{}, tr={};
    ((pd.tv&&pd.tv.trades)||[]).forEach(function(t){tr[t.date]=(tr[t.date]||0)+1});
    (pd.days||[]).forEach(function(d){
      if(d&&d.sw&&typeof d.sw==='object')return;   // une séance swing (des positions clôturées) : pas une séance de scalping
      var iso=String(d.date||'').slice(0,10);
      if(!/^\d{4}-\d{2}-\d{2}$/.test(iso)||iso>auj)return;
      var v=parseFloat(d.pl)||0;
      if(!v&&!tr[iso])return;
      var j=parJour[iso]||(parJour[iso]={iso:iso,v:0,n:0,t:0});
      j.v+=v;j.n++;j.t+=tr[iso]||0;tr[iso]=0;
    });
  });
  var seances=Object.keys(parJour).sort().map(function(k){return parJour[k]});
  return {data:data,pays:pays,deps:deps,comptes:comptes,seances:seances,auj:auj,monde:monde,
    HM:data.homeMilestones||{}};
}

/* ─── 1. Le trésor ─── */
function a2TresorHTML(D){
  var pays=D.pays, auj=D.auj, tot=pays.reduce(function(s,p){return s+p.v},0);
  if(!pays.length)return '<section class="a2-s a2-tresor" aria-labelledby="a2-tr-t">'
    +'<header class="a2-h"><div><h2 id="a2-tr-t">Le trésor</h2><p>Ton coffre et la vitrine de tes payouts.</p></div></header>'
    +'<div class="a2-vide"><span class="a2-vi">'+a2Sym('lock_shield','or')+'</span><b>Le coffre attend son premier payout</b><span>Signale-le depuis la carte d’un compte financé (« $ Payout sorti ») ou dans la comptabilité.</span></div></section>';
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
  var rythme=ecarts.length?Math.round(ecarts.reduce(function(x,e){return x+e},0)/ecarts.length):0;
  // Les mêmes instruments que le trésor du coffre : tuile d'icône grise et son symbole, le chiffre, la précision, puis la
  // piste ou les barres du coffre (vtRoiHTML, vtRythmeHTML) ; plus de filet d'or au record.
  var tuile=function(cls,sf,icn,dt,dd,sub,extra){return '<div class="vt-k'+(cls?' '+cls:'')+'" data-carre><dt><span class="vt-k-i">'+a2Sym(sf,icn)+'</span>'+dt+'</dt><dd>'+dd+'</dd>'+(sub?'<span>'+sub+'</span>':'')+(extra||'')+'</div>'};
  var cpt=function(v){return '<b class="vt-compte" data-v="'+v+'">'+a2M(v)+'</b>'};
  var chiffres='<dl class="vt-ks">'
    +tuile('','sum','moy','Moyenne',cpt(moy),'par payout')
    +tuile('record','star','etoile','Record',a2M(gros?gros.v:0),gros?a2Firme(gros.f)+' · '+a2Jour(gros.date):'')
    +tuile('','calendar_today','dernier','Le dernier',cpt(der.v),(ilya<=0?'aujourd’hui':ilya===1?'hier':'il y a '+ilya+' jours'))
    +tuile('rythme','hourglass','horloge','Rythme',rythme?'tous les '+rythme+' j':'—',rythme?'entre deux payouts':'dès le 2ᵉ payout',
      typeof vtRythmeHTML==='function'?vtRythmeHTML(pays,auj):'')
    +tuile('roi '+(roi>=1?'ok':'ko'),'money_dollar_circle','roi','Pour 1 $ investi',roi>0?(Math.round(roi*10)/10).toLocaleString('fr-FR')+' $':'—',roi>0?(roi>=1?'rentabilisé':'pas encore rentabilisé'):'payouts ÷ dépenses',
      typeof vtRoiHTML==='function'?vtRoiHTML(roi):'')
    +'</dl>';
  var ceMois=mois12[11], avant=mois12[10], dlt=ceMois-avant;
  var grand='<div class="vt-tr-g"><span class="vt-tr-lab">Les 12 derniers mois</span>'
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

  // Le mot géant reste ici, une fois sur la page : dans ce pupitre du haut (plus de sol, de halo ni de faisceau).
  return '<section class="a2-s a2-tresor vt-salle" aria-labelledby="a2-tr-t" data-carre>'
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
var A2_PH={challenge:['Challenge','ch'],funded:['Financé','fi'],live:['Live','li'],demo:['Démo','dm']};
var A2F='tous';
try{A2F=localStorage.getItem('jd-acc2-f')||'tous'}catch(_){}
function a2Filtre(f){A2F=f;try{localStorage.setItem('jd-acc2-f',f)}catch(_){}acc2Rendre()}
// La section d'un compte : sa phase, « live », ou « demo » (un compte démo s'ouvre dans la section Démo de Mes comptes).
function a2Sec(c){return c.demo?'demo':c.live?'live':c.ph}
function a2CarteHTML(c,i){
  var k=a2Sec(c), P=A2_PH[k], fait=c.cyc?c.cyc.etape==='dispo':c.cible>0&&c.pl>=c.cible;
  var dd=c.dd&&isFinite(c.dd.room)?c.dd.room:null, ddp=dd!=null&&c.dd.base>0?Math.max(0,Math.min(100,dd/c.dd.base*100)):null;
  var cle=String(c.cle).replace(/\\/g,'\\\\').replace(/'/g,"\\'");
  // Plus de cadran (choix de l'utilisateur : « le rond dans les cartes fait chronomètre ») : le compte est lu comme
  // sur la carte du tableau de bord (cptEtat) — le grand chiffre et le solde, la piste vers l'objectif ou l'étape du
  // cycle, la courbe du compte. Un bouton ne contient que des span : les div des deux dessins deviennent des span.
  var E=null;try{if(typeof cptEtat==='function'&&typeof cptCourbeHTML==='function')E=cptEtat(c.cle,getUserData(),c.ph)}catch(_){E=null}
  var span=function(h){return h.replace(/<div\b/g,'<span').replace(/<\/div>/g,'</span>')};
  var pv=E?cptPlCadran(E):(c.cyc?c.cyc.gain:c.pl);
  var sous=E?cptSousCadran(E):c.cyc?(c.cyc.etape==='dispo'?'✓ Payout n°'+c.cyc.n+' prêt':Math.round(c.pct)+' % '+(c.cyc.etape==='buffer'?'du buffer':'du payout n°'+c.cyc.n)):c.cible>0?(fait?'✓ Objectif atteint':Math.round(c.pct)+' % de '+a2K(c.cible)):'Sans objectif';
  // la couleur du grand chiffre suit son propre signe (vert, rouge, orange à l'équilibre), quelle que soit la phase
  var sgn=pv>0?' hausse':pv<0?' baisse':c.nSe?' egal':'';
  var so='';
  if(E){var plS=cptPctSolde(E);
    so='<span class="a2-ca-so"><em>Solde</em><b>'+a2M(E.solde)+'</b><i class="'+(plS>0?'hausse':plS<0?'baisse':'')+'">'+(plS>0?'+':plS<0?'−':'')+Math.abs(plS).toFixed(2).replace('.',',')+' %</i></span>'}
  // La médaille (choix de l'utilisateur, proposition E) à gauche, le chiffre et le solde à droite — comme la carte du
  // tableau de bord ; sans le module des comptes, le chiffre et sa phrase d'autrefois.
  var hero=E&&typeof cptMedailleHTML==='function'
    ?'<span class="a2-ca-hero a2-ca-hr">'+cptMedailleHTML(E,c.cle)+'<span class="a2-ca-c"><em class="a2-ca-l">'+(c.cyc?'Gain dans le compte':'P&amp;L du challenge')+'</em>'
      +'<b class="a2-nb'+sgn+'" data-v="'+Math.round(pv)+'">'+a2M(pv,true)+'</b>'+so+'</span></span>'
    :'<span class="a2-ca-hero"><span class="a2-ca-c"><em class="a2-ca-l">'+(c.cyc?'Gain dans le compte':'P&amp;L du challenge')+'</em>'
      +'<b class="a2-nb'+sgn+'" data-v="'+Math.round(pv)+'">'+a2M(pv,true)+'</b><em>'+a2E(sous)+'</em></span>'+so+'</span>';
  // La courbe du tableau de bord : cours et volume (sans module des comptes : la petite courbe d'autrefois).
  var piste='', sk='';
  if(E)sk='<span class="cpt-skw a2-ca-skw">'+span(cptCourbeHTML(E,288,84))+'</span>';
  else if((c.serie||[]).length>1&&typeof apSpark==='function')sk='<span class="a2-ca-sk">'+apSpark([0].concat(c.serie),{w:200,h:34,base:0})+'</span>';
  else sk='<span class="a2-ca-sk vide">'+(c.nSe?'Une séance':'Pas encore de séance')+'</span>';
  // La bande du bas : le reste ou les payouts, puis le drawdown (piste grise, rouge sous 25 %) ou la part de séances
  // gagnantes (piste verte : ce sont des gains), puis les séances — les pistes pleines d'Apple (apProg).
  var pg=function(p,t){return typeof apProg==='function'?apProg(p,{t:t,h:4,cls:'a2-ca-pg'}):''};
  var bas=[];
  if(c.ph==='funded')bas.push('<span class="a2-ca-k"><em>Payouts</em><b class="'+(c.nPay?'or':'')+'">'+(c.nPay?'×'+c.nPay+(c.mPay?' · '+a2K(c.mPay):''):'Aucun')+'</b></span>');
  else if(c.cible>0)bas.push('<span class="a2-ca-k"><em>Reste</em><b class="'+(fait?'or':'')+'">'+(fait?'Atteint':a2M(c.cible-c.pl))+'</b></span>');
  if(dd!=null)bas.push('<span class="a2-ca-k'+(ddp<25?' alerte':'')+'"><em>Drawdown</em><b>'+a2M(dd)+'</b>'+(ddp!=null?pg(ddp/100,ddp<25?'neg':'neu'):'')+'</span>');
  else{var tg=c.nSe?c.nG/c.nSe*100:0;bas.push('<span class="a2-ca-k"><em>Gagnantes</em><b>'+(c.nSe?Math.round(tg)+' %':'—')+'</b>'+(c.nSe?pg(tg/100,'pos'):'')+'</span>')}
  bas.push('<span class="a2-ca-k"><em>Séances</em><b>'+c.nSe+'</b></span>');
  // À zéro : l'équilibre (orange) s'il a tradé, sinon un compte qui n'a pas encore commencé (chiffre neutre).
  var zero=!c.pl&&!fait?(c.nSe?' nul':' vide'):'';
  // Plus de taille géante en filigrane ni de projecteur (choix de l'utilisateur) ; la phase en pastille grise.
  return '<button type="button" class="a2-ca '+P[1]+(fait?' fait':'')+(c.pl<0?' neg':'')+zero+(E&&E.boss?' boss':'')+'" style="--d:'+(i*60)+'ms" onclick="openPhase(\''+k+'\');openAccountPage(\''+cle+'\')"'
    +a2Tip('<div class="a2-tt-h">'+a2LogoC(c)+'<b>'+a2E(c.nom)+'</b></div><div>P&amp;L '+a2M(c.pl,true)+(c.cible>0?' sur '+a2M(c.cible)+' visés':'')+'</div>'
      +(dd!=null?'<div>Drawdown restant '+a2M(dd)+' sur '+a2M(c.dd.base)+'</div>':'')+'<em>Ouvrir la fiche</em>')+'>'
    +'<span class="a2-ca-h">'+a2LogoC(c)+'<span class="a2-ca-n"><b>'+a2E(c.nom)+'</b><em>'+a2FirmeC(c)+(c.taille?' · '+a2K(c.taille).replace('k','K'):'')+'</em></span><i class="a2-ca-ph ap-badge">'+P[0]+'</i></span>'
    +hero+piste+sk
    +'<span class="a2-ca-b">'+bas.join('')+'</span></button>';
}
function a2Ton(v){return v>0?'pos':v<0?'neg':'nul'}
var A2_JOURS=['Dim','Lun','Mar','Mer','Jeu','Ven','Sam'];

/* ─── 3. Tes comptes en cours : un pupitre (choix de l'utilisateur : « refaire » comme les autres sections) ───
   En tête le P&L en cours qui compte et ce qui se passe (mode boss, prêts) ; à droite la course — chaque compte
   posé à son avancement vers l'objectif (ou le prochain payout), un clic = la fiche ; dessous cinq instruments ;
   puis les cartes des comptes. */
function a2ComptesHTML(D){
  var act=D.comptes.filter(function(c){return c.etat==='active'});
  var nb={challenge:0,funded:0,live:0};act.forEach(function(c){nb[c.live?'live':c.ph]++});
  // En vue « Démo » (outils/demo/), ni filtre de phase ni choix du réel touché : tous les comptes démo.
  var dm=D.monde==='demo';
  if(!dm&&A2F!=='tous'&&!nb[A2F])A2F='tous';
  var F=dm?'tous':A2F;
  var l=act.filter(function(c){return F==='tous'||(c.live?'live':c.ph)===F})
    .sort(function(a,b){var o={challenge:0,funded:1,live:2};return (F==='tous'?o[a.live?'live':a.ph]-o[b.live?'live':b.ph]:0)||b.pct-a.pct||b.pl-a.pl});
  var MAX=7, cartes=l.slice(0,MAX).map(a2CarteHTML).join('');
  var sec=dm?'demo':F==='tous'?'challenge':F;
  if(l.length>MAX)cartes+='<button type="button" class="a2-ca plus" onclick="openPhase(\''+sec+'\')"><b>+ '+(l.length-MAX)+'</b><span>Voir tous les comptes'+a2Ico('fleche')+'</span></button>';
  else if(l.length<4)cartes+='<button type="button" class="a2-ca ajout" onclick="openPhase(\''+sec+'\');setTimeout(function(){addAccount()},60)"><span class="a2-ca-plus">'+a2Ico('plus')+'</span><b>'+(dm?'Ajouter un compte démo':'Ajouter un compte')+'</b><span>'+(dm?'Aux règles d’une prop firm, ou libre':'Challenge, financé ou live, depuis le comparateur')+'</span></button>';
  var rail='<div class="a2-rail" role="tablist" aria-label="Phase">'
    +[['tous','Tous',act.length],['challenge','Challenges',nb.challenge],['funded','Financés',nb.funded],['live','Live',nb.live]].filter(function(x){return x[0]==='tous'||x[2]}).map(function(x){
      return '<button type="button" role="tab" aria-selected="'+(F===x[0])+'" class="'+(F===x[0]?'on':'')+'" onclick="a2Filtre(\''+x[0]+'\')">'+x[1]+'<i>'+x[2]+'</i></button>'}).join('')+'</div>';
  // Deux taux qui disent comment tes comptes finissent (sur les comptes suivis).
  var ch=D.comptes.filter(function(c){return c.ph==='challenge'}), fi=D.comptes.filter(function(c){return c.ph==='funded'});
  var val=ch.filter(function(c){return c.ix.val||c.etat==='passed'}).length, cram=ch.filter(function(c){return c.ix.cram||(c.etat==='blown'&&!c.ix.val)}).length;
  var paye=fi.filter(function(c){return c.ix.paye||c.nPay>0}).length;
  var taux=(val+cram?'<span class="a2-taux"'+a2Tip('<div class="a2-tt-h"><b>Taux de validation</b></div><div>'+val+' validés sur '+(val+cram)+' challenges terminés</div><em>'+a2Plur(cram,'cramé')+'</em>')+'><b>'+Math.round(val/(val+cram)*100)+' %</b>validés</span>':'')
    +(fi.length?'<span class="a2-taux"'+a2Tip('<div class="a2-tt-h"><b>Financés payés</b></div><div>'+paye+' financés sur '+fi.length+' ont versé au moins un payout</div>')+'><b>'+Math.round(paye/fi.length*100)+' %</b>financés payés</span>':'');
  // L'en-tête : le titre et son nombre, une phrase grise (plus de point « en direct »), les deux taux en capsules.
  var tete='<header class="a2-pu-h"><div><h2 id="a2-cp-t">'+(dm?'Tes comptes démo en cours':'Tes comptes en cours')+' <span class="a2-n">'+act.length+'</span></h2>'
    +'<p class="a2-pu-sous">'+(dm?'Ton entraînement, chacun sur son chemin vers son objectif.':'Chacun sur son chemin vers l’objectif ou le prochain payout.')+'</p></div><div class="a2-h-d">'+taux+'</div></header>';
  var filtre=act.length>1&&(nb.challenge?1:0)+(nb.funded?1:0)+(nb.live?1:0)>1?'<div class="a2-cp-f">'+rail+'</div>':'';
  if(!act.length)return '<section class="a2-s a2-comptes vt-salle a2-pu" aria-labelledby="a2-cp-t">'+tete
    +'<div class="a2-pu-c seul"><div class="a2-pu-g"><span class="a2-pu-k">'+(dm?'Aucun compte démo en cours':'Aucun compte en cours')+'</span><p class="a2-pu-p">'+(dm?'Ajoute un compte démo, aux règles d’une prop firm ou libre : il apparaîtra ici avec son chemin vers l’objectif.':'Ajoute un challenge, un financé ou un live : il apparaîtra ici avec son chemin vers l’objectif.')+'</p></div></div></section>'
    +'<div class="a2-cas-w"><div class="a2-cas" data-carre>'+cartes+'</div></div>';
  // le P&L en cours et ce qui se passe
  var plT=l.reduce(function(t,c){return t+c.pl},0);
  var fait=function(c){return c.cyc?c.cyc.etape==='dispo':c.cible>0&&c.pl>=c.cible};
  var boss=l.filter(function(c){return !fait(c)&&c.pct>=50}).length, prets=l.filter(fait).length;
  var phr=[];
  if(prets)phr.push(a2Plur(prets,'compte')+' '+(prets>1?'prêts':'prêt')+(l.some(function(c){return c.cyc&&fait(c)})?' (objectif ou payout)':' à valider'));
  if(boss)phr.push(boss+' en mode boss');
  if(!phr.length)phr.push(l.filter(function(c){return c.nSe}).length?'Ils avancent séance après séance.':'Ils attendent leur première séance.');
  // la course : chaque compte à son avancement, en couloirs pour ne pas se chevaucher
  var tri=l.slice().sort(function(a,b){return a.pct-b.pct}), lanes=[], pos=[], maxL=window.innerWidth<=640?6:4, larg=window.innerWidth>1100?Math.min(1400,window.innerWidth)*.5:window.innerWidth-90, seuil=Math.max(4.5,30/Math.max(200,larg)*100);
  tri.forEach(function(c){var p=Math.max(0,Math.min(100,c.pct)), k=0;while(k<maxL-1&&lanes[k]!=null&&p-lanes[k]<seuil)k++;lanes[k]=p;pos.push(k)});
  var nl=Math.min(maxL,Math.max(1,Math.max.apply(null,pos.concat([0]))+1));
  var pions=tri.map(function(c,i){
    var k=a2Sec(c), p=Math.max(0,Math.min(100,c.pct)), cle=String(c.cle).replace(/\\/g,'\\\\').replace(/'/g,"\\'");
    var ton=c.live?'li':c.pl>0?'pos':c.pl<0?'neg':'nul';
    // Un compte démo sans objectif (un compte libre, outils/demo/) reste au départ : il le dit, sans « 0 % de l’objectif ».
    var sansObj=c.demo&&!c.cyc&&!(c.cible>0);
    return '<button type="button" class="a2-pion '+ton+(fait(c)?' fait':'')+'" style="--p:'+p.toFixed(1)+';--l:'+pos[i]+';--k:'+i+'" aria-label="'+a2E(c.nom+' · '+(sansObj?'sans objectif':Math.round(p)+' %'))+'"'
      +a2Tip('<div class="a2-tt-h">'+a2LogoC(c)+'<b>'+a2E(c.nom)+'</b></div><div>'+(sansObj?'Sans objectif':Math.round(p)+' % '+(c.cyc?'du prochain payout':'de l’objectif'))+' · '+a2M(c.pl,true)+'</div><em>Ouvrir la fiche</em>')
      +' onclick="openPhase(\''+k+'\');openAccountPage(\''+cle+'\')">'+(a2LogoC(c)||'<i class="a2-pion-pt"></i>')+'</button>';
  }).join('');
  var course='<div class="a2-pu-d"><span class="a2-pu-k">La course'+'<em>'+(dm?'vers l’objectif':F==='tous'?'vers l’objectif ou le prochain payout':'vers '+(F==='challenge'?'l’objectif':'le prochain payout'))+'</em></span>'
    +'<div class="a2-co" style="--nl:'+nl+'" data-carre><i class="a2-co-boss" aria-hidden="true"><em>Mode boss</em></i><i class="a2-co-piste" aria-hidden="true"></i>'
    +[0,25,50,75,100].map(function(t){return '<i class="a2-co-g" style="--p:'+t+'" aria-hidden="true"><em>'+(t===0?'Départ':t===100?'But':t+' %')+'</em></i>'}).join('')
    +pions+'</div></div>';
  // les instruments
  var proche=l.filter(function(c){return !fait(c)}).sort(function(a,b){return b.pct-a.pct})[0];
  var reste=l.filter(function(c){return c.ph==='challenge'&&c.cible>0}).reduce(function(t,c){return t+Math.max(0,c.cible-c.pl)},0), nCh=l.filter(function(c){return c.ph==='challenge'&&c.cible>0}).length;
  var parPh=[nb.challenge?a2Plur(nb.challenge,'challenge'):'',nb.funded?a2Plur(nb.funded,'financé'):'',nb.live?nb.live+' live':''].filter(Boolean).join(' · ');
  var k=function(ic,lib,val,sous,cls){return '<div class="a2-pu-i'+(cls?' '+cls:'')+'"><dt>'+a2Ico(ic)+lib+'</dt><dd>'+val+'</dd><span>'+sous+'</span></div>'};
  var ks='<dl class="a2-pu-ks">'
    +k('cible','En cours','<b class="a2-nb" data-v="'+l.length+'">'+l.length+'</b>',dm?a2Plur(l.length,'compte démo','comptes démo'):F==='tous'?parPh:a2Plur(l.length,'compte'))
    +k('flamme','Mode boss','<b>'+boss+'</b>','de 50 % au but',boss?'boss':'')
    +k('eclair','Prêts','<b>'+prets+'</b>',prets?(dm?'objectif atteint':'objectif ou payout atteint'):'aucun pour l’instant',prets?'ok':'')
    +k('roi','Le plus proche',proche?'<b>'+Math.round(proche.pct)+' %</b>':'—',proche?a2E(proche.nom):'tous sont arrivés')
    +k('cal','Reste à faire',nCh?'<b class="a2-nb" data-v="'+Math.round(reste)+'">'+a2M(reste)+'</b>':'—',nCh?'sur '+a2Plur(nCh,dm?'compte':'challenge'):dm?'aucun objectif':'aucun challenge')
    +'</dl>';
  return '<section class="a2-s a2-comptes vt-salle a2-pu" aria-labelledby="a2-cp-t">'+tete
    +'<div class="a2-pu-c"><div class="a2-pu-g"><span class="a2-pu-k">P&amp;L en cours'+(F==='tous'?'':' · '+{challenge:'challenges',funded:'financés',live:'live'}[F])+'</span>'
      +'<b class="a2-pu-net a2-nb '+a2Ton(plT)+'" data-v="'+Math.round(plT)+'">'+a2M(plT,true)+'</b><p class="a2-pu-p">'+phr.join(' · ')+'</p>'+filtre+'</div>'
      +course+'</div>'+ks+'</section>'
    +'<div class="a2-cas-w"><div class="a2-cas" data-carre>'+cartes+'</div></div>';
}

/* ─── 4. Tes séances : un pupitre ───
   Le net des 30 dernières séances qui compte, l'anneau d'Activité partagé (gagnantes en vert, à l'équilibre en orange,
   perdantes en rouge), les barres pleines des séances avec la courbe grise du cumul par-dessus ; cinq instruments ; les
   cinq dernières sur leur page de calendrier (.ap-date). */
function a2SeancesHTML(D){
  var S=D.seances.slice(-30);
  var g=S.filter(function(s){return s.v>0}).length, n=S.length, nl=S.filter(function(s){return s.v<0}).length;
  var tete='<header class="a2-pu-h"><div><h2 id="a2-se-t">'+(D.monde==='demo'?'Tes séances démo':'Tes séances')+'</h2><p class="a2-pu-sous">'+(D.monde==='demo'?'Les 30 dernières, tous tes comptes démo confondus.':'Les 30 dernières, tous comptes confondus.')+'</p></div></header>';
  if(!n)return '<section class="a2-s a2-seances vt-salle a2-pu" aria-labelledby="a2-se-t">'+tete
    +'<div class="a2-vide"><span class="a2-vi">'+a2Sym('chart_bar','cible')+'</span><b>Pas encore de séance</b><span>Importe un CSV Tradovate sur la fiche d’un compte, ou ajoute une séance à la main.</span></div></section>';
  var serie=0,signe=0;
  for(var i=S.length-1;i>=0;i--){var sg=S[i].v>0?1:S[i].v<0?-1:0;if(!sg)break;if(!signe)signe=sg;if(sg!==signe)break;serie++}
  var best=S.reduce(function(b,s){return !b||s.v>b.v?s:b},null), pire=S.reduce(function(b,s){return !b||s.v<b.v?s:b},null);
  var tot=S.reduce(function(a,s){return a+s.v},0), moy=tot/n;
  // les barres et la courbe du cumul
  var W=600,H=190;
  var mp=Math.max(0,Math.max.apply(null,S.map(function(s){return s.v}))), mn=Math.max(0,-Math.min.apply(null,S.map(function(s){return s.v})));
  var tt=(mp+mn)||1, y0=12+(H-24)*mp/tt, ech=(H-24)/tt;
  var pas=W/30, bw=Math.max(4,pas-5), x0=W-n*pas;
  var barres=S.map(function(s,i){
    var hh=Math.max(1.5,Math.abs(s.v)*ech), x=x0+i*pas+(pas-bw)/2, y=s.v>=0?y0-hh:y0;
    return '<rect class="'+(s.v>0?'g':s.v<0?'r':'z')+'" x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+bw.toFixed(1)+'" height="'+hh.toFixed(1)+'" rx="2.5"'
      +a2Tip('<div class="a2-tt-h"><b class="'+a2Ton(s.v)+'">'+a2M(s.v,true)+'</b></div><div>'+a2Jour(s.iso)+'</div><em>'+a2Plur(s.n,'compte')+(s.t?' · '+a2Plur(s.t,'trade'):'')+'</em>')
      +' style="--d:'+(i*22)+'ms"/>';
  }).join('');
  // le cumul : un trait gris plein, sans point au bout (la petite courbe de la Bourse)
  var cum=0, pts=S.map(function(x){cum+=x.v;return cum}), lo=Math.min(0,Math.min.apply(null,pts)), hi=Math.max(0,Math.max.apply(null,pts)), sp=(hi-lo)||1;
  var cy=function(v){return (10+(H-20)*(hi-v)/sp).toFixed(1)}, cx=function(k){return (x0+k*pas+pas/2).toFixed(1)};
  var courbe=n>1?'<path class="a2-se-cum" d="'+pts.map(function(v,k){return (k?'L':'M')+cx(k)+' '+cy(v)}).join(' ')+'" pathLength="1"/>':'';
  var graphe='<div class="a2-se-gr" data-carre><svg class="a2-se-svg" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" role="img" aria-label="P&amp;L des '+n+' dernières séances">'
    +'<line x1="0" x2="'+W+'" y1="'+y0.toFixed(1)+'" y2="'+y0.toFixed(1)+'" class="a2-se-0"/>'+barres+courbe+'</svg>'
    +'<div class="a2-se-ax"><span>'+a2Jour(S[0].iso)+'</span><span class="a2-se-leg"><i class="g"></i><i class="r"></i>séances<i class="c"></i>cumul</span><span>'+a2Jour(S[n-1].iso)+'</span></div></div>';
  // l'anneau d'Activité partagé : gagnantes, à l'équilibre, perdantes ; au centre, la part des gagnantes
  var tg=g/n;
  var anneau=typeof apAnneau==='function'
    ?apAnneau([{v:g,t:'pos'},{v:n-g-nl,t:'ora'},{v:nl,t:'neg'}],{w:64,ep:12,cls:'a2-pu-an2',c:'<b>'+Math.round(tg*100)+'<small>%</small></b>',
      lib:g+' gagnante'+(g>1?'s':'')+', '+nl+' perdante'+(nl>1?'s':'')+' sur '+n+' séances'})
    :'<b class="a2-pu-an2">'+Math.round(tg*100)+' %</b>';
  var k=function(ic,lib,val,sous,cls){return '<div class="a2-pu-i'+(cls?' '+cls:'')+'"><dt>'+a2Ico(ic)+lib+'</dt><dd>'+val+'</dd><span>'+sous+'</span></div>'};
  var cpt=function(v){return '<b class="a2-nb '+a2Ton(v)+'" data-v="'+Math.round(v)+'">'+a2M(v,true)+'</b>'};
  var ks='<dl class="a2-pu-ks">'
    +k('flamme','Série en cours',serie?'<b class="'+(signe>0?'pos':'neg')+'">'+serie+'</b> <small>'+(signe>0?(serie>1?'vertes':'verte'):(serie>1?'rouges':'rouge'))+'</small>':'—',
        '<span class="a2-se-pips" aria-hidden="true">'+S.slice(-14).map(function(x,q){return '<i class="'+(x.v>0?'p':x.v<0?'n':'z')+'" style="--k:'+q+'"></i>'}).join('')+'</span>')
    +k('eclair','Meilleure',cpt(best.v),a2Jour(best.iso))
    +k('cal','Pire',cpt(pire.v),a2Jour(pire.iso))
    +k('roi','Moyenne',cpt(moy),'par séance')
    +k('cible','Gagnantes','<b>'+g+'</b> <small>/ '+n+'</small>',Math.round(tg*100)+' % des séances')
    +'</dl>';
  // les cinq dernières : la page de calendrier d'Apple, le résultat (vert, rouge, orange à l'équilibre), les comptes ;
  // plus de bordure verte ou rouge autour de la carte
  var derniers='<div class="a2-se-l"><h3>Les dernières</h3><div class="a2-se-rs">'+S.slice(-5).reverse().map(function(s,q){
      var d=new Date(s.iso+'T12:00:00');
      return '<div class="a2-se-r '+a2Ton(s.v)+'" style="--k:'+q+'"><span class="ap-date a2-se-pg" aria-hidden="true"><i>'+A2_JOURS[d.getDay()]+'</i><b>'+d.getDate()+'</b><em>'+A2_MOIS[d.getMonth()].replace('.','')+'</em></span>'
        +'<span class="a2-se-tx"><span class="a2-sr">'+a2Jour(s.iso)+' : </span><span class="a2-se-v '+a2Ton(s.v)+'">'+a2M(s.v,true)+'</span>'
        +'<span class="a2-se-m">'+a2Plur(s.n,'compte')+(s.t?' · '+a2Plur(s.t,'trade'):'')+'</span></span></div>'}).join('')+'</div></div>';
  return '<section class="a2-s a2-seances vt-salle a2-pu" aria-labelledby="a2-se-t">'+tete
    +'<div class="a2-pu-c"><div class="a2-pu-g"><span class="a2-pu-k">Net sur '+a2Plur(n,'séance')+'</span>'
      +'<b class="a2-pu-net a2-nb '+a2Ton(tot)+'" data-v="'+Math.round(tot)+'">'+a2M(tot,true)+'</b>'
      +'<div class="a2-pu-rg">'+anneau+'<p class="a2-pu-p">'+g+' gagnante'+(g>1?'s':'')+' sur '+n+'<br>'+a2M(moy,true)+' en moyenne par séance</p></div></div>'
      +'<div class="a2-pu-d">'+graphe+'</div></div>'+ks+derniers+'</section>';
}

/* ─── 5. Le mois, en grand : le calendrier lui-même (kalAccueil) ─── */
function a2MoisHTML(){
  return '<section class="a2-s a2-mois-s" aria-label="Le calendrier du mois"><div class="kal kal-acc" id="kal-home" data-casse="non"></div></section>';
}

/* ─── 6. Tes objectifs, s'il y en a : une plaque, une carte à cadran par objectif (semaine et mois en cours) ─── */
function a2ObjectifsHTML(data){
  if(typeof periodKey!=='function'||typeof goalValue!=='function')return '';
  // Les objectifs de la vue (outils/demo/) : en « Démo », les objectifs démo (demo:true) ; sinon, les autres.
  var dm=a2Monde(data)==='demo', voir=typeof jdADemo==='function'&&jdADemo(data)?'a2ObjVoir()':'switchView(\'goals\')';
  var L=[];
  ['week','month'].forEach(function(p){var k=periodKey(p);(data.goals||[]).forEach(function(g){if(g.period===p&&(g.periodKey||k)===k&&dm===!!g.demo)L.push(g)})});
  if(!L.length)return '';
  var nw=L.filter(function(g){return g.period==='week'}).length, nm=L.length-nw;
  var etat=function(g){return typeof goalOver==='function'&&goalOver(g)?'ko':typeof goalDone==='function'&&goalDone(g)?'ok':'cours'};
  L.sort(function(a,b){var o={cours:0,ko:1,ok:2};return (a.period===b.period?0:a.period==='week'?-1:1)||o[etat(a)]-o[etat(b)]});
  var faits=L.filter(function(g){return etat(g)==='ok'}).length;
  var cartes=L.map(function(g,i){
    var src=typeof goalSrc==='function'?goalSrc(g.source):{name:'',unit:''}, val=goalValue(g), tgt=Number(g.target)||0, e=etat(g);
    var f=function(v){return src.unit==='$'?a2M(v):(Math.round(v*100)/100).toLocaleString('fr-FR')};
    var pct=tgt>0?Math.max(0,Math.min(100,val/tgt*100)):0, bas=g.dir==='down';
    var reste=e==='ko'?'Dépassé de '+f(val-tgt):e==='ok'?(bas?'Plafond tenu':'Atteint'):(bas?'Marge '+f(tgt-val):'Reste '+f(tgt-val));
    var logo=g.firm?a2Logo(g.firm):'';
    // l'anneau d'Activité : vert une fois atteint, rouge dépassé, gris en cours (ni gain ni perte)
    var an=typeof apAnneau==='function'?apAnneau(pct/100,{t:e==='ok'?'pos':e==='ko'?'neg':'neu',w:72,ep:12,cls:'a2-gk-an',c:'<b>'+Math.round(pct)+'<small>%</small></b>'}):'<span class="a2-gk-an"><b>'+Math.round(pct)+' %</b></span>';
    return '<button type="button" class="a2-gk-k '+e+'" style="--k:'+i+'" onclick="'+voir+'">'
      +'<span class="a2-gk-h"><i class="a2-gk-per ap-badge">'+(g.period==='week'?'Semaine':'Mois')+'</i>'+logo+'</span>'
      +an
      +'<span class="a2-gk-t">'+a2E(g.label||src.name)+'</span>'
      +'<span class="a2-gk-v"><b>'+f(val)+'</b> / '+f(tgt)+'</span>'
      +'<span class="a2-gk-r">'+(e==='ok'?a2Ico('check'):'')+reste+'</span></button>';
  }).join('');
  // Les cartes-instruments de la page Objectifs elles-mêmes (choix de l'utilisateur : « reprends le style des cartes
  // que tu avais fait dans Objectifs »), si le module est chargé ; sinon les petites cartes à cadran.
  if(typeof objCarteHTML==='function'&&typeof objEtat==='function'){
    try{cartes='<div class="obj-grille" id="obj-acc" data-casse="non">'+L.map(function(g,i){return objCarteHTML(objEtat(g),i)}).join('')+'</div>'}catch(e){console.warn('objectifs',e)}
  }
  var P=typeof goalPace==='function'?goalPace({period:'week',periodKey:periodKey('week')}):null;
  return '<section class="a2-s a2-obj vt-salle a2-pu" aria-labelledby="a2-ob-t">'
    +'<header class="a2-pu-h"><div><h2 id="a2-ob-t">'+(dm?'Tes objectifs démo':'Tes objectifs')+' <span class="a2-n">'+faits+' / '+L.length+'</span></h2>'
      +'<p class="a2-pu-sous">'+(nw?a2Plur(nw,'objectif')+' cette semaine':'')+(nw&&nm?' · ':'')+(nm?a2Plur(nm,'objectif')+' ce mois-ci':'')+'</p></div>'
      +'<button type="button" class="a2-btn" onclick="'+voir+'">Tout voir'+a2Ico('fleche')+'</button></header>'
    +(cartes.indexOf('obj-acc')>0?cartes:'<div class="a2-gk-g">'+cartes+'</div>')
    +(P?'<p class="a2-gk-pace">'+a2Plur(P.left,'séance')+' restante'+(P.left>1?'s':'')+' cette semaine</p>':'')
    +'</section>';
}

// « Tout voir » (outils/demo/) : la page Objectifs s'ouvre dans la vue de l'accueil (Réel ou Démo).
function a2ObjVoir(){
  try{var m=a2Monde();if(typeof jdMondeChoisir==='function'&&jdMondeVue('obj')!==m)jdMondeChoisir('obj',m,{sansFocus:true})}catch(e){console.warn('accueil',e)}
  switchView('goals');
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
    // La courbe d'une carte de compte a sa propre bulle (le viseur des cartes du tableau de bord).
    if(!el||!h.contains(el)||e.target.closest('.cpt-skw')){if(cur){cur=null;tip.classList.remove('on')}return}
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

/* ══════════ Ton profil de la Communauté en tête de l'accueil (7 novembre 2026) ══════════
   Demande de l'utilisateur : « mon profil dans Communauté doit apparaître à la place de ça [le bandeau « Bonjour »], comme ça
   quand les gens modifient leur profil dans Communauté ils peuvent voir les changements également sur leur tableau de bord ; par
   contre tu me mixes ça avec le P&L et la phrase de motivation ainsi que le bouton Mode Trading ». La carte de ton profil (la même
   tête que ta page de la Communauté, spTeteHTML de fil.js : ta photo, ton nom, tes chiffres, ton titre, ta bio, tes tags, tes prop
   firms, tes 4 dernières semaines, ta bannière du Pass), et dessous, dans la même carte : la date, la phrase du jour et « Mode
   Trading » à gauche, le bénéfice net et ses repères à droite. Ces éléments-là sont ceux du bandeau d'avant, déplacés une fois
   (mêmes identifiants : a2Phrase, homeNetRendre, le Mode Trading les retrouvent) ; le bandeau d'avant reste caché dans la page. */
/* La version de base gardée (choix de l'utilisateur, 7 novembre 2026 : « garde en mémoire la version de base au cas où je veux revenir
   à avant ») : le bandeau « Bonjour » d'avant est toujours dans la page (index.html, .home-hero), caché tant que la carte du profil
   est là. ACC_PROFIL_TETE = false le rend tel qu'il était (« Bonjour, Hichem », la date, la phrase du jour, « Mode Trading », le
   bénéfice net), sans rien d'autre à changer. */
var ACC_PROFIL_TETE=true;
function accPfRendre(){
  var hero=document.querySelector('#view-home .home-hero');if(!hero||!ACC_PROFIL_TETE)return;
  var R=null;try{R=typeof cmAccueilProfil==='function'?cmAccueilProfil():null}catch(e){console.error('profil accueil:',e)}
  if(!R)return;
  var pf=document.getElementById('home-pf');
  if(!pf){
    pf=document.createElement('div');pf.id='home-pf';pf.className='cm cm-pf cm-ig hp';pf.setAttribute('data-casse','non');
    pf.innerHTML='<section class="cm-pf-hero cm-ig-h hp-c" aria-label="Ton profil et ta journée"><div class="hp-tete"></div>'
      +'<div class="hp-bas"><div class="hp-jour"><div class="hp-cit"></div></div><div class="hp-net"></div></div></section>';
    hero.parentNode.insertBefore(pf,hero);
    // (la date et la phrase du jour dans leur plaque, « Mode Trading » dessous)
    var j=pf.querySelector('.hp-jour'),ci=pf.querySelector('.hp-cit');
    ['home-date','home-quote'].forEach(function(id){var e=document.getElementById(id);if(e)ci.appendChild(e)});
    var ml=document.getElementById('mt-lance');if(ml)j.appendChild(ml);
    var n=hero.querySelector('.home-net');if(n)pf.querySelector('.hp-net').appendChild(n);
    hero.classList.add('hp-vide');hero.setAttribute('aria-hidden','true');
  }
  pf.setAttribute('style',R.style);
  pf.querySelector('.hp-c').className='cm-pf-hero cm-ig-h hp-c'+R.cls;
  pf.querySelector('.hp-tete').innerHTML=R.html;
}
