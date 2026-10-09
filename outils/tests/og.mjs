// Régénère l'image de partage og.png (1200 × 630, à la racine) avec le logo du site :
// le taureau #jd-seal d'index.html, MINOTOR en blanc et TRADING en or dans la police de la marque.
//   node og.mjs
import {chromium} from 'playwright';
import fs from 'fs'; import path from 'path'; import {fileURLToPath} from 'url';
const S=path.dirname(fileURLToPath(import.meta.url));
const RACINE=path.resolve(S,'../..');
const html=fs.readFileSync(path.join(RACINE,'index.html'),'utf8');
const m=html.match(/<symbol id="jd-seal" viewBox="0 0 120 120">[\s\S]*?href="(data:image\/webp;base64,[^"]+)"/);
if(!m)throw new Error('logo #jd-seal introuvable dans index.html');
const MARQUE="-apple-system,BlinkMacSystemFont,'SF Pro Display','Inter',system-ui,sans-serif";
const page=`<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;background:#07070a;font-family:${MARQUE};color:#ededed;position:relative}
.fond{position:absolute;inset:0;background:radial-gradient(520px 420px at 180px 120px,rgba(212,175,55,.32),transparent 70%),radial-gradient(420px 300px at 1150px 640px,rgba(212,175,55,.16),transparent 70%)}
.grille{position:absolute;left:0;right:0;bottom:0;height:300px;opacity:.5;
  background-image:linear-gradient(rgba(255,255,255,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.05) 1px,transparent 1px);background-size:60px 60px;
  -webkit-mask:linear-gradient(transparent,#000)}
.filet{position:absolute;left:0;right:0;top:0;height:3px;background:linear-gradient(90deg,transparent,#D4AF37 30%,#F3DC8A 50%,#D4AF37 70%,transparent)}
.logo{position:absolute;left:96px;top:176px;width:260px;height:260px;filter:drop-shadow(0 10px 40px rgba(212,175,55,.35))}
.txt{position:absolute;left:406px;top:196px}
.mot{font-size:86px;font-weight:600;letter-spacing:.2em;line-height:1;background:linear-gradient(180deg,#FFFFFF,#F4F1EA 55%,#CFC9BC);-webkit-background-clip:text;background-clip:text;color:transparent}
.sous{display:flex;align-items:center;gap:18px;margin-top:20px;font-size:22px;font-weight:600;letter-spacing:.5em;color:#E7C25A}
.sous::before,.sous::after{content:'';flex:1;height:1px}
.sous::before{background:linear-gradient(90deg,transparent,rgba(212,175,55,.7))}
.sous::after{background:linear-gradient(90deg,rgba(212,175,55,.7),transparent)}
.acc{margin-top:46px;font-size:29px;font-weight:600;color:#f5f5f5;letter-spacing:-.01em}
.det{margin-top:16px;font-size:20px;color:rgba(237,237,237,.55)}
.dom{position:absolute;right:62px;bottom:40px;font-size:19px;font-weight:600;color:#E7C25A;letter-spacing:.01em}
</style></head><body>
<div class="fond"></div><div class="grille"></div><div class="filet"></div>
<img class="logo" src="${m[1]}">
<div class="txt"><div class="mot">MINOTOR</div><div class="sous"><span>TRADING</span></div>
<div class="acc">Le cockpit des traders de prop firms</div>
<div class="det">Challenges, financés, payouts, comparateur et communauté</div></div>
<div class="dom">minotortrading.com</div>
</body></html>`;
const b=await chromium.launch(fs.existsSync('/opt/pw-browsers/chromium')?{executablePath:'/opt/pw-browsers/chromium'}:{});
const p=await b.newPage({viewport:{width:1200,height:630}});
await p.setContent(page,{waitUntil:'networkidle'});
await p.evaluate(()=>document.fonts.ready);
// TRADING couvre la largeur de MINOTOR, comme dans la barre
await p.evaluate(()=>{const m=document.querySelector('.mot'),s=document.querySelector('.sous');s.style.width=(m.getBoundingClientRect().width-0.2*86)+'px'});
await p.screenshot({path:path.join(RACINE,'og.png')});
console.log('og.png écrit · Inter chargée :',await p.evaluate(()=>document.fonts.check('600 86px Inter')));
await b.close();
