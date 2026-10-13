// Objectifs : la page (#obj) et la fenêtre Configurer (#obj-cfg). Objectifs d'autrefois repris
// (sans période, sans sens), le pupitre au style d'Apple (le mot géant, plus de sol, de halo, de faisceau
// ni de point « en direct » ; l'anneau d'Activité de la période sans crans ni repère du rythme, temps de la
// période, les barres des 16 semaines qui ouvrent la période, une seule action dorée, quatre instruments),
// les cartes (anneau plein au-delà de la cible, sans anneau intérieur, au ton de l'état, sans liseré ni
// matière certificat ; courbe avec viseur et bulle, trois instruments, détail par firme), période ‹ › et Semaine / Mois
// (groupe de choix maison, au clavier), historique en mosaïque (liens avec le code-barres), série,
// plaques qui paraissent au défilement, l'arrivée animée, création depuis la bibliothèque (portée
// prop firm, taille, cible − / +), modification au clic, Échap avec changements, suppression en
// fenêtre maison, saisie manuelle, page vide et suggestions, « Reprendre », lien du calendrier, bloc
// de l'accueil, aucune fenêtre native, rien ne déborde, cibles de 40 px au doigt, mouvement réduit.
//   node obj.mjs              (1440 × 900, puis une passe mobile 390 × 844 et 360 × 740)
//   node obj.mjs 390 844      (tout le parcours à cette taille)
import {ouvrir,empireGros,S} from './base.mjs';
const ARG=!!process.argv[2], W=+process.argv[2]||1440, H=+process.argv[3]||900;
const {p,errs,fin}=await ouvrir(8491+(W<700?1:0),W,H,false);
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const shot=(n,full=true)=>p.screenshot({path:S+'shots/obj_'+n+'_'+W+'.png',fullPage:full});
await empireGros(p);
const F=await p.evaluate(()=>{
  const d=getUserData(), auj=todayISO(), lun=mondayOf(parisNow()), mo=auj.slice(0,7);
  const dec=(iso,n)=>{const x=new Date(iso+'T00:00:00');x.setDate(x.getDate()+n);return isoDay(x)};
  const sem=n=>dec(lun,-7*n);
  // Ce qui se passe cette semaine : deux payouts, deux achats ; et deux challenges Apex validés.
  d.accounting.payouts.push({id:'pw1',date:lun,propfirm:'Apex',account:'',amount:1200,comment:''},{id:'pw2',date:auj,propfirm:'Topstep',account:'',amount:650,comment:''});
  d.accounting.expenses.push({id:'ew1',date:lun,propfirm:'Bulenox',account:'',price:99,validated:false,paidOut:false,comment:''},{id:'ew2',date:auj,propfirm:'Apex',account:'',price:149,validated:false,paidOut:false,comment:''});
  const ch=Object.keys(d.accounts).filter(k=>d.accounts[k].state==='active'&&d.accounts[k].propFirm==='Apex').slice(0,1);
  ch.forEach(k=>{d.accounts[k].state='passed';d.accounts[k].passedAt=lun});
  const apex=firmGroupOf('Apex');
  const m=(id,k,label,target,log)=>({id,period:'week',periodKey:k,label,source:'manual',firm:'',size:0,dir:'up',target,current:0,log});
  d.goals=[
    // Un objectif d'autrefois : ni période, ni portée, ni sens.
    {id:'old1',period:'week',label:'Ancien objectif',source:'payout',target:1500,current:0},
    {id:'g2',period:'week',periodKey:lun,label:'Budget de la semaine',source:'expense',firm:'',size:0,dir:'down',target:400,current:0,log:{}},
    m('g3',lun,'Pas d’écran après 22 h',5,{[lun]:1}),
    {id:'g4',period:'month',periodKey:mo,label:'Payouts du mois',source:'payout',firm:'',size:0,dir:'up',target:5000,current:0,log:{}},
    {id:'g5',period:'month',periodKey:mo,label:'Challenges Apex',source:'passed',firm:apex,size:0,dir:'up',target:2,current:0,log:{}},
    m('h1',sem(1),'Séances propres',3,{[sem(1)]:3}),
    m('h2',sem(2),'Séances propres',5,{[sem(2)]:2}),
    m('h3',sem(3),'Séances propres',2,{[sem(3)]:2}),m('h4',sem(3),'Lectures',9,{[sem(3)]:1}),
    m('h5',sem(4),'Séances propres',1,{[sem(4)]:1})
  ];
  return {auj,lun,mo,s1:sem(1),s2:sem(2),s3:sem(3),suiv:dec(lun,7),suiv2:dec(lun,14),apex};
});
await p.evaluate(()=>{switchView('goals')});await p.waitForTimeout(1400);
const nbC=()=>p.evaluate(()=>document.querySelectorAll('#obj .obj-carte').length);
// La matière du certificat (fond sombre, lueur et liseré du ton) ne reste qu'aux cartes certificat de la vitrine : la page
// n'en a plus (style Apple). Rend leur nombre et, s'il en restait, ce qui y serait encore en couleur ; le chiffre au centre
// d'un anneau est blanc.
const blancCert=()=>p.evaluate(()=>{
  const rgb=c=>{const m=(c||'').match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/);return m?{r:+m[1],g:+m[2],b:+m[3],a:m[4]==null?1:+m[4]}:null};
  const teinte=c=>{const k=rgb(c);return !!k&&k.a>.05&&Math.max(k.r,k.g,k.b)-Math.min(k.r,k.g,k.b)>36};   // une couleur, pas un blanc ni un gris
  const cert=e=>{const bi=getComputedStyle(e).backgroundImage;return /radial-gradient/.test(bi)&&/linear-gradient/.test(bi)&&(bi.match(/rgba?\([^)]*\)/g)||[]).some(teinte)};
  const nom=e=>e.tagName.toLowerCase()+'.'+[...e.classList].slice(0,2).join('.');
  const out=new Set();let n=0;
  document.querySelectorAll('#obj *, #obj-cfg.on *').forEach(e=>{
    if(e instanceof SVGElement||!e.getClientRects().length||!cert(e))return;n++;
    [e,...e.querySelectorAll('*')].forEach(x=>{
      if(x.closest('.jd-flogo'))return;
      const s=getComputedStyle(x);
      if(x instanceof SVGElement){if(s.stroke!=='none'&&teinte(s.stroke))out.add(nom(e)+' > svg '+s.stroke);return}
      if([...x.childNodes].some(t=>t.nodeType===3&&t.textContent.trim())&&teinte(s.color))out.add(nom(e)+(x===e?'':' > '+nom(x))+' '+s.color)});
  });
  document.querySelectorAll('#obj .obj-an-c b, #obj .obj-c-v b, #obj-cfg.on .obj-c-v b').forEach(b=>{const c=getComputedStyle(b).color;if(teinte(c))out.add('cadran '+c)});
  return {n,l:[...out]};
});
// 1. La page de la semaine
const r0=await p.evaluate(F=>{const g=getUserData().goals.find(x=>x.id==='old1');
  return {cartes:[...document.querySelectorAll('#obj .obj-carte .obj-c-t b')].map(b=>b.innerText),old:g&&{k:g.periodKey,dir:g.dir,firm:g.firm,size:g.size},
    v:(document.querySelector('#obj .obj-carte[data-goal="old1"] .obj-c-v b')||{}).innerText,h1:document.querySelector('#obj h1').innerText,
    an:document.querySelector('#obj .obj-an-c').innerText.replace(/\s+/g,' '),k:document.querySelectorAll('#obj .obj-k').length,
    hote:!!document.querySelector('#view-goals #obj[data-casse="non"]'),vieux:!!document.getElementById('gl-week')}},F);
ok(r0.hote&&!r0.vieux,'un seul hôte #obj (data-casse="non"), plus de #gl-week');
ok(r0.cartes.length===3&&r0.cartes.includes('Ancien objectif'),'objectifs existants repris : '+r0.cartes.join(', '));
ok(r0.old&&r0.old.k===F.lun&&r0.old.dir==='up'&&r0.old.firm===''&&r0.old.size===0,'objectif d’autrefois rattaché à la semaine en cours, sens et portée posés '+JSON.stringify(r0.old));
ok(r0.v==='$1,850','valeur de l’objectif payouts : 1 200 + 650 = '+r0.v);
ok(r0.k===4&&/atteint/.test(r0.an),'anneau ('+r0.an+') et 4 tuiles — titre : '+r0.h1);
const c0=await p.evaluate(()=>[...document.querySelectorAll('#obj .obj-carte')].map(c=>c.dataset.goal+':'+c.className.replace('obj-carte','').trim()+':'+(c.querySelector('.obj-st')||{}).innerText).join(' | '));
ok(/g2:/.test(c0)&&/g3:/.test(c0),'états des cartes : '+c0);
ok(await p.evaluate(()=>document.querySelectorAll('#obj .obj-carte[data-goal="old1"] .obj-courbe svg .li').length===1&&!!document.querySelector('#obj .obj-carte[data-goal="g3"] .obj-jours')),'courbe jour par jour, pastilles de saisie pour l’objectif manuel');
// 1 bis. Le pupitre : mot géant, sol, halo, faisceau, point « en direct », cadran à 48 crans, temps, code-barres
const pu=await p.evaluate(()=>{const s=document.querySelector('#obj .obj-salle');if(!s)return null;
  const pct=+(s.querySelector('.obj-an-c b span')||{}).textContent, v=s.querySelector('.obj-cad .ap-an circle.ap-an-v');
  return {mot:(s.querySelector('.obj-s-mot')||{}).textContent,deco:!['.obj-s-fond','.obj-s-live','.obj-s-fond .sol'].some(q=>s.querySelector(q)),
    an:!!s.querySelector('.obj-cad .ap-an'),crans:s.querySelectorAll('.obj-cad svg line').length,arc:v?(v.getAttribute('stroke-dasharray')?Math.round(parseFloat(v.getAttribute('stroke-dasharray'))):100):0,pct,ry:!!s.querySelector('.obj-cad .ry'),
    cb:s.querySelectorAll('.obj-cb-b').length,cbSel:(s.querySelector('.obj-cb-b.sel')||{dataset:{}}).dataset.c,temps:s.querySelectorAll('.obj-temps-b i').length,
    radio:(s.querySelector('.obj-rail')||{getAttribute:()=>''}).getAttribute('role'),checked:[...s.querySelectorAll('.obj-rail [role=radio]')].map(b=>b.getAttribute('aria-checked')).join(','),
    dore:[...document.querySelectorAll('#obj .obj-btn.dore')].map(b=>b.textContent.trim()).join(','),carre:s.hasAttribute('data-carre')}});
ok(pu&&/^Semaine \d+$/.test(pu.mot)&&pu.deco&&pu.carre,'pupitre : mot géant « '+(pu&&pu.mot)+' », plus de sol, de halo, de faisceau ni de point « en direct »');
ok(pu&&pu.an&&pu.crans===0&&!pu.ry&&pu.arc===pu.pct,'anneau d’Activité de la période : '+(pu&&pu.arc)+' % pour '+(pu&&pu.pct)+' %, sans crans ni repère du rythme');
ok(pu&&pu.cb===16&&pu.cbSel===F.lun&&pu.temps===5,'code-barres des 16 semaines (la semaine affichée choisie), le temps en 5 séances');
ok(pu&&pu.radio==='radiogroup'&&pu.checked==='true,false','Semaine / Mois : groupe de choix maison ('+(pu&&pu.checked)+')');
ok(pu&&pu.dore==='Configurer','une seule action principale en verre doré : '+(pu&&pu.dore));
// Les cartes-instruments : cadran, dépassement, repère du rythme, trois instruments, cible sur la courbe, détail par firme
const ca=await p.evaluate(()=>{const c=document.querySelector('#obj .obj-carte[data-goal="old1"]'), c2=document.querySelector('#obj .obj-carte[data-goal="g2"]');
  const v=c.querySelector('.obj-c-g .ap-an circle.ap-an-v'), v2=c2.querySelector('.obj-c-g .ap-an circle.ap-an-v');
  const lis=e=>{const t=getComputedStyle(e,'::before');return t.borderTopStyle!=='none'&&parseFloat(t.borderTopWidth)>0&&+t.opacity>0};
  return {plein:!!v&&!v.getAttribute('stroke-dasharray'),crans:c.querySelectorAll('.obj-c-g svg line').length,xv:!!c.querySelector('.obj-c-g .xv'),ry:!!c.querySelector('.obj-c-g .ry'),
    cks:c.querySelectorAll('.obj-cks .obj-ck').length,lab:(c.querySelector('.obj-cv-lab')||{}).textContent,split:c.querySelectorAll('.obj-split>div').length,
    t1:v&&v.getAttribute('class'),t2:v2&&v2.getAttribute('class'),s1:getComputedStyle(c.querySelector('.obj-st')).color,s2:getComputedStyle(c2.querySelector('.obj-st')).color,
    lis:lis(c)||lis(c2),dec:!!document.querySelector('#obj .obj-c-dec,#obj .obj-c-mot')}});
ok(ca.plein&&ca.crans===0&&!ca.xv&&!ca.ry&&ca.cks===3&&/^Cible \$1,500$/.test(ca.lab)&&ca.split===2,'carte : anneau plein au-delà de la cible (sans anneau intérieur, sans crans ni repère du rythme), 3 instruments, « '+ca.lab+' » sur la courbe, détail par firme');
ok(/ap-t-pos/.test(ca.t1)&&/ap-t-ora/.test(ca.t2)&&/48, 209, 88/.test(ca.s1)&&/255, 159, 67/.test(ca.s2)&&!ca.lis&&!ca.dec,'l’état se lit sur l’anneau et la pastille (vert atteint, orange en retard) ; plus de liseré ni de mot géant dans les cartes');
let bc=await blancCert();
ok(bc.n===0&&!bc.l.length,'semaine : plus aucune matière certificat ('+bc.n+'), chiffres des anneaux en blanc'+(bc.l.length?' — '+bc.l.join(' | '):''));
// La courbe : un viseur et la bulle du jour au survol
await p.locator('#obj .obj-carte[data-goal="old1"] .obj-cv').scrollIntoViewIfNeeded();await p.waitForTimeout(150);
const cvb=await p.locator('#obj .obj-carte[data-goal="old1"] .obj-cv').boundingBox();
await p.mouse.move(cvb.x+cvb.width*.2,cvb.y+cvb.height/2);await p.waitForTimeout(200);
const vi=await p.evaluate(()=>{const c=document.querySelector('#obj .obj-carte[data-goal="old1"] .obj-courbe');return {vise:c.classList.contains('vise'),tip:c.querySelector('.obj-cv-tip').innerText.replace(/\s+/g,' ')}});
ok(vi.vise&&/cumul (−|-)?\$[\d,]+/.test(vi.tip),'courbe : viseur et bulle du jour au survol — '+vi.tip);
await p.mouse.move(2,300);await p.waitForTimeout(100);
// Les plaques paraissent au défilement : en attente hors de la vue, posées une fois à l'écran
const rv0=await p.evaluate(()=>{const e=document.getElementById('obj-hist');return {vu:e.classList.contains('vu'),top:Math.round(e.getBoundingClientRect().top)}});
await p.evaluate(()=>document.getElementById('obj-hist').scrollIntoView({block:'center'}));await p.waitForTimeout(600);
const rv1=await p.evaluate(()=>document.getElementById('obj-hist').classList.contains('vu'));
ok(!rv0.vu&&rv0.top>H&&rv1,'les plaques paraissent au défilement (en attente à '+rv0.top+' px, puis .vu à l’écran)');
await p.waitForTimeout(3300);await p.evaluate(()=>scrollTo(0,0));
await p.waitForTimeout(400);await shot('semaine');
// 2. La période : ‹ ›, Cette semaine, Semaine / Mois
await p.click('#obj .obj-nav .obj-nb:first-child');await p.waitForTimeout(300);
const n1=await p.evaluate(()=>({t:document.querySelector('#obj .obj-nav time').innerText,c:[...document.querySelectorAll('#obj .obj-carte')].map(c=>c.dataset.goal).join(','),auj:!!document.querySelector('#obj .obj-auj'),h1:document.querySelector('#obj h1').innerText}));
ok(n1.c==='h1'&&n1.auj,'semaine précédente : '+n1.t+' · '+n1.c+' · « '+n1.h1+' »');
await p.click('#obj .obj-auj');await p.waitForTimeout(300);
ok(await nbC()===3&&await p.evaluate(()=>!!document.querySelector('#obj .obj-maint')),'« Cette semaine » ramène à la semaine en cours');
await p.click('#obj .obj-rail button:nth-child(2)');await p.waitForTimeout(500);
const m1=await p.evaluate(()=>({c:[...document.querySelectorAll('#obj .obj-carte')].map(c=>c.dataset.goal).join(','),t:document.querySelector('#obj .obj-nav time').innerText,
  ap:(document.querySelector('#obj .obj-carte[data-goal="g5"] .obj-tags')||{}).innerText,logo:!!document.querySelector('#obj .obj-carte[data-goal="g5"] .obj-c-logo .jd-flogo'),
  v5:(document.querySelector('#obj .obj-carte[data-goal="g5"] .obj-c-v b')||{}).innerText,pick:!!document.getElementById('gl-month-pick')}));
ok(m1.c==='g4,g5'&&m1.pick,'mode Mois : '+m1.t+' · '+m1.c);
ok(m1.logo&&/Apex/i.test(m1.ap)&&+m1.v5>=1,'portée prop firm : logo et nom ('+m1.ap.replace(/\s+/g,' ')+'), valeur '+m1.v5);
bc=await blancCert();
ok(bc.n===0&&!bc.l.length,'mois : plus aucune matière certificat ('+bc.n+')'+(bc.l.length?' — '+bc.l.join(' | '):''));
await p.waitForTimeout(700);await shot('mois');
await p.click('#obj .obj-rail button:nth-child(1)');await p.waitForTimeout(400);
// Au clavier : les flèches passent d'une période à l'autre, le focus reste sur le choix
await p.focus('#obj .obj-rail [data-per="week"]');await p.keyboard.press('ArrowRight');await p.waitForTimeout(400);
const kb=await p.evaluate(()=>({per:objPer(),foc:document.activeElement&&document.activeElement.getAttribute('data-per'),n:document.querySelectorAll('#obj .obj-cb-b').length,mot:document.querySelector('#obj .obj-s-mot').textContent}));
ok(kb.per==='month'&&kb.foc==='month'&&kb.n===12&&/^\S+$/.test(kb.mot),'au clavier, la flèche passe au mois (focus gardé, 12 mois au code-barres, mot « '+kb.mot+' »)');
await p.keyboard.press('ArrowLeft');await p.waitForTimeout(400);
ok(await p.evaluate(()=>objPer()==='week'&&document.activeElement.getAttribute('data-per')==='week'),'… et la flèche inverse revient à la semaine');
// 3. L'historique et la série
const hi=await p.evaluate(F=>{const t=k=>{const b=document.querySelector('#obj .obj-h[data-c="'+k+'"]');return b?b.className.replace('obj-h','').trim():'—'};
  return {n:document.querySelectorAll('#obj .obj-h').length,s1:t(F.s1),s2:t(F.s2),s3:t(F.s3),serie:[...document.querySelectorAll('#obj .obj-k')].pop().innerText.replace(/\s+/g,' '),
    mm:[...document.querySelectorAll('#obj .obj-mm li')].map(l=>l.innerText.replace(/\s+/g,' ')).join(' | ')}},F);
ok(hi.n===16&&hi.s1==='reussi'&&hi.s2==='manque'&&hi.s3==='partiel','mosaïque : '+hi.n+' semaines, S-1 '+hi.s1+', S-2 '+hi.s2+', S-3 '+hi.s3);
ok(/Série 1 /.test(hi.serie),'série : '+hi.serie);
ok(/Séances propres/.test(hi.mm)&&/Lectures/.test(hi.mm),'mesure par mesure : '+hi.mm);
await p.click('#obj .obj-h[data-c="'+F.s2+'"]');await p.waitForTimeout(300);
ok(await p.evaluate(()=>[...document.querySelectorAll('#obj .obj-carte')].map(c=>c.dataset.goal).join(','))==='h2','clic sur une case de l’historique : la semaine s’ouvre');
await p.click('#obj .obj-auj');await p.waitForTimeout(300);
// Le code-barres du pupitre : survoler une barre allume sa case dans l'historique ; un clic ouvre la période
await p.hover('#obj .obj-cb-b[data-c="'+F.s3+'"]');await p.waitForTimeout(150);
ok(await p.evaluate(F=>document.querySelector('#obj .obj-h[data-c="'+F.s3+'"]').classList.contains('lie')&&document.querySelector('#obj .obj-cb-b[data-c="'+F.s3+'"]').classList.contains('lie'),F),'survoler une barre du code-barres allume sa case dans l’historique');
await p.click('#obj .obj-cb-b[data-c="'+F.s3+'"]');await p.waitForTimeout(300);
ok(await p.evaluate(()=>[...document.querySelectorAll('#obj .obj-carte')].map(c=>c.dataset.goal).join(','))==='h3,h4','clic sur une barre du code-barres : la semaine s’ouvre');
await p.mouse.move(2,300);await p.click('#obj .obj-auj');await p.waitForTimeout(300);
// 4. Créer depuis la fenêtre : bibliothèque, portée, taille, cible
await p.click('#obj .obj-act .obj-btn:not(.dore)');await p.waitForSelector('#obj-cfg.on');await p.waitForTimeout(500);
const b0=await p.evaluate(()=>({tab:document.querySelector('#obj-cfg .cpa-tabs button.on').innerText.trim(),cats:[...document.querySelectorAll('#obj-cfg .obj-bc>.cpa-lab')].map(e=>e.innerText.trim()).join(','),
  items:document.querySelectorAll('#obj-cfg .obj-b').length,deja:[...document.querySelectorAll('#obj-cfg .obj-b.deja b')].map(b=>b.innerText).join(',')}));
ok(b0.tab==='Bibliothèque'&&b0.cats==='Argent,Comptes,Discipline,Libre'&&b0.items>=11,'bibliothèque : '+b0.cats+' ('+b0.items+' objectifs)');
ok(/Payouts encaissés/.test(b0.deja)&&/Dépenses maximum/.test(b0.deja),'déjà dans la semaine : '+b0.deja);
await shot('cfg_biblio',false);
await p.locator('#obj-cfg .obj-b',{hasText:'Challenges validés'}).click();await p.waitForTimeout(300);
const r1=await p.evaluate(()=>({tab:document.querySelector('#obj-cfg .cpa-tabs button.on').innerText.trim(),ap:!!document.querySelector('#obj-cfg .obj-ap .obj-carte.apercu'),
  nom:document.getElementById('obj-f-nom').value,h2:document.querySelector('#obj-cfg h2').innerText,firmes:[...document.querySelectorAll('#obj-cfg .obj-fi .cpa-chip')].map(b=>b.innerText.trim()).join(',')}));
ok(r1.tab==='Réglages'&&r1.ap&&r1.nom==='Challenges validés'&&/Nouvel objectif/.test(r1.h2),'réglages et aperçu de « '+r1.nom+' »');
await p.click('#obj-cfg .obj-fi .cpa-chip[data-f="TOPSTEP"]');await p.waitForTimeout(200);
await p.locator('#obj-cfg .cpa-chip',{hasText:'$50K'}).click();await p.waitForTimeout(200);
await p.fill('#obj-f-cible','3');await p.press('#obj-f-cible','Tab');await p.waitForTimeout(200);
await p.click('#obj-cfg .obj-cible .cpa-qte button:last-child');await p.waitForTimeout(200);
const r2=await p.evaluate(()=>{const g=OBJ.cfg.B.find(x=>x.id===OBJ.cfg.sel);return {g:{s:g.source,f:g.firm,t:g.target,z:g.size,d:g.dir,p:g.period},
  ap:document.querySelector('#obj-cfg .obj-ap .obj-tags').innerText.replace(/\s+/g,' '),phrase:document.querySelector('#obj-cfg .obj-ap-p').innerText,
  sale:OBJ.cfg.sale}});
ok(r2.g.s==='passed'&&r2.g.f===await p.evaluate(()=>firmGroupOf('Topstep'))&&r2.g.z===50000&&r2.g.t===4&&r2.g.p==='week','portée Topstep · $50K, cible 3 puis + → '+JSON.stringify(r2.g));
ok(/Top ?Step/i.test(r2.ap)&&/\$50K/.test(r2.ap),'aperçu à jour : '+r2.ap+' — '+r2.phrase);
await shot('cfg_regler',false);
await p.click('#obj-cfg .cpa-go');await p.waitForTimeout(500);
const r3=await p.evaluate(()=>({ouvert:!!document.querySelector('#obj-cfg.on'),n:document.querySelectorAll('#obj .obj-carte').length,g:getUserData().goals.filter(g=>g.source==='passed'&&g.period==='week').length}));
ok(!r3.ouvert&&r3.n===4&&r3.g===1,'enregistré : la fenêtre se ferme, 4 cartes');
// 5. Modifier au clic sur la carte ; Échap avec changements → fenêtre maison
await p.click('#obj .obj-carte[data-goal="old1"] .obj-c-t');await p.waitForSelector('#obj-cfg.on');await p.waitForTimeout(300);
ok(await p.evaluate(()=>OBJ.cfg.sel==='old1'&&document.querySelector('#obj-cfg .cpa-tabs button.on').innerText.trim()==='Réglages'),'clic sur la carte : ses réglages');
bc=await blancCert();
ok(bc.n===0&&!bc.l.length,'fenêtre : plus de matière certificat dans l’aperçu ('+bc.n+')'+(bc.l.length?' — '+bc.l.join(' | '):''));
await p.fill('#obj-f-nom','Payouts de la semaine');await p.click('#obj-cfg .obj-cible .cpa-qte button:first-child');await p.waitForTimeout(200);
await p.keyboard.press('Escape');await p.waitForTimeout(300);
const e1=await p.evaluate(()=>({conf:!!document.querySelector('.jda-ov'),t:(document.querySelector('.jda-ov .jda-t')||{}).innerText,ouvert:!!document.querySelector('#obj-cfg.on')}));
ok(e1.conf&&e1.ouvert,'Échap avec changements : « '+e1.t+' »');
await p.click('.jda-ov .jda-non');await p.waitForTimeout(300);
ok(await p.evaluate(()=>!!document.querySelector('#obj-cfg.on')&&!document.querySelector('.jda-ov')),'« Rester » garde la fenêtre');
await p.click('#obj-cfg .cpa-go');await p.waitForTimeout(500);
const e2=await p.evaluate(()=>{const g=getUserData().goals.find(x=>x.id==='old1');return {l:g.label,t:g.target,c:document.querySelector('#obj .obj-carte[data-goal="old1"] .obj-c-t b').innerText}});
ok(e2.l==='Payouts de la semaine'&&e2.t===1450&&e2.c===e2.l,'modifié : nom et cible − ('+JSON.stringify(e2)+')');
// Au clavier : « Régler » d'une carte
await p.focus('#obj .obj-carte[data-goal="g2"] .obj-lien');await p.keyboard.press('Enter');await p.waitForTimeout(300);
ok(await p.evaluate(()=>OBJ.cfg&&OBJ.cfg.sel==='g2'),'au clavier : Entrée sur « Régler » ouvre les réglages');
await p.keyboard.press('Escape');await p.waitForTimeout(300);
ok(await p.evaluate(()=>!document.querySelector('#obj-cfg.on')),'Échap sans changement ferme la fenêtre');
// 6. Supprimer : la croix → fenêtre maison
await p.click('#obj .obj-carte[data-goal="g2"] .obj-c-x');await p.waitForTimeout(300);
const s1=await p.evaluate(()=>(document.querySelector('.jda-ov .jda-t')||{}).innerText);
await p.click('.jda-ov .jda-ok');await p.waitForTimeout(500);
ok(/Supprimer « Budget de la semaine »/.test(s1)&&await p.evaluate(()=>!getUserData().goals.some(g=>g.id==='g2')&&!document.querySelector('#obj .obj-carte[data-goal="g2"]')),'supprimé après « '+s1+' »');
// 7. Saisie manuelle d'un jour
await p.click('#obj .obj-carte[data-goal="g3"] .obj-jours button:nth-child(2)');await p.waitForTimeout(300);
await p.fill('.jda-ov .jda-in','2');await p.click('.jda-ov .jda-ok');await p.waitForTimeout(500);
const j1=await p.evaluate(F=>{const g=getUserData().goals.find(x=>x.id==='g3');return {log:g.log,v:document.querySelector('#obj .obj-carte[data-goal="g3"] .obj-c-v b').innerText}},F);
ok(Object.values(j1.log).reduce((a,b)=>a+b,0)===3&&j1.v==='3','saisie du jour (fenêtre maison) : '+JSON.stringify(j1));
// 8. Une semaine vide : trois suggestions, « Ajouter les trois », puis « Reprendre »
await p.click('#obj .obj-nav .obj-nb:nth-child(3)');await p.waitForTimeout(400);
const v0=await p.evaluate(()=>({s:[...document.querySelectorAll('#obj .obj-s b')].map(b=>b.innerText),h1:document.querySelector('#obj h1').innerText,mos:!!document.querySelector('#obj .obj-h.sel')}));
ok(v0.s.length===3,'semaine vide : '+v0.h1+' — suggestions : '+v0.s.join(', '));
await shot('vide');
await p.click('#obj .obj-vide-a .obj-btn.dore');await p.waitForTimeout(500);
ok(await nbC()===3&&await p.evaluate(F=>getUserData().goals.filter(g=>g.periodKey===F.suiv).length===3,F),'« Ajouter les trois » : 3 objectifs la semaine prochaine');
await p.click('#obj .obj-nav .obj-nb:nth-child(3)');await p.waitForTimeout(400);
const rp=await p.evaluate(()=>[...document.querySelectorAll('#obj .obj-vide-a .obj-btn')].map(b=>b.innerText).find(t=>/Reprendre/.test(t)));
ok(/\(3\)/.test(rp||''),'dans deux semaines : '+rp);
await p.locator('#obj .obj-vide-a .obj-btn',{hasText:'Reprendre'}).click();await p.waitForTimeout(500);
ok(await nbC()===3&&await p.evaluate(F=>getUserData().goals.filter(g=>g.periodKey===F.suiv2).length===3,F),'« Reprendre » recopie les 3 objectifs');
// Une semaine passée sans objectif
await p.evaluate(F=>objAller('week',mondayOf(new Date(F.s3+'T00:00:00')).replace(/.*/,x=>{const d=new Date(x+'T00:00:00');d.setDate(d.getDate()-35);return isoDay(d)})),F);await p.waitForTimeout(300);
ok(await p.evaluate(()=>!!document.querySelector('#obj .obj-vide.passe')&&!document.querySelector('#obj .obj-s')),'semaine passée vide : pas de suggestions, retour à la semaine en cours');
// 9. Le calendrier : la colonne Semaine ouvre les objectifs de la semaine
await p.evaluate(F=>{objMode('month');switchView('calendar');jumpWeek(F.s1)},F);await p.waitForTimeout(500);
ok(await p.evaluate(F=>currentView==='goals'&&objPer()==='week'&&[...document.querySelectorAll('#obj .obj-carte')].map(c=>c.dataset.goal).join(',')==='h1',F),'calendrier → jumpWeek : les objectifs de cette semaine');
await p.evaluate(F=>objAller('week',F.lun),F);
// 10. La palette : « Ajouter un objectif du mois » ouvre la fenêtre sur la bibliothèque
await p.evaluate(()=>{addGoal('month')});await p.waitForTimeout(300);
ok(await p.evaluate(()=>OBJ.cfg&&OBJ.cfg.per==='month'&&OBJ.cfg.ong==='biblio'),'addGoal(\'month\') ouvre la bibliothèque du mois');
await p.evaluate(()=>objCfgFermer(true));
// 11. L'accueil : « Tes objectifs » toujours là
await p.evaluate(()=>switchView('home'));await p.waitForTimeout(1200);
// les cartes de la page Objectifs elles-mêmes, posées sur l'accueil (#obj-acc)
const a1=await p.evaluate(F=>{const G=getUserData().goals, c=[...document.querySelectorAll('#obj-acc .obj-carte')].map(e=>G.find(g=>g.id===e.dataset.goal)).filter(Boolean);
  return {w:c.filter(g=>g.period==='week').length,m:c.filter(g=>g.period==='month').length,
  n:G.filter(g=>g.period==='week'&&g.periodKey===F.lun).length,t:c.filter(g=>g.period==='week').map(g=>g.label).join(', ')}},F);
ok(a1.w===a1.n&&a1.m===2,'accueil : '+a1.w+' objectifs de la semaine ('+a1.t+'), '+a1.m+' du mois');
await p.evaluate(()=>switchView('goals'));await p.waitForTimeout(300);
const nav=await p.evaluate(()=>document.getElementById('nav-goals').innerText);
ok(/^\d+\/\d+$/.test(nav),'pastille du menu : '+nav);
// 11 bis. L'arrivée : entrer sur la page joue l'animation (les chiffres comptent), puis la page se pose
await p.evaluate(()=>switchView('home'));await p.waitForTimeout(300);
await p.evaluate(()=>switchView('goals'));await p.waitForTimeout(150);
const an=await p.evaluate(()=>({e:document.getElementById('obj').classList.contains('obj-entree'),
  n:document.getAnimations().filter(a=>a.effect&&a.effect.target&&a.effect.target.closest&&a.effect.target.closest('#obj')).length}));
await p.waitForTimeout(3000);
const an2=await p.evaluate(()=>({e:document.getElementById('obj').classList.contains('obj-entree'),v:document.querySelector('#obj .obj-carte[data-goal="old1"] .obj-c-v b').innerText}));
ok(an.e&&an.n>20&&!an2.e&&an2.v==='$1,850','l’arrivée s’anime ('+an.n+' animations), puis se pose : '+an2.v);
// 12. Rien ne déborde, à cette taille puis (sans argument) en mobile
const deborde=()=>p.evaluate(()=>{const W=innerWidth, out=[];
  if(document.documentElement.scrollWidth>W+1)out.push('page '+document.documentElement.scrollWidth);
  document.querySelectorAll('#obj *,#obj-cfg.on .cpa *').forEach(e=>{const r=e.getBoundingClientRect();if(!r.width||e.closest('svg'))return;
    if(r.right>W+1||r.left<-1){let el=e.parentElement,coupe=false;while(el&&el!==document.body){const s=getComputedStyle(el);if(/(auto|scroll|hidden)/.test(s.overflowX)&&el.getBoundingClientRect().right<=W+1){coupe=true;break}el=el.parentElement}
      if(!coupe)out.push((e.className&&String(e.className).split(' ')[0])||e.tagName)}});
  return [...new Set(out)].slice(0,8)});
// Au doigt (sous 860 px) : tout ce qui se touche fait au moins 40 × 40 px (le code-barres du pupitre se lit seulement).
const cibles=()=>p.evaluate(()=>{const out=[];document.getAnimations().forEach(a=>{try{a.finish()}catch(e){}});   // mesuré au repos, l'arrivée jouée
  document.querySelectorAll('#obj button,#obj [role=radio],#obj label.obj-pick').forEach(e=>{
  const r=e.getBoundingClientRect();if(!r.width||!r.height)return;const s=getComputedStyle(e);if(s.pointerEvents==='none'||s.visibility==='hidden'||s.display==='none')return;
  if(r.width<39.5||r.height<39.5)out.push(String(e.className||e.tagName).split(' ')[0]+' '+Math.round(r.width)+'×'+Math.round(r.height))});
  return [...new Set(out)].slice(0,8)});
const mesure=async(nom)=>{
  await p.evaluate(()=>{objAller('week',mondayOf(parisNow()))});await p.waitForTimeout(900);
  let d=await deborde();ok(!d.length,nom+' · semaine : rien ne déborde '+(d.length?JSON.stringify(d):''));
  await shot('semaine');
  await p.evaluate(()=>objCfgOuvrir({id:getUserData().goals.find(g=>g.id==='old1').id}));await p.waitForTimeout(500);
  d=await deborde();ok(!d.length,nom+' · fenêtre (réglages) : rien ne déborde '+(d.length?JSON.stringify(d):''));
  await shot('cfg_regler',false);
  await p.evaluate(()=>objCfgOnglet('biblio'));await p.waitForTimeout(300);
  d=await deborde();ok(!d.length,nom+' · fenêtre (bibliothèque) : rien ne déborde '+(d.length?JSON.stringify(d):''));
  await p.evaluate(()=>objCfgFermer(true));
  await p.evaluate(F=>objAller('week',F.s1),F);await p.waitForTimeout(300);
  await p.evaluate(()=>objAller('week',(()=>{const d=new Date(mondayOf(parisNow())+'T00:00:00');d.setDate(d.getDate()+21);return isoDay(d)})()));await p.waitForTimeout(400);
  d=await deborde();ok(!d.length,nom+' · page vide : rien ne déborde '+(d.length?JSON.stringify(d):''));
};
await mesure(W+'×'+H);
if(!ARG){
  for(const [w,h] of [[390,844],[360,740],[1280,800]]){
    await p.setViewportSize({width:w,height:h});await p.waitForTimeout(300);
    const W0=w;
    await p.evaluate(()=>{objAller('week',mondayOf(parisNow()))});await p.waitForTimeout(900);
    let d=await deborde();ok(!d.length,w+'×'+h+' · semaine : rien ne déborde '+(d.length?JSON.stringify(d):''));
    if(w<860){const c=await cibles();ok(!c.length,w+'×'+h+' · cibles de 40 px au doigt '+(c.length?JSON.stringify(c):''))}
    await p.screenshot({path:S+'shots/obj_semaine_'+W0+'.png',fullPage:true});
    await p.evaluate(()=>objMode('month'));await p.waitForTimeout(400);
    d=await deborde();ok(!d.length,w+'×'+h+' · mois : rien ne déborde '+(d.length?JSON.stringify(d):''));
    if(w<860){const c=await cibles();ok(!c.length,w+'×'+h+' · mois · cibles de 40 px au doigt '+(c.length?JSON.stringify(c):''))}
    await p.evaluate(()=>{objMode('week');objCfgOuvrir({id:'old1'})});await p.waitForTimeout(500);
    d=await deborde();ok(!d.length,w+'×'+h+' · fenêtre : rien ne déborde '+(d.length?JSON.stringify(d):''));
    await p.screenshot({path:S+'shots/obj_cfg_regler_'+W0+'.png'});
    await p.evaluate(()=>objCfgOnglet('biblio'));await p.waitForTimeout(300);
    await p.screenshot({path:S+'shots/obj_cfg_biblio_'+W0+'.png'});
    await p.evaluate(()=>objCfgFermer(true));
    await p.evaluate(()=>objAller('week',(()=>{const d=new Date(mondayOf(parisNow())+'T00:00:00');d.setDate(d.getDate()+21);return isoDay(d)})()));await p.waitForTimeout(400);
    d=await deborde();ok(!d.length,w+'×'+h+' · page vide : rien ne déborde '+(d.length?JSON.stringify(d):''));
    if(w<860){const c=await cibles();ok(!c.length,w+'×'+h+' · page vide · cibles de 40 px au doigt '+(c.length?JSON.stringify(c):''))}
    await p.screenshot({path:S+'shots/obj_vide_'+W0+'.png',fullPage:true});
  }
}
// Mouvement réduit : aucune animation dans la page
await p.evaluate(()=>{document.documentElement.classList.add('v2-calme');objAller('week',mondayOf(parisNow()))});await p.waitForTimeout(300);
ok(await p.evaluate(()=>[...document.querySelectorAll('#obj *')].every(e=>[null,'::before','::after'].every(pe=>{const s=getComputedStyle(e,pe);return s.animationName==='none'||parseFloat(s.animationDuration)===0}))),'mouvement réduit : aucune animation (pseudo-éléments compris)');
ok(await p.evaluate(()=>!document.getElementById('obj').classList.contains('obj-entree')&&[...document.querySelectorAll('#obj .obj-pl')].every(e=>e.classList.contains('vu')&&e.classList.contains('fini'))
  &&document.querySelector('#obj .obj-carte[data-goal="old1"] .obj-c-v b').innerText==='$1,850'),'mouvement réduit : plaques posées d’emblée, chiffres à leur valeur');
ok(natives===0,'aucune fenêtre native ('+natives+')');
ok(!errs.length,errs.length?'erreurs : '+errs.slice(0,4).join(' / '):'aucune erreur console');
await fin();
