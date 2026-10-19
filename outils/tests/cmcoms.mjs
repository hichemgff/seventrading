// La Communauté : répondre à un commentaire, liker un commentaire, et le certificat d'un payout entier dans la
// publication en grand (il était coupé en bas).
//   node cmcoms.mjs 1440 900 [strict]   (strict : la règle des commentaires refuse le champ « re » : l'enveloppe le garde)
import {ouvrir,empireGros} from './base.mjs';
import {communaute} from './sfmock.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),STRICT=process.argv[4]==='strict';
const {p,errs,fin}=await ouvrir(8723+(W%13)+(STRICT?2:0),W,H,false);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const shot=n=>p.screenshot({path:'shots/cmcoms_'+n+'_'+W+(STRICT?'_strict':'')+'.png'});
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
await empireGros(p);await communaute(p,{});
if(STRICT)await p.evaluate(()=>{
  // une règle stricte des commentaires : seulement uid, pseudo, texte, cree
  const F=window.fbFns, add=F.addDoc;
  F.addDoc=async(c,v)=>{if(/\/comments$/.test(c.path)&&Object.keys(v).some(k=>!['uid','pseudo','texte','cree'].includes(k))){const e=new Error('denied');e.code='permission-denied';throw e}return add(c,v)};
});
await p.evaluate(()=>{switchView('commu');soc.onglet='fil';soc.posts=null;soc.public=null;soc.partage=null;renderCommu()});
await p.waitForTimeout(2500);

// ═══ 1. Les commentaires d'une publication : chacun son cœur ═══
await p.evaluate(()=>document.querySelector('#sf-p-p0').scrollIntoView({block:'center'}));
await p.waitForTimeout(900);
const ap=await p.evaluate(()=>[...document.querySelectorAll('#sf-ap-p0 .cm-c')].map(r=>({t:r.innerText.trim(),coeur:!!r.querySelector('.cm-c-l')})));
ok(ap.length===2&&ap.every(x=>x.coeur),'les deux derniers commentaires sous la publication, chacun son cœur');
await p.click('#sf-p-p0 .cm-voir');await p.waitForTimeout(600);
const L=await p.evaluate(()=>[...document.querySelectorAll('#sf-com-p0 .cm-c')].map(r=>({cid:r.dataset.cid,m:r.querySelector('.cm-c-m').innerText})));
ok(L.length===2&&L.every(x=>/Répondre/.test(x.m)),'les commentaires ouverts : « Répondre » sous chacun');

// ═══ 2. Liker un commentaire (votes.<uid>.c) ═══
await p.click('#sf-com-p0 .cm-c[data-cid="c1"] .cm-c-l');await p.waitForTimeout(500);
const v1=await p.evaluate(()=>({db:__db['posts/p0'].votes.moi,b:document.querySelector('#sf-com-p0 .cm-c[data-cid="c1"] .cm-c-l').getAttribute('aria-pressed'),
  m:document.querySelector('#sf-com-p0 .cm-c[data-cid="c1"] .cm-c-m').innerText,lab:document.querySelector('#sf-com-p0 .cm-c[data-cid="c1"] .cm-c-l').getAttribute('aria-label')}));
ok(v1.db&&Array.isArray(v1.db.c)&&v1.db.c.includes('c1')&&v1.b==='true'&&/1 like/.test(v1.m)&&/Liker le commentaire d/.test(v1.lab),'liker c1 : votes.moi.c = '+JSON.stringify(v1.db&&v1.db.c)+', le cœur plein, « 1 like »');
await p.click('#sf-p-p0 .cm-respect');await p.waitForTimeout(400);
const v2=await p.evaluate(()=>__db['posts/p0'].votes.moi);
ok(v2.l===true&&v2.c&&v2.c.includes('c1'),'liker la publication garde le like du commentaire');
await p.click('#sf-com-p0 .cm-c[data-cid="c1"] .cm-c-l');await p.waitForTimeout(500);
ok(await p.evaluate(()=>{const v=__db['posts/p0'].votes.moi;return v.l===true&&!(v.c||[]).includes('c1')&&document.querySelector('#sf-com-p0 .cm-c[data-cid="c1"] .cm-c-l').getAttribute('aria-pressed')==='false'}),'un second clic retire le like du commentaire (la publication reste likée)');
await p.click('#sf-com-p0 .cm-c[data-cid="c1"] .cm-c-l');await p.waitForTimeout(400);
// un like refusé par Firestore : le cœur revient, le message le dit
await p.evaluate(()=>{window.__ud=fbFns.updateDoc;fbFns.updateDoc=async()=>{const e=new Error('denied');e.code='permission-denied';throw e}});
await p.click('#sf-com-p0 .cm-c[data-cid="c2"] .cm-c-l');await p.waitForTimeout(700);
ok(await p.evaluate(()=>document.querySelector('#sf-com-p0 .cm-c[data-cid="c2"] .cm-c-l').getAttribute('aria-pressed')==='false'&&!(__db['posts/p0'].votes.moi.c||[]).includes('c2')),'un like refusé : le cœur revient vide');
await p.evaluate(()=>{fbFns.updateDoc=window.__ud});

// ═══ 3. Répondre ═══
await p.click('#sf-com-p0 .cm-c[data-cid="c1"] .cm-c-rep');await p.waitForTimeout(400);
const r1=await p.evaluate(()=>({val:document.querySelector('#sf-ci-p0').value,foc:document.activeElement&&document.activeElement.id,ban:(document.querySelector('#sf-re-p0')||{}).innerText,hid:document.querySelector('#sf-re-p0').hidden}));
ok(r1.val==='@Eyniss '&&r1.foc==='sf-ci-p0'&&/Réponse à @Eyniss/.test(r1.ban)&&!r1.hid,'« Répondre » : « '+r1.val+'» dans le champ, qui prend la main ; le bandeau « '+r1.ban.trim()+' »');
await p.keyboard.type('oui, sur le 1 min');await p.keyboard.press('Enter');await p.waitForTimeout(800);
const r2=await p.evaluate(()=>{const k=Object.keys(__db).filter(k=>/^posts\/p0\/comments\//.test(k));const d=k.map(x=>Object.assign({id:x.split('/').pop()},__db[x]));
  return {docs:d,rl:[...document.querySelectorAll('#sf-com-p0 .cm-c-rs .cm-c.rep')].map(r=>r.querySelector('p').innerText),
    ban:document.querySelector('#sf-re-p0').hidden,nc:__db['posts/p0'].nCom,men:!!document.querySelector('#sf-com-p0 .cm-c.rep .cm-men[role=link]')}});
const rep=r2.docs.find(x=>x.uid==='moi');
ok(rep&&(STRICT?(!rep.re&&/JDS:\{"re":"c1"\}$/.test(rep.texte)):rep.re==='c1'),STRICT?'la règle refuse « re » : la réponse part avec son enveloppe ('+(rep&&rep.texte)+')':'la réponse : re = c1');
ok(r2.rl.length===1&&/@Eyniss oui, sur le 1 min/.test(r2.rl[0])&&r2.ban&&r2.nc===3&&r2.men,'rangée sous c1, la mention mène au profil, le bandeau parti, nCom = '+r2.nc);
await shot('fil');
await p.click('#sf-com-p0 .cm-c-voir');await p.waitForTimeout(300);
const r3=await p.evaluate(()=>({n:document.querySelectorAll('#sf-com-p0 .cm-c.rep').length,t:document.querySelector('#sf-com-p0 .cm-c-voir').innerText,e:document.querySelector('#sf-com-p0 .cm-c-voir').getAttribute('aria-expanded'),f:document.activeElement.className}));
ok(r3.n===0&&/Voir la réponse/.test(r3.t)&&r3.e==='false'&&/cm-c-voir/.test(r3.f),'replier les réponses : « '+r3.t+' », le focus reste');
await p.keyboard.press('Enter');await p.waitForTimeout(300);
ok(await p.evaluate(()=>document.querySelectorAll('#sf-com-p0 .cm-c.rep').length===1),'Entrée : elles reviennent');
await p.click('#sf-com-p0 .cm-c.rep .cm-c-rep');await p.waitForTimeout(300);
ok(await p.evaluate(()=>document.querySelector('#sf-ci-p0').value===''),'répondre à sa propre réponse : pas de mention de soi');
await p.keyboard.type('et toi ?');await p.keyboard.press('Enter');await p.waitForTimeout(800);
ok(await p.evaluate(()=>document.querySelectorAll('#sf-com-p0 .cm-c-rs .cm-c.rep').length===2),'une réponse à une réponse se range sous le même commentaire');
await p.click('#sf-com-p0 .cm-c[data-cid="c2"] .cm-c-rep');await p.waitForTimeout(300);
await p.keyboard.press('Escape');await p.waitForTimeout(200);
ok(await p.evaluate(()=>document.querySelector('#sf-ci-p0').value===''&&document.querySelector('#sf-re-p0').hidden),'Échap : on ne répond plus, la mention s’en va');
const nAvant=await p.evaluate(()=>document.querySelectorAll('#sf-com-p0 .cm-c').length);
await p.click('#sf-com-p0 .cm-c.rep .cm-c-sup');await p.waitForTimeout(300);
await p.evaluate(()=>{const b=[...document.querySelectorAll('.jda-ov button,.jda button')].find(b=>/Supprimer/.test(b.innerText)&&b.offsetParent);if(b)b.click()});
await p.waitForTimeout(700);
ok(await p.evaluate(n=>document.querySelectorAll('#sf-com-p0 .cm-c').length===n-1,nAvant),'supprimer sa réponse (confirmé dans la fenêtre maison)');

// ═══ 4. En grand (depuis Explorer : dans le Fil, la publication déjà affichée s'éclaire à sa place) ═══
await p.evaluate(()=>{soc.onglet='explorer';renderCommu()});await p.waitForTimeout(800);
await p.evaluate(()=>cmPostOuvrir('p0',['p0']));await p.waitForTimeout(1200);
const g1=await p.evaluate(()=>({n:document.querySelectorAll('#cm-pv .cm-coms .cm-c').length,on:!!document.querySelector('#cm-pv .cm-coms.on'),l:document.querySelector('#cm-pv .cm-c[data-cid="c1"] .cm-c-l').getAttribute('aria-pressed')}));
ok(g1.on&&g1.n>=3&&g1.l==='true','en grand : les commentaires ouverts ('+g1.n+'), mon like sur c1');
await p.click('#cm-pv .cm-c[data-cid="c2"] .cm-c-rep');await p.waitForTimeout(300);
ok(await p.evaluate(()=>document.activeElement&&!!document.activeElement.closest('#cm-pv')&&document.querySelector('#cm-pv #sf-ci-p0').value==='@SniperNQ '),'en grand : « Répondre » met la mention dans le champ de la publication en grand');
await p.keyboard.press('Escape');await p.waitForTimeout(250);
ok(await p.evaluate(()=>!!document.querySelector('#cm-pv.on')&&document.querySelector('#cm-pv #sf-ci-p0').value===''),'en grand : Échap cesse de répondre sans fermer la publication');
await shot('grand');
await p.keyboard.press('Escape');await p.waitForTimeout(300);
ok(await p.evaluate(()=>!document.querySelector('#cm-pv.on')),'Échap encore : la publication se ferme');

// ═══ 5. Le certificat d'un payout, entier dans la publication en grand (une image, puis deux) ═══
for(const multi of [false,true]){
  const r=await p.evaluate(async(multi)=>{
    const d=getUserData(), P=d.accounting.payouts.slice().sort((a,b)=>a.date<b.date?1:-1);
    const R=await cmCertImage('pay',P[0].id); if(!R)return {err:'pas de certificat'};
    const now=Date.now(), id=multi?'pc2':'pc';
    __db['posts/'+id]={uid:'moi',pseudo:'TomJedusor',texte:'Mon payout, certificat à l’appui.',img:true,cree:now-5*6e4,votes:{u2:{l:true}},nCom:0,cat:'payout',
      pay:{id:P[0].id,f:P[0].propfirm,c:P[0].account||P[0].propfirm,v:P[0].amount,d:P[0].date,n:1,cert:true}};
    __db['postImg/'+id]={uid:'moi',data:R.url};
    if(multi){__db['posts/'+id].ni=2;__db['postImg/'+id+'_2']={uid:'moi',data:__db['postImg/p2'].data}}
    soc.posts=null;soc.onglet='explorer';renderCommu();return {id};
  },multi);
  ok(!r.err,'le certificat dessiné ('+(r.err||r.id)+')');
  await p.waitForTimeout(1800);
  await p.evaluate(id=>cmPostOuvrir(id,[id]),r.id);await p.waitForTimeout(1500);
  const m=await p.evaluate(()=>{
    const q=s=>document.querySelector(s), img=q('#cm-pv .cm-media-img img')||q('#cm-pv .cm-car-s img');
    if(!img||!img.naturalWidth)return {err:'pas d’image'};
    const b=img.getBoundingClientRect(), k=Math.min(b.width/img.naturalWidth,b.height/img.naturalHeight), h=img.naturalHeight*k;
    const vis={top:b.top+(b.height-h)/2,bottom:b.top+(b.height+h)/2};
    let e=img.parentElement, coupe='';
    while(e&&e!==document.body){const cs=getComputedStyle(e);if(cs.overflowY!=='visible'||cs.overflowX!=='visible'){const pb=e.getBoundingClientRect();if(vis.bottom>pb.bottom+1||vis.top<pb.top-1){coupe='par '+e.className;break}}e=e.parentElement}
    const band=q('#cm-pv .cm-pb');if(band&&!coupe){const bb=band.getBoundingClientRect();if(bb.top<vis.bottom-1&&bb.bottom>vis.top)coupe='sous la bande'}
    return {coupe,h:Math.round(h)};
  });
  ok(!m.err&&!m.coupe,'en grand, le certificat'+(multi?' (carrousel de deux images)':'')+' se voit entier ('+(m.err||m.coupe||m.h+' px de haut')+')');
  await shot(multi?'cert_multi':'cert');
  await p.keyboard.press('Escape');await p.waitForTimeout(300);
}
ok(natives===0,'rien de natif ('+natives+')');
ok(await p.evaluate(()=>!document.querySelector('#view-commu [title],#cm-pv [title]')),'aucune bulle title');
console.log(errs.length?errs.slice(0,8).join('\n'):'NO ERRORS');
if(errs.length)process.exitCode=1;
await fin();
