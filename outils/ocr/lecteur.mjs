/* Le lecteur des captures de la comptabilité, dans un worker (la page ne se fige jamais pendant la lecture).
   PaddleOCR (Apache-2.0) : le détecteur de lignes PP-OCRv6 « tiny » et la reconnaissance « latin » PP-OCRv5 mobile (anglais,
   français et les autres langues latines, €, $, £), sur ONNX Runtime Web en WebAssembly. Tout reste dans le navigateur :
   l'image ne quitte pas l'appareil, seuls les modèles viennent de minotortrading.com (une fois, puis du cache).
   Fabriqué par outils/ocr/fabrique.mjs dans ocr/<version>/ : lecteur.mjs, le .wasm, les deux modèles, manifeste.json.

   Protocole : la page envoie {t:'lire', id, image (ImageBitmap)} ; le worker répond {t:'etat', id, txt, p} pendant la
   préparation (p de 0 à 1), puis {t:'fini', id, items:[{text, score, poly}], ms} ou {t:'erreur', id, msg}. */
import './cadre.mjs';
import * as ort from 'onnxruntime-web'; // onnxruntime-web/wasm (alias de fabrique.mjs) : le même module que celui de PaddleOCR
import {PaddleOCR} from '@paddleocr/paddleocr-js';
const BASE=new URL('./',self.location.href).href, CACHE='minotor-ocr-'+(self.location.pathname.split('/').slice(-2,-1)[0]||'1');
ort.env.logLevel='error';
// les modèles convertis traînent des constantes inutiles : ONNX Runtime le dit à chaque ouverture, on ne veut que les erreurs
const ouvrir=ort.InferenceSession.create.bind(ort.InferenceSession);
ort.InferenceSession.create=(m,o)=>ouvrir(m,Object.assign({logSeverityLevel:3},o||{}));
let pret=null;
const etat=(id,txt,p)=>self.postMessage({t:'etat',id,txt,p});
// Un fichier, depuis le cache du lecteur s'il y est, sinon téléchargé (et gardé) en disant où on en est.
async function charger(nom,taille,id,acc){
  let c=null;try{c=await caches.open(CACHE)}catch(_){c=null}
  const url=BASE+nom;
  if(c){const r=await c.match(url);if(r){acc.fait+=taille;return new Uint8Array(await r.arrayBuffer())}}
  const r=await fetch(url);if(!r.ok)throw new Error('téléchargement impossible ('+nom+' : HTTP '+r.status+')');
  const lec=r.body&&r.body.getReader?r.body.getReader():null, parts=[];let n=0;
  if(lec){for(;;){const {done,value}=await lec.read();if(done)break;parts.push(value);n+=value.byteLength;
    etat(id,'Préparation de la lecture (une seule fois)',Math.min(.99,(acc.fait+Math.min(n,taille))/acc.total))}}
  else parts.push(new Uint8Array(await r.arrayBuffer()));
  const b=new Uint8Array(parts.reduce((s,x)=>s+x.byteLength,0));let o=0;parts.forEach(x=>{b.set(x,o);o+=x.byteLength});
  acc.fait+=taille;
  if(c)try{await c.put(url,new Response(b,{headers:{'content-type':'application/octet-stream'}}))}catch(_){}
  return b;
}
async function preparer(id){
  const man=await (await fetch(BASE+'manifeste.json')).json();
  const acc={fait:0,total:man.fichiers.reduce((s,f)=>s+f.taille,0)};
  etat(id,'Préparation de la lecture (une seule fois)',0);
  const F={};
  for(const f of man.fichiers)F[f.role]=await charger(f.nom,f.taille,id,acc);
  // anciens caches d'une autre version : rangés
  try{for(const k of await caches.keys())if(/^minotor-ocr-/.test(k)&&k!==CACHE)await caches.delete(k)}catch(_){}
  ort.env.wasm.wasmBinary=F.wasm;ort.env.wasm.numThreads=1;
  const u=r=>URL.createObjectURL(new Blob([F[r]]));
  etat(id,'Préparation de la lecture',1);
  return PaddleOCR.create({
    textDetectionModelName:man.det,textDetectionModelAsset:{url:u('det')},
    textRecognitionModelName:man.rec,textRecognitionModelAsset:{url:u('rec')},
    ortOptions:{backend:'wasm',numThreads:1}
  });
}
self.onmessage=async e=>{
  const q=e.data||{};if(q.t!=='lire')return;
  try{
    if(!pret)pret=preparer(q.id).catch(err=>{pret=null;throw err});
    const ocr=await pret;
    etat(q.id,'Lecture de l’image',1);
    const t0=performance.now();
    const [r]=await ocr.predict(q.image,q.params||{});
    try{q.image.close&&q.image.close()}catch(_){}
    self.postMessage({t:'fini',id:q.id,ms:Math.round(performance.now()-t0),items:(r&&r.items||[]).map(it=>({text:it.text,score:it.score,poly:it.poly}))});
  }catch(err){self.postMessage({t:'erreur',id:q.id,msg:String(err&&err.message||err)})}
};
