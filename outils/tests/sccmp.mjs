// Communauté → Comparer : un menu déroulant par trader (replié par défaut), « Regroupé » par défaut
// (les trades copiés sur des comptes linkés n'en font qu'un, « ×N comptes »), « Par compte » (un
// graphique par compte), rail de dates maison, vraies bougies, rejeu, plein écran, tracé de secours,
// même bougie et consensus ; couleurs de la charte, rien de natif, rien ne déborde.
//   node sccmp.mjs [largeur hauteur]   (1440 900 par défaut ; aussi 1280 800, 390 844, 360 740)
import {ouvrir,empireGros,S} from './base.mjs';
import {communaute} from './sfmock.mjs';
const W=+(process.argv[2]||1440), H=+(process.argv[3]||900);
const {p,errs,fin}=await ouvrir(8437,W,H,false);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
const appels=[];
await p.route('**/api/bougies**',r=>{
  const u=new URL(r.request().url()); appels.push(u.searchParams.get('sym'));
  const tf=u.searchParams.get('tf'), pas={'1m':60,'5m':300,'15m':900,'1h':3600}[tf]||300;
  const de=Math.floor(+u.searchParams.get('de')/pas)*pas, a=+u.searchParams.get('a');
  const b=[];for(let t=de;t<=a;t+=pas){const o=20600+Math.sin(t/2400)*700;const c=20600+Math.sin((t+pas)/2400)*700;b.push([t,o,Math.max(o,c)+12,Math.min(o,c)-12,c])}
  r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({sym:u.searchParams.get('sym'),tf,demande:tf,bougies:b})});
});
await empireGros(p);
await communaute(p,{});
const COMPTES=['Apex 50K','Apex 50K #2','Apex 50K #3','Apex 50K #4','Apex 50K #5'];
const avant=await p.evaluate((COMPTES)=>{
  const auj=todayISO();
  // Un trader au contrat inconnu (prix du pétrole, ancien format) : l'ancien tracé en secours.
  __db['partage/u9']={pseudo:'OilMan',jours:{[auj]:['15:31:00|15:40:00|72.5|72.9|L|1|400|540|Live CL']},maj:Date.now()};
  // Hichem : cinq comptes linkés, les mêmes trades copiés sur chacun, plus un trade sur un seul compte.
  const base=[['15:31:05','15:38:40',20410.25,20432.5,'L',2],['15:52:10','16:04:00',20455,20441.25,'S',2],['16:20:30','16:41:15',20398.5,20446,'L',3],['17:05:00','17:12:30',20500,20488.75,'L',1]];
  const L=[];
  COMPTES.forEach(c=>base.forEach(([t0,t1,e,s,sens,q])=>{const pts=(s-e)*(sens==='L'?1:-1);L.push([t0,t1,e,s,sens,q,Math.round((pts*2*q-1.24*q)*100)/100,0,c,'MNQ','P'].join('|'))}));
  L.push(['18:02:00','18:09:30',20520.5,20531,'L',1,19.76,0,'Apex 50K #2','MNQ','P'].join('|'));
  const h=new Date(auj+'T00:00:00');h.setDate(h.getDate()-3);const iso3=h.toISOString().slice(0,10);
  // Et des semaines de séances partagées avant : un rail de jours plus long que la page (le cas qui faisait déborder Comparer).
  const J={[auj]:L,[iso3]:L.slice(0,8)};
  for(let k=5;k<=62;k++){const d=new Date(auj+'T12:00:00');d.setDate(d.getDate()-k);if(d.getDay()===0||d.getDay()===6)continue;
    const iso=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');if(!J[iso])J[iso]=L.slice(0,2)}
  __db['partage/u8']={pseudo:'Hichem',jours:J,maj:Date.now()};
  switchView('commu');soc.onglet='comparer';soc.partage=null;renderCommu();
  return {net:Math.round(L.reduce((s,x)=>s+Number(x.split('|')[6]),0)*100)/100,brut:L.length,iso3};
},COMPTES);
await p.waitForTimeout(2500);

// Comparer tient dans la page : sa colonne ne prend jamais la largeur du rail des jours ni d'un graphique (la page
// coupe ce qui dépasse : l'utilisateur voyait chaque trader coupé avant son net, et la vitesse du rejeu coupée).
const tient=()=>p.evaluate(()=>{
  const cc=document.querySelector('#soc-host .cc'), R=cc.getBoundingClientRect(), hors=[];
  const voir=(sel,dans)=>document.querySelectorAll(sel).forEach(e=>{const q=e.getBoundingClientRect();if(!q.width||!q.height)return;
    const b=(dans?e.closest(dans):cc).getBoundingClientRect();if(q.right>b.right+1||q.left<b.left-1)hors.push(sel.replace('#soc-host ','')+' +'+Math.round(Math.max(q.right-b.right,b.left-q.left))+' px')});
  voir('#soc-host .cc>*');voir('#soc-host .cc-tr');voir('#soc-host .cc-tete-h>*','.cc-tete');
  // Une ligne : qui (pseudo, « N comptes · N trades » et ses heures), la frise, le net, le chevron (« .cc-chif » est retiré :
  // ses comptes et ses trades sont passés sous le pseudo, .cc-qui-m).
  ['.cc-qui','.cc-qui-m','.cc-fr','.cc-net','.cc-chev'].forEach(x=>voir('#soc-host '+x,'.cc-tr'));
  voir('#soc-host .cc-rp','.cc-tr');voir('#soc-host .cc-rp>*','.cc-rp');voir('#soc-host .sg.sg-com','.cc-tr');
  const f=document.querySelector('#soc-host .cc-rail-f'), on=f&&f.querySelector('.cc-j.on'), fr=f&&f.getBoundingClientRect(), o=on&&on.getBoundingClientRect();
  return {col:Math.round(parseFloat(getComputedStyle(cc).gridTemplateColumns)),w:Math.round(R.width),right:Math.round(R.right),vw:innerWidth,hors:[...new Set(hors)],
    rail:f?{sw:f.scrollWidth,cw:f.clientWidth,n:f.querySelectorAll('.cc-j').length,vu:!!(o&&o.left>=fr.left-1&&o.right<=fr.right+1)}:null};
});
const t0=await tient();
ok(t0.col<=t0.w+1&&t0.right<=t0.vw&&!t0.hors.length,'Comparer tient dans la page à '+W+' px malgré '+(t0.rail&&t0.rail.n)+' jours partagés (colonne '+t0.col+' px pour '+t0.w+')'+(t0.hors.length?' — dépasse : '+t0.hors.slice(0,6).join(', '):''));
ok(t0.rail&&t0.rail.sw>t0.rail.cw+40&&t0.rail.vu,'le rail des jours défile dans sa case ('+(t0.rail&&t0.rail.sw)+' px dans '+(t0.rail&&t0.rail.cw)+'), le jour choisi visible');

// 1. Le rail de dates et les menus déroulants, repliés par défaut
const s1=await p.evaluate(()=>{
  const us=socSourcesCmp(), jours={};us.forEach(u=>Object.keys(u.jours).forEach(i=>{if(u.jours[i].length)(jours[i]=jours[i]||[]).push(u.uid)}));
  const iso=soc.jourCmp;
  return {select:document.querySelectorAll('#soc-host select').length,puces:document.querySelectorAll('#soc-host .cc-j').length,dates:Object.keys(jours).length,
    on:(document.querySelector('#soc-host .cc-j.on')||{}).dataset?.iso,iso,attendu:jours[iso].length,
    communs:[...document.querySelectorAll('#soc-host .cc-j.commun')].map(b=>b.dataset.iso).every(i=>jours[i].length>=2),
    trs:document.querySelectorAll('#soc-host .cc-tr').length,
    replies:[...document.querySelectorAll('#soc-host .cc-tr-b')].every(b=>b.getAttribute('aria-expanded')==='false'),
    caches:[...document.querySelectorAll('#soc-host .cc-tr-p')].every(x=>x.hidden&&!x.children.length),
    graphes:document.querySelectorAll('#soc-host .sg').length};
});
console.log(JSON.stringify(s1));
ok(s1.select===0&&s1.puces===s1.dates&&s1.on===s1.iso,'rail de dates maison (aucun <select>) : '+s1.puces+' jours, le jour choisi allumé');
ok(s1.communs,'les jours communs à deux traders sont mis en avant');
ok(s1.trs===s1.attendu&&s1.trs>=2,'un menu déroulant par trader du jour ('+s1.trs+')');
ok(s1.replies&&s1.caches&&s1.graphes===0,'tous repliés par défaut, aucun graphique avant de déplier');
const tete=await p.evaluate(()=>{const el=[...document.querySelectorAll('#soc-host .cc-tr')].find(x=>x.dataset.uid==='u8');
  return {txt:el.querySelector('.cc-tr-b').innerText.replace(/\s+/g,' '),av:!!el.querySelector('.sf-av'),c:el.style.getPropertyValue('--cc-t'),fr:el.querySelectorAll('.cc-fr i').length}});
ok(/Hichem/.test(tete.txt)&&/5 comptes/.test(tete.txt)&&/5 trades/.test(tete.txt)&&tete.av&&tete.c&&tete.fr===5,'en-tête : avatar, pseudo, couleur, 5 comptes, 5 trades, frise ('+tete.txt+')');
ok(tete.txt.includes('+$'+avant.net.toLocaleString('en-US',{minimumFractionDigits:2})),'le net du jour est la vraie somme des comptes (+$'+avant.net+')');
await p.screenshot({path:S+'shots/sccmp_ferme_'+W+'.png'});

// 2. Déplier au clavier : Regroupé par défaut, un seul graphique, les copies réunies
await p.evaluate(()=>{const el=[...document.querySelectorAll('#soc-host .cc-tr')].find(x=>x.dataset.uid==='u8');el.querySelector('.cc-tr-b').focus()});
await p.keyboard.press('Enter');
await p.waitForTimeout(2200);
const s2=await p.evaluate(()=>{const el=[...document.querySelectorAll('#soc-host .cc-tr')].find(x=>x.dataset.uid==='u8');
  const r=el.querySelector('[role=radio][aria-checked=true]');
  return {exp:el.querySelector('.cc-tr-b').getAttribute('aria-expanded'),vis:!el.querySelector('.cc-tr-p').hidden,mode:r&&r.textContent,
    sg:el.querySelectorAll('.sg.sg-com').length,canv:[...el.querySelectorAll('.sg.sg-com')].filter(e=>e.querySelector('canvas')).length,
    lignes:el.querySelectorAll('.cc-tl-l').length,x:[...el.querySelectorAll('.cc-tl .cc-x')].map(e=>[e.textContent,e.dataset.tip]),
    autres:[...document.querySelectorAll('#soc-host .cc-tr')].filter(x=>x.dataset.uid!=='u8').every(x=>x.querySelector('.cc-tr-b').getAttribute('aria-expanded')==='false')}});
console.log(JSON.stringify(s2.x[0]));
ok(s2.exp==='true'&&s2.vis&&s2.autres,'Entrée sur l’en-tête : son menu s’ouvre (aria-expanded), les autres restent repliés');
ok(s2.mode==='Regroupé','« Regroupé » est choisi par défaut');
ok(s2.sg===1&&s2.canv===1,'regroupé : un seul graphique en bougies pour toute la journée ('+s2.sg+')');
ok(s2.lignes===5&&s2.x.length===4&&s2.x.every(([t,tip])=>t.trim()==='×5 comptes'&&COMPTES.every(c=>tip.includes(c))),
  'les trades copiés sur 5 comptes n’en font qu’un (« ×5 comptes », bulle des comptes), le trade à part reste : '+s2.lignes+' lignes');
ok(appels.length>0&&appels.every(s=>s==='MNQ'),'contrat du partage ou deviné au niveau des prix : '+[...new Set(appels)].join(','));

// 3. Le rejeu, en regroupé
const id=await p.evaluate(()=>{const el=[...document.querySelectorAll('#soc-host .cc-tr')].find(x=>x.dataset.uid==='u8');return el.querySelector('.sg[data-sgc]').dataset.sgc});
const r1=await p.evaluate(id=>{const G=scGraphes[id],E=rpEtat[id];const B=rpBornes(E.l);rpAller(id,B.d+Math.round((B.f-B.d)/2));
  return {mi:G.n,tot:G.barres.length,h:document.getElementById('rp-h-'+id).textContent,cc:!!G.cc}},id);
await p.waitForTimeout(300);
ok(r1.mi>0&&r1.mi<r1.tot&&/^\d\d:\d\d$/.test(r1.h),'rejeu regroupé : '+r1.mi+' bougies sur '+r1.tot+' à '+r1.h); ok(!r1.cc,'aucune étiquette « ×N » sur le graphique');
await p.evaluate(id=>{document.getElementById('blk-'+id).scrollIntoView({block:'start'});window.scrollBy(0,-110)},id);await p.waitForTimeout(400);
await p.screenshot({path:S+'shots/sccmp_rejeu_'+W+'.png'});
const t1=await tient();
ok(t1.col<=t1.w+1&&!t1.hors.length,'déplié : le trader, son net, son chevron, la barre du rejeu (vitesse comprise) et le graphique tiennent dans la page'+(t1.hors.length?' — dépasse : '+t1.hors.slice(0,6).join(', '):''));
await p.evaluate(id=>rpJouer(id),id);await p.waitForTimeout(700);
const joue=await p.evaluate(id=>{const g=document.getElementById('rp-go-'+id);return {on:g.getAttribute('aria-pressed'),t:rpEtat[id].t}},id);
await p.evaluate(id=>rpJouer(id),id);
ok(joue.on==='true'&&joue.t!=null,'« Rejouer la séance » lance le rejeu (bouton en pause, aria-pressed)');
await p.evaluate(id=>rpStop(id),id);await p.waitForTimeout(300);
ok(await p.evaluate(id=>scGraphes[id].n===scGraphes[id].barres.length&&document.getElementById('rp-x-'+id).hidden,id),'voir tout : toutes les bougies, « Voir tout » se cache');
const lr=await p.evaluate(id=>scGraphes[id].chart.timeScale().getVisibleLogicalRange().from,id);
ok(lr>=0,'le cadrage reste sur la séance après le rejeu (premier index visible '+Math.round(lr)+')');
// La vitesse : des pastilles, pas de liste native
const v=await p.evaluate(()=>{const b=document.querySelector('#soc-host .cc-vit [data-v="150"]');b.click();return {s:soc.vitesse,on:b.getAttribute('aria-checked')}});
ok(v.s===150&&v.on==='true','vitesse du rejeu en pastilles (×5 choisi)');
await p.evaluate(()=>{const el=[...document.querySelectorAll('#soc-host .cc-tr')].find(x=>x.dataset.uid==='u8');el.scrollIntoView({block:'start'});window.scrollBy(0,-110)});await p.waitForTimeout(300);
await p.screenshot({path:S+'shots/sccmp_groupe_'+W+'.png'});

// 4. Plein écran : le même bloc, le graphique suit la taille ; Échap ferme
await p.evaluate(id=>wowCineOuvrir('blk-'+id),id);await p.waitForTimeout(700);
const pe=await p.evaluate(()=>{const c=document.querySelector('#wow-cine .sg-com .sg-c');return c?{w:c.clientWidth,cv:!!c.querySelector('canvas'),tk:document.getElementById('wow-cine-tk').textContent}:null});
ok(pe&&pe.cv&&pe.w>300,'plein écran : graphique en bougies ('+(pe&&pe.w)+' px, net '+(pe&&pe.tk)+')');
await p.screenshot({path:S+'shots/sccmp_plein_'+W+'.png'});
await p.keyboard.press('Escape');
// La fermeture s'anime : on attend qu'elle soit finie (4 s au plus, une machine chargée la ralentit).
await p.waitForFunction(id=>{const b=document.getElementById('blk-'+id);return !document.getElementById('wow-cine')&&!!(b&&b.closest('#soc-host'))},id,{timeout:4000}).catch(()=>{});
ok(await p.evaluate(id=>!document.getElementById('wow-cine')&&!!document.getElementById('blk-'+id).closest('#soc-host'),id),'Échap ferme le plein écran, le bloc revient à sa place');

// 5. Par compte : un graphique par compte, rejeu compris ; le choix se garde
await p.evaluate(()=>{const el=[...document.querySelectorAll('#soc-host .cc-tr')].find(x=>x.dataset.uid==='u8');el.querySelector('[role=radio][data-focus$="-compte"]').click()});
await p.waitForTimeout(2400);
const s5=await p.evaluate(()=>{const el=[...document.querySelectorAll('#soc-host .cc-tr')].find(x=>x.dataset.uid==='u8');
  return {sg:el.querySelectorAll('.sg.sg-com').length,canv:[...el.querySelectorAll('.sg.sg-com')].filter(e=>e.querySelector('canvas')).length,
    tetes:[...el.querySelectorAll('.cc-vue-h b')].map(b=>b.textContent),x:el.querySelectorAll('.cc-tl .cc-x').length}});
ok(s5.sg===5&&s5.canv===5&&s5.tetes.join('|')===COMPTES.join('|')&&s5.x===0,'« Par compte » : un graphique en bougies par compte ('+s5.canv+'/'+s5.sg+'), sans « ×N »');
const r5=await p.evaluate(()=>{const el=[...document.querySelectorAll('#soc-host .cc-tr')].find(x=>x.dataset.uid==='u8');const id=el.querySelectorAll('.sg[data-sgc]')[1].dataset.sgc;
  const G=scGraphes[id],E=rpEtat[id],B=rpBornes(E.l);rpAller(id,B.d+Math.round((B.f-B.d)*.4));const r={mi:G.n,tot:G.barres.length};rpStop(id);return r});
ok(r5.mi>0&&r5.mi<r5.tot,'rejeu par compte : '+r5.mi+' bougies sur '+r5.tot);
await p.evaluate(()=>{const el=[...document.querySelectorAll('#soc-host .cc-tr')].find(x=>x.dataset.uid==='u8');el.scrollIntoView({block:'start'});window.scrollBy(0,-110)});await p.waitForTimeout(300);
await p.screenshot({path:S+'shots/sccmp_compte_'+W+'.png'});
await p.evaluate(()=>renderCommu());await p.waitForTimeout(1600);
const s6=await p.evaluate(()=>{const el=[...document.querySelectorAll('#soc-host .cc-tr')].find(x=>x.dataset.uid==='u8');
  return {exp:el.querySelector('.cc-tr-b').getAttribute('aria-expanded'),sg:el.querySelectorAll('.sg.sg-com').length}});
ok(s6.exp==='true'&&s6.sg===5,'après un nouveau rendu, le trader reste déplié et « Par compte »');
// Retour à Regroupé au clavier (flèche dans le groupe de choix)
await p.evaluate(()=>{const el=[...document.querySelectorAll('#soc-host .cc-tr')].find(x=>x.dataset.uid==='u8');el.querySelector('[role=radio][aria-checked=true]').focus()});
await p.keyboard.press('ArrowLeft');await p.waitForTimeout(1600);
const s7=await p.evaluate(()=>{const el=[...document.querySelectorAll('#soc-host .cc-tr')].find(x=>x.dataset.uid==='u8');
  return {sg:el.querySelectorAll('.sg.sg-com').length,f:document.activeElement&&document.activeElement.textContent}});
ok(s7.sg===1&&s7.f==='Regroupé','flèche gauche : retour à « Regroupé » (un graphique), le focus suit');

// 6. Un autre jour dans le rail : le choix du trader se garde pendant la visite
await p.evaluate(iso=>{document.querySelector('#soc-host .cc-j[data-iso="'+iso+'"]').click()},avant.iso3);
await p.waitForTimeout(1800);
const s8=await p.evaluate(()=>{const el=[...document.querySelectorAll('#soc-host .cc-tr')].find(x=>x.dataset.uid==='u8');
  return {iso:soc.jourCmp,exp:el&&el.querySelector('.cc-tr-b').getAttribute('aria-expanded'),sg:el?el.querySelectorAll('.sg.sg-com').length:-1,
    canv:el?[...el.querySelectorAll('.sg.sg-com')].filter(e=>e.querySelector('canvas')).length:-1}});
ok(s8.iso===avant.iso3&&s8.exp==='true'&&s8.sg===1&&s8.canv===1,'autre jour du rail : Hichem toujours déplié, regroupé, bougies dessinées');
await p.evaluate(()=>{const b=[...document.querySelectorAll('#soc-host .cc-j')].pop();b.click()});await p.waitForTimeout(1500);
// Le cas signalé par l'utilisateur : un jour seul, puis un jour commun (plusieurs traders, la même bougie, le consensus),
// puis « Seulement les jours communs » : Comparer ne s'élargit jamais, le jour choisi reste visible dans son rail.
const t2=await tient();
await p.evaluate(()=>document.querySelector('#soc-host .cc-sw').click());await p.waitForTimeout(1500);
const t3=await tient();
await p.evaluate(()=>document.querySelector('#soc-host .cc-sw').click());await p.waitForTimeout(1500);
const t4=await tient();
const tj=[t2,t3,t4];
ok(tj.every(t=>t.col<=t.w+1&&t.right<=t.vw&&!t.hors.length&&t.rail&&t.rail.vu),'jour commun puis « Seulement les jours communs » (et retour) : Comparer reste dans la page, le jour choisi visible ('
  +tj.map(t=>t.col+'/'+t.w+' px'+(t.hors.length?' dépasse : '+t.hors.slice(0,3).join(', '):'')).join(' · ')+')');

// 7. Le tracé de secours (contrat inconnu)
await p.evaluate(()=>{const el=[...document.querySelectorAll('#soc-host .cc-tr')].find(x=>x.dataset.uid==='u9');el.querySelector('.cc-tr-b').click()});
await p.waitForTimeout(1500);
const oil=await p.evaluate(()=>{const v=[...document.querySelectorAll('#soc-host .cc-tr')].find(x=>x.dataset.uid==='u9');if(!v)return 'absent';
  const r=v.querySelector('.sc-repli');return (r&&!r.hidden?'repli':'pas de repli')+' · '+v.querySelector('.sg-etat').textContent});
ok(/^repli/.test(oil),'contrat inconnu : '+oil);

// 8. La même bougie et le consensus, sur les trades regroupés
const s9=await p.evaluate(()=>({sec:[...document.querySelectorAll('#soc-host .cc-sec h3')].map(h=>h.textContent),mb:document.querySelectorAll('#soc-host .cc-mb-c').length}));
ok(s9.sec.length===2&&/même bougie/.test(s9.sec[0])&&/consensus/.test(s9.sec[1])&&s9.mb>0,'la même bougie ('+s9.mb+' bougies) et le consensus du jour');

// 9. La charte : couleurs des traders, rien de natif, pas de bulle « title »
const s10=await p.evaluate(()=>{
  const hex=h=>{h=h.trim().replace('#','');return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16))};
  const hsl=([r,g,b])=>{r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn;if(!d)return {h:0,s:0,l};const s=d/(1-Math.abs(2*l-1));
    let h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;h*=60;if(h<0)h+=360;return {h,s,l}};
  const cols=[...new Set([...document.querySelectorAll('#soc-host .cc-tr')].map(x=>x.style.getPropertyValue('--cc-t').trim()))];
  // vert, turquoise / cyan, jaune, or / ambre, rouge : interdits pour une couleur de trader
  const mauvaises=CC_COULEURS.concat(SOC_COULEURS).filter(c=>{const x=hsl(hex(c));return x.s>.25&&(x.h<12||x.h>352||(x.h>=25&&x.h<=205))});
  return {cols,dans:cols.every(c=>CC_COULEURS.includes(c)),distinctes:cols.length===document.querySelectorAll('#soc-host .cc-tr').length,mauvaises,
    titres:document.querySelectorAll('#soc-host [title],#wow-cine [title]').length,
    natifs:document.querySelectorAll('#soc-host select,#soc-host .cc input[type=checkbox]').length};
});
ok(s10.dans&&s10.distinctes&&!s10.mauvaises.length,'une couleur par trader, distinctes, ni vert, ni rouge, ni or, ni turquoise ('+s10.cols.join(' ')+')'+(s10.mauvaises.length?' — '+s10.mauvaises.join(','):''));
ok(s10.titres===0&&s10.natifs===0&&natives===0,'aucune bulle « title », aucun menu ni case native, aucune boîte du navigateur');

// 10. Rien ne déborde, coins arrondis (replié, puis tout déplié)
const deborde=()=>p.evaluate(()=>{
  const vw=innerWidth, out=[];
  const coupe=e=>{for(let a=e.parentElement;a&&a!==document.body;a=a.parentElement){const s=getComputedStyle(a);if(/(hidden|auto|scroll|clip)/.test(s.overflowX)||/(hidden|clip)/.test(s.overflow))return true}return false};
  document.querySelectorAll('#soc-host *').forEach(e=>{if(e.closest('svg,[aria-hidden=true]'))return;const q=e.getBoundingClientRect();if(!q.width||!q.height)return;
    const s=getComputedStyle(e);if(s.display==='none'||s.visibility==='hidden')return;
    if((q.right>vw+1.5||q.left<-1.5)&&!coupe(e))out.push((e.className&&String(e.className).split(' ')[0])||e.tagName)});
  const carres=[];
  document.querySelectorAll('#soc-host .cc *').forEach(e=>{
    if(/^(TABLE|TBODY|TR|TD|TH|INPUT|IMG|CANVAS|SVG|PATH|LINE|CIRCLE|RECT|TEXT|G|I|B|EM|SPAN|SMALL|U)$/i.test(e.tagName)||e.closest('svg,.sg-zone,.tv-plot'))return;
    const r=e.getBoundingClientRect();if(r.width<70||r.height<26||r.width>=innerWidth-4)return;
    const s=getComputedStyle(e);if(s.display==='none'||s.visibility==='hidden')return;
    const rad=Math.max(parseFloat(s.borderTopLeftRadius)||0,parseFloat(s.borderBottomRightRadius)||0);if(rad>=6)return;
    const bg=(s.backgroundColor!=='rgba(0, 0, 0, 0)'&&!/, 0\)$/.test(s.backgroundColor))||s.backgroundImage!=='none';
    const b3=['Top','Right','Bottom','Left'].filter(k=>parseFloat(s['border'+k+'Width'])>0).length>=3;
    if(!(bg||b3||/inset/.test(s.boxShadow)))return;
    const pa=e.parentElement,ps=pa&&getComputedStyle(pa);if(ps&&parseFloat(ps.borderTopLeftRadius)>=6&&ps.overflow!=='visible')return;
    carres.push(String(e.className).split(' ')[0]||e.tagName)});
  return {page:document.documentElement.scrollWidth>vw+1,sw:document.documentElement.scrollWidth,out:[...new Set(out)].slice(0,6),carres:[...new Set(carres)].slice(0,6)};
});
const d1=await deborde();
await p.evaluate(()=>ccTout(true));await p.waitForTimeout(2500);
await p.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=600){scrollTo(0,y);await new Promise(r=>setTimeout(r,30))}scrollTo(0,0)});
const d2=await deborde();
ok(!d1.page&&!d1.out.length&&!d2.page&&!d2.out.length,'rien ne déborde à '+W+' px (replié puis tout déplié)'+(d1.out.concat(d2.out).length?' : '+d1.out.concat(d2.out).join(', '):'')+(d2.page?' page '+d2.sw:''));
ok(!d1.carres.length&&!d2.carres.length,'aucun bloc à coins carrés'+(d1.carres.concat(d2.carres).length?' : '+d1.carres.concat(d2.carres).join(', '):''));
// Au doigt : des cibles d'au moins 40 px
if(W<=720){
  const pet=await p.evaluate(()=>[...document.querySelectorAll('#soc-host .cc :is(button,[role=radio]),#soc-host .cc-tr-b')].filter(b=>{const r=b.getBoundingClientRect();return r.width&&r.height&&getComputedStyle(b).visibility!=='hidden'&&(r.height<40||r.width<40)})
    .map(b=>(String(b.className).split(' ')[0]||b.textContent.trim().slice(0,12))+' '+Math.round(b.getBoundingClientRect().width)+'×'+Math.round(b.getBoundingClientRect().height)));
  ok(!pet.length,'cibles tactiles d’au moins 40 px'+(pet.length?' : '+[...new Set(pet)].slice(0,6).join(', '):''));
}
await p.screenshot({path:S+'shots/sccmp_'+W+'.png',fullPage:true});

// 11. Le partage porte le contrat et le fuseau du relevé
const sh=await p.evaluate(()=>{const d=getUserData();const k=Object.keys(d.accounts).find(n=>d.accounts[n].funded&&d.accounts[n].funded.tv);
  d.accounts[k].funded.tv.trades.forEach(t=>t.sym='MNQZ6');d.tvFuseau='America/New_York';
  const J=socTradesPartages(d);const x=Object.values(J)[0][0].split('|');return x.slice(9)});
ok(sh[0]==='MNQ'&&sh[1]==='NY','partage : contrat et fuseau ajoutés ('+sh.join(', ')+')');
console.log(errs.length?errs:'NO ERRORS');
if(errs.length)process.exitCode=1;
await fin();
