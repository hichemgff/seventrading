/* Les séries de marché de la bibliothèque du Mode Trading (graphiques d'un actif, aperçus des cartes).

   GET /api/serie?s=NQ=F&p=1M
     → {t, s, nom, devise, type, tz, p, pc, maj, iv, b:[[ms, o, h, l, c]…]}
       p = dernier cours, pc = la clôture d'avant le début de la période (pour 1J : la clôture de la veille),
       b = les bougies de la période (heure en millisecondes UTC).
   GET /api/serie?l=NQ=F,ES=F,^VIX&p=1J     (20 symboles au plus, la limite de la source)
     → {t, p, series:{"NQ=F":{p, pc, maj, nom, c:[[ms, c]…]}, …}, manque:[…]}   — les aperçus : les clôtures seules.
   Périodes : 1J (5 min), 5J (15 min), 1M (1 h), 3M, 6M, 1A (1 jour), 5A (1 semaine), 10A (1 mois).
   Source : les graphiques publics de Yahoo Finance (non documentés ; ~10 min de retard sur les futures, cours
   différés des indices et des actions). Le cache du CDN suit l'unité : 1 min pour la journée, 6 h pour cinq ans.
   Un symbole se tape comme chez Yahoo (NQ=F, ^VIX, EURUSD=X, BTC-USD, NVDA) : lettres, chiffres, ^ . = - seulement. */
const UA={'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36'};
const PER={'1J':['1d','5m',60],'5J':['5d','15m',120],'1M':['1mo','60m',600],'3M':['3mo','1d',1800],'6M':['6mo','1d',3600],'1A':['1y','1d',3600],'5A':['5y','1wk',21600],'10A':['10y','1mo',21600]};
const SYM=/^[\^A-Za-z0-9][A-Za-z0-9.\-=^]{0,19}$/;
function num(v){return typeof v==='number'&&isFinite(v)?v:null}
// Six chiffres significatifs suffisent (un taux de change garde ses décimales, un indice ses unités).
function arr(v){if(v==null)return null;const a=Math.abs(v);const d=a>=1000?2:a>=10?4:a>=1?5:6;return Math.round(v*Math.pow(10,d))/Math.pow(10,d)}
async function lire(u){
  const r=await fetch(u,{headers:UA,signal:AbortSignal.timeout(8000)});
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
function param(req,k){
  let v=req&&req.query&&req.query[k];
  if(v==null){try{v=new URL(req.url||'/','http://local').searchParams.get(k)}catch(_){v=null}}
  return v==null?'':String(v);
}
module.exports=async function(req,res){
  res.setHeader('Access-Control-Allow-Origin','*');
  const p=PER[param(req,'p').toUpperCase()]?param(req,'p').toUpperCase():'1J',P=PER[p],s=param(req,'s'),l=param(req,'l');
  try{
    if(l){
      const L=l.split(',').map(function(x){return x.trim()}).filter(function(x,i,a){return x&&a.indexOf(x)===i});
      if(!L.length||L.length>20||!L.every(function(x){return SYM.test(x)})){res.status(400).json({erreur:'20 symboles au plus (lettres, chiffres, ^ . = -)'});return}
      const r=await lire('https://query1.finance.yahoo.com/v7/finance/spark?symbols='+encodeURIComponent(L.join(','))+'&range='+P[0]+'&interval='+(p==='1J'?'15m':p==='5J'?'1h':P[1]));
      const S=spark(r.j);
      if(!Object.keys(S).length)throw new Error('vide');
      res.setHeader('Cache-Control','public, s-maxage='+P[2]+', stale-while-revalidate='+P[2]*4);
      res.status(200).json({t:Date.now(),p:p,series:S,manque:L.filter(function(x){return !S[x]})});
      return;
    }
    if(!SYM.test(s)){res.status(400).json({erreur:'Symbole invalide'});return}
    const r=await lire('https://query1.finance.yahoo.com/v8/finance/chart/'+encodeURIComponent(s)+'?range='+P[0]+'&interval='+P[1]+(p==='1J'||p==='5J'?'&includePrePost=false':''));
    const G=graphe(r.j&&r.j.chart&&r.j.chart.result&&r.j.chart.result[0]);
    if(!G){
      const introuvable=r.st===404||(r.j&&r.j.chart&&r.j.chart.error&&/not found|delisted/i.test(String(r.j.chart.error.description||'')));
      if(introuvable){res.setHeader('Cache-Control','public, s-maxage=3600');res.status(404).json({erreur:'Symbole introuvable',s:s});return}
      throw new Error('vide');
    }
    res.setHeader('Cache-Control','public, s-maxage='+P[2]+', stale-while-revalidate='+P[2]*4);
    res.status(200).json(Object.assign({t:Date.now(),per:p},G));
  }catch(e){
    res.setHeader('Cache-Control','public, s-maxage=20');
    res.status(502).json({erreur:'Source indisponible'});
  }
};
// Pour les tests (outils/tests/mtbiblio.mjs) : les lectures, sans réseau.
module.exports.graphe=graphe;
module.exports.spark=spark;
module.exports.PER=PER;
