// La page « Cycles » (vue sim) au style d'Apple (outils/cycles/) : ouverte par le menu, un pupitre data-casse="non"
// (cycles en sélecteur segmenté — mêmes .cyc-tabs .cyc-t —, total du cycle qui compte, ≈ en euros, « N comptes chez
// M prop firms », composition par firme en barres pleines et grises, « Tout le plan » en colonnes, six instruments),
// le panier en liste groupée (− / + / ×, le focus reste sur le geste), « Vider le panier » par une fenêtre de la
// maison, l'état vide (« Voir les prop firms »), une carte d'Apple neutre par prop firm (ni liseré, ni lueur, ni rang
// en filigrane, ni inclinaison ; formules en rail ou liste maison, tailles au prix du comparateur en vert, la taille
// choisie sur le pouce gris, code promo en verre doré), le plan cycle par cycle (pistes pleines, plus de liseré au
// spectre) ; renommer et supprimer un cycle en fenêtres maison ; les plaques paraissent au défilement ;
// rien ne déborde, aucune bulle title ni case native, cibles de 40 px au doigt ; rien ne bouge en mouvement réduit ;
// l'ancien thème garde son rendu ; aucune fenêtre native, aucune erreur.
// La forme simplifiée (16 octobre 2026) : la phrase de la page, d'où vient le prix d'une carte, la consigne de la quantité,
// « un clic ouvre un cycle », la phrase des prop firms et du plan passent dans une bulle (data-tip) et restent lues par un
// lecteur d'écran (.cy2-sr) ; rien n'est perdu ; ligne MESURE.
//   node cycles.mjs            (1440 × 900)
//   node cycles.mjs 390 844    (téléphone ; aussi 1280 800, 360 740)
import {ouvrir,empireGros,S} from './base.mjs';
const W=+process.argv[2]||1440, H=+process.argv[3]||900;
const {p,errs,fin}=await ouvrir(8590+(W%7),W,H,false);
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const shot=(n,full=true)=>p.screenshot({path:S+'shots/cy2_'+n+'_'+W+'.png',fullPage:full});
const deborde=()=>p.evaluate(()=>{const Wi=innerWidth, out=[], v=document.getElementById('view-sim'), h=v.querySelector('.container').getBoundingClientRect();
  if(document.documentElement.scrollWidth>Wi+1)out.push('page '+document.documentElement.scrollWidth);
  const coupe=e=>{for(let a=e.parentElement;a&&a!==v;a=a.parentElement){const s=getComputedStyle(a);if(/(hidden|auto|scroll|clip)/.test(s.overflowX))return true}return false};
  v.querySelectorAll('*').forEach(e=>{if(e.closest('[aria-hidden="true"],svg'))return;const r=e.getBoundingClientRect();if(!r.width||coupe(e))return;
    if(r.right>Math.min(Wi,h.right)+1||r.left<Math.max(0,h.left)-1)out.push((e.className&&String(e.className).split(' ')[0])||e.tagName)});
  return [...new Set(out)].slice(0,8)});
const reglesMaison=()=>p.evaluate(()=>{const v=document.getElementById('view-sim');
  const vis=e=>{const r=e.getBoundingClientRect();if(!r.width||!r.height)return false;const s=getComputedStyle(e);return s.visibility!=='hidden'&&s.display!=='none'};
  return {title:v.querySelectorAll('[title]').length,
    natif:[...v.querySelectorAll('select')].filter(s=>!s.classList.contains('jd-sel')).length+[...v.querySelectorAll('input[type=checkbox],input[type=number]')].filter(vis).length,
    petits:innerWidth<860?[...v.querySelectorAll('button,a[href]')].filter(vis).filter(b=>{const r=b.getBoundingClientRect();return r.height<39.5||r.width<39.5}).map(b=>(b.className||b.tagName)+' '+Math.round(b.getBoundingClientRect().width)+'×'+Math.round(b.getBoundingClientRect().height)).slice(0,6):[]}});
const C=()=>p.evaluate(()=>{const K=panierCalc();return {net:K.net,brut:K.brut,ht:K.ht,tva:K.tva,comptes:K.comptes,lignes:K.lignes.length,mois:K.P.mois,nom:K.P.nom,id:K.P.id,
  firmes:[...new Set(K.lignes.map(x=>x.f.nom))].length,fmt:simFmt(K.net)}});

await empireGros(p);
// Un plan de trois cycles : le premier garni (Apex, Take Profit Trader, Lucid, Topstep), les deux autres plus courts.
await p.evaluate(()=>{
  const d=ensureSimShape(getUserData()), cat=d.catalogue;
  const k=f=>Object.keys(cat).find(x=>cat[x].cpf&&cat[x].cpf.f===f);
  const o=(kk,i)=>cat[kk].offres[Math.min(i,cat[kk].offres.length-1)].id;
  const ka=k('apex'),kt=k('tpt'),kl=k('lucid'),kb=k('bulenox'),ks=k('topstep');
  const P=d.cycles.liste[0];
  P.lignes=[{id:'l1',firm:ka,offre:o(ka,1),n:3,resets:0,actives:1},{id:'l2',firm:kt,offre:o(kt,0),n:2,resets:0,actives:0},
    {id:'l3',firm:kl,offre:o(kl,2),n:1,resets:0,actives:0},{id:'l4',firm:ks,offre:o(ks,0),n:2,resets:0,actives:0}];
  P.mois=2;
  d.cycles.liste.push({id:'c2',nom:'Cycle 2',mois:1,tva:20,lignes:[{id:'l5',firm:kb,offre:o(kb,1),n:4,resets:0,actives:0},{id:'l6',firm:ka,offre:o(ka,0),n:1,resets:0,actives:0}]});
  d.cycles.liste.push({id:'c3',nom:'Cycle de novembre',mois:1,tva:20,lignes:[{id:'l7',firm:kl,offre:o(kl,0),n:5,resets:0,actives:0}]});
  d.cycles.actif=P.id;
  window.saveUserData=async x=>{userDataCache=x};
});

// 1. Par le menu
await p.evaluate(()=>{switchView('home')});await p.waitForTimeout(500);
await p.evaluate(()=>{const n=document.querySelector('.nav-item[data-view="sim"]');n.click()});await p.waitForTimeout(250);
const arr=await p.evaluate(()=>({vue:currentView,on:document.getElementById('view-sim').classList.contains('cy2-on'),anim:document.getElementById('view-sim').classList.contains('cy2-anim'),
  salle:!!document.querySelector('#view-sim.active #sim-hero #cy2-salle[data-casse="non"]'),
  titres:[...document.querySelectorAll('#view-sim>.container>.section-title,#view-sim>.container>.st-leg')].every(e=>getComputedStyle(e).display==='none'),
  v1:[...document.querySelectorAll('#view-sim .sim-v1')].every(e=>getComputedStyle(e).display==='none')&&!document.querySelector('#view-sim .spn,#view-sim .pf2,#view-sim .sim-tot')}));
ok(arr.vue==='sim'&&arr.on&&arr.salle,'le menu ouvre Cycles : le pupitre #cy2-salle (data-casse="non") dans #sim-hero');
ok(arr.titres&&arr.v1,'les titres d’origine et le rendu d’autrefois sont cachés (.sim-v1, plus de .spn ni de .pf2)');
ok(arr.anim,'l’arrivée s’anime (cy2-anim)');
await p.waitForTimeout(3200);
await shot('haut',false);

// 2. Le pupitre face aux données
let c=await C();
const R=await p.evaluate(()=>{const q=s=>document.querySelector(s), qa=s=>[...document.querySelectorAll(s)];
  const K=panierCalc(), taux=Number(((getUserData().before30)||{}).taux)||B30_TAUX_DEFAUT;
  const rows=qa('#cy2-salle .cy2-co-r').map(r=>({k:r.getAttribute('data-k'),v:r.querySelector('.cy2-co-v b').textContent,l:parseFloat(r.querySelector('.cy2-co-b i').style.getPropertyValue('--l'))}));
  return {tot:q('#cy2-salle .cy2-s-tot').textContent,totCol:getComputedStyle(q('#cy2-salle .cy2-s-tot')).color,eur:q('#cy2-salle .cy2-s-eur').textContent,eurAtt:eurC(K.net/taux),
    sous:q('#cy2-salle .cy2-s-sous').textContent,mot:q('#cy2-salle .cy2-s-mot').textContent,rows,spec:qa('#cy2-salle .cy2-spec i').length,
    pills:qa('#cy2-salle .cyc-tabs .cyc-t').map(b=>b.querySelector('b').textContent+'|'+b.classList.contains('on')),
    plan:qa('#cy2-salle .cy2-pc').map(b=>b.classList.contains('on')),planTot:q('#cy2-salle .cy2-plan-t b').textContent,
    planAtt:simFmt(getUserData().cycles.liste.reduce((s,x)=>s+panierCalc(x).net,0)),
    ks:qa('#cy2-salle .cy2-k').map(k=>k.querySelector('.cy2-k-h').textContent.trim()+'='+(k.querySelector(':scope>b')||k.querySelector('.cy2-q b')).textContent),
    attKs:{comptes:simFmt(K.brut),ht:simFmt(K.ht),mois:K.P.mois+' mois'},
    sommes:rows.reduce((s,r)=>s+parseFloat(r.v.replace(/[^\d.]/g,'')),0)}});
ok(R.tot===c.fmt&&R.totCol==='rgb(246, 246, 248)','le total du cycle en grand, en blanc (un coût) : '+R.tot);
ok(R.eur.includes(R.eurAtt)&&/sur 2 mois/.test(R.eur),'en euros au taux par défaut : '+R.eur.trim());
ok(R.sous.replace(/\s+/g,' ').trim()===c.comptes+' comptes chez '+c.firmes+' prop firms','« '+R.sous.trim()+' »');
ok(R.mot===c.nom,'le mot géant est le nom du cycle (« '+R.mot+' »)');
ok(R.rows.length===c.firmes&&R.spec===c.firmes&&Math.abs(R.sommes-c.net)<.02,'la composition : une ligne et un segment par firme ('+R.rows.length+'), leur somme = le total');
ok(R.rows.every((r,i,a)=>!i||parseFloat(a[i-1].v.replace(/[^\d.]/g,''))>=parseFloat(r.v.replace(/[^\d.]/g,'')))&&R.rows[0].l===100,'rangée de la plus chère à la moins chère, la première à pleine barre');
ok(R.pills.length===3&&R.pills[0]==='Cycle 1|true','les cycles en pastilles, le premier choisi : '+R.pills.join(' · '));
ok(R.plan.length===3&&R.plan[0]&&!R.plan[1]&&R.planTot===R.planAtt,'tout le plan : une colonne par cycle, celle du cycle affiché allumée, total '+R.planTot);
ok(R.ks.length===6&&R.ks[0]==='Comptes='+R.attKs.comptes&&R.ks[4]==='HT / TVA='+R.attKs.ht&&R.ks[5]==='Abonnements='+R.attKs.mois,'six instruments : '+R.ks.join(' · '));

// 2 bis. La forme simplifiée : ce qui explique ou redit passe dans une bulle, et reste lu par un lecteur d'écran
const FS=await p.evaluate(()=>{const q=s=>document.querySelector(s), qa=s=>[...document.querySelectorAll(s)];
  const cache=e=>{if(!e)return null;const r=e.getBoundingClientRect();return r.width<=1&&r.height<=1};
  const n=t=>String(t||'').replace(/[\s\u00A0\u202F]+/g,' ').trim();
  const vis=el=>{const out=[];const marche=x=>{for(const c of x.childNodes){if(c.nodeType===3){if(c.textContent.trim())out.push(c.textContent)}else if(c.nodeType===1){
    const cs=getComputedStyle(c);if(cs.display==='none'||cs.visibility==='hidden'||c.hidden||c.classList.contains('cy2-sr'))continue;marche(c)}}};if(el)marche(el);return n(out.join(''))};
  const tip=e=>e?n(e.getAttribute('data-tip')):'';
  const cartes=qa('#sim-cartes .cy2-f').filter(c=>c.querySelector('.cy2-f-pu'));
  return {h1:tip(q('#sim-hero .cy2-tete h1')),p:cache(q('#sim-hero .cy2-tete p.cy2-sr')),pT:n((q('#sim-hero .cy2-tete p')||{}).textContent),
    pfEm:vis(q('#cy2-pf-h em')),pfH:tip(q('#cy2-pf-h h2')),nG:simGroupes(getUserData().catalogue).length,
    notes:cartes.map(c=>({sr:cache(c.querySelector('.cy2-f-note')),t:n((c.querySelector('.cy2-f-note')||{}).textContent),tip:tip(c.querySelector('.cy2-f-pu b'))})),
    notesVues:qa('#sim-cartes .cy2-f-note').filter(e=>!cache(e)&&!e.closest('.cy2-f-info')).length,
    calc:cartes.filter(c=>c.querySelector('.cy2-f-calc.vide')).map(c=>({sr:cache(c.querySelector('.cy2-f-calc.vide')),tip:tip(c.querySelector('.cy2-q.grand button.p'))})),
    aucun:qa('#sim-cartes .cy2-f-chips i').filter(i=>/Aucun compte/.test(i.textContent)).map(cache),
    planEm:vis(q('#cy2-salle .cy2-plan-t em')),planC:tip(q('#cy2-salle .cy2-plan-c')),
    recapH:tip(q('#cy2-plan h2')),recapSr:cache(q('#cy2-plan .cy2-st-t em')),recapT:n((q('#cy2-plan .cy2-st-t em')||{}).textContent),
    vu:vis(document.getElementById('view-sim'))}});
ok(/^Compose tes vagues d’achats, une à une/.test(FS.h1)&&FS.p&&FS.h1===FS.pT,'la phrase de la page : dans la bulle du titre « Cycles », lue par un lecteur d’écran');
ok(FS.pfEm===FS.nG+' firmes'&&/prix du comparateur/.test(FS.pfH),'les prop firms : « '+FS.pfEm+' » en vue, le reste dans la bulle du titre');
ok(FS.notes.length>5&&FS.notes.every(x=>x.sr&&/^Prix du comparateur|./.test(x.t)&&x.tip===x.t)&&!FS.notesVues,'d’où vient le prix de chaque carte : dans la bulle du prix (« '+(FS.notes[0]||{}).t+' »), lu par un lecteur d’écran');
ok(FS.calc.length>3&&FS.calc.every(x=>x.sr&&x.tip==='Ajoute un compte de cette taille au cycle'),'« Monte la quantité… » : dans la bulle du + ('+FS.calc.length+' cartes), lu par un lecteur d’écran');
ok(FS.aucun.length>0&&FS.aucun.every(Boolean),'« Aucun compte chez elle » (que « 0 compte en cours » dit déjà) : lu par un lecteur d’écran seulement');
ok(FS.planEm==='3 cycles · 18 comptes'&&FS.planC==='Un clic sur une colonne ouvre son cycle','tout le plan : « '+FS.planEm+' », la consigne dans la bulle des colonnes');
ok(/^Chaque cycle garde ses comptes de son côté/.test(FS.recapH)&&FS.recapSr&&FS.recapH===FS.recapT,'le plan, cycle par cycle : sa phrase dans la bulle du titre');
for(const t of ['Compose tes vagues','Prix du comparateur','Monte la quantité','un clic ouvre un cycle','ce que tu détiens déjà','Chaque cycle garde','Aucun compte chez elle'])
  ok(!FS.vu.includes(t),'hors de la vue : « '+t+' »');
await p.hover('#sim-hero .cy2-tete h1');await p.waitForTimeout(250);
ok(await p.evaluate(t=>{const b=document.querySelector('.cpf-tip.on');return !!b&&b.textContent.replace(/[\s\u00A0]+/g,' ').trim()===t},FS.h1),'au survol du titre, la bulle dit la phrase de la page');
await p.mouse.move(2,2);
console.log('MESURE texte en vue de la page Cycles : '+FS.vu.length+' caractères');

// 3. Les gestes du pupitre : la durée des abonnements, un autre cycle par sa colonne
await p.evaluate(()=>document.querySelector('#cy2-salle .cy2-q-mois button.p').click());await p.waitForTimeout(300);
const m1=(await C()).mois;
await p.evaluate(()=>document.querySelector('#cy2-salle .cy2-q-mois button.m').click());await p.waitForTimeout(300);
ok(m1===3&&(await C()).mois===2,'abonnements − / + : 2 → 3 → 2 mois');
await p.evaluate(()=>{const v=document.getElementById('view-sim');window._cy2Tourne=false;
  window._cy2Mo=new MutationObserver(()=>{if(/cy2-tourne/.test(v.className))window._cy2Tourne=true});window._cy2Mo.observe(v,{attributes:true,attributeFilter:['class']});
  document.querySelectorAll('#cy2-salle .cy2-pc')[1].click()});
await p.waitForFunction(()=>window._cy2Tourne,null,{timeout:4000}).catch(()=>{});await p.waitForTimeout(150);
c=await C();
const t2=await p.evaluate(()=>{window._cy2Mo.disconnect();return {tourne:window._cy2Tourne,on:[...document.querySelectorAll('#cy2-salle .cy2-pc')].map(b=>b.classList.contains('on')).join(),mot:document.querySelector('#cy2-salle .cy2-s-mot').textContent}});
ok(c.nom==='Cycle 2'&&t2.on==='false,true,false'&&t2.mot==='Cycle 2','la colonne de « Cycle 2 » l’ouvre : '+t2.on);
ok(t2.tourne,'changer de cycle retourne la page (cy2-tourne)');
await p.waitForTimeout(1300);
await p.evaluate(()=>document.querySelector('#cy2-salle .cyc-tabs .cyc-t').click());await p.waitForTimeout(500);
ok((await C()).nom==='Cycle 1','la pastille ramène au cycle 1');

// 4. Le panier : −, +, × (le focus reste sur le geste, la page ne saute pas)
c=await C();
const pan=await p.evaluate(()=>[...document.querySelectorAll('#cy2-pan .cy2-li')].map(l=>l.getAttribute('data-cy-l')));
ok(pan.length===c.lignes,'une bande par ligne du panier ('+pan.length+')');
await p.evaluate(()=>{const b=document.querySelector('#cy2-pan .cy2-li .cy2-q button.p');b.focus();b.click()});await p.waitForTimeout(350);
const f1=await p.evaluate(()=>({f:document.activeElement&&document.activeElement.getAttribute('data-cy'),n:document.querySelector('#cy2-pan .cy2-li .cy2-q b').textContent}));
ok(f1.n==='4'&&/^li:.+:p$/.test(f1.f||''),'+ : 3 → 4 comptes, le focus reste sur le + ('+f1.f+')');
await p.keyboard.press('Enter');await p.waitForTimeout(300);
ok(await p.evaluate(()=>document.querySelector('#cy2-pan .cy2-li .cy2-q b').textContent)==='5','Entrée sur le + : 5 comptes');
await p.evaluate(()=>{document.querySelector('#cy2-pan .cy2-li .cy2-q button.m').click()});await p.waitForTimeout(300);
await p.evaluate(()=>{document.querySelector('#cy2-pan .cy2-li .cy2-q button.m').click()});await p.waitForTimeout(300);
ok((await C()).comptes===c.comptes,'− − : retour à '+c.comptes+' comptes');
const x0=await p.evaluate(()=>{const l=[...document.querySelectorAll('#cy2-pan .cy2-li')].pop();const k=l.getAttribute('data-cy-l');l.querySelector('.cy2-x').click();return k});
await p.waitForTimeout(350);
const x1=await p.evaluate(k=>({la:!!document.querySelector('#cy2-pan .cy2-li[data-cy-l="'+k+'"]'),n:panierCalc().lignes.length}),x0);
ok(!x1.la&&x1.n===c.lignes-1,'× retire la ligne du panier');

// 5. Les prop firms : une plaque par firme, au prix du comparateur
const F=await p.evaluate(()=>{const qa=s=>[...document.querySelectorAll(s)];const G=simGroupes(getUserData().catalogue);
  const cartes=qa('#sim-cartes .cy2-f'), tl=document.querySelector('#sim-cartes .cy2-tl:not(.on) .px'), tlOn=document.querySelector('#sim-cartes .cy2-tl.on .px'), code=document.querySelector('#sim-cartes .cpf-code');
  const cs=code&&getComputedStyle(code);
  return {n:cartes.length,g:G.length,noms:cartes.map(x=>x.querySelector('.cy2-f-t b').textContent).join('|')===G.map(g=>g.nom).join('|'),
    rang:cartes.filter(x=>x.querySelector('.cy2-f-dec,.rg')).length,fc:cartes.every(x=>/^#|rgb/.test(x.style.getPropertyValue('--fc'))),
    // la couleur de la firme ne va plus sur la bordure : un filet blanc translucide, le même pour toutes (plus clair si la firme est dans le cycle)
    bords:[...new Set(cartes.map(x=>getComputedStyle(x).borderTopColor))],
    logos:cartes.filter(x=>x.querySelector('.cy2-f-lg.img img')).length,prix:tl&&getComputedStyle(tl).color,prixOn:tlOn&&getComputedStyle(tlOn).color,
    code:cs&&{col:cs.color,bg:cs.backgroundImage.slice(0,60)},chips:qa('#sim-cartes .cy2-f-chips i.x').length,
    listes:qa('#sim-cartes .cy2-f-gam.liste select').length,listesMaison:qa('#sim-cartes .cy2-f-gam.liste select.jd-sel').length,rails:qa('#sim-cartes .cy2-f-gam:not(.liste)').length}});
ok(F.n===F.g&&F.noms,'une plaque par firme, dans l’ordre ('+F.n+')');
ok(F.rang===0&&F.fc&&F.bords.length<=2&&F.bords.every(b=>/^rgba\(255, 255, 255, 0?\.\d+\)$/.test(b)),'cartes neutres : ni rang en filigrane, ni bordure à la couleur de la firme '+JSON.stringify(F.bords));
ok(F.logos>=F.n-1,'les logos du comparateur ('+F.logos+' / '+F.n+')');
ok(F.prix==='rgb(48, 209, 88)','le prix des tailles en vert (le vert d’Apple), comme dans le comparateur (sur le verre gris)');
ok(F.prixOn==='rgb(242, 242, 244)','la taille choisie est teintée : son prix passe en blanc (pas de vert sur le vert)');
ok(F.code&&F.code.col==='rgb(241, 219, 148)'&&/gradient/.test(F.code.bg),'le code promo en verre doré (texte or pâle, pas d’or plein)');
ok(F.listes>0&&F.listes===F.listesMaison&&F.rails>0,'formules : rail jusqu’à trois, liste maison au-delà ('+F.rails+' rails, '+F.listes+' listes, toutes à l’habit maison)');
// Choisir une taille, puis +
const ch=await p.evaluate(()=>{const c=[...document.querySelectorAll('#sim-cartes .cy2-f')].find(x=>x.querySelectorAll('.cy2-tl').length>=3&&!x.classList.contains('on'));
  const nom=c.getAttribute('data-cy-f');c.querySelectorAll('.cy2-tl')[2].click();return nom});
await p.waitForTimeout(300);
const ch1=await p.evaluate(nom=>{const c=document.querySelector('#sim-cartes .cy2-f[data-cy-f="'+nom+'"]');const t=c.querySelectorAll('.cy2-tl')[2];
  return {on:t.getAttribute('aria-pressed'),pu:c.querySelector('.cy2-f-pu b').textContent,px:t.querySelector('.px').textContent}},ch);
ok(ch1.on==='true'&&ch1.px.startsWith(ch1.pu),'choisir une taille : elle s’allume, son prix passe en grand ('+ch1.pu+')');
await p.evaluate(nom=>{document.querySelector('#sim-cartes .cy2-f[data-cy-f="'+nom+'"] .cy2-q button.p').scrollIntoView({block:'center'})},ch);
await p.waitForTimeout(250);
// le défilement doit être posé avant de mesurer (une machine chargée peut encore défiler)
const posee=()=>p.evaluate(()=>new Promise(r=>{let y=scrollY,n=0,k=0;const t=setInterval(()=>{if(scrollY===y)n++;else{n=0;y=scrollY}if(n>=3||++k>40){clearInterval(t);r()}},100)}));
await p.hover('#sim-cartes .cy2-f[data-cy-f="'+ch+'"] .cy2-q button.p');await p.waitForTimeout(600);await posee();   // la carte survolée se soulève : on mesure après
const avant=await p.evaluate(nom=>document.querySelector('#sim-cartes .cy2-f[data-cy-f="'+nom+'"] .cy2-q button.p').getBoundingClientRect().top,ch);
await p.click('#sim-cartes .cy2-f[data-cy-f="'+ch+'"] .cy2-q button.p');await p.waitForTimeout(800);await posee();
const ap=await p.evaluate(nom=>{const c=document.querySelector('#sim-cartes .cy2-f[data-cy-f="'+nom+'"]');const b=c.querySelector('.cy2-q button.p');
  return {top:b.getBoundingClientRect().top,on:c.classList.contains('on'),badge:(c.querySelectorAll('.cy2-tl')[2].querySelector('.cy2-tl-n')||{}).textContent,
    pied:c.querySelector('.cy2-f-pied b').textContent,lignes:panierCalc().lignes.length,pan:document.querySelectorAll('#cy2-pan .cy2-li').length}},ch);
ok(ap.on&&ap.badge==='1'&&ap.lignes===ap.pan,'+ dans une carte : la taille entre au panier (pastille 1, une bande de plus, la carte s’allume)');
ok(Math.abs(ap.top-avant)<2,'la page ne saute pas quand le panier, au-dessus, gagne une ligne ('+Math.round(avant)+' → '+Math.round(ap.top)+')');
// La liste maison des formules
const li=await p.evaluate(()=>{const s=[...document.querySelectorAll('#sim-cartes .cy2-f-gam.liste select')].find(x=>x.options.length>=4);const c=s.closest('.cy2-f');const nom=c.getAttribute('data-cy-f');
  s.value=s.options[3].value;s.dispatchEvent(new Event('change',{bubbles:true}));return {nom,v:s.options[3].text}});
await p.waitForTimeout(350);
const li2=await p.evaluate(nom=>{const c=document.querySelector('#sim-cartes .cy2-f[data-cy-f="'+nom+'"]');const s=c.querySelector('.cy2-f-gam.liste select');return {v:s.options[s.selectedIndex].text,note:c.querySelector('.cy2-f-note').textContent}},li.nom);
ok(li2.v===li.v&&li2.note.includes(li.v),'choisir une formule dans la liste : '+li2.v+' — '+li2.note);
// Le style d'Apple : une carte ne s'incline plus vers la souris (souris seulement)
if(W>=860){
  const bb=await (await p.$('#sim-cartes .cy2-f')).boundingBox();
  await p.mouse.move(bb.x+bb.width*.8,bb.y+bb.height*.2);await p.mouse.move(bb.x+bb.width*.85,bb.y+bb.height*.25);await p.waitForTimeout(150);
  ok(await p.evaluate(()=>{const c=document.querySelector('#sim-cartes .cy2-f');return !c.style.getPropertyValue('--rx')&&getComputedStyle(c).transform==='none'}),'la carte ne s’incline pas vers la souris (le style d’Apple)');
  await p.mouse.move(5,5);
}

// 6. Les plaques paraissent au défilement
const rv=await p.evaluate(async()=>{scrollTo(0,0);await new Promise(r=>setTimeout(r,60));
  const l=[...document.querySelectorAll('#sim-cartes .cy2-f')].pop();return {vu:l.classList.contains('vu')}});
await p.evaluate(()=>{[...document.querySelectorAll('#sim-cartes .cy2-f')].pop().scrollIntoView({block:'center'})});await p.waitForTimeout(700);
const rv2=await p.evaluate(()=>[...document.querySelectorAll('#sim-cartes .cy2-f')].pop().classList.contains('vu'));
ok(rv2,'la dernière plaque paraît quand on la voit'+(rv.vu?' (déjà vue : sans rejouer)':' (cachée avant)'));
const pl=await p.evaluate(()=>{const s=document.getElementById('cy2-plan');if(!s)return null;s.scrollIntoView({block:'center'});
  return {lignes:s.querySelectorAll('.cy2-pl-r').length,tot:s.querySelector('.cy2-pl-t b').textContent,lis:s.querySelectorAll('.cy2-pl-lis,.cy2-pl-dec').length,
    pistes:s.querySelectorAll('.cy2-pl-r .ap-pg').length,
    att:simFmt(getUserData().cycles.liste.reduce((t,x)=>t+panierCalc(x).net,0))}});
await p.waitForTimeout(700);
ok(pl&&pl.lignes===3&&pl.tot===pl.att&&pl.lis===0&&pl.pistes===3,'le plan, cycle par cycle : 3 lignes, une piste pleine chacune, total '+(pl&&pl.tot)+', plus de liseré au spectre');
await p.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=500){scrollTo(0,y);await new Promise(r=>setTimeout(r,40))}scrollTo(0,0)});
await p.waitForTimeout(1500);
await shot('page');

// 7. Rien ne déborde, règles de la maison
let d=await deborde();ok(!d.length,W+'×'+H+' : rien ne déborde '+(d.length?JSON.stringify(d):''));
let rm=await reglesMaison();ok(!rm.title&&!rm.natif,'aucune bulle title, aucune case ni liste natives');
if(W<860)ok(!rm.petits.length,'cibles d’au moins 40 px au doigt '+(rm.petits.length?JSON.stringify(rm.petits):''));

// 8. Renommer et supprimer un cycle : les fenêtres de la maison
await p.evaluate(()=>scrollTo(0,0));
await p.evaluate(()=>document.querySelector('#cy2-salle .cyc-act .cyc-ic').click());
await p.waitForSelector('.jda-ov:not(.sort) .jda-in');await p.waitForTimeout(150);
await p.fill('.jda-in','Vague d’octobre');await p.keyboard.press('Enter');await p.waitForTimeout(450);
ok(await p.evaluate(()=>document.querySelector('#cy2-salle .cy2-s-mot').textContent==='Vague d’octobre'&&getUserData().cycles.liste[0].nom==='Vague d’octobre'),'renommer : fenêtre maison, le nom et le mot géant suivent');
await p.evaluate(()=>{const b=document.querySelector('#cy2-salle .cyc-tabs .cyc-t:last-child');b.click()});await p.waitForTimeout(400);
await p.evaluate(()=>document.querySelector('#cy2-salle .cyc-act .cyc-ic.ko').click());
await p.waitForSelector('.jda-ov:not(.sort)');await p.waitForTimeout(150);
const dlg=await p.evaluate(()=>({t:document.querySelector('.jda-t').textContent,danger:document.activeElement.classList.contains('jda-non'),rouge:document.querySelector('.jda-ok').classList.contains('rouge')}));
await p.click('.jda-ok');await p.waitForTimeout(450);
const nCyc=await p.evaluate(()=>getUserData().cycles.liste.length);
ok(/Supprimer « Cycle de novembre »/.test(dlg.t)&&dlg.danger&&dlg.rouge&&nCyc===2,'supprimer : confirmation rouge (focus sur Annuler), le cycle part '+JSON.stringify([dlg,nCyc]));

// 9. Vider le panier : une confirmation de la maison, puis l'état vide
await p.evaluate(()=>simCycleAller(getUserData().cycles.liste[0].id));await p.waitForTimeout(400);
await p.evaluate(()=>document.querySelector('#cy2-pan .cy2-st .cy2-b2').click());await p.waitForSelector('.jda-ov:not(.sort)');await p.waitForTimeout(150);
await p.keyboard.press('Escape');await p.waitForFunction(()=>!document.querySelector('.jda-ov'));
ok((await C()).lignes>0,'vider, puis Échap : rien n’est retiré');
await p.evaluate(()=>document.querySelector('#cy2-pan .cy2-st .cy2-b2').click());await p.waitForSelector('.jda-ov:not(.sort)');await p.waitForTimeout(150);
await p.click('.jda-ok');await p.waitForTimeout(500);
const vide=await p.evaluate(()=>({vide:!!document.querySelector('#cy2-salle.t-vide'),titre:(document.querySelector('#cy2-salle .cy2-s-titre')||{}).textContent,pan:!!document.getElementById('cy2-pan'),
  pas:document.querySelectorAll('#cy2-salle .cy2-pa').length,ks:document.querySelectorAll('#cy2-salle .cy2-k').length,go:(document.querySelector('#cy2-salle .cy2-b1')||{}).textContent,n:panierCalc().lignes.length}));
ok(vide.vide&&vide.titre==='Ton panier est vide'&&!vide.pan&&vide.pas===3&&!vide.ks&&vide.n===0,'panier vide : le pupitre le dit, trois gestes, pas de compteurs à zéro');
await p.evaluate(()=>document.querySelector('#cy2-salle .cy2-b1').click());
await p.waitForFunction(()=>{const t=document.getElementById('cy2-pf-h').getBoundingClientRect().top;return t>=0&&t<260},null,{timeout:5000}).catch(()=>{});await p.waitForTimeout(200);
const go=await p.evaluate(()=>Math.round(document.getElementById('cy2-pf-h').getBoundingClientRect().top));
ok(/Voir les prop firms/.test(vide.go)&&go>=0&&go<260,'« Voir les prop firms » mène aux cartes (titre à '+go+' px du haut)');
await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(300);
await shot('vide',false);
d=await deborde();rm=await reglesMaison();
ok(!d.length&&!rm.title&&!rm.natif&&(W>=860||!rm.petits.length),'panier vide : rien ne déborde, ni title ni natif'+(W<860?', cibles de 40 px':'')+(d.length||rm.petits.length?' '+JSON.stringify([d,rm.petits]):''));

// 10. Mouvement réduit : rien ne bouge
await p.emulateMedia({reducedMotion:'reduce'});
await p.evaluate(()=>{switchView('home');switchView('sim')});await p.waitForTimeout(400);
const calme=await p.evaluate(()=>({anim:document.getElementById('view-sim').classList.contains('cy2-anim'),
  run:[...document.querySelectorAll('#view-sim *')].filter(e=>{const s=getComputedStyle(e);return s.animationName!=='none'&&parseFloat(s.animationDuration)>0}).length,
  vus:[...document.querySelectorAll('#sim-cartes .cy2-f')].every(e=>e.classList.contains('vu')&&getComputedStyle(e).opacity==='1')}));
ok(!calme.anim&&!calme.run&&calme.vus,'mouvement réduit : rien ne bouge, toutes les plaques sont là '+JSON.stringify(calme));
await p.emulateMedia({reducedMotion:'no-preference'});

// 11. L'ancien thème garde son rendu, le nouveau revient
await p.evaluate(()=>jdDesign(false));await p.waitForTimeout(700);
const v1=await p.evaluate(()=>({salle:!!document.getElementById('cy2-salle'),tot:!!document.querySelector('#sim-hero .sim-tot'),on:document.getElementById('view-sim').classList.contains('cy2-on'),cartes:!!document.querySelector('#sim-cartes .pf')}));
await p.evaluate(()=>jdDesign(true));await p.waitForTimeout(700);
const v2=await p.evaluate(()=>({salle:!!document.getElementById('cy2-salle'),cartes:document.querySelectorAll('#sim-cartes .cy2-f').length}));
ok(!v1.salle&&v1.tot&&!v1.on&&v1.cartes,'ancien thème : le rendu d’origine (.sim-tot, cartes .pf)');
ok(v2.salle&&v2.cartes>0,'retour au nouveau design : le pupitre et les plaques reviennent');

ok(natives===0,'aucune fenêtre native ('+natives+')');
ok(!errs.length,errs.length?'erreurs : '+errs.slice(0,4).join(' / '):'aucune erreur console');
await fin();
