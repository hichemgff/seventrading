/* ═══ L'HORLOGE DE TA POSITION (outils/trading/horloge.js, préfixe mth, état MTH) ═══
   Une des idées de la synchro Tradovate choisies par l'utilisateur (18 octobre 2026) : « Dès que tu entres, un anneau se
   remplit avec le temps passé en position, posé sur tes propres durées : « En position depuis 6 min · tes gagnants
   durent 2 min, tes perdants 9 min ». »
   Les positions ouvertes des comptes reliés arrivent par l'extension (0.5 : la position de Tradovate et l'heure où elle
   s'est ouverte, lue sur les exécutions du jour ; sync.js → tvxPositions(), l'événement jd-tvx-positions). Dans le Mode
   Trading, un îlot en bas à gauche de la salle, comme une activité en direct d'iOS : l'anneau fait le tour en la plus
   longue de tes deux durées (la médiane de tes trades gagnants, celle de tes perdants), un cran marque l'autre ; quand tu
   tiens plus longtemps que tes gagnants alors que tes perdants durent plus, l'anneau passe à l'ambre des alertes de la
   salle (un avertissement, jamais le rouge d'une perte : c'est du temps, pas de l'argent) ; au centre, le temps qui
   passe. Tes durées : les 100 derniers trades du compte (cinq gagnants et cinq perdants au moins), sinon ceux de tous
   tes comptes. Rien quand aucune position n'est ouverte, quand l'onglet Tradovate ne dit plus rien (2 min 30), ni hors
   du Mode Trading. Une même position copiée sur les comptes d'un groupe n'en fait qu'une (« ×3 comptes »). */
var MTH={t:null,sig:'',cle:'',etat:null,dur:{}};
// Les positions viennent de la synchro, qui n'est qu'au compte de Hichem (tvxAutorise, sync.js) : pour un autre membre,
// pas d'horloge — ni îlot, ni minuterie dans le Mode Trading.
function mthVoir(){return typeof tvxAutorise==='function'&&tvxAutorise()}
function mthDuree(s){
  s=Math.max(0,Math.round(s));
  if(s<60)return s+' s';
  var m=Math.round(s/60);
  if(m<60)return m+' min';
  var h=Math.floor(m/60);return h+' h '+String(m%60).padStart(2,'0');
}
function mthChrono(s){s=Math.max(0,Math.floor(s));var h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return (h?h+':'+String(m).padStart(2,'0'):String(m))+':'+String(x).padStart(2,'0')}
function mthMediane(l){if(!l.length)return null;l=l.slice().sort(function(a,b){return a-b});var i=l.length>>1;return l.length%2?l[i]:(l[i-1]+l[i])/2}
/* Les trades d'un ou de plusieurs comptes, du plus ancien au plus récent, avec leur net (frais du barème déduits). */
function mthTrades(d,ks){
  var L=[];
  ks.forEach(function(nom){var a=d.accounts[nom];if(!a)return;['challenge','funded'].forEach(function(ph){
    var pd=a[ph];if(!pd||!pd.tv||!Array.isArray(pd.tv.trades))return;
    var f=null;try{f=typeof tvTauxFn==='function'?tvTauxFn(pd,a):null}catch(_){f=null}
    pd.tv.trades.forEach(function(t){
      var n=Number(t.brut)||0;if(f&&typeof tvNet==='function')try{n=tvNet(t,f)}catch(_){}
      L.push({s:Number(t.sec)||0,n:n,o:String(t.date||'')+' '+String(t.t1||t.t0||'')});
    });
  })});
  return L.sort(function(a,b){return a.o<b.o?-1:a.o>b.o?1:0});
}
/* Tes durées : la médiane de tes gagnants et celle de tes perdants, sur les 100 derniers trades. */
function mthLire(L){
  var g=[],p=[];
  L.slice(-100).forEach(function(x){if(x.s<=0)return;if(x.n>0)g.push(x.s);else if(x.n<0)p.push(x.s)});
  return g.length>=5&&p.length>=5?{g:mthMediane(g),p:mthMediane(p),ng:g.length,np:p.length}:null;
}
function mthDurees(k){
  var d=typeof getUserData==='function'?getUserData():null;if(!d||!d.accounts)return null;
  var cle=k||'*', m=MTH.dur[cle];
  if(m&&Date.now()-m.at<60000)return m.v;
  var v=k?mthLire(mthTrades(d,[k])):null;
  if(!v){v=mthLire(mthTrades(d,Object.keys(d.accounts)));if(v&&k)v.tous=true}
  MTH.dur[cle]={at:Date.now(),v:v};
  return v;
}
/* Les positions à montrer : la plus ancienne d'abord ; une même position copiée sur plusieurs comptes (même contrat,
   même sens, ouverte à dix secondes près) n'en fait qu'une. */
function mthPositions(){
  var L=mthVoir()&&typeof tvxPositions==='function'?tvxPositions():[];
  var G=[];
  L.forEach(function(p){
    if(!p||!p.q)return;
    var g=G.find(function(x){return x.sym===p.sym&&Math.sign(x.q)===Math.sign(p.q)&&((x.t0==null&&p.t0==null)||(x.t0!=null&&p.t0!=null&&Math.abs(x.t0-p.t0)<=10000))});
    if(g){if(g.comptes.indexOf(p.nom)<0)g.comptes.push(p.nom);g.qs.push(Math.abs(p.q));if(p.t0!=null&&p.t0<g.t0)g.t0=p.t0}
    else G.push({sym:p.sym,q:p.q,px:p.px,t0:p.t0==null?null:Number(p.t0),nom:p.nom,comptes:[p.nom],qs:[Math.abs(p.q)]});
  });
  return G.sort(function(a,b){return (a.t0==null?-Infinity:a.t0)-(b.t0==null?-Infinity:b.t0)});
}
function mthRacine(sym){return typeof sgRacine==='function'?sgRacine(sym):String(sym||'').replace(/[FGHJKMNQUVXZ]\d{1,2}$/,'')}
function mthNom(k){return typeof nomDe==='function'?nomDe(k):k}
function mthQte(qs){var a=Math.min.apply(null,qs),b=Math.max.apply(null,qs);return a===b?String(a):a+'–'+b}
function mthPx(v){return v==null||!isFinite(v)?'':Number(v).toLocaleString('en-US',{maximumFractionDigits:2})}
function mthPosTxt(P){return (P.q>0?'Long ':'Short ')+mthQte(P.qs)+' '+mthRacine(P.sym)}
function mthQui(P){return P.comptes.length>1?'×'+P.comptes.length+' comptes':mthNom(P.nom)}
/* L'anneau d'Activité (piste opaque, arc plein, bouts ronds, départ à midi) et le cran de la plus courte des deux durées. */
var MTH_R=19, MTH_C=2*Math.PI*MTH_R;
function mthCran(f){
  if(!(f>0&&f<1))return '';
  var a=-Math.PI/2+f*2*Math.PI,c=Math.cos(a),s=Math.sin(a);
  return '<line class="mth-cran" x1="'+(22+c*15.6).toFixed(2)+'" y1="'+(22+s*15.6).toFixed(2)+'" x2="'+(22+c*22.4).toFixed(2)+'" y2="'+(22+s*22.4).toFixed(2)+'"/>';
}
/* Le tour de l'anneau, le cran, et ce que dit le temps passé (ton = 'ora' quand c'est un avertissement). */
function mthMesure(s,D){
  if(!D){var tour=600;return {tour:tour,cran:null,etat:'',ton:''}}
  var tour=Math.max(D.g,D.p),court=Math.min(D.g,D.p);
  var r={tour:tour,cran:court/tour,etat:'',ton:''};
  if(s==null)return r;
  if(D.p>D.g){
    if(s>=D.p){r.etat='Au-delà de tes perdants';r.ton='ora'}
    else if(s>=D.g){r.etat='Au-delà de tes gagnants';r.ton='ora'}
  }else if(s>=D.g)r.etat='Au-delà de ta durée habituelle';
  return r;
}
function mthMaj(t){return t.charAt(0).toUpperCase()+t.slice(1)}
function mthDurTxt(D){
  if(!D)return 'pas encore assez de trades pour tes durées';
  return 'tes gagnants durent '+mthDuree(D.g)+', tes perdants '+mthDuree(D.p)+(D.tous?' (tous tes comptes)':'');
}
/* L'îlot : posé quand les positions changent ; le temps, l'anneau et l'état mis à jour chaque seconde, à leur place. */
function mthRendre(){
  var mt=document.getElementById('mt');
  if(!mt||typeof MT==='undefined'||!MT.ouvert||!mthVoir()){mthRetirer();return}
  var G=mthPositions(), el=document.getElementById('mt-hor');
  if(!G.length){if(el)mthRetirer(true);return}
  var P=G[0], sig=JSON.stringify(G.map(function(g){return [g.sym,g.q,g.t0,g.comptes,g.qs]}));
  var neuf=!el;
  if(!el){el=document.createElement('div');el.id='mt-hor';el.className='mth';el.setAttribute('data-casse','non');el.setAttribute('data-lx','non');mt.appendChild(el)}
  if(neuf||sig!==MTH.sig){
    var D=mthDurees(P.nom), autres=G.slice(1);
    el.innerHTML='<span class="mth-an" aria-hidden="true"><svg class="mth-svg" viewBox="0 0 44 44"><circle class="mth-piste" cx="22" cy="22" r="'+MTH_R+'"/>'
        +'<circle class="mth-arc" cx="22" cy="22" r="'+MTH_R+'" transform="rotate(-90 22 22)" stroke-dasharray="0 '+MTH_C.toFixed(2)+'"/><g class="mth-crans"></g></svg>'
        +'<b class="mth-c">0:00</b></span>'
      +'<span class="mth-t"><span class="mth-l1"><b class="mth-d"></b><span class="mth-etat" hidden></span></span>'
        +'<span class="mth-l2"><span class="mth-pos">'+esc(mthPosTxt(P))+(P.px!=null?' à '+esc(mthPx(P.px)):'')+'</span>'
        +'<span class="mth-qui"'+(P.comptes.length>1?' data-tip="'+esc(P.comptes.map(mthNom).join(' · '))+'"':'')+'>'+esc(mthQui(P))+'</span>'
        +'</span><span class="mth-dur">'+esc(mthMaj(mthDurTxt(D)))+'</span></span>'
      +(autres.length?'<span class="mth-plus" data-tip="'+esc(autres.map(function(g){return mthPosTxt(g)+' · '+mthQui(g)}).join(' — '))+'">+'+autres.length+'</span>':'');
    if(neuf){el.classList.add('entre');setTimeout(function(){el.classList.remove('entre')},700)}
    // Un lecteur d'écran entend la position quand elle change (une autre position en tête, pas un compte de plus).
    var cle=JSON.stringify([P.sym,Math.sign(P.q),P.t0]);
    if(cle!==MTH.cle){MTH.cle=cle;if(typeof mtVif==='function')mtVif('Position ouverte : '+mthPosTxt(P)+(P.px!=null?' à '+mthPx(P.px):'')+', '+mthQui(P)+'. '+mthMaj(mthDurTxt(D))+'.')}
    MTH.sig=sig;MTH.etat=null;
  }
  document.documentElement.classList.add('mth-on');
  mthTic();
}
function mthTic(){
  var el=document.getElementById('mt-hor');
  if(!el){if(typeof MT!=='undefined'&&MT.ouvert&&mthPositions().length)mthRendre();return}
  var G=mthPositions();if(!G.length){mthRetirer(true);return}
  var P=G[0];
  if(JSON.stringify(G.map(function(g){return [g.sym,g.q,g.t0,g.comptes,g.qs]}))!==MTH.sig){mthRendre();return}
  var D=mthDurees(P.nom), s=P.t0!=null?Math.max(0,(Date.now()-P.t0)/1000):null, M=mthMesure(s,D);
  var arc=el.querySelector('.mth-arc'), cr=el.querySelector('.mth-crans');
  if(arc){var f=s==null?0:Math.min(1,s/M.tour);arc.style.strokeDasharray=(f*MTH_C).toFixed(2)+' '+MTH_C.toFixed(2);arc.classList.toggle('vide',!f)}
  if(cr){var h=mthCran(M.cran);if(cr.innerHTML!==h)cr.innerHTML=h}
  var c=el.querySelector('.mth-c');if(c){c.textContent=s==null?'—':mthChrono(s);c.classList.toggle('long',c.textContent.length>5)}
  var d=el.querySelector('.mth-d');if(d)d.textContent=s==null?'En position depuis un autre jour':'En position depuis '+mthDuree(s);
  var e=el.querySelector('.mth-etat');if(e){e.textContent=M.etat;e.hidden=!M.etat}
  // Tes durées suivent ton carnet (un trade de plus, relu au plus une fois par minute).
  var du=el.querySelector('.mth-dur'),dt=mthMaj(mthDurTxt(D));if(du&&du.textContent!==dt)du.textContent=dt;
  el.classList.toggle('ora',M.ton==='ora');
  // Un lecteur d'écran entend l'état quand il change (pas le temps à chaque seconde).
  if(MTH.etat!==null&&M.etat&&M.etat!==MTH.etat&&typeof mtVif==='function')mtVif(M.etat+' : '+mthDuree(s)+' en position.');
  MTH.etat=M.etat;
}
function mthRetirer(dire){
  var el=document.getElementById('mt-hor');
  if(el){el.remove();if(dire&&typeof mtVif==='function')mtVif('Plus de position ouverte.')}
  document.documentElement.classList.remove('mth-on');MTH.sig='';MTH.cle='';MTH.etat=null;
}
(function(){
  var oO=window.mtOuvrir, oF=window.mtFermer;
  if(typeof oO==='function')window.mtOuvrir=function(){var r=oO.apply(this,arguments);clearInterval(MTH.t);MTH.t=null;if(!mthVoir())return r;MTH.t=setInterval(function(){try{mthTic()}catch(e){console.error('horloge de la position :',e)}},1000);try{mthRendre()}catch(e){console.error('horloge de la position :',e)}return r};
  if(typeof oF==='function')window.mtFermer=function(){clearInterval(MTH.t);MTH.t=null;mthRetirer();return oF.apply(this,arguments)};
  window.addEventListener('jd-tvx-positions',function(){if(!mthVoir())return;try{mthRendre()}catch(e){console.error('horloge de la position :',e)}});
})();
