// Le Mode Trading : les onglets et tes setups (outils/trading/onglets.js ; 21 décembre 2026, demande de l'utilisateur :
// « pouvoir enregistrer son setup et avoir plusieurs onglets, par exemple un onglet news, un onglet mes comptes, un onglet
// macro »). On vérifie : la rangée des onglets et les quatre d'office ; chacun ses blocs (News, Mes comptes, Macro) ; « Ma
// salle » rendue telle quelle ; le clavier (← →, Début, Fin) ; l'adresse /app/mode-trading/news ; une disposition gardée par
// onglet ; un élément de la bibliothèque seulement dans son onglet ; « + » (nouvel onglet), « ⋯ » (renommer, supprimer), Échap ;
// les réglages relus ; « Mes setups » (enregistrer sur le compte, charger, supprimer) ; Rétablir dans un onglet modèle ; le
// Swing sans onglets ; rien de natif, aucun title, rien ne déborde, 40 px au doigt.
//   node mtonglets.mjs [largeur hauteur]   (1440 900 ; aussi 390 844)
import {ouvrir,empireGros,S} from './base.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<760;
const {p,errs,fin}=await ouvrir(8690+(W<700?1:0),W,H,false);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const pause=ms=>p.waitForTimeout(ms);
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
await p.route(/\/api\/(?!agenda)/,r=>r.fulfill({status:503,contentType:'application/json',body:'{}'}));
await empireGros(p);
await p.evaluate(()=>{try{localStorage.removeItem('jd-mt')}catch(e){};if(typeof MT!=='undefined')MT.pref=null});
await p.evaluate(()=>mtOuvrir());await pause(1500);
const etat=()=>p.evaluate(()=>{
  const P=mtPref(),D=mtDispo();
  return {tabs:[...document.querySelectorAll('#mto-tabs [role=tab]')].map(b=>b.textContent),sel:(document.querySelector('#mto-tabs [aria-selected=true]')||{}).textContent,
    ong:P.ong,vis:[...document.querySelectorAll('#mt-plan>.mt-b')].map(s=>s.dataset.b),adr:typeof adrCalcul==='function'?adrCalcul():'',
    dispo:JSON.stringify(D.blocs.filter(o=>D.caches.indexOf(o.b)<0).map(o=>[o.b,o.x,o.w]).sort())};
});
const choisir=async t=>{await p.click('#mto-tabs [role=tab]:text-is("'+t+'")');await pause(700)};
const egal=(a,b)=>a.length===b.length&&a.every(x=>b.includes(x));

// 1. La rangée et les quatre onglets d'office
let E=await etat();
ok(E.tabs.join('|')==='Ma salle|News|Mes comptes|Macro'&&E.sel==='Ma salle'&&E.ong==='salle','les quatre onglets d’office, « Ma salle » ouverte ('+E.tabs.join(', ')+')');
const salle0=E.dispo, visSalle=E.vis;
ok(visSalle.length>=10,'« Ma salle » : la salle d’avant, '+visSalle.length+' blocs');
const R=await p.evaluate(()=>{const n=document.getElementById('mt-ongs'),t=document.getElementById('mt-tick'),g=document.getElementById('mt-grille');
  const rn=n.getBoundingClientRect();return {apres:t.compareDocumentPosition(n)&Node.DOCUMENT_POSITION_FOLLOWING,avant:!!(n.compareDocumentPosition(g)&Node.DOCUMENT_POSITION_FOLLOWING),
    dedans:rn.left>=0&&rn.right<=innerWidth+1,larg:document.documentElement.scrollWidth<=innerWidth+1}});
ok(R.apres&&R.avant&&R.dedans,'la rangée sous le bandeau des marchés, avant les blocs, dans l’écran');

// 2. Chaque onglet, ses blocs
await choisir('News');E=await etat();
ok(E.sel==='News'&&egal(E.vis,['briefing','chrono','fil','salle']),'« News » : le briefing, le chrono, le fil, la salle des traders ('+E.vis.join(', ')+')');
ok(E.adr==='mode-trading/news','son adresse : /app/'+E.adr);
await choisir('Mes comptes');E=await etat();
ok(egal(E.vis,['comptes','discipline','niveaux','mouvement']),'« Mes comptes » : comptes, discipline, niveaux, mouvement ('+E.vis.join(', ')+')');
await choisir('Macro');E=await etat();
ok(egal(E.vis,['chrono','fed','oblig','lourds','carte']),'« Macro » : le chrono, la Fed, les obligations, les poids lourds, la carte ('+E.vis.join(', ')+')');
await choisir('Ma salle');E=await etat();
ok(E.dispo===salle0&&E.adr==='mode-trading','« Ma salle » revient telle quelle, à l’adresse /mode-trading');

// 3. Le clavier
await p.focus('#mto-tabs [aria-selected=true]');await p.keyboard.press('ArrowRight');await pause(600);E=await etat();
const f1=await p.evaluate(()=>document.activeElement&&document.activeElement.textContent);
ok(E.sel==='News'&&f1==='News','→ : l’onglet suivant, le focus le suit');
await p.keyboard.press('End');await pause(600);E=await etat();ok(E.sel==='Macro','Fin : le dernier');
await p.keyboard.press('Home');await pause(600);E=await etat();ok(E.sel==='Ma salle','Début : le premier');
await p.keyboard.press('ArrowLeft');await pause(600);E=await etat();ok(E.sel==='Macro','← depuis le premier : le dernier');

// 4. Une disposition gardée par onglet ; un élément de la bibliothèque seulement dans le sien
await choisir('News');
await p.evaluate(()=>{const D=mtDispo();D.caches.push('salle');mtGarder();mtGrille()});
await choisir('Macro');await choisir('News');E=await etat();
ok(egal(E.vis,['briefing','chrono','fil']),'« News » garde sa disposition (la salle des traders masquée ici)');
await choisir('Ma salle');E=await etat();ok(E.vis.includes('salle'),'… et « Ma salle » garde la sienne');
await choisir('Macro');
const bib=await p.evaluate(()=>{const e=(MT_BIB.find(x=>/actif|rendement/.test(x.type||''))||MT_BIB[0]);return mtBibAjouter(e.id)});
await pause(500);E=await etat();
ok(bib&&E.vis.includes(bib),'un élément de la bibliothèque ajouté dans « Macro » y paraît ('+bib+')');
await choisir('News');E=await etat();ok(!E.vis.includes(bib),'… mais pas dans « News »');
await choisir('Ma salle');E=await etat();ok(!E.vis.includes(bib),'… ni dans « Ma salle »');
await choisir('Macro');E=await etat();ok(E.vis.includes(bib),'… et toujours dans « Macro »');

// 5. Rétablir un onglet modèle : ses blocs d'origine
await choisir('News');await p.evaluate(()=>mtRetablir());await pause(500);E=await etat();
ok(egal(E.vis,['briefing','chrono','fil','salle']),'Rétablir dans « News » : ses quatre blocs reviennent');

// 6. « + » : un onglet de plus, qui part de l'ouvert
await p.click('#mt-ongs .mto-plus');await pause(400);
await p.fill('.jda-ov .jda-in','Ouverture US');await p.click('.jda-ov .jda-ok');await pause(800);E=await etat();
ok(E.tabs.length===5&&E.sel==='Ouverture US'&&E.tabs[2]==='Ouverture US'&&egal(E.vis,['briefing','chrono','fil','salle']),'« + » : « Ouverture US », juste après « News », avec ses blocs ('+E.tabs.join(', ')+')');
ok(E.adr==='mode-trading/ouverture-us','son adresse : /app/'+E.adr);

// 7. « ⋯ » : renommer, Échap, supprimer
await p.click('#mto-pl');await pause(300);
let M=await p.evaluate(()=>({items:[...document.querySelectorAll('#mto-menu [role=menuitem]')].map(b=>b.textContent),f:document.activeElement&&document.activeElement.getAttribute('role')}));
ok(M.items.join('|')==='Renommer|Dupliquer|Supprimer l’onglet'&&M.f==='menuitem','« ⋯ » : un menu (Renommer, Dupliquer, Supprimer), le focus dedans');
await p.keyboard.press('Escape');await pause(300);
M=await p.evaluate(()=>({menu:!!document.getElementById('mto-menu'),mt:MT.ouvert,f:document.activeElement&&document.activeElement.id}));
ok(!M.menu&&M.mt&&M.f==='mto-pl','Échap ferme le menu, pas le Mode Trading ; le focus revient à « ⋯ »');
await p.click('#mto-pl');await pause(300);await p.click('#mto-menu [role=menuitem]:text-is("Renommer")');await pause(300);
await p.fill('.jda-ov .jda-in','Ouverture NY');await p.click('.jda-ov .jda-ok');await pause(500);E=await etat();
ok(E.tabs[2]==='Ouverture NY'&&E.sel==='Ouverture NY','renommé : « Ouverture NY »');
await p.click('#mto-pl');await pause(300);await p.click('#mto-menu [role=menuitem]:text-is("Supprimer l’onglet")');await pause(300);
const rouge=await p.evaluate(()=>!!document.querySelector('.jda-ov .jda-ok.rouge'));
await p.click('.jda-ov .jda-ok');await pause(700);E=await etat();
ok(rouge&&E.tabs.length===4&&!E.tabs.includes('Ouverture NY')&&E.sel==='Mes comptes','supprimé (confirmation en rouge) : l’onglet suivant s’ouvre ('+E.sel+')');

// 8. Les réglages relus (comme au retour dans le Mode Trading)
const re=await p.evaluate(()=>{const avant=JSON.stringify(mtDispo()),ong=mtPref().ong;MT.pref=null;const P=mtPref();
  return {ong:P.ong===ong,dispo:JSON.stringify(mtDispo())===avant,n:P.onglets.length,stock:!!(JSON.parse(localStorage.getItem('jd-mt')||'{}').onglets||[]).length}});
ok(re.ong&&re.dispo&&re.n===4&&re.stock,'les onglets et l’onglet ouvert sont gardés (jd-mt) et relus tels quels');

// 9. Mes setups : enregistrer, charger, supprimer
await p.click('#mto-su');await pause(300);
let Pn=await p.evaluate(()=>({pan:!!document.getElementById('mto-pan'),vide:!!document.querySelector('#mto-pan .mto-vide'),f:document.activeElement&&document.activeElement.className}));
ok(Pn.pan&&Pn.vide&&/mto-enr/.test(Pn.f),'« Mes setups » : le panneau, aucun setup encore, le focus sur « Enregistrer mon setup »');
await p.click('#mto-pan .mto-enr');await pause(300);
await p.fill('.jda-ov .jda-in','Ma journée CPI');await p.click('.jda-ov .jda-ok');await pause(600);
let Su=await p.evaluate(()=>{const L=getUserData().mtSetups||[];return {n:L.length,nom:L[0]&&L[0].nom,ong:L[0]&&L[0].onglets.map(o=>o.nom),liste:[...document.querySelectorAll('#mto-pan .mto-li b')].map(b=>b.textContent),
  nested:JSON.stringify(L).length}});
ok(Su.n===1&&Su.nom==='Ma journée CPI'&&Su.ong.join('|')==='Ma salle|News|Mes comptes|Macro'&&Su.liste[0]==='Ma journée CPI','enregistré sur le compte : « Ma journée CPI », ses quatre onglets ('+Su.nested+' caractères)');
const nest=await p.evaluate(()=>{const ok=v=>Array.isArray(v)?v.every(x=>!Array.isArray(x)&&ok(x)):v&&typeof v==='object'?Object.values(v).every(ok):true;return ok(getUserData().mtSetups)});
ok(nest,'aucun tableau dans un tableau (Firestore le refuserait)');
await p.keyboard.press('Escape');await pause(300);
ok(await p.evaluate(()=>!document.getElementById('mto-pan')&&MT.ouvert),'Échap ferme le panneau, pas le Mode Trading');
// on défait : « News » supprimé, « Macro » renommé ; puis on recharge le setup
await choisir('News');await p.click('#mto-pl');await pause(300);await p.click('#mto-menu [role=menuitem]:text-is("Supprimer l’onglet")');await pause(300);await p.click('.jda-ov .jda-ok');await pause(600);
E=await etat();ok(!E.tabs.includes('News'),'« News » supprimé ('+E.tabs.join(', ')+')');
await p.click('#mto-su');await pause(300);await p.click('#mto-pan .mto-ch');await pause(300);await p.click('.jda-ov .jda-ok');await pause(800);E=await etat();
ok(E.tabs.join('|')==='Ma salle|News|Mes comptes|Macro'&&E.sel==='Mes comptes','« Charger » : les quatre onglets du setup reviennent, son onglet ouvert ('+E.sel+')');
await choisir('Macro');E=await etat();ok(E.vis.includes(bib),'… avec l’élément de la bibliothèque de « Macro »');
await p.click('#mto-su');await pause(300);
await p.click('#mto-pan .mto-x');await pause(300);await p.click('.jda-ov .jda-ok');await pause(1000);
Su=await p.evaluate(()=>({n:(getUserData().mtSetups||[]).length,vide:!!document.querySelector('#mto-pan .mto-vide')}));
ok(Su.n===0&&Su.vide,'supprimer un setup : il quitte le compte');
await p.keyboard.press('Escape');await pause(200);

// 10. L'adresse tapée et le retour au premier onglet
await p.evaluate(()=>adrAller('mode-trading/macro'));await pause(500);E=await etat();ok(E.sel==='Macro','/app/mode-trading/macro ouvre « Macro »');
await p.evaluate(()=>adrAller('mode-trading'));await pause(500);E=await etat();ok(E.sel==='Ma salle','/app/mode-trading ramène à « Ma salle »');

// 11. Au doigt, rien ne déborde ; aucun title, rien de natif
const F=await p.evaluate(()=>{const n=document.getElementById('mt-ongs'),c=[...n.querySelectorAll('button')].filter(b=>b.getClientRects().length).map(b=>b.getBoundingClientRect());
  return {h:Math.min(...c.map(r=>r.height)),dedans:c.every(r=>r.right<=innerWidth+1&&r.left>=-1)||!!n.querySelector('.mto-tabs'),larg:document.documentElement.scrollWidth<=innerWidth+1,
    title:document.querySelectorAll('#mt-ongs [title]').length}});
ok(F.larg&&F.title===0,'rien ne déborde de l’écran, aucun title');
if(mobile)ok(F.h>=40,'au doigt, des cibles de '+Math.round(F.h)+' px au moins');
await p.screenshot({path:S+'shots/mtonglets_'+W+'.png'});

// 12. Le Swing : sa salle à lui, sans onglets
const sw=await p.evaluate(async()=>{if(typeof jdModeChoisir!=='function'&&typeof setMode!=='function')return null;
  try{(window.jdModeChoisir||window.setMode)('swing')}catch(e){return 'err:'+e.message}
  await new Promise(r=>setTimeout(r,800));const n=document.getElementById('mt-ongs');return {sw:typeof swtSw==='function'&&swtSw(),cache:!n||n.hidden}});
if(sw&&typeof sw==='object'&&sw.sw)ok(sw.cache,'en Swing, la rangée des onglets se tait');
else console.log('(Swing non essayé : '+JSON.stringify(sw)+')');

ok(natives===0,'aucune boîte native ('+natives+')');
ok(!errs.length,'aucune erreur de la page'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await fin();
