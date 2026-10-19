/* Les taux américains, pour le Mode Trading (bloc « Les taux »).

   GET /api/taux?q=fed → ce que les contrats fed funds disent des prochaines réunions de la Fed :
     {t, fed:{bas, haut, effr, date}, reunions:[{date, sep, taux, dpb, cumul, dist:[[bas, p]…], baisse, statu, hausse,
       plus:[bas, p], veille:{taux, baisse, statu, hausse, plus, dist}}], zq:[{ym, sym, taux, veille, maj}], calendrier, manque}
   Une estimation de Minotor, calculée avec la méthode publiée par le CME pour son outil FedWatch (le CME n'ouvre pas
   FedWatch à un usage libre : rien n'est lu chez lui) :
     · chaque contrat fed funds 30 jours (ZQ, Yahoo, ~10 min de retard) donne le taux effectif moyen attendu sur son
       mois : 100 − prix ;
     · un mois sans réunion donne le taux au début et à la fin du mois ; un mois de réunion (décision le jour d, N jours,
       le nouveau taux vaut dès le lendemain) : taux du mois = d/N × taux de départ + (N − d)/N × taux d'arrivée. Le
       départ = l'arrivée de la réunion d'avant (ou le mois sans réunion d'avant) ; l'arrivée = le mois suivant s'il
       n'a pas de réunion, sinon on la tire de l'équation ; pour la première réunion, le départ se tire du mois suivant ;
     · variation attendue à une réunion, en crans de 25 pb : n = (arrivée − départ) / 0,25 ; on la répartit entre les
       deux crans voisins (k = partie entière, k + 1 avec la probabilité n − k), réunion après réunion, en partant de la
       fourchette actuelle : c'est l'arbre de FedWatch, qui donne la probabilité de chaque fourchette à chaque réunion.
   La veille : le même calcul avec les clôtures de la séance d'avant. La fourchette et le taux effectif : la Fed de New
   York (sinon FRED). Les dates des réunions : la page officielle du FOMC (gardée un jour), sinon le calendrier écrit
   ci-dessous (relu sur la page officielle le 12 octobre 2026).

   GET /api/taux?q=oblig → {t, taux:{'3m':{p, pc, maj, jour, s:[[ms, v]…], s5:[[ms, v]…], src}, '2':…, '5':…, '10':…, '30':…}, manque}
   Les rendements américains à 3 mois, 2, 5, 10 et 30 ans (en %) : la courbe du jour (pas de 15 min), celle des cinq
   dernières séances (s5) et la clôture de la séance d'avant (17 h à New York). Source : les séries publiques des
   graphiques de MarketWatch (non documentées, un jeton public de leurs pages) ; sinon Yahoo pour le 3 mois, le 5, le 10
   et le 30 ans (^IRX, ^FVX, ^TNX, ^TYX) et la courbe du Trésor américain pour le 2 ans ; en dernier recours, la courbe
   du Trésor (taux de clôture, publiés en fin de journée) pour toutes.

   GET /api/taux?q=serie&k=3m|2|5|10|30&i=5m|15m|1h|4h → {t, i, k, src, ancre, p, pc, maj, j:{d, o, h, l, v}, b:[[ms, o, h, l, c]…]}
   Une échéance à l'unité de temps d'une bougie (les graphiques des rendements) : Yahoo pour le 3 mois, le 5, le 10 et le
   30 ans (^IRX, ^FVX, ^TNX, ^TYX : la séance de Chicago, cinq jours à trois mois, le 4 h sur un an réuni comme dans
   api/serie.js) ; MarketWatch pour le 2 ans (cinq séances, presque 24 h sur 24), et en secours. pc = la clôture d'avant,
   j = la séance en cours.

   GET /api/taux?q=histo&p=1M|6M|1A|2A|5A|10A → {t, p, taux:{'3m':[[jour, v]…], '2':…, '5':…, '10':…, '30':…},
     courbe:{mat:[…], der:{d, v:[…]}, m1:{d, v}, a1:{d, v}}, src:'tresor'}
   L'historique officiel : la courbe des taux du Trésor américain (un CSV par année, taux de clôture de chaque séance).
   Deux ans (2A : l'unité « Jour » des graphiques) en séances ; cinq et dix ans (10A : l'unité « Semaine ») en semaines (la
   dernière séance de chaque semaine). La courbe entière (1 mois → 30 ans) à la dernière séance publiée, un mois et un an
   plus tôt. */
const UA={'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36'};
const MOIS_ZQ='FGHJKMNQUVXZ';
function num(v){return typeof v==='number'&&isFinite(v)?v:null}
function arr(v,d){return Math.round(v*Math.pow(10,d))/Math.pow(10,d)}
const FMT=new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'});
function dateNY(ms){return FMT.format(new Date(ms))}
async function texte(u,ms,h){
  const r=await fetch(u,{headers:Object.assign({},UA,h||{}),signal:AbortSignal.timeout(ms||7000)});
  if(!r.ok)throw new Error('statut '+r.status);
  return r.text();
}
async function graphe(y,qs){
  const j=JSON.parse(await texte('https://query1.finance.yahoo.com/v8/finance/chart/'+encodeURIComponent(y)+'?'+qs));
  return j&&j.chart&&j.chart.result&&j.chart.result[0]||null;
}

/* ══════════ La Fed ══════════ */
// Les réunions du FOMC (jour de la décision, * = avec projections économiques), relues sur la page officielle le 12 octobre 2026.
const FOMC_SECOURS=['2026-01-28','2026-03-18*','2026-04-29','2026-06-17*','2026-07-29','2026-09-16*','2026-10-28','2026-12-09*',
  '2027-01-27','2027-03-17*','2027-04-28','2027-06-09*','2027-07-28','2027-09-15*','2027-10-27','2027-12-08*','2028-01-26'];
const MOIS_EN={jan:1,feb:2,mar:3,apr:4,may:5,jun:6,jul:7,aug:8,sep:9,oct:10,nov:11,dec:12};
/* La page du FOMC : un panneau par année (« 2026 FOMC Meetings »), une ligne par réunion (mois, « 27-28* » ; une
   réunion à cheval sur deux mois : « Apr/May », « 30-1 »). Les votes par écrit et les réunions imprévues ne comptent
   pas. La note de bas de page annonce la première réunion de l'année d'après. */
function fomcDates(html){
  const out=[],vus={};
  const ajoute=function(a,m,j,sep){if(!(a>2000&&m>=1&&m<=12&&j>=1&&j<=31))return;const d=a+'-'+String(m).padStart(2,'0')+'-'+String(j).padStart(2,'0');
    if(vus[d])return;vus[d]=1;out.push({date:d,sep:!!sep})};
  const P=String(html||'').split(/<h4>\s*<a[^>]*>\s*(?=\d{4} FOMC Meetings)/);
  P.slice(1).forEach(function(bloc){
    const a=+bloc.slice(0,4),re=/fomc-meeting__month[^>]*>\s*<strong>([^<]+)<\/strong>[\s\S]*?fomc-meeting__date[^>]*>([^<]+)</g;let r;
    while((r=re.exec(bloc))){
      const mois=r[1].trim().toLowerCase(),dt=r[2].trim();
      if(/notation|unscheduled|cancel|conference call/i.test(dt))continue;
      const m=/^(\d{1,2})(?:\s*-\s*(\d{1,2}))?\s*(\*)?/.exec(dt);if(!m)continue;
      const noms=mois.split('/'),mo=MOIS_EN[(m[2]&&noms.length>1?noms[noms.length-1]:noms[0]).slice(0,3)];
      ajoute(a,mo,+(m[2]||m[1]),m[3]);
    }
    const n=/two-day meeting is scheduled for ([A-Za-z]+) (\d{1,2})-(\d{1,2}), (\d{4})/.exec(bloc);
    if(n)ajoute(+n[4],MOIS_EN[n[1].slice(0,3).toLowerCase()],+n[3],false);
  });
  return out.sort(function(x,y){return x.date<y.date?-1:1});
}
var CAL=null;
async function calendrierFomc(){
  if(CAL&&Date.now()-CAL.lu<24*3600e3)return CAL.v;
  let v=null;
  try{const L=fomcDates(await texte('https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm',8000));if(L.length>=8)v={src:'fed',dates:L}}catch(_){}
  if(!v)v={src:'secours',dates:FOMC_SECOURS.map(function(s){return {date:s.slice(0,10),sep:/\*$/.test(s)}})};
  CAL={lu:Date.now(),v:v};
  return v;
}
// La fourchette de la Fed et le taux effectif : la Fed de New York, sinon FRED (gardés six heures).
var FED=null;
async function fourchette(){
  if(FED&&Date.now()-FED.lu<6*3600e3)return FED.v;
  let v=null;
  try{
    const j=JSON.parse(await texte('https://markets.newyorkfed.org/api/rates/unsecured/effr/last/1.json',5000)),x=j&&j.refRates&&j.refRates[0];
    const bas=x?Number(x.targetRateFrom):NaN,haut=x?Number(x.targetRateTo):NaN;
    if(isFinite(bas)&&isFinite(haut)&&haut>=bas)v={bas:bas,haut:haut,effr:isFinite(Number(x.percentRate))?Number(x.percentRate):null,date:String(x.effectiveDate||'')};
  }catch(_){}
  if(!v){
    const der=async function(id){const L=(await texte('https://fred.stlouisfed.org/graph/fredgraph.csv?id='+id,7000)).trim().split(/\r?\n/).reverse();
      for(const l of L){const c=l.split(','),n=parseFloat(c[1]);if(/^\d{4}-\d{2}-\d{2}$/.test(c[0])&&isFinite(n))return {d:c[0],v:n}}throw new Error('vide')};
    const r=await Promise.all([der('DFEDTARL'),der('DFEDTARU')]);
    v={bas:r[0].v,haut:r[1].v,effr:null,date:r[0].d>r[1].d?r[0].d:r[1].d};
  }
  FED={lu:Date.now(),v:v};
  return v;
}
// Les contrats du mois en cours et des quatorze suivants.
function moisZq(auj,n){
  const out=[];let a=+auj.slice(0,4),mo=+auj.slice(5,7)-1;
  for(let i=0;i<(n||15);i++){out.push({ym:a+'-'+String(mo+1).padStart(2,'0'),sym:'ZQ'+MOIS_ZQ[mo]+String(a%100).padStart(2,'0')+'.CBT'});mo++;if(mo>11){mo=0;a++}}
  return out;
}
// Un contrat : le dernier prix et la clôture de la séance d'avant (la dernière barre d'un jour antérieur).
async function contrat(sym){
  const res=await graphe(sym,'range=5d&interval=1d');
  if(!res)return null;
  const m=res.meta||{},q=(res.indicators&&res.indicators.quote&&res.indicators.quote[0])||{};
  const p=num(m.regularMarketPrice);if(p==null||p<=0)return null;
  const tm=num(m.regularMarketTime),dj=tm?dateNY(tm*1000):null;let pc=null;
  (res.timestamp||[]).forEach(function(t,i){const c=num(q.close&&q.close[i]);if(c!=null&&c>0&&(!dj||dateNY(t*1000)<dj))pc=c});
  return {p:p,pc:pc,t:tm};
}
function joursMois(ym){return new Date(Date.UTC(+ym.slice(0,4),+ym.slice(5,7),0)).getUTCDate()}
/* Les taux de départ et d'arrivée de chaque mois de réunion (méthode FedWatch).
   mois : [{ym, v (taux implicite du mois, en %)}] consécutifs depuis le mois en cours ; R : {ym: {date, sep}} ;
   effr : le taux effectif publié (départ de secours). Une réunion déjà passée du mois en cours n'est pas montrée, mais
   elle compte : le taux qui suit est le taux effectif publié. */
function chaine(mois,R,effr,auj){
  const out=[];let fin=null;
  for(let i=0;i<mois.length;i++){
    const m=mois[i],s=mois[i+1],r=R[m.ym];
    if(m.v==null){fin=null;continue}
    if(!r){fin=m.v;continue}
    const N=joursMois(m.ym),d=+r.date.slice(8,10),libre=s&&!R[s.ym]&&s.v!=null;
    if(r.date<auj){fin=libre?s.v:effr!=null?effr:m.v;continue}
    let deb;
    if(fin!=null)deb=fin;
    else if(libre)deb=(m.v-(N-d)/N*s.v)/(d/N);
    else deb=effr!=null?effr:m.v;
    const f=libre?s.v:N-d>0?(m.v-d/N*deb)/((N-d)/N):deb;
    out.push({date:r.date,sep:r.sep,deb:deb,fin:f});
    fin=f;
  }
  return out;
}
// L'arbre : la probabilité de chaque fourchette (borne basse, en pb) après chaque réunion, depuis la fourchette actuelle.
function arbre(bas0,etapes){
  let D={};D[bas0]=1;
  return etapes.map(function(e){
    const n=(e.fin-e.deb)*100/25,k=Math.floor(n+1e-9),f=Math.min(1,Math.max(0,n-k)),N={};
    Object.keys(D).forEach(function(b){
      const p=D[b],ajoute=function(x,q){if(q>1e-7)N[x]=(N[x]||0)+q};
      ajoute(+b+25*k,p*(1-f));ajoute(+b+25*(k+1),p*f);
    });
    D=N;return N;
  });
}
function resume(D,bas0){
  const L=Object.keys(D).map(Number).sort(function(a,b){return a-b});let ba=0,st=0,ha=0,plus=null;
  L.forEach(function(b){const p=D[b];if(b<bas0)ba+=p;else if(b>bas0)ha+=p;else st+=p;if(!plus||p>plus[1]+1e-9)plus=[b,p]});
  const r4=function(v){return arr(v,4)};
  return {dist:L.map(function(b){return [arr(b/100,2),r4(D[b])]}).filter(function(x){return x[1]>=.0005}),baisse:r4(ba),statu:r4(st),hausse:r4(ha),plus:plus?[arr(plus[0]/100,2),r4(plus[1])]:null};
}
/* Le calcul entier, sans réseau (testé sur des relevés réels) : o = {fed:{bas, haut, effr}, zq:[{ym, taux, veille}],
   reunions:[{date, sep}], auj}. */
function fedwatch(o){
  const R={};(o.reunions||[]).forEach(function(r){R[r.date.slice(0,7)]=r});
  const bas0=Math.round(o.fed.bas*100),pa=function(ch){return o.zq.map(function(z){return {ym:z.ym,v:z[ch]}})};
  const E=chaine(pa('taux'),R,o.fed.effr,o.auj),Ev=chaine(pa('veille'),R,o.fed.effr,o.auj);
  const A=arbre(bas0,E),Av=arbre(bas0,Ev),ref=o.fed.effr!=null?o.fed.effr:E.length?E[0].deb:null;
  return E.map(function(e,i){
    const r=Object.assign({date:e.date,sep:!!e.sep,taux:arr(e.fin,3),dpb:arr((e.fin-e.deb)*100,1),cumul:ref!=null?arr((e.fin-ref)*100,1):null},resume(A[i],bas0));
    const v=Ev.find(function(x){return x.date===e.date});
    if(v){const iv=Ev.indexOf(v);r.veille=Object.assign({taux:arr(v.fin,3)},resume(Av[iv],bas0))}
    return r;
  });
}

/* ══════════ Les obligations ══════════ */
const MW_JETON='cecc4267a0194af89ca343805a3e57af';
const MW={'3m':'TMUBMUSD03M','2':'TMUBMUSD02Y','5':'TMUBMUSD05Y','10':'TMUBMUSD10Y','30':'TMUBMUSD30Y'};
const ECH=['3m','2','5','10','30'];
// La journée d'un instant sur le marché des Treasuries : la séance se clôt à 17 h à New York.
function jourObl(ms){return dateNY(ms+7*3600e3)}
// Les points d'une série → la dernière séance (au moins 3 points), sa courbe et la clôture de la séance d'avant.
function seance(P,src){
  const G=[];P.forEach(function(x){const j=jourObl(x[0]),g=G[G.length-1];if(!g||g.j!==j)G.push({j:j,P:[x]});else g.P.push(x)});
  const ok=G.filter(function(g){return g.P.length>=3});
  if(!ok.length)return null;
  const der=ok[ok.length-1],av=ok[ok.length-2],S=der.P;
  // Les cinq dernières séances (s5) : le graphique « 5 J ».
  const s5=[];ok.slice(-5).forEach(function(g){g.P.forEach(function(x){s5.push([x[0],arr(x[1],3)])})});
  return {p:S[S.length-1][1],pc:av?av.P[av.P.length-1][1]:null,maj:S[S.length-1][0],jour:der.j,s:S.map(function(x){return [x[0],arr(x[1],3)]}),s5:s5,src:src};
}
// Les séries des graphiques de MarketWatch : cinq jours au pas de 15 minutes, une série par échéance.
function mwLire(j){
  const T=j&&j.TimeInfo&&j.TimeInfo.Ticks;if(!Array.isArray(T))return null;
  const out={};
  (j.Series||[]).forEach(function(s){
    const k=Object.keys(MW).find(function(x){return MW[x]===s.Ticker});if(!k)return;
    const P=[];(s.DataPoints||[]).forEach(function(d,i){const v=num(d&&d[0]);if(v!=null&&v>0&&T[i])P.push([T[i],v])});
    const r=seance(P,'marketwatch');if(r)out[k]=r;
  });
  return Object.keys(out).length?out:null;
}
async function marketwatch(){
  const q={Step:'PT15M',TimeFrame:'D5',EntitlementToken:MW_JETON,IncludeMockTick:false,FilterNullSlots:false,FilterClosedPoints:true,IncludeClosedSlots:false,
    IncludeOfficialClose:true,InjectOpen:false,ShowPreMarket:false,ShowAfterHours:false,UseExtendedTimeFrame:true,WantPriorClose:true,IncludeCurrentQuotes:false,
    ResetTodaysAfterHoursPercentChange:false,Series:Object.keys(MW).map(function(k){return {Key:'BOND/BX//'+MW[k],Dialect:'Charting',Kind:'Ticker',SeriesId:'s'+k,DataTypes:['Last']}})};
  const t=await texte('https://api.wsj.net/api/michelangelo/timeseries/history?json='+encodeURIComponent(JSON.stringify(q))+'&ckey='+MW_JETON.slice(0,10),8000,
    {'Dylan2010.EntitlementToken':MW_JETON,Accept:'application/json'});
  return mwLire(JSON.parse(t));
}
// Yahoo : ^IRX (3 mois), ^FVX (5 ans), ^TNX (10 ans) et ^TYX (30 ans), au pas de 15 minutes sur cinq jours.
const YH={'3m':'^IRX','5':'^FVX','10':'^TNX','30':'^TYX'};
async function yahoo(y){
  const res=await graphe(y,'range=5d&interval=15m');if(!res)return null;
  const m=res.meta||{},q=(res.indicators&&res.indicators.quote&&res.indicators.quote[0])||{},P=[];
  (res.timestamp||[]).forEach(function(t,i){const c=num(q.close&&q.close[i]);if(c!=null&&c>0)P.push([t*1000,arr(c,3)])});
  const S=seance(P,'yahoo');
  const p=num(m.regularMarketPrice)!=null?m.regularMarketPrice:S?S.p:null;if(p==null)return null;
  const maj=num(m.regularMarketTime)?m.regularMarketTime*1000:S?S.maj:Date.now();
  return {p:p,pc:S?S.pc:num(m.chartPreviousClose),maj:maj,jour:jourObl(maj),s:S?S.s:[],s5:S?S.s5:[],src:'yahoo'};
}
/* La courbe du Trésor américain (CSV de l'année, le plus récent en tête) : les deux dernières clôtures. */
function tresorLire(csv){
  const L=String(csv||'').trim().split(/\r?\n/);if(L.length<3)return null;
  const tete=L[0].split(',').map(function(c){return c.replace(/"/g,'').trim()}),col={'3m':tete.indexOf('3 Mo'),'2':tete.indexOf('2 Yr'),'5':tete.indexOf('5 Yr'),'10':tete.indexOf('10 Yr'),'30':tete.indexOf('30 Yr')};
  const lignes=L.slice(1).map(function(l){const c=l.split(','),m=/^(\d{2})\/(\d{2})\/(\d{4})$/.exec(c[0].trim());return m?{d:m[3]+'-'+m[1]+'-'+m[2],c:c}:null}).filter(Boolean)
    .sort(function(a,b){return a.d<b.d?1:-1});
  const out={};
  Object.keys(col).forEach(function(k){
    if(col[k]<0)return;
    const V=lignes.map(function(l){return {d:l.d,v:parseFloat(l.c[col[k]])}}).filter(function(x){return isFinite(x.v)});
    if(!V.length)return;
    out[k]={p:V[0].v,pc:V[1]?V[1].v:null,maj:Date.parse(V[0].d+'T21:00:00Z'),jour:V[0].d,s:[],s5:[],src:'tresor'};
  });
  return Object.keys(out).length?out:null;
}
async function tresor(){
  const an=+dateNY(Date.now()).slice(0,4),u=function(a){return 'https://home.treasury.gov/resource-center/data-chart-center/interest-rates/daily-treasury-rates.csv/'+a
    +'/all?type=daily_treasury_yield_curve&field_tdr_date_value='+a+'&page&_format=csv'};
  let t=await texte(u(an),8000);
  // Début janvier : moins de deux clôtures dans l'année, on y ajoute l'année d'avant.
  if(t.trim().split(/\r?\n/).length<3){try{t=t.trim()+'\n'+(await texte(u(an-1),8000)).trim().split(/\r?\n/).slice(1).join('\n')}catch(_){}}
  return tresorLire(t);
}

/* L'historique : le CSV du Trésor de chaque année de la période (le plus récent en tête), réuni et trié. */
const MAT=[['1 Mo','1 M'],['2 Mo','2 M'],['3 Mo','3 M'],['4 Mo','4 M'],['6 Mo','6 M'],['1 Yr','1 A'],['2 Yr','2 A'],['3 Yr','3 A'],['5 Yr','5 A'],['7 Yr','7 A'],['10 Yr','10 A'],['20 Yr','20 A'],['30 Yr','30 A']];
const HCOL={'3m':'3 Mo','2':'2 Yr','5':'5 Yr','10':'10 Yr','30':'30 Yr'};
// [années de CSV avant l'année en cours, jours de la période, en semaines] — 2A : l'unité « Jour » des graphiques, 10A :
// l'unité « Semaine ».
const HPER={'1M':[1,31,0],'6M':[1,186,0],'1A':[1,372,0],'2A':[2,731,0],'5A':[5,1830,1],'10A':[10,3653,1]};
function tresorLignes(csv){
  const L=String(csv||'').trim().split(/\r?\n/);if(L.length<2)return [];
  const tete=L[0].split(',').map(function(c){return c.replace(/"/g,'').trim()});
  return L.slice(1).map(function(l){const c=l.split(','),m=/^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(c[0]).trim());if(!m)return null;
    const o={d:m[3]+'-'+m[1]+'-'+m[2]};tete.forEach(function(t,i){if(i){const v=parseFloat(c[i]);if(isFinite(v))o[t]=v}});return o}).filter(Boolean);
}
// Réunit les lignes de plusieurs années ; la période (jours) ; en semaines pour cinq et dix ans.
function histoLire(csvs,p,auj){
  const vus={},L=[];
  csvs.forEach(function(c){tresorLignes(c).forEach(function(o){if(!vus[o.d]){vus[o.d]=1;L.push(o)}})});
  L.sort(function(a,b){return a.d<b.d?-1:1});
  if(!L.length)return null;
  const H=HPER[p]||HPER['1A'],der=L[L.length-1].d,dep=new Date(Date.parse(der+'T12:00:00Z')-H[1]*864e5).toISOString().slice(0,10);
  let P=L.filter(function(o){return o.d>=dep});
  if(H[2]){const S={};P.forEach(function(o){const t=new Date(o.d+'T12:00:00Z'),lun=new Date(t.getTime()-((t.getUTCDay()+6)%7)*864e5).toISOString().slice(0,10);S[lun]=o});
    P=Object.keys(S).sort().map(function(k){return S[k]})}
  const taux={};Object.keys(HCOL).forEach(function(k){taux[k]=P.filter(function(o){return o[HCOL[k]]!=null}).map(function(o){return [o.d,o[HCOL[k]]]})});
  // La courbe entière à la dernière séance, un mois et un an plus tôt (la séance la plus proche avant).
  const avant=function(jours){const lim=new Date(Date.parse(der+'T12:00:00Z')-jours*864e5).toISOString().slice(0,10);
    const o=L.filter(function(x){return x.d<=lim}).pop();return o?{d:o.d,v:MAT.map(function(m){return o[m[0]]!=null?o[m[0]]:null})}:null};
  const o=L[L.length-1];
  return {taux:taux,courbe:{mat:MAT.map(function(m){return m[1]}),der:{d:o.d,v:MAT.map(function(m){return o[m[0]]!=null?o[m[0]]:null})},m1:avant(30),a1:avant(365)}};
}
var HISTO={};
async function histo(p){
  const H=HPER[p]||HPER['1A'],an=+dateNY(Date.now()).slice(0,4);
  const ans=[];for(let a=an-H[0];a<=an;a++)ans.push(a);
  const u=function(a){return 'https://home.treasury.gov/resource-center/data-chart-center/interest-rates/daily-treasury-rates.csv/'+a+'/all?type=daily_treasury_yield_curve&field_tdr_date_value='+a+'&page&_format=csv'};
  // Les années closes ne bougent plus (gardées un jour) ; l'année en cours se relit.
  const C=await Promise.all(ans.map(function(a){
    const m=HISTO[a];if(m&&(a<an?Date.now()-m.lu<864e5:Date.now()-m.lu<1800e3))return m.t;
    return texte(u(a),9000).then(function(t){HISTO[a]={lu:Date.now(),t:t};return t}).catch(function(){return m?m.t:''});
  }));
  return histoLire(C,p,dateNY(Date.now()));
}

async function oblig(){
  const manque=[];
  let T=null;
  try{T=await marketwatch()}catch(_){T=null}
  if(!T||ECH.some(function(k){return !T[k]})){
    if(!T)manque.push('marketwatch');
    T=T||{};
    const Y=Object.keys(YH).filter(function(k){return !T[k]});
    const R=await Promise.all(Y.map(function(k){return yahoo(YH[k]).catch(function(){return null})}).concat([tresor().catch(function(){return null})]));
    Y.forEach(function(k,i){if(R[i])T[k]=R[i]});
    const TR=R[R.length-1];
    ECH.forEach(function(k){if(!T[k]&&TR&&TR[k])T[k]=TR[k]});
    ECH.forEach(function(k){if(!T[k])manque.push(k)});
  }
  return {taux:T,manque:manque};
}

/* ══════════ Une échéance à l'unité de temps (les graphiques des rendements : le bloc des obligations, la bibliothèque) ══════════
   5 min, 15 min, 1 h, 4 h : Yahoo pour le 3 mois, le 5, le 10 et le 30 ans (les indices de rendement du CBOE, pendant leur
   séance de Chicago : 5 min sur cinq jours, 15 min sur un mois, 1 h sur trois mois, 4 h sur un an, réunies sur la séance —
   api/serie.js) ; MarketWatch pour le 2 ans, qui n'est pas chez Yahoo (presque 24 h sur 24, cinq séances au plus ; le 4 h sur
   la journée de New York, de 18:00 à 17:00), et en secours pour les autres. Jour et Semaine : les clôtures du Trésor (histo). */
const SERIE=require('./serie.js');
const MW_PAS={'5m':'PT5M','15m':'PT15M','1h':'PT1H','4h':'PT1H'};
const A_TRESOR={k:'cme',tz:'America/New_York',base:1080};
function mwUniteLire(j,k){
  const T=j&&j.TimeInfo&&j.TimeInfo.Ticks;if(!Array.isArray(T))return null;
  const s=(j.Series||[]).find(function(x){return x&&x.Ticker===MW[k]});if(!s)return null;
  const B=[];
  (s.DataPoints||[]).forEach(function(d,i){
    if(!Array.isArray(d)||!T[i])return;const c=num(d[d.length-1]);if(c==null||c<=0)return;
    const o=d.length>=4?num(d[0]):null,h=d.length>=4?num(d[1]):null,l=d.length>=4?num(d[2]):null;
    B.push([T[i],arr(o!=null?o:c,3),arr(Math.max(h!=null?h:c,c),3),arr(Math.min(l!=null?l:c,c),3),arr(c,3)]);
  });
  return B.length>1?B:null;
}
async function mwUnite(k,u,now){
  const q={Step:MW_PAS[u],TimeFrame:'D5',EntitlementToken:MW_JETON,IncludeMockTick:false,FilterNullSlots:false,FilterClosedPoints:true,IncludeClosedSlots:false,
    IncludeOfficialClose:true,InjectOpen:false,ShowPreMarket:false,ShowAfterHours:false,UseExtendedTimeFrame:true,WantPriorClose:true,IncludeCurrentQuotes:false,
    ResetTodaysAfterHoursPercentChange:false,Series:[{Key:'BOND/BX//'+MW[k],Dialect:'Charting',Kind:'Ticker',SeriesId:'s'+k,DataTypes:['Open','High','Low','Last']}]};
  const t=await texte('https://api.wsj.net/api/michelangelo/timeseries/history?json='+encodeURIComponent(JSON.stringify(q))+'&ckey='+MW_JETON.slice(0,10),8000,
    {'Dylan2010.EntitlementToken':MW_JETON,Accept:'application/json'});
  const B=mwUniteLire(JSON.parse(t),k);if(!B)return null;
  const S=SERIE.seanceDe(B,A_TRESOR,null,now);
  return {i:u,ancre:'cme',p:B[B.length-1][4],pc:S.pc,maj:B[B.length-1][0],j:S.j,b:u==='4h'?SERIE.agreger4h(B,A_TRESOR):B};
}
async function obligUnite(k,u,now){
  if(YH[k]){
    try{const G=(await SERIE.unite(YH[k],u,now)).G;if(G&&G.b.length>1)return {i:u,k:k,src:'yahoo',s:G.s,ancre:G.ancre,p:G.p,pc:G.pc,maj:G.maj,j:G.j,b:G.b}}catch(_){}
  }
  try{const M=await mwUnite(k,u,now);if(M)return Object.assign({k:k,src:'marketwatch'},M)}catch(_){}
  return null;
}
function param(req,k){
  let v=req&&req.query&&req.query[k];
  if(v==null){try{v=new URL(req.url||'/','http://local').searchParams.get(k)}catch(_){v=null}}
  return v==null?'':String(v);
}

module.exports=async function(req,res){
  res.setHeader('Access-Control-Allow-Origin','*');
  let q=(req&&req.query&&req.query.q)||'';
  if(!q){try{q=new URL(req.url||'/','http://local').searchParams.get('q')||''}catch(_){q=''}}
  try{
    if(q==='serie'){
      const k=param(req,'k'),u=param(req,'i'),U=SERIE.UNI[u];
      if(ECH.indexOf(k)<0||!U||U.jour||U.semaine){res.status(400).json({erreur:'k = 3m, 2, 5, 10 ou 30 ; i = 5m, 15m, 1h ou 4h'});return}
      const o=await obligUnite(k,u,Date.now());
      if(!o)throw new Error('vide');
      res.setHeader('Cache-Control','public, s-maxage='+U.cdn+', stale-while-revalidate='+U.cdn*4);
      res.status(200).json(Object.assign({t:Date.now()},o));
      return;
    }
    if(q==='fed'){
      const auj=dateNY(Date.now()),Z=moisZq(auj,15),manque=[];
      const R=await Promise.all([fourchette().catch(function(){manque.push('fourchette');return null}),calendrierFomc(),
        Promise.all(Z.map(function(z){return contrat(z.sym).catch(function(){return null})}))]);
      const F=R[0],C=R[1],Q=R[2];
      if(!F)throw new Error('fourchette');
      const zq=Z.map(function(z,i){const c=Q[i];if(!c)manque.push(z.sym);return {ym:z.ym,sym:z.sym,taux:c?arr(100-c.p,4):null,veille:c&&c.pc?arr(100-c.pc,4):null,maj:c&&c.t?c.t*1000:null}});
      const reunions=fedwatch({fed:F,zq:zq,reunions:C.dates.filter(function(r){return r.date.slice(0,7)>=auj.slice(0,7)}),auj:auj});
      if(!reunions.length)throw new Error('vide');
      res.setHeader('Cache-Control','public, s-maxage=300, stale-while-revalidate=600');
      res.status(200).json({t:Date.now(),fed:F,reunions:reunions,zq:zq,calendrier:C.src,manque:manque});
      return;
    }
    if(q==='oblig'){
      const o=await oblig();
      if(!Object.keys(o.taux).length)throw new Error('vide');
      res.setHeader('Cache-Control','public, s-maxage=60, stale-while-revalidate=120');
      res.status(200).json({t:Date.now(),taux:o.taux,manque:o.manque});
      return;
    }
    if(q==='histo'){
      let p=(req&&req.query&&req.query.p)||'';
      if(!p){try{p=new URL(req.url||'/','http://local').searchParams.get('p')||''}catch(_){p=''}}
      p=HPER[String(p).toUpperCase()]?String(p).toUpperCase():'1A';
      const h=await histo(p);
      if(!h||!h.taux['10'].length)throw new Error('vide');
      res.setHeader('Cache-Control','public, s-maxage=10800, stale-while-revalidate=86400');
      res.status(200).json(Object.assign({t:Date.now(),p:p,src:'tresor'},h));
      return;
    }
    res.status(400).json({erreur:'q = fed, oblig, serie ou histo'});
  }catch(e){
    res.setHeader('Cache-Control','public, s-maxage=20');
    res.status(502).json({erreur:'Source indisponible'});
  }
};
// Pour les tests (outils/tests/mtrade.mjs) : le calcul et les lectures, sans réseau.
module.exports.fedwatch=fedwatch;
module.exports.fomcDates=fomcDates;
module.exports.mwLire=mwLire;
module.exports.tresorLire=tresorLire;
module.exports.histoLire=histoLire;
module.exports.mwUniteLire=mwUniteLire;
module.exports.FOMC_SECOURS=FOMC_SECOURS;
