// Communauté → Comparer : les vraies bougies sous les trades partagés, rejeu compris.
//   node sccmp.mjs [largeur hauteur]
import {ouvrir,empireGros,S} from './base.mjs';
import {communaute} from './sfmock.mjs';
const W=+(process.argv[2]||1440), H=+(process.argv[3]||900);
const {p,errs,fin}=await ouvrir(8437,W,H,false);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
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
// Un trader au contrat inconnu (prix du pétrole, ancien format) : l'ancien tracé en secours.
await p.evaluate(()=>{
  const auj=todayISO();
  __db['partage/u9']={pseudo:'OilMan',jours:{[auj]:['15:31:00|15:40:00|72.5|72.9|L|1|400|540|Live CL'],[todayISO()]:['15:31:00|15:40:00|72.5|72.9|L|1|400|540|Live CL']},maj:Date.now()};
  switchView('commu');soc.onglet='comparer';soc.partage=null;renderCommu();
});
await p.waitForTimeout(2500);
const st=await p.evaluate(()=>({vues:document.querySelectorAll('.soc-vue').length,sg:document.querySelectorAll('.soc-vue .sg.sg-com').length,
  canv:[...document.querySelectorAll('.soc-vue .sg.sg-com')].filter(e=>e.querySelector('canvas')).length,
  repli:[...document.querySelectorAll('.soc-vue .sc-repli')].filter(e=>!e.hidden).length,
  syms:[...document.querySelectorAll('.soc-vue .sg-sym')].map(e=>e.textContent)}));
console.log(JSON.stringify(st));
ok(st.vues>0&&st.sg===st.vues,'un graphique en bougies par séance comparée ('+st.sg+'/'+st.vues+')');
ok(st.canv>=st.vues-st.repli&&st.canv>0,'bougies dessinées ('+st.canv+')');
ok(appels.length>0&&appels.every(s=>s==='MNQ'),'contrat deviné au niveau des prix (ancien partage) : '+[...new Set(appels)].join(','));
// Le rejeu : bougies et trades jusqu'à l'instant choisi
const id=await p.evaluate(()=>Object.keys(scGraphes)[0]);
const r1=await p.evaluate(id=>{const G=scGraphes[id],E=rpEtat[id];const B=rpBornes(E.l);rpAller(id,B.d+Math.round((B.f-B.d)/2));return {mi:G.n,tot:G.barres.length}},id);
await p.waitForTimeout(300);
ok(r1.mi>0&&r1.mi<r1.tot,'rejeu : '+r1.mi+' bougies sur '+r1.tot+' à mi-séance');
await p.evaluate(id=>{document.getElementById('blk-'+id).scrollIntoView({block:'start'});window.scrollBy(0,-90)},id);await p.waitForTimeout(400);
await p.screenshot({path:S+'shots/sccmp_rejeu_'+W+'.png'});
await p.evaluate(id=>rpStop(id),id);await p.waitForTimeout(300);
ok(await p.evaluate(id=>scGraphes[id].n===scGraphes[id].barres.length,id),'voir tout : toutes les bougies');
const lr=await p.evaluate(id=>scGraphes[id].chart.timeScale().getVisibleLogicalRange().from,id);
ok(lr>=0,'le cadrage reste sur la séance après le rejeu (premier index visible '+Math.round(lr)+')');
await p.screenshot({path:S+'shots/sccmp_'+W+'.png'});
// Plein écran : le même bloc, le graphique suit la taille
await p.evaluate(id=>wowCineOuvrir('blk-'+id),id);await p.waitForTimeout(700);
const pe=await p.evaluate(id=>{const c=document.querySelector('#wow-cine .sg-com .sg-c');return c?{w:c.clientWidth,cv:!!c.querySelector('canvas')}:null},id);
ok(pe&&pe.cv&&pe.w>300,'plein écran : graphique en bougies ('+(pe&&pe.w)+' px)');
await p.screenshot({path:S+'shots/sccmp_plein_'+W+'.png'});
await p.evaluate(()=>wowCineFermer());await p.waitForTimeout(400);
// Le partage porte désormais le contrat et le fuseau du relevé
const sh=await p.evaluate(()=>{const d=getUserData();const k=Object.keys(d.accounts).find(n=>d.accounts[n].funded&&d.accounts[n].funded.tv);
  d.accounts[k].funded.tv.trades.forEach(t=>t.sym='MNQZ6');d.tvFuseau='America/New_York';
  const J=socTradesPartages(d);const x=Object.values(J)[0][0].split('|');return x.slice(9)});
ok(sh[0]==='MNQ'&&sh[1]==='NY','partage : contrat et fuseau ajoutés ('+sh.join(', ')+')');
// Le contrat inconnu revient à l'ancien tracé
const oil=await p.evaluate(()=>{const v=[...document.querySelectorAll('.soc-vue')].find(x=>/OilMan/.test(x.textContent));if(!v)return 'absent';
  const r=v.querySelector('.sc-repli');return (r&&!r.hidden?'repli':'pas de repli')+' · '+v.querySelector('.sg-etat').textContent});
ok(/^repli/.test(oil)||oil==='absent','contrat inconnu : '+oil);
console.log(errs.length?errs:'NO ERRORS');
await fin();
