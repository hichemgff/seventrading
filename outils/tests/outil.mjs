// Le convertisseur et la calculatrice (⌘D / ⌘E, outilOuvrir d'index.html) au design d'Apple (7 novembre 2026 : « adapte-les au
// design actuel du site, ils sont encore sur l'ancien design »).
//   node outil.mjs [1440 900]   (et 390 844 ; JD_CLAIR=1 pour le mode clair)
import {ouvrir,empireGros,S} from './base.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),clair=process.env.JD_CLAIR==='1';
const {p,errs,fin}=await ouvrir(8961+(W===1440?0:1),W,H,false);
const natives=[];p.on('dialog',d=>{natives.push(d.message());d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const sfx=W+(clair?'_clair':'');
await empireGros(p);
await p.evaluate(()=>{window.saveUserData=async d=>{userDataCache=d}});
// ── Le convertisseur ──
await p.evaluate(()=>outilOuvrir('conv'));await p.waitForTimeout(400);
const st=await p.evaluate(()=>{const c=s=>getComputedStyle(document.querySelector(s));const o=c('.outil'),i=c('.cv-in'),x=c('.cv-in input'),b=c('.cv-in b'),t=document.getElementById('outil-rate');
  return {rayon:parseFloat(o.borderTopLeftRadius),bord:o.borderTopWidth,ombre:o.boxShadow,police:x.fontFamily,mono:/Mono|monospace/i.test(x.fontFamily+b.fontFamily+c('.outil-f').fontFamily),
    champ:i.backgroundColor,champBord:i.borderTopWidth,sym:b.color,type:t.type,fleches:t.type==='number',val:t.value,haut:c('.outil-h').backgroundImage,maj:c('.cv-f>span').textTransform}});
ok(st.rayon>=24&&st.bord==='0px'&&!/212, 175, 55/.test(st.ombre),'la plaque de verre d’Apple : '+st.rayon+' px d’arrondi, plus de cadre ni de lueur d’or');
ok(!st.mono&&st.maj==='none','la police d’Apple partout (plus de chasse fixe), les libellés sans majuscules espacées');
ok(st.champBord==='0px'&&/118, 118, 128/.test(st.champ),'des champs remplis au gris d’iOS, sans liseré');
ok(!/212, 175, 55|241, 219, 148/.test(st.sym),'« $ » et « € » en gris, plus en or ('+st.sym+')');
ok(st.type==='text'&&st.val==='1,13345','le taux : un champ maison qui écrit « '+st.val+' » à la française (plus le champ numérique du navigateur)');
await p.fill('#outil-usd','1133,45');await p.waitForTimeout(150);
ok(await p.evaluate(()=>document.getElementById('outil-eur').value.replace(/\s/g,' '))==='1 000','1 133,45 $ font 1 000 € au taux par défaut');
await p.fill('#outil-rate','1,2');await p.press('#outil-rate','Enter');await p.waitForTimeout(300);
ok(await p.evaluate(()=>Math.abs(getUserData().taux-1.2)<1e-9),'un taux tapé avec une virgule s’enregistre (1,2)');
await p.fill('#outil-rate','abc');await p.press('#outil-rate','Enter');await p.waitForTimeout(300);
ok(await p.evaluate(()=>getUserData().taux===1.2&&document.getElementById('outil-rate').value==='1,2'),'un taux illisible n’est pas pris : le taux d’avant revient');
await p.fill('#outil-usd','');await p.waitForTimeout(100);
ok(await p.evaluate(()=>getComputedStyle(document.getElementById('outil-rap')).display==='none'),'sans montant, pas de filet vide en bas');
await p.click('#outil-rate');await p.waitForTimeout(250);
const sh0=await p.evaluate(()=>getComputedStyle(document.querySelector('.cv-in')).boxShadow);
await p.click('#outil-usd');await p.waitForTimeout(250);
ok(await p.evaluate(sh0=>{const s=getComputedStyle(document.querySelector('.cv-in')).boxShadow;return s!==sh0&&!/212, 175, 55/.test(s)&&getComputedStyle(document.getElementById('outil-usd')).outlineStyle==='none'},sh0),'au focus : l’anneau gris autour du champ, plus de cadre d’or dedans');
await p.screenshot({path:S+'shots/outil_conv_'+sfx+'.png'});
// ── La calculatrice ──
await p.evaluate(()=>outilOnglet('calc'));await p.waitForTimeout(300);
for(const k of ['8','5','×','3','+','5','9'])await p.click('.ca-k:text-is("'+k+'")');
const ca=await p.evaluate(()=>({res:document.getElementById('outil-res').textContent,exp:document.getElementById('outil-exp').value}));
ok(ca.res==='314','85 × 3 + 59 = '+ca.res+' (au pavé)');
const cs=await p.evaluate(()=>{const c=s=>getComputedStyle(document.querySelector(s));const d=c('.ca-k:not(.op):not(.eff):not(.eg)'),o=c('.ca-k.op'),e=c('.ca-k.eg');
  return {d:d.backgroundColor,o:o.backgroundColor,oc:o.color,e:e.backgroundImage,ec:e.color,r:parseFloat(d.borderTopLeftRadius),h:parseFloat(d.height),b:d.borderTopWidth}});
ok(cs.b==='0px'&&cs.r>=20&&cs.h>=48,'les touches : des capsules grises de '+cs.h+' px, sans liseré');
ok(!/212, 175, 55/.test(cs.oc+cs.o),'les opérations en gris plus clair, plus en or');
ok(/gradient/.test(cs.e)&&/rgba\(2\d\d, 1[6-9]\d, [3-9]\d, 0\.[1-4]/.test(cs.e),'« = », l’action principale : la capsule teintée d’or (jamais d’or plein)');
await p.click('.ca-k.eg');await p.waitForTimeout(200);
ok(await p.evaluate(()=>document.querySelectorAll('#outil-hist .ca-h').length===1),'« = » garde le calcul dans l’historique');
await p.fill('#outil-exp','2+*');await p.waitForTimeout(100);
ok(await p.evaluate(()=>{const r=document.getElementById('outil-res');return r.classList.contains('ko')&&!/255, 69, 58/.test(getComputedStyle(r).color)}),'un calcul illisible : « — » en gris (le rouge ne dit qu’une perte)');
await p.screenshot({path:S+'shots/outil_calc_'+sfx+'.png'});
// ── Rien de natif, rien qui déborde, Échap ferme ──
ok(await p.evaluate(()=>!document.querySelector('.outil select,.outil [title],.outil input[type=number],.outil input[type=checkbox]')),'rien de natif : ni liste, ni bulle title, ni champ numérique, ni case');
ok(await p.evaluate(()=>{const o=document.querySelector('.outil').getBoundingClientRect();return o.left>=0&&o.right<=innerWidth&&document.documentElement.scrollWidth<=innerWidth}),'la fenêtre tient dans l’écran');
await p.keyboard.press('Escape');await p.waitForTimeout(200);
ok(await p.evaluate(()=>!document.getElementById('outil-overlay').classList.contains('on')),'Échap la ferme');
ok(!natives.length,'aucune fenêtre native');
ok(!errs.length,'aucune erreur'+(errs.length?' : '+errs.slice(0,2).join(' | '):''));
await fin();
