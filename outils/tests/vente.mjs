// Les pages de vente (vente/, construites par outils/vente/pages.py) : node vente.mjs 1440 900 (et 390 844 au téléphone).
// Chaque page : sans erreur, sans débordement, un seul H1, ni bulle title ni contrôle natif (hors comparateur, qui est celui de
// l'appli), images chargées, liens internes vivants. L'accueil : la galerie, la bande, l'aperçu, l'écran qui se pose. Le
// comparateur : le vrai comparateur de l'appli (cartes, tailles, fiche, guides, retour du navigateur).
// Captures pleine page : shots/vente-<page>-<largeur>.png.
import fs from 'fs'; import path from 'path'; import {chromium} from 'playwright'; import {S,DECALAGE} from './base.mjs';
import {serveur} from '../vente/serveur.mjs';
const W=+process.argv[2]||1440,H=+process.argv[3]||900,PORT=8470+DECALAGE,R=path.resolve(S,'../..');
const PAGES=['','comptes/','comptabilite/','statistiques/','discipline/','objectifs/','ma-strategie/','mode-trading/','communaute/','learning/','comparateur/','tarifs/'];
const srv=serveur(PORT);
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});
let ok=true;const verif=(n,c)=>{if(!c){ok=false;console.log('ÉCHEC',n)}};
async function ouvre(chemin){
  const p=await b.newPage({viewport:{width:W,height:H}});const errs=[];
  p.on('pageerror',e=>errs.push(e.message));
  p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text()))errs.push(m.text())});
  p.on('requestfailed',q=>{if(!/fonts\.g|jsdelivr/.test(q.url()))errs.push('ÉCHEC '+q.url())});
  p.on('response',r=>{if(r.status()>=400&&!/favicon/.test(r.url()))errs.push(r.status()+' '+r.url())});
  await p.route(/fonts\.(googleapis|gstatic)|jsdelivr/,r=>r.abort());
  await p.goto('http://localhost:'+PORT+'/vente/'+chemin);await p.waitForTimeout(900);
  return {p,errs};
}
async function parcourt(p){await p.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=Math.round(innerHeight*.6)){scrollTo(0,y);await new Promise(r=>setTimeout(r,90))}});await p.waitForTimeout(900)}
for(const chemin of PAGES){
  const nom=chemin.replace(/\/$/,'')||'accueil';const {p,errs}=await ouvre(chemin);
  await parcourt(p);
  const g=await p.evaluate(()=>({sw:document.documentElement.scrollWidth,iw:innerWidth,h1:document.querySelectorAll('h1').length,
    titres:document.querySelectorAll('[title]').length,natifs:document.querySelectorAll('select,input[type=checkbox]:not([hidden])').length,
    casse:[...document.images].filter(i=>i.complete&&!i.naturalWidth&&!/jsdelivr/.test(i.src)).map(i=>i.getAttribute('src')),
    liens:[...new Set([...document.querySelectorAll('a[href^="/vente/"]')].map(a=>a.getAttribute('href').split('#')[0]))],
    robots:(document.querySelector('meta[name=robots]')||{}).content}));
  verif(nom+' : pas de débordement '+g.sw+'/'+g.iw,g.sw<=g.iw);verif(nom+' : un seul h1 ('+g.h1+')',g.h1===1);
  verif(nom+' : ni title ni contrôle natif',!g.titres&&(chemin==='comparateur/'||!g.natifs));
  verif(nom+' : images '+g.casse.join(' '),!g.casse.length);verif(nom+' : indexable (plus de noindex : la page de vente est l\'adresse principale)',!/noindex/.test(g.robots||''));
  for(const l of g.liens){const f=path.join(R,l.endsWith('/')?l+'index.html':l);verif(nom+' : lien '+l,fs.existsSync(f))}
  if(chemin===''){
    verif('accueil : galerie (6 pastilles)',(await p.$$('.points button')).length===6);
    // les écrans de l'appli en HTML (9 novembre 2026) : plus aucune capture d'écran, des iframes à l'échelle ; le haut est chargé et rempli
    const vif=await p.evaluate(()=>{const V=[...document.querySelectorAll('.vif iframe')],c=[...document.querySelectorAll('main img')].filter(i=>/\/img\/(?!piece-)[\w-]+\.webp/.test(i.src)||/\/img\/piece-/.test(i.src));
      const f=V.find(x=>x.parentElement.clientWidth>0&&x.closest('.pose'))||V.find(x=>x.parentElement.clientWidth>0);let t=0;try{t=f.contentDocument.body.innerText.length}catch(e){}
      return {n:V.length,captures:c.length,texte:t,k:+getComputedStyle(f.parentElement).getPropertyValue('--k')}});
    verif('accueil : écrans en HTML ('+JSON.stringify(vif)+')',vif.n>=6&&vif.captures===0&&vif.texte>500&&vif.k>.2);
    verif('accueil : bande des firmes',(await p.$$('[data-bande] .firme-puce')).length>20);
    verif('accueil : aperçu du comparateur (5)',(await p.$$('.apercu-ligne')).length===5);
    verif('accueil : 6 notifications au plus',(await p.$$('.notif')).length<=4);
    // l'écran qui se pose : plein cadre en haut, rangé plus bas
    await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(300);
    const q=async y=>{await p.evaluate(y=>{const e=document.querySelector('.pose');scrollTo(0,e.offsetTop+y)},y);await p.waitForTimeout(250);return +(await p.evaluate(()=>getComputedStyle(document.querySelector('.pose')).getPropertyValue('--q')||0))};
    const q0=await q(-H),q1=await q(H*1.2);verif('accueil : l\'écran se pose ('+q0+' → '+q1+')',q0<.1&&q1>.9);
    const t0=await p.evaluate(()=>[...document.querySelectorAll('.allume .m')].map(m=>+getComputedStyle(m).getPropertyValue('--w')||0));
    verif('accueil : le texte qui s\'allume ('+t0.length+' mots)',t0.length>20);
  }
  if(chemin==='comparateur/'){
    const n=await p.$$eval('#cpf-host .cpx-c',L=>L.length);verif('comparateur : cartes ('+n+')',n>=12);
    verif('comparateur : « À la une »',(await p.$$('#cpf-host .cpx-une-c')).length>=3);
    const bg=await p.$eval('#cpf-host .cpx-une-c',e=>getComputedStyle(e).backgroundImage);verif('comparateur : le verre des cartes « À la une »',bg!=='none');
    await p.evaluate(()=>scrollTo(0,0));
    const t=await p.$('#cpf-host .cpx-tailles button:nth-child(4)');if(t){await t.click();await p.waitForTimeout(400)}
    await p.evaluate(()=>cpxFiche(cpfOffres('eval')[0].id));await p.waitForTimeout(500);
    verif('comparateur : la fiche s\'ouvre',!!(await p.$('#cpf-portail .cpx-dr,#cpf-portail [role=dialog]')));
    await p.keyboard.press('Escape');await p.waitForTimeout(300);
    await p.evaluate(()=>cpfAller('guides'));await p.waitForTimeout(500);
    verif('comparateur : #guides',(await p.evaluate(()=>location.hash))==='#guides');
    await p.evaluate(()=>cpfAller('guide','apex'));await p.waitForTimeout(500);
    verif('comparateur : un guide',(await p.evaluate(()=>location.hash))==='#guide/apex'&&/Apex/.test(await p.textContent('#cpf-host')));
    await p.goBack();await p.waitForTimeout(500);verif('comparateur : le retour revient aux guides',(await p.evaluate(()=>cpf.vue))==='guides');
    await p.evaluate(()=>cpfAller('liste'));await p.waitForTimeout(400);
  }
  await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(400);
  await p.screenshot({path:S+'shots/vente-'+nom+'-'+W+'.png',fullPage:true});
  verif(nom+' : aucune erreur '+errs.slice(0,4).join(' | '),!errs.length);
  await p.close();
}
console.log(ok?'OK':'ÉCHECS',W+'x'+H);
await b.close();srv.close();process.exit(ok?0:1);
