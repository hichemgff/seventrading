/* L'équation du risque : toute la donnée de marché en un seul appel.
   GET /api/equation → {t, nq:{sym, prix, maj, d1:[[date,o,h,l,c]…], m5:[[t,o,h,l,c]…]},
     vol:{VXN:{p, pc, d1:[[date,c]…]}, VIX:{…}},
     macro:{CL:{p,pc,pct,d1}, SOX, TNX, IRX, DXY, asie:{N225, HSI, KS11, TWII, MSCI}, lourds:{NVDA…},
            fed:{bas, haut, date}, zq:[{mois, taux}]},
     manque:[…]}
   Le Nasdaq (NQ=F) fait référence ; le S&P (ES=F) le remplace s'il manque. Séances quotidiennes sur
   trois mois (date de la séance à New York), barres de 5 minutes sur dix jours (24 h), prix au quart de
   point. Volatilité implicite : VXN et VIX, trois mois de clôtures. Macro : pétrole, semi-conducteurs,
   10 ans, 3 mois, dollar, la nuit asiatique et l'indice MSCI AC Far East (publié une fois par jour),
   les huit poids lourds du Nasdaq, la fourchette de la Fed (Fed de New York, sinon FRED ; gardée six heures) et ce que le
   marché attend des taux (contrats fed funds des six prochains mois : taux implicite = 100 − prix).
   Chaque morceau est indépendant : s'il manque, « manque » le dit et le reste part quand même.
   Même source que api/marche.js (quelques minutes de retard sur les futures). */
const UA={'User-Agent':'Mozilla/5.0 (compatible; MinotorTrading/1.0)'};
const LOURDS=['NVDA','AAPL','MSFT','AMZN','META','GOOGL','AVGO','TSLA'];
const ASIE={N225:'^N225',HSI:'^HSI',KS11:'^KS11',TWII:'^TWII'};
const COTES={SOX:'^SOX',TNX:'^TNX',IRX:'^IRX',DXY:'DX-Y.NYB'};
const MOIS_ZQ='FGHJKMNQUVXZ';
async function graphe(y,qs){
  const r=await fetch('https://query1.finance.yahoo.com/v8/finance/chart/'+encodeURIComponent(y)+'?'+qs,{headers:UA,signal:AbortSignal.timeout(7000)});
  const j=await r.json().catch(function(){return null});
  return j&&j.chart&&j.chart.result&&j.chart.result[0]||null;
}
function num(v){return typeof v==='number'&&isFinite(v)?v:null}
function arr(v,d){return Math.round(v*Math.pow(10,d))/Math.pow(10,d)}
function quart(v){return Math.round(v*4)/4}
// La date d'un instant dans le fuseau de la place (une séance de Tokyo porte la date de Tokyo).
const FMT={};
function dateLoc(ts,tz){
  const f=FMT[tz]||(FMT[tz]=new Intl.DateTimeFormat('en-CA',{timeZone:tz||'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'}));
  return f.format(new Date(ts*1000));
}
// Les barres d'un graphe : [t, o, h, l, c], sans les trous.
function barres(res){
  const q=(res&&res.indicators&&res.indicators.quote&&res.indicators.quote[0])||{},out=[];
  (res&&res.timestamp||[]).forEach(function(t,i){
    const o=num(q.open&&q.open[i]),h=num(q.high&&q.high[i]),l=num(q.low&&q.low[i]),c=num(q.close&&q.close[i]);
    if(o!=null&&h!=null&&l!=null&&c!=null)out.push([t,o,h,l,c]);
  });
  return out;
}
/* Les séances quotidiennes d'un symbole, le dernier cours et la clôture de la séance d'avant.
   chartPreviousClose ne vaut la veille que sur un graphe d'un jour : sur trois mois, c'est la
   clôture d'il y a trois mois. La veille se lit donc dans les barres : la dernière séance avant
   la séance en cours (currentTradingPeriod), sinon l'avant-dernière barre. */
async function jour(y,range){
  const res=await graphe(y,'range='+range+'&interval=1d');
  if(!res)return null;
  const m=res.meta||{},tz=m.exchangeTimezoneName||'America/New_York',B=barres(res);
  if(!B.length)return null;
  const der=B[B.length-1];
  const p=num(m.regularMarketPrice)!=null?m.regularMarketPrice:der[4];
  const deb=m.currentTradingPeriod&&m.currentTradingPeriod.regular&&num(m.currentTradingPeriod.regular.start);
  var av=null;
  if(deb!=null){for(var i=B.length-1;i>=0;i--){if(B[i][0]<deb){av=B[i];break}}}
  if(!av)av=B.length>1?B[B.length-2]:null;
  const pc=av?av[4]:null;
  return {p:p,pc:pc,pct:pc?(p-pc)/pc*100:null,t:num(m.regularMarketTime),tz:tz,
    d1:B.map(function(b){return [dateLoc(b[0],tz),b[1],b[2],b[3],b[4]]})};
}
// Une cote : dernier cours, clôture de la veille (graphe d'un jour, comme api/marche.js), date de la séance.
async function cote(y){
  const res=await graphe(y,'range=1d&interval=15m');
  if(!res)return null;
  const m=res.meta||{},B=barres(res);
  const p=num(m.regularMarketPrice)!=null?m.regularMarketPrice:(B.length?B[B.length-1][4]:null);
  if(p==null)return null;
  const pc=num(m.chartPreviousClose)!=null?m.chartPreviousClose:num(m.previousClose);
  const t=num(m.regularMarketTime);
  return {p:p,pc:pc,pct:pc?(p-pc)/pc*100:null,t:t,d:t?dateLoc(t,m.exchangeTimezoneName):null};
}

// Le Nasdaq (sinon le S&P) : séances sur trois mois et barres de 5 minutes sur dix jours.
async function indice(){
  for(const sym of ['NQ=F','ES=F']){
    try{
      const r=await Promise.all([jour(sym,'3mo'),graphe(sym,'range=10d&interval=5m&includePrePost=true')]);
      const J=r[0],R=r[1];
      if(!J||!R)continue;
      const m5=barres(R).map(function(b){return [b[0],quart(b[1]),quart(b[2]),quart(b[3]),quart(b[4])]});
      if(!m5.length||J.d1.length<5)continue;
      const m=R.meta||{};
      return {sym:sym,prix:num(m.regularMarketPrice)!=null?m.regularMarketPrice:m5[m5.length-1][4],
        maj:num(m.regularMarketTime)||m5[m5.length-1][0],pc:J.pc,
        d1:J.d1.map(function(b){return [b[0],quart(b[1]),quart(b[2]),quart(b[3]),quart(b[4])]}),m5:m5};
    }catch(_){}
  }
  return null;
}
async function volatilite(y){
  const J=await jour(y,'3mo');
  if(!J)return null;
  return {p:arr(J.p,2),pc:J.pc!=null?arr(J.pc,2):null,t:J.t,d1:J.d1.map(function(b){return [b[0],arr(b[4],2)]})};
}

/* La fourchette de la Fed : la Fed de New York (le taux effectif publié chaque matin, avec la
   fourchette visée), sinon FRED (sans clé, parfois muet depuis Vercel). Gardée six heures dans la
   mémoire de la fonction (elle ne change qu'aux réunions). */
var FED=null;
async function fedNy(){
  const r=await fetch('https://markets.newyorkfed.org/api/rates/unsecured/effr/last/1.json',{headers:UA,signal:AbortSignal.timeout(5000)});
  if(!r.ok)throw new Error('statut '+r.status);
  const j=await r.json(),x=j&&j.refRates&&j.refRates[0];
  const bas=x?Number(x.targetRateFrom):NaN,haut=x?Number(x.targetRateTo):NaN;
  if(!(isFinite(bas)&&isFinite(haut)&&haut>=bas))throw new Error('vide');
  return {bas:bas,haut:haut,date:String(x.effectiveDate||''),effr:isFinite(Number(x.percentRate))?Number(x.percentRate):null};
}
async function fredDerniere(id){
  const r=await fetch('https://fred.stlouisfed.org/graph/fredgraph.csv?id='+id,{headers:UA,signal:AbortSignal.timeout(7000)});
  if(!r.ok)throw new Error('statut '+r.status);
  const L=(await r.text()).trim().split(/\r?\n/).reverse();
  for(const l of L){const c=l.split(',');const v=parseFloat(c[1]);if(/^\d{4}-\d{2}-\d{2}$/.test(c[0])&&isFinite(v))return {d:c[0],v:v}}
  throw new Error('vide');
}
async function fed(){
  if(FED&&Date.now()-FED.lu<6*3600e3)return FED.v;
  var v;
  try{v=await fedNy()}
  catch(_){
    const r=await Promise.all([fredDerniere('DFEDTARL'),fredDerniere('DFEDTARU')]);
    v={bas:r[0].v,haut:r[1].v,date:r[0].d>r[1].d?r[0].d:r[1].d};
  }
  FED={lu:Date.now(),v:v};
  return v;
}
// Les contrats fed funds du mois en cours et des cinq suivants : ce que le marché attend.
function moisZq(){
  const d=dateLoc(Date.now()/1000,'America/New_York'),out=[];
  var a=+d.slice(0,4),mo=+d.slice(5,7)-1;
  for(var i=0;i<6;i++){
    out.push({mois:a+'-'+String(mo+1).padStart(2,'0'),sym:'ZQ'+MOIS_ZQ[mo]+String(a%100).padStart(2,'0')+'.CBT'});
    mo++;if(mo>11){mo=0;a++}
  }
  return out;
}

module.exports=async function(req,res){
  res.setHeader('Access-Control-Allow-Origin','*');
  const manque=[],out={t:Date.now()};
  const sur=function(nom,pr){return pr.then(function(v){if(v==null)manque.push(nom);return v},function(){manque.push(nom);return null})};
  const Z=moisZq();
  const R=await Promise.all([
    sur('nq',indice()),
    sur('VXN',volatilite('^VXN')),
    sur('VIX',volatilite('^VIX')),
    sur('CL',jour('CL=F','1mo')),
    Promise.all(Object.keys(COTES).map(function(k){return sur(k,cote(COTES[k]))})),
    Promise.all(Object.keys(ASIE).map(function(k){return sur(k,cote(ASIE[k]))})),
    sur('MSCI',graphe('^892100-USD-STRD','range=5d&interval=1d')),
    Promise.all(LOURDS.map(function(k){return sur(k,cote(k))})),
    sur('fed',fed()),
    Promise.all(Z.map(function(z){return sur(z.sym,cote(z.sym))}))
  ]);
  if(R[0])out.nq=R[0];
  const vol={};if(R[1])vol.VXN=R[1];if(R[2])vol.VIX=R[2];
  if(Object.keys(vol).length)out.vol=vol;
  const macro={};
  if(R[3])macro.CL={p:arr(R[3].p,2),pc:R[3].pc,pct:R[3].pct!=null?arr(R[3].pct,2):null,t:R[3].t,d1:R[3].d1.slice(-10).map(function(b){return [b[0],arr(b[4],2)]})};
  Object.keys(COTES).forEach(function(k,i){const c=R[4][i];if(c)macro[k]={p:c.p,pc:c.pc,pct:c.pct!=null?arr(c.pct,2):null,t:c.t}});
  const asie={};
  Object.keys(ASIE).forEach(function(k,i){const c=R[5][i];if(c)asie[k]={p:c.p,pc:c.pc,pct:c.pct!=null?arr(c.pct,2):null,d:c.d,t:c.t}});
  const ms=R[6]&&R[6].meta;
  if(ms&&num(ms.regularMarketPrice)!=null){
    const pc=num(ms.chartPreviousClose);
    asie.MSCI={nom:'MSCI AC Far East',p:ms.regularMarketPrice,pc:pc,pct:pc?arr((ms.regularMarketPrice-pc)/pc*100,2):null,maj:num(ms.regularMarketTime)};
  }else if(R[6]){manque.push('MSCI')}
  if(Object.keys(asie).length)macro.asie=asie;
  const lourds={};
  LOURDS.forEach(function(k,i){const c=R[7][i];if(c)lourds[k]={p:c.p,pc:c.pc,pct:c.pct!=null?arr(c.pct,2):null,t:c.t}});
  if(Object.keys(lourds).length)macro.lourds=lourds;
  if(R[8])macro.fed=R[8];
  const zq=[];
  Z.forEach(function(z,i){const c=R[9][i];if(c&&c.p>0)zq.push({mois:z.mois,taux:arr(100-c.p,3)})});
  if(zq.length)macro.zq=zq;
  if(Object.keys(macro).length)out.macro=macro;
  out.manque=manque;
  if(!out.nq&&!out.vol&&!out.macro){
    res.setHeader('Cache-Control','public, s-maxage=15');
    res.status(502).json({erreur:'Source indisponible',manque:manque});
    return;
  }
  res.setHeader('Cache-Control','public, s-maxage=120, stale-while-revalidate=300');
  res.status(200).json(out);
};
