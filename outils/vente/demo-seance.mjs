// Un jeudi de séance à 15:25 (heure de Paris), avec des données de démonstration : les cours, le fil Minotor, la carte thermique du
// Nasdaq 100 (le relevé réel de mt-biblio.json) et le calendrier de la journée — au lieu des sources absentes du serveur des tests.
// Partagé par extraire.mjs (seance) et instantanes.mjs. Appeler avant installerDemo ; puis p.clock.install({time:T0}).
import fs from 'fs'; import path from 'path';
export async function preparerSeance(p,RACINE){
  const {createRequire}=await import('module');const require=createRequire(import.meta.url);
  const T0=Date.parse('2026-11-05T14:25:00Z');
  const evt=(titre,iso,impact,prevu='',prec='')=>({id:'s'+iso+titre,titre,pays:'USD',ts:Date.parse(iso),impact,prevu,prec});
  const agenda={t:T0,evts:[evt('Unemployment Claims','2026-11-05T13:30:00Z','Medium','221K','218K'),evt('ISM Services PMI','2026-11-05T15:00:00Z','High','51.0','50.8'),
    evt('Non-Farm Employment Change','2026-11-06T13:30:00Z','High','120K','142K'),evt('Unemployment Rate','2026-11-06T13:30:00Z','High','4.3%','4.3%')],
    faibles:[evt('Natural Gas Storage','2026-11-05T15:30:00Z','Low','48B','52B')],sem:[{de:'2026-11-02',a:'2026-11-08'}]};
  const titres=[[T0-41*60e3,'US stocks open higher as tech leads gains'],[T0-33*60e3,'US initial jobless claims 219K vs 221K expected'],
    [T0-24*60e3,'Treasury yields edge lower ahead of ISM services data'],[T0-15*60e3,'Oil slips as US inventories build for a second week'],
    [T0-7*60e3,'Nasdaq 100 futures extend gains, up 0.6% on the day'],[T0-2*60e3,'Fed officials signal patience on further rate moves']];
  const fil={t:T0,rg:true,titres:titres.map(([d,t],i)=>({id:'v'+i,t,d,l:''})).sort((a,b)=>b.d-a.d)};
  const sp=(a,b,n=24)=>Array.from({length:n},(_,i)=>+(a+(b-a)*i/(n-1)+Math.sin(i)*(b-a)*.15).toFixed(2));
  const cote=(p,pc)=>({p,pc,pct:(p-pc)/pc*100,s:sp(pc,p)});
  const cotes={t:T0,cotes:{NQ:cote(25412,25260),ES:cote(6872.5,6851.25),YM:cote(47120,47010),RTY:cote(2511.4,2498.2),VIX:cote(16.2,16.9),VXN:cote(21.1,21.9),
    DXY:cote(99.42,99.6),US10Y:cote(4.081,4.112),GC:cote(4002.5,3988),CL:cote(60.2,61.05),BTC:cote(101704,100950),
    NVDA:cote(201.1,197.4),AAPL:cote(271.3,269.8),MSFT:cote(511.2,508.4),AMZN:cote(249.9,246.1),META:cote(625.2,619.9),GOOGL:cote(284.7,281.2),AVGO:cote(352.4,341.7),TSLA:cote(446.8,452.3)}};
  const ndx=Object.assign({t:T0},require('../../api/marche.js').ndxLire(JSON.parse(fs.readFileSync(path.join(RACINE,'outils/tests/mt-biblio.json'),'utf8')).ndx));
  await p.route(/\/api\/(fil|agenda|marche|taux)/,r=>{const u=new URL(r.request().url()),q=u.searchParams.get('q');
    const body=/\/api\/fil/.test(u.pathname)?fil:/\/api\/agenda/.test(u.pathname)?agenda:/\/api\/taux/.test(u.pathname)?{t:T0}:q==='ndx'?ndx:q==='niveaux'?{t:T0,niveaux:{}}:q==='resultats'?{t:T0,resultats:[]}:q==='direct'?{t:T0}:cotes;
    r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(body)})});
  return T0;
}
