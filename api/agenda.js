/* Le calendrier économique de Forex Factory, pour le Mode Trading (le chrono des news et le calendrier jour par
   jour), son assistant et l'équation du risque.
   GET /api/agenda → {t, evts:[…], faibles:[…], sem:[{de, a}]}
     evts    : les annonces d'impact fort ou moyen et les jours fériés, de toutes les devises (comme avant : le
               chrono, l'assistant et l'équation les lisent tels quels) ;
     faibles : toutes les autres (impact faible…), mêmes champs ; le calendrier complet = evts + faibles ;
     sem     : les semaines couvertes, en dates de New York (du dimanche au samedi).
   Une annonce : {id, titre, pays, ts: epoch ms, impact, prevu, prec}. Forex Factory ne donne pas le chiffre publié :
   le navigateur le lit dans le fil de FinancialJuice (mtResultat).
   Source : les calendriers JSON publics de Forex Factory (heures de New York) — la semaine en cours, et la suivante
   quand elle est publiée (en fin de semaine ; sinon 404, et seule la semaine en cours part). Ils refusent les appels
   trop rapprochés : on les garde une demi-heure au CDN. Si la source manque, le navigateur retombe sur son propre
   calendrier macro (MACRO_CAL : CPI, PPI, NFP, Fed). */
const SOURCES={
  cette:['https://nfs.faireconomy.media/ff_calendar_thisweek.json','https://cdn-nfs.faireconomy.media/ff_calendar_thisweek.json'],
  suivante:['https://nfs.faireconomy.media/ff_calendar_nextweek.json','https://cdn-nfs.faireconomy.media/ff_calendar_nextweek.json']
};
async function lire(L){
  for(const u of L){
    try{
      const r=await fetch(u,{signal:AbortSignal.timeout(6000),headers:{'User-Agent':'Mozilla/5.0 (compatible; MinotorTrading/1.0)','Accept':'application/json'}});
      if(!r.ok)continue;
      const j=await r.json();
      if(Array.isArray(j)&&j.length)return j;
    }catch(_){}
  }
  return null;
}
const FMT=new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'});
function dateNY(ms){return FMT.format(new Date(ms))}
function plus(iso,n){const d=new Date(iso+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
/* Une semaine de Forex Factory → ses annonces et la semaine couverte (du dimanche au samedi, à New York).
   L'identifiant garde la forme d'avant (ff + instant + rang dans la liste) : l'assistant s'en sert pour ne
   montrer une alerte qu'une fois. */
function semaine(L,pre){
  const out=[];let min=Infinity;
  L.forEach(function(e,i){
    const ts=Date.parse(String(e&&e.date||''));
    if(!isFinite(ts))return;
    min=Math.min(min,ts);
    out.push({id:pre+ts+'-'+i,titre:String(e.title||'').trim(),pays:String(e.country||''),ts:ts,impact:String(e.impact||'')||'Low',
      prevu:String(e.forecast||''),prec:String(e.previous||'')});
  });
  if(!out.length)return null;
  const d0=dateNY(min),dim=plus(d0,-new Date(d0+'T12:00:00Z').getUTCDay());
  return {evts:out,sem:{de:dim,a:plus(dim,6)}};
}
module.exports=async function(req,res){
  res.setHeader('Access-Control-Allow-Origin','*');
  const R=await Promise.all([lire(SOURCES.cette),lire(SOURCES.suivante)]);
  const A=R[0]&&semaine(R[0],'ff'),B=R[1]&&semaine(R[1],'ffs');
  if(!A&&!B){
    res.setHeader('Cache-Control','public, s-maxage=120');
    res.status(502).json({erreur:'Calendrier indisponible'});
    return;
  }
  // La semaine suivante ne double jamais la semaine en cours (une même liste servie deux fois).
  const S=[A,B].filter(Boolean).filter(function(s,i,t){return t.findIndex(function(x){return x.sem.de===s.sem.de})===i});
  const tous=[];S.forEach(function(s){s.evts.forEach(function(e,i){e.r=i;tous.push(e)})});
  tous.sort(function(a,b){return a.ts-b.ts||a.r-b.r});
  const evts=[],faibles=[];
  tous.forEach(function(e){delete e.r;(['High','Medium','Holiday'].indexOf(e.impact)>=0?evts:faibles).push(e)});
  res.setHeader('Cache-Control','public, s-maxage=1800, stale-while-revalidate=21600');
  res.status(200).json({t:Date.now(),evts:evts,faibles:faibles,sem:S.map(function(s){return s.sem})});
};
