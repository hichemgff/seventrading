/* ══════════════════════════════════════════════════════════════════════
   LA COMMUNAUTÉ DE TRADING (outils/communaute/marche.js, avec marche.css)
   Demande de l'utilisateur, 19 octobre 2026 : « que ce soit un vrai réseau social de trading ultime ». Ce qui en fait un
   réseau de traders, pas un réseau tout court :
   - le marché dans le rail du Fil (« Le marché » : NQ, ES, Dow, Russell, VIX, dollar, 10 ans, or, pétrole, bitcoin ; le
     cours, la séance en petite courbe, la variation ; les cours différés de api/marche, ceux du Mode Trading quand ils sont
     plus frais) — au téléphone, une bande qui défile en tête du Fil ;
   - les annonces fortes du jour (« Aujourd'hui » : l'heure de Paris, le compte à rebours, « Commenter » qui les joint au
     compositeur) ;
   - les tendances (les $cashtags et les #hashtags des sept derniers jours, et leur nombre de publications) ;
   - les $cashtags dans les textes ($NQ, $ES, $NVDA…) : un clic montre ce que la communauté en dit — le cours et sa séance,
     les traders qui l'ont tradé aujourd'hui (longs et shorts, d'après les trades partagés), ses publications — et
     « Publier sur $NQ » ;
   - les nouvelles publications en direct (onSnapshot sur les cinq dernières) : la pastille « 3 nouvelles publications » et
     les photos de leurs auteurs ; un clic les pose en tête du Fil, sans recharger.
   Jamais un conseil d'achat ou de vente ; les couleurs d'Apple (vert une hausse, rouge une baisse), les longs et les shorts
   en gris (une direction n'est ni un gain ni une perte).
   ══════════════════════════════════════════════════════════════════════ */
var CMK_VUES=6;
var CMK={tout:false,c:null,t:0,err:false,enCours:false,minute:0,stop:null,neufs:[],premier:true,ag:null,agT:0,agCh:false};
var CMK_COTES=[['NQ','Nasdaq 100',2],['ES','S&P 500',2],['YM','Dow Jones',0],['RTY','Russell 2000',1],['VIX','Volatilité',2],['DXY','Dollar',2],
  ['US10Y','Taux à 10 ans',3],['GC','Or',1],['CL','Pétrole',2],['BTC','Bitcoin',0]];
// Les $cashtags connus : un micro se range sous son contrat (MNQ → NQ) ; les poids lourds du Nasdaq gardent leur nom.
var CMK_CASH={NQ:'NQ',MNQ:'NQ',ES:'ES',MES:'ES',YM:'YM',MYM:'YM',RTY:'RTY',M2K:'RTY',GC:'GC',MGC:'GC',CL:'CL',MCL:'CL',BTC:'BTC',MBT:'BTC',VIX:'VIX',DXY:'DXY',
  NVDA:'NVDA',AAPL:'AAPL',MSFT:'MSFT',AMZN:'AMZN',META:'META',GOOGL:'GOOGL',AVGO:'AVGO',TSLA:'TSLA'};
var CMK_NOMS={NQ:'Nasdaq 100 · future',ES:'S&P 500 · future',YM:'Dow Jones · future',RTY:'Russell 2000 · future',GC:'Or · future',CL:'Pétrole · future',
  BTC:'Bitcoin',VIX:'Indice de volatilité',DXY:'Indice du dollar',NVDA:'Nvidia',AAPL:'Apple',MSFT:'Microsoft',AMZN:'Amazon',META:'Meta',GOOGL:'Alphabet',AVGO:'Broadcom',TSLA:'Tesla'};
Object.assign(CM_IC,{
  marche:'<path d="M4 19V5M4 19h16"/><path d="M7.5 14.5l3.5-4 3 2.5 4.5-6"/>',
  dollar:'<path d="M12 3v18M16.5 7.5c-.8-1.3-2.4-2-4.5-2-2.6 0-4.3 1.3-4.3 3.2 0 4.4 9 2.5 9 7 0 2-1.8 3.3-4.7 3.3-2.2 0-3.9-.8-4.8-2.3"/>',
  eclair:'<path d="M13 3L5 13.5h6L10 21l8-10.5h-6L13 3z"/>'
});

/* ═══ LES COURS ═══ */
function cmkCharger(force){
  var M=typeof MT!=='undefined'&&MT&&MT.cotes&&MT.cotes.c&&MT.cotes.t?MT.cotes:null;
  if(M&&Date.now()-M.t<60000&&M.t>CMK.t){CMK.c=M.c;CMK.t=M.t;CMK.err=false;cmkMaj();return}
  if(CMK.enCours||(!force&&CMK.t&&Date.now()-CMK.t<55000))return;
  CMK.enCours=true;
  fetch('/api/marche?q=cotes').then(function(r){return r.ok?r.json():null}).then(function(j){
    if(j&&j.cotes&&Object.keys(j.cotes).length){CMK.c=j.cotes;CMK.t=Date.now();CMK.err=false}else CMK.err=true;
  }).catch(function(){CMK.err=true}).then(function(){CMK.enCours=false;cmkMaj()});
}
function cmkPx(v,d){return Number(v).toLocaleString('fr-FR',{minimumFractionDigits:d,maximumFractionDigits:d})}
function cmkPct(p){if(p==null||!isFinite(p))return '—';var a=Math.abs(p);return (p>0?'+':p<0?'−':'')+a.toLocaleString('fr-FR',{minimumFractionDigits:2,maximumFractionDigits:2})+' %'}
function cmkTon(p){return p==null||!isFinite(p)||Math.abs(p)<.005?'egal':p>0?'hausse':'baisse'}
// La volatilité et le taux à 10 ans ne sont ni un gain ni une perte : leur variation reste grise.
var CMK_NEUTRES={VIX:1,VXN:1,US10Y:1};
function cmkTonK(k,p){return CMK_NEUTRES[k]?'neutre':cmkTon(p)}
function cmkVal(k,q){var x=CMK_COTES.filter(function(y){return y[0]===k})[0];if(!q||q.p==null)return '—';return cmkPx(q.p,x?x[2]:2)+(k==='US10Y'?' %':'')}
function cmkNom(k){var x=CMK_COTES.filter(function(y){return y[0]===k})[0];return x?x[1]:(CMK_NOMS[k]||k)}
// La séance en petite courbe (les clôtures de 15 min du jour), pleine, à la couleur de sa variation ; la clôture d'avant en filet.
function cmkSpark(q,w,h,cls,ton){
  var s=(q&&q.s)||[];if(s.length<2)return '<svg class="cmk-sp vide '+(cls||'')+'" viewBox="0 0 '+w+' '+h+'" aria-hidden="true"></svg>';
  var pc=q.pc,mn=Math.min.apply(null,s.concat(pc!=null?[pc]:[])),mx=Math.max.apply(null,s.concat(pc!=null?[pc]:[])),rg=mx-mn||1;
  var y=function(v){return (h-2-(v-mn)/rg*(h-4)).toFixed(1)};
  var d=s.map(function(v,i){return (i?'L':'M')+(1+i/(s.length-1)*(w-2)).toFixed(1)+' '+y(v)}).join(' ');
  return '<svg class="cmk-sp '+(ton||cmkTon(q.pct))+' '+(cls||'')+'" viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none" aria-hidden="true">'
    +(pc!=null?'<line class="cmk-sp-0" x1="0" x2="'+w+'" y1="'+y(pc)+'" y2="'+y(pc)+'"/>':'')+'<path d="'+d+'"/></svg>';
}
function cmkLu(){return CMK.t&&typeof cmParisJH==='function'?cmParisJH(CMK.t).h:''}

function cmkTout(){CMK.tout=!CMK.tout;cmkMaj();var b=document.querySelector('#soc-host .cmk-plus');if(b)try{b.focus({preventScroll:true})}catch(_){}}

/* ═══ LES ANNONCES DU JOUR ═══ (celles de la cloche et du Mode Trading : l'agenda de Minotor) */
function cmkAgenda(){
  var N=typeof NTF_AG!=='undefined'&&NTF_AG&&Array.isArray(NTF_AG.evts)?NTF_AG.evts:null;
  if(N&&N.length)return N;
  if(typeof CM!=='undefined'&&CM.mac&&Array.isArray(CM.mac.ag)&&CM.mac.ag.length)return CM.mac.ag;
  if(CMK.ag)return CMK.ag;
  if(!CMK.agCh&&Date.now()-CMK.agT>10*60e3){
    CMK.agCh=true;CMK.agT=Date.now();
    fetch('/api/agenda').then(function(r){return r.ok?r.json():null}).then(function(j){if(j&&Array.isArray(j.evts))CMK.ag=j.evts}).catch(function(){})
      .then(function(){CMK.agCh=false;if(CMK.ag&&CMK.ag.length)cmkMaj()});
  }
  return [];
}
// Les annonces américaines fortes d'aujourd'hui (celles qui ne sont pas tombées depuis plus d'une heure), sinon de demain.
function cmkAnnonces(){
  var now=Date.now(), auj=todayISO(), L=cmkAgenda().filter(function(e){return e&&e.ts&&e.pays==='USD'&&e.impact==='High'});
  var jour=function(e){return typeof cmParisJH==='function'?cmParisJH(e.ts).j:cmIso(e.ts)};
  var A=L.filter(function(e){return jour(e)===auj&&e.ts>now-3600e3}).sort(function(a,b){return a.ts-b.ts});
  if(A.length)return {quand:'auj',l:A};
  var dem=L.filter(function(e){return e.ts>now&&jour(e)!==auj}).sort(function(a,b){return a.ts-b.ts});
  if(!dem.length)return {quand:'',l:[]};
  var j0=jour(dem[0]);
  return {quand:j0,l:dem.filter(function(e){return jour(e)===j0})};
}
function cmkDans(ts){
  var m=Math.round((ts-Date.now())/60000);
  if(m<=0)return m>-60?'tombée':'';
  if(m<60)return 'dans '+m+' min';
  var h=Math.floor(m/60),r=m%60;return 'dans '+h+' h'+(r?' '+String(r).padStart(2,'0'):'');
}
function cmkHeure(ts){return typeof cmParisJH==='function'?cmParisJH(ts).h:''}
function cmkCommenter(id){
  if(typeof CMX!=='undefined'&&CMX.ouvert&&typeof cmxPanneau==='function')cmxPanneau('');
  if(soc.onglet!=='fil'){soc.onglet='fil'}
  var la=function(){return typeof cmMacAnnonces==='function'&&cmMacAnnonces().some(function(e){return String(e.id||'')===id})};
  var go=function(){
    CM.compoOuvert=true;
    if(la()&&typeof cmRacAnnonce==='function'){cmRacAnnonce(id);return}
    // pas dans l'agenda du compositeur (une annonce passée depuis longtemps) : le compositeur, sur les annonces
    if(typeof cmDetacher==='function')cmDetacher(true);
    sf.att='macro';sf.macOng='annonces';if(sf.dans!=='micro')sf.dans='macro';renderCommu();if(typeof cmCompoVoir==='function')cmCompoVoir();
  };
  if(la()){go();return}
  if(typeof cmMacCharger==='function')Promise.resolve(cmMacCharger(true)).then(go);else go();
}

/* ═══ LES TENDANCES : $cashtags et #hashtags des sept derniers jours ═══ */
function cmkCashDe(p){
  var t=typeof sfTexte==='function'?sfTexte(p):String(p.texte||''), S={};
  (t.match(/(^|[^\w$])\$([A-Za-z][A-Za-z0-9]{0,5})\b/g)||[]).forEach(function(m){var k=m.replace(/^[^$]*\$/,'').toUpperCase();S[CMK_CASH[k]||k]=1});
  // le contrat de la séance publiée compte aussi (MNQ → NQ)
  try{var E=typeof cmEnv==='function'?cmEnv(p):{},sym=(E.g&&E.g.sym)||'';var r=typeof sgRacine==='function'?sgRacine(sym):String(sym).replace(/[FGHJKMNQUVXZ]\d{1,2}$/,'');
    r=String(r||'').toUpperCase();if(r)S[CMK_CASH[r]||r]=1}catch(_){}
  return Object.keys(S);
}
function cmkTendances(){
  var lim=Date.now()-7*864e5, L=(soc.posts||[]).filter(function(p){return p&&Number(p.cree||0)>=lim&&!(typeof sfPrive==='function'&&sfPrive(p.uid))});
  var C={};
  L.forEach(function(p){cmkCashDe(p).forEach(function(k){C[k]=(C[k]||0)+1})});
  var cash=Object.keys(C).map(function(k){return {k:k,n:C[k],cash:1}});
  var tags=typeof exTags==='function'?exTags(L).map(function(t){return {k:t.k,t:t.t,n:t.n}}):[];
  return cash.concat(tags).filter(function(x){return x.n>=1}).sort(function(a,b){return b.n-a.n||(b.cash?1:0)-(a.cash?1:0)}).slice(0,6);
}

/* ═══ LE RAIL : le marché, aujourd'hui, les tendances (avant ta semaine) ═══ */
function cmkMarcheHTML(){
  if(!CMK.c)return CMK.err?'':cmRsHTML('cmk-mk','Le marché','Le marché','<span>…</span>','<div class="cmk-sq" aria-hidden="true"><i></i><i></i><i></i><i></i></div>');
  var C=CMK.c, T=CMK_COTES.filter(function(x){return C[x[0]]&&C[x[0]].p!=null});
  if(!T.length)return '';
  var L=CMK.tout?T:T.slice(0,CMK_VUES), reste=T.length-L.length;
  var lignes=L.map(function(x){var q=C[x[0]],k=x[0],cash=CMK_CASH[k]?'$'+k:'';
    return '<button type="button" class="cmk-l" data-k="'+k+'"'+(cash?' onclick="cmkCash(\''+k+'\')"':' disabled')+' aria-label="'+esc(x[1]+' : '+cmkVal(k,q)+', '+cmkPct(q.pct)+(cash?'. Voir '+cash+' dans la communauté':''))+'">'
      +'<span class="cmk-l-t"><b>'+esc(k==='US10Y'?'10 ans':k)+'</b><em>'+esc(x[1])+'</em></span>'
      +cmkSpark(q,56,22,'',cmkTonK(k,q.pct))
      +'<span class="cmk-l-v"><b>'+cmkVal(k,q)+'</b><i class="cmk-pct '+cmkTonK(k,q.pct)+'">'+cmkPct(q.pct)+'</i></span></button>';
  }).join('')
    +(T.length>CMK_VUES?'<button type="button" class="cmk-plus" onclick="cmkTout()" aria-expanded="'+(CMK.tout?'true':'false')+'">'
      +(CMK.tout?'Moins de marchés':'Voir les '+reste+' autres')+cmI(CMK.tout?'haut':'droite')+'</button>':'');
  return cmRsHTML('cmk-mk','Le marché','Le marché','<span data-tip="Cours différés de quelques minutes · un clic montre ce que la communauté en dit">Différé · '+cmkLu()+'</span>',lignes);
}
function cmkAnnoncesHTML(){
  var A=cmkAnnonces();if(!A.l.length)return '';
  var titre=A.quand==='auj'?'Aujourd’hui':'À venir', sous=A.quand==='auj'?'Annonces fortes · heure de Paris':(typeof cmJourHeure==='function'?cmJourHeure(A.quand,''):A.quand).replace(/\s*à\s*$/,'');
  var lignes=A.l.slice(0,4).map(function(e){
    var gl=typeof mtGlose==='function'?mtGlose(e.titre||''):'', dans=cmkDans(e.ts), passe=e.ts<=Date.now();
    return '<div class="cmk-a'+(passe?' passe':'')+'"><span class="cmk-a-h"><b>'+esc(cmkHeure(e.ts))+'</b>'+(dans?'<em>'+esc(dans)+'</em>':'')+'</span>'
      +'<span class="cmk-a-t"><b>'+esc(e.titre||'')+'</b>'+(gl?'<em>'+esc(gl)+'</em>':'')+'</span>'
      +'<button type="button" class="cmk-a-b" onclick="cmkCommenter(\''+esc(String(e.id||''))+'\')" aria-label="Commenter '+esc(e.titre||'')+'" data-tip="La commenter dans le Fil">'+cmI('bulle')+'</button></div>';
  }).join('');
  return cmRsHTML('cmk-ag',titre,titre,'<span>'+esc(sous)+'</span>',lignes);
}
function cmkTendancesHTML(){
  var T=cmkTendances();if(!T.length)return '';
  var C=CMK.c||{};
  var lignes=T.map(function(x,i){
    var q=x.cash?C[x.k]:null, lab=x.cash?'$'+x.k:'#'+(x.t||x.k), go=x.cash?'cmkCash(\''+esc(x.k)+'\')':'sfTag(\''+esc(x.k)+'\')';
    return '<button type="button" class="cmk-tr" onclick="'+go+'"><em class="cmk-tr-r">'+(i+1)+'</em>'
      +'<span class="cmk-tr-t"><b>'+esc(lab)+'</b><span>'+cmPl(x.n,'publication')+(x.cash&&CMK_NOMS[x.k]?' · '+esc(CMK_NOMS[x.k].split(' · ')[0]):'')+'</span></span>'
      +(q&&q.pct!=null?'<i class="cmk-pct '+cmkTonK(x.k,q.pct)+'">'+cmkPct(q.pct)+'</i>':'')+'</button>';
  }).join('');
  return cmRsHTML('cmk-tend','Tendances','Tendances','<span>7 jours</span>',lignes);
}
// Au téléphone (le rail n'est pas là) : une bande qui défile en tête du Fil — la prochaine annonce forte, puis les cours.
function cmkBandeHTML(){
  var A=cmkAnnonces(), C=CMK.c||{}, x='';
  var e=A.l.filter(function(y){return y.ts>Date.now()-3600e3})[0];
  if(e)x+='<button type="button" class="cmk-b ann" onclick="cmkCommenter(\''+esc(String(e.id||''))+'\')">'+cmI('eclair')+'<b>'+esc(e.titre||'')+'</b><em>'+esc(cmkHeure(e.ts))+'</em></button>';
  CMK_COTES.forEach(function(y){var q=C[y[0]];if(!q||q.p==null)return;
    x+='<button type="button" class="cmk-b" '+(CMK_CASH[y[0]]?'onclick="cmkCash(\''+y[0]+'\')"':'disabled')+'><b>'+esc(y[0]==='US10Y'?'10 ans':y[0])+'</b><span>'+cmkVal(y[0],q)+'</span><i class="cmk-pct '+cmkTonK(y[0],q.pct)+'">'+cmkPct(q.pct)+'</i></button>'});
  return x?'<div class="cmk-bande" role="region" aria-label="Le marché et les annonces"><div class="cmk-bande-r">'+x+'</div></div>':'';
}

/* ═══ UN $CASHTAG ═══
   Le Fil filtré sur lui (sf.tag = « $nq ») et, en tête, ce que la communauté en dit : le cours et sa séance, les traders
   qui l'ont tradé aujourd'hui (d'après les trades partagés : longs, shorts), ses publications des sept jours. */
function cmkCash(k){
  k=String(k||'').toUpperCase();if(!k)return;
  if(typeof CMX!=='undefined'&&CMX.ouvert&&typeof cmxPanneau==='function')cmxPanneau('');
  sf.tag='$'+k.toLowerCase();sf.filtre='tous';sf.sec='tout';
  if(soc.onglet!=='fil'){if(typeof socOnglet==='function')socOnglet('fil');else{soc.onglet='fil';renderCommu()}}else renderCommu();
  var t=document.getElementById('cmk-tete');if(t)t.scrollIntoView({block:'start',behavior:cmCalme()?'auto':'smooth'});
  cmkCharger();
}
function cmkCashActif(){return !!(sf.tag&&sf.tag.charAt(0)==='$')}
function cmkPostsDe(k){
  var lim=Date.now()-7*864e5;
  return (soc.posts||[]).filter(function(p){return Number(p.cree||0)>=lim&&!(typeof sfPrive==='function'&&sfPrive(p.uid))&&cmkCashDe(p).indexOf(k)>=0});
}
// Les trades partagés d'aujourd'hui sur ce contrat (et son micro) : qui, combien de longs, combien de shorts.
// Seulement les traders de « Comparer les séances » (socSourcesCmp : ceux qui l'acceptent, les profils privés qui t'ont
// accepté) ; un trade d'autrefois sans son contrat ne compte pas.
function cmkCommu(k){
  var auj=todayISO(), T={n:0,l:0,s:0,u:[]};
  var S=typeof socSourcesCmp==='function'?socSourcesCmp():[];
  S.forEach(function(u){
    var L=(u.jours&&u.jours[auj])||[], a=0;
    L.forEach(function(x){var f=String(x).split('|'),c=String(f[9]||'').toUpperCase(),e=Number(f[2])||0;
      // un partage d'autrefois sans son contrat : deviné au niveau des prix, comme Comparer (scRacine)
      if(!c)c=e>15000&&e<38000?'NQ':e>5200&&e<9000?'ES':'';
      if(!c||(CMK_CASH[c]||c)!==k)return;a++;if(f[4]==='L')T.l++;else if(f[4]==='S')T.s++});
    if(a){T.n++;T.u.push(u.uid)}
  });
  return T;
}
function cmkTeteHTML(){
  var k=sf.tag.slice(1).toUpperCase(), q=CMK.c&&CMK.c[k], P=cmkPostsDe(k), T=cmkCommu(k), tot=T.l+T.s;
  var px=q&&q.p!=null?'<div class="cmk-t-px"><b>'+cmkVal(k,q)+'</b><i class="cmk-pct '+cmkTonK(k,q.pct)+'">'+cmkPct(q.pct)+'</i><span>Différé · '+cmkLu()+'</span></div>':'';
  var com=tot?'<div class="cmk-t-ls"><div class="cmk-t-ls-h"><b>'+cmPl(T.n,'trader')+' l’'+(T.n>1?'ont':'a')+' tradé aujourd’hui</b>'
        +'<span class="cm-pile">'+T.u.slice(0,4).map(function(u){return '<span class="cm-pile-a">'+cmAv(u,sf.noms[u],'xs',false)+'</span>'}).join('')+'</span></div>'
      +'<div class="cmk-t-bar" role="img" aria-label="'+T.l+' longs et '+T.s+' shorts"><i style="width:'+Math.round(T.l/tot*100)+'%"></i></div>'
      +'<div class="cmk-t-bl"><span><b>'+T.l+'</b> long'+(T.l>1?'s':'')+'</span><span><b>'+T.s+'</b> short'+(T.s>1?'s':'')+'</span></div></div>'
    :'<p class="cmk-t-rien">Personne ne l’a encore tradé aujourd’hui dans les séances partagées.</p>';
  return '<section class="cmk-tete" id="cmk-tete" aria-label="$'+esc(k)+' dans la communauté">'
    +'<div class="cmk-t-h"><span class="cmk-t-i" aria-hidden="true">$</span><div class="cmk-t-n"><h3>$'+esc(k)+'</h3><span>'+esc(CMK_NOMS[k]||'Dans la communauté')+'</span></div>'
      +'<button type="button" class="cm-rond" onclick="sf.tag=\'\';renderCommu()" aria-label="Retirer $'+esc(k)+'" data-tip="Tout le Fil">'+cmI('croix')+'</button></div>'
    +px+(q&&q.s&&q.s.length>1?'<div class="cmk-t-g">'+cmkSpark(q,600,96,'grand',cmkTonK(k,q.pct))+'</div>':'')
    +com
    +'<div class="cmk-t-pied"><span>'+cmPl(P.length,'publication')+' ces 7 jours</span>'
      +'<button type="button" class="cm-btn cm-dore" onclick="cmkPublierSur(\''+esc(k)+'\')">'+cmI('plus')+'Publier sur $'+esc(k)+'</button></div>'
  +'</section>';
}
function cmkPublierSur(k){
  if(typeof cmxPublier==='function'&&typeof CMX!=='undefined'&&CMX.on)cmxPublier();
  else{CM.compoOuvert=true;var c=document.querySelector('#soc-host .cm-compo');if(c)c.classList.add('deplie')}
  setTimeout(function(){var ta=document.getElementById('sf-ta');if(!ta)return;if(ta.value.indexOf('$'+k)<0)ta.value=('$'+k+' '+ta.value).replace(/\s+$/,' ');
    try{ta.focus();ta.setSelectionRange(ta.value.length,ta.value.length)}catch(_){}if(typeof sfGrandir==='function')sfGrandir(ta);if(typeof cmCompteur==='function')cmCompteur(ta)},60);
}

/* ═══ LES NOUVELLES PUBLICATIONS EN DIRECT ═══ */
function cmkEcouter(){
  if(CMK.stop||!currentUser)return;
  var F=window.fbFns, db=window.fbDb;if(!F||!db||typeof F.onSnapshot!=='function')return;
  CMK.premier=true;
  try{
    CMK.stop=F.onSnapshot(F.query(F.collection(db,'posts'),F.orderBy('cree','desc'),F.limit(5)),function(snap){
      var L=[];snap.forEach(function(x){L.push(Object.assign({id:x.id},x.data()))});
      if(!soc.posts)return;
      // la première fois, seulement celles d'après la plus récente du Fil (revenir dans la Communauté les retrouve)
      var prem=CMK.premier;CMK.premier=false;
      var haut=(soc.posts||[]).reduce(function(m,p){return Math.max(m,Number(p.cree||0))},0);
      var moi=typeof sfMoi==='function'?sfMoi():'', vus={};(soc.posts||[]).forEach(function(p){vus[p.id]=1});CMK.neufs.forEach(function(p){vus[p.id]=1});
      var n=L.filter(function(p){return !vus[p.id]&&p.uid!==moi&&!(typeof sfPrive==='function'&&sfPrive(p.uid))&&(!prem||Number(p.cree||0)>haut)});
      if(!n.length)return;
      CMK.neufs=n.concat(CMK.neufs).slice(0,20);sf.nouveaux=true;cmkPastille();
    },function(){cmkTaire();if(typeof sfSurveiller==='function')sfSurveiller()});
    // l'écoute remplace le coup d'œil de chaque minute (sfSurveiller : une lecture par minute)
    if(sf.poll){clearInterval(sf.poll);sf.poll=0}
  }catch(_){CMK.stop=null}
}
function cmkTaire(){if(CMK.stop)try{CMK.stop()}catch(_){}CMK.stop=null;CMK.neufs=[]}
function cmkPastille(){
  if(soc.posts&&CMK.neufs.length){var vus={};soc.posts.forEach(function(p){vus[p.id]=1});CMK.neufs=CMK.neufs.filter(function(p){return !vus[p.id]})}
  var b=document.getElementById('sf-neuf');if(!b)return;
  var N=CMK.neufs, U=[];N.forEach(function(p){if(U.indexOf(p.uid)<0)U.push(p.uid)});
  if(!N.length){if(!sf.nouveaux)b.classList.remove('on');return}
  b.innerHTML=cmI('haut')+'<span class="cm-pile">'+U.slice(0,3).map(function(u){return '<span class="cm-pile-a">'+cmAv(u,(sf.noms&&sf.noms[u])||'?','xs',false)+'</span>'}).join('')+'</span>'
    +'<span>'+(N.length>1?N.length+' nouvelles publications':'1 nouvelle publication')+'</span>';
  b.classList.add('on','cmk-n');
  b.setAttribute('aria-label',(N.length>1?N.length+' nouvelles publications':'Une nouvelle publication')+' : les voir');
}

/* ═══ CE QUI CHANGE À L'ÉCRAN ═══ */
function cmkRailHTML(){return cmkMarcheHTML()+cmkAnnoncesHTML()+cmkTendancesHTML()}
function cmkMaj(){
  if(currentView!=='commu'||soc.onglet!=='fil')return;
  var r=document.querySelector('#soc-host .cm-fil-rail');
  if(r){
    var h=cmkRailHTML(), z=r.querySelector(':scope>.cmk-rail');
    if(!z){z=document.createElement('div');z.className='cmk-rail';var dm=r.querySelector(':scope>.cm-rail-dem');r.insertBefore(z,dm?dm.nextSibling:r.firstChild)}
    if(z.cmkSig===undefined)z.cmkSig=CMK.railH;
    if(z.cmkSig!==h){z.cmkSig=h;z.innerHTML=h;if(typeof cmRailCaler==='function')cmRailCaler()}
  }
  var m=document.querySelector('#soc-host .cm-fil-main'), b=cmkBandeHTML(), x=m&&m.querySelector(':scope>.cmk-bande');
  if(m){
    if(!b&&x)x.remove();
    else if(b&&(!x||x.cmkSig!==b)){var t=document.createElement('div');t.innerHTML=b;var nb=t.firstChild;nb.cmkSig=b;
      if(x){var sl=x.querySelector('.cmk-bande-r'),sx=sl?sl.scrollLeft:0;x.replaceWith(nb);var s2=nb.querySelector('.cmk-bande-r');if(s2)s2.scrollLeft=sx}
      else m.insertBefore(nb,m.firstChild)}
  }
  var te=document.getElementById('cmk-tete');
  if(cmkCashActif()){var nh=cmkTeteHTML();if(te){if(te.outerHTML!==nh){var d=document.createElement('div');d.innerHTML=nh;te.replaceWith(d.firstChild)}}}
}
function cmkMinute(){
  if(currentView!=='commu'||soc.onglet!=='fil'||document.hidden)return;
  cmkCharger();cmkMaj();
}
(function(){
  // Les $cashtags d'un texte deviennent des liens (comme les #hashtags).
  var bT=sfTexteHTML;
  sfTexteHTML=function(t){
    var h=bT.apply(this,arguments);
    return h.replace(/(^|[\s(>])\$([A-Za-z][A-Za-z0-9]{0,5})\b/g,function(m,a,k){
      return a+'<a class="cm-tag cmk-cash" role="button" tabindex="0" onclick="event.stopPropagation();cmkCash(\''+k.toUpperCase()+'\')" onkeydown="cmEntree(event)">$'+k.toUpperCase()+'</a>';
    });
  };
  // Le Fil filtré sur un $cashtag : ses publications (le texte, ou le contrat de la séance publiée).
  var bF=sfFiltrer;
  sfFiltrer=function(l){
    if(!cmkCashActif())return bF.apply(this,arguments);
    var k=sf.tag.slice(1).toUpperCase(), tag=sf.tag;sf.tag='';
    try{return bF.call(this,l).filter(function(p){return cmkCashDe(p).indexOf(k)>=0})}finally{sf.tag=tag}
  };
  // Le rail : le marché, aujourd'hui et les tendances, juste après les demandes d'abonnement.
  var bRail=sfRailHTML;
  sfRailHTML=function(){
    var r=cmkRailHTML(), h=bRail.apply(this,arguments), z='<div class="cmk-rail">'+r+'</div>';CMK.railH=r;
    try{var dem='<div class="cm-rail-dem">'+sfDemandesHTML()+'</div>';if(h.indexOf(dem)===0)return dem+z+h.slice(dem.length)}catch(_){}
    return z+h;
  };
  // Le Fil : la bande du téléphone, le rail, la carte d'un $cashtag, l'écoute des nouvelles publications.
  var bR=sfRendre;
  sfRendre=function(host){
    var r=bR.apply(this,arguments);
    try{
      if(cmkCashActif()){var l=host.querySelector('.cm-liste');if(l)l.insertAdjacentHTML('afterbegin',cmkTeteHTML())}
      cmkMaj();cmkPastille();
      if(soc.posts!==null)cmkEcouter();
      if(!CMK.minute)CMK.minute=setInterval(cmkMinute,60000);
      cmkCharger();
    }catch(e){console.error('communauté, marché :',e)}
    return r;
  };
  // « Nouvelles publications » : celles qui sont arrivées en direct se posent en tête du Fil, sans recharger.
  var bN=sfRafraichir;
  sfRafraichir=function(){
    if(!CMK.neufs.length||!soc.posts)return bN.apply(this,arguments);
    var vus={};soc.posts.forEach(function(p){vus[p.id]=1});
    soc.posts=CMK.neufs.filter(function(p){return !vus[p.id]}).concat(soc.posts);
    CMK.neufs=[];sf.nouveaux=false;
    var b=document.getElementById('sf-neuf');if(b){b.classList.remove('on','cmk-n')}
    window.scrollTo({top:0,behavior:cmCalme()?'auto':'smooth'});
    renderCommu();if(typeof socImages==='function')socImages();
  };
  // Quitter la Communauté (ou se déconnecter) : l'écoute s'arrête.
  var bS=window.switchView;
  window.switchView=function(v){var r=bS.apply(this,arguments);if(v!=='commu')cmkTaire();return r};
  if(typeof logout==='function'){var bL=logout;logout=function(){cmkTaire();return bL.apply(this,arguments)}}
  // Tant que l'écoute est là, plus de coup d'œil chaque minute.
  if(typeof sfSurveiller==='function'){var bV=sfSurveiller;sfSurveiller=function(){if(CMK.stop)return;return bV.apply(this,arguments)}}
})();
