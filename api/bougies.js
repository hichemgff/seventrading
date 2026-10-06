/* Les bougies d'un contrat à terme, pour le graphique d'une séance.
   GET /api/bougies?sym=MNQ&tf=1m&de=<epoch s>&a=<epoch s>
   La source (cours du contrat continu) refuse les appels venus d'un
   navigateur : cette fonction les fait à sa place. Une unité trop fine
   pour une date ancienne (1 min au-delà de 30 jours, 5 min au-delà de 60)
   retombe sur la suivante, et la réponse dit laquelle a servi. */
const SYMBOLES={MNQ:'MNQ=F',NQ:'NQ=F',MES:'MES=F',ES:'ES=F',M2K:'M2K=F',RTY:'RTY=F',MYM:'MYM=F',YM:'YM=F',
  MGC:'MGC=F',GC:'GC=F',MCL:'MCL=F',CL:'CL=F',QM:'QM=F',SI:'SI=F',SIL:'SIL=F',HG:'HG=F',NG:'NG=F',
  '6E':'6E=F',M6E:'M6E=F','6B':'6B=F','6J':'6J=F',ZN:'ZN=F',ZB:'ZB=F',ZF:'ZF=F',MBT:'MBT=F',BTC:'BTC=F'};
const UNITES=['1m','2m','5m','15m','30m','1h'];
async function lire(y,tf,de,a){
  const url='https://query1.finance.yahoo.com/v8/finance/chart/'+encodeURIComponent(y)
    +'?interval='+tf+'&period1='+de+'&period2='+a+'&includePrePost=true';
  const r=await fetch(url,{headers:{'User-Agent':'Mozilla/5.0 (compatible; MinotorTrading/1.0)'}});
  const j=await r.json().catch(()=>null);
  const res=j&&j.chart&&j.chart.result&&j.chart.result[0];
  if(!res||!Array.isArray(res.timestamp)||!res.timestamp.length)return null;
  const q=(res.indicators&&res.indicators.quote&&res.indicators.quote[0])||{};
  const out=[];
  res.timestamp.forEach(function(t,i){
    const o=q.open&&q.open[i], h=q.high&&q.high[i], l=q.low&&q.low[i], c=q.close&&q.close[i];
    if([o,h,l,c].every(function(v){return typeof v==='number'&&isFinite(v)}))out.push([t,o,h,l,c]);
  });
  return out.length?out:null;
}
module.exports=async function(req,res){
  res.setHeader('Access-Control-Allow-Origin','*');
  const q=req.query||{};
  const racine=String(q.sym||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
  const y=SYMBOLES[racine];
  const de=Math.floor(Number(q.de)), a=Math.floor(Number(q.a));
  var tf=UNITES.indexOf(String(q.tf))>=0?String(q.tf):'5m';
  if(!y||!(de>0)||!(a>de)||a-de>40*86400){
    res.status(400).json({erreur:'Paramètres invalides',symboles:Object.keys(SYMBOLES)});
    return;
  }
  try{
    for(var k=UNITES.indexOf(tf);k<UNITES.length;k++){
      const b=await lire(y,UNITES[k],de,a);
      if(b){
        const ancien=Date.now()/1000-a>86400;
        res.setHeader('Cache-Control',ancien?'public, s-maxage=86400, stale-while-revalidate=604800':'public, s-maxage=60');
        res.status(200).json({sym:racine,source:y,tf:UNITES[k],demande:tf,bougies:b});
        return;
      }
    }
    res.status(404).json({erreur:'Aucune bougie pour cette période',sym:racine});
  }catch(e){
    res.status(502).json({erreur:'Source indisponible'});
  }
};
