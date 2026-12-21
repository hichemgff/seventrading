// L'École (#ec, outils/ecole/) : le menu et l'adresse, la porte d'entrée, la démo (Minotor Academy) côté formateur — la vue
// d'ensemble (chiffres, la classe triée par ce qui demande le regard, à surveiller, le pouls), les élèves (les demandes acceptées
// ou refusées, les filtres, la recherche), la fiche d'un élève (ses comptes, objectifs, retours, notes privées), les cours (un
// module et une leçon ajoutés, le lecteur), la communauté (publier, aimer, répondre), les réglages — puis côté élève (sa prochaine
// leçon, « Marquer comme vue », ce que son école voit) ; une vraie école que la base refuse retombe sur la porte avec un message ;
// le retour du navigateur ; rien ne déborde, rien de natif, aucune bulle title, aucun montant sans l'accord de l'élève, aucune erreur.
//   node ecole.mjs 1440 900      node ecole.mjs 390 844      JD_CLAIR=1 node ecole.mjs
import {ouvrir,empireGros,S} from './base.mjs';
const W=+process.argv[2]||1440, H=+process.argv[3]||900;
const {p,errs,fin}=await ouvrir(9145+(W<700?1:0),W,H,false);
await empireGros(p);
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const suf=process.env.JD_CLAIR==='1'?'_clair':'';
const shot=(n,full=true)=>p.screenshot({path:S+'shots/ec_'+n+'_'+W+suf+'.png',fullPage:full});
const pause=ms=>p.waitForTimeout(ms);
const adr=()=>p.evaluate(()=>adrVue());
const deborde=()=>p.evaluate(()=>{const L=[];const w=document.documentElement.clientWidth;
  document.querySelectorAll('#ec *').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&r.right>w+1&&!e.closest('.ec-pouls,.ec-tabs,.ec-seg-f,.ec-mot,.ec-hero-fond'))L.push((e.className||e.tagName)+' '+Math.round(r.right))});
  return {page:document.documentElement.scrollWidth>w+1,L:L.slice(0,5)}});
const demander=async(v)=>{await p.waitForSelector('.jda-ov .jda-in');await p.fill('.jda-ov .jda-in',v);await p.click('.jda-ov .jda-ok');await pause(250)};

// 1. Le menu et la porte d'entrée
const menu=await p.evaluate(()=>{const n=document.querySelector('.sidebar .nav-item[data-view="ecole"]');return n?{t:n.textContent.trim(),svg:!!n.querySelector('svg')}:null});
ok(menu&&/École/.test(menu.t)&&menu.svg,'le menu a « École » avec son icône');
await p.evaluate(()=>switchView('ecole'));await pause(500);
ok(await p.evaluate(()=>document.getElementById('view-ecole').classList.contains('active')),'la vue École s’ouvre');
ok(await adr()==='ecole','l’adresse est #ecole');
ok(await p.evaluate(()=>ADR_TITRES.ecole==='École'),'le titre de l’onglet : École');
const seuil=await p.evaluate(()=>({portes:document.querySelectorAll('.ec-porte').length,mot:document.querySelectorAll('#ec .ec-mot').length,h1:document.querySelector('.ec-h1')?.textContent||''}));
ok(seuil.portes===3&&seuil.mot===1,'la porte : formateur, élève, la démo, un seul mot géant');
await shot('seuil');

// 2. Une vraie école que la base ne sert pas : la porte revient avec un message, sans erreur
await p.evaluate(()=>{getUserData().ecole={eid:'inconnue',role:'formateur'};EC.src=null;EC.D=null;EC.err='';ecRendre()});
await pause(1200);
const repli=await p.evaluate(()=>({err:document.querySelector('.ec-err')?.textContent||'',portes:document.querySelectorAll('.ec-porte').length}));
ok(repli.portes===3&&/démo/.test(repli.err),'une école que la base refuse : la porte et le message ('+repli.err.slice(0,60)+'…)');
await p.evaluate(()=>{delete getUserData().ecole;EC.err=''});

// 3. La démo, côté formateur : la vue d'ensemble
await p.click('.ec-porte:nth-child(3)');await pause(1200);
const ap=await p.evaluate(()=>({nom:document.querySelector('.ec-nom')?.textContent,kpis:document.querySelectorAll('.ec-kpis .ec-kpi').length,
  mur:document.querySelectorAll('.ec-mur .ec-el').length,premier:document.querySelector('.ec-mur .ec-el')?.className||'',
  alertes:document.querySelectorAll('.ec-deux .ec-bloc:first-child .ec-liste li').length,pouls:document.querySelectorAll('.ec-pouls .ec-pl:not(.ec-pl-pied)').length,
  jours:document.querySelector('.ec-pouls .ec-j')?.children.length,mods:document.querySelectorAll('.ec-mods .ec-mod').length,
  tabs:[...document.querySelectorAll('.ec-tab')].map(b=>b.textContent.trim()),pastille:document.querySelector('.ec-tab .ec-pastille')?.textContent,
  mot:document.querySelectorAll('#ec .ec-mot').length,kpiTxt:[...document.querySelectorAll('.ec-kpis .ec-kpi')].map(k=>k.textContent).join(' | ')}));
ok(ap.nom==='Minotor Academy','la démo ouvre Minotor Academy');
ok(ap.kpis===6,'six chiffres : '+ap.kpiTxt.slice(0,140));
ok(ap.mur===18,'la classe : 18 élèves acceptés (les 3 demandes à part)');
ok(/al-neg/.test(ap.premier),'la classe est triée par ce qui demande le regard (le premier est en danger)');
ok(ap.alertes>=4,'« À surveiller » : '+ap.alertes+' signaux');
ok(ap.pouls===18&&ap.jours===20,'le pouls : 18 élèves × 20 séances');
ok(ap.mods===4,'les quatre modules et leur part d’élèves');
ok(ap.tabs.join(',')==='Vue d’ensemble,Élèves3,Cours,Communauté,Réglages','les rubriques du formateur, la pastille des demandes');
ok(ap.mot===1,'un seul mot géant');
await pause(900);await shot('apercu');

// 4. La fiche d'un élève (depuis la classe), puis le retour du navigateur
await p.click('.ec-mur .ec-el');await pause(700);
const fi=await p.evaluate(()=>({h:document.querySelector('.ec-fiche-h h2')?.textContent,cpts:document.querySelectorAll('.ec-cpt').length,
  tags:document.querySelector('.ec-fiche-h .ec-tags')?.textContent,pnl:document.querySelectorAll('.ec-cpt-pnl').length,adr:'#'+adrVue()}));
ok(!!fi.h&&fi.cpts>=1,'la fiche de '+fi.h+' : '+fi.cpts+' compte(s)');
ok(/#ecole\/eleve\/[a-z-]+$/.test(fi.adr),'l’adresse de la fiche : '+fi.adr);
ok(/Montants privés/.test(fi.tags)&&fi.pnl===0,'aucun montant sans l’accord de l’élève');
// un objectif, un retour (les fenêtres de la maison)
const nObj=await p.evaluate(()=>document.querySelectorAll('.ec-obj li').length);
await p.click('button:has-text("Fixer un objectif")');await demander('Couper à 11 h');
ok(await p.evaluate(()=>document.querySelectorAll('.ec-obj li').length)===nObj+1,'fixer un objectif (fenêtre de la maison)');
await p.click('button:has-text("Écrire un retour")');await demander('Belle séance, garde la même taille.');
ok(await p.evaluate(()=>[...document.querySelectorAll('.ec-retours li p')].some(x=>/Belle séance/.test(x.textContent))),'écrire un retour à l’élève');
await p.fill('.ec-notes','Note de test');await p.dispatchEvent('.ec-notes','change');
ok(await p.evaluate(()=>ecTrouve(EC.eleve).notes==='Note de test'),'la note privée est gardée');
await shot('fiche');
await p.click('.ec-retour');await pause(500);
ok(await p.evaluate(()=>!EC.eleve&&adrVue()==='ecole/eleves'),'« Les élèves » referme la fiche');
await p.evaluate(()=>adrAller('ecole/eleve/clara-vidal'));await pause(400);
ok(await p.evaluate(()=>/Clara/.test(document.querySelector('.ec-fiche-h h2')?.textContent||'')),'une adresse tapée ouvre la fiche de Clara');
// un élève qui partage ses montants
await p.evaluate(()=>ecEleve('demo-0'));await pause(500);
ok(await p.evaluate(()=>document.querySelectorAll('.ec-cpt-pnl').length>0&&/Montants partagés/.test(document.querySelector('.ec-tags').textContent)),'un élève qui partage ses montants : le net de ses comptes');

// 5. Les élèves : les demandes, les filtres, la recherche
await p.evaluate(()=>ecOnglet('eleves'));await pause(500);
ok(await adr()==='ecole/eleves','l’adresse #ecole/eleves');
const el0=await p.evaluate(()=>({dem:document.querySelectorAll('.ec-dem-l').length,lignes:document.querySelectorAll('.ec-ligne').length}));
ok(el0.dem===3&&el0.lignes===18,'3 demandes, 18 élèves');
await p.click('.ec-dem-l .ec-btn.or');await pause(400);
ok(await p.evaluate(()=>document.querySelectorAll('.ec-dem-l').length===2&&document.querySelectorAll('.ec-ligne').length===19&&document.querySelector('.ec-pastille').textContent==='2'),'accepter une demande : l’élève entre dans la classe');
await p.click('.ec-dem-l .ec-btn:not(.or)');await pause(300);
await p.click('.jda-ov .jda-ok');await pause(400);
ok(await p.evaluate(()=>document.querySelectorAll('.ec-dem-l').length===1),'refuser une demande (avec confirmation)');
await p.click('.ec-seg-f button:nth-child(2)');await pause(300);
const surv=await p.evaluate(()=>document.querySelectorAll('.ec-ligne').length);
ok(surv>0&&surv<19,'le filtre « À surveiller » : '+surv+' élèves');
await p.click('.ec-seg-f button:nth-child(1)');await pause(300);
await p.fill('.ec-cherche input','clara');await pause(200);
ok(await p.evaluate(()=>document.querySelectorAll('.ec-ligne').length===1),'la recherche trouve Clara');
await p.fill('.ec-cherche input','');await p.evaluate(()=>{EC.q='';ecRendre()});await pause(300);
await shot('eleves');

// 6. Les cours : un module, une leçon, le lecteur
await p.evaluate(()=>ecOnglet('cours'));await pause(500);
ok(await p.evaluate(()=>document.querySelectorAll('.ec-module').length===4&&document.querySelectorAll('.ec-lec').length===12),'4 modules, 12 leçons');
await p.click('button:has-text("Nouveau module")');await demander('Le Swing');
ok(await p.evaluate(()=>document.querySelectorAll('.ec-module').length===5),'créer un module');
await p.click('.ec-module:last-child button:has-text("Leçon")');await demander('Garder la nuit');await demander('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
ok(await p.evaluate(()=>document.querySelectorAll('.ec-module:last-child .ec-lec').length===1),'ajouter une leçon avec sa vidéo');
await p.click('.ec-module:last-child .ec-lec');await pause(600);
ok(await p.evaluate(()=>!!document.querySelector('.ec-ecran .vdo')),'la leçon lit sa vidéo YouTube');
await p.evaluate(()=>ecFermerLecon());await pause(300);
await shot('cours');
await p.click('.ec-module:first-of-type .ec-lec');await pause(600);
const lec=await p.evaluate(()=>({adr:'#'+adrVue(),aff:!!document.querySelector('.ec-affiche'),vus:document.querySelector('.ec-vus b')?.textContent}));
ok(lec.adr==='#ecole/lecon/l11'&&lec.aff,'une leçon sans vidéo : l’affiche, l’adresse '+lec.adr);
ok(/Vue par \d+ élèves? sur 19/.test(lec.vus||''),'le formateur voit qui a vu la leçon : '+lec.vus);
await shot('lecteur',false);

// 7. La communauté
await p.evaluate(()=>ecOnglet('communaute'));await pause(500);
const n0=await p.evaluate(()=>document.querySelectorAll('.ec-post').length);
await p.fill('#ec-txt','Bonne semaine à tous');await p.click('.ec-compo .ec-btn.or');await pause(400);
ok(await p.evaluate(()=>document.querySelectorAll('.ec-post').length)===n0+1,'publier dans le fil de l’école');
ok(await p.evaluate(()=>document.querySelector('.ec-post.epingle .ec-badge-f')!=null),'l’annonce épinglée du formateur en tête');
const l0=await p.evaluate(()=>+document.querySelector('.ec-post .ec-aime b').textContent);
await p.click('.ec-post .ec-aime');await pause(300);
ok(await p.evaluate(()=>+document.querySelector('.ec-post .ec-aime b').textContent)===l0+1,'aimer une publication');
await p.click('.ec-post .ec-com-b');await pause(300);
await p.fill('.ec-com-f input','On y sera');await p.press('.ec-com-f input','Enter');await pause(300);
ok(await p.evaluate(()=>[...document.querySelectorAll('.ec-com p')].some(x=>/On y sera/.test(x.textContent))),'répondre à une publication');
ok(await p.evaluate(()=>document.querySelectorAll('.ec-podium li').length===8&&!/\$/.test(document.querySelector('.ec-podium').textContent)),'le tableau de la promo, sans argent');
await shot('commu');

// 8. Les réglages
await p.evaluate(()=>ecOnglet('reglages'));await pause(400);
await p.click('button:has-text("Nouvelle promo")');await demander('Promo Janvier');
ok(await p.evaluate(()=>EC.D.ecole.promos.includes('Promo Janvier')),'ajouter une promotion');
await shot('reglages');

// 9. Côté élève
await p.evaluate(()=>ecRole('eleve'));await pause(600);
const ev=await p.evaluate(()=>({tabs:[...document.querySelectorAll('.ec-tab')].map(b=>b.textContent.trim()),next:document.querySelector('.ec-next b')?.textContent,code:!!document.querySelector('.ec-code')}));
ok(ev.tabs.join(',')==='Mon école,Cours,Communauté,Ce que mon école voit','les rubriques de l’élève');
ok(!!ev.next&&!ev.code,'sa prochaine leçon ('+ev.next+'), pas de code d’invitation');
await shot('eleve');
await p.click('.ec-next');await pause(500);
const avant=await p.evaluate(()=>Object.keys(ecMoiEleve().vus).length);
await p.click('.ec-lec-cote .ec-btn.or');await pause(300);
ok(await p.evaluate(()=>Object.keys(ecMoiEleve().vus).length)===avant+1,'« Marquer comme vue »');
await p.evaluate(()=>ecOnglet('partage'));await pause(400);
const sw=await p.evaluate(()=>document.querySelector('.ec-pt .ec-sw-l')?.getAttribute('aria-checked'));
await p.click('.ec-pt .ec-sw-l');await pause(300);
ok(await p.evaluate(()=>document.querySelector('.ec-pt .ec-sw-l').getAttribute('aria-checked'))!==sw,'l’élève choisit de montrer ses montants ou non');
await shot('partage');
ok(await p.evaluate(()=>{ecOnglet('eleves');return EC.onglet})==='apercu','un élève n’ouvre pas la liste des élèves');

// 10. Partout : rien de natif, aucune bulle title, rien ne déborde
for(const o of ['apercu','cours','communaute','partage']){await p.evaluate(o=>ecOnglet(o),o);await pause(300);const d=await deborde();ok(!d.page&&!d.L.length,'élève, '+o+' : rien ne déborde '+(d.L.join(', ')))}
await p.evaluate(()=>ecRole('formateur'));
for(const o of ['apercu','eleves','cours','communaute','reglages']){await p.evaluate(o=>ecOnglet(o),o);await pause(300);const d=await deborde();ok(!d.page&&!d.L.length,'formateur, '+o+' : rien ne déborde '+(d.L.join(', ')))}
await p.evaluate(()=>ecEleve('demo-2'));await pause(300);{const d=await deborde();ok(!d.page&&!d.L.length,'fiche : rien ne déborde '+d.L.join(', '))}
ok(await p.evaluate(()=>!document.querySelector('#ec select,#ec [title],#ec input[type=checkbox]')),'aucun select, case à cocher ni bulle title');
ok(natives===0,'aucune fenêtre native');
await p.click('.ec-hero button:has-text("Quitter la démo")');await pause(400);
ok(await p.evaluate(()=>document.querySelectorAll('.ec-porte').length===3),'quitter la démo ramène à la porte');
ok(errs.length===0,'aucune erreur'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await fin();
