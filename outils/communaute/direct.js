/* ═══ EN DIRECT DANS LA COMMUNAUTÉ (outils/communaute/direct.js, préfixe cml, état CML) ═══
   Une des idées de la synchro Tradovate choisies par l'utilisateur (18 octobre 2026) : « Quand tu trades, un anneau
   « En direct » entoure ta photo, comme sur Instagram. Tes abonnés voient tes trades apparaître sur les bougies avec
   quelques minutes de différé, pour que personne ne te copie en temps réel. Le net n'apparaît que si tu le choisis, et tout
   reste au choix du trader. »
   - Au choix du trader (Communauté → Ta présence) : « En direct » (éteint par défaut), le différé (5, 10 ou 15 min), « Montrer
     mon net » (éteint par défaut). Gardé dans data.social.direct = {on, del, net}.
   - L'écriture (l'onglet du trader, cmlPublier) : direct/{uid} = {uid, p (pseudo), deb, maj, del, sym, tr (les trades déjà
     sortis il y a plus que le différé : 'e|x|ent|sor|sens|qty' en secondes UTC), pos ('e|ent|sens|qty', une position ouverte
     depuis plus que le différé), n, net (seulement si choisi), fin}. Le différé est tenu à la source : rien de plus récent
     ne quitte l'onglet. Les trades viennent de la synchro (o:'x') ; une même position copiée sur un groupe n'en fait qu'une.
     En direct = une position ouverte, ou un trade sorti depuis moins de 30 min ; fini, le document le dit (fin). Une écriture
     au plus toutes les 30 s, seulement quand quelque chose change (ou la minute, pour dire qu'on est toujours là).
   - La lecture (les autres) : direct/{uid} de chaque trader suivi (getDoc, une fois par minute pendant que la Communauté est
     ouverte) ; en direct = pas fini, écrit il y a moins de 3 min.
   - Sans la règle Firestore « direct » (à publier, voir CLAUDE.md), l'écriture est refusée sans bruit et les réglages le
     disent ; le reste de la Communauté ne change pas. */
var CML={ko:false,dernier:'',derEcrit:0,fin:true,vus:{},lu:0,timer:0,lectT:0,ouvert:null,G:null};
var CML_DELAIS=[5,10,15], CML_ACTIF=30*60, CML_FRAIS=3*60*1000;
function cmlE(s){return typeof esc==='function'?esc(s):String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function cmlUid(){try{if(typeof currentUser!=='undefined'&&currentUser&&currentUser.uid)return currentUser.uid}catch(_){}return ''}
function cmlFb(){var F=window.fbFns;return F&&window.fbDb&&F.doc&&F.setDoc&&F.getDoc&&cmlUid()?F:null}
function cmlReg(d){d=d||getUserData()||{};var s=d.social&&d.social.direct||{};return {on:s.on===true,del:CML_DELAIS.indexOf(Number(s.del))>=0?Number(s.del):5,net:s.net===true}}
function cmlUsd(v){var n=Math.round(Number(v)||0);return (n>0?'+':n<0?'−':'')+'$'+Math.abs(n).toLocaleString('en-US')}
function cmlPts(v){var n=Math.round((Number(v)||0)*100)/100;return (n>0?'+':n<0?'−':'')+Math.abs(n).toLocaleString('en-US',{maximumFractionDigits:2})+' pts'}
function cmlHM(ms){try{return new Date(ms).toLocaleTimeString('fr-FR',{timeZone:'Europe/Paris',hour:'2-digit',minute:'2-digit'})}catch(_){return ''}}

/* ── L'écriture : ce que tes abonnés peuvent voir, avec le différé ── */
function cmlCalcul(now){
  var d=getUserData();if(!d||!d.accounts)return null;
  var R=cmlReg(d), auj=typeof todayISO==='function'?todayISO():'', tz=typeof sgFuseau==='function'?sgFuseau():'Europe/Paris';
  var lim=Math.floor(now/1000)-R.del*60, vus={}, tr=[], net=0, racine='', dernierX=0, premier=Infinity;
  Object.keys(d.accounts).forEach(function(k){
    var a=d.accounts[k];if(!a||!a.tvx)return;
    ['challenge','funded'].forEach(function(ph){
      var pd=a[ph];if(!pd||!pd.tv||!Array.isArray(pd.tv.trades))return;
      var f=null;try{f=typeof tvTauxFn==='function'?tvTauxFn(pd,a):null}catch(_){f=null}
      pd.tv.trades.forEach(function(t){
        if(!t||t.date!==auj||t.o!=='x')return;
        var e=sgUtc(t.date,t.t0,tz), x=e+Math.max(0,Number(t.sec)||0);
        premier=Math.min(premier,e);dernierX=Math.max(dernierX,x);
        if(!racine&&typeof sgRacine==='function')racine=sgRacine(t.sym);
        if(x>lim)return;                                   // pas encore sorti du différé
        var cle=[e,x,t.ent,t.sor,t.sens,t.qty].join('|');
        if(vus[cle])return;vus[cle]=1;
        tr.push(cle);
        var n=Number(t.brut)||0;if(f&&typeof tvNet==='function')try{n=tvNet(t,f)}catch(_){}
        net+=n;
      });
    });
  });
  // La position ouverte (la synchro) : seulement si elle est ouverte depuis plus que le différé.
  var P=typeof tvxPositions==='function'?tvxPositions():[], pos='', ouverte=false;
  P.forEach(function(p){
    if(!p||!p.q)return;ouverte=true;
    if(!racine&&typeof sgRacine==='function')racine=sgRacine(p.sym);
    var e=p.t0!=null?Math.floor(p.t0/1000):null;
    if(e!=null)premier=Math.min(premier,e);
    if(!pos&&e!=null&&e<=lim)pos=[e,p.px!=null?p.px:'',p.q>0?'L':'S',Math.abs(p.q)].join('|');
  });
  var actif=ouverte||(dernierX&&Math.floor(now/1000)-dernierX<CML_ACTIF);
  tr.sort(function(a,b){return Number(a.split('|')[0])-Number(b.split('|')[0])});
  if(tr.length>120)tr=tr.slice(-120);
  return {actif:!!actif,deb:isFinite(premier)?premier*1000:now,del:R.del,sym:racine||'',tr:tr,pos:pos,n:tr.length,net:R.net?Math.round(net*100)/100:null};
}
async function cmlPublier(force){
  var R=cmlReg();if(!R.on&&!(CML.fin===false))return;
  var F=cmlFb();if(!F||CML.ko)return;
  var now=Date.now(), C=R.on?cmlCalcul(now):null;
  var d=getUserData()||{}, pseudo=d.social&&d.social.pseudo?String(d.social.pseudo):'';
  var doc;
  if(C&&C.actif){
    doc={uid:cmlUid(),p:pseudo,deb:C.deb,maj:now,del:C.del,sym:C.sym,tr:C.tr,pos:C.pos,n:C.n,fin:0};
    if(C.net!=null)doc.net=C.net;
  }else{
    if(CML.fin)return;                                    // rien en direct, rien à dire
    doc={uid:cmlUid(),p:pseudo,maj:now,fin:now,tr:[],pos:'',n:0,del:R.del,sym:C?C.sym:'',deb:0};
  }
  var sig=JSON.stringify(Object.assign({},doc,{maj:0}));
  if(!force&&sig===CML.dernier&&now-CML.derEcrit<60000)return;   // rien de neuf : une fois par minute pour dire « toujours là »
  if(!force&&now-CML.derEcrit<30000&&sig!==CML.dernier&&!doc.fin){clearTimeout(CML.plan);CML.plan=setTimeout(function(){cmlPublier()},30000-(now-CML.derEcrit));return}
  CML.dernier=sig;CML.derEcrit=now;
  try{await F.setDoc(F.doc(window.fbDb,'direct',cmlUid()),doc);CML.fin=!!doc.fin}
  catch(e){if(/permission|insufficient/i.test(String(e&&(e.code||e.message)||''))){CML.ko=true;try{if(typeof cmlReglagesMaj==='function')cmlReglagesMaj()}catch(_){}}}
}
function cmlDemarrer(){
  clearInterval(CML.timer);
  CML.timer=setInterval(function(){try{cmlPublier()}catch(_){}},60000);
  setTimeout(function(){try{cmlPublier()}catch(_){}},2000);
}
(function(){
  window.addEventListener('jd-tvx-positions',function(){try{cmlPublier()}catch(_){}});
  var oA=window.tvAppliquer;
  if(typeof oA==='function')window.tvAppliquer=async function(){var r=await oA.apply(this,arguments);try{cmlPublier()}catch(_){}return r};
  var oE=window.enterApp;
  if(typeof oE==='function')window.enterApp=async function(){var r=await oE.apply(this,arguments);try{cmlDemarrer()}catch(_){}return r};
})();

/* ── La lecture : les traders suivis qui sont en direct ── */
function cmlEnDirect(uid){var x=CML.vus[uid];return !!(x&&x.doc&&!x.doc.fin&&Date.now()-Number(x.doc.maj||0)<CML_FRAIS)}
function cmlDoc(uid){var x=CML.vus[uid];return x&&x.doc||null}
async function cmlLire(uids,force){
  var F=window.fbFns;if(!F||!F.getDoc||!F.doc||!window.fbDb)return [];
  var now=Date.now(), L=(uids||[]).filter(function(u,i,a){return u&&a.indexOf(u)===i}).slice(0,80), chg=false;
  await Promise.all(L.map(async function(u){
    var x=CML.vus[u];if(!force&&x&&now-x.lu<55000)return;
    try{var s=await F.getDoc(F.doc(window.fbDb,'direct',u));var doc=s&&s.exists&&s.exists()?s.data():null;
      if(JSON.stringify(doc)!==JSON.stringify(x&&x.doc))chg=true;CML.vus[u]={doc:doc,lu:now}}
    catch(_){CML.vus[u]={doc:null,lu:now,ko:1}}
  }));
  if(chg)try{window.dispatchEvent(new CustomEvent('jd-cml-direct'))}catch(_){}
  return L.filter(cmlEnDirect);
}

/* ── La visionneuse : sa séance en direct, sur les bougies, avec le différé ── */
function cmlTrades(doc){
  return (doc&&Array.isArray(doc.tr)?doc.tr:[]).map(function(s){var q=String(s).split('|');
    var e=Number(q[0]),x=Number(q[1]),ent=Number(q[2]),sor=Number(q[3]),sens=q[4]==='S'?'S':'L',qty=Number(q[5])||1;
    var pts=sens==='L'?sor-ent:ent-sor;
    return {t:{sens:sens,qty:qty,ent:ent,sor:sor,t0:'',t1:''},e:e,x:x,net:pts,pts:pts}}).filter(function(T){return isFinite(T.e)&&isFinite(T.x)&&T.x>=T.e});
}
function cmlPos(doc){var s=doc&&doc.pos?String(doc.pos):'';if(!s)return null;var q=s.split('|');var e=Number(q[0]);if(!isFinite(e))return null;
  return {e:e,ent:Number(q[1]),sens:q[2]==='S'?'S':'L',qty:Number(q[3])||1}}
async function cmlVoir(uid){
  var x=CML.vus[uid];if(!x||!x.doc)await cmlLire([uid],true);
  var doc=cmlDoc(uid);if(!doc)return;
  CML.ouvert={uid:uid,avant:document.activeElement};
  var ov=document.getElementById('cm-live');
  if(!ov){ov=document.createElement('div');ov.id='cm-live';ov.className='cml-ov';ov.setAttribute('data-casse','non');ov.setAttribute('data-lx','non');document.body.appendChild(ov);
    ov.addEventListener('keydown',cmlClavier);ov.addEventListener('click',function(e){if(e.target===ov)cmlFermer()})}
  ov.classList.add('on');document.documentElement.classList.add('cml-actif');
  cmlRendre();
  clearInterval(CML.lectT);CML.lectT=setInterval(async function(){if(!CML.ouvert)return;await cmlLire([CML.ouvert.uid],true);cmlRendre(true)},30000);
  setTimeout(function(){var b=ov.querySelector('.cml-x');if(b)try{b.focus({preventScroll:true})}catch(_){}},60);
}
function cmlRendre(maj){
  var ov=document.getElementById('cm-live');if(!ov||!CML.ouvert)return;
  var uid=CML.ouvert.uid, doc=cmlDoc(uid);if(!doc)return;
  var live=cmlEnDirect(uid), T=cmlTrades(doc), P=cmlPos(doc), nom=doc.p||'Un trader';
  var gain=T.filter(function(t){return t.pts>0}).length, pts=T.reduce(function(s,t){return s+t.pts},0);
  var sig=JSON.stringify([doc.tr,doc.pos,doc.net,doc.fin,live]);
  if(maj&&ov.dataset.sig===sig){var h=ov.querySelector('.cml-maj');if(h)h.textContent='Mis à jour à '+cmlHM(Number(doc.maj)||Date.now());return}
  ov.dataset.sig=sig;
  var av=typeof sfAvatar==='function'?sfAvatar(uid,nom,'cml-av',false):'';
  ov.innerHTML='<div class="cml-f" role="dialog" aria-modal="true" aria-labelledby="cml-t">'
    +'<header class="cml-tete">'+av+'<div><b id="cml-t">'+cmlE(nom)+'</b>'
      +'<em>'+(live?'<span class="cml-badge">EN DIRECT</span>':'<span class="cml-badge fini">Terminé</span>')+' Différé de '+cmlE(doc.del||5)+' min'+(doc.deb?' · depuis '+cmlHM(Number(doc.deb)):'')+'</em></div>'
      +'<button type="button" class="cml-x" onclick="cmlFermer()" aria-label="Fermer">'+(typeof jdSF==='function'&&JD_SF.xmark?jdSF('xmark','cml-sf'):'×')+'</button></header>'
    +'<div class="sg sg-com cml-sg"><div class="sg-h"><b>'+cmlE(doc.sym||'—')+'</b><span class="sg-etat"></span></div><div class="sg-zone"><div class="sg-c"></div><div class="sg-tip" aria-hidden="true"></div></div></div>'
    +'<div class="cml-k">'
      +'<div><span>Trades</span><b>'+T.length+'</b><small>'+gain+' gagnant'+(gain>1?'s':'')+'</small></div>'
      +'<div><span>'+(doc.net!=null?'Net de la séance':'Points')+'</span><b class="'+((doc.net!=null?doc.net:pts)>0?'hausse':(doc.net!=null?doc.net:pts)<0?'baisse':'')+'">'+(doc.net!=null?cmlUsd(doc.net):cmlPts(pts))+'</b><small>'+(doc.net!=null?'avec le différé':'le net reste privé')+'</small></div>'
      +'<div><span>Position</span><b>'+(P?(P.sens==='L'?'Long ':'Short ')+P.qty:'—')+'</b><small>'+(P?'depuis '+cmlHM(P.e*1000):live?'à plat (avec le différé)':'')+'</small></div>'
    +'</div>'
    +'<p class="cml-pied"><span class="cml-maj">Mis à jour à '+cmlHM(Number(doc.maj)||Date.now())+'</span> · les trades arrivent avec '+cmlE(doc.del||5)+' minutes de différé : personne ne les voit en temps réel.</p>'
  +'</div>';
  cmlGraphe(doc,T,P);
}
async function cmlGraphe(doc,T,P){
  var el=document.querySelector('#cm-live .cml-sg');if(!el||!doc.sym||typeof sgCharger!=='function')return;
  var now=Math.floor(Date.now()/1000), lim=now-(Number(doc.del)||5)*60;
  var de=Math.min.apply(null,T.map(function(t){return t.e}).concat(P?[P.e]:[]).concat([Math.floor((Number(doc.deb)||Date.now())/1000)]));
  var a=Math.max.apply(null,T.map(function(t){return t.x}).concat([de+60,Math.min(lim,now)]));
  if(typeof sgEtat==='function')sgEtat(el,'Chargement…');
  var tf=(a-de)>3*3600?'5m':'1m', D=await sgCharger(doc.sym,tf,de,a);
  if(!el.isConnected)return;
  var err=typeof sgErreur==='function'?sgErreur(D):(D&&D.bougies&&D.bougies.length?'':'Pas de bougies');
  if(err){sgEtat(el,err,'ko');return}
  // Les bougies aussi s'arrêtent au différé.
  D=Object.assign({},D,{bougies:D.bougies.filter(function(b){return b[0]<=lim})});
  if(!D.bougies.length){sgEtat(el,'Les bougies arrivent avec le différé','info');return}
  sgEtat(el,'','');
  var L=T.slice();if(P)L.push({t:{sens:P.sens,qty:P.qty,ent:P.ent,sor:undefined},e:P.e,x:P.e,net:0,pos:1});
  if(CML.G){try{CML.G.chart.remove()}catch(_){}}
  CML.G=sgCreer(el.querySelector('.sg-c'),el.querySelector('.sg-tip'),D,L,de,a,function(x){
    var t=x.t;return '<div><b>'+(t.sens==='L'?'Long':'Short')+' '+t.qty+'</b>'+(x.pos?' <span>position ouverte</span>':' <span class="'+(x.pts>=0?'up':'down')+'">'+cmlPts(x.pts)+'</span>')
      +'<em>Entrée '+cmlHM(x.e*1000)+(t.ent?' à '+t.ent:'')+'</em>'+(x.pos?'':'<em>Sortie '+cmlHM(x.x*1000)+' à '+t.sor+'</em>')+'</div>'});
  try{var rv={color:'#5A5A61',width:1,style:0,labelBackgroundColor:'#3A3A3C'};CML.G.chart.applyOptions({crosshair:{vertLine:rv,horzLine:rv}})}catch(_){}
}
function cmlFermer(){
  var ov=document.getElementById('cm-live');if(!ov)return;
  clearInterval(CML.lectT);if(CML.G){try{CML.G.chart.remove()}catch(_){}CML.G=null}
  ov.classList.remove('on');ov.innerHTML='';ov.dataset.sig='';document.documentElement.classList.remove('cml-actif');
  var a=CML.ouvert&&CML.ouvert.avant;CML.ouvert=null;if(a&&a.isConnected)try{a.focus({preventScroll:true})}catch(_){}
}
function cmlClavier(e){
  var ov=document.getElementById('cm-live');if(!ov||!ov.classList.contains('on'))return;
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();cmlFermer();return}
  if(e.key==='Tab'){var L=[].slice.call(ov.querySelectorAll('button')).filter(function(b){return b.offsetParent!==null});if(!L.length)return;
    var i=L.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();L[L.length-1].focus()}else if(!e.shiftKey&&(i<0||i===L.length-1)){e.preventDefault();L[0].focus()}}
}
