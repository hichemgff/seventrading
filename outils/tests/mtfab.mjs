// Des bougies fabriquées pour les unités de temps du Mode Trading (5 min, 15 min, 1 h, 4 h, Jour, Semaine) : la réponse
// que donneraient les graphiques de Yahoo (chart et spark) et ceux de MarketWatch, sur des séances réalistes — le CME de
// 18:00 à 17:00 à New York (du dimanche soir au vendredi), Wall Street de 9:30 à 16:00, les indices de taux du CBOE de 7:00
// à 14:00 à Chicago, les places d'Europe et d'Asie à leur heure, les devises de 17:00 à 17:00, la crypto 24 h sur 24 —,
// changements d'heure compris. Le cours suit une marche au hasard reproductible (la même graine donne les mêmes bougies)
// qui finit au dernier cours relevé (mt-biblio.json) ; la dernière bougie d'une séance ouverte est datée de l'instant du
// dernier cours (07:30:48), comme chez Yahoo. Sans réseau.
import fs from 'fs';
const ICI=new URL('.',import.meta.url).pathname;
const BIB=JSON.parse(fs.readFileSync(ICI+'mt-biblio.json','utf8'));

// ── L'heure d'une place : le décalage (minutes) et l'instant d'une heure locale ──
const FMT={};
function fmt(tz){return FMT[tz]||(FMT[tz]=new Intl.DateTimeFormat('en-US',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',weekday:'short'}))}
export function parts(ms,tz){const p={};fmt(tz).formatToParts(new Date(ms)).forEach(x=>{p[x.type]=x.value});
  return {iso:p.year+'-'+p.month+'-'+p.day,min:(+p.hour%24)*60+(+p.minute),wd:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(p.weekday)}}
export function off(ms,tz){if(tz==='UTC')return 0;const p={};fmt(tz).formatToParts(new Date(ms)).forEach(x=>{p[x.type]=x.value});
  return Math.round((Date.UTC(+p.year,+p.month-1,+p.day,+p.hour%24,+p.minute,+p.second)-Math.floor(ms/1000)*1000)/60000)}
// L'instant (ms UTC) d'une heure locale (minutes depuis minuit) un jour donné, à l'heure de la place.
export function loc(iso,min,tz){const g=Date.UTC(+iso.slice(0,4),+iso.slice(5,7)-1,+iso.slice(8,10))+min*60000;let ms=g-off(g,tz)*60000;return g-off(ms,tz)*60000}
export function plus(iso,n){const d=new Date(iso+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
export function wd(iso){return new Date(iso+'T12:00:00Z').getUTCDay()}

// ── Les instruments : leur type chez Yahoo, leur place, leurs séances, leur niveau, leur nervosité (σ d'une séance) ──
const NY='America/New_York';
const PLACES={
  cme:{t:'FUTURE',tz:NY,s:D=>wd(D)>=1&&wd(D)<=5?[[loc(plus(D,-1),1080,NY),loc(D,1020,NY)]]:[],j:D=>loc(D,0,NY)},
  nyse:{t:'EQUITY',tz:NY,s:D=>wd(D)>=1&&wd(D)<=5?[[loc(D,570,NY),loc(D,960,NY)]]:[],j:D=>loc(D,570,NY)},
  cboe:{t:'INDEX',tz:'America/Chicago',s:D=>wd(D)>=1&&wd(D)<=5?[[loc(D,420,'America/Chicago'),loc(D,840,'America/Chicago')]]:[],j:D=>loc(D,420,'America/Chicago')},
  vix:{t:'INDEX',tz:'America/Chicago',s:D=>wd(D)>=1&&wd(D)<=5?[[loc(D,510,'America/Chicago'),loc(D,915,'America/Chicago')]]:[],j:D=>loc(D,510,'America/Chicago')},
  fx:{t:'CURRENCY',tz:'Europe/London',s:D=>wd(D)>=1&&wd(D)<=5?[[loc(plus(D,-1),1020,NY),loc(D,1020,NY)]]:[],j:D=>loc(D,0,'Europe/London')},
  crypto:{t:'CRYPTOCURRENCY',tz:'UTC',s:D=>[[loc(D,0,'UTC'),loc(plus(D,1),0,'UTC')]],j:D=>loc(D,0,'UTC')},
  xetra:{t:'INDEX',tz:'Europe/Berlin',s:D=>wd(D)>=1&&wd(D)<=5?[[loc(D,540,'Europe/Berlin'),loc(D,1050,'Europe/Berlin')]]:[],j:D=>loc(D,540,'Europe/Berlin')},
  tokyo:{t:'INDEX',tz:'Asia/Tokyo',s:D=>wd(D)>=1&&wd(D)<=5?[[loc(D,540,'Asia/Tokyo'),loc(D,930,'Asia/Tokyo')]]:[],j:D=>loc(D,540,'Asia/Tokyo')}
};
// [place, dernier cours, σ d'une séance (en part du cours), le pas de cotation, la clôture d'avant relevée (facultative)]
const INSTR={
  'NQ=F':['cme',30647.75,.011,.25,30898.25],'ES=F':['cme',7840.25,.009,.25,7852],'YM=F':['cme',48120,.008,1],'RTY=F':['cme',2512.4,.013,.1],'CL=F':['cme',92.41,.02,.01],
  'GC=F':['cme',4204.3,.011,.1],'ZN=F':['cme',108.172,.004,.001],'ZB=F':['cme',112.5,.007,.001],'^NDX':['nyse',30512.33,.011,.01],'^GSPC':['nyse',7812.4,.009,.01],
  'NVDA':['nyse',226.32,.022,.01,229.28],'AAPL':['nyse',247.1,.015,.01],'TLT':['nyse',84.2,.008,.01],'^SOX':['nyse',6890.4,.02,.01],'^VIX':['vix',15.21,.05,.01],
  '^VXN':['vix',20.5,.05,.01],'^TNX':['cboe',5.198,.012,.001,5.237],'^IRX':['cboe',4.161,.004,.001,4.162],'^FVX':['cboe',4.983,.011,.001,5.026],'^TYX':['cboe',5.558,.01,.001,5.602],
  'EURUSD=X':['fx',1.1335,.004,.0001],'DX-Y.NYB':['fx',102.4,.004,.01],'BTC-USD':['crypto',82850,.025,1],'ETH-USD':['crypto',3120.5,.03,.01],'^GDAXI':['xetra',24310.5,.009,.01],'^N225':['tokyo',47120,.012,1]
};
function instr(s){
  if(INSTR[s])return INSTR[s];
  const pl=/=F$/.test(s)?'cme':/=X$/.test(s)?'fx':/-USD$/.test(s)?'crypto':'nyse';
  return [pl,pl==='fx'?1.1:pl==='crypto'?50000:pl==='cme'?100:100,pl==='fx'?.004:.015,pl==='fx'?.0001:.01];
}
// Le nom relevé d'un symbole (sinon le symbole).
function nomDe(s){for(const k of Object.keys(BIB.yahoo)){if(k.split('|')[0]===s)return BIB.yahoo[k].chart.result[0].meta.shortName||s}return s}

// ── Une graine reproductible : mulberry32, et une gaussienne (Box-Muller) ──
function graine(txt){let h=1779033703^txt.length;for(let i=0;i<txt.length;i++){h=Math.imul(h^txt.charCodeAt(i),3432918353);h=h<<13|h>>>19}return h>>>0}
function alea(seed){let a=seed;return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
function gauss(r){let u=0,v=0;while(!u)u=r();while(!v)v=r();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)}

const RANGES={'5d':5,'1mo':31,'3mo':92,'6mo':183,'1y':366,'2y':731,'5y':1827,'10y':3653};
const IVS={'5m':5,'15m':15,'60m':60,'1h':60};
/* Les bougies d'un symbole : range (5d, 1mo, 3mo, 1y, 2y, 10y), interval (5m, 15m, 60m, 1d, 1wk), maintenant = l'heure du
   relevé. Renvoie {meta, t:[s…], o, h, l, c, v} (les tableaux de Yahoo) ; trou = [de, à] (ms) : des bougies manquent. */
export function bougies(s,range,interval,maintenant,trou){
  const [pk,dernier,sig,pas,pcRel]=instr(s),P=PLACES[pk],now=maintenant,jours=RANGES[range]||5,iv=IVS[interval];
  const auj=parts(now,pk==='crypto'?'UTC':P.tz).iso;
  // Les jours de bourse de la période (le jour du CME commence la veille à 18:00) ; 5d = les cinq dernières séances.
  let J=[];for(let d=-jours-2;d<=1;d++){const D=plus(auj,d);const S=P.s(D);if(S.length&&S[0][0]<=now)J.push(D)}
  if(range==='5d')J=J.slice(-5);else{const dep=plus(auj,-jours);J=J.filter(D=>D>dep)}
  const T=[];
  if(iv){
    J.forEach(D=>P.s(D).forEach(([a,z])=>{for(let t=a;t<z&&t<now;t+=iv*60000){if(trou&&t>=trou[0]&&t<trou[1])continue;T.push(t)}}));
  }else if(interval==='1d'){J.forEach(D=>T.push(P.j(D)))}
  else{const vus={};J.forEach(D=>{const L=plus(D,-((wd(D)+6)%7));if(!vus[L]){vus[L]=1;T.push(P.j(L))}})}
  if(!T.length)return null;
  // La dernière bougie d'une séance ouverte : datée de l'instant du dernier cours (il n'est jamais rond) ; en Jour et en
  // Semaine, la bougie en cours aussi (celle du CME, à 18:30 à New York, est déjà du lendemain).
  const ouvert=P.s(J[J.length-1]).some(([a,z])=>now>=a&&now<z),tMaj=Math.floor((now-48000)/1000)*1000;
  if(ouvert&&iv&&tMaj>T[T.length-1])T.push(tMaj);
  if(ouvert&&!iv)T[T.length-1]=tMaj;
  // La marche au hasard, à rebours depuis le dernier cours : σ d'une bougie = σ d'une séance × √(sa part de la séance).
  const r=alea(graine(s+'|'+range+'|'+interval)),n=T.length;
  const seance=P.s(J[J.length-1])[0],min=(seance[1]-seance[0])/60000;
  const sb=iv?sig*Math.sqrt(iv/min):interval==='1d'?sig:sig*Math.sqrt(5);
  const X=new Array(n);X[n-1]=0;for(let i=n-2;i>=0;i--)X[i]=X[i+1]-sb*gauss(r)-sb*.04;
  // La clôture d'avant relevée : la marche y passe (la séance en cours va d'elle au dernier cours, sans à-coup).
  const debut=iv?P.s(J[J.length-1])[0][0]:T[n-1];let ip=-1;for(let i=n-1;i>=0;i--)if(T[i]<debut){ip=i;break}
  if(pcRel&&ip>=0){const dl=Math.log(pcRel/dernier)-X[ip];for(let i=0;i<n-1;i++)X[i]+=i<=ip?dl:dl*(n-1-i)/(n-1-ip)}
  const arr=v=>Math.round(v/pas)*pas,dec=pas<1?String(pas).split('.')[1].length:0,fix=v=>+arr(v).toFixed(dec);
  const C=X.map(x=>fix(dernier*Math.exp(x))),O=[],H=[],L=[],V=[];
  for(let i=0;i<n;i++){
    const o=i?fix(C[i-1]*(1+sb*.15*gauss(r))):fix(C[0]*(1-sb*gauss(r)*.5)),c=C[i],e=dernier*sb*.55;
    O.push(o);H.push(fix(Math.max(o,c)+Math.abs(gauss(r))*e));L.push(fix(Math.min(o,c)-Math.abs(gauss(r))*e));V.push(Math.round(800+r()*4000))}
  C[n-1]=dernier;H[n-1]=Math.max(H[n-1],dernier);L[n-1]=Math.min(L[n-1],dernier);
  // La clôture de la séance d'avant (previousClose) : la dernière bougie avant la séance en cours.
  const pc=ip>=0?C[ip]:O[0];
  const R=P.s(J[J.length-1])[0],tz=pk==='crypto'?'UTC':P.tz;
  const meta={currency:'USD',symbol:s,exchangeName:pk.toUpperCase(),instrumentType:P.t==='EQUITY'&&/^\^/.test(s)?'INDEX':P.t,exchangeTimezoneName:tz,timezone:'X',gmtoffset:off(now,tz)*60,
    regularMarketPrice:dernier,regularMarketTime:Math.floor(tMaj/1000),previousClose:pc,chartPreviousClose:O[0],shortName:nomDe(s),dataGranularity:interval,range,
    currentTradingPeriod:{pre:{start:R[0]/1000-3600,end:R[0]/1000,timezone:'X',gmtoffset:off(now,tz)*60},regular:{start:R[0]/1000,end:R[1]/1000,timezone:'X',gmtoffset:off(now,tz)*60},post:{start:R[1]/1000,end:R[1]/1000+3600,timezone:'X',gmtoffset:off(now,tz)*60}}};
  return {meta,t:T.map(x=>Math.floor(x/1000)),o:O,h:H,l:L,c:C,v:V};
}
// La réponse « chart » de Yahoo.
export function yahooChart(s,range,interval,maintenant,trou){
  const B=bougies(s,range,interval,maintenant,trou);if(!B)return null;
  return {chart:{result:[{meta:B.meta,timestamp:B.t,indicators:{quote:[{open:B.o,high:B.h,low:B.l,close:B.c,volume:B.v}]}}],error:null}};
}
// La réponse « spark » de Yahoo (les clôtures seules), pour plusieurs symboles.
export function yahooSpark(syms,range,interval,maintenant){
  return {spark:{result:syms.map(s=>{const B=bougies(s,range,interval,maintenant);return B?{symbol:s,response:[{meta:B.meta,timestamp:B.t,indicators:{quote:[{close:B.c}]}}]}:null}).filter(Boolean),error:null}};
}
// Les unités de temps (et les seules étendues que demande api/serie pour elles) : ce que ce module fabrique.
export const UNITES_YAHOO=['5d|5m','1mo|15m','3mo|60m','1y|60m','2y|1d','10y|1wk'];
/* MarketWatch (michelangelo) : une échéance sur cinq séances, presque 24 h sur 24 (de 18:00 à 17:00 à New York), au pas
   demandé, en ouverture / plus haut / plus bas / dernier. Le niveau : celui du relevé (mt-biblio.json). */
export function marketwatch(q,maintenant){
  const st={PT5M:5,PT15M:15,PT1H:60}[q.Step]||15,se=q.Series&&q.Series[0];if(!se)return null;
  const tk=String(se.Key||'').split('/').pop(),rec=(BIB.mw.Series||[]).find(x=>x.Ticker===tk);
  const vals=rec?rec.DataPoints.map(d=>d&&d[d.length-1]).filter(v=>v!=null):[];const dernier=vals.length?vals[vals.length-1]:4.5;
  const auj=parts(maintenant,NY).iso,J=[];for(let d=-9;d<=1;d++){const D=plus(auj,d);const S=PLACES.cme.s(D);if(S.length&&S[0][0]<=maintenant)J.push(D)}
  const T=[];J.slice(-5).forEach(D=>PLACES.cme.s(D).forEach(([a,z])=>{for(let t=a;t<z&&t<=maintenant;t+=st*60000)T.push(t)}));
  const r=alea(graine(tk+'|'+st)),n=T.length,sb=.012*Math.sqrt(st/1380),X=new Array(n);X[n-1]=0;for(let i=n-2;i>=0;i--)X[i]=X[i+1]-sb*gauss(r);
  const f=v=>+v.toFixed(3),C=X.map(x=>f(dernier*Math.exp(x)));C[n-1]=dernier;
  const pts=C.map((c,i)=>{const o=i?C[i-1]:c,e=dernier*sb*.5;return [o,f(Math.max(o,c)+Math.abs(gauss(r))*e),f(Math.min(o,c)-Math.abs(gauss(r))*e),c]});
  return {TimeInfo:{Ticks:T},Series:[{Ticker:tk,DataPoints:pts}]};
}
