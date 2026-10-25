/* Les séries de marché de la bibliothèque du Mode Trading (graphiques d'un actif, aperçus des cartes).

   GET /api/serie?s=NQ=F&i=5m          (i = 5m, 15m, 1h, 4h, 1d, 1wk : l'unité de temps d'une bougie)
     → {t, i, s, nom, devise, type, tz, ancre, p, pc, maj, iv, j:{d, o, h, l, v}, b:[[ms, o, h, l, c]…]}
       De quoi remonter loin : 5 min sur cinq jours, 15 min sur un mois (≈ 20 séances), 1 h sur trois mois, 4 h sur un an,
       Jour sur deux ans, Semaine sur dix ans (les limites de la source : 5 et 15 min sur 60 jours, 1 h sur 730 jours).
       Une unité de la journée (5 min → 4 h) : pc = la clôture de la séance d'avant, j = la séance en cours (son jour de
       bourse d, son ouverture, son plus haut, son plus bas ; v = c'est celle d'aujourd'hui) — la variation du jour.
       Jour et Semaine : chaque bougie datée de son jour de bourse (à midi UTC ; une semaine, de son lundi).
       Le 4 h : la source n'en a pas de juste (le sien est calé sur minuit UTC) ; les bougies d'une heure sont réunies comme
       le font les plateformes, à l'heure de la place, changements d'heure compris (ancre) : un future du CME sur la journée
       Globex de New York (18:00, 22:00, 02:00, 06:00, 10:00, 14:00 ; la dernière s'arrête à la pause de 17:00), une
       action, un ETF ou un indice sur sa séance (9:30 et 13:30 à New York, 9:00 et 13:00 à Francfort…), la crypto sur
       minuit UTC, le reste (les devises, ce qui traite presque 24 h sur 24) sur 18:00 à New York.
   GET /api/serie?s=NQ=F&p=1M          (l'ancienne forme, gardée : le cockpit Swing et la Communauté s'en servent)
     → {t, per, s, nom, devise, type, tz, p, pc, maj, iv, b:[[ms, o, h, l, c]…]}
       p = dernier cours, pc = la clôture d'avant le début de la période (pour 1J : la clôture de la veille),
       b = les bougies de la période (heure en millisecondes UTC).
       Périodes : 1J (5 min), 5J (15 min), 1M (1 h), 3M, 6M, 1A (1 jour), 5A (1 semaine), 10A (1 mois).
   GET /api/serie?l=NQ=F,ES=F,^VIX&p=1J     (20 symboles au plus, la limite de la source ; ou &i= une unité)
     → {t, p | i, series:{"NQ=F":{p, pc, maj, nom, c:[[ms, c]…]}, …}, manque:[…]}   — les aperçus : les clôtures seules
       (en 4 h, la dernière clôture de chaque tranche ; en Jour et en Semaine, datées de leur jour de bourse).
   GET /api/serie?s=^NDX&h=1                (les statistiques de marché, outils/stats/marche-moteur.js : tout l’historique)
     → {t, hist:1, s, nom, devise, type, tz, ancre, p, maj, d0, j:[…], o:[…], h:[…], l:[…], c:[…]}
       Une séance par jour de bourse depuis le début de la source (1927 pour le S&P 500, 1985 pour le Nasdaq 100, 2000 pour
       les futures de l'or et du pétrole…), datée de son jour de bourse comme l'unité Jour : d0 = le premier jour (AAAA-MM-JJ),
       j = le nombre de jours depuis d0 de chaque séance ; o, h, l, c = son ouverture, son plus haut, son plus bas, sa
       clôture. La source n'a pas toujours l'ouverture ni les extrêmes des années anciennes : ils y valent alors la clôture
       (ou celle de la veille) — c'est la page qui les écarte. Cache 6 h.
   GET /api/serie?s=^NDX&hh=1               (les heures : les bougies d'une heure des deux dernières années)
     → {t, hh:1, s, tz, ancre, b:[[s, o, h, l, c]…]}   (s = l'heure de la bougie en secondes UTC). Cache 1 h.
   Source : les graphiques publics de Yahoo Finance (non documentés ; ~10 min de retard sur les futures, cours
   différés des indices et des actions). Le cache du CDN suit l'unité : 1 min pour 5 min, 6 h pour la semaine.
   Un symbole se tape comme chez Yahoo (NQ=F, ^VIX, EURUSD=X, BTC-USD, NVDA) : lettres, chiffres, ^ . = - seulement. */
const UA={'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36'};
const PER={'1J':['1d','5m',60],'5J':['5d','15m',120],'1M':['1mo','60m',600],'3M':['3mo','1d',1800],'6M':['6mo','1d',3600],'1A':['1y','1d',3600],'5A':['5y','1wk',21600],'10A':['10y','1mo',21600]};
// Les unités de temps : r = l'étendue demandée à la source, iv = sa bougie, cdn = le cache (secondes) ; par4 = des heures
// réunies par quatre ; jour / semaine = datées de leur jour de bourse.
const UNI={
  '5m':{r:'5d',iv:'5m',cdn:60},
  '15m':{r:'1mo',iv:'15m',cdn:120},
  '1h':{r:'3mo',iv:'60m',cdn:300},
  '4h':{r:'1y',iv:'60m',cdn:600,par4:true},
  '1d':{r:'2y',iv:'1d',cdn:1800,jour:true},
  '1wk':{r:'10y',iv:'1wk',cdn:21600,semaine:true}
};
const SYM=/^[\^A-Za-z0-9][A-Za-z0-9.\-=^]{0,19}$/;
function num(v){return typeof v==='number'&&isFinite(v)?v:null}
// Six chiffres significatifs suffisent (un taux de change garde ses décimales, un indice ses unités).
function arr(v){if(v==null)return null;const a=Math.abs(v);const d=a>=1000?2:a>=10?4:a>=1?5:6;return Math.round(v*Math.pow(10,d))/Math.pow(10,d)}
async function lire(u,ms){
  const r=await fetch(u,{headers:UA,signal:AbortSignal.timeout(ms||8000)});
  const j=await r.json().catch(function(){return null});
  return {st:r.status,j:j};
}
function nomDe(m){return String(m.shortName||m.longName||m.symbol||'').replace(/\s+/g,' ').trim()}
/* Un graphique entier : les bougies de la période. */
function graphe(res){
  if(!res||!Array.isArray(res.timestamp))return null;
  const m=res.meta||{},q=(res.indicators&&res.indicators.quote&&res.indicators.quote[0])||{},b=[];
  res.timestamp.forEach(function(t,i){
    const o=num(q.open&&q.open[i]),h=num(q.high&&q.high[i]),l=num(q.low&&q.low[i]),c=num(q.close&&q.close[i]);
    if(c==null)return;
    b.push([t*1000,arr(o!=null?o:c),arr(h!=null?h:c),arr(l!=null?l:c),arr(c)]);
  });
  if(!b.length)return null;
  const p=num(m.regularMarketPrice)!=null?m.regularMarketPrice:b[b.length-1][4];
  return {s:m.symbol,nom:nomDe(m),devise:m.currency||null,type:m.instrumentType||null,tz:m.exchangeTimezoneName||null,
    p:arr(p),pc:arr(num(m.chartPreviousClose)!=null?m.chartPreviousClose:num(m.previousClose)),maj:num(m.regularMarketTime)?m.regularMarketTime*1000:b[b.length-1][0],iv:m.dataGranularity||null,b:b};
}
/* Les aperçus : le « spark » de Yahoo, vingt symboles d'un coup, les clôtures seules. */
function spark(j){
  const out={},R=(j&&j.spark&&j.spark.result)||[];
  R.forEach(function(x){
    const r=x&&x.response&&x.response[0];if(!r||!Array.isArray(r.timestamp))return;
    const m=r.meta||{},q=(r.indicators&&r.indicators.quote&&r.indicators.quote[0])||{},c=[];
    r.timestamp.forEach(function(t,i){const v=num(q.close&&q.close[i]);if(v!=null)c.push([t*1000,arr(v)])});
    if(!c.length)return;
    out[x.symbol]={p:arr(num(m.regularMarketPrice)!=null?m.regularMarketPrice:c[c.length-1][1]),pc:arr(num(m.chartPreviousClose)),
      maj:num(m.regularMarketTime)?m.regularMarketTime*1000:c[c.length-1][0],nom:nomDe(m),c:c};
  });
  return out;
}

/* ══════════ L'heure de la place, changements d'heure compris ══════════
   Le décalage d'un fuseau est lu une fois par jour UTC (au début et à la fin du jour : s'ils sont égaux, tout le jour a le
   même) ; le jour d'un changement d'heure, heure par heure (il tombe toujours sur une heure pleine). */
const FMTS={},OFF={};let nOff=0;
function fmtTz(tz){return FMTS[tz]||(FMTS[tz]=new Intl.DateTimeFormat('en-US',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'}))}
function decalageLu(ms,tz){
  const p={};fmtTz(tz).formatToParts(new Date(ms)).forEach(function(x){p[x.type]=x.value});
  const loc=Date.UTC(+p.year,+p.month-1,+p.day,(+p.hour)%24,+p.minute,+p.second);
  return Math.round((loc-Math.floor(ms/1000)*1000)/60000);
}
// Les minutes à ajouter à l'heure UTC pour avoir l'heure locale.
function decalage(ms,tz){
  if(!tz||tz==='UTC')return 0;
  const j=Math.floor(ms/864e5),k=tz+'|'+j;let D=OFF[k];
  if(D==null){
    if(++nOff>20000){for(const x in OFF)delete OFF[x];nOff=1}
    const a=decalageLu(j*864e5,tz),b=decalageLu(j*864e5+864e5-1000,tz);
    D=OFF[k]=a===b?a:{};
  }
  if(typeof D==='number')return D;
  const h=Math.floor(ms/3600e3);
  return D[h]!=null?D[h]:(D[h]=decalageLu(h*3600e3,tz));
}
// Un instant à l'heure locale : sa date, ses minutes depuis minuit, ses secondes et millisecondes.
function local(ms,tz){const d=new Date(ms+decalage(ms,tz)*60000);return {iso:d.toISOString().slice(0,10),min:d.getUTCHours()*60+d.getUTCMinutes(),s:d.getUTCSeconds(),ms:d.getUTCMilliseconds()}}
function isoPlus(iso,n){const d=new Date(iso+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}

/* ══════════ L'ancre : le jour de bourse et les tranches de 4 h ══════════
   k : cme (un future : la journée Globex de New York, qui commence à 18:00 la veille du jour de bourse) ; seance (une
   action, un ETF, un indice : sa séance, à l'heure de sa place ; base = l'ouverture, lue dans les heures de la séance que
   donne la source) ; utc (la crypto : minuit UTC) ; ny18 (le reste : 18:00 à New York, comme le CME). */
function ancreDe(m){
  m=m||{};const t=String(m.instrumentType||'').toUpperCase();
  if(t==='FUTURE')return {k:'cme',tz:'America/New_York',base:1080};
  if(t==='CRYPTOCURRENCY')return {k:'utc',tz:'UTC',base:0};
  if(t==='EQUITY'||t==='ETF'||t==='MUTUALFUND'||t==='INDEX'){
    const tz=m.exchangeTimezoneName||'America/New_York',R=m.currentTradingPeriod&&m.currentTradingPeriod.regular;
    if(R&&num(R.start)!=null&&num(R.end)!=null&&R.end>R.start){
      // Une « séance » de presque toute la journée (un indice qui traite 24 h sur 24) : comme une devise.
      if(R.end-R.start>=20*3600)return {k:'ny18',tz:'America/New_York',base:1080};
      return {k:'seance',tz:tz,base:local(R.start*1000,tz).min};
    }
    return {k:'seance',tz:tz,base:tz==='America/New_York'?570:540};
  }
  return {k:'ny18',tz:'America/New_York',base:1080};
}
// Le jour de bourse d'un instant (AAAA-MM-JJ) : après 18:00 à New York, un future est déjà au lendemain.
function jourDe(ms,A){
  const L=local(ms,A.tz);
  if(A.k==='cme'||A.k==='ny18')return L.min>=A.base?isoPlus(L.iso,1):L.iso;
  return L.iso;
}
// La tranche de 4 h d'un instant : sa clé (jour de bourse | rang) et son début (ms UTC). Un changement d'heure entre le début
// de la tranche et l'instant décale le compte d'une heure : le début est remis à l'heure de la place (22:00 reste 22:00 ; le
// passage à l'heure d'été qui saute 02:00 la fait commencer au premier instant qui existe, 03:00).
function tranche4h(ms,A){
  const L=local(ms,A.tz);let rel=L.min-A.base,jour=L.iso;
  if(A.k==='cme'||A.k==='ny18'){if(rel>=0)jour=isoPlus(L.iso,1);else rel+=1440}
  const n=Math.floor(rel/240);
  let deb=ms-((rel-n*240)*60+L.s)*1000-L.ms;
  const E=((A.base+n*240)%1440+1440)%1440,M=local(deb,A.tz).min;
  if(M!==E){let d=((E-M)%1440+1440)%1440;if(d>720)d-=1440;if(Math.abs(d)<=120)deb+=d*60000}
  return {k:jour+'|'+n,deb:deb};
}
/* Les bougies d'une heure réunies en 4 h : ouverture de la première, plus haut, plus bas, clôture de la dernière. Une
   tranche sans bougie n'existe pas (un trou de données ne fabrique rien) ; le week-end coupe toujours. */
function agreger4h(B,A){
  const out=[];let cle=null,cur=null;
  B.forEach(function(x){
    const T=tranche4h(x[0],A);
    if(T.k===cle){if(x[2]>cur[2])cur[2]=x[2];if(x[3]<cur[3])cur[3]=x[3];cur[4]=x[4];return}
    const der=out[out.length-1];let deb=T.deb;
    if(der&&deb<=der[0]){if(x[0]<=der[0])return;deb=x[0]}
    cle=T.k;cur=[deb,x[1],x[2],x[3],x[4]];out.push(cur);
  });
  return out;
}
/* Jour et Semaine : chaque bougie datée de son jour de bourse (midi UTC) ; une semaine, de son lundi. Deux bougies du
   même jour (la source ajoute parfois la séance en cours à part) n'en font qu'une. */
function parJour(B,A,semaine){
  const out=[];
  B.forEach(function(x){
    let d=jourDe(x[0],A);
    if(semaine){const t=new Date(d+'T12:00:00Z');d=isoPlus(d,-((t.getUTCDay()+6)%7))}
    const ms=Date.parse(d+'T12:00:00Z'),der=out[out.length-1];
    if(der&&der[0]===ms){if(x[2]>der[2])der[2]=x[2];if(x[3]<der[3])der[3]=x[3];der[4]=x[4]}
    else if(!der||ms>der[0])out.push([ms,x[1],x[2],x[3],x[4]]);
  });
  return out;
}
/* La séance en cours (la dernière des bougies) et la clôture d'avant : celle que donne la source (previousClose, la
   clôture officielle), sinon la dernière bougie de la séance d'avant. v = la séance est celle d'aujourd'hui. */
function seanceDe(B,A,pc,now){
  if(!B.length)return {j:null,pc:pc!=null?pc:null};
  const J=[];
  B.forEach(function(x){const d=jourDe(x[0],A),g=J[J.length-1];if(!g||g.d!==d)J.push({d:d,o:x[1],h:x[2],l:x[3],c:x[4]});else{if(x[2]>g.h)g.h=x[2];if(x[3]<g.l)g.l=x[3];g.c=x[4]}});
  const der=J[J.length-1],av=J[J.length-2];
  return {j:{d:der.d,o:der.o,h:der.h,l:der.l,v:jourDe(now==null?Date.now():now,A)===der.d},pc:pc!=null?pc:av?av.c:null};
}
/* La dernière bougie d'une unité de la journée : la source la date de l'instant du dernier cours (07:30:48). Elle prend le
   pas des autres (07:30), ou rejoint celle d'avant si elle en fait partie (07:28 dans la bougie de 07:25). */
const IV_MS={'5m':300e3,'15m':900e3,'60m':3600e3};
function alignerFin(B,iv){
  const n=B.length;if(n<2||!iv)return B;
  const z=B[n-1],a=B[n-2],k=Math.floor((z[0]-a[0])/iv);
  if(k<=0){const b=B.slice(0,n-1),m=a.slice();if(z[2]>m[2])m[2]=z[2];if(z[3]<m[3])m[3]=z[3];m[4]=z[4];b[n-2]=m;return b}
  if((z[0]-a[0])%iv===0)return B;
  const b=B.slice();b[n-1]=[a[0]+k*iv,z[1],z[2],z[3],z[4]];return b;
}
/* Un graphique (graphe) mis à l'unité : la séance du jour, les tranches de 4 h, les jours de bourse. */
function enUnite(G,m,u,now){
  const U=UNI[u],A=ancreDe(m),o=Object.assign({},G,{i:u,ancre:A.k});
  delete o.per;
  if(U.jour||U.semaine){o.b=parJour(G.b,A,!!U.semaine);o.pc=null;return o}
  const B=alignerFin(G.b,IV_MS[U.iv]),S=seanceDe(B,A,num(m&&m.previousClose),now);
  o.pc=S.pc==null?null:arr(S.pc);o.j=S.j;
  o.b=U.par4?agreger4h(B,A):B;
  return o;
}
// Un graphique à l'unité, lu chez Yahoo : {G} (null si rien), et la réponse brute pour dire « introuvable ».
async function unite(s,u,now){
  const U=UNI[u];
  const r=await lire('https://query1.finance.yahoo.com/v8/finance/chart/'+encodeURIComponent(s)+'?range='+U.r+'&interval='+U.iv+(U.jour||U.semaine?'':'&includePrePost=false'));
  const res=r.j&&r.j.chart&&r.j.chart.result&&r.j.chart.result[0],G=graphe(res);
  return {st:r.st,j:r.j,G:G?enUnite(G,res.meta||{},u,now):null};
}
// Les aperçus à l'unité : les clôtures de chaque symbole ; en 4 h, la dernière de chaque tranche ; en Jour, en Semaine, datées.
function sparkUnite(j,u,now){
  const out={},R=(j&&j.spark&&j.spark.result)||[],U=UNI[u];
  R.forEach(function(x){
    const r=x&&x.response&&x.response[0];if(!r||!Array.isArray(r.timestamp))return;
    const m=r.meta||{},q=(r.indicators&&r.indicators.quote&&r.indicators.quote[0])||{};let c=[];
    r.timestamp.forEach(function(t,i){const v=num(q.close&&q.close[i]);if(v!=null)c.push([t*1000,arr(v)])});
    if(!c.length)return;
    const A=ancreDe(m);let B=c.map(function(z){return [z[0],z[1],z[1],z[1],z[1]]});
    if(!U.jour&&!U.semaine)B=alignerFin(B,IV_MS[U.iv]);
    if(U.par4)c=agreger4h(B,A).map(function(z){return [z[0],z[4]]});
    else if(U.jour||U.semaine)c=parJour(B,A,!!U.semaine).map(function(z){return [z[0],z[4]]});
    else c=B.map(function(z){return [z[0],z[4]]});
    const pc=U.jour||U.semaine?null:num(m.previousClose)!=null?m.previousClose:seanceDe(B,A,null,now).pc;
    out[x.symbol]={p:arr(num(m.regularMarketPrice)!=null?m.regularMarketPrice:c[c.length-1][1]),pc:arr(pc),
      maj:num(m.regularMarketTime)?m.regularMarketTime*1000:c[c.length-1][0],nom:nomDe(m),c:c};
  });
  return out;
}
/* ══════════ Tout l'historique (les statistiques de marché) ══════════
   Les séances quotidiennes depuis le début de la source, une par jour de bourse (parJour : deux bougies du même jour — la
   source ajoute la séance en cours à part — n'en font qu'une), en tableaux : de quoi lire quarante ans en quelques
   centaines de kilo-octets. */
async function historique(s){
  const r=await lire('https://query1.finance.yahoo.com/v8/finance/chart/'+encodeURIComponent(s)+'?period1=-2208988800&period2='+(Math.floor(Date.now()/1000)+86400)+'&interval=1d',20000);
  const res=r.j&&r.j.chart&&r.j.chart.result&&r.j.chart.result[0],G=graphe(res);
  if(!G)return {st:r.st,j:r.j,H:null};
  return {st:r.st,j:r.j,H:enHistorique(G,res.meta||{})};
}
function enHistorique(G,m){
  const A=ancreDe(m),B=parJour(G.b,A,false);
  if(!B.length)return null;
  const d0=new Date(B[0][0]).toISOString().slice(0,10),t0=Date.parse(d0+'T12:00:00Z');
  const H={hist:1,s:G.s,nom:G.nom,devise:G.devise,type:G.type,tz:G.tz,ancre:A.k,p:G.p,maj:G.maj,d0:d0,j:[],o:[],h:[],l:[],c:[]};
  B.forEach(function(x){H.j.push(Math.round((x[0]-t0)/864e5));H.o.push(x[1]);H.h.push(x[2]);H.l.push(x[3]);H.c.push(x[4])});
  return H;
}
async function heures(s){
  const r=await lire('https://query1.finance.yahoo.com/v8/finance/chart/'+encodeURIComponent(s)+'?range=2y&interval=60m&includePrePost=false',20000);
  const res=r.j&&r.j.chart&&r.j.chart.result&&r.j.chart.result[0],G=graphe(res);
  if(!G)return {st:r.st,j:r.j,H:null};
  const A=ancreDe(res.meta||{});
  return {st:r.st,j:r.j,H:{hh:1,s:G.s,tz:G.tz,ancre:A.k,b:G.b.map(function(x){return [Math.round(x[0]/1000),x[1],x[2],x[3],x[4]]})}};
}
function param(req,k){
  let v=req&&req.query&&req.query[k];
  if(v==null){try{v=new URL(req.url||'/','http://local').searchParams.get(k)}catch(_){v=null}}
  return v==null?'':String(v);
}
module.exports=async function(req,res){
  res.setHeader('Access-Control-Allow-Origin','*');
  const iu=param(req,'i'),u=UNI[iu]?iu:'';
  const p=PER[param(req,'p').toUpperCase()]?param(req,'p').toUpperCase():'1J',P=PER[p],s=param(req,'s'),l=param(req,'l');
  const cache=function(sec){res.setHeader('Cache-Control','public, s-maxage='+sec+', stale-while-revalidate='+sec*4)};
  try{
    if(l){
      const L=l.split(',').map(function(x){return x.trim()}).filter(function(x,i,a){return x&&a.indexOf(x)===i});
      if(!L.length||L.length>20||!L.every(function(x){return SYM.test(x)})){res.status(400).json({erreur:'20 symboles au plus (lettres, chiffres, ^ . = -)'});return}
      const base='https://query1.finance.yahoo.com/v7/finance/spark?symbols='+encodeURIComponent(L.join(','));
      if(u){
        const r=await lire(base+'&range='+UNI[u].r+'&interval='+UNI[u].iv);
        const S=sparkUnite(r.j,u,Date.now());
        if(!Object.keys(S).length)throw new Error('vide');
        cache(UNI[u].cdn);
        res.status(200).json({t:Date.now(),i:u,series:S,manque:L.filter(function(x){return !S[x]})});
        return;
      }
      const r=await lire(base+'&range='+P[0]+'&interval='+(p==='1J'?'15m':p==='5J'?'1h':P[1]));
      const S=spark(r.j);
      if(!Object.keys(S).length)throw new Error('vide');
      cache(P[2]);
      res.status(200).json({t:Date.now(),p:p,series:S,manque:L.filter(function(x){return !S[x]})});
      return;
    }
    if(!SYM.test(s)){res.status(400).json({erreur:'Symbole invalide'});return}
    if(param(req,'h')==='1'||param(req,'hh')==='1'){
      const hh=param(req,'hh')==='1', r=hh?await heures(s):await historique(s);
      if(!r.H){
        const introuvable=r.st===404||(r.j&&r.j.chart&&r.j.chart.error&&/not found|delisted/i.test(String(r.j.chart.error.description||'')));
        if(introuvable){res.setHeader('Cache-Control','public, s-maxage=3600');res.status(404).json({erreur:'Symbole introuvable',s:s});return}
        throw new Error('vide');
      }
      cache(hh?3600:21600);
      res.status(200).json(Object.assign({t:Date.now()},r.H));
      return;
    }
    let r,G;
    if(u){r=await unite(s,u,Date.now());G=r.G}
    else{
      r=await lire('https://query1.finance.yahoo.com/v8/finance/chart/'+encodeURIComponent(s)+'?range='+P[0]+'&interval='+P[1]+(p==='1J'||p==='5J'?'&includePrePost=false':''));
      G=graphe(r.j&&r.j.chart&&r.j.chart.result&&r.j.chart.result[0]);
      if(G)G=Object.assign({per:p},G);
    }
    if(!G){
      const introuvable=r.st===404||(r.j&&r.j.chart&&r.j.chart.error&&/not found|delisted/i.test(String(r.j.chart.error.description||'')));
      if(introuvable){res.setHeader('Cache-Control','public, s-maxage=3600');res.status(404).json({erreur:'Symbole introuvable',s:s});return}
      throw new Error('vide');
    }
    cache(u?UNI[u].cdn:P[2]);
    res.status(200).json(Object.assign({t:Date.now()},G));
  }catch(e){
    res.setHeader('Cache-Control','public, s-maxage=20');
    res.status(502).json({erreur:'Source indisponible'});
  }
};
// Pour les tests (outils/tests/mtbiblio.mjs) et pour api/taux.js (les rendements à l'unité) : les lectures, sans réseau.
module.exports.graphe=graphe;
module.exports.spark=spark;
module.exports.PER=PER;
module.exports.UNI=UNI;
module.exports.ancreDe=ancreDe;
module.exports.jourDe=jourDe;
module.exports.tranche4h=tranche4h;
module.exports.agreger4h=agreger4h;
module.exports.parJour=parJour;
module.exports.seanceDe=seanceDe;
module.exports.enUnite=enUnite;
module.exports.sparkUnite=sparkUnite;
module.exports.unite=unite;
module.exports.enHistorique=enHistorique;
