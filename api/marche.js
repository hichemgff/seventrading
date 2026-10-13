/* Les marchés du Mode Trading.
   GET /api/marche?q=cotes     → {t, cotes:{NQ:{p, pc, pct, s:[…]}, …}}   (indices, VIX, dollar, taux, or, pétrole, BTC, poids lourds)
   GET /api/marche?q=niveaux   → {t, niveaux:{NQ:{…}, ES:{…}}}            (veille, nuit, ouverture, première demi-heure)
   GET /api/marche?q=resultats → {t, resultats:[{sym, date, quand}]}       (publications des poids lourds sur 15 jours)
   GET /api/marche?q=ndx       → {t, date, n, hausse, baisse, inch, rows:[{s, n, cap, p, pct}]}   (le Nasdaq 100 du jour)
   GET /api/marche?q=resultats100 → {t, resultats:[{sym, nom, cap, date, quand, bpa, bpaAv}]}   (les 100, dix séances)
   GET /api/marche?q=direct    → {t, direct:{NQ:{p, est, fut, futH, pc, idx, idxH, base, baseH}, ES, YM}}  (le direct estimé)
   Cours : la même source que les bougies d'une séance (api/bougies.js), qui
   refuse les appels d'un navigateur ; quelques minutes de retard possibles.
   Résultats : le calendrier public de Nasdaq. Heures de New York pour les
   niveaux (séance 9 h 30 → 16 h, la nuit commence à 18 h). */
const COTES={NQ:'NQ=F',ES:'ES=F',YM:'YM=F',RTY:'RTY=F',VIX:'^VIX',VXN:'^VXN',DXY:'DX-Y.NYB',US10Y:'^TNX',GC:'GC=F',CL:'CL=F',BTC:'BTC-USD',
  NVDA:'NVDA',AAPL:'AAPL',MSFT:'MSFT',AMZN:'AMZN',META:'META',GOOGL:'GOOGL',AVGO:'AVGO',TSLA:'TSLA'};
const LOURDS=['NVDA','AAPL','MSFT','AMZN','META','GOOGL','AVGO','TSLA'];
const UA={'User-Agent':'Mozilla/5.0 (compatible; MinotorTrading/1.0)'};
async function graphe(y,qs){
  const r=await fetch('https://query1.finance.yahoo.com/v8/finance/chart/'+encodeURIComponent(y)+'?'+qs,{headers:UA,signal:AbortSignal.timeout(7000)});
  const j=await r.json().catch(function(){return null});
  return j&&j.chart&&j.chart.result&&j.chart.result[0]||null;
}
function num(v){return typeof v==='number'&&isFinite(v)?v:null}

async function cotes(){
  const out={};
  await Promise.all(Object.keys(COTES).map(async function(k){
    try{
      const res=await graphe(COTES[k],'range=1d&interval=15m');
      if(!res)return;
      const m=res.meta||{}, q=(res.indicators&&res.indicators.quote&&res.indicators.quote[0])||{};
      const s=(q.close||[]).filter(function(v){return num(v)!=null});
      const p=num(m.regularMarketPrice)!=null?m.regularMarketPrice:(s.length?s[s.length-1]:null);
      const pc=num(m.chartPreviousClose)!=null?m.chartPreviousClose:num(m.previousClose);
      if(p==null)return;
      out[k]={p:p,pc:pc,pct:pc?(p-pc)/pc*100:null,s:s.slice(-40),h:num(m.regularMarketTime)};
    }catch(_){}
  }));
  return out;
}

/* L'heure de New York d'un instant (secondes) : date et minutes depuis minuit. */
const FMT=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
function ny(ts){
  const p={}; FMT.formatToParts(new Date(ts*1000)).forEach(function(x){p[x.type]=x.value});
  return {d:p.year+'-'+p.month+'-'+p.day,m:(+p.hour%24)*60+(+p.minute)};
}
// La journée de marché d'un instant : la nuit qui commence à 18 h appartient au lendemain.
function jourMarche(ts){return ny(ts+6*3600).d}
function hb(L){
  if(!L.length)return null;
  return {h:Math.max.apply(null,L.map(function(b){return b[2]})),b:Math.min.apply(null,L.map(function(b){return b[3]}))};
}
async function niveaux(racine){
  const res=await graphe(COTES[racine],'range=5d&interval=5m&includePrePost=true');
  if(!res||!Array.isArray(res.timestamp))return null;
  const q=(res.indicators&&res.indicators.quote&&res.indicators.quote[0])||{};
  const B=[];
  res.timestamp.forEach(function(t,i){
    const o=num(q.open&&q.open[i]),h=num(q.high&&q.high[i]),l=num(q.low&&q.low[i]),c=num(q.close&&q.close[i]);
    if(o!=null&&h!=null&&l!=null&&c!=null){const e=ny(t);B.push([t,o,h,l,c,e.d,e.m,jourMarche(t)])}
  });
  if(!B.length)return null;
  const D=jourMarche(Date.now()/1000);
  const rth=function(b){return b[6]>=570&&b[6]<960};
  const dates=[];B.forEach(function(b){if(rth(b)&&b[5]<D&&dates.indexOf(b[5])<0)dates.push(b[5])});
  dates.sort();
  const dv=dates[dates.length-1];
  const V=dv?B.filter(function(b){return b[5]===dv&&rth(b)}):[];
  const N=B.filter(function(b){return b[7]===D&&(b[5]<D||b[6]<570)});
  const J=B.filter(function(b){return b[5]===D&&rth(b)});
  const I=J.filter(function(b){return b[6]<600});
  const der=B[B.length-1];
  const v=hb(V);
  return {
    jour:D,prix:der[4],maj:der[0],
    veille:v?{date:dv,h:v.h,b:v.b,o:V[0][1],c:V[V.length-1][4]}:null,
    nuit:hb(N),
    ouverture:J.length?J[0][1]:null,
    seance:hb(J),
    ib:I.length?Object.assign(hb(I),{complet:I[I.length-1][6]>=595}):null
  };
}

/* Le direct estimé (NQ, ES, YM). Les futures du CME n'arrivent ici qu'avec 10 minutes de retard ; leur indice, lui, est en
   direct pendant la séance de Wall Street. Le future suit son indice à un écart presque fixe (les taux jusqu'à l'échéance,
   moins les dividendes) : écart = médiane de « future − indice » sur les cinq dernières minutes communes (donc il y a
   ~10 min), prix estimé = indice maintenant + écart, arrondi au tick. Relevé sur cinq séances (13 octobre 2026) : 1,75 pt
   d'écart habituel avec le vrai NQ (9 fois sur 10 sous 5 pts), 0,3 pt sur l'ES — contre 16 pts et 2,25 pts pour le cours
   différé. Hors séance (l'indice ne bouge plus), ou indice en retard (le Russell, 15 min chez Yahoo : pas de RTY), le
   cours différé reste, est:false. Dans les dix premières minutes, l'écart vient de la séance d'avant. */
const DIRECT={NQ:['NQ=F','^NDX',.25],ES:['ES=F','^GSPC',.25],YM:['YM=F','^DJI',1]};
async function spark(syms,range){
  const r=await fetch('https://query1.finance.yahoo.com/v7/finance/spark?symbols='+syms.map(encodeURIComponent).join(',')+'&range='+range+'&interval=1m',{headers:UA,signal:AbortSignal.timeout(7000)});
  const j=await r.json().catch(function(){return null});
  const out={};
  ((j&&j.spark&&j.spark.result)||[]).forEach(function(x){
    const v=x&&x.response&&x.response[0];if(!v)return;
    const c=(v.indicators&&v.indicators.quote&&v.indicators.quote[0]&&v.indicators.quote[0].close)||[],S={};
    (v.timestamp||[]).forEach(function(t,i){if(num(c[i])!=null)S[t]=c[i]});
    out[x.symbol]={m:v.meta||{},S:S};
  });
  return out;
}
function mediane(L){const s=L.slice().sort(function(a,b){return a-b}),n=s.length;return n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2}
// L'écart future − indice sur les cinq dernières minutes où les deux ont une clôture (null s'il n'y en a pas).
function directBase(F,I){
  if(!F||!I)return null;
  const T=Object.keys(I.S).filter(function(t){return F.S[t]!=null}).map(Number).sort(function(a,b){return a-b}).slice(-5);
  return T.length?{b:mediane(T.map(function(t){return F.S[t]-I.S[t]})),h:T[T.length-1]}:null;
}
// A = séries du jour par symbole (spark), A5 = les mêmes sur cinq jours (seulement si l'écart du jour manque), now en secondes.
function directCalc(A,A5,now){
  const out={};
  Object.keys(DIRECT).forEach(function(k){
    const d=DIRECT[k],F=A[d[0]],I=A[d[1]];if(!F)return;
    const fm=F.m,fp=num(fm.regularMarketPrice);if(fp==null)return;
    const o={p:fp,est:false,fut:fp,futH:num(fm.regularMarketTime),pc:num(fm.chartPreviousClose)!=null?fm.chartPreviousClose:num(fm.previousClose)};
    if(I){
      const im=I.m,ip=num(im.regularMarketPrice),ih=num(im.regularMarketTime),reg=im.currentTradingPeriod&&im.currentTradingPeriod.regular;
      const B=directBase(F,I)||(A5&&directBase(A5[d[0]],A5[d[1]]));
      o.idx=ip;o.idxH=ih;
      if(B){o.base=Math.round(B.b*100)/100;o.baseH=B.h}
      const seance=!!(reg&&now>=reg.start&&now<reg.end);
      if(seance&&ip!=null&&ih!=null&&now-ih<=120&&B&&now-B.h<=4*86400){o.p=Math.round((ip+B.b)/d[2])*d[2];o.est=true}
    }
    out[k]=o;
  });
  return out;
}
var DIR=null;
async function direct(){
  if(DIR&&Date.now()-DIR.lu<4000)return DIR.v;
  const syms=[];Object.keys(DIRECT).forEach(function(k){syms.push(DIRECT[k][0],DIRECT[k][1])});
  const A=await spark(syms,'1d'),now=Date.now()/1000;
  // Les dix premières minutes de la séance : pas encore de minute commune aujourd'hui, l'écart de la veille sert.
  let A5=null;
  const manque=Object.keys(DIRECT).some(function(k){const I=A[DIRECT[k][1]],reg=I&&I.m.currentTradingPeriod&&I.m.currentTradingPeriod.regular;
    return reg&&now>=reg.start&&now<reg.end&&!directBase(A[DIRECT[k][0]],I)});
  if(manque)A5=await spark(syms,'5d').catch(function(){return null});
  const v=directCalc(A,A5,now);
  if(!Object.keys(v).length)throw new Error('vide');
  DIR={lu:Date.now(),v:v};
  return v;
}

async function resultats(){
  const out=[], d0=new Date(ny(Date.now()/1000).d+'T12:00:00Z');
  const jours=[];for(let i=0;i<15;i++){const d=new Date(d0.getTime()+i*864e5);if(d.getUTCDay()%6)jours.push(d.toISOString().slice(0,10))}
  await Promise.all(jours.map(async function(iso){
    try{
      const r=await fetch('https://api.nasdaq.com/api/calendar/earnings?date='+iso,{signal:AbortSignal.timeout(7000),headers:{
        'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36','Accept':'application/json'}});
      const j=await r.json().catch(function(){return null});
      const rows=(j&&j.data&&j.data.rows)||[];
      rows.forEach(function(x){
        const s=String(x.symbol||'').toUpperCase();
        if(LOURDS.indexOf(s)<0)return;
        const t=String(x.time||'');
        out.push({sym:s,date:iso,quand:/pre-market/.test(t)?'avant':/after-hours/.test(t)?'apres':''});
      });
    }catch(_){}
  }));
  out.sort(function(a,b){return a.date<b.date?-1:a.date>b.date?1:0});
  return out;
}

/* Le Nasdaq 100 entier (l'API publique de Nasdaq, non documentée) : chaque valeur, sa capitalisation et sa variation du
   jour. De là : les plus fortes hausses et baisses, la largeur (combien montent), les résultats à venir des 100. */
const NAV={'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36','Accept':'application/json'};
function nb(v){const n=parseFloat(String(v==null?'':v).replace(/[$,%+\s]/g,''));return isFinite(n)?n:null}
// « Apple Inc. Common Stock » → « Apple », « ASML Holding N.V. New York Registry Shares » → « ASML ».
function nomCourt(s){
  let n=String(s||'').replace(/\s+/g,' ').trim(),av;
  do{av=n;n=n.replace(/,?\s+(Common Stock|Common Shares|Class [A-C]\b.*|Ordinary Shares.*|American Depositary Shares.*|New York Registry Shares|Depositary Shares.*|Inc\.?|Incorporated|Corporation|Company|Corp\.?|Co\.?|N\.?V\.?|plc|Ltd\.?|Limited|S\.A\.|Holdings?|Group|\(The\)|\(DE\))$/i,'').replace(/[,.\s]+$/,'').trim()}while(n!==av&&n.length>2);
  return n||String(s||'').trim();
}
function ndxLire(j){
  const d=j&&j.data,R=(d&&d.data&&d.data.rows)||(d&&d.rows)||[];
  const rows=R.map(function(x){const pct=nb(x.percentageChange);return {s:String(x.symbol||'').toUpperCase(),n:nomCourt(x.companyName),
    cap:nb(x.marketCap),p:nb(x.lastSalePrice),pct:pct==null?null:/^-/.test(String(x.percentageChange).trim())||x.deltaIndicator==='down'?-Math.abs(pct):pct}}).filter(function(x){return x.s&&x.pct!=null});
  if(!rows.length)return null;
  return {date:d&&d.date||null,n:rows.length,hausse:rows.filter(function(x){return x.pct>0}).length,baisse:rows.filter(function(x){return x.pct<0}).length,
    inch:rows.filter(function(x){return x.pct===0}).length,rows:rows};
}
var NDX=null;
async function ndx(){
  if(NDX&&Date.now()-NDX.lu<50e3)return NDX.v;
  const r=await fetch('https://api.nasdaq.com/api/quote/list-type/nasdaq100',{headers:NAV,signal:AbortSignal.timeout(8000)});
  const v=ndxLire(await r.json().catch(function(){return null}));
  if(!v)throw new Error('vide');
  NDX={lu:Date.now(),v:v};return v;
}
async function resultats100(){
  const L=await ndx(),M={};L.rows.forEach(function(x){M[x.s]=x});
  const out=[],d0=new Date(ny(Date.now()/1000).d+'T12:00:00Z');
  const jours=[];for(let i=0;i<16&&jours.length<10;i++){const d=new Date(d0.getTime()+i*864e5);if(d.getUTCDay()%6)jours.push(d.toISOString().slice(0,10))}
  await Promise.all(jours.map(async function(iso){
    try{
      const r=await fetch('https://api.nasdaq.com/api/calendar/earnings?date='+iso,{signal:AbortSignal.timeout(7000),headers:NAV});
      const j=await r.json().catch(function(){return null});
      ((j&&j.data&&j.data.rows)||[]).forEach(function(x){
        const s=String(x.symbol||'').toUpperCase();if(!M[s])return;
        const t=String(x.time||'');
        out.push({sym:s,nom:M[s].n,cap:M[s].cap,date:iso,quand:/pre-market/.test(t)?'avant':/after-hours/.test(t)?'apres':'',bpa:nb(x.epsForecast),bpaAv:nb(x.lastYearEPS)});
      });
    }catch(_){}
  }));
  out.sort(function(a,b){return a.date<b.date?-1:a.date>b.date?1:(b.cap||0)-(a.cap||0)});
  return out;
}

module.exports=async function(req,res){
  res.setHeader('Access-Control-Allow-Origin','*');
  const q=String((req.query||{}).q||'cotes');
  try{
    if(q==='cotes'){
      const c=await cotes();
      if(!Object.keys(c).length)throw new Error('vide');
      res.setHeader('Cache-Control','public, s-maxage=30, stale-while-revalidate=90');
      res.status(200).json({t:Date.now(),cotes:c});
      return;
    }
    if(q==='niveaux'){
      const n={};
      await Promise.all(['NQ','ES'].map(async function(r){try{const v=await niveaux(r);if(v)n[r]=v}catch(_){}}));
      if(!Object.keys(n).length)throw new Error('vide');
      res.setHeader('Cache-Control','public, s-maxage=120, stale-while-revalidate=300');
      res.status(200).json({t:Date.now(),niveaux:n});
      return;
    }
    if(q==='resultats'){
      const r=await resultats();
      res.setHeader('Cache-Control','public, s-maxage=21600, stale-while-revalidate=86400');
      res.status(200).json({t:Date.now(),resultats:r});
      return;
    }
    if(q==='ndx'){
      const v=await ndx();
      res.setHeader('Cache-Control','public, s-maxage=60, stale-while-revalidate=180');
      res.status(200).json(Object.assign({t:Date.now()},v));
      return;
    }
    if(q==='resultats100'){
      const r=await resultats100();
      res.setHeader('Cache-Control','public, s-maxage=21600, stale-while-revalidate=86400');
      res.status(200).json({t:Date.now(),resultats:r});
      return;
    }
    if(q==='direct'){
      const v=await direct();
      res.setHeader('Cache-Control','public, s-maxage=5, stale-while-revalidate=10');
      res.status(200).json({t:Date.now(),direct:v});
      return;
    }
    res.status(400).json({erreur:'q = cotes, niveaux, resultats, ndx, resultats100 ou direct'});
  }catch(e){
    res.setHeader('Cache-Control','public, s-maxage=15');
    res.status(502).json({erreur:'Source indisponible'});
  }
};
// Pour les tests (outils/tests/mtbiblio.mjs) : la lecture du Nasdaq 100, sans réseau.
module.exports.ndxLire=ndxLire;
// Pour les tests (outils/tests/mtrade.mjs) : le calcul du direct estimé, sans réseau.
module.exports.directCalc=directCalc;
