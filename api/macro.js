/* Les séries macroéconomiques et les statistiques de marché de la bibliothèque du Mode Trading.

   GET /api/macro?id=cpi             → {t, id, f, src, pts:[[période, valeur]…], aux?, extra?}
   GET /api/macro?l=cpi,ppi,nfp      → {t, series:{cpi:{…}, …}, manque:[…]}     (12 séries au plus)
   f = fréquence : M (mois, « 2026-08 »), Q (trimestre, « 2026-Q2 »), W (semaine, « 2026-10-03 »), D (jour). Les valeurs
   sont brutes (un indice de prix, un niveau d'emploi) : la page en tire la variation sur un mois, sur un an.

   Sources, toutes publiques et sans clé :
     · la BLS (inflation, emploi) : les pages de données de data.bls.gov (tableau année × mois, quinze ans) ; sinon
       l'API publique v1 de la BLS (sans clé, quota quotidien par adresse) ;
     · DBnomics (api.db.nomics.world, agrégateur ouvert) : la BEA (PCE, PIB, revenus), la Fed (production industrielle,
       utilisation des capacités, M2, bilan de la Fed) ;
     · le Census (ventes au détail, mises en chantier, permis, ventes de logements neufs) : les fichiers complets publiés
       par le Census (zip « econ_getzippedfile ») ;
     · le département du Travail (inscriptions au chômage, chaque jeudi) : le rapport national en XML ;
     · l'université du Michigan (confiance des consommateurs, CSV public) ; la Fed de New York (enquête Empire State,
       CSV public ; le taux effectif des fed funds, API publique) ;
     · le CBOE (ratio put / call du jour, fichiers publics de son site — non documentés) ; CNN (indice Peur et avidité,
       données de sa page — non documentées : vérifier leurs conditions avant d'ouvrir à tous).
   L'ISM n'est pas repris : ses chiffres ne sont pas publics (DBnomics s'arrête à fin 2025) ; l'enquête Empire State de la
   Fed de New York le remplace. Une source muette ne fait tomber que sa série (manque) ; 502 si rien ne répond. */
const zlib=require('zlib');
const UA={'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36','Accept':'application/json, text/html, text/csv, */*'};
const FMT=new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'});
function dateNY(ms){return FMT.format(new Date(ms))}
function num(v){const n=typeof v==='number'?v:parseFloat(String(v==null?'':v).replace(/,/g,''));return isFinite(n)?n:null}
async function lire(u,o){
  const r=await fetch(u,Object.assign({headers:UA,signal:AbortSignal.timeout(9000)},o||{}));
  if(!r.ok)throw new Error('statut '+r.status);
  return r;
}
const texte=async function(u,o){return (await lire(u,o)).text()};
const MOIS={jan:1,feb:2,mar:3,apr:4,may:5,jun:6,jul:7,aug:8,sep:9,oct:10,nov:11,dec:12,january:1,february:2,march:3,april:4,june:6,july:7,august:8,september:9,october:10,november:11,december:12};
const deux=function(n){return String(n).padStart(2,'0')};

/* ── Le catalogue côté serveur : où lire chaque série ── */
const M={
  // Inflation
  cpi:{bls:'CUSR0000SA0'},cpic:{bls:'CUSR0000SA0L1E'},ppi:{bls:'WPSFD4'},ppic:{bls:'WPSFD49104'},imp:{bls:'EIUIR'},
  pce:{dbn:'BEA/NIPA-T20804/DPCERG-M'},pcec:{dbn:'BEA/NIPA-T20804/DPCCRG-M'},
  // Emploi
  nfp:{bls:'CES0000000001'},chomage:{bls:'LNS14000000'},salaires:{bls:'CES0500000003'},jolts:{bls:'JTS000000000000000JOL'},particip:{bls:'LNS11300000'},
  inscrits:{dol:'InitialClaims'},inscritsc:{dol:'ContinuedClaims'},
  // Croissance
  pib:{dbn:'BEA/NIPA-T10101/A191RL-Q'},revenu:{dbn:'BEA/NIPA-T20600/A065RC-M'},conso:{dbn:'BEA/NIPA-T20600/DPCERC-M'},epargne:{dbn:'BEA/NIPA-T20600/A072RC-M'},
  ventes:{census:['MARTS','44X72','SM']},ventesx:{census:['MARTS','44Y72','SM']},
  ip:{dbn:'FED/G17_IP_MAJOR_INDUSTRY_GROUPS/IP.B50001.S'},capu:{dbn:'FED/G17_CAPUTL/CAPUTL.B50001.S'},
  // Immobilier
  mises:{census:['RESCONST','ASTARTS','TOTAL']},permis:{census:['RESCONST','APERMITS','TOTAL']},neufs:{census:['RESSALES','ASOLD','TOTAL']},prixneufs:{census:['RESSALES','SOLD','MEDIAN']},
  // Confiance
  michigan:{umich:1},empire:{empire:'GACDISA'},
  // La Fed et la monnaie
  effr:{effr:1},m2:{dbn:'FED/H6_H6_M2/M2.M'},bilan:{dbn:'FED/H41/RESPPMA_N.WW'},
  // Le sentiment
  pc:{cboe:1},fg:{cnn:1}
};

/* ── La BLS : la page de données (un tableau année × mois), sinon l'API v1 ── */
function blsLire(h){
  const i=String(h||'').search(/<table[^>]*id="table0"/i);if(i<0)return [];
  const t=h.slice(i,h.indexOf('</TABLE>',i)>0?h.indexOf('</TABLE>',i):h.toLowerCase().indexOf('</table>',i));
  const rows=t.match(/<tr[^>]*>[\s\S]*?<\/tr>/gi)||[];
  let tete=null;const out=[];
  rows.forEach(function(r){
    const c=(r.match(/<t[hd][^>]*>[\s\S]*?<\/t[hd]>/gi)||[]).map(function(x){return x.replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' ').trim()});
    if(!c.length)return;
    if(/^year$/i.test(c[0])){tete=c;return}
    if(!tete||!/^\d{4}$/.test(c[0]))return;
    c.slice(1).forEach(function(v,k){
      const col=String(tete[k+1]||'').toLowerCase(),m=MOIS[col.slice(0,3)],q=/^qtr(\d)$/.exec(col);
      const n=parseFloat(v);if(!isFinite(n))return;
      if(m&&col.length===3)out.push([c[0]+'-'+deux(m),n]);
      else if(q)out.push([c[0]+'-Q'+q[1],n]);
    });
  });
  return out.sort(function(a,b){return a[0]<b[0]?-1:1});
}
function blsApiLire(j){
  const s=j&&j.Results&&j.Results.series&&j.Results.series[0];if(!s||!Array.isArray(s.data))return [];
  return s.data.map(function(d){const m=/^M(\d\d)$/.exec(d.period),q=/^Q0?(\d)$/.exec(d.period),v=num(d.value);
    return v==null?null:m&&m[1]!=='13'?[d.year+'-'+m[1],v]:q?[d.year+'-Q'+q[1],v]:null}).filter(Boolean).sort(function(a,b){return a[0]<b[0]?-1:1});
}
async function bls(id){
  const a=+dateNY(Date.now()).slice(0,4);
  try{const P=blsLire(await texte('https://data.bls.gov/timeseries/'+id+'?output_view=data&include_graphs=false&from_year='+(a-14)+'&to_year='+a));if(P.length>=12)return {pts:P,src:'bls'}}catch(_){}
  const P=blsApiLire(JSON.parse(await texte('https://api.bls.gov/publicAPI/v1/timeseries/data/'+id)));
  if(!P.length)throw new Error('vide');
  return {pts:P,src:'bls-api'};
}

/* ── DBnomics ── */
function dbnLire(j){
  const s=j&&j.series&&j.series.docs&&j.series.docs[0];if(!s||!Array.isArray(s.period))return null;
  const fr=String(s['@frequency']||''),f=/quarter/.test(fr)?'Q':/week/.test(fr)?'W':/daily|business/.test(fr)?'D':'M',P=[];
  s.period.forEach(function(p,i){const v=num(s.value[i]);if(v==null)return;
    let d=String(p);if(f==='M'&&/^\d{4}-\d{2}-\d{2}$/.test(d))d=d.slice(0,7);
    P.push([d,v])});
  return P.length?{f:f,pts:P}:null;
}
async function dbn(id){
  const r=dbnLire(JSON.parse(await texte('https://api.db.nomics.world/v22/series/'+id+'?observations=1&format=json&metadata=false')));
  if(!r)throw new Error('vide');
  return {f:r.f,pts:r.pts.slice(-260),src:'dbnomics:'+id.split('/')[0].toLowerCase()};
}

/* ── Le Census : un zip, un CSV en sections (catégories, types, géographie, périodes, données) ── */
function dezip(buf){
  // Le répertoire central (à la fin) donne la taille et la place de chaque fichier.
  let e=-1;for(let i=buf.length-22;i>=Math.max(0,buf.length-70000);i--)if(buf.readUInt32LE(i)===0x06054b50){e=i;break}
  if(e<0)throw new Error('zip');
  const n=buf.readUInt16LE(e+10);let p=buf.readUInt32LE(e+16);
  for(let k=0;k<n;k++){
    if(buf.readUInt32LE(p)!==0x02014b50)break;
    const meth=buf.readUInt16LE(p+10),cs=buf.readUInt32LE(p+20),nl=buf.readUInt16LE(p+28),xl=buf.readUInt16LE(p+30),cl=buf.readUInt16LE(p+32),lo=buf.readUInt32LE(p+42);
    const nom=buf.slice(p+46,p+46+nl).toString('latin1');p+=46+nl+xl+cl;
    if(!/\.csv$/i.test(nom))continue;
    const d0=lo+30+buf.readUInt16LE(lo+26)+buf.readUInt16LE(lo+28),d=buf.slice(d0,d0+cs);
    return (meth===8?zlib.inflateRawSync(d):d).toString('latin1');
  }
  throw new Error('csv');
}
function censusLire(csv,cat,dt){
  const S={};let sec=null,tete=null;
  String(csv||'').split(/\r?\n/).forEach(function(l){
    if(/^[A-Z][A-Z ]+$/.test(l.trim())){sec=l.trim();tete=null;S[sec]=[];return}
    if(!sec||!l.trim())return;
    if(!tete){tete=l.split(',');return}
    if(sec!=='DATA'&&sec!=='TIME PERIODS'&&sec!=='CATEGORIES'&&sec!=='DATA TYPES'&&sec!=='GEO LEVELS')return;
    S[sec].push(l.split(','));
  });
  const idx=function(s,code){const r=(S[s]||[]).find(function(x){return x[1]===code});return r?r[0]:null};
  const ci=idx('CATEGORIES',cat),di=idx('DATA TYPES',dt),gi=idx('GEO LEVELS','US');
  if(!ci||!di||!gi)return [];
  const per={};(S['TIME PERIODS']||[]).forEach(function(x){const m=/^([A-Za-z]{3})-(\d{4})$/.exec(x[1]);if(m)per[x[0]]=m[2]+'-'+deux(MOIS[m[1].toLowerCase()])});
  const V={adj:{},brut:{}};
  (S.DATA||[]).forEach(function(x){if(x[1]!==ci||x[2]!==di||x[3]!=='0'||x[4]!==gi||!per[x[0]])return;const v=num(x[6]);if(v==null)return;V[x[5]==='1'?'adj':'brut'][per[x[0]]]=v});
  const src=Object.keys(V.adj).length?V.adj:V.brut;
  return Object.keys(src).sort().map(function(k){return [k,src[k]]});
}
var CENSUS={};
async function census(prog,cat,dt){
  let c=CENSUS[prog];
  if(!c||Date.now()-c.lu>3*3600e3){
    const r=await lire('https://www.census.gov/econ_getzippedfile/?programCode='+prog);
    c={lu:Date.now(),csv:dezip(Buffer.from(await r.arrayBuffer()))};CENSUS[prog]=c;
  }
  const P=censusLire(c.csv,cat,dt);
  if(!P.length)throw new Error('vide');
  return {pts:P.slice(-240),src:'census'};
}

/* ── Le département du Travail : le rapport national des inscriptions au chômage (XML) ── */
function dolLire(x,k){
  const out=[],aux=[];
  (String(x||'').match(/<week>[\s\S]*?<\/week>/g)||[]).forEach(function(w){
    const d=/<weekEnded>(\d\d)\/(\d\d)\/(\d{4})<\/weekEnded>/.exec(w),b=new RegExp('<'+k+'>([\\s\\S]*?)</'+k+'>').exec(w);if(!d||!b)return;
    const sa=num((/<SA>([^<]*)<\/SA>/.exec(b[1])||[])[1]),s4=num((/<SA4WK>([^<]*)<\/SA4WK>/.exec(b[1])||[])[1]);
    if(sa==null)return;const iso=d[3]+'-'+d[1]+'-'+d[2];out.push([iso,sa]);if(s4!=null)aux.push([iso,s4]);
  });
  return {pts:out,aux:aux};
}
var DOL=null;
async function dol(k){
  if(!DOL||Date.now()-DOL.lu>3*3600e3){
    const a=+dateNY(Date.now()).slice(0,4);
    DOL={lu:Date.now(),x:await texte('https://oui.doleta.gov/unemploy/wkclaims/report.asp',{method:'POST',headers:Object.assign({'Content-Type':'application/x-www-form-urlencoded'},UA),
      body:'level=us&final_yr='+(a+1)+'&strtdate='+(a-4)+'&enddate='+a+'&filetype=xml&submit=Submit'})};
  }
  const r=dolLire(DOL.x,k);if(!r.pts.length)throw new Error('vide');
  return {f:'W',pts:r.pts,aux:{'Moyenne sur 4 semaines':r.aux},src:'dol'};
}

/* ── L'université du Michigan, la Fed de New York ── */
function umichLire(csv){
  return String(csv||'').trim().split(/\r?\n/).slice(1).map(function(l){const c=l.split(','),m=MOIS[String(c[0]).trim().toLowerCase()],v=num(c[2]);
    return m&&/^\d{4}$/.test(String(c[1]).trim())&&v!=null?[String(c[1]).trim()+'-'+deux(m),v]:null}).filter(Boolean).sort(function(a,b){return a[0]<b[0]?-1:1});
}
function empireLire(csv,col){
  const L=String(csv||'').trim().split(/\r?\n/),t=L[0].split(','),k=t.indexOf(col);if(k<0)return [];
  return L.slice(1).map(function(l){const c=l.split(','),v=num(c[k]);return /^\d{4}-\d{2}/.test(c[0])&&v!=null?[c[0].slice(0,7),v]:null}).filter(Boolean).sort(function(a,b){return a[0]<b[0]?-1:1});
}
function effrLire(j){
  const R=(j&&j.refRates)||[];
  const P=R.map(function(x){const v=num(x.percentRate);return x.effectiveDate&&v!=null?[x.effectiveDate,v]:null}).filter(Boolean).sort(function(a,b){return a[0]<b[0]?-1:1});
  const der=R.slice().sort(function(a,b){return a.effectiveDate<b.effectiveDate?1:-1})[0];
  return {pts:P,extra:der?{bas:num(der.targetRateFrom),haut:num(der.targetRateTo)}:null};
}

/* ── Le CBOE : le ratio put / call de chaque séance (un fichier par jour) ── */
function cboeLire(j){
  const R={};((j&&j.ratios)||[]).forEach(function(r){R[r.name]=num(r.value)});
  return {total:R['TOTAL PUT/CALL RATIO'],actions:R['EQUITY PUT/CALL RATIO'],indices:R['INDEX PUT/CALL RATIO'],spx:R['SPX + SPXW PUT/CALL RATIO']};
}
async function cboe(){
  const J=[];let d=Date.now();
  while(J.length<24){const iso=dateNY(d),w=new Date(iso+'T12:00:00Z').getUTCDay();if(w>0&&w<6)J.push(iso);d-=864e5}
  const R=await Promise.all(J.map(function(iso){return lire('https://cdn.cboe.com/data/us/options/market_statistics/daily/'+iso+'_daily_options').then(function(r){return r.json()}).then(function(j){return [iso,cboeLire(j)]}).catch(function(){return null})}));
  const ok=R.filter(function(x){return x&&x[1].total!=null}).sort(function(a,b){return a[0]<b[0]?-1:1});
  if(!ok.length)throw new Error('vide');
  return {f:'D',pts:ok.map(function(x){return [x[0],x[1].total]}),aux:{'Actions':ok.map(function(x){return [x[0],x[1].actions]}),'Indices':ok.map(function(x){return [x[0],x[1].indices]})},src:'cboe'};
}

/* ── CNN : l'indice Peur et avidité (0 – 100) et ses sept composantes ── */
const FG={market_momentum_sp500:'Élan du S&P 500',stock_price_strength:'Plus hauts / plus bas',stock_price_breadth:'Volume des hausses',put_call_options:'Ratio put / call',
  market_volatility_vix:'Volatilité (VIX)',junk_bond_demand:'Demande d’obligations à risque',safe_haven_demand:'Demande de valeurs refuges'};
function cnnLire(j){
  const F=j&&j.fear_and_greed,H=(j&&j.fear_and_greed_historical&&j.fear_and_greed_historical.data)||[];
  if(!F||num(F.score)==null)return null;
  const P=[],vu={};H.forEach(function(x){const v=num(x.y);if(v==null||!x.x)return;const d=new Date(x.x).toISOString().slice(0,10);vu[d]=v});
  Object.keys(vu).sort().forEach(function(d){P.push([d,Math.round(vu[d]*10)/10])});
  const comp=Object.keys(FG).map(function(k){const c=j[k];return c&&num(c.score)!=null?{k:k,nom:FG[k],score:Math.round(c.score),note:c.rating||''}:null}).filter(Boolean);
  return {f:'D',pts:P,extra:{score:Math.round(F.score*10)/10,note:F.rating||'',veille:num(F.previous_close),semaine:num(F.previous_1_week),mois:num(F.previous_1_month),an:num(F.previous_1_year),comp:comp},src:'cnn'};
}

/* ── Une série, avec une petite mémoire (une heure) ── */
var MEM={};
async function serie(id){
  const S=M[id];if(!S)throw new Error('inconnue');
  const m=MEM[id];if(m&&Date.now()-m.lu<3600e3)return m.v;
  let v;
  if(S.bls)v=Object.assign({f:'M'},await bls(S.bls));
  else if(S.dbn)v=await dbn(S.dbn);
  else if(S.census)v=Object.assign({f:'M'},await census(S.census[0],S.census[1],S.census[2]));
  else if(S.dol)v=await dol(S.dol);
  else if(S.umich)v={f:'M',pts:umichLire(await texte('https://www.sca.isr.umich.edu/files/tbmics.csv')).slice(-240),src:'umich'};
  else if(S.empire)v={f:'M',pts:empireLire(await texte('https://www.newyorkfed.org/medialibrary/media/survey/empire/data/esms_seasonallyadjusted_diffusion.csv'),S.empire).slice(-240),src:'nyfed'};
  else if(S.effr)v=Object.assign({f:'D',src:'nyfed'},effrLire(JSON.parse(await texte('https://markets.newyorkfed.org/api/rates/unsecured/effr/last/300.json'))));
  else if(S.cboe)v=await cboe();
  else if(S.cnn)v=cnnLire(JSON.parse(await texte('https://production.dataviz.cnn.io/index/fearandgreed/graphdata')));
  if(!v||!v.pts||!v.pts.length)throw new Error('vide');
  v=Object.assign({id:id},v);
  MEM[id]={lu:Date.now(),v:v};
  return v;
}
// Le cache du CDN suit le rythme de la série : un mois ou un trimestre se relit toutes les 6 h, une semaine toutes les 3 h, un jour toutes les heures.
function age(v){return !v?600:v.f==='D'?3600:v.f==='W'?10800:21600}
function param(req,k){
  let v=req&&req.query&&req.query[k];
  if(v==null){try{v=new URL(req.url||'/','http://local').searchParams.get(k)}catch(_){v=null}}
  return v==null?'':String(v);
}
module.exports=async function(req,res){
  res.setHeader('Access-Control-Allow-Origin','*');
  const id=param(req,'id'),l=param(req,'l');
  try{
    if(l){
      const L=l.split(',').map(function(x){return x.trim()}).filter(function(x,i,a){return x&&a.indexOf(x)===i});
      if(!L.length||L.length>12||!L.every(function(x){return M[x]})){res.status(400).json({erreur:'12 séries connues au plus',connues:Object.keys(M)});return}
      const R=await Promise.all(L.map(function(x){return serie(x).catch(function(){return null})})),out={},manque=[];
      L.forEach(function(x,i){if(R[i])out[x]=R[i];else manque.push(x)});
      if(!Object.keys(out).length)throw new Error('vide');
      res.setHeader('Cache-Control','public, s-maxage='+Math.min.apply(null,R.filter(Boolean).map(age).concat(manque.length?[600]:[]))+', stale-while-revalidate=86400');
      res.status(200).json({t:Date.now(),series:out,manque:manque});
      return;
    }
    if(!M[id]){res.status(400).json({erreur:'Série inconnue',connues:Object.keys(M)});return}
    const v=await serie(id);
    res.setHeader('Cache-Control','public, s-maxage='+age(v)+', stale-while-revalidate=86400');
    res.status(200).json(Object.assign({t:Date.now()},v));
  }catch(e){
    res.setHeader('Cache-Control','public, s-maxage=60');
    res.status(502).json({erreur:'Source indisponible'});
  }
};
// Pour les tests (outils/tests/mtbiblio.mjs) : les lectures, sans réseau.
Object.assign(module.exports,{M:M,blsLire:blsLire,blsApiLire:blsApiLire,dbnLire:dbnLire,dezip:dezip,censusLire:censusLire,dolLire:dolLire,umichLire:umichLire,empireLire:empireLire,
  effrLire:effrLire,cboeLire:cboeLire,cnnLire:cnnLire});
