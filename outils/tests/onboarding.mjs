// L'onboarding d'un compte neuf (outils/onboarding/) : les trois chemins, passer / revenir / reprendre,
// les données écrites (comptes, comptabilité, comptes linkés, règles, profil, communauté, onboarded),
// le clavier, rien qui déborde (1440, 390, 360), aucune boîte native.
//   node onboarding.mjs            (toutes les largeurs)
//   node onboarding.mjs 390 844    (une seule)
import {ouvrir,S} from './base.mjs';
const SP=S+'shots/';
const TAILLES=process.argv[2]?[[+process.argv[2],+(process.argv[3]||900)]]:[[1440,900],[390,844],[360,740]];
let ko=0;
const ok=(c,m)=>{console.log((c?'  ok   ':'  ÉCHEC ')+m);if(!c)ko++};

async function nouveau(p,uid,extra){
  await p.evaluate(([uid,extra])=>{
    currentUser={uid:uid,email:'tom@exemple.com'};
    const d=defaultUserData(); d.__email='tom@exemple.com';
    Object.assign(d,extra||{});
    userDataCache=d;
    window.__ecr=0;window.__pub=0;
    window.saveUserData=async x=>{userDataCache=x;window.__ecr++};
    window.socPublier=async()=>{window.__pub++};
    document.getElementById('login-overlay').style.display='none';
    document.getElementById('boot-overlay').style.display='none';
    try{renderHome()}catch(e){}
    startOnboarding();
  },[uid,extra||null]);
  await p.waitForTimeout(900);
}
const etape=p=>p.evaluate(()=>OB.s.etape);
async function suivant(p,attente){await p.click('#ob-go',{force:true});await p.waitForTimeout(attente||650)}
async function deborde(p){
  return p.evaluate(()=>{
    const W=innerWidth,out=[];
    if(document.documentElement.scrollWidth>W+1)out.push('page '+document.documentElement.scrollWidth);
    document.querySelectorAll('#ob *').forEach(e=>{
      const r=e.getBoundingClientRect(); if(r.width<1||r.height<1)return;
      const s=getComputedStyle(e); if(s.visibility==='hidden'||s.display==='none')return;
      if(r.right<=W+1&&r.left>=-1)return;
      let a=e.parentElement,coupe=false;
      while(a&&a.id!=='ob'){const o=getComputedStyle(a);if(/(hidden|auto|scroll|clip)/.test(o.overflowX)){const q=a.getBoundingClientRect();if(q.right<=W+1&&q.left>=-1){coupe=true;break}}a=a.parentElement}
      if(!coupe)out.push(String(e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className).slice(0,40)+' '+Math.round(r.left)+'→'+Math.round(r.right));
    });
    return out.slice(0,6);
  });
}
async function controle(p,W,nom){
  const d=await deborde(p);
  ok(!d.length,W+' '+nom+' : rien ne déborde'+(d.length?' — '+d.join(' | '):''));
  await p.screenshot({path:SP+'ob-'+nom+'-'+W+'.png'});
}

for(const [W,H] of TAILLES){
  console.log('\n═══ '+W+' × '+H+' ═══');
  const {p,errs,fin}=await ouvrir(8621,W,H,false);
  let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
  await p.evaluate(()=>{try{localStorage.clear()}catch(_){}});

  // ── Un compte déjà installé ne revoit jamais l'onboarding
  await p.evaluate(()=>{currentUser={uid:'vieux',email:'v@x.fr'};userDataCache=Object.assign(defaultUserData(),{onboarded:true});window.saveUserData=async x=>{userDataCache=x};
    document.getElementById('login-overlay').style.display='none';document.getElementById('boot-overlay').style.display='none';startOnboarding()});
  await p.waitForTimeout(300);
  ok(!(await p.evaluate(()=>!!document.querySelector('#ob.on'))),'un compte installé (onboarded) ne le revoit pas');

  // ═══ Chemin 1 : « Je viens d'acheter » — tout rempli ═══
  await nouveau(p,'neuf-a');
  ok(await p.evaluate(()=>!!document.querySelector('#ob.on')&&OB.s.etape==='bienvenue'),'compte neuf : l’onboarding s’ouvre sur la bienvenue');
  ok(await p.evaluate(()=>document.querySelector('#ob').getAttribute('role')==='dialog'&&document.querySelector('#sidebar').hasAttribute('inert')),'dialogue modal, l’app derrière est inerte');
  await controle(p,W,'0-bienvenue');
  // Entrée commence
  await p.keyboard.press('Enter');await p.waitForTimeout(700);
  ok(await etape(p)==='toi','Entrée : Commencer → Toi');
  // Pseudo invalide : bloqué, message
  await p.fill('#ob-pseudo','x');await p.waitForTimeout(100);
  await suivant(p,350);
  ok(await etape(p)==='toi'&&await p.evaluate(()=>document.querySelector('#ob .ob-msg').textContent.length>5),'pseudo trop court : on reste, un message le dit');
  await p.fill('#ob-pseudo','TomJedusor');await p.fill('#ob-prenom','Tom');
  ok(await p.evaluate(()=>document.querySelector('#ob .ob-in.ok #ob-pseudo')!==null),'pseudo valide : coche verte');
  // Photo (un petit PNG)
  await p.setInputFiles('#ob-file',{name:'a.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAFklEQVR4AWP4z8DwnwEIGBgYGP4DAB3bA/2r6vX0AAAAAElFTkSuQmCC','base64')});
  await p.waitForTimeout(700);
  ok(await p.evaluate(()=>/^data:image\/jpeg/.test(OB.s.photo)&&/^data:image\/jpeg/.test(OB.s.mini)&&!!document.querySelector('#ob .ob-av.xl img')),'photo : recadrée (256 et 96 px), affichée');
  await controle(p,W,'1-toi');
  await p.focus('#ob-prenom');await p.keyboard.press('Enter');await p.waitForTimeout(700);
  ok(await etape(p)==='trading','Entrée dans un champ : continuer');
  // Échap revient, → avance
  await p.evaluate(()=>document.activeElement&&document.activeElement.blur());
  await p.keyboard.press('Escape');await p.waitForTimeout(600);
  ok(await etape(p)==='toi','Échap : retour à l’étape d’avant');
  ok(await p.evaluate(()=>document.activeElement&&document.activeElement.id==='ob-pseudo'),'le focus revient sur le premier champ');
  await p.keyboard.press('ArrowRight');await p.waitForTimeout(300);
  ok(await etape(p)==='toi','→ dans un champ : le curseur bouge, pas l’étape');
  await p.evaluate(()=>document.activeElement&&document.activeElement.blur());
  await p.keyboard.press('ArrowRight');await p.waitForTimeout(650);
  ok(await etape(p)==='trading','→ hors d’un champ : étape suivante');
  // Expérience au clavier (groupe de choix), style à la souris
  await p.focus('#ob [data-k="xp"][data-v="debut"]');await p.keyboard.press('ArrowRight');await p.waitForTimeout(200);
  ok(await p.evaluate(()=>OB.s.xp==='1an'&&document.activeElement.getAttribute('data-v')==='1an'),'flèches dans un groupe : le choix suit le focus');
  await p.click('#ob [data-k="xp"][data-v="3ans"]');
  await p.click('#ob [data-k="styles"][data-v="Scalping"]');await p.click('#ob [data-k="styles"][data-v="Swing"]');await p.click('#ob [data-k="styles"][data-v="Swing"]');
  ok(await p.evaluate(()=>OB.s.xp==='3ans'&&JSON.stringify(OB.s.styles)==='["Scalping"]'),'expérience et style (une bascule s’annule)');
  await controle(p,W,'2-trading');
  await suivant(p);
  await p.click('#ob [data-k="instruments"][data-v="NQ"]');await p.click('#ob [data-k="instruments"][data-v="ES"]');
  await p.click('#ob [data-k="plateformes"][data-v="tradovate"]');
  await p.click('#ob [data-k="fuseau"][data-v="America/New_York"]');
  await controle(p,W,'3-marches');
  await suivant(p);
  ok(await etape(p)==='situation','Toi → Tes comptes : la situation');
  await suivant(p,350);
  ok(await etape(p)==='situation','la situation est exigée (pas de « Plus tard »)'+'');
  ok(await p.evaluate(()=>document.querySelector('#ob .ob-tard').hidden),'pas de « Plus tard » sur la situation');
  await p.click('#ob [data-k="chemin"][data-v="neuf"]');
  await controle(p,W,'4-situation');
  await suivant(p);
  ok(await etape(p)==='firmes','« Je viens d’acheter » → Tes prop firms');
  await p.click('#ob [data-k="firmes"][data-v="apex"]');await p.click('#ob [data-k="firmes"][data-v="topstep"]');
  await controle(p,W,'5-firmes');
  await suivant(p);
  ok(await etape(p)==='comptes'&&await p.evaluate(()=>OB.s.comptes.length===2&&OB.s.comptes[0].f==='apex'&&OB.s.comptes[1].f==='topstep'),'une carte de compte par prop firm choisie');
  const ids=await p.evaluate(()=>OB.s.comptes.map(c=>c.id));
  // Compte incomplet : on ne passe pas
  await suivant(p,350);
  ok(await etape(p)==='comptes'&&/Compte n°1/.test(await p.evaluate(()=>document.querySelector('#ob .ob-msg').textContent)),'compte incomplet : on reste, le message le nomme');
  await p.click(`#ob [data-c="${ids[0]}"][data-k="p"][data-v="eod"]`);await p.waitForTimeout(150);
  await p.click(`#ob [data-c="${ids[0]}"][data-k="t"][data-v="50000"]`);await p.waitForTimeout(150);
  ok(await p.evaluate(()=>!document.querySelector('#ob .ob-msg.on')),'le message s’efface dès que le compte qu’il nommait est rempli');
  const c1=await p.evaluate(()=>{const c=OB.s.comptes[0];return {obj:c.obj,dd:c.dd,ddType:c.ddType,dll:c.dll,prix:c.prix,cpf:c.cpf}});
  ok(c1.obj===3000&&c1.dd===2000&&c1.ddType==='eod'&&c1.dll===1000&&c1.prix>0&&c1.cpf&&c1.cpf.f==='apex','comparateur : objectif, drawdown EOD, perte max, prix remplis seuls ('+JSON.stringify(c1)+')');
  await p.click(`#ob [data-ob="cpt-qte"][data-c="${ids[0]}"][data-v="1"]`);await p.waitForTimeout(150);
  ok(await p.evaluate(()=>!!document.querySelector('#ob .ob-sw[data-k^="lier:"]')&&OB.s.comptes[0].lier===true),'×2 : « Les lier ensemble » proposé (activé)');
  await controle(p,W,'6-comptes');
  await p.click(`#ob [data-ob="cpt-ok"][data-c="${ids[0]}"]`);await p.waitForTimeout(200);
  ok(await p.evaluate((id)=>!!document.querySelector('#ob .ob-cpt.ferme[data-c="'+id+'"]')&&!!document.querySelector('#ob .ob-cpt.ouvert'),ids[0]),'compte validé : replié en une ligne, le suivant s’ouvre');
  // Le second : Financé, formule et taille
  await p.click(`#ob [data-c="${ids[1]}"][data-k="ph"][data-v="funded"]`);await p.waitForTimeout(150);
  await p.click(`#ob [data-c="${ids[1]}"][data-k="p"]`);await p.waitForTimeout(150);
  await p.click(`#ob [data-c="${ids[1]}"][data-k="t"][data-v="50000"]`);await p.waitForTimeout(150);
  ok(await p.evaluate(()=>{const c=OB.s.comptes[1];return c.ph==='funded'&&c.cpf&&c.cpf.type==='fin'&&c.obj===1250}),'financé : formule financée du comparateur, objectif de payout');
  // Un troisième, ajouté puis retiré (vide : sans confirmation)
  await p.click('#ob [data-ob="cpt-ajout"]');await p.waitForTimeout(200);
  const n3=await p.evaluate(()=>OB.s.comptes.length);
  const id3=await p.evaluate(()=>OB.s.comptes[2].id);
  await p.evaluate((id)=>{OB.s.comptes[2].f='';OB.s.comptes[2].p='';OB.s.comptes[2].t=0;obScene(false)},id3);
  await p.click(`#ob .ob-cpt[data-c="${id3}"] [data-ob="cpt-x"]`);await p.waitForTimeout(250);
  ok(n3===3&&await p.evaluate(()=>OB.s.comptes.length===2),'ajouter puis retirer un compte');
  // Les cartes suivent les prop firms : une firme ajoutée en revenant reçoit sa carte, une firme décochée
  // emporte sa carte encore vide, un compte rempli reste.
  await p.click('#ob .ob-retour');await p.waitForTimeout(650);
  await p.click('#ob [data-k="firmes"][data-v="tradeify"]');await p.click('#ob [data-k="firmes"][data-v="topstep"]');
  await suivant(p);
  ok(await etape(p)==='comptes'&&await p.evaluate(()=>OB.s.comptes.map(c=>c.f).join(',')==='apex,topstep,tradeify'),'firme ajoutée : sa carte ; firme décochée : son compte rempli reste');
  await p.click('#ob .ob-retour');await p.waitForTimeout(650);
  await p.click('#ob [data-k="firmes"][data-v="tradeify"]');await p.click('#ob [data-k="firmes"][data-v="topstep"]');
  await suivant(p);
  ok(await etape(p)==='comptes'&&await p.evaluate(()=>OB.s.comptes.map(c=>c.f).join(',')==='apex,topstep'),'firme décochée : sa carte encore vide s’en va');
  await controle(p,W,'6b-comptes');
  await suivant(p);
  ok(await etape(p)==='regles','Tes comptes → Tes règles');
  await p.click('#ob [data-k="session"][data-v="us"]');
  await p.evaluate(()=>{OB.s.regles.hm={de:'09:30',a:'11:00'}});
  await p.click('#ob [data-ob="hm-ajout"]');await p.waitForTimeout(150);
  await p.click('#ob [data-ob="clip"][data-v="-1"]');await p.waitForTimeout(100);
  await p.click('#ob [data-k="over"]');await p.waitForTimeout(100);
  ok(await p.evaluate(()=>OB.s.regles.perso.length===1&&OB.s.regles.clip===1&&!OB.s.regles.over),'session, horaires à soi, clip size, une règle retirée');
  await controle(p,W,'7-regles');
  await suivant(p);
  ok(await etape(p)==='communaute','Tes règles → La communauté');
  await p.click('#ob [data-k="prive"][data-v="oui"]');await p.waitForTimeout(150);
  ok(await p.evaluate(()=>OB.s.commu.prive&&!document.querySelector('#ob .ob-sw[data-k="visible"]')),'profil privé : les réglages publics disparaissent');
  await p.click('#ob [data-k="prive"][data-v="non"]');await p.waitForTimeout(150);
  await p.click('#ob .ob-sw[data-k="cmp"]');await p.click('#ob [data-k="story"][data-v="masque"]');
  await p.click('#ob [data-k="prive"][data-v="oui"]');await p.waitForTimeout(150);
  await controle(p,W,'8-communaute');
  await suivant(p);
  ok(await etape(p)==='recap','La communauté → Récapitulatif');
  ok(await p.evaluate(()=>document.querySelectorAll('#ob .ob-rc').length===5&&document.querySelector('#ob-go span').textContent==='Créer mon espace'),'récapitulatif : cinq sections, « Créer mon espace »');
  await controle(p,W,'9-recap');
  // Modifier depuis le récapitulatif, puis revenir
  await p.click('#ob .ob-rc [data-v="regles"]');await p.waitForTimeout(600);
  ok(await etape(p)==='regles','« Modifier » ramène à l’étape');
  await suivant(p);await suivant(p);
  ok(await etape(p)==='recap','… et on revient au récapitulatif');
  await suivant(p,1400);
  const D=await p.evaluate(()=>{const d=getUserData();return {
    onb:d.onboarded,br:!!d.obBrouillon,ls:localStorage.getItem('jd-ob:neuf-a'),
    acc:Object.keys(d.accounts).sort().map(k=>{const a=d.accounts[k];return {k,nom:a.displayName,ph:a.phase,size:a.size,dd:a.drawdown,ddType:a.ddType,ct:a.challenge.target,pt:a.funded.phaseTotal,cpf:!!a.cpf,live:!!a.live,rules:a.rules.length,mode:a.mode||''}}),
    dep:d.accounting.expenses.map(e=>({a:e.account,p:e.price,lot:!!e.lot,c:e.comment})),liens:(d.liens||[]).map(l=>l.comptes.length),
    regles:(d.risk.regles||[]).map(r=>r.label),rules:d.rules.challenge.length,clip:d.setup.clipSize,setup:d.setup,fz:d.tvFuseau,
    social:d.social,profil:{prenom:d.profil.prenom,photo:!!d.profil.photo,mini:!!d.profil.mini},hc:d.hasChallenge,hf:d.hasFunded,pub:window.__pub}});
  ok(D.onb===true&&!D.br&&!D.ls,'onboarded = true ; brouillon effacé (données et navigateur)');
  ok(D.acc.length===3&&D.acc.filter(a=>a.ph==='challenge').length===2&&D.acc.filter(a=>a.ph==='funded').length===1,'trois comptes : deux challenges Apex, un financé Topstep');
  ok(D.acc.every(a=>a.nom&&!/^ACC-/.test(a.nom))&&new Set(D.acc.map(a=>a.nom)).size===3,'chaque compte a un nom lisible et unique ('+D.acc.map(a=>a.nom).join(', ')+')');
  ok(D.acc.filter(a=>a.ph==='challenge').every(a=>a.ct===3000&&a.dd===2000&&a.ddType==='eod'&&a.cpf&&a.rules>=3),'challenges : objectif, drawdown, type, formule et règles du comparateur');
  ok(D.dep.length===2&&D.dep.every(e=>e.p>0&&e.lot&&/^Achat/.test(e.c)),'comptabilité : deux achats, reliés en lot');
  ok(D.liens.length===1&&D.liens[0]===2,'comptes linkés : un groupe de deux');
  ok(D.acc.every(a=>!a.mode),'un trader de scalping : ses comptes n’ont pas de mode (ils restent au Scalping)');
  ok(D.regles.length===6&&D.regles.indexOf('Trader uniquement en session US (15:30 → 22:00)')>=0&&D.regles.indexOf('Trader uniquement de 09:30 à 11:00')>=0&&D.regles.indexOf('1 contrat au maximum')>=0,'Discipline : six règles dans risk.regles ('+D.regles.length+')');
  ok(D.rules===6&&D.clip===1,'data.rules (ancienne liste) et setup.clipSize gardés d’accord');
  ok(D.setup.instrument==='NQ, ES'&&D.setup.experience==='3ans'&&D.setup.plateformes[0]==='tradovate'&&D.fz==='America/New_York','setup : contrats, expérience, plateforme ; fuseau du relevé');
  ok(D.social.pseudo==='TomJedusor'&&D.social.prive===true&&D.social.visible===false&&D.social.cmp===false&&D.social.story==='masque'&&D.social.tags.indexOf('NQ')>=0,'social : pseudo, privé, Comparer, story, tags');
  ok(D.profil.prenom==='Tom'&&D.profil.photo&&D.profil.mini&&D.hc&&D.hf&&D.pub>=1,'profil (prénom, photo), hasChallenge / hasFunded, publication Communauté');
  ok(await p.evaluate(()=>!!document.querySelector('#ob-arrivee:not([hidden])')&&/Bienvenue à bord, TomJedusor/.test(document.querySelector('#ob-arr-t').textContent)&&document.activeElement&&document.activeElement.id==='ob-visite'),'arrivée : « Bienvenue à bord », focus sur « Lancer la visite guidée »');
  await controle(p,W,'10-arrivee');
  await p.click('#ob [data-ob="seul"]');await p.waitForTimeout(600);
  ok(await p.evaluate(()=>!document.querySelector('#ob.on')&&getUserData().tutoriel.etat==='plus-tard'&&currentView==='home'&&!document.querySelector('#sidebar').hasAttribute('inert')),'« Explorer par moi-même » : l’app, la visite remise à plus tard');

  // ═══ Chemin 2 : « Je débute » — tout passé ═══
  await nouveau(p,'neuf-b');
  await p.keyboard.press('Enter');await p.waitForTimeout(600);
  for(const id of ['toi','trading','marches']){await p.click('#ob .ob-tard');await p.waitForTimeout(450)}
  ok(await etape(p)==='situation','« Plus tard » × 3 → la situation');
  await p.click('#ob [data-k="chemin"][data-v="debut"]');await p.waitForTimeout(150);
  ok(await p.evaluate(()=>!!document.querySelector('#ob .ob-note')),'« Je débute » : le comparateur est annoncé');
  await suivant(p);
  ok(await etape(p)==='regles','« Je débute » saute les prop firms et les comptes');
  await p.click('#ob .ob-tard');await p.waitForTimeout(450);await p.click('#ob .ob-tard');await p.waitForTimeout(450);
  ok(await etape(p)==='recap'&&await p.evaluate(()=>document.querySelectorAll('#ob .ob-rc.passe').length>=4),'récapitulatif : les étapes passées le disent');
  await suivant(p,1300);
  const D2=await p.evaluate(()=>{const d=getUserData();return {onb:d.onboarded,n:Object.keys(d.accounts).length,dep:d.accounting.expenses.length,regles:d.risk.regles,pseudo:d.social&&d.social.pseudo,setup:d.setup,disc:typeof dscRegles==='function'?dscRegles().length:-1}});
  ok(D2.onb&&D2.n===0&&D2.dep===0&&!D2.pseudo,'débutant : aucun compte, aucune dépense, pas de pseudo');
  ok(D2.regles===undefined&&D2.disc===4,'règles passées : la Discipline garde ses règles de départ');
  await p.click('#ob [data-ob="seul"]');await p.waitForTimeout(500);

  // ═══ Chemin 3 : « J'ai déjà des comptes » — un live en cours, saisie à la main ═══
  await nouveau(p,'neuf-c');
  // Ce trader fait du swing et du day trading (outils/swing/sw-comptes.js) : ses comptes se tradent dans les deux modes.
  await p.evaluate(()=>{OB.s.chemin='encours';OB.s.firmes=['_autre'];OB.s.styles=['Swing','Day trading'];OB.s.vues.trading=1;obAller('comptes',1)});await p.waitForTimeout(700);
  const ic=await p.evaluate(()=>OB.s.comptes[0].id);
  await p.click(`#ob [data-c="${ic}"][data-k="f"][data-v="_autre"]`);await p.waitForTimeout(150);
  await p.fill(`#ob input[data-k="fnom"][data-c="${ic}"]`,'Earn2Trade');
  await p.click(`#ob [data-c="${ic}"][data-k="ph"][data-v="live"]`);await p.waitForTimeout(150);
  await p.click(`#ob [data-c="${ic}"][data-k="t"][data-v="100000"]`);await p.waitForTimeout(150);
  await p.click(`#ob [data-ob="cpt-ajuste"][data-c="${ic}"]`);await p.waitForTimeout(150);
  await p.fill(`#ob input[data-k="prix"][data-c="${ic}"]`,'150');await p.press(`#ob input[data-k="prix"][data-c="${ic}"]`,'Tab');await p.waitForTimeout(200);
  await p.fill(`#ob input[data-k="fait"][data-c="${ic}"]`,'1840.5');
  await p.evaluate((id)=>{const i=document.querySelector('#ob input[data-k="ouvert"][data-c="'+id+'"]');i.value='2026-09-01';i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}))},ic);
  await controle(p,W,'6c-encours');
  await suivant(p);
  ok(await etape(p)==='regles','compte en cours complet → Tes règles');
  await p.evaluate(()=>obAller('recap',1));await p.waitForTimeout(500);
  await suivant(p,1300);
  const D3=await p.evaluate(()=>{const d=getUserData();const k=Object.keys(d.accounts)[0],a=d.accounts[k];return {k,live:a.live,ph:a.phase,firm:a.propFirm,size:a.size,cree:a.createdAt,j:a.funded.days[0],dep:d.accounting.expenses[0],mode:a.mode,dm:d.mode,dms:(d.modes||[]).join(',')}});
  ok(D3.k==='ACC-01-F'&&D3.live===true&&D3.ph==='funded'&&D3.firm==='Earn2Trade'&&D3.size===100000,'live : compte financé marqué live, firme saisie');
  ok(D3.j&&D3.j.pl===1840.5&&D3.j.notes==='Reporté à la création du compte'&&/^2026-0[89]/.test(D3.j.date)&&/^2026-09-01/.test(D3.cree),'déjà réalisé → première séance ; date d’ouverture gardée');
  ok(D3.dep&&D3.dep.price===150&&D3.dep.date==='2026-09-01'&&D3.dep.propfirm==='Earn2Trade','achat daté de l’ouverture');
  ok(D3.mode==='deux'&&D3.dm==='scalping'&&D3.dms==='scalping,swing','swing et day trading : le compte se trade dans les deux modes, le tableau de bord commence au Scalping ('+D3.mode+', '+D3.dm+', '+D3.dms+')');
  await p.click('#ob [data-ob="seul"]');await p.waitForTimeout(500);

  // ═══ Reprendre là où on s'était arrêté ═══
  await nouveau(p,'neuf-r');
  await p.keyboard.press('Enter');await p.waitForTimeout(600);
  await p.fill('#ob-pseudo','Reprise');await suivant(p);await suivant(p);
  await p.click('#ob [data-k="instruments"][data-v="GC"]');await p.waitForTimeout(1200);
  const br=await p.evaluate(()=>({ls:!!localStorage.getItem('jd-ob:neuf-r'),fs:getUserData().obBrouillon&&getUserData().obBrouillon.etape}));
  ok(br.ls&&br.fs==='marches','brouillon gardé à chaque geste (navigateur et données)');
  const sauve=await p.evaluate(()=>JSON.stringify(getUserData()));
  await p.reload();await p.waitForTimeout(1500);
  await p.waitForFunction(()=>{const o=document.getElementById('boot-overlay');return !o||o.classList.contains('hidden')},null,{timeout:16000}).catch(()=>{});
  await p.evaluate((s)=>{currentUser={uid:'neuf-r',email:'tom@exemple.com'};userDataCache=JSON.parse(s);window.saveUserData=async x=>{userDataCache=x};window.socPublier=async()=>{};
    document.getElementById('login-overlay').style.display='none';document.getElementById('boot-overlay').style.display='none';startOnboarding()},sauve);
  await p.waitForTimeout(1200);
  ok(await p.evaluate(()=>OB.s.etape==='marches'&&OB.s.pseudo==='Reprise'&&OB.s.instruments.indexOf('GC')>=0&&document.querySelector('#ob .ob-toast.on')!==null),'après rechargement : reprise à « Tes marchés », choix intacts, message « On reprend »');
  // Recommencer depuis le message
  await p.click('#ob .ob-toast button');await p.waitForTimeout(400);
  ok(await p.evaluate(()=>!!document.querySelector('.jda-ov')),'« Recommencer » : fenêtre de confirmation de la maison');
  await p.click('.jda-ov .jda-ok');await p.waitForTimeout(700);
  ok(await p.evaluate(()=>OB.s.etape==='bienvenue'&&!OB.s.pseudo),'recommencer : brouillon effacé, retour à la bienvenue');

  // ═══ Passer la configuration (en haut à droite) ═══
  await p.keyboard.press('Enter');await p.waitForTimeout(600);
  await p.fill('#ob-pseudo','Presse');
  await p.click('#ob .ob-passer');await p.waitForTimeout(400);
  ok(await p.evaluate(()=>!!document.querySelector('.jda-ov')),'« Passer » : confirmation de la maison');
  await p.click('.jda-ov .jda-ok');await p.waitForTimeout(1300);
  ok(await p.evaluate(()=>{const d=getUserData();return d.onboarded&&d.social.pseudo==='Presse'&&!Object.keys(d.accounts).length&&d.risk.regles===undefined&&!!document.querySelector('#ob-arrivee:not([hidden])')}),'entrer tout de suite : ce qui est saisi est gardé, le reste passé');
  await p.click('#ob [data-ob="seul"]');await p.waitForTimeout(500);

  // ═══ Rien de natif ═══
  await nouveau(p,'neuf-n');
  await p.evaluate(()=>{OB.s.chemin='neuf';OB.s.firmes=['apex'];obAller('comptes',1)});await p.waitForTimeout(600);
  const nat=await p.evaluate(()=>({sel:document.querySelectorAll('#ob select').length,cb:document.querySelectorAll('#ob input[type=checkbox],#ob input[type=radio]').length,title:document.querySelectorAll('#ob [title]').length}));
  ok(!nat.sel&&!nat.cb&&!nat.title,'aucun select, case à cocher ni bulle title dans l’onboarding');
  ok(natives===0,'aucune boîte native du navigateur ('+natives+')');
  await p.evaluate(()=>{obFermer()});
  console.log(errs.length?'erreurs : '+errs.slice(0,4).join(' | '):'  ok   aucune erreur de page');
  if(errs.length)ko++;
  await fin();
}
console.log('\n'+(ko?ko+' ÉCHEC(S)':'TOUT EST BON'));
process.exitCode=ko?1:0;
