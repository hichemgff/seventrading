// La bibliothèque du Mode Trading et le bloc des obligations US :
// les fonctions Vercel (api/serie, api/macro, api/marche ?q=ndx|resultats100, api/taux ?q=oblig|histo) sur des relevés
// réels sans réseau (mt-biblio.json, mtdonnees.mjs), puis la salle : la Fed et les obligations en deux blocs, les
// obligations (5 échéances, graphique d'historique et ses périodes, courbe des taux, pentes, inversion, retard dit),
// la bibliothèque (ouvrir, chercher, catégories, sous-catégories, aperçus vivants, ajouter, ajouter deux fois avec
// d'autres réglages, chaque type d'élément rendu sur les échantillons, retirer, gardé après réouverture), les sources
// muettes, rien qui déborde, aucun title, rien de natif, cibles de 40 px au doigt, mouvement réduit.
//   node mtbiblio.mjs [1440 900]      (et 390 844 pour mobile)
import {ouvrir,empireGros,S} from './base.mjs';
import {api,apiBib,BIB} from './mtdonnees.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<600;
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};

// ══════════ Les fonctions Vercel, sur les relevés réels ══════════
let r=await apiBib('serie.js',{s:'NQ=F',p:'1J'});
ok(r.st===200&&r.corps.b.length>200&&r.corps.b.every(b=>b.length===5&&b[2]>=b[3])&&r.corps.pc===30898.25&&/s-maxage=60/.test(r.cache),'api/serie : le NQ de la séance ('+r.corps.b.length+' bougies de 5 min, clôture d’avant '+r.corps.pc+')');
r=await apiBib('serie.js',{s:'NQ=F',p:'1A'});
ok(r.st===200&&r.corps.b.length>240&&r.corps.per==='1A'&&/s-maxage=3600/.test(r.cache),'api/serie : un an de séances ('+r.corps.b.length+'), cache d’une heure');
r=await apiBib('serie.js',{l:'NQ=F,ES=F,^VIX,XLK,ZZZ',p:'1J'});
ok(r.st===200&&Object.keys(r.corps.series).length===4&&r.corps.manque.join()==='ZZZ'&&r.corps.series['^VIX'].c.length>50,'api/serie (aperçus) : quatre symboles d’un coup, l’inconnu dans « manque »');
ok((await apiBib('serie.js',{l:Array.from({length:21},(_,i)=>'S'+i).join(','),p:'1J'})).st===400,'api/serie : plus de 20 symboles refusés');
ok((await apiBib('serie.js',{s:'ZZZ',p:'1M'})).st===404&&(await apiBib('serie.js',{s:'<x>',p:'1M'})).st===400,'api/serie : symbole introuvable → 404, symbole invalide → 400');
ok((await apiBib('serie.js',{s:'NQ=F',p:'1J'},['yahoo'])).st===502,'api/serie : Yahoo muet → 502');
r=await apiBib('taux.js',{q:'oblig'});
const OB=r.corps.taux;
ok(r.st===200&&['3m','2','5','10','30'].every(k=>OB[k]&&OB[k].src==='marketwatch'&&OB[k].s5.length>OB[k].s.length)&&OB['3m'].p===4.161&&OB['5'].p===4.983,
  'api/taux (obligations) : 3 mois '+OB['3m'].p+' %, 2 ans '+OB['2'].p+', 5 ans '+OB['5'].p+', 10 ans '+OB['10'].p+', 30 ans '+OB['30'].p+' ; cinq séances au pas de 15 min');
r=await apiBib('taux.js',{q:'oblig'},['mw']);
ok(r.st===200&&['3m','5','10'].every(k=>r.corps.taux[k].src==='yahoo'&&r.corps.taux[k].s5.length>r.corps.taux[k].s.length)&&['2','30'].every(k=>r.corps.taux[k].src==='tresor')&&r.corps.manque.includes('marketwatch'),
  'MarketWatch muet : Yahoo pour le 3 mois, le 5 et le 10 ans (^IRX, ^FVX, ^TNX), le Trésor pour le reste');
r=await apiBib('taux.js',{q:'oblig'},['mw','yahoo']);
ok(r.st===200&&['3m','2','5','10','30'].every(k=>r.corps.taux[k]&&r.corps.taux[k].src==='tresor')&&r.corps.taux['3m'].p===4.25&&r.corps.taux['5'].p===5.02,'MarketWatch et Yahoo muets : les cinq échéances du Trésor (3 mois 4,25 %, 5 ans 5,02 %)');
r=await apiBib('taux.js',{q:'histo',p:'1A'});
const HI=r.corps;
ok(r.st===200&&['3m','2','5','10','30'].every(k=>HI.taux[k].length>240)&&HI.courbe.mat.length===13&&HI.courbe.der.d==='2026-10-09'&&HI.courbe.m1.d==='2026-09-09'&&HI.courbe.a1.d==='2025-10-09'&&/s-maxage=10800/.test(r.cache),
  'api/taux (historique) : un an de clôtures du Trésor ('+HI.taux['10'].length+' séances), la courbe le '+HI.courbe.der.d+', un mois et un an plus tôt');
r=await apiBib('taux.js',{q:'histo',p:'5A'});
ok(r.st===200&&r.corps.taux['10'].length<120&&r.corps.taux['10'].every((x,i,a)=>!i||x[0]>a[i-1][0]),'api/taux (cinq ans) : en semaines ('+r.corps.taux['10'].length+' points), dans l’ordre');
ok((await apiBib('taux.js',{q:'histo',p:'1A'},['tresor'])).st===502,'api/taux (historique) : le Trésor muet → 502');
r=await apiBib('marche.js',{q:'ndx'});
ok(r.st===200&&r.corps.rows.length===101&&r.corps.hausse===47&&r.corps.baisse===54&&r.corps.rows.every(x=>typeof x.pct==='number'&&x.cap>0),'api/marche (Nasdaq 100) : 101 valeurs, 47 en hausse, 54 en baisse');
r=await apiBib('marche.js',{q:'resultats100'});
ok(r.st===200&&r.corps.resultats.length>=5&&r.corps.resultats.every(x=>x.sym&&x.date&&x.nom)&&r.corps.resultats[0].sym==='ASML','api/marche (résultats du Nasdaq 100) : '+r.corps.resultats.map(x=>x.sym+' '+x.date.slice(5)).slice(0,5).join(', '));
ok((await apiBib('marche.js',{q:'ndx'},['nasdaq'])).st===502,'api/marche : Nasdaq muet → 502');
r=await apiBib('macro.js',{l:'cpi,cpic,ppi,ppic,imp,pce,pcec,nfp,chomage,salaires,jolts,particip'});
const MA=r.corps.series;
ok(r.st===200&&!r.corps.manque.length&&MA.cpi.pts.slice(-1)[0].join()==='2026-08,334.131'&&MA.nfp.pts.slice(-1)[0].join()==='2026-09,159044'&&MA.pce.src==='dbnomics:bea'&&MA.cpi.src==='bls',
  'api/macro : inflation et emploi (BLS, BEA) — CPI août 334,131, NFP sept. 159 044 k');
r=await apiBib('macro.js',{l:'inscrits,pib,ventes,ip,mises,neufs,prixneufs,michigan,empire,effr,m2,bilan'});
const MB=r.corps.series;
ok(r.st===200&&!r.corps.manque.length&&MB.inscrits.f==='W'&&MB.pib.f==='Q'&&MB.ventes.src==='census'&&MB.mises.pts.slice(-1)[0].join()==='2026-08,1275'&&MB.prixneufs.pts.slice(-1)[0][1]===393700
  &&MB.michigan.pts.slice(-1)[0][1]===48.1&&MB.empire.pts.slice(-1)[0][1]===7.6&&MB.effr.extra.bas===3.75&&MB.bilan.f==='W',
  'api/macro : croissance, immobilier, confiance, Fed (DOL, Census en zip, Michigan, Empire State, EFFR, DBnomics)');
r=await apiBib('macro.js',{l:'pc,fg'});
ok(r.st===200&&r.corps.series.pc.pts.length>=5&&r.corps.series.pc.aux.Actions.length>=5&&r.corps.series.fg.extra.comp.length===7&&r.corps.series.fg.pts.length>200,'api/macro : ratio put / call du CBOE ('+r.corps.series.pc.pts.length+' séances) et Peur et avidité (7 composantes)');
r=await apiBib('macro.js',{l:'cpi,ventes,nfp'},['bls']);
ok(r.st===200&&r.corps.manque.join()==='cpi,nfp'&&r.corps.series.ventes,'une source muette ne fait tomber que ses séries (BLS muette : '+r.corps.manque.join(', ')+')');
ok((await apiBib('macro.js',{l:'cpi,nfp'},['bls'])).st===502&&(await apiBib('macro.js',{id:'xyz'})).st===400,'rien ne répond → 502 ; série inconnue → 400');
const fed=await api('taux.js',{q:'fed'});

// ══════════ La salle ══════════
const {p,errs,fin}=await ouvrir(8641,W,H,false);
const natives=[];p.on('dialog',d=>{natives.push(d.message());d.dismiss()});
const T0=Date.parse('2026-10-13T07:30:00Z');   // mardi 13 octobre, 09:30 à Paris
const ag={t:T0,evts:[{id:'c1',titre:'CPI m/m',pays:'USD',ts:Date.parse('2026-10-14T12:30:00Z'),impact:'High',prevu:'0.3%',prec:'0.4%'},
  {id:'c2',titre:'Unemployment Claims',pays:'USD',ts:Date.parse('2026-10-15T12:30:00Z'),impact:'Medium',prevu:'205K',prec:'198K'}],faibles:[],sem:[{de:'2026-10-11',a:'2026-10-17'}]};
const cote=(p,pc)=>({p,pc,pct:(p-pc)/pc*100,s:[pc,p]});
const cotes={t:T0,cotes:{NQ:cote(30640,30898),ES:cote(7840,7852),VIX:cote(15.2,15),VXN:cote(20.5,21.7),DXY:cote(102.4,102.2),US10Y:cote(5.24,5.27),GC:cote(4204,4140),CL:cote(92.4,88.3),BTC:cote(82850,82540)}};
const niveaux={t:T0,niveaux:{NQ:{jour:'2026-10-13',prix:30640,maj:Math.floor(T0/1000)-600,veille:{date:'2026-10-12',h:31100,b:30500,o:31000,c:30898},nuit:{h:30700,b:30550},ouverture:null,seance:null,ib:null}}};
const KO={serie:false,macro:false,taux:false,marche:false};
const memo={};
await p.route(/\/api\/(fil|agenda|marche|taux|serie|macro)/,async rt=>{
  const u=new URL(rt.request().url()),q=Object.fromEntries(u.searchParams),f=u.pathname.split('/').pop();
  const err=()=>rt.fulfill({status:502,contentType:'application/json',body:'{"erreur":"Source indisponible"}'});
  if(f==='fil')return rt.fulfill({status:200,contentType:'application/json',body:JSON.stringify({t:T0,titres:[{id:'a',t:'Treasury yields edge higher ahead of CPI',d:T0-600e3,l:'https://www.financialjuice.com'}]})});
  if(f==='agenda')return rt.fulfill({status:200,contentType:'application/json',body:JSON.stringify(ag)});
  if(f==='taux'&&q.q==='fed')return KO.taux?err():rt.fulfill({status:200,contentType:'application/json',body:JSON.stringify(fed.corps)});
  if(f==='marche'&&(q.q==='cotes'||!q.q))return rt.fulfill({status:200,contentType:'application/json',body:JSON.stringify(cotes)});
  if(f==='marche'&&q.q==='niveaux')return rt.fulfill({status:200,contentType:'application/json',body:JSON.stringify(niveaux)});
  if(f==='marche'&&q.q==='resultats')return rt.fulfill({status:200,contentType:'application/json',body:JSON.stringify({t:T0,resultats:[]})});
  if(KO[f])return err();
  const k=u.pathname+u.search;
  if(!memo[k]){const R=await apiBib(f+'.js',q);memo[k]={status:R.st,body:JSON.stringify(R.corps||{})}}
  rt.fulfill({status:memo[k].status,contentType:'application/json',body:memo[k].body});
});
await p.route(/tradingview/,r=>r.abort());
await empireGros(p);
await p.evaluate(()=>{window.saveUserData=async d=>{userDataCache=d};localStorage.removeItem('jd-mt')});
await p.clock.install({time:T0});
await p.evaluate(()=>switchView('home'));await p.waitForTimeout(700);
await p.click('#mt-lance');await p.waitForTimeout(400);await p.clock.runFor(1600);await p.waitForTimeout(500);
const attendre=async(f,a,ms)=>{try{await p.waitForFunction(f,a,{timeout:ms||6000,polling:100});return true}catch(_){return false}};

// ── La Fed et les obligations : deux blocs ──
const s0=await p.evaluate(()=>({blocs:[...document.querySelectorAll('#mt-plan>.mt-b')].map(b=>b.dataset.b),c:{fed:getComputedStyle(document.getElementById('mt-b-fed')).getPropertyValue('--mt-c').trim(),
  oblig:getComputedStyle(document.getElementById('mt-b-oblig')).getPropertyValue('--mt-c').trim()},t:{fed:document.querySelector('#mt-b-fed h3').textContent,oblig:document.querySelector('#mt-b-oblig h3').textContent}}));
ok(s0.blocs.includes('fed')&&s0.blocs.includes('oblig')&&!s0.blocs.includes('taux')&&s0.blocs.length===11,'la Fed et les obligations US : deux blocs à part ('+s0.blocs.join(', ')+')');
ok(s0.t.fed==='La Fed'&&s0.t.oblig==='Les obligations US'&&s0.c.fed==='#A96A82'&&s0.c.oblig==='#9E7E60','deux couleurs d’identité : la Fed en framboise, les obligations en sépia');
// Une ancienne disposition avec « Les taux » : la Fed à sa place, les obligations dessous ; masqué, il masque les deux.
const mig=await p.evaluate(()=>{const d=mtDispoPropre({blocs:[{b:'taux',x:8,y:2,w:4,h:30,auto:true},{b:'fil',x:8,y:1,w:4}],caches:['taux']},'mur',{});
  const f=d.blocs.find(o=>o.b==='fed'),o=d.blocs.find(o=>o.b==='oblig');return {f,o,c:d.caches,n:d.blocs.length}});
ok(mig.f.x===8&&mig.f.y===2&&mig.o.x===8&&mig.o.y>mig.f.y&&mig.c.join()==='fed,oblig'&&mig.n===11,'l’ancien bloc « Les taux » devient la Fed et les obligations (masqué : les deux)');
const obl=()=>p.evaluate(()=>{const b=document.getElementById('mt-b-oblig'),q=s=>(b.querySelector(s)||{}).textContent||'';
  return {pil:q('.mt-b-x .mt-pil'),lignes:[...b.querySelectorAll('.mt-obl-r')].map(l=>l.querySelector('.mt-obl-n b').textContent+' '+l.querySelector('.mt-obl-v').textContent+' '+l.querySelector('.mt-obl-d').textContent),
    sel:(b.querySelector('.mt-obl-r[aria-checked="true"]')||{dataset:{}}).dataset.k,titre:q('.mt-ob-gt'),per:(b.querySelector('.mt-ob-gh .mt-rail button[aria-checked="true"]')||{}).textContent,
    canvas:b.querySelectorAll('#mt-ob-g canvas').length,leg:q('#mt-ob-g .mt-g-leg'),courbes:[...b.querySelectorAll('.mt-cb polyline')].map(x=>x.getAttribute('class')).join(','),
    vifs:b.querySelectorAll('.mt-cb>i.vif').length,legende:q('.mt-cb-l'),pentes:[...b.querySelectorAll('.mt-pe')].map(x=>x.textContent),inv:b.querySelectorAll('.mt-pe.inv').length,
    sp:b.querySelectorAll('.mt-pe .mt-sv polyline').length,src:q('.mt-src'),vides:[...b.querySelectorAll('.mt-vide b')].map(x=>x.textContent)}});
await attendre(()=>document.querySelectorAll('#mt-ob-g canvas').length>0&&document.querySelectorAll('#mt-b-oblig .mt-cb polyline').length===3);
let o=await obl();
ok(o.lignes.length===5&&o.lignes[0].startsWith('3 mois 4,161 %')&&o.lignes[2].startsWith('5 ans 4,983 %')&&o.lignes.every(l=>/ pb$|—$/.test(l)),'les cinq échéances : '+o.lignes.join(' · '));
ok(o.sel==='10'&&/^10 ans5,198 %/.test(o.titre)&&o.per==='1 J'&&o.canvas>0&&/5,198 %/.test(o.leg),'le graphique d’historique : le 10 ans sur la séance, dessiné (Lightweight Charts), sa légende ('+o.leg+')');
ok(o.courbes==='a1,m1,der'&&o.vifs===5&&/Dernière clôture 9 oct\./.test(o.legende)&&/Il y a un mois 9 sept\./.test(o.legende)&&/Il y a un an 9 oct\. 2025/.test(o.legende)&&/En séance/.test(o.legende),
  'la courbe des taux : la dernière clôture, un mois et un an plus tôt, les cinq échéances en séance ('+o.legende+')');
ok(o.pentes.length===3&&/Pente 2 – 10 ans/.test(o.pentes[0])&&/\+42,4 pb/.test(o.pentes[0])&&/Pente 3 mois – 10 ans/.test(o.pentes[2])&&o.sp===3&&!o.inv,'les pentes et leur historique d’un an : '+o.pentes.map(t=>t.replace(/\s+/g,' ')).join(' | '));
ok(/MarketWatch/.test(o.src)&&/Trésor américain/.test(o.src)&&/9 oct\./.test(o.src)&&/^(Différé ~\d+ min|Marché fermé.*|À \d\d:\d\d)$/.test(o.pil),'le retard est dit : pastille « '+o.pil+' », source : '+o.src.slice(0,110)+'…');
// Choisir une échéance (clic, puis clavier) et une période.
await p.click('#mt-b-oblig .mt-obl-r[data-k="2"]');await p.waitForTimeout(200);
await attendre(()=>document.querySelectorAll('#mt-ob-g canvas').length>0);
o=await obl();
ok(o.sel==='2'&&/^2 ans4,774 %/.test(o.titre),'un clic sur le 2 ans le met dans le graphique ('+o.titre+')');
await p.focus('#mt-b-oblig .mt-obl-r[data-k="2"]');await p.keyboard.press('ArrowDown');await p.waitForTimeout(250);
o=await obl();const fk=await p.evaluate(()=>document.activeElement&&document.activeElement.dataset.k);
ok(o.sel==='5'&&fk==='5','au clavier, ↓ passe au 5 ans (focus gardé)');
for(const per of ['5 J','1 M','1 A','5 A']){
  await p.click('#mt-b-oblig .mt-ob-gh .mt-rail button:has-text("'+per+'")');await p.waitForTimeout(150);await p.clock.runFor(400);
  const vu=await attendre(()=>document.querySelectorAll('#mt-ob-g canvas').length>0);
  o=await obl();ok(vu&&o.per===per&&o.canvas>0,'période '+per+' : le graphique se dessine ('+o.titre.replace(/\s+/g,' ')+')');
}
const pr=await p.evaluate(()=>JSON.parse(localStorage.getItem('jd-mt')).obl);
ok(pr.k==='5'&&pr.per==='5A','l’échéance et la période sont gardées ('+JSON.stringify(pr)+')');
// Survol : la courbe des taux dit les valeurs de l'échéance ; le graphique, la valeur sous le réticule.
const cb=await p.evaluate(()=>{const e=document.querySelector('#mt-b-oblig .mt-cb');e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return {x:r.left+r.width*.62,y:r.top+r.height/2}});
await p.mouse.move(cb.x,cb.y);await p.waitForTimeout(120);
const tip=await p.evaluate(()=>{const t=document.querySelector('#mt-b-oblig .mt-cb-tip');return {vu:document.querySelector('#mt-b-oblig .mt-cb').classList.contains('survol'),t:t.textContent}});
ok(tip.vu&&/Dernière clôture.*%/.test(tip.t)&&/Il y a un an/.test(tip.t),'survol de la courbe des taux : '+tip.t);
await p.click('#mt-b-oblig .mt-ob-gh .mt-rail button:has-text("1 M")');await attendre(()=>document.querySelectorAll('#mt-ob-g canvas').length>0);await p.waitForTimeout(300);
const leg0=await p.evaluate(()=>document.querySelector('#mt-ob-g .mt-g-leg').textContent);
const gb=await p.evaluate(()=>{const e=document.querySelector('#mt-ob-g .mt-g-c');e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return {x:r.left+r.width*.3,y:r.top+r.height*.5}});
await p.mouse.move(gb.x,gb.y);await p.waitForTimeout(250);await p.mouse.move(gb.x+3,gb.y+2);await p.waitForTimeout(250);
const leg1=await p.evaluate(()=>document.querySelector('#mt-ob-g .mt-g-leg').textContent);
ok(leg0!==leg1&&/%/.test(leg1),'survol du graphique : la légende suit le réticule (« '+leg0+' » → « '+leg1+' »)');
await p.mouse.move(4,4);
await p.setViewportSize({width:W,height:Math.max(H,1900)});await p.waitForTimeout(300);
await p.screenshot({path:S+'shots/mtb_oblig_'+W+'.png',clip:await p.evaluate(()=>{const e=document.getElementById('mt-b-oblig');e.scrollIntoView({block:'start'});const r=e.getBoundingClientRect();return {x:r.x,y:Math.max(0,r.y),width:r.width,height:Math.min(r.height,innerHeight-Math.max(0,r.y))}})});
await p.setViewportSize({width:W,height:H});await p.waitForTimeout(300);
// Courbe inversée
await p.evaluate(()=>{MT.oblig.d.taux['2'].p=5.4;MT.oblSig='';mtRendreBloc('oblig')});o=await obl();
ok(o.inv===1&&/courbe inversée/.test(o.pentes[0]),'2 ans au-dessus du 10 ans : la pente 2 – 10 ans est inversée, en ambre');
await p.evaluate(()=>{MT.oblig.d.taux['2'].p=4.774;MT.oblSig='';mtRendreBloc('oblig')});
// Le briefing cite la Fed et les obligations, chacune à sa couleur.
const bf=await p.evaluate(()=>{mtRendreBloc('briefing');return {fb:(mtFedBrief(Date.now())||{h:''}).h.replace(/<[^>]+>/g,''),ob:(mtOblBrief()||{h:''}).h.replace(/<[^>]+>/g,''),
  l:[...document.querySelectorAll('.mt-bf-l')].map(l=>l.dataset.vers)}});
ok(/^Fed le 28 oct\. : statu quo \d+ %$/.test(bf.fb)&&/^10 ans 5,198 % \(−3,9 pb\)$/.test(bf.ob),'le briefing : « '+bf.fb+' » et « '+bf.ob+' »');

// ══════════ La bibliothèque ══════════
const bib=()=>p.evaluate(()=>{const o=document.getElementById('mt-bib');if(!o||o.hidden)return {vu:false};
  return {vu:true,cartes:[...o.querySelectorAll('.mt-bc')].map(c=>c.dataset.e),cats:[...o.querySelectorAll('.mt-bib-c')].map(c=>c.dataset.c+':'+c.querySelector('em').textContent+(c.getAttribute('aria-selected')==='true'?'*':'')),
    sous:[...o.querySelectorAll('.mt-bib-sous .mt-chip')].map(c=>c.textContent),msg:(o.querySelector('.mt-bib-msg.on')||{}).textContent||'',focus:document.activeElement&&(document.activeElement.id||document.activeElement.className),
    inerte:document.getElementById('mt-grille').inert,titres:[...o.querySelectorAll('.mt-bib-gt')].map(t=>t.textContent)}});
await p.evaluate(()=>{document.getElementById('mt').scrollTop=0});
await p.click('#mt .mt-bib-b');await p.clock.runFor(400);await p.waitForTimeout(200);
let B=await bib();
const nCat=await p.evaluate(()=>MT_CATS.length),nEl=await p.evaluate(()=>MT_BIB.length);
ok(B.vu&&B.focus==='mt-bib-q'&&B.inerte,'« Bibliothèque » ouvre le panneau : la recherche a le focus, la salle derrière est inerte');
ok(nEl>=100&&B.cartes.length===nEl&&B.cats.length===nCat+1&&B.cats[0]==='tout:'+nEl+'*'&&B.titres.length===nCat,'le catalogue : '+nEl+' éléments en '+nCat+' catégories ('+B.cats.join(' ')+')');
const parCat=await p.evaluate(()=>MT_CATS.map(c=>c.nom+' '+MT_BIB.filter(e=>e.cat===c.id).length).join(' · '));
console.log('     '+parCat);
// Couleurs : chaque catégorie a la sienne, reprise d'un bloc fixe ; jamais le vert, le rouge, l'ambre, l'or, le turquoise.
const cc=await p.evaluate(()=>MT_CATS.map(c=>({id:c.id,c:c.c,fixe:Object.keys(MT_BLOCS).find(b=>MT_BLOCS[b].c.toUpperCase()===c.c.toUpperCase())||''})));
ok(cc.every(c=>c.fixe)&&!cc.some(c=>/2FCB6E|F2555A|F5A524|D4AF37|14B8A6/i.test(c.c)),'chaque catégorie reprend la couleur d’un bloc fixe : '+cc.map(c=>c.id+'→'+c.fixe).join(', '));
await p.screenshot({path:S+'shots/mtb_bibliotheque_'+W+'.png'});
// Les aperçus vivants : de vraies courbes (Yahoo, macro, obligations) dès que la carte paraît.
await attendre(()=>document.querySelectorAll('#mt-bib .mt-bc[data-e="nq"] .mt-sv polyline').length>0&&document.querySelectorAll('#mt-bib .mt-bc[data-e="r10"] .mt-sv polyline').length>0,null,8000);
const ap=await p.evaluate(()=>{const c=e=>document.querySelector('#mt-bib .mt-bc[data-e="'+e+'"] .mt-bc-ap');return {nq:c('nq').textContent,nqsv:!!c('nq').querySelector('.mt-sv.pos,.mt-sv.neg'),r10:c('r10').textContent,ph:document.querySelector('#mt-bib .mt-bc[data-e="nq"] .mt-bc-ph').textContent}});
ok(ap.nqsv&&/30,6\d\d\.\d\d/.test(ap.nq)&&/5 j/.test(ap.nq)&&/5,198 %/.test(ap.r10),'les aperçus : le NQ sur 5 jours ('+ap.nq+'), le 10 ans ('+ap.r10+')');
ok(/trades/.test(ap.ph),'chaque carte dit à quoi elle sert : « '+ap.ph+' »');
// Chercher
await p.fill('#mt-bib-q','cpi');await p.waitForTimeout(150);B=await bib();
ok(B.cartes.includes('cpi')&&B.cartes.includes('cpic')&&B.cartes.length<=4&&B.cats.find(c=>c.startsWith('macro:')).includes(':'+B.cartes.length),'chercher « cpi » : '+B.cartes.join(', '));
await p.fill('#mt-bib-q','10 ans');await p.waitForTimeout(150);B=await bib();
ok(B.cartes.includes('r10')&&B.cartes.includes('zn'),'chercher « 10 ans » : '+B.cartes.join(', '));
await p.fill('#mt-bib-q','zzzzzz');await p.waitForTimeout(150);
ok(await p.evaluate(()=>/Rien ne correspond/.test(document.getElementById('mt-bib-g').textContent)),'rien ne correspond : le panneau le dit');
await p.fill('#mt-bib-q','');await p.waitForTimeout(150);
// Catégories : clic, flèches, sous-catégories
await p.click('#mt-bib-cats [data-c="taux"]');await p.waitForTimeout(150);B=await bib();
ok(B.cartes.length&&(await p.evaluate(()=>[...document.querySelectorAll('#mt-bib .mt-bc')].every(c=>mtBibEl(c.dataset.e).cat==='taux')))&&B.cats.find(c=>c.startsWith('taux')).endsWith('*'),'la catégorie « Taux » : '+B.cartes.length+' cartes');
await p.keyboard.press('ArrowRight');await p.waitForTimeout(120);B=await bib();
ok(B.cats.find(c=>c.endsWith('*')).startsWith('fed')&&await p.evaluate(()=>document.activeElement.dataset.c==='fed'),'au clavier, → passe à « La Fed »');
await p.click('#mt-bib-cats [data-c="macro"]');await p.waitForTimeout(150);B=await bib();
ok(B.sous.join(',')==='Inflation,Emploi,Croissance,Immobilier,Confiance','Macro US : les sous-catégories '+B.sous.join(', '));
await p.click('#mt-bib-sous .mt-chip:has-text("Emploi")');await p.waitForTimeout(150);B=await bib();
ok(B.cartes.includes('nfp')&&!B.cartes.includes('cpi'),'Emploi : '+B.cartes.join(', '));
await attendre(()=>document.querySelectorAll('#mt-bib .mt-bc[data-e="nfp"] .mt-bc-b rect').length>10,null,8000);
await p.screenshot({path:S+'shots/mtb_bibliotheque_macro_'+W+'.png'});
// Ajouter : le NQ, deux fois
await p.click('#mt-bib-cats [data-c="tout"]');await p.waitForTimeout(150);
await p.click('#mt-bib .mt-bc[data-e="nq"] .mt-bc-aj');await p.waitForTimeout(250);B=await bib();
const c1=await p.evaluate(()=>({pied:document.querySelector('#mt-bib .mt-bc[data-e="nq"] footer').textContent,inst:Object.values(mtPref().biblio).filter(i=>i.e==='nq').length,
  pref:Object.values(JSON.parse(localStorage.getItem('jd-mt')).biblio||{}).filter(i=>i.e==='nq').length,focus:document.activeElement.className}));
ok(c1.inst===1&&c1.pref===1&&/Déjà dans ta salle/.test(c1.pied)&&/Ajouter encore/.test(c1.pied)&&/est dans ta salle/.test(B.msg)&&/mt-bc-aj/.test(c1.focus),'« Ajouter » : le NQ est dans ta salle (gardé), la carte le dit, le focus reste sur le bouton');
await p.click('#mt-bib .mt-bc[data-e="nq"] .mt-bc-aj');await p.waitForTimeout(250);
const c2=await p.evaluate(()=>({pied:document.querySelector('#mt-bib .mt-bc[data-e="nq"] footer').textContent,cles:Object.keys(mtPref().biblio).filter(k=>mtPref().biblio[k].e==='nq')}));
ok(c2.cles.length===2&&/×2/.test(c2.pied),'ajouté deux fois : « '+c2.pied.replace(/\s+/g,' ')+' »');
// Échap ferme : la salle va au dernier ajouté, qui s'allume.
await p.keyboard.press('Escape');await p.clock.runFor(500);await p.waitForTimeout(250);
const f1=await p.evaluate(k=>({ferme:document.getElementById('mt-bib').hidden,on:document.getElementById('mt').classList.contains('on'),focus:document.activeElement&&document.activeElement.id,
  blocs:[...document.querySelectorAll('#mt-plan>.mt-b.mt-bib-bloc')].map(b=>b.dataset.b),inerte:document.getElementById('mt-grille').inert}),c2.cles[1]);
ok(f1.ferme&&f1.on&&!f1.inerte&&f1.focus==='mt-b-'+c2.cles[1]&&c2.cles.every(k=>f1.blocs.includes(k)),'Échap ferme la bibliothèque (pas la salle) : la salle va au bloc ajouté ('+f1.focus+')');
// Deux réglages différents : le second en 1 A et en bougies.
const [k1,k2]=c2.cles;
await attendre(k=>document.querySelectorAll('#mt-b-'+k+' .mt-g-c canvas').length>0,k2);
await p.click('#mt-b-'+k2+' .mt-rail button:has-text("1 A")');await p.waitForTimeout(200);
await p.click('#mt-b-'+k2+' .mt-rail button:has-text("Bougies")');await p.waitForTimeout(200);
await attendre(k=>document.querySelectorAll('#mt-b-'+k+' .mt-g-c canvas').length>0,k2);
const rg=await p.evaluate(([a,b])=>{const P=JSON.parse(localStorage.getItem('jd-mt')).biblio,t=k=>{const e=document.getElementById('mt-b-'+k);return {h:e.querySelector('h3').textContent,p:(e.querySelector('.mt-ac-h')||{}).textContent,
  per:(e.querySelector('.mt-rail button[aria-checked="true"]')||{}).textContent,c:e.querySelectorAll('canvas').length,leg:(e.querySelector('.mt-g-leg')||{}).textContent}};return {a:P[a].r,b:P[b].r,ta:t(a),tb:t(b)}},[k1,k2]);
ok(rg.a.per==='1J'&&rg.a.style==='ligne'&&rg.b.per==='1A'&&rg.b.style==='bougies'&&rg.tb.c>0&&/sur un an/.test(rg.tb.p)&&/sur la séance/.test(rg.ta.p),
  'le même élément, deux réglages : '+JSON.stringify(rg.a)+' / '+JSON.stringify(rg.b)+' — « '+rg.tb.p+' »');
ok(/Le future Nasdaq 100/.test(rg.ta.h)&&/30,6\d\d\.\d\d/.test(rg.ta.p)&&rg.ta.c>0,'le bloc : '+rg.ta.h+' — '+rg.ta.p+' — légende « '+rg.ta.leg+' »');
await p.screenshot({path:S+'shots/mtb_nq_'+W+'.png',clip:await p.evaluate(k=>{const e=document.getElementById('mt-b-'+k);e.scrollIntoView({block:'start'});const r=e.getBoundingClientRect();return {x:r.x,y:Math.max(0,r.y),width:r.width,height:Math.min(r.height,innerHeight-Math.max(0,r.y))}},k2)});

// Chaque type d'élément, ajouté par le code, se dessine sur les échantillons.
const TYPES=['r10','courbe','p210','es','fedproba','fedtraj','effr','bilan','m2','vix','terme','pc','fg','cpi','nfp','inscrits','pib','ventes','mises','michigan','empire','ndxmv','ndxlg','res100','nvda','secteurs','gc','dxy','btc','monde','nikkei','relatif','correl','actif','libre','liste'];
const cles=await p.evaluate(L=>L.map(id=>mtBibAjouter(id)),TYPES);
await p.clock.runFor(800);
await attendre(L=>L.every(k=>{const e=document.getElementById('mt-c-'+k);return e&&!/Chargement…/.test(e.textContent)&&!e.querySelector('.mt-g-c.att')}),cles,15000);
await p.waitForTimeout(400);
const rendus=await p.evaluate(([L,T])=>L.map((k,i)=>{const e=document.getElementById('mt-b-'+k),c=document.getElementById('mt-c-'+k);
  return {id:T[i],ok:!!e&&!c.querySelector('.mt-vide')&&!/n’a pas pu/.test(c.textContent),canvas:c.querySelectorAll('canvas').length,svg:c.querySelectorAll('svg polyline').length,t:c.textContent.replace(/\s+/g,' ').slice(0,600),col:getComputedStyle(e).getPropertyValue('--mt-c').trim()}}),[cles,TYPES]);
const rates=rendus.filter(x=>!x.ok);
ok(!rates.length,'les '+TYPES.length+' types d’éléments se dessinent sur les échantillons'+(rates.length?' — en défaut : '+rates.map(x=>x.id+' « '+x.t+' »').join(' | '):''));
const graph=rendus.filter(x=>['r10','p210','es','effr','bilan','m2','vix','pc','fg','cpi','nfp','inscrits','pib','ventes','mises','michigan','empire','nvda','gc','dxy','btc','nikkei','relatif','correl','actif'].includes(x.id));
ok(graph.every(x=>x.canvas>0),'chaque graphique est dessiné (Lightweight Charts)'+(graph.some(x=>!x.canvas)?' — sans graphique : '+graph.filter(x=>!x.canvas).map(x=>x.id).join(', '):''));
const R=Object.fromEntries(rendus.map(x=>[x.id,x]));
ok(/Dernière · août 2026/.test(R.cpi.t)&&/\+0,4 %/.test(R.cpi.t)&&/Prochaine/.test(R.cpi.t)&&/mer\. 14 oct\. 14:30/.test(R.cpi.t),'le CPI : la dernière (août, sur un mois), la précédente, sur un an, la prochaine publication lue dans Forex Factory — '+R.cpi.t);
ok(/\+29 000/.test(R.nfp.t)&&/Pour le NQ/.test(R.nfp.t)&&/jeu\. 15 oct\./.test(R.inscrits.t),'le NFP en emplois créés ('+R.nfp.t.slice(0,80)+'…), les inscriptions et leur prochain jeudi');
ok(/0,91/.test(R.pc.t)&&/Peur|Neutre|Avidité/.test(R.fg.t)&&/46/.test(R.fg.t),'put / call ('+R.pc.t.slice(0,60)+') et Peur et avidité ('+R.fg.t.slice(0,60)+')');
ok(/47 en hausse/.test(R.ndxmv.t+R.ndxlg.t)&&/en hausse/.test(R.ndxlg.t)&&/ASML/.test(R.res100.t),'le Nasdaq 100 : hausses et baisses, largeur, résultats ('+R.res100.t.slice(0,60)+'…)');
ok(R.terme.svg>=2&&/contango|Inversée|En contango/i.test(R.terme.t),'la structure par terme du VIX : '+R.terme.t.slice(0,80));
ok(/Technologie/.test(R.secteurs.t)&&/Nikkei|DAX/.test(R.monde.t),'les secteurs et le tour du monde');
ok(/le NQ et le 10 ans/.test(R.correl.t),'la corrélation glissante : '+R.correl.t.slice(0,100));
const colOk=rendus.every(x=>{const E=TYPES[rendus.indexOf(x)];return x.col&&x.col.length===7});
ok(colOk,'chaque bloc de la bibliothèque porte la couleur de sa catégorie');
await p.screenshot({path:S+'shots/mtb_salle_'+W+'.png',fullPage:false});
for(const id of ['cpi','fg','ndxlg','secteurs','relatif','terme','courbe','liste']){
  const k=cles[TYPES.indexOf(id)];
  const clip=await p.evaluate(k=>{const e=document.getElementById('mt-b-'+k);e.scrollIntoView({block:'start'});const r=e.getBoundingClientRect();return {x:r.x,y:Math.max(0,r.y),width:r.width,height:Math.min(r.height,innerHeight-Math.max(0,r.y))}},k);
  if(clip.height>20)await p.screenshot({path:S+'shots/mtb_'+id+'_'+W+'.png',clip});
}
// Le graphique libre : un symbole inconnu, puis un vrai.
const kl=cles[TYPES.indexOf('libre')];
await p.evaluate(k=>{document.getElementById('mt-b-'+k).scrollIntoView({block:'start'})},kl);
await p.click('#mt-b-'+kl+' .mt-bb-r');await p.waitForTimeout(150);
await p.fill('#mt-b-'+kl+' .mt-bb-f input','zzz');await p.keyboard.press('Enter');await p.waitForTimeout(300);
await attendre(k=>/introuvable/.test(document.getElementById('mt-c-'+k).textContent),kl);
const li1=await p.evaluate(k=>({t:document.getElementById('mt-c-'+k).textContent,h:document.querySelector('#mt-b-'+k+' h3').textContent}),kl);
ok(/Symbole introuvable : ZZZ/.test(li1.t)&&li1.h==='ZZZ','le graphique libre : « ZZZ » est introuvable, le bloc le dit');
await p.click('#mt-b-'+kl+' .mt-bb-r');await p.waitForTimeout(150);
await p.fill('#mt-b-'+kl+' .mt-bb-f input','es');await p.keyboard.press('Enter');await p.waitForTimeout(300);
await attendre(k=>document.querySelectorAll('#mt-b-'+k+' canvas').length>0,kl);
const li2=await p.evaluate(k=>({h:document.querySelector('#mt-b-'+k+' h3').textContent,r:mtPref().biblio[k].r}),kl);
ok(li2.h==='ES'&&li2.r.sym==='ES=F','« es » devient ES=F : le graphique libre le trace ('+JSON.stringify(li2.r)+')');
// Les réglages se ferment avec Échap (le focus revient au bouton) ; la salle reste ouverte.
await p.click('#mt-b-'+kl+' .mt-bb-r');await p.waitForTimeout(150);
await p.keyboard.press('Escape');await p.waitForTimeout(150);
ok(await p.evaluate(k=>!document.querySelector('#mt-b-'+k+' .mt-bb-p')&&document.activeElement.classList.contains('mt-bb-r')&&document.getElementById('mt').classList.contains('on'),kl),'Échap ferme les réglages d’un bloc, pas la salle');

// Sources muettes : jamais un bloc cassé.
KO.serie=true;KO.macro=true;KO.marche=true;
await p.evaluate(()=>{Object.keys(MTB.serie).forEach(k=>{MTB.serie[k].t=0});Object.keys(MTB.macro).forEach(k=>{MTB.macro[k].t=0});MTB.ndx.t=0;mtBibMinute()});
await p.clock.runFor(300);await p.waitForTimeout(500);
const mu=await p.evaluate(([a,b,c])=>[a,b,c].map(k=>({pil:(document.querySelector('#mt-x-'+k+' .mt-pil')||{}).textContent||'',t:document.getElementById('mt-c-'+k).textContent.slice(0,60)})),[k1,cles[TYPES.indexOf('cpi')],cles[TYPES.indexOf('ndxmv')]]);
ok(mu.every(x=>/Source indisponible · \d\d:\d\d/.test(x.pil)),'sources muettes : les blocs gardent leurs données et le disent avec l’heure du dernier relevé ('+mu.map(x=>x.pil).join(' | ')+')');
const kv=await p.evaluate(()=>mtBibAjouter('vvix'));
await p.clock.runFor(300);await attendre(k=>/Source indisponible/.test(document.getElementById('mt-c-'+k).textContent),kv);
ok(await p.evaluate(k=>/Source indisponible pour le moment/.test(document.getElementById('mt-c-'+k).textContent),kv),'sans aucune donnée : « Source indisponible pour le moment »');
KO.serie=false;KO.macro=false;KO.marche=false;

// Retirer (Personnaliser, fenêtre de l'app)
await p.evaluate(()=>{document.getElementById('mt').scrollTop=0});
await p.click('.mt-act .mt-perso-b');await p.waitForTimeout(150);
const nAv=await p.evaluate(()=>Object.keys(mtPref().biblio).length);
await p.evaluate(k=>document.getElementById('mt-b-'+k).scrollIntoView({block:'center'}),kv);
await p.click('#mt-b-'+kv+' .mt-eb-x');await p.clock.runFor(300);await p.waitForTimeout(150);
const dlg=await p.evaluate(()=>{const o=document.querySelector('.jda-ov');return o?o.textContent:''});
await p.click('.jda-ov button:has-text("Retirer")');await p.clock.runFor(400);await p.waitForTimeout(200);
const ret=await p.evaluate(k=>({n:Object.keys(mtPref().biblio).length,bloc:!!document.getElementById('mt-b-'+k),pref:!!(JSON.parse(localStorage.getItem('jd-mt')).biblio||{})[k],
  dispo:JSON.parse(localStorage.getItem('jd-mt')).mur.blocs.some(o=>o.b===k)}),kv);
ok(/Retirer « Le VVIX » de ta salle/.test(dlg)&&ret.n===nAv-1&&!ret.bloc&&!ret.pref&&!ret.dispo,'retirer : une fenêtre de l’app le confirme, le bloc et ses réglages partent');
// Masquer une instance : elle attend dans « Masqués » avec la couleur de sa catégorie.
const kc=cles[TYPES.indexOf('cpi')];
await p.evaluate(k=>document.getElementById('mt-b-'+k).scrollIntoView({block:'center'}),kc);
await p.click('#mt-b-'+kc+' .mt-eb[aria-label="Masquer ce bloc"]');await p.waitForTimeout(150);
const ma=await p.evaluate(k=>{const c=[...document.querySelectorAll('#mt-edit .mt-chip-b')].find(x=>/L’inflation \(CPI\)/.test(x.textContent));return {chip:!!c,col:c&&getComputedStyle(c).getPropertyValue('--mt-c').trim(),bloc:!!document.getElementById('mt-b-'+k)}},kc);
ok(ma.chip&&ma.col==='#A852F1'&&!ma.bloc,'masquer une instance : elle attend dans « Masqués », au violet de la macro');
await p.click('#mt-edit .mt-chip-b:has-text("L’inflation (CPI)")');await p.waitForTimeout(150);
await p.click('#mt-edit .mt-bt.or');await p.waitForTimeout(200);
// Rouvrir : tout est gardé (instances, réglages, place).
const avant=await p.evaluate(()=>JSON.stringify(mtPref().biblio));
await p.evaluate(()=>{mtFermer();MT.pref=null});await p.clock.runFor(400);await p.evaluate(()=>mtOuvrir());await p.clock.runFor(1500);await p.waitForTimeout(300);
const apres=await p.evaluate(()=>({b:JSON.stringify(mtPref().biblio),blocs:document.querySelectorAll('#mt-plan>.mt-b.mt-bib-bloc').length,n:Object.keys(mtPref().biblio).length}));
ok(apres.b===avant&&apres.blocs===apres.n&&apres.n===TYPES.length+2,'rouverte, la salle garde les '+apres.n+' éléments et leurs réglages');

// ── Rien ne déborde, rien de natif, au doigt 40 px ──
await p.clock.resume();await p.waitForTimeout(800);
const deb=await p.evaluate(()=>{const m=document.getElementById('mt'),out=[];
  m.querySelectorAll('.mt-b.mt-bib-bloc *, #mt-b-oblig *, #mt-b-fed *').forEach(e=>{if(e.closest('.mt-g-c,svg,.mt-sv-tip,.mt-cb-tip'))return;const r=e.getBoundingClientRect(),b=e.closest('.mt-b').getBoundingClientRect();
    if(r.width&&(r.right>b.right+1||r.left<b.left-1))out.push((e.closest('.mt-b').dataset.b)+' '+(typeof e.className==='string'?e.className:e.tagName))});
  return {out:[...new Set(out)].slice(0,8),hx:m.scrollWidth>m.clientWidth+1}});
ok(!deb.out.length&&!deb.hx,'rien ne déborde des blocs'+(deb.out.length?' : '+deb.out.join(', '):''));
await p.evaluate(()=>{document.getElementById('mt').scrollTop=0});
await p.click('#mt .mt-bib-b');await p.waitForTimeout(400);
const debB=await p.evaluate(()=>{const vw=innerWidth,vh=innerHeight,out=[];document.querySelectorAll('#mt-bib *').forEach(e=>{if(e.closest('svg'))return;const r=e.getBoundingClientRect();if(!r.width)return;
  const sc=e.closest('.mt-bib-g,.mt-bib-cats');if(!sc&&(r.right>vw+1||r.left<-1||r.bottom>vh+1))out.push(typeof e.className==='string'?e.className:e.tagName);
  if(sc&&sc.classList.contains('mt-bib-g')&&(r.right>sc.getBoundingClientRect().right+1))out.push('g:'+e.className)});
  const p=document.querySelector('.mt-bib-p').getBoundingClientRect();return {out:[...new Set(out)].slice(0,8),p:[Math.round(p.width),Math.round(p.height)],hx:document.querySelector('.mt-bib-g').scrollWidth>document.querySelector('.mt-bib-g').clientWidth+1}});
ok(!debB.out.length&&!debB.hx&&(mobile?debB.p[0]===W:true),'la bibliothèque tient dans l’écran ('+debB.p.join(' × ')+(mobile?', plein écran':'')+')'+(debB.out.length?' : '+debB.out.join(', '):''));
if(mobile){
  await p.screenshot({path:S+'shots/mtb_bibliotheque_mobile_'+W+'.png'});
  const cib=await p.evaluate(()=>[...document.querySelectorAll('#mt-bib .mt-bib-c,#mt-bib .mt-bc-aj,#mt-bib .mt-bib-x,#mt-bib .mt-bc-voir,#mt .mt-bb-r,#mt .mt-b.mt-bib-bloc .mt-rail button,#mt-b-oblig .mt-rail button,#mt-b-oblig .mt-obl-r')]
    .filter(e=>e.getClientRects().length).map(e=>({c:e.className.split(' ')[0]||e.tagName,w:Math.round(e.getBoundingClientRect().width),h:Math.round(e.getBoundingClientRect().height)})).filter(x=>x.h<40||x.w<40));
  ok(!cib.length,'au doigt, les cibles font au moins 40 px'+(cib.length?' : '+cib.slice(0,6).map(x=>x.c+' '+x.w+'×'+x.h).join(', '):''));
}
const nat=await p.evaluate(()=>({titres:document.querySelectorAll('#mt [title]').length,natifs:document.querySelectorAll('#mt select,#mt input[type="checkbox"],#mt input[type="radio"],#mt input[type="search"]').length}));
ok(nat.titres===0&&nat.natifs===0,'rien de natif : aucun title, aucun menu, aucune case, aucun champ de recherche du navigateur ('+JSON.stringify(nat)+')');
// Le focus reste dans le panneau (Tab, Maj + Tab).
await p.focus('#mt-bib .mt-bib-x');await p.keyboard.press('Shift+Tab');
ok(await p.evaluate(()=>!!document.activeElement.closest('#mt-bib')),'le focus reste dans la bibliothèque');
// Mouvement réduit : rien ne bouge.
await p.keyboard.press('Escape');await p.waitForTimeout(300);
const calme=await p.evaluate(()=>{document.documentElement.classList.add('v2-calme');mtBibOuvrir();const o=document.getElementById('mt-bib'),r={a:getComputedStyle(o).animationName,b:getComputedStyle(o.querySelector('.mt-bib-p')).animationName};mtBibFermer();document.documentElement.classList.remove('v2-calme');return r});
ok(calme.a==='none'&&calme.b==='none','mouvement réduit : la bibliothèque s’ouvre sans animation');
ok(!natives.length,'aucune boîte native');
ok(!errs.length,'aucune erreur'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await fin();
