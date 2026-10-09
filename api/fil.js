/* Le fil d'actualités de FinancialJuice, pour le Mode Trading.
   GET /api/fil → {t, titres:[{id, t: titre, d: epoch ms, l: lien}]}
   Le flux RSS public de FinancialJuice (ses 100 derniers titres) ; un
   navigateur ne peut pas le lire lui-même (CORS) : cette fonction le fait à
   sa place, avec un cache court au CDN pour rester discret. */
const SOURCE='https://www.financialjuice.com/feed.ashx?xy=rss';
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
    res.setHeader('Cache-Control','public, s-maxage=15, stale-while-revalidate=45');
    res.status(200).json({t:Date.now(),titres:titres});
  }catch(e){
    res.setHeader('Cache-Control','public, s-maxage=10');
    res.status(502).json({erreur:'Fil indisponible'});
  }
};
