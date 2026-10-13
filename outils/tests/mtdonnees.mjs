// Les fonctions Vercel du Mode Trading (api/agenda.js, api/taux.js) sur des relevés réels, sans réseau.
// mt-releve.json : le calendrier Forex Factory de la semaine, la fourchette de la Fed (Fed de New York), quinze contrats
// fed funds (Yahoo), les rendements à 2, 10 et 30 ans (séries des graphiques de MarketWatch) et la courbe du Trésor —
// relevés le 12 octobre 2026 ; mt-fomc.htm : les panneaux 2026 et 2027 de la page officielle du FOMC.
import fs from 'fs';import {createRequire} from 'module';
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
