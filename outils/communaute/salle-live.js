
/* ══════════════════════════════════════════════════════════════════════
   LA SALLE EN DIRECT (outils/communaute/salle-live.js ; préfixe sdl, état SDL) — 8 novembre 2026.
   Demande de l'utilisateur : « que La salle soit l'endroit pour pouvoir échanger pendant qu'on trade et qu'on puisse voir le
   PNL en cours en temps réel des personnes présentes », « un anneau indiquant qu'ils sont en train de trader ».
   Un trader relié à Tradovate qui allume son direct (social.salle) fait porter à son signe de vie dans la salle
   (votes.<uid> de posts/salle-des-traders, la seule clé que les règles publiées le laissent écrire : aucune règle nouvelle)
   ce que la salle montre de lui : en séance ou non, en position ou à plat (jamais le sens ni la taille), ses trades du jour,
   sa réussite, et, s'il le choisit, son P&L du jour et sa courbe. Il se réécrit dès qu'un trade arrive de Tradovate.
   Réservé, comme toute la synchro, aux membres qu'elle sert (cmlPermis → tvxAutorise) : les autres ne voient rien.
   ══════════════════════════════════════════════════════════════════════ */
var SDL_ACTIF=30*60e3, SDL_PAS=2500, SDL_PTS=48, SDL_MOMENTS=6, SDL_BRAVOS=20;
var SDL={ecrit:'',tEcrit:0,tAtt:0,tC:0,tT:0,reg:false,avant:{},vu:false,moments:[],mVus:{},bravoVu:{},k:null,kLu:false,nClip:0,tPart:0,toi:null};

function sdlPermis(){return typeof cmlPermis==='function'?cmlPermis():(typeof tvxAutorise==='function'&&tvxAutorise())}
function sdlLie(){return typeof cmlSyncLiee==='function'?cmlSyncLiee():false}
function sdlPeut(){return sdlPermis()&&sdlLie()}
function sdlReg(d){
  d=d||(typeof getUserData==='function'?getUserData():null)||{};
  var s=d.social&&d.social.salle||null;
  return {choisi:!!s,direct:!!(s&&s.direct===true),pnl:!!(s&&s.pnl===true)};
}
function sdlMoi(){return typeof sdtMoi==='function'?sdtMoi():''}
function sdlE(s){return typeof sdtE==='function'?sdtE(s):String(s==null?'':s)}
function sdlSF(n,c){return typeof jdSF==='function'?jdSF(n,c||'sdl-sf'):''}
function sdlCalme(){return typeof sdtCalme==='function'&&sdtCalme()}
function sdlHM(ms){return typeof sdtHM==='function'?sdtHM(ms):''}
function sdlJ(ms){return typeof sdtJ==='function'?sdtJ(ms):''}
function sdlR2(v){return Math.round((Number(v)||0)*100)/100}
function sdlUsd(v){
  var n=sdlR2(v), a=Math.abs(n);
  return (n>0?'+':n<0?'−':'')+'$'+a.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
}
function sdlUsdCourt(v){var n=Math.round(Number(v)||0);return (n>0?'+':n<0?'−':'')+'$'+Math.abs(n).toLocaleString('en-US')}
function sdlTon(v){v=Number(v)||0;return v>0.004?'hausse':v<-0.004?'baisse':'egal'}
function sdlDuree(ms){
  var s=Math.max(0,Math.floor(ms/1000));
  if(s<60)return s+' s';
  var m=Math.floor(s/60);if(m<60)return m+' min';
  var h=Math.floor(m/60),r=m%60;return h+' h '+String(r).padStart(2,'0');
}
function sdlIlYa(ms){var d=Date.now()-ms;return d<45e3?'à l’instant':'il y a '+sdlDuree(d)}
function sdlNom(uid,p){return uid===sdlMoi()?'Toi':(typeof sdtNom==='function'?sdtNom(uid,p):(p||'Un trader'))}
function sdlSig(o){try{return JSON.stringify(o==null?null:o)}catch(_){return ''}}

/* ═══ CE QUE JE PUBLIE ═══ */
// Ma séance du jour, d'après les trades arrivés de Tradovate (la synchro : o = 'x' le direct, 'h' le relevé capté) des
// comptes reliés (jamais un compte démo) : une copie d'un compte à l'autre ne compte qu'une fois (comme le direct et Comparer).
function sdlCalcul(now){
  now=now||Date.now();
  var d=typeof getUserData==='function'?getUserData():null;if(!d||!d.accounts)return null;
  var R=sdlReg(d), auj=typeof todayISO==='function'?todayISO():'', tz=typeof sgFuseau==='function'?sgFuseau():'Europe/Paris';
  var vus={}, L=[], comptes={}, sym='', deb=Infinity;
  Object.keys(d.accounts).forEach(function(k){
    var a=d.accounts[k];if(!a||!a.tvx||a.demo)return;
    ['challenge','funded'].forEach(function(ph){
      var pd=a[ph];if(!pd||!pd.tv||!Array.isArray(pd.tv.trades))return;
      var f=null;try{f=typeof tvTauxFn==='function'?tvTauxFn(pd,a):null}catch(_){f=null}
      pd.tv.trades.forEach(function(t){
        if(!t||t.date!==auj||(t.o!=='x'&&t.o!=='h'))return;
        var e=typeof sgUtc==='function'?sgUtc(t.date,t.t0,tz):NaN;if(!isFinite(e))return;
        var x=e+Math.max(0,Number(t.sec)||0);
        comptes[k]=1;
        var cle=[e,x,t.ent,t.sor,t.sens,t.qty].join('|');
        if(vus[cle])return;vus[cle]=1;
        var n=Number(t.brut)||0;if(f&&typeof tvNet==='function')try{n=tvNet(t,f)}catch(_){}
        L.push({e:e*1000,x:x*1000,n:n});deb=Math.min(deb,e*1000);
        if(!sym&&typeof sgRacine==='function')sym=sgRacine(t.sym)||'';
      });
    });
  });
  // La position ouverte (la synchro, fraîche) : en position ou à plat — ni son sens, ni sa taille, ni son prix ne partent.
  var P=typeof tvxPositions==='function'?tvxPositions():[], pos=0, pt=0;
  (P||[]).forEach(function(p){
    if(!p||!Number(p.q))return;
    var a=p.nom&&d.accounts[p.nom];if(a&&a.demo)return;
    pos=1;if(p.nom)comptes[p.nom]=1;
    var t0=Number(p.t0);if(p.t0!=null&&isFinite(t0)&&t0>0)pt=pt?Math.min(pt,t0):t0;
    if(!sym&&typeof sgRacine==='function')sym=sgRacine(p.sym)||'';
  });
  if(!L.length&&!pos)return null;
  if(pt)deb=Math.min(deb,pt);
  L.sort(function(a,b){return a.x-b.x||a.e-b.e});
  var net=0,g=0;L.forEach(function(t){net+=t.n;if(t.n>0.004)g++});
  var der=L.length?L[L.length-1].x:0;
  var lv={v:1,a:(pos||(der&&now-der<SDL_ACTIF))?1:0,pos:pos,n:L.length,g:g,x:Math.max(1,Object.keys(comptes).length),deb:isFinite(deb)?deb:now,der:der,sym:String(sym||'').slice(0,8)};
  if(pt)lv.pt=pt;
  if(R.pnl){
    lv.pnl=sdlR2(net);
    if(L.length){lv.dn=sdlR2(L[L.length-1].n);lv.c=sdlCourbeCode(L,lv.deb)}
  }
  return lv;
}
// La courbe : « secondes depuis le début:P&L cumulé en dollars » par trade sorti, 48 points au plus (le dernier toujours).
function sdlCourbeCode(L,deb){
  var cum=0, P=L.map(function(t){cum+=t.n;return [Math.max(0,Math.round((t.x-deb)/1000)),Math.round(cum)]});
  if(P.length>SDL_PTS){var Q=[],pas=(P.length-1)/(SDL_PTS-1);for(var i=0;i<SDL_PTS;i++)Q.push(P[Math.round(i*pas)]);P=Q}
  return P.map(function(p){return p[0]+':'+p[1]}).join(';');
}
// Ce qu'un vote de la salle porte, relu en le vérifiant (un autre membre l'a écrit).
function sdlLire(v){
  if(!v||typeof v!=='object'||v.v!==1)return null;
  var N=function(x,lo,hi){x=Number(x);return isFinite(x)&&x>=lo&&x<=hi?x:null};
  var n=N(v.n,0,5000), g=N(v.g,0,5000), deb=N(v.deb,1e12,4e12);if(n==null||deb==null)return null;
  var o={a:v.a?1:0,pos:v.pos?1:0,n:Math.round(n),g:Math.min(Math.round(g||0),Math.round(n)),x:Math.round(N(v.x,1,99)||1),deb:deb,der:N(v.der,0,4e12)||0,
    pt:N(v.pt,1e12,4e12)||0,sym:String(v.sym||'').replace(/[^A-Z0-9]/gi,'').slice(0,8).toUpperCase()};
  var pnl=N(v.pnl,-1e8,1e8);if(pnl!=null){o.pnl=pnl;var dn=N(v.dn,-1e8,1e8);if(dn!=null)o.dn=dn;o.c=sdlCourbeLire(v.c)}
  return o;
}
function sdlCourbeLire(s){
  if(typeof s!=='string'||s.length>2400)return [];
  var P=[];s.split(';').some(function(x){var q=x.split(':'),t=Number(q[0]),v=Number(q[1]);if(isFinite(t)&&isFinite(v)&&t>=0&&Math.abs(v)<1e8)P.push([t,v]);return P.length>=SDL_PTS});
  return P;
}
// Mes bravos du jour : {uid: ms}, vingt au plus (gardés dans mon vote : ils survivent à un rechargement).
function sdlBravos(){
  var auj=sdlJ(Date.now());
  if(!SDL.kLu&&typeof SDT!=='undefined'&&SDT.doc){SDL.kLu=true;var mv=(SDT.doc.votes||{})[sdlMoi()];if(mv&&mv.k&&typeof mv.k==='object'&&!SDL.k){SDL.k={};Object.keys(mv.k).forEach(function(u){var t=Number(mv.k[u]);if(isFinite(t)&&sdlJ(t)===auj)SDL.k[u]=t})}}
  var K=SDL.k||{}, o={}, n=0;
  Object.keys(K).sort(function(a,b){return K[b]-K[a]}).forEach(function(u){if(n<SDL_BRAVOS&&sdlJ(K[u])===auj){o[u]=K[u];n++}});
  return n?o:null;
}
// traders.js l'appelle à chaque signe de vie (sdtPresence) : le vote emporte mon direct et mes bravos.
function sdlEnrichir(v){
  if(!v||!sdlPermis())return v;
  var R=sdlReg(), lv=R.direct&&sdlPeut()?sdlCalcul(Date.now()):null, k=sdlBravos();
  if(lv)v.lv=lv;
  if(k)v.k=k;
  SDL.ecrit=sdlSig(lv)+'|'+sdlSig(k);SDL.tEcrit=Date.now();
  return v;
}
// Le direct se réécrit dès que ma séance change (un trade arrivé, une position ouverte ou fermée), une fois par 2,5 s au plus.
function sdlMaj(){
  if(!sdlPermis()||typeof SDT==='undefined'||!SDT.doc||typeof sdtLa!=='function'||!sdtLa())return;
  var R=sdlReg(), lv=R.direct&&sdlPeut()?sdlCalcul(Date.now()):null, sig=sdlSig(lv)+'|'+sdlSig(sdlBravos());
  if(sig===SDL.ecrit)return;
  var att=SDL_PAS-(Date.now()-SDL.tEcrit);
  clearTimeout(SDL.tAtt);
  if(att>0){SDL.tAtt=setTimeout(sdlMaj,att+30);return}
  if(typeof sdtPresence==='function')sdtPresence(true);
}
// En séance, ma présence tient même quand Minotor est dans un autre onglet (on trade dans l'onglet Tradovate).
function sdlTient(){
  if(!sdlPermis())return false;
  var R=sdlReg();if(!R.direct||!sdlPeut())return false;
  var lv=sdlCalcul(Date.now());return !!(lv&&lv.a);
}

/* ═══ CE QUE LA SALLE VOIT ═══ */
function sdlLives(){
  if(!sdlPermis()||typeof SDT==='undefined'||!SDT.doc||typeof sdtPresents!=='function')return [];
  var V=SDT.doc.votes||{}, moi=sdlMoi(), L=[];
  sdtPresents().forEach(function(x){var v=V[x.uid], lv=sdlLire(v&&v.lv);if(lv)L.push({uid:x.uid,p:x.p,o:x.o,s:x.s,lv:lv})});
  return L.sort(function(a,b){return (b.uid===moi)-(a.uid===moi)||b.lv.a-a.lv.a||b.lv.pos-a.lv.pos||Math.max(b.lv.der,b.lv.pt)-Math.max(a.lv.der,a.lv.pt)});
}
function sdlLive(uid){
  if(!sdlPermis()||typeof SDT==='undefined'||!SDT.doc)return null;
  var x=sdlLives().filter(function(y){return y.uid===uid})[0];return x||null;
}
// Les bravos reçus aujourd'hui : un par trader qui m'a applaudi (son vote garde ses bravos du jour).
function sdlBravosDe(uid){
  var V=(typeof SDT!=='undefined'&&SDT.doc&&SDT.doc.votes)||{}, auj=sdlJ(Date.now()), L=[];
  Object.keys(V).forEach(function(w){var k=V[w]&&V[w].k;if(w!==uid&&k&&typeof k==='object'&&isFinite(Number(k[uid]))&&sdlJ(Number(k[uid]))===auj)L.push({de:w,p:V[w].p||'',t:Number(k[uid])})});
  return L.sort(function(a,b){return b.t-a.t});
}

/* ─── Les moments de la séance : ce qui vient de se passer dans la salle ─── */
function sdlMoment(m){
  var cle=m.k+'|'+m.u+'|'+(m.a||'')+'|'+Math.round(m.t/1000);
  if(SDL.mVus[cle])return;SDL.mVus[cle]=1;
  SDL.moments.push(m);SDL.moments.sort(function(a,b){return b.t-a.t});
  if(SDL.moments.length>SDL_MOMENTS*2)SDL.moments.length=SDL_MOMENTS*2;
}
function sdlObserver(L){
  if(typeof SDT==='undefined'||!SDT.docVu)return;      // la salle pas encore lue : rien à comparer
  var now=Date.now(), prem=!SDL.vu, moi=sdlMoi();
  L.forEach(function(x){
    var A=SDL.avant[x.uid], lv=x.lv;
    if(!A){
      // la première fois qu'on le voit : ce qui s'est passé il y a peu (un trade sorti, une position ouverte)
      if(lv.der&&now-lv.der<15*60e3)sdlMoment({k:'trade',u:x.uid,p:x.p,t:lv.der,n:lv.dn});
      if(lv.pos&&lv.pt&&now-lv.pt<15*60e3)sdlMoment({k:'pos',u:x.uid,p:x.p,t:lv.pt});
    }else{
      if(lv.n>A.n)sdlMoment({k:'trade',u:x.uid,p:x.p,t:lv.der||now,n:lv.dn,m:lv.n-A.n});
      if(lv.pos&&!A.pos)sdlMoment({k:'pos',u:x.uid,p:x.p,t:lv.pt||now});
      if(!lv.a&&A.a)sdlMoment({k:'fin',u:x.uid,p:x.p,t:now});
    }
    SDL.avant[x.uid]={n:lv.n,pos:lv.pos,a:lv.a};
  });
  // les bravos : qui applaudit qui (le vote de chacun garde ses bravos du jour)
  var V=(typeof SDT!=='undefined'&&SDT.doc&&SDT.doc.votes)||{}, auj=sdlJ(now);
  Object.keys(V).forEach(function(w){
    var k=V[w]&&V[w].k;if(!k||typeof k!=='object')return;
    Object.keys(k).forEach(function(u){
      var t=Number(k[u]);if(!isFinite(t)||sdlJ(t)!==auj)return;
      var c=w+'>'+u;if(SDL.bravoVu[c]>=t)return;
      var neuf=SDL.bravoVu[c]!==undefined||!prem;SDL.bravoVu[c]=t;
      if(neuf||now-t<10*60e3){
        sdlMoment({k:'bravo',u:w,p:V[w].p||'',a:u,ap:(V[u]&&V[u].p)||'',t:t});
        if(u===moi&&w!==moi&&neuf)SDL.toi={de:w,p:V[w].p||'',t:now};
      }
    });
  });
  SDL.vu=true;
}

/* ═══ LE TABLEAU « EN SÉANCE MAINTENANT » (la rubrique) ═══ */
function sdlAv(uid,p,clic){return typeof sdtAv==='function'?sdtAv(uid,typeof sdtNom==='function'?sdtNom(uid,p):p,clic):''}
function sdlEtatHTML(lv){
  if(lv.pos)return '<i class="sdl-pt" aria-hidden="true"></i><span>En position'+(lv.pt?' · depuis <span class="sdl-t" data-t0="'+lv.pt+'">'+sdlDuree(Date.now()-lv.pt)+'</span>':'')+'</span>';
  if(lv.a)return '<span>À plat · dernier trade <span class="sdl-t" data-t0="'+lv.der+'" data-ily="1">'+sdlIlYa(lv.der)+'</span></span>';
  return '<span>Séance terminée'+(lv.der?' à '+sdlE(sdlHM(lv.der)):'')+'</span>';
}
function sdlStatsHTML(lv){
  var r=lv.n?Math.round(lv.g/lv.n*100):null;
  return '<ul class="sdl-k-s">'
    +'<li><b>'+lv.n+'</b><span>trade'+(lv.n>1?'s':'')+'</span></li>'
    +'<li><b>'+(r==null?'—':r+' %')+'</b><span>réussite</span></li>'
    +(lv.sym?'<li><b>'+sdlE(lv.sym)+'</b><span>contrat</span></li>':'')
    +(lv.x>1?'<li><b>×'+lv.x+'</b><span>comptes</span></li>':'')
  +'</ul>';
}
// La courbe du P&L du jour, en marches : verte au-dessus de zéro, rouge en dessous, grise à zéro ; un trait plein. Chaque
// marche est coupée exactement à zéro (une montée qui passe de −40 à +80 : rouge jusqu'à zéro, verte ensuite).
function sdlCourbeSVG(lv,cls){
  var P=(lv.c||[]).slice();if(!P.length)return '';
  P.unshift([0,0]);
  var W=240,H=56,pad=5, t1=Math.max(1,P[P.length-1][0]), lo=0, hi=0;
  P.forEach(function(p){lo=Math.min(lo,p[1]);hi=Math.max(hi,p[1])});
  if(hi===lo){hi=lo+1}
  var X=function(t){return Math.round((t/t1*(W-8)+4)*10)/10}, Y=function(v){return Math.round((pad+(hi-v)/(hi-lo)*(H-2*pad))*10)/10};
  var D={h:'',b:'',z:''}, trait=function(x1,y1,x2,y2,v){var k=v>0?'h':v<0?'b':'z';D[k]+='M'+x1+' '+y1+(y1===y2?' H'+x2:' V'+y2)};
  for(var i=0;i<P.length;i++){
    var x=X(P[i][0]), v=P[i][1];
    if(i>0){var a=P[i-1][1];
      if(a!==v){if((a>=0&&v>=0)||(a<=0&&v<=0))trait(x,Y(a),x,Y(v),a+v);else{trait(x,Y(a),x,Y(0),a);trait(x,Y(0),x,Y(v),v)}}}
    if(i+1<P.length)trait(x,Y(v),X(P[i+1][0]),Y(v),v);
  }
  var last=P[P.length-1], z=Y(0);
  return '<span class="sdl-c '+(cls||'')+'" aria-hidden="true"><span class="sdl-c-s"><svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" focusable="false">'
    +'<line class="sdl-c-z" x1="0" x2="'+W+'" y1="'+z+'" y2="'+z+'" vector-effect="non-scaling-stroke"/>'
    +(D.z?'<path class="sdl-c-n" d="'+D.z+'" vector-effect="non-scaling-stroke"/>':'')
    +(D.h?'<path class="sdl-c-h" d="'+D.h+'" vector-effect="non-scaling-stroke"/>':'')
    +(D.b?'<path class="sdl-c-b" d="'+D.b+'" vector-effect="non-scaling-stroke"/>':'')
    +'</svg><i class="sdl-c-p '+sdlTon(last[1])+'" style="left:'+(X(last[0])/W*100).toFixed(2)+'%;top:'+(Y(last[1])/H*100).toFixed(2)+'%"></i></span>'
    +'<span class="sdl-c-ax"><time>'+sdlE(sdlHM(lv.deb))+'</time><time>'+sdlE(sdlHM(lv.deb+t1*1000))+'</time></span></span>';
}
function sdlCarteSig(x){var b=sdlBravosDe(x.uid);return sdlSig(x.lv)+'|'+x.p+'|'+b.length+'|'+(SDL.k&&SDL.k[x.uid]?1:0)+'|'+sdlReg().pnl}
function sdlCarteHTML(x){
  var lv=x.lv, moi=x.uid===sdlMoi(), nom=sdlNom(x.uid,x.p), B=sdlBravosDe(x.uid), fait=!!(SDL.k&&SDL.k[x.uid]&&sdlJ(SDL.k[x.uid])===sdlJ(Date.now()));
  var pnl=lv.pnl!=null;
  var etat=lv.pos?'en position':lv.a?'à plat':'séance terminée';
  var lab=nom+(lv.a?', en séance':'')+', '+etat+', '+lv.n+' trade'+(lv.n>1?'s':'')+(pnl?', P&L du jour '+sdlUsd(lv.pnl):', P&L privé');
  var bravo=moi?(B.length?'<span class="sdl-bv-n" aria-label="'+B.length+' bravo'+(B.length>1?'s':'')+' reçu'+(B.length>1?'s':'')+'">'+sdlSF('hand_thumbsup')+'<b>'+B.length+'</b></span>':'')
    :'<button type="button" class="sdl-bv'+(fait?' fait':'')+'" onclick="sdlBravo(\''+sdlE(x.uid)+'\')" aria-pressed="'+fait+'" aria-label="'+(fait?'Tu as applaudi ':'Applaudir ')+sdlE(nom)+(B.length?' · '+B.length+' bravo'+(B.length>1?'s':''):'')+'" data-tip="'+(fait?'Tu l’as applaudi aujourd’hui':'Bravo pour sa séance')+'">'
      +sdlSF('hand_thumbsup')+'<span>'+(fait?'Applaudi':'Bravo')+'</span>'+(B.length?'<b>'+B.length+'</b>':'')+'</button>';
  var toi=moi&&SDL.toi&&Date.now()-SDL.toi.t<12e3?'<p class="sdl-toi" role="status">'+sdlSF('hand_thumbsup')+'<span>'+sdlE(sdlNom(SDL.toi.de,SDL.toi.p))+' t’applaudit</span></p>':'';
  return '<div class="sdl-k-in"><div class="sdl-k-h">'
      +'<span class="sdl-av'+(lv.a?' on':'')+'">'+sdlAv(x.uid,x.p,moi?false:undefined)+(lv.a?'<i class="sdl-pil">En direct</i>':'')+'</span>'
      +'<span class="sdl-k-q"><b>'+sdlE(nom)+'</b><em class="sdl-et'+(lv.pos?' en-pos':'')+'">'+sdlEtatHTML(lv)+'</em></span>'
      +bravo
    +'</div>'
    +(pnl?'<div class="sdl-k-v"><span class="sdl-pnl '+sdlTon(lv.pnl)+'" data-montant="salle">'+sdlUsd(lv.pnl)+'</span><em>aujourd’hui</em></div>'+sdlCourbeSVG(lv)
      :'<div class="sdl-k-v prive"><span class="sdl-prive">'+sdlSF('eye_slash')+'<span>P&amp;L privé</span></span></div>')
    +sdlStatsHTML(lv)
    +(moi?'<div class="sdl-k-moi">'+(pnl?'<button type="button" class="cm-btn sdl-part" onclick="sdlPartager()">'+sdlSF('square_arrow_up')+'<span>Partager dans la discussion</span></button>':'')
      +'<span class="sdl-k-vu">Ce que la salle voit de toi</span></div>':'')
    +'</div>'+toi
    +'<span class="cm-sr">'+sdlE(lab)+'</span>';
}
function sdlSommeHTML(L){
  var a=L.filter(function(x){return x.lv.a}).length, p=L.filter(function(x){return x.lv.pos}).length, n=L.reduce(function(s,x){return s+x.lv.n},0);
  if(!L.length)return 'Personne n’est en séance pour l’instant';
  return [a?a+' en séance':'',p?p+' en position':'',n?n+' trade'+(n>1?'s':'')+' aujourd’hui':''].filter(Boolean).join(' · ')||L.length+' trader'+(L.length>1?'s':'')+' ont tradé aujourd’hui';
}
// La prochaine annonce forte (les salles de marché, salles.js) : on trade ensemble, on la voit venir ensemble.
function sdlAnnonce(){
  if(typeof slSalles!=='function')return null;
  var now=Date.now(), L=slSalles()||[];
  for(var i=0;i<L.length;i++){var g=L[i];if(!g||!isFinite(g.ts0))continue;if(now<g.fin&&g.ts0-now<6*36e5)return g}
  return null;
}
function sdlAnnonceHTML(){
  var g=sdlAnnonce();if(!g)return '';
  var now=Date.now(), ph=typeof slPhase==='function'?slPhase(g,now):(now<g.ts0?'bientot':'apres'), ouv=ph==='avant'||ph==='apres';
  var quand=now<g.ts0?'<span class="sdl-an-t" data-ann="'+g.ts0+'">'+sdlAnnDans(g.ts0-now)+'</span>':'<span class="sdl-an-t">publiée à '+sdlE(sdlHM(g.ts0))+'</span>';
  return '<div class="sdl-an'+(ouv?' ouv':'')+'">'+sdlSF('calendar')+'<span class="sdl-an-x"><b>'+sdlE(g.nom||'Annonce forte')+'</b><span>'+sdlE(sdlHM(g.ts0))+' · '+quand+'</span></span>'
    +'<button type="button" class="cm-btn sdl-an-b" onclick="sdlAnnonceOuvrir(\''+sdlE(g.id)+'\')">'+(ouv?'Rejoindre sa salle de marché':'Sa salle de marché')+'</button></div>';
}
function sdlAnnDans(ms){
  if(ms<=0)return 'maintenant';
  if(ms<36e5&&typeof slChrono==='function')return 'dans '+slChrono(ms);
  return typeof slDans==='function'?slDans(ms):'dans '+sdlDuree(ms);
}
function sdlAnnonceOuvrir(id){if(typeof slOuvrir==='function')slOuvrir(id)}
function sdlMomentsHTML(){
  var moi=sdlMoi(), now=Date.now();
  var L=SDL.moments.filter(function(m){return now-m.t<3*36e5}).slice(0,SDL_MOMENTS);
  if(!L.length)return '';
  return '<section class="sdl-mo" aria-labelledby="sdl-mo-t"><h4 id="sdl-mo-t">Le fil de la séance</h4><ol>'+L.map(function(m){
    var qui=m.u===moi?'Tu':sdlE(sdlNom(m.u,m.p)), tx='';
    // le montant d'un trade, seulement tant que son trader montre son P&L (il peut l'avoir caché depuis)
    var X=m.k==='trade'&&m.n!=null?sdlLive(m.u):null, mt=X&&X.lv.pnl!=null;
    if(m.k==='trade')tx=(m.u===moi?'Tu as clôturé ':qui+' a clôturé ')+(m.m>1?m.m+' trades':'un trade')+(mt?' <b class="'+sdlTon(m.n)+'" data-montant="salle">'+sdlUsd(m.n)+'</b>':'');
    else if(m.k==='pos')tx=(m.u===moi?'Tu entres':qui+' entre')+' en position';
    else if(m.k==='fin')tx=(m.u===moi?'Tu termines ta séance':qui+' termine sa séance');
    else if(m.k==='bravo')tx=(m.a===moi?qui+' t’applaudit':(m.u===moi?'Tu applaudis ':qui+' applaudit ')+sdlE(sdlNom(m.a,m.ap)));
    return '<li class="k-'+m.k+'">'+sdlAv(m.u,m.p,false)+'<span>'+tx+'</span><time>'+sdlE(sdlHM(m.t))+'</time></li>';
  }).join('')+'</ol></section>';
}
function sdlReglagesHTML(){
  var R=sdlReg(), sw=function(k,on,t,s){return '<li><span class="sdl-rg-t"><b>'+t+'</b><em>'+s+'</em></span><button type="button" role="switch" class="sdl-sw" aria-checked="'+on+'" onclick="sdlChoisir(\''+k+'\')" aria-label="'+t+'"><i aria-hidden="true"></i></button></li>'};
  return '<div class="sdl-rg" id="sdl-rg"><ul>'
    +sw('direct',R.direct,'Me montrer en séance dans la salle','L’anneau du direct, en position ou à plat, tes trades du jour et ta réussite. Jamais le sens ni la taille d’une position.')
    +sw('pnl',R.direct&&R.pnl,'Montrer mon P&amp;L du jour','Ton P&amp;L de la journée et sa courbe, en direct, d’après tes trades arrivés de Tradovate.')
  +'</ul></div>';
}
function sdlInviteHTML(){
  return '<div class="sdl-inv" role="region" aria-labelledby="sdl-inv-t"><span class="sdl-inv-i" aria-hidden="true">'+sdlSF('dot_radiowaves_left_right')+'</span>'
    +'<div class="sdl-inv-x"><b id="sdl-inv-t">Ton direct dans la salle</b><p>Ton compte est relié à Tradovate : la salle peut voir que tu trades, l’anneau du direct autour de ta photo, et ton P&amp;L du jour en temps réel. Jamais le sens ni la taille de tes positions.</p></div>'
    +'<div class="sdl-inv-a"><button type="button" class="cm-btn cm-dore" onclick="sdlActiver()">Activer mon direct</button><button type="button" class="cm-btn" onclick="sdlPlusTard()">Plus tard</button></div></div>';
}
function sdlTeteHTML(L){
  var R=sdlReg(), peut=sdlPeut(), etat=R.direct?(R.pnl?'Ton direct · P&amp;L montré':'Ton direct · P&amp;L privé'):'Ton direct · coupé';
  return '<header class="sdl-h"><div class="sdl-h-t"><span class="sdl-h-k"><i></i>En direct</span><h3 id="sdl-t">En séance maintenant</h3>'
      +'<p class="sdl-h-s" id="sdl-som">'+sdlE(sdlSommeHTML(L))+'</p></div>'
    +(peut&&R.choisi?'<button type="button" class="cm-btn sdl-h-b" onclick="sdlReglagesBascule()" aria-expanded="'+!!SDL.reg+'" aria-controls="sdl-rg">'+sdlSF('dot_radiowaves_left_right')+'<span>'+etat+'</span></button>':'')
  +'</header>';
}
function sdlTableauMaj(L){
  var z=document.getElementById('sdl-c');if(!z)return;
  if(!sdlPermis()){if(z.innerHTML)z.innerHTML='';z.hidden=true;return}
  z.hidden=false;
  var R=sdlReg(), peut=sdlPeut();
  // la charpente du tableau : posée une fois, puis chaque partie se met à jour (une carte ne se redessine que si elle change)
  var sigT=JSON.stringify([peut,R.choisi,R.direct,R.pnl,!!SDL.reg]);
  if(z.dataset.sig!==sigT){
    z.dataset.sig=sigT;
    z.innerHTML='<div id="sdl-tete"></div>'+(peut&&R.choisi&&SDL.reg?sdlReglagesHTML():'')+(peut&&!R.choisi?sdlInviteHTML():'')
      +'<div id="sdl-an"></div><div class="sdl-cartes" id="sdl-cartes" role="list" aria-labelledby="sdl-t"></div><div id="sdl-mo"></div>'
      +'<p class="sdl-pied">Le P&amp;L de chaque trader est celui de ses trades du jour arrivés de Tradovate, montré seulement s’il l’a choisi. Jamais le sens ni la taille d’une position : la salle sert à échanger, pas à copier.</p>';
  }
  var t=document.getElementById('sdl-tete'), th=sdlTeteHTML(L);if(t&&t.dataset.h!==th){t.dataset.h=th;t.innerHTML=th}
  var an=document.getElementById('sdl-an'), ah=sdlAnnonceHTML(), ak=ah.replace(/<span class="sdl-an-t" data-ann="\d+">[^<]*<\/span>/,'');
  if(an&&an.dataset.k!==ak){an.dataset.k=ak;an.innerHTML=ah}
  var C=document.getElementById('sdl-cartes');
  if(C){
    if(!L.length){var vh='<p class="sdl-vide">'+sdlSF('waveform_path_ecg')+'<span>Dès qu’un trader relié à Tradovate trade, il apparaît ici, l’anneau du direct autour de sa photo, avec son P&amp;L du jour en temps réel.</span></p>';if(C.dataset.v!==vh){C.dataset.v=vh;C.innerHTML=vh;}}
    else{
      if(C.dataset.v){C.dataset.v='';C.innerHTML=''}
      var garde={};L.forEach(function(x){garde[x.uid]=1});
      [].slice.call(C.children).forEach(function(el){if(!garde[el.dataset.u])el.remove()});
      var prec=null;
      L.forEach(function(x){
        var el=C.querySelector('.sdl-k[data-u="'+(window.CSS&&CSS.escape?CSS.escape(x.uid):x.uid)+'"]'), sig=sdlCarteSig(x)+'|'+(SDL.toi&&x.uid===sdlMoi()&&Date.now()-SDL.toi.t<12e3?1:0), neuf=!el;
        if(!el){el=document.createElement('article');el.dataset.u=x.uid;el.setAttribute('role','listitem');if(!sdlCalme()&&SDL.vu)el.classList.add('sdl-in')}
        el.className='sdl-k'+(x.lv.a?' a':' fini')+(x.lv.pos?' en-pos':'')+(x.uid===sdlMoi()?' moi':'')+(el.classList.contains('sdl-in')?' sdl-in':'');
        if(el.dataset.sig!==sig){
          var ancien=el.querySelector('.sdl-pnl'), de=ancien?ancien.textContent:null;
          el.dataset.sig=sig;el.innerHTML=sdlCarteHTML(x);
          var nv=el.querySelector('.sdl-pnl');
          if(!neuf&&nv&&de!=null&&de!==nv.textContent&&typeof sphRouler==='function')sphRouler(nv,de,nv.textContent);
        }
        var att=prec?prec.nextSibling:C.firstChild;if(att!==el)C.insertBefore(el,att);prec=el;
      });
    }
  }
  var mo=document.getElementById('sdl-mo'), mh=sdlMomentsHTML();if(mo&&mo.dataset.h!==mh){mo.dataset.h=mh;mo.innerHTML=mh}
}

/* ═══ LE MODE TRADING : une rangée au-dessus de la discussion ═══ */
function sdlMTMaj(L){
  var z=document.getElementById('sdl-m');if(!z)return;
  var M=sdlPermis()?L.filter(function(x){return x.lv.a||x.lv.n}):[];
  var h=M.length?'<span class="sdl-m-k"><i></i>En séance</span><div class="sdl-m-l">'+M.slice(0,6).map(function(x){
      var lv=x.lv, v=lv.pnl!=null?'<b class="'+sdlTon(lv.pnl)+'" data-montant="salle">'+sdlUsdCourt(lv.pnl)+'</b>':'<b class="egal">'+(lv.pos?'En position':lv.n+' trade'+(lv.n>1?'s':''))+'</b>';
      return '<span class="sdl-ch'+(lv.pos?' en-pos':'')+'"><span class="sdl-av'+(lv.a?' on':'')+'">'+sdlAv(x.uid,x.p,false)+'</span><span class="sdl-ch-t"><em>'+sdlE(sdlNom(x.uid,x.p))+'</em>'+v+'</span></span>';
    }).join('')+'</div>':'';
  if(z.dataset.h!==h){z.dataset.h=h;z.innerHTML=h;z.hidden=!h}
}

/* ═══ L'ANNEAU DANS LA DISCUSSION ET LES CONNECTÉS ═══ */
function sdlAnneauxMaj(){sdlAnneaux(sdlLives())}
function sdlEnSeance(uid){var x=sdlLive(uid);return !!(x&&x.lv.a)}
function sdlAnneaux(L){
  var on={};L.forEach(function(x){if(x.lv.a)on[x.uid]=1});
  [].forEach.call(document.querySelectorAll('.sdt-m-a[data-u]'),function(a){var b=!!on[a.dataset.u];if(a.classList.contains('sdl-on')!==b)a.classList.toggle('sdl-on',b)});
}
// La ligne d'un connecté (traders.js, sdtPresMaj) : son P&L du jour, ou « En position », à droite.
function sdlListeHTML(uid){
  var x=sdlLive(uid);if(!x)return '';
  var lv=x.lv;
  return '<span class="sdl-li'+(lv.pos?' en-pos':'')+'">'+(lv.pnl!=null?'<b class="'+sdlTon(lv.pnl)+'" data-montant="salle">'+sdlUsdCourt(lv.pnl)+'</b>':'')
    +'<em>'+(lv.pos?'En position':lv.a?'À plat':'Terminée')+'</em></span>';
}

/* ═══ TOUT METTRE À JOUR (chaque signe de vie de la salle) ═══ */
function sdlVoir(){
  try{
    var L=sdlLives();
    sdlObserver(L);
    sdlTableauMaj(L);sdlMTMaj(L);sdlAnneaux(L);
    sdlHorloge();
  }catch(e){console.error('salle en direct :',e)}
}
// L'horloge : les durées (« depuis 4 min ») et le compte à rebours de l'annonce, une fois par seconde tant que la salle est là.
function sdlHorloge(){
  var la=typeof sdtLa==='function'&&sdtLa();
  if(la&&!SDL.tT)SDL.tT=setInterval(sdlTic,1000);
  if(!la&&SDL.tT){clearInterval(SDL.tT);SDL.tT=0}
  if(la&&sdlPeut()&&!SDL.tC)SDL.tC=setInterval(sdlMaj,4000);
  if((!la||!sdlPeut())&&SDL.tC){clearInterval(SDL.tC);SDL.tC=0}
}
function sdlTic(){
  if(document.hidden)return;
  var now=Date.now();
  [].forEach.call(document.querySelectorAll('.sdl-t[data-t0]'),function(s){var t0=Number(s.dataset.t0),tx=s.dataset.ily?sdlIlYa(t0):sdlDuree(now-t0);if(s.textContent!==tx)s.textContent=tx});
  [].forEach.call(document.querySelectorAll('.sdl-an-t[data-ann]'),function(s){var tx=sdlAnnDans(Number(s.dataset.ann)-now);if(s.textContent!==tx)s.textContent=tx});
  // le bandeau « … t'applaudit » de ta carte part au bout de 12 s
  if(SDL.toi&&now-SDL.toi.t>12e3&&now-SDL.toi.t<14e3)sdlVoir();
}

/* ═══ LES GESTES ═══ */
async function sdlReglagesEcrire(s){
  var d=getUserData();if(!d)return;
  d.social=d.social||{};d.social.salle=Object.assign({},d.social.salle||{},s,{maj:Date.now()});
  sdlVoir();
  SDL.ecrit='';sdlMaj();
  try{await saveUserData(d)}catch(e){if(typeof jdAlerte==='function')jdAlerte({titre:'Réglage non enregistré',texte:'Le réseau ne répond pas. Réessaie dans un instant.',type:'err'})}
}
function sdlActiver(){sdlReglagesEcrire({direct:true,pnl:true});var b=document.querySelector('#sdl-c .sdl-h-b');if(b)try{b.focus({preventScroll:true})}catch(_){}}
function sdlPlusTard(){sdlReglagesEcrire({direct:false,pnl:false})}
function sdlReglagesBascule(){SDL.reg=!SDL.reg;sdlVoir();var b=document.querySelector('#sdl-c .sdl-h-b');if(b)try{b.focus({preventScroll:true})}catch(_){}}
function sdlChoisir(k){
  var R=sdlReg(), s={direct:R.direct,pnl:R.pnl};
  if(k==='direct'){s.direct=!R.direct;if(!s.direct)s.pnl=false}
  else{s.pnl=!(R.direct&&R.pnl);if(s.pnl)s.direct=true}
  sdlReglagesEcrire(s);
  setTimeout(function(){var b=document.querySelector('#sdl-rg .sdl-sw[onclick*="\''+k+'\'"]');if(b)try{b.focus({preventScroll:true})}catch(_){}},0);
}
// Bravo : une fois par trader et par jour ; il part dans mon vote (le seul endroit que je puisse écrire).
function sdlBravo(uid){
  if(!uid||uid===sdlMoi()||!sdlPermis())return;
  sdlBravos();
  SDL.k=SDL.k||{};
  if(SDL.k[uid]&&sdlJ(SDL.k[uid])===sdlJ(Date.now()))return;
  SDL.k[uid]=Date.now();
  sdlVoir();
  clearTimeout(SDL.tAtt);SDL.tEcrit=0;sdlMaj();
}
// Partager ma séance en cours dans la discussion : un message qui porte son P&L, sa courbe et ses chiffres à cet instant.
async function sdlPartager(){
  var F=window.fbFns, db=window.fbDb, moi=sdlMoi();if(!F||!db||!moi||typeof SDT_ID==='undefined')return;
  if(!sdlPeut()||!sdlReg().pnl)return;
  var pseudo=typeof sdtPseudo==='function'?sdtPseudo():'';if(!pseudo){if(typeof sdtNote==='function')sdtNote('c','Choisis d’abord ton pseudo.');return}
  if(Date.now()-SDL.tPart<8000){if(typeof sdtNote==='function')sdtNote('c','Un instant entre deux partages.');return}
  var lv=sdlCalcul(Date.now());if(!lv||lv.pnl==null)return;
  SDL.tPart=Date.now();
  var m={t:'pl',n:lv.n,g:lv.g,pnl:lv.pnl,c:lv.c||'',deb:lv.deb,der:lv.der,sym:lv.sym||'',pos:lv.pos,x:lv.x,h:Date.now()};
  try{
    await F.addDoc(F.collection(db,'posts',SDT_ID,'comments'),{uid:moi,pseudo:pseudo,texte:'',cree:Date.now(),m:m});
    if(typeof sdtEnBas==='function')sdtEnBas('c');
  }catch(e){SDL.tPart=0;if(typeof sdtNote==='function')sdtNote('c',typeof sdtRefus==='function'&&sdtRefus(e)?'Ta séance n’est pas partie : Firestore l’a refusée.':'Ta séance n’est pas partie : le réseau ne répond pas.')}
}
// Le message d'une séance partagée (traders.js, sdtMediaHTML) : la carte au même dessin que le tableau.
function sdlMsgHTML(M){
  var m=M&&M.m;if(!m||m.t!=='pl')return '';
  var lv=sdlLire({v:1,a:0,pos:m.pos,n:m.n,g:m.g,x:m.x,deb:m.deb,der:m.der,sym:m.sym,pnl:m.pnl,c:m.c});if(!lv||lv.pnl==null)return '';
  var r=lv.n?Math.round(lv.g/lv.n*100):null, h=Number(m.h)||Number(M.cree)||0;
  return '<div class="sdl-msg" role="group" aria-label="Sa séance à '+sdlE(sdlHM(h))+' : P&amp;L du jour '+sdlE(sdlUsd(lv.pnl))+', '+lv.n+' trades">'
    +'<span class="sdl-msg-k">'+sdlSF('waveform_path_ecg')+'Sa séance à '+sdlE(sdlHM(h))+(lv.pos?' · en position':'')+'</span>'
    +'<span class="sdl-pnl '+sdlTon(lv.pnl)+'" data-montant="salle">'+sdlUsd(lv.pnl)+'</span>'
    +sdlCourbeSVG(lv,'msg')
    +'<span class="sdl-msg-s">'+lv.n+' trade'+(lv.n>1?'s':'')+(r!=null?' · '+r+' % de réussite':'')+(lv.sym?' · '+sdlE(lv.sym):'')+(lv.x>1?' · ×'+lv.x+' comptes':'')+'</span></div>';
}

/* ═══ LES BRANCHEMENTS ═══ */
(function(){
  // Un trade arrive de Tradovate (sync.js), une position change : le direct se réécrit tout de suite.
  window.addEventListener('jd-tvx-trades',function(){setTimeout(sdlMaj,60)});
  window.addEventListener('jd-tvx-positions',function(){setTimeout(sdlMaj,60)});
  document.addEventListener('visibilitychange',function(){if(!document.hidden)sdlVoir()});
})();
