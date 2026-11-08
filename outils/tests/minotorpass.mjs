// Le Minotor Pass (7 novembre 2026 : « Le Pass » renommé, et « beaucoup plus de choses ») sur le Firestore simulé (sfmock.mjs,
// passdemo.mjs ; jamais le vrai Firebase) : le nouveau nom partout (la rubrique, la capsule, la palette, l'aide, la cloche, le titre
// de l'onglet — plus aucun « Le Pass » à l'écran), l'ancienne adresse #communaute/pass/… qui mène à #communaute/minotor-pass/…, le
// tableau des tâches (quatre colonnes, cochées toutes seules, la moisson ; le trading lu sur les comptes réels — jamais la démo —,
// jamais un montant), l'album du Codex (les familles, une carte gagnée, sa fiche, Échap), une carte de plus à chaque coffre,
// l'Oracle de Delphes (une bonne et une mauvaise réponse expliquées, la série et son palier de 7 jours : l'insigne et le titre),
// « Ce jour dans l'histoire des marchés », une quête (Thésée : une étape franchie, sa carte), le boss de la semaine (vaincu par une
// journée parfaite le jour de l'annonce), les insignes et les titres des mythes publiés et relus, le garde-fou d'une publication
// vide ; rien de natif, aucun title, rien qui déborde ; au téléphone (390, 360), en clair (JD_CLAIR=1).
//   node minotorpass.mjs [largeur hauteur]   (1440 900 ; aussi 390 844, 360 740 ; JD_CLAIR=1)
import {ouvrir,empireGros,S} from './base.mjs';
import {communaute} from './sfmock.mjs';
import {passDemo} from './passdemo.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<760,suf=(process.env.JD_CLAIR==='1'?'clair_':'')+W;
const {p,b,errs,fin}=await ouvrir(8420+(W%13),W,H,false);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const shot=(n,full)=>p.screenshot({path:S+'shots/minotorpass_'+n+'_'+suf+'.png',fullPage:!!full}).catch(e=>console.log('(capture '+n+' : '+String(e.message).split('\n')[0]+')'));
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
await empireGros(p);await communaute(p,{dm:true});await passDemo(p);
await p.evaluate(()=>{switchView('commu');soc.onglet='fil';soc.posts=null;soc.public=null;soc.partage=null;renderCommu();});
await p.waitForTimeout(2600);
const deborde=async()=>p.evaluate(()=>{const W=document.documentElement.clientWidth;
  // un décor coupé par son cadre (le mot géant du pupitre, overflow:hidden) ne sort pas de l'écran
  const coupe=e=>{for(let a=e.parentElement;a&&a!==document.body;a=a.parentElement){const o=getComputedStyle(a).overflowX;if(o==='hidden'||o==='clip'){const r=a.getBoundingClientRect();return r.left>=-1&&r.right<=W+1}}return false};
  return [...document.querySelectorAll('#ps *,#pcd-f *')].filter(e=>{if(e.closest('#ps-piste,.ps-tabs,.ps-seg,.ps-plq,.ps-cofr,.psc-opts'))return false;const r=e.getBoundingClientRect();return r.width>0&&(r.right>W+1||r.left<-1)&&!coupe(e)})
    .slice(0,4).map(e=>e.tagName+'.'+String(e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className).slice(0,30)).join(', ')});
const controle=async(nom)=>{
  const R=await p.evaluate(()=>({t:document.querySelectorAll('#ps [title],#pcd-f [title],#soc-host [title]').length,hx:document.documentElement.scrollWidth-document.documentElement.clientWidth,
    nat:document.querySelectorAll('#ps select,#ps input[type=checkbox]:not([hidden]),#pcd-f select').length,
    // jamais un montant : ni « $ » ni « € » collés à un nombre dans le Minotor Pass
    // (le « $ » dessiné dans l'aperçu d'un habillage de certificat n'en est pas un : les aperçus d'objets sont écartés ; ni une question de l'Oracle,
    // .por-q — tirée de Learning ou du dictionnaire, son exemple chiffré « Compte 100K, drawdown 6 000 $ » n'est pas l'argent du trader)
    usd:(()=>{const ps=document.getElementById('ps');if(!ps)return null;const c=ps.cloneNode(true);c.querySelectorAll('.ps-ap,[class*="ps-ap-"],svg,.por-q').forEach(x=>x.remove());
      return c.textContent.match(/\$ ?\d|\d ?\$|\d ?€/g)})()}));
  ok(R.t===0&&R.nat===0,nom+' : aucune bulle title, rien de natif');
  ok(R.hx<=1,nom+' : pas de défilement horizontal ('+R.hx+')');
  const d=await deborde();ok(!d,nom+' : rien ne sort de l’écran'+(d?' ('+d+')':''));
  ok(!R.usd,nom+' : aucun montant à l’écran'+(R.usd?' ('+R.usd.join(' ')+')':''));
};
const aujourdhui=await p.evaluate(()=>todayISO());

/* ── 1. Le nom : « Minotor Pass » partout, plus aucun « Le Pass » ── */
let R=await p.evaluate(()=>{const t=document.querySelector('#cm-tabs button[data-t="pass"]'), c=document.getElementById('cmx-b-pass');
  return {tab:t&&(t.getAttribute('aria-label')||t.textContent),txt:t&&t.textContent,chip:c&&c.getAttribute('data-tip'),chipLab:c&&c.getAttribute('aria-label')}});
ok(/^Minotor Pass/.test(R.tab||''),'la rubrique s’appelle « Minotor Pass » ('+R.tab+')');
ok(mobile?/Pass/.test(R.txt||''):/Minotor Pass/.test(R.txt||''),'son nom à l’écran ('+(R.txt||'').trim()+')');
if(!mobile)ok(/^Minotor Pass · niveau/.test(R.chip||'')&&/^Minotor Pass : niveau/.test(R.chipLab||''),'la capsule de la barre en plein écran ('+R.chip+')');
await p.evaluate(()=>psOuvrir('saison'));await p.waitForTimeout(1500);
R=await p.evaluate(()=>({ps:!!document.getElementById('ps'),tabs:document.getElementById('ps-tabs').getAttribute('aria-label'),salle:document.getElementById('ps-salle').getAttribute('aria-label'),
  onglets:[...document.querySelectorAll('#ps-tabs [role=tab]')].map(b=>b.id.slice(5)),hub:!!document.querySelector('#ps .ps-sec-hub')}));
ok(R.ps&&R.tabs==='Minotor Pass'&&R.salle==='Ton Minotor Pass','les onglets et le pupitre disent « Minotor Pass »');
ok(R.onglets.join(',')==='saison,defis,collection,boutique,profil','cinq onglets (7 novembre 2026) : les Quêtes et l’Oracle dans les Défis, le Codex dans la Collection ('+R.onglets.join(' ')+')');
ok(R.hub,'la saison s’ouvre sur « Aujourd’hui dans le Minotor Pass »');
// la palette (⌘K), l'aide, la cloche, le Grand Livre : le nouveau nom
R=await p.evaluate(()=>{const d=getUserData(), P=psEtat(d);
  const N=ntfContenu({t:'pass',n:12}), I=ntfContenu({t:'pass',quoi:'insigne',ins:'o:or7'});
  return {lvl:N.b,ins:I.b,html:document.body.innerHTML.indexOf('Le Pass')};});
ok(/dans le Minotor Pass/.test(R.lvl)&&!/le Pass\b/.test(R.lvl),'la cloche : « Tes récompenses t’attendent dans le Minotor Pass »');
ok(/Initié de Delphes/.test(R.ins)&&/Minotor Pass/.test(R.ins),'la cloche d’un insigne des mythes ('+R.ins.replace(/<[^>]+>/g,'')+')');
await p.keyboard.press(process.platform==='darwin'?'Meta+k':'Control+k');await p.waitForTimeout(500);
await p.keyboard.type('Minotor Pass');await p.waitForTimeout(500);
R=await p.evaluate(()=>[...document.querySelectorAll('#jdk-l *')].map(e=>e.textContent).filter(t=>/Minotor Pass/.test(t)).length);
ok(R>0,'la palette (⌘K) trouve « Minotor Pass »');
await p.keyboard.press('Escape');await p.waitForTimeout(300);
const visibles=await p.evaluate(()=>{const t=document.body.innerText;return (t.match(/Le Pass\b|le Pass\b|du Pass\b|ton Pass\b/g)||[]).length});
ok(visibles===0,'plus aucun « Le Pass » visible ('+visibles+')');

/* ── 2. L'ancienne adresse ── */
await p.evaluate(()=>{if(typeof adrDemarrer==='function'&&!ADR.pret)adrDemarrer()});await p.waitForTimeout(400);
await p.evaluate(()=>{location.hash='#communaute/pass/coffres'});await p.waitForTimeout(1500);
R=await p.evaluate(()=>({o:PSU.onglet,h:location.hash,t:document.title}));
ok(R.o==='coffres'&&R.h==='#communaute/minotor-pass/coffres','l’ancienne adresse #communaute/pass/coffres mène à #communaute/minotor-pass/coffres ('+R.h+')');
ok(/Minotor Pass/.test(R.t),'le titre de l’onglet ('+R.t+')');
await p.evaluate(()=>{location.hash='#communaute/minotor-pass/oracle'});await p.waitForTimeout(1200);
R=await p.evaluate(()=>({o:PSU.onglet,t:document.title}));
ok(R.o==='oracle'&&/Oracle de Delphes/.test(R.t),'#communaute/minotor-pass/oracle ouvre l’Oracle ('+R.t+')');

/* ── 3. Le tableau des tâches : quatre colonnes, cochées toutes seules ── */
await p.evaluate(()=>psOnglet('defis'));await p.waitForTimeout(700);
R=await p.evaluate(()=>{const D=psDefis();return {cols:[...document.querySelectorAll('#ps .ptk-col h4')].map(h=>h.textContent),j:D.jour.length,s:D.sem.length,m:1+D.moisL.length,a:D.sai.length,
  reset:(document.querySelector('#ps .ptk-col header p')||{}).textContent,moissons:document.querySelectorAll('#ps .ptk-col .ps-mois').length}});
ok(R.cols.join('|')==='Aujourd’hui|Cette semaine|Ce mois|Cette saison','quatre colonnes ('+R.cols.join(' · ')+')');
ok(R.j===6&&R.s===5&&R.m===5&&R.a===7,'6 tâches du jour, 5 de la semaine, 5 du mois (le défi du mois et quatre autres), 7 de la saison ('+[R.j,R.s,R.m,R.a]+')');
ok(/minuit, heure de Paris/.test(R.reset||''),'la remise à zéro dite ('+R.reset+')');
ok(R.moissons===4,'une moisson par colonne');
await shot('defis',true);
// le trading : d'abord sur un compte démo seulement — rien ne compte ; puis sur un compte réel
R=await p.evaluate((auj)=>{const d=getUserData(), K=Object.keys(d.accounts).find(k=>!d.accounts[k].demo&&d.accounts[k].state==='active');
  const T=[['15:31:00',100],['15:40:00',-40],['15:52:00',80]].map((x,i)=>({id:'mp'+i,date:auj,t0:x[0],t1:x[0],qty:1,brut:x[1],racine:'MNQ',sens:'Long'}));
  const dem=JSON.parse(JSON.stringify(d.accounts[K]));dem.demo=true;dem.challenge.days=[];dem.funded.days=[];dem.challenge.tv={trades:T};d.accounts['DEMO-MP']=dem;
  PS.ver++;PS.memo=null;PS.don=null;const D1=psDonnees(d), x1=D1.jours[auj]||{};
  const avant={mic:x1.mic||0,wl:x1.wl||0};
  delete d.accounts['DEMO-MP'];
  const a=d.accounts[K];a.challenge.tv=a.challenge.tv||{trades:[]};a.challenge.tv.trades=(a.challenge.tv.trades||[]).concat(T);
  PS.ver++;PS.memo=null;PS.don=null;const D2=psDonnees(d), x2=D2.jours[auj]||{};
  return {avant,apres:{mic:x2.mic||0,wl:x2.wl||0,avg:x2.avg||0,half:x2.half||0,trd:x2.trd||0,tn:x2.tn||0},tk:JSON.stringify(D2.tk[auj]).length}},aujourdhui);
ok(!R.avant.mic||R.apres.tn>=3,'des trades sur un compte démo ne comptent pas'+(R.avant.mic?' (le compte réel avait déjà un micro aujourd’hui)':''));
ok(R.apres.mic&&R.apres.wl&&R.apres.avg&&R.apres.half&&R.apres.trd,'sur un compte réel : un micro, plus de gagnants, la perte moyenne sous le gain moyen, la moitié du plus haut gardée');
// la discipline du jour : l'équation posée et une journée parfaite
await p.evaluate((auj)=>{const d=getUserData();d.rituals=d.rituals||{};d.rituals[auj]={v:5,posee:'09:12'};
  const it=riskItems(auj), ch={}, man={};it.forEach(x=>{ch[x.key]=true;man[x.key]=1});d.risk.days[auj]={checks:ch,man:man,conclusion:'Plan tenu.'};
  PS.ver++;PS.memo=null;PS.don=null},aujourdhui);
const avantTk=await p.evaluate((auj)=>{const P=psEtat();return {tk:Number((P.j[auj]||{}).tk)||0,g:psCalc().g,D:psDefis().jour.map(e=>({id:e.x.id,f:e.fait,p:e.pris,g:psDefR(e.x,'jour').g}))}},aujourdhui);
await p.evaluate(()=>psTachesAuto());await p.waitForTimeout(900);
R=await p.evaluate((auj)=>{const P=psEtat(), D=psDefis();return {tk:Number((P.j[auj]||{}).tk)||0,g:psCalc().g,
  jour:D.jour.map(e=>({id:e.x.id,f:e.fait,p:e.pris})),
  dom:[...document.querySelectorAll('#ps .ptk-col:first-child .ps-rk.pris:not(.ps-mois) .ps-rk-t em')].map(x=>x.textContent)}},aujourdhui);
const faitsAvant=avantTk.D.filter(e=>e.f&&!e.p), attendu=faitsAvant.reduce((t,e)=>t+e.g,0);
ok(faitsAvant.length>=1&&R.jour.filter(e=>e.f).every(e=>e.p),'les tâches faites se cochent toutes seules ('+faitsAvant.map(e=>e.id).join(', ')+')');
ok(R.tk-avantTk.tk>=attendu&&attendu>0,'leur alpha est ajouté à la saison (+'+(R.tk-avantTk.tk)+' pour '+attendu+' attendus)');
ok(R.dom.length>=1&&R.dom.every(t=>t==='Fait · ajouté à ton alpha'),'« Fait · ajouté à ton alpha », la tâche barrée');
await shot('taches',false);
await controle('le tableau des tâches');

/* ── 4. Le Codex : l'album, une carte gagnée, sa fiche ── */
await p.evaluate(()=>psOnglet('codex'));await p.waitForTimeout(700);
R=await p.evaluate(()=>({fams:document.querySelectorAll('#ps .pcd-fm').length,tot:PCD_L.length,par:PCD_FAM.map(f=>f[0]+':'+PCD_FAMI[f[0]].n).join(' '),
  hj:!!document.querySelector('#ps .pcd-sec-hj .pcd-hj')}));
ok(R.fams===13&&R.tot>=400,'l’album : 13 familles, '+R.tot+' cartes ('+R.par+')');
ok(R.hj,'« Ce jour dans l’histoire des marchés » dans le Codex');
R=await p.evaluate(()=>{const P=psEtat(), n0=pcdNb(P);const r=pcdDonner(P,'zeus','Essai');const r2=pcdDonner(P,'zeus','Essai');psChange();
  return {n0,n1:pcdNb(P),neuve:r.neuve,db:r2.db,dr:r2.dr,nv:P.cxNv[0]}});
ok(R.n1===R.n0+1&&R.neuve&&R.nv==='zeus','une carte gagnée entre dans le Codex (Zeus), « Nouvelle »');
ok(R.db===1&&R.dr===400,'la même carte en double se change en Mint’or (400 pour une Divine)');
await p.click('#pcd-fm-oly');await p.waitForTimeout(600);
R=await p.evaluate(()=>({n:document.querySelectorAll('#ps .pcd-c').length,a:!!document.querySelector('#pcd-c-zeus.a'),non:document.querySelectorAll('#ps .pcd-c.non').length,
  nv:!!document.querySelector('#pcd-c-zeus .pcd-c-nv')}));
ok(R.n===13&&R.a&&R.non===12,'les Olympiens : treize cartes, Zeus à toi, les autres pas encore');
ok(R.nv,'Zeus marqué « Nouvelle »');
await p.click('#pcd-c-zeus');await p.waitForTimeout(500);
R=await p.evaluate(()=>{const f=document.getElementById('pcd-f');return {on:f&&f.classList.contains('on'),role:f&&f.getAttribute('role'),modal:f&&f.getAttribute('aria-modal'),
  t:(document.getElementById('pcd-f-titre')||{}).textContent,x:(document.getElementById('pcd-f-x')||{}).textContent,lec:!!document.querySelector('#pcd-f .pcd-f-le'),
  liens:[...document.querySelectorAll('#pcd-f .pcd-lien b')].map(b=>b.textContent),focus:document.activeElement&&document.activeElement.closest('#pcd-f')?1:0,nv:psEtat().cxNv.indexOf('zeus')}});
ok(R.on&&R.role==='dialog'&&R.modal==='true'&&R.t==='Zeus','la fiche de Zeus, une fenêtre de l’app'+(R.on&&R.role==='dialog'&&R.modal==='true'&&R.t==='Zeus'?'':' '+JSON.stringify([R.on,R.role,R.modal,R.t])));
ok(/Cronos et de Rhéa/.test(R.x||'')&&R.lec,'son mythe et la leçon pour ton trading');
ok(R.liens.length>=2,'ses liens vers Learning et le dictionnaire ('+R.liens.join(' · ')+')');
ok(R.focus===1&&R.nv<0,'le focus dans la fiche ; vue, elle n’est plus « Nouvelle »');
await shot('fiche',false);
await controle('la fiche d’une carte');
for(let i=0;i<8;i++)await p.keyboard.press('Tab');
R=await p.evaluate(()=>!!(document.activeElement&&document.activeElement.closest('#pcd-f')));
ok(R,'Tab reste dans la fiche');
await p.keyboard.press('ArrowRight');await p.waitForTimeout(300);
R=await p.evaluate(()=>({t:document.getElementById('pcd-f-titre').textContent,non:(document.getElementById('pcd-f-x')||{}).textContent}));
ok(R.t!=='Zeus'&&/Pas encore dans ton Codex/.test(R.non),'→ passe à la carte suivante, pas encore à toi : son histoire attend ('+R.t+')');
await p.keyboard.press('Escape');await p.waitForTimeout(400);
R=await p.evaluate(()=>({on:document.getElementById('pcd-f').classList.contains('on'),f:document.activeElement&&document.activeElement.id,html:document.documentElement.classList.contains('pcd-on')}));
ok(!R.on&&!R.html&&/^pcd-c-/.test(R.f||''),'Échap la ferme et rend le focus à la carte ('+R.f+')');
// un coffre ouvert donne aussi une carte
R=await p.evaluate(()=>{const P=psEtat();P.co.bronze=(P.co.bronze||0)+1;const n=pcdNb(P)+(P.tot.cxDb||0);const r=psCoffreOuvrir('bronze');return {c:r&&r.carte,r:r&&pcdCarte(r.carte)&&pcdCarte(r.carte).r,n2:pcdNb(P)+(P.tot.cxDb||0)-n}});
ok(!!R.c&&R.r<=2&&R.n2===1,'un coffre d’Hermès donne une carte Mortelle ou Héroïque ('+R.c+')');

/* ── 5. Ce jour dans l'histoire des marchés ── */
R=await p.evaluate(()=>{const H=pcdCeJour('2026-10-19'), H2=pcdCeJour('2026-02-03');return {c:H&&H.c.id,ex:H&&H.exact,c2:H2&&H2.c.id}});
ok(R.c==='blackmonday'&&R.ex&&R.c2==='tulipes','le 19 octobre : le Black Monday ; le 3 février : la tulipomanie');
await p.evaluate(()=>psOnglet('saison'));await p.waitForTimeout(600);
R=await p.evaluate(()=>{const H=pcdCeJour(), P=psEtat();return {id:H.c.id,bientot:!!H.bientot,a:pcdA(P,H.c.id),his:Number((P.j[todayISO()]||{}).his)||0}});
await p.click('#ps .ps-sec-hub .pcd-hj button');await p.waitForTimeout(600);
const ceJour=R;
R=await p.evaluate((id)=>{const P=psEtat();return {a:pcdA(P,id),lu:pcdCeJourLu(P),his:Number((P.j[todayISO()]||{}).his)||0,f:document.getElementById('pcd-f').classList.contains('on'),t:document.getElementById('pcd-f-titre').textContent}},ceJour.id);
ok(R.lu&&R.his===ceJour.his+1,'« Lire l’histoire » : le jour est lu (une fois)');
ok(ceJour.bientot?!R.a||ceJour.a:R.a,'sa carte entre dans le Codex'+(ceJour.bientot?' (à venir : non)':'')+' ('+R.t+')');
await p.keyboard.press('Escape');await p.waitForTimeout(300);
await shot('saison',true);
await controle('la saison');

/* ── 6. L'Oracle de Delphes : une bonne réponse, une mauvaise, la série ── */
await p.evaluate(()=>{const O=porEtat();O.s={n:6,der:psDec(todayISO(),-1),max:6};O.j={};O.pal={3:1};psSauver()});
await p.evaluate(()=>psOnglet('oracle'));await p.waitForTimeout(700);
let X=await p.evaluate(()=>{const X=porJour();return {n:X.Q.length,bon:X.Q.map(q=>q.bon),ops:X.Q.map(q=>q.ops.length),src:X.Q.map(q=>q.src),q0:X.Q[0].q}});
ok(X.n===3&&X.src.join(',')==='lecon,terme,carte','trois questions : Learning, le dictionnaire, le Codex');
const avOr=await p.evaluate(()=>{const C=psCalc();return {g:(C.jours[todayISO()]&&C.jours[todayISO()].det.orc||{g:0}).g,dr:C.P.dr}});
await p.click('#por-0-'+X.bon[0]);await p.waitForTimeout(500);
R=await p.evaluate(()=>{const C=psCalc();return {cls:document.querySelector('#por-q-0').className,exp:(document.querySelector('#por-q-0 .por-exp')||{}).textContent,
  juste:document.querySelectorAll('#por-q-0 .por-op.juste').length,g:(C.jours[todayISO()].det.orc||{g:0}).g,lien:!!document.querySelector('#por-q-0 .por-exp .ps-lien')}});
ok(/juste/.test(R.cls)&&R.juste===1&&/^Juste\./.test(R.exp||''),'une bonne réponse : juste, et expliquée');
ok(R.g===avOr.g+15,'+15 alpha pour une bonne réponse ('+R.g+')');
ok(R.lien,'« Relire la leçon »');
const faux=(X.bon[1]+1)%X.ops[1];
await p.click('#por-1-'+faux);await p.waitForTimeout(500);
R=await p.evaluate(()=>({cls:document.querySelector('#por-q-1').className,f:document.querySelectorAll('#por-q-1 .por-op.faux').length,j:document.querySelectorAll('#por-q-1 .por-op.juste').length,
  exp:(document.querySelector('#por-q-1 .por-exp')||{}).textContent,dis:[...document.querySelectorAll('#por-q-1 .por-op')].every(b=>b.getAttribute('aria-disabled')==='true')}));
ok(/faux/.test(R.cls)&&R.f===1&&R.j===1&&/la bonne réponse est/.test(R.exp||''),'une mauvaise réponse : la bonne est montrée et expliquée');
ok(R.dis,'une seule réponse par question');
await p.click('#por-2-'+X.bon[2]);await p.waitForTimeout(700);
R=await p.evaluate(()=>{const P=psEtat(), O=porEtat(P);return {n:O.s.n,der:O.s.der,ord:Number((P.j[todayISO()]||{}).ord)||0,pal:!!O.pal[7],ins:!!P.ins['o:or7'],titre:!!P.inv['t-o-7'],
  etat:document.getElementById('por-etat').textContent}});
ok(R.n===7&&R.der===aujourdhui&&R.ord===1,'les trois répondues : un jour d’Oracle, la série passe à 7');
ok(R.pal&&R.ins&&R.titre,'le palier des 7 jours : l’insigne et le titre « Initié de Delphes »');
ok(/2 sur 3 justes/.test(R.etat),'« 2 sur 3 justes aujourd’hui » ('+R.etat+')');
await shot('oracle',true);
await controle('l’Oracle');

/* ── 7. Une quête et le boss de la semaine ── */
R=await p.evaluate(()=>{psTachesAuto();const P=psEtat();return {qt:P.qt&&P.qt.thesee,n:Object.keys(P.qt||{}).length}});
ok(R.n===9&&R.qt&&R.qt.e===0,'neuf quêtes commencées ; Thésée à sa première étape');
R=await p.evaluate(()=>{const d=getUserData(), a=todayISO(), y=psDec(a,-2), z=psDec(a,-3);d.rituals[y]={v:5,posee:'09:05'};d.rituals[z]={v:5,posee:'09:06'};
  PS.ver++;PS.memo=null;PS.don=null;const n0=pcdNb(psEtat());psTachesAuto();const P=psEtat();return {e:P.qt.thesee.e,egee:pcdA(P,'egee'),n:pcdNb(P)-n0}});
ok(R.e===1&&R.egee,'deux équations posées : l’étape « Le tribut d’Athènes » franchie, la carte d’Égée gagnée');
await p.evaluate(()=>psOnglet('quetes'));await p.waitForTimeout(700);
R=await p.evaluate(()=>({q:document.querySelectorAll('#ps .pqt-q').length,thesee:(document.querySelector('#pqt-thesee-t')||{}).textContent,
  etape:(document.querySelector('#ps .pqt-q .pqt-q-e b')||{}).textContent,ok:document.querySelectorAll('#ps .pqt-q:first-child .pqt-pas li.ok').length,
  boss:(document.querySelector('#ps .pqt-boss h4')||{}).textContent,fil:document.querySelectorAll('#ps .pqt-ch li').length}));
ok(R.q===9&&R.thesee==='Thésée et le Minotaure'&&R.ok===1&&R.etape==='La voile noire','les quêtes : Thésée à l’étape 2, « La voile noire »');
ok(!!R.boss&&R.fil===7,'le boss de la semaine ('+R.boss+') et les sept chapitres du fil de la saison');
// le boss de la semaine dernière : une journée parfaite le jour de son annonce (le Sphinx : trois)
R=await p.evaluate(()=>{const d=getUserData(), lun=psDec(psLundi(todayISO()),-7), Wk=pqtBossSemaine(lun);
  const jours=Wk.id==='SPHINX'?[0,1,2].map(i=>psDec(lun,i)):[Wk.j];
  jours.forEach(iso=>{const it=riskItems(iso), ch={}, man={};it.forEach(x=>{ch[x.key]=true;man[x.key]=1});d.risk.days[iso]={checks:ch,man:man,conclusion:'Tenu.'}});
  PS.ver++;PS.memo=null;PS.don=null;const P=psEtat(), avant=Number(P.tot.boss)||0;psTachesAuto();
  return {id:Wk.id,nom:Wk.B.nom,e:P.bo[lun]&&P.bo[lun].e,carte:pcdA(P,Wk.B.c),ins:!!P.ins['o:bo1'],n:(Number(P.tot.boss)||0)-avant}});
ok(R.e==='v'&&R.carte&&R.n===1,'le boss de la semaine dernière ('+R.nom+') vaincu par la journée parfaite : sa carte');
ok(R.ins,'l’insigne « Premier monstre vaincu »');
R=await p.evaluate(()=>{const W=pqtBossSemaine('2026-11-02'), W2=pqtBossSemaine('2026-11-09');return [W.id,W.j,W.B.nom,W2.id,W2.B.nom]});
ok(R[0]==='NFP'&&R[1]==='2026-11-06'&&R[2]==='Le Cyclope du NFP'&&R[3]==='CPI','la semaine du NFP : le Cyclope du NFP ; celle du CPI : l’Hydre ('+R.join(' · ')+')');
await shot('quetes',true);
await controle('les quêtes');

/* ── 8. Ce que voient les autres : les insignes et les titres des mythes ; rien d'un montant ── */
R=await p.evaluate(()=>{const o=psPublic(), L=psLirePublic(Object.assign({},o,{ins:(o.ins||[]).concat(['o:inconnu','o:or7'])}));
  return {od:o.od,ins:o.ins,lu:L.ins,odLu:L.od,src:psObjSource('t-q-thesee'),pool:psCoffrePool('legendaire').indexOf('t-q-thesee'),ech:typeof psmEchangeable==='function'?psmEchangeable('t-o-7'):false,
    json:JSON.stringify(o)}});
ok(R.od&&R.od.cx>=3&&R.od.os===7&&R.od.ob===1,'public.pass.od : les cartes, la série de l’Oracle, les boss ('+JSON.stringify(R.od)+')');
ok(R.ins.indexOf('o:or7')>=0&&R.lu.indexOf('o:or7')>=0&&R.lu.indexOf('o:inconnu')<0,'les insignes des mythes publiés et relus ; un insigne inconnu écarté');
ok(R.src==='La quête « Thésée et le Minotaure »'&&R.pool<0&&!R.ech,'un titre de quête : « Où le trouver », jamais dans un coffre ni au marché');
ok(!/\$|"pnl"|"pl":|"net":/.test(R.json),'aucun montant publié');
// le garde-fou : une publication vide ne compte pas
R=await p.evaluate(()=>{const P=psEtat(), n0=Number(P.tot.pub)||0;PS.pubVide=1;sf.pubie='mp-vide';cmApresPublier();const n1=Number(P.tot.pub)||0;
  PS.pubVide=null;sf.pubie='mp-plein';cmApresPublier();return [n0,n1,Number(P.tot.pub)||0]});
ok(R[1]===R[0]&&R[2]===R[0]+1,'une publication vide ne compte pas, une publication avec du contenu oui');

// 7 novembre 2026 (choix de l'utilisateur) : plus de « dix allers-retours » (la tâche poussait à trop trader) ; à sa place, la
// règle d'arrêt tenue quatre jours tradés (la source arr, lue par dfJour de defis.js, comptes réels)
R=await p.evaluate(()=>{const W=PS_DEF_SEM_TR, sans=!W.some(x=>/allers?-retours?/i.test(x.t)||x.src==='tn'), w=W.find(x=>x.id==='w-arr4');
  const auj=psAuj(), vrai=window.dfJour;window.dfJour=iso=>iso===auj?{tr:true,arret:'ok'}:{tr:false,arret:null};
  PS.don=null;PS.memo=null;const D=psDonnees(getUserData());window.dfJour=vrai;PS.don=null;PS.memo=null;
  return {sans,w:!!w&&w.src==='arr'&&w.q===4,arr:(D.jours[auj]||{}).arr===1}});
ok(R.sans&&R.w&&R.arr,'la semaine : « Tiens ta règle d’arrêt quatre jours tradés » à la place des dix allers-retours, et le jour tenu compte ('+JSON.stringify(R)+')');
// le quiz à la fin d'une leçon de Learning compte comme un quiz fini, une fois par leçon et par jour
R=await p.evaluate(()=>{const L=LRN_LECONS.find(l=>Array.isArray(l.q)&&l.q.length>=2);if(!L)return {l:false};
  const P=psEtat(), q0=Number(P.tot.qz)||0, joue=()=>{LRN.page={id:L.i,t:'lecon'};LRN.lq={id:L.i,rep:L.q.map(()=>null)};L.q.forEach((x,k)=>lrnRepondre(k,x[2]))};
  joue();const q1=Number(P.tot.qz)||0;joue();const q2=Number(P.tot.qz)||0;LRN.page=null;LRN.lq=null;return {l:true,q0,q1,q2}});
ok(R.l&&R.q1===R.q0+1&&R.q2===R.q1,'le quiz d’une leçon fini compte comme un quiz de Learning, une seule fois par leçon et par jour ('+JSON.stringify(R)+')');

/* ── 9. Les chiffres de la carte, la Succès : « Tes insignes » ── */
await p.evaluate(()=>psOnglet('succes'));await p.waitForTimeout(600);
R=await p.evaluate(()=>[...document.querySelectorAll('#ps .ps-ins b, #ps .ps-ins-t b, #ps .ps-ins')].map(x=>x.textContent).join(' | '));
ok(/Initié de Delphes/.test(R)&&/Premier monstre vaincu/.test(R),'« Tes insignes » montre ceux des mythes');
R=await p.evaluate(()=>({k:Object.keys(PS_CHIFFRES),v:psChiffresVal(sfMoi(),psDe(sfMoi()))}));
ok(R.k.indexOf('cx')>=0&&R.k.indexOf('or')>=0&&R.v.cx>=3&&R.v.or===7,'la carte de trader peut montrer « Cartes du Codex » et « Série de l’Oracle »');

/* ── 10. Le téléphone, le clavier ── */
await p.evaluate(()=>psOnglet('defis'));await p.waitForTimeout(500);
await p.evaluate(()=>{const t=document.getElementById('ps-s-defis');t.focus()});
await p.keyboard.press('ArrowRight');await p.waitForTimeout(400);
R=await p.evaluate(()=>({o:PSU.onglet,f:document.activeElement&&document.activeElement.id}));
ok(R.o==='quetes'&&R.f==='ps-s-quetes','au clavier, → passe des Tâches aux Quêtes (la barre des pages des Défis)');
await p.evaluate(()=>psOnglet('codex'));await p.waitForTimeout(500);
await controle('le Codex');
await shot('codex',false);
ok(natives===0,'aucune fenêtre native');
ok(errs.length===0,'aucune erreur'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await fin();
