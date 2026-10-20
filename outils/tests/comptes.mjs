// Les pages Challenges / Financés / Live (outils/comptes/) : pupitre, barre d'outils, cartes, menu ⋯,
// liste, fiche en salle de contrôle (actions, calendrier, blocs qui paraissent au défilement).
//   node comptes.mjs [1440 900]   (et 390 844)
import {ouvrir,empireGros,S} from './base.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900);
const {p,errs,fin}=await ouvrir(8801+W%17,W,H,false);
let natives=0;p.on('dialog',d=>{natives++;d.accept()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
await empireGros(p);
await p.evaluate(()=>{window.saveUserData=async d=>{userDataCache=d};document.getElementById('login-overlay').style.display='none';document.getElementById('boot-overlay').style.display='none';
  window.jdConfirmer=async()=>true;window.jdDemander=async()=>'test';openPhase('challenge');window.scrollTo(0,0)});
await p.waitForTimeout(1500);
// Le pupitre et la barre
const pu=await p.evaluate(()=>{const h=document.getElementById('cpt-salle');return {mot:(h.querySelector('.cpt-s-mot')||{}).textContent,net:(h.querySelector('.cpt-s-net')||{}).textContent,
  pions:h.querySelectorAll('.cpt-pion').length,ks:h.querySelectorAll('.cpt-i').length,ajout:!!h.querySelector('.cpt-b1'),titre:getComputedStyle(document.querySelector('#view-dashboard .section-title')).display}});
ok(pu.mot==='Challenges'&&/^[+−]?\$/.test(pu.net)&&pu.pions>0&&pu.ks===5&&pu.ajout&&pu.titre==='none','pupitre : '+JSON.stringify(pu));
await p.screenshot({path:S+'shots/comptes_page_'+W+'.png'});
const T=await p.evaluate(()=>[...document.querySelectorAll('#accounts-grid .account-card')].filter(e=>e.offsetParent).map(e=>e.offsetWidth+'x'+e.offsetHeight));
ok(T.length>5&&T.every(t=>t==='320x599'),'toutes les cartes à 320×599 ('+T.length+')');
// La recherche garde la main pendant la frappe
await p.click('#cpt-q');await p.keyboard.type('apex 50');await p.waitForTimeout(400);
const q=await p.evaluate(()=>({focus:document.activeElement.id,noms:[...document.querySelectorAll('#accounts-grid .cpt-nom')].map(e=>e.textContent)}));
ok(q.focus==='cpt-q'&&q.noms.length>0&&q.noms.every(t=>/apex 50/i.test(t)),'recherche « apex 50 » : '+q.noms.length+' comptes, la main reste au champ');
await p.keyboard.press('Escape');await p.waitForTimeout(300);
ok(await p.evaluate(nb=>!document.getElementById('cpt-q').value&&document.querySelectorAll('#accounts-grid .account-card').length>nb,q.noms.length),'Échap efface la recherche');
// Le menu ⋯ : souris, clavier
await p.evaluate(()=>{const b=document.querySelector('.cpt-c .cpt-mb');b.scrollIntoView({block:'center'})});await p.waitForTimeout(300);
await p.click('.cpt-c .cpt-mb');await p.waitForTimeout(300);
const m=await p.evaluate(()=>[...document.querySelectorAll('.cpt-menu .cpt-mi')].map(b=>b.textContent));
ok(m.includes('Challenge passé')&&m.includes('Compte cramé')&&m.includes('Supprimer')&&m.includes('Dupliquer'),'menu d’une carte : '+m.join(' · '));
await p.keyboard.press('Escape');await p.waitForTimeout(200);
await p.evaluate(()=>document.querySelector('.cpt-c .cpt-mb').focus());await p.keyboard.press('Enter');await p.waitForTimeout(250);
const kb=await p.evaluate(()=>!!document.querySelector('.cpt-menu')&&document.activeElement.classList.contains('cpt-mi'));
await p.keyboard.press('ArrowDown');await p.keyboard.press('Escape');await p.waitForTimeout(200);
ok(kb&&await p.evaluate(()=>!document.querySelector('.cpt-menu')&&document.activeElement.classList.contains('cpt-mb')),'menu au clavier : Entrée l’ouvre, Échap le ferme et rend la main');
// La liste
await p.evaluate(()=>cptVue('liste'));await p.waitForTimeout(500);
const li=await p.evaluate(()=>({l:document.querySelectorAll('.cpt-tab .cpt-l').length,cartes:document.querySelectorAll('#accounts-grid .account-card').length}));
ok(li.l>5&&li.cartes===0,'vue liste : '+li.l+' lignes');
await p.evaluate(()=>cptTrier('pl'));await p.waitForTimeout(300);
const tri=await p.evaluate(()=>[...document.querySelector('.cpt-tab').querySelectorAll('.cpt-l .c-pl')].map(e=>parseFloat(e.textContent.replace(/[^0-9.−-]/g,'').replace('−','-'))));
ok(tri.length>2&&tri.every((v,i)=>!i||tri[i-1]>=v),'tri par P&L décroissant');
await p.screenshot({path:S+'shots/comptes_liste_'+W+'.png'});
await p.evaluate(()=>cptVue('cartes'));await p.waitForTimeout(300);
// Financés : le pupitre parle de payouts, l'action visible est « Payout sorti »
await p.evaluate(()=>openPhase('funded'));await p.waitForTimeout(900);
const fi=await p.evaluate(()=>({mot:document.querySelector('.cpt-s-mot').textContent,act:[...document.querySelectorAll('.cpt-c.cpt-active .cpt-act')].map(b=>b.textContent).filter((v,i,a)=>a.indexOf(v)===i),
  fil:[...document.querySelectorAll('#cpt-bar .cpt-fil .acc-seg-b')].map(b=>b.firstChild.textContent)}));
ok(fi.mot==='Financés'&&fi.act.join()==='Payout sorti'&&!fi.fil.includes('Validés'),'financés : '+JSON.stringify(fi));
// La fiche
const n=await p.evaluate(()=>{const A=getUserData().accounts;const n=Object.keys(A).find(k=>(A[k].phase||'challenge')==='challenge'&&(A[k].state||'active')==='active'&&(A[k].challenge.days||[]).length>2);
  applyPhase('challenge');openAccountPage(n);window.scrollTo(0,0);return n});
await p.waitForTimeout(1200);
const fh=await p.evaluate(()=>({hero:!!document.querySelector('#modal-hero.cpt-fh .cpt-md.xl')&&!document.querySelector('#modal-hero .cpt-an,#modal-hero .cpt-md-t'),parcours:document.querySelectorAll('#modal-hero .cpt-pc-n').length,kpi:[...document.querySelectorAll('#modal-kpi .kpi-lbl')].map(e=>e.textContent),
  entete:getComputedStyle(document.querySelector('#account-page-host .modal-header')).display,cal:document.querySelectorAll('#cpt-fcal button.cpd-j').length}));
ok(fh.hero&&fh.parcours===3&&fh.kpi[0]==='Séances'&&fh.entete==='none'&&fh.cal>0,'fiche : '+JSON.stringify(fh));
await p.screenshot({path:S+'shots/comptes_fiche_'+W+'.png'});
// Les blocs paraissent quand on les voit
const avant=await p.evaluate(()=>{const r=document.getElementById('acc-rules-grid').closest('.acc-rules-section');return {rv:r.classList.contains('cpt-rv'),vu:r.classList.contains('vu')}});
// Elles attendent dans « Le compte », replié : elles paraissent quand il s'ouvre
await p.click('#cpd-compte');await p.waitForTimeout(300);
await p.evaluate(()=>document.querySelector('.acc-rules-section').scrollIntoView({block:'center'}));await p.waitForTimeout(900);
const apres=await p.evaluate(()=>document.querySelector('.acc-rules-section').classList.contains('vu'));
ok(avant.rv&&!avant.vu&&apres,'les règles paraissent à l’ouverture de « Le compte » ('+JSON.stringify(avant)+' → '+apres+')');
await p.click('#cpd-compte');await p.waitForTimeout(300);
// Un clic sur une case du calendrier (l'onglet de l'analyse) ouvre la séance
await p.evaluate(()=>{cpdAnaChoisir('cal');document.getElementById('cpt-fcal').scrollIntoView({block:'center'})});await p.waitForTimeout(700);
await p.click('#cpt-fcal button.cpd-j');await p.waitForTimeout(900);
ok(await p.evaluate(()=>!!document.querySelector('#modal-days .day-card.open')),'le calendrier ouvre la séance');
// Cramer puis supprimer depuis la fiche
await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(200);
await p.click('#modal-hero .cpt-mb');await p.waitForTimeout(250);
ok(!(await p.evaluate(()=>[...document.querySelectorAll('.cpt-menu .cpt-mi')].some(b=>b.textContent==='Ouvrir la fiche'))),'menu de la fiche sans « Ouvrir la fiche »');
await p.locator('.cpt-menu .cpt-mi',{hasText:'Compte cramé'}).click();await p.waitForTimeout(700);
const cr=await p.evaluate(n=>({etat:getUserData().accounts[n].state,vue:currentView,act:(document.querySelector('#modal-hero .cpt-act')||{}).textContent||''}),n);
ok(cr.etat==='blown'&&cr.vue==='account'&&/Restaurer/.test(cr.act),'cramé depuis la fiche : la fiche suit');
await p.click('#modal-hero .cpt-mb');await p.waitForTimeout(250);
await p.locator('.cpt-menu .cpt-mi',{hasText:'Supprimer définitivement'}).click();await p.waitForTimeout(900);
ok(await p.evaluate(n=>!getUserData().accounts[n]&&currentView==='dashboard',n),'supprimé depuis la fiche : retour à la page');
// Arriver par le menu depuis une autre page, sur une phase qui a peu de comptes (le rendu prend moins de 120 ms) :
// applyPhase joue l'arrivée, switchView ne la rejoue pas (bug du 20 octobre 2026 : rejouée, le second décompte prenait
// « $0 » pour valeur finale — le gain de la carte et le net du pupitre restaient à $0).
await p.evaluate(()=>{const d=getUserData();d.accounts['ARR-L']={displayName:'TPT 50K live',propFirm:'Take Profit Trader',size:50000,phase:'funded',state:'active',live:true,
  drawdown:2000,cpf:{f:'tpt',p:'pro',t:50000,type:'fin',formule:'PRO'},createdAt:'2026-10-12',
  funded:{days:[{date:'2026-10-13',pl:200,status:'validated',payout:200},{date:'2026-10-14',pl:200,status:'validated',payout:200},{date:todayISO(),pl:250,status:'validated'}],retraits:[]}};
  switchView('home')});
await p.waitForTimeout(700);
for(const [ph,sel] of [['live','.nav-item[data-phase="live"]'],['challenge','.nav-item[data-phase="challenge"]']]){
  await p.evaluate(()=>switchView('home'));await p.waitForTimeout(500);
  await p.evaluate(sel=>document.querySelector(sel).click(),sel);await p.waitForTimeout(3200);
  const z=await p.evaluate(()=>{const L=[...document.querySelectorAll('#accounts-grid .cpt-c .cpt-pl[data-v], #cpt-salle .cpt-s-net[data-v]')];
    return {n:L.length,bloques:L.filter(e=>Math.abs(+e.dataset.v)>=2&&!/[1-9]/.test(e.textContent)).map(e=>e.className+' '+e.textContent+'/'+e.dataset.v)}});
  ok(z.n>0&&!z.bloques.length,'arrivée par le menu ('+ph+') : '+z.n+' chiffres à leur valeur'+(z.bloques.length?' — bloqués : '+z.bloques.slice(0,3).join(' ; '):''));
  if(ph==='live'){const g=await p.evaluate(()=>(document.querySelector('.account-card[data-name="ARR-L"] .cpt-pl')||{}).textContent||'');
    ok(g==='+$250','le gain de la carte du live : « '+g+' »')}
}
ok(natives===0,'aucune fenêtre native ('+natives+')');
ok(!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)),'pas de défilement horizontal');
ok(!errs.length,'aucune erreur '+errs.slice(0,3).join(' ; '));
await fin();
