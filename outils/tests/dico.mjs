// Le dictionnaire et la révision, dans Learning (#lrn, onglets « Dictionnaire » et « Entraînement ») : la recherche du haut
// qui filtre le lexique et garde la main (flèches, Entrée, Échap), les catégories, l'index A → Z, la fiche en panneau (termes
// liés, « Dans Minotor », favori gardé, précédent / suivant), les cartes mémoire (retournement, Je savais / À revoir, répétition
// espacée, série), le quiz du lexique (score, correction, record, erreurs en cartes), les anciens liens (« dico »), la palette
// ⌘K, G puis D ; rien ne déborde, aucune boîte native, aucune bulle title, aucune erreur, mouvement réduit.
//   node dico.mjs              (1440 × 900, puis une passe 390 × 844, 360 × 740 et 1280 × 800)
//   node dico.mjs 390 844      (tout le parcours à cette taille)
import {ouvrir,empireGros,S} from './base.mjs';
const ARG=!!process.argv[2], W=+process.argv[2]||1440, H=+process.argv[3]||900;
const {p,errs,fin}=await ouvrir(8571+(W<700?1:0),W,H,false);
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const shot=(n,full=true)=>p.screenshot({path:S+'shots/dico_'+n+'_'+W+'.png',fullPage:full});
const ks=lab=>p.evaluate(l=>{const k=[...document.querySelectorAll('#lrn-ks .lrn-k')].find(x=>x.querySelector('span').innerText.trim()===l);return k?k.querySelector('b').innerText.replace(/\s/g,''):null},lab);
await empireGros(p);
await p.evaluate(()=>{delete getUserData().apprendre});

// 1. Un ancien lien vers le dictionnaire ouvre l'onglet « Dictionnaire » de Learning
await p.evaluate(()=>switchView('dico'));await p.waitForTimeout(1200);
const r0=await p.evaluate(()=>({vue:currentView,onglet:LRN.onglet,tab:document.getElementById('lrn-tb-dico').getAttribute('aria-selected'),vis:!document.getElementById('lrn-t-dico').hidden,
  n:DICO_TERMES.length,p:document.getElementById('lrn-dico-p').innerText,ph:document.getElementById('lrn-q').placeholder,
  cartes:document.querySelectorAll('#dc2-liste .dc2-c').length,cats:document.querySelectorAll('#dc2-cats .dc2-cat').length,
  az:document.querySelectorAll('#dc2-az .dc2-l:not([disabled])').length,actif:!!document.querySelector('.sidebar .nav-item.active[data-view="learning"]')}));
ok(r0.vue==='learning'&&r0.onglet==='dico'&&r0.tab==='true'&&r0.vis&&r0.actif,'switchView(« dico ») : Learning, onglet Dictionnaire, « Learning » allumé dans le menu');
ok(r0.n>=260&&r0.p.startsWith(r0.n+' termes'),'lexique : '+r0.n+' termes');
ok(/terme/.test(r0.ph),'la recherche du haut cherche un terme : « '+r0.ph+' »');
ok(r0.cartes===36&&r0.cats===11&&r0.az>=20,'liste : '+r0.cartes+' cartes puis « Voir les autres », '+r0.cats+' pastilles, '+r0.az+' lettres');
const integ=await p.evaluate(()=>{const ids=new Set(DICO_TERMES.map(t=>t.i));const bad=[];
  DICO_TERMES.forEach(t=>{(t.l||[]).forEach(l=>{if(!ids.has(l))bad.push(t.i+'→'+l)});if(t.m&&!DICO_MINOTOR[t.m])bad.push(t.i+' m');if(!DICO_CATS.find(c=>c.k===t.c))bad.push(t.i+' c');if(!t.d||t.d.length<30)bad.push(t.i+' d')});
  return {bad,u:ids.size===DICO_TERMES.length,jourDemain:dicoDuJour(dicoDecale(todayISO(),1)).i!==dicoDuJour(todayISO()).i}});
ok(integ.u&&!integ.bad.length,'données : identifiants uniques, liens et catégories valides '+(integ.bad.length?JSON.stringify(integ.bad.slice(0,6)):''));
ok(integ.jourDemain,'le terme du jour change d’un jour à l’autre');
await p.waitForTimeout(1400);await shot('page');

// 2. La recherche garde la main et filtre le lexique
await p.click('#lrn-q');
let garde=true;for(const ch of 'vwap'){await p.keyboard.type(ch);await p.waitForTimeout(60);if(!await p.evaluate(()=>document.activeElement&&document.activeElement.id==='lrn-q'))garde=false}
const s1=await p.evaluate(()=>({res:!document.getElementById('lrn-res').hidden,n:document.querySelectorAll('#lrn-res .dc2-r').length,
  liste:[...document.querySelectorAll('#dc2-liste .dc2-c')].map(c=>c.dataset.id),premier:(document.querySelector('#lrn-res .dc2-r b')||{}).innerText,mark:!!document.querySelector('#dc2-liste mark')}));
ok(garde,'la recherche garde le focus en tapant');
ok(s1.res&&s1.premier==='VWAP'&&s1.liste[0]==='vwap'&&s1.mark,'« vwap » : '+s1.n+' suggestions, la liste suit ('+s1.liste.slice(0,4).join(', ')+'), surlignage');
await p.keyboard.press('ArrowDown');await p.keyboard.press('ArrowDown');await p.waitForTimeout(100);
const s2=await p.evaluate(()=>({sel:(document.querySelector('#lrn-res .dc2-r.sel b')||{}).innerText,ad:document.getElementById('lrn-q').getAttribute('aria-activedescendant')}));
ok(!!s2.sel&&s2.ad==='lrn-r-1','flèches : la 2e suggestion est choisie (« '+s2.sel+' »)');
await p.keyboard.press('Enter');await p.waitForTimeout(500);
const f1=await p.evaluate(()=>({on:!!document.querySelector('#dc2-fiche.on'),h2:(document.querySelector('#dc2-fiche h2')||{}).innerText,foc:document.activeElement&&document.activeElement.id}));
ok(f1.on&&f1.h2===s2.sel&&f1.foc==='dc2-p-t','Entrée ouvre la fiche « '+f1.h2+' », focus sur le titre');
await shot('fiche',false);
await p.keyboard.press('Escape');await p.waitForTimeout(300);
ok(await p.evaluate(()=>!document.querySelector('#dc2-fiche.on')&&document.activeElement.id==='lrn-q'),'Échap ferme la fiche, le focus revient à la recherche');
await p.keyboard.press('Escape');await p.waitForTimeout(150);
await p.keyboard.press('Escape');await p.waitForTimeout(250);
ok(await p.evaluate(()=>document.getElementById('lrn-q').value===''&&document.querySelectorAll('#dc2-liste .dc2-c').length===36&&currentView==='learning'),'Échap ferme la liste, puis vide la recherche (Learning reste ouvert)');
await p.fill('#lrn-q','zzqx');await p.waitForTimeout(200);
ok(await p.evaluate(()=>!!document.querySelector('#dc2-liste .dc2-vide')),'aucun résultat : message en français');
await p.fill('#lrn-q','');await p.waitForTimeout(200);
await p.fill('#lrn-q','perte max');await p.waitForTimeout(200);
ok(await p.evaluate(()=>document.querySelector('#dc2-liste .dc2-c').dataset.id==='dll'),'recherche sans accents ni casse : « perte max » → Perte max du jour');
await p.fill('#lrn-q','');await p.waitForTimeout(200);
// changer d'onglet vide la recherche du lexique
await p.fill('#lrn-q','vix');await p.waitForTimeout(200);
await p.evaluate(()=>lrnOnglet('accueil'));await p.waitForTimeout(300);
ok(await p.evaluate(()=>document.getElementById('lrn-q').value===''&&/drawdown/.test(document.getElementById('lrn-q').placeholder)),'quitter l’onglet vide la recherche ; elle redevient celle de toute la bibliothèque');
await p.evaluate(()=>lrnOnglet('dico'));await p.waitForTimeout(400);

// 3. Les catégories et l'index
await p.click('#dc2-cats [data-cat="macro"]');await p.waitForTimeout(300);
const c1=await p.evaluate(()=>{const ids=[...document.querySelectorAll('#dc2-liste .dc2-c')].map(c=>c.dataset.id);
  return {n:ids.length,tous:ids.every(i=>dicoTerme(i).c==='macro'),att:DICO_TERMES.filter(t=>t.c==='macro').length,
    press:document.querySelector('#dc2-cats [data-cat="macro"]').getAttribute('aria-pressed'),b:document.querySelector('#dc2-cats [data-cat="macro"] b').innerText}});
ok(c1.tous&&c1.n===c1.att&&c1.press==='true'&&+c1.b===c1.att,'catégorie « Macro & annonces » : '+c1.n+' termes, tous de la catégorie');
await p.click('#dc2-cats [data-cat="tous"]');await p.waitForTimeout(300);
await p.click('#dc2-az [data-lettre="V"]');await p.waitForFunction(()=>{const g=document.getElementById('dc2-l-V');if(!g)return false;const r=g.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0},null,{timeout:4000}).catch(()=>{});await p.waitForTimeout(200);
const a1=await p.evaluate(()=>{const g=document.getElementById('dc2-l-V');return {g:!!g,vu:g&&g.getBoundingClientRect().top<innerHeight&&g.getBoundingClientRect().bottom>0,tout:DICO.tout,n:document.querySelectorAll('#dc2-liste .dc2-c').length}});
ok(a1.g&&a1.vu&&a1.tout&&a1.n===r0.n,'index A → Z : la lettre V vient à l’écran, tout le lexique déplié ('+a1.n+')');

// 4. La fiche : termes liés, leçons, « Dans Minotor », favori, précédent / suivant
await p.evaluate(()=>window.scrollTo(0,0));
await p.click('#dc2-cats [data-cat="prop"]');await p.waitForTimeout(300);
await p.click('#dc2-liste .dc2-c[data-id="eod-drawdown"] .dc2-c-o');await p.waitForTimeout(500);
const p1=await p.evaluate(()=>({h2:document.querySelector('#dc2-fiche h2').innerText,ex:(document.querySelector('#dc2-fiche .dc2-ex p')||{}).innerText,
  lies:[...document.querySelectorAll('#dc2-fiche .dc2-lie')].map(b=>b.dataset.lie),go:(document.querySelector('#dc2-fiche .dc2-go b')||{}).innerText,pos:document.querySelector('.dc2-p-pos').innerText,
  lec:[...document.querySelectorAll('#dc2-fiche [data-lrn-ouvrir]')].map(b=>b.dataset.lrnOuvrir)}));
ok(p1.h2==='Drawdown EOD'&&/49\s000/.test(p1.ex||'')&&p1.lies.includes('trailing-drawdown')&&p1.go,'fiche : définition, exemple chiffré, '+p1.lies.length+' termes liés, « '+p1.go+' » ('+p1.pos+')');
ok(p1.lec.includes('pf-drawdown'),'fiche : les leçons qui en parlent ('+p1.lec.join(', ')+')');
await p.click('#dc2-fiche .dc2-lie[data-lie="trailing-drawdown"]');await p.waitForTimeout(400);
ok(await p.evaluate(()=>document.querySelector('#dc2-fiche h2').innerText==='Drawdown trailing intraday'),'un terme lié ouvre sa fiche');
await p.click('#dc2-fiche .dc2-p-f .dc2-fav');await p.waitForTimeout(200);
const fv=await p.evaluate(()=>({favs:getUserData().apprendre.favs,pr:document.querySelector('#dc2-fiche .dc2-fav').getAttribute('aria-pressed'),k:(document.querySelector('#dc2-cats [data-cat="_fav"] b')||{}).innerText}));
ok(fv.favs.includes('trailing-drawdown')&&fv.pr==='true'&&fv.k==='1','favori gardé dans data.apprendre.favs, pastille « Favoris » à '+fv.k);
const av=await p.evaluate(()=>document.querySelector('#dc2-fiche h2').innerText);
await p.keyboard.press('ArrowRight');await p.waitForTimeout(300);
const ap=await p.evaluate(()=>document.querySelector('#dc2-fiche h2').innerText);
await p.click('#dc2-fiche [data-pas="-1"]');await p.waitForTimeout(300);
ok(ap!==av&&await p.evaluate(a=>document.querySelector('#dc2-fiche h2').innerText===a,av),'→ / « Précédent » : '+av+' → '+ap+' → '+av);
await p.click('#dc2-fiche [data-fermer].dc2-x');await p.waitForTimeout(300);
await p.click('#dc2-cats [data-cat="_fav"]');await p.waitForTimeout(300);
ok(await p.evaluate(()=>[...document.querySelectorAll('#dc2-liste .dc2-c')].map(c=>c.dataset.id).join()==='trailing-drawdown'),'filtre « Favoris » : le terme étoilé');
await p.click('#dc2-liste .dc2-c .dc2-fav');await p.waitForTimeout(250);
ok(await p.evaluate(()=>!getUserData().apprendre.favs.length&&!!document.querySelector('#dc2-liste .dc2-vide')),'retirer le favori depuis la carte');
await p.click('#dc2-cats [data-cat="tous"]');await p.waitForTimeout(300);
await p.evaluate(()=>dicoOuvrir('eod-drawdown'));await p.waitForTimeout(400);
const lb=await p.evaluate(()=>{const b=document.querySelector('#dc2-fiche.on [data-lrn-ouvrir]');return b&&b.dataset.lrnOuvrir});
if(lb){await p.click('#dc2-fiche.on [data-lrn-ouvrir]');await p.waitForTimeout(600);
  ok(await p.evaluate(id=>!document.querySelector('#dc2-fiche.on')&&LRN.page&&LRN.page.id===id&&!document.getElementById('lrn-page').hidden,lb),'une leçon de la fiche s’ouvre dans Learning ('+lb+')');
  await p.evaluate(()=>lrnFermerPage());await p.waitForTimeout(300)}
else ok(false,'la fiche du drawdown EOD propose une leçon');
await p.evaluate(()=>dicoOuvrir('win-rate'));await p.waitForTimeout(400);
await p.click('#dc2-fiche .dc2-go');await p.waitForTimeout(900);
ok(await p.evaluate(()=>currentView==='stats'&&!document.querySelector('#dc2-fiche.on')),'« Dans Minotor » : Taux de réussite → les statistiques');
await p.evaluate(()=>switchView('learning'));await p.waitForTimeout(800);
await p.evaluate(()=>lrnOnglet('ent'));await p.waitForTimeout(500);

// 5. Les cartes mémoire (onglet Entraînement)
await p.evaluate(()=>document.getElementById('dc2-coin-mc').scrollIntoView());await p.waitForTimeout(300);
const m0=await p.evaluate(()=>({id:DICO.mc.file[0],n:DICO.mc.file.length,et:document.querySelector('.dc2-mc-et').innerText,k:document.querySelectorAll('#lrn-ks .lrn-k').length}));
ok(m0.n===12,'une série de 12 cartes ('+m0.et.replace(/\s+/g,' ')+')');
ok(m0.k===6,'Entraînement : 6 instruments');
await p.click('#dc2-mc-c');await p.waitForTimeout(900);
const m1=await p.evaluate(()=>{const c=document.getElementById('dc2-mc-c'),i=c.querySelector('.dc2-mc-in');return {ret:c.classList.contains('ret'),tr:getComputedStyle(i).transform,boutons:[...document.querySelectorAll('.dc2-mc-act .dc2-btn')].map(b=>b.innerText.trim())}});
ok(m1.ret&&m1.tr!=='none'&&m1.boutons.join('|')==='À revoir|Je savais','la carte se retourne (verso) : '+m1.boutons.join(' / '));
await shot('cartes',false);
await p.click('.dc2-mc-act [data-mc="savais"]');await p.waitForTimeout(400);
const m2=await p.evaluate(id=>{const a=getUserData().apprendre;return {c:a.cartes[id],dem:dicoDecale(todayISO(),1),serie:a.serie,i:DICO.mc.i,ret:document.getElementById('dc2-mc-c').classList.contains('ret')}},m0.id);
ok(m2.c&&m2.c.n===1&&m2.c.prochain===m2.dem&&m2.i===1&&!m2.ret,'« Je savais » : la carte revient demain ('+(m2.c||{}).prochain+'), carte suivante côté recto');
ok(m2.serie.n===1&&m2.serie.der===await p.evaluate(()=>todayISO()),'série de jours : '+m2.serie.n);
ok(await ks('Série')==='1jour','instrument « Série » : '+await ks('Série'));
const id2=await p.evaluate(()=>DICO.mc.file[1]);
await p.focus('#dc2-mc-c');await p.keyboard.press('Space');await p.waitForTimeout(300);
await p.click('.dc2-mc-act [data-mc="revoir"]');await p.waitForTimeout(300);
const m3=await p.evaluate(id=>({c:getUserData().apprendre.cartes[id],fin:DICO.mc.file[DICO.mc.file.length-1],n:DICO.mc.file.length}),id2);
const ar=await ks('À revoir aujourd’hui');
ok(m3.c.n===0&&m3.c.prochain===await p.evaluate(()=>todayISO())&&m3.fin===id2&&m3.n===13&&ar==='1','au clavier (Espace) puis « À revoir » : revient en fin de série et aujourd’hui ('+ar+' à revoir)');
// une carte sue deux fois de suite compte comme apprise
await p.evaluate(id=>{getUserData().apprendre.cartes[id]={n:2,prochain:'2099-01-01'};dicoHautMaj()},m0.id);
ok(/^1\//.test(await ks('Termes appris')||''),'« Termes appris » compte les cartes sues deux fois de suite ('+await ks('Termes appris')+')');
// fin de série
await p.evaluate(()=>{for(let k=0;k<20&&!DICO.mc.fini;k++){dicoMcAction('tourner');dicoMcAction('savais')}});await p.waitForTimeout(200);
ok(await p.evaluate(()=>!!document.querySelector('#dc2-coin-mc .dc2-mc-fin [data-mc="encore"]')),'fin de série : bilan et « Une autre série »');
await p.click('#dc2-coin-mc [data-mc="encore"]');await p.waitForTimeout(300);
ok(await p.evaluate(()=>!DICO.mc.fini&&DICO.mc.file.every(i=>!getUserData().apprendre.cartes[i]||getUserData().apprendre.cartes[i].prochain<=todayISO())),'nouvelle série : seulement des cartes dues ou nouvelles');
await p.click('#dc2-coin-mc [data-deck="mc"][data-v="futures"]');await p.waitForTimeout(250);
ok(await p.evaluate(()=>DICO.mc.file.every(i=>dicoTerme(i).c==='futures')),'paquet « Futures & marchés » : les cartes de la catégorie');

// 6. Le quiz du lexique
await p.click('#dc2-coin-qz [data-qz="lancer"]');await p.waitForTimeout(400);
const q0=await p.evaluate(()=>({n:DICO.qz.qs.length,ops:document.querySelectorAll('#dc2-coin-qz .dc2-op').length,u:new Set(DICO.qz.qs.map(q=>q.id)).size,crans:document.querySelectorAll('#dc2-coin-qz .dc2-qz-crans i').length}));
ok(q0.n===10&&q0.u===10&&q0.ops===4&&q0.crans===10,'quiz : 10 questions différentes, 4 réponses chacune');
await shot('quiz',false);
for(let i=0;i<10;i++){
  const juste=await p.evaluate(()=>{const q=DICO.qz.qs[DICO.qz.i];return q.ops.indexOf(q.id)});
  const k=i<7?juste:(juste+1)%4;
  if(i===0){await p.focus('#dc2-coin-qz .dc2-op[data-k="0"]');await p.keyboard.press(String(k+1))}else await p.click('#dc2-coin-qz .dc2-op[data-k="'+k+'"]');
  await p.waitForTimeout(120);
  if(i===0)ok(await p.evaluate(()=>DICO.qz.qs[0].rep!=null&&!!document.querySelector('#dc2-coin-qz .dc2-qz-ex')),'au clavier : la touche 1 à 4 répond, la correction s’affiche');
  if(i===7)ok(await p.evaluate(()=>!!document.querySelector('#dc2-coin-qz .dc2-op.faux')&&!!document.querySelector('#dc2-coin-qz .dc2-op.juste')&&/c’était/.test(document.querySelector('#dc2-coin-qz .dc2-qz-ex b').innerText)),'mauvaise réponse : en rouge, la bonne en vert, expliquée');
  if(i===7)await shot('quiz_faux',false);
  await p.click('#dc2-coin-qz [data-qz="suivante"]');await p.waitForTimeout(120);
}
const q1=await p.evaluate(()=>({fini:DICO.qz.fini,score:DICO.qz.score,q:getUserData().apprendre.quiz,corr:document.querySelectorAll('#dc2-coin-qz .dc2-corr li').length,ko:document.querySelectorAll('#dc2-coin-qz .dc2-corr li.ko').length,
  an:document.querySelector('#dc2-coin-qz .dc2-qz-fin .dc2-an b').innerText.replace(/\s/g,'')}));
const kq=await ks('Quiz du lexique');
ok(q1.fini&&q1.score===7&&q1.an==='7/10','score : '+q1.an);
ok(q1.q.meilleur===7&&q1.q.faits===1&&kq==='7/10','meilleur score gardé ('+JSON.stringify(q1.q)+'), instrument « Quiz du lexique » à '+kq);
ok(q1.corr===10&&q1.ko===3,'correction : 10 lignes, 3 erreurs expliquées');
await shot('quiz_fin',false);
const err=await p.evaluate(()=>DICO.qz.qs.filter(q=>q.ops[q.rep]!==q.id).map(q=>q.id));
await p.click('#dc2-coin-qz [data-qz="erreurs"]');await p.waitForTimeout(700);
ok(await p.evaluate(e=>e.every((id,i)=>DICO.mc.file[i]===id)&&e.every(id=>getUserData().apprendre.cartes[id].n===0),err),'« Revoir mes erreurs en cartes » : les 3 en tête de série');
// un second quiz meilleur → record
await p.evaluate(()=>{dicoQzAction('lancer');for(let i=0;i<10;i++){const q=DICO.qz.qs[DICO.qz.i];dicoQzRepondre(q.ops.indexOf(q.id));dicoQzAction('suivante')}});await p.waitForTimeout(200);
ok(await p.evaluate(()=>getUserData().apprendre.quiz.meilleur===10&&!!document.querySelector('#dc2-coin-qz .dc2-rec')&&getUserData().apprendre.quiz.faits===2),'10/10 : « Nouveau record »');

// 7. La palette ⌘K, G puis D, G puis L
await p.evaluate(()=>{switchView('home')});await p.waitForTimeout(500);
await p.keyboard.press('Control+k');await p.waitForTimeout(300);
await p.keyboard.type('drawdown eod');await p.waitForTimeout(250);
const pk=await p.evaluate(()=>({sel:(document.querySelector('.jdk-it.sel b')||{}).innerText,grp:[...document.querySelectorAll('.jdk-grp')].map(g=>g.innerText)}));
ok(pk.sel==='Drawdown EOD'&&pk.grp.includes('Lexique'),'palette : « drawdown eod » → '+pk.sel+' ('+pk.grp.join(', ')+')');
await p.keyboard.press('Enter');await p.waitForTimeout(900);
ok(await p.evaluate(()=>currentView==='learning'&&LRN.onglet==='dico'&&document.querySelector('#dc2-fiche.on h2').innerText==='Drawdown EOD'),'Entrée : Learning s’ouvre sur la fiche, dans le Dictionnaire');
await p.keyboard.press('Escape');await p.waitForTimeout(200);
await p.evaluate(()=>switchView('home'));await p.waitForTimeout(300);
await p.keyboard.press('Control+k');await p.waitForTimeout(250);
ok(await p.evaluate(()=>![...document.querySelectorAll('.jdk-grp')].some(g=>g.innerText==='Lexique')&&[...document.querySelectorAll('.jdk-it b')].some(b=>b.innerText==='Learning')),'palette sans recherche : pas de termes, mais la page « Learning »');
await p.keyboard.press('Escape');await p.waitForTimeout(200);
await p.evaluate(()=>document.body.focus());await p.keyboard.press('g');await p.keyboard.press('d');await p.waitForTimeout(700);
ok(await p.evaluate(()=>currentView==='learning'&&LRN.onglet==='dico'),'G puis D : le dictionnaire de Learning');
await p.evaluate(()=>{switchView('home')});await p.waitForTimeout(300);
await p.evaluate(()=>document.body.focus());await p.keyboard.press('g');await p.keyboard.press('l');await p.waitForTimeout(700);
ok(await p.evaluate(()=>currentView==='learning'),'G puis L : Learning');

// 8. Rien ne déborde, rien de natif
const deborde=()=>p.evaluate(()=>{const W=innerWidth, out=[];
  if(document.documentElement.scrollWidth>W+1)out.push('page '+document.documentElement.scrollWidth);
  document.querySelectorAll('#lrn *,#dc2-fiche.on *').forEach(e=>{const r=e.getBoundingClientRect();if(!r.width||e.closest('svg'))return;
    if(r.right>W+1||r.left<-1){let el=e.parentElement,coupe=false;while(el&&el!==document.body){const s=getComputedStyle(el);if(/(auto|scroll|hidden)/.test(s.overflowX)&&el.getBoundingClientRect().right<=W+1){coupe=true;break}el=el.parentElement}
      if(!coupe)out.push((e.className&&String(e.className).split(' ')[0])||e.tagName)}});
  return [...new Set(out)].slice(0,8)});
const natif=()=>p.evaluate(()=>({title:document.querySelectorAll('#lrn [title],#dc2-fiche [title]').length,sel:document.querySelectorAll('#lrn select,#dc2-fiche select').length,
  cb:[...document.querySelectorAll('#lrn input[type=checkbox],#dc2-fiche input[type=checkbox]')].filter(i=>i.offsetParent).length}));
const cibles=()=>p.evaluate(()=>[...document.querySelectorAll('#lrn-t-dico button,#lrn-t-ent button,#lrn-q,#dc2-fiche.on button')].filter(b=>{const r=b.getBoundingClientRect();return r.width&&r.height&&getComputedStyle(b).visibility!=='hidden'})
  .filter(b=>{const r=b.getBoundingClientRect();return Math.min(r.width,r.height)<40&&!b.closest('.dc2-c-o')}).map(b=>b.className.split(' ')[0]+':'+Math.round(b.getBoundingClientRect().height)).filter((v,i,a)=>a.indexOf(v)===i).slice(0,8));
const passe=async(nom,mobile)=>{
  await p.evaluate(()=>{switchView('dico');DICO.tout=false;lrnRendre();window.scrollTo(0,0)});await p.waitForTimeout(2800);
  let d=await deborde();ok(!d.length,nom+' · dictionnaire : rien ne déborde '+(d.length?JSON.stringify(d):''));
  const n=await natif();ok(!n.title&&!n.sel&&!n.cb,nom+' · aucune bulle title, aucun menu ni case natifs '+JSON.stringify(n));
  if(mobile){const c=await cibles();ok(!c.length,nom+' · cibles d’au moins 40 px '+(c.length?JSON.stringify(c):''))}
  await p.screenshot({path:S+'shots/dico_page_'+nom.replace(/\D+/g,'x')+'.png',fullPage:true});
  await p.evaluate(()=>dicoOuvrir('fvg'));await p.waitForTimeout(1100);
  d=await deborde();ok(!d.length,nom+' · fiche : rien ne déborde '+(d.length?JSON.stringify(d):''));
  const g=await p.evaluate(()=>{const r=document.querySelector('#dc2-fiche .dc2-p').getBoundingClientRect();return {b:Math.round(innerHeight-r.bottom),l:Math.round(r.left),r:Math.round(innerWidth-r.right),w:Math.round(r.width)}});
  ok(mobile?(g.b===0&&g.l===0&&g.r===0):(g.r<=16&&g.w<=480),nom+' · fiche '+(mobile?'en bas d’écran':'en panneau latéral')+' '+JSON.stringify(g));
  if(mobile){const c=await cibles();ok(!c.length,nom+' · fiche : cibles d’au moins 40 px '+(c.length?JSON.stringify(c):''))}
  await p.screenshot({path:S+'shots/dico_fiche_'+nom.replace(/\D+/g,'x')+'.png'});
  await p.evaluate(()=>dicoFermer());
  await p.evaluate(()=>{lrnOnglet('ent');dicoQzAction('lancer');document.getElementById('dc2-coin-qz').scrollIntoView()});await p.waitForTimeout(400);
  d=await deborde();ok(!d.length,nom+' · entraînement : rien ne déborde '+(d.length?JSON.stringify(d):''));
  if(mobile){const c=await cibles();ok(!c.length,nom+' · entraînement : cibles d’au moins 40 px '+(c.length?JSON.stringify(c):''))}
  await p.screenshot({path:S+'shots/dico_coin_'+nom.replace(/\D+/g,'x')+'.png'});
};
await passe(W+'×'+H,W<700);
if(!ARG){
  for(const [w,h] of [[390,844],[360,740],[1280,800]]){
    await p.setViewportSize({width:w,height:h});await p.waitForTimeout(300);
    await passe(w+'×'+h,w<700);
  }
}
// Mouvement réduit : rien ne bouge
await p.evaluate(()=>{document.documentElement.classList.add('v2-calme');switchView('dico');window.lrnEntree=1;lrnRendre();dicoOuvrir('vix')});await p.waitForTimeout(300);
ok(await p.evaluate(()=>[...document.querySelectorAll('#lrn *,#dc2-fiche *')].every(e=>{const s=getComputedStyle(e);return s.animationName==='none'||parseFloat(s.animationDuration)===0})),'mouvement réduit : aucune animation');
await p.evaluate(()=>dicoFermer());
ok(natives===0,'aucune fenêtre native ('+natives+')');
ok(!errs.length,errs.length?'erreurs : '+errs.slice(0,4).join(' / '):'aucune erreur console');
await fin();
