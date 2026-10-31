// Les fonctions Vercel du Mode Trading (api/agenda.js, api/taux.js) sur des relevés réels, sans réseau.
// mt-releve.json : le calendrier Forex Factory de la semaine, la fourchette de la Fed (Fed de New York), quinze contrats
// fed funds (Yahoo), les rendements à 2, 10 et 30 ans (séries des graphiques de MarketWatch) et la courbe du Trésor —
// relevés le 12 octobre 2026 ; mt-fomc.htm : les panneaux 2026 et 2027 de la page officielle du FOMC.
import fs from 'fs';import zlib from 'zlib';import {createRequire} from 'module';
import {yahooChart,yahooSpark,marketwatch,UNITES_YAHOO} from './mtfab.mjs';
const ICI=new URL('.',import.meta.url).pathname;
const require=createRequire(import.meta.url);
export const RELEVE=JSON.parse(fs.readFileSync(ICI+'mt-releve.json','utf8'));
export const FOMC=fs.readFileSync(ICI+'mt-fomc.htm','utf8');
export const HEURE_RELEVE=Date.parse('2026-10-12T22:30:00Z');
const rep=(code,corps)=>({ok:code<300,status:code,json:async()=>JSON.parse(corps),text:async()=>corps});
/* Appelle une fonction Vercel comme Vercel le ferait, à l'heure du relevé ; sans = les sources qui ne répondent pas
   (ff, nyfed, fomc, mw, yahoo, tresor). Renvoie {st, corps, cache}. */
export async function api(fichier,query,sans){
  sans=sans||[];
  const f0=globalThis.fetch,n0=Date.now;
  globalThis.fetch=async(u)=>{u=String(u);
    const coupe=k=>sans.includes(k);
    if(/ff_calendar_thisweek/.test(u))return coupe('ff')?rep(503,'Service Unavailable'):rep(200,JSON.stringify(RELEVE.ff));
    if(/ff_calendar_nextweek/.test(u))return rep(404,'<html><body>404 Not Found</body></html>');
    if(/newyorkfed/.test(u))return coupe('nyfed')?rep(500,'{}'):rep(200,JSON.stringify(RELEVE.nyfed));
    if(/stlouisfed/.test(u))return rep(500,'');
    if(/fomccalendars/.test(u))return coupe('fomc')?rep(503,''):rep(200,FOMC);
    if(/michelangelo/.test(u))return coupe('mw')?rep(403,'Access Denied'):rep(200,JSON.stringify(RELEVE.mw));
    if(/treasury\.gov/.test(u))return coupe('tresor')?rep(503,''):rep(200,RELEVE.tresor);
    const m=/chart\/([^?]+)/.exec(u),s=m&&decodeURIComponent(m[1]);
    if(s&&RELEVE.yahoo[s]&&!coupe('yahoo'))return rep(200,JSON.stringify(RELEVE.yahoo[s]));
    return rep(404,'{"chart":{"result":null}}');
  };
  Date.now=()=>HEURE_RELEVE;
  const H={};let st=0,corps=null;
  try{
    // Un module neuf à chaque appel : ses mémoires (calendrier du FOMC, fourchette de la Fed) repartent de zéro.
    const ch=require.resolve('../../api/'+fichier);delete require.cache[ch];
    const mod=require(ch);
    await mod({query:query||{},url:'/api/'+fichier.replace(/\.js$/,'')},{setHeader:(k,v)=>{H[k]=v},status:c=>{st=c;return {json:o=>{corps=o}}}});
  }finally{globalThis.fetch=f0;Date.now=n0}
  return {st,corps,cache:H['Cache-Control']||''};
}
export const taux=()=>require('../../api/taux.js');

/* Les logos des entreprises et les cartes des autres marchés (api/marche q=logo, q=carte), sans réseau.
   pngPlein(w, h, rgb) : un PNG d'une couleur, sans bibliothèque (IHDR, IDAT zlib, IEND et leurs CRC32).
   apiMarche(query, sources) : appelle api/marche.js avec un fetch simulé — sources(url, options) rend {status, corps (Buffer,
   texte ou objet), entetes} ou une promesse (une source qui ne répond pas : elle attend options.signal) ; le module garde ses
   mémoires d'un appel à l'autre (_remettre les vide). Renvoie {st, H (les en-têtes), corps (le JSON), bin (l'image), vus (les URL
   demandées)}. */
const CRC_T=(()=>{const T=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;T[n]=c>>>0}return T})();
const crc32=b=>{let c=0xFFFFFFFF;for(const x of b)c=CRC_T[(c^x)&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0};
const blocPng=(t,d)=>{const L=Buffer.alloc(4);L.writeUInt32BE(d.length);const td=Buffer.concat([Buffer.from(t,'latin1'),d]);const C=Buffer.alloc(4);C.writeUInt32BE(crc32(td));return Buffer.concat([L,td,C])};
export function pngPlein(w,h,rgb=[255,255,255]){
  const ih=Buffer.alloc(13);ih.writeUInt32BE(w,0);ih.writeUInt32BE(h,4);ih[8]=8;ih[9]=2;
  const ligne=Buffer.alloc(1+w*3);for(let x=0;x<w;x++){ligne[1+x*3]=rgb[0];ligne[2+x*3]=rgb[1];ligne[3+x*3]=rgb[2]}
  return Buffer.concat([Buffer.from([0x89,0x50,0x4E,0x47,0x0D,0x0A,0x1A,0x0A]),blocPng('IHDR',ih),blocPng('IDAT',zlib.deflateSync(Buffer.concat(Array.from({length:h},()=>ligne)))),blocPng('IEND',Buffer.alloc(0))]);
}
export const marcheMod=()=>require('../../api/marche.js');
export async function apiMarche(query,sources){
  const f0=globalThis.fetch,vus=[];
  globalThis.fetch=async(u,o)=>{u=String(u);vus.push(u);
    const r=await sources(u,o||{});
    const c=r.corps==null?'':r.corps,b=Buffer.isBuffer(c)?c:Buffer.from(typeof c==='string'?c:JSON.stringify(c)),E=r.entetes||{};
    return {ok:r.status>=200&&r.status<300,status:r.status,headers:{get:k=>E[String(k).toLowerCase()]!=null?String(E[String(k).toLowerCase()]):null},
      arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.length),json:async()=>JSON.parse(b.toString('utf8')),text:async()=>b.toString('utf8')};
  };
  const H={};let st=0,corps=null,bin=null;
  try{
    await marcheMod()({query:query||{},url:'/api/marche?'+new URLSearchParams(query||{})},
      {setHeader:(k,v)=>{H[k]=v},status:c=>{st=c;return {json:o=>{corps=o},send:b=>{bin=b}}}});
  }finally{globalThis.fetch=f0}
  return {st,H,corps,bin,vus};
}
// Une source qui ne répond pas : elle attend que son délai (options.signal) la coupe. (Le délai d'AbortSignal.timeout ne retient
// pas Node : une minuterie à part le fait, et dit l'échec si rien ne coupe la source au bout de 15 s.)
export const muette=o=>new Promise((_,ko)=>{const s=o&&o.signal,garde=setTimeout(()=>ko(new Error('jamais coupée')),15000);
  const fin=()=>{clearTimeout(garde);ko(new Error('abort'))};if(!s)return;if(s.aborted)return fin();s.addEventListener('abort',fin)});

/* La bibliothèque du Mode Trading (api/serie.js, api/macro.js, api/marche.js ?q=ndx|resultats100, api/taux.js
   ?q=oblig|histo) sur des relevés réels du 13 octobre 2026 (mt-biblio.json) : Yahoo (graphiques et « spark »),
   MarketWatch (3 mois, 2, 5, 10, 30 ans), le Trésor (2025, 2026), Nasdaq (le Nasdaq 100, les résultats), la BLS (pages de
   données), DBnomics (BEA, Fed), le Census (zip réduits, au même format), le département du Travail (XML), le Michigan,
   la Fed de New York (Empire State, EFFR), CNN, le CBOE. sans = les sources muettes (yahoo, mw, tresor, nasdaq, bls,
   dbn, census, dol, umich, empire, cnn, effr, cboe). Les unités de temps des graphiques (5 min, 15 min, 1 h, 4 h, Jour,
   Semaine : les étendues que demande api/serie, UNITES_YAHOO, et les pas de MarketWatch avec ouverture, plus haut, plus
   bas) ne sont pas dans les relevés : leurs bougies sont fabriquées (mtfab.mjs), pour un symbole connu. */
export const BIB=JSON.parse(fs.readFileSync(ICI+'mt-biblio.json','utf8'));
export const HEURE_BIB=Date.parse('2026-10-13T03:30:00Z');
// Un symbole connu des relevés (ou de mtfab.mjs) : les autres sont introuvables, comme chez Yahoo.
const CONNUS=new Set([...Object.keys(BIB.yahoo).map(k=>k.split('|')[0]),...Object.values(BIB.spark).flatMap(x=>x.spark.result.map(r=>r.symbol)),
  'NQ=F','ES=F','YM=F','RTY=F','CL=F','GC=F','ZN=F','ZB=F','^NDX','^GSPC','NVDA','AAPL','TLT','^SOX','^VIX','^VXN','^TNX','^IRX','^FVX','^TYX','EURUSD=X','DX-Y.NYB','BTC-USD','ETH-USD','^GDAXI','^N225']);
const repB=(code,corps)=>({ok:code<300,status:code,json:async()=>JSON.parse(typeof corps==='string'?corps:corps.toString()),text:async()=>typeof corps==='string'?corps:corps.toString('latin1'),
  arrayBuffer:async()=>{const b=Buffer.isBuffer(corps)?corps:Buffer.from(corps);return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)}});
// Un « spark » relevé, sinon un graphique relevé du même symbole (ses clôtures) ; un graphique relevé, sinon un « spark » (ses clôtures en bougies plates).
function sparkUn(s){
  for(const k of Object.keys(BIB.spark)){const r=BIB.spark[k].spark.result.find(x=>x.symbol===s&&x.response&&x.response[0]&&x.response[0].timestamp&&x.response[0].timestamp.length);if(r)return r}
  const k=Object.keys(BIB.yahoo).find(x=>x.split('|')[0]===s);if(!k)return null;
  const g=BIB.yahoo[k].chart.result[0];return {symbol:s,response:[{meta:g.meta,timestamp:g.timestamp,indicators:{quote:[{close:g.indicators.quote[0].close}]}}]};
}
function sparkDe(syms){return {spark:{result:syms.map(sparkUn).filter(Boolean),error:null}}}
function grapheDe(s,rg){
  const k=Object.keys(BIB.yahoo).find(x=>x.split('|')[0]===s&&x.includes('range='+rg))||Object.keys(BIB.yahoo).find(x=>x.split('|')[0]===s);
  if(k)return BIB.yahoo[k];
  const sp=sparkUn(s);if(!sp)return null;const r=sp.response[0],c=r.indicators.quote[0].close;
  return {chart:{result:[{meta:r.meta,timestamp:r.timestamp,indicators:{quote:[{open:c,high:c,low:c,close:c}]}}],error:null}};
}
export async function apiBib(fichier,query,sans,heure){
  sans=sans||[];
  const f0=globalThis.fetch,n0=Date.now;
  const maint=heure||HEURE_BIB,ri=q=>{const rg=(/range=([^&]+)/.exec(q)||[])[1],iv=(/interval=([^&]+)/.exec(q)||[])[1];return {rg,iv,uni:UNITES_YAHOO.includes(rg+'|'+iv)}};
  globalThis.fetch=async(u,o)=>{u=String(u);const coupe=k=>sans.includes(k);
    if(/finance\.yahoo\.com\/v7\/finance\/spark/.test(u)){if(coupe('yahoo'))return repB(503,'{}');const s=decodeURIComponent(/symbols=([^&]+)/.exec(u)[1]).split(','),R=ri(u);
      return repB(200,JSON.stringify(R.uni?yahooSpark(s.filter(x=>CONNUS.has(x)),R.rg,R.iv,maint):sparkDe(s)))}
    const ch=/finance\.yahoo\.com\/v8\/finance\/chart\/([^?]+)\?(.*)$/.exec(u);
    if(ch){if(coupe('yahoo'))return repB(503,'{}');const s=decodeURIComponent(ch[1]),R=ri(ch[2]);
      const g=R.uni?(CONNUS.has(s)?yahooChart(s,R.rg,R.iv,maint):null):grapheDe(s,R.rg);
      return g?repB(200,JSON.stringify(g)):repB(404,'{"chart":{"result":null,"error":{"code":"Not Found","description":"No data found, symbol may be delisted"}}}')}
    if(/michelangelo/.test(u)){if(coupe('mw'))return repB(403,'Access Denied');
      let q=null;try{q=JSON.parse(decodeURIComponent(/json=([^&]+)/.exec(u)[1]))}catch(_){}
      const uni=q&&q.Series&&q.Series[0]&&(q.Series[0].DataTypes||[]).includes('Open');
      return repB(200,JSON.stringify(uni?marketwatch(q,maint):BIB.mw))}
    if(/treasury\.gov/.test(u)){const a=/\/(\d{4})\/all/.exec(u)[1];return coupe('tresor')||!BIB.tresor[a]?repB(404,''):repB(200,BIB.tresor[a])}
    if(/api\.nasdaq\.com\/api\/quote\/list-type\/nasdaq100/.test(u))return coupe('nasdaq')?repB(503,''):repB(200,JSON.stringify(BIB.ndx));
    if(/api\.nasdaq\.com\/api\/calendar\/earnings/.test(u)){const d=/date=([\d-]+)/.exec(u)[1];return coupe('nasdaq')?repB(503,''):repB(200,JSON.stringify(BIB.earn[d]||{data:{rows:[]}}))}
    if(/data\.bls\.gov\/timeseries\//.test(u)){const id=/timeseries\/([A-Z0-9]+)/.exec(u)[1];return coupe('bls')||!BIB.bls[id]?repB(503,''):repB(200,BIB.bls[id])}
    if(/api\.bls\.gov/.test(u))return repB(200,'{"status":"REQUEST_NOT_PROCESSED","Results":{}}');
    if(/api\.db\.nomics\.world\/v22\/series\//.test(u)){const id=/series\/(.+?)\?/.exec(u)[1];return coupe('dbn')||!BIB.dbn[id]?repB(503,''):repB(200,JSON.stringify(BIB.dbn[id]))}
    if(/census\.gov\/econ_getzippedfile/.test(u)){const p=/programCode=(\w+)/.exec(u)[1];return coupe('census')||!BIB.census[p]?repB(400,''):repB(200,Buffer.from(BIB.census[p],'base64'))}
    if(/oui\.doleta\.gov/.test(u))return coupe('dol')||!o||o.method!=='POST'?repB(503,''):repB(200,BIB.dol);
    if(/umich\.edu/.test(u))return coupe('umich')?repB(503,''):repB(200,BIB.umich);
    if(/newyorkfed\.org\/medialibrary\/media\/survey\/empire/.test(u))return coupe('empire')?repB(503,''):repB(200,BIB.empire);
    if(/newyorkfed\.org\/api\/rates\/unsecured\/effr\/last\/300/.test(u))return coupe('effr')?repB(503,''):repB(200,JSON.stringify(BIB.effr));
    if(/dataviz\.cnn\.io/.test(u))return coupe('cnn')?repB(503,''):repB(200,JSON.stringify(BIB.cnn));
    if(/cdn\.cboe\.com\/data\/us\/options\/market_statistics\/daily\//.test(u)){const d=/daily\/([\d-]+)_daily/.exec(u)[1];return coupe('cboe')||!BIB.cboe[d]?repB(403,''):repB(200,JSON.stringify(BIB.cboe[d]))}
    return repB(404,'{}');
  };
  Date.now=()=>heure||HEURE_BIB;
  const H={};let st=0,corps=null;
  try{
    const ch=require.resolve('../../api/'+fichier);delete require.cache[ch];
    const mod=require(ch);
    await mod({query:query||{},url:'/api/'+fichier.replace(/\.js$/,'')+'?'+new URLSearchParams(query||{})},{setHeader:(k,v)=>{H[k]=v},status:c=>{st=c;return {json:o=>{corps=o}}}});
  }finally{globalThis.fetch=f0;Date.now=n0}
  return {st,corps,cache:H['Cache-Control']||''};
}
