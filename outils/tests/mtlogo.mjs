// Les logos des entreprises et les cartes thermiques des autres marchés du Mode Trading (api/marche q=logo et q=carte), sans
// réseau : les sources sont simulées (fetch), à la forme exacte de leurs réponses — des PNG fabriqués (mtdonnees.mjs, pngPlein)
// pour les banques d'images et l'icône d'un site, le « spark » et le graphe v8 de Yahoo pour les cours.
//   node mtlogo.mjs
import {pngPlein,apiMarche,marcheMod,muette} from './mtdonnees.mjs';
let ok=0,ko=0;const t=(nom,v,det)=>{if(v){ok++;console.log('✓',nom)}else{ko++;console.log('✗',nom,det!==undefined?'— '+JSON.stringify(det).slice(0,400):'')}};
const M=marcheMod();
const png=(w,c)=>({status:200,corps:pngPlein(w,w,c||[118,185,0]),entetes:{'content-type':'image/png'}});
const r404={status:404,corps:'Not Found'},r503={status:503,corps:''};

// ══════════ Les logos (q=logo) ══════════
const DEF=pngPlein(100,100,[200,200,200]);   // l'image « par défaut » de la première banque (un symbole qu'elle ne connaît pas)
const jpeg=n=>{const b=Buffer.alloc(n,7);b[0]=0xFF;b[1]=0xD8;b[2]=0xFF;b[3]=0xE0;return b};
const webp=n=>{const b=Buffer.alloc(n,9);b.write('RIFF',0,'latin1');b.writeUInt32LE(n-8,4);b.write('WEBP',8,'latin1');return b};
const fmp=s=>new RegExp('financialmodelingprep\\.com/image-stock/'+s.replace(/\./g,'\\.')+'\\.png'),pq=s=>new RegExp('parqet\\.com/logos/symbol/'+s.replace(/\./g,'\\.')+'\\?');
const ic=d=>new RegExp('google\\.com/s2/favicons\\?domain='+d.replace(/\./g,'\\.')+'&');
function sources(u,o){
  if(/ZZQXJ9|zzqxj9/.test(u))return /financialmodelingprep/.test(u)?{status:200,corps:DEF}:r404;
  if(fmp('NVDA').test(u))return png(120);
  if(fmp('GOOGL').test(u))return png(64,[66,133,244]);
  if(fmp('TINY').test(u))return png(16);
  if(fmp('HTML').test(u))return {status:200,corps:'<html><body>not found</body></html>'.repeat(30),entetes:{'content-type':'image/png'}};
  if(fmp('SVGX').test(u))return {status:200,corps:'<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'.repeat(10),entetes:{'content-type':'image/svg+xml'}};
  if(fmp('GROS').test(u))return {status:200,corps:pngPlein(64,64),entetes:{'content-length':String(500*1024)}};
  if(fmp('JPG').test(u))return {status:200,corps:jpeg(2400)};
  if(fmp('JPGMINI').test(u))return {status:200,corps:jpeg(300)};
  if(fmp('WEBP').test(u))return {status:200,corps:webp(1800)};
  if(fmp('DEFO').test(u))return {status:200,corps:DEF};
  if(pq('DEFO').test(u))return png(80,[10,10,10]);
  if(fmp('PANNE').test(u)||pq('PANNE').test(u))return r503;
  if(pq('MIXTE').test(u))return r503;
  if(fmp('LENT').test(u))return muette(o);
  if(pq('LENT').test(u))return png(72,[1,2,3]);
  if(ic('spacex.com').test(u))return png(128,[0,0,0]);
  if(ic('samsung.com').test(u))return png(96,[20,40,160]);
  if(/img\.logo\.dev\/ticker\/AAPL\?/.test(u))return png(128,[0,0,0]);
  return r404;
};
const logo=(s,src)=>apiMarche({q:'logo',s,v:'1'},src||sources);
let r=await logo('nvda');
t('NVDA : le PNG de 120 px de la première banque, servi par Minotor (200, image/png)',r.st===200&&r.H['Content-Type']==='image/png'&&r.bin&&M.dims(r.bin).w===120,{st:r.st,H:r.H});
t('… gardé 7 jours au navigateur et 30 jours au CDN, nosniff, CSP sandbox, ouvert à tous (ACAO *)',/max-age=604800/.test(r.H['Cache-Control'])&&/s-maxage=2592000/.test(r.H['Cache-Control'])
  &&r.H['X-Content-Type-Options']==='nosniff'&&r.H['Content-Security-Policy']==="default-src 'none'; sandbox"&&r.H['Access-Control-Allow-Origin']==='*',r.H);
r=await logo('GOOG');
t('GOOG demande le logo de GOOGL (Alphabet n’a qu’un logo)',r.st===200&&r.vus.some(u=>fmp('GOOGL').test(u))&&!r.vus.some(u=>/\/GOOG\.png/.test(u)),r.vus);
r=await logo('TINY');t('un PNG de 16 px est refusé → 404, gardé 7 jours au CDN (le monogramme s’affiche)',r.st===404&&/s-maxage=604800/.test(r.H['Cache-Control'])&&r.corps&&r.corps.erreur==='Logo introuvable',{st:r.st,H:r.H});
r=await logo('HTML');t('une page HTML en 200 est refusée (reconnue à ses premiers octets, pas à l’en-tête)',r.st===404);
r=await logo('SVGX');t('un SVG est refusé (il pourrait porter un script, servi depuis notre domaine)',r.st===404&&!r.bin);
r=await logo('GROS');t('plus de 400 Ko (content-length) : refusé',r.st===404);
r=await logo('JPG');t('un JPEG est reconnu à ses octets (FF D8 FF)',r.st===200&&r.H['Content-Type']==='image/jpeg');
r=await logo('JPGMINI');t('un JPEG de moins de 600 octets est refusé',r.st===404);
r=await logo('WEBP');t('un WebP est reconnu à ses octets (RIFF … WEBP)',r.st===200&&r.H['Content-Type']==='image/webp');
t('la sorte d’une image : PNG, JPEG, WebP, rien d’autre',M.sorte(pngPlein(40,40))==='image/png'&&M.sorte(jpeg(900))==='image/jpeg'&&M.sorte(webp(900))==='image/webp'&&M.sorte(Buffer.from('<svg></svg>'.repeat(4)))===null);
r=await logo('DEFO');t('l’image par défaut de la première banque est reconnue à son empreinte : la deuxième sert',r.st===200&&M.dims(r.bin).w===80,{st:r.st});
r=await logo('SPCX');t('SPCX (absente des banques) : l’icône de son site (spacex.com)',r.st===200&&M.dims(r.bin).w===128&&r.vus.some(u=>ic('spacex.com').test(u)),r.vus);
r=await logo('005930.ks');t('une valeur de Séoul (005930.KS, le suffixe de la place accepté) : l’icône de son site, lue dans la table du Kospi',r.st===200&&M.dims(r.bin).w===96&&M.LOGO_DOM['005930.KS']==='samsung.com',{st:r.st,vus:r.vus});
r=await logo('PANNE');t('toutes les sources en panne → 502, gardé 5 min (on réessaiera bientôt)',r.st===502&&/s-maxage=300/.test(r.H['Cache-Control'])&&r.corps.erreur==='Source indisponible',{st:r.st,H:r.H});
r=await logo('MIXTE');t('une source introuvable et l’autre en panne → 502 (pas un « introuvable » d’une semaine)',r.st===502);
r=await logo('ZZQ1');t('aucune source n’a de logo → 404',r.st===404);
for(const s of ['','../../etc','<script>','AAAAAAAAAAAAAAAAAAAA']){r=await logo(s);t('symbole invalide « '+s.slice(0,12)+' » → 400',r.st===400&&r.corps.erreur==='Symbole invalide',r.st)}
let n0=0;r=await logo('NVDA');n0=r.vus.length;t('en mémoire : NVDA ne redemande rien',r.st===200&&n0===0,r.vus);
const t0=Date.now();r=await logo('LENT');const dt=Date.now()-t0;
t('une source qui ne répond pas est coupée au bout de 2,5 s, la suivante sert ('+dt+' ms)',r.st===200&&M.dims(r.bin).w===72&&dt>=2300&&dt<4000,{st:r.st,dt});
// Des sources qui refusent (les adresses de Vercel bloquées : 403, ou 401) : une panne, réessayée au bout de 5 min — jamais un
// « introuvable » gardé une semaine au CDN.
M._remettre();r=await apiMarche({q:'logo',s:'BLOQ'},()=>({status:403,corps:'<html>Forbidden</html>'}));
t('toutes les sources refusent (403 : les adresses de Vercel bloquées) → 502, gardé 5 min',r.st===502&&/s-maxage=300/.test(r.H['Cache-Control'])&&r.corps.erreur==='Source indisponible',{st:r.st,H:r.H});
M._remettre();r=await apiMarche({q:'logo',s:'BLOQ'},u=>/parqet/.test(u)?{status:401,corps:''}:r404);
t('une source introuvable, l’autre qui refuse (401) → 502 aussi',r.st===502,{st:r.st});
process.env.LOGO_DEV_TOKEN='sk-secret-ne-pas-montrer-123';M._remettre();
r=await logo('AAPL');
t('avec LOGO_DEV_TOKEN, logo.dev passe en premier',r.st===200&&/img\.logo\.dev\/ticker\/AAPL/.test(r.vus.filter(u=>!/ZZQXJ9|zzqxj9/.test(u))[0]||''),r.vus);
t('… et le jeton n’apparaît ni dans la réponse ni dans ses en-têtes',!JSON.stringify(r.H).includes('sk-secret')&&!(r.bin||Buffer.alloc(0)).toString('latin1').includes('sk-secret'));
delete process.env.LOGO_DEV_TOKEN;M._remettre();

// ══════════ Les cartes des autres marchés (q=carte) ══════════
// Yahoo simulé : un cours et une clôture d'avant pour chaque symbole (reproductibles), la séance régulière de sa place.
const hash=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return h};
const MAINT=Date.now(),reg={start:Math.floor(MAINT/1000)-7200,end:Math.floor(MAINT/1000)+3600};
const cours=s=>{const h=hash(s),p=+(20+h%900+((h>>7)%100)/100).toFixed(2),pct=((h>>4)%700-350)/100;return {p,pc:+(p/(1+pct/100)).toFixed(4)}};
const metaDe=s=>{const c=cours(s);return {currency:'X',symbol:s,regularMarketPrice:c.p,chartPreviousClose:c.pc,previousClose:c.pc,regularMarketTime:Math.floor(MAINT/1000)-60,
  currentTradingPeriod:{pre:{start:reg.start-3600,end:reg.start},regular:reg,post:{start:reg.end,end:reg.end+3600}}}};
const serie=s=>{const c=cours(s),ts=[0,1,2,3].map(i=>Math.floor(MAINT/1000)-3600+i*900);return {timestamp:ts,close:[c.pc,null,(c.pc+c.p)/2,c.p]}};
let SANS_SPARK=new Set(),SANS_TOUT=new Set(),SPARK_MUET=false;const lots=[];
function yahoo(u,o){
  const sp=/finance\.yahoo\.com\/v7\/finance\/spark\?symbols=([^&]+)&range=1d&interval=15m/.exec(u);
  if(sp){if(SPARK_MUET)return muette(o);const L=decodeURIComponent(sp[1]).split(',');lots.push(L.length);
    return {status:200,corps:{spark:{result:L.filter(s=>!SANS_SPARK.has(s)&&!SANS_TOUT.has(s)).map(s=>{const x=serie(s);return {symbol:s,response:[{meta:metaDe(s),timestamp:x.timestamp,indicators:{quote:[{close:x.close}]}}]}}),error:null}}}}
  const ch=/finance\.yahoo\.com\/v8\/finance\/chart\/([^?]+)\?range=1d&interval=15m/.exec(u);
  if(ch){const s=decodeURIComponent(ch[1]);if(SANS_TOUT.has(s))return {status:404,corps:{chart:{result:null,error:{code:'Not Found',description:'No data found, symbol may be delisted'}}}};
    const x=serie(s);return {status:200,corps:{chart:{result:[{meta:metaDe(s),timestamp:x.timestamp,indicators:{quote:[{open:x.close,high:x.close,low:x.close,close:x.close}]}}],error:null}}}}
  return r404;
}
const carte=m=>apiMarche({q:'carte',m},yahoo);
r=await apiMarche({q:'carte',m:'ftse'},yahoo);t('un marché inconnu → 400 (la liste des marchés)',r.st===400&&/kospi/.test(r.corps.erreur),r.corps);
{const P=[];for(const m of ['constructor','__proto__','toString','hasOwnProperty']){const x=await apiMarche({q:'carte',m},yahoo);P.push(m+' '+x.st+(x.vus.length?' lu':''))}
  t('les noms du prototype (constructor, __proto__, toString…) ne sont pas des marchés → 400, rien de lu',P.every(x=>/ 400$/.test(x)),P)}
const attendu=k=>{const T=M.MARCHES[k];return T.L.map(x=>{const c=cours(x[0]);return {s:x[0],cap:Math.round(c.p*x[4]*1e6),pct:Math.round((c.p-c.pc)/c.pc*1e6)/1e4}}).sort((a,b)=>b.cap-a.cap).slice(0,T.max)};
r=await carte('kospi');
const K=attendu('kospi'),rk=r.corps&&r.corps.rows||[];
t('le Kospi : ses 40 plus grosses valeurs (sur '+M.MARCHES.kospi.L.length+'), rangées par capitalisation (cours × actions)',r.st===200&&rk.length===40&&rk.every((x,i)=>x.s===K[i].s&&x.cap===K[i].cap),{st:r.st,n:rk.length});
t('… la même forme que le Nasdaq 100 : {t, date, n, hausse, baisse, inch, rows:[{s, n, cap, p, pct}]} et en plus a (l’étiquette), sec (le secteur), dev, reg',
  r.corps.n===40&&r.corps.hausse===rk.filter(x=>x.pct>0).length&&r.corps.baisse===rk.filter(x=>x.pct<0).length&&r.corps.dev==='KRW'&&/^\d{4}-\d\d-\d\d$/.test(r.corps.date)
  &&r.corps.reg&&r.corps.reg.d===reg.start*1000&&rk.every(x=>x.a&&x.n&&x.sec&&x.p>0&&isFinite(x.pct))&&rk.find(x=>x.s==='005930.KS').a==='Samsung',r.corps&&Object.keys(r.corps));
t('… la variation de chaque valeur : (cours − clôture d’avant) / clôture d’avant',rk.every((x,i)=>Math.abs(x.pct-K[i].pct)<1e-9));
t('… les cours lus par le « spark », 20 symboles au plus par requête ('+lots.join(', ')+'), sans graphe par symbole',lots.length===3&&lots.every(n=>n<=20)&&!r.vus.some(u=>/v8\/finance\/chart/.test(u)),r.vus.length);
t('… gardée 60 s au CDN (puis 5 min servie en se relisant)',r.H['Cache-Control']==='public, s-maxage=60, stale-while-revalidate=300',r.H);
r=await carte('kospi');t('en mémoire 60 s : le Kospi ne relit rien',r.st===200&&!r.vus.length,r.vus.length);
M._remettre();SANS_SPARK=new Set(['000660.KS','035420.KS','105560.KS']);
r=await carte('kospi');
t('trois valeurs absentes du « spark » : le graphe v8 de chacune (dix à la fois), la carte est entière',r.st===200&&r.corps.rows.length===40&&r.vus.filter(u=>/v8\/finance\/chart/.test(u)).length===3&&r.corps.rows.some(x=>x.s==='000660.KS'),r.vus.filter(u=>/chart/.test(u)));
M._remettre();SANS_SPARK=new Set();SANS_TOUT=new Set(['000660.KS','005380.KS']);
r=await carte('kospi');
t('une valeur sans cours nulle part est retirée (les suivantes prennent sa place)',r.st===200&&r.corps.rows.length===40&&!r.corps.rows.some(x=>x.s==='000660.KS'||x.s==='005380.KS'),r.st);
M._remettre();SANS_TOUT=new Set(M.MARCHES.dow.L.slice(0,14).map(x=>x[0]));
r=await carte('dow');
t('trop peu de valeurs (16 sur 30) : une erreur propre, 502 « Source indisponible », gardée 15 s',r.st===502&&r.corps.erreur==='Source indisponible'&&/s-maxage=15/.test(r.H['Cache-Control']),{st:r.st,c:r.corps});
M._remettre();SANS_TOUT=new Set();
r=await carte('sp500');
t('le S&P 500 : ses 80 plus grosses valeurs (sur '+M.MARCHES.sp500.L.length+'), Alphabet une fois (GOOGL), Berkshire à l’étiquette BRK.B',r.st===200&&r.corps.rows.length===80
  &&!M.MARCHES.sp500.L.some(x=>x[0]==='GOOG')&&M.MARCHES.sp500.L.find(x=>x[0]==='BRK-B')[1]==='BRK.B',{st:r.st,n:r.corps&&r.corps.rows&&r.corps.rows.length});
for(const k of ['dow','nikkei','dax','cac']){M._remettre();r=await carte(k);const T=M.MARCHES[k];
  t('« '+k+' » : '+T.max+' valeurs, sa monnaie ('+T.dev+'), ses secteurs aux clés de la carte du Nasdaq',r.st===200&&r.corps.rows.length===Math.min(T.max,T.L.length)&&r.corps.dev===T.dev
    &&r.corps.rows.every(x=>/^(et|ts|rt|co|cd|ht|pm|cs|cn|cm|ut|pi|tr|is|ds|fi|em|hs|nm|di)$/.test(x.sec)),{st:r.st})}
const tables=Object.keys(M.MARCHES).map(k=>[k,M.MARCHES[k].L]);
t('les tables : chaque valeur une fois, un symbole de la source (.KS, .T, .DE, .PA — ArcelorMittal .AS, Euronext Amsterdam), une étiquette, un nom, des actions, un site',
  tables.every(([k,L])=>new Set(L.map(x=>x[0])).size===L.length&&L.every(x=>/^[A-Z0-9][A-Z0-9.\-]{0,14}$/.test(x[0])&&x[1]&&x[2]&&x[4]>0&&/\./.test(x[5])))
  &&M.MARCHES.kospi.L.every(x=>/\.KS$/.test(x[0]))&&M.MARCHES.nikkei.L.every(x=>/\.T$/.test(x[0]))&&M.MARCHES.dax.L.every(x=>/\.DE$/.test(x[0]))&&M.MARCHES.cac.L.every(x=>/\.(PA|AS)$/.test(x[0]))
  &&M.MARCHES.dow.L.length===30&&M.MARCHES.dax.L.length===40&&M.MARCHES.cac.L.length===40
  &&tables.every(([k,L])=>L.every(x=>/^(et|ts|rt|co|cd|ht|pm|cs|cn|cm|ut|pi|tr|is|ds|fi|em|hs|nm|di)$/.test(x[3]))));
// Le S&P 500 : les grandes valeurs qui peuvent entrer dans les 80 sont candidates (le tri du jour garde les 80 plus grosses).
{const sp=new Set(M.MARCHES.sp500.L.map(x=>x[0])),V='INTU ADBE BX APP MDT HOOD CME ICE MMC HON IBKR WELL PLD DDOG'.split(' '),manque=V.filter(x=>!sp.has(x));
  t('le S&P 500 : '+M.MARCHES.sp500.L.length+' candidates pour 80 places, dont Intuit, Adobe, Blackstone, AppLovin, Medtronic, Robinhood, CME, ICE, Marsh McLennan, Honeywell',
    !manque.length&&M.MARCHES.sp500.L.length>=120,manque)}
t('chaque valeur des tables a son site pour le logo de secours ('+Object.keys(M.LOGO_DOM).length+' sites)',tables.every(([k,L])=>L.every(x=>M.LOGO_DOM[x[0]]===x[5]||M.LOGO_DOM[x[0]])));
M._remettre();SPARK_MUET=true;
const t1=Date.now();r=await carte('cac');const dt1=Date.now()-t1;
t('le « spark » muet : coupé à 4,5 s, puis le graphe par symbole — la carte arrive en moins de 8 s ('+dt1+' ms)',r.st===200&&r.corps.rows.length===40&&dt1<8000,{st:r.st,dt1});
SPARK_MUET=false;M._remettre();
r=await apiMarche({q:'ndx'},()=>r503);t('le Nasdaq 100 (q=ndx) garde sa source : en panne, 502 comme avant',r.st===502);

console.log(ok+' contrôles passent, '+ko+' échouent');
process.exit(ko?1:0);
