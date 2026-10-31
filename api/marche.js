/* Les marchés du Mode Trading.
   GET /api/marche?q=cotes     → {t, cotes:{NQ:{p, pc, pct, s:[…]}, …}}   (indices, VIX, dollar, taux, or, pétrole, BTC, poids lourds)
   GET /api/marche?q=niveaux   → {t, niveaux:{NQ:{…}, ES:{…}}}            (veille, nuit, ouverture, première demi-heure)
   GET /api/marche?q=resultats → {t, resultats:[{sym, date, quand}]}       (publications des poids lourds sur 15 jours)
   GET /api/marche?q=ndx       → {t, date, n, hausse, baisse, inch, rows:[{s, n, cap, p, pct}]}   (le Nasdaq 100 du jour)
   GET /api/marche?q=resultats100 → {t, resultats:[{sym, nom, cap, date, quand, bpa, bpaAv}]}   (les 100, dix séances)
   GET /api/marche?q=direct    → {t, direct:{NQ:{p, est, fut, futH, pc, idx, idxH, base, baseH}, ES, YM}}  (le direct estimé)
   GET /api/marche?q=carte&m=sp500|dow|kospi|nikkei|dax|cac
                               → {t, m, dev, date, h, reg, n, hausse, baisse, inch, rows:[{s, a, n, sec, cap, p, pct}]}
                                 (la carte thermique d'un autre marché que le Nasdaq 100 : la même forme que q=ndx)
   GET /api/marche?q=logo&s=SYMBOLE[&v=1] → l'image du logo d'une entreprise (PNG, JPEG ou WebP), ou 404 / 502 / 400
   Cours : la même source que les bougies d'une séance (api/bougies.js), qui
   refuse les appels d'un navigateur ; quelques minutes de retard possibles.
   Résultats : le calendrier public de Nasdaq. Heures de New York pour les
   niveaux (séance 9 h 30 → 16 h, la nuit commence à 18 h).
   Pas de nouvelle fonction Vercel pour les cartes et les logos (le plan Hobby en permet 12, le projet en a 11) : ils
   vivent ici. */
const COTES={NQ:'NQ=F',ES:'ES=F',YM:'YM=F',RTY:'RTY=F',VIX:'^VIX',VXN:'^VXN',DXY:'DX-Y.NYB',US10Y:'^TNX',GC:'GC=F',CL:'CL=F',BTC:'BTC-USD',
  NVDA:'NVDA',AAPL:'AAPL',MSFT:'MSFT',AMZN:'AMZN',META:'META',GOOGL:'GOOGL',AVGO:'AVGO',TSLA:'TSLA'};
const LOURDS=['NVDA','AAPL','MSFT','AMZN','META','GOOGL','AVGO','TSLA'];
const UA={'User-Agent':'Mozilla/5.0 (compatible; MinotorTrading/1.0)'};
async function graphe(y,qs,ms){
  const r=await fetch('https://query1.finance.yahoo.com/v8/finance/chart/'+encodeURIComponent(y)+'?'+qs,{headers:UA,signal:AbortSignal.timeout(ms||7000)});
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

/* ══════════ Les cartes thermiques des autres marchés (q=carte) ══════════
   Demande de l'utilisateur (31 octobre 2026) : « ajouter les logos sur les cartes thermiques, que ce soit le Nasdaq, le Kospi et
   autre ». La carte du Nasdaq 100 (q=ndx) garde sa source et son dessin ; les autres marchés sont des tables écrites ici :
   le symbole de la source des cours, l'étiquette de la case (le symbole sans sa place, ou un nom court quand le symbole n'est
   qu'un numéro, à Séoul et à Tokyo), le nom court, le secteur (les clés des secteurs de la carte du Nasdaq), le nombre
   d'actions approché (en millions) et le site de l'entreprise (le logo de secours). Les cours : le « spark » de Yahoo par lots
   de 20 symboles (comme api/serie.js), puis le graphe v8 par symbole pour ceux qui manquent (comme q=cotes), dix à la fois,
   le tout en moins de 8 s. Capitalisation = cours × actions, dans la monnaie du marché : seules les proportions comptent (une
   division d'actions demande de remettre la table à jour). Une valeur sans cours est retirée ; trop peu de valeurs : 502.
   Mémoire de 60 s par marché, CDN 60 s. Tables relevées fin octobre 2026 : à revoir à chaque changement d'un indice. */
// Les valeurs américaines (S&P 500 et Dow Jones) : nom, secteur, actions (millions), site. Celles du Nasdaq 100 reprennent les
// actions du relevé du 12 octobre 2026 (capitalisation ÷ cours), les autres celles de 2025.
const US={
  NVDA:['NVIDIA','et',24100,'nvidia.com'],AAPL:['Apple','et',14594,'apple.com'],GOOGL:['Alphabet','ts',12230,'google.com'],
  MSFT:['Microsoft','ts',7426,'microsoft.com'],AMZN:['Amazon','rt',10786,'amazon.com'],META:['Meta Platforms','ts',2548,'meta.com'],
  AVGO:['Broadcom','et',4774,'broadcom.com'],TSLA:['Tesla','cd',3950,'tesla.com'],'BRK-B':['Berkshire Hathaway','fi',2157,'berkshirehathaway.com'],
  MU:['Micron Technology','et',1129,'micron.com'],LLY:['Eli Lilly','ht',947,'lilly.com'],JPM:['JPMorgan Chase','fi',2720,'jpmorganchase.com'],
  AMD:['AMD','et',1632,'amd.com'],WMT:['Walmart','rt',7934,'walmart.com'],ORCL:['Oracle','ts',2850,'oracle.com'],V:['Visa','cm',1940,'visa.com'],
  XOM:['ExxonMobil','em',4300,'exxonmobil.com'],INTC:['Intel','et',5285,'intel.com'],MA:['Mastercard','cm',905,'mastercard.com'],
  PLTR:['Palantir','ts',2402,'palantir.com'],JNJ:['Johnson & Johnson','ht',2407,'jnj.com'],UNH:['UnitedHealth','hs',906,'unitedhealthgroup.com'],
  CSCO:['Cisco','et',3943,'cisco.com'],COST:['Costco','rt',443,'costco.com'],HD:['Home Depot','rt',995,'homedepot.com'],
  PG:['Procter & Gamble','cn',2340,'pg.com'],ABBV:['AbbVie','ht',1767,'abbvie.com'],BAC:['Bank of America','fi',7400,'bankofamerica.com'],
  AMAT:['Applied Materials','pm',794,'appliedmaterials.com'],LRCX:['Lam Research','pm',1251,'lamresearch.com'],KO:['Coca-Cola','cn',4300,'coca-colacompany.com'],
  CVX:['Chevron','em',2000,'chevron.com'],NFLX:['Netflix','ts',4164,'netflix.com'],PANW:['Palo Alto Networks','ts',818,'paloaltonetworks.com'],
  GE:['GE Aerospace','et',1060,'geaerospace.com'],CRWD:['CrowdStrike','ts',1024,'crowdstrike.com'],WFC:['Wells Fargo','fi',3200,'wellsfargo.com'],
  IBM:['IBM','ts',935,'ibm.com'],MS:['Morgan Stanley','fi',1600,'morganstanley.com'],GS:['Goldman Sachs','fi',305,'goldmansachs.com'],
  CRM:['Salesforce','ts',955,'salesforce.com'],TXN:['Texas Instruments','et',913,'ti.com'],KLAC:['KLA','et',1305,'kla.com'],
  PM:['Philip Morris','cn',1557,'pmi.com'],MCD:["McDonald's",'cs',714,'mcdonalds.com'],ABT:['Abbott','ht',1740,'abbott.com'],
  AMGN:['Amgen','ht',541,'amgen.com'],MRK:['Merck & Co.','ht',2500,'merck.com'],LIN:['Linde','pi',461,'linde.com'],
  CAT:['Caterpillar','pm',470,'caterpillar.com'],AXP:['American Express','fi',695,'americanexpress.com'],SNDK:['Sandisk','et',145,'sandisk.com'],
  RTX:['RTX','et',1340,'rtx.com'],DIS:['Disney','cs',1800,'thewaltdisneycompany.com'],ADI:['Analog Devices','et',485,'analog.com'],
  GILD:['Gilead Sciences','ht',1240,'gilead.com'],T:['AT&T','co',7150,'att.com'],NOW:['ServiceNow','ts',1040,'servicenow.com'],
  UBER:['Uber','ts',2090,'uber.com'],QCOM:['Qualcomm','et',1050,'qualcomm.com'],VZ:['Verizon','co',4215,'verizon.com'],
  PEP:['PepsiCo','cn',1363,'pepsico.com'],STX:['Seagate','et',229,'seagate.com'],SCHW:['Charles Schwab','fi',1810,'schwab.com'],
  BLK:['BlackRock','fi',155,'blackrock.com'],C:['Citigroup','fi',1840,'citigroup.com'],ANET:['Arista Networks','et',1260,'arista.com'],
  TMUS:['T-Mobile US','co',1073,'t-mobile.com'],SPGI:['S&P Global','cm',305,'spglobal.com'],ISRG:['Intuitive Surgical','ht',353,'intuitive.com'],
  PGR:['Progressive','fi',586,'progressive.com'],DHR:['Danaher','ht',715,'danaher.com'],TMO:['Thermo Fisher','ht',377,'thermofisher.com'],
  BSX:['Boston Scientific','ht',1480,'bostonscientific.com'],WDC:['Western Digital','et',374,'westerndigital.com'],NEE:['NextEra Energy','ut',2060,'nexteraenergy.com'],
  SYK:['Stryker','ht',382,'stryker.com'],UNP:['Union Pacific','tr',595,'up.com'],ETN:['Eaton','pm',390,'eaton.com'],
  PFE:['Pfizer','ht',5690,'pfizer.com'],FTNT:['Fortinet','ts',734,'fortinet.com'],LOW:["Lowe's",'rt',560,'lowes.com'],
  DE:['Deere','pm',270,'deere.com'],COP:['ConocoPhillips','em',1250,'conocophillips.com'],KKR:['KKR','fi',890,'kkr.com'],
  BA:['Boeing','et',760,'boeing.com'],LMT:['Lockheed Martin','et',234,'lockheedmartin.com'],ACN:['Accenture','ts',625,'accenture.com'],
  APH:['Amphenol','et',1220,'amphenol.com'],GEV:['GE Vernova','pm',272,'gevernova.com'],TJX:['TJX','rt',1115,'tjx.com'],
  COF:['Capital One','fi',640,'capitalone.com'],MNST:['Monster Beverage','cn',2939,'monsterbevcorp.com'],VRTX:['Vertex Pharmaceuticals','ht',253,'vrtx.com'],
  BKNG:['Booking Holdings','cs',751,'bookingholdings.com'],CB:['Chubb','fi',400,'chubb.com'],ADP:['ADP','ts',396,'adp.com'],
  SBUX:['Starbucks','cs',1140,'starbucks.com'],CEG:['Constellation Energy','ut',354,'constellationenergy.com'],
  HON:['Honeywell','pm',317,'honeywell.com'],NKE:['Nike','cn',1480,'nike.com'],MMM:['3M','pm',535,'3m.com'],
  SHW:['Sherwin-Williams','pi',250,'sherwin-williams.com'],TRV:['Travelers','fi',225,'travelers.com'],
  // Les autres grandes valeurs du S&P 500 qui peuvent entrer dans les 80 (seules les 80 plus grosses du jour sont gardées : un
  // candidat de plus ne coûte presque rien, ses cours viennent dans les mêmes lots). Celles du Nasdaq 100 aux actions du même relevé.
  INTU:['Intuit','ts',267,'intuit.com'],ADBE:['Adobe','ts',389,'adobe.com'],APP:['AppLovin','ts',335,'applovin.com'],
  DDOG:['Datadog','ts',359,'datadoghq.com'],SNPS:['Synopsys','ts',192,'synopsys.com'],CDNS:['Cadence Design','ts',275,'cadence.com'],
  ABNB:['Airbnb','cs',599,'airbnb.com'],MAR:['Marriott','cs',261,'marriott.com'],DASH:['DoorDash','tr',433,'doordash.com'],
  BX:['Blackstone','fi',1225,'blackstone.com'],MDT:['Medtronic','ht',1283,'medtronic.com'],HOOD:['Robinhood','fi',889,'robinhood.com'],
  CME:['CME Group','fi',360,'cmegroup.com'],ICE:['Intercontinental Exchange','fi',573,'ice.com'],MMC:['Marsh McLennan','fi',492,'marshmclennan.com'],
  IBKR:['Interactive Brokers','fi',1690,'interactivebrokers.com'],WELL:['Welltower','fi',690,'welltower.com'],PLD:['Prologis','fi',928,'prologis.com'],
  HCA:['HCA Healthcare','hs',230,'hcahealthcare.com'],MCK:['McKesson','ds',124,'mckesson.com'],BMY:['Bristol-Myers Squibb','ht',2035,'bms.com'],
  CVS:['CVS Health','rt',1268,'cvshealth.com'],MO:['Altria','cn',1680,'altria.com'],NEM:['Newmont','nm',1100,'newmont.com'],
  SO:['Southern Company','ut',1100,'southerncompany.com'],DUK:['Duke Energy','ut',778,'duke-energy.com'],PH:['Parker-Hannifin','pm',127,'parker.com'],
  TT:['Trane Technologies','pm',222,'tranetechnologies.com'],GD:['General Dynamics','et',270,'gd.com'],NOC:['Northrop Grumman','et',143,'northropgrumman.com'],
  HWM:['Howmet Aerospace','et',403,'howmet.com'],DELL:['Dell Technologies','et',680,'dell.com'],WM:['Waste Management','is',402,'wm.com'],
  MCO:["Moody's",'cm',179,'moodys.com']
};
// Les marchés : fuseau (l'heure de la place), monnaie, nombre de valeurs gardées (les plus grosses), et la liste des valeurs
// [symbole, étiquette, nom, secteur, actions (millions), site] ; pour les marchés américains, les symboles du catalogue US.
const US_ST=function(s){const u=US[s];return [s,s==='BRK-B'?'BRK.B':s,u[0],u[1],u[2],u[3]]};
const MARCHES={
  sp500:{tz:'America/New_York',dev:'USD',max:80,L:('NVDA AAPL GOOGL MSFT AMZN META AVGO TSLA BRK-B MU LLY JPM AMD WMT ORCL V XOM INTC MA PLTR JNJ UNH CSCO '
    +'COST HD PG ABBV BAC AMAT LRCX KO CVX NFLX PANW GE CRWD WFC IBM MS GS CRM TXN KLAC PM MCD ABT AMGN MRK LIN CAT AXP SNDK RTX DIS ADI GILD '
    +'T NOW UBER QCOM VZ PEP STX SCHW BLK C ANET TMUS SPGI ISRG PGR DHR TMO BSX WDC NEE SYK UNP ETN PFE FTNT LOW DE COP KKR BA LMT ACN APH '
    +'GEV TJX COF MNST VRTX BKNG CB ADP SBUX CEG HON SHW NKE MMM INTU ADBE APP DDOG SNPS CDNS ABNB MAR DASH BX MDT HOOD CME ICE MMC '
    +'IBKR WELL PLD HCA MCK BMY CVS MO NEM SO DUK PH TT GD NOC HWM DELL WM MCO').split(' ').map(US_ST)},
  dow:{tz:'America/New_York',dev:'USD',max:30,L:('AAPL AMGN AMZN AXP BA CAT CRM CSCO CVX DIS GS HD HON IBM JNJ JPM KO MCD MMM MRK MSFT NKE NVDA '
    +'PG SHW TRV UNH V VZ WMT').split(' ').map(US_ST)},
  kospi:{tz:'Asia/Seoul',dev:'KRW',max:40,L:[
    ['005930.KS','Samsung','Samsung Electronics','et',5920,'samsung.com'],['000660.KS','SK Hynix','SK Hynix','et',728,'skhynix.com'],
    ['373220.KS','LG Energy','LG Energy Solution','pm',234,'lgensol.com'],['207940.KS','Samsung Bio','Samsung Biologics','ht',71.2,'samsungbiologics.com'],
    ['005380.KS','Hyundai','Hyundai Motor','cd',205,'hyundai.com'],['012450.KS','Hanwha Aero','Hanwha Aerospace','et',51,'hanwhaaerospace.com'],
    ['034020.KS','Doosan','Doosan Enerbility','pm',641,'doosanenerbility.com'],['105560.KS','KB','KB Financial','fi',374,'kbfg.com'],
    ['329180.KS','HD HHI','HD Hyundai Heavy Industries','pm',89,'hd-hhi.com'],['000270.KS','Kia','Kia','cd',390,'kia.com'],
    ['068270.KS','Celltrion','Celltrion','ht',217,'celltrion.com'],['035420.KS','Naver','NAVER','ts',157,'navercorp.com'],
    ['055550.KS','Shinhan','Shinhan Financial','fi',490,'shinhangroup.com'],['028260.KS','Samsung C&T','Samsung C&T','is',168,'samsungcnt.com'],
    ['042660.KS','Hanwha Ocean','Hanwha Ocean','pm',306,'hanwhaocean.com'],['032830.KS','Samsung Life','Samsung Life Insurance','fi',200,'samsunglife.com'],
    ['012330.KS','Mobis','Hyundai Mobis','cd',91,'mobis.com'],['015760.KS','KEPCO','Korea Electric Power','ut',642,'kepco.co.kr'],
    ['402340.KS','SK Square','SK Square','fi',133,'sksquare.com'],['267260.KS','HD Electric','HD Hyundai Electric','pm',36,'hd-hyundaielectric.com'],
    ['006400.KS','Samsung SDI','Samsung SDI','pm',80,'samsungsdi.com'],['005490.KS','POSCO','POSCO Holdings','nm',84.6,'posco-inc.com'],
    ['086790.KS','Hana','Hana Financial','fi',285,'hanafn.com'],['035720.KS','Kakao','Kakao','ts',442,'kakaocorp.com'],
    ['009540.KS','HD KSOE','HD Korea Shipbuilding','pm',71,'hd.com'],['051910.KS','LG Chem','LG Chem','pi',71,'lgchem.com'],
    ['010140.KS','Samsung HI','Samsung Heavy Industries','pm',880,'samsungshi.com'],['010130.KS','Korea Zinc','Korea Zinc','nm',20.7,'koreazinc.co.kr'],
    ['138040.KS','Meritz','Meritz Financial','fi',182,'meritzgroup.com'],['316140.KS','Woori','Woori Financial','fi',742,'woorifg.com'],
    ['011200.KS','HMM','HMM','tr',931,'hmm21.com'],['064350.KS','Rotem','Hyundai Rotem','et',109,'hyundai-rotem.co.kr'],
    ['000810.KS','Samsung Fire','Samsung Fire & Marine','fi',42,'samsungfire.com'],['033780.KS','KT&G','KT&G','cn',120,'ktng.com'],
    ['009150.KS','SEMCO','Samsung Electro-Mechanics','et',75,'samsungsem.com'],['096770.KS','SK Innov.','SK Innovation','em',151,'skinnovation.com'],
    ['066570.KS','LG Elec.','LG Electronics','cd',164,'lge.com'],['034730.KS','SK','SK Inc.','fi',73,'sk-inc.com'],
    ['259960.KS','Krafton','Krafton','ts',47,'krafton.com'],['017670.KS','SK Telecom','SK Telecom','co',215,'sktelecom.com'],
    ['018260.KS','Samsung SDS','Samsung SDS','ts',77,'samsungsds.com'],['047810.KS','KAI','Korea Aerospace Industries','et',97,'koreaaero.com'],
    ['003550.KS','LG','LG Corp.','fi',155,'lgcorp.com'],['352820.KS','HYBE','HYBE','cs',42,'hybecorp.com'],
    ['323410.KS','KakaoBank','KakaoBank','fi',477,'kakaobank.com'],['030200.KS','KT','KT','co',250,'kt.com'],
    ['003670.KS','POSCO FM','POSCO Future M','pi',77,'poscofuturem.com']]},
  nikkei:{tz:'Asia/Tokyo',dev:'JPY',max:40,L:[
    ['7203.T','Toyota','Toyota Motor','cd',15794,'toyota.com'],['8306.T','MUFG','Mitsubishi UFJ','fi',12000,'mufg.jp'],
    ['9984.T','SoftBank G','SoftBank Group','co',5880,'group.softbank'],['6758.T','Sony','Sony Group','cd',6150,'sony.com'],
    ['6501.T','Hitachi','Hitachi','pm',4580,'hitachi.com'],['8316.T','SMFG','Sumitomo Mitsui Financial','fi',3900,'smfg.co.jp'],
    ['9983.T','Fast Retailing','Fast Retailing (Uniqlo)','rt',318,'fastretailing.com'],['8035.T','Tokyo Electron','Tokyo Electron','et',471,'tel.com'],
    ['6857.T','Advantest','Advantest','et',735,'advantest.com'],['7974.T','Nintendo','Nintendo','cd',1299,'nintendo.com'],
    ['7011.T','MHI','Mitsubishi Heavy Industries','pm',3370,'mhi.com'],['6861.T','Keyence','Keyence','et',243,'keyence.com'],
    ['6098.T','Recruit','Recruit Holdings','cm',1560,'recruit-holdings.com'],['8058.T','Mitsubishi','Mitsubishi Corp.','ds',4000,'mitsubishicorp.com'],
    ['9432.T','NTT','NTT','co',90550,'group.ntt'],['8411.T','Mizuho','Mizuho Financial','fi',2520,'mizuho-fg.com'],
    ['8001.T','Itochu','Itochu','ds',1585,'itochu.co.jp'],['8766.T','Tokio Marine','Tokio Marine','fi',1950,'tokiomarinehd.com'],
    ['8031.T','Mitsui','Mitsui & Co.','ds',2900,'mitsui.com'],['4519.T','Chugai','Chugai Pharmaceutical','ht',1680,'chugai-pharm.co.jp'],
    ['9433.T','KDDI','KDDI','co',4200,'kddi.com'],['9434.T','SoftBank','SoftBank Corp.','co',47800,'softbank.jp'],
    ['2914.T','JT','Japan Tobacco','cn',2000,'jt.com'],['4063.T','Shin-Etsu','Shin-Etsu Chemical','pi',1990,'shinetsu.co.jp'],
    ['6702.T','Fujitsu','Fujitsu','ts',1950,'fujitsu.com'],['7267.T','Honda','Honda Motor','cd',5000,'honda.com'],
    ['4502.T','Takeda','Takeda Pharmaceutical','ht',1590,'takeda.com'],['6503.T','Mitsubishi El.','Mitsubishi Electric','pm',2100,'mitsubishielectric.com'],
    ['7741.T','Hoya','Hoya','ht',345,'hoya.com'],['4568.T','Daiichi Sankyo','Daiichi Sankyo','ht',1900,'daiichisankyo.com'],
    ['6981.T','Murata','Murata Manufacturing','et',1950,'murata.com'],['8002.T','Marubeni','Marubeni','ds',1660,'marubeni.com'],
    ['6902.T','Denso','Denso','cd',2830,'denso.com'],['3382.T','Seven & i','Seven & i Holdings','rt',2600,'7andi.com'],
    ['4661.T','Oriental Land','Oriental Land','cs',1700,'olc.co.jp'],['8053.T','Sumitomo','Sumitomo Corp.','ds',1210,'sumitomocorp.com'],
    ['6146.T','Disco','Disco','et',108,'disco.co.jp'],['8725.T','MS&AD','MS&AD Insurance','fi',1560,'ms-ad-hd.com'],
    ['5803.T','Fujikura','Fujikura','pm',276,'fujikura.co.jp'],['6367.T','Daikin','Daikin Industries','pm',293,'daikin.com'],
    ['6954.T','Fanuc','Fanuc','pm',960,'fanuc.co.jp'],['6273.T','SMC','SMC','pm',64,'smcworld.com'],
    ['4543.T','Terumo','Terumo','ht',1480,'terumo.com'],['8591.T','ORIX','ORIX','fi',1140,'orix.co.jp'],
    ['6762.T','TDK','TDK','et',1940,'tdk.com'],['6723.T','Renesas','Renesas Electronics','et',1870,'renesas.com'],
    ['8801.T','Mitsui Fudosan','Mitsui Fudosan','fi',2780,'mitsuifudosan.co.jp']]},
  dax:{tz:'Europe/Berlin',dev:'EUR',max:40,L:[
    ['SAP.DE','SAP','SAP','ts',1170,'sap.com'],['SIE.DE','SIE','Siemens','pm',790,'siemens.com'],['ALV.DE','ALV','Allianz','fi',385,'allianz.com'],
    ['DTE.DE','DTE','Deutsche Telekom','co',4950,'telekom.com'],['AIR.DE','AIR','Airbus','et',792,'airbus.com'],['MUV2.DE','MUV2','Munich Re','fi',130,'munichre.com'],
    ['ENR.DE','ENR','Siemens Energy','pm',850,'siemens-energy.com'],['RHM.DE','RHM','Rheinmetall','et',46,'rheinmetall.com'],
    ['DBK.DE','DBK','Deutsche Bank','fi',1930,'db.com'],['IFX.DE','IFX','Infineon','et',1305,'infineon.com'],
    ['MBG.DE','MBG','Mercedes-Benz','cd',960,'mercedes-benz.com'],['BMW.DE','BMW','BMW','cd',620,'bmwgroup.com'],
    ['BAS.DE','BAS','BASF','pi',893,'basf.com'],['DB1.DE','DB1','Deutsche Börse','fi',184,'deutsche-boerse.com'],
    ['DHL.DE','DHL','DHL Group','tr',1160,'dhl.com'],['EOAN.DE','EOAN','E.ON','ut',2610,'eon.com'],
    ['VOW3.DE','VOW3','Volkswagen','cd',501,'volkswagen-group.com'],['ADS.DE','ADS','adidas','cn',178,'adidas.com'],
    ['SHL.DE','SHL','Siemens Healthineers','ht',1128,'siemens-healthineers.com'],['MRK.DE','MRK','Merck KGaA','ht',435,'merckgroup.com'],
    ['CBK.DE','CBK','Commerzbank','fi',1140,'commerzbank.com'],['HNR1.DE','HNR1','Hannover Rück','fi',121,'hannover-re.com'],
    ['RWE.DE','RWE','RWE','ut',740,'rwe.com'],['BAYN.DE','BAYN','Bayer','ht',982,'bayer.com'],
    ['HEI.DE','HEI','Heidelberg Materials','nm',179,'heidelbergmaterials.com'],['MTX.DE','MTX','MTU Aero Engines','et',54,'mtu.de'],
    ['DTG.DE','DTG','Daimler Truck','pm',785,'daimlertruck.com'],['HEN3.DE','HEN3','Henkel','cn',437,'henkel.com'],
    ['VNA.DE','VNA','Vonovia','fi',823,'vonovia.com'],['FRE.DE','FRE','Fresenius','hs',563,'fresenius.com'],
    ['BEI.DE','BEI','Beiersdorf','cn',227,'beiersdorf.com'],['QIA.DE','QIA','Qiagen','ht',220,'qiagen.com'],
    ['SY1.DE','SY1','Symrise','pi',140,'symrise.com'],['FME.DE','FME','Fresenius Medical Care','hs',293,'freseniusmedicalcare.com'],
    ['CON.DE','CON','Continental','cd',200,'continental.com'],['BNR.DE','BNR','Brenntag','ds',144,'brenntag.com'],
    ['SRT3.DE','SRT3','Sartorius','ht',68,'sartorius.com'],['ZAL.DE','ZAL','Zalando','rt',260,'zalando.com'],
    ['G1A.DE','G1A','GEA','pm',163,'gea.com'],['G24.DE','G24','Scout24','ts',72,'scout24.com']]},
  cac:{tz:'Europe/Paris',dev:'EUR',max:40,L:[
    ['MC.PA','MC','LVMH','cn',500,'lvmh.com'],['RMS.PA','RMS','Hermès','cn',105.6,'hermes.com'],['OR.PA','OR',"L'Oréal",'cn',534,'loreal.com'],
    ['TTE.PA','TTE','TotalEnergies','em',2230,'totalenergies.com'],['SU.PA','SU','Schneider Electric','pm',575,'se.com'],
    ['AIR.PA','AIR','Airbus','et',792,'airbus.com'],['SAN.PA','SAN','Sanofi','ht',1225,'sanofi.com'],['SAF.PA','SAF','Safran','et',418,'safran-group.com'],
    ['AI.PA','AI','Air Liquide','pi',578,'airliquide.com'],['CS.PA','CS','AXA','fi',2140,'axa.com'],['BNP.PA','BNP','BNP Paribas','fi',1130,'bnpparibas.com'],
    ['EL.PA','EL','EssilorLuxottica','ht',458,'essilorluxottica.com'],['DG.PA','DG','Vinci','is',575,'vinci.com'],
    ['ACA.PA','ACA','Crédit Agricole','fi',3030,'credit-agricole.com'],['HO.PA','HO','Thales','et',205,'thalesgroup.com'],
    ['ORA.PA','ORA','Orange','co',2660,'orange.com'],['DSY.PA','DSY','Dassault Systèmes','ts',1312,'3ds.com'],
    ['SGO.PA','SGO','Saint-Gobain','nm',498,'saint-gobain.com'],['BN.PA','BN','Danone','cn',641,'danone.com'],
    ['ENGI.PA','ENGI','Engie','ut',2435,'engie.com'],['GLE.PA','GLE','Société Générale','fi',785,'societegenerale.com'],
    ['LR.PA','LR','Legrand','pm',262,'legrand.com'],['RI.PA','RI','Pernod Ricard','cn',252,'pernod-ricard.com'],
    ['STLAP.PA','STLAP','Stellantis','cd',2890,'stellantis.com'],['KER.PA','KER','Kering','cn',123,'kering.com'],
    ['STMPA.PA','STMPA','STMicroelectronics','et',895,'st.com'],['PUB.PA','PUB','Publicis','cm',251,'publicisgroupe.com'],
    ['CAP.PA','CAP','Capgemini','ts',170,'capgemini.com'],['ML.PA','ML','Michelin','cd',705,'michelin.com'],
    ['VIE.PA','VIE','Veolia','ut',731,'veolia.com'],['BVI.PA','BVI','Bureau Veritas','cm',452,'bureauveritas.com'],
    ['MT.AS','MT','ArcelorMittal','nm',765,'arcelormittal.com'],['URW.PA','URW','Unibail-Rodamco-Westfield','fi',143,'urw.com'],
    ['AC.PA','AC','Accor','cs',240,'accor.com'],['EN.PA','EN','Bouygues','is',381,'bouygues.com'],['ENX.PA','ENX','Euronext','fi',101,'euronext.com'],
    ['RNO.PA','RNO','Renault','cd',290,'renaultgroup.com'],['CA.PA','CA','Carrefour','rt',680,'carrefour.com'],
    ['ERF.PA','ERF','Eurofins Scientific','hs',193,'eurofins.com'],['EDEN.PA','EDEN','Edenred','cm',236,'edenred.com']]}
};
// Les cours d'un lot de symboles par le « spark » (20 au plus, une requête) : {SYM : {p, pc, h, reg}}.
function sparkCours(j){
  const out={};
  ((j&&j.spark&&j.spark.result)||[]).forEach(function(x){
    const v=x&&x.response&&x.response[0];if(!v)return;
    const c=((v.indicators&&v.indicators.quote&&v.indicators.quote[0]&&v.indicators.quote[0].close)||[]).filter(function(y){return num(y)!=null});
    const o=coursMeta(v.meta||{},c);if(o)out[x.symbol]=o;
  });
  return out;
}
// Le cours, la clôture d'avant, l'heure du dernier cours et la séance régulière (Yahoo : currentTradingPeriod) d'une méta.
function coursMeta(m,c){
  const p=num(m.regularMarketPrice)!=null?m.regularMarketPrice:(c&&c.length?c[c.length-1]:null);
  const pc=num(m.chartPreviousClose)!=null?m.chartPreviousClose:num(m.previousClose);
  if(p==null||!(pc>0)||!(p>0))return null;
  const r=m.currentTradingPeriod&&m.currentTradingPeriod.regular;
  return {p:p,pc:pc,h:num(m.regularMarketTime)?m.regularMarketTime*1000:null,reg:r&&num(r.start)&&num(r.end)?{d:r.start*1000,f:r.end*1000}:null};
}
const FMT_J={};
function jourDe(ms,tz){
  const f=FMT_J[tz]||(FMT_J[tz]=new Intl.DateTimeFormat('en-CA',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit'}));
  return f.format(new Date(ms));
}
// La carte d'un marché : les cours de toutes ses valeurs (spark par lots, puis le graphe pour ce qui manque), en moins de 8 s.
async function carteLire(k){
  const M=MARCHES[k],fin=Date.now()+7500,C={},syms=M.L.map(function(x){return x[0]});
  const reste=function(){return fin-Date.now()};
  const lots=[];for(let i=0;i<syms.length;i+=20)lots.push(syms.slice(i,i+20));
  await Promise.all(lots.map(async function(L){
    try{
      const r=await fetch('https://query1.finance.yahoo.com/v7/finance/spark?symbols='+encodeURIComponent(L.join(','))+'&range=1d&interval=15m',
        {headers:UA,signal:AbortSignal.timeout(Math.max(500,Math.min(4500,reste())))});
      Object.assign(C,sparkCours(await r.json().catch(function(){return null})));
    }catch(_){}
  }));
  // Ceux que le spark n'a pas rendus : le graphe par symbole, dix à la fois, tant qu'il reste du temps.
  const manque=syms.filter(function(s){return !C[s]});let i=0;
  await Promise.all(Array.from({length:Math.min(10,manque.length)},async function(){
    while(i<manque.length&&reste()>600){
      const s=manque[i++];
      try{const res=await graphe(s,'range=1d&interval=15m',Math.min(3000,reste()-100));
        const q=res&&res.indicators&&res.indicators.quote&&res.indicators.quote[0];
        const o=res&&coursMeta(res.meta||{},((q&&q.close)||[]).filter(function(y){return num(y)!=null}));if(o)C[s]=o}catch(_){}
    }
  }));
  const rows=[];let h=0,reg=null;
  M.L.forEach(function(x){
    const c=C[x[0]];if(!c)return;
    rows.push({s:x[0],a:x[1],n:x[2],sec:x[3],cap:Math.round(c.p*x[4]*1e6),p:c.p,pct:Math.round((c.p-c.pc)/c.pc*1e6)/1e4});
    if(c.h&&c.h>h)h=c.h;if(!reg&&c.reg)reg=c.reg;
  });
  rows.sort(function(a,b){return b.cap-a.cap});
  const R=rows.slice(0,M.max);
  // Trop peu de valeurs pour une carte juste : une erreur propre (la salle le dit, sans casser).
  if(R.length<Math.max(5,Math.ceil(.6*Math.min(M.max,M.L.length))))throw new Error('trop peu de valeurs : '+R.length);
  return {m:k,dev:M.dev,date:h?jourDe(h,M.tz):null,h:h||null,reg:reg,n:R.length,hausse:R.filter(function(x){return x.pct>0}).length,
    baisse:R.filter(function(x){return x.pct<0}).length,inch:R.filter(function(x){return x.pct===0}).length,rows:R};
}
const CARTES=Object.create(null),CARTES_EN=Object.create(null);
async function carte(k){
  const c=CARTES[k];if(c&&Date.now()-c.lu<60e3)return c.v;
  // Deux demandes en même temps (le CDN froid) : une seule lecture.
  if(!CARTES_EN[k])CARTES_EN[k]=carteLire(k).then(function(v){CARTES[k]={lu:Date.now(),v:v};return v}).finally(function(){delete CARTES_EN[k]});
  return CARTES_EN[k];
}

/* ══════════ Les logos des entreprises (q=logo) ══════════
   GET /api/marche?q=logo&s=NVDA[&v=1] → l'image du logo, servie par Minotor depuis son domaine (la page ne nomme aucune source) :
     200 + « public, max-age=604800, s-maxage=2592000, stale-while-revalidate=31536000 » (7 jours au navigateur, 30 au CDN) ;
     404 {erreur} quand aucune source n'a de logo (7 jours au CDN : la page dessine un monogramme) ; 400 pour un symbole
     invalide ; 502 quand une source n'a pas répondu ou a refusé (401, 403 ; 5 min au CDN : on réessaiera bientôt).
   Sources (non documentées, à vérifier avant d'ouvrir à tous), dans l'ordre : logo.dev par symbole si le jeton
   LOGO_DEV_TOKEN est posé dans les variables d'environnement du projet Vercel (jamais renvoyé ni écrit dans un journal), puis
   les logos par symbole de Financial Modeling Prep et de Parqet, puis logo.dev par site (avec le jeton), puis l'icône du site
   de l'entreprise (le service d'icônes de Google, LOGO_DOM). Jamais de SVG (une image SVG servie depuis notre domaine pourrait
   porter un script) : seuls PNG, JPEG et WebP passent, reconnus à leurs premiers octets, de 32 px au moins (PNG), de 600 octets
   au moins (JPEG, WebP) et de moins de 400 Ko. L'image « par défaut » d'une source est reconnue à son empreinte (un symbole
   qui n'existe pas, lu une fois par instance). Chaque source a 2,5 s, le tout tient en 7 s. */
const ALIAS={GOOG:'GOOGL'};
// Le site de l'entreprise (l'icône de son site, en dernier recours) : les valeurs du Nasdaq 100 que les banques d'images
// connaissent mal, puis toutes celles des tables des marchés.
const LOGO_DOM={SPCX:'spacex.com',HONA:'honeywell.com',SNDK:'sandisk.com',NBIS:'nebius.com',ALAB:'asteralabs.com',CRWV:'coreweave.com',
  RKLB:'rocketlabusa.com',MSTR:'strategy.com',FER:'ferrovial.com'};
Object.keys(US).forEach(function(s){if(!LOGO_DOM[s])LOGO_DOM[s]=US[s][3]});
Object.keys(MARCHES).forEach(function(k){MARCHES[k].L.forEach(function(x){if(!LOGO_DOM[x[0]]&&x[5])LOGO_DOM[x[0]]=x[5]})});
const LOGO_MAX=400*1024,LOGO_MIN_PX=32,LOGO_IMG={'User-Agent':'Mozilla/5.0 (compatible; MinotorTrading/1.0)','Accept':'image/png,image/webp,image/jpeg;q=0.9,*/*;q=0.1'};
// Les sources d'un symbole, dans l'ordre (le symbole du test d'empreinte n'a pas de site : on lui en donne un qui n'existe pas).
function logoSources(s,dom){
  const t=process.env.LOGO_DEV_TOKEN,e=encodeURIComponent,L=[];
  if(t)L.push(['ld','https://img.logo.dev/ticker/'+e(s)+'?size=128&format=png&token='+e(t)]);
  L.push(['fmp','https://financialmodelingprep.com/image-stock/'+e(s)+'.png']);
  L.push(['pq','https://assets.parqet.com/logos/symbol/'+e(s)+'?format=png']);
  if(t&&dom)L.push(['ldd','https://img.logo.dev/'+e(dom)+'?size=128&format=png&token='+e(t)]);
  if(dom)L.push(['ic','https://www.google.com/s2/favicons?domain='+e(dom)+'&sz=128']);
  return L;
}
// La sorte d'une image d'après ses premiers octets (jamais d'après l'en-tête de la source).
function sorte(b){
  if(b.length>24&&b[0]===0x89&&b[1]===0x50&&b[2]===0x4E&&b[3]===0x47)return 'image/png';
  if(b.length>3&&b[0]===0xFF&&b[1]===0xD8&&b[2]===0xFF)return 'image/jpeg';
  if(b.length>12&&b.toString('latin1',0,4)==='RIFF'&&b.toString('latin1',8,12)==='WEBP')return 'image/webp';
  return null;
}
// Largeur et hauteur d'un PNG (le bloc IHDR) ; null pour une autre sorte (on ne la mesure pas).
function dims(b){return sorte(b)==='image/png'?{w:b.readUInt32BE(16),h:b.readUInt32BE(20)}:null}
const empreinte=function(b){return require('crypto').createHash('sha1').update(b).digest('hex')};
async function logoLire(u,ms){
  const r=await fetch(u,{headers:LOGO_IMG,redirect:'follow',signal:AbortSignal.timeout(ms)});
  // Un corps qu'on ne lit pas est abandonné tout de suite (la connexion se libère).
  const lache=function(){try{if(r.body&&r.body.cancel)r.body.cancel().catch(function(){})}catch(_){}};
  if(!r.ok){lache();return {code:r.status}}
  const n=+((r.headers&&r.headers.get&&r.headers.get('content-length'))||0);if(n>LOGO_MAX){lache();return {code:413}}
  return {code:200,b:Buffer.from(await r.arrayBuffer())};
}
// Les empreintes des images « par défaut » des sources (un symbole et un site qui n'existent pas), relues une fois par instance
// (et de nouveau au bout de 10 min si aucune source n'a répondu).
let DEFAUT=null;
function logoDefauts(){
  if(DEFAUT&&(DEFAUT.ok||Date.now()-DEFAUT.t<600e3))return DEFAUT.p;
  const D={t:Date.now(),ok:false,set:new Set()};
  D.p=Promise.all(logoSources('ZZQXJ9','zzqxj9-minotor.invalid').map(async function(x){
    try{const r=await logoLire(x[1],2500);D.ok=true;if(r.b&&sorte(r.b))D.set.add(empreinte(r.b))}catch(_){}
  })).then(function(){return D.set});
  DEFAUT=D;return D.p;
}
const LOGOS=new Map();
// Le logo d'un symbole : {b, type} ou {code:404} (aucune source n'en a) ou {code:502} (une source n'a pas répondu ou a refusé).
async function logo(s){
  if(LOGOS.has(s))return LOGOS.get(s);
  const fin=Date.now()+7000,def=logoDefauts();let panne=0;
  for(const x of logoSources(s,LOGO_DOM[s])){
    const ms=Math.min(2500,fin-Date.now());if(ms<300){panne++;break}
    try{
      const r=await logoLire(x[1],ms);
      // Une source qui refuse (401, 403 : les adresses de Vercel bloquées), qui sature (429) ou qui tombe (408, 5xx) : une panne
      // (502, réessayé au bout de 5 min), jamais un « introuvable » gardé une semaine.
      if(!r.b){if(r.code>=500||r.code===429||r.code===408||r.code===401||r.code===403)panne++;continue}
      const t=sorte(r.b),d=dims(r.b);
      if(!t||r.b.length>LOGO_MAX||(d?d.w<LOGO_MIN_PX||d.h<LOGO_MIN_PX:r.b.length<600))continue;
      if((await def).has(empreinte(r.b)))continue;
      const v={b:r.b,type:t};LOGOS.set(s,v);if(LOGOS.size>400)LOGOS.delete(LOGOS.keys().next().value);
      return v;
    }catch(_){panne++}
  }
  return {code:panne?502:404};
}
async function logoRepondre(req,res){
  const s0=String((req.query||{}).s||'').trim().toUpperCase();
  if(!/^[A-Z0-9][A-Z0-9.\-]{0,14}$/.test(s0)){res.setHeader('Cache-Control','public, s-maxage=86400');res.status(400).json({erreur:'Symbole invalide'});return}
  const s=ALIAS[s0]||s0;
  let v;
  try{v=await logo(s)}catch(_){v={code:502}}
  if(v.b){
    res.setHeader('Content-Type',v.type);
    res.setHeader('Cache-Control','public, max-age=604800, s-maxage=2592000, stale-while-revalidate=31536000');
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Content-Security-Policy',"default-src 'none'; sandbox");
    res.status(200).send(v.b);
    return;
  }
  res.setHeader('Cache-Control',v.code===502?'public, s-maxage=300':'public, max-age=86400, s-maxage=604800');
  res.status(v.code).json({erreur:v.code===502?'Source indisponible':'Logo introuvable'});
}

module.exports=async function(req,res){
  res.setHeader('Access-Control-Allow-Origin','*');
  const q=String((req.query||{}).q||'cotes');
  // Le logo d'une entreprise : une image, ses propres réponses (jamais le 502 générique plus bas).
  if(q==='logo'){await logoRepondre(req,res);return}
  try{
    if(q==='carte'){
      const k=String((req.query||{}).m||'');
      if(!Object.prototype.hasOwnProperty.call(MARCHES,k)){res.setHeader('Cache-Control','public, s-maxage=86400');res.status(400).json({erreur:'m = '+Object.keys(MARCHES).join(', ')});return}
      const v=await carte(k);
      res.setHeader('Cache-Control','public, s-maxage=60, stale-while-revalidate=300');
      res.status(200).json(Object.assign({t:Date.now()},v));
      return;
    }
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
    res.status(400).json({erreur:'q = cotes, niveaux, resultats, ndx, resultats100, direct, carte ou logo'});
  }catch(e){
    res.setHeader('Cache-Control','public, s-maxage=15');
    res.status(502).json({erreur:'Source indisponible'});
  }
};
// Pour les tests (outils/tests/mtbiblio.mjs) : la lecture du Nasdaq 100, sans réseau.
module.exports.ndxLire=ndxLire;
// Pour les tests (outils/tests/mtrade.mjs) : le calcul du direct estimé, sans réseau.
module.exports.directCalc=directCalc;
// Pour les tests (outils/tests/mtlogo.mjs) : les cartes des marchés et le pipeline des logos, avec un fetch simulé.
module.exports.MARCHES=MARCHES;module.exports.US=US;module.exports.sparkCours=sparkCours;
module.exports.sorte=sorte;module.exports.dims=dims;module.exports.ALIAS=ALIAS;module.exports.LOGO_DOM=LOGO_DOM;
module.exports._remettre=function(){DEFAUT=null;LOGOS.clear();Object.keys(CARTES).forEach(function(k){delete CARTES[k]})};
