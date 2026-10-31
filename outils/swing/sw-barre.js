/* ═══ MINOTOR — LA BARRE DU HAUT EN MODE SWING (outils/swing/sw-barre.js) ═══
   Demande de l'utilisateur (18 octobre 2026) : « finaliser toutes les sections pour le swing ». La barre du haut en mode
   Swing ; le mode Scalping ne change pas (jdTickSwing rend null, la veille ne regarde rien, la bande d'avant reste) :
   1. La bande défilante (outils/design/v5.js, bandeau(), par son crochet window.jdTickSwing) : après « Net réel »
      (inchangé), tes positions ouvertes — le sens dans une tuile ronde grise (▲ long, ▼ short : un sens n'est ni un gain ni
      une perte), l'actif, le latent en dollars sur le cours estimé en direct (« ≈ ») ou différé (swCours, le cache du
      cockpit : le même chiffre que la carte de la position), vert ou rouge, et son multiple de R (« sans stop » en orange) —,
      puis les comptes du swing seulement (jdCompteDuMode), dessinés comme avant. Un clic sur une position mène au cockpit,
      à sa carte (swnAller). Les cours se relisent toutes les 30 s ; le latent change à sa place, sans faire repartir le
      défilement (swnTkPoser) ; seule une position ouverte, clôturée ou retouchée redessine la bande.
   2. Les alertes de tes positions, en mode Swing seulement, quand une position est ouverte ; chacune une fois, gardée comme
      les annonces dans notifs.nv (« sw:d: », « sw:f: », « sw:w: », « sw:s: ») :
      - « Annonce forte demain » : la veille au soir (dès 18 h, heure de Paris ; le vendredi soir, « lundi ») d'une annonce
        américaine à fort impact (ntfFortes : l'agenda des annonces, sinon MACRO_CAL) ; elle dit tes positions ouvertes et
        celles sans stop, et prend la place de « Demain, jour d'annonces » (même soirée, mêmes annonces) ;
      - « À plat à 22:59 » : un quart d'heure avant l'heure de flat d'un compte qui interdit la nuit et porte une position
        (swRegle : la règle de sa firme dans le comparateur ; « Ce compte l'autorise » la fait taire) — celles d'un même
        relevé ensemble, la position déjà gardée la nuit le dit ;
      - « Week-end dans 1 h » : le vendredi, l'heure qui précède la fermeture du week-end (swcWe : 17 h à New York), tes
        positions exposées, celles sans stop, et le gap d'un week-end sur dix quand le cockpit l'a lu (un titre court : il
        tient à côté de l'heure ; puis « Week-end : marché fermé ») ;
      - « Position sans stop » : une fois par position ouverte sans stop (plusieurs d'un coup : une seule notification).
      Une carte du centre de notifications et une bulle sur le côté, comme les autres (ntfContenu) ; un clic mène à la
      position, dans le cockpit. Les bulles attendent comme les autres (notifBullesPossibles) et pendant la feuille d'une
      position (#sw-f) : elles restent alors dans la cloche.
   3. Mon profil → Préférences : « Alertes de tes positions », pour un membre qui a le swing (jdASwing) ; notifs.swing = false
      les coupe.
   Jamais un conseil d'achat ou de vente : l'heure des règles, le calendrier, tes positions. */

var SWN={vals:null,raf:0,tm:0,tv:0,mode:null};
var SWN_FLAT=15*60e3, SWN_WE=60*60e3;
function swnSwing(){return typeof jdMode==='function'&&jdMode()==='swing'}

/* ══════════ 1. La bande défilante ══════════ */
// Une position : son sens, son actif (le contrat, sinon le symbole), le latent sur tous ses comptes et son multiple de R.
function swnTkVal(p){
  var I=swInst(p),c=null;try{c=swCours(p)}catch(_){c=null}
  var ok=!!(c&&swNum(c.p)&&swNum(+p.entree)),n=swNbC(p);
  return {id:String(p.id||''),nom:String(I.fut?I.court:(I.y||I.court)||'').slice(0,12),long:p.sens!=='short',
    lat:ok?Math.round(swPL1(p,c.p)*n*100)/100:null,R:ok?swRmult(p,c.p):null,est:ok&&!!c.est,sans:!swNum(+p.stop)};
}
function swnLatTxt(v){return v.lat==null?'—':(v.est?'≈ ':'')+swUsd(v.lat,true)}
function swnLatCl(v){return 'v2-tk-v swn-lat'+(v.lat>0?' up':v.lat<0?' down':'')}
function swnRTxt(v){return v.sans?'sans stop':v.R==null?'':(typeof swcR==='function'?swcR(v.R):'')}
function swnRCl(v){return 'v2-tk-p swn-r'+(v.sans?' swn-sans':v.R>0?' up':v.R<0?' down':'')}
function swnTkLib(v){
  return (v.long?'Long ':'Short ')+v.nom+' : '+(v.lat==null?'latent pas encore connu':'latent '+swUsd(v.lat,true)+(v.est?' (cours estimé en direct)':''))
    +(v.sans?', sans stop':v.R!=null?', '+swnRTxt(v):'')+'. Ouvrir dans le cockpit';
}
function swnTkHTML(v){
  return '<span class="v2-tk swn-tk" data-swp="'+swE(v.id)+'" role="button" tabindex="-1" aria-label="'+swE(swnTkLib(v))+'">'
    +'<i class="swn-tk-s'+(v.long?'':' short')+'" aria-hidden="true">'+(v.long?'▲':'▼')+'</i>'
    +'<b>'+swE(v.nom)+'</b>'
    +'<span class="'+swnLatCl(v)+'">'+swE(swnLatTxt(v))+'</span>'
    +'<span class="'+swnRCl(v)+'">'+swE(swnRTxt(v))+'</span>'
    +'</span>';
}
// Les cours des positions ouvertes : ceux du cockpit (swCharger garde chaque source 30 s, le direct estimé 10 s en séance).
function swnCours(P){
  try{
    swCharger('cotes');
    if(typeof swDirectUtile==='function'&&swDirectUtile())swCharger('direct');
    var autres=P.map(swInst).filter(function(I){return !I.c&&I.y}).map(function(I){return I.y}).filter(function(x,i,a){return a.indexOf(x)===i}).slice(0,20);
    if(autres.length)swCharger('spark',autres.join(','));
  }catch(_){}
}
/* Les positions ouvertes de la bande : le réel seulement (outils/demo/). Une position dont tous les comptes sont démo n'y est
   pas ; une position sur des comptes réels et démo n'y compte que ses comptes réels (une copie sans ses comptes démo : son
   latent et sa taille sont ceux du réel) ; une position hors compte Minotor est du réel. Sans compte démo : les mêmes. */
function swnReelles(d){
  var A=(d&&d.accounts)||{}, demo=function(k){return !!A[k]&&typeof estDemo==='function'&&estDemo(A[k])};
  return swOuvertes(d).map(function(p){
    var C=Array.isArray(p.comptes)?p.comptes:[];
    if(!C.some(demo))return p;
    var ex=C.filter(function(k){return !!A[k]});
    if(ex.length&&ex.every(demo))return null;
    var q={};for(var x in p)q[x]=p[x];
    q.comptes=C.filter(function(k){return !demo(k)});
    return q;
  }).filter(Boolean);
}
/* Le crochet de la bande (v5.js) : en mode Swing, les comptes du swing seulement, tes positions après le net réel, et la
   signature de leur forme (pas des cours : le latent change à sa place, sans redessiner la bande). Null en Scalping. */
window.jdTickSwing=function(items,d){
  try{
    if(!swnSwing())return null;
    d=d||(typeof getUserData==='function'?getUserData():null)||{};
    var po=typeof swcPortes==='function'?swcPortes(d):undefined;
    var L=(items||[]).filter(function(x){return jdCompteDuMode(x.k,'swing',d,po)});
    var P=swnReelles(d);if(P.length)swnCours(P);
    var V=P.map(swnTkVal),M={};V.forEach(function(v){M[v.id]=v});
    SWN.vals=M;
    if(!SWN.raf)SWN.raf=requestAnimationFrame(function(){SWN.raf=0;swnTkPoser()});
    return {items:L,html:V.map(swnTkHTML).join(''),
      sig:V.map(function(v){return v.id+'.'+(v.long?'l':'s')+'.'+v.nom+'.'+(v.lat==null?0:1)+(v.R==null?0:1)+(v.sans?1:0)}).join(',')};
  }catch(e){console.warn('swing, bande :',e);return null}
};
// Le latent et le R de chaque position, à leur place dans la bande (les deux copies du ruban).
function swnTkPoser(){
  var M=SWN.vals;if(!M)return;
  document.querySelectorAll('.v2-tick .swn-tk[data-swp]').forEach(function(el){
    var v=M[el.getAttribute('data-swp')];if(!v)return;
    var a=el.querySelector('.swn-lat'),r=el.querySelector('.swn-r'),t,c;
    if(a){t=swnLatTxt(v);c=swnLatCl(v);if(a.textContent!==t)a.textContent=t;if(a.className!==c)a.className=c}
    if(r){t=swnRTxt(v);c=swnRCl(v);if(r.textContent!==t)r.textContent=t;if(r.className!==c)r.className=c}
    t=swnTkLib(v);if(el.getAttribute('aria-label')!==t)el.setAttribute('aria-label',t);
  });
}
function swnTickMaj(){clearTimeout(SWN.tm);SWN.tm=setTimeout(function(){if(typeof window.jdTickMaj==='function')window.jdTickMaj()},30)}
// Une position, dans le cockpit : le bloc « Tes positions », puis sa carte, qui s'allume (le filet la suit si le bloc se
// redessine entre-temps, quand ses cours arrivent : swBloc, plus bas).
function swnAller(id){
  if(typeof swAller!=='function')return;
  swAller('pos');
  if(!id||id==='pos')return;
  var k=0,t=setInterval(function(){
    var e=document.getElementById('sw-p-'+id);
    if(e&&e.offsetParent!==null){
      clearInterval(t);
      setTimeout(function(){
        e=document.getElementById('sw-p-'+id)||e;
        var y=e.getBoundingClientRect().top+window.scrollY-130;
        window.scrollTo({top:Math.max(0,y),behavior:swCalme()?'auto':'smooth'});
        swnViser(e);
      },swCalme()?0:420);
    }else if(++k>40)clearInterval(t);
  },120);
}
function swnViser(e){
  var v=SWN.vise&&document.getElementById(SWN.vise.id);if(v){v.classList.remove('swn-vise');v.style.animationDelay=''}
  SWN.vise={id:e.id,t0:Date.now()};
  e.style.animationDelay='';e.classList.remove('swn-vise');void e.offsetWidth;e.classList.add('swn-vise');
  clearTimeout(SWN.tv);SWN.tv=setTimeout(function(){var x=SWN.vise&&document.getElementById(SWN.vise.id);if(x){x.classList.remove('swn-vise');x.style.animationDelay=''}SWN.vise=null},2400);
}
document.addEventListener('click',function(e){
  var t=e.target&&e.target.closest&&e.target.closest('.v2-tick .swn-tk[data-swp]');
  if(t)swnAller(t.getAttribute('data-swp'));
});

/* ══════════ 2. Les alertes de tes positions ══════════ */
function swnTitre(t){var s=String(t||'');return /^FOMC$/i.test(s)?'Décision de la Fed':typeof swTitre==='function'?swTitre(s):s}
function swnNoms(L){
  L=(L||[]).map(function(x){return swE(x)});
  return L.length<=2?L.join(' et '):L.slice(0,2).join(', ')+' et '+(L.length-2)+' autre'+(L.length>3?'s':'');
}
function swnPosTxt(P){
  P=P||[];
  return P.slice(0,2).map(function(q){return '<b>'+swE(q.n)+'</b> '+(q.s==='short'?'short':'long')+(q.h?' (gardée la nuit)':'')}).join(', ')
    +(P.length>2?' et '+(P.length-2)+' autre'+(P.length>3?'s':''):'');
}
// Les annonces d'un jour, réunies par heure de Paris : « <b>CPI</b>, <b>PPI</b> demain à 14:30, puis <b>…</b> à 20:00 ».
function swnAnnTxt(ev,jour){
  var par={},ordre=[];
  (ev||[]).forEach(function(e){var h=ntfParis(e.ts).hm,t=swnTitre(e.titre);if(!par[h]){par[h]=[];ordre.push(h)}if(par[h].indexOf(t)<0)par[h].push(t)});
  return {n:ordre.length,txt:ordre.slice(0,3).map(function(h,i){var l=par[h];
      return l.slice(0,2).map(function(t){return '<b>'+swE(t)+'</b>'}).join(', ')+(l.length>2?' et '+(l.length-2)+' autre'+(l.length>3?'s':''):'')+(i===0?' '+jour:'')+' à '+h}).join(', puis ')
    +(ordre.length>3?' (et '+(ordre.length-3)+' autre'+(ordre.length>4?'s':'')+')':'')};
}
// Ce que dit une alerte (le titre, le texte, où elle mène) : lu par ntfContenu, à chaque affichage (les délais suivent l'heure).
function swnContenu(x){
  var C={t:'',b:'',a:['swing','pos']},now=Date.now(),m;
  if(x.t==='sw-annonce'){
    var A=swnAnnTxt(x.ev,x.jour||'demain');
    C.t=(A.n>1?'Annonces fortes ':'Annonce forte ')+(x.jour||'demain');
    C.b=A.txt+' · '+swPlur(+x.n||0,'position ouverte','positions ouvertes')+(x.ns?', '+x.ns+' sans stop':'')+'.';
  }else if(x.t==='sw-flat'){
    var G=Array.isArray(x.G)?x.G:[],hs=[];
    G.forEach(function(g){var h=swHM(g.ms);if(hs.indexOf(h)<0)hs.push(h)});
    if(!hs.length)hs.push(swHM(x.ets));
    C.t='À plat à '+(hs.length>1?hs.slice(0,-1).join(', ')+' et '+hs[hs.length-1]:hs[0]);
    C.b=G.length===1?swnPosTxt(G[0].P)+' sur '+swnNoms(G[0].C)+' : '+swE(G[0].f||'la firme')+' demande d’être à plat à '+swHM(G[0].ms)+'.'
      :G.map(function(g){return swnPosTxt(g.P)+' sur '+swnNoms(g.C)+' ('+swE(g.f||'la firme')+', '+swHM(g.ms)+')'}).join(' · ')+'.';
    m=Math.ceil(((+x.ets||0)-now)/60000);
    C.b+=' '+(m>0?'Dans '+m+' min.':'C’est l’heure.');
    if(G[0]&&G[0].P&&G[0].P[0]&&G[0].P[0].id)C.a=['swing',G[0].P[0].id];
  }else if(x.t==='sw-we'){
    m=Math.ceil(((+x.ets||0)-now)/60000);
    var avant=m>0,rv=(+x.rv||0)>now,jr=SW_JOURS_L[swWd(swParts(+x.rv||now,'Europe/Paris').iso)];
    // (un titre court : il tient à côté de l'heure, dans la bulle comme dans la cloche)
    C.t=avant?'Week-end dans '+(m>=55?'1 h':m+' min'):rv?'Week-end : marché fermé':'Week-end : marché rouvert';
    // (l'heure qui compte selon le moment : la fermeture, puis la réouverture ; quatre lignes au plus, même dans la cloche)
    C.b=swPlur(+x.n||0,'position exposée','positions exposées')+(x.ns?', dont '+x.ns+' sans stop':'')
      +' : le marché '+(avant?'ferme à '+swHM(+x.ets):rv?'rouvre '+jr+' à '+swHM(+x.rv):'a rouvert '+jr+' à '+swHM(+x.rv))+'.'
      +(swNum(x.g)?' Un week-end sur dix, le gap du '+swE(x.mk||'marché')+' dépasse '+swPct(x.g,2,false)+'.':'');
  }else if(x.t==='sw-stop'){
    var L=Array.isArray(x.P)?x.P:[];
    C.t=L.length>1?L.length+' positions sans stop':'Position sans stop';
    C.b=(L.length===1?'<b>'+swE(L[0].n)+'</b> '+(L[0].s==='short'?'short':'long')+(L[0].c?' sur '+swE(L[0].c):', hors compte Minotor')
        :L.slice(0,3).map(function(q){return '<b>'+swE(q.n)+'</b> '+(q.s==='short'?'short':'long')}).join(', ')+(L.length>3?' et '+(L.length-3)+' autre'+(L.length>4?'s':''):''))
      +' : sans stop, la perte n’a pas de limite — un gap '+(L.length>1?'les prend':'la prend')+' en entier.';
    if(L[0]&&L[0].id)C.a=['swing',L[0].id];
  }
  return C;
}
/* La veille au soir d'une annonce forte américaine (dès 18 h ; le vendredi soir, le lundi) : les annonces de l'agenda que lit
   la cloche (ntfFortes ; null tant qu'il n'a pas répondu : on attend). */
function swnDemain(d,N,P,now,neuf){
  if(typeof ntfFortes!=='function'||typeof ntfParis!=='function')return;
  var T=ntfParis(now);if(+T.hm.slice(0,2)<18)return;
  var auj=T.iso,dem=ntfJourPlus(auj,1);while(ntfSemaine(dem)===0||ntfSemaine(dem)===6)dem=ntfJourPlus(dem,1);
  if(N.nv['sw:d:'+dem])return;
  var L=ntfFortes(dem);if(!L||!L.length)return;
  var ns=P.filter(function(p){return !swNum(+p.stop)}).length;
  neuf.push({id:'swd-'+dem,t:'sw-annonce',jour:dem===ntfJourPlus(auj,1)?'demain':String(NTF_JOURS[ntfSemaine(dem)]||'').toLowerCase(),
    ev:L.map(function(e){return {titre:String(e.titre||''),ts:+e.ts}}),n:P.length,ns:ns,ts:now});
  N.nv['sw:d:'+dem]=now;
  // « Demain, jour d'annonces » (la cloche) n'est pas redite : celle-ci dit les mêmes annonces, et tes positions.
  if(!N.nv['d:'+dem])N.nv['d:'+dem]=now;
}
// Un quart d'heure avant le flat : les comptes qui interdisent la nuit et portent une position (swRegle), par heure et par firme.
function swnFlats(d,N,P,now,neuf){
  var G={},cles=[];
  P.forEach(function(p){
    var R=[];try{R=swRegle(p,now)}catch(_){R=[]}
    R.forEach(function(x){
      if(x.etat==='ok'||!x.ms)return;
      var r=x.ms-now;if(r<=0||r>SWN_FLAT||N.nv['sw:f:'+x.ms])return;
      var f=(x.F&&x.F.nom)||'',k=x.ms+'|'+f,g=G[k];
      if(!g){g=G[k]={ms:x.ms,f:f,C:[],P:[]};cles.push(k)}
      var cn=swNom(x.k);if(g.C.indexOf(cn)<0)g.C.push(cn);
      var I=swInst(p),pid=String(p.id||''),q=g.P.filter(function(y){return y.id===pid})[0];
      if(!q)g.P.push({id:pid,n:I.fut?I.court:(I.y||I.court),s:p.sens==='short'?'short':'long',h:x.etat==='hors'});
      else if(x.etat==='hors')q.h=true;
    });
  });
  if(!cles.length)return;
  var L=cles.map(function(k){return G[k]}).sort(function(a,b){return a.ms-b.ms||a.f.localeCompare(b.f)});
  neuf.push({id:'swf-'+L[0].ms,t:'sw-flat',ets:L[0].ms,G:L,ts:now});
  L.forEach(function(g){N.nv['sw:f:'+g.ms]=now});
}
// Le vendredi, l'heure qui précède la fermeture du week-end ; le gap d'un week-end sur dix quand le cockpit l'a lu.
function swnWeekend(d,N,P,now,neuf){
  if(typeof swcWe!=='function')return;
  var W=swcWe(now),r=W.ferme-now;
  var mk=typeof swMarche==='function'?swMarche():'NQ',M=SW_MK[mk]||null;
  // Les semaines du marché : demandées deux heures avant (le gap d'un week-end sur dix, s'il est là à l'heure dite).
  if(r>0&&r<=2*SWN_WE&&M&&!swD('w',mk))try{swCharger('w',mk)}catch(_){}
  if(r<=0||r>SWN_WE||N.nv['sw:w:'+W.ferme])return;
  var Wh=null;try{Wh=M?swHebdo(swD('w',mk),M.trim):null}catch(_){Wh=null}
  neuf.push({id:'sww-'+W.ferme,t:'sw-we',ets:W.ferme,rv:W.rouvre,n:P.length,ns:P.filter(function(p){return !swNum(+p.stop)}).length,
    mk:mk,g:M&&M.trim&&Wh&&Wh.n>20&&swNum(Wh.p90)?Math.round(Wh.p90*100)/100:null,ts:now});
  N.nv['sw:w:'+W.ferme]=now;
}
// Une fois par position ouverte sans stop (celles qui arrivent ensemble : une seule notification). La clé d'une position qui
// reste sans stop est rafraîchie au bout de cinq jours : la veille efface ses clés de plus de dix jours (swnVeiller ; la cloche ne
// touche plus qu'aux siennes depuis le 31 octobre 2026).
function swnSansStop(d,N,P,now,neuf,o){
  var S=P.filter(function(p){return p&&p.id&&!swNum(+p.stop)}),nouv=[];
  S.forEach(function(p){var k='sw:s:'+p.id;if(!N.nv[k])nouv.push(p);else if(now-N.nv[k]>5*864e5){N.nv[k]=now;o.ecrire=true}});
  if(!nouv.length)return;
  var A=d.accounts||{};
  neuf.push({id:'sws-'+nouv[0].id+'-'+now,t:'sw-stop',P:nouv.slice(0,6).map(function(p){var I=swInst(p);
      return {id:String(p.id),n:I.fut?I.court:(I.y||I.court),s:p.sens==='short'?'short':'long',c:(p.comptes||[]).filter(function(k){return A[k]}).map(swNom).slice(0,3).join(', ')}}),ts:now});
  nouv.forEach(function(p){N.nv['sw:s:'+p.id]=now});
}
/* La veille : en mode Swing, une position ouverte, l'utilisateur connecté et ses alertes allumées. Appelée avec les annonces
   de la cloche (toutes les 30 s, au retour sur la page, quand l'agenda arrive), après un geste sur une position et en
   passant en mode Swing. */
function swnVeiller(){
  if(typeof currentUser==='undefined'||!currentUser||typeof getUserData!=='function'||typeof notifEtat!=='function')return;
  if(typeof adminVueActive==='function'&&adminVueActive())return;   // la vue lecture seule d'un membre (admin)
  if(!swnSwing())return;
  var d=getUserData();if(!d)return;
  var N=notifEtat(d);if(N.swing===false)return;
  if(!N.nv||typeof N.nv!=='object')N.nv={};
  var P=swOuvertes(d);if(!P.length)return;
  var now=Date.now(),neuf=[],o={ecrire:false};
  [swnDemain,swnFlats,swnWeekend,swnSansStop].forEach(function(f){try{f(d,N,P,now,neuf,o)}catch(e){console.warn('swing, alertes :',e)}});
  if(!neuf.length){if(o.ecrire)notifSauver(d);return}
  Object.keys(N.nv).forEach(function(k){if(/^sw:/.test(k)&&now-N.nv[k]>10*864e5)delete N.nv[k]});
  N.liste=neuf.concat(N.liste).slice(0,40);
  notifSauver(d);notifBadge();if(notif.ouvert)notifRendre();
  notifBulles(neuf);
}
function swnBientot(){clearTimeout(SWN.tb);SWN.tb=setTimeout(function(){try{swnVeiller()}catch(e){console.warn('swing, alertes :',e)}},1200)}

/* ══════════ 3. Mon profil → Préférences ══════════ */
function swnProfilHTML(){
  if(typeof jdASwing!=='function'||!jdASwing())return '';
  var d=typeof getUserData==='function'&&getUserData(),on=!(d&&d.notifs&&d.notifs.swing===false);
  return '<div class="pf-pref" id="pf-swn"><div><b>Alertes de tes positions</b><span>En mode Swing : la veille au soir d’une annonce forte, un quart d’heure avant le flat d’un compte qui interdit la nuit, une heure avant le week-end, et pour une position sans stop.</span></div>'
    +'<button type="button" class="pf-sw'+(on?' on':'')+'" role="switch" aria-checked="'+on+'" aria-label="Alertes de tes positions" onclick="swnBascule(this)"><i></i></button></div>';
}
function swnBascule(b){
  var d=getUserData();if(!d||typeof notifEtat!=='function')return;
  var N=notifEtat(d),on=!b.classList.contains('on');
  N.swing=on;notifSauver(d);b.classList.toggle('on',on);b.setAttribute('aria-checked',on);
  if(on)swnVeiller();
}

/* ══════════ 4. Les branchements ══════════ */
(function(){
  // La cloche (outils/barre/barre.js) : le contenu des alertes, où elles mènent, quand les bulles attendent, la veille.
  var oC=window.ntfContenu;
  if(typeof oC==='function')window.ntfContenu=function(x){if(x&&typeof x.t==='string'&&x.t.indexOf('sw-')===0)return swnContenu(x);return oC.apply(this,arguments)};
  var oA=window.notifAller;
  if(typeof oA==='function')window.notifAller=function(type,id){if(type==='swing'){if(typeof notifFermer==='function')notifFermer();swnAller(id);return}return oA.apply(this,arguments)};
  var oP=window.notifBullesPossibles;
  if(typeof oP==='function')window.notifBullesPossibles=function(){if(document.documentElement.classList.contains('sw-f-ouv'))return false;return oP.apply(this,arguments)};
  // La veille passe avant les annonces : « Annonce forte demain » retient « Demain, jour d'annonces » du même soir.
  var oN=window.notifAnnonces;
  if(typeof oN==='function')window.notifAnnonces=function(){try{swnVeiller()}catch(e){console.warn('swing, alertes :',e)}return oN.apply(this,arguments)};
  var oH=window.profilNotifHTML;
  if(typeof oH==='function')window.profilNotifHTML=function(){return oH.apply(this,arguments)+swnProfilHTML()};
  // Les cours arrivent (le cockpit, Mes comptes, la bande) : le latent de la bande suit.
  var oR=window.swArrive;
  if(typeof oR==='function')window.swArrive=function(k){var r=oR.apply(this,arguments);if(k==='cotes'||k==='direct'||k==='spark')swnTickMaj();return r};
  // Un bloc du cockpit redessiné (ses cours arrivent) : la carte visée garde son filet, l'animation reprise où elle en était.
  var oB=window.swBloc;
  if(typeof oB==='function')window.swBloc=function(id){
    var r=oB.apply(this,arguments),v=SWN.vise;
    if(v){var e=document.getElementById(v.id);if(e&&!e.classList.contains('swn-vise')){e.style.animationDelay=-(Date.now()-v.t0)+'ms';e.classList.add('swn-vise')}}
    return r;
  };
  // Une position ouverte, retouchée, clôturée, rouverte ou supprimée : la bande, puis la veille (une position sans stop).
  var oM=window.swMaj;
  if(typeof oM==='function')window.swMaj=function(K){var r=oM.apply(this,arguments);if(K&&K.indexOf('pos')>=0){swnTickMaj();swnBientot()}return r};
  // Le mode change : la bande tout de suite ; en passant en Swing, la veille.
  var oJ=window.jdModeAppliquer;
  if(typeof oJ==='function')window.jdModeAppliquer=function(){
    var r=oJ.apply(this,arguments);
    try{var m=swnSwing()?'swing':'scalping';if(SWN.mode!==m){SWN.mode=m;swnTickMaj();if(m==='swing')swnBientot()}}catch(_){}
    return r;
  };
})();
