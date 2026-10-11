// Communauté → Classement : podium (médailles or / argent / bronze), rangs, ta place mise en avant,
// périodes et critères en pastilles ; aucun montant (ni $ ni €), profils privés exclus ; rien de natif,
// rien ne déborde.
//   node sccl.mjs [largeur hauteur]   (1440 900 par défaut ; aussi 1280 800, 390 844, 360 740)
import {ouvrir,empireGros,S} from './base.mjs';
import {communaute} from './sfmock.mjs';
const W=+(process.argv[2]||1440), H=+(process.argv[3]||900);
const {p,errs,fin}=await ouvrir(8611,W,H,false);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
await empireGros(p);
await communaute(p,{});
await p.evaluate(()=>{
  const auj=todayISO(), jours={};
  for(let j=0;j<15;j++){const d=new Date(auj+'T00:00:00');d.setDate(d.getDate()-j);jours[d.toISOString().slice(0,10)]={pay:9000,pnl:500}}
  // Deux profils qui ne doivent jamais paraître : un privé (même « visible »), un qui ne veut pas être classé.
  __db['public/u10']={pseudo:'Fantome',visible:true,prive:true,autorises:[],stats:{pay:99999,nPay:40,jours},maj:Date.now()};
  __db['public/u11']={pseudo:'Discret',visible:false,stats:{pay:88888,nPay:30,jours},maj:Date.now()};
  switchView('commu');soc.onglet='classement';soc.public=null;renderCommu();
});
await p.waitForTimeout(1800);
const lire=()=>p.evaluate(()=>{
  const host=document.getElementById('soc-host');
  const noms=[...host.querySelectorAll('.cc-pod-c:not(.vide) .cc-pod-n b,.cc-cl-l .cc-cl-nom b')].map(b=>b.textContent);
  return {txt:host.innerText,noms,
    pod:[...host.querySelectorAll('.cc-pod-c')].map(c=>c.classList.contains('vide')?'vide':(c.className.match(/\bp(\d)\b/)||[])[1]),
    med:[...host.querySelectorAll('.cc-pod-c .cc-med')].map(m=>(m.className.match(/\bm(\d)\b/)||[])[1]),
    vals:[...host.querySelectorAll('.cc-pod-c.p1 .cc-pod-v b,.cc-pod-c.p2 .cc-pod-v b,.cc-pod-c.p3 .cc-pod-v b')].map(b=>+b.textContent),
    podVals:['p1','p2','p3'].map(k=>{const b=host.querySelector('.cc-pod-c.'+k+' .cc-pod-v b');return b?+b.textContent:null}),
    listVals:[...host.querySelectorAll('.cc-cl-b:not(.nc) .cc-cl-v b')].map(b=>+b.textContent),
    rangs:[...host.querySelectorAll('.cc-cl-b:not(.nc) .cc-cl-rg')].map(r=>+r.textContent),
    moi:(host.querySelector('.cc-moi')||{}).innerText||'',moiOff:!!host.querySelector('.cc-moi.off'),
    moiSurligne:!!host.querySelector('.cc-pod-c.moi,.cc-cl-l.moi'),
    per:(host.querySelector('[data-focus^="per-"][aria-checked=true]')||{}).dataset?.focus,
    crit:(host.querySelector('[data-focus^="crit-"][aria-checked=true]')||{}).dataset?.focus,
    h2:(host.querySelector('.cc-cl-tete h2')||{}).textContent};
});
const desc=l=>l.every((v,i)=>i===0||l[i-1]>=v);
// 1. Depuis le début, aux payouts
const a=await lire();
console.log(JSON.stringify({pod:a.pod,med:a.med,podVals:a.podVals,listVals:a.listVals,moi:a.moi.replace(/\s+/g,' ')}));
ok(!/[$€]/.test(a.txt),'aucun montant dans le classement (ni $ ni €)');
ok(!a.noms.includes('Fantome')&&!a.noms.includes('Discret')&&a.noms.length===7,'profils privés et « ne pas apparaître » exclus ('+a.noms.length+' traders classés)');
ok(a.pod.join(',')==='2,1,3'&&a.med.join(',')==='2,1,3','podium : 2e, 1er, 3e, médailles d’argent, d’or et de bronze');
ok(desc(a.podVals.concat(a.listVals))&&desc(a.rangs.map(r=>-r)),'rangs dans l’ordre, du plus de payouts au moins ('+a.podVals.concat(a.listVals).join(' ')+')');
ok(/1er/.test(a.moi)&&/sur 7/.test(a.moi)&&a.moiSurligne,'ta place mise en avant : « '+a.moi.replace(/\s+/g,' ')+' », ta ligne surlignée');
await p.screenshot({path:S+'shots/sccl_'+W+'.png'});
// « Ta place » amène à ta ligne et la fait briller
await p.click('#soc-host .cc-moi');await p.waitForTimeout(250);
ok(await p.evaluate(()=>!!document.querySelector('#soc-host .moi.flash')),'« Ta place » : ta ligne s’allume');
// 2. Toutes les périodes et les deux critères : jamais de montant, toujours dans l’ordre
const per=['jour','semaine','mois','tout'], crit=['pay','verts'];
let tous=true, ordres=true, seg=true;
for(const c of crit)for(const x of per){
  await p.evaluate(([x,c])=>{soc.periode=x;CC.critere=c;renderCommu()},[x,c]);await p.waitForTimeout(150);
  const r=await lire();
  if(/[$€]/.test(r.txt)){tous=false;console.log('  montant :',x,c)}
  if(!desc(r.podVals.filter(v=>v!=null).concat(r.listVals))){ordres=false;console.log('  ordre :',x,c,r.podVals,r.listVals)}
  if(r.per!=='per-'+x||r.crit!=='crit-'+c)seg=false;
}
ok(tous,'aucun montant sur les 4 périodes × 2 critères');
ok(ordres,'classement dans l’ordre sur chaque période et chaque critère');
ok(seg,'la période et le critère choisis sont allumés (aria-checked)');
// 3. Au clavier : flèches dans les pastilles de période, le focus suit
await p.evaluate(()=>{soc.periode='tout';CC.critere='pay';renderCommu();document.querySelector('#soc-host [data-focus="per-tout"]').focus()});
await p.keyboard.press('ArrowLeft');await p.waitForTimeout(150);
const k=await p.evaluate(()=>({per:soc.periode,f:document.activeElement&&document.activeElement.dataset.focus}));
ok(k.per==='mois'&&k.f==='per-mois','flèche gauche : « Ce mois », le focus reste sur la pastille');
await p.evaluate(()=>{document.querySelector('#soc-host [data-focus="crit-pay"]').focus()});
await p.keyboard.press('ArrowRight');await p.waitForTimeout(150);
const k2=await p.evaluate(()=>({c:CC.critere,h:document.querySelector('.cc-cl-tete h2').textContent}));
ok(k2.c==='verts'&&/jours verts/.test(k2.h),'critère « Jours verts » au clavier : '+k2.h);
await p.screenshot({path:S+'shots/sccl_verts_'+W+'.png'});
// 4. Hors du classement : la raison est dite
await p.evaluate(async()=>{const d=getUserData();d.social.visible=false;await socPublier();soc.public=null;soc.periode='tout';CC.critere='pay';renderCommu()});
await p.waitForTimeout(1500);
const b=await lire();
ok(b.moiOff&&/Apparaître dans le classement/.test(b.moi)&&!b.noms.includes('TomJedusor'),'hors du classement : « '+b.moi.replace(/\s+/g,' ')+' »');
await p.evaluate(async()=>{const d=getUserData();d.social.visible=true;await socPublier();soc.public=null;renderCommu()});
await p.waitForTimeout(1500);
// 5. Rien de natif, pas de « title », rien ne déborde, coins arrondis, cibles tactiles
const d=await p.evaluate(()=>{
  const vw=innerWidth, out=[], carres=[];
  const coupe=e=>{for(let a=e.parentElement;a&&a!==document.body;a=a.parentElement){const s=getComputedStyle(a);if(/(hidden|auto|scroll|clip)/.test(s.overflowX)||/(hidden|clip)/.test(s.overflow))return true}return false};
  document.querySelectorAll('#soc-host *').forEach(e=>{if(e.closest('svg,[aria-hidden=true]'))return;const q=e.getBoundingClientRect();if(!q.width||!q.height)return;
    const s=getComputedStyle(e);if(s.display==='none'||s.visibility==='hidden')return;
    if((q.right>vw+1.5||q.left<-1.5)&&!coupe(e))out.push(String(e.className).split(' ')[0]||e.tagName)});
  document.querySelectorAll('#soc-host .cc *').forEach(e=>{
    if(/^(INPUT|IMG|CANVAS|SVG|PATH|I|B|EM|SPAN|SMALL|U|LI|OL)$/i.test(e.tagName)||e.closest('svg'))return;
    const r=e.getBoundingClientRect();if(r.width<70||r.height<26||r.width>=innerWidth-4)return;
    const s=getComputedStyle(e);if(s.display==='none'||s.visibility==='hidden')return;
    const rad=Math.max(parseFloat(s.borderTopLeftRadius)||0,parseFloat(s.borderBottomRightRadius)||0);if(rad>=6)return;
    const bg=(s.backgroundColor!=='rgba(0, 0, 0, 0)'&&!/, 0\)$/.test(s.backgroundColor))||s.backgroundImage!=='none';
    if(!(bg||/inset/.test(s.boxShadow)))return;carres.push(String(e.className).split(' ')[0]||e.tagName)});
  const petits=innerWidth<=720?[...document.querySelectorAll('#soc-host .cc :is(button,[role=radio])')].filter(b=>{const r=b.getBoundingClientRect();return r.width&&r.height&&(r.height<40||r.width<40)})
    .map(b=>String(b.className).split(' ')[0]||b.textContent.trim().slice(0,10)):[];
  return {page:document.documentElement.scrollWidth>vw+1,out:[...new Set(out)],carres:[...new Set(carres)],petits:[...new Set(petits)],
    titres:document.querySelectorAll('#soc-host [title]').length,natifs:document.querySelectorAll('#soc-host select,#soc-host .cc input').length};
});
ok(!d.page&&!d.out.length,'rien ne déborde à '+W+' px'+(d.out.length?' : '+d.out.join(', '):''));
ok(!d.carres.length,'aucun bloc à coins carrés'+(d.carres.length?' : '+d.carres.join(', '):''));
ok(d.titres===0&&d.natifs===0&&natives===0,'aucune bulle « title », aucun contrôle natif, aucune boîte du navigateur');
if(W<=720)ok(!d.petits.length,'cibles tactiles d’au moins 40 px'+(d.petits.length?' : '+d.petits.join(', '):''));
await p.evaluate(()=>{const b=document.querySelector('#soc-host .cc-cl-b');if(b){b.scrollIntoView({block:'start'});window.scrollBy(0,-120)}});await p.waitForTimeout(300);
await p.screenshot({path:S+'shots/sccl_liste_'+W+'.png'});
console.log(errs.length?errs:'NO ERRORS');
if(errs.length)process.exitCode=1;
await fin();
