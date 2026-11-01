// La page de vente (vente/) : elle s'ouvre sans erreur, sans débordement, le comparateur se remplit et réagit, les onglets changent
// l'écran montré. node vente.mjs 1440 900 (et 390 844 au téléphone).
import http from 'http'; import fs from 'fs'; import path from 'path'; import {chromium} from 'playwright'; import {S,DECALAGE} from './base.mjs';
const W=+process.argv[2]||1440,H=+process.argv[3]||900,PORT=8470+DECALAGE,R=path.resolve(S,'../../vente');
const T={'.html':'text/html;charset=utf-8','.json':'application/json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';const f=path.join(R,u);
  if(!f.startsWith(R)||!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',T[path.extname(f)]||'application/octet-stream');r.end(fs.readFileSync(f))}).listen(PORT);
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});const p=await b.newPage({viewport:{width:W,height:H}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/fonts\.g|Failed to load resource/.test(m.text()))errs.push(m.text())});
p.on('requestfailed',q=>{if(!/fonts\.g/.test(q.url()))errs.push('ÉCHEC '+q.url())});
await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
await p.goto('http://localhost:'+PORT+'/');await p.waitForTimeout(800);
let ok=true;const verif=(n,c)=>{if(!c){ok=false;console.log('ÉCHEC',n)}};
const lignes=()=>p.$$eval('#cpv-lignes .cpv-ligne:not(.cpv-tete)',L=>L.map(l=>l.querySelector('.cpv-firme b').textContent+'|'+l.querySelector('.anneau span').textContent+'|'+l.querySelector('.cpv-prix').textContent));
const l50=await lignes();verif('8 lignes au 50K',l50.length===8);
const sc=l50.map(x=>+x.split('|')[1]);verif('scores décroissants',sc.every((v,i)=>!i||v<=sc[i-1]));
verif('une firme par ligne',new Set(l50.map(x=>x.split('|')[0])).size===l50.length);
await p.click('#cpv-tris [data-tri="prix"]');await p.waitForTimeout(200);
const lp=await lignes(),px=lp.map(x=>parseFloat(x.split('|')[2].replace(/[^\d,]/g,' ').trim().split(/\s+/)[0].replace(',','.')));
verif('prix croissants '+px.join(','),px.every((v,i)=>!i||v>=px[i-1]));
await p.click('#cpv-tailles [data-t="100000"]');await p.waitForTimeout(200);
verif('100K',(await lignes()).every(x=>true)&&(await p.textContent('#cpv-releve')).includes('100K'));
const avant=await p.getAttribute('#onglet-image img','src');await p.click('#og-compta');await p.waitForTimeout(500);
verif('onglet Comptabilité',(await p.getAttribute('#onglet-image img','src'))!==avant&&(await p.textContent('#onglet-texte')).includes('bilan'));
verif('bande des firmes',(await p.$$('#defile .firme-puce')).length>20);
const geo=await p.evaluate(()=>({sw:document.documentElement.scrollWidth,iw:innerWidth,h1:document.querySelectorAll('h1').length,titres:[...document.querySelectorAll('[title]')].length,
  natifs:document.querySelectorAll('select,input[type=checkbox]').length}));
verif('pas de débordement '+geo.sw+'/'+geo.iw,geo.sw<=geo.iw);verif('un seul h1',geo.h1===1);verif('ni title ni contrôle natif',!geo.titres&&!geo.natifs);
// Les images de toute la page se chargent
await p.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=600){scrollTo(0,y);await new Promise(r=>setTimeout(r,60))}});await p.waitForTimeout(600);
const casse=await p.$$eval('img',L=>L.filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src));verif('images '+casse.join(' '),!casse.length);
await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(300);
await p.screenshot({path:S+'shots/vente-'+W+'.png',fullPage:true});
verif('aucune erreur '+errs.join(' | '),!errs.length);
console.log(ok?'OK':'ÉCHECS',W+'x'+H);
await b.close();srv.close();process.exit(ok?0:1);
