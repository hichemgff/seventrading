// Learning, la bibliothèque du trader (#lrn) : le menu, le pupitre (leçons, termes, annonces, ta progression), les quatre
// onglets au clavier, l'accueil (Commence ici, Continuer, les parcours, aujourd'hui, les rayons, réviser), la bibliothèque
// (rayons, niveau, signets, l'annuaire des annonces, les prop firms), une leçon en pleine page (sommaire, liens vers le
// dictionnaire et les autres leçons, quiz à la souris et au clavier, lue au défilement, signet, ← →, Échap qui ramène à
// l'endroit quitté), une stratégie, une annonce, un parcours, la recherche de toute la bibliothèque, le quiz des leçons, les
// données gardées ; le contenu (identifiants, liens qui existent, réponses des quiz, jamais un conseil d'achat ou de vente ni une
// promesse de gain, aucune source interdite, apostrophes typographiques) ; les schémas, aucun texte qui en chevauche un autre
// ni qui sort ; les tableaux en cartes au téléphone ; rien ne déborde, rien de natif, cibles de 40 px au téléphone, mouvement
// réduit, aucune erreur.
//   node learning.mjs              (1440 × 900, puis une passe 390 × 844 et 360 × 740)
//   node learning.mjs 390 844      (tout le parcours à cette taille)
//   JD_CLAIR=1 node learning.mjs   (le même, en mode clair)
import {ouvrir,empireGros,S} from './base.mjs';
const ARG=!!process.argv[2], W=+process.argv[2]||1440, H=+process.argv[3]||900;
const {p,errs,fin}=await ouvrir(8945+(W<700?1:0),W,H,false);
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const suf=process.env.JD_CLAIR==='1'?'_clair':'';
const shot=(n,full=true)=>p.screenshot({path:S+'shots/lrn_'+n+'_'+W+suf+'.png',fullPage:full});
const pause=ms=>p.waitForTimeout(ms);
const eg=(a,b)=>String(a||'').replace(/\s/g,' ')===String(b||'').replace(/\s/g,' ');
await empireGros(p);
await p.evaluate(()=>{delete getUserData().apprendre});

// 0. Le contenu : chaque leçon tient debout, chaque lien mène quelque part, jamais un conseil
const D=await p.evaluate(()=>{
  const bad=[],L=LRN_LECONS,A=lrnAnnonces(),ids=new Set(),rays=new Set(LRN_RAYONS.filter(r=>!r.auto).map(r=>r.k));
  const termes=new Set(DICO_TERMES.map(t=>t.i)),lid=new Set(lrnToutes().map(l=>l.i));
  const SCH=['calc','dd4','barres','journee','courbes','bougies','ruine','profil'],BL=['h','p','l','o','x','i','t','s'];
  L.forEach(l=>{
    if(ids.has(l.i))bad.push('doublon '+l.i);ids.add(l.i);
    if(!/^[a-z]{2}-[a-z0-9-]+$/.test(l.i))bad.push(l.i+' identifiant');
    if(!rays.has(l.r))bad.push(l.i+' rayon '+l.r);
    if(!(l.n>=1&&l.n<=3))bad.push(l.i+' niveau');
    if(!l.t||!l.s)bad.push(l.i+' titre');
    if(!(l.b||[]).length)bad.push(l.i+' corps');
    if(!l.eq&&!(l.b||[]).some(b=>b[0]==='h'))bad.push(l.i+' sans intertitre');
    if((l.a||[]).length<2)bad.push(l.i+' à retenir');
    if((l.q||[]).length<2)bad.push(l.i+' quiz court');
    (l.q||[]).forEach((q,k)=>{if(!q[0]||!Array.isArray(q[1])||q[1].length<2||!(Number.isInteger(q[2])&&q[2]>=0&&q[2]<q[1].length)||!q[3])bad.push(l.i+' quiz '+k)});
    (l.d||[]).forEach(t=>{if(!termes.has(t))bad.push(l.i+' terme '+t)});
    (l.m||[]).forEach(k=>{if(!LRN_MINOTOR[k]&&!DICO_MINOTOR[k])bad.push(l.i+' Dans Minotor '+k)});
    if(l.eq&&!(typeof EQ_STRATS!=='undefined'&&EQ_STRATS.some(s=>s.id===l.eq)))bad.push(l.i+' stratégie '+l.eq);
    (l.b||[]).forEach(b=>{if(!BL.includes(b[0]))bad.push(l.i+' bloc '+b[0]);if(b[0]==='s'&&!SCH.includes(b[1].t))bad.push(l.i+' schéma '+b[1].t)});
    // les textes de la leçon (et pas son JSON, où « [[ » ouvre aussi un tableau de tableaux)
    const textes=[],cueille=x=>{if(typeof x==='string')textes.push(x);else if(Array.isArray(x))x.forEach(cueille);else if(x&&typeof x==='object')Object.values(x).forEach(cueille)};cueille(l);
    textes.forEach(s=>{
      (s.match(/\[\[[^\]]*\]\]/g)||[]).forEach(m=>{const id=m.slice(2).split(/[|\]]/)[0];if(!termes.has(id))bad.push(l.i+' [['+id+']]')});
      (s.match(/\{\{[^}]*\}\}/g)||[]).forEach(m=>{const id=m.slice(2).split(/[|}]/)[0];if(!lid.has(id))bad.push(l.i+' {{'+id+'}}')});
      if(/\[\[|\]\]|\{\{|\}\}/.test(s.replace(/\[\[[a-z0-9-]+(\|[^\]]+)?\]\]|\{\{[a-z0-9-]+(\|[^}]+)?\}\}/g,'')))bad.push(l.i+' lien mal formé : '+s.slice(0,60));
    });
  });
  A.forEach(a=>{if(ids.has(a.i))bad.push('doublon '+a.i);ids.add(a.i)});
  LRN_PARCOURS.forEach(pc=>{pc.l.forEach(i=>{if(!lid.has(i))bad.push('parcours '+pc.i+' → '+i)});if(!rays.has(pc.r))bad.push('parcours '+pc.i+' rayon')});
  const txt=L.map(l=>JSON.stringify(l)).join(' ')+' '+A.map(a=>JSON.stringify(a.ann)).join(' ');
  return {nL:L.length,nA:A.length,nT:termes.size,nP:LRN_PARCOURS.length,nR:LRN_RAYONS.length,bad,
    conseil:txt.match(/\b(achetez|vendez|vends)\b|\bil faut (acheter|vendre)\b|\b(dois|devrais|devriez) (acheter|vendre)\b|\bach[eè]te (maintenant|tout de suite|le |la |les |du |des )/gi)||[],
    promesse:txt.match(/gains? (garantis?|assurés?)|tu vas gagner|argent facile|devenir riche|sans aucun risque/gi)||[],
    sources:txt.match(/financialjuice|forex ?factory|tradingview|mapropfirm|vercel\.app/gi)||[],
    droites:L.filter(l=>/[A-Za-zÀ-ÿ]'[A-Za-zÀ-ÿ]/.test(JSON.stringify(l))).map(l=>l.i),
    questions:L.reduce((a,l)=>a+(l.q||[]).length,0),schemas:L.reduce((a,l)=>a+(l.b||[]).filter(b=>b[0]==='s').length,0),
    niveaux:[1,2,3].map(n=>L.filter(l=>l.n===n).length),parRayon:LRN_RAYONS.filter(r=>!r.auto).map(r=>r.k+':'+L.filter(l=>l.r===r.k).length)};
});
ok(D.nL>=60&&D.nA>=40&&D.nT>=260&&D.nP===9&&D.nR===12,'la bibliothèque : '+D.nL+' leçons, '+D.nA+' annonces, '+D.nT+' termes, '+D.nP+' parcours, '+D.nR+' rayons ('+D.parRayon.join(', ')+')');
ok(D.niveaux.every(n=>n>=8),'les trois niveaux : '+D.niveaux.join(' · ')+' ; '+D.questions+' questions, '+D.schemas+' schémas');
ok(!D.bad.length,'chaque leçon : identifiant unique, rayon, niveau, intertitre, à retenir, quiz aux réponses valides, termes, liens et « Dans Minotor » qui existent'+(D.bad.length?' '+JSON.stringify(D.bad.slice(0,8)):''));
ok(!D.conseil.length&&!D.promesse.length,'jamais un conseil d’achat ou de vente ni une promesse de gain '+(D.conseil.concat(D.promesse).length?JSON.stringify(D.conseil.concat(D.promesse)):''));
ok(!D.sources.length,'aucune source interdite ni adresse vercel.app '+(D.sources.length?JSON.stringify(D.sources):''));
ok(!D.droites.length,'apostrophes typographiques partout '+(D.droites.length?JSON.stringify(D.droites):''));

// 1. Le menu, le pupitre, les onglets
await p.evaluate(()=>document.querySelector('.sidebar .nav-item[data-view="learning"]').click());await pause(2600);
const r1=await p.evaluate(()=>{const q=s=>document.querySelectorAll(s).length,t=s=>(document.querySelector(s)||{}).innerText||'';
  const it=document.querySelector('.sidebar .nav-item[data-view="learning"]');
  return {vue:currentView,hote:!!document.querySelector('#view-learning.active #lrn[data-casse="non"]'),actif:it.classList.contains('active'),nom:it.innerText.trim(),
    avant:(it.previousElementSibling&&it.previousElementSibling.previousElementSibling||{}).dataset?.view,apres:(it.nextElementSibling||{}).dataset?.view,
    sur:t('#lrn-sur'),mot:[...document.querySelectorAll('#lrn .lrn-s-mot')].map(m=>m.innerText),h1:t('#lrn-h1'),
    tabs:[...document.querySelectorAll('#lrn .lrn-tb')].map(b=>b.id.slice(7)+':'+b.getAttribute('aria-selected')),vis:[...document.querySelectorAll('#lrn .lrn-tab')].filter(x=>!x.hidden).map(x=>x.id),
    rep:t('#lrn-t-accueil .lrn-rep-k'),repT:t('#lrn-t-accueil .lrn-rep-t'),repB:(document.querySelector('#lrn-t-accueil .lrn-rep .lrn-or')||{}).dataset,
    pc:q('#lrn-t-accueil .lrn-pcc'),auj:q('#lrn-t-accueil .lrn-auj-c'),ray:q('#lrn-t-accueil .lrn-ray-b'),rv:q('#lrn-t-accueil .lrn-rv'),
    prog:t('#lrn-prog').replace(/\s+/g,' '),pc0:lrnLecon(lrnParcoursDe('debuter').l[0]).t}});
ok(r1.vue==='learning'&&r1.hote&&r1.actif&&r1.nom==='Learning'&&r1.avant==='sim'&&r1.apres==='commu','le menu : « Learning », après Cycles et avant la Communauté, allumé');
ok(r1.sur==='Learning · '+D.nL+' leçons · '+D.nT+' termes · '+D.nA+' annonces'&&r1.h1==='La bibliothèque du trader','le pupitre : « '+r1.sur+' »');
ok(r1.mot.length===1&&r1.mot[0]==='LEARNING','un seul mot géant : LEARNING');
ok(r1.tabs.join()==='accueil:true,biblio:false,dico:false,ent:false'&&r1.vis.join()==='lrn-t-accueil','quatre onglets, l’Accueil ouvert');
ok(r1.rep==='Commence ici'&&eg(r1.repT,r1.pc0)&&r1.repB&&r1.repB.lrnPar==='debuter','un membre neuf : « Commence ici » sur « '+r1.repT+' », le parcours « Débuter » en route');
ok(r1.pc===9&&r1.auj===2&&r1.ray===12&&r1.rv===3,'l’accueil : '+r1.pc+' parcours, la leçon et le terme du jour, '+r1.ray+' rayons, '+r1.rv+' façons de réviser');
ok(/0\/\d+ leçons lues/.test(r1.prog)&&/Parcours finis 0\/9/.test(r1.prog)&&/Série 0 jour/.test(r1.prog),'ta progression : « '+r1.prog+' »');
await shot('accueil');
// les onglets au clavier : le focus suit, l'onglet s'ouvre
await p.focus('#lrn-tb-accueil');
const tab=async k=>{await p.keyboard.press(k);await pause(160);return p.evaluate(()=>LRN.onglet+':'+(document.activeElement.id||'')+':'+[...document.querySelectorAll('#lrn .lrn-tab')].filter(x=>!x.hidden).map(x=>x.id).join())};
const t1=await tab('ArrowRight'),t2=await tab('End'),t3=await tab('ArrowRight'),t4=await tab('ArrowLeft'),t5=await tab('Home');
ok(t1==='biblio:lrn-tb-biblio:lrn-t-biblio'&&t2==='ent:lrn-tb-ent:lrn-t-ent'&&t3==='accueil:lrn-tb-accueil:lrn-t-accueil'&&t4==='ent:lrn-tb-ent:lrn-t-ent'&&t5==='accueil:lrn-tb-accueil:lrn-t-accueil','onglets : → Fin → (retour au début) ← Début, le focus suit '+JSON.stringify([t1,t2,t3,t4,t5]));

// 2. Un rayon de l'accueil ouvre la bibliothèque sur lui ; le niveau ; tous les rayons ; les annonces ; les prop firms ; les signets
await p.click('#lrn-t-accueil .lrn-ray-b[data-lrn-rayon="risque"]');await pause(500);
const r2=await p.evaluate(()=>({o:LRN.onglet,ray:LRN.ray,secs:[...document.querySelectorAll('#lrn-t-biblio .lrn-ry')].map(s=>s.id),foc:document.activeElement.id,
  chip:document.querySelector('#lrn-chips [data-lrn-ray="risque"]').getAttribute('aria-pressed'),n:document.querySelectorAll('#lrn-t-biblio .lrn-c').length,att:lrnDuRayon('risque').length,
  pg:(document.querySelector('#lrn-ry-risque .lrn-sec-pg span')||{}).innerText}));
ok(r2.o==='biblio'&&r2.ray==='risque'&&r2.secs.join()==='lrn-ry-risque'&&r2.chip==='true'&&r2.n===r2.att,'« Le risque » : la bibliothèque sur ce rayon seul, '+r2.n+' leçons, sa pastille choisie');
ok(r2.foc==='lrn-ry-risque-t'&&/0 \/ \d+ lues/.test(r2.pg||''),'le focus sur le titre du rayon ; « '+r2.pg+' »');
await p.click('#lrn-t-biblio [data-lrn-niv="3"]');await pause(300);
const n3=await p.evaluate(()=>[...document.querySelectorAll('#lrn-t-biblio .lrn-c')].map(c=>lrnLecon(c.dataset.lecon).n));
ok(n3.length>0&&n3.every(n=>n===3),'niveau « Avancé » : '+n3.length+' leçons, toutes avancées');
await p.keyboard.press('ArrowLeft');await pause(250);
const n2=await p.evaluate(()=>({niv:LRN.niv,foc:document.activeElement.dataset.lrnNiv,chk:document.querySelector('#lrn-t-biblio [data-lrn-niv="2"]').getAttribute('aria-checked'),
  ns:[...document.querySelectorAll('#lrn-t-biblio .lrn-c')].map(c=>lrnLecon(c.dataset.lecon).n)}));
ok(n2.niv===2&&n2.foc==='2'&&n2.chk==='true'&&n2.ns.every(n=>n===2),'au clavier : ← passe à « Intermédiaire », le focus suit');
await p.keyboard.press('Home');await pause(250);
await p.click('#lrn-chips [data-lrn-ray="tous"]');await pause(400);
const r3=await p.evaluate(()=>({secs:[...document.querySelectorAll('#lrn-t-biblio .lrn-ry')].map(s=>s.id.slice(7)),ann:document.querySelectorAll('#lrn-ry-annonces .lrn-ann').length,
  fm:document.querySelectorAll('#lrn-ry-firmes .lrn-f').length,F:lrnFirmes().length,voirA:(document.querySelector('#lrn-ry-annonces .dc2-plus button')||{}).innerText,
  nchips:document.querySelectorAll('#lrn-chips .lrn-chip').length}));
ok(r3.secs.length===12&&r3.nchips===14,'tous les rayons : '+r3.secs.length+' rayons ('+r3.secs.join(', ')+'), 14 pastilles');
ok(r3.ann>0&&r3.ann<=12&&/Voir les \d+ annonces/.test(r3.voirA||'')&&r3.fm===Math.min(12,r3.F),'l’annuaire des annonces en aperçu ('+r3.ann+', « '+(r3.voirA||'').trim()+' »), '+r3.fm+' prop firms sur '+r3.F);
await shot('biblio');
await p.click('#lrn-ry-annonces .dc2-plus button');await pause(400);
const r4=await p.evaluate(()=>({ray:LRN.ray,n:document.querySelectorAll('#lrn-t-biblio .lrn-ann').length,fam:[...document.querySelectorAll('#lrn-t-biblio .lrn-ann-g h3')].map(h=>h.firstChild.textContent),
  vd:document.querySelectorAll('#lrn-t-biblio .lrn-ann .lrn-vd').length}));
ok(r4.ray==='annonces'&&r4.n===D.nA&&r4.fam.length>=6&&r4.vd>=r4.n,'l’annuaire entier : '+r4.n+' annonces en '+r4.fam.length+' familles ('+r4.fam.join(', ')+'), leur sens pour le Nasdaq');
await p.click('#lrn-chips [data-lrn-ray="firmes"]');await pause(400);
ok(await p.evaluate(()=>document.querySelectorAll('#lrn-t-biblio .lrn-f').length===lrnFirmes().length&&document.querySelectorAll('#lrn-t-biblio .lrn-fm h3').length>=2),'les prop firms, une par une, rangées par marché');
await p.click('#lrn-chips [data-lrn-ray="_sig"]');await pause(300);
ok(await p.evaluate(()=>/Aucun signet/.test((document.querySelector('#lrn-t-biblio .dc2-vide')||{}).innerText||'')),'les signets, vides : ce qu’il faut faire');
await p.click('#lrn-chips [data-lrn-ray="tous"]');await pause(400);

// 3. Une leçon en pleine page
const L1='pf-drawdown';
await p.evaluate(()=>document.querySelector('#lrn-t-biblio .lrn-c[data-lecon="pf-drawdown"]').scrollIntoView({block:'center'}));await pause(150);
const y0=await p.evaluate(()=>window.scrollY);
// (un clic du DOM : celui de Playwright fait parfois défiler la page avant de cliquer, pendant l'arrivée des cartes)
await p.evaluate(id=>document.querySelector('#lrn-t-biblio .lrn-c[data-lecon="'+id+'"] .lrn-c-o').click(),L1);await pause(700);
const posOuv=await p.evaluate(()=>LRN.pos.biblio);
const l1=await p.evaluate(id=>{const l=lrnLecon(id),V=lrnVoisines(l,null);return {page:LRN.page&&LRN.page.id,maison:document.getElementById('lrn-maison').hidden,vis:!document.getElementById('lrn-page').hidden,
  h1:document.getElementById('lrn-art-t').innerText,t:l.t,foc:document.activeElement.id,ret:document.querySelector('#lrn-page .lrn-ret span').innerText,n:document.querySelector('#lrn-page .lrn-lb-n').innerText,
  attN:(V.i+1)+' / '+V.L.length,y:window.scrollY,toc:document.querySelectorAll('#lrn-page .lrn-toc a').length,hs:document.querySelectorAll('#lrn-page h2.lrn-h').length,
  ar:document.querySelectorAll('#lrn-page .lrn-ar li').length,qq:document.querySelectorAll('#lrn-page .lrn-qq').length,go:document.querySelectorAll('#lrn-page .lrn-go').length,
  ter:document.querySelectorAll('#lrn-page .lrn-ters .dc2-lie').length,tl:document.querySelectorAll('#lrn-page .lrn-art-b a.lrn-tl').length,
  vu:(getUserData().apprendre.lecons[id]||{}).vu,der:(getUserData().apprendre.der||{}).id,auj:todayISO(),
  reste:/\[\[|\{\{|undefined|NaN/.test(document.getElementById('lrn-page').innerText)}},L1);
ok(l1.page===L1&&l1.maison&&l1.vis&&l1.h1.replace(/\s/g,' ')===l1.t.replace(/\s/g,' ')&&l1.foc==='lrn-art-t'&&l1.y===0,'« '+l1.t+' » en pleine page, en haut, le focus sur son titre');
ok(l1.ret==='Learning'&&l1.n===l1.attN,'la barre : « ‹ Learning », '+l1.n+' dans son rayon');
ok(l1.hs>=3&&l1.ar>=2&&l1.qq>=2&&l1.go>=1&&l1.ter>=3&&l1.tl>=1,'son corps : '+l1.hs+' intertitres, à retenir ('+l1.ar+'), un quiz de '+l1.qq+' questions, « Dans Minotor » ('+l1.go+'), '+l1.ter+' termes, '+l1.tl+' liens vers le dictionnaire');
ok(!l1.reste,'aucun reste de balisage ([[, {{, undefined, NaN)');
ok(l1.vu===l1.auj&&l1.der===L1,'ouverte : notée « vue » aujourd’hui, ta dernière lecture');
if(W>=1180){
  ok(l1.toc>=3,'le sommaire « Dans cette leçon » : '+l1.toc+' intertitres');
  await p.click('#lrn-page .lrn-toc li:nth-child(2) a');await pause(900);
  const tc=await p.evaluate(()=>{const a=document.querySelectorAll('#lrn-page .lrn-toc a')[1],s=document.getElementById(a.dataset.lrnToc);return {top:Math.round(s.getBoundingClientRect().top),on:a.classList.contains('on'),cur:a.getAttribute('aria-current'),foc:document.activeElement===s}});
  ok(tc.top>60&&tc.top<300&&tc.on&&tc.cur==='location'&&tc.foc,'un clic dans le sommaire : l’intertitre vient sous la barre ('+tc.top+' px), le sommaire suit la lecture');
}
await shot('lecon');
// un terme du texte : sa fiche, Échap la ferme, la leçon reste
const tl=await p.evaluate(()=>{const a=document.querySelector('#lrn-page .lrn-art-b a.lrn-tl');a.scrollIntoView({block:'center'});return {id:a.dataset.ouvrir,t:dicoTerme(a.dataset.ouvrir).t,href:a.getAttribute('href')}});
await pause(200);
await p.click('#lrn-page .lrn-art-b a.lrn-tl');await pause(600);
const f1=await p.evaluate(()=>({on:!!document.querySelector('#dc2-fiche.on'),h2:(document.querySelector('#dc2-fiche h2')||{}).innerText,url:location.hash}));
ok(f1.on&&f1.h2===tl.t&&!/lexique/.test(f1.url),'un terme du texte (« '+tl.t+' ») ouvre sa fiche du dictionnaire, sans changer d’adresse');
await p.keyboard.press('Escape');await pause(350);
const f2=await p.evaluate(()=>({fiche:!!document.querySelector('#dc2-fiche.on'),page:LRN.page&&LRN.page.id,foc:document.activeElement.className}));
ok(!f2.fiche&&f2.page===L1&&/lrn-tl/.test(f2.foc),'Échap ferme la fiche : la leçon reste, le focus revient au mot');
// le quiz : à la souris, au clavier, la correction, l'état « Lue »
const Q=await p.evaluate(id=>lrnLecon(id).q.map(q=>q[2]),L1);
await p.evaluate(()=>document.getElementById('lrn-qzl').scrollIntoView({block:'start'}));await pause(200);
await p.click('#lrn-qzl [data-lrn-rep="0:'+Q[0]+'"]');await pause(250);
const q1=await p.evaluate(()=>({ok:!!document.querySelector('#lrn-qzl .lrn-qq.ok'),ex:(document.querySelector('#lrn-qzl .dc2-qz-ex.ok')||{}).innerText,foc:document.activeElement.classList.contains('dc2-qz-ex'),juste:!!document.querySelector('#lrn-qzl .lrn-qq.ok .dc2-op.juste')}));
ok(q1.ok&&q1.juste&&q1.foc&&/Bonne réponse/.test(q1.ex||''),'quiz : une bonne réponse, en vert, expliquée, le focus sur l’explication');
// la question 2, au clavier, une mauvaise réponse
const m2=await p.evaluate(b=>{const bs=[...document.querySelectorAll('#lrn-qzl .lrn-qq')[1].querySelectorAll('[data-lrn-rep]')];return bs.findIndex(x=>+x.dataset.lrnRep.split(':')[1]!==b)},Q[1]);
await p.evaluate(()=>document.querySelectorAll('#lrn-qzl .lrn-qq')[1].querySelector('.dc2-op').focus());await p.keyboard.press(String.fromCharCode(97+m2));await pause(250);
const q2=await p.evaluate(()=>{const g=document.querySelectorAll('#lrn-qzl .lrn-qq')[1];return {ko:g.classList.contains('ko'),faux:!!g.querySelector('.dc2-op.faux'),juste:!!g.querySelector('.dc2-op.juste'),ex:(g.querySelector('.dc2-qz-ex.ko')||{}).innerText}});
ok(q2.ko&&q2.faux&&q2.juste&&/Pas tout à fait/.test(q2.ex||''),'au clavier (lettre '+String.fromCharCode(65+m2)+') : une mauvaise réponse, en rouge, la bonne en vert, expliquée');
for(let k=2;k<Q.length;k++){await p.click('#lrn-qzl [data-lrn-rep="'+k+':'+Q[k]+'"]');await pause(200)}
const q3=await p.evaluate(id=>({sc:document.getElementById('lrn-qzl-sc').innerText,x:getUserData().apprendre.lecons[id],et:document.getElementById('lrn-art-et').innerText,fin:!!document.querySelector('#lrn-qzl [data-lrn="requiz"]')}),L1);
ok(q3.sc===(Q.length-1)+' / '+Q.length+' justes'&&q3.x.q===Q.length-1&&q3.x.qt===Q.length&&q3.x.lu&&/Lue/.test(q3.et)&&q3.fin,'quiz fini : '+q3.sc+', gardé, la leçon passe « Lue »');
await shot('quiz',false);
await p.click('#lrn-qzl [data-lrn="requiz"]');await pause(250);
ok(await p.evaluate(()=>!document.querySelector('#lrn-qzl .lrn-qq.ok,#lrn-qzl .lrn-qq.ko')&&document.activeElement.classList.contains('dc2-op')&&/Ton meilleur/.test(document.getElementById('lrn-qzl-sc').innerText)),'« Recommencer le quiz » : les questions reviennent, ton meilleur score reste');
// le signet
await p.click('#lrn-page .lrn-lb-d [data-lrn-signet]');await pause(250);
const sg=await p.evaluate(id=>({h:document.querySelector('#lrn-page .lrn-lb-d [data-lrn-signet]').getAttribute('aria-pressed'),b:(document.querySelector('#lrn-page .lrn-sig.lg')||{}).getAttribute?.('aria-pressed'),
  bt:(document.querySelector('#lrn-page .lrn-sig.lg')||{}).innerText,s:getUserData().apprendre.signets.includes(id)}),L1);
ok(sg.h==='true'&&sg.b==='true'&&sg.bt==='En signet'&&sg.s,'le signet : gardé, les deux boutons le disent');
// un autre appareil écrit le document du membre (jdSyncVue redessine la vue) : la leçon reste ouverte, son quiz aussi
await p.evaluate(()=>jdSyncVue());await pause(300);
ok(await p.evaluate(id=>LRN.page&&LRN.page.id===id&&!document.getElementById('lrn-page').hidden&&/Ton meilleur/.test(document.getElementById('lrn-qzl-sc').innerText),L1),'un autre appareil écrit le document : la leçon reste ouverte');
// ← → : la leçon voisine du rayon
await p.evaluate(()=>document.getElementById('lrn-art-t').focus());
const vs=await p.evaluate(id=>{const V=lrnVoisines(lrnLecon(id),null);return {s:V.suiv&&V.suiv.i,pr:V.prec&&V.prec.i}},L1);
await p.keyboard.press('ArrowRight');await pause(500);
const v1=await p.evaluate(()=>LRN.page.id);
await p.keyboard.press('ArrowLeft');await pause(500);
const v2=await p.evaluate(()=>LRN.page.id);
ok(v1===vs.s&&v2===L1,'→ la leçon suivante du rayon (« '+v1+' »), ← revient');
// Échap : la bibliothèque, à la même hauteur, le focus sur la carte
await p.keyboard.press('Escape');await pause(600);
const e1=await p.evaluate(()=>({page:LRN.page,o:LRN.onglet,y:Math.round(window.scrollY),foc:(document.activeElement.closest('.lrn-c')||{}).dataset?.lecon,
  sig:(document.querySelector('#lrn-chips [data-lrn-ray="_sig"] b')||{}).innerText,lue:/Lue/.test((document.querySelector('#lrn-t-biblio .lrn-c[data-lecon="pf-drawdown"] .lrn-et')||{}).innerText||'')}));
ok(!e1.page&&e1.o==='biblio'&&Math.abs(e1.y-y0)<=2&&e1.foc===L1,'Échap : la bibliothèque revient à la même hauteur ('+e1.y+' px'+(Math.abs(e1.y-y0)<=2?'':' au lieu de '+y0)+'), le focus sur la carte de la leçon'+(e1.foc===L1?'':' ('+e1.foc+')')+(Math.abs(e1.y-y0)<=2?'':' [gardée à l’ouverture : '+posOuv+']'));
ok(e1.sig==='1'&&e1.lue,'la carte dit « Lue », la pastille Signets compte 1');

// 4. Lue au défilement, après quelques secondes de lecture
const L2='rq-taille';
await p.evaluate(id=>{lrnOuvrir(id)},L2);await pause(500);
await p.evaluate(()=>document.getElementById('lrn-fin').scrollIntoView({block:'end'}));await pause(700);
const lu0=await p.evaluate(id=>!!(getUserData().apprendre.lecons[id]||{}).lu,L2);
await pause(6000);
const lu1=await p.evaluate(id=>({lu:!!(getUserData().apprendre.lecons[id]||{}).lu,vif:document.getElementById('lrn-vif').textContent,et:document.getElementById('lrn-art-et').innerText}),L2);
ok(!lu0&&lu1.lu&&/^Leçon lue : /.test(lu1.vif)&&/Lue/.test(lu1.et),'lue au défilement : pas avant six secondes de lecture, puis « Lue » (dit à un lecteur d’écran)');
// un lien vers une autre leçon
const ll=await p.evaluate(()=>{const l=LRN_LECONS.find(l=>l.b.some(b=>(b[0]==='p'||b[0]==='l')&&/\{\{/.test(JSON.stringify(b))));return l&&l.i});
await p.evaluate(id=>lrnOuvrir(id),ll);await pause(500);
const lk=await p.evaluate(()=>{const a=document.querySelector('#lrn-page .lrn-art-b a.lrn-ll');a.scrollIntoView({block:'center'});return {id:a.dataset.lrnOuvrir,href:a.getAttribute('href')}});
await pause(200);await p.click('#lrn-page .lrn-art-b a.lrn-ll');await pause(600);
const lo=await p.evaluate(id=>({id:LRN.page&&LRN.page.id,h1:document.getElementById('lrn-art-t').innerText.replace(/\s/g,' '),t:lrnLecon(id).t.replace(/\s/g,' ')}),lk.id);
ok(lo.id===lk.id&&lo.h1===lo.t,'un lien du texte (« '+ll+' » → « '+lk.id+' ») ouvre l’autre leçon '+(lo.id===lk.id&&lo.h1===lo.t?'':JSON.stringify(lo)));
await p.keyboard.press('Escape');await pause(500);

// 5. Une stratégie, une annonce
await p.evaluate(()=>lrnOuvrir('st-silver'));await pause(600);
const st=await p.evaluate(()=>{const l=lrnLecon('st-silver'),S=EQ_STRATS.find(s=>s.id===l.eq);return {h:[...document.querySelectorAll('#lrn-page h2.lrn-h')].map(h=>h.innerText),rg:document.querySelectorAll('#lrn-page .lrn-rg').length,att:(S.entree||[]).length,
  et:document.querySelectorAll('#lrn-page .lrn-h+.lrn-ol li').length,orig:!!document.querySelector('#lrn-page .lrn-note.origine'),txt:document.getElementById('lrn-page').innerText}});
ok(st.h.includes('La méthode pas à pas')&&st.h.includes('Ses règles d’entrée')&&st.h.some(h=>/^Quand elle marche/.test(h))&&st.rg===st.att&&st.orig,'une stratégie (ICT Silver Bullet) : sa méthode pas à pas, ses '+st.rg+' règles d’entrée (celles de l’équation), quand elle marche, d’où elle vient');
ok(/jamais un conseil d’achat ou de vente/.test(st.txt),'« une méthode décrite, jamais un conseil d’achat ou de vente »');
await shot('strategie');
await p.evaluate(()=>lrnOuvrir('ann-cpi'));await pause(600);
const an=await p.evaluate(()=>{const x=MT_NX_IND.find(k=>k.k==='cpi');return {h1:document.getElementById('lrn-art-t').innerText,n:x.n,vd:document.querySelectorAll('#lrn-page .lrn-duo .lrn-vd').length,
  h:[...document.querySelectorAll('#lrn-page h2.lrn-h')].map(h=>h.innerText),sig:document.querySelectorAll('#lrn-page [data-lrn-signet]').length,go:[...document.querySelectorAll('#lrn-page .lrn-go')].map(g=>g.dataset.lrnGo),
  ter:[...document.querySelectorAll('#lrn-page .lrn-ters .dc2-lie')].map(b=>b.dataset.ouvrir),txt:document.getElementById('lrn-page').innerText}});
ok(eg(an.h1,an.n)&&an.vd===2&&an.h.includes('Quand elle tombe')&&!an.sig&&an.go.join()==='mt,cal'&&an.ter.includes('cpi'),'une annonce (« '+an.n+' ») : son sens pour le Nasdaq des deux côtés, quand elle tombe, le Mode Trading et le calendrier, ses termes');
ok(/jamais une prévision ni un conseil/.test(an.txt),'« jamais une prévision ni un conseil »');
await shot('annonce');
await p.keyboard.press('Escape');await pause(400);

// 6. Un parcours ; une leçon ouverte depuis lui y revient
await p.evaluate(()=>lrnOnglet('accueil'));await pause(300);
await p.click('#lrn-t-accueil .lrn-pcc-o[data-lrn-parcours="risque"]');await pause(600);
const pc=await p.evaluate(()=>{const P=lrnParcoursDe('risque'),v=lrnPcAvance(P);return {h1:(document.getElementById('lrn-pc-t')||{}).innerText,t:P.t,n:document.querySelectorAll('#lrn-page .lrn-pc-s').length,att:P.l.length,
  cta:(document.querySelector('#lrn-page .lrn-pc-a .lrn-or')||{}).innerText,foc:document.activeElement.id,lues:v.lues,suite:v.suite&&v.suite.i,cible:(document.querySelector('#lrn-page .lrn-pc-a .lrn-or')||{}).dataset?.lrnOuvrir,
  luesL:document.querySelectorAll('#lrn-page .lrn-pc-s.lue').length,suiteL:(document.querySelector('#lrn-page .lrn-pc-s.suite .lrn-pc-b')||{}).dataset?.lrnOuvrir}});
ok(eg(pc.h1,pc.t)&&pc.n===pc.att&&pc.foc==='lrn-pc-t','le parcours « '+pc.t+' » : '+pc.n+' leçons dans l’ordre, le focus sur son titre');
ok(pc.lues===1&&/^Continuer/.test(pc.cta||'')&&pc.cible===pc.suite&&pc.luesL===1&&pc.suiteL===pc.suite,'une de ses leçons déjà lue : « '+(pc.cta||'').trim()+' » mène à la suivante non lue, l’étape lue cochée');
await shot('parcours');
await p.click('#lrn-page .lrn-pc-s:nth-child(3) .lrn-pc-b');await pause(600);
const pl=await p.evaluate(()=>({id:LRN.page.id,att:lrnParcoursDe('risque').l[2],par:LRN.page.par,de:LRN.page.dePc,ret:document.querySelector('#lrn-page .lrn-ret span').innerText,
  n:document.querySelector('#lrn-page .lrn-lb-n').innerText,pcs:document.querySelectorAll('#lrn-page .lrn-art-pcs').length,cur:[...document.querySelectorAll('#lrn-page .lrn-art-pcs')].findIndex(b=>b.classList.contains('cur'))}));
ok(pl.id===pl.att&&pl.par==='risque'&&pl.de&&pl.ret==='Le parcours'&&pl.n==='3 / '+pc.att&&pl.pcs===pc.att&&pl.cur===2,'la 3e leçon du parcours : « ‹ Le parcours », '+pl.n+', ses étapes en traits');
await p.keyboard.press('Escape');await pause(600);
const pr=await p.evaluate(()=>({t:LRN.page&&LRN.page.t,foc:document.activeElement.dataset.lrnOuvrir}));
ok(pr.t==='parcours'&&pr.foc===pl.att,'Échap : retour au parcours, le focus sur cette étape');
await p.keyboard.press('Escape');await pause(600);
ok(await p.evaluate(()=>!LRN.page&&LRN.onglet==='accueil'&&document.activeElement.dataset.lrnParcours==='risque'),'Échap encore : l’accueil, le focus sur la carte du parcours');
// des leçons lues : « Continuer ton parcours », puis « Terminé »
await p.evaluate(()=>{const a=lrnD(),P=lrnParcoursDe('risque');P.l.slice(0,3).forEach(i=>{a.lecons[i]={vu:todayISO(),lu:todayISO()}});a.der={id:P.l[2],at:'x'};lrnRendre()});await pause(300);
const ct=await p.evaluate(()=>({k:(document.querySelector('#lrn-t-accueil .lrn-rep-k')||{}).innerText,t:(document.querySelector('#lrn-t-accueil .lrn-rep-t')||{}).innerText,att:lrnLecon(lrnParcoursDe('risque').l[3]).t,
  an:(document.querySelector('#lrn-t-accueil .lrn-pcc-o[data-lrn-parcours="risque"] .lrn-pc-an b')||{}).innerText}));
ok(ct.k==='Continuer ton parcours'&&eg(ct.t,ct.att)&&/^3\s*\/\s*7$/.test((ct.an||'').replace(/\s/g,'').replace('/',' / ').replace(/\s+/g,' ')),'trois leçons lues : « Continuer ton parcours » sur la 4e, la carte à '+ct.an);
await p.evaluate(()=>{const a=lrnD();lrnParcoursDe('risque').l.forEach(i=>{a.lecons[i]={vu:todayISO(),lu:todayISO()}});lrnRendre()});await pause(300);
const fi=await p.evaluate(()=>({fini:!!document.querySelector('#lrn-t-accueil .lrn-pcc.fini .lrn-pcc-o[data-lrn-parcours="risque"]'),txt:document.querySelector('#lrn-t-accueil .lrn-pcc.fini').innerText,prog:document.getElementById('lrn-prog').innerText.replace(/\s+/g,' ')}));
ok(fi.fini&&/Terminé/.test(fi.txt)&&/Parcours finis 1\/9/.test(fi.prog),'le parcours fini : « Terminé », « Parcours finis 1/9 »');
await p.evaluate(()=>{lrnOnglet('biblio');jdSyncVue()});await pause(200);
ok(await p.evaluate(()=>currentView==='learning'&&LRN.onglet==='biblio'&&!LRN.page&&!document.getElementById('lrn').classList.contains('lrn-anim')),'un autre appareil écrit le document : l’onglet reste, sans rejouer l’arrivée');
await p.evaluate(()=>lrnOnglet('accueil'));await pause(200);

// 7. La recherche de toute la bibliothèque
await p.evaluate(()=>window.scrollTo(0,0));await p.click('#lrn-q');
let garde=true;for(const ch of 'drawdown'){await p.keyboard.type(ch);await pause(40);if(!await p.evaluate(()=>document.activeElement.id==='lrn-q'))garde=false}
await pause(200);
const s1=await p.evaluate(()=>({g:[...document.querySelectorAll('#lrn-res .lrn-res-g')].map(g=>g.innerText),r0:(document.querySelector('#lrn-r-0')||{}).dataset,t0:(document.querySelector('#lrn-r-0 b')||{}).innerText,
  n:document.querySelectorAll('#lrn-res [role="option"]').length,exp:document.getElementById('lrn-q').getAttribute('aria-expanded')}));
ok(garde,'la recherche garde le focus en tapant');
ok(s1.g[0]==='Leçons'&&s1.g.includes('Dans le dictionnaire')&&s1.r0&&s1.r0.lrnOuvrir&&/drawdown/i.test(s1.t0||'')&&s1.exp==='true','« drawdown » : '+s1.n+' résultats ('+s1.g.join(', ')+'), « '+s1.t0+' » en tête');
await p.keyboard.press('ArrowDown');await pause(80);
ok(await p.evaluate(()=>document.getElementById('lrn-q').getAttribute('aria-activedescendant')==='lrn-r-0'&&document.querySelector('#lrn-r-0').getAttribute('aria-selected')==='true'),'↓ choisit le premier résultat');
await p.keyboard.press('Enter');await pause(600);
ok(await p.evaluate(id=>LRN.page&&LRN.page.id===id,s1.r0.lrnOuvrir),'Entrée ouvre la leçon');
await p.keyboard.press('Escape');await pause(500);
ok(await p.evaluate(()=>!LRN.page&&document.activeElement.id==='lrn-q'),'Échap : retour, le focus sur la recherche');
const cherche=async q=>{await p.fill('#lrn-q',q);await pause(220);return p.evaluate(()=>({g:[...document.querySelectorAll('#lrn-res .lrn-res-g')].map(g=>g.innerText),vide:(document.querySelector('#lrn-res .dc2-r-vide')||{}).innerText,
  t:[...document.querySelectorAll('#lrn-res [role="option"] b')].map(b=>b.innerText)}))};
const sp=await cherche('débuter'),sf=await cherche('apex'),sv=await cherche('vwap'),sz=await cherche('zzqx');
ok(sp.g.includes('Parcours')&&sp.t.includes('Débuter en prop firm'),'« débuter » : le parcours « Débuter en prop firm »');
ok(sf.g.includes('Prop firms')&&sf.t.some(t=>/Apex/.test(t)),'« apex » : la prop firm et son guide');
ok(sv.t.length>=3&&sv.g.includes('Leçons')&&sv.g.includes('Dans le dictionnaire'),'« vwap » : des leçons et le terme');
ok(/Rien ne correspond/.test(sz.vide||''),'rien : « '+sz.vide+' »');
await p.keyboard.press('Escape');await pause(120);await p.keyboard.press('Escape');await pause(150);
ok(await p.evaluate(()=>document.getElementById('lrn-res').hidden&&document.getElementById('lrn-q').value===''&&currentView==='learning'),'Échap ferme la liste, puis vide la recherche');

// 8. Réviser : le quiz des leçons
await p.click('#lrn-t-accueil .lrn-rv[data-lrn-ent="lrn-qz"]');await pause(800);
ok(await p.evaluate(()=>LRN.onglet==='ent'&&document.getElementById('lrn-qz').contains(document.activeElement)),'« Le quiz des leçons » de l’accueil : l’Entraînement, le focus sur le quiz');
await p.click('#lrn-qz [data-lrn-qz="lancer"]');await pause(250);
for(let i=0;i<10;i++){
  const juste=await p.evaluate(()=>{const q=LRN.qz.qs[LRN.qz.i];return q.ops.indexOf(lrnLecon(q.l).q[q.k][2])});
  const k=i<7?juste:(juste+1)%(await p.evaluate(()=>LRN.qz.qs[LRN.qz.i].ops.length));
  if(i===0){await p.keyboard.press(String(k+1))}else await p.click('#lrn-qz .dc2-op[data-k="'+k+'"]');
  await pause(120);
  if(i===0)ok(await p.evaluate(()=>LRN.qz.qs[0].rep!=null&&!!document.querySelector('#lrn-qz .dc2-qz-ex')&&document.activeElement.dataset.lrnQz==='suivante'),'au clavier : la touche répond, la correction s’affiche, le focus sur « Question suivante »');
  if(i===8)ok(await p.evaluate(()=>!!document.querySelector('#lrn-qz .dc2-op.faux')&&!!document.querySelector('#lrn-qz .dc2-op.juste')&&!!document.querySelector('#lrn-qz .dc2-qz-ex.ko [data-lrn-ouvrir]')),'mauvaise réponse : en rouge, la bonne en vert, « Relire la leçon »');
  await p.click('#lrn-qz [data-lrn-qz="suivante"]');await pause(120);
}
const qz=await p.evaluate(()=>({fini:LRN.qz.fini,sc:LRN.qz.score,lq:getUserData().apprendre.lquiz,corr:document.querySelectorAll('#lrn-qz .dc2-corr li').length,ko:document.querySelectorAll('#lrn-qz .dc2-corr li.ko').length,
  par:(()=>{const c={};LRN.qz.qs.forEach(q=>c[q.l]=(c[q.l]||0)+1);return Math.max(...Object.values(c))})(),lues:LRN.qz.qs.slice(0,LRN.qz.lues).every(q=>lrnEtat(q.l)==='lue')}));
const kq=await p.evaluate(()=>{const k=[...document.querySelectorAll('#lrn-ks .lrn-k')].find(x=>x.querySelector('span').innerText.trim()==='Quiz des leçons');return k&&k.querySelector('b').innerText.replace(/\s/g,'')});
ok(qz.fini&&qz.sc===7&&qz.lq.meilleur===7&&qz.lq.faits===1&&kq==='7/10','score 7/10, gardé (« Quiz des leçons » à '+kq+')');
ok(qz.corr===10&&qz.ko===3&&qz.par<=2&&qz.lues,'la correction : 10 lignes, 3 erreurs d’abord ; deux questions au plus par leçon, tes leçons lues d’abord');
await shot('quiz_lecons',false);
await p.evaluate(()=>{lrnQzAction('lancer');for(let i=0;i<10;i++){const q=LRN.qz.qs[LRN.qz.i];lrnQzRepondre(q.ops.indexOf(lrnLecon(q.l).q[q.k][2]));lrnQzAction('suivante')}});await pause(200);
ok(await p.evaluate(()=>getUserData().apprendre.lquiz.meilleur===10&&getUserData().apprendre.lquiz.faits===2&&!!document.querySelector('#lrn-qz .dc2-rec')),'10/10 : « Nouveau record »');
await p.click('#lrn-qz .dc2-corr-t[data-lrn-ouvrir]');await pause(600);
ok(await p.evaluate(()=>LRN.page&&LRN.page.t==='lecon'),'une question de la correction ouvre sa leçon');
await p.keyboard.press('Escape');await pause(400);

// 9. « Dans Minotor » mène à l'écran ; le menu ramène aux onglets ; un ancien lien « dico »
const ls=await p.evaluate(()=>(LRN_LECONS.find(l=>(l.m||[]).includes('stats'))||{}).i);
await p.evaluate(id=>lrnOuvrir(id),ls);await pause(500);
await p.evaluate(()=>document.querySelector('#lrn-page .lrn-go[data-lrn-go="stats"]').scrollIntoView({block:'center'}));await pause(150);
await p.click('#lrn-page .lrn-go[data-lrn-go="stats"]');await pause(900);
ok(await p.evaluate(()=>currentView==='stats'),'« Dans Minotor » → les Statistiques');
await p.evaluate(()=>document.querySelector('.sidebar .nav-item[data-view="learning"]').click());await pause(900);
ok(await p.evaluate(()=>!LRN.page&&!document.getElementById('lrn-maison').hidden&&document.getElementById('lrn-page').hidden),'le menu « Learning » ramène aux onglets');
await p.evaluate(()=>switchView('dico'));await pause(700);
ok(await p.evaluate(()=>currentView==='learning'&&LRN.onglet==='dico'&&!document.getElementById('lrn-t-dico').hidden),'un ancien lien « dico » : l’onglet Dictionnaire');

// 10. Les données gardées
const dn=await p.evaluate(()=>{const a=getUserData().apprendre;return {lecons:Object.keys(a.lecons).length,lues:Object.values(a.lecons).filter(x=>x.lu).length,sig:a.signets,der:a.der,lq:a.lquiz}});
ok(dn.lecons>=10&&dn.lues>=8&&dn.sig.join()==='pf-drawdown'&&dn.der&&dn.der.id&&/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(dn.der.at)&&dn.lq.faits===2,'data.apprendre : '+dn.lecons+' leçons vues, '+dn.lues+' lues, les signets, la dernière lecture (« '+dn.der.at+' »), le quiz');

// 11. Les schémas : aucun texte qui en chevauche un autre ni qui sort ; les tableaux en cartes au téléphone
const figures=async nom=>{
  await p.evaluate(()=>document.documentElement.classList.add('v2-calme'));
  const ids=await p.evaluate(()=>LRN_LECONS.filter(l=>l.b.some(b=>b[0]==='s'||b[0]==='t')).map(l=>l.i));
  const pb=[];let nf=0,nt=0,cartes=0;
  for(const id of ids){
    await p.evaluate(id=>lrnOuvrir(id),id);await pause(120);
    const r=await p.evaluate(()=>{const out=[],l=lrnLecon(LRN.page.id),att=l.b.filter(b=>b[0]==='s').length;
      const figs=[...document.querySelectorAll('#lrn-page .lrn-fig')];
      if(figs.length!==att)out.push('figures '+figs.length+'/'+att);
      figs.forEach((f,fi)=>{if(!f.querySelector('svg,.lrn-calc,.lrn-dd4,table'))out.push('figure vide '+fi);
        f.querySelectorAll('svg').forEach(svg=>{const R=svg.getBoundingClientRect();
          const B=[...svg.querySelectorAll('text')].filter(t=>t.textContent.trim()&&getComputedStyle(t).display!=='none'&&getComputedStyle(t).visibility!=='hidden'&&+getComputedStyle(t).opacity>0)
            .map(t=>{const b=t.getBoundingClientRect();return {t:t.textContent.trim(),x0:b.left,y0:b.top,x1:b.right,y1:b.bottom}});
          B.forEach(b=>{if(b.x0<R.left-1||b.x1>R.right+1||b.y0<R.top-1||b.y1>R.bottom+1)out.push('sort : « '+b.t+' »')});
          for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){const a=B[i],b=B[j],w=Math.min(a.x1,b.x1)-Math.max(a.x0,b.x0),h=Math.min(a.y1,b.y1)-Math.max(a.y0,b.y0);if(w>2&&h>3)out.push('« '+a.t+' » × « '+b.t+' »')}})});
      const T=[...document.querySelectorAll('#lrn-page .lrn-tbl')];
      return {out,nf:figs.length,nt:T.length,cartes:T.filter(t=>t.classList.contains('lrn-tbl-c')&&getComputedStyle(t.querySelector('thead')).display==='none'&&getComputedStyle(t.querySelector('td'),'::before').content.length>2).length,
        tc:T.filter(t=>t.classList.contains('lrn-tbl-c')).length}});
    nf+=r.nf;nt+=r.nt;cartes+=r.cartes;
    if(W<620&&r.cartes!==r.tc)pb.push(id+' : tableau pas en cartes');
    r.out.forEach(x=>pb.push(id+' · '+x));
  }
  await p.evaluate(()=>document.documentElement.classList.remove('v2-calme'));
  ok(!pb.length,nom+' · '+nf+' schémas et '+nt+' tableaux dans '+ids.length+' leçons : aucun texte qui en chevauche un autre ni qui sort'+(W<620?', '+cartes+' tableaux en cartes':'')+(pb.length?' '+JSON.stringify(pb.slice(0,10)):''));
  await p.keyboard.press('Escape');await pause(300);
};
// Un gras, un terme ou une autre leçon dans un texte restent dans sa ligne (une règle de bloc qui les attrape les coupait :
// « ferme ta position / et / annule… » dans la note d'une leçon), dans toutes les leçons et les annonces.
const enLigne=async nom=>{
  const ids=await p.evaluate(()=>lrnToutes().map(l=>l.i));const pb=[];let n=0;
  for(const id of ids){
    await p.evaluate(id=>lrnOuvrir(id),id);
    const r=await p.evaluate(()=>{const E=[...document.querySelectorAll('#lrn-art-b :is(p,li,td,.lrn-ex-r>span,.lrn-ex-r>b) :is(b,a.lrn-tl,a.lrn-ll)')];
      return {n:E.length,mal:E.filter(e=>getComputedStyle(e).display!=='inline').map(e=>e.textContent.trim().slice(0,30))}});
    n+=r.n;r.mal.forEach(x=>pb.push(id+' : « '+x+' »'));
  }
  await p.keyboard.press('Escape');await pause(300);
  ok(n>200&&!pb.length,nom+' · '+n+' gras et liens dans le texte de '+ids.length+' leçons et annonces : tous dans leur ligne'+(pb.length?' '+JSON.stringify(pb.slice(0,8)):''));
};

// 12. Rien ne déborde, rien de natif, cibles de 40 px au téléphone
const deborde=()=>p.evaluate(()=>{const Wd=innerWidth,out=[];
  if(document.documentElement.scrollWidth>Wd+1)out.push('page '+document.documentElement.scrollWidth);
  document.querySelectorAll('#lrn *').forEach(e=>{const r=e.getBoundingClientRect();if(!r.width||e.closest('svg'))return;
    if(r.right>Wd+1||r.left<-1){let el=e.parentElement,coupe=false;while(el&&el!==document.body){const s=getComputedStyle(el);if(/(auto|scroll|hidden|clip)/.test(s.overflowX)&&el.getBoundingClientRect().right<=Wd+1){coupe=true;break}el=el.parentElement}
      if(!coupe)out.push((e.className&&String(e.className).split(' ')[0])||e.tagName)}});
  return [...new Set(out)].slice(0,8)});
const natif=()=>p.evaluate(()=>({title:document.querySelectorAll('#lrn [title]').length,sel:document.querySelectorAll('#lrn select').length,
  cb:[...document.querySelectorAll('#lrn input[type=checkbox]')].filter(i=>i.offsetParent).length}));
const cibles=()=>p.evaluate(()=>[...document.querySelectorAll('#lrn button,#lrn [role="tab"],#lrn [role="radio"],#lrn input')].filter(b=>{const r=b.getBoundingClientRect();return r.width&&r.height&&getComputedStyle(b).visibility!=='hidden'&&b.offsetParent})
  .filter(b=>{const r=b.getBoundingClientRect();return Math.min(r.width,r.height)<40}).map(b=>(b.className||b.tagName).split(' ')[0]+':'+Math.round(b.getBoundingClientRect().width)+'×'+Math.round(b.getBoundingClientRect().height)).filter((v,i,a)=>a.indexOf(v)===i).slice(0,8));
const passe=async(nom,mobile)=>{
  const etats=[['accueil',()=>{switchView('learning');lrnOnglet('accueil')}],['bibliothèque',()=>{switchView('learning');LRN.ray='tous';LRN.niv=0;lrnOnglet('biblio')}],
    ['entraînement',()=>{switchView('learning');lrnOnglet('ent');lrnQzAction('lancer')}],['leçon',()=>lrnOuvrir('or-types')],['stratégie',()=>lrnOuvrir('st-silver')],
    ['annonce',()=>lrnOuvrir('ann-cpi')],['parcours',()=>lrnParcoursOuvrir('debuter')],['schémas',()=>lrnOuvrir('rq-ruine')]];
  for(const [n,f] of etats){
    await p.evaluate(f);await p.evaluate(()=>window.scrollTo(0,0));await pause(1500);
    const d=await deborde();ok(!d.length,nom+' · '+n+' : rien ne déborde '+(d.length?JSON.stringify(d):''));
    const nt=await natif();ok(!nt.title&&!nt.sel&&!nt.cb,nom+' · '+n+' : aucune bulle title, aucun menu ni case natifs '+JSON.stringify(nt));
    if(mobile){const c=await cibles();ok(!c.length,nom+' · '+n+' : cibles d’au moins 40 px '+(c.length?JSON.stringify(c):''))}
    if(nom!==W+'×'+H||mobile)await p.screenshot({path:S+'shots/lrn_'+n.normalize('NFD').replace(/[^a-z]/g,'')+'_'+nom.replace(/\D+/g,'x')+suf+'.png',fullPage:true});
    if(n!=='accueil'&&n!=='bibliothèque'&&n!=='entraînement'){await p.keyboard.press('Escape');await pause(250)}
  }
  await figures(nom);
  if(!mobile||W<700)await enLigne(nom);
};
await passe(W+'×'+H,W<700);
if(!ARG){
  for(const [w,h] of [[390,844],[360,740]]){
    await p.setViewportSize({width:w,height:h});await pause(300);
    const W0=W;await passe(w+'×'+h,true);
  }
}
// Mouvement réduit : rien ne bouge
await p.evaluate(()=>{document.documentElement.classList.add('v2-calme');switchView('learning');window.lrnEntree=1;lrnRendre()});await pause(300);
ok(await p.evaluate(()=>[...document.querySelectorAll('#lrn *')].every(e=>{const s=getComputedStyle(e);return s.animationName==='none'||parseFloat(s.animationDuration)===0})),'mouvement réduit : aucune animation');
await p.evaluate(()=>lrnOuvrir('pf-drawdown'));await pause(300);
ok(await p.evaluate(()=>[...document.querySelectorAll('#lrn *')].every(e=>{const s=getComputedStyle(e);return s.animationName==='none'||parseFloat(s.animationDuration)===0})),'mouvement réduit : une leçon, aucune animation');
ok(natives===0,'aucune fenêtre native ('+natives+')');
ok(!errs.length,errs.length?'erreurs : '+errs.slice(0,4).join(' / '):'aucune erreur console');
await fin();
