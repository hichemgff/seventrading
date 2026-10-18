// Communauté → Classement des payouts (18 octobre 2026 : « pour les classements laisser seulement les payouts », « seuls
// les payouts avec un certificat sont comptabilisés ») : podium (médailles or / argent / bronze), rangs, ta place mise en
// avant, périodes en pastilles, plus de critère « Jours verts » ; un payout sans le certificat de la prop firm (rangé dans
// le coffre-fort) ne compte pas, « Certifier » l'ajoute ; aucun montant (ni $ ni €), profils privés exclus ; rien de
// natif, rien ne déborde.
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
  // Mes payouts : tous certifiés (le certificat rangé dans le coffre-fort, relié au payout) sauf les deux derniers.
  const d=getUserData(), P=d.accounting.payouts.slice().sort((a,b)=>a.date<b.date?-1:1);
  d.vault=(d.vault||[]).concat(P.slice(0,-2).map((x,i)=>({id:'cert'+i,name:'certificat-'+i+'.pdf',type:'application/pdf',size:1000,added:x.date,date:x.date,propfirm:x.propfirm,account:x.account,amount:x.amount,payout:x.id,doc:'preuve'})));
  window.__nCert=P.length-2;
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
{const c=await p.evaluate(()=>({n:window.__nCert,pub:__db['public/moi'].stats.nPay,pod:+(document.querySelector('#soc-host .cc-pod-c.moi .cc-pod-v b,#soc-host .cc-cl-l.moi .cc-cl-v b')||{}).textContent,
   crit:document.querySelectorAll('#soc-host [data-focus^="crit-"]').length,cert:(document.querySelector('#soc-host .cc-cert')||{}).innerText||''}));
 ok(c.pub===c.n&&c.pod===c.n,'seuls les payouts certifiés comptent : '+c.n+' sur '+(c.n+2)+' (profil publié : '+c.pub+', classement : '+c.pod+')');
 ok(!c.crit&&/2 payouts sans certificat/.test(c.cert)&&/Certifier/.test(c.cert),'plus de critère « Jours verts » ; « '+c.cert.replace(/\s+/g,' ')+' »');}
await p.screenshot({path:S+'shots/sccl_'+W+'.png'});
// « Ta place » amène à ta ligne et la fait briller
await p.click('#soc-host .cc-moi');await p.waitForTimeout(250);
ok(await p.evaluate(()=>!!document.querySelector('#soc-host .moi.flash')),'« Ta place » : ta ligne s’allume');
// 2. Toutes les périodes : jamais de montant, toujours dans l’ordre
const per=['jour','semaine','mois','tout'];
let tous=true, ordres=true, seg=true;
for(const x of per){
  await p.evaluate(x=>{soc.periode=x;renderCommu()},x);await p.waitForTimeout(150);
  const r=await lire();
  if(/[$€]/.test(r.txt)){tous=false;console.log('  montant :',x)}
  if(!desc(r.podVals.filter(v=>v!=null).concat(r.listVals))){ordres=false;console.log('  ordre :',x,r.podVals,r.listVals)}
  if(r.per!=='per-'+x)seg=false;
}
ok(tous,'aucun montant sur les 4 périodes');
ok(ordres,'classement dans l’ordre sur chaque période');
ok(seg,'la période choisie est allumée (aria-checked)');
// 3. Au clavier : flèches dans les pastilles de période, le focus suit
await p.evaluate(()=>{soc.periode='tout';renderCommu();document.querySelector('#soc-host [data-focus="per-tout"]').focus()});
await p.keyboard.press('ArrowLeft');await p.waitForTimeout(150);
const k=await p.evaluate(()=>({per:soc.periode,f:document.activeElement&&document.activeElement.dataset.focus}));
ok(k.per==='mois'&&k.f==='per-mois','flèche gauche : « Ce mois », le focus reste sur la pastille');
// 3 bis. « Certifier » : la feuille des certificats ; « Ajouter le certificat » range le fichier dans le coffre-fort,
// le payout compte.
await p.evaluate(()=>{soc.periode='tout';renderCommu()});await p.waitForTimeout(150);
await p.evaluate(()=>document.querySelector('#soc-host .cc-cert').click());await p.waitForTimeout(500);
const f=await p.evaluate(()=>({on:document.getElementById('sf-prof').classList.contains('on'),l:document.querySelectorAll('#sf-prof .cm-cert-i').length,
  sans:document.querySelectorAll('#sf-prof .cm-cert-i:not(.ok)').length,pied:(document.querySelector('#sf-prof .cm-cert-n')||{}).innerText}));
ok(f.on&&f.l>=3&&f.sans===2,'la feuille des certificats : '+f.l+' payouts, '+f.sans+' sans certificat (« '+f.pied+' »)');
await p.screenshot({path:S+'shots/sccl_cert_'+W+'.png'});
const [fc]=await Promise.all([p.waitForEvent('filechooser'),p.evaluate(()=>document.querySelector('#sf-prof .cm-cert-i:not(.ok) .cm-btn').click())]);
await fc.setFiles({name:'certificat-apex.pdf',mimeType:'application/pdf',buffer:Buffer.from('%PDF-1.4 certificat')});
await p.waitForTimeout(1600);
const g=await p.evaluate(()=>({sans:document.querySelectorAll('#sf-prof .cm-cert-i:not(.ok)').length,v:(getUserData().vault||[]).filter(x=>x.doc==='preuve'&&x.payout).length,
  pub:(__db['public/moi'].stats||{}).nPay,n:window.__nCert}));
ok(g.sans===1&&g.pub===g.n+1,'un certificat ajouté : il reste '+g.sans+' payout sans certificat, '+g.pub+' payouts comptés');
await p.evaluate(()=>spFermer(true));await p.waitForTimeout(300);
// 4. Hors du classement : la raison est dite
await p.evaluate(async()=>{const d=getUserData();d.social.visible=false;await socPublier();soc.public=null;soc.periode='tout';renderCommu()});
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
