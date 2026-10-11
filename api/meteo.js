/* La météo de Paris, pour le ciel du monde Minotor.
   GET /api/meteo → {t, temp, nuages (0-1), pluie (mm/h), vent (m/s), dir (°, d'où il vient), humidite, symbole, ciel}
   Source : l'API publique de l'Institut météorologique norvégien (MET Norway, « locationforecast », données sous
   licence CC BY 4.0 et NLOD — https://api.met.no/doc/License) ; elle exige un User-Agent qui identifie l'application.
   Secours : Open-Meteo (CC BY 4.0). Cache de 10 min au CDN : une requête par quart d'heure au plus, pour tous. */
const LAT=48.8566, LON=2.3522;
const UA='MinotorTrading/1.0 https://minotortrading.com';
// Le temps qu'il fait, d'après le symbole de MET Norway : clair, peu nuageux, nuageux, couvert, brouillard, pluie, averses, orage, neige.
function ciel(sym){
  sym=String(sym||'');
  if(/thunder/.test(sym))return 'orage';
  if(/snow|sleet/.test(sym))return 'neige';
  if(/rainshowers/.test(sym))return 'averses';
  if(/rain/.test(sym))return 'pluie';
  if(/fog/.test(sym))return 'brouillard';
  if(/^cloudy/.test(sym))return 'couvert';
  if(/partlycloudy/.test(sym))return 'nuageux';
  if(/fair/.test(sym))return 'peu-nuageux';
  return 'clair';
}
async function metNo(){
  const r=await fetch('https://api.met.no/weatherapi/locationforecast/2.0/compact?lat='+LAT+'&lon='+LON,{signal:AbortSignal.timeout(7000),headers:{'User-Agent':UA,'Accept':'application/json'}});
  if(!r.ok)throw new Error('met.no '+r.status);
  const j=await r.json(), ts=(j.properties&&j.properties.timeseries)||[];
  // L'heure en cours : la dernière échéance passée (ou la première).
  const now=Date.now();let e=ts[0];
  for(const x of ts){if(Date.parse(x.time)<=now)e=x;else break}
  if(!e)throw new Error('met.no vide');
  const d=e.data.instant.details, n1=e.data.next_1_hours||e.data.next_6_hours||{}, sym=(n1.summary||{}).symbol_code||'';
  return {source:'met.no',temp:d.air_temperature,nuages:(d.cloud_area_fraction||0)/100,humidite:(d.relative_humidity||0)/100,
    vent:d.wind_speed||0,dir:d.wind_from_direction||0,pluie:((n1.details||{}).precipitation_amount)||0,symbole:sym,ciel:ciel(sym),heure:e.time};
}
// Le secours : les codes WMO d'Open-Meteo.
function cielWmo(c){if(c>=95)return 'orage';if(c>=71&&c<=86)return c>=80&&c<=82?'averses':'neige';if(c>=80)return 'averses';if(c>=51)return 'pluie';if(c===45||c===48)return 'brouillard';if(c===3)return 'couvert';if(c===2)return 'nuageux';if(c===1)return 'peu-nuageux';return 'clair'}
async function openMeteo(){
  const r=await fetch('https://api.open-meteo.com/v1/forecast?latitude='+LAT+'&longitude='+LON+'&current=temperature_2m,relative_humidity_2m,precipitation,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m&wind_speed_unit=ms&timezone=Europe%2FParis',{signal:AbortSignal.timeout(7000),headers:{'User-Agent':UA}});
  if(!r.ok)throw new Error('open-meteo '+r.status);
  const c=(await r.json()).current||{};
  return {source:'open-meteo',temp:c.temperature_2m,nuages:(c.cloud_cover||0)/100,humidite:(c.relative_humidity_2m||0)/100,vent:c.wind_speed_10m||0,dir:c.wind_direction_10m||0,
    pluie:c.precipitation||0,symbole:'wmo'+c.weather_code,ciel:cielWmo(c.weather_code),heure:c.time};
}
module.exports=async function(req,res){
  res.setHeader('Access-Control-Allow-Origin','*');
  let m=null;
  try{m=await metNo()}catch(e){try{m=await openMeteo()}catch(e2){}}
  if(!m){res.setHeader('Cache-Control','public, s-maxage=120');return res.status(502).json({erreur:'Météo indisponible'})}
  res.setHeader('Cache-Control','public, s-maxage=600, stale-while-revalidate=1800');
  res.status(200).json(Object.assign({t:Date.now()},m));
};
