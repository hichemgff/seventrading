/* Les annonces économiques de la semaine, pour le chrono du Mode Trading.
   GET /api/agenda → {t, evts:[{id, titre, pays, ts: epoch ms, impact, prevu, prec}]}
   Source : le calendrier de la semaine de Forex Factory (JSON public, heures de
   New York). Il refuse les appels trop rapprochés : on le garde une demi-heure
   au CDN. Seules les annonces d'impact moyen ou fort, et les jours fériés. Si
   la source manque, le navigateur retombe sur son propre calendrier macro. */
const SOURCES=['https://nfs.faireconomy.media/ff_calendar_thisweek.json','https://cdn-nfs.faireconomy.media/ff_calendar_thisweek.json'];
async function lire(){
  for(const u of SOURCES){
    try{
      const r=await fetch(u,{signal:AbortSignal.timeout(6000),headers:{'User-Agent':'Mozilla/5.0 (compatible; MinotorTrading/1.0)','Accept':'application/json'}});
      if(!r.ok)continue;
      const j=await r.json();
      if(Array.isArray(j)&&j.length)return j;
    }catch(_){}
  }
  return null;
}
module.exports=async function(req,res){
  res.setHeader('Access-Control-Allow-Origin','*');
  const L=await lire();
  if(!L){
    res.setHeader('Cache-Control','public, s-maxage=120');
    res.status(502).json({erreur:'Calendrier indisponible'});
    return;
  }
  const evts=[];
  L.forEach(function(e,i){
    const imp=String(e&&e.impact||'');
    if(['High','Medium','Holiday'].indexOf(imp)<0)return;
    const ts=Date.parse(String(e.date||''));
    if(!isFinite(ts))return;
    evts.push({id:'ff'+ts+'-'+i,titre:String(e.title||'').trim(),pays:String(e.country||''),ts:ts,impact:imp,
      prevu:String(e.forecast||''),prec:String(e.previous||'')});
  });
  evts.sort(function(a,b){return a.ts-b.ts});
  res.setHeader('Cache-Control','public, s-maxage=1800, stale-while-revalidate=21600');
  res.status(200).json({t:Date.now(),evts:evts});
};
