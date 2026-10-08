// Les certificats : payout et challenge validé, dessinés en image, à télécharger, partager, publier.
import {ouvrir,empireGros,S} from './base.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900);
const {p,errs,fin}=await ouvrir(8444,W,H,false);
let natif=0;p.on('dialog',d=>{natif++;d.dismiss()});
const ok=(c,m)=>console.log((c?'OK    ':'ÉCHEC ')+m);
await empireGros(p);
await p.evaluate(()=>{window.saveUserData=async d=>{userDataCache=d};switchView('payout')});await p.waitForTimeout(900);
const dims=()=>p.evaluate(async()=>{const b=await createImageBitmap(VC.blob);return b.width+'×'+b.height});
// Depuis la vitrine du coffre
await p.evaluate(()=>document.querySelector('.vt-vits .vt-ce').click());
await p.waitForSelector('#vc-ov.on .vc-cadre img',{timeout:10000});await p.waitForTimeout(300);
ok(await dims()==='1080×1350','le certificat de payout est une image de 1080 × 1350');
await p.screenshot({path:S+'shots/certificat_'+W+'.png'});
ok(await p.evaluate(()=>/PAYOUT/.test(VC.C.titre)&&VC.C.lignes.length===6&&/^MT-\d{4}-P/.test(VC.C.serie)),'il porte le titre, six informations et un numéro');
// Le nom affiché
await p.fill('#vc-ov .vc-in','Hichem T.');await p.evaluate(()=>document.querySelector('#vc-ov .vc-in').dispatchEvent(new Event('change')));
await p.waitForFunction(()=>VC.C&&VC.C.nomAffiche==='Hichem T.',null,{timeout:8000}).catch(()=>{});
ok(await p.evaluate(()=>VC.nom==='Hichem T.'&&VC.C.nomAffiche==='Hichem T.'),'le nom se change et le certificat se redessine');
// Story
await p.evaluate(()=>vcFormat('story'));await p.waitForFunction(()=>VC.rendu==='story'&&document.querySelector('.vc-cadre.story img'),null,{timeout:8000}).catch(()=>{});
ok(await dims()==='1080×1920','le format story fait 1080 × 1920');
await p.screenshot({path:S+'shots/certificat_story_'+W+'.png'});
await p.evaluate(()=>vcFormat('post'));await p.waitForFunction(()=>VC.rendu==='post',null,{timeout:8000}).catch(()=>{});
// Télécharger
const [dl]=await Promise.all([p.waitForEvent('download',{timeout:8000}),p.evaluate(()=>vcTelecharger())]);
ok(/^certificat-payout-.+\.png$/.test(dl.suggestedFilename()),'Télécharger donne un PNG nommé ('+dl.suggestedFilename()+')');
// Publier dans la communauté : le compositeur du Fil reçoit l'image et un texte
await p.evaluate(()=>vcCommunaute());await p.waitForTimeout(1500);
ok(await p.evaluate(()=>currentView==='commu'&&typeof soc.img==='string'&&soc.img.startsWith('data:image/jpeg')&&soc.img.length<900000),'Publier envoie l’image (compressée) au Fil de la communauté');
// Challenge validé
await p.evaluate(()=>{switchView('payout');vtVitOnglet('chal')});await p.waitForTimeout(700);
await p.evaluate(()=>document.querySelector('.vt-vits .vt-ce.chal').click());
await p.waitForSelector('#vc-ov.on .vc-cadre img',{timeout:10000});await p.waitForTimeout(300);
ok(await p.evaluate(()=>VC.C.titre==='CHALLENGE'&&VC.C.sous==='VALIDÉ'&&/^MT-\d{4}-C/.test(VC.C.serie)),'l’onglet Challenges validés ouvre un certificat « Challenge validé »');
await p.keyboard.press('Escape');await p.waitForTimeout(400);
ok(await p.evaluate(()=>!document.querySelector('#vc-ov.on')),'Échap ferme la fenêtre');
// Depuis la vitrine du tableau de bord
await p.evaluate(()=>{vtVitOnglet('pay');switchView('home')});await p.waitForTimeout(900);
await p.evaluate(()=>document.querySelector('#acc2 .a2-ce[role=button]').click());
await p.waitForSelector('#vc-ov.on .vc-cadre img',{timeout:10000});
ok(true,'un certificat de la vitrine du tableau de bord s’ouvre aussi');
ok(natif===0,'aucune boîte native');
console.log(errs.join('\n')||'NO ERRORS');
await fin();
