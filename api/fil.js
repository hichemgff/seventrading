/* Le fil d'actualités de FinancialJuice, pour le Mode Trading.
   GET /api/fil → {t, rg, titres:[{id, t: titre, d: epoch ms, l: lien, r: 1 si rouge}]}
   Le flux RSS public de FinancialJuice (ses 100 derniers titres) ; un
   navigateur ne peut pas le lire lui-même (CORS) : cette fonction le fait à
   sa place, avec un cache court au CDN pour rester discret.
   Le rouge : le RSS ne dit pas quelles infos FinancialJuice met sur fond rouge. Leur page d'accueil
   les charge (FJService.asmx/Startup, ses 20 derniers titres, avec le jeton « info » de la page) :
   un titre est rouge quand son « Level » le met en `active` / `active-critical` (le fond #b80101 de
   leur site) ou qu'il est « Breaking ». rg = le rouge a pu être lu (sinon aucun titre n'est marqué).
   GET /api/fil?fr=1 → la même chose, chaque titre avec sa traduction française f (demande de l'utilisateur : un bouton
   pour lire le fil en français). Les titres sont traduits d'un coup par le service public de Google Traduction
   (translate.googleapis.com, client « gtx » : sans clé, non documenté — vérifier ses conditions avant d'ouvrir à tous),
   par lots de 50 ; une traduction est gardée tant que l'instance vit (TRAD), et le CDN garde la réponse comme celle du
   fil : un titre n'est traduit qu'une fois. tr = la traduction a répondu (sinon les titres restent en anglais). */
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
const TRAD=new Map();   // titre anglais → titre français
async function traduire(L){
  const manque=[...new Set(L.filter(function(t){return t&&!TRAD.has(t)}))];
  for(let i=0;i<manque.length;i+=50){
    const lot=manque.slice(i,i+50);
    const r=await fetch('https://translate.googleapis.com/translate_a/t?client=gtx&sl=en&tl=fr',{method:'POST',signal:AbortSignal.timeout(6000),
      headers:{'User-Agent':UA,'Content-Type':'application/x-www-form-urlencoded;charset=UTF-8'},
      body:lot.map(function(q){return 'q='+encodeURIComponent(q)}).join('&')});
    if(!r.ok)throw new Error('statut '+r.status);
    let j=await r.json();
    if(typeof j==='string')j=[j];
    if(!Array.isArray(j)||j.length!==lot.length)throw new Error('réponse inattendue');
    lot.forEach(function(q,k){const f=Array.isArray(j[k])?j[k][0]:j[k];if(typeof f==='string'&&f.trim())TRAD.set(q,f.trim())});
  }
  // Une instance qui vit longtemps ne garde que les 2 500 dernières traductions.
  if(TRAD.size>3000){const it=TRAD.keys();for(let k=TRAD.size-2500;k>0;k--)TRAD.delete(it.next().value)}
}
function decode(s){
  return String(s||'').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1')
    .replace(/&#x([0-9a-f]+);/gi,function(_,h){return String.fromCodePoint(parseInt(h,16))})
    .replace(/&#(\d+);/g,function(_,d){return String.fromCodePoint(+d)})
    .replace(/&quot;/g,'"').replace(/&apos;|&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&').trim();
}
function champ(item,nom){const m=new RegExp('<'+nom+'[^>]*>([\\s\\S]*?)</'+nom+'>').exec(item);return m?decode(m[1]):''}
/* La source limite les demandes (429 « trop de demandes », octobre 2026) et refuse parfois les serveurs de Vercel : un
   second essai (pas après un 429), puis le dernier flux reçu par cette instance s'il a moins de 15 minutes (vieux:true),
   gardé au CDN comme un flux frais pour ne pas la solliciter davantage — le fil ne tombe pas pour autant. */
let DERNIER=null;   // {t, xml}
async function source(){
  let err=null;
  for(let k=0;k<2;k++){
    try{
      const r=await fetch(SOURCE,{signal:AbortSignal.timeout(k?5000:8000),headers:{'User-Agent':'Mozilla/5.0 (compatible; MinotorTrading/1.0)','Accept':'application/rss+xml,text/xml'}});
      if(!r.ok)throw new Error('statut '+r.status);
      const xml=await r.text();
      if(!/<item>/.test(xml))throw new Error('flux vide');
      DERNIER={t:Date.now(),xml:xml};
      return {xml:xml,vieux:false};
    }catch(e){err=e;if(/429/.test(e&&e.message))break;if(!k)await new Promise(function(f){setTimeout(f,400)})}   // « trop de demandes » : pas de second essai
  }
  console.error('fil : FinancialJuice ne répond pas ('+(err&&err.message)+')'+(DERNIER?', dernier flux de '+Math.round((Date.now()-DERNIER.t)/1000)+' s':''));
  if(DERNIER&&Date.now()-DERNIER.t<15*60e3)return {xml:DERNIER.xml,vieux:true};
  throw err||new Error('fil');
}
module.exports=async function(req,res){
  res.setHeader('Access-Control-Allow-Origin','*');
  let fr=req&&req.query&&req.query.fr;
  if(fr==null){try{fr=new URL(req.url||'/','http://local').searchParams.get('fr')}catch(_){fr=null}}
  fr=fr==='1';
  try{
    const niv=rouges().catch(function(){return null});
    const S=await source(),xml=S.xml;
    const titres=[];
    (xml.match(/<item>[\s\S]*?<\/item>/g)||[]).forEach(function(it){
      const t=champ(it,'title').replace(/^FinancialJuice:\s*/i,''), d=Date.parse(champ(it,'pubDate'));
      if(!t||!isFinite(d))return;
      titres.push({id:champ(it,'guid')||String(d)+t.slice(0,12),t:t,d:d,l:champ(it,'link').replace(/\?xy=rss$/,'')});
    });
    if(!titres.length)throw new Error('flux vide');
    titres.sort(function(a,b){return b.d-a.d});
    let tr=null;
    if(fr){
      tr=0;
      try{await traduire(titres.map(function(x){return x.t}));tr=1}catch(_){tr=0}
      titres.forEach(function(x){const f=TRAD.get(x.t);if(f)x.f=f});
    }
    const R=await niv;
    if(R)titres.forEach(function(x){if(R[x.id])x.r=1});
    res.setHeader('Cache-Control','public, s-maxage=15, stale-while-revalidate=45');
    const out={t:Date.now(),rg:!!R,titres:titres};
    if(S.vieux)out.vieux=true;
    if(fr)out.tr=tr;
    res.status(200).json(out);
  }catch(e){
    res.setHeader('Cache-Control','public, s-maxage=10');
    res.status(502).json({erreur:'Fil indisponible'});
  }
};
// Pour les tests : la traduction, sans réseau.
module.exports.TRAD=TRAD;
