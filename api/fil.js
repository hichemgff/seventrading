/* Le fil d'actualités de FinancialJuice, pour le Mode Trading.
   GET /api/fil → {t, rg, titres:[{id, t: titre, d: epoch ms, l: lien, r: 1 si rouge}]}
   Le flux RSS public de FinancialJuice (ses 100 derniers titres) ; un
   navigateur ne peut pas le lire lui-même (CORS) : cette fonction le fait à
   sa place, avec un cache court au CDN pour rester discret.
   Le rouge : le RSS ne dit pas quelles infos FinancialJuice met sur fond rouge. Leur page d'accueil
   les charge (FJService.asmx/Startup, ses 20 derniers titres, avec le jeton « info » de la page) :
   un titre est rouge quand son « Level » le met en `active` / `active-critical` (le fond #b80101 de
   leur site) ou qu'il est « Breaking ». rg = le rouge a pu être lu (sinon aucun titre n'est marqué). */
const SOURCE='https://www.financialjuice.com/feed.ashx?xy=rss';
const PAGE='https://www.financialjuice.com/home';
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36';
let JETON={v:'',t:0};
async function jeton(neuf){
  if(!neuf&&JETON.v&&Date.now()-JETON.t<20*60e3)return JETON.v;
  const r=await fetch(PAGE,{signal:AbortSignal.timeout(6000),headers:{'User-Agent':UA,'Accept':'text/html'}});
  const m=/info\s*=\s*'([^']+)'/.exec(await r.text());
  if(!m)throw new Error('jeton introuvable');
  JETON={v:m[1],t:Date.now()};return JETON.v;
}
async function rouges(){
  for(let essai=0;essai<2;essai++){
    const u='https://live.financialjuice.com/FJService.asmx/Startup?info='+encodeURIComponent('"'+await jeton(essai>0)+'"')
      +'&TimeOffset=0&tabID=0&oldID=0&TickerID=0&FeedCompanyID=0&strSearch=%22%22&extraNID=0';
    const r=await fetch(u,{signal:AbortSignal.timeout(6000),headers:{'User-Agent':UA,'Content-Type':'application/json; charset=utf-8','Referer':PAGE}});
    if(!r.ok)throw new Error('statut '+r.status);
    const N=(JSON.parse((await r.json()).d||'{}').News)||[];
    if(!N.length)continue;          // jeton périmé : on le relit une fois
    const o={};N.forEach(function(n){o[String(n.NewsID)]=n.Breaking===true||/active/i.test(String(n.Level||''))?1:0});
    return o;
  }
  throw new Error('niveaux indisponibles');
}
function decode(s){
  return String(s||'').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1')
    .replace(/&#x([0-9a-f]+);/gi,function(_,h){return String.fromCodePoint(parseInt(h,16))})
    .replace(/&#(\d+);/g,function(_,d){return String.fromCodePoint(+d)})
    .replace(/&quot;/g,'"').replace(/&apos;|&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&').trim();
}
function champ(item,nom){const m=new RegExp('<'+nom+'[^>]*>([\\s\\S]*?)</'+nom+'>').exec(item);return m?decode(m[1]):''}
module.exports=async function(req,res){
  res.setHeader('Access-Control-Allow-Origin','*');
  try{
    const niv=rouges().catch(function(){return null});
    const r=await fetch(SOURCE,{signal:AbortSignal.timeout(8000),headers:{'User-Agent':'Mozilla/5.0 (compatible; MinotorTrading/1.0)','Accept':'application/rss+xml,text/xml'}});
    if(!r.ok)throw new Error('statut '+r.status);
    const xml=await r.text();
    const titres=[];
    (xml.match(/<item>[\s\S]*?<\/item>/g)||[]).forEach(function(it){
      const t=champ(it,'title').replace(/^FinancialJuice:\s*/i,''), d=Date.parse(champ(it,'pubDate'));
      if(!t||!isFinite(d))return;
      titres.push({id:champ(it,'guid')||String(d)+t.slice(0,12),t:t,d:d,l:champ(it,'link').replace(/\?xy=rss$/,'')});
    });
    if(!titres.length)throw new Error('flux vide');
    titres.sort(function(a,b){return b.d-a.d});
    const R=await niv;
    if(R)titres.forEach(function(x){if(R[x.id])x.r=1});
    res.setHeader('Cache-Control','public, s-maxage=15, stale-while-revalidate=45');
    res.status(200).json({t:Date.now(),rg:!!R,titres:titres});
  }catch(e){
    res.setHeader('Cache-Control','public, s-maxage=10');
    res.status(502).json({erreur:'Fil indisponible'});
  }
};
