// Fabrique le lecteur des captures de la comptabilité dans ocr/<version>/ (servi par Vercel, mis en cache pour de bon) :
//   cd outils/ocr && npm install && node fabrique.mjs
// - lecteur.mjs : le worker (lecteur.mjs + cadre.mjs d'ici), PaddleOCR.js, ONNX Runtime Web (WebAssembly seul) et OpenCV.js
//   en un seul module ;
// - ort-wasm-simd-threaded.wasm : le moteur d'ONNX Runtime, de la même version que son code dans lecteur.mjs ;
// - les deux modèles de PaddleOCR (Apache-2.0), téléchargés chez PaddlePaddle, vérifiés par leur empreinte SHA-256 et
//   remis en archives tar minimales (inference.onnx et inference.yml) : le détecteur de lignes PP-OCRv6 tiny et la
//   reconnaissance latine PP-OCRv5 mobile ;
// - manifeste.json (les fichiers et leur taille : la barre de préparation) et LICENCE.txt.
// Changer un fichier = changer de version (VERSION ici et CPA_OCR_DIR dans outils/compta/ajout.js) : l'ancienne reste
// en cache chez les membres, la nouvelle arrive à sa place.
import * as esbuild from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const ICI=path.dirname(fileURLToPath(import.meta.url)), VERSION='1', SORTIE=path.resolve(ICI,'../../ocr',VERSION);
const BOS='https://paddle-model-ecology.bj.bcebos.com/paddlex/official_inference_model/paddle3.0.0/';
const MODELES={
  det:{nom:'PP-OCRv6_tiny_det',sha:'ff6ab415b0a6e0c488550f2fb5d5046f1719848df220b2dc21b56402a65bc05d'},
  rec:{nom:'latin_PP-OCRv5_mobile_rec',sha:'0fd8634124d871d25492311da077517ba3b4277ea67a0dec9e46ce537978c7cb'}
};
if(!fs.existsSync(path.join(ICI,'node_modules/@paddleocr/paddleocr-js'))){console.error('Lance d’abord : cd outils/ocr && npm install');process.exit(1)}
fs.mkdirSync(SORTIE,{recursive:true});

// 1. le worker
await esbuild.build({entryPoints:[path.join(ICI,'lecteur.mjs')],bundle:true,format:'esm',platform:'browser',target:'es2020',minify:true,
  alias:{'onnxruntime-web':'onnxruntime-web/wasm'},external:['fs','path','crypto'],outfile:path.join(SORTIE,'lecteur.mjs'),
  legalComments:'none',logLevel:'warning'});
// 2. le moteur d'ONNX Runtime
fs.copyFileSync(path.join(ICI,'node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.wasm'),path.join(SORTIE,'ort-wasm-simd-threaded.wasm'));

// 3. les modèles
const tarLire=b=>{const E={};for(let o=0;o+512<=b.length;){const h=b.subarray(o,o+512);if(h.every(x=>!x))break;
  const s=(a,z)=>h.subarray(a,z).toString('latin1').replace(/\0.*$/s,'');const nom=(s(345,500)?s(345,500)+'/':'')+s(0,100), n=parseInt(s(124,136).trim()||'0',8), ty=s(156,157);
  if(ty==='0'||ty==='')E[nom]=b.subarray(o+512,o+512+n);o+=512+Math.ceil(n/512)*512}return E};
const tarEcrire=F=>{const P=[];for(const [nom,data] of F){const h=Buffer.alloc(512);
  const w=(v,a,l)=>h.write(v,a,l,'latin1'), oct=(v,l)=>v.toString(8).padStart(l-1,'0')+'\0';
  w(nom,0,100);w(oct(0o644,8),100,8);w(oct(0,8),108,8);w(oct(0,8),116,8);w(oct(data.length,12),124,12);w(oct(1792368000,12),136,12);
  w('        ',148,8);w('0',156,1);w('ustar\0',257,6);w('00',263,2);
  let c=0;for(const x of h)c+=x;w(c.toString(8).padStart(6,'0')+'\0 ',148,8);
  P.push(h,data,Buffer.alloc((512-data.length%512)%512))}P.push(Buffer.alloc(1024));return Buffer.concat(P)};
const fichiers=[{role:'wasm',nom:'ort-wasm-simd-threaded.wasm',taille:fs.statSync(path.join(SORTIE,'ort-wasm-simd-threaded.wasm')).size}];
for(const [role,M] of Object.entries(MODELES)){
  const cache=path.join(ICI,'.cache',M.nom+'.tar');fs.mkdirSync(path.dirname(cache),{recursive:true});
  if(!fs.existsSync(cache))for(let i=0;i<4&&!fs.existsSync(cache);i++){
    try{execFileSync('curl',['-sSfL','--retry','3','--max-time','600','-o',cache+'.part',BOS+M.nom+'_onnx_infer.tar']);fs.renameSync(cache+'.part',cache)}catch(e){console.warn('nouvel essai :',M.nom)}}
  const b=fs.readFileSync(cache), h=crypto.createHash('sha256').update(b).digest('hex');
  if(h!==M.sha){console.error('Empreinte inattendue pour '+M.nom+' : '+h);process.exit(1)}
  const E=tarLire(b), cle=n=>Object.keys(E).find(k=>k.split('/').pop()===n);
  const t=tarEcrire([[M.nom+'/inference.onnx',E[cle('inference.onnx')]],[M.nom+'/inference.yml',E[cle('inference.yml')]]]);
  fs.writeFileSync(path.join(SORTIE,M.nom+'.tar'),t);
  fichiers.push({role,nom:M.nom+'.tar',taille:t.length});
}
// 4. le manifeste et les licences
const v=p=>JSON.parse(fs.readFileSync(path.join(ICI,'node_modules',p,'package.json'),'utf8')).version;
fs.writeFileSync(path.join(SORTIE,'manifeste.json'),JSON.stringify({version:VERSION,det:MODELES.det.nom,rec:MODELES.rec.nom,fichiers,
  paquets:{'@paddleocr/paddleocr-js':v('@paddleocr/paddleocr-js'),'onnxruntime-web':v('onnxruntime-web'),'@techstark/opencv-js':v('@techstark/opencv-js'),'js-yaml':v('js-yaml'),'clipper-lib':v('clipper-lib')}},null,1));
fs.writeFileSync(path.join(SORTIE,'LICENCE.txt'),`Le lecteur des captures de Minotor Trading (comptabilité → Importer) réunit :
- PaddleOCR.js ${v('@paddleocr/paddleocr-js')} (@paddleocr/paddleocr-js) — PaddlePaddle Authors, licence Apache 2.0
  https://github.com/PaddlePaddle/PaddleOCR
- les modèles PaddleOCR ${MODELES.det.nom} et ${MODELES.rec.nom} — PaddlePaddle Authors, licence Apache 2.0
- ONNX Runtime Web ${v('onnxruntime-web')} — Microsoft Corporation, licence MIT  https://github.com/microsoft/onnxruntime
- OpenCV.js ${v('@techstark/opencv-js')} (@techstark/opencv-js) — OpenCV team, licence Apache 2.0  https://opencv.org
- js-yaml ${v('js-yaml')} — Vitaly Puzrin, licence MIT
- Clipper ${v('clipper-lib')} (clipper-lib) — Angus Johnson, Boost Software License 1.0
Les textes des licences : https://www.apache.org/licenses/LICENSE-2.0, https://opensource.org/license/mit,
https://www.boost.org/LICENSE_1_0.txt
`);
for(const f of fs.readdirSync(SORTIE))console.log(f.padEnd(34),(fs.statSync(path.join(SORTIE,f)).size/1048576).toFixed(2)+' Mo');
